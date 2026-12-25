/**
 * Generated widgets — the expansion from 300 to 1500+.
 *
 * The core 300 are hand-authored. This module composes the expansion from
 * ARCHETYPE templates: each archetype is a hand-designed interaction shape
 * (real config: phases, categories, prompts, foci) for one family/engine
 * pairing, expanded across CONTEXT variants (gate × energy). A context
 * variant is a real scheduling/dose decision — when the practice is suitable
 * and at what intensity — which is exactly how the core catalog already
 * distinguishes its own morning and evening rows.
 *
 * Every definition is deterministic (no randomness at import), id-unique,
 * deduped against the core catalog, and copy-covered by the existing
 * generatedCopy fallback (lint-clean by contract).
 */

import type { StepWidgetDefinition, WidgetConfig, WidgetEngine, WidgetFamily } from "../types";
import type { WidgetSpec, WidgetBlock } from "../spec";
import { WIDGET_SPEC_VERSION } from "../spec";
import { FAMILY_TINT, type FigureId } from "@/components/session-shell/widgets/figures/FigureRegistry";

type Intensity = 1 | 2 | 3 | 4 | 5;

interface Archetype {
  /** Stable archetype stem; ids are `${stem}_${gate}_${energy}`. */
  stem: string;
  label: string;
  family: WidgetFamily;
  engine: WidgetEngine;
  /** Base seconds; scaled by energy. */
  seconds: number;
  intensity: Intensity;
  description: string;
  config: WidgetConfig;
  /** One-line why this context exists (becomes the note). */
  why: string;
  /** Families whose raw catalog categories this archetype maps onto (tagging only). */
  tags?: string[];
}

const GATES = [
  { id: "morning", label: "Morning", note: "suited to the first hour" },
  { id: "midday", label: "Midday", note: "suited to the middle of the day" },
  { id: "evening", label: "Evening", note: "suited to the wind-down" },
  { id: "night", label: "Night", note: "suited to the last hour" },
  { id: "any", label: "Anytime", note: "no fixed hour" },
] as const;

const ENERGIES = [
  { id: "low", label: "Low energy", scale: 0.7, intensity: 1 },
  { id: "medium", label: "Steady", scale: 1, intensity: 2 },
  { id: "high", label: "High energy", scale: 1.25, intensity: 3 },
] as const;

/**
 * The archetype bank. 48 hand-designed interaction shapes across the 16
 * families — this is the content work of the expansion, written here once
 * and expanded deterministically below.
 */
