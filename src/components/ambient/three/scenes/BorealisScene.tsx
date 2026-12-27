/**
 * Borealis — Green and violet light dancing over snow, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints, Silhouette } from "../helpers";

export default function BorealisScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0a0a18" : "#c0e0ff"} y={-2.2} amplitude={0.4} frequency={0.5} width={24} height={6} positionZ={-3} opacity={1} />
      <GlowSprite position={[-1.6, 2.0, -6]} scale={4.0} color={dark ? "#5fff9a" : "#2faa6a"} opacity={0.6} />
      <GlowSprite position={[1.4, 2.4, -6]} scale={3.4} color={dark ? "#b08aff" : "#4a6cf7"} opacity={0.5} />
      <GlowPoints count={90} color={dark ? "#ffffff" : "#2faa6a"} size={0.04} minY={-2} maxY={2.5} minZ={-7} maxZ={-3} drift={0.04} seed={4001} reducedMotion={reducedMotion} />
    </group>
  );
}
