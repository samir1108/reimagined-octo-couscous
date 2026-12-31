# Widgets 1M Master Plan — Bespoke Program (phased, code-ready)

Status: approved plan · 2026-12-31
Companion: `docs/BESPOKE_WIDGET_PROGRAM.md` (execution + credits view)
This file defines the $1M edition: what we build, in what order, and exactly what gets coded in each phase.

---

## 0. North star

Make the widget layer the reason people stay in a session.

Every widget must feel **hand-made for that one gesture**:
- a breath widget feels like breathing,
- a body scan feels like attention moving through a body,
- a japa counter feels tactile like a mala,
- a summary feels like closing a sitting, not reading a form.

Baseline today (2026-12-31): 1991 v2 widgets, ~35 bespoke in `implementations.tsx`, ~1956 config-driven in `factory.tsx` + `generatedWidgets.tsx`, 2015 tests passing, kit atoms + primitives refined.

---

## 1. Budget ($1M, 12 months)

| Bucket | Amount | Output |
|---|---|---|
| Design + motion language | $220k | tokens v3, 17 family hero gestures, iconography, copy system |
| Bespoke engineering | $260k | 1991 bespoke widgets: 50 cinematic heroes + 350 signature + rest crafted |
| Sound + haptics | $90k | per-family audio palette, generative beds, phase cues, haptic map |
| Quality | $90k | WCAG 2.2 AA audit, device lab, visual snapshots, perf budgets |
| Widget Platform | $90k | Widget Studio v2 (live preview, props editor, A/B variants), SDK templates |
| Data & iteration | $100k | per-widget telemetry, completion/drop-off dashboards, A/B engine |
| Creative R&D | $60k | voice-first, biofeedback, generative/audio-reactive visuals |
| Reserve | $100k | hardening, localization, platform updates |

Credit view: full bespoke ≈ 90k–140k credits; the remaining budget goes to platform, audio, QA, measurement.

---

## 2. Target architecture

```
src/components/session-shell/widgets-v2/
  bespoke/
    <family>/<widgetId>.tsx      // one widget = one file
    registry.ts                  // lazy() map, single entry point
  kit/
    WidgetStage.tsx              // frame + family aura + seal/footer slots
    WidgetStep.tsx               // multi-step rail, dots, back/next
    WidgetCanvas.tsx             // lazy R3F/canvas mount with pause-on-blur
    motion.ts                    // fast/base/slow/breath/space + reduced-motion
    feedback.ts                  // haptic + sound bindings
  runtime/
    useWidgetSession.ts          // start-once, complete/skip/pause/exit, idempotent
    useWidgetDraftBridge.ts      // draft persistence + restore flag
  implementations.tsx            // compatibility shim → registry
```

Contract per widget (fixed): `{ def, emit, compact, events }` + all state derived from `useWidgetDraft`. No network inside render. Registry entries are `lazy(() => import(...))`.

---

## 3. Design language v3 (non-negotiables)

- **One gesture per family**: breath = orb, body = silhouette, attention = point/ring, emotion = wheel/wave, journal = page, wisdom = quote stage, devotion = lamp/bead, sound = waveform, relational = two-point canvas, behavior = single action tile, integration = seal, consciousness = observer ring, signals = meter, meta = container.
- **Motion**: fast 120ms, base 240ms, slow 400ms, breath 6s; springs 260/28; every animation has a reduced-motion still path.
- **Surfaces**: glass card, top hairline, family aura bloom, emerald seal state — existing shell is the base, v3 adds depth layering and stage transitions.
- **Type**: display serif for stage titles, sans for cues, mono/tabular for counts.
- **Copy**: no exclamation, no streaks/scores, second person, 1–3 short sentences.
- **A11y**: WCAG 2.2 AA, keyboard complete, `aria-live` for state, 44px targets, contrast ≥ 4.5.

---

## 4. Phases

### Phase 0 — Foundation (Weeks 1–2)
Code:
- `kit/motion.ts`, `kit/feedback.ts` (haptic + sound), `runtime/useWidgetSession.ts`, `kit/WidgetStage.tsx`, `kit/WidgetStep.tsx`, `kit/WidgetCanvas.tsx`.
- `bespoke/registry.ts` with lazy loader + generated placeholder stubs per widget (codemod).
- Test generator: one parameterized sweep test for all 1991 ids.
- Fix any drift between `catalog.ts` BUILT_SET and registry.

Exit gate: existing 2015 tests green; new stubs render behind registry; build size unchanged (all lazy).

