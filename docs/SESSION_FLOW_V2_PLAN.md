# Session Flow V2 — Audit & Plan (hold-orb → whole sitting)

Date: 2027-01-01
Scope: the complete path that starts when the orb is **held** on Home and ends when the sitting is sealed.
Files audited: `src/pages/Home*.tsx`, `src/components/orb/*`, `src/hooks/useHomeOrb.ts`,
`src/components/home/TimeAskSheet.tsx`, `src/lib/session-shell/api.ts`, `src/lib/session-shell/SessionShellContext.tsx`,
`src/components/session-shell/GuidedFlowShell.tsx`, `src/components/session-shell/widgets/HoldOrb.tsx`,
`src/components/session-shell/widgets/SealDock.tsx`, `src/components/session-shell/widgets/StepWidget.tsx`,
`src/components/session-shell/SessionPresence.tsx`, `src/components/home/SessionOrbStage.tsx`,
`src/pages/GenerativeSessionPage.tsx`.

---

## 1. The flow as it exists today (as-built)

```mermaid
flowchart TD
  A[Home orb] -->|hold 900ms OrbControl| B[onHold]
  B -->|Home.tsx / useHomeOrb| C[startDailySession → hardcoded 12min/medium/sequence]
  B -->|HomeV2/V3/V4| D[TimeAskSheet]
  B -->|PresenceOrb| D
  B -->|PreJourney/Foundation/OrbPractice| E[other behaviour]
  D --> F[startGenerativeSession]
  C --> F
  F --> G[compose-session-v3 → fallback session-composer]
  G --> H[/app/session/:id/]
  H --> I[GenerativeSessionPage load + preflight]
  I --> J{steps > 1?}
  J -->|yes| K[Agenda: SessionOrbStage 2400ms + agenda cards]
  J -->|no| M[Step card 0]
  K -->|hold Begin 1600ms| M
  M -->|hold Begin 1600ms| N[StepWidget practice]
  N -->|SealDock hold 2000ms| O[handleStepDone → goToNext contract]
  O -->|satisfied| P[next step card]
  O -->|not satisfied| Q[recorded as skipped, Not counted]
  P --> M
  O -->|last| R[endNow → completeGenerativeSession]
  R --> S[SessionCompleteScreen]
```

Every stage above is a separate implementation with its own rules. There is no single flow
machine, no shared orb gesture contract, and no single place that knows "what state is this
sitting in".

---

## 2. Stage-by-stage audit

Severity: **P0** = breaks the flow / loses data / dead promise · **P1** = inconsistent UX / debt · **P2** = polish.

### A. Orb gestures (entry)

| # | Finding | Sev | Evidence |
|---|---|---|---|
| A1 | **Four different hold thresholds.** Home orb `HOLD_MS = 900`, Step Begin `1600`, Seal default `2000`, legacy home orb `4.5s`. A user learns one gesture and it means different timing on every screen. | P1 | `OrbControl.tsx:9`, `GuidedFlowShell.tsx:236`, `HoldOrb.tsx:31`, `components/home/ConsciousnessOrb.tsx` |
| A2 | **Hold fires the callback at 900ms while the finger is still down**, with no release-to-cancel; HoldOrb instead commits on release after the ring closes. Two conflicting gesture semantics. | P0 | `OrbControl.tsx:76-79` vs `HoldOrb.tsx:57-68` |
| A3 | **Live Home hold bypasses the time card and invents the sitting**: fixed 12 min / medium / sequence / forest, while the file header still promises "Hold → time-ask sheet". | P0 | `Home.tsx:254-259`, `useHomeOrb.ts:107-121` |
| A4 | **Five Home variants implement the same flow five times** (Home, HomeV2, HomeV3, HomeV4, ConsciousOSHome) with drift (telemetry, time sheet, themeId, prescription). Only Home is routed plus `GlobalPresenceOrb`. | P1 | `App.tsx:35,486,547`, grep `startDailySession` |
| A5 | **Gesture meaning is not stable across orbs.** Home V2–V4: tap AND hold both start a sitting, triple = practice. Home: tap = fullscreen meditation, hold = sitting. PresenceOrb: tap=witness, double=neti, triple=inquiry, hold=time card. | P0 | `Home.tsx:256-269`, `HomeV4.tsx:583-587`, `PresenceOrb.tsx:282-288` |
| A6 | **Silent no-op while busy.** `if (regenerating) return;` and no disabled state on the orb — the user holds and nothing happens. | P1 | `useHomeOrb.ts:108`, `HomeV4.tsx:354` |
| A7 | **Keyboard cannot hold.** `OrbControl` Enter/Space only calls `onActivate` (not the hold action), so keyboard users cannot begin a sitting from Home; in `HoldOrb` they must hold the key for the full duration with no alternative. | P1 | `OrbControl.tsx:114-119`, `HoldOrb.tsx:108-117` |
| A8 | **No hold funnel telemetry.** `hold_started / hold_abandoned / hold_completed` are never recorded (only HomeV2 logs `orb_activate`). Drop-off is unmeasured. | P1 | grep `orb_activate` |
| A9 | **Pointer leave cancels mid-hold** (`OrbControl.finish` / `onPointerLeave`) even with pointer capture, so a small finger drift can cancel silently in some browsers. | P2 | `OrbControl.tsx:132-137` |
| A10 | **Orb visual does not read the session-store.** `orb.breathe/wake/mirror/pause/resume/exhale` are emitted by `GuidedFlowShell` but **no component subscribes** to `orb.subscribe`; the "sitting's visual spine" is dead code today. | P0 | `src/lib/session-shell/orb.ts`, only usage in `GuidedFlowShell.tsx:563-581,831-832` + test |

