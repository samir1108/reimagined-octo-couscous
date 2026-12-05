"use client";
/**
 * WidgetTuningPanel — read the room.
 *
 * Local-only rollup of the widget telemetry buffer: which practices open, which
 * seal, which are skipped, how long they actually take, and which A/B variant
 * ran. No reader-level scoring; only practices tuning themselves.
 */
import { useCallback, useEffect, useState } from "react";
import { Button } from "@/design-system";
import {
  clearTelemetry,
  getTelemetry,
  summarizeTelemetry,
  WIDGET_TELEMETRY_EVENT,
  type WidgetTelemetryRow,
} from "@/lib/session-shell/widgets/telemetry";
import { experimentLift, fetchTelemetrySummary, type LiftRow } from "@/lib/session-shell/widgets/telemetryClient";

export function WidgetTuningPanel() {
  const [rows, setRows] = useState<WidgetTelemetryRow[]>(() => summarizeTelemetry());
  const [lift, setLift] = useState<LiftRow[] | null>(null);
  const [syncing, setSyncing] = useState(false);

  const refresh = useCallback(() => setRows(summarizeTelemetry(getTelemetry())), []);

  useEffect(() => {
    window.addEventListener(WIDGET_TELEMETRY_EVENT, refresh);
    return () => window.removeEventListener(WIDGET_TELEMETRY_EVENT, refresh);
  }, [refresh]);

  return (
    <section className="space-y-3" aria-label="Widget tuning">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">Tuning</p>
          <h2 className="mt-1 font-display text-xl tracking-tight">What the practices report</h2>
          <p className="mt-1 text-xs text-muted-foreground/70">
            {rows.length} widgets seen on this device · completion is completed ÷ started · times are the median here.
            Sync shows your own account's last 30 days.
          </p>
        </div>
        <Button
          variant="ghost"
          size="sm"
          onClick={async () => {
            setSyncing(true);
            const remote = await fetchTelemetrySummary();
            setLift(remote ? experimentLift(remote) : []);
            setSyncing(false);
          }}
          disabled={syncing}
          className="rounded-full text-muted-foreground"
        >
          {syncing ? "Syncing…" : "Sync experiments"}
        </Button>
        <Button
          variant="ghost"
          size="sm"
          onClick={() => {
            clearTelemetry();
            refresh();
          }}
          className="rounded-full text-muted-foreground"
        >
          Clear buffer
        </Button>
      </div>

      {lift && (
        <div className="rounded-2xl border border-border/40 bg-background/30 p-3">
          <p className="text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">A/B lift · b over a</p>
          {lift.length === 0 ? (
            <p className="mt-2 text-sm text-muted-foreground/70">No widget has run both variants in the last 30 days.</p>
          ) : (
            <ul className="mt-2 divide-y divide-border/20">
              {lift.slice(0, 8).map((row) => (
                <li key={row.widgetId} className="flex items-center justify-between gap-3 py-1.5 text-sm">
                  <span className="truncate">{row.widgetId}</span>
                  <span className={`tabular-nums ${row.liftPts >= 0 ? "text-primary" : "text-red-400"}`}>
                    {row.liftPts >= 0 ? "+" : ""}{row.liftPts} pts
                  </span>
                  <span className="text-[11px] tabular-nums text-muted-foreground/70">
                    {Math.round(row.aRate * 100)}% → {Math.round(row.bRate * 100)}%
                  </span>
                </li>
              ))}
            </ul>
          )}
        </div>
      )}

      {rows.length === 0 ? (
        <p className="rounded-2xl border border-border/30 bg-background/30 px-4 py-6 text-center text-sm text-muted-foreground/70">
          No sittings yet. Open one practice and the row appears here.
        </p>
      ) : (
        <div className="overflow-x-auto rounded-2xl border border-border/40 bg-card/30">
          <table className="w-full min-w-[34rem] text-left text-sm">
            <thead>
              <tr className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
                <th className="px-3 py-2 font-medium">Widget</th>
                <th className="px-3 py-2 font-medium">Engine</th>
                <th className="px-3 py-2 text-right font-medium">Started</th>
                <th className="px-3 py-2 text-right font-medium">Sealed</th>
                <th className="px-3 py-2 text-right font-medium">Skipped</th>
                <th className="px-3 py-2 text-right font-medium">Completed</th>
                <th className="px-3 py-2 text-right font-medium">Median</th>
                <th className="px-3 py-2 text-right font-medium">A / B</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={row.widgetId} className="border-t border-border/20">
                  <td className="px-3 py-2 font-medium text-foreground/90">{row.widgetId}</td>
                  <td className="px-3 py-2 text-muted-foreground/80">{row.engine}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.started}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.completed}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{row.skipped}</td>
                  <td className="px-3 py-2 text-right tabular-nums">{Math.round(row.completionRate * 100)}%</td>
                  <td className="px-3 py-2 text-right tabular-nums">
                    {row.medianActiveMs ? `${Math.round(row.medianActiveMs / 1000)}s` : "—"}
                  </td>
                  <td className="px-3 py-2 text-right tabular-nums text-muted-foreground/70">
                    {row.variantA} / {row.variantB}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}