import { describe, expect, it } from "vitest";

import { sittingOutcomeTarget } from "@/lib/intelligence/outcomeStore";
import { isNarrow } from "@/lib/intelligence/hLevel";
import {
  DOMAIN_TO_HORIZONTAL,
  FOUNDATION_DAY_COUNT,
  LIFE_DOMAINS,
  SESSION_DOMAINS,
  chooseBreadthDomain,
  domainsForLifeDomain,
  foundationDayToUniverse,
  foundationUniversePaths,
  hLevelFromUniverseDomains,
  lifeDomainsForDomain,
  lifeDomainsForIntent,
  listUniverseSessions,
  nextFoundationDay,
  retrieveUniverseSession,
  universeDomainsFromOutcomes,
} from "@/lib/session/universe";
import { getUniverseSession } from "@/lib/session/universe/expand";

/**
 * The four wirings that make the universe feel like the whole app:
 * life-domain axis, V-Level dosing, H-Level breadth, and the 118-day
 * Foundation mapped onto real universe sessions.
 */

describe("life-domain axis", () => {
  it("attaches every universe domain to at least one of the nine life domains", () => {
    expect(LIFE_DOMAINS).toHaveLength(9);
    expect(LIFE_DOMAINS.map((l) => l.id)).toEqual([
      "work", "family", "health", "money", "creativity", "spirituality", "relationships", "social", "inner_growth",
    ]);
    expect(LIFE_DOMAINS.find((l) => l.id === "money")?.label).toBe("Finances");
    expect(LIFE_DOMAINS.find((l) => l.id === "inner_growth")?.label).toBe("Personal Growth");
    expect(lifeDomainsForIntent("my community and friends")).toContain("social");
    for (const domain of SESSION_DOMAINS) {
      expect(lifeDomainsForDomain(domain.id).length, domain.id).toBeGreaterThan(0);
    }
    for (const life of LIFE_DOMAINS) {
      expect(life.domains.length, life.id).toBeGreaterThan(0);
      for (const d of life.domains) {
        expect(SESSION_DOMAINS.some((sd) => sd.id === d), `${life.id} → ${d}`).toBe(true);
      }
    }
  });

  it("reads the life domain from the reader's words", () => {
    expect(lifeDomainsForIntent("i am anxious at work")).toContain("work");
    expect(lifeDomainsForIntent("i cannot sleep")).toContain("health");
    expect(lifeDomainsForIntent("my partner and i keep fighting")).toContain("relationships");
    expect(lifeDomainsForIntent("money worries")).toContain("money");
    expect(lifeDomainsForIntent("")).toEqual([]);
  });

  it("gives every expanded session life domains and filters by them", () => {
    const session = getUniverseSession("CS-BDY-001-wk-i-gu")!;
    expect(session.lifeDomains).toContain("health");
    expect(session.lifeDomains).toContain("work");

    const health = listUniverseSessions({ lifeDomain: "health", limit: 25 });
    expect(health.total).toBeGreaterThan(0);
    const allowed = new Set(domainsForLifeDomain("health"));
    for (const s of health.sessions) expect(allowed.has(s.classification.domain)).toBe(true);

    const creative = listUniverseSessions({ lifeDomain: "creativity", limit: 25 });
    expect(creative.total).toBeGreaterThan(0);
    expect(creative.sessions.every((s) => s.classification.domain === "creativity" || domainsForLifeDomain("creativity").includes(s.classification.domain))).toBe(true);
  });
});

describe("V-Level depth dosing", () => {
  it("doses depth from the development band", () => {
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 1 }).session?.depth).toBe("beginner");
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 3 }).session?.depth).toBe("guided");
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 5 }).session?.depth).toBe("intermediate");
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 8 }).session?.depth).toBe("advanced");
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 10 }).session?.depth).toBe("self_directed");
  });

  it("keeps low energy gentle even with a high band", () => {
    expect(retrieveUniverseSession({ preferDomains: ["body"], level: 9, energy: "low" }).session?.depth).toBe("beginner");
  });
});

