const fs = require("fs");
const s = fs.readFileSync("public/ambient-atmospheres.html", "utf8");
for (const needle of [
  "addEventListener('message'",
  'addEventListener("message"',
  "conscious-ambient:ready",
  "function setScene",
  "setScene(id)",
  "setTheme(",
  "setVolume(",
]) {
  console.log(needle, "->", s.includes(needle));
}
// show any line containing 'message' handler
s.split("\n").forEach((l, i) => {
  if (l.includes("addEventListener") && l.includes("message")) console.log("HANDLER", i + 1, l.trim().slice(0, 120));
});