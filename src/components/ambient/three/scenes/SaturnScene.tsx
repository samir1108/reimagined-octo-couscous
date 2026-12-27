/**
 * Saturn — Ringed planet, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SaturnScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 0, -5]}>
        <sphereGeometry args={[1.2, 32, 32]} />
        <meshBasicMaterial color={dark ? "#7fe6d2" : "#2a8f86"} />
      </mesh>
      <mesh position={[0, 0, -5]} rotation={[Math.PI / 3, 0, 0]}>
        <torusGeometry args={[2.0, 0.08, 8, 64]} />
        <meshBasicMaterial color={dark ? "#a8f4e4" : "#a8f4e4"} transparent opacity={0.7} />
      </mesh>
      <GlowSprite position={[0, 0, -5]} scale={4.0} color={dark ? "#7fe6d2" : "#2a8f86"} opacity={0.4} />
      <GlowPoints count={90} color="#ffffff" size={0.04} minY={-3} maxY={3} minZ={-8} maxZ={-3} drift={0.02} seed={7101} reducedMotion={reducedMotion} />
    </group>
  );
}
