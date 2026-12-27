/**
 * Balloons — Dawn lifting a dozen quiet travellers, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const BALLOON_COLORS = ["#ff6b8a", "#ffb347", "#7fd8ff", "#b08aff", "#7fe0a0"];

export default function BalloonsScene() {
  const { dark, reducedMotion } = useAmbient();

  const balloons = useMemo(() => {
    const out: { x: number; y: number; z: number; color: string; scale: number }[] = [];
    for (let i = 0; i < 12; i++) {
      out.push({
        x: -4 + i * 0.7 + (i % 3) * 0.2,
        y: -1 + (i % 4) * 0.6,
        z: -2 - (i % 5) * 0.5,
        color: BALLOON_COLORS[i % BALLOON_COLORS.length],
        scale: 0.5 + (i % 3) * 0.15,
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {balloons.map((b, i) => (
        <group key={i} position={[b.x, b.y, b.z]}>
          <mesh>
            <sphereGeometry args={[0.35 * b.scale, 16, 16]} />
            <meshBasicMaterial color={b.color} />
          </mesh>
          <GlowSprite position={[0, 0, 0]} scale={1.4 * b.scale} color={b.color} opacity={0.4} />
        </group>
      ))}
      <GlowPoints count={60} color={dark ? "#ffffff" : "#ffd98a"} size={0.04} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.04} seed={1101} reducedMotion={reducedMotion} />
    </group>
  );
}
