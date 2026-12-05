# Session Composition — Rebuild (v2)

## What the audit found

Three parallel composition systems exist. Two are unreachable.

| System | Entry | Status |
|---|---|---|
| **A — live** | `api.ts:startGenerativeSession` → `sessionEngine.decideSession` + `composeSessionDraft` → server composer | Shipped |
| **B — dead** | `unifiedBrain.unifySession` (13 exports) | Reachable only via `useUnifiedSession.ts`, which **has no importers** |
| **C — dead** | `ConsciousnessOrchestrator`, `consciousness/sessionGenerator`, `lib/composer/` | Barrel-only; zero app importers |

Three whole subsystems are loaded but never evaluated at runtime:

- `stepConfigs.ts` — 31 config schemas; only caller is `stepRegistration.ts`, which nothing imports.
- `knowledge/rules/widgetSelection.ts` — 15 rules; `knowledge/index.ts`'s evaluator has zero callers. 9 of 16 condition operators are exercised by no rule.
- `lib/session/stepComposer.ts` — only consumer is the dead `unifiedBrain`.

### Real bugs (not dead code)

1. **The skeleton lock is applied, then mutated.** `applySkeleton` runs at `compose-session-v3:1079`, but `enforcePlanConstraints` at `:1189` later runs `dedupePlanSteps` (drops steps), `fitPlanToBudget` (drops the **last** steps first — usually the closing slot) and `assignKeystone` (**overwrites** the skeleton's keystone). Nothing re-applies the lock. This is exactly the failure the reader saw: a decided 3-step sequence returning 1 step.
2. **Copy binds positionally, not semantically.** `applySkeleton` takes the *first* step with usable copy (`skeleton-lock.ts:180`). A journal script can land in a witness slot; the widget then runs the wrong practice. The intended name-match is dead code at `:186-190`.
3. **Budget contracts can fail four ways** — under-length sittings *pass* (`timeFidelity` is only 0.1 of the quality score), `skeleton.totalSeconds` is never reconciled with `timeBudgetMin`, and per-step prompt caps (`"Total <= 6 minutes"`) are prompt-text only.
4. **Safety is prompt-only for content.** `rest_only` forces the archetype but nothing filters witness/practice/inquiry steps out afterwards.
5. **The crisis gate screens only `intent`** — language in `skeleton.objective`, the journal snippet, or any other field is not detected.
6. **preflight has a duplicated rule** — `ambient_preset` appears twice (`:181-192` and `:250-261`), emitting two identical issues and two identical repairs, which burns repair attempts and produces duplicate React keys in `PreflightCard`. A third rule, `budget_drift` (`:213-218`), is unreachable: its only firing condition is already claimed by `under_budget`.
7. **`rest_only` is not safety-checked** by preflight even though `sessionEngine` treats it as blocked.
8. **vLevel and the dimension matrix never touch client composition.** They reach the server only as AI-prompt vocabulary (`starvedDimension`), never as a structural constraint.
9. **`brain.ts` is inert** — `resolveBrainPolicy`/`BrainPolicy` have no callers and `api.ts` hardcodes `brainMode: "cloud"`, so the documented `VITE_AI_BRAIN_MODE` does nothing.
10. **`frameworks.ts` `engines` and `description`** are written for all 119 arcs and read by no consumer.

---

## Target architecture

The live path becomes one orchestrator over seven layers. A blueprint is symbolic
and stored; a plan is resolved against the live catalog at render time.

```
                 SessionOrchestrator
                          │
  1 safety ──► 2 need ──► 3 prescription ──► 4 decision ──► 5 blueprint
                                                                 │
                                                    resolve(catalog)
                                                                 │
                                       6 lock ──► 7 validate ──► repair
```

Layer map (client-side, in `src/lib/session/engine/`):

| Layer | Module | Owns |
|---|---|---|
| 1 Safety | `safety.ts` | crisis screen across **all** text fields; grounding verdict |
| 2 Need | `need.ts` | intent → need, dimension bands (from the live profile) |
| 3 Prescription | `prescription.ts` | dose, oneStep, suitability enforcement |
| 4 Decision | `decision.ts` | mode, arc, step count, budget |
| 5 Blueprint | `blueprint.ts` | symbolic sitting: slots → engine → widget → seconds |
| 6 Lock | `lock.ts` | semantic copy binding, shape never re-mutated |
| 7 Validate | `validate.ts` | one rule set, one repair path |

### Why a blueprint, not a plan

Today a plan is a frozen snapshot of concrete widget ids, and `planVersion.ts`
throws the whole sitting away when the catalog changes. A blueprint names
*practices* (`OBS-001` style or engine+role), and `resolve()` maps them to
whatever catalog widget currently serves that role. The stored thing survives a
catalog edit; the rendered thing is always current. That is what makes a
widget library of 300, then 1200, then 3000 cheap rather than a migration.

### Lock purity

`lock.ts` runs **last**, after every constraint that could drop or reorder a
step, and it is the only writer of slot order, engine, `widgetId` and
`durationSeconds`. `validate.ts` never mutates; it reports. If the two disagree,
the lock wins and the disagreement is logged as telemetry, not silently
repaired.

---

## Order of work

1. **Fix the live bugs** (skeleton purity, semantic binding, preflight
   duplicates, `rest_only`, crisis scope, budget contract). Small, surgical,
   test-first — this is the work that stops readers seeing broken sittings.
2. **Kill the dead** — unreachable modules are a tax on every future change.
   Delete, or wire in if genuinely better; the bar is a caller with a route.
3. **Wire the dormant subsystems in** — `widgetSelection` rules and
   `completionContracts` payload validation are good work behind no caller.
4. **Build the blueprint layer** — the piece that makes scale cheap.
5. **Consume vLevel structurally**, not as prompt vocabulary.

Steps 1 and 2 ship first; they are the difference between a system that works
and one that merely has three implementations of working.