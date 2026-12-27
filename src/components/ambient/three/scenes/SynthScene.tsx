/**
 * Synth — A retro sun setting over an infinite neon grid, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function SynthScene() {
  const { dark, reducedMotion } = useAmbient();
  const gridRef = useRef<THREE.Group>(null);

  const sunColor = dark ? "#ffe14a" : "#ff8f6a";
  const gridColor = dark ? "#ff4fd8" : "#ff7fe8";

  const gridGeometry = useMemo(() => {
    const g = new THREE.PlaneGeometry(40, 40, 40, 40);
    return g;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (gridRef.current) {
      gridRef.current.position.z = (t * 0.6) % 1;
    }
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Sun */}
      <GlowSprite position={[0, 1.2, -8]} scale={6.5} color={sunColor} opacity={0.9} />
      <mesh position={[0, 1.2, -8]}>
        <circleGeometry args={[1.6, 48]} />
        <meshBasicMaterial color={sunColor} transparent opacity={0.85} />
      </mesh>
      {/* Grid plane */}
      <group ref={gridRef} rotation={[-Math.PI / 2.3, 0, 0]} position={[0, -1.6, 0]}>
        <mesh geometry={gridGeometry}>
          <meshBasicMaterial color={gridColor} wireframe transparent opacity={0.55} />
        </mesh>
      </group>
      <GlowPoints count={140} color={dark ? "#ffffff" : "#4a6cf7"} size={0.05} minY={0.5} maxY={4} minZ={-9} maxZ={-3} drift={0.03} seed={21} reducedMotion={reducedMotion} />
    </group>
  );
}
