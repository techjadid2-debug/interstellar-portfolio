import { create } from "zustand";
export type Quality = "auto" | "high" | "lite";
export type Discipline = "ai" | "robotics" | "physics";
export type ChatStatus = "idle" | "thinking" | "recording" | "speaking";
type JourneyState = {
  section: number; quality: Quality; discipline: Discipline; ready: boolean;
  mobile: boolean; reducedMotion: boolean; sceneFailed: boolean; autoFallback: boolean; chatStatus: ChatStatus;
  setSection: (section: number) => void;
  setQuality: (quality: Quality) => void;
  setDiscipline: (discipline: Discipline) => void;
};
export const useJourney = create<JourneyState>((set) => ({
  section: 0, quality: "high", discipline: "ai", ready: false,
  mobile: true, reducedMotion: false, sceneFailed: false, autoFallback: false, chatStatus: "idle",
  setSection: (section) => set({ section }),
  setDiscipline: (discipline) => set({ discipline }),
  setQuality: (quality) => {
    try { localStorage.setItem("endurance-quality-v1", quality); } catch { /* optional storage */ }
    set({ quality, sceneFailed: false, autoFallback: false });
  },
}));
