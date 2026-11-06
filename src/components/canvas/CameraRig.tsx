"use client";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { sampleCameraPosition, sampleCameraTarget, scrollState } from "./journey";
const pos = new THREE.Vector3();
const target = new THREE.Vector3();
const BASE_FOV = 52;
export default function CameraRig() {
  useFrame((state, dt) => {
    scrollState.current = THREE.MathUtils.damp(scrollState.current, scrollState.target, 4, Math.min(dt, 0.1));
    const t = scrollState.current;
    sampleCameraPosition(t, pos);
    sampleCameraTarget(t, target);
    pos.y += Math.sin(state.clock.elapsedTime * 0.2) * 0.025;
    state.camera.position.copy(pos); state.camera.lookAt(target);
    // Inside the wormhole: a slow roll and a wider field of view sell the speed.
    const inside = THREE.MathUtils.smoothstep(t, 0.19, 0.25) * (1 - THREE.MathUtils.smoothstep(t, 0.31, 0.37));
    if (inside > 0) state.camera.rotateZ(Math.sin(state.clock.elapsedTime * 0.5) * 0.07 * inside);
    const camera = state.camera as THREE.PerspectiveCamera;
    const fov = BASE_FOV + 9 * inside;
    if (Math.abs(camera.fov - fov) > 0.01) { camera.fov = fov; camera.updateProjectionMatrix(); }
  });
  return null;
}
