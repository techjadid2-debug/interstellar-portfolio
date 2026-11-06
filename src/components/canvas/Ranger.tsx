"use client";
import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { Indicator } from "./ShipParts";
import EngineGlow from "./EngineGlow";
import { ModelSlot, useModel } from "./Model";
import { scrollState } from "./journey";
import { useJourney } from "@/store/useJourney";
function RangerModel() {
  const scene = useModel("ranger");
  return <primitive object={scene} />;
}
export default function Ranger() {
  const group = useRef<THREE.Group>(null);
  // Narrow screens: keep the flight path inside the frame.
  const mobile = useJourney((s) => s.mobile);
  useFrame((state) => {
    if (!group.current) return;
    const travel = THREE.MathUtils.smoothstep(scrollState.current, .12, .4);
    group.current.position.set((4 - travel * 3) * (mobile ? 0.35 : 1), -1.5 + Math.sin(travel * Math.PI) * .8, -62 - travel * 37);
    group.current.rotation.set(.14, -.2 + travel * .5, -.2 + Math.sin(state.clock.elapsedTime * .3) * .025);
  });
  return <group ref={group} scale={.85}>
    <ModelSlot name="ranger"><RangerModel /></ModelSlot>
    {[-1, 1].map((side) => <group key={side}>
      <EngineGlow position={[side * .75, .29, 1.6]} size={.55} color="#8ecfff" intensity={2.8} />
      <Indicator position={[side * 1.15, .3, .65]} size={[.03, .03, .02]} color={side === 1 ? "#7de2c1" : "#fa987c"} />
    </group>)}
  </group>;
}
