import { describe, expect, it } from "vitest";
import {
  CORE_STEP_WIDGETS,
  CORE_WIDGET_DEFAULTS,
} from "@/lib/session-shell/widgets/authoredCatalog";
import { WIDGET_OVERRIDES } from "@/lib/session-shell/widgets/authoredRich";
import { FAMILY_META, type StepWidgetDefinition, type WidgetEngine, type WidgetFamily } from "@/lib/session-shell/widgets/types";

const ENGINES = new Set<string>([
  "timer", "breath", "breath_hold", "observation", "body_map", "inquiry", "selection",
  "rating", "jap", "audio", "visualization", "experiment", "reflection", "emotion",
  "intention", "writing", "checklist", "guided", "ambient", "chat",
]);

const OBSERVATION_FOCUS = new Set(["thoughts", "emotions", "sensations", "sounds", "breath", "open"]);
const BREATH_PATTERNS = new Set(["natural", "box", "4-7-8", "coherent"]);

const OVERRIDE_ENGINES = new Set<string>(
  Object.entries(WIDGET_OVERRIDES).flatMap(([, v]) => (v.engine ? [v.engine] : [])),
);

describe("authored widget catalog", () => {
  it("registers a unique id for every row", () => {
    const ids = CORE_STEP_WIDGETS.map((w) => w.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids.length).toBeGreaterThan(250);
  });

  it("only uses known families and engines", () => {
    for (const w of CORE_STEP_WIDGETS) {
      expect(ENGINES.has(w.engine), `${w.id}: ${w.engine}`).toBe(true);
      expect(FAMILY_META[w.family], `${w.id}: ${w.family}`).toBeTruthy();
    }
  });

  it("keeps a valid default for every family", () => {
    for (const family of Object.keys(CORE_WIDGET_DEFAULTS) as WidgetFamily[]) {
      expect(CORE_STEP_WIDGETS.some((w) => w.id === CORE_WIDGET_DEFAULTS[family]), family).toBe(true);
    }
  });

  it("never leaves a widget without a config object", () => {
    for (const w of CORE_STEP_WIDGETS) {
      expect(w.config, w.id).toBeTypeOf("object");
      expect(Object.keys(w.config).length, `${w.id} needs a config`).toBeGreaterThan(0);
    }
  });

  it("never uses exclamation marks or score language in copy", () => {
    for (const w of CORE_STEP_WIDGETS) {
      const blob = `${w.label} ${w.description} ${w.note ?? ""}`;
      expect(blob.includes("!"), `${w.id} uses an exclamation mark`).toBe(false);
      expect(/streak|beat your|level up/i.test(blob), `${w.id} uses gamified language`).toBe(false);
    }
  });

  it("gives every override a widget to land on", () => {
    const ids = new Set(CORE_STEP_WIDGETS.map((w) => w.id));
    for (const id of Object.keys(WIDGET_OVERRIDES)) {
      expect(ids.has(id), `override ${id} has no widget`).toBe(true);
    }
  });
});

