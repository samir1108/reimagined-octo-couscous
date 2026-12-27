/**
 * Infiniteuniverse — Infinite universe, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function InfiniteuniverseScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={240} color={dark ? "#ffffff" : "#4a5fd8"} size={0.035} minY={-3} maxY={3} minZ={-9} maxZ={-2} drift={0.02} seed={7801} reducedMotion={reducedMotion} />
    </group>
  );
}
