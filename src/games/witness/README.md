# src/games/witness

THE WITNESS — ConsciousOS original game. Module boundary and contracts (chat W-02).

```
types.ts        canonical data contracts (level, progress, settings, result)
constants.ts    7 worlds, 12 mechanics, 15 levels/world, 105 total
engine/         kernel: rng, tick loop, input, adaptive difficulty, hints, scoring
mechanics/      12 observation mechanics, one factory each
worlds/         7 R3F world scenes
levels/         level definitions + validator (105 levels)
state/          progress store, persistence, sync
ui/             15 screens + overlays (DOM, mobile-first)
integrate/      karma, v-level/h-level evidence, mirrors, analytics adapters
audio/          ambience + cue bus
```

Rules:
- No second karma / v-level / mirror engine — `integrate/` calls existing services.
- Deterministic per-level seeds so a replay reproduces the same sequence.
- Gameplay performance is never a measure of consciousness.
- Progress is local-first and sync-safe; rewards idempotent by attempt id.
