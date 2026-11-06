import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { MDXRemote } from "next-mdx-remote/rsc";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { getPost, getPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";

export function generateStaticParams() {
  const slugs = new Set<string>();
  for (const locale of routing.locales) {
    for (const post of getPosts(locale)) slugs.add(post.slug);
  }
  return Array.from(slugs, (slug) => ({ slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}): Promise<Metadata> {
  const { locale, slug } = await params;
  const post = getPost(locale, slug);
  if (!post) return {};

  const languages: Record<string, string> = {};
  for (const l of routing.locales) {
    if (getPost(l, slug)) languages[l] = `/${l}/blog/${slug}`;
  }

  return {
    title: post.title,
    description: post.excerpt,
    openGraph: {
      type: "article",
      title: post.title,
      description: post.excerpt,
      publishedTime: post.date ? new Date(post.date).toISOString() : undefined,
    },
    alternates: {
      canonical: `/${locale}/blog/${slug}`,
      languages,
    },
  };
}

export default async function BlogPostPage({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const t = await getTranslations({ locale, namespace: "blog" });
  const post = getPost(locale, slug);
  if (!post) notFound();

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: post.title,
    description: post.excerpt,
    datePublished: post.date,
    inLanguage: locale,
    url: `${SITE_URL}/${locale}/blog/${slug}`,
    image: `${SITE_URL}/${locale}/blog/${slug}/opengraph-image`,
    author: { "@type": "Person", name: "Abdulvosit Zokirjonov" },
  };

  return (
    <div id="main-content" tabIndex={-1} className="starry-static min-h-screen px-6 pb-24 pt-36 md:px-16 lg:px-32">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <article className="mx-auto max-w-2xl">
        <Link
          href="/blog"
          className="text-xs tracking-[0.25em] text-[#7dd3fc] uppercase hover:text-white"
        >
          ← {t("backToList")}
        </Link>
        <h1 className="mt-8 font-display text-3xl font-bold text-white md:text-4xl">
          {post.title}
        </h1>
        <p className="mt-3 text-xs text-[#f5b545]">
          {post.date} · {post.minutes} {t("minRead")}
        </p>
        <div className="prose prose-invert prose-base mt-10 max-w-none prose-headings:font-display prose-a:text-[#7dd3fc] prose-strong:text-[#f5b545]">
          <MDXRemote source={post.content} />
        </div>
      </article>
    </div>
  );
}
