/**
 * Practice Atlas — the authored front door to the curriculum.
 *
 * The 118 x 10 x 10 curriculum is generative: every coordinate resolves to a
 * real catalog widget. The atlas is the human layer on top of it — 18 domains
 * of named, teachable practices (12 seeds x 2 depths = 432 practices), each
 * carrying a plain-language action, a duration, difficulty, the catalog widget
 * that runs it, a completion criterion and the measurable dimensions it moves.
 *
 * Nothing here invents measurement: every metric is a Living Human Model
 * dimension already owned by the domain, and the widget is resolved from the
 * shared step-widget catalog so the library can never drift from the engines.
 */

import type { PracticeId } from "@/types/practices";
import type { WidgetFamily } from "@/lib/session-shell/widgets/types";
import { STEP_WIDGETS } from "@/lib/session-shell/widgets/catalog";
import {
  CURRICULUM_DOMAINS,
  DEEPENING_STAGES,
  curriculumLevel,
  vLevelForCurriculumLevel,
  type CurriculumPractice,
  type CurriculumMetric,
} from "./curriculum";

export type AtlasDepth = "meet" | "deepen";

export interface AtlasSeed {
  title: string;
  action: string;
  /** Sub-level on the deepening ladder (1–10). */
  depth: number;
  minutes: number;
  family: WidgetFamily;
  /** What makes the rep countable. */
  completion: string;
}

const seed = (
  title: string,
  action: string,
  depth: number,
  minutes: number,
  family: WidgetFamily,
  completion: string,
): AtlasSeed => ({ title, action, depth, minutes, family, completion });

const OBSERVATION: AtlasSeed[] = [
  seed("Five-Sense Inventory", "Name what each sense is reporting right now, in order, without interpretation.", 1, 3, "focus", "all five senses have been named once"),
  seed("One Object, Ten Breaths", "Keep attention on a single object for ten breaths, returning each time it wanders.", 2, 4, "stillness", "ten breaths pass with attention returning each time"),
  seed("Sensory Field Without Labels", "Let hearing and touch stay unnamed — sensation before vocabulary.", 3, 5, "stillness", "one full minute passes without naming a sensation"),
  seed("The Invisible Gorilla", "Look for what attention edited out of the scene while you were busy.", 4, 4, "focus", "one thing you had filtered out has been noticed"),
  seed("Thought Arrival Log", "Mark the instant a thought begins, not the content of it.", 5, 5, "mind", "three thought arrivals are caught at their start"),
  seed("Colour Before Name", "See colour as colour before the word for it appears.", 6, 4, "stillness", "colour is seen without its label once"),
  seed("Peripheral Vision Sit", "Hold one point while the whole visual field stays open.", 7, 6, "focus", "the field stays wide for a full minute"),
  seed("Sound Distance Map", "Place each sound at its real distance from the body.", 8, 5, "nature", "five sounds are located by distance"),
  seed("Micro-Movement Scan", "Catch the smallest motion inside the body before it becomes gesture.", 9, 4, "body", "one micro-movement is caught before it completes"),
  seed("Observer of Observation", "Notice the one who is noticing, then let that be noticed too.", 10, 6, "stillness", "the observer has been seen as another appearance"),
  seed("Unnamed World", "Sit where nothing gets a name for the whole sitting.", 11, 8, "stillness", "the sitting ends with naming suspended"),
  seed("Attention Without Owner", "Let attention move on its own; nothing owns the movement.", 12, 9, "stillness", "attention moved without a controller"),
];

const SELF_INQUIRY: AtlasSeed[] = [
  seed("What Am I Feeling?", "Name the feeling without borrowing a story to explain it.", 1, 3, "mind", "the feeling is named in plain words"),
  seed("Where Did This Thought Come From?", "Follow one thought back to the moment before it was written.", 2, 4, "mind", "the thought's origin is located, not explained"),
  seed("Is This Belief True?", "Ask whether the belief survives without your agreement.", 3, 5, "mind", "the belief is tested, not defended"),
  seed("Who Is Thinking This?", "Turn the question toward the thinker until it runs out of answers.", 4, 6, "mind", "the question is held without an answer arriving"),
  seed("The Question That Stays", "Hold 'Who am I?' for the whole sitting without solving it.", 5, 8, "mind", "the question survives the full duration"),
  seed("Fear's First Sentence", "Find the exact first sentence fear speaks before the story.", 6, 5, "shadow", "the first sentence has been heard, not argued with"),
  seed("The Story Behind the Story", "Ask what the shame story is protecting.", 7, 6, "shadow", "the protected thing has been named once"),
  seed("Assuming Nothing", "Drop every assumption for one minute and see what is left.", 8, 5, "mind", "one assumption was seen as an assumption"),
  seed("The Seeker Is the Sought", "Look for the one who is looking.", 9, 7, "mind", "the search has turned back on itself"),
  seed("Silent Inquiry", "Let the question dissolve into silence instead of an answer.", 10, 8, "stillness", "the question ended in silence, not theory"),
  seed("Neti Neti", "Say 'not this, not this' to each appearance, including the sayer.", 11, 9, "mind", "the last candidate was also released"),
  seed("The Answer That Doesn't Arrive", "Sit with a real question and refuse every premature answer.", 12, 10, "mind", "no borrowed answer was accepted"),
];

