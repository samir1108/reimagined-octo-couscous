# ConsciousOS — 100-Phase Development Plan: 10,000 → 100,000 Sessions

> The session universe is already `1,000 base designs × 5 contexts × 5 depths × 4 modes = 100,000`
> sessions (`src/lib/session/universe/*`, live at `/app/universe`). "10K → 100K" therefore means two
> things at once:
>
> 1. **Content depth** — turn the generated 100k into a *curated-quality* library: every session
>    reachable, meaningful, safe, reviewable, and personalised (the 10k floor is current breadth;
>    100k is curated breadth × meaningful variants).
> 2. **Usage** — drive the library to 100k *completed sittings* (retention + distribution).
>
> Every phase is small (hours, not weeks), has concrete steps, names the files it touches, and ends
> with a verification gate. Phases are ordered so quality and safety come before scale.

## How to run this plan
- Each phase = one PR-sized unit of work. Do them in order; most are independent within a block.
- Verify: `node_modules\.bin\vitest.cmd run <file> --reporter=dot --no-file-parallelism`,
  `node scripts/typecheck-ratchet.mjs` (must stay ≤ current errors), `npm run build`.
- Metrics that gate each block are defined at block ends.

---

## BLOCK A — Foundations & the 10K floor (Phases 1–10)

### Phase 001 — Universe audit: reachability of every base session
- **Steps:** 1. Add a test that composes a plan (`consciousSessionToPlan`) and runs `preflightSessionPlan` for all 1,000 base sessions across a representative variant sample (e.g. 5 per base). 2. Fix any failing sessions (widget resolution, copy, durations). 3. Record the fail rate.
- **Modules:** `src/lib/session/universe/*`, `src/lib/session-shell/preflight.ts`, `src/test/sessionUniverse.test.ts`.
- **Verify:** 100% of sampled variants preflight-clean; audit table of fail reasons.

### Phase 002 — Taxonomy completeness: all 25 domains fully populated
- **Steps:** 1. Audit every domain has 40 bases, 10 threads, valid dimensions (Phase already done — add CI assertion). 2. Add a "coverage" test: every domain has ≥1 session per context × depth × mode. 3. Publish coverage stats to the Universe page.
- **Modules:** `taxonomy.ts`, `expand.ts`, `SessionUniverse.tsx`.
- **Verify:** `countUniverseSessions({domain}) === 4000` for all 25; no zero-coverage domain.

### Phase 003 — Step universe: 5,000+ structured steps
- **Steps:** 1. Export a `stepUniverse()` API returning every step across all 100k sessions (lazy, hashed). 2. Count distinct step templates and identify reuse. 3. Write a test asserting ≥ 5,000 distinct step definitions and that each resolves a live widget.
- **Modules:** `expand.ts`, new `steps.ts`, `src/test/stepUniverse.test.ts`.
- **Verify:** step count ≥ 5,000; widget resolution 100%.

### Phase 004 — Widget coverage by role
- **Steps:** 1. Compute per-`StepRole` (arrive/settle/explore/interact/observe/reflect/silence/close) which engine/widgets get picked. 2. Add tests that each role reaches a healthy spread (no single widget dominating a role). 3. Add curated widgets for any role currently starved.
- **Modules:** `plan.ts` (ROLE_KIND), `widgets/catalog.ts`, `src/test/widgetReachability.test.ts`.
- **Verify:** no role picks the same widget > 15% across a seeded sample.

### Phase 005 — Copy lint across the universe
- **Steps:** 1. Run `BANNED_COPY`/`CLEAN_COPY` rules over every session title/introduction/instruction/conclusion. 2. Add a test asserting no violations. 3. Fix any hits.
- **Modules:** `preflight.ts`, `expand.ts` (instruction builders), new copy test.
- **Verify:** 0 copy violations across 100k generated texts (sampled exhaustively by construction).

### Phase 006 — Duration & dose sanity
- **Steps:** 1. Assert every step is 1–30 min and total per session 2–60 min. 2. Assert beginner depth ≤ intermediate ≤ advanced total time. 3. Surface the dose on the Universe card.
- **Modules:** `variants.ts`, `expand.ts`, `SessionUniverse.tsx`.
- **Verify:** 100% durations within contract; monotonic depth dose.

