/**
 * Abyss — Jellyfish drifting through the deep blue dark, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function AbyssScene() {
  const { dark, reducedMotion } = useAmbient();

  const bellGeometry = useMemo(() => new THREE.SphereGeometry(0.5, 24, 16, 0, Math.PI * 2, 0, Math.PI / 2), []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Jellyfish 1 */}
      <group position={[-1.4, 0.6, -3]}>
        <mesh geometry={bellGeometry} scale={[1, 0.7, 1]}>
          <meshBasicMaterial color={dark ? "#5ff0ff" : "#7fe0a0"} transparent opacity={0.55} />
        </mesh>
        <GlowSprite position={[0, 0, 0]} scale={2.2} color={dark ? "#5ff0ff" : "#7fe0a0"} opacity={0.6} />
      </group>
      {/* Jellyfish 2 */}
      <group position={[1.6, -0.4, -4.5]}>
        <mesh geometry={bellGeometry} scale={[0.8, 0.6, 0.8]}>
          <meshBasicMaterial color={dark ? "#b58bff" : "#b08aff"} transparent opacity={0.5} />
        </mesh>
        <GlowSprite position={[0, 0, 0]} scale={1.8} color={dark ? "#b58bff" : "#b08aff"} opacity={0.55} />
      </group>
      {/* Jellyfish 3 */}
      <group position={[0.2, 1.4, -6]}>
        <mesh geometry={bellGeometry} scale={[0.6, 0.5, 0.6]}>
          <meshBasicMaterial color={dark ? "#ff7ad9" : "#ff8fd6"} transparent opacity={0.5} />
        </mesh>
        <GlowSprite position={[0, 0, 0]} scale={1.5} color={dark ? "#ff7ad9" : "#ff8fd6"} opacity={0.5} />
      </group>
      <GlowPoints count={160} color={dark ? "#5ab8ff" : "#6aa0ff"} size={0.035} minY={-3} maxY={3} minZ={-7} maxZ={-1} drift={0.04} seed={41} reducedMotion={reducedMotion} />
    </group>
  );
}
