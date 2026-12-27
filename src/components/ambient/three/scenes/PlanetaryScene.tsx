/**
 * Planetary — Planetary system, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function PlanetaryScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[-1.6, 0.4, -5]} scale={1.6} color={dark ? "#8ab4ff" : "#4fb0f5"} opacity={0.8} />
      <GlowSprite position={[1.2, -0.6, -4]} scale={1.2} color={dark ? "#ffd2a8" : "#ff7fb5"} opacity={0.7} />
      <GlowSprite position={[2.4, 1.2, -6]} scale={1.0} color={dark ? "#9ffe8" : "#7fe0a0"} opacity={0.6} />
      <GlowPoints count={120} color="#ffffff" size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-3} drift={0.02} seed={7301} reducedMotion={reducedMotion} />
    </group>
  );
}
