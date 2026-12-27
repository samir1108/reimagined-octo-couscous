/**
 * Teahouse — Rain on the window, steam off the cup, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

export default function TeahouseScene() {
  const { dark, reducedMotion } = useAmbient();

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {/* Window */}
      <mesh position={[0, 0.2, -3]}>
        <planeGeometry args={[3.0, 2.4]} />
        <meshBasicMaterial color={dark ? "#0e1420" : "#cfe0ff"} transparent opacity={0.6} />
      </mesh>
      {/* Cup */}
      <mesh position={[1.6, -1.2, -2]}>
        <cylinderGeometry args={[0.25, 0.2, 0.4, 12]} />
        <meshBasicMaterial color={dark ? "#e8e0d0" : "#ffffff"} />
      </mesh>
      <GlowSprite position={[1.6, -0.7, -2]} scale={1.0} color={dark ? "#cfe6ff" : "#ffffff"} opacity={0.5} />
      <GlowPoints count={80} color={dark ? "#ffb347" : "#ff6b8a"} size={0.04} minY={-1.5} maxY={2} minZ={-5} maxZ={-2} drift={0.03} seed={2701} reducedMotion={reducedMotion} />
    </group>
  );
}
