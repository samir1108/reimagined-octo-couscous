# ConsciousOS — Master Blueprint (consolidated, buildable)

Date: 2026-12-31
Status: architecture reference for the AI brain + Human Matrix upgrade.
Builds on `docs/AI_BRAIN_V2_UPGRADE.md`, `docs/CONSCIOUSOS_VISION_GAP_MAP.md`,
`docs/AUDIT-AI-BRAIN-ENGINES.md`.

---

## 1. Corrected master architecture

The 5-system model (Mirror OS · Intelligence OS · Data OS · Experience OS ·
Governance OS) is sound but is missing the layer everything writes through.
Add an **Evidence OS** and one **Ontology** root:

```
                         ONTOLOGY (versioned)
                   30 Universes → Systems → Dimensions
                                  │
        ┌──────────────┬──────────┼──────────┬──────────────┐
        │              │          │          │              │
   EVIDENCE OS     MIRROR OS   INTELLIGENCE  DATA OS    EXPERIENCE OS
   observations   118×7 lenses    ENGINES     Personal     sessions
   confidence     (lazy)        registry     Twin         programs
   consent                       (cadence)   analytics    guide/games
   provenance                                                │
        └──────────────┴──────────┴──────────┴──────────────┘
                                  │
                            GOVERNANCE OS
              safety · consent · privacy · bias · explanation
                       correction · audit · calibration
```

**Rule:** Matrix = what exists. Evidence = what we observed. Engines =
interpretation. Twin = the evolving model. Experience = what we give. Never
mix these in one table.

---

## 2. Canonical contracts (build these first)

### 2.1 Observation — the single write path

```ts
export type EvidenceKind = "measured" | "reported" | "inferred";

export interface Observation {
  id: string;
  userId: string;
  universeId: string;        // e.g. "mind"
  systemId: string | null;   // e.g. "chitta"
  mirrorId: string | null;   // e.g. "mind.chitta.vritti"
  dimensionKey: string | null; // key in the 100-dim model
  layer: "identity" | "state" | "pattern" | "mechanism"
       | "development" | "integration" | "transformation";
  kind: EvidenceKind;
  value: number | null;       // 0..1 when numeric
  qualitative: string | null;
  source: "onboarding" | "checkin" | "journal" | "guide" | "session"
        | "game" | "behaviour" | "wearable" | "life_event" | "assessment";
  sourceId: string | null;
  method: string;             // keyword-extract | self-report | hrv-sensor ...
  confidence: number;         // 0..1
  context: string | null;     // situation / where it happened
  observedAt: string;
  validUntil: string | null;
  prevValue: number | null;
  delta: number | null;
  userVerified: boolean;
  consentScope: string;       // e.g. "health", "journal", "relationships"
}
```

Confidence = `f(volume, source reliability, recency decay, independence,
userVerified)`. Recency decay `w = exp(-ageDays / halfLife)`.

### 2.2 IntelligenceResult — every engine answers the same shape

```ts
export interface IntelligenceResult {
  userId: string;
  engineId: string;
  engineVersion: string;
  observations: Observation[];
  detectedPatterns: Array<{
    id: string;
    label: string;
    confidence: number;
    evidenceIds: string[];
    horizonDays: number;
  }>;
  hypotheses: Array<{
    id: string;
    statement: string;
    confidence: number;
    evidenceIds: string[];
    caveat: string | null;      // "correlational — not causal"
  }>;
  uncertainty: string[];        // what this engine does NOT know
  recommendations: Array<{
    id: string;
    kind: "session" | "practice" | "explore" | "ask" | "wait";
    why: string;
    confidence: number;
  }>;
  confidence: number;
  generatedAt: string;
}
```

### 2.3 EngineSpec — registry contract

```ts
export interface EngineSpec {
  id: string;
  family: "ingestion" | "interpretation" | "mirror" | "pattern" | "karma"
        | "consciousness" | "causal" | "prediction" | "salience"
        | "recommendation" | "governance";
  inputs: string[];
  outputs: string[];
  cadence: "realtime" | "minutes" | "daily" | "weekly" | "monthly"
         | "quarterly" | "yearly" | "on_demand";
  cost: "cheap" | "llm" | "heavy";
  safetyClass: "none" | "sensitive" | "crisis";
  requiresConsent: string[];
  idempotent: boolean;
}
```

Every engine registers here. A scheduler runs them by cadence. Nothing
"secretly" recomputes on every render.

---

## 3. Engine registry v1

| Engine | Family | Cadence | Input | Output |
|---|---|---|---|---|
| safety-gate | governance | realtime | text, session | safety verdict |
| interaction-signal | ingestion | realtime | session step events | observations |
| mirror-engine | mirror | daily / on-demand | observations | 118×7 mirror states (lazy) |
| evidence-engine | governance | daily | observations | confidence, conflicts |
| pattern-engine | pattern | weekly | twin evidence | loops, patterns |
| karma-engine | karma | weekly | actions + outcomes | karma ledger rows |
| consciousness-engine | consciousness | weekly | profile | V, H, witness, bhumi |
| causal-engine | causal | monthly | experiments | effect estimates (N-of-1) |
| prediction-engine | prediction | monthly | trends | forecasts + calibration |
| salience-engine | salience | daily | mirror states, loops, life | top-3 priority mirrors |
| recommendation-engine | recommendation | daily | salience + readiness | next-best actions |
| composer | recommendation | on_demand | twin snapshot | session plan |
| outcome-engine | recommendation | on session close | plan + completion | outcome + mirror updates |
| calibration-engine | governance | monthly | predictions vs actual | Brier / reliability |
| synthesis-engine | interpretation | daily | journal, sessions | daily synthesis (memory) |

**Cadence rule:** realtime only safety + interaction signals. Everything else is
batch/scheduled. Lazy-compute mirrors on demand; never 118×7 per page load.

---

## 4. What I would add (not in the vision doc)

