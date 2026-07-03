import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { ImageResponse } from "next/og";
import { routing } from "@/i18n/routing";
import { getPost, getPosts } from "@/lib/blog";

export const alt = "Blog";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export function generateStaticParams() {
  const slugs = new Set<string>();
  for (const locale of routing.locales) {
    for (const post of getPosts(locale)) slugs.add(post.slug);
  }
  return Array.from(slugs, (slug) => ({ slug }));
}

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const post = getPost(locale, slug);
  const orbitron = await readFile(
    join(process.cwd(), "assets/fonts/orbitron-600.woff")
  );

  const title = post?.title ?? "Blog";
  const date = post?.date ?? "";

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          backgroundColor: "#04060d",
          backgroundImage:
            "radial-gradient(circle at 88% 12%, rgba(245,181,69,0.28) 0%, rgba(245,181,69,0.07) 18%, transparent 40%), radial-gradient(circle at 8% 90%, rgba(125,211,252,0.14) 0%, transparent 35%)",
          padding: "90px",
          fontFamily: "Orbitron",
        }}
      >
        <div
          style={{
            fontSize: "24px",
            letterSpacing: "8px",
            color: "#7dd3fc",
          }}
        >
          ABDULVOSIT ZOKIRJONOV · BLOG
        </div>
        <div
          style={{
            marginTop: "44px",
            fontSize: title.length > 60 ? "50px" : "62px",
            fontWeight: 600,
            color: "#e8e6e1",
            lineHeight: 1.2,
            maxWidth: "1000px",
          }}
        >
          {title.length > 110 ? `${title.slice(0, 110)}…` : title}
        </div>
        {date && (
          <div
            style={{
              marginTop: "44px",
              fontSize: "26px",
              color: "#f5b545",
              letterSpacing: "4px",
            }}
          >
            {date}
          </div>
        )}
      </div>
    ),
    {
      ...size,
      fonts: [{ name: "Orbitron", data: orbitron, style: "normal", weight: 600 }],
    }
  );
}
