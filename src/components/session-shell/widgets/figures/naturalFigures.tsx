/**
 * Rich SVG figures — one per contemplative domain.
 *
 * Every figure is parameterized by { progress, active, tint } and built with
 * layered gradients, glow filters and framer-motion animation so it reads as
 * a living illustration, not clip-art. Gradient ids are namespaced with
 * useId so multiple figures can coexist on one page.
 */
import { motion, useReducedMotion } from "framer-motion";
import { useId, useMemo } from "react";
import type { FigureProps } from "./FigureRegistry";

/* ── Lotus: eight petals unfold as the practice deepens ─────────────────── */
export function LotusFigure({ progress, tint }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  const petals = 8;
  const open = 0.25 + progress * 0.75;
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-core`}>
          <stop offset="0%" stopColor={tint} stopOpacity={0.9} />
          <stop offset="100%" stopColor={tint} stopOpacity={0.05} />
        </radialGradient>
      </defs>
      {Array.from({ length: petals }, (_, i) => {
        const angle = (i / petals) * 360 - 90;
        const rad = (angle * Math.PI) / 180;
        const len = 26 + open * 22;
        const cx = 100 + Math.cos(rad) * len * 0.9;
        const cy = 78 + Math.sin(rad) * len * 0.55;
        return (
          <motion.ellipse
            key={i}
            cx={cx}
            cy={cy}
            rx={7 + open * 4}
            ry={14 + open * 8}
            fill={tint}
            fillOpacity={0.16 + (i % 2) * 0.08}
            stroke={tint}
            strokeOpacity={0.7}
            strokeWidth={1.1}
            transform={`rotate(${angle + 90} ${cx} ${cy})`}
            initial={{ scale: 0.4, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.8, delay: i * 0.08, ease: [0.22, 1, 0.36, 1] }}
          />
        );
      })}
      <circle cx="100" cy="78" r={9 + progress * 5} fill={`url(#${uid}-core)`} />
      <motion.circle
        cx="100"
        cy="78"
        r={16 + progress * 8}
        fill="none"
        stroke={tint}
        strokeOpacity={0.3}
        animate={{ r: [16, 21, 16] }}
        transition={{ duration: 4.8, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/* ── Witness Eye: the lid lifts, the iris deepens ───────────────────────── */
export function WitnessEyeFigure({ progress, tint, interactive, onPart, selected }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  const openAmount = 0.2 + progress * 0.8;
  const pick = () => interactive && onPart?.("gaze");
  const isSel = selected === "gaze";
  return (
    <svg
      viewBox="0 0 200 140"
      className={interactive ? "h-32 w-full cursor-pointer" : "h-32 w-full"}
      aria-hidden
      onClick={pick}
    >
      <defs>
        <radialGradient id={`${uid}-iris`}>
          <stop offset="0%" stopColor={tint} stopOpacity={0.95} />
          <stop offset="70%" stopColor={tint} stopOpacity={0.4} />
          <stop offset="100%" stopColor="#07090e" stopOpacity={0.9} />
        </radialGradient>
      </defs>
      <motion.ellipse
        cx="100"
        cy="70"
        rx={54}
        ry={9 + openAmount * 20}
        fill="#07090e"
        stroke={isSel ? "#f5ecd8" : tint}
        strokeOpacity={0.7}
        strokeWidth={isSel ? 2.2 : 1.6}
      />
      {openAmount > 0.25 && (
        <motion.circle
          cx="100"
          cy="70"
          r={9 + openAmount * 8 + (isSel ? 2 : 0)}
          fill={`url(#${uid}-iris)`}
          animate={{ r: [9, 11, 9] }}
          transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
        />
      )}
      {openAmount > 0.5 && (
        <circle cx="100" cy="70" r="2.6" fill="#f5ecd8" />
      )}
      {openAmount > 0.7 &&
        [0, 1, 2, 3].map((i) => (
          <motion.line
            key={i}
            x1={100}
            y1={70}
            x2={100 + Math.cos((i * Math.PI) / 2 + 0.4) * (20 + progress * 10)}
            y2={70 + Math.sin((i * Math.PI) / 2 + 0.4) * (14 + progress * 8)}
            stroke={tint}
            strokeOpacity={0.5}
            strokeWidth={1}
          />
        ))}
      {interactive && (
        <text x="100" y="130" textAnchor="middle" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
          {isSel ? "the witness is watching" : "tap the eye to enter the witness"}
        </text>
      )}
    </svg>
  );
}

/* ── Chakra Column: seven centres light from root upward ────────────────── */
const CHAKRA_CENTRES = [
  { id: "root", y: 118, r: 6.5, c: "#e05c5c" },
  { id: "sacral", y: 100, r: 6, c: "#e08c3c" },
  { id: "solar", y: 82, r: 5.5, c: "#e0c23c" },
  { id: "heart", y: 64, r: 5, c: "#5cb87a" },
  { id: "throat", y: 46, r: 4.5, c: "#4e9ed4" },
  { id: "third-eye", y: 30, r: 4, c: "#5b6ed4" },
  { id: "crown", y: 16, r: 3.6, c: "#a06ec4" },
];

export function ChakraColumnFigure({ progress, tint, interactive, onPart, selected }: FigureProps) {
  const lit = Math.ceil(progress * CHAKRA_CENTRES.length);
  return (
    <svg viewBox="0 0 200 140" className={interactive ? "h-32 w-full cursor-pointer" : "h-32 w-full"} aria-hidden>
      <line x1="100" y1="10" x2="100" y2="128" stroke={tint} strokeOpacity={0.28} strokeWidth={1.4} />
      {CHAKRA_CENTRES.map((c, i) => {
        const isSel = selected === c.id;
        return (
          <g key={c.id} onClick={() => interactive && onPart?.(c.id)}>
            <motion.circle
              cx="100"
              cy={c.y}
              r={c.r + (isSel ? 2 : 0)}
              fill={c.c}
              fillOpacity={isSel ? 0.95 : i < lit ? 0.85 : 0.12}
              stroke={isSel ? "#f5ecd8" : c.c}
              strokeOpacity={isSel ? 1 : 0.8}
              strokeWidth={isSel ? 1.6 : 1.2}
              className={interactive ? "cursor-pointer" : ""}
            />
            {i < lit && !isSel && (
              <motion.circle
                cx="100"
                cy={c.y}
                r={c.r + 4}
                fill="none"
                stroke={c.c}
                strokeOpacity={0.35}
                animate={{ r: [c.r + 3, c.r + 6, c.r + 3], strokeOpacity: [0.4, 0.1, 0.4] }}
                transition={{ duration: 2.6, repeat: Infinity, delay: i * 0.25 }}
              />
            )}
            {interactive && <circle cx="100" cy={c.y} r={c.r + 8} fill="transparent" />}
            {isSel && (
              <text x="116" y={c.y + 3} fill="#f5ecd8" fontSize="9" fontFamily="monospace">
                {c.id}
              </text>
            )}
          </g>
        );
      })}
      <text x="150" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {lit}/7 centres
      </text>
    </svg>
  );
}

/* ── Moon: waxing through the night's phases, stars breathing ───────────── */
export function MoonFigure({ progress, tint }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  const stars = useMemo(
    () =>
      Array.from({ length: 14 }, (_, i) => ({
        x: 12 + ((i * 37) % 176),
        y: 12 + ((i * 23) % 110),
        r: 0.8 + (i % 3) * 0.5,
        d: 2 + (i % 4),
      })),
    [],
  );
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-moon`}>
          <stop offset="0%" stopColor={tint} stopOpacity={0.95} />
          <stop offset="80%" stopColor={tint} stopOpacity={0.75} />
          <stop offset="100%" stopColor={tint} stopOpacity={0.55} />
        </radialGradient>
      </defs>
      {stars.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#f5ecd8"
          animate={{ opacity: [0.25, 0.9, 0.25] }}
          transition={{ duration: s.d, repeat: Infinity, delay: i * 0.3 }}
        />
      ))}
      <circle cx="100" cy="70" r="34" fill="#07090e" stroke={tint} strokeOpacity={0.25} />
      <motion.circle
        cx="100"
        cy="70"
        r="34"
        fill={`url(#${uid}-moon)`}
        animate={{ opacity: [0.4, 0.75, 0.4] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
      {/* shadow disc slides across to create the waxing crescent */}
      <motion.circle
        cx={100 + 68 - progress * 68}
        cy="70"
        r="34"
        fill="#07090e"
        animate={{ cx: [100 + 68 - progress * 68, 100 + 66 - progress * 68, 100 + 68 - progress * 68] }}
        transition={{ duration: 7, repeat: Infinity, ease: "easeInOut" }}
      />
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {Math.round(progress * 100)}% of the night's practice
      </text>
    </svg>
  );
}

/* ── Flame: a diya whose aura grows with every minute ───────────────────── */
export function FlameFigure({ progress, active, tint }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-flame`}>
          <stop offset="0%" stopColor="#f5ecd8" />
          <stop offset="45%" stopColor={tint} stopOpacity={0.9} />
          <stop offset="100%" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      <motion.ellipse
        cx="100"
        cy="52"
        rx={30 + progress * 26}
        ry={38 + progress * 26}
        fill={`url(#${uid}-flame)`}
        opacity={0.35 + progress * 0.45}
        animate={{ scale: [1, 1.06, 0.97, 1], y: [0, -2, 0] }}
        transition={{ duration: active ? 1.6 : 3.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <motion.path
        d="M100 28 q10 18 0 30 q-10 -12 0 -30 Z"
        fill="#f5ecd8"
        fillOpacity={0.9}
        animate={{ scaleY: [1, 1.12, 0.95, 1], x: [0, 1.5, -1.5, 0] }}
        transition={{ duration: active ? 1.1 : 2.2, repeat: Infinity, ease: "easeInOut" }}
      />
      <path d="M74 96 q26 10 52 0 l-6 10 q-20 8 -40 0 Z" fill={tint} fillOpacity={0.5} stroke={tint} strokeWidth={1} />
      <line x1="100" y1="94" x2="100" y2="99" stroke="#5a4632" strokeWidth={2} />
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {active ? "steady burn" : `${Math.round(progress * 100)}% of the offering`}
      </text>
    </svg>
  );
}

/* ── Mountain Path: a marker climbs the switchbacks ─────────────────────── */
export function MountainPathFigure({ progress, tint }: FigureProps) {
  const pathLength = 260;
  const climbed = pathLength * progress;
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <path d="M10 128 L70 44 L104 96 L138 34 L190 128 Z" fill="none" stroke={tint} strokeOpacity={0.28} strokeWidth={1.4} />
      <path
        d="M20 126 q26 -6 40 -30 q14 -24 30 -18 q20 8 32 -18 q12 -26 44 -22"
        fill="none"
        stroke={tint}
        strokeOpacity={0.35}
        strokeWidth={1.6}
        strokeDasharray="4 5"
      />
      <path
        d="M20 126 q26 -6 40 -30 q14 -24 30 -18 q20 8 32 -18 q12 -26 44 -22"
        fill="none"
        stroke={tint}
        strokeWidth={2.2}
        strokeLinecap="round"
        strokeDasharray={pathLength}
        strokeDashoffset={pathLength - climbed}
      />
      <motion.circle
        r={4.5}
        fill="#f5ecd8"
        stroke={tint}
        strokeWidth={1.2}
        animate={{
          cx: [20 + climbed * 0.55, 20 + climbed * 0.55],
          cy: [126 - climbed * 0.52, 126 - climbed * 0.52],
        }}
      />
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {Math.round(progress * 100)}% up the path
      </text>
    </svg>
  );
}

/* ── Ocean Waves: layered breathing swells ──────────────────────────────── */
export function WavesFigure({ progress, tint }: FigureProps) {
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      {[0, 1, 2, 3].map((i) => (
        <motion.path
          key={i}
          d={`M0 ${78 + i * 16} q25 ${-10 - i * 2} 50 0 t50 0 t50 0 t50 0 V140 H0 Z`}
          fill={tint}
          fillOpacity={0.1 + i * 0.06}
          animate={{ x: [0, -50, 0], y: [0, -4 - i, 0] }}
          transition={{ duration: 5 + i * 1.4, repeat: Infinity, ease: "easeInOut" }}
        />
      ))}
      <motion.circle
        cx="100"
        cy={30}
        r={10 + progress * 8}
        fill={tint}
        fillOpacity={0.5 + progress * 0.3}
        animate={{ y: [0, 4, 0] }}
        transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}
      />
    </svg>
  );
}

/* ── Tree of Life: branches and leaves appear with progress ─────────────── */
export function TreeFigure({ progress, tint }: FigureProps) {
  const leaves = useMemo(
    () =>
      Array.from({ length: 12 }, (_, i) => ({
        x: 100 + Math.cos(i * 1.9) * (22 + (i % 4) * 10),
        y: 34 + Math.sin(i * 1.9) * (12 + (i % 3) * 8),
        r: 3.5 + (i % 3),
        d: i * 0.12,
      })),
    [],
  );
  const shown = Math.ceil(progress * leaves.length);
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <path
        d="M100 128 L100 96 M100 108 q-26 -10 -34 -34 M100 100 q24 -12 30 -40 M100 92 q-14 -18 -8 -40"
        fill="none"
        stroke={tint}
        strokeOpacity={0.65}
        strokeWidth={2.6}
        strokeLinecap="round"
      />
      {leaves.map((leaf, i) => (
        <motion.circle
          key={i}
          cx={leaf.x}
          cy={leaf.y}
          r={leaf.r}
          fill={tint}
          initial={{ opacity: 0, scale: 0 }}
          animate={{ opacity: i < shown ? 0.75 : 0.06, scale: i < shown ? 1 : 0.5 }}
          transition={{ duration: 0.5, delay: leaf.d }}
        />
      ))}
      <line x1="70" y1="128" x2="130" y2="128" stroke={tint} strokeOpacity={0.35} strokeWidth={1.6} strokeLinecap="round" />
    </svg>
  );
}

/* ── Mandala: rings rotate and fill toward the centre ───────────────────── */
export function MandalaFigure({ progress, tint }: FigureProps) {
  const uid = useId().replace(/:/g, "");
  const rings = [30, 24, 18, 12];
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id={`${uid}-m`}>
          <stop offset="0%" stopColor={tint} stopOpacity={0.8} />
          <stop offset="100%" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      {rings.map((r, i) => (
        <motion.circle
          key={i}
          cx="100"
          cy="70"
          r={r + progress * 6}
          fill="none"
          stroke={tint}
          strokeOpacity={0.3 + i * 0.08}
          strokeWidth={1.2}
          strokeDasharray={`${4 + i * 2} ${3 + i}`}
          animate={{ rotate: i % 2 === 0 ? 360 : -360 }}
          transition={{ duration: 18 + i * 6, repeat: Infinity, ease: "linear" }}
          style={{ transformOrigin: "100px 70px" }}
        />
      ))}
      <circle cx="100" cy="70" r={6 + progress * 8} fill={`url(#${uid}-m)`} />
      {[0, 1, 2, 3, 4, 5].map((i) => (
        <motion.circle
          key={i}
          cx={100 + Math.cos((i / 6) * Math.PI * 2) * (18 + progress * 14)}
          cy={70 + Math.sin((i / 6) * Math.PI * 2) * (18 + progress * 14)}
          r={2.2}
          fill={tint}
          fillOpacity={0.8}
        />
      ))}
    </svg>
  );
}

/* ── Two Souls: figures face each other, a thread bridges them ──────────── */
export function TwoSoulsFigure({ progress, tint, interactive, onPart, selected }: FigureProps) {
  const pick = (part: string) => interactive && onPart?.(part);
  return (
    <svg viewBox="0 0 200 140" className={interactive ? "h-32 w-full cursor-pointer" : "h-32 w-full"} aria-hidden>
      <g onClick={() => pick("self")}>
        <circle
          cx="52"
          cy="52"
          r={selected === "self" ? 13 : 11}
          fill="none"
          stroke={selected === "self" ? "#f5ecd8" : tint}
          strokeOpacity={0.9}
          strokeWidth={selected === "self" ? 2.6 : 2}
          className={interactive ? "cursor-pointer" : ""}
        />
        <path d="M36 108 q16 -30 32 0 Z" fill={tint} fillOpacity={0.2} stroke={tint} strokeOpacity={0.6} strokeWidth={1.4} />
        {interactive && <circle cx="52" cy="70" r="24" fill="transparent" />}
        {selected === "self" && <text x="30" y="34" fill="#f5ecd8" fontSize="9" fontFamily="monospace">you</text>}
      </g>
      <g onClick={() => pick("other")}>
        <circle
          cx="148"
          cy="52"
          r={selected === "other" ? 13 : 11}
          fill="none"
          stroke={selected === "other" ? "#f5ecd8" : tint}
          strokeOpacity={0.9}
          strokeWidth={selected === "other" ? 2.6 : 2}
          className={interactive ? "cursor-pointer" : ""}
        />
        <path d="M132 108 q16 -30 32 0 Z" fill={tint} fillOpacity={0.2} stroke={tint} strokeOpacity={0.6} strokeWidth={1.4} />
        {interactive && <circle cx="148" cy="70" r="24" fill="transparent" />}
        {selected === "other" && <text x="136" y="34" fill="#f5ecd8" fontSize="9" fontFamily="monospace">them</text>}
      </g>
      <motion.path
        d={`M62 66 Q100 ${54 - progress * 16} 138 66`}
        fill="none"
        stroke={tint}
        strokeWidth={1.8}
        strokeOpacity={0.35 + progress * 0.5}
        strokeDasharray="3 4"
        animate={{ strokeDashoffset: [0, -14] }}
        transition={{ duration: 2.4, repeat: Infinity, ease: "linear" }}
      />
      <motion.circle
        r={2.6}
        fill="#f5ecd8"
        animate={{ cx: [62, 138], cy: [66, 66], opacity: [0, 1, 0] }}
        transition={{ duration: 3, repeat: Infinity, ease: "easeInOut" }}
      />
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {progress >= 1 ? "connected" : interactive ? "tap a figure" : "reaching…"}
      </text>
    </svg>
  );
}

/* ── Cosmos: drifting star field with a slow nebula swirl ───────────────── */
export function CosmosFigure({ progress, tint }: FigureProps) {
  const stars = useMemo(
    () =>
      Array.from({ length: 26 }, (_, i) => ({
        x: 8 + ((i * 43) % 184),
        y: 8 + ((i * 29) % 118),
        r: 0.7 + (i % 3) * 0.6,
        d: 1.6 + (i % 5) * 0.7,
      })),
    [],
  );
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <defs>
        <radialGradient id={`${useId().replace(/:/g, "")}-neb`}>
          <stop offset="0%" stopColor={tint} stopOpacity={0.5} />
          <stop offset="100%" stopColor={tint} stopOpacity={0} />
        </radialGradient>
      </defs>
      <motion.ellipse
        cx="100"
        cy="70"
        rx={60 + progress * 20}
        ry={30 + progress * 12}
        fill={tint}
        fillOpacity={0.08 + progress * 0.1}
        animate={{ rotate: [0, 8, 0] }}
        transition={{ duration: 12, repeat: Infinity, ease: "easeInOut" }}
      />
      {stars.map((s, i) => (
        <motion.circle
          key={i}
          cx={s.x}
          cy={s.y}
          r={s.r}
          fill="#f5ecd8"
          animate={{ opacity: [0.2, 0.85, 0.2] }}
          transition={{ duration: s.d, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
      <text x="14" y="132" fill={tint} fillOpacity={0.55} fontSize="9" fontFamily="monospace">
        {Math.round(progress * 100)}% across the field
      </text>
    </svg>
  );
}

/* ── Sun–Moon dial: a marker swings between day and night ───────────────── */
export function SunMoonDialFigure({ progress, tint }: FigureProps) {
  const angle = -Math.PI * 0.85 + progress * Math.PI * 1.7;
  const cx = 100 + Math.cos(angle) * 44;
  const cy = 86 + Math.sin(angle) * -30;
  const isDay = progress > 0.5;
  return (
    <svg viewBox="0 0 200 140" className="h-32 w-full" aria-hidden>
      <path d="M40 96 q60 -72 120 0" fill="none" stroke={tint} strokeOpacity={0.3} strokeWidth={1.4} strokeDasharray="3 4" />
      <circle cx="40" cy="96" r="9" fill="#f5ecd8" fillOpacity={0.85} />
      <circle cx="160" cy="96" r="9" fill="#07090e" stroke={tint} strokeOpacity={0.6} strokeWidth={1.4} />
      <motion.circle
        cx={cx}
        cy={cy}
        r={11}
        fill={isDay ? "#f0cd7a" : "#c9cef0"}
        stroke={tint}
        strokeWidth={1.4}
        animate={{ opacity: [0.8, 1, 0.8] }}
        transition={{ duration: 3, repeat: Infinity }}
      />
      {isDay &&
        [0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
          <line
            key={i}
            x1={cx + Math.cos((i / 8) * Math.PI * 2) * 15}
            y1={cy + Math.sin((i / 8) * Math.PI * 2) * 15}
            x2={cx + Math.cos((i / 8) * Math.PI * 2) * 20}
            y2={cy + Math.sin((i / 8) * Math.PI * 2) * 20}
            stroke={tint}
            strokeOpacity={0.6}
            strokeWidth={1.2}
          />
        ))}
      <line x1="20" y1="106" x2="180" y2="106" stroke={tint} strokeOpacity={0.3} strokeWidth={1.4} />
    </svg>
  );
}

const reduced = typeof useReducedMotion === "function";
void reduced;
