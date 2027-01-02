# Session Flow V3 — "The Sitting Is a Film"

**Status:** Plan · v3.0 · 2027-01-02
**Surface:** live sitting `/app/session/:id` — `GenerativeSessionPage` → `GuidedFlowShell`
**Evidence:** screenshots 1993–2005 (`C:\Users\SAMIR\Pictures\Screenshots\Screenshot (1995–2005).png`)
**Goal:** replace the scrolling card-feed with one continuous cinematic stage in which each
step and its widget are a single framed scene, so the flow stops reading as
"title + instruction + boxed form" and starts reading as a film the sitter is inside.

---

## 0. TL;DR

| Today | V3 |
|---|---|
| A feed of stacked cards (intro → step card → widget card → done chip → breath chip) inside a page that also has a header and a rail card | One stage. One scene at a time. Scene = `compose → overture → chapter → step → crossing → closing`. |
| Three chrome systems fight for the top 160px; threshold labels truncated to `STILLN…`; chapter card prints over the step title | A single 1-line HUD; full names in the film-strip; only one element may name a threshold at a time |
| Widget renders inside `CinematicFrame` inside `StepWidget` inside the feed; header chips repeat `BREATH · 3 MIN`; skip is a big button under the form | Widget **is** the frame: family aura bloom, corner brackets, lower-third title, film-strip dock, idle-fading controls |
| A breath step can land on a reflection textarea ("Answer honestly, then look again.") because `resolveStepWidget` falls through to `session_reflection_choice` | Engine↔kind fit gate: a breath step always resolves a breath-family engine or asks again |
| Compose is grey skeletons then a lone purple dot; ending is an empty purple fade (shot 2005) | Compose and Closing are authored scenes with words, timeouts, retries and a reason to exist |

The full execution plan lives in §5–§16; the scene specs the implementer codes against are §6–§7.

---

## 1. Screenshot-by-screenshot forensic audit

Every row names where in code the defect is produced so the fix is surgical, not cosmetic.

| Shot | What the sitter sees | Why it happens (code) | Sev |
|---|---|---|---|
| 1993–1994 | Home, orb at rest | — (out of scope, entry unchanged) | — |
| 1995 | "Preparing your 12 min sitting" + breathing orb | Composing overlay — acceptable tone, but it is the *only* good composing frame and it's not the one that shows up | P2 |
| 1996 | Two large **grey skeleton rectangles** on black | The composing overlay renders layout skeletons while data is pending — no orb, no words, no motion | **P0** |
| 1997 | A single **purple dot** + faint line, no progress, no cancel | Same overlay's late-pending state; there is no stage label, no elapsed time, no soft timeout, no retry | P1 |
| 1998 | `THE PATH · 2 THRESHOLDS` card with **`STILLN…` / `CROSSI…`** | `SessionProgressRail.tsx:256` — each node is fixed `w-[72px]`; `:307` — label is `truncate` | **P0** |
| 1999 | Orb centre + "**Your sitting is ready · 2 STEPS · TAP TO ENTER**" sits **on top of** "TODAY'S THEME: Listen to the Body First" and the intention line | `GuidedFlowShell.tsx:922-929` — `SessionOrbStage` renders as an absolute overlay over the agenda scroll; `revealAgenda` default `true` (`:552`) | P1 |
| 2000 | `HOW THIS SITTING WAS BUILT / Karmic` block, then `THE PATH THIS SESSION` as a tappable list, then a full-width gold **Begin** bar | `AgendaRevolution` (`:997-1004`) stacks meta + step picker + CTA; metadata is given the top slot, the sitting itself is second | P1 |
| 2001 | Top bar (clock 00:31 · pause · fullscreen · End), a **guide chat bubble** ("I'll be here with…") + `WHAT IS THIS?`, then **`THRESHOLD I OF II` printed directly over the word `Stillness`**, then `OBSERVE · The notice wakes behind the noise · 3 MIN`, then `Observe Your Body — Nisargadatta` with numbered quote, `READ MORE`, `Begin`, `Not now` | Four independent layers all render at once: header (`:1030-1086`), rail (`:1136-1149`), `CinematicChapterCard` (`:1018-1027`) whose 2600ms hold overlaps the rail's `suppressTitle` hand-back (`:556`, `:595+`), and the guide bubble. `StepCard` (`:129`) adds its own eyebrow + minutes on top. `WHAT IS THIS?` and `READ MORE` (`:219-228`) are two disclosures for the same content | **P0** |
| 2002 | Same card expanded: 4 numbered instruction lines + the master's quote in one paragraph block | `StepCard` shows `step.script.slice(0,5)` in an `<ol>` plus `master.quote` in a `line-clamp-2` blockquote — instruction and sermon compete | P1 |
| 2003 | `BREATH · 3 MIN · gentle` → `SUN BREATH 4 — Nothing to force.` → **a bare textarea "Answer honestly, then look again."** → `Keep the inquiry` → `Skip this practice`; ghost `STILLNESS` + `NISARGADATTA MAHARAJ` behind | `KIND_DEFAULT_WIDGET`/`FAMILY_DEFAULT_WIDGET` (`stepWidgets.ts:30-92`) fall through to `session_reflection_choice` (`:277`) → `ReflectionScreen` engine; `StepWidget` body (`StepWidget.tsx:299-353`) prints its own chips; `CinematicFrame` (`GuidedFlowShell.tsx:1240`) prints label/meta again | **P0** |
| 2004 | `THRESHOLD II OF II · CROSSING` **floats over the live widget**; `WISDOM · DEMANDING · 2 MIN`; `UNDERSTANDING — What does it ask of you?`; another identical textarea; `Skip this practice` | Rail is never hidden during a live step (`:1136` renders for every non-immersive state); the `widget` feed item is a card, not a stage (`:1237-1284`) | **P0** |
| 2005 | Purple-black **empty frame** — the sitting just ends | Completion transition renders the stage grade after `activeWidget=null` and before `SessionCompleteScreen` mounts; nothing is authored for that beat | **P0** |

**Systemic causes (fix these, all 12 rows fall):**

1. **Feed architecture.** `feed: FeedItem[]` renders intro, step cards, widget cards, done chips and breath chips into one scroll column (`GuidedFlowShell.tsx:515`, `:1191-1300`). A live step is only *a card among cards*.
2. **Three chrome systems.** Page header + rail card + chapter card + in-card eyebrow. Each one is locally sensible; together they overlap and repeat.
3. **Composer→widget mismatch.** Widget resolution prefers the plan's explicit id, then kind, then practice-family, then a silent `session_reflection_choice` fallback — no fit check between the step's kind and the engine's nature.
4. **State has no scene.** "What scene am I in?" is inferred from `isAgenda`, `activeWidget`, `chapterNaming`, `result`. There is no state machine, so transitional states are authored by accident (and produce 1996, 1997, 2005).
5. **Duplicate naming contract.** `suppressTitle` on the rail is a timing hack to stop two components printing the same threshold; it loses the race.

---

## 2. Design thesis — seven laws of the V3 stage

