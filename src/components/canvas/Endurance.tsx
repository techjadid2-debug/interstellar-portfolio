"use client";
import { useEffect, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Indicator } from "./ShipParts";
import { ModelSlot, useModel } from "./Model";
import { useJourney } from "@/store/useJourney";
function EnduranceModel() {
  const scene = useModel("endurance");
  const ring = useRef<THREE.Object3D | null>(null);
  useEffect(() => { ring.current = scene.getObjectByName("rotating-ring") ?? null; }, [scene]);
  useFrame((_, dt) => { if (ring.current) ring.current.rotation.z += dt * 0.065; });
  return <primitive object={scene} />;
}
export default function Endurance() {
  const ship = useRef<THREE.Group>(null);
  // Narrow screens: bring the ship toward the centre and below the intro text.
  const mobile = useJourney((s) => s.mobile);
  useFrame((state) => {
    if (ship.current) ship.current.rotation.y = -0.35 + Math.sin(state.clock.elapsedTime * 0.13) * 0.12;
  });
  return <group ref={ship} position={mobile ? [1.1, -4.1, -16] : [5, -2, -16]} rotation={[0.35, -0.35, -0.23]} scale={mobile ? 0.5 : 0.6}>
    <ModelSlot name="endurance"><EnduranceModel /></ModelSlot>
    <Indicator position={[0, 1.08, 0.2]} color="#f5b545" />
  </group>;
}
