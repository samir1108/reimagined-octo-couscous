# Orb → Session Audit (2026-11-29)

Deep audit of the path **Home orb → session composition → AI brain → step content → completion**.
Scope: `src/pages/Home.tsx`, `src/hooks/useHome*`, `src/lib/session-shell/*`,
`src/components/session-shell/*`, `supabase/functions/session-composer` (merged),
`supabase/functions_old/compose-session-v3` (previous), `src/components/orb/*`.

Overall: **34 / 100** before, target **90 / 100**.

---

## 1. Scorecard

| Area | Before | Now | Target | Why the score was low |
|---|---|---|---|---|
| Flow integrity (orb → plan → steps → completion) | 22 | **55** | 92 | Journals / breathwork / readings were silently recorded as *skipped*; UI ✓ disagreed with ledger |
| AI brain (prompt, model policy, contracts) | 55 | 58 | 90 | Strong prompt, but tiers collapse to one model; a "deep" request is ignored; quality floor not enforced |
| Content depth / explainability | 40 | **68** | 90 | Council / archetype / "why this order" existed but was unreachable in the live flow (agenda never opens) |
| Orb UX coherence | 48 | 55 | 90 | Two orb implementations, two hold thresholds, tap/triple-tap both open meditation |
| Resilience / failure UX | 35 | 50 | 90 | Fire-and-forget confirm could reject; composer name drift between deployments |
| Learning loop (data written back) | 20 | **60** | 92 | Skipped steps poisoned quality score, karma and `session_ingredients` attribution |
| Observability | 18 | 18 | 85 | No orb funnel (hold started / abandoned / composed / failed) |
| Accessibility | 40 | 45 | 85 | "Hold to begin" has no keyboard equivalent on Home |

---

## 2. P0 — correctness bugs (fixed)

### 2.1 Widget payload shape vs completion contract (the big one)
Widgets return flat `WidgetResult.data` (`{ text, chars, durationSec, highlight }`).
`SessionShellContext.goToNext()` passed that straight into
`CompletionContract.validateCompletion()`, whose journal rule read `payload.length`
and whose breathwork rule read `payload.completedSeconds`.

Result: **every journal, breathwork and wisdom-read step was recorded as skipped**
even when fully completed. That capped quality score, withheld karma, and taught the
learning loop that the user skips writing — the exact inverse of reality.

Fix:
- `src/lib/session-shell/completionPayload.ts` — one normaliser that keeps flat
  widget fields, derives `length` from `chars`/text, and preserves `payload.data`
  for the server.
- `SessionShellContext.goToNext()` normalises before validation and returns
  `boolean` (satisfied); `recordCurrent()` now records `chars` from either field.
- `completionContracts.ts` — journal/free-write use measured text; breathwork,
  witness, practice and the movement family accept `durationSec / elapsedSeconds`;
  wisdom-read/scripture accept a held highlight or a re-read; chat steps require a
  real turn; micro-act accepts `done/committed`.
- `GuidedFlowShell.handleStepDone()` only adds the ✓ to `completedWidgetIndices`
  when the contract passed, so the rail and ledger can no longer disagree.

### 2.2 Persisted progress omitted completed widgets
`session_states.metadata` stored `totalSteps/intent/paused` only, so a cross-device
resume showed completed steps as pending. Metadata now carries
`completedWidgetIndices` and hydration restores it.

### 2.3 Fire-and-forget confirm could reject
`TimeAskSheet` calls `onConfirm(choice)` without awaiting. On
`insufficient_credits` the promise rejected into an unhandled rejection. Home now
catches and logs non-credit failures (credits UI is global).

### 2.4 Composer function-name drift
The client invoked `compose-session-v3`, but that function was merged into
`session-composer` locally. In either deployment state the other name 404s.
`startGenerativeSession()` now tries `compose-session-v3`, and on a
missing-function response retries `session-composer?action=compose`. It also
rebuilds the frame meta (`archetype`, `leadVoice`, `contentQuality`) when the
merged composer omits `data.meta`. `depth` is now actually sent to the server.

### 2.5 Content floor was telemetry only
`guardPlan()` only vetoed empty plans, so a plan with zero script depth and zero
bound params still shipped — widgets would open empty. It now vetoes and uses the
authored banker sitting when `quality < 0.55` or both `scriptDepth` and
`paramBinding` are 0.

---

## 3. P0 — content was hidden, not missing

`SessionShellProvider` defaults `startAtAgenda=false`, so `cursor = 0` and the
entire `AgendaRevolution` block — council, archetype, "sequenced because…",
forbidden thing, felt-sense opener, whisper, ladder rite, `SessionFrameCard` —
**never rendered in the live orb flow**. The engine was computing a rich frame and
the UI threw it away.

