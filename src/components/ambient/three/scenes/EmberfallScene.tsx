/**
 * Emberfall — Glowing embers drifting down through darkness, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function EmberfallScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={160} color={dark ? "#ff7a3a" : "#e84a1a"} size={0.06} minY={-3} maxY={2} minZ={-6} maxZ={-1} drift={0.15} twinkle={0.7} seed={4201} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color={dark ? "#ffe27a" : "#ffffff"} size={0.04} minY={-2.5} maxY={1.5} minZ={-5} maxZ={-1.5} drift={0.18} seed={4202} reducedMotion={reducedMotion} />
    </group>
  );
}
