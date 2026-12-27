/**
 * Windmills — Slow white arms counting the evening wind, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette } from "../helpers";

export default function WindmillsScene() {
  const { dark, reducedMotion } = useAmbient();

  const mills = useMemo(() => [-3, -1, 1, 3], []);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#140e1e" : "#7a94b2"} y={-2.0} amplitude={0.5} frequency={0.5} width={24} height={6} positionZ={-3} opacity={1} />
      {mills.map((x, i) => (
        <group key={i} position={[x, -1.0, -3.5 - (i % 2) * 0.6]}>
          <mesh>
            <cylinderGeometry args={[0.06, 0.1, 2.0, 6]} />
            <meshBasicMaterial color={dark ? "#1a1a1a" : "#ffffff"} />
          </mesh>
          <mesh position={[0, 1.0, 0]} rotation={[0, i * 0.4, 0]}>
            <planeGeometry args={[1.4, 0.12]} />
            <meshBasicMaterial color={dark ? "#ffffff" : "#ffffff"} side={THREE.DoubleSide} />
          </mesh>
        </group>
      ))}
      <GlowSprite position={[2.6, 2.2, -6]} scale={2.6} color={dark ? "#ffb070" : "#ffffff"} opacity={0.7} />
    </group>
  );
}
