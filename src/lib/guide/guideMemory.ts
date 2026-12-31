/**
 * guideMemory.ts — light, device-local memory for the Guide tab:
 * recent insights (for continuity), bookmarked replies, quick-chat resume,
 * and per-journey day progress.
 */
export interface GuideBookmark {
  id: string;
  content: string;
  modeId: string;
  at: string;
}

export interface RecentInsight {
  text: string;
  modeId: string;
  at: string;
}

const BOOKMARK_KEY = "guide:bookmarks:v1";
const INSIGHT_KEY = "guide:recentInsights:v1";
const QUICK_CHAT_KEY = "guide:quickChat:v1";
const JOURNEY_KEY = "guide:journeyProgress:v1";

interface QuickMsg {
  role: "user" | "assistant";
  content: string;
  speakerId?: string | null;
}

function read<T>(key: string, fallback: T): T {
  try {
    const raw = localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function write(key: string, value: unknown): void {
  try {
    localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore */
  }
}

/* ── bookmarks ───────────────────────────────────────────────────── */

export function saveBookmark(input: { content: string; modeId: string }): GuideBookmark {
  const list = read<GuideBookmark[]>(BOOKMARK_KEY, []);
  const entry: GuideBookmark = {
    id: `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    content: input.content,
    modeId: input.modeId,
    at: new Date().toISOString(),
  };
  write(BOOKMARK_KEY, [entry, ...list].slice(0, 60));
  return entry;
}

export function getBookmarks(): GuideBookmark[] {
  return read<GuideBookmark[]>(BOOKMARK_KEY, []);
}

export function removeBookmark(id: string): void {
  write(BOOKMARK_KEY, getBookmarks().filter((b) => b.id !== id));
}

/* ── recent insights (for session recall) ───────────────────────── */

export function rememberInsight(text: string, modeId: string): void {
  const clean = String(text || "").trim();
  if (clean.length < 20) return;
  const list = read<RecentInsight[]>(INSIGHT_KEY, []);
  write(
    INSIGHT_KEY,
    [{ text: clean.slice(0, 300), modeId, at: new Date().toISOString() }, ...list].slice(0, 30),
  );
}

export function getRecentInsights(limit = 8): RecentInsight[] {
  return read<RecentInsight[]>(INSIGHT_KEY, []).slice(0, limit);
}

/** One-line recall of the most recent insight (for the aiContext). */
export function getInsightRecallLine(): string | null {
  const latest = getRecentInsights(1)[0];
  if (!latest) return null;
  const days = Math.floor((Date.now() - new Date(latest.at).getTime()) / 86_400_000);
  const when = days <= 0 ? "today" : days === 1 ? "yesterday" : `${days} days ago`;
  return `Previously (${when}, in ${latest.modeId} mode) they reflected: "${latest.text.slice(0, 180)}" — use only as a gentle callback if it naturally fits, never as a fact to confront them with.`;
}

/* ── quick chat resume ──────────────────────────────────────────── */

export function loadQuickChat(): QuickMsg[] {
  const saved = read<QuickMsg[]>(QUICK_CHAT_KEY, []);
  return Array.isArray(saved) ? saved.filter((m) => m && (m.role === "user" || m.role === "assistant")) : [];
}

export function saveQuickChat(messages: QuickMsg[]): void {
  write(QUICK_CHAT_KEY, messages.slice(-40));
}

export function clearQuickChat(): void {
  try {
    localStorage.removeItem(QUICK_CHAT_KEY);
  } catch {
    /* ignore */
  }
}

/* ── journey progress ───────────────────────────────────────────── */

export interface JourneyProgress {
  journeyId: string;
  day: number; // 1-based day completed count
  lastAt: string;
}

export function getJourneyProgress(): Record<string, JourneyProgress> {
  return read<Record<string, JourneyProgress>>(JOURNEY_KEY, {});
}

export function advanceJourney(journeyId: string, totalDays: number): JourneyProgress {
  const all = getJourneyProgress();
  const prev = all[journeyId];
  const prevDay = prev?.day ?? 0;
  const today = new Date().toISOString().slice(0, 10);
  const sameDay = prev?.lastAt?.slice(0, 10) === today;
  const day = sameDay ? prevDay : Math.min(totalDays, prevDay + 1);
  const next: JourneyProgress = { journeyId, day, lastAt: new Date().toISOString() };
  all[journeyId] = next;
  write(JOURNEY_KEY, all);
  return next;
}
