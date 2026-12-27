/**
 * Crystal — Light refracting through a quiet underground world, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const CRYSTAL_COLORS = ["#9fe7ff", "#b08aff", "#7affd9", "#ff8ad9", "#ffe27a"];

export default function CrystalScene() {
  const { dark, reducedMotion } = useAmbient();

  const crystals = useMemo(() => {
    const out: { pos: [number, number, number]; color: string; scale: number }[] = [];
    for (let i = 0; i < 14; i++) {
      out.push({
        pos: [(Math.random() - 0.5) * 5, -1.4 + Math.random() * 2.2, -2 - Math.random() * 3.5],
        color: CRYSTAL_COLORS[i % CRYSTAL_COLORS.length],
        scale: 0.4 + Math.random() * 0.6,
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {crystals.map((c, i) => (
        <mesh key={i} position={c.pos} rotation={[Math.random() * 0.8, Math.random() * Math.PI, 0]}>
          <octahedronGeometry args={[0.35 * c.scale, 0]} />
          <meshBasicMaterial color={c.color} transparent opacity={0.85} />
        </mesh>
      ))}
      {crystals.map((c, i) => (
        <GlowSprite key={`g${i}`} position={c.pos} scale={1.4 * c.scale} color={c.color} opacity={0.45} />
      ))}
      <GlowPoints count={80} color="#ffffff" size={0.035} minY={-2} maxY={2} minZ={-6} maxZ={-1} drift={0.03} seed={3301} reducedMotion={reducedMotion} />
    </group>
  );
}
