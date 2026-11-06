"use client";
import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import { useJourney } from "@/store/useJourney";

const NAV = [
  { id: "expertise", label: "navExpertise", section: 2 },
  { id: "projects", label: "navProjects", section: 3 },
  { id: "education", label: "navEducation", section: 4 },
] as const;
export default function SiteHeader() {
  const t = useTranslations("interface");
  const locale = useLocale();
  const pathname = usePathname();
  const section = useJourney((s) => s.section);
  const menu = useRef<HTMLDetailsElement>(null);
  const [hash, setHash] = useState("");
  useEffect(() => {
    const update = () => setHash(window.location.hash);
    const escape = (e: KeyboardEvent) => {
      if (e.key === "Escape" && menu.current?.open) {
        menu.current.open = false; menu.current.querySelector("summary")?.focus();
      }
    };
    update(); window.addEventListener("hashchange", update); window.addEventListener("keydown", escape);
    return () => { window.removeEventListener("hashchange", update); window.removeEventListener("keydown", escape); };
  }, []);
  const close = () => { if (menu.current) menu.current.open = false; };
  const nav = <>
    {NAV.map((item) => <Link key={item.id} href={`/#${item.id}`} onClick={close}
      aria-current={pathname === "/" && section === item.section ? "location" : undefined}>{t(item.label)}</Link>)}
    <Link href="/blog" onClick={close} aria-current={pathname.startsWith("/blog") ? "page" : undefined}>{t("navBlog")}</Link>
    <Link href="/#contact" className="nav-contact" onClick={close}>{t("navContact")} <span aria-hidden="true">↗</span></Link>
  </>;
  return <header className="site-header">
    <Link href="/" className="wordmark" aria-label="Abdulvosit Zokirjonov"><span className="brand-mark" aria-hidden="true">A<span>·</span>Z</span><span className="brand-caption">ENDURANCE<br /><span>PERSONAL LOG</span></span></Link>
    <nav className="desktop-nav" aria-label={t("menu")}>{nav}</nav>
    <div className="header-tools">
      <div className="locale-switch" aria-label="Language">
        {(["uz", "en"] as const).map((l) => <Link key={l} href={`${pathname}${hash}`} locale={l} hrefLang={l} lang={l} aria-label={l === "uz" ? "O‘zbekcha" : "English"} aria-current={locale === l ? "true" : undefined}>{l.toUpperCase()}</Link>)}
      </div>
      <details ref={menu} className="mobile-menu"><summary aria-label={t("menu")}><span aria-hidden="true">☰</span></summary><nav aria-label={t("menu")}>{nav}</nav></details>
    </div>
  </header>;
}