### B. Intake (time / energy / intent)

| # | Finding | Sev | Evidence |
|---|---|---|---|
| B1 | TimeAskChoice is persisted only in `localStorage("time-ask:last")` on the device; another device starts from defaults. | P2 | `TimeAskSheet.tsx:46,135` |
| B2 | The `mode`/`ambient`/`intent` are dropped entirely on the live Home path (A3). | P0 | `useHomeOrb.ts:114-120` |
| B3 | `onTalkFirst` (pre-session guide check-in) only exists in HomeV4; live Home has no route to it. | P1 | `HomeV4.tsx:682-708` vs `Home.tsx` |

### C. Composition

| # | Finding | Sev | Evidence |
|---|---|---|---|
| C1 | Composing has no elapsed time / soft timeout / retry on the orb overlay; the user can stay on a still orb indefinitely. | P1 | `Home.tsx` ObserveOrbScreen; prior audit §4.5 |
| C2 | Two entry surfaces send different context: `HomeV4` sends `themeId`, `PresenceOrb` sends `themeId: null` and adds prescription/suitability/need — the sitting quality depends on which orb was held. | P1 | `HomeV4.tsx:390-402` vs `PresenceOrb.tsx:197-220` |
| C3 | Offline is a hard stop (`session_compose_failed: offline`) with only a toast; no "will compose when online" affordance. | P2 | `api.ts:652-656` |

### D. Session load + preflight

| # | Finding | Sev | Evidence |
|---|---|---|---|
| D1 | A plan with one step skips the agenda and opens the step card directly — correct, but the intro/frame is then hidden behind the "What is this?" toggle. | P2 | `GenerativeSessionPage.tsx:136` |
| D2 | Failing preflight sends the user to a card that **replaces** their sitting with a recomposed one (new session id), losing any progress. Acceptable, but not stated. | P2 | `GenerativeSessionPage.tsx:52-79` |

### E. Agenda / orb reveal

| # | Finding | Sev | Evidence |
|---|---|---|---|
| E1 | `SessionOrbStage` appears every time `GuidedFlowShell` mounts with `isAgenda`; it auto-hides after 2.4s or on any tap, and **tapping the reveal can also click through** to whatever is behind. | P1 | `GuidedFlowShell.tsx:918-929`, `SessionOrbStage.tsx:46` |
| E2 | The reveal orb is not the Home orb size/position — the "orb expands" illusion is a jump (known debt). | P2 | prior audit §5 |
| E3 | Agenda header offers "Change" (widget chooser) but the non-agenda step card never does — the reader cannot swap a practice once past the agenda. | P1 | `GuidedFlowShell.tsx:940-948`, no chooser trigger in feed |
| E4 | The agenda `orb.breathe`/`settle` never changes the orb (A10). | P0 | A10 |

### F. Step card

| # | Finding | Sev | Evidence |
|---|---|---|---|
| F1 | `HoldOrb` Begin aria-label says "hold 2 seconds" for 1600 ms (`Math.round(1.6)`). | P2 | `HoldOrb.tsx:118` |
| F2 | `handleBegin` calls `setActiveWidget` **inside** the `setFeed` state updater (impure updater; double-fires in StrictMode). | P1 | `GuidedFlowShell.tsx:834-839` |
| F3 | "Not now" opens a reason sheet, but a step that auto-upgrades to "Not counted" (contract fail) is recorded as skip with **no reason and no user feedback**; the feed says "Not counted". | P1 | `GuidedFlowShell.tsx:858-864` |
| F4 | `lastPushedCursor` is a ref initialised to -2 — on resume the feed shows intro + current step only; prior completed/skipped cards are gone (rail keeps the ledger). | P2 | `GuidedFlowShell.tsx:559,688-694` |

