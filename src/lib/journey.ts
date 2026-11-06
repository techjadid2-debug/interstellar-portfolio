// DOM navigation deliberately has no dependency on Three.js.
export const SECTION_IDS = ["home", "passage", "expertise", "projects", "education", "contact"] as const;
export const journeyProgress = { target: 0, current: 0 };
export function locateJourney(scroll: number, anchors: readonly number[]) {
  if (anchors.length < 2) return { section: 0, progress: 0 };
  let section = 0;
  while (section < anchors.length - 1 && scroll >= anchors[section + 1]) section++;
  const next = anchors[Math.min(section + 1, anchors.length - 1)];
  const span = Math.max(1, next - anchors[section]);
  const local = Math.max(0, Math.min(1, (scroll - anchors[section]) / span));
  // Hold the composition while reading; travel in the last third of a section.
  const blend = section === 1 ? local : Math.max(0, (local - 0.65) / 0.35);
  return { section, progress: Math.min(1, (section + blend) / (anchors.length - 1)) };
}
