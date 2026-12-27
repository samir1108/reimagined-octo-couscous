/**
 * Rainbow — A soft spectrum arching across the sky, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function RainbowScene() {
  const { dark, reducedMotion } = useAmbient();

  const colors = ["#ff8fb3", "#ffb347", "#7fd8ff", "#7fe0a0", "#b08aff"];

  return (
    <group>
      <SkyBackdrop dark={dark} />
      {colors.map((c, i) => (
        <mesh key={i} position={[0, 0.6 - i * 0.05, -4]} rotation={[0, 0, 0]}>
          <torusGeometry args={[3.0 - i * 0.15, 0.06, 8, 64, Math.PI]} />
          <meshBasicMaterial color={c} transparent opacity={0.6} />
        </mesh>
      ))}
    </group>
  );
}
