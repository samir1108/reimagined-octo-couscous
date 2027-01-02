import { TEMPLE_GUIDES, isRealMaster } from "../../../temple-guides";
import type { PracticeTaxonomyDomain } from "../taxonomy/types";
import { MASTER_CATEGORY_FAMILIES } from "./categories";
import { NEW_MASTERS, type MasterSeed } from "./newMasters";

export type MasterTier = "flagship" | "standard" | "light";

export const FLAGSHIP_MASTER_IDS: readonly string[] = [
  "krishna",
  "buddha",
  "patanjali",
  "ramana",
  "rumi",
  "kabir",
  "laotzu",
  "nanak",
  "shankaracharya",
  "adiyogi",
  "gorakhnath",
  "vivekananda",
  "yogananda",
  "milarepa",
  "nisargadatta",
  "mahavira",
  "socrates",
  "marcus",
  "epictetus",
  "seneca",
  "confucius",
  "zhuangzi",
  "ashtavakra",
  "yajnavalkya",
  "gaudapada",
  "ksemaraja",
  "tilopa",
  "naropa",
  "longchenpa",
  "thich-nhat-hanh",
  "s-n-goenka",
  "ajahn-chah",
  "carl-jung",
  "victor-frankl",
  "gandhi",
  "carl-rogers",
  "aaron-beck",
  "jon-kabat-zinn",
  "swami-rama",
  "mother-teresa",
];

export const LIGHT_MASTER_IDS: readonly string[] = [
  "mirror-maya",
  "tula",
  "vajra-control",
  "prana-rakshak",
  "kavi-narrator",
  "aasakti",
  "bandhu",
  "kaal-time",
  "citta-untangler",
  "ojas",
  "drishti-focus",
  "ahamkara",
  "lakshmi-ai",
  "kama",
  "maatru",
  "karma-yogi",
  "arogya",
  "soka",
  "mitra",
  "vivaha",
  "shakti-vriddha",
  "adhyayan",
  "vyasana",
  "atithi",
  "kishora",
  "prism",
  "bhairavi-trauma",
  "kala-creator",
  "aashraya",
  "seva-warrior",
  "silicon-sage",
  "chandra-cycles",
  "vira",
  "mitra-ai",
  "sakshi",
  "atman",
  "svapna",
  "smriti",
  "hridaya",
  "jyotisha",
];

const FLAGSHIP_SET = new Set(FLAGSHIP_MASTER_IDS);
const LIGHT_SET = new Set(LIGHT_MASTER_IDS);

const FAMILY_BY_ID = new Map(MASTER_CATEGORY_FAMILIES.map((family) => [family.id, family]));

const EMOJI_BY_CATEGORY = new Map(
  MASTER_CATEGORY_FAMILIES.map((family) => [family.id, family.emoji]),
);

export function masterTier(masterId: string): MasterTier {
  if (FLAGSHIP_SET.has(masterId)) return "flagship";
  if (LIGHT_SET.has(masterId)) return "light";
  return "standard";
}

export function practiceCountForTier(tier: MasterTier): number {
  if (tier === "flagship") return 14;
  if (tier === "light") return 6;
  return 10;
}

export interface MasterProfile {
  id: string;
  name: string;
  title: string;
  category: string;
  tradition: string;
  era: string;
  method: string;
  tier: MasterTier;
  practiceCount: number;
  domain: PracticeTaxonomyDomain;
}

function slugWords(value: string): string[] {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9 ]+/g, " ")
    .split(/\s+/)
    .filter((word) => word.length > 2);
}

function emojiForCategory(category: string): string {
  return EMOJI_BY_CATEGORY.get(category) ?? "\u{1F9D8}";
}

function buildDomain(
  number: number,
  input: {
    id: string;
    name: string;
    category: string;
    method: string;
    keywords: string[];
    emoji?: string;
  },
): PracticeTaxonomyDomain {
  const family = FAMILY_BY_ID.get(input.category);
  const nameWords = new Set(slugWords(input.name));
  const ownKeywords = input.keywords.filter((keyword) => {
    const key = keyword.toLowerCase();
    return key !== input.id.toLowerCase() && !nameWords.has(key);
  });
  return {
    id: input.id,
    number,
    familyId: input.category as PracticeTaxonomyDomain["familyId"],
    name: input.name,
    emoji: input.emoji ?? emojiForCategory(input.category),
    objective: input.method,
    capabilities: [input.method, "Inner practice", "Everyday application"],
    keywords: [
      ...new Set([
        ...ownKeywords,
        ...slugWords(input.name).slice(0, 2),
        ...(family ? [family.shortName.toLowerCase()] : []),
      ]),
    ],
  };
}

interface RosterEntry {
  profile: Omit<MasterProfile, "domain">;
  domain: PracticeTaxonomyDomain;
}

function buildRoster(): RosterEntry[] {
  const entries: RosterEntry[] = [];
  let number = 1;

  const existing = TEMPLE_GUIDES.filter((guide) => isRealMaster(guide.id));
  for (const guide of existing) {
    const category = guide.category ?? "philosophy-wisdom";
    const method = guide.keyTeaching?.trim() || guide.title;
    const tier = masterTier(guide.id);
    const domain = buildDomain(number, {
      id: guide.id,
      name: guide.name,
      category,
      method,
      keywords: [guide.path, ...slugWords(guide.name)],
      emoji: emojiForCategory(category),
    });
    entries.push({
      profile: {
        id: guide.id,
        name: guide.name,
        title: guide.title,
        category,
        tradition: "Sanatana Dharma",
        era: "Historical",
        method,
        tier,
        practiceCount: practiceCountForTier(tier),
      },
      domain,
    });
    number += 1;
  }

  for (const seed of NEW_MASTERS) {
    const tier = masterTier(seed.id);
    const domain = buildDomain(number, {
      id: seed.id,
      name: seed.name,
      category: seed.category,
      method: seed.method,
      keywords: seed.keywords,
    });
    entries.push({
      profile: {
        id: seed.id,
        name: seed.name,
        title: seed.title,
        category: seed.category,
        tradition: seed.tradition,
        era: seed.era,
        method: seed.method,
        tier,
        practiceCount: practiceCountForTier(tier),
      },
      domain,
    });
    number += 1;
  }

  return entries;
}

const ROSTER = buildRoster();

export const MASTER_PROFILES: MasterProfile[] = ROSTER.map((entry) => ({
  ...entry.profile,
  domain: entry.domain,
}));

export const MASTER_PROFILE_BY_ID = new Map(MASTER_PROFILES.map((profile) => [profile.id, profile]));

export const MASTER_DOMAINS: PracticeTaxonomyDomain[] = ROSTER.map((entry) => entry.domain);

export { NEW_MASTERS, type MasterSeed };
