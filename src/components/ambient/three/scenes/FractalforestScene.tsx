/**
 * Fractalforest — Fractal forest, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function FractalforestScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={140} color={dark ? "#7fe0ff" : "#3faa5a"} size={0.05} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.06} twinkle={0.7} seed={7901} reducedMotion={reducedMotion} />
    </group>
  );
}
