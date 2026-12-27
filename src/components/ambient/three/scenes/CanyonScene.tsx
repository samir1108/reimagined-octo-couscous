/**
 * Canyon — The galaxy leaning over old red stone, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function CanyonScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Canyon walls */}
      <mesh position={[-3.2, -0.6, -3]} rotation={[0, 0.4, 0]}>
        <boxGeometry args={[1.2, 4.0, 1.0]} />
        <meshBasicMaterial color={dark ? "#120e1c" : "#8a6a5a"} />
      </mesh>
      <mesh position={[3.2, -0.6, -3]} rotation={[0, -0.4, 0]}>
        <boxGeometry args={[1.2, 4.0, 1.0]} />
        <meshBasicMaterial color={dark ? "#080610" : "#6a4a3a"} />
      </mesh>
      <GlowSprite position={[0, 2.6, -7]} scale={3.0} color={dark ? "#6f7fc8" : "#ffffff"} opacity={0.6} />
      <GlowPoints count={140} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-1} maxY={3} minZ={-7} maxZ={-2} drift={0.02} seed={2201} reducedMotion={reducedMotion} />
    </group>
  );
}
