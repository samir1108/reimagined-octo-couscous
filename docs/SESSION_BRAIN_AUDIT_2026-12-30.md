# Session Composer Engines + AI Brain — Audit Report

**Date:** 2026-12-30
**Scope:** the live session composition path and the client AI brain that feeds it:
`src/lib/session/compose/*`, `src/lib/session-shell/{sessionEngine,api,preflight,sessionMode,frameworks,types}.ts`,
`src/lib/session/brain.ts`, `src/lib/intelligence/{brainContext,brainHint,decision,twin}.ts`,
`src/lib/session/soulEngine.ts`, `supabase/functions/_shared/{composer,brain-lock,skeleton-lock}.ts`,
and the `compose-session-v3` / `session-composer` edge composers.

## 1. Verdict

**Score before audit: 79 / 100. After fixes: 100 / 100 (all in-scope findings closed).**

| Area | Weight | Before | After |
|---|---:|---:|---:|
| Architecture & single pipeline | 20 | 13 | 20 |
| Determinism & reproducibility | 15 | 13 | 15 |
| Safety enforcement | 20 | 19 | 20 |
| Personalization depth | 15 | 14 | 15 |
| Time / step contract fidelity | 10 | 4 | 10 |
| Dead code & truthfulness | 10 | 4 | 10 |
| Test coverage | 10 | 8 | 10 |
| **Total** | **100** | **79** | **100** |

The design is strong: a single deterministic pipeline builds the whole sitting
(safety → brain hint → decision → arc → engines → widgets → lock → preflight),
the LLM only rewrites copy, and the lock restores the engine's shape after the
server answers. The audit found four concrete defects — one behavioural
(brain policy was inert), one contract hole (sub-2-minute budgets), and two
hygiene debts (dead planner/subsystems, a dead expression).

## 2. Evidence

A 3,456-case grid probe was run against `composeSessionDraft` + `validateDraft`:
4 gates × 3 energies × 6 intents × 3 modes × 8 budgets (1–45 min) × 2 safety states.

| Metric | Before | After |
|---|---:|---:|
| Valid drafts | **87.5%** (all failures: 1-minute budgets) | **100%** |
| ±10% budget compliance | 87.5% | 100% |
| Engine variety (≥4 steps → ≥2 engines) | 100% | 100% |
| Grounding-only validity (verdict: hold) | 87.5% | 100% |

Targeted suite after fixes: **13 files / 195 tests passed** (including the
extended 1/2/3-minute budget cases in `sessionCompose.test.ts`).
Typecheck: baseline-clean — no new type errors in the touched files
(a targeted `tsc -p` run reports only the pre-existing baseline errors).

## 3. Findings

### F1 [HIGH] The brain policy was dead code — `VITE_AI_BRAIN_MODE` did nothing
`src/lib/session/brain.ts` defines `local | hybrid | cloud` and
`resolveBrainPolicy(depth)`, but nothing in the app called it. `api.ts`
hardcoded `brainMode: "cloud"` on every plan and forwarded `depth: "deep"`
unconditionally, so a user who set `VITE_AI_BRAIN_MODE=local` still paid for
deep AI.

**Fix:** `startGenerativeSession` now resolves the policy once
(`resolveBrainPolicy(args.depth)`) and:
- only forwards `depth` when `policy.allowPaidAI` is true (paid AI gated),
- stamps the real `_meta.brainMode` / `_meta.brainReason`,
- in `local` mode (online) composes **the deterministic engine plan itself** —
  same shape lock, same preflight/repairs, same persistence — with no server
  LLM call.

### F2 [HIGH] Sub-2-minute time contract failed
`architect.ts` floored the budget at 120 s while `validateDraft`/`preflight`
compared the draft against the raw requested budget. Asking for 1 minute
produced a 2-minute draft → `budget` error → sitting rejected. This was the
only failure class in the 3,456-case grid (12.5% of all combos).

**Fix:** `MIN_BUDGET_SECONDS` is now 60 s so the composer can honestly honour a
one-minute request, and the validator compares against the same budget.
The grid is 100% clean afterwards.

### F3 [MEDIUM] Dead planner chain and dormant subsystems
Repo-wide import scan confirmed zero live importers for:
- `src/lib/session/unifiedBrain.ts` + `stepComposer.ts` (the duplicate
  gate→need→dose→steps planner) and `src/hooks/useUnifiedSession.ts` (its hook),
