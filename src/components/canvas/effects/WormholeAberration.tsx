"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import { ChromaticAberrationEffect } from "postprocessing";
import * as THREE from "three";
import { scrollState } from "../journey";
// Colour fringing that ramps up only while the camera is inside the wormhole tunnel.
export default function WormholeAberration() {
  const effect = useMemo(() => new ChromaticAberrationEffect({ offset: new THREE.Vector2(0, 0), radialModulation: true, modulationOffset: 0.25 }), []);
  useFrame(() => {
    const t = scrollState.current;
    const inside = THREE.MathUtils.smoothstep(t, 0.19, 0.25) * (1 - THREE.MathUtils.smoothstep(t, 0.31, 0.37));
    const amount = inside * 0.0045;
    effect.offset.set(amount, amount * 0.6);
  });
  return <primitive object={effect} />;
}
