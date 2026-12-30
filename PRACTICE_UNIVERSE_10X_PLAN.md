# Practice Universe — 98/100 Master Plan

Status: PLAN ONLY (no code yet). UI/UX stays the same as today. Execution = 33 chat-sized
sessions across 7 branches.
Supersedes the earlier 10x draft.

---

## 1. Scorecard — current vs 98/100

| # | Dimension | Now | Target | Why now is low → fix |
|---|---|---|---|---|
| 1 | Domain breadth | 100 domains / 10 families | **160+ domains / 12 families** | 80 domains are template copies → new canonical taxonomy |
| 2 | Practices per level | 5 per level, 3,000 total | **10–20 per level, 9,600–19,200 total** | only title strings today → rich practice specs |
| 3 | Level system | mixed L0–L5 names, no criteria | **one 6-level ladder** (Discovery → Mastery) | every domain must use the same ladder |
| 4 | Practice depth | title only | **objective, instructions[], inputs[], outputs[], progression, duration, type** | session can't guide without a script |
| 5 | Adaptive method | energy toggle only | **Adaptive Session Engine** (evidence, confidence, due, time, energy, mirror) | adaptation is shallow today |
| 6 | Human Mirror | none | capabilities / strengths / gaps / uncertainty per user | mirror feeds adaptation |
| 7 | Progression | nothing locked, no streak | level gates + streaks + spaced repetition | progress has no meaning today |
| 8 | Discovery | search inside one family only | **global search over 9,600+ practices** + filters | 3,000 items unreachable |
| 9 | Session UX | generic modal, no pause/skip, weak widgets | same look + timed widgets, pause/resume/skip, a11y | session is the product |
| 10 | Quality/persistence | localStorage only, 0 tests | versioned storage + sync-ready + tests | no trust in data |
| | **Total** | **~30/100** | **98/100** | |

Hard targets for "done":
- **≥160 domains**, **12 families**, every domain has **L0–L5**.
- **≥10 practices per level**, priority domains **15–20 per level**.
- **≥9,600** unique practices, zero duplicate titles inside a domain, all with full schema.
- Every practice has: objective, 3–6 instructions, inputs, outputs, progression, duration, type.
- Practice Level stored per domain and **never mixed with V-Level**.

---

## 2. Target architecture

### 2.1 Twelve families (160 domains)

**A. Spiritual & Yogic Practices (20)**
Bhakti Yoga · Karma Yoga · Jnana Yoga · Raja Yoga · Kriya Yoga · Hatha Yoga · Tantra ·
Mantra Yoga · Nada Yoga · Laya Yoga · Kundalini Practices · Pranayama · Dhyana · Dharana ·
Samadhi Studies · Japa · Seva · Svadhyaya · Vairagya · Viveka

**B. Consciousness & Awareness (15)**
Observation · Witness Consciousness · Self-Inquiry · Meta-Awareness · Present-Moment Awareness ·
Attention Training · Thought Awareness · Body Awareness · Breath Awareness · Silence ·
Mindfulness · Impermanence · Non-Duality Studies · Identity Exploration · Conscious Living

**C. Psychological & Emotional Intelligence (15)**
Emotional Intelligence · Emotional Regulation · Shadow Work · Inner Child Exploration ·
Self-Compassion · Acceptance · Forgiveness · Fear Intelligence · Anger Intelligence ·
Grief Processing · Stress Regulation · Anxiety Management · Resilience · Confidence ·
Psychological Flexibility

**D. Brain & Cognitive Intelligence (15)**
Neuroscience · Neuroplasticity · Memory · Focus · Critical Thinking · Creative Thinking ·
Systems Thinking · Decision Intelligence · Metacognition · Cognitive Flexibility ·
Pattern Recognition · Problem Solving · Learning Intelligence · Imagination · Intellectual Humility

**E. Body & Biological Intelligence (15)**
Somatic Awareness · Mobility · Strength · Flexibility · Balance · Posture · Sleep Intelligence ·
Circadian Rhythm · Nutrition Awareness · Energy Management · Relaxation · Walking Meditation ·
Sensory Awareness · Interoception · Breath–Body Integration

**F. Social & Relationship Intelligence (12)**
Relationship Intelligence · Communication · Active Listening · Empathy · Compassion · Boundaries ·
Conflict Resolution · Trust · Attachment Awareness · Leadership · Collaboration · Social Awareness

**G. Life Intelligence (13)**
Work Intelligence · Financial Intelligence · Health Intelligence · Purpose · Time Intelligence ·
Discipline · Habit Engineering · Productivity · Entrepreneurship · Career Intelligence ·
Decision Making · Risk Intelligence · Creativity in Life