1. **One scene at a time.** The viewport shows exactly one of `compose | overture | chapter | step | crossing | closing`. Nothing renders outside the active scene except the paused sheet.
2. **The widget is the protagonist.** It is not placed inside cards; the stage is lit by its family aura (`FAMILY_AURA`) and the step kind's film grade (`cinematicPalette`). A 2px light seam connects the title block to the widget so step and practice read as one object.
3. **One voice per fact.**
   - Threshold name → chapter card while it is up; film-strip is labels-free; HUD shows it only in the `…` sheet.
   - Minutes → HUD only. Family → HUD only. Master → title block only. Clock → HUD only.
   - Disclosure → the single overflow `…` sheet; no inline "read more" and no "what is this".
4. **The step matches the practice.** A breath step cannot resolve a writing engine. Enforced in code (§8), not in copy.
5. **Chrome is thin and leaves.** One HUD line, dock controls; both fade after 3s of no input (`useControlIdle`) and return on pointer/touch/key/focus.
6. **Every state is authored.** Compose, timeout, failure, chapter, step, paused, crossing, closing, all-skipped, offline — each has words, layout and a single next action.
7. **The room follows the act.** `CinematicStage` already re-grades per `liveStep.kind` and time slot; V3 adds only the family bloom and the seam.

---

## 3. Scene graph (authoritative)

```mermaid
stateDiagram-v2
  [*] --> compose : route opens, plan not ready
  compose --> compose : stage advances (copy changes)
  compose --> overture : plan ready
  compose --> compose_error : soft timeout 12s / request failed
  compose_error --> compose : Try again
  compose_error --> overture : Use a simple sitting (fallback plan)
  overture --> chapter : Hold to begin (1600ms) or Enter/Space
  chapter --> step : 2200ms / tap / key
  step --> crossing : widget complete · seal · contract satisfied
  step --> crossing : skip confirmed (reason sheet)
  crossing --> chapter : next step exists
  crossing --> closing : cursor past last step
  step --> closing : End sitting confirmed
  closing --> [*] : Return to the orb / navigate
  step --> step : paused (SessionPresence sheet, scene frozen)
```

**Derivation function (pure, unit-testable):**

```ts
// src/components/session-shell/v3/stageMachine.ts
export type StagePhase = "compose" | "overture" | "chapter" | "step" | "crossing" | "closing" | "compose_error";

export interface StageInput {
  ready: boolean;             // plan loaded & preflight ok
  composeTimedOut: boolean;
  composeFailed: boolean;
  isAgenda: boolean;          // shell: agenda/overture still active
  cursor: number;             // 0-based current step
  totalSteps: number;
  activeStep: boolean;        // widget mounted for cursor
  chapterHoldDone: boolean;   // 2200ms elapsed or skipped
  crossingUntil: number | null; // timestamp of crossing beat end
  finished: boolean;          // result exists / cursor >= total
  now: number;
}

export type StageEvent =
  | { type: "READY" } | { type: "TIMEOUT" } | { type: "FAIL" } | { type: "RETRY" }
  | { type: "BEGIN" } | { type: "CHAPTER_DONE" } | { type: "STEP_SETTLED"; next: number | null }
  | { type: "CROSSING_DONE" } | { type: "FINISH" };

export function stageReducer(state: StagePhase, event: StageEvent, input: StageInput): StagePhase;
export function stageFromInput(input: StageInput): StagePhase; // initial derivation for resume
```

**Invariants (assert in tests):**

| # | Invariant |
|---|---|
| I1 | While `phase === "step"`, `SessionProgressRail`, page `<header>`, `CinematicChapterCard`, `SessionOrbStage` and the guide bubble are all unmounted. |
| I2 | At most one component in the tree renders the current threshold's `name` at any instant. |
| I3 | The live `StepWidget` is never wrapped in a bordered card by the shell (`CinematicFrame` is not in the step path). |
| I4 | `phase === "compose"` renders zero skeleton blocks. |
| I5 | `phase === "closing"` always renders the sitting title and the count of crossed thresholds (or the all-skipped sentence). |
| I6 | `chapter` cannot start until `overture` has been dismissed and `cursor` is 0..total-1. |
| I7 | `crossing` lasts exactly `CROSSING_MS` (1400) or until reduced-motion (120ms). |

---

## 4. Screen blueprints

Wireframes are for a 390×844 phone; desktop is the same single column centred at `max-w-2xl`
(672px) with the film-strip spreading to `max-w-3xl` (768px). All vertical rhythm is 4px-based.

### 4.1 S0 · Compose

```
┌────────────────────────────────────────────┐
│ 1px thread ring grows around the orb        │
│                                            │
│                  ◯                         │  CinematicOrb state="composing", top 42%, scale .8
│                                            │
│        MORNING · 12 MIN                    │  eyebrow (primary/70, tracking .28em)
│        Preparing your sitting              │  display 28–34px
│        Choosing the first threshold…       │  line, rotates per compose stage (muted)
│                                            │
│        ▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁▁ (thread, 12% →)     │  hairline that fills as stages resolve
│                                            │
│                                  Cancel    │  text button, bottom-right, muted
└────────────────────────────────────────────┘
```

- **Stages:** the existing composing messages are reused verbatim: `Reading your morning…`, `Threads`, `Gathering…`, `Preparing your sitting…`. One line visible at a time, cross-fade 400ms.
- **Timeout:** at 12s (`COMPOSE_TIMEOUT_MS`) → `compose_error` scene: "Still composing — one more breath." + `Try again` (primary, retries the same request) + `Use a simple sitting` (calls the deterministic fallback composer) + `Cancel`.
- **Failure:** request error → same scene, copy "Could not reach the composer." (`role="alert"`).
- **Forbidden:** skeletons, blank frames, spinners without words.
- **A11y:** `aria-live="polite"` region announces the stage line; orb `aria-hidden`.

### 4.2 S1 · Overture (replaces 1998–2000)

```
┌────────────────────────────────────────────┐
│ MORNING THRESHOLD · SITTING LXXVII         │  gate line (truncate only here, it is not a threshold)
│ The LXXXVII Rising                         │  display 30px (theme title)
│ First light in the Temple                  │  serif italic line (theme description, 1 sentence)
│ 6 min · 2 thresholds                       │  meta row, tabular
│                                            │
│ ┌──────┐ ┌──────┐                          │  FILM-STRIP: 2 columns on mobile, one row ≥ sm
│ │ I    │ │ II   │                          │   frame = aspect 4/5, corner bracket top-left
│ │Still-│ │Cross-│                          │   ordinal roman top-right
│ │ness  │ │ing   │                          │   full name, wraps, never truncates (15px, 2 lines max)
│ │◉ wind│ │◉ flame│                         │   kind icon + master dot + minutes
│ │3 min │ │3 min │                          │   state ring: upcoming (dim) / current (glow)
│ │ KEY  │ │      │                          │   KEY badge bottom-left when keystone
│ └──────┘ └──────┘                          │
│                                            │
│ How this sitting was built ›               │  text link → sheet (AgendaRevolution meta moves here)
│                                            │
│            ( Hold to begin )               │  HoldToSeal, 1600ms, docked bottom with safe-area
└────────────────────────────────────────────┘
```

