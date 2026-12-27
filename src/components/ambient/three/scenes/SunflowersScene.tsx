/**
 * Sunflowers — A thousand faces turning with the light, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SunflowersScene() {
  const { dark, reducedMotion } = useAmbient();

  const flowers = useMemo(() => {
    const out: { x: number; y: number; z: number }[] = [];
    for (let i = 0; i < 14; i++) {
      out.push({ x: -4 + (i % 7) * 1.2, y: -1.4 + Math.floor(i / 7) * 0.3, z: -2 - (i % 4) * 0.4 });
    }
    return out;
  }, []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {flowers.map((f, i) => (
        <group key={i} position={[f.x, f.y, f.z]}>
          <mesh rotation={[Math.PI / 2, 0, 0]} position={[0, 0.6, 0]}>
            <cylinderGeometry args={[0.05, 0.05, 1.2, 6]} />
            <meshBasicMaterial color={dark ? "#2a4a2a" : "#3faa5a"} />
          </mesh>
          <mesh position={[0, 1.3, 0]}>
            <circleGeometry args={[0.35, 16]} />
            <meshBasicMaterial color={dark ? "#ffb04a" : "#ff8a4a"} />
          </mesh>
          <GlowSprite position={[0, 1.3, 0]} scale={1.2} color={dark ? "#ff8a4a" : "#ffd24a"} opacity={0.5} />
        </group>
      ))}
      <GlowSprite position={[2.6, 2.4, -6]} scale={2.8} color={dark ? "#ff8a4a" : "#ffffff"} opacity={0.7} />
    </group>
  );
}
