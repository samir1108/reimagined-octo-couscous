# THE WITNESS — BUILD PLAN (63 chats)

**Source spec:** `docs/games/THE-WITNESS/SPEC.md` (the 15-section master prompt).
**Audit:** `docs/games/THE-WITNESS/AUDIT.md` (W-01 result).
**Machine-readable:** `docs/games/THE-WITNESS/witness-chats.json`.

| # | Phase | Title | Scope |
|---|---|---|---|
| W-01 | A — Audit & architecture | Repository & engine audit | `docs/games/THE-WITNESS/AUDIT.md` |
| W-02 | A — Audit & architecture | Game module architecture | `src/games/witness/` |
| W-03 | A — Audit & architecture | Data model & migrations | `supabase/migrations/` |
| W-04 | A — Audit & architecture | Kernel | `src/games/witness/engine/` |
| W-05 | B — Entry & shell | Route & discovery card | `src/App.tsx` |
| W-06 | B — Entry & shell | Screen state machine | `src/games/witness/state/` |
| W-07 | B — Entry & shell | Persistence store & sync | `src/games/witness/state/` |
| W-08 | B — Entry & shell | World map shell | `src/games/witness/ui/` |
| W-09 | C — Gameplay engine | 3D world layer | `src/games/witness/worlds/` |
| W-10 | C — Gameplay engine | Object & spawner system | `src/games/witness/engine/` |
| W-11 | C — Gameplay engine | Observation task framework | `src/games/witness/engine/` |
| W-12 | C — Gameplay engine | Hint system | `src/games/witness/engine/` |
| W-13 | C — Gameplay engine | Scoring & completion | `src/games/witness/engine/` |
| W-14 | C — Gameplay engine | Adaptive difficulty | `src/games/witness/engine/` |
| W-15 | C — Gameplay engine | Level schema & validator | `src/games/witness/levels/` |
| W-16 | C — Gameplay engine | Telemetry events | `src/games/witness/integrate/` |
| W-17 | D — 12 observation mechanics | M01 Moving thoughts | `src/games/witness/mechanics/m01.ts` |
| W-18 | D — 12 observation mechanics | M02 Pattern observation | `src/games/witness/mechanics/m02.ts` |
| W-19 | D — 12 observation mechanics | M03 Distraction resistance | `src/games/witness/mechanics/m03.ts` |
| W-20 | D — 12 observation mechanics | M04 Emotional weather | `src/games/witness/mechanics/m04.ts` |
| W-21 | D — 12 observation mechanics | M05 Perspective shift | `src/games/witness/mechanics/m05.ts` |
| W-22 | D — 12 observation mechanics | M06 Memory observation | `src/games/witness/mechanics/m06.ts` |
| W-23 | D — 12 observation mechanics | M07 Silent discovery | `src/games/witness/mechanics/m07.ts` |
| W-24 | D — 12 observation mechanics | M08 Multi-object tracking | `src/games/witness/mechanics/m08.ts` |
| W-25 | D — 12 observation mechanics | M09 Change detection | `src/games/witness/mechanics/m09.ts` |
| W-26 | D — 12 observation mechanics | M10 Reaction vs response | `src/games/witness/mechanics/m10.ts` |
| W-27 | D — 12 observation mechanics | M11 Attention switching | `src/games/witness/mechanics/m11.ts` |
| W-28 | D — 12 observation mechanics | M12 Meta-observation | `src/games/witness/mechanics/m12.ts` |
| W-29 | E — 7 worlds (visual builds) | World 01 — The Arrival | `src/games/witness/worlds/arrival.tsx` |
| W-30 | E — 7 worlds (visual builds) | World 02 — The Thought Garden | `src/games/witness/worlds/garden.tsx` |
| W-31 | E — 7 worlds (visual builds) | World 03 — The Emotion Sea | `src/games/witness/worlds/sea.tsx` |
| W-32 | E — 7 worlds (visual builds) | World 04 — The Distraction Maze | `src/games/witness/worlds/maze.tsx` |
| W-33 | E — 7 worlds (visual builds) | World 05 — The Mirror Chamber | `src/games/witness/worlds/mirror.tsx` |
| W-34 | E — 7 worlds (visual builds) | World 06 — The Silence Valley | `src/games/witness/worlds/valley.tsx` |
| W-35 | E — 7 worlds (visual builds) | World 07 — The Witness Sanctuary | `src/games/witness/worlds/sanctuary.tsx` |
| W-36 | F — Level content — 105 levels | World 01 levels (15) | `src/games/witness/levels/world01.ts` |
| W-37 | F — Level content — 105 levels | World 02 levels (15) | `src/games/witness/levels/world02.ts` |
| W-38 | F — Level content — 105 levels | World 03 levels (15) | `src/games/witness/levels/world03.ts` |
| W-39 | F — Level content — 105 levels | World 04 levels (15) | `src/games/witness/levels/world04.ts` |
| W-40 | F — Level content — 105 levels | World 05 levels (15) | `src/games/witness/levels/world05.ts` |
| W-41 | F — Level content — 105 levels | World 06 levels (15) | `src/games/witness/levels/world06.ts` |
| W-42 | F — Level content — 105 levels | World 07 levels (15) | `src/games/witness/levels/world07.ts` |
| W-43 | G — Progression | Path of the Witness | `src/games/witness/state/progression.ts` |
| W-44 | G — Progression | Unlocks & gating | `src/games/witness/state/` |
| W-45 | G — Progression | Collectibles & story fragments | `src/games/witness/levels/` |
| W-46 | G — Progression | Cosmetic variations & replay modes | `src/games/witness/worlds/` |
| W-47 | H — UX screens | Discovery + introduction + cinematic opening | `src/games/witness/ui/` |
| W-48 | H — UX screens | World select + world intro | `src/games/witness/ui/` |
| W-49 | H — UX screens | Level select | `src/games/witness/ui/` |
| W-50 | H — UX screens | Gameplay HUD + pause | `src/games/witness/ui/` |
| W-51 | H — UX screens | Completion + reward reveal | `src/games/witness/ui/` |
| W-52 | H — UX screens | Reflection screen | `src/games/witness/ui/` |
| W-53 | H — UX screens | Progression map + stats + settings | `src/games/witness/ui/` |
| W-54 | I — Audio & animation | Ambience & cue engine | `src/games/witness/audio/` |
| W-55 | I — Audio & animation | Motion system | `src/games/witness/worlds/` |
| W-56 | I — Audio & animation | Audio/motion settings | `src/games/witness/ui/` |
| W-57 | J — ConsciousOS integration | Karma adapter | `src/games/witness/integrate/karma.ts` |
| W-58 | J — ConsciousOS integration | V-level & H-level evidence | `src/games/witness/integrate/` |
| W-59 | J — ConsciousOS integration | Mirrors adapter | `src/games/witness/integrate/` |
| W-60 | J — ConsciousOS integration | Analytics & reflection bridge | `src/games/witness/integrate/` |
| W-61 | K — QA, accessibility, release | Accessibility pass | `src/games/witness/` |
| W-62 | K — QA, accessibility, release | Test suites & performance | `src/test/` |
| W-63 | K — QA, accessibility, release | Release & post-launch | `docs/games/THE-WITNESS/` |