### Phase 007 — Safety in the library
- **Steps:** 1. Verify every domain's safety notes flow into `exclusionRules` and `adaptation.skipRules`. 2. Add a test that crisis/rest/low-energy contexts never pick `breath_hold` engines or `challenge`/`energy` families. 3. Extend preflight to reject universe plans violating domain safety.
- **Modules:** `expand.ts`, `preflight.ts`, `src/test/safetyPreflight.test.ts`.
- **Verify:** 0 unsafe variants; safety notes present on every domain.

### Phase 008 — Determinism guarantee
- **Steps:** 1. Assert `getUniverseSession(id)` is stable across calls and across a fresh process (hash-based). 2. Add a JSON snapshot test of a sample of 100 sessions. 3. Document that variant ids are stable public addresses.
- **Modules:** `expand.ts`, `src/test/sessionUniverse.test.ts`.
- **Verify:** snapshot equality; no RNG drift.

### Phase 009 — Session IDs as public addresses
- **Steps:** 1. Add deep-link support `/app/universe/session/:id` that renders a single session and "Begin". 2. Add `parseVariantId` validation on the route. 3. Add metadata (OG tags) for a session page.
- **Modules:** `App.tsx`, new `SessionDetail.tsx`, `App.tsx` routes.
- **Verify:** `/app/universe/session/CS-OBS-001-wk-i-gu` renders and begins.

### Phase 010 — Block A gate: 10K library health
- **Steps:** 1. Run full universe + preflight + widget suites. 2. Record metrics: reachable %, copy violations, unsafe variants, determinism, duration drift. 3. Write `docs/UNIVERSE_HEALTH_A.md` with the numbers.
- **Verify:** all gates pass; metrics documented.

---

## BLOCK B — Experience & widget breadth (Phases 11–20)

### Phase 011 — New widget families for starved roles
- **Steps:** 1. From Phase 004 data, add 2–3 archetypes per family that are under-represented in `interact`/`silence`. 2. Extend `generatedWidgets.ts` third pass. 3. Re-run role spread test.
- **Modules:** `widgets/generated/generatedWidgets.ts`, `selection.ts`.
- **Verify:** role spread improved; catalog count grows (tracked).

### Phase 012 — Spec blocks: richer step interactions
- **Steps:** 1. Extend `specFor()` to emit more block types (sort, weather, voice) for new archetypes. 2. Add parse tests. 3. Wire renderers already present (`SortStage`, `WeatherFieldStage`).
- **Modules:** `widgets/spec.ts`, `generatedWidgets.ts`, `src/test/generatedWidgets.test.ts`.
- **Verify:** ≥ 16 block types; all specs parse; renderers green.

### Phase 013 — Figures for every family
- **Steps:** 1. Ensure all 16 families have a `FigureRegistry` figure. 2. Add tests. 3. Use family figure in every universe session's intro step.
- **Modules:** `components/session-shell/widgets/figures/FigureRegistry.tsx`, `expand.ts`.
- **Verify:** no family without figure.

### Phase 014 — Engine→widget mapping audit
- **Steps:** 1. Assert every engine in `taxonomy.ts` has ≥ N live widgets. 2. Add a fallback test that `pickWidget` never returns a dead id. 3. Remove engines with no live widgets from domain lists.
- **Modules:** `taxonomy.ts`, `expand.ts`.
- **Verify:** 0 dead engines/widgets.

### Phase 015 — Widget quality tiers
- **Steps:** 1. Tag every live widget with a quality tier (core/authored/generated) and a "starred" flag. 2. Universe sessions prefer starred widgets when available. 3. Expose tier in the Universe detail view.
- **Modules:** `widgets/catalog.ts`, `selection.ts`, `SessionUniverse.tsx`.
- **Verify:** preference test passes; tier shown.

### Phase 016 — Session templates (explicit experience composition)
- **Steps:** 1. Add optional `template` to a base session overriding role→kind mapping (e.g. journal-heavy). 2. Implement `plan.ts` to use it. 3. Test a template overrides default.
- **Modules:** `types.ts`, `plan.ts`, `taxonomy.ts`.
- **Verify:** template override test passes.

