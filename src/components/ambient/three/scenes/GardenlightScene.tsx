/**
 * Gardenlight — Sunbeams through leaves and drifting petals, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function GardenlightScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 2.4, -6]} scale={3.0} color={dark ? "#a8ffb0" : "#3faa5a"} opacity={0.6} />
      <GlowPoints count={120} color={dark ? "#a8ffb0" : "#ffffff"} size={0.05} minY={-2} maxY={2} minZ={-6} maxZ={-1} drift={0.08} twinkle={0.7} seed={3601} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color={dark ? "#ffffff" : "#ffd98a"} size={0.04} minY={-1.5} maxY={1.5} minZ={-5} maxZ={-1.5} drift={0.1} seed={3602} reducedMotion={reducedMotion} />
    </group>
  );
}
