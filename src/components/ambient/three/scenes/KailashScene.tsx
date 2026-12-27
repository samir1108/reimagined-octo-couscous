/**
 * Kailash — Snow-covered Himalayan peaks, cosmic sky, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function KailashScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#1a2a44" : "#dce8ff"} y={-1.8} amplitude={1.2} frequency={0.4} width={26} height={8} positionZ={-4} opacity={0.9} />
      <Silhouette color={dark ? "#0a1024" : "#b0c8e0"} y={-2.3} amplitude={1.0} frequency={0.6} width={22} height={7} positionZ={-2} opacity={1} />
      <GlowSprite position={[0, 2.6, -6]} scale={2.6} color={dark ? "#cfe8ff" : "#6a9cff"} opacity={0.7} />
      <GlowPoints count={90} color="#ffffff" size={0.04} minY={-2} maxY={2.5} minZ={-7} maxZ={-3} drift={0.03} seed={4801} reducedMotion={reducedMotion} />
    </group>
  );
}
