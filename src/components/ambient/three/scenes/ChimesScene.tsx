/**
 * Chimes — A porch at dusk. Click to send a gust, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function ChimesScene() {
  const { dark, reducedMotion } = useAmbient();

  const tubes = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 6; i++) {
      out.push([-1.5 + i * 0.6, 1.2, -3]);
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {tubes.map((t, i) => (
        <mesh key={i} position={t}>
          <cylinderGeometry args={[0.05, 0.05, 1.4 + (i % 3) * 0.3, 8]} />
          <meshBasicMaterial color={dark ? "#c9d4ff" : "#4a6cf7"} />
        </mesh>
      ))}
      <GlowSprite position={[0, 2.0, -4]} scale={2.6} color={dark ? "#ffb070" : "#ffffff"} opacity={0.6} />
      <GlowPoints count={70} color={dark ? "#e8e0d0" : "#ffffff"} size={0.04} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.05} seed={1501} reducedMotion={reducedMotion} />
    </group>
  );
}
