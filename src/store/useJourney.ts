import { create } from "zustand";

type JourneyState = {
  section: number;
  setSection: (section: number) => void;
};

export const useJourney = create<JourneyState>((set) => ({
  section: 0,
  setSection: (section) => set({ section }),
}));
