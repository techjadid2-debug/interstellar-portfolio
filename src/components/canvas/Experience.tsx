"use client";

import { Suspense, useEffect, useState } from "react";
import { Canvas } from "@react-three/fiber";
import CameraRig from "./CameraRig";
import Starfield from "./Starfield";
import Gargantua from "./Gargantua";
import Wormhole from "./Wormhole";
import Planet from "./Planet";
import Endurance from "./Endurance";
import Tesseract from "./Tesseract";
import Tars from "./Tars";
import Effects from "./Effects";
import { POS } from "./journey";

export default function Experience() {
  const [mobile, setMobile] = useState(true);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 768px)");
    const update = () => setMobile(mq.matches);
    update();
    mq.addEventListener("change", update);
    return () => mq.removeEventListener("change", update);
  }, []);

  return (
    <div className="fixed inset-0 z-0" aria-hidden>
      <Canvas
        dpr={[1, 1.75]}
        camera={{ fov: 55, near: 0.1, far: 500, position: [0, 1.2, 0] }}
        gl={{ antialias: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={["#04060d"]} />
        <ambientLight intensity={0.18} />
        <directionalLight position={[40, 30, 20]} intensity={1.3} />
        <Suspense fallback={null}>
          <Starfield mobile={mobile} />
          <Gargantua />
          <Wormhole />
          <Planet kind="miller" position={POS.miller} radius={4} />
          <Planet kind="mann" position={POS.mann} radius={4.5} />
          <Planet kind="edmunds" position={POS.edmunds} radius={3.6} />
          <Endurance />
          <Tesseract />
          <Tars />
        </Suspense>
        <CameraRig />
        {!mobile && <Effects />}
      </Canvas>
    </div>
  );
}
