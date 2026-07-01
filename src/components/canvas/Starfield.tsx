"use client";

import { Stars } from "@react-three/drei";

export default function Starfield({ mobile }: { mobile: boolean }) {
  const count = mobile ? 2500 : 6000;
  return (
    <>
      <Stars radius={220} depth={80} count={count} factor={4} saturation={0} fade speed={0.6} />
      <group position={[0, 0, -220]}>
        <Stars radius={200} depth={80} count={count} factor={4} saturation={0} fade speed={0.6} />
      </group>
    </>
  );
}
