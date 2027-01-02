# Programs Library — Deep Study + 1111+ Programs Build Plan

Date: 2027-01-01
Goal: **1111+ genuine, validated programs** in the V3 Programs library, built from scratch (not padded copies).

---

## 1. What a "Program" is in this codebase

From `src/lib/programs/types.ts`:

- A program is a **fixed intent delivered over N sessions** (not fixed calendar days).
- Each session = `{ index, phase, intent, required[atomIds], optional?, fillFrom?, targetMinutes }`.
- Phases: `Foundation → Practice → Integration → Mastery`.
- Difficulty: `beginner | intermediate | advanced`; `category`, `tags`, `icon`, `coverGradient`.
- A session draws 3–12 **atoms** from 30 categories (`ATOM_CATEGORIES`) — e.g. `breath.box-4-4-4-4`, `meditation.anchor-breath`, `witness.thought-counter`.
- Atoms carry: category, label, intent, duration `{min,typical,max}`, level 0–6, modality, intensity, gates, energy, loopTargets, script/body.
- Consumers: `ALL_PROGRAMS_V3` (`src/lib/programs/index.ts`), `recommendV3Programs()` (`recommender.ts`), active session (`activeProgram.ts`, localStorage `programs-v3:active`), UI `src/pages/ProgramsV3.tsx`, Home cards (`ProgramSuggestions`, `RunningProgramCard`, `RecommendedV3ProgramCard`).

## 2. Current state (measured)

| Metric | Value | Note |
|---|---|---|
| Program files with an `id` | 234 (234 unique) | `src/lib/programs/programs/*.ts` |
| Registry entries (`BASE_PROGRAMS_V3`) | ~273 | `index.ts` |
| Sessions across authored programs | 1,416 | avg ~6/program |
| Unique atom ids | 154 | of 30 categories |
| **Duplicate atom ids** | **43** | e.g. `breath.ujjayi`, `mudra.chin`, `mantra.gayatri` duplicated across `expansion.ts` + `expansion2.ts` |
| **Required atom refs that do not exist** | **270 of 386 unique** | e.g. `asana.padmasana`, `bandha.mula`, `kriya.*` — broken contract |
| Pad-to-target generator | `generated/orbThoughts.ts` | `TARGET_PROGRAMS = 1108`, `TARGET_SESSIONS = 10000` |
| Generated program content | restamped copies | title = theme+variation, sessions recycled from seed templates with `${theme} —` prefixes |
| Category balance | ancient-yoga **123/234**, wisdom 26, mind/heart/embodiment 16 each, many categories ≤3 | deeply skewed |
| Difficulty balance | intermediate 96 · beginner 78 · advanced 60 | uneven |
| Progress store | `localStorage` only (`programs-v3:active`) | no server sync, no completion ledger |

**Conclusion:** The number "1108 programs" exists already, but:
1. 835 of them are synthetic reskins (same atoms/sessions, new title) — no real variety.
2. Authored programs reference 270 atom ids that are missing and 43 atoms are duplicated → composition fails silently or falls back.
3. The library is one giant in-memory array, filtered client-side in `ProgramsV3.tsx`.

So "1111+" must be **real programs** — unique intent, unique session arc, valid atoms — not a bigger loop.

---

## 3. What "genuine" means (quality bar)

A program counts toward 1111 only if it passes ALL of:

- Unique `id` (slug), unique `title` (case-insensitive), unique `(category, primaryIntent)`.
- `totalSessions` = `sessions.length`, indices 1..N contiguous, phases sum to N.
- 3–21 sessions per program; `targetMinutes` 5–45; total ≤ 90 minutes of atom budget per session.
- Each session: 3–12 `required` atoms, every atom exists in `ALL_ATOMS`, atom.level ≤ program difficulty + 1, at least one atom from an allowed gate/energy.
- No two sessions in the same program repeat the same atom sequence; no two programs share the same required-sequence signature.
- Description 60–140 words, not a template copy of another program; tags 3–8, category + difficulty fit.
- No floating "orb-thought-NNNN" padding; ids prefixed by category (`med-stillness-001`, etc.).
- Content is human-meaningful: a reader can open it and see why each session follows.

## 4. The taxonomy (the spine for 1111+)

### 4.1 16 domains (program categories)