**H. Energy, Nature & Sensory (10)**
Elemental Meditation · Sound Exploration · Light Awareness · Nature Connection · Grounding ·
Movement Intelligence · Rhythm Awareness · Space Awareness · Sensory Meditation · Contemplative Art

**I. Ethical & Human Development (10)**
Ahimsa · Satya · Asteya · Brahmacharya · Aparigraha · Dharma · Integrity · Gratitude · Humility ·
Generosity

**J. Creative & Expressive Intelligence (10)**
Music Intelligence · Dance & Movement · Writing & Journaling · Visualisation · Storytelling ·
Artistic Expression · Design Thinking · Innovation · Play Intelligence · Aesthetic Awareness

**K. Existential & Philosophical (15)**
Mortality Awareness · Meaning of Life · Identity & Ego · Free Will · Consciousness Studies ·
Philosophy of Mind · Vedanta · Sankhya · Buddhist Philosophy · Stoicism · Existentialism ·
Ethics & Morality · Nature of Reality · Time & Impermanence · Interconnectedness

**L. Advanced Integration (10)**
Mind–Body Integration · Emotion–Thought Integration · Awareness–Action Integration ·
Spiritual Integration · Shadow Integration · Relationship Integration · Life-Domain Integration ·
Intelligence Integration · Behaviour Integration · Consciousness Integration

**= 160 domains.**

### 2.2 Universal six-level ladder (same for every domain)

| Level | Name | Capability |
|---|---|---|
| L0 | **Discovery** | Practice kya hai — samajhna, first contact |
| L1 | **Awareness** | Practice ko notice karna |
| L2 | **Development** | Intentionally practise karna |
| L3 | **Regulation** | Control karna aur sustain karna |
| L4 | **Integration** | Daily life me integrate karna |
| L5 | **Mastery** | Independent, consistent application |

L5 = demonstrated proficiency **in that domain only** — not enlightenment, not a global grade.

### 2.3 Practice counts

| Tier | Domains | Levels | Practices / level | Subtotal |
|---|---|---|---|---|
| Priority (user examples) | 23 | 6 | 15–20 | ~2,200 |
| Core | 160 | 6 | 10 | 9,600 |
| Total foundation | 160 | 6 | 10–20 | **9,600–19,200** |

Target to ship first: **≥9,600** (every domain × 6 levels × ≥10), then top-up priority
domains to 15–20 per level.

### 2.4 Practice data model

```ts
export type PracticeLevel = "L0" | "L1" | "L2" | "L3" | "L4" | "L5";

export type PracticeType =
  | "guided" | "interactive" | "independent"
  | "inquiry" | "contemplation" | "movement" | "writing" | "reflection";

export type PracticeDifficulty = 1 | 2 | 3 | 4 | 5;

export interface PracticeSpec {
  id: string;                 // `${domainId}:${level}:${n}`  e.g. "observation:L2:3"
  domainId: string;
  level: PracticeLevel;
  name: string;
  category: string;           // family name
  difficulty: PracticeDifficulty;
  durationSec: number;
  practiceType: PracticeType;
  objective: string;
  instructions: string[];     // 3–6 steps shown in session
  inputs: string[];           // e.g. thought_frequency, distraction_frequency, self_reported_awareness
  outputs: string[];          // e.g. observation_consistency, thought_identification, practice_completion
  progression: {
    nextLevel: PracticeLevel | null;
    unlockCondition: string;  // human-readable criteria
  };
  widget: PracticeWidgetKind;
  tags?: string[];
}

export interface PracticeDomainDef {
  id: string;                 // slug, e.g. "observation"
  familyId: string;           // one of 12
  name: string;
  emoji: string;              // card icon, per the reference design
  objective: string;
  capabilities: string[];     // Human Mirror dimensions for this domain
  levels: Record<PracticeLevel, PracticeSpec[]>;
}
```

Example (matches the requested structure):

```json
{
  "domain": "observation",
  "level": "L2",
  "name": "Thought Watching",
  "category": "Consciousness & Awareness",
  "difficulty": 2,
  "duration": 300,
  "practice_type": "guided",
  "objective": "Recognize thoughts without immediately reacting",
  "instructions": [
    "Sit comfortably",
    "Close your eyes if comfortable",
    "Notice thoughts arising",
    "Avoid suppressing or following them",
    "Return attention to observation"
  ],
  "inputs": ["thought_frequency", "distraction_frequency", "self_reported_awareness"],
  "outputs": ["observation_consistency", "thought_identification", "practice_completion"],
  "progression": {
    "next_level": "L3",
    "unlock_condition": "Demonstrated consistency across multiple sessions"
  }
}
```

