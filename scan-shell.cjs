const fs = require("fs");
const s = fs.readFileSync("src/components/session-shell/AmbientLayer.tsx", "utf8").split("\n");
s.forEach((l, i) => {
  if (/return \(|className=|<canvas|fixed |absolute |z-\[|inset-0/.test(l)) {
    console.log((i + 1) + ": " + l.trim().slice(0, 130));
  }
});