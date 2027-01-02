# THE WITNESS — Game Spec (Game 01 / 11)

_ConsciousOS Original Game IP — condensed from the master prompt._

**Tagline:** Learn to See Without Becoming Everything You See.

**Genre:** first-person exploration · observation puzzles · psychological adventure ·
interactive storytelling · awareness-based skill challenges.

**Platform:** ConsciousOS mobile app · responsive web · desktop browser.
**Session targets:** quick 2 min · standard 5–10 min · deep 15–20 min.

## Creative vision
Mysterious, peaceful, intelligent, cinematic, immersive. Vaikunth gold, deep cosmic black, warm
white, subtle celestial blue; volumetric light; particle systems. No generic meditation art, no
cartoon mobile look, no cheap gradients, no repetitive puzzle templates.

## Core loop
enter world → discover → notice → interact → observation challenge → feedback → unlock → reflect → continue.

## The 7 worlds
1. **The Arrival** — silent celestial landscape; first observations.
2. **The Thought Garden** — thoughts as moving particles; repeat/change/disappear.
3. **The Emotion Sea** — weather transitions as emotional observation.
4. **The Distraction Maze** — moving pathways; signal vs distraction.
5. **The Mirror Chamber** — perspectives and changing reflections.
6. **The Silence Valley** — stillness, minimal interaction, sound discovery.
7. **The Witness Sanctuary** — combined mastery, personalised final journey.

## The 12 mechanics
M01 moving thoughts · M02 pattern observation · M03 distraction resistance · M04 emotional weather ·
M05 perspective shift · M06 memory observation · M07 silent discovery · M08 multi-object tracking ·
M09 change detection · M10 reaction vs response · M11 attention switching · M12 meta-observation.
Each has unique rules, interaction, challenge structure, difficulty progression, feedback, replayability.

## Level architecture
7 worlds × 15 levels = 105 levels. L1–5 introduction, L6–10 skill, L11–15 mastery; each world ends in a
mastery challenge. No level is a colour/speed/object-count reskin.

## Progression — Path of the Witness
Discovery, Observation, Attention, Pattern Recognition, Non-reactivity, Perspective, Integration.
Unlocks: worlds, mechanics, challenges, collectibles, story fragments, cosmetic variants, advanced
experiences. Never punish breaks; no shame-based streaks.

## Adaptive difficulty
Signals: completion rate, time, misses, retries, hints, voluntary replay, chosen difficulty.
Adjust: object speed/count, visual complexity, pattern complexity, time pressure, hint availability.
Honest, manual override, disable-able, accessibility preserved.

## ConsciousOS integration (adapters, never duplicates)
Auth, profile, karma, V-Level, H-Level, 118 Mirrors, analytics, session engine, orb, navigation.
Track: observation accuracy, sustained attention, distraction resistance, switching, thought
awareness, response awareness — every metric with timestamp, source, confidence, method, context.
Gameplay performance is never a measure of consciousness or clinical state.

## Karma
Rewards for new experiences, new worlds, optional challenges, integration reflection. No farming.
Karma is a platform signal, not moral judgement.

## UX screens (15)
discovery card · introduction · cinematic opening · world select · world intro · level select ·
gameplay · pause · hint · completion · reward reveal · reflection · progression map · statistics · settings.
Gameplay owns the screen; minimal overlays; always know where you are and how to leave.

## Audio & animation
Per-world ambience, spatial cues, gentle transitions, interaction feedback. Motion: particle
movement, organic object motion, camera drift, lighting shifts. Reduced-motion and audio controls.

## Technical
Reuse repo stack (React, three, @react-three/fiber, arcade kernel). Modular, deterministic puzzle
logic, responsive controls, lazy loading, error handling, persistent progress, offline-friendly.

## Database entities
games · game_worlds · game_levels · game_sessions · game_progress · game_attempts · game_events ·
game_rewards · game_reflections · game_settings (user isolation, RLS, idempotent rewards).

## Analytics
starts · world entries · level starts · completions · abandonment · retries · hints · duration ·
voluntary replays · difficulty changes · reflection completion. Answer: hard levels, abandonment
points, enjoyable mechanics, replayed worlds, reflective experiences.

## Accessibility
text size · reduced motion · audio controls · colour-independent signals · touch controls · keyboard ·
no mandatory timers · pause anywhere · skip reflection · clear instructions.

## Definition of done
7 worlds playable · 105 designed levels · 12 mechanics working · progress persists · rewards correct ·
adaptive difficulty works · integrations verified · no duplicate engines · mobile + desktop ·
a11y settings work · no critical console errors · tested end to end.

## The 11-game series
01 The Witness *(this game)* · 02 Mind Architect · 03 Karma Lab · 04 Emotion Ocean · 05 Attention Zero ·
06 The Belief Breaker · 07 The 4 Paths · 08 Shadow Quest · 09 Human Connection · 10 Yuga Simulator ·
11 Infinity Journey.
