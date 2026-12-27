/**
 * Meteors — Brief bright lines over sleeping hills, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, Silhouette, GlowPoints } from "../helpers";

export default function MeteorsScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#04060e" : "#7a94b2"} y={-2.2} amplitude={0.5} frequency={0.6} width={24} height={6} positionZ={-3} opacity={1} />
      <GlowPoints count={180} color="#ffffff" size={0.04} minY={-1} maxY={3} minZ={-8} maxZ={-3} drift={0.02} seed={1201} reducedMotion={reducedMotion} />
      <GlowPoints
        count={24}
        color={dark ? "#cfe0ff" : "#ffffff"}
        size={0.09}
        minX={-4}
        maxX={4}
        minY={-1}
        maxY={3}
        minZ={-6}
        maxZ={-3}
        drift={0.25}
        twinkle={0.8}
        seed={1202}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
