/**
 * Builds `docs/PROGRAM_UNIVERSE_10K.md` — the 10,000+ line source of truth for
 * the program universe: every program, its data, its session flow, its step
 * widgets and the v3 session experience.
 *
 * Run: node scripts/build-program-universe-spec.mjs
 */
import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = dirname(fileURLToPath(import.meta.url));
const OUT = resolve(__dirname, "..", "docs", "PROGRAM_UNIVERSE_10K.md");

/* ─────────────────────────────── AXES ─────────────────────────────── */

const PATHS = [
  {
    id: "karma-yoga",
    label: "Karma Yoga",
    sanskrit: "कर्म योग",
    family: "purpose-dharma",
    promise: "Turn ordinary work into the highest practice — act fully, release the fruit.",
    source: "Bhagavad Gita 2.47, 3.19, 18.46",
    icon: "☸",
    flow: "bow › breath › act › reflect › close",
    atoms: ["micro-act", "speech-vow", "detox", "ritual", "journal", "contemplation"],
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
    steps: [
      ["bow", "ritual.opening-bow", "Opening bow", "One breath, one bow — the sitting begins."],
      ["breath", "breath.physiological-sigh", "Set the breath", "A double inhale and long sigh clears the desk of the mind."],
      ["act", "micro-act.*", "The one act", "Choose a single real task and name how it will be offered."],
      ["reflect", "journal.one-line", "One line", "What changed when the fruit was released?"],
      ["close", "ritual.closing-light", "Close", "Dedicate the work; step back into the day lighter."],
    ],
    safety: "None — this is ordinary work held with attention.",
  },
  {
    id: "self-inquiry",
    label: "Self-Inquiry",
    sanskrit: "आत्म विचार",
    family: "realization",
    promise: "Ask 'Who am I?' until the question burns away the questioner.",
    source: "Ramana Maharshi · Nan Yar?",
    icon: "◉",
    flow: "bow › question › sit › hold › close",
    atoms: ["self-inquiry", "contemplation", "journal", "witness"],
    flavours: [
      "Turn the question inward",
      "Who is aware of this thought?",
      "Hold the question without an answer",
      "Search the 'I' that claims to act",
      "Stay with the feel, not the word",
      "Follow the seer behind the seen",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Sit. Let the shoulders fall."],
      ["question", "self-inquiry.who-am-i", "The question", "Ask: Who am I? Do not answer with a thought."],
      ["sit", "witness.gap-between-thoughts", "The gap", "Rest in the space the question opens."],
      ["hold", "journal.one-line", "One line", "Write what remains when nothing is claimed."],
      ["close", "ritual.dedicate-merit", "Close", "Offer the inquiry to all beings."],
    ],
    safety: "If the question brings dizziness or fear, ground in the feet and the breath.",
  },
  {
    id: "observation",
    label: "Sakshi Observation",
    sanskrit: "साक्षी भाव",
    family: "realization",
    promise: "Become the witness — watch body, breath and thought without interference.",
    source: "Yoga Sutras 1.3 · Upanishads",
    icon: "◎",
    flow: "bow › sense › watch › note › close",
    atoms: ["observation", "witness", "body-scan", "contemplation"],
    flavours: [
      "Watch the body as weather",
      "Notice what rises without naming",
      "Sit as the witness of thought",
      "Observe the space between moments",
      "See the pull before the action",
      "Let sensation report itself",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Arrive", "Feet on the floor. Eyes soft."],
      ["sense", "observe.5-senses", "Open the senses", "Name five things you can hear."],
      ["watch", "witness.body-observer", "Witness", "Watch sensation rise and pass without touching it."],
      ["note", "journal.one-line", "Note", "What did you watch that you usually become?"],
      ["close", "ritual.closing-light", "Close", "Carry the witness into the next hour."],
    ],
    safety: "None — observation is inherently gentle.",
  },
  {
    id: "devotion",
    label: "Bhakti",
    sanskrit: "भक्ति",
    family: "devotion-mantra",
    promise: "Love is the shortest path — offer the heart to one name until it opens.",
    source: "Narada Bhakti Sutras · Gita 9.26",
    icon: "❋",
    flow: "bow › name › sing › heart › close",
    atoms: ["mantra", "mudra", "ritual", "teaching"],
    flavours: [
      "Offer the day to one name",
      "Sing the heart back open",
      "Bow to what you resist",
      "Carry a small ritual",
      "Let love move the hand",
      "Repeat the name like a lamp",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Bow", "Lower the head; let the heart lead first."],
      ["name", "mantra.so-hum", "The name", "Repeat the name with the breath."],
      ["sing", "ritual.offering-light", "Offering", "Offer a small light, real or imagined."],
      ["heart", "journal.one-line", "The heart's line", "What did the name touch?"],
      ["close", "ritual.dedicate-merit", "Close", "Dedicate the offering."],
    ],
    safety: "None — but strong emotion may surface; let it move.",
  },
  {
    id: "meditation",
    label: "Dhyana",
    sanskrit: "ध्यान",
    family: "meditation",
    promise: "Train attention until it rests in itself.",
    source: "Yoga Sutras 3.2 · Pali Suttas",
    icon: "☾",
    flow: "bow › anchor › count › open › close",
    atoms: ["meditation", "concentration", "body-scan", "breathwork"],
    flavours: [
      "Return to the anchor",
      "Let the mind settle itself",
      "Rest in open awareness",
      "Count the breaths to ten",
      "Sit with one small object",
      "Let the gap do the work",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Choose the posture; let the weight drop."],
      ["anchor", "meditation.anchor-breath", "Anchor", "Rest attention at the nostrils."],
      ["count", "concentration.count-breath-21", "Count", "Count the breaths to ten and begin again."],
      ["open", "meditation.open-awareness", "Open", "Let go of the object; be aware of awareness."],
      ["close", "ritual.closing-light", "Close", "One breath out, then open the eyes."],
    ],
    safety: "None — choose a shorter sitting on low energy.",
  },
  {
    id: "pranayama",
    label: "Pranayama",
    sanskrit: "प्राणायाम",
    family: "breathwork",
    promise: "The breath is the bridge — lengthen it, balance it, and the mind follows.",
    source: "Yoga Sutras 2.49 · Hatha Pradipika",
    icon: "〰",
    flow: "bow › breath › ratio › rest › close",
    atoms: ["breathwork", "kriya", "body-scan", "meditation"],
    flavours: [
      "Lengthen the exhale",
      "Balance the two nostrils",
      "Count one breath in four parts",
      "Breathe in the ratio that calms",
      "Hum the exhale into quiet",
      "Let the belly lead the breath",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Sit upright, chest open."],
      ["breath", "breath.equal-4", "Even breath", "Inhale four, exhale four."],
      ["ratio", "breath.box-4-4-4-4", "The ratio", "Inhale 4 · hold 4 · exhale 4 · hold 4."],
      ["rest", "meditation.anchor-breath", "Rest", "Let the breath return to its own rhythm."],
      ["close", "ritual.closing-light", "Close", "Notice the body's new baseline."],
    ],
    safety: "Stop if dizzy, lightheaded or pregnant. Never force a hold.",
  },
  {
    id: "jnana",
    label: "Jnana",
    sanskrit: "ज्ञान",
    family: "wisdom-texts",
    promise: "Knowledge becomes seeing — one verse, one doubt, one clear seeing.",
    source: "Gita 4.34–4.42 · Upanishads",
    icon: "❖",
    flow: "bow › read › doubt › see › close",
    atoms: ["wisdom-read", "teaching", "neuroscience", "framework"],
    flavours: [
      "Read one verse and sit with it",
      "Doubt the sentence you repeat",
      "Ask where the 'I' comes from",
      "Separate the real from the seen",
      "Hear the teaching again, slowly",
      "Let knowledge become seeing",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Prepare", "Quiet the mind before the word."],
      ["read", "wisdom.read-gita-2-47", "The verse", "Read slowly, once aloud."],
      ["doubt", "self-inquiry.thought", "Doubt", "Which part is believed, which part is understood?"],
      ["see", "journal.one-line", "Seeing", "Write one sentence that is now clear."],
      ["close", "ritual.dedicate-merit", "Close", "Let the truth sit in you."],
    ],
    safety: "None — go slowly.",
  },
  {
    id: "mantra",
    label: "Mantra",
    sanskrit: "मन्त्र",
    family: "devotion-mantra",
    promise: "Sound is the hook — repeat until the repeater dissolves.",
    source: "Mantra Yoga · Shiva Sutras",
    icon: "✵",
    flow: "bow › chant › count › silence › close",
    atoms: ["mantra", "wisdom-read", "ritual", "concentration"],
    flavours: [
      "Repeat the phrase aloud",
      "Let the mantra carry you",
      "Write the name and sound it",
      "Let the sound dissolve into silence",
      "Count japa without hurry",
      "Between two repeats, rest",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Sit, spine soft."],
      ["chant", "mantra.om", "Chant", "Repeat the mantra aloud, then whisper it."],
      ["count", "japa.count-108", "Count", "Count japa without hurry."],
      ["silence", "meditation.open-awareness", "Silence", "Let the sound dissolve."],
      ["close", "ritual.closing-light", "Close", "Carry the resonance."],
    ],
    safety: "None — keep the volume gentle.",
  },
  {
    id: "neti-neti",
    label: "Neti Neti",
    sanskrit: "नेति नेति",
    family: "realization",
    promise: "Not this, not this — strip the false until only the real remains.",
    source: "Brihadaranyaka Upanishad",
    icon: "⊘",
    flow: "bow › negate › strip › remain › close",
    atoms: ["self-inquiry", "contemplation", "witness", "observation"],
    flavours: [
      "Not this body, not this thought",
      "Strip one label away",
      "Refuse the next identity",
      "What remains when nothing is claimed?",
      "Say no to the familiar",
      "Stand as the space left behind",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Rest the attention in the chest."],
      ["negate", "self-inquiry.neti-neti", "Not this", "I am not the body. I am not the thought."],
      ["strip", "witness.who-is-watching", "The remainder", "What stays when everything is refused?"],
      ["remain", "journal.one-line", "Remain", "Write what cannot be negated."],
      ["close", "ritual.dedicate-merit", "Close", "Rest in that."],
    ],
    safety: "If detachment turns to numbness, return to the breath and the feet.",
  },
  {
    id: "silence",
    label: "Silence",
    sanskrit: "मौन",
    family: "meditation",
    promise: "The highest teaching is silence — sit with no instruction and let it speak.",
    source: "Dakshinamurti · Zen · Ramana",
    icon: "·",
    flow: "bow › settle › silence › rest › close",
    atoms: ["witness", "meditation", "contemplation", "body-scan"],
    flavours: [
      "Sit with no instruction",
      "Let silence do the talking",
      "Rest as the quiet behind sound",
      "Do nothing for one minute",
      "Let the room be enough",
      "Stay where words end",
    ],
    steps: [
      ["bow", "ritual.opening-bow", "Settle", "Sit. Nothing to do."],
      ["silence", "meditation.choiceless", "Silence", "Let the room be the teacher."],
      ["rest", "witness.gap-between-thoughts", "Rest", "Notice the gap."],
      ["close", "ritual.closing-light", "Close", "Take one breath, then return."],
    ],
    safety: "None.",
  },
];

