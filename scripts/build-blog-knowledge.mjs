// Build the compact blog knowledge graph used by the session composer.
// Run: node_modules/.bin/vite-node scripts/build-blog-knowledge.mjs
import fs from "node:fs";
import { KNOWLEDGE_ESSAYS } from "../src/data/knowledgeEssays.ts";
import { LOOPS } from "../src/data/loops.ts";
import { newConceptsAsBlogPosts } from "../src/data/newConceptBlogPosts.ts";
import { deepConceptsAsBlogPosts } from "../src/data/deepConceptBlogPosts.ts";
import { thirdConceptsAsBlogPosts } from "../src/data/thirdConceptBlogPosts.ts";
import { SESSION_DOMAINS } from "../src/lib/session/universe/taxonomy.ts";
import { loopSlug, slugify } from "../src/lib/seoUtils.ts";

const jsonPosts = JSON.parse(fs.readFileSync("public/blog-posts.json", "utf8"));

const DOMAIN_ALIASES = {
  observation: ["observe", "watching", "witness", "witnessing", "notice", "noticing", "sakshi", "mindfulness", "vipassana", "sati", "awareness"],
  self_inquiry: ["self-inquiry", "self inquiry", "inquiry", "who am i", "neti neti", "vichara", "questioning", "self-knowledge"],
  attention: ["attention", "concentration", "dharana", "distraction", "attentional", "focusing"],
  focus: ["focus", "deep work", "procrastination", "productivity", "task", "flow"],
  thought: ["thought", "thoughts", "thinking", "overthinking", "rumination", "worry", "mental", "mind", "judgment", "inner critic", "cognitive"],
  emotion: ["emotion", "emotional", "feeling", "feelings", "anger", "sadness", "fear", "shame", "grief", "jealousy", "loneliness", "anxiety", "resentment"],
  regulation: ["regulation", "regulate", "calm", "soothe", "impulse", "urge", "reactivity", "pause", "self-control", "grounding"],
  body: ["body", "somatic", "tension", "pain", "posture", "sensation", "interoception", "touch", "muscle"],
  energy: ["energy", "vitality", "fatigue", "tired", "prana", "rest", "exhaustion", "burnout"],
  breath: ["breath", "breathe", "breathing", "pranayama", "exhale", "inhale", "respir"],
  sleep: ["sleep", "insomnia", "night", "circadian", "dream", "dreams", "bedtime", "rest"],
  stress: ["stress", "overwhelm", "nervous system", "panic", "burnout", "tension", "cortisol"],
  identity: ["identity", "ego", "self-concept", "role", "roles", "mask", "who am i", "self-image"],
  beliefs: ["belief", "beliefs", "conditioning", "assumption", "limiting", "story", "mindset", "programming"],
  shadow: ["shadow", "projection", "denial", "disowned", "trigger", "subconscious", "unconscious", "repression"],
  relationship: ["relationship", "relationships", "partner", "marriage", "family", "friend", "friendship", "conflict", "boundary", "boundaries", "love"],
  communication: ["communication", "speak", "speaking", "voice", "listen", "listening", "expression", "honesty", "conversation"],
  habits: ["habit", "habits", "routine", "behaviour", "behavior", "consistency", "loop", "loops", "ritual", "addiction"],
  discipline: ["discipline", "willpower", "commitment", "mastery", "self-discipline", "effort", "perseverance"],
  purpose: ["purpose", "meaning", "direction", "dharma", "values", "calling", "life path", "vision"],
  creativity: ["creativity", "creative", "art", "artist", "imagination", "idea", "play", "making"],
  memory: ["memory", "memories", "past", "childhood", "nostalgia", "forgetting", "recall", "remember"],
  yogic: ["yoga", "sutra", "sutras", "patanjali", "vedanta", "bhakti", "jnana", "karma", "raja", "tantra", "mantra", "upanishad", "gita", "yogi", "adiyogi"],
  compassion: ["compassion", "kindness", "gratitude", "metta", "seva", "service", "forgiveness", "empathy", "love"],
  integration: ["integration", "integrate", "transform", "transformation", "closure", "carry", "review", "wholeness"],
};

