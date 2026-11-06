import type { Metadata } from "next";
import { setRequestLocale } from "next-intl/server";
import SceneWrapper from "@/components/canvas/SceneWrapper";
import Hud from "@/components/ui/Hud";
import JourneyController from "@/components/ui/JourneyController";
import {
  HeroSection,
  WormholeSection,
  AboutSection,
  ProjectsSection,
  EducationSection,
  TesseractSection,
} from "@/components/ui/Sections";
import { getPosts } from "@/lib/blog";
import { CONTACT, SITE_URL } from "@/lib/site";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  return {
    alternates: {
      canonical: `/${locale}`,
      languages: { uz: "/uz", en: "/en", "x-default": "/uz" },
    },
  };
}

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const posts = getPosts(locale);

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: "Abdulvosit Zokirjonov",
    url: `${SITE_URL}/${locale}`,
    image: `${SITE_URL}/images/profile.jpg`,
    email: `mailto:${CONTACT.email}`,
    jobTitle: "AI Engineer",
    sameAs: [CONTACT.telegram, CONTACT.channel],
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
        }}
      />
      <JourneyController />
      <SceneWrapper />
      <Hud />
      <main id="main-content" tabIndex={-1} className="relative z-10">
        <HeroSection />
        <WormholeSection />
        <AboutSection />
        <ProjectsSection />
        <EducationSection />
        <TesseractSection posts={posts} />
      </main>
    </>
  );
}
