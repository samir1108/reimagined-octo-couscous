/**
 * SCALING UTILITIES
 * ────────────────────────────────────────────────
 * Sharding, caching, and batch operations for 100M+ rules scale.
 */

import type {
  Rule,
  RuleDomain,
  RulePriority,
  UserContext,
  ShardConfig,
  CacheConfig,
  BatchOperation,
  KnowledgeBaseStats,
} from "../types";

import { RuleIndexer } from "../indexes/ruleIndex";
import { matchRules } from "../engine/ruleEngine";

// ─────────────────────────────────────────────────────────────────────
// SHARDING
// ─────────────────────────────────────────────────────────────────────

export interface Shard {
  id: string;
  config: ShardConfig;
  indexer: RuleIndexer;
  ruleCount: number;
  lastUpdated: number;
  isHealthy: boolean;
}

export class RuleShardManager {
  private shards: Map<string, Shard> = new Map();
  private config: ShardConfig;
  private shardKeyExtractors: Map<string, (rule: Rule) => string> = new Map();

  constructor(config: ShardConfig) {
    this.config = config;
    this.initializeShardKeyExtractors();
    this.createShards();
  }

  private initializeShardKeyExtractors(): void {
    this.shardKeyExtractors.set("band", (rule) => `${rule.bandRange[0]}-${rule.bandRange[1]}`);
    this.shardKeyExtractors.set("domain", (rule) => rule.domain);
    this.shardKeyExtractors.set("priority", (rule) => rule.priority);
    this.shardKeyExtractors.set("hash", (rule) => this.hashString(rule.id) % this.config.shardCount + "");
    this.shardKeyExtractors.set("userId", () => "global"); // Rules are not user-specific
  }

  private createShards(): void {
    for (let i = 0; i < this.config.shardCount; i++) {
      const shardId = `shard_${i}`;
      this.shards.set(shardId, {
        id: shardId,
        config: this.config,
        indexer: new RuleIndexer(),
        ruleCount: 0,
        lastUpdated: Date.now(),
        isHealthy: true,
      });
    }
  }

  private hashString(str: string): number {
    let hash = 0;
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i);
      hash = (hash << 5) - hash + char;
      hash |= 0;
    }
    return Math.abs(hash);
  }

  private getShardForRule(rule: Rule): Shard {
    const extractor = this.shardKeyExtractors.get(this.config.shardKey) || this.shardKeyExtractors.get("hash")!;
    const key = extractor(rule);
    const shardIndex = this.hashString(key) % this.config.shardCount;
    const shardId = `shard_${shardIndex}`;
    return this.shards.get(shardId)!;
  }

  // ─────────────────────────────────────────────────────────────────
  // SHARD OPERATIONS
  // ─────────────────────────────────────────────────────────────────

  addRule(rule: Rule): void {
    const shard = this.getShardForRule(rule);
    shard.indexer.addRule(rule);
    shard.ruleCount++;
    shard.lastUpdated = Date.now();
  }

  addRules(rules: Rule[]): void {
    for (const rule of rules) {
      this.addRule(rule);
    }
  }

  removeRule(ruleId: string): boolean {
    // Need to find which shard has the rule
    for (const shard of Array.from(this.shards.values())) {
      if (shard.indexer.getRuleById(ruleId)) {
        const removed = shard.indexer.removeRule(ruleId);
        if (removed) {
          shard.ruleCount--;
          shard.lastUpdated = Date.now();
        }
        return removed;
      }
    }
    return false;
  }

  getRuleById(ruleId: string): Rule | undefined {
    for (const shard of Array.from(this.shards.values())) {
      const rule = shard.indexer.getRuleById(ruleId);
      if (rule) return rule;
    }
    return undefined;
  }

  queryRules(context: UserContext, domain?: RuleDomain): Rule[] {
    // Query all shards in parallel and merge results
    const allRules: Rule[] = [];
    for (const shard of Array.from(this.shards.values())) {
      if (!shard.isHealthy) continue;
      const rules = shard.indexer.queryForContext(context, domain);
      allRules.push(...rules);
    }
    return allRules;
  }

  matchRules(context: UserContext, domain?: RuleDomain) {
    const candidates = this.queryRules(context, domain);
    return matchRules(candidates, context, domain);
  }

  getStats(): KnowledgeBaseStats & { shards: ShardStats[] } {
    let totalRules = 0;
    const shardStats: ShardStats[] = [];

    for (const shard of Array.from(this.shards.values())) {
      const stats = shard.indexer.getStats();
      totalRules += stats.totalRules;
      shardStats.push({
        shardId: shard.id,
        ruleCount: shard.ruleCount,
        isHealthy: shard.isHealthy,
        lastUpdated: shard.lastUpdated,
        indexSizes: stats.indexSizes,
      });
    }

    // Merge domain/priority stats across shards
    const mergedStats = this.mergeShardStats(shardStats);
    return { ...mergedStats, totalRules, shards: shardStats };
  }

  private mergeShardStats(shardStats: ShardStats[]): KnowledgeBaseStats {
    const rulesByDomain: KnowledgeBaseStats["rulesByDomain"] = {
      "session-selection": 0,
      "widget-selection": 0,
      "step-ordering": 0,
      "archetype-selection": 0,
      "ingredient-selection": 0,
      "safety": 0,
      "personalization": 0,
    };

    const rulesByPriority: KnowledgeBaseStats["rulesByPriority"] = {
      ABSOLUTE: 0,
      CRITICAL: 0,
      HIGH: 0,
      MEDIUM: 0,
      LOW: 0,
    };

    const rulesByBand: KnowledgeBaseStats["rulesByBand"] = {};
    for (let b = 0; b <= 10; b++) rulesByBand[b] = 0;

    const indexSizes: KnowledgeBaseStats["indexSizes"] = {};

    for (const stat of shardStats) {
      // Note: This is approximate since we don't have per-shard domain breakdown
      // In production, each shard would track its own domain stats
    }

    return {
      totalRules: 0, // Will be set by caller
      rulesByDomain,
      rulesByPriority,
      rulesByBand,
      indexSizes,
      lastUpdated: new Date().toISOString(),
    };
  }

  // ─────────────────────────────────────────────────────────────────
  // SHARD MAINTENANCE
  // ─────────────────────────────────────────────────────────────────

  rebalance(): void {
    // Collect all rules
    const allRules: Rule[] = [];
    for (const shard of Array.from(this.shards.values())) {
      allRules.push(...shard.indexer.getAllRules());
    }

    // Clear all shards
    for (const shard of Array.from(this.shards.values())) {
      shard.indexer = new RuleIndexer();
      shard.ruleCount = 0;
    }

    // Redistribute
    this.addRules(allRules);
  }

  markShardUnhealthy(shardId: string): void {
    const shard = this.shards.get(shardId);
    if (shard) shard.isHealthy = false;
  }

  markShardHealthy(shardId: string): void {
    const shard = this.shards.get(shardId);
    if (shard) shard.isHealthy = true;
  }

  getShard(shardId: string): Shard | undefined {
    return this.shards.get(shardId);
  }

  getAllShards(): Shard[] {
    return Array.from(this.shards.values());
  }
}

