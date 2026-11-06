"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { SIMPLEX_GLSL } from "./shaders";
import { SUN_DIR } from "./lighting";
export type PlanetKind = "miller" | "mann" | "edmunds";
const PRESETS = {
  miller: { deep: "#083a5e", mid: "#1f86a6", high: "#b9e6ea", rim: "#8fd0f4", kind: 0, relief: 0.015 },
  mann: { deep: "#2b3a4a", mid: "#a9c0cc", high: "#eef4f7", rim: "#b7dcf0", kind: 1, relief: 0.06 },
  edmunds: { deep: "#5a2f1b", mid: "#b0703c", high: "#e4c48a", rim: "#f0b070", kind: 2, relief: 0.035 },
};
// Shared height field: the same function shapes the vertex relief and the per-pixel normal.
const HEIGHT_GLSL = /* glsl */ `
  uniform float uTime; uniform float uKind;
  float height(vec3 p) {
    if (uKind < 0.5) {
      // Miller: an ocean. Two crossing swell directions plus fine chop, and one slow giant wave ridge.
      float n = sfbm(p * 3.0);
      float swell = sin(dot(p, normalize(vec3(0.7, 0.2, 0.6))) * 75.0 + uTime * 0.9 + n * 5.0) * 0.5 + 0.5;
      float swell2 = sin(dot(p, normalize(vec3(-0.5, 0.15, 0.8))) * 52.0 - uTime * 0.7 + n * 4.0) * 0.5 + 0.5;
      float chop = snoise3(p * 40.0 + uTime * 0.2) * 0.5 + 0.5;
      float ridgePos = dot(p, normalize(vec3(0.3, 0.05, 1.0))) - (sin(uTime * 0.05) * 0.35);
      float giant = exp(-pow(ridgePos * 14.0, 2.0)) * 1.4;
      return 0.4 + swell * 0.12 + swell2 * 0.08 + chop * 0.06 + giant;
    } else if (uKind < 1.5) {
      // Mann: ice sheets with ridges and a network of thin cracks.
      float r = ridged(p * 3.2);
      float f = sfbm(p * 8.0) * 0.5 + 0.5;
      float crack = 1.0 - smoothstep(0.0, 0.05, abs(snoise3(p * 11.0) + snoise3(p * 23.0) * 0.3));
      return r * 0.75 + f * 0.3 - crack * 0.16;
    } else {
      // Edmunds: warped dune fields, ridged rock and a few impact craters.
      vec3 q = p + 0.3 * vec3(sfbm(p * 2.5), sfbm(p * 2.5 + 5.1), sfbm(p * 2.5 + 9.7));
      float dunes = sin(dot(q, normalize(vec3(0.9, 0.3, 0.2))) * 90.0 + sfbm(q * 6.0) * 6.0) * 0.5 + 0.5;
      dunes = pow(dunes, 1.6);
      float rock = ridged(p * 4.0);
      float mask = smoothstep(0.35, 0.65, sfbm(p * 2.0) * 0.5 + 0.5);
      float h = mix(dunes * 0.55 + 0.2, rock * 0.9, mask);
      vec3 craters[3]; craters[0] = normalize(vec3(0.6, 0.5, 0.6)); craters[1] = normalize(vec3(-0.7, 0.2, 0.7)); craters[2] = normalize(vec3(0.2, -0.6, 0.8));
      for (int i = 0; i < 3; i++) {
        float d = distance(p, craters[i]) * (i == 0 ? 7.0 : 11.0);
        h += (smoothstep(0.75, 1.0, d) - 1.0) * (1.0 - smoothstep(1.0, 1.15, d)) * 0.25 + exp(-pow((d - 1.05) * 6.0, 2.0)) * 0.12;
      }
      return h;
    }
  }
`;
const VERTEX = /* glsl */ `
  varying vec3 vP; varying vec3 vWorld; varying vec3 vN; varying vec3 vT; varying vec3 vB;
  uniform float uRelief;
  ${SIMPLEX_GLSL}
  ${HEIGHT_GLSL}
  void main() {
    vec3 n = normalize(position);
    float relief = (height(n) - 0.5) * uRelief;
    vec3 p = position + n * relief;
    mat3 m = mat3(modelMatrix);
    vec3 up = abs(n.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 t = normalize(cross(up, n));
    vP = n; vN = normalize(m * n); vT = normalize(m * t); vB = normalize(m * cross(n, t));
    vec4 wp = modelMatrix * vec4(p, 1.0); vWorld = wp.xyz;
    gl_Position = projectionMatrix * viewMatrix * wp;
  }
`;
const FRAGMENT = /* glsl */ `
  uniform vec3 uDeep; uniform vec3 uMid; uniform vec3 uHigh; uniform vec3 uRim; uniform vec3 uLight;
  varying vec3 vP; varying vec3 vWorld; varying vec3 vN; varying vec3 vT; varying vec3 vB;
  ${SIMPLEX_GLSL}
  ${HEIGHT_GLSL}
  void main() {
    vec3 p = normalize(vP);
    // Analytic normal from three height samples in the local tangent frame.
    float e = 0.0035;
    vec3 up = abs(p.y) > 0.98 ? vec3(1.0, 0.0, 0.0) : vec3(0.0, 1.0, 0.0);
    vec3 t = normalize(cross(up, p)); vec3 b = cross(p, t);
    float h0 = height(p);
    float hx = height(normalize(p + t * e));
    float hy = height(normalize(p + b * e));
    float bump = uKind < 0.5 ? 0.9 : uKind < 1.5 ? 2.6 : 2.2;
    vec3 n = normalize(normalize(vN) - (normalize(vT) * (hx - h0) + normalize(vB) * (hy - h0)) * bump / e * 0.01);
    vec3 view = normalize(cameraPosition - vWorld);
    vec3 light = normalize(uLight);
    float ndl = dot(n, light);
    float day = smoothstep(-0.08, 0.3, dot(normalize(vN), light));
    float diffuse = max(ndl, 0.0);
    float facing = clamp(dot(normalize(vN), view), 0.0, 1.0);
    float fresnel = pow(1.0 - facing, 3.0);
    vec3 halfv = normalize(light + view);
    float ndh = max(dot(n, halfv), 0.0);
    vec3 color; float specular;
    if (uKind < 0.5) {
      float depth = clamp((h0 - 0.4) / 0.35, 0.0, 1.0);
      color = mix(uDeep, uMid, smoothstep(0.1, 0.7, depth));
      float foam = smoothstep(0.62, 0.8, depth) * (0.5 + 0.5 * snoise3(p * 60.0 + uTime * 0.3));
      color = mix(color, uHigh, foam);
      float f0 = 0.02 + 0.98 * pow(1.0 - max(dot(halfv, view), 0.0), 5.0);
      specular = pow(ndh, 140.0) * f0 * 14.0 + pow(ndh, 28.0) * f0 * 3.0 + pow(ndh, 8.0) * 0.08;
    } else if (uKind < 1.5) {
      float h = clamp(h0, 0.0, 1.0);
      color = mix(uDeep, uMid, smoothstep(0.15, 0.55, h));
      color = mix(color, uHigh, smoothstep(0.55, 0.85, h));
      float crack = smoothstep(0.35, 0.0, h0 + 0.1);
      color = mix(color, uRim * 1.2, crack * 0.6);
      specular = pow(ndh, 40.0) * 0.35 + pow(ndh, 6.0) * 0.05;
    } else {
      float h = clamp(h0, 0.0, 1.0);
      color = mix(uDeep, uMid, smoothstep(0.15, 0.5, h));
      color = mix(color, uHigh, smoothstep(0.5, 0.9, h));
      color *= 0.9 + 0.2 * snoise3(p * 30.0);
      specular = pow(ndh, 10.0) * 0.04;
    }
    vec3 sun = vec3(1.0, 0.94, 0.86);
    vec3 result = color * (0.012 + diffuse * 1.35) * sun;
    result += sun * specular * day;
    // Atmospheric in-scatter near the limb, stronger on the lit side.
    result += uRim * fresnel * (0.08 + 0.32 * day);
    gl_FragColor = vec4(result, 1.0);
    #include <colorspace_fragment>
  }
`;
const CLOUD_VERTEX = /* glsl */ `varying vec3 vP; varying vec3 vN; varying vec3 vWorld;
  void main() { vP = normalize(position); vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const CLOUD_FRAGMENT = /* glsl */ `
  uniform float uTime; uniform vec3 uRim; uniform float uKind; uniform vec3 uLight;
  varying vec3 vP; varying vec3 vN; varying vec3 vWorld;
  ${SIMPLEX_GLSL}
  void main() {
    vec3 n = normalize(vN); vec3 view = normalize(cameraPosition - vWorld);
    vec3 q = vP + vec3(uTime * 0.006, 0.0, 0.0);
    float base = sfbm(q * 4.0) * 0.5 + 0.5;
    float detail = sfbm(q * 14.0 + 3.0) * 0.5 + 0.5;
    float cover = uKind < 0.5 ? 0.58 : uKind < 1.5 ? 0.6 : 0.68;
    float clouds = smoothstep(cover, cover + 0.22, base * 0.7 + detail * 0.3);
    if (uKind < 0.5) clouds *= 0.6 + 0.4 * (sin(vP.y * 18.0 + base * 4.0) * 0.5 + 0.5);
    float sun = smoothstep(-0.15, 0.4, dot(n, normalize(uLight)));
    float density = uKind < 0.5 ? 0.5 : uKind < 1.5 ? 0.42 : 0.3;
    vec3 tint = uKind > 1.5 ? vec3(0.95, 0.82, 0.66) : vec3(0.93, 0.96, 1.0);
    gl_FragColor = vec4(tint * (0.03 + sun * 1.1), clouds * density * (0.35 + 0.65 * sun));
    #include <colorspace_fragment>
  }
