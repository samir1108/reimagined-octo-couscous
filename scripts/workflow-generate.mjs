/**
 * Generates the ConsciousOS chat workflow:
 *   docs/WORKFLOW-CHATS-CONSCIOUSOS.md
 *   docs/workflow-chats-consciousos.json
 *
 * 13 phases × 20 chats = 260 ready-to-run chats. Each entry is a self-contained
 * prompt for one Agent Manager session, with scope, inputs, deliverables,
 * acceptance and dependencies.
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();

const PHASES = [
  {
    key: "FND",
    name: "Foundation & repo hygiene",
    prd: "§0–§2, §7",
    scope: "repo root, scripts/, src/test/, docs/",
    phases: [
      ["AGENTS.md refresh", "Write the project conventions file: app goal, scripts, test command, deploy path.", "docs/AGENTS.md"],
      ["Env & secrets audit", "List every env var the client and edge functions read; fail builds on missing required keys.", "docs/env-inventory.md"],
      ["Build pipeline guardrails", "Guard the 5-minute build: cache, chunk budget, fail on regression.", "vite.config.ts"],
      ["Test harness baseline", "Make `vitest run` deterministic; measure suite time; quarantine flaky tests.", "src/test/setup.ts"],
      ["Design tokens audit", "Audit CSS variables, spacing and colour scales; document the token contract.", "src/index.css"],
      ["Route map integrity", "Generate a route table from App.tsx and fail on dead or duplicate paths.", "scripts/route-map.mjs"],
      ["Error boundaries & telemetry", "One boundary per route area; errors carry route + stage.", "src/components/ErrorBoundary.tsx"],
      ["Feature flags registry", "Single typed registry for flags with defaults and owners.", "src/lib/session-shell/featureFlags.ts"],
      ["Service worker & offline", "Make the PWA shell predictable; stale cache busting on deploy.", "public/sw.js"],
      ["Bundle budget", "Set per-chunk budgets for three, vendor and app bundles.", "scripts/bundle-budget.mjs"],
      ["Accessibility baseline", "Audit landmarks, headings and contrast on the top 20 routes.", "docs/a11y-baseline.md"],
      ["Motion system", "Document motion durations and reduced-motion policy for every animated component.", "docs/motion.md"],
      ["i18n scaffold", "Extract strings from the session shell and composer into one dictionary.", "src/lib/i18n/"],
      ["Analytics client v2", "Typed event schema for the whole funnel.", "src/lib/analytics/"],
      ["Dev tooling index", "One page listing every script in scripts/ with purpose and usage.", "docs/SCRIPTS.md"],
      ["Commit & PR conventions", "Commit message grammar and PR template with test evidence.", ".github/"],
      ["Dependency upgrade pass", "Bring three/fiber/drei and supabase-js to supported versions.", "package.json"],
      ["Dead code pruning", "Remove unused legacy components flagged by the type checker.", "src/components/"],
      ["Docs index", "Index every doc with owner and freshness date.", "docs/README.md"],
      ["Release checklist automation", "One script that runs lint, tests, build and prints the deploy checklist.", "scripts/release-check.mjs"],
    ],
  },
  {
    key: "DB",
    name: "Data model & migrations",
    prd: "§3, §7.6",
    scope: "supabase/migrations/",
    phases: [
      ["Profile table hardening", "Re-verify every column read by user-context exists and has safe defaults.", "supabase/migrations/"],
      ["Sessions ledger normalisation", "One canonical sessions schema with lifecycle timestamps.", "supabase/migrations/"],
      ["Step telemetry schema", "Per-step records: kind, widget, seconds, outcome, skip reason.", "supabase/migrations/"],
      ["Memory graph audit", "Verify memory tables, embeddings and match_user_memories RPC.", "supabase/migrations/"],
      ["RLS policy matrix", "Prove every user table is owner-scoped with tests.", "supabase/migrations/"],
      ["Migration idempotency", "Every migration re-runnable with IF NOT EXISTS guards.", "supabase/migrations/"],
      ["Hot-path indexes", "Indexes for composer reads: profile, loops, recent sessions.", "supabase/migrations/"],
      ["Retention & deletion", "Define and implement delete/archive policy per table.", "supabase/migrations/"],
      ["Outbox scheduler tables", "Apply and verify the pending outbox migration.", "supabase/migrations/"],
      ["State snapshots", "Apply and verify the pending state snapshot migration.", "supabase/migrations/"],
      ["Rate limit counters", "Apply and verify rate-limit counter migration.", "supabase/migrations/"],
      ["Mirror states", "Apply and verify mirror state migration.", "supabase/migrations/"],
      ["Behavioural loops & karma", "Apply and verify the loops migration and wire readers.", "supabase/migrations/"],
      ["Corrections & consent", "Apply and verify the consent migration.", "supabase/migrations/"],
      ["Experience sessions", "Apply and verify the experience session table.", "supabase/migrations/"],
      ["Widget telemetry rollups", "Hourly rollup view for widget completions.", "supabase/migrations/"],
      ["Chakra & loop dimensions", "Normalise dimension tables and seed values.", "supabase/migrations/"],
      ["Programs & curriculum", "Program, day, task tables with progress constraints.", "supabase/migrations/"],
      ["Enterprise tenant isolation", "Tenant column, policy and cross-tenant deny tests.", "supabase/migrations/"],
      ["Analytics materialised views", "MVs for retention, completion and cost dashboards.", "supabase/migrations/"],
    ],
  },
  {
    key: "CMP",
    name: "Session composer & brain",
    prd: "§5.4",
    scope: "supabase/functions/compose-session-v3/, src/lib/session-shell/, src/lib/composer/",
    phases: [
      ["Composer contract tests", "Pin the response shape and fail loudly on drift.", "supabase/functions/compose-session-v3/"],
      ["Schema-drift guardrails", "Fail compose with a named missing-column error message.", "supabase/functions/_shared/user-context.ts"],
      ["Skeleton lock contract", "Engine skeleton wins over model output; test step count restoration.", "compose-session-v3/index.ts"],
      ["Council selection quality", "Council voices must be grounded in signals, not random.", "src/lib/composer/"],
      ["Need engine & prescription", "Wire need → dose → protocol into the composer prompt.", "src/lib/needEngine/"],
      ["Novelty filter tuning", "Threshold and window; measure repeat rate in production.", "compose-session-v3/index.ts"],
      ["Retry & backoff policy", "One corrective retry, then surface the reason.", "compose-session-v3/index.ts"],
      ["Prompt budget accounting", "Token ceilings per block and truncation rules.", "src/lib/composer/"],
      ["Composer telemetry dashboard", "Latency, failure reason and cost per compose.", "Admin dashboard"],
      ["Step kind coverage", "Every kind in ALLOWED_KINDS resolves a widget in all paths.", "src/lib/session-shell/stepWidgets.ts"],
      ["Fit gate regression", "Kinds never resolve a mismatched engine.", "src/test/widgetFit.test.ts"],
      ["Widget spec v1 validation", "Reject invalid specs before render.", "src/lib/session-shell/widgets/spec.ts"],
      ["No-AI fallback path", "Deterministic plan when the model is down.", "compose-session-v3/index.ts"],
      ["Multi-language compose", "Language directive reaches every text field.", "supabase/functions/_shared/language.ts"],
      ["Time budget scaling", "Minute budget drives step count and durations.", "compose-session-v3/index.ts"],
      ["Intent parsing & crisis gate", "Crisis intent short-circuits before any model call.", "compose-session-v3/index.ts"],
      ["Memory callback quality", "Intro references the last sitting without quoting it.", "compose-session-v3/index.ts"],
      ["Theme honouring", "Today's living theme constrains the composed arc.", "compose-session-v3/index.ts"],
      ["Golden eval harness", "12 golden prompts with assertions, run in CI.", "scripts/eval-composer.mjs"],
      ["Cost & latency budget", "Enforce and report per-compose cost ceilings.", "supabase/functions/_shared/ai-billing.ts"],
    ],
  },
  {
    key: "WGT",
    name: "Widgets & practice engines",
    prd: "§5.1–§5.3",
    scope: "src/components/session-shell/widgets/, src/lib/session-shell/widgets/",
    phases: [
      ["Catalog integrity", "Every catalog row resolves; no orphan widget ids.", "src/lib/session-shell/widgets/catalog.ts"],
      ["Breath engine polish", "3D breathing orb inside the stage, phase text on the voice.", "src/components/session-shell/widgets/BreathingOrb.tsx"],
      ["Japa counter polish", "Mala counter with haptics and progress ring.", "src/components/session-shell/widgets/JapCounter.tsx"],
      ["Writing surface polish", "Distraction-free writing with seal dock inside the instrument.", "src/components/session-shell/widgets/WritingWidget.tsx"],
      ["Observation engine polish", "Tap-to-log attention counter styled for the stage.", "src/components/session-shell/widgets/ObservationScreen.tsx"],
      ["Body map engine polish", "Interactive body map, region hover and selection.", "src/components/session-shell/widgets/BodyMapWidget.tsx"],
      ["Timer & seal polish", "Hold-to-seal timer with calm countdown.", "src/components/session-shell/widgets/TimerWidget.tsx"],
      ["Selection & reflection polish", "Option cards and reflection input inside the instrument.", "src/components/session-shell/widgets/SelectionCards.tsx"],
      ["Audio & ambient polish", "Tone player with volume fades and a stop affordance.", "src/components/session-shell/widgets/AmbientToneWidget.tsx"],
      ["Visualization polish", "Guided visualisation script with timed beats.", "src/components/session-shell/widgets/VisualizationCanvas.tsx"],
      ["Movement & walk polish", "Step counter and pace cues for walking engines.", "src/components/session-shell/widgets-rich/WalkWidget.tsx"],
      ["Emotion & gratitude polish", "Emotion wheel, gratitude entries with edit.", "src/components/session-shell/widgets/EmotionWheel.tsx"],
      ["Inquiry polish", "Self-inquiry chain with neti-neti flow.", "src/components/session-shell/widgets/InquiryScreen.tsx"],
      ["GenericStepWidget parity", "Every spec block renders identically to catalog engines.", "src/components/session-shell/widgets/GenericStepWidget.tsx"],
      ["Stage mode chrome parity", "No widget re-introduces a card or duplicate title in stage mode.", "src/components/session-shell/widgets/StepWidget.tsx"],
      ["Completion & telemetry", "Completion callbacks carry duration, quality and summary.", "src/lib/session-shell/widgets/telemetry.ts"],
      ["Widget accessibility", "Roles, labels and keyboard for every engine.", "src/components/session-shell/widgets/"],
      ["Widget reduced motion", "Every animated engine collapses under reduced motion.", "src/components/session-shell/widgets/"],
      ["Widget copy audit", "No scores, no streaks, imperative titles.", "src/lib/session-shell/widgets/copy.ts"],
      ["Widget QA matrix", "One test per engine: mount, complete, skip, unmount.", "src/test/"],
    ],
  },
  {
    key: "STG",
    name: "Cinematic 3D stage",
    prd: "§6, §7.1–§7.3",
    scope: "src/components/session-shell/v3/, src/components/ambient/three/",
    phases: [
      ["World mapping coverage", "Every kind and family resolves a registered world.", "src/components/session-shell/v3/stageWorlds.ts"],
      ["World crossfade", "Scene changes crossfade between thresholds.", "src/components/session-shell/v3/StageWorld.tsx"],
      ["SceneVoice pacing", "Beat timing scales with step duration; tap to advance.", "src/components/session-shell/v3/SceneVoice.tsx"],
      ["GlassInstrument polish", "Tilt, bevel and legibility in all themes.", "src/components/session-shell/v3/GlassInstrument.tsx"],
      ["Film strip & dock", "Label-free dots with accessible names; idle fade.", "src/components/session-shell/v3/FilmStrip.tsx"],
      ["Crossing beat polish", "A short breath between thresholds; skip on tap.", "src/components/session-shell/v3/CrossingBeat.tsx"],
      ["Closing scene credits", "Credits list every crossed threshold.", "src/components/session-shell/v3/ClosingScene.tsx"],
      ["Overture polish", "Title card, path film-strip, one Begin.", "src/components/session-shell/v3/OvertureScene.tsx"],
      ["Chapter card", "Full-cover threshold card with letterbox.", "src/components/session-shell/CinematicStage.tsx"],
      ["Hold-to-begin gesture", "Seal control with progress ring and keyboard path.", "src/components/session-shell/v3/HoldToSeal.tsx"],
      ["Stage audio cues", "Optional soft cue on threshold open and seal.", "src/lib/session-shell/ambientSession.ts"],
      ["Mobile stage layout", "Safe areas, thumb reach and no scroll traps at 360px.", "src/components/session-shell/v3/StepStageV3.tsx"],
      ["Stage performance budget", "Frame budget for the 3D world; pause when hidden.", "StageWorld.tsx"],
      ["Stage 3D fallbacks", "Gradient fallback on GPU error or reduced motion.", "StageWorld.tsx"],
      ["Stage reduced motion", "Static still states for every scene.", "src/components/session-shell/"],
      ["Stage keyboard navigation", "HUD, instrument and dock reachable by keyboard.", "StepStageV3.tsx"],
      ["Stage focus order", "Heading focus on threshold open; no focus traps.", "StepStageV3.tsx"],
      ["Stage error states", "Compose timeout and failure screens with retry.", "ComposeScene.tsx"],
      ["Stage resume", "Reload mid-sitting restores the same world and step.", "src/lib/session-shell/sessionContinuity.ts"],
      ["Visual regression harness", "Screenshot the stage at three breakpoints in CI.", "scripts/visual-regression.mjs"],
    ],
  },
  {
    key: "JRN",
    name: "Journal & life domain",
    prd: "§6 (journal routes)",
    scope: "src/pages/journal/, src/lib/journal/, src/lib/life/",
    phases: [
      ["Journal capture", "Quick capture with offline queue.", "src/pages/journal/"],
      ["Diary timeline", "Diary list with day grouping and filters.", "src/pages/journal/"],
      ["Inner explorer", "Method-based exploration across observations.", "src/pages/journal/"],
      ["Emotion landscape", "Emotion trends over time.", "src/pages/journal/"],
      ["Thought patterns", "Recurring thought detection and display.", "src/pages/journal/"],
      ["Memories", "Memory graph browsing from a journal entry.", "src/pages/journal/"],
      ["Insights", "Insight cards derived from entries.", "src/pages/journal/"],
      ["Letter to future self", "Write and schedule a whisper.", "src/lib/whisperChain.ts"],
      ["Life ask", "Ask questions over your own journal.", "src/pages/journal/"],
      ["Calendar", "Practice calendar with completion density.", "src/pages/journal/"],
      ["Graph view", "Life map of people, themes and entries.", "src/pages/journal/"],
      ["Entry detail", "Read, edit, tag and link an entry.", "src/pages/journal/"],
      ["Journal search", "Full-text + semantic search.", "src/lib/journal/"],
      ["Journal analytics", "Time-in-practice, mood and themes.", "src/pages/"],
      ["Journal exports", "JSON/Markdown export of all entries.", "src/lib/journal/"],
      ["Journal privacy", "Lock screen and per-entry visibility.", "src/lib/privacy/"],
      ["Journal search keyboard UX", "Command palette navigation.", "src/pages/journal/"],
      ["Journal empty states", "First-run journal guidance.", "src/pages/journal/"],
      ["Journal performance", "Virtualised lists for long diaries.", "src/pages/journal/"],
      ["Journal tests", "One test per journal screen path.", "src/test/"],
    ],
  },
  {
    key: "KNW",
    name: "Knowledge, library & content",
    prd: "§6 (knowledge routes)",
    scope: "src/pages/Knowledge*, src/lib/knowledge*/, src/lib/content*/, docs/content-library/",
    phases: [
      ["Knowledge home", "Category grid with search.", "src/pages/Knowledge.tsx"],
      ["Knowledge category", "Category page with essay list.", "src/pages/KnowledgeCategory.tsx"],
      ["Knowledge essay", "Reading view with related links.", "src/pages/KnowledgeEssay.tsx"],
      ["Knowledge graph explorer", "Interactive graph of concepts.", "src/pages/KnowledgeGraphExplorer.tsx"],
      ["Knowledge search", "RAG-backed search answers with citations.", "supabase/functions/knowledge-retrieval/"],
      ["Loops atlas", "Loop definitions with practice links.", "src/pages/Loops.tsx"],
      ["Loop detail", "Loop page with map and practices.", "src/pages/LoopDetail.tsx"],
      ["Library catalog", "Unified library with filters.", "src/pages/Library.tsx"],
      ["Library item detail", "Item page with actions.", "src/pages/ItemDetailPage.tsx"],
      ["Content review tools", "Review queue for unpublished content.", "src/pages/ContentReviewPage.tsx"],
      ["Blog", "Blog index and post reader.", "src/pages/Blog.tsx"],
      ["Glossary", "Terms with inline tooltips.", "src/pages/"],
      ["Masters", "Master profiles and attributions.", "src/pages/Masters"],
      ["Frameworks library", "Framework catalog and detail.", "src/pages/FrameworkLibrary.tsx"],
      ["Wisdom hub", "Daily wisdom with lineage tags.", "src/pages/"],
      ["Content SEO metadata", "Per-page titles and structured data.", "scripts/seo/"],
      ["Content a11y", "Reading typography and keyboard nav.", "src/pages/"],
      ["Content i18n", "Translate the knowledge core.", "src/lib/i18n/"],
      ["Content tests", "Search + citation tests.", "src/test/"],
      ["Content performance", "Lazy-load heavy knowledge views.", "src/pages/"],
    ],
  },
  {
    key: "PRG",
    name: "Programs, paths & journeys",
    prd: "§6 (experience routes)",
    scope: "src/pages/experience/, src/pages/programs/, src/lib/programs/",
    phases: [
      ["Programs catalog", "List programs with duration and level.", "src/pages/experience/"],
      ["Program day view", "Day page with tasks and progress.", "src/pages/experience/"],
      ["Day session", "Run a program day as a composed sitting.", "src/pages/experience/"],
      ["Foundation path", "118-day foundation path shell.", "src/pages/FoundationPath.tsx"],
      ["Foundation course", "Course lesson player.", "src/pages/FoundationCourse.tsx"],
      ["Journey picker", "Choose a journey from the map.", "src/pages/JourneyPickerPage.tsx"],
      ["Journey progress", "Progress rings and milestones.", "src/lib/programs/"],
      ["Arcs", "Arc list and arc run page.", "src/pages/ArcsPage.tsx"],
      ["Arc run", "Step through an arc with state.", "src/pages/ArcRunPage.tsx"],
      ["Practice path", "Guided practice path detail.", "src/pages/experience/"],
      ["Path level session", "Run a level's session.", "src/pages/experience/"],
      ["Showroom", "Showroom catalog and program pages.", "src/pages/showroom/"],
      ["Programs personalization", "Generate a personal program from state.", "supabase/functions/generate-personal-program/"],
      ["Rhythm generation", "Personal daily rhythm plan.", "supabase/functions/generate-personal-rhythm/"],
      ["Program progress persistence", "Persist day completion and streak-free progress.", "src/lib/programs/"],
      ["Program scheduling", "Suggest next day and time.", "src/lib/programs/"],
      ["Program types & validation", "Types for program, day, task.", "src/lib/programs/"],
      ["Program tests", "Program flow tests.", "src/test/"],
      ["Program SEO pages", "Static program pages.", "scripts/seo/"],
      ["Program analytics", "Completion by program.", "src/lib/analytics/"],
    ],
  },
  {
    key: "GDE",
    name: "Guide, chat & voice",
    prd: "§4 (guide-chat, team-chat), §6",
    scope: "supabase/functions/guide-chat/, src/pages/Guide.tsx, src/components/session-shell/SessionGuideChat.tsx",
    phases: [
      ["Guide chat contract", "Typed request/response for guide-chat.", "supabase/functions/guide-chat/"],
      ["Guide context assembly", "Memory graph + profile into prompt.", "guide-chat/index.ts"],
      ["Guide safety", "Crisis detection in chat.", "guide-chat/index.ts"],
      ["Guide voice", "Speech input and TTS playback.", "supabase/functions/tts-speak/"],
      ["Guide memory write-back", "Extract durable memories from chat.", "supabase/functions/memory-extract/"],
      ["Guide streaming", "Stream tokens to the client.", "guide-chat/index.ts"],
      ["Guide rate limits", "Per-user limits and cooldowns.", "supabase/functions/_shared/rate-limit.ts"],
      ["Guide tests", "Chat path tests with fixtures.", "src/test/"],
      ["Guide UI", "Chat screen with thread list.", "src/pages/Guide.tsx"],
      ["Guide voice UI", "Voice-first guide screen.", "src/pages/AppGuide.tsx"],
      ["Team chat", "Support channel with history.", "src/pages/TeamChat.tsx"],
      ["Guide analytics", "Conversation metrics.", "src/lib/analytics/"],
      ["Guide language", "Respond in user's language.", "supabase/functions/_shared/language.ts"],
      ["Guide persona", "Guide voice per archetype.", "src/lib/guide/"],
      ["Guide onboarding", "First-run guide intro.", "src/pages/"],
      ["Guide error states", "Offline and failure states.", "src/pages/Guide.tsx"],
      ["Guide exports", "Export conversation.", "src/pages/Guide.tsx"],
      ["Guide a11y", "Screen-reader chat transcript.", "src/pages/Guide.tsx"],
      ["Guide tests (UI)", "Chat UI tests.", "src/test/"],
      ["Guide performance", "Lazy-load chat module.", "src/pages/Guide.tsx"],
    ],
  },
  {
    key: "MRR",
    name: "Mirror, analytics & insights",
    prd: "§6 (mirror routes), §7.4",
    scope: "src/pages/TheMirrorPage.tsx, src/lib/mirror/, src/lib/analytics/, src/lib/intelligence/",
    phases: [
      ["Mirror page", "Mirror reading from profile signals.", "src/pages/TheMirrorPage.tsx"],
      ["Mirror engines", "Mirror computation and caching.", "src/lib/mirror/"],
      ["Mirror calibration", "Calibrate mirror with feedback.", "src/lib/mirror/"],
      ["V-level computation", "Level model, lockstep trigger and reads.", "src/lib/mirror/vlevel.ts"],
      ["Analytics page", "Personal analytics dashboard.", "src/pages/Analytics.tsx"],
      ["Analytics events schema", "Typed events and validation.", "src/lib/analytics/"],
      ["Analytics privacy", "No PII in event payloads.", "src/lib/analytics/"],
      ["Personal analytics", "Per-user insights page.", "src/pages/"],
      ["Intelligence interpret", "Interpret signals into insight.", "supabase/functions/intelligence-interpret/"],
      ["Predictive insights", "Next-week prediction cards.", "supabase/functions/predictive-insights/"],
      ["Consciousness map", "Map visualisation of state.", "src/pages/ConsciousnessMapPage.tsx"],
      ["Kosha scanner", "Kosha scan results view.", "src/pages/KoshaScanner.tsx"],
      ["Dharma oracle", "Oracle page and output.", "src/pages/DharmaOracle.tsx"],
      ["Council page", "Council voices and verdicts.", "src/pages/Council.tsx"],
      ["Human mirror", "Human mirror page.", "src/pages/HumanMirror.tsx"],
      ["Self model", "Self model page.", "src/pages/HumanModelPage.tsx"],
      ["Dreams log", "Dream capture and patterns.", "src/pages/DreamLogPage.tsx"],
      ["Analytics tests", "Event schema tests.", "src/test/"],
      ["Analytics dashboard perf", "Cache heavy queries.", "src/pages/Analytics.tsx"],
      ["Analytics exports", "Export insights.", "src/pages/Analytics.tsx"],
    ],
  },
  {
    key: "ARC",
    name: "Arcade & games",
    prd: "§6 (games routes)",
    scope: "src/lib/games/, src/pages/Games.tsx, src/pages/GameLibrary*",
    phases: [
      ["Arcade home", "Catalog home with 450 games.", "src/pages/Games.tsx"],
      ["Game kernel", "Shared game state kernel.", "src/lib/games/"],
      ["Game route player", "Play a game by route.", "src/pages/GameRoute.tsx"],
      ["Game library", "Saved and unlocked games.", "src/pages/GameLibrary.tsx"],
      ["Game library player", "Player for library entries.", "src/pages/GameLibraryPlayer.tsx"],
      ["Game insights", "Post-game insights.", "src/pages/GameInsights.tsx"],
      ["Game persistence", "Save scores and progress.", "src/lib/games/"],
      ["Game accessibility", "Keyboard + screen reader play.", "src/lib/games/"],
      ["Game tests", "Kernel unit tests.", "src/test/"],
      ["Game catalog integrity", "Validate 450 entries.", "scripts/"],
      ["Game 3D visuals", "Three.js visuals for flagship games.", "src/lib/games/"],
      ["Game telemetry", "Completion and time per game.", "src/lib/telemetry/"],
      ["Game onboarding", "How to play sheet.", "src/lib/games/"],
      ["Game sharing", "Share result card.", "src/lib/games/"],
      ["Game daily challenge", "One game per day.", "src/lib/games/"],
      ["Game performance", "Frame budget for 3D games.", "src/lib/games/"],
      ["Game reduced motion", "Fallback for motion-heavy games.", "src/lib/games/"],
      ["Game localization", "Strings for game UI.", "src/lib/i18n/"],
      ["Game content review", "Review queue for new games.", "src/pages/ContentReviewPage.tsx"],
      ["Game analytics", "Engagement dashboard.", "src/lib/analytics/"],
    ],
  },
  {
    key: "ENT",
    name: "Enterprise & admin",
    prd: "§6 (enterprise, admin routes)",
    scope: "src/pages/enterprise/, src/pages/admin/, supabase/functions/enterprise-*",
    phases: [
      ["Enterprise dashboard", "Org overview.", "src/pages/enterprise/"],
      ["Enterprise employees", "People list and detail.", "src/pages/enterprise/"],
      ["Enterprise teams", "Team management.", "src/pages/enterprise/"],
      ["Enterprise managers", "Manager coaching view.", "src/pages/enterprise/"],
      ["Enterprise reports", "Aggregate wellbeing reports.", "src/pages/enterprise/"],
      ["Enterprise challenges", "Team challenges.", "src/pages/enterprise/"],
      ["Enterprise privacy", "Consent and aggregate-only policy.", "src/pages/enterprise/"],
      ["Enterprise org mirror", "Org-level mirror.", "src/pages/enterprise/"],
      ["Enterprise board", "Board view.", "src/pages/enterprise/"],
      ["Enterprise peer circles", "Peer circles.", "src/pages/enterprise/"],
      ["Enterprise program designer", "Design org programs.", "src/pages/enterprise/"],
      ["Enterprise people intelligence", "People insights function.", "supabase/functions/enterprise-people-intelligence/"],
      ["Enterprise insights", "Insights function.", "supabase/functions/enterprise-insights/"],
      ["Admin dashboard", "Admin overview.", "src/pages/admin/"],
      ["Admin users", "User search and detail.", "src/pages/admin/"],
      ["Admin sessions", "Session inspection.", "src/pages/admin/"],
      ["Admin costs", "AI cost dashboard.", "src/pages/admin/"],
      ["Admin health", "System health view.", "src/pages/admin/"],
      ["Admin support", "Support queue.", "src/pages/admin/"],
      ["Admin tests", "Admin route tests.", "src/test/"],
    ],
  },
  {
    key: "OPS",
    name: "QA, security, ops & growth",
    prd: "§7",
    scope: "supabase/functions/, scripts/, docs/",
    phases: [
      ["Security review", "Auth, RLS and secret handling audit.", "supabase/functions/"],
      ["Penetration checklist", "OWASP checklist for the app.", "docs/security/"],
      ["Privacy program", "Data map, consent, deletion flow.", "src/lib/privacy/"],
      ["Rate limiting", "Per-user AI rate limits.", "supabase/functions/_shared/rate-limit.ts"],
      ["Cost monitoring", "Per-function cost alerting.", "supabase/functions/_shared/ai-billing.ts"],
      ["Error monitoring", "Client error reporting with route tags.", "src/lib/observability/"],
      ["Log dashboards", "Queries for log analytics endpoints.", "scripts/logs.mjs"],
      ["Load testing", "Compose and session load test script.", "scripts/load-test.mjs"],
      ["Backup & restore", "Document and test restore.", "docs/ops/"],
      ["Incident runbooks", "Compose 500, DB drift, deploy rollback.", "docs/ops/"],
      ["Deploy automation", "One command: test, build, deploy frontend + functions.", "scripts/deploy.mjs"],
      ["Smoke tests post-deploy", "Preflight and compose probe.", "scripts/smoke.mjs"],
      ["SEO growth", "Static pages, sitemap and blog pipeline.", "scripts/seo/"],
      ["Landing pages", "Homepage, hope, launch pages.", "src/pages/ConsciousOSLandingPage.tsx"],
      ["Onboarding funnel", "First-run experience and prologue.", "src/components/onboarding/"],
      ["PWA install", "Install prompt and manifest.", "public/manifest.json"],
      ["Content safety", "Moderation for user content.", "supabase/functions/"],
      ["Test coverage report", "Coverage report and thresholds.", "vitest.config.ts"],
      ["Performance audit", "Core web vitals on key routes.", "scripts/perf-audit.mjs"],
      ["Roadmap review", "Update docs/ROADMAP.md from completed chats.", "docs/ROADMAP.md"],
    ],
  },
];

