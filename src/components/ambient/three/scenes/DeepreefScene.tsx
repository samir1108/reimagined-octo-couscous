/**
 * Deepreef — Slow coral and drifting light in blue water, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function DeepreefScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={120} color={dark ? "#4ff0ff" : "#0fa8cc"} size={0.06} minY={-2} maxY={2} minZ={-7} maxZ={-2} drift={0.05} seed={3801} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color={dark ? "#7fe0a0" : "#ffffff"} size={0.04} minY={-1.5} maxY={1.5} minZ={-6} maxZ={-2} drift={0.07} seed={3802} reducedMotion={reducedMotion} />
      <GlowSprite position={[0, 2.0, -6]} scale={3.0} color={dark ? "#4ff0ff" : "#ffffff"} opacity={0.4} />
    </group>
  );
}
