import { Suspense, lazy } from 'react';
import { cn } from '@/lib/utils';
import type { OrbMood, OrbVariant } from '@/components/OversoulOrb.heavy';
import { isAmbientScene, type AmbientSceneKey } from '@/lib/session-shell/scenes';

const LazyOversoulOrbEmbed = lazy(() => 
  import('@/components/OversoulOrb.heavy').then(module => ({
    default: module.OversoulOrbEmbed
  }))
);

const LazyOversoulOrbLauncher = lazy(() => 
  import('@/components/OversoulOrb.heavy').then(module => ({
    default: module.OversoulOrbLauncher
  }))
);

const LazyOversoulOrbPage = lazy(() => 
  import('@/components/OversoulOrb.heavy').then(module => ({
    default: module.OversoulOrbPage
  }))
);

interface OversoulOrbEmbedProps {
  currentGate: string;
  variant?: OrbVariant;
  mood?: OrbMood;
  onActivate: () => void;
  onHold: () => void;
  onTriple: () => void;
  onHaptic?: (pattern: number | number[]) => void;
  className?: string;
}

export function OversoulOrbEmbedWrapper({
  currentGate,
  variant,
  mood,
  onActivate,
  onHold,
  onTriple,
  onHaptic,
  className,
}: OversoulOrbEmbedProps) {
  return (
    <Suspense fallback={<OrbSkeleton />}>
      <div className={className}>
        <LazyOversoulOrbEmbed
          currentGate={currentGate}
          variant={variant}
          mood={mood ?? undefined}
          onActivate={onActivate}
          onHold={onHold}
          onTriple={onTriple}
          onHaptic={onHaptic}
        />
      </div>
    </Suspense>
  );
}

export function OversoulOrbLauncherWrapper({ className }: { className?: string }) {
  return (
    <Suspense fallback={null}>
      <div className={className}>
        <LazyOversoulOrbLauncher />
      </div>
    </Suspense>
  );
}

export function OversoulOrbPageWrapper() {
  return (
    <Suspense fallback={<div className="min-h-screen flex items-center justify-center bg-background" />}>
      <LazyOversoulOrbPage />
    </Suspense>
  );
}

/**
 * WebGL-only loading placeholder: a pure CSS glow (no 2D canvas — the orb
 * renders exclusively through WebGL, including its loading state).
 */
function OrbSkeleton() {
  return (
    <div className={cn('relative w-full h-full min-h-[300px]', 'sm:min-h-[400px]')} aria-hidden="true">
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
        <div className="relative w-56 h-56 sm:w-72 sm:h-72 animate-pulse">
          <div
            className="absolute inset-0 rounded-full"
            style={{ background: "radial-gradient(circle, rgba(255,215,100,0.16) 0%, rgba(255,215,100,0.05) 45%, transparent 70%)" }}
          />
          <div className="absolute inset-[18%] rounded-full border border-amber-200/30" />
          <div className="absolute inset-[30%] rounded-full border border-amber-100/20" />
        </div>
      </div>
    </div>
  );
}

export { OversoulOrbPageWrapper as OversoulOrbPage };
export { OversoulOrbLauncherWrapper as OversoulOrbLauncher };
export { OversoulOrbEmbedWrapper as OversoulOrbEmbed };