### Phase 017 — Video/audio step support
- **Steps:** 1. Wire existing video/audio widgets into universe steps where family allows (walk, sound). 2. Ensure fallback when media missing. 3. Test graceful degradation.
- **Modules:** `expand.ts`, `stepWidgets.ts`.
- **Verify:** media steps degrade gracefully offline.

### Phase 018 — Interactive games as sessions
- **Steps:** 1. Register 3 existing games (LoopMirror, ListeningTree, GratitudeWalk) as universe sessions in their domain. 2. Test they run via the shell. 3. Surface "Games" filter.
- **Modules:** `expand.ts`, `SessionUniverse.tsx`, games shell.
- **Verify:** games open and complete.

### Phase 019 — Multi-language session copy
- **Steps:** 1. Generate Hindi/Hinglish variant copy for instructions via templates. 2. Add `language` axis (default en). 3. Wire into `AutoTranslateRoot` fallback.
- **Modules:** `variants.ts`, `expand.ts`.
- **Verify:** localized session renders; strings lint clean.

### Phase 020 — Block B gate: experience breadth
- **Steps:** 1. Run all widget/composer suites. 2. Report: widget count, block types, figures, media steps, tier adoption, language support.
- **Verify:** all green; metrics documented.

---

## BLOCK C — Domain depth (Phases 21–30)

### Phase 021 — Curated titles for remaining 15 domains
- **Steps:** 1. Hand-write 20 curated titles each for focus, regulation, energy, breath, stress, identity, beliefs, shadow, communication, discipline, purpose, creativity, memory, compassion, integration. 2. Insert into `curatedTitles`. 3. Test per-domain unique titles.
- **Modules:** `taxonomy.ts`.
- **Verify:** all 25 domains have ≥ 20 curated titles; per-domain uniqueness.

### Phase 022 — Thread expansion: 10 → 16 threads per domain
- **Steps:** 1. Add 6 new threads per domain (from audit lists). 2. Bump `DOMAINS_PER_UNIVERSE` logic so 16×4=64 bases per domain → 1,600 bases → **160,000 sessions**. 3. Update tests + Universe stats.
- **Modules:** `taxonomy.ts`, `expand.ts`, `types.ts`.
- **Verify:** 160k sessions; all tests updated; old ids stay valid (append new thread ids).

### Phase 023 — Subdomain-specific objectives
- **Steps:** 1. Give each thread its own objective template (not just kind template). 2. Test that thread objectives are distinct. 3. Show thread objective on session cards.
- **Modules:** `expand.ts`, `taxonomy.ts`.
- **Verify:** distinctness test.

### Phase 024 — Domain entry & exit sessions
- **Steps:** 1. Mark the first base of each domain as "entry" (no prerequisites) and the last as "exit". 2. Wire progression accordingly. 3. Add tests.
- **Modules:** `expand.ts` (buildProgression).
- **Verify:** progression test passes.

### Phase 025 — Domain-level mastery paths
- **Steps:** 1. Add `masteryPath` to domains: ordered concept chain (e.g. Satya: fact/story → self-honesty → speech → relationship → time). 2. Store mastery state per user from outcomes. 3. Recommend next base by mastery.
- **Modules:** `taxonomy.ts`, `outcomeStore.ts`, `retrieveUniverseSession`.
- **Verify:** mastery progression test; recommendation uses mastery.

### Phase 026 — Cross-domain bridges
- **Steps:** 1. Add `bridgesTo` edges between domains (emotion→regulation, thought→beliefs, etc.). 2. Surface "Continues from" on session cards. 3. Test graph completeness.
- **Modules:** `taxonomy.ts`, `SessionUniverse.tsx`.
- **Verify:** bridge edges typed; shown.

### Phase 027 — Domain analytics
- **Steps:** 1. Track `universe_domain_seen`/`universe_domain_completed` per user. 2. Add admin analytics tab. 3. Use to tune domain difficulty.
- **Modules:** `observability.ts` events, admin pages.
- **Verify:** events fire; dashboard renders.

### Phase 028 — Domain difficulty calibration
- **Steps:** 1. Compare completion/helped rates per domain vs difficulty. 2. Adjust domain difficulty & intensity scaling. 3. Add regression test for dose.
- **Modules:** `taxonomy.ts`, `variants.ts`.
- **Verify:** calibration report; no regression.

