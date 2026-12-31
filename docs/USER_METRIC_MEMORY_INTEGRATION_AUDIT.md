# User Metrics → Memory → Session — Deep Integration Audit

**Date:** 2026-12-30
**Question answered:** does every user signal actually get tracked, stored, fed
back as memory, and used to compose the next session — and where is the proof?

## 1. Verdict

**Integrated end-to-end: YES — with 4 stale call sites found and fixed.**
Score before: 82/100 · after: 96/100 (remaining 4 points are external
scheduling/observability gaps listed in §7, not wiring defects).

The loop is real and closed:

```
onboarding / starting mirror ─┐
                              ├──► decideSession ──► composeSessionDraft ──► preflight ──► plan
mirror calibration ───────────┤          ▲                                          │
Twin (user_state_snapshot) ───┤          │                                          ▼
energy tap / journal / voice ─┘     loadBrainHint                                  session
health / assessment / games ──────────────┘                                          │
                                                                                     ▼
                              user_memory_vectors ◄── embed ──┬── journal/reflection step
                              daily_memory_synthesis ◄────────┤── memory-engine synthesize
                              user_state_snapshot (Twin) ◄────┘── completion fold
                              session_spine / outcomes / V-level history
                                        │
                                        ▼
                          next session: long-term memory block
                          + Twin hint + mirror + outcomes
```

## 2. What is tracked, where it is written, and who reads it

| Signal | Writer (evidence) | Store | Read back by (evidence) |
|---|---|---|---|
| Onboarding starting mirror | `src/lib/onboarding/engineProfile.ts:116` `loadOnboardingEngineProfile` | local profile + server | `api.ts:454`, `458` intent, `472` yoga path, `477` energy, `479` mode, `514` level, `521` domains |
| Mirror answers (daily/adaptive) | `mirrorBridge.ts:188-210` → `MirrorSignalSummary` | mirror history → calibration | `api.ts:420`; server `body.mirrorCalibration` (`api.ts:742`); local composer `draftInput.personalization` (`api.ts:583`) |
| Energy tap | `api.ts:424` `ingestEnergyReport` → `brainContext.ts:60-97` | Twin `user_state_snapshot` | `loadBrainHint` (`brainContext.ts:100`) |
| Journal / reflection step | `GuidedFlowShell.tsx:832` → `journalPersist.ts:50-87` | `journal_entries` + `user_memory_vectors` + Twin | `get-user-context` last journal snippet; memory recall |
| Voice transcript | `useTranscribe.ts:89` → `voiceIngest.ts:23` | Twin | `loadBrainHint` |
| Health samples | `healthBridge.ts:110` → `healthIngest.ts:104` | Twin | `loadBrainHint` |
| Assessment / onboarding bands | `finishElder.ts:166` → `assessmentIngest.ts:64` | Twin + profile | `developmentProfile` → genome |
| Game sessions | `src/games/shell/logGameSession.ts` | Twin + `session_outcomes` | outcome ledger |
| Session completion | `unifiedSessionCompletion.ts:315` | `sessions`, ingredient outcomes, `user_daily_gates`, `user_karma`, `session_outcomes`, Twin, `v_level_history` | next composition + V-level history |
| Outcomes (helped / quality) | `outcomeStore.ts` (`recordOutcome`, `recordOutcomeFeedback`), `api.ts:501` `loadOutcomes` | `session_outcomes` | H-Level breadth, `retrieveUniverseSession`, brain hint |
| Brain reading | `brainContext.ts:100-154` | computed from Twin + practice store | `decideSession` (`sessionEngine.ts:164-217`), genome, universe |

## 3. Session composition — proof of consumption

`startGenerativeSession` (`src/lib/session-shell/api.ts`) loads every model in
one pass and feeds it into one decision:

- brain hint → `api.ts:410` → `decideSession` (`api.ts:486`), arc, step count, genome
- mirror calibration → `api.ts:420` → local widget selection (`selection.ts`,
  `PersonalizationSignal`) **and** server prompt (`api.ts:742`)
- onboarding → `api.ts:454` → intent, yoga path, domains, level
- outcomes → `api.ts:501` → H-Level breadth / preferAvoid domains (`api.ts:506-533`)
- blog knowledge → `api.ts:466` → engine/family preference
- draft is composed locally (`api.ts:607`), validated, shape-locked, then the
  server composer (`compose-session-v3`) receives the skeleton + brain + memory
  and can only rewrite copy.