describe("wave 1 · stillness and breath are fully coded", () => {
  const wave1 = CORE_STEP_WIDGETS.filter(
    (w) => (w.family === "stillness" || w.family === "breath") && WIDGET_OVERRIDES[w.id],
  );

  it("covers every stillness and breath widget", () => {
    const total = CORE_STEP_WIDGETS.filter((w) => w.family === "stillness" || w.family === "breath").length;
    expect(wave1.length).toBe(total);
    expect(wave1.length).toBeGreaterThanOrEqual(55);
  });

  it("keeps selection choices specific instead of default yes/no", () => {
    for (const w of wave1.filter((x) => x.engine === "selection")) {
      const options = w.config.options as { id: string; label: string }[] | undefined;
      expect(options && options.length >= 2, w.id).toBe(true);
      expect(options?.some((o) => o.label === "Yes") || options?.some((o) => o.label === "No"), w.id).toBe(false);
    }
  });

  it("keeps observation focus and categories specific", () => {
    for (const w of wave1.filter((x) => x.engine === "observation")) {
      expect(OBSERVATION_FOCUS.has(String(w.config.focus)), `${w.id}: ${w.config.focus}`).toBe(true);
      const categories = w.config.categories as string[] | undefined;
      if (categories && categories.length) {
        expect([...new Set(categories)].length, `${w.id} dedupes categories`).toBe(categories.length);
      }
    }
  });

  it("keeps breath patterns inside the supported set", () => {
    for (const w of wave1.filter((x) => x.engine === "breath")) {
      expect(BREATH_PATTERNS.has(String(w.config.pattern)), `${w.id}: ${w.config.pattern}`).toBe(true);
      const inTotal = Number(w.config.inhaleSeconds ?? 0) + Number(w.config.holdSeconds ?? 0) + Number(w.config.exhaleSeconds ?? 0) + Number(w.config.pauseSeconds ?? 0);
      expect(inTotal, `${w.id} has a phase length`).toBeGreaterThan(0);
    }
  });

  it("keeps hold practices with rounds and a safety note", () => {
    for (const w of wave1.filter((x) => x.engine === "breath_hold")) {
      expect(Number(w.config.rounds), w.id).toBeGreaterThan(0);
      expect(w.note, `${w.id} needs a safety note`).toBeTruthy();
    }
  });

  it("keeps guided phases with cues that match their length", () => {
    for (const w of wave1.filter((x) => x.engine === "guided")) {
      const phases = (w.config.phases ?? []) as { label: string; seconds: number; cue: string }[];
      expect(phases.length, w.id).toBeGreaterThan(0);
      const total = phases.reduce((sum, p) => sum + p.seconds, 0);
      expect(total, `${w.id} phases drift from durationSeconds`).toBe(w.durationSeconds);
      expect(phases.every((p) => p.label && p.cue), `${w.id} phases have labels and cues`).toBe(true);
    }
  });

  it("keeps rating scales labelled", () => {
    for (const w of wave1.filter((x) => x.engine === "rating")) {
      expect(w.config.prompt, w.id).toBeTruthy();
      expect(Object.keys((w.config.labels ?? {}) as object).length, `${w.id} labels its scale`).toBeGreaterThan(0);
    }
  });
});

