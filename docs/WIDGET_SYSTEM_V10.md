# Widget System v10 — World-Class Blueprint

Status: 2026-12-03 · Supersedes the ad-hoc 17-engine layout.
Principle: **a finite kit, openly composed.** A new practice is data. A new mechanic is one molecule. Nothing else ships.

---

## 0. Principles

1. **One interaction language.** Every widget opens, cues, acts, seals the same way.
2. **Content is data, never code.** Copy, phases, options, safety live in a versioned spec.
3. **Closed kit, open composition.** 45 atoms + 20 molecules cover unbounded widgets.
4. **Safety before aesthetics.** A stop path exists on every screen; holds are never forced.
5. **Accessible by default.** Keyboard, screen reader, reduced motion, contrast, 44px targets.
6. **Offline-first.** Sealing never blocks on network; results queue and replay.
7. **Measurable.** Every molecule emits the same lifecycle events.

---

## 1. Layer cake

```
L0 FOUNDATIONS     tokens · motion physics · sound palette · haptics · i18n copy rules
L1 ATOMS (45)      smallest visual/interactive units, no business logic
L2 MOLECULES (20)  complete interaction surfaces, own state machine + telemetry
L3 ADAPTERS        engine/config → molecule props (thin, declarative)
L4 CATALOG        300 authored widgets = config over molecules
L5 COMPOSE        AI WidgetSpec blocks → molecules; sessions → widgets
L6 SERVICES       persistence · telemetry · safety · offline · TTS/STT · A/B
```

Dependency rule: **L(n) may import only L(<n).** No molecule imports an adapter; no atom imports a molecule.

---

## 2. L0 — Foundations

### 2.1 Tokens (`kit/tokens.ts`)

| Group | Scale |
|---|---|
| Type | display 28/32 · title 20/28 · body 16/26 · caption 13/20 · micro 11/16 · serif/sans/mono families |
| Space | 0,1,2,3,4,5,6,8,10,12,16 (×4px) |
| Radius | sm 8 · md 12 · lg 16 · xl 24 · full |
| Color | semantic only: `bg surface card border text muted primary accent danger success`, gate accents `dawn day dusk night` |
| Density | comfortable · compact (mobile landscape) |

### 2.2 Motion physics

| Token | Value | Use |
|---|---|---|
| `fast` | 120ms | chips, toggles |
| `base` | 240ms | state changes |
| `slow` | 400ms | stage transitions |
| `breath` | 6000ms | orb pacing |
| `enter` | cubic-bezier(0.16,1,0.3,1) | arrivals |
| `exit` | cubic-bezier(0.4,0,1,1) | dismissals |
| spring | 260/28 | sheets, pickers |

Reduced motion: durations collapse to 0, orb becomes a static gradient, no parallax.

### 2.3 Sound palette (`kit/sound.ts`)

`bell · bowl · chime · drone · rain · noise` — each with gain, fade-in/out, and a single-shot mode. Every molecule receives `sound` bound to the global AudioContext, never its own.

### 2.4 Haptics (`kit/haptics.ts`)

`tick · soft · double · roll · seal` — mapped to Web Vibration where available; no-ops elsewhere.

### 2.5 Copy rules (enforced by test)

- No exclamation marks. No streaks, scores, "level up", "perfect", "failed".
- Instructions are 1–3 short sentences, second person, present tense.
- Every risky practice carries a stop/consent line.
- Labels ≤ 60 chars, prompts ≤ 400, safety ≤ 400.

---

## 3. L1 — Atoms (45)

| Group | Atoms |
|---|---|
| Text | `DisplayTitle` `CueText` `BodyCopy` `QuoteBlock` `Attribution` `Divider` `IconBadge` |
| Time | `TimerRing` `CountdownDigits` `ProgressRail` `ProgressDots` `PhaseTimeline` `TallyBadge` `CompletionSeal` |
| Input | `TextField` `TextArea` `VoiceButton` `ChoiceChip` `ChoiceCard` `CheckRow` `ScaleTrack` `RatingDots` `StepperCounter` |
| Somatic | `BreathWave` `BreathPacer` `BodyRegion` `BodySilhouette` `PulseDot` `GroundContact` |
| Audio | `AudioWave` `VolumeDial` `TrackCard` `BellButton` `MalaRing` `BeadDot` |
| Stage | `StageFrame` `StageBackdrop` `OrbStage` `SceneCanvas` `TransitionVeil` |
| Feedback | `SafetyNote` `StopButton` `ErrorState` `EmptyState` `OfflineBadge` `SaveState` |
| Controls | `PrimarySeal` `GhostAction` `SkipAction` `PauseAction` `BackAction` |

Atom contract: props-only, no fetching, no timers except `TimerRing`/`BreathWave`, `aria-*` required where interactive.

---

## 4. L2 — Molecules (20)

