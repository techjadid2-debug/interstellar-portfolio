"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Indicator } from "./ShipParts";
import { ModelSlot, useModel } from "./Model";
import { useJourney } from "@/store/useJourney";
const offset = new THREE.Vector3();
const target = new THREE.Vector3();
function TarsModel() {
  const scene = useModel("tars");
  const limbs = useMemo(() => [0, 1, 2, 3].map((i) => scene.getObjectByName(`limb-${i}`) ?? null), [scene]);
  useFrame((state) => {
    limbs.forEach((limb, i) => {
      if (limb) limb.rotation.x = Math.sin(state.clock.elapsedTime * 0.7 + i * 0.8) * (i === 0 || i === 3 ? 0.06 : 0.012);
    });
  });
  return <primitive object={scene} />;
}
export default function Tars() {
  const group = useRef<THREE.Group>(null);
  const status = useJourney((s) => s.chatStatus);
  useFrame((state, dt) => {
    if (!group.current) return;
    offset.set(Math.min(3.7, state.viewport.aspect * 2.3), -1.7, -7).applyQuaternion(state.camera.quaternion);
    target.copy(state.camera.position).add(offset);
    group.current.position.lerp(target, Math.min(1, dt * 8));
    group.current.quaternion.copy(state.camera.quaternion);
  });
  const color = status === "recording" ? "#f18776" : status === "thinking" ? "#f5b545" : status === "speaking" ? "#8cdbbc" : "#9cdcf7";
  return <group ref={group} scale={0.4}>
    <ModelSlot name="tars"><TarsModel /></ModelSlot>
    {[0, 1, 2, 3].map((i) => <Indicator key={i} position={[0.1125, 0.5 - i * 0.035, 0.172]} size={[i === 0 ? 0.12 : 0.09, 0.009, 0.006]} color={color} />)}
  </group>;
}
