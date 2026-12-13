import { useEffect, useState } from "react";

import { supabase } from "@/lib/supabase";
import { getCurrentTimeSlot } from "@/lib/timeSlots";
import { decide } from "@/lib/intelligence/decision";
import { loadTwin } from "@/lib/intelligence/twinStore";
import type { Twin } from "@/lib/intelligence/twin";

/**
 * Read the Personal Twin and reduce it to the one thing a surface should say.
 *
 * This is the first place the Twin is *read* rather than written. It stays
 * deliberately quiet: the line is null when the Twin has too little evidence or
 * when the honest decision is to do nothing, so Home never fills with a
 * confident claim built from two sittings.
 */
export function useTwinReading(): { reading: string | null; coverage: number; twin: Twin | null } {
  const [reading, setReading] = useState<string | null>(null);
  const [coverage, setCoverage] = useState(0);
  const [twin, setTwin] = useState<Twin | null>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const { data } = await supabase.auth.getUser();
        const userId = data.user?.id;
        if (!userId) return;
        const loaded = await loadTwin(supabase, userId);
        if (!alive) return;
        setTwin(loaded);
        const twin = loaded;
        const decision = decide(twin, { gate: getCurrentTimeSlot(), energy: null, minutes: null });
        setCoverage(decision.coverage);
        // Only speak when the model decided something, not when it is asking
        // for more or advising stillness — those belong on a deeper surface.
        const speak = decision.action === "practice" || decision.action === "rest";
        setReading(speak ? humanise(decision.because) : null);
      } catch {
        if (alive) setReading(null);
      }
    })();
    return () => {
      alive = false;
    };
  }, []);

  return { reading, coverage, twin };
}

/** Turn "body_awareness" into "body awareness", and capitalise the sentence. */
function humanise(line: string): string {
  const text = line.replace(/_/g, " ");
  return text.charAt(0).toUpperCase() + text.slice(1);
}