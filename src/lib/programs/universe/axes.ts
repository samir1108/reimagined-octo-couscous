/**
 * Program Universe — axes.
 *
 * The ten-dimensional space of the 10,000-program catalog:
 *   path · karma level · tradition · svadharma · profession
 *   · country/state · language · age band · session count
 */

import type { AtomCategory, ProgramDomain } from "../types";

export interface UniversePath {
  id: string;
  label: string;
  sanskrit: string;
  domain: ProgramDomain;
  promise: string;
  source: string;
  icon: string;
  gradient: string;
  flow: string;
  flavours: string[];
  atomCategories: AtomCategory[];
  safety: string;
}

export const UNIVERSE_PATHS: UniversePath[] = [
  {
    id: "karma-yoga",
    label: "Karma Yoga",
    sanskrit: "कर्म योग",
    domain: "purpose-dharma",
    promise: "Turn ordinary work into the highest practice — act fully, release the fruit.",
    source: "Bhagavad Gita 2.47, 3.19, 18.46",
    icon: "☸",
    gradient: "from-amber-500 to-orange-700",
    flow: "bow › breath › act › reflect › close",
    flavours: [
      "Offer the act in front of you",
      "Work without watching the clock",
      "Do the small thing no one sees",
      "Serve someone who cannot repay",
      "Speak the vow, then keep it",
      "Let the result leave your hands",
      "Purify one ordinary task",
      "Act from duty, not from mood",
    ],
    atomCategories: ["micro-act", "speech-vow", "detox", "ritual", "journal", "contemplation"],
    safety: "None — this is ordinary work held with attention.",
  },
  {
    id: "self-inquiry",
    label: "Self-Inquiry",
    sanskrit: "आत्म विचार",
    domain: "realization",
    promise: "Ask 'Who am I?' until the question burns away the questioner.",
    source: "Ramana Maharshi · Nan Yar?",
    icon: "◉",
    gradient: "from-fuchsia-600 to-purple-800",
    flow: "bow › question › sit › hold › close",
    flavours: [
      "Turn the question inward",
      "Who is aware of this thought?",
      "Hold the question without an answer",
      "Search the I that claims to act",
      "Stay with the feel, not the word",
      "Follow the seer behind the seen",
    ],
    atomCategories: ["self-inquiry", "contemplation", "journal", "witness"],
    safety: "If the question brings dizziness or fear, ground in the feet and the breath.",
  },
  {
    id: "observation",
    label: "Sakshi Observation",
    sanskrit: "साक्षी भाव",
    domain: "realization",
    promise: "Become the witness — watch body, breath and thought without interference.",
    source: "Yoga Sutras 1.3 · Upanishads",
    icon: "◎",
    gradient: "from-indigo-500 to-blue-700",
    flow: "bow › sense › watch › note › close",
    flavours: [
      "Watch the body as weather",
      "Notice what rises without naming",
      "Sit as the witness of thought",
      "Observe the space between moments",
      "See the pull before the action",
      "Let sensation report itself",
    ],
    atomCategories: ["observation", "witness", "body-scan", "contemplation"],
    safety: "None — observation is inherently gentle.",
  },
  {
    id: "devotion",
    label: "Bhakti",
    sanskrit: "भक्ति",
    domain: "devotion-mantra",
    promise: "Love is the shortest path — offer the heart to one name until it opens.",
    source: "Narada Bhakti Sutras · Gita 9.26",
    icon: "❋",
    gradient: "from-orange-500 to-red-700",
    flow: "bow › name › sing › heart › close",
    flavours: [
      "Offer the day to one name",
      "Sing the heart back open",
      "Bow to what you resist",
      "Carry a small ritual",
      "Let love move the hand",
      "Repeat the name like a lamp",
    ],
    atomCategories: ["mantra", "mudra", "ritual", "teaching"],
    safety: "None — but strong emotion may surface; let it move.",
  },
  {
    id: "meditation",
    label: "Dhyana",
    sanskrit: "ध्यान",
    domain: "meditation",
    promise: "Train attention until it rests in itself.",
    source: "Yoga Sutras 3.2 · Pali Suttas",
    icon: "☾",
    gradient: "from-violet-600 to-indigo-800",
    flow: "bow › anchor › count › open › close",
    flavours: [
      "Return to the anchor",
      "Let the mind settle itself",
      "Rest in open awareness",
      "Count the breaths to ten",
      "Sit with one small object",
      "Let the gap do the work",
    ],
    atomCategories: ["meditation", "concentration", "body-scan", "breathwork"],
    safety: "None — choose a shorter sitting on low energy.",
  },
  {
    id: "pranayama",
    label: "Pranayama",
    sanskrit: "प्राणायाम",
    domain: "breathwork",
    promise: "The breath is the bridge — lengthen it, balance it, and the mind follows.",
    source: "Yoga Sutras 2.49 · Hatha Pradipika",
    icon: "〰",
    gradient: "from-sky-500 to-cyan-700",
    flow: "bow › breath › ratio › rest › close",
    flavours: [
      "Lengthen the exhale",
      "Balance the two nostrils",
      "Count one breath in four parts",
      "Breathe in the ratio that calms",
      "Hum the exhale into quiet",
      "Let the belly lead the breath",
    ],
    atomCategories: ["breathwork", "kriya", "body-scan", "meditation"],
    safety: "Stop if dizzy, lightheaded or pregnant. Never force a hold.",
  },
  {
    id: "jnana",
    label: "Jnana",
    sanskrit: "ज्ञान",
    domain: "wisdom-texts",
    promise: "Knowledge becomes seeing — one verse, one doubt, one clear seeing.",
    source: "Gita 4.34–4.42 · Upanishads",
    icon: "❖",
    gradient: "from-yellow-600 to-amber-800",
    flow: "bow › read › doubt › see › close",
    flavours: [
      "Read one verse and sit with it",
      "Doubt the sentence you repeat",
      "Ask where the 'I' comes from",
      "Separate the real from the seen",
      "Hear the teaching again, slowly",
      "Let knowledge become seeing",
    ],
    atomCategories: ["wisdom-read", "teaching", "neuroscience", "framework"],
    safety: "None — go slowly.",
  },
  {
    id: "mantra",
    label: "Mantra",
    sanskrit: "मन्त्र",
    domain: "devotion-mantra",
    promise: "Sound is the hook — repeat until the repeater dissolves.",
    source: "Mantra Yoga · Shiva Sutras",
    icon: "✵",
    gradient: "from-rose-500 to-pink-700",
    flow: "bow › chant › count › silence › close",
    flavours: [
      "Repeat the phrase aloud",
      "Let the mantra carry you",
      "Write the name and sound it",
      "Let the sound dissolve into silence",
      "Count japa without hurry",
      "Between two repeats, rest",
    ],
    atomCategories: ["mantra", "wisdom-read", "ritual", "concentration"],
    safety: "None — keep the volume gentle.",
  },
  {
    id: "neti-neti",
    label: "Neti Neti",
    sanskrit: "नेति नेति",
    domain: "realization",
    promise: "Not this, not this — strip the false until only the real remains.",
    source: "Brihadaranyaka Upanishad",
    icon: "⊘",
    gradient: "from-slate-600 to-zinc-800",
    flow: "bow › negate › strip › remain › close",
    flavours: [
      "Not this body, not this thought",
      "Strip one label away",
      "Refuse the next identity",
      "What remains when nothing is claimed?",
      "Say no to the familiar",
      "Stand as the space left behind",
    ],
    atomCategories: ["self-inquiry", "contemplation", "witness", "observation"],
    safety: "If detachment turns to numbness, return to the breath and the feet.",
  },
  {
    id: "silence",
    label: "Silence",
    sanskrit: "मौन",
    domain: "meditation",
    promise: "The highest teaching is silence — sit with no instruction and let it speak.",
    source: "Dakshinamurti · Zen · Ramana",
    icon: "·",
    gradient: "from-emerald-600 to-teal-800",
    flow: "bow › settle › silence › rest › close",
    flavours: [
      "Sit with no instruction",
      "Let silence do the talking",
      "Rest as the quiet behind sound",
      "Do nothing for one minute",
      "Let the room be enough",
      "Stay where words end",
    ],
    atomCategories: ["witness", "meditation", "contemplation", "body-scan"],
    safety: "None.",
  },
];

