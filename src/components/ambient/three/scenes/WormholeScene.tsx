/**
 * Wormhole — Fall through bending starlight, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function WormholeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={4.0} color={dark ? "#eaf2ff" : "#4a6cf7"} opacity={0.6} />
      <GlowPoints count={160} color={dark ? "#8ab4ff" : "#ffffff"} size={0.05} minY={-3} maxY={3} minZ={-7} maxZ={-2} drift={0.1} twinkle={0.7} seed={7501} reducedMotion={reducedMotion} />
    </group>
  );
}
