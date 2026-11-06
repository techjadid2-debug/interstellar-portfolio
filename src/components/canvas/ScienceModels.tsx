"use client";
import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useJourney } from "@/store/useJourney";
import { Panel } from "./ShipParts";
const UP = new THREE.Vector3(0,1,0);
function Rod({ from, to, radius=.015, color="#4c8fae" }: { from: [number,number,number]; to: [number,number,number]; radius?: number; color?: string }) {
  const transform=useMemo(()=>{const a=new THREE.Vector3(...from), b=new THREE.Vector3(...to);return {p:a.clone().add(b).multiplyScalar(.5),q:new THREE.Quaternion().setFromUnitVectors(UP,b.clone().sub(a).normalize()),length:a.distanceTo(b)};},[from,to]);
  return <mesh position={transform.p} quaternion={transform.q}><cylinderGeometry args={[radius,radius,transform.length,6]} /><meshStandardMaterial color={color} metalness={.6} roughness={.4} /></mesh>;
}
const LAYERS = [3,5,5,2];
const NODES = LAYERS.flatMap((count,l)=>Array.from({length:count},(_,i)=>({l,p:[(l-1.5)*1.2,(i-(count-1)/2)*.65,Math.sin(i*2+l)*.25] as [number,number,number]})));
function NeuralNetwork() {
  const pulse=useRef<THREE.Mesh>(null);
  const edges=useMemo(()=>{
    const vertices:number[]=[];
    NODES.forEach(a=>NODES.filter(b=>b.l===a.l+1).forEach(b=>vertices.push(...a.p,...b.p)));
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));return g;
  },[]);
  useFrame((state)=>{if(pulse.current){const phase=(state.clock.elapsedTime*.35)%3;const l=Math.floor(phase);const a=NODES.find(n=>n.l===l)!,b=NODES.find(n=>n.l===l+1)!;pulse.current.position.set(...a.p).lerp(new THREE.Vector3(...b.p),phase-l);}});
  return <group rotation={[.1,-.25,.03]}>
    <lineSegments geometry={edges}><lineBasicMaterial color="#599ab3" transparent opacity={.38} /></lineSegments>
    {NODES.map((n,i)=><mesh key={i} position={n.p}><icosahedronGeometry args={[.115,1]} /><meshStandardMaterial color={n.l===3?"#f5b545":"#9ce4ff"} emissive={n.l===3?"#f5b545":"#5eafcf"} emissiveIntensity={.4} metalness={.5} roughness={.2} /></mesh>)}
    <mesh ref={pulse}><sphereGeometry args={[.085,12,12]} /><meshBasicMaterial color={[2,1.4,.4]} toneMapped={false} /></mesh>
    <Panel size={[4.5,.08,1]} position={[0,-1.9,0]} color="#172b3c" />
  </group>;
}
function RobotArm() {
  const base=useRef<THREE.Group>(null);const shoulder=useRef<THREE.Group>(null);const elbow=useRef<THREE.Group>(null);const fingers=useRef<(THREE.Group|null)[]>([]);
  useFrame((state)=>{
    const t=state.clock.elapsedTime*.5;
    if(base.current)base.current.rotation.y=Math.sin(t)*.55;
    if(shoulder.current)shoulder.current.rotation.z=-.25+Math.sin(t)*.3;
    if(elbow.current)elbow.current.rotation.z=-.8+Math.sin(t+.8)*.45;
    fingers.current.forEach((g,i)=>{if(g)g.position.x=(i===0?-1:1)*(.12+.08*(Math.sin(t*2)*.5+.5));});
  });
  return <group position={[0,-1.8,0]} rotation={[0,-.3,0]}>
    <Panel size={[2.1,.2,1.65]} color="#344550" radius={.1} />
    <mesh position={[0,.2,0]}><cylinderGeometry args={[.48,.62,.25,32]} /><meshStandardMaterial color="#8395a0" metalness={.8} roughness={.25} /></mesh>
    <group ref={base} position={[0,.4,0]}><group ref={shoulder}>
      <mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.27,.27,.7,24]} /><meshStandardMaterial color="#9bc5d7" metalness={.8} roughness={.3} /></mesh>
      <Panel size={[.32,1.35,.34]} position={[0,.75,0]} color="#d0c6ac" radius={.08} />
      <Rod from={[-.27,.12,.2]} to={[-.27,1.3,.2]} radius={.065} color="#728895" />
      <group ref={elbow} position={[0,1.45,0]}><mesh rotation={[Math.PI/2,0,0]}><cylinderGeometry args={[.23,.23,.55,24]} /><meshStandardMaterial color="#648b9e" metalness={.8} roughness={.3} /></mesh>
        <Panel size={[.25,1.2,.27]} position={[0,.65,0]} color="#c7cfd2" radius={.06} />
        <Rod from={[.21,.12,0]} to={[.21,1.1,0]} radius={.045} color="#d7b16a" />
        <Panel size={[.55,.22,.38]} position={[0,1.35,0]} color="#486072" />
        {[-1,1].map((s,i)=><group key={s} position={[s*.16,1.48,0]} ref={el=>{fingers.current[i]=el;}}><Panel size={[.07,.36,.15]} position={[0,.15,0]} color="#9bb0bd" /><Panel size={[.13,.07,.15]} position={[-s*.035,.34,0]} color="#d2b573" /></group>)}
      </group>
    </group></group>
  </group>;
}
function GravityWell() {
  const orbit=useRef<THREE.Mesh>(null);
  const geometry=useMemo(()=>{
    const vertices:number[]=[];
    const point=(x:number,z:number)=>[x,-1.7/Math.sqrt(x*x+z*z+.38),z];
    for(let line=-12;line<=12;line++)for(let i=-30;i<30;i++){
      vertices.push(...point(line*.22,i*.1),...point(line*.22,(i+1)*.1));
      vertices.push(...point(i*.1,line*.22),...point((i+1)*.1,line*.22));
    }
    const g=new THREE.BufferGeometry();g.setAttribute("position",new THREE.Float32BufferAttribute(vertices,3));return g;
  },[]);
  useFrame(state=>{if(orbit.current){const a=state.clock.elapsedTime*.4;orbit.current.position.set(Math.cos(a)*2.15,-.25,Math.sin(a)*1.65);}});
  return <group rotation={[.28,0,0]} position={[0,.6,0]}>
    <lineSegments geometry={geometry}><lineBasicMaterial color="#619ec0" transparent opacity={.55} /></lineSegments>
    <mesh position={[0,-.65,0]}><sphereGeometry args={[.52,40,32]} /><meshStandardMaterial color="#e8ba68" metalness={.65} roughness={.27} /></mesh>
    <mesh ref={orbit}><sphereGeometry args={[.13,20,16]} /><meshStandardMaterial color="#a6ddf2" emissive="#7cc8ed" emissiveIntensity={.6} metalness={.3} roughness={.25} /></mesh>
  </group>;
}
export default function ScienceModels() {
  const discipline=useJourney(s=>s.discipline);
  return <group position={[7,.6,-129]} scale={.9}>
    {discipline==="ai"?<NeuralNetwork />:discipline==="robotics"?<RobotArm />:<GravityWell />}
  </group>;
}
