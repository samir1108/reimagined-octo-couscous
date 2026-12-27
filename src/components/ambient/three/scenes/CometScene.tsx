/**
 * Comet — A single bright traveller crossing a still sky, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function CometScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[2.4, 1.6, -6]} scale={1.4} color={dark ? "#ffe9c4" : "#ff8f6a"} opacity={0.9} />
      <mesh position={[2.4, 1.6, -6]} rotation={[0, 0, -0.6]}>
        <cylinderGeometry args={[0.02, 0.12, 2.4, 8]} />
        <meshBasicMaterial color={dark ? "#ffe9c4" : "#ff8f6a"} transparent opacity={0.6} />
      </mesh>
      <GlowPoints count={140} color="#ffffff" size={0.04} minY={-2} maxY={3} minZ={-8} maxZ={-3} drift={0.02} seed={2901} reducedMotion={reducedMotion} />
    </group>
  );
}
