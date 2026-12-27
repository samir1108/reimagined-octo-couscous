/**
 * Ramayodhya — Ancient golden city, Sarayu river, temples, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints, Silhouette } from "../helpers";

export default function RamayodhyaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#1a1208" : "#ffe8c0"} y={-2.0} amplitude={0.5} frequency={0.5} width={24} height={6} positionZ={-3} opacity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#3a2a10" : "#ffe8c0"} transparent opacity={0.8} />
      </mesh>
      <GlowSprite position={[0, 2.0, -5]} scale={3.0} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.7} />
      <GlowPoints count={80} color={dark ? "#ffd27a" : "#ffffff"} size={0.05} minY={-1.5} maxY={2} minZ={-6} maxZ={-2} drift={0.04} seed={5201} reducedMotion={reducedMotion} />
    </group>
  );
}
