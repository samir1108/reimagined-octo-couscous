/**
 * Ocean — Long swells under a quiet sky, in 3D.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite, GlowPoints } from "../helpers";

const WATER_VERT = `
  uniform float uTime;
  varying vec2 vUv;
  varying float vH;
  void main(){
    vUv = uv;
    vec3 p = position;
    float h = sin(p.x*0.6 + uTime*0.7)*0.18 + sin(p.x*1.3 + p.y*0.4 + uTime*0.5)*0.12 + sin(p.y*0.9 + uTime*0.35)*0.08;
    p.z += h;
    vH = h;
    gl_Position = projectionMatrix * modelViewMatrix * vec4(p,1.0);
  }
`;
const WATER_FRAG = `
  varying vec2 vUv;
  varying float vH;
  uniform float uDark;
  void main(){
    vec3 deep = mix(vec3(0.07,0.18,0.35), vec3(0.02,0.05,0.12), uDark);
    vec3 shallow = mix(vec3(0.25,0.55,0.75), vec3(0.12,0.30,0.55), uDark);
    vec3 col = mix(deep, shallow, clamp(vH*2.0+0.5,0.0,1.0));
    float foam = smoothstep(0.22,0.32,vH);
    col = mix(col, vec3(1.0), foam*0.35);
    gl_FragColor = vec4(col, 0.92);
  }
`;

export default function OceanScene() {
  const { dark, reducedMotion } = useAmbient();

  const waterMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 }, uDark: { value: dark ? 1 : 0 } },
        vertexShader: WATER_VERT,
        fragmentShader: WATER_FRAG,
        transparent: true,
        side: THREE.DoubleSide,
      }),
    [dark],
  );

  useFrame((state) => {
    waterMaterial.uniforms.uTime.value = state.clock.elapsedTime;
  });

  return (
    <group>
      <SkyBackdrop dark={dark} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, -1.4, -2]} material={waterMaterial}>
        <planeGeometry args={[40, 40, 80, 80]} />
      </mesh>
      <GlowSprite position={[0.6, 2.2, -7]} scale={2.4} color={dark ? "#dbe6ff" : "#ffffff"} opacity={0.7} />
      <GlowPoints count={90} color={dark ? "#ffffff" : "#4fb0f5"} size={0.04} minY={-0.5} maxY={3.5} minZ={-8} maxZ={-2} drift={0.05} seed={31} reducedMotion={reducedMotion} />
    </group>
  );
}
