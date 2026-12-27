/**
 * Frost — Ice crystals glittering in cold air, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function FrostScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={160} color={dark ? "#cfe8ff" : "#6a9cff"} size={0.05} minY={-2} maxY={2.5} minZ={-7} maxZ={-1} drift={0.06} twinkle={0.8} seed={4101} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color="#ffffff" size={0.03} minY={-1.5} maxY={2} minZ={-6} maxZ={-2} drift={0.08} seed={4102} reducedMotion={reducedMotion} />
    </group>
  );
}
