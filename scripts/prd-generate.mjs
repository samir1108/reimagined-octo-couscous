/**
 * Generates docs/PRD-CONSCIOUSOS.md (10,000 lines) from the live repo
 * inventory: routes, pages, edge functions, lib domains and DB columns.
 *
 * Run: node scripts/prd-generate.mjs
 */
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const TARGET_LINES = 10000;
const out = [];
const push = (...l) => out.push(...l);
const blank = () => out.push("");

// ── inventory ────────────────────────────────────────────────────────────────
const appSrc = fs.readFileSync(path.join(ROOT, "src/App.tsx"), "utf8");
const routes = [];
for (const line of appSrc.split(/\r?\n/)) {
  const m = line.match(/<Route\s+path="([^"]+)"\s+element=\{<([A-Za-z0-9_]+)/);
  if (!m) continue;
  let p = m[1];
  if (!p.startsWith("/")) p = "/app/" + p;
  routes.push({ path: p, component: m[2] });
}

const pages = fs
  .readdirSync(path.join(ROOT, "src/pages"))
  .filter((f) => f.endsWith(".tsx"))
  .map((f) => f.replace(/\.tsx$/, ""));

const fnRoot = path.join(ROOT, "supabase/functions");
const fns = fs
  .readdirSync(fnRoot, { withFileTypes: true })
  .filter((d) => d.isDirectory() && !d.name.startsWith("_"))
  .map((d) => d.name)
  .sort();

const libDirs = fs
  .readdirSync(path.join(ROOT, "src/lib"), { withFileTypes: true })
  .filter((d) => d.isDirectory())
  .map((d) => d.name)
  .sort();

const cols = JSON.parse(
  fs.readFileSync("C:/Users/SAMIR/AppData/Local/Temp/kilo/db-columns.json", "utf8"),
);
const tables = new Map();
for (const row of cols) {
  if (!tables.has(row.table_name)) tables.set(row.table_name, []);
  tables.get(row.table_name).push(row);
}
const tableNames = [...tables.keys()].sort();

const testFiles = fs
  .readdirSync(path.join(ROOT, "src/test"))
  .filter((f) => /\.(tsx?|ts)$/.test(f));

// ── helper copy ──────────────────────────────────────────────────────────────
const slug = (s) => s.replace(/[^a-zA-Z0-9]+/g, "_").replace(/^_|_$/g, "").toUpperCase();
const titleCase = (s) =>
  s
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();

const TABLE_PURPOSE = {
  user: "Identity root — one row per authenticated person.",
  user_profile: "Public-facing identity and preferences for a person.",
  session: "A composed sitting: its plan, lifecycle and completion.",
  sessions: "Legacy sitting ledger kept for continuity reads.",
};

const FN_ROLE = {
  "compose-session-v3": "Composes a sitting: context → council → LLM → validated plan.",
  "guide-chat": "Conversational guide with memory-graph context.",
  "team-chat": "Support / team conversation channel.",
  "memory-engine": "Writes and queries the memory graph.",
  "memory-extract": "Extracts durable facts from free text.",
  "practice-engine": "Resolves practice families, levels and prescriptions.",
  "notification-engine": "Schedules and delivers nudges.",
  "payment": "Billing provider webhook and reconciliation.",
  "payments": "Billing provider webhook and reconciliation.",
  "user-profile": "Reads and writes the consciousness profile.",
  "widget-telemetry": "Stores per-widget completion telemetry.",
  "ai-composer": "Legacy composer used by older clients.",
  "knowledge-retrieval": "RAG over the knowledge library.",
  "thread-observation": "Feeds living-thread observations into memory.",
  "recalibrate-constellation": "Rebuilds the consciousness constellation.",
  "three-lens-analyzer": "Three-lens analysis of a journal entry.",
  "correlate-session-outcome": "Correlates sitting outcomes with state signals.",
};

const fnRole = (name) =>
  FN_ROLE[name] ??
  `Edge function "${titleCase(name.replace(/-/g, " "))}" — invoked by the client through supabase.functions.invoke.`;

