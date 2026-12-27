/**
 * Sandstorm — Wind and sand under a burning sky, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SandstormScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[1.8, 1.6, -6]} scale={3.2} color={dark ? "#ffb060" : "#d87020"} opacity={0.7} />
      <GlowPoints count={220} color={dark ? "#ffb060" : "#ffffff"} size={0.04} minY={-2} maxY={1.5} minZ={-6} maxZ={-0.5} drift={0.3} twinkle={0.5} seed={3901} reducedMotion={reducedMotion} />
    </group>
  );
}