const STOP = new Set(["the", "and", "of", "a", "an", "to", "in", "for", "on", "with", "is", "are", "your", "you", "this", "that", "it", "as", "by", "from", "or", "not", "what", "why", "how", "when", "all", "without", "into", "at", "be", "can", "do", "does", "more", "than", "one", "two", "about"]);
const ANGLE_LABELS = /^(what it actually is|how it shows up|why it happens|the practice|the trap|the shadow side|in relationships|in work and money|in the body|integration|consciousness|awareness|practice)$/i;

function escapeRe(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function domainScores(text) {
  const t = " " + String(text || "").toLowerCase().replace(/[^a-z0-9\s-]/g, " ").replace(/\s+/g, " ") + " ";
  const out = new Map();
  for (const d of SESSION_DOMAINS) {
    let s = 0;
    for (const alias of DOMAIN_ALIASES[d.id] ?? []) {
      const re = new RegExp(`(?:^|[^a-z0-9])${escapeRe(alias)}(?:$|[^a-z0-9])`, "g");
      const hits = t.match(re);
      if (hits) s += hits.length * (alias.includes(" ") ? 2.2 : 1);
    }
    if (s > 0) out.set(d.id, s);
  }
  return out;
}

function argmaxDomain(votes, fallback = "integration") {
  let best = fallback;
  let max = -1;
  const order = SESSION_DOMAINS.map((d) => d.id);
  for (const id of order) {
    const v = votes.get(id) ?? 0;
    if (v > max) {
      max = v;
      best = id;
    }
  }
  return best;
}

const concepts = new Map();
function conceptId(label) {
  return slugify(label).slice(0, 64);
}

function ensureConcept(rawLabel, ctx = {}) {
  const label = String(rawLabel || "").replace(/\s+/g, " ").trim().replace(/^["“”']|["“”']$/g, "");
  if (!label || label.length < 3 || label.length > 64) return null;
  if (ANGLE_LABELS.test(label)) return null;
  const id = conceptId(label);
  if (!id || id.length < 2 || STOP.has(id)) return null;
  if (!concepts.has(id)) {
    concepts.set(id, { id, label: label.toLowerCase(), domains: new Map(), loopIds: [], articles: [], keywords: new Set(), weight: 0 });
  }
  const c = concepts.get(id);
  if (ctx.domainText) {
    for (const [d, s] of domainScores(ctx.domainText)) c.domains.set(d, (c.domains.get(d) ?? 0) + s * (ctx.weight ?? 1));
  }
  if (ctx.loopId && !c.loopIds.includes(ctx.loopId)) c.loopIds.push(ctx.loopId);
  if (ctx.article && !c.articles.includes(ctx.article)) c.articles.push(ctx.article);
  if (ctx.keyword) c.keywords.add(String(ctx.keyword).toLowerCase());
  c.weight += ctx.weight ?? 1;
  return c;
}

// 1. Knowledge essays (canonical, highest signal)
const articles = [];
for (const e of KNOWLEDGE_ESSAYS) {
  const kws = String(e.keywords || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ids = [];
  for (const kw of kws) {
    const c = ensureConcept(kw, { domainText: `${e.categoryLabel} ${e.category} ${e.title} ${e.subtitle} ${e.metaDescription} ${kw}`, article: e.slug, keyword: kw, weight: 3 });
    if (c) ids.push(c.id);
  }
  const cat = ensureConcept(e.categoryLabel, { domainText: `${e.categoryLabel} ${e.title} ${e.keywords}`, article: e.slug, weight: 1.5 });
  if (cat) ids.push(cat.id);
  articles.push({
    slug: e.slug,
    title: e.title,
    pillar: e.categoryLabel || "Knowledge",
    type: "essay",
    concepts: [...new Set(ids)],
    ...(e.practiceLinks && e.practiceLinks.length ? { practiceLinks: e.practiceLinks.slice(0, 4) } : {}),
  });
}

// 2. JSON posts (330 long-form articles)
for (const p of jsonPosts) {
  const kws = String(p.keyword || "").split(",").map((s) => s.trim()).filter(Boolean);
  const ids = [];
  for (const kw of kws) {
    const c = ensureConcept(kw, { domainText: `${p.title} ${p.keyword} ${p.pillar} ${p.metaDescription || ""}`, article: p.slug, keyword: kw, weight: 1.2 });
    if (c) ids.push(c.id);
  }
  if (p.pillar) {
    const pc = ensureConcept(p.pillar, { domainText: `${p.pillar} ${p.title}`, article: p.slug, weight: 0.5 });
    if (pc) ids.push(pc.id);
  }
  articles.push({
    slug: p.slug,
    title: p.title,
    pillar: p.pillar || "Journal",
    type: "post",
    concepts: [...new Set(ids)],
  });
}

// 3. Loops (650) → concept + loop link + loop-blog slug
const loopD = LOOPS.map((loop) => {
  const slug = loopSlug(loop);
  const text = `${loop.name} ${loop.description} ${loop.subcategory} ${(loop.keywords || []).join(" ")} ${loop.related_dimension}`;
  const c = ensureConcept(loop.name, { domainText: text, loopId: loop.id, article: slug, weight: 2.2 });
  if (c) for (const kw of loop.keywords || []) c.keywords.add(String(kw).toLowerCase());
  return c ? c.id : null;
});
void loopD;

// 4. Concept families (new/deep/third concept posts) → family-level concepts only.
// The 30k+ long-tail angle posts are represented by their ~60 families so the
// knowledge graph stays compact enough to ship with the composer.
const conceptPostsSample = [
  ...newConceptsAsBlogPosts().slice(0, 1200),
  ...deepConceptsAsBlogPosts().slice(0, 1200),
  ...thirdConceptsAsBlogPosts().slice(0, 1200),
];
const familyConcepts = new Map();
for (const p of conceptPostsSample) {
  const title = String(p.title || "");
  if (!title.includes("·")) continue;
  const family = title.split("·").pop().trim();
  const familySlug = slugify(family);
  if (!family || family.length > 45 || familyConcepts.has(familySlug)) continue;
  familyConcepts.set(familySlug, { label: family, pillar: p.pillar || "", keywords: `${family} ${p.pillar || ""} ${p.metaDescription || ""}`.slice(0, 300) });
}
for (const f of familyConcepts.values()) {
  ensureConcept(f.label, { domainText: f.keywords, weight: 0.8 });
}
console.log(`concept families: ${familyConcepts.size}`);

// Finalize
const outConcepts = [...concepts.values()]
  .filter((c) => c.weight > 0)
  .sort((a, b) => b.weight - a.weight || a.id.localeCompare(b.id))
  .map((c) => ({
    id: c.id,
    label: c.label,
    domain: argmaxDomain(c.domains),
    ...(c.loopIds.length ? { loopIds: c.loopIds.slice(0, 3) } : {}),
    articles: c.articles.slice(0, 3),
    keywords: [...c.keywords].filter((k) => k.length >= 3).slice(0, 6),
    weight: Math.round(c.weight * 10) / 10,
  }));

const conceptSet = new Set(outConcepts.map((c) => c.id));
const outArticles = articles
  .map((a) => ({ ...a, concepts: a.concepts.filter((id) => conceptSet.has(id)) }))
  .filter((a) => a.concepts.length > 0);

const header = `// AUTO-GENERATED by scripts/build-blog-knowledge.mjs — do not edit by hand.
// Source: ${KNOWLEDGE_ESSAYS.length} knowledge essays + ${jsonPosts.length} journal articles + ${LOOPS.length} loops + ${familyConcepts.size} concept families.
import type { SessionDomainId } from "@/lib/session/universe/types";

export interface KBConcept {
  id: string;
  label: string;
  domain: SessionDomainId;
  loopIds?: string[];
  /** Article slugs (blog posts / essays / loop essays) where this concept appears. */
  articles: string[];
  /** Keywords/phrases linked to this concept (used for intent matching). */
  keywords: string[];
  weight: number;
}

export interface KBArticle {
  slug: string;
  title: string;
  pillar: string;
  type: "essay" | "post";
  concepts: string[];
  practiceLinks?: { label: string; href: string }[];
}

`;
const body = `export const KB_CONCEPTS: KBConcept[] = ${JSON.stringify(outConcepts)};\n\nexport const KB_ARTICLES: KBArticle[] = ${JSON.stringify(outArticles)};\n`;
fs.writeFileSync("src/lib/knowledge/blogKnowledge.generated.ts", header + body, "utf8");
const bytes = Buffer.byteLength(header + body, "utf8");
console.log(`concepts: ${outConcepts.length}, articles: ${outArticles.length}, file: ${(bytes / 1024).toFixed(0)} KB`);
const domainCount = {};
for (const c of outConcepts) domainCount[c.domain] = (domainCount[c.domain] ?? 0) + 1;
console.log("by domain:", JSON.stringify(domainCount));
