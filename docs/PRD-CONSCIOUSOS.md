# CONSCIOUSOS — PRODUCT REQUIREMENTS DOCUMENT (10K)

> **Status:** generated from the live repository inventory on 2026-01-02.
> **Scope:** the entire Conscious OS product — web app, edge functions, data model, session engine.
> **Read with:** `docs/SESSION_FLOW_V3_CINEMATIC_PLAN.md` and `docs/WORKFLOW-CHATS-CONSCIOUSOS.md`.

---

## 0. HOW TO USE THIS DOCUMENT

Every block below is addressable. Requirements carry IDs in the form `COS-<AREA>-<NNN>`.
A ticket, a test, or a commit may cite an ID. Sections are ordered so that a reader can go from
product intent (Part 1) to system shape (Part 2) to concrete surfaces (Parts 3–6) to quality bars (Part 7).

| Part | Contents |
|---|---|
| 1 | Vision, users, principles |
| 2 | Architecture, trust boundaries, naming |
| 3 | Data model — every table, every column |
| 4 | Edge functions |
| 5 | Session engine — kinds, families, engines, widgets |
| 6 | Routes & screens |
| 7 | Non-functional requirements, safety, analytics, QA, ops |
| 8 | Traceability appendix |

### 0.1 Inventory snapshot

| Inventory | Count |
|---|---|
| Routes declared in App.tsx | 185 |
| Page components in src/pages | 96 |
| Edge functions in supabase/functions | 48 |
| Public tables | 368 |
| Public columns | 3979 |
| Lib domains in src/lib | 69 |
| Test files in src/test | 218 |

---

## 1. VISION

### 1.1 The product

Conscious OS is a daily operating system for inner life. It composes a sitting for the person
in front of it — from what they carry, what they have practised, and what today's theme asks —
then stages that sitting as a sequence of thresholds. Each threshold is a world, a voice and an
instrument, not a card in a feed.

COS-VIS-001 — A sitting is composed, never selected from a menu of pre-made sessions.
COS-VIS-002 — A sitting reads as continuous cinema: a world, a narration, an instrument, a seal.
COS-VIS-003 — The product carries lineage: masters, frameworks, loops, chakras and texts are named.
COS-VIS-004 — The product never moralises, never scores the person, never uses streaks.
COS-VIS-005 — Safety outranks composition: a crisis signal returns care copy before any plan.

### 1.2 Users

| Persona | Who | What they need |
|---|---|---|
| The Seeker | arrives daily for a sitting | a path that fits the day, no setup |
| The Householder | life is busy, practice is short | 5–12 minute sittings that still land |
| The Sadhaka | committed practitioner | depth: levels, lineage, longer sits |
| The Guide | teacher / coach | visibility into another's practice |
| The Team Lead | enterprise buyer | aggregate wellbeing, never individual surveillance |
| The Operator | internal admin | health, costs, content quality, support |

### 1.3 Success looks like

| Metric | Definition | Target |
|---|---|---|
| Sitting completion | composed sittings sealed / begun | ≥ 0.62 |
| Return rate | users who begin a sitting on 3+ days in a week | ≥ 0.35 |
| Compose latency | p50 / p95 for compose-session-v3 | ≤ 2.2s / ≤ 6s |
| Compose success | valid plans / requests | ≥ 0.995 |
| Comprehension | users who can say why their sitting was built | ≥ 0.6 |

---

## 2. ARCHITECTURE

### 2.1 Layers

| Layer | Location | Responsibility |
|---|---|---|
| Client app | `src/` (React + Vite + Tauri shell) | screens, composer client, session shell, offline state |
| Session stage | `src/components/session-shell/v3/` | 3D world, voice, instrument, film strip, sealing |
| Domain libraries | `src/lib/*` | pure engines: composer, sessions, memory, practice, safety |
| Edge functions | `supabase/functions/*` | privileged orchestration, AI gateway, context assembly |
| Database | PostgreSQL (Supabase) | canonical state, RLS per user, memory graph |
| AI gateway | `_shared/ai-gateway` | model routing, billing, language, rate limits |

### 2.2 Trust boundaries

COS-ARC-001 — The client never holds service credentials; all privileged work is in edge functions.
COS-ARC-002 — Every table under RLS is readable only by its owner unless a policy grants aggregate access.
COS-ARC-003 — AI calls go through the gateway so cost, language and model routing are observable.
COS-ARC-004 — Composed plans are validated client-side before rendering; an invalid step is dropped.

### 2.3 Domain libraries (src/lib)

| Domain | Purpose |
|---|---|
| `analytics` | Analytics domain — engines, types and pure helpers for the analytics surface. |
| `app-guide` | App Guide domain — engines, types and pure helpers for the app-guide surface. |
| `arcs` | Arcs domain — engines, types and pure helpers for the arcs surface. |
| `audio` | Audio domain — engines, types and pure helpers for the audio surface. |
| `bience` | Bience domain — engines, types and pure helpers for the bience surface. |
| `brain` | Brain domain — engines, types and pure helpers for the brain surface. |
| `breakthroughs` | Breakthroughs domain — engines, types and pure helpers for the breakthroughs surface. |
| `capabilities` | Capabilities domain — engines, types and pure helpers for the capabilities surface. |
| `cinematic` | Cinematic domain — engines, types and pure helpers for the cinematic surface. |
| `companion` | Companion domain — engines, types and pure helpers for the companion surface. |
| `composer` | Composer domain — engines, types and pure helpers for the composer surface. |
| `consciousness` | Consciousness domain — engines, types and pure helpers for the consciousness surface. |
| `content` | Content domain — engines, types and pure helpers for the content surface. |
| `content-library` | Content Library domain — engines, types and pure helpers for the content-library surface. |
| `contentGen` | ContentGen domain — engines, types and pure helpers for the contentGen surface. |
| `contentReview` | ContentReview domain — engines, types and pure helpers for the contentReview surface. |
| `dreams` | Dreams domain — engines, types and pure helpers for the dreams surface. |
| `experience` | Experience domain — engines, types and pure helpers for the experience surface. |
| `foundation` | Foundation domain — engines, types and pure helpers for the foundation surface. |
| `framework` | Framework domain — engines, types and pure helpers for the framework surface. |
| `gameLibrary` | GameLibrary domain — engines, types and pure helpers for the gameLibrary surface. |
| `games` | Games domain — engines, types and pure helpers for the games surface. |
| `goals` | Goals domain — engines, types and pure helpers for the goals surface. |
| `governance` | Governance domain — engines, types and pure helpers for the governance surface. |
| `government` | Government domain — engines, types and pure helpers for the government surface. |
| `graph` | Graph domain — engines, types and pure helpers for the graph surface. |
| `guide` | Guide domain — engines, types and pure helpers for the guide surface. |
| `human` | Human domain — engines, types and pure helpers for the human surface. |
| `humanModel` | HumanModel domain — engines, types and pure helpers for the humanModel surface. |
| `infra` | Infra domain — engines, types and pure helpers for the infra surface. |
| `intelligence` | Intelligence domain — engines, types and pure helpers for the intelligence surface. |
| `journal` | Journal domain — engines, types and pure helpers for the journal surface. |
| `journey` | Journey domain — engines, types and pure helpers for the journey surface. |
| `knowledge` | Knowledge domain — engines, types and pure helpers for the knowledge surface. |
| `knowledge-base` | Knowledge Base domain — engines, types and pure helpers for the knowledge-base surface. |
| `knowledge-graph` | Knowledge Graph domain — engines, types and pure helpers for the knowledge-graph surface. |
| `knowledgeGraph` | KnowledgeGraph domain — engines, types and pure helpers for the knowledgeGraph surface. |
| `library` | Library domain — engines, types and pure helpers for the library surface. |
| `life` | Life domain — engines, types and pure helpers for the life surface. |
| `lifePlan` | LifePlan domain — engines, types and pure helpers for the lifePlan surface. |
| `media` | Media domain — engines, types and pure helpers for the media surface. |
| `mirror` | Mirror domain — engines, types and pure helpers for the mirror surface. |
| `mirrors` | Mirrors domain — engines, types and pure helpers for the mirrors surface. |
| `needEngine` | NeedEngine domain — engines, types and pure helpers for the needEngine surface. |
| `observability` | Observability domain — engines, types and pure helpers for the observability surface. |
| `onboarding` | Onboarding domain — engines, types and pure helpers for the onboarding surface. |
| `persona` | Persona domain — engines, types and pure helpers for the persona surface. |
| `personalization` | Personalization domain — engines, types and pure helpers for the personalization surface. |
| `personalizationEngine` | PersonalizationEngine domain — engines, types and pure helpers for the personalizationEngine surface. |
| `practice` | Practice domain — engines, types and pure helpers for the practice surface. |
| `practice-bank` | Practice Bank domain — engines, types and pure helpers for the practice-bank surface. |
| `prescription` | Prescription domain — engines, types and pure helpers for the prescription surface. |
| `privacy` | Privacy domain — engines, types and pure helpers for the privacy surface. |
| `programs` | Programs domain — engines, types and pure helpers for the programs surface. |
| `restProtocol` | RestProtocol domain — engines, types and pure helpers for the restProtocol surface. |
| `safety` | Safety domain — engines, types and pure helpers for the safety surface. |
| `session` | Session domain — engines, types and pure helpers for the session surface. |
| `session-framework` | Session Framework domain — engines, types and pure helpers for the session-framework surface. |
| `session-frameworks` | Session Frameworks domain — engines, types and pure helpers for the session-frameworks surface. |
| `session-shell` | Session Shell domain — engines, types and pure helpers for the session-shell surface. |
| `sessionGraph` | SessionGraph domain — engines, types and pure helpers for the sessionGraph surface. |
| `sessions` | Sessions domain — engines, types and pure helpers for the sessions surface. |
| `shared` | Shared domain — engines, types and pure helpers for the shared surface. |
| `supabase` | Supabase domain — engines, types and pure helpers for the supabase surface. |
| `sutra` | Sutra domain — engines, types and pure helpers for the sutra surface. |
| `telemetry` | Telemetry domain — engines, types and pure helpers for the telemetry surface. |
| `ui` | Ui domain — engines, types and pure helpers for the ui surface. |
| `user` | User domain — engines, types and pure helpers for the user surface. |
| `wisdom` | Wisdom domain — engines, types and pure helpers for the wisdom surface. |

---

## 3. DATA MODEL

Every public table is listed with its columns, nullability and primary-key flag.
Rules: new tables ship with RLS enabled, an owner column or join, and a `created_at` default.

### 3.1 `active_loops`
ID: COS-DB-001
Purpose: Active Loops — persisted state for the active_loops surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_id | text | no | — |
| loop_name | text | yes | — |
| severity | numeric | yes | — |
| is_active | boolean | no | — |
| metadata | jsonb | no | — |
| first_detected_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| detected_at | timestamp with time zone | yes | — |

### 3.2 `adaptive_days`
ID: COS-DB-002
Purpose: Adaptive Days — persisted state for the adaptive_days surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| date | date | no | — |
| morning_mood | text | yes | — |
| energy_level | integer | yes | — |
| intention | text | yes | — |
| time_available | integer | yes | — |
| day_package | jsonb | yes | — |
| completed_blocks | jsonb | yes | — |
| capacity_changes | jsonb | yes | — |
| evening_reflection | jsonb | yes | — |
| theme_accepted | boolean | yes | — |
| theme_skipped | boolean | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.3 `admin_activity_log`
ID: COS-DB-003
Purpose: Admin Activity Log — persisted state for the admin_activity_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| event_type | text | no | — |
| event_name | text | no | — |
| metadata | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.4 `admin_messages`
ID: COS-DB-004
Purpose: Admin Messages — persisted state for the admin_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint | no | — |
| admin_id | uuid | no | — |
| title | text | no | — |
| body | text | no | — |
| target_user_id | uuid | yes | — |
| delivered | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.5 `ai_callback_log`
ID: COS-DB-005
Purpose: Ai Callback Log — persisted state for the ai_callback_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| referenced_memory_id | uuid | yes | — |
| referenced_date | date | yes | — |
| days_ago | integer | yes | — |
| callback_text | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.6 `ai_cost_logs`
ID: COS-DB-006
Purpose: Ai Cost Logs — persisted state for the ai_cost_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| function_name | text | yes | — |
| model | text | yes | — |
| cost_paise | integer | no | — |
| tokens_in | integer | yes | — |
| tokens_out | integer | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.7 `ai_usage_log`
ID: COS-DB-007
Purpose: Ai Usage Log — persisted state for the ai_usage_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| function_name | text | no | — |
| model | text | yes | — |
| input_tokens | integer | yes | — |
| output_tokens | integer | yes | — |
| total_tokens | integer | yes | — |
| estimated_cost_paise | bigint | yes | — |
| charged_paise | bigint | yes | — |
| status | text | yes | — |
| error_message | text | yes | — |
| metadata | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.8 `analytics_daily_active`
ID: COS-DB-008
Purpose: Analytics Daily Active — persisted state for the analytics_daily_active surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| day | date | yes | — |
| active_users | bigint | yes | — |
| events | bigint | yes | — |

### 3.9 `analytics_events`
ID: COS-DB-009
Purpose: Analytics Events — persisted state for the analytics_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint | no | — |
| user_id | uuid | no | — |
| event | text | no | — |
| properties | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.10 `analytics_onboarding_funnel`
ID: COS-DB-010
Purpose: Analytics Onboarding Funnel — persisted state for the analytics_onboarding_funnel surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| cohort_week | date | yes | — |
| opened | bigint | yes | — |
| onboarded | bigint | yes | — |
| first_session_done | bigint | yes | — |

### 3.11 `analytics_retention_weekly`
ID: COS-DB-011
Purpose: Analytics Retention Weekly — persisted state for the analytics_retention_weekly surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| cohort_week | date | yes | — |
| week_offset | integer | yes | — |
| active_users | bigint | yes | — |

### 3.12 `anomalies`
ID: COS-DB-012
Purpose: Anomalies — persisted state for the anomalies surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| kind | text | no | — |
| severity | text | no | — |
| title | text | no | — |
| detail | jsonb | yes | — |
| acknowledged | boolean | no | — |
| acknowledged_by | uuid | yes | — |
| acknowledged_at | timestamp with time zone | yes | — |
| detected_at | timestamp with time zone | no | — |

### 3.13 `app_context_events`
ID: COS-DB-013
Purpose: App Context Events — persisted state for the app_context_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| surface | text | yes | — |
| app_version | text | yes | — |
| timezone | text | yes | — |
| language | text | yes | — |
| online | boolean | yes | — |
| connection | text | yes | — |
| device_class | text | yes | — |
| viewport_w | integer | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.14 `app_relationship_depth`
ID: COS-DB-014
Purpose: App Relationship Depth — persisted state for the app_relationship_depth surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| phase | text | no | — |
| days_known | integer | no | — |
| trust_score | numeric | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_computed_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.15 `arc_chapters`
ID: COS-DB-015
Purpose: Arc Chapters — persisted state for the arc_chapters surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| arc_id | uuid | no | — |
| user_id | uuid | no | — |
| day_number | integer | no | — |
| phase | text | no | — |
| chapter_date | date | no | — |
| theme_id | uuid | yes | — |
| chapter_title | text | yes | — |
| chapter_summary | text | yes | — |
| user_reflection | text | yes | — |
| marker | text | yes | — |
| quality_score | numeric | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.16 `arc_echoes`
ID: COS-DB-016
Purpose: Arc Echoes — persisted state for the arc_echoes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| arc_id | uuid | no | — |
| scheduled_for | date | no | — |
| echo_type | text | no | — |
| delivered | boolean | no | — |
| delivered_at | timestamp with time zone | yes | — |
| delivered_theme_id | uuid | yes | — |
| message_seed | text | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.17 `arc_history`
ID: COS-DB-017
Purpose: Arc History — persisted state for the arc_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| arc_type | text | yes | — |
| spiral_depth | integer | yes | — |
| journey_day | integer | yes | — |
| overall_band | numeric | yes | — |
| is_completed | boolean | yes | — |
| breakthroughs_detected | integer | yes | — |
| metadata | jsonb | no | — |
| started_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.18 `arc_pair_invites`
ID: COS-DB-018
Purpose: Arc Pair Invites — persisted state for the arc_pair_invites surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| inviter_user_id | uuid | no | — |
| invitee_email | text | no | — |
| invitee_user_id | uuid | yes | — |
| template_id | uuid | yes | — |
| inviter_arc_id | uuid | yes | — |
| invitee_arc_id | uuid | yes | — |
| status | text | no | — |
| message | text | yes | — |
| token | text | no | — |
| expires_at | timestamp with time zone | no | — |
| accepted_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.19 `arc_progress`
ID: COS-DB-019
Purpose: Arc Progress — persisted state for the arc_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| arc_id | text | no | — |
| sit_index | integer | no | — |
| quality | numeric | yes | — |
| felt_shift | text | yes | — |
| evidence | jsonb | no | — |
| completed_at | timestamp with time zone | no | — |

### 3.20 `arc_templates`
ID: COS-DB-020
Purpose: Arc Templates — persisted state for the arc_templates surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| slug | text | no | — |
| title | text | no | — |
| sanskrit_title | text | yes | — |
| modern_title | text | yes | — |
| short_description | text | no | — |
| long_description | text | yes | — |
| duration_days | integer | no | — |
| voice_style | text | no | — |
| primary_path | text | yes | — |
| primary_practice | text | yes | — |
| primary_chakra | text | yes | — |
| assigned_guru | text | yes | — |
| tradition | text | yes | — |
| phase_structure | jsonb | no | — |
| daily_chapter_seeds | jsonb | no | — |
| harvest_template | jsonb | no | — |
| difficulty | text | no | — |
| recommended_band_min | numeric | yes | — |
| recommended_band_max | numeric | yes | — |
| triggers_for_loops | ARRAY | yes | — |
| triggers_for_life_events | ARRAY | yes | — |
| cover_emoji | text | yes | — |
| is_featured | boolean | no | — |
| is_active | boolean | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.21 `arrival_states`
ID: COS-DB-021
Purpose: Arrival States — persisted state for the arrival_states surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| pack_date | date | no | — |
| time_slot | text | no | — |
| body_state | text | no | — |
| mind_state | text | no | — |
| intention | text | no | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.22 `assessment_definitions`
ID: COS-DB-022
Purpose: Assessment Definitions — persisted state for the assessment_definitions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| slug | text | no | — |
| title | text | no | — |
| subtitle | text | yes | — |
| tradition | text | yes | — |
| dimension_category | text | no | — |
| intro | text | no | — |
| cover_emoji | text | yes | — |
| estimated_minutes | integer | no | — |
| question_count | integer | no | — |
| questions | jsonb | no | — |
| scoring_logic | jsonb | no | — |
| result_types | jsonb | no | — |
| engine_hooks | jsonb | no | — |
| version | integer | no | — |
| is_active | boolean | no | — |
| is_featured | boolean | no | — |
| sort_order | integer | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.23 `awakening_progress`
ID: COS-DB-023
Purpose: Awakening Progress — persisted state for the awakening_progress surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| current_session_id | text | no | — |
| completed_session_ids | ARRAY | no | — |
| answers | jsonb | no | — |
| vows | jsonb | no | — |
| vow_results | jsonb | no | — |
| carry_seeds | jsonb | no | — |
| session_order | ARRAY | no | — |
| goal | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.24 `band_practice_anchors`
ID: COS-DB-024
Purpose: Band Practice Anchors — persisted state for the band_practice_anchors surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| band_level | integer | no | — |
| practice_type | text | no | — |
| practice_level | integer | no | — |
| title | text | no | — |
| description | text | no | — |
| duration_minutes | integer | no | — |
| rationale | text | yes | — |
| curriculum | jsonb | no | — |
| toolkit | jsonb | no | — |
| current_week | integer | no | — |
| started_at | timestamp with time zone | no | — |
| last_practiced_at | timestamp with time zone | yes | — |
| total_sessions | integer | no | — |
| is_active | boolean | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.25 `behavioural_loops`
ID: COS-DB-025
Purpose: Behavioural Loops — persisted state for the behavioural_loops surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_id | text | no | — |
| label | text | yes | — |
| chain | jsonb | no | — |
| severity | integer | yes | — |
| awareness | integer | yes | — |
| status | text | no | — |
| evidence_ids | ARRAY | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.26 `bio_signals`
ID: COS-DB-026
Purpose: Bio Signals — persisted state for the bio_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| metric | text | no | — |
| value | numeric | no | — |
| unit | text | yes | — |
| recorded_at | timestamp with time zone | no | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.27 `broadcasts`
ID: COS-DB-027
Purpose: Broadcasts — persisted state for the broadcasts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| body | text | no | — |
| segment | text | no | — |
| segment_filter | jsonb | yes | — |
| status | text | no | — |
| recipient_count | integer | yes | — |
| created_by | uuid | no | — |
| sent_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.28 `capacity_history`
ID: COS-DB-028
Purpose: Capacity History — persisted state for the capacity_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| capacity_key | text | no | — |
| from_value | integer | yes | — |
| to_value | integer | no | — |
| source | text | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.29 `challenge_participants`
ID: COS-DB-029
Purpose: Challenge Participants — persisted state for the challenge_participants surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| challenge_id | uuid | no | — |
| user_id | uuid | no | — |
| team_id | uuid | yes | — |
| current_value | integer | no | — |
| completed | boolean | no | — |
| joined_at | timestamp with time zone | no | — |

### 3.30 `chat_messages`
ID: COS-DB-030
Purpose: Chat Messages — persisted state for the chat_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| session_id | uuid | no | — |
| user_id | uuid | no | — |
| role | text | no | — |
| content | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.31 `chat_sessions`
ID: COS-DB-031
Purpose: Chat Sessions — persisted state for the chat_sessions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_type | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.32 `churn_predictions`
ID: COS-DB-032
Purpose: Churn Predictions — persisted state for the churn_predictions surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| churn_probability | numeric | no | — |
| predicted_churn_date | date | yes | — |
| top_reason | text | yes | — |
| reasons | jsonb | yes | — |
| computed_at | timestamp with time zone | no | — |

### 3.33 `collective_meditation_participants`
ID: COS-DB-033
Purpose: Collective Meditation Participants — persisted state for the collective_meditation_participants surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| meditation_id | uuid | no | — |
| user_id | uuid | no | — |
| joined_at | timestamp with time zone | no | — |

### 3.34 `collective_meditations`
ID: COS-DB-034
Purpose: Collective Meditations — persisted state for the collective_meditations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| description | text | no | — |
| type | text | no | — |
| scheduled_at | timestamp with time zone | no | — |
| duration_minutes | integer | no | — |
| status | text | no | — |
| participant_count | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.35 `community_observations`
ID: COS-DB-035
Purpose: Community Observations — persisted state for the community_observations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| content | text | no | — |
| display_mode | text | no | — |
| tags | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.36 `community_reactions`
ID: COS-DB-036
Purpose: Community Reactions — persisted state for the community_reactions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| observation_id | uuid | no | — |
| user_id | uuid | no | — |
| reaction_type | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.37 `companion_absences`
ID: COS-DB-037
Purpose: Companion Absences — persisted state for the companion_absences surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| left_at | timestamp with time zone | no | — |
| returned_at | timestamp with time zone | no | — |
| gap_days | integer | no | — |
| reemergence_message | text | yes | — |
| acknowledged | boolean | no | — |
| created_at | timestamp with time zone | no | — |

### 3.38 `companion_mood`
ID: COS-DB-038
Purpose: Companion Mood — persisted state for the companion_mood surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| mood_date | date | no | — |
| mood | text | no | — |
| intensity | numeric | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.39 `companion_presence`
ID: COS-DB-039
Purpose: Companion Presence — persisted state for the companion_presence surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| notification_decay_level | smallint | no | — |
| user_override_level | smallint | yes | — |
| last_quiet_at | timestamp with time zone | yes | — |
| last_reemergence_at | timestamp with time zone | yes | — |
| is_away | boolean | no | — |
| away_since | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.40 `companion_threads`
ID: COS-DB-040
Purpose: Companion Threads — persisted state for the companion_threads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| thread_key | text | no | — |
| thread_kind | text | no | — |
| label | text | no | — |
| thread_status | text | no | — |
| strength | numeric | no | — |
| mentions | integer | no | — |
| note | text | yes | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| resolved_at | timestamp with time zone | yes | — |
| last_session_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.41 `consciousness_fingerprint`
ID: COS-DB-041
Purpose: Consciousness Fingerprint — persisted state for the consciousness_fingerprint surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_constellation | jsonb | yes | — |
| dominant_lens | text | yes | — |
| chitta_vritti | text | yes | — |
| chakra_blocks | jsonb | yes | — |
| samskara_depth | jsonb | yes | — |
| witness_stability_curve | jsonb | yes | — |
| updated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.42 `consciousness_signals`
ID: COS-DB-042
Purpose: Consciousness Signals — persisted state for the consciousness_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_type | text | no | — |
| source_id | uuid | yes | — |
| gut_signals | jsonb | no | — |
| heart_signals | jsonb | no | — |
| head_signals | jsonb | no | — |
| witness_signals | jsonb | no | — |
| dimension_updates | jsonb | no | — |
| loops_detected | jsonb | no | — |
| chitta_vritti | text | yes | — |
| confidence | numeric | no | — |
| created_at | timestamp with time zone | no | — |
| loop_id | text | yes | — |
| body_state | text | yes | — |
| mind_state | text | yes | — |

