/**
 * Mesh — A mind of light: signals finding their way through a living network, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

export default function MeshScene() {
  const { dark, reducedMotion } = useAmbient();

  const nodes = useMemo(() => {
    const pts: [number, number, number][] = [];
    for (let i = 0; i < 38; i++) {
      const y = 1 - (2 * (i + 0.5)) / 38;
      const r = Math.sqrt(1 - y * y);
      const a = i * Math.PI * (3 - Math.sqrt(5));
      pts.push([Math.cos(a) * r * 1.6, y * 1.6, Math.sin(a) * r * 1.6]);
    }
    return pts;
  }, []);

  const lines = useMemo(() => {
    const out: [number, number, number, number, number, number][] = [];
    for (let i = 0; i < nodes.length; i++) {
      for (let j = i + 1; j < nodes.length; j++) {
        const dx = nodes[i][0] - nodes[j][0];
        const dy = nodes[i][1] - nodes[j][1];
        const dz = nodes[i][2] - nodes[j][2];
        if (dx * dx + dy * dy + dz * dz < 0.55) {
          out.push([nodes[i][0], nodes[i][1], nodes[i][2], nodes[j][0], nodes[j][1], nodes[j][2]]);
        }
      }
    }
    return out;
  }, [nodes]);

  const groupRef = useRef<THREE.Group>(null);

  useFrame((state, delta) => {
    if (groupRef.current) {
      groupRef.current.rotation.y += delta * (reducedMotion ? 0.02 : 0.12);
    }
  });

  return (
    <group ref={groupRef}>
      <SkyBackdrop dark={dark} />
      {lines.map((l, i) => (
        <line key={i}>
          <bufferGeometry>
            <bufferAttribute attach="attributes-position" count={2} array={new Float32Array(l)} itemSize={3} />
          </bufferGeometry>
          <lineBasicMaterial color={dark ? "#6f86ff" : "#4a6cf7"} transparent opacity={0.35} />
        </line>
      ))}
      {nodes.map((n, i) => (
        <mesh key={i} position={n}>
          <sphereGeometry args={[0.06, 12, 12]} />
          <meshBasicMaterial color={dark ? "#9fb4ff" : "#ffffff"} />
        </mesh>
      ))}
      <GlowSprite position={[0, 0, 0]} scale={3.4} color={dark ? "#fffffe" : "#4a6cf7"} opacity={0.35} />
    </group>
  );
}
