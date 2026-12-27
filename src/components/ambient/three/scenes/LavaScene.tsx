/**
 * Lava — Molten blobs folding into a slow glowing pool, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function LavaScene() {
  const { dark, reducedMotion } = useAmbient();

  const stops = dark ? ["#ff2d6a", "#ff6a45", "#ffb04a", "#fff0a8"] : ["#ff6a3a", "#ff9a4a", "#ffd27a", "#fff0a8"];

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#12020a" : "#fff1e6"} />
      </mesh>
      <GlowSprite position={[0, -1.2, -2]} scale={6.0} color={stops[1]} opacity={0.7} />
      <GlowSprite position={[1.2, -0.8, -2.4]} scale={3.4} color={stops[0]} opacity={0.6} />
      <GlowSprite position={[-1.4, -1.0, -1.8]} scale={2.8} color={stops[2]} opacity={0.55} />
      <GlowPoints
        count={120}
        color={stops[3]}
        size={0.06}
        minX={-3}
        maxX={3}
        minY={-1.2}
        maxY={1.6}
        minZ={-4}
        maxZ={-1}
        drift={0.12}
        twinkle={0.8}
        seed={801}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