### Phase 029 — Domain expert review
- **Steps:** 1. Review 5 domains with the Session Quality System (Phase 34); fix flagged sessions. 2. Log review decisions in `docs/`.
- **Verify:** flagged sessions resolved.

### Phase 030 — Block C gate: domain depth
- **Steps:** 1. Verify 160k sessions, curated titles all domains, mastery paths wired, bridges typed. 2. Update `docs/SESSION_UNIVERSE_100K.md`.
- **Verify:** all green; docs refreshed.

---

## BLOCK D — Variant axes depth (Phases 31–40)

### Phase 031 — More contexts (5 → 8)
- **Steps:** 1. Add contexts: parenting, health/sickness, money, creativity. 2. Update prompts/phrases. 3. Test count + per-context variety.
- **Modules:** `variants.ts`.
- **Verify:** 8 contexts; sessions recompute.

### Phase 032 — More modes (4 → 6)
- **Steps:** 1. Add `breath-led` and `walking` modes. 2. Map roles. 3. Test role sets.
- **Modules:** `variants.ts`, `plan.ts`.
- **Verify:** 6 modes; roles valid.

### Phase 033 — Depth tuning per domain
- **Steps:** 1. Allow domains to override depth minutes/step scaling. 2. Test that deep domains (shadow) scale differently than light (breath). 3. Update docs.
- **Modules:** `taxonomy.ts`, `variants.ts`, `expand.ts`.
- **Verify:** per-domain dose tests.

### Phase 034 — Session Quality System
- **Steps:** 1. Add `quality` score (content, safety, copy, determinism, widget fitness) computed per session. 2. Store top-1k curated set. 3. Add admin review page.
- **Modules:** new `quality.ts`, admin page.
- **Verify:** quality distribution; top-1k export.

### Phase 035 — Versioning & change history
- **Steps:** 1. Bump `universeVersion` on taxonomy/variant changes. 2. Store `graphVersion` in plan meta. 3. Test old plans still load (isCurrentPlan accepts universe version).
- **Modules:** `expand.ts`, `plan.ts`, `planVersion.ts`.
- **Verify:** versioned plans load.

### Phase 036 — Session translation pipeline
- **Steps:** 1. Create per-language copy overrides for instructions. 2. Generate Hindi for top 1k. 3. Test fallback.
- **Modules:** `variants.ts`, `expand.ts`, i18n.
- **Verify:** hi override; fallback en.

### Phase 037 — Dose by energy
- **Steps:** 1. Energy low/high already shifts depth — add explicit `energy` slot in variant id? No; instead document and test low→contemplative, high→interactive.
- **Modules:** `retrieveUniverseSession`.
- **Verify:** energy tests.

### Phase 038 — Time-of-day gating in variant selection
- **Steps:** 1. `recommendUniverseSession` already uses gate — add `gate` to retrieval tests (night never picks challenge-family). 2. Add UI gate chip.
- **Modules:** `retrieveUniverseSession`, `SessionUniverse.tsx`.
- **Verify:** gate tests; chip shown.

### Phase 039 — "Surprise me" (random but coherent)
- **Steps:** 1. Add `randomUniverseSession(seed)` using hash; avoids repeats via localStorage. 2. Button on Home/Universe. 3. Test distinctness across 20 draws.
- **Modules:** `expand.ts`, `SessionUniverse.tsx`, `Home.tsx`.
- **Verify:** 20 distinct; deterministic per seed.

### Phase 040 — Block D gate: variant axes
- **Steps:** 1. Run all suites. 2. Record context/mode/depth coverage and quality distribution.
- **Verify:** green; report.

---

## BLOCK E — Knowledge graph & progression (Phases 41–50)

### Phase 041 — Canonical knowledge graph (consolidation)
- **Steps:** 1. Build `src/lib/knowledge/graph.ts` nodes: article, concept, loop, dimension, universe, practice/widget, session (universe), claim. 2. Seed from existing catalogs (`sessionGraph`, `knowledgeGraph`, `human/knowledgeGraph`, `session/library`). 3. Test node/edge counts.
- **Modules:** `src/lib/knowledge/graph.ts`, tests.
- **Verify:** edges typed; no orphan graph (single source).