const BREATH: AtlasSeed[] = [
  seed("Natural Breath Observation", "Watch the breath without changing its pace or depth.", 1, 3, "breath", "the breath was not altered for the full sitting"),
  seed("Ten-Breath Count", "Count ten breaths, then begin again at one.", 2, 3, "breath", "ten breaths are counted without losing the count"),
  seed("Extended Exhale", "Inhale four, exhale eight, letting the brake do its work.", 3, 4, "breath", "the exhale stays twice the inhale"),
  seed("Box Breath", "Four in, four hold, four out, four hold.", 4, 4, "breath", "the square stays even for several rounds"),
  seed("4-7-8 Wind-Down", "Use the down-regulating breath to quiet a loud mind.", 5, 4, "breath", "the pattern runs four rounds without strain"),
  seed("Coherent 5-5 Breath", "Five in and five out until the heart rate follows.", 6, 5, "breath", "breath and pulse settle into one rhythm"),
  seed("Breath at the Nostrils", "Feel the touch of air only where it enters.", 7, 4, "breath", "attention stays at the nostrils, not the chest"),
  seed("Diaphragm Hand Test", "Let the hand ride the belly; the chest stays quiet.", 8, 3, "body", "the belly moves before the chest"),
  seed("Breath Pause with Rest", "Pause after the exhale, then rest fully before the next in-breath.", 9, 5, "breath", "each hold is followed by a full rest"),
  seed("Skull-Shining Breath", "Short active exhales, gentle inhales, no force.", 10, 4, "breath", "the rhythm stays gentle for a full minute"),
  seed("Breath Through the Spine", "Let the inhale travel up the spine, the exhale down.", 11, 6, "energy", "the current is felt along the spine"),
  seed("Breath That Breathes Itself", "Stop breathing and let breathing happen on its own.", 12, 8, "breath", "the breath ran without a breather"),
];

const WITNESSING: AtlasSeed[] = [
  seed("Event Witnessing", "Watch the day's events without judging or steering them.", 1, 3, "stillness", "one event is watched with no verdict"),
  seed("Reaction Catch", "Catch a reaction in the second before it acts.", 2, 4, "mind", "one reaction was caught before acting"),
  seed("Loop Spotting", "See a familiar loop as it starts, not after it ends.", 3, 5, "mind", "the loop was named while it was live"),
  seed("Sakshi Bhav", "Hold the witness stance through the whole sitting.", 4, 6, "stillness", "the witness did not collapse into the content"),
  seed("The Gap After the Stimulus", "Rest in the space between a stimulus and your response.", 5, 5, "stillness", "the gap was felt before the response"),
  seed("Watching the Watcher", "Turn the witness toward itself.", 6, 7, "mind", "the witness became another object to witness"),
  seed("Emotion Without the 'I'", "Let an emotion arise without claiming it as mine.", 7, 5, "heart", "the emotion rose without becoming identity"),
  seed("Third-Person Day", "Narrate the day in the third person for one hour.", 8, 6, "mind", "the narration stays in the third person"),
  seed("Unclaimed Sensation", "Let sensation happen with no one receiving it.", 9, 6, "stillness", "sensation occurred without an owner"),
  seed("The Witness in Sleep", "Carry the witness toward the edge of sleep.", 10, 8, "sleep", "the witness was held until sleep approached"),
  seed("No One Reacting", "Let a provocation pass with nobody to react.", 11, 9, "shadow", "the provocation passed unclaimed"),
  seed("Turiya Glimpse", "Rest as the fourth state while waking experience continues.", 12, 10, "stillness", "the fourth state was touched once"),
];