export interface KarmaLevel {
  n: number;
  name: string;
  sanskrit: string;
  meaning: string;
  detail: string;
}

export const UNIVERSE_KARMA_LEVELS: KarmaLevel[] = [
  { n: 1, name: "Karma Shuddhi", sanskrit: "कर्म शुद्धि", meaning: "Purify the act", detail: "Clean the motive. One ordinary task done for its own sake, without reward or recognition." },
  { n: 2, name: "Svadharma", sanskrit: "स्वधर्म", meaning: "Do your own duty", detail: "Stop borrowing other people's work. Find the duty that belongs to your own nature and place." },
  { n: 3, name: "Nishkama", sanskrit: "निष्काम", meaning: "Act without claiming the fruit", detail: "Full effort, zero claim. The Gita's single most direct instruction: act, release the result." },
  { n: 4, name: "Samatva", sanskrit: "समत्व", meaning: "Equal in success and loss", detail: "The even mind in gain and loss, praise and blame. Work as a level ground." },
  { n: 5, name: "Yajna", sanskrit: "यज्ञ", meaning: "Every act as offering", detail: "Work as worship. The offering is the doing itself — the desk, the field, the kitchen become the altar." },
  { n: 6, name: "Seva", sanskrit: "सेवा", meaning: "Action for the whole", detail: "The work is done for the field (loka-sangraha) rather than for the self. Service without a ledger." },
  { n: 7, name: "Karma Sannyasa", sanskrit: "कर्म संन्यास", meaning: "Act without doership", detail: "The final karma-yoga: the hands move but no 'I' owns the action. Action as the impersonal play of the whole." },
];

