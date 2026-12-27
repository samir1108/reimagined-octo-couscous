/**
 * Zen — A moonlit pond. Tap the surface to play it, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function ZenScene() {
  const { dark, reducedMotion } = useAmbient();

  const waterMaterial = useMemo(() => {
    const m = new THREE.MeshBasicMaterial({ color: dark ? "#0b2330" : "#6f9ac0", transparent: true, opacity: 0.85 });
    return m;
  }, [dark]);

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.6, -2]} material={waterMaterial}>
        <planeGeometry args={[24, 24, 1, 1]} />
      </mesh>
      <GlowSprite position={[2.6, 2.4, -6]} scale={2.0} color={dark ? "#eaf6ff" : "#fffbe8"} opacity={0.7} />
      <GlowPoints count={80} color={dark ? "#a8e6ff" : "#ffffff"} size={0.04} minY={-1.5} maxY={0.5} minZ={-5} maxZ={-1} drift={0.06} seed={701} reducedMotion={reducedMotion} />
      <GlowPoints count={40} color={dark ? "#ffb7d0" : "#ff9ccb"} size={0.05} minY={-1.4} maxY={0} minZ={-4} maxZ={-1.5} drift={0.1} seed={702} reducedMotion={reducedMotion} />
    </group>
  );
}
