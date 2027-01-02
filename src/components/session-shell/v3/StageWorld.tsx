/**
 * StageWorld — the 3D weather behind a threshold.
 *
 * A full-bleed React Three Fiber canvas that renders a registered ambient world
 * for the live step, dimmed and graded so the instrument on top stays legible.
 * The world pauses when the sitting is paused, the tab is hidden, or the
 * reader prefers reduced motion (in which case a static gradient stands in).
 */

import { Component, useEffect, useRef, useState } from "react";
import { Canvas } from "@react-three/fiber";
import { AmbientContext, type AmbientPointer } from "@/components/ambient/three/AmbientThreeLayer";
import { THREE_AMBIENT_SCENES, has3DScene } from "@/components/ambient/three/registry";

export interface StageWorldProps {
  worldId: string;
  /** Accent used by the CSS fallback only. */
  accent?: string;
  paused?: boolean;
  /** 0 = full scene, 1 = heavily dimmed for legibility. */
  dim?: number;
}

function FallbackWash({ accent }: { accent: string }) {
  return (
    <div
      className="absolute inset-0"
      style={{
        background: `radial-gradient(70% 60% at 50% 35%, ${accent}22, transparent 70%), radial-gradient(60% 50% at 80% 90%, ${accent}14, transparent 70%)`,
      }}
    />
  );
}

class WorldErrorBoundary extends Component<
  { children: React.ReactNode; accent: string },
  { failed: boolean }
> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  render() {
    if (this.state.failed) return <FallbackWash accent={this.props.accent} />;
    return this.props.children;
  }
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(
    () => typeof window !== "undefined" && !!window.matchMedia?.("(prefers-reduced-motion: reduce)").matches,
  );
  useEffect(() => {
    const mq = window.matchMedia?.("(prefers-reduced-motion: reduce)");
    if (!mq) return;
    const onChange = () => setReduced(mq.matches);
    mq.addEventListener("change", onChange);
    return () => mq.removeEventListener("change", onChange);
  }, []);
  return reduced;
}

function usePointerRef() {
  const pointer = useRef<AmbientPointer>({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (event: PointerEvent) => {
      const w = window.innerWidth || 1;
      const h = window.innerHeight || 1;
      pointer.current = { x: event.clientX / w - 0.5, y: event.clientY / h - 0.5 };
    };
    window.addEventListener("pointermove", onMove, { passive: true });
    return () => window.removeEventListener("pointermove", onMove);
  }, []);
  return pointer;
}

function useTabVisible() {
  const [visible, setVisible] = useState(() => typeof document === "undefined" || !document.hidden);
  useEffect(() => {
    const onVis = () => setVisible(!document.hidden);
    document.addEventListener("visibilitychange", onVis);
    return () => document.removeEventListener("visibilitychange", onVis);
  }, []);
  return visible;
}

export function StageWorld({ worldId, accent = "#c9a227", paused = false, dim = 0.35 }: StageWorldProps) {
  const reduced = usePrefersReducedMotion();
  const pointer = usePointerRef();
  const visible = useTabVisible();
  const Scene = has3DScene(worldId) ? THREE_AMBIENT_SCENES[worldId] : null;

  const showCanvas = !!Scene && !reduced;
  const running = visible && !paused;

  return (
    <div aria-hidden="true" data-stage-world={worldId} className="pointer-events-none absolute inset-0 overflow-hidden">
      {showCanvas ? (
        <WorldErrorBoundary accent={accent}>
          <Canvas
            dpr={[1, 1.5]}
            camera={{ position: [0, 0, 6.5], fov: 38, near: 0.1, far: 80 }}
            gl={{ antialias: true, alpha: true, depth: true, stencil: false, powerPreference: "high-performance" }}
            style={{ background: "transparent", pointerEvents: "none" }}
            frameloop={running ? "always" : "never"}
          >
            <AmbientContext.Provider value={{ dark: true, reducedMotion: reduced, pointer }}>
              <Scene />
            </AmbientContext.Provider>
          </Canvas>
        </WorldErrorBoundary>
      ) : (
        <FallbackWash accent={accent} />
      )}

      {/* Legibility grade — the instrument reads as a lit object in the world. */}
      <div
        className="absolute inset-0 transition-opacity duration-700"
        style={{
          background:
            "radial-gradient(120% 80% at 50% 42%, rgba(0,0,0,0.10) 0%, rgba(0,0,0,0.46) 62%, rgba(0,0,0,0.78) 100%)",
          opacity: 0.55 + dim,
        }}
      />
      <div
        className="absolute inset-x-0 top-0 h-[14vh]"
        style={{ background: "linear-gradient(to bottom, rgba(0,0,0,0.55), transparent)" }}
      />
      <div
        className="absolute inset-x-0 bottom-0 h-[22vh]"
        style={{ background: "linear-gradient(to top, rgba(0,0,0,0.78), transparent)" }}
      />
    </div>
  );
}
