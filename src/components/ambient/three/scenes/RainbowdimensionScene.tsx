/**
 * Rainbowdimension — Rainbow dimension, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function RainbowdimensionScene() {
  const { dark, reducedMotion } = useAmbient();

  const colors = ["#ff8fb3", "#ffb347", "#7fd8ff", "#7fe0a0", "#b08aff"];

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {colors.map((c, i) => (
        <GlowSprite key={i} position={[-2 + i * 1.0, 0.4, -4 - i * 0.3]} scale={2.2} color={c} opacity={0.6} />
      ))}
    </group>
  );
}
