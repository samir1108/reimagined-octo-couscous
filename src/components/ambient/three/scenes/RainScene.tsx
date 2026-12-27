/**
 * Rain — A blurred city, a window, and a storm that never hurries, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function RainScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Distant city bokeh */}
      <GlowPoints
        count={80}
        color={dark ? "#ffb347" : "#ff6b8a"}
        size={0.12}
        minX={-4}
        maxX={4}
        minY={-1}
        maxY={2.5}
        minZ={-9}
        maxZ={-5}
        drift={0.02}
        twinkle={0.6}
        seed={401}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={60}
        color={dark ? "#6bb8ff" : "#9a7bff"}
        size={0.1}
        minX={-4}
        maxX={4}
        minY={-1}
        maxY={2.5}
        minZ={-9}
        maxZ={-5}
        drift={0.02}
        twinkle={0.5}
        seed={402}
        reducedMotion={reducedMotion}
      />
      {/* Rain streaks */}
      <GlowPoints
        count={220}
        color={dark ? "#a9c2ff" : "#ffffff"}
        size={0.025}
        minX={-4}
        maxX={4}
        minY={-3}
        maxY={3}
        minZ={-2}
        maxZ={1}
        drift={0.3}
        twinkle={0.3}
        seed={403}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
