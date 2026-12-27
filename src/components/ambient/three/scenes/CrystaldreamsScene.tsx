/**
 * Crystaldreams — Crystal dreams, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function CrystaldreamsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowPoints count={140} color={dark ? "#9fe7ff" : "#2f8fff"} size={0.05} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-2} drift={0.04} twinkle={0.7} seed={8101} reducedMotion={reducedMotion} />
    </group>
  );
}