1. **Evidence OS as a real layer** — single write path, provenance, consent
   scope, validity windows, conflicts. Without it, 118 mirrors = 118 opinions.
2. **Lazy 826 lenses** — compute the 7 layers of a mirror only when queried or
   when salience needs it. Store raw observations; materialize states on demand.
3. **Salience Engine** — you have no ranking today. `top-3 priority mirrors`
   with a reason is the difference between a dashboard and an intelligence.
4. **N-of-1 causal experiments** — `causal.ts` exists. Use it: propose a weekly
   experiment, measure phases, only claim cause when `isActionable(≥0.15)`.
   Everything else stays "correlational".
5. **Calibration of predictions** — log forecasts, score with Brier
   (`prediction.ts`), hide low-trust engines (`meta.ts`).
6. **Correction & disagreement ledger** — user can say "not true" / "that's me".
   Store the correction; never overwrite the observation — keep both. Contradictions
   are data, not errors.
7. **Consent-scoped storage** — every Observation carries `consentScope`; health,
   journal, relationships are separate scopes with export/delete.
8. **Anti-Goodhart metrics** — success = life integration & outcomes, not app
   time or sessions opened. (`outcomeLedger`, `life_domain_scores`.)
9. **Ontology versioning** — reuse `intelligence/ontology.ts` authority map;
   add `ontologyVersion` to observations so old data is still interpretable.
10. **Engine-cost budget** — engines declare cost; scheduler budgets LLM calls;
    deterministic engines run first, LLM only for copy/synthesis.
11. **Safety as a Governance Engine, not a filter** — crisis/safety verdict
    overrides every recommendation and every personalization weight.
12. **Explainability verbatim** — every recommendation has a `why` with the
    specific evidence ids (not just a reason string).

---

## 5. Still unlisted in the vision (add to the 30 universes)

These are common human-life areas a complete map should not miss:

- Trauma & nervous-system safety (window of tolerance)
- Attachment & relationship patterns (partially exists)
- Sexuality, intimacy, body image
- Substance use, addiction, compulsive behaviour
- Grief, loss, bereavement
- Caregiving roles, parenthood
- Work identity, burnout, meaning at work
- Money behaviour, financial anxiety, scarcity conditioning
- Time & attention economy (screen time, doomscrolling)
- Physical environment, light, noise, nature exposure
- Chronic pain, illness, disability
- Cultural, religious, caste, gender identity
- Digital identity & social-media self
- Play, recreation, rest, boredom tolerance
- Agency, locus of control, learned helplessness
- Identity transitions (roles changing, migration, divorce)
- Death anxiety, end-of-life wishes
- Community, belonging, loneliness
- Language, inner dialogue (narrative identity)
- Sensory processing, interoception, proprioception

Map them into the 30 universes rather than creating #31–#50.

---

## 6. First deliverables (in order)

### D1 — Contracts & registry (1 PR)
- `src/lib/human/schema.ts` — Universe/System/Dimension ids + ontologyVersion.
- `src/lib/intelligence/observation.ts` — Observation type + normaliser.
- `src/lib/intelligence/registry.ts` — EngineSpec list + scheduler cadence map.
- `src/lib/intelligence/result.ts` — IntelligenceResult type.
- Migration: `evidence_records` table with the exact fields above.

### D2 — Evidence write path
- Route the five ingest adapters + session completion through Observation.
- Twin `evidence[]` becomes a read view over `evidence_records`.
- Conflicts and confidence surfaced (reuse `meta.ts` readoutContradictions).

### D3 — Mirror OS
- `src/data/human/universeMatrix.ts` — 30 universes, 12 master dimensions,
  mapping to existing 100 dims and 93 mirrors (no renumbering).
- `src/data/human/mirrorDefinitions.ts` — 118 mirror definitions × 7 layers.
- `src/lib/human/mirrorEngine.ts` — lazy reducer Observations → MirrorState.

### D4 — Salience + registry
- `src/lib/intelligence/salience.ts` — top-3 priority mirrors + why.
- `userMatrix.ts` exposes `topMirrors` + `mirrorStates` summary.
- Composer `userData` carries `topMirrors` (selection weights).

### D5 — Experience + Governance
- Composer mid-session adaptation point, resumability, single composer authority.
- Outcome engine writes mirror updates + loop confirmations + graph evidence.
- Calibration + consent scopes + correction ledger.

---

## 7. Non-negotiables

- Unknown stays unknown — null below evidence floor, confidence shown.
- Correlation ≠ causation; causal claims only from experiments.
- Contradictions are preserved and explorable, not averaged away.
- Safety verdict always wins; personalization is additive and bounded.
- No human reduced to one score, label, rank or diagnosis.
- The system understands the human; it does not define the human.

---

## 8. 26-Phase Implementation Plan

Numbering: P0–P25 across six tracks. Each phase is independently shippable,
has acceptance criteria, and leaves the test suite green. No phase may weaken
the non-negotiables above.

### Track A — Foundation (contracts + evidence)

| Phase | Goal | Files (new / edited) | Done when |
|---|---|---|---|
| **P0** | Versioned ontology root | `src/lib/human/schema.ts` (universe/system/dimension ids, `ONTOLOGY_VERSION`, 30 universes) | All 30 universes exported, typed, tested |
| **P1** | Observation contract | `src/lib/intelligence/observation.ts` (Observation type, `normaliseObservation`, confidence + recency decay, conflict detection) | Unit tests: decay, conflict, null below floor |
| **P2** | Evidence store | migration `evidence_records` (all Observation fields, RLS by user, indexes on user/mirror/time) + generated DB type | Migration applies; RLS test passes |
| **P3** | All ingest → Observation | `journalIngest`, `voiceIngest`, `healthIngest`, `assessmentIngest`, `brainContext.ingestEnergyReport`, session completion | Every adapter writes `evidence_records`; Twin `evidence[]` is a read view |
| **P4** | Evidence engine | `src/lib/intelligence/evidenceEngine.ts` (confidence, conflicts, validity, reuses `meta.ts`) | Conflicts surfaced; no silent overwrite |

