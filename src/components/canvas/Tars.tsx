"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";

const offset = new THREE.Vector3();
const targetPos = new THREE.Vector3();

const SLAB_X = [-0.27, -0.09, 0.09, 0.27];

export default function Tars() {
  const groupRef = useRef<THREE.Group>(null);
  const slabRefs = useRef<(THREE.Mesh | null)[]>([]);

  useFrame((state, dt) => {
    const g = groupRef.current;
    if (!g) return;
    const cam = state.camera;
    // Hover at the bottom-right of the view, trailing the camera softly.
    offset.set(1.5, -0.95, -3.2).applyQuaternion(cam.quaternion);
    targetPos.copy(cam.position).add(offset);
    g.position.lerp(targetPos, Math.min(1, dt * 5));
    g.quaternion.slerp(cam.quaternion, Math.min(1, dt * 5));

    const e = state.clock.elapsedTime;
    slabRefs.current.forEach((slab, i) => {
      if (!slab) return;
      const outer = i === 0 || i === 3 ? 1 : 0.35;
      slab.position.y = Math.sin(e * 1.8 + i * 1.4) * 0.03 * outer;
    });
    g.rotation.z += Math.sin(e * 0.7) * 0.0006;
  });

  return (
    <group ref={groupRef} scale={0.55}>
      {SLAB_X.map((x, i) => (
        <mesh
          key={i}
          position={[x, 0, 0]}
          ref={(el) => {
            slabRefs.current[i] = el;
          }}
        >
          <boxGeometry args={[0.16, 0.85, 0.22]} />
          <meshStandardMaterial color="#3a3f46" metalness={0.55} roughness={0.35} />
        </mesh>
      ))}
      {/* status screen */}
      <mesh position={[0.09, 0.18, 0.115]}>
        <boxGeometry args={[0.1, 0.14, 0.01]} />
        <meshBasicMaterial color={new THREE.Color(1.6, 1.0, 0.35)} toneMapped={false} />
      </mesh>
      <pointLight color="#dfe8f2" intensity={0.7} distance={3} decay={2} />
    </group>
  );
}
