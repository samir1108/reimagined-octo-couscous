/**
 * Train — Train at night, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function TrainScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, -1.4, -3]}>
        <boxGeometry args={[4.0, 0.4, 0.6]} />
        <meshBasicMaterial color={dark ? "#0a0a14" : "#3a3a5a"} />
      </mesh>
      <GlowPoints count={60} color={dark ? "#ffd98a" : "#ffffff"} size={0.07} minY={-1.3} maxY={-0.9} minZ={-3.5} maxZ={-2.5} drift={0.02} seed={9901} reducedMotion={reducedMotion} />
      <GlowSprite position={[2.4, 2.2, -6]} scale={2.0} color={dark ? "#ffe9c4" : "#ffffff"} opacity={0.6} />
    </group>
  );
}
