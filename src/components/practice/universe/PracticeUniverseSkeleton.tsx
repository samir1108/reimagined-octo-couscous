export function PracticeUniverseSkeleton() {
  return (
    <div className="space-y-5 pb-10" aria-busy="true" aria-label="Loading practice universe">
      <div className="animate-pulse rounded-[30px] border border-primary/20 bg-card/40 p-5 sm:p-6">
        <div className="h-3 w-44 rounded bg-muted/40" />
        <div className="mt-3 h-7 w-56 max-w-full rounded bg-muted/40" />
        <div className="mt-3 h-3 w-full max-w-xl rounded bg-muted/25" />
        <div className="mt-5 flex flex-wrap gap-2">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="h-8 w-24 rounded-full bg-muted/25" />
          ))}
        </div>
        <div className="mt-4 flex flex-wrap gap-2">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-8 w-28 rounded-full bg-muted/20" />
          ))}
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        {Array.from({ length: 4 }).map((_, index) => (
          <div
            key={index}
            className="animate-pulse rounded-2xl border border-border/40 bg-card/30 p-4"
          >
            <div className="flex items-center gap-2.5">
              <div className="h-9 w-9 rounded-xl bg-muted/35" />
              <div className="flex-1 space-y-1.5">
                <div className="h-2.5 w-24 rounded bg-muted/30" />
                <div className="h-3.5 w-40 max-w-full rounded bg-muted/35" />
              </div>
            </div>
            <div className="mt-3 h-2.5 w-full rounded bg-muted/20" />
            <div className="mt-2 h-2.5 w-2/3 rounded bg-muted/20" />
            <div className="mt-4 h-1.5 w-full rounded-full bg-muted/25" />
          </div>
        ))}
      </div>
    </div>
  );
}
