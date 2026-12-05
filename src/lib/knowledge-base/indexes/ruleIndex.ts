/**
 * RULE INDEXES
 * ────────────────────────────────────────────────
 * Multi-dimensional indexing for fast rule lookup.
 * Supports queries by band, domain, priority, loops, time, mood, tags.
 * Designed for 100M+ rules with O(log n) or O(1) lookups.
 */

import type {
  Rule,
  RuleDomain,
  RulePriority,
  UserContext,
  KnowledgeBaseStats,
  RuleCondition,
} from "../types";

export interface RuleIndex {
  byId: Map<string, Rule>;
  byDomain: Map<RuleDomain, Set<string>>;
  byPriority: Map<RulePriority, Set<string>>;
  byBand: Map<number, Set<string>>;           // band -> rule IDs
  byBandRange: Map<string, Set<string>>;      // "0-2" -> rule IDs
  byTags: Map<string, Set<string>>;           // tag -> rule IDs
  byLoop: Map<string, Set<string>>;           // loop -> rule IDs
  byTimeOfDay: Map<string, Set<string>>;      // morning|midday|evening|night -> rule IDs
  byMood: Map<string, Set<string>>;           // mood -> rule IDs
  byEnergy: Map<string, Set<string>>;         // low|medium|high -> rule IDs
  byCrisis: Set<string>;                      // crisis rules
  byOverriding: Set<string>;                  // isOverriding rules
}

export class RuleIndexer {
  private index: RuleIndex;
  private rules: Rule[] = [];

  constructor() {
    this.index = this.createEmptyIndex();
  }

  private createEmptyIndex(): RuleIndex {
    return {
      byId: new Map(),
      byDomain: new Map(),
      byPriority: new Map(),
      byBand: new Map(),
      byBandRange: new Map(),
      byTags: new Map(),
      byLoop: new Map(),
      byTimeOfDay: new Map(),
      byMood: new Map(),
      byEnergy: new Map(),
      byCrisis: new Set(),
      byOverriding: new Set(),
    };
  }

  // ─────────────────────────────────────────────────────────────────
  // INDEX BUILDING
  // ─────────────────────────────────────────────────────────────────

  buildIndex(rules: Rule[]): void {
    this.rules = rules;
    this.index = this.createEmptyIndex();

    for (const rule of rules) {
      this.addRuleToIndex(rule);
    }
  }

  addRule(rule: Rule): void {
    this.rules.push(rule);
    this.addRuleToIndex(rule);
  }

  addRules(rules: Rule[]): void {
    for (const rule of rules) {
      this.addRule(rule);
    }
  }

  removeRule(ruleId: string): boolean {
    const rule = this.index.byId.get(ruleId);
    if (!rule) return false;

    this.removeRuleFromIndex(rule);
    this.rules = this.rules.filter((r) => r.id !== ruleId);
    return true;
  }

  private addRuleToIndex(rule: Rule): void {
    // By ID
    this.index.byId.set(rule.id, rule);

    // By domain
    this.addToMapSet(this.index.byDomain, rule.domain, rule.id);

    // By priority
    this.addToMapSet(this.index.byPriority, rule.priority, rule.id);

    // By band (each band in range)
    for (let b = rule.bandRange[0]; b <= rule.bandRange[1]; b++) {
      this.addToMapSet(this.index.byBand, b, rule.id);
    }

    // By band range (string key)
    const rangeKey = `${rule.bandRange[0]}-${rule.bandRange[1]}`;
    this.addToMapSet(this.index.byBandRange, rangeKey, rule.id);

    // By tags
    for (const tag of rule.tags) {
      this.addToMapSet(this.index.byTags, tag, rule.id);
    }

    // By loops (extract from condition)
    const loops = this.extractLoopsFromCondition(rule.condition);
    for (const loop of loops) {
      this.addToMapSet(this.index.byLoop, loop, rule.id);
    }

    // By time of day (extract from condition)
    const times = this.extractTimeOfDayFromCondition(rule.condition);
    const hasTimeOfDay = times.length > 0;
    for (const time of times) {
      this.addToMapSet(this.index.byTimeOfDay, time, rule.id);
    }
    if (!hasTimeOfDay) {
      this.addToMapSet(this.index.byTimeOfDay, "*", rule.id); // wildcard
    }

    // By mood (extract from condition)
    const moods = this.extractMoodsFromCondition(rule.condition);
    const hasMood = moods.length > 0;
    for (const mood of moods) {
      this.addToMapSet(this.index.byMood, mood, rule.id);
    }
    if (!hasMood) {
      this.addToMapSet(this.index.byMood, "*", rule.id); // wildcard
    }

    // By energy (extract from condition)
    const energies = this.extractEnergyFromCondition(rule.condition);
    const hasEnergy = energies.length > 0;
    for (const energy of energies) {
      this.addToMapSet(this.index.byEnergy, energy, rule.id);
    }
    if (!hasEnergy) {
      this.addToMapSet(this.index.byEnergy, "*", rule.id); // wildcard
    }

    // Crisis rules
    if (this.isCrisisRule(rule)) {
      this.index.byCrisis.add(rule.id);
    }

    // Overriding rules
    if (rule.isOverriding) {
      this.index.byOverriding.add(rule.id);
    }
  }

