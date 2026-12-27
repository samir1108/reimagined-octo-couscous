/**
 * Lighthouse — One patient beam turning over a cold sea, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, Silhouette, GlowPoints } from "../helpers";

export default function LighthouseScene() {
  const { dark, reducedMotion } = useAmbient();
  const beamRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (beamRef.current) beamRef.current.rotation.y += delta * (reducedMotion ? 0.3 : 1.2);
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <Silhouette color={dark ? "#071628" : "#7a94b2"} y={-2.2} amplitude={0.4} frequency={0.5} width={24} height={6} positionZ={-3} opacity={1} />
      {/* Lighthouse tower */}
      <mesh position={[0, -0.4, -3]}>
        <cylinderGeometry args={[0.25, 0.35, 2.6, 8]} />
        <meshBasicMaterial color={dark ? "#1a1a1a" : "#ffffff"} />
      </mesh>
      <GlowSprite position={[0, 1.0, -3]} scale={0.9} color={dark ? "#ffe9b0" : "#ffffff"} opacity={0.9} />
      {/* Beam */}
      <group ref={beamRef} position={[0, 1.0, -3]}>
        <mesh rotation={[0, 0, 0]}>
          <coneGeometry args={[3.5, 0.1, 16, 1, true]} />
          <meshBasicMaterial color={dark ? "#ffe9b0" : "#ffffff"} transparent opacity={0.12} side={THREE.DoubleSide} />
        </mesh>
      </group>
      <GlowPoints count={80} color={dark ? "#ffffff" : "#4a6cf7"} size={0.04} minY={-2} maxY={2} minZ={-6} maxZ={-2} drift={0.03} seed={2101} reducedMotion={reducedMotion} />
    </group>
  );
}
