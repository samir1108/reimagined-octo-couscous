/**
 * Coral — A city of colour breathing under the waves, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const CORAL_COLORS = ["#ff7a9a", "#ffb04a", "#b08aff", "#7fe0a0"];

export default function CoralScene() {
  const { dark, reducedMotion } = useAmbient();

  const corals = useMemo(() => {
    const out: { pos: [number, number, number]; color: string; scale: number }[] = [];
    for (let i = 0; i < 16; i++) {
      out.push({
        pos: [(Math.random() - 0.5) * 6, -1.6 + Math.random() * 1.2, -2 - Math.random() * 4],
        color: CORAL_COLORS[i % CORAL_COLORS.length],
        scale: 0.5 + Math.random() * 0.6,
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {corals.map((c, i) => (
        <mesh key={i} position={c.pos}>
          <sphereGeometry args={[0.25 * c.scale, 12, 12]} />
          <meshBasicMaterial color={c.color} />
        </mesh>
      ))}
      {corals.map((c, i) => (
        <GlowSprite key={`g${i}`} position={c.pos} scale={1.4 * c.scale} color={c.color} opacity={0.45} />
      ))}
      <GlowPoints count={90} color={dark ? "#7fd8ff" : "#ffffff"} size={0.04} minY={-1.5} maxY={1.5} minZ={-6} maxZ={-1} drift={0.06} seed={1401} reducedMotion={reducedMotion} />
    </group>
  );
}
