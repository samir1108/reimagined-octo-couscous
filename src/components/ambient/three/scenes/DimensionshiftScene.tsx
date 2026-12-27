/**
 * Dimensionshift — Dimension shift, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function DimensionshiftScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.4} color={dark ? "#7fd4ff" : "#4a6cf7"} opacity={0.5} />
      <GlowPoints count={140} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-2} drift={0.06} seed={8401} reducedMotion={reducedMotion} />
    </group>
  );
}
