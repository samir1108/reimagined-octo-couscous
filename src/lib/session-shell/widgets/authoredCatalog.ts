import type { StepWidgetDefinition, WidgetConfig, WidgetEngine, WidgetFamily } from "./types";
import { WIDGET_OVERRIDES, type WidgetOverride } from "./authoredRich";

type AuthoredRow = [id: string, label: string, instruction: string];
interface Pack {
  family: WidgetFamily;
  engine: WidgetEngine;
  seconds: number;
  intensity: 1 | 2 | 3 | 4 | 5;
  rows: AuthoredRow[];
}

const packs: Pack[] = [
  {
    family: "stillness", engine: "selection", seconds: 60, intensity: 1,
    rows: [
      ["arrival_room", "Arrive in the Room", "Choose one thing you see, one sound you hear, and one point of contact."],
      ["arrival_posture", "Choose a Posture", "Choose seated, standing, lying down, or moving; comfort comes first."],
      ["arrival_anchor", "Choose an Anchor", "Pick breath, sound, touch, or sight as your home base for this sitting."],
      ["arrival_eyes", "Set Your Gaze", "Choose eyes open, softly focused, or closed; change it whenever you need."],
      ["arrival_pace", "Set a Pace", "Choose slow, ordinary, or brief; there is no need to push."],
      ["arrival_boundary", "Set a Boundary", "Choose a topic or practice you do not want to explore today."],
      ["arrival_support", "Choose Support", "Choose quiet, a timer, a written cue, or a pause between steps."],
      ["arrival_intention", "Name an Intention", "Choose one quality you want to bring to the next few minutes."],
      ["arrival_need", "Name a Need", "Choose rest, clarity, expression, connection, movement, or no particular need."],
      ["arrival_readiness", "Check Readiness", "Choose ready, unsure, or not today; each is a valid starting point."],
      ["arrival_time", "Choose Your Time", "Select the time you can comfortably give this practice."],
      ["arrival_energy", "Check Your Energy", "Choose low, medium, or high energy so the practice can meet you there."],
      ["arrival_emotion", "Name the Weather", "Choose a word for the emotional weather without needing to explain it."],
      ["arrival_focus", "Choose a Focus", "Select one experience to notice rather than trying to work on everything."],
      ["arrival_privacy", "Choose What to Save", "Choose whether to save a response, keep it only for this session, or skip writing."],
      ["arrival_sensory", "Choose a Sense", "Select the easiest sense to notice right now: sight, sound, touch, smell, or taste."],
      ["arrival_comfort", "Comfort Check", "Choose comfortable, adjust, or stop before beginning the next practice."],
      ["arrival_language", "Choose Your Words", "Choose a simple word or phrase that feels natural for this session."],
      ["arrival_goal", "Pick One Goal", "Choose observe, settle, understand, express, or take one small action."],
      ["arrival_start", "Begin with One Breath", "Choose whether to take one comfortable breath or begin without changing the breath."],
    ],
  },
  {
    family: "stillness", engine: "observation", seconds: 180, intensity: 1,
    rows: [
      ["open_observation_attention", "Open Observation", "Watch what appears and fades; mark a notice without trying to change it."],
      ["thought_label_thought", "Label a Thought", "When a thought appears, mark planning, memory, judgment, worry, image, or other."],
      ["observe_thought_speed", "Thought-Speed Noticing", "Notice when thoughts speed up, slow down, or pause; do not force a pause."],
      ["observe_inner_voice", "Inner Voice Noticing", "Notice the tone of inner speech without treating it as a command."],
      ["observe_repetition", "Repeated Thought Noticing", "Mark when the same thought returns; notice the return rather than its truth."],
      ["observe_emotion_shift", "Emotion Change Noticing", "Mark an emotion as it shifts in intensity, location, or quality."],
      ["observe_impulse", "Impulse Noticing", "Notice an urge, pause for one breath, then choose whether to act."],
      ["observe_attention_pull", "Attention-Pull Noticing", "Mark what pulls attention and what helps it return."],
      ["observe_gap", "Pause Noticing", "Notice a quiet gap if one occurs; do not try to manufacture one."],
      ["observe_judgment", "Judgment Catcher", "When a judgment appears, label it and return to what you can directly see."],
      ["observe_memory", "Memory as an Event", "Notice a memory arrive as an image, words, or feeling; let it change naturally."],
      ["observe_future", "Future Thought Noticing", "Notice when attention moves to the future, then name the next present sensation."],
      ["observe_story", "Story Noticing", "Notice the story around an event and separate it from the event itself."],
      ["observe_uncertainty", "Uncertainty Noticing", "Mark the feeling of not knowing; allow the question to remain open."],
      ["observe_reaction", "Reaction Noticing", "Notice the first reaction, the body response, and any later change."],
      ["observe_silence", "Sound and Silence", "Notice a sound arrive and fade, then rest with whatever sound follows."],
      ["observe_seeing", "Seeing Noticing", "Notice color, shape, and movement before naming the object."],
      ["observe_breath_natural", "Natural Breath Observation", "Notice the breath at one location without making it deeper or slower."],
      ["observe_sensation_change", "Sensation Change Tracker", "Mark a sensation's location and notice whether it moves, changes, or stays."],
      ["observe_return", "Return Counter", "Tap once each time attention returns to your chosen anchor, without scoring yourself."],
    ],
  },
  {
    family: "mind", engine: "inquiry", seconds: 240, intensity: 2,
    rows: [
      ["self_inquiry_thought", "Who Notices the Thought?", "When a thought appears, ask: what do I directly notice before I answer?"],
      ["neti_neti_attention", "Not This, Not That", "Explore “not this” as a question about identification, not a denial of experience."],
      ["inquiry_body_sensation", "Body and Experience", "Can you notice a body sensation without making it the whole of your identity?"],
      ["inquiry_thought_owner", "Thought Owner", "How does the sense “this is my thought” appear in this moment?"],
      ["inquiry_emotion_owner", "Emotion and Identity", "Can an emotion be present without defining everything you are?"],
      ["inquiry_watcher", "Watcher and Watched", "Notice the difference between a changing experience and noticing that it changes."],
      ["inquiry_name", "Name and Experience", "What is present before you describe yourself by name or role?"],
      ["inquiry_role", "Role and Self", "Which role is active now, and what remains outside that role?"],
      ["inquiry_control", "What Can Be Controlled?", "What part of this moment can you influence, and what part cannot be controlled?"],
      ["inquiry_choice", "The Space Before Choice", "Notice the options, the body response, and the moment a choice becomes clear."],
      ["inquiry_desire", "Desire and Need", "What does this desire promise, and what need might be underneath it?"],
      ["inquiry_fear", "Fear and Protection", "What is the fear trying to protect, and what does it ask you to do?"],
      ["inquiry_attention_source", "Where Attention Goes", "Can you notice attention moving without deciding that it moved incorrectly?"],
      ["inquiry_label", "Before the Label", "What can you notice about this experience before you name it?"],
      ["inquiry_memory_self", "Memory and Self-Story", "Which part is a remembered event, and which part is the meaning added today?"],
      ["inquiry_awareness_boundary", "Edges of Attention", "What feels inside or outside attention right now, and how certain is that boundary?"],
      ["inquiry_silence", "Silence Without Chasing", "If a pause is here, notice it; if not, notice what is here instead."],
      ["inquiry_observer_location", "Where Is the Observer?", "Notice where the sense of observing seems located; allow “I don’t know” as an answer."],
      ["inquiry_belief", "Question a Belief", "What evidence supports this belief, and what evidence complicates it?"],
      ["inquiry_uncertainty", "Stay with the Question", "What changes when you let this question remain unanswered for a moment?"],
    ],
  },
  {
    family: "devotion", engine: "jap", seconds: 180, intensity: 1,
    rows: [
      ["japa_count_effort", "Tap-to-Count Japa", "Choose a phrase and tap once per repetition; keep the pace comfortable."],
      ["japa_27", "27-Repetition Mala", "Complete 27 repetitions of a phrase you choose, with no need to hurry."],
      ["japa_half_mala", "54-Repetition Mala", "Complete a half cycle; pause whenever your hand or attention needs rest."],
      ["japa_full_mala", "108-Repetition Mala", "Complete a full cycle with a user-chosen phrase and optional pauses."],
      ["japa_silent", "Silent Japa", "Repeat your chosen phrase mentally and tap when one repetition is complete."],
      ["japa_spoken", "Spoken Japa", "Repeat your chosen phrase softly or aloud at a volume that feels comfortable."],
      ["japa_listening", "Listen to the Phrase", "Hear one repetition fully before beginning the next."],
      ["japa_breath", "Breath-Paired Japa", "Pair one chosen phrase with natural breathing; do not hold or force the breath."],
      ["japa_soham", "So-Ham Repetition", "Try “So-Ham” as an optional phrase; switch to your own phrase at any time."],
      ["japa_om", "Om Repetition", "Use “Om” only if it is meaningful to you; otherwise enter a phrase of your choice."],
      ["japa_gratitude", "Gratitude Repetition", "Repeat a short phrase of thanks that feels true rather than forced."],
      ["japa_sankalpa", "Resolve Repetition", "Repeat one realistic intention in the present tense."],
      ["japa_walking", "Walking Japa", "Pair repetitions with comfortable steps; stop if attention to walking is needed."],
      ["japa_bead", "Mala Bead Counter", "Advance a visual bead for each repetition and pause at the marker."],
      ["japa_call_response", "Call and Response", "Listen to a short phrase, repeat it once, and notice the silence after."],
      ["japa_pause", "Space Between Repetitions", "Notice the pause after each phrase without lengthening it."],
      ["japa_21", "21-Repetition Practice", "Complete a brief cycle and choose whether to continue or close."],
      ["japa_custom", "Your Own Phrase", "Enter a phrase that is personal, respectful, and comfortable to repeat."],
      ["japa_compassion", "Kindness Repetition", "Repeat a kind wish for yourself or another person, without demanding a feeling."],
      ["japa_close", "Close the Mala", "Finish the current repetition, pause, and choose one quality to carry forward."],
    ],
  },
  {
    family: "breath", engine: "breath", seconds: 180, intensity: 1,
    rows: [
      ["breath_natural", "Natural Breath Watch", "Notice breathing at one comfortable point; let its rhythm remain unchanged."],
      ["breath_nostril", "Nostril Sensation Anchor", "Notice airflow at the nostrils without trying to deepen the breath."],
      ["breath_belly", "Belly Movement Watch", "Notice natural movement around the abdomen; soften attention if it feels uncomfortable."],
      ["breath_exhale", "Exhale Awareness", "Follow each exhale to its natural end; do not extend or hold it."],
      ["breath_count_to_ten", "Count Ten Breaths", "Count natural breaths to ten, then restart gently if you lose count."],
      ["breath_sound", "Breath Sound Listening", "Listen to the sound of one natural breath, then the next."],
      ["breath_texture", "Breath Texture Scan", "Notice whether the breath feels smooth, uneven, light, or unclear."],
      ["breath_body_map", "Breath-and-Body Map", "Mark where breath sensations are noticeable without expecting a particular pattern."],
      ["breath_comfortable_pace", "Comfortable Pace", "Follow a gentle visual pace only while it remains comfortable; stop pacing at any time."],
      ["breath_long_exhale", "Easy Longer Exhale", "If comfortable, let the exhale be slightly longer; return to natural breathing immediately if strained."],
      ["breath_sigh", "Gentle Sigh Release", "Try one or two easy sighs; stop if light-headed or uncomfortable."],
      ["breath_hum", "Humming Exhale", "Optionally hum softly on an exhale, then notice the vibration."],
      ["breath_pause_noticing", "Natural Pause Noticing", "Notice any natural pause between breaths without extending it."],
      ["breath_walking", "Breath While Walking", "Notice breath alongside ordinary steps; prioritize safe walking and surroundings."],
      ["breath_anchor_switch", "Breath-to-Room Switch", "Move attention from breath to room sounds and back at a comfortable pace."],
      ["breath_three", "Three-Breath Reset", "Notice three comfortable breaths without changing their depth or speed."],
      ["breath_pattern_choice", "Choose a Breath Pattern", "Choose natural breathing or a gentle pace; skip patterns that feel forced."],
      ["breath_uncontrolled", "Let Breath Be", "Release deliberate pacing and observe how the breath moves by itself."],
      ["breath_mantra", "Phrase with the Breath", "Pair a short phrase with natural breathing without adding a breath hold."],
      ["breath_check_out", "Breath Comfort Check", "Rate comfort after the practice and choose to stop, rest, or continue naturally."],
    ],
  },
  {
    family: "body", engine: "body_map", seconds: 180, intensity: 1,
    rows: [
      ["body_scan_sensation", "Gentle Body Scan", "Move attention through body regions; skip or pause anywhere you prefer."],
      ["body_contact_sensation", "Feet and Floor", "Notice the floor supporting your feet and choose one steady contact point."],
      ["body_hands", "Hands and Temperature", "Notice warmth, coolness, pressure, or no clear sensation in the hands."],
      ["body_seat", "Seat Support", "Feel where the chair or surface supports you; adjust if there is discomfort."],
      ["body_jaw", "Jaw and Face Check", "Notice jaw, eyes, and forehead; soften only where it feels welcome."],
      ["body_shoulders", "Shoulder Drop Choice", "Notice shoulder position and choose to keep it or make a small adjustment."],
      ["body_pressure", "Pressure Map", "Mark one place of pressure and notice whether it changes over a few breaths."],
      ["body_temperature", "Temperature Noticing", "Notice a warm, cool, or neutral area without trying to change it."],
      ["body_posture", "Posture Adjustment", "Choose one small, comfortable posture change or keep still."],
      ["body_boundary", "Body Boundary Check", "Notice clothing, air, and support around you while keeping your eyes open if preferred."],
      ["body_palms", "Palm-to-Palm Anchor", "Touch palms lightly or imagine the contact; stop if touch is unwelcome."],
      ["body_tension", "Tension Slider", "Rate tension in one region before and after a gentle pause."],
      ["body_balance", "Supported Balance", "Choose a seated or safely supported standing balance check."],
      ["body_stretch", "One Gentle Stretch", "Choose a comfortable range of movement; stop before pain or strain."],
      ["body_needs", "Body Needs Picker", "Choose water, warmth, movement, rest, or another practical body need."],
      ["body_appreciation", "Body Appreciation", "Name one ordinary thing your body helped you do today."],
      ["body_orientation", "Body and Room", "Notice one body contact point, then name an object in the room."],
      ["body_release", "Release One Hold", "Notice a place of holding and let it be unchanged or soften slightly."],
      ["body_movement_contrast", "Move, Then Notice", "Make one gentle movement, return to stillness, and compare sensations."],
      ["body_ground_close", "Ground and Close", "Feel your support, open your gaze, and choose whether to continue or stop."],
    ],
  },
  {
    family: "heart", engine: "emotion", seconds: 120, intensity: 1,
    rows: [
      ["emotion_noticing_emotion", "Name the Feeling", "Choose an emotion that fits now, or select unsure without forcing a label."],
      ["emotion_intensity", "Feeling Intensity", "Rate the feeling's intensity without treating the number as a judgment."],
      ["emotion_need", "Need Beneath a Feeling", "Choose a possible need that may be present; leave it unanswered if uncertain."],
      ["emotion_allow", "Allow One Feeling", "Give a feeling room for a few breaths without demanding that it change."],
      ["emotion_compassion", "Kindness to Yourself", "Choose one kind, believable sentence for this moment."],
      ["emotion_common", "Shared Humanity", "Remember that difficulty is part of human life; do not compare your experience."],
      ["emotion_self_metta", "Kind Wish for Self", "Offer yourself one kind wish, even if it feels neutral rather than warm."],
      ["emotion_friend_metta", "Kind Wish for a Friend", "Choose a friend and offer a respectful wish for their well-being."],
      ["emotion_stranger_metta", "Goodwill for a Stranger", "Offer a simple wish for someone you do not know well."],
      ["gratitude_detail_effort", "Specific Gratitude", "Name one small thing you appreciate, the concrete detail, and why it matters."],
      ["emotion_anger_pause", "Pause with Anger", "Notice heat or urgency, then choose one safe next action or a pause."],
      ["emotion_sadness_support", "Support for Sadness", "Choose company, rest, expression, grounding, or another form of support."],
      ["emotion_fear_care", "Care for Fear", "Name what fear may be protecting and choose a gentle next step."],
      ["emotion_grief_space", "Space for Grief", "Choose whether to sit, write, ground, or stop; there is no required outcome."],
      ["emotion_self_forgiveness", "Self-Forgiveness Reflection", "Name what you regret and one responsible action without demanding self-forgiveness."],
      ["emotion_release_boundary", "Release or Boundary", "Choose whether release, distance, repair, or no decision is right for now."],
      ["emotion_wave", "Emotion Wave", "Rate the feeling now and later to notice change without making change the goal."],
      ["emotion_body_link", "Feeling in the Body", "Select where a feeling is noticeable and whether that is comfortable to explore."],
      ["emotion_name_allow", "Name and Allow", "Name the feeling, then choose stay, write, ground, or stop."],
      ["emotion_close", "Feeling Check-Out", "Recheck the feeling and choose what support would help after this step."],
    ],
  },
  {
    family: "mind", engine: "reflection", seconds: 180, intensity: 2,
    rows: [
      ["mind_fact_story", "Fact or Story", "Separate observable facts about the situation from the meaning added afterward."],
      ["mind_evidence", "Evidence Check", "List one piece of evidence for a belief and one piece that complicates it."],
      ["mind_alternative", "Another Explanation", "Write one alternative explanation that could also fit the facts."],
      ["mind_prediction", "Prediction Log", "Record what you predict, then choose when to review what actually happens."],
      ["mind_control", "Circle of Control", "Sort the issue into what you control, influence, and cannot control."],
      ["mind_assumption", "Assumption Catcher", "Name an assumption and one respectful way to check it."],
      ["mind_critic", "Translate the Critic", "Rewrite a critical thought as a concern or need without treating it as fact."],
      ["mind_extremes", "Find the Middle", "Notice all-or-nothing wording and write a more balanced alternative."],
      ["mind_should_choice", "Should to Choice", "Turn one “should” into a chosen action, a request, or something to release."],
      ["mind_perspective", "Perspective Shift", "Describe the situation from one other plausible viewpoint."],
      ["mind_cost", "Thought Cost Check", "Notice what following a thought does to attention, body, and next action."],
      ["mind_decision", "Decision Trade-Offs", "Compare two options by values, likely costs, and what remains uncertain."],
      ["mind_problem_steps", "Problem-Solving Ladder", "Define the problem, name one obstacle, and choose a small test."],
      ["mind_loop_map", "Mental Loop Map", "Map trigger, repeated thought, and one possible interruption point."],
      ["mind_certainty", "Certainty Slider", "Rate confidence in a belief and name what information could change it."],
      ["mind_delay_action", "Thought-to-Action Pause", "Choose act, wait, ask, or gather information before responding."],
      ["mind_worry_window", "Worry Window", "Write the worry, what is controllable, and when you will revisit it."],
      ["mind_question", "Question the Question", "Write the question beneath the worry and what an answer would change."],
      ["mind_focus", "Focus Debrief", "Name what pulled attention and what helped it return."],
      ["mind_unknown", "Keep One Unknown", "Choose one uncertainty you can let remain open for now."],
    ],
  },
  {
    family: "mind", engine: "writing", seconds: 180, intensity: 1,
    rows: [
      ["write_one_line", "One Honest Line", "Write one sentence you can stand behind today."],
      ["write_free_page", "Unedited Page", "Write continuously about what is here; stop when you have said enough."],
      ["write_three_beats", "Event, Feeling, Need", "Write what happened, what you felt, and what you need next."],
      ["write_unsent_letter", "Unsent Letter", "Draft a message without sending it; keep the choice to discard it."],
      ["write_voice_note", "Voice Note", "Record a short spoken reflection and decide whether to save or delete it."],
      ["write_image", "Image to Words", "Describe an image that represents this moment without interpreting it."],
      ["write_dream", "Dream Detail Log", "Record remembered dream details without forcing a meaning."],
      ["write_small_win", "Small Win Capture", "Name one small thing you handled and the action you took."],
      ["write_lesson", "Difficulty to Learning", "Write one thing a difficult moment taught you without calling it good."],
      ["write_question", "Question Journal", "Write one question you care about and why it matters."],
      ["write_future_self", "Note to Future Self", "Write one realistic, kind sentence for your future self."],
      ["write_memory", "Memory Snapshot", "Capture one sensory detail from a memory and return to the present."],
      ["write_metaphor", "Metaphor Builder", "Describe your present state as a metaphor, then say where it does not fit."],
      ["write_values", "Values Journal", "Write about one moment that matched or conflicted with a value."],
      ["write_thanks", "Gratitude Letter Draft", "Draft a specific thank-you that names what the person did."],
      ["write_boundary", "Boundary Sentence Draft", "Write a clear, respectful sentence about what you can or cannot do."],
      ["write_need", "Feeling and Need", "Write a feeling and a possible need without assuming certainty."],
      ["write_highlight", "Session Highlight", "Save one useful moment from this session in your own words."],
      ["write_uncertainty", "Known and Unknown", "Write what is known, what is unknown, and the next check you can make."],
      ["write_close", "Close the Page", "Choose save, discard, or revisit later; your writing can remain private."],
    ],
  },
  {
    family: "movement", engine: "guided", seconds: 150, intensity: 1,
    rows: [
      ["move_shoulder_roll", "Shoulder Roll", "Roll shoulders gently within a comfortable range, then pause and notice."],
      ["move_hand_stretch", "Hand Stretch", "Open and close the hands slowly; stop before discomfort."],
      ["move_neck_check", "Neck Comfort Check", "Choose a small, pain-free neck movement or skip movement entirely."],
      ["move_weight_shift", "Weight Shift", "While supported, shift weight gently and notice the change in contact."],
      ["move_mindful_walk", "Mindful Step", "Take a few safe steps and notice foot contact, then return attention to the path."],
      ["move_slow_turn", "Slow Turn", "Turn gently within a comfortable range and notice the room change."],
      ["move_reach_return", "Reach and Return", "Reach within comfort, return to rest, and notice what changed."],
      ["move_side_stretch", "Side Stretch Choice", "Choose one side for a gentle stretch or keep a neutral posture."],
      ["move_shake_settle", "Shake and Settle", "Optionally shake hands lightly, then notice the stillness that follows."],
      ["move_follow_impulse", "Follow a Small Impulse", "Choose a small movement the body wants and stop whenever you choose."],
      ["move_chair_press", "Chair Press Grounding", "Press hands gently into thighs or armrests, then release."],
      ["move_foot_roll", "Foot Roll", "Shift pressure across the soles while seated or supported."],
      ["move_posture_change", "Posture Change", "Choose to sit, stand, adjust, or stay as you are."],
      ["move_tai_chi_shift", "Slow Weight Transfer", "Follow a supported, slow weight shift without forcing balance."],
      ["move_balance_option", "Balance Option", "Choose seated balance, supported standing, or skip."],
      ["move_stretch_picker", "Choose a Stretch", "Select one comfortable area to stretch and keep the range easy."],
      ["move_contrast", "Movement and Stillness", "Move gently, pause, and compare sensations without judging them."],
      ["move_walk_sound", "Steps and Sounds", "Alternate attention between safe foot contact and surrounding sounds."],
      ["move_body_led", "Body-Led Pause", "Stop moving and notice what sensations remain."],
      ["move_check_out", "Movement Check-Out", "Rate comfort and choose rest, another movement, or completion."],
    ],
  },
  {
    family: "sound", engine: "observation", seconds: 180, intensity: 1,
    rows: [
      ["sound_observation_sound", "Near, Middle, Far", "Notice the nearest, middle-distance, and farthest sounds you can hear."],
      ["sound_fade", "Sound Fade Tracker", "Choose one sound and notice its volume change or fade."],
      ["sense_color", "Color Anchor", "Choose one color nearby and notice its shade, edges, and surrounding space."],
      ["sense_soft_gaze", "Soft Gaze", "Keep eyes open and widen attention to the visual field without staring."],
      ["sense_object", "Single-Object Looking", "Observe one object’s shape and color before naming what it is for."],
      ["sense_peripheral", "Peripheral Vision", "Notice what is at the edges of sight while keeping your gaze comfortable."],
      ["sense_texture", "Texture Explorer", "Choose a safe object and notice texture through touch, or observe it visually."],
      ["sense_scent", "Scent Noticer", "Notice a scent if present; “none noticed” is a complete response."],
      ["sense_taste", "Taste Awareness", "Notice one sip or bite slowly and stop if taste attention is uncomfortable."],
      ["sense_light_shadow", "Light and Shadow", "Observe a patch of light or shadow and notice its edges."],
      ["sense_nature", "Nature Detail", "Notice one natural detail nearby or in an image, without needing to interpret it."],
      ["sense_imagery_place", "Comfortable Place Image", "Imagine a familiar comfortable place, or choose room orientation instead."],
      ["sense_future_rehearsal", "Rehearse One Action", "Imagine the first practical step of an upcoming action, not the whole outcome."],
      ["sense_obstacle_preview", "Preview an Obstacle", "Name one likely obstacle and imagine a small, safe response."],
      ["sense_memory_place", "Supportive Sensory Memory", "Recall one supportive sensory detail only if it feels comfortable."],
      ["sense_sound_silence", "Sound to Space", "Notice a sound, then the space after it, without waiting for silence."],
      ["sense_visual_switch", "Near and Far Looking", "Shift gaze between a nearby and distant object at a comfortable pace."],
      ["sense_anchor_choice", "Choose a Sense Anchor", "Choose the least distracting sense available right now."],
      ["sense_stop_imagery", "End the Image", "End the visualization and name three things in the current room."],
      ["sense_check_out", "Sense Check-Out", "Choose which sense felt most grounding and whether to use it again."],
    ],
  },
  {
    family: "integration", engine: "intention", seconds: 120, intensity: 1,
    rows: [
      ["action_two_minutes", "Two-Minute Action", "Choose one useful action you can begin in two minutes."],
      ["action_if_then", "If-Then Plan", "Complete: if this obstacle happens, then I will try this small response."],
      ["action_next_step", "Next-Step Narrower", "Break an unclear task into the next visible action."],
      ["action_value", "Value to Action", "Connect one value to a behavior you can do today."],
      ["action_habit_cue", "Habit Cue", "Choose a cue and a small response you can repeat."],
      ["action_environment", "Make It Easier", "Choose one change to your environment that lowers friction."],
      ["action_rehearsal", "Commitment Rehearsal", "Say what you will do and when you will begin."],
      ["action_choice", "Act, Schedule, Ask, or Decline", "Choose a realistic next move rather than leaving the decision vague."],
      ["action_micro_act", "Start a Micro-Act", "Take one safe action now; stop at the agreed short time limit."],
      ["action_focus_sprint", "Focus Sprint Setup", "Choose one task and a short, realistic focus interval."],
      ["action_distraction", "Park a Distraction", "Write the distraction down and choose when to revisit it."],
      ["action_boundary", "Boundary Action", "Choose one respectful action that supports a boundary."],
      ["action_repair", "Repair Action", "Plan one accountable repair without demanding a particular response."],
      ["action_kindness", "Kindness Mission", "Choose one freely chosen act of kindness for today."],
      ["action_appreciation", "Gratitude in Action", "Choose one specific way to express appreciation."],
      ["action_rest", "Rest Permission", "Choose one deliberate rest action and when you will take it."],
      ["action_deadline", "Decision Review Time", "Set a time to revisit a decision instead of ruminating now."],
      ["action_evidence", "Progress Evidence", "Name one observable sign that would show a small step happened."],
      ["action_follow_up", "Follow-Up Reminder", "Choose when you will check what happened after taking the action."],
      ["action_close", "Carry One Intention", "Write one realistic intention to carry beyond this session."],
    ],
  },
  {
    family: "relational", engine: "writing", seconds: 180, intensity: 2,
    rows: [
      ["conversation_listen", "Listen Without Rehearsing", "Choose one conversation where you can listen before planning a reply."],
      ["conversation_reflect_back", "Reflect Back", "Draft a short paraphrase of what you heard before adding your view."],
      ["conversation_request", "Clear Request", "Turn a need into a specific request that leaves room for an answer."],
      ["conversation_boundary", "Respectful Boundary", "Draft a direct limit without an insult or a long defense."],
      ["conversation_repair", "Repair Preparation", "Write what happened, your part, the impact, and a possible repair."],
      ["conversation_perspective", "Two Perspectives", "Write your view and one plausible view the other person may hold."],
      ["conversation_thanks", "Specific Appreciation", "Draft a thank-you that names the action and why it mattered."],
      ["conversation_support", "Ask for Support", "Choose a person and write one concrete support request."],
      ["conversation_pause", "Conflict Pause", "Choose a pause phrase you can use before a conversation escalates."],
      ["conversation_intention", "Conversation Intention", "Choose listening, clarity, repair, or boundary as the aim."],
      ["conversation_consent", "Ask Before Advice", "Practice asking whether the other person wants advice, listening, or help."],
      ["conversation_unsent", "Unsent Response", "Draft a reaction, wait, and review it before deciding whether to send."],
      ["conversation_curiosity", "Curiosity Question", "Write one open question that invites the other person’s view."],
      ["conversation_assumption", "Assumption to Question", "Turn a guess about someone into a respectful question."],
      ["conversation_shared_goal", "Shared Goal", "Name one outcome both people might care about."],
      ["conversation_apology", "Apology Builder", "Draft what you did, the impact, your responsibility, and a repair."],
      ["conversation_release", "Release Without Reconciliation", "Choose what release means without requiring renewed contact."],
      ["conversation_energy", "Social Energy Check", "Choose connection, a smaller interaction, or quiet time."],
      ["conversation_quality", "Relationship Appreciation", "Name one specific action or quality you value in someone."],
      ["conversation_debrief", "Conversation Debrief", "Record what went well and one thing to try next time."],
    ],
  },
  {
    family: "sleep", engine: "guided", seconds: 150, intensity: 1,
    rows: [
      ["rest_day_unload", "Unload the Day", "List what can wait until tomorrow; choose one item to set aside."],
      ["rest_day_three_lines", "Day Review in Three Lines", "Record one event, one feeling, and one thing you can leave for tomorrow."],
      ["rest_body_release", "Gentle Body Release", "Notice tension and choose whether to soften, adjust, or leave it alone."],
      ["rest_breath", "Comfortable Breath Rest", "Follow natural breathing without pacing or holding."],
      ["rest_sound", "Sound for Rest", "Choose room tone, a gentle sound, or silence; keep the volume comfortable."],
      ["rest_light", "Low-Light Wind-Down", "Choose one screen-free transition that feels practical tonight."],
      ["rest_thought_parking", "Park a Thought", "Write one thought for tomorrow and choose when to revisit it."],
      ["rest_sankalpa", "Sleep Sankalpa", "Choose one gentle sentence for the night; skip affirmations that feel false."],
      ["rest_gratitude", "One Good Thing", "Name one small thing you appreciated today without forcing positivity."],
      ["rest_relaxation", "Progressive Relaxation Option", "Choose one comfortable region to tense lightly and release, or skip."],
      ["rest_nidra_setup", "Rest Practice Setup", "Choose posture, eye position, and a clear stop option before resting."],
      ["rest_restlessness", "Restlessness Choice", "Choose gentle movement, grounding, sound, or ending the practice."],
      ["rest_comfort", "Night Body Check", "Notice comfort and adjust bedding or posture if needed."],
      ["rest_worry_plan", "Worry to Plan", "Capture one worry and one reasonable time to review it."],
      ["rest_screen_exit", "Screen Exit Choice", "Choose a realistic time to put the device down."],
      ["rest_stop", "Safe-to-Stop Reminder", "End the practice and orient to the room before sleep."],
      ["rest_count", "Quiet Counting", "Count gently backward; losing count is fine, and finishing is optional."],
      ["rest_tension_choice", "Tension Release Choice", "Choose one region to rest, adjust, or leave unchanged."],
      ["rest_environment", "Sleep Environment Check", "Choose one practical room adjustment that supports rest."],
      ["rest_check_out", "Rest Reflection", "Name one thing that might make rest easier tonight."],
    ],
  },
  {
    family: "integration", engine: "reflection", seconds: 150, intensity: 1,
    rows: [
      ["session_reflection_choice", "Session Recap", "Select the moment or step that mattered most to you."],
      ["integration_before_after", "Before and After", "Compare your starting state with how you feel at the end."],
      ["integration_insight_action", "Insight to Action", "Connect one observation to one practical action, or choose no action."],
      ["integration_phrase", "Carry-Forward Phrase", "Save a short phrase from the session in your own words."],
      ["integration_usefulness", "Usefulness Rating", "Rate usefulness separately from comfort; both answers matter."],
      ["integration_skip_reason", "Skip Reflection", "Optionally choose why a step was skipped; no explanation is required."],
      ["integration_next_practice", "Choose What Comes Next", "Choose repeat, simplify, deepen, or change the next practice."],
      ["integration_preference", "Practice Preference", "Mark what you want more of, less of, or adjusted next time."],
      ["integration_bookmark", "Session Bookmark", "Save one moment you may want to revisit later."],
      ["integration_pattern", "Pattern Link", "Connect today’s observation to an earlier note, if one is available."],
      ["integration_milestone", "Personal Milestone", "Record a change that feels meaningful to you, however small."],
      ["integration_small_win", "Replay a Small Win", "Recall one thing you handled and what action made it possible."],
      ["integration_question", "Keep a Question Open", "Save one question without rushing to solve it."],
      ["integration_next_seed", "Next Session Seed", "Choose one topic you may want to explore in a future sitting."],
      ["integration_streak", "Consistency Without Judgment", "Notice your practice pattern without turning it into a score of worth."],
      ["integration_feedback", "Personalization Feedback", "Choose more like this, less like this, or adjust the difficulty."],
      ["integration_privacy", "Privacy Choice", "Choose what, if anything, should be saved from this session."],
      ["integration_ritual", "Closing Ritual", "Choose a comfortable closing breath, phrase, stretch, or bell."],
      ["integration_room", "Return to the Room", "Name where you are and what you will do immediately after this session."],
      ["integration_close", "Session Close", "Choose complete, save, or leave; the session ends on your terms."],
    ],
  },
];

