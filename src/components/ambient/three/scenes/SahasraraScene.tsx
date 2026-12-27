/**
 * Sahasrara — Crown chakra, violet-white energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SahasraraScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.6} color={dark ? "#ffffff" : "#8a6fff"} opacity={0.7} />
      <GlowPoints count={120} color={dark ? "#ffffff" : "#8a6fff"} size={0.05} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.06} seed={6401} reducedMotion={reducedMotion} />
    </group>
  );
}