### G. Practice widget

| # | Finding | Sev | Evidence |
|---|---|---|---|
| G1 | Two seal paths: kit engines (`guided/observation/writing/selection`) render inside the kit's own molecules (their own SealDock); all others use the shell's `SealDock`. Same hold, two code paths. | P1 | `StepWidget.tsx:283-297`, `kit/molecules.tsx:143,194` |
| G2 | `SealDock` passes `hint` but `HoldOrb` only renders `hint` for `variant="orb"` (pill never shows it). | P2 | `SealDock.tsx:30-36`, `HoldOrb.tsx:157` |
| G3 | `HoldOrb` has no touch-action guard, so mobile long-press can raise the context menu / selection mid-hold (button has `select-none` but not `touch-none`). | P1 | `HoldOrb.tsx:121-130` |
| G4 | HoldOrb timers: 24 ms `setInterval`; in a backgrounded tab it is throttled, and the two `setTimeout`s (re-arm 600 ms, cancel 0 ms) are not cleared on unmount → state update after unmount. | P2 | `HoldOrb.tsx:43-84` |
| G5 | No haptic tick when the ring closes; other orb gestures chime. Feedback is inconsistent. | P2 | compare `ConsciousnessOrb.tsx:50-82` |
| G6 | `onPointerLeave` cancels even when pointer is captured; inconsistent across platforms. | P2 | `HoldOrb.tsx:104-106` |

### H. Step completion → next

| # | Finding | Sev | Evidence |
|---|---|---|---|
| H1 | Contract decides ✓ and the ledger — good. But `recordCurrent` stores the normalised payload; skip of contract-fail carries no reason (F3). | P1 | `SessionShellContext.tsx:322-345` |
| H2 | `breath-pause` is pushed to the feed; `thread()` phase never fired (dead state in the store). | P2 | `GuidedFlowShell.tsx:863` |

### I. Completion

| # | Finding | Sev | Evidence |
|---|---|---|---|
| I1 | **Sitting time includes paused time.** `totalSeconds = Date.now() - startedAtMs`, while `pausedTotalMs` is only used for the clock display. | P0 | `GuidedFlowShell.tsx:724` vs `1046-1049` |
| I2 | **No offline enqueue on this path.** `UniversalSessionShell` enqueues failed completions; `GuidedFlowShell.endNow` does not, while `SessionPresence` still claims "Offline · saved on this device, will land later". Completion failure only shows a local `ok:false` screen. | P0 | `GuidedFlowShell.tsx:741-756`, `SessionPresence.tsx:62-70`, `UniversalSessionShell.tsx:81-82` |
| I3 | On completion failure the result screen shows zeros (karma 0, etc.) with no retry action visible in the shell (the complete screen only gets `syncError`). | P1 | `GuidedFlowShell.tsx:745-756` |
| I4 | `beforeunload` warns even while paused/save&exit, and even though state is auto-persisted. | P2 | `GuidedFlowShell.tsx:704-713` |
| I5 | On finish, only the current session's widget-choice key is removed; other stale `session-shell:*` keys are never swept. | P2 | `GuidedFlowShell.tsx:730` |

### J. Pause / resume / persistence

| # | Finding | Sev | Evidence |
|---|---|---|---|
| J1 | `paused` is written to `session_states.metadata` but **not** to the localStorage snapshot (`PersistedShape` has no field) and **not restored** (`paused` state initialises false). Reloading a paused sitting silently resumes it. | P1 | `SessionShellContext.tsx:50-59,110,201-205` |
| J2 | Chosen widgets (`session-shell:<id>:widgets`) live only in localStorage, not in the cross-device checkpoint → a resumed sitting on another device loses the reader's swap. | P1 | `GuidedFlowShell.tsx:523-540` |
| J3 | `selectedState` hydration merges completedWidgetIndices only when non-empty; other fields silently ignore empty arrays (fine) but a `cursor_step_index` of 0 is treated as "no change" (`>= 0` set → sets 0 — OK). | P2 | `SessionShellContext.tsx:152-153` |
| J4 | Resume cursor (sessionContinuity) and the shell snapshot are two separate stores; a crash between them can show "resume" while cursor resets. | P2 | `sessionContinuity.ts` vs `SessionShellContext.tsx` |
| J5 | Session resume is only reachable from Home `Resume` card; the paused overlay's "Leave it open" leaves without navigating (`onLeave={() => navigate("/app")}` only) — paused state not focused in selection. | P2 | `GuidedFlowShell.tsx:1164-1170` |

### K. Orb lifecycle / visuals

