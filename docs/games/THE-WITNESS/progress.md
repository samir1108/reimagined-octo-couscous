# THE WITNESS — chat progress

| Chat | Status | Files | Notes |
|---|---|---|---|
| W-01 | done | docs/games/THE-WITNESS/AUDIT.md | engine audit complete |
| W-02 | done | src/games/witness/*, src/test/witnessArchitecture.test.ts | module tree + canonical types + constants |
| W-03 | done | supabase/migrations/20270102120000_witness_game.sql | 8 tables + view + RLS + 2 idempotent RPCs applied to prod |
| W-04 | done | src/games/witness/engine/*, src/test/witnessKernel.test.ts | rng, ticker, input, reduced-motion hook, audio bus |
| W-05 | done | src/App.tsx, src/pages/Games.tsx, src/games/witness/ui/WitnessEntry.tsx | route /app/games/witness + discovery card + entry screen |
| W-06 | done | src/games/witness/state/machine.ts, src/test/witnessMachine.test.ts | 7-screen reducer + titles |
| W-07 | done | src/games/witness/state/store.ts, sync.ts, src/test/witnessStore.test.ts | local-first store + supabase sync + world unlock rules |
| W-08 | done | src/games/witness/ui/{WorldMap,WitnessPath,WitnessEntry}.tsx, worldMeta.ts | 7-world map with unlock states + route /app/games/witness/path |
| W-09 | done | src/games/witness/worlds/{worldAtmosphere,WitnessCanvas}.tsx, src/test/witnessWorlds3d.test.ts | per-world R3F canvas: drift, lights, fog, particles, 7 motifs, WebGL fallback |
| W-10 | done | src/games/witness/engine/objects.ts, src/test/witnessObjects.test.ts | deterministic spawner, motion curves, lifetime, hitTest, nearestObject |
| W-11 | done | src/games/witness/engine/task.ts, src/test/witnessTask.test.ts | ObservationTaskDef/State + hit/miss/expire feedback contract |
| W-12 | done | src/games/witness/engine/hints.ts, src/test/witnessHints.test.ts | progressive hints (manual + auto on time/misses) |
| W-13 | done | src/games/witness/engine/scoring.ts, src/test/witnessScoring.test.ts | score breakdown, stars, attempt result builder |
| W-14 | done | src/games/witness/engine/difficulty.ts, src/test/witnessDifficulty.test.ts | adaptive tier engine + manual override + profiles |
| W-15 | done | src/games/witness/levels/schema.ts, src/test/witnessLevelSchema.test.ts | level validator + 7x15 contract checks |
| W-16 | done | src/games/witness/integrate/telemetry.ts, src/test/witnessTelemetry.test.ts | typed events + offline queue + flush to game_witness_events |
