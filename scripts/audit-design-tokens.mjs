/**
 * Design-token contrast audit (WCAG 2.x).
 * Reads the HSL triples from generated.css and checks key text pairs.
 * Run: node scripts/audit-design-tokens.mjs
 */
import fs from "fs";

const css = fs.readFileSync("src/design-system/tokens/generated.css", "utf8");
const tokens = {};
for (const m of css.matchAll(/--([a-zA-Z0-9-]+):\s*([0-9.]+)\s+([0-9.]+)%\s+([0-9.]+)%\s*;/g)) {
  tokens[m[1]] = [Number(m[2]), Number(m[3]), Number(m[4])];
}

function hslToRgb(h, s, l) {
  s /= 100;
  l /= 100;
  const k = (n) => (n + h / 30) % 12;
  const a = s * Math.min(l, 1 - l);
  const f = (n) => l - a * Math.max(-1, Math.min(k(n) - 3, Math.min(9 - k(n), 1)));
  return [f(0) * 255, f(8) * 255, f(4) * 255];
}
function lum(rgb) {
  const [r, g, b] = rgb.map((v) => {
    const c = v / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}
function contrast(a, b) {
  const l1 = lum(hslToRgb(...a));
  const l2 = lum(hslToRgb(...b));
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

const pairs = [
  ["foreground on background", "foreground", "background", 4.5],
  ["mutedForeground on background", "mutedForeground", "background", 4.5],
  ["cardForeground on card", "cardForeground", "card", 4.5],
  ["primaryForeground on primary", "primaryForeground", "primary", 4.5],
  ["secondaryForeground on secondary", "secondaryForeground", "secondary", 4.5],
  ["accentForeground on accent", "accentForeground", "accent", 4.5],
  ["destructiveForeground on destructive", "destructiveForeground", "destructive", 4.5],
];

let failed = 0;
console.log("Design token contrast audit\n");
for (const [label, fg, bg, min] of pairs) {
  if (!tokens[fg] || !tokens[bg]) {
    console.log(`? ${label}: missing tokens`);
    continue;
  }
  const ratio = contrast(tokens[fg], tokens[bg]);
  const ok = ratio >= min;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${ratio.toFixed(2)}:1 (min ${min})  ${label}`);
}

// Universe accents vs dark background should stay visible as large text / accents (>= 3:1).
const universe = {
  drishti: "#6ea8ff", prana: "#34d399", sakshi: "#a78bfa", deha: "#fbbf24", hridaya: "#f472b6",
  atma: "#fcd34d", sankalpa: "#fb923c", buddhi: "#22d3ee", karma: "#4ade80", rasa: "#e879f9",
  swapna: "#c084fc", lila: "#f9a8d4", smriti: "#93c5fd", pratyahara: "#a8a29e", dhyana: "#fde68a",
  viveka: "#facc15", vairagya: "#bae6fd", titiksha: "#f97316",
};
const hexToRgb = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const bgLum = lum(hslToRgb(...tokens.background));
console.log("\nUniverse accent visibility on background (min 3:1)");
for (const [id, hex] of Object.entries(universe)) {
  const ratio = (Math.max(lum(hexToRgb(hex)), bgLum) + 0.05) / (Math.min(lum(hexToRgb(hex)), bgLum) + 0.05);
  const ok = ratio >= 3;
  if (!ok) failed++;
  console.log(`${ok ? "PASS" : "FAIL"}  ${ratio.toFixed(2)}:1  ${id}`);
}

console.log(`\n${failed === 0 ? "All checks passed." : failed + " check(s) failed."}`);
process.exit(failed === 0 ? 0 : 1);