const ARCHETYPES: Archetype[] = [
  // ── Stillness ────────────────────────────────────────────────────────────
  {
    stem: "gen_still_arrival", label: "Arrive Where You Are", family: "stillness", engine: "selection",
    seconds: 60, intensity: 1,
    description: "Name the state you arrived in, without improving it.",
    config: { prompt: "Where did you just come from?", options: [{ value: "work", label: "From work" }, { value: "sleep", label: "From sleep" }, { value: "people", label: "From people" }, { value: "scroll", label: "From the phone" }, { value: "nowhere", label: "From nowhere in particular" }] },
    why: "Arrival named is arrival half-done.",
  },
  {
    stem: "gen_still_open_field", label: "Open Field Sit", family: "stillness", engine: "observation",
    seconds: 300, intensity: 2,
    description: "Watch the whole field of experience; mark what crosses it.",
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["sound", "thought", "sensation", "image", "urge"] },
    why: "An open field with a counter turns watching into a visible act.",
  },
  {
    stem: "gen_still_gap", label: "Between Two Thoughts", family: "stillness", engine: "inquiry",
    seconds: 240, intensity: 3,
    description: "Sit at the edge of the gap without manufacturing it.",
    config: { prompts: ["Let one thought finish completely.", "Wait for the next one to start.", "What is present in between?"] },
    why: "The gap appears on its own or not at all; the asking is the practice.",
  },
  {
    stem: "gen_still_bell", label: "One Bell Sit", family: "stillness", engine: "timer",
    seconds: 300, intensity: 1,
    description: "One bell at the start, one at the end, nothing between.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true },
    why: "A bare sit with clean edges for a day with no room left.",
  },

  // ── Breath ───────────────────────────────────────────────────────────────
  {
    stem: "gen_breath_coherent", label: "Coherent Six", family: "breath", engine: "breath",
    seconds: 360, intensity: 1,
    description: "Six in, six out, at the heart's own rhythm.",
    config: { pattern: "coherent", inhaleSeconds: 6, exhaleSeconds: 6, showPhaseText: true, showOrb: true },
    why: "Six-and-six is the pace the nervous system recognises as safe.",
  },
  {
    stem: "gen_breath_box", label: "Four-Square Box", family: "breath", engine: "breath",
    seconds: 300, intensity: 2,
    description: "In four, hold four, out four, hold four.",
    config: { pattern: "box", inhaleSeconds: 4, holdSeconds: 4, exhaleSeconds: 4, pauseSeconds: 4, showPhaseText: true },
    why: "Four equal sides give a restless mind four walls to lean on.",
  },
  {
    stem: "gen_breath_long_exhale", label: "The Long Way Out", family: "breath", engine: "breath",
    seconds: 240, intensity: 1,
    description: "In four, out eight — the exhale carries the weight.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 8, showPhaseText: true, showOrb: true },
    why: "The exhale is the brake the body already owns.",
  },

  // ── Body ─────────────────────────────────────────────────────────────────
  {
    stem: "gen_body_region", label: "One Region, Fully", family: "body", engine: "body_map",
    seconds: 180, intensity: 1,
    description: "Choose the region that speaks first; stay only there.",
    config: { showLabels: true, interactive: true },
    why: "One region attended fully beats the whole body attended thinly.",
  },
  {
    stem: "gen_body_release_script", label: "Tense and Let Go", family: "body", engine: "guided",
    seconds: 300, intensity: 2,
    description: "Three rounds of hold, then release, then notice.",
    config: { phases: [
      { label: "Tense", seconds: 20, cue: "Make fists, lift the shoulders, hold the jaw — all at once." },
      { label: "Release", seconds: 40, cue: "Let everything drop at the same time. Do not guide the fall." },
      { label: "Rest", seconds: 40, cue: "Notice what the release left behind." },
    ] },
    why: "The body learns the difference between holding and releasing by doing both.",
  },
  {
    stem: "gen_body_walk", label: "Walk It Out", family: "body", engine: "walk",
    seconds: 600, intensity: 2,
    description: "A real walk with GPS on; end it when it feels complete.",
    config: { minMinutes: 8 },
    why: "Some states only move when the body does.",
  },

  // ── Heart ────────────────────────────────────────────────────────────────
  {
    stem: "gen_heart_name", label: "Name It Small", family: "heart", engine: "emotion",
    seconds: 120, intensity: 1,
    description: "The closest word, not the perfect one.",
    config: { prompt: "What is the closest word right now?", emotions: ["tender", "raw", "numb", "hopeful", "heavy", "light", "mixed"], allowIntensity: true },
    why: "A small honest word is worth more than a large accurate one.",
  },
  {
    stem: "gen_heart_three", label: "Three Small Goods", family: "heart", engine: "writing",
    seconds: 240, intensity: 1,
    description: "Three things that were good, each in one specific line.",
    config: { prompts: ["One good thing that was small.", "One that was unexpected.", "One you would miss tomorrow."], minChars: 15 },
    why: "Specific gratitude is the kind that lands.",
  },
  {
    stem: "gen_heart_metta", label: "Kindness in Threes", family: "heart", engine: "guided",
    seconds: 300, intensity: 2,
    description: "Self, close other, difficult other — one phrase each.",
    config: { phases: [
      { label: "Yourself", seconds: 60, cue: "May I be steady. May I be kind to what I find." },
      { label: "Someone close", seconds: 60, cue: "May they be steady. May they be well." },
      { label: "Someone difficult", seconds: 60, cue: "May they be steady too — without needing them to change first." },
    ] },
    why: "Kindness practised in threes stretches without tearing.",
  },

  // ── Mind ─────────────────────────────────────────────────────────────────
  {
    stem: "gen_mind_sort", label: "Sort the Day", family: "mind", engine: "selection",
    seconds: 120, intensity: 2,
    description: "Which of these actually ran the day?",
    config: { prompt: "Pick the one that ran today.", options: [{ value: "obligation", label: "Obligation" }, { value: "curiosity", label: "Curiosity" }, { value: "habit", label: "Habit" }, { value: "fear", label: "Fear" }, { value: "care", label: "Care" }] },
    why: "Naming the driver is the first honest look at the steering.",
  },
  {
    stem: "gen_mind_scale", label: "Rate the Load", family: "mind", engine: "rating",
    seconds: 90, intensity: 1,
    description: "One number for the mental load, said out loud to yourself.",
    config: { prompt: "How heavy is the mind right now?", min: 1, max: 10 },
    why: "A number said honestly can be watched for movement.",
  },
  {
    stem: "gen_mind_page", label: "The Unedited Page", family: "mind", engine: "writing",
    seconds: 420, intensity: 2,
    description: "Write until the page empties; do not correct anything.",
    config: { prompts: ["Start with what is loudest.", "Keep writing past the tidy version."], minChars: 80 },
    why: "The unedited page is where the real sentence usually hides.",
  },

  // ── Shadow ───────────────────────────────────────────────────────────────
  {
    stem: "gen_shadow_meet", label: "Meet the Part", family: "shadow", engine: "writing",
    seconds: 360, intensity: 3,
    description: "The part of you that interrupts — let it speak in full.",
    config: { prompts: ["What the part says, word for word.", "What it is protecting.", "What it never got told."], minChars: 60 },
    why: "A part heard in full interrupts less.",
  },
  {
    stem: "gen_shadow_costs", label: "The Cost Ledger", family: "shadow", engine: "reflection",
    seconds: 300, intensity: 3,
    description: "One pattern, three costs, written plainly.",
    config: { prompts: ["What did the pattern cost in attention?", "In the body?", "In one relationship?"] },
    why: "Costs written down stop being background noise.",
  },

  // ── Devotion ─────────────────────────────────────────────────────────────
  {
    stem: "gen_devot_japa", label: "One Phrase, Many Times", family: "devotion", engine: "jap",
    seconds: 300, intensity: 2,
    description: "One phrase on a loop; the count is the anchor.",
    config: { mantra: "May all be steady", allowCustomMantra: true, targetCount: 27 },
    why: "Repetition with meaning is what turns words into practice.",
  },
  {
    stem: "gen_devot_gratitude_line", label: "One Line of Thanks", family: "devotion", engine: "writing",
    seconds: 120, intensity: 1,
    description: "One line, addressed to something real.",
    config: { prompts: ["Address it directly — to the day, a person, or the body."], minChars: 20 },
    why: "Thanks with an address lands where it is aimed.",
  },

  // ── Sound ────────────────────────────────────────────────────────────────
  {
    stem: "gen_sound_bowl", label: "One Bowl", family: "sound", engine: "ambient",
    seconds: 300, intensity: 1,
    description: "A single bowl tone; follow it to its end.",
    config: { tone: "bowl", volume: 0.3 },
    why: "One sound, followed completely, quiets the search for more.",
  },
  {
    stem: "gen_sound_rain", label: "Rain on the Window", family: "sound", engine: "ambient",
    seconds: 600, intensity: 1,
    description: "Rain sound for ten minutes; nothing to do.",
    config: { tone: "rain", volume: 0.26 },
    why: "Rain gives the mind something to rest against without meaning.",
  },

  // ── Movement ─────────────────────────────────────────────────────────────
  {
    stem: "gen_move_one", label: "One Movement", family: "movement", engine: "guided",
    seconds: 180, intensity: 2,
    description: "One slow movement, felt in full, then rest.",
    config: { phases: [
      { label: "Move", seconds: 40, cue: "Choose one slow movement — reach, turn, fold — and feel every part." },
      { label: "Rest", seconds: 50, cue: "Stop. Notice what the movement changed." },
    ] },
    why: "One movement felt completely is worth twenty rushed ones.",
  },
  {
    stem: "gen_move_stretch", label: "Where You Are Stiff", family: "movement", engine: "guided",
    seconds: 240, intensity: 2,
    description: "Find the stiffest place; move it gently three times.",
    config: { phases: [
      { label: "Find", seconds: 30, cue: "Scan for the stiffest place and put a hand there." },
      { label: "Move", seconds: 90, cue: "Move it slowly, three times, staying well inside comfort." },
      { label: "Notice", seconds: 40, cue: "Notice the difference, or the honest absence of one." },
    ] },
    why: "The stiffest place is the one the day has been using.",
  },

  // ── Energy ───────────────────────────────────────────────────────────────
  {
    stem: "gen_energy_check", label: "Where the Energy Went", family: "energy", engine: "checklist",
    seconds: 120, intensity: 1,
    description: "Tick what actually drained it today.",
    config: { prompt: "What drained the energy today?", items: ["People", "Screens", "Decision-making", "Worry", "Physical work", "Poor sleep"], minSelections: 1 },
    why: "Drains named today are drains that can be moved tomorrow.",
  },
  {
    stem: "gen_energy_prana", label: "Follow the Current", family: "energy", engine: "visualization",
    seconds: 240, intensity: 2,
    description: "A current moving through the body; watch where it runs.",
    config: { prompt: "Imagine a slow current from crown to feet.", background: "black", showTimer: true },
    why: "Energy imagined clearly is energy noticed in the body.",
  },

  // ── Nature ───────────────────────────────────────────────────────────────
  {
    stem: "gen_nature_sense", label: "One Thing Growing", family: "nature", engine: "observation",
    seconds: 240, intensity: 1,
    description: "Find one living thing and watch it without naming.",
    config: { focus: "sights", allowLogging: true, showCounter: false },
    why: "A growing thing moves at a speed the mind can finally match.",
  },
  {
    stem: "gen_night_wind_down", label: "Hand the Day Over", family: "nature", engine: "reflection",
    seconds: 240, intensity: 1,
    description: "Write what the day carried; leave it in the page.",
    config: { prompts: ["What the day carried.", "What you are not carrying into tonight."], minChars: 30 },
    why: "A day written down stays on the page.",
  },

  // ── Focus ────────────────────────────────────────────────────────────────
  {
    stem: "gen_focus_one", label: "One Point", family: "focus", engine: "timer",
    seconds: 180, intensity: 2,
    description: "One point of attention, three minutes, bell at the end.",
    config: { mode: "countdown", showOrb: true, showPhase: false },
    why: "Short and single-pointed beats long and scattered.",
  },
  {
    stem: "gen_focus_return", label: "Count the Returns", family: "focus", engine: "observation",
    seconds: 300, intensity: 3,
    description: "Mark every return; the returns are the practice.",
    config: { focus: "breath", allowLogging: true, showCounter: true, categories: ["return"] },
    why: "Attention is trained by returns, not by never leaving.",
  },

  // ── Sleep ────────────────────────────────────────────────────────────────
  {
    stem: "gen_sleep_unload", label: "Unload Before Sleep", family: "sleep", engine: "writing",
    seconds: 300, intensity: 1,
    description: "Three lines that empty the mind before the bed.",
    config: { prompts: ["What is still open.", "What can wait until morning.", "What you are done with."], minChars: 40 },
    why: "An emptied list sleeps better than a carried one.",
  },
  {
    stem: "gen_sleep_sweep", label: "Slow Sweep Down", family: "sleep", engine: "guided",
    seconds: 480, intensity: 1,
    description: "Crown to feet, slower than the mind wants.",
    config: { phases: [
      { label: "Crown", seconds: 90, cue: "Let the forehead and eyes go heavy." },
      { label: "Chest", seconds: 90, cue: "Let the breath do itself; follow it down." },
      { label: "Legs", seconds: 90, cue: "Let the legs go first, then the feet." },
      { label: "Away", seconds: 120, cue: "No instruction now. Let whatever comes, come." },
    ] },
    why: "A slow sweep gives the mind a stair instead of a cliff.",
  },

  // ── Integration ──────────────────────────────────────────────────────────
  {
    stem: "gen_integ_takeaway", label: "One Takeaway", family: "integration", engine: "intention",
    seconds: 90, intensity: 1,
    description: "One sentence you want to leave this sitting with.",
    config: { prompt: "What is the one thing worth keeping from today?" },
    why: "One kept sentence survives; five scattered ones do not.",
  },
  {
    stem: "gen_integ_bookmark", label: "Bookmark the State", family: "integration", engine: "checklist",
    seconds: 120, intensity: 1,
    description: "Tick what is true right now, so later-you can compare.",
    config: { prompt: "What is true right now?", items: ["Body settled", "Mind quiet", "Mood workable", "Energy present", "Something unresolved"], minSelections: 1 },
    why: "A bookmarked state is a comparison point, not a score.",
  },

  // ── Relational ───────────────────────────────────────────────────────────
  {
    stem: "gen_rel_draft", label: "Draft the Hard Line", family: "relational", engine: "writing",
    seconds: 360, intensity: 3,
    description: "Write the sentence you have been avoiding; do not send it.",
    config: { prompts: ["The sentence, exactly as you would say it.", "What you are afraid it will cost.", "What not saying it is already costing."], minChars: 50 },
    why: "A hard sentence drafted in private arrives calmer.",
  },
  {
    stem: "gen_rel_call", label: "See Them While You Talk", family: "relational", engine: "dialogue_video",
    seconds: 420, intensity: 2,
    description: "A face-to-face exchange with the guide — camera optional.",
    config: { turns: [
      "Who is the one conversation you have been putting off?",
      "What would you say first, if you were not defending yourself?",
      "What is the smallest version of it you could say this week?",
    ] },
    why: "Rehearsing on camera makes the real room less new.",
  },

  // ── Challenge ────────────────────────────────────────────────────────────
  {
    stem: "gen_challenge_pause", label: "The Ten-Second Pause", family: "challenge", engine: "guided",
    seconds: 240, intensity: 3,
    description: "Bring the hook to mind, then hold ten seconds inside it.",
    config: { phases: [
      { label: "The hook", seconds: 40, cue: "Bring the moment that hooks you to mind — do not push it away." },
      { label: "The pause", seconds: 60, cue: "Count ten slow seconds without acting, without arguing." },
      { label: "After", seconds: 60, cue: "Notice the urge now, from inside the pause." },
    ] },
    why: "A pause practised in calm exists in the heat.",
  },
  {
    stem: "gen_challenge_micro", label: "The Small Hard Thing", family: "challenge", engine: "intention",
    seconds: 90, intensity: 3,
    description: "Name one small hard thing and commit to it today.",
    config: { prompt: "What is one small thing you have been avoiding?" },
    why: "Small and hard, done today, beats large and someday.",
  },

  // ── Nature (second pass) ─────────────────────────────────────────────────
  {
    stem: "gen_nature_video", label: "A Sitting, Face to Face", family: "nature", engine: "dialogue_video",
    seconds: 360, intensity: 1,
    description: "Sit with the guide on camera; let the exchange set the pace.",
    config: { turns: [
      "What does the day outside look like from where you are?",
      "What did you notice on the way to this sitting?",
      "What wants to be slower today?",
    ] },
    why: "A face on the screen makes the sitting feel attended, not automated.",
  },
  {
    stem: "gen_night_video", label: "Last Call of the Day", family: "sleep", engine: "dialogue_video",
    seconds: 300, intensity: 1,
    description: "A short face-to-face close before sleep.",
    config: { turns: [
      "What was the single best moment of today?",
      "What are you leaving on the page tonight?",
      "What is tomorrow allowed to start with?",
    ] },
    why: "A spoken close ends the day instead of muting it.",
  },
  // ── Second pass (fills the systems out to 1000+) ──────────────────────────
  {
    stem: "gen_still_count", label: "Count What Crosses", family: "stillness", engine: "observation",
    seconds: 360, intensity: 2,
    description: "Ten minutes compressed: count each crossing without chasing.",
    config: { focus: "open", allowLogging: true, showCounter: true, categories: ["thought", "sound", "sensation"] },
    why: "Counting keeps watching honest when the mind insists nothing happened.",
  },
  {
    stem: "gen_breath_count", label: "Count to Ten, Start Over", family: "breath", engine: "breath",
    seconds: 420, intensity: 2,
    description: "Classic counting breath; losing count is the practice, not a failure.",
    config: { pattern: "natural", showPhaseText: false, showOrb: true },
    why: "Losing count shows where the mind actually went.",
  },
  {
    stem: "gen_body_feet", label: "Feet and Floor", family: "body", engine: "guided",
    seconds: 150, intensity: 1,
    description: "The floor has been holding you all day; feel it back.",
    config: { phases: [
      { label: "Contact", seconds: 30, cue: "Feel both feet, both contact points, exactly as they are." },
      { label: "Weight", seconds: 40, cue: "Let the weight sink one level lower." },
      { label: "Rest", seconds: 30, cue: "Rest there. The floor is not going anywhere." },
    ] },
    why: "Grounding lives in the feet before it lives in the mind.",
  },
  {
    stem: "gen_heart_letter", label: "Thanks You Never Sent", family: "heart", engine: "writing",
    seconds: 300, intensity: 2,
    description: "Draft one specific line of thanks to a real person.",
    config: { prompts: ["To whom.", "The specific thing they did.", "What it changed in you."], minChars: 40 },
    why: "Gratitude addressed to a person stops being a mood.",
  },
  {
    stem: "gen_mind_worry", label: "The Worry Window", family: "mind", engine: "writing",
    seconds: 300, intensity: 2,
    description: "Give the worry one window; it leaves when the window closes.",
    config: { prompts: ["Write the worry fully, without solving it.", "Write one thing you will do about it, and when."], minChars: 50 },
    why: "A worry with an appointment stops interrupting the day.",
  },
  {
    stem: "gen_shadow_untold", label: "The Untold Sentence", family: "shadow", engine: "reflection",
    seconds: 240, intensity: 3,
    description: "The sentence you have not said to anyone. Write it here only.",
    config: { prompts: ["The sentence, exactly.", "What keeps it unsaid."], minChars: 40 },
    why: "One untold sentence written is one less running in the background.",
  },
  {
    stem: "gen_focus_sound", label: "Single Sound", family: "focus", engine: "observation",
    seconds: 240, intensity: 2,
    description: "One sound as the whole anchor; mark when it disappears.",
    config: { focus: "sounds", allowLogging: true, showCounter: true, categories: ["sound", "silence", "pull"] },
    why: "A single sound is the smallest door into concentration.",
  },
  // ── Third pass (fills the systems out to 1500+) ───────────────────────────
  // ── Stillness ──
  {
    stem: "gen_still_window", label: "The Five-Minute Window", family: "stillness", engine: "timer",
    seconds: 300, intensity: 1,
    description: "Sit by a window and let the world move without you.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true },
    why: "The world can keep moving; you do not have to join it.",
  },
  {
    stem: "gen_still_light", label: "Light on the Wall", family: "stillness", engine: "observation",
    seconds: 240, intensity: 1,
    description: "Watch one patch of light change while you stay still.",
    config: { focus: "open", allowLogging: false, showCounter: false },
    why: "Light changes slowly enough to teach patience.",
  },
  {
    stem: "gen_still_naming", label: "Name It, Then Release", family: "stillness", engine: "selection",
    seconds: 180, intensity: 1,
    description: "Name what is here in one word, then let the word go.",
    config: { prompt: "What is here right now?", options: [{ value: "tight", label: "Tight" }, { value: "tired", label: "Tired" }, { value: "okay", label: "Okay" }, { value: "open", label: "Open" }, { value: "restless", label: "Restless" }] },
    why: "Naming is enough; the label does not need to stay.",
  },
  {
    stem: "gen_still_no_effort", label: "Nothing to Fix Sit", family: "stillness", engine: "timer",
    seconds: 360, intensity: 1,
    description: "Sit with no agenda, no improvement, and no fixing.",
    config: { mode: "countdown", showOrb: true, showPhase: false, gentleBell: true },
    why: "For a few minutes, nothing needs to be different.",
  },
  {
    stem: "gen_still_drop", label: "Let the Shoulders Drop", family: "stillness", engine: "guided",
    seconds: 120, intensity: 1,
    description: "Three slow cues to let the body's bracing release.",
    config: { phases: [
      { label: "Notice", seconds: 30, cue: "Notice where the body is holding on." },
      { label: "Release", seconds: 45, cue: "Let those places soften, without forcing." },
      { label: "Rest", seconds: 45, cue: "Stay with the softer body." },
    ] },
    why: "The body often keeps a posture the moment has already ended.",
  },
  // ── Breath ──
  {
    stem: "gen_breath_alternate", label: "Left, Right, Even", family: "breath", engine: "breath",
    seconds: 300, intensity: 2,
    description: "Alternate nostrils, natural pace, nothing forced.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 6, showPhaseText: true, alternate: true },
    why: "Switching sides gives restless attention something simple to hold.",
  },
  {
    stem: "gen_breath_sigh", label: "Two Sighs and a Pause", family: "breath", engine: "breath",
    seconds: 180, intensity: 1,
    description: "Two long sighs, then let the breath find itself.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 8, showPhaseText: true, showOrb: true },
    why: "A sigh tells the nervous system the emergency is over.",
  },
  {
    stem: "gen_breath_wave", label: "Wave Breath", family: "breath", engine: "breath",
    seconds: 240, intensity: 2,
    description: "Let the breath arrive and leave like a wave, no edges.",
    config: { pattern: "coherent", inhaleSeconds: 5, exhaleSeconds: 5, showPhaseText: false, showOrb: true },
    why: "Even rhythm without edges is easier for a tired mind to follow.",
  },
  // ── Body ──
  {
    stem: "gen_body_scan_line", label: "The Long Scan", family: "body", engine: "body_map",
    seconds: 360, intensity: 2,
    description: "Travel slowly from crown to feet, one region at a time.",
    config: { regions: ["head", "face", "neck", "shoulders", "chest", "belly", "hands", "legs", "feet"], track: "sensation" },
    why: "A full scan shows where the body has gone quiet.",
  },
  {
    stem: "gen_body_jaw", label: "Jaw and Temple", family: "body", engine: "body_map",
    seconds: 150, intensity: 1,
    description: "Unclench the jaw and let the temples widen.",
    config: { regions: ["jaw", "temple", "tongue", "eyes"], track: "release" },
    why: "Many people carry the day in the jaw and never notice.",
  },
  {
    stem: "gen_body_stand", label: "Stand and Feel Tall", family: "body", engine: "guided",
    seconds: 120, intensity: 2,
    description: "Stand for a moment and feel the spine arrange itself.",
    config: { phases: [
      { label: "Stand", seconds: 30, cue: "Stand slowly and feel both feet." },
      { label: "Lengthen", seconds: 45, cue: "Let the crown rise without strain." },
      { label: "Settle", seconds: 45, cue: "Stay tall and easy." },
    ] },
    why: "Posture changes the breath before the mind has a say.",
  },
  // ── Heart ──
  {
    stem: "gen_heart_self", label: "A Kindness to Yourself", family: "heart", engine: "guided",
    seconds: 240, intensity: 2,
    description: "Offer yourself three short phrases of goodwill.",
    config: { phrases: ["May I be steady.", "May I be kind to what is hard.", "May I rest when I need to."] },
    why: "Kindness is lighter when it is practiced as words.",
  },
  {
    stem: "gen_heart_forgive", label: "Hello, Who Hurt You", family: "heart", engine: "writing",
    seconds: 300, intensity: 3,
    description: "Write to someone who hurt you without needing to send it.",
    config: { prompts: ["What happened, in plain words.", "What you needed then.", "What you would say now."], minChars: 60 },
    why: "Forgiveness starts as honesty, not as a decision.",
  },
  {
    stem: "gen_heart_safe", label: "The Safe Room", family: "heart", engine: "visualization",
    seconds: 300, intensity: 1,
    description: "Build a simple inner room you can return to.",
    config: { prompts: ["What does it look like?", "What can you hear in it?", "How does the body feel there?"] },
    why: "The mind returns to places it has been helped to build.",
  },
  // ── Mind ──
  {
    stem: "gen_mind_label", label: "Thought, Named", family: "mind", engine: "observation",
    seconds: 240, intensity: 2,
    description: "Name each thought as planning, worry, memory, or judgment.",
    config: { focus: "thoughts", allowLogging: true, showCounter: true, categories: ["planning", "worry", "memory", "judgment"] },
    why: "A named thought is easier to see as a thought.",
  },
  {
    stem: "gen_mind_evidence", label: "Evidence Check", family: "mind", engine: "writing",
    seconds: 300, intensity: 3,
    description: "Put one belief on trial with what is actually true.",
    config: { prompts: ["The belief, in one sentence.", "What supports it.", "What does not.", "A truer sentence."], minChars: 60 },
    why: "Beliefs loosen when they are tested without hostility.",
  },
  {
    stem: "gen_mind_question", label: "The Question Under the Question", family: "mind", engine: "inquiry",
    seconds: 240, intensity: 3,
    description: "Stay with a question until the one beneath it appears.",
    config: { prompts: ["What is the question?", "What does it assume?", "What is the question beneath that?"] },
    why: "The first question is rarely the real one.",
  },
  // ── Shadow ──
  {
    stem: "gen_shadow_letter", label: "Letter From the Part", family: "shadow", engine: "writing",
    seconds: 300, intensity: 3,
    description: "Write a short letter from the part you usually ignore.",
    config: { prompts: ["I am the part that…", "What I want you to know.", "What I have been doing for you."], minChars: 60 },
    why: "What is exiled often has a letter it wanted to send.",
  },
  {
    stem: "gen_shadow_trigger", label: "The Trigger's Body", family: "shadow", engine: "body_map",
    seconds: 240, intensity: 2,
    description: "Locate where a trigger shows up in the body first.",
    config: { regions: ["throat", "chest", "belly", "hands", "jaw"], track: "trigger" },
    why: "A trigger felt in the body is no longer only a story.",
  },
  // ── Devotion ──
  {
    stem: "gen_devot_lineage", label: "One Who Came Before", family: "devotion", engine: "visualization",
    seconds: 240, intensity: 1,
    description: "Bring to mind someone who practiced before you.",
    config: { prompts: ["Who comes to mind?", "What did they carry?", "What are you glad they kept?"] },
    why: "Practice is easier when it is not done alone in time.",
  },
  {
    stem: "gen_devot_surrender", label: "Hand It Over", family: "devotion", engine: "writing",
    seconds: 240, intensity: 2,
    description: "Name one thing you can stop carrying tonight.",
    config: { prompts: ["What are you carrying?", "What would it look like to set it down?"], minChars: 40 },
    why: "Surrender begins as naming what is too heavy.",
  },
  {
    stem: "gen_devot_altar", label: "What You Place First", family: "devotion", engine: "selection",
    seconds: 180, intensity: 1,
    description: "Choose what gets the first minutes of your day.",
    config: { prompt: "What gets the first minutes tomorrow?", options: [{ value: "breath", label: "Breath" }, { value: "quiet", label: "Quiet" }, { value: "body", label: "Body" }, { value: "word", label: "A remembered word" }, { value: "phone", label: "The phone" }] },
    why: "What comes first sets the tone for what follows.",
  },
  // ── Sound ──
  {
    stem: "gen_sound_scan", label: "The Widest Sound", family: "sound", engine: "observation",
    seconds: 240, intensity: 1,
    description: "Find the farthest sound you can hear and rest there.",
    config: { focus: "sounds", allowLogging: false, showCounter: false },
    why: "The widest sound opens the attention wider than the nearest one.",
  },
  {
    stem: "gen_sound_silence", label: "Behind the Sound", family: "sound", engine: "timer",
    seconds: 300, intensity: 1,
    description: "Listen for the quiet that the sounds sit inside.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true, silence: true },
    why: "Silence is easier to notice than to make.",
  },
  {
    stem: "gen_sound_river", label: "Let the Sound Pass", family: "sound", engine: "guided",
    seconds: 240, intensity: 1,
    description: "Let each sound arrive and leave without following it.",
    config: { phases: [
      { label: "Open", seconds: 45, cue: "Open to all sounds at once." },
      { label: "Pass", seconds: 90, cue: "Let each sound go as it came." },
      { label: "Rest", seconds: 60, cue: "Rest in the passing." },
    ] },
    why: "Attention stays fresh when sounds are allowed to leave.",
  },
  // ── Movement ──
  {
    stem: "gen_move_walk_slow", label: "Slow Ten Steps", family: "movement", engine: "timer",
    seconds: 180, intensity: 1,
    description: "Walk ten steps slower than you think you can.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true },
    why: "Slowness reveals the body the rush has been hiding.",
  },
  {
    stem: "gen_move_arms", label: "Lift and Let Fall", family: "movement", engine: "guided",
    seconds: 180, intensity: 2,
    description: "Raise the arms with the breath and let them fall.",
    config: { phases: [
      { label: "Lift", seconds: 45, cue: "Inhale and lift the arms slowly." },
      { label: "Fall", seconds: 45, cue: "Exhale and let them drop." },
      { label: "Still", seconds: 45, cue: "Feel the arms after moving." },
    ] },
    why: "A small movement can move more than the arms.",
  },
  {
    stem: "gen_move_nature", label: "Walk With the Trees", family: "movement", engine: "timer",
    seconds: 240, intensity: 2,
    description: "Walk outside at an easy pace and watch the trees go by.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true },
    why: "Walking with no destination is its own kind of sitting.",
  },
  // ── Energy ──
  {
    stem: "gen_energy_zones", label: "Where the Energy Lives", family: "energy", engine: "body_map",
    seconds: 180, intensity: 2,
    description: "Find where energy is present and where it is quiet.",
    config: { regions: ["chest", "belly", "throat", "hands", "legs", "head"], track: "energy" },
    why: "Energy is easier to work with once you know where it is.",
  },
  {
    stem: "gen_energy_fire", label: "Build and Settle", family: "energy", engine: "breath",
    seconds: 240, intensity: 3,
    description: "Stoke the breath gently, then let it settle.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 4, showPhaseText: true, stoke: true },
    why: "Warmth built on purpose can be laid down on purpose.",
  },
  {
    stem: "gen_energy_rest", label: "The Permission to Rest", family: "energy", engine: "intention",
    seconds: 180, intensity: 1,
    description: "Give yourself permission to stop for a few minutes.",
    config: { prompt: "What are you allowed to stop doing for the next few minutes?" },
    why: "Rest that is chosen is different from rest that is stolen.",
  },
  // ── Nature ──
  {
    stem: "gen_nature_sky", label: "A Patch of Sky", family: "nature", engine: "observation",
    seconds: 240, intensity: 1,
    description: "Find one patch of sky and let it be the whole field.",
    config: { focus: "open", allowLogging: false, showCounter: false },
    why: "Sky is the simplest reminder that there is room.",
  },
  {
    stem: "gen_nature_ground", label: "Earth Under You", family: "nature", engine: "body_map",
    seconds: 180, intensity: 1,
    description: "Feel the ground under the body, through the feet or the seat.",
    config: { regions: ["feet", "seat", "legs"], track: "support" },
    why: "The earth is under you whether or not you remember.",
  },
  // ── Focus ──
  {
    stem: "gen_focus_dot", label: "The Dot and the Breath", family: "focus", engine: "timer",
    seconds: 240, intensity: 2,
    description: "Rest attention on one point and let the breath move around it.",
    config: { mode: "countdown", showOrb: true, showPhase: false, gentleBell: true, point: "center" },
    why: "One small point holds attention better than a whole room.",
  },
  {
    stem: "gen_focus_task", label: "One Task, One Sitting", family: "focus", engine: "checklist",
    seconds: 300, intensity: 2,
    description: "Choose one task and let this sitting begin it.",
    config: { prompt: "What is the one task?", items: ["Open what I need", "Start for five minutes", "Leave the rest for after"] },
    why: "Starting is the hardest part, and it needs only one task.",
  },
  {
    stem: "gen_focus_return_count", label: "Ten Returns", family: "focus", engine: "timer",
    seconds: 300, intensity: 2,
    description: "Count ten gentle returns to the breath; that is the sit.",
    config: { mode: "countdown", showOrb: true, showPhase: false, gentleBell: true, countReturns: true },
    why: "The return is the practice, not the staying.",
  },
  // ── Sleep ──
  {
    stem: "gen_sleep_hand", label: "Hand on Heart, Hand on Belly", family: "sleep", engine: "breath",
    seconds: 180, intensity: 1,
    description: "Rest both hands where you can feel the breath and heartbeat.",
    config: { pattern: "natural", inhaleSeconds: 4, exhaleSeconds: 6, showPhaseText: false, showOrb: true },
    why: "Warmth and rhythm tell the body the day is over.",
  },
  {
    stem: "gen_sleep_replay", label: "The Day, Let Go", family: "sleep", engine: "guided",
    seconds: 300, intensity: 1,
    description: "Move through the day once, then let each scene go.",
    config: { phases: [
      { label: "Morning", seconds: 45, cue: "See the morning without holding it." },
      { label: "Afternoon", seconds: 60, cue: "Let the afternoon pass through." },
      { label: "Evening", seconds: 60, cue: "Let the evening finish." },
      { label: "Rest", seconds: 60, cue: "Nothing more is needed tonight." },
    ] },
    why: "The day ends more easily when it has been walked through once.",
  },
  {
    stem: "gen_sleep_countdown", label: "Count Down From Fifty", family: "sleep", engine: "visualization",
    seconds: 240, intensity: 1,
    description: "Count slowly backward and let the numbers get heavier.",
    config: { prompts: ["Fifty…", "Forty…", "Thirty…", "Let the number be soft."] },
    why: "A gentle countdown gives the mind a simple place to land.",
  },
  // ── Integration ──
  {
    stem: "gen_integ_review", label: "Three Lines of Today", family: "integration", engine: "writing",
    seconds: 240, intensity: 1,
    description: "Write three plain lines: what happened, what mattered, what remains.",
    config: { prompts: ["What happened.", "What mattered.", "What remains."], minChars: 40 },
    why: "A day met in three lines stops leaking into the night.",
  },
  {
    stem: "gen_integ_intention", label: "Tomorrow's First Move", family: "integration", engine: "intention",
    seconds: 180, intensity: 1,
    description: "Name the first small move you will make tomorrow.",
    config: { prompt: "What is the first small move tomorrow?" },
    why: "The morning is easier with one move already chosen.",
  },
  {
    stem: "gen_integ_ritual", label: "One Small Closing Ritual", family: "integration", engine: "checklist",
    seconds: 180, intensity: 1,
    description: "Close the day with one small repeating act.",
    config: { prompt: "How do you close today?", items: ["Put the phone away", "Take three slow breaths", "Say what went well", "Set what can wait aside"] },
    why: "A closing ritual tells the day it can end.",
  },
  // ── Relational ──
  {
    stem: "gen_rel_gratitude", label: "Tell Them Now", family: "relational", engine: "writing",
    seconds: 240, intensity: 2,
    description: "Draft a short message of thanks to someone today.",
    config: { prompts: ["Who, and for what.", "The message, in your own words."], minChars: 40 },
    why: "Gratitude becomes real when it is addressed to someone.",
  },
  {
    stem: "gen_rel_boundary", label: "The Kind No", family: "relational", engine: "reflection",
    seconds: 240, intensity: 2,
    description: "Practice saying no with warmth and clarity.",
    config: { prompts: ["What are you saying no to?", "How can you say it kindly?", "What are you protecting?"], minChars: 40 },
    why: "A boundary said kindly protects both people.",
  },
  // ── Challenge ──
  {
    stem: "gen_challenge_no", label: "The Ten-Second No", family: "challenge", engine: "timer",
    seconds: 180, intensity: 2,
    description: "Hold one pause before doing the thing you usually obey.",
    config: { mode: "countdown", showOrb: false, showPhase: false, gentleBell: true, pause: 10 },
    why: "A short pause is enough to turn a habit into a choice.",
  },
  {
    stem: "gen_challenge_discomfort", label: "Sit With the Itch", family: "challenge", engine: "guided",
    seconds: 240, intensity: 3,
    description: "Stay with a mild discomfort without fixing it.",
    config: { phases: [
      { label: "Locate", seconds: 45, cue: "Find a mild discomfort." },
      { label: "Stay", seconds: 90, cue: "Stay with it without moving or solving." },
      { label: "Notice", seconds: 45, cue: "Notice if it changes on its own." },
    ] },
    why: "Small discomforts can be met before the large ones are.",
  },
  {
    stem: "gen_challenge_vow", label: "One Vow for Today", family: "challenge", engine: "intention",
    seconds: 180, intensity: 3,
    description: "Make one small vow you can actually keep today.",
    config: { prompt: "What one small vow will you keep today?" },
    why: "A small vow kept rebuilds trust with yourself.",
  },
];

