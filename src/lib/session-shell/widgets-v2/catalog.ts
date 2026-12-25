import type { WidgetDef, WidgetFamily, WidgetInteraction, WidgetSlot } from "./types";

type Draft = Omit<WidgetDef, "implemented"> & { implemented?: boolean };

const w = (
  id: string,
  name: string,
  family: WidgetFamily,
  interaction: WidgetInteraction,
  description: string,
  slots: WidgetSlot[],
  intensity: 1 | 2 | 3,
  minutes: number,
  extra: Partial<Draft> = {},
): Draft => ({
  id,
  name,
  family,
  interaction,
  description,
  slots,
  intensity,
  seconds: Math.round(minutes * 60),
  ...extra,
});

// All 192 widgets are built — the 24 hand-crafted renderers in
// implementations.tsx plus the 168 config-driven entries in
// generatedWidgets.tsx. The v2 render test enforces that the flags in this
// catalog match the registry, so drift fails loudly.
const BUILT_SET = new Set([
  // — Arrival —
  "safety_gate", "mood_wheel", "intention_setter", "energy_slider", "body_map_arrival",
  "tension_heatmap", "sleep_debt", "time_budget", "environment_check", "privacy_curtain",
  "support_person", "dedication_card",
  // — Breath —
  "breath_orb", "breath_hold", "breath_counter", "sigh_reset", "resonance_tuner",
  "breath_sound_field", "breath_body_map", "breath_pace", "alternate_nostril",
  "breath_ladder", "co2_tolerance", "retention_timer",
  // — Attention —
  "meditation_timer", "interval_bell", "anchor_picker", "noting_pad", "distraction_tally",
  "open_awareness", "trataka", "yantra_gaze", "sound_field", "silence_meter",
  "thought_labeler", "attention_shift", "body_anchor", "wandering_check",
  // — Body —
  "body_scan", "region_zoom", "progressive_relax", "asana_flow", "stretch_sequence",
  "tai_chi", "balance_check", "posture_coach", "pain_map", "energy_budget",
  "yoga_nidra", "mudra_picker", "eye_rest", "walking_session", "step_counter", "dance_flow",
  // — Emotion —
  "emotion_wheel", "intensity_slider", "trigger_map", "emotion_timeline", "inner_child_dialogue",
  "critic_voice", "parts_chair", "shadow_mirror", "projection_check", "forgiveness_letter",
  "loving_kindness", "compassion_phrases", "grief_ritual", "anger_release", "fear_ladder",
  "self_compassion",
  // — Inquiry —
  "self_inquiry", "belief_audit", "evidence_scale", "reframe_builder", "polarity_map",
  "decision_matrix", "worry_container", "mental_load_dump", "paradox_card", "socratic_chat",
  "values_clarifier", "identity_map", "assumption_flip", "future_self_interview",
  // — Journal —
  "free_write", "prompt_write", "one_line", "voice_note", "audio_diary", "poem_builder",
  "letter_writer", "unsent_letter", "gratitude_list", "evidence_log", "insight_capture",
  "sketch_pad", "photo_capture", "video_selfie",
  // — Wisdom —
  "scripture_reader", "line_hold", "commentary_pane", "translation_compare", "flashcard",
  "recall_quiz", "teach_back", "quote_card", "lineage_story", "glossary",
  // — Devotion —
  "jap_counter", "mantra_player", "arati_flame", "offering_plate", "sankalpa",
  "altar_builder", "prayer_card", "seva_act", "fast_check", "moon_ritual",
  "puja_steps", "blessing_send",
  // — Sound —
  "ambient_mixer", "binaural_pad", "chakra_tones", "chant_recorder", "hum_guide",
  "toning_guide", "listening_field", "sound_bath", "silence_timer", "voice_memo",
  // — Relational —
  "dyad_prompt", "active_listening", "repair_sentence", "boundary_script", "appreciation_send",
  "message_draft", "council_vote", "shared_checkin", "consent_card", "co_session_invite",
  // — Behavior —
  "micro_act", "commitment_contract", "implementation_intention", "habit_stack", "if_then_plan",
  "exposure_ladder", "urge_surf", "delay_timer", "reward_builder", "accountability_pact",
  "friction_mapper", "environment_design",
  // — Integration —
  "insight_card", "carry_forward", "next_step", "seal_ritual", "session_summary",
  "mood_delta", "sleep_prep", "tomorrow_plan", "share_card", "archive_trail",
  "practice_prescription", "return_ticket",
  // — Creative —
  "sand_mandala", "raga_builder", "kolam_draw", "story_choice", "archetype_picker",
  "insight_deck", "dream_capture", "mood_board", "altar_scene", "rhythm_pad",
  // — Session meta —
  "agenda_map", "duration_chooser", "ambient_picker", "guide_presence", "pause_exit",
  "privacy_blur", "journal_lock", "widget_gallery", "session_replay", "companion_mode",
  // — Signals —
  "pulse_check", "hrv_link", "breath_rate_mic", "voice_calm", "sleep_import",
  "screen_time", "sud_scale", "progress_trace",
]);

