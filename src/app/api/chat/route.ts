import { NextResponse } from "next/server";
import { tarsReply, type ChatMessage } from "@/lib/tars";
import { rateLimit, clientIp } from "@/lib/rateLimit";

const MAX_MESSAGES = 8;
const MAX_CHARS = 1000;

export async function POST(req: Request) {
  if (!rateLimit(`chat:${clientIp(req)}`, 15, 60_000)) {
    return NextResponse.json({ error: "rate_limited" }, { status: 429 });
  }

  let body: { messages?: ChatMessage[] };
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "invalid_json" }, { status: 400 });
  }

  const raw = Array.isArray(body.messages) ? body.messages : [];
  const messages: ChatMessage[] = raw
    .filter(
      (m): m is ChatMessage =>
        !!m &&
        (m.role === "user" || m.role === "assistant") &&
        typeof m.content === "string" &&
        m.content.trim().length > 0
    )
    .slice(-MAX_MESSAGES)
    .map((m) => ({ role: m.role, content: m.content.slice(0, MAX_CHARS) }));

  if (messages.length === 0 || messages[messages.length - 1].role !== "user") {
    return NextResponse.json({ error: "no_user_message" }, { status: 400 });
  }

  try {
    const reply = await tarsReply(messages);
    return NextResponse.json({ reply });
  } catch (e) {
    console.error("[api/chat] all providers failed:", e);
    return NextResponse.json({ error: "ai_unavailable" }, { status: 502 });
  }
}
