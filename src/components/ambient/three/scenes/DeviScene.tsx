/**
 * Devi — Divine feminine, radiant shakti, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function DeviScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0.6, -4]} scale={4.0} color={dark ? "#ff7ad9" : "#ff5f8a"} opacity={0.7} />
      <GlowPoints count={120} color={dark ? "#ff7ad9" : "#ffffff"} size={0.05} minY={-2} maxY={2.5} minZ={-6} maxZ={-2} drift={0.06} twinkle={0.7} seed={5701} reducedMotion={reducedMotion} />
    </group>
  );
}
