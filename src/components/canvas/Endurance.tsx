"use client";

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleCameraPosition, scrollState } from "./journey";

const pos = new THREE.Vector3();
const ahead = new THREE.Vector3();

const MODULE_COUNT = 12;

export default function Endurance() {
  const groupRef = useRef<THREE.Group>(null);
  const ringRef = useRef<THREE.Group>(null);

  const modules = useMemo(
    () =>
      Array.from({ length: MODULE_COUNT }, (_, i) => {
        const angle = (i / MODULE_COUNT) * Math.PI * 2;
        return {
          position: [Math.cos(angle) * 1.3, Math.sin(angle) * 1.3, 0] as [number, number, number],
          rotation: [0, 0, angle] as [number, number, number],
        };
      }),
    []
  );

  useFrame((_, dt) => {
    if (!groupRef.current) return;
    // Fly slightly ahead of the camera along the same journey path.
    const t = THREE.MathUtils.clamp(scrollState.current + 0.045, 0, 1);
    sampleCameraPosition(t, pos);
    sampleCameraPosition(Math.min(t + 0.02, 1), ahead);
    groupRef.current.position.copy(pos);
    if (ahead.distanceToSquared(pos) > 0.0001) groupRef.current.lookAt(ahead);
    if (ringRef.current) ringRef.current.rotation.z += dt * 0.7;
  });

  return (
    <group ref={groupRef} scale={0.45}>
      <group ref={ringRef}>
        {modules.map((m, i) => (
          <mesh key={i} position={m.position} rotation={m.rotation}>
            <boxGeometry args={[0.42, 0.28, 0.55]} />
            <meshStandardMaterial color="#cfd6dd" metalness={0.6} roughness={0.4} />
          </mesh>
        ))}
        {[0, Math.PI / 2].map((a, i) => (
          <mesh key={i} rotation={[0, 0, a]}>
            <cylinderGeometry args={[0.035, 0.035, 2.6, 8]} />
            <meshStandardMaterial color="#9aa3ad" metalness={0.5} roughness={0.5} />
          </mesh>
        ))}
      </group>
      <mesh rotation={[Math.PI / 2, 0, 0]}>
        <cylinderGeometry args={[0.16, 0.16, 0.6, 16]} />
        <meshStandardMaterial color="#e3e8ec" metalness={0.55} roughness={0.35} />
      </mesh>
      <pointLight color="#cfe4ff" intensity={1.2} distance={6} decay={2} />
    </group>
  );
}