interface ShardStats {
  shardId: string;
  ruleCount: number;
  isHealthy: boolean;
  lastUpdated: number;
  indexSizes: Record<string, number>;
}

// ─────────────────────────────────────────────────────────────────────
// CACHING
// ─────────────────────────────────────────────────────────────────────

export interface CacheEntry<T> {
  key: string;
  value: T;
  timestamp: number;
  accessCount: number;
  lastAccessed: number;
  ttl: number;
}

export class RuleCache {
  private cache: Map<string, CacheEntry<unknown>> = new Map();
  private config: CacheConfig;
  private maxSize: number;

  constructor(config: CacheConfig) {
    this.config = config;
    this.maxSize = config.maxSize;
  }

  private generateKey(prefix: string, params: Record<string, unknown>): string {
    const sorted = Object.keys(params).sort().map((k) => `${k}:${JSON.stringify(params[k])}`).join("|");
    return `${prefix}:${sorted}`;
  }

  get<T>(prefix: string, params: Record<string, unknown>): T | null {
    if (!this.config.enabled) return null;

    const key = this.generateKey(prefix, params);
    const entry = this.cache.get(key);

    if (!entry) return null;

    // Check TTL
    if (Date.now() - entry.timestamp > entry.ttl) {
      this.cache.delete(key);
      return null;
    }

    // Update access stats
    entry.accessCount++;
    entry.lastAccessed = Date.now();
    return entry.value as T;
  }

  set<T>(prefix: string, params: Record<string, unknown>, value: T, customTtl?: number): void {
    if (!this.config.enabled) return;

    const key = this.generateKey(prefix, params);

    // Evict if at capacity
    if (this.cache.size >= this.maxSize) {
      this.evict();
    }

    this.cache.set(key, {
      key,
      value,
      timestamp: Date.now(),
      accessCount: 1,
      lastAccessed: Date.now(),
      ttl: customTtl || this.config.ttlMs,
    });
  }

  private evict(): void {
    let victim: string | null = null;
    let victimScore = Infinity;

    for (const [key, entry] of Array.from(this.cache.entries())) {
      let score: number;
      switch (this.config.strategy) {
        case "lru":
          score = entry.lastAccessed;
          break;
        case "lfu":
          score = entry.accessCount;
          break;
        case "fifo":
          score = entry.timestamp;
          break;
        default:
          score = entry.lastAccessed;
      }

      if (score < victimScore) {
        victimScore = score;
        victim = key;
      }
    }

    if (victim) this.cache.delete(victim);
  }