### Phase 042 — Blog ↔ session wiring
- **Steps:** 1. Extract article→concept/loop/practice metadata (generators + keyword match). 2. Add article nodes to graph. 3. Blog page shows "Sit with this (2 min)" CTA via `startUniverseSession`.
- **Modules:** `src/lib/knowledge/graph.ts`, `BlogPost.tsx`, `articleMeta.ts`.
- **Verify:** ≥ 300 articles connected; CTA works.

### Phase 043 — Concept prerequisites
- **Steps:** 1. Add `prerequisite` edges between concepts. 2. Universe sessions check prerequisites before recommendation. 3. Test chain integrity (no cycles).
- **Modules:** graph, `retrieveUniverseSession`.
- **Verify:** acyclic; recommendation respects prerequisites.

### Phase 044 — Satya spine (first curated vertical)
- **Steps:** 1. Build `SATYA_PATH` across yogic + communication + self_inquiry + beliefs sessions (Satya Reflection, The Kind No, Evidence Check, Honest Sentence...). 2. Curated titles + objectives. 3. Publish as a journey.
- **Modules:** `taxonomy.ts`, `plan.ts`, journey page.
- **Verify:** 7-day Satya journey completable; outcomes tracked.

### Phase 045 — Progression graph (next-session)
- **Steps:** 1. Replace linear `recommendedNext` with graph-based next (prereq-satisfied, mastery-aware). 2. Test no orphan sessions.
- **Modules:** `expand.ts`, graph.
- **Verify:** every session has ≥1 reachable next; no cycles.

### Phase 046 — Session search (semantic)
- **Steps:** 1. Add token/keyword index over titles+objectives+threads. 2. Add intent→concept mapping for search. 3. Test top-10 relevance on 50 queries.
- **Modules:** new `search.ts`, `SessionUniverse.tsx`.
- **Verify:** relevance ≥ 0.8 on test set.

### Phase 047 — Reading → session recommendation
- **Steps:** 1. Track `article_read`. 2. On blog post view, recommend a universe session in the article's domain. 3. Test.
- **Modules:** `observability.ts`, `BlogPost.tsx`.
- **Verify:** recommendation appears; event tracked.

### Phase 048 — Session → article backlinks
- **Steps:** 1. Universe session cards link to related articles. 2. Test links resolve.
- **Modules:** `SessionUniverse.tsx`, graph.
- **Verify:** backlinks resolve.

### Phase 049 — Graph coverage report (admin)
- **Steps:** 1. Admin page: domains/sessions/articles without edges; orphan sessions. 2. Test data.
- **Modules:** admin page.
- **Verify:** report renders; orphans fixed.

### Phase 050 — Block E gate: graph & progression
- **Steps:** 1. Verify acyclic graph, Satya journey live, search relevance, article↔session both directions.
- **Verify:** green; report.

---

## BLOCK F — Personalization & the brain (Phases 51–60)

### Phase 051 — Twin-driven retrieval (weakest domain)
- **Steps:** 1. Already done for `startGenerativeSession` — extend `recommendUniverseSession` to also fold `development` band (depth) and `observationLevel`. 2. Test depth chosen matches profile.
- **Modules:** `personalization.ts`, `retrieveUniverseSession`.
- **Verify:** depth matches profile.

### Phase 052 — Outcome-ledger feedback into retrieval
- **Steps:** 1. `loadOutcomes` → compute helped-rate per universe domain (attribute via `consciousSessionId` on outcome rows). 2. Weight retrieval by helped-rate (boost ≥0.5, penalize <0.3). 3. Test weights.
- **Modules:** `outcomeStore.ts`, `retrieveUniverseSession`, `api.ts`.
- **Verify:** weighting test; recommendation shifts with outcomes.

### Phase 053 — Mastery unlocks
- **Steps:** 1. Track mastery per session/domain from completed+helped. 2. Recommend next masterable session (not repeats). 3. Test unlock chain.
- **Modules:** mastery module, retrieval.
- **Verify:** unlock progression test.