export const UNIVERSE_TRADITIONS: readonly [string, string, string][] = [
  ["sanatana", "Sanatana Dharma", "Bhagavad Gita · Upanishads"],
  ["buddha", "Buddha Dharma", "Dhammapada · Satipatthana Sutta"],
  ["jaina", "Jain Dharma", "Tattvartha Sutra · Acharanga"],
  ["sikh", "Sikh Panth", "Guru Granth Sahib"],
  ["sufi", "Sufi Way", "Masnavi · Divan-e-Shams"],
  ["islam", "Islamic Way", "Qur'an · Hadith"],
  ["christian", "Christian Way", "Sermon on the Mount"],
  ["jewish", "Jewish Way", "Torah · Psalms"],
  ["tao", "Taoist Way", "Tao Te Ching · Zhuangzi"],
  ["zen", "Zen Way", "Gateless Gate · Shobogenzo"],
  ["confucian", "Confucian Way", "Analects · Daxue"],
  ["stoic", "Stoic Way", "Meditations · Epictetus"],
  ["indigenous", "Indigenous Way", "Oral traditions"],
  ["secular", "Secular Way", "Modern contemplative science"],
];

export const UNIVERSE_VARNA: readonly [string, string][] = [
  ["none", "Beyond varna"],
  ["brahmana", "Knowledge-keeper · Brahmana"],
  ["kshatriya", "Protector · Kshatriya"],
  ["vaishya", "Creator of wealth · Vaishya"],
  ["shudra", "Service · Shudra"],
];

export const UNIVERSE_PROFESSIONS: readonly [string, string, string][] = [
  ["student", "Student", "The duty of learning, with exams as tapas."],
  ["teacher", "Teacher", "The duty of transmitting — the classroom as yajna-sala."],
  ["doctor", "Doctor", "The duty of healing, where every case is a yajna."],
  ["nurse", "Nurse", "The duty of steady care, holding another's night."],
  ["engineer", "Engineer", "The duty of building what holds — precision as seva."],
  ["software-developer", "Software Developer", "The duty of attention — every feature a choice."],
  ["farmer", "Farmer", "The duty of the season — work with rain and soil, not against them."],
  ["soldier", "Soldier", "The duty of the border — fear held with discipline."],
  ["police-officer", "Police Officer", "The duty of order without ego."],
  ["homemaker", "Homemaker", "The duty of the household — the home as ashram."],
  ["parent", "Parent", "The duty of raising another life, without owning it."],
  ["entrepreneur", "Entrepreneur", "The duty of risk for a shared good."],
  ["artist", "Artist", "The duty of beauty — craft as worship."],
  ["musician", "Musician", "The duty of sound — practice as mantra."],
  ["writer", "Writer", "The duty of truth in words."],
  ["monk", "Monk", "The duty of renunciation, yet work continues."],
  ["leader", "Leader", "The duty of the whole — loka-sangraha."],
  ["manager", "Manager", "The duty of fairness in every decision."],
  ["driver", "Driver", "The duty of the road — alertness as yoga."],
  ["cook", "Cook", "The duty of the kitchen — food offered first."],
  ["labourer", "Labourer", "The duty of the body — the day's work as tapas."],
  ["athlete", "Athlete", "The duty of the body — discipline as devotion."],
  ["scientist", "Scientist", "The duty of honest inquiry."],
  ["lawyer", "Lawyer", "The duty of justice over victory."],
  ["trader", "Trader", "The duty of fair exchange."],
  ["designer", "Designer", "The duty of care in every detail."],
  ["architect", "Architect", "The duty of space — the building as a held breath."],
  ["banker", "Banker", "The duty of trust and stewardship."],
  ["social-worker", "Social Worker", "The duty of the unseen — service as the path."],
  ["counsellor", "Counsellor", "The duty of listening — holding space."],
  ["cleaner", "Cleaner", "The duty of the clean ground — the invisible yajna."],
  ["mechanic", "Mechanic", "The duty of the turning wheel — precision."],
  ["tailor", "Tailor", "The duty of measure and patience."],
  ["barber", "Barber", "The duty of the mirror and the hand."],
  ["gardener", "Gardener", "The duty of growth — patience with the season."],
  ["fisherman", "Fisherman", "The duty of the water — take with respect."],
  ["weaver", "Weaver", "The duty of the thread — the loom as japa."],
  ["potter", "Potter", "The duty of the wheel — earth held with care."],
  ["vendor", "Vendor", "The duty of the stall — every sale an offering."],
  ["caregiver", "Caregiver", "The duty of accompanying the vulnerable."],
];