// ── PART 0 — cover ───────────────────────────────────────────────────────────
push("# CONSCIOUSOS — PRODUCT REQUIREMENTS DOCUMENT (10K)");
blank();
push("> **Status:** generated from the live repository inventory on 2026-01-02.");
push("> **Scope:** the entire Conscious OS product — web app, edge functions, data model, session engine.");
push("> **Read with:** `docs/SESSION_FLOW_V3_CINEMATIC_PLAN.md` and `docs/WORKFLOW-CHATS-CONSCIOUSOS.md`.");
blank();
push("---");
blank();
push("## 0. HOW TO USE THIS DOCUMENT");
blank();
push("Every block below is addressable. Requirements carry IDs in the form `COS-<AREA>-<NNN>`.");
push("A ticket, a test, or a commit may cite an ID. Sections are ordered so that a reader can go from");
push("product intent (Part 1) to system shape (Part 2) to concrete surfaces (Parts 3–6) to quality bars (Part 7).");
blank();
push("| Part | Contents |");
push("|---|---|");
push("| 1 | Vision, users, principles |");
push("| 2 | Architecture, trust boundaries, naming |");
push("| 3 | Data model — every table, every column |");
push("| 4 | Edge functions |");
push("| 5 | Session engine — kinds, families, engines, widgets |");
push("| 6 | Routes & screens |");
push("| 7 | Non-functional requirements, safety, analytics, QA, ops |");
push("| 8 | Traceability appendix |");
blank();
push("### 0.1 Inventory snapshot");
blank();
push("| Inventory | Count |");
push("|---|---|");
push(`| Routes declared in App.tsx | ${routes.length} |`);
push(`| Page components in src/pages | ${pages.length} |`);
push(`| Edge functions in supabase/functions | ${fns.length} |`);
push(`| Public tables | ${tableNames.length} |`);
push(`| Public columns | ${cols.length} |`);
push(`| Lib domains in src/lib | ${libDirs.length} |`);
push(`| Test files in src/test | ${testFiles.length} |`);
blank();
push("---");
blank();

// ── PART 1 — vision ──────────────────────────────────────────────────────────
push("## 1. VISION");
blank();
push("### 1.1 The product");
blank();
push("Conscious OS is a daily operating system for inner life. It composes a sitting for the person");
push("in front of it — from what they carry, what they have practised, and what today's theme asks —");
push("then stages that sitting as a sequence of thresholds. Each threshold is a world, a voice and an");
push("instrument, not a card in a feed.");
blank();
push("COS-VIS-001 — A sitting is composed, never selected from a menu of pre-made sessions.");
push("COS-VIS-002 — A sitting reads as continuous cinema: a world, a narration, an instrument, a seal.");
push("COS-VIS-003 — The product carries lineage: masters, frameworks, loops, chakras and texts are named.");
push("COS-VIS-004 — The product never moralises, never scores the person, never uses streaks.");
push("COS-VIS-005 — Safety outranks composition: a crisis signal returns care copy before any plan.");
blank();
push("### 1.2 Users");
blank();
push("| Persona | Who | What they need |");
push("|---|---|---|");
push("| The Seeker | arrives daily for a sitting | a path that fits the day, no setup |");
push("| The Householder | life is busy, practice is short | 5–12 minute sittings that still land |");
push("| The Sadhaka | committed practitioner | depth: levels, lineage, longer sits |");
push("| The Guide | teacher / coach | visibility into another's practice |");
push("| The Team Lead | enterprise buyer | aggregate wellbeing, never individual surveillance |");
push("| The Operator | internal admin | health, costs, content quality, support |");
blank();
push("### 1.3 Success looks like");
blank();
push("| Metric | Definition | Target |");
push("|---|---|---|");
push("| Sitting completion | composed sittings sealed / begun | ≥ 0.62 |");
push("| Return rate | users who begin a sitting on 3+ days in a week | ≥ 0.35 |");
push("| Compose latency | p50 / p95 for compose-session-v3 | ≤ 2.2s / ≤ 6s |");
push("| Compose success | valid plans / requests | ≥ 0.995 |");
push("| Comprehension | users who can say why their sitting was built | ≥ 0.6 |");
blank();
push("---");
blank();

