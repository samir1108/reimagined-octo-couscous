/**
 * Falls — Waterfall into a misty pool, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints, Silhouette } from "../helpers";

export default function FallsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0a1420" : "#7a94b2"} y={-1.6} amplitude={0.6} frequency={0.5} width={24} height={6} positionZ={-3} opacity={0.9} />
      <GlowSprite position={[0, 1.6, -4]} scale={3.0} color={dark ? "#8ab4ff" : "#4fb0f5"} opacity={0.6} />
      <GlowPoints count={120} color={dark ? "#8ab4ff" : "#ffffff"} size={0.04} minY={-2.5} maxY={2.5} minZ={-6} maxZ={-2} drift={0.12} seed={9101} reducedMotion={reducedMotion} />
    </group>
  );
}
