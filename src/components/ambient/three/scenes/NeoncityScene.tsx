/**
 * Neoncity — Rain-slick streets and glowing signs at midnight, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function NeoncityScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#05060f" : "#1a1a2e"} />
      </mesh>
      <GlowPoints count={80} color={dark ? "#ff4fd8" : "#ff7fe8"} size={0.12} minY={-1.5} maxY={0} minZ={-4} maxZ={-1} drift={0.02} twinkle={0.7} seed={3701} reducedMotion={reducedMotion} />
      <GlowPoints count={60} color={dark ? "#4fd8ff" : "#4fd8ff"} size={0.1} minY={-1.5} maxY={0} minZ={-4} maxZ={-1} drift={0.02} twinkle={0.6} seed={3702} reducedMotion={reducedMotion} />
      <GlowPoints count={120} color={dark ? "#b04fff" : "#ffffff"} size={0.04} minY={-1.4} maxY={1.6} minZ={-5} maxZ={-2} drift={0.06} seed={3703} reducedMotion={reducedMotion} />
    </group>
  );
}
