/**
 * Dusk — The last light fading into a warm evening, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function DuskScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 1.4, -7]} scale={4.0} color={dark ? "#ff9a6a" : "#ff6a3a"} opacity={0.7} />
      <GlowSprite position={[-2.0, 0.8, -5]} scale={2.0} color={dark ? "#ff6a3a" : "#ff9a6a"} opacity={0.5} />
      <GlowPoints count={90} color={dark ? "#ff9a9a" : "#ffffff"} size={0.04} minY={-1} maxY={2.5} minZ={-7} maxZ={-3} drift={0.04} seed={3401} reducedMotion={reducedMotion} />
    </group>
  );
}
