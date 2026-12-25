/**
 * wisdom/systems.ts — the fifteen wisdom & symbolic-reflection systems.
 *
 * Every system here is *symbolic reflection*, never measurement and never a
 * prediction. Algorithms are deterministic and offline. The hub is honest
 * about which systems are live, new, and not yet built (Human Design, Gene
 * Keys — marked "coming", not faked).
 */

export type WisdomSystemId =
  | "vedic"
  | "western"
  | "chinese"
  | "karmic"
  | "chaldean"
  | "pythagorean"
  | "karmic_debt"
  | "iching"
  | "tarot"
  | "oracle"
  | "runes"
  | "human_design"
  | "gene_keys"
  | "biorhythm"
  | "ayurveda";

export type WisdomStatus = "live" | "new" | "coming";

export interface WisdomSystemMeta {
  id: WisdomSystemId;
  name: string;
  origin: string;
  purpose: string;
  status: WisdomStatus;
  /** Needs a birth date / name / quiz rather than only today's date. */
  needs: "none" | "birth" | "name" | "quiz";
}

export const WISDOM_SYSTEMS: WisdomSystemMeta[] = [
  { id: "vedic", name: "Vedic Astrology (Jyotish)", origin: "Ancient India", purpose: "Karma & dharma alignment", status: "live", needs: "birth" },
  { id: "western", name: "Western Astrology", origin: "Greco-Roman", purpose: "Psychological profiling", status: "new", needs: "birth" },
  { id: "chinese", name: "Chinese Astrology", origin: "Ancient China", purpose: "Life-cycle timing", status: "new", needs: "birth" },
  { id: "karmic", name: "Karmic Pattern Analysis", origin: "Multi-cultural", purpose: "Recurring-pattern decoding", status: "new", needs: "none" },
  { id: "chaldean", name: "Chaldean Numerology", origin: "Babylon", purpose: "Name-number resonance", status: "new", needs: "name" },
  { id: "pythagorean", name: "Pythagorean Numerology", origin: "Ancient Greece", purpose: "Number-based life path", status: "live", needs: "birth" },
  { id: "karmic_debt", name: "Karmic Debt Numbers", origin: "Western esoteric", purpose: "Unfinished-business detection", status: "new", needs: "birth" },
  { id: "iching", name: "I Ching (Yijing)", origin: "Ancient China", purpose: "Hexagram reflection", status: "new", needs: "none" },
  { id: "tarot", name: "Tarot", origin: "Medieval Europe", purpose: "Symbolic consciousness reflection", status: "new", needs: "none" },
  { id: "oracle", name: "Oracle Cards", origin: "Modern esoteric", purpose: "Intuitive reflection", status: "new", needs: "none" },
  { id: "runes", name: "Runes", origin: "Germanic / Norse", purpose: "Elder Futhark reflection", status: "new", needs: "none" },
  { id: "human_design", name: "Human Design", origin: "Modern (Ra Uru Hu)", purpose: "BodyGraph energy mapping", status: "coming", needs: "birth" },
  { id: "gene_keys", name: "Gene Keys", origin: "Modern (Richard Rudd)", purpose: "64-key contemplation", status: "coming", needs: "birth" },
  { id: "biorhythm", name: "Biorhythms", origin: "Modern + ancient", purpose: "Physical/emotional/intellectual cycles", status: "new", needs: "birth" },
  { id: "ayurveda", name: "Ayurveda", origin: "Ancient India", purpose: "Dosha-based wellness", status: "new", needs: "quiz" },
];

const systemById = new Map<WisdomSystemId, WisdomSystemMeta>(WISDOM_SYSTEMS.map((s) => [s.id, s]));
export function getWisdomSystem(id: WisdomSystemId | string): WisdomSystemMeta | undefined {
  return systemById.get(id as WisdomSystemId);
}

// ── determinism ──────────────────────────────────────────────────────────────

