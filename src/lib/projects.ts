export type ProjectId = "p1" | "p2" | "p3" | "p4" | "p5" | "p6" | "p7" | "p8" | "p9" | "p10";
export type Project = { id: ProjectId; slug?: string; image?: string; href?: string; field: string };
export const PROJECTS: readonly Project[] = [
  { id: "p1", slug: "chaqimchi-ai", image: "/images/projects/chaqimchi.jpg", href: "https://chaqimchi.uz", field: "COMPUTER VISION" },
  { id: "p2", slug: "robototexnika-talim", field: "ROBOTICS / EDUCATION" },
  { id: "p3", slug: "interstellar-portfolio", field: "CREATIVE ENGINEERING" },
  { id: "p8", image: "/images/projects/one-core.jpg", href: "https://one-battery.vercel.app/", field: "GAME DEVELOPMENT" },
  { id: "p4", image: "/images/projects/vizora.webp", href: "https://vizora.uz", field: "GENERATIVE AI" },
  { id: "p5", href: "https://edu-generation.vercel.app/account", field: "EDTECH" },
  { id: "p9", image: "/images/projects/enes.jpg", href: "https://enes.uz", field: "RETAIL ANALYTICS" },
  { id: "p6", href: "https://ai-imtihon.vercel.app/", field: "AI / EDUCATION" },
  { id: "p10", href: "https://t.me/milliytest2_bot", field: "TELEGRAM BOT" },
  { id: "p7", href: "https://www.sarbon-agency.uz/", field: "DIGITAL DESIGN" },
];
export const FEATURED_PROJECTS = PROJECTS.filter((p): p is Project & { slug: string } => Boolean(p.slug));
export function getProject(slug: string) { return FEATURED_PROJECTS.find((p) => p.slug === slug); }
