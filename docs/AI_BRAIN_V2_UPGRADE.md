# ConsciousOS AI Brain — Full Upgrade Plan (v2: Human Intelligence Runtime)

Date: 2026-12-31
Scope: the whole "AI brain" — the deterministic engines, the evidence layer, the
session decision/composition path, and the server prompt brain.

---

## 1. What the AI brain is today (audited)

The current brain is a **strong deterministic core with several strong-but-
disconnected engines**:

| Layer | Module(s) | What it does today |
|---|---|---|
| Signal ingestion | `intelligence/ingest.ts`, `journalIngest`, `voiceIngest`, `healthIngest`, `assessmentIngest` | Raw text/voice/health/assessment → Twin evidence records |
| Twin | `intelligence/twin.ts`, `twinStore.ts` | Concepts (beliefs, emotions, body, mind, witness, relations, attention) with confidence; stored in `user_state_snapshot` |
| Evidence floor / levels | `human/levelEngine.ts`, `signals.ts` (`MIN_EVIDENCE`) | 100 dims → 0–10 level only when evidence ≥ floor; state = recent 30d mean; evolution = trend |
| Human model | `human/dimensions.ts`, `humanModel.ts` | 100 dims in 9 groups, per-dim level names, evidence types |
| V/H frameworks | `framework/vLevel21.ts`, `capacities.ts`, `consciousnessMap.ts` | V-21 (21 stages, 7 bands), H-12 caps + H-Breadth, 15-dim map (chakra/kosha/gunas marked `not_yet`) |
| Mirrors | `data/mirrors/*` (93 banks), `mirrors/mirrorBridge.ts`, `mirrorCalibration.ts` | Assessment → calibration: practice bias, domain stress, dimension signals, tags |
| Brain hint | `intelligence/brainContext.ts`, `decision.ts` | Twin → `BrainHint` (action, weakest, coverage, contradictions, practice readiness, development band) |
| Session decision | `session-shell/sessionEngine.ts` | brain + rotation + yoga path → mode, steps, arc, framework |
| Session composer | `session/compose/*` | deterministic draft: arcs, engines, widget selection, validator, preflight, shape lock |
| Prescription / need | `needEngine/*`, `prescription/*` | need detection, dose, suitability, chakra, 30-day plan |
| Patterns / loops | `mirror/loops.ts`, `intelligence/patternGraph.ts`, `discovery.ts`, `lifePatterns.ts`, `causal.ts` | loop library, pattern chains, association discovery, trigger/avoidance detection, causal experiment estimation |
| Prediction / meta | `prediction.ts`, `meta.ts` | forecast scoring, reliability, contradictions |
| Knowledge graph | `knowledgeGraph/personalGraph.ts` (`user_knowledge_nodes` / `edges`), `human/knowledgeGraph.ts` | personal graph with provenance/confidence + static 100-dim couplings |
| Consciousness agents | `consciousness/agents/*` (60+ agents), `orchestrator/ConsciousnessOrchestrator.ts` (70KB) | state/stage/edge-case detection, agent routing, insight, 3 voices, master selection |
| Server brain | `_shared/adaptive-engine.ts`, `masterSelector.ts`, `user-context.ts`, `long-term-memory.ts`, `compose-session-v3` | `ADAPTIVE DIRECTIVE`, master routing, long-term memory block, AI copy rewrite |
| Reader snapshot | `user/userMatrix.ts` | One load of V/H/dims/witness/loops/paths/practices/life domains/100 dims → composer |

**Supporting guarantees already in place:** evidence floor (null below threshold),
confidence on readings, provenance on graph nodes, safety preflight overriding
everything, deterministic seeded composer, memory write→recall→callback loop.

---

## 2. Why it is not "tracking every thing a human has" yet

1. **No universal observation contract.** Each ingest writes its own shape; there
   is no single `Observation` row with `{mirrorId, layer, source, confidence,
   validUntil, userVerified}`.
2. **Mirror taxonomy is an assessment catalog (93), not the 118-mirror × 7-layer
   map.** No per-mirror definitions table, no layer records.
