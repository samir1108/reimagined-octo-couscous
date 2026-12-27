/**
 * Prism — A spectrum of soft light bending through quiet air, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function PrismScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[-1.2, 0.4, -4]} scale={2.6} color={dark ? "#7fd4ff" : "#4a6cf7"} opacity={0.7} />
      <GlowSprite position={[0, 0.6, -4]} scale={2.2} color={dark ? "#b08aff" : "#ff5fa2"} opacity={0.6} />
      <GlowSprite position={[1.2, 0.4, -4]} scale={2.6} color={dark ? "#ff8fb3" : "#ff6a3a"} opacity={0.7} />
      <GlowPoints count={90} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.04} seed={2801} reducedMotion={reducedMotion} />
    </group>
  );
}
