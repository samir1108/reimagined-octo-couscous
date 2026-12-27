/**
 * Liquiduniverse — Liquid universe, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function LiquiduniverseScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={160} color={dark ? "#4ff0ff" : "#0fa8cc"} size={0.06} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-2} drift={0.08} twinkle={0.7} seed={8001} reducedMotion={reducedMotion} />
    </group>
  );
}