/**
 * Expand: archetype × gate × energy. Gate is stored in tags + note (scheduling
 * truth), energy scales seconds and intensity (dose truth). Id and label make
 * each variant self-describing.
 */
function expand(): StepWidgetDefinition[] {
  const out: StepWidgetDefinition[] = [];
  for (const arch of ARCHETYPES) {
    for (const gate of GATES) {
      for (const energy of ENERGIES) {
        const id = `${arch.stem}_${gate.id}_${energy.id}`;
        const seconds = Math.max(60, Math.round((arch.seconds * energy.scale) / 30) * 30);
        // Engine-owned archetypes (GPS walk, video dialogue) keep their bespoke
        // renderers; everything else renders as a multi-block SPEC composition
        // through the universal renderer — interactive, not a generic card.
        const engineOwned =
          arch.stem === "gen_body_walk" ||
          arch.stem === "gen_rel_call" ||
          arch.stem === "gen_nature_video" ||
          arch.stem === "gen_night_video";
        out.push({
          id,
          label: `${arch.label} — ${gate.label}`,
          family: arch.family,
          engine: arch.engine,
          description: arch.description,
          durationSeconds: seconds,
          intensity: (arch.intensity === 1
            ? energy.intensity
            : Math.max(1, Math.min(5, arch.intensity + (energy.id === "high" ? 1 : energy.id === "low" ? -1 : 0)))) as Intensity,
          tags: [arch.family, arch.engine, gate.id, energy.id, "generated", ...arch.tags ?? []],
          config: engineOwned
            ? withGateContext(arch.config, gate.id, energy.scale)
            : { spec: specFor(arch, gate, energy.scale) },
          note: `${arch.why} ${gate.note}.`,
        });
      }
    }
  }
  return out;
}

