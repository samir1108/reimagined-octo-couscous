import { describe, expect, it } from "vitest";

import { HUMAN_DIMENSIONS } from "@/lib/human/dimensions";
import { getStepWidget } from "@/lib/session-shell/widgets/catalog";
import { preflightSessionPlan } from "@/lib/session-shell/preflight";
import { isCurrentPlan } from "@/lib/session-shell/planVersion";
import {
  BASE_SESSIONS,
  CONTEXTS,
  DEPTHS,
  MODES,
  SESSION_DOMAINS,
  SESSION_UNIVERSE_SIZE,
  consciousSessionToPlan,
  countUniverseSessions,
  expandBaseSession,
  getBaseSession,
  getUniverseSession,
  listUniverseSessions,
  parseVariantId,
  preferDomainsFromBrain,
  rotatedPreferDomains,
  retrieveUniverseSession,
  universeStats,
  variantIdFor,
} from "@/lib/session/universe";

/**
 * The 100,000-session Conscious Session Universe:
 *   25 domains × 40 base sessions = 1,000 designs
 *   × 5 contexts × 5 depths × 4 modes = 100,000 sessions.
 */

const DIM_KEYS = new Set(HUMAN_DIMENSIONS.map((d) => d.key));

describe("Conscious Session Universe — 100k sessions", () => {
  it("declares exactly 25 domains × 40 base × 100 variants = 100,000 sessions", () => {
    const stats = universeStats();
    expect(SESSION_DOMAINS).toHaveLength(25);
    expect(BASE_SESSIONS).toHaveLength(1000);
    expect(CONTEXTS).toHaveLength(5);
    expect(DEPTHS).toHaveLength(5);
    expect(MODES).toHaveLength(4);
    expect(stats.variantsPerBase).toBe(100);
    expect(stats.basePerDomain).toBe(40);
    expect(SESSION_UNIVERSE_SIZE).toBe(100_000);
    expect(stats.total).toBe(100_000);
    for (const domain of SESSION_DOMAINS) {
      expect(stats.byDomain[domain.id]).toEqual({ base: 40, total: 4000 });
    }
  });

  it("gives every domain 40 unique base sessions and every session a title", () => {
    const ids = BASE_SESSIONS.map((b) => b.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(BASE_SESSIONS.map((b) => b.title)).size).toBeGreaterThanOrEqual(950);
    for (const domain of SESSION_DOMAINS) {
      const mine = BASE_SESSIONS.filter((b) => b.domain === domain.id);
      expect(mine, domain.id).toHaveLength(40);
      expect(new Set(mine.map((b) => b.title)).size, `${domain.id} titles`).toBe(40);
      for (const base of mine) {
        expect(base.title.trim().length).toBeGreaterThan(2);
        expect(base.id).toMatch(/^CS-[A-Z]{3}-\d{3}$/);
      }
    }
  });

  it("uses only real 100-dimension keys for tracking", () => {
    for (const domain of SESSION_DOMAINS) {
      expect(domain.dimensions.length, domain.id).toBeGreaterThanOrEqual(3);
      for (const key of domain.dimensions) {
        expect(DIM_KEYS.has(key), `${domain.id} → unknown dimension ${key}`).toBe(true);
      }
    }
  });

  it("resolves every step to a real widget in the live catalog", () => {
    // One variant per base session = 1,000 expansions, every step checked.
    let stepsChecked = 0;
    for (const base of BASE_SESSIONS) {
      const session = expandBaseSession(base, "work", "intermediate", "guided");
      expect(session.experience.steps.length, base.id).toBeGreaterThanOrEqual(5);
      for (const step of session.experience.steps) {
        const widget = getStepWidget(step.widgetId);
        expect(widget, `${session.id} step ${step.order} → ${step.widgetId}`).toBeDefined();
        expect(step.engine).not.toBe("breath_hold");
        expect(step.durationMinutes).toBeGreaterThanOrEqual(1);
        stepsChecked += 1;
      }
    }
    expect(stepsChecked).toBeGreaterThanOrEqual(5000);
  });

  it("checks all 100 variants of one base session per domain", () => {
    for (const domain of SESSION_DOMAINS) {
      const base = BASE_SESSIONS.find((b) => b.domain === domain.id)!;
      const seen = new Set<string>();
      for (const context of CONTEXTS) {
        for (const depth of DEPTHS) {
          for (const mode of MODES) {
            const session = expandBaseSession(base, context, depth, mode);
            seen.add(session.id);
            const widgetOk = session.experience.steps.every((s) => Boolean(getStepWidget(s.widgetId)));
            expect(widgetOk, session.id).toBe(true);
            expect(session.classification.domain).toBe(domain.id);
          }
        }
      }
      expect(seen.size, domain.id).toBe(100);
    }
  });

  it("is deterministic and round-trips through the variant id", () => {
    const base = getBaseSession("CS-OBS-001")!;
    const id = variantIdFor(base.id, "family", "advanced", "journal");
    const a = expandBaseSession(base, "family", "advanced", "journal");
    const b = expandBaseSession("CS-OBS-001", "family", "advanced", "journal");
    expect(a).toEqual(b);
    expect(a.id).toBe(id);
    expect(parseVariantId(id)?.baseId).toBe("CS-OBS-001");
    expect(getUniverseSession(id)).toEqual(a);

    expect(getUniverseSession("CS-OBS-001")).toBeNull();
    expect(getUniverseSession("CS-OBS-999-wk-b-gu")).toBeNull();
    expect(getUniverseSession("NOPE")).toBeNull();
  });

  it("meaningfully changes instructions, steps and dose across the axes", () => {
    const base = getBaseSession("CS-EMO-001")!;
    const a = expandBaseSession(base, "work", "beginner", "guided");
    const contextChange = expandBaseSession(base, "family", "beginner", "guided");
    const depthChange = expandBaseSession(base, "work", "advanced", "guided");
    const modeChange = expandBaseSession(base, "work", "beginner", "contemplative");

    expect(contextChange.experience.steps[3].instruction).not.toBe(a.experience.steps[3].instruction);
    expect(contextChange.experience.introduction).not.toBe(a.experience.introduction);
    expect(depthChange.experience.steps.length).toBeGreaterThan(a.experience.steps.length);
    expect(depthChange.eligibility.difficultyLevel).toBe(4);
    expect(modeChange.experience.steps.map((s) => s.role)).not.toEqual(a.experience.steps.map((s) => s.role));
    expect(a.eligibility.availableDurations.length).toBeGreaterThanOrEqual(1);
  });

  it("keeps evidence honest: self-report, observed, inferred and consented device only", () => {
    const sample = getUniverseSession("CS-SLP-001-wk-b-gu")!;
    const all = [...sample.tracking.inputMetrics, ...sample.tracking.outputMetrics, ...sample.tracking.reflectionMetrics];
    expect(all.some((m) => m.evidence === "self_report")).toBe(true);
    expect(all.some((m) => m.evidence === "observed")).toBe(true);
    expect(all.some((m) => m.evidence === "inferred")).toBe(true);
    for (const metric of all) {
      expect(metric.dimensionKey === "session" || DIM_KEYS.has(metric.dimensionKey), metric.id).toBe(true);
    }
    // Device signals exist only for sleep/energy/body domains.
    const thought = getUniverseSession("CS-THT-001-wk-b-gu")!;
    const thoughtEvidence = thought.tracking.outputMetrics.map((m) => m.evidence);
    expect(thoughtEvidence).not.toContain("device");
  });

  it("carries domain safety into exclusion and adaptation rules", () => {
    const sleepBase = getBaseSession("CS-SLP-001")!;
    const sleep = expandBaseSession(sleepBase, "digital", "beginner", "guided");
    const domain = SESSION_DOMAINS.find((d) => d.id === "sleep")!;
    expect(sleep.eligibility.exclusionRules.join(" ")).toContain(domain.safety!);
    expect(sleep.adaptation.skipRules.join(" ")).toContain("Skip any step");
    expect(sleep.progression.recommendedNext).toEqual(["CS-SLP-002"]);
    expect(sleep.progression.prerequisites).toEqual([]);
  });

  it("sizes, filters and pages over 100,000 sessions", () => {
    expect(countUniverseSessions()).toBe(100_000);
    expect(countUniverseSessions({ domain: "observation" })).toBe(4000);
    expect(countUniverseSessions({ domain: "OBS", context: "work", depth: "beginner", mode: "guided" })).toBe(40);

    const page = listUniverseSessions({ domain: "attention", limit: 5 });
    expect(page.total).toBe(4000);
    expect(page.sessions).toHaveLength(5);
    expect(page.sessions.every((s) => s.classification.domain === "attention")).toBe(true);
    expect(new Set(page.sessions.map((s) => s.id)).size).toBe(5);

    const second = listUniverseSessions({ domain: "attention", limit: 5, offset: 5 });
    expect(second.sessions.map((s) => s.id)).not.toEqual(page.sessions.map((s) => s.id));

    const filtered = listUniverseSessions({ domain: "sleep", context: "digital", depth: "beginner", mode: "contemplative", limit: 50 });
    expect(filtered.total).toBe(40);

    const query = listUniverseSessions({ query: "first witness", limit: 100 });
    expect(query.total).toBeGreaterThan(0);
    expect(query.sessions[0].title).toBe("The First Witness");
  });

  it("turns every base session into a preflight-clean runnable SessionPlan", () => {
    for (const base of BASE_SESSIONS) {
      const session = expandBaseSession(base, "work", "intermediate", "guided");
      const plan = consciousSessionToPlan(session);
      expect(isCurrentPlan(plan), session.id).toBe(true);
      expect(plan._meta?.consciousSessionId).toBe(session.id);
      expect(plan.steps.length).toBe(session.experience.steps.length);
      expect(plan.steps.every((s) => typeof (s.params as { widgetId?: unknown })?.widgetId === "string")).toBe(true);
      const preflight = preflightSessionPlan(plan);
      expect(preflight.ok, `${session.id}: ${preflight.issues.map((i) => i.code).join(",")}`).toBe(true);
      expect(preflight.totalSeconds).toBe(session.experience.steps.reduce((sum, s) => sum + s.durationMinutes * 60, 0));
    }
  });

  it("personalises retrieval from the brain's weakest domain", () => {
    expect(preferDomainsFromBrain(null)).toEqual({ prefer: [], avoid: [] });
    expect(preferDomainsFromBrain({ weakestDomain: "body" }).prefer).toEqual(["body"]);
    expect(preferDomainsFromBrain({ weakestDomain: "emotion" }).prefer).toEqual(["emotion"]);
    expect(preferDomainsFromBrain({ weakestDomain: "awareness" }).prefer).toEqual(["observation"]);
    expect(preferDomainsFromBrain({ weakestDomain: "relational" }).prefer).toEqual(["relationship"]);
    expect(preferDomainsFromBrain({ weakestDomain: "behaviour" }).prefer).toEqual(["habits"]);
    expect(preferDomainsFromBrain({ weakestDomain: "practice" }).prefer).toEqual(["discipline"]);
    expect(preferDomainsFromBrain({ weakestDomain: "nope" }).prefer).toEqual([]);
    expect(preferDomainsFromBrain({ contradictions: 3 }).avoid.length).toBeGreaterThan(0);
    expect(preferDomainsFromBrain({ contradictions: 0 }).avoid).toEqual([]);
  });

  it("rotates a brain preference across domains, day-stably", () => {
    const base = preferDomainsFromBrain({ weakestDomain: "body" });
    expect(rotatedPreferDomains(base, 0)).toEqual(base);
    const r1 = rotatedPreferDomains(base, 2).prefer[0];
    const r2 = rotatedPreferDomains(base, 2).prefer[0];
    expect(r1).toBe(r2);
    expect(r1).not.toBe("body");
    expect(rotatedPreferDomains({ prefer: [], avoid: [] }, 5)).toEqual({ prefer: [], avoid: [] });
  });

  it("lets the brain prefer a domain even when the reader gives no words", () => {
    const body = retrieveUniverseSession({ preferDomains: ["body"] });
    expect(body.session?.classification.domain).toBe("body");
    expect(body.score).toBeGreaterThan(0);

    const avoid = retrieveUniverseSession({ preferDomains: ["body"], avoidDomains: ["body"] });
    expect(avoid.session?.classification.domain).not.toBe("body");

    const emotion = retrieveUniverseSession({ preferDomains: ["emotion"], gate: "evening" });
    expect(emotion.session?.classification.domain).toBe("emotion");
  });

  it("retrieves a personalised session from intent, gate and minutes", () => {
    const sleep = retrieveUniverseSession({ intent: "i cannot sleep at night", gate: "night", minutes: 8 });
    expect(sleep.session?.classification.domain).toBe("sleep");
    expect(sleep.session?.depth).toBe("guided");

    const thought = retrieveUniverseSession({ intent: "overthinking and rumination", domain: "thought", minutes: 15 });
    expect(thought.session?.classification.domain).toBe("thought");
    expect(getUniverseSession(thought.session!.id)).toEqual(thought.session);

    const emo = retrieveUniverseSession({ intent: "anger at work", domain: "emotion" });
    expect(emo.session?.context).toBe("work");

    expect(retrieveUniverseSession({ intent: "zzzqqq" }).session).toBeNull();
  });
});