export const UNIVERSE_AGE_BANDS: readonly [string, string][] = [
  ["child", "Child · 6–12"],
  ["teen", "Teen · 13–17"],
  ["youth", "Youth · 18–24"],
  ["adult", "Adult · 25–39"],
  ["midlife", "Midlife · 40–54"],
  ["elder", "Elder · 55–69"],
  ["sage", "Sage · 70+"],
  ["any", "Any age"],
];

export const UNIVERSE_LANGUAGES: readonly [string, string][] = [
  ["en", "English"], ["hi", "हिन्दी"], ["sa", "संस्कृतम्"], ["ta", "தமிழ்"], ["te", "తెలుగు"],
  ["kn", "ಕನ್ನಡ"], ["ml", "മലയാളം"], ["mr", "मराठी"], ["gu", "ગુજરાતી"], ["bn", "বাংলা"],
  ["pa", "ਪੰਜਾਬੀ"], ["or", "ଓଡ଼ିଆ"], ["as", "অসমীয়া"], ["ur", "اردو"], ["ne", "नेपाली"],
  ["si", "සිංහල"], ["sd", "سنڌي"], ["ks", "کٲشُر"], ["kok", "कोंकणी"], ["mai", "मैथिली"],
  ["tr", "Türkçe"], ["fa", "فارسی"], ["ar", "العربية"], ["he", "עברית"], ["de", "Deutsch"],
  ["fr", "Français"], ["es", "Español"], ["it", "Italiano"], ["pt", "Português"], ["ru", "Русский"],
  ["ja", "日本語"], ["zh", "中文"], ["ko", "한국어"], ["id", "Bahasa"], ["sw", "Kiswahili"],
  ["yo", "Yorùbá"], ["ha", "Hausa"], ["el", "Ελληνικά"],
];