| # | Finding | Sev | Evidence |
|---|---|---|---|
| K1 | The `orb` store is imperative and write-only: 7 phases, 4 never used (`settle`, `thread`, etc.), no subscriber, no reset on completion. | P0 | A10 |
| K2 | Two orb visual stacks (`components/orb/*` → R3F) and legacy `components/home/ConsciousnessOrb.tsx` (4.5 s hold) still exported. | P1 | prior audit §4.1 |
| K3 | `OversoulOrbExperience.tsx` is 0 bytes. | P2 | — |
| K4 | `SessionOrbStage` and `GenerativeSessionPage` loading both render `HomeOrb` at different sizes than Home → jumpy hand-off. | P2 | `SessionOrbStage.tsx:49-51` |

### L. Telemetry

| # | Finding | Sev | Evidence |
|---|---|---|---|
| L1 | Step shown/completed/skipped events are recorded, but there is no end-to-end funnel keyed by `sessionId`: hold → intake → compose → enter → step → seal → complete. | P1 | `SessionShellContext.tsx:221-235`, no compose/hold events |
| L2 | Skip reason is stored in the step event payload but never fed back to the composer to avoid repeating the same step type. | P2 | — |

### M. Accessibility

- A7 keyboard cannot hold; `HoldOrb` has no live-region progress (no `aria-valuenow`/`role=progressbar`).
- Orb button has no disabled/busy state (A6).
- `SessionPresence` pause dialog is a proper dialog; `SessionSheet` in shell has focus auto-move to Close (good) but no focus trap.
- Reduced motion respected in HoldOrb transition and SessionOrbStage; fine.

### N. Codebase duplication

- 5 Home variants + PresenceOrb + PreJourney + FoundationCourseBanner + OrbPractice each implement orb gesture → session start.
- Two hold components (`OrbControl`, `HoldOrb`) and a legacy third (`components/home/ConsciousnessOrb`).
- Two shells: `GuidedFlowShell` (live) and `UniversalSessionShell` (legacy, partly synced via `orb.ts`).
- Dead `useSessionFlow`/`sessionFlow.ts` phase script coexists with `promptDirector` (documented as legacy).

---

## 3. V2 — one flow, one orb, one state machine

### 3.1 Principles

1. **One gesture contract**: one hook (`useHoldGesture`) + one set of named thresholds, used by the Home orb, the step Begin control, and the Seal dock.
2. **One flow machine**: a single reducer owns *everything* from orb hold to completion. The orb visual, the shell UI, persistence and telemetry are all derived from it.
3. **The orb is state-driven**: the store becomes a `SessionFlow` slice the orb reads (`phase`, `charge`, `gate`, `engine`, `intensity`, `paused`), not imperative fire-and-forget calls.
4. **No silent drops**: busy, offline, composition, completion failure all have explicit states and one recovery action each.
5. **Persist the whole sitting, once**: `session_states` is the single cross-device checkpoint (cursor, paused, chosen widgets, elapsed, feed reconstructable); localStorage is only its crash mirror.

### 3.2 The V2 machine

```
idle
  └─ holdBegin            → choosing
choosing (TimeAskSheet; prefill from last choice)
  └─ confirm              → composing
  └─ talkFirst            → guideCheckin → back to choosing
composing
  ├─ composed(sessionId)  → loading
  ├─ failed(reason)       → composeError (retry | change | home)
  └─ timeout(20s)         → composeError
loading (load plan)
  ├─ loaded(plan, >1)     → agenda
  ├─ loaded(plan, 1)      → step(0)
  └─ failed               → loadError
agenda
  ├─ begin                → step(0)
  ├─ changeWidget(step)   → agenda
  └─ exit                 → paused
step(i): phase ∈ {card, practice, sealed}
  ├─ holdBegin            → practice
  ├─ skip(reason)         → step(i+1) | completing
  ├─ seal                 → contract → step(i+1) | completing
  └─ pause                → paused
transition(i → i+1)       → step(i+1) | completing (breath pause 1.5s)
paused (pausedAt, elapsed)
  ├─ resume               → previous step phase
  ├─ oneBreath            → paused
  └─ exit                 → saved (Home resume card)
completing
  ├─ ok                   → complete(result)
  └─ failed               → enqueue offline, complete(result, syncError)
complete
  └─ home/analytics       → idle
```

Invariants:
- `elapsedSeconds` = wall time − paused time (fixes I1).
- Every step record is one of `completed | skipped(reason)` (fixes F3: contract fail must be shown to the reader before it becomes a skip; UI offers "Seal anyway? / Retry").
- The orb reflects `{phase, engine, intensity, gate, paused}` from the machine (fixes A10/K1).
- `timeAsk` is always for the same session start path, all entry orbs call the same `beginSitting()` (fixes A3/A4/A5/C2).
- Completion payload is always enqueued on failure, unconditionally (fixes I2).

