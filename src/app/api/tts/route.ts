import { NextResponse } from "next/server";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const MAX_TEXT = 500;

// Gemini TTS returns raw 16-bit PCM at 24kHz mono; wrap it in a WAV header
// so the browser <audio> element can play it directly.
function pcmToWav(pcm: Buffer, sampleRate = 24000): Buffer {
  const header = Buffer.alloc(44);
  header.write("RIFF", 0);
  header.writeUInt32LE(36 + pcm.length, 4);
  header.write("WAVE", 8);
  header.write("fmt ", 12);
  header.writeUInt32LE(16, 16);
  header.writeUInt16LE(1, 20);
  header.writeUInt16LE(1, 22);
  header.writeUInt32LE(sampleRate, 24);
  header.writeUInt32LE(sampleRate * 2, 28);
  header.writeUInt16LE(2, 32);
  header.writeUInt16LE(16, 34);
  header.write("data", 36);
  header.writeUInt32LE(pcm.length, 40);
  return Buffer.concat([header, pcm]);
}

async function geminiTts(key: string, text: string): Promise<Buffer> {
  const res = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash-preview-tts:generateContent?key=${key}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts: [{ text }] }],
        generationConfig: {
          responseModalities: ["AUDIO"],
          speechConfig: {
            voiceConfig: { prebuiltVoiceConfig: { voiceName: "Charon" } },
          },
        },
      }),
    }
  );
  if (!res.ok) throw new Error(`Gemini TTS ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const b64 = data?.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
  if (!b64) throw new Error("Gemini TTS: no audio in response");
  return Buffer.from(b64, "base64");
}

export async function POST(req: Request) {
  if (!rateLimit(`tts:${clientIp(req)}`, 10, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: { text?: string };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }
  const text = (body.text ?? "").trim().slice(0, MAX_TEXT);
  if (!text) return NextResponse.json({ error: "no_text" }, { status: 400 });

  const keys = [process.env.GEMINI_API_KEY, process.env.GEMINI_API_KEY_FALLBACK].filter(
    (k): k is string => !!k
  );
  for (const key of keys) {
    try {
      const pcm = await geminiTts(key, text);
      return new NextResponse(new Uint8Array(pcmToWav(pcm)), {
        headers: { "Content-Type": "audio/wav", "Cache-Control": "no-store" },
      });
    } catch (e) {
      console.error("[api/tts] failed:", e);
    }
  }
  return NextResponse.json({ error: "tts_unavailable" }, { status: 502 });
}
