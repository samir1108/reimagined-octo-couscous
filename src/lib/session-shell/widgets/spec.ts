/**
 * Declarative widget spec — the contract that lets AI compose any step.
 *
 * The runtime never needs a bespoke screen per practice. AI emits a spec
 * (`version`, `title`, `seconds`, ordered `blocks`, optional `safety`) and the
 * generic renderer turns it into a complete, accessible practice. Because the
 * block set is small but composable, a session can have any number of steps of
 * any shape without shipping new components.
 *
 * Validation is a hard gate: an invalid spec renders nothing and routes to the
 * catalog fallback, so a malformed generation can never show a broken screen.
 */

import { z } from "zod";

export const WIDGET_SPEC_VERSION = 1 as const;

export const widgetBlockSchema = z.discriminatedUnion("type", [
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("heading"),
    text: z.string().trim().min(1).max(120),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("paragraph"),
    text: z.string().trim().min(1).max(800),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("list"),
    items: z.array(z.string().trim().min(1).max(200)).min(1).max(12),
    ordered: z.boolean().optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("quote"),
    text: z.string().trim().min(1).max(400),
    attribution: z.string().trim().max(80).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("note"),
    text: z.string().trim().min(1).max(400),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("timer"),
    seconds: z.number().int().min(15).max(1800),
    prompt: z.string().trim().max(300).optional(),
    showOrb: z.boolean().optional(),
    bell: z.boolean().optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("breath"),
    pattern: z.enum(["natural", "box", "4-7-8", "coherent"]),
    seconds: z.number().int().min(30).max(1200),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("input"),
    inputType: z.enum(["text", "textarea"]),
    prompt: z.string().trim().min(1).max(400),
    placeholder: z.string().trim().max(160).optional(),
    minChars: z.number().int().min(0).max(2000).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("choice"),
    prompt: z.string().trim().min(1).max(400),
    allowMultiple: z.boolean().optional(),
    next: z.record(z.string(), z.union([z.string(), z.number()])).optional(),
    options: z
      .array(
        z.object({
          id: z.string().trim().min(1).max(40),
          label: z.string().trim().min(1).max(80),
          description: z.string().trim().max(200).optional(),
        }),
      )
      .min(2)
      .max(8),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("scale"),
    prompt: z.string().trim().min(1).max(400),
    min: z.number().int().min(0).max(99),
    max: z.number().int().min(1).max(100),
    step: z.number().int().min(1).max(10).optional(),
    labels: z.record(z.string(), z.string().trim().max(60)).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("voice"),
    prompt: z.string().trim().min(1).max(400),
    seconds: z.number().int().min(15).max(300).optional(),
    placeholder: z.string().trim().max(160).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("draw"),
    prompt: z.string().trim().min(1).max(400),
    seconds: z.number().int().min(15).max(600).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("constellation"),
    prompt: z.string().trim().min(1).max(400),
    people: z.array(z.string().trim().min(1).max(40)).min(2).max(8),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("timeline"),
    prompt: z.string().trim().min(1).max(400),
    days: z.number().int().min(3).max(14).optional(),
    labels: z.array(z.string().trim().min(1).max(20)).min(1).max(14).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("hold"),
    prompt: z.string().trim().max(400).optional(),
    seconds: z.number().int().min(3).max(60),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("sort"),
    prompt: z.string().trim().min(1).max(400),
    items: z.array(z.string().trim().min(1).max(60)).min(3).max(10),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("weather"),
    prompt: z.string().trim().min(1).max(400).optional(),
  }),
  z.object({
    id: z.string().trim().min(1).max(40).optional(),
    when: z.union([z.object({ block: z.string().trim().min(1).max(40), equals: z.union([z.string(), z.number()]) }), z.object({ afterSeconds: z.number().int().min(1).max(1800) })]).optional(),
    type: z.literal("figure"),
    figure: z.enum([
      "meditator",
      "mind-field",
      "body-outline",
      "breath-orb",
      "lotus",
      "witness-eye",
      "chakra-column",
      "moon",
      "flame",
      "mountain-path",
      "waves",
      "tree",
      "mandala",
      "two-souls",
      "cosmos",
      "sun-moon-dial",
    ]),
    caption: z.string().trim().max(120).optional(),
    tint: z.string().trim().max(20).optional(),
    /** Parts are tappable; the block gates until a part is selected. */
    interactive: z.boolean().optional(),
  }),
]);

