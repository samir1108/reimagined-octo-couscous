import { writeFileSync } from "node:fs";
import { STEP_WIDGETS } from "../src/lib/session-shell/widgets/catalog.ts";

const byFamily = {};
for (const w of STEP_WIDGETS) {
  (byFamily[w.family] ||= []).push(w);
}

let md = "# Session Step Widgets (" + STEP_WIDGETS.length + ")\n\n";
md += "Grouped by family. Engine in parentheses.\n\n";

for (const family of Object.keys(byFamily).sort()) {
  const list = byFamily[family].sort((a,b) => a.label.localeCompare(b.label));
  md += "## " + family + " (" + list.length + ")\n\n";
  md += "| id | label | engine | min | intensity | description |\n";
  md += "|---|---|---|---|---|---|\n";
  for (const w of list) {
    md += `| \`${w.id}\` | ${w.label} | ${w.engine} | ${Math.max(1, Math.round(w.durationSeconds/60))} | ${w.intensity} | ${w.description} |\n`;
  }
  md += "\n";
}

writeFileSync("docs/widget-catalog.md", md);
console.log("wrote", STEP_WIDGETS.length);
