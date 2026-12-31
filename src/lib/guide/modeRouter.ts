/**
 * modeRouter.ts — a small, deterministic "which mode fits this message?"
 * helper for the Guide mode picker. The backend has a richer signal engine;
 * this one powers the visible "Suggested" row so the human can see why a
 * mode was recommended and choose it with one tap.
 */
import { GUIDE_MODES } from "@/lib/guideModes";

export interface ModeSuggestion {
  modeId: string;
  label: string;
  score: number;
  reason: string;
}

const KEYWORDS: Record<string, string[]> = {
  companion: ["lonely", "talk", "my day", "bored of talking", "just want to talk", "friend"],
  study_buddy: ["study", "subject", "understand", "concept", "chapter", "learn", "explain maths", "math", "physics", "biology"],
  homework_helper: ["homework", "assignment", "problem", "solve", "stuck on", "question"],
  exam_nerves: ["exam", "test", "paper", "nervous", "marks", "result", "preparation"],
  friend_trouble: ["friend", "fight", "argument", "betray", "left out", "group", "classmate"],
  parents: ["parents", "mom", "dad", "father", "mother", "family", "home"],
  crush_love: ["crush", "love", "girlfriend", "boyfriend", "proposal", "likes me", "relationship"],
  cant_sleep: ["sleep", "insomnia", "awake", "night", "racing thoughts", "can't sleep"],
  bored_lost: ["bored", "lost", "empty", "flat", "numb", "meaningless", "no direction"],
  science_curious: ["universe", "brain", "space", "quantum", "physics", "how does", "why does", "curious"],
  career_future: ["career", "future", "job", "college", "course", "salary", "interview", "profession"],
  self_inquiry: ["who am i", "identity", "self", "awareness", "consciousness", "i am"],
  pattern_finder: ["pattern", "repeat", "again", "always", "cycle", "keeps happening"],
  shadow_work: ["shadow", "trigger", "irritated", "jealous", "hidden", "denied", "projection"],
  therapy: ["sad", "cry", "anxiety", "anxious", "depressed", "hurt", "overwhelmed", "feel heavy"],
  dream_analysis: ["dream", "dreamt", "nightmare", "symbol", "slept"],
  gratitude: ["grateful", "gratitude", "thankful", "good things", "blessing"],
  somatic: ["body", "tension", "pain", "neck", "shoulder", "chest", "stomach", "tingle", "sensation"],
  philosophy: ["meaning of life", "truth", "dharma", "karma", "vedanta", "gita", "philosophy", "wisdom"],
  theory: ["explain", "theory", "define", "what is", "difference between"],
  relationship: ["partner", "marriage", "breakup", "trust", "boundary", "boyfriend", "girlfriend"],
  creative: ["creative", "idea", "write", "art", "draw", "poem", "project"],
  decision: ["decision", "choose", "choice", "confused", "option", "should i"],
  breathwork: ["breath", "breathing", "panic", "calm", "relax", "anxious body"],
  inner_child: ["child", "childhood", "inner child", "wound", "young me"],
  manifestation: ["manifest", "attract", "visualize", "dream big", "goal image"],
  anger: ["anger", "angry", "rage", "furious", "resentment", "hate"],
  death_meditation: ["death", "die", "mortality", "impermanence", "finite"],
  consciousness_checkin: ["check in", "checkin", "my state", "how am i", "inner state"],
  task_giver: ["task", "todo", "action", "procrastinate", "what should i do", "plan"],
  future_self: ["future self", "future me", "5 years", "wise version"],
  loop_explorer: ["loop", "cycle", "procrastinate", "avoid", "keeps happening"],
  evening_intention: ["evening", "tonight", "tomorrow", "intention"],
  evening_reflection: ["reflect", "reflection", "review", "my day", "today went"],
  observation: ["observe", "notice", "attention", "witness", "watch my mind"],
  story: ["story", "tale", "parable", "fable", "metaphor"],
};

export function suggestModes(text: string, limit = 3): ModeSuggestion[] {
  const haystack = ` ${String(text || "").toLowerCase().trim()} `;
  if (haystack.trim().length < 3) return [];

  const hits: ModeSuggestion[] = [];
  for (const mode of GUIDE_MODES) {
    const words = KEYWORDS[mode.id];
    if (!words) continue;
    const matched = words.filter((w) => haystack.includes(` ${w}`) || haystack.includes(`${w} `) || haystack.includes(w));
    if (matched.length === 0) continue;
    const score = matched.reduce((sum, w) => sum + (w.includes(" ") ? 2 : 1), 0);
    hits.push({
      modeId: mode.id,
      label: mode.label,
      score,
      reason: `You mentioned ${matched.slice(0, 3).join(", ")}.`,
    });
  }

  return hits.sort((a, b) => b.score - a.score || a.label.localeCompare(b.label)).slice(0, limit);
}
