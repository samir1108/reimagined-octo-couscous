// Seed the widget telemetry sink with synthetic practice events for local QA.
//
// Usage: node scripts/seed-widget-telemetry.mjs [count]
// Reads .env (SUPABASE_ACCESS_TOKEN + project ref). Writes rows with user_id
// NULL so demo data never attaches to a reader. Does not touch real events.

import { readFileSync } from "node:fs";

const env = readFileSync(".env", "utf8");
const get = (key) => (env.match(new RegExp("^" + key + "=(.*)$", "m")) || [])[1]?.trim();
const token = get("SUPABASE_ACCESS_TOKEN");
const ref = get("VITE_SUPABASE_PROJECT_ID") || get("VITE_SUPABASE_URL")?.replace(/^https?:\/\//, "").split(".")[0];

if (!token || !ref) {
  console.error("Missing SUPABASE_ACCESS_TOKEN or project ref in .env");
  process.exit(1);
}

const count = Math.max(1, Math.min(500, Number(process.argv[2]) || 60));
const widgets = [
  ["write_free_page", "writing"],
  ["breath_natural", "observation"],
  ["action_two_minutes", "intention"],
  ["conversation_listen", "writing"],
  ["open_observation_attention", "observation"],
];
const kinds = ["started", "completed", "skipped", "abandoned"];

const rows = Array.from({ length: count }, (_, index) => {
  const [widgetId, engine] = widgets[index % widgets.length];
  const variant = index % 2 === 0 ? "a" : "b";
  const kind = kinds[index % kinds.length];
  return {
    widget_id: widgetId,
    engine,
    variant,
    kind,
    at: new Date(Date.now() - index * 60_000).toISOString(),
    active_ms: kind === "completed" ? 60_000 + (index % 5) * 15_000 : null,
    duration_sec: kind === "completed" ? 180 : null,
    quality_score: kind === "completed" ? 60 + (index % 4) * 10 : null,
    spec_title: null,
  };
});

const values = rows
  .map((row) =>
    `('${row.widget_id}','${row.engine}','${row.variant}','${row.kind}','${row.at}',${row.active_ms ?? "null"},${row.duration_sec ?? "null"},${row.quality_score ?? "null"})`,
  )
  .join(",");

const query = `insert into public.widget_telemetry (widget_id, engine, variant, kind, at, active_ms, duration_sec, quality_score, user_id) values ${values};`;

const res = await fetch(`https://api.supabase.com/v1/projects/${ref}/database/query`, {
  method: "POST",
  headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  body: JSON.stringify({ query }),
});

console.log(res.ok ? `seeded ${count} synthetic widget events` : `seed failed ${res.status}: ${(await res.text()).slice(0, 200)}`);
