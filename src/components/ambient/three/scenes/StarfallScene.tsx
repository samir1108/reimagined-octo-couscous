/**
 * Starfall — Quiet streaks of light across a deep night, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function StarfallScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={200} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-2} drift={0.18} twinkle={0.7} seed={3201} reducedMotion={reducedMotion} />
      <GlowPoints count={40} color={dark ? "#cfdaff" : "#ffffff"} size={0.09} minY={-1} maxY={2.5} minZ={-7} maxZ={-3} drift={0.25} twinkle={0.9} seed={3202} reducedMotion={reducedMotion} />
    </group>
  );
}
