/**
 * Emberlake — Glowing reflections on dark water, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function EmberlakeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#140a24" : "#ffc8b8"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, 2.0, -5]} scale={3.0} color={dark ? "#ff9a5a" : "#e86a3a"} opacity={0.6} />
      <GlowSprite position={[0, -0.6, -2]} scale={3.0} color={dark ? "#ff9a5a" : "#e86a3a"} opacity={0.35} />
      <GlowPoints count={80} color={dark ? "#ff9a5a" : "#ffffff"} size={0.04} minY={-1.4} maxY={0.2} minZ={-5} maxZ={-1} drift={0.05} seed={4501} reducedMotion={reducedMotion} />
    </group>
  );
}
