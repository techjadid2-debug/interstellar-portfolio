"use client";
import { Component, type ReactNode } from "react";
import dynamic from "next/dynamic";
import { useJourney } from "@/store/useJourney";
const Experience = dynamic(() => import("./Experience"), { ssr: false, loading: () => null });
class SceneBoundary extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch() { useJourney.setState({ sceneFailed: true }); }
  render() { return this.state.failed ? null : this.props.children; }
}
const CHAPTER_ART = ["gargantua", "passage", "miller", "mann", "edmunds", "tesseract"] as const;

export default function SceneWrapper() {
  const section = useJourney((s) => s.section);
  const ready = useJourney((s) => s.ready);
  const reduced = useJourney((s) => s.reducedMotion);
  const quality = useJourney((s) => s.quality);
  const failed = useJourney((s) => s.sceneFailed);
  const autoFallback = useJourney((s) => s.autoFallback);
  const show = ready && !reduced && !failed && !autoFallback && quality !== "lite";
  return <>
    <div className="cosmic-backdrop" data-chapter={CHAPTER_ART[section] ?? CHAPTER_ART[0]} aria-hidden="true" />
    {show && <SceneBoundary><Experience /></SceneBoundary>}
    <div className="scene-scrim" aria-hidden="true" />
  </>;
}
