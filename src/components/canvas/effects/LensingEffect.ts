import { Effect } from "postprocessing";
import * as THREE from "three";
// Screen-space gravitational lensing around Gargantua. Pixels near the shadow sample the
// background pulled in toward the mass (beta = theta - thetaE^2 / theta), which bends the
// starfield and the far side of the disk into an Einstein ring.
const FRAGMENT = /* glsl */ `
  uniform vec2 uCenter;
  uniform float uRadius;
  uniform float uAspect;
  uniform float uStrength;
  void mainUv(inout vec2 uv) {
    if (uStrength <= 0.0) return;
    vec2 d = uv - uCenter;
    d.x *= uAspect;
    float r = length(d);
    float rs = uRadius;
    if (r < rs) return;
    vec2 dir = d / max(r, 1e-5);
    float falloff = 1.0 - smoothstep(rs * 2.5, rs * 6.0, r);
    float bend = uStrength * rs * rs / r * falloff;
    float sampled = max(r - bend, rs);
    vec2 s = dir * sampled;
    s.x /= uAspect;
    uv = uCenter + s;
  }
`;
export class LensingEffect extends Effect {
  constructor() {
    super("LensingEffect", FRAGMENT, {
      uniforms: new Map<string, THREE.Uniform>([
        ["uCenter", new THREE.Uniform(new THREE.Vector2(0.5, 0.5))],
        ["uRadius", new THREE.Uniform(0.1)],
        ["uAspect", new THREE.Uniform(1)],
        ["uStrength", new THREE.Uniform(0)],
      ]),
    });
  }
  setLens(center: THREE.Vector2, radius: number, aspect: number, strength: number) {
    (this.uniforms.get("uCenter")!.value as THREE.Vector2).copy(center);
    this.uniforms.get("uRadius")!.value = radius;
    this.uniforms.get("uAspect")!.value = aspect;
    this.uniforms.get("uStrength")!.value = strength;
  }
}
