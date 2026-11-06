import type { MetadataRoute } from "next";
import { getPost, getPosts } from "@/lib/blog";
import { SITE_URL } from "@/lib/site";
import { FEATURED_PROJECTS } from "@/lib/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [
    {
      url: `${SITE_URL}/uz`,
      changeFrequency: "monthly",
      priority: 1,
      alternates: {
        languages: { uz: `${SITE_URL}/uz`, en: `${SITE_URL}/en` },
      },
    },
    {
      url: `${SITE_URL}/uz/blog`,
      changeFrequency: "weekly",
      priority: 0.8,
      alternates: {
        languages: { uz: `${SITE_URL}/uz/blog`, en: `${SITE_URL}/en/blog` },
      },
    },
  ];

  for (const post of getPosts("uz")) {
    const languages: Record<string, string> = {
      uz: `${SITE_URL}/uz/blog/${post.slug}`,
    };
    if (getPost("en", post.slug)) {
      languages.en = `${SITE_URL}/en/blog/${post.slug}`;
    }
    entries.push({
      url: `${SITE_URL}/uz/blog/${post.slug}`,
      lastModified: post.date ? new Date(post.date) : undefined,
      changeFrequency: "yearly",
      priority: 0.6,
      alternates: { languages },
    });
  }

  for (const project of FEATURED_PROJECTS) {
    for (const locale of ["uz", "en"]) entries.push({
      url: `${SITE_URL}/${locale}/projects/${project.slug}`,
      changeFrequency: "monthly", priority: 0.8,
      alternates: { languages: { uz: `${SITE_URL}/uz/projects/${project.slug}`, en: `${SITE_URL}/en/projects/${project.slug}` } },
    });
  }
  return entries;
}