const BODY: AtlasSeed[] = [
  seed("Full-Body Scan", "Move attention slowly from feet to crown.", 1, 5, "body", "the whole body has been visited once"),
  seed("Sensation Mapping", "Locate where an emotion lives in the body.", 2, 4, "body", "one emotion has a location"),
  seed("Weight and Support", "Let the chair and floor carry what you have been carrying.", 3, 3, "body", "the body's weight was fully given away"),
  seed("Joint-by-Joint Wake", "Wake each joint with the smallest possible motion.", 4, 5, "movement", "every joint moved once"),
  seed("Breath Into the Tight Place", "Breathe into one knot without trying to fix it.", 5, 5, "breath", "the knot softened without force"),
  seed("Body as Temple", "Sit as the body were a place of worship.", 6, 6, "body", "the sitting was offered to the body"),
  seed("Standing Interoception", "Stand still and feel the whole inner weather.", 7, 4, "body", "the inner weather was felt standing"),
  seed("Micro-Movement Release", "Let the body shake out what it stores, one part at a time.", 8, 5, "movement", "one stored charge was released"),
  seed("Pulse and Warmth", "Find pulse and warmth without touching.", 9, 5, "body", "pulse and warmth were both felt"),
  seed("Boundary Dissolve", "Let the skin's edge soften into the space around it.", 10, 7, "energy", "the boundary thinned"),
  seed("The Body's Own Intelligence", "Let the body choose the next move without instruction.", 11, 6, "movement", "one move arrived unplanned"),
  seed("Rest in the Flesh", "Rest as flesh, not as a self inside flesh.", 12, 8, "body", "the resting had no narrator"),
];

const BHAKTI: AtlasSeed[] = [
  seed("Three Gratitudes", "Name three things you did not earn.", 1, 3, "devotion", "three gratitudes are spoken"),
  seed("Name the Beloved", "Call the beloved by whatever name is true for you.", 2, 4, "devotion", "the name is spoken once"),
  seed("Kirtan Hum", "Hum until the chest vibrates with the sound.", 3, 5, "sound", "the hum is felt in the chest"),
  seed("Surrender Sentence", "Say one sentence that hands over what you cannot hold.", 4, 4, "devotion", "the sentence was said and released"),
  seed("Heart-Lotus Visualization", "See a lotus in the chest open on the inhale.", 5, 6, "heart", "the lotus opened once"),
  seed("Offering the Day", "Give the whole day away, including its failures.", 6, 5, "devotion", "the day was offered, failures included"),
  seed("Love Without Object", "Let love arise with nothing to point at.", 7, 8, "heart", "love arose without a target"),
  seed("Prayer Without Words", "Pray by attention alone.", 8, 6, "devotion", "the prayer had no words"),
  seed("The Guest at the Door", "Meet whatever arrives as an honoured guest.", 9, 6, "heart", "one unwanted guest was welcomed"),
  seed("Gratitude for the Unwanted", "Thank the thing you would never have chosen.", 10, 6, "heart", "the unwanted thing was thanked"),
  seed("Bhava Breathing", "Breathe a feeling, not air.", 11, 7, "devotion", "the breath carried the feeling"),
  seed("Dissolve Into the Beloved", "Let the one who prays dissolve into the prayer.", 12, 9, "devotion", "the pray-er was gone for one breath"),
];

const KARMA: AtlasSeed[] = [
  seed("One Selfless Act", "Do one useful thing nobody will see.", 1, 4, "integration", "the act was done unseen"),
  seed("Skill as Offering", "Offer the next task as craft, not as duty.", 2, 5, "focus", "the task was done as an offering"),
  seed("Results Released", "Do the work, then release the outcome completely.", 3, 5, "integration", "the result was released after the effort"),
  seed("Service Meditation", "Serve one person as the divine in front of you.", 4, 6, "heart", "one person was met as the divine"),
  seed("Nishkama Action", "Act from stillness rather than from want.", 5, 7, "integration", "the action began from stillness"),
  seed("The Unthanked Task", "Take the task no one thanks you for.", 6, 5, "integration", "the unthanked task was done"),
  seed("Action Without Witness", "Let one action have no audience at all.", 7, 5, "integration", "the action had no viewer"),
  seed("Work as Worship", "Treat the next hour as liturgy.", 8, 6, "focus", "the hour was treated as liturgy"),
  seed("Effort Then Release", "Give full effort, then step back entirely.", 9, 6, "integration", "full effort ended in a full step back"),
  seed("Giving Without Record", "Give something and forget it happened.", 10, 5, "heart", "the gift was forgotten"),
  seed("Duty Without Resentment", "Do the duty and let resentment be seen, not obeyed.", 11, 7, "shadow", "resentment was seen without acting"),
  seed("Stillness in the Middle of Doing", "Keep a still centre inside the busiest act.", 12, 8, "stillness", "the centre stayed still while the act moved"),
];

