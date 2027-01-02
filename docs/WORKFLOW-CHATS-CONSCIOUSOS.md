# CONSCIOUSOS — CHAT WORKFLOW

**260 chats across 13 phases.** Each chat is a self-contained prompt for one
Agent Manager session. Run them in order; each chat leaves the repo greener than it found it.

Companion files:
- `docs/PRD-CONSCIOUSOS.md` — the 10,000-line product requirements document.
- `docs/workflow-chats-consciousos.json` — the same list, machine-readable.
- `docs/progress-chats.md` — completion log (append one line per chat).

## How to run a chat

1. Open a new session (Agent Manager worktree recommended).
2. Paste the chat's Prompt block verbatim.
3. The chat ends when its Acceptance block is green.
4. Append the result line to `docs/progress-chats.md`.

## Phase map

| Phase | Chats | Range | Focus | PRD |
|---|---|---|---|---|
| Foundation & repo hygiene | 20 | C-001–C-020 | repo root, scripts/, src/test/, docs/ | §0–§2, §7 |
| Data model & migrations | 20 | C-021–C-040 | supabase/migrations/ | §3, §7.6 |
| Session composer & brain | 20 | C-041–C-060 | supabase/functions/compose-session-v3/, src/lib/session-shell/, src/lib/composer/ | §5.4 |
| Widgets & practice engines | 20 | C-061–C-080 | src/components/session-shell/widgets/, src/lib/session-shell/widgets/ | §5.1–§5.3 |
| Cinematic 3D stage | 20 | C-081–C-100 | src/components/session-shell/v3/, src/components/ambient/three/ | §6, §7.1–§7.3 |
| Journal & life domain | 20 | C-101–C-120 | src/pages/journal/, src/lib/journal/, src/lib/life/ | §6 (journal routes) |
| Knowledge, library & content | 20 | C-121–C-140 | src/pages/Knowledge*, src/lib/knowledge*/, src/lib/content*/, docs/content-library/ | §6 (knowledge routes) |
| Programs, paths & journeys | 20 | C-141–C-160 | src/pages/experience/, src/pages/programs/, src/lib/programs/ | §6 (experience routes) |
| Guide, chat & voice | 20 | C-161–C-180 | supabase/functions/guide-chat/, src/pages/Guide.tsx, src/components/session-shell/SessionGuideChat.tsx | §4 (guide-chat, team-chat), §6 |
| Mirror, analytics & insights | 20 | C-181–C-200 | src/pages/TheMirrorPage.tsx, src/lib/mirror/, src/lib/analytics/, src/lib/intelligence/ | §6 (mirror routes), §7.4 |
| Arcade & games | 20 | C-201–C-220 | src/lib/games/, src/pages/Games.tsx, src/pages/GameLibrary* | §6 (games routes) |
| Enterprise & admin | 20 | C-221–C-240 | src/pages/enterprise/, src/pages/admin/, supabase/functions/enterprise-* | §6 (enterprise, admin routes) |
| QA, security, ops & growth | 20 | C-241–C-260 | supabase/functions/, scripts/, docs/ | §7 |

## Gates

- Gate 1 (after phase FND): lint, tests and build all green on a clean checkout.
- Gate 2 (after DB): every migration applies idempotently and RLS tests pass.
- Gate 3 (after CMP): composer probe returns 200 with a valid plan.
- Gate 4 (after STG): the sitting renders a 3D world, voice and instrument without console errors.
- Gate 5 (after OPS): smoke tests pass on production after deploy.

---

## Foundation & repo hygiene

_PRD: §0–§2, §7 — scope: repo root, scripts/, src/test/, docs/_

### C-001 — AGENTS.md refresh

- **Goal:** Write the project conventions file: app goal, scripts, test command, deploy path.
- **Scope:** `docs/AGENTS.md`
- **Depends on:** —

```text
You are chat C-001 — "AGENTS.md refresh" — in the ConsciousOS build workflow.

Goal: Write the project conventions file: app goal, scripts, test command, deploy path.
Scope: docs/AGENTS.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-001 in docs/workflow-chats-consciousos.json.
Depends on: none (first chat).

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-002 — Env & secrets audit

- **Goal:** List every env var the client and edge functions read; fail builds on missing required keys.
- **Scope:** `docs/env-inventory.md`
- **Depends on:** C-001

```text
You are chat C-002 — "Env & secrets audit" — in the ConsciousOS build workflow.

Goal: List every env var the client and edge functions read; fail builds on missing required keys.
Scope: docs/env-inventory.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-002 in docs/workflow-chats-consciousos.json.
Depends on: C-001.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-003 — Build pipeline guardrails

- **Goal:** Guard the 5-minute build: cache, chunk budget, fail on regression.
- **Scope:** `vite.config.ts`
- **Depends on:** C-002

```text
You are chat C-003 — "Build pipeline guardrails" — in the ConsciousOS build workflow.

Goal: Guard the 5-minute build: cache, chunk budget, fail on regression.
Scope: vite.config.ts
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-003 in docs/workflow-chats-consciousos.json.
Depends on: C-002.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-004 — Test harness baseline

- **Goal:** Make `vitest run` deterministic; measure suite time; quarantine flaky tests.
- **Scope:** `src/test/setup.ts`
- **Depends on:** C-003

```text
You are chat C-004 — "Test harness baseline" — in the ConsciousOS build workflow.

Goal: Make `vitest run` deterministic; measure suite time; quarantine flaky tests.
Scope: src/test/setup.ts
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-004 in docs/workflow-chats-consciousos.json.
Depends on: C-003.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-005 — Design tokens audit

- **Goal:** Audit CSS variables, spacing and colour scales; document the token contract.
- **Scope:** `src/index.css`
- **Depends on:** C-004

```text
You are chat C-005 — "Design tokens audit" — in the ConsciousOS build workflow.

Goal: Audit CSS variables, spacing and colour scales; document the token contract.
Scope: src/index.css
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-005 in docs/workflow-chats-consciousos.json.
Depends on: C-004.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-006 — Route map integrity

- **Goal:** Generate a route table from App.tsx and fail on dead or duplicate paths.
- **Scope:** `scripts/route-map.mjs`
- **Depends on:** C-005

```text
You are chat C-006 — "Route map integrity" — in the ConsciousOS build workflow.

Goal: Generate a route table from App.tsx and fail on dead or duplicate paths.
Scope: scripts/route-map.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-006 in docs/workflow-chats-consciousos.json.
Depends on: C-005.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-007 — Error boundaries & telemetry

- **Goal:** One boundary per route area; errors carry route + stage.
- **Scope:** `src/components/ErrorBoundary.tsx`
- **Depends on:** C-006

```text
You are chat C-007 — "Error boundaries & telemetry" — in the ConsciousOS build workflow.

Goal: One boundary per route area; errors carry route + stage.
Scope: src/components/ErrorBoundary.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-007 in docs/workflow-chats-consciousos.json.
Depends on: C-006.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-008 — Feature flags registry

- **Goal:** Single typed registry for flags with defaults and owners.
- **Scope:** `src/lib/session-shell/featureFlags.ts`
- **Depends on:** C-007

```text
You are chat C-008 — "Feature flags registry" — in the ConsciousOS build workflow.

Goal: Single typed registry for flags with defaults and owners.
Scope: src/lib/session-shell/featureFlags.ts
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-008 in docs/workflow-chats-consciousos.json.
Depends on: C-007.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-009 — Service worker & offline

- **Goal:** Make the PWA shell predictable; stale cache busting on deploy.
- **Scope:** `public/sw.js`
- **Depends on:** C-008

```text
You are chat C-009 — "Service worker & offline" — in the ConsciousOS build workflow.

Goal: Make the PWA shell predictable; stale cache busting on deploy.
Scope: public/sw.js
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-009 in docs/workflow-chats-consciousos.json.
Depends on: C-008.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-010 — Bundle budget

- **Goal:** Set per-chunk budgets for three, vendor and app bundles.
- **Scope:** `scripts/bundle-budget.mjs`
- **Depends on:** C-009

```text
You are chat C-010 — "Bundle budget" — in the ConsciousOS build workflow.

Goal: Set per-chunk budgets for three, vendor and app bundles.
Scope: scripts/bundle-budget.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-010 in docs/workflow-chats-consciousos.json.
Depends on: C-009.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-011 — Accessibility baseline

- **Goal:** Audit landmarks, headings and contrast on the top 20 routes.
- **Scope:** `docs/a11y-baseline.md`
- **Depends on:** C-010

```text
You are chat C-011 — "Accessibility baseline" — in the ConsciousOS build workflow.

Goal: Audit landmarks, headings and contrast on the top 20 routes.
Scope: docs/a11y-baseline.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-011 in docs/workflow-chats-consciousos.json.
Depends on: C-010.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-012 — Motion system

- **Goal:** Document motion durations and reduced-motion policy for every animated component.
- **Scope:** `docs/motion.md`
- **Depends on:** C-011

```text
You are chat C-012 — "Motion system" — in the ConsciousOS build workflow.

Goal: Document motion durations and reduced-motion policy for every animated component.
Scope: docs/motion.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-012 in docs/workflow-chats-consciousos.json.
Depends on: C-011.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-013 — i18n scaffold

- **Goal:** Extract strings from the session shell and composer into one dictionary.
- **Scope:** `src/lib/i18n/`
- **Depends on:** C-012

```text
You are chat C-013 — "i18n scaffold" — in the ConsciousOS build workflow.

Goal: Extract strings from the session shell and composer into one dictionary.
Scope: src/lib/i18n/
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-013 in docs/workflow-chats-consciousos.json.
Depends on: C-012.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-014 — Analytics client v2

- **Goal:** Typed event schema for the whole funnel.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-013

```text
You are chat C-014 — "Analytics client v2" — in the ConsciousOS build workflow.

Goal: Typed event schema for the whole funnel.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-014 in docs/workflow-chats-consciousos.json.
Depends on: C-013.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-015 — Dev tooling index

- **Goal:** One page listing every script in scripts/ with purpose and usage.
- **Scope:** `docs/SCRIPTS.md`
- **Depends on:** C-014

```text
You are chat C-015 — "Dev tooling index" — in the ConsciousOS build workflow.

Goal: One page listing every script in scripts/ with purpose and usage.
Scope: docs/SCRIPTS.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-015 in docs/workflow-chats-consciousos.json.
Depends on: C-014.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-016 — Commit & PR conventions

- **Goal:** Commit message grammar and PR template with test evidence.
- **Scope:** `.github/`
- **Depends on:** C-015

```text
You are chat C-016 — "Commit & PR conventions" — in the ConsciousOS build workflow.

Goal: Commit message grammar and PR template with test evidence.
Scope: .github/
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-016 in docs/workflow-chats-consciousos.json.
Depends on: C-015.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-017 — Dependency upgrade pass

- **Goal:** Bring three/fiber/drei and supabase-js to supported versions.
- **Scope:** `package.json`
- **Depends on:** C-016

```text
You are chat C-017 — "Dependency upgrade pass" — in the ConsciousOS build workflow.

Goal: Bring three/fiber/drei and supabase-js to supported versions.
Scope: package.json
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-017 in docs/workflow-chats-consciousos.json.
Depends on: C-016.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-018 — Dead code pruning

- **Goal:** Remove unused legacy components flagged by the type checker.
- **Scope:** `src/components/`
- **Depends on:** C-017

```text
You are chat C-018 — "Dead code pruning" — in the ConsciousOS build workflow.

Goal: Remove unused legacy components flagged by the type checker.
Scope: src/components/
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-018 in docs/workflow-chats-consciousos.json.
Depends on: C-017.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-019 — Docs index

- **Goal:** Index every doc with owner and freshness date.
- **Scope:** `docs/README.md`
- **Depends on:** C-018

```text
You are chat C-019 — "Docs index" — in the ConsciousOS build workflow.

Goal: Index every doc with owner and freshness date.
Scope: docs/README.md
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-019 in docs/workflow-chats-consciousos.json.
Depends on: C-018.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-020 — Release checklist automation

- **Goal:** One script that runs lint, tests, build and prints the deploy checklist.
- **Scope:** `scripts/release-check.mjs`
- **Depends on:** C-019

```text
You are chat C-020 — "Release checklist automation" — in the ConsciousOS build workflow.

Goal: One script that runs lint, tests, build and prints the deploy checklist.
Scope: scripts/release-check.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§0–§2, §7) and the entry C-020 in docs/workflow-chats-consciousos.json.
Depends on: C-019.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Data model & migrations

_PRD: §3, §7.6 — scope: supabase/migrations/_

### C-021 — Profile table hardening

- **Goal:** Re-verify every column read by user-context exists and has safe defaults.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-020

```text
You are chat C-021 — "Profile table hardening" — in the ConsciousOS build workflow.

Goal: Re-verify every column read by user-context exists and has safe defaults.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-021 in docs/workflow-chats-consciousos.json.
Depends on: C-020.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-022 — Sessions ledger normalisation

- **Goal:** One canonical sessions schema with lifecycle timestamps.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-021

```text
You are chat C-022 — "Sessions ledger normalisation" — in the ConsciousOS build workflow.

Goal: One canonical sessions schema with lifecycle timestamps.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-022 in docs/workflow-chats-consciousos.json.
Depends on: C-021.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-023 — Step telemetry schema

- **Goal:** Per-step records: kind, widget, seconds, outcome, skip reason.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-022