### 3.3 Module map (files)

| Module | Purpose |
|---|---|
| `src/lib/session/flowMachine.ts` (new) | reducer + transitions + invariants, pure |
| `src/lib/session/flowPersistence.ts` (new) | one checkpoint writer: session_states + localStorage mirror (cursor, paused, elapsed, choices, step records) |
| `src/hooks/useHoldGesture.ts` (new) | shared pointer+keyboard hold engine (rAF, progress, cancel, haptics, aria) |
| `src/lib/session/gesture.ts` (new) | `HOLD = { tap: 0, hold: 900, stepBegin: 1600, seal: 2000 }` — the only thresholds |
| `src/lib/session-shell/orb.ts` (rewrite) | derived orb slice; subscribe via `useOrbState()` |
| `src/components/session-shell/widgets/HoldOrb.tsx` (rewrite to hook) | same API, one engine |
| `src/components/orb/OrbControl.tsx` (rewrite to hook) | keep API, single semantics: hold = begin (never fire before release/ring close) |
| `src/pages/Home*.tsx` (collapse) | single `beginSitting` entry; remove HomeV2/V3/V4 duplicates from routing/code |
| `src/components/home/TimeAskSheet.tsx` | stays; choice goes into machine |
| `GuidedFlowShell.tsx` | becomes a view over the machine (no local flow state) |
| `GenerativeSessionPage.tsx` | emits machine events for load/preflight/agenda |
| `components/session-shell/widgets/SealDock.tsx` | consumes the shared gesture; wires machine seal |

### 3.4 Phased delivery

**Phase 0 — correctness (P0, 1–2 days)**
1. Unify hold gesture (A1/A2): rewrite `OrbControl` and `HoldOrb` onto `useHoldGesture`; thresholds from `gesture.ts`; commit only when ring closes; fire once; clean up timers.
2. Wire live Home hold → TimeAskSheet (A3), delete the hardcoded 12-minute path from `useHomeOrb`.
3. Fix paused-time accounting in `endNow` (I1).
4. Enqueue failed completions from `GuidedFlowShell` using `enqueueCompletion` (I2) and show retry on complete screen (I3).
5. Make `orb` store readable: add `useOrbState()` and derive the orb visual from it in `GuidedFlowShell`/`StepWidget` (A10/K1); remove unused `thread`.

**Phase 1 — one machine (P1, 3–5 days)**
6. Introduce `flowMachine.ts` + context; migrate `GuidedFlowShell` local state (`cursor`, paused, activeWidget, chosenWidgets, result, ending, revealAgenda) into it. The UI becomes a view.
7. `flowPersistence.ts`: save cursor + paused + elapsed + chosenWidgets + completedWidgetIndices in both stores; hydrate paused (J1), cross-device widget choices (J2), sweep stale keys (I5).
8. Fix `handleBegin` impure updater (F2); add Change-practice affordance on non-agenda steps (E3); tap-through guard on `SessionOrbStage` (E1).
9. Show contract-fail as an in-step choice instead of silent skip (F3).
10. Keyboard: `useHoldGesture` supports Space/Enter hold with progress; `aria-valuenow`/`role=progressbar`; plus a non-hold "Begin" button as an accessibility alternative (A7).
11. Collapse Home variants: keep one `Home` and one `beginSitting`; remove V2/V3/V4/ConsciousOSHome flow copies or route them through the same hook (A4/A5/C2).

**Phase 2 — observability + polish (P1/P2, 2–3 days)**
12. Funnel telemetry keyed by `sessionId`: `orb_hold_started`, `orb_hold_completed`, `orb_hold_cancelled`, `time_ask_confirmed`, `compose_started/ok/failed(reason)`, `session_entered`, `step_shown`, `step_sealed`, `step_skipped(reason)`, `session_completed`, `session_offline_queued` (L1/A8).
13. Compose progress + soft timeout + retry (C1).
14. Haptics on ring close + chime consistency (G5); `touch-none` on HoldOrb (G3); clean timeout refs (G4).
15. Remove dead code: `components/home/ConsciousnessOrb.tsx` legacy, `OversoulOrbExperience.tsx`, unused `useSessionFlow`/`sessionFlow.ts` phase script if Guide migrated; drop dead imports in GuidedFlowShell.
16. `beforeunload` only while active & not paused (I4); resume feed from history on reload (F4).
17. `SessionPresence` offline copy must match actual queue behaviour (I2).

### 3.5 Test matrix

