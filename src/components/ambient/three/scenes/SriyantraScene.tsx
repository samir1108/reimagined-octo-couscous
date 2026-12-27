/**
 * Sriyantra — Sacred geometry, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function SriyantraScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 0, -4]}>
        <circleGeometry args={[2.0, 6]} />
        <meshBasicMaterial color={dark ? "#ffd27a" : "#e8a020"} transparent opacity={0.4} wireframe />
      </mesh>
      <mesh position={[0, 0, -4]}>
        <circleGeometry args={[1.4, 6]} />
        <meshBasicMaterial color={dark ? "#a66bff" : "#4a6cf7"} transparent opacity={0.4} wireframe />
      </mesh>
      <GlowSprite position={[0, 0, -4]} scale={4.6} color={dark ? "#ffd27a" : "#e8a020"} opacity={0.4} />
    </group>
  );
}