3. **Frameworks are partially live.** Chitta Vritti is a single profile field;
   gunas/kosha/chakra/panch-kosha/ashtanga have content and static maps but no
   longitudinal tracker.
4. **Intelligence engines are islands.** `prediction`, `causal`, `discovery`,
   `patternGraph`, `lifePatterns`, `latentVars` exist with tests but are not
   wired into one salience loop that decides "what to track/ask/do next".
5. **No salience/priority engine.** No single ranking that answers: *given 118
   mirrors × 7 layers, which 3 matter now?* (A "priority mirrors" computation.)
6. **State snapshots are ad-hoc.** `human_states`, `growth_trajectories`,
   `intelligence_scores`, `behavioural_loops`, `belief_maps`, `evidence_records`
   don't exist as first-class tables; data lives scattered.
7. **Karma / action-consequence records** only exist as loop lists + points; no
   signed `intention → action → consequence` ledger.
8. **No user-facing "Human Mirror" tab** combining Discover → Integrate.

---

## 3. Brain v2 — the 10 engines

```
  ALL SOURCES (onboarding, check-ins, journal, guide, sessions, games,
               behaviour, wearables, life events, self-assessments)
                          │
                ┌─────────▼─────────┐
       E1       │ Observation Bus    │  one universal record, every source
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E2       │ Evidence Engine    │  source, confidence, validity, user-verified,
                └─────────┬─────────┘  recency decay, conflict resolution
                ┌─────────▼─────────┐
       E3       │ Human State Engine │  118 mirrors × 7 layers (state/pattern/trigger/
                │  (Mirror Engine)  │  belief/capacity/trajectory/integration)
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E4       │ Development Engine │  V-Level micro + H-Level + witness ladder
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E5       │ Pattern & Karma    │  loops, action→consequence ledgers,
                │ Engine             │  causal experiments, trigger maps
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E6       │ Knowledge Graph    │  nodes × edges with provenance + evidence gate
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E7       │ Prediction Engine  │  forecasts + Brier calibration + uncertainty
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E8       │ Salience Engine    │  top-3 priority mirrors now + why
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E9       │ Prescription +     │  practice/session dose + composer (exists)
                │ Session Composer   │
                └─────────┬─────────┘
                ┌─────────▼─────────┐
       E10      │ Outcome & Integration Engine │  did real life change?
                └─────────┬─────────┘
                          └────► updates E2–E8, closes the loop
```

Every engine reads/writes the same two records: `Observation` and
`MirrorState` (7 layers). That is the upgrade's backbone.

---

## 4. The two new core contracts

### 4.1 Observation (universal, replaces ad-hoc ingest shapes)

```ts
export interface Observation {
  id: string;
  userId: string;
  mirrorId: string | null;      // 118-mirror id (when mapped)
  dimensionKey: string | null;  // 100-dim key (when mapped)
  layer: "state" | "pattern" | "trigger" | "belief" | "capacity" | "trajectory" | "integration";
  value: number | null;         // 0..1 normalized
  qualitative: string | null;
  source: "onboarding" | "checkin" | "journal" | "guide" | "session" | "game" | "behaviour" | "wearable" | "life_event" | "assessment";
  sourceId: string | null;
  confidence: number;           // 0..1
  method: string;               // e.g. "keyword-extract", "self-report", "hrv-sensor"
  observedAt: string;
  validUntil: string | null;
  userVerified: boolean;        // user confirmed this reading
}
```

Stored in `evidence_records`; the Twin's `evidence[]` becomes a view over it.
This is the single write path — every existing ingest adapter emits Observations.

### 4.2 MirrorState (118 × 7)

```ts
export interface MirrorState {
  mirrorId: string;                 // e.g. "emotion.regulation"
  state: { value: number | null; confidence: number; observedAt: string | null };
  pattern: { text: string | null; occurrences: number; confidence: number };
  trigger: { contexts: string[]; confidence: number };
  belief: { ids: string[]; confidence: number };
  capacity: { level: number | null; trend: "up" | "down" | "flat" };
  trajectory: { delta30d: number | null; points: number };
  integration: { value: number | null; evidence: string[] };
}
```

