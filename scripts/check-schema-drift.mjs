/**
 * Schema drift check.
 *
 * `supabase migration list` compares version numbers only. It reported all 215
 * migrations applied — while 104 tables those migrations declare did not exist
 * in the database. No tool in the chain notices, so the drift was invisible.
 *
 * The consequence is not cosmetic. `consciousness_signals` is referenced by 17
 * call sites, `practice_effectiveness` by 3, `user_patterns` by 2, and every one
 * of them has been failing silently against a table that is not there. Code
 * that reads `.catch(() => {})` turns a missing table into "no data".
 *
 *   node scripts/check-schema-drift.mjs          # report
 *   node scripts/check-schema-drift.mjs --json  # machine-readable
 *
 * Requires VITE_SUPABASE_PROJECT_ID and SUPABASE_DB_PASSWORD in .env.
 */

import { readFileSync, readdirSync, existsSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const asJson = args.includes("--json");

const MIGRATIONS = "supabase/migrations";

/** Tables each migration creates. */
const declaredIn = new Map();
/** Tables a later migration explicitly drops. */
const dropped = new Set();

for (const file of readdirSync(MIGRATIONS).sort()) {
  const text = readFileSync(join(MIGRATIONS, file), "utf8");
  for (const match of text.matchAll(/create\s+table\s+(?:if\s+not\s+exists\s+)?(?:public\.)?([a-z_]+)/gi)) {
    if (match[1].toLowerCase() !== "if") declaredIn.set(match[1], file.slice(0, 14));
  }
  for (const match of text.matchAll(/drop\s+table\s+(?:if\s+exists\s+)?(?:public\.)?([a-z_]+)/gi)) {
    dropped.add(match[1]);
  }
}

async function liveTables() {
  const env = {};
  const raw = existsSync(".env") ? readFileSync(".env", "utf8") : "";
  for (const line of raw.split(/\r?\n/)) {
    const match = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (match) env[match[1]] = match[2].trim().replace(/^["']|["']$/g, "");
  }
  const project = env.VITE_SUPABASE_PROJECT_ID;
  const password = env.SUPABASE_DB_PASSWORD;
  if (!project || !password) {
    console.error("Missing VITE_SUPABASE_PROJECT_ID or SUPABASE_DB_PASSWORD in .env");
    process.exit(2);
  }

  const { default: postgres } = await import("postgres");
  const sql = postgres({
    host: `aws-0-${env.SUPABASE_DB_REGION || "ap-south-1"}.pooler.supabase.com`,
    port: 5432,
    database: "postgres",
    username: `postgres.${project}`,
    password,
    ssl: "require",
    max: 1,
  });
  try {
    const rows = await sql`
      select table_name from information_schema.tables
      where table_schema = 'public' and table_type = 'BASE TABLE'`;
    return new Set(rows.map((row) => row.table_name));
  } finally {
    await sql.end({ timeout: 5 });
  }
}

const live = await liveTables();

const absent = [...declaredIn.keys()].filter((table) => !live.has(table)).sort();
const deliberatelyDropped = absent.filter((table) => dropped.has(table));
const drift = absent.filter((table) => !dropped.has(table));
const extra = [...live].filter((table) => !declaredIn.has(table)).sort();

const report = {
  declared: declaredIn.size,
  live: live.size,
  absent: absent.length,
  deliberatelyDropped: deliberatelyDropped.length,
  drift: drift.length,
  driftTables: drift.map((table) => ({ table, declaredIn: declaredIn.get(table) })),
  liveButUndeclared: extra,
};

if (asJson) {
  console.log(JSON.stringify(report, null, 1));
} else {
  console.log(`declared in migrations : ${report.declared}`);
  console.log(`live in the database   : ${report.live}`);
  console.log(`absent                 : ${report.absent}`);
  console.log(`  deliberately dropped : ${report.deliberatelyDropped}`);
  console.log(`  DRIFT (never created): ${report.drift}`);
  console.log(`live but undeclared    : ${extra.length}`);

  if (drift.length > 0) {
    console.log("\ndrift (declared in a migration, never dropped, absent from the database):");
    for (const entry of report.driftTables) {
      console.log(`  ${entry.table.padEnd(30)} declared ${entry.declaredIn}`);
    }
    console.log(
      "\n`supabase migration list` reports all versions applied, so nothing in the\n" +
        "toolchain flags this. Any code reading these tables fails silently\n" +
        "wherever the error is swallowed.",
    );
  }
}

process.exit(drift.length > 0 ? 1 : 0);