const JNANA: AtlasSeed[] = [
  seed("Who Hears This?", "Turn toward the hearer of the sound.", 1, 4, "mind", "the hearer was looked for"),
  seed("The Seer and the Seen", "Separate the seen from the seeing.", 2, 5, "mind", "the seen and the seen were distinguished"),
  seed("Everything Is Appearance", "Meet each appearance as appearance only.", 3, 6, "mind", "one appearance was seen as appearance"),
  seed("The Unfindable Self", "Look for the self and fail precisely.", 4, 7, "mind", "the self was not found"),
  seed("Truth Over Comfort", "Choose the true answer even when it costs.", 5, 6, "mind", "one comfortable lie was dropped"),
  seed("The Chain of Causes", "Trace one cause back until it thins out.", 6, 7, "mind", "the chain ended in groundlessness"),
  seed("The Known Is Not You", "Weigh each known thing: is this what I am?", 7, 6, "mind", "one known thing was disowned"),
  seed("Beyond the Pairs", "Rest where pleasure and pain are one movement.", 8, 8, "stillness", "the pair was seen as one"),
  seed("The Teaching in a Single Word", "Let one word carry the whole teaching.", 9, 6, "mind", "the word opened on its own"),
  seed("Knowledge That Frees", "Test whether this knowing loosens the grip.", 10, 7, "mind", "the knowing loosened one grip"),
  seed("The Last Concept", "Release the concept doing the releasing.", 11, 9, "mind", "the final concept was released"),
  seed("Silence That Knows", "Rest in silence that is not blank.", 12, 9, "stillness", "the silence was awake"),
];

const RAJA: AtlasSeed[] = [
  seed("One-Pointed Attention", "Keep one object in view and nothing else.", 1, 5, "focus", "attention stayed on one object for a minute"),
  seed("Trataka Gaze", "Gaze at one point without blinking until tears come.", 2, 4, "focus", "the gaze held until the eyes watered"),
  seed("Mantra Repetition", "Repeat one sound until it repeats itself.", 3, 6, "sound", "the mantra repeated without effort"),
  seed("Pranayama Seat", "Sit with the breath regulated and the spine tall.", 4, 5, "breath", "the spine stayed tall through the breath"),
  seed("Pratyahara Withdrawal", "Withdraw the senses from their objects.", 5, 7, "stillness", "the senses went quiet while open"),
  seed("Dharana Hold", "Hold one point for longer than is comfortable.", 6, 7, "focus", "the hold outlasted the discomfort"),
  seed("Dhyana Flow", "Let attention pour without a holder.", 7, 9, "stillness", "attention poured without an effort"),
  seed("Samadhi Glimpse", "Let subject and object collapse once.", 8, 10, "stillness", "the collapse happened once"),
  seed("Posture Without Strain", "Find a seat that needs no correction.", 9, 5, "body", "the posture corrected itself"),
  seed("The Mind's Rest", "Give the mind nothing to do.", 10, 6, "stillness", "the mind rested without a task"),
  seed("Stillness With Eyes Open", "Keep the eyes open and the mind still.", 11, 7, "focus", "the eyes stayed open and the mind quiet"),
  seed("The Eighth Limb", "Rest in the state the other seven were for.", 12, 10, "stillness", "the state was entered without a method"),
];

const KRIYA: AtlasSeed[] = [
  seed("Kapalabhati (Gentle)", "Short exhales, passive inhales, no strain.", 1, 3, "breath", "the rhythm stayed gentle for one round"),
  seed("Bhastrika Starter", "Even, forceful bellows breath at a safe pace.", 2, 4, "breath", "the pace stayed even for one round"),
  seed("Kriya Warm-Up", "Wake the belly and spine before deeper work.", 3, 4, "movement", "belly and spine both woke"),
  seed("Nadi Shodhana", "Alternate nostrils until the channels feel even.", 4, 5, "breath", "both sides felt even"),
  seed("Energy Sweep", "Move attention up the front and down the back.", 5, 6, "energy", "the circuit closed once"),
  seed("Bandha Awareness", "Find the locks without forcing them.", 6, 5, "energy", "one lock was felt without strain"),
  seed("Kriya Purification", "Clean the system with breath and rest.", 7, 6, "breath", "the system felt cleaner after the rest"),
  seed("Prana Circulation", "Let prana move where it wants.", 8, 7, "energy", "the current moved on its own"),
  seed("Release the Charge", "Discharge stored charge without drama.", 9, 5, "energy", "the charge dropped"),
  seed("Kundalini Grounding", "Rise, then return all the way down.", 10, 7, "energy", "the return was complete"),
  seed("The Inner Lift", "Lift from the root without effort.", 11, 6, "energy", "the lift happened without pushing"),
  seed("Shakti Rest", "Rest as the energy, not the body.", 12, 9, "energy", "the resting was energetic"),
];