```text
You are chat C-023 — "Step telemetry schema" — in the ConsciousOS build workflow.

Goal: Per-step records: kind, widget, seconds, outcome, skip reason.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-023 in docs/workflow-chats-consciousos.json.
Depends on: C-022.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-024 — Memory graph audit

- **Goal:** Verify memory tables, embeddings and match_user_memories RPC.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-023

```text
You are chat C-024 — "Memory graph audit" — in the ConsciousOS build workflow.

Goal: Verify memory tables, embeddings and match_user_memories RPC.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-024 in docs/workflow-chats-consciousos.json.
Depends on: C-023.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-025 — RLS policy matrix

- **Goal:** Prove every user table is owner-scoped with tests.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-024

```text
You are chat C-025 — "RLS policy matrix" — in the ConsciousOS build workflow.

Goal: Prove every user table is owner-scoped with tests.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-025 in docs/workflow-chats-consciousos.json.
Depends on: C-024.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-026 — Migration idempotency

- **Goal:** Every migration re-runnable with IF NOT EXISTS guards.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-025

```text
You are chat C-026 — "Migration idempotency" — in the ConsciousOS build workflow.

Goal: Every migration re-runnable with IF NOT EXISTS guards.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-026 in docs/workflow-chats-consciousos.json.
Depends on: C-025.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-027 — Hot-path indexes

- **Goal:** Indexes for composer reads: profile, loops, recent sessions.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-026

```text
You are chat C-027 — "Hot-path indexes" — in the ConsciousOS build workflow.

Goal: Indexes for composer reads: profile, loops, recent sessions.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-027 in docs/workflow-chats-consciousos.json.
Depends on: C-026.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-028 — Retention & deletion

- **Goal:** Define and implement delete/archive policy per table.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-027

```text
You are chat C-028 — "Retention & deletion" — in the ConsciousOS build workflow.

Goal: Define and implement delete/archive policy per table.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-028 in docs/workflow-chats-consciousos.json.
Depends on: C-027.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-029 — Outbox scheduler tables

- **Goal:** Apply and verify the pending outbox migration.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-028

```text
You are chat C-029 — "Outbox scheduler tables" — in the ConsciousOS build workflow.

Goal: Apply and verify the pending outbox migration.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-029 in docs/workflow-chats-consciousos.json.
Depends on: C-028.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-030 — State snapshots

- **Goal:** Apply and verify the pending state snapshot migration.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-029

```text
You are chat C-030 — "State snapshots" — in the ConsciousOS build workflow.

Goal: Apply and verify the pending state snapshot migration.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-030 in docs/workflow-chats-consciousos.json.
Depends on: C-029.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-031 — Rate limit counters

- **Goal:** Apply and verify rate-limit counter migration.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-030

```text
You are chat C-031 — "Rate limit counters" — in the ConsciousOS build workflow.

Goal: Apply and verify rate-limit counter migration.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-031 in docs/workflow-chats-consciousos.json.
Depends on: C-030.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-032 — Mirror states

- **Goal:** Apply and verify mirror state migration.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-031

```text
You are chat C-032 — "Mirror states" — in the ConsciousOS build workflow.

Goal: Apply and verify mirror state migration.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-032 in docs/workflow-chats-consciousos.json.
Depends on: C-031.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-033 — Behavioural loops & karma

- **Goal:** Apply and verify the loops migration and wire readers.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-032

```text
You are chat C-033 — "Behavioural loops & karma" — in the ConsciousOS build workflow.

Goal: Apply and verify the loops migration and wire readers.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-033 in docs/workflow-chats-consciousos.json.
Depends on: C-032.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-034 — Corrections & consent

- **Goal:** Apply and verify the consent migration.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-033

```text
You are chat C-034 — "Corrections & consent" — in the ConsciousOS build workflow.

Goal: Apply and verify the consent migration.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-034 in docs/workflow-chats-consciousos.json.
Depends on: C-033.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-035 — Experience sessions

- **Goal:** Apply and verify the experience session table.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-034

```text
You are chat C-035 — "Experience sessions" — in the ConsciousOS build workflow.

Goal: Apply and verify the experience session table.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-035 in docs/workflow-chats-consciousos.json.
Depends on: C-034.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-036 — Widget telemetry rollups

- **Goal:** Hourly rollup view for widget completions.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-035

```text
You are chat C-036 — "Widget telemetry rollups" — in the ConsciousOS build workflow.

Goal: Hourly rollup view for widget completions.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-036 in docs/workflow-chats-consciousos.json.
Depends on: C-035.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-037 — Chakra & loop dimensions

- **Goal:** Normalise dimension tables and seed values.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-036

```text
You are chat C-037 — "Chakra & loop dimensions" — in the ConsciousOS build workflow.

Goal: Normalise dimension tables and seed values.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-037 in docs/workflow-chats-consciousos.json.
Depends on: C-036.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-038 — Programs & curriculum

- **Goal:** Program, day, task tables with progress constraints.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-037

```text
You are chat C-038 — "Programs & curriculum" — in the ConsciousOS build workflow.

Goal: Program, day, task tables with progress constraints.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-038 in docs/workflow-chats-consciousos.json.
Depends on: C-037.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-039 — Enterprise tenant isolation

- **Goal:** Tenant column, policy and cross-tenant deny tests.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-038

```text
You are chat C-039 — "Enterprise tenant isolation" — in the ConsciousOS build workflow.

Goal: Tenant column, policy and cross-tenant deny tests.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-039 in docs/workflow-chats-consciousos.json.
Depends on: C-038.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-040 — Analytics materialised views

- **Goal:** MVs for retention, completion and cost dashboards.
- **Scope:** `supabase/migrations/`
- **Depends on:** C-039

```text
You are chat C-040 — "Analytics materialised views" — in the ConsciousOS build workflow.

Goal: MVs for retention, completion and cost dashboards.
Scope: supabase/migrations/
Read first: docs/PRD-CONSCIOUSOS.md (§3, §7.6) and the entry C-040 in docs/workflow-chats-consciousos.json.
Depends on: C-039.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Session composer & brain

_PRD: §5.4 — scope: supabase/functions/compose-session-v3/, src/lib/session-shell/, src/lib/composer/_

### C-041 — Composer contract tests

- **Goal:** Pin the response shape and fail loudly on drift.
- **Scope:** `supabase/functions/compose-session-v3/`
- **Depends on:** C-040

```text
You are chat C-041 — "Composer contract tests" — in the ConsciousOS build workflow.

Goal: Pin the response shape and fail loudly on drift.
Scope: supabase/functions/compose-session-v3/
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-041 in docs/workflow-chats-consciousos.json.
Depends on: C-040.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-042 — Schema-drift guardrails

- **Goal:** Fail compose with a named missing-column error message.
- **Scope:** `supabase/functions/_shared/user-context.ts`
- **Depends on:** C-041

```text
You are chat C-042 — "Schema-drift guardrails" — in the ConsciousOS build workflow.

Goal: Fail compose with a named missing-column error message.
Scope: supabase/functions/_shared/user-context.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-042 in docs/workflow-chats-consciousos.json.
Depends on: C-041.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-043 — Skeleton lock contract

- **Goal:** Engine skeleton wins over model output; test step count restoration.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-042

```text
You are chat C-043 — "Skeleton lock contract" — in the ConsciousOS build workflow.

Goal: Engine skeleton wins over model output; test step count restoration.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-043 in docs/workflow-chats-consciousos.json.
Depends on: C-042.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-044 — Council selection quality

- **Goal:** Council voices must be grounded in signals, not random.
- **Scope:** `src/lib/composer/`
- **Depends on:** C-043

```text
You are chat C-044 — "Council selection quality" — in the ConsciousOS build workflow.

Goal: Council voices must be grounded in signals, not random.
Scope: src/lib/composer/
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-044 in docs/workflow-chats-consciousos.json.
Depends on: C-043.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-045 — Need engine & prescription

- **Goal:** Wire need → dose → protocol into the composer prompt.
- **Scope:** `src/lib/needEngine/`
- **Depends on:** C-044

```text
You are chat C-045 — "Need engine & prescription" — in the ConsciousOS build workflow.

Goal: Wire need → dose → protocol into the composer prompt.
Scope: src/lib/needEngine/
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-045 in docs/workflow-chats-consciousos.json.
Depends on: C-044.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-046 — Novelty filter tuning

- **Goal:** Threshold and window; measure repeat rate in production.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-045

```text
You are chat C-046 — "Novelty filter tuning" — in the ConsciousOS build workflow.

Goal: Threshold and window; measure repeat rate in production.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-046 in docs/workflow-chats-consciousos.json.
Depends on: C-045.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-047 — Retry & backoff policy

- **Goal:** One corrective retry, then surface the reason.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-046

```text
You are chat C-047 — "Retry & backoff policy" — in the ConsciousOS build workflow.

Goal: One corrective retry, then surface the reason.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-047 in docs/workflow-chats-consciousos.json.
Depends on: C-046.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-048 — Prompt budget accounting

- **Goal:** Token ceilings per block and truncation rules.
- **Scope:** `src/lib/composer/`
- **Depends on:** C-047

```text
You are chat C-048 — "Prompt budget accounting" — in the ConsciousOS build workflow.

Goal: Token ceilings per block and truncation rules.
Scope: src/lib/composer/
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-048 in docs/workflow-chats-consciousos.json.
Depends on: C-047.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-049 — Composer telemetry dashboard

- **Goal:** Latency, failure reason and cost per compose.
- **Scope:** `Admin dashboard`
- **Depends on:** C-048

```text
You are chat C-049 — "Composer telemetry dashboard" — in the ConsciousOS build workflow.

Goal: Latency, failure reason and cost per compose.
Scope: Admin dashboard
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-049 in docs/workflow-chats-consciousos.json.
Depends on: C-048.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-050 — Step kind coverage

- **Goal:** Every kind in ALLOWED_KINDS resolves a widget in all paths.
- **Scope:** `src/lib/session-shell/stepWidgets.ts`
- **Depends on:** C-049

```text
You are chat C-050 — "Step kind coverage" — in the ConsciousOS build workflow.

Goal: Every kind in ALLOWED_KINDS resolves a widget in all paths.
Scope: src/lib/session-shell/stepWidgets.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-050 in docs/workflow-chats-consciousos.json.
Depends on: C-049.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-051 — Fit gate regression

- **Goal:** Kinds never resolve a mismatched engine.
- **Scope:** `src/test/widgetFit.test.ts`
- **Depends on:** C-050

```text
You are chat C-051 — "Fit gate regression" — in the ConsciousOS build workflow.

Goal: Kinds never resolve a mismatched engine.
Scope: src/test/widgetFit.test.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-051 in docs/workflow-chats-consciousos.json.
Depends on: C-050.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-052 — Widget spec v1 validation

- **Goal:** Reject invalid specs before render.
- **Scope:** `src/lib/session-shell/widgets/spec.ts`
- **Depends on:** C-051

```text
You are chat C-052 — "Widget spec v1 validation" — in the ConsciousOS build workflow.

Goal: Reject invalid specs before render.
Scope: src/lib/session-shell/widgets/spec.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-052 in docs/workflow-chats-consciousos.json.
Depends on: C-051.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-053 — No-AI fallback path

- **Goal:** Deterministic plan when the model is down.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-052

```text
You are chat C-053 — "No-AI fallback path" — in the ConsciousOS build workflow.

Goal: Deterministic plan when the model is down.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-053 in docs/workflow-chats-consciousos.json.
Depends on: C-052.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-054 — Multi-language compose

- **Goal:** Language directive reaches every text field.
- **Scope:** `supabase/functions/_shared/language.ts`
- **Depends on:** C-053

```text
You are chat C-054 — "Multi-language compose" — in the ConsciousOS build workflow.

Goal: Language directive reaches every text field.
Scope: supabase/functions/_shared/language.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-054 in docs/workflow-chats-consciousos.json.
Depends on: C-053.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-055 — Time budget scaling

- **Goal:** Minute budget drives step count and durations.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-054

```text
You are chat C-055 — "Time budget scaling" — in the ConsciousOS build workflow.

Goal: Minute budget drives step count and durations.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-055 in docs/workflow-chats-consciousos.json.
Depends on: C-054.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-056 — Intent parsing & crisis gate

- **Goal:** Crisis intent short-circuits before any model call.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-055

```text
You are chat C-056 — "Intent parsing & crisis gate" — in the ConsciousOS build workflow.

Goal: Crisis intent short-circuits before any model call.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-056 in docs/workflow-chats-consciousos.json.
Depends on: C-055.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-057 — Memory callback quality

- **Goal:** Intro references the last sitting without quoting it.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-056

```text
You are chat C-057 — "Memory callback quality" — in the ConsciousOS build workflow.

Goal: Intro references the last sitting without quoting it.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-057 in docs/workflow-chats-consciousos.json.
Depends on: C-056.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-058 — Theme honouring

- **Goal:** Today's living theme constrains the composed arc.
- **Scope:** `compose-session-v3/index.ts`
- **Depends on:** C-057

```text
You are chat C-058 — "Theme honouring" — in the ConsciousOS build workflow.

Goal: Today's living theme constrains the composed arc.
Scope: compose-session-v3/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-058 in docs/workflow-chats-consciousos.json.
Depends on: C-057.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-059 — Golden eval harness

- **Goal:** 12 golden prompts with assertions, run in CI.
- **Scope:** `scripts/eval-composer.mjs`
- **Depends on:** C-058

