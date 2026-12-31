# Analytics ("The Mirror") — 10x Plan

Status: PLAN ONLY. UI/UX stays the same (same Mirror cards, levels, deep-dive tabs).
Practice Universe work (branches `practice-01…07`) is the upstream data source; this
plan turns that data into intelligence.

---

## 1. Audit — What exists today

**Entry:** `/app/analytics` → `src/pages/Analytics.tsx`
- `useMirrorIntelligence` → `useAnalyticsData` + `buildMirror` (`src/lib/mirror`) + V-Level history
  (`v_level_history` table) + insight confirmations.
- `MirrorDashboard` (v2, 43KB) with 4 reading levels:
  **Simple · Explore · Deep Mirror · Research**
- 27 legacy deep-dive tabs (`DEEP_DIVES` in `components/analytics/v2/meta.ts`) opened via
  `LegacyLayer` — loops, patterns, predictive, psyche, archetypes, chakras, cosmos 3D…
- Practice deep dive = `PracticeLevelsRadar` ("12 skills, one map") using the **old**
  `usePracticeLevels()` / `usePracticeMatrix` 12-skill matrix.

**What is missing**
1. Practice Universe evidence (v3, 160 domains) is **not connected** to Analytics at all.
2. Practice Level and V-Level are not clearly separated in one view.
3. No 12-family / 160-domain capability map; no per-domain mastery timeline.
4. No practice streak, consistency, minutes, due reviews, or weekly report.
5. No adaptive "what to do next" insight driven by practice evidence.
6. `PracticeLevelsRadar` is hardcoded 12 skills with `(levels as any)[key]` — fragile.
7. No confidence/sample-size display on insights; no empty states for low data.
8. No export of practice evidence; no live refresh when practice evidence changes.
9. No tests for the analytics model / practice mirror aggregation.

---

## 2. Target — What "Analytics 10x" means

| # | Dimension | Now | Target |
|---|---|---|---|
| 1 | Data connection | practice evidence invisible | `usePracticeMirror` reads v3 evidence + progression + Human Mirror |
| 2 | Family map | 12 legacy skills | **12 families × 160 domains** mastery map |
| 3 | Level view | mixed | per-domain **L0–L5** (Discovery → Mastery), separate from V-Level |
| 4 | Momentum | none | streak, weekly consistency, minutes, 30-day trend, due reviews |
| 5 | Adaptive insight | generic | strongest/weakest family, next unlock, due review, recommended practice |
| 6 | Timeline | sessions/journals only | practice timeline + mastery over time |
| 7 | Reports/export | dashboard only | weekly practice report + JSON/CSV export |
| 8 | Confidence | none | sample size + "not enough evidence" states |
| 9 | Live updates | manual refresh | auto-refresh on evidence change (storage event + focus) |
| 10 | Quality | no model tests | pure aggregation functions fully tested |

**Core rule:** Practice Level is per-domain, stored in practice evidence. V-Level stays the
broader profile. Analytics shows both, never merges them into one number.

---

## 3. Architecture

```
practice evidence v3  ──┐
taxonomy (160 domains) ──┼──► analytics model (pure) ──► usePracticeMirror ──► Mirror UI
progression engine    ──┘        (tests)                  (query/memo)        (cards + deep dive)
human mirror engine  ───┘
```

New pure modules (no React):

- `src/lib/practice/universe/analytics.ts`
  - `familyMastery(evidence)` → per family: domains started, practices done, avg level,
    mastery %, capability score 0–1, sample size
  - `domainMastery(evidence)` → per domain: current level, progress %, next practice
  - `practiceMomentum(evidence, now)` → streak, current week consistency, total minutes,
    30-day trend, last practice date
  - `practiceDistribution(evidence)` → counts by L0–L5 and by family
  - `practiceInsights(evidence)` → strongest/weakest family, due review, unlock-ready,
    next recommended practice
- `src/hooks/usePracticeMirror.ts` → reads `readEvidenceV3()`, recomputes on
  `storage` / `focus`, exposes the model.
- Optional: `sessionLog` in v3 evidence (written by the practice seal flow, chat 25)
  for precise minutes + history.

---

## 4. Chat plan — 9 chats (branch `feat/analytics-01-mirror-10x`)

Each chat = one session = one commit. Every chat ends with typecheck + targeted tests.

| # | Chat scope | Done when |
|---|---|---|
| 1 | `analytics.ts`: family + domain mastery aggregation from v3 evidence & taxonomy (progress, avg level, capability score, sample size) + tests | Deterministic tests with sample evidence |
| 2 | `analytics.ts`: momentum (streak, week consistency, minutes, 30-day trend, due reviews) + distribution by level/family + tests | Momentum tests pass |
| 3 | `analytics.ts`: insights (strongest/weakest family, unlock-ready, due review, next recommended practice) + tests | Insight tests pass |
| 4 | `usePracticeMirror` hook: memoised model + recompute on storage/focus + empty state; dispatch `practice-evidence-updated` event from storage writes | Hook returns live model |
| 5 | Mirror dashboard: new Practice Mastery block — family mastery bars/radar, total practices, streak, level distribution — same card style/levels (Simple shows summary, Research shows sample sizes) | Renders at all 4 levels |
| 6 | Replace `PracticeLevelsRadar` deep dive with 12-family → 160-domain drilldown using new model; legacy data shown only when no v3 evidence | Old 12-skill hardcode removed |
| 7 | Adaptive insight cards on dashboard (strongest/weakest family, next unlock, due review) + deep link to `/app/practice?domain=…&practice=…` | Clicks open the right practice |
| 8 | Timeline + weekly practice report + export evidence as JSON/CSV (existing card patterns) | Export downloads valid data |
| 9 | Polish: confidence labels, low-data empty states, a11y, live refresh, perf, final QA (typecheck/lint/test) | All green |

**Total: 9 chats.** Can run right after the Practice Universe data layer (practice
branches 1–3) lands; dashboard work (chats 5–8) after the Practice UI branch.

---

## 5. Verification

```
npx vitest run src/lib/practice/universe/analytics.test.ts
npm run typecheck   # ratchet
npm run lint
```

Sample evidence fixtures: use `migrateLegacyEvidenceV1ToV3` + hand-built v3 entries
to test streak, mastery, and insights deterministically.
