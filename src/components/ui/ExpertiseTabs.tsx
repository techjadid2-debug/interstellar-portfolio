"use client";
import { useRef } from "react";
import { useTranslations } from "next-intl";
import { useJourney, type Discipline } from "@/store/useJourney";
const DISCIPLINES: Discipline[] = ["ai", "robotics", "physics"];
export default function ExpertiseTabs() {
  const t = useTranslations("expertise");
  const ui = useTranslations("interface");
  const discipline = useJourney((s) => s.discipline);
  const setDiscipline = useJourney((s) => s.setDiscipline);
  const lite = useJourney((s) => !s.ready || s.reducedMotion || s.sceneFailed || s.quality === "lite" || (s.quality === "auto" && s.mobile));
  const refs = useRef<(HTMLButtonElement | null)[]>([]);
  return <div className="expertise-widget">
    <div className="discipline-tabs" role="tablist" aria-label={t("title")}>
      {DISCIPLINES.map((d, index) => <button key={d} ref={(el) => { refs.current[index] = el; }} role="tab" id={`tab-${d}`} aria-controls={`panel-${d}`} aria-selected={d === discipline} tabIndex={d === discipline ? 0 : -1} onClick={() => setDiscipline(d)} onKeyDown={(e) => {
        const next = e.key === "ArrowRight" ? (index + 1) % 3 : e.key === "ArrowLeft" ? (index + 2) % 3 : e.key === "Home" ? 0 : e.key === "End" ? 2 : -1;
        if (next >= 0) { e.preventDefault(); setDiscipline(DISCIPLINES[next]); refs.current[next]?.focus(); }
      }}>{t(`${d}.title`)}</button>)}
    </div>
    {DISCIPLINES.map((d) => <div key={d} id={`panel-${d}`} role="tabpanel" aria-labelledby={`tab-${d}`} hidden={d !== discipline} tabIndex={0} className="discipline-panel">
      <div className={`discipline-symbol symbol-${d}`} aria-hidden="true">{d === "ai" ? "◎" : d === "robotics" ? "⌘" : "∿"}</div>
      <h3>{t(`${d}.title`)}</h3><p>{t(`${d}.desc`)}</p><p className="skill-line">{t(`${d}.skills`)}</p>
      <div className="model-caption"><span className="eyebrow">{ui("modelNote")}</span><p>{t(`${d}.detail`)}</p>{lite && <small>{ui("staticNote")}</small>}</div>
    </div>)}
  </div>;
}
