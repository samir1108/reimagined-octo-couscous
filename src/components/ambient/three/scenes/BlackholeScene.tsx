/**
 * Blackhole — Event horizon, light bending, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function BlackholeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 0, -4]}>
        <circleGeometry args={[0.9, 32]} />
        <meshBasicMaterial color="#000000" />
      </mesh>
      <GlowSprite position={[0, 0, -4]} scale={3.4} color={dark ? "#ff6a3a" : "#ff6a3a"} opacity={0.6} />
      <GlowPoints count={120} color={dark ? "#ffd9b0" : "#ffffff"} size={0.04} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-3} drift={0.03} seed={6701} reducedMotion={reducedMotion} />
    </group>
  );
}