- **Removed:** `SessionOrbStage` "ready / tap to enter" beat (`revealAgenda` default → `false`); the tappable `AgendaRevolution` step picker (steps are no longer pickable on entry — `Change` in overture's `…` opens `WidgetChooser` for the *current* step only after it is live, not on entry); the `KEY · MIN LEFT` chip; `DEEPENING · THIS THREAD LAYER 0 OF 5 · OPEN` block.
- **Kept:** `AgendaThemeHeader` content (title, intro, angle) restyled into the title sequence; `whisper` becomes the single italic line under the meta row if present; `ladderRung` becomes the `SITTING LXXVII`-style label in the gate line.
- **Film-strip frame spec:** `min-h-[156px]`, `rounded-2xl`, background `bg-card/35`, border `border-border/35`, current frame `border-primary/55 + glow shadow`, KEY frame `ring-1 ring-primary/35`. Tap a frame → peek sheet with essence + master quote + why (the old rail "peek").
- **`How this sitting was built` sheet:** what is today `HOW THIS SITTING WAS BUILT / Karmic` and `THE PATH · THE RECOGNITION` blocks — moved intact into a `SessionSheet` (already in the file, `:343`).
- **Copy rules:** ordinal uses `getStepThreshold(step, i).roman`; the rail's `ROMAN` table caps at XII (`SessionProgressRail.tsx:89`) — the V3 strip uses the full `getStepThreshold(...).roman` and never a fixed array.
- **Motion:** frames rise 12px with 60ms stagger (480ms, `EASE_OUT`), reduced-motion = opacity only.
- **A11y:** strip is `role="list"`; each frame is a button with `aria-label="Threshold I of II, Stillness — current, 3 minutes, held by Nisargadatta"`. Hold-to-begin is a `button`; `keydown` Space/Enter starts a hold, keyup before 1600ms cancels; a `Seal now` link appears for keyboard/AT after 200ms focus.

### 4.3 S2 · Chapter

- `CinematicChapterCard` unchanged in mechanics (`CinematicStage.tsx:154-254`), **hold 2200ms** (was 2600 default), dismiss on tap / any key.
- Content: eyebrow `Threshold I of II`, title = **full** `liveThreshold.name`, essence, meta `held by {master.name}`.
- **Never** rendered together with a component printing the same name: the HUD in S3 prints `FAMILY · THRESHOLD I OF II`, not the name. The rail is not mounted in S2/S3. `chapterNaming` + `suppressTitle` are deleted.
- If `prefers-reduced-motion`, hold shortens to 900ms.
- After exit: `BEGIN` event → S3 (no intermediate step card).

### 4.4 S3 · Step stage (`StepStageV3`) — the core

```
┌──────────────────────────────────────────────────────────────┐  HUD (h-11, fade with chrome)
│ ● BREATH · THRESHOLD I OF II                  00:31  ⏸  ⋯   │  dot = family accent · pause · overflow
│ ──────────────────────────────────────────────────────────── │  1px hairline at 0.10 white; no border
│                                                              │
│  Sun Breath 4                               Nisargadatta     │  title block: h2 font-display 28/34px
│  Nothing to force.                          held by          │  line: step prompt, 1 sentence, 15px / 72%
│                                                              │  master: 10px caps, right-aligned, avatar dot
│            ╭────── family aura bloom ──────╮                 │  radial FAMILY_AURA, 0→center, blur 3xl
│            ⌜                               ⌝                 │  4 corner brackets 20px, accent 40%
│            │                                │                │
│            │        [  WIDGET (bare)  ]    │                │  StepWidget stage presentation
│            │                                │                │
│            ⌞                               ⌟                 │
│            ╰────────────────────────────────╯                │
│                                                              │
│  ▣▣ ▢▢ ▢▢ ▢▢                                      Silently  │  dock: film-strip frames + skip (text)
└──────────────────────────────────────────────────────────────┘
```

**HUD (top, 44px, `position: sticky; top: 0`, safe-area inset):**
- Left: family dot (`FAMILY_AURA[family].dot`) + `{FAMILY} · THRESHOLD {roman} OF {lastRoman}` in 10px / 0.28em tracking. No threshold *name* here.
- Right: clock `mm:ss` (reuse `SittingClock` logic, monospace tabular), pause/play icon button (40px), overflow `⋯` (40px).
- Overflow sheet (`SessionSheet`): `Skip this step` (opens the existing reason sheet `skipTarget`), `Change practice` (`setChooserStep(cursor)`), `What is this?` (step script + why + master quote — the old `Read more`), `End sitting` (`endConfirmOpen`), `Sound` (`AmbientSessionToggle`), `Full screen` (`toggleImmersive`).
- `Skip` no longer appears anywhere else on the stage. `Skip this practice` inside `StepWidget` is suppressed by `stage` prop (§8.3).

**Title block:**
- `h2` = `getImperativeTitle(step)` — id used for the section's `aria-labelledby`, focus target on scene entry (`tabIndex={-1}`).
- One-line prompt: `step.prompt` if present, else `getStepThreshold(step,index).essence`. Never both.
- Right rail: master avatar 20px + short name; long name in `title`.
- **No** `step.whyForYou` paragraph on the stage (it lives in the overflow sheet, "About this step").
- The light seam: `h-px w-24` gradient `transparent → accent 60% → transparent`, centred, 20px below the block.

**Proscenium (the widget host):**
- Wrapper `<div className="relative">` — **no** border, **no** radius, **no** padding card.
- Halo: absolutely-positioned radial `FAMILY_AURA[aura].glow`, `blur-3xl`, `opacity: paused ? .15 : .55`, `h-[110%] w-[112%]` centred behind.
- Brackets: four 20×20 `border` L-shapes, 1px, `accent` at 40%, `-inset-x-2 -inset-y-3`.
- Child: `StepWidget` with `stage` presentational props (§8.3). Engines with their own surface (`BreathingOrb`, `TimerWidget`, `KitWriting`, `KitObservation`, `ReflectionScreen`, `InquiryScreen`, `EmotionWheel`, `IntentionSetter`, `VisualisationCanvas`, `ExperimentInterface`) keep their internal surface but lose the outer card border/shadow through `stage` tokens (`--stage-surface: transparent; --stage-shadow: none`). Engines that are pure forms (textarea/choices) gain the stage surface: `rounded-3xl border border-white/10 bg-card/40 backdrop-blur-xl` applied **once** by the stage container only when the engine declares `surface: "plain"`.
- Widget-level error boundary copy stays (`adapter` equivalent in live flow): "This practice could not be drawn…" + `Skip this step` in the recovery block is allowed (recovery path only).

**Dock (bottom, sticky, 64px + safe-area, fades with chrome):**
- `FilmStrip` — one frame per step: `h-1.5 flex-1 rounded-full` segments; crossed = accent filled; skipped = 1px dashed outline at 40%; current = accent with a 16px glow + 300ms pulse every 3.6s (off under reduced motion); upcoming = white/10. `role="list"`, current `aria-current="step"`, each segment `aria-label="Threshold I of II, Stillness — crossed"`.
- Right: `Silently`/`Skip` text button only when `onSkip` and not `done` — or better: the dock skip **is** the overflow item and the dock carries no text button; the dock shows only the strip + `{completed}/{total}` tabular counter. (Decision: strip + counter; skip lives in `…`.)
- `Hold to seal` — engines that need the seal (`isSealable(engine)`) render the existing `SealDock` under the widget inside the stage (unchanged semantics, 2000ms hold), docked above the film-strip.

**Chrome idle:** `useControlIdle(true, 3000)` (already exists, `useControlIdle.ts:8`). Idle → HUD and dock go to `opacity-30`, `hover/focus-within` forces `opacity-100` (CSS, not JS).

**Paused:** `paused` → `CinematicStage paused`, halo `.15`, widget wrapper `opacity-45 pointer-events-none`, `SessionPresence` sheet on top (unchanged copy "Nothing is being measured.").

**Scene entry motion:** `StepStageV3` mount = 320ms fade + 8px rise + blur 8→0; step change inside the phase = the `CinematicTransition` preset mapped from `step.kind` (`breath → liquid`, `inquiry → dissolve`, `intention → materialize`, `body → morph`, `stillness → fade`, `release → ignite`, `movement → dive`; default `fade`).

### 4.5 S4 · Crossing

```
┌────────────────────────────────────────────┐
│                                            │
│            Threshold I                     │  eyebrow, accent 70%
│            crossed                         │  display 30px (two lines)
│            ─────                           │  16px hairline, accent
│            Observed · 2:41                 │  capture line: the widget's summary or "Not taken"
│                                            │
│            ▣▣▣ ▢ ▢                         │  film-strip advances with a 400ms fill
└────────────────────────────────────────────┘
```

- Duration `CROSSING_MS = 1400` (`reduced-motion 120`). `onComplete` → `stageReducer(CROSSING_DONE)` → `chapter` for `cursor+1`, or `closing` when `cursor+1 >= total`.
- **Capture line** = the widget's `summary` when `satisfied`, else `"Not counted"`; if skip-with-reason → `"Not taken"`.
- The beat is not skippable (it's 1.4s) but any key/tap ends it early (a11y).
- It replaces the old `step-done` chip + `breath-pause` feed items entirely (`feed` array is removed, §11).

### 4.6 S5 · Closing

```
┌────────────────────────────────────────────┐
│ SITTING COMPLETE                           │  eyebrow
│ The LXXXVII Rising                         │  display 32px (session title)
│ 2 thresholds crossed · 6 min               │  meta
│                                            │
│ ┌ I  · Stillness   ✓ 2:41  Nisargadatta ┐  │  credit rows (one per crossed step)
│ └ II · Crossing    – not taken          ┘  │
│                                            │
│ Last time: {carry}                         │  carry line if present (getLastCarry)
│                                            │
│ Your words — only you can see these        │  private reflections block (existing)
│  "…"                                       │
│                                            │
│ How do you feel now?  [steady] [restless]…│  mood chips (existing, reused)
│                                            │
│           ( Return to the orb )            │  primary
└────────────────────────────────────────────┘
```

- Wraps whatever `SessionCompleteScreen` already computes (`result`, `completedSteps`, `syncError`) so no ledger logic is rewritten — only the layout.
- **All-skipped:** no credits rows; the honest sentence: "Nothing was stepped through this time, and that is okay. This sitting is not counted." (existing `SummaryScreen` copy).
- **Not saved yet (offline):** the amber notice from `SummaryScreen` (`saved` false) re-shown.
- Replaces the empty fade at shot 2005: there is no unstyled frame between the last step and this scene — `crossing` ends and `closing` mounts.

---

## 5. Architecture & file plan

### 5.1 New — `src/components/session-shell/v3/`

| File | Exports | Responsibility |
|---|---|---|
| `stageTone.ts` | `stageTone(kind, family)`, `LEGACY_FAMILY_AURA`, `KIND_TRANSITION` | Pure mapping: `cinematicPalette(kind)` + `familyAura(family)` → `{ accent, soft, deep, glow }`. Legacy `WidgetFamily` (stillness, heart, mind, shadow, movement, energy, nature, focus, sleep, challenge) → aura family. No React. |
| `stageMachine.ts` | `StagePhase`, `StageEvent`, `stageReducer`, `stageFromInput`, `CROSSING_MS`, `CHAPTER_MS`, `COMPOSE_TIMEOUT_MS` | The §3 state machine. Pure, zero deps. |
| `FilmStrip.tsx` | `FilmStrip({ total, index, completed, skipped, paused, onPeek? })` | Segmented dock strip. |
| `PathFrames.tsx` | `PathFrames({ steps, cursor, completed, skipped, keystoneIndex, seed, onPeek })` | Overture's film-strip cards with full names. |
| `HoldToSeal.tsx` | `HoldToSeal({ label, holdMs, onComplete, kind? })` | Thin wrapper over `HoldOrb` (keeps one hold contract: 1600ms) with keyboard + AT fallback. |
| `StepStageV3.tsx` | `StepStageV3(props)` | The S3 scene (HUD, title, proscenium, dock, idle, motion). |
| `CrossingBeat.tsx` | `CrossingBeat({ threshold, outcome, summary, onDone, reduce })` | The S4 beat. |
| `ComposeScene.tsx` | `ComposeScene({ stageLine, timedOut, failed, onRetry, onSimple, onCancel })` | The S0 scene. |
| `ClosingScene.tsx` | `ClosingScene({ …ClosingScene props })` | The S5 scene; receives the same data `SessionCompleteScreen` has. |
| `index.ts` | barrel | — |

### 5.2 Reworked

| File | Change |
|---|---|
| `GuidedFlowShell.tsx` | Replace feed rendering with the stage machine (§6). Delete `CinematicFrame` from the widget path (`:1240`), delete `chapterNaming`/`suppressTitle` (`:556`, `:1148`), delete the `SessionOrbStage` reveal (`:922-929`, `revealAgenda`), delete the two disclosures in favour of the overflow sheet, delete the feed `paused` card in favour of `SessionPresence` only, delete the `widget` feed item branch (`:1221-1290`). Keep: `handleBegin` → `BEGIN`, `handleStepDone` → `STEP_SETTLED(next)` + `CROSSING`, `handleSkip`/`requestSkip`/`confirmSkip`, `handlePickWidget`, `endNow`, resume cursor persistence, outbox, lifecycle, `orb.*`, `haunt`/sound hooks. |
| `StepWidget.tsx` | Add `stage?: { present: boolean }`-equivalent prop (`stageMode?: boolean`): body skips the chips row (`:301-315`), skips the `Skip this practice` button (`:345-351`) and inner card chrome (`:327`); the outer non-bare wrapper (`:357-368`) is bypassed entirely in stage mode. Kit engines (`:283-297`) also drop their skip button in stage mode. |
| `SessionProgressRail.tsx` | Not used during `chapter/step/crossing`. Its truncation fix (frames carry the name in a peek) lands via `PathFrames`; `SessionProgressRail` remains for `AgendaCard`/legacy and stops truncating by widening the node to `min-w-[88px]` and allowing two-line names. |
| `stepWidgets.ts` | Engine↔kind fit gate in `resolveStepWidget` (§7) + placeholder copy in `buildOverrides`. |
| `CinematicStage.tsx` | No change (palette/grade reused). Optional: export `CHAPTER_MS` from `stageMachine` and pass `holdMs` explicitly from `GuidedFlowShell`. |
| `CinematicSessionExperience.tsx` | Swap `StepScreen` → `StepStageV3` + `CinematicWidgetAdapter`, `SummaryScreen` → `ClosingScene`. V2 screens stay exported for existing tests. |
| `useControlIdle` | Reuse as-is. |

### 5.3 Data each scene reads

| Scene | Reads | Writes |
|---|---|---|
| compose | `useSessionShell().plan`, compose status | retry/simple-session callbacks |
| overture | `plan.steps`, `plan.id`, `plan.intent`, `plan.intro`, `themeData`, `whisper`, `ladderRung`, `invocation`, `currentSlot` | `beginFromAgenda` |
| chapter | `plan.steps[cursor]`, `getStepThreshold`, `getStepMaster(kind, plan.id)` | chapter timer → `CHAPTER_DONE` |
| step | `plan.steps[cursor]`, `resolveStepWidget(step, chosenWidgets[cursor])`, `paused`, `startedAtMs`, `pausedAtRef`, `pausedTotalMs`, `activeWidget.catalog`, `completedWidgetIndices`, `skippedSteps` | `resumeSession`, `pauseSession`, `setChooserStep`, `skipTarget`, `endConfirmOpen`, `AmbientSessionToggle`, `toggleImmersive`, `handlePickWidget` |
| crossing | last `summary`, `satisfied`, `cursor` | timer → `CROSSING_DONE` |
| closing | `result`, `completedSteps`, `syncFailed`, `completedWidgetIndices`, `skippedSteps` | `onHome`, `onAnalytics` |

---

## 6. Rewiring `GuidedFlowShell` (step-by-step)

1. **Delete** `feed`, `FeedItem`, `lastPushedCursor`, the `feed` effects (`:685+`), and the entire `feed.map(...)` render (`:1191-1300`).
2. **Add** `const [phase, dispatch] = useReducer(stageReducer, ...)` and a `stageFromInput` sync effect:
   `isAgenda && ready → overture`; `result → closing`; `activeWidget?.stepIndex === cursor → step`;
   `crossingUntil > now → crossing`; else `chapter` when `!chapterDoneRef.current`.
3. **`handleBegin(stepIndex)`** → `dispatch({ type: "BEGIN" })` after resolving the widget; on `null` show the widget-fit error inline in the overture frame ("This step has no matching practice") instead of a toast.
4. **`handleStepDone`** → capture `summary`, `satisfied`; store `lastOutcome`; `dispatch({ type: "STEP_SETTLED", next: satisfiedNextIndex })`; the crossing beat then calls `dispatch({ type: "CROSSING_DONE" })`.
5. **`handleSkip`** → same as done with outcome `{ skipped: true }`.
6. **`isAgenda` block** → render `<ComposeScene/>` while plan not ready, `<OvertureScene/>` when ready. Delete `SessionOrbStage`, delete the agenda `<header>` (its `Change/Ambient/Mute/Fullscreen/Close` move into the overture `⋯`/overflow sheet), delete the agenda rail.
7. **Main return** → switch on `phase`; the wrapper keeps `CinematicStage` exactly once:
   ```tsx
   <div className="fixed inset-0 z-[60] flex flex-col bg-background/75">
     <CinematicStage kind={liveStep?.kind} slot={currentSlot} paused={paused} />
     <AnimatePresence mode="wait">{phaseView}</AnimatePresence>
     <SessionPresence … />
     {/* sheets: WidgetChooser, SessionSheet(s), skip reason, end confirm — unchanged */}
   </div>
   ```
8. **Chapter**: `<CinematicChapterCard holdMs={CHAPTER_MS} kind={liveStep.kind} … onDone={() => dispatch({type:"CHAPTER_DONE"})} />`
   (`CinematicChapterCard` needs an `onDone` prop; add it — it is an additive prop.)
9. **Immersive**: the existing floating HUD (`:1089-1133`) is superseded by the stage HUD; `toggleImmersive` now only calls the browser fullscreen API. `chromeVisible` stays for the stage's idle class hook (replace `useIdleChrome(5200)` with `useControlIdle(true, 3000)` in the stage).
10. **`result` early-return** (`:890`) → `phase === "closing"` renders `ClosingScene` (same props as `SessionCompleteScreen` today).

---

## 7. Widget fit gate (kills shot 2003/2004)

### 7.1 The rule

```ts
// stepWidgets.ts
const KIND_ENGINE_FIT: Partial<Record<StepKind, WidgetEngine[]>> = {
  breathwork: ["breath", "breath_hold", "guided", "timer", "audio", "ambient"],
  silent_sit: ["timer", "observation", "guided", "audio", "ambient"],
  witness:   ["observation", "timer", "guided"],
  body_scan: ["body_map", "guided", "timer", "audio"],
  journal:   ["writing", "reflection", "intention"],
  free_write:["writing", "reflection"],
  gratitude: ["writing", "emotion", "reflection", "selection", "checklist"],
  loving_kindness: ["guided", "emotion", "visualization", "timer"],
  forgiveness: ["guided", "emotion", "writing", "visualization"],
  movement: ["guided", "timer", "walk"],
  walking: ["walk", "guided", "timer"],
  yoga_asana: ["guided", "body_map", "timer"],
  sound_bath: ["audio", "ambient", "observation", "timer"],
  mantra: ["jap", "guided", "timer", "audio", "ambient"],
  visualization: ["visualization", "guided", "audio"],
  affirmation: ["jap", "intention", "writing", "guided"],
  contemplation: ["inquiry", "reflection", "timer", "writing"],
  noticing: ["observation", "timer", "guided"],
  // practice: fit by family, see FAMILY_ENGINE_FIT below
};
```

- `resolveStepWidget` evaluates candidates in order: **forced (`chooser`) → explicit `params.widgetId` → kind default → practice-family default → family-agnostic fallback**.
- A candidate is rejected if `KIND_ENGINE_FIT[step.kind]` exists and the candidate's `definition.engine` is not in it. Rejection is silent to the UI; the next candidate is tried.
- For `practice`, fit uses `FAMILY_ENGINE_FIT[familyKey]`. E.g. `breath` → `["breath","breath_hold","guided","timer","audio","ambient"]`; `inquiry` → `["inquiry","reflection","writing"]`; `witness` → `["observation","timer","guided"]`. Anything not listed inherits the kind-fit table when a kind applies, else "any".
- **Forced/chooser** picks are *not* fit-gated (the sitter chose it knowingly) but the chooser filters its list by `allowedEnginesFor(step)` so a breath step's chooser shows breath practices first.
- **Fallback changes:** the last resort is no longer `session_reflection_choice`; it is `bestFitFor(step)` — the first catalog widget whose engine is in the allowed set (deterministic by catalog order). If no catalog widget fits (should never happen), the stage shows the honest card "No practice matches this step yet." + Skip, instead of a wrong form.

### 7.2 Placeholder copy

Replace the repeated generic placeholder with a per-engine table (`ENGINE_PLACEHOLDER` in `stepWidgets.ts` or the engine defaults), never showing the prompt verbatim:

| Engine | Placeholder |
|---|---|
| reflection | "What is true right now, in a sentence…" |
| writing | "Write without editing…" |
| inquiry | "Stay with the question. Type only if it helps…" |
| intention | "One sentence, as if spoken…" |
| emotion | (no textarea) |

`buildOverrides` already passes `placeholder` from step params; the gate adds defaults only when the step did not supply one.

### 7.3 `stageMode` on `StepWidget`

```ts
interface StepWidgetProps {
  // …existing
  stageMode?: boolean; // new
}
```

Behaviour when `stageMode`:
- body: chips row `:301-315` skipped, inner card class `:327` becomes `""` (the stage owns the surface), `Skip this practice` `:345-351` skipped, outer wrapper `:357-368` skipped (no own aura, no "Practice · family" eyebrow), `SilenceBeat` kept (the "Settle" beat is part of the widget experience; it is not chrome).
- kit-engine branch `:283-297`: skip button suppressed.
- telemetry/lifecycle/seal registration unchanged.

---

## 8. Motion, sound, grade

### 8.1 Timing tokens

| Token | Value | Use |
|---|---|---|
| `COMPOSE_TIMEOUT_MS` | 12000 | S0 soft timeout |
| `CHAPTER_MS` | 2200 | S2 hold (reduced 900) |
| `CROSSING_MS` | 1400 | S4 beat (reduced 120) |
| `HOLD_MS` | 1600 | Hold to begin (matches `StepCard` today, `HoldOrb`) |
| `SEAL_MS` | 2000 | `SealDock` default (unchanged) |
| `IDLE_MS` | 3000 | chrome fade (`useControlIdle` default) |
| `STAGE_ENTER_MS` | 320 | scene mount fade+rise+blur |
| `EXIT_MS` | 220 | scene exit (fade only) |

Easing: enter `cubic-bezier(0.16, 1, 0.3, 1)` (existing chapter curve); idle fades `ease-out`.

### 8.2 Scene choreography (desktop, normal motion)

| t (ms) | Event |
|---|---|
| 0 | grade morph to `liveStep.kind` begins (2200ms, `CinematicStage` existing transition) |
| 0 → 800 | letterbox bars 0 → 9vh |
| 200 → 1100 | eyebrow, then title (blur 10→0, y 18→0) |
| 550 → 1350 | hairline scaleX 0→1 |
| 1400 → 1720 | essence / meta rise in |
| 2200 | chapter card exits (600ms) |
| 2800 | S3 enters: HUD slides down 8px, title rises, halo blooms (`opacity 0→.55` 700ms) |
| 2800 | widget fades in (engine's own intro, `SilenceBeat` where present) |

### 8.3 Sound (`cinematicSound`)

| Cue | When | Notes |
|---|---|---|
| `chapter` | chapter card in | soft low bell, −18 dB |
| `crossing` | frame fills in S4 | single muted click |
| `seal` | `SealDock` completes | existing |
| — | everything else | no new audio |

Sound respects the existing mute (`AgendaMuteButton` / `AmbientSessionToggle`) and never fires under reduced-motion-only users unless unmuted.

### 8.4 Grade

- Room: `CinematicStage(kind, slot)` unchanged (`mix-blend-color` layer, drifting auras, projector beam, grain).
- Family bloom: `familyAura(familyKey).glow` behind the widget only.
- Master: the title block accent uses `stageTone.accent` (`cinematicPalette(kind).a`), not the family colour.

---

## 9. Accessibility specification

| Requirement | Spec |
|---|---|
| Landmark | Each scene is a `<section>` with `aria-labelledby` → its display heading; `tabIndex={-1}` on the heading, focused on scene entry (except compose, where focus stays on the orb container's Cancel). |
| Threshold naming | Chapter card is a `role="status"` region (it changes on its own); it must be announced once: "Threshold I of II. Stillness. Held by Nisargadatta." |
| Film-strip | `role="list"`; each item has the full text alternative; current = `aria-current="step"`; crossed/skipped in the label. No `truncate` anywhere on names. |
| Hold controls | `button`; `pointerdown` starts, `pointerup/leave/cancel` cancels; `keydown Space/Enter` starts, `keyup` cancels; `aria-pressed` reflects holding; after 200ms of focus a "Seal now" shortcut appears for users who cannot hold. |
| Focus order in S3 | HUD pause → HUD overflow → widget (first interactive) → dock → seal. Overflow sheet traps focus and restores on close. |
| Live regions | Compose stage line (`aria-live="polite"`); crossing ("Threshold I crossed." `role="status"`); closing title (`aria-live` not needed, focus moves to heading). |
| Reduced motion | All transforms → opacity-only; chapter 900ms; crossing 120ms; no drift/beam/grain (existing `useReducedMotion` in `CinematicStage`); pulse on current film-strip frame disabled. |
| Contrast | HUD text on the worst-case grade ≥ 4.5:1 (use `text-foreground/85`, never `/50`); accent text only for >18px or with an underlay. |
| Targets | All icon buttons 40×40; dock 44px tall on touch. |
| IME / `dir=auto` | Reflection widget stays `dir="auto"` (existing `SummaryScreen` uses it; keep for stage inputs). |

---

## 10. Responsive rules

| Breakpoint | Behaviour |
|---|---|
| < 380px | Title 26px; meta row wraps; film-strip 1 column if names > 14 chars; dock counter hidden, strip only. |
| 380–639 | Single column `px-4`; film-strip 2 columns; HUD: family label shortened to `THRESHOLD I/II` if width < 340. |
| ≥ 640 | Column `max-w-2xl`; film-strip one row `max-w-3xl`; brackets larger (24px). |
| ≥ 1024 | Stage max width `44rem` for the widget, title block stays `max-w-2xl`. |
| Height < 640 (landscape phone) | Title block collapses to title + line only; master hidden; dock sticks. |
| iOS safe areas | `pt-[max(0.75rem,env(safe-area-inset-top))]`, dock `pb-[max(0.75rem,env(safe-area-inset-bottom))]`. |
| Scroll policy | Compose/Chapter/Crossing: `overflow-hidden`. Step: vertical scroll only if the widget exceeds viewport; HUD and dock are `sticky`. Closing: normal scroll. |

---

## 11. What gets deleted (dead code & duplicate chrome)

| Delete | Why |
|---|---|
| `feed` state + `FeedItem` + all `feed` effects/render | Replaced by the stage machine |
| `revealAgenda` + `SessionOrbStage` in agenda (`:552`, `:922-929`) | The overture is the ready state |
| `chapterNaming` (`:556`) and `suppressTitle` usage (`:1148`) | No two components name a threshold |
| Agenda `<header>` (`:930-964`) and desktop `<header>` (`:1030-1086`) during step | Stage HUD supersedes them while a scene is live; header content (`SittingClock`) is absorbed by the HUD |
| Immersive floating HUD (`:1089-1133`) | Stage HUD is the only HUD; `toggleImmersive` stays as a fullscreen toggle in the overflow |
| `feed` paused card (`:1175-1190`) | `SessionPresence` owns paused |
| `CinematicFrame` use (`:1240`) | The stage is the frame |
| `Skip this practice` under every widget (`StepWidget.tsx:345-351`, `:288-294`) | Skip is an overflow action |
| StepCard `Read more`/`Show less` + `WHAT IS THIS?` bubble | One overflow sheet, "What is this?" |
| `KIND_DEFAULT_WIDGET` entries pointing at `session_reflection_choice` as a fallback | Replaced by fit gate |
| `useIdleChrome(5200)` in the shell | Stage uses `useControlIdle(true, 3000)` |

Kept deliberately: `WidgetChooser`, skip-reason sheet, end-confirm sheet, `SessionPresence`, `AgendaMuteButton`, `AmbientSessionToggle`, resume-cursor persistence, `orb.*` lifecycle events, `haunt`/analytics calls, `persistStepNote`, outbox.

---

## 12. Test plan

### 12.1 Unit — `stageMachine.test.ts`
- Initial derivation: not ready → `compose`; ready + agenda → `overture`; active widget → `step`; result → `closing`.
- `BEGIN → CHAPTER_DONE → step → STEP_SETTLED → crossing → CROSSING_DONE` with next → `chapter`; with `next: null` → `closing`.
- `FINISH` from any phase → `closing`.
- Invariant helper: given a phase, the set of unmounted chrome is asserted by a `chromeFor(phase)` pure selector exported for tests.

### 12.2 Component — `StepStageV3.test.tsx`
- Renders heading (`getImperativeTitle`), prompt line, family dot label, `THRESHOLD I OF II`, clock `mm:ss`.
- **Does not** render the threshold *name* anywhere (I2).
- No `Skip this practice` text; overflow button opens a sheet with `Skip this step`, `Change practice`, `What is this?`, `End sitting`.
- Pause button calls `onPause`; pause sheet handled by `SessionPresence` in shell test.
- Children render once; no card wrapper has `rounded-` + `border` around the widget host (`data-stage-proscenium` assertion).
- Idle: after `vi.advanceTimersByTime(3000)` without events, HUD has idle class; `pointermove` restores.
- Reduced-motion: no pulse span, no transition duration > 0.
- A11y: `role="list"` film-strip, `aria-current="step"` on current, focus moves to `aria-labelledby` target on mount.

### 12.3 Component — `PathFrames.test.tsx`
- Long names (e.g. "Stillpoint of Noticing") render in full — assert `textContent` equals the name and no element has `truncate` class.
- Keystone frame shows `KEY`; order matches `plan.steps`; tap opens peek with essence + master.

### 12.4 Flow — `guidedFlowV3.test.tsx` (RTL, mocked `useSessionShell`)
- `compose` renders words + Cancel; timeout shows Try again + Use a simple sitting; retry returns to compose.
- `overture →` hold (fake timers 1600ms) → chapter card → after 2200ms → step stage (no rail, no page header, no chapter card in the same tick).
- Skip from overflow → reason sheet → crossing copy "Not taken" → next chapter.
- All-skipped → closing shows the honest sentence, no credits rows.
- Finish via End → confirm → closing.
- Regression: while `step`, `queryByText(thresholdName)` is null.

### 12.5 Composer — `widgetFit.test.ts`
- For each `StepKind` in `KIND_ENGINE_FIT`, every explicit widget id with an incompatible engine is rejected and the next candidate is returned.
- `practice` with `family: "breath"` and no widget id never returns `session_reflection_choice`.
- Fallback `bestFitFor` is deterministic and non-crashing for all 40+ kinds.
- Matrix test: 40 kinds × catalog sample → `definition.engine` always inside `allowedEnginesFor(step)`; failures printed as a table.

### 12.6 Regressions to keep green
`sessionContinuity.test.ts`, `stepWidgetResolver.test.ts`, `experienceScreens.test.tsx`,
`experienceFlow.integration.test.tsx`, `experienceCompletion.test.tsx`,
`experienceSummaryV3.test.tsx`, `widgetsV2.*` suites. No existing exported component's props
change shape (only additive: `stageMode`, `CinematicChapterCard.onDone`, `FilmStrip` new).

### 12.7 Manual QA matrix
- 360×800, 390×844, 768×1024, 1440×900, 844×390 landscape.
- prefers-reduced-motion on/off; keyboard only; VoiceOver (iOS) / NVDA (Win) on chapter + step.
- Slow 3G for compose timeout; offline at crossing (outbox message); reload mid-step (resume cursor lands on chapter of the same step, not overture).
- Long names: threshold "Stillpoint of Noticing", 14-step sitting (roman > XII), 1-step sitting, 0-step (should never open → overture shows "This sitting is empty" + Back).

### 12.8 Gates
`npm run test -- v3 flow widgetFit stepWidgetResolver`, `npm run lint`, `npm run build`,
`npm run typecheck` (ratchet).

---

## 13. Telemetry & success metrics

| Event | Props | Where |
|---|---|---|
| `stage_scene_entered` | `scene`, `step_index`, `step_kind`, `widget_id`, `engine` | on phase change |
| `stage_compose_timeout` | `elapsed_ms` | S0 timeout |
| `stage_compose_retry` | `attempt` | S0 retry |
| `stage_chapter_skipped` | `via: "tap" \| "key"` | S2 |
| `stage_widget_fit_miss` | `kind`, `family`, `requested_id` | resolver rejections (debug) |
| `stage_crossing` | `outcome: crossed \| skipped`, `ms` | S4 |
| `stage_closing` | `crossed`, `skipped`, `all_skipped`, `saved` | S5 |

North-star for the redesign: **time from overture to first live widget** (today inflated by the
"ready, tap to enter" beat and the agenda picker) and **step completion rate** (today depressed by
wrong-engine widgets). Guardrail: **skip rate** must not rise (skip is now quieter — we expect a
drop), and **chapter-to-step drop-off** (users leaving right after the chapter card) must fall.

---

## 14. Edge cases (must be handled explicitly)

| Case | Behaviour |
|---|---|
| Plan has 1 step | Overture shows a single frame; HUD reads `THRESHOLD · 1 OF 1`; crossing ends → closing |
| Plan empty / failed to load | `compose_error` copy "This sitting is empty." + Back — never overture |
| Resume after reload mid-step | `stageFromInput` → `chapter` for `cursor` (not overture); widget not auto-started, hold to begin is shown in chapter's exit? → S3 directly with the widget visible and paused=false but the engine's intro `SilenceBeat` plays |
| Widget throws | Existing error boundary copy inside the stage; `Skip this step` in the recovery block is permitted |
| Engine requires seal | `SealDock` above the dock; skip still available in `…` |
| Offline during crossing | Crossing unaffected; closing shows the "not saved" notice |
| Tab hidden 10 min | Clock is timestamp-based (existing); stage remains; paused only if the user paused |
| `paused` during chapter | Chapter timer pauses (effect keyed on `paused`); resume continues |
| User picks a widget in the overflow | `handlePickWidget` swaps `activeWidget.catalog` in place; stage remounts the widget subtree (key includes `widgetId`) but keeps the phase |
| roman > XII | `getStepThreshold` roman (not the rail's 12-entry table) |
| 0 completed / all skipped | Closing honest copy; no credits |
| Session ended mid-step via End | Confirm sheet → crossing with outcome `Not taken` is skipped → closing directly (no fake crossed frame) |

---

## 15. Phases, deliverables, acceptance

### P0 — Foundations (pure + primitives)
Deliver: `stageTone.ts`, `stageMachine.ts`, `FilmStrip.tsx`, `HoldToSeal.tsx`, `PathFrames.tsx` + tests 12.1–12.3.
Accept: tests green; no file imports anything from `GuidedFlowShell`; `npm run lint` clean.

### P1 — The stage + shell rewiring
Deliver: `StepStageV3.tsx`, `StepWidget.stageMode`, `GuidedFlowShell` stage machine (S1→S4), deletions of §11.
Accept: manual walk of overture → 3 steps → closing; RTL test 12.4 green; no truncated threshold name on 390px; no rail/header/chapter rendered during step (I1–I3).

### P2 — Authored transitions
Deliver: `ComposeScene.tsx`, `CrossingBeat.tsx`, `ClosingScene.tsx`; chapter `onDone` + `CHAPTER_MS`.
Accept: screenshots 1996/1997/2005 replaced; timeout path exercised with a mocked slow compose.

### P3 — Widget fit
Deliver: fit gate in `stepWidgets.ts`, `ENGINE_PLACEHOLDER`, chooser filter.
Accept: `widgetFit.test.ts` matrix green; a `breathwork` step in dev renders a breath engine.

### P4 — Parity, flag, ship
Deliver: `CinematicSessionExperience` uses `StepStageV3`/`ClosingScene`; flag `cinematicStageV3` default **true**; `?stage=0` fallback; deploy; apply pending `20270101144500_experience_sessions.sql`.
Accept: production `/app/session/:id` matches the blueprints; V2/legacy surfaces unreachable without the flag; build clean.

**Commands per phase:** `npm run test -- v3`, `npm run lint`, `npm run build`, `npm run typecheck` (long timeout), `npm run check:orphans`.

---

## 16. Risks & mitigations

| Risk | Mitigation |
|---|---|
| Rewiring `GuidedFlowShell` (1885 lines) breaks resume/outbox/skip-reason logic | Do not touch those functions; they are called from the same handlers; only the render switch changes. Snapshot the handlers' signatures in tests. |
| Existing tests pin `CinematicProgress`/rail markup | They test V2 `experience/*` screens, which remain exported; the rail test file (if any) is updated in the same PR that widens its nodes. |
| `StepWidget stageMode` changes visuals for the experience layer only | Gate on the prop; default `false` keeps every current call site identical. |
| Fit gate changes which widget a step gets (user surprise) | Chooser still lets the sitter override; `stage_widget_fit_miss` telemetry tracks misses; fallback deterministic. |
| Long sitings (roman > XII, 14 frames) overflow the strip | Film-strip frames are segments, not labels, so length is free; overture grid wraps to 3 columns ≥ sm. |
| Chapter hold + reduced motion timing on slow devices | Timers are timestamp-based, cancelled on unmount; reduced-motion path 900ms. |
| Migration still unapplied → closing says "not saved" | Closing handles it explicitly (amber notice) and retries through the outbox; apply migration in P4. |

---

## Appendix A — Copy deck

| Where | Copy |
|---|---|
| Compose eyebrow | `{SLOT} · {N} MIN` (e.g. `MORNING · 12 MIN`) |
| Compose title | `Preparing your sitting` |
| Compose stage lines | `Reading your morning…` · `Choosing the first threshold…` · `Gathering the threads…` · `Almost ready…` |
| Compose timeout title | `Still composing — one more breath.` |
| Compose timeout actions | `Try again` · `Use a simple sitting` · `Cancel` |
| Compose error | `Could not reach the composer.` |
| Overture meta | `{minutes} min · {n} threshold{s}` |
| Overture link | `How this sitting was built` |
| Overture CTA | `Hold to begin` |
| Chapter eyebrow | `Threshold {roman} of {lastRoman}` |
| Chapter meta | `held by {master}` |
| Step HUD | `{FAMILY} · THRESHOLD {roman} OF {lastRoman}` |
| Crossing | `Threshold {roman}` / `crossed` — capture `{summary}` or `Not taken` or `Not counted` |
| Closing eyebrow | `Sitting complete` (or `Sitting complete · not saved yet`) |
| Closing all-skipped | `Nothing was stepped through this time, and that is okay. This sitting is not counted. The orb is still here whenever you are.` |
| Closing CTA | `Return to the orb` |
| Overflow | `What is this?` · `Change practice` · `Skip this step` · `Sound` · `Full screen` · `End sitting` |

## Appendix B — Engine ↔ kind fit matrix (source of truth for `KIND_ENGINE_FIT`)

| Kind | Allowed engines |
|---|---|
| breathwork | breath, breath_hold, guided, timer, audio, ambient |
| silent_sit, witness, noticing | observation, timer, guided |
| body_scan, yoga_asana | body_map, guided, timer, audio |
| journal, free_write | writing, reflection, intention |
| reflection, contemplation | inquiry, reflection, writing, timer |
| gratitude, loving_kindness, forgiveness | guided, emotion, writing, visualization, checklist, selection |
| movement | guided, timer, walk |
| walking | walk, guided, timer |
| sound_bath | audio, ambient, observation, timer |
| mantra, affirmation | jap, guided, timer, audio, intention, writing |
| visualization | visualization, guided, audio |
| micro-act, plan | intention, checklist, selection, writing |
| wisdom-read, scripture | selection, reflection, writing, timer |
| guide-chat, temple-chat | (existing conversation widgets — excluded from the gate) |

## Appendix C — Token reference

- Palette: `cinematicPalette(kind)` → `{ a, b, deep }`; `familyAura(family)` → `{ glow, tint, dot }`; `FAMILY_AURA` keys in `widgets-v2/familyAuras.ts`.
- Type: display `font-display`, italic `font-serif`, body system; HUD 10px/0.28em, title 28–34px/1.05, line 15px/1.55, meta 11px/0.2em.
- Radii: stage frame none; overture frames `rounded-2xl`; sheets `rounded-3xl` (existing).
- Shadows: accent glow `0 0 28px -8px {accent}`; none elsewhere.
- Motion: see §8.1; Framer Motion only, `useReducedMotion` everywhere.

## Appendix D — Out of scope (deliberately)

- Home orb gesture changes, time-ask sheet, composer prompt changes.
- `CinematicSessionExperience` visual rework beyond stage parity.
- New widgets, new audio assets, new database columns.
- i18n beyond existing strings.