---

## Phase A — Audit & architecture

### W-01 — Repository & engine audit

- **Goal:** Audit auth, profile, karma, v-level, h-level, mirrors, analytics, session engine, orb, nav, arcade kernel, three layer.
- **Scope:** `docs/games/THE-WITNESS/AUDIT.md`
- **Depends on:** —

```text
You are chat W-01 — "Repository & engine audit" — in THE WITNESS build plan.

Goal: Audit auth, profile, karma, v-level, h-level, mirrors, analytics, session engine, orb, nav, arcade kernel, three layer.
Scope: docs/games/THE-WITNESS/AUDIT.md
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-01).
Depends on: none (first chat).

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-02 — Game module architecture

- **Goal:** Create src/games/witness/ module tree and public API.
- **Scope:** `src/games/witness/`
- **Depends on:** W-01

```text
You are chat W-02 — "Game module architecture" — in THE WITNESS build plan.

Goal: Create src/games/witness/ module tree and public API.
Scope: src/games/witness/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-02).
Depends on: W-01.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-03 — Data model & migrations

- **Goal:** game_witness_* tables, RLS, idempotent reward keys, migrations.
- **Scope:** `supabase/migrations/`
- **Depends on:** W-02

```text
You are chat W-03 — "Data model & migrations" — in THE WITNESS build plan.

Goal: game_witness_* tables, RLS, idempotent reward keys, migrations.
Scope: supabase/migrations/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-03).
Depends on: W-02.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-04 — Kernel

- **Goal:** deterministic rng, tick loop, input abstraction, reduced-motion hook, audio bus.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-03

```text
You are chat W-04 — "Kernel" — in THE WITNESS build plan.

