const fs = require("fs");
const files = fs.readdirSync("src/components/guide/widgets").filter((f) => f.endsWith(".tsx"));
for (const f of files) {
  const s = fs.readFileSync("src/components/guide/widgets/" + f, "utf8");
  const m = s.match(/(?:export function|export const)\s+(\w+)[^\n]*/);
  const spec = s.match(/spec:\s*(\w+)/);
  const kindLine = s.match(/kind:\s*"([a-z_]+)"/);
  console.log(
    f.replace(".tsx", "").padEnd(26) +
      " | export: " + (m ? m[1] : "?").padEnd(30) +
      " | specType: " + (spec ? spec[1] : "-").padEnd(22) +
      " | kind: " + (kindLine ? kindLine[1] : "-"),
  );
}