/**
 * Garden — Raked sand and stones. Click to place a stone, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowPoints } from "../helpers";

export default function GardenScene() {
  const { dark, reducedMotion } = useAmbient();

  const stones = useMemo(() => {
    const out: [number, number, number][] = [];
    for (let i = 0; i < 7; i++) {
      out.push([(Math.random() - 0.5) * 5, -1.5 + Math.random() * 0.2, -2 - Math.random() * 3]);
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#1a1610" : "#eaffea"} />
      </mesh>
      {stones.map((s, i) => (
        <mesh key={i} position={s}>
          <sphereGeometry args={[0.25 + (i % 3) * 0.1, 12, 12]} />
          <meshBasicMaterial color={dark ? "#0d0b08" : "#3a3226"} />
        </mesh>
      ))}
      <GlowPoints count={40} color={dark ? "#2a3a22" : "#3faa5a"} size={0.04} minY={-1.4} maxY={-0.8} minZ={-5} maxZ={-1} drift={0.02} seed={1301} reducedMotion={reducedMotion} />
    </group>
  );
}