const TANTRA: AtlasSeed[] = [
  seed("Partner Gaze", "Hold another's gaze without words for three minutes.", 1, 4, "relational", "the gaze held without words"),
  seed("Hold the Charge", "Stay with arousal without discharging it.", 2, 5, "energy", "the charge was held, not spent"),
  seed("Sensation Without Story", "Feel pleasure without narrating it.", 3, 5, "body", "the sensation stayed unnamed"),
  seed("Sacred Touch — Self", "Touch one place as sacred ground.", 4, 5, "body", "the touch was given as sacred"),
  seed("Breath Into Desire", "Breathe into want without acting on it.", 5, 6, "breath", "the want was breathed, not followed"),
  seed("The Space Between Two", "Rest in the gap between you and another.", 6, 7, "relational", "the gap opened and stayed"),
  seed("Non-Dual Gaze", "Let the looker and the looked-at merge.", 7, 8, "energy", "the merge happened once"),
  seed("Consent and Presence", "Ask, wait, and feel the answer in the body.", 8, 5, "relational", "the body's answer was waited for"),
  seed("Polarity Practice", "Let difference meet without collapsing.", 9, 7, "energy", "the difference stayed while meeting"),
  seed("Intimacy Without Goal", "Be close with nothing to achieve.", 10, 7, "relational", "the closeness had no target"),
  seed("Body as Sacred Field", "Meet the whole body as one field.", 11, 8, "body", "the body was met as one field"),
  seed("Merging and Returning", "Merge fully, then return intact.", 12, 9, "energy", "the return was complete and intact"),
];

const NEUROSCIENCE: AtlasSeed[] = [
  seed("Attention Anchor", "Anchor attention and count each return as a rep.", 1, 3, "focus", "ten returns were counted"),
  seed("Neuroplastic Rehearsal", "Rehearse the new pattern in imagination, slowly.", 2, 5, "focus", "one rehearsal was done slowly"),
  seed("Interoceptive Accuracy", "Guess your pulse, then check it.", 3, 4, "body", "the guess was compared to the pulse"),
  seed("Vagus Reset", "Long exhale, hum, and cold hands on the neck.", 4, 3, "breath", "the body dropped a gear"),
  seed("Default-Mode Off", "Give the narrative network nothing to chew.", 5, 6, "stillness", "the story went quiet"),
  seed("Open-Monitoring", "Watch without a target, noting nothing.", 6, 7, "focus", "noting stayed off"),
  seed("Sleep Pressure Tune", "Notice sleep pressure without fighting it.", 7, 4, "sleep", "the pressure was felt, not fought"),
  seed("Stress Load Scan", "Rate the load in the body honestly.", 8, 5, "body", "the load was rated"),
  seed("Focus-Recovery Cycle", "Work in a block, then recover fully.", 9, 6, "focus", "the block and recovery both finished"),
  seed("Memory Reconsolidation", "Recall one memory and add one true, kinder detail.", 10, 6, "mind", "one detail was added and held"),
  seed("Reward Without the Chase", "Let a good feeling stay without pursuing more.", 11, 5, "heart", "the feeling stayed unpursued"),
  seed("Nervous System Audit", "Map the current state: settled, mobilised, or shut down.", 12, 6, "body", "the state was named accurately"),
];

const RELATIONSHIP: AtlasSeed[] = [
  seed("Attunement Check", "Ask what the other is feeling and listen fully.", 1, 4, "relational", "the answer was heard without editing"),
  seed("Repair in One Sentence", "Name the rupture and offer one line of repair.", 2, 4, "relational", "one repair line was spoken"),
  seed("Listening Without Fixing", "Hear a problem without offering a solution.", 3, 5, "relational", "advice was withheld"),
  seed("The Unsaid Thing", "Say the thing you have been swallowing.", 4, 6, "heart", "the unsaid thing was said"),
  seed("Boundary With Warmth", "Say no without going cold.", 5, 5, "relational", "the no stayed warm"),
  seed("Seeing the Other's Weather", "Name the weather the other is in, not the person.", 6, 4, "heart", "the weather was named, not the person"),
  seed("Gratitude Out Loud", "Tell someone what they gave you.", 7, 3, "heart", "the gratitude was said to them"),
  seed("Conflict Pause", "Pause a conflict before it hardens.", 8, 4, "relational", "the pause held"),
  seed("The Space We Share", "Rest in the shared space, not the exchange.", 9, 5, "relational", "the space was felt between you"),
  seed("Ask Before Advising", "Ask what is needed before giving anything.", 10, 3, "relational", "the question came before the advice"),
  seed("Repair After Rupture", "Return after a break and rebuild slowly.", 11, 7, "heart", "the return happened"),
  seed("Love Without Agreement", "Stay loving while disagreeing fully.", 12, 8, "heart", "the love and dispute coexisted"),
];