```text
You are chat C-059 — "Golden eval harness" — in the ConsciousOS build workflow.

Goal: 12 golden prompts with assertions, run in CI.
Scope: scripts/eval-composer.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-059 in docs/workflow-chats-consciousos.json.
Depends on: C-058.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-060 — Cost & latency budget

- **Goal:** Enforce and report per-compose cost ceilings.
- **Scope:** `supabase/functions/_shared/ai-billing.ts`
- **Depends on:** C-059

```text
You are chat C-060 — "Cost & latency budget" — in the ConsciousOS build workflow.

Goal: Enforce and report per-compose cost ceilings.
Scope: supabase/functions/_shared/ai-billing.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.4) and the entry C-060 in docs/workflow-chats-consciousos.json.
Depends on: C-059.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Widgets & practice engines

_PRD: §5.1–§5.3 — scope: src/components/session-shell/widgets/, src/lib/session-shell/widgets/_

### C-061 — Catalog integrity

- **Goal:** Every catalog row resolves; no orphan widget ids.
- **Scope:** `src/lib/session-shell/widgets/catalog.ts`
- **Depends on:** C-060

```text
You are chat C-061 — "Catalog integrity" — in the ConsciousOS build workflow.

Goal: Every catalog row resolves; no orphan widget ids.
Scope: src/lib/session-shell/widgets/catalog.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-061 in docs/workflow-chats-consciousos.json.
Depends on: C-060.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-062 — Breath engine polish

- **Goal:** 3D breathing orb inside the stage, phase text on the voice.
- **Scope:** `src/components/session-shell/widgets/BreathingOrb.tsx`
- **Depends on:** C-061

```text
You are chat C-062 — "Breath engine polish" — in the ConsciousOS build workflow.

Goal: 3D breathing orb inside the stage, phase text on the voice.
Scope: src/components/session-shell/widgets/BreathingOrb.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-062 in docs/workflow-chats-consciousos.json.
Depends on: C-061.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-063 — Japa counter polish

- **Goal:** Mala counter with haptics and progress ring.
- **Scope:** `src/components/session-shell/widgets/JapCounter.tsx`
- **Depends on:** C-062

```text
You are chat C-063 — "Japa counter polish" — in the ConsciousOS build workflow.

Goal: Mala counter with haptics and progress ring.
Scope: src/components/session-shell/widgets/JapCounter.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-063 in docs/workflow-chats-consciousos.json.
Depends on: C-062.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-064 — Writing surface polish

- **Goal:** Distraction-free writing with seal dock inside the instrument.
- **Scope:** `src/components/session-shell/widgets/WritingWidget.tsx`
- **Depends on:** C-063

```text
You are chat C-064 — "Writing surface polish" — in the ConsciousOS build workflow.

Goal: Distraction-free writing with seal dock inside the instrument.
Scope: src/components/session-shell/widgets/WritingWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-064 in docs/workflow-chats-consciousos.json.
Depends on: C-063.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-065 — Observation engine polish

- **Goal:** Tap-to-log attention counter styled for the stage.
- **Scope:** `src/components/session-shell/widgets/ObservationScreen.tsx`
- **Depends on:** C-064

```text
You are chat C-065 — "Observation engine polish" — in the ConsciousOS build workflow.

Goal: Tap-to-log attention counter styled for the stage.
Scope: src/components/session-shell/widgets/ObservationScreen.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-065 in docs/workflow-chats-consciousos.json.
Depends on: C-064.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-066 — Body map engine polish

- **Goal:** Interactive body map, region hover and selection.
- **Scope:** `src/components/session-shell/widgets/BodyMapWidget.tsx`
- **Depends on:** C-065

```text
You are chat C-066 — "Body map engine polish" — in the ConsciousOS build workflow.

Goal: Interactive body map, region hover and selection.
Scope: src/components/session-shell/widgets/BodyMapWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-066 in docs/workflow-chats-consciousos.json.
Depends on: C-065.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-067 — Timer & seal polish

- **Goal:** Hold-to-seal timer with calm countdown.
- **Scope:** `src/components/session-shell/widgets/TimerWidget.tsx`
- **Depends on:** C-066

```text
You are chat C-067 — "Timer & seal polish" — in the ConsciousOS build workflow.

Goal: Hold-to-seal timer with calm countdown.
Scope: src/components/session-shell/widgets/TimerWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-067 in docs/workflow-chats-consciousos.json.
Depends on: C-066.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-068 — Selection & reflection polish

- **Goal:** Option cards and reflection input inside the instrument.
- **Scope:** `src/components/session-shell/widgets/SelectionCards.tsx`
- **Depends on:** C-067

```text
You are chat C-068 — "Selection & reflection polish" — in the ConsciousOS build workflow.

Goal: Option cards and reflection input inside the instrument.
Scope: src/components/session-shell/widgets/SelectionCards.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-068 in docs/workflow-chats-consciousos.json.
Depends on: C-067.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-069 — Audio & ambient polish

- **Goal:** Tone player with volume fades and a stop affordance.
- **Scope:** `src/components/session-shell/widgets/AmbientToneWidget.tsx`
- **Depends on:** C-068

```text
You are chat C-069 — "Audio & ambient polish" — in the ConsciousOS build workflow.

Goal: Tone player with volume fades and a stop affordance.
Scope: src/components/session-shell/widgets/AmbientToneWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-069 in docs/workflow-chats-consciousos.json.
Depends on: C-068.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-070 — Visualization polish

- **Goal:** Guided visualisation script with timed beats.
- **Scope:** `src/components/session-shell/widgets/VisualizationCanvas.tsx`
- **Depends on:** C-069

```text
You are chat C-070 — "Visualization polish" — in the ConsciousOS build workflow.

Goal: Guided visualisation script with timed beats.
Scope: src/components/session-shell/widgets/VisualizationCanvas.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-070 in docs/workflow-chats-consciousos.json.
Depends on: C-069.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-071 — Movement & walk polish

- **Goal:** Step counter and pace cues for walking engines.
- **Scope:** `src/components/session-shell/widgets-rich/WalkWidget.tsx`
- **Depends on:** C-070

```text
You are chat C-071 — "Movement & walk polish" — in the ConsciousOS build workflow.

Goal: Step counter and pace cues for walking engines.
Scope: src/components/session-shell/widgets-rich/WalkWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-071 in docs/workflow-chats-consciousos.json.
Depends on: C-070.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-072 — Emotion & gratitude polish

- **Goal:** Emotion wheel, gratitude entries with edit.
- **Scope:** `src/components/session-shell/widgets/EmotionWheel.tsx`
- **Depends on:** C-071

```text
You are chat C-072 — "Emotion & gratitude polish" — in the ConsciousOS build workflow.

Goal: Emotion wheel, gratitude entries with edit.
Scope: src/components/session-shell/widgets/EmotionWheel.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-072 in docs/workflow-chats-consciousos.json.
Depends on: C-071.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-073 — Inquiry polish

- **Goal:** Self-inquiry chain with neti-neti flow.
- **Scope:** `src/components/session-shell/widgets/InquiryScreen.tsx`
- **Depends on:** C-072

```text
You are chat C-073 — "Inquiry polish" — in the ConsciousOS build workflow.

Goal: Self-inquiry chain with neti-neti flow.
Scope: src/components/session-shell/widgets/InquiryScreen.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-073 in docs/workflow-chats-consciousos.json.
Depends on: C-072.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-074 — GenericStepWidget parity

- **Goal:** Every spec block renders identically to catalog engines.
- **Scope:** `src/components/session-shell/widgets/GenericStepWidget.tsx`
- **Depends on:** C-073

```text
You are chat C-074 — "GenericStepWidget parity" — in the ConsciousOS build workflow.

Goal: Every spec block renders identically to catalog engines.
Scope: src/components/session-shell/widgets/GenericStepWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-074 in docs/workflow-chats-consciousos.json.
Depends on: C-073.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-075 — Stage mode chrome parity

- **Goal:** No widget re-introduces a card or duplicate title in stage mode.
- **Scope:** `src/components/session-shell/widgets/StepWidget.tsx`
- **Depends on:** C-074

```text
You are chat C-075 — "Stage mode chrome parity" — in the ConsciousOS build workflow.

Goal: No widget re-introduces a card or duplicate title in stage mode.
Scope: src/components/session-shell/widgets/StepWidget.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-075 in docs/workflow-chats-consciousos.json.
Depends on: C-074.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-076 — Completion & telemetry

- **Goal:** Completion callbacks carry duration, quality and summary.
- **Scope:** `src/lib/session-shell/widgets/telemetry.ts`
- **Depends on:** C-075

```text
You are chat C-076 — "Completion & telemetry" — in the ConsciousOS build workflow.

Goal: Completion callbacks carry duration, quality and summary.
Scope: src/lib/session-shell/widgets/telemetry.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-076 in docs/workflow-chats-consciousos.json.
Depends on: C-075.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-077 — Widget accessibility

- **Goal:** Roles, labels and keyboard for every engine.
- **Scope:** `src/components/session-shell/widgets/`
- **Depends on:** C-076

```text
You are chat C-077 — "Widget accessibility" — in the ConsciousOS build workflow.

Goal: Roles, labels and keyboard for every engine.
Scope: src/components/session-shell/widgets/
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-077 in docs/workflow-chats-consciousos.json.
Depends on: C-076.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-078 — Widget reduced motion

- **Goal:** Every animated engine collapses under reduced motion.
- **Scope:** `src/components/session-shell/widgets/`
- **Depends on:** C-077

```text
You are chat C-078 — "Widget reduced motion" — in the ConsciousOS build workflow.

Goal: Every animated engine collapses under reduced motion.
Scope: src/components/session-shell/widgets/
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-078 in docs/workflow-chats-consciousos.json.
Depends on: C-077.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-079 — Widget copy audit

- **Goal:** No scores, no streaks, imperative titles.
- **Scope:** `src/lib/session-shell/widgets/copy.ts`
- **Depends on:** C-078

```text
You are chat C-079 — "Widget copy audit" — in the ConsciousOS build workflow.

Goal: No scores, no streaks, imperative titles.
Scope: src/lib/session-shell/widgets/copy.ts
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-079 in docs/workflow-chats-consciousos.json.
Depends on: C-078.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-080 — Widget QA matrix

- **Goal:** One test per engine: mount, complete, skip, unmount.
- **Scope:** `src/test/`
- **Depends on:** C-079

```text
You are chat C-080 — "Widget QA matrix" — in the ConsciousOS build workflow.

Goal: One test per engine: mount, complete, skip, unmount.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§5.1–§5.3) and the entry C-080 in docs/workflow-chats-consciousos.json.
Depends on: C-079.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Cinematic 3D stage

_PRD: §6, §7.1–§7.3 — scope: src/components/session-shell/v3/, src/components/ambient/three/_

### C-081 — World mapping coverage

- **Goal:** Every kind and family resolves a registered world.
- **Scope:** `src/components/session-shell/v3/stageWorlds.ts`
- **Depends on:** C-080

```text
You are chat C-081 — "World mapping coverage" — in the ConsciousOS build workflow.

Goal: Every kind and family resolves a registered world.
Scope: src/components/session-shell/v3/stageWorlds.ts
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-081 in docs/workflow-chats-consciousos.json.
Depends on: C-080.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-082 — World crossfade

- **Goal:** Scene changes crossfade between thresholds.
- **Scope:** `src/components/session-shell/v3/StageWorld.tsx`
- **Depends on:** C-081

```text
You are chat C-082 — "World crossfade" — in the ConsciousOS build workflow.

Goal: Scene changes crossfade between thresholds.
Scope: src/components/session-shell/v3/StageWorld.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-082 in docs/workflow-chats-consciousos.json.
Depends on: C-081.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-083 — SceneVoice pacing

- **Goal:** Beat timing scales with step duration; tap to advance.
- **Scope:** `src/components/session-shell/v3/SceneVoice.tsx`
- **Depends on:** C-082

```text
You are chat C-083 — "SceneVoice pacing" — in the ConsciousOS build workflow.

Goal: Beat timing scales with step duration; tap to advance.
Scope: src/components/session-shell/v3/SceneVoice.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-083 in docs/workflow-chats-consciousos.json.
Depends on: C-082.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-084 — GlassInstrument polish

- **Goal:** Tilt, bevel and legibility in all themes.
- **Scope:** `src/components/session-shell/v3/GlassInstrument.tsx`
- **Depends on:** C-083

```text
You are chat C-084 — "GlassInstrument polish" — in the ConsciousOS build workflow.

Goal: Tilt, bevel and legibility in all themes.
Scope: src/components/session-shell/v3/GlassInstrument.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-084 in docs/workflow-chats-consciousos.json.
Depends on: C-083.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-085 — Film strip & dock

- **Goal:** Label-free dots with accessible names; idle fade.
- **Scope:** `src/components/session-shell/v3/FilmStrip.tsx`
- **Depends on:** C-084

```text
You are chat C-085 — "Film strip & dock" — in the ConsciousOS build workflow.

Goal: Label-free dots with accessible names; idle fade.
Scope: src/components/session-shell/v3/FilmStrip.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-085 in docs/workflow-chats-consciousos.json.
Depends on: C-084.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-086 — Crossing beat polish

- **Goal:** A short breath between thresholds; skip on tap.
- **Scope:** `src/components/session-shell/v3/CrossingBeat.tsx`
- **Depends on:** C-085

```text
You are chat C-086 — "Crossing beat polish" — in the ConsciousOS build workflow.

