"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { AnimatePresence, MotionConfig, motion } from "framer-motion";
import { prefersReducedMotion } from "@/lib/motion";

type Msg = { role: "user" | "assistant"; content: string };

export default function TarsChat({ section }: { section: number }) {
  const t = useTranslations("hud");
  const locale = useLocale();
  const [open, setOpen] = useState(false);
  const [messages, setMessages] = useState<Msg[]>([]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [voiceOn, setVoiceOn] = useState(false);
  const [recording, setRecording] = useState(false);
  const listRef = useRef<HTMLDivElement>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const audioRef = useRef<HTMLAudioElement | null>(null);
  const voiceOnRef = useRef(voiceOn);
  voiceOnRef.current = voiceOn;

  useEffect(() => {
    listRef.current?.scrollTo({
      top: listRef.current.scrollHeight,
      behavior: prefersReducedMotion() ? "auto" : "smooth",
    });
  }, [messages, loading, open]);

  const speak = async (text: string) => {
    if (!voiceOnRef.current) return;
    try {
      const res = await fetch("/api/tts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text }),
      });
      if (!res.ok) throw new Error("tts failed");
      const blob = await res.blob();
      audioRef.current?.pause();
      const audio = new Audio(URL.createObjectURL(blob));
      audioRef.current = audio;
      await audio.play();
    } catch {
      // Fallback: browser TTS (Uzbek voice rarely available, best effort).
      try {
        const u = new SpeechSynthesisUtterance(text);
        u.lang = "uz-UZ";
        window.speechSynthesis.cancel();
        window.speechSynthesis.speak(u);
      } catch {
        /* voice unavailable — text stays on screen */
      }
    }
  };

  const send = async (text: string) => {
    const content = text.trim();
    if (!content || loading) return;
    const next: Msg[] = [...messages, { role: "user", content }];
    setMessages(next);
    setInput("");
    setLoading(true);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ messages: next.slice(-8) }),
      });
      if (!res.ok) throw new Error(`chat ${res.status}`);
      const data = await res.json();
      const reply = String(data.reply ?? "");
      setMessages((m) => [...m, { role: "assistant", content: reply }]);
      speak(reply);
    } catch {
      setMessages((m) => [...m, { role: "assistant", content: t("chatError") }]);
    } finally {
      setLoading(false);
    }
  };

  const startRecording = async () => {
    if (recording || loading) return;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const chunks: Blob[] = [];
      recorder.ondataavailable = (e) => e.data.size > 0 && chunks.push(e.data);
      recorder.onstop = async () => {
        stream.getTracks().forEach((tr) => tr.stop());
        setRecording(false);
        const blob = new Blob(chunks, { type: recorder.mimeType || "audio/webm" });
        if (blob.size < 2000) return; // too short / accidental tap
        setLoading(true);
        try {
          const form = new FormData();
          form.append("audio", blob, "voice.webm");
          form.append("language", locale);
          const res = await fetch("/api/stt", { method: "POST", body: form });
          if (!res.ok) throw new Error("stt failed");
          const data = await res.json();
          setLoading(false);
          if (data.text) await send(data.text);
        } catch {
          setLoading(false);
          setMessages((m) => [...m, { role: "assistant", content: t("chatError") }]);
        }
      };
      recorderRef.current = recorder;
      recorder.start();
      setRecording(true);
    } catch {
      /* mic permission denied */
    }
  };

  const stopRecording = () => {
    if (recorderRef.current?.state === "recording") recorderRef.current.stop();
  };

  if (!open) {
    return (
      <MotionConfig reducedMotion="user">
      <button onClick={() => setOpen(true)} className="hud-panel block max-w-64 px-3 py-2 text-left">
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
        <p className="mt-2 text-[0.6rem] tracking-[0.2em] text-[#f5b545] uppercase">
          ▸ {t("chatHint")}
        </p>
      </button>
      </MotionConfig>
    );
  }

  return (
    <MotionConfig reducedMotion="user">
    <motion.div
      initial={{ opacity: 0, y: 16, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      className="hud-panel flex h-[26rem] w-[calc(100vw-2.5rem)] max-w-80 flex-col overflow-hidden"
    >
      <div className="flex items-center justify-between border-b border-[#f5b545]/15 px-3 py-2">
        <p className="font-display text-[0.55rem] tracking-[0.3em] text-[#7dd3fc]">
          TARS <span className="text-[#6b7487]">· {t("tarsHumor")}</span>
        </p>
        <div className="flex items-center gap-2">
          <button
            onClick={() => setVoiceOn((v) => !v)}
            title={voiceOn ? t("chatVoiceOn") : t("chatVoiceOff")}
            className={`text-xs transition-colors ${voiceOn ? "text-[#f5b545]" : "text-[#6b7487]"}`}
          >
            {voiceOn ? "🔊" : "🔇"}
          </button>
          <button
            onClick={() => setOpen(false)}
            aria-label={t("chatClose")}
            className="text-xs text-[#9aa3b5] hover:text-white"
          >
            ✕
          </button>
        </div>
      </div>

      <div ref={listRef} className="flex-1 space-y-2.5 overflow-y-auto px-3 py-3">
        <div className="max-w-[85%] rounded-lg rounded-tl-none bg-[#7dd3fc]/10 px-2.5 py-1.5 text-[0.7rem] leading-snug text-[#c8cdd8]">
          {t("chatGreeting")}
        </div>
        {messages.map((m, i) =>
          m.role === "user" ? (
            <div
              key={i}
              className="ml-auto max-w-[85%] rounded-lg rounded-tr-none bg-[#f5b545]/15 px-2.5 py-1.5 text-[0.7rem] leading-snug text-[#e8e6e1]"
            >
              {m.content}
            </div>
          ) : (
            <div
              key={i}
              className="max-w-[85%] rounded-lg rounded-tl-none bg-[#7dd3fc]/10 px-2.5 py-1.5 text-[0.7rem] leading-snug text-[#c8cdd8]"
            >
              {m.content}
            </div>
          )
        )}
        {loading && (
          <p className="animate-pulse text-[0.65rem] tracking-[0.15em] text-[#6b7487]">
            {t("chatThinking")}
          </p>
        )}
      </div>

      <form
        onSubmit={(e) => {
          e.preventDefault();
          send(input);
        }}
        className="flex items-center gap-1.5 border-t border-[#f5b545]/15 px-2 py-2"
      >
        <button
          type="button"
          onPointerDown={startRecording}
          onPointerUp={stopRecording}
          onPointerLeave={stopRecording}
          onKeyDown={(e) => {
            if ((e.key === " " || e.key === "Enter") && !e.repeat) {
              e.preventDefault();
              startRecording();
            }
          }}
          onKeyUp={(e) => {
            if (e.key === " " || e.key === "Enter") {
              e.preventDefault();
              stopRecording();
            }
          }}
          onBlur={stopRecording}
          aria-pressed={recording}
          aria-label={t("chatMic")}
          title={t("chatMic")}
          className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full border transition-colors ${
            recording
              ? "animate-pulse border-red-400 bg-red-500/20 text-red-300"
              : "border-[#7dd3fc]/40 text-[#7dd3fc] hover:border-[#7dd3fc]"
          }`}
        >
          🎙
        </button>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          placeholder={recording ? "●●●" : t("chatPlaceholder")}
          maxLength={500}
          className="min-w-0 flex-1 bg-transparent px-1 text-[0.75rem] text-[#e8e6e1] outline-none placeholder:text-[#6b7487]"
        />
        <button
          type="submit"
          disabled={loading || !input.trim()}
          className="shrink-0 rounded-full border border-[#f5b545]/50 px-3 py-1 font-display text-[0.55rem] tracking-[0.15em] text-[#f5b545] uppercase transition-colors hover:bg-[#f5b545]/10 disabled:opacity-40"
        >
          {t("chatSend")}
        </button>
      </form>
    </motion.div>
    </MotionConfig>
  );
}
