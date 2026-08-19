export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL ??
  (process.env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");

export const CONTACT = {
  email: "zokirjonovabdulvosit002@gmail.com",
  phone: "+998932225070",
  telegram: "https://t.me/fibotai",
  channel: "https://t.me/tech_jadid",
};

export const PROJECT_LINKS: Record<string, string> = {
  p1: "https://chaqimchi.uz",
  p4: "https://vizora.uz",
  p5: "https://edu-generation.vercel.app/account",
  p6: "https://ai-imtihon.vercel.app/",
  p7: "https://www.sarbon-agency.uz/",
  p8: "https://one-battery.vercel.app/",
};

export const PROJECT_IMAGES: Record<string, string> = {
  p1: "/images/projects/chaqimchi.jpg",
  p4: "/images/projects/vizora.webp",
  p8: "/images/projects/one-core.jpg",
};
