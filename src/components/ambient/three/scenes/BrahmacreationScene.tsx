/**
 * Brahmacreation — Giant cosmic lotus, golden particles, emerging galaxies, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function BrahmacreationScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={5.0} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.5} />
      <GlowPoints count={180} color={dark ? "#ffd27a" : "#ffffff"} size={0.05} minY={-3} maxY={3} minZ={-7} maxZ={-2} drift={0.05} twinkle={0.7} seed={5001} reducedMotion={reducedMotion} />
      <GlowPoints count={80} color={dark ? "#a66bff" : "#4a6cf7"} size={0.04} minY={-2.5} maxY={2.5} minZ={-6} maxZ={-2} drift={0.07} seed={5002} reducedMotion={reducedMotion} />
    </group>
  );
}
