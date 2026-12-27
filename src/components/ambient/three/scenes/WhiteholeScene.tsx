/**
 * Whitehole — Inverse of black hole, light emerging, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function WhiteholeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={4.0} color={dark ? "#ffffff" : "#ffffff"} opacity={0.8} />
      <GlowPoints count={140} color={dark ? "#ffffff" : "#4a6cf7"} size={0.05} minY={-3} maxY={3} minZ={-7} maxZ={-2} drift={0.08} seed={6801} reducedMotion={reducedMotion} />
    </group>
  );
}
