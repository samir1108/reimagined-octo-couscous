// ─────────────────────────────────────────────────────────────────────────────
//  PUBLISHER — ambient-atmospheres.html
//  Concatenates the ambient engine source and appends the shell bridge so the
//  frame posts `conscious-ambient:ready` on boot and accepts `boot` commands.
//  Run: node scripts/publish-ambient.mjs
// ─────────────────────────────────────────────────────────────────────────────

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(here, "..");
const SOURCE = path.join(root, "src", "components", "session-shell", "ambient", "engine.html");
const TARGET = path.join(root, "public", "ambient-atmospheres.html");

/** Bridge fragment injected before the engine's own IIFE closes. */
const BRIDGE = `
/* ---- session-shell bridge ---------------------------------------------- */
(function(){
  'use strict';
  var api = window.ConsciousAmbient;
  if(!api) return;
  // The engine already handles scene/theme/volume/mute messages itself.
  // This bridge adds the one thing a host shell needs: a readiness signal.
  function announce(){
    try{
      if(window.parent && window.parent !== window){
        window.parent.postMessage(
          { type:'conscious-ambient:ready', scene: api.scene },
          '*'
        );
      }
    }catch(e){}
  }
  setTimeout(announce, 300);
  setTimeout(announce, 1200);
})();
`;

function main() {
  if (!fs.existsSync(SOURCE)) {
    console.error("[publish-ambient] missing source:", SOURCE);
    console.error("Place the ambient engine HTML at src/components/session-shell/ambient/engine.html");
    process.exit(1);
  }

  const html = fs.readFileSync(SOURCE, "utf8");
  if (html.includes("conscious-ambient:ready")) {
    console.warn("[publish-ambient] source already contains the bridge; skipping injection");
    fs.mkdirSync(path.dirname(TARGET), { recursive: true });
    fs.writeFileSync(TARGET, html, "utf8");
    console.log("[publish-ambient] copied ->", path.relative(root, TARGET));
    return;
  }

  // Inject just before the engine's closing script tag.
  const marker = "</script>";
  const lastIndex = html.lastIndexOf(marker);
  if (lastIndex === -1) {
    console.error("[publish-ambient] no closing </script> tag found in source");
    process.exit(1);
  }

  const patched = `${html.slice(0, lastIndex)}${BRIDGE}${html.slice(lastIndex)}`;
  fs.mkdirSync(path.dirname(TARGET), { recursive: true });
  fs.writeFileSync(TARGET, patched, "utf8");
  console.log("[publish-ambient] published ->", path.relative(root, TARGET), `(${patched.length} bytes)`);
}

main();