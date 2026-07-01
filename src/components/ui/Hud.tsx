"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, motion } from "framer-motion";
import { Link, usePathname } from "@/i18n/navigation";
import { useJourney } from "@/store/useJourney";
import { SECTION_COUNT } from "@/components/canvas/journey";

// Miller's planet: 1 hour = 7 Earth years.
const MILLER_FACTOR = 7 * 365.25 * 24;

function LangSwitcher() {
  const locale = useLocale();
  const pathname = usePathname();
  return (
    <div className="hud-panel flex overflow-hidden text-[0.65rem] font-semibold tracking-[0.2em]">
      {(["uz", "en"] as const).map((l) => (
        <Link
          key={l}
          href={pathname}
          locale={l}
          className={`px-3 py-1.5 uppercase transition-colors ${
            locale === l ? "bg-[#f5b545]/20 text-[#f5b545]" : "text-[#9aa3b5] hover:text-white"
          }`}
        >
          {l}
        </Link>
      ))}
    </div>
  );
}

function TimeDilation() {
  const t = useTranslations("hud");
  const [seconds, setSeconds] = useState(0);
  useEffect(() => {
    const id = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(id);
  }, []);

  const earth = seconds * MILLER_FACTOR;
  const years = Math.floor(earth / (365.25 * 24 * 3600));
  const days = Math.floor((earth % (365.25 * 24 * 3600)) / 86400);
  const mm = String(Math.floor(seconds / 60)).padStart(2, "0");
  const ss = String(seconds % 60).padStart(2, "0");

  return (
    <div className="hud-panel px-3 py-2 text-right">
      <p className="font-display text-[0.55rem] tracking-[0.3em] text-[#f5b545]">{t("timeTitle")}</p>
      <p className="mt-1 font-mono text-[0.65rem] text-[#c8cdd8]">
        {t("timeSession")}: {mm}:{ss}
      </p>
      <p className="font-mono text-[0.65rem] text-[#7dd3fc]">
        {t("timeEarth")}: {years} {t("timeYears")} {days} {t("timeDays")}
      </p>
    </div>
  );
}

function AudioPlayer() {
  const t = useTranslations("hud");
  const audioRef = useRef<HTMLAudioElement>(null);
  const [playing, setPlaying] = useState(false);
  const [missing, setMissing] = useState(false);

  const toggle = async () => {
    const audio = audioRef.current;
    if (!audio || missing) return;
    try {
      if (playing) {
        audio.pause();
        setPlaying(false);
      } else {
        await audio.play();
        setPlaying(true);
      }
    } catch {
      setMissing(true);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <audio
        ref={audioRef}
        src="/audio/interstellar.mp3"
        loop
        preload="none"
        onError={() => setMissing(true)}
      />
      <button
        onClick={toggle}
        aria-label={playing ? t("audioPause") : t("audioPlay")}
        title={missing ? t("audioMissing") : playing ? t("audioPause") : t("audioPlay")}
        className={`hud-panel flex h-10 w-10 items-center justify-center transition-colors ${
          missing ? "cursor-not-allowed opacity-40" : "hover:border-[#f5b545]/60"
        }`}
      >
        {/* ticking clock face */}
        <span className="relative block h-5 w-5 rounded-full border border-[#f5b545]/70">
          <span
            className={`absolute left-1/2 top-1/2 block h-2 w-px origin-bottom -translate-x-1/2 -translate-y-full bg-[#f5b545] ${
              playing ? "animate-spin" : ""
            }`}
            style={{ animationDuration: "2s", transformOrigin: "50% 100%" }}
          />
        </span>
      </button>
      {missing && (
        <span className="hud-panel max-w-48 px-2 py-1 text-[0.6rem] text-[#9aa3b5]">
          {t("audioMissing")}
        </span>
      )}
    </div>
  );
}

function TarsCaption({ section }: { section: number }) {
  const t = useTranslations("hud");
  return (
    <div className="hud-panel max-w-64 px-3 py-2">
      <p className="font-display text-[0.55rem] tracking-[0.3em] text-[#7dd3fc]">
        TARS <span className="text-[#6b7487]">· {t("tarsHumor")}</span>
      </p>
      <AnimatePresence mode="wait">
        <motion.p
          key={section}
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -6 }}
          transition={{ duration: 0.35 }}
          className="mt-1 text-[0.7rem] leading-snug text-[#c8cdd8]"
        >
          {t(`tars.s${section}`)}
        </motion.p>
      </AnimatePresence>
    </div>
  );
}

function NavDots({ section }: { section: number }) {
  const t = useTranslations("hud");
  const go = (i: number) => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    window.scrollTo({ top: (i / (SECTION_COUNT - 1)) * max, behavior: "smooth" });
  };
  return (
    <div className="flex flex-col items-end gap-3">
      {Array.from({ length: SECTION_COUNT }, (_, i) => (
        <button
          key={i}
          onClick={() => go(i)}
          className="group flex items-center gap-2"
          aria-label={t(`nav.s${i}`)}
        >
          <span
            className={`text-[0.6rem] tracking-[0.2em] uppercase transition-opacity ${
              section === i
                ? "text-[#f5b545] opacity-100"
                : "text-[#9aa3b5] opacity-0 group-hover:opacity-100"
            }`}
          >
            {t(`nav.s${i}`)}
          </span>
          <span
            className={`block h-2 w-2 rounded-full border transition-all ${
              section === i
                ? "scale-125 border-[#f5b545] bg-[#f5b545]"
                : "border-[#9aa3b5]/60 bg-transparent group-hover:border-white"
            }`}
          />
        </button>
      ))}
    </div>
  );
}

export default function Hud() {
  const section = useJourney((s) => s.section);
  const t = useTranslations("hud");

  return (
    <div className="pointer-events-none fixed inset-0 z-20">
      <div className="pointer-events-auto absolute top-5 left-5 md:top-6 md:left-8">
        <p className="font-display text-[0.6rem] tracking-[0.4em] text-[#f5b545]">{t("brand")}</p>
      </div>
      <div className="pointer-events-auto absolute top-5 right-5 flex flex-col items-end gap-3 md:top-6 md:right-8">
        <LangSwitcher />
        <div className="hidden md:block">
          <TimeDilation />
        </div>
      </div>
      <div className="pointer-events-auto absolute top-1/2 right-5 hidden -translate-y-1/2 md:right-8 md:block">
        <NavDots section={section} />
      </div>
      <div className="pointer-events-auto absolute bottom-5 left-5 md:bottom-6 md:left-8">
        <AudioPlayer />
      </div>
      <div className="pointer-events-auto absolute right-5 bottom-5 md:right-8 md:bottom-6">
        <TarsCaption section={section} />
      </div>
    </div>
  );
}
