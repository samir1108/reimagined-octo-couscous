/**
 * Cosmos — Deep Cosmos in 3D.
 *
 * A turning galaxy built from thousands of additive points across three
 * spiral arms, a soft glowing core, a drifting star canopy and one occasional
 * shooting star. Light-theme scenes render a paler, warmer sky with the same
 * choreography.
 */

import { useMemo, useRef } from "react";
import { useFrame } from "@react-three/fiber";
import * as THREE from "three";
import { useAmbient } from "../AmbientThreeLayer";
import { SkyBackdrop, GlowSprite } from "../helpers";

function useGalaxyGeometry(armColor: [number, number, number][], count: number) {
  return useMemo(() => {
    let seed = 4177;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) >>> 0;
      return seed / 4294967296;
    };
    const positions = new Float32Array(count * 3);
    const colors = new Float32Array(count * 3);
    const sizes = new Float32Array(count);
    const arms = 3;
    for (let i = 0; i < count; i++) {
      const arm = i % arms;
      const r = Math.pow(rand(), 0.62); // denser toward core
      const a =
        arm * ((Math.PI * 2) / arms) + r * 4.8 + (rand() - 0.5) * (0.14 + r * 0.6);
      const x = Math.cos(a) * r * 2.0;
      const z = Math.sin(a) * r * 2.0;
      const y = (rand() - 0.5) * (0.3 + r * 0.4);
      positions[i * 3] = x;
      positions[i * 3 + 1] = y;
      positions[i * 3 + 2] = z;
      const palette = armColor[arm % armColor.length];
      const mix = 0.55 + rand() * 0.45;
      const c = [palette[0], palette[1], palette[2]];
      colors[i * 3] = c[0] * mix + 0.35 * (1 - mix);
      colors[i * 3 + 1] = c[1] * mix + 0.35 * (1 - mix);
      colors[i * 3 + 2] = c[2] * mix + 0.35 * (1 - mix);
      sizes[i] = 0.05 + rand() * 0.09;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("color", new THREE.BufferAttribute(colors, 3));
    geometry.setAttribute("size", new THREE.BufferAttribute(sizes, 1));
    return geometry;
  }, [count, armColor]);
}

function useStarField(count: number, seed: number) {
  return useMemo(() => {
    let s = seed;
    const rand = () => {
      s = (s * 1664525 + 1013904223) >>> 0;
      return s / 4294967296;
    };
    const positions = new Float32Array(count * 3);
    const phases = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const theta = rand() * Math.PI * 2;
      const radius = 4.5 + rand() * 9;
      positions[i * 3] = Math.cos(theta) * radius;
      positions[i * 3 + 1] = (rand() - 0.5) * 8;
      positions[i * 3 + 2] = Math.sin(theta) * radius * 0.7 - 3;
      phases[i] = rand();
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute("position", new THREE.BufferAttribute(positions, 3));
    geometry.setAttribute("phase", new THREE.BufferAttribute(phases, 1));
    return geometry;
  }, [count, seed]);
}

const GALAXY_FRAG = `
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float a = smoothstep(0.5, 0.02, d);
    gl_FragColor = vec4(vColor, a);
  }
`;

const GALAXY_VERT = `
  attribute float size;
  varying vec3 vColor;
  void main() {
    vColor = color;
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = size * 300.0 / max(0.1, -mv.z);
  }
`;

const STAR_FRAG = `
  varying float vAlpha;
  varying vec3 vColor;
  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    float a = smoothstep(0.5, 0.05, d);
    gl_FragColor = vec4(vColor, a * vAlpha);
  }
`;

const STAR_VERT = `
  attribute float phase;
  varying float vAlpha;
  varying vec3 vColor;
  uniform float uTime;
  void main() {
    vAlpha = 0.45 + 0.55 * sin(uTime * 1.6 + phase * 6.2831);
    vColor = vec3(1.0);
    vec4 mv = modelViewMatrix * vec4(position, 1.0);
    gl_Position = projectionMatrix * mv;
    gl_PointSize = 200.0 / max(0.1, -mv.z) * (0.55 + 0.45 * sin(phase * 6.2831 + uTime * 2.0));
  }
`;