  invalidate(prefix?: string): number {
    if (!prefix) {
      const count = this.cache.size;
      this.cache.clear();
      return count;
    }

    let count = 0;
    for (const key of Array.from(this.cache.keys())) {
      if (key.startsWith(prefix + ":")) {
        this.cache.delete(key);
        count++;
      }
    }
    return count;
  }

  getStats(): { size: number; maxSize: number; hitRate: number } {
    let totalAccess = 0;
    let hits = 0;
    for (const entry of Array.from(this.cache.values())) {
      totalAccess += entry.accessCount;
      hits += entry.accessCount > 1 ? 1 : 0;
    }
    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hitRate: totalAccess > 0 ? hits / totalAccess : 0,
    };
  }
}

// ─────────────────────────────────────────────────────────────────────
// BATCH OPERATIONS
// ─────────────────────────────────────────────────────────────────────

export interface BatchResult {
  processed: number;
  succeeded: number;
  failed: number;
  errors: Array<{ index: number; error: string }>;
  durationMs: number;
}

export class BatchProcessor {
  private cache: RuleCache;

  constructor(cache: RuleCache) {
    this.cache = cache;
  }

  async processBatch(operation: BatchOperation, shardManager: RuleShardManager): Promise<BatchResult> {
    const startTime = Date.now();
    const result: BatchResult = {
      processed: 0,
      succeeded: 0,
      failed: 0,
      errors: [],
      durationMs: 0,
    };

    const batchSize = 1000;
    const rules = operation.rules;

    for (let i = 0; i < rules.length; i += batchSize) {
      const batch = rules.slice(i, i + batchSize);

      for (let j = 0; j < batch.length; j++) {
        const rule = batch[j];
        result.processed++;

        try {
          switch (operation.type) {
            case "insert":
            case "upsert":
              shardManager.addRule(rule);
              // Invalidate relevant cache entries
              this.cache.invalidate(`query:${rule.domain}`);
              this.cache.invalidate(`rule:${rule.id}`);
              break;
            case "update":
              shardManager.removeRule(rule.id);
              shardManager.addRule(rule);
              this.cache.invalidate(`query:${rule.domain}`);
              this.cache.invalidate(`rule:${rule.id}`);
              break;
            case "delete":
              shardManager.removeRule(rule.id);
              this.cache.invalidate(`rule:${rule.id}`);
              break;
          }
          result.succeeded++;
        } catch (error) {
          result.failed++;
          result.errors.push({ index: i + j, error: String(error) });
        }
      }

      // Allow event loop to breathe
      if (operation.options?.async && i + batchSize < rules.length) {
        await new Promise((resolve) => setImmediate(resolve));
      }
    }

    result.durationMs = Date.now() - startTime;
    return result;
  }
}

// ─────────────────────────────────────────────────────────────────────
// DISTRIBUTED KNOWLEDGE BASE (for multi-node deployments)
// ─────────────────────────────────────────────────────────────────────

export interface DistributedConfig {
  nodeId: string;
  nodes: string[];
  replicationFactor: number;
  consistencyLevel: "eventual" | "strong" | "quorum";
}

export class DistributedKnowledgeBase {
  private localShardManager: RuleShardManager;
  private cache: RuleCache;
  private batchProcessor: BatchProcessor;
  private config: DistributedConfig;

  constructor(shardConfig: ShardConfig, cacheConfig: CacheConfig, distributedConfig: DistributedConfig) {
    this.localShardManager = new RuleShardManager(shardConfig);
    this.cache = new RuleCache(cacheConfig);
    this.batchProcessor = new BatchProcessor(this.cache);
    this.config = distributedConfig;
  }

  // Local operations (fast path)
  getLocalRule(ruleId: string): Rule | undefined {
    // Check cache first
    const cached = this.cache.get<Rule>("rule", { id: ruleId });
    if (cached) return cached;

    const rule = this.localShardManager.getRuleById(ruleId);
    if (rule) {
      this.cache.set("rule", { id: ruleId }, rule);
    }
    return rule;
  }

  matchLocalRules(context: UserContext, domain?: RuleDomain) {
    const cacheKey = this.generateContextCacheKey(context, domain);
    const cached = this.cache.get<Rule[]>("match", { key: cacheKey });
    if (cached) return cached;

    const result = this.localShardManager.matchRules(context, domain);
    this.cache.set("match", { key: cacheKey }, result);
    return result;
  }

