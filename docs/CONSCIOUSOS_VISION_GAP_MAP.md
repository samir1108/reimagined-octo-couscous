# ConsciousOS — Universal Human Intelligence & Mapping Engine
## Vision vs Repo — Deep Gap Map (2026-12-31)

This maps the ConsciousOS vision (12 Master Dimensions · 118 Adaptive Mirrors ·
7 Layers · 10 Data Sources · V/H Engine · Karma & Loop Engine · Knowledge
Graph · 100+ frameworks) against what actually exists in the codebase today.

---

## 1. Already built (the strong foundation)

| Vision concept | Repo reality | Evidence |
|---|---|---|
| 100-dimension human model | **100 Human Dimensions in 9 groups** with per-dimension 0–10 levels, level-name ladders, evidence types, Twin concept mapping, "null below evidence floor" | `src/lib/human/dimensions.ts`, `levelEngine.ts`, `humanModel.ts`; tested |
| V-Level (vertical development) | **V-21**: 21 stages in 7 bands (Awakening → Witness → Mirror → Gap → Dissolution → Embodied Unity → Living Realization) + pre-awakening 0.1–0.3, sub-dimensions and contexts | `src/lib/framework/vLevel21.ts`, `consciousness/vLevelCore.ts` |
| H-Level (horizontal capacities) | **H-12 capacities** (awareness, stillness, presence, inquiry, equanimity, compassion, wisdom, courage, patience, humility, generosity, dedication) with 4 stages + **H-Breadth** across 8 horizontals | `src/lib/framework/capacities.ts`, `session/universe/breadth.ts` |
| Life domains | **9 life domains** (work/family/health/money/creativity/spirituality/relationships/social/inner_growth), scored in `life_domain_scores`, labelled + stressed flag | `session/universe/lifeDomains.ts`, `userMatrix.ts` |
| 93 Mirror question banks | **93 checkpoint mirrors** with validation, normalisation, dimension scoring, calibration aggregation | `src/data/mirrors/registry.ts`, `pre-journey/mirrors.ts`, `mirrors/mirrorCalibration.ts` |
| Mirror feedback loop | calibration → practice bias / domain stress / dimension signals / tags → composer personalization + server prompt | `mirrors/mirrorBridge.ts`, `compose/selection.ts` |
| Chitta Vritti | **5 vrittis defined** (pramana, viparyaya, vikalpa, nidra, smriti) read from `user_consciousness_profile.chitta_vritti` | `mirror/psyche.ts:51` |
| Chakra / Kosha / Gunas / Pranas / Samskaras | present in the 15-dimension Consciousness Map (some honestly marked `not_yet`), Chakra engine in shared | `framework/consciousnessMap.ts`, `supabase/functions/_shared/chakraEngine.ts` |
| 4 Yoga paths | karma/bhakti/jnana/raja with affinity 0–1, domain mapping and **L0–L6 level names** | `session/universe/yogaPaths.ts`, `userMatrix.paths` |
| Practice ladder | 5 core + 4 path + 9 specialty practices, each with 5–7 named levels (`observation` L1–L7 etc.) | `src/types/practices.ts` (ALL_PRACTICES) |
| Twin (digital twin) | beliefs/emotions/body/mind/witness/relations/attention concepts with confidence, evidence floor | `intelligence/twin.ts`, `twinStore.ts` (`user_state_snapshot`) |
| Evidence + confidence | every Twin input has confidence / strength; human model null under evidence floor; developmentProfile has confidence | `intelligence/developmentProfile.ts` |
| Personal knowledge graph | `user_knowledge_nodes` / `user_knowledge_edges` with provenance + confidence + typed edges; static 100-dimension coupling graph | `knowledgeGraph/personalGraph.ts`, `human/knowledgeGraph.ts` |
| Adaptive mirror engine | adaptive calibration + insight builder over history | `mirrors/adaptiveEngine.ts`, `insightBuilder.ts` |
| Behavioural loops | loop library, 7 core loops, loop awareness/severity on profile, loop family mapping | `mirror/loops.ts`, `consciousness/shared/masterSelector.ts` |
| Outcome loop | `session_outcomes`, `outcomeLedger` per-practice effectiveness, completion → Twin/V-level/H-breadth | `intelligence/outcomeLedger.ts`, `unifiedSessionCompletion.ts` |
| Whole-reader matrix | one load with V, H, dims, witness, loops, paths, practices ladder, life domains, mirror, 100 dims | `src/lib/user/userMatrix.ts` |
| Session composer with reader data | V/H/dimensions/loops/paths/life-domains/practice-levels/witness/100-dim feed the deterministic composer + server prompt | `session/compose/*`, `session-shell/api.ts` |

---

## 2. Gaps vs the vision (what is missing)

### Data model / tables
These proposed tables do **not** exist in migrations:

`mirror_definitions` · `mirror_observations` · `mirror_assessments` · `human_profiles` ·
`human_states` · `behavioural_loops` · `belief_maps` · `intelligence_scores` ·
`knowledge_nodes` / `knowledge_edges` (we have the *user_* prefixed version, not the
global node catalogue in these names) · `growth_trajectories` · `evidence_records`

Existing equivalents to build on: `user_state_snapshot` (Twin), `mirror_readings`,
`consciousness_signals`, `session_outcomes`, `life_events`, `user_practice_levels`,
`life_domain_scores`, `daily_dimension_summary`, `user_knowledge_nodes/edges`.

