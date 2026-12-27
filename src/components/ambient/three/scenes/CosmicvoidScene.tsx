/**
 * Cosmicvoid — Cosmic void, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function CosmicvoidScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={80} color={dark ? "#8a6fff" : "#5a3fff"} size={0.05} minY={-3} maxY={3} minZ={-8} maxZ={-3} drift={0.03} seed={7401} reducedMotion={reducedMotion} />
    </group>
  );
}
