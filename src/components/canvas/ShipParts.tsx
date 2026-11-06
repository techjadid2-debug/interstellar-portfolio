import { RoundedBox } from "@react-three/drei";
import type { ThreeElements } from "@react-three/fiber";

type BlockProps = Omit<ThreeElements["mesh"], "args" | "ref"> & { size: [number, number, number]; color?: string; metalness?: number; roughness?: number; radius?: number };
export function Panel({ size, color = "#b9c3cb", metalness = 0.72, roughness = 0.38, radius = 0.03, ...props }: BlockProps) {
  return <RoundedBox args={size} radius={Math.min(radius, ...size.map((n) => n / 3))} smoothness={2} {...props}><meshStandardMaterial color={color} metalness={metalness} roughness={roughness} /></RoundedBox>;
}
export function Indicator({ position, size = [0.035, 0.035, 0.02], color = "#8bd9f5" }: { position: [number, number, number]; size?: [number, number, number]; color?: string }) {
  return <mesh position={position}><boxGeometry args={size} /><meshStandardMaterial color={color} emissive={color} emissiveIntensity={2} toneMapped={false} /></mesh>;
}
