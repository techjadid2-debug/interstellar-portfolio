import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const MAX_AUDIO_BYTES = 5 * 1024 * 1024;

export async function POST(req: Request) {
  if (!rateLimit(`stt:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }
  const key = process.env.GROQ_API_KEY;
  if (!key) return NextResponse.json({ error: "not_configured" }, { status: 503 });

  const form = await req.formData();
  const audio = form.get("audio");
  if (!(audio instanceof Blob) || audio.size === 0 || audio.size > MAX_AUDIO_BYTES) {
    return NextResponse.json({ error: "bad_audio" }, { status: 400 });
  }

  // Allowlist the client-provided locale; never forward raw input upstream.
  const language = form.get("language") === "en" ? "en" : "uz";

  const upstream = new FormData();
  upstream.append("file", audio, audio.type.includes("mp4") ? "voice.mp4" : "voice.webm");
  upstream.append("model", "whisper-large-v3");
  upstream.append("language", language);
  upstream.append("response_format", "json");

  const res = await fetch("https://api.groq.com/openai/v1/audio/transcriptions", {
    method: "POST",
    headers: { Authorization: `Bearer ${key}` },
    body: upstream,
  });
  if (!res.ok) {
    console.error("[api/stt] Groq error:", res.status, (await res.text()).slice(0, 200));
    return NextResponse.json({ error: "stt_failed" }, { status: 502 });
  }
  const data = await res.json();
  return NextResponse.json({ text: String(data.text ?? "").trim() });
}
