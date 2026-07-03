import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

export default async function NotFound() {
  const t = await getTranslations("notFound");

  return (
    <div className="starry-static flex min-h-screen items-center justify-center px-6">
      <div className="glass-card max-w-md p-10 text-center">
        <p className="font-display text-6xl font-bold text-[#f5b545]">{t("code")}</p>
        <h1 className="mt-6 font-display text-sm font-semibold tracking-[0.3em] text-white">
          {t("title")}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#9aa3b5]">{t("desc")}</p>
        <Link
          href="/"
          className="mt-8 inline-block rounded-full border border-[#f5b545]/50 px-6 py-2 font-display text-[0.65rem] tracking-[0.2em] text-[#f5b545] uppercase transition-colors hover:bg-[#f5b545]/10"
        >
          ← {t("home")}
        </Link>
      </div>
    </div>
  );
}