function configFor(engine: WidgetEngine, row: AuthoredRow, index: number): WidgetConfig {
  const [, label, instruction] = row;
  switch (engine) {
    case "inquiry":
      return {
        question: instruction,
        contemplationSeconds: 90,
        allowReflection: true,
        reflectionPrompt: "What did you notice directly? What remains uncertain?",
      };
    case "observation":
      return {
        focus: label.toLowerCase().includes("sound") ? "sounds" : label.toLowerCase().includes("thought") ? "thoughts" : "open",
        categories: ["arose", "changed", "faded"],
        allowLogging: true,
        showCounter: true,
      };
    case "jap":
      return {
        targetCount: [21, 27, 54, 108][index % 4],
        mantra: ["So'ham", "I am here", "Peace", "My chosen phrase"][index % 4],
        showMala: index % 2 === 0,
        showProgress: true,
      };
    case "breath":
      return { pattern: "natural", showPhaseText: true, showOrb: true };
    case "emotion":
      return { prompt: instruction, allowIntensity: true };
    case "rating":
      return { prompt: instruction, min: 0, max: 10, labels: { 0: "Not present", 5: "Moderate", 10: "Strong" } };
    case "selection":
      return {
        prompt: instruction,
        options: [
          { id: "notice", label: "Notice" },
          { id: "write", label: "Write" },
          { id: "ground", label: "Ground" },
          { id: "skip", label: "Skip" },
        ],
        showAsCards: true,
      };
    case "writing":
      return { prompts: [instruction], minChars: 0, placeholder: "Write only what you choose to share." };
    case "reflection":
      return { prompt: instruction, guidedQuestions: ["What did you notice?", "What would you like to carry forward?"] };
    case "intention":
      return { prompt: instruction, placeholder: "I will…", maxLength: 180 };
    case "guided":
      return { phases: [{ label, seconds: 60, cue: instruction }] };
    case "body_map":
      return { showLabels: true, interactive: true };
    case "checklist":
      return { prompt: instruction, items: ["I noticed", "I chose", "I am ready to continue"], minSelections: 1 };
    case "experiment":
      return {
        instruction,
        steps: [
          { instruction: "Choose a small, safe next step.", durationSeconds: 30, prompt: instruction, inputType: "text" },
          { instruction: "Notice what happens.", durationSeconds: 30, prompt: "What did you observe?", inputType: "text" },
        ],
      };
    default:
      return { prompt: instruction };
  }
}

