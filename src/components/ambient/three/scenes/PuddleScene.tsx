/**
 * Puddle — The whole street, upside down in an inch of rain, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function PuddleScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#0a0a12" : "#1a1a2e"} />
      </mesh>
      <GlowPoints
        count={60}
        color={dark ? "#ff4fa0" : "#ff7fe8"}
        size={0.12}
        minX={-4}
        maxX={4}
        minY={-1.5}
        maxY={0}
        minZ={-4}
        maxZ={-1}
        drift={0.02}
        twinkle={0.7}
        seed={2601}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={40}
        color={dark ? "#4fd8ff" : "#4fd8ff"}
        size={0.1}
        minX={-4}
        maxX={4}
        minY={-1.5}
        maxY={0}
        minZ={-4}
        maxZ={-1}
        drift={0.02}
        twinkle={0.6}
        seed={2602}
        reducedMotion={reducedMotion}
      />
      <GlowPoints count={80} color={dark ? "#cfe3ff" : "#ffffff"} size={0.03} minY={-1.4} maxY={-0.6} minZ={-4} maxZ={-1} drift={0.05} seed={2603} reducedMotion={reducedMotion} />
    </group>
  );
}
