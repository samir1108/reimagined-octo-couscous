/**
 * Mist — Layers of mountain dissolving into morning air, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, Silhouette, GlowSprite } from "../helpers";

export default function MistScene() {
  const { dark, reducedMotion } = useAmbient();

  const farColor = dark ? "#2a3a6e" : "#8aa8d0";
  const nearColor = dark ? "#060a16" : "#4f6a96";

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={farColor} y={-1.4} amplitude={0.9} frequency={0.4} width={30} height={8} positionZ={-7} opacity={0.55} />
      <Silhouette color={dark ? "#1c2a52" : "#6a8ab8"} y={-1.8} amplitude={1.0} frequency={0.55} width={26} height={7} positionZ={-5} opacity={0.7} />
      <Silhouette color={nearColor} y={-2.2} amplitude={1.2} frequency={0.7} width={22} height={6} positionZ={-3} opacity={0.9} />
      <GlowSprite position={[1.8, 2.0, -6]} scale={2.4} color={dark ? "#dfe8ff" : "#ffffff"} opacity={0.6} />
    </group>
  );
}
