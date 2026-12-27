/**
 * Kundalini — Rising serpent energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function KundaliniScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, -1.0, -4]} scale={2.0} color={dark ? "#ff4a12" : "#ff4a12"} opacity={0.7} />
      <GlowSprite position={[0, 0.2, -4]} scale={2.4} color={dark ? "#ffe28a" : "#ffe28a"} opacity={0.6} />
      <GlowSprite position={[0, 1.4, -4]} scale={2.8} color={dark ? "#ffffff" : "#8a6fff"} opacity={0.6} />
      <GlowPoints count={120} color={dark ? "#ff9a2e" : "#ffffff"} size={0.05} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.08} seed={6501} reducedMotion={reducedMotion} />
    </group>
  );
}