Each molecule owns: layout, state machine, validation, persistence hook, telemetry, safety affordance.

| # | Molecule | Engines served | Owns |
|---|---|---|---|
| 1 | `PhasePlayer` | guided, breath, breath_hold | phases, pacing, pause/resume, bell |
| 2 | `TimerStage` | timer | countdown · stopwatch · interval |
| 3 | `ObservationPad` | observation | focus, categories, tally, notes |
| 4 | `InputStudio` | writing, reflection, inquiry, intention | prompts, autosave, minChars, voice |
| 5 | `SelectorPad` | selection, checklist | single/multi, min selections, progress |
| 6 | `ScalePad` | rating, emotion intensity | anchors, gesture, pre/post |
| 7 | `JapStage` | jap | target, phrase, mala ring, haptics |
| 8 | `BodyStage` | body_map, somatic | regions, standing/quick variants, consent |
| 9 | `AudioStage` | ambient, audio, chant | tracks, mixer, fades, bells |
| 10 | `VisualStage` | visualization, imagery | scenes, script timeline, R3F |
| 11 | `EmotionStage` | emotion | 2-axis pad, body link, vocabulary |
| 12 | `PracticeStage` | experiment, challenge | staged steps, check-ins, abort |
| 13 | `CustomStage` | custom spec | block stepper (maps blocks → atoms/molecules) |
| 14 | `VoiceStage` | custom spec (`voice` block) | STT, transcript edit, seal |
| 15 | `DrawStage` | custom spec (`draw` block) | somatic sketch, export |
| 16 | `ConstellationStage` | custom spec (`constellation` block) | drag people near/far |
| 17 | `TimelineStage` | custom spec (`timeline` block) | mood band over days |
| 18 | `DialogueStage` | chat | probes, turns, no open-ended AI |
| 19 | `ReviewStage` | reflection (structured) | question stack, summary |
| 20 | `ClosingStage` | session_close, integration | carry-forward, save policy |

### 4.1 Molecule state machine (shared)

```
idle → opened → running → paused ↔ running → sealed
                   ↘ errors ↙        ↘ abandoned
```
Every transition emits `widget.opened|started|paused|resumed|sealed|skipped|abandoned|errored`.

### 4.2 Molecule result contract

```ts
interface WidgetResult {
  widgetId: string;
  engine: Engine;
  molecule: MoleculeId;
  version: number;
  startedAt: string;
  endedAt: string;
  activeMs: number;
  pausedMs: number;
  payload: Record<string, unknown>;
  summary: string;
  safety: { stopped: boolean; noteShown?: string };
}
```

### 4.3 Persistence contract

Molecules export `serialize(state)` / `hydrate(snapshot)` so pause, reload, and cross-device resume restore mid-widget, not just the step index.

---

## 5. L3 — Adapters (17 → 20)

An adapter is a pure function `(definition) => MoleculeProps`. It may rename keys and pick variants; it may **not** own layout, timers, or state.

| Engine | Molecule | Variant |
|---|---|---|
| guided | PhasePlayer | phases |
| breath | PhasePlayer | pattern |
| breath_hold | PhasePlayer | rounds + safety |
| timer | TimerStage | countdown/stopwatch/interval |
| observation | ObservationPad | focus/categories/tally |
| writing | InputStudio | free prompts |
| reflection | InputStudio | question stack |
| inquiry | InputStudio | contemplation |
| intention | InputStudio | phrase + review time |
| selection | SelectorPad | single |
| checklist | SelectorPad | multi + min |
| rating | ScalePad | labelled |
| emotion | EmotionStage | valence/arousal |
| jap | JapStage | mala |
| body_map | BodyStage | regions |
| ambient/audio | AudioStage | tracks |
| visualization | VisualStage | scenes |
| experiment/challenge | PracticeStage | steps |
| chat | DialogueStage | probes |
| custom | CustomStage | blocks |

---

## 6. L4 — Catalog (300)

Each row declares: `id label family molecule variant seconds intensity description safety tags config`.
Rules:
- `config` is validated against the molecule's schema (zod), not free-form.
- No row may exist without a molecule and a passing schema.
- Copy rules tested across all rows.

---

## 7. L5 — Compose runtime

### 7.1 WidgetSpec v2 (additive to v1)

```ts
interface WidgetSpecV2 {
  version: 2;
  title; subtitle?; seconds; intensity?; safety?;
  tokens?: { vLevel?; gate?; loop? };            // resolved placeholders
  blocks: Block[];                                // each: { id?, when?, ... }
}
```
New blocks map to molecules: `voice`, `draw`, `constellation`, `timeline`, `mala`, `audio`.
Branching: `choice` block may declare `next: { [optionId]: blockId }`; skip via `when` expressions.
Compatibility: v1 specs auto-upgrade (identity mapping); validator accepts both.

### 7.2 Resolution precedence

