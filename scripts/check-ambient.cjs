const { execSync } = require("child_process");
const fs = require("fs");

// Full project typecheck, then report only errors in the files we touched.
const tmp = process.env.TEMP + "\\ambient-tsc.txt";
try {
  execSync("npx tsc -p tsconfig.app.json --noEmit", { stdio: "pipe", timeout: 600000 });
} catch (e) {
  fs.writeFileSync(tmp, (e.stdout || "").toString(), "utf8");
}
const out = fs.existsSync(tmp) ? fs.readFileSync(tmp, "utf8") : "";
const targets = [
  "AmbientAtmospheres.tsx",
  "ambientBridge.ts",
  "ambientEngineContract.ts",
  "ambient\\index.ts",
  "UniversalSessionShell.tsx",
];
const lines = out.split(/\r?\n/).filter((l) => targets.some((t) => l.includes(t)));
if (lines.length === 0) console.log("No type errors in touched files.");
else { console.log("Errors in touched files:"); lines.forEach((l) => console.log(l)); }