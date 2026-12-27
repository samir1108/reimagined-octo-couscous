/**
 * Milkywayocean — Milky way over ocean, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function MilkywayoceanScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#061428" : "#6f9ac0"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, 2.2, -6]} scale={5.0} color={dark ? "#9bb4ff" : "#4fb0f5"} opacity={0.5} />
      <GlowPoints count={140} color="#ffffff" size={0.04} minY={-2} maxY={3} minZ={-8} maxZ={-3} drift={0.02} seed={7001} reducedMotion={reducedMotion} />
    </group>
  );
}
