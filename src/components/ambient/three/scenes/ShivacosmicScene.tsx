/**
 * Shivacosmic — Infinite dark-blue universe, cosmic energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function ShivacosmicScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -5]} scale={3.6} color={dark ? "#7fd4ff" : "#4a6cf7"} opacity={0.6} />
      <GlowPoints count={180} color={dark ? "#7fd4ff" : "#4a6cf7"} size={0.05} minY={-3} maxY={3} minZ={-8} maxZ={-2} drift={0.06} twinkle={0.7} seed={4901} reducedMotion={reducedMotion} />
      <GlowPoints count={80} color={dark ? "#ffffff" : "#ffffff"} size={0.035} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-3} drift={0.04} seed={4902} reducedMotion={reducedMotion} />
    </group>
  );
}
