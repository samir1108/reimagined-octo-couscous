/**
 * Manipura — Solar plexus chakra, radiant yellow energy, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function ManipuraScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#ffe28a" : "#ffe28a"} opacity={0.7} />
      <GlowPoints count={100} color={dark ? "#ffe28a" : "#ffffff"} size={0.05} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.06} seed={6001} reducedMotion={reducedMotion} />
    </group>
  );
}
