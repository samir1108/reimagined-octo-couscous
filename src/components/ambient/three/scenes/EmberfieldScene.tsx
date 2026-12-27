/**
 * Emberfield — Glowing seeds drifting over dark grass, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function EmberfieldScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#120a18" : "#ffe0cc"} />
      </mesh>
      <GlowPoints count={160} color={dark ? "#ffb057" : "#e8501a"} size={0.07} minY={-1.4} maxY={2.4} minZ={-5} maxZ={-0.5} drift={0.1} twinkle={0.8} seed={3101} reducedMotion={reducedMotion} />
    </group>
  );
}