const WORK_CAREER: AtlasSeed[] = [
  seed("Purpose Sentence", "Write one sentence for why the work exists.", 1, 4, "focus", "the sentence is written"),
  seed("Deep Work Gate", "Close every door to interruption for one block.", 2, 4, "focus", "the block ran uninterrupted"),
  seed("One Flow Block", "Work within your edge of challenge and skill.", 3, 6, "focus", "flow was entered once"),
  seed("Boundary at the Clock", "Stop when the work ends, not when it is done.", 4, 4, "integration", "the stop was honoured"),
  seed("The Task You Avoid", "Open the avoided task for five minutes only.", 5, 5, "focus", "the avoided task was opened"),
  seed("Excellence as Offering", "Do the ordinary thing extraordinarily well.", 6, 5, "integration", "the ordinary thing was done well"),
  seed("Decision Without Fear", "Choose as if fear were not voting.", 7, 5, "mind", "one choice was made without fear"),
  seed("The Email You Delay", "Write the hardest message plainly.", 8, 5, "integration", "the message was written plainly"),
  seed("Meaning Audit", "List what the work is really for.", 9, 6, "mind", "the real purpose was listed"),
  seed("Focus Sprint", "Give one task undivided attention for 25 minutes.", 10, 7, "focus", "the sprint finished undivided"),
  seed("Work Ending Ritual", "Close the day so work does not follow you.", 11, 3, "integration", "the day was closed"),
  seed("Aligned No", "Decline one thing that does not fit.", 12, 5, "integration", "one aligned no was said"),
];

const FINANCE: AtlasSeed[] = [
  seed("Money Story Audit", "Write the first money sentence you remember.", 1, 5, "shadow", "the first sentence is written"),
  seed("Scarcity Sentence", "Find the sentence that says there will never be enough.", 2, 5, "shadow", "the sentence is heard"),
  seed("Sufficiency Check", "Ask what would be enough, and name the number.", 3, 4, "mind", "the number is named"),
  seed("Generosity Micro-Act", "Give a small amount with no story.", 4, 3, "heart", "the gift was given without story"),
  seed("The Number That Frightens", "Look directly at the number you avoid.", 5, 6, "shadow", "the number was looked at"),
  seed("Value Without Price", "Name your value without naming a rate.", 6, 4, "mind", "the value was named apart from price"),
  seed("Spending With Eyes Open", "Spend once, fully aware of the exchange.", 7, 4, "mind", "the exchange was fully seen"),
  seed("Enough, Defined", "Define enough for this year, in plain terms.", 8, 5, "mind", "enough is written down"),
  seed("Debt Without Shame", "Look at debt without the shame story.", 9, 6, "shadow", "the debt was seen without shame"),
  seed("The Wealth You Already Hold", "Inventory what cannot be bought.", 10, 5, "heart", "the inventory was made"),
  seed("Giving as Practice", "Give on a schedule, not on a feeling.", 11, 4, "heart", "the scheduled gift was given"),
  seed("Rest Without Earning", "Rest before the work is done.", 12, 5, "sleep", "the rest happened unearned"),
];

const HEALTH: AtlasSeed[] = [
  seed("Sleep Gate Ritual", "Build one repeatable step before sleep.", 1, 3, "sleep", "the step was done"),
  seed("Morning Light Practice", "Take morning light in the eyes for ten minutes.", 2, 4, "nature", "the light was taken in"),
  seed("Habit Anchor", "Attach a new habit to one that already exists.", 3, 3, "integration", "the anchor was used"),
  seed("Body Listening Check", "Ask the body what it needs and wait.", 4, 3, "body", "an answer arrived and was honoured"),
  seed("Evening Wind-Down", "Lower stimulation for the last hour.", 5, 4, "sleep", "the hour stayed low"),
  seed("One Real Meal", "Eat one meal without screens or standing.", 6, 4, "body", "the meal was eaten seated and slow"),
  seed("Movement Snack", "Move for three minutes, every hour.", 7, 3, "movement", "three minutes of movement happened"),
  seed("Pain Kindness", "Meet pain with kindness instead of alarm.", 8, 4, "heart", "the pain was met kindly"),
  seed("Rest Without Guilt", "Rest and let guilt be seen, not obeyed.", 9, 4, "sleep", "guilt was seen without obeying"),
  seed("Caffeine Curfew", "Stop caffeine at a set hour for one day.", 10, 3, "sleep", "the curfew was kept"),
  seed("The Body's Vote", "Ask the body to vote on one choice.", 11, 3, "body", "the vote was felt"),
  seed("Baseline Reset", "Rebuild one habit from baseline, not from ambition.", 12, 5, "integration", "the baseline was rebuilt"),
];

const EMOTIONAL_HEALING: AtlasSeed[] = [
  seed("Name the Emotion", "Name the feeling with the most precise word you have.", 1, 3, "heart", "the precise word was found"),
  seed("Self-Compassion Phrase", "Say what you would say to a friend.", 2, 3, "heart", "the phrase was said to yourself"),
  seed("Grief Allowance", "Let grief move for five minutes without cleaning it up.", 3, 5, "heart", "the grief moved untouched"),
  seed("Inner Child Greeting", "Greet the younger one without fixing them.", 4, 5, "shadow", "the greeting was given"),
  seed("The Unfelt Feeling", "Stay with the feeling you usually skip.", 5, 6, "shadow", "the skipped feeling was felt"),
  seed("Forgiveness Without Excuse", "Release the debt without excusing the act.", 6, 7, "heart", "the debt was released, the act not excused"),
  seed("Anger, Held", "Hold anger without spending it.", 7, 5, "shadow", "the anger was held, not spent"),
  seed("Shame Without the Story", "Feel shame with the story removed.", 8, 6, "shadow", "the shame was felt unlabeled"),
  seed("Comfort Without Distraction", "Comfort yourself without reaching for a screen.", 9, 5, "heart", "the comfort came without a screen"),
  seed("The Younger You", "Sit with the younger you and say nothing.", 10, 6, "heart", "the sitting was done"),
  seed("Grief's Own Time", "Let grief set the pace for one hour.", 11, 7, "heart", "the hour kept grief's pace"),
  seed("Tenderness Practice", "Be tender toward the part you reject.", 12, 8, "heart", "tenderness reached the rejected part"),
];