### 2.5 Content pipeline (9,600+ practices without slop)

1. **Domain blueprints** — for each of 160 domains: objective, capabilities, key verbs/nouns,
   cues per level. This is authored once (data files).
2. **Deterministic composer** — generates 10–20 unique practice specs per level from the
   blueprint: level action pattern × domain capability × variation set (duration, focus,
   setting). Guaranteed unique names; no `"Notice {c} once today."` repetition.
3. **Priority curated specs** — 23 domains have hand-written L0–L5 practice lists and
   instruction scripts based on the user's examples (Observation, Self-Inquiry, Bhakti,
   Karma, Jnana, Raja, Tantra, Neuroscience, EI, Relationship, Finance, Work, Health,
   Shadow Work, Memory, Creativity, Compassion, Discipline, Fear, Communication, Resilience,
   Purpose, Gratitude).
4. **Audit gate** — `scripts/practice-audit.mjs` fails on: <10 practices in a level,
   duplicate titles inside a domain, missing fields, empty instructions, total <9,600.

### 2.6 Four systems

1. **Practice Universe** — 12 families · 160 domains · 6 levels · 9,600+ practices.
2. **Progression Engine** — per-domain level gate: e.g. L2 opens when ≥6 practices of L1
   are sealed + self-report ≥ 6 + ≥1 integration; progress bar from real evidence.
3. **Human Mirror** — aggregates capability signals per family/domain: strengths,
   gaps, uncertainty; recalculated after every seal.
4. **Adaptive Session Engine** — picks what to do next and how:
   - **Select**: due review → in-progress draft → next unlocked practice in weakest
     domain → chosen domain.
   - **Difficulty**: confidence < 5 → repeat level at shorter duration; 5–7 → current;
     ≥8 → nudge to next level practice.
   - **Duration**: low energy → 2 min version; steady → designed minutes; deep → full.
   - **Modality**: attempt 0 → `guided`; attempt 1–2 → `interactive`; attempt ≥2 and
     confidence ≥ 7 → `independent`.
   - **Spacing**: reviews at 1 / 3 / 7 / 14 / 30 days.
   - **Inputs**: energy, available minutes, time of day, prior evidence, mirror gaps.

### 2.7 Practice Level vs V-Level (hard rule)

- **Practice Level** — per-domain, stored in practice evidence (`domainId → L0…L5`).
- **V-Level** — the broader consciousness framework, untouched by this work.
- The two must never share a field, variable or UI label. A user can be L5 in
  Communication and L1 in Self-Inquiry at the same time — that is expected.

---

## 3. UI (unchanged language)

Same cards, borders, radii, typography, colours, buttons and motion. Additions only:

- **Family tabs** — the 12 families as filter pills (current pill styling).
- **Domain card** — emoji + name, `Level N`, progress bar, `N practices`, next line
  (exactly the reference card layout; existing card already renders these slots).
- **Domain detail** — 6-level ladder with Discovery → Mastery names, lock state, criteria,
  and the level's 10–20 practices.
- **Session modal** — same 6-stage modal; shows objective + instruction steps, timed
  practice, pause/resume/skip, rich widgets.
- **Hero** — same hero card + Today recommendation, continue-in-progress, streak.
- **Search** — same search input style; global across all domains and practices.

---

## 4. Branch + chat plan (33 chats)

Every chat = one session = one commit on its branch. Every chat ends with
`npm run typecheck` + targeted tests green.

### Branch `feat/practice-01-taxonomy` — chats 1–5

| # | Chat scope | Done when |
|---|---|---|
| 1 | Branch from `main`; baseline typecheck/test; add `scripts/practice-audit.mjs` (domains, families, per-level counts, duplicates, total) and record baseline | Audit script runs, baseline saved |
| 2 | Taxonomy part 1: families A–F (90 domains) as seed data with id, family, emoji, objective, capabilities | 90 domains typed & validated |
| 3 | Taxonomy part 2: families G–L (70 domains) | 160 domains total |
| 4 | Universal 6-level ladder (Discovery→Mastery) + stable IDs + legacy 100-domain mapping (old evidence still resolves) | Mapping test passes |
| 5 | Types v3 + storage migration v1→v3 + validation/sanitise + tests | Old localStorage data loads cleanly |