Goal: deterministic rng, tick loop, input abstraction, reduced-motion hook, audio bus.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-04).
Depends on: W-03.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase B — Entry & shell

### W-05 — Route & discovery card

- **Goal:** Route /app/games/witness, arcade-style discovery card linking to it.
- **Scope:** `src/App.tsx`
- **Depends on:** W-04

```text
You are chat W-05 — "Route & discovery card" — in THE WITNESS build plan.

Goal: Route /app/games/witness, arcade-style discovery card linking to it.
Scope: src/App.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-05).
Depends on: W-04.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-06 — Screen state machine

- **Goal:** intro → world select → level select → play → complete → reflect.
- **Scope:** `src/games/witness/state/`
- **Depends on:** W-05

```text
You are chat W-06 — "Screen state machine" — in THE WITNESS build plan.

Goal: intro → world select → level select → play → complete → reflect.
Scope: src/games/witness/state/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-06).
Depends on: W-05.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-07 — Persistence store & sync

- **Goal:** Local progress store with Supabase sync and conflict policy.
- **Scope:** `src/games/witness/state/`
- **Depends on:** W-06

```text
You are chat W-07 — "Persistence store & sync" — in THE WITNESS build plan.

Goal: Local progress store with Supabase sync and conflict policy.
Scope: src/games/witness/state/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-07).
Depends on: W-06.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-08 — World map shell

- **Goal:** The map of 7 worlds with unlock states.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-07

```text
You are chat W-08 — "World map shell" — in THE WITNESS build plan.

Goal: The map of 7 worlds with unlock states.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-08).
Depends on: W-07.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase C — Gameplay engine

### W-09 — 3D world layer

- **Goal:** R3F canvas, camera drift, lights, particle weather per world.
- **Scope:** `src/games/witness/worlds/`
- **Depends on:** W-08

```text
You are chat W-09 — "3D world layer" — in THE WITNESS build plan.

Goal: R3F canvas, camera drift, lights, particle weather per world.
Scope: src/games/witness/worlds/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-09).
Depends on: W-08.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-10 — Object & spawner system

- **Goal:** Objects with lifetimes, motion curves, tracking and hit tests.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-09

```text
You are chat W-10 — "Object & spawner system" — in THE WITNESS build plan.

Goal: Objects with lifetimes, motion curves, tracking and hit tests.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-10).
Depends on: W-09.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-11 — Observation task framework

- **Goal:** Task definition → validation → feedback contract shared by all 12 mechanics.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-10

```text
You are chat W-11 — "Observation task framework" — in THE WITNESS build plan.

Goal: Task definition → validation → feedback contract shared by all 12 mechanics.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-11).
Depends on: W-10.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-12 — Hint system

- **Goal:** Progressive hints with cost-free access and telemetry.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-11

```text
You are chat W-12 — "Hint system" — in THE WITNESS build plan.

Goal: Progressive hints with cost-free access and telemetry.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-12).
Depends on: W-11.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-13 — Scoring & completion

- **Goal:** Completion conditions, attempts, stars, replay scoring.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-12