describe("wave 2 · body and heart are fully coded", () => {
  const wave2 = CORE_STEP_WIDGETS.filter(
    (w) => (w.family === "body" || w.family === "heart") && WIDGET_OVERRIDES[w.id],
  );

  it("covers every body and heart widget", () => {
    const total = CORE_STEP_WIDGETS.filter((w) => w.family === "body" || w.family === "heart").length;
    expect(wave2.length).toBe(total);
    expect(wave2.length).toBeGreaterThanOrEqual(40);
  });

  it("spreads body across more than one engine", () => {
    const engines = new Set(wave2.filter((w) => w.family === "body").map((w) => w.engine));
    expect(engines.size, `body engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(5);
  });

  it("spreads heart across more than one engine", () => {
    const engines = new Set(wave2.filter((w) => w.family === "heart").map((w) => w.engine));
    expect(engines.size, `heart engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(5);
  });

  it("keeps emotional safety notes where the practice can open something", () => {
    const risky = new Set([
      "emotion_grief_space", "emotion_self_forgiveness", "emotion_anger_pause",
      "emotion_sadness_support", "emotion_release_boundary",
    ]);
    for (const id of risky) {
      const w = CORE_STEP_WIDGETS.find((x) => x.id === id);
      expect(w?.note, `${id} needs a safety note`).toBeTruthy();
    }
  });

  it("keeps body practice inside the consent rules", () => {
    for (const w of wave2.filter((x) => x.family === "body")) {
      if (w.engine === "guided") {
        const phases = (w.config.phases ?? []) as { label: string; seconds: number; cue: string }[];
        expect(phases.length, w.id).toBeGreaterThan(0);
        expect(phases.reduce((s, p) => s + p.seconds, 0), `${w.id} phases drift from durationSeconds`).toBe(w.durationSeconds);
      }
      if (w.id === "body_stretch" || w.id === "body_tension") {
        expect(w.note, `${w.id} needs a consent note`).toBeTruthy();
      }
    }
  });

  it("keeps metta and gratitude practices as guided scripts, not templates", () => {
    const metta = CORE_STEP_WIDGETS.filter((w) =>
      ["emotion_self_metta", "emotion_friend_metta", "emotion_stranger_metta"].includes(w.id),
    );
    expect(metta.length).toBe(3);
    for (const w of metta) {
      expect(w.engine).toBe("guided");
      const phases = w.config.phases as { label: string; seconds: number; cue: string }[];
      expect(phases.some((p) => p.cue.includes("May ")), `${w.id} carries the phrases`).toBe(true);
    }
  });
});

describe("wave 3 · mind is fully coded", () => {
  const wave3 = CORE_STEP_WIDGETS.filter((w) => w.family === "mind");

  it("covers every mind widget", () => {
    expect(wave3.length).toBe(60);
    expect(wave3.every((w) => WIDGET_OVERRIDES[w.id])).toBe(true);
  });

  it("spreads mind across more than one engine", () => {
    const engines = new Set(wave3.map((w) => w.engine));
    expect(engines.size, `mind engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(5);
  });

  it("gives every inquiry a question worth sitting with", () => {
    for (const w of wave3.filter((x) => x.engine === "inquiry")) {
      expect(String(w.config.question ?? ""), w.id).toMatch(/\?$/);
      expect(Number(w.config.contemplationSeconds), w.id).toBeGreaterThan(0);
    }
  });

  it("gives every reflection at least two guided questions", () => {
    for (const w of wave3.filter((x) => x.engine === "reflection")) {
      const qs = (w.config.guidedQuestions ?? []) as string[];
      expect(qs.length, w.id).toBeGreaterThanOrEqual(2);
      expect(new Set(qs).size, w.id).toBe(qs.length);
    }
  });

  it("gives every writing practice prompts that are not the raw instruction", () => {
    for (const w of wave3.filter((x) => x.engine === "writing")) {
      const prompts = (w.config.prompts ?? []) as string[];
      expect(prompts.length, w.id).toBeGreaterThan(0);
      const first = prompts[0];
      expect(first !== w.description, `${w.id} rewrites the instruction into prompts`).toBe(true);
      expect(first.length, w.id).toBeGreaterThan(4);
    }
  });

  it("keeps neti neti as a real ladder, not one phase", () => {
    const neti = wave3.find((w) => w.id === "neti_neti_attention");
    expect(neti?.engine).toBe("guided");
    const phases = (neti?.config.phases ?? []) as { label: string; seconds: number; cue: string }[];
    expect(phases.length).toBeGreaterThanOrEqual(4);
    expect(phases.reduce((s, p) => s + p.seconds, 0)).toBe(neti?.durationSeconds);
  });

  it("keeps checklists and ratings specific to their practice", () => {
    const checklist = wave3.filter((w) => w.engine === "checklist");
    expect(checklist.length).toBeGreaterThan(0);
    for (const w of checklist) {
      const items = (w.config.items ?? []) as string[];
      expect(items.length, w.id).toBeGreaterThanOrEqual(2);
    }
    for (const w of wave3.filter((x) => x.engine === "rating")) {
      expect(Object.keys((w.config.labels ?? {}) as object).length, `${w.id} labels its scale`).toBeGreaterThan(0);
    }
  });
});

describe("wave 4 · devotion and sound are fully coded", () => {
  const wave4 = CORE_STEP_WIDGETS.filter((w) => w.family === "devotion" || w.family === "sound");

  it("covers every devotion and sound widget", () => {
    expect(wave4.length).toBe(40);
    expect(wave4.every((w) => WIDGET_OVERRIDES[w.id])).toBe(true);
  });

  it("spreads devotion across more than one engine", () => {
    const engines = new Set(wave4.filter((w) => w.family === "devotion").map((w) => w.engine));
    expect(engines.size, `devotion engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(3);
  });

  it("keeps mala counts and phrases specific", () => {
    const counts = wave4.filter((w) => w.engine === "jap").map((w) => Number(w.config.targetCount));
    expect(counts.every((c) => c > 0), "japa counts are positive").toBe(true);
    expect(new Set(counts).size, "japa counts vary").toBeGreaterThan(2);
    for (const w of wave4.filter((x) => x.engine === "jap")) {
      expect(typeof w.config.mantra === "string", `${w.id} has a phrase`).toBe(true);
    }
  });

  it("lets the custom phrase widget actually accept a phrase", () => {
    const custom = wave4.find((w) => w.id === "japa_custom");
    expect(custom?.config.allowCustomMantra).toBe(true);
    const others = wave4.filter((w) => w.id !== "japa_custom" && w.config.allowCustomMantra);
    expect(others.length).toBe(0);
  });

  it("keeps every sound practice inside the observation focus set", () => {
    for (const w of wave4.filter((x) => x.engine === "observation")) {
      expect(OBSERVATION_FOCUS.has(String(w.config.focus)), `${w.id}: ${w.config.focus}`).toBe(true);
    }
  });

  it("keeps breath-paired japa free of holds", () => {
    const paired = wave4.find((w) => w.id === "japa_breath");
    expect(paired?.engine).toBe("guided");
    expect(paired?.note).toMatch(/hold/i);
  });

  it("keeps imagery and visualization scripts as timed scripts", () => {
    for (const w of wave4.filter((x) => x.engine === "visualization")) {
      const script = (w.config.script ?? []) as { text: string; durationSeconds: number }[];
      expect(script.length, w.id).toBeGreaterThan(1);
      expect(script.reduce((s, p) => s + p.durationSeconds, 0), `${w.id} script drifts from durationSeconds`).toBe(w.durationSeconds);
    }
  });
});

describe("wave 5 · movement and sleep are fully coded", () => {
  const wave5 = CORE_STEP_WIDGETS.filter((w) => w.family === "movement" || w.family === "sleep");

  it("covers every movement and sleep widget", () => {
    expect(wave5.length).toBe(40);
    expect(wave5.every((w) => WIDGET_OVERRIDES[w.id])).toBe(true);
  });

  it("spreads movement across more than one engine", () => {
    const engines = new Set(wave5.filter((w) => w.family === "movement").map((w) => w.engine));
    expect(engines.size, `movement engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(4);
  });

  it("spreads sleep across more than one engine", () => {
    const engines = new Set(wave5.filter((w) => w.family === "sleep").map((w) => w.engine));
    expect(engines.size, `sleep engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(4);
  });

  it("keeps every movement phase sum inside its duration", () => {
    for (const w of wave5.filter((x) => x.engine === "guided")) {
      const phases = (w.config.phases ?? []) as { label: string; seconds: number; cue: string }[];
      expect(phases.length, w.id).toBeGreaterThan(0);
      expect(phases.reduce((s, p) => s + p.seconds, 0), `${w.id} phases drift from durationSeconds`).toBe(w.durationSeconds);
    }
  });

  it("keeps walking and balance practices safe by construction", () => {
    const walk = wave5.find((w) => w.id === "move_mindful_walk");
    expect(walk?.note).toMatch(/path|floor|walking/i);
    const sound = wave5.find((w) => w.id === "move_walk_sound");
    expect(sound?.note).toMatch(/safety|floor|attention/i);
    for (const id of ["move_balance_option", "move_tai_chi_shift", "move_neck_check", "body_stretch"]) {
      const w = wave5.find((x) => x.id === id);
      if (!w) continue;
      expect(w.note, `${id} needs a safety note`).toBeTruthy();
    }
  });

  it("keeps sleep practices free of pacing and holds", () => {
    const restBreath = wave5.find((w) => w.id === "rest_breath");
    expect(restBreath?.engine).toBe("observation");
    expect(restBreath?.note).toMatch(/no pacing|no holds|no counting/i);
    // Breath holds are the risk; "hold a chair" and "pause at the edge" are movement cues.
    for (const w of wave5.filter((x) => x.family === "sleep" && x.engine === "guided")) {
      const blob = JSON.stringify(w.config.phases).toLowerCase();
      expect(/(hold|holds)\s+(your|the)\s+breath|breath\s+hold|deeper|pace the breath/.test(blob), `${w.id} tells the reader to hold or pace the breath`).toBe(false);
    }
  });

  it("keeps rest_thought_parking a scheduling practice, not a solution", () => {
    const w = wave5.find((x) => x.id === "rest_thought_parking");
    expect(w?.engine).toBe("writing");
    expect(w?.note).toMatch(/tonight|park/i);
    const prompts = (w?.config.prompts ?? []) as string[];
    expect(prompts.some((p) => /when/i.test(p)), "asks when it will be picked up").toBe(true);
  });
});

describe("wave 6 · integration and relational are fully coded", () => {
  const wave6 = CORE_STEP_WIDGETS.filter((w) => w.family === "integration" || w.family === "relational");

  it("covers every integration and relational widget", () => {
    expect(wave6.length).toBe(60);
    expect(wave6.every((w) => WIDGET_OVERRIDES[w.id])).toBe(true);
  });

  it("spreads integration across more than one engine", () => {
    const engines = new Set(wave6.filter((w) => w.family === "integration").map((w) => w.engine));
    expect(engines.size, `integration engines: ${[...engines].join(", ")}`).toBeGreaterThanOrEqual(4);
  });

  it("keeps every action practice time-bound or bounded", () => {
    for (const w of wave6.filter((x) => x.family === "integration" && x.id.startsWith("action_"))) {
      const blob = `${w.description} ${w.note ?? ""} ${JSON.stringify(w.config)}`;
      expect(/now|today|beyond|minutes|interval|at |begin|start|stop|two-minute/i.test(blob), `${w.id} names a bound`).toBe(true);
    }
  });

  it("keeps repair and apology practices free of demanded outcomes", () => {
    for (const id of ["action_repair", "conversation_repair", "conversation_apology"]) {
      const w = wave6.find((x) => x.id === id);
      expect(w?.note, `${id} needs a no-required-response note`).toBeTruthy();
      expect(w?.note).toMatch(/not required|not require|owed|description, not a negotiation/i);
    }
  });

  it("keeps relational writing prompts distinct and plural where the practice needs a sequence", () => {
    for (const w of wave6.filter((x) => x.family === "relational" && x.engine === "writing")) {
      const prompts = (w.config.prompts ?? []) as string[];
      expect(prompts.length, w.id).toBeGreaterThan(0);
      expect(new Set(prompts).size, `${w.id} has distinct prompts`).toBe(prompts.length);
    }
  });

  it("keeps consent, privacy, and close choices opt-outable", () => {
    for (const id of ["integration_privacy", "integration_close", "integration_skip_reason", "conversation_consent"]) {
      const w = wave6.find((x) => x.id === id);
      expect(w?.engine, `${w.id} should be a choice`).toBe("selection");
      const options = (w?.config.options ?? []) as { label: string }[];
      expect(options.length, `${w.id} needs options`).toBeGreaterThan(1);
    }
    const nothing = (wave6.find((x) => x.id === "integration_privacy")?.config.options ?? []) as { label: string }[];
    expect(nothing.some((o) => /nothing/i.test(o.label)), "privacy allows saving nothing").toBe(true);
  });
});

describe("the curated catalog is complete", () => {
  it("has an override for every one of the 300 widgets", () => {
    const without = CORE_STEP_WIDGETS.filter((w) => !WIDGET_OVERRIDES[w.id]);
    expect(without.length, `missing: ${without.map((w) => w.id).join(", ")}`).toBe(0);
  });

  it("ships 300 widgets, none on a chat engine", () => {
    expect(CORE_STEP_WIDGETS).toHaveLength(300);
    for (const w of CORE_STEP_WIDGETS) {
      expect(w.engine, w.id).not.toBe("chat");
      expect(w.config && Object.keys(w.config).length, `${w.id} has a real config`).toBeGreaterThan(0);
    }
  });

  it("gives every family a default that actually resolves", () => {
    const packs = new Set(CORE_STEP_WIDGETS.map((w) => w.family));
    for (const [family, id] of Object.entries(CORE_WIDGET_DEFAULTS)) {
      const w = CORE_STEP_WIDGETS.find((x) => x.id === id);
      expect(w, `${family}: ${id}`).toBeTruthy();
      // Families that have no pack of their own borrow a curated widget from a
      // neighbouring family; the borrow has to be deliberate and documented.
      if (packs.has(family as WidgetFamily)) {
        expect(w?.family, `${family}: ${id} stays in family`).toBe(family);
      }
    }
  });
});

describe("wave 1 override hygiene", () => {
  it("overrides one engine at most and never an unknown engine", () => {
    for (const engine of OVERRIDE_ENGINES) {
      expect(ENGINES.has(engine), String(engine)).toBe(true);
    }
  });

  it("gives every overridden widget a config deeper than one key", () => {
    for (const [id, override] of Object.entries(WIDGET_OVERRIDES)) {
      if (override.config === undefined) continue;
      const phases = override.config.phases as unknown[] | undefined;
      if (phases && phases.length >= 2) continue;
      expect(Object.keys(override.config).length, `${id} config is too thin`).toBeGreaterThan(1);
    }
  });

  it("keeps practice lengths in the supported window", () => {
    for (const w of CORE_STEP_WIDGETS) {
      expect(w.durationSeconds, w.id).toBeGreaterThanOrEqual(45);
      expect(w.durationSeconds, w.id).toBeLessThanOrEqual(1800);
      const def: StepWidgetDefinition = w;
      expect(typeof def.label === "string" && def.label.length > 0, w.id).toBe(true);
    }
  });
});