const chats = [];
let n = 0;
for (const phase of PHASES) {
  for (const [title, goal, scope] of phase.phases) {
    n += 1;
    const id = `C-${String(n).padStart(3, "0")}`;
    chats.push({
      id,
      phase: phase.name,
      phaseKey: phase.key,
      title,
      goal,
      scope,
      prd: phase.prd,
      deliverable: scope,
      dependsOn: n === 1 ? [] : [`C-${String(n - 1).padStart(3, "0")}`],
      acceptance: [
        "lint + targeted tests green",
        "no regression in the previous chat's acceptance",
        "docs/progress-chats.md updated",
      ],
    });
  }
}

const promptFor = (c) =>
  [
    `You are chat ${c.id} — "${c.title}" — in the ConsciousOS build workflow.`,
    "",
    `Goal: ${c.goal}`,
    `Scope: ${c.scope}`,
    `Read first: docs/PRD-CONSCIOUSOS.md (${c.prd}) and the entry ${c.id} in docs/workflow-chats-consciousos.json.`,
    `Depends on: ${c.dependsOn.length ? c.dependsOn.join(", ") : "none (first chat)"}.`,
    "",
    "Rules:",
    "- Keep to this chat's scope; do not start the next chat's work.",
    "- Every behaviour change ships with a test.",
    "- Run: npx eslint <touched files>, targeted vitest, and the build if the bundle changed.",
    "- Finish by appending one line to docs/progress-chats.md: id, status, files, notes.",
  ].join("\n");