const rows: Draft[] = [
  // â”€â”€ Arrival â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("safety_gate", "Safety Gate", "arrival", "safety", "Check the room, the body, and the support you have before going inward.", ["arrive"], 1, 1, { aftercare: ["mood_wheel"] }),
  w("mood_wheel", "Mood Check", "arrival", "wheel", "Name the weather without explaining it.", ["arrive", "integrate"], 1, 1),
  w("energy_slider", "Energy Level", "arrival", "scale", "Mark how much fuel is actually in the tank.", ["arrive"], 1, 1),
  w("body_map_arrival", "Where It Lives", "arrival", "body-map", "Point to where the day is sitting in the body.", ["arrive"], 2, 2),
  w("tension_heatmap", "Tension Map", "arrival", "body-map", "Shade the places holding on.", ["arrive", "release"], 2, 2),
  w("sleep_debt", "Sleep Debt", "arrival", "scale", "How rested is the system you are about to work with?", ["arrive"], 1, 1),
  w("time_budget", "Time Budget", "arrival", "select", "Choose how long this sitting can honestly be.", ["arrive"], 1, 1),
  w("environment_check", "Room Check", "arrival", "multi", "Quiet, private, warm enough, not driving.", ["arrive"], 1, 1),
  w("privacy_curtain", "Privacy Curtain", "arrival", "multi", "Blur the screen, silence calls, keep this sitting yours.", ["arrive", "seal"], 1, 1),
  w("support_person", "Support Person", "arrival", "select", "Name who you can call if the sitting gets too big.", ["arrive"], 1, 1),
  w("intention_setter", "Intention", "arrival", "write", "One sentence for why this sitting exists.", ["arrive"], 1, 2),
  w("dedication_card", "Dedication", "arrival", "select", "Offer the practice to someone or something larger.", ["arrive"], 1, 1),

  // â”€â”€ Breath â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("breath_orb", "Breath Orb", "breath", "breath", "Follow one pace until the body believes it is safe.", ["attune", "work"], 1, 5),
  w("breath_hold", "Breath Hold", "breath", "breath", "Short holds with full rest between rounds.", ["work"], 2, 5, { aftercare: ["mood_delta"] }),
  w("breath_counter", "Breath Count", "breath", "counter", "Count ten breaths, then begin again at one.", ["attune"], 1, 5),
  w("sigh_reset", "Sigh Reset", "breath", "breath", "Two inhales, one long exhale, five times.", ["attune", "release"], 1, 2),
  w("resonance_tuner", "Resonance Tuner", "breath", "breath", "Let the mic find your smoothest pace.", ["attune"], 1, 6, { requires: ["mic"] }),
  w("breath_sound_field", "Breath Sound", "breath", "voice", "Listen to one breath, then the next.", ["attune"], 1, 4, { requires: ["mic"] }),
  w("breath_body_map", "Breath Map", "breath", "body-map", "Mark where breath is noticeable, not where it should be.", ["attune"], 1, 3),
  w("breath_pace", "Pace Setter", "breath", "select", "Coherent, box, 4-7-8, or natural.", ["attune"], 1, 1),
  w("alternate_nostril", "Alternate Nostril", "breath", "breath", "Balance the sides; skip if blocked or irritated.", ["attune"], 2, 6),
  w("breath_ladder", "Breath Ladder", "breath", "breath", "Lengthen the exhale one step at a time.", ["work"], 2, 6),
  w("co2_tolerance", "CO2 Tolerance", "breath", "breath", "Measure comfortable retention, never force.", ["work"], 2, 4),
  w("retention_timer", "Retention Timer", "breath", "timer", "One hold, with an easy exit.", ["work"], 2, 3),

  // â”€â”€ Attention â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("meditation_timer", "Meditation Timer", "attention", "timer", "One bell, one posture, no agenda.", ["work"], 2, 10),
  w("interval_bell", "Interval Bell", "attention", "timer", "A bell every few minutes to call attention home.", ["work"], 1, 10),
  w("anchor_picker", "Anchor", "attention", "select", "Breath, sound, sensation, or open space.", ["attune"], 1, 1),
  w("noting_pad", "Noting", "attention", "counter", "Label what arose, then let it go.", ["work"], 2, 6),
  w("distraction_tally", "Distraction Tally", "attention", "counter", "Count the wanders without scolding.", ["work"], 1, 6),
  w("open_awareness", "Open Awareness", "attention", "timer", "Rest as the space thoughts pass through.", ["work"], 2, 10),
  w("trataka", "Trataka", "attention", "timer", "Gaze softly at one point; blink as needed.", ["work"], 2, 7),
  w("yantra_gaze", "Yantra Gaze", "attention", "gallery", "Hold the pattern in the mind's eye.", ["work"], 2, 7),
  w("sound_field", "Sound Field", "attention", "voice", "Open to the farthest sound, then the nearest.", ["work"], 1, 5),
  w("silence_meter", "Silence Meter", "attention", "signal", "Watch the room quiet down around you.", ["work"], 1, 5, { requires: ["mic"] }),
  w("thought_labeler", "Thought Labeler", "attention", "select", "Planning, memory, worry, judgement, or fantasy.", ["work"], 2, 5),
  w("attention_shift", "Attention Shift", "attention", "timer", "Breath, sound, body, space â€” one at a time.", ["work"], 2, 6),
  w("body_anchor", "Body Anchor", "attention", "body-map", "Choose one contact point and stay with it.", ["attune"], 1, 4),
  w("wandering_check", "Wandering Check", "attention", "select", "Where did the mind go, and with what tone?", ["integrate"], 1, 1),

  // â”€â”€ Body â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("body_scan", "Body Scan", "body", "body-map", "Move attention through regions; skip anywhere you prefer.", ["work", "release"], 2, 8),
  w("region_zoom", "Region Zoom", "body", "body-map", "Stay with the region that speaks first.", ["work"], 2, 5),
  w("progressive_relax", "Progressive Relax", "body", "timer", "Tense for five, release for ten.", ["release"], 1, 8),
  w("asana_flow", "Asana Flow", "body", "timer", "A short, safe sequence you can leave at any point.", ["work"], 2, 12),
  w("stretch_sequence", "Stretch", "body", "timer", "Move only within a comfortable range.", ["attune"], 1, 6),
  w("tai_chi", "Tai Chi", "body", "gallery", "Slow weight shifts with the breath.", ["work"], 2, 8),
  w("balance_check", "Balance", "body", "timer", "Seated or safely supported balance.", ["work"], 2, 3),
  w("posture_coach", "Posture", "body", "multi", "One adjustment, then let the spine arrange itself.", ["attune"], 1, 2),
  w("pain_map", "Pain Map", "body", "body-map", "Locate pain without trying to fix it.", ["arrive"], 1, 2, { aftercare: ["mood_delta"] }),
  w("energy_budget", "Energy Budget", "body", "scale", "How much of today's fuel is left?", ["arrive"], 1, 1),
  w("yoga_nidra", "Yoga Nidra", "body", "timer", "Lie down and follow the rotation of awareness.", ["release"], 1, 20),
  w("mudra_picker", "Mudra", "body", "select", "Choose a hand seal and rest it lightly.", ["attune"], 1, 3),
  w("eye_rest", "Eye Rest", "body", "timer", "Palms over eyes, twenty slow breaths.", ["release"], 1, 3),
  w("walking_session", "Walking", "body", "timer", "Walk with the phone down; end when complete.", ["work"], 2, 12, { requires: ["gps"] }),
  w("step_counter", "Steps", "body", "counter", "Count steps or let the device count them.", ["work"], 1, 10, { requires: ["wearable"] }),
  w("dance_flow", "Dance", "body", "music", "Move without choreography for three songs.", ["release"], 2, 9),

  // â”€â”€ Emotion â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("emotion_wheel", "Emotion Wheel", "emotion", "wheel", "Name what is here before explaining it.", ["arrive", "release"], 2, 2),
  w("intensity_slider", "Intensity", "emotion", "scale", "How loud is it right now?", ["arrive", "release", "integrate"], 1, 1),
  w("trigger_map", "Trigger Map", "emotion", "body-map", "Where did the charge begin?", ["work"], 2, 4),
  w("emotion_timeline", "Emotion Timeline", "emotion", "gallery", "Track the charge across the day.", ["integrate"], 2, 4),
  w("inner_child_dialogue", "Inner Child", "emotion", "write", "Let the younger voice speak first.", ["work"], 3, 8, { aftercare: ["self_compassion", "seal_ritual"] }),
  w("critic_voice", "Critic Voice", "emotion", "write", "Say the sentence the critic repeats.", ["work"], 3, 6, { aftercare: ["self_compassion"] }),
  w("parts_chair", "Parts Chair", "emotion", "select", "Which part is in the chair now?", ["work"], 3, 8, { aftercare: ["seal_ritual"] }),
  w("shadow_mirror", "Shadow Mirror", "emotion", "inquiry", "What do you judge in them that lives here too?", ["work"], 3, 10, { aftercare: ["insight_card"] }),
  w("projection_check", "Projection Check", "emotion", "scale", "How much of this belongs to me?", ["work"], 2, 3),
  w("forgiveness_letter", "Forgiveness Letter", "emotion", "write", "Write it unsent. Keep or burn.", ["release"], 3, 12, { aftercare: ["seal_ritual"] }),
  w("loving_kindness", "Loving Kindness", "emotion", "timer", "Self, dear one, neutral one, difficult one.", ["work", "release"], 2, 10),
  w("compassion_phrases", "Compassion Phrases", "emotion", "voice", "Repeat until the chest agrees.", ["work"], 1, 4),
  w("grief_ritual", "Grief Ritual", "emotion", "ritual", "Name the loss and let the body answer.", ["release"], 3, 10, { aftercare: ["insight_card", "sleep_prep"] }),
  w("anger_release", "Anger Release", "emotion", "ritual", "Move the charge out safely, without aiming it at anyone.", ["release"], 3, 6, { aftercare: ["insight_card"] }),
  w("fear_ladder", "Fear Ladder", "emotion", "plan", "List the rungs, then pick the lowest.", ["work"], 2, 8),
  w("self_compassion", "Self-Compassion", "emotion", "write", "Speak to yourself as you would to a friend.", ["release", "integrate"], 1, 5),

  // â”€â”€ Inquiry â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("self_inquiry", "Self-Inquiry", "inquiry", "inquiry", "Who is aware of this?", ["work"], 3, 8),
  w("belief_audit", "Belief Audit", "inquiry", "write", "What must be true for this story to hold?", ["work"], 2, 8),
  w("evidence_scale", "Evidence Scale", "inquiry", "scale", "How much evidence actually supports it?", ["work"], 2, 4),
  w("reframe_builder", "Reframe", "inquiry", "write", "Same facts, wider frame.", ["work"], 2, 6),
  w("polarity_map", "Polarity Map", "inquiry", "gallery", "Both sides want something valid.", ["work"], 2, 8),
  w("decision_matrix", "Decision Matrix", "inquiry", "plan", "Values, costs, reversibility.", ["work"], 2, 8),
  w("worry_container", "Worry Container", "inquiry", "write", "Put it in the box until a set time.", ["release"], 1, 4),
  w("mental_load_dump", "Mental Load", "inquiry", "write", "Empty the tabs, then pick one.", ["attune"], 1, 5),
  w("paradox_card", "Paradox", "inquiry", "gallery", "Hold both truths without collapsing.", ["work"], 2, 4),
  w("socratic_chat", "Socratic Dialogue", "inquiry", "inquiry", "One question at a time with the guide.", ["work"], 2, 8),
  w("values_clarifier", "Values", "inquiry", "select", "Choose the value this moment tests.", ["work"], 1, 4),
  w("identity_map", "Identity Map", "inquiry", "gallery", "Which 'I' is speaking?", ["work"], 2, 6),
  w("assumption_flip", "Assumption Flip", "inquiry", "write", "Assume the opposite for one minute.", ["work"], 2, 4),
  w("future_self_interview", "Future Self", "inquiry", "write", "Ask the version of you who already integrated this.", ["integrate"], 1, 6),

  // â”€â”€ Journal â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("free_write", "Free Write", "journal", "write", "Five minutes, no editing, no audience.", ["release", "integrate"], 1, 5),
  w("prompt_write", "Prompted Write", "journal", "write", "One question, one honest paragraph.", ["work", "integrate"], 1, 5),
  w("one_line", "One Line", "journal", "write", "One sentence that tells the truth.", ["integrate"], 1, 1),
  w("voice_note", "Voice Note", "journal", "voice", "Say it instead of typing it.", ["release"], 1, 3, { requires: ["mic"] }),
  w("audio_diary", "Audio Diary", "journal", "voice", "A longer spoken entry for the day.", ["integrate"], 1, 6, { requires: ["mic"] }),
  w("poem_builder", "Poem", "journal", "write", "Four lines, no rhyme required.", ["work"], 1, 5),
  w("letter_writer", "Letter", "journal", "write", "Write to someone real; send only if right.", ["release"], 2, 8),
  w("unsent_letter", "Unsent Letter", "journal", "write", "Say everything, send nothing.", ["release"], 3, 8, { aftercare: ["seal_ritual"] }),
  w("gratitude_list", "Gratitude", "journal", "multi", "Three ordinary things that held you today.", ["integrate", "seal"], 1, 3),
  w("evidence_log", "Evidence Log", "journal", "multi", "Collect proof against the old story.", ["integrate"], 1, 5),
  w("insight_capture", "Insight", "journal", "write", "The one line you do not want to lose.", ["integrate"], 1, 2),
  w("sketch_pad", "Sketch", "journal", "gallery", "Draw the shape of it.", ["attune"], 1, 5),
  w("photo_capture", "Photo", "journal", "gallery", "Capture what this moment looks like.", ["integrate"], 1, 2, { requires: ["camera"] }),
  w("video_selfie", "Video Selfie", "journal", "voice", "Say one line to tomorrow's you.", ["integrate"], 1, 3, { requires: ["camera", "mic"] }),

  // â”€â”€ Wisdom â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("scripture_reader", "Reading", "wisdom", "gallery", "Read slowly; stop at the line that catches you.", ["work"], 1, 5),
  w("line_hold", "Line Hold", "wisdom", "ritual", "Stay with one line for ten breaths.", ["work"], 1, 4),
  w("commentary_pane", "Commentary", "wisdom", "gallery", "A second voice on the same verse.", ["work"], 1, 6),
  w("translation_compare", "Translations", "wisdom", "gallery", "Two renderings, one meaning.", ["work"], 1, 4),
  w("flashcard", "Flashcard", "wisdom", "multi", "Recall before reveal.", ["work"], 1, 5),
  w("recall_quiz", "Recall Quiz", "wisdom", "multi", "Five questions, no score.", ["integrate"], 1, 5),
  w("teach_back", "Teach Back", "wisdom", "write", "Explain it to someone who was not here.", ["integrate"], 1, 4),
  w("quote_card", "Quote Card", "wisdom", "gallery", "Carry one line into the day.", ["seal"], 1, 1),
  w("lineage_story", "Lineage Story", "wisdom", "gallery", "How this practice travelled to you.", ["work"], 1, 6),
  w("glossary", "Glossary", "wisdom", "gallery", "The word you keep skipping.", ["work"], 1, 2),

  // â”€â”€ Devotion â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("jap_counter", "Japa", "devotion", "counter", "Repeat until the count disappears.", ["work"], 1, 8),
  w("mantra_player", "Mantra", "devotion", "music", "Let the recording carry the repetition.", ["attune", "work"], 1, 8),
  w("arati_flame", "Arati", "devotion", "ritual", "Offer light and watch it steady.", ["seal"], 1, 3),
  w("offering_plate", "Offering", "devotion", "multi", "Place what you are carrying on the plate.", ["release"], 1, 3),
  w("sankalpa", "Sankalpa", "devotion", "write", "A vow small enough to keep.", ["seal"], 1, 2),
  w("altar_builder", "Altar", "devotion", "gallery", "Arrange the symbols of this sitting.", ["attune"], 1, 4),
  w("prayer_card", "Prayer", "devotion", "write", "Ask plainly, in your own words.", ["release"], 1, 3),
  w("seva_act", "Seva", "devotion", "plan", "One act of service with no witness.", ["seal"], 1, 2),
  w("fast_check", "Fast Check", "devotion", "multi", "Hydration and food before subtle practice.", ["arrive"], 1, 1),
  w("moon_ritual", "Moon Ritual", "devotion", "ritual", "Mark the phase and what it asks.", ["seal"], 1, 4),
  w("puja_steps", "Puja", "devotion", "multi", "A short sequence of offerings.", ["work"], 1, 8),
  w("blessing_send", "Blessing", "devotion", "select", "Send it to someone who needs it.", ["seal"], 1, 2),

  // â”€â”€ Sound â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("ambient_mixer", "Ambient Mixer", "sound", "music", "Layer rain, drone, and room tone.", ["attune"], 1, 10),
  w("binaural_pad", "Binaural Pad", "sound", "music", "Headphones on; one tone per ear.", ["work"], 1, 10, { requires: ["mic"] }),
  w("chakra_tones", "Chakra Tones", "sound", "gallery", "One tone, one centre.", ["work"], 1, 7),
  w("chant_recorder", "Chant Recorder", "sound", "voice", "Record the line and loop it back.", ["work"], 1, 5, { requires: ["mic"] }),
  w("hum_guide", "Humming", "sound", "voice", "Hum until the chest vibrates.", ["attune"], 1, 3, { requires: ["mic"] }),
  w("toning_guide", "Toning", "sound", "voice", "One long vowel, no performance.", ["release"], 1, 4, { requires: ["mic"] }),
  w("listening_field", "Listening Field", "sound", "timer", "Three layers of sound, one at a time.", ["attune"], 1, 5),
  w("sound_bath", "Sound Bath", "sound", "music", "Lie down and let the bowls do the work.", ["release"], 1, 15),
  w("silence_timer", "Silence", "sound", "timer", "No input. Just the room.", ["work"], 1, 5),
  w("voice_memo", "Voice Memo", "sound", "voice", "Capture the tone, not the words.", ["integrate"], 1, 2, { requires: ["mic"] }),

  // â”€â”€ Relational â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("dyad_prompt", "Dyad", "relational", "select", "Take turns; one speaks, one listens.", ["work"], 2, 10),
  w("active_listening", "Active Listening", "relational", "timer", "Reflect back before replying.", ["work"], 2, 6),
  w("repair_sentence", "Repair", "relational", "write", "Own it, name the impact, ask what helps.", ["release"], 2, 5),
  w("boundary_script", "Boundary Script", "relational", "write", "Say the no without the lecture.", ["work"], 2, 5),
  w("appreciation_send", "Appreciation", "relational", "write", "Send the thing you keep not saying.", ["seal"], 1, 3),
  w("message_draft", "Message Draft", "relational", "write", "Draft it here; send when calm.", ["work"], 1, 4),
  w("council_vote", "Council Vote", "relational", "select", "Which voice speaks loudest in the circle?", ["integrate"], 1, 3),
  w("shared_checkin", "Shared Check-in", "relational", "multi", "Both name mood and capacity first.", ["arrive"], 1, 3),
  w("consent_card", "Consent", "relational", "multi", "What is welcome, what is not, what is unsure.", ["arrive"], 1, 2),
  w("co_session_invite", "Co-Session", "relational", "meta", "Invite one person into a shared sitting.", ["arrive"], 1, 1, { requires: ["network"] }),

  // â”€â”€ Behavior â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("micro_act", "Micro Act", "behavior", "plan", "One small true act, done now.", ["seal", "work"], 1, 2),
  w("commitment_contract", "Commitment", "behavior", "write", "Write the when, where, and how.", ["seal"], 1, 3),
  w("implementation_intention", "If-Then", "behavior", "plan", "If X happens, I will Y.", ["seal"], 1, 3),
  w("habit_stack", "Habit Stack", "behavior", "plan", "After [anchor], I will [tiny act].", ["seal"], 1, 2),
  w("if_then_plan", "Obstacle Plan", "behavior", "plan", "Name the obstacle and the response.", ["seal", "integrate"], 1, 3),
  w("exposure_ladder", "Exposure Ladder", "behavior", "plan", "Ten rungs from easy to edge.", ["work"], 2, 6),
  w("urge_surf", "Urge Surf", "behavior", "timer", "Ride the wave without obeying it.", ["release"], 2, 5),
  w("delay_timer", "Delay Timer", "behavior", "timer", "Ten minutes before deciding.", ["release"], 1, 10),
  w("reward_builder", "Reward", "behavior", "select", "Choose a reward that does not erase the work.", ["seal"], 1, 2),
  w("accountability_pact", "Accountability", "behavior", "write", "Who will know, and when?", ["seal"], 1, 2),
  w("friction_mapper", "Friction Map", "behavior", "multi", "Remove one step between you and the act.", ["work"], 1, 4),
  w("environment_design", "Environment", "behavior", "plan", "Change the room, change the default.", ["work"], 1, 4),

  // â”€â”€ Integration â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("insight_card", "Insight", "integration", "write", "One sentence to close the loop.", ["integrate", "seal"], 1, 2),
  w("carry_forward", "Carry Forward", "integration", "write", "One thing to bring into the next hour.", ["integrate"], 1, 2),
  w("next_step", "Next Step", "integration", "plan", "The smallest next action.", ["integrate"], 1, 2),
  w("seal_ritual", "Seal", "integration", "ritual", "Hand on heart, one bow, done.", ["seal"], 1, 1),
  w("session_summary", "Session Summary", "integration", "summary", "What happened, in plain language.", ["seal"], 1, 1),
  w("mood_delta", "Mood Delta", "integration", "scale", "Before and after, side by side.", ["integrate", "seal"], 1, 1),
  w("sleep_prep", "Sleep Prep", "integration", "multi", "Dim, cool, and unplug for the night.", ["seal"], 1, 3),
  w("tomorrow_plan", "Tomorrow", "integration", "plan", "One priority and one kindness.", ["seal"], 1, 3),
  w("share_card", "Share Card", "integration", "summary", "A private card, no streak, no score.", ["seal"], 1, 1),
  w("archive_trail", "Archive", "integration", "gallery", "Where this sitting lives now.", ["seal"], 1, 1),
  w("practice_prescription", "Prescription", "integration", "plan", "What to practice before the next sitting.", ["seal"], 1, 3),
  w("return_ticket", "Return Ticket", "integration", "meta", "Book the next sitting before you leave.", ["seal"], 1, 1),

  // â”€â”€ Creative â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("sand_mandala", "Sand Mandala", "creative", "gallery", "Build it slowly; sweep it at the end.", ["work", "release"], 1, 10),
  w("raga_builder", "Raga Builder", "creative", "music", "Choose a scale and let it loop.", ["work"], 1, 8),
  w("kolam_draw", "Kolam", "creative", "gallery", "One continuous line, no planning.", ["attune"], 1, 5),
  w("story_choice", "Story Choice", "creative", "select", "Which next chapter is true?", ["integrate"], 1, 4),
  w("archetype_picker", "Archetype", "creative", "gallery", "Which figure is walking with you?", ["attune"], 1, 3),
  w("insight_deck", "Insight Deck", "creative", "gallery", "Draw one card; answer it honestly.", ["work"], 1, 4),
  w("dream_capture", "Dream Capture", "creative", "write", "Before it dissolves.", ["arrive"], 1, 4),
  w("mood_board", "Mood Board", "creative", "gallery", "Arrange images for the state you want.", ["attune"], 1, 5),
  w("altar_scene", "Altar Scene", "creative", "gallery", "Compose a scene to return to.", ["seal"], 1, 4),
  w("rhythm_pad", "Rhythm Pad", "creative", "music", "Tap a slow pulse and breathe with it.", ["attune"], 1, 4),

  // â”€â”€ Session meta â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("agenda_map", "Agenda", "meta", "meta", "See the arc before you enter it.", ["arrive"], 1, 1),
  w("duration_chooser", "Duration", "meta", "meta", "Change the container, not the practice.", ["arrive"], 1, 1),
  w("ambient_picker", "Ambient", "meta", "gallery", "Choose the world behind the sitting.", ["arrive", "attune"], 1, 1),
  w("guide_presence", "Guide Presence", "meta", "select", "Silent, gently guiding, or in dialogue.", ["arrive"], 1, 1),
  w("pause_exit", "Pause or Exit", "meta", "meta", "Leave without losing the sitting.", ["arrive", "work", "seal"], 1, 1),
  w("privacy_blur", "Blur Screen", "meta", "meta", "Hide the content from the room.", ["arrive"], 1, 1),
  w("journal_lock", "Journal Lock", "meta", "meta", "Keep this entry private to this device.", ["seal"], 1, 1),
  w("widget_gallery", "Widget Gallery", "meta", "gallery", "Change what this step uses.", ["integrate"], 1, 1),
  w("session_replay", "Replay", "meta", "summary", "Walk the arc again, without the content.", ["integrate"], 1, 2),
  w("companion_mode", "Companion Mode", "meta", "select", "Quiet, reflective, or challenging.", ["arrive"], 1, 1),

  // â”€â”€ Signals â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€â”€
  w("pulse_check", "Pulse Check", "signals", "signal", "A rough pulse before and after.", ["arrive", "integrate"], 1, 1, { requires: ["camera"] }),
  w("hrv_link", "HRV Link", "signals", "signal", "Read the strap if it is connected.", ["integrate"], 1, 1, { requires: ["wearable"] }),
  w("breath_rate_mic", "Breath Rate", "signals", "signal", "Estimate pace from the microphone.", ["attune"], 1, 2, { requires: ["mic"] }),
  w("voice_calm", "Voice Calm", "signals", "signal", "A gentle tone reading, not a verdict.", ["integrate"], 1, 1, { requires: ["mic"] }),
  w("sleep_import", "Sleep Import", "signals", "signal", "Pull last night's sleep if available.", ["arrive"], 1, 1, { requires: ["wearable"] }),
  w("screen_time", "Screen Time", "signals", "signal", "See today's load beside the practice.", ["integrate"], 1, 1),
  w("sud_scale", "Charge Scale", "signals", "scale", "0 to 100, without judgement.", ["arrive", "release", "integrate"], 1, 1),
  w("progress_trace", "Trace", "signals", "summary", "The last seven sittings, no streak.", ["integrate"], 1, 1),
];

export const WIDGETS: WidgetDef[] = rows.map((row) => ({
  ...row,
  implemented: row.implemented ?? BUILT_SET.has(row.id),
}));

const byId = new Map(WIDGETS.map((def) => [def.id, def]));

export function getWidgetDef(id: string | null | undefined): WidgetDef | undefined {
  return id ? byId.get(id) : undefined;
}

export function widgetsByFamily(family: WidgetFamily): WidgetDef[] {
  return WIDGETS.filter((def) => def.family === family);
}

export function implementedWidgets(): WidgetDef[] {
  return WIDGETS.filter((def) => def.implemented);
}

export function searchWidgets(query: string): WidgetDef[] {
  const q = query.trim().toLowerCase();
  if (!q) return WIDGETS;
  return WIDGETS.filter((def) =>
    `${def.id} ${def.name} ${def.family} ${def.description}`.toLowerCase().includes(q),
  );
}

export const WIDGET_COUNT = WIDGETS.length;
