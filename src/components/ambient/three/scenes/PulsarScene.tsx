/**
 * Pulsar — Pulsar beam, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function PulsarScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={2.0} color={dark ? "#7fd4ff" : "#4a6cf7"} opacity={0.8} />
      <GlowPoints count={120} color={dark ? "#7fd4ff" : "#ffffff"} size={0.04} minY={-2.5} maxY={2.5} minZ={-7} maxZ={-3} drift={0.03} seed={9501} reducedMotion={reducedMotion} />
    </group>
  );
}
