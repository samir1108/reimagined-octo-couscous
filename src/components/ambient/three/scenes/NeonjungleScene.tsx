/**
 * Neonjungle — Neon jungle, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function NeonjungleScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={160} color={dark ? "#ff4fa0" : "#ff7fe8"} size={0.06} minY={-2.5} maxY={2.5} minZ={-6} maxZ={-1} drift={0.08} twinkle={0.7} seed={8201} reducedMotion={reducedMotion} />
      <GlowPoints count={80} color={dark ? "#4fd8ff" : "#4fd8ff"} size={0.04} minY={-2} maxY={2} minZ={-5} maxZ={-1.5} drift={0.1} seed={8202} reducedMotion={reducedMotion} />
    </group>
  );
}
