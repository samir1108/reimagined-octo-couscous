import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Clock, ChevronRight, CheckCircle2, BookOpen, Compass, Play, Layers, Flame, Search, Loader2, X } from "lucide-react";
import { toast } from "sonner";
import { startGenerativeSession } from "@/lib/session-shell/api";
import type { SessionProgramV3 } from "@/lib/programs/types";
import LibrarySearchModal from "@/components/library/LibrarySearchModal";
import { Card } from "@/design-system";
import { Skeleton } from "@/design-system";
import { Badge } from "@/design-system";
import { ALL_GUIDES, MASTER_CATEGORIES, type Guru } from "@/lib/guru-data";
import MasterProfile from "@/components/temple/MasterProfile";
import LoopMappingQuestionnaire from "@/components/pre-journey/LoopMappingQuestionnaire";
import { FLAGSHIP_GAMES, FACULTY_LABEL } from "@/games/shell/labRegistry";
import { coverFor } from "@/games/shell/facultyCovers";
import { getHeroImage } from "@/games/shell/heroImages";
import { getGameVideo } from "@/games/shell/gameVideos";
import { ALL_PROGRAMS_V3, ALL_ATOMS } from "@/lib/programs";
import { MANIFESTS as SENSORIAL_MANIFESTS } from "@/data/sensorialPractices";
import type { SensorialManifest } from "@/data/sensorialPractices/types";
import SensorialPracticeSession from "@/components/temple/sensorial/SensorialPracticeSession";
import type { Atom, AtomCategory } from "@/lib/programs/types";
import { MIRROR_CHECKPOINTS } from "@/data/pre-journey/mirrors";
import { MIRROR_BANKS } from "@/data/mirrors/registry";
import AudienceSpectrumSection from "@/components/programs/AudienceSpectrumSection";
import { useConsciousnessEngine } from "@/hooks/useConsciousnessEngine";
import { PersonalPracticeConstellation } from "@/components/library/PersonalPracticeConstellation";
import { MirrorCompletionMap } from "@/components/library/MirrorCompletionMap";
import { getPracticesForDimension } from "@/lib/library/personalizedPractices";



interface AssessmentDef {
  id: string;
  slug: string;
  title: string;
  subtitle: string | null;
  intro: string;
  tradition: string;
  dimension_category: string;
  cover_emoji: string | null;
  question_count: number;
  estimated_minutes: number;
  is_featured: boolean;
}

interface CompletionRow {
  assessment_slug: string;
  taken_at: string;
  primary_result_label: string | null;
  id?: string | null;
  source?: "assessment" | "mirror_reading";
  score?: number;
  band?: string;
  readingNote?: string | null;
  evidence?: string | null;
}

type TabKey = "programs" | "micro" | "practices" | "assessments";

/**
 * Programs divided into SYSTEMS: raw catalog categories grouped into named
 * paths a reader can reason about ("I want body work", "I want wisdom").
 * Order on screen follows this list; unmapped categories land in "more".
 */
const PROGRAM_SYSTEMS: { id: string; label: string; blurb: string; categories: string[] }[] = [
  { id: "yoga", label: "Yoga", blurb: "Asana, pranayama, bandha, mudra, kriya — the classical toolbox.", categories: ["ancient-yoga"] },
  { id: "karma", label: "Karma Yoga & Integration", blurb: "Action, service, authorship — practice in the world.", categories: ["integration"] },
  { id: "wisdom", label: "Wisdom & Text", blurb: "Sutras, Gita, darshana — study as practice.", categories: ["wisdom"] },
  { id: "heart", label: "Heart & Devotion", blurb: "Devotion, grief, anger, love — metabolise feeling.", categories: ["heart", "emotional", "devotion", "relationships"] },
  { id: "body", label: "Body & Energy", blurb: "Breath, kriya, sensation — settle the vessel.", categories: ["embodiment", "body", "energy", "healing"] },
  { id: "mind", label: "Mind & Awareness", blurb: "Attention, witness, inquiry — train the instrument.", categories: ["mind", "meditation", "awareness", "creativity"] },
  { id: "shadow", label: "Shadow & Depth", blurb: "Parts, loops, mortality — meet what you avoid.", categories: ["shadow", "depth"] },
  { id: "rest", label: "Rest & Life", blurb: "Sleep, recovery, daily rhythm.", categories: ["rest", "lifestyle"] },
  { id: "ethics", label: "Ethics & Change", blurb: "Speech, vows, transformation.", categories: ["ethics", "transformation"] },
  { id: "more", label: "More paths", blurb: "Newer programs, still finding their system.", categories: [] },
];

const LEVEL_ORDER: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };

const CATEGORY_LABELS: Record<string, string> = {
  "ancient-yoga": "Yoga & Tantra",
  integration: "Karma Yoga & Integration",
  wisdom: "Wisdom & Texts",
  mind: "Mind & Inquiry",
  heart: "Heart & Devotion",
  embodiment: "Body & Energy",
  shadow: "Shadow & Depth",
  emotional: "Emotional Healing",
  devotion: "Bhakti & Devotion",
  ethics: "Ethics & Character",
  healing: "Healing & Recovery",
  energy: "Energy & Prana",
  meditation: "Meditation",
  rest: "Rest & Rhythm",
  awareness: "Awareness",
  depth: "Depth Work",
  creativity: "Creativity",
  transformation: "Transformation",
  body: "Body",
  lifestyle: "Lifestyle",
  relationships: "Relationships",
};

