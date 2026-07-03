import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";

export const alt = "Abdulvosit Zokirjonov";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const messages = (await import(`../../../messages/${locale}.json`)).default;
  const orbitron = await readFile(
    join(process.cwd(), "assets/fonts/orbitron-600.woff")
  );

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          backgroundColor: "#04060d",
          backgroundImage:
            "radial-gradient(circle at 82% 40%, rgba(245,181,69,0.22) 0%, rgba(245,181,69,0.06) 22%, transparent 45%)",
          padding: "80px",
          fontFamily: "Orbitron",
        }}
      >
        {/* Gargantua: black hole with accretion ring */}
        <div
          style={{
            position: "absolute",
            right: "90px",
            top: "160px",
            width: "310px",
            height: "310px",
            borderRadius: "50%",
            backgroundColor: "#04060d",
            border: "3px solid rgba(245,181,69,0.9)",
            boxShadow:
              "0 0 60px rgba(245,181,69,0.55), inset 0 0 45px rgba(245,181,69,0.35)",
          }}
        />
        <div
          style={{
            position: "absolute",
            right: "40px",
            top: "305px",
            width: "410px",
            height: "18px",
            borderRadius: "50%",
            backgroundImage:
              "linear-gradient(90deg, transparent, rgba(245,181,69,0.85), rgba(255,224,166,0.95), rgba(245,181,69,0.85), transparent)",
          }}
        />
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "680px" }}>
          <div
            style={{
              fontSize: "26px",
              letterSpacing: "10px",
              color: "#7dd3fc",
            }}
          >
            {messages.hero.greeting}
          </div>
          <div
            style={{
              marginTop: "36px",
              fontSize: "78px",
              fontWeight: 600,
              color: "#e8e6e1",
              lineHeight: 1.1,
            }}
          >
            {messages.hero.name}
          </div>
          <div
            style={{
              fontSize: "78px",
              fontWeight: 600,
              color: "#f5b545",
              lineHeight: 1.1,
            }}
          >
            {messages.hero.surname}
          </div>
          <div
            style={{
              marginTop: "36px",
              fontSize: "30px",
              color: "#9aa3b5",
              letterSpacing: "3px",
            }}
          >
            {messages.hero.tagline}
          </div>
        </div>
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Orbitron", data: orbitron, style: "normal", weight: 600 }],
    }
  );
}
