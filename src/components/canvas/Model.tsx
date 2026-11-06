"use client";
import { Component, Suspense, useMemo, type ReactNode } from "react";
import { useGLTF, useTexture } from "@react-three/drei";
import * as THREE from "three";
import { MODELS, modelUrl, type ModelKey } from "@/lib/models";

// A failed GLB removes only that model; the rest of the scene keeps rendering.
class ModelBoundary extends Component<{ name: string; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() { return { failed: true }; }
  componentDidCatch(error: unknown) { console.warn(`[models] ${this.props.name} did not load`, error); }
  render() { return this.state.failed ? null : this.props.children; }
}
export function ModelSlot({ name, children }: { name: ModelKey; children: ReactNode }) {
  return <ModelBoundary name={name}><Suspense fallback={null}>{children}</Suspense></ModelBoundary>;
}

// CC0 surface sets from public/textures (see public/models/ASSET_CREDITS.md), keyed by GLB material name.
const SURFACES = {
  plates: { materials: ["ceramic", "paint"], repeat: 0.55, normal: 0.55, tint: 1.15 },
  rivets: { materials: ["titanium", "foil"], repeat: 0.9, normal: 0.6, tint: 1.25 },
  brushed: { materials: ["silver"], repeat: 1.4, normal: 0.35, tint: 1.9 },
  dark: { materials: ["graphite"], repeat: 1.3, normal: 0.5, tint: 1.35 },
} as const;
const TEXTURE_URLS = Object.fromEntries(Object.keys(SURFACES).flatMap((name) => ["color", "normal", "roughness"].map((kind) => [`${name}-${kind}`, `/textures/${name}-${kind}.jpg`])));
function useSurfaces() {
  const textures = useTexture(TEXTURE_URLS) as Record<string, THREE.Texture>;
  return useMemo(() => {
    for (const [key, texture] of Object.entries(textures)) {
      texture.wrapS = texture.wrapT = THREE.RepeatWrapping;
      texture.flipY = false; // matches glTF UV convention of the exported models
      texture.anisotropy = 4;
      if (key.endsWith("color")) texture.colorSpace = THREE.SRGBColorSpace;
    }
    return textures;
  }, [textures]);
}
function applySurface(material: THREE.MeshStandardMaterial, textures: Record<string, THREE.Texture>) {
  for (const [name, surface] of Object.entries(SURFACES)) {
    if (!(surface.materials as readonly string[]).includes(material.name)) continue;
    const repeat = surface.repeat;
    const clone = (key: string) => { const t = textures[`${name}-${key}`].clone(); t.repeat.set(repeat, repeat); t.needsUpdate = true; return t; };
    material.map = clone("color");
    material.normalMap = clone("normal");
    material.normalScale.set(surface.normal, surface.normal);
    material.roughnessMap = clone("roughness");
    // Colour maps are mid-grey; lift the base colour so the palette reads as intended.
    material.color.multiplyScalar(surface.tint);
    material.needsUpdate = true;
  }
}
export function useModel(key: ModelKey, medium = false) {
  const { scene } = useGLTF(modelUrl(key, medium));
  const textures = useSurfaces();
  return useMemo(() => {
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return;
      const materials = Array.isArray(object.material) ? object.material : [object.material];
      for (const material of materials) {
        if (!(material instanceof THREE.MeshStandardMaterial)) continue;
        material.envMapIntensity = 1.4;
        if (material.emissiveIntensity > 1) material.toneMapped = false;
        if (!material.map) applySurface(material, textures);
      }
    });
    return scene;
  }, [scene, textures]);
}
export function preloadModels(medium: boolean) {
  for (const key of Object.keys(MODELS) as ModelKey[]) useGLTF.preload(modelUrl(key, medium));
  useTexture.preload(Object.values(TEXTURE_URLS));
}
