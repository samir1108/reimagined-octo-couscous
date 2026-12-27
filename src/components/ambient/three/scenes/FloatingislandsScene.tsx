/**
 * Floatingislands — Floating islands, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, Silhouette, GlowSprite } from "../helpers";

export default function FloatingislandsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0a0a18" : "#7a94b2"} y={-1.6} amplitude={0.6} frequency={0.5} width={16} height={4} positionZ={-4} opacity={0.9} />
      <GlowSprite position={[-1.8, 0.6, -5]} scale={2.0} color={dark ? "#7fe0a0" : "#3faa5a"} opacity={0.6} />
      <GlowSprite position={[1.6, 1.2, -6]} scale={2.4} color={dark ? "#7fd8ff" : "#4a6cf7"} opacity={0.5} />
    </group>
  );
}
