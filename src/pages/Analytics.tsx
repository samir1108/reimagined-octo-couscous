import { useCallback, useEffect, useMemo, useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { useNavigate, useSearchParams } from "react-router-dom";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, RefreshCw, Sparkles as SparklesLucide, X } from "lucide-react";
import { useMirrorIntelligence } from "@/hooks/useMirrorIntelligence";
import TwinLine from "@/components/home/TwinLine";
import AppPreloader from "@/components/AppPreloader";
import BandGuidebookModal from "@/components/analytics/BandGuidebookModal";
import WeeklyMirrorModal from "@/components/analytics/WeeklyMirrorModal";
import MirrorDashboard from "@/components/analytics/v2/MirrorDashboard";
import { DEEP_DIVES } from "@/components/analytics/v2/meta";
import { LegacyLayer } from "@/components/analytics/v2/LegacyLayer";

const EASE = [0.16, 1, 0.3, 1] as const;

const LEGACY_TABS = new Set(DEEP_DIVES.map((d) => d.id));

/** Old "home"/"overview" tab ids now land on the dashboard. */
function normalizeTab(raw: string | null): string | null {
  if (!raw) return null;
  if (raw === "home" || raw === "overview") return null;
  return LEGACY_TABS.has(raw) ? raw : null;
}

export default function Analytics() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, model, confirmations, setConfirmation } = useMirrorIntelligence();
  const queryClient = useQueryClient();
  const navigate = useNavigate();

  const [guidebookBand, setGuidebookBand] = useState<number | null>(null);
  const [mirrorOpen, setMirrorOpen] = useState(false);
  const [showWelcome, setShowWelcome] = useState<boolean>(searchParams.get("welcome") === "1");
  const fromJourney = searchParams.get("journey") === "1";

  const activeTab = normalizeTab(searchParams.get("tab"));
  const activeMeta = useMemo(
    () => (activeTab ? DEEP_DIVES.find((d) => d.id === activeTab) : null),
    [activeTab],
  );

  const openDeepDive = useCallback(
    (tab: string) => {
      const next = new URLSearchParams(searchParams);
      next.set("tab", tab);
      setSearchParams(next, { replace: false });
      window.scrollTo({ top: 0, behavior: "smooth" });
    },
    [searchParams, setSearchParams],
  );

  const backToMirror = useCallback(() => {
    const next = new URLSearchParams(searchParams);
    next.delete("tab");
    setSearchParams(next, { replace: false });
  }, [searchParams, setSearchParams]);

  const openRoute = useCallback((route: string) => navigate(route), [navigate]);

  useEffect(() => {
    if (searchParams.get("welcome") === "1") setShowWelcome(true);
  }, [searchParams]);

  const dismissWelcome = () => {
    setShowWelcome(false);
    const next = new URLSearchParams(searchParams);
    next.delete("welcome");
    setSearchParams(next, { replace: true });
  };

  const refresh = () => {
    void queryClient.invalidateQueries();
  };

  if (data.isLoading || !model) {
    return (
      <AppPreloader
        screen="analytics"
        label="Opening The Mirror…"
        className="min-h-[65dvh]"
      />
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 md:px-6 space-y-5 pb-8">
      {/* Post-onboarding reveal — compact chip */}
      {showWelcome && (
        <motion.div
          initial={{ opacity: 0, y: -6 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex justify-center"
        >
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full border border-primary/30 bg-primary/10 backdrop-blur-sm text-xs">
            <SparklesLucide className="w-3.5 h-3.5 text-primary" />
            <span className="text-foreground/90 font-medium">
              {fromJourney
                ? "Your deep journey is complete — your engine has been updated."
                : "Your foundation reading is live — this is your Mirror."}
            </span>
            <button
              onClick={dismissWelcome}
              aria-label="Dismiss"
              className="ml-1 p-0.5 rounded-full text-muted-foreground hover:text-foreground"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        </motion.div>
      )}

      {/* Header */}
      <header className="flex items-end justify-between gap-4">
        <div className="min-w-0">
          <p className="eyebrow text-primary/80">
            {activeMeta ? "The Mirror" : "Analytics"}
          </p>
          <h1 className="mt-1.5 font-editorial text-3xl md:text-[42px] leading-[1.05] tracking-tight text-foreground">
            {activeMeta ? activeMeta.label : "Your inner world, understood over time"}
          </h1>
          <p className="mt-1.5 text-[13px] text-muted-foreground font-body max-w-xl">
            {activeMeta
              ? activeMeta.blurb
              : model.headline}
          </p>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          {activeMeta && (
            <button
              type="button"
              onClick={backToMirror}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-background/60 px-3 py-2 text-xs font-display text-foreground/80 hover:border-primary/35 hover:text-primary transition"
            >
              <ArrowLeft className="w-3.5 h-3.5" /> Mirror
            </button>
          )}
          <button
            type="button"
            onClick={refresh}
            aria-label="Refresh analytics"
            title="Refresh"
            className="rounded-full border border-border/40 bg-background/60 p-2 text-muted-foreground hover:text-primary hover:border-primary/35 transition"
          >
            <RefreshCw className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* The Twin's own reading, when it has earned one */}
      {!activeMeta && <TwinLine />}

      {/* Content */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab ?? "dashboard"}
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -10 }}
          transition={{ duration: 0.22, ease: EASE }}
        >
          {activeTab ? (
            <LegacyLayer tab={activeTab} data={data} />
          ) : (
            <MirrorDashboard
              model={model}
              confirmations={confirmations}
              onConfirm={setConfirmation}
              onOpenTab={openDeepDive}
              onOpenRoute={openRoute}
              onOpenBand={setGuidebookBand}
              onOpenWeeklyMirror={() => setMirrorOpen(true)}
            />
          )}
        </motion.div>
      </AnimatePresence>

      <BandGuidebookModal
        open={guidebookBand !== null}
        band={guidebookBand ?? 0}
        onClose={() => setGuidebookBand(null)}
        onSelectBand={(b) => setGuidebookBand(b)}
      />

      <WeeklyMirrorModal
        open={mirrorOpen}
        onClose={() => setMirrorOpen(false)}
        loops={data.loops}
        sessions={data.sessions}
        journals={data.journals}
        reflections={data.reflections}
        profile={data.profile}
        plan={data.plan}
      />
    </div>
  );
}