| Layer | Tests |
|---|---|
| Gesture | hold threshold, early release, keyboard hold, disabled, single fire, unmount cleanup, reduced motion |
| Machine | every transition above; invariants (elapsed excludes pause; contract fail → explicit user decision; completion failure enqueues; one active flow) |
| Persistence | reload while paused; cross-device resume keeps choices; keys swept on completion |
| Integration (playwright) | Home hold → TimeAsk → compose (mocked) → agenda → Begin hold → widget → Seal hold → next → completion; offline completion queue replays; keyboard-only run |
| Visual | orb renders from store phase (breathe/mirror/exhale) |

### 3.6 Definition of done for V2

- One hold threshold set, one gesture engine, one flow reducer, one persister, one telemetry funnel.
- Holding the orb on any surface starts the *same* path: TimeAsk → compose → agenda/step → seal → completion.
- The orb visibly follows the sitting (breathe → mirror engine → hold when paused → exhale at seal).
- No data-loss path: every completion is saved, queued, or has an explicit retry.
- Paused/closed/resumed sitting restores exactly (cursor, phase, choices, elapsed).
- A11y: keyboard can start every action; progress is announced; busy states are disabled, not silently ignored.

---

# Part II — 12-minute ambient sitting, screen by screen

Scenario: evening gate, reader holds the Home orb, picks **12 min / Steady / Sequence / ambient "Ember Hearth"**.
The composer produces a 3-step plan (~4 min per step). The global ambient engine
(`public/ambient-atmospheres.html`, mounted once in `AppLayout`) is already running behind the app.

## 4. The screens and what the ambient actually does today

| # | Screen | Component(s) | What the reader sees | Ambient reality today |
|---|---|---|---|---|
| S0 | Home / arrival | `pages/Home.tsx`, `OversoulOrbEmbed`, `GlobalAmbientBackground` | Orb, today's theme, gate | Global scene only (`app-ambient-v2`); scene chosen at last settings change or `sceneForNow()`. |
| S1 | Orb hold | `OrbControl.tsx:61-112` | Ring fills over 900 ms, orb glows | Ambient untouched. Hold fires mid-gesture (no release-to-cancel). |
| S2 | TimeAsk sheet | `home/TimeAskSheet.tsx` | 5/12/25/45 min, energy, mode, **ambient preset picker** | The chosen preset stays inside the sheet choice; the engine scene behind it **does not preview or change**. |
| S3 | Composing | `ObserveOrbScreen` / `SessionOrbStage` | Full-screen orb ("Preparing your sitting…") | Overlay is opaque `bg-background`; ambient world is fully hidden for the whole compose. |
| S4 | Load + preflight | `GenerativeSessionPage.tsx` | Orb loader, then either PreflightCard or the shell | Ambient still the global scene; plan ambient ignored. |
| S5 | Agenda reveal | `SessionOrbStage` (`GuidedFlowShell.tsx:918-929`) | Full-screen orb for 2.4 s, "tap to enter" | Opaque `bg-background` (`SessionOrbStage.tsx:47`) — **cuts the world to black** for 2.4 s, then cuts back. |
| S6 | Agenda | `GuidedFlowShell.tsx:921-1010`, `AgendaRevolution`, rail, header | Theme header, council, rail, "Begin" | Shell is `fixed inset-0 bg-background/75 backdrop-blur-[2px]` — the ambient world is dimmed to ~25 % under a blur for the **entire sitting**. Controls: `AmbientSessionToggle` (toggles global on/off), `AgendaMuteButton` (SFX only, not ambient). |
| S7 | Chapter card + step card | `CinematicChapterCard`, `StepCard` | 2.6 s threshold card, then card with **HoldOrb Begin (1600 ms)** | `CinematicStage` adds colour-grade/blend layers over the already-dimmed engine; step engine/intensity is never reflected in the orb (store has no subscriber). |
| S8 | Practice widget | `StepWidget`, engine (`SilenceBeat` → practice), `SealDock` hold 2000 ms | Practice UI with seal dock | Plan ambient **volume 0.35 and mute are never applied**; the engine keeps playing at the global volume 0.62. "Change practice" exists only on the agenda. |
| S9 | Transition | feed `breath-pause`, next chapter card | short breath pause | No orb `thread()`; no scene/level change. |
| S10 | Completion | `endNow` → `SessionCompleteScreen` | Receipt, karma, next teaser | No `exhale` on the orb (store has no reader); ambient keeps playing; plan ambient never released because it was never applied. |
| S11 | Return home | `navigate("/app")`, query invalidations, Home resume card | Home, updated | `ambientSession.reset()` runs in the shell unmount (good), which also means: if a per-sitting ambient is ever added it must be restored here. |