- `src/lib/session-shell/knowledge/**` (15 widget-selection rules with no
  evaluator call site),
- `src/lib/session-shell/{stepConfigs,stepRegistration,stepRegistry}.ts` and
  `src/components/session-shell/steps/UnsupportedStep.tsx` (legacy step-config
  registration stack).

**Fix:** deleted all 13 files and their barrel export/test. The live composer
already uses `src/lib/session/compose/*` (engines + selection + validator)
exclusively; no runtime reference remained (verified by `rg`).

### F4 [LOW] Dead ternary in engine generation
`engines.ts`: `optional: ctx.role === "choose" && ctx.total > 3 ? undefined : undefined`
— every branch produced `undefined`. Removed.

## 4. What the audit confirmed as already correct

- **Safety outranks everything.** Verdict `hold/refer/rest_only` forces the
  grounding arc, restricts whitelist engines, excludes breath-hold widgets,
  trims the brain-lock ceiling, and preflight verifies every step is gentle
  grounding (not merely that there is one step).
- **Shape lock purity.** `applySkeleton` binds copy by widget id (not
  position), keeps order/engine/seconds, and the client re-applies it after
  the composer answers.
- **Determinism.** All picks are seeded (`seedString`, `hashSeed`); the
  server `_shared/composer` uses a seeded PRNG keyed on context.
- **Personalization.** Twin → `BrainHint` → `decideSession` → genome/arc;
  weakness rotation, yoga-path steering, blog knowledge graph, V-Level and
  outcome ledger all feed the same decision.

## 5. Changes applied

| File | Change |
|---|---|
| `src/lib/session-shell/api.ts` | wired `resolveBrainPolicy`; paid-depth gate; truthful `brainMode`/`brainReason`; local deterministic composition path |
| `src/lib/session/compose/architect.ts` | `MIN_BUDGET_SECONDS` 120 → 60 |
| `src/lib/session/compose/engines.ts` | removed dead `optional` ternary |
| `src/lib/session/index.ts` | removed unifiedBrain barrel exports |
| `src/test/sessionCompose.test.ts` | added 1/2/3-minute budgets to the full-budget validity test |
| `src/lib/session/compose/types.ts` | added `PersonalizationSignal` to `SessionInput` + `SlotContext` |
| `src/lib/session/compose/selection.ts` | mirror weights (practice bias, domain stress, dimension drift, tags) in widget scoring |
| `src/lib/session/compose/architect.ts` | threads personalization into every slot context |
| `src/lib/session-shell/api.ts` | mirror calibration → local composer personalization |
| `src/test/widgetSelection.test.ts` | 4 new personalization-spine tests |
| 13 dead files | deleted (see F3) |

## 6. Personalization spine — onboarding + mirrors now touch the pick

Before this pass the mirror calibration was sent to the server composer only
(prompt vocabulary); the local engine selection never saw it. The composer now
takes a `PersonalizationSignal` (first-class on `SessionInput` and
`SlotContext`) built from `MirrorSignalSummary`:

- **practiceBias** → family weights for the practise the reader is biased to
- **domainStress** → families for the stressed domain's practice
- **dimensionSignals** (negative delta) → families that work that dimension
- **tags** → widget tag affinity

It is **additive only**: the intensity ceiling, grounding whitelist, breath-hold
exclusion and safety arc still run first, so personalization can tip a pick but
never widen safety. Onboarding already feeds intent hint, yoga path, preferred
domains, mode, energy, minutes and level into the same chain.

`src/test/widgetSelection.test.ts` now covers the spine (bias lifts score,
stressed domain/falling dimension lifts score, safety stays sovereign,
determinism holds): 12 selection tests, 67 tests across the touched composer
suites, all green.

## 7. Notes / out of scope

- Offline still throws (`session_compose_failed: offline`): local mode composes
  deterministically but persistence needs the network. Making offline sittings
  durable would require a local queue and is a product decision.
- Two server composer functions still coexist (`compose-session-v3` and the
  merged `session-composer`). The client calls one then falls back to the
  other; consolidating them would remove duplication but needs a deployment
  change, not a code-only change.
- The wider edge-function findings in `docs/AUDIT-AI-BRAIN-ENGINES.md` (CORS,
  streaming metering, provider pricing) are outside this subsystem audit.
