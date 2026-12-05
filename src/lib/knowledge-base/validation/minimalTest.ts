import { getKnowledgeBase, kbApi } from "@/lib/knowledge-base/mod";

console.log("🚀 Starting minimal validation...");

const kb = getKnowledgeBase();
const stats = kb.getStats();

console.log("KnowledgeBase initialized");
console.log("Total rules:", stats.totalRules);
console.log("By domain:", stats.rulesByDomain);
console.log("By priority:", stats.rulesByPriority);

if (stats.totalRules === 95) {
  console.log("✅ ALL CHECKS PASSED");
} else {
  console.log("❌ Rule count mismatch");
  process.exit(1);
}