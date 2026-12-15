"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { GARGANTUA_SCALE, POS } from "./journey";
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
    float side = vPos.x / max(r, 0.001);
    float doppler = 1.0 + 0.7 * side;
    col = mix(col, col * vec3(0.9, 0.95, 1.15), clamp(side, 0.0, 1.0) * 0.35);
    col = mix(col, col * vec3(1.1, 0.8, 0.6), clamp(-side, 0.0, 1.0) * 0.35);
    float edge = smoothstep(0.0, 0.07, rn) * (1.0 - smoothstep(0.78, 1.0, rn));
    float heat = mix(3.2, 0.7, pow(rn, 0.8));

    float alpha = clamp(edge * glow, 0.0, 1.0);
    gl_FragColor = vec4(col * glow * doppler * heat, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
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

    float ringWidth = max(fwidth(r) * 1.5, 0.028);
    float ring = exp(-pow((r - 2.06) / (0.055 + ringWidth), 2.0)) * 1.8;
    float outer = exp(-pow((r - 2.75) * 4.0, 2.0)) * 0.5;
    float haze = exp(-max(r - 2.0, 0.0) * 1.4) * 0.35 * step(2.0, r);

    float ellipse = length(vec2(vPos.x, vPos.y * 1.6));
    float arc = exp(-pow((ellipse - 3.55) * 4.0, 2.0));
    arc *= smoothstep(0.65, 1.8, abs(vPos.y));
    arc *= 0.5 + 0.4 * fbm2(vec2(vPos.x * 3.0 + uTime * 0.4, vPos.y * 14.0));
    float intensity = (ring * 1.2 + outer * 0.3 + haze * 0.35 + arc * 0.55) * flicker;
    vec3 col = mix(vec3(1.0, 0.62, 0.2), vec3(1.0, 0.93, 0.8), clamp(ring * 0.4, 0.0, 1.0));
    float alpha = clamp(intensity, 0.0, 1.0);
    gl_FragColor = vec4(col * intensity, alpha);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
  }
`;

export default function Gargantua({ medium }: { medium: boolean }) {
  const diskMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uInner: { value: 2.5 }, uOuter: { value: 7.0 } },
        defines: { NOISE_OCTAVES: medium ? 2 : 4 },
        vertexShader: DISK_VERTEX,
        fragmentShader: DISK_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.DoubleSide,
      }),
    [medium]
  );
  const haloMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        defines: { NOISE_OCTAVES: medium ? 2 : 4 },
        vertexShader: HALO_VERTEX,
        fragmentShader: HALO_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [medium]
  );
  const haloRef = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);
  const diskRef = useRef<THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>>(null);

  useFrame((state) => {
    if (diskRef.current) diskRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    if (haloRef.current) haloRef.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    haloRef.current?.quaternion.copy(state.camera.quaternion);
  });

  return (
    <group position={POS.gargantua} scale={GARGANTUA_SCALE} rotation={[0, 0, -0.12]}>
      <mesh>
        <sphereGeometry args={[2, medium ? 32 : 48, medium ? 24 : 48]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <mesh ref={diskRef} rotation={[Math.PI / 2 - 0.16, 0, 0]} material={diskMat}>
        <ringGeometry args={[2.5, 7, medium ? 96 : 256, 6]} />
      </mesh>
      <mesh ref={haloRef} material={haloMat}>
        <planeGeometry args={[13, 10]} />
      </mesh>
      <pointLight color="#f5b545" intensity={70} distance={45} decay={2} />
    </group>
  );
}
