/**
 * Globe — A tiny village under glass. Click to shake, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function GlobeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Glass sphere */}
      <mesh position={[0, 0.2, -3]}>
        <sphereGeometry args={[2.0, 32, 32]} />
        <meshBasicMaterial color={dark ? "#9fb4ff" : "#ffffff"} transparent opacity={0.18} />
      </mesh>
      <GlowSprite position={[0, 0.2, -3]} scale={4.6} color={dark ? "#9fb4ff" : "#ffffff"} opacity={0.35} />
      {/* Tiny house */}
      <mesh position={[0, -1.2, -3]}>
        <boxGeometry args={[0.6, 0.5, 0.5]} />
        <meshBasicMaterial color={dark ? "#2a3a5a" : "#8aa8d0"} />
      </mesh>
      <GlowSprite position={[0.15, -0.95, -2.7]} scale={0.6} color="#ffd98a" opacity={0.8} />
      <GlowPoints count={120} color="#ffffff" size={0.05} minX={-1.6} maxX={1.6} minY={-1.4} maxY={1.8} minZ={-4.5} maxZ={-1.5} drift={0.08} seed={1701} reducedMotion={reducedMotion} />
    </group>
  );
}
