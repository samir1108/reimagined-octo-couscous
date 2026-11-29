# Chat Observation Engine - Build Workflow

Goal: ship `engine: "chat"` end to end so a session step can run a guided observation dialogue, then bulk-add the remaining catalog widgets against the same contract.

## Sequence

1. **Contract** - add `chat` to `WidgetEngine`; document payload `{ turns, observations, insight, durationSec }`.
2. **Renderer** - build `ChatObservationWidget` with five stages: settle, report, reflect, probe, seal.
3. **Wiring** - switch the new engine in `StepWidget.tsx`, export it from the widget barrel, and pass chat copy through `stepWidgets.ts`.
4. **Catalog** - add the 30 chat rows (stillness, breath, body, heart, mind, shadow, devotion, sound, movement, energy, nature, focus, sleep, integration, relational, challenge).
5. **UI stat** - derive the engine count on `/app/widgets` instead of hardcoding it.
6. **Verification** - component flow test, catalog/resolver test, targeted eslint, typecheck ratchet.

## Rules the implementation must hold

- The guide reflects, it does not lecture: one mirror sentence, one probe per turn.
- `maxTurns` is a hard cap; the user may seal early after one observation.
- No network call in the widget; reflection is deterministic so tests and offline sessions work.
- Completion payload satisfies `chatHappened` via `turns > 0`.
- `durationSeconds` is display/pacing only; the step can still be skipped.
- Copy precedence stays: explicit `widgetId` > kind default > practice family.

## Definition of done

- All 30 chat rows resolve through `resolveStepWidget({ params: { widgetId } })`.
- Typing and sending an observation produces a reflection and the next probe.
- Sealing calls `onComplete` once with the transcript and a tally summary.
- No new typecheck or lint errors in touched files.
