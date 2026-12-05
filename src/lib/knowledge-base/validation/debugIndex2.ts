import { getKnowledgeBase } from "@/lib/knowledge-base/mod";

const kb = getKnowledgeBase();
kb["initialize"]();

const indexer = kb["sessionIndexer"]["index"];

console.log("Mood index keys:", Array.from(indexer.byMood.keys()));
console.log("TimeOfDay index keys:", Array.from(indexer.byTimeOfDay.keys()));
console.log("Energy index keys:", Array.from(indexer.byEnergy.keys()));

console.log("\nMood 'curious':", indexer.byMood.get("curious") ? Array.from(indexer.byMood.get("curious")!) : "NOT FOUND");
console.log("Mood 'open':", indexer.byMood.get("open") ? Array.from(indexer.byMood.get("open")!) : "NOT FOUND");
console.log("TimeOfDay 'evening':", indexer.byTimeOfDay.get("evening") ? Array.from(indexer.byTimeOfDay.get("evening")!) : "NOT FOUND");
console.log("TimeOfDay 'morning':", indexer.byTimeOfDay.get("morning") ? Array.from(indexer.byTimeOfDay.get("morning")!) : "NOT FOUND");
console.log("Energy 'medium':", indexer.byEnergy.get("medium") ? Array.from(indexer.byEnergy.get("medium")!) : "NOT FOUND");
console.log("Band 2:", indexer.byBand.get(2) ? Array.from(indexer.byBand.get(2)!) : "NOT FOUND");