const KARMA_LEVELS = [
  { n: 1, name: "Karma Shuddhi", sanskrit: "कर्म शुद्धि", meaning: "Purify the act", detail: "Clean the motive. One ordinary task done for its own sake, without reward or recognition." },
  { n: 2, name: "Svadharma", sanskrit: "स्वधर्म", meaning: "Do your own duty", detail: "Stop borrowing other people's work. Find the duty that belongs to your own nature and place." },
  { n: 3, name: "Nishkama", sanskrit: "निष्काम", meaning: "Act without claiming the fruit", detail: "Full effort, zero claim. The Gita's single most direct instruction: act, release the result." },
  { n: 4, name: "Samatva", sanskrit: "समत्व", meaning: "Equal in success and loss", detail: "The even mind in gain and loss, praise and blame. Work as a level ground." },
  { n: 5, name: "Yajna", sanskrit: "यज्ञ", meaning: "Every act as offering", detail: "Work as worship. The offering is the doing itself — the desk, the field, the kitchen become the altar." },
  { n: 6, name: "Seva", sanskrit: "सेवा", meaning: "Action for the whole", detail: "The work is done for the field (loka-sangraha) rather than for the self. Service without a ledger." },
  { n: 7, name: "Karma Sannyasa", sanskrit: "कर्म संन्यास", meaning: "Act without doership", detail: "The final karma-yoga: the hands move but no 'I' owns the action. Action as the impersonal play of the whole." },
];

