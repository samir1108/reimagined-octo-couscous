/**
 * Alien — Alien bioluminescent world, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function AlienScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={160} color={dark ? "#7fe0ff" : "#2f8fff"} size={0.06} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-2} drift={0.08} twinkle={0.8} seed={9401} reducedMotion={reducedMotion} />
      <GlowPoints count={80} color={dark ? "#b08aff" : "#b08aff"} size={0.04} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.1} seed={9402} reducedMotion={reducedMotion} />
      <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#7fe0ff" : "#2f8fff"} opacity={0.5} />
    </group>
  );
}
