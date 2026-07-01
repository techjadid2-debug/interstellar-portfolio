"use client";

import dynamic from "next/dynamic";

const Experience = dynamic(() => import("./Experience"), {
  ssr: false,
  loading: () => (
    <div className="fixed inset-0 z-0 flex items-center justify-center bg-[#04060d]">
      <p className="animate-pulse font-display text-sm tracking-[0.4em] text-[#f5b545]">
        ENDURANCE…
      </p>
    </div>
  ),
});

export default function SceneWrapper() {
  return <Experience />;
}
