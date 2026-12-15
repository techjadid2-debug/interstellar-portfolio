"use client";
import { useMemo } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { LensingEffect } from "./LensingEffect";
import { GARGANTUA_SCALE, POS, scrollState } from "../journey";
const world = new THREE.Vector3();
const center = new THREE.Vector2();
const SHADOW_RADIUS = 2 * GARGANTUA_SCALE;
export default function Lensing() {
  const effect = useMemo(() => new LensingEffect(), []);
  useFrame(({ camera, size }) => {
    // Only meaningful while Gargantua is in front of the camera (stages 0–1).
    const stageProgress = scrollState.current * 5;
    const visible = 1 - THREE.MathUtils.smoothstep(stageProgress, 0.9, 1.3);
    if (visible <= 0) { effect.setLens(center, 0.1, 1, 0); return; }
    world.copy(POS.gargantua).project(camera);
    if (world.z > 1) { effect.setLens(center, 0.1, 1, 0); return; }
    center.set((world.x + 1) / 2, (world.y + 1) / 2);
    const distance = camera.position.distanceTo(POS.gargantua);
    const fov = THREE.MathUtils.degToRad((camera as THREE.PerspectiveCamera).fov);
    const radius = (SHADOW_RADIUS / distance) / Math.tan(fov / 2) / 2;
    effect.setLens(center, radius, size.width / size.height, 0.32 * visible);
  });
  return <primitive object={effect} />;
}