### Frameworks
| Vision | Status | Gap |
|---|---|---|
| 12 Master Dimensions | **Not present** — repo has 9 groups over 100 dims | Need a mapping layer (12 master → 100 dims) without renumbering |
| 118 Adaptive Mirrors | Repo has **93 assessment mirrors**, different taxonomy | New taxonomy + docs; needs definitions, 7 layers, validation contract |
| 7 Layers per mirror (State/Pattern/Trigger/Belief/Capacity/Trajectory/Integration) | Partial: Twin has state/pattern/belief; human model has capacity + trajectory; triggers/integration not first-class | Need a uniform `MirrorLayerRecord` |
| Karma Yoga engine (action–intention–consequence loops) | Partial: loops + karma balance exist; no explicit action–consequence record | Build `behavioural_loops` + karma mapping |
| Chitta Vritti engine (5 vrittis tracked over time) | Partial: static classification in profile | Need per-vritti observation history + intensity/recovery |
| Ashtanga 8 limbs (yama/niyama/…/samadhi) | Appears only in content/program text | No tracker/state |
| Panch Kosha engine | Only in map (status `not_yet` for live data) | Need observation model |
| Three Gunas engine | Content/programs exist; no live state | Need state + transition tracking |
| Chakra intelligence engine | Chakra map + blocked-chakra detector exist; no longitudinal per-chakra history | Extend |
| Witness ladder (observation → witnessing → sakshi → turiya) | Fields witness_stability/depth/gap exist; no ladder names | Add ladder + levels |
| Cross-system relationship engine (explainable inference) | `human/knowledgeGraph.ts` static edges + personal graph | Need evidence-gated inference, correlation ≠ causation guard |
| Universal `HumanIntelligenceRecord` contract | Does not exist | Build as one shared type + table |
| 10 Master Intelligence Engines architecture | Partially: consciousness/decision/session engines exist | Consolidate into documented engine map |
| "The Human Mirror" tab (6-level experience) | No dedicated screen; pieces scattered | Build UI later |

---

## 3. What lies deeper still (beyond the vision doc)

- **V-Level micro transitions**: not just a band — growth velocity, regression
  detection, stage readiness, stabilisation time.
- **Witness ladder** with named levels and a gap metric (already have 3 numbers).
- **Chitta bhoomi (5 states of mind)**: restless (kshipta), dull (mudha),
  distracted (vikshipta), one-pointed (ekagra), still (nirodha) — the repo's
  `determineChittaVritti` already emits similar states.
- **Samskara / vasana**: stored imprints → tendencies → triggers. Currently
  only loops exist; no inclination layer.
- **Five Pranas (vayus)** and **nadi balance** — in map only.
- **Bandha / mudra / pratyahara** competency states.
- **Shadow / parts (IFS-inspired)** — collect data, not in schema.
- **Archetype dynamics** (Jungian) — in map.
- **Identity fluidity** and values hierarchy.
- **Cognitive biases** operating on decisions (not just outcomes).
- **Karma ledger beyond points**: intention → action → consequence → pattern →
  correction; not a reward system.

---

## 4. Recommended build order (Level 1 first)

**Level 1 — Human Mapping (do first, everything else depends on it)**
1. `mirror_definitions` + `evidence_records` + the universal
   `HumanIntelligenceRecord` contract (`src/lib/human/record.ts`).
2. 12-master-dimension mapping over the existing 100 dims (layered, no rename).
3. 118 mirror taxonomy file: `src/data/human/mirrorDefinitions.ts`
   (`id, group, construct, layerHints, evidenceTypes, scale`), documented as a
   ConsciousOS taxonomy — not a validated clinical instrument.
4. 7-layer per-mirror record: `state`, `pattern`, `trigger`, `belief`,
   `capacity`, `trajectory`, `integration` (each nullable, confidence-tagged).
5. `mirror_observations` write path from: journal ingest, session completion,
   check-ins, games, assessments, voice, health (existing ingests already
   produce Twin folds — route them through the record).

**Level 2 — Human Intelligence**
6. V-Level engine upgrade: 11-band mapping alongside V-21, micro transition,
   regression detection, growth velocity.
7. H-Level: current 12 capacities + mapping to the vision's 12 names.
8. Karma & Loop engine as action–consequence records + confirmations.
9. Chitta Vritti tracker; Gunas / Kosha / Ashtanga trackers (optional
   self-report layer, clearly non-clinical).
10. Knowledge graph: evidence-gated edges (correlation ≠ causation), cross-
    system inference explanations.

**Level 3 — Human Evolution**
11. Adaptive recommendation engine (mirror → insight → session → outcome →
    updated mirror) — already half there via composer.
12. Growth trajectories, predictions with uncertainty, evolution reports.
13. The Human Mirror tab (Discover / Observe / Decode / Understand / Transform
    / Integrate) — progressive disclosure: 3 priority mirrors daily, 12
    dimensions weekly, 118 on demand.

---

## 5. Guardrails (keep these in every layer)

- Unknown stays unknown: null under the evidence floor.
- Every observation carries source, confidence, timestamp, validity window.
- Mirror scores are a ConsciousOS taxonomy, never "validated science".
- Wording stays lens-not-verdict: "levels are developmental estimates, not a
  clinical measure" (`HUMAN_MODEL_NOTE`).
- Sensitive data (health, journal, relationships) → granular consent, export,
  delete, strict access boundaries.
- The system understands the human; it does not define the human.
