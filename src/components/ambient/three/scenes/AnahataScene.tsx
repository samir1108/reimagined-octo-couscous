/**
 * Anahata — Heart chakra, emerald green energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function AnahataScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#7affc8" : "#7affc8"} opacity={0.7} />
      <GlowPoints count={100} color={dark ? "#7affc8" : "#ffffff"} size={0.05} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.06} seed={6101} reducedMotion={reducedMotion} />
    </group>
  );
}
