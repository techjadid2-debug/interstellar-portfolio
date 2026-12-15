"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS, scrollState } from "./journey";
import { NOISE_GLSL } from "./shaders";
// Procedural star field sampled along a bent direction: the sphere seen from outside.
const STARS_GLSL = /* glsl */ `
  float starLayer(vec3 d, float scale, float threshold) {
    vec3 p = d * scale; vec3 i = floor(p); vec3 f = fract(p);
    float h = hash31(i);
    vec3 c = vec3(hash31(i + 1.7), hash31(i + 3.1), hash31(i + 5.3));
    float dist = length(f - c);
    return smoothstep(0.16, 0.0, dist) * step(threshold, h) * (0.4 + h);
  }
`;
const SPHERE_VERTEX = /* glsl */ `varying vec3 vN; varying vec3 vWorld;
  void main() { vN = normalize(mat3(modelMatrix) * normal); vec4 wp = modelMatrix * vec4(position, 1.0); vWorld = wp.xyz; gl_Position = projectionMatrix * viewMatrix * wp; }`;
const SPHERE_FRAGMENT = /* glsl */ `
  uniform float uTime; uniform float uFade; varying vec3 vN; varying vec3 vWorld;
  ${NOISE_GLSL}
  ${STARS_GLSL}
  void main() {
    vec3 view = normalize(vWorld - cameraPosition);
    vec3 n = normalize(vN);
    float facing = clamp(dot(n, -view), 0.0, 1.0);
    // Light from the far side of the wormhole arrives strongly bent near the edge.
    vec3 bent = normalize(mix(refract(view, n, 0.62), reflect(view, n), pow(1.0 - facing, 2.0) * 0.8));
    float t = uTime * 0.02;
    mat3 spin = mat3(cos(t), 0.0, sin(t), 0.0, 1.0, 0.0, -sin(t), 0.0, cos(t));
    bent = spin * bent;
    float stars = starLayer(bent, 64.0, 0.8) * 1.5 + starLayer(bent, 120.0, 0.9) * 0.8 + starLayer(bent, 30.0, 0.94) * 2.2;
    float haze = fbm3(bent * 2.5);
    vec3 galaxy = mix(vec3(0.01, 0.02, 0.05), vec3(0.12, 0.2, 0.42), smoothstep(0.35, 0.75, haze)) * 0.6;
    float ring = pow(1.0 - facing, 6.0) * 1.4 + exp(-pow((facing - 0.05) * 22.0, 2.0)) * 1.3;
    vec3 col = galaxy + vec3(stars) * vec3(0.9, 0.95, 1.0) + vec3(0.7, 0.85, 1.0) * ring;
    gl_FragColor = vec4(col, uFade);
    #include <colorspace_fragment>
  }
`;
const TUBE_VERTEX = /* glsl */ `varying vec2 vUv; void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const TUBE_FRAGMENT = /* glsl */ `
  uniform float uTime; varying vec2 vUv;
  ${NOISE_GLSL}
  float streaks(vec2 uv, float speed, float density) {
    vec2 g = vec2(uv.y * density, uv.x * 5.0 - uTime * speed);
    vec2 i = floor(g); vec2 f = fract(g);
    float h = hash21(i);
    float line = smoothstep(0.06, 0.0, abs(f.x - 0.5)) * smoothstep(1.0, 0.15, abs(f.y - 0.5) * 2.0) * step(0.55, h);
    return line * (0.4 + h);
  }
  void main() {
    float angle = vUv.y * 6.2831853; vec2 ring = vec2(cos(angle), sin(angle));
    float n = fbm2(ring * 4.0 + vec2(uTime * 0.12, vUv.x * 12.0 - uTime * 0.65));
    float filaments = pow(max(0.0, n * 1.4 - 0.25), 3.0);
    float lines = streaks(vUv, 0.9, 64.0) * 1.4 + streaks(vUv + 0.37, 1.6, 120.0) * 0.8;
    float ends = smoothstep(0.0, 0.12, vUv.x) * (1.0 - smoothstep(0.8, 1.0, vUv.x));
    float pulse = 0.85 + 0.15 * sin(vUv.x * 60.0 - uTime * 2.0);
    vec3 base = mix(vec3(0.03, 0.07, 0.18), vec3(0.25, 0.5, 0.9), clamp(filaments, 0.0, 1.0));
    vec3 col = base * (0.4 + filaments * 1.4) + vec3(0.85, 0.93, 1.0) * lines * pulse;
    float alpha = clamp(ends * (0.12 + filaments * 0.5 + lines * 0.7), 0.0, 0.85);
    gl_FragColor = vec4(col, alpha);
    #include <colorspace_fragment>
  }
