# MASTER PRACTICE UNIVERSE — 3,000 PRACTICES FROM MASTERS

Status: **IMPLEMENTED (2027-01-02).**

Final result: **18 master categories · 300 masters · 3,000 practices** (40 flagship masters × 14,
220 standard × 10, 40 light × 6). 1,000 practices (33%) are co-attributed to 2–3 masters.
Old practice universe (11,520 domain practices + legacy v1 registry) deleted from `src/`.
Audit: `npx vite-node scripts/practice-universe-audit.ts` → Meets targets: YES.
Tests: 23 files / 139 tests green. Typecheck clean.

Supersedes: Practice Universe (13 families · 180 domains · 11,520 practices) and the
`PRACTICE_UNIVERSE_10X_PLAN.md` content model.

---

## 1. What you asked for

1. **Delete all existing practices** (11,520 generated/curated domain practices).
2. **Develop 3,000 practices from masters.**
3. **Each master has 10 practices.** Some masters have **many** practices; some practices are
   taught by **many masters** (shared/co-attributed).
4. Plan first — confirm before code.

---

## 2. Headline numbers (proposed)

| Item | Count |
|---|---|
| Masters in roster | **300** (98 existing real masters + 202 new) |
| Practices total | **3,000** (each exactly once in the count) |
| Standard masters | 220 × 10 practices = 2,200 |
| Flagship masters (many practices) | 40 × 15 practices = 600 |
| Light masters | 40 × 5 practices = 200 |
| Co-attributed practices (many masters) | ~750 practices carry 2–4 `masterIds` (shared lineages like Anapanasati, Neti-Neti, Japa, Vipassana, Stoic evening review) |

Every practice has ONE primary master. Co-attribution adds extra `masterIds`, never a duplicate
row, so the total stays exactly 3,000.

---

## 3. What gets deleted vs. kept

**Deleted (content only):**
- `src/lib/practice/universe/taxonomy/*` (180 domains, 13 families) — includes the new `digital-future` family
- `src/lib/practice/universe/content/*` (blueprints 1–5, priority sets 1–2)
- `src/lib/practice/universe/composer.ts` + `composer.test.ts`
- `scripts/practice-universe-audit.ts` (replaced by a master audit)
- All generated/curated practice entries: **11,520** gone
- Practice tab's family/domain browser copy ("13 families · 180 domains")

**Kept (engine, re-used with new data source):**
- `adaptive.ts`, `progression.ts`, `mirror.ts`, `today.ts`, `rhythm.ts`, `storage.ts`,
  `draft.ts`, `record.ts`, `search.ts`, `favorites.ts`, `sync.ts`, `telemetry.ts`,
  `report.ts`, `analytics.ts`, `engine.ts`, `ids.ts`, `levels.ts`, `legacy.ts`
- Session modal, widgets, orb/session shell, analytics layer

Git history still holds the old universe; nothing is unrecoverable.

---

## 4. New data model

```ts
export type MasterPracticeLevel = "L0" | "L1" | "L2" | "L3" | "L4" | "L5";

export interface MasterPractice {
  id: string;                  // `${primaryMasterId}:p01`
  primaryMasterId: string;
  masterIds: string[];         // 1..4 masters (co-attributed)
  name: string;                // e.g. "Who Am I? — direct inquiry"
  objective: string;
  instructions: string[];      // 4–6 steps in that master's own method
  durationSec: number;
  difficulty: 1 | 2 | 3 | 4 | 5;
  level: MasterPracticeLevel;
  practiceType: "guided" | "interactive" | "independent" | "inquiry" | "contemplation" | "movement" | "writing" | "reflection";
  mode: "chat" | "timer" | "both";
  source: string;              // text / lineage the method comes from
  inputs: string[];
  outputs: string[];
  tags: string[];
}

export interface MasterProfile {
  id: string;
  name: string;
  title: string;
  category: MasterCategory;    // the existing 18 categories
  tradition: string;           // 14 traditions
  era: string;
  accentColor: string;
  keyTeaching: string;
  tier: "flagship" | "standard" | "light";
  practiceCount: 5 | 10 | 15;
}
```

---

## 5. Master roster expansion

- Existing real masters: **98** (from `TEMPLE_GUIDES`, fictional Sanskrit personas excluded).
- New masters: **202** historical / public-domain figures across the 14 traditions:
  Sanatana Dharma · Buddha Dharma · Jain · Sikh · Sufi · Islamic · Christian · Jewish ·
  Taoist · Zen · Confucian · Stoic · Indigenous · Secular.
- Living teachers stay out (existing "student of" firewall rule is respected).
- AI-channeled personas are **not** counted as masters.
- Category spread across the 18 `MASTER_CATEGORIES`, so the Master tab filters stay meaningful.

---

## 6. Content pipeline

1. **Master blueprint per master** — signature method, key verbs, 1 practice name per tier slot.
2. **Authored practice specs** — for flagship masters and priority traditions, full instruction
   scripts written by hand.
3. **Composer** (deterministic) — fills remaining specs from the master's method vocabulary,
   guaranteed unique names per master, full schema.
4. **Co-attribution pass** — links shared methods to 2–4 masters.
5. **Audit gate** — `scripts/master-practice-audit.ts` fails on: <3,000 total, any master <5
   practices, duplicate ids, duplicate names within a master, missing fields, <25% co-attributed.

---

## 7. UI changes

- Practice tab opens on **Master categories** (18 existing categories) → **Masters** → master
  page with their practices → session modal (unchanged).
- Master page: portrait, title, key teaching, 5–15 practices, "also taught by" line for
  co-attributed practices.
- Search: across masters and practices.
- Analytics / Human Mirror: regroup from family/domain to **category/master**.
- Session, widgets, orb, timers: unchanged.

---

## 8. Phases

| # | Phase | Result |
|---|---|---|
| 1 | Archive + delete old content, keep engine | Repo builds; 0 old practices |
| 2 | Master roster: +202 masters (data only) | 300 masters typed & validated |
| 3 | Master practice schema + composer + 3,000 practices | Audit: 3,000 exact |
| 4 | Co-attribution pass (≈750 multi-master) | Audit passes |
| 5 | Rewire library, search, progression, mirror to masters | Tests green |
| 6 | Master browser UI + analytics regroup | Tab works end-to-end |
| 7 | Final QA: audit + tests + typecheck | All green |

---

## 9. Decisions needed before coding

1. **Delete = hard delete content from `src/`**, or move to a `_offtask-stashed/` folder first?
2. **Master roster** — keep 98 existing real masters and add 202 new real historical masters
   (no living teachers, no fictional)? Or use only a smaller canonical list?
3. **UI navigation** — practices browsed by **master** (categories → masters → practices) and
   the old family/domain browser is removed?
4. **Levels** — keep the 6-level ladder (L0–L5) on each master practice, or simple
   beginner/intermediate/advanced?
5. **Language** — English practice scripts (Hinglish titles optional)?