  private removeRuleFromIndex(rule: Rule): void {
    this.index.byId.delete(rule.id);
    
    this.removeFromMapSet(this.index.byDomain, rule.domain, rule.id);
    this.removeFromMapSet(this.index.byPriority, rule.priority, rule.id);
    
    for (let b = rule.bandRange[0]; b <= rule.bandRange[1]; b++) {
      this.removeFromMapSet(this.index.byBand, b, rule.id);
    }
    
    const rangeKey = `${rule.bandRange[0]}-${rule.bandRange[1]}`;
    this.removeFromMapSet(this.index.byBandRange, rangeKey, rule.id);
    
    for (const tag of rule.tags) {
      this.removeFromMapSet(this.index.byTags, tag, rule.id);
    }
    
    const loops = this.extractLoopsFromCondition(rule.condition);
    for (const loop of loops) {
      this.removeFromMapSet(this.index.byLoop, loop, rule.id);
    }
    
    const times = this.extractTimeOfDayFromCondition(rule.condition);
    const hasTimeOfDay = times.length > 0;
    for (const time of times) {
      this.removeFromMapSet(this.index.byTimeOfDay, time, rule.id);
    }
    if (!hasTimeOfDay) {
      this.removeFromMapSet(this.index.byTimeOfDay, "*", rule.id);
    }
    
    const moods = this.extractMoodsFromCondition(rule.condition);
    const hasMood = moods.length > 0;
    for (const mood of moods) {
      this.removeFromMapSet(this.index.byMood, mood, rule.id);
    }
    if (!hasMood) {
      this.removeFromMapSet(this.index.byMood, "*", rule.id);
    }
    
    const energies = this.extractEnergyFromCondition(rule.condition);
    const hasEnergy = energies.length > 0;
    for (const energy of energies) {
      this.removeFromMapSet(this.index.byEnergy, energy, rule.id);
    }
    if (!hasEnergy) {
      this.removeFromMapSet(this.index.byEnergy, "*", rule.id);
    }
    
    this.index.byCrisis.delete(rule.id);
    this.index.byOverriding.delete(rule.id);
  }

  private addToMapSet<K, V>(map: Map<K, Set<V>>, key: K, value: V): void {
    if (!map.has(key)) map.set(key, new Set());
    map.get(key)!.add(value);
  }

  private removeFromMapSet<K, V>(map: Map<K, Set<V>>, key: K, value: V): void {
    const set = map.get(key);
    if (set) {
      set.delete(value);
      if (set.size === 0) map.delete(key);
    }
  }

  // ─────────────────────────────────────────────────────────────────
  // CONDITION EXTRACTION (for indexing)
  // ─────────────────────────────────────────────────────────────────

  private extractLoopsFromCondition(condition: RuleCondition): string[] {
    const loops: string[] = [];
    const extract = (cond: RuleCondition) => {
      if ("logic" in cond) {
        cond.conditions.forEach(extract);
      } else if (cond.field.includes("activeLoops")) {
        if (Array.isArray(cond.value)) {
          loops.push(...cond.value.map(String));
        } else {
          loops.push(String(cond.value));
        }
      }
    };
    extract(condition);
    return Array.from(new Set(loops));
  }

  private extractTimeOfDayFromCondition(condition: RuleCondition): string[] {
    const times: string[] = [];
    const extract = (cond: RuleCondition) => {
      if ("logic" in cond) {
        cond.conditions.forEach(extract);
      } else if (cond.field === "timeOfDay" || cond.field === "hour") {
        if (Array.isArray(cond.value)) {
          times.push(...cond.value.map(String));
        } else {
          times.push(String(cond.value));
        }
      }
    };
    extract(condition);
    return Array.from(new Set(times));
  }

