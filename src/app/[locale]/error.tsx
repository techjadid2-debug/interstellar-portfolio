"use client";

import { useEffect } from "react";
import { useTranslations } from "next-intl";

export default function Error({
  error,
  unstable_retry,
}: {
  error: Error & { digest?: string };
  unstable_retry: () => void;
}) {
  const t = useTranslations("error");

  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="starry-static flex min-h-screen items-center justify-center px-6">
      <div className="glass-card max-w-md p-10 text-center">
        <p className="font-display text-4xl text-[#f5b545]">⚠</p>
        <h1 className="mt-6 font-display text-sm font-semibold tracking-[0.3em] text-white">
          {t("title")}
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#9aa3b5]">{t("desc")}</p>
        <button
          onClick={() => unstable_retry()}
          className="mt-8 inline-block rounded-full border border-[#f5b545]/50 px-6 py-2 font-display text-[0.65rem] tracking-[0.2em] text-[#f5b545] uppercase transition-colors hover:bg-[#f5b545]/10"
        >
          ↻ {t("retry")}
        </button>
      </div>
    </div>
  );
}
