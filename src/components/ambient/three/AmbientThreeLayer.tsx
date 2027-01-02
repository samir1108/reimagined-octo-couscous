/**
 * AmbientThreeLayer — the GPU world behind every app screen.
 *
 * Replaces the 2D iframe engine for scenes that have a 3D conversion: a fixed,
 * pointer-events-none React Three Fiber canvas renders a registered 3D world.
 * Only scenes present in THREE_AMBIENT_SCENES take this path; everything else
 * keeps the battle-tested 2D engine.
 *
 * The layer owns the canvas only — the outer scrim, fallback gradient and the
 * session duck stay in GlobalAmbientBackground so legibility behaves the same
 * on both paths.
 */

import { Component, createContext, useContext, useEffect, useRef, useState, type ComponentType, type MutableRefObject, type RefObject } from "react";
import { Canvas } from "@react-three/fiber";
import * as THREE from "three";

export interface AmbientPointer {
  x: number; // normalized -0.5..0.5
  y: number; // normalized -0.5..0.5
}

export interface AmbientContextValue {
  dark: boolean;
  reducedMotion: boolean;
  pointer: MutableRefObject<AmbientPointer>;
}

export const AmbientContext = createContext<AmbientContextValue | null>(null);

/** Canvas-wide lifecycle: pauses when off-screen or tab is hidden. */
function useAmbientActive(ref: RefObject<HTMLDivElement | null>) {
  const [active, setActive] = useState(
    () => typeof document !== "undefined" && !document.hidden,
  );
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    let intersecting = true;
    const update = () => setActive(intersecting && !document.hidden);
    const io = new IntersectionObserver((entries) => {
      intersecting = entries[0]?.isIntersecting ?? true;
      update();
    });
    io.observe(el);
    const onVisibility = () => update();
    document.addEventListener("visibilitychange", onVisibility);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, [ref]);
  return active;
}

function useReducedMotion() {
  const [reduced, setReduced] = useState(
    () =>
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    if (typeof window.matchMedia !== "function") return;
    const mq = window.matchMedia("(prefers-reduced-motion: reduce)");
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function usePointer(ref: RefObject<HTMLDivElement | null>) {
  const pointer = useRef<AmbientPointer>({ x: 0, y: 0 });
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const onMove = (event: PointerEvent) => {
      const rect = el.getBoundingClientRect();
      if (rect.width < 1 || rect.height < 1) return;
      pointer.current = {
        x: (event.clientX - rect.left) / rect.width - 0.5,
        y: (event.clientY - rect.top) / rect.height - 0.5,
      };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, [ref]);
  return pointer;
}

class AmbientErrorBoundary extends Component<
  { children: React.ReactNode; dark: boolean },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(error: unknown) {
    console.warn("[AmbientThreeLayer] GPU visual failed, falling back to CSS bloom", error);
  }
  render() {
    if (this.state.failed) return <CssFallback dark={this.props.dark} />;
    return this.props.children;
  }
}

function CssFallback({ dark }: { dark: boolean }) {
  return (
    <div className="absolute inset-0">
      <div
        className="absolute inset-0"
        style={{
          background: dark
            ? "radial-gradient(ellipse 70% 55% at 50% 35%, hsl(var(--primary) / 0.22), transparent 65%), radial-gradient(ellipse 60% 45% at 80% 85%, hsl(var(--secondary) / 0.18), transparent 60%)"
            : "radial-gradient(ellipse 70% 55% at 50% 35%, hsl(var(--primary) / 0.16), transparent 65%), radial-gradient(ellipse 60% 45% at 80% 85%, hsl(var(--secondary) / 0.12), transparent 60%)",
        }}
      />
    </div>
  );
}

/** Shared soft radial sprite texture, created once per session. */
let glowTexture: THREE.Texture | null = null;
export function getGlowTexture(): THREE.Texture {
  if (glowTexture) return glowTexture;
  const size = 128;
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (ctx) {
    const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
    g.addColorStop(0, "rgba(255,255,255,1)");
    g.addColorStop(0.3, "rgba(255,255,255,0.5)");
    g.addColorStop(0.65, "rgba(255,255,255,0.12)");
    g.addColorStop(1, "rgba(255,255,255,0)");
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, size, size);
  }
  glowTexture = new THREE.CanvasTexture(canvas);
  return glowTexture;
}

/** Reads the scene environment inside the Canvas. */
export function useAmbient(): AmbientContextValue {
  const ctx = useContext(AmbientContext);
  if (!ctx) throw new Error("useAmbient must be called inside AmbientThreeLayer");
  return ctx;
}

export interface AmbientThreeLayerProps {
  sceneId: string;
  dark: boolean;
  Scene: ComponentType;
}

export default function AmbientThreeLayer({ sceneId, dark, Scene }: AmbientThreeLayerProps) {
  const wrapRef = useRef<HTMLDivElement>(null);
  const pointer = usePointer(wrapRef);
  const reducedMotion = useReducedMotion();
  const active = useAmbientActive(wrapRef);

  return (
    <div
      ref={wrapRef}
      data-ambient-three={sceneId}
      className="absolute inset-0"
      aria-hidden="true"
    >
      <AmbientErrorBoundary dark={dark}>
        <Canvas
          dpr={[1, 1.6]}
          camera={{ position: [0, 0, 6.5], fov: 38, near: 0.1, far: 80 }}
          gl={{ antialias: true, alpha: true, depth: true, stencil: false, powerPreference: "high-performance" }}
          style={{ background: "transparent", pointerEvents: "none" }}
          frameloop={active ? "always" : "never"}
        >
          <AmbientContext.Provider value={{ dark, reducedMotion, pointer }}>
            <Scene />
          </AmbientContext.Provider>
        </Canvas>
      </AmbientErrorBoundary>
    </div>
  );
}
