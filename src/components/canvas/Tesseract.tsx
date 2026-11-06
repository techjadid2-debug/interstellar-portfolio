"use client";
import { useEffect, useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { POS } from "./journey";
const VERTICES=Array.from({length:16},(_,i)=>[0,1,2,3].map(bit=>(i>>bit)&1?1:-1));
const HYPER_EDGES=VERTICES.flatMap((_,i)=>[0,1,2,3].filter(bit=>!(i&(1<<bit))).map(bit=>[i,i|(1<<bit)]));
function seeded(seed:number){let value=seed;return()=>{value=(Math.imul(value,1664525)+1013904223)>>>0;return value/4294967296;};}
export default function Tesseract(){
 const root=useRef<THREE.Group>(null);const edges=useRef<THREE.InstancedMesh>(null);const shelves=useRef<THREE.InstancedMesh>(null);const books=useRef<THREE.InstancedMesh>(null);const hyper=useRef<THREE.LineSegments>(null);
 const data=useMemo(()=>{
   const edge:THREE.Matrix4[]=[],shelf:THREE.Matrix4[]=[],book:THREE.Matrix4[]=[];const d=new THREE.Object3D();const rng=seeded(4217);
   const matrix=(p:number[],s:number[])=>{d.position.set(p[0],p[1],p[2]);d.scale.set(s[0],s[1],s[2]);d.updateMatrix();return d.matrix.clone();};
   for(let x=-1;x<=1;x++)for(let y=-1;y<=1;y++)for(let z=-1;z<=1;z++){
    const cx=x*5,cy=y*5,cz=z*5,h=2.5;
    for(const a of[-h,h])for(const b of[-h,h]){edge.push(matrix([cx,cy+a,cz+b],[5,.025,.025]),matrix([cx+a,cy,cz+b],[.025,5,.025]),matrix([cx+a,cy+b,cz],[.025,.025,5]));}
    if(z===0)continue;
    for(let row=0;row<3;row++){
     const yy=cy-1.8+row*1.3;shelf.push(matrix([cx,yy,cz],[4.5,.07,.65]));
     for(let b=0;b<10;b++){const height=.55+rng()*.5;book.push(matrix([cx-2+b*.43,yy+height/2+.04,cz],[.2+rng()*.13,height,.36+rng()*.12]));}
    }
   }
   return{edge,shelf,book};
 },[]);
 const hyperGeometry=useMemo(()=>{const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(new Float32Array(HYPER_EDGES.length*6),3));return g;},[]);
 useEffect(()=>{
  data.edge.forEach((m,i)=>edges.current?.setMatrixAt(i,m));data.shelf.forEach((m,i)=>shelves.current?.setMatrixAt(i,m));
  const colors=["#bda47e","#5d8295","#876b54","#b9b6a3","#485d70","#7a4a3a","#9aa58c","#3f4f66"];
  data.book.forEach((m,i)=>{books.current?.setMatrixAt(i,m);books.current?.setColorAt(i,new THREE.Color(colors[i%colors.length]));});
  for(const ref of[edges,shelves,books])if(ref.current){ref.current.instanceMatrix.needsUpdate=true;if(ref.current.instanceColor)ref.current.instanceColor.needsUpdate=true;ref.current.computeBoundingSphere();}
 },[data]);
 useFrame(state=>{
  const t=state.clock.elapsedTime*.07;if(root.current)root.current.rotation.y=Math.sin(t)*.045;
  if(!hyper.current)return;const attr=hyper.current.geometry.getAttribute("position") as THREE.BufferAttribute;
  const projected=VERTICES.map(([x,y,z,w])=>{const xx=x*Math.cos(t)-w*Math.sin(t),ww=x*Math.sin(t)+w*Math.cos(t);const k=3/(3-ww);return[xx*k*1.3,y*k*1.3,z*k*1.3];});
  HYPER_EDGES.forEach(([a,b],i)=>{attr.setXYZ(i*2,...projected[a] as [number,number,number]);attr.setXYZ(i*2+1,...projected[b] as [number,number,number]);});attr.needsUpdate=true;
 });
 return <group ref={root} position={POS.tesseract}>
  <instancedMesh ref={edges} args={[undefined,undefined,data.edge.length]}><boxGeometry/><meshStandardMaterial color="#b79669" emissive="#af7833" emissiveIntensity={.9} metalness={.6} roughness={.35}/></instancedMesh>
  <instancedMesh ref={shelves} args={[undefined,undefined,data.shelf.length]}><boxGeometry/><meshStandardMaterial color="#4d3c2d" metalness={.15} roughness={.85}/></instancedMesh>
  <instancedMesh ref={books} args={[undefined,undefined,data.book.length]}><boxGeometry/><meshStandardMaterial roughness={.85}/></instancedMesh>
  <lineSegments ref={hyper} geometry={hyperGeometry} frustumCulled={false}><lineBasicMaterial color="#f5c276" transparent opacity={.6}/></lineSegments>
 </group>;
}
