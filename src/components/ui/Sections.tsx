import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PostMeta } from "@/lib/blog";
import { CONTACT } from "@/lib/site";
import { PROJECTS, type Project } from "@/lib/projects";
import ExpertiseTabs from "./ExpertiseTabs";

export function HeroSection() {
  const t = useTranslations("hero");
  const ui = useTranslations("interface");
  return <section id="home" className="hero-section page-width">
    <div className="hero-copy">
      <p className="eyebrow"><span className="status-dot" /> {ui("signal")}</p>
      <h1>{t("name")}<span>{t("surname")}</span></h1>
      <p className="hero-disciplines">{t("tagline")}</p>
      <p className="hero-intro">{t("sub")}</p>
      <div className="button-row"><a className="button button-primary" href="#projects">{ui("viewProjects")} <span aria-hidden="true">↗</span></a><a className="button button-secondary" href="#education">{ui("viewExperience")}</a></div>
      <div className="hero-footnote"><span>01 — 06</span><span>{ui("location")}</span></div>
    </div>
    <div className="hero-orbit-label" aria-hidden="true"><span>GARGANTUA</span><i /><span>BEYOND THE HORIZON</span></div>
    <a href="#expertise" className="scroll-cue"><span aria-hidden="true">↓</span>{t("scroll")}</a>
  </section>;
}
export function WormholeSection() {
  const t = useTranslations("wormhole");
  return <section id="passage" className="passage-section"><span className="passage-rule" /><p className="eyebrow">{t("caption")}</p><span className="passage-rule" /></section>;
}
export function AboutSection() {
  const t = useTranslations("about"); const e = useTranslations("expertise"); const ui = useTranslations("interface");
  return <section id="expertise" className="content-section page-width expertise-section">
    <div className="section-column">
      <p className="eyebrow">02 / {ui("navExpertise")}</p><h2>{e("title")}</h2>
      <div className="profile-intro"><Image src="/images/profile.jpg" alt="Abdulvosit Zokirjonov" width={64} height={64} className="profile-photo" /><p>{t("bio")}</p></div>
      <ExpertiseTabs />
    </div>
    <div className="scene-space" aria-hidden="true"><span>{ui("focus")}</span></div>
  </section>;
}
export function ProjectCover({ project, large = false }: { project: Project; large?: boolean }) {
  const t = useTranslations("projects");
  return <div className={`project-cover cover-${project.id} ${large ? "cover-large" : ""}`}>
    {project.image ? <Image src={project.image} alt={t(`items.${project.id}.title`)} fill sizes={large ? "(min-width: 1200px) 1120px, 100vw" : "(min-width: 1024px) 370px, (min-width: 640px) 50vw, 100vw"} className="object-cover" /> : <div className="typographic-cover" aria-hidden="true"><div className="cover-diagram" /><span>{project.id === "p2" ? "BUILD. CODE. MOVE." : project.id === "p3" ? "BEYOND THE HORIZON" : project.field}</span></div>}
    <span className="cover-field">{project.field}</span>
  </div>;
}
function ProjectCard({ project, index }: { project: Project; index: number }) {
  const t = useTranslations("projects"); const ui = useTranslations("interface");
  return <article className={`project-card ${project.slug ? "featured-card" : ""}`}>
    <ProjectCover project={project} />
    <div className="project-body"><span className="project-index">{String(index + 1).padStart(2, "0")} / {project.field}</span><h3>{t(`items.${project.id}.title`)}</h3><p>{t(`items.${project.id}.desc`)}</p><p className="project-tags">{t(`items.${project.id}.tags`)}</p>
      <div className="project-actions">{project.slug && <Link href={`/projects/${project.slug}`}>{ui("details")} <span aria-hidden="true">→</span></Link>}{project.href && <a href={project.href} target="_blank" rel="noopener noreferrer">{ui("demo")} <span aria-hidden="true">↗</span><span className="sr-only"> ({ui("outbound")})</span></a>}</div>
    </div>
  </article>;
}
export function ProjectsSection() {
  const t = useTranslations("projects"); const ui = useTranslations("interface");
  return <section id="projects" className="content-section page-width projects-section">
    <div className="section-heading"><div><p className="eyebrow">03 / {ui("featured")}</p><h2>{t("title")}</h2></div><p>{t("sub")}</p></div>
    <div className="featured-grid">{PROJECTS.filter((p) => p.slug).map((p, i) => <ProjectCard key={p.id} project={p} index={i} />)}</div>
    <h3 className="subsection-title">{ui("otherProjects")}</h3>
    <div className="project-grid">{PROJECTS.filter((p) => !p.slug).map((p, i) => <ProjectCard key={p.id} project={p} index={i + 3} />)}</div>
  </section>;
}
export function EducationSection() {
  const t = useTranslations("education"); const ui = useTranslations("interface");
  return <section id="education" className="content-section page-width education-section"><div className="section-column">
    <p className="eyebrow">04 / {ui("navEducation")}</p><h2>{t("title")}</h2><p className="section-lead">{t("sub")}</p>
    <div className="stats-grid">{(["students", "courses", "years"] as const).map((s) => <div key={s}><strong>{t(`stats.${s}Value`)}</strong><span>{t(`stats.${s}`)}</span></div>)}</div>
    <h3 className="subsection-title">{ui("workTitle")}</h3><article className="experience-item"><span className="experience-marker" /><div><h4>Chaqimchi AI</h4><p>{ui("workRole")}</p></div></article>
    <h3 className="subsection-title">{t("jobsTitle")}</h3><div className="experience-list">{["j1", "j2", "j3", "j4"].map((j) => <article key={j} className="experience-item"><span className="experience-marker" /><div><div className="experience-title"><h4>{t(`jobs.${j}.title`)}</h4><span>{t(`jobs.${j}.period`)}</span></div><p>{t(`jobs.${j}.role`)}</p></div></article>)}</div>
    <h3 className="subsection-title">{t("timelineTitle")}</h3><div className="experience-list">{["t1", "t2", "t3"].map((tl) => <article key={tl} className="experience-item"><span className="experience-marker" /><div><span className="eyebrow">{t(`timeline.${tl}.period`)}</span><h4>{t(`timeline.${tl}.place`)}</h4><p>{t(`timeline.${tl}.field`)}</p></div></article>)}</div>
  </div><div className="scene-space" aria-hidden="true"><span>PLAN A / KNOWLEDGE</span></div></section>;
}
export function TesseractSection({ posts }: { posts: PostMeta[] }) {
  const t = useTranslations("tesseract"); const tf = useTranslations("footer"); const tb = useTranslations("blog"); const ui = useTranslations("interface");
  return <section id="contact" className="content-section page-width contact-section"><p className="eyebrow">05 / {ui("navContact")}</p><h2>{ui("contactLead")}</h2><p className="section-lead">{t("contactSub")}</p>
    <div className="button-row"><a className="button button-primary" href={`mailto:${CONTACT.email}`}>{t("emailCta")} ↗</a><a className="button button-secondary" href={CONTACT.telegram} target="_blank" rel="noopener noreferrer">{ui("telegramCta")} ↗</a></div>
    <div className="contact-grid"><div className="contact-details"><a href={`mailto:${CONTACT.email}`}>{CONTACT.email}</a><a href={`tel:${CONTACT.phone}`}>{t("socials.phone")}</a><a href={CONTACT.channel} target="_blank" rel="noopener noreferrer">{t("socials.channel")} ↗</a><p>{t("location")}</p></div>
      <div className="journal-preview"><h3>{t("blogTitle")}</h3>{posts.length === 0 ? <p>{tb("empty")}</p> : posts.slice(0, 3).map((p) => <Link key={p.slug} href={`/blog/${p.slug}`}>{p.title} →</Link>)}<Link className="text-link" href="/blog">{t("blogAll")} →</Link></div></div>
    <footer className="site-footer"><span>© {new Date().getFullYear()} Abdulvosit Zokirjonov</span><span>{tf("note")}</span></footer>
  </section>;
}
