/**
 * Snow — Soft flakes, muffled hills, and a faraway chime, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function SnowScene() {
  const { dark, reducedMotion } = useAmbient();

  const hillColor = dark ? "#16233a" : "#e8f0f8";

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={hillColor} y={-2.2} amplitude={0.5} frequency={0.6} width={22} height={5} positionZ={-3} opacity={1} />
      <Silhouette color={dark ? "#0e1a2c" : "#c8d8ec"} y={-2.6} amplitude={0.7} frequency={0.9} width={26} height={6} positionZ={-5} opacity={0.85} />
      <GlowSprite position={[2.4, 2.6, -7]} scale={2.2} color={dark ? "#e9f1ff" : "#fffbe8"} opacity={0.7} />
      <GlowPoints
        count={260}
        color="#ffffff"
        size={0.06}
        minX={-4}
        maxX={4}
        minY={-3}
        maxY={3.5}
        minZ={-7}
        maxZ={-0.5}
        drift={0.12}
        twinkle={0.4}
        seed={88}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
