#!/usr/bin/env node
/**
 * Orphan-module guard for the engine directories.
 *
 * Fails when an engine module has zero importers anywhere in src/ or supabase/
 * (excluding itself and tests). Keeps dead engines from silently piling up —
 * the F0 guard from docs/ENGINE_AUDIT_2026-12-31.md.
 *
 * Usage: node scripts/check-orphan-modules.mjs
 */
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join, basename } from "node:path";

const ROOTS = [
  "src/lib/intelligence",
  "src/lib/human",
  "src/lib/humanModel",
  "src/lib/mirrors",
  "src/lib/framework",
  "src/lib/knowledge",
  "src/lib/knowledgeGraph",
  "src/lib/knowledge-graph",
  "src/lib/needEngine",
  "src/lib/prescription",
  "src/lib/guide",
  "src/lib/session",
  "src/lib/session-shell",
  "src/lib/session/compose",
  "src/lib/user",
  "src/lib/consciousness",
];

const SKIP_NAMES = new Set(["index", "types"]);

function walk(dir, out = []) {
  let entries;
  try {
    entries = readdirSync(dir, { withFileTypes: true });
  } catch {
    return out;
  }
  for (const e of entries) {
    const p = join(dir, e.name);
    if (e.isDirectory()) walk(p, out);
    else if (e.name.endsWith(".ts") && !e.name.endsWith(".test.ts") && !e.name.endsWith(".d.ts")) out.push(p);
  }
  return out;
}

const candidates = ROOTS.filter((d) => {
  try {
    return statSync(d).isDirectory();
  } catch {
    return false;
  }
}).flatMap((d) => walk(d));

const allFiles = [];
function collect(dir) {
  for (const e of readdirSync(dir, { withFileTypes: true })) {
    const p = join(dir, e.name);
    if (e.isDirectory()) {
      if (e.name !== "node_modules") collect(p);
    } else if (/\.(ts|tsx)$/.test(e.name)) allFiles.push(p);
  }
}
collect("src");
collect("supabase");

const content = new Map(allFiles.map((p) => [p, readFileSync(p, "utf8")]));
const orphans = [];

for (const file of candidates) {
  const name = basename(file).replace(/\.ts$/, "");
  if (SKIP_NAMES.has(name)) continue;
  let refs = 0;
  for (const [p, c] of content) {
    if (p === file) continue;
    if (c.includes(`/${name}"`) || c.includes(`/${name}'`) || c.includes(`/${name}\``)) refs += 1;
  }
  if (refs === 0) orphans.push(file.replace(/\\/g, "/"));
}

if (orphans.length) {
  console.error(`orphan-module check FAILED: ${orphans.length} module(s) with zero importers`);
  for (const o of orphans) console.error(`  - ${o}`);
  process.exit(1);
}
console.log(`orphan-module check: clean (${candidates.length} engine modules wired)`);