### Track B — Mirror OS

| Phase | Goal | Files | Done when |
|---|---|---|---|
| **P5** | 30-universe matrix | `src/data/human/universeMatrix.ts` (30 universes → systems → dimensions; mapping to existing 100 dims, 12 master dims, 93 mirrors, no renumbering) | Mapping test: every 100 dim appears once; every 93 mirror mapped |
| **P6** | 118 mirror definitions | `src/data/human/mirrorDefinitions.ts` (118 × 7-layer definitions, disclaimer, evidence types) + validation script | 118 ids unique, 7 layers each, taxonomy note present |
| **P7** | Mirror engine (lazy) | `src/lib/human/mirrorEngine.ts`, migration `mirror_states`, on-demand reducer | Reducer test: observations → MirrorState, null when evidence low |
| **P8** | Matrix integration | `src/lib/user/userMatrix.ts` exposes `universeStates`, `mirrorStates` summary, `topMirrors` slot | Matrix test: all 30 universes, no dropped signals |

### Track C — Intelligence engines

| Phase | Goal | Files | Done when |
|---|---|---|---|
| **P9** | Engine registry + scheduler | `src/lib/intelligence/registry.ts`, `result.ts`, cadence map | Every engine registered with cadence/cost/safety; scheduler test |
| **P10** | Salience engine | `src/lib/intelligence/salience.ts` (severity + trend + gap + loops + life stress + recency) | Top-3 mirrors with reason; deterministic test |
| **P11** | Pattern engine | Wire `patternGraph.ts`, `lifePatterns.ts`, `discovery.ts` into `detectPatterns` | Patterns carry evidence ids + caveat |
| **P12** | Karma ledger | migrations `behavioural_loops`, `karma_actions`; writer in completion; confirmation flow | Loop rows user-confirmed; no points semantics |
| **P13** | Consciousness engine v3 | V-21 + 11-band view, growth velocity, regression, witness ladder, chitta bhoomi | Tests for velocity, regression, ladder states |
| **P14** | Causal N-of-1 | `causal.ts` wired to weekly experiments | Effect only reported when `isActionable`; caveat otherwise |
| **P15** | Prediction + calibration | Wire `prediction.ts`, `meta.ts`; `intelligence_scores`, `growth_trajectories` migrations | Forecasts scored; low-trust engines hidden |
| **P16** | Knowledge Graph v2 (blogs + universal) | merge `blogKnowledge` (918 concepts / 356 articles / 650 loops) into universal graph (node/edge types, evidence category, provenance); `retrieveKnowledge()`; link user nodes to concept ids; cite in `whyForYou` | Every dim/loop has a linked concept or is marked uncovered; no edge without ≥2 sources; citations shown |

### Track D — Composer / Experience

| Phase | Goal | Files | Done when |
|---|---|---|---|
| **P17** | Single composer authority | remove orphan composers (`src/lib/composer` runtime, `programs/composer`); keep one pipeline; golden fixtures | Golden snapshot tests stable; no dead composer |
| **P18** | Composer consumes salience | `userData.topMirrors` → `selection.ts` weights + intensity cap; `decideSession` reads top mirror | Composer test: topMirror shifts widget choice |
| **P19** | Mid-session adaptation + resumability | adaptation point after step 2; cursor persisted in `sessions`; resume on re-open | Kill/reopen session resumes from exact step |
| **P20** | Outcome loop close | one completion flow writes outcome + mirror updates + loop confirmation + graph evidence; daily synthesis cron | Completion → mirror state changes; cron row appears |

### Track E — Governance

| Phase | Goal | Files | Done when |
|---|---|---|---|
| **P21** | Consent scopes + privacy | `consentScope` enforced on read/write; export + delete; RLS tests | No cross-scope read; delete removes evidence |
| **P22** | Correction ledger | user correction table + UI hooks; contradictions preserved | "Not true" keeps both observations, lowers confidence |
| **P23** | Calibration + explainability | reliability dashboard, bias audit, every recommendation has evidence ids | `why` shows evidence; low-reliability hidden |

### Track F — Product

| Phase | Goal | Files | Done when |
|---|---|---|---|
| **P24** | The Human Mirror tab | 6 experiences: Discover / Observe / Decode / Understand / Transform / Integrate; progressive disclosure (3 mirrors daily, 118 on demand) | Tab ships; no overload on first visit |
| **P25** | Anti-Goodhart metrics + QA | track life integration, outcome lift, not app time; final E2E suite | Dashboard shows outcome-based KPIs |

### Sequencing rules

1. **P0 → P4 are blocking.** No engine/mirror work before the Observation
   write path exists.
2. **P5 → P8** can run in parallel with P9 (registry) if contracts are frozen.
3. **P17 → P20** (composer) can start after P1/P8 but should merge only after
   P18 depends on topMirrors from P10.
4. **Governance P21–P23** is not "later": consent scope (P21) must land before
   any new sensitive data (health/relationships) is stored.
5. Every phase adds tests; `tsc -b --noEmit && eslint .` stays green.

### Per-phase definition of done (checklist)

- [ ] Types + tests (success, null/unknown, safety override)
- [ ] No new unmetered/unauthorized data writes
- [ ] Docs updated (`docs/` + evidence ids in code)
- [ ] Deterministic where deterministic (seeded)
- [ ] Does not break composer golden fixtures
- [ ] Guardrail check: unknown stays unknown · correlation ≠ causation · safety wins

---

## 9. Extended architecture map (23 Master OS → 6 build layers)

The 23-OS list is the *product* view. In code they collapse into the 6 layers
we already build against — keep the 23 names as namespaces/registries, never as
23 separate services.

