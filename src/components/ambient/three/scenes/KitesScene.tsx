/**
 * Kites — Paper diamonds arguing with the wind, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const KITE_COLORS = ["#ff6b8a", "#ffd24a", "#7fd8ff", "#7fe0a0", "#b08aff"];

export default function KitesScene() {
  const { dark, reducedMotion } = useAmbient();

  const kites = useMemo(() => {
    const out: { x: number; y: number; z: number; color: string }[] = [];
    for (let i = 0; i < 8; i++) {
      out.push({
        x: -3 + i * 0.8,
        y: 0.5 + (i % 3) * 0.7,
        z: -3 - (i % 4) * 0.5,
        color: KITE_COLORS[i % KITE_COLORS.length],
      });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {kites.map((k, i) => (
        <mesh key={i} position={[k.x, k.y, k.z]} rotation={[0, 0, Math.PI / 4]}>
          <planeGeometry args={[0.5, 0.5]} />
          <meshBasicMaterial color={k.color} side={THREE.DoubleSide} />
        </mesh>
      ))}
      <GlowPoints count={60} color={dark ? "#2a2050" : "#ffffff"} size={0.04} minY={-1} maxY={2} minZ={-6} maxZ={-2} drift={0.02} seed={2001} reducedMotion={reducedMotion} />
    </group>
  );
}
