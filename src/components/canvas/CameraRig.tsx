"use client";

import { useRef } from "react";
import { useFrame } from "@react-three/fiber";
import { useReducedMotion } from "framer-motion";
import * as THREE from "three";
import {
  SECTION_COUNT,
  sampleCameraPosition,
  sampleCameraTarget,
  scrollState,
} from "./journey";
import { useJourney } from "@/store/useJourney";

const pos = new THREE.Vector3();
const target = new THREE.Vector3();

export default function CameraRig() {
  const lastSection = useRef(0);
  const reducedMotion = useReducedMotion();

  useFrame((state, dt) => {
    const doc = document.documentElement;
    const max = doc.scrollHeight - window.innerHeight;
    scrollState.target = max > 0 ? window.scrollY / max : 0;
    if (reducedMotion) {
      scrollState.current = scrollState.target;
    } else {
      scrollState.current +=
        (scrollState.target - scrollState.current) * Math.min(1, dt * 2.5);
    }

    const t = scrollState.current;
    sampleCameraPosition(t, pos);
    sampleCameraTarget(t, target);

    if (!reducedMotion) {
      // Subtle zero-g drift so the ship never feels frozen.
      const e = state.clock.elapsedTime;
      pos.x += Math.sin(e * 0.31) * 0.06;
      pos.y += Math.cos(e * 0.23) * 0.05;
    }

    state.camera.position.copy(pos);
    state.camera.lookAt(target);

    const section = Math.min(
      SECTION_COUNT - 1,
      Math.max(0, Math.round(scrollState.target * (SECTION_COUNT - 1)))
    );
    if (section !== lastSection.current) {
      lastSection.current = section;
      useJourney.getState().setSection(section);
    }
  });

  return null;
}
