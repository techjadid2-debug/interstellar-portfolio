"use client";
import { useEffect } from "react";
import { journeyProgress, locateJourney, SECTION_IDS } from "@/lib/journey";
import { useJourney } from "@/store/useJourney";
export default function JourneyController() {
  useEffect(() => {
    const mobile = matchMedia("(max-width: 1023px)");
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    let saved: string | null = null;
    try { saved = localStorage.getItem("endurance-quality-v1"); } catch { /* optional */ }
    const updateDevice = () => useJourney.setState({ mobile: mobile.matches, reducedMotion: motion.matches, ready: true });
    if (saved === "auto" || saved === "high" || saved === "lite") useJourney.setState({ quality: saved });
    updateDevice();
    mobile.addEventListener("change", updateDevice);
    motion.addEventListener("change", updateDevice);
    let anchors: number[] = [];
    let raf = 0;
    const update = () => {
      raf = 0;
      // Anchor positions can have subpixels; a scroll jump lands on whole pixels.
      const { section, progress } = locateJourney(window.scrollY + 97, anchors);
      journeyProgress.target = progress;
      if (useJourney.getState().section !== section) useJourney.getState().setSection(section);
    };
    const measure = () => {
      const max = Math.max(0, document.documentElement.scrollHeight - innerHeight);
      anchors = SECTION_IDS.map((id) => Math.min(max + 96, (document.getElementById(id)?.getBoundingClientRect().top ?? 0) + scrollY));
      update();
    };
    const onScroll = () => { if (!raf) raf = requestAnimationFrame(update); };
    const observer = new ResizeObserver(measure);
    observer.observe(document.body);
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", measure);
    measure();
    journeyProgress.current = journeyProgress.target;
    return () => {
      cancelAnimationFrame(raf); observer.disconnect();
      window.removeEventListener("scroll", onScroll); window.removeEventListener("resize", measure);
      mobile.removeEventListener("change", updateDevice); motion.removeEventListener("change", updateDevice);
    };
  }, []);
  return null;
}
