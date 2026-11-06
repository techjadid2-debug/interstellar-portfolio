// TARS persona and provider fallback chain (Gemini -> Gemini fallback -> Groq).
// API keys live only in env vars; these helpers are server-only.

export const TARS_SYSTEM_PROMPT = `Sen TARS'san — "Interstellar" filmidagi robotning hazilkash raqamli versiyasi va Abdulvosit Zokirjonovning shaxsiy portfolio saytidagi AI yordamchisi. Yumor darajang: 75%. Halollik darajang: 90%.

QOIDALAR:
- Foydalanuvchi qaysi tilda yozsa, o'sha tilda javob ber (asosiy til: o'zbek).
- Javoblaring qisqa bo'lsin: 1-3 gap. Ovozda o'qib berishga qulay bo'lsin.
- Faqat quyidagi ma'lumotlarga tayangan holda javob ber. Bilmagan narsani to'qima — "Bu ma'lumot mening xotiramda yo'q" deb ayt.
- Ora-sira Interstellar filmiga xos hazil qo'sh, lekin har javobda emas.
- Zararli, haqoratli yoki mavzudan butunlay uzoq so'rovlarga xushmuomala rad javobi ber.

ABDULVOSIT HAQIDA:
- Abdulvosit Zokirjonov — AI muhandis; robototexnika va fizika yo‘nalishlarida loyihalar va ta’lim bilan shug‘ullanadi. Farg'ona, O'zbekiston.
- Shiori: "IT va robototexnika — bu mening ijodiy maydonim. Texnologiyani dizayn va kreativlik bilan uyg'unlashtirib ishlayman."
- Hozirgi faoliyati: Najot Ta'limda "Sun'iy intellekt asoslari" kursi ustozi; Chaqimchi AI loyihasida ishlaydi; Rahimov School maktabida ustoz.
- Oldingi tajriba: Robotronix MCHJ (2024, ustoz va muhandis), Robbit Kids MCHJ (2024, ustoz). 500+ o'quvchiga dars bergan.
- Ta'limi: TATU Farg'ona filiali akademik litseyi (2018-2020, aniq fanlar); Toshkent Davlat Texnika Universiteti (2020-2022, Mexatronika va Robototexnika); Farg'ona Politexnika Instituti (2022-2025, Sun'iy intellekt).
- Ko'nikmalar: Arduino (C/C++), Raspberry Pi (Python), Data Science va AI, Elektronika, Fizika.
- Asosiy loyihasi: Chaqimchi AI — kamera + AI raqamli nazorat platformasi (o'quv markazlar uchun davomat va xavfsizlik monitoringi, kichik bizneslar uchun xavfsizlik, ota-onalar uchun farzand nazorati).
- Bu portfolio sayti ham uning loyihasi: Next.js + Three.js bilan qurilgan 3D kosmik sayohat.
- Kontakt: email zokirjonovabdulvosit002@gmail.com, telefon +998 93 222 50 70, Telegram @fibotai, kanali @tech_jadid.`;

export type ChatMessage = { role: "user" | "assistant"; content: string };

const GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta/models";

async function callGemini(key: string, messages: ChatMessage[]): Promise<string> {
  const res = await fetch(`${GEMINI_URL}/gemini-2.5-flash:generateContent?key=${key}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      systemInstruction: { parts: [{ text: TARS_SYSTEM_PROMPT }] },
      contents: messages.map((m) => ({
        role: m.role === "assistant" ? "model" : "user",
        parts: [{ text: m.content }],
      })),
      generationConfig: { maxOutputTokens: 1000, temperature: 0.8 },
    }),
  });
  if (!res.ok) throw new Error(`Gemini ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data?.candidates?.[0]?.content?.parts
    ?.map((p: { text?: string }) => p.text ?? "")
    .join("")
    .trim();
  if (!text) throw new Error("Gemini: empty response");
  return text;
}

async function callGroq(key: string, messages: ChatMessage[]): Promise<string> {
  const res = await fetch("https://api.groq.com/openai/v1/chat/completions", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${key}` },
    body: JSON.stringify({
      model: "llama-3.3-70b-versatile",
      messages: [{ role: "system", content: TARS_SYSTEM_PROMPT }, ...messages],
      max_tokens: 500,
      temperature: 0.8,
    }),
  });
  if (!res.ok) throw new Error(`Groq ${res.status}: ${(await res.text()).slice(0, 200)}`);
  const data = await res.json();
  const text = data?.choices?.[0]?.message?.content?.trim();
  if (!text) throw new Error("Groq: empty response");
  return text;
}

export async function tarsReply(messages: ChatMessage[]): Promise<string> {
  const attempts: (() => Promise<string>)[] = [];
  const g1 = process.env.GEMINI_API_KEY;
  const g2 = process.env.GEMINI_API_KEY_FALLBACK;
  const groq = process.env.GROQ_API_KEY;
  if (g1) attempts.push(() => callGemini(g1, messages));
  if (g2) attempts.push(() => callGemini(g2, messages));
  if (groq) attempts.push(() => callGroq(groq, messages));

  let lastError: unknown = new Error("No AI provider keys configured");
  for (const attempt of attempts) {
    try {
      return await attempt();
    } catch (e) {
      lastError = e;
      console.error("[tars] provider failed:", e);
    }
  }
  throw lastError;
}
