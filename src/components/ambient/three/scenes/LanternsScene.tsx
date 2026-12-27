/**
 * Lanterns — Floating lanterns on a quiet river, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function LanternsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#0a1420" : "#cfe0ff"} transparent opacity={0.85} />
      </mesh>
      <GlowPoints count={80} color={dark ? "#ffd98a" : "#ff9a4a"} size={0.09} minY={-1.4} maxY={0.4} minZ={-5} maxZ={-1} drift={0.06} twinkle={0.7} seed={9001} reducedMotion={reducedMotion} />
      <GlowSprite position={[2.4, 2.2, -6]} scale={2.0} color={dark ? "#ffe9c4" : "#ffffff"} opacity={0.6} />
    </group>
  );
}
