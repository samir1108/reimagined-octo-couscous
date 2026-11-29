/**
 * Shape of an expanded catalog row.
 *
 * Mirrors the internal `Row` in `../catalog.ts` so the expansion packs can be
 * authored in their own files and spread into the single `STEP_WIDGETS` list.
 * A widget is still just a catalog row: no new screens, no new engines.
 */

import type { WidgetConfig, WidgetEngine, WidgetFamily } from "../types";

export type WidgetIntensity = 1 | 2 | 3 | 4 | 5;

export interface WidgetRow {
  id: string;
  label: string;
  family: WidgetFamily;
  engine: WidgetEngine;
  seconds: number;
  intensity: WidgetIntensity;
  description: string;
  config?: WidgetConfig;
  tags?: string[];
  note?: string;
}