Goal: A short breath between thresholds; skip on tap.
Scope: src/components/session-shell/v3/CrossingBeat.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-086 in docs/workflow-chats-consciousos.json.
Depends on: C-085.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-087 — Closing scene credits

- **Goal:** Credits list every crossed threshold.
- **Scope:** `src/components/session-shell/v3/ClosingScene.tsx`
- **Depends on:** C-086

```text
You are chat C-087 — "Closing scene credits" — in the ConsciousOS build workflow.

Goal: Credits list every crossed threshold.
Scope: src/components/session-shell/v3/ClosingScene.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-087 in docs/workflow-chats-consciousos.json.
Depends on: C-086.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-088 — Overture polish

- **Goal:** Title card, path film-strip, one Begin.
- **Scope:** `src/components/session-shell/v3/OvertureScene.tsx`
- **Depends on:** C-087

```text
You are chat C-088 — "Overture polish" — in the ConsciousOS build workflow.

Goal: Title card, path film-strip, one Begin.
Scope: src/components/session-shell/v3/OvertureScene.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-088 in docs/workflow-chats-consciousos.json.
Depends on: C-087.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-089 — Chapter card

- **Goal:** Full-cover threshold card with letterbox.
- **Scope:** `src/components/session-shell/CinematicStage.tsx`
- **Depends on:** C-088

```text
You are chat C-089 — "Chapter card" — in the ConsciousOS build workflow.

Goal: Full-cover threshold card with letterbox.
Scope: src/components/session-shell/CinematicStage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-089 in docs/workflow-chats-consciousos.json.
Depends on: C-088.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-090 — Hold-to-begin gesture

- **Goal:** Seal control with progress ring and keyboard path.
- **Scope:** `src/components/session-shell/v3/HoldToSeal.tsx`
- **Depends on:** C-089

```text
You are chat C-090 — "Hold-to-begin gesture" — in the ConsciousOS build workflow.

Goal: Seal control with progress ring and keyboard path.
Scope: src/components/session-shell/v3/HoldToSeal.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-090 in docs/workflow-chats-consciousos.json.
Depends on: C-089.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-091 — Stage audio cues

- **Goal:** Optional soft cue on threshold open and seal.
- **Scope:** `src/lib/session-shell/ambientSession.ts`
- **Depends on:** C-090

```text
You are chat C-091 — "Stage audio cues" — in the ConsciousOS build workflow.

Goal: Optional soft cue on threshold open and seal.
Scope: src/lib/session-shell/ambientSession.ts
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-091 in docs/workflow-chats-consciousos.json.
Depends on: C-090.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-092 — Mobile stage layout

- **Goal:** Safe areas, thumb reach and no scroll traps at 360px.
- **Scope:** `src/components/session-shell/v3/StepStageV3.tsx`
- **Depends on:** C-091

```text
You are chat C-092 — "Mobile stage layout" — in the ConsciousOS build workflow.

Goal: Safe areas, thumb reach and no scroll traps at 360px.
Scope: src/components/session-shell/v3/StepStageV3.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-092 in docs/workflow-chats-consciousos.json.
Depends on: C-091.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-093 — Stage performance budget

- **Goal:** Frame budget for the 3D world; pause when hidden.
- **Scope:** `StageWorld.tsx`
- **Depends on:** C-092

```text
You are chat C-093 — "Stage performance budget" — in the ConsciousOS build workflow.

Goal: Frame budget for the 3D world; pause when hidden.
Scope: StageWorld.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-093 in docs/workflow-chats-consciousos.json.
Depends on: C-092.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-094 — Stage 3D fallbacks

- **Goal:** Gradient fallback on GPU error or reduced motion.
- **Scope:** `StageWorld.tsx`
- **Depends on:** C-093

```text
You are chat C-094 — "Stage 3D fallbacks" — in the ConsciousOS build workflow.

Goal: Gradient fallback on GPU error or reduced motion.
Scope: StageWorld.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-094 in docs/workflow-chats-consciousos.json.
Depends on: C-093.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-095 — Stage reduced motion

- **Goal:** Static still states for every scene.
- **Scope:** `src/components/session-shell/`
- **Depends on:** C-094

```text
You are chat C-095 — "Stage reduced motion" — in the ConsciousOS build workflow.

Goal: Static still states for every scene.
Scope: src/components/session-shell/
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-095 in docs/workflow-chats-consciousos.json.
Depends on: C-094.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-096 — Stage keyboard navigation

- **Goal:** HUD, instrument and dock reachable by keyboard.
- **Scope:** `StepStageV3.tsx`
- **Depends on:** C-095

```text
You are chat C-096 — "Stage keyboard navigation" — in the ConsciousOS build workflow.

Goal: HUD, instrument and dock reachable by keyboard.
Scope: StepStageV3.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-096 in docs/workflow-chats-consciousos.json.
Depends on: C-095.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-097 — Stage focus order

- **Goal:** Heading focus on threshold open; no focus traps.
- **Scope:** `StepStageV3.tsx`
- **Depends on:** C-096

```text
You are chat C-097 — "Stage focus order" — in the ConsciousOS build workflow.

Goal: Heading focus on threshold open; no focus traps.
Scope: StepStageV3.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-097 in docs/workflow-chats-consciousos.json.
Depends on: C-096.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-098 — Stage error states

- **Goal:** Compose timeout and failure screens with retry.
- **Scope:** `ComposeScene.tsx`
- **Depends on:** C-097

```text
You are chat C-098 — "Stage error states" — in the ConsciousOS build workflow.

Goal: Compose timeout and failure screens with retry.
Scope: ComposeScene.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-098 in docs/workflow-chats-consciousos.json.
Depends on: C-097.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-099 — Stage resume

- **Goal:** Reload mid-sitting restores the same world and step.
- **Scope:** `src/lib/session-shell/sessionContinuity.ts`
- **Depends on:** C-098

```text
You are chat C-099 — "Stage resume" — in the ConsciousOS build workflow.

Goal: Reload mid-sitting restores the same world and step.
Scope: src/lib/session-shell/sessionContinuity.ts
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-099 in docs/workflow-chats-consciousos.json.
Depends on: C-098.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-100 — Visual regression harness

- **Goal:** Screenshot the stage at three breakpoints in CI.
- **Scope:** `scripts/visual-regression.mjs`
- **Depends on:** C-099

```text
You are chat C-100 — "Visual regression harness" — in the ConsciousOS build workflow.

Goal: Screenshot the stage at three breakpoints in CI.
Scope: scripts/visual-regression.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§6, §7.1–§7.3) and the entry C-100 in docs/workflow-chats-consciousos.json.
Depends on: C-099.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Journal & life domain

_PRD: §6 (journal routes) — scope: src/pages/journal/, src/lib/journal/, src/lib/life/_

### C-101 — Journal capture

- **Goal:** Quick capture with offline queue.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-100

```text
You are chat C-101 — "Journal capture" — in the ConsciousOS build workflow.

Goal: Quick capture with offline queue.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-101 in docs/workflow-chats-consciousos.json.
Depends on: C-100.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-102 — Diary timeline

- **Goal:** Diary list with day grouping and filters.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-101

```text
You are chat C-102 — "Diary timeline" — in the ConsciousOS build workflow.

Goal: Diary list with day grouping and filters.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-102 in docs/workflow-chats-consciousos.json.
Depends on: C-101.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-103 — Inner explorer

- **Goal:** Method-based exploration across observations.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-102

```text
You are chat C-103 — "Inner explorer" — in the ConsciousOS build workflow.

Goal: Method-based exploration across observations.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-103 in docs/workflow-chats-consciousos.json.
Depends on: C-102.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-104 — Emotion landscape

- **Goal:** Emotion trends over time.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-103

```text
You are chat C-104 — "Emotion landscape" — in the ConsciousOS build workflow.

Goal: Emotion trends over time.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-104 in docs/workflow-chats-consciousos.json.
Depends on: C-103.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-105 — Thought patterns

- **Goal:** Recurring thought detection and display.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-104

```text
You are chat C-105 — "Thought patterns" — in the ConsciousOS build workflow.

Goal: Recurring thought detection and display.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-105 in docs/workflow-chats-consciousos.json.
Depends on: C-104.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-106 — Memories

- **Goal:** Memory graph browsing from a journal entry.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-105

```text
You are chat C-106 — "Memories" — in the ConsciousOS build workflow.

Goal: Memory graph browsing from a journal entry.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-106 in docs/workflow-chats-consciousos.json.
Depends on: C-105.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-107 — Insights

- **Goal:** Insight cards derived from entries.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-106

```text
You are chat C-107 — "Insights" — in the ConsciousOS build workflow.

Goal: Insight cards derived from entries.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-107 in docs/workflow-chats-consciousos.json.
Depends on: C-106.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-108 — Letter to future self

- **Goal:** Write and schedule a whisper.
- **Scope:** `src/lib/whisperChain.ts`
- **Depends on:** C-107

```text
You are chat C-108 — "Letter to future self" — in the ConsciousOS build workflow.

Goal: Write and schedule a whisper.
Scope: src/lib/whisperChain.ts
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-108 in docs/workflow-chats-consciousos.json.
Depends on: C-107.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-109 — Life ask

- **Goal:** Ask questions over your own journal.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-108

```text
You are chat C-109 — "Life ask" — in the ConsciousOS build workflow.

Goal: Ask questions over your own journal.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-109 in docs/workflow-chats-consciousos.json.
Depends on: C-108.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-110 — Calendar

- **Goal:** Practice calendar with completion density.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-109

```text
You are chat C-110 — "Calendar" — in the ConsciousOS build workflow.

Goal: Practice calendar with completion density.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-110 in docs/workflow-chats-consciousos.json.
Depends on: C-109.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-111 — Graph view

- **Goal:** Life map of people, themes and entries.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-110

```text
You are chat C-111 — "Graph view" — in the ConsciousOS build workflow.

Goal: Life map of people, themes and entries.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-111 in docs/workflow-chats-consciousos.json.
Depends on: C-110.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-112 — Entry detail

- **Goal:** Read, edit, tag and link an entry.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-111

```text
You are chat C-112 — "Entry detail" — in the ConsciousOS build workflow.

Goal: Read, edit, tag and link an entry.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-112 in docs/workflow-chats-consciousos.json.
Depends on: C-111.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-113 — Journal search

- **Goal:** Full-text + semantic search.
- **Scope:** `src/lib/journal/`
- **Depends on:** C-112

```text
You are chat C-113 — "Journal search" — in the ConsciousOS build workflow.

Goal: Full-text + semantic search.
Scope: src/lib/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-113 in docs/workflow-chats-consciousos.json.
Depends on: C-112.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-114 — Journal analytics

- **Goal:** Time-in-practice, mood and themes.
- **Scope:** `src/pages/`
- **Depends on:** C-113

```text
You are chat C-114 — "Journal analytics" — in the ConsciousOS build workflow.

Goal: Time-in-practice, mood and themes.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-114 in docs/workflow-chats-consciousos.json.
Depends on: C-113.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-115 — Journal exports

- **Goal:** JSON/Markdown export of all entries.
- **Scope:** `src/lib/journal/`
- **Depends on:** C-114

```text
You are chat C-115 — "Journal exports" — in the ConsciousOS build workflow.

Goal: JSON/Markdown export of all entries.
Scope: src/lib/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-115 in docs/workflow-chats-consciousos.json.
Depends on: C-114.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-116 — Journal privacy

- **Goal:** Lock screen and per-entry visibility.
- **Scope:** `src/lib/privacy/`
- **Depends on:** C-115

```text
You are chat C-116 — "Journal privacy" — in the ConsciousOS build workflow.

Goal: Lock screen and per-entry visibility.
Scope: src/lib/privacy/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-116 in docs/workflow-chats-consciousos.json.
Depends on: C-115.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-117 — Journal search keyboard UX

- **Goal:** Command palette navigation.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-116

```text
You are chat C-117 — "Journal search keyboard UX" — in the ConsciousOS build workflow.

Goal: Command palette navigation.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-117 in docs/workflow-chats-consciousos.json.
Depends on: C-116.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-118 — Journal empty states

- **Goal:** First-run journal guidance.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-117

```text
You are chat C-118 — "Journal empty states" — in the ConsciousOS build workflow.

Goal: First-run journal guidance.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-118 in docs/workflow-chats-consciousos.json.
Depends on: C-117.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-119 — Journal performance

- **Goal:** Virtualised lists for long diaries.
- **Scope:** `src/pages/journal/`
- **Depends on:** C-118

```text
You are chat C-119 — "Journal performance" — in the ConsciousOS build workflow.

Goal: Virtualised lists for long diaries.
Scope: src/pages/journal/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-119 in docs/workflow-chats-consciousos.json.
Depends on: C-118.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-120 — Journal tests

- **Goal:** One test per journal screen path.
- **Scope:** `src/test/`
- **Depends on:** C-119

```text
You are chat C-120 — "Journal tests" — in the ConsciousOS build workflow.

Goal: One test per journal screen path.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (journal routes)) and the entry C-120 in docs/workflow-chats-consciousos.json.
Depends on: C-119.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Knowledge, library & content

_PRD: §6 (knowledge routes) — scope: src/pages/Knowledge*, src/lib/knowledge*/, src/lib/content*/, docs/content-library/_

