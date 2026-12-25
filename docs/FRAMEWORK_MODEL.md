# ConsciousOS Framework Model — canonical scales (source of truth)

This file records how the framework document maps onto the code that is live.

## V-Level

| Surface | Scale |
|---|---|
| Framework document | Pre-awakening 0.1–0.3, then **V1–V21** across 7 bands |
| Stored band value (`src/lib/shared/vLevel.ts`) | **11 bands (0–10) × 3 micro-levels** (entering / deepening / mastery) |
| Canonical bridge (`src/lib/framework/vLevel21.ts`) | `vLevelFromValue(value)` maps 0–10 → pre 0.1–0.3 or V1–V21 deterministically |

- Bands: Awakening (V1–3), The Witness (V4–6), The Mirror (V7–9), The Gap (V10–12), The Dissolution (V13–15), Embodied Unity (V16–18), Living Realization (V19–21).
- V assessment shape: 7 sub-dimensions (thoughtAwareness, emotionalPresence, bodyAwareness, relationalClarity, situationalResponse, selfInquiryDepth, formIdentification) + 5 contexts (meditation, daily life, under stress, relationship, creative flow).
- The roadmap's older "100-level" line is legacy; the canonical scale is V1–V21.

## H-Level

- **H-12 capacities** (`src/lib/framework/capacities.ts`): Awareness, Stillness, Presence, Inquiry, Equanimity, Compassion, Wisdom, Courage, Patience, Humility, Generosity, Dedication — 0–10, four stages (Recognition 0–2.5, Development 2.5–5, Stabilization 5–7.5, Mastery 7.5–10).
  Read from mapped dimensions of the 100-dimension Living Human Model; a capacity with no measured dimensions reads `null` (never invented).
- **H-Breadth** (`src/lib/intelligence/hLevel.ts`): 8 horizontal domains (cognitive, emotional, physical, relational, creative, social, spiritual, practical) — breadth, not capacities. Both coexist.

## Life Domains (9)

`src/lib/session/universe/lifeDomains.ts`: Work, Family, Health, Finances (`money`), Creativity, Spiritual (`spirituality`), Relationships, Social, Personal Growth (`inner_growth`).

## Consciousness Map (15 dimensions)

`src/lib/framework/consciousnessMap.ts` — every dimension carries a status:

- `measured` — read from evidence-backed model dimensions
- `self_report` — what the reader reported
- `inferred` — a synthesis (e.g. V-Level), never a measurement
- `not_yet` — defined in the framework, no model yet (chakra state, koshas state, gunas, pranas, samskaras, archetypes, frequency, integration index)

Live at `/app/consciousness-map`, linked from Library.
