/**
 * Vinyl — A record turning under a warm lamp, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function VinylScene() {
  const { dark, reducedMotion } = useAmbient();
  const discRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (discRef.current) {
      discRef.current.rotation.y += delta * (reducedMotion ? 0.2 : 1.2);
    }
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]}>
        <planeGeometry args={[20, 20, 1, 1]} />
        <meshBasicMaterial color={dark ? "#2a1a10" : "#d8c8a0"} />
      </mesh>
      <group ref={discRef} position={[0, -0.6, -2]}>
        <mesh rotation={[-Math.PI / 2, 0, 0]}>
          <circleGeometry args={[1.6, 48]} />
          <meshBasicMaterial color={dark ? "#0a0a0c" : "#1a1a1c"} />
        </mesh>
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.01, 0]}>
          <circleGeometry args={[0.5, 32]} />
          <meshBasicMaterial color={dark ? "#e8503a" : "#e8503a"} />
        </mesh>
      </group>
      <GlowSprite position={[2.2, 2.0, -3]} scale={2.4} color={dark ? "#ffb070" : "#ffffff"} opacity={0.7} />
    </group>
  );
}
