import { STEP_WIDGETS } from "./catalog";
import { listV2BridgeDefinitions, getV2BridgeDefinition } from "./v2Bridge";
import type { StepWidgetDefinition, WidgetFamily } from "./types";

const V2_CHOICES = listV2BridgeDefinitions();

export type WidgetChoiceFamily = WidgetFamily | "all";
export type WidgetChoiceEngine = string | "all";

export interface WidgetChoiceFilter {
  query?: string;
  family?: WidgetChoiceFamily;
  engine?: WidgetChoiceEngine;
}

/** Every practice the reader can choose from, grouped by family then name. */
export function listWidgetChoices(): StepWidgetDefinition[] {
  return [...STEP_WIDGETS, ...V2_CHOICES].sort((a, b) => {
    if (a.family !== b.family) return a.family.localeCompare(b.family);
    return a.label.localeCompare(b.label);
  });
}

export function filterWidgetChoices(filter: WidgetChoiceFilter = {}): StepWidgetDefinition[] {
  const query = (filter.query ?? "").trim().toLowerCase();
  const family = filter.family ?? "all";
  const engine = filter.engine ?? "all";

  return listWidgetChoices().filter((widget) => {
    if (family !== "all" && widget.family !== family) return false;
    if (engine !== "all" && widget.engine !== engine) return false;
    if (!query) return true;
    const haystack = `${widget.label} ${widget.id} ${widget.engine} ${widget.family} ${widget.description}`.toLowerCase();
    return haystack.includes(query);
  });
}

export function findWidgetChoice(id: string | null | undefined): StepWidgetDefinition | null {
  if (!id) return null;
  return STEP_WIDGETS.find((widget) => widget.id === id) ?? getV2BridgeDefinition(id);
}

export function widgetChoiceFamilies(): WidgetFamily[] {
  return [...new Set([...STEP_WIDGETS, ...V2_CHOICES].map((widget) => widget.family))].sort();
}

export function widgetChoiceEngines(): string[] {
  return [...new Set([...STEP_WIDGETS, ...V2_CHOICES].map((widget) => widget.engine))].sort();
}