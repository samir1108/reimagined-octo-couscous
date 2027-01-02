/**
 * UniverseStrip — the Program Universe on Home.
 *
 *   · Continue where you left
 *   · Program of the day
 *   · Suggested for you (language · occupation · country)
 */

import { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Play } from "lucide-react";
import { useLanguage } from "@/contexts/LanguageContext";
import { supabase } from "@/lib/supabase";
import {
  getUniverseProgram,
  type UniverseProgram,
} from "@/lib/programs/universe";
import {
  programOfTheDay,
  recommendPrograms,
} from "@/lib/programs/universe/recommend";
import { readUniverseLast, readUniverseStreak } from "@/lib/programs/universe/progress";

interface MiniProfile {
  occupation?: string | null;
  country?: string | null;
}

export default function UniverseStrip() {
  const navigate = useNavigate();
  const { language } = useLanguage();
  const [last, setLast] = useState(() => readUniverseLast());
  const [streak, setStreak] = useState(() => readUniverseStreak());
  const [profile, setProfile] = useState<MiniProfile>({});

  useEffect(() => {
    let cancelled = false;
    (async () => {
      try {
        const {
          data: { user },
        } = await supabase.auth.getUser();
        if (!user) return;
        const { data } = await supabase
          .from("profiles")
          .select("occupation,country")
          .eq("user_id", user.id)
          .maybeSingle();
        if (!cancelled && data) {
          setProfile({
            occupation: (data as MiniProfile).occupation ?? null,
            country: (data as MiniProfile).country ?? null,
          });
        }
      } catch {
        /* best-effort personalisation */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  const day = useMemo(() => programOfTheDay(), []);
  const suggested = useMemo(
    () =>
      recommendPrograms(
        { language, occupation: profile.occupation, country: profile.country },
        2,
      ),
    [language, profile.occupation, profile.country],
  );

  const lastProgram: UniverseProgram | null = useMemo(
    () => (last ? getUniverseProgram(last.programId) : null),
    [last],
  );

  const open = (p: UniverseProgram) => navigate(`/app/programs-universe?p=${p.id}`);
  const resume = () => {
    if (!last) return;
    navigate(`/app/programs-universe/${last.programId}/${last.sessionIndex}`);
  };
  const beginDay = () => {
    if (!day) return;
    navigate(`/app/programs-universe/${day.id}/1`);
  };

  if (!day) return null;

  return (
    <div className="w-full max-w-2xl space-y-2">
      {last && lastProgram ? (
        <button
          type="button"
          onClick={resume}
          className="flex w-full items-center gap-3 rounded-2xl border border-primary/30 bg-[linear-gradient(160deg,hsl(var(--primary)/0.14),hsl(var(--primary)/0.04))] px-4 py-3 text-left transition-colors hover:border-primary/50"
        >
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary/20 text-primary">
            <Play className="h-4 w-4" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block text-[10px] uppercase tracking-[0.22em] text-muted-foreground/80">
              Continue · session {last.sessionIndex}
            </span>
            <span className="block truncate text-sm font-medium text-foreground">
              {lastProgram.title}
            </span>
          </span>
          <ArrowRight className="h-4 w-4 shrink-0 text-primary/70" />
        </button>
      ) : null}

      <button
        type="button"
        onClick={() => open(day)}
        className="group w-full rounded-2xl border border-border/40 bg-card/50 px-4 py-4 text-left transition-all hover:-translate-y-0.5 hover:border-primary/40 hover:bg-card/80"
      >
        <div className="flex items-start gap-3">
          <span
            aria-hidden="true"
            className={`inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${day.coverGradient} text-base text-white shadow`}
          >
            {day.icon}
          </span>
          <div className="min-w-0 flex-1">
            <p className="text-[10px] uppercase tracking-[0.24em] text-muted-foreground/80">
              Program of the day{streak.count > 0 ? ` · ${streak.count}-day streak` : ""}
            </p>
            <h3 className="mt-0.5 truncate font-display text-base leading-tight text-foreground">
              {day.title}
            </h3>
            <p className="truncate text-[11px] text-muted-foreground">{day.subtitle}</p>
          </div>
          <ArrowRight className="mt-2 h-4 w-4 shrink-0 text-muted-foreground/70" />
        </div>
        <div className="mt-3 flex items-center justify-between">
          <span className="text-[10px] uppercase tracking-[0.18em] text-muted-foreground/70">
            {day.sessionCount} {day.sessionCount === 1 ? "session" : "sessions"} · {day.languageLabel}
          </span>
          <span
            className="inline-flex items-center gap-1 rounded-full border border-primary/30 bg-primary/10 px-3 py-1 text-[11px] font-medium text-primary"
            onClick={(e) => {
              e.stopPropagation();
              beginDay();
            }}
          >
            Begin <ArrowRight className="h-3 w-3" />
          </span>
        </div>
      </button>

      {suggested.length > 0 ? (
        <div className="flex flex-wrap gap-2">
          {suggested.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => open(p)}
              className="inline-flex items-center gap-1.5 rounded-full border border-border/40 bg-card/40 px-3 py-1.5 text-[11px] text-muted-foreground transition-colors hover:border-primary/40 hover:text-foreground"
            >
              <span aria-hidden="true">{p.icon}</span>
              <span className="max-w-[14rem] truncate">{p.title}</span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}
