/**
 * Cloudsea — Above the weather, where peaks become islands, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, Silhouette, GlowSprite, GlowPoints } from "../helpers";

export default function CloudseaScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#0a0a18" : "#7a94b2"} y={-1.2} amplitude={1.2} frequency={0.5} width={20} height={5} positionZ={-4} opacity={0.9} />
      {/* Cloud layers */}
      <GlowSprite position={[-1.6, 0.4, -5]} scale={4.0} color={dark ? "#2a2a5a" : "#ffffff"} opacity={0.5} />
      <GlowSprite position={[1.4, 0.8, -6]} scale={5.0} color={dark ? "#3a3a7a" : "#ffffff"} opacity={0.45} />
      <GlowSprite position={[0, 1.6, -7]} scale={6.0} color={dark ? "#4a4a9a" : "#ffffff"} opacity={0.4} />
      <GlowSprite position={[2.6, 2.4, -7]} scale={2.4} color={dark ? "#ffb070" : "#ffffff"} opacity={0.7} />
      <GlowPoints count={80} color="#ffffff" size={0.04} minY={0} maxY={3} minZ={-7} maxZ={-3} drift={0.03} seed={1801} reducedMotion={reducedMotion} />
    </group>
  );
}
