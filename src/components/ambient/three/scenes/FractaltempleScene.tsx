/**
 * Fractaltemple — Fractal temple, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function FractaltempleScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#b08aff" : "#4a6cf7"} opacity={0.6} />
      <GlowSprite position={[0, 0, -4]} scale={1.8} color={dark ? "#7fd4ff" : "#7fd4ff"} opacity={0.5} />
    </group>
  );
}