```text
You are chat W-13 — "Scoring & completion" — in THE WITNESS build plan.

Goal: Completion conditions, attempts, stars, replay scoring.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-13).
Depends on: W-12.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-14 — Adaptive difficulty

- **Goal:** Signal → adjustment rules, manual override, never feels unfair.
- **Scope:** `src/games/witness/engine/`
- **Depends on:** W-13

```text
You are chat W-14 — "Adaptive difficulty" — in THE WITNESS build plan.

Goal: Signal → adjustment rules, manual override, never feels unfair.
Scope: src/games/witness/engine/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-14).
Depends on: W-13.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-15 — Level schema & validator

- **Goal:** Typed level definition, validator and 105-level content contract.
- **Scope:** `src/games/witness/levels/`
- **Depends on:** W-14

```text
You are chat W-15 — "Level schema & validator" — in THE WITNESS build plan.

Goal: Typed level definition, validator and 105-level content contract.
Scope: src/games/witness/levels/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-15).
Depends on: W-14.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-16 — Telemetry events

- **Goal:** Typed event set: starts, completions, abandon, retry, hints, replays.
- **Scope:** `src/games/witness/integrate/`
- **Depends on:** W-15

```text
You are chat W-16 — "Telemetry events" — in THE WITNESS build plan.

Goal: Typed event set: starts, completions, abandon, retry, hints, replays.
Scope: src/games/witness/integrate/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-16).
Depends on: W-15.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase D — 12 observation mechanics

### W-17 — M01 Moving thoughts

- **Goal:** Direction, speed, repetition, appearance, disappearance.
- **Scope:** `src/games/witness/mechanics/m01.ts`
- **Depends on:** W-16

```text
You are chat W-17 — "M01 Moving thoughts" — in THE WITNESS build plan.

Goal: Direction, speed, repetition, appearance, disappearance.
Scope: src/games/witness/mechanics/m01.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-17).
Depends on: W-16.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-18 — M02 Pattern observation

- **Goal:** Changes in multi-object patterns.
- **Scope:** `src/games/witness/mechanics/m02.ts`
- **Depends on:** W-17

```text
You are chat W-18 — "M02 Pattern observation" — in THE WITNESS build plan.

Goal: Changes in multi-object patterns.
Scope: src/games/witness/mechanics/m02.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-18).
Depends on: W-17.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-19 — M03 Distraction resistance

- **Goal:** Relevant vs irrelevant signals.
- **Scope:** `src/games/witness/mechanics/m03.ts`
- **Depends on:** W-18

```text
You are chat W-19 — "M03 Distraction resistance" — in THE WITNESS build plan.

Goal: Relevant vs irrelevant signals.
Scope: src/games/witness/mechanics/m03.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-19).
Depends on: W-18.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-20 — M04 Emotional weather

- **Goal:** Atmosphere transitions and noticing them.
- **Scope:** `src/games/witness/mechanics/m04.ts`
- **Depends on:** W-19

```text
You are chat W-20 — "M04 Emotional weather" — in THE WITNESS build plan.

Goal: Atmosphere transitions and noticing them.
Scope: src/games/witness/mechanics/m04.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-20).
Depends on: W-19.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-21 — M05 Perspective shift

- **Goal:** Same scene from different viewpoints.
- **Scope:** `src/games/witness/mechanics/m05.ts`
- **Depends on:** W-20

```text
You are chat W-21 — "M05 Perspective shift" — in THE WITNESS build plan.

Goal: Same scene from different viewpoints.
Scope: src/games/witness/mechanics/m05.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-21).
Depends on: W-20.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-22 — M06 Memory observation

- **Goal:** Remember then compare the environment.
- **Scope:** `src/games/witness/mechanics/m06.ts`
- **Depends on:** W-21

```text
You are chat W-22 — "M06 Memory observation" — in THE WITNESS build plan.

Goal: Remember then compare the environment.
Scope: src/games/witness/mechanics/m06.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-22).
Depends on: W-21.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-23 — M07 Silent discovery

- **Goal:** Find hidden objects through subtle clues.
- **Scope:** `src/games/witness/mechanics/m07.ts`
- **Depends on:** W-22

