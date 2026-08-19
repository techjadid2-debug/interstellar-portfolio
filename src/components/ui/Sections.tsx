import Image from "next/image";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import type { PostMeta } from "@/lib/blog";
import { CONTACT, PROJECT_IMAGES, PROJECT_LINKS } from "@/lib/site";

function SectionShell({
  children,
  align = "left",
}: {
  children: React.ReactNode;
  align?: "left" | "right" | "center";
}) {
  const justify =
    align === "center"
      ? "justify-center text-center"
      : align === "right"
        ? "justify-end"
        : "justify-start";
  return (
    <section className={`flex min-h-screen items-center px-6 py-24 md:px-16 lg:px-24 ${justify}`}>
      <div className="w-full max-w-xl">{children}</div>
    </section>
  );
}

export function HeroSection() {
  const t = useTranslations("hero");
  return (
    <section className="flex min-h-screen flex-col items-center justify-center px-6 text-center">
      <p className="font-display text-[0.6rem] tracking-[0.5em] text-[#f5b545] md:text-xs">
        {t("greeting")}
      </p>
      <h1 className="mt-6 font-display text-4xl font-bold tracking-[0.18em] text-white drop-shadow-[0_0_25px_rgba(245,181,69,0.35)] md:text-7xl">
        {t("name")}
      </h1>
      <p className="mt-2 font-display text-xl font-semibold tracking-[0.3em] text-[#f5b545]/90 md:text-3xl">
        {t("surname")}
      </p>
      <p className="mt-4 text-base tracking-[0.15em] text-[#9aa3b5] md:text-xl">{t("tagline")}</p>
      <p className="mt-6 max-w-md text-sm leading-relaxed text-[#c8cdd8] md:text-base">{t("sub")}</p>
      <p className="mt-10 text-xs italic text-[#6b7487]">{t("quote")}</p>
      <div className="absolute bottom-10 flex flex-col items-center gap-2 text-[#9aa3b5]">
        <span className="text-[0.65rem] tracking-[0.3em] uppercase">{t("scroll")}</span>
        <span className="animate-bounce text-lg text-[#f5b545]">↓</span>
      </div>
    </section>
  );
}

export function WormholeSection() {
  const t = useTranslations("wormhole");
  return (
    <section className="flex min-h-screen items-end justify-center px-6 pb-28 text-center">
      <div>
        <p className="font-display text-sm tracking-[0.35em] text-[#7dd3fc]">{t("caption")}</p>
        <p className="mt-2 text-xs tracking-[0.2em] text-[#6b7487]">{t("sub")}</p>
      </div>
    </section>
  );
}

