/**
 * Harbor — Boats keeping time with the small waves, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function HarborScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#060a1c" : "#6f9ac0"} transparent opacity={0.9} />
      </mesh>
      {/* Boats */}
      {[-2.4, 0, 2.4].map((x, i) => (
        <mesh key={i} position={[x, -1.4, -2 - i * 0.4]}>
          <boxGeometry args={[1.2, 0.25, 0.5]} />
          <meshBasicMaterial color={dark ? "#0a0e1e" : "#8aa8d0"} />
        </mesh>
      ))}
      <GlowSprite position={[2.6, 2.2, -6]} scale={2.2} color={dark ? "#fff4dc" : "#ffffff"} opacity={0.7} />
      <GlowPoints count={60} color={dark ? "#ffd98a" : "#ffffff"} size={0.06} minY={-1.4} maxY={0.5} minZ={-5} maxZ={-2} drift={0.05} seed={2501} reducedMotion={reducedMotion} />
    </group>
  );
}