// ── markdown ─────────────────────────────────────────────────────────────────
const md = [];
md.push("# CONSCIOUSOS — CHAT WORKFLOW");
md.push("");
md.push(`**${chats.length} chats across ${PHASES.length} phases.** Each chat is a self-contained prompt for one`);
md.push("Agent Manager session. Run them in order; each chat leaves the repo greener than it found it.");
md.push("");
md.push("Companion files:");
md.push("- `docs/PRD-CONSCIOUSOS.md` — the 10,000-line product requirements document.");
md.push("- `docs/workflow-chats-consciousos.json` — the same list, machine-readable.");
md.push("- `docs/progress-chats.md` — completion log (append one line per chat).");
md.push("");
md.push("## How to run a chat");
md.push("");
md.push("1. Open a new session (Agent Manager worktree recommended).");
md.push("2. Paste the chat's Prompt block verbatim.");
md.push("3. The chat ends when its Acceptance block is green.");
md.push("4. Append the result line to `docs/progress-chats.md`.");
md.push("");
md.push("## Phase map");
md.push("");
md.push("| Phase | Chats | Range | Focus | PRD |");
md.push("|---|---|---|---|---|");
let cursor = 0;
for (const phase of PHASES) {
  const first = `C-${String(cursor + 1).padStart(3, "0")}`;
  cursor += phase.phases.length;
  const last = `C-${String(cursor).padStart(3, "0")}`;
  md.push(`| ${phase.name} | ${phase.phases.length} | ${first}–${last} | ${phase.scope} | ${phase.prd} |`);
}
md.push("");
md.push("## Gates");
md.push("");
md.push("- Gate 1 (after phase FND): lint, tests and build all green on a clean checkout.");
md.push("- Gate 2 (after DB): every migration applies idempotently and RLS tests pass.");
md.push("- Gate 3 (after CMP): composer probe returns 200 with a valid plan.");
md.push("- Gate 4 (after STG): the sitting renders a 3D world, voice and instrument without console errors.");
md.push("- Gate 5 (after OPS): smoke tests pass on production after deploy.");
md.push("");
md.push("---");
md.push("");
for (const phase of PHASES) {
  md.push(`## ${phase.name}`);
  md.push("");
  md.push(`_PRD: ${phase.prd} — scope: ${phase.scope}_`);
  md.push("");
  for (const c of chats.filter((x) => x.phaseKey === phase.key)) {
    md.push(`### ${c.id} — ${c.title}`);
    md.push("");
    md.push(`- **Goal:** ${c.goal}`);
    md.push(`- **Scope:** \`${c.scope}\``);
    md.push(`- **Depends on:** ${c.dependsOn.join(", ") || "—"}`);
    md.push("");
    md.push("```text");
    md.push(promptFor(c));
    md.push("```");
    md.push("");
  }
  md.push("---");
  md.push("");
}

fs.writeFileSync(path.join(ROOT, "docs/WORKFLOW-CHATS-CONSCIOUSOS.md"), md.join("\n") + "\n");
fs.writeFileSync(
  path.join(ROOT, "docs/workflow-chats-consciousos.json"),
  JSON.stringify({ total: chats.length, phases: PHASES.map((p) => p.name), chats }, null, 2) + "\n",
);
fs.writeFileSync(
  path.join(ROOT, "docs/progress-chats.md"),
  [
    "# Chat progress",
    "",
    "| Chat | Status | Files | Notes |",
    "|---|---|---|---|",
    "",
  ].join("\n"),
);

console.log("chats:", chats.length, "md lines:", md.length);
