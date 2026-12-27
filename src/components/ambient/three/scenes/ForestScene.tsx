/**
 * Forest — Pines, mist and a thousand small lanterns, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function ForestScene() {
  const { dark, reducedMotion } = useAmbient();

  const pineColor = dark ? "#0a1d1d" : "#7a94b2";
  const groundColor = dark ? "#040d0d" : "#d8e8d8";

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={groundColor} y={-2.4} amplitude={0.3} frequency={0.5} width={24} height={4} positionZ={-2} opacity={1} />
      {/* Pines */}
      {[-3.2, -1.6, 0, 1.6, 3.2].map((x, i) => (
        <mesh key={i} position={[x, -1.2 + i * 0.1, -3 - i * 0.4]} rotation={[0, 0, 0]}>
          <coneGeometry args={[0.7 + i * 0.1, 2.6 + i * 0.3, 8]} />
          <meshBasicMaterial color={pineColor} />
        </mesh>
      ))}
      <GlowPoints
        count={140}
        color={dark ? "#c8ff7a" : "#7fe0a0"}
        size={0.07}
        minX={-4}
        maxX={4}
        minY={-1}
        maxY={3}
        minZ={-6}
        maxZ={-1}
        drift={0.08}
        twinkle={0.8}
        seed={201}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={60}
        color={dark ? "#ffffff" : "#ffd98a"}
        size={0.04}
        minX={-3}
        maxX={3}
        minY={-2}
        maxY={2}
        minZ={-5}
        maxZ={-1.5}
        drift={0.1}
        twinkle={0.9}
        seed={303}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
