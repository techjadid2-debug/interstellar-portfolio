import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { FEATURED_PROJECTS, getProject } from "@/lib/projects";
import { CONTACT, SITE_URL } from "@/lib/site";
import { ProjectCover } from "@/components/ui/Sections";

type Props = { params: Promise<{ locale: string; slug: string }> };
export function generateStaticParams() { return FEATURED_PROJECTS.map(({ slug }) => ({ slug })); }
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const project = getProject(slug);
  if (!project) notFound();
  const t = await getTranslations({ locale, namespace: "projects" });
  return { title: `${t(`items.${project.id}.title`)} — Abdulvosit Zokirjonov`, description: t(`items.${project.id}.desc`),
    alternates: { canonical: `/${locale}/projects/${slug}`, languages: { uz: `/uz/projects/${slug}`, en: `/en/projects/${slug}` } },
    openGraph: { title: t(`items.${project.id}.title`), description: t(`items.${project.id}.desc`), type: "website", images: project.image ? [`${SITE_URL}${project.image}`] : [`${SITE_URL}/${locale}/opengraph-image`] },
  };
}
export default async function ProjectPage({ params }: Props) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const project = getProject(slug);
  if (!project) notFound();
  const [t, c, ui] = await Promise.all([
    getTranslations({ locale, namespace: "projects" }), getTranslations({ locale, namespace: "caseStudy" }), getTranslations({ locale, namespace: "interface" }),
  ]);
  return <main id="main-content" tabIndex={-1} className="starry-static min-h-screen"><article className="page-width case-page">
    <Link href="/#projects" className="case-back">← {ui("backProjects")}</Link><p className="eyebrow">{c("eyebrow")} / {project.field}</p>
    <h1 className="case-heading">{t(`items.${project.id}.title`)}</h1><p className="case-intro">{t(`items.${project.id}.desc`)}</p>
    {project.href && <a className="button button-primary" href={project.href} target="_blank" rel="noopener noreferrer">{ui("demo")} ↗<span className="sr-only"> ({ui("outbound")})</span></a>}
    <ProjectCover project={project} large />
    <div className="case-columns"><div className="case-copy">{(["problem", "solution", "contribution"] as const).map((key) => <section key={key}><h2>{c(key)}</h2><p>{c(`${project.id}.${key}`)}</p></section>)}</div><aside className="case-aside"><h2>{c("stack")}</h2><p>{t(`items.${project.id}.tags`)}</p><a className="button button-secondary mt-6" href={`mailto:${CONTACT.email}`}>{c("contact")} ↗</a></aside></div>
    <h2 className="subsection-title">{c("next")}</h2><div className="related-projects">{FEATURED_PROJECTS.filter((p) => p.slug !== slug).map((p) => <Link className="button button-secondary" key={p.slug} href={`/projects/${p.slug}`}>{t(`items.${p.id}.title`)} →</Link>)}</div>
  </article></main>;
}
