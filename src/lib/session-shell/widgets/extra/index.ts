import type { WidgetRow } from "./row";
import { STILLNESS_WIDGETS, BREATH_WIDGETS, BODY_WIDGETS } from "./stillnessBreathBody";
import { HEART_WIDGETS, MIND_WIDGETS, SHADOW_WIDGETS } from "./heartMindShadow";
import { DEVOTION_WIDGETS, SOUND_WIDGETS, MOVEMENT_WIDGETS } from "./devotionSoundMovement";
import { ENERGY_WIDGETS, NATURE_WIDGETS, FOCUS_WIDGETS } from "./energyNatureFocus";
import {
  SLEEP_WIDGETS,
  INTEGRATION_WIDGETS,
  RELATIONAL_WIDGETS,
  CHALLENGE_WIDGETS,
} from "./sleepIntegrationRelationalChallenge";

export type { WidgetRow, WidgetIntensity } from "./row";

/**
 * Expansion pack for the practice catalog.
 *
 * Every entry is a declarative row: a step names `params.widgetId` and inherits
 * the engine, duration, copy, and completion payload. No new screens are needed
 * to add a practice, which is what keeps this list cheap to grow.
 */
export const EXTRA_WIDGET_ROWS: WidgetRow[] = [
  ...STILLNESS_WIDGETS,
  ...BREATH_WIDGETS,
  ...BODY_WIDGETS,
  ...HEART_WIDGETS,
  ...MIND_WIDGETS,
  ...SHADOW_WIDGETS,
  ...DEVOTION_WIDGETS,
  ...SOUND_WIDGETS,
  ...MOVEMENT_WIDGETS,
  ...ENERGY_WIDGETS,
  ...NATURE_WIDGETS,
  ...FOCUS_WIDGETS,
  ...SLEEP_WIDGETS,
  ...INTEGRATION_WIDGETS,
  ...RELATIONAL_WIDGETS,
  ...CHALLENGE_WIDGETS,
];
