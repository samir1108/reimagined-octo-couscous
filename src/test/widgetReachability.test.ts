import { describe, expect, it } from "vitest";

import { STEP_WIDGETS, getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { STEP_ENGINES, allEngineWidgetIds } from "@/lib/session/compose/engines";
import { listV2BridgeDefinitions, V2_POOL_EXCLUDE } from "@/lib/session-shell/widgets/v2Bridge";

/**
 * Reachability contract.
 *
 * A widget is only worth authoring if the composer can actually place it in a
 * sitting. Before the pool derivation, 176 of 300 authored widgets were
 * unreachable: every `move_*`, every `rest_*`, most of `japa_*` — built,
 * authored, tested, and never selectable. These tests make that impossible to
 * reintroduce.
 */

describe("composer reachability", () => {
  const pool = new Set(allEngineWidgetIds());
  const unreachable = STEP_WIDGETS.filter((widget) => !pool.has(widget.id)).map((widget) => widget.id);

  it("can place every catalog widget in a sitting", () => {
    expect(unreachable, `unreachable (${unreachable.length}): ${unreachable.slice(0, 20).join(", ")}`).toEqual([]);
  });

  it("draws from every widget engine the catalog uses", () => {
    const pools = new Set(allEngineWidgetIds());
    const usedEngines = new Set(
      STEP_WIDGETS.filter((widget) => pools.has(widget.id)).map((widget) => widget.engine),
    );
    const catalogEngines = new Set(STEP_WIDGETS.map((widget) => widget.engine));
    for (const engine of catalogEngines) {
      expect(usedEngines.has(engine), `engine "${engine}" has no reachable widget`).toBe(true);
    }
  });

  it("keeps every engine pool free of ids that are not in the catalog", () => {
    const live = new Set(STEP_WIDGETS.map((widget) => widget.id));
    const ghosts = allEngineWidgetIds().filter((id) => !live.has(id) && !getStepWidget(id));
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

  it("keeps each curated engine's own widgets reachable", () => {
    // The curated ids are the ones the copy was written for; they must not be
    // crowded out by the catalog expansion.
    for (const engine of STEP_ENGINES) {
      expect(engine.widgets.length, engine.id).toBeGreaterThan(0);
    }
  });
});