| # | Master OS | Build layer | Repo today | Status |
|---|---|---|---|---|
| 1 | Universal Being OS | Ontology | `human/dimensions.ts` (100 dims), `framework/*`, `ontology.ts` | Partial |
| 2 | Mirror OS | Mirror | `data/mirrors` (93), `mirrors/*`, `userMatrix.ts` | Partial |
| 3 | Knowledge OS | Knowledge | `knowledge/blogGraph.ts` (918 concepts, 356 articles + 650 loops, live in composer), `knowledge/claims.ts`, `knowledge-graph/*` (31KB), `sacred-texts.ts` | Strong (blog graph live; merge into universal graph pending) |
| 4 | Intelligence OS | Engines | `intelligence/*` (25+ modules), `consciousness/*` | Partial |
| 5 | Karma OS | Engines | loops (`mirror/loops.ts`), `patternGraph.ts`, karma balance | Partial |
| 6 | Consciousness OS | Engines | `vLevel21.ts`, `vLevelCore.ts`, `capacities.ts`, `consciousness/*` | Strong |
| 7 | Temporal OS | Engines | `humanModel/trajectory.ts`, `human/timeline.ts`, `lifespan` | Partial |
| 8 | Causal OS | Engines | `intelligence/causal.ts`, `lifePatterns.ts`, `discovery.ts` | Partial (not wired) |
| 9 | Context OS | Engines | `energyModel.ts`, `contextBuilder`, life domains | Partial |
| 10 | Decision OS | Engines | `guide/decision`, `intention` (no independent model) | Missing |
| 11 | Agency OS | Governance | onboarding prefs, `avoidDomains`, user corrections (partial) | Partial |
| 12 | Potential OS | Data | `capacities.ts`, practice mastery, strengths (not surfaced) | Partial |
| 13 | Digital Twin OS | Data | `twin.ts`, `humanModel.ts`, `userMatrix.ts` | Strong |
| 14 | Data OS | Data | `userMatrix.ts`, analytics pages, `telemetry/*` | Partial |
| 15 | Experience OS | Experience | `session/compose/*`, `compose-session-v3`, guide, games | Strong |
| 16 | Intervention OS | Experience | `prescription/*`, `needEngine/*` | Partial |
| 17 | Learning OS | Data | `practice/curriculum.ts`, outcomeLedger | Partial |
| 18 | Relationship OS | Data | `relationshipDepth.ts`, `relationships` | Partial |
| 19 | Validation OS | Governance | `prediction.ts`, `meta.ts`, `causal.ts` (exists) | Partial |
| 20 | Orchestration OS | Engines | `ConsciousnessOrchestrator.ts` (70KB), `adaptive-engine.ts` | Partial |
| 21 | Governance OS | Governance | `preflight`, `safety/*`, `crisis.ts`, `consent` | Partial |
| 22 | Ecosystem OS | (future) | single-tenant only | Missing |
| 23 | Platform OS | (infra) | Supabase + Vite + CI (see §11) | Partial |

**Rule:** one layer, many registries. `Karma OS`, `Decision OS`, `Context OS` etc.
are namespaces inside engine registries — not new databases or tables per OS.

### Three lifecycles (define as enums, enforce by tests)

- **Data lifecycle:** Discover → Collect → Validate → Interpret → Connect →
  Store → Update → Use → Reassess → Archive/Delete
- **Development lifecycle:** Know → Observe → Understand → Develop → Integrate
  → Contribute
- **Intelligence lifecycle:** Input → Processing → Hypothesis → Evidence →
  Confidence → Decision → Outcome → Learning

---

## 9b. Knowledge Graph from blogs — what exists and what to add

The blog-powered knowledge graph is already real and wired into the composer;
it just is not merged with the universal graph yet.

**Builder:** `scripts/build-blog-knowledge.mjs` → `src/lib/knowledge/blogKnowledge.generated.ts`
(current snapshot: **918 concepts**, **356 articles**, 650 loops, ~269KB)
- sources: `KNOWLEDGE_ESSAYS`, `public/blog-posts.json`, `LOOPS`, concept-post families
- each concept carries `domain` (session domain), `loopIds`, `articles`, `keywords`, `weight`
- each article carries `slug`, `title`, `pillar`, `type`, `concepts`, optional `practiceLinks`
- `src/lib/knowledge/claims.ts` holds claim/evidence categories (traditional ≠ scientific)

**Runtime:** `src/lib/knowledge/blogGraph.ts`
- `knowledgeForText(text)` → matched domains / engines / families / tokens / note / `libraryUniverse`
- `articleBySlug`, `conceptById`, `relatedKnowledgeForArticle`, `withKnowledgeNote`, `knowledgeStats`
- `DOMAIN_ENGINES`, `DOMAIN_FAMILIES`, `DOMAIN_LIBRARY_UNIVERSE` map concept domains to
  composer engines/families/universe

**Wired in `session-shell/api.ts`:**
- `knowledgeForText(effectiveIntent)` (`api.ts:466`)
- tokens feed the decider intent (`:467`)
- `universe` retrieval gets domains + concept tokens + `libraryUniverse` (`:492`)
- `draftInput.knowledge` gives `engines / families / note` to composer selection (`:590`)
- server body carries `knowledge` so the LLM copy honours it

**Status (KG v2, first slice shipped):**
- `src/lib/knowledge/universalGraph.ts` — merged graph (concept/article/loop/domain/claim/practice
  nodes; `MENTIONS`, `BELONGS_TO_UNIVERSE`, `ADDRESSES_LOOP`, `HAS_PRACTICE` edges),
  provenance + `KNOWLEDGE_GRAPH_VERSION` (`kg.v2.0`) on every node.
- `retrieveKnowledge(query, { signals })` — one entry point returning concepts,
  related concepts (shared loops), citations, loops, domains, evidence categories.
