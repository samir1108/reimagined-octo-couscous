/**
 * Aurora — Slow curtains of light drifting over a silent horizon, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const CURTAIN_VERT = `
  varying vec2 vUv;
  void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }
`;
const CURTAIN_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform vec3 uColor;
  uniform float uDark;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
    return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  }
  void main(){
    vec2 uv = vUv;
    float n = noise(vec2(uv.x*3.0 + uTime*0.08, uv.y*2.0));
    float n2 = noise(vec2(uv.x*6.0 - uTime*0.05, uv.y*4.0 + uTime*0.03));
    float curtain = smoothstep(0.35, 0.0, abs(uv.y - (0.5 + (n-0.5)*0.35)));
    float alpha = curtain * (0.35 + 0.45*n2) * (uDark*0.85 + 0.15);
    vec3 col = uColor * (0.6 + 0.4*n);
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function AuroraScene() {
  const { dark, reducedMotion } = useAmbient();
  const groupRef = useRef<THREE.Group>(null);
  const matRef = useRef<THREE.ShaderMaterial>(null);

  const curtainGeometry = useMemo(() => new THREE.PlaneGeometry(14, 6, 64, 32), []);

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {
          uTime: { value: 0 },
          uColor: { value: dark ? new THREE.Color("#35f0a8") : new THREE.Color("#3fa7ff") },
          uDark: { value: dark ? 1 : 0 },
        },
        vertexShader: CURTAIN_VERT,
        fragmentShader: CURTAIN_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        side: THREE.DoubleSide,
      }),
    [dark],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    if (matRef.current) matRef.current.uniforms.uTime.value = t;
    if (groupRef.current) {
      groupRef.current.rotation.y = Math.sin(t * 0.04) * 0.06;
    }
  });

  return (
    <group ref={groupRef}>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 1.2, -3]} rotation={[0, 0, 0]} material={material}>
        <primitive object={curtainGeometry} attach="geometry" />
      </mesh>
      <mesh position={[0, 1.0, -4.5]} rotation={[0, 0.3, 0]} material={material}>
        <planeGeometry args={[16, 7, 64, 32]} />
      </mesh>
      <mesh position={[0, 0.8, -6]} rotation={[0, -0.25, 0]} material={material}>
        <planeGeometry args={[18, 8, 64, 32]} />
      </mesh>
      <GlowSprite position={[0, -2.6, -2]} scale={12} color={dark ? "#0d2138" : "#dbe6ff"} opacity={0.4} />
      <GlowPoints count={120} color={dark ? "#a66bff" : "#3fa7ff"} size={0.05} minY={-3} maxY={3} minZ={-7} maxZ={-1} drift={0.04} seed={7} reducedMotion={reducedMotion} />
    </group>
  );
}
