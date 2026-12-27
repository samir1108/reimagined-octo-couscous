/**
 * Moonlake — A silver moon resting on still water, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function MoonlakeScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#081226" : "#c8dcff"} transparent opacity={0.9} />
      </mesh>
      <GlowSprite position={[0, 2.2, -6]} scale={2.4} color={dark ? "#e8f0ff" : "#6a8cff"} opacity={0.7} />
      <GlowPoints count={90} color={dark ? "#e8f0ff" : "#ffffff"} size={0.04} minY={-1.4} maxY={0.2} minZ={-5} maxZ={-1} drift={0.04} seed={3501} reducedMotion={reducedMotion} />
    </group>
  );
}
