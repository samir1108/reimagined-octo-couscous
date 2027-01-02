/**
 * ATOM WAVE 01 — hand-authored foundation set (all 30 categories).
 * Modern life + Indian wisdom: every atom is a real practice a sitting can run.
 */
import { defineAtoms, type AuthoredAtom } from "../authoring";
import type { AtomCategory, AtomEnergy, AtomGate, AtomIntensity, AtomModality } from "../types";

const a = (
  id: string,
  category: AtomCategory,
  label: string,
  intent: string,
  minutes: [number, number, number],
  level: number,
  modality: AtomModality,
  intensity: AtomIntensity,
  gates: AtomGate[],
  energy: AtomEnergy[],
  script?: string[],
  tags?: string[],
): AuthoredAtom => ({ id, category, label, intent, minutes, level, modality, intensity, gates, energy, script, tags });

export const ATOMS_WAVE_01 = defineAtoms([
  // ── breathwork ──────────────────────────────────────────────
  a("breath.coherent-5-5", "breathwork", "Coherent 5-5 Breath", "Balance the breath at five in, five out to steady the nervous system", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Sit tall. Inhale slowly through the nose for five.", "Exhale for five. Continue without strain.", "Let the rhythm hold you."], ["breath", "calm"]),
  a("breath.box-4-4-4-4", "breathwork", "Box Breathing", "Four-count box breath for focus under pressure", [2, 6, 10], 1, "sit", "balanced", ["any"], ["low", "medium", "high"], ["Inhale 4 · hold 4 · exhale 4 · hold 4.", "Keep shoulders soft.", "Repeat for the count."], ["breath", "focus"]),
  a("breath.nadi-shodhana", "breathwork", "Nadi Shodhana", "Alternate-nostril breathing to balance the two currents", [3, 6, 12], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Close the right nostril, inhale left.", "Close left, exhale right; inhale right.", "Exhale left — one round."], ["breath", "balance"]),
  a("breath.ujjayi", "breathwork", "Ujjayi Ocean Breath", "Softly narrow the throat to make the breath audible and steady", [2, 5, 10], 1, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Whisper the exhale with a soft ocean sound.", "Keep the inhale quiet and long.", "Let the sound anchor attention."], ["breath", "anchor"]),
  a("breath.bhramari", "breathwork", "Bhramari Humming Bee", "Hum on the exhale to settle the mind and body", [2, 5, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale through the nose.", "Exhale with a long humming Mmm.", "Feel the vibration in the face and chest."], ["breath", "calm"]),
  a("breath.bellows", "breathwork", "Bellows Breath", "Short energising bellows breath (bhastrika), gently done", [1, 3, 6], 2, "sit", "fierce", ["morning", "midday"], ["medium", "high"], ["Inhale and exhale briskly through the nose.", "Keep the face and belly loose.", "Stop at the first sign of strain."], ["breath", "energy"]),
  a("breath.long-exhale", "breathwork", "Long Exhale 4-8", "Inhale four, exhale eight — the quickest brake on stress", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Inhale through the nose for four.", "Exhale slowly for eight.", "Let the belly fall."], ["breath", "stress"]),
  a("breath.4-7-8", "breathwork", "4-7-8 Sleep Breath", "Slow 4-7-8 breath to prepare the body for sleep", [3, 5, 10], 1, "sit", "gentle", ["evening", "night"], ["low"], ["Inhale 4. Hold 7.", "Exhale 8 through the mouth.", "Four rounds, then rest."], ["breath", "sleep"]),
  a("breath.diaphragm-3part", "breathwork", "Three-Part Diaphragm Breath", "Re-engage belly, ribs, then chest breathing", [2, 5, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Breathe into the belly first.", "Then the ribs.", "Then the upper chest."], ["breath", "body"]),
  a("breath.physiological-sigh", "breathwork", "Physiological Sigh", "A double inhale and long exhale to reset in one breath", [1, 2, 5], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Inhale through the nose.", "Add one small top-up inhale.", "Release a long sigh through the mouth."], ["breath", "reset"]),
  a("breath.equal-4", "breathwork", "Equal Four Breath", "Simple equal 4-4 breathing for beginners", [1, 4, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale 4, exhale 4.", "No pause. Just rhythm.", "Watch one round finish."], ["breath", "beginner"]),
  a("breath.chandra-bhedana", "breathwork", "Chandra Bhedana", "Left-nostril breathing to cool and calm", [2, 5, 9], 1, "sit", "gentle", ["evening", "night"], ["low", "medium"], ["Close the right nostril.", "Inhale left, exhale left.", "Continue gently."], ["breath", "cooling"]),
  a("breath.kapalabhati-light", "breathwork", "Light Kapalabhati", "Short gentle skull-shining breaths to wake the system", [1, 3, 5], 2, "sit", "fierce", ["morning"], ["medium", "high"], ["Exhale sharply through the nose.", "Inhale happens on its own.", "Thirty gentle pumps, then rest."], ["breath", "wake"]),
  a("breath.sitali", "breathwork", "Sitali Cooling Breath", "Curl the tongue and sip the breath cool", [1, 4, 7], 1, "sit", "gentle", ["midday", "evening"], ["medium", "high"], ["Curl the tongue into a straw.", "Inhale through the mouth.", "Exhale through the nose."], ["breath", "cooling"]),
  a("breath.ratio-1-4-2", "breathwork", "1-4-2 Calming Ratio", "Short inhale, long hold, gentle exhale — for acute stress", [1, 4, 8], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale 3.", "Hold 12.", "Exhale 6."], ["breath", "stress"]),

  // ── meditation ──────────────────────────────────────────────
  a("meditation.anchor-breath", "meditation", "Breath-Anchored Sit", "Return to the breath whenever attention wanders", [5, 10, 20], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Let attention rest at the nostrils.", "When the mind wanders, notice and return.", "No score — only return."], ["meditation", "anchor"]),
  a("meditation.open-awareness", "meditation", "Open Awareness", "Sit with no object — simply aware of what appears", [8, 15, 30], 2, "sit", "balanced", ["morning", "evening"], ["low", "medium"], ["Let go of focusing on one thing.", "Sounds, thoughts, sensations — let them come and go.", "Rest as the knowing itself."], ["meditation", "awareness"]),
  a("meditation.body-anchor", "meditation", "Body Anchor", "Gather attention in the weight of the body", [5, 10, 20], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Feel the sitting bones.", "Let the weight settle down.", "Stay with the contact."], ["meditation", "body"]),
  a("meditation.sound-anchor", "meditation", "Sound Anchor", "Let the most distant sound hold your attention", [5, 10, 18], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Listen for the farthest sound.", "Let it come to you.", "No need to name it."], ["meditation", "sound"]),
  a("meditation.loving-kindness", "meditation", "Loving-Kindness Sit", "Offer metta to yourself and to others", [5, 10, 20], 1, "sit", "gentle", ["morning", "evening"], ["low", "medium"], ["Bring yourself to mind.", "Offer: may you be safe, may you be at ease.", "Extend it outward."], ["meditation", "heart"]),
  a("meditation.candle-gaze", "meditation", "Candle Gaze", "Steady-truth gaze on a flame (trataka). Close the eyes after.", [3, 7, 12], 1, "sit", "balanced", ["evening"], ["low", "medium"], ["Rest the eyes on the flame.", "Blink as needed.", "Close; see the afterglow."], ["meditation", "trataka"]),
  a("meditation.walking", "meditation", "Walking Meditation", "Slow steps as a moving anchor", [5, 10, 20], 0, "move", "gentle", ["any"], ["low", "medium"], ["Walk slower than usual.", "Feel the heel, then toe.", "Let each step be whole."], ["meditation", "walking"]),
  a("meditation.mantra-so-hum", "meditation", "So-Hum Sit", "Breath-mantra: 'So' on the inhale, 'Hum' on the exhale", [5, 10, 20], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale — So.", "Exhale — Hum.", "Let the sound dissolve into silence."], ["meditation", "mantra"]),
  a("meditation.choiceless", "meditation", "Choiceless Awareness", "No technique — sit and let the mind settle itself", [8, 15, 25], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Do not choose an object.", "Do not push anything away.", "Just sit and be aware."], ["meditation", "awareness"]),
  a("meditation.space-awareness", "meditation", "Space Awareness", "Notice the space between and around things", [5, 10, 20], 2, "sit", "gentle", ["evening", "night"], ["low", "medium"], ["Stop naming objects.", "Notice the space that holds them.", "Rest in that openness."], ["meditation", "space"]),
  a("meditation.inner-smile", "meditation", "Inner Smile", "Soften the face and smile inward at each organ", [3, 7, 12], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Close the eyes; smile at the forehead.", "Move the smile to the heart.", "Let the belly smile back."], ["meditation", "softening"]),
  a("meditation.metta", "meditation", "Metta Practice", "Structured loving-kindness toward self, loved one, stranger, difficult person", [6, 12, 22], 1, "sit", "gentle", ["morning", "evening"], ["low", "medium"], ["Self — may I be well.", "Loved one — may you be well.", "Stranger, then difficult one."], ["meditation", "heart"]),

  // ── witness ─────────────────────────────────────────────────
  a("witness.thought-counter", "witness", "Thought Counter", "Count each thought without engaging it", [2, 6, 12], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Sit quietly.", "Each thought that arrives: count it.", "Acknowledge, do not follow."], ["witness", "mind"]),
  a("witness.gap-between-thoughts", "witness", "Gap-Watcher", "Notice the quiet gap after a thought ends", [3, 8, 15], 2, "sit", "gentle", ["any"], ["low", "medium"], ["Wait for a thought to end.", "Notice what comes before the next.", "Rest in that gap."], ["witness", "space"]),
  a("witness.emotion-observer", "witness", "Emotion Observer", "Watch an emotion as weather in the body", [3, 7, 12], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Name the feeling.", "Where does it live in the body?", "Watch it move."], ["witness", "emotion"]),
  a("witness.body-observer", "witness", "Body Observer", "Feel sensations without naming or moving", [3, 7, 15], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Scan for a sensation.", "Stay with it.", "No story needed."], ["witness", "body"]),
  a("witness.who-is-watching", "witness", "Who Is Watching?", "Turn the question inward — who is this awareness?", [5, 10, 20], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Thoughts appear.", "Ask: who is aware of this?", "Stay with the feel, not the answer."], ["witness", "inquiry"]),
  a("witness.sound-witness", "witness", "Sound Witness", "Hear sound arise and vanish without chasing it", [4, 8, 15], 2, "sit", "gentle", ["any"], ["low", "medium"], ["Let sounds come.", "No naming, no judging.", "Notice the silence between them."], ["witness", "sound"]),

  // ── observation ─────────────────────────────────────────────
  a("observe.5-senses", "observation", "Five Senses Check", "One round of seeing, hearing, feeling, smelling, tasting", [1, 3, 5], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["See — name three colours.", "Hear — three sounds.", "Feel — three contacts."], ["observation", "senses"]),
  a("observe.one-object", "observation", "One-Object Sit", "Choose one object and stay with it", [3, 8, 15], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Pick the breath or a stone.", "Stay with it.", "Return each time."], ["observation", "focus"]),
  a("observe.sound-field", "observation", "Sound Field", "Map near, middle and far sounds", [3, 6, 10], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Near sounds — name three.", "Middle sounds — three.", "Far sounds — three."], ["observation", "sound"]),
  a("observe.sensation-watch", "observation", "Sensation Watch", "Watch a sensation intensify and fade", [2, 6, 10], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Find an itch or pressure.", "Do not scratch.", "Watch it change."], ["observation", "body"]),
  a("observe.eating", "observation", "Eating Meditation", "Eat one bite as if for the first time", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Look at the food.", "Smell it.", "Chew slowly, closing the eyes."], ["observation", "food"]),

  // ── concentration ───────────────────────────────────────────
  a("concentration.count-breath-21", "concentration", "Count 21 Breaths", "Count breaths to 21, restart on a wander", [3, 7, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Count exhales 1 to 21.", "Lose count? Start at 1.", "Finish the round."], ["concentration", "dharana"]),
  a("concentration.candle-trataka", "concentration", "Trataka", "Fixed gaze on a candle for one-pointedness", [3, 6, 12], 1, "sit", "balanced", ["evening"], ["low", "medium"], ["Gaze at the flame.", "Blink freely.", "After a minute, close the eyes."], ["concentration", "trataka"]),
  a("concentration.single-point", "concentration", "Single-Pointed Mind", "Gather attention on one small point", [3, 8, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Pick one point — the nostril.", "Keep coming back.", "No checking out."], ["concentration", "dharana"]),
  a("concentration.finger-count", "concentration", "Finger Breath Count", "Count breaths on your fingers as a physical tally", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Breathe in and out — tap one finger.", "Ten breaths is one round.", "Two rounds."], ["concentration", "beginner"]),
  a("concentration.dot-gaze", "concentration", "Dot Gaze", "Gaze at a single dot for steady attention", [2, 5, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Rest the eyes on a dot.", "Let the periphery blur.", "Stay soft."], ["concentration", "gaze"]),

  // ── body-scan ───────────────────────────────────────────────
  a("body.head-to-toe", "body-scan", "Head-to-Toe Scan", "Move attention down the body with the breath", [3, 8, 15], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Start at the crown.", "Sweep down with each exhale.", "Finish at the soles."], ["body", "scan"]),
  a("body.full-scan-5min", "body-scan", "Full Body Scan", "A complete scan for relaxing the whole body", [5, 10, 20], 0, "sit", "gentle", ["evening", "night"], ["low", "medium"], ["Crown, face, jaw, shoulders.", "Chest, belly, hips, legs.", "Let each region soften."], ["body", "scan"]),
  a("body.felt-sense", "body-scan", "Felt Sense", "Drop into the body's own sense of a situation", [3, 7, 12], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Bring a situation to mind.", "Feel the body's answer — no words.", "Stay curious."], ["body", "somatic"]),
  a("body.progressive-relax", "body-scan", "Progressive Relax", "Tense and release each muscle group", [3, 7, 12], 0, "sit", "gentle", ["evening", "night"], ["low", "medium"], ["Tense the feet — release.", "Move up through the legs and torso.", "Finish with the face and jaw."], ["body", "relax"]),
  a("body.tension-scan", "body-scan", "Tension Scan", "Find where tension lives and let it be", [2, 6, 10], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Scan for grip.", "Jaw, eyes, shoulders, hands.", "Soften on each exhale."], ["body", "tension"]),
  a("body.hand-warmth", "body-scan", "Hand Warmth", "Attend to the warmth of your palms", [2, 4, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Feel your palms.", "Notice the warmth already there.", "Stay with it."], ["body", "senses"]),

  // ── somatic-release ─────────────────────────────────────────
  a("somatic.shake", "somatic-release", "Shake Loose", "Shake the limbs to discharge stress", [1, 3, 6], 0, "move", "balanced", ["any"], ["low", "medium", "high"], ["Stand and let the hands shake.", "Let the legs and shoulders join.", "Stop suddenly; feel the quiet."], ["somatic", "release"]),
  a("somatic.neck-release", "somatic-release", "Neck Release", "Slowly move the neck to release buried tension", [1, 3, 5], 0, "move", "gentle", ["any"], ["low", "medium"], ["Turn the head gently left, then right.", "Tilt the ear to the shoulder.", "Move only within comfort."], ["somatic", "neck"]),
  a("somatic.jaw-release", "somatic-release", "Jaw Release", "Unclench the jaw and let the tongue drop", [1, 2, 4], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Let the teeth part.", "Tongue rests on the floor of the mouth.", "Moisten the lips."], ["somatic", "jaw"]),
  a("somatic.sigh-release", "somatic-release", "Sigh Release", "A gentle sigh to release emotion from the chest", [1, 2, 4], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale softly.", "Sigh it all the way out.", "Let the chest fall."], ["somatic", "breath"]),
  a("somatic.tremor", "somatic-release", "Tremor Practice", "Allow small tremors to pass through the body", [2, 5, 10], 1, "move", "balanced", ["any"], ["low", "medium"], ["Stand loosely, knees soft.", "Let the body tremble if it wants.", "Breathe; do not stop it."], ["somatic", "trauma-aware"]),
  a("somatic.hip-sway", "somatic-release", "Hip Sway", "Slow sway of the hips to free the lower back", [1, 4, 7], 0, "move", "gentle", ["any"], ["low", "medium"], ["Feet soft, knees slightly bent.", "Sway the hips in a slow figure-eight.", "Let the breath follow."], ["somatic", "hips"]),

  // ── movement ────────────────────────────────────────────────
  a("movement.sun-salute-1", "movement", "One Round of Surya Namaskar", "One round of sun salutation to wake the body", [2, 4, 6], 1, "move", "balanced", ["morning"], ["medium", "high"], ["Stand; inhale arms up.", "Fold; step back.", "Flow one measured round."], ["movement", "sun-salute"]),
  a("movement.sun-salute-3", "movement", "Three Rounds of Surya Namaskar", "Three rounds of sun salutation, breath-led", [4, 7, 12], 2, "move", "balanced", ["morning"], ["medium", "high"], ["Begin with one slow round.", "Two more, breath leading.", "Rest in stillness after."], ["movement", "sun-salute"]),
  a("movement.neck-roll", "movement", "Neck Rolls", "Slow rolling to release the neck", [1, 2, 4], 0, "move", "gentle", ["any"], ["low", "medium"], ["Drop the chin.", "Roll slowly to one shoulder, then the other.", "Never force."], ["movement", "neck"]),
  a("movement.spinal-twist", "movement", "Seated Spinal Twist", "A gentle seated twist for the spine", [1, 3, 5], 0, "move", "gentle", ["any"], ["low", "medium"], ["Sit tall; place right hand behind.", "Inhale; twist on the exhale.", "Switch sides."], ["movement", "spine"]),
  a("movement.shoulder-roll", "movement", "Shoulder Rolls", "Roll the shoulders to release the upper back", [1, 2, 3], 0, "move", "gentle", ["any"], ["low", "medium"], ["Lift the shoulders to the ears.", "Roll them back and down.", "Repeat five times."], ["movement", "shoulders"]),
  a("movement.cat-cow", "movement", "Cat-Cow", "Spine wave with the breath", [1, 3, 5], 0, "move", "gentle", ["any"], ["low", "medium"], ["On hands and knees.", "Inhale — dip the belly, lift the gaze.", "Exhale — round the spine."], ["movement", "spine"]),
  a("movement.walk-5", "movement", "Five-Minute Walk", "Walk without a destination", [3, 5, 10], 0, "move", "gentle", ["any"], ["low", "medium"], ["Step outside or walk the room.", "No phone.", "Let the breath be free."], ["movement", "walking"]),
  a("movement.hand-stretch", "movement", "Hand & Wrist Stretch", "Unlock the hands from screens and desks", [1, 2, 4], 0, "move", "gentle", ["any"], ["low", "medium"], ["Extend the fingers wide.", "Circle the wrists.", "Fold the palms forward."], ["movement", "desk"]),
  a("movement.stand-breathe", "movement", "Standing Breath", "Stand and take three spacious breaths", [1, 2, 5], 0, "move", "gentle", ["any"], ["low", "medium"], ["Stand with feet hip-width.", "Lift the arms as you inhale.", "Lower them on the exhale."], ["movement", "breath"]),
  a("movement.child-pose", "movement", "Child's Pose", "Fold forward into a resting shape", [2, 4, 8], 0, "move", "gentle", ["evening", "night"], ["low"], ["Kneel and fold forward.", "Forehead to the mat.", "Breathe into the back."], ["movement", "rest"]),

  // ── kriya ───────────────────────────────────────────────────
  a("kriya.breath-of-fire", "kriya", "Breath of Fire", "Rhythmic belly pumping to ignite prana (gentle pace)", [1, 4, 8], 2, "sit", "fierce", ["morning"], ["medium", "high"], ["Exhale sharply through the nose.", "Keep the belly loose.", "Start slow; stop if dizzy."], ["kriya", "energy"]),
  a("kriya.shaking-meditation", "kriya", "Shaking Meditation", "Shake the whole body to release stored tension", [3, 7, 12], 1, "move", "balanced", ["any"], ["medium", "high"], ["Stand and shake thoroughly.", "Let the shoulders, arms and legs go.", "Stop and feel."], ["kriya", "release"]),
  a("kriya.kapalabhati-short", "kriya", "Short Kapalabhati", "Three short rounds of skull-shining breath", [2, 4, 8], 2, "sit", "fierce", ["morning"], ["medium"], ["Twenty pumps.", "Rest for a few breaths.", "Repeat three rounds."], ["kriya", "energy"]),
  a("kriya.trataka-brief", "kriya", "Trataka Brief", "A short fixed-gaze cleansing practice", [2, 4, 8], 1, "sit", "gentle", ["evening"], ["low", "medium"], ["Gaze at a point.", "Hold until tears come, then rest.", "Follow with darkness."], ["kriya", "gaze"]),
  a("kriya.jal-neti", "kriya", "Jala Neti (Guided)", "Nasal cleansing with warm saline, if you have a pot", [3, 5, 8], 1, "move", "gentle", ["morning"], ["low", "medium"], ["Only with a clean neti pot and warm saline.", "Tilt the head; pour gently.", "Blow gently after."], ["kriya", "cleansing"]),
  a("kriya.nauli-brief", "kriya", "Nauli Brief", "A brief abdominal-churn practice for experienced sitters", [2, 4, 6], 3, "sit", "fierce", ["morning"], ["medium"], ["Exhale fully.", "Belly lifts; isolate the muscles.", "Skip if unsure — this is advanced."], ["kriya", "advanced"]),

  // ── mudra ───────────────────────────────────────────────────
  a("mudra.chin", "mudra", "Chin Mudra", "Thumb and index touch — the seal of awareness", [1, 3, 6], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Rest the hands on the knees.", "Touch thumb and index fingertip.", "Let the other fingers unfurl."], ["mudra", "focus"]),
  a("mudra.dhyana", "mudra", "Dhyana Mudra", "Hands in the lap, fingertips touching — the meditation seal", [1, 3, 6], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Rest the hands in the lap.", "Thumb tips together in a triangle.", "Let the palms face up."], ["mudra", "meditation"]),
  a("mudra.jnana", "mudra", "Jnana Mudra", "The seal of knowledge — thumb and index, palms down", [1, 3, 6], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Turn the palms down.", "Touch the thumb and index.", "Feel the circuit close."], ["mudra", "awareness"]),
  a("mudra.anjali", "mudra", "Anjali Mudra", "Palms together at the heart — the offering seal", [1, 2, 5], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Bring the palms together.", "Press the thumbs lightly to the sternum.", "Bow the head slightly."], ["mudra", "heart"]),
  a("mudra.apana", "mudra", "Apana Mudra", "A downward-release mudra for cleansing", [1, 3, 5], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Touch the tips of middle and ring fingers to the thumb.", "Let the rest extend.", "Three minutes."], ["mudra", "release"]),
  a("mudra.prana", "mudra", "Prana Mudra", "A life-force mudra for fatigue", [1, 3, 5], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Touch little and ring fingertips to the thumb.", "Keep it light.", "Breathe."], ["mudra", "energy"]),

  // ── mantra ──────────────────────────────────────────────────
  a("mantra.so-hum", "mantra", "So-Hum", "The natural breath-mantra — I am That", [3, 7, 15], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Inhale: So. Exhale: Hum.", "Let the sounds fade into the breath.", "Rest in the quiet."], ["mantra", "breath"]),
  a("mantra.om", "mantra", "Om Chanting", "Chant Om aloud or mentally", [2, 6, 12], 0, "speak", "gentle", ["any"], ["low", "medium"], ["Inhale.", "Exhale with a long Om.", "Let the vibration spread."], ["mantra", "sound"]),
  a("mantra.gayatri", "mantra", "Gayatri Mantra", "The Gayatri mantra in rhythm with the breath", [2, 6, 12], 1, "speak", "gentle", ["morning"], ["low", "medium"], ["Chant one line per breath.", "Follow the rhythm.", "Finish in silence."], ["mantra", "morning"]),
  a("mantra.om-mani-padme-hum", "mantra", "Om Mani Padme Hum", "The six-syllable mantra as a heart practice", [2, 6, 12], 1, "speak", "gentle", ["any"], ["low", "medium"], ["Repeat the six syllables.", "Let the sound sit at the heart.", "Rest after each round."], ["mantra", "heart"]),
  a("mantra.rama", "mantra", "Ram Nam", "Simple Ram nam japa", [3, 7, 15], 0, "speak", "gentle", ["any"], ["low", "medium"], ["Repeat Ram softly.", "Keep time on the breath.", "Let it become effortless."], ["mantra", "japa"]),
  a("mantra.shanti", "mantra", "Shanti Mantra", "The peace chant — Om shanti shanti shanti", [1, 3, 6], 0, "speak", "gentle", ["evening", "night"], ["low", "medium"], ["Chant Om three times.", "Then: shanti, shanti, shanti.", "Sit in the echo."], ["mantra", "peace"]),

  // ── self-inquiry ────────────────────────────────────────────
  a("inquiry.who-am-i", "self-inquiry", "Who Am I?", "Ask the root question and stay with the felt answer", [3, 10, 20], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Ask: who am I?", "Do not answer with words.", "Stay as the one who asks."], ["inquiry", "advaita"]),
  a("inquiry.neti-neti", "self-inquiry", "Neti Neti", "Not this, not that — turn past each object", [3, 10, 20], 2, "sit", "balanced", ["any"], ["low", "medium"], ["I am not this body.", "I am not these thoughts.", "What remains?"], ["inquiry", "advaita"]),
  a("inquiry.where-is-mind", "self-inquiry", "Where Is the Mind?", "Turn attention back on the mind itself", [3, 8, 15], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Look for the mind.", "Does it have a location?", "Stay with the not-finding."], ["inquiry", "mind"]),
  a("inquiry.not-this-body", "self-inquiry", "Not This Body", "Distinguish the seer from the seen", [3, 8, 15], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Body is observable — you are the observer.", "Sensations appear and pass.", "Rest as awareness."], ["inquiry", "body"]),
  a("inquiry.who-is-aware", "self-inquiry", "Who Is Aware?", "Ask who is present behind awareness", [3, 8, 15], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Notice: I am aware.", "How is that known?", "Stay before the answer."], ["inquiry", "awareness"]),
  a("inquiry.what-is-mine", "self-inquiry", "What Is Mine?", "Separate what you carry from what you actually own", [3, 8, 14], 1, "journal", "gentle", ["any"], ["low", "medium"], ["List what you carry.", "Ask: is this mine to carry?", "Set one thing down."], ["inquiry", "boundaries"]),

  // ── contemplation ───────────────────────────────────────────
  a("contemplate.change", "contemplation", "Sit With Change", "Contemplate impermanence directly", [3, 8, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Bring to mind one thing that changed.", "Notice how it was once solid.", "Let the insight land."], ["contemplation", "impermanence"]),
  a("contemplate.gratitude", "contemplation", "Gratitude Contemplation", "Hold one thing you are grateful for until it is felt", [2, 5, 10], 0, "sit", "gentle", ["morning", "evening"], ["low", "medium"], ["Choose one ordinary thing.", "Bring it fully to mind.", "Let the thank-you arise."], ["contemplation", "gratitude"]),
  a("contemplate.question", "contemplation", "Hold One Question", "Carry a single question without solving it", [3, 8, 15], 2, "sit", "balanced", ["any"], ["low", "medium"], ["Put your question in the centre.", "Do not answer.", "Let it work."], ["contemplation", "question"]),
  a("contemplate.forgiveness", "contemplation", "Forgiveness Contemplation", "Sit with the wish to release a grievance", [4, 8, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Bring the person to mind.", "Notice the weight.", "Offer the smallest wish for release."], ["contemplation", "forgiveness"]),
  a("contemplate.death", "contemplation", "Memento Mori", "A calm look at death as the great clarifier", [4, 10, 15], 2, "sit", "balanced", ["evening"], ["low", "medium"], ["Imagine the last day.", "What matters now?", "Let that answer be your compass."], ["contemplation", "death"]),

  // ── journal ─────────────────────────────────────────────────
  a("journal.head-heart-gut-check", "journal", "Head-Heart-Gut Check", "Write one line from head, one from heart, one from gut", [2, 5, 10], 0, "write", "gentle", ["any"], ["low", "medium"], ["Head: what do I think?", "Heart: what do I feel?", "Gut: what do I know?"], ["journal", "checkin"]),
  a("journal.one-line", "journal", "One-Line Journal", "A single honest line — nothing more", [1, 2, 4], 0, "write", "gentle", ["any"], ["low", "medium"], ["Open a blank page.", "Write one true sentence.", "Close it."], ["journal", "small"]),
  a("journal.three-things", "journal", "Three Things", "Three things you noticed today", [2, 4, 8], 0, "write", "gentle", ["evening"], ["low", "medium"], ["Write three things you saw.", "One you heard.", "One you felt."], ["journal", "gratitude"]),
  a("journal.worry-dump", "journal", "Worry Dump", "Empty the head onto the page without editing", [3, 6, 12], 0, "write", "gentle", ["evening", "night"], ["low", "medium"], ["Write every worry.", "Do not censor.", "Close the page deliberately."], ["journal", "anxiety"]),
  a("journal.letter-unsent", "journal", "Unsent Letter", "A letter you never send — for repair or release", [4, 8, 15], 1, "write", "balanced", ["any"], ["low", "medium"], ["Write to the person without sending.", "Say what was unsaid.", "Fold the letter; let it go."], ["journal", "repair"]),
  a("journal.morning-pages", "journal", "Morning Pages", "Three unedited pages to clear the mind", [5, 12, 25], 1, "write", "balanced", ["morning"], ["low", "medium"], ["Keep the pen moving.", "No editing.", "Finish the pages."], ["journal", "morning"]),

  // ── voice-journal ───────────────────────────────────────────
  a("voice-journal.speak-it-out", "voice-journal", "Speak It Out", "Say aloud what is true right now", [1, 4, 8], 0, "speak", "gentle", ["any"], ["low", "medium"], ["Press record or just speak.", "Say what is really here.", "Stop after one minute."], ["voice", "journal"]),
  a("voice-journal.mirror-speak", "voice-journal", "Mirror Speak", "Speak to yourself in the mirror", [1, 3, 6], 0, "speak", "gentle", ["morning"], ["low", "medium"], ["Look into your eyes.", "Say: what do you need today?", "Listen to what comes."], ["voice", "self"]),
  a("voice-journal.voice-note", "voice-journal", "Voice Note", "A short spoken reflection for tomorrow's you", [2, 4, 8], 0, "speak", "gentle", ["evening", "night"], ["low", "medium"], ["Record a 60-second voice note.", "Mention one thing that mattered today.", "Say what tomorrow needs."], ["voice", "evening"]),

  // ── emotion-naming ──────────────────────────────────────────
  a("emotion.rain", "emotion-naming", "RAIN", "Recognise, Allow, Investigate, Nurture", [4, 8, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["R — name the feeling.", "A — let it be here.", "I — ask what it needs. N — offer kindness."], ["emotion", "rain"]),
  a("emotion.name-it", "emotion-naming", "Name It to Tame It", "Name the exact emotion — not just 'bad'", [1, 3, 6], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Pause.", "Name the feeling precisely.", "Notice it ease by a hair."], ["emotion", "naming"]),
  a("emotion.trigger-inventory", "emotion-naming", "Trigger Inventory", "Notice what hooked you and what it touched", [3, 6, 12], 1, "write", "balanced", ["evening"], ["low", "medium"], ["What happened?", "What did it touch in me?", "What did I need?"], ["emotion", "trigger"]),
  a("emotion.feel-it-in-body", "emotion-naming", "Feel It In The Body", "Locate an emotion in the body", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Name the feeling.", "Find its shape in the body.", "Breathe into it."], ["emotion", "body"]),

  // ── ifs-parts ───────────────────────────────────────────────
  a("ifs.inner-critic", "ifs-parts", "Inner Critic Dialogue", "Speak with the critic as a part, not an enemy", [3, 8, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Let the critic speak.", "Ask what it protects you from.", "Thank it; set a boundary."], ["ifs", "critic"]),
  a("ifs.exile", "ifs-parts", "The Exile", "Meet a young or wounded part with care", [4, 9, 15], 2, "sit", "gentle", ["any"], ["low", "medium"], ["Bring the young part to mind.", "Ask what it needs.", "Offer presence, not rescue."], ["ifs", "wound"]),
  a("ifs.manager", "ifs-parts", "The Manager", "Notice the planner in you and what it avoids", [3, 7, 12], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Notice the part that plans.", "What is it afraid would happen?", "Reassure it."], ["ifs", "manager"]),
  a("ifs.parts-checkin", "ifs-parts", "Parts Check-In", "A quick inventory of who is in the room", [2, 5, 10], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Ask: who is here?", "Name each part.", "Ask the Self to lead."], ["ifs", "checkin"]),

  // ── shadow-work ─────────────────────────────────────────────
  a("shadow.projection-check", "shadow-work", "Projection Check", "What irritates in another may be yours", [3, 8, 15], 2, "write", "balanced", ["evening"], ["low", "medium"], ["Name the irritation.", "Where does that live in you?", "Stay kind."], ["shadow", "projection"]),
  a("shadow.hidden-gift", "shadow-work", "Hidden Gift", "Find the strength inside a trait you hide", [3, 8, 15], 2, "write", "balanced", ["any"], ["low", "medium"], ["Name a trait you dislike in yourself.", "Ask what it once protected.", "Name its hidden gift."], ["shadow", "integration"]),
  a("shadow.kind-seeing", "shadow-work", "Kind Seeing", "Look at the self you usually reject, kindly", [3, 7, 12], 1, "sit", "gentle", ["any"], ["low", "medium"], ["Picture the part you dislike.", "See it as a child.", "Say: I see you."], ["shadow", "compassion"]),
  a("shadow.shadow-journal", "shadow-work", "Shadow Journal", "Write to the trait you don't want seen", [4, 10, 18], 2, "write", "balanced", ["evening"], ["low", "medium"], ["Write as the trait.", "What is your message?", "Write a response from Self."], ["shadow", "journal"]),

  // ── teaching ────────────────────────────────────────────────
  a("teaching.parable-two-wolves", "teaching", "Two Wolves", "The old Cherokee story of the wolves inside", [2, 4, 7], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["teaching", "parable"]),
  a("teaching.parable-monk-and-water", "teaching", "The Monk and the Water", "A short parable on holding lightly", [2, 4, 7], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["teaching", "parable"]),
  a("teaching.karma-story", "teaching", "What Goes Around", "A short teaching on karma and response", [2, 4, 7], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["teaching", "karma"]),
  a("teaching.sutra-one-breath", "teaching", "One Breath Sutra", "A one-breath teaching on returning home", [1, 3, 5], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["teaching", "sutra"]),

  // ── wisdom-read ─────────────────────────────────────────────
  a("read.gita-2-47", "wisdom-read", "Gita 2.47 — Action Itself", "You have a right to action, not to its fruits", [2, 5, 8], 0, "read", "gentle", ["morning"], ["low", "medium"], undefined, ["gita", "karma"]),
  a("read.gita-2-48", "wisdom-read", "Gita 2.48 — Steady in Yoga", "Be steady in success and failure alike", [2, 5, 8], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["gita", "equanimity"]),
  a("read.isha-upanishad", "wisdom-read", "Isha Upanishad — One", "The whole is contained in the one", [2, 6, 10], 1, "read", "gentle", ["morning"], ["low", "medium"], undefined, ["upanishad"]),
  a("read.yoga-sutra-1-2", "wisdom-read", "Yoga Sutra 1.2", "Yoga is stilling the fluctuations of the mind", [1, 4, 7], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["yoga-sutra"]),
  a("read.dhammapada-5", "wisdom-read", "Dhammapada 5 — Hatred", "Hatred is never appeased by hatred", [2, 4, 7], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["dhammapada", "heart"]),
  a("read.tao-te-ching-1", "wisdom-read", "Tao Te Ching 1", "The Tao that can be told is not the eternal Tao", [2, 5, 8], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["tao"]),
  a("read.rumi-guest-house", "wisdom-read", "Rumi — The Guest House", "Welcome every visitor as a guide", [2, 5, 8], 0, "read", "gentle", ["evening"], ["low", "medium"], undefined, ["rumi", "heart"]),
  a("read.yoga-sutra-2-46", "wisdom-read", "Yoga Sutra 2.46", "Sthira sukham asanam — steady and comfortable", [1, 4, 7], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["yoga-sutra", "asana"]),

  // ── neuroscience ────────────────────────────────────────────
  a("neuro.amygdala-101", "neuroscience", "The Alarm System", "How the amygdala hijacks the body — and how breath calms it", [2, 5, 8], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["brain", "stress"]),
  a("neuro.neuroplasticity-101", "neuroscience", "The Brain That Changes", "Attention is the chisel of neuroplasticity", [2, 5, 8], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["brain", "growth"]),
  a("neuro.vagus-nerve", "neuroscience", "The Vagus Nerve", "The calming pathway from belly to brain", [2, 5, 8], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["brain", "vagus"]),
  a("neuro.default-mode-network", "neuroscience", "The Wandering Mind", "The default mode network and why the mind never rests", [2, 5, 8], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["brain", "self"]),
  a("neuro.dopamine-baseline", "neuroscience", "The Dopamine Baseline", "Why the phone steals quiet pleasure", [2, 5, 8], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["brain", "dopamine"]),

  // ── framework ───────────────────────────────────────────────
  a("framework.window-of-tolerance", "framework", "Window of Tolerance", "Notice the zone where you can feel and still think", [2, 6, 10], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["framework", "regulation"]),
  a("framework.head-heart-gut", "framework", "Head · Heart · Gut", "Three kinds of knowing and how to consult all three", [2, 5, 9], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["framework", "decision"]),
  a("framework.polyvagal-ladder", "framework", "The Polyvagal Ladder", "Fight, flight, freeze, and the way back to safety", [2, 5, 9], 1, "read", "gentle", ["any"], ["low", "medium"], undefined, ["framework", "safety"]),
  a("framework.energy-four", "framework", "Four Sources of Energy", "The four wellsprings: sleep, food, movement, meaning", [2, 5, 8], 0, "read", "gentle", ["any"], ["low", "medium"], undefined, ["framework", "energy"]),

  // ── guru-dialogue ───────────────────────────────────────────
  a("guru.krishna", "guru-dialogue", "Dialogue with Krishna", "Ask the Gita's charioteer about action and doubt", [3, 8, 15], 1, "speak", "gentle", ["any"], ["low", "medium"], ["State your struggle.", "Hear the reply of steady action.", "Choose one step."], ["guru", "gita"]),
  a("guru.buddha", "guru-dialogue", "Dialogue with the Buddha", "Ask about desire, attachment and the middle way", [3, 8, 15], 1, "speak", "gentle", ["any"], ["low", "medium"], ["Bring your clinging.", "Hear the middle path.", "Take one step."], ["guru", "buddha"]),
  a("guru.ramana", "guru-dialogue", "Dialogue with Ramana", "Ask the Self the question 'Who am I?'", [3, 8, 15], 2, "speak", "balanced", ["any"], ["low", "medium"], ["Ask the question.", "Let the answer turn inward.", "Stay as the seer."], ["guru", "advaita"]),
  a("guru.lao-tzu", "guru-dialogue", "Dialogue with Lao Tzu", "Ask about effort, softness and the way", [3, 8, 15], 1, "speak", "gentle", ["any"], ["low", "medium"], ["Bring your effort.", "Hear the teaching of water.", "Let one thing soften."], ["guru", "tao"]),
  a("guru.rumi", "guru-dialogue", "Dialogue with Rumi", "Ask the lover about longing and the guest house", [3, 8, 15], 1, "speak", "gentle", ["evening"], ["low", "medium"], ["Bring your longing.", "Hear the invitation to welcome it.", "Open the door."], ["guru", "sufi"]),
  a("guru.patanjali", "guru-dialogue", "Dialogue with Patanjali", "Ask the sage of the sutras about practice and surrender", [3, 8, 15], 1, "speak", "gentle", ["any"], ["low", "medium"], ["Bring your practice.", "Hear the cue of abhyasa and vairagya.", "Choose one."], ["guru", "yoga"]),

  // ── council ─────────────────────────────────────────────────
  a("council.council-of-yogis", "council", "Council of Yogis", "A council of masters answers one question", [4, 10, 20], 2, "speak", "balanced", ["any"], ["low", "medium"], ["State your question.", "Hear each master.", "Sit with the convergence."], ["council", "guru"]),
  a("council.inner-board", "council", "Inner Board", "Convene your inner board of advisors", [4, 9, 15], 1, "sit", "balanced", ["any"], ["low", "medium"], ["Invite the primary self.", "Invite the dissenter.", "Ask what each would do."], ["council", "decision"]),

  // ── guide-chat ─────────────────────────────────────────────
  a("guide.chat", "guide-chat", "Guide Chat", "Talk through what is alive with the wise guide", [3, 8, 20], 0, "speak", "gentle", ["any"], ["low", "medium"], ["Say what is happening.", "Let the guide reflect.", "Name one step."], ["guide", "dialogue"]),

  // ── micro-act ───────────────────────────────────────────────
  a("act.water", "micro-act", "One Glass of Water", "Drink a glass of water slowly and completely", [1, 2, 4], 0, "move", "gentle", ["any"], ["low", "medium", "high"], ["Fill a glass.", "Drink it slowly.", "Thank the water."], ["act", "body"]),
  a("act.call-someone", "micro-act", "Call Someone You Love", "Make the call you have been postponing", [2, 5, 15], 0, "speak", "gentle", ["any"], ["low", "medium"], ["Pick one person.", "Call or voice-note them.", "Say the thing."], ["act", "connection"]),
  a("act.step-outside", "micro-act", "Step Outside", "Go outside and stand for a minute", [1, 3, 6], 0, "move", "gentle", ["any"], ["low", "medium"], ["Walk out.", "Look at the sky.", "Take three breaths."], ["act", "nature"]),
  a("act.tidy-one-thing", "micro-act", "Tidy One Thing", "One small act of order for a quieter mind", [1, 3, 6], 0, "move", "gentle", ["any"], ["low", "medium"], ["Choose one small mess.", "Fix it fully.", "Stop there."], ["act", "order"]),
  a("act.tell-truth", "micro-act", "Tell One Truth", "Say one true thing you would usually hide", [2, 5, 10], 1, "speak", "balanced", ["any"], ["low", "medium"], ["Find the inauthentic moment.", "Say the clean truth.", "Keep it kind."], ["act", "speech"]),

  // ── speech-vow ──────────────────────────────────────────────
  a("vow.one-truth", "speech-vow", "One Clean Truth", "Vow to speak one truth cleanly today", [1, 3, 5], 0, "speak", "balanced", ["morning"], ["low", "medium"], ["Say the vow.", "Name the moment you will use it.", "Close."], ["vow", "speech"]),
  a("vow.silence-bell", "speech-vow", "Bell of Silence", "One bell, three silent breaths before speaking", [1, 2, 4], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Ring a bell or imagine one.", "Take three breaths.", "Then speak."], ["vow", "silence"]),
  a("vow.no-interrupt", "speech-vow", "No Interrupting Vow", "A vow to let the other finish", [1, 3, 5], 1, "speak", "balanced", ["morning"], ["low", "medium"], ["State the vow.", "Choose one conversation.", "Hold the pause."], ["vow", "listening"]),
  a("vow.kind-word", "speech-vow", "Kind Word Vow", "Say one kind word you would not otherwise say", [1, 3, 5], 0, "speak", "gentle", ["morning"], ["low", "medium"], ["Pick the person.", "Choose the kind word.", "Say it today."], ["vow", "kindness"]),

  // ── detox ───────────────────────────────────────────────────
  a("detox.phone-hour", "detox", "Phone-Free Hour", "Set the phone away for one hour", [1, 3, 6], 0, "sit", "balanced", ["any"], ["low", "medium"], ["Put the phone in another room.", "Set a gentle timer.", "Stay with what is."], ["detox", "phone"]),
  a("detox.social-24h", "detox", "Social Media Fast", "A day without the feed", [2, 5, 10], 1, "sit", "balanced", ["morning"], ["low", "medium"], ["Log out everywhere.", "Tell one person.", "Notice the urge."], ["detox", "social"]),
  a("detox.news-fast", "detox", "News Fast", "A day without the news cycle", [2, 5, 10], 1, "sit", "balanced", ["morning"], ["low", "medium"], ["Close the tabs and apps.", "Notice the relief.", "Check tomorrow."], ["detox", "news"]),
  a("detox.sugar-day", "detox", "Sugar-Free Day", "One day without added sugar", [2, 5, 10], 1, "sit", "balanced", ["morning"], ["low", "medium"], ["Decide the window.", "Drink water when the urge comes.", "Notice the clarity."], ["detox", "food"]),

  // ── ai-mirror ───────────────────────────────────────────────
  a("mirror.todays-loop", "ai-mirror", "Today's Loop", "Let the mirror reflect the pattern you keep repeating", [2, 6, 10], 0, "listen", "gentle", ["any"], ["low", "medium"], ["Say what keeps repeating.", "Hear it reflected.", "Name one small turn."], ["mirror", "loop"]),
  a("mirror.journal-reflect", "ai-mirror", "Mirror My Words", "The mirror reads your entry back with care", [3, 6, 12], 0, "listen", "gentle", ["evening"], ["low", "medium"], ["Write a few honest lines.", "Hear them reflected.", "Notice what stands out."], ["mirror", "journal"]),
  a("mirror.state-read", "ai-mirror", "State Read", "The mirror names the state you are in", [1, 4, 8], 0, "listen", "gentle", ["any"], ["low", "medium"], ["Say how you are.", "Hear the read.", "Confirm or correct."], ["mirror", "state"]),

  // ── loop-confront ───────────────────────────────────────────
  a("loop.confront", "loop-confront", "Confront the Loop", "Name the loop and look straight at it", [3, 7, 12], 1, "write", "balanced", ["any"], ["low", "medium"], ["Name the loop.", "What does it promise?", "What does it take?"], ["loop", "confront"]),
  a("loop.pattern-break", "loop-confront", "Break the Pattern", "Design one different response", [3, 7, 12], 1, "write", "balanced", ["any"], ["low", "medium"], ["Recall the trigger.", "Write the old response.", "Write the new one."], ["loop", "change"]),

  // ── ritual ──────────────────────────────────────────────────
  a("ritual.opening-bow", "ritual", "Opening Bow", "Bow to begin — the body knows this marks sacred time", [1, 2, 3], 0, "sit", "gentle", ["any"], ["low", "medium", "high"], ["Stand or sit; bring the palms together.", "Bow the head to the heart.", "Lift the gaze."], ["ritual", "open"]),
  a("ritual.dedicate-merit", "ritual", "Dedicate the Merit", "Offer the benefit of the sit to others", [1, 2, 4], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Bring to mind someone who needs it.", "Offer: may this benefit you.", "Bow."], ["ritual", "close"]),
  a("ritual.closing-light", "ritual", "Closing Light", "Picture a small light closing the practice", [1, 2, 3], 0, "sit", "gentle", ["evening", "night"], ["low", "medium"], ["Bring a point of light to the heart.", "Let it spread gently.", "Open the eyes."], ["ritual", "close"]),
  a("ritual.sankalpa", "ritual", "Sankalpa", "Set one clear intention for the arc", [2, 4, 6], 0, "speak", "gentle", ["morning"], ["low", "medium"], ["State an intention in the present tense.", "Make one vow.", "Seal it with the breath."], ["ritual", "intention"]),
  a("ritual.soak", "ritual", "Soak the Insight", "Sit quietly and let what was learned land", [2, 4, 8], 0, "sit", "gentle", ["any"], ["low", "medium"], ["Recall the key insight.", "Say it in one line.", "Sit with it, no more doing."], ["ritual", "integration"]),
]);
