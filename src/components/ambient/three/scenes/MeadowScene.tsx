/**
 * Meadow — Sunlit field with drifting butterflies, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function MeadowScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#1a2410" : "#d8f0c8"} />
      </mesh>
      <GlowSprite position={[2.4, 2.4, -6]} scale={2.6} color={dark ? "#ffe9b0" : "#ffffff"} opacity={0.7} />
      <GlowPoints count={90} color={dark ? "#ffd98a" : "#ffffff"} size={0.05} minY={-1.4} maxY={2.0} minZ={-5} maxZ={-1} drift={0.1} twinkle={0.7} seed={9201} reducedMotion={reducedMotion} />
    </group>
  );
}