### 3.43 `consciousness_weather`
ID: COS-DB-043
Purpose: Consciousness Weather — persisted state for the consciousness_weather surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| forecast_date | date | no | — |
| clarity_score | numeric | yes | — |
| emotional_turbulence | text | yes | — |
| loop_wind | jsonb | yes | — |
| witness_temperature | numeric | yes | — |
| forecast | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.44 `consent_events`
ID: COS-DB-044
Purpose: Consent Events — persisted state for the consent_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| scope | text | no | — |
| granted | boolean | no | — |
| created_at | timestamp with time zone | no | — |

### 3.45 `content_ingredients`
ID: COS-DB-045
Purpose: Content Ingredients — persisted state for the content_ingredients surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| kind | text | no | — |
| label | text | no | — |
| summary | text | yes | — |
| body | text | yes | — |
| practice | text | yes | — |
| depth | text | no | — |
| step_kind | text | yes | — |
| params | jsonb | no | — |
| icon | text | yes | — |
| default_minutes | integer | yes | — |
| gate_fit | ARRAY | no | — |
| energy_fit | ARRAY | no | — |
| paths | ARRAY | no | — |
| dimensions | ARRAY | no | — |
| settles_chitta | ARRAY | no | — |
| loop_targets | ARRAY | no | — |
| loop_families | ARRAY | no | — |
| min_journey_day | integer | yes | — |
| safety_class | text | no | — |
| contraindications | ARRAY | no | — |
| requires_witness_stability | numeric | yes | — |
| media_url | text | yes | — |
| status | text | no | — |
| version | integer | no | — |
| embedding | USER-DEFINED | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.46 `content_relationships`
ID: COS-DB-046
Purpose: Content Relationships — persisted state for the content_relationships surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| from_item_id | uuid | no | — |
| to_item_id | uuid | no | — |
| relationship_type | text | no | — |
| weight | real | no | — |
| confidence | real | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.47 `content_tags`
ID: COS-DB-047
Purpose: Content Tags — persisted state for the content_tags surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| slug | text | no | — |
| name | text | no | — |
| description | text | yes | — |
| item_count | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.48 `content_versions`
ID: COS-DB-048
Purpose: Content Versions — persisted state for the content_versions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| version | integer | no | — |
| content | jsonb | no | — |
| changed_by | text | no | — |
| change_notes | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.49 `credit_transactions`
ID: COS-DB-049
Purpose: Credit Transactions — persisted state for the credit_transactions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| amount_paise | bigint | no | — |
| balance_after_paise | bigint | no | — |
| kind | text | no | — |
| description | text | yes | — |
| created_at | timestamp with time zone | no | — |
| type | text | yes | — |
| credits_paise | bigint | yes | — |
| razorpay_payment_id | text | yes | — |
| razorpay_order_id | text | yes | — |

### 3.50 `crisis_events`
ID: COS-DB-050
Purpose: Crisis Events — persisted state for the crisis_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| surface | text | no | — |
| severity | text | no | — |
| matched | ARRAY | no | — |
| action | text | no | — |
| session_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.51 `cross_pollination_log`
ID: COS-DB-051
Purpose: Cross Pollination Log — persisted state for the cross_pollination_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_practice | text | no | — |
| target_practice | text | no | — |
| reason | text | no | — |
| effectiveness_score | numeric | yes | — |
| plateau_detected_at | timestamp with time zone | no | — |
| suggestion_accepted | boolean | yes | — |
| sessions_before_plateau | integer | no | — |
| user_learning_map | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.52 `curiosity_cooldowns`
ID: COS-DB-052
Purpose: Curiosity Cooldowns — persisted state for the curiosity_cooldowns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| last_asked_at | timestamp with time zone | yes | — |
| next_eligible_at | timestamp with time zone | yes | — |
| consecutive_skips | integer | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.53 `curiosity_queue`
ID: COS-DB-053
Purpose: Curiosity Queue — persisted state for the curiosity_queue surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| confidence_scores | jsonb | no | — |
| active_question | text | yes | — |
| active_question_context | text | yes | — |
| active_question_impact | text | yes | — |
| asked_at | timestamp with time zone | yes | — |
| cooldown_until | timestamp with time zone | yes | — |
| total_questions_asked | integer | no | — |
| total_questions_answered | integer | no | — |
| total_questions_skipped | integer | no | — |
| answer_history | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.54 `curriculum_lessons`
ID: COS-DB-054
Purpose: Curriculum Lessons — persisted state for the curriculum_lessons surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| module_id | uuid | no | — |
| pillar_id | uuid | no | — |
| title | text | no | — |
| teaching_content | text | no | — |
| practice_instructions | jsonb | yes | — |
| reflection_prompts | jsonb | yes | — |
| tasks | jsonb | yes | — |
| practice_duration_minutes | integer | no | — |
| order_index | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.55 `curriculum_modules`
ID: COS-DB-055
Purpose: Curriculum Modules — persisted state for the curriculum_modules surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| subtitle | text | no | — |
| description | text | no | — |
| icon | text | no | — |
| color | text | no | — |
| duration_days | integer | no | — |
| order_index | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.56 `daily_dimension_summary`
ID: COS-DB-056
Purpose: Daily Dimension Summary — persisted state for the daily_dimension_summary surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| summary_date | date | no | — |
| thought_score | numeric | no | — |
| emotion_score | numeric | no | — |
| body_score | numeric | no | — |
| awareness_score | numeric | no | — |
| signal_count | integer | no | — |
| confidence_avg | numeric | no | — |
| is_calibration_day | boolean | no | — |
| calibration_data | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.57 `daily_engine_plans`
ID: COS-DB-057
Purpose: Daily Engine Plans — persisted state for the daily_engine_plans surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| plan_date | date | no | — |
| tasks | jsonb | no | — |
| guide_context | jsonb | no | — |
| journal_prompts | jsonb | no | — |
| presence_card | jsonb | no | — |
| evening_reflection | jsonb | no | — |
| time_slot_generated | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.58 `daily_game`
ID: COS-DB-058
Purpose: Daily Game — persisted state for the daily_game surface.
Primary key: user_id, assigned_at

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| game_id | text | no | — |
| assigned_at | date | no | — |
| completed_at | timestamp with time zone | yes | — |
| streak | integer | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.59 `daily_journeys`
ID: COS-DB-059
Purpose: Daily Journeys — persisted state for the daily_journeys surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| date | date | no | — |
| morning_session_id | uuid | yes | — |
| evening_session_id | uuid | yes | — |
| status | USER-DEFINED | no | — |
| theme | text | yes | — |
| mood | text | yes | — |
| analysis | jsonb | yes | — |
| practice_type | USER-DEFINED | yes | — |
| practice_duration | integer | yes | — |
| practice_completed | boolean | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.60 `daily_memory_synthesis`
ID: COS-DB-060
Purpose: Daily Memory Synthesis — persisted state for the daily_memory_synthesis surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| synthesis_date | date | no | — |
| summary | text | no | — |
| key_themes | ARRAY | yes | — |
| loops_touched | ARRAY | yes | — |
| mood_signal | text | yes | — |
| v_level_at_time | numeric | yes | — |
| source_counts | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.61 `daily_rituals`
ID: COS-DB-061
Purpose: Daily Rituals — persisted state for the daily_rituals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| ritual_date | date | no | — |
| ritual_type | text | no | — |
| content | text | yes | — |
| context_used | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| user_engaged | boolean | no | — |
| metadata | jsonb | no | — |
| user_engaged_at | timestamp with time zone | yes | — |

### 3.62 `daily_sankalpa`
ID: COS-DB-062
Purpose: Daily Sankalpa — persisted state for the daily_sankalpa surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| sankalpa_date | date | no | — |
| intention | text | no | — |
| theme_id | uuid | yes | — |
| source | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.63 `daily_session_logs`
ID: COS-DB-063
Purpose: Daily Session Logs — persisted state for the daily_session_logs surface.
Primary key: user_id, log_date

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| log_date | date | no | — |
| sessions | jsonb | yes | — |
| last_theme | jsonb | yes | — |

### 3.64 `daily_sessions`
ID: COS-DB-064
Purpose: Daily Sessions — persisted state for the daily_sessions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_date | date | no | — |
| session_type | text | yes | — |
| guru_id | text | yes | — |
| quality_score | numeric | yes | — |
| duration_seconds | integer | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.65 `daily_tasks`
ID: COS-DB-065
Purpose: Daily Tasks — persisted state for the daily_tasks surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| task_date | date | no | — |
| time_slot | text | no | — |
| title | text | no | — |
| description | text | no | — |
| domain | text | no | — |
| status | text | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.66 `daily_themes`
ID: COS-DB-066
Purpose: Daily Themes — persisted state for the daily_themes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| theme_date | date | no | — |
| title | text | no | — |
| description | text | yes | — |
| focus_areas | jsonb | no | — |
| affirmation | text | yes | — |
| sequence_no | integer | no | — |
| max_depth | integer | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| current_depth | integer | no | — |
| sub_angle | text | yes | — |
| evolution_status | text | no | — |
| deepened_explore | jsonb | yes | — |
| deepened_wisdom | text | yes | — |
| deepened_reasoning | text | yes | — |
| recommended_practice | jsonb | yes | — |
| last_evolved_at | timestamp with time zone | yes | — |
| deepened_practice | text | yes | — |
| deepened_identity | text | yes | — |
| theme_rationale | jsonb | yes | — |
| daily_intentions | jsonb | yes | — |
| action_items | jsonb | yes | — |
| felt_sense_opener | text | yes | — |
| inner_inquiry | text | yes | — |
| engagement_question | text | yes | — |
| micro_practice | jsonb | yes | — |
| micro_prompt | text | yes | — |
| real_life_trigger | text | yes | — |
| resistance_warning | text | yes | — |
| forbidden_thing | text | yes | — |
| evening_close | text | yes | — |
| tradition_lens | text | yes | — |
| chakra_focus | text | yes | — |
| spiral_marker | text | yes | — |
| yesterday_bridge | text | yes | — |
| completed | boolean | no | — |
| theme_quality | numeric | yes | — |
| day_arc | jsonb | yes | — |
| handoffs | jsonb | yes | — |
| opening_prompt | text | yes | — |

### 3.67 `daily_user_context`
ID: COS-DB-067
Purpose: Daily User Context — persisted state for the daily_user_context surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_date | date | no | — |
| morning_completed | boolean | yes | — |
| midday_completed | boolean | yes | — |
| evening_completed | boolean | yes | — |
| mood_score | numeric | yes | — |
| energy_score | numeric | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.68 `data_export_requests`
ID: COS-DB-068
Purpose: Data Export Requests — persisted state for the data_export_requests surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| export_type | text | no | — |
| status | text | no | — |
| tables_included | ARRAY | yes | — |
| download_url | text | yes | — |
| expires_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.69 `day_chains`
ID: COS-DB-069
Purpose: Day Chains — persisted state for the day_chains surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| journey_id | uuid | yes | — |
| date | date | no | — |
| theme | text | no | — |
| intention | text | yes | — |
| blocks | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.70 `day_feedback`
ID: COS-DB-070
Purpose: Day Feedback — persisted state for the day_feedback surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| journey_id | uuid | yes | — |
| adaptive_day_id | uuid | yes | — |
| date | date | no | — |
| rating | integer | no | — |
| feedback_text | text | yes | — |
| categories | ARRAY | yes | — |
| pain_points | text | yes | — |
| feature_suggestions | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.71 `deep_mirror_runs`
ID: COS-DB-071
Purpose: Deep Mirror Runs — persisted state for the deep_mirror_runs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| status | text | no | — |
| mode | text | no | — |
| target_minutes | integer | no | — |
| answers | jsonb | no | — |
| asked_ids | ARRAY | no | — |
| suppressed_ids | ARRAY | no | — |
| deferred | jsonb | no | — |
| traits | jsonb | no | — |
| core_opt_ins | ARRAY | no | — |
| sitting_index | integer | no | — |
| elapsed_seconds | integer | no | — |
| started_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |

### 3.72 `device_signals`
ID: COS-DB-072
Purpose: Device Signals — persisted state for the device_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| signal_type | text | no | — |
| category | text | yes | — |
| value | numeric | no | — |
| bucket_start | timestamp with time zone | no | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.73 `dimension_map_scores`
ID: COS-DB-073
Purpose: Dimension Map Scores — persisted state for the dimension_map_scores surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| category | text | no | — |
| dimension_name | text | no | — |
| score | numeric | yes | — |
| signal_count | integer | yes | — |
| discovery_source | text | yes | — |
| trend | text | yes | — |
| last_signal_at | timestamp with time zone | yes | — |
| history | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.74 `dimension_scores`
ID: COS-DB-074
Purpose: Dimension Scores — persisted state for the dimension_scores surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| dimension_id | text | yes | — |
| dimension | text | yes | — |
| score | numeric | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.75 `director_brain_edges`
ID: COS-DB-075
Purpose: Director Brain Edges — persisted state for the director_brain_edges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| source_id | uuid | yes | — |
| target_id | uuid | yes | — |
| relationship | text | no | — |
| weight | numeric | yes | — |
| properties | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.76 `director_brain_feedback`
ID: COS-DB-076
Purpose: Director Brain Feedback — persisted state for the director_brain_feedback surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| shot_id | uuid | yes | — |
| feedback_text | text | no | — |
| interpretation | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.77 `director_brain_films`
ID: COS-DB-077
Purpose: Director Brain Films — persisted state for the director_brain_films surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| year | integer | yes | — |
| director | text | yes | — |
| genre | ARRAY | yes | — |
| themes | ARRAY | yes | — |
| dna | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.78 `director_brain_grammar_rules`
ID: COS-DB-078
Purpose: Director Brain Grammar Rules — persisted state for the director_brain_grammar_rules surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| technique | text | no | — |
| category | text | no | — |
| effect | text | no | — |
| mechanism | text | no | — |
| examples | jsonb | yes | — |
| related_rules | ARRAY | yes | — |
| confidence | integer | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.79 `director_brain_nodes`
ID: COS-DB-079
Purpose: Director Brain Nodes — persisted state for the director_brain_nodes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| film_id | uuid | yes | — |
| node_type | text | no | — |
| label | text | no | — |
| properties | jsonb | yes | — |
| embedding | USER-DEFINED | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.80 `director_brain_scenes`
ID: COS-DB-080
Purpose: Director Brain Scenes — persisted state for the director_brain_scenes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| film_id | uuid | yes | — |
| scene_number | integer | no | — |
| title | text | no | — |
| description | text | yes | — |
| location | text | yes | — |
| time_of_day | text | yes | — |
| characters | ARRAY | yes | — |
| narrative_purpose | text | yes | — |
| emotional_arc | jsonb | yes | — |
| themes | ARRAY | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.81 `director_brain_shots`
ID: COS-DB-081
Purpose: Director Brain Shots — persisted state for the director_brain_shots surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| scene_id | uuid | yes | — |
| shot_number | integer | no | — |
| description | text | yes | — |
| duration_seconds | numeric | yes | — |
| intent | text | yes | — |
| narrative_purpose | text | yes | — |
| audience_effect | text | yes | — |
| emotion | jsonb | yes | — |
| technical | jsonb | yes | — |
| decision | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.82 `director_brain_simulations`
ID: COS-DB-082
Purpose: Director Brain Simulations — persisted state for the director_brain_simulations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| shot_id | uuid | yes | — |
| changes | jsonb | yes | — |
| result | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.83 `domains`
ID: COS-DB-083
Purpose: Domains — persisted state for the domains surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| icon | text | no | — |
| color | text | no | — |
| description | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.84 `dream_entries`
ID: COS-DB-084
Purpose: Dream Entries — persisted state for the dream_entries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| dream_date | date | no | — |
| content | text | no | — |
| emotions | ARRAY | yes | — |
| symbols | ARRAY | yes | — |
| ai_decoded_theme | text | yes | — |
| ai_analysis | jsonb | yes | — |
| samskara_links | ARRAY | yes | — |
| lucidity_level | integer | yes | — |
| vividness | integer | yes | — |
| linked_theme_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.85 `drill_attempts`
ID: COS-DB-085
Purpose: Drill Attempts — persisted state for the drill_attempts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| capability_id | text | no | — |
| drill_id | text | no | — |
| modality | text | yes | — |
| outcome | text | yes | — |
| metrics | jsonb | yes | — |
| duration_seconds | integer | yes | — |
| note | text | yes | — |
| at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.86 `engagement_events`
ID: COS-DB-086
Purpose: Engagement Events — persisted state for the engagement_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| event_type | text | no | — |
| surface | text | yes | — |
| target_id | text | yes | — |
| source | text | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.87 `engine_decisions`
ID: COS-DB-087
Purpose: Engine Decisions — persisted state for the engine_decisions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| engine | text | no | — |
| brain_mode | text | no | — |
| policy_version | text | no | — |
| input_hash | text | no | — |
| chosen | jsonb | no | — |
| alternatives | jsonb | no | — |
| confidence | numeric | yes | — |
| latency_ms | integer | yes | — |
| crisis | boolean | no | — |
| created_at | timestamp with time zone | no | — |

### 3.88 `engine_logs`
ID: COS-DB-088
Purpose: Engine Logs — persisted state for the engine_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| engine_name | text | no | — |
| trigger_type | text | no | — |
| result | jsonb | yes | — |
| error | text | yes | — |
| duration_ms | integer | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.89 `engine_signals`
ID: COS-DB-089
Purpose: Engine Signals — persisted state for the engine_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| signal_type | text | no | — |
| practice_id | text | yes | — |
| level_hint | integer | yes | — |
| master_id | text | yes | — |
| loop_id | text | yes | — |
| domain | text | yes | — |
| urgency | numeric | no | — |
| source | text | no | — |
| context | jsonb | yes | — |
| consumed_at | timestamp with time zone | yes | — |
| expires_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.90 `enrolled_programs`
ID: COS-DB-090
Purpose: Enrolled Programs — persisted state for the enrolled_programs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| program_id | uuid | no | — |
| status | text | no | — |
| current_day | integer | no | — |
| started_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| guru_id | text | yes | — |

### 3.91 `enterprise_notifications`
ID: COS-DB-091
Purpose: Enterprise Notifications — persisted state for the enterprise_notifications surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| user_id | uuid | yes | — |
| type | text | no | — |
| title | text | no | — |
| body | text | no | — |
| read | boolean | no | — |
| severity | text | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.92 `environment_scans`
ID: COS-DB-092
Purpose: Environment Scans — persisted state for the environment_scans surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| light_level | numeric | yes | — |
| sound_level | numeric | yes | — |
| air_quality | numeric | yes | — |
| temperature | numeric | yes | — |
| location_pattern | text | yes | — |
| screen_time | integer | yes | — |
| social_proximity | integer | yes | — |
| source | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.93 `evening_reflections`
ID: COS-DB-093
Purpose: Evening Reflections — persisted state for the evening_reflections surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| reflection_date | date | no | — |
| mood | integer | yes | — |
| energy | integer | yes | — |
| gratitudes | jsonb | yes | — |
| highlights | text | yes | — |
| challenges | text | yes | — |
| lessons | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.94 `evidence_records`
ID: COS-DB-094
Purpose: Evidence Records — persisted state for the evidence_records surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| universe_id | text | yes | — |
| system_id | text | yes | — |
| mirror_id | text | yes | — |
| dimension_key | text | yes | — |
| layer | text | no | — |
| kind | text | no | — |
| value | double precision | yes | — |
| qualitative | text | yes | — |
| source | text | no | — |
| source_id | text | yes | — |
| method | text | no | — |
| confidence | double precision | no | — |
| context | text | yes | — |
| observed_at | timestamp with time zone | no | — |
| valid_until | timestamp with time zone | yes | — |
| prev_value | double precision | yes | — |
| delta | double precision | yes | — |
| user_verified | boolean | no | — |
| consent_scope | text | no | — |
| ontology_version | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.95 `feature_flags`
ID: COS-DB-095
Purpose: Feature Flags — persisted state for the feature_flags surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| key | text | no | — |
| enabled | boolean | no | — |
| rollout_pct | integer | no | — |
| target_user_ids | ARRAY | yes | — |
| description | text | yes | — |
| updated_by | uuid | yes | — |
| updated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.96 `first_eleven_progress`
ID: COS-DB-096
Purpose: First Eleven Progress — persisted state for the first_eleven_progress surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| current_session | integer | no | — |
| completed_sessions | ARRAY | no | — |
| answers | jsonb | no | — |
| carry_seeds | jsonb | no | — |
| skipped | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.97 `foundation_progress`
ID: COS-DB-097
Purpose: Foundation Progress — persisted state for the foundation_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| current_session | integer | yes | — |
| total_sessions | integer | yes | — |
| completed | boolean | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.98 `fractal_patterns`
ID: COS-DB-098
Purpose: Fractal Patterns — persisted state for the fractal_patterns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_id | text | no | — |
| loop_name | text | yes | — |
| scales_present | ARRAY | no | — |
| micro_evidence | jsonb | yes | — |
| meso_evidence | jsonb | yes | — |
| macro_evidence | jsonb | yes | — |
| insight | text | yes | — |
| detected_at | timestamp with time zone | no | — |

### 3.99 `fused_signals`
ID: COS-DB-099
Purpose: Fused Signals — persisted state for the fused_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| computed_at | timestamp with time zone | no | — |
| hrv_norm | numeric | yes | — |
| stress_norm | numeric | yes | — |
| focus_norm | numeric | yes | — |
| burnout_risk | numeric | yes | — |
| recommended_action | text | yes | — |
| detected_loops | ARRAY | no | — |
| inputs_summary | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.100 `future_self_whispers`
ID: COS-DB-100
Purpose: Future Self Whispers — persisted state for the future_self_whispers surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| whisper | text | no | — |
| tone | text | yes | — |
| consumed_at | timestamp with time zone | yes | — |
| expires_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| source_spine_id | uuid | yes | — |

### 3.101 `game_sessions`
ID: COS-DB-101
Purpose: Game Sessions — persisted state for the game_sessions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| game_id | text | no | — |
| phase | text | no | — |
| started_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| paused_at | timestamp with time zone | yes | — |
| duration_ms | integer | yes | — |
| signals | jsonb | yes | — |
| reflection | text | yes | — |
| outcome | text | yes | — |
| karma_awarded | integer | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.102 `games`
ID: COS-DB-102
Purpose: Games — persisted state for the games surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| game_type | text | no | — |
| mechanics | jsonb | no | — |
| scoring_rules | jsonb | no | — |
| observation_outputs | ARRAY | no | — |
| estimated_minutes | integer | yes | — |
| replayable | boolean | no | — |

### 3.103 `geo_anchors`
ID: COS-DB-103
Purpose: Geo Anchors — persisted state for the geo_anchors surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| lat_bucket | integer | no | — |
| lng_bucket | integer | no | — |
| place_label | text | yes | — |
| visit_count | integer | no | — |
| suggested_practice | text | yes | — |
| last_seen_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.104 `geo_practice_anchors`
ID: COS-DB-104
Purpose: Geo Practice Anchors — persisted state for the geo_practice_anchors surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| label | text | no | — |
| practice_type | text | no | — |
| latitude | double precision | yes | — |
| longitude | double precision | yes | — |
| location_name | text | yes | — |
| encrypted_data | text | yes | — |
| usage_count | integer | yes | — |
| effectiveness_score | numeric | yes | — |
| is_active | boolean | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.105 `graduation_reports`
ID: COS-DB-105
Purpose: Graduation Reports — persisted state for the graduation_reports surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| archetype | text | no | — |
| archetype_subtype | text | yes | — |
| archetype_reason | text | no | — |
| one_sentence | text | no | — |
| pull_skill | text | yes | — |
| avoid_skill | text | yes | — |
| home_skills | ARRAY | yes | — |
| dominant_guna | text | yes | — |
| guna_ratio | jsonb | yes | — |
| dosha_pattern | text | yes | — |
| active_loops | jsonb | yes | — |
| dissolved_loops | jsonb | yes | — |
| shadow_map | jsonb | yes | — |
| bypass_risk | text | yes | — |
| recommended_lineage | text | yes | — |
| recommended_gurus | ARRAY | yes | — |
| pace_profile | text | yes | — |
| companion_tone | text | yes | — |
| priority_domain | text | yes | — |
| avg_mood | numeric | yes | — |
| avg_energy | numeric | yes | — |
| avg_clarity | numeric | yes | — |
| truth_arc | numeric | yes | — |
| best_insight | text | yes | — |
| full_analysis | jsonb | yes | — |
| source_counts | jsonb | yes | — |
| model_used | text | yes | — |
| generated_at | timestamp with time zone | no | — |
| seen_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.106 `graph_edges`
ID: COS-DB-106
Purpose: Graph Edges — persisted state for the graph_edges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| type | text | no | — |
| from | text | no | — |
| to | text | no | — |
| weight | double precision | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.107 `graph_nodes`
ID: COS-DB-107
Purpose: Graph Nodes — persisted state for the graph_nodes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| type | text | no | — |
| label | text | no | — |
| uri | text | no | — |
| data | jsonb | no | — |
| aliases | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.108 `growth_trajectories`
ID: COS-DB-108
Purpose: Growth Trajectories — persisted state for the growth_trajectories surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| metric | text | no | — |
| window_days | integer | no | — |
| delta | numeric | yes | — |
| direction | text | no | — |
| computed_on | date | no | — |
| created_at | timestamp with time zone | no | — |

