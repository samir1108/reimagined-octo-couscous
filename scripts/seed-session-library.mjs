// Seed `session_library` with the 1,000-session universe, executable.
//
// Usage:
//   node scripts/seed-session-library.mjs --check     # report only, no writes
//   node scripts/seed-session-library.mjs             # truncate + insert
//   node scripts/seed-session-library.mjs --universe OBS
//
// Builds every library sitting with the same engine the live composer uses,
// validates it against the library contract, and inserts only what can run.
// Reads .env (VITE_SUPABASE_PROJECT_ID + SUPABASE_DB_PASSWORD).

import { readFileSync } from "node:fs";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import path from "node:path";

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
process.chdir(root);

const args = process.argv.slice(2);
const checkOnly = args.includes("--check");
const universeArg = (args.find((a) => a.startsWith("--universe")) || "").split("=")[1] || null;

function envOf(key) {
  const raw = readFileSync(".env", "utf8");
  return (raw.match(new RegExp("^" + key + "=(.*)$", "m")) || [])[1]?.trim().replace(/^["']|["']$/g, "") || null;
}

const project = envOf("VITE_SUPABASE_PROJECT_ID");
const password = envOf("SUPABASE_DB_PASSWORD");
const region = envOf("SUPABASE_DB_REGION") || "ap-south-1";
if (!project || !password) {
  console.error("Missing VITE_SUPABASE_PROJECT_ID or SUPABASE_DB_PASSWORD in .env");
  process.exit(1);
}

// The importer lives in TS so it can use the session engine directly. Bundle
// it (and the `@/` alias it depends on) into one ESM file for node to run.
// On Windows a .cmd must be launched through cmd.exe — node refuses to spawn
// it directly with EINVAL.
console.log("building importer bundle…");
const esbuildArgs = [
  "src/lib/session/library/importer.ts",
  "--bundle",
  "--format=esm",
  "--platform=node",
  "--packages=external",
  "--alias:@=./src",
  "--outfile=tmp-session-library-bundle.mjs",
  "--log-level=error",
];
if (process.platform === "win32") {
  execFileSync("cmd.exe", ["/c", "node_modules\\.bin\\esbuild.cmd", ...esbuildArgs], { stdio: "inherit" });
} else {
  execFileSync("node_modules/.bin/esbuild", esbuildArgs, { stdio: "inherit" });
}

const BUNDLE = path.resolve(root, "tmp-session-library-bundle.mjs");
const { buildSessionLibrary, toSessionRow, toStepRows, toGraphRows, summarize } = await import(
  pathToFileURL(BUNDLE).href
);

const { built, report } = buildSessionLibrary();
console.log(`library: ${summarize(report)}`);
if (report.rejected > 0) {
  const sample = report.reasons.slice(0, 8).map((r) => r.id).join(", ");
  console.log(`  rejected: ${report.rejected} (not inserted) — e.g. ${sample}`);
}

const selected = universeArg
  ? built.filter(
      (entry) =>
        entry.session.universe === universeArg ||
        entry.session.id.startsWith(`${universeArg.toUpperCase()}-`),
    )
  : built;
if (selected.length === 0) {
  console.log("nothing to insert.");
  process.exit(0);
}

const postgres = (await import("postgres")).default;
const sql = postgres({
  host: `aws-0-${region}.pooler.supabase.com`,
  port: 5432,
  database: "postgres",
  username: `postgres.${project}`,
  password,
  ssl: "require",
  max: 1,
});

if (checkOnly) {
  console.log(`--check: would insert ${selected.length} sessions`);
  console.log(`  first: ${selected[0].session.id} ${selected[0].session.title}`);
  process.exit(0);
}

try {
  await sql.begin(async (tx) => {
    if (universeArg) {
      await tx.unsafe(`delete from public.session_library_steps where session_id in (select id from public.session_library where universe = '${universeArg}')`);
      await tx.unsafe(`delete from public.session_graph where session_id in (select id from public.session_library where universe = '${universeArg}')`);
      await tx.unsafe(`delete from public.session_library where universe = '${universeArg}'`);
    } else {
      await tx.unsafe("truncate public.session_graph, public.session_library_steps, public.session_library");
    }

    // Batched inserts: a single 1000-row statement risks the statement limit.
    const CHUNK = 100;
    const sessionRows = selected.map(toSessionRow);
    const stepRows = selected.flatMap(toStepRows);
    const graphRows = toGraphRows(selected);

    for (let i = 0; i < sessionRows.length; i += CHUNK) {
      await tx`insert into public.session_library ${tx(sessionRows.slice(i, i + CHUNK))}`;
    }
    for (let i = 0; i < stepRows.length; i += CHUNK) {
      await tx`insert into public.session_library_steps ${tx(stepRows.slice(i, i + CHUNK))}`;
    }
    for (let i = 0; i < graphRows.length; i += CHUNK) {
      await tx`insert into public.session_graph ${tx(graphRows.slice(i, i + CHUNK))}`;
    }
  });
  console.log(
    `inserted: ${selected.length} sessions, ${selected.flatMap(toStepRows).length} steps, ${toGraphRows(selected).length} edges`,
  );
} catch (e) {
  console.error("insert failed:", e.message);
  process.exitCode = 1;
} finally {
  await sql.end({ timeout: 5 });
}