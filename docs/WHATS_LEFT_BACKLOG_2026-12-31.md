# ConsciousOS — Complete Backlog (everything left, one file)

Date: 2026-12-31
Sources read: `docs/` (47 md), `documentation/` (186 md, 13 parts), `architecture/`
(23 md), `docs2/` (12 parts), `docs-final/`, and 37 root md docs
(`10000_PERCENT_PERSONALIZATION`, `1000_FEATURE_IDEAS`, `ANALYTICS_10X_PLAN`,
`PRACTICE_UNIVERSE_10X_PLAN`, `PROMPT_10K_LIBRARY`, `SESSION_FLOW`, …).
Companion docs: `CONSCIOUSOS_MASTER_BLUEPRINT.md` (P0–P25),
`ENGINE_AUDIT_2026-12-31.md`, `AI_BRAIN_V2_UPGRADE.md`.

Priority: **P0** = blocker, **P1** = next 2 sprints, **P2** = after that,
**P3** = later. Effort: S/M/L/XL.

---

## Track E — Engine backlog

| ID | Item | Pri | Effort | Status in code | Maps to |
|---|---|---|---|---|---|
| E1 | **Unified State Vector** (one computed state object all engines read) | P0 | M | ✅ shipped `intelligence/unifiedState.ts` (build from input or UserMatrix; salience attached) | P9 |
| E2 | **Witness Quality Engine** (quality, not just stability/depth/gap) | P1 | M | fields only; engine in dead orchestrator | P13 |
| E3 | **Samskara clustering** (loop → samskara cluster) | P1 | M | partial (edge shared) | P11/P12 |
| E4 | **Dark Night / regression engine** | P1 | S | partial (`darkNight` in shared) | P13 |
| E5 | **Spiritual bypassing detector** (surface it in live composer) | P1 | S | partial (edge probes) | P13/P21 |
| E6 | **Peak vs baseline + Integration Score** used in salience | P1 | S | fields exist, not fed | P10/P13 |
| E7 | **3-lens analyzer (Head/Heart/Gut + Witness)** verify live path | P1 | S | `three-lens-analyzer` exists — confirm callers | P18 |
| E8 | **Loop detector stack** live + cron | P1 | M | local/live partial, cron missing | P11 + O1 |
| E9 | Guide master rotation + selection outcome analytics | P2 | S | rotation exists, no analytics | P16 |
| E10 | Adaptive journey recalibration triggers | P2 | M | partial | P13 |
| E11 | **Daily memory synthesis** scheduled | P0 | S | endpoint fixed, no caller/cron | P20 + O1 |
| E12 | Journal analysis system (patterns from journal) | P1 | M | ingest exists, analysis partial | P11 |
| E13 | Predictive insights surfaced with calibration | P2 | M | `prediction.ts` exists, unwired | P15 |
| E14 | Task generation & completion (micro-actions) | P2 | M | partial | P20 |
| E15 | Theme generation (daily themes) | P2 | S | `themeOrchestrator` exists | P20 |
| E16 | Voice AI (ElevenLabs) pipeline check | P2 | S | exists? verify edge + cost | P20 |
| E17 | **Real-time context injection** (HRV/sleep/calendar/screen/ambient) | P2 | M | missing | P18 |
| E18 | **Micro-adaptation during session** | P1 | M | missing | P19 |
| E19 | Long-term evolution engine (personalization L4) | P2 | M | partial | P15 |
| E20 | Cross-context intelligence (L5: one brain across surfaces) | P2 | M | partial | P8/P18 |
| E21 | Generative personalization (L6) | P3 | L | partial | P16 |
| E22 | Retreat composer / multi-session program | P2 | M | partial (`programs/*`) | P20 |
| E23 | Chakra filter / V-stretch gate / modality priority | P2 | S | partial (dead orchestrator) | P13 |
| E24 | **Unified State Vector → composer personalization** (wire E1 into `userData`) | P1 | S | missing | P18 |
| E25 | **Knowledge Graph v2 wiring** — citations into `whyForYou` / guide | P1 | M | `universalGraph.ts` shipped; wiring pending | P16 |
| E26 | Knowledge coverage CI gate | P1 | S | `knowledgeCoverage()` exists; wire to CI | P16 |

---

## Track P — Product / UX backlog

