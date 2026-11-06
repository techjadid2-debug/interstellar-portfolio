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
export default function SceneWrapper() {
  const ready = useJourney((s) => s.ready);
  const reduced = useJourney((s) => s.reducedMotion);
  const quality = useJourney((s) => s.quality);
  const failed = useJourney((s) => s.sceneFailed);
  const autoFallback = useJourney((s) => s.autoFallback);
  const show = ready && !reduced && !failed && !autoFallback && quality !== "lite";
  return <>
    <div className="cosmic-backdrop" aria-hidden="true"><div className="static-orbit" /><div className="static-planet" /></div>
    {show && <SceneBoundary><Experience /></SceneBoundary>}
    <div className="scene-scrim" aria-hidden="true" />
  </>;
}
