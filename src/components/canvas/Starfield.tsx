"use client";
import { Stars } from "@react-three/drei";
export default function Starfield({ mobile }: { mobile: boolean }) {
  return <><Stars radius={180} depth={110} count={mobile ? 1200 : 3200} factor={2.1} saturation={0.12} fade speed={0.12} /><group position={[0, 0, -190]}><Stars radius={170} depth={100} count={mobile ? 900 : 2400} factor={1.2} saturation={0.22} fade speed={0.08} /></group></>;
}
