import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { getPosts } from "@/lib/blog";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "blog" });
  return {
    title: t("title"),
    description: t("sub"),
    alternates: {
      canonical: `/${locale}/blog`,
      languages: { uz: "/uz/blog", en: "/en/blog", "x-default": "/uz/blog" },
    },
  };
}

export default async function BlogPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const posts = getPosts(locale);

  return (
    <div id="main-content" tabIndex={-1} className="starry-static min-h-screen px-6 pb-24 pt-36 md:px-16 lg:px-32">
      <div className="mx-auto max-w-3xl">
        <Link
          href="/"
          className="text-xs tracking-[0.25em] text-[#7dd3fc] uppercase hover:text-white"
        >
          ← {t("back")}
        </Link>
        <h1 className="mt-8 font-display text-4xl font-bold text-white">{t("title")}</h1>
        <p className="mt-2 text-sm text-[#9aa3b5]">{t("sub")}</p>

        <div className="mt-12 space-y-6">
          {posts.length === 0 && <p className="text-sm text-[#9aa3b5]">{t("empty")}</p>}
          {posts.map((p) => (
            <Link key={p.slug} href={`/blog/${p.slug}`} className="glass-card block p-6">
              <div className="flex items-baseline justify-between gap-4">
                <h2 className="font-display text-lg font-semibold text-white">{p.title}</h2>
                <span className="shrink-0 text-[0.65rem] text-[#a3adbf]">
                  {p.minutes} {t("minRead")}
                </span>
              </div>
              <p className="mt-1 text-[0.7rem] text-[#f5b545]">{p.date}</p>
              <p className="mt-3 text-sm leading-relaxed text-[#c8cdd8]">{p.excerpt}</p>
              <span className="mt-4 inline-block text-xs tracking-[0.2em] text-[#7dd3fc] uppercase">
                {t("readMore")} →
              </span>
            </Link>
          ))}
        </div>
      </div>
    </div>
  );
}
