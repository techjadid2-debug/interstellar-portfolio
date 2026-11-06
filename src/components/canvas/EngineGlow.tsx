"use client";
import { useMemo } from "react";
import * as THREE from "three";
// Soft additive light disc for engines and beacons. HDR colour so Bloom picks it up.
let shared: THREE.CanvasTexture | null = null;
function glowTexture() {
  if (shared) return shared;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 128;
  const ctx = canvas.getContext("2d")!;
  const gradient = ctx.createRadialGradient(64, 64, 0, 64, 64, 64);
  gradient.addColorStop(0, "rgba(255,255,255,1)");
  gradient.addColorStop(0.2, "rgba(255,255,255,0.7)");
  gradient.addColorStop(0.55, "rgba(255,255,255,0.18)");
  gradient.addColorStop(1, "rgba(255,255,255,0)");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, 128, 128);
  shared = new THREE.CanvasTexture(canvas);
  return shared;
}
export default function EngineGlow({ position, color = "#82caff", size = 0.5, intensity = 2.4 }: { position: [number, number, number]; color?: string; size?: number; intensity?: number }) {
  const texture = useMemo(() => glowTexture(), []);
  const hdr = useMemo(() => new THREE.Color(color).multiplyScalar(intensity), [color, intensity]);
  return <sprite position={position} scale={[size, size, 1]}>
    <spriteMaterial map={texture} color={hdr} transparent blending={THREE.AdditiveBlending} depthWrite={false} toneMapped={false} />
  </sprite>;
}
