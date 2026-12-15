import * as THREE from "three";
export { journeyProgress as scrollState } from "@/lib/journey";
export const GARGANTUA_SCALE = 1.16;
export const POS = {
  gargantua: new THREE.Vector3(7, 1, -22), wormhole: new THREE.Vector3(0, 0, -80),
  miller: new THREE.Vector3(14, -4.5, -151), mann: new THREE.Vector3(5.5, 4.5, -190),
  edmunds: new THREE.Vector3(10, -1.5, -236), tesseract: new THREE.Vector3(0, 0, -288),
};
// Narrow screens: pull the planets toward the centre and below the text column.
export const POS_MOBILE = {
  miller: new THREE.Vector3(5, -6.5, -150), mann: new THREE.Vector3(1.5, -5.5, -189), edmunds: new THREE.Vector3(3.5, -6.5, -236),
};
const cameraCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 3, 0), new THREE.Vector3(0, 1, -56),
  new THREE.Vector3(2, 1, -115), new THREE.Vector3(-3, 2, -163),
  new THREE.Vector3(1, 1, -213), new THREE.Vector3(0, 0, -273),
], false, "centripetal");
const targetCurve = new THREE.CatmullRomCurve3([
  new THREE.Vector3(0, 1, -22), new THREE.Vector3(0, 0, -85),
  new THREE.Vector3(4, 0, -135), new THREE.Vector3(-5, 1, -186),
  new THREE.Vector3(4, 0, -235), POS.tesseract.clone(),
], false, "centripetal");
export function sampleCameraPosition(t: number, out: THREE.Vector3) { return cameraCurve.getPoint(THREE.MathUtils.clamp(t, 0, 1), out); }
export function sampleCameraTarget(t: number, out: THREE.Vector3) { return targetCurve.getPoint(THREE.MathUtils.clamp(t, 0, 1), out); }
