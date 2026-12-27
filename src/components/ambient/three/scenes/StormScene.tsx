/**
 * Storm — Rain, wind and long thunder over dark hills, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, Silhouette, GlowPoints } from "../helpers";

export default function StormScene() {
  const { dark, reducedMotion } = useAmbient();

  const hillColor = dark ? "#02030a" : "#4f6a96";

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={hillColor} y={-2.0} amplitude={0.6} frequency={0.7} width={24} height={5} positionZ={-3} opacity={1} />
      <Silhouette color={dark ? "#04060c" : "#3a4a6a"} y={-2.5} amplitude={0.8} frequency={1.0} width={28} height={6} positionZ={-5} opacity={0.9} />
      <GlowPoints
        count={260}
        color={dark ? "#a9c2ff" : "#ffffff"}
        size={0.03}
        minX={-4}
        maxX={4}
        minY={-3}
        maxY={3}
        minZ={-2}
        maxZ={1}
        drift={0.35}
        twinkle={0.3}
        seed={501}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={40}
        color={dark ? "#eaf1ff" : "#ffffff"}
        size={0.08}
        minX={-3}
        maxX={3}
        minY={-1}
        maxY={2}
        minZ={-7}
        maxZ={-4}
        drift={0.02}
        twinkle={0.7}
        seed={502}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
