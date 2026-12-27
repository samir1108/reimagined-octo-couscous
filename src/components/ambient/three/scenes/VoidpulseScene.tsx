/**
 * Voidpulse — A slow heartbeat in the deep dark, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function VoidpulseScene() {
  const { dark, reducedMotion } = useAmbient();
  const pulseRef = useRef<THREE.Group>(null);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    if (pulseRef.current) {
      const s = 1 + Math.sin(t * 1.4) * 0.18;
      pulseRef.current.scale.setScalar(s);
    }
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <group ref={pulseRef}>
        <GlowSprite position={[0, 0, -4]} scale={3.0} color={dark ? "#8a6fff" : "#5a3fff"} opacity={0.7} />
      </group>
      <GlowSprite position={[0, 0, -4]} scale={1.2} color={dark ? "#ffffff" : "#8a6fff"} opacity={0.5} />
    </group>
  );
}
