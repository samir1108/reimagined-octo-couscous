/**
 * Colorocean — Color ocean, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function ColoroceanScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[24, 24, 1, 1]} />
        <meshBasicMaterial color={dark ? "#042030" : "#bfeeff"} transparent opacity={0.9} />
      </mesh>
      <GlowPoints count={140} color={dark ? "#4ff0ff" : "#0fa8cc"} size={0.06} minY={-1.5} maxY={0.5} minZ={-5} maxZ={-1} drift={0.08} twinkle={0.7} seed={8301} reducedMotion={reducedMotion} />
    </group>
  );
}
