# THE WITNESS — Phase 01 Architecture Audit (W-01)

_Part of `docs/games/THE-WITNESS/PLAN.md` · 2026-01-02_

## 1. What already exists (reuse — do not duplicate)

| Concern | Existing asset | How THE WITNESS uses it |
|---|---|---|
| Auth | `useAuthReady`, Supabase auth JWT | gate the game; adapters only |
| Profile / state | `useConsciousnessEngine`, `user_consciousness_profile` | read-only context for difficulty & reflections |
| Karma | `useKarma`, karma tables | reward adapter calls existing service, never a new ledger |
| V-Level | `src/lib/mirror/vlevel.ts` | evidence adapter; game never writes V-Level |
| Mirrors | `src/lib/mirror/*` (loops, psyche, capacities, confirmations, insights, timeline) | evidence records with confidence + source |
| Analytics | `src/lib/analytics`, `src/lib/telemetry` | typed events, no PII |
| Session engine | `src/lib/session-shell/*` | after-world reflection can seed a sitting |
| Orb | `src/components/orb/ConsciousnessOrbCanvas.tsx` (R3F) | shared orb visual language |
| Navigation | `src/App.tsx` nested routes under `/app` | new route `/app/games/witness` |
| 2D game kernel | `src/arcade/kernel/{prng,kit,types}.ts` | deterministic RNG + progress store pattern |
| 3D layer | `three`, `@react-three/fiber`, `@react-three/drei`, 120-scene ambient registry | world backdrops, particles, lighting |
| Persistence | Supabase Postgres + RLS | witness tables (W-03) |

## 2. Gaps (build these)

- No 3D puzzle gameplay engine (arcade kernel is Canvas 2D only).
- No level/content schema for structured worlds and 105 levels.
- No adaptive difficulty engine.
- No persist-sync progress layer beyond localStorage.
- No per-game analytics events or reward idempotency.

## 3. Chosen architecture

```
src/games/witness/
  engine/        kernel (rng, loop, input), scene clock, adaptive difficulty
  mechanics/     12 mechanic primitives (one file each)
  worlds/        7 world scene components (R3F)
  levels/        level definitions + validators (105)
  state/         progress store, persistence, sync
  ui/            screens & overlays (DOM, mobile-first)
  integrate/     karma, v-level, mirrors, analytics adapters
  audio/         ambience + cue bus
```

Rendering: R3F `<Canvas>` for the world (particles, camera drift, lights) with a DOM overlay for
interaction targets and HUD; reduced-motion renders a static composition. Deterministic seeds per
level so a replay reproduces the same sequence. No new dependencies.

## 4. Non-negotiables

- No second karma / v-level / mirror engine — adapters call the existing ones.
- Gameplay performance is never labelled as consciousness measurement.
- All progression is local-first and sync-safe; rewards idempotent by attempt id.
