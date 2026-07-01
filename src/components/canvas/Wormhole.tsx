"use client";

import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS } from "./journey";
import { NOISE_GLSL } from "./shaders";

const VERTEX = /* glsl */ `
  varying vec2 vUv;
  void main() {
    vUv = uv;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  varying vec2 vUv;
  ${NOISE_GLSL}

  void main() {
    float angle = vUv.x * 6.2831853;
    // Seamless around the tube: sample noise on the unit circle,
    // streak it along the tunnel axis.
    vec2 ring = vec2(cos(angle), sin(angle));
    float swirl = uTime * 0.35;
    float n = fbm2(ring * 3.0 + vec2(swirl, vUv.y * 7.0 - uTime * 2.6));
    float n2 = fbm2(ring * 8.0 - vec2(swirl * 2.0, vUv.y * 18.0 - uTime * 5.0));

    float streaks = pow(clamp(n * 1.5 - 0.25, 0.0, 1.0), 2.4) * 2.4;
    float sparks = pow(clamp(n2 * 1.6 - 0.55, 0.0, 1.0), 3.0) * 3.0;

    vec3 col = mix(vec3(0.12, 0.32, 0.75), vec3(0.85, 0.95, 1.0), clamp(streaks * 0.5, 0.0, 1.0));
    float intensity = streaks + sparks;

    // Fade the tunnel mouth and exit.
    float ends = smoothstep(0.0, 0.18, vUv.y) * (1.0 - smoothstep(0.82, 1.0, vUv.y));
    float alpha = clamp(intensity * ends, 0.0, 1.0);
    gl_FragColor = vec4(col * intensity * ends, alpha);
  }
`;

export default function Wormhole() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
        side: THREE.BackSide,
      }),
    []
  );

  useFrame((state) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group position={POS.wormhole}>
      <mesh rotation={[Math.PI / 2, 0, 0]} material={mat}>
        <cylinderGeometry args={[4.5, 4.5, 46, 48, 1, true]} />
      </mesh>
    </group>
  );
}
