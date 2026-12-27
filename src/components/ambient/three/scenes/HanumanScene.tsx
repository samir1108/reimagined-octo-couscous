/**
 * Hanuman — Himalayan mountain sanctuary, sunrise, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function HanumanScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#1a2a44" : "#dce8ff"} y={-1.8} amplitude={1.0} frequency={0.4} width={26} height={8} positionZ={-4} opacity={0.9} />
      <GlowSprite position={[1.6, 2.4, -6]} scale={2.6} color={dark ? "#cfe8ff" : "#6a9cff"} opacity={0.7} />
      <GlowPoints count={80} color={dark ? "#cfe8ff" : "#ffffff"} size={0.04} minY={-2} maxY={2.5} minZ={-7} maxZ={-3} drift={0.03} seed={5301} reducedMotion={reducedMotion} />
    </group>
  );
}