| # | Category | Session arc themes |
|---|---|---|
| 1 | meditation | stillness, anchor, open awareness |
| 2 | breathwork | coherence, nadi shodhana, kapalabhati, ujjayi |
| 3 | body | asana, body scan, somatic, qigong/tai chi |
| 4 | energy | kriya, kundalini, bandha, mudra, chakra |
| 5 | mind-focus | dharana, attention training, decision clarity |
| 6 | emotional | anger, anxiety, fear, grief, RAIN, IFS parts |
| 7 | shadow | integration, projection work, inner child |
| 8 | heart-relationships | boundaries, forgiveness, conflict, listening, couples |
| 9 | purpose-dharma | values, career, service, leadership presence |
| 10 | wisdom-texts | Gita, Upanishads, Yoga Sutras, Dhammapada, Tao Te Ching, Sufi, Zen |
| 11 | devotion-mantra | bhakti, japa, kirtan, gratitude, ritual |
| 12 | sleep-rest | wind-down, yoga nidra, dream work, night sanctuary |
| 13 | lifestyle | digital detox, fasting, phone/news fast, daily rhythm |
| 14 | resilience | stress, burnout, trauma-aware, chronic pain, recovery |
| 15 | realization | advaita, neti-neti, dzogchen, mahamudra, tantra, non-dual |
| 16 | integration | lifelong sadhana design, pilgrimage, silent retreat, elder wisdom |

### 4.2 Target mix

- Total target: **1,120 programs** (minimum 1,111 + 9 buffer).
- 16 categories × **70** programs each = 1,120.
- Difficulty per category: 28 beginner · 28 intermediate · 14 advanced (448 / 448 / 224).
- Session-count bands: Micro (3–5 sessions) 30 % · Standard (6–9) 50 % · Deep (10–21) 20 %.
- Audience lenses (applied across all categories): student/young adult, working professional, parent, caregiver, leader, retiree/elder, recovery, chronic illness, seeker/researcher, couples.
- Tradition lenses: yogic (Patanjali/Hatha), vedantic (Upanishad/Gita), tantric, buddhist (vipassana/zen/dzogchen), taoist, sufistic, contemporary/scientific.

That gives a deterministic addressing grid: `domain × audience × tradition × arc × duration` → every program has a unique address and intent.

## 5. Atom library requirement

1111 programs cannot be genuine on 154 atoms with 270 broken references.

- **Fix now**: de-duplicate 43 atom ids (keep richest body), add 270 missing atoms referenced by programs.
- **Grow**: to **≥ 600 unique atoms** → 30 categories × ~20 atoms each, levels 0–6, all modalities/gates/energy covered.
- Atom waves: 6 waves × ~75 atoms, authored/validated, each with `script[]` (3–8 steps) or `body`.
- Every program should reference only atoms from its domain palette + 1–2 shared ritual atoms (`ritual.opening-bow`, `ritual.dedicate-merit`).
- Atom id convention: `<category>.<slug>[-vN]` (no duplicates, single file per category).

## 6. Content factory architecture

```
content/programs/
  taxonomy.json          # 16 domains, audiences, traditions, arc templates
  blueprints/<domain>.json   # 70 program blueprints each (intent matrix, arc, atom palette)
  atoms/<category>.json      # atom definitions (source of truth)
        │
        ▼  scripts/build-programs.mjs  (deterministic, seeded)
src/lib/programs/generated/
  catalog.json           # slim index: id,title,cat,difficulty,sessions,tags
  <domain>.ts|json       # full program bodies, code-split per domain
  atoms.gen.ts           # generated + authored atom registry
        │
        ▼
  src/lib/programs/index.ts  # lazy registry, no 1MB eager import
```

Blueprint (per program) shape:

```jsonc
{
  "id": "med-stillness-beg-001",
  "domain": "meditation",
  "audience": "professional",
  "tradition": "yogic",
  "difficulty": "beginner",
  "intent": "Sit still for the length of one meeting",
  "arc": "foundation-3",
  "palette": ["breath", "meditation", "witness", "ritual"],
  "sessions": 7
}
```

The builder derives: title/subtitle/description, phases split, session intents
(from arc templates interpolated with intent words), required atoms (palette-backed,
any atom upgraded to the next level only if its level allows), optional/fillFrom,
targetMinutes, tags, cover gradient + icon from domain map.