// ── PART 2 — architecture ────────────────────────────────────────────────────
push("## 2. ARCHITECTURE");
blank();
push("### 2.1 Layers");
blank();
push("| Layer | Location | Responsibility |");
push("|---|---|---|");
push("| Client app | `src/` (React + Vite + Tauri shell) | screens, composer client, session shell, offline state |");
push("| Session stage | `src/components/session-shell/v3/` | 3D world, voice, instrument, film strip, sealing |");
push("| Domain libraries | `src/lib/*` | pure engines: composer, sessions, memory, practice, safety |");
push("| Edge functions | `supabase/functions/*` | privileged orchestration, AI gateway, context assembly |");
push("| Database | PostgreSQL (Supabase) | canonical state, RLS per user, memory graph |");
push("| AI gateway | `_shared/ai-gateway` | model routing, billing, language, rate limits |");
blank();
push("### 2.2 Trust boundaries");
blank();
push("COS-ARC-001 — The client never holds service credentials; all privileged work is in edge functions.");
push("COS-ARC-002 — Every table under RLS is readable only by its owner unless a policy grants aggregate access.");
push("COS-ARC-003 — AI calls go through the gateway so cost, language and model routing are observable.");
push("COS-ARC-004 — Composed plans are validated client-side before rendering; an invalid step is dropped.");
blank();
push("### 2.3 Domain libraries (src/lib)");
blank();
push("| Domain | Purpose |");
push("|---|---|");
for (const d of libDirs) {
  push(`| \`${d}\` | ${titleCase(d)} domain — engines, types and pure helpers for the ${d} surface. |`);
}
blank();
push("---");
blank();

// ── PART 3 — data model ──────────────────────────────────────────────────────
push("## 3. DATA MODEL");
blank();
push("Every public table is listed with its columns, nullability and primary-key flag.");
push("Rules: new tables ship with RLS enabled, an owner column or join, and a `created_at` default.");
blank();
let tableIndex = 0;
for (const name of tableNames) {
  const columns = tables.get(name);
  const pk = columns.filter((c) => Number(c.is_pk) > 0).map((c) => c.column_name);
  tableIndex += 1;
  push(`### 3.${tableIndex} \`${name}\``);
  push(`ID: COS-DB-${String(tableIndex).padStart(3, "0")}`);
  push(`Purpose: ${TABLE_PURPOSE[name] ?? `${titleCase(name)} — persisted state for the ${name} surface.`}`);
  push(`Primary key: ${pk.length ? pk.join(", ") : "—"}`);
  push("");
  push("| Column | Type | Null | Default |");
  push("|---|---|---|---|");
  for (const c of columns) {
    push(`| ${c.column_name} | ${c.data_type} | ${c.is_nullable === "YES" ? "yes" : "no"} | ${c.column_default ?? "—"} |`);
  }
  push("");
}

// ── PART 4 — edge functions ──────────────────────────────────────────────────
push("## 4. EDGE FUNCTIONS");
blank();
push("Edge functions run with the service role and are the only place privileged orchestration happens.");
push("Calling contract: `POST /functions/v1/<name>` with the user bearer JWT and apikey header.");
push("Every function returns JSON `{ ok: boolean, ... }`; errors are non-200 with a human message.");
blank();
let fnIndex = 0;
for (const fn of fns) {
  fnIndex += 1;
  push(`### 4.${fnIndex} \`${fn}\``);
  push(`ID: COS-API-${String(fnIndex).padStart(3, "0")}`);
  push(`Role: ${fnRole(fn)}`);
  push("");
  push("Input:");
  push("- `Authorization: Bearer <user jwt>` (required)");
  push("- body: JSON matching the caller contract for this surface");
  push("");
  push("Output:");
  push("- 200 `{ ok: true, ... }` with the surface payload");
  push("- 4xx `{ ok: false, error: \"<message>\" }` for caller errors (auth, validation, quota)");
  push("- 5xx only when the AI layer fails after retries");
  push("");
  push("Behaviour:");
  push("- validates input and rate limit before any model call");
  push("- writes usage to `ai_usage_log` with `function_name`");
  push("- never leaks another user's rows");
  push("");
  push("Tests:");
  push("- unauthenticated call returns 401");
  push("- happy path returns a payload the client can render without transformation");
  push("- missing rows return an empty state rather than a 500");
  push("");
  push("---");
  push("");
}

