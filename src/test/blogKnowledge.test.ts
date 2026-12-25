import { describe, expect, it } from "vitest";

import {
  EMPTY_KNOWLEDGE,
  DOMAIN_ENGINES,
  DOMAIN_FAMILIES,
  knowledgeForText,
  knowledgeStats,
  relatedKnowledgeForArticle,
  withKnowledgeNote,
} from "@/lib/knowledge/blogGraph";
import { composeSessionDraft } from "@/lib/session/compose/architect";
import { scoreWidgetForContext } from "@/lib/session/compose/selection";
import type { SlotContext } from "@/lib/session/compose/types";
import { retrieveSession } from "@/lib/session/library/retrieval";
import { retrieveUniverseSession } from "@/lib/session/universe/expand";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";

/**
 * Blog → knowledge graph → session composer / retrieval.
 * Concepts come only from the canonical blog corpus; every matched intent
 * carries domains, engines, widget families, articles and a knowledge note.
 */

describe("blog knowledge graph", () => {
  it("is built from the canonical blog corpus", () => {
    const stats = knowledgeStats();
    expect(stats.concepts).toBeGreaterThan(400);
    expect(stats.articles).toBeGreaterThan(300);
    expect(stats.loops).toBeGreaterThan(100);
  });

  it("turns an intent into concepts, domains, engines, families and a note", () => {
    const k = knowledgeForText("I keep people-pleasing and need everyone's approval at work");
    expect(k.matched).toBe(true);
    expect(k.concepts.length).toBeGreaterThan(0);
    expect(k.conceptLabels.length).toBe(k.concepts.length);
    expect(k.domains.length).toBeGreaterThan(0);
    expect(k.engines.length).toBeGreaterThan(0);
    expect(k.families.length).toBeGreaterThan(0);
    expect(k.note).toMatch(/^Knowledge thread: /);
    expect(k.tokens.length).toBeGreaterThan(0);
    expect(withKnowledgeNote("This step opens the sitting.", k)).toContain("Knowledge thread:");
  });

  it("routes sleep language to sleep knowledge and unrelated text to empty", () => {
    const sleep = knowledgeForText("I cannot sleep at night — insomnia and racing thoughts");
    expect(sleep.matched).toBe(true);
    expect(sleep.domains).toContain("sleep");
    expect(EMPTY_KNOWLEDGE.matched).toBe(false);
    expect(knowledgeForText("")).toEqual(EMPTY_KNOWLEDGE);
    expect(knowledgeForText("zzzqqq vvvv xxxx")).toEqual(EMPTY_KNOWLEDGE);
  });

  it("maps every session domain to engines + widget families", () => {
    for (const engines of Object.values(DOMAIN_ENGINES)) expect(engines.length).toBeGreaterThan(0);
    for (const families of Object.values(DOMAIN_FAMILIES)) expect(families.length).toBeGreaterThan(0);
    const k = knowledgeForText("the witness and let go of the ego");
    expect(relatedKnowledgeForArticle("the-witness-the-only-practice")).toHaveProperty("articles");
    expect(k.matched).toBe(true);
  });
});

describe("composer uses blog knowledge in every engine", () => {
  function ctx(over: Partial<SlotContext> = {}): SlotContext {
    return {
      index: 0,
      total: 1,
      role: "practice",
      seconds: 300,
      objective: "test",
      universe: null,
      intensity: 3,
      gate: "any",
      energy: "medium",
      groundingOnly: false,
      avoid: [],
      seed: "seed",
      ...over,
    };
  }

  it("preferred widget families and engines raise a matching widget's score", () => {
    const widget = getStepWidget("breath_long_exhale")!;
    expect(widget).toBeDefined();
    const base = scoreWidgetForContext(widget, ctx());
    const preferred = scoreWidgetForContext(
      widget,
      ctx({ preferredFamilies: ["breath"], preferredEngines: ["body"] }),
    );
    expect(preferred).toBeGreaterThan(base + 3);
  });

  it("carries the knowledge note into the opening and closing step copy", () => {
    const knowledge = knowledgeForText("overthinking and rumination at work");
    expect(knowledge.matched).toBe(true);
    const draft = composeSessionDraft({
      intent: "overthinking at work",
      minutes: 10,
      gate: "morning",
      seed: "knowledge-test",
      knowledge: { engines: knowledge.engines, families: knowledge.families, note: knowledge.note },
    });
    expect(draft.steps.length).toBeGreaterThanOrEqual(3);
    expect(draft.steps[0].whyForYou).toContain(knowledge.note!);
    expect(draft.steps[draft.steps.length - 1].whyForYou).toContain(knowledge.note!);
    for (const step of draft.steps) expect(getStepWidget(step.widgetId)).toBeDefined();
  });
});

describe("retrieval uses blog knowledge", () => {
  it("library retrieval picks a session in the knowledge-preferred universe", () => {
    const result = retrieveSession({
      intent: "",
      knowledge: { domains: ["sleep"], universe: "sleep", concepts: ["sleep"] },
    });
    expect(result.session?.universe).toBe("sleep");
  });

  it("universe retrieval prefers the knowledge domain even without words", () => {
    const result = retrieveUniverseSession({
      intent: "",
      knowledge: { domains: ["sleep"], conceptTokens: ["sleep", "rest"] },
    });
    expect(result.session?.classification.domain).toBe("sleep");
  });
});