### 3.109 `guide_commitments`
ID: COS-DB-109
Purpose: Guide Commitments — persisted state for the guide_commitments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| mode | text | yes | — |
| master_id | text | yes | — |
| summary | text | no | — |
| source_message | text | yes | — |
| check_back_at | timestamp with time zone | no | — |
| status | text | no | — |
| outcome_note | text | yes | — |
| chain_parent_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.110 `guide_home_snapshots`
ID: COS-DB-110
Purpose: Guide Home Snapshots — persisted state for the guide_home_snapshots surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| greeting | text | yes | — |
| cards | jsonb | no | — |
| fingerprint | text | yes | — |
| generated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.111 `guide_inquiries`
ID: COS-DB-111
Purpose: Guide Inquiries — persisted state for the guide_inquiries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| mode | text | no | — |
| stage | text | no | — |
| status | text | no | — |
| summary | text | yes | — |
| key_insights | jsonb | no | — |
| related_people | jsonb | no | — |
| related_entry_ids | ARRAY | no | — |
| last_touched_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.112 `guide_inquiry_messages`
ID: COS-DB-112
Purpose: Guide Inquiry Messages — persisted state for the guide_inquiry_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| inquiry_id | uuid | no | — |
| role | text | no | — |
| mode | text | yes | — |
| content | text | no | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.113 `guide_messages`
ID: COS-DB-113
Purpose: Guide Messages — persisted state for the guide_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| role | text | yes | — |
| content | text | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.114 `guide_turns`
ID: COS-DB-114
Purpose: Guide Turns — persisted state for the guide_turns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| surface | text | no | — |
| master_id | text | yes | — |
| mode | text | yes | — |
| user_chars | integer | yes | — |
| assistant_chars | integer | yes | — |
| estimated_output_tokens | integer | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.115 `guru_memory`
ID: COS-DB-115
Purpose: Guru Memory — persisted state for the guru_memory surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| memory_type | text | no | — |
| content | text | no | — |
| context | jsonb | yes | — |
| importance | integer | yes | — |
| last_referenced | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| category | text | yes | — |
| content_embedding | USER-DEFINED | yes | — |
| content_tsv | tsvector | yes | — |
| memory_layer | text | no | — |
| linked_memory_ids | ARRAY | yes | — |
| parent_memory_id | uuid | yes | — |
| consolidated_into | uuid | yes | — |
| pattern_cluster | text | yes | — |
| is_consolidated | boolean | yes | — |
| decay_factor | numeric | yes | — |
| access_count | integer | yes | — |
| last_accessed_at | timestamp with time zone | yes | — |

### 3.116 `guru_program_enrollments`
ID: COS-DB-116
Purpose: Guru Program Enrollments — persisted state for the guru_program_enrollments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| guru_id | uuid | no | — |
| program_id | uuid | no | — |
| status | text | no | — |
| current_day | integer | no | — |
| started_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.117 `guru_rotations`
ID: COS-DB-117
Purpose: Guru Rotations — persisted state for the guru_rotations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| from_guru_id | text | yes | — |
| to_guru_id | text | no | — |
| reason | text | yes | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.118 `guru_shishya_relationships`
ID: COS-DB-118
Purpose: Guru Shishya Relationships — persisted state for the guru_shishya_relationships surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| guru_id | text | no | — |
| guru_name | text | yes | — |
| total_sessions | integer | yes | — |
| current_streak | integer | yes | — |
| last_session_at | timestamp with time zone | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.119 `higher_self_letters`
ID: COS-DB-119
Purpose: Higher Self Letters — persisted state for the higher_self_letters surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| week_start | date | no | — |
| letter_text | text | no | — |
| signal_sources | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.120 `human_map_dimensions`
ID: COS-DB-120
Purpose: Human Map Dimensions — persisted state for the human_map_dimensions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| dimension_id | text | no | — |
| category | text | no | — |
| score | integer | no | — |
| confidence | numeric | no | — |
| discovered | boolean | no | — |
| evidence | text | yes | — |
| last_updated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.121 `human_model_snapshots`
ID: COS-DB-121
Purpose: Human Model Snapshots — persisted state for the human_model_snapshots surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| model | jsonb | no | — |
| version | integer | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.122 `human_state_latest`
ID: COS-DB-122
Purpose: Human State Latest — persisted state for the human_state_latest surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | yes | — |
| captured_on | date | yes | — |
| v_level | numeric | yes | — |
| h_level | numeric | yes | — |
| state | jsonb | yes | — |
| top_mirrors | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.123 `human_states`
ID: COS-DB-123
Purpose: Human States — persisted state for the human_states surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| captured_on | date | no | — |
| v_level | numeric | yes | — |
| h_level | numeric | yes | — |
| state | jsonb | no | — |
| top_mirrors | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.124 `impersonation_logs`
ID: COS-DB-124
Purpose: Impersonation Logs — persisted state for the impersonation_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| admin_id | uuid | no | — |
| target_user_id | uuid | no | — |
| reason | text | yes | — |
| started_at | timestamp with time zone | no | — |
| ended_at | timestamp with time zone | yes | — |

### 3.125 `inside_jokes`
ID: COS-DB-125
Purpose: Inside Jokes — persisted state for the inside_jokes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| joke_key | text | no | — |
| phrase | text | no | — |
| origin_context | text | yes | — |
| origin_date | timestamp with time zone | no | — |
| times_referenced | integer | no | — |
| last_referenced_at | timestamp with time zone | yes | — |
| tags | ARRAY | yes | — |
| active | boolean | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.126 `insight_confirmations`
ID: COS-DB-126
Purpose: Insight Confirmations — persisted state for the insight_confirmations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| insight_id | text | no | — |
| status | text | no | — |
| note | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.127 `intelligence_scores`
ID: COS-DB-127
Purpose: Intelligence Scores — persisted state for the intelligence_scores surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| score_type | text | no | — |
| score | numeric | yes | — |
| band | text | yes | — |
| recorded_on | date | no | — |
| created_at | timestamp with time zone | no | — |

### 3.128 `journal_analyses`
ID: COS-DB-128
Purpose: Journal Analyses — persisted state for the journal_analyses surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| entry_id | uuid | no | — |
| user_id | uuid | no | — |
| status | text | no | — |
| version | integer | no | — |
| content_hash | text | yes | — |
| summary | text | yes | — |
| concerns | jsonb | no | — |
| uncertainties | jsonb | no | — |
| exploration_suggestions | jsonb | no | — |
| model | text | yes | — |
| error | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.129 `journal_connections`
ID: COS-DB-129
Purpose: Journal Connections — persisted state for the journal_connections surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| from_type | text | no | — |
| from_id | uuid | no | — |
| to_type | text | no | — |
| to_id | uuid | no | — |
| relation | text | no | — |
| confidence | real | no | — |
| explanation | text | yes | — |
| provenance | text | no | — |
| user_state | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.130 `journal_drafts`
ID: COS-DB-130
Purpose: Journal Drafts — persisted state for the journal_drafts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | yes | — |
| content | text | no | — |
| mood | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| kind | text | yes | — |

### 3.131 `journal_emotional_signals`
ID: COS-DB-131
Purpose: Journal Emotional Signals — persisted state for the journal_emotional_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| entry_id | uuid | no | — |
| user_id | uuid | no | — |
| segment_id | uuid | yes | — |
| emotion | text | no | — |
| family | text | yes | — |
| confidence | real | no | — |
| evidence | text | yes | — |
| source | text | no | — |
| user_state | text | no | — |
| user_correction | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.132 `journal_entries`
ID: COS-DB-132
Purpose: Journal Entries — persisted state for the journal_entries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| thread_id | uuid | yes | — |
| title | text | yes | — |
| content | text | no | — |
| mood | text | yes | — |
| tags | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| metadata | jsonb | no | — |
| kind | text | no | — |
| occurred_at | timestamp with time zone | yes | — |
| media | jsonb | no | — |
| entities | jsonb | no | — |
| sentiment | text | yes | — |
| processed_at | timestamp with time zone | yes | — |
| entry_kind | text | no | — |
| source_channel | text | yes | — |
| audio_path | text | yes | — |
| duration_ms | integer | yes | — |
| analysis_status | text | no | — |

### 3.133 `journal_entry_themes`
ID: COS-DB-133
Purpose: Journal Entry Themes — persisted state for the journal_entry_themes surface.
Primary key: entry_id, theme_id

| Column | Type | Null | Default |
|---|---|---|---|
| entry_id | uuid | no | — |
| theme_id | uuid | no | — |
| confidence | real | no | — |

### 3.134 `journal_exploration_messages`
ID: COS-DB-134
Purpose: Journal Exploration Messages — persisted state for the journal_exploration_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| exploration_id | uuid | no | — |
| role | text | no | — |
| content | text | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.135 `journal_explorations`
ID: COS-DB-135
Purpose: Journal Explorations — persisted state for the journal_explorations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| entry_id | uuid | yes | — |
| theme_id | uuid | yes | — |
| method_id | text | no | — |
| method_family | text | no | — |
| title | text | no | — |
| status | text | no | — |
| summary | text | yes | — |
| source | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| master_id | text | yes | — |
| metadata | jsonb | no | — |

### 3.136 `journal_insights`
ID: COS-DB-136
Purpose: Journal Insights — persisted state for the journal_insights surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| theme_id | uuid | yes | — |
| statement | text | no | — |
| explanation | text | no | — |
| supporting_entry_ids | jsonb | no | — |
| entry_count | integer | no | — |
| status | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.137 `journal_observations`
ID: COS-DB-137
Purpose: Journal Observations — persisted state for the journal_observations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| entry_id | uuid | yes | — |
| exploration_id | uuid | yes | — |
| method_id | text | yes | — |
| text | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.138 `journal_segments`
ID: COS-DB-138
Purpose: Journal Segments — persisted state for the journal_segments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| entry_id | uuid | no | — |
| user_id | uuid | no | — |
| position | integer | no | — |
| title | text | no | — |
| summary | text | yes | — |
| excerpt | text | yes | — |
| confidence | real | no | — |
| created_at | timestamp with time zone | no | — |

### 3.139 `journal_themes`
ID: COS-DB-139
Purpose: Journal Themes — persisted state for the journal_themes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| name | text | no | — |
| slug | text | no | — |
| description | text | yes | — |
| entry_count | integer | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| confidence | real | no | — |
| user_state | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.140 `journal_thoughts`
ID: COS-DB-140
Purpose: Journal Thoughts — persisted state for the journal_thoughts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| entry_id | uuid | no | — |
| user_id | uuid | no | — |
| segment_id | uuid | yes | — |
| kind | text | no | — |
| text | text | no | — |
| evidence | text | yes | — |
| confidence | real | no | — |
| source | text | no | — |
| user_state | text | no | — |
| user_correction | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.141 `journal_threads`
ID: COS-DB-141
Purpose: Journal Threads — persisted state for the journal_threads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| intention | text | yes | — |
| status | text | no | — |
| entry_count | integer | no | — |
| last_entry_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.142 `journal_user_feedback`
ID: COS-DB-142
Purpose: Journal User Feedback — persisted state for the journal_user_feedback surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| target_type | text | no | — |
| target_id | uuid | no | — |
| feedback | text | no | — |
| note | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.143 `journey_assessments`
ID: COS-DB-143
Purpose: Journey Assessments — persisted state for the journey_assessments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| completed_at | timestamp with time zone | no | — |
| overall_band | numeric | no | — |
| dimension_bands | jsonb | no | — |
| v_level_baseline | numeric | no | — |
| v_level_current | numeric | no | — |
| v_level_delta | numeric | no | — |
| integration_score | numeric | no | — |
| witness_gap | numeric | no | — |
| witness_stability | numeric | no | — |
| witness_depth | numeric | no | — |
| dominant_brain | text | no | — |
| path_scores | jsonb | no | — |
| primary_path | text | no | — |
| secondary_path | text | no | — |
| archetype_primary | text | no | — |
| archetype_shadow | text | no | — |
| top_loops | ARRAY | no | — |
| loop_families | ARRAY | no | — |
| belief_level | text | no | — |
| attachment_style | text | no | — |
| circadian_peak | text | no | — |
| emotion_maturity | numeric | no | — |
| somatic_awareness | numeric | no | — |
| purpose_clarity | numeric | no | — |
| critic_volume | numeric | no | — |
| shadow_owned | numeric | no | — |
| chitta_vritti | numeric | no | — |
| app_relationship | text | no | — |
| h_capacities | jsonb | no | — |
| raw_answers | jsonb | no | — |
| question_count | integer | no | — |

### 3.144 `journey_group_members`
ID: COS-DB-144
Purpose: Journey Group Members — persisted state for the journey_group_members surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| group_id | uuid | no | — |
| user_id | uuid | no | — |
| joined_at | timestamp with time zone | no | — |
| status | text | no | — |

### 3.145 `journey_groups`
ID: COS-DB-145
Purpose: Journey Groups — persisted state for the journey_groups surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| description | text | no | — |
| type | text | no | — |
| max_members | integer | no | — |
| duration_days | integer | no | — |
| starts_at | timestamp with time zone | no | — |
| status | text | no | — |
| created_by | uuid | no | — |
| created_at | timestamp with time zone | no | — |

### 3.146 `journey_harvest`
ID: COS-DB-146
Purpose: Journey Harvest — persisted state for the journey_harvest surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| harvest_date | date | no | — |
| insight | text | no | — |
| theme_id | uuid | yes | — |
| session_id | uuid | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.147 `karma_actions`
ID: COS-DB-147
Purpose: Karma Actions — persisted state for the karma_actions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| intention | text | yes | — |
| action | text | no | — |
| consequence | text | yes | — |
| awareness | integer | yes | — |
| correction | text | yes | — |
| user_verified | boolean | no | — |
| observed_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.148 `karma_events`
ID: COS-DB-148
Purpose: Karma Events — persisted state for the karma_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| base_points | integer | no | — |
| weight | numeric | no | — |
| awarded | integer | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.149 `karma_verification_log`
ID: COS-DB-149
Purpose: Karma Verification Log — persisted state for the karma_verification_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_text | text | yes | — |
| source_type | text | yes | — |
| source_id | uuid | yes | — |
| verified | boolean | no | — |
| breakthrough_id | text | yes | — |
| rarity | text | yes | — |
| reasoning | text | yes | — |
| ai_model | text | yes | — |
| awarded | integer | no | — |
| reject_reason | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.150 `knowledge_claims`
ID: COS-DB-150
Purpose: Knowledge Claims — persisted state for the knowledge_claims surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| subject_node_id | text | no | — |
| predicate | text | no | — |
| object_node_id | text | no | — |
| source_id | text | yes | — |
| evidence_type | text | no | — |
| confidence | double precision | no | — |
| created_at | timestamp with time zone | no | — |

### 3.151 `knowledge_domains`
ID: COS-DB-151
Purpose: Knowledge Domains — persisted state for the knowledge_domains surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| name | text | no | — |
| description | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.152 `knowledge_edges`
ID: COS-DB-152
Purpose: Knowledge Edges — persisted state for the knowledge_edges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| source_node_id | text | no | — |
| target_node_id | text | no | — |
| relationship_type | text | no | — |
| weight | double precision | no | — |
| confidence | double precision | no | — |
| metadata | jsonb | no | — |
| source_ids | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |

### 3.153 `knowledge_nodes`
ID: COS-DB-153
Purpose: Knowledge Nodes — persisted state for the knowledge_nodes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| slug | text | no | — |
| name | text | no | — |
| description | text | no | — |
| node_type | text | no | — |
| domain | text | no | — |
| aliases | ARRAY | no | — |
| metadata | jsonb | no | — |
| embedding | USER-DEFINED | yes | — |
| source_ids | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.154 `knowledge_sources`
ID: COS-DB-154
Purpose: Knowledge Sources — persisted state for the knowledge_sources surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| title | text | no | — |
| author | text | yes | — |
| tradition | text | yes | — |
| source_type | text | no | — |
| url | text | yes | — |
| publication_year | integer | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.155 `legacy_guardians`
ID: COS-DB-155
Purpose: Legacy Guardians — persisted state for the legacy_guardians surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| guardian_name | text | no | — |
| guardian_email | text | no | — |
| relationship | text | yes | — |
| trust_phrase | text | yes | — |
| notify_on | text | no | — |
| notified_at | timestamp with time zone | yes | — |
| active | boolean | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.156 `legacy_vault`
ID: COS-DB-156
Purpose: Legacy Vault — persisted state for the legacy_vault surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| entry_type | text | no | — |
| recipient_name | text | yes | — |
| recipient_relationship | text | yes | — |
| recipient_email | text | yes | — |
| title | text | no | — |
| content | text | no | — |
| release_condition | text | no | — |
| release_date | date | yes | — |
| is_released | boolean | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.157 `lesson_task_progress`
ID: COS-DB-157
Purpose: Lesson Task Progress — persisted state for the lesson_task_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| lesson_id | uuid | no | — |
| task_index | integer | no | — |
| reflection | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.158 `library_categories`
ID: COS-DB-158
Purpose: Library Categories — persisted state for the library_categories surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| slug | text | no | — |
| name | text | no | — |
| description | text | yes | — |
| icon | text | yes | — |
| color | text | yes | — |
| target_count | integer | no | — |
| current_count | integer | no | — |
| order | integer | no | — |
| parent_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.159 `library_items`
ID: COS-DB-159
Purpose: Library Items — persisted state for the library_items surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| description | text | no | — |
| short_description | text | yes | — |
| type | text | no | — |
| category | text | no | — |
| subcategory | text | no | — |
| duration_minutes | integer | yes | — |
| difficulty | text | no | — |
| consciousness_dimensions | ARRAY | no | — |
| life_domains | ARRAY | no | — |
| yoga_paths | ARRAY | no | — |
| suitable_bands | ARRAY | no | — |
| suitable_profiles | ARRAY | no | — |
| prerequisites | ARRAY | no | — |
| tags | ARRAY | no | — |
| related_items | ARRAY | no | — |
| content | jsonb | no | — |
| source | text | no | — |
| provenance | text | yes | — |
| quality_score | real | yes | — |
| review_status | text | no | — |
| version | integer | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| published_at | timestamp with time zone | yes | — |
| cover_image_url | text | yes | — |
| audio_url | text | yes | — |
| video_url | text | yes | — |
| popularity_score | real | yes | — |
| completion_count | integer | yes | — |
| average_rating | real | yes | — |

### 3.160 `library_subcategories`
ID: COS-DB-160
Purpose: Library Subcategories — persisted state for the library_subcategories surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| category_id | uuid | no | — |
| slug | text | no | — |
| name | text | no | — |
| description | text | yes | — |
| target_count | integer | no | — |
| current_count | integer | no | — |
| order | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.161 `life_consent`
ID: COS-DB-161
Purpose: Life Consent — persisted state for the life_consent surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| analysis_enabled | boolean | no | — |
| voice_transcription | boolean | no | — |
| graph_enabled | boolean | no | — |
| retention_days | integer | yes | — |
| updated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.162 `life_discoveries`
ID: COS-DB-162
Purpose: Life Discoveries — persisted state for the life_discoveries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| statement | text | no | — |
| explanation | text | yes | — |
| analyst | text | no | — |
| supporting_entry_ids | ARRAY | no | — |
| evidence | jsonb | no | — |
| confidence | numeric | no | — |
| status | text | no | — |
| user_state | text | no | — |
| user_context | text | yes | — |
| domain | text | yes | — |
| window_days | integer | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.163 `life_domain_scores`
ID: COS-DB-163
Purpose: Life Domain Scores — persisted state for the life_domain_scores surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| domain | text | no | — |
| score | numeric | no | — |
| trend | text | no | — |
| last_signal_at | timestamp with time zone | yes | — |
| signal_count | integer | no | — |
| history | jsonb | no | — |
| stressors | ARRAY | no | — |
| strengths | ARRAY | no | — |
| growth_edges | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.164 `life_domains`
ID: COS-DB-164
Purpose: Life Domains — persisted state for the life_domains surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| domain_key | text | no | — |
| domain_name | text | no | — |
| last_worked | timestamp with time zone | yes | — |
| breakthroughs | integer | yes | — |
| patterns_identified | jsonb | yes | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.165 `life_events`
ID: COS-DB-165
Purpose: Life Events — persisted state for the life_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| event_type | text | no | — |
| title | text | no | — |
| description | text | yes | — |
| event_date | date | no | — |
| is_recurring | boolean | no | — |
| emotional_weight | integer | no | — |
| related_people | ARRAY | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.166 `life_graph_edges`
ID: COS-DB-166
Purpose: Life Graph Edges — persisted state for the life_graph_edges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_node_id | uuid | no | — |
| target_node_id | uuid | no | — |
| relation | text | no | — |
| weight | numeric | no | — |
| evidence_entry_ids | ARRAY | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| from_node | uuid | yes | — |
| to_node | uuid | yes | — |
| relation_kind | text | yes | — |
| entry_id | uuid | yes | — |
| explanation | text | yes | — |
| confidence | numeric | yes | — |
| provenance | text | yes | — |
| user_state | text | yes | — |

### 3.167 `life_graph_nodes`
ID: COS-DB-167
Purpose: Life Graph Nodes — persisted state for the life_graph_nodes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| node_type | text | no | — |
| label | text | no | — |
| description | text | yes | — |
| weight | numeric | no | — |
| source_entry_ids | ARRAY | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| normalized_label | text | yes | — |
| summary | text | yes | — |
| entry_id | uuid | yes | — |
| confidence | numeric | yes | — |
| mention_count | integer | yes | — |
| first_seen_at | timestamp with time zone | yes | — |
| last_seen_at | timestamp with time zone | yes | — |

### 3.168 `life_insights`
ID: COS-DB-168
Purpose: Life Insights — persisted state for the life_insights surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| insight_type | text | no | — |
| title | text | no | — |
| body | text | yes | — |
| evidence | jsonb | no | — |
| priority | integer | no | — |
| status | text | no | — |
| response | text | yes | — |
| related_node_ids | ARRAY | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| surfaced_at | timestamp with time zone | yes | — |

### 3.169 `life_patterns`
ID: COS-DB-169
Purpose: Life Patterns — persisted state for the life_patterns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| pattern_name | text | no | — |
| description | text | yes | — |
| category | text | yes | — |
| status | text | no | — |
| frequency | integer | no | — |
| significance | integer | no | — |
| emotional_trend | text | yes | — |
| evidence_entry_ids | ARRAY | no | — |
| related_people_ids | ARRAY | no | — |
| metadata | jsonb | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.170 `life_people`
ID: COS-DB-170
Purpose: Life People — persisted state for the life_people surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| display_name | text | no | — |
| aliases | ARRAY | no | — |
| relation_type | text | yes | — |
| notes | text | yes | — |
| mention_count | integer | no | — |
| first_mentioned_at | timestamp with time zone | yes | — |
| last_mentioned_at | timestamp with time zone | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.171 `life_period_summaries`
ID: COS-DB-171
Purpose: Life Period Summaries — persisted state for the life_period_summaries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| period_type | text | no | — |
| period_start | date | no | — |
| period_end | date | no | — |
| title | text | yes | — |
| summary | text | yes | — |
| highlights | jsonb | no | — |
| key_people | jsonb | no | — |
| key_themes | jsonb | no | — |
| mood_arc | jsonb | no | — |
| entry_count | integer | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.172 `life_processing`
ID: COS-DB-172
Purpose: Life Processing — persisted state for the life_processing surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| entry_id | uuid | no | — |
| job_kind | text | no | — |
| status | text | no | — |
| attempts | integer | no | — |
| max_attempts | integer | no | — |
| input_hash | text | no | — |
| last_error | text | yes | — |
| started_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.173 `living_experiments`
ID: COS-DB-173
Purpose: Living Experiments — persisted state for the living_experiments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| question | text | no | — |
| intervention | text | no | — |
| outcome_metric | text | no | — |
| baseline | numeric | yes | — |
| baseline_sittings | integer | no | — |
| exposure_sittings | integer | no | — |
| outcome | numeric | yes | — |
| confounders | ARRAY | no | — |
| status | text | no | — |
| consent_given | boolean | no | — |
| consent_at | timestamp with time zone | yes | — |
| started_at | timestamp with time zone | yes | — |
| closed_at | timestamp with time zone | yes | — |
| effect_estimate | numeric | yes | — |
| effect_uncertainty | numeric | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.174 `loop_attributions`
ID: COS-DB-174
Purpose: Loop Attributions — persisted state for the loop_attributions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_id | text | no | — |
| loop_name | text | yes | — |
| window_label | text | no | — |
| confidence | numeric | no | — |
| sources | jsonb | no | — |
| contributing_signals | jsonb | no | — |
| rationale | text | yes | — |
| created_at | timestamp with time zone | no | — |
| expires_at | timestamp with time zone | no | — |

