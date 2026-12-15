"use client";

import { useLayoutEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS, POS_MOBILE, scrollState } from "./journey";
import { useJourney } from "@/store/useJourney";

type World = "miller" | "mann" | "edmunds";

/** A physical frame in camera space, left behind as the camera exits the ship. */
export function FlightDeck() {
  const anchor = useRef<THREE.Group>(null);
  const cabin = useRef<THREE.Group>(null);
  useFrame(({ camera, size }) => {
    if (!anchor.current || !cabin.current) return;
    const departure = THREE.MathUtils.smoothstep(scrollState.current, 0.035, 0.14);
    anchor.current.visible = departure < 0.999;
    anchor.current.position.copy(camera.position);
    anchor.current.quaternion.copy(camera.quaternion);
    cabin.current.position.set(0, -departure * 0.38, -2 + departure * 2.8);\n    cabin.current.scale.x = Math.min(1.25, (size.width / Math.max(1, size.height)) / 1.3);
  });
  return <group ref={anchor} name="Endurance flight deck" visible={false}>
    <group ref={cabin} position={[0, 0, -2]}>
      {[-1, 1].map(side => <group key={side} scale={[side, 1, 1]}>
        <mesh position={[1.14, 0.39, 0]} rotation={[0.16, -0.26, -0.36]}>
          <boxGeometry args={[0.09, 1.26, 0.23]} />
          <meshStandardMaterial color="#465365" metalness={.72} roughness={.53} />
        </mesh>
        <mesh position={[1.2, 0.32, 0.075]} rotation={[.16, -.26, -.36]}>
          <boxGeometry args={[.018, .68, .03]} />
          <meshBasicMaterial color="#86b6d8" />
        </mesh>
        <mesh position={[.94, -.91, -.13]} rotation={[.28, -.15, .17]}>
          <boxGeometry args={[.72, .34, .37]} />
          <meshStandardMaterial color="#353d49" metalness={.58} roughness={.66} />
        </mesh>
        <mesh position={[.92, -.78, .02]} rotation={[-.27, 0, .17]}>
          <planeGeometry args={[.34, .07]} />
          <meshBasicMaterial color="#d1985b" side={THREE.DoubleSide} />
        </mesh>
      </group>)}
      <mesh position={[0, .86, -.13]} rotation={[-.16, 0, 0]}>
        <boxGeometry args={[2.96, .12, .22]} />
        <meshStandardMaterial color="#35404e" metalness={.7} roughness={.63} />
      </mesh>
    </group>
  </group>;
}

const LOOKS = {
  miller: { seed: 211, color: "#80c8ee", dark: "#15374a", count: 34, tilt: -.2 },
  mann: { seed: 487, color: "#c0eafa", dark: "#415c72", count: 46, tilt: .35 },
  edmunds: { seed: 932, color: "#f2b575", dark: "#69472e", count: 38, tilt: -.34 },
} as const;

/** Instanced silhouettes at different depths, distinct to each planetary region. */
export function OrbitalTerrain({ kind, medium }: { kind: World; medium: boolean }) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const orbit = useRef<THREE.Group>(null);
  const mobile = useJourney(s => s.mobile);
  const look = LOOKS[kind];
  const position = (mobile ? POS_MOBILE : POS)[kind];
  const features = useMemo(() => {
    const scratch = new THREE.Object3D();
    const light = new THREE.Color(look.color), dark = new THREE.Color(look.dark);
    return Array.from({ length: medium ? Math.floor(look.count * .55) : look.count }, (_, i) => {
      const random = (salt: number) => {
        const x = Math.imul((i + 1) ^ look.seed, 0x45d9f3b) ^ Math.imul(salt, 0x9e3779b1);
        return ((Math.imul(x ^ (x >>> 16), 0x45d9f3b) ^ (x >>> 13)) >>> 0) / 4294967296;
      };
      const a = random(1) * Math.PI * 2;
      const distance = 5.9 + random(2) * 5.8;
      scratch.position.set(Math.cos(a) * distance, (random(3) - .5) * 1.45, Math.sin(a) * distance);
      const s = .055 + Math.pow(random(4), 2) * .36;
      const form = kind === "miller" ? [s * 2.9, s * .38, s * 1.5] : kind === "mann" ? [s * .82, s * 2.55, s * .78] : [s * 1.6, s, s * 1.2];
      scratch.scale.set(form[0], form[1], form[2]);
      scratch.rotation.set(random(5) * 3, random(6) * 6, random(7) * 2);
      scratch.updateMatrix();
      return { matrix: scratch.matrix.clone(), color: dark.clone().lerp(light, i % 5 === 0 ? .8 : random(8) * .5) };
    });
  }, [kind, look, medium]);
  useLayoutEffect(() => {
    const field = ref.current;
    if (!field) return;
    features.forEach(({ matrix, color }, i) => { field.setMatrixAt(i, matrix); field.setColorAt(i, color); });
    field.instanceMatrix.needsUpdate = true;
    if (field.instanceColor) field.instanceColor.needsUpdate = true;
    field.computeBoundingSphere();
  }, [features]);
  useFrame((_, dt) => { if (orbit.current) orbit.current.rotation.y += Math.min(dt, .05) * .035; });
  return <group position={position} name={`${kind} atmospheric debris`} rotation={[.18, 0, look.tilt]}>
    <group ref={orbit}>
      <instancedMesh ref={ref} args={[undefined, undefined, features.length]}>
        <icosahedronGeometry args={[1, 0]} />
        <meshStandardMaterial roughness={kind === "mann" ? .38 : .78} metalness={.13} emissive={look.color} emissiveIntensity={.14} flatShading />
      </instancedMesh>
      {!medium && <mesh position={[7, .92, -6]}>
        <sphereGeometry args={[.48, 20, 12]} />
        <meshStandardMaterial color={look.dark} emissive={look.color} emissiveIntensity={.12} roughness={.88} />
      </mesh>}
    </group>
  </group>;
}
