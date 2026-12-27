/**
 * Ancientuniverse — Ancient universe, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function AncientuniverseScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={180} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-2} drift={0.03} seed={7601} reducedMotion={reducedMotion} />
    </group>
  );
}
