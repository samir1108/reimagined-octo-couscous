/**
 * Auroralake — The sky, twice: once above and once below, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function AuroralakeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#061428" : "#6f9ac0"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, 1.8, -6]} scale={4.0} color={dark ? "#35f0a8" : "#3fa7ff"} opacity={0.5} />
      <GlowSprite position={[0, 1.6, -5]} scale={3.0} color={dark ? "#3fa7ff" : "#a66bff"} opacity={0.45} />
      <GlowSprite position={[0, -0.6, -2]} scale={3.0} color={dark ? "#35f0a8" : "#3fa7ff"} opacity={0.35} />
      <GlowPoints count={90} color={dark ? "#cfe6ff" : "#ffffff"} size={0.04} minY={-1.4} maxY={0.2} minZ={-5} maxZ={-1} drift={0.04} seed={2301} reducedMotion={reducedMotion} />
    </group>
  );
}
