import * as THREE from "three";
// Single light rig shared by the PBR lights in Experience.tsx and the custom planet/ring shaders,
// so every object in a scene is lit from the same direction.
export const SUN_POSITION = new THREE.Vector3(25, 35, 15);
export const SUN_DIR = SUN_POSITION.clone().normalize();
export const FILL_POSITION = new THREE.Vector3(-20, 4, -15);
export const SUN_COLOR = "#fff1dc";
export const FILL_COLOR = "#83bdfb";
