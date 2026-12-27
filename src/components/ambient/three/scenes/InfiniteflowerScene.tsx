/**
 * Infiniteflower — Infinite flower, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function InfiniteflowerScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={4.0} color={dark ? "#ff8ad9" : "#e86fd0"} opacity={0.6} />
      <GlowSprite position={[0, 0, -4]} scale={2.6} color={dark ? "#ffd27a" : "#e8a83a"} opacity={0.5} />
      <GlowSprite position={[0, 0, -4]} scale={1.2} color={dark ? "#8fd8ff" : "#4fa8e8"} opacity={0.6} />
    </group>
  );
}
