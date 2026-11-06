"use client";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { ModelSlot, useModel } from "./Model";
import { useJourney } from "@/store/useJourney";
// NASA/JPL Saturn model (see public/models/ASSET_CREDITS.md). Source radius is 500 units.
const SCALE = 1.9 / 500;
function SaturnModel({ medium }: { medium: boolean }) {
  const scene = useModel("saturn", medium);
  const body = useRef<THREE.Object3D | null>(null);
  useEffect(() => {
    let planet: THREE.Object3D | null = null;
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh) || !(object.material instanceof THREE.MeshStandardMaterial)) return;
      if (object.name.startsWith("Rings")) {
        object.material.depthWrite = false;
        object.material.side = THREE.DoubleSide;
        object.material.roughness = 0.9;
        object.renderOrder = 1;
      } else {
        object.material.roughness = 0.82;
        object.material.metalness = 0;
        planet = object;
      }
    });
    body.current = planet;
  }, [scene]);
  useFrame((_, dt) => { if (body.current) body.current.rotation.y += dt * 0.02; });
  return <primitive object={scene} scale={SCALE} rotation={[0.45, 0, 0]} />;
}
export default function Saturn({ medium }: { medium: boolean }) {
  const group = useRef<THREE.Group>(null);
  const mobile = useJourney((s) => s.mobile);
  useFrame((state) => { if (group.current) group.current.rotation.y = Math.sin(state.clock.elapsedTime * 0.06) * 0.08; });
  return <group ref={group} position={mobile ? [-3.2, 2.6, -77] : [-5.5, 3, -77]} rotation={[0.15, 0, -0.35]}>
    <ModelSlot name="saturn"><SaturnModel medium={medium} /></ModelSlot>
  </group>;
}
