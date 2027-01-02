import { Check, Lock, Star } from "lucide-react";
import { WITNESS_WORLDS, LEVELS_PER_WORLD } from "../constants";
import { WITNESS_WORLD_META } from "../worldMeta";
import type { WitnessProgress, WitnessWorldId } from "../types";

export interface WorldMapProps {
  progress: WitnessProgress;
  onOpen: (world: WitnessWorldId) => void;
}

export function WorldMap({ progress, onOpen }: WorldMapProps) {
  return (
    <ol className="space-y-3" aria-label="The seven worlds">
      {WITNESS_WORLDS.map((id, i) => {
        const meta = WITNESS_WORLD_META[id];
        const wp = progress.worlds[id];
        const unlocked = wp?.unlocked ?? i === 0;
        const completed = wp?.completedCount ?? 0;
        const pct = Math.round((completed / LEVELS_PER_WORLD) * 100);
        const mastery = wp?.masteryCleared ?? false;

        return (
          <li key={id}>
            <button
              type="button"
              disabled={!unlocked}
              onClick={() => onOpen(id)}
              aria-label={`${meta.name}${unlocked ? `, ${completed} of ${LEVELS_PER_WORLD} thresholds cleared` : ", locked"}`}
              className={`group flex w-full items-center gap-4 rounded-2xl border p-4 text-left transition focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300/50 ${
                unlocked
                  ? "border-white/10 bg-white/[0.04] hover:border-amber-300/40 hover:bg-white/[0.07]"
                  : "cursor-not-allowed border-white/5 bg-white/[0.015] opacity-60"
              }`}
            >
              <span
                aria-hidden="true"
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full text-[13px] tracking-[0.08em]"
                style={{
                  background: unlocked ? `${meta.accent}22` : "rgba(255,255,255,0.04)",
                  color: unlocked ? meta.accent : "rgba(255,255,255,0.35)",
                  boxShadow: unlocked ? `0 0 24px -8px ${meta.accent}` : undefined,
                }}
              >
                0{i + 1}
              </span>

              <span className="min-w-0 flex-1">
                <span className="flex items-center gap-2">
                  <span className="truncate font-display text-[17px] tracking-tight text-white">
                    {meta.name}
                  </span>
                  {mastery ? (
                    <Check className="h-3.5 w-3.5 shrink-0 text-amber-300" aria-label="Mastery cleared" />
                  ) : null}
                </span>
                <span className="mt-0.5 block truncate text-[12px] text-white/45">
                  {unlocked ? meta.line : "Complete the previous world to open this one."}
                </span>
                {unlocked ? (
                  <span className="mt-2 flex items-center gap-2">
                    <span className="h-1 w-full max-w-[160px] overflow-hidden rounded-full bg-white/10">
                      <span
                        className="block h-full rounded-full"
                        style={{ width: `${pct}%`, background: meta.accent }}
                      />
                    </span>
                    <span className="text-[10px] uppercase tracking-[0.18em] text-white/45">
                      {completed}/{LEVELS_PER_WORLD}
                    </span>
                    <Star
                      className={`h-3 w-3 ${mastery ? "text-amber-300" : "text-white/15"}`}
                      aria-hidden
                    />
                  </span>
                ) : null}
              </span>

              {unlocked ? (
                <span className="shrink-0 text-[11px] uppercase tracking-[0.2em] text-white/40 transition group-hover:text-amber-200/80">
                  Enter
                </span>
              ) : (
                <Lock className="h-4 w-4 shrink-0 text-white/25" aria-hidden />
              )}
            </button>
          </li>
        );
      })}
    </ol>
  );
}

export default WorldMap;
