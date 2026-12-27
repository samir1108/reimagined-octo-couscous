/**
 * Ganesha — Obstacle remover, warm golden aura, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function GaneshaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0.4, -4]} scale={3.4} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.7} />
      <GlowPoints count={100} color={dark ? "#ffd27a" : "#ffffff"} size={0.05} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.05} seed={5601} reducedMotion={reducedMotion} />
    </group>
  );
}