### C-121 — Knowledge home

- **Goal:** Category grid with search.
- **Scope:** `src/pages/Knowledge.tsx`
- **Depends on:** C-120

```text
You are chat C-121 — "Knowledge home" — in the ConsciousOS build workflow.

Goal: Category grid with search.
Scope: src/pages/Knowledge.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-121 in docs/workflow-chats-consciousos.json.
Depends on: C-120.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-122 — Knowledge category

- **Goal:** Category page with essay list.
- **Scope:** `src/pages/KnowledgeCategory.tsx`
- **Depends on:** C-121

```text
You are chat C-122 — "Knowledge category" — in the ConsciousOS build workflow.

Goal: Category page with essay list.
Scope: src/pages/KnowledgeCategory.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-122 in docs/workflow-chats-consciousos.json.
Depends on: C-121.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-123 — Knowledge essay

- **Goal:** Reading view with related links.
- **Scope:** `src/pages/KnowledgeEssay.tsx`
- **Depends on:** C-122

```text
You are chat C-123 — "Knowledge essay" — in the ConsciousOS build workflow.

Goal: Reading view with related links.
Scope: src/pages/KnowledgeEssay.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-123 in docs/workflow-chats-consciousos.json.
Depends on: C-122.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-124 — Knowledge graph explorer

- **Goal:** Interactive graph of concepts.
- **Scope:** `src/pages/KnowledgeGraphExplorer.tsx`
- **Depends on:** C-123

```text
You are chat C-124 — "Knowledge graph explorer" — in the ConsciousOS build workflow.

Goal: Interactive graph of concepts.
Scope: src/pages/KnowledgeGraphExplorer.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-124 in docs/workflow-chats-consciousos.json.
Depends on: C-123.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-125 — Knowledge search

- **Goal:** RAG-backed search answers with citations.
- **Scope:** `supabase/functions/knowledge-retrieval/`
- **Depends on:** C-124

```text
You are chat C-125 — "Knowledge search" — in the ConsciousOS build workflow.

Goal: RAG-backed search answers with citations.
Scope: supabase/functions/knowledge-retrieval/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-125 in docs/workflow-chats-consciousos.json.
Depends on: C-124.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-126 — Loops atlas

- **Goal:** Loop definitions with practice links.
- **Scope:** `src/pages/Loops.tsx`
- **Depends on:** C-125

```text
You are chat C-126 — "Loops atlas" — in the ConsciousOS build workflow.

Goal: Loop definitions with practice links.
Scope: src/pages/Loops.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-126 in docs/workflow-chats-consciousos.json.
Depends on: C-125.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-127 — Loop detail

- **Goal:** Loop page with map and practices.
- **Scope:** `src/pages/LoopDetail.tsx`
- **Depends on:** C-126

```text
You are chat C-127 — "Loop detail" — in the ConsciousOS build workflow.

Goal: Loop page with map and practices.
Scope: src/pages/LoopDetail.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-127 in docs/workflow-chats-consciousos.json.
Depends on: C-126.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-128 — Library catalog

- **Goal:** Unified library with filters.
- **Scope:** `src/pages/Library.tsx`
- **Depends on:** C-127

```text
You are chat C-128 — "Library catalog" — in the ConsciousOS build workflow.

Goal: Unified library with filters.
Scope: src/pages/Library.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-128 in docs/workflow-chats-consciousos.json.
Depends on: C-127.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-129 — Library item detail

- **Goal:** Item page with actions.
- **Scope:** `src/pages/ItemDetailPage.tsx`
- **Depends on:** C-128

```text
You are chat C-129 — "Library item detail" — in the ConsciousOS build workflow.

Goal: Item page with actions.
Scope: src/pages/ItemDetailPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-129 in docs/workflow-chats-consciousos.json.
Depends on: C-128.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-130 — Content review tools

- **Goal:** Review queue for unpublished content.
- **Scope:** `src/pages/ContentReviewPage.tsx`
- **Depends on:** C-129

```text
You are chat C-130 — "Content review tools" — in the ConsciousOS build workflow.

Goal: Review queue for unpublished content.
Scope: src/pages/ContentReviewPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-130 in docs/workflow-chats-consciousos.json.
Depends on: C-129.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-131 — Blog

- **Goal:** Blog index and post reader.
- **Scope:** `src/pages/Blog.tsx`
- **Depends on:** C-130

```text
You are chat C-131 — "Blog" — in the ConsciousOS build workflow.

Goal: Blog index and post reader.
Scope: src/pages/Blog.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-131 in docs/workflow-chats-consciousos.json.
Depends on: C-130.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-132 — Glossary

- **Goal:** Terms with inline tooltips.
- **Scope:** `src/pages/`
- **Depends on:** C-131

```text
You are chat C-132 — "Glossary" — in the ConsciousOS build workflow.

Goal: Terms with inline tooltips.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-132 in docs/workflow-chats-consciousos.json.
Depends on: C-131.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-133 — Masters

- **Goal:** Master profiles and attributions.
- **Scope:** `src/pages/Masters`
- **Depends on:** C-132

```text
You are chat C-133 — "Masters" — in the ConsciousOS build workflow.

Goal: Master profiles and attributions.
Scope: src/pages/Masters
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-133 in docs/workflow-chats-consciousos.json.
Depends on: C-132.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-134 — Frameworks library

- **Goal:** Framework catalog and detail.
- **Scope:** `src/pages/FrameworkLibrary.tsx`
- **Depends on:** C-133

```text
You are chat C-134 — "Frameworks library" — in the ConsciousOS build workflow.

Goal: Framework catalog and detail.
Scope: src/pages/FrameworkLibrary.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-134 in docs/workflow-chats-consciousos.json.
Depends on: C-133.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-135 — Wisdom hub

- **Goal:** Daily wisdom with lineage tags.
- **Scope:** `src/pages/`
- **Depends on:** C-134

```text
You are chat C-135 — "Wisdom hub" — in the ConsciousOS build workflow.

Goal: Daily wisdom with lineage tags.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-135 in docs/workflow-chats-consciousos.json.
Depends on: C-134.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-136 — Content SEO metadata

- **Goal:** Per-page titles and structured data.
- **Scope:** `scripts/seo/`
- **Depends on:** C-135

```text
You are chat C-136 — "Content SEO metadata" — in the ConsciousOS build workflow.

Goal: Per-page titles and structured data.
Scope: scripts/seo/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-136 in docs/workflow-chats-consciousos.json.
Depends on: C-135.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-137 — Content a11y

- **Goal:** Reading typography and keyboard nav.
- **Scope:** `src/pages/`
- **Depends on:** C-136

```text
You are chat C-137 — "Content a11y" — in the ConsciousOS build workflow.

Goal: Reading typography and keyboard nav.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-137 in docs/workflow-chats-consciousos.json.
Depends on: C-136.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-138 — Content i18n

- **Goal:** Translate the knowledge core.
- **Scope:** `src/lib/i18n/`
- **Depends on:** C-137

```text
You are chat C-138 — "Content i18n" — in the ConsciousOS build workflow.

Goal: Translate the knowledge core.
Scope: src/lib/i18n/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-138 in docs/workflow-chats-consciousos.json.
Depends on: C-137.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-139 — Content tests

- **Goal:** Search + citation tests.
- **Scope:** `src/test/`
- **Depends on:** C-138

```text
You are chat C-139 — "Content tests" — in the ConsciousOS build workflow.

Goal: Search + citation tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-139 in docs/workflow-chats-consciousos.json.
Depends on: C-138.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-140 — Content performance

- **Goal:** Lazy-load heavy knowledge views.
- **Scope:** `src/pages/`
- **Depends on:** C-139

```text
You are chat C-140 — "Content performance" — in the ConsciousOS build workflow.

Goal: Lazy-load heavy knowledge views.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (knowledge routes)) and the entry C-140 in docs/workflow-chats-consciousos.json.
Depends on: C-139.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Programs, paths & journeys

_PRD: §6 (experience routes) — scope: src/pages/experience/, src/pages/programs/, src/lib/programs/_

### C-141 — Programs catalog

- **Goal:** List programs with duration and level.
- **Scope:** `src/pages/experience/`
- **Depends on:** C-140

```text
You are chat C-141 — "Programs catalog" — in the ConsciousOS build workflow.

Goal: List programs with duration and level.
Scope: src/pages/experience/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-141 in docs/workflow-chats-consciousos.json.
Depends on: C-140.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-142 — Program day view

- **Goal:** Day page with tasks and progress.
- **Scope:** `src/pages/experience/`
- **Depends on:** C-141

```text
You are chat C-142 — "Program day view" — in the ConsciousOS build workflow.

Goal: Day page with tasks and progress.
Scope: src/pages/experience/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-142 in docs/workflow-chats-consciousos.json.
Depends on: C-141.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-143 — Day session

- **Goal:** Run a program day as a composed sitting.
- **Scope:** `src/pages/experience/`
- **Depends on:** C-142

```text
You are chat C-143 — "Day session" — in the ConsciousOS build workflow.

Goal: Run a program day as a composed sitting.
Scope: src/pages/experience/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-143 in docs/workflow-chats-consciousos.json.
Depends on: C-142.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-144 — Foundation path

- **Goal:** 118-day foundation path shell.
- **Scope:** `src/pages/FoundationPath.tsx`
- **Depends on:** C-143

```text
You are chat C-144 — "Foundation path" — in the ConsciousOS build workflow.

Goal: 118-day foundation path shell.
Scope: src/pages/FoundationPath.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-144 in docs/workflow-chats-consciousos.json.
Depends on: C-143.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-145 — Foundation course

- **Goal:** Course lesson player.
- **Scope:** `src/pages/FoundationCourse.tsx`
- **Depends on:** C-144

```text
You are chat C-145 — "Foundation course" — in the ConsciousOS build workflow.

Goal: Course lesson player.
Scope: src/pages/FoundationCourse.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-145 in docs/workflow-chats-consciousos.json.
Depends on: C-144.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-146 — Journey picker

- **Goal:** Choose a journey from the map.
- **Scope:** `src/pages/JourneyPickerPage.tsx`
- **Depends on:** C-145

```text
You are chat C-146 — "Journey picker" — in the ConsciousOS build workflow.

Goal: Choose a journey from the map.
Scope: src/pages/JourneyPickerPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-146 in docs/workflow-chats-consciousos.json.
Depends on: C-145.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-147 — Journey progress

- **Goal:** Progress rings and milestones.
- **Scope:** `src/lib/programs/`
- **Depends on:** C-146

```text
You are chat C-147 — "Journey progress" — in the ConsciousOS build workflow.

Goal: Progress rings and milestones.
Scope: src/lib/programs/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-147 in docs/workflow-chats-consciousos.json.
Depends on: C-146.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-148 — Arcs

- **Goal:** Arc list and arc run page.
- **Scope:** `src/pages/ArcsPage.tsx`
- **Depends on:** C-147

```text
You are chat C-148 — "Arcs" — in the ConsciousOS build workflow.

Goal: Arc list and arc run page.
Scope: src/pages/ArcsPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-148 in docs/workflow-chats-consciousos.json.
Depends on: C-147.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-149 — Arc run

- **Goal:** Step through an arc with state.
- **Scope:** `src/pages/ArcRunPage.tsx`
- **Depends on:** C-148

```text
You are chat C-149 — "Arc run" — in the ConsciousOS build workflow.

Goal: Step through an arc with state.
Scope: src/pages/ArcRunPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-149 in docs/workflow-chats-consciousos.json.
Depends on: C-148.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-150 — Practice path

- **Goal:** Guided practice path detail.
- **Scope:** `src/pages/experience/`
- **Depends on:** C-149

```text
You are chat C-150 — "Practice path" — in the ConsciousOS build workflow.

Goal: Guided practice path detail.
Scope: src/pages/experience/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-150 in docs/workflow-chats-consciousos.json.
Depends on: C-149.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-151 — Path level session

- **Goal:** Run a level's session.
- **Scope:** `src/pages/experience/`
- **Depends on:** C-150

```text
You are chat C-151 — "Path level session" — in the ConsciousOS build workflow.

Goal: Run a level's session.
Scope: src/pages/experience/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-151 in docs/workflow-chats-consciousos.json.
Depends on: C-150.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-152 — Showroom

- **Goal:** Showroom catalog and program pages.
- **Scope:** `src/pages/showroom/`
- **Depends on:** C-151

```text
You are chat C-152 — "Showroom" — in the ConsciousOS build workflow.

Goal: Showroom catalog and program pages.
Scope: src/pages/showroom/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-152 in docs/workflow-chats-consciousos.json.
Depends on: C-151.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-153 — Programs personalization

- **Goal:** Generate a personal program from state.
- **Scope:** `supabase/functions/generate-personal-program/`
- **Depends on:** C-152

```text
You are chat C-153 — "Programs personalization" — in the ConsciousOS build workflow.

Goal: Generate a personal program from state.
Scope: supabase/functions/generate-personal-program/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-153 in docs/workflow-chats-consciousos.json.
Depends on: C-152.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-154 — Rhythm generation

- **Goal:** Personal daily rhythm plan.
- **Scope:** `supabase/functions/generate-personal-rhythm/`
- **Depends on:** C-153

```text
You are chat C-154 — "Rhythm generation" — in the ConsciousOS build workflow.

Goal: Personal daily rhythm plan.
Scope: supabase/functions/generate-personal-rhythm/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-154 in docs/workflow-chats-consciousos.json.
Depends on: C-153.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-155 — Program progress persistence

