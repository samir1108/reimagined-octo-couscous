/**
 * Mandala — Sacred circular pattern, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function MandalaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 0, -4]}>
        <ringGeometry args={[0.5, 2.0, 32]} />
        <meshBasicMaterial color={dark ? "#9fb4ff" : "#4a6cf7"} transparent opacity={0.5} />
      </mesh>
      <mesh position={[0, 0, -4]}>
        <ringGeometry args={[0.1, 0.4, 32]} />
        <meshBasicMaterial color={dark ? "#ffffff" : "#ffffff"} transparent opacity={0.7} />
      </mesh>
      <GlowSprite position={[0, 0, -4]} scale={4.6} color={dark ? "#9fb4ff" : "#4a6cf7"} opacity={0.4} />
    </group>
  );
}
