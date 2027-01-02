/**
 * GlassInstrument — the live widget as an object inside the world.
 *
 * A translucent, beveled surface that tilts a couple of degrees with the
 * pointer, catching the world's light behind it. It is deliberately borderless
 * at the edges (hairline + top light only) so the practice reads as part of
 * the scene instead of a card in a feed.
 */

import { useRef, type ReactNode } from "react";
import { useReducedMotion } from "framer-motion";

export interface GlassInstrumentProps {
  children: ReactNode;
  accent?: string;
  className?: string;
  /** Disable the pointer tilt (paused or reduced motion). */
  still?: boolean;
}

const MAX_TILT = 2.2;

export function GlassInstrument({ children, accent = "#c9a227", className = "", still = false }: GlassInstrumentProps) {
  const reduce = useReducedMotion();
  const ref = useRef<HTMLDivElement>(null);
  const frozen = still || reduce;

  const onMove = (event: React.PointerEvent<HTMLDivElement>) => {
    if (frozen || !ref.current) return;
    const rect = ref.current.getBoundingClientRect();
    if (rect.width < 1 || rect.height < 1) return;
    const px = (event.clientX - rect.left) / rect.width - 0.5;
    const py = (event.clientY - rect.top) / rect.height - 0.5;
    ref.current.style.setProperty("--rx", `${(-py * MAX_TILT).toFixed(2)}deg`);
    ref.current.style.setProperty("--ry", `${(px * MAX_TILT).toFixed(2)}deg`);
  };

  const onLeave = () => {
    ref.current?.style.setProperty("--rx", "0deg");
    ref.current?.style.setProperty("--ry", "0deg");
  };

  return (
    <div
      ref={ref}
      onPointerMove={onMove}
      onPointerLeave={onLeave}
      className={`relative ${className}`}
      style={{
        transform: frozen ? undefined : "perspective(1400px) rotateX(var(--rx, 0deg)) rotateY(var(--ry, 0deg))",
        transformStyle: "preserve-3d",
        transition: "transform 400ms cubic-bezier(0.16, 1, 0.3, 1)",
      }}
    >
      {/* Top light — the world catching the instrument's bevel */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-8 top-0 h-px"
        style={{ background: `linear-gradient(90deg, transparent, ${accent}66, transparent)` }}
      />
      <div
        className="relative rounded-[1.75rem] border border-white/10 bg-black/35 p-5 shadow-[0_40px_120px_-40px_rgba(0,0,0,0.85)] backdrop-blur-2xl sm:p-7"
        style={{ boxShadow: `inset 0 1px 0 rgba(255,255,255,0.06), 0 40px 120px -40px rgba(0,0,0,0.9), 0 0 90px -40px ${accent}55` }}
      >
        {children}
      </div>
    </div>
  );
}
