/**
 * Supernova — Exploding star, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SupernovaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={4.0} color={dark ? "#fff3d8" : "#ff8f6a"} opacity={0.8} />
      <GlowPoints count={180} color={dark ? "#ffb066" : "#ffffff"} size={0.06} minY={-3} maxY={3} minZ={-7} maxZ={-2} drift={0.15} twinkle={0.9} seed={7201} reducedMotion={reducedMotion} />
      <GlowPoints count={80} color={dark ? "#ff6a3a" : "#ffd24a"} size={0.04} minY={-2.5} maxY={2.5} minZ={-6} maxZ={-2} drift={0.12} seed={7202} reducedMotion={reducedMotion} />
    </group>
  );
}