Unknown stays `null` with low confidence — never invented.

---

## 5. Algorithms (what each engine computes)

**E2 Evidence Engine**
- confidence = `f(volume, source reliability, recency, independence, userVerified)`
- recency decay: `w = exp(-ageDays / halfLife)` (halfLife per source, e.g. self-report 21d, wearable 3d)
- conflict: two observations of the same mirror within validity window → keep
  both, surface contradiction (`readoutContradictions` already exists in `meta.ts`)
- level gate: same `MIN_EVIDENCE` floor (`human/levelEngine.ts`) — below floor → `null`

**E3 Mirror Engine**
- each mirror's 7 layers computed by a small reducer over its Observations
- `state` = recency-weighted mean; `capacity` = evidence-gated level; `trajectory` = slope over 30d; `trigger` = contexts co-occurring with low state; `pattern` = repeated sequence (existing `detectTriggers`/`detectAvoidance`); `belief` = Twin belief links; `integration` = outcome evidence

**E4 Development Engine**
- V: 21-stage (existing) + **11-band mapping** + micro-level; growth velocity = delta/30d; regression when slope < threshold for N observations; stage readiness = current band + stabilisation
- H: H-12 capacities (existing) + H-Breadth
- **Witness ladder**: observation → witnessing → sakshi → turiya from `witness_stability/depth/gap`
- **Chitta bhoomi** (kshipta/mudha/vikshipta/ekagra/nirodha) from vritti observations
- **Gunas / Kosha / Chakra / Ashtanga**: self-report trackers, explicitly framed
  as lenses — never clinical claims

**E5 Pattern & Karma Engine**
- Loop record: `situation → thought → emotion → reaction → action → consequence → reinforcement`
- Karma ledger: `intention → action → consequence → awareness → correction`
  with `userVerified` confirmation; no reward/punishment semantics
- causal experiment effect = existing `causal.ts` (`estimateEffect`, MIN_PHASE_SAMPLES, `isActionable(≥0.15)`)
- pattern discovery = existing `discovery.ts` (holdout split, `isPresentable`)

**E6 Knowledge Graph**
- edges only with evidence (`confidence ≥ threshold`, ≥2 independent sources
  for a cross-domain edge); correlation never rendered as causation
- typed edges: `feeds`, `supports`, `modulates`, `pairs`, `triggers`, `relieves`

**E7 Prediction Engine**
- forecasts from trend + covariates; scored with existing `scoreForecast` /
  `forecastReliability` (coverage-target honesty in `intervalsAreHonest`)
- `meta.ts` reliability gates: an engine below trust floor is not surfaced

**E8 Salience Engine (new)**
- score every mirror: `salience = w1·severity + w2·declining_trend + w3·low_confidence_gap + w4·loop_activity + w5·stressed_life_domain + w6·recency + w7·readiness`
- output: top 3 priority mirrors + one-line reason each; feeds
  `needEngine` + composer personalization + "My Next Step"

**E9 Session Composer (exists)**
- gets the reader snapshot (already wired) + top-3 salience → arc/engines/widgets
- userData already carries V/H/dims/loops/paths/practice-levels/life-domains/witness/100-dim

**E10 Outcome & Integration**
- every completion writes: outcome record, mirror updates (E2→E3), loop
  confirmation (E5), graph evidence (E6), forecast actuals (E7)
- integration = did the mirror move in real-life evidence, not just in-app
  completion (completion ≠ change)

---

## 6. Data model changes (Supabase)

Add (or extend existing) tables:

