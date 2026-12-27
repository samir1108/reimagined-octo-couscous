/**
 * Bamboo — Bamboo grove, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function BambooScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={120} color={dark ? "#7fe0a0" : "#3faa5a"} size={0.05} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.06} twinkle={0.6} seed={9801} reducedMotion={reducedMotion} />
    </group>
  );
}
