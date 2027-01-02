import { WIDGETS } from "@/lib/session-shell/widgets-v2/catalog";
import type { WidgetDef, WidgetFamily, WidgetInteraction } from "@/lib/session-shell/widgets-v2/types";
import type { CinematicStepKind } from "../types";
import { CinematicWidgetAdapter, type WidgetRegistryEntry } from "./adapter";

const FAMILY_KIND: Record<WidgetFamily, CinematicStepKind> = {
  arrival: "stillness",
  breath: "breath",
  attention: "stillness",
  body: "body",
  emotion: "release",
  inquiry: "inquiry",
  journal: "release",
  wisdom: "inquiry",
  devotion: "intention",
  sound: "stillness",
  relational: "inquiry",
  behavior: "intention",
  integration: "intention",
  creative: "release",
  meta: "stillness",
  signals: "body",
  consciousness: "stillness",
};

/** Families whose widgets own a timer/loop and can be paused safely. */
const PAUSE_FAMILIES = new Set<WidgetFamily>(["breath", "attention", "body", "sound", "signals"]);
/** Families and interactions that collect private written/spoken text. */
const PRIVATE_FAMILIES = new Set<WidgetFamily>(["journal", "inquiry", "emotion", "relational", "creative"]);
const PRIVATE_INTERACTIONS = new Set<WidgetInteraction>(["write", "voice", "inquiry"]);

export const ALL_CINEMATIC_KINDS: CinematicStepKind[] = [
  "stillness",
  "breath",
  "body",
  "inquiry",
  "release",
  "intention",
  "movement",
];

/** Widget-level overrides where the family mapping is not precise enough. */
const KIND_OVERRIDES: Record<string, CinematicStepKind> = {
  asana_flow: "movement",
  stretch_sequence: "movement",
  walking_session: "movement",
  dance_flow: "movement",
  tai_chi: "movement",
  step_counter: "movement",
  balance_check: "movement",
  progressive_relax: "movement",
};

export function kindForFamily(family: WidgetFamily): CinematicStepKind {
  return FAMILY_KIND[family] ?? "stillness";
}

export function kindForDef(def: Pick<WidgetDef, "id" | "family">): CinematicStepKind {
  return KIND_OVERRIDES[def.id] ?? kindForFamily(def.family);
}

export function supportsPauseFor(def: WidgetDef): boolean {
  return PAUSE_FAMILIES.has(def.family);
}

export function collectsPrivateTextFor(def: WidgetDef): boolean {
  return PRIVATE_INTERACTIONS.has(def.interaction) || PRIVATE_FAMILIES.has(def.family);
}

/** Build the metadata registry for every catalog widget. */
export function buildWidgetRegistry(
  widgets: WidgetDef[] = WIDGETS,
): Record<string, WidgetRegistryEntry> {
  const registry: Record<string, WidgetRegistryEntry> = {};
  for (const def of widgets) {
    registry[def.id] = {
      widgetId: def.id,
      kind: kindForDef(def),
      Adapter: CinematicWidgetAdapter,
      supportsPause: supportsPauseFor(def),
      collectsPrivateText: collectsPrivateTextFor(def),
    };
  }
  return registry;
}

export const WIDGET_REGISTRY: Record<string, WidgetRegistryEntry> = buildWidgetRegistry();

export function getWidgetRegistryEntry(widgetId: string): WidgetRegistryEntry | null {
  return WIDGET_REGISTRY[widgetId] ?? null;
}

export function registeredWidgetIds(): string[] {
  return Object.keys(WIDGET_REGISTRY);
}

/** Returns cinematic step kinds that have no registered widget to serve them. */
export function kindsWithNoWidget(ids: string[] = registeredWidgetIds()): CinematicStepKind[] {
  const served = new Set<CinematicStepKind>();
  for (const id of ids) {
    const entry = WIDGET_REGISTRY[id];
    if (entry) served.add(entry.kind);
  }
  return ALL_CINEMATIC_KINDS.filter((kind) => !served.has(kind));
}
