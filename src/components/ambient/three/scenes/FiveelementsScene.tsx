/**
 * Fiveelements — Five elements, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

const ELEMENT_COLORS = ["#ff4a12", "#5ab8ff", "#7fe0a0", "#ffd27a", "#b08aff"];

export default function FiveelementsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {ELEMENT_COLORS.map((c, i) => (
        <GlowSprite key={i} position={[-2 + i * 1.0, 0.2, -4]} scale={2.0} color={c} opacity={0.6} />
      ))}
    </group>
  );
}