  private extractMoodsFromCondition(condition: RuleCondition): string[] {
    const moods: string[] = [];
    const extract = (cond: RuleCondition) => {
      if ("logic" in cond) {
        cond.conditions.forEach(extract);
      } else if (cond.field === "mood" || cond.field === "moodTags") {
        if (Array.isArray(cond.value)) {
          moods.push(...cond.value.map(String));
        } else {
          moods.push(String(cond.value));
        }
      }
    };
    extract(condition);
    return Array.from(new Set(moods));
  }

  private extractEnergyFromCondition(condition: RuleCondition): string[] {
    const energies: string[] = [];
    const extract = (cond: RuleCondition) => {
      if ("logic" in cond) {
        cond.conditions.forEach(extract);
      } else if (cond.field === "energyLevel") {
        if (Array.isArray(cond.value)) {
          energies.push(...cond.value.map(String));
        } else {
          energies.push(String(cond.value));
        }
      }
    };
    extract(condition);
    return Array.from(new Set(energies));
  }

  private isCrisisRule(rule: Rule): boolean {
    const check = (cond: RuleCondition): boolean => {
      if ("logic" in cond) {
        return cond.conditions.some(check);
      }
      return cond.field === "crisisFlag" || cond.field.includes("crisis");
    };
    return check(rule.condition);
  }

  // ─────────────────────────────────────────────────────────────────
  // QUERY METHODS
  // ─────────────────────────────────────────────────────────────────

  getRuleById(id: string): Rule | undefined {
    return this.index.byId.get(id);
  }

