/**
 * Embers — Warm coals, rising sparks, and the hush between crackles, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function EmbersScene() {
  const { dark, reducedMotion } = useAmbient();

  const coreColor = dark ? "#ff7a28" : "#ff9a2e";
  const coalColor = dark ? "#1a0a05" : "#fff1e6";

  const coalGeometry = useMemo(() => {
    const g = new THREE.SphereGeometry(1.6, 48, 24, 0, Math.PI * 2, 0, Math.PI / 2);
    return g;
  }, []);

  return (
    <group position={[0, -1.6, 0]}>
      <SkyBackdrop dark={dark} />
      <mesh geometry={coalGeometry} position={[0, 0, -2]} rotation={[Math.PI, 0, 0]}>
        <meshStandardMaterial color={coalColor} emissive={coreColor} emissiveIntensity={0.6} roughness={0.9} />
      </mesh>
      <GlowSprite position={[0, 0.4, -2]} scale={4.6} color={coreColor} opacity={0.55} />
      <GlowPoints
        count={220}
        color={coreColor}
        size={0.07}
        minX={-2.4}
        maxX={2.4}
        minY={0}
        maxY={4.2}
        minZ={-3.5}
        maxZ={-0.5}
        drift={0.12}
        twinkle={0.7}
        seed={13}
        reducedMotion={reducedMotion}
      />
      <GlowPoints
        count={80}
        color={dark ? "#ffe28a" : "#ffffff"}
        size={0.04}
        minX={-1.8}
        maxX={1.8}
        minY={0}
        maxY={3.6}
        minZ={-3}
        maxZ={-1}
        drift={0.18}
        twinkle={0.9}
        seed={99}
        reducedMotion={reducedMotion}
      />
    </group>
  );
}