```
widgetSpec (validated) → explicit widgetId → kind default → family default → safe fallback
```

### 7.3 Unbounded sessions

No step-count limit; plan-level validation only checks each step resolves and total time is sane. A 250-step sitting is a supported case (tested).

---

## 8. L6 — Services

| Service | Contract |
|---|---|
| Telemetry | same event schema for all molecules; buffered; offline-queued; no PII in event text |
| Persistence | step snapshot + per-molecule snapshot; versioned; migrated |
| Safety | crisis gate before any AI; stop path; risky-practice notes; hold caps |
| Offline | seal → queue → replay; never blocks UI |
| Voice | STT (Deepgram) + TTS (ElevenLabs) behind one `speak()`/`listen()` API |
| Audio | single AudioContext; tracks/assets registry; fade engine |
| A/B | variant assignment per widget; scored by completion + shift |
| i18n | labels/prompts translated; TTS-safe lengths |

---

## 9. Quality gates (the 11/10 rubric)

A molecule ships only when **all** pass:

1. **A11y** WCAG 2.2 AA; keyboard complete; SR labels; `aria-live` for time/phase; contrast ≥ 4.5.
2. **Reduced motion** every animation has a still path.
3. **Responsive** 320–1440, safe areas, landscape, no horizontal scroll.
4. **Performance** open-to-interactive < 150ms; 60fps; molecule chunk < 50KB gz; lazy.
5. **Reliability** offline seal, idempotent completion, retry, zero data loss.
6. **Resume** mid-widget hydrate for every state.
7. **Safety** stop path + note slot + risky-practice copy.
8. **Copy** no exclamation/streak/score; tone test.
9. **Telemetry** all lifecycle events emitted.
10. **Tests** unit + interaction + a11y + snapshot; no regressions.
11. **Visual** dark/light/gate accents verified.

---

## 10. Folder structure

```
src/lib/session-shell/widgets/
  catalog.ts            authoredCatalog.ts       authoredRich.ts
  stepWidgets.ts        spec.ts                   specRegistry.ts
  kit/
    tokens.ts  sound.ts  haptics.ts  copy.ts
    atoms/            (45 components)
    molecules/        (20 components + state machines)
    adapters/         (17 engine adapters)
    registry.ts       (molecule lookup)
    telemetry.ts  persistence.ts  a11y.ts
src/components/session-shell/widgets/
  StepWidget.tsx      (now a 20-line switch to molecules)
```

---

## 11. Governance

- **Add a widget:** catalog row + validated config. No component, no PR to the kit.
- **Add a mechanic:** new molecule + adapter + optional spec block + rubric + tests.
- **Change a widget's shape:** new molecule variant, never a one-off screen.
- **Versioning:** spec versioned; molecules declare capability version; plans stamped (already implemented).
- **Deprecation:** molecule marked deprecated → adapter routes to successor → removal after two waves.

---

## 12. Roadmap (10×)

| Phase | Waves | Deliverable | Exit test |
|---|---|---|---|
| A. Foundations | 1–2 | tokens, motion, sound, haptics, copy gates | lint + tone test |
| B. Core kit | 3–4 | 14 atoms + 4 molecules (PhasePlayer, ObservationPad, InputStudio, SelectorPad) | parity on ~200 widgets |
| C. Engine port | 5–7 | all 17 engines → adapters; delete bespoke layouts | 0 bespoke screens |
| D. Depth | 8–9 | ScalePad gesture, JapStage mala, BodyStage variants, AudioStage mixer | rubric on each |
| E. New mechanics | 10–11 | VoiceStage, DrawStage, ConstellationStage, TimelineStage | 4 new molecules |
| F. Intelligence | 12–13 | telemetry table, A/B, branching, adaptation | dashboard |
| G. Hardening | 14–16 | a11y/offline/perf/visual audit, docs, removal of dead engines | full suite + build |

---

## 13. KPIs

| KPI | Target |
|---|---|
| Widgets on the kit | 100% |
| Bespoke layouts remaining | 0 |
| Rubric pass per molecule | 11/11 |
| Mid-widget resume | 100% |
| Offline seal success | 100% |
| Open-to-interactive p95 | < 150ms |
| A11y failures | 0 |
| Test count | ≥ 250 |
| Copy-rule violations | 0 |

---

## 14. First three commits

1. `kit/tokens.ts`, `kit/motion.ts`, `kit/sound.ts`, `kit/haptics.ts`, `kit/copy.ts` + tone test.
2. Atoms: `CueText`, `TimerRing`, `ProgressRail`, `ChoiceChip`, `TextArea`, `SafetyNote`, `PrimarySeal`, `StageFrame`.
3. Molecules: `PhasePlayer` + `ObservationPad`, port `GuidedPracticeWidget`, `TimerWidget`, `BreathingOrb`, `ObservationScreen`; parity tests.
