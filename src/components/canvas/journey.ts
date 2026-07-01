import * as THREE from "three";

export const SECTION_COUNT = 6;

// Damped scroll state shared between the DOM scroll listener and the canvas.
export const scrollState = { target: 0, current: 0 };

export const POS = {
  gargantua: new THREE.Vector3(0, 0, -20),
  wormhole: new THREE.Vector3(0, 0, -80),
  miller: new THREE.Vector3(16, -2, -130),
  mann: new THREE.Vector3(-18, 2, -180),
  edmunds: new THREE.Vector3(14, -3, -230),
  tesseract: new THREE.Vector3(0, 0, -285),
};

// Section i sits at scroll offset i / (SECTION_COUNT - 1).
const TIMES = [0, 0.12, 0.2, 0.4, 0.6, 0.8, 0.93, 1];

const cameraCurve = new THREE.CatmullRomCurve3(
  [
    new THREE.Vector3(0, 1.2, 0),
    new THREE.Vector3(0, 0.4, -46),
    new THREE.Vector3(0, 0, -84),
    new THREE.Vector3(8, -0.5, -122),
    new THREE.Vector3(-10, 1.2, -172),
    new THREE.Vector3(7, -1.8, -222),
    new THREE.Vector3(0, 0, -268),
    new THREE.Vector3(0, 0, -284),
  ],
  false,
  "centripetal"
);

const targetCurve = new THREE.CatmullRomCurve3(
  [
    POS.gargantua.clone(),
    new THREE.Vector3(0, 0, -70),
    new THREE.Vector3(0, 0, -110),
    POS.miller.clone(),
    POS.mann.clone(),
    POS.edmunds.clone(),
    POS.tesseract.clone(),
    new THREE.Vector3(0, 0, -295),
  ],
  false,
  "centripetal"
);

// Remap scroll offset t (0..1) to curve parameter so each keyframe lands
// exactly on its TIMES entry, then sample the smooth curve.
function remap(t: number): number {
  const clamped = THREE.MathUtils.clamp(t, 0, 1);
  const n = TIMES.length - 1;
  let i = 0;
  while (i < n - 1 && clamped > TIMES[i + 1]) i++;
  const span = TIMES[i + 1] - TIMES[i];
  const s = span > 0 ? (clamped - TIMES[i]) / span : 0;
  return (i + s) / n;
}

export function sampleCameraPosition(t: number, out: THREE.Vector3): THREE.Vector3 {
  return cameraCurve.getPoint(remap(t), out);
}

export function sampleCameraTarget(t: number, out: THREE.Vector3): THREE.Vector3 {
  return targetCurve.getPoint(remap(t), out);
}
