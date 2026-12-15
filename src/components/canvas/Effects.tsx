"use client";
import { EffectComposer, Bloom, Vignette, SMAA, ToneMapping, N8AO } from "@react-three/postprocessing";
import { ToneMappingMode } from "postprocessing";
import Lensing from "./effects/Lensing";
import WormholeAberration from "./effects/WormholeAberration";
// EffectComposer switches the renderer to NoToneMapping, so filmic tone mapping has to be an effect here.
// Order: AO on the scene → bloom on HDR → ACES → vignette → SMAA on the final LDR image.
export default function Effects({ tier }: { tier: "balanced" | "high" }) {
  if (tier === "balanced") {
    return <EffectComposer multisampling={0}>
      <Lensing />
      <Bloom mipmapBlur intensity={0.3} luminanceThreshold={1} luminanceSmoothing={0.3} resolutionScale={0.35} />
      <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
      <Vignette darkness={0.26} offset={0.3} />
    </EffectComposer>;
  }
  return <EffectComposer multisampling={0}>
    <N8AO halfRes aoRadius={0.7} distanceFalloff={1} intensity={2.2} quality="low" />
    <Lensing />
    <WormholeAberration />
    <Bloom mipmapBlur intensity={0.55} luminanceThreshold={1} luminanceSmoothing={0.3} resolutionScale={0.65} />
    <ToneMapping mode={ToneMappingMode.ACES_FILMIC} />
    <Vignette darkness={0.26} offset={0.3} />
    <SMAA />
  </EffectComposer>;
}