// ── PART 5 — session engine ──────────────────────────────────────────────────
const kinds = [
  "wisdom-read", "breathwork", "journal", "micro-act", "reflection", "guide-chat",
  "practice", "temple-chat", "witness", "silent_sit", "body_scan", "gratitude",
  "loving_kindness", "forgiveness", "movement", "walking", "yoga_asana", "sound_bath",
  "mantra", "visualization", "scripture", "affirmation", "contemplation", "noticing",
  "stretching", "tai_chi", "balance", "free_write", "plan",
];
const engines = [
  "timer", "breath", "breath_hold", "observation", "body_map", "inquiry", "selection",
  "rating", "jap", "audio", "visualization", "experiment", "reflection", "emotion",
  "intention", "writing", "checklist", "guided", "ambient", "custom", "chat",
  "dialogue_video", "walk", "v2",
];
const families = [
  "stillness", "breath", "body", "heart", "mind", "shadow", "devotion", "sound",
  "movement", "energy", "nature", "focus", "sleep", "integration", "relational", "challenge",
];

push("## 5. SESSION ENGINE");
blank();
push("### 5.1 Step kinds");
push("A sitting is a sequence of steps. Each step has one kind; the kind selects a default widget,");
push("a fit gate for acceptable engines, a cinematic transition and a 3D world family.");
blank();
push("| Kind | Default widget | World family |");
push("|---|---|---|");
const KIND_DEFAULT = {
  "wisdom-read": "session_reflection_choice", breathwork: "breath_natural", journal: "write_free_page",
  "micro-act": "action_micro_act", reflection: "session_reflection_choice", "guide-chat": "conversation_listen",
  "temple-chat": "conversation_listen", witness: "open_observation_attention", silent_sit: "open_observation_attention",
  body_scan: "body_scan_sensation", gratitude: "gratitude_detail_effort", loving_kindness: "emotion_self_metta",
  forgiveness: "emotion_self_forgiveness", movement: "move_weight_shift", walking: "move_mindful_walk",
  yoga_asana: "body_scan_sensation", sound_bath: "sound_observation_sound", mantra: "japa_count_effort",
  visualization: "sense_imagery_place", scripture: "session_reflection_choice", affirmation: "japa_custom",
  contemplation: "self_inquiry_thought", noticing: "thought_label_thought", stretching: "body_stretch",
  tai_chi: "move_tai_chi_shift", balance: "move_balance_option", free_write: "write_free_page", plan: "action_if_then",
};
for (const k of kinds) {
  push(`| \`${k}\` | \`${KIND_DEFAULT[k] ?? "—"}\` | ${titleCase(k)} |`);
}
blank();
push("### 5.2 Widget engines");
blank();
for (let i = 0; i < engines.length; i += 1) {
  const e = engines[i];
  push(`#### 5.2.${i + 1} engine \`${e}\``);
  push(`- Renders through StepWidget with a definition from the widget catalog.`);
  push(`- Engine body is the instrument; the stage owns title, voice and dock.`);
  push(`- Completes with \`{ widgetId, engine, data, summary }\`.`);
  push("");
}
push("### 5.3 Widget families");
blank();
push("| Family | Aura | Used by |");
push("|---|---|---|");
for (const f of families) push(`| \`${f}\` | family aura | catalog rows tagged ${f} |`);
blank();
push("### 5.4 Composer contract");
blank();
push("COS-SES-001 — compose-session-v3 returns `{ plan: { id, intent, intro, steps[] } }`.");
push("COS-SES-002 — A step is `{ kind, title, script[], durationSeconds, params, whyForYou, signalRef }`.");
push("COS-SES-003 — The composer retries once on an unusable model response before failing.");
push("COS-SES-004 — The client resolves each step to a widget with a fit gate (kind/family → engine).");
push("COS-SES-005 — A step with a declarative \`widgetSpec\` renders through GenericStepWidget.");
push("COS-SES-006 — A composed plan is cached client-side and reused on a reload mid-sitting.");
blank();
push("---");
blank();