### Phase 054 — Anti-repetition ("fresh sitting")
- **Steps:** 1. Exclude recently completed session ids (last N=10) from retrieval. 2. Test 20 consecutive draws all distinct.
- **Modules:** `retrieveUniverseSession`, `api.ts`.
- **Verify:** distinctness test.

### Phase 055 — Persona → universe domain
- **Steps:** 1. Map `personaIntent` domain to universe domain. 2. Onboarding persona picker seeds retrieval. 3. Test mapping.
- **Modules:** `personalization.ts`, persona engine.
- **Verify:** mapping test.

### Phase 056 — Genome → session (blueprint preference)
- **Steps:** 1. Use genome theme/domain to prefer universe domain. 2. Test.
- **Modules:** `genome/wire.ts`, retrieval.
- **Verify:** genome preference test.

### Phase 057 — Energy-aware recommendation
- **Steps:** 1. Low energy → beginner/contemplative + calm domains; high → interactive. 2. Test.
- **Modules:** retrieval.
- **Verify:** energy tests.

### Phase 058 — Recommendation explanation ("why this sitting")
- **Steps:** 1. Return `reason` composed from weakest/practice/outcomes. 2. Show on Home card + session intro. 3. Test reason present.
- **Modules:** `recommendUniverseSession`, `Home.tsx`, `SessionUniverse.tsx`.
- **Verify:** reason shown.

### Phase 059 — Offline/first-time personalization
- **Steps:** 1. No Twin → beginner-friendly default domain rotation. 2. Anonymous/guest sessions allowed. 3. Test.
- **Modules:** retrieval, auth/guest.
- **Verify:** guest path works.

### Phase 060 — Block F gate: personalization
- **Steps:** 1. Run brain + retrieval suites. 2. Record: personalization tests green, explanation visible, distinctness.
- **Verify:** green; report.

---

## BLOCK G — Runtime, quality & correctness (Phases 61–70)

### Phase 061 — Full-plan preflight for universe starts
- **Steps:** 1. `startUniverseSession` already builds plans — add preflight call before persist; refuse unsafe. 2. Test.
- **Modules:** `api.ts`, `preflight.ts`.
- **Verify:** unsafe never persists.

### Phase 062 — Offline queue for universe sessions
- **Steps:** 1. Enqueue universe completions offline like generative. 2. Test.
- **Modules:** `offlineQueue.ts`.
- **Verify:** offline completion flushes.

### Phase 063 — Session ingredients attribution
- **Steps:** 1. Ensure `persistActiveSession` writes `session_ingredients` for universe plans (widget ids). 2. Test.
- **Modules:** `api.ts`.
- **Verify:** ingredients rows written.

### Phase 064 — Outcome ledger per universe session
- **Steps:** 1. `recordSittingOutcome` uses `sittingOutcomeTarget` — verify practiceId = session domain + widget; add `consciousSessionId` to outcome row. 2. Test.
- **Modules:** `outcomeStore.ts`, `api.ts`.
- **Verify:** rows carry session id.

### Phase 065 — Completion scoring for universe sittings
- **Steps:** 1. Ensure `score-session-spine`/`session-complete` path handles universe plans (spineId present). 2. Test fallback.
- **Modules:** `api.ts`, `unifiedSessionCompletion.ts`.
- **Verify:** completion works for universe sittings.

### Phase 066 — Deterministic hashing performance
- **Steps:** 1. Benchmark `getUniverseSession`/`listUniverseSessions` (should be <5ms). 2. Add perf guard test. 3. Optimize if needed (cached widget pools).
- **Modules:** `expand.ts`.
- **Verify:** perf test <5ms.

### Phase 067 — Content review workflow
- **Steps:** 1. Admin marks sessions reviewed/approved. 2. `isApproved` flag surfaces in Universe UI. 3. Test.
- **Modules:** admin page, `SessionUniverse.tsx`.
- **Verify:** approval flag flows.

### Phase 068 — Session regression snapshots
- **Steps:** 1. Snapshot 500 canonical sessions (id→hash of content). 2. CI fails on unintended change. 3. Test.
- **Modules:** `expand.ts`, test.
- **Verify:** snapshot drift guard.

