// Manifest of 3D assets served from /public/models. Regenerate with `npm run assets`.
// To swap in an external GLB later, change the url here and adjust scale in the component.
export const MODELS = {
  endurance: { url: "/models/endurance.glb" },
  ranger: { url: "/models/ranger.glb" },
  tars: { url: "/models/tars.glb" },
  saturn: { url: "/models/saturn.glb", mobileUrl: "/models/saturn-mobile.glb" },
} as const;
export type ModelKey = keyof typeof MODELS;
export function modelUrl(key: ModelKey, medium: boolean): string {
  const entry: { url: string; mobileUrl?: string } = MODELS[key];
  return medium && entry.mobileUrl ? entry.mobileUrl : entry.url;
}