```text
You are chat W-23 — "M07 Silent discovery" — in THE WITNESS build plan.

Goal: Find hidden objects through subtle clues.
Scope: src/games/witness/mechanics/m07.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-23).
Depends on: W-22.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-24 — M08 Multi-object tracking

- **Goal:** Follow several moving objects.
- **Scope:** `src/games/witness/mechanics/m08.ts`
- **Depends on:** W-23

```text
You are chat W-24 — "M08 Multi-object tracking" — in THE WITNESS build plan.

Goal: Follow several moving objects.
Scope: src/games/witness/mechanics/m08.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-24).
Depends on: W-23.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-25 — M09 Change detection

- **Goal:** Notice gradual change and name what changed.
- **Scope:** `src/games/witness/mechanics/m09.ts`
- **Depends on:** W-24

```text
You are chat W-25 — "M09 Change detection" — in THE WITNESS build plan.

Goal: Notice gradual change and name what changed.
Scope: src/games/witness/mechanics/m09.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-25).
Depends on: W-24.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-26 — M10 Reaction vs response

- **Goal:** Choose pause vs immediate action.
- **Scope:** `src/games/witness/mechanics/m10.ts`
- **Depends on:** W-25

```text
You are chat W-26 — "M10 Reaction vs response" — in THE WITNESS build plan.

Goal: Choose pause vs immediate action.
Scope: src/games/witness/mechanics/m10.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-26).
Depends on: W-25.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-27 — M11 Attention switching

- **Goal:** Alternate between two observation objectives.
- **Scope:** `src/games/witness/mechanics/m11.ts`
- **Depends on:** W-26

```text
You are chat W-27 — "M11 Attention switching" — in THE WITNESS build plan.

Goal: Alternate between two observation objectives.
Scope: src/games/witness/mechanics/m11.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-27).
Depends on: W-26.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-28 — M12 Meta-observation

- **Goal:** Reflect on how attention shifted during the level.
- **Scope:** `src/games/witness/mechanics/m12.ts`
- **Depends on:** W-27

```text
You are chat W-28 — "M12 Meta-observation" — in THE WITNESS build plan.

Goal: Reflect on how attention shifted during the level.
Scope: src/games/witness/mechanics/m12.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-28).
Depends on: W-27.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase E — 7 worlds (visual builds)

### W-29 — World 01 — The Arrival

- **Goal:** Celestial landscape, first discoveries.
- **Scope:** `src/games/witness/worlds/arrival.tsx`
- **Depends on:** W-28

```text
You are chat W-29 — "World 01 — The Arrival" — in THE WITNESS build plan.

Goal: Celestial landscape, first discoveries.
Scope: src/games/witness/worlds/arrival.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-29).
Depends on: W-28.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-30 — World 02 — The Thought Garden

- **Goal:** Floating garden with thought particles.
- **Scope:** `src/games/witness/worlds/garden.tsx`
- **Depends on:** W-29

```text
You are chat W-30 — "World 02 — The Thought Garden" — in THE WITNESS build plan.

Goal: Floating garden with thought particles.
Scope: src/games/witness/worlds/garden.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-30).
Depends on: W-29.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-31 — World 03 — The Emotion Sea

- **Goal:** Ocean with changing weather.
- **Scope:** `src/games/witness/worlds/sea.tsx`
- **Depends on:** W-30

```text
You are chat W-31 — "World 03 — The Emotion Sea" — in THE WITNESS build plan.

Goal: Ocean with changing weather.
Scope: src/games/witness/worlds/sea.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-31).
Depends on: W-30.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-32 — World 04 — The Distraction Maze

- **Goal:** Geometric moving labyrinth.
- **Scope:** `src/games/witness/worlds/maze.tsx`
- **Depends on:** W-31

```text
You are chat W-32 — "World 04 — The Distraction Maze" — in THE WITNESS build plan.

Goal: Geometric moving labyrinth.
Scope: src/games/witness/worlds/maze.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-32).
Depends on: W-31.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-33 — World 05 — The Mirror Chamber

- **Goal:** Reflective architecture.
- **Scope:** `src/games/witness/worlds/mirror.tsx`
- **Depends on:** W-32

