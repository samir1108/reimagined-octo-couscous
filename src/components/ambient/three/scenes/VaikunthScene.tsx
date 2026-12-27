/**
 * Vaikunth — Infinite golden palace, floating lotus platforms, celestial rivers, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function VaikunthScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 2.0, -6]} scale={4.0} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.7} />
      <GlowPoints count={140} color={dark ? "#ffd27a" : "#ffffff"} size={0.05} minY={-2} maxY={2.5} minZ={-7} maxZ={-2} drift={0.04} seed={4601} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color={dark ? "#ffffff" : "#ffd27a"} size={0.04} minY={-1.5} maxY={1.5} minZ={-6} maxZ={-2} drift={0.06} seed={4602} reducedMotion={reducedMotion} />
    </group>
  );
}