export const UNIVERSE_COUNTRIES: readonly [string, string, string[]][] = [
  ["IN", "India", ["Andhra Pradesh", "Arunachal Pradesh", "Assam", "Bihar", "Chhattisgarh", "Goa", "Gujarat", "Haryana", "Himachal Pradesh", "Jharkhand", "Karnataka", "Kerala", "Madhya Pradesh", "Maharashtra", "Manipur", "Meghalaya", "Mizoram", "Nagaland", "Odisha", "Punjab", "Rajasthan", "Sikkim", "Tamil Nadu", "Telangana", "Tripura", "Uttar Pradesh", "Uttarakhand", "West Bengal", "Delhi", "Jammu & Kashmir", "Ladakh", "Puducherry", "Chandigarh"]],
  ["NP", "Nepal", ["Koshi", "Madhesh", "Bagmati", "Gandaki", "Lumbini", "Karnali", "Sudurpashchim"]],
  ["LK", "Sri Lanka", ["Western", "Central", "Southern", "Northern", "Eastern", "North Western", "North Central", "Uva", "Sabaragamuwa"]],
  ["BT", "Bhutan", ["Thimphu", "Paro", "Punakha", "Bumthang"]],
  ["BD", "Bangladesh", ["Dhaka", "Chattogram", "Rajshahi", "Khulna", "Sylhet", "Barishal", "Rangpur", "Mymensingh"]],
  ["PK", "Pakistan", ["Punjab", "Sindh", "Khyber Pakhtunkhwa", "Balochistan", "Islamabad"]],
  ["US", "United States", ["California", "New York", "Texas", "Florida", "Illinois", "Washington", "Massachusetts", "Colorado", "Georgia", "Oregon", "Arizona", "New Jersey", "Pennsylvania", "Virginia", "Ohio"]],
  ["CA", "Canada", ["Ontario", "Quebec", "British Columbia", "Alberta", "Manitoba", "Nova Scotia"]],
  ["GB", "United Kingdom", ["England", "Scotland", "Wales", "Northern Ireland"]],
  ["AU", "Australia", ["New South Wales", "Victoria", "Queensland", "Western Australia", "South Australia"]],
  ["DE", "Germany", ["Bavaria", "Berlin", "Hamburg", "North Rhine-Westphalia", "Saxony", "Hesse"]],
  ["FR", "France", ["Île-de-France", "Provence-Alpes-Côte d'Azur", "Auvergne-Rhône-Alpes", "Nouvelle-Aquitaine", "Occitanie", "Brittany"]],
  ["ES", "Spain", ["Andalusia", "Catalonia", "Madrid", "Valencia", "Basque Country", "Galicia"]],
  ["IT", "Italy", ["Lombardy", "Lazio", "Tuscany", "Veneto", "Sicily", "Campania"]],
  ["BR", "Brazil", ["São Paulo", "Rio de Janeiro", "Bahia", "Minas Gerais", "Pernambuco", "Paraná"]],
  ["MX", "Mexico", ["Mexico City", "Jalisco", "Nuevo León", "Oaxaca", "Yucatán", "Puebla"]],
  ["JP", "Japan", ["Tokyo", "Kyoto", "Osaka", "Hokkaido", "Okinawa", "Fukuoka"]],
  ["CN", "China", ["Beijing", "Shanghai", "Guangdong", "Sichuan", "Yunnan", "Zhejiang"]],
  ["ID", "Indonesia", ["Bali", "Java", "Sumatra", "Sulawesi", "Kalimantan", "Papua"]],
  ["IR", "Iran", ["Tehran", "Fars", "Isfahan", "Khorasan"]],
  ["TR", "Turkey", ["Istanbul", "Ankara", "Izmir", "Anatolia"]],
  ["RU", "Russia", ["Moscow", "Saint Petersburg", "Siberia", "Tatarstan"]],
  ["ZA", "South Africa", ["Gauteng", "KwaZulu-Natal", "Western Cape", "Eastern Cape"]],
  ["KE", "Kenya", ["Nairobi", "Coast", "Rift Valley", "Western"]],
  ["NG", "Nigeria", ["Lagos", "Abuja", "Kano", "Oyo"]],
  ["EG", "Egypt", ["Cairo", "Alexandria", "Luxor", "Aswan"]],
  ["SA", "Saudi Arabia", ["Riyadh", "Mecca", "Medina", "Jeddah"]],
  ["AE", "United Arab Emirates", ["Abu Dhabi", "Dubai", "Sharjah", "Ajman"]],
  ["IL", "Israel", ["Jerusalem", "Tel Aviv", "Haifa", "Galilee"]],
  ["GR", "Greece", ["Attica", "Crete", "Peloponnese", "Thessaly"]],
];

export interface UniverseRegion {
  code: string;
  country: string;
  state: string;
}

export const UNIVERSE_REGIONS: UniverseRegion[] = UNIVERSE_COUNTRIES.flatMap(([code, country, states]) =>
  states.map((state) => ({ code, country, state })),
);

/** State → dominant language (India) — a program's language lives where it is spoken. */
export const STATE_LANGUAGE: Record<string, string> = {
  "Andhra Pradesh": "te", "Arunachal Pradesh": "en", "Assam": "as", "Bihar": "hi",
  "Chhattisgarh": "hi", "Goa": "kok", "Gujarat": "gu", "Haryana": "hi",
  "Himachal Pradesh": "hi", "Jharkhand": "hi", "Karnataka": "kn", "Kerala": "ml",
  "Madhya Pradesh": "hi", "Maharashtra": "mr", "Manipur": "en", "Meghalaya": "en",
  "Mizoram": "en", "Nagaland": "en", "Odisha": "or", "Punjab": "pa", "Rajasthan": "hi",
  "Sikkim": "ne", "Tamil Nadu": "ta", "Telangana": "te", "Tripura": "bn",
  "Uttar Pradesh": "hi", "Uttarakhand": "hi", "West Bengal": "bn", "Delhi": "hi",
  "Jammu & Kashmir": "ks", "Ladakh": "en", "Puducherry": "ta", "Chandigarh": "pa",
};

