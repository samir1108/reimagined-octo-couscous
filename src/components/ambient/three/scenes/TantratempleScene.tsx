/**
 * Tantratemple — Tantric temple, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function TantratempleScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, -1.0, -3]}>
        <coneGeometry args={[1.2, 2.4, 4]} />
        <meshBasicMaterial color={dark ? "#0a0a14" : "#3a2418"} />
      </mesh>
      <GlowSprite position={[0, 0.6, -3]} scale={2.4} color={dark ? "#ff8ae0" : "#ffffff"} opacity={0.6} />
      <GlowPoints count={80} color={dark ? "#b8ff9a" : "#ffffff"} size={0.04} minY={-1.5} maxY={2} minZ={-5} maxZ={-2} drift={0.04} seed={6601} reducedMotion={reducedMotion} />
    </group>
  );
}