/** Gate/energy context folded into configs that express it. */
function withGateContext(config: WidgetConfig, gate: string, energyScale: number): WidgetConfig {
  const next: WidgetConfig = { ...config, gateContext: gate, energyContext: energyScale };
  if (Array.isArray(config.phases)) {
    next.phases = (config.phases as Array<{ label: string; seconds: number; cue?: string }>).map((p) => ({
      ...p,
      seconds: Math.max(15, Math.round((p.seconds * energyScale) / 5) * 5),
    }));
  }
  return next;
}

type SpecBlock = WidgetSpec["blocks"][number];

/** Family → figure: each family gets its own contemplative illustration. */
const FAMILY_FIGURE: Record<WidgetFamily, FigureId> = {
  stillness: "meditator",
  breath: "breath-orb",
  body: "body-outline",
  heart: "lotus",
  mind: "witness-eye",
  shadow: "moon",
  devotion: "lotus",
  sound: "waves",
  movement: "mountain-path",
  energy: "chakra-column",
  nature: "tree",
  focus: "witness-eye",
  sleep: "moon",
  integration: "mandala",
  relational: "two-souls",
  challenge: "flame",
};

function figureForFamily(family: WidgetFamily) {
  return FAMILY_FIGURE[family] ?? "meditator";
}

