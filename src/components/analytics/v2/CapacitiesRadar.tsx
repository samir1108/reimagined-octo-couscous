import { motion } from "framer-motion";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer, Tooltip,
} from "recharts";
import type { CapacityReading } from "@/lib/mirror";

const SHORT: Record<string, string> = {
  presence: "Presence",
  observation: "Observation",
  attention: "Attention",
  "emotional-mastery": "Emotion",
  "self-inquiry": "Inquiry",
  release: "Release",
  connection: "Connection",
  purpose: "Purpose",
  embodiment: "Embodied",
  resilience: "Resilience",
  compassion: "Compassion",
  wisdom: "Wisdom",
};

export default function CapacitiesRadar({ capacities }: { capacities: CapacityReading[] }) {
  const known = capacities.filter((c) => c.score !== null);
  const unknown = capacities.filter((c) => c.score === null);

  const data = known.map((c) => ({
    subject: SHORT[c.key] || c.label,
    score: c.score,
    full: 100,
  }));

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-5">
      <div className="md:col-span-3 h-[280px]">
        {data.length >= 3 ? (
          <ResponsiveContainer width="100%" height="100%">
            <RadarChart data={data} outerRadius="72%">
              <PolarGrid stroke="hsl(var(--border))" strokeOpacity={0.7} />
              <PolarAngleAxis dataKey="subject" tick={{ fontSize: 10, fill: "hsl(var(--muted-foreground))" }} />
              <PolarRadiusAxis domain={[0, 100]} tick={false} axisLine={false} />
              <Tooltip
                contentStyle={{
                  backgroundColor: "hsl(var(--card))",
                  border: "1px solid hsl(var(--border))",
                  borderRadius: "14px",
                  fontSize: "12px",
                }}
                formatter={(value: any) => [`${value}/100`, "Estimated"]}
              />
              <Radar
                dataKey="score"
                stroke="hsl(var(--primary))"
                strokeWidth={2}
                fill="hsl(var(--primary))"
                fillOpacity={0.22}
              />
            </RadarChart>
          </ResponsiveContainer>
        ) : (
          <div className="h-full grid place-items-center text-center px-4">
            <p className="text-sm text-muted-foreground">
              {data.length === 0
                ? "Your capacity map will appear after your foundation reading."
                : "Not enough capacities measured yet to draw the map."}
            </p>
          </div>
        )}
      </div>

      <div className="md:col-span-2 space-y-1.5">
        {known.map((c, i) => (
          <motion.div
            key={c.key}
            initial={{ opacity: 0, x: 8 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: i * 0.03 }}
            className="flex items-center gap-2.5 rounded-xl border border-border/30 bg-background/25 px-3 py-2"
          >
            <span className="text-[11.5px] font-display text-foreground/90 flex-1 truncate">{c.label}</span>
            <div className="w-16 h-1 rounded-full bg-muted/40 overflow-hidden">
              <div
                className={`h-full rounded-full ${
                  c.state === "strong"
                    ? "bg-emerald-400/80"
                    : c.state === "steady"
                      ? "bg-primary/70"
                      : "bg-amber-400/70"
                }`}
                style={{ width: `${c.score}%` }}
              />
            </div>
            <span className="text-[11px] tabular-nums text-muted-foreground w-8 text-right">{c.score}</span>
          </motion.div>
        ))}
        {unknown.length > 0 && (
          <p className="pt-1 text-[10.5px] text-muted-foreground/60 leading-relaxed">
            Not enough evidence yet: {unknown.map((u) => u.label).join(", ")}.
          </p>
        )}
      </div>
    </div>
  );
}