`;
const ATMO_VERTEX = /* glsl */ `varying vec3 vN; varying vec3 vWorld;
  void main() { vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const ATMO_FRAGMENT = /* glsl */ `
  uniform vec3 uRim; uniform vec3 uLight; uniform float uKind;
  varying vec3 vN; varying vec3 vWorld;
  void main() {
    vec3 n = normalize(vN); vec3 view = normalize(cameraPosition - vWorld);
    float limb = 1.0 - abs(dot(n, view));
    float glow = pow(limb, uKind > 1.5 ? 2.6 : 3.4);
    float sun = 0.15 + 0.85 * smoothstep(-0.35, 0.5, dot(n, normalize(uLight)));
    float strength = uKind > 1.5 ? 1.3 : 1.05;
    gl_FragColor = vec4(uRim * glow * sun * strength, 1.0);
    #include <colorspace_fragment>
  }
`;
type ShaderMesh = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
export default function Planet({ kind, position, radius, medium }: { kind: PlanetKind; position: THREE.Vector3; radius: number; medium: boolean }) {
  const group = useRef<THREE.Group>(null);
  const surface = useRef<ShaderMesh>(null);
  const clouds = useRef<ShaderMesh>(null);
  const preset = PRESETS[kind];
  const octaves = `#define OCT ${medium ? 4 : 6}\n`;
  const uniforms = useMemo(() => ({
    uTime: { value: 0 }, uKind: { value: preset.kind }, uRelief: { value: preset.relief },
    uDeep: { value: new THREE.Color(preset.deep) }, uMid: { value: new THREE.Color(preset.mid) },
    uHigh: { value: new THREE.Color(preset.high) }, uRim: { value: new THREE.Color(preset.rim) }, uLight: { value: SUN_DIR },
  }), [preset]);
  const cloudUniforms = useMemo(() => ({ uTime: { value: 0 }, uKind: { value: preset.kind }, uRim: { value: new THREE.Color(preset.rim) }, uLight: { value: SUN_DIR } }), [preset]);
  const atmoUniforms = useMemo(() => ({ uKind: { value: preset.kind }, uRim: { value: new THREE.Color(preset.rim) }, uLight: { value: SUN_DIR } }), [preset]);
  useFrame((state, dt) => {
    if (group.current) group.current.rotation.y += dt * 0.008;
    if (surface.current) surface.current.material.uniforms.uTime.value = state.clock.elapsedTime;
    if (clouds.current) clouds.current.material.uniforms.uTime.value = state.clock.elapsedTime;
  });
  return <group ref={group} position={position}>
    <mesh ref={surface} key={`s-${octaves}`}><sphereGeometry args={[radius, medium ? 48 : 128, medium ? 32 : 96]} /><shaderMaterial vertexShader={octaves + VERTEX} fragmentShader={octaves + FRAGMENT} uniforms={uniforms} /></mesh>
    <mesh ref={clouds} key={`c-${octaves}`} scale={1.03}><sphereGeometry args={[radius, medium ? 32 : 64, medium ? 24 : 48]} /><shaderMaterial vertexShader={CLOUD_VERTEX} fragmentShader={octaves + CLOUD_FRAGMENT} uniforms={cloudUniforms} transparent depthWrite={false} /></mesh>
    <mesh scale={1.085}><sphereGeometry args={[radius, medium ? 32 : 64, medium ? 24 : 48]} /><shaderMaterial vertexShader={ATMO_VERTEX} fragmentShader={ATMO_FRAGMENT} uniforms={atmoUniforms} transparent depthWrite={false} side={THREE.BackSide} blending={THREE.AdditiveBlending} /></mesh>
  </group>;
}