## 5. Ambient-specific audit findings

| # | Finding | Sev | Evidence |
|---|---|---|---|
| AMB-1 | **The sitting's chosen ambient is never applied.** `plan._meta.ambient = {preset, volume, muted}` is written by the composer, validated by preflight — and read by **nothing** in the shell. The TimeAsk picker and composer stamp are dead. | P0 | `api.ts:974-983`, `preflight.ts:181`, grep `_meta?.ambient` → no consumer |
| AMB-2 | **`isAmbientEnabled()/setAmbientEnabled()` are unused outside tests.** `?atmospheres=0/1` and the stored session flag do nothing in the live flow. | P1 | `ambientPresets.ts:53-71`, only `ambientPresets.test.ts` |
| AMB-3 | **The world is covered during the session.** `bg-background/75 backdrop-blur` (shell) + `CinematicStage` layers + opaque `SessionOrbStage` reveal hide the engine for the whole sitting. | P0 | `GuidedFlowShell.tsx:1014,921`, `SessionOrbStage.tsx:47`, `CinematicStage.tsx:26-35` |
| AMB-4 | **Plan volume/mute ignored.** The engine plays at `settings.volume` (0.62) not plan volume (0.35, `DEFAULT_AMBIENT_VOLUME`); the only in-session control is the ambient on/off toggle + the unrelated SFX mute. | P1 | `GlobalAmbientBackground.tsx:122-123`, `GuidedFlowShell.tsx:1431-1467` |
| AMB-5 | **Two ambient vocabularies.** Engine reports 51+ scene ids (`ConsciousAmbient.scenes`); the time card offers 11 presets (`AMBIENT_PRESETS`); app settings offer the full list. A preset can be valid for preflight and yet not be a real engine scene (the engine fuzzy-matches, so chosen scene may silently land elsewhere). | P1 | `ambientPresets.ts:10-24`, `TimeAskSheet.tsx:330`, engine `indexForId`/`sceneList` |
| AMB-6 | **Toggling ambient off unmounts the engine** (`if (!effectiveEnabled) return fullscreenView;`), so turning it back on restarts the iframe (audio/animation cold). No cross-fade, no state retention. | P1 | `GlobalAmbientBackground.tsx:316-317,102-105` |
| AMB-7 | **The engine's `setIntensity` is a no-op**, while Settings exposes an intensity slider; scrim opacity is local only. | P2 | engine `setIntensity(){}` line ~2688; `GlobalAmbientBackground.tsx:73-76` |
| AMB-8 | **Voice ducking covers only `useVoiceChat`**; guided audio / `SilenceBeat` / chapter narration do not duck the bed. | P2 | `useVoiceChat.ts:79-102` |
| AMB-9 | **`AmbientSceneVisual.tsx` imports `./AmbientLayer` which does not exist** — dead file with a broken import. | P2 | `AmbientSceneVisual.tsx:2` |
| AMB-10 | **Ambient settings are device-local only** (`app-ambient-v2`), so scene/volume differ per device; the only ambient fact stored server-side is the sitting's plan meta (unused). | P2 | `AppAmbientContext.tsx:11,69-78` |
| AMB-11 | **No telemetry** for ambient (`preset_applied`, `muted_in_session`, `ambient_toggled`, `restore_failed`). | P2 | — |
| AMB-12 | Sound and ambient are two independent mute systems on the same HUD (`AgendaMuteButton` = SFX, `AmbientSessionToggle` = world); the reader cannot tell which one they muted. | P1 | `GuidedFlowShell.tsx:1431-1467` |

## 6. Ambient V2 — the room follows the sitting

**Rule: one ambient controller, session-scoped override, restored on exit.**

### 6.1 State model

Add to `AppAmbientContext` an explicit session layer (never written to `localStorage`):

```ts
interface SessionAmbient {
  preset: AmbientSceneId;   // from plan._meta.ambient.preset
  volume: number;           // from plan._meta.ambient.volume
  muted: boolean;           // from plan._meta.ambient.muted
  intensity?: number;       // optional per-step kind
}
sessionAmbient.apply(patch)   // ephemeral, crossfades the engine
sessionAmbient.release()      // restore the user's global scene/volume/mute
sessionAmbient.active()       // boolean
```

Effective value sent to the engine = `sessionAmbient ?? settings` (scene, volume, mute).
`ambientSession.ts` (`true/false/null` override) collapses into this — the sitting's on/off
toggle becomes `sessionAmbient.apply({ muted: !enabled })`, not a global toggle that unmounts the iframe.

### 6.2 Screen-by-screen V2 spec