const LOOP_DISSOLUTION: AtlasSeed[] = [
  seed("Name the Loop", "Give the loop a plain name, without a story.", 1, 4, "shadow", "the loop was named"),
  seed("Trigger Map", "Map what happened right before the loop.", 2, 4, "shadow", "the trigger was mapped"),
  seed("The Pause Between", "Insert one breath before the loop acts.", 3, 4, "stillness", "the breath came first"),
  seed("Compulsion Delay", "Delay the compulsion by ten minutes.", 4, 5, "shadow", "the ten minutes were survived"),
  seed("Identity Slack", "Loosen the 'kind of person' who runs the loop.", 5, 6, "mind", "the identity loosened"),
  seed("The Pattern's Payoff", "Name what the loop gives you.", 6, 5, "shadow", "the payoff was named honestly"),
  seed("Loop Interrupt", "Break the sequence at its easiest point.", 7, 4, "integration", "the sequence broke once"),
  seed("Niggle Without Action", "Let the niggle be, without acting on it.", 8, 5, "stillness", "the niggle was left alone"),
  seed("The Story That Repeats", "Hear the repeating story as a recording.", 9, 6, "mind", "the story was heard as a recording"),
  seed("Unhook From the Urge", "Feel the urge as weather, not as a command.", 10, 6, "shadow", "the urge was felt as weather"),
  seed("Identity Without the Loop", "Imagine the day with the loop removed.", 11, 7, "mind", "the imagined day was lived once"),
  seed("Empty Pattern", "Look for the loop and find only habit, no self.", 12, 8, "shadow", "the loop was seen as empty"),
];

const SEEDS: Record<PracticeId, AtlasSeed[]> = {
  observation: OBSERVATION,
  "self-inquiry": SELF_INQUIRY,
  breath: BREATH,
  witnessing: WITNESSING,
  body: BODY,
  bhakti: BHAKTI,
  karma: KARMA,
  jnana: JNANA,
  raja: RAJA,
  kriya: KRIYA,
  tantra: TANTRA,
  neuroscience: NEUROSCIENCE,
  relationship: RELATIONSHIP,
  "work-career": WORK_CAREER,
  finance: FINANCE,
  health: HEALTH,
  "emotional-healing": EMOTIONAL_HEALING,
  "loop-dissolution": LOOP_DISSOLUTION,
};

/* ── Deterministic helpers ─────────────────────────────────────────────── */

function hash(value: string): number {
  let h = 0x811c9dc5;
  for (let index = 0; index < value.length; index += 1) {
    h ^= value.charCodeAt(index);
    h = Math.imul(h, 0x01000193);
  }
  return Math.abs(h);
}

