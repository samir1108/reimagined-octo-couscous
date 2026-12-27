/**
 * City — A skyline that never sleeps, humming in lo-fi, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function CityScene() {
  const { dark, reducedMotion } = useAmbient();

  const buildings = useMemo(() => {
    const out: { x: number; h: number; w: number }[] = [];
    for (let i = 0; i < 14; i++) {
      out.push({ x: -6 + i * 0.9 + (i % 3) * 0.15, h: 1.2 + (i % 5) * 0.6 + (i % 2) * 0.3, w: 0.5 + (i % 3) * 0.15 });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {buildings.map((b, i) => (
        <mesh key={i} position={[b.x, b.h / 2 - 1.6, -4 - (i % 4) * 0.3]}>
          <boxGeometry args={[b.w, b.h, 0.6]} />
          <meshBasicMaterial color={dark ? "#0a0a20" : "#181638"} />
        </mesh>
      ))}
      {/* Windows */}
      <GlowPoints
        count={120}
        color={dark ? "#ffd98a" : "#ffd98a"}
        size={0.045}
        minX={-6}
        maxX={6}
        minY={-1.4}
        maxY={1.6}
        minZ={-4.5}
        maxZ={-3.5}
        drift={0.01}
        twinkle={0.7}
        seed={901}
        reducedMotion={reducedMotion}
      />
      {/* Neon signs */}
      <GlowPoints
        count={40}
        color={dark ? "#ff4fa0" : "#4fd8ff"}
        size={0.09}
        minX={-5}
        maxX={5}
        minY={-0.5}
        maxY={1.8}
        minZ={-4.2}
        maxZ={-3.6}
        drift={0.02}
        twinkle={0.8}
        seed={902}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