/**
 * Turn a curated row into a full widget definition.
 *
 * Pack defaults answer "what kind of practice is this"; a `WIDGET_OVERRIDES`
 * entry answers "what exactly does this one do". Overrides are optional, so the
 * catalog keeps growing while specific practices get specific behaviour.
 */
function definitionFor(pack: Pack, row: AuthoredRow, index: number): StepWidgetDefinition {
  const override: WidgetOverride | undefined = WIDGET_OVERRIDES[row[0]];
  const engine = override?.engine ?? pack.engine;
  const base = configFor(engine, row, index);
  const config: WidgetConfig = override?.config ? { ...base, ...override.config } : base;
  const note =
    override?.note ?? (engine === "inquiry" ? "Stay curious; pause and ground if the practice feels unsettling." : undefined);
  return {
    id: row[0],
    label: row[1],
    family: pack.family,
    engine,
    description: row[2],
    durationSeconds: override?.seconds ?? pack.seconds,
    intensity: override?.intensity ?? pack.intensity,
    tags: [pack.family, engine, row[0].split("_")[0]],
    config,
    note,
  };
}

export const CORE_STEP_WIDGETS: StepWidgetDefinition[] = packs.flatMap((pack) =>
  pack.rows.map((row, index) => definitionFor(pack, row, index)),
);

export const CORE_WIDGET_DEFAULTS: Record<WidgetFamily, string> = {
  stillness: "open_observation_attention",
  breath: "breath_natural",
  body: "body_scan_sensation",
  heart: "emotion_noticing_emotion",
  mind: "self_inquiry_thought",
  shadow: "self_inquiry_thought",
  devotion: "japa_count_effort",
  sound: "sound_observation_sound",
  movement: "move_weight_shift",
  energy: "arrival_energy",
  nature: "sense_nature",
  focus: "observe_attention_pull",
  sleep: "rest_day_unload",
  integration: "session_reflection_choice",
  relational: "conversation_listen",
  challenge: "action_micro_act",
};
