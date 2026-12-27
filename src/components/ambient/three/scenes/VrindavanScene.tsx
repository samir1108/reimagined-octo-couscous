/**
 * Vrindavan — Yamuna river, kadamba trees, moonlight, peacocks, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints, Silhouette } from "../helpers";

export default function VrindavanScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0a1420" : "#d0f5e0"} y={-2.0} amplitude={0.4} frequency={0.5} width={24} height={6} positionZ={-3} opacity={0.9} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#142a1a" : "#a8ffb0"} transparent opacity={0.85} />
      </mesh>
      <GlowSprite position={[2.0, 2.2, -5]} scale={2.2} color={dark ? "#e9f3ff" : "#ffffff"} opacity={0.6} />
      <GlowPoints count={80} color={dark ? "#a8ffb0" : "#ffffff"} size={0.05} minY={-1.4} maxY={1.6} minZ={-5} maxZ={-1} drift={0.06} seed={4701} reducedMotion={reducedMotion} />
    </group>
  );
}