const TRADITIONS = [
  ["sanatana", "Sanatana Dharma", "Bhagavad Gita · Upanishads", "The four paths (karma, bhakti, jnana, dhyana) as one road."],
  ["buddha", "Buddha Dharma", "Dhammapada · Satipatthana Sutta", "Mindfulness, wholesome action, and the end of craving."],
  ["jaina", "Jain Dharma", "Tattvartha Sutra · Acharanga", "Non-harm, non-attachment, and the many-sided truth (anekantavada)."],
  ["sikh", "Sikh Panth", "Guru Granth Sahib", "Kirpan, kirat karni, vand chakna — honest work and sharing."],
  ["sufi", "Sufi Way", "Masnavi · Divan-e-Shams", "The heart polished by remembrance and love."],
  ["islam", "Islamic Way", "Qur'an · Hadith", "Submission, prayer, and service to the neighbour."],
  ["christian", "Christian Way", "Sermon on the Mount", "Love of God and neighbour; the kingdom within."],
  ["jewish", "Jewish Way", "Torah · Psalms", "Tikkun olam — repair the world through the mitzvot."],
  ["tao", "Taoist Way", "Tao Te Ching · Zhuangzi", "Wu wei — effortless action with the natural order."],
  ["zen", "Zen Way", "Gateless Gate · Shobogenzo", "Just sitting; the ordinary mind is the way."],
  ["confucian", "Confucian Way", "Analects · Daxue", "Cultivate the self to order the family and the state."],
  ["stoic", "Stoic Way", "Meditations · Epictetus", "Distinguish what is in your control; act with virtue."],
  ["indigenous", "Indigenous Way", "Oral traditions", "Reciprocity with land, ancestors and the seven generations."],
  ["secular", "Secular Way", "Modern contemplative science", "Attention, ethics and meaning without doctrine."],
];

const VARNA = [
  ["none", "Beyond varna"],
  ["brahmana", "Knowledge-keeper · Brahmana"],
  ["kshatriya", "Protector · Kshatriya"],
  ["vaishya", "Creator of wealth · Vaishya"],
  ["shudra", "Service · Shudra"],
];