export const COUNTRY_LANGUAGES: Record<string, string[]> = {
  IN: ["hi", "en", "sa"], NP: ["ne", "hi"], LK: ["si", "ta"], BT: ["en"], BD: ["bn"],
  PK: ["ur", "sd"], US: ["en", "es"], CA: ["en", "fr"], GB: ["en"], AU: ["en"],
  DE: ["de"], FR: ["fr"], ES: ["es"], IT: ["it"], BR: ["pt"], MX: ["es"], JP: ["ja"],
  CN: ["zh"], ID: ["id"], IR: ["fa"], TR: ["tr"], RU: ["ru"], ZA: ["en"],
  KE: ["sw", "en"], NG: ["yo", "ha", "en"], EG: ["ar"], SA: ["ar"], AE: ["ar", "en"],
  IL: ["he"], GR: ["el"],
};

export const PROFESSION_AGES: Record<string, string[]> = {
  student: ["child", "teen", "youth"],
  teacher: ["youth", "adult", "midlife", "elder"],
  doctor: ["youth", "adult", "midlife", "elder"],
  nurse: ["youth", "adult", "midlife", "elder"],
  engineer: ["youth", "adult", "midlife"],
  "software-developer": ["teen", "youth", "adult", "midlife"],
  farmer: ["teen", "youth", "adult", "midlife", "elder"],
  soldier: ["youth", "adult"],
  "police-officer": ["youth", "adult", "midlife"],
  homemaker: ["youth", "adult", "midlife", "elder"],
  parent: ["adult", "midlife", "elder"],
  entrepreneur: ["youth", "adult", "midlife"],
  artist: ["teen", "youth", "adult", "midlife", "elder"],
  musician: ["child", "teen", "youth", "adult", "midlife"],
  writer: ["youth", "adult", "midlife", "elder"],
  monk: ["youth", "adult", "midlife", "elder", "sage"],
  leader: ["adult", "midlife", "elder"],
  manager: ["youth", "adult", "midlife"],
  driver: ["youth", "adult", "midlife", "elder"],
  cook: ["youth", "adult", "midlife", "elder"],
  labourer: ["youth", "adult", "midlife"],
  athlete: ["teen", "youth", "adult"],
  scientist: ["youth", "adult", "midlife", "elder"],
  lawyer: ["youth", "adult", "midlife"],
  trader: ["adult", "midlife", "elder"],
  designer: ["youth", "adult", "midlife"],
  architect: ["youth", "adult", "midlife"],
  banker: ["youth", "adult", "midlife"],
  "social-worker": ["youth", "adult", "midlife", "elder"],
  counsellor: ["adult", "midlife", "elder"],
  cleaner: ["teen", "youth", "adult", "midlife", "elder"],
  mechanic: ["teen", "youth", "adult", "midlife"],
  tailor: ["youth", "adult", "midlife", "elder"],
  barber: ["youth", "adult", "midlife", "elder"],
  gardener: ["youth", "adult", "midlife", "elder"],
  fisherman: ["youth", "adult", "midlife", "elder"],
  weaver: ["youth", "adult", "midlife", "elder"],
  potter: ["youth", "adult", "midlife", "elder"],
  vendor: ["youth", "adult", "midlife", "elder"],
  caregiver: ["youth", "adult", "midlife", "elder"],
};

export const PROFESSION_VARNA: Record<string, string> = {
  student: "brahmana", teacher: "brahmana", scientist: "brahmana", writer: "brahmana",
  monk: "brahmana", counsellor: "brahmana", doctor: "brahmana", architect: "brahmana",
  designer: "brahmana", soldier: "kshatriya", "police-officer": "kshatriya",
  leader: "kshatriya", lawyer: "kshatriya", athlete: "kshatriya", manager: "kshatriya",
  farmer: "vaishya", entrepreneur: "vaishya", trader: "vaishya", banker: "vaishya",
  vendor: "vaishya", artist: "vaishya", musician: "vaishya",
  labourer: "shudra", cleaner: "shudra", cook: "shudra", driver: "shudra",
  mechanic: "shudra", tailor: "shudra", barber: "shudra", gardener: "shudra",
  fisherman: "shudra", weaver: "shudra", potter: "shudra", caregiver: "shudra",
  nurse: "shudra", homemaker: "shudra", parent: "shudra", engineer: "shudra",
  "software-developer": "shudra", "social-worker": "shudra",
};
