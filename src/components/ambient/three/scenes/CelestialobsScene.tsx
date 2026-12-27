/**
 * Celestialobs — Celestial observatory, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function CelestialobsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 1.6, -5]} scale={2.4} color={dark ? "#8ab4ff" : "#4a6cf7"} opacity={0.6} />
      <GlowPoints count={140} color="#ffffff" size={0.04} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-3} drift={0.02} seed={7701} reducedMotion={reducedMotion} />
    </group>
  );
}