- `knowledgeCoverage()` — domain + loop coverage for CI.
- `PersonalKnowledgeGraphService.addKnowledgeConcepts(retrieval)` — links user
  graph nodes to blog concept ids with source articles.
- Tests: `src/test/universalKnowledgeGraph.test.ts` (4) green + 8 blog tests green.

**What still needs adding (P16 extension — "Knowledge Graph v2"):**
1. **Merge the blog KB into the Universal Knowledge Graph** — node types:
   `concept | article | loop | practice | universe | mirror | doctrine | claim`.
   Edge types: `MENTIONS`, `TEACHES`, `HAS_PRACTICE`, `BELONGS_TO_UNIVERSE`,
   `ADDRESSES_MIRROR`, `DERIVED_FROM`, `CONTRADICTS`, `CITED_BY`.
2. **Evidence category on every claim/edge** — `scripture | philosophy | tradition |
   science | product` so traditional knowledge is never presented as empirical proof.
3. **Provenance** — article slug + builder version + `builtAt` on each node/edge;
   regenerate pipeline with a schema/validation check (`blogKnowledgeStats`).
4. **Retrieval API** — `retrieveKnowledge(query, signals)` returning concepts,
   related articles, linked loops, linked universe/mirror — one entry point for
   composer, guide, and mirror insight.
5. **User-personal graph link** — when a user's mirror/loop/practice matches a
   concept, write a `user_knowledge_nodes` row with evidence ids (P16 already
   gives this id; blog KB provides the concept ids).
6. **Composer / guide consumption** — top concepts & citations appear in
   `whyForYou` / `knowledgeNote` + `explainability` (`why` evidence ids).
7. **Coverage check in CI** — every 100-dim key and every loop has ≥1 linked
   concept or is explicitly marked uncovered.

## 10. Architecture Completeness Matrix (the next deliverable)

Do **not** add more metrics yet. Build this matrix and fill it per system.

| Column | Meaning |
|---|---|
| System ID | Unique id (`universe.system.item`) |
| Universe | Parent universe (1–30) |
| Mirror | Related mirror id (118) |
| Dimension | What it understands |
| Metric | What is measured (0–1 / level / enum) |
| Input | Data source(s) |
| Engine | Processing engine id |
| Algorithm | Method (reducer, trend, BKT, causal, …) |
| Output | Produced record |
| Analytics | Where it is shown |
| Experience | Session / practice / guide hook |
| Validation | How accuracy is tested |
| Safety | Restrictions / consent scope |
| Status | `existing` / `partial` / `missing` |

Coverage snapshot (initial, audited):

- Domain/consciousness physics (`human/*`, `framework/*`): **partial-strong**
- Twin / evidence / outcomes: **partial**
- Mirrors 118×7 + 30 universes: **missing** (93 mirrors exist, different taxonomy)
- Salience / priority engine: **missing**
- Causal / prediction wiring: **partial (modules exist, unwired)**
- Karma action ledger: **missing**
- Orchestration / scheduler: **partial** (orchestrator exists, no cadence scheduler)
- Consent / correction / explainability: **partial/missing**

Fill from code, one row per dimension; the row count is the work backlog.

---

## 11. Platform / infrastructure audit

What exists today (verified counts from repo):

- **224 migrations**, **50 edge functions**, **160 test files**, CI workflows
  (`ci.yml`, `deploy.yml`, `deploy-preview.yml`).
- **CI checks:** typecheck (ratchet), lint, unit tests, integration tests when
  Supabase secrets present.
- **Edge shared toolkit (43 modules):** `middleware`, `rate-limit`,
  `sanitize-input`, `cors`, `observability`, `ai-config`, `ai-billing`,
  `ai-pricing`, `long-term-memory`, `embedding`, `user-context`, `crisis`,
  `brain-lock`, `skeleton-lock`, `session-contract`, `vLevel`, `chakraEngine`,
  `practiceMatrix`, `adaptive-engine`, `masterSelector`, `graphContext`, etc.
- **Vector:** `pgvector` enabled (embeddings + `match_user_memories`).
- **Observability:** client ring buffer + pluggable sink; edge `withMetrics`
  buffer; `telemetry/*` (engine telemetry, engagement, app context).
- **Safety:** `crisis.ts` + preflight + brain-lock, safety sovereign in composer.

Gaps to close (infra, not features):

1. **No job scheduler / cron.** pg_cron is not enabled (migrations say so
   explicitly). Daily synthesis, mirror snapshots, calibration, weekly pattern
   jobs have nothing to run them → add Supabase scheduled functions or pg_cron.
2. **No event bus / outbox.** Writing evidence/outcome goes straight to DB
   (fire-and-forget `void`); add an outbox table + worker for reliable
   fan-out (evidence → mirror → graph → salience).
3. **No materialized views / warehouse.** Analytics computed in client on each
   load (`userMatrix` does live reads). Add `human_states` snapshots +
   materialized views for heavy analytics.
4. **No queue for heavy engines** (causal, prediction, report) — everything is
   request-time. Add background execution + idempotency keys.
5. **Caching/rate-limit** exist in edge shared but the audit notes log-table
   rate limiter; move to durable counters.
6. **Deletion/export pipeline** for consent scopes: no unified cascade yet.
7. **No central `EngineSpec` registry/scheduler** (to be added in P9).
8. **Observability gap:** client has no default network sink (deliberate); add
   env-gated sink + cost dashboard.

**Infra verdict:** platform substrate (Supabase + pgvector + edge toolkit + CI)
is healthy and enough to build the blueprint without new infrastructure — but
we must add **a scheduler, an outbox, and state snapshots/materialized views**
before the batch engines (P10–P15) can run.

---

## 12. Shipped as of 2026-12-31 (already in code)

