/**
 * Per-widget configs for the 168 widgets still missing renderers.
 *
 * One entry per catalog id. Each spec tells `buildRenderer` which generic
 * component to mount and how to parameterize it — no copy-paste render code.
 * Widgets with bespoke craft stay bespoke in implementations.tsx.
 */

import type { WidgetImpl } from "./factory";
import { buildRenderer, type WidgetFactorySpec } from "./factory";

const specs: [string, WidgetFactorySpec][] = [
  // — Arrival —
  ["energy_slider", { renderer: "scale", min: 0, max: 10, low: "flat", high: "charged", payloadKey: "energy", label: "Fuel" }],
  ["body_map_arrival", { renderer: "body-map", label: "Where is the day sitting?", note: "Point to the place in the body that holds the day." }],
  ["tension_heatmap", { renderer: "body-map", intensity: true, label: "Where is the tension holding?", note: "Shade the places not letting go." }],
  ["sleep_debt", { renderer: "scale", min: 0, max: 10, low: "well rested", high: "running on empty", payloadKey: "sleep_debt", label: "Rested?" }],
  ["time_budget", { renderer: "select", columns: 2, label: "How long can this honestly be?", options: [{ id: "5", label: "5 min" }, { id: "10", label: "10 min" }, { id: "20", label: "20 min" }, { id: "30", label: "30 min" }], payloadKey: "minutes" }],
  ["environment_check", { renderer: "checklist", items: ["Quiet enough", "Private enough", "Warm enough", "Not driving"], required: [0, 1], note: "A safe room before anything inward." }],
  ["privacy_curtain", { renderer: "checklist", items: ["Blur the screen", "Silence calls", "Keep this sitting yours"], required: [0, 1], note: "Close the curtain before entering." }],
  ["support_person", { renderer: "select", label: "Who can you call if this gets big?", options: [{ id: "friend", label: "A trusted friend" }, { id: "teacher", label: "A teacher or guide" }, { id: "therapist", label: "A therapist" }, { id: "someone", label: "Someone I know" }], payloadKey: "support" }],
  ["dedication_card", { renderer: "select", label: "To whom or what is this offered?", options: [{ id: "self", label: "Myself" }, { id: "teacher", label: "A teacher" }, { id: "lineage", label: "Something larger" }, { id: "lineage2", label: "The lineage" }], payloadKey: "dedication" }],

  // — Breath —
  ["breath_hold", { renderer: "timer", note: "Short holds, full rest between rounds." }],
  ["breath_counter", { renderer: "counter", target: 10, label: "breaths", note: "Count ten, then begin again at one." }],
  ["sigh_reset", { renderer: "ritual", steps: ["One slow inhale", "One long, unhurried exhale", "Repeat five times"], stepCues: ["In through the nose.", "Exhale slowly, all the way out.", "Five rounds, no goal."] }],
  ["resonance_tuner", { renderer: "voice", label: "Let the mic find your smoothest pace" }],
  ["breath_sound_field", { renderer: "voice", label: "Listen to one breath, then the next" }],
  ["breath_body_map", { renderer: "body-map", label: "Where does breath notice itself?", note: "Mark where it is noticeable, not where it should be." }],
  ["breath_pace", { renderer: "select", label: "Which pace fits the body?", options: [{ id: "coherent", label: "Coherent", detail: "Five and a half per minute" }, { id: "box", label: "Box", detail: "4-4-4-4" }, { id: "478", label: "4-7-8" }, { id: "natural", label: "Natural" }], payloadKey: "pace" }],
  ["alternate_nostril", { renderer: "timer", note: "Balance the sides. Skip if blocked or irritated." }],
  ["breath_ladder", { renderer: "plan", label: "Lengthen the exhale, one step at a time", rungs: ["Inhale 4 — exhale 4", "Inhale 4 — exhale 6", "Inhale 4 — exhale 8"], payloadKey: "step" }],
  ["co2_tolerance", { renderer: "timer", note: "Measure comfortable retention. Never force." }],
  ["retention_timer", { renderer: "timer", note: "One hold, with an easy exit." }],

  // — Attention —
  ["interval_bell", { renderer: "timer", note: "A bell every few minutes, if available." }],
  ["anchor_picker", { renderer: "select", label: "Where do you plant attention?", options: [{ id: "breath", label: "Breath" }, { id: "sound", label: "Sound" }, { id: "sensation", label: "Sensation" }, { id: "space", label: "Open space" }], payloadKey: "anchor" }],
  ["noting_pad", { renderer: "counter", target: 10, label: "notices", note: "Label what arose, then let it go." }],
  ["distraction_tally", { renderer: "counter", target: 10, label: "wanders", note: "Count the wanders without scolding." }],
  ["open_awareness", { renderer: "timer", note: "Rest as the space thoughts pass through." }],
  ["trataka", { renderer: "timer", note: "Gaze softly at one point. Blink as needed." }],
  ["yantra_gaze", { renderer: "gallery", label: "Hold the pattern in the mind's eye", options: [{ id: "still", label: "Still point" }, { id: "flower", label: "Flower of life" }, { id: "lotus", label: "Lotus" }, { id: "tree", label: "Tree" }], freeText: { label: "One line of the pattern", placeholder: "What does it feel like?" } }],
  ["sound_field", { renderer: "timer", note: "Open to the farthest sound, then the nearest." }],
  ["silence_meter", { renderer: "signal", kind: "voice-calm", needs: ["mic"], label: "Watch the room quiet down" }],
  ["thought_labeler", { renderer: "select", label: "What is this thought doing?", options: [{ id: "planning", label: "Planning" }, { id: "memory", label: "Memory" }, { id: "worry", label: "Worry" }, { id: "judgement", label: "Judgement" }, { id: "fantasy", label: "Fantasy" }], columns: 3, payloadKey: "thought_type" }],
  ["attention_shift", { renderer: "timer", note: "Breath, sound, body, space — one at a time." }],
  ["body_anchor", { renderer: "body-map", label: "Choose one contact point", note: "Feet on the floor, palms on the thighs, hands on the knees." }],
  ["wandering_check", { renderer: "select", label: "Where did the mind go?", options: [{ id: "planning", label: "Planning" }, { id: "memory", label: "Memory" }, { id: "worry", label: "Worry" }, { id: "judgement", label: "Judgement" }, { id: "fantasy", label: "Fantasy" }], columns: 3, payloadKey: "wander" }],

  // — Body —
  ["region_zoom", { renderer: "body-map", label: "Zoom into the region that speaks first", note: "Stay with it. Do not fix it." }],
  ["progressive_relax", { renderer: "timer", note: "Tense five seconds, release ten. Repeat." }],
  ["asana_flow", { renderer: "timer", note: "A short sequence you can leave at any point." }],
  ["stretch_sequence", { renderer: "timer", note: "Move only within a comfortable range." }],
  ["tai_chi", { renderer: "gallery", label: "Slow weight shifts with the breath", options: [{ id: "shift", label: "Weight shift" }, { id: "sweep", label: "Slow sweep" }, { id: "recovery", label: "Recovery" }, { id: "still", label: "Stillness" }], freeText: { label: "One note on the body", placeholder: "How does it feel?" } }],
  ["balance_check", { renderer: "timer", note: "Seated or safely supported balance. Leave if unsteady." }],
  ["posture_coach", { renderer: "checklist", items: ["One honest adjustment", "Let the spine arrange itself"], required: [0], note: "Small changes. No force." }],
  ["pain_map", { renderer: "body-map", intensity: true, label: "Locate pain without fixing it", note: "Name the intensity. Do not chase the cure." }],
  ["energy_budget", { renderer: "scale", min: 0, max: 10, low: "empty", high: "full", payloadKey: "energy", label: "How much fuel is left?" }],
  ["yoga_nidra", { renderer: "timer", note: "Lie down and follow awareness through the body." }],
  ["mudra_picker", { renderer: "select", label: "Choose a hand seal", options: [{ id: "anjali", label: "Anjali", detail: "Palms together" }, { id: "gyan", label: "Gyan", detail: "Palms up" }, { id: "chin", label: "Chin", detail: "Thumb to ring finger" }, { id: "shuuni", label: "Shuuni", detail: "Ring finger to thumb" }], payloadKey: "mudra" }],
  ["eye_rest", { renderer: "timer", note: "Palms over eyes, twenty slow breaths." }],
  ["walking_session", { renderer: "timer", note: "Walk with the phone down. End when complete." }],
  ["step_counter", { renderer: "counter", target: 100, label: "steps", note: "Count by hand if the strap is not connected." }],
  ["dance_flow", { renderer: "music", label: "Move without choreography", options: [{ id: "songs", label: "Three songs" }, { id: "one", label: "One song" }, { id: "still", label: "Three minutes of stillness" }], note: "Dance, sway, or simply stop and breathe." }],

  // — Emotion —
  ["trigger_map", { renderer: "body-map", intensity: true, label: "Where did the charge begin?", note: "Locate the start. Do not chase the feeling." }],
  ["emotion_timeline", { renderer: "gallery", label: "Track the charge across the day", options: [{ id: "rise", label: "Rising" }, { id: "peak", label: "Peak" }, { id: "fall", label: "Falling" }, { id: "settle", label: "Settled" }], freeText: { label: "One line", placeholder: "What moved it?" } }],
  ["inner_child_dialogue", { renderer: "write", placeholder: "The younger voice, first.", label: "Let the younger voice speak", note: "No correction. Let it be heard.", sealLabel: "Hold it gently" }],
  ["critic_voice", { renderer: "write", placeholder: "The sentence the critic repeats…", label: "Write the criticism", note: "Then speak to it as you would to a friend.", sealLabel: "Say it, then release" }],
  ["parts_chair", { renderer: "select", label: "Which part is in the chair?", options: [{ id: "wounded", label: "The wounded one" }, { id: "judge", label: "The judge" }, { id: "protector", label: "The protector" }, { id: "observer", label: "The observer" }], payloadKey: "part" }],
  ["shadow_mirror", { renderer: "write", placeholder: "What do you judge in them?", label: "What lives here too?", note: "Look at the part of you that holds that judgement." }],
  ["projection_check", { renderer: "scale", min: 0, max: 10, low: "mine", high: "theirs", payloadKey: "projected", label: "How much of this is mine?" }],
  ["forgiveness_letter", { renderer: "write", placeholder: "Write it unsent. Keep or burn.", label: "The unsent letter", sealLabel: "Keep it safe" }],
  ["loving_kindness", { renderer: "timer", note: "Self, dear one, difficult one. Let the chest agree." }],
  ["compassion_phrases", { renderer: "voice", label: "Repeat until the chest agrees" }],
  ["grief_ritual", { renderer: "ritual", steps: ["Name the loss", "Let the body answer", "Bow"], stepCues: ["Say it once, plainly.", "Nothing to fix.", "Close the ritual."] }],
  ["anger_release", { renderer: "ritual", steps: ["Move the charge", "Exhale it out", "Rest"] }],
  ["fear_ladder", { renderer: "plan", label: "List the rungs", rungs: ["Name the fear", "Stepping near", "Stepping into", "Returning"], payloadKey: "rung" }],
  ["self_compassion", { renderer: "write", placeholder: "Speak to yourself as you would to a friend.", label: "The kinder voice", sealLabel: "Hold it" }],

  // — Inquiry —
  ["belief_audit", { renderer: "write", placeholder: "What must be true for this story to hold?", label: "What must be true?" }],
  ["evidence_scale", { renderer: "scale", min: 0, max: 10, low: "no evidence", high: "strong evidence", payloadKey: "evidence", label: "Evidence" }],
  ["reframe_builder", { renderer: "write", placeholder: "The same facts, in a wider frame.", label: "Reframe", note: "One sentence. Do not argue against it." }],
  ["polarity_map", { renderer: "gallery", label: "Both sides want something valid", options: [{ id: "both", label: "Both valid" }, { id: "opposite", label: "Opposite" }, { id: "transform", label: "Transformation" }], freeText: { label: "One line", placeholder: "What does each side want?" } }],
  ["decision_matrix", { renderer: "plan", label: "Three questions", rungs: ["Values: what matters?", "Costs: what will it cost?", "Reversibility: can I change it?"], payloadKey: "matrix" }],
  ["worry_container", { renderer: "write", placeholder: "Put it in the box until a set time.", label: "The box", note: "Not for later you. For later time." }],
  ["mental_load_dump", { renderer: "write", placeholder: "Empty the tabs, then pick one.", label: "Everything that is loading", note: "One decision per session. Everything else goes on the shelf." }],
  ["paradox_card", { renderer: "gallery", label: "Hold both truths", options: [{ id: "both", label: "Both, held" }, { id: "choose", label: "One chosen" }, { id: "transform", label: "A third way" }], freeText: { label: "Both truths", placeholder: "The two things that do not fit…" } }],
  ["socratic_chat", { renderer: "write", placeholder: "One question at a time.", label: "The question" }],
  ["values_clarifier", { renderer: "select", label: "Which value does this moment test?", options: [{ id: "honesty", label: "Honesty" }, { id: "patience", label: "Patience" }, { id: "courage", label: "Courage" }, { id: "kindness", label: "Kindness" }, { id: "rest", label: "Rest" }], payloadKey: "value" }],
  ["identity_map", { renderer: "gallery", label: "Which 'I' is speaking?", options: [{ id: "remembers", label: "The I that remembers" }, { id: "fears", label: "The I that fears" }, { id: "leads", label: "The I that leads" }, { id: "rests", label: "The I that rests" }], freeText: { label: "A line from that 'I'", placeholder: "What does it say?" } }],
  ["assumption_flip", { renderer: "write", placeholder: "Assume the opposite for one minute.", label: "The opposite" }],
  ["future_self_interview", { renderer: "write", placeholder: "Ask the version of you who already integrated this.", label: "Ask the future self" }],

  // — Journal —
  ["one_line", { renderer: "write", placeholder: "One sentence that tells the truth.", label: "One line" }],
  ["audio_diary", { renderer: "voice", label: "A longer spoken entry for the day" }],
  ["poem_builder", { renderer: "write", placeholder: "Four lines, no rhyme required.", label: "Four lines", note: "No meter. Only truth." }],
  ["letter_writer", { renderer: "write", placeholder: "Write to someone real. Send only if right.", label: "The letter" }],
  ["unsent_letter", { renderer: "write", placeholder: "Say everything. Send nothing.", label: "The unsent letter", note: "After this, seal the sitting.", sealLabel: "Keep it safe" }],
  ["evidence_log", { renderer: "multi", label: "Collect proof", placeholders: ["A thing that held you today", "A choice you made", "A moment you almost missed"], payloadKey: "evidence" }],
  ["insight_capture", { renderer: "insight", label: "One line you do not want to lose", placeholder: "The one line." }],
  ["sketch_pad", { renderer: "gallery", label: "Draw the shape of it", options: [{ id: "shape", label: "A shape" }, { id: "line", label: "A line" }, { id: "form", label: "A form" }], freeText: { label: "What it looks like", placeholder: "One or two sentences about the shape" } }],
  ["photo_capture", { renderer: "gallery", label: "Capture what this moment looks like", options: [{ id: "light", label: "Light" }, { id: "water", label: "Water" }, { id: "threshold", label: "A threshold" }, { id: "body", label: "The body" }], freeText: { label: "What it looks like", placeholder: "Describe the frame" } }],
  ["video_selfie", { renderer: "voice", label: "Say one line to tomorrow's you" }],

  // — Wisdom —
  ["scripture_reader", { renderer: "gallery", label: "Read slowly. Stop at the line that catches you.", options: [{ id: "line", label: "The line" }, { id: "silence", label: "The silence" }, { id: "edge", label: "The edge" }], freeText: { label: "The line", placeholder: "Write the sentence that caught you" } }],
  ["line_hold", { renderer: "ritual", steps: ["Find the line", "Ten slow breaths", "Let it go"], stepCues: ["Read one line.", "Rest in it.", "Carry it lightly."] }],
  ["commentary_pane", { renderer: "gallery", label: "A second voice on the same verse", options: [{ id: "teacher", label: "A teacher" }, { id: "friend", label: "A friend" }, { id: "self", label: "Your own reading" }], freeText: { label: "The second voice", placeholder: "What does it say?" } }],
  ["translation_compare", { renderer: "gallery", label: "Two renderings, one meaning", options: [{ id: "plain", label: "Plain" }, { id: "lush", label: "Lush" }, { id: "short", label: "Short" }], freeText: { label: "Which holds the meaning?", placeholder: "One sentence" } }],
  ["flashcard", { renderer: "multi", label: "Recall before reveal", placeholders: ["What do I remember?", "What does it mean?"], payloadKey: "recall", minFilled: 1 }],
  ["recall_quiz", { renderer: "multi", label: "Five honest lines", placeholders: ["What did I actually practice?", "What did I notice?", "What comes next?"], payloadKey: "recall", minFilled: 1 }],
  ["teach_back", { renderer: "write", placeholder: "Explain it to someone who was not here.", label: "Teach it back", sealLabel: "Seal the teaching" }],
  ["quote_card", { renderer: "insight", label: "Carry one line into the day", placeholder: "The line that will hold you tomorrow." }],
  ["lineage_story", { renderer: "gallery", label: "How this practice travelled to you", options: [{ id: "ancestor", label: "Through an ancestor" }, { id: "teacher", label: "Through a teacher" }, { id: "self", label: "Something you found" }], freeText: { label: "The story", placeholder: "How it arrived in your hands" } }],
  ["glossary", { renderer: "gallery", label: "The word you keep skipping", options: [{ id: "word", label: "The word" }, { id: "meaning", label: "The meaning" }, { id: "use", label: "How I use it" }], freeText: { label: "The word", placeholder: "What does it mean?" } }],

  // — Devotion —
  ["mantra_player", { renderer: "music", label: "Let the recording carry the repetition", options: [{ id: "one", label: "One line, looping" }, { id: "two", label: "Two lines" }, { id: "silent", label: "Silent repetition" }] }],
  ["arati_flame", { renderer: "ritual", steps: ["Hold the flame", "Offer the light", "Steady your gaze"] }],
  ["offering_plate", { renderer: "multi", label: "Place what you are carrying", placeholders: ["The heavy thing", "The hope", "The thanks"], payloadKey: "offering" }],
  ["sankalpa", { renderer: "write", placeholder: "A vow small enough to keep.", label: "The vow", sealLabel: "Fix it in the heart" }],
  ["altar_builder", { renderer: "gallery", label: "Arrange the symbols of this sitting", options: [{ id: "light", label: "Light" }, { id: "water", label: "Water" }, { id: "food", label: "Food" }, { id: "voice", label: "Voice" }], freeText: { label: "One line", placeholder: "What each symbol carries" } }],
  ["prayer_card", { renderer: "write", placeholder: "Ask plainly, in your own words.", label: "The prayer", sealLabel: "Offer it" }],
  ["seva_act", { renderer: "plan", label: "One act of service, no witness", rungs: ["Choose the act", "Do it quietly", "Let it be enough"], payloadKey: "service" }],
  ["fast_check", { renderer: "checklist", items: ["Hydrated", "Fed enough", "Body steady"], required: [0], note: "Hydration and food before subtle practice." }],
  ["moon_ritual", { renderer: "ritual", steps: ["Read the phase", "Name what it asks", "Close"], stepCues: ["Note the phase honestly.", "Ask what it wants from you.", "Step away."] }],
  ["puja_steps", { renderer: "ritual", steps: ["Offer light", "Offer sound", "Offer the voice"] }],
  ["blessing_send", { renderer: "select", label: "Send it to someone who needs it", options: [{ id: "friend", label: "A friend" }, { id: "family", label: "A family member" }, { id: "teacher", label: "A teacher" }, { id: "lineage", label: "The lineage" }], payloadKey: "blessing" }],

  // — Sound —
  ["ambient_mixer", { renderer: "music", options: [{ id: "rain", label: "Rain" }, { id: "drone", label: "Drone" }, { id: "room", label: "Room tone" }, { id: "river", label: "River" }], note: "Layer three layers, one at a time." }],
  ["binaural_pad", { renderer: "music", options: [{ id: "low", label: "Low hum" }, { id: "steady", label: "Steady pulse" }, { id: "slow", label: "Slow beat" }], note: "Headphones on; one tone per ear." }],
  ["chakra_tones", { renderer: "gallery", label: "One tone, one centre", options: [{ id: "root", label: "Root" }, { id: "sacral", label: "Sacral" }, { id: "solar", label: "Solar" }, { id: "heart", label: "Heart" }, { id: "throat", label: "Throat" }, { id: "third", label: "Third eye" }, { id: "crown", label: "Crown" }], freeText: { label: "One line", placeholder: "What does it feel like?" } }],
  ["chant_recorder", { renderer: "voice", label: "Record the line and loop it back" }],
  ["hum_guide", { renderer: "voice", label: "Hum until the chest vibrates" }],
  ["toning_guide", { renderer: "voice", label: "One long vowel, no performance" }],
  ["listening_field", { renderer: "timer", note: "Three layers of sound, one at a time." }],
  ["sound_bath", { renderer: "music", options: [{ id: "bowls", label: "Bowls" }, { id: "bells", label: "Bells" }, { id: "tales", label: "Tales" }, { id: "root", label: "Root tone" }], note: "Lie down and let the bowls do the work." }],
  ["silence_timer", { renderer: "timer", note: "No input. Just the room." }],
  ["voice_memo", { renderer: "voice", label: "Capture the tone, not the words" }],

  // — Relational —
  ["dyad_prompt", { renderer: "select", label: "Take turns. One speaks, one listens.", options: [{ id: "speaker", label: "Speaker" }, { id: "listener", label: "Listener" }, { id: "still", label: "Stillness" }], payloadKey: "turn" }],
  ["active_listening", { renderer: "timer", note: "Reflect back before replying." }],
  ["repair_sentence", { renderer: "write", placeholder: "Own it. Name the impact. Ask what helps.", label: "The repair sentence", note: "Three moves, one line." }],
  ["boundary_script", { renderer: "write", placeholder: "Say the no without the lecture.", label: "The boundary", note: "No explanation unless asked." }],
  ["appreciation_send", { renderer: "write", placeholder: "Send the thing you keep not saying.", label: "The appreciation", sealLabel: "Send it privately if you can" }],
  ["message_draft", { renderer: "write", placeholder: "Draft it here; send when calm.", label: "The draft", note: "Draft here. Send when you are calm." }],
  ["council_vote", { renderer: "select", label: "Which voice speaks loudest?", options: [{ id: "critic", label: "The critic" }, { id: "healer", label: "The healer" }, { id: "wild", label: "The wild one" }, { id: "witness", label: "Full witness" }], payloadKey: "voice" }],
  ["shared_checkin", { renderer: "checklist", items: ["Both name the mood", "Both name the capacity"], required: [0], note: "Both name first. Then listen." }],
  ["consent_card", { renderer: "checklist", items: ["What is welcome", "What is not", "What is unsure"], required: [0], note: "Name the welcome, the no, the unsure." }],
  ["co_session_invite", { renderer: "meta", label: "Invite one person into a shared sitting", options: [{ id: "one", label: "One person" }, { id: "pair", label: "A pair" }, { id: "circle", label: "The circle" }], payloadKey: "invite" }],

  // — Behavior —
  ["commitment_contract", { renderer: "write", placeholder: "Write the when, where, and how.", label: "The contract", sealLabel: "Fix it in the heart" }],
  ["implementation_intention", { renderer: "plan", label: "If X happens, I will Y", rungs: ["If X happens", "Then I will Y"], payloadKey: "if_then" }],
  ["habit_stack", { renderer: "plan", label: "After [anchor], I will [tiny act]", rungs: ["Anchor", "Tiny act", "One kindness"], payloadKey: "stack" }],
  ["exposure_ladder", { renderer: "plan", label: "Ten rungs, easy to edge", rungs: ["Rung 1: easy", "Rung 2", "Rung 3", "Rung 4", "Rung 5", "Rung 6", "Rung 7", "Rung 8", "Rung 9", "Rung 10: the edge"], payloadKey: "rung" }],
  ["urge_surf", { renderer: "timer", note: "Ride the wave without obeying it." }],
  ["delay_timer", { renderer: "timer", note: "Ten minutes before deciding." }],
  ["reward_builder", { renderer: "select", label: "Choose a reward that does not erase the work", options: [{ id: "walk", label: "A ten-minute walk" }, { id: "tea", label: "A warm tea" }, { id: "music", label: "A piece of music" }, { id: "nap", label: "A nap" }], payloadKey: "reward" }],
  ["accountability_pact", { renderer: "write", placeholder: "Who will know, and when?", label: "The pact", note: "Keep the witness kind." }],
  ["friction_mapper", { renderer: "checklist", items: ["Remove one step", "Change the default", "Open the light"], required: [0], note: "Remove the friction, keep the act." }],
  ["environment_design", { renderer: "plan", label: "Change the room", rungs: ["One step removed", "The default changed"], payloadKey: "environment" }],

  // — Integration —
  ["carry_forward", { renderer: "insight", label: "One thing to bring into the next hour", placeholder: "The one thing" }],
  ["next_step", { renderer: "plan", label: "The smallest next action", rungs: ["The smallest next action"], payloadKey: "next" }],
  ["sleep_prep", { renderer: "checklist", items: ["Dim the light", "Cool the room", "Unplug"], required: [0], note: "Unplug, cool, and close." }],
  ["tomorrow_plan", { renderer: "plan", label: "One priority and one kindness", rungs: ["One priority", "One kindness"], payloadKey: "tomorrow" }],
  ["archive_trail", { renderer: "gallery", label: "Where this sitting lives now", options: [{ id: "session", label: "In this session" }, { id: "sittings", label: "Across sittings" }, { id: "lineage", label: "In the lineage" }], freeText: { label: "The trace", placeholder: "One line" } }],
  ["return_ticket", { renderer: "meta", label: "Book the next sitting before you leave", options: [{ id: "tonight", label: "Tonight" }, { id: "tomorrow", label: "Tomorrow" }, { id: "week", label: "This week" }], payloadKey: "return" }],

  // — Creative —
  ["sand_mandala", { renderer: "gallery", label: "Build it slowly; sweep it at the end", options: [{ id: "pattern", label: "Pattern" }, { id: "arc", label: "Arcs" }, { id: "still", label: "Stillness" }, { id: "open", label: "Open" }], freeText: { label: "What it carries", placeholder: "One line" } }],
  ["raga_builder", { renderer: "music", label: "Choose a scale and let it loop", options: [{ id: "morning", label: "Morning" }, { id: "evening", label: "Evening" }, { id: "still", label: "Still" }, { id: "storm", label: "Storm" }] }],
  ["kolam_draw", { renderer: "gallery", label: "One continuous line, no planning", options: [{ id: "line", label: "One line" }, { id: "field", label: "A dotted field" }, { id: "door", label: "Pattern with a door" }], freeText: { label: "The line", placeholder: "One sentence" } }],
  ["story_choice", { renderer: "select", label: "Which next chapter is true?", options: [{ id: "mine", label: "The one you write" }, { id: "inherited", label: "The one you inherited" }, { id: "imagined", label: "The one you imagine" }], payloadKey: "chapter" }],
  ["archetype_picker", { renderer: "gallery", label: "Which figure is walking with you?", options: [{ id: "wanderer", label: "The wanderer" }, { id: "builder", label: "The builder" }, { id: "witness", label: "The witness" }, { id: "teacher", label: "The teacher" }, { id: "still", label: "The still one" }], freeText: { label: "A line from the figure", placeholder: "What does it say?" } }],
  ["insight_deck", { renderer: "gallery", label: "Draw one card; answer it honestly", options: [{ id: "today", label: "Today" }, { id: "morning", label: "Morning" }, { id: "door", label: "The doorway" }, { id: "mirror", label: "The mirror" }], freeText: { label: "The card", placeholder: "What does it say?" } }],
  ["dream_capture", { renderer: "write", placeholder: "Before it dissolves.", label: "The dream", sealLabel: "Keep it safe" }],
  ["mood_board", { renderer: "gallery", label: "Arrange images for the state you want", options: [{ id: "warm", label: "Warm" }, { id: "cool", label: "Cool" }, { id: "quiet", label: "Quiet" }, { id: "alive", label: "Alive" }], freeText: { label: "The state", placeholder: "One line" } }],
  ["altar_scene", { renderer: "gallery", label: "Compose a scene to return to", options: [{ id: "light", label: "Light" }, { id: "water", label: "Water" }, { id: "breath", label: "Breath" }, { id: "voice", label: "Voice" }], freeText: { label: "The scene", placeholder: "One sentence" } }],
  ["rhythm_pad", { renderer: "music", options: [{ id: "slow", label: "Slow pulse" }, { id: "light", label: "Gentle tap" }, { id: "breath", label: "Breath sync" }], note: "Tap a slow pulse and breathe with it." }],

  // — Session meta —
  ["agenda_map", { renderer: "meta", label: "See the arc before you enter it", options: [{ id: "arrive", label: "Arrive" }, { id: "attune", label: "Attune" }, { id: "work", label: "Work" }, { id: "release", label: "Release" }, { id: "integrate", label: "Integrate" }, { id: "seal", label: "Seal" }], columns: 3, payloadKey: "arc" }],
  ["duration_chooser", { renderer: "meta", label: "Change the container", options: [{ id: "5", label: "5 min" }, { id: "10", label: "10 min" }, { id: "20", label: "20 min" }, { id: "30", label: "30 min" }], columns: 2, payloadKey: "minutes" }],
  ["guide_presence", { renderer: "select", label: "Silent, gently guiding, or in dialogue?", options: [{ id: "silent", label: "Silent" }, { id: "guiding", label: "Gently guiding" }, { id: "dialogue", label: "In dialogue" }], payloadKey: "presence" }],
  ["privacy_blur", { renderer: "meta", label: "Hide the content from the room", options: [{ id: "blur", label: "Blur the screen" }, { id: "chat", label: "Keep chat private" }, { id: "lock", label: "Lock the screen" }], payloadKey: "privacy" }],
  ["journal_lock", { renderer: "meta", label: "Keep this entry private to this device", options: [{ id: "device", label: "This device" }, { id: "cloud", label: "This device + cloud" }, { id: "off", label: "Keep it off-device" }], payloadKey: "lock" }],
  ["widget_gallery", { renderer: "gallery", label: "Change what this step uses", options: [{ id: "arrive", label: "Arrive" }, { id: "attune", label: "Attune" }, { id: "work", label: "Work" }, { id: "release", label: "Release" }, { id: "integrate", label: "Integrate" }, { id: "seal", label: "Seal" }], columns: 3, freeText: { label: "One line", placeholder: "Why this step?" } }],
  ["session_replay", { renderer: "summary", note: "Walk the arc again, without the content." }],
  ["companion_mode", { renderer: "meta", label: "Quiet, reflective, or challenging?", options: [{ id: "quiet", label: "Quiet" }, { id: "reflective", label: "Reflective" }, { id: "challenging", label: "Challenging" }], payloadKey: "mode" }],

  // — Signals —
  ["pulse_check", { renderer: "signal", kind: "pulse", needs: ["camera"], label: "A rough pulse before and after" }],
  ["hrv_link", { renderer: "signal", kind: "hrv", needs: ["wearable"], label: "Read the strap if it is connected" }],
  ["breath_rate_mic", { renderer: "signal", kind: "breath-rate", needs: ["mic"], label: "Estimate pace from the microphone" }],
  ["voice_calm", { renderer: "signal", kind: "voice-calm", needs: ["mic"], label: "A gentle tone reading, not a verdict" }],
  ["sleep_import", { renderer: "signal", kind: "sleep", needs: ["wearable"], label: "Pull last night's sleep if available" }],
  ["screen_time", { renderer: "signal", kind: "screen-time", needs: [], label: "See today's load beside the practice" }],
  ["sud_scale", { renderer: "scale", min: 0, max: 100, low: "0", high: "100", payloadKey: "charge", label: "Charge, without judgement" }],
  ["progress_trace", { renderer: "summary", note: "The last seven sittings, no streak." }],
];

export const GENERATED: Record<string, WidgetImpl> = Object.fromEntries(
  specs.map(([id, config]) => [id, buildRenderer(config)]),
);

export const GENERATED_IDS = Object.keys(GENERATED);