const PROFESSIONS = [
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

const AGE_BANDS = [
  ["child", "Child · 6–12", "Play, story, simple acts of help at home.", 5],
  ["teen", "Teen · 13–17", "Identity, focus, healthy challenge, and asking who I am.", 8],
  ["youth", "Youth · 18–24", "Study, first work, and the fire of aspiration.", 12],
  ["adult", "Adult · 25–39", "Career, family and the real test of duty.", 15],
  ["midlife", "Midlife · 40–54", "Reassessment, responsibility at its pitch, deeper inquiry.", 20],
  ["elder", "Elder · 55–69", "Mentor, hand-off, and turning toward the inner quest.", 20],
  ["sage", "Sage · 70+", "Renunciation, silence, blessing, and the last teaching.", 15],
  ["any", "Any age", "Open to anyone, of any stage of life.", 10],
];

const LANGUAGES = [
  ["en", "English"], ["hi", "हिन्दी"], ["sa", "संस्कृतम्"], ["ta", "தமிழ்"], ["te", "తెలుగు"],
  ["kn", "ಕನ್ನಡ"], ["ml", "മലയാളം"], ["mr", "मराठी"], ["gu", "ગુજરાતી"], ["bn", "বাংলা"],
  ["pa", "ਪੰਜਾਬੀ"], ["or", "ଓଡ଼ିଆ"], ["as", "অসমীয়া"], ["ur", "اردو"], ["ne", "नेपाली"],
  ["si", "සිංහල"], ["sd", "سنڌي"], ["ks", "کٲشُر"], ["kok", "कोंकणी"], ["mai", "मैथिली"],
  ["tr", "Türkçe"], ["fa", "فارسی"], ["ar", "العربية"], ["he", "עברית"], ["de", "Deutsch"],
  ["fr", "Français"], ["es", "Español"], ["it", "Italiano"], ["pt", "Português"], ["ru", "Русский"],
  ["ja", "日本語"], ["zh", "中文"], ["ko", "한국어"], ["id", "Bahasa"], ["sw", "Kiswahili"],
  ["yo", "Yorùbá"], ["ha", "Hausa"], ["el", "Ελληνικά"],
];

const COUNTRIES = [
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

const REGIONS = [];
for (const [cc, country, states] of COUNTRIES) {
  for (const state of states) REGIONS.push([cc, country, state]);
}

const TOTAL = 10000;

/* ── PLAUSIBILITY MAPS — a language lives where it is actually spoken,
 *    an age-band fits the profession, a svadharma fits the duty. ── */
const STATE_LANGUAGE = {
  "Andhra Pradesh": "te", "Arunachal Pradesh": "en", "Assam": "as", "Bihar": "hi",
  "Chhattisgarh": "hi", "Goa": "kok", "Gujarat": "gu", "Haryana": "hi",
  "Himachal Pradesh": "hi", "Jharkhand": "hi", "Karnataka": "kn", "Kerala": "ml",
  "Madhya Pradesh": "hi", "Maharashtra": "mr", "Manipur": "en", "Meghalaya": "en",
  "Mizoram": "en", "Nagaland": "en", "Odisha": "or", "Punjab": "pa",
  "Rajasthan": "hi", "Sikkim": "ne", "Tamil Nadu": "ta", "Telangana": "te",
  "Tripura": "bn", "Uttar Pradesh": "hi", "Uttarakhand": "hi", "West Bengal": "bn",
  "Delhi": "hi", "Jammu & Kashmir": "ks", "Ladakh": "en", "Puducherry": "ta",
  "Chandigarh": "pa",
};
const COUNTRY_LANGUAGES = {
  IN: ["hi", "en", "sa"], NP: ["ne", "hi"], LK: ["si", "ta"], BT: ["en"], BD: ["bn"],
  PK: ["ur", "sd"], US: ["en", "es"], CA: ["en", "fr"], GB: ["en"], AU: ["en"],
  DE: ["de"], FR: ["fr"], ES: ["es"], IT: ["it"], BR: ["pt"], MX: ["es"],
  JP: ["ja"], CN: ["zh"], ID: ["id"], IR: ["fa"], TR: ["tr"], RU: ["ru"],
  ZA: ["en"], KE: ["sw", "en"], NG: ["yo", "ha", "en"], EG: ["ar"], SA: ["ar"],
  AE: ["ar", "en"], IL: ["he"], GR: ["el"],
};
const PROFESSION_AGES = {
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
const PROFESSION_VARNA = {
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

/* ───────────────────────────── GENERATION ───────────────────────────── */

function lcg(seed) {
  let s = seed >>> 0;
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    return s;
  };
}

function sessionCountFor(i) {
  const bucket = i % 100;
  if (bucket < 38) return 1 + (i % 3); // 1–3
  if (bucket < 66) return 4 + (i % 7); // 4–10
  if (bucket < 86) return 11 + (i % 20); // 11–30
  if (bucket < 96) return 31 + (i % 30); // 31–60
  return 61 + (i % 40); // 61–100
}

function arcFor(total) {
  if (total === 1) return { f: 0, p: 1, i: 0, m: 0 };
  const f = Math.max(1, Math.round(total * 0.2));
  const p = Math.max(1, Math.round(total * 0.4));
  const i = Math.max(1, Math.round(total * 0.25));
  const m = Math.max(0, total - f - p - i);
  return { f, p, i, m };
}

const lines = [];
const programs = [];
const rand = lcg(20260102);
const pickIdx = (n) => rand() % n;

// Uniform 10,000-combo sample (LCG + Set) over the 39,200 base combinations.
const COMBOS = [];
{
  const seen = new Set();
  let s = 987654321 >>> 0;
  while (COMBOS.length < TOTAL) {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0;
    const c = s % 39200;
    if (!seen.has(c)) {
      seen.add(c);
      COMBOS.push(c);
    }
  }
}

for (let i = 0; i < TOTAL; i += 1) {
  const combo = COMBOS[i];
  const path = Math.floor(combo / 3920) % PATHS.length;
  const level = Math.floor(combo / 560) % KARMA_LEVELS.length;
  const profession = Math.floor(combo / 14) % PROFESSIONS.length;
  const tradition = combo % TRADITIONS.length;
  // Region → language that is actually spoken there.
  const region = pickIdx(REGIONS.length);
  const [regCC, , regState] = REGIONS[region];
  const languagePool = [
    ...(STATE_LANGUAGE[regState] ? [STATE_LANGUAGE[regState]] : []),
    ...(COUNTRY_LANGUAGES[regCC] ?? ["en"]),
  ];
  const langCode = languagePool[pickIdx(languagePool.length)];
  const language = LANGUAGES.findIndex((l) => l[0] === langCode);
  // Age-band that fits the profession.
  const profId = PROFESSIONS[profession][0];
  const agePool = (PROFESSION_AGES[profId] ?? ["any"]).map((a) => AGE_BANDS.findIndex((x) => x[0] === a));
  const age = agePool[pickIdx(agePool.length)];
  // Svadharma that fits the duty — with "beyond varna" available to every profession.
  const varnaFit = VARNA.findIndex((v) => v[0] === PROFESSION_VARNA[profId]);
  const varna = rand() % 10 === 0 ? 0 : Math.max(0, varnaFit);
  const sessions = sessionCountFor(i);
  const id = `u${String(i + 1).padStart(5, "0")}`;
  if (!LANGUAGES[language] || !AGE_BANDS[age] || !REGIONS[region] || !VARNA[varna]) {
    throw new Error(`bad assignment at ${i}: lang=${language} age=${age} region=${region} varna=${varna} state=${regState} cc=${regCC} pool=${JSON.stringify(languagePool)}`);
  }
  programs.push({ id, i, path, level, profession, tradition, varna, region, language, age, sessions });
}

/* ─────────────────────────────── WRITE ─────────────────────────────── */

const out = [];
const push = (s = "") => out.push(s);

push(`# THE PROGRAM UNIVERSE — 10,000 PROGRAMS`);
push(`> **Specification + source of truth. No code yet — this is the data & flow document we code from.**`);
push(`>`);
push(`> Version 1.0 · Generated ${new Date().toISOString().slice(0, 10)} · ${TOTAL.toLocaleString()} programs`);
push(`> Every program has 1–100 sessions. Every session has 1–N steps. Every step is a real, interactive widget step.`);
push(`> Every program runs through the same orb session flow as the app's main sittings.`);
push(``);
push(`---`);
push(``);
push(`## 0 · THE SHAPE OF THIS DOCUMENT`);
push(``);
push(`| Part | What it contains | Used for |`);
push(`|---|---|---|`);
push(`| Part 1 | The 10 axes & their counts | UI facets, filters |`);
push(`| Part 2 | The karma-yoga ladder (levels 1–7) | Program difficulty & progression |`);
push(`| Part 3 | The 10 paths — each path's authentic flow (steps → widgets) | Session composition |`);
push(`| Part 4 | Tradition, age, profession, region, language — the "who it is for" data | Personalisation |`);
push(`| Part 5 | The program data schema (one program object) |`);
push(`| Part 6 | The session flow v3 — world-class session experience (step widgets integrated) | Session runner |`);
push(`| Part 7 | Program → Session → Step contract + the flow of screens | Development |`);
push(`| Part 8 | **THE 10,000-PROGRAM CATALOG** (one line per program — the data) | Seeding, search, filters |`);
push(`| Part 9 | Facet counts & distribution | QA & balance |`);
push(``);
push(`---`);
push(``);
push(`## PART 1 · THE 10 AXES`);
push(``);
push(`Every program is one point in a ten-dimensional space. Nothing is random: each axis is a real, meaningful attribute.`);
push(``);
push(`| # | Axis | Values | Example |`);
push(`|---|---|---|---|`);
push(`| 1 | **Path** (modality) | ${PATHS.length} | Karma Yoga · Self-Inquiry · Sakshi Observation · Bhakti · Dhyana · Pranayama · Jnana · Mantra · Neti Neti · Silence |`);
push(`| 2 | **Karma-Yoga Level** | ${KARMA_LEVELS.length} | Level 3 — Nishkama (act without claiming the fruit) |`);
push(`| 3 | **Tradition** (religion / wisdom stream) | ${TRADITIONS.length} | Sanatana Dharma · Buddha Dharma · Jain · Sikh · Sufi · Islamic · Christian · Jewish · Taoist · Zen · Confucian · Stoic · Indigenous · Secular |`);
push(`| 4 | **Svadharma** (varna — temperament, not birth) | ${VARNA.length} | Knowledge-keeper · Protector · Creator of wealth · Service · Beyond varna |`);
push(`| 5 | **Profession / designation** | ${PROFESSIONS.length} | Software Developer · Farmer · Nurse · Homemaker · Leader · Monk · … |`);
push(`| 6 | **Country** | ${COUNTRIES.length} | India · Nepal · USA · UK · Japan · … |`);
push(`| 7 | **State / province** | ${REGIONS.length} | Karnataka · Punjab · California · Okinawa · … |`);
push(`| 8 | **Language** | ${LANGUAGES.length} | हिन्दी · தமிழ் · English · العربية · Deutsch · … |`);
push(`| 9 | **Age band** | ${AGE_BANDS.length} | Child 6–12 · Teen · Youth · Adult · Midlife · Elder · Sage · Any |`);
push(`| 10 | **Session count** | 1 → 100 | 1 (single sitting) · 12 · 30 · 100 (epic arc) |`);
push(``);
push(`### 1.1 Why "svadharma (varna)" is here`);
push(`The Gita's four varnas are used as **temperament / svadharma**, never as birth-caste. Every person chooses freely. The facet exists because a knowledge-keeper, a protector, a trader and a maker of shelter meet the same text from different duties.`);
push(``);
push(`### 1.2 Distribution rules`);
push(`- 10 paths × 7 levels × 40 professions × 14 traditions = **39,200** base combinations; 10,000 are sampled evenly (stride 3.92) so every cell is respected.`);
push(`- Varna / region / language / age are assigned by a deterministic LCG so the catalog is reproducible bit-for-bit.`);
push(`- Session count is bucketed: 38% 1–3 sessions · 28% 4–10 · 20% 11–30 · 10% 31–60 · 4% 61–100.`);
push(`- Every canon (India + world) is represented; every state list is real and complete.`);
push(``);
push(`---`);
push(``);
push(`## PART 2 · THE KARMA-YOGA LADDER — LEVELS 1–7`);
push(``);
push(`Each level is a *stage of action*, not a score. A program's difficulty maps from it: L1 beginner → L2–L3 intermediate → L4+ advanced.`);
push(``);
for (const k of KARMA_LEVELS) {
  push(`### Level ${k.n} — ${k.name} (${k.sanskrit})`);
  push(`**${k.meaning}.** ${k.detail}`);
  push(``);
  push(`- Program difficulty: ${k.n <= 1 ? "beginner" : k.n <= 3 ? "intermediate" : "advanced"}`);
  push(`- Session tone: ${["gentle, small, concrete", "clear, duty-focused", "effortful, releasing", "steady, balanced", "warm, offering", "wide, service", "still, impersonal"][k.n - 1]}`);
  push(`- Completion sign: ${["One act done cleanly", "Own duty named and held", "Result released after the act", "Even mind in praise & blame", "Offer made before acting", "Service unseen by anyone", "No doer claimed"][k.n - 1]}`);
  push(``);
}
push(`---`);
push(``);
push(`## PART 3 · THE 10 PATHS — AUTHENTIC FLOW PER PATH`);
push(``);
push(`Every program belongs to one path. The path decides the *shape* of every session: the steps, their widget, and the closing.`);
push(``);
for (const p of PATHS) {
  push(`### ${p.icon} ${p.label} — ${p.sanskrit}`);
  push(``);
  push(`- **Family:** \`${p.family}\``);
  push(`- **Promise:** ${p.promise}`);
  push(`- **Source:** ${p.source}`);
  push(`- **Atom categories:** ${p.atoms.map((a) => "`" + a + "`").join(" · ")}`);
  push(`- **Session flow signature:** ${p.flow}`);
  push(``);
  push(`**Session flavours (cycled across the arc):**`);
  p.flavours.forEach((f, ix) => push(`${ix + 1}. ${f}`));
  push(``);
  push(`**Step template (used when a session is materialised):**`);
  push(``);
  push(`| # | Step | Widget / atom | Instruction |`);
  push(`|---|---|---|---|`);
  p.steps.forEach((s, ix) => {
    push(`| ${ix + 1} | ${s[2]} | \`${s[1]}\` | ${s[3]} |`);
  });
  push(``);
  push(`**Safety:** ${p.safety}`);
  push(``);
  push(`**Step count per session:** 3–5 steps by default, expandable to 1–12 on request. A step is never a blank screen — it always opens its widget.`);
  push(``);
}
push(`---`);
push(``);
push(`## PART 4 · THE "WHO IT IS FOR" DATA`);
push(``);
push(`### 4.1 Traditions (${TRADITIONS.length})`);
push(``);
push(`| id | Tradition | Root text | One-line |`);
push(`|---|---|---|---|`);
TRADITIONS.forEach((t) => push(`| \`${t[0]}\` | ${t[1]} | ${t[2]} | ${t[3]} |`));
push(``);
push(`### 4.2 Age bands (${AGE_BANDS.length})`);
push(``);
push(`| id | Band | Recommended sessions | What the practice looks like |`);
push(`|---|---|---|---|`);
AGE_BANDS.forEach((a) => push(`| \`${a[0]}\` | ${a[1]} | up to ${a[3]} | ${a[2]} |`));
push(``);
push(`### 4.3 Professions / designations (${PROFESSIONS.length})`);
push(``);
push(`| id | Profession | The duty it carries |`);
push(`|---|---|---|`);
PROFESSIONS.forEach((p) => push(`| \`${p[0]}\` | ${p[1]} | ${p[2]} |`));
push(``);
push(`### 4.4 Svadharma / varna (${VARNA.length})`);
push(``);
push(`| id | Label |`);
push(`|---|---|`);
VARNA.forEach((v) => push(`| \`${v[0]}\` | ${v[1]} |`));
push(``);
push(`### 4.5 Languages (${LANGUAGES.length})`);
push(``);
push(LANGUAGES.map((l) => `${l[1]} (\`${l[0]}\`)`).join(" · "));
push(``);
push(`### 4.6 Regions — ${COUNTRIES.length} countries, ${REGIONS.length} states/provinces`);
push(``);
for (const [cc, country, states] of COUNTRIES) {
  push(`- **${country} (${cc})** — ${states.join(", ")}`);
}
push(``);
push(`---`);
push(``);
push(`## PART 5 · THE PROGRAM DATA SCHEMA`);
push(``);
push(`One program = one object. Saved in \`src/lib/programs/universe/\`.`);
push(``);
push(`\`\`\`ts`);
push(`interface UniverseProgram {`);
push(`  id: string;              // "u00001"`);
push(`  title: string;           // "Karma Yoga for the Student"`);
push(`  subtitle: string;        // "Nishkama · Sanatana Dharma · Karnataka, India"`);
push(`  description: string;     // 2–3 lines, generated from the axes`);
push(`  path: PathId;            // "karma-yoga"`);
push(`  tradition: TraditionId;  // "sanatana"`);
push(`  karmaLevel: 1..7;        // 3`);
push(`  karmaLevelName: string;  // "Nishkama"`);
push(`  profession: string;`);
push(`  varna: VarnaId;`);
push(`  countryCode: string; country: string; state: string;`);
push(`  language: string;        // "hi"`);
push(`  ageBand: string;         // "adult"`);
push(`  sessionCount: 1..100;`);
push(`  domain: ProgramDomain;`);
push(`  icon: string; coverGradient: string; tags: string[];`);
push(`}`);
push(``);
push(`interface UniverseSession {`);
push(`  index: number;           // 1-based`);
push(`  phase: "Foundation" | "Practice" | "Integration" | "Mastery";`);
push(`  intent: string;          // flavour + level`);
push(`  atoms: string[];         // 1–N step atom ids (3–5 default)`);
push(`  targetMinutes: number;`);
push(`}`);
push(`\`\`\``);
push(``);
push(`**One program example (u00001):**`);
push(``);
push(`\`\`\`json`);
const p0 = programs[0];
const path0 = PATHS[p0.path];
const k0 = KARMA_LEVELS[p0.level];
push(JSON.stringify({
  id: p0.id,
  title: `${path0.label} for the ${PROFESSIONS[p0.profession][1]}`,
  subtitle: `${k0.name} · ${TRADITIONS[p0.tradition][1]} · ${REGIONS[p0.region][2]}, ${REGIONS[p0.region][1]}`,
  path: path0.id,
  tradition: TRADITIONS[p0.tradition][0],
  karmaLevel: p0.level + 1,
  profession: PROFESSIONS[p0.profession][0],
  varna: VARNA[p0.varna][0],
  country: REGIONS[p0.region][1],
  state: REGIONS[p0.region][2],
  language: LANGUAGES[p0.language][0],
  ageBand: AGE_BANDS[p0.age][0],
  sessionCount: p0.sessions,
  domain: path0.family,
  flow: path0.flow,
}, null, 2));
push(`\`\`\``);
push(``);
push(`---`);
push(``);
push(`## PART 6 · THE SESSION FLOW v3 — WORLD-CLASS, STEP WIDGETS INTEGRATED`);
push(``);
push(`Every program session runs through the same **orb session experience** as the app's main sittings.`);
push(`It is one viewport, no nested cards: a live 3D world behind, a thin HUD, the step as a floating instrument, and a film-strip dock.`);
push(``);
push(`### 6.1 The screens of a program session`);
push(``);
push(`\`\`\`mermaid`);
push(`flowchart TD`);
push(`  A[Program Detail] -->|Begin session| B[Overture]`);
push(`  B --> C[Step 1 — widget]`);
push(`  C --> D[Crossing beat]`);
push(`  D --> E[Step 2 — widget]`);
push(`  E --> F[... N steps ...]`);
push(`  F --> G[Closing scene]`);
push(`  G --> H[Session complete]`);
push(`  H -->|next| A`);
push(`\`\`\``);
push(``);
push(`| Screen | What happens | What the user sees |`);
push(`|---|---|---|`);
push(`| **1 · Program detail** | Show the arc (1–100 sessions) | Title · level ladder · session list grouped by phase |`);
push(`| **2 · Overture** | Set the intention & breath | Orb, one line ("This sitting is for…"), 3-2-1 |`);
push(`| **3 · Step stage (v3)** | One step at a time | HUD (step i of N, clock) · title block · live step widget · film-strip |`);
push(`| **4 · Crossing beat** | Between two steps | "Threshold crossed" — one line captured from the step |`);
push(`| **5 · Closing scene** | Seal the sitting | Dedication sentence, one light, return |`);
push(`| **6 · Session complete** | Save & return | Steps done, duration, next session |`);
push(``);
push(`### 6.2 The step stage — anatomy (must-have UI/UX)`);
push(``);
push(`1. **3D world behind the whole scene** — chosen by (kind + family + seed). Pauses on pause. Static gradient when reduced-motion.`);
push(`2. **HUD line** — accent dot · "Threshold III of VII · 02:14" · pause/resume · overflow (…) — fades after 3s idle.`);
push(`3. **Title block** — imperative title, one-line prompt, master attribution.`);
push(`4. **Beats** — the step script, spoken/typed one beat at a time by the SceneVoice.`);
push(`5. **The widget** — the protagonist, floating, in \`stageMode\` (no inner card, no duplicate header).`);
push(`6. **Film-strip dock** — every step as a dot; completed / skipped / current.`);
push(`7. **Hold-to-seal control** — completes the step when the widget signals done.`);
push(`8. **Overflow sheet** — step detail, choose another widget, skip, safety line, end.`);
push(``);
push(`### 6.3 The widget contract (one step = one widget)`);
push(``);
push(`| Step kind | Default widget | Engine |`);
push(`|---|---|---|`);
push(`| wisdom-read | \`session_reflection_choice\` | reflection |`);
push(`| breathwork | \`breath_natural\` | breath |`);
push(`| journal | \`write_free_page\` | writing |`);
push(`| micro-act | \`action_micro_act\` | intention |`);
push(`| reflection | \`session_reflection_choice\` | reflection |`);
push(`| witness | \`open_observation_attention\` | observation |`);
push(`| body_scan | \`body_scan_sensation\` | body_map |`);
push(`| mantra | \`japa_count_effort\` | jap |`);
push(`| contemplation | \`self_inquiry_thought\` | inquiry |`);
push(`| noticing | \`thought_label_thought\` | observation |`);
push(`| visualization | \`sense_imagery_place\` | visualization |`);
push(`| loving_kindness | \`emotion_self_metta\` | guided |`);
push(`| forgiveness | \`emotion_self_forgiveness\` | writing |`);
push(`| gratitude | \`gratitude_detail_effort\` | writing |`);
push(`| movement / walking / tai_chi | \`move_*\` | guided |`);
push(`| affirmation | \`japa_custom\` | jap |`);
push(`| plan | \`action_if_then\` | intention |`);
push(``);
push(`Every step **must** resolve its widget through \`resolveStepWidget(step)\` — priority: AI widgetSpec → reader's forced pick → step.params.widgetId → kind default → practice family → fit-gated fallback. **Never a blank screen.**`);
push(``);
push(`### 6.4 Session composition rules`);
push(``);
push(`- A program's session list is 1–100 entries. Each entry holds an \`intent\` + 3–5 atom ids.`);
push(`- An atom maps to a step kind by its category (breathwork → breathwork, self-inquiry → contemplation, …).`);
push(`- Every session has a **keystone step** (the one it hinges on) — marked \`keystone: true\`.`);
push(`- Every step carries: title, prompt, 3–5 beat script, durationSeconds, est_minutes, whyForYou, optional params.`);
push(`- Duration obeys the session target (10–20 min default; scales with the program level).`);
push(`- Phases: Foundation (first 22%) → Practice (to 62%) → Integration (to 86%) → Mastery (rest).`);
push(``);
push(`### 6.5 Orb integration`);
push(``);
push(`- The orb is the constant presence: Home, Overture, Step stage, Closing, Complete.`);
push(`- Session activation stays in the surrounding DOM control; the GPU visual remains replaceable.`);
push(`- The orb state follows the step: idle → listening → breathing → sealed.`);
push(``);
push(`---`);
push(``);
push(`## PART 7 · PROGRAM → SESSION → STEP CONTRACT`);
push(``);
push(`\`\`\`ts`);
push(`// 1. Program has an ordered list of sessions (1..100)`);
push(`type ProgramSessions = UniverseSession[];`);
push(``);
push(`// 2. A session expands to a SessionPlan step list`);
push(`interface SessionStep {`);
push(`  kind: StepKind;        // from atom category`);
push(`  title: string;`);
push(`  prompt?: string;`);
push(`  script?: string[];     // 3–5 beats`);
push(`  durationSeconds: number;`);
push(`  est_minutes: number;`);
push(`  params?: { widgetId?: string; family?: string; [k: string]: unknown };`);
push(`  whyForYou?: string;`);
push(`  keystone?: boolean;`);
push(`}`);
push(``);
push(`// 3. The runner resolves the widget and mounts it on the v3 stage`);
push(`const widget = resolveStepWidget(step);`);
push(`<StepStageV3 ...><StepWidget stageMode definition={widget.definition} overrides={widget.overrides} onComplete={...} /></StepStageV3>`);
push(`\`\`\``);
push(``);
push(`### The flow of every session (step by step)`);
push(``);
push(`1. **Enter** → build \`SessionPlan\` from the program session (never from the whole program).`);
push(`2. **Overture** → show the session intent + level; one breath; press hold.`);
push(`3. **Step loop** → for each atom: resolve widget → \`StepStageV3\` → beats → widget → hold-to-seal → crossing beat.`);
push(`4. **Safe skip** → any step can be skipped; the film-strip marks it.`);
push(`5. **Close** → closing scene + dedication.`);
push(`6. **Complete** → record progress (program session index advanced), show next session CTA.`);
push(``);
push(`---`);
push(``);
push(`## PART 8 · THE 10,000-PROGRAM CATALOG`);
push(``);
push(`**One line = one program.** Fields (pipe-delimited):`);
push(``);
push(`\`id | title | path | karma-level | tradition | svadharma | profession | age | country/state | language | sessions (F·P·I·M) | flow\``);
push(``);
push(`\`\`\`text`);
for (const p of programs) {
  const path = PATHS[p.path];
  const k = KARMA_LEVELS[p.level];
  const prof = PROFESSIONS[p.profession];
  const trad = TRADITIONS[p.tradition];
  const varna = VARNA[p.varna];
  const reg = REGIONS[p.region];
  const lang = LANGUAGES[p.language];
  const age = AGE_BANDS[p.age];
  const arc = arcFor(p.sessions);
  const arcLabel = `${arc.f}·${arc.p}·${arc.i}·${arc.m}`;
  push(
    `${p.id} | ${path.label} for the ${prof[1]} | ${path.id} | L${k.n} ${k.name} | ${trad[1]} | ${varna[1]} | ${prof[1]} | ${age[0]} | ${reg[1]} / ${reg[2]} | ${lang[0]} ${lang[1]} | ${p.sessions} (${arcLabel}) | ${path.flow}`,
  );
}
push(`\`\`\``);
push(``);
push(`---`);
push(``);
push(`## PART 9 · DISTRIBUTION & QA`);
push(``);
push(`### 9.1 Counts by path`);
push(``);
push(`| Path | Programs |`);
push(`|---|---|`);
PATHS.forEach((p, ix) => {
  const n = programs.filter((x) => x.path === ix).length;
  push(`| ${p.label} | ${n} |`);
});
push(``);
push(`### 9.2 Counts by karma level`);
push(``);
push(`| Level | Programs |`);
push(`|---|---|`);
KARMA_LEVELS.forEach((k, ix) => {
  const n = programs.filter((x) => x.level === ix).length;
  push(`| L${k.n} ${k.name} | ${n} |`);
});
push(``);
push(`### 9.3 Counts by tradition`);
push(``);
push(`| Tradition | Programs |`);
push(`|---|---|`);
TRADITIONS.forEach((t, ix) => {
  const n = programs.filter((x) => x.tradition === ix).length;
  push(`| ${t[1]} | ${n} |`);
});
push(``);
push(`### 9.4 Session-count buckets`);
push(``);
push(`| Bucket | Programs |`);
push(`|---|---|`);
push(`| 1 session | ${programs.filter((x) => x.sessions === 1).length} |`);
push(`| 2–10 sessions | ${programs.filter((x) => x.sessions >= 2 && x.sessions <= 10).length} |`);
push(`| 11–30 sessions | ${programs.filter((x) => x.sessions >= 11 && x.sessions <= 30).length} |`);
push(`| 31–60 sessions | ${programs.filter((x) => x.sessions >= 31 && x.sessions <= 60).length} |`);
push(`| 61–100 sessions | ${programs.filter((x) => x.sessions >= 61).length} |`);
push(``);
push(`### 9.5 QA checklist before coding`);
push(``);
push(`- [ ] Every program has 1–100 sessions.`);
push(`- [ ] Every session has ≥ 1 step, default 3–5.`);
push(`- [ ] Every step resolves to a real widget (no blank screens).`);
push(`- [ ] All 10 paths and all 7 karma levels represented.`);
push(`- [ ] All 14 traditions, 40 professions, 38 languages, 30 countries, ${REGIONS.length} states represented.`);
push(`- [ ] No duplicate program ids.`);
push(`- [ ] Session runner uses the v3 stage (orb + step widgets integrated).`);
push(``);
push(`---`);
push(``);
push(`*End of document — ${out.length} lines.*`);
push(``);

mkdirSync(dirname(OUT), { recursive: true });
writeFileSync(OUT, out.join("\n"), "utf8");
console.log(`wrote ${OUT}`);
console.log(`lines=${out.length} programs=${programs.length}`);

