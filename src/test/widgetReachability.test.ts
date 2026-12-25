import { describe, expect, it } from "vitest";

import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { STEP_ENGINES, allEngineWidgetIds } from "@/lib/session/compose/engines";
import { listV2BridgeDefinitions, V2_POOL_EXCLUDE } from "@/lib/session-shell/widgets/v2Bridge";

/**
 * Reachability contract.
 *
 * Sessions use the atomic v2 widgets. Before the pool derivation, 176 of 300
 * authored widgets were unreachable: every `move_*`, every `rest_*`, most of
 * `japa_*` — built, authored, tested, and never selectable. These tests make
 * that impossible to reintroduce: every engine pool names only v2 widgets
 * (with the v1 curated pool as the documented fallback when a v2 pool is
 * ever empty), and every composer-eligible v2 widget is reachable.
 */

describe("composer reachability", () => {
  const pool = new Set(allEngineWidgetIds());

  it("offers only v2 widgets to the composer", () => {
    for (const id of pool) {
      expect(id.startsWith("v2:"), `engine names legacy widget "${id}"`).toBe(true);
    }
  });

  it("keeps every engine pool free of ids that are not in the catalog", () => {
    const ghosts = [...pool].filter((id) => !getStepWidget(id));
    expect(ghosts, `engine names missing widgets: ${ghosts.join(", ")}`).toEqual([]);
  });

  it("reaches every composer-eligible v2 widget", () => {
    const pools = new Set(allEngineWidgetIds());
    const missing = listV2BridgeDefinitions()
      .filter((def) => !V2_POOL_EXCLUDE.has(def.id.slice(3)))
      .filter((def) => !pools.has(def.id))
      .map((def) => def.id);
    expect(missing, `v2 widgets unreachable by the composer: ${missing.join(", ")}`).toEqual([]);
  });

  it("keeps every engine pool non-empty", () => {
    for (const engine of STEP_ENGINES) {
      expect(engine.widgets.length, engine.id).toBeGreaterThan(0);
    }
  });
});
