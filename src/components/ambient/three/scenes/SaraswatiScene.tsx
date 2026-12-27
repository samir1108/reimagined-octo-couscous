/**
 * Saraswati — White marble library, flowing water, veena, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SaraswatiScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 2.0, -5]} scale={3.0} color={dark ? "#f0f4ff" : "#2a4a8a"} opacity={0.6} />
      <GlowPoints count={100} color={dark ? "#ffffff" : "#4a6cf7"} size={0.04} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.04} seed={5401} reducedMotion={reducedMotion} />
    </group>
  );
}