function slugify(value: string): string {
  return value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

const DOMAIN_BY_ID = new Map(CURRICULUM_DOMAINS.map((domain) => [domain.id, domain]));

function resolveWidget(family: WidgetFamily, key: string) {
  const pool = STEP_WIDGETS.filter((widget) => widget.family === family);
  const candidates = pool.length ? pool : STEP_WIDGETS;
  return candidates[hash(key) % candidates.length];
}

/* ── Practice shape ────────────────────────────────────────────────────── */

const DEPTH_LABEL: Record<AtlasDepth, string> = { meet: "Meet", deepen: "Deepen" };

function buildPractice(domainId: PracticeId, seedEntry: AtlasSeed, seedIndex: number, depth: AtlasDepth): CurriculumPractice {
  const domain = DOMAIN_BY_ID.get(domainId);
  if (!domain) throw new Error(`Unknown atlas domain: ${domainId}`);
  const group = SEEDS[domainId];
  const level = Math.max(1, Math.min(118, Math.round(1 + (seedIndex / Math.max(1, group.length - 1)) * 117)));
  const levelInfo = curriculumLevel(domainId, level);
  const stage = DEEPENING_STAGES[Math.max(0, Math.min(DEEPENING_STAGES.length - 1, seedEntry.depth - 1))];
  const widget = resolveWidget(seedEntry.family, `${domainId}:${seedEntry.title}:${depth}`);
  const variant = depth === "deepen" ? 1 : 0;
  const id = `atlas.${domainId}.${slugify(seedEntry.title)}.${seedEntry.depth}.${variant}`;
  const durationMinutes = seedEntry.minutes + (depth === "deepen" ? 2 : 0);
  const difficulty = Math.max(1, Math.min(5, Math.ceil(seedEntry.depth / 2.2) + (depth === "deepen" ? 1 : 0))) as 1 | 2 | 3 | 4 | 5;
  const dimensionKeys = domain.dimensions;
  const primary = dimensionKeys[(seedEntry.depth + variant) % dimensionKeys.length];
  const metrics: CurriculumMetric[] = [
    { id: `${domainId}_${slugify(seedEntry.title)}_self`, dimensionKey: primary, evidence: "self_report" },
    { id: `${domainId}_${slugify(seedEntry.title)}_observed`, dimensionKey: `${primary}_observed`, evidence: "observed" },
  ];
  const title = depth === "deepen" ? `${seedEntry.title} — Deeper` : seedEntry.title;
  const instructions =
    depth === "deepen"
      ? [
          `${seedEntry.action} This time, do not improve on the first pass — deepen it.`,
          `Run ${widget.label} for about ${durationMinutes} minutes. ${widget.description}`,
          `${stage.cue} Let the extra minutes carry the extra depth, not more effort.`,
        ]
      : [
          seedEntry.action,
          `Run ${widget.label} for about ${durationMinutes} minutes. ${widget.description}`,
          `${stage.cue}`,
        ];

  return {
    id,
    domainId,
    domainLabel: domain.label,
    level,
    levelName: levelInfo.name,
    subLevel: seedEntry.depth,
    stage,
    index: variant + 1,
    title,
    instructions,
    durationMinutes,
    difficulty,
    widgetId: widget.id,
    widgetLabel: widget.label,
    completionCriteria: `Seal it once ${seedEntry.completion}. ${widget.label} must finish on its own — no skipping the last minute.`,
    metrics,
    prerequisites: [],
    progression: [],
    vLevelRange: [Math.max(1, vLevelForCurriculumLevel(level) - 1), Math.min(21, vLevelForCurriculumLevel(level) + 1)],
  };
}

/** Every authored atlas practice, ordered domain-by-domain then by depth. */
export const ATLAS_PRACTICES: CurriculumPractice[] = CURRICULUM_DOMAINS.flatMap((domain) => {
  const group = SEEDS[domain.id] ?? [];
  return group.flatMap((seedEntry, seedIndex) => [
    buildPractice(domain.id, seedEntry, seedIndex, "meet"),
    buildPractice(domain.id, seedEntry, seedIndex, "deepen"),
  ]);
});

const ATLAS_BY_ID = new Map(ATLAS_PRACTICES.map((practice) => [practice.id, practice]));

export function getAtlasPractice(id: string): CurriculumPractice | null {
  return ATLAS_BY_ID.get(id) ?? null;
}

export function atlasPracticesForDomain(domainId: PracticeId): CurriculumPractice[] {
  return ATLAS_PRACTICES.filter((practice) => practice.domainId === domainId);
}

export interface AtlasStats {
  total: number;
  domains: number;
  perDomain: number;
  minPerDomain: number;
  maxPerDomain: number;
  authoredWidgets: number;
}

export function atlasStats(): AtlasStats {
  const perDomain = CURRICULUM_DOMAINS.map((domain) => atlasPracticesForDomain(domain.id).length);
  return {
    total: ATLAS_PRACTICES.length,
    domains: CURRICULUM_DOMAINS.length,
    perDomain: perDomain[0] ?? 0,
    minPerDomain: Math.min(...perDomain),
    maxPerDomain: Math.max(...perDomain),
    authoredWidgets: new Set(ATLAS_PRACTICES.map((practice) => practice.widgetId)).size,
  };
}

/** The practice a reader should meet next in a domain, given sealed ids. */
export function nextAtlasPractice(domainId: PracticeId, sealed: string[]): CurriculumPractice {
  const done = new Set(sealed);
  const list = atlasPracticesForDomain(domainId);
  return list.find((practice) => !done.has(practice.id)) ?? list[list.length - 1];
}

/** A single-practice session that the shared curriculum runner can execute. */
export function atlasSession(practice: CurriculumPractice, bandName: string, vLevel: number) {
  return {
    id: `atlas-session:${practice.id}`,
    title: practice.title,
    steps: [{ role: "practice" as const, practice }],
    totalMinutes: practice.durationMinutes,
    domainIds: [practice.domainId],
    vLevel,
    band: bandName,
    rationale: `${practice.domainLabel} · level ${practice.level} · ${DEPTH_LABEL[practice.index === 2 ? "deepen" : "meet"]} depth of sub-level ${practice.subLevel}.`,
  };
}