export default function CosmosScene() {
  const { dark, reducedMotion } = useAmbient();
  const galaxyRef = useRef<THREE.Points>(null);
  const starsRef = useRef<THREE.Points>(null);
  const coreRef = useRef<THREE.Sprite>(null);
  const shootRef = useRef<THREE.Group>(null);
  const shootStart = useRef(2.5);

  const armColors = dark
    ? [[0.62, 0.72, 1.0], [1.0, 0.82, 0.62], [1.0, 0.55, 0.85]]
    : [[0.42, 0.36, 0.94], [1.0, 0.5, 0.71], [0.31, 0.69, 0.96]];

  const galaxyGeometry = useGalaxyGeometry(armColors, 1600);
  const starGeometry = useStarField(340, 11);

  const galaxyMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: {},
        vertexShader: GALAXY_VERT,
        fragmentShader: GALAXY_FRAG,
        vertexColors: true,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const starMaterial = useMemo(
    () =>
      new THREE.ShaderMaterial({
        uniforms: { uTime: { value: 0 } },
        vertexShader: STAR_VERT,
        fragmentShader: STAR_FRAG,
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
      }),
    [],
  );

  const shootLineGeometry = useMemo(() => {
    const g = new THREE.BufferGeometry();
    g.setAttribute(
      "position",
      new THREE.BufferAttribute(new Float32Array([0, 0, 0, -2.2, 0, 0]), 3),
    );
    return g;
  }, []);

  const shootStarMaterial = useMemo(
    () =>
      new THREE.LineBasicMaterial({
        color: dark ? "#eaf2ff" : "#ffffff",
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
        depthWrite: false,
      }),
    [dark],
  );

  useFrame((state, delta) => {
    const t = state.clock.elapsedTime;
    const speed = reducedMotion ? 0.12 : 1;

    if (galaxyRef.current) {
      galaxyRef.current.rotation.y = t * 0.055 * speed;
      galaxyRef.current.rotation.x = -0.48 + Math.sin(t * 0.05 * speed) * 0.05;
    }
    if (starsRef.current) {
      starsRef.current.rotation.y = t * 0.012 * speed;
      (starsRef.current.material as THREE.ShaderMaterial).uniforms.uTime.value = t;
    }
    if (coreRef.current) {
      const pulse = 1 + Math.sin(t * 0.9) * 0.08;
      coreRef.current.scale.setScalar(2.7 * pulse);
    }

    // Occasional shooting star
    const shoot = shootRef.current;
    if (shoot) {
      const lineMat = shoot.children[0] as THREE.Line;
      const mat = (lineMat?.material as THREE.LineBasicMaterial | undefined) ?? null;
      if (mat) {
        if (t > shootStart.current) {
          shootStart.current = t + 4 + Math.random() * 6;
          shoot.position.set(-7 + Math.random() * 4, 2.3 + Math.random() * 1.4, -2.2);
          mat.opacity = 0.95;
          shoot.rotation.z = -0.55 - Math.random() * 0.3;
        }
        mat.opacity = Math.max(0, mat.opacity - delta * 0.5);
        shoot.position.x += delta * 7;
        shoot.position.y -= delta * 4;
      }
    }
  });

  return (
    <group rotation={[0.12, 0, 0]}>
      <SkyBackdrop dark={dark} />
      <points ref={starsRef} geometry={starGeometry} material={starMaterial} />
      <points ref={galaxyRef} geometry={galaxyGeometry} material={galaxyMaterial} position={[0.4, 0.05, -0.35]} />
      <GlowSprite position={[0.4, 0.05, -0.4]} scale={3.6} color={dark ? "#ffe9c4" : "#fff0d8"} opacity={0.5} />
      <group ref={shootRef} rotation={[0, 0, -0.6]}>
        <line geometry={shootLineGeometry} material={shootStarMaterial} />
      </group>
    </group>
  );
}
