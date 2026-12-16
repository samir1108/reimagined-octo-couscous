/**
 * InnerWeatherWidget — build your emotional climate as weather
 * (upgrades emotion_noticing_emotion from a chip-picker to a living scene).
 *
 * Sky condition, intensity and energy sliders reshape a pure-CSS/DOM
 * landscape live: gradient sky, drifting cloud blobs, falling rain when
 * the weather turns, a low sun when clear. The snapshot is the data —
 * condition + intensity + energy as self-reported climate, saved as the
 * step payload for the Twin.
 */
import { useMemo, useRef, useState } from "react";
import { motion } from "framer-motion";
import { Camera } from "lucide-react";

const CONDITIONS = [
  { id: "clear", label: "Clear" },
  { id: "cloud", label: "Clouded" },
  { id: "rain", label: "Rain" },
  { id: "storm", label: "Storm" },
  { id: "fog", label: "Fog" },
] as const;

type Condition = (typeof CONDITIONS)[number]["id"];

const SKY: Record<Condition, [string, string]> = {
  clear: ["#16283f", "#2a3f5c"],
  cloud: ["#1c2230", "#252c3d"],
  rain: ["#131a26", "#1a2230"],
  storm: ["#0e0f18", "#171422"],
  fog: ["#20242c", "#2b2f38"],
};

interface Props {
  prompt?: string;
  onComplete: (payload: Record<string, unknown>) => void;
}

export function InnerWeatherWidget({ prompt, onComplete }: Props) {
  const [condition, setCondition] = useState<Condition>("cloud");
  const [intensity, setIntensity] = useState(5);
  const [energy, setEnergy] = useState(5);
  const startedRef = useRef(Date.now());

  const drops = useMemo(
    () => (condition === "storm" ? 22 : condition === "rain" ? 14 : 0),
    [condition],
  );
  const rainDrops = useMemo(
    () =>
      Array.from({ length: drops }, (_, i) => ({
        id: i,
        left: `${(i * 37 + 11) % 96}%`,
        delay: (i % 9) * 0.18,
        dur: `${0.7 + (i % 5) * 0.12}s`,
        len: 12 + (i % 4) * 4,
      })),
    [drops],
  );
  const clouds = useMemo(
    () =>
      Array.from({ length: condition === "fog" ? 5 : condition === "cloud" ? 4 : 3 }, (_, i) => ({
        id: i,
        top: `${10 + (i * 17) % 34}%`,
        w: 120 + ((i * 53) % 90),
        drift: 26 + (i % 3) * 14,
        dur: 14 + (i % 4) * 5,
        delay: i * 1.7,
      })),
    [condition],
  );

  const finish = () => {
    onComplete({
      condition,
      intensity,
      energy,
      durationSec: Math.round((Date.now() - startedRef.current) / 1000),
    });
  };

  return (
    <div className="w-full space-y-4">
      {prompt && (
        <p className="text-sm text-muted-foreground font-body leading-relaxed text-center px-2">{prompt}</p>
      )}

      {/* Living scene */}
      <div
        className="relative h-48 sm:h-56 overflow-hidden rounded-3xl border border-border/30 transition-[background] duration-700"
        style={{
          background: `linear-gradient(180deg, ${SKY[condition][0]} 0%, ${SKY[condition][1]} 100%)`,
        }}
        aria-label={`Inner weather scene: ${condition}`}
      >
        {(condition === "clear" || condition === "fog") && (
          <div
            aria-hidden
            className="absolute rounded-full"
            style={{
              right: "12%",
              top: "16%",
              width: 44 + energy * 4,
              height: 44 + energy * 4,
              background:
                "radial-gradient(circle, rgba(240,205,122,0.95) 0%, rgba(240,205,122,0.25) 45%, transparent 70%)",
            }}
          />
        )}

        {condition !== "clear" &&
          clouds.map((c) => (
            <motion.div
              key={c.id}
              aria-hidden
              className="absolute rounded-full"
              style={{
                top: c.top,
                left: "6%",
                width: c.w + intensity * 6,
                height: (c.w + intensity * 6) * 0.42,
                background: "radial-gradient(ellipse, rgba(150,160,185,0.35) 0%, transparent 70%)",
                filter: "blur(6px)",
              }}
              animate={{ x: [0, c.drift, 0] }}
              transition={{ duration: c.dur, repeat: Infinity, ease: "easeInOut", delay: c.delay }}
            />
          ))}

        {rainDrops.map((d) => (
          <motion.span
            key={d.id}
            aria-hidden
            className="absolute top-0 w-px rounded-full"
            style={{
              left: d.left,
              height: d.len,
              background: condition === "storm" ? "rgba(160,190,255,0.55)" : "rgba(140,170,220,0.4)",
            }}
            animate={{ y: [-12, 230] }}
            transition={{ duration: parseFloat(d.dur), repeat: Infinity, ease: "linear", delay: d.delay }}
          />
        ))}

        {condition === "storm" && (
          <motion.div
            aria-hidden
            className="absolute inset-0 bg-white"
            animate={{ opacity: [0, 0, 0.14, 0, 0.08, 0] }}
            transition={{ duration: 3.4, repeat: Infinity, times: [0, 0.55, 0.6, 0.68, 0.74, 1] }}
          />
        )}

        <p className="absolute bottom-2.5 left-3.5 text-[10px] font-body text-white/50">
          your inner weather — live
        </p>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        <div className="flex flex-wrap justify-center gap-1.5" role="group" aria-label="Sky condition">
          {CONDITIONS.map((c) => (
            <button
              key={c.id}
              type="button"
              onClick={() => setCondition(c.id)}
              aria-pressed={condition === c.id}
              className={`rounded-full border px-3 py-1.5 text-[11px] font-display transition-colors ${
                condition === c.id
                  ? "border-primary/45 bg-primary/12 text-primary"
                  : "border-border/30 text-muted-foreground hover:text-foreground"
              }`}
            >
              {c.label}
            </button>
          ))}
        </div>

        <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70 font-display">
              Intensity · {intensity}
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={intensity}
              onChange={(e) => setIntensity(Number(e.target.value))}
              aria-label="Weather intensity"
              className="w-full accent-[hsl(var(--primary))]"
            />
            <span className="flex justify-between text-[9px] text-muted-foreground/60 font-body">
              <span>whisper</span>
              <span>alarm</span>
            </span>
          </label>
          <label className="block">
            <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70 font-display">
              Energy · {energy}
            </span>
            <input
              type="range"
              min={1}
              max={10}
              value={energy}
              onChange={(e) => setEnergy(Number(e.target.value))}
              aria-label="Energy"
              className="w-full accent-[hsl(var(--primary))]"
            />
            <span className="flex justify-between text-[9px] text-muted-foreground/60 font-body">
              <span>drained</span>
              <span>charged</span>
            </span>
          </label>
        </div>

        <div className="flex justify-center">
          <button
            type="button"
            onClick={finish}
            className="inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-xs font-display font-semibold text-primary-foreground hover:opacity-90 transition-opacity"
          >
            <Camera className="h-3.5 w-3.5" /> Snapshot this weather →
          </button>
        </div>
      </div>
    </div>
  );
}