function categoryLabel(category: string): string {
  if (CATEGORY_LABELS[category]) return CATEGORY_LABELS[category];
  return category
    .split(/[-_]/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function systemOfCategory(category: string): string {
  return PROGRAM_SYSTEMS.find((s) => s.categories.includes(category))?.id ?? "more";
}

type ProgramSubsystem = {
  id: string;
  label: string;
  items: SessionProgramV3[];
};

type ProgramSystemNode = {
  system: string;
  items: SessionProgramV3[];
  subsections: ProgramSubsystem[];
};

/**
 * The Yoga system is one catalog category covering many classical limbs, so
 * its subsystems are derived from each program's tags (asana, pranayama,
 * shatkarma, texts, …). Rule order is priority order — text lineages win over
 * generic tags like "asana" so Gheranda stays a text, not an asana.
 */
const YOGA_SUBSYSTEM_RULES: Array<{ id: string; label: string; match: string[] }> = [
  { id: "texts", label: "Texts & Lineages", match: ["upanishad", "gita", "yoga-sutras", "gheranda", "shiva-samhita", "shiva-sutras", "hatha", "pradipika", "kashmir-shaivism", "pratyabhijna", "spanda", "vijnana-bhairava", "recognition"] },
  { id: "shatkarma", label: "Shatkarma & Cleansing", match: ["shatkarma", "neti", "dhauti", "nauli", "basti", "cleansing", "purification"] },
  { id: "asana", label: "Asana", match: ["asana", "surya-namaskar", "standing", "forward-bend", "back-bend", "inversion", "balancing", "restorative", "twist"] },
  { id: "pranayama", label: "Pranayama", match: ["pranayama", "kumbhaka", "bhramari", "ujjayi", "nadi-shodhana", "bhastrika", "sitali", "sitkari", "viloma", "pratiloma", "plavini", "murcha", "chandra-bhedana", "surya-bhedana"] },
  { id: "bandha", label: "Bandha", match: ["bandha", "jalandhara", "uddiyana", "mula", "maha"] },
  { id: "mudra", label: "Mudra", match: ["mudra", "anjali", "chin", "shunya", "dhyana"] },
  { id: "mantra", label: "Mantra, Nada & Yantra", match: ["mantra", "japa", "nada", "bija", "yantra", "om", "pranava"] },
  { id: "kriya", label: "Kriya, Chakra & Kundalini", match: ["kriya-yoga", "kundalini", "chakra", "granthi", "klesha", "guna"] },
  { id: "kosha", label: "Kosha, Prana & Bhuta", match: ["kosha", "prana", "vayu", "bhuta"] },
  { id: "samadhi", label: "Meditation & Samadhi", match: ["samadhi", "dhyana", "meditation", "absorption", "laya"] },
  { id: "ayurveda", label: "Ayurveda", match: ["ayurveda", "dosha", "agni", "panchakarma", "dinacharya", "ritucharya", "marma", "vata", "pitta", "kapha"] },
  { id: "darshana", label: "Darshana & Philosophy", match: ["darshana", "philosophy", "samkhya", "nyaya", "vaisheshika", "mimamsa", "vedanta"] },
];

const YOGA_SUBSYSTEM_ORDER = new Map<string, number>(
  [...YOGA_SUBSYSTEM_RULES.map((r, i) => [r.id, i] as const), ["yoga-foundations", YOGA_SUBSYSTEM_RULES.length]],
);

function subsystemOf(program: SessionProgramV3): { id: string; label: string } {
  if (systemOfCategory(program.category) === "yoga") {
    const tags = (program.tags ?? []).map((t) => t.toLowerCase());
    for (const rule of YOGA_SUBSYSTEM_RULES) {
      const hit = tags.some((tag) =>
        rule.match.some((m) => tag === m || (m.length > 3 && tag.includes(m))),
      );
      if (hit) return { id: rule.id, label: rule.label };
    }
    return { id: "yoga-foundations", label: "Yoga Foundations" };
  }
  return { id: program.category, label: categoryLabel(program.category) };
}

/**
 * Atom practices grouped into families for the Practices tab. Every atom is
 * a real practice (470 of them); families keep the wall navigable.
 */
const ATOM_FAMILIES: { id: string; label: string; blurb: string; categories: string[] }[] = [
  { id: "body", label: "Body & Breath", blurb: "Breathwork, scanning, kriya, movement.", categories: ["breathwork", "body-scan", "kriya", "movement", "mudra", "somatic-release"] },
  { id: "mind", label: "Mind & Witness", blurb: "Attention, observation, concentration.", categories: ["meditation", "witness", "observation", "concentration", "neuroscience", "framework"] },
  { id: "wisdom", label: "Wisdom & Inquiry", blurb: "Teaching, texts, self-inquiry, contemplation.", categories: ["teaching", "wisdom-read", "self-inquiry", "contemplation"] },
  { id: "heart", label: "Heart & Feeling", blurb: "Naming, parts work, shadow.", categories: ["emotion-naming", "ifs-parts", "shadow-work"] },
  { id: "voice", label: "Voice & Dialogue", blurb: "Mantra and talking with guides.", categories: ["mantra", "guru-dialogue", "council", "guide-chat"] },
  { id: "reflect", label: "Reflect & Write", blurb: "Journaling, voice notes, mirrors.", categories: ["journal", "voice-journal", "ai-mirror", "loop-confront"] },
  { id: "acts", label: "Small Acts", blurb: "Micro-acts, vows, detox, ritual.", categories: ["micro-act", "speech-vow", "detox", "ritual"] },
];

function atomFamilyOf(category: string): string {
  return ATOM_FAMILIES.find((f) => f.categories.includes(category))?.id ?? "mind";
}

function atomMinutes(atom: Atom): number {
  const dur = (atom as unknown as { durationSec?: { typical?: number; min?: number } }).durationSec;
  const secs = dur?.typical ?? dur?.min ?? 180;
  return Math.max(1, Math.min(15, Math.round(secs / 60) || 3));
}

// ── Micro-Programs · thematic mini-arcs built from the flagship games ──
const MICRO_PROGRAM_GROUPS: {
  id: string;
  title: string;
  subtitle: string;
  emoji: string;
  faculties: string[];
}[] = [
  { id: "body-breath",    title: "Body & Breath",         subtitle: "Nervous system floor · settle the vessel", emoji: "🫁", faculties: ["body", "breath", "attention"] },
  { id: "heart-emotion",  title: "Heart & Emotion",       subtitle: "Anger, grief, envy, love · metabolise",     emoji: "❤️‍🔥", faculties: ["heart"] },
  { id: "relationships",  title: "Relationships",         subtitle: "Boundaries · repair · hard conversations",  emoji: "🪢", faculties: ["heart", "karma"] },
  { id: "self-inquiry",   title: "Self-Inquiry",          subtitle: "Who is watching · what is real",            emoji: "🪞", faculties: ["self_inquiry", "witness"] },
  { id: "karma-life",     title: "Karma & Life-Design",   subtitle: "Enough · vows · legacy · mortality",        emoji: "🕯️", faculties: ["karma", "willpower"] },
  { id: "devotion",       title: "Devotion & Lineage",    subtitle: "Masters · ancestors · seasons",             emoji: "🌸", faculties: ["heart", "karma", "witness"] },
];

function microGamesFor(faculties: string[]) {
  return FLAGSHIP_GAMES.filter(
    (g) => g.faculties?.some((f) => faculties.includes(f as string))
  );
}

/** Unique micro-practices across every group — one honest number, used in both places. */
const MICRO_PRACTICE_COUNT = (() => {
  const ids = new Set<string>();
  for (const group of MICRO_PROGRAM_GROUPS) {
    for (const g of microGamesFor(group.faculties)) ids.add(g.id);
  }
  return ids.size;
})();

export default function Library() {
  const navigate = useNavigate();
  const { data: engineData } = useConsciousnessEngine();
  // The shelf lives in the URL (?tab=...) so refresh, back/forward and shared
  // links reopen the same shelf — the double-tap orb gesture relies on it.
  const [searchParams, setSearchParams] = useSearchParams();
  const tabFromParams = (params: URLSearchParams): TabKey => {
    const t = params.get("tab");
    if (t === "micro" || t === "micro-programs") return "micro";
    if (t === "mirrors" || t === "assessments") return "assessments";
    if (t === "practices") return "practices";
    return "programs";
  };
  const [tab, setTab] = useState<TabKey>(() => tabFromParams(searchParams));

  const selectTab = (next: TabKey) => {
    setTab(next);
    const params = new URLSearchParams(searchParams);
    if (next === "programs") params.delete("tab");
    else params.set("tab", next);
    setSearchParams(params, { replace: true });
  };

  // Browser back/forward and external links: the URL is the authority.
  useEffect(() => {
    setTab((current) => {
      const fromUrl = tabFromParams(searchParams);
      return fromUrl === current ? current : fromUrl;
    });
  }, [searchParams]);

  const [openMicroGroup, setOpenMicroGroup] = useState<string | null>(null);
  const [assessments, setAssessments] = useState<AssessmentDef[]>([]);
  const [completions, setCompletions] = useState<Record<string, CompletionRow>>({});
  const [loading, setLoading] = useState(true);
  const [selectedMaster, setSelectedMaster] = useState<Guru | null>(null);
  const [showLoopMap, setShowLoopMap] = useState(false);
  const [aboutProgram, setAboutProgram] = useState<SessionProgramV3 | null>(null);
  const [startError, setStartError] = useState<string | null>(null);
  const [mirrorReadingView, setMirrorReadingView] = useState<{
    title: string;
    slug: string;
    completion: CompletionRow;
  } | null>(null);
  const [activeManifest, setActiveManifest] = useState<{ manifest: SensorialManifest; guru: Guru } | null>(null);
  const [gameFilter, setGameFilter] = useState<string>("all");
  const [searchOpen, setSearchOpen] = useState(false);

  // Auto-open a specific sensorial practice via ?open=<manifestKey> (used by the landing GlimpseModal).
  useEffect(() => {
    const key = searchParams.get("open");
    if (!key) return;
    const m = SENSORIAL_MANIFESTS.find((x) => x.key === key);
    if (!m) return;
    const found = ALL_GUIDES.find((g) => g.id === m.guruId);
    const guru: Guru = found ?? ({
      id: m.guruId,
      name: m.guruId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
      tradition: "",
      era: "",
      avatar: m.backdropImage ?? "",
      bio: "",
      style: "",
      voiceId: m.voiceId,
    } as unknown as Guru);
    setActiveManifest({ manifest: m, guru });
  }, [searchParams]);

  

  

  useEffect(() => {
    let mounted = true;
    (async () => {
      const [{ data: defs }, { data: { user } }] = await Promise.all([
        supabase
          .from("assessment_definitions")
          .select("id,slug,title,subtitle,intro,tradition,dimension_category,cover_emoji,question_count,estimated_minutes,is_featured")
          .eq("is_active", true)
          .order("sort_order", { ascending: true }),
        supabase.auth.getUser(),
      ]);

      let comps: CompletionRow[] = [];
      if (user) {
        const [{ data: results }, { data: mirrorReadings }] = await Promise.all([
          supabase
            .from("user_assessment_results")
            .select("id, assessment_slug, taken_at, primary_result_label")
            .eq("user_id", user.id)
            .order("taken_at", { ascending: false }),
          (supabase as any)
            .from("mirror_readings")
            .select("mirror_slug, score, band, evidence, reading_note, updated_at")
            .eq("user_id", user.id)
            .in("band", ["preliminary", "inferred", "read"])
            .order("updated_at", { ascending: false }),
        ]);
        comps = (results ?? []).map((r: any) => ({ ...r, source: "assessment" as const }));
        for (const row of (mirrorReadings ?? []) as any[]) {
          if (!row.mirror_slug) continue;
          comps.push({
            assessment_slug: row.mirror_slug,
            taken_at: row.updated_at,
            primary_result_label: row.score != null ? `${row.score}%` : "Taken",
            source: "mirror_reading",
            score: Number(row.score ?? 0),
            band: row.band ?? undefined,
            readingNote: row.reading_note ?? null,
            evidence: row.evidence ?? null,
          });
        }
      }

      const compMap: Record<string, CompletionRow> = {};
      for (const c of comps) {
        if (!compMap[c.assessment_slug]) compMap[c.assessment_slug] = c;
      }

      // Merge in the authored registry banks. The database holds the 32
      // original banks plus, once the catalog migration is applied, these same
      // 61. Merging means the Library is complete either way — a bank is
      // listed from source control whether or not the migration has run, so
      // "not available yet" cannot happen for a mirror that has been written.
      const dbDefs = (defs as AssessmentDef[]) ?? [];
      const seen = new Set(dbDefs.map((d) => d.slug));
      const registryOnly = MIRROR_BANKS.filter((b) => !seen.has(b.slug)).map(
        (b): AssessmentDef => ({
          id: `registry:${b.slug}`,
          slug: b.slug,
          title: b.title,
          subtitle: b.subtitle,
          intro: b.intro,
          tradition: b.tradition,
          dimension_category: b.dimensionCategory,
          cover_emoji: b.coverEmoji,
          question_count: b.questions.length,
          estimated_minutes: b.estimatedMinutes,
          is_featured: false,
        }),
      );

      if (!mounted) return;
      setAssessments([...dbDefs, ...registryOnly]);
      setCompletions(compMap);
      setLoading(false);
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const handleTalk = (guru: Guru) => {
    navigate(`/app/guide?guruId=${encodeURIComponent(guru.id)}`);
  };

  // Every program runs through the orb session system: tap opens its about
  // sheet, the sheet composes a sitting from the program's intent and opens it
  // in the GuidedFlowShell.
  const [startingProgramId, setStartingProgramId] = useState<string | null>(null);
  const closeAboutProgram = () => {
    if (startingProgramId) return;
    setAboutProgram(null);
    setStartError(null);
  };
  const beginProgram = async (p: SessionProgramV3) => {
    if (startingProgramId) return;
    setStartingProgramId(p.id);
    setStartError(null);
    try {
      const minutes = p.difficulty === "advanced" ? 15 : p.difficulty === "intermediate" ? 10 : 6;
      const { sessionId } = await startGenerativeSession({
        intent: `${p.title}. ${p.subtitle}`,
        timeBudgetMin: minutes,
      });
      setAboutProgram(null);
      navigate(`/app/session/${sessionId}`);
    } catch (e) {
      const msg = (e as Error)?.message || "Could not begin this program. Try again.";
      setStartError(msg);
      toast.error(msg);
    } finally {
      setStartingProgramId(null);
    }
  };

  useEffect(() => {
    if (!aboutProgram) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") closeAboutProgram();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [aboutProgram, startingProgramId]);

  // Programs in three levels: System → Subsystem → program cards.
  const [activeSystem, setActiveSystem] = useState<string>("all");
  const [activeSubsystem, setActiveSubsystem] = useState<string>("all");
  const [activeLevel, setActiveLevel] = useState<string>("all");
  const [expandedSubsections, setExpandedSubsections] = useState<Record<string, boolean>>({});
  const selectSystem = (id: string) => {
    setActiveSystem(id);
    setActiveSubsystem("all");
  };
  const levelFilteredPrograms = useMemo(
    () => ALL_PROGRAMS_V3.filter((p) => activeLevel === "all" || p.difficulty === activeLevel),
    [activeLevel],
  );
  const programTree = useMemo<ProgramSystemNode[]>(() => {
    const systemOrder = new Map(PROGRAM_SYSTEMS.map((s, i) => [s.id, i] as const));
    const bySystem = new Map<string, Map<string, { label: string; items: SessionProgramV3[] }>>();
    for (const p of levelFilteredPrograms) {
      const sys = systemOfCategory(p.category);
      const sub = subsystemOf(p);
      let subs = bySystem.get(sys);
      if (!subs) {
        subs = new Map();
        bySystem.set(sys, subs);
      }
      let node = subs.get(sub.id);
      if (!node) {
        node = { label: sub.label, items: [] };
        subs.set(sub.id, node);
      }
      node.items.push(p);
    }
    return [...bySystem.entries()]
      .map(([system, subs]) => {
        const orderItems = (list: SessionProgramV3[]) =>
          [...list].sort((a, b) => (LEVEL_ORDER[a.difficulty] ?? 9) - (LEVEL_ORDER[b.difficulty] ?? 9));
        const subsections: ProgramSubsystem[] = [...subs.entries()]
          .map(([id, node]) => ({ id, label: node.label, items: orderItems(node.items) }))
          .sort((a, b) => {
            if (system === "yoga") {
              return (YOGA_SUBSYSTEM_ORDER.get(a.id) ?? 99) - (YOGA_SUBSYSTEM_ORDER.get(b.id) ?? 99);
            }
            return b.items.length - a.items.length || a.label.localeCompare(b.label);
          });
        return {
          system,
          items: orderItems(subsections.flatMap((s) => s.items)),
          subsections,
        };
      })
      .filter((s) => s.items.length > 0)
      .sort((a, b) => (systemOrder.get(a.system) ?? 99) - (systemOrder.get(b.system) ?? 99));
  }, [levelFilteredPrograms]);
  const selectedSystemNode = activeSystem === "all"
    ? null
    : programTree.find((node) => node.system === activeSystem) ?? null;

  // Practices developed this week (V3 atoms)
  const atomCategories = useMemo(() => {
    const set = new Set<AtomCategory>();
    ALL_ATOMS.forEach((a) => set.add(a.category));
    return ["all", ...Array.from(set).sort()] as const;
  }, []);
  const [activeAtomCat, setActiveAtomCat] = useState<string>("all");
  const [focusedPracticeDimension, setFocusedPracticeDimension] = useState<string | null>(null);
  const atomsFiltered = useMemo<Atom[]>(
    () => activeAtomCat === "all"
      ? ALL_ATOMS
      : ALL_ATOMS.filter((a) => a.category === activeAtomCat),
    [activeAtomCat],
  );
  // Practices tab v2: manifests (cinematic) + atoms (micro) + masters' own
  // practices — every pool real, every tap opens the orb session.
  const [activeAtomFamily, setActiveAtomFamily] = useState<string>("all");
  const [startingPracticeKey, setStartingPracticeKey] = useState<string | null>(null);
  const guruPracticeCount = useMemo(
    () => ALL_GUIDES.reduce((n, g) => n + (g.practices?.length ?? 0), 0),
    [],
  );
  const totalPractices = SENSORIAL_MANIFESTS.length + ALL_ATOMS.length + guruPracticeCount;
  const atomSections = useMemo(() => {
    const order = new Map(ATOM_FAMILIES.map((f, i) => [f.id, i] as const));
    const byFamily = new Map<string, Atom[]>();
    for (const atom of ALL_ATOMS) {
      const fam = atomFamilyOf(atom.category);
      const list = byFamily.get(fam) ?? [];
      list.push(atom);
      byFamily.set(fam, list);
    }
    return [...byFamily.entries()]
      .filter(([fam]) => activeAtomFamily === "all" || fam === activeAtomFamily)
      .sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
  }, [activeAtomFamily]);
  const guruPracticeSections = useMemo(() => {
    const byCat = new Map<string, Array<{ guru: Guru; practice: Guru["practices"][number] }>>();
    for (const guru of ALL_GUIDES) {
      const cat = guru.category ?? "more";
      for (const practice of guru.practices ?? []) {
        const list = byCat.get(cat) ?? [];
        list.push({ guru, practice });
        byCat.set(cat, list);
      }
    }
    const order = new Map<string, number>(MASTER_CATEGORIES.map((c, i) => [c.id, i]));
    return [...byCat.entries()].sort((a, b) => (order.get(a[0]) ?? 99) - (order.get(b[0]) ?? 99));
  }, []);

  const beginAtom = async (atom: Atom) => {
    if (startingPracticeKey) return;
    setStartingPracticeKey(`atom:${atom.id}`);
    try {
      const { sessionId } = await startGenerativeSession({
        intent: atom.intent || atom.label,
        timeBudgetMin: atomMinutes(atom),
      });
      navigate(`/app/session/${sessionId}`);
    } catch (e) {
      toast.error((e as Error)?.message || "Could not begin this practice. Try again.");
    } finally {
      setStartingPracticeKey(null);
    }
  };

  const beginGuruPractice = async (guru: Guru, practice: Guru["practices"][number]) => {
    const key = `guru:${guru.id}:${practice.name}`;
    if (startingPracticeKey) return;
    setStartingPracticeKey(key);
    try {
      const parsed = parseInt(String(practice.duration ?? ""), 10);
      const minutes = Number.isFinite(parsed) && parsed > 0 ? Math.max(3, Math.min(20, parsed)) : 8;
      const { sessionId } = await startGenerativeSession({
        intent: `${guru.name} — ${practice.name}. ${practice.description ?? ""}`,
        timeBudgetMin: minutes,
      });
      navigate(`/app/session/${sessionId}`);
    } catch (e) {
      toast.error((e as Error)?.message || "Could not begin this practice. Try again.");
    } finally {
      setStartingPracticeKey(null);
    }
  };

  const visibleManifests = useMemo(
    () => focusedPracticeDimension
      ? getPracticesForDimension(focusedPracticeDimension, SENSORIAL_MANIFESTS)
      : SENSORIAL_MANIFESTS,
    [focusedPracticeDimension],
  );

  return (
      <div className="max-w-3xl mx-auto pb-12 lg:max-w-5xl">
      {/* Heading */}
      <div className="pt-4 mb-6">
        <div className="flex items-baseline justify-between gap-4 mb-1">
          <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">Inner Library</h1>
          <span className="text-[11px] text-muted-foreground/70 font-body hidden sm:block">
            {ALL_PROGRAMS_V3.length + SENSORIAL_MANIFESTS.length + ALL_ATOMS.length + MIRROR_CHECKPOINTS.length} practices
          </span>
        </div>
        <p className="text-sm text-muted-foreground font-body max-w-xl">
          Programs, practices, mirrors &amp; micro-practices — built for your journey.
        </p>
        <div className="flex flex-wrap gap-x-4 gap-y-1 mt-3">
          {[
            { label: "Universe", path: "/app/universe" },
            { label: "Consciousness Map", path: "/app/consciousness-map" },
            { label: "Dream log", path: "/app/dreams" },
            { label: "Wisdom", path: "/app/wisdom" },
          ].map((link) => (
            <button
              key={link.path}
              type="button"
              onClick={() => navigate(link.path)}
              className="text-[11px] text-muted-foreground/80 hover:text-primary transition-colors"
            >
              {link.label} →
            </button>
          ))}
        </div>
        <div className="mt-4">
          <button
            onClick={() => setSearchOpen(true)}
            className="w-full max-w-lg flex items-center gap-3 px-5 py-3 rounded-2xl bg-muted/30 hover:bg-muted/50 border border-border/40 hover:border-primary/40 text-left text-sm text-muted-foreground transition-all duration-200 group"
          >
            <Search className="w-4 h-4 shrink-0 group-hover:text-primary transition-colors" />
            <span className="truncate flex-1">Tell me what you're feeling or stuck on…</span>
            <span className="text-[10px] px-2.5 py-1 rounded-full bg-primary/15 text-primary shrink-0 font-medium">Ask</span>
          </button>
        </div>
      </div>
      <div className="sticky top-0 z-30 -mx-5 px-5 sm:-mx-6 sm:px-6 lg:-mx-8 lg:px-8 py-3 mb-6 bg-background/80 backdrop-blur-md border-b border-border/30">
        <div role="tablist" aria-label="Library shelves" className="inline-flex max-w-full overflow-x-auto gap-1 rounded-2xl border border-border/40 bg-muted/20 p-1.5 [&>button]:shrink-0 [&>button]:whitespace-nowrap scrollbar-hide">
          <button
            type="button"
            role="tab"
            aria-selected={tab === "programs"}
            onClick={() => selectTab("programs")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
              tab === "programs"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            Programs
            <span className={`text-[10px] ${tab === "programs" ? "opacity-80" : "opacity-50"}`}>{ALL_PROGRAMS_V3.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "practices"}
            onClick={() => selectTab("practices")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
              tab === "practices"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <Flame className="w-3.5 h-3.5" />
            Practices
            <span className={`text-[10px] ${tab === "practices" ? "opacity-80" : "opacity-50"}`}>{SENSORIAL_MANIFESTS.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "assessments"}
            onClick={() => selectTab("assessments")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
              tab === "assessments"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <BookOpen className="w-3.5 h-3.5" />
            Mirrors
            <span className={`text-[10px] ${tab === "assessments" ? "opacity-80" : "opacity-50"}`}>{MIRROR_CHECKPOINTS.length}</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === "micro"}
            onClick={() => selectTab("micro")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
              tab === "micro"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <Sparkles className="w-3.5 h-3.5" />
            Micro
            <span className={`text-[10px] ${tab === "micro" ? "opacity-80" : "opacity-50"}`}>{MICRO_PRACTICE_COUNT}</span>
          </button>
        </div>

      {/* Programs tab — divided into systems, filterable by system + level */}
      {tab === "programs" && (
        <div className="space-y-8">
          <AudienceSpectrumSection />
          <div className="h-px bg-border/60" />
          <div className="space-y-2">
            <div>
              <p className="text-xs font-display tracking-[0.25em] uppercase text-primary/70 mb-2">
                The Program Library
              </p>
              <h2 className="text-2xl font-display font-semibold text-foreground">
                Systems &amp; Paths
              </h2>
              <p className="text-sm text-muted-foreground font-body mt-1">
                Every system has its sections, and every section holds its programs.
              </p>
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Level 1 — filter by system">
              <button
                type="button"
                onClick={() => selectSystem("all")}
                aria-pressed={activeSystem === "all"}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                  activeSystem === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                All systems · {levelFilteredPrograms.length}
              </button>
              {PROGRAM_SYSTEMS.map((s) => {
                const node = programTree.find((n) => n.system === s.id);
                if (!node) return null;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => selectSystem(activeSystem === s.id ? "all" : s.id)}
                    aria-pressed={activeSystem === s.id}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                      activeSystem === s.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {s.label} · {node.items.length}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Filter by level">
              {[
                { id: "all", label: "All levels" },
                { id: "beginner", label: "Beginner" },
                { id: "intermediate", label: "Intermediate" },
                { id: "advanced", label: "Advanced" },
              ].map((l) => (
                <button
                  key={l.id}
                  type="button"
                  onClick={() => setActiveLevel(l.id)}
                  aria-pressed={activeLevel === l.id}
                  className={`shrink-0 px-3 py-1 rounded-full text-[11px] font-display transition-colors ${
                    activeLevel === l.id
                      ? "bg-primary/15 text-primary border border-primary/35"
                      : "border border-border/35 text-muted-foreground hover:text-foreground"
                  }`}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>

          {activeSystem === "all" ? (
            <div className="grid gap-3 sm:grid-cols-2">
              {programTree.map(({ system, items, subsections }) => {
                const meta = PROGRAM_SYSTEMS.find((s) => s.id === system);
                return (
                  <motion.button
                    key={system}
                    type="button"
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    whileHover={{ scale: 1.005 }}
                    whileTap={{ scale: 0.99 }}
                    onClick={() => selectSystem(system)}
                    aria-label={`Open ${meta?.label ?? system} — ${items.length} programs across ${subsections.length} subsystems`}
                    className="text-left"
                  >
                    <Card className="p-4 h-full hover:border-primary/40 transition-all duration-200 group hover:shadow-md hover:shadow-primary/5">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <h3 className="font-display text-base font-semibold text-foreground group-hover:text-primary transition-colors">
                            {meta?.label ?? system}
                          </h3>
                          <p className="text-xs text-muted-foreground font-body mt-1">{meta?.blurb}</p>
                        </div>
                        <Badge variant="secondary" className="shrink-0 text-[10px]">
                          {items.length} programs
                        </Badge>
                      </div>
                      <div className="flex flex-wrap gap-1.5 mt-3">
                        {subsections.slice(0, 5).map((sub) => (
                          <span
                            key={sub.id}
                            className="px-2 py-0.5 rounded-full bg-muted/60 text-[10px] text-muted-foreground"
                          >
                            {sub.label} · {sub.items.length}
                          </span>
                        ))}
                        {subsections.length > 5 && (
                          <span className="px-2 py-0.5 text-[10px] text-muted-foreground/70">
                            +{subsections.length - 5} more
                          </span>
                        )}
                      </div>
                      <div className="mt-3 flex items-center gap-1 text-xs font-display text-primary">
                        Explore {subsections.length} subsystem{subsections.length === 1 ? "" : "s"}
                        <ChevronRight className="w-3.5 h-3.5" />
                      </div>
                    </Card>
                  </motion.button>
                );
              })}
            </div>
          ) : (
            <div className="space-y-5">
              <button
                type="button"
                onClick={() => selectSystem("all")}
                className="inline-flex items-center gap-1 text-xs font-display text-muted-foreground hover:text-primary transition-colors"
              >
                <ChevronRight className="w-3.5 h-3.5 rotate-180" /> All systems
              </button>
              {selectedSystemNode && (() => {
                const meta = PROGRAM_SYSTEMS.find((s) => s.id === selectedSystemNode.system);
                const visibleSubs = activeSubsystem === "all"
                  ? selectedSystemNode.subsections
                  : selectedSystemNode.subsections.filter((s) => s.id === activeSubsystem);
                return (
                  <>
                    <header className="px-1 border-l-2 border-primary/50 pl-3">
                      <h2 className="font-display text-lg font-semibold text-foreground">{meta?.label ?? selectedSystemNode.system}</h2>
                      <p className="text-[0.72rem] text-muted-foreground font-body mt-0.5">
                        {meta?.blurb} · {selectedSystemNode.items.length} program{selectedSystemNode.items.length === 1 ? "" : "s"} · {selectedSystemNode.subsections.length} subsystem{selectedSystemNode.subsections.length === 1 ? "" : "s"}
                      </p>
                    </header>

                    <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Level 2 — filter by subsystem">
                      <button
                        type="button"
                        onClick={() => setActiveSubsystem("all")}
                        aria-pressed={activeSubsystem === "all"}
                        className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                          activeSubsystem === "all"
                            ? "bg-primary text-primary-foreground"
                            : "bg-muted text-muted-foreground hover:bg-accent"
                        }`}
                      >
                        All {meta?.label ?? selectedSystemNode.system} · {selectedSystemNode.items.length}
                      </button>
                      {selectedSystemNode.subsections.map((sub) => (
                        <button
                          key={sub.id}
                          type="button"
                          onClick={() => setActiveSubsystem(activeSubsystem === sub.id ? "all" : sub.id)}
                          aria-pressed={activeSubsystem === sub.id}
                          className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                            activeSubsystem === sub.id
                              ? "bg-primary text-primary-foreground"
                              : "bg-muted text-muted-foreground hover:bg-accent"
                          }`}
                        >
                          {sub.label} · {sub.items.length}
                        </button>
                      ))}
                    </div>

                    <div className="space-y-7">
                      {visibleSubs.map((sub) => {
                        const key = `${selectedSystemNode.system}:${sub.id}`;
                        const expanded = Boolean(expandedSubsections[key]);
                        const visible = expanded ? sub.items : sub.items.slice(0, 12);
                        return (
                          <div key={sub.id} className="space-y-2.5">
                            <div className="flex items-center justify-between px-1">
                              <h3 className="font-display text-[11px] uppercase tracking-widest text-muted-foreground">
                                {sub.label}
                              </h3>
                              <span className="text-[10px] text-muted-foreground/70">
                                {sub.items.length} program{sub.items.length === 1 ? "" : "s"}
                              </span>
                            </div>
                            <div className="grid gap-3 sm:grid-cols-2">
                              {visible.map((p, idx) => (
                                <motion.button
                                  key={p.id}
                                  initial={{ opacity: 0, y: 8 }}
                                  animate={{ opacity: 1, y: 0 }}
                                  transition={{ delay: Math.min(idx, 12) * 0.03 }}
                                  whileHover={{ scale: 1.005 }}
                                  whileTap={{ scale: 0.99 }}
                                  onClick={() => { setAboutProgram(p); setStartError(null); }}
                                  aria-label={`About ${p.title} and begin in the orb session`}
                                  className="w-full text-left disabled:opacity-60"
                                >
                                  <Card className="p-4 hover:border-primary/40 transition-all duration-200 group hover:shadow-md hover:shadow-primary/5">
                                    <div className="flex items-center justify-between gap-3">
                                      <div className="min-w-0 flex-1">
                                        <div className="font-display text-base font-semibold truncate group-hover:text-primary transition-colors">{p.title}</div>
                                        <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">{p.subtitle}</p>
                                        <div className="text-[10px] text-muted-foreground/70 mt-1.5 capitalize flex items-center gap-1.5">
                                          <span className="px-1.5 py-0.5 rounded-md bg-muted/50">{sub.label}</span>
                                          <span>·</span>
                                          <span>{p.difficulty}</span>
                                        </div>
                                      </div>
                                      <div className="flex flex-col items-end gap-1 shrink-0">
                                        <Badge variant="secondary" className="text-[10px]">
                                          {startingProgramId === p.id ? (
                                            <span className="inline-flex items-center gap-1">
                                              <Loader2 className="h-3 w-3 animate-spin" /> Beginning…
                                            </span>
                                          ) : (
                                            `${p.totalSessions} sessions`
                                          )}
                                        </Badge>
                                      </div>
                                      <ChevronRight className="w-4 h-4 text-muted-foreground/40 group-hover:text-primary transition-colors shrink-0" />
                                    </div>
                                  </Card>
                                </motion.button>
                              ))}
                            </div>
                            {sub.items.length > 12 && (
                              <button
                                type="button"
                                onClick={() => setExpandedSubsections((prev) => ({ ...prev, [key]: !prev[key] }))}
                                className="mx-auto block text-xs font-display text-primary hover:underline"
                              >
                                {expanded ? "Show fewer" : `Show all ${sub.items.length} programs`}
                              </button>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  </>
                );
              })()}
            </div>
          )}

          {programTree.length === 0 && (
            <div className="py-14 text-center px-6">
              <p className="text-sm text-muted-foreground font-body">No programs match these filters.</p>
              <button
                type="button"
                onClick={() => { selectSystem("all"); setActiveLevel("all"); }}
                className="mt-3 text-xs font-display text-primary hover:underline"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>
      )}

      {/* Micro-Programs tab — 275 lab games grouped as thematic mini-arcs */}
      {tab === "micro" && (
        <div className="space-y-4">
          <p className="text-xs text-muted-foreground text-center px-4">
            {MICRO_PRACTICE_COUNT} micro-practices, 60s–5min each. Grouped as small programs by inner faculty.
          </p>

          <div className="space-y-3">
            {MICRO_PROGRAM_GROUPS.map((group, idx) => {
              const games = microGamesFor(group.faculties);
              const isOpen = openMicroGroup === group.id;
              return (
                <motion.div
                  key={group.id}
                  initial={{ opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx, 12) * 0.03 }}
                >
                  <Card className="overflow-hidden">
                    <button
                      onClick={() => setOpenMicroGroup(isOpen ? null : group.id)}
                      className="w-full text-left p-4 hover:bg-accent/30 transition-colors"
                    >
                      <div className="flex items-center gap-3">
                        <div className="text-2xl shrink-0">{group.emoji}</div>
                        <div className="min-w-0 flex-1">
                          <div className="font-display text-base font-semibold truncate">
                            {group.title}
                          </div>
                          <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                            {group.subtitle}
                          </p>
                        </div>
                        <Badge variant="secondary" className="shrink-0 text-[10px]">
                          {games.length} practices
                        </Badge>
                        <ChevronRight
                          className={`w-4 h-4 text-muted-foreground/60 shrink-0 transition-transform ${
                            isOpen ? "rotate-90" : ""
                          }`}
                        />
                      </div>
                    </button>

                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: "auto", opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.2 }}
                          className="overflow-hidden border-t border-border/40"
                        >
                          <div className="p-2 space-y-1 max-h-96 overflow-y-auto">
                            {games.map((g) => (
                              <button
                                key={g.id}
                                onClick={() => navigate(`/app/games/${g.id}`)}
                                className="w-full text-left px-3 py-2 rounded-lg hover:bg-accent/40 transition-colors group flex items-center gap-3"
                              >
                                <div className="min-w-0 flex-1">
                                  <div className="text-sm font-medium truncate">
                                    {g.name}
                                  </div>
                                  <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                                    {g.oneLine}
                                  </p>
                                </div>
                                <Play className="w-3.5 h-3.5 text-muted-foreground/50 group-hover:text-primary transition-colors shrink-0" />
                              </button>
                            ))}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </Card>
                </motion.div>
              );
            })}
          </div>
        </div>
      )}



      {/* Practices tab — 25 fully-developed sensorial practices (TTS, STT, camera, video). */}
      {tab === "practices" && (
        <div className="space-y-4">
          {engineData?.profile && (
            <PersonalPracticeConstellation
              bands={engineData.profile.dimension_bands}
              manifests={SENSORIAL_MANIFESTS}
              focusedDimension={focusedPracticeDimension}
              onSelectDimension={(dimension) => setFocusedPracticeDimension((current) =>
                current === dimension ? null : dimension,
              )}
            />
          )}
          <p className="text-xs text-muted-foreground text-center px-4">
            {totalPractices} practices — guided cinematic sessions, micro atom practices, and the masters&apos; own. Every one opens in the orb.
          </p>
          {focusedPracticeDimension && (
            <p className="text-[11px] text-primary/80 text-center font-body">
              Guided sessions aligned with {focusedPracticeDimension}.
            </p>
          )}

          <section className="space-y-3" aria-label="Guided sessions">
            <header className="px-1 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-foreground">Guided sessions</h2>
              <span className="text-[0.7rem] text-muted-foreground font-body">{visibleManifests.length} cinematic · TTS · camera · video</span>
            </header>

          <div className="grid gap-2 lg:grid-cols-2">
            {visibleManifests.map((m, idx) => {
              const found = ALL_GUIDES.find((g) => g.id === m.guruId);
              const guru: Guru = found ?? ({
                id: m.guruId,
                name: m.guruId.replace(/-/g, " ").replace(/\b\w/g, (c) => c.toUpperCase()),
                tradition: "",
                era: "",
                avatar: m.backdropImage ?? "",
                bio: "",
                style: "",
                voiceId: m.voiceId,
              } as unknown as Guru);
              return (
                <motion.button
                  key={m.key}
                  initial={{ opacity: 0, y: 6 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: Math.min(idx, 12) * 0.02 }}
                  whileHover={{ scale: 1.005 }}
                  whileTap={{ scale: 0.99 }}
                  onClick={() => setActiveManifest({ manifest: m, guru })}
                  className="w-full text-left"
                >
                  <Card className="p-3 hover:border-primary/40 transition-colors group">
                    <div className="flex items-start gap-3">
                      {m.backdropImage && (
                        <img
                          src={m.backdropImage}
                          alt=""
                          className="w-14 h-14 rounded-lg object-cover shrink-0"
                          loading="lazy"
                        />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="font-medium truncate">{m.title}</div>
                        <p className="text-xs text-muted-foreground line-clamp-1 mt-0.5">
                          {guru.name} · {m.totalMinutes}m
                        </p>
                        <div className="flex items-center gap-1.5 mt-1.5 flex-wrap">
                          <Badge variant="outline" className="text-[9px] py-0">TTS</Badge>
                          {m.sensors?.mic && <Badge variant="outline" className="text-[9px] py-0">Mic</Badge>}
                          {m.sensors?.camera && <Badge variant="outline" className="text-[9px] py-0">Camera</Badge>}
                          {m.videoUrl && <Badge variant="outline" className="text-[9px] py-0">Video</Badge>}
                          <Badge variant="outline" className="text-[9px] py-0">{m.steps.length} steps</Badge>
                        </div>
                      </div>
                      <Play className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 mt-1" />
                    </div>
                  </Card>
                </motion.button>
              );
            })}
          </div>
          </section>

          {/* Micro atom practices — many small acts, each an orb sitting */}
          <section className="space-y-3" aria-label="Micro practices">
            <header className="px-1 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-foreground">Micro practices</h2>
              <span className="text-[0.7rem] text-muted-foreground font-body">{ALL_ATOMS.length} atoms · 1–15 min each</span>
            </header>
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Filter micro practices by family">
              <button
                type="button"
                onClick={() => setActiveAtomFamily("all")}
                aria-pressed={activeAtomFamily === "all"}
                className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-display transition-colors ${
                  activeAtomFamily === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                All families
              </button>
              {ATOM_FAMILIES.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setActiveAtomFamily(activeAtomFamily === f.id ? "all" : f.id)}
                  aria-pressed={activeAtomFamily === f.id}
                  className={`shrink-0 px-3 py-1.5 rounded-full text-[11px] font-display transition-colors ${
                    activeAtomFamily === f.id
                      ? "bg-primary text-primary-foreground"
                      : "bg-muted text-muted-foreground hover:bg-accent"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>

            {atomSections.map(([fam, items]) => {
              const meta = ATOM_FAMILIES.find((f) => f.id === fam);
              return (
                <section key={fam} className="space-y-2" aria-label={meta?.label ?? fam}>
                  <header className="px-1">
                    <h3 className="font-display text-sm font-semibold text-foreground">{meta?.label ?? fam}</h3>
                    <p className="text-[0.7rem] text-muted-foreground font-body mt-0.5">{meta?.blurb} · {items.length}</p>
                  </header>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {items.map((atom, idx) => (
                      <motion.button
                        key={atom.id}
                        initial={{ opacity: 0, y: 6 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx, 10) * 0.02 }}
                        onClick={() => void beginAtom(atom)}
                        disabled={startingPracticeKey !== null}
                        aria-label={`Begin ${atom.label}`}
                        className="w-full text-left disabled:opacity-60"
                      >
                        <Card className="p-3.5 hover:border-primary/40 transition-colors group">
                          <div className="flex items-start gap-3">
                            <div className="min-w-0 flex-1">
                              <div className="text-sm font-display font-medium truncate">{atom.label}</div>
                              <p className="text-[11px] text-muted-foreground line-clamp-2 mt-0.5">{atom.intent}</p>
                              <div className="text-[10px] text-muted-foreground mt-1 capitalize">
                                {atom.category} · ~{atomMinutes(atom)}m · {atom.modality}
                              </div>
                            </div>
                            {startingPracticeKey === `atom:${atom.id}` ? (
                              <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0 mt-1" />
                            ) : (
                              <Play className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 mt-1" />
                            )}
                          </div>
                        </Card>
                      </motion.button>
                    ))}
                  </div>
                </section>
              );
            })}
          </section>

          {/* Masters' own practices */}
          <section className="space-y-3" aria-label="Practices from the masters">
            <header className="px-1 flex items-baseline justify-between gap-3">
              <h2 className="font-display text-base font-semibold text-foreground">From the masters</h2>
              <span className="text-[0.7rem] text-muted-foreground font-body">{guruPracticeCount} practices · {ALL_GUIDES.length} guides</span>
            </header>
            {guruPracticeSections.map(([cat, items]) => {
              const meta = MASTER_CATEGORIES.find((c) => c.id === cat);
              return (
                <section key={cat} className="space-y-2" aria-label={meta?.label ?? cat}>
                  <h3 className="px-1 text-sm font-display font-semibold text-foreground">
                    {meta?.icon ? <span aria-hidden className="mr-1.5">{meta.icon}</span> : null}
                    {meta?.label ?? cat}
                    <span className="text-muted-foreground font-body font-normal text-[0.7rem]"> · {items.length}</span>
                  </h3>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {items.map(({ guru, practice }, idx) => {
                      const key = `guru:${guru.id}:${practice.name}`;
                      return (
                        <motion.button
                          key={key}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          transition={{ delay: Math.min(idx, 10) * 0.02 }}
                          onClick={() => void beginGuruPractice(guru, practice)}
                          disabled={startingPracticeKey !== null}
                          aria-label={`Begin ${practice.name} with ${guru.name}`}
                          className="w-full text-left disabled:opacity-60"
                        >
                          <Card className="p-3.5 hover:border-primary/40 transition-colors group">
                            <div className="flex items-start gap-3">
                              <div className="min-w-0 flex-1">
                                <div className="text-sm font-display font-medium truncate">{practice.name}</div>
                                <p className="text-[11px] text-muted-foreground line-clamp-1 mt-0.5">
                                  {guru.name} · {practice.duration}
                                </p>
                                <div className="text-[10px] text-muted-foreground mt-1 capitalize">
                                  {practice.difficulty}
                                </div>
                              </div>
                              {startingPracticeKey === key ? (
                                <Loader2 className="h-4 w-4 animate-spin text-primary shrink-0 mt-1" />
                              ) : (
                                <Play className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 mt-1" />
                              )}
                            </div>
                          </Card>
                        </motion.button>
                      );
                    })}
                  </div>
                </section>
              );
            })}
          </section>
        </div>
      )}

      {/* Fullscreen sensorial practice player */}
      {activeManifest && (
        <div className="fixed inset-0 z-[60] bg-background">
          <SensorialPracticeSession
            manifest={activeManifest.manifest}
            guru={activeManifest.guru}
            onBack={() => setActiveManifest(null)}
          />
        </div>
      )}


      {/* Assessments tab */}
      {tab === "assessments" && (
        <>
          <MirrorCompletionMap completedSlugs={new Set(Object.keys(completions))} />
          {/* Map your loops — standalone Mirror entry */}
          <motion.button
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            whileHover={{ scale: 1.01 }}
            whileTap={{ scale: 0.99 }}
            onClick={() => setShowLoopMap(true)}
            className="w-full text-left mb-6"
          >
            <Card className="p-4 sm:p-5 border-primary/30 hover:border-primary/60 transition-colors group bg-primary/5">
              <div className="flex items-start gap-4">
                <div className="text-3xl shrink-0">🧭</div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 flex-wrap mb-1">
                    <h3 className="font-display text-base font-semibold">Map your loops</h3>
                    <Badge variant="secondary" className="text-[10px] py-0">Mirror</Badge>
                  </div>
                  <p className="text-sm text-muted-foreground mb-2">
                    Tell the engine which loops run you — intensity, triggers, connections.
                  </p>
                  <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                    <span className="flex items-center gap-1"><Compass className="w-3 h-3" /> 3–5 min</span>
                    <span>· loop intensity & triggers</span>
                  </div>
                </div>
                <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 mt-1" />
              </div>
            </Card>
          </motion.button>

          {(() => {
            const defBySlug: Record<string, AssessmentDef> = {};
            for (const d of assessments) defBySlug[d.slug] = d;
            // Group all 100 checkpoints by module, skip #1 (already shown above as Map your loops)
            const grouped = new Map<string, typeof MIRROR_CHECKPOINTS>();
            for (const m of MIRROR_CHECKPOINTS) {
              if (m.number === 1) continue;
              const arr = grouped.get(m.module) ?? [];
              arr.push(m);
              grouped.set(m.module, arr);
            }
            if (loading) {
              return (
                <div className="space-y-3" aria-busy="true" aria-label="Loading mirrors">
                  {Array.from({ length: 6 }).map((_, i) => (
                    <Skeleton key={i} className="h-24 w-full rounded-2xl" />
                  ))}
                </div>
              );
            }
            return Array.from(grouped.entries()).map(([module, items]) => (
              <section key={module} className="mb-8">
                <h2 className="font-display text-xs uppercase tracking-widest text-muted-foreground mb-3 px-1">
                  {module}
                </h2>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((m, idx) => {
                    const def = defBySlug[m.assessmentSlug];
                    const completion = completions[m.assessmentSlug];
                    const locked = m.kind === "coming-soon";
                    return (
                      <motion.button
                        key={m.number}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: Math.min(idx, 10) * 0.02 }}
                        whileHover={locked ? undefined : { scale: 1.01 }}
                        whileTap={locked ? undefined : { scale: 0.99 }}
                        onClick={() => {
                          if (locked) return;
                          if (completion) {
                            if (completion.source === "assessment" && completion.id) {
                              navigate(`/app/library/result/${completion.id}`);
                            } else {
                              setMirrorReadingView({
                                title: def?.title ?? m.title,
                                slug: m.assessmentSlug,
                                completion,
                              });
                            }
                            return;
                          }
                          navigate(`/app/library/${m.assessmentSlug}?n=${m.number}`);
                        }}
                        disabled={locked}
                        className={`w-full text-left ${locked ? "opacity-60 cursor-not-allowed" : ""}`}
                      >
                        <Card className="p-4 sm:p-5 hover:border-primary/40 transition-colors group">
                          <div className="flex items-start gap-4">
                            <div className="text-3xl shrink-0">{def?.cover_emoji ?? "🪞"}</div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-2 flex-wrap mb-1">
                                <span className="text-[10px] text-muted-foreground">#{m.number}</span>
                                <h3 className="font-display text-base font-semibold">{def?.title ?? m.title}</h3>
                                {locked && (
                                  <Badge variant="outline" className="text-[10px] py-0">
                                    Coming soon
                                  </Badge>
                                )}
                                {completion && (
                                  <Badge className="text-[10px] py-0 gap-1 bg-primary/15 text-primary hover:bg-primary/20">
                                    <CheckCircle2 className="w-2.5 h-2.5" />
                                    {completion.primary_result_label ?? "Taken"}
                                  </Badge>
                                )}
                              </div>
                              <p className="text-sm text-muted-foreground mb-2 line-clamp-2">
                                {def?.subtitle ?? m.hook}
                              </p>
                              <div className="flex items-center gap-3 text-[11px] text-muted-foreground">
                                {def ? (
                                  <>
                                    <span className="flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {def.estimated_minutes} min
                                    </span>
                                    <span>{def.question_count} questions</span>
                                  </>
                                ) : (
                                  <span>Unlocks after session {m.afterSessionNumber}</span>
                                )}
                              </div>
                            </div>
                            <ChevronRight className="w-4 h-4 text-muted-foreground/60 group-hover:text-primary transition-colors shrink-0 mt-1" />
                          </div>
                        </Card>
                      </motion.button>
                    );
                  })}
                </div>
              </section>
            ));
          })()}
        </>
      )}

      {/* Master profile drawer */}
      <AnimatePresence>
        {selectedMaster && (
          <MasterProfile
            guru={selectedMaster}
            onBack={() => setSelectedMaster(null)}
            onTalk={(g) => {
              setSelectedMaster(null);
              handleTalk(g);
            }}
          />
        )}
      </AnimatePresence>

      {aboutProgram && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          onClick={closeAboutProgram}
        >
          <Card
            className="max-w-2xl w-full max-h-[88vh] overflow-hidden flex flex-col p-0"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3 px-6 pt-5 pb-4 border-b border-border/60">
              <div className="min-w-0">
                <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
                  About this program
                </p>
                <h3 className="font-display text-2xl font-semibold leading-tight">{aboutProgram.title}</h3>
                <p className="text-sm text-muted-foreground mt-1">{aboutProgram.subtitle}</p>
              </div>
              <button
                type="button"
                onClick={closeAboutProgram}
                disabled={startingProgramId !== null}
                className="shrink-0 inline-flex h-8 w-8 items-center justify-center rounded-full text-muted-foreground hover:text-foreground hover:bg-muted/50 disabled:opacity-40 transition-colors"
                aria-label="Close program details"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="px-6 py-4 overflow-y-auto space-y-5 flex-1">
              <div className="flex flex-wrap items-center gap-2">
                <Badge variant="outline" className="text-[10px] capitalize">{categoryLabel(aboutProgram.category)}</Badge>
                <Badge variant="secondary" className="text-[10px] capitalize">{aboutProgram.difficulty}</Badge>
                <Badge variant="secondary" className="text-[10px]">{aboutProgram.totalSessions} sessions</Badge>
                {aboutProgram.tags.slice(0, 4).map((tag) => (
                  <Badge key={tag} variant="outline" className="text-[10px]">{tag}</Badge>
                ))}
              </div>

              <p className="text-sm leading-relaxed text-foreground/90 font-body">
                {aboutProgram.description}
              </p>

              {aboutProgram.phases.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-display text-[11px] uppercase tracking-widest text-muted-foreground">
                    Program arc
                  </h4>
                  <div className="grid gap-2 sm:grid-cols-2">
                    {aboutProgram.phases.map((phase) => (
                      <div
                        key={phase.phase}
                        className="rounded-xl border border-border/60 bg-muted/20 px-3 py-2"
                      >
                        <p className="text-xs font-display font-semibold capitalize text-foreground">
                          {phase.phase}
                        </p>
                        <p className="text-[11px] text-muted-foreground font-body mt-0.5">
                          {phase.sessions} session{phase.sessions === 1 ? "" : "s"} · {phase.focus}
                        </p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2">
                <h4 className="font-display text-[11px] uppercase tracking-widest text-muted-foreground">
                  What happens when you begin
                </h4>
                <ul className="space-y-1.5 text-xs text-muted-foreground font-body">
                  <li>• The orb composes a sitting from this program's intent and your current state.</li>
                  <li>• You get guided steps — breath, practice, reflection — one screen at a time.</li>
                  <li>• You can pause, save &amp; exit, or cancel anytime. Nothing is locked.</li>
                </ul>
              </div>

              {aboutProgram.sessions.length > 0 && (
                <div className="space-y-2">
                  <h4 className="font-display text-[11px] uppercase tracking-widest text-muted-foreground">
                    Session map
                  </h4>
                  <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
                    {aboutProgram.sessions.slice(0, 10).map((s) => (
                      <div
                        key={s.index}
                        className="flex items-start justify-between gap-3 rounded-xl border border-border/50 px-3 py-2"
                      >
                        <div className="min-w-0">
                          <p className="text-[10px] uppercase tracking-wider text-muted-foreground">
                            Session {s.index} · {s.phase}
                          </p>
                          <p className="text-xs text-foreground/90 font-body leading-snug line-clamp-2">
                            {s.intent}
                          </p>
                        </div>
                        <span className="text-[10px] text-muted-foreground shrink-0">
                          ~{s.targetMinutes} min
                        </span>
                      </div>
                    ))}
                    {aboutProgram.sessions.length > 10 && (
                      <p className="text-[11px] text-muted-foreground px-1">
                        + {aboutProgram.sessions.length - 10} more sessions in this program
                      </p>
                    )}
                  </div>
                </div>
              )}

              {startError && (
                <p className="rounded-xl border border-destructive/40 bg-destructive/10 px-3 py-2 text-xs text-destructive">
                  {startError}
                </p>
              )}
            </div>

            <div className="px-6 py-4 border-t border-border/60 bg-background/60 flex flex-col-reverse sm:flex-row sm:items-center sm:justify-between gap-3">
              <p className="text-[11px] text-muted-foreground font-body">
                Nothing starts until you tap Begin. Cancel returns you to the Library.
              </p>
              <div className="flex gap-2 shrink-0">
                <button
                  type="button"
                  onClick={closeAboutProgram}
                  disabled={startingProgramId !== null}
                  className="rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted/40 disabled:opacity-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={() => void beginProgram(aboutProgram)}
                  disabled={startingProgramId !== null}
                  className="rounded-xl bg-primary text-primary-foreground px-5 py-2 text-sm font-display font-semibold hover:bg-primary/90 disabled:opacity-60 transition-colors inline-flex items-center gap-2"
                >
                  {startingProgramId === aboutProgram.id ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" /> Opening the orb…
                    </>
                  ) : (
                    <>
                      <Play className="h-4 w-4" /> Begin in the orb
                    </>
                  )}
                </button>
              </div>
            </div>
          </Card>
        </div>
      )}

      {mirrorReadingView && (
        <div
          className="fixed inset-0 z-[70] flex items-center justify-center bg-background/80 backdrop-blur-sm p-4"
          onClick={() => setMirrorReadingView(null)}
        >
          <Card className="max-w-lg w-full p-6" onClick={(e) => e.stopPropagation()}>
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <p className="text-[11px] uppercase tracking-widest text-muted-foreground mb-1">
                  Your mirror result
                </p>
                <h3 className="font-display text-xl font-semibold">{mirrorReadingView.title}</h3>
              </div>
              <button
                onClick={() => setMirrorReadingView(null)}
                className="text-xs text-muted-foreground hover:text-foreground"
              >
                Close
              </button>
            </div>
            <div className="flex flex-wrap items-center gap-2 mb-4">
              {mirrorReadingView.completion.score != null && (
                <Badge className="text-[10px] py-0 bg-primary/15 text-primary hover:bg-primary/20">
                  {mirrorReadingView.completion.score}%
                </Badge>
              )}
              {mirrorReadingView.completion.band && (
                <Badge variant="outline" className="text-[10px] py-0">
                  {mirrorReadingView.completion.band}
                </Badge>
              )}
              <span className="text-[11px] text-muted-foreground">
                {new Date(mirrorReadingView.completion.taken_at).toLocaleDateString()}
              </span>
            </div>
            {mirrorReadingView.completion.evidence && (
              <p className="text-sm leading-relaxed text-foreground/90 mb-3">
                {mirrorReadingView.completion.evidence}
              </p>
            )}
            {mirrorReadingView.completion.readingNote && (
              <p className="text-sm leading-relaxed text-muted-foreground mb-5 whitespace-pre-line">
                {mirrorReadingView.completion.readingNote}
              </p>
            )}
            <div className="flex gap-2">
              <button
                onClick={() => {
                  const slug = mirrorReadingView.slug;
                  setMirrorReadingView(null);
                  navigate(`/app/library/${slug}`);
                }}
                className="flex-1 rounded-xl border border-border px-4 py-2 text-sm hover:bg-muted/40 transition-colors"
              >
                Read it again
              </button>
              <button
                onClick={() => setMirrorReadingView(null)}
                className="flex-1 rounded-xl bg-primary text-primary-foreground px-4 py-2 text-sm hover:bg-primary/90 transition-colors"
              >
                Done
              </button>
            </div>
          </Card>
        </div>
      )}

      {showLoopMap && (
        <LoopMappingQuestionnaire
          onClose={() => setShowLoopMap(false)}
          onComplete={() => setShowLoopMap(false)}
        />
      )}

      {searchOpen && <LibrarySearchModal onClose={() => setSearchOpen(false)} />}

    </div>
    </div>
  );
}
