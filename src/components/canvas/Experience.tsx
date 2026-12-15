"use client";
import { Suspense, useEffect, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame, useThree } from "@react-three/fiber";
import type { Group } from "three";
import { Environment, Lightformer } from "@react-three/drei";
import CameraRig from "./CameraRig";
import Starfield from "./Starfield";
import Gargantua from "./Gargantua";
import Wormhole from "./Wormhole";
import Planet from "./Planet";
import Endurance from "./Endurance";
import Tesseract from "./Tesseract";
import Tars from "./Tars";
import Effects from "./Effects";
import Saturn from "./Saturn";
import Ranger from "./Ranger";
import ScienceModels from "./ScienceModels";
import { FlightDeck, OrbitalTerrain } from "./WorldDetails";
import { POS, POS_MOBILE, scrollState } from "./journey";
import { useJourney } from "@/store/useJourney";
import { preloadModels } from "./Model";
import { SUN_POSITION, FILL_POSITION, SUN_COLOR, FILL_COLOR } from "./lighting";

function Lighting() {
  return <><ambientLight intensity={0.08} /><hemisphereLight args={["#b9d8f6", "#171322", 0.45]} /><directionalLight position={SUN_POSITION} intensity={3.2} color={SUN_COLOR} /><directionalLight position={FILL_POSITION} intensity={0.9} color={FILL_COLOR} />
    <Environment frames={1} resolution={128} environmentIntensity={0.6}>
      <Lightformer position={[0, 5, -5]} rotation={[Math.PI / 4, 0, 0]} scale={[10, 3, 1]} intensity={3} color="#e5f1ff" />
      <Lightformer position={[-5, 0, 0]} rotation={[0, Math.PI / 2, 0]} scale={[4, 7, 1]} intensity={1.5} color="#8fb0d5" />
      <Lightformer position={[5, 1, 0]} rotation={[0, -Math.PI / 2, 0]} scale={[2, 8, 1]} intensity={2} color="#f3dab0" />
    </Environment>
  </>;
}
function SceneRegion({ index, children }: { index: number; children: ReactNode }) {
  const group = useRef<Group>(null);
  useFrame(() => {
    if (group.current) {
      const p = scrollState.current * 5;
      group.current.visible = p >= index - 0.35 && p <= index + 0.96;
    }
  });
  return <group ref={group} visible={false}>{children}</group>;
}
function StageDirector({ medium }: { medium: boolean }) {
  const [stage, setStage] = useState(() => Math.min(5, Math.floor(scrollState.current * 5 + 0.001)));
  const mobile = useJourney((s) => s.mobile);
  const planets = mobile ? POS_MOBILE : POS;
  const last = useRef(stage);
  useFrame(() => {
    const next = Math.min(5, Math.floor(scrollState.current * 5 + 0.001));
    if (last.current !== next) { last.current = next; setStage(next); }
  });
  const near = (index: number) => Math.abs(index - stage) <= 1;
  return <>
    {near(0) && <SceneRegion index={0}><Gargantua medium={medium} /><Endurance /></SceneRegion>}
    {near(1) && <SceneRegion index={1}><Wormhole medium={medium} /><Saturn medium={medium} /><Ranger /></SceneRegion>}
    {near(2) && <SceneRegion index={2}><Planet kind="miller" position={planets.miller} radius={4} medium={medium} /><OrbitalTerrain kind="miller" medium={medium} /><ScienceModels /></SceneRegion>}
    {near(3) && <SceneRegion index={3}><Planet kind="mann" position={planets.mann} radius={5} medium={medium} /><OrbitalTerrain kind="mann" medium={medium} /></SceneRegion>}
    {near(4) && <SceneRegion index={4}><Planet kind="edmunds" position={planets.edmunds} radius={4.2} medium={medium} /><OrbitalTerrain kind="edmunds" medium={medium} /></SceneRegion>}
    {near(5) && <SceneRegion index={5}><Tesseract /></SceneRegion>}
    <Tars />
  </>;
}
// Registered inside the Canvas so the listener is removed before R3F forces a context loss on unmount.
function ContextGuard() {
  const gl = useThree((s) => s.gl);
  useEffect(() => {
    const element = gl.domElement;
    const onLost = (event: Event) => { event.preventDefault(); useJourney.setState({ sceneFailed: true }); };
    element.addEventListener("webglcontextlost", onLost);
    return () => element.removeEventListener("webglcontextlost", onLost);
  }, [gl]);
  return null;
}
function PerformanceGuard({ onSlow }: { onSlow: () => void }) {
  const stats = useRef({ frames: 0, elapsed: 0, warmup: 0, slow: 0, reported: false });
  useFrame((_, dt) => {
    const s = stats.current;
    if (s.reported || document.hidden || dt > 0.5) return;
    s.warmup += dt;
    if (s.warmup < 5) return;
    s.frames++; s.elapsed += dt;
    if (s.elapsed >= 2) {
      s.slow = s.frames / s.elapsed < 45 ? s.slow + 1 : 0;
      s.frames = 0; s.elapsed = 0;
      if (s.slow >= 3) { s.reported = true; onSlow(); }
    }
  });
  return null;
}
export default function Experience() {
  const quality = useJourney((s) => s.quality);
  const mobile = useJourney((s) => s.mobile);
  // Auto on phones and tablets starts in the lighter tier; a second slowdown hides 3D entirely.
  const [medium, setMedium] = useState(() => quality === "auto" && mobile);
  const [visible, setVisible] = useState(true);
  useEffect(() => {
    const update = () => setVisible(!document.hidden);
    update(); document.addEventListener("visibilitychange", update);
    return () => document.removeEventListener("visibilitychange", update);
  }, []);
  const degraded = quality === "auto" && medium;
  useEffect(() => { preloadModels(degraded); }, [degraded]);
  return <div className="fixed inset-0 z-0" aria-hidden="true">
    <Canvas frameloop={visible ? "always" : "never"} dpr={degraded ? [1, 1.25] : [1, 2]} camera={{ fov: 52, near: 0.1, far: 460, position: [0, 3, 0] }}
      gl={{ antialias: false, powerPreference: "high-performance" }}>
      <ContextGuard />
      <color attach="background" args={["#04060d"]} />
      <Lighting /><CameraRig /><FlightDeck /><Starfield mobile={degraded} />
      <Suspense fallback={null}><StageDirector medium={degraded} /></Suspense>
      <Effects medium={degraded} />
      {quality === "auto" && <PerformanceGuard key={medium ? "medium" : "full"} onSlow={() => { if (medium) useJourney.setState({ autoFallback: true }); else setMedium(true); }} />}
    </Canvas>
  </div>;
}