`;
const GLOW_VERTEX = /* glsl */ `varying vec2 vUv; void main() { vUv = uv - 0.5; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const GLOW_FRAGMENT = /* glsl */ `varying vec2 vUv;
  void main() {
    float r = length(vUv) * 2.0;
    float mask = 1.0 - smoothstep(0.55, 1.0, r);
    float g = (exp(-r * r * 7.0) * 0.9 + exp(-r * 4.0) * 0.35) * mask;
    gl_FragColor = vec4(vec3(0.75, 0.88, 1.0) * g, 1.0);
    #include <colorspace_fragment>
  }`;
type ShaderMesh = THREE.Mesh<THREE.BufferGeometry, THREE.ShaderMaterial>;
export default function Wormhole({ medium }: { medium: boolean }) {
  const tube = useRef<ShaderMesh>(null);
  const sphere = useRef<ShaderMesh>(null);
  const curve = useMemo(() => new THREE.CatmullRomCurve3([new THREE.Vector3(0, 0, 20), new THREE.Vector3(1, -0.5, 10), new THREE.Vector3(-1, 0.3, 0), new THREE.Vector3(1, 1, -12), new THREE.Vector3(0, 0, -26)]), []);
  const defines = useMemo(() => ({ NOISE_OCTAVES: medium ? 2 : 4 }), [medium]);
  const tubeUniforms = useMemo(() => ({ uTime: { value: 0 } }), []);
  const sphereUniforms = useMemo(() => ({ uTime: { value: 0 }, uFade: { value: 1 } }), []);
  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (tube.current) tube.current.material.uniforms.uTime.value = t;
    if (sphere.current) {
      // The sphere is the approach view; it dissolves as the camera enters the tunnel.
      const fade = 1 - THREE.MathUtils.smoothstep(scrollState.current, 0.17, 0.225);
      sphere.current.material.uniforms.uTime.value = t;
      sphere.current.material.uniforms.uFade.value = fade;
      sphere.current.visible = fade > 0.002;
    }
  });
  return <group position={POS.wormhole}>
    <mesh ref={sphere} position={[1.5, -0.5, -3]}><sphereGeometry args={[5.4, medium ? 48 : 96, medium ? 32 : 64]} /><shaderMaterial defines={defines} uniforms={sphereUniforms} vertexShader={SPHERE_VERTEX} fragmentShader={SPHERE_FRAGMENT} transparent depthWrite={false} /></mesh>
    {/* Light at the end of the tunnel so the exit never reads as a black hole. */}
    <mesh position={[0, 0, -27]}><planeGeometry args={[10, 10]} /><shaderMaterial vertexShader={GLOW_VERTEX} fragmentShader={GLOW_FRAGMENT} transparent depthWrite={false} blending={THREE.AdditiveBlending} /></mesh>
    <mesh ref={tube}><tubeGeometry args={[curve, medium ? 64 : 128, 4.4, medium ? 32 : 48, false]} /><shaderMaterial defines={defines} uniforms={tubeUniforms} vertexShader={TUBE_VERTEX} fragmentShader={TUBE_FRAGMENT} transparent side={THREE.BackSide} depthWrite={false} /></mesh>
  </group>;
}
