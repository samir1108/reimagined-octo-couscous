/**
 * Tidepool — Tiny worlds of water breathing with the moon, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function TidepoolScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[16, 16, 1, 1]} />
        <meshBasicMaterial color={dark ? "#0a2a2e" : "#bfeee8"} transparent opacity={0.9} />
      </mesh>
      <GlowPoints count={90} color={dark ? "#7ff0d4" : "#1aa68a"} size={0.05} minY={-1.5} maxY={0} minZ={-4} maxZ={-1} drift={0.06} seed={3001} reducedMotion={reducedMotion} />
      <GlowSprite position={[2.4, 2.4, -6]} scale={2.0} color={dark ? "#e0f7f4" : "#ffffff"} opacity={0.6} />
    </group>
  );
}