| ID | Item | Pri | Effort | Status | Maps to |
|---|---|---|---|---|---|
| P1 | **The Human Mirror** tab (Discover/Observe/Decode/Understand/Transform/Integrate) | P1 | L | missing | P24 |
| P2 | Analytics "The Mirror" 10x (9-chat plan) | P1 | L | not built | P24 |
| P3 | Practice Universe 10x | P2 | L | not built | P20 |
| P4 | 10k content library ingestion pipeline | P2 | L | partial (918 concepts / 356 articles) | P16 |
| P5 | Dream exploration feature | P3 | M | partial (`dreams/`) | — |
| P6 | Relationship & Karma features (surfaced) | P2 | M | partial | P24 |
| P7 | Rituals & ceremonies | P3 | M | content only | — |
| P8 | Community: Awareness Wall, collective meditations, Witness Circles, journey groups | P3 | L | missing | P22 |
| P9 | Enterprise: team consciousness metrics, manager coaching, wellness challenges, mood pulse, quarterly reports, employee portal, invitations | P3 | XL | missing | P22 |
| P10 | Wearables (sleep, HRV, movement) | P2 | M | health ingest partial | P3 |
| P11 | Offline PWA + resume | P1 | M | missing | P19 |
| P12 | Mobile / Capacitor packaging | P3 | L | partial | — |
| P13 | Internationalisation | P3 | M | missing | — |
| P14 | Accessibility audit + fixes | P2 | S | missing | — |
| P15 | Voice & audio system polish | P2 | M | partial | — |
| P16 | Games interactive exercises | P2 | M | partial (`games/*`) | — |
| P17 | Session resumability UI | P1 | M | missing | P19 |
| P18 | Guide chat depth (modes, masters) | P2 | M | exists; needs outcome analytics | P16 |
| P19 | Notifications & engagement (respectful) | P2 | S | partial | — |
| P20 | Daily check-ins / quick pulse | P1 | S | partial | P3 |

---

## Track O — Platform / ops backlog

| ID | Item | Pri | Effort | Status | Maps to |
|---|---|---|---|---|---|
| O1 | **Scheduler** (pg_cron or Supabase scheduled functions) | **P0** | M | missing — blocks P10–P15 | infra |
| O2 | **Outbox** for completion fan-out (replace `void` fire-and-forget) | **P0** | M | missing | infra |
| O3 | State snapshots + materialized views | P1 | M | missing | P8/P15 |
| O4 | Queue for heavy engines (causal, prediction, reports) | P1 | M | missing | P9 |
| O5 | Durable rate limiter | P1 | S | log-table limiter | AUDIT |
| O6 | CORS allowlist (env) | P1 | S | `*` today | AUDIT |
| O7 | Meter 3 streaming functions (`discovery-session`, `gurupractice-session`, `pre-journey-chat`) | P1 | S | missing | AUDIT |
| O8 | Fix `PROVIDER_PRICE` keyed on `servedModel` | P1 | S | wrong | AUDIT |
| O9 | Route 9 direct-fetch functions through `aiGatewayFetch` | P2 | M | open | AUDIT |
| O10 | Observability sink + cost dashboard | P1 | M | local buffer only | infra |
| O11 | Feature flags (e.g. `sankalpaV3` dark) | P2 | S | partial | infra |
| O12 | **Delete dead code**: dead `ConsciousnessOrchestrator` + agents, broken `DirectorBrainPanel`, 5 dead session files, unused client `longTermMemory`, 4 orphan consciousness modules | P0 | S | ✅ done 2026-12-31 | F0 |
| O13 | Collapse 4 composers → 1 client + 1 server rewrite | P0 | M | ✅ done 2026-12-31 — legacy `src/supabase/_shared/composer.ts` copy still present (tests only) | F1 |
| O14 | Zero-importer CI check for engine dirs | P1 | S | ✅ done (`npm run check:orphans`, CI job) | F0 |
| O15 | `typecheck:strict` for engine dirs | P1 | S | baseline hides errors | P0 |
| O16 | Incident response runbooks | P2 | S | docs exist | — |
| O17 | Backup + DR verification | P2 | S | docs exist | — |
| O18 | Auth hardening review | P2 | S | docs exist | — |
| O19 | GDPR: granular consent scopes, export, delete | **P0** | M | partial/missing | P21 |

---

## Track V — Validation / scientific hygiene

