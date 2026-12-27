/**
 * Lakshmi — Golden lotus lakes, floating lamps, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function LakshmiScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#3a2a10" : "#ffe8c0"} transparent opacity={0.85} />
      </mesh>
      <GlowSprite position={[0, 2.0, -5]} scale={3.4} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.7} />
      <GlowPoints count={80} color={dark ? "#ffd27a" : "#ffffff"} size={0.06} minY={-1.4} maxY={1.2} minZ={-5} maxZ={-1} drift={0.06} seed={5501} reducedMotion={reducedMotion} />
    </group>
  );
}