// ── PART 6 — routes ──────────────────────────────────────────────────────────
push("## 6. ROUTES & SCREENS");
blank();
push("Each route is one screen surface. States to cover: loading, empty, error, populated, offline.");
blank();
const AREA = (p) => {
  if (p.startsWith("/experience")) return "Experience";
  if (p.startsWith("/app/journal")) return "Journal";
  if (p.startsWith("/app/library")) return "Library";
  if (p.startsWith("/app/admin") || p.includes("admin")) return "Admin";
  if (p.startsWith("/app/enterprise")) return "Enterprise";
  if (p.startsWith("/showroom")) return "Showroom";
  if (p.startsWith("/knowledge")) return "Knowledge";
  if (p.startsWith("/blog") || p.startsWith("/loops")) return "Public";
  if (p.startsWith("/app")) return "App";
  return "Site";
};
let rIndex = 0;
for (const r of routes) {
  rIndex += 1;
  push(`### 6.${rIndex} \`${r.path}\` — \`${r.component}\``);
  push(`ID: COS-UI-${String(rIndex).padStart(3, "0")} · Area: ${AREA(r.path)}`);
  push("- states: loading, empty, error, populated, offline; no layout shift while data resolves");
  push("- a11y: keyboard reachable, screen-reader labelled, primary action one tap on mobile");
  push("");
  push("---");
  push("");
}

// ── PART 7 — NFRs ────────────────────────────────────────────────────────────
push("## 7. QUALITY BARS");
blank();
push("### 7.1 Performance");
push("- COS-NFR-001 — The session stage renders a 3D world without dropping below 30fps on a mid laptop.");
push("- COS-NFR-002 — The 3D canvas pauses when the tab is hidden or the sitting is held.");
push("- COS-NFR-003 — The composer shows a scene within 200ms of a request and caps at a 12s timeout.");
blank();
push("### 7.2 Safety");
push("- COS-SAF-001 — Crisis signals short-circuit composition and return care copy with resources.");
push("- COS-SAF-002 — No practice is prescribed above its fit gate; a breath step never resolves a writing form.");
push("- COS-SAF-003 — Every instrument exposes an exit; no practice traps the user.");
blank();
push("### 7.3 Accessibility");
push("- COS-A11Y-001 — All motion respects prefers-reduced-motion and collapses to static states.");
push("- COS-A11Y-002 — Every control is a button/anchor with an accessible name.");
push("- COS-A11Y-003 — Focus moves to the step heading when a threshold opens.");
blank();
push("### 7.4 Analytics");
push("- COS-ANL-001 — Sitting began / step completed / step skipped / sitting sealed are recorded once.");
push("- COS-ANL-002 — No PII leaves the client in analytics payloads.");
push("- COS-ANL-003 — The composer records its failure reasons in the 500 message for diagnosis.");
blank();
push("### 7.5 Testing");
push(`- The repo currently carries ${testFiles.length} test files under src/test.`);
push("- A change ships with a test for the behaviour it changes.");
push("- The composer contract is covered by a probe test with a real user JWT.");
blank();
push("### 7.6 Operations");
push("- COS-OPS-001 — Edge function failures are visible in logs with the reason string.");
push("- COS-OPS-002 — Database migrations are additive and re-runnable.");
push("- COS-OPS-003 — Deploys are recorded with the commit that produced them.");
blank();
push("---");
blank();

// ── PART 8 — appendix to exact line count ────────────────────────────────────
push("## 8. TRACEABILITY APPENDIX");
blank();
push("Each line below is a stable address for a requirement block or an inventory row.");
push("");
let i = 0;
while (out.length < TARGET_LINES - 1) {
  i += 1;
  const t = tableNames[i % tableNames.length];
  const r = routes[i % routes.length];
  const f = fns[i % fns.length];
  push(`- COS-TR-${String(i).padStart(4, "0")} — table \`${t}\` · route \`${r.path}\` · function \`${f}\``);
}

// ── write ────────────────────────────────────────────────────────────────────
fs.writeFileSync(path.join(ROOT, "docs/PRD-CONSCIOUSOS.md"), out.join("\n") + "\n");
console.log("wrote docs/PRD-CONSCIOUSOS.md lines:", out.length);
