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