```text
You are chat W-33 — "World 05 — The Mirror Chamber" — in THE WITNESS build plan.

Goal: Reflective architecture.
Scope: src/games/witness/worlds/mirror.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-33).
Depends on: W-32.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-34 — World 06 — The Silence Valley

- **Goal:** Minimal landscape with sound discovery.
- **Scope:** `src/games/witness/worlds/valley.tsx`
- **Depends on:** W-33

```text
You are chat W-34 — "World 06 — The Silence Valley" — in THE WITNESS build plan.

Goal: Minimal landscape with sound discovery.
Scope: src/games/witness/worlds/valley.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-34).
Depends on: W-33.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-35 — World 07 — The Witness Sanctuary

- **Goal:** Golden celestial sanctuary.
- **Scope:** `src/games/witness/worlds/sanctuary.tsx`
- **Depends on:** W-34

```text
You are chat W-35 — "World 07 — The Witness Sanctuary" — in THE WITNESS build plan.

Goal: Golden celestial sanctuary.
Scope: src/games/witness/worlds/sanctuary.tsx
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-35).
Depends on: W-34.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase F — Level content — 105 levels

### W-36 — World 01 levels (15)

- **Goal:** Write 15 handcrafted levels: intro → skill → mastery.
- **Scope:** `src/games/witness/levels/world01.ts`
- **Depends on:** W-35

```text
You are chat W-36 — "World 01 levels (15)" — in THE WITNESS build plan.

Goal: Write 15 handcrafted levels: intro → skill → mastery.
Scope: src/games/witness/levels/world01.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-36).
Depends on: W-35.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-37 — World 02 levels (15)

- **Goal:** 15 levels built on M01/M02/M08.
- **Scope:** `src/games/witness/levels/world02.ts`
- **Depends on:** W-36

```text
You are chat W-37 — "World 02 levels (15)" — in THE WITNESS build plan.

Goal: 15 levels built on M01/M02/M08.
Scope: src/games/witness/levels/world02.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-37).
Depends on: W-36.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-38 — World 03 levels (15)

- **Goal:** 15 levels built on M04/M09/M12.
- **Scope:** `src/games/witness/levels/world03.ts`
- **Depends on:** W-37

```text
You are chat W-38 — "World 03 levels (15)" — in THE WITNESS build plan.

Goal: 15 levels built on M04/M09/M12.
Scope: src/games/witness/levels/world03.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-38).
Depends on: W-37.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-39 — World 04 levels (15)

- **Goal:** 15 levels built on M03/M11/M05.
- **Scope:** `src/games/witness/levels/world04.ts`
- **Depends on:** W-38

```text
You are chat W-39 — "World 04 levels (15)" — in THE WITNESS build plan.

Goal: 15 levels built on M03/M11/M05.
Scope: src/games/witness/levels/world04.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-39).
Depends on: W-38.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-40 — World 05 levels (15)

- **Goal:** 15 levels built on M05/M06/M07.
- **Scope:** `src/games/witness/levels/world05.ts`
- **Depends on:** W-39

```text
You are chat W-40 — "World 05 levels (15)" — in THE WITNESS build plan.

Goal: 15 levels built on M05/M06/M07.
Scope: src/games/witness/levels/world05.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-40).
Depends on: W-39.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-41 — World 06 levels (15)

- **Goal:** 15 levels built on M07/M09/M10.
- **Scope:** `src/games/witness/levels/world06.ts`
- **Depends on:** W-40

```text
You are chat W-41 — "World 06 levels (15)" — in THE WITNESS build plan.

Goal: 15 levels built on M07/M09/M10.
Scope: src/games/witness/levels/world06.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-41).
Depends on: W-40.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-42 — World 07 levels (15)

- **Goal:** 15 combined mastery levels across all mechanics.
- **Scope:** `src/games/witness/levels/world07.ts`
- **Depends on:** W-41

```text
You are chat W-42 — "World 07 levels (15)" — in THE WITNESS build plan.