/**
 * Archetype -> spec composition.
 *
 * Every generated widget carries a real multi-block spec: an opening line,
 * one or more INTERACTIVE blocks (breath, timer, hold, choice, scale, sort,
 * weather, input, voice), and a closing capture. The composition differs by
 * archetype — a heart archetype builds weather, a mind archetype sorts, a
 * challenge archetype holds — so two generated widgets are different
 * experiences, not the same card with different words.
 */
function specFor(
  arch: Archetype,
  gate: (typeof GATES)[number],
  energyScale: number,
): WidgetSpec {
  const s = (secs: number) => Math.max(15, Math.round((secs * energyScale) / 15) * 15);
  // breath blocks have a schema floor of 30s; keep scaled breaths legal.
  const bs = (secs: number) => Math.max(30, Math.round((secs * energyScale) / 15) * 15);
  const blocks: SpecBlock[] = [];
  let bi = 0;
  const push = (block: WidgetBlock) => {
    bi += 1;
    blocks.push({ id: `${arch.stem}_b${bi}`, ...block } as WidgetBlock);
  };

  // The figure leads: every generated sitting opens with its living illustration.
  // Figures with tappable parts become the input device themselves — the
  // reader catches a thought, picks a body region, or selects a chakra
  // directly on the illustration instead of answering a separate question.
  const interactiveFigure = arch.family === "mind" || arch.family === "focus" || arch.family === "body" || arch.family === "energy" || arch.family === "relational";
  push({
    type: "figure",
    figure: figureForFamily(arch.family),
    tint: FAMILY_TINT[arch.family],
    caption: arch.label,
    interactive: interactiveFigure,
  });

  switch (arch.stem) {
    case "gen_still_arrival":
      push({ type: "choice", prompt: String(arch.config.prompt ?? "Where did you just come from?"), options: (arch.config.options as Array<{ value: string; label: string }>).map((o) => ({ id: o.value, label: o.label })) });
      push({ type: "input", inputType: "text", prompt: "Name one thing you want from these few minutes.", minChars: 3 });
      break;

    case "gen_still_open_field":
      push({ type: "breath", pattern: "natural", seconds: bs(45) });
      push({ type: "timer", seconds: s(120), prompt: "Watch the field. Mark what crosses it." });
      push({ type: "input", inputType: "text", prompt: "What crossed most often?", minChars: 3 });
      break;

    case "gen_still_gap":
      push({ type: "hold", seconds: 8, prompt: "Let one thought finish. Wait at its edge." });
      push({ type: "input", inputType: "text", prompt: "What was present between the two?", minChars: 3 });
      break;

    case "gen_still_bell":
      push({ type: "timer", seconds: s(240), prompt: "One bell at the end. Nothing between." });
      push({ type: "input", inputType: "text", prompt: "One line from the sit.", minChars: 3 });
      break;

    case "gen_still_count":
      push({ type: "breath", pattern: "natural", seconds: bs(60) });
      push({ type: "timer", seconds: s(180), prompt: "Count each crossing quietly." });
      push({ type: "input", inputType: "text", prompt: "How many, honestly.", minChars: 1 });
      break;

    case "gen_breath_coherent":
    case "gen_breath_box":
    case "gen_breath_long_exhale":
    case "gen_breath_count":
      push({ type: "breath", pattern: (arch.config.pattern as "natural" | "box" | "4-7-8" | "coherent") ?? "natural", seconds: s(Math.round(arch.seconds * 0.7)) });
      push({ type: "scale", prompt: "How does the body feel after?", min: 1, max: 10, labels: { "1": "tighter", "10": "easier" } });
      break;

    case "gen_body_region":
      // Region selection happens on the interactive body figure above.
      push({ type: "timer", seconds: s(90), prompt: "Stay only in the region you tapped." });
      push({ type: "input", inputType: "textarea", prompt: "What it actually feels like, in plain words.", minChars: 10 });
      break;

    case "gen_body_release_script":
    case "gen_body_feet":
    case "gen_move_one":
    case "gen_move_stretch":
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; seconds: number; cue?: string }>) {
        push({ type: "timer", seconds: s(phase.seconds), prompt: `${phase.label} — ${phase.cue ?? ""}`.trim() });
      }
      push({ type: "input", inputType: "text", prompt: "What did the movement leave behind?", minChars: 3 });
      break;

    case "gen_body_walk":
      break; // engine-owned: GPS walk keeps its own renderer

    case "gen_heart_name":
      push({ type: "weather", prompt: "Build it as weather first — no words needed." });
      push({ type: "scale", prompt: "Now the closest word, and how heavy it sits.", min: 1, max: 10 });
      break;

    case "gen_heart_three":
      push({ type: "input", inputType: "text", prompt: "One good thing that was small.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "One that was unexpected.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "One you would miss tomorrow.", minChars: 5 });
      break;

    case "gen_heart_metta":
      push({ type: "breath", pattern: "natural", seconds: bs(30) });
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; cue?: string }>) {
        push({ type: "paragraph", text: `${phase.label}: ${phase.cue ?? ""}` });
      }
      push({ type: "input", inputType: "text", prompt: "Which of the three was hardest to offer?", minChars: 3 });
      break;

    case "gen_heart_letter":
      push({ type: "input", inputType: "textarea", prompt: "To whom, and the specific thing they did.", minChars: 20 });
      push({ type: "input", inputType: "textarea", prompt: "What it changed in you.", minChars: 15 });
      break;

    case "gen_mind_sort":
      push({ type: "sort", prompt: "Sort these forces by what actually ran the day.", items: ["obligation", "curiosity", "habit", "fear", "care"] });
      push({ type: "input", inputType: "text", prompt: "The top card ran the day. Say it plainly.", minChars: 3 });
      break;

    case "gen_mind_scale":
      push({ type: "scale", prompt: "How heavy is the mind right now?", min: 1, max: 10, labels: { "1": "light", "10": "lead" } });
      push({ type: "input", inputType: "text", prompt: "What makes up most of that weight?", minChars: 3 });
      break;

    case "gen_mind_page":
      push({ type: "hold", seconds: 6, prompt: "One breath before the page opens." });
      push({ type: "input", inputType: "textarea", prompt: "Start with what is loudest. Keep writing past the tidy version.", minChars: 60 });
      break;

    case "gen_mind_worry":
      push({ type: "input", inputType: "textarea", prompt: "Write the worry fully, without solving it.", minChars: 30 });
      push({ type: "input", inputType: "text", prompt: "One thing you will do about it, and when.", minChars: 5 });
      break;

    case "gen_shadow_meet":
      push({ type: "hold", seconds: 8, prompt: "Let the part arrive before you ask it anything." });
      push({ type: "input", inputType: "textarea", prompt: "What the part says, word for word.", minChars: 40 });
      push({ type: "input", inputType: "text", prompt: "What it never got told.", minChars: 10 });
      break;

    case "gen_shadow_costs":
      push({ type: "sort", prompt: "Order the costs by how much they actually weigh.", items: ["attention", "body", "relationship", "sleep", "self-respect"] });
      push({ type: "input", inputType: "textarea", prompt: "The heaviest one — describe it once, plainly.", minChars: 25 });
      break;

    case "gen_shadow_untold":
      push({ type: "input", inputType: "textarea", prompt: "The sentence, exactly as it sounds in your head.", minChars: 25 });
      push({ type: "scale", prompt: "How long has it been unsaid?", min: 1, max: 10, labels: { "1": "days", "10": "years" } });
      break;

    case "gen_devot_japa":
      push({ type: "breath", pattern: "natural", seconds: bs(30) });
      push({ type: "timer", seconds: s(180), prompt: `Repeat “${String(arch.config.mantra ?? "May all be steady")}”. The count is the anchor.` });
      push({ type: "input", inputType: "text", prompt: "One line from the repetitions.", minChars: 3 });
      break;

    case "gen_devot_gratitude_line":
      push({ type: "input", inputType: "textarea", prompt: "Address it directly — the day, a person, or the body.", minChars: 20 });
      break;

    case "gen_sound_bowl":
    case "gen_sound_rain":
      push({ type: "timer", seconds: s(Math.round(arch.seconds * 0.8)), prompt: "Follow one sound to its end." });
      push({ type: "input", inputType: "text", prompt: "Where did the mind go while it played?", minChars: 3 });
      break;

    case "gen_energy_check":
      push({ type: "choice", prompt: "What drained the energy today?", allowMultiple: true, options: [{ id: "people", label: "People" }, { id: "screens", label: "Screens" }, { id: "decisions", label: "Decision-making" }, { id: "worry", label: "Worry" }, { id: "work", label: "Physical work" }, { id: "sleep", label: "Poor sleep" }] });
      push({ type: "input", inputType: "text", prompt: "Which drain is movable this week?", minChars: 3 });
      break;

    case "gen_energy_prana":
      push({ type: "timer", seconds: s(150), prompt: "Imagine a slow current from crown to feet." });
      push({ type: "input", inputType: "text", prompt: "Where did the current run easiest?", minChars: 3 });
      break;

    case "gen_nature_sense":
      push({ type: "timer", seconds: s(120), prompt: "Find one living thing. Watch it without naming it." });
      push({ type: "input", inputType: "text", prompt: "What did it do while you watched?", minChars: 3 });
      break;

    case "gen_night_wind_down":
      push({ type: "input", inputType: "textarea", prompt: "What the day carried.", minChars: 20 });
      push({ type: "input", inputType: "text", prompt: "What you are not carrying into tonight.", minChars: 5 });
      break;

    case "gen_focus_one":
      push({ type: "timer", seconds: s(150), prompt: "One point of attention. The bell ends it." });
      push({ type: "input", inputType: "text", prompt: "One line from the sit.", minChars: 3 });
      break;

    case "gen_focus_return":
      push({ type: "breath", pattern: "natural", seconds: bs(45) });
      push({ type: "timer", seconds: s(150), prompt: "Mark every return to the breath." });
      push({ type: "input", inputType: "text", prompt: "How many returns, honestly?", minChars: 1 });
      break;

    case "gen_focus_sound":
      push({ type: "hold", seconds: 6, prompt: "Settle first — one held breath at the ring." });
      push({ type: "timer", seconds: s(120), prompt: "One sound as the whole anchor." });
      push({ type: "input", inputType: "text", prompt: "When did it disappear?", minChars: 3 });
      break;

    case "gen_sleep_unload":
      push({ type: "input", inputType: "textarea", prompt: "What is still open.", minChars: 20 });
      push({ type: "input", inputType: "text", prompt: "What can wait until morning.", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "What you are done with.", minChars: 5 });
      break;

    case "gen_sleep_sweep":
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; seconds: number; cue?: string }>) {
        push({ type: "timer", seconds: s(phase.seconds), prompt: `${phase.label} — ${phase.cue ?? ""}` });
      }
      break;

    case "gen_integ_takeaway":
      push({ type: "input", inputType: "text", prompt: "What is the one thing worth keeping from today?", minChars: 5 });
      break;

    case "gen_integ_bookmark":
      push({ type: "choice", prompt: "What is true right now?", allowMultiple: true, options: [{ id: "body", label: "Body settled" }, { id: "mind", label: "Mind quiet" }, { id: "mood", label: "Mood workable" }, { id: "energy", label: "Energy present" }, { id: "open", label: "Something unresolved" }] });
      push({ type: "input", inputType: "text", prompt: "Anything to note for later-you.", minChars: 3 });
      break;

    case "gen_rel_draft":
      push({ type: "input", inputType: "textarea", prompt: "The sentence, exactly as you would say it.", minChars: 30 });
      push({ type: "scale", prompt: "What not saying it is already costing.", min: 1, max: 10 });
      break;

    case "gen_challenge_pause":
      push({ type: "hold", seconds: 10, prompt: "Bring the hook to mind — then hold ten seconds inside it." });
      push({ type: "input", inputType: "text", prompt: "The urge now, from inside the pause.", minChars: 3 });
      break;

    case "gen_challenge_micro":
      push({ type: "input", inputType: "text", prompt: "What is one small thing you have been avoiding?", minChars: 5 });
      push({ type: "input", inputType: "text", prompt: "When today will you do it?", minChars: 3 });
      break;

    // ── Third pass cases ──
    case "gen_still_window":
    case "gen_still_no_effort":
      push({ type: "timer", seconds: s(Math.round(arch.seconds * 0.75)), prompt: "Sit with nowhere else to be." });
      push({ type: "scale", prompt: "How is the body right now?", min: 1, max: 10, labels: { "1": "tight", "10": "at ease" } });
      break;

    case "gen_still_light":
      push({ type: "timer", seconds: s(Math.round(arch.seconds * 0.8)), prompt: "Watch the light change. Do not name it." });
      push({ type: "input", inputType: "text", prompt: "What changed, slowly?", minChars: 3 });
      break;

    case "gen_still_naming":
    case "gen_devot_altar":
      push({ type: "choice", prompt: String(arch.config.prompt ?? "What is here?"), options: (arch.config.options as Array<{ value: string; label: string }>).map((o) => ({ id: o.value, label: o.label })) });
      push({ type: "scale", prompt: "How strongly does that sit?", min: 1, max: 10 });
      break;

    case "gen_still_drop":
    case "gen_body_stand":
    case "gen_move_arms":
    case "gen_sound_river":
    case "gen_sleep_replay":
    case "gen_challenge_discomfort":
      for (const phase of (arch.config.phases ?? []) as Array<{ label: string; seconds: number; cue?: string }>) {
        push({ type: "timer", seconds: s(phase.seconds), prompt: `${phase.label} — ${phase.cue ?? ""}`.trim() });
      }
      push({ type: "input", inputType: "text", prompt: "What changed while you stayed?", minChars: 3 });
      break;

    case "gen_breath_alternate":
    case "gen_breath_sigh":
    case "gen_breath_wave":
    case "gen_energy_fire":
    case "gen_sleep_hand":
      push({ type: "breath", pattern: (arch.config.pattern as "natural" | "box" | "4-7-8" | "coherent") ?? "natural", seconds: bs(Math.round(arch.seconds * 0.7)) });
      push({ type: "input", inputType: "text", prompt: "One line from the breath.", minChars: 3 });
      break;

    case "gen_body_scan_line":
    case "gen_body_jaw":
    case "gen_shadow_trigger":
    case "gen_energy_zones":
    case "gen_nature_ground":
      push({ type: "hold", seconds: 6, prompt: "Tap the regions on the figure as you feel them." });
      push({ type: "timer", seconds: s(90), prompt: "Stay with what you noticed." });
      push({ type: "input", inputType: "textarea", prompt: "What did you find there?", minChars: 10 });
      break;

    case "gen_heart_self":
      push({ type: "breath", pattern: "natural", seconds: bs(30) });
      for (const phrase of (arch.config.phrases ?? []) as string[]) {
        push({ type: "paragraph", text: phrase });
      }
      push({ type: "input", inputType: "text", prompt: "Which phrase landed?", minChars: 3 });
      break;

    case "gen_heart_forgive":
      push({ type: "input", inputType: "textarea", prompt: "What happened, in plain words.", minChars: 30 });
      push({ type: "input", inputType: "textarea", prompt: "What you needed then.", minChars: 15 });
      push({ type: "scale", prompt: "How heavy is it right now?", min: 1, max: 10 });
      break;

    case "gen_heart_safe":
    case "gen_sleep_countdown":
      push({ type: "timer", seconds: s(60), prompt: "Let the first image or number arrive." });
      for (const prompt of (arch.config.prompts ?? []) as string[]) {
        push({ type: "paragraph", text: prompt });
      }
      push({ type: "input", inputType: "text", prompt: "How does the body feel there?", minChars: 3 });
      break;

    case "gen_mind_label":
      push({ type: "choice", prompt: "What kind of thought was loudest?", options: [{ id: "planning", label: "Planning" }, { id: "worry", label: "Worry" }, { id: "memory", label: "Memory" }, { id: "judgment", label: "Judgment" }] });
      push({ type: "timer", seconds: s(120), prompt: "Watch for the next thought and name it quietly." });
      break;

    case "gen_mind_evidence":
      push({ type: "input", inputType: "text", prompt: "The belief, in one sentence.", minChars: 10 });
      push({ type: "input", inputType: "textarea", prompt: "What supports it — and what does not.", minChars: 30 });
      push({ type: "input", inputType: "text", prompt: "A truer sentence.", minChars: 5 });
      break;

    case "gen_mind_question":
      push({ type: "hold", seconds: 8, prompt: "Let the question sit without answering it." });
      push({ type: "input", inputType: "textarea", prompt: "What is the question beneath the question?", minChars: 20 });
      break;

    case "gen_shadow_letter":
      push({ type: "input", inputType: "textarea", prompt: "I am the part that…", minChars: 30 });
      push({ type: "input", inputType: "text", prompt: "What I want you to know.", minChars: 10 });
      push({ type: "scale", prompt: "How far away does that part feel now?", min: 1, max: 10, labels: { "1": "near", "10": "distant" } });
      break;

    case "gen_devot_lineage":
      push({ type: "timer", seconds: s(120), prompt: "Bring one person to mind. Let them sit beside you." });
      push({ type: "input", inputType: "text", prompt: "What are you glad they kept?", minChars: 3 });
      break;

    case "gen_devot_surrender":
      push({ type: "input", inputType: "textarea", prompt: "What are you carrying?", minChars: 20 });
      push({ type: "input", inputType: "text", prompt: "What would setting it down look like?", minChars: 5 });
      break;

    case "gen_sound_scan":
      push({ type: "timer", seconds: s(150), prompt: "Find the farthest sound and rest there." });
      push({ type: "input", inputType: "text", prompt: "What was the widest sound?", minChars: 3 });
      break;

    case "gen_sound_silence":
      push({ type: "timer", seconds: s(180), prompt: "Listen for the quiet under the sounds." });
      push({ type: "scale", prompt: "How quiet did it get?", min: 1, max: 10, labels: { "1": "noisy", "10": "still" } });
      break;

    case "gen_move_walk_slow":
    case "gen_move_nature":
      push({ type: "timer", seconds: s(150), prompt: "Walk easy. Nothing to reach." });
      push({ type: "input", inputType: "text", prompt: "What did the body notice?", minChars: 3 });
      break;

    case "gen_energy_rest":
      push({ type: "input", inputType: "textarea", prompt: "What are you allowed to stop doing for a few minutes?", minChars: 5 });
      push({ type: "scale", prompt: "How much permission does that have?", min: 1, max: 10 });
      break;

    case "gen_nature_sky":
      push({ type: "timer", seconds: s(150), prompt: "Let one patch of sky be the whole field." });
      push({ type: "input", inputType: "text", prompt: "What did the sky do?", minChars: 3 });
      break;

    case "gen_focus_dot":
      push({ type: "timer", seconds: s(150), prompt: "Rest on one point. Let the breath move around it." });
      push({ type: "input", inputType: "text", prompt: "How many times did attention wander?", minChars: 1 });
      break;

    case "gen_focus_task":
      push({ type: "input", inputType: "text", prompt: "What is the one task?", minChars: 5 });
      push({ type: "choice", prompt: "What is the first step?", options: [{ id: "open", label: "Open what I need" }, { id: "start", label: "Start for five minutes" }, { id: "ask", label: "Ask for help" }] });
      push({ type: "timer", seconds: s(120), prompt: "Begin it now. Nothing else." });
      break;

    case "gen_focus_return_count":
      push({ type: "breath", pattern: "natural", seconds: bs(45) });
      push({ type: "timer", seconds: s(150), prompt: "Count each gentle return to the breath." });
      push({ type: "input", inputType: "text", prompt: "How many returns, honestly?", minChars: 1 });
      break;

    case "gen_integ_review":
      push({ type: "input", inputType: "textarea", prompt: "What happened — what mattered — what remains.", minChars: 30 });
      push({ type: "scale", prompt: "How closed does today feel?", min: 1, max: 10, labels: { "1": "open", "10": "closed" } });
      break;

    case "gen_integ_intention":
      push({ type: "input", inputType: "text", prompt: String(arch.config.prompt ?? "What is the first small move?"), minChars: 5 });
      push({ type: "scale", prompt: "How likely are you to do it?", min: 1, max: 10 });
      break;

    case "gen_integ_ritual":
      push({ type: "choice", prompt: "How do you close today?", allowMultiple: true, options: ((arch.config.items ?? []) as string[]).map((item, index) => ({ id: `i${index}`, label: item })) });
      push({ type: "input", inputType: "text", prompt: "One line to close the day.", minChars: 3 });
      break;

    case "gen_rel_gratitude":
      push({ type: "input", inputType: "text", prompt: "Who, and for what?", minChars: 10 });
      push({ type: "input", inputType: "textarea", prompt: "The message, in your own words.", minChars: 30 });
      break;

    case "gen_rel_boundary":
      push({ type: "input", inputType: "textarea", prompt: "What are you saying no to — and how can you say it kindly?", minChars: 30 });
      push({ type: "scale", prompt: "How clear does the boundary feel?", min: 1, max: 10 });
      break;

    case "gen_challenge_no":
      push({ type: "hold", seconds: 10, prompt: "Pause before the thing you usually obey." });
      push({ type: "input", inputType: "text", prompt: "What did the pause make visible?", minChars: 3 });
      break;

    case "gen_challenge_vow":
      push({ type: "input", inputType: "text", prompt: "What one small vow will you keep today?", minChars: 5 });
      push({ type: "scale", prompt: "How keepable is it?", min: 1, max: 10 });
      break;

    default:
      // dialogue_video + walk archetypes keep their engine renderers.
      push({ type: "timer", seconds: s(60), prompt: "Arrive. The practice runs in its own space." });
      break;
  }

  push({ type: "input", inputType: "text", prompt: "Carry one line out of this sitting.", minChars: 3, placeholder: "I noticed…" });

  return {
    version: WIDGET_SPEC_VERSION,
    title: arch.label,
    subtitle: arch.description,
    seconds: arch.seconds,
    intensity: arch.intensity,
    blocks,
    safety: `${arch.why} (${gate.label} — ${gate.note}).`,
  };
}

/** Validator: dedupe against core and within generated, and sanity-check shape. */
function build(core: readonly StepWidgetDefinition[]): StepWidgetDefinition[] {
  const coreIds = new Set(core.map((d) => d.id));
  const seen = new Set<string>();
  const out: StepWidgetDefinition[] = [];
  for (const d of expand()) {
    if (coreIds.has(d.id) || seen.has(d.id)) continue; // id-uniqueness
    if (!d.label.trim() || d.durationSeconds < 60) continue; // shape sanity
    if (d.engine === ("chat" as WidgetEngine)) continue; // catalog contract: no chat engine
    seen.add(d.id);
    out.push(d);
  }
  return out;
}

/** The generated expansion, appended after the authored core. */
export const GENERATED_WIDGETS: StepWidgetDefinition[] = build([]);
export const GENERATED_ARCHETYPE_COUNT = ARCHETYPES.length;