### Phase 069 — Error handling & empty states
- **Steps:** 1. Universe page empty/error states; begin failures show toast. 2. Test component states (manual).
- **Modules:** `SessionUniverse.tsx`.
- **Verify:** states render.

### Phase 070 — Block G gate: runtime & quality
- **Steps:** 1. Run all suites; benchmark; verify preflight-on-start and ingredients.
- **Verify:** green; report.

---

## BLOCK H — Surfaces & delivery (Phases 71–80)

### Phase 071 — Home "For you" for all states
- **Steps:** 1. Home card states: no-Twin default, recommendation, error. 2. Test.
- **Modules:** `Home.tsx`.
- **Verify:** 3 states render.

### Phase 072 — Universe browse UX v2
- **Steps:** 1. Grouped domain tiles + continuous scroll + saved filters (URL params). 2. Test params round-trip.
- **Modules:** `SessionUniverse.tsx`.
- **Verify:** filters in URL.

### Phase 073 — Session detail page
- **Steps:** 1. Full detail at `/app/universe/session/:id` (steps, widgets, tracking, progression, related). 2. Test route.
- **Modules:** `SessionDetail.tsx`, `App.tsx`.
- **Verify:** deep link works.

### Phase 074 — "Begin" flows everywhere
- **Steps:** 1. Reuse `startUniverseSession` from detail, card, blog CTA, journey. 2. Test one shared helper.
- **Modules:** `api.ts`, components.
- **Verify:** begin works from 4 surfaces.

### Phase 075 — Programs from the universe
- **Steps:** 1. Compose 7-day programs from mastery paths (Satya first). 2. Test program composition.
- **Modules:** programs engine, `taxonomy.ts`.
- **Verify:** program builds from universe sessions.

### Phase 076 — Universe into Today/Timetable
- **Steps:** 1. Daily rhythm slots pick universe sessions when no practice chosen. 2. Test.
- **Modules:** `useDayPlan`, `DailyTimetable`.
- **Verify:** timetable fills from universe.

### Phase 077 — Sharing a session
- **Steps:** 1. Share card with session id + deep link; no streaks/scores. 2. Test link.
- **Modules:** share component.
- **Verify:** deep link opens session.

### Phase 078 — SEO for top 1k sessions
- **Steps:** 1. Generate `/sessions/:id` static pages (prerender) for top 1k curated. 2. Sitemap + JSON-LD. 3. Test.
- **Modules:** seo:static script.
- **Verify:** 1k static pages in sitemap.

### Phase 079 — Session search page
- **Steps:** 1. Public `/sessions` search page (no auth) with instant CTA. 2. Test.
- **Modules:** `SessionsSearch.tsx`, `App.tsx`.
- **Verify:** search works anon.

### Phase 080 — Block H gate: surfaces
- **Steps:** 1. Verify all surfaces link; SEO pages count; begin flows.
- **Verify:** green; report.

---

## BLOCK I — Scale & infrastructure (Phases 81–90)

### Phase 081 — Blueprint layer (1M blueprints)
- **Steps:** 1. Add `blueprints.ts`: 1M blueprint ids derived from (base × thread-path × variant) with quality filters. 2. `plan._meta.blueprintId`. 3. Test count ≥ 1M and each expands.
- **Modules:** `blueprints.ts`, `plan.ts`.
- **Verify:** 1M blueprints, expandable.

### Phase 082 — Blueprint index in DB
- **Steps:** 1. Migration `session_blueprints` (id, domain, hash, approved). 2. Seed top 100k. 3. Drift check.
- **Modules:** migration, seed script.
- **Verify:** drift 0; seeded.

### Phase 083 — Session instance provenance
- **Steps:** 1. Every started plan stores `blueprintId`, `pathId`, `graphVersion`, `universeVersion`. 2. Analytics count distinct instances. 3. Test.
- **Modules:** `api.ts`, `plan.ts`.
- **Verify:** provenance in every plan.

### Phase 084 — Completion analytics at scale
- **Steps:** 1. Batch `outcome_ledger` inserts; partition by month. 2. Dashboard: completions/day, helped-rate, retention by session. 3. Test queries.
- **Modules:** migration, analytics.
- **Verify:** dashboard renders.

