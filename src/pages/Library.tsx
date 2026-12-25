import { useEffect, useMemo, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/lib/supabase";
import { motion, AnimatePresence } from "framer-motion";
import { Sparkles, Clock, ChevronRight, CheckCircle2, BookOpen, Compass, Gamepad2, Play, Layers, Flame, Search, Loader2 } from "lucide-react";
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
import GamesTab from "@/components/library/GamesTab";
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
}

type TabKey = "programs" | "micro" | "practices" | "assessments" | "games";

/**
 * Programs divided into SYSTEMS: raw catalog categories grouped into named
 * paths a reader can reason about ("I want body work", "I want wisdom").
 * Order on screen follows this list; unmapped categories land in "more".
 */
const PROGRAM_SYSTEMS: { id: string; label: string; blurb: string; categories: string[] }[] = [
  { id: "classic-yoga", label: "Classic Yoga", blurb: "Asana, ayurveda, bandha, elemental practice — the traditional toolbox.", categories: ["ancient-yoga"] },
  { id: "wisdom", label: "Wisdom & Text", blurb: "Sutras, Gita, darshana — study as practice.", categories: ["wisdom"] },
  { id: "heart", label: "Heart & Emotion", blurb: "Devotion, grief, anger, love — metabolise feeling.", categories: ["heart", "emotional"] },
  { id: "body", label: "Body & Energy", blurb: "Breath, kriya, sensation — settle the vessel.", categories: ["embodiment", "body"] },
  { id: "mind", label: "Mind & Awareness", blurb: "Attention, witness, inquiry — train the instrument.", categories: ["mind", "meditation", "awareness"] },
  { id: "shadow", label: "Shadow & Depth", blurb: "Parts, loops, mortality — meet what you avoid.", categories: ["shadow", "depth"] },
  { id: "rest", label: "Rest & Life", blurb: "Sleep, recovery, daily rhythm.", categories: ["rest", "lifestyle"] },
  { id: "ethics", label: "Ethics & Change", blurb: "Speech, vows, transformation.", categories: ["ethics", "transformation"] },
  { id: "more", label: "More paths", blurb: "Newer programs, still finding their system.", categories: [] },
];

const LEVEL_ORDER: Record<string, number> = { beginner: 0, intermediate: 1, advanced: 2 };

