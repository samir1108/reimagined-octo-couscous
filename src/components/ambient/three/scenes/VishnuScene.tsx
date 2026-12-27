/**
 * Vishnu — Infinite milky ocean, celestial architecture, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function VishnuScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#1a2a44" : "#cfe8ff"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, 2.0, -5]} scale={4.0} color={dark ? "#cfe8ff" : "#6a9cff"} opacity={0.6} />
      <GlowPoints count={120} color={dark ? "#cfe8ff" : "#ffffff"} size={0.05} minY={-1.5} maxY={2} minZ={-7} maxZ={-2} drift={0.04} seed={5101} reducedMotion={reducedMotion} />
    </group>
  );
}