### 3.175 `loop_categories_view`
ID: COS-DB-175
Purpose: Loop Categories View — persisted state for the loop_categories_view surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| key | text | yes | — |
| label | text | yes | — |
| emoji | text | yes | — |
| blurb | text | yes | — |
| loop_count | bigint | yes | — |

### 3.176 `loop_resonance`
ID: COS-DB-176
Purpose: Loop Resonance — persisted state for the loop_resonance surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_a | uuid | no | — |
| user_b | uuid | no | — |
| resonance_loops | jsonb | yes | — |
| resonance_score | numeric | yes | — |
| relationship_type | text | yes | — |
| status | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.177 `loops_catalog`
ID: COS-DB-177
Purpose: Loops Catalog — persisted state for the loops_catalog surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| name | text | no | — |
| category | text | no | — |
| hint | text | yes | — |
| keywords | ARRAY | yes | — |
| phrases | ARRAY | yes | — |
| root_wound | text | yes | — |
| chakras | ARRAY | yes | — |
| way_out | text | yes | — |
| triggers | jsonb | yes | — |
| severity_thresholds | jsonb | yes | — |
| is_active | boolean | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.178 `manager_coaching_notes`
ID: COS-DB-178
Purpose: Manager Coaching Notes — persisted state for the manager_coaching_notes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| manager_id | uuid | no | — |
| employee_id | uuid | no | — |
| ai_talking_points | jsonb | no | — |
| generated_at | timestamp with time zone | no | — |
| used | boolean | no | — |

### 3.179 `master_popularity_daily`
ID: COS-DB-179
Purpose: Master Popularity Daily — persisted state for the master_popularity_daily surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| master_id | text | no | — |
| day | date | no | — |
| session_count | integer | no | — |
| unique_users | integer | no | — |
| avg_rating | numeric | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.180 `master_theme_teachings`
ID: COS-DB-180
Purpose: Master Theme Teachings — persisted state for the master_theme_teachings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| theme_date | date | no | — |
| theme_id | uuid | yes | — |
| master_id | text | no | — |
| master_name | text | no | — |
| theme_title | text | no | — |
| teaching | text | no | — |
| invitation | text | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.181 `meeting_nudges`
ID: COS-DB-181
Purpose: Meeting Nudges — persisted state for the meeting_nudges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| external_event_id | text | no | — |
| title | text | yes | — |
| starts_at | timestamp with time zone | no | — |
| ends_at | timestamp with time zone | yes | — |
| kind | text | no | — |
| fired_at | timestamp with time zone | yes | — |
| dismissed | boolean | no | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.182 `memory_patterns`
ID: COS-DB-182
Purpose: Memory Patterns — persisted state for the memory_patterns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| pattern_name | text | no | — |
| description | text | no | — |
| frequency | integer | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| memory_ids | ARRAY | yes | — |
| dimension | text | yes | — |
| linked_loops | ARRAY | yes | — |
| emotional_trend | text | yes | — |
| significance | text | no | — |
| is_active | boolean | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.183 `micro_expressions`
ID: COS-DB-183
Purpose: Micro Expressions — persisted state for the micro_expressions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| contempt_flash | boolean | yes | — |
| fear_flash | boolean | yes | — |
| disgust_flash | boolean | yes | — |
| eye_patterns | jsonb | yes | — |
| facial_tension | jsonb | yes | — |
| breathing_patterns | jsonb | yes | — |
| state_classification | text | yes | — |
| source | text | yes | — |
| session_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.184 `mirror_answers`
ID: COS-DB-184
Purpose: Mirror Answers — persisted state for the mirror_answers surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| dimension_id | text | no | — |
| question_id | text | no | — |
| question_type | text | no | — |
| answer_value | jsonb | no | — |
| source | text | no | — |
| session_id | uuid | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.185 `mirror_progress`
ID: COS-DB-185
Purpose: Mirror Progress — persisted state for the mirror_progress surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| master_mirror_index | integer | no | — |
| master_mirror_completed | boolean | no | — |
| sessions_since_integration | integer | no | — |
| last_integration_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.186 `mirror_readings`
ID: COS-DB-186
Purpose: Mirror Readings — persisted state for the mirror_readings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| mirror_number | integer | no | — |
| mirror_slug | text | no | — |
| title | text | no | — |
| module | text | no | — |
| score | integer | no | — |
| confidence | numeric | no | — |
| band | text | no | — |
| evidence | text | yes | — |
| reading_note | text | yes | — |
| source | text | no | — |
| day_zero | boolean | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| sub_scores | jsonb | no | — |
| tags | ARRAY | no | — |
| tier | text | yes | — |
| pruned_count | integer | no | — |

### 3.187 `mirror_states`
ID: COS-DB-187
Purpose: Mirror States — persisted state for the mirror_states surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| mirror_id | text | no | — |
| label | text | yes | — |
| master | text | yes | — |
| observations | integer | no | — |
| confidence | double precision | no | — |
| layers | jsonb | no | — |
| computed_at | timestamp with time zone | no | — |

### 3.188 `mood_pulses`
ID: COS-DB-188
Purpose: Mood Pulses — persisted state for the mood_pulses surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| user_id | uuid | no | — |
| mood_score | integer | no | — |
| energy_score | integer | no | — |
| note | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.189 `notification_logs`
ID: COS-DB-189
Purpose: Notification Logs — persisted state for the notification_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| notification_type | text | no | — |
| title | text | no | — |
| body | text | yes | — |
| metadata | jsonb | yes | — |
| opened_at | timestamp with time zone | yes | — |
| dismissed_at | timestamp with time zone | yes | — |
| action_taken | text | yes | — |
| sent_at | timestamp with time zone | no | — |

### 3.190 `notification_preferences`
ID: COS-DB-190
Purpose: Notification Preferences — persisted state for the notification_preferences surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| push_enabled | boolean | yes | — |
| email_enabled | boolean | yes | — |
| morning_reminder_time | time without time zone | yes | — |
| evening_reminder_time | time without time zone | yes | — |
| optimal_morning_time | time without time zone | yes | — |
| optimal_evening_time | time without time zone | yes | — |
| streak_warning_enabled | boolean | yes | — |
| lesson_reminder_enabled | boolean | yes | — |
| voice_enabled | boolean | yes | — |
| voice_id | text | yes | — |
| voice_speed | numeric | yes | — |
| voice_stability | numeric | yes | — |
| voice_similarity_boost | numeric | yes | — |
| voice_style | numeric | yes | — |
| auto_speak_responses | boolean | yes | — |
| engagement_pattern | jsonb | yes | — |
| notification_history | jsonb | yes | — |
| last_notification_sent | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.191 `notifications`
ID: COS-DB-191
Purpose: Notifications — persisted state for the notifications surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| type | text | no | — |
| title | text | yes | — |
| body | text | yes | — |
| metadata | jsonb | yes | — |
| read_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.192 `nudge_queue`
ID: COS-DB-192
Purpose: Nudge Queue — persisted state for the nudge_queue surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| kind | text | no | — |
| priority | integer | no | — |
| fire_at | timestamp with time zone | no | — |
| expires_at | timestamp with time zone | yes | — |
| status | text | no | — |
| title | text | no | — |
| body | text | yes | — |
| cta_label | text | yes | — |
| cta_action | text | yes | — |
| cta_payload | jsonb | yes | — |
| attribution | jsonb | yes | — |
| source | jsonb | yes | — |
| dedupe_key | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| acted_at | timestamp with time zone | yes | — |
| dismissed_at | timestamp with time zone | yes | — |

### 3.193 `observation_assessments`
ID: COS-DB-193
Purpose: Observation Assessments — persisted state for the observation_assessments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| at | timestamp with time zone | no | — |
| overall | numeric | no | — |
| band | text | no | — |
| subscores | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.194 `observation_progress`
ID: COS-DB-194
Purpose: Observation Progress — persisted state for the observation_progress surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | yes | — |
| level | smallint | yes | — |
| lens | text | yes | — |
| seeds_completed | bigint | yes | — |
| sittings | bigint | yes | — |
| last_sat_at | timestamp with time zone | yes | — |

### 3.195 `observation_runs`
ID: COS-DB-195
Purpose: Observation Runs — persisted state for the observation_runs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| seed_id | text | no | — |
| session_number | integer | no | — |
| level | smallint | no | — |
| lens | text | no | — |
| method | text | no | — |
| duration_sec | integer | no | — |
| completed | boolean | no | — |
| felt_shift | text | yes | — |
| arrival_state | text | yes | — |
| journal_line | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.196 `observation_tasks`
ID: COS-DB-196
Purpose: Observation Tasks — persisted state for the observation_tasks surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| description | text | no | — |
| domain | text | no | — |
| chain_order | integer | no | — |
| parent_task_id | uuid | yes | — |
| status | text | no | — |
| reflection | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| task_date | date | yes | — |
| theme_id | uuid | yes | — |
| user_topic | text | yes | — |

### 3.197 `offline_sync_queue`
ID: COS-DB-197
Purpose: Offline Sync Queue — persisted state for the offline_sync_queue surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| table_name | text | no | — |
| action_type | text | no | — |
| record_data | jsonb | no | — |
| synced | boolean | yes | — |
| synced_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.198 `open_threads`
ID: COS-DB-198
Purpose: Open Threads — persisted state for the open_threads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| user_id | uuid | no | — |
| question | text | no | — |
| origin_goal_id | text | yes | — |
| origin_observation_id | text | yes | — |
| status | text | no | — |
| depth_mode | text | no | — |
| sessions_count | integer | no | — |
| last_explored_at | timestamp with time zone | yes | — |
| resolution_note | text | yes | — |
| source | text | no | — |
| confidence | numeric | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.199 `org_activity_log`
ID: COS-DB-199
Purpose: Org Activity Log — persisted state for the org_activity_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| actor_user_id | uuid | yes | — |
| event_type | text | no | — |
| title | text | no | — |
| description | text | yes | — |
| metadata | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.200 `org_consciousness_snapshots`
ID: COS-DB-200
Purpose: Org Consciousness Snapshots — persisted state for the org_consciousness_snapshots surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| snapshot_month | date | no | — |
| consciousness_index | numeric | yes | — |
| active_members | integer | no | — |
| avg_band | numeric | yes | — |
| avg_streak | numeric | yes | — |
| burnout_risk_pct | numeric | yes | — |
| retention_risk_pct | numeric | yes | — |
| band_distribution | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.201 `org_invites`
ID: COS-DB-201
Purpose: Org Invites — persisted state for the org_invites surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| email | text | no | — |
| role | text | no | — |
| team_id | uuid | yes | — |
| token | text | no | — |
| invited_by | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| expires_at | timestamp with time zone | no | — |
| accepted_at | timestamp with time zone | yes | — |

### 3.202 `org_members`
ID: COS-DB-202
Purpose: Org Members — persisted state for the org_members surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| user_id | uuid | yes | — |
| team_id | uuid | yes | — |
| role | text | no | — |
| email | text | yes | — |
| status | text | no | — |
| invited_at | timestamp with time zone | no | — |
| joined_at | timestamp with time zone | yes | — |
| invited_by | uuid | yes | — |

### 3.203 `org_program_participants`
ID: COS-DB-203
Purpose: Org Program Participants — persisted state for the org_program_participants surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| program_id | uuid | no | — |
| user_id | uuid | no | — |
| joined_at | timestamp with time zone | no | — |
| days_completed | integer | no | — |

### 3.204 `org_programs`
ID: COS-DB-204
Purpose: Org Programs — persisted state for the org_programs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| title | text | no | — |
| description | text | yes | — |
| theme | text | yes | — |
| duration_days | integer | no | — |
| daily_practices | jsonb | no | — |
| generated_by_ai | boolean | no | — |
| status | text | no | — |
| starts_on | date | yes | — |
| ends_on | date | yes | — |
| created_by | uuid | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.205 `org_quarterly_reports`
ID: COS-DB-205
Purpose: Org Quarterly Reports — persisted state for the org_quarterly_reports surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| quarter | integer | no | — |
| year | integer | no | — |
| report_data | jsonb | no | — |
| generated_at | timestamp with time zone | no | — |

### 3.206 `org_weekly_briefings`
ID: COS-DB-206
Purpose: Org Weekly Briefings — persisted state for the org_weekly_briefings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| team_id | uuid | yes | — |
| week_start | date | no | — |
| briefing_text | text | no | — |
| data_snapshot | jsonb | no | — |
| cohort_size | integer | no | — |
| generated_at | timestamp with time zone | no | — |

### 3.207 `organizations`
ID: COS-DB-207
Purpose: Organizations — persisted state for the organizations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| slug | text | no | — |
| logo_url | text | yes | — |
| description | text | yes | — |
| settings | jsonb | no | — |
| created_by | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.208 `outbox`
ID: COS-DB-208
Purpose: Outbox — persisted state for the outbox surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| topic | text | no | — |
| payload | jsonb | no | — |
| idempotency_key | text | yes | — |
| status | text | no | — |
| attempts | integer | no | — |
| available_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| processed_at | timestamp with time zone | yes | — |
| last_error | text | yes | — |

### 3.209 `outcome_ledger`
ID: COS-DB-209
Purpose: Outcome Ledger — persisted state for the outcome_ledger surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | text | yes | — |
| practice_id | text | no | — |
| loop_id | text | yes | — |
| at | timestamp with time zone | no | — |
| completed | boolean | no | — |
| helped | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.210 `pattern_insights`
ID: COS-DB-210
Purpose: Pattern Insights — persisted state for the pattern_insights surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| insight_type | text | no | — |
| title | text | no | — |
| description | text | no | — |
| evidence | jsonb | yes | — |
| confidence_score | numeric | yes | — |
| period_start | timestamp with time zone | yes | — |
| period_end | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.211 `peer_circle_members`
ID: COS-DB-211
Purpose: Peer Circle Members — persisted state for the peer_circle_members surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| circle_id | uuid | no | — |
| user_id | uuid | no | — |
| anonymous_handle | text | no | — |
| joined_at | timestamp with time zone | no | — |

### 3.212 `peer_circle_messages`
ID: COS-DB-212
Purpose: Peer Circle Messages — persisted state for the peer_circle_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| circle_id | uuid | no | — |
| user_id | uuid | no | — |
| anonymous_handle | text | no | — |
| body | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.213 `peer_circles`
ID: COS-DB-213
Purpose: Peer Circles — persisted state for the peer_circles surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| name | text | no | — |
| theme | text | yes | — |
| band_min | integer | no | — |
| band_max | integer | no | — |
| max_members | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.214 `personal_practice_schedule`
ID: COS-DB-214
Purpose: Personal Practice Schedule — persisted state for the personal_practice_schedule surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| day_date | date | no | — |
| scheduled_at | timestamp with time zone | no | — |
| title | text | no | — |
| description | text | yes | — |
| category | text | yes | — |
| location | text | yes | — |
| source | text | yes | — |
| duration_min | integer | yes | — |
| notify | boolean | yes | — |
| payload | jsonb | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.215 `personalization_events`
ID: COS-DB-215
Purpose: Personalization Events — persisted state for the personalization_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| user_id | uuid | no | — |
| kind | text | no | — |
| payload | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.216 `personalized_programs`
ID: COS-DB-216
Purpose: Personalized Programs — persisted state for the personalized_programs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| questionnaire_id | text | no | — |
| result_id | text | no | — |
| guide_id | text | no | — |
| program_data | jsonb | no | — |
| current_day | integer | yes | — |
| started_at | timestamp with time zone | yes | — |
| last_practiced_at | timestamp with time zone | yes | — |
| is_active | boolean | yes | — |
| is_complete | boolean | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| title | text | yes | — |
| master_id | text | yes | — |
| template_slug | text | yes | — |
| days | integer | yes | — |
| status | text | no | — |
| sessions | jsonb | no | — |

### 3.217 `pillars`
ID: COS-DB-217
Purpose: Pillars — persisted state for the pillars surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| sanskrit | text | no | — |
| description | text | no | — |
| icon | text | no | — |
| color | text | no | — |
| order_index | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.218 `podcasts`
ID: COS-DB-218
Purpose: Podcasts — persisted state for the podcasts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| audio_url | text | no | — |
| transcript | text | yes | — |
| host | text | yes | — |
| guest | text | yes | — |
| episode_number | integer | yes | — |
| series_name | text | yes | — |

### 3.219 `practice_effectiveness`
ID: COS-DB-219
Purpose: Practice Effectiveness — persisted state for the practice_effectiveness surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_id | text | no | — |
| dimension | text | no | — |
| sittings | integer | no | — |
| total_quality | numeric | no | — |
| mean_quality | numeric | yes | — |
| mean_seconds | numeric | yes | — |
| last_sitting_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.220 `practice_history`
ID: COS-DB-220
Purpose: Practice History — persisted state for the practice_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_id | uuid | yes | — |
| duration_minutes | integer | no | — |
| mood_before | text | yes | — |
| mood_after | text | yes | — |
| notes | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.221 `practice_insights`
ID: COS-DB-221
Purpose: Practice Insights — persisted state for the practice_insights surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| practice_key | text | no | — |
| insight | text | no | — |
| user_hash | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.222 `practice_level_events`
ID: COS-DB-222
Purpose: Practice Level Events — persisted state for the practice_level_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice | text | no | — |
| old_level | numeric | no | — |
| new_level | numeric | no | — |
| reason | text | no | — |
| quality_score | numeric | yes | — |
| session_id | uuid | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.223 `practice_runs`
ID: COS-DB-223
Purpose: Practice Runs — persisted state for the practice_runs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| recipe_id | text | yes | — |
| primary_practice | text | no | — |
| blocks | jsonb | no | — |
| planned_duration_sec | integer | no | — |
| actual_duration_sec | integer | no | — |
| completion_pct | numeric | no | — |
| quality | text | yes | — |
| pause_count | integer | no | — |
| skip_count | integer | no | — |
| extend_count | integer | no | — |
| time_slot | text | yes | — |
| mood_before | text | yes | — |
| mood_after | text | yes | — |
| note | text | yes | — |
| status | text | no | — |
| started_at | timestamp with time zone | no | — |
| ended_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.224 `practice_sessions_v2`
ID: COS-DB-224
Purpose: Practice Sessions V2 — persisted state for the practice_sessions_v2 surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_type | text | no | — |
| level | integer | no | — |
| quality_score | numeric | no | — |
| duration_seconds | integer | no | — |
| dimension_impacts | jsonb | no | — |
| loop_relevant | text | yes | — |
| chakra_relevant | text | yes | — |
| session_date | date | no | — |
| time_slot | text | yes | — |
| repeat_count | integer | no | — |
| template_id | text | yes | — |
| mood_before | text | yes | — |
| mood_after | text | yes | — |
| energy_before | integer | yes | — |
| energy_after | integer | yes | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.225 `practice_teachings`
ID: COS-DB-225
Purpose: Practice Teachings — persisted state for the practice_teachings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| practice | text | no | — |
| level | integer | no | — |
| loop_tag | text | yes | — |
| day_min | integer | no | — |
| day_max | integer | no | — |
| teaching | text | no | — |
| practice_instruction | text | no | — |
| off_app_cue | text | yes | — |
| duration_minutes | integer | no | — |
| archetype_bias | text | yes | — |
| weight | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.226 `practice_universe_evidence`
ID: COS-DB-226
Purpose: Practice Universe Evidence — persisted state for the practice_universe_evidence surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_id | text | no | — |
| domain_id | text | no | — |
| level | text | no | — |
| completed_at | timestamp with time zone | no | — |
| self_report | smallint | no | — |
| confidence | smallint | no | — |
| attempts | integer | no | — |
| observations | integer | yes | — |
| note | text | yes | — |
| integration | text | yes | — |
| duration_sec | integer | yes | — |
| source | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.227 `practice_voice_recordings`
ID: COS-DB-227
Purpose: Practice Voice Recordings — persisted state for the practice_voice_recordings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_id | text | no | — |
| guru_id | text | yes | — |
| step_idx | integer | yes | — |
| transcript | text | yes | — |
| audio_path | text | no | — |
| duration_ms | integer | yes | — |
| provider | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.228 `practices`
ID: COS-DB-228
Purpose: Practices — persisted state for the practices surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| duration_seconds | integer | yes | — |
| instructions | ARRAY | no | — |
| session_steps | jsonb | no | — |
| required_widgets | ARRAY | no | — |
| expected_experience | text | yes | — |
| contraindications | ARRAY | no | — |
| safety_notes | text | yes | — |
| suitable_profiles | ARRAY | no | — |

### 3.229 `pre_journey_mirrors`
ID: COS-DB-229
Purpose: Pre Journey Mirrors — persisted state for the pre_journey_mirrors surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| mirror_number | integer | no | — |
| after_session_id | text | no | — |
| answers | jsonb | no | — |
| mood_score | integer | yes | — |
| energy_score | integer | yes | — |
| clarity_score | integer | yes | — |
| insight | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.230 `pre_journey_progress`
ID: COS-DB-230
Purpose: Pre Journey Progress — persisted state for the pre_journey_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| step | text | no | — |
| completed | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.231 `predictive_signals`
ID: COS-DB-231
Purpose: Predictive Signals — persisted state for the predictive_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| signal_type | text | no | — |
| severity | numeric | yes | — |
| urgency | numeric | yes | — |
| detected_at | timestamp with time zone | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.232 `profiles`
ID: COS-DB-232
Purpose: Profiles — persisted state for the profiles surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| display_name | text | yes | — |
| onboarded | boolean | no | — |
| onboarding_path | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| lifestyle | jsonb | yes | — |
| wake_time | text | yes | — |
| sleep_time | text | yes | — |
| occupation | text | yes | — |
| country | text | yes | — |
| preferred_theme | text | no | — |
| ai_mode | text | no | — |
| bio | text | yes | — |
| avatar_url | text | yes | — |
| deep_mirror_offered_at | timestamp with time zone | yes | — |
| deep_mirror_completed_at | timestamp with time zone | yes | — |
| deep_mirror_status | text | yes | — |

### 3.233 `program_day_progress`
ID: COS-DB-233
Purpose: Program Day Progress — persisted state for the program_day_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| enrollment_id | uuid | no | — |
| user_id | uuid | no | — |
| day_number | integer | no | — |
| knowledge_read | boolean | no | — |
| practice_done | boolean | no | — |
| reflection_text | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.234 `program_days`
ID: COS-DB-234
Purpose: Program Days — persisted state for the program_days surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| program_id | uuid | no | — |
| day_number | integer | no | — |
| title | text | no | — |
| description | text | yes | — |
| practice_ids | ARRAY | no | — |
| wisdom_ids | ARRAY | no | — |
| reflection_prompt | text | yes | — |
| mission | text | yes | — |
| assessment_id | uuid | yes | — |

### 3.235 `program_enrollments`
ID: COS-DB-235
Purpose: Program Enrollments — persisted state for the program_enrollments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| program_id | text | no | — |
| started_at | timestamp with time zone | no | — |
| current_day | integer | no | — |
| status | text | no | — |
| completed_at | timestamp with time zone | yes | — |
| grace_days_used | integer | no | — |
| last_completed_day_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.236 `programs`
ID: COS-DB-236
Purpose: Programs — persisted state for the programs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| duration_days | integer | no | — |
| daily_time_minutes | integer | no | — |
| completion_criteria | text | yes | — |
| has_certificate | boolean | no | — |

### 3.237 `prompt_evals`
ID: COS-DB-237
Purpose: Prompt Evals — persisted state for the prompt_evals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| prompt_version_id | uuid | no | — |
| example_id | uuid | no | — |
| generated_output | text | no | — |
| score | numeric | yes | — |
| judge_notes | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.238 `prompt_versions`
ID: COS-DB-238
Purpose: Prompt Versions — persisted state for the prompt_versions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| feature | text | no | — |
| version | integer | no | — |
| system_prompt | text | no | — |
| few_shot_examples | jsonb | yes | — |
| model | text | yes | — |
| is_active | boolean | no | — |
| notes | text | yes | — |
| created_by | uuid | no | — |
| created_at | timestamp with time zone | no | — |

### 3.239 `push_subscriptions`
ID: COS-DB-239
Purpose: Push Subscriptions — persisted state for the push_subscriptions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| endpoint | text | no | — |
| p256dh | text | no | — |
| auth | text | no | — |
| user_agent | text | yes | — |
| last_used_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.240 `rate_limit_counters`
ID: COS-DB-240
Purpose: Rate Limit Counters — persisted state for the rate_limit_counters surface.
Primary key: user_id, bucket, window_start

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| bucket | text | no | — |
| window_start | timestamp with time zone | no | — |
| count | integer | no | — |