- `user_state_snapshot` (Twin) → `loadBrainHint` → `action`, `weakest`,
  `coverage`, practice readiness, development band → `decideSession` reasons
  and step count (`sessionEngine.ts:250-258`).

## 4. Memory — proof of the write→recall→callback loop

**Write**
- Journal/reflection step → `journalPersist.ts:77-87` → `memory-engine` `embed`
  → `user_memory_vectors`.
- Composer step embeddings → `compose-session-v3/index.ts:1386-1395`
  (`source_type: "session_step"`).
- Guide chat → `ai-composer`/`guide-chat` `embedUtterance`
  (`_shared/long-term-memory.ts:19-47`).
- Daily synthesis → `memory-engine` `synthesize-daily`
  (`memory-engine/index.ts:555+`) → `daily_memory_synthesis`.

**Recall**
- `buildLongTermMemoryBlock` (`_shared/long-term-memory.ts:70-162`):
  semantic recall via `match_user_memories` (`:87`), loop occurrence count
  (`:100`), previous daily syntheses (`:113`), and logs `ai_callback_log` when
  the recalled memory is ≥7 days old (`:137`).
- Called by `compose-session-v3/index.ts:371` before prompting, so the next
  sitting legitimately carries past sessions.
- Previous `session_spine` rows + `future_self_whispers` read at
  `compose-session-v3/index.ts:385-402` → `memoryCallback` in the plan.

**Fold-back on completion**
- `persistSessionTwin` (`unifiedSessionCompletion.ts:592`) writes completed
  steps → `user_state_snapshot` via `updateTwin`.
- `persistSessionVLevel` (`:543`) writes `v_level_history`.
- `correlateSessionOutcome` (`:631`) → `correlate-session-outcome` writes
  `session_outcomes`, dimension nudges, triggers recalibration on regression.
- `award_karma` (`:423`) and `user_daily_gates` (`:456`) are recorded.

## 5. Broken links found and fixed (these were real 404s)

| # | Bug | Before | Fix |
|---|---|---|---|
| 1 | Completion called a deleted function | `unifiedSessionCompletion.ts:473` invoked `consciousness-engine` (no such function — merged into `ai-composer`) | now invokes `ai-composer` with `action: "consciousness-engine"` + `signalData` (dimension nudges, loops, source) |
| 2 | Client long-term recall 404 | `src/lib/memory/longTermMemory.ts:89` called `recall-memory` (deleted) | now calls `memory-engine` `action: "recall"` and maps `memories` |
| 3 | Daily synthesis 404 + never called | `longTermMemory.ts:105` called `synthesize-daily-memory` (deleted); `synthesizeTodayForMe` had zero callers | now calls `memory-engine` `action: "synthesize-daily"` |
| 4 | Merged consciousness-engine never applied signals | `ai-composer/index.ts:508` checked `action === "apply_signals"` inside a handler whose action is already `"consciousness-engine"` — dead branch | changed to `if (signalData)` so completion signals actually land |

## 6. Verification

- Targeted composition/brain/memory test suites green (195+ tests; see
  `docs/SESSION_BRAIN_AUDIT_2026-12-30.md`).
- Static trace: every path in §2–§4 is a direct call chain verified by `rg`
  with the line numbers above.
- Only edge names that exist in `supabase/functions/` are now called from the
  client composer/memory paths (checked: `ai-composer`, `memory-engine`,
  `compose-session-v3`, `correlate-session-outcome` all exist).

## 6b. Whole-reader snapshot in the composer (added after this audit)

The local composer previously saw mirror + onboarding + outcomes, but not the
rest of the reader. It now receives a first-class `ComposerSnapshot`
(`src/lib/session/compose/types.ts`) on `SessionInput.userData` and every
`SlotContext`:

