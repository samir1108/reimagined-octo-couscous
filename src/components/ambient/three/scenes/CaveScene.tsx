/**
 * Cave — Deep under the world, stones remember light, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const CRYSTAL_COLORS = ["#6fe8ff", "#b08aff", "#7affd9", "#ff8ad9"];

export default function CaveScene() {
  const { dark, reducedMotion } = useAmbient();

  const crystals = useMemo(() => {
    const out: { pos: [number, number, number]; color: string; scale: number }[] = [];
    for (let i = 0; i < 18; i++) {
      out.push({
        pos: [(Math.random() - 0.5) * 6, -1.5 + Math.random() * 2.5, -2 - Math.random() * 4],
        color: CRYSTAL_COLORS[i % CRYSTAL_COLORS.length],
        scale: 0.4 + Math.random() * 0.7,
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {crystals.map((c, i) => (
        <mesh key={i} position={c.pos} rotation={[Math.random() * 0.6, Math.random() * Math.PI, 0]}>
          <coneGeometry args={[0.15 * c.scale, 1.2 * c.scale, 6]} />
          <meshBasicMaterial color={c.color} transparent opacity={0.85} />
        </mesh>
      ))}
      {crystals.map((c, i) => (
        <GlowSprite key={`g${i}`} position={c.pos} scale={1.6 * c.scale} color={c.color} opacity={0.5} />
      ))}
      <GlowPoints count={90} color="#ffffff" size={0.035} minY={-2} maxY={2} minZ={-6} maxZ={-1} drift={0.03} seed={1001} reducedMotion={reducedMotion} />
    </group>
  );
}
