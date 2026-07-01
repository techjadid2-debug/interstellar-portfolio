"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { NOISE_GLSL } from "./shaders";

const VERTEX = /* glsl */ `
  varying vec3 vObjNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vObjNormal = normalize(position);
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const FRAGMENT = /* glsl */ `
  uniform float uTime;
  uniform vec3 uDeep;
  uniform vec3 uMid;
  uniform vec3 uHigh;
  uniform vec3 uRim;
  uniform float uScale;
  uniform float uFlow;
  uniform float uWave;
  uniform float uDune;
  varying vec3 vObjNormal;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  ${NOISE_GLSL}

  void main() {
    vec3 p = vObjNormal * uScale;
    float n = fbm3(p + vec3(uTime * uFlow, 0.0, 0.0));

    float h = n;
    // Miller: giant slow-rolling wave fronts sweeping the surface.
    h += uWave * 0.28 * sin(vObjNormal.y * 4.0 + uTime * 0.5 + n * 5.0);
    // Edmunds: banded dunes.
    h += uDune * 0.22 * sin(vObjNormal.y * 14.0 + n * 6.0);

    vec3 col = mix(uDeep, uMid, smoothstep(0.25, 0.55, h));
    col = mix(col, uHigh, smoothstep(0.62, 0.85, h));

    vec3 lightDir = normalize(vec3(0.6, 0.5, 0.7));
    float diff = max(dot(vWorldNormal, lightDir), 0.0) * 0.95 + 0.1;

    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    // clamp: dot can exceed 1 by float epsilon -> pow(negative) -> NaN,
    // and a single NaN pixel blacks out the whole frame through Bloom.
    float facing = clamp(dot(vWorldNormal, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - facing, 2.6);

    vec3 c = col * diff + uRim * fresnel * 1.5;
    gl_FragColor = vec4(c, 1.0);
  }
`;

const ATMO_VERTEX = /* glsl */ `
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vWorldNormal = normalize(mat3(modelMatrix) * normal);
    vec4 wp = modelMatrix * vec4(position, 1.0);
    vWorldPos = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;

const ATMO_FRAGMENT = /* glsl */ `
  uniform vec3 uRim;
  varying vec3 vWorldNormal;
  varying vec3 vWorldPos;
  void main() {
    vec3 viewDir = normalize(cameraPosition - vWorldPos);
    float facing = clamp(dot(vWorldNormal, viewDir), 0.0, 1.0);
    float fresnel = pow(1.0 - facing, 3.2);
    gl_FragColor = vec4(uRim * fresnel * 1.8, fresnel);
  }
`;

export type PlanetKind = "miller" | "mann" | "edmunds";

const PRESETS: Record<
  PlanetKind,
  { deep: string; mid: string; high: string; rim: string; scale: number; flow: number; wave: number; dune: number }
> = {
  miller: {
    deep: "#052e54",
    mid: "#0e6aa8",
    high: "#e8f6ff",
    rim: "#7dd3fc",
    scale: 2.6,
    flow: 0.06,
    wave: 1,
    dune: 0,
  },
  mann: {
    deep: "#5f7488",
    mid: "#b9c7d4",
    high: "#f2f8fc",
    rim: "#bcd7ee",
    scale: 3.4,
    flow: 0.008,
    wave: 0,
    dune: 0,
  },
  edmunds: {
    deep: "#6e4520",
    mid: "#b57f3f",
    high: "#ecd39c",
    rim: "#f5b545",
    scale: 3.0,
    flow: 0.015,
    wave: 0,
    dune: 1,
  },
};

type PlanetProps = {
  kind: PlanetKind;
  position: THREE.Vector3;
  radius: number;
};

export default function Planet({ kind, position, radius }: PlanetProps) {
  const groupRef = useRef<THREE.Group>(null);
  const preset = PRESETS[kind];

  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uDeep: { value: new THREE.Color(preset.deep) },
          uMid: { value: new THREE.Color(preset.mid) },
          uHigh: { value: new THREE.Color(preset.high) },
          uRim: { value: new THREE.Color(preset.rim) },
          uScale: { value: preset.scale },
          uFlow: { value: preset.flow },
          uWave: { value: preset.wave },
          uDune: { value: preset.dune },
        },
        vertexShader: VERTEX,
        fragmentShader: FRAGMENT,
      }),
    [preset]
  );

  const atmoMat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uRim: { value: new THREE.Color(preset.rim) } },
        vertexShader: ATMO_VERTEX,
        fragmentShader: ATMO_FRAGMENT,
        transparent: true,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [preset]
  );

  useFrame((state, dt) => {
    mat.uniforms.uTime.value = state.clock.elapsedTime;
    if (groupRef.current) groupRef.current.rotation.y += dt * 0.03;
  });

  return (
    <group ref={groupRef} position={position}>
      <mesh material={mat}>
        <sphereGeometry args={[radius, 64, 64]} />
      </mesh>
      <mesh material={atmoMat} scale={1.06}>
        <sphereGeometry args={[radius, 48, 48]} />
      </mesh>
    </group>
  );
}