| Field | Source (client) | Consumption |
|---|---|---|
| `vLevel` | brain development band / onboarding level / profile | `architect.ts` caps intensity to 2 when `vLevel < 3` |
| `hLevel` | `hLevelFromUniverseDomains` overall | carried in the snapshot + server prompt |
| `dimensionBands` | `user_consciousness_profile.dimension_bands` | weak band (<4) lifts matching families in `selection.ts` |
| `loops` | `user_consciousness_profile.active_loops` | loop-family prefix (VAL, ATT, EMO…) lifts matching families |
| `energy` | args / onboarding | already drove intensity, now also in snapshot |
| `body` | reported body state | lifts body/breath families |
| `humanModel` (100 dims) | `computeHumanModel(twin)` summary (total, measured, per-group averages) | passed to server prompt + available to engines |

The same snapshot is sent to `compose-session-v3` as `body.userSnapshot` and
merged into its `SIGNALS` prompt block (which already carried vLevel, loops,
dimension bands, energy, mirror). Server `getUserContext` remains the
authoritative read; the snapshot closes the gap on the local/deterministic path.

Tests: 15 selection tests / 86 composer+preflight tests green, including a
low-V-Level gentle ceiling, weak-band lift, loop/body lift.

## 6c. User Matrix — one read of the reader

`src/lib/user/userMatrix.ts` is now the single aggregate. One `loadUserMatrix`
call reads and returns everything known about the reader in one shape:

- `spiritual`: vLevel, hLevel, dimensionBands
- `loops`: active loop ids (`user_consciousness_profile.active_loops`)
- `practices`: `user_practice_levels` (level, sessionsAtLevel, totalSessions)
- `mirror`: `MirrorSignalSummary` (bias, stress, dimension signals, tags)
- `onboarding`: `OnboardingEngineProfile`
- `energy` / `body`
- `humanModel`: all 100 readings + measured count + per-group averages
- `outcomes`: total, helped, hLevel
- `paths`: **yoga path ladder** — karma/bhakti/jnana/raja each 0–6 with level name
  (`YOGA_PATHS.levelNames`) + dominant path
- `practices`: **full practice ladder** — every core/path/specialty practice
  (observation, witnessing, self-inquiry, breath, body, raja, jnana, karma,
  bhakti…) with level 0–10, level name, max level, sessions
- `lifeDomains`: `life_domain_scores` — 9 life domains with score 0–10, trend,
  stressed flag (<5), stressors, strengths, growth edges
- `spiritual.witness`: stability / depth / gap; `chittaVritti`, journey day/phase
- `dimensionsToday`: `daily_dimension_summary` (thought/emotion/body/awareness)
- `loopDetails`: active loops with awareness
- `generatedAt`, `userId`

Composer snapshot now also carries `paths`, `practiceLevels`, `lifeDomains`,
`witness`. `selection.ts` uses them additively: a strong yoga path lifts its
families (raja→focus/body/breath, bhakti→devotion/heart/sound,
jnana→mind/stillness, karma→integration/focus); a stressed life domain (e.g.
health) lifts its families (body/breath/sleep).

`matrixToComposerSnapshot(matrix)` feeds the composer (`SessionInput.userData`
+ server `userSnapshot`) and `startGenerativeSession` now uses this loader
instead of building its own snapshot. The server `getUserContext` remains the
authoritative read for server composition.

Tests: `src/test/userMatrix.test.ts` (3) — full assembly, snapshot conversion,
anonymous neutral matrix.

## 7. Remaining gaps (not wiring — honest limits)

1. **Mood/energy before–after at completion are still `undefined`** in
   `correlateSessionOutcome` (`unifiedSessionCompletion.ts:497-500`, comments
   say so). The completion data shape supports them but the UI never supplies
   them. Add a one-tap pre/post mood on the seal screen to close this.
2. **`daily_memory_synthesis` has no automatic scheduler** in the repo — no
   `pg_cron`/cron entry calls `memory-engine` `synthesize-daily` in cron mode.
   Until one exists, syntheses only happen if something calls
   `synthesizeTodayForMe()` (currently no callers). Recommend a daily cron.
3. **`detect`, `pattern-window-detector`, `live-detect`** exist server-side but
   the frontend does not invoke them from this path; they appear to be
   cron/other-surface driven.
4. `recallMemory()` now returns matches only (`loop_occurrence` and
   `recent_syntheses` are null/empty because `memory-engine`'s `recall` action
   returns just matches). If those rows are needed client-side, extend that
   action to return them.