| Module | What it is | Tests |
|---|---|---|
| `src/lib/intelligence/unifiedState.ts` | **Unified State Vector** — one deterministic state object (V/H, witness, energy, loops, lifeStress, weakestDimensions, salience) from a UserMatrix | `nextGenEngineAlgorithms.test.ts` |
| `src/lib/intelligence/salience.ts` | **Salience engine** — explainable weighted ranking → top-3 priority candidates + reasons | same |
| `src/lib/intelligence/mastery.ts` | **BKT-lite** — 4-param Bayesian Knowledge Tracing, mastery probability → level 0–10, band, readiness | same |
| `src/lib/intelligence/retrieval.ts` | **FSRS-lite** — DSR memory model, retrievability, review updates, due-item ordering | same |
| `src/lib/knowledge/universalGraph.ts` | **Knowledge Graph v2** — blog KB (918 concepts / 356 articles) + claims + loops + 25 domains; provenance, evidence category, `retrieveKnowledge`, `knowledgeCoverage` | `universalKnowledgeGraph.test.ts` |
| `src/lib/knowledgeGraph/personalGraph.ts` | `addKnowledgeConcepts()` links user graph to blog concept ids | — |
| `src/lib/user/userMatrix.ts` | Whole-reader matrix (V, H, dims, witness, loops, paths, practice ladder, life domains, 100 dim model) + `evolution` per reading | `userMatrix.test.ts` |
| `src/lib/session/compose/*` | composer consumes `personalization` + `userData` (V/H/dims/loops/paths/practice-levels/life-domains/witness/100-dim) | 195+ tests green |
| `src/lib/session-shell/api.ts` | brain policy wired (local/hybrid/cloud); local deterministic composition; mirror + reader snapshot → composer + server | — |

**Not yet wired** (the next code work): these engine outputs are built and tested
but the live path does not read them yet → Unified State Vector into
`decideSession`/composer, salience into `draftInput`, BKT into readiness, FSRS
into `needEngine`, KG citations into `whyForYou`/guide.

---

## 13. FINAL coding plan — 28 phases (F0–F27)

Supersedes the earlier P0–P25 tables where they differ. Every phase is small,
independently shippable, keeps tests green, and ends with the DoD checklist.
Priority order is top to bottom.

### Block 1 — Clean + Foundation (F0–F6)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F0** | Dead-code sweep + CI guard | ✅ 2026-12-31: deleted dead `ConsciousnessOrchestrator` + agents, broken `DirectorBrainPanel` + `director-brain`, 5 dead session files, unused client `longTermMemory`, 4 orphan consciousness modules; added `scripts/check-orphan-modules.mjs` (`npm run check:orphans`) + CI job. Remaining: `typecheck:strict` engine subset | orphan check clean (251 engine modules wired); tests green |
| **F1** | Single composer authority | ✅ 2026-12-31: deleted old client composer (`src/lib/composer/{composer,atoms,index}.ts` + test), `supabase/functions/session-composer/`, Deno `_shared/composer.ts`, dead `programs/composer.ts`; api.ts now invokes only `compose-session-v3`. Added `src/test/composerGolden.test.ts`. Remaining: legacy `src/supabase/_shared/composer.ts` copy (only used by old unit tests + unused contentBank) | golden fixtures green (90 tests pass) |
| **F2** | Ontology root | ✅ 2026-12-31: `src/lib/human/schema.ts` — 30 universes, 12 master dims, every 100 dim + 93 mirror mapped to exactly one master, group→master + per-key overrides, `ONTOLOGY_VERSION = co.v1.0`, `ontologyCoverage()`; 4 tests green | coverage: no uncovered master |
| **F3** | Observation contract | ✅ 2026-12-31: `src/lib/intelligence/observation.ts` — `Observation` (layer, kind, source, method, confidence, consentScope, ontologyVersion, prev/delta, validUntil), `normaliseObservation`, `estimateConfidence` (source × kind + verified), `recencyWeight` (`exp(-age/halfLife)` per source), `evidenceWeight`, `isValidNow`, `detectConflicts`; 5 tests green | tests: decay, conflict, validity |
| **F4** | Evidence store | ✅ 2026-12-31: `supabase/migrations/20261231130000_evidence_records.sql` (all Observation fields, enum + 0–1 value checks, consent scope, ontology version, 4 indexes, RLS owner policy); `src/integrations/supabase/types.ts` updated; migration SQL test green | migration applies; RLS test |
| **F5** | All ingests → Observation | ✅ 2026-12-31: `observationStore.ts` (`humanSignalToObservation`, `toEvidenceRow`, `writeObservations`, `writeHumanSignals`); journal, voice, health, assessment, energy tap, game session, session completion all write `evidence_records` alongside the Twin fold. 37 tests green. Remaining: Twin `evidence[]` as a projection read (not yet) | every adapter writes `evidence_records` |
| **F6** | Evidence engine | ✅ 2026-12-31: `src/lib/intelligence/evidenceEngine.ts` — `summarizeEvidence` (valid/expired/confidence/byDimension/bySource), `sourceContradictions` via `meta.ts readoutContradictions`, `strongestObservation`, `loadEvidence` + `rowToObservation`; 4 tests green | conflicts surfaced; no silent overwrite |

### Block 2 — Infrastructure (F7–F9)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F7** | Scheduler + outbox | ✅ 2026-12-31: `outbox` table + idempotency index + RLS (`20261231140000_outbox.sql`); `enqueue_daily_memory_synthesis()` SQL fn; guarded pg_cron schedule (`20261231141000_outbox_scheduler.sql`, daily 02:15 UTC); `outbox-worker` edge fn (claim, dispatch, backoff, max attempts) for `session.consciousness`, `outcome.correlate`, `memory.synthesize`; completion now enqueues with direct-invoke fallback; `src/lib/infra/outbox.ts`; 3 tests | daily synthesis enqueued; outbox drains with retries |
| **F8** | Snapshots + materialized views + queue | ✅ 2026-12-31: migration `20261231150000_state_snapshots.sql` — `human_states` (daily Unified State Vector), `intelligence_scores` (V/H/witness/stress longitudinal), `growth_trajectories`, `human_state_latest` view, RLS; `src/lib/user/stateSnapshot.ts` builder + best-effort `saveStateSnapshot`, wired at session start in `api.ts`; heavy-engine queue = outbox topics; 4 tests | analytics reads snapshots, not live compute |
| **F9** | Ops hardening | ✅ 2026-12-31: servedModel billing fix; origin-aware CORS allowlist (`cors.ts` + `middleware.ts`); durable atomic rate-limit counters (migration + RPC + fallback); all 3 direct-provider functions metered (`practice-engine`, `memory-engine`, `detect` → `meterAndCharge` with servedModel); tests. Remaining: route remaining direct fetches through gateway + observability cost dashboard | opsHardening.test.ts green |

### Block 3 — Mirror OS + new algorithms wiring (F10–F15)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F10** | 118 mirror definitions × 7 layers | ✅ 2026-12-31: `src/data/human/mirrorDefinitions.ts` — 118 mirrors (12 masters; counts 10/8/12/10/10/10/10/10/10/8/10/10), 12 mirror groups, 7 shared layers (`identity→transformation`, 826 perspectives), per-group evidence sources, `MIRROR_TAXONOMY_NOTE`, `validateMirrorTaxonomy()`, `mirrorTaxonomyStats()`; 4 tests green | 118 unique, 7 layers each, taxonomy note present |
| **F11** | Mirror engine (lazy) | ✅ 2026-12-31: `src/lib/human/mirrorEngine.ts` — `mirrorsForObservation` (mirrorId or dimension suffix), `reduceMirrorState` (7 layers: state, pattern, trigger, belief, capacity, trajectory, integration), `reduceMirrorStates` (only mirrors with evidence), `saveMirrorStates`; migration `20261231170000_mirror_states.sql` + RLS; 4 tests green | null when evidence low; on-demand compute |
| **F12** | Unified State Vector wired | ✅ 2026-12-31: `api.ts` builds `unifiedState = unifiedStateFromMatrix(userMatrix)` before `decideSession` (same state used for snapshot save + composer `userData`); `decideSession` takes `state` — low V-Level caps steps, life stress + top priority mirror surface in reasons; 3 new tests | state changes shift decision |
| **F13** | Salience wired | ✅ 2026-12-31: `unifiedState.salience` → `draftInput.priorityMirrors` → `selection.ts` family weights (dimension key keywords, loop prefix, life domain); `NeedSignals.priorityMirrors` → `relevanceFor` boost; 3 tests green — reasons surface in `decideSession` (F12) | composer + need tests pass |
| **F14** | BKT mastery wired | ✅ 2026-12-31: `practice.ts` — `PracticeRecord.mastery` (BKT-lite update per sitting, success = quality ≥ 0.5), `masteryOf().mastery` (history fallback), `readinessFor` mastery fit (0.85–1.0), `doseForPractice` (new → 0.7x, mastered → 1.15x + reason); 4 new tests + 13 existing green | difficulty adapts by mastery |
| **F15** | FSRS spacing wired | ✅ 2026-12-31: `PracticeRecord.retrieval` (FSRS-lite review graded by quality), `retrievabilityOf`, `duePracticeReviews`; BrainHint `duePractice` → `decideSession` reason `brain: review due → …`; 3 tests green | due practice gets scheduling boost |

### Block 4 — Intelligence upgrades (F16–F21)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F16** | Pattern + Karma ledger | ✅ 2026-12-31: `patternEngine.ts` (loop chains, triggers, avoidance, holdout-gated associations — all hypotheses with caveats); `loopLedger.ts` (`saveLoopState`, `confirmLoop` observed/confirmed/dismissed/resolved, `recordKarmaAction`); migration `20261231180000_behavioural_loops_karma.sql` (both tables, RLS, no points columns); 5 tests green | loops confirmed by user; no points semantics |
| **F17** | Consciousness v3 | ✅ 2026-12-31: `src/lib/consciousness/consciousnessV3.ts` — 11-band view (`vBand11FromValue/Stage`), `growthVelocity` (per 30d), `detectVRegression`, `witnessQuality` (quality + band), `darkNightRisk` (none/watch/care + reasons), `bypassingRisk` (flagged + reasons); 5 tests green | tests for velocity/regression/witness |
| **F18** | Causal + prediction | ✅ 2026-12-31: `experimentEngine.ts` — `proposeExperiment`, `startExperiment` (consent gate), `phaseForDay` alternating 3-day blocks, `recordExperimentDay`, `evaluateExperiment` (actionable only + caveat), `predictionCalibration` (coverage+width+honest); 4 tests green | causal only when actionable |
| **F19** | Knowledge Graph v2 complete | ✅ 2026-12-31: `retrieveKnowledge` wired in `api.ts` → `draftInput.knowledge.citations` → composer `whyForYou` cites source article (`(source: …)` / `Grounded in the essay …`); session completion links blog concepts into the reader's personal graph (`addKnowledgeConcepts`); coverage gate test (25/25 domains, zero missing); 3 tests green | citations shown; coverage gate green |
| **F20** | 3-lens + memory synthesis | ✅ 2026-12-31: verified `three-lens-analyzer` exists, uses metered `aiGatewayFetch` (`functionName: "three-lens-analyzer"`), and is wired in live hooks (`useConsciousnessEngine`, `useTempleAnalysis`, `usePreJourney`); daily synthesis chain verified end-to-end (`outbox_scheduler` → `enqueue_daily_memory_synthesis` → `outbox-worker` `memory.synthesize` → `memory-engine` `synthesize-daily` with service-role path); 2 verification tests green | synthesis rows daily; 3-lens wired |
| **F21** | Mid-session adaptation + resumability | ✅ 2026-12-31: `sessionContinuity.ts` — `save/load/clearResumeCursor` (per user+session, corrupt-safe), `adaptRemainingSteps` (low energy → soften remaining only, strong reflection → slow closing step, repeated skips → mark later non-keystone optional; never changes count/completed steps); cursor wired in `GuidedFlowShell` (save on step change, clear on finish); 6 tests green. Remaining: PWA offline bundle + restore-on-reopen UI | reload resumes same step |