Fix: the first feed card (`SessionIntroCard`) now expands into the same frame:
why-this-sitting, one-line `explainOrder`, and `SessionFrameCard`
(archetype / lead voice / starved dimension / chakra / loops / V-Level).
No extra click before the first practice step.

---

## 4. P1 — remaining work to reach 90

1. **Orb consolidation (biggest remaining UX debt).**
   `src/components/home/ConsciousnessOrb.tsx` is a second hold implementation with
   a 4.5 s threshold and a 280–400 px size map, while the live orb
   (`src/components/orb/OrbControl.tsx`) fires at **900 ms**. Delete the unused
   component or make it import the shared constant. Home copy says "Hold the orb
   to begin" with no duration hint.
2. **Tap semantics are redundant.** Single tap and triple tap both call
   `openOrbFullscreen()`. Either give double-tap a real action or collapse to a
   single gesture and keep the "Meditate" button.
3. **Keyboard path for "begin".** `OrbControl` keyboard activation maps to
   `onActivate` (meditation). A keyboard user cannot hold. Add an explicit
   `primaryAction` prop and set it to `hold` only on Home, or expose a focusable
   "Begin sitting" control adjacent to the orb.
4. **Depth is cosmetic in the model layer.** `_shared/ai-config.ts` maps every
   Groq tier to `openai/gpt-oss-120b` and every OpenRouter tier to the same
   Nemotron. `depth: "deep"` never reaches the composer's model choice. Decide a
   paid deep model (gemini-2.5-pro) with an explicit cost ceiling, or stop
   advertising depth.
5. **Composition has no progress or timeout UX.** The composing orb shows a fixed
   line. Add elapsed seconds + a soft timeout that surfaces the retry card without
   leaving the user on a silent orb.
6. **Orb funnel telemetry.** Log `hold_started`, `hold_completed`,
   `time_ask_confirmed`, `compose_ok`, `compose_failed` (with reason). Today the
   drop-off between "held the orb" and "entered a step" is unmeasured.
7. **SessionGuideChat context.** It receives step position and prior/upcoming
   titles but no long-term memory, no safety verdict, and no length cap. Reuse the
   composer's `rx.suitability` + last-3-sentence memory.
8. **Master attribution is partly client-invented.** `stepRevolution.getStepMaster`
   rotates a master by kind when the server council is absent. Either label it as
   "lineage of this practice" instead of "held by X", or require the real council.
9. **Recent-plan cache.** No "last composition" cache keyed by gate + budget, so a
   flaky network forces a full re-compose. A one-entry cache with a 90 s TTL would
   remove most visible latency.

---

## 5. P2 — polish

- `beforeunload` blocks tab close but does not save; pair it with the existing
  resume snapshot copy ("saved") or drop it.
- `useHomeSessions.buildSessionPlan()` + `orchestrateSession()` is legacy and only
  used by the fallback `SessionIntroCard` path; retire it once the server path has
  telemetry.
- `SessionOrbStage` reuses `HomeOrb` at 256 px while Home shows a ~544 px orb; the
  "orb expands" illusion is a size jump. Animate from the tapped rect.
- Empty `OversoulOrbExperience.tsx` (0 bytes) should be removed.
- Unused hooks `useOrbMedia`, `useOrbPractice` are not referenced by the orb path.

---

## 6. Verification performed

- New tests: `src/test/completionPayload.test.ts` (9) covering normalisation and
  journal / breathwork / reading / chat / micro-act contracts.
- `npx vitest run src/test/completionPayload.test.ts src/components/orb/*.test.*`
  → all pass.
- `npm run typecheck` → no new errors in touched files (the repo's pre-existing
  ratchet debt remains; 11 unrelated test files fail at baseline: tokens, vLevel
  parity, app-intro, aiContext timeouts, graphBehavior, content-library).
- `npx eslint` on touched files → 0 errors.

---

## 7. Files changed in this pass

| File | Change |
|---|---|
| `src/lib/session-shell/completionPayload.ts` | new payload normaliser |
| `src/lib/session-shell/completionContracts.ts` | contracts accept real widget payloads |
| `src/lib/session-shell/SessionShellContext.tsx` | normalise, return satisfaction, persist widget indices |
| `src/lib/session-shell/api.ts` | send `depth`, composer name fallback, rebuild meta, content floor |
| `src/components/session-shell/GuidedFlowShell.tsx` | honest ✓, frame in the intro card |
| `src/pages/Home.tsx` | single WebGL orb during compose, swallow confirm rejection |
| `src/components/orb/OversoulOrbEmbed.tsx` | accessible label matches real gestures |
| `src/test/completionPayload.test.ts` | new coverage |
