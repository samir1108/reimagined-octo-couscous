# Full Bespoke Widget Program — Plan

Status: draft for approval · 2026-12-31
Scope: make every session-shell v2 widget a bespoke component while keeping one shared engine underneath.

---

## 1. What we are building

- **All v2 widgets** (currently 1991 definitions across 17 families) get their own component file, visual identity, motion, and interaction.
- **No duplicated logic.** Every bespoke widget uses the same runtime: drafts, events, telemetry, aftercare, pause/resume, reduced-motion, offline seal.
- **Registry stays lazy.** A widget is loaded only when the session reaches it.

Architecture in one line:

> bespoke component per widget, shared contract underneath, config only for content.

### Family inventory

| Family | Count |
|---|---|
| body | 121 |
| emotion | 121 |
| journal | 119 |
| inquiry | 119 |
| consciousness | 119 |
| attention | 119 |
| behavior | 117 |
| integration | 117 |
| arrival | 117 |
| devotion | 117 |
| breath | 117 |
| meta | 115 |
| sound | 115 |
| creative | 115 |
| relational | 115 |
| wisdom | 115 |
| signals | 113 |
| **Total** | **1991** |

Current state: ~35 widgets are bespoke in `src/components/session-shell/widgets-v2/implementations.tsx`; the rest render through `factory.tsx` + `generatedWidgets.tsx`.

---

## 2. Folder layout

```
src/components/session-shell/widgets-v2/
  bespoke/
    arrival/<widgetId>.tsx
    breath/<widgetId>.tsx
    ...
    registry.ts            // lazy() map — only entry point for implementations
  kit/
    WidgetStage.tsx        // shared frame, aura, seal bar, completion strip
    WidgetStep.tsx         // multi-step rail + dots
    WidgetCanvas.tsx       // R3F / canvas mount point (breath, trataka, nidra)
    motion.ts              // durations, springs, reduced-motion helpers
  runtime/
    useWidgetSession.ts    // emit wrapper + pause/resume/exit + start event
    useWidgetHaptics.ts    // phase cues
    useWidgetSound.ts      // single AudioContext
  implementations.tsx      // keeps re-export compatibility, points to bespoke registry
```

Rules:
- One widget = one file. No file contains two bespoke widgets.
- A widget file may import only `kit/`, `runtime/`, `lib/session-shell/widgets-v2/*`, and shadcn atoms.
- `generatedWidgets.tsx` remains until the last family migrates, then is deleted.

---

## 3. Widget contract (Definition of Done)

A widget is "done" when all 9 pass:

1. **Visual identity** — a distinct layout/visual, not a skin over a shared option list.
2. **Motion** — entrance + state transitions; `prefers-reduced-motion` still path.
3. **Interaction** — keyboard complete, focus visible, 44px targets, roving keys where needed.
4. **A11y** — `aria-live` for changing state, SR labels, progress semantics.
5. **Draft resume** — `useWidgetDraft` restores mid-widget state.
6. **Events** — `emit("complete", payload)` idempotent; skip/pause/exit available.
7. **Feedback** — haptic + optional sound cue at meaningful moments.
8. **Copy** — no exclamation, no streak/score language.
9. **Tests** — renders via registry, interaction test, snapshot, a11y smoke.

---

## 4. Shared kit to build first (Wave 0)

Before touching widgets:

- `runtime/useWidgetSession.ts` — wraps `emit`, emits `start` once, exposes `{ complete, skip, pause, exit }`.
- `kit/motion.ts` — fast/base/slow/breath/spatial durations; reduced-motion fallback.
- `kit/WidgetStage.tsx` — aura + frame + footer slot used by most widgets.
- `kit/WidgetStep.tsx` — step index, dots/rail, back/next controls.
- `kit/WidgetCanvas.tsx` — lazy canvas/R3F wrapper with pause on blur.
- `kit/feedback.ts` — haptic/sound bindings per event.
- Lazy bespoke registry + codemod that emits one stub component per widget from catalog.

Exit test: existing 35 bespoke widgets re-mounted through the new runtime with zero test regressions.

---

## 5. Waves

| Wave | Scope | Widgets | Deliverable | Exit gate |
|---|---|---|---|---|
| 0 | Shared kit + registry + stubs | 0 | runtime/kit, 1-file-per-widget stubs | existing suite green |
| 1 | Hero set (existing 35 + 15 new heroes) | 50 | fully crafted heroes: breath, timer, body scan, emotion, japa, trataka, nidra, journal, summary, safety | 50 pass DoD + visual snapshot |
| 2 | Core practice families | ~320 | breath, attention, body, emotion, arrival, inquiry (top half) | 25% catalog bespoke |
| 3 | Expression families | ~320 | journal, wisdom, devotion, relational | 40% |
| 4 | Change families | ~330 | behavior, integration, creative, sound | 55% |
| 5 | Depth families | ~330 | consciousness, signals, meta | 70% |
| 6 | Remaining body/emotion/journal/inquiry long tail | ~330 | rest | 85% |
| 7 | Long tail + delete factory fallback | ~310 | all 1991 | registry has 1991 bespoke entries, factory deleted |

Waves 2–7 run per family, in batches of 20–30, same interaction archetype together.

---

## 6. Budget estimate

At production batch speed with the shared kit:

- Wave 0 — ~5k credits
- Wave 1 — ~8k
- Waves 2–7 — 40–70 credits per widget in batches → ~75k–120k for the long tail

Realistic total for full bespoke: **~90k–140k credits**. Do not spend the whole 100k in one family; hold 10–15% for the hardening pass and fallback-removal.

---

## 7. Test and safety strategy

- One generated sweep test per family: every id renders and exposes its role/name.
- Interaction tests only for state machines with >1 step.
- Visual snapshots per family (light/dark) once per wave.
- a11y smoke (axe) per migrated family.
- No wave may reduce total passing tests.
- `generatedWidgets.tsx` and `factory.tsx` stay in place until the final wave; migration is purely additive.

---

## 8. Parallel execution

- One family per worker/session. Never two workers in the same family folder.
- Shared files (registry, kit) are written in Wave 0 only; later changes require coordinator merge.
- Batch order inside a family: simplest interaction → multi-step → canvas/audio.
- Each batch PR/commit message: `feat(widgets-v2): bespoke <family> <batch>`.

---

## 9. Risks and guardrails

- **Visual drift** → kit tokens are the only source of spacing/color; reviewers reject one-off arbitrary values beyond deliberate accents.
- **Bundle size** → no top-level static imports in registry; verify build after each wave.
- **Test explosion** → generated families use shared parameterized tests, not 2000 hand-written suites.
- **Credits burn** → stop at wave exit gates; never leave a family half migrated.

---

## 10. Execution trigger

On "go":
1. Build Wave 0 kit and registry stub.
2. Implement Wave 1 hero set.
3. Run full widget test suite + typecheck + build.
4. Report pass count and move to Wave 2.
