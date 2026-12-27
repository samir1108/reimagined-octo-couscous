/**
 * Twilight — The soft hour between day and night, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function TwilightScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 1.4, -6]} scale={3.4} color={dark ? "#ff9a9a" : "#ff6a8a"} opacity={0.6} />
      <GlowPoints count={90} color={dark ? "#ff9a9a" : "#ffffff"} size={0.04} minY={-1} maxY={2.5} minZ={-7} maxZ={-3} drift={0.04} seed={4401} reducedMotion={reducedMotion} />
    </group>
  );
}
