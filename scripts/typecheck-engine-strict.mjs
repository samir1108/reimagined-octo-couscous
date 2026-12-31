#!/usr/bin/env node
/**
 * Engine-dir strict typecheck gate.
 *
 * Runs the project typecheck and only counts TypeScript errors inside the
 * engine directories (the brain/composer/human-model surface). Exits non-zero
 * when the count is above the recorded baseline, so new engine errors cannot
 * hide inside the global ratchet baseline.
 *
 * Usage:
 *   node scripts/typecheck-engine-strict.mjs            # check against baseline
 *   node scripts/typecheck-engine-strict.mjs --update   # record current count
 */
import { execFileSync } from "node:child_process";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { resolve } from "node:path";

const ENGINE_DIRS = [
  "src/lib/intelligence/", "src/lib/human/", "src/lib/humanModel/", "src/lib/mirrors/",
  "src/lib/framework/", "src/lib/knowledge/", "src/lib/knowledgeGraph/", "src/lib/needEngine/",
  "src/lib/prescription/", "src/lib/guide/", "src/lib/session/compose/", "src/lib/session-shell/",
  "src/lib/user/", "src/lib/consciousness/", "src/lib/governance/", "src/lib/analytics/",
];

const BASELINE_FILE = resolve(process.cwd(), "scripts/typecheck-engine-baseline.txt");

let raw = "";
try {
  raw = execFileSync("npx", ["tsc", "-p", "tsconfig.app.json", "--noEmit", "--pretty", "false"], {
    encoding: "utf8",
    stdio: ["ignore", "pipe", "pipe"],
    timeout: 10 * 60 * 1000,
  });
} catch (err) {
  raw = String(err?.stdout ?? err?.message ?? "");
}

const errors = raw
  .split(/\r?\n/)
  .filter((line) => /error TS\d+/.test(line))
  .filter((line) => {
    const p = line.replace(/\\/g, "/");
    return ENGINE_DIRS.some((dir) => p.startsWith(dir) || p.includes(`/${dir}`) || p.includes(dir));
  });

const count = errors.length;
if (process.argv.includes("--update")) {
  writeFileSync(BASELINE_FILE, `${count}\n`, "utf8");
  console.log(`engine strict baseline updated: ${count} error(s) → ${BASELINE_FILE}`);
  process.exit(0);
}

const baseline = existsSync(BASELINE_FILE) ? Number(readFileSync(BASELINE_FILE, "utf8").trim()) || 0 : null;
if (baseline === null) {
  console.log(`engine strict: ${count} error(s) in engine dirs (no baseline yet — run with --update to record)`);
  process.exit(0);
}
if (count > baseline) {
  console.error(`engine strict FAILED: ${count} error(s) > baseline ${baseline}`);
  for (const line of errors.slice(0, 25)) console.error(`  ${line}`);
  process.exit(1);
}
console.log(`engine strict: clean (${count} ≤ baseline ${baseline})`);
