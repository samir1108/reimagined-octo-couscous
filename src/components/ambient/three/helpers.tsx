/**
 * Shared 3D primitives for the ambient worlds.
 *
 * Deliberately small: a soft radial sprite, a drifting glow-point field and a
 * shared shader-chrome for additive sprites. Every scene builds on these so the
 * worlds read as one system, not ten separate experiments.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { getGlowTexture, useAmbient } from "./AmbientThreeLayer";

/** Additive soft sprite — the "light" of every scene. */
export function GlowSprite({
  position,
  scale = 1,
  color = "#ffffff",
  opacity = 0.8,
  rotation = [0, 0, 0],
}: {
  position: [number, number, number];
  scale?: number;
  color?: string;
  opacity?: number;
  rotation?: [number, number, number];
}) {
  const tex = getGlowTexture();
  return (
    <sprite position={position} scale={[scale, scale, 1]} rotation={rotation}>
      <spriteMaterial
        map={tex}
        color={color}
        transparent
        opacity={opacity}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
      />
    </sprite>
  );
}

/** A gentle drifting field of glowing points. Data is generated once. */
export function GlowPoints({
  count,
  color = "#ffffff",
  size = 0.06,
  minX = -4,
  maxX = 4,
  minY = -2.5,
  maxY = 2.5,
  minZ = -6,
  maxZ = 1,
  drift = 0.06,
  twinkle = 0.5,
  seed = 1,
  reducedMotion,
}: {
  count: number;
  color?: string;
  size?: number;
  minX?: number;
  maxX?: number;
  minY?: number;
  maxY?: number;
  minZ?: number;
  maxZ?: number;
  drift?: number;
  twinkle?: number;
  seed?: number;
  reducedMotion?: boolean;
}) {
  const { reducedMotion: ambientReduced } = useAmbient();
  const motionless = reducedMotion ?? ambientReduced;
  const pointsRef = useRef<THREE.Points>(null);
  const data = useMemo(() => {
    let s = seed;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const base = new Float32Array(count * 3);
    const positions = new Float32Array(count * 3);
    const seeds = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      base[i * 3] = minX + rand() * (maxX - minX);
      base[i * 3 + 1] = minY + rand() * (maxY - minY);
      base[i * 3 + 2] = minZ + rand() * (maxZ - minZ);
      seeds[i] = rand();
    }
    positions.set(base);
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    return { geometry, base, seeds };
  }, [count, minX, maxX, minY, maxY, minZ, maxZ, seed]);

  useFrame((state) => {
    const t = state.clock.elapsedTime;
    const g = pointsRef.current?.geometry;
    if (!g) return;
    const pos = g.attributes.position as THREE.BufferAttribute;
    for (let i = 0; i < count; i++) {
      const s = data.seeds[i];
      const driftX = Math.sin(t * drift + s * 6.28) * 0.3;
      const driftY = Math.cos(t * drift * 0.8 + s * 6.28) * 0.22;
      pos.setXYZ(
        i,
        data.base[i * 3] + driftX * (motionless ? 0 : 1),
        Math.max(minY, Math.min(maxY, data.base[i * 3 + 1] + driftY * (motionless ? 0 : 1))),
        data.base[i * 3 + 2],
      );
    }
    pos.needsUpdate = true;
    const mat = pointsRef.current?.material as THREE.PointsMaterial | undefined;
    if (mat) {
      mat.opacity = Math.max(0.2, Math.min(1, 0.55 + twinkle * 0.45 * Math.sin(t * 1.4)));
    }
  });

  return (
    <points ref={pointsRef} geometry={data.geometry}>
      <pointsMaterial
        map={getGlowTexture()}
        color={color}
        size={size}
        transparent
        opacity={0.7}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

/** A horizontal silhouette layer (ridge/ground) with gentle sine displacement. */
export function Silhouette({
  color,
  y = -2,
  amplitude = 0.35,
  frequency = 0.9,
  segments = 48,
  width = 18,
  height = 4,
  positionZ = -2,
  opacity = 1,
}: {
  color: string;
  y?: number;
  amplitude?: number;
  frequency?: number;
  segments?: number;
  width?: number;
  height?: number;
  positionZ?: number;
  opacity?: number;
}) {
  const geo = useMemo(() => {
    const shape = new THREE.Shape();
    shape.moveTo(-width / 2, -height);
    for (let i = 0; i <= segments; i++) {
      const x = -width / 2 + (width * i) / segments;
      const ridge =
        Math.sin(i * frequency * 0.35) * amplitude * 0.6 +
        Math.sin(i * frequency * 0.11 + 2.1) * amplitude * 0.4;
      shape.lineTo(x, y + ridge);
    }
    shape.lineTo(width / 2, -height);
    shape.closePath();
    return new THREE.ShapeGeometry(shape);
  }, [y, amplitude, frequency, segments, width, height]);

  return (
    <mesh position={[0, 0, positionZ]}>
      <primitive object={geo} attach="geometry" />
      <meshBasicMaterial color={color} transparent={opacity < 1} opacity={opacity} depthWrite={false} />
    </mesh>
  );
}

/** A simple soft background gradient (dark or light). */
export function SkyBackdrop({ dark }: { dark: boolean }) {
  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uDark: { value: dark ? 1 : 0 } },
        vertexShader: `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`,
        fragmentShader: `varying vec2 vUv; uniform float uDark;
          void main(){
            vec3 darkTop = vec3(0.012,0.014,0.05);
            vec3 darkBot = vec3(0.05,0.05,0.13);
            vec3 lightTop = vec3(0.86,0.89,0.97);
            vec3 lightBot = vec3(0.74,0.79,0.91);
            vec3 top = mix(lightTop, darkTop, uDark);
            vec3 bot = mix(lightBot, darkBot, uDark);
            gl_FragColor = vec4(mix(bot, top, pow(vUv.y,1.15)), 1.0);
          }`,
        depthWrite: false,
      }),
    [dark],
  );
  return (
    <mesh position={[0, 0, -8]}>
      <planeGeometry args={[60, 40]} />
      <primitive object={material} attach="material" />
    </mesh>
  );
}