export const widgetSpecSchema = z
  .object({
    version: z.literal(WIDGET_SPEC_VERSION),
    title: z.string().trim().min(1).max(120),
    subtitle: z.string().trim().max(200).optional(),
    seconds: z.number().int().min(15).max(1800),
    intensity: z.number().int().min(1).max(5).optional(),
    blocks: z.array(widgetBlockSchema).min(1).max(24),
    safety: z.string().trim().max(400).optional(),
  })
  .superRefine((spec, ctx) => {
    const ids = new Set<string>();
    spec.blocks.forEach((block, index) => {
      if (!("id" in block) || typeof block.id !== "string") return;
      if (ids.has(block.id)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "block ids must be unique",
          path: ["blocks", index, "id"],
        });
      }
      ids.add(block.id);
    });
    spec.blocks.forEach((block, index) => {
      if (block.type !== "choice" || !block.next) return;
      for (const raw of Object.values(block.next)) {
        if (typeof raw === "string" && !ids.has(raw)) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: `branch target "${raw}" does not name a block`,
            path: ["blocks", index, "next"],
          });
        }
      }
    });
    spec.blocks.forEach((block, index) => {
      const gate = "when" in block ? block.when : undefined;
      if (gate && "block" in gate && !ids.has(gate.block)) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: `condition names unknown block "${gate.block}"`,
          path: ["blocks", index, "when"],
        });
      }
    });
    spec.blocks.forEach((block, index) => {
      if (block.type === "scale" && block.min >= block.max) {
        ctx.addIssue({
          code: z.ZodIssueCode.custom,
          message: "scale min must be below max",
          path: ["blocks", index, "min"],
        });
      }
    });
  });

export type WidgetSpec = z.infer<typeof widgetSpecSchema>;
export type WidgetBlock = z.infer<typeof widgetBlockSchema>;

/**
 * Resolve where a choice leads, then walk forward past any conditional block
 * whose `when` gate is not satisfied. Sequential when nothing branches.
 */
export function nextBlockIndex(
  blocks: WidgetBlock[],
  index: number,
  choiceId?: string,
  answers?: Record<string, string | number | undefined>,
  elapsedSec = 0,
): number {
  const block = blocks[index];
  let next = Math.min(blocks.length - 1, index + 1);

  if (block && block.type === "choice" && block.next && choiceId && block.next[choiceId] !== undefined) {
    const target = block.next[choiceId];
    const targetIndex =
      typeof target === "number" ? target : blocks.findIndex((candidate) => "id" in candidate && candidate.id === target);
    if (targetIndex >= 0 && targetIndex < blocks.length) next = targetIndex;
  }

  while (next < blocks.length) {
    const candidate = blocks[next];
    const gate = candidate && "when" in candidate ? candidate.when : undefined;
    if (!gate) return next;
    if ("afterSeconds" in gate) {
      if (elapsedSec >= gate.afterSeconds) return next;
    } else if (answers?.[gate.block] === gate.equals) {
      return next;
    }
    next += 1;
  }
  return blocks.length - 1;
}

/** Never throws: a malformed generation is a null, not a broken screen. */
export function parseWidgetSpec(input: unknown): WidgetSpec | null {
  if (!input || typeof input !== "object") return null;
  const result = widgetSpecSchema.safeParse(input);
  return result.success ? result.data : null;
}

/** Total authored time in a spec, ignoring interaction-only blocks. */
export function specAuthoredSeconds(spec: WidgetSpec): number {
  const timed = spec.blocks.reduce((sum, block) => {
    if (block.type === "timer" || block.type === "breath") return sum + block.seconds;
    return sum;
  }, 0);
  return timed > 0 ? timed : spec.seconds;
}

/** The instruction shown in the rail before the reader begins. */
export function specSummary(spec: WidgetSpec): string {
  const paragraph = spec.blocks.find((b) => b.type === "paragraph");
  return spec.subtitle || (paragraph && paragraph.type === "paragraph" ? paragraph.text : spec.title);
}

/**
 * The contract text handed to the composer. Kept beside the schema so the
 * prompt and the validator can never drift apart.
 */
export const WIDGET_SPEC_CONTRACT = `When a step needs an interaction that no catalog widget covers, emit params.widgetSpec instead of params.widgetId:
{
  "version": 1,
  "title": "short practice name",
  "subtitle": "one line, optional",
  "seconds": 60-1800,
  "intensity": 1-5,
  "blocks": [ ...1-24 blocks... ],
  "safety": "optional stop/consent line"
}
Blocks: heading{text}, paragraph{text}, list{items[],ordered?}, quote{text,attribution?}, note{text},
timer{seconds,prompt?,showOrb?,bell?}, breath{pattern:natural|box|4-7-8|coherent,seconds},
input{inputType:text|textarea,prompt,placeholder?,minChars?},
choice{prompt,allowMultiple?,options[{id,label,description?}] (2-8)},
scale{prompt,min:0,max:1-100,step?,labels?},
voice{prompt,seconds?,placeholder?},
draw{prompt,seconds?},
constellation{prompt,people[2-8]},
timeline{prompt,days? 3-14,labels?},
hold{seconds:3-60,prompt?} (press-and-hold attention anchor),
sort{prompt,items[3-10]} (order by truth — top is most true),
weather{prompt?} (build the inner climate as a live sky scene),
figure{figure:meditator|mind-field|body-outline|breath-orb|lotus|witness-eye|chakra-column|moon|flame|mountain-path|waves|tree|mandala|two-souls|cosmos|sun-moon-dial,caption?,tint?} (living SVG illustration that reacts to progress).
No exclamation marks. No streaks, scores, or gamified language. Always include a way to stop.`;