### 3.241 `rate_limits`
ID: COS-DB-241
Purpose: Rate Limits — persisted state for the rate_limits surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| function_name | text | no | — |
| window_start | timestamp with time zone | no | — |
| request_count | integer | no | — |
| created_at | timestamp with time zone | no | — |

### 3.242 `recalibration_events`
ID: COS-DB-242
Purpose: Recalibration Events — persisted state for the recalibration_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| decision | text | no | — |
| drift_score | numeric | no | — |
| reasons | jsonb | no | — |
| signals_snapshot | jsonb | no | — |
| applied | boolean | no | — |
| applied_at | timestamp with time zone | yes | — |
| user_acknowledged_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.243 `regression_events`
ID: COS-DB-243
Purpose: Regression Events — persisted state for the regression_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| trigger_type | text | yes | — |
| baseline_before | numeric | no | — |
| lowest_point | numeric | no | — |
| recovery_date | date | yes | — |
| breakthrough_after | boolean | no | — |
| new_baseline_after | numeric | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.244 `retention_signals`
ID: COS-DB-244
Purpose: Retention Signals — persisted state for the retention_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| risk | text | no | — |
| recommended_gesture | text | no | — |
| copy | text | yes | — |
| days_since_last_session | integer | yes | — |
| consecutive_skipped_days | integer | yes | — |
| recent_quality_avg | numeric | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.245 `sacred_moments`
ID: COS-DB-245
Purpose: Sacred Moments — persisted state for the sacred_moments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| moment_type | text | no | — |
| title | text | yes | — |
| user_words | text | yes | — |
| importance | integer | no | — |
| occurred_at | timestamp with time zone | no | — |
| voice_url | text | yes | — |
| image_url | text | yes | — |
| tags | ARRAY | no | — |
| linked_loop_ids | ARRAY | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| emotional_tone | text | yes | — |
| source_type | text | yes | — |

### 3.246 `sales_inquiries`
ID: COS-DB-246
Purpose: Sales Inquiries — persisted state for the sales_inquiries surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| company_name | text | no | — |
| contact_name | text | no | — |
| work_email | text | no | — |
| company_size | text | yes | — |
| role | text | yes | — |
| message | text | yes | — |
| inquiry_type | text | no | — |
| status | text | no | — |
| source | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.247 `scheduled_sessions`
ID: COS-DB-247
Purpose: Scheduled Sessions — persisted state for the scheduled_sessions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_type | text | no | — |
| title | text | yes | — |
| description | text | yes | — |
| scheduled_for | timestamp with time zone | no | — |
| duration_minutes | integer | yes | — |
| notes | jsonb | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.248 `security_audit_log`
ID: COS-DB-248
Purpose: Security Audit Log — persisted state for the security_audit_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| event_type | text | no | — |
| event_details | jsonb | yes | — |
| ip_address | text | yes | — |
| user_agent | text | yes | — |
| severity | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.249 `session_adaptations`
ID: COS-DB-249
Purpose: Session Adaptations — persisted state for the session_adaptations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| program_id | uuid | yes | — |
| day_number | integer | yes | — |
| original_master | text | yes | — |
| adapted_master | text | yes | — |
| original_mode | text | yes | — |
| adapted_mode | text | yes | — |
| original_practice | text | yes | — |
| adapted_practice | text | yes | — |
| pacing_hint | text | yes | — |
| swap_reason | text | yes | — |
| signals | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.250 `session_events`
ID: COS-DB-250
Purpose: Session Events — persisted state for the session_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| event_type | text | no | — |
| payload | jsonb | no | — |
| created_at | timestamp with time zone | yes | — |

### 3.251 `session_feedback`
ID: COS-DB-251
Purpose: Session Feedback — persisted state for the session_feedback surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| spine_id | uuid | yes | — |
| rating | integer | yes | — |
| note | text | yes | — |
| energy_before | text | yes | — |
| energy_after | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.252 `session_graph`
ID: COS-DB-252
Purpose: Session Graph — persisted state for the session_graph surface.
Primary key: session_id, related_id, kind

| Column | Type | Null | Default |
|---|---|---|---|
| session_id | text | no | — |
| related_id | text | no | — |
| kind | text | no | — |

### 3.253 `session_ingredient_performance`
ID: COS-DB-253
Purpose: Session Ingredient Performance — persisted state for the session_ingredient_performance surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | yes | — |
| ingredient_id | text | yes | — |
| attempts | bigint | yes | — |
| completions | bigint | yes | — |
| avg_quality | numeric | yes | — |
| avg_seconds | numeric | yes | — |
| last_seen_at | timestamp with time zone | yes | — |

### 3.254 `session_ingredients`
ID: COS-DB-254
Purpose: Session Ingredients — persisted state for the session_ingredients surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| ingredient_id | text | no | — |
| ingredient_kind | text | no | — |
| archetype_id | text | yes | — |
| slot_role | text | yes | — |
| score | numeric | yes | — |
| reason | text | yes | — |
| minutes | integer | yes | — |
| created_at | timestamp with time zone | no | — |
| completed | boolean | yes | — |
| seconds_spent | integer | yes | — |
| quality | numeric | yes | — |

### 3.255 `session_library`
ID: COS-DB-255
Purpose: Session Library — persisted state for the session_library surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| universe | text | no | — |
| title | text | no | — |
| methodology | text | no | — |
| objective | text | no | — |
| difficulty | smallint | no | — |
| steps | smallint | no | — |
| minutes | smallint | no | — |
| engines | ARRAY | no | — |
| safety | text | yes | — |
| status | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.256 `session_library_steps`
ID: COS-DB-256
Purpose: Session Library Steps — persisted state for the session_library_steps surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| session_id | text | no | — |
| ord | smallint | no | — |
| type | text | no | — |
| engine | text | no | — |
| widget_id | text | no | — |
| objective | text | no | — |
| seconds | smallint | no | — |
| entry | text | no | — |
| interaction | text | no | — |
| ai_role | text | no | — |
| output | text | no | — |
| next_id | text | yes | — |
| safety | text | yes | — |
| layers | jsonb | no | — |

### 3.257 `session_library_summary`
ID: COS-DB-257
Purpose: Session Library Summary — persisted state for the session_library_summary surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| universe | text | yes | — |
| sessions | bigint | yes | — |
| avg_steps | numeric | yes | — |
| avg_minutes | numeric | yes | — |
| min_difficulty | smallint | yes | — |
| max_difficulty | smallint | yes | — |
| validated | bigint | yes | — |

### 3.258 `session_messages`
ID: COS-DB-258
Purpose: Session Messages — persisted state for the session_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| session_id | uuid | no | — |
| role | text | no | — |
| content | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.259 `session_observations`
ID: COS-DB-259
Purpose: Session Observations — persisted state for the session_observations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | text | no | — |
| user_id | uuid | no | — |
| session_id | text | yes | — |
| thread_id | text | yes | — |
| observation | text | no | — |
| confirmed | boolean | no | — |
| source | text | no | — |
| confidence | numeric | no | — |
| created_at | timestamp with time zone | no | — |

### 3.260 `session_outcomes`
ID: COS-DB-260
Purpose: Session Outcomes — persisted state for the session_outcomes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| session_id | uuid | no | — |
| user_id | uuid | no | — |
| spine_id | uuid | yes | — |
| quality_score | numeric | yes | — |
| loops_touched | ARRAY | yes | — |
| dimension_nudges | jsonb | yes | — |
| vlevel_delta | numeric | yes | — |
| mood_before | text | yes | — |
| mood_after | text | yes | — |
| energy_before | text | yes | — |
| energy_after | text | yes | — |
| breakthrough_detected | boolean | yes | — |
| regression_detected | boolean | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.261 `session_program_enrollments`
ID: COS-DB-261
Purpose: Session Program Enrollments — persisted state for the session_program_enrollments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| program_id | text | no | — |
| current_session | integer | no | — |
| current_phase | text | no | — |
| user_level | integer | no | — |
| recent_quality | jsonb | no | — |
| status | text | no | — |
| started_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.262 `session_program_progress`
ID: COS-DB-262
Purpose: Session Program Progress — persisted state for the session_program_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| enrollment_id | uuid | no | — |
| user_id | uuid | no | — |
| session_index | integer | no | — |
| phase | text | yes | — |
| level | integer | yes | — |
| teach_done | boolean | no | — |
| practice_done | boolean | no | — |
| reflect_text | text | yes | — |
| quality_score | numeric | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.263 `session_spine`
ID: COS-DB-263
Purpose: Session Spine — persisted state for the session_spine surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| archetype | text | no | — |
| archetype_reason | text | yes | — |
| lead_master | text | yes | — |
| council_voices | jsonb | no | — |
| primary_loop_id | text | yes | — |
| secondary_loop_ids | ARRAY | no | — |
| primary_dimension | text | yes | — |
| chakra_focus | text | yes | — |
| quality_score | numeric | yes | — |
| final_user_sentence | text | yes | — |
| why_for_you | jsonb | no | — |
| graph_edges | jsonb | no | — |
| composed_signals | jsonb | no | — |
| ai_mode | text | no | — |
| created_at | timestamp with time zone | no | — |
| brain_seed | text | yes | — |
| brain_fingerprint | text | yes | — |

### 3.264 `session_states`
ID: COS-DB-264
Purpose: Session States — persisted state for the session_states surface.
Primary key: session_id

| Column | Type | Null | Default |
|---|---|---|---|
| session_id | uuid | no | — |
| user_id | uuid | no | — |
| cursor_step_index | integer | yes | — |
| completed_steps | jsonb | yes | — |
| skipped_steps | jsonb | yes | — |
| started_at | timestamp with time zone | yes | — |
| last_activity_at | timestamp with time zone | yes | — |
| metadata | jsonb | yes | — |

### 3.265 `session_step_events`
ID: COS-DB-265
Purpose: Session Step Events — persisted state for the session_step_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| session_id | uuid | no | — |
| user_id | uuid | no | — |
| step_index | integer | no | — |
| kind | text | no | — |
| atom_ref | text | yes | — |
| title | text | yes | — |
| started_at | timestamp with time zone | yes | — |
| ended_at | timestamp with time zone | yes | — |
| duration_seconds | integer | yes | — |
| completed | boolean | no | — |
| skipped | boolean | no | — |
| rating | integer | yes | — |
| quality_score | numeric | yes | — |
| payload | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| action | text | yes | — |

### 3.266 `session_steps`
ID: COS-DB-266
Purpose: Session Steps — persisted state for the session_steps surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| session_id | uuid | no | — |
| order | integer | no | — |
| step_type | text | no | — |
| title | text | no | — |
| content | text | no | — |
| duration_seconds | integer | no | — |
| widget_id | text | yes | — |
| item_id | uuid | yes | — |

### 3.267 `session_threads`
ID: COS-DB-267
Purpose: Session Threads — persisted state for the session_threads surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| current_arc | text | yes | — |
| arc_started_at | timestamp with time zone | yes | — |
| sessions_in_arc | integer | yes | — |
| arc_intensity | double precision | yes | — |
| previous_arcs | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.268 `sessions`
ID: COS-DB-268
Purpose: Legacy sitting ledger kept for continuity reads.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| plan | jsonb | no | — |
| intent | text | yes | — |
| session_date | date | no | — |
| time_slot | text | yes | — |
| type | text | yes | — |
| user_chosen_topic | text | yes | — |
| master_id | text | yes | — |
| summary | text | yes | — |
| status | text | no | — |
| started_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| duration_seconds | integer | yes | — |
| v_level_start | numeric | yes | — |
| v_level_delta | numeric | yes | — |
| karma_earned | integer | no | — |
| quality_score | numeric | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| theme_id | uuid | yes | — |
| legacy_system | text | yes | — |
| ended_at | timestamp with time zone | yes | — |
| brain_mode | text | yes | — |
| policy_version | text | yes | — |
| decision_id | uuid | yes | — |

### 3.269 `signal_consents`
ID: COS-DB-269
Purpose: Signal Consents — persisted state for the signal_consents surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| enabled | boolean | no | — |
| mode | text | no | — |
| granted_at | timestamp with time zone | yes | — |
| revoked_at | timestamp with time zone | yes | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.270 `soul_profile`
ID: COS-DB-270
Purpose: Soul Profile — persisted state for the soul_profile surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| chamber_1_completed_at | timestamp with time zone | yes | — |
| chamber_2_completed_at | timestamp with time zone | yes | — |
| chamber_3_completed_at | timestamp with time zone | yes | — |
| chamber_4_completed_at | timestamp with time zone | yes | — |
| chamber_5_completed_at | timestamp with time zone | yes | — |
| chamber_6_completed_at | timestamp with time zone | yes | — |
| chamber_7_completed_at | timestamp with time zone | yes | — |
| answers | jsonb | no | — |
| derived | jsonb | no | — |
| vow_text | text | yes | — |
| vow_set_at | timestamp with time zone | yes | — |
| vow_expires_at | timestamp with time zone | yes | — |
| primary_path_slug | text | yes | — |
| primary_path_level | integer | yes | — |
| fully_completed_at | timestamp with time zone | yes | — |
| last_revisited_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| chamber_8_completed_at | timestamp with time zone | yes | — |
| chamber_9_completed_at | timestamp with time zone | yes | — |
| chamber_10_completed_at | timestamp with time zone | yes | — |
| chamber_11_completed_at | timestamp with time zone | yes | — |
| chamber_12_completed_at | timestamp with time zone | yes | — |
| archetype_primary | text | yes | — |
| archetype_shadow | text | yes | — |
| active_loop_families | jsonb | no | — |
| practice_band | text | yes | — |
| practice_minutes_per_day | integer | yes | — |
| inner_council | jsonb | no | — |
| witness_baseline | integer | yes | — |

### 3.271 `specialty_activations`
ID: COS-DB-271
Purpose: Specialty Activations — persisted state for the specialty_activations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_type | text | no | — |
| conditions_met | jsonb | no | — |
| conditions_required | jsonb | no | — |
| is_active | boolean | no | — |
| activated_at | timestamp with time zone | yes | — |
| deactivated_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.272 `speed_profile_history`
ID: COS-DB-272
Purpose: Speed Profile History — persisted state for the speed_profile_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| snapshot | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.273 `spiral_phase_predictions`
ID: COS-DB-273
Purpose: Spiral Phase Predictions — persisted state for the spiral_phase_predictions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| current_band | numeric | yes | — |
| current_phase | text | yes | — |
| predicted_next_phase | text | yes | — |
| predicted_shift_in_days | integer | yes | — |
| confidence | numeric | yes | — |
| reasoning | text | yes | — |
| evidence | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.274 `spiritual_dna`
ID: COS-DB-274
Purpose: Spiritual Dna — persisted state for the spiritual_dna surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| data | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.275 `spiritual_dna_assessments`
ID: COS-DB-275
Purpose: Spiritual Dna Assessments — persisted state for the spiritual_dna_assessments surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| assessment_conversation | jsonb | no | — |
| available_time_daily | integer | yes | — |
| circadian_type | text | yes | — |
| path_bhakti | numeric | yes | — |
| path_karma | numeric | yes | — |
| path_jnana | numeric | yes | — |
| path_raja | numeric | yes | — |
| brain_head | numeric | yes | — |
| brain_heart | numeric | yes | — |
| brain_gut | numeric | yes | — |
| chitta_vritti_level | numeric | yes | — |
| primary_loops | ARRAY | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.276 `spiritual_dna_confidence`
ID: COS-DB-276
Purpose: Spiritual Dna Confidence — persisted state for the spiritual_dna_confidence surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| data_key | text | no | — |
| confidence | numeric | no | — |
| source | text | yes | — |
| last_asked_at | timestamp with time zone | yes | — |
| asked_count | integer | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.277 `state_space_readings`
ID: COS-DB-277
Purpose: State Space Readings — persisted state for the state_space_readings surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| at | timestamp with time zone | no | — |
| alertness | smallint | no | — |
| self_awareness | smallint | no | — |
| valence | smallint | no | — |
| clarity | smallint | no | — |
| openness | smallint | no | — |
| temporal | smallint | no | — |
| note | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.278 `streak_history`
ID: COS-DB-278
Purpose: Streak History — persisted state for the streak_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| date | date | no | — |
| action | text | no | — |
| streak_count | integer | no | — |
| created_at | timestamp with time zone | yes | — |

### 3.279 `support_messages`
ID: COS-DB-279
Purpose: Support Messages — persisted state for the support_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | bigint | no | — |
| user_id | uuid | no | — |
| sender_id | uuid | no | — |
| sender_role | text | no | — |
| body | text | no | — |
| read_by_admin_at | timestamp with time zone | yes | — |
| read_by_user_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.280 `tasks`
ID: COS-DB-280
Purpose: Tasks — persisted state for the tasks surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| journey_id | uuid | no | — |
| domain_id | uuid | no | — |
| user_id | uuid | no | — |
| lesson_id | uuid | yes | — |
| pillar_id | uuid | yes | — |
| title | text | no | — |
| description | text | yes | — |
| duration_minutes | integer | no | — |
| xp_reward | integer | no | — |
| status | USER-DEFINED | no | — |
| time_segment | USER-DEFINED | no | — |
| sequence_order | integer | yes | — |
| chain_mode | boolean | yes | — |
| is_current | boolean | yes | — |
| ai_response | text | yes | — |
| feedback | text | yes | — |
| reflection | text | yes | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.281 `team_chat_messages`
ID: COS-DB-281
Purpose: Team Chat Messages — persisted state for the team_chat_messages surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| thread_id | uuid | no | — |
| sender_id | uuid | yes | — |
| sender_role | text | no | — |
| content | text | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.282 `team_chat_threads`
ID: COS-DB-282
Purpose: Team Chat Threads — persisted state for the team_chat_threads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| subject | text | no | — |
| status | text | no | — |
| priority | text | no | — |
| ai_enabled | boolean | no | — |
| assigned_admin_id | uuid | yes | — |
| last_message_at | timestamp with time zone | no | — |
| last_message_preview | text | yes | — |
| unread_for_user | integer | no | — |
| unread_for_admin | integer | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.283 `teams`
ID: COS-DB-283
Purpose: Teams — persisted state for the teams surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| name | text | no | — |
| description | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.284 `temple_ai_conversations`
ID: COS-DB-284
Purpose: Temple Ai Conversations — persisted state for the temple_ai_conversations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| role | text | no | — |
| content | text | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.285 `temple_calendar_events`
ID: COS-DB-285
Purpose: Temple Calendar Events — persisted state for the temple_calendar_events surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| event_date | date | no | — |
| event_type | text | no | — |
| title | text | no | — |
| description | text | yes | — |
| master_id | text | yes | — |
| is_global | boolean | yes | — |
| participant_count | integer | yes | — |
| acknowledged | boolean | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.286 `temple_downloads`
ID: COS-DB-286
Purpose: Temple Downloads — persisted state for the temple_downloads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| content_id | text | no | — |
| content_type | text | no | — |
| size_mb | integer | yes | — |
| downloaded_at | timestamp with time zone | no | — |

### 3.287 `temple_guidance`
ID: COS-DB-287
Purpose: Temple Guidance — persisted state for the temple_guidance surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| text | text | no | — |
| category | text | yes | — |
| is_crisis | boolean | no | — |
| matched_master | text | yes | — |
| response_summary | text | yes | — |
| timestamp | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.288 `temple_journal`
ID: COS-DB-288
Purpose: Temple Journal — persisted state for the temple_journal surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | text | no | — |
| master_id | text | yes | — |
| program_id | text | yes | — |
| journey_id | text | yes | — |
| timestamp | timestamp with time zone | no | — |
| rating | integer | yes | — |
| reflection | text | yes | — |
| insight | text | yes | — |
| tags | ARRAY | yes | — |
| is_encrypted | boolean | no | — |
| encrypted_data | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.289 `temple_journeys`
ID: COS-DB-289
Purpose: Temple Journeys — persisted state for the temple_journeys surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| master_id | text | no | — |
| current_day | integer | no | — |
| total_days | integer | no | — |
| started_at | timestamp with time zone | no | — |
| last_practiced_at | timestamp with time zone | yes | — |
| missed_days | integer | no | — |
| completed_days | integer | no | — |
| is_complete | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| vows_taken | boolean | no | — |
| vows_taken_at | timestamp with time zone | yes | — |
| streak_days | integer | no | — |
| avg_practice_minutes | numeric | yes | — |
| avg_rating | numeric | yes | — |
| engagement_level | text | yes | — |
| last_journal_sentiment | text | yes | — |
| recent_reflections | ARRAY | yes | — |
| struggles | ARRAY | yes | — |
| strengths | ARRAY | yes | — |
| preferred_time | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.290 `temple_mastery`
ID: COS-DB-290
Purpose: Temple Mastery — persisted state for the temple_mastery surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| level | text | no | — |
| total_practice_days | integer | yes | — |
| completed_journeys | integer | yes | — |
| completed_programs | integer | yes | — |
| next_level_at | integer | yes | — |
| updated_at | timestamp with time zone | no | — |

### 3.291 `temple_presences`
ID: COS-DB-291
Purpose: Temple Presences — persisted state for the temple_presences surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| master_id | text | no | — |
| presence_type | text | no | — |
| current_day | integer | yes | — |
| total_days | integer | yes | — |
| last_interaction | timestamp with time zone | yes | — |
| quote | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.292 `temple_programs`
ID: COS-DB-292
Purpose: Temple Programs — persisted state for the temple_programs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| program_id | text | no | — |
| master_id | text | no | — |
| current_day | integer | no | — |
| started_at | timestamp with time zone | no | — |
| last_practiced_at | timestamp with time zone | yes | — |
| missed_days | integer | no | — |
| is_active | boolean | no | — |
| is_complete | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| signal_logs | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.293 `temple_user_state`
ID: COS-DB-293
Purpose: Temple User State — persisted state for the temple_user_state surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| has_entered_temple | boolean | yes | — |
| entered_temple_at | timestamp with time zone | yes | — |
| temple_anniversary | date | yes | — |
| tradition_preference | text | yes | — |
| reduced_motion | boolean | yes | — |
| preferred_practice_time | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.294 `theme_arcs`
ID: COS-DB-294
Purpose: Theme Arcs — persisted state for the theme_arcs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| title | text | no | — |
| description | text | yes | — |
| focus_areas | jsonb | yes | — |
| metadata | jsonb | yes | — |
| status | text | no | — |
| current_day | integer | no | — |
| duration_days | integer | no | — |
| started_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.295 `theme_evolution_log`
ID: COS-DB-295
Purpose: Theme Evolution Log — persisted state for the theme_evolution_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| theme_id | uuid | no | — |
| session_id | uuid | yes | — |
| depth_before | integer | no | — |
| depth_after | integer | no | — |
| sub_angle_before | text | yes | — |
| sub_angle_after | text | yes | — |
| decision | text | no | — |
| rationale | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.296 `three_brain_inferences`
ID: COS-DB-296
Purpose: Three Brain Inferences — persisted state for the three_brain_inferences surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| head_score | numeric | no | — |
| heart_score | numeric | no | — |
| gut_score | numeric | no | — |
| dominant | text | yes | — |
| imbalance_score | numeric | yes | — |
| evidence | jsonb | yes | — |
| computed_for_week | date | no | — |
| created_at | timestamp with time zone | no | — |

### 3.297 `today_practice_packs`
ID: COS-DB-297
Purpose: Today Practice Packs — persisted state for the today_practice_packs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| pack_date | date | no | — |
| theme_id | uuid | yes | — |
| arc_id | uuid | yes | — |
| practices | jsonb | no | — |
| formula | text | yes | — |
| band_level | numeric | yes | — |
| arc_phase | text | yes | — |
| bypassing_check | jsonb | yes | — |
| cross_pollination | jsonb | yes | — |
| rationale | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.298 `tradition_progress`
ID: COS-DB-298
Purpose: Tradition Progress — persisted state for the tradition_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| tradition_id | uuid | no | — |
| practices_completed | integer | yes | — |
| teachings_read | jsonb | yes | — |
| started_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.299 `traditions`
ID: COS-DB-299
Purpose: Traditions — persisted state for the traditions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| description | text | yes | — |
| origin | text | yes | — |
| icon | text | yes | — |
| color | text | yes | — |
| key_teachings | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.300 `training_examples`
ID: COS-DB-300
Purpose: Training Examples — persisted state for the training_examples surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| feature | text | no | — |
| source_session_id | uuid | yes | — |
| source_message_id | uuid | yes | — |
| user_input | text | no | — |
| ai_output | text | no | — |
| ideal_output | text | yes | — |
| rating | text | no | — |
| tags | ARRAY | yes | — |
| notes | text | yes | — |
| tagged_by | uuid | no | — |
| created_at | timestamp with time zone | no | — |

### 3.301 `trust_milestones`
ID: COS-DB-301
Purpose: Trust Milestones — persisted state for the trust_milestones surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| milestone_key | text | no | — |
| milestone_label | text | yes | — |
| letter_content | text | yes | — |
| reached_at | timestamp with time zone | no | — |
| user_read | boolean | no | — |
| user_read_at | timestamp with time zone | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.302 `user_achievements`
ID: COS-DB-302
Purpose: User Achievements — persisted state for the user_achievements surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| achievement_id | text | no | — |
| unlocked_at | timestamp with time zone | yes | — |