- **Goal:** Persist day completion and streak-free progress.
- **Scope:** `src/lib/programs/`
- **Depends on:** C-154

```text
You are chat C-155 — "Program progress persistence" — in the ConsciousOS build workflow.

Goal: Persist day completion and streak-free progress.
Scope: src/lib/programs/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-155 in docs/workflow-chats-consciousos.json.
Depends on: C-154.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-156 — Program scheduling

- **Goal:** Suggest next day and time.
- **Scope:** `src/lib/programs/`
- **Depends on:** C-155

```text
You are chat C-156 — "Program scheduling" — in the ConsciousOS build workflow.

Goal: Suggest next day and time.
Scope: src/lib/programs/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-156 in docs/workflow-chats-consciousos.json.
Depends on: C-155.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-157 — Program types & validation

- **Goal:** Types for program, day, task.
- **Scope:** `src/lib/programs/`
- **Depends on:** C-156

```text
You are chat C-157 — "Program types & validation" — in the ConsciousOS build workflow.

Goal: Types for program, day, task.
Scope: src/lib/programs/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-157 in docs/workflow-chats-consciousos.json.
Depends on: C-156.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-158 — Program tests

- **Goal:** Program flow tests.
- **Scope:** `src/test/`
- **Depends on:** C-157

```text
You are chat C-158 — "Program tests" — in the ConsciousOS build workflow.

Goal: Program flow tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-158 in docs/workflow-chats-consciousos.json.
Depends on: C-157.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-159 — Program SEO pages

- **Goal:** Static program pages.
- **Scope:** `scripts/seo/`
- **Depends on:** C-158

```text
You are chat C-159 — "Program SEO pages" — in the ConsciousOS build workflow.

Goal: Static program pages.
Scope: scripts/seo/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-159 in docs/workflow-chats-consciousos.json.
Depends on: C-158.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-160 — Program analytics

- **Goal:** Completion by program.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-159

```text
You are chat C-160 — "Program analytics" — in the ConsciousOS build workflow.

Goal: Completion by program.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (experience routes)) and the entry C-160 in docs/workflow-chats-consciousos.json.
Depends on: C-159.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Guide, chat & voice

_PRD: §4 (guide-chat, team-chat), §6 — scope: supabase/functions/guide-chat/, src/pages/Guide.tsx, src/components/session-shell/SessionGuideChat.tsx_

### C-161 — Guide chat contract

- **Goal:** Typed request/response for guide-chat.
- **Scope:** `supabase/functions/guide-chat/`
- **Depends on:** C-160

```text
You are chat C-161 — "Guide chat contract" — in the ConsciousOS build workflow.

Goal: Typed request/response for guide-chat.
Scope: supabase/functions/guide-chat/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-161 in docs/workflow-chats-consciousos.json.
Depends on: C-160.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-162 — Guide context assembly

- **Goal:** Memory graph + profile into prompt.
- **Scope:** `guide-chat/index.ts`
- **Depends on:** C-161

```text
You are chat C-162 — "Guide context assembly" — in the ConsciousOS build workflow.

Goal: Memory graph + profile into prompt.
Scope: guide-chat/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-162 in docs/workflow-chats-consciousos.json.
Depends on: C-161.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-163 — Guide safety

- **Goal:** Crisis detection in chat.
- **Scope:** `guide-chat/index.ts`
- **Depends on:** C-162

```text
You are chat C-163 — "Guide safety" — in the ConsciousOS build workflow.

Goal: Crisis detection in chat.
Scope: guide-chat/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-163 in docs/workflow-chats-consciousos.json.
Depends on: C-162.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-164 — Guide voice

- **Goal:** Speech input and TTS playback.
- **Scope:** `supabase/functions/tts-speak/`
- **Depends on:** C-163

```text
You are chat C-164 — "Guide voice" — in the ConsciousOS build workflow.

Goal: Speech input and TTS playback.
Scope: supabase/functions/tts-speak/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-164 in docs/workflow-chats-consciousos.json.
Depends on: C-163.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-165 — Guide memory write-back

- **Goal:** Extract durable memories from chat.
- **Scope:** `supabase/functions/memory-extract/`
- **Depends on:** C-164

```text
You are chat C-165 — "Guide memory write-back" — in the ConsciousOS build workflow.

Goal: Extract durable memories from chat.
Scope: supabase/functions/memory-extract/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-165 in docs/workflow-chats-consciousos.json.
Depends on: C-164.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-166 — Guide streaming

- **Goal:** Stream tokens to the client.
- **Scope:** `guide-chat/index.ts`
- **Depends on:** C-165

```text
You are chat C-166 — "Guide streaming" — in the ConsciousOS build workflow.

Goal: Stream tokens to the client.
Scope: guide-chat/index.ts
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-166 in docs/workflow-chats-consciousos.json.
Depends on: C-165.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-167 — Guide rate limits

- **Goal:** Per-user limits and cooldowns.
- **Scope:** `supabase/functions/_shared/rate-limit.ts`
- **Depends on:** C-166

```text
You are chat C-167 — "Guide rate limits" — in the ConsciousOS build workflow.

Goal: Per-user limits and cooldowns.
Scope: supabase/functions/_shared/rate-limit.ts
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-167 in docs/workflow-chats-consciousos.json.
Depends on: C-166.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-168 — Guide tests

- **Goal:** Chat path tests with fixtures.
- **Scope:** `src/test/`
- **Depends on:** C-167

```text
You are chat C-168 — "Guide tests" — in the ConsciousOS build workflow.

Goal: Chat path tests with fixtures.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-168 in docs/workflow-chats-consciousos.json.
Depends on: C-167.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-169 — Guide UI

- **Goal:** Chat screen with thread list.
- **Scope:** `src/pages/Guide.tsx`
- **Depends on:** C-168

```text
You are chat C-169 — "Guide UI" — in the ConsciousOS build workflow.

Goal: Chat screen with thread list.
Scope: src/pages/Guide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-169 in docs/workflow-chats-consciousos.json.
Depends on: C-168.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-170 — Guide voice UI

- **Goal:** Voice-first guide screen.
- **Scope:** `src/pages/AppGuide.tsx`
- **Depends on:** C-169

```text
You are chat C-170 — "Guide voice UI" — in the ConsciousOS build workflow.

Goal: Voice-first guide screen.
Scope: src/pages/AppGuide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-170 in docs/workflow-chats-consciousos.json.
Depends on: C-169.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-171 — Team chat

- **Goal:** Support channel with history.
- **Scope:** `src/pages/TeamChat.tsx`
- **Depends on:** C-170

```text
You are chat C-171 — "Team chat" — in the ConsciousOS build workflow.

Goal: Support channel with history.
Scope: src/pages/TeamChat.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-171 in docs/workflow-chats-consciousos.json.
Depends on: C-170.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-172 — Guide analytics

- **Goal:** Conversation metrics.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-171

```text
You are chat C-172 — "Guide analytics" — in the ConsciousOS build workflow.

Goal: Conversation metrics.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-172 in docs/workflow-chats-consciousos.json.
Depends on: C-171.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-173 — Guide language

- **Goal:** Respond in user's language.
- **Scope:** `supabase/functions/_shared/language.ts`
- **Depends on:** C-172

```text
You are chat C-173 — "Guide language" — in the ConsciousOS build workflow.

Goal: Respond in user's language.
Scope: supabase/functions/_shared/language.ts
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-173 in docs/workflow-chats-consciousos.json.
Depends on: C-172.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-174 — Guide persona

- **Goal:** Guide voice per archetype.
- **Scope:** `src/lib/guide/`
- **Depends on:** C-173

```text
You are chat C-174 — "Guide persona" — in the ConsciousOS build workflow.

Goal: Guide voice per archetype.
Scope: src/lib/guide/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-174 in docs/workflow-chats-consciousos.json.
Depends on: C-173.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-175 — Guide onboarding

- **Goal:** First-run guide intro.
- **Scope:** `src/pages/`
- **Depends on:** C-174

```text
You are chat C-175 — "Guide onboarding" — in the ConsciousOS build workflow.

Goal: First-run guide intro.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-175 in docs/workflow-chats-consciousos.json.
Depends on: C-174.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-176 — Guide error states

- **Goal:** Offline and failure states.
- **Scope:** `src/pages/Guide.tsx`
- **Depends on:** C-175

```text
You are chat C-176 — "Guide error states" — in the ConsciousOS build workflow.

Goal: Offline and failure states.
Scope: src/pages/Guide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-176 in docs/workflow-chats-consciousos.json.
Depends on: C-175.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-177 — Guide exports

- **Goal:** Export conversation.
- **Scope:** `src/pages/Guide.tsx`
- **Depends on:** C-176

```text
You are chat C-177 — "Guide exports" — in the ConsciousOS build workflow.

Goal: Export conversation.
Scope: src/pages/Guide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-177 in docs/workflow-chats-consciousos.json.
Depends on: C-176.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-178 — Guide a11y

- **Goal:** Screen-reader chat transcript.
- **Scope:** `src/pages/Guide.tsx`
- **Depends on:** C-177

```text
You are chat C-178 — "Guide a11y" — in the ConsciousOS build workflow.

Goal: Screen-reader chat transcript.
Scope: src/pages/Guide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-178 in docs/workflow-chats-consciousos.json.
Depends on: C-177.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-179 — Guide tests (UI)

- **Goal:** Chat UI tests.
- **Scope:** `src/test/`
- **Depends on:** C-178

```text
You are chat C-179 — "Guide tests (UI)" — in the ConsciousOS build workflow.

Goal: Chat UI tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-179 in docs/workflow-chats-consciousos.json.
Depends on: C-178.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-180 — Guide performance

- **Goal:** Lazy-load chat module.
- **Scope:** `src/pages/Guide.tsx`
- **Depends on:** C-179

```text
You are chat C-180 — "Guide performance" — in the ConsciousOS build workflow.

Goal: Lazy-load chat module.
Scope: src/pages/Guide.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§4 (guide-chat, team-chat), §6) and the entry C-180 in docs/workflow-chats-consciousos.json.
Depends on: C-179.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Mirror, analytics & insights

_PRD: §6 (mirror routes), §7.4 — scope: src/pages/TheMirrorPage.tsx, src/lib/mirror/, src/lib/analytics/, src/lib/intelligence/_

### C-181 — Mirror page

- **Goal:** Mirror reading from profile signals.
- **Scope:** `src/pages/TheMirrorPage.tsx`
- **Depends on:** C-180

```text
You are chat C-181 — "Mirror page" — in the ConsciousOS build workflow.

Goal: Mirror reading from profile signals.
Scope: src/pages/TheMirrorPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-181 in docs/workflow-chats-consciousos.json.
Depends on: C-180.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-182 — Mirror engines

- **Goal:** Mirror computation and caching.
- **Scope:** `src/lib/mirror/`
- **Depends on:** C-181

```text
You are chat C-182 — "Mirror engines" — in the ConsciousOS build workflow.

Goal: Mirror computation and caching.
Scope: src/lib/mirror/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-182 in docs/workflow-chats-consciousos.json.
Depends on: C-181.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-183 — Mirror calibration

- **Goal:** Calibrate mirror with feedback.
- **Scope:** `src/lib/mirror/`
- **Depends on:** C-182

```text
You are chat C-183 — "Mirror calibration" — in the ConsciousOS build workflow.

Goal: Calibrate mirror with feedback.
Scope: src/lib/mirror/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-183 in docs/workflow-chats-consciousos.json.
Depends on: C-182.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-184 — V-level computation

- **Goal:** Level model, lockstep trigger and reads.
- **Scope:** `src/lib/mirror/vlevel.ts`
- **Depends on:** C-183

```text
You are chat C-184 — "V-level computation" — in the ConsciousOS build workflow.

Goal: Level model, lockstep trigger and reads.
Scope: src/lib/mirror/vlevel.ts
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-184 in docs/workflow-chats-consciousos.json.
Depends on: C-183.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-185 — Analytics page

- **Goal:** Personal analytics dashboard.
- **Scope:** `src/pages/Analytics.tsx`
- **Depends on:** C-184

```text
You are chat C-185 — "Analytics page" — in the ConsciousOS build workflow.

Goal: Personal analytics dashboard.
Scope: src/pages/Analytics.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-185 in docs/workflow-chats-consciousos.json.
Depends on: C-184.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-186 — Analytics events schema

- **Goal:** Typed events and validation.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-185

```text
You are chat C-186 — "Analytics events schema" — in the ConsciousOS build workflow.

Goal: Typed events and validation.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-186 in docs/workflow-chats-consciousos.json.
Depends on: C-185.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-187 — Analytics privacy

- **Goal:** No PII in event payloads.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-186

```text
You are chat C-187 — "Analytics privacy" — in the ConsciousOS build workflow.

Goal: No PII in event payloads.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-187 in docs/workflow-chats-consciousos.json.
Depends on: C-186.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-188 — Personal analytics

- **Goal:** Per-user insights page.
- **Scope:** `src/pages/`
- **Depends on:** C-187

```text
You are chat C-188 — "Personal analytics" — in the ConsciousOS build workflow.

Goal: Per-user insights page.
Scope: src/pages/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-188 in docs/workflow-chats-consciousos.json.
Depends on: C-187.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-189 — Intelligence interpret