### Phase 1 — Hero 50 (Weeks 3–6)
- Upgrade the existing 35 bespoke widgets onto Phase 0 runtime.
- Add 15 new heroes drawn from top families (breath, attention, body, devotion, integration, sound).
- Deliver the 50 to the 9-point DoD: custom visual, motion, keyboard, SR, draft resume, events, haptics/sound, copy, tests + snapshot.

Exit gate: 50 heroes pass DoD; reduced-motion routes verified; visual snapshots committed.

### Phase 2 — Core practice families (Weeks 7–12)
Families: `breath`, `attention`, `body`, `emotion`, `arrival`, `inquiry` (~697 widgets).
- Batch 20–25 widgets, same interaction archetype together.
- Interaction archetypes first: safety/check-in, scale, body-map, breath, timer, wheel.
- Delete nothing yet; factory remains fallback.

Exit gate: ≥35% catalog bespoke; per-family sweep + a11y smoke green.

### Phase 3 — Expression families (Weeks 13–18)
Families: `journal`, `wisdom`, `devotion`, `relational` (~466 widgets).
- Writing surfaces: page/letter/poem/almanac; quote stage with reveal; lamp/bead visuals; two-point relational canvas.
- Copy review for every family; snapshots light/dark.

Exit gate: ≥60% catalog bespoke.

### Phase 4 — Change families (Weeks 19–24)
Families: `behavior`, `integration`, `creative`, `sound` (~464 widgets).
- Action-tile + commitment visuals; seal rituals; canvas/illustration for creative; waveform + mixer for sound.
- Audio palette wired per family (optional playback).

Exit gate: ≥80% catalog bespoke; audio fallback safe without devices.

### Phase 5 — Deep families (Weeks 25–30)
Families: `consciousness`, `signals`, `meta` (~349 widgets).
- Observer ring/awareness visuals; instrument-style signal meters; session container controls.

Exit gate: ≥92% catalog bespoke.

### Phase 6 — Long tail + hardening (Weeks 31–38)
- Remaining body/emotion/journal/inquiry long-tail widgets.
- Delete `factory.tsx` + `generatedWidgets.tsx` when the last id migrates.
- Accessibility certification pass; performance budgets; bundle audit; offline/resume audit.
- Widget Studio v2: live preview pane, props/config editor, A/B variant switch, telemetry overlay.

Exit gate: 1991/1991 bespoke; factory deleted; full suite + build + typecheck green; a11y failures 0; p95 open-to-interactive <150ms.

---

## 5. Definition of Done (per widget)

1. Distinct visual identity (not a skin over a shared option list).
2. Motion with reduced-motion still path.
3. Keyboard complete + visible focus + 44px targets.
4. A11y: SR labels, `aria-live`, progress semantics.
5. Mid-widget draft resume.
6. `emit("complete", payload)` idempotent; skip/pause/exit available.
7. Haptic/sound feedback at meaningful moments.
8. Copy rules pass (no exclamation, no score/streak language).
9. Tests: registry render, interaction (if multi-state), snapshot, a11y smoke.

---

## 6. KPIs

| KPI | Target |
|---|---|
| Widgets bespoke | 1991 / 1991 |
| Bespoke DoD pass | 100% |
| Mid-widget resume | 100% |
| Offline seal success | 100% |
| Open-to-interactive p95 | < 150ms |
| A11y failures | 0 |
| Copy violations | 0 |
| Hero widget completion rate | +25% vs baseline |
| Mid-session drop-off on hero steps | −20% vs baseline |

---

## 7. Code execution order (what happens when "go" is said)

1. Phase 0 kit + runtime + registry stubs; run full widget tests.
2. Phase 1 heroes: start with `breath` family (breath_orb, breath_hold, sigh_reset, box_breath …), then `body_scan`, `trataka`, `japa_counter`, `yoga_nidra`, `emotion_wheel`, `ambient_mixer`, `session_summary`.
3. After each batch: typecheck, lint, widget test suite, visual snapshot.
4. Report: files changed, tests passed, next batch.
5. Never start a new phase with an open regression from the previous one.

---

## 8. Guardrails

- One widget per file; no cross-widget imports.
- Shared kit changes only in the coordinator pass (avoid parallel merge conflicts).
- Keep `factory.tsx` fallback until the final migration wave.
- Verify bundle after each wave (all bespoke components lazy-loaded).
- Stop at phase exit gates; do not half-migrate a family.