### Branch `feat/practice-02-content` — chats 6–12

| # | Chat scope | Done when |
|---|---|---|
| 6 | Practice composer: deterministic generator from domain blueprint + uniqueness guard + instruction/inputs/outputs/progression fields + tests | 1 domain generates 60+ unique specs |
| 7 | Curated content: priority set 1 (Observation, Self-Inquiry, Bhakti, Karma, Jnana, Raja, Kriya, Tantra, Neuroscience, Emotional Intelligence, Relationship, Finance) L0–L5 | 12 domains fully curated |
| 8 | Curated content: priority set 2 (Work, Health, Shadow Work, Memory, Creativity, Compassion, Discipline, Fear, Communication, Resilience, Purpose, Gratitude) | 12 more curated |
| 9 | Blueprints for families A–C (spiritual, consciousness, emotional) | Blueprints pass schema test |
| 10 | Blueprints for families D–F (cognitive, body, relationship) | Blueprints pass schema test |
| 11 | Blueprints for families G–I (life, sensory, ethics) | Blueprints pass schema test |
| 12 | Blueprints for families J–L + run composer → **9,600+ practices** committed; audit thresholds pass | `practice-audit` shows ≥9,600, no failures |

### Branch `feat/practice-03-adaptive` — chats 13–17

| # | Chat scope | Done when |
|---|---|---|
| 13 | Progression engine v2: 6-level gates, unlock criteria, domain/level progress, next practice | Gate tests pass |
| 14 | Adaptive Session Engine: selection order, difficulty/duration/modality rules, session blueprint output | Deterministic tests pass |
| 15 | Human Mirror: capability map (strength / gap / uncertainty) per family + domain; recompute on seal; no V-Level coupling | Mirror tests pass |
| 16 | Spaced repetition (1/3/7/14/30d), due queue, streaks, consistency | Due-queue tests pass |
| 17 | "Today" recommendations + continue-in-progress + energy/time/time-of-day integration | Recommendation tests pass |

### Branch `feat/practice-04-universe-ui` — chats 18–23

| # | Chat scope | Done when |
|---|---|---|
| 18 | Hero + 12 family filter pills, family counts — same hero card styling | Browse all 160 domains by family |
| 19 | Domain cards: emoji, Level, progress bar, practice count, next — reference layout in current card style | Grid matches reference |
| 20 | Domain detail: 6-level ladder (locked/unlocked + criteria) + 10–20 practices per level | Level list + gates visible |
| 21 | Practice session renders PracticeSpec: objective, instruction steps, timed practice, inputs — same modal | Spec-driven session works |
| 22 | Global search over 9,600+ + filters (family, level, type, minutes) + URL state + pagination/lazy rendering | Search across all domains works fast |
| 23 | Today strip (recommended + continue) + streak + favorites + recents + deep links (`?domain=&practice=`) | Deep link opens session |

### Branch `feat/practice-05-session-quality` — chats 24–28

| # | Chat scope | Done when |
|---|---|---|
| 24 | Timed widgets for all widget kinds (breath pacer, body scan, focus, movement, senses, writing…) — current visuals | All kinds render & time correctly |
| 25 | Seal flow: map inputs/outputs → evidence v3, update mirror + streak, show next recommendation | Seal updates all systems |
| 26 | Draft resume after reload + session history per domain | Reload resumes mid-session |
| 27 | A11y: focus trap, keyboard (Space pause, Esc confirm), aria-live timer, reduced motion | Keyboard-only session works |
| 28 | Empty/loading/error states + mobile pass | No dead states on small screens |

### Branch `feat/practice-06-sync` — chats 29–30

| # | Chat scope | Done when |
|---|---|---|
| 29 | Supabase migration for practice evidence/sessions + offline-first merge (feature-flagged) | Local mode unaffected; sync tested |
| 30 | Analytics events (start/seal/abandon) + mirror metric wiring + V-Level separation check | Events fire; no type errors |

### Branch `feat/practice-07-qa` — chats 31–33

| # | Chat scope | Done when |
|---|---|---|
| 31 | Content audit final: 9,600+ practices, 160 domains, 12 families, all levels ≥10, zero dupes, full fields | Audit exits 0 |
| 32 | Performance: content split/lazy per family, indexed search, bundle check | Search + first paint acceptable |
| 33 | Final QA: full `npm run typecheck && npm run lint && npm run test`, e2e happy path, re-run scorecard → **98/100** | All green |

**Total: 33 chats (fits the 10–40 chat budget).** If a chat overruns, split it — never merge
content and engine work in one commit.