- **Goal:** Interpret signals into insight.
- **Scope:** `supabase/functions/intelligence-interpret/`
- **Depends on:** C-188

```text
You are chat C-189 — "Intelligence interpret" — in the ConsciousOS build workflow.

Goal: Interpret signals into insight.
Scope: supabase/functions/intelligence-interpret/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-189 in docs/workflow-chats-consciousos.json.
Depends on: C-188.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-190 — Predictive insights

- **Goal:** Next-week prediction cards.
- **Scope:** `supabase/functions/predictive-insights/`
- **Depends on:** C-189

```text
You are chat C-190 — "Predictive insights" — in the ConsciousOS build workflow.

Goal: Next-week prediction cards.
Scope: supabase/functions/predictive-insights/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-190 in docs/workflow-chats-consciousos.json.
Depends on: C-189.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-191 — Consciousness map

- **Goal:** Map visualisation of state.
- **Scope:** `src/pages/ConsciousnessMapPage.tsx`
- **Depends on:** C-190

```text
You are chat C-191 — "Consciousness map" — in the ConsciousOS build workflow.

Goal: Map visualisation of state.
Scope: src/pages/ConsciousnessMapPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-191 in docs/workflow-chats-consciousos.json.
Depends on: C-190.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-192 — Kosha scanner

- **Goal:** Kosha scan results view.
- **Scope:** `src/pages/KoshaScanner.tsx`
- **Depends on:** C-191

```text
You are chat C-192 — "Kosha scanner" — in the ConsciousOS build workflow.

Goal: Kosha scan results view.
Scope: src/pages/KoshaScanner.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-192 in docs/workflow-chats-consciousos.json.
Depends on: C-191.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-193 — Dharma oracle

- **Goal:** Oracle page and output.
- **Scope:** `src/pages/DharmaOracle.tsx`
- **Depends on:** C-192

```text
You are chat C-193 — "Dharma oracle" — in the ConsciousOS build workflow.

Goal: Oracle page and output.
Scope: src/pages/DharmaOracle.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-193 in docs/workflow-chats-consciousos.json.
Depends on: C-192.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-194 — Council page

- **Goal:** Council voices and verdicts.
- **Scope:** `src/pages/Council.tsx`
- **Depends on:** C-193

```text
You are chat C-194 — "Council page" — in the ConsciousOS build workflow.

Goal: Council voices and verdicts.
Scope: src/pages/Council.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-194 in docs/workflow-chats-consciousos.json.
Depends on: C-193.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-195 — Human mirror

- **Goal:** Human mirror page.
- **Scope:** `src/pages/HumanMirror.tsx`
- **Depends on:** C-194

```text
You are chat C-195 — "Human mirror" — in the ConsciousOS build workflow.

Goal: Human mirror page.
Scope: src/pages/HumanMirror.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-195 in docs/workflow-chats-consciousos.json.
Depends on: C-194.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-196 — Self model

- **Goal:** Self model page.
- **Scope:** `src/pages/HumanModelPage.tsx`
- **Depends on:** C-195

```text
You are chat C-196 — "Self model" — in the ConsciousOS build workflow.

Goal: Self model page.
Scope: src/pages/HumanModelPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-196 in docs/workflow-chats-consciousos.json.
Depends on: C-195.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-197 — Dreams log

- **Goal:** Dream capture and patterns.
- **Scope:** `src/pages/DreamLogPage.tsx`
- **Depends on:** C-196

```text
You are chat C-197 — "Dreams log" — in the ConsciousOS build workflow.

Goal: Dream capture and patterns.
Scope: src/pages/DreamLogPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-197 in docs/workflow-chats-consciousos.json.
Depends on: C-196.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-198 — Analytics tests

- **Goal:** Event schema tests.
- **Scope:** `src/test/`
- **Depends on:** C-197

```text
You are chat C-198 — "Analytics tests" — in the ConsciousOS build workflow.

Goal: Event schema tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-198 in docs/workflow-chats-consciousos.json.
Depends on: C-197.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-199 — Analytics dashboard perf

- **Goal:** Cache heavy queries.
- **Scope:** `src/pages/Analytics.tsx`
- **Depends on:** C-198

```text
You are chat C-199 — "Analytics dashboard perf" — in the ConsciousOS build workflow.

Goal: Cache heavy queries.
Scope: src/pages/Analytics.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-199 in docs/workflow-chats-consciousos.json.
Depends on: C-198.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-200 — Analytics exports

- **Goal:** Export insights.
- **Scope:** `src/pages/Analytics.tsx`
- **Depends on:** C-199

```text
You are chat C-200 — "Analytics exports" — in the ConsciousOS build workflow.

Goal: Export insights.
Scope: src/pages/Analytics.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (mirror routes), §7.4) and the entry C-200 in docs/workflow-chats-consciousos.json.
Depends on: C-199.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Arcade & games

_PRD: §6 (games routes) — scope: src/lib/games/, src/pages/Games.tsx, src/pages/GameLibrary*_

### C-201 — Arcade home

- **Goal:** Catalog home with 450 games.
- **Scope:** `src/pages/Games.tsx`
- **Depends on:** C-200

```text
You are chat C-201 — "Arcade home" — in the ConsciousOS build workflow.

Goal: Catalog home with 450 games.
Scope: src/pages/Games.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-201 in docs/workflow-chats-consciousos.json.
Depends on: C-200.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-202 — Game kernel

- **Goal:** Shared game state kernel.
- **Scope:** `src/lib/games/`
- **Depends on:** C-201

```text
You are chat C-202 — "Game kernel" — in the ConsciousOS build workflow.

Goal: Shared game state kernel.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-202 in docs/workflow-chats-consciousos.json.
Depends on: C-201.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-203 — Game route player

- **Goal:** Play a game by route.
- **Scope:** `src/pages/GameRoute.tsx`
- **Depends on:** C-202

```text
You are chat C-203 — "Game route player" — in the ConsciousOS build workflow.

Goal: Play a game by route.
Scope: src/pages/GameRoute.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-203 in docs/workflow-chats-consciousos.json.
Depends on: C-202.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-204 — Game library

- **Goal:** Saved and unlocked games.
- **Scope:** `src/pages/GameLibrary.tsx`
- **Depends on:** C-203

```text
You are chat C-204 — "Game library" — in the ConsciousOS build workflow.

Goal: Saved and unlocked games.
Scope: src/pages/GameLibrary.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-204 in docs/workflow-chats-consciousos.json.
Depends on: C-203.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-205 — Game library player

- **Goal:** Player for library entries.
- **Scope:** `src/pages/GameLibraryPlayer.tsx`
- **Depends on:** C-204

```text
You are chat C-205 — "Game library player" — in the ConsciousOS build workflow.

Goal: Player for library entries.
Scope: src/pages/GameLibraryPlayer.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-205 in docs/workflow-chats-consciousos.json.
Depends on: C-204.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-206 — Game insights

- **Goal:** Post-game insights.
- **Scope:** `src/pages/GameInsights.tsx`
- **Depends on:** C-205

```text
You are chat C-206 — "Game insights" — in the ConsciousOS build workflow.

Goal: Post-game insights.
Scope: src/pages/GameInsights.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-206 in docs/workflow-chats-consciousos.json.
Depends on: C-205.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-207 — Game persistence

- **Goal:** Save scores and progress.
- **Scope:** `src/lib/games/`
- **Depends on:** C-206

```text
You are chat C-207 — "Game persistence" — in the ConsciousOS build workflow.

Goal: Save scores and progress.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-207 in docs/workflow-chats-consciousos.json.
Depends on: C-206.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-208 — Game accessibility

- **Goal:** Keyboard + screen reader play.
- **Scope:** `src/lib/games/`
- **Depends on:** C-207

```text
You are chat C-208 — "Game accessibility" — in the ConsciousOS build workflow.

Goal: Keyboard + screen reader play.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-208 in docs/workflow-chats-consciousos.json.
Depends on: C-207.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-209 — Game tests

- **Goal:** Kernel unit tests.
- **Scope:** `src/test/`
- **Depends on:** C-208

```text
You are chat C-209 — "Game tests" — in the ConsciousOS build workflow.

Goal: Kernel unit tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-209 in docs/workflow-chats-consciousos.json.
Depends on: C-208.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-210 — Game catalog integrity

- **Goal:** Validate 450 entries.
- **Scope:** `scripts/`
- **Depends on:** C-209

```text
You are chat C-210 — "Game catalog integrity" — in the ConsciousOS build workflow.

Goal: Validate 450 entries.
Scope: scripts/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-210 in docs/workflow-chats-consciousos.json.
Depends on: C-209.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-211 — Game 3D visuals

- **Goal:** Three.js visuals for flagship games.
- **Scope:** `src/lib/games/`
- **Depends on:** C-210

```text
You are chat C-211 — "Game 3D visuals" — in the ConsciousOS build workflow.

Goal: Three.js visuals for flagship games.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-211 in docs/workflow-chats-consciousos.json.
Depends on: C-210.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-212 — Game telemetry

- **Goal:** Completion and time per game.
- **Scope:** `src/lib/telemetry/`
- **Depends on:** C-211

```text
You are chat C-212 — "Game telemetry" — in the ConsciousOS build workflow.

Goal: Completion and time per game.
Scope: src/lib/telemetry/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-212 in docs/workflow-chats-consciousos.json.
Depends on: C-211.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-213 — Game onboarding

- **Goal:** How to play sheet.
- **Scope:** `src/lib/games/`
- **Depends on:** C-212

```text
You are chat C-213 — "Game onboarding" — in the ConsciousOS build workflow.

Goal: How to play sheet.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-213 in docs/workflow-chats-consciousos.json.
Depends on: C-212.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-214 — Game sharing

- **Goal:** Share result card.
- **Scope:** `src/lib/games/`
- **Depends on:** C-213

```text
You are chat C-214 — "Game sharing" — in the ConsciousOS build workflow.

Goal: Share result card.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-214 in docs/workflow-chats-consciousos.json.
Depends on: C-213.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-215 — Game daily challenge

- **Goal:** One game per day.
- **Scope:** `src/lib/games/`
- **Depends on:** C-214

```text
You are chat C-215 — "Game daily challenge" — in the ConsciousOS build workflow.

Goal: One game per day.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-215 in docs/workflow-chats-consciousos.json.
Depends on: C-214.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-216 — Game performance

- **Goal:** Frame budget for 3D games.
- **Scope:** `src/lib/games/`
- **Depends on:** C-215

```text
You are chat C-216 — "Game performance" — in the ConsciousOS build workflow.

Goal: Frame budget for 3D games.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-216 in docs/workflow-chats-consciousos.json.
Depends on: C-215.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-217 — Game reduced motion

- **Goal:** Fallback for motion-heavy games.
- **Scope:** `src/lib/games/`
- **Depends on:** C-216

```text
You are chat C-217 — "Game reduced motion" — in the ConsciousOS build workflow.

Goal: Fallback for motion-heavy games.
Scope: src/lib/games/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-217 in docs/workflow-chats-consciousos.json.
Depends on: C-216.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-218 — Game localization

- **Goal:** Strings for game UI.
- **Scope:** `src/lib/i18n/`
- **Depends on:** C-217

```text
You are chat C-218 — "Game localization" — in the ConsciousOS build workflow.

Goal: Strings for game UI.
Scope: src/lib/i18n/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-218 in docs/workflow-chats-consciousos.json.
Depends on: C-217.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-219 — Game content review

- **Goal:** Review queue for new games.
- **Scope:** `src/pages/ContentReviewPage.tsx`
- **Depends on:** C-218

```text
You are chat C-219 — "Game content review" — in the ConsciousOS build workflow.

Goal: Review queue for new games.
Scope: src/pages/ContentReviewPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-219 in docs/workflow-chats-consciousos.json.
Depends on: C-218.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-220 — Game analytics

- **Goal:** Engagement dashboard.
- **Scope:** `src/lib/analytics/`
- **Depends on:** C-219

```text
You are chat C-220 — "Game analytics" — in the ConsciousOS build workflow.

Goal: Engagement dashboard.
Scope: src/lib/analytics/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (games routes)) and the entry C-220 in docs/workflow-chats-consciousos.json.
Depends on: C-219.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## Enterprise & admin

_PRD: §6 (enterprise, admin routes) — scope: src/pages/enterprise/, src/pages/admin/, supabase/functions/enterprise-*_

### C-221 — Enterprise dashboard

- **Goal:** Org overview.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-220

```text
You are chat C-221 — "Enterprise dashboard" — in the ConsciousOS build workflow.

Goal: Org overview.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-221 in docs/workflow-chats-consciousos.json.
Depends on: C-220.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-222 — Enterprise employees

- **Goal:** People list and detail.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-221

```text
You are chat C-222 — "Enterprise employees" — in the ConsciousOS build workflow.

Goal: People list and detail.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-222 in docs/workflow-chats-consciousos.json.
Depends on: C-221.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-223 — Enterprise teams

- **Goal:** Team management.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-222

```text
You are chat C-223 — "Enterprise teams" — in the ConsciousOS build workflow.

Goal: Team management.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-223 in docs/workflow-chats-consciousos.json.
Depends on: C-222.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-224 — Enterprise managers

- **Goal:** Manager coaching view.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-223

```text
You are chat C-224 — "Enterprise managers" — in the ConsciousOS build workflow.

Goal: Manager coaching view.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-224 in docs/workflow-chats-consciousos.json.
Depends on: C-223.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-225 — Enterprise reports

