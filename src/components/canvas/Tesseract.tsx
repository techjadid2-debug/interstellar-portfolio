"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS } from "./journey";

const GRID = 4;
const CELL = 7;
const THICKNESS = 0.035;

export default function Tesseract() {
  const groupRef = useRef<THREE.Group>(null);
  const edgesRef = useRef<THREE.InstancedMesh>(null);
  const booksRef = useRef<THREE.InstancedMesh>(null);

  const edgeMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.75, 0.48, 0.16) });
    m.toneMapped = false;
    return m;
  }, []);
  const bookMat = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: new THREE.Color(0.9, 0.6, 0.22) });
    m.toneMapped = false;
    return m;
  }, []);

  const { edgeMatrices, bookMatrices } = useMemo(() => {
    const dummy = new THREE.Object3D();
    const edges: THREE.Matrix4[] = [];
    const half = ((GRID - 1) * CELL) / 2;
    const s = CELL;

    for (let x = 0; x < GRID; x++)
      for (let y = 0; y < GRID; y++)
        for (let z = 0; z < GRID; z++) {
          const cx = x * CELL - half;
          const cy = y * CELL - half;
          const cz = z * CELL - half;
          const h = s / 2;
          const defs: [number, number, number, number, number, number][] = [];
          for (const a of [-h, h])
            for (const b of [-h, h]) {
              defs.push([0, a, b, s, THICKNESS, THICKNESS]);
              defs.push([a, 0, b, THICKNESS, s, THICKNESS]);
              defs.push([a, b, 0, THICKNESS, THICKNESS, s]);
            }
          for (const [ox, oy, oz, sx, sy, sz] of defs) {
            dummy.position.set(cx + ox, cy + oy, cz + oz);
            dummy.scale.set(sx, sy, sz);
            dummy.rotation.set(0, 0, 0);
            dummy.updateMatrix();
            edges.push(dummy.matrix.clone());
          }
        }

    const books: THREE.Matrix4[] = [];
    const rng = () => (Math.random() - 0.5) * (GRID * CELL - 2);
    for (let i = 0; i < 140; i++) {
      dummy.position.set(rng(), rng(), rng());
      dummy.rotation.set(Math.random() * Math.PI, Math.random() * Math.PI, Math.random() * Math.PI);
      dummy.scale.set(0.32, 0.5, 0.08);
      dummy.updateMatrix();
      books.push(dummy.matrix.clone());
    }
    return { edgeMatrices: edges, bookMatrices: books };
  }, []);

  useEffect(() => {
    edgeMatrices.forEach((m, i) => edgesRef.current?.setMatrixAt(i, m));
    bookMatrices.forEach((m, i) => booksRef.current?.setMatrixAt(i, m));
    if (edgesRef.current) edgesRef.current.instanceMatrix.needsUpdate = true;
    if (booksRef.current) booksRef.current.instanceMatrix.needsUpdate = true;
  }, [edgeMatrices, bookMatrices]);

  useFrame((state, dt) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += dt * 0.02;
      groupRef.current.rotation.x += dt * 0.006;
    }
    const pulse = 0.85 + 0.15 * Math.sin(state.clock.elapsedTime * 1.4);
    edgeMat.color.setRGB(0.75 * pulse, 0.48 * pulse, 0.16 * pulse);
  });

  return (
    <group ref={groupRef} position={POS.tesseract}>
      <instancedMesh ref={edgesRef} args={[undefined, undefined, edgeMatrices.length]} material={edgeMat}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
      <instancedMesh ref={booksRef} args={[undefined, undefined, bookMatrices.length]} material={bookMat}>
        <boxGeometry args={[1, 1, 1]} />
      </instancedMesh>
    </group>
  );
}
