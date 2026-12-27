/**
 * Nebula — Colour as weather: slow gas clouds folding into themselves, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const NEBULA_VERT = `varying vec2 vUv; void main(){ vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position,1.0); }`;
const NEBULA_FRAG = `
  varying vec2 vUv;
  uniform float uTime;
  uniform float uDark;
  float hash(vec2 p){ return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453); }
  float noise(vec2 p){
    vec2 i=floor(p), f=fract(p); f=f*f*(3.0-2.0*f);
    float a=hash(i), b=hash(i+vec2(1,0)), c=hash(i+vec2(0,1)), d=hash(i+vec2(1,1));
    return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
  }
  float fbm(vec2 p){ float s=0.0,a=0.5; for(int i=0;i<4;i++){s+=a*noise(p);p*=2.03;a*=0.5;} return s; }
  void main(){
    vec2 uv = vUv;
    float n = fbm(uv*2.4 + vec2(uTime*0.04, -uTime*0.03));
    float n2 = fbm(uv*4.0 - vec2(uTime*0.02, uTime*0.05));
    vec3 darkCols[3]; darkCols[0]=vec3(0.08,0.04,0.24); darkCols[1]=vec3(0.23,0.08,0.44); darkCols[2]=vec3(0.54,0.16,0.53);
    vec3 lightCols[3]; lightCols[0]=vec3(0.85,0.80,0.95); lightCols[1]=vec3(0.90,0.72,0.85); lightCols[2]=vec3(0.95,0.85,0.78);
    vec3 a = uDark>0.5 ? darkCols[0] : lightCols[0];
    vec3 b = uDark>0.5 ? darkCols[1] : lightCols[1];
    vec3 c = uDark>0.5 ? darkCols[2] : lightCols[2];
    vec3 col = mix(a, b, n);
    col = mix(col, c, n2*0.6);
    float alpha = (0.55 + 0.35*n) * (uDark*0.9 + 0.1);
    gl_FragColor = vec4(col, alpha);
  }
`;

export default function NebulaScene() {
  const { dark, reducedMotion } = useAmbient();

  const material = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uDark: { value: dark ? 1 : 0 } },
        vertexShader: NEBULA_VERT,
        fragmentShader: NEBULA_FRAG,
        transparent: true,
        depthWrite: false,
        blending: dark ? THREE.AdditiveBlending : THREE.NormalBlending,
        side: THREE.DoubleSide,
      }),
    [dark],
  );

  useFrame((state) => {
    material.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh position={[0, 0, -4]} material={material}>
        <planeGeometry args={[24, 16, 1, 1]} />
      </mesh>
      <mesh position={[0, 0, -6]} rotation={[0, 0.3, 0]} material={material}>
        <planeGeometry args={[28, 18, 1, 1]} />
      </mesh>
      <GlowPoints count={110} color={dark ? "#ffffff" : "#4a5fd8"} size={0.04} minY={-3} maxY={3} minZ={-7} maxZ={-2} drift={0.03} seed={12} reducedMotion={reducedMotion} />
    </group>
  );
}