- **Goal:** Aggregate wellbeing reports.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-224

```text
You are chat C-225 — "Enterprise reports" — in the ConsciousOS build workflow.

Goal: Aggregate wellbeing reports.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-225 in docs/workflow-chats-consciousos.json.
Depends on: C-224.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-226 — Enterprise challenges

- **Goal:** Team challenges.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-225

```text
You are chat C-226 — "Enterprise challenges" — in the ConsciousOS build workflow.

Goal: Team challenges.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-226 in docs/workflow-chats-consciousos.json.
Depends on: C-225.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-227 — Enterprise privacy

- **Goal:** Consent and aggregate-only policy.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-226

```text
You are chat C-227 — "Enterprise privacy" — in the ConsciousOS build workflow.

Goal: Consent and aggregate-only policy.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-227 in docs/workflow-chats-consciousos.json.
Depends on: C-226.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-228 — Enterprise org mirror

- **Goal:** Org-level mirror.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-227

```text
You are chat C-228 — "Enterprise org mirror" — in the ConsciousOS build workflow.

Goal: Org-level mirror.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-228 in docs/workflow-chats-consciousos.json.
Depends on: C-227.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-229 — Enterprise board

- **Goal:** Board view.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-228

```text
You are chat C-229 — "Enterprise board" — in the ConsciousOS build workflow.

Goal: Board view.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-229 in docs/workflow-chats-consciousos.json.
Depends on: C-228.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-230 — Enterprise peer circles

- **Goal:** Peer circles.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-229

```text
You are chat C-230 — "Enterprise peer circles" — in the ConsciousOS build workflow.

Goal: Peer circles.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-230 in docs/workflow-chats-consciousos.json.
Depends on: C-229.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-231 — Enterprise program designer

- **Goal:** Design org programs.
- **Scope:** `src/pages/enterprise/`
- **Depends on:** C-230

```text
You are chat C-231 — "Enterprise program designer" — in the ConsciousOS build workflow.

Goal: Design org programs.
Scope: src/pages/enterprise/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-231 in docs/workflow-chats-consciousos.json.
Depends on: C-230.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-232 — Enterprise people intelligence

- **Goal:** People insights function.
- **Scope:** `supabase/functions/enterprise-people-intelligence/`
- **Depends on:** C-231

```text
You are chat C-232 — "Enterprise people intelligence" — in the ConsciousOS build workflow.

Goal: People insights function.
Scope: supabase/functions/enterprise-people-intelligence/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-232 in docs/workflow-chats-consciousos.json.
Depends on: C-231.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-233 — Enterprise insights

- **Goal:** Insights function.
- **Scope:** `supabase/functions/enterprise-insights/`
- **Depends on:** C-232

```text
You are chat C-233 — "Enterprise insights" — in the ConsciousOS build workflow.

Goal: Insights function.
Scope: supabase/functions/enterprise-insights/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-233 in docs/workflow-chats-consciousos.json.
Depends on: C-232.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-234 — Admin dashboard

- **Goal:** Admin overview.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-233

```text
You are chat C-234 — "Admin dashboard" — in the ConsciousOS build workflow.

Goal: Admin overview.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-234 in docs/workflow-chats-consciousos.json.
Depends on: C-233.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-235 — Admin users

- **Goal:** User search and detail.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-234

```text
You are chat C-235 — "Admin users" — in the ConsciousOS build workflow.

Goal: User search and detail.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-235 in docs/workflow-chats-consciousos.json.
Depends on: C-234.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-236 — Admin sessions

- **Goal:** Session inspection.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-235

```text
You are chat C-236 — "Admin sessions" — in the ConsciousOS build workflow.

Goal: Session inspection.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-236 in docs/workflow-chats-consciousos.json.
Depends on: C-235.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-237 — Admin costs

- **Goal:** AI cost dashboard.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-236

```text
You are chat C-237 — "Admin costs" — in the ConsciousOS build workflow.

Goal: AI cost dashboard.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-237 in docs/workflow-chats-consciousos.json.
Depends on: C-236.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-238 — Admin health

- **Goal:** System health view.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-237

```text
You are chat C-238 — "Admin health" — in the ConsciousOS build workflow.

Goal: System health view.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-238 in docs/workflow-chats-consciousos.json.
Depends on: C-237.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-239 — Admin support

- **Goal:** Support queue.
- **Scope:** `src/pages/admin/`
- **Depends on:** C-238

```text
You are chat C-239 — "Admin support" — in the ConsciousOS build workflow.

Goal: Support queue.
Scope: src/pages/admin/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-239 in docs/workflow-chats-consciousos.json.
Depends on: C-238.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-240 — Admin tests

- **Goal:** Admin route tests.
- **Scope:** `src/test/`
- **Depends on:** C-239

```text
You are chat C-240 — "Admin tests" — in the ConsciousOS build workflow.

Goal: Admin route tests.
Scope: src/test/
Read first: docs/PRD-CONSCIOUSOS.md (§6 (enterprise, admin routes)) and the entry C-240 in docs/workflow-chats-consciousos.json.
Depends on: C-239.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

## QA, security, ops & growth

_PRD: §7 — scope: supabase/functions/, scripts/, docs/_

### C-241 — Security review

- **Goal:** Auth, RLS and secret handling audit.
- **Scope:** `supabase/functions/`
- **Depends on:** C-240

```text
You are chat C-241 — "Security review" — in the ConsciousOS build workflow.

Goal: Auth, RLS and secret handling audit.
Scope: supabase/functions/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-241 in docs/workflow-chats-consciousos.json.
Depends on: C-240.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-242 — Penetration checklist

- **Goal:** OWASP checklist for the app.
- **Scope:** `docs/security/`
- **Depends on:** C-241

```text
You are chat C-242 — "Penetration checklist" — in the ConsciousOS build workflow.

Goal: OWASP checklist for the app.
Scope: docs/security/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-242 in docs/workflow-chats-consciousos.json.
Depends on: C-241.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-243 — Privacy program

- **Goal:** Data map, consent, deletion flow.
- **Scope:** `src/lib/privacy/`
- **Depends on:** C-242

```text
You are chat C-243 — "Privacy program" — in the ConsciousOS build workflow.

Goal: Data map, consent, deletion flow.
Scope: src/lib/privacy/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-243 in docs/workflow-chats-consciousos.json.
Depends on: C-242.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-244 — Rate limiting

- **Goal:** Per-user AI rate limits.
- **Scope:** `supabase/functions/_shared/rate-limit.ts`
- **Depends on:** C-243

```text
You are chat C-244 — "Rate limiting" — in the ConsciousOS build workflow.

Goal: Per-user AI rate limits.
Scope: supabase/functions/_shared/rate-limit.ts
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-244 in docs/workflow-chats-consciousos.json.
Depends on: C-243.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-245 — Cost monitoring

- **Goal:** Per-function cost alerting.
- **Scope:** `supabase/functions/_shared/ai-billing.ts`
- **Depends on:** C-244

```text
You are chat C-245 — "Cost monitoring" — in the ConsciousOS build workflow.

Goal: Per-function cost alerting.
Scope: supabase/functions/_shared/ai-billing.ts
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-245 in docs/workflow-chats-consciousos.json.
Depends on: C-244.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-246 — Error monitoring

- **Goal:** Client error reporting with route tags.
- **Scope:** `src/lib/observability/`
- **Depends on:** C-245

```text
You are chat C-246 — "Error monitoring" — in the ConsciousOS build workflow.

Goal: Client error reporting with route tags.
Scope: src/lib/observability/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-246 in docs/workflow-chats-consciousos.json.
Depends on: C-245.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-247 — Log dashboards

- **Goal:** Queries for log analytics endpoints.
- **Scope:** `scripts/logs.mjs`
- **Depends on:** C-246

```text
You are chat C-247 — "Log dashboards" — in the ConsciousOS build workflow.

Goal: Queries for log analytics endpoints.
Scope: scripts/logs.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-247 in docs/workflow-chats-consciousos.json.
Depends on: C-246.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-248 — Load testing

- **Goal:** Compose and session load test script.
- **Scope:** `scripts/load-test.mjs`
- **Depends on:** C-247

```text
You are chat C-248 — "Load testing" — in the ConsciousOS build workflow.

Goal: Compose and session load test script.
Scope: scripts/load-test.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-248 in docs/workflow-chats-consciousos.json.
Depends on: C-247.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-249 — Backup & restore

- **Goal:** Document and test restore.
- **Scope:** `docs/ops/`
- **Depends on:** C-248

```text
You are chat C-249 — "Backup & restore" — in the ConsciousOS build workflow.

Goal: Document and test restore.
Scope: docs/ops/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-249 in docs/workflow-chats-consciousos.json.
Depends on: C-248.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-250 — Incident runbooks

- **Goal:** Compose 500, DB drift, deploy rollback.
- **Scope:** `docs/ops/`
- **Depends on:** C-249

```text
You are chat C-250 — "Incident runbooks" — in the ConsciousOS build workflow.

Goal: Compose 500, DB drift, deploy rollback.
Scope: docs/ops/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-250 in docs/workflow-chats-consciousos.json.
Depends on: C-249.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-251 — Deploy automation

- **Goal:** One command: test, build, deploy frontend + functions.
- **Scope:** `scripts/deploy.mjs`
- **Depends on:** C-250

```text
You are chat C-251 — "Deploy automation" — in the ConsciousOS build workflow.

Goal: One command: test, build, deploy frontend + functions.
Scope: scripts/deploy.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-251 in docs/workflow-chats-consciousos.json.
Depends on: C-250.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-252 — Smoke tests post-deploy

- **Goal:** Preflight and compose probe.
- **Scope:** `scripts/smoke.mjs`
- **Depends on:** C-251

```text
You are chat C-252 — "Smoke tests post-deploy" — in the ConsciousOS build workflow.

Goal: Preflight and compose probe.
Scope: scripts/smoke.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-252 in docs/workflow-chats-consciousos.json.
Depends on: C-251.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-253 — SEO growth

- **Goal:** Static pages, sitemap and blog pipeline.
- **Scope:** `scripts/seo/`
- **Depends on:** C-252

```text
You are chat C-253 — "SEO growth" — in the ConsciousOS build workflow.

Goal: Static pages, sitemap and blog pipeline.
Scope: scripts/seo/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-253 in docs/workflow-chats-consciousos.json.
Depends on: C-252.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-254 — Landing pages

- **Goal:** Homepage, hope, launch pages.
- **Scope:** `src/pages/ConsciousOSLandingPage.tsx`
- **Depends on:** C-253

```text
You are chat C-254 — "Landing pages" — in the ConsciousOS build workflow.

Goal: Homepage, hope, launch pages.
Scope: src/pages/ConsciousOSLandingPage.tsx
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-254 in docs/workflow-chats-consciousos.json.
Depends on: C-253.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-255 — Onboarding funnel

- **Goal:** First-run experience and prologue.
- **Scope:** `src/components/onboarding/`
- **Depends on:** C-254

```text
You are chat C-255 — "Onboarding funnel" — in the ConsciousOS build workflow.

Goal: First-run experience and prologue.
Scope: src/components/onboarding/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-255 in docs/workflow-chats-consciousos.json.
Depends on: C-254.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-256 — PWA install

- **Goal:** Install prompt and manifest.
- **Scope:** `public/manifest.json`
- **Depends on:** C-255

```text
You are chat C-256 — "PWA install" — in the ConsciousOS build workflow.

Goal: Install prompt and manifest.
Scope: public/manifest.json
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-256 in docs/workflow-chats-consciousos.json.
Depends on: C-255.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-257 — Content safety

- **Goal:** Moderation for user content.
- **Scope:** `supabase/functions/`
- **Depends on:** C-256

```text
You are chat C-257 — "Content safety" — in the ConsciousOS build workflow.

Goal: Moderation for user content.
Scope: supabase/functions/
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-257 in docs/workflow-chats-consciousos.json.
Depends on: C-256.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-258 — Test coverage report

- **Goal:** Coverage report and thresholds.
- **Scope:** `vitest.config.ts`
- **Depends on:** C-257

```text
You are chat C-258 — "Test coverage report" — in the ConsciousOS build workflow.

Goal: Coverage report and thresholds.
Scope: vitest.config.ts
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-258 in docs/workflow-chats-consciousos.json.
Depends on: C-257.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-259 — Performance audit

- **Goal:** Core web vitals on key routes.
- **Scope:** `scripts/perf-audit.mjs`
- **Depends on:** C-258

```text
You are chat C-259 — "Performance audit" — in the ConsciousOS build workflow.

Goal: Core web vitals on key routes.
Scope: scripts/perf-audit.mjs
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-259 in docs/workflow-chats-consciousos.json.
Depends on: C-258.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

### C-260 — Roadmap review

- **Goal:** Update docs/ROADMAP.md from completed chats.
- **Scope:** `docs/ROADMAP.md`
- **Depends on:** C-259

```text
You are chat C-260 — "Roadmap review" — in the ConsciousOS build workflow.

Goal: Update docs/ROADMAP.md from completed chats.
Scope: docs/ROADMAP.md
Read first: docs/PRD-CONSCIOUSOS.md (§7) and the entry C-260 in docs/workflow-chats-consciousos.json.
Depends on: C-259.

Rules:
- Keep to this chat's scope; do not start the next chat's work.
- Every behaviour change ships with a test.
- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.
- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.
```

---

