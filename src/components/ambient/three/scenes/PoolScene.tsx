/**
 * Pool — Quiet pool with drifting lily pads, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function PoolScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[16, 16, 1, 1]} />
        <meshBasicMaterial color={dark ? "#0a2a2e" : "#bfeee8"} transparent opacity={0.9} />
      </mesh>
      <GlowPoints count={60} color={dark ? "#7fe0a0" : "#ffffff"} size={0.05} minY={-1.4} maxY={0} minZ={-4} maxZ={-1} drift={0.06} seed={9301} reducedMotion={reducedMotion} />
      <GlowSprite position={[2.0, 2.2, -5]} scale={2.2} color={dark ? "#e9f3ff" : "#ffffff"} opacity={0.6} />
    </group>
  );
}
