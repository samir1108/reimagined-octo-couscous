# Engine Audit — 2026-12-31

Deep pass over the app's AI-brain/engine modules: import graph, wiring, dead
code, docs. Method: scanned **284 engine `.ts` files** across
`director-brain`, `consciousness/{orchestrator,agents}`, `needEngine`,
`prescription`, `guide`, `brain`, `intelligence`, `framework`, `human`,
`humanModel`, `mirrors`, `session/compose`, `session-shell`, `composer`,
`sutra`, `session-framework`, `knowledgeGraph`, `knowledge-graph`, `user`,
`memory`, `session`; resolved every module import across `src` + `supabase`.

---

## 1. What is live and healthy

| Engine | Files referencing | Status |
|---|---|---|
| `sessionOrchestrator.ts` (the live home-session planner, 39.7KB) | 6 | **LIVE** — used by HomeV2/V3/V4, ConsciousOSHome, useHomeSessions |
| `session/compose/*` (deterministic composer) | 6 | **LIVE** |
| `needEngine/*` | 16 | **LIVE** |
| `prescription/*` | 34 | **LIVE** |
| `guide/*` | 21 | **LIVE** |
| `sutra/*` | 25 | **LIVE** |
| `humanModel/*` | 15 | **LIVE** |
| `intelligence/*` | wired (`brainContext`, `outcomeStore`, `twinStore`, `ingest*`) | **LIVE** |
| `mirrors/*` | wired via hooks/pages (`useMirrorHistory`, `MirrorInsightReveal`, `AssessmentRunner`) | **LIVE** |
| `supabase/functions/_shared/adaptive-engine.ts` | 5 (incl. `compose-session-v3`) | **LIVE** |
| `supabase/functions/_shared/masterSelector.ts` | 9 | **LIVE** |
| `compose-session-v3` | 13 | **LIVE** |
| `_shared/long-term-memory.ts` | used by composer + guide-chat | **LIVE** |

No `TODO` / `FIXME` / `stub` / `not implemented` markers found in any of the
audited engine directories.

---

## 2. Findings (dead / broken / duplicate)

### F1 [HIGH] 70KB ConsciousnessOrchestrator is unreachable
`src/lib/consciousness/orchestrator/ConsciousnessOrchestrator.ts` (70KB) is
exported only through its own `index.ts` and `src/lib/consciousness/index.ts`.
**That barrel has zero importers in src.** The actual live planner is
`src/lib/sessionOrchestrator.ts` (39.7KB, 6 importers).
→ Either wire one orchestrator or delete the other; two orchestrators that
differ is a correctness hazard.

### F2 [HIGH] DirectorBrainPanel imports three modules that do not exist
`src/components/director-brain/DirectorBrainPanel.tsx` imports
`@/lib/director-brain/why-engine`, `@/lib/director-brain/knowledge-graph`,
`@/lib/director-brain/film-dna` — only `creative-interpreter.ts` and
`simulation.ts` exist. The panel itself is not imported anywhere.
→ Dead + broken. Delete or restore the missing modules.

### F3 [MED] consciousness/agents are effectively dead in runtime
`consciousness/agents/*` (60+ agents, state/stage/edge/insight) are only
reachable through the dead orchestrator barrel. The live counterpart is the
Deno port `_shared/adaptive-engine.ts`.

### F4 [MED] Client long-term memory helpers unused
`src/lib/memory/longTermMemory.ts` (`recallMemory`, `synthesizeTodayForMe`,
`buildServerMemory`) has **0 importers**. We fixed its endpoints earlier, but
nothing calls it. Server-side memory (composer + guide-chat) is live.

### F5 [MED] Dead session-shell modules
Zero importers: `session-shell/ambientBridge.ts`, `session-shell/preferences.ts`,
`session-shell/transitions.ts`, `session/migrate-runner.ts`,
`session/stepRuntimeMap.ts`.

### F6 [MED] Four composers still coexist
`src/lib/composer/composer.ts` (marked "do not wire"), `_shared/composer.ts`,
`compose-session-v3`, and the merged `session-composer`. Same debt flagged in
`docs/AUDIT-AI-BRAIN-ENGINES.md`.

### F7 [LOW] `scripts/typecheck-ratchet` baseline hides type errors
`DirectorBrainPanel`'s missing imports are the exact class of error the
ratchet baseline tolerates. `typecheck:strict` should eventually be the gate.

---

## 3. Docs alignment

- `docs/AUDIT-AI-BRAIN-ENGINES.md` — runtime, metering, CORS, pricing, 9
  direct-fetch functions; those are still open (not engine logic).
- `docs/SESSION_FLOW_ENGINES_COMPREHENSIVE.md` — anti-patterns: no resumability,
  no mid-session adaptation, client as source of truth risk.
- `docs/SYSTEM-ARCHITECTURE-COMPLETE.md` — 11 bands / 33 micro-levels, 6 dims +
  96 sub-dims, 4 session generations, memory layers, loop detector stack.
- `docs/CONSCIOUSOS_MASTER_BLUEPRINT.md` — 26-phase plan (P0–P25) + infra audit.

## 4. Recommended engine actions (in order)

1. **Pick one orchestrator.** Wire `sessionOrchestrator.ts` as the single live
   path; delete `ConsciousnessOrchestrator` (and its dead barrel) after moving
   anything useful into the live path.
2. **Delete `DirectorBrainPanel.tsx`** and dead `director-brain` leftovers.
3. **Delete the 5 dead session-shell/session files** (F5).
4. **Decide client memory:** either call `longTermMemory` from a real screen or
   delete it (F4).
5. **Collapse composers** to `session/compose` (client) + `compose-session-v3`
   (server copy rewrite); delete the rest.
6. **Add engine registry + tests** (P9) so orphan engines can't reappear:
   every engine registers with cadence + consumers; CI checks zero-import
   modules in engine dirs.
7. **Turn on `typecheck:strict`** for engine directories first.

## 4b. Resolved 2026-12-31 (F0 sweep)

- Deleted: `consciousness/orchestrator/` + `consciousness/agents/` (and their
  exports from `consciousness/index.ts`), `components/director-brain/` +
  `lib/director-brain/`, 5 dead session files (`ambientBridge`, `preferences`,
  `transitions`, `migrate-runner`, `stepRuntimeMap`), unused client
  `memory/longTermMemory.ts`, and 4 orphan consciousness modules
  (`dynamicGuruSelector`, `loopCalibration`, `masterRotation`, `practiceOutcomes`).
- Added `scripts/check-orphan-modules.mjs` (`npm run check:orphans`) + CI job —
  251 engine modules wired, zero orphans.
- Remaining from F0: strict typecheck on engine subset.

## 5. Engine coverage snapshot

- Live decision/composition path: **healthy** (deterministic, tested, safety
  preflight, 195+ tests green in prior runs).
- Duplicate/unreachable decision code: **1 dead orchestrator, 1 dead agent
  system, 1 broken panel**.
- Missing engines (from blueprint): Observation/Evidence engine, Mirror engine
  (118×7), Salience engine, Karma ledger, prediction/calibration wiring.
