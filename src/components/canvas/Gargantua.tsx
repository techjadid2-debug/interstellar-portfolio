"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS } from "./journey";
import { NOISE_GLSL } from "./shaders";

const DISK_VERTEX = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const DISK_FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform float uInner;
  uniform float uOuter;
  varying vec2 vPos;
  ${NOISE_GLSL}

  mat2 rot(float a) {
    float c = cos(a), s = sin(a);
    return mat2(c, -s, s, c);
  }

  void main() {
    float r = length(vPos);
    float rn = clamp((r - uInner) / (uOuter - uInner), 0.0, 1.0);

    // Differential rotation: inner gas orbits faster, smearing the noise
    // into spiral streaks without any angular seam.
    float speed = mix(0.55, 0.08, rn);
    vec2 q = rot(uTime * speed) * vPos;
    float n = fbm2(q * 1.3);
    float n2 = fbm2(q * 4.0 + 7.31);

    vec3 hot = vec3(1.0, 0.96, 0.85);
    vec3 amber = vec3(1.0, 0.62, 0.18);
    vec3 deep = vec3(0.45, 0.12, 0.02);
    vec3 col = mix(hot, amber, smoothstep(0.0, 0.45, rn));
    col = mix(col, deep, smoothstep(0.45, 1.0, rn));

    float glow = (0.55 + 0.75 * n) * (0.7 + 0.6 * n2);
    // Relativistic beaming approximation: one side blazes brighter.
    float doppler = 1.0 + 0.6 * (vPos.x / max(r, 0.001));
    float edge = smoothstep(0.0, 0.07, rn) * (1.0 - smoothstep(0.78, 1.0, rn));
    float heat = mix(2.1, 0.9, rn);

    float alpha = clamp(edge * glow, 0.0, 1.0);
    gl_FragColor = vec4(col * glow * doppler * heat * alpha, alpha);
  }
`;

const HALO_VERTEX = /* glsl */ `
  varying vec2 vPos;
  void main() {
    vPos = position.xy;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

// Billboarded photon ring — the lensed halo that wraps over the poles.
const HALO_FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vPos;
  ${NOISE_GLSL}

  void main() {
    float r = length(vPos);
    float theta = atan(vPos.y, vPos.x);
    float flicker = 0.85 + 0.3 * fbm2(vec2(cos(theta), sin(theta)) * 2.0 + uTime * 0.15);

    float ring = exp(-pow((r - 2.18) * 5.5, 2.0)) * 2.6;
    float outer = exp(-pow((r - 2.75) * 4.0, 2.0)) * 0.5;
    float haze = exp(-max(r - 2.0, 0.0) * 1.4) * 0.35 * step(2.0, r);

    float intensity = (ring + outer + haze) * flicker;
    vec3 col = mix(vec3(1.0, 0.62, 0.2), vec3(1.0, 0.93, 0.8), clamp(ring * 0.4, 0.0, 1.0));
    float alpha = clamp(intensity, 0.0, 1.0);
    gl_FragColor = vec4(col * intensity, alpha);
  }
`;

export default function Gargantua() {
  const diskMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uInner: { value: 2.5 }, uOuter: { value: 7.0 } },
        vertexShader: DISK_VERTEX,
        fragmentShader: DISK_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    []
  );
  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    []
  );
  const haloRef = useRef<THREE.Mesh>(null);

  useFrame((state) => {
    diskMat.uniforms.uTime.value = state.clock.elapsedTime;
    haloMat.uniforms.uTime.value = state.clock.elapsedTime;
    haloRef.current?.quaternion.copy(state.camera.quaternion);
  });

  return (
    <group position={POS.gargantua} rotation={[0, 0, -0.12]}>
      <mesh>
        <sphereGeometry args={[2, 48, 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh rotation={[Math.PI / 2 - 0.16, 0, 0]} material={diskMat}>
        <ringGeometry args={[2.5, 7, 128, 4]} />
      </mesh>
      <mesh ref={haloRef} material={haloMat}>
        <planeGeometry args={[7, 7]} />
      </mesh>
      <pointLight color="#f5b545" intensity={40} distance={60} decay={1.8} />
    </group>
  );
}
