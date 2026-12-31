import { motion } from "framer-motion";
import { format, parseISO } from "date-fns";
import {
  LineChart, Line, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid,
} from "recharts";
import { TrendingUp, TrendingDown, Minus, CalendarDays } from "lucide-react";
import type { JourneyWindow, VLevelReading } from "@/lib/mirror";

const EASE = [0.16, 1, 0.3, 1] as const;

function fmt(at?: string): string {
  if (!at) return "";
  try {
    return format(parseISO(at), "d MMM");
  } catch {
    return "";
  }
}

export default function EvolutionTimeline({
  vlevel,
  journey,
}: {
  vlevel: VLevelReading;
  journey: JourneyWindow[];
}) {
  const history = vlevel.history.filter((h) => h.at);
  const chartData = history.map((h) => ({
    at: fmt(h.at),
    value: Number(h.value.toFixed(2)),
  }));

  const dir = vlevel.change.direction;
  const DirIcon = dir === "rising" ? TrendingUp : dir === "falling" ? TrendingDown : Minus;

  return (
    <div className="space-y-4">
      <motion.div
        initial={{ opacity: 0, y: 14 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.55, ease: EASE }}
        className="glass-card rounded-3xl border border-border/40 p-5"
      >
        <div className="flex items-start justify-between gap-3">
          <div>
            <p className="eyebrow text-muted-foreground/80">Your journey</p>
            <h3 className="mt-1.5 font-editorial text-[22px] leading-tight text-foreground">
              How you have been changing
            </h3>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[10px] font-display ${
              dir === "rising"
                ? "border-emerald-400/25 text-emerald-300"
                : dir === "falling"
                  ? "border-amber-400/25 text-amber-300"
                  : "border-border/40 text-muted-foreground"
            }`}
          >
            <DirIcon className="w-3.5 h-3.5" />
            {dir === "rising" ? "Rising" : dir === "falling" ? "Dipping" : "Steady"}
          </span>
        </div>

        <div className="mt-4 h-[190px] -ml-2">
          {chartData.length >= 2 ? (
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 8, right: 10, left: -16, bottom: 0 }}>
                <defs>
                  <linearGradient id="vlevelLine" x1="0" y1="0" x2="1" y2="0">
                    <stop offset="0%" stopColor="hsl(var(--primary))" stopOpacity={0.5} />
                    <stop offset="100%" stopColor="hsl(var(--primary))" stopOpacity={1} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(var(--border))" opacity={0.25} vertical={false} />
                <XAxis dataKey="at" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} tickLine={false} axisLine={false} />
                <YAxis
                  domain={["dataMin - 0.3", "dataMax + 0.3"]}
                  tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }}
                  tickLine={false}
                  axisLine={false}
                  width={40}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "hsl(var(--card))",
                    border: "1px solid hsl(var(--border))",
                    borderRadius: "14px",
                    fontSize: "12px",
                  }}
                  formatter={(value: any) => [`${value}`, "V-Level"]}
                />
                <Line
                  type="monotone"
                  dataKey="value"
                  stroke="url(#vlevelLine)"
                  strokeWidth={2.4}
                  dot={{ r: 2.5, fill: "hsl(var(--primary))", strokeWidth: 0 }}
                  activeDot={{ r: 4 }}
                />
              </LineChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-full grid place-items-center px-6 text-center">
              <p className="text-[12.5px] text-muted-foreground leading-relaxed">
                {history.length === 0
                  ? "A trajectory will appear after a few readings. One sitting is the first point."
                  : "One reading so far. The next few will draw your line."}
              </p>
            </div>
          )}
        </div>

        <div className="mt-3 pt-3 border-t border-border/40 flex flex-wrap items-center gap-x-5 gap-y-1 text-[11px] text-muted-foreground">
          <span className="inline-flex items-center gap-1.5">
            <CalendarDays className="w-3.5 h-3.5 text-primary/70" />
            {vlevel.change.observations || vlevel.observations} reading{vlevel.change.observations === 1 ? "" : "s"}
          </span>
          {vlevel.change.meaningful && (
            <span>
              Change <span className="text-foreground/85">{vlevel.change.delta > 0 ? "+" : ""}{vlevel.change.delta.toFixed(2)}</span> — beyond recent noise.
            </span>
          )}
          {!vlevel.change.meaningful && history.length >= 2 && (
            <span>Movement is still inside the normal wobble — no verdict yet.</span>
          )}
        </div>
      </motion.div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
        {journey.map((w) => (
          <motion.div
            key={w.key}
            initial={{ opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.45, ease: EASE }}
            className="glass-card rounded-2xl border border-border/35 p-3.5"
          >
            <p className="text-[9.5px] font-display uppercase tracking-[0.2em] text-muted-foreground/70">
              {w.label}
            </p>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="font-display text-[22px] font-bold text-foreground tabular-nums leading-none">
                {w.activeDays}
              </span>
              <span className="text-[10px] text-muted-foreground">active days</span>
            </div>
            <div className="mt-2 flex items-center gap-2.5 text-[10.5px] text-muted-foreground">
              <span>{w.sessions} sitting{w.sessions === 1 ? "" : "s"}</span>
              <span>·</span>
              <span>{w.journals} journal{w.journals === 1 ? "" : "s"}</span>
            </div>
            <p className="mt-2 text-[10px] leading-relaxed text-muted-foreground/70 line-clamp-2">{w.note}</p>
          </motion.div>
        ))}
      </div>
    </div>
  );
}