function systemOfCategory(category: string): string {
  return PROGRAM_SYSTEMS.find((s) => s.categories.includes(category))?.id ?? "more";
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
    if (t === "games") return "games";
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
        const { data: results } = await supabase
          .from("user_assessment_results")
          .select("assessment_slug, taken_at, primary_result_label")
          .eq("user_id", user.id)
          .order("taken_at", { ascending: false });
        comps = results ?? [];
      }

      const compMap: Record<string, CompletionRow> = {};
      for (const c of comps) if (!compMap[c.assessment_slug]) compMap[c.assessment_slug] = c;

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

  // Every program runs through the orb session system: one tap composes a
  // sitting from the program's intent and opens it in the GuidedFlowShell.
  const [startingProgramId, setStartingProgramId] = useState<string | null>(null);
  const beginProgram = async (p: SessionProgramV3) => {
    if (startingProgramId) return;
    setStartingProgramId(p.id);
    try {
      const minutes = p.difficulty === "advanced" ? 15 : p.difficulty === "intermediate" ? 10 : 6;
      const { sessionId } = await startGenerativeSession({
        intent: `${p.title}. ${p.subtitle}`,
        timeBudgetMin: minutes,
      });
      navigate(`/app/session/${sessionId}`);
    } catch (e) {
      toast.error((e as Error)?.message || "Could not begin this program. Try again.");
    } finally {
      setStartingProgramId(null);
    }
  };

  // Programs by system (category groups), level-filtered, difficulty-ordered.
  const [activeSystem, setActiveSystem] = useState<string>("all");
  const [activeLevel, setActiveLevel] = useState<string>("all");
  const programSystemCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const p of ALL_PROGRAMS_V3) {
      const sys = systemOfCategory(p.category);
      counts.set(sys, (counts.get(sys) ?? 0) + 1);
    }
    return counts;
  }, []);
  const programSections = useMemo(() => {
    const order = new Map(PROGRAM_SYSTEMS.map((s, i) => [s.id, i] as const));
    const bySystem = new Map<string, typeof ALL_PROGRAMS_V3>();
    for (const p of ALL_PROGRAMS_V3) {
      const sys = systemOfCategory(p.category);
      const list = bySystem.get(sys) ?? [];
      list.push(p);
      bySystem.set(sys, list);
    }
    return [...bySystem.entries()]
      .filter(([sys]) => activeSystem === "all" || sys === activeSystem)
      .map(([sys, items]) => ({
        system: sys,
        items: items
          .filter((p) => activeLevel === "all" || p.difficulty === activeLevel)
          .sort((a, b) => (LEVEL_ORDER[a.difficulty] ?? 9) - (LEVEL_ORDER[b.difficulty] ?? 9)),
      }))
      .filter((s) => s.items.length > 0)
      .sort((a, b) => (order.get(a.system) ?? 99) - (order.get(b.system) ?? 99));
  }, [activeSystem, activeLevel]);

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
          Programs, practices, mirrors, micro-practices &amp; games — built for your journey.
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
          <button
            type="button"
            role="tab"
            aria-selected={tab === "games"}
            onClick={() => selectTab("games")}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-medium transition-all duration-200 ${
              tab === "games"
                ? "bg-primary text-primary-foreground shadow-sm"
                : "text-muted-foreground hover:text-foreground hover:bg-muted/40"
            }`}
          >
            <Gamepad2 className="w-3.5 h-3.5" />
            Games
            <span className={`text-[10px] ${tab === "games" ? "opacity-80" : "opacity-50"}`}>{FLAGSHIP_GAMES.length}</span>
          </button>
        </div>

      {/* Programs tab — divided into systems, filterable by system + level */}
      {tab === "programs" && (
        <div className="space-y-8">
          <div className="space-y-2">
            <div className="flex gap-2 overflow-x-auto pb-1 -mx-1 px-1" role="group" aria-label="Filter by system">
              <button
                type="button"
                onClick={() => setActiveSystem("all")}
                aria-pressed={activeSystem === "all"}
                className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                  activeSystem === "all"
                    ? "bg-primary text-primary-foreground"
                    : "bg-muted text-muted-foreground hover:bg-accent"
                }`}
              >
                All systems · {ALL_PROGRAMS_V3.length}
              </button>
              {PROGRAM_SYSTEMS.map((s) => {
                const count = programSystemCounts.get(s.id) ?? 0;
                if (count === 0) return null;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setActiveSystem(activeSystem === s.id ? "all" : s.id)}
                    aria-pressed={activeSystem === s.id}
                    className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-display transition-colors ${
                      activeSystem === s.id
                        ? "bg-primary text-primary-foreground"
                        : "bg-muted text-muted-foreground hover:bg-accent"
                    }`}
                  >
                    {s.label} · {count}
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

          {programSections.map(({ system, items }) => {
            const meta = PROGRAM_SYSTEMS.find((s) => s.id === system);
            return (
              <section key={system} className="space-y-3" aria-label={meta?.label ?? system}>
                <header className="px-1">
                  <h2 className="font-display text-base font-semibold text-foreground">{meta?.label ?? system}</h2>
                  <p className="text-[0.72rem] text-muted-foreground font-body mt-0.5">
                    {meta?.blurb} · {items.length} program{items.length === 1 ? "" : "s"}
                  </p>
                </header>
                <div className="grid gap-3 sm:grid-cols-2">
                  {items.map((p, idx) => (
                    <motion.button
                      key={p.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: Math.min(idx, 12) * 0.03 }}
                      whileHover={{ scale: 1.005 }}
                      whileTap={{ scale: 0.99 }}
                      onClick={() => void beginProgram(p)}
                      disabled={startingProgramId !== null}
                      aria-label={`Begin ${p.title} in the orb session`}
                      className="w-full text-left disabled:opacity-60"
                    >
                      <Card className="p-4 hover:border-primary/40 transition-all duration-200 group hover:shadow-md hover:shadow-primary/5">
                        <div className="flex items-center justify-between gap-3">
                          <div className="min-w-0 flex-1">
                            <div className="font-display text-base font-semibold truncate group-hover:text-primary transition-colors">{p.title}</div>
                            <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5 leading-relaxed">{p.subtitle}</p>
                            <div className="text-[10px] text-muted-foreground/70 mt-1.5 capitalize flex items-center gap-1.5">
                              <span className="px-1.5 py-0.5 rounded-md bg-muted/50">{p.category}</span>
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
              </section>
            );
          })}

          {programSections.length === 0 && (
            <div className="py-14 text-center px-6">
              <p className="text-sm text-muted-foreground font-body">No programs match these filters.</p>
              <button
                type="button"
                onClick={() => { setActiveSystem("all"); setActiveLevel("all"); }}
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
                          navigate(`/app/library/${m.assessmentSlug}`);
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

      {/* Games tab */}
      {tab === "games" && <GamesTab profile={engineData?.profile} />}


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