**Determinism:** seeded by program id; rebuild produces byte-identical output.
**No duplicates:** global signature check on `(required sequence)` and on
`(title, intent)`; the builder rejects collisions before writing.

**Runtime safety:**
- `catalog.json` is the only eager data (≈ 1111 × ~200 B ≈ 220 KB raw → ~60 KB gzip).
- Program bodies are lazy-loaded per domain (`import("./programs/meditation")`) on detail open.
- Recommender builds filter sets once (Map by tag/category/difficulty) — `recommendV3Programs` on 1120 entries must stay <5 ms.
- `ProgramsV3.tsx`: search box, virtualised list or paging (24 per page), category + difficulty + length filters, sort (new / quick / deep / recommended).

## 7. Progress, personalization, integration

1. **Persist progress server-side** (`user_programs` + `program_progress` keyed by user_id + program_id + session_index): started_at, completed_sessions[], current_session, completed_at. localStorage stays as the offline mirror; `activeProgram.ts` becomes the read model.
2. **Start a program** → resolve the session template → compose a SessionPlan with real widgets (map atom categories → `StepKind` / catalog widget). Reuse the validated `startGenerativeSession`/`SessionShellProvider` path — program sessions go through the same session flow (hold → agenda → step → seal → complete).
3. **Next session** after completion = `session_index + 1`; Home card "Resume <program> · session k of N".
4. **Recommender V2**: score by category↔loop/domain tags, difficulty↔V-level, audience lens↔profile, time-of-day, completed programs (avoid repeats). Add `why` string from the matching signals.
5. **Courses / cohorts**: group the 1120 by domain → 16 "paths" landing pages.

## 8. Execution roadmap

| Phase | Days | Work | Exit |
|---|---|---|---|
| **P0 Foundations** | 1–2 | Validator script; fix 43 duplicate atom ids; add 270 missing atom refs; remove orbThoughts padding generator; compute exact baselines | `validate:programs` passes; count frozen; zero broken refs |
| **P1 Schema + taxonomy** | 1 | New `taxonomy.json` (16 domains, 6 tiers, audiences, traditions, arc templates); extend `SessionProgramV3` with optional `audience`, `tradition`, `totalMinutes` | types compile; UI filters ready |
| **P2 Atom library** | 3–4 | 6 waves × ~75 atoms → ≥600 unique; scripts for every atom; fix all programs referencing missing ids | ≥600 atoms, 0 missing refs |
| **P3 Program waves** | 4–6 | Wave A 112 handcrafted (7 per domain) · Wave B 300 blueprint-built · Wave C 708 blueprint-built (grid coverage). Final 1,120 | `wc` 1,120; validator clean |
| **P4 Library UX** | 2 | Lazy catalog, virtualised grid, search/filter/sort, detail page with sessions + atoms preview, start/resume | 1,120 browsable, p95 render budget |
| **P5 Progress + composer integration** | 2–3 | Server progress, start→session-plan bridge, next-session flow, Home resume card | full start→complete→next loop on a program |
| **P6 QA + telemetry** | 1 | Validator tests in CI, sample 20-program playthrough e2e, bundle-size check, a11y pass, funnel events (`program_started`, `program_session_completed`, `program_completed`) | all gates green |

## 9. Tests / validators (CI)

- `ALL_PROGRAMS_V3.length >= 1111`; unique ids/titles; no `orb-thought-*`.
- Every required atom resolves in `ALL_ATOMS`; no duplicate atom ids.
- Phases sum = totalSessions; indices contiguous; per-session required 3..12; targetMinutes 5..45.
- No identical required-atom sequence across sessions; no duplicate session-intent within a program.
- Difficulty/atom-level fit; category/domain ∈ taxonomy; tags 3..8.
- Catalog contains no program bodies; lazy chunks import cleanly.
- Recommender returns >0 for a smoke set of 20 profiles and <5 ms.
- Playwright: Library → open program → Start → session completes → Home shows resume → next session.

## 10. Definition of done

- 1,120 real, validated programs (≥1111), 16 balanced domains, ≥600 atoms, zero broken refs.
- No synthetic reskins; every program's sessions are meaningful and unique.
- Library searchable/filterable, program detail, start → complete → next → complete loop with persisted progress.
- Bundle: catalog eager ≤ 100 KB gzip; body chunks lazy.
- CI validator blocks any future program/atom that breaks the contract.