  private generateContextCacheKey(context: UserContext, domain?: RuleDomain): string {
    const keyParts = [
      `band:${context.band}`,
      `time:${context.timeOfDay}`,
      `energy:${context.energyLevel}`,
      `mood:${context.mood}`,
      `loops:${context.activeLoops.sort().join(",")}`,
      `crisis:${context.crisisFlag}`,
      domain ? `domain:${domain}` : "",
    ];
    return keyParts.filter(Boolean).join("|");
  }

  // Replication (async, fire-and-forget)
  async replicateRule(rule: Rule, targetNodes?: string[]): Promise<void> {
    const nodes = targetNodes || this.config.nodes.filter((n) => n !== this.config.nodeId);
    const replicationCount = Math.min(this.config.replicationFactor, nodes.length);

    // In production, this would use a message queue or RPC
    // For now, just log the intent
    console.log(`[Replication] Rule ${rule.id} to ${replicationCount} nodes:`, nodes.slice(0, replicationCount));
  }

  // Consistency repair
  async repairConsistency(ruleIds: string[]): Promise<{ repaired: number; failed: number }> {
    let repaired = 0;
    let failed = 0;

    for (const ruleId of ruleIds) {
      try {
        // In production, compare versions across nodes and reconcile
        // For now, just invalidate local cache
        this.cache.invalidate(`rule:${ruleId}`);
        this.cache.invalidate("match");
        repaired++;
      } catch {
        failed++;
      }
    }

    return { repaired, failed };
  }

  // Get underlying components for advanced use
  getShardManager(): RuleShardManager {
    return this.localShardManager;
  }

  getCache(): RuleCache {
    return this.cache;
  }

  getBatchProcessor(): BatchProcessor {
    return this.batchProcessor;
  }
}

// ─────────────────────────────────────────────────────────────────────
// FACTORY FUNCTIONS
// ─────────────────────────────────────────────────────────────────────

export function createShardManager(config?: Partial<ShardConfig>): RuleShardManager {
  const defaultConfig: ShardConfig = {
    shardCount: 16,
    shardKey: "band",
    replicationFactor: 3,
    ...config,
  };
  return new RuleShardManager(defaultConfig);
}

export function createCache(config?: Partial<CacheConfig>): RuleCache {
  const defaultConfig: CacheConfig = {
    enabled: true,
    ttlMs: 5 * 60 * 1000, // 5 minutes
    maxSize: 10000,
    strategy: "lru",
    ...config,
  };
  return new RuleCache(defaultConfig);
}

export function createBatchProcessor(cache: RuleCache): BatchProcessor {
  return new BatchProcessor(cache);
}

export function createDistributedKB(
  shardConfig: ShardConfig,
  cacheConfig: CacheConfig,
  distributedConfig: DistributedConfig
): DistributedKnowledgeBase {
  return new DistributedKnowledgeBase(shardConfig, cacheConfig, distributedConfig);
}

// ─────────────────────────────────────────────────────────────────────
// PERFORMANCE MONITORING
// ─────────────────────────────────────────────────────────────────────

export interface PerformanceMetrics {
  queryLatencyP50: number;
  queryLatencyP95: number;
  queryLatencyP99: number;
  throughputQps: number;
  cacheHitRate: number;
  shardDistribution: Record<string, number>;
  errorRate: number;
}

export class PerformanceMonitor {
  private latencies: number[] = [];
  private queryCount = 0;
  private errorCount = 0;
  private startTime = Date.now();

  recordQuery(latencyMs: number, isError = false): void {
    this.latencies.push(latencyMs);
    this.queryCount++;
    if (isError) this.errorCount++;

    // Keep only last 10000 latencies
    if (this.latencies.length > 10000) {
      this.latencies = this.latencies.slice(-10000);
    }
  }

  getMetrics(): PerformanceMetrics {
    const sorted = [...this.latencies].sort((a, b) => a - b);
    const p50 = sorted[Math.floor(sorted.length * 0.5)] || 0;
    const p95 = sorted[Math.floor(sorted.length * 0.95)] || 0;
    const p99 = sorted[Math.floor(sorted.length * 0.99)] || 0;

    const elapsedSec = (Date.now() - this.startTime) / 1000;
    const throughput = elapsedSec > 0 ? this.queryCount / elapsedSec : 0;

    return {
      queryLatencyP50: p50,
      queryLatencyP95: p95,
      queryLatencyP99: p99,
      throughputQps: throughput,
      cacheHitRate: 0, // Would need cache reference
      shardDistribution: {},
      errorRate: this.queryCount > 0 ? this.errorCount / this.queryCount : 0,
    };
  }

  reset(): void {
    this.latencies = [];
    this.queryCount = 0;
    this.errorCount = 0;
    this.startTime = Date.now();
  }
}