### 3.303 `user_assessment_results`
ID: COS-DB-303
Purpose: User Assessment Results — persisted state for the user_assessment_results surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| assessment_id | uuid | no | — |
| assessment_slug | text | no | — |
| assessment_version | integer | no | — |
| raw_answers | jsonb | no | — |
| sub_scores | jsonb | no | — |
| primary_result | text | yes | — |
| primary_result_label | text | yes | — |
| secondary_result | text | yes | — |
| result_summary | text | yes | — |
| deep_analysis | text | yes | — |
| insights | jsonb | no | — |
| recommended_practices | jsonb | no | — |
| recommended_masters | jsonb | no | — |
| engine_applied | boolean | no | — |
| engine_applied_at | timestamp with time zone | yes | — |
| taken_at | timestamp with time zone | no | — |
| duration_seconds | integer | yes | — |
| is_complete | boolean | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.304 `user_capacities`
ID: COS-DB-304
Purpose: User Capacities — persisted state for the user_capacities surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| attention | integer | yes | — |
| observation | integer | yes | — |
| presence | integer | yes | — |
| body_awareness | integer | yes | — |
| emotional_mastery | integer | yes | — |
| pattern_recognition | integer | yes | — |
| self_inquiry | integer | yes | — |
| disidentification | integer | yes | — |
| shadow_integration | integer | yes | — |
| equanimity | integer | yes | — |
| surrender | integer | yes | — |
| unification | integer | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |
| capability_id | text | yes | — |
| level | integer | yes | — |
| progress | integer | yes | — |
| attempts | integer | yes | — |
| completions | integer | yes | — |
| evidence | jsonb | yes | — |
| last_trained_at | timestamp with time zone | yes | — |
| streak_days | integer | yes | — |
| modalities_used | ARRAY | yes | — |
| unmet_prerequisites | ARRAY | yes | — |
| total_sessions | integer | yes | — |
| best_score | integer | yes | — |
| trend | text | yes | — |
| xp | integer | yes | — |
| xp_to_next | integer | yes | — |

### 3.305 `user_consciousness_profile`
ID: COS-DB-305
Purpose: User Consciousness Profile — persisted state for the user_consciousness_profile surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| dimension_bands | jsonb | no | — |
| v_level | numeric | yes | — |
| journey_day | integer | yes | — |
| journey_phase | text | yes | — |
| witness_gap | numeric | yes | — |
| witness_stability | numeric | yes | — |
| witness_depth | numeric | yes | — |
| active_loops | jsonb | yes | — |
| samskaras | jsonb | yes | — |
| metadata | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| session_config | jsonb | yes | — |
| overall_band | numeric | no | — |
| life_domains | jsonb | no | — |
| assessment_data | jsonb | no | — |
| last_assessed_at | timestamp with time zone | yes | — |
| paused_at | timestamp with time zone | yes | — |
| pause_reason | text | yes | — |
| streak_current | integer | no | — |
| streak_longest | integer | no | — |
| total_sessions | integer | no | — |
| total_journal_entries | integer | no | — |
| state_vector | jsonb | no | — |
| v_level_baseline | numeric | no | — |
| v_level_peak | numeric | no | — |
| v_level_current | numeric | no | — |
| v_level_updated_at | timestamp with time zone | yes | — |
| integration_score | numeric | no | — |
| chitta_vritti | text | no | — |
| yoga_path_affinity | jsonb | no | — |
| dominant_path | text | yes | — |
| h_capacities | jsonb | no | — |
| loop_awareness | jsonb | no | — |
| loop_severity | jsonb | no | — |
| samskara_clusters | jsonb | no | — |
| relational | jsonb | no | — |
| state | text | no | — |
| bypassing_risk | numeric | no | — |
| regression | jsonb | no | — |
| circadian_profile | jsonb | no | — |
| archetype | text | yes | — |
| shadow_archetype | text | yes | — |
| belief_level | text | no | — |
| attachment_style | text | no | — |
| emotion_maturity | numeric | no | — |
| somatic_awareness | numeric | no | — |
| purpose_clarity | numeric | no | — |
| critic_volume | numeric | no | — |
| shadow_owned | numeric | no | — |
| last_session_at | timestamp with time zone | yes | — |

### 3.306 `user_corrections`
ID: COS-DB-306
Purpose: User Corrections — persisted state for the user_corrections surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| observation_id | uuid | no | — |
| action | text | no | — |
| corrected_value | double precision | yes | — |
| note | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.307 `user_credits`
ID: COS-DB-307
Purpose: User Credits — persisted state for the user_credits surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| balance_paise | bigint | no | — |
| lifetime_paise | bigint | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| total_purchased_paise | bigint | no | — |

### 3.308 `user_curriculum_progress`
ID: COS-DB-308
Purpose: User Curriculum Progress — persisted state for the user_curriculum_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| current_module_id | uuid | yes | — |
| current_lesson_id | uuid | yes | — |
| modules_completed | jsonb | no | — |
| lessons_completed | jsonb | no | — |
| lesson_started_at | jsonb | yes | — |
| lesson_completed_at | jsonb | yes | — |
| reading_time_minutes | jsonb | yes | — |
| curriculum_completed | boolean | no | — |
| started_at | timestamp with time zone | no | — |
| completed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.309 `user_daily_gates`
ID: COS-DB-309
Purpose: User Daily Gates — persisted state for the user_daily_gates surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| gate_date | date | no | — |
| gate | text | no | — |
| energy | text | yes | — |
| confidence | numeric | yes | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.310 `user_daily_routine`
ID: COS-DB-310
Purpose: User Daily Routine — persisted state for the user_daily_routine surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| wake_time | text | yes | — |
| sleep_time | text | yes | — |
| morning_activities | text | yes | — |
| midday_activities | text | yes | — |
| evening_activities | text | yes | — |
| night_activities | text | yes | — |
| weekend_pattern | text | yes | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.311 `user_favorites`
ID: COS-DB-311
Purpose: User Favorites — persisted state for the user_favorites surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| item_id | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.312 `user_goals`
ID: COS-DB-312
Purpose: User Goals — persisted state for the user_goals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| priority_goal | text | yes | — |
| secondary_goals | ARRAY | yes | — |
| why_now | text | yes | — |
| set_at | timestamp with time zone | no | — |
| next_review_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.313 `user_goals_history`
ID: COS-DB-313
Purpose: User Goals History — persisted state for the user_goals_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| priority_goal | text | no | — |
| secondary_goals | ARRAY | no | — |
| why_now | text | yes | — |
| set_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |

### 3.314 `user_graph_overlay`
ID: COS-DB-314
Purpose: User Graph Overlay — persisted state for the user_graph_overlay surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| overlay_type | text | no | — |
| node_id | text | yes | — |
| edge_id | text | yes | — |
| weight | double precision | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.315 `user_health_scores`
ID: COS-DB-315
Purpose: User Health Scores — persisted state for the user_health_scores surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| engagement_score | numeric | no | — |
| churn_risk | numeric | no | — |
| health_score | numeric | no | — |
| risk_level | text | no | — |
| risk_factors | jsonb | yes | — |
| last_active_at | timestamp with time zone | yes | — |
| computed_at | timestamp with time zone | no | — |

### 3.316 `user_journey_log`
ID: COS-DB-316
Purpose: User Journey Log — persisted state for the user_journey_log surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| day_number | integer | no | — |
| phase | text | yes | — |
| log_date | date | no | — |
| engine_plan | jsonb | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.317 `user_journeys`
ID: COS-DB-317
Purpose: User Journeys — persisted state for the user_journeys surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| master_id | text | no | — |
| current_day | integer | no | — |
| total_days | integer | no | — |
| started_at | timestamp with time zone | no | — |
| last_practiced_at | timestamp with time zone | yes | — |
| missed_days | integer | no | — |
| completed_days | integer | no | — |
| is_complete | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| streak_days | integer | no | — |
| avg_practice_minutes | numeric | no | — |
| avg_rating | numeric | no | — |
| engagement_level | text | no | — |
| preferred_time | text | no | — |
| recent_reflections | jsonb | no | — |
| last_journal_sentiment | text | no | — |
| struggles | jsonb | no | — |
| strengths | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.318 `user_karma`
ID: COS-DB-318
Purpose: User Karma — persisted state for the user_karma surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| points | integer | no | — |
| lifetime_points | integer | no | — |
| current_streak | integer | no | — |
| longest_streak | integer | no | — |
| last_event_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |
| today_event_count | integer | no | — |
| week_event_count | integer | no | — |
| last_event_date | date | yes | — |
| week_anchor_date | date | yes | — |
| current_tier | text | no | — |
| breakthroughs | jsonb | no | — |

### 3.319 `user_knowledge_edges`
ID: COS-DB-319
Purpose: User Knowledge Edges — persisted state for the user_knowledge_edges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_node_id | uuid | no | — |
| target_node_id | uuid | no | — |
| relationship_type | text | no | — |
| provenance | text | no | — |
| confidence | double precision | no | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.320 `user_knowledge_nodes`
ID: COS-DB-320
Purpose: User Knowledge Nodes — persisted state for the user_knowledge_nodes surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| knowledge_node_id | text | yes | — |
| node_type | text | no | — |
| label | text | no | — |
| provenance | text | no | — |
| confidence | double precision | no | — |
| state | jsonb | no | — |
| metadata | jsonb | no | — |
| first_observed_at | timestamp with time zone | no | — |
| last_observed_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.321 `user_knowledge_observations`
ID: COS-DB-321
Purpose: User Knowledge Observations — persisted state for the user_knowledge_observations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| user_node_id | uuid | yes | — |
| knowledge_node_id | text | yes | — |
| observation_type | text | no | — |
| value | jsonb | no | — |
| provenance | text | no | — |
| confidence | double precision | no | — |
| observed_at | timestamp with time zone | no | — |

### 3.322 `user_kundli`
ID: COS-DB-322
Purpose: User Kundli — persisted state for the user_kundli surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| date_of_birth | date | yes | — |
| time_of_birth | time without time zone | yes | — |
| time_unknown | boolean | yes | — |
| place_of_birth | text | yes | — |
| latitude | numeric | yes | — |
| longitude | numeric | yes | — |
| timezone | text | yes | — |
| ayanamsa | numeric | yes | — |
| sun_longitude | numeric | yes | — |
| moon_longitude | numeric | yes | — |
| ascendant_longitude | numeric | yes | — |
| rashi | text | yes | — |
| rashi_lord | text | yes | — |
| nakshatra | text | yes | — |
| nakshatra_lord | text | yes | — |
| pada | integer | yes | — |
| yoni | text | yes | — |
| gana | text | yes | — |
| nadi | text | yes | — |
| varna | text | yes | — |
| vashya | text | yes | — |
| tithi | text | yes | — |
| karana | text | yes | — |
| nitya_yoga | text | yes | — |
| current_mahadasha | text | yes | — |
| current_mahadasha_end | date | yes | — |
| planets | jsonb | yes | — |
| houses | jsonb | yes | — |
| numerology | jsonb | yes | — |
| insights | jsonb | yes | — |
| confidence | numeric | yes | — |
| computed_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.323 `user_library_progress`
ID: COS-DB-323
Purpose: User Library Progress — persisted state for the user_library_progress surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| item_id | text | no | — |
| completed | boolean | no | — |
| completed_at | timestamp with time zone | yes | — |
| rating | integer | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.324 `user_life_stage`
ID: COS-DB-324
Purpose: User Life Stage — persisted state for the user_life_stage surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| stage | text | no | — |
| birth_year | integer | yes | — |
| tone_hint | text | yes | — |
| practice_bias | text | yes | — |
| detected_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.325 `user_loops`
ID: COS-DB-325
Purpose: User Loops — persisted state for the user_loops surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| loop_type | text | no | — |
| intensity_level | integer | yes | — |
| detected_at | timestamp with time zone | yes | — |
| acknowledged_at | timestamp with time zone | yes | — |
| active_since | timestamp with time zone | yes | — |
| integrated_at | timestamp with time zone | yes | — |
| current_inquiry | text | yes | — |
| patterns_identified | jsonb | yes | — |
| notes | text | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.326 `user_memory_vectors`
ID: COS-DB-326
Purpose: User Memory Vectors — persisted state for the user_memory_vectors surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source_type | text | no | — |
| source_id | uuid | yes | — |
| content | text | no | — |
| embedding | USER-DEFINED | yes | — |
| tags | ARRAY | yes | — |
| loop_ids | ARRAY | yes | — |
| occurrence_count | integer | no | — |
| last_referenced_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.327 `user_orientation_progress`
ID: COS-DB-327
Purpose: User Orientation Progress — persisted state for the user_orientation_progress surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| current_session | integer | no | — |
| completed_sessions | ARRAY | no | — |
| current_act | integer | no | — |
| last_session_at | timestamp with time zone | yes | — |
| completed_at | timestamp with time zone | yes | — |
| skipped | boolean | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.328 `user_patterns`
ID: COS-DB-328
Purpose: User Patterns — persisted state for the user_patterns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| pattern_type | text | no | — |
| label | text | no | — |
| description | text | no | — |
| observations | integer | no | — |
| confidence | numeric | no | — |
| evidence_ids | ARRAY | no | — |
| alternative_explanations | ARRAY | no | — |
| first_seen_at | timestamp with time zone | no | — |
| last_seen_at | timestamp with time zone | no | — |
| confirmed_by_user | boolean | no | — |
| created_at | timestamp with time zone | no | — |

### 3.329 `user_practice_constellation`
ID: COS-DB-329
Purpose: User Practice Constellation — persisted state for the user_practice_constellation surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| phase | text | no | — |
| computation_source | text | no | — |
| observe_weight | numeric | no | — |
| observe_level | smallint | no | — |
| observe_status | text | no | — |
| inquiry_weight | numeric | no | — |
| inquiry_level | smallint | no | — |
| inquiry_status | text | no | — |
| bhakti_weight | numeric | no | — |
| bhakti_level | smallint | no | — |
| bhakti_status | text | no | — |
| witness_weight | numeric | no | — |
| witness_level | smallint | no | — |
| witness_status | text | no | — |
| karma_weight | numeric | no | — |
| karma_level | smallint | no | — |
| karma_status | text | no | — |
| breath_weight | numeric | no | — |
| breath_level | smallint | no | — |
| breath_status | text | no | — |
| body_weight | numeric | no | — |
| body_level | smallint | no | — |
| body_status | text | no | — |
| jnana_weight | numeric | no | — |
| jnana_level | smallint | no | — |
| jnana_status | text | no | — |
| raja_weight | numeric | no | — |
| raja_level | smallint | no | — |
| raja_status | text | no | — |
| tantra_weight | numeric | no | — |
| tantra_level | smallint | no | — |
| tantra_status | text | no | — |
| neuro_weight | numeric | no | — |
| neuro_level | smallint | no | — |
| neuro_status | text | no | — |
| kriya_weight | numeric | no | — |
| kriya_level | smallint | no | — |
| kriya_status | text | no | — |
| computed_at | timestamp with time zone | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.330 `user_practice_constellation_history`
ID: COS-DB-330
Purpose: User Practice Constellation History — persisted state for the user_practice_constellation_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| snapshot | jsonb | no | — |
| computation_source | text | no | — |
| snapshot_at | timestamp with time zone | no | — |

### 3.331 `user_practice_levels`
ID: COS-DB-331
Purpose: User Practice Levels — persisted state for the user_practice_levels surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| practice_type | text | no | — |
| current_level | integer | no | — |
| sessions_at_level | integer | no | — |
| total_sessions | integer | no | — |
| emotional_healing | integer | no | — |
| loop_dissolution | integer | no | — |
| last_practiced_at | timestamp with time zone | yes | — |
| metadata | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.332 `user_psyche_profile`
ID: COS-DB-332
Purpose: User Psyche Profile — persisted state for the user_psyche_profile surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| beliefs | jsonb | no | — |
| archetypes | jsonb | no | — |
| shadow | jsonb | no | — |
| values_profile | jsonb | no | — |
| defenses | jsonb | no | — |
| emotional_signatures | jsonb | no | — |
| inner_voices | jsonb | no | — |
| life_domains | jsonb | no | — |
| cognitive_patterns | jsonb | no | — |
| somatic_map | jsonb | no | — |
| attachment | jsonb | no | — |
| purpose | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.333 `user_recommendations`
ID: COS-DB-333
Purpose: User Recommendations — persisted state for the user_recommendations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| item_id | uuid | no | — |
| score | real | no | — |
| reason | text | no | — |
| context | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| expires_at | timestamp with time zone | yes | — |
| dismissed | boolean | no | — |
| clicked | boolean | no | — |

### 3.334 `user_relationships`
ID: COS-DB-334
Purpose: User Relationships — persisted state for the user_relationships surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| related_user_id | uuid | no | — |
| relationship_type | text | no | — |
| status | text | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.335 `user_roles`
ID: COS-DB-335
Purpose: User Roles — persisted state for the user_roles surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| role | USER-DEFINED | no | — |
| created_at | timestamp with time zone | yes | — |

### 3.336 `user_samskaras`
ID: COS-DB-336
Purpose: User Samskaras — persisted state for the user_samskaras surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| root_wound | text | no | — |
| connected_loop_ids | jsonb | no | — |
| depth | numeric | no | — |
| awareness | numeric | no | — |
| chakra_correlations | jsonb | no | — |
| first_detected_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.337 `user_session_presets`
ID: COS-DB-337
Purpose: User Session Presets — persisted state for the user_session_presets surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| name | text | no | — |
| description | text | yes | — |
| config | jsonb | no | — |
| is_system | boolean | yes | — |
| use_count | integer | yes | — |
| last_used_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.338 `user_session_streaks`
ID: COS-DB-338
Purpose: User Session Streaks — persisted state for the user_session_streaks surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| current_streak | integer | yes | — |
| longest_streak | integer | yes | — |
| last_session_date | date | yes | — |
| total_sessions_lifetime | integer | yes | — |
| grace_days_remaining | integer | yes | — |
| paused | boolean | yes | — |
| paused_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | yes | — |
| updated_at | timestamp with time zone | yes | — |

### 3.339 `user_speed_profile`
ID: COS-DB-339
Purpose: User Speed Profile — persisted state for the user_speed_profile surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| speed_type | text | no | — |
| auto_detected | boolean | no | — |
| sessions_per_level | jsonb | no | — |
| detection_reason | text | yes | — |
| avg_quality | numeric | no | — |
| avg_consistency | numeric | no | — |
| quality_trend | text | no | — |
| last_detected_at | timestamp with time zone | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.340 `user_spiritual_dna`
ID: COS-DB-340
Purpose: User Spiritual Dna — persisted state for the user_spiritual_dna surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| anchor_path | text | yes | — |
| growth_path | text | yes | — |
| brain_dominance | text | no | — |
| circadian_type | text | no | — |
| tradition_affinity | text | yes | — |
| life_stage | text | no | — |
| life_stage_details | jsonb | no | — |
| app_relationship_phase | text | no | — |
| app_relationship_day | integer | no | — |
| identity_band | integer | no | — |
| identity_band_name | text | no | — |
| available_slots | ARRAY | no | — |
| primary_slot | text | no | — |
| skipped_slots | ARRAY | no | — |
| flexible_mode | boolean | no | — |
| weekday_duration | integer | no | — |
| weekend_duration | integer | no | — |
| lifetime_breakthroughs | jsonb | no | — |
| guru_resonance | jsonb | no | — |
| total_gurus_encountered | integer | no | — |
| lifetime_phase | text | no | — |
| lifetime_phase_day | integer | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.341 `user_state_snapshot`
ID: COS-DB-341
Purpose: User State Snapshot — persisted state for the user_state_snapshot surface.
Primary key: user_id

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | no | — |
| payload | jsonb | no | — |
| computed_at | timestamp with time zone | no | — |

### 3.342 `user_text_annotations`
ID: COS-DB-342
Purpose: User Text Annotations — persisted state for the user_text_annotations surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| text_id | text | no | — |
| verse_id | text | no | — |
| annotation | text | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.343 `user_text_bookmarks`
ID: COS-DB-343
Purpose: User Text Bookmarks — persisted state for the user_text_bookmarks surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| text_id | text | no | — |
| verse_id | text | no | — |
| note | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.344 `user_text_reads`
ID: COS-DB-344
Purpose: User Text Reads — persisted state for the user_text_reads surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| text_id | text | no | — |
| last_read_at | timestamp with time zone | no | — |
| last_verse | text | yes | — |
| read_count | integer | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.345 `v_archetype_quality`
ID: COS-DB-345
Purpose: V Archetype Quality — persisted state for the v_archetype_quality surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| archetype | text | yes | — |
| n | bigint | yes | — |
| avg_quality | numeric | yes | — |
| sd | numeric | yes | — |
| ucb | numeric | yes | — |

### 3.346 `v_content_performance`
ID: COS-DB-346
Purpose: V Content Performance — persisted state for the v_content_performance surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| ingredient_id | text | yes | — |
| label | text | yes | — |
| kind | text | yes | — |
| depth | text | yes | — |
| attempts | bigint | yes | — |
| completions | bigint | yes | — |
| completion_pct | numeric | yes | — |
| avg_quality | numeric | yes | — |
| avg_seconds | numeric | yes | — |

### 3.347 `v_cost_daily`
ID: COS-DB-347
Purpose: V Cost Daily — persisted state for the v_cost_daily surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| day | timestamp with time zone | yes | — |
| function_name | text | yes | — |
| calls | bigint | yes | — |
| tokens | bigint | yes | — |
| cost_paise | numeric | yes | — |
| charged_paise | numeric | yes | — |

### 3.348 `v_crisis_daily`
ID: COS-DB-348
Purpose: V Crisis Daily — persisted state for the v_crisis_daily surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| day | timestamp with time zone | yes | — |
| surface | text | yes | — |
| severity | text | yes | — |
| events | bigint | yes | — |
| short_circuits | bigint | yes | — |

### 3.349 `v_level_history`
ID: COS-DB-349
Purpose: V Level History — persisted state for the v_level_history surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| value | numeric | no | — |
| band | integer | no | — |
| micro_level | text | no | — |
| dimension_scores | jsonb | yes | — |
| witness_quality | numeric | yes | — |
| loop_penalty | numeric | yes | — |
| integration_score | numeric | yes | — |
| created_at | timestamp with time zone | no | — |
| session_id | uuid | yes | — |

### 3.350 `v_retention_weekly`
ID: COS-DB-350
Purpose: V Retention Weekly — persisted state for the v_retention_weekly surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| week | timestamp with time zone | yes | — |
| active_users | bigint | yes | — |
| returning_users | bigint | yes | — |
| returning_pct | numeric | yes | — |

### 3.351 `v_session_funnel`
ID: COS-DB-351
Purpose: V Session Funnel — persisted state for the v_session_funnel surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | yes | — |
| day | timestamp with time zone | yes | — |
| started | bigint | yes | — |
| completed | bigint | yes | — |
| completion_pct | numeric | yes | — |
| avg_seconds | numeric | yes | — |

### 3.352 `v_step_funnel`
ID: COS-DB-352
Purpose: V Step Funnel — persisted state for the v_step_funnel surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| user_id | uuid | yes | — |
| kind | text | yes | — |
| step_index | integer | yes | — |
| shown | bigint | yes | — |
| completed | bigint | yes | — |
| skipped | bigint | yes | — |
| completion_pct | numeric | yes | — |
| avg_seconds | numeric | yes | — |

### 3.353 `voice_patterns`
ID: COS-DB-353
Purpose: Voice Patterns — persisted state for the voice_patterns surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| prosody | jsonb | yes | — |
| word_patterns | jsonb | yes | — |
| speech_silence_ratio | numeric | yes | — |
| vocal_biomarkers | jsonb | yes | — |
| conversation_dynamics | jsonb | yes | — |
| source | text | yes | — |
| duration_sec | integer | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.354 `waitlist_emails`
ID: COS-DB-354
Purpose: Waitlist Emails — persisted state for the waitlist_emails surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| email | text | no | — |
| source | text | no | — |
| created_at | timestamp with time zone | no | — |

### 3.355 `wearable_tokens`
ID: COS-DB-355
Purpose: Wearable Tokens — persisted state for the wearable_tokens surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| provider | text | no | — |
| access_token | text | no | — |
| refresh_token | text | yes | — |
| expires_at | timestamp with time zone | yes | — |
| scope | text | yes | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.356 `wellness_challenges`
ID: COS-DB-356
Purpose: Wellness Challenges — persisted state for the wellness_challenges surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| org_id | uuid | no | — |
| title | text | no | — |
| description | text | no | — |
| challenge_type | text | no | — |
| target_value | integer | no | — |
| start_date | date | no | — |
| end_date | date | no | — |
| created_by | uuid | yes | — |
| status | text | no | — |
| rewards_badge | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.357 `widget_telemetry`
ID: COS-DB-357
Purpose: Widget Telemetry — persisted state for the widget_telemetry surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | yes | — |
| widget_id | text | no | — |
| engine | text | no | — |
| variant | text | yes | — |
| kind | text | no | — |
| at | timestamp with time zone | no | — |
| active_ms | integer | yes | — |
| paused_ms | integer | yes | — |
| duration_sec | integer | yes | — |
| quality_score | integer | yes | — |
| spec_title | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.358 `widget_telemetry_rollup`
ID: COS-DB-358
Purpose: Widget Telemetry Rollup — persisted state for the widget_telemetry_rollup surface.
Primary key: —

| Column | Type | Null | Default |
|---|---|---|---|
| widget_id | text | yes | — |
| engine | text | yes | — |
| variant | text | yes | — |
| started | bigint | yes | — |
| completed | bigint | yes | — |
| skipped | bigint | yes | — |
| abandoned | bigint | yes | — |
| completion_rate | numeric | yes | — |
| median_active_ms | double precision | yes | — |

### 3.359 `wisdom_concepts`
ID: COS-DB-359
Purpose: Wisdom Concepts — persisted state for the wisdom_concepts surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| item_id | uuid | no | — |
| source_id | uuid | no | — |
| concept | text | no | — |
| explanation | text | no | — |
| practical_application | text | no | — |
| reflection_questions | ARRAY | no | — |
| related_practice_ids | ARRAY | no | — |
| related_program_ids | ARRAY | no | — |
| evidence_type | text | no | — |
| confidence | real | no | — |

### 3.360 `wisdom_library`
ID: COS-DB-360
Purpose: Wisdom Library — persisted state for the wisdom_library surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| content | text | no | — |
| author | text | yes | — |
| tradition | text | yes | — |
| category | text | yes | — |
| pillar_id | uuid | yes | — |
| tags | jsonb | yes | — |
| created_at | timestamp with time zone | yes | — |

### 3.361 `wisdom_sources`
ID: COS-DB-361
Purpose: Wisdom Sources — persisted state for the wisdom_sources surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| title | text | no | — |
| author | text | yes | — |
| tradition | text | no | — |
| source_type | text | no | — |
| url | text | yes | — |
| publication_year | integer | yes | — |
| license | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.362 `witness_circle_members`
ID: COS-DB-362
Purpose: Witness Circle Members — persisted state for the witness_circle_members surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| circle_id | uuid | no | — |
| user_id | uuid | no | — |
| joined_at | timestamp with time zone | no | — |

### 3.363 `witness_circles`
ID: COS-DB-363
Purpose: Witness Circles — persisted state for the witness_circles surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| name | text | no | — |
| description | text | yes | — |
| status | text | no | — |
| created_by | uuid | yes | — |
| created_at | timestamp with time zone | no | — |
| updated_at | timestamp with time zone | no | — |

### 3.364 `witness_distraction_logs`
ID: COS-DB-364
Purpose: Witness Distraction Logs — persisted state for the witness_distraction_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| distraction_type | text | no | — |
| distraction_db | numeric | yes | — |
| scheduled_at_ms | integer | no | — |
| was_noticed | boolean | yes | — |
| reaction_ms | integer | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.365 `witness_sessions`
ID: COS-DB-365
Purpose: Witness Sessions — persisted state for the witness_sessions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| session_id | uuid | yes | — |
| session_date | timestamp with time zone | no | — |
| duration_minutes | integer | no | — |
| emotions_felt | text | yes | — |
| emotions_custom | text | yes | — |
| body_sensations | text | yes | — |
| body_custom | text | yes | — |
| thoughts_observed | text | yes | — |
| thoughts_custom | text | yes | — |
| head_notes | text | yes | — |
| heart_notes | text | yes | — |
| gut_notes | text | yes | — |
| overall_rating | integer | yes | — |
| standout_moment | text | yes | — |
| created_at | timestamp with time zone | no | — |

### 3.366 `work_signals`
ID: COS-DB-366
Purpose: Work Signals — persisted state for the work_signals surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| source | text | no | — |
| signal_type | text | no | — |
| value | numeric | yes | — |
| text_value | text | yes | — |
| occurred_at | timestamp with time zone | no | — |
| meta | jsonb | no | — |
| created_at | timestamp with time zone | no | — |

### 3.367 `workplace_loop_logs`
ID: COS-DB-367
Purpose: Workplace Loop Logs — persisted state for the workplace_loop_logs surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| org_id | uuid | no | — |
| team_id | uuid | yes | — |
| department | text | yes | — |
| loop_id | text | no | — |
| loop_name | text | no | — |
| intensity | integer | no | — |
| context | text | no | — |
| log_date | date | no | — |
| created_at | timestamp with time zone | no | — |

### 3.368 `xp_transactions`
ID: COS-DB-368
Purpose: Xp Transactions — persisted state for the xp_transactions surface.
Primary key: id

| Column | Type | Null | Default |
|---|---|---|---|
| id | uuid | no | — |
| user_id | uuid | no | — |
| amount | integer | no | — |
| source | text | no | — |
| multiplier | numeric | yes | — |
| created_at | timestamp with time zone | yes | — |

## 4. EDGE FUNCTIONS

Edge functions run with the service role and are the only place privileged orchestration happens.
Calling contract: `POST /functions/v1/<name>` with the user bearer JWT and apikey header.
Every function returns JSON `{ ok: boolean, ... }`; errors are non-200 with a human message.

### 4.1 `admin-messages`
ID: COS-API-001
Role: Edge function "Admin Messages" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.2 `admin-panel`
ID: COS-API-002
Role: Edge function "Admin Panel" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.3 `ai-composer`
ID: COS-API-003
Role: Legacy composer used by older clients.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.4 `always-open-prompts`
ID: COS-API-004
Role: Edge function "Always Open Prompts" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.5 `assessment-engine`
ID: COS-API-005
Role: Edge function "Assessment Engine" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.6 `assign-curriculum-arc`
ID: COS-API-006
Role: Edge function "Assign Curriculum Arc" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.7 `complete-task`
ID: COS-API-007
Role: Edge function "Complete Task" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.8 `compose-session-v3`
ID: COS-API-008
Role: Composes a sitting: context → council → LLM → validated plan.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.9 `correlate-session-outcome`
ID: COS-API-009
Role: Correlates sitting outcomes with state signals.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.10 `detect`
ID: COS-API-010
Role: Edge function "Detect" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.11 `enterprise-insights`
ID: COS-API-011
Role: Edge function "Enterprise Insights" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.12 `enterprise-people-intelligence`
ID: COS-API-012
Role: Edge function "Enterprise People Intelligence" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.13 `extract-commitment`
ID: COS-API-013
Role: Edge function "Extract Commitment" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.14 `generate-personal-program`
ID: COS-API-014
Role: Edge function "Generate Personal Program" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.15 `generate-personal-rhythm`
ID: COS-API-015
Role: Edge function "Generate Personal Rhythm" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.16 `get-user-context`
ID: COS-API-016
Role: Edge function "Get User Context" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.17 `graduation-deep-analysis`
ID: COS-API-017
Role: Edge function "Graduation Deep Analysis" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.18 `guide-chat`
ID: COS-API-018
Role: Conversational guide with memory-graph context.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.19 `ingest-signal`
ID: COS-API-019
Role: Edge function "Ingest Signal" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.20 `integrations`
ID: COS-API-020
Role: Edge function "Integrations" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.21 `intelligence-interpret`
ID: COS-API-021
Role: Edge function "Intelligence Interpret" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.22 `knowledge-retrieval`
ID: COS-API-022
Role: RAG over the knowledge library.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.23 `live-detect`
ID: COS-API-023
Role: Edge function "Live Detect" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.24 `manager-coaching`
ID: COS-API-024
Role: Edge function "Manager Coaching" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.25 `memory-engine`
ID: COS-API-025
Role: Writes and queries the memory graph.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.26 `memory-extract`
ID: COS-API-026
Role: Extracts durable facts from free text.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.27 `notification-engine`
ID: COS-API-027
Role: Schedules and delivers nudges.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.28 `outbox-worker`
ID: COS-API-028
Role: Edge function "Outbox Worker" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.29 `pattern-window-detector`
ID: COS-API-029
Role: Edge function "Pattern Window Detector" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.30 `payments`
ID: COS-API-030
Role: Billing provider webhook and reconciliation.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.31 `practice-engine`
ID: COS-API-031
Role: Resolves practice families, levels and prescriptions.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.32 `predictive-insights`
ID: COS-API-032
Role: Edge function "Predictive Insights" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.33 `recalibrate-constellation`
ID: COS-API-033
Role: Rebuilds the consciousness constellation.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.34 `recalibration-intelligence`
ID: COS-API-034
Role: Edge function "Recalibration Intelligence" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.35 `signal-ingestion`
ID: COS-API-035
Role: Edge function "Signal Ingestion" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.36 `specialized-practices`
ID: COS-API-036
Role: Edge function "Specialized Practices" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.37 `suggest-next-program`
ID: COS-API-037
Role: Edge function "Suggest Next Program" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.38 `system-utils`
ID: COS-API-038
Role: Edge function "System Utils" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.39 `team-chat`
ID: COS-API-039
Role: Support / team conversation channel.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.40 `thread-observation`
ID: COS-API-040
Role: Feeds living-thread observations into memory.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.41 `three-lens-analyzer`
ID: COS-API-041
Role: Three-lens analysis of a journal entry.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.42 `tone-watcher`
ID: COS-API-042
Role: Edge function "Tone Watcher" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.43 `tts-speak`
ID: COS-API-043
Role: Edge function "Tts Speak" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.44 `user-profile`
ID: COS-API-044
Role: Reads and writes the consciousness profile.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.45 `verify-breakthrough`
ID: COS-API-045
Role: Edge function "Verify Breakthrough" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.46 `voice-audio`
ID: COS-API-046
Role: Edge function "Voice Audio" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.47 `wearable`
ID: COS-API-047
Role: Edge function "Wearable" — invoked by the client through supabase.functions.invoke.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

### 4.48 `widget-telemetry`
ID: COS-API-048
Role: Stores per-widget completion telemetry.

Input:
- `Authorization: Bearer <user jwt>` (required)
- body: JSON matching the caller contract for this surface

Output:
- 200 `{ ok: true, ... }` with the surface payload
- 4xx `{ ok: false, error: "<message>" }` for caller errors (auth, validation, quota)
- 5xx only when the AI layer fails after retries

Behaviour:
- validates input and rate limit before any model call
- writes usage to `ai_usage_log` with `function_name`
- never leaks another user's rows

Tests:
- unauthenticated call returns 401
- happy path returns a payload the client can render without transformation
- missing rows return an empty state rather than a 500

---

## 5. SESSION ENGINE

### 5.1 Step kinds
A sitting is a sequence of steps. Each step has one kind; the kind selects a default widget,
a fit gate for acceptable engines, a cinematic transition and a 3D world family.

| Kind | Default widget | World family |
|---|---|---|
| `wisdom-read` | `session_reflection_choice` | Wisdom Read |
| `breathwork` | `breath_natural` | Breathwork |
| `journal` | `write_free_page` | Journal |
| `micro-act` | `action_micro_act` | Micro Act |
| `reflection` | `session_reflection_choice` | Reflection |
| `guide-chat` | `conversation_listen` | Guide Chat |
| `practice` | `—` | Practice |
| `temple-chat` | `conversation_listen` | Temple Chat |
| `witness` | `open_observation_attention` | Witness |
| `silent_sit` | `open_observation_attention` | Silent Sit |
| `body_scan` | `body_scan_sensation` | Body Scan |
| `gratitude` | `gratitude_detail_effort` | Gratitude |
| `loving_kindness` | `emotion_self_metta` | Loving Kindness |
| `forgiveness` | `emotion_self_forgiveness` | Forgiveness |
| `movement` | `move_weight_shift` | Movement |
| `walking` | `move_mindful_walk` | Walking |
| `yoga_asana` | `body_scan_sensation` | Yoga Asana |
| `sound_bath` | `sound_observation_sound` | Sound Bath |
| `mantra` | `japa_count_effort` | Mantra |
| `visualization` | `sense_imagery_place` | Visualization |
| `scripture` | `session_reflection_choice` | Scripture |
| `affirmation` | `japa_custom` | Affirmation |
| `contemplation` | `self_inquiry_thought` | Contemplation |
| `noticing` | `thought_label_thought` | Noticing |
| `stretching` | `body_stretch` | Stretching |
| `tai_chi` | `move_tai_chi_shift` | Tai Chi |
| `balance` | `move_balance_option` | Balance |
| `free_write` | `write_free_page` | Free Write |
| `plan` | `action_if_then` | Plan |

### 5.2 Widget engines

#### 5.2.1 engine `timer`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.2 engine `breath`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.3 engine `breath_hold`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.4 engine `observation`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.5 engine `body_map`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.6 engine `inquiry`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.7 engine `selection`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.8 engine `rating`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.9 engine `jap`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.10 engine `audio`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.11 engine `visualization`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.12 engine `experiment`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.13 engine `reflection`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.14 engine `emotion`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.15 engine `intention`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.16 engine `writing`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.17 engine `checklist`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.18 engine `guided`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.19 engine `ambient`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.20 engine `custom`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.21 engine `chat`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.22 engine `dialogue_video`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.23 engine `walk`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

#### 5.2.24 engine `v2`
- Renders through StepWidget with a definition from the widget catalog.
- Engine body is the instrument; the stage owns title, voice and dock.
- Completes with `{ widgetId, engine, data, summary }`.

### 5.3 Widget families

| Family | Aura | Used by |
|---|---|---|
| `stillness` | family aura | catalog rows tagged stillness |
| `breath` | family aura | catalog rows tagged breath |
| `body` | family aura | catalog rows tagged body |
| `heart` | family aura | catalog rows tagged heart |
| `mind` | family aura | catalog rows tagged mind |
| `shadow` | family aura | catalog rows tagged shadow |
| `devotion` | family aura | catalog rows tagged devotion |
| `sound` | family aura | catalog rows tagged sound |
| `movement` | family aura | catalog rows tagged movement |
| `energy` | family aura | catalog rows tagged energy |
| `nature` | family aura | catalog rows tagged nature |
| `focus` | family aura | catalog rows tagged focus |
| `sleep` | family aura | catalog rows tagged sleep |
| `integration` | family aura | catalog rows tagged integration |
| `relational` | family aura | catalog rows tagged relational |
| `challenge` | family aura | catalog rows tagged challenge |

### 5.4 Composer contract

COS-SES-001 — compose-session-v3 returns `{ plan: { id, intent, intro, steps[] } }`.
COS-SES-002 — A step is `{ kind, title, script[], durationSeconds, params, whyForYou, signalRef }`.
COS-SES-003 — The composer retries once on an unusable model response before failing.
COS-SES-004 — The client resolves each step to a widget with a fit gate (kind/family → engine).
COS-SES-005 — A step with a declarative `widgetSpec` renders through GenericStepWidget.
COS-SES-006 — A composed plan is cached client-side and reused on a reload mid-sitting.

---

## 6. ROUTES & SCREENS

Each route is one screen surface. States to cover: loading, empty, error, populated, offline.

### 6.1 `/` — `Index`
ID: COS-UI-001 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.2 `/blog` — `Blog`
ID: COS-UI-002 · Area: Public
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.3 `/blog/:slug` — `BlogPost`
ID: COS-UI-003 · Area: Public
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.4 `/knowledge` — `Knowledge`
ID: COS-UI-004 · Area: Knowledge
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.5 `/knowledge/:category` — `KnowledgeCategory`
ID: COS-UI-005 · Area: Knowledge
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.6 `/knowledge/:category/:slug` — `KnowledgeEssay`
ID: COS-UI-006 · Area: Knowledge
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.7 `/loops` — `Loops`
ID: COS-UI-007 · Area: Public
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.8 `/loops/:slug` — `LoopDetail`
ID: COS-UI-008 · Area: Public
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.9 `/app/cinematic-journey` — `CinematicJourney`
ID: COS-UI-009 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.10 `/app/orb` — `OversoulOrbPage`
ID: COS-UI-010 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.11 `/app/ops` — `OpsDashboard`
ID: COS-UI-011 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.12 `/hope-preview` — `HopeLanding`
ID: COS-UI-012 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.13 `/launch` — `Launch`
ID: COS-UI-013 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.14 `/experience/intro` — `ExperienceIntro`
ID: COS-UI-014 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.15 `/app-intro` — `AppIntro`
ID: COS-UI-015 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.16 `/experience` — `Showroom`
ID: COS-UI-016 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.17 `/experience/paths` — `ExperiencePaths`
ID: COS-UI-017 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.18 `/experience/paths/:slug` — `ExperiencePathDetail`
ID: COS-UI-018 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.19 `/experience/paths/:slug/level/:level/session` — `PathLevelFullSession`
ID: COS-UI-019 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.20 `/experience/paths/:slug/level/:level/orb` — `PathLevelSession`
ID: COS-UI-020 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.21 `/experience/programs` — `ExperienceProgramsCatalog`
ID: COS-UI-021 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.22 `/experience/games` — `ExperienceGames`
ID: COS-UI-022 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.23 `/experience/practices` — `ExperiencePractices`
ID: COS-UI-023 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.24 `/experience/practices/:slug/session` — `PracticeLiveSession`
ID: COS-UI-024 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.25 `/experience/mantra/session` — `MantraLiveSession`
ID: COS-UI-025 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.26 `/experience/observation` — `ExperienceObservation`
ID: COS-UI-026 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.27 `/experience/observation/session` — `ObservationLiveSession`
ID: COS-UI-027 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.28 `/experience/self-inquiry` — `ExperienceSelfInquiry`
ID: COS-UI-028 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.29 `/experience/self-inquiry/session` — `SelfInquiryLiveSession`
ID: COS-UI-029 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.30 `/experience/neti-neti` — `ExperienceNetiNeti`
ID: COS-UI-030 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.31 `/experience/neti-neti/session` — `NetiNetiLiveSession`
ID: COS-UI-031 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.32 `/experience/pranayama` — `ExperiencePranayama`
ID: COS-UI-032 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.33 `/experience/pranayama/session` — `PranayamaLiveSession`
ID: COS-UI-033 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.34 `/experience/wisdom` — `ExperienceWisdom`
ID: COS-UI-034 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.35 `/experience/shakti-sadhana` — `ShaktiSadhanaSession`
ID: COS-UI-035 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.36 `/experience/lineage` — `ExperienceLineage`
ID: COS-UI-036 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.37 `/experience/glossary` — `ExperienceGlossary`
ID: COS-UI-037 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.38 `/experience/prerequisites` — `ExperiencePrerequisites`
ID: COS-UI-038 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.39 `/experience/loops-atlas` — `ExperienceLoopsAtlas`
ID: COS-UI-039 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.40 `/experience/bridges` — `ExperienceBridges`
ID: COS-UI-040 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.41 `/experience/programs/:slug` — `ShowroomProgram`
ID: COS-UI-041 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.42 `/experience/programs/:slug/day/:day` — `ShowroomDay`
ID: COS-UI-042 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.43 `/experience/programs/:slug/day/:day/session` — `ShowroomDaySession`
ID: COS-UI-043 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.44 `/experience/handbooks/:slug` — `ShowroomHandbook`
ID: COS-UI-044 · Area: Experience
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.45 `/showroom` — `Showroom`
ID: COS-UI-045 · Area: Showroom
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.46 `/showroom/programs/:slug` — `ShowroomProgram`
ID: COS-UI-046 · Area: Showroom
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.47 `/showroom/programs/:slug/day/:day` — `ShowroomDay`
ID: COS-UI-047 · Area: Showroom
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.48 `/showroom/programs/:slug/day/:day/session` — `ShowroomDaySession`
ID: COS-UI-048 · Area: Showroom
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.49 `/showroom/handbooks/:slug` — `ShowroomHandbook`
ID: COS-UI-049 · Area: Showroom
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.50 `/temple` — `Temple`
ID: COS-UI-050 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.51 `/bience` — `Bience`
ID: COS-UI-051 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.52 `/dictionary` — `Navigate`
ID: COS-UI-052 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.53 `/handbook` — `StageHandbook`
ID: COS-UI-053 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.54 `/auth` — `Auth`
ID: COS-UI-054 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.55 `/app` — `AppEntry`
ID: COS-UI-055 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.56 `/app/temple` — `Navigate`
ID: COS-UI-056 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.57 `/app/practice` — `Practice`
ID: COS-UI-057 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.58 `/app/practice/orb` — `OrbPractice`
ID: COS-UI-058 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.59 `/app/cinematic-session` — `CinematicSessionPage`
ID: COS-UI-059 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.60 `/app/observer` — `ArcRunPage`
ID: COS-UI-060 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.61 `/app/arcs` — `ArcsPage`
ID: COS-UI-061 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.62 `/app/arcs/:arcId` — `ArcRunPage`
ID: COS-UI-062 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.63 `/app/self-model` — `HumanModelPage`
ID: COS-UI-063 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.64 `/app/plan` — `LifePlanPage`
ID: COS-UI-064 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.65 `/app/review` — `ContentReviewPage`
ID: COS-UI-065 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.66 `/app/guide` — `Guide`
ID: COS-UI-066 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.67 `/app/guide/voice` — `AppGuide`
ID: COS-UI-067 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.68 `/app/team-chat` — `TeamChat`
ID: COS-UI-068 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.69 `/app/support` — `TeamChat`
ID: COS-UI-069 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.70 `/app/journal` — `LifeLayout`
ID: COS-UI-070 · Area: Journal
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.71 `/app/ask` — `LifeAsk`
ID: COS-UI-071 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.72 `/app/letter` — `LifeLetter`
ID: COS-UI-072 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.73 `/app/capture` — `LifeCapture`
ID: COS-UI-073 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.74 `/app/diary` — `LifeDiary`
ID: COS-UI-074 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.75 `/app/entries` — `LifeDiary`
ID: COS-UI-075 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.76 `/app/calendar` — `LifeCalendar`
ID: COS-UI-076 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.77 `/app/discoveries` — `LifeDiscoveries`
ID: COS-UI-077 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.78 `/app/graph` — `LifeMap`
ID: COS-UI-078 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.79 `/app/timeline` — `LifeTimeline`
ID: COS-UI-079 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.80 `/app/explore-life` — `LifeExplore`
ID: COS-UI-080 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.81 `/app/entry/:entryId` — `JournalEntryDetail`
ID: COS-UI-081 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.82 `/app/all-entries` — `JournalAllEntries`
ID: COS-UI-082 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.83 `/app/explore` — `JournalInnerExplorer`
ID: COS-UI-083 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.84 `/app/explore/:methodId` — `JournalInnerExplorer`
ID: COS-UI-084 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.85 `/app/observation` — `JournalInnerExplorer`
ID: COS-UI-085 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.86 `/app/self-inquiry` — `JournalInnerExplorer`
ID: COS-UI-086 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.87 `/app/emotions` — `JournalEmotionalLandscape`
ID: COS-UI-087 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.88 `/app/thoughts` — `JournalThoughtPatterns`
ID: COS-UI-088 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.89 `/app/memories` — `JournalMemories`
ID: COS-UI-089 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.90 `/app/insights` — `JournalInsights`
ID: COS-UI-090 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.91 `/app/analytics` — `Analytics`
ID: COS-UI-091 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.92 `/app/gates` — `Gates`
ID: COS-UI-092 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.93 `/app/settings` — `Settings`
ID: COS-UI-093 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.94 `/app/credits` — `Credits`
ID: COS-UI-094 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.95 `/app/council` — `Council`
ID: COS-UI-095 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.96 `/app/dharma-oracle` — `DharmaOracle`
ID: COS-UI-096 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.97 `/app/kosha-scanner` — `KoshaScanner`
ID: COS-UI-097 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.98 `/app/masters` — `Masters`
ID: COS-UI-098 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.99 `/app/before` — `PreJourney`
ID: COS-UI-099 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.100 `/app/pre-journey` — `PreJourney`
ID: COS-UI-100 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.101 `/app/first-eleven` — `FirstEleven`
ID: COS-UI-101 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.102 `/app/awakening` — `AwakeningJourney`
ID: COS-UI-102 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.103 `/app/mirror` — `TheMirrorPage`
ID: COS-UI-103 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.104 `/app/spiral` — `SpiralPage`
ID: COS-UI-104 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.105 `/app/journeys` — `JourneyPickerPage`
ID: COS-UI-105 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.106 `/app/foundation` — `FoundationCourse`
ID: COS-UI-106 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.107 `/app/meet-yourself` — `MeetYourself`
ID: COS-UI-107 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.108 `/app/yourself` — `YourSelf`
ID: COS-UI-108 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.109 `/app/library` — `Library`
ID: COS-UI-109 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.110 `/app/library-games` — `GameLibrary`
ID: COS-UI-110 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.111 `/app/library-games/:gameId` — `GameLibraryPlayer`
ID: COS-UI-111 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.112 `/app/universe` — `SessionUniverse`
ID: COS-UI-112 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.113 `/app/consciousness-map` — `ConsciousnessMapPage`
ID: COS-UI-113 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.114 `/app/human-mirror` — `HumanMirror`
ID: COS-UI-114 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.115 `/app/personal-analytics` — `PersonalAnalytics`
ID: COS-UI-115 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.116 `/app/dreams` — `DreamLogPage`
ID: COS-UI-116 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.117 `/app/wisdom` — `WisdomHubPage`
ID: COS-UI-117 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.118 `/app/library/item/:id` — `ItemDetailPage`
ID: COS-UI-118 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.119 `/app/library/explore` — `ExploreLibrary`
ID: COS-UI-119 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.120 `/app/library/explore/:slug` — `ExploreCategory`
ID: COS-UI-120 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.121 `/app/explore` — `Explore`
ID: COS-UI-121 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.122 `/app/memory` — `MemoryVault`
ID: COS-UI-122 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.123 `/app/life-legacy` — `LifeAndLegacy`
ID: COS-UI-123 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.124 `/app/library/result/:id` — `AssessmentResult`
ID: COS-UI-124 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.125 `/app/library/:slug` — `AssessmentRunner`
ID: COS-UI-125 · Area: Library
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.126 `/app/constellation` — `Constellation`
ID: COS-UI-126 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.127 `/app/constellation/evolution` — `ConstellationEvolution`
ID: COS-UI-127 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.128 `/app/integrations` — `SignalConsentCenterPage`
ID: COS-UI-128 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.129 `/app/sentient` — `SentientDashboard`
ID: COS-UI-129 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.130 `/app/games` — `GamesPage`
ID: COS-UI-130 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.131 `/app/arcade` — `ArcadeHomePage`
ID: COS-UI-131 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.132 `/app/arcade/:gameId` — `ArcadePlayerPage`
ID: COS-UI-132 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.133 `/app/design-system` — `DesignSystemPage`
ID: COS-UI-133 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.134 `/app/games/:gameId` — `GameRoute`
ID: COS-UI-134 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.135 `/app/games-insights` — `GameInsights`
ID: COS-UI-135 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.136 `/app/practices` — `PracticesPage`
ID: COS-UI-136 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.137 `/app/experiments` — `ExperimentsPage`
ID: COS-UI-137 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.138 `/app/session/:sessionId` — `GenerativeSession`
ID: COS-UI-138 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.139 `/app/widgets` — `SessionWidgets`
ID: COS-UI-139 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.140 `/app/frameworks` — `FrameworkLibrary`
ID: COS-UI-140 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.141 `/app/frameworks/:frameworkId` — `FrameworkSession`
ID: COS-UI-141 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.142 `/app/programs` — `ProgramsPage`
ID: COS-UI-142 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.143 `/app/programs/:slug` — `ProgramDetailPage`
ID: COS-UI-143 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.144 `/app/programs-v3` — `ProgramsV3`
ID: COS-UI-144 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.145 `/app/cinematic-journey` — `CinematicJourney`
ID: COS-UI-145 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.146 `/journey` — `JourneyProgressOutside`
ID: COS-UI-146 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.147 `/inner-llms` — `InnerLLMsLanding`
ID: COS-UI-147 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.148 `/enterprise/auth` — `EnterpriseAuth`
ID: COS-UI-148 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.149 `/enterprise/create` — `CreateOrganization`
ID: COS-UI-149 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.150 `/enterprise/contact` — `EnterpriseContact`
ID: COS-UI-150 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.151 `/enterprise/privacy` — `EnterprisePrivacy`
ID: COS-UI-151 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.152 `/enterprise` — `EnterpriseLayout`
ID: COS-UI-152 · Area: Site
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.153 `/app/employees` — `EnterpriseEmployees`
ID: COS-UI-153 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.154 `/app/employees/:userId` — `EmployeeDetail`
ID: COS-UI-154 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.155 `/app/teams` — `EnterpriseTeams`
ID: COS-UI-155 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.156 `/app/managers` — `EnterpriseManagers`
ID: COS-UI-156 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.157 `/app/invite` — `EnterpriseInvite`
ID: COS-UI-157 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.158 `/app/settings` — `EnterpriseSettings`
ID: COS-UI-158 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.159 `/app/reports` — `EnterpriseReports`
ID: COS-UI-159 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.160 `/app/people` — `EnterprisePeople`
ID: COS-UI-160 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.161 `/app/challenges` — `EnterpriseChallenges`
ID: COS-UI-161 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.162 `/app/coaching` — `ManagerCoaching`
ID: COS-UI-162 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.163 `/app/org-mirror` — `EnterpriseOrgMirror`
ID: COS-UI-163 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.164 `/app/board` — `EnterpriseBoard`
ID: COS-UI-164 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.165 `/app/circles` — `EnterprisePeerCircles`
ID: COS-UI-165 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.166 `/app/programs` — `EnterpriseProgramDesigner`
ID: COS-UI-166 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.167 `/app/portal` — `EmployeePortal`
ID: COS-UI-167 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.168 `/admin` — `AdminLayout`
ID: COS-UI-168 · Area: Admin
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.169 `/app/users` — `AdminUsers`
ID: COS-UI-169 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.170 `/app/users/:userId` — `AdminUserDetail`
ID: COS-UI-170 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.171 `/app/sessions` — `AdminSessions`
ID: COS-UI-171 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.172 `/app/health` — `AdminHealth`
ID: COS-UI-172 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.173 `/app/activity` — `AdminActivityFeed`
ID: COS-UI-173 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.174 `/app/copilot` — `AdminCopilot`
ID: COS-UI-174 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.175 `/app/analytics` — `AdminAnalytics`
ID: COS-UI-175 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.176 `/app/enterprise` — `AdminEnterprise`
ID: COS-UI-176 · Area: Enterprise
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.177 `/app/costs` — `AdminCosts`
ID: COS-UI-177 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.178 `/app/waitlist` — `AdminWaitlist`
ID: COS-UI-178 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.179 `/app/training` — `AdminTraining`
ID: COS-UI-179 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.180 `/app/power` — `AdminPowerTools`
ID: COS-UI-180 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.181 `/app/predictive` — `AdminPredictive`
ID: COS-UI-181 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.182 `/app/bi` — `AdminBI`
ID: COS-UI-182 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.183 `/app/support` — `AdminSupport`
ID: COS-UI-183 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.184 `/app/seo` — `AdminSEO`
ID: COS-UI-184 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

### 6.185 `/app/*` — `NotFound`
ID: COS-UI-185 · Area: App
- states: loading, empty, error, populated, offline; no layout shift while data resolves
- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile

---

## 7. QUALITY BARS

### 7.1 Performance
- COS-NFR-001 — The session stage renders a 3D world without dropping below 30fps on a mid laptop.
- COS-NFR-002 — The 3D canvas pauses when the tab is hidden or the sitting is held.
- COS-NFR-003 — The composer shows a scene within 200ms of a request and caps at a 12s timeout.

### 7.2 Safety
- COS-SAF-001 — Crisis signals short-circuit composition and return care copy with resources.
- COS-SAF-002 — No practice is prescribed above its fit gate; a breath step never resolves a writing form.
- COS-SAF-003 — Every instrument exposes an exit; no practice traps the user.

### 7.3 Accessibility
- COS-A11Y-001 — All motion respects prefers-reduced-motion and collapses to static states.
- COS-A11Y-002 — Every control is a button/anchor with an accessible name.
- COS-A11Y-003 — Focus moves to the step heading when a threshold opens.

### 7.4 Analytics
- COS-ANL-001 — Sitting began / step completed / step skipped / sitting sealed are recorded once.
- COS-ANL-002 — No PII leaves the client in analytics payloads.
- COS-ANL-003 — The composer records its failure reasons in the 500 message for diagnosis.

### 7.5 Testing
- The repo currently carries 218 test files under src/test.
- A change ships with a test for the behaviour it changes.
- The composer contract is covered by a probe test with a real user JWT.

### 7.6 Operations
- COS-OPS-001 — Edge function failures are visible in logs with the reason string.
- COS-OPS-002 — Database migrations are additive and re-runnable.
- COS-OPS-003 — Deploys are recorded with the commit that produced them.

---

## 8. TRACEABILITY APPENDIX

Each line below is a stable address for a requirement block or an inventory row.

- COS-TR-0001 — table `adaptive_days` · route `/blog` · function `admin-panel`
- COS-TR-0002 — table `admin_activity_log` · route `/blog/:slug` · function `ai-composer`
- COS-TR-0003 — table `admin_messages` · route `/knowledge` · function `always-open-prompts`
- COS-TR-0004 — table `ai_callback_log` · route `/knowledge/:category` · function `assessment-engine`
- COS-TR-0005 — table `ai_cost_logs` · route `/knowledge/:category/:slug` · function `assign-curriculum-arc`
- COS-TR-0006 — table `ai_usage_log` · route `/loops` · function `complete-task`
- COS-TR-0007 — table `analytics_daily_active` · route `/loops/:slug` · function `compose-session-v3`
- COS-TR-0008 — table `analytics_events` · route `/app/cinematic-journey` · function `correlate-session-outcome`
- COS-TR-0009 — table `analytics_onboarding_funnel` · route `/app/orb` · function `detect`
- COS-TR-0010 — table `analytics_retention_weekly` · route `/app/ops` · function `enterprise-insights`
- COS-TR-0011 — table `anomalies` · route `/hope-preview` · function `enterprise-people-intelligence`
- COS-TR-0012 — table `app_context_events` · route `/launch` · function `extract-commitment`
- COS-TR-0013 — table `app_relationship_depth` · route `/experience/intro` · function `generate-personal-program`
- COS-TR-0014 — table `arc_chapters` · route `/app-intro` · function `generate-personal-rhythm`
- COS-TR-0015 — table `arc_echoes` · route `/experience` · function `get-user-context`
- COS-TR-0016 — table `arc_history` · route `/experience/paths` · function `graduation-deep-analysis`
- COS-TR-0017 — table `arc_pair_invites` · route `/experience/paths/:slug` · function `guide-chat`
- COS-TR-0018 — table `arc_progress` · route `/experience/paths/:slug/level/:level/session` · function `ingest-signal`
- COS-TR-0019 — table `arc_templates` · route `/experience/paths/:slug/level/:level/orb` · function `integrations`
- COS-TR-0020 — table `arrival_states` · route `/experience/programs` · function `intelligence-interpret`
- COS-TR-0021 — table `assessment_definitions` · route `/experience/games` · function `knowledge-retrieval`
- COS-TR-0022 — table `awakening_progress` · route `/experience/practices` · function `live-detect`
- COS-TR-0023 — table `band_practice_anchors` · route `/experience/practices/:slug/session` · function `manager-coaching`
- COS-TR-0024 — table `behavioural_loops` · route `/experience/mantra/session` · function `memory-engine`
- COS-TR-0025 — table `bio_signals` · route `/experience/observation` · function `memory-extract`
- COS-TR-0026 — table `broadcasts` · route `/experience/observation/session` · function `notification-engine`
- COS-TR-0027 — table `capacity_history` · route `/experience/self-inquiry` · function `outbox-worker`
- COS-TR-0028 — table `challenge_participants` · route `/experience/self-inquiry/session` · function `pattern-window-detector`
- COS-TR-0029 — table `chat_messages` · route `/experience/neti-neti` · function `payments`
- COS-TR-0030 — table `chat_sessions` · route `/experience/neti-neti/session` · function `practice-engine`
- COS-TR-0031 — table `churn_predictions` · route `/experience/pranayama` · function `predictive-insights`
- COS-TR-0032 — table `collective_meditation_participants` · route `/experience/pranayama/session` · function `recalibrate-constellation`
- COS-TR-0033 — table `collective_meditations` · route `/experience/wisdom` · function `recalibration-intelligence`
- COS-TR-0034 — table `community_observations` · route `/experience/shakti-sadhana` · function `signal-ingestion`
- COS-TR-0035 — table `community_reactions` · route `/experience/lineage` · function `specialized-practices`
- COS-TR-0036 — table `companion_absences` · route `/experience/glossary` · function `suggest-next-program`
- COS-TR-0037 — table `companion_mood` · route `/experience/prerequisites` · function `system-utils`
- COS-TR-0038 — table `companion_presence` · route `/experience/loops-atlas` · function `team-chat`
- COS-TR-0039 — table `companion_threads` · route `/experience/bridges` · function `thread-observation`
- COS-TR-0040 — table `consciousness_fingerprint` · route `/experience/programs/:slug` · function `three-lens-analyzer`
- COS-TR-0041 — table `consciousness_signals` · route `/experience/programs/:slug/day/:day` · function `tone-watcher`
- COS-TR-0042 — table `consciousness_weather` · route `/experience/programs/:slug/day/:day/session` · function `tts-speak`
- COS-TR-0043 — table `consent_events` · route `/experience/handbooks/:slug` · function `user-profile`
- COS-TR-0044 — table `content_ingredients` · route `/showroom` · function `verify-breakthrough`
- COS-TR-0045 — table `content_relationships` · route `/showroom/programs/:slug` · function `voice-audio`
- COS-TR-0046 — table `content_tags` · route `/showroom/programs/:slug/day/:day` · function `wearable`
- COS-TR-0047 — table `content_versions` · route `/showroom/programs/:slug/day/:day/session` · function `widget-telemetry`
- COS-TR-0048 — table `credit_transactions` · route `/showroom/handbooks/:slug` · function `admin-messages`
- COS-TR-0049 — table `crisis_events` · route `/temple` · function `admin-panel`
- COS-TR-0050 — table `cross_pollination_log` · route `/bience` · function `ai-composer`
- COS-TR-0051 — table `curiosity_cooldowns` · route `/dictionary` · function `always-open-prompts`
- COS-TR-0052 — table `curiosity_queue` · route `/handbook` · function `assessment-engine`
- COS-TR-0053 — table `curriculum_lessons` · route `/auth` · function `assign-curriculum-arc`
- COS-TR-0054 — table `curriculum_modules` · route `/app` · function `complete-task`
- COS-TR-0055 — table `daily_dimension_summary` · route `/app/temple` · function `compose-session-v3`
- COS-TR-0056 — table `daily_engine_plans` · route `/app/practice` · function `correlate-session-outcome`
- COS-TR-0057 — table `daily_game` · route `/app/practice/orb` · function `detect`
- COS-TR-0058 — table `daily_journeys` · route `/app/cinematic-session` · function `enterprise-insights`
- COS-TR-0059 — table `daily_memory_synthesis` · route `/app/observer` · function `enterprise-people-intelligence`
- COS-TR-0060 — table `daily_rituals` · route `/app/arcs` · function `extract-commitment`
- COS-TR-0061 — table `daily_sankalpa` · route `/app/arcs/:arcId` · function `generate-personal-program`
- COS-TR-0062 — table `daily_session_logs` · route `/app/self-model` · function `generate-personal-rhythm`
- COS-TR-0063 — table `daily_sessions` · route `/app/plan` · function `get-user-context`
- COS-TR-0064 — table `daily_tasks` · route `/app/review` · function `graduation-deep-analysis`
- COS-TR-0065 — table `daily_themes` · route `/app/guide` · function `guide-chat`
- COS-TR-0066 — table `daily_user_context` · route `/app/guide/voice` · function `ingest-signal`
- COS-TR-0067 — table `data_export_requests` · route `/app/team-chat` · function `integrations`
- COS-TR-0068 — table `day_chains` · route `/app/support` · function `intelligence-interpret`
- COS-TR-0069 — table `day_feedback` · route `/app/journal` · function `knowledge-retrieval`
- COS-TR-0070 — table `deep_mirror_runs` · route `/app/ask` · function `live-detect`
- COS-TR-0071 — table `device_signals` · route `/app/letter` · function `manager-coaching`
- COS-TR-0072 — table `dimension_map_scores` · route `/app/capture` · function `memory-engine`
- COS-TR-0073 — table `dimension_scores` · route `/app/diary` · function `memory-extract`
- COS-TR-0074 — table `director_brain_edges` · route `/app/entries` · function `notification-engine`
- COS-TR-0075 — table `director_brain_feedback` · route `/app/calendar` · function `outbox-worker`
- COS-TR-0076 — table `director_brain_films` · route `/app/discoveries` · function `pattern-window-detector`
- COS-TR-0077 — table `director_brain_grammar_rules` · route `/app/graph` · function `payments`
- COS-TR-0078 — table `director_brain_nodes` · route `/app/timeline` · function `practice-engine`
- COS-TR-0079 — table `director_brain_scenes` · route `/app/explore-life` · function `predictive-insights`
- COS-TR-0080 — table `director_brain_shots` · route `/app/entry/:entryId` · function `recalibrate-constellation`
- COS-TR-0081 — table `director_brain_simulations` · route `/app/all-entries` · function `recalibration-intelligence`
- COS-TR-0082 — table `domains` · route `/app/explore` · function `signal-ingestion`
- COS-TR-0083 — table `dream_entries` · route `/app/explore/:methodId` · function `specialized-practices`
- COS-TR-0084 — table `drill_attempts` · route `/app/observation` · function `suggest-next-program`
- COS-TR-0085 — table `engagement_events` · route `/app/self-inquiry` · function `system-utils`
- COS-TR-0086 — table `engine_decisions` · route `/app/emotions` · function `team-chat`
- COS-TR-0087 — table `engine_logs` · route `/app/thoughts` · function `thread-observation`
- COS-TR-0088 — table `engine_signals` · route `/app/memories` · function `three-lens-analyzer`
- COS-TR-0089 — table `enrolled_programs` · route `/app/insights` · function `tone-watcher`
- COS-TR-0090 — table `enterprise_notifications` · route `/app/analytics` · function `tts-speak`
- COS-TR-0091 — table `environment_scans` · route `/app/gates` · function `user-profile`
- COS-TR-0092 — table `evening_reflections` · route `/app/settings` · function `verify-breakthrough`
- COS-TR-0093 — table `evidence_records` · route `/app/credits` · function `voice-audio`
- COS-TR-0094 — table `feature_flags` · route `/app/council` · function `wearable`
- COS-TR-0095 — table `first_eleven_progress` · route `/app/dharma-oracle` · function `widget-telemetry`
- COS-TR-0096 — table `foundation_progress` · route `/app/kosha-scanner` · function `admin-messages`
- COS-TR-0097 — table `fractal_patterns` · route `/app/masters` · function `admin-panel`
- COS-TR-0098 — table `fused_signals` · route `/app/before` · function `ai-composer`
- COS-TR-0099 — table `future_self_whispers` · route `/app/pre-journey` · function `always-open-prompts`
- COS-TR-0100 — table `game_sessions` · route `/app/first-eleven` · function `assessment-engine`
- COS-TR-0101 — table `games` · route `/app/awakening` · function `assign-curriculum-arc`
- COS-TR-0102 — table `geo_anchors` · route `/app/mirror` · function `complete-task`
- COS-TR-0103 — table `geo_practice_anchors` · route `/app/spiral` · function `compose-session-v3`
- COS-TR-0104 — table `graduation_reports` · route `/app/journeys` · function `correlate-session-outcome`
- COS-TR-0105 — table `graph_edges` · route `/app/foundation` · function `detect`
- COS-TR-0106 — table `graph_nodes` · route `/app/meet-yourself` · function `enterprise-insights`
- COS-TR-0107 — table `growth_trajectories` · route `/app/yourself` · function `enterprise-people-intelligence`
- COS-TR-0108 — table `guide_commitments` · route `/app/library` · function `extract-commitment`
- COS-TR-0109 — table `guide_home_snapshots` · route `/app/library-games` · function `generate-personal-program`
- COS-TR-0110 — table `guide_inquiries` · route `/app/library-games/:gameId` · function `generate-personal-rhythm`
- COS-TR-0111 — table `guide_inquiry_messages` · route `/app/universe` · function `get-user-context`
- COS-TR-0112 — table `guide_messages` · route `/app/consciousness-map` · function `graduation-deep-analysis`
- COS-TR-0113 — table `guide_turns` · route `/app/human-mirror` · function `guide-chat`
- COS-TR-0114 — table `guru_memory` · route `/app/personal-analytics` · function `ingest-signal`
- COS-TR-0115 — table `guru_program_enrollments` · route `/app/dreams` · function `integrations`
- COS-TR-0116 — table `guru_rotations` · route `/app/wisdom` · function `intelligence-interpret`
- COS-TR-0117 — table `guru_shishya_relationships` · route `/app/library/item/:id` · function `knowledge-retrieval`
- COS-TR-0118 — table `higher_self_letters` · route `/app/library/explore` · function `live-detect`
- COS-TR-0119 — table `human_map_dimensions` · route `/app/library/explore/:slug` · function `manager-coaching`
- COS-TR-0120 — table `human_model_snapshots` · route `/app/explore` · function `memory-engine`
- COS-TR-0121 — table `human_state_latest` · route `/app/memory` · function `memory-extract`
- COS-TR-0122 — table `human_states` · route `/app/life-legacy` · function `notification-engine`
- COS-TR-0123 — table `impersonation_logs` · route `/app/library/result/:id` · function `outbox-worker`
- COS-TR-0124 — table `inside_jokes` · route `/app/library/:slug` · function `pattern-window-detector`
- COS-TR-0125 — table `insight_confirmations` · route `/app/constellation` · function `payments`
- COS-TR-0126 — table `intelligence_scores` · route `/app/constellation/evolution` · function `practice-engine`
- COS-TR-0127 — table `journal_analyses` · route `/app/integrations` · function `predictive-insights`
- COS-TR-0128 — table `journal_connections` · route `/app/sentient` · function `recalibrate-constellation`
- COS-TR-0129 — table `journal_drafts` · route `/app/games` · function `recalibration-intelligence`
- COS-TR-0130 — table `journal_emotional_signals` · route `/app/arcade` · function `signal-ingestion`
- COS-TR-0131 — table `journal_entries` · route `/app/arcade/:gameId` · function `specialized-practices`
- COS-TR-0132 — table `journal_entry_themes` · route `/app/design-system` · function `suggest-next-program`
- COS-TR-0133 — table `journal_exploration_messages` · route `/app/games/:gameId` · function `system-utils`
- COS-TR-0134 — table `journal_explorations` · route `/app/games-insights` · function `team-chat`
- COS-TR-0135 — table `journal_insights` · route `/app/practices` · function `thread-observation`
- COS-TR-0136 — table `journal_observations` · route `/app/experiments` · function `three-lens-analyzer`
- COS-TR-0137 — table `journal_segments` · route `/app/session/:sessionId` · function `tone-watcher`
- COS-TR-0138 — table `journal_themes` · route `/app/widgets` · function `tts-speak`
- COS-TR-0139 — table `journal_thoughts` · route `/app/frameworks` · function `user-profile`
- COS-TR-0140 — table `journal_threads` · route `/app/frameworks/:frameworkId` · function `verify-breakthrough`
- COS-TR-0141 — table `journal_user_feedback` · route `/app/programs` · function `voice-audio`
- COS-TR-0142 — table `journey_assessments` · route `/app/programs/:slug` · function `wearable`
- COS-TR-0143 — table `journey_group_members` · route `/app/programs-v3` · function `widget-telemetry`
- COS-TR-0144 — table `journey_groups` · route `/app/cinematic-journey` · function `admin-messages`
- COS-TR-0145 — table `journey_harvest` · route `/journey` · function `admin-panel`
- COS-TR-0146 — table `karma_actions` · route `/inner-llms` · function `ai-composer`
- COS-TR-0147 — table `karma_events` · route `/enterprise/auth` · function `always-open-prompts`
- COS-TR-0148 — table `karma_verification_log` · route `/enterprise/create` · function `assessment-engine`
- COS-TR-0149 — table `knowledge_claims` · route `/enterprise/contact` · function `assign-curriculum-arc`
- COS-TR-0150 — table `knowledge_domains` · route `/enterprise/privacy` · function `complete-task`
- COS-TR-0151 — table `knowledge_edges` · route `/enterprise` · function `compose-session-v3`
- COS-TR-0152 — table `knowledge_nodes` · route `/app/employees` · function `correlate-session-outcome`
- COS-TR-0153 — table `knowledge_sources` · route `/app/employees/:userId` · function `detect`
- COS-TR-0154 — table `legacy_guardians` · route `/app/teams` · function `enterprise-insights`
- COS-TR-0155 — table `legacy_vault` · route `/app/managers` · function `enterprise-people-intelligence`
- COS-TR-0156 — table `lesson_task_progress` · route `/app/invite` · function `extract-commitment`
- COS-TR-0157 — table `library_categories` · route `/app/settings` · function `generate-personal-program`
- COS-TR-0158 — table `library_items` · route `/app/reports` · function `generate-personal-rhythm`
- COS-TR-0159 — table `library_subcategories` · route `/app/people` · function `get-user-context`
- COS-TR-0160 — table `life_consent` · route `/app/challenges` · function `graduation-deep-analysis`
- COS-TR-0161 — table `life_discoveries` · route `/app/coaching` · function `guide-chat`
- COS-TR-0162 — table `life_domain_scores` · route `/app/org-mirror` · function `ingest-signal`
- COS-TR-0163 — table `life_domains` · route `/app/board` · function `integrations`