| Table | Purpose | Notes |
|---|---|---|
| `evidence_records` | universal Observation store | already referenced by Twin evidence; make it authoritative |
| `mirror_definitions` | 118 mirrors taxonomy | id, group, construct, layers, evidence types, scale |
| `mirror_states` | 118 × 7 layer state per user | weekly snapshot + computed on demand |
| `human_states` | time-indexed full state snapshots | V, H, top-3 salience, state vector |
| `behavioural_loops` | confirmed loops with severity/awareness | links to practice + outcome |
| `karma_actions` | intention→action→consequence→correction ledger | user-verified |
| `intelligence_scores` | V/H/witness/guna/kosha/chakra longitudinal | one row per capability per day |
| `growth_trajectories` | long-term deltas & milestones | derived |
| `life_events` | exists — wire into E5/E6 | major context changes |
| `user_knowledge_nodes` / `edges` | exists — add evidence ids + validity | extend |
| `recommendations` | salience-driven next steps with why | link to outcome |

Keep `user_state_snapshot` (Twin), `session_outcomes`, `mirror_readings`,
`consciousness_signals`, `user_practice_levels` as-is.

---

## 7. Phased delivery (files to touch)

### P0 — Contract + Evidence (do first, 1–2 PRs)
1. New `src/lib/intelligence/observation.ts` — `Observation` type + writer over `evidence_records` (supabase table + migration).
2. Adapt each ingest (`journalIngest`, `voiceIngest`, `healthIngest`, `assessmentIngest`, session completion) to emit Observations; Twin evidence reads from the same store.
3. Tests for confidence/decay/conflict.

### P1 — 118 Mirror taxonomy + 7 layers
4. `src/data/human/mirrorDefinitions.ts` — 118 definitions across 12 master
   dimensions (with disclaimer: ConsciousOS taxonomy, not validated clinical scale).
5. `src/lib/human/mirrorEngine.ts` — reducer Observations → `MirrorState`
   (uses existing `signals.ts`, `levelEngine.ts`, `patternGraph.ts`, `lifePatterns.ts`).
6. `12 master dimensions` mapping over the existing 100 dims
   (`src/lib/human/masterDimensions.ts`) — additive, no renames.
7. Extend `userMatrix.ts` to expose `mirrorStates` + `topMirrors`.

### P2 — Salience + Development upgrades
8. `src/lib/intelligence/salience.ts` — top-3 priority mirrors + reasons; feed
   `needEngine` and `brainHint`.
9. V-Level: add 11-band view + growth velocity + regression detection
   (extend `framework/vLevel21.ts` + `intelligence/recordVLevel.ts`).
10. Witness ladder; Chitta Vritti tracker; Guna/Kosha/Chakra trackers as
    self-report observations (explicit lens framing).

### P3 — Karma/Pattern, Graph, Prediction, UI
11. `behavioural_loops` + `karma_actions` writes on completion; loop confirmation prompt.
12. Knowledge graph engine: evidence-gated edges, provenance-backed explanations.
13. Forecast calibration wired (existing `prediction.ts`/`meta.ts`).
14. "The Human Mirror" tab: current state, 3 priority mirrors, human map weekly,
    118 on demand, evolution report monthly.

### P4 — Composer integration
15. `decideSession` reads top mirror + salience; `selection.ts` weights from
    mirror state (extending existing `personalization`/`userData`); server
    `compose-session-v3` signals include `mirrorStates` summary + `topMirrors`.

---

## 8. Guardrails (must hold at every layer)

- **Unknown stays unknown** — `null` below evidence floor, confidence shown.
- **Correlation ≠ causation** — graph edges require evidence + confirmation.
- **Every observation** carries source, method, confidence, timestamp, validity.
- **Taxonomy disclaimer** on 118 mirrors, 12 dims, V/H — "ConsciousOS model, not
  a validated clinical instrument".
- **Safety overrides** — crisis/hold preflight always wins over personalization.
- **Consent & privacy** — granular consent for health/journal/relationships,
  export/delete, encryption, strict access.
- **No degree/rank of a human** — "understand the human, do not define the human".

---

## 9. Start here (the first concrete step)

Build **P0** + first half of **P1**:
`Observation` contract + `evidence_records` table + `mirrorDefinitions.ts`
(118 taxonomy) + `mirrorEngine.ts` reducer → then expose `topMirrors` in
`userMatrix.ts`. Everything else (salience, prediction, karma, UI) layers on
top of that single write path.
