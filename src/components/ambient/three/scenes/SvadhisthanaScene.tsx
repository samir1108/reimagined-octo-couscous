/**
 * Svadhisthana — Sacral chakra, flowing orange energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SvadhisthanaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#ff9a2e" : "#ff9a2e"} opacity={0.7} />
      <GlowPoints count={100} color={dark ? "#ff9a2e" : "#ffffff"} size={0.05} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.06} seed={5901} reducedMotion={reducedMotion} />
    </group>
  );
}
