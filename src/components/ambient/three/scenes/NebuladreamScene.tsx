/**
 * Nebuladream — Dreamy nebula, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function NebuladreamScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[-1.2, 0.6, -5]} scale={4.0} color={dark ? "#8ab4ff" : "#6a5cf0"} opacity={0.5} />
      <GlowSprite position={[1.4, -0.4, -5]} scale={3.4} color={dark ? "#ff9ad9" : "#ff7fb5"} opacity={0.45} />
      <GlowPoints count={120} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-2} drift={0.04} seed={6901} reducedMotion={reducedMotion} />
    </group>
  );
}