Goal: 15 combined mastery levels across all mechanics.
Scope: src/games/witness/levels/world07.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-42).
Depends on: W-41.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase G — Progression

### W-43 — Path of the Witness

- **Goal:** 7 progression dimensions and unlock rules.
- **Scope:** `src/games/witness/state/progression.ts`
- **Depends on:** W-42

```text
You are chat W-43 — "Path of the Witness" — in THE WITNESS build plan.

Goal: 7 progression dimensions and unlock rules.
Scope: src/games/witness/state/progression.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-43).
Depends on: W-42.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-44 — Unlocks & gating

- **Goal:** World gates, mechanic gating, no streak punishment.
- **Scope:** `src/games/witness/state/`
- **Depends on:** W-43

```text
You are chat W-44 — "Unlocks & gating" — in THE WITNESS build plan.

Goal: World gates, mechanic gating, no streak punishment.
Scope: src/games/witness/state/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-44).
Depends on: W-43.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-45 — Collectibles & story fragments

- **Goal:** Environmental collectibles and fragments.
- **Scope:** `src/games/witness/levels/`
- **Depends on:** W-44

```text
You are chat W-45 — "Collectibles & story fragments" — in THE WITNESS build plan.

Goal: Environmental collectibles and fragments.
Scope: src/games/witness/levels/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-45).
Depends on: W-44.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-46 — Cosmetic variations & replay modes

- **Goal:** World variants and replay rules.
- **Scope:** `src/games/witness/worlds/`
- **Depends on:** W-45

```text
You are chat W-46 — "Cosmetic variations & replay modes" — in THE WITNESS build plan.

Goal: World variants and replay rules.
Scope: src/games/witness/worlds/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-46).
Depends on: W-45.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase H — UX screens

### W-47 — Discovery + introduction + cinematic opening

- **Goal:** 03 screens.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-46

```text
You are chat W-47 — "Discovery + introduction + cinematic opening" — in THE WITNESS build plan.

Goal: 03 screens.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-47).
Depends on: W-46.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-48 — World select + world intro

- **Goal:** 02 screens.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-47

```text
You are chat W-48 — "World select + world intro" — in THE WITNESS build plan.

Goal: 02 screens.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-48).
Depends on: W-47.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-49 — Level select

- **Goal:** Level grid with states and mastery marks.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-48

```text
You are chat W-49 — "Level select" — in THE WITNESS build plan.

Goal: Level grid with states and mastery marks.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-49).
Depends on: W-48.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-50 — Gameplay HUD + pause

- **Goal:** Minimal HUD overlays, pause menu.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-49

```text
You are chat W-50 — "Gameplay HUD + pause" — in THE WITNESS build plan.

Goal: Minimal HUD overlays, pause menu.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-50).
Depends on: W-49.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-51 — Completion + reward reveal

- **Goal:** Completion card and reward ceremony.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-50

```text
You are chat W-51 — "Completion + reward reveal" — in THE WITNESS build plan.

Goal: Completion card and reward ceremony.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-51).
Depends on: W-50.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-52 — Reflection screen

- **Goal:** Optional reflection, skippable.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-51

```text
You are chat W-52 — "Reflection screen" — in THE WITNESS build plan.

Goal: Optional reflection, skippable.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-52).
Depends on: W-51.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-53 — Progression map + stats + settings

- **Goal:** 03 screens.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-52

```text
You are chat W-53 — "Progression map + stats + settings" — in THE WITNESS build plan.

Goal: 03 screens.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-53).
Depends on: W-52.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase I — Audio & animation

### W-54 — Ambience & cue engine

- **Goal:** Per-world sound palette and feedback cues.
- **Scope:** `src/games/witness/audio/`
- **Depends on:** W-53

```text
You are chat W-54 — "Ambience & cue engine" — in THE WITNESS build plan.

Goal: Per-world sound palette and feedback cues.
Scope: src/games/witness/audio/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-54).
Depends on: W-53.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-55 — Motion system

- **Goal:** Camera drift, transitions, particle motion, reduced-motion states.
- **Scope:** `src/games/witness/worlds/`
- **Depends on:** W-54

