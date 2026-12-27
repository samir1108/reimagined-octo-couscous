/**
 * Dunes — Wind-carved sand under a low desert sun, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function DunesScene() {
  const { dark, reducedMotion } = useAmbient();

  const sandColor = dark ? "#5a3350" : "#d8b860";
  const sunColor = dark ? "#ffb070" : "#fffbe8";

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={sandColor} y={-2.0} amplitude={0.9} frequency={0.4} width={26} height={6} positionZ={-2} opacity={1} />
      <Silhouette color={dark ? "#472944" : "#c8a050"} y={-2.6} amplitude={1.1} frequency={0.55} width={30} height={7} positionZ={-4} opacity={0.9} />
      <GlowSprite position={[-2.4, 1.6, -7]} scale={3.2} color={sunColor} opacity={0.8} />
      <GlowPoints
        count={120}
        color={dark ? "#ff7a4a" : "#ffffff"}
        size={0.04}
        minX={-4}
        maxX={4}
        minY={-2}
        maxY={1}
        minZ={-6}
        maxZ={-1}
        drift={0.2}
        twinkle={0.5}
        seed={601}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
