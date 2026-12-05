const fs = require("fs");
const path = "public/ambient-atmospheres.html";
const s = fs.readFileSync(path, "utf8");

console.log("bytes:", s.length);
console.log("has canvas#stage:", s.includes('id="stage"'));
console.log("script open tags:", (s.match(/<script>/g) || []).length);
console.log("script close tags:", (s.match(/<\/script>/g) || []).length);
console.log("mixArr defs:", (s.match(/function mixArr/g) || []).length);
console.log("RGBHEX defs:", (s.match(/function RGBHEX/g) || []).length);
console.log("Noise defs:", (s.match(/const Noise=/g) || []).length);
console.log("SCENES.push count:", (s.match(/SCENES\.push/g) || []).length);
console.log("has CONSCIOUS MESH:", s.includes("CONSCIOUS MESH"));
console.log("has STILL WATER:", s.includes("STILL WATER"));

// Extract the last <script>...</script> body and check it parses as JS.
const start = s.lastIndexOf("<script>");
const end = s.lastIndexOf("</script>");
const body = s.slice(start + 8, end);
fs.writeFileSync("scripts/.engine-script.js", body, "utf8");
try {
  new Function(body);
  console.log("ENGINE SCRIPT: parses OK");
} catch (e) {
  console.log("ENGINE SCRIPT PARSE ERROR:", e.message);
}
