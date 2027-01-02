import { Component, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import * as THREE from "three";
import type { WitnessWorldId } from "../types";
import { createRng, rngRange } from "../engine/rng";
import { WORLD_ATMOSPHERE, type WitnessMotif, type WorldAtmosphere } from "./worldAtmosphere";

export interface WitnessCanvasProps {
  world: WitnessWorldId;
  reducedMotion?: boolean;
  paused?: boolean;
  className?: string;
}

function CameraDrift({ reduced, paused }: { reduced: boolean; paused: boolean }) {
  useFrame(({ camera, clock }) => {
    if (reduced || paused) return;
    const t = clock.elapsedTime;
    camera.position.x = Math.sin(t * 0.12) * 0.35;
    camera.position.y = Math.cos(t * 0.1) * 0.2;
    camera.lookAt(0, 0, 0);
  });
  return null;
}

function Dust({
  atmosphere,
  seed,
  reduced,
}: {
  atmosphere: WorldAtmosphere;
  seed: number;
  reduced: boolean;
}) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const rng = createRng(seed);
    const count = atmosphere.particleCount;
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      arr[i * 3] = rngRange(rng, -9, 9);
      arr[i * 3 + 1] = rngRange(rng, -5, 5);
      arr[i * 3 + 2] = rngRange(rng, -6, 3);
    }
    return arr;
  }, [atmosphere.particleCount, seed]);

  useFrame((_, delta) => {
    if (reduced || !ref.current) return;
    ref.current.rotation.y += delta * atmosphere.particleSpeed;
    ref.current.rotation.x += delta * atmosphere.particleSpeed * 0.3;
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" args={[positions, 3]} />
      </bufferGeometry>
      <pointsMaterial
        size={atmosphere.particleSize}
        color={atmosphere.particle}
        transparent
        opacity={0.85}
        depthWrite={false}
        blending={THREE.AdditiveBlending}
        sizeAttenuation
      />
    </points>
  );
}

function Motif({
  motif,
  atmosphere,
  reduced,
}: {
  motif: WitnessMotif;
  atmosphere: WorldAtmosphere;
  reduced: boolean;
}) {
  const ref = useRef<THREE.Group>(null);
  const materialProps = {
    color: atmosphere.rim,
    emissive: atmosphere.rim,
    emissiveIntensity: 0.35,
    roughness: 0.35,
    metalness: 0.6,
  } as const;

  useFrame((_, delta) => {
    if (reduced || !ref.current) return;
    ref.current.rotation.y += delta * 0.12;
  });

  return (
    <group ref={ref}>
      {motif === "ring" ? (
        <>
          <mesh>
            <torusGeometry args={[1.5, 0.05, 24, 120]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh>
            <sphereGeometry args={[0.42, 48, 48]} />
            <meshStandardMaterial color={atmosphere.rim} emissive={atmosphere.rim} emissiveIntensity={0.9} />
          </mesh>
        </>
      ) : null}

      {motif === "garden" ? (
        <>
          {[
            [0, 0.4, 0, 0.5],
            [-1.4, -0.3, 0.2, 0.32],
            [1.3, -0.5, -0.2, 0.36],
            [-0.6, 0.9, -0.4, 0.22],
            [0.9, 0.8, 0.3, 0.26],
          ].map(([x, y, z, r], i) => (
            <mesh key={i} position={[x, y, z]}>
              <icosahedronGeometry args={[r, 1]} />
              <meshStandardMaterial {...materialProps} transparent opacity={0.85} />
            </mesh>
          ))}
        </>
      ) : null}

      {motif === "sea" ? (
        <>
          <mesh rotation={[0, 0, 0]}>
            <torusKnotGeometry args={[1.1, 0.08, 160, 24]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
          <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, 0]}>
            <ringGeometry args={[2.6, 2.7, 96]} />
            <meshBasicMaterial color={atmosphere.rim} transparent opacity={0.24} />
          </mesh>
        </>
      ) : null}

      {motif === "maze" ? (
        <>
          {[-1.2, -0.4, 0.4, 1.2].map((x, i) => (
            <mesh key={i} position={[x, 0, 0]}>
              <boxGeometry args={[0.06, 2.6, 2.6]} />
              <meshStandardMaterial {...materialProps} transparent opacity={0.55} />
            </mesh>
          ))}
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[1.7, 0.03, 16, 120]} />
            <meshStandardMaterial {...materialProps} />
          </mesh>
        </>
      ) : null}

      {motif === "mirror" ? (
        <>
          <mesh position={[-1.1, 0, 0]} rotation={[0, 0.5, 0]}>
            <planeGeometry args={[2.2, 2.8]} />
            <meshStandardMaterial color={atmosphere.rim} transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh position={[1.1, 0, 0]} rotation={[0, -0.5, 0]}>
            <planeGeometry args={[2.2, 2.8]} />
            <meshStandardMaterial color={atmosphere.rim} transparent opacity={0.25} side={THREE.DoubleSide} />
          </mesh>
          <mesh>
            <octahedronGeometry args={[0.3, 0]} />
            <meshStandardMaterial color={atmosphere.rim} emissive={atmosphere.rim} emissiveIntensity={0.8} />
          </mesh>
        </>
      ) : null}

      {motif === "valley" ? (
        <>
          <mesh position={[0, -0.4, 0]}>
            <coneGeometry args={[1.6, 2.8, 6]} />
            <meshStandardMaterial {...materialProps} transparent opacity={0.5} wireframe />
          </mesh>
          <mesh position={[0, 0.9, 0]}>
            <sphereGeometry args={[0.12, 24, 24]} />
            <meshStandardMaterial color={atmosphere.rim} emissive={atmosphere.rim} emissiveIntensity={1} />
          </mesh>
        </>
      ) : null}

      {motif === "sanctuary" ? (
        <>
          <mesh>
            <torusKnotGeometry args={[1.2, 0.05, 220, 32]} />
            <meshStandardMaterial {...materialProps} emissiveIntensity={0.6} />
          </mesh>
          <mesh rotation={[Math.PI / 2, 0, 0]}>
            <torusGeometry args={[2.1, 0.02, 12, 120]} />
            <meshStandardMaterial {...materialProps} transparent opacity={0.5} />
          </mesh>
        </>
      ) : null}
    </group>
  );
}

function supportsWebGL(): boolean {
  if (typeof document === "undefined") return false;
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

class WorldBoundary extends Component<{ children: ReactNode; accent: string }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <AtmosphereFallback accent={this.props.accent} />;
    return this.props.children;
  }
}

function AtmosphereFallback({ accent }: { accent: string }) {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `radial-gradient(60% 50% at 50% 40%, ${accent}26, transparent 70%), radial-gradient(50% 45% at 80% 85%, ${accent}14, transparent 70%)`,
      }}
    />
  );
}

export function WitnessCanvas({ world, reducedMotion = false, paused = false, className = "" }: WitnessCanvasProps) {
  const atmosphere = WORLD_ATMOSPHERE[world];
  const [webgl, setWebgl] = useState(false);

  useEffect(() => {
    setWebgl(supportsWebGL());
  }, []);

  if (!webgl) {
    return (
      <div className={`absolute inset-0 ${className}`} data-witness-world={world} aria-hidden="true">
        <AtmosphereFallback accent={atmosphere.accent} />
      </div>
    );
  }

  return (
    <div className={`absolute inset-0 ${className}`} data-witness-world={world} aria-hidden="true">
      <WorldBoundary accent={atmosphere.accent}>
        <Canvas
        dpr={[1, 1.5]}
        camera={{ position: [0, 0, 7], fov: 45, near: 0.1, far: 60 }}
        frameloop={paused ? "never" : "always"}
        gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
      >
        <color attach="background" args={[atmosphere.sky]} />
        <fog attach="fog" args={[atmosphere.fog, atmosphere.fogNear, atmosphere.fogFar]} />
        <ambientLight intensity={0.55} color={atmosphere.light} />
        <pointLight position={[3, 2.5, 5]} intensity={28} distance={22} color={atmosphere.rim} />
        <pointLight position={[-4, -2, 3]} intensity={10} distance={18} color={atmosphere.light} />
        <CameraDrift reduced={reducedMotion} paused={paused} />
        <Motif motif={atmosphere.motif} atmosphere={atmosphere} reduced={reducedMotion} />
        <Dust atmosphere={atmosphere} seed={atmosphere.particleCount} reduced={reducedMotion} />
        </Canvas>
      </WorldBoundary>
    </div>
  );
}

export default WitnessCanvas;
