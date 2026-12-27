/**
 * Sakura — Petals falling from a moonlit branch, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SakuraScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Moonlit branch silhouette */}
      <mesh position={[-2.6, 1.6, -3]} rotation={[0, 0, 0.4]}>
        <cylinderGeometry args={[0.06, 0.12, 4.2, 8]} />
        <meshBasicMaterial color={dark ? "#140a16" : "#5a4a6a"} />
      </mesh>
      <GlowSprite position={[-0.6, 2.4, -4]} scale={2.6} color={dark ? "#ffe9f2" : "#fffbe8"} opacity={0.6} />
      {/* Falling petals */}
      <GlowPoints
        count={180}
        color={dark ? "#ffc2d9" : "#ff9ccb"}
        size={0.07}
        minX={-4}
        maxX={4}
        minY={-3}
        maxY={3}
        minZ={-6}
        maxZ={-1}
        drift={0.1}
        twinkle={0.6}
        seed={57}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={60}
        color={dark ? "#ffa6c6" : "#ffffff"}
        size={0.04}
        minX={-3}
        maxX={3}
        minY={-2}
        maxY={2.5}
        minZ={-5}
        maxZ={-1.5}
        drift={0.14}
        twinkle={0.8}
        seed={77}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