### Phase 085 — Cost per session
- **Steps:** 1. Universe sittings cost ~0 AI — track composer usage share. 2. Reduce AI composer calls by serving universe plans directly. 3. Report.
- **Modules:** `api.ts`, observability.
- **Verify:** AI share < 30%.

### Phase 086 — Latency budget
- **Steps:** 1. Client plan build <50ms; server fallback <500ms p95. 2. Monitor. 3. Optimize.
- **Modules:** perf hooks.
- **Verify:** p95 met.

### Phase 087 — Rate limits & abuse
- **Steps:** 1. Cap session starts/hour; queue offline. 2. Test.
- **Modules:** edge, offline queue.
- **Verify:** limits enforced.

### Phase 088 — A/B recommendation variants
- **Steps:** 1. Two retrieval strategies (weakest vs rotation). 2. Track helped-rate per arm. 3. Report.
- **Modules:** `recommendUniverseSession`.
- **Verify:** A/B data flows.

### Phase 089 — Data retention & privacy
- **Steps:** 1. Outcomes retention window; export/delete flows include universe events. 2. Test.
- **Modules:** privacy flows.
- **Verify:** delete works.

### Phase 090 — Block I gate: scale
- **Steps:** 1. Verify 1M blueprints, provenance, cost/latency/retention reports.
- **Verify:** green; report.

---

## BLOCK J — Growth: 10K → 100K completed sittings (Phases 91–100)

### Phase 091 — North-star metrics
- **Steps:** 1. Track WAP (weekly active practitioners), sessions/practitioner/week, week-4 retention. 2. Dashboard. 3. Test events.
- **Modules:** analytics.
- **Verify:** metrics live.

### Phase 092 — Guest sessions (friction removal)
- **Steps:** 1. Anonymous auth + local-first session; merge on signup. 2. Test.
- **Modules:** auth, `api.ts`.
- **Verify:** guest completes.

### Phase 093 — One-tap landing session
- **Steps:** 1. Landing hero orb → 2-min universe session (guest). 2. Test.
- **Modules:** landing, api.
- **Verify:** landing→session funnel works.

### Phase 094 — Daily rhythm notifications
- **Steps:** 1. Opt-in push for morning/evening universe session. 2. PWA + Capacitor. 3. Test.
- **Modules:** notification engine.
- **Verify:** notification schedules.

### Phase 095 — Localization rollout
- **Steps:** 1. Hindi UI + top-100 sessions. 2. Then 5 regional languages. 3. Test.
- **Modules:** i18n.
- **Verify:** localized funnel.

### Phase 096 — Share & referral
- **Steps:** 1. Share card with `?ref`; referral credits. 2. Test.
- **Modules:** referral.
- **Verify:** referral tracked.

### Phase 097 — Mobile app
- **Steps:** 1. Capacitor build; home-screen quick action; offline sessions. 2. Test.
- **Modules:** capacitor, PWA.
- **Verify:** app installs.

### Phase 098 — B2B / teams
- **Steps:** 1. Team programs from universe (per-employee personalization). 2. Test.
- **Modules:** enterprise.
- **Verify:** team flow.

### Phase 099 — Retention loops (outcome → next)
- **Steps:** 1. Completion → "next best" card (mastery). 2. Weekly recap of change. 3. Test.
- **Modules:** Home, mastery.
- **Verify:** loop closes.

### Phase 100 — 100K completion milestone & retro
- **Steps:** 1. Dashboard shows 100k completed sittings. 2. Write `docs/UNIVERSE_100K_RETRO.md`: what worked, what to prune. 3. Lock the quality bar.
- **Verify:** milestone measured; retro written.

---

## Appendix — canonical files
| Concern | File |
|---|---|
| 100k universe core | `src/lib/session/universe/{types,taxonomy,variants,expand,plan,personalization}.ts` |
| Widgets (1,710+) | `src/lib/session-shell/widgets/*` |
| Human Model dimensions | `src/lib/human/dimensions.ts` |
| Twin / brain | `src/lib/intelligence/*` |
| Session shell / preflight | `src/lib/session-shell/*` |
| UI surfaces | `src/pages/{SessionUniverse,Home,Library}.tsx`, `App.tsx` |
| Plan of record | `docs/SESSION_UNIVERSE_100K.md`, this file |