describe("H-Level breadth wiring", () => {
  it("replays universe outcomes into an H-Level state", () => {
    const empty = hLevelFromUniverseDomains([]);
    expect(empty.totalSittings).toBe(0);
    expect(chooseBreadthDomain({ hState: empty, weakest: "body" })).toEqual({
      domain: "body",
      mode: "steady",
      overall: 0,
    });

    // Four sittings in cognitive only: narrow → expand into an untouched domain.
    const narrow = hLevelFromUniverseDomains(["observation", "thought", "focus", "attention"]);
    expect(narrow.totalSittings).toBe(4);
    expect(isNarrow(narrow)).toBe(true);
    const choice = chooseBreadthDomain({ hState: narrow, weakest: "observation", rotation: 0 });
    expect(choice.mode).toBe("expand");
    expect(choice.domain).toBeTruthy();
    expect(choice.domain).not.toBe("observation");
    expect(DOMAIN_TO_HORIZONTAL[choice.domain!]).not.toBe("cognitive");
    expect(chooseBreadthDomain({ hState: narrow, weakest: "observation", rotation: 2 }).domain).not.toBe(
      chooseBreadthDomain({ hState: narrow, weakest: "observation", rotation: 0 }).domain,
    );
  });

  it("deepens when enough horizontal domains are in practice", () => {
    // Three horizontal domains (physical, emotional, cognitive) each touched
    // twice inside the six-sitting window → overall breadth 3/8, not narrow.
    const sequence = ["body", "emotion", "observation", "body", "emotion", "observation"];
    const broad = hLevelFromUniverseDomains(sequence);
    expect(isNarrow(broad)).toBe(false);
    expect(broad.overall).toBeGreaterThanOrEqual(0.375);
    expect(chooseBreadthDomain({ hState: broad, weakest: "body" })).toMatchObject({ domain: "body", mode: "deepen" });
  });

  it("parses universe:<domain> outcome practice ids", () => {
    expect(
      universeDomainsFromOutcomes([
        { practiceId: "universe:body" },
        { practiceId: "observe_gap" },
        { practiceId: "universe:not_a_domain" },
        { practiceId: "universe:emotion" },
      ]),
    ).toEqual(["body", "emotion"]);
  });

  it("attributes a universe sitting's outcome to universe:<domain>", () => {
    const plan = {
      id: "p1",
      intent: "",
      intro: "",
      steps: [],
      _meta: { consciousSessionId: "CS-OBS-001-wk-i-gu" },
    } as never;
    expect(sittingOutcomeTarget(plan, "primary")).toEqual({ practiceId: "universe:observation", loopId: null });
  });
});

describe("118 Foundation paths → universe sessions", () => {
  it("maps all 118 days to real, unique universe sessions", () => {
    expect(FOUNDATION_DAY_COUNT).toBe(118);
    const paths = foundationUniversePaths();
    expect(paths).toHaveLength(118);
    expect(new Set(paths.map((p) => p.variantId)).size).toBe(118);
    for (const path of paths) {
      expect(path.day).toBeGreaterThanOrEqual(1);
      expect(path.chapter).toBeGreaterThanOrEqual(1);
      expect(path.chapter).toBeLessThanOrEqual(12);
      expect(path.theme.length).toBeGreaterThan(0);
      const session = getUniverseSession(path.variantId);
      expect(session, `day ${path.day} → ${path.variantId}`).not.toBeNull();
      expect(session!.classification.domain).toBe(path.universeDomain);
    }
  });

  it("follows the chapter domains and supports day-by-day progression", () => {
    const day1 = foundationDayToUniverse(1)!;
    expect(day1.chapter).toBe(1);
    expect(day1.universeDomain).toBe("observation");
    expect(day1.variantId).toMatch(/^CS-OBS-\d{3}-/);
    expect(foundationDayToUniverse(20)?.universeDomain).toBe("body");
    expect(foundationDayToUniverse(60)?.universeDomain).toBe("self_inquiry");
    expect(foundationDayToUniverse(70)?.universeDomain).toBe("beliefs");
    expect(foundationDayToUniverse(80)?.universeDomain).toBe("yogic");
    expect(foundationDayToUniverse(90)?.universeDomain).toBe("discipline");
    expect(foundationDayToUniverse(100)?.universeDomain).toBe("purpose");
    expect(foundationDayToUniverse(110)?.universeDomain).toBe("integration");
    expect(foundationDayToUniverse(0)).toBeNull();
    expect(foundationDayToUniverse(119)).toBeNull();

    expect(nextFoundationDay([])?.day).toBe(1);
    expect(nextFoundationDay([day1.variantId])?.day).toBe(2);
    const all = foundationUniversePaths().map((p) => p.variantId);
    expect(nextFoundationDay(all)).toBeNull();
  });

  it("is deterministic for the same day", () => {
    expect(foundationDayToUniverse(42)).toEqual(foundationDayToUniverse(42));
  });
});