### Block 5 — Governance + validation (F22–F24)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F22** | Consent + correction | ✅ 2026-12-31: `privacy/consent.ts` (CONSENT_SCOPES, `filterByConsent`, `loadConsents`, `setConsent` → signal_consents + consent_events), `intelligence/correctionLedger.ts` (`applyCorrection` not_true/confirmed/corrected keeps original, `applyCorrections` latest wins, `recordCorrection`), `privacy/dataControls.ts` (`exportEvidence`, `deleteEvidenceByScope`, `deleteAllEvidence`), migration `20261231200000_corrections_consent.sql` (user_corrections + consent_events, RLS); 6 tests green | RLS + "not true" path |
| **F23** | Calibration + explainability | ✅ 2026-12-31: `session-shell/explainSitting.ts` ("Why this sitting": reason→source tags, state/brain/knowledge evidence ids, uncertainty list, confidence); `governance/biasAudit.ts` (category balance + language balance); `governance/calibrationDashboard.ts` (coverage+width+honesty report); 6 tests green | why shows evidence ids; low-trust hidden |
| **F24** | Outcome loop + pulse | ✅ 2026-12-31: `session-shell/sessionPulse.ts` (`savePulse/loadPulse`, `pulseDelta`, `pulseLabels`) wired into `unifiedSessionCompletion` → `correlateSessionOutcome` gets real mood/energy labels (was `undefined`); `governance/outcomeLift.ts` (`computeOutcomeLift` early vs late avg, lift, direction, helpedRate); 4 tests green | outcome lift shown on dashboard |

### Block 6 — Product (F25–F27)

| Phase | Goal | Key files / actions | Done when |
|---|---|---|---|
| **F25** | The Human Mirror tab | ✅ 2026-12-31: `src/lib/human/humanMirrorView.ts` (6 stages, `pickDailyMirrors` deterministic 3/day, `buildHumanMirrorView` from UserMatrix + UnifiedState); `src/pages/HumanMirror.tsx` (Discover/Observe/Decode/Understand/Transform/Integrate tabs + progressive disclosure + taxonomy note); route `human-mirror` in App.tsx; 4 tests green | ships; no first-visit overload |
| **F26** | Analytics 10x + practice atlas | ✅ 2026-12-31: `analytics/personalAnalytics.ts` (`buildAnalyticsLayers` — 10 layers: state/development/mirror/pattern/energy/life/practice/outcome/witness/integration); `governance/practiceAtlas.ts` (`buildPracticeAtlas` — best/worst/too_early from outcomes); `pages/PersonalAnalytics.tsx` + route `personal-analytics`; 3 tests green | screens live |
| **F27** | Content pipeline | ✅ 2026-12-31: `knowledge/contentQuality.ts` (`validateArticle` slug/title/word-count/sources, `validateKnowledgeBundle` duplicates + broken concept refs), `knowledge/contentIngest.ts` (`planContentIngest` accepted/updates/rejected/duplicates, `excerptOf`), scheduled `.github/workflows/kb-reindex.yml` (daily rebuild + quality gates); 4 tests green | scheduled rebuild; coverage gate |

### Post-plan finalization (2026-12-31)

| Item | Status |
|---|---|
| **Observability sink** | ✅ `observability/httpSink.ts` — `createHttpSink` (batch + flush + auto-flush), env-gated `httpSinkFromEnv()` (off unless `VITE_OBSERVABILITY_URL` set) |
| **Cost dashboard** | ✅ `governance/costDashboard.ts` — `buildCostReport`: totals, per-function, per-model, margin paise + margin % |
| **PWA offline** | ✅ already present: `public/sw.js` (network-first shell, stale-while-revalidate assets, no API cache), `public/manifest.webmanifest`, registered in prod (`useServiceWorker`) |
| **Resume UI** | ✅ already present: `SessionShellContext` hydrates cursor from persisted state + DB; `GuidedFlowShell` saves cursor to localStorage (F21) |
| **Gateway routing** | ✅ `_shared/edge-call.ts` (`callEdge` / `callEdgeBackground`: URL, auth headers, 20s timeout, never throws); routed `correlate-session-outcome` → recalibration, `guide-chat` → session-adapter/consciousness-engine/user-state-snapshot, `suggest-next-program` → generate-program-session, `compose-session-v3` → evolve-theme |
| **`typecheck:engines`** | ✅ `scripts/typecheck-engine-strict.mjs` (`npm run typecheck:engines`) — counts TS errors only in engine dirs; fails above `scripts/typecheck-engine-baseline.txt` (write with `--update`); global `typecheck:strict` remains |

### Rules for coding

1. Blocks are ordered; **F0–F6 are blocking** — no engine work before Observation
   contract exists (F12–F15 depend on F2–F6).
2. F7–F9 (scheduler/outbox/snapshots) must land before any batch engine runs.
3. F10–F15 can start in parallel with F16–F20 once contracts are frozen.
4. Every phase: tests for success + unknown + safety override; no new
   unmetered writes; deterministic where deterministic; composer golden
   fixtures stay green; update this doc + backlog status.
5. Non-negotiables always: unknown stays unknown · correlation ≠ causation ·
   contradictions preserved · safety wins · no human reduced to a score.

### Per-phase definition of done

- [ ] Types + tests (success, null/unknown, safety override)
- [ ] No new unmetered/unauthorized data writes
- [ ] Docs updated (this blueprint + backlog status)
- [ ] Deterministic where deterministic (seeded)
- [ ] Does not break composer golden fixtures
- [ ] Guardrail check: unknown stays unknown · correlation ≠ causation · safety wins
