/**
 * Stardust — Tiny lights drifting through a quiet cosmos, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function StardustScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={220} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-2} drift={0.05} twinkle={0.8} seed={4301} reducedMotion={reducedMotion} />
    </group>
  );
}
