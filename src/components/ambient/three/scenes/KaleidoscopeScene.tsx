/**
 * Kaleidoscope — Kaleidoscope, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function KaleidoscopeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={4.0} color={dark ? "#ff8fb3" : "#ff5fa2"} opacity={0.5} />
      <GlowSprite position={[0, 0, -4]} scale={2.6} color={dark ? "#7fd8ff" : "#4a6cf7"} opacity={0.5} />
      <GlowSprite position={[0, 0, -4]} scale={1.2} color={dark ? "#7fe0a0" : "#3faa5a"} opacity={0.6} />
    </group>
  );
}
