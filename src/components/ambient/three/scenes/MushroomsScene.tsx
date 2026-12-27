/**
 * Mushrooms — The forest floor has its own constellations, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const MUSHROOM_COLORS = ["#7fe0ff", "#b08aff", "#7affc8", "#ff8ad9"];

export default function MushroomsScene() {
  const { dark, reducedMotion } = useAmbient();

  const mushrooms = useMemo(() => {
    const out: { pos: [number, number, number]; color: string }[] = [];
    for (let i = 0; i < 14; i++) {
      out.push({
        pos: [(Math.random() - 0.5) * 6, -1.5 + Math.random() * 0.1, -1.5 - Math.random() * 3.5],
        color: MUSHROOM_COLORS[i % MUSHROOM_COLORS.length],
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {mushrooms.map((m, i) => (
        <group key={i} position={m.pos}>
          <mesh position={[0, 0.15, 0]}>
            <cylinderGeometry args={[0.04, 0.06, 0.3, 6]} />
            <meshBasicMaterial color={dark ? "#0a140c" : "#7a94b2"} />
          </mesh>
          <mesh position={[0, 0.35, 0]}>
            <sphereGeometry args={[0.22, 12, 8, 0, Math.PI * 2, 0, Math.PI / 2]} />
            <meshBasicMaterial color={m.color} />
          </mesh>
          <GlowSprite position={[0, 0.35, 0]} scale={1.0} color={m.color} opacity={0.5} />
        </group>
      ))}
      <GlowPoints count={120} color={dark ? "#7fe0ff" : "#ffffff"} size={0.04} minY={-1.4} maxY={0.5} minZ={-5} maxZ={-1} drift={0.06} seed={1901} reducedMotion={reducedMotion} />
    </group>
  );
}
