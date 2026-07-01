import { setRequestLocale } from "next-intl/server";
import SceneWrapper from "@/components/canvas/SceneWrapper";
import Hud from "@/components/ui/Hud";
import {
  HeroSection,
  WormholeSection,
  AboutSection,
  ProjectsSection,
  EducationSection,
  TesseractSection,
} from "@/components/ui/Sections";
import { getPosts } from "@/lib/blog";

export default async function HomePage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  setRequestLocale(locale);
  const posts = getPosts(locale);

  return (
    <>
      <SceneWrapper />
      <Hud />
      <main className="relative z-10">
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
