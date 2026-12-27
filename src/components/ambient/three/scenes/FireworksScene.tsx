/**
 * Fireworks — A festival over black water. Click to launch, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const FIREWORK_COLORS = ["#ff5f8a", "#ffd24a", "#7fd8ff", "#b08aff", "#7fe0a0", "#ff8a4a"];

export default function FireworksScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.8, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#02030a" : "#1a1a2e"} />
      </mesh>
      {FIREWORK_COLORS.map((c, i) => (
        <GlowSprite key={i} position={[-3 + i * 1.2, 1.2 + (i % 3) * 0.6, -4 - (i % 2)]} scale={2.6} color={c} opacity={0.7} />
      ))}
      <GlowPoints count={180} color="#ffffff" size={0.05} minY={-1} maxY={3} minZ={-6} maxZ={-2} drift={0.15} twinkle={0.9} seed={1601} reducedMotion={reducedMotion} />
    </group>
  );
}