export function AboutSection() {
  const t = useTranslations("about");
  const fields = ["ai", "dev", "robotics"] as const;
  return (
    <SectionShell align="left">
      <span className="planet-chip">{t("planet")}</span>
      <div className="mt-5 flex items-center gap-5">
        <div className="relative h-20 w-20 shrink-0 overflow-hidden rounded-full border-2 border-[#f5b545]/60 shadow-[0_0_25px_rgba(245,181,69,0.25)] md:h-24 md:w-24">
          <Image
            src="/images/profile.jpg"
            alt="Abdulvosit Zokirjonov"
            fill
            sizes="96px"
            className="object-cover"
          />
        </div>
        <h2 className="font-display text-3xl font-bold text-white md:text-4xl">{t("title")}</h2>
      </div>
      <p className="mt-4 text-sm leading-relaxed text-[#c8cdd8] md:text-base">{t("bio")}</p>
      <div className="mt-8 grid gap-4">
        {fields.map((f) => (
          <div key={f} className="glass-card p-5">
            <h3 className="font-display text-sm font-semibold tracking-wider text-[#f5b545]">
              {t(`fields.${f}.title`)}
            </h3>
            <p className="mt-2 text-sm leading-relaxed text-[#c8cdd8]">{t(`fields.${f}.desc`)}</p>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}

export function ProjectsSection() {
  const t = useTranslations("projects");
  const items = ["p1", "p8", "p2", "p3", "p5", "p6", "p7", "p4"] as const;
  return (
    <SectionShell align="right">
      <span className="planet-chip">{t("planet")}</span>
      <h2 className="mt-5 font-display text-3xl font-bold text-white md:text-4xl">{t("title")}</h2>
      <p className="mt-3 text-sm italic text-[#9aa3b5]">{t("sub")}</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {items.map((p) => {
          const image = PROJECT_IMAGES[p];
          const card = (
            <div className="glass-card h-full overflow-hidden p-0">
              {image ? (
                <div className="relative aspect-video w-full overflow-hidden">
                  <Image
                    src={image}
                    alt={t(`items.${p}.title`)}
                    fill
                    sizes="(min-width: 640px) 50vw, 100vw"
                    className="object-cover"
                  />
                </div>
              ) : null}
              <div className="p-5">
                <h3 className="font-display text-sm font-semibold text-white">{t(`items.${p}.title`)}</h3>
                <p className="mt-2 text-xs leading-relaxed text-[#c8cdd8]">{t(`items.${p}.desc`)}</p>
                <p className="mt-3 text-[0.65rem] tracking-[0.15em] text-[#f5b545]">{t(`items.${p}.tags`)}</p>
              </div>
            </div>
          );
          const href = PROJECT_LINKS[p];
          return href ? (
            <a key={p} href={href} target="_blank" rel="noopener noreferrer">
              {card}
            </a>
          ) : (
            <div key={p}>{card}</div>
          );
        })}
      </div>
    </SectionShell>
  );
}

export function EducationSection() {
  const t = useTranslations("education");
  const jobs = ["j1", "j2", "j3", "j4"] as const;
  const timeline = ["t1", "t2", "t3"] as const;
  const stats = ["students", "courses", "years"] as const;
  return (
    <SectionShell align="left">
      <span className="planet-chip">{t("planet")}</span>
      <h2 className="mt-5 font-display text-3xl font-bold text-white md:text-4xl">{t("title")}</h2>
      <p className="mt-3 text-sm italic text-[#9aa3b5]">{t("sub")}</p>
      <div className="mt-6 flex gap-6">
        {stats.map((s) => (
          <div key={s}>
            <p className="font-display text-2xl font-bold text-[#f5b545]">{t(`stats.${s}Value`)}</p>
            <p className="text-[0.65rem] tracking-[0.2em] text-[#9aa3b5] uppercase">{t(`stats.${s}`)}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 font-display text-xs font-semibold tracking-[0.3em] text-[#7dd3fc] uppercase">
        {t("jobsTitle")}
      </h3>
      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {jobs.map((j) => (
          <div key={j} className="glass-card p-4">
            <div className="flex items-baseline justify-between gap-3">
              <h4 className="font-display text-sm font-semibold text-white">{t(`jobs.${j}.title`)}</h4>
              <span className="shrink-0 text-[0.6rem] tracking-wider text-[#f5b545]">
                {t(`jobs.${j}.period`)}
              </span>
            </div>
            <p className="mt-1.5 text-xs leading-relaxed text-[#c8cdd8]">{t(`jobs.${j}.role`)}</p>
          </div>
        ))}
      </div>

      <h3 className="mt-8 font-display text-xs font-semibold tracking-[0.3em] text-[#7dd3fc] uppercase">
        {t("timelineTitle")}
      </h3>
      <div className="mt-4 space-y-0">
        {timeline.map((tl, i) => (
          <div key={tl} className="flex gap-4">
            <div className="flex flex-col items-center">
              <span className="mt-1.5 block h-2 w-2 shrink-0 rounded-full border border-[#f5b545] bg-[#f5b545]/40" />
              {i < timeline.length - 1 && <span className="w-px flex-1 bg-[#f5b545]/25" />}
            </div>
            <div className="pb-5">
              <p className="text-[0.65rem] tracking-[0.2em] text-[#f5b545]">{t(`timeline.${tl}.period`)}</p>
              <p className="mt-0.5 text-sm font-semibold text-white">{t(`timeline.${tl}.place`)}</p>
              <p className="text-xs text-[#9aa3b5]">{t(`timeline.${tl}.field`)}</p>
            </div>
          </div>
        ))}
      </div>
    </SectionShell>
  );
}

export function TesseractSection({ posts }: { posts: PostMeta[] }) {
  const t = useTranslations("tesseract");
  const tf = useTranslations("footer");
  const tb = useTranslations("blog");
  return (
    <section className="flex min-h-screen flex-col items-center justify-center px-6 py-24 text-center">
      <span className="planet-chip">{t("planet")}</span>
      <h2 className="mt-5 font-display text-3xl font-bold text-white md:text-4xl">{t("title")}</h2>
      <p className="mt-3 max-w-md text-sm italic text-[#9aa3b5]">{t("sub")}</p>

      <div className="mt-10 grid w-full max-w-3xl gap-6 md:grid-cols-2">
        <div className="glass-card p-6 text-left">
          <h3 className="font-display text-sm font-semibold tracking-wider text-[#f5b545]">
            {t("blogTitle")}
          </h3>
          <ul className="mt-4 space-y-3">
            {posts.length === 0 && <li className="text-xs text-[#9aa3b5]">{tb("empty")}</li>}
            {posts.slice(0, 3).map((p) => (
              <li key={p.slug}>
                <Link
                  href={`/blog/${p.slug}`}
                  className="text-sm text-[#c8cdd8] transition-colors hover:text-[#f5b545]"
                >
                  {p.title}
                </Link>
                <p className="text-[0.65rem] text-[#6b7487]">{p.date}</p>
              </li>
            ))}
          </ul>
          <Link
            href="/blog"
            className="mt-5 inline-block text-xs tracking-[0.2em] text-[#7dd3fc] uppercase hover:text-white"
          >
            {t("blogAll")} →
          </Link>
        </div>

        <div className="glass-card p-6 text-left">
          <h3 className="font-display text-sm font-semibold tracking-wider text-[#f5b545]">
            {t("contactTitle")}
          </h3>
          <p className="mt-3 text-xs leading-relaxed text-[#c8cdd8]">{t("contactSub")}</p>
          <a
            href={`mailto:${CONTACT.email}`}
            className="mt-5 inline-block rounded-full border border-[#f5b545]/50 px-6 py-2 font-display text-xs tracking-[0.2em] text-[#f5b545] uppercase transition-colors hover:bg-[#f5b545]/10"
          >
            {t("emailCta")}
          </a>
          <div className="mt-6 flex flex-col gap-2.5">
            <a
              href={CONTACT.telegram}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs tracking-wider text-[#9aa3b5] transition-colors hover:text-[#7dd3fc]"
            >
              ✈ {t("socials.telegram")}: @fibotai
            </a>
            <a
              href={CONTACT.channel}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs tracking-wider text-[#9aa3b5] transition-colors hover:text-[#7dd3fc]"
            >
              ✈ {t("socials.channel")}
            </a>
            <a
              href={`tel:${CONTACT.phone}`}
              className="text-xs tracking-wider text-[#9aa3b5] transition-colors hover:text-[#7dd3fc]"
            >
              ☏ {t("socials.phone")}
            </a>
            <a
              href={`mailto:${CONTACT.email}`}
              className="text-xs tracking-wider break-all text-[#9aa3b5] transition-colors hover:text-[#7dd3fc]"
            >
              ✉ {CONTACT.email}
            </a>
            <p className="text-xs tracking-wider text-[#6b7487]">⌖ {t("location")}</p>
          </div>
        </div>
      </div>

      <footer className="mt-16 text-[0.65rem] tracking-[0.2em] text-[#6b7487]">
        <p>{tf("note")}</p>
        <p className="mt-1">© {new Date().getFullYear()} Abdulvosit Zokirjonov · {tf("rights")}</p>
      </footer>
    </section>
  );
}
