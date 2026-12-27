/**
 * Onsen — Hot water, cold air, steam going up to the moon, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function OnsenScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0e1420" : "#7a94b2"} y={-2.0} amplitude={0.4} frequency={0.5} width={24} height={6} positionZ={-3} opacity={1} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[12, 12, 1, 1]} />
        <meshBasicMaterial color={dark ? "#1d3a4a" : "#6f9ac0"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, -0.8, -2]} scale={4.0} color={dark ? "#cfe6ff" : "#ffffff"} opacity={0.4} />
      <GlowPoints count={80} color={dark ? "#cfe6ff" : "#ffffff"} size={0.05} minY={-1.4} maxY={1.6} minZ={-4} maxZ={-1} drift={0.12} seed={2401} reducedMotion={reducedMotion} />
      <GlowSprite position={[2.4, 2.4, -6]} scale={2.0} color={dark ? "#e9f1ff" : "#ffffff"} opacity={0.7} />
    </group>
  );
}