| ID | Item | Pri | Effort | Status |
|---|---|---|---|---|
| V1 | Forecast calibration dashboard (Brier, coverage) | P1 | M | `prediction.ts`/`meta.ts` exist |
| V2 | A/B + N-of-1 experiment surface | P1 | M | `causal.ts` exists, unwired |
| V3 | Bias audit (culture/language/economy/tradition) | P2 | M | missing |
| V4 | Claims evidence category surfaced in UI/API | P2 | S | schema exists |
| V5 | Outcome-lift north-star metric | **P1** | M | outcome ledger exists |
| V6 | Adversarial safety tests (crisis, bypassing, contradiction) | P1 | M | partial |
| V7 | E2E + visual regression in CI | P2 | M | playwright exists |
| V8 | Model quality evals (hallucination, citation faithfulness) | P2 | M | missing |

---

## Track C — Content / knowledge backlog

| ID | Item | Pri | Effort | Status |
|---|---|---|---|---|
| C1 | 10k content library + KG ingestion pipeline | P2 | L | partial (KB 918/356) |
| C2 | Publish pipeline: blog → KB → reindex on schedule | P2 | M | build script manual |
| C3 | 118-day foundation path content check | P2 | S | exists (tests) |
| C4 | Content quality gates (claims + citations) | P2 | S | `claims.ts` exists |
| C5 | Sacred library / texts coverage | P3 | L | partial (`sacred-texts.ts`) |

---

## New deep-tech algorithms shipped (2026-12-31)

| Module | Algorithm | What it does |
|---|---|---|
| `src/lib/intelligence/mastery.ts` | **BKT-lite** (4-parameter Bayesian Knowledge Tracing) | Practice/skill mastery probability from success/failure history → level 0–10, band, readiness |
| `src/lib/intelligence/retrieval.ts` | **FSRS-lite** (DSR: difficulty, stability, retrievability) | Retrievability from elapsed days, review updates, due-item selection for spaced practice |
| `src/lib/intelligence/salience.ts` | **Salience engine** | Weighted, explainable ranking of candidates (severity, declining trend, uncertainty gap, loop, life stress, recency, readiness) → top-3 with reasons |
| `src/lib/intelligence/unifiedState.ts` | **Unified State Vector** | One deterministic state object (V/H, witness, energy, loops, bands, life stress, weakest dimensions, salience) from a UserMatrix |

Tests: `src/test/nextGenEngineAlgorithms.test.ts` (10) green; ESLint clean.
Next wiring: feed Unified State Vector into `decision`/`composer`, BKT into practice
readiness, FSRS into `needEngine` "due reviews", salience into `draftInput` as
`priorityMirrors`.

## The 10 things to code first (in order)

1. **O1 scheduler + O2 outbox + O3 snapshots** — nothing batch can run without it.
2. **E1 Unified State Vector** — kills the "dropped personalization" bug class.
3. **P0–P4 of the blueprint** (ontology → Observation → evidence_records → ingests → evidence engine).
4. **O12 + O13** dead code + composer collapse (shrinks surface, zero risk).
5. **E24 + E25 + E26** — wire Unified State Vector + KG citations + coverage CI.
6. **E18 + P17** mid-session adaptation + resumability.
7. **E2/E4/E5** witness quality + dark night + bypassing (moved from dead to live).
8. **V1 + V2 + V5** calibration + experiments + outcome lift.
9. **P1 + P2** Human Mirror tab + analytics 10x.
10. **O19** consent scopes + export/delete (before health/relationship data grows).

---

## Master index: 26 blueprint phases ↔ backlog tracks

- P0–P4 (foundation) ← E1, O15, then evidence pipeline
- P5–P8 (mirror OS) ← E1, E3, P20
- P9–P16 (intelligence) ← E1, E2–E14, E25, E26, V1–V5
- P17–P20 (experience) ← E18, E22, P17, O13
- P21–P23 (governance) ← O19, V3, V4, V6
- P24–P25 (product) ← P1, P2, V5

---

## Non-negotiables (repeat, because they gate every track)

- Unknown stays unknown (null below evidence floor, confidence shown).
- Correlation ≠ causation; causal claims only from experiments.
- Contradictions are preserved, never averaged away.
- Safety verdict always wins; personalization is additive and bounded.
- No human reduced to a score / label / rank / diagnosis.
- The system understands the human; it does not define the human.
