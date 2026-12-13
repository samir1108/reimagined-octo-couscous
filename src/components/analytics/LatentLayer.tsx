import { motion } from "framer-motion";
import { useTwinReading } from "@/hooks/useTwinReading";
import { latentView } from "@/lib/intelligence/latentVars";

const spring = { type: "spring", stiffness: 300, damping: 30 } as const;

/**
 * Undercurrents — the latent layer (HISE Phase 4 surface).
 *
 * Tendencies beneath the tracked dimensions (rumination, flexibility,
 * curiosity, alignment…), derived from the same Twin beliefs every other
 * surface reads. Quiet by design: below the evidence floor a row shows
 * nothing rather than a guessed number, and with no evidence at all the
 * whole panel says so plainly.
 */
export function LatentLayer() {
  const { twin } = useTwinReading();
  const readings = twin ? latentView(twin) : [];
  const anyScore = readings.some((r) => r.score != null);

  return (
    <div className="space-y-6">
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={spring}>
        <h2 className="text-lg font-display font-bold text-foreground">Undercurrents</h2>
        <p className="text-sm text-muted-foreground font-body">
          Tendencies beneath your tracked dimensions — derived from the same evidence, never scored separately.
        </p>
        <p className="text-[10px] text-muted-foreground/70 font-body italic mt-1">
          Working proxies for reflection, derived from your Twin&apos;s evidence — not clinical measures.
        </p>
      </motion.div>

      {anyScore ? (
        <div className="space-y-2">
          {readings.map((reading, i) => (
            <motion.div
              key={reading.id}
              className="glass-card rounded-xl p-3"
              initial={{ opacity: 0, x: -20 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ ...spring, delay: i * 0.04 }}
              title={reading.note}
            >
              <div className="flex items-center gap-3">
                <div className="flex-1 space-y-1">
                  <span className="text-xs font-display font-medium text-foreground">{reading.label}</span>
                  <div className="h-1.5 bg-muted rounded-full overflow-hidden">
                    <motion.div
                      className="h-full rounded-full bg-primary/70"
                      initial={{ width: 0 }}
                      animate={{ width: reading.score != null ? `${Math.max(4, reading.score * 100)}%` : "0%" }}
                      transition={{ duration: 0.8, delay: i * 0.04 }}
                    />
                  </div>
                  <p className="text-[9px] text-muted-foreground/70 font-body">
                    from {reading.basis.join(" · ")}
                  </p>
                </div>
                <span className="text-xs font-display font-bold text-foreground w-10 text-right">
                  {reading.score != null ? `${Math.round(reading.score * 100)}%` : "—"}
                </span>
              </div>
            </motion.div>
          ))}
        </div>
      ) : (
        <motion.div
          className="glass-card rounded-2xl p-6 text-center"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
        >
          <p className="text-sm text-muted-foreground font-body">
            Not enough evidence yet. Tendencies appear here as your Twin learns from
            journals, sessions, games and assessments — quiet until the evidence is real.
          </p>
        </motion.div>
      )}
    </div>
  );
}