| # | Screen | V2 behaviour |
|---|---|---|
| S0 | Home | Orb is state-driven (`flow.phase === "idle"`). `data-ambient-state="idle"`. No change to scene. |
| S1 | Orb hold | Shared `useHoldGesture`: ring 900 ms, commit only when the ring completes, release cancels, kbd + `aria-valuenow`, haptic at threshold. Emits `hold_started/completed/cancelled`. |
| S2 | TimeAsk (12 min) | Presets 5/12/25/45; the ambient picker becomes a **live preview**: on hover/select it calls `sessionAmbient.apply({preset})` over the actual engine for the open sheet; cancel restores; confirm writes the choice to plan args. Show preview of the sitting size (`decideSession({minutes:12, gate, energy})` → "≈3 steps · 4 min each"). |
| S3 | Composing | The chosen ambient is applied on confirm (crossfade), so the compose orb sits inside the chosen world. Show elapsed + soft timeout (20 s) → retry/change/home. Never opaque full-screen. |
| S4 | Load/preflight | Keep the applied ambient. Preflight card rendered over the same world. If preflight force-recomposes, keep the ambient. |
| S5 | Agenda reveal | Reveal is a **layer over the live engine** (blur/dim only, no `bg-background`); auto-dismiss 2.4 s or hold-to-enter; no click-through (`pointer-events` guard + `aria-live`); respects reduced motion. |
| S6 | Agenda | Shell uses a legibility scrim (e.g. `bg-background/25` + gradient behind content), not 75 % + blur. Session ambient (preset/volume/muted) is live. HUD shows a single **Sound** popover: ambient on/off, ambient volume, SFX mute; `AmbientSessionToggle` no longer unmounts the iframe. |
| S7 | Chapter card + Step card | Chapter transition can nudge scrim/intensity per step kind (calm → focused), scene stays constant. The step's orb presence reflects the store (`mirror(engine,intensity)` → live visual). |
| S8 | Practice widget | Ambient at plan volume (0.35) not global 0.62; voice duck 0.35 factor whenever TTS/narration plays; `SilenceBeat` included. If the step kind is `sound_bath`/`chant` the ambient ducks to 0.15 (not mute). "Change practice" reachable from every step card. |
| S9 | Transition | `orb.thread()` + 1.5 s breath; ambient stays continuous; no engine restart. |
| S10 | Completion | Orb `exhale`; completion screen over the sitting world; ambient volume returns to the pre-session (global) level only **after** the screen is dismissed, allowing the room to close. |
| S11 | Home | `sessionAmbient.release()` on unmount/complete, restore global scene+volume+mute exactly. Clear resume cursor; invalidations refreshed. |

### 6.3 Implementation tasks (add to Phase 1.5, after Phase 0)

1. `AppAmbientContext`: add ephemeral session layer + `effectiveAmbient()`; engine sync uses the effective value. Keep `localStorage` for global only.
2. `GuidedFlowShell`: `useEffect` on sitting enter → `apply(plan._meta.ambient)`, on unmount/complete → `release()`. Defensive: if plan has none → `resolveAmbientPreset(gate, energy)`.
3. `TimeAskSheet`: live preview via the session layer; "Ember Hearth"/preset names map to real engine scene ids; validate with `reportScenes`.
4. Overlay/scrim pass on `GuidedFlowShell`, `SessionOrbStage`, `CinematicStage`: `data-session-shell` should not hide `[data-app-ambient-bg]`; use adaptive scrim (light/dark) so text contrast holds.
5. Single Sound popover (ambient + SFX) in the HUD; delete the two ambiguous icon buttons.
6. Ducking: extend `duckAmbient` to guided narration/`SilenceBeat`/chapter audio; no duck in `useVoiceChat` double-fire.
7. Remove `isAmbientEnabled/setAmbientEnabled` or wire `?atmospheres=0/1` into `sessionAmbient`.
8. Delete `AmbientSceneVisual.tsx` + missing `AmbientLayer` import.
9. Telemetry: `ambient_session_applied`, `ambient_previewed`, `ambient_toggled`, `ambient_restored`, `ambient_scene_missing`.
10. Tests: apply→engine call args, release restores, preset exists in `reportScenes`, 12-min flow includes plan ambient apply and restore, scrim contrast snapshot.

### 6.4 Accept — the 12-minute ambient sitting

- Hold orb → TimeAsk (12 min default) → the background **already shows** Ember Hearth while choosing → confirm → compose orb floats inside Ember Hearth → agenda → Begin → practice → Seal → next → … → completion → Home, and Home is back on the reader's own scene.
- Engine never restarts mid-sitting; volume is the sitting volume; voice ducks; HUD has one Sound control.
- Every screen above has a matching state in the flow machine; nothing depends on the Home variant.
