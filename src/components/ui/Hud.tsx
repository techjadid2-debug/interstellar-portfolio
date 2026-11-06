"use client";
import { useRef, useState } from "react";
import { useTranslations } from "next-intl";
import dynamic from "next/dynamic";
import { useJourney, type Quality } from "@/store/useJourney";
const TarsChat = dynamic(() => import("./TarsChat"));
export default function Hud() {
  const t = useTranslations("interface");
  const h = useTranslations("hud");
  const quality = useJourney((s) => s.quality);
  const reduced = useJourney((s) => s.reducedMotion);
  const failed = useJourney((s) => s.sceneFailed);
  const autoFallback = useJourney((s) => s.autoFallback);
  const section = useJourney((s) => s.section);
  const setQuality = useJourney((s) => s.setQuality);
  const audio = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);
  const toggleMusic = async () => {
    if (!audio.current) return;
    if (playing) { audio.current.pause(); return; }
    try { audio.current.volume = 0.3; await audio.current.play(); } catch { setMissing(true); }
  };
  return <>
    <div className="scene-controls">
      <audio ref={audio} src="/audio/interstellar.mp3" loop preload="none" onPlay={() => setPlaying(true)} onPause={() => setPlaying(false)} onError={() => setMissing(true)} />
      <button className="icon-button hud-panel" onClick={toggleMusic} disabled={missing} aria-pressed={playing} aria-label={playing ? h("audioPause") : h("audioPlay")} title={missing ? h("audioMissing") : h("audioPlay")}><span aria-hidden="true">{playing ? "Ⅱ" : "♫"}</span></button>
      <details className="quality-menu"><summary className="hud-panel">◈ <span>{t(quality)}</span></summary>
        <div className="quality-popover"><p>{t("quality")}</p><div className="quality-options">
          {(["auto", "high", "lite"] as Quality[]).map((q) => <button key={q} onClick={() => setQuality(q)} aria-pressed={quality === q}>{t(q)}</button>)}
        </div><small>{reduced ? t("reduced") : failed ? t("sceneFallback") : autoFallback ? t("autoLite") : t("qualityHint")}</small></div>
      </details>
      {missing && <span className="sr-only" role="status">{h("audioMissing")}</span>}
    </div>
    {(failed || autoFallback) && <p className="scene-notice" role="status">{t(failed ? "sceneFallback" : "autoLite")}</p>}
    <TarsChat section={section} />
  </>;
}