function fnv1a(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function dayKey(date: Date = new Date()): string {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`;
}

function seededIndex(seed: string, length: number): number {
  return length > 0 ? fnv1a(seed) % length : 0;
}

function parseBirthDate(iso: string): Date | null {
  const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso.trim());
  if (!m) return null;
  const [year, month, day] = [Number(m[1]), Number(m[2]), Number(m[3])];
  const date = new Date(year, month - 1, day);
  if (date.getFullYear() !== year || date.getMonth() !== month - 1 || date.getDate() !== day) return null;
  return date;
}

// ── Western astrology (sun sign only — honest, not a chart) ──────────────────

const SUN_SIGNS: Array<{ sign: string; element: "Fire" | "Earth" | "Air" | "Water"; modality: "Cardinal" | "Fixed" | "Mutable"; from: [number, number]; to: [number, number] }> = [
  { sign: "Capricorn", element: "Earth", modality: "Cardinal", from: [12, 22], to: [1, 19] },
  { sign: "Aquarius", element: "Air", modality: "Fixed", from: [1, 20], to: [2, 18] },
  { sign: "Pisces", element: "Water", modality: "Mutable", from: [2, 19], to: [3, 20] },
  { sign: "Aries", element: "Fire", modality: "Cardinal", from: [3, 21], to: [4, 19] },
  { sign: "Taurus", element: "Earth", modality: "Fixed", from: [4, 20], to: [5, 20] },
  { sign: "Gemini", element: "Air", modality: "Mutable", from: [5, 21], to: [6, 20] },
  { sign: "Cancer", element: "Water", modality: "Cardinal", from: [6, 21], to: [7, 22] },
  { sign: "Leo", element: "Fire", modality: "Fixed", from: [7, 23], to: [8, 22] },
  { sign: "Virgo", element: "Earth", modality: "Mutable", from: [8, 23], to: [9, 22] },
  { sign: "Libra", element: "Air", modality: "Cardinal", from: [9, 23], to: [10, 22] },
  { sign: "Scorpio", element: "Water", modality: "Fixed", from: [10, 23], to: [11, 21] },
  { sign: "Sagittarius", element: "Fire", modality: "Mutable", from: [11, 22], to: [12, 21] },
];

export function westernSunSign(birthIso: string): { sign: string; element: string; modality: string } | null {
  const date = parseBirthDate(birthIso);
  if (!date) return null;
  const md = (date.getMonth() + 1) * 100 + date.getDate();
  for (const s of SUN_SIGNS) {
    const from = s.from[0] * 100 + s.from[1];
    const to = s.to[0] * 100 + s.to[1];
    const match = from <= to ? md >= from && md <= to : md >= from || md <= to;
    if (match) return { sign: s.sign, element: s.element, modality: s.modality };
  }
  return null;
}

// ── Chinese astrology (zodiac year) ──────────────────────────────────────────

const CHINESE_ANIMALS = ["Rat", "Ox", "Tiger", "Rabbit", "Dragon", "Snake", "Horse", "Goat", "Monkey", "Rooster", "Dog", "Pig"] as const;
const CHINESE_ELEMENTS = ["Metal", "Metal", "Water", "Water", "Wood", "Wood", "Fire", "Fire", "Earth", "Earth"] as const;

export function chineseZodiac(birthIso: string): { animal: string; element: string; polarity: string } | null {
  const date = parseBirthDate(birthIso);
  if (!date) return null;
  const year = date.getFullYear();
  const animal = CHINESE_ANIMALS[((year - 4) % 12 + 12) % 12];
  const element = CHINESE_ELEMENTS[((year % 10) + 10) % 10];
  const polarity = year % 2 === 0 ? "Yang" : "Yin";
  return { animal, element, polarity };
}

// ── Biorhythm cycles ─────────────────────────────────────────────────────────

export interface BiorhythmReading {
  daysAlive: number;
  physical: number;
  emotional: number;
  intellectual: number;
  dominant: "physical" | "emotional" | "intellectual";
}

export function biorhythm(birthIso: string, on: Date = new Date()): BiorhythmReading | null {
  const birth = parseBirthDate(birthIso);
  if (!birth) return null;
  const days = Math.max(0, Math.floor((on.getTime() - birth.getTime()) / 86_400_000));
  const wave = (period: number): number => Math.round(Math.sin((2 * Math.PI * days) / period) * 100);
  const physical = wave(23);
  const emotional = wave(28);
  const intellectual = wave(33);
  const abs = { physical: Math.abs(physical), emotional: Math.abs(emotional), intellectual: Math.abs(intellectual) };
  const dominant = (Object.keys(abs) as Array<keyof typeof abs>).reduce((a, b) => (abs[a] >= abs[b] ? a : b));
  return { daysAlive: days, physical, emotional, intellectual, dominant };
}

// ── Numerology: Chaldean + Karmic debt ───────────────────────────────────────

const CHALDEAN_MAP: Record<string, number> = {
  A: 1, I: 1, J: 1, Q: 1, Y: 1,
  B: 2, K: 2, R: 2,
  C: 3, G: 3, L: 3, S: 3,
  D: 4, M: 4, T: 4,
  E: 5, H: 5, N: 5, X: 5,
  U: 6, V: 6, W: 6,
  O: 7, Z: 7,
  F: 8, P: 8,
};

function reduceToSingle(n: number): number {
  let x = Math.abs(n);
  while (x > 9 && x !== 11 && x !== 22 && x !== 33) {
    x = String(x).split("").reduce((sum, d) => sum + Number(d), 0);
  }
  return x;
}

export function chaldeanNumerology(name: string): { name: string; compound: number; single: number; note: string } | null {
  const clean = name.trim().toUpperCase().replace(/[^A-Z]/g, "");
  if (clean.length < 2) return null;
  let sum = 0;
  for (const ch of clean) sum += CHALDEAN_MAP[ch] ?? 0;
  if (sum === 0) return null;
  const single = reduceToSingle(sum);
  const note = single === 11 || single === 22 || single === 33 ? "Master number — read with patience." : "Symbolic resonance of the name, not a verdict.";
  return { name: name.trim(), compound: sum, single, note };
}

export function karmicDebt(birthIso: string): { lifePath: number; debt: number | null; note: string } | null {
  const date = parseBirthDate(birthIso);
  if (!date) return null;
  const digits = birthIso.replace(/[^0-9]/g, "").split("").reduce((sum, d) => sum + Number(d), 0);
  // Preserve the raw sum to detect karmic-debt numbers (13, 14, 16, 19).
  let raw = digits;
  while (raw > 31 && raw !== 13 && raw !== 14 && raw !== 16 && raw !== 19 && raw !== 22) {
    raw = String(raw).split("").reduce((sum, d) => sum + Number(d), 0);
  }
  const debts = [13, 14, 16, 19];
  const debt = debts.includes(raw) ? raw : null;
  const lifePath = reduceToSingle(raw);
  const note = debt
    ? `Karmic-debt ${debt}: a recurring theme asked to be met with patience and steady work.`
    : "No karmic-debt number in the life path — a plain path, not an easy one.";
  return { lifePath, debt, note };
}

// ── Tarot — 22 Major Arcana ──────────────────────────────────────────────────

const TAROT: Array<{ name: string; upright: string; reversed: string }> = [
  { name: "The Fool", upright: "A fresh start with nothing guaranteed.", reversed: "Recklessness or fear of beginning." },
  { name: "The Magician", upright: "Skill, focus, the tools are in your hands.", reversed: "Scattered effort or self-deception." },
  { name: "The High Priestess", upright: "Quiet knowing before it becomes words.", reversed: "Ignoring the inner signal." },
  { name: "The Empress", upright: "Care, growth, abundance given time.", reversed: "Neglect or overgiving." },
  { name: "The Emperor", upright: "Structure and the calm of a boundary.", reversed: "Rigidity or loss of ground." },
  { name: "The Hierophant", upright: "A teacher, tradition, a tested path.", reversed: "Repeating rules you no longer believe." },
  { name: "The Lovers", upright: "A real choice made from what matters.", reversed: "Split intention." },
  { name: "The Chariot", upright: "Steady direction holding opposites together.", reversed: "Stalling or forcing." },
  { name: "Strength", upright: "Gentle steadiness that does not need force.", reversed: "Doubt in your own strength." },
  { name: "The Hermit", upright: "Deliberate solitude and one small lamp.", reversed: "Isolation disguised as reflection." },
  { name: "Wheel of Fortune", upright: "The turn is already happening.", reversed: "Resisting a cycle that must move." },
  { name: "Justice", upright: "Cause and effect seen plainly.", reversed: "Avoiding a hard, fair look." },
  { name: "The Hanged Man", upright: "A pause that changes the view.", reversed: "Waiting used as avoidance." },
  { name: "Death", upright: "One form ends; do not dress it up.", reversed: "Clinging to what has finished." },
  { name: "Temperance", upright: "A measured blend, neither too much nor too little.", reversed: "Excess or impatience." },
  { name: "The Devil", upright: "See the chain: it is held by a choice.", reversed: "The choice becomes possible again." },
  { name: "The Tower", upright: "What was false comes down at once.", reversed: "A slow, resisted letting-go." },
  { name: "The Star", upright: "Quiet hope after a hard season.", reversed: "Hope covered over by fatigue." },
  { name: "The Moon", upright: "Not everything is clear — walk softly.", reversed: "Confusion lifting." },
  { name: "The Sun", upright: "Plain warmth and visible clarity.", reversed: "Dimmed joy that is still there." },
  { name: "Judgement", upright: "A wake-up call you can hear now.", reversed: "Ignoring the call a while longer." },
  { name: "The World", upright: "A cycle completed; space for the next.", reversed: "One thread left untied." },
];

export interface DailyCard {
  index: number;
  name: string;
  line: string;
  reversed: boolean;
  note: string;
}

export function tarotOfDay(date: Date = new Date(), key = ""): DailyCard {
  const seed = `${dayKey(date)}|tarot|${key}`;
  const index = seededIndex(seed, TAROT.length);
  const reversed = seededIndex(`${seed}|rev`, 100) < 35;
  const card = TAROT[index];
  return {
    index: index + 1,
    name: card.name,
    line: reversed ? card.reversed : card.upright,
    reversed,
    note: "Symbolic reflection only — not a prediction.",
  };
}

// ── Runes — 24 Elder Futhark ─────────────────────────────────────────────────

const RUNES: Array<{ name: string; meaning: string }> = [
  { name: "Fehu", meaning: "Wealth that must keep moving." },
  { name: "Uruz", meaning: "Raw strength arriving." },
  { name: "Thurisaz", meaning: "A gate; choose whether to push." },
  { name: "Ansuz", meaning: "A word of counsel; listen." },
  { name: "Raidho", meaning: "The journey and its right order." },
  { name: "Kenaz", meaning: "A small fire that shows the way." },
  { name: "Gebo", meaning: "Gift and obligation together." },
  { name: "Wunjo", meaning: "Belonging, lightness, joy." },
  { name: "Hagalaz", meaning: "Weather that clears the field." },
  { name: "Nauthiz", meaning: "Need that teaches patience." },
  { name: "Isa", meaning: "Stillness; wait, do not force." },
  { name: "Jera", meaning: "A full turn of the season." },
  { name: "Eihwaz", meaning: "Steady axis between end and beginning." },
  { name: "Perthro", meaning: "The unknown turned like a cup." },
  { name: "Algiz", meaning: "Guard what must be protected." },
  { name: "Sowilo", meaning: "Sun-clear direction." },
  { name: "Tiwaz", meaning: "Truth acted on at a cost." },
  { name: "Berkano", meaning: "Quiet growth, slow unfolding." },
  { name: "Ehwaz", meaning: "Trusted movement together." },
  { name: "Mannaz", meaning: "The self among others." },
  { name: "Laguz", meaning: "Water; trust what flows." },
  { name: "Ingwaz", meaning: "A seed gathered and stored." },
  { name: "Dagaz", meaning: "Daybreak; the threshold crossed." },
  { name: "Othala", meaning: "Home and inheritance." },
];

export function runeOfDay(date: Date = new Date(), key = ""): { index: number; name: string; meaning: string; note: string } {
  const seed = `${dayKey(date)}|rune|${key}`;
  const index = seededIndex(seed, RUNES.length);
  return { index: index + 1, ...RUNES[index], note: "Symbolic reflection only." };
}

// ── I Ching — 64 hexagrams (King Wen sequence) ───────────────────────────────

const HEXAGRAM_NAMES = [
  "Qian — The Creative", "Kun — The Receptive", "Zhun — Difficulty at the Beginning", "Meng — Youthful Folly",
  "Xu — Waiting", "Song — Conflict", "Shi — The Army", "Bi — Holding Together", "Xiao Xu — Small Taming",
  "Lu — Treading", "Tai — Peace", "Pi — Standstill", "Tong Ren — Fellowship", "Da You — Great Possession",
  "Qian — Modesty", "Yu — Enthusiasm", "Sui — Following", "Gu — Work on the Decayed", "Lin — Approach",
  "Guan — Contemplation", "Shi He — Biting Through", "Bi — Grace", "Bo — Splitting Apart", "Fu — Return",
  "Wu Wang — Innocence", "Da Xu — Great Taming", "Yi — Nourishment", "Da Guo — Great Exceeding",
  "Kan — The Abysmal Water", "Li — The Clinging Fire", "Xian — Influence", "Heng — Duration",
  "Dun — Retreat", "Da Zhuang — Great Power", "Jin — Progress", "Ming Yi — Darkening of the Light",
  "Jia Ren — The Family", "Kui — Opposition", "Jian — Obstruction", "Jie — Deliverance", "Sun — Decrease",
  "Yi — Increase", "Guai — Break-through", "Gou — Coming to Meet", "Cui — Gathering Together", "Sheng — Pushing Upward",
  "Kun — Oppression", "Jing — The Well", "Ge — Revolution", "Ding — The Cauldron", "Zhen — The Arousing",
  "Gen — Keeping Still", "Jian — Development", "Gui Mei — The Marrying Maiden", "Feng — Abundance", "Lu — The Wanderer",
  "Xun — The Gentle Wind", "Dui — The Joyous", "Huan — Dispersion", "Jie — Limitation", "Zhong Fu — Inner Truth",
  "Xiao Guo — Small Exceeding", "Ji Ji — After Completion", "Wei Ji — Before Completion",
];

export interface IChingCast {
  number: number;
  name: string;
  lines: string;
  reflection: string;
  note: string;
}

export function ichingOfDay(date: Date = new Date(), key = ""): IChingCast {
  const seed = `${dayKey(date)}|iching|${key}`;
  const index = seededIndex(seed, 64);
  const binary = (index + 1).toString(2).padStart(6, "0");
  const lines = binary.split("").map((bit) => (bit === "1" ? "———" : "— —")).join("\n");
  return {
    number: index + 1,
    name: HEXAGRAM_NAMES[index],
    lines,
    reflection: "Hold the image for a minute. What in your situation does it resemble?",
    note: "Symbolic reflection only — not a forecast.",
  };
}

// ── Oracle cards ─────────────────────────────────────────────────────────────

const ORACLE_CARDS = [
  "Slow down enough to hear the answer you already have.",
  "One honest sentence will do more than an hour of explaining.",
  "The next step is smaller than you think.",
  "What you are avoiding is asking to be met gently.",
  "Let the day finish before you judge it.",
  "Say less; listen until the other person is finished.",
  "Rest is part of the work, not a reward for it.",
  "Choose the option you could defend with a calm voice.",
  "Noticing is enough for today.",
  "You do not need to win this one.",
  "Ask for what you need in plain words.",
  "A boundary today protects tomorrow's kindness.",
  "What is mine to carry is lighter than it feels.",
  "Make room for one unhurried breath before replying.",
  "The feeling is real; the story around it may not be.",
  "Do the small thing fully.",
  "What you appreciate grows.",
  "Let one expectation go.",
  "Trust the slower path this week.",
  "Return to the body before deciding.",
  "Silence is a valid answer for now.",
  "The question matters more than the quick answer.",
  "Show up without needing to be impressive.",
  "Something good is already here.",
];

export function oracleOfDay(date: Date = new Date(), key = ""): { index: number; line: string; note: string } {
  const seed = `${dayKey(date)}|oracle|${key}`;
  const index = seededIndex(seed, ORACLE_CARDS.length);
  return { index: index + 1, line: ORACLE_CARDS[index], note: "Symbolic reflection only." };
}

// ── Ayurveda dosha quiz ──────────────────────────────────────────────────────

export type DoshaId = "vata" | "pitta" | "kapha";

export const DOSHAS: Record<DoshaId, { label: string; elements: string; qualities: string; balance: string[] }> = {
  vata: {
    label: "Vata",
    elements: "Air + Space",
    qualities: "Quick, creative, light, changeable",
    balance: ["Warm regular meals", "Slow routines", "Early nights", "Warm oil massage"],
  },
  pitta: {
    label: "Pitta",
    elements: "Fire + Water",
    qualities: "Sharp, driven, hot, focused",
    balance: ["Cooling foods", "Unhurried breaks", "Less competition", "Softening speech"],
  },
  kapha: {
    label: "Kapha",
    elements: "Earth + Water",
    qualities: "Steady, grounded, patient, heavy",
    balance: ["Movement and variety", "Light early meals", "Morning rising", "New experiences"],
  },
};

export interface DoshaQuestion {
  id: string;
  prompt: string;
  options: Array<{ label: string; dosha: DoshaId }>;
}

export const AYURVEDA_QUESTIONS: DoshaQuestion[] = [
  {
    id: "body",
    prompt: "Your body frame is most often…",
    options: [
      { label: "Thin, light, quick to move", dosha: "vata" },
      { label: "Medium, athletic, warm", dosha: "pitta" },
      { label: "Solid, heavier, steady", dosha: "kapha" },
    ],
  },
  {
    id: "mind",
    prompt: "Under pressure your mind tends to…",
    options: [
      { label: "Race and worry", dosha: "vata" },
      { label: "Plan and push harder", dosha: "pitta" },
      { label: "Slow down and withdraw", dosha: "kapha" },
    ],
  },
  {
    id: "sleep",
    prompt: "Your sleep is usually…",
    options: [
      { label: "Light; easy to wake", dosha: "vata" },
      { label: "Moderate; wakes with a clear head", dosha: "pitta" },
      { label: "Deep and long; hard to rise", dosha: "kapha" },
    ],
  },
  {
    id: "digestion",
    prompt: "Your digestion is…",
    options: [
      { label: "Irregular, gassy", dosha: "vata" },
      { label: "Strong, quick, sometimes acidic", dosha: "pitta" },
      { label: "Slow, steady, occasional heaviness", dosha: "kapha" },
    ],
  },
  {
    id: "weather",
    prompt: "You feel best in weather that is…",
    options: [
      { label: "Warm and humid", dosha: "vata" },
      { label: "Cool and dry", dosha: "pitta" },
      { label: "Warm and dry", dosha: "kapha" },
    ],
  },
  {
    id: "speech",
    prompt: "Your speech is…",
    options: [
      { label: "Fast, expressive, scattered", dosha: "vata" },
      { label: "Sharp, precise, persuasive", dosha: "pitta" },
      { label: "Slow, calm, measured", dosha: "kapha" },
    ],
  },
];

export interface DoshaResult {
  dominant: DoshaId;
  secondary: DoshaId;
  counts: Record<DoshaId, number>;
  label: string;
  balance: string[];
  note: string;
}

export function scoreDoshas(answers: DoshaId[]): DoshaResult {
  const counts: Record<DoshaId, number> = { vata: 0, pitta: 0, kapha: 0 };
  for (const a of answers) counts[a] = (counts[a] ?? 0) + 1;
  const order = (Object.keys(counts) as DoshaId[]).sort((a, b) => counts[b] - counts[a]);
  const dominant = order[0];
  const secondary = order[1];
  return {
    dominant,
    secondary,
    counts,
    label: `${DOSHAS[dominant].label}${counts[secondary] === counts[dominant] ? `-${DOSHAS[secondary].label}` : ""} dominant`,
    balance: DOSHAS[dominant].balance,
    note: "A self-reflection quiz — not a medical or constitutional diagnosis.",
  };
}

// ── Karmic pattern reflection (non-claiming) ────────────────────────────────

export const KARMIC_REFLECTION_PROMPTS = [
  "Which situation keeps returning in a slightly different costume?",
  "What did your family carry that you are still repeating?",
  "Where do you keep choosing the known pain over the unknown?",
  "What would change if you stopped waiting to be rescued from this pattern?",
  "What is one small act that breaks the loop today?",
];

/** The active daily drawing across the seed-based systems. */
export function dailyDraw(date: Date = new Date(), key = ""): {
  date: string;
  tarot: DailyCard;
  rune: { index: number; name: string; meaning: string; note: string };
  iching: IChingCast;
  oracle: { index: number; line: string; note: string };
} {
  return {
    date: dayKey(date),
    tarot: tarotOfDay(date, key),
    rune: runeOfDay(date, key),
    iching: ichingOfDay(date, key),
    oracle: oracleOfDay(date, key),
  };
}
