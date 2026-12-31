import { lazy, Suspense } from "react";
import AppPreloader from "@/components/AppPreloader";
import type { useAnalyticsData } from "@/hooks/useAnalyticsData";

type AnalyticsData = ReturnType<typeof useAnalyticsData>;

const DimensionsLayer = lazy(() =>
  import("@/components/analytics/DimensionsLayer").then((m) => ({ default: m.DimensionsLayer })),
);
const LoopsLayer = lazy(() =>
  import("@/components/analytics/LoopsLayer").then((m) => ({ default: m.LoopsLayer })),
);
const PatternsLayer = lazy(() =>
  import("@/components/analytics/PatternsLayer").then((m) => ({ default: m.PatternsLayer })),
);
const ReportsLayer = lazy(() =>
  import("@/components/analytics/ReportsLayer").then((m) => ({ default: m.ReportsLayer })),
);
const PsycheLayer = lazy(() =>
  import("@/components/analytics/PsycheLayer").then((m) => ({ default: m.PsycheLayer })),
);
const ArchetypesLayer = lazy(() =>
  import("@/components/analytics/ArchetypesLayer").then((m) => ({ default: m.ArchetypesLayer })),
);
const EmotionalBodyLayer = lazy(() =>
  import("@/components/analytics/EmotionalBodyLayer").then((m) => ({ default: m.EmotionalBodyLayer })),
);
const SomaticLayer = lazy(() =>
  import("@/components/analytics/SomaticLayer").then((m) => ({ default: m.SomaticLayer })),
);
const WitnessLayer = lazy(() =>
  import("@/components/analytics/WitnessLayer").then((m) => ({ default: m.WitnessLayer })),
);
const ChakrasLayer = lazy(() =>
  import("@/components/analytics/ChakrasLayer").then((m) => ({ default: m.ChakrasLayer })),
);
const LatentLayer = lazy(() =>
  import("@/components/analytics/LatentLayer").then((m) => ({ default: m.LatentLayer })),
);
const InsightsLayer = lazy(() =>
  import("@/components/analytics/InsightsLayer").then((m) => ({ default: m.InsightsLayer })),
);
const PracticeUniverseLayer = lazy(() =>
  import("@/components/analytics/v2/PracticeUniverseLayer").then((m) => ({
    default: m.PracticeUniverseLayer,
  })),
);
const SpiritualDNAPanel = lazy(() =>
  import("@/components/analytics/SpiritualDNAPanel").then((m) => ({ default: m.SpiritualDNAPanel })),
);
const LifeDomainPanel = lazy(() =>
  import("@/components/analytics/LifeDomainPanel").then((m) => ({ default: m.LifeDomainPanel })),
);
const LoopAttributionPanel = lazy(() =>
  import("@/components/analytics/LoopAttributionPanel").then((m) => ({ default: m.LoopAttributionPanel })),
);
const ConsciousnessLoom = lazy(() => import("@/components/analytics/ConsciousnessLoom"));
const ConsciousnessCosmos3D = lazy(() => import("@/components/analytics/ConsciousnessCosmos3D"));
const LoopConstellation = lazy(() => import("@/components/analytics/LoopConstellation"));
const MirrorRingsLayer = lazy(() => import("@/components/analytics/MirrorRingsLayer"));
const Dimension100Radial = lazy(() => import("@/components/analytics/Dimension100Radial"));
const CuriosityHistoryDrawer = lazy(() => import("@/components/CuriosityHistoryDrawer"));
const PredictiveInsightsLayer = lazy(() => import("@/components/analytics/PredictiveInsightsLayer"));
const CouncilOfYogis = lazy(() => import("@/components/analytics/CouncilOfYogis"));
const FractalIntegrationLayer = lazy(() => import("@/components/analytics/FractalIntegrationLayer"));
const DimensionHumanMap = lazy(() => import("@/components/DimensionHumanMap"));
const GeoSpiritualAnchors = lazy(() => import("@/components/GeoSpiritualAnchors"));
const MemoryDashboard = lazy(() => import("@/components/MemoryDashboard"));
const EmbeddedLandingSections = lazy(() => import("@/components/landing/EmbeddedLandingSections"));

interface Props {
  tab: string;
  data: AnalyticsData;
}

/**
 * Deep, legacy views are still addressable by `?tab=<id>` and through the
 * "Go deeper" grid. They load on demand so the default Mirror stays light.
 */
export function LegacyLayer({ tab, data }: Props) {
  const body = (() => {
    switch (tab) {
      case "dimensions":
        return <DimensionsLayer profile={data.profile} plan={data.plan} />;
      case "practices":
        return <PracticeUniverseLayer />;
      case "dna":
        return <SpiritualDNAPanel />;
      case "domains":
        return <LifeDomainPanel />;
      case "loops":
        return <LoopsLayer loops={data.loops as any} samskaras={data.samskaras as any} />;
      case "patterns":
        return <PatternsLayer profile={data.profile} regressions={data.regressions} />;
      case "reports":
        return (
          <ReportsLayer
            sessions={data.sessions}
            journals={data.journals}
            tasks={data.tasks}
            obsTask={data.obsTask}
            reflections={data.reflections}
            profile={data.profile}
          />
        );
      case "psyche":
        return <PsycheLayer psycheData={data.psycheData} />;
      case "archetypes":
        return <ArchetypesLayer psycheData={data.psycheData} />;
      case "emotional":
        return <EmotionalBodyLayer psycheData={data.psycheData} />;
      case "somatic":
        return <SomaticLayer psycheData={data.psycheData} />;
      case "witness":
        return <WitnessLayer profile={data.profile} />;
      case "chakras":
        return <ChakrasLayer profile={data.profile} />;
      case "latent":
        return <LatentLayer />;
      case "insights":
        return <InsightsLayer />;
      case "memory":
        return <MemoryDashboard />;
      case "humanmap":
        return <DimensionHumanMap />;
      case "spaces":
        return <GeoSpiritualAnchors />;
      case "fractal":
        return <FractalIntegrationLayer />;
      case "predictive":
        return <PredictiveInsightsLayer />;
      case "council":
        return <CouncilOfYogis />;
      case "loom":
        return <ConsciousnessLoom />;
      case "cosmos":
        return <ConsciousnessCosmos3D />;
      case "constellation":
        return <LoopConstellation />;
      case "map100":
        return (
          <div className="space-y-3">
            <Dimension100Radial />
            <div className="flex justify-end">
              <CuriosityHistoryDrawer />
            </div>
          </div>
        );
      case "mirrors":
        return <MirrorRingsLayer />;
      case "signals":
        return <LoopAttributionPanel />;
      case "visuals":
        return <EmbeddedLandingSections />;
      default:
        return null;
    }
  })();

  if (!body) return null;

  return (
    <Suspense
      fallback={
        <AppPreloader screen="analytics" label="Opening the deeper layer…" className="min-h-[40dvh]" />
      }
    >
      {body}
    </Suspense>
  );
}