```text
You are chat W-55 — "Motion system" — in THE WITNESS build plan.

Goal: Camera drift, transitions, particle motion, reduced-motion states.
Scope: src/games/witness/worlds/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-55).
Depends on: W-54.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-56 — Audio/motion settings

- **Goal:** Volume, ambience toggle, reduced motion control.
- **Scope:** `src/games/witness/ui/`
- **Depends on:** W-55

```text
You are chat W-56 — "Audio/motion settings" — in THE WITNESS build plan.

Goal: Volume, ambience toggle, reduced motion control.
Scope: src/games/witness/ui/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-56).
Depends on: W-55.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase J — ConsciousOS integration

### W-57 — Karma adapter

- **Goal:** Idempotent karma awards through existing service.
- **Scope:** `src/games/witness/integrate/karma.ts`
- **Depends on:** W-56

```text
You are chat W-57 — "Karma adapter" — in THE WITNESS build plan.

Goal: Idempotent karma awards through existing service.
Scope: src/games/witness/integrate/karma.ts
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-57).
Depends on: W-56.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-58 — V-level & H-level evidence

- **Goal:** Evidence records with confidence; never write official level.
- **Scope:** `src/games/witness/integrate/`
- **Depends on:** W-57

```text
You are chat W-58 — "V-level & H-level evidence" — in THE WITNESS build plan.

Goal: Evidence records with confidence; never write official level.
Scope: src/games/witness/integrate/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-58).
Depends on: W-57.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-59 — Mirrors adapter

- **Goal:** Map observations to existing mirror categories/IDs.
- **Scope:** `src/games/witness/integrate/`
- **Depends on:** W-58

```text
You are chat W-59 — "Mirrors adapter" — in THE WITNESS build plan.

Goal: Map observations to existing mirror categories/IDs.
Scope: src/games/witness/integrate/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-59).
Depends on: W-58.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-60 — Analytics & reflection bridge

- **Goal:** Analytics events + hand-off into Session engine reflection.
- **Scope:** `src/games/witness/integrate/`
- **Depends on:** W-59

```text
You are chat W-60 — "Analytics & reflection bridge" — in THE WITNESS build plan.

Goal: Analytics events + hand-off into Session engine reflection.
Scope: src/games/witness/integrate/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-60).
Depends on: W-59.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

## Phase K — QA, accessibility, release

### W-61 — Accessibility pass

- **Goal:** Text size, colour-independent signals, keyboard, no mandatory timers.
- **Scope:** `src/games/witness/`
- **Depends on:** W-60

```text
You are chat W-61 — "Accessibility pass" — in THE WITNESS build plan.

Goal: Text size, colour-independent signals, keyboard, no mandatory timers.
Scope: src/games/witness/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-61).
Depends on: W-60.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-62 — Test suites & performance

- **Goal:** Schema validation tests, mechanic logic tests, perf budget.
- **Scope:** `src/test/`
- **Depends on:** W-61

```text
You are chat W-62 — "Test suites & performance" — in THE WITNESS build plan.

Goal: Schema validation tests, mechanic logic tests, perf budget.
Scope: src/test/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-62).
Depends on: W-61.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

### W-63 — Release & post-launch

- **Goal:** Production deploy, smoke test, telemetry check.
- **Scope:** `docs/games/THE-WITNESS/`
- **Depends on:** W-62

```text
You are chat W-63 — "Release & post-launch" — in THE WITNESS build plan.

Goal: Production deploy, smoke test, telemetry check.
Scope: docs/games/THE-WITNESS/
Read first: docs/games/THE-WITNESS/AUDIT.md and docs/games/THE-WITNESS/PLAN.md (entry W-63).
Depends on: W-62.

Rules:
- Stay inside this chat's scope; do not start later chats.
- Reuse existing ConsciousOS engines via adapters; never duplicate karma / v-level / mirrors.
- Every behaviour change ships with a test.
- Run eslint on touched files and the targeted tests before finishing.
- Append one line to docs/games/THE-WITNESS/progress.md when done.
```

---