  getRulesByDomain(domain: RuleDomain): Rule[] {
    const ids = this.index.byDomain.get(domain) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByPriority(priority: RulePriority): Rule[] {
    const ids = this.index.byPriority.get(priority) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByBand(band: number): Rule[] {
    const ids = this.index.byBand.get(band) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByBandRange(minBand: number, maxBand: number): Rule[] {
    const rangeKey = `${minBand}-${maxBand}`;
    const ids = this.index.byBandRange.get(rangeKey) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByTags(tags: string[], matchAll = false): Rule[] {
    if (tags.length === 0) return [];
    
    const idSets = tags.map((tag) => this.index.byTags.get(tag) || new Set<string>());
    
    if (matchAll) {
      // Intersection
      let result = new Set<string>(idSets[0]);
      for (let i = 1; i < idSets.length; i++) {
        result = new Set<string>(Array.from(result).filter((id) => idSets[i].has(id)));
      }
      return this.getRulesByIds(result);
    } else {
      // Union
      const union = new Set<string>();
      for (const set of idSets) {
        for (const id of Array.from(set)) union.add(id);
      }
      return this.getRulesByIds(union);
    }
  }

  getRulesByLoop(loop: string): Rule[] {
    const ids = this.index.byLoop.get(loop) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByTimeOfDay(timeOfDay: string): Rule[] {
    const ids = this.index.byTimeOfDay.get(timeOfDay) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByMood(mood: string): Rule[] {
    const ids = this.index.byMood.get(mood) || new Set();
    return this.getRulesByIds(ids);
  }

  getRulesByEnergy(energy: string): Rule[] {
    const ids = this.index.byEnergy.get(energy) || new Set();
    return this.getRulesByIds(ids);
  }

  getCrisisRules(): Rule[] {
    return this.getRulesByIds(this.index.byCrisis);
  }

  getOverridingRules(): Rule[] {
    return this.getRulesByIds(this.index.byOverriding);
  }

  getAllRules(): Rule[] {
    return [...this.rules];
  }

  private getRulesByIds(ids: Set<string> | Iterable<string>): Rule[] {
    const result: Rule[] = [];
    for (const id of Array.from(ids)) {
      const rule = this.index.byId.get(id);
      if (rule) result.push(rule);
    }
    return result;
  }

  // ─────────────────────────────────────────────────────────────────
  // CONTEXT-AWARE QUERY (optimized for user context)
  // ─────────────────────────────────────────────────────────────────

  queryForContext(context: UserContext, domain?: RuleDomain): Rule[] {
    // Start with band-filtered rules
    let candidateIds = this.index.byBand.get(context.band) || new Set();
    
    // Intersect with domain if specified
    if (domain) {
      const domainIds = this.index.byDomain.get(domain) || new Set();
      candidateIds = this.intersectSets(candidateIds, domainIds);
    }

    // Intersect with time of day (include wildcard)
    const timeSpecific = this.index.byTimeOfDay.get(context.timeOfDay) || new Set();
    const timeWildcard = this.index.byTimeOfDay.get("*") || new Set();
    const timeIds = new Set<string>();
    for (const id of Array.from(timeSpecific)) timeIds.add(id);
    for (const id of Array.from(timeWildcard)) timeIds.add(id);
    if (timeIds.size > 0) {
      candidateIds = this.intersectSets(candidateIds, timeIds);
    }

    // Intersect with energy (include wildcard)
    const energySpecific = this.index.byEnergy.get(context.energyLevel) || new Set();
    const energyWildcard = this.index.byEnergy.get("*") || new Set();
    const energyIds = new Set<string>();
    for (const id of Array.from(energySpecific)) energyIds.add(id);
    for (const id of Array.from(energyWildcard)) energyIds.add(id);
    if (energyIds.size > 0) {
      candidateIds = this.intersectSets(candidateIds, energyIds);
    }

    // Intersect with active loops (union - any matching loop)
    if (context.activeLoops.length > 0) {
      const loopIds = new Set<string>();
      for (const loop of context.activeLoops) {
        const ids = this.index.byLoop.get(loop) || new Set();
        for (const id of Array.from(ids)) loopIds.add(id);
      }
      if (loopIds.size > 0) {
        candidateIds = this.intersectSets(candidateIds, loopIds);
      }
    }

    // Intersect with mood (include wildcard)
    const moodSpecific = this.index.byMood.get(context.mood) || new Set();
    const moodWildcard = this.index.byMood.get("*") || new Set();
    const moodIds = new Set<string>();
    for (const id of Array.from(moodSpecific)) moodIds.add(id);
    for (const id of Array.from(moodWildcard)) moodIds.add(id);
    if (moodIds.size > 0) {
      candidateIds = this.intersectSets(candidateIds, moodIds);
    }

    // Add crisis rules if flagged
    if (context.crisisFlag) {
      for (const id of Array.from(this.index.byCrisis)) {
        candidateIds.add(id);
      }
    }

    // Always include overriding rules
    for (const id of Array.from(this.index.byOverriding)) {
      candidateIds.add(id);
    }

    return this.getRulesByIds(candidateIds);
  }

  private intersectSets<T>(a: Set<T>, b: Set<T>): Set<T> {
    const result = new Set<T>();
    for (const item of Array.from(a)) {
      if (b.has(item)) result.add(item);
    }
    return result;
  }

  // ─────────────────────────────────────────────────────────────────
  // STATISTICS
  // ─────────────────────────────────────────────────────────────────

  getStats(): KnowledgeBaseStats {
    const rulesByDomain: Record<RuleDomain, number> = {
      "session-selection": 0,
      "widget-selection": 0,
      "step-ordering": 0,
      "archetype-selection": 0,
      "ingredient-selection": 0,
      "safety": 0,
      "personalization": 0,
    };

    const rulesByPriority: Record<RulePriority, number> = {
      ABSOLUTE: 0,
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };

    const rulesByBand: Record<number, number> = {};
    for (let b = 0; b <= 10; b++) rulesByBand[b] = 0;

    for (const rule of this.rules) {
      rulesByDomain[rule.domain]++;
      rulesByPriority[rule.priority]++;
      for (let b = rule.bandRange[0]; b <= rule.bandRange[1]; b++) {
        rulesByBand[b]++;
      }
    }

    return {
      totalRules: this.rules.length,
      rulesByDomain,
      rulesByPriority,
      rulesByBand,
      indexSizes: {
        byId: this.index.byId.size,
        byDomain: this.index.byDomain.size,
        byPriority: this.index.byPriority.size,
        byBand: this.index.byBand.size,
        byBandRange: this.index.byBandRange.size,
        byTags: this.index.byTags.size,
        byLoop: this.index.byLoop.size,
        byTimeOfDay: this.index.byTimeOfDay.size,
        byMood: this.index.byMood.size,
        byEnergy: this.index.byEnergy.size,
        byCrisis: this.index.byCrisis.size,
        byOverriding: this.index.byOverriding.size,
      },
      lastUpdated: new Date().toISOString(),
    };
  }
}

// ─────────────────────────────────────────────────────────────────────
// FACTORY
// ─────────────────────────────────────────────────────────────────────

export function createRuleIndexer(rules?: Rule[]): RuleIndexer {
  const indexer = new RuleIndexer();
  if (rules) indexer.buildIndex(rules);
  return indexer;
}