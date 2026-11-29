# Session Step Widgets — 138 Widgets and Their UX

Every row below is a live catalog entry in `src/lib/session-shell/widgets/catalog.ts`. A session step selects one by id (`params.widgetId`) or by kind/family default (`src/lib/session-shell/stepWidgets.ts`), and the shared renderer `StepWidget.tsx` maps its `engine` to the UX described here. Duration and intensity are defaults — a step can override `durationSeconds` and pass copy (prompts, phases, mantra) through `params`.

| | |
|---|---|
| Widgets | 138 |
| Families | 16 |
| Engines in use | 15 of 19 |

## UX contract by engine

- **timer** — Orb countdown (or a plain clock), Begin / Pause / Reset, optional interval chime, bell at zero, then Continue.
- **breath** — Expanding and contracting orb, live Inhale / Hold / Exhale count, cycle tally, Pause; completes at duration.
- **breath_hold** — Rounds of Inhale → Hold → Exhale → Rest on a ring countdown with a round counter.
- **observation** — Timed noticing over a focus prompt; tap Notice to tally, optional category chips; Continue at the bell.
- **body_map** — Tappable body diagram with labelled regions; choose where you feel it, then Continue.
- **inquiry** — A held question with a contemplation timer, then an optional write-in reflection.
- **rating** — Large live value over a slider with optional word labels.
- **jap** — Mala ring or bead tap counting toward a target, with rounds and a bell.
- **visualization** — Full-bleed scripted imagery, one line at a time with per-line timers and a progress bar.
- **reflection** — Reflection prompt plus guided question boxes; Continue seals the responses.
- **intention** — Textarea with a character cap and live counter; unlocks when text exists.
- **writing** — Numbered prompts, each a textarea, gated by a minimum character count, then Seal it.
- **checklist** — Tappable checklist items with a minimum-selection gate and live counter.
- **guided** — Phase ring with the current cue, Pause / Next phase, and a progress bar.
- **ambient** — Generated ambient tone with a volume slider and elapsed timer; Stop or Continue.

## Stillness (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Open Awareness** | `open_awareness` | observation | 5 min | ●●○○○ | Ring timer with a focus prompt ("open"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Thought Watching** | `thought_watch` | observation | 3 min | ●●○○○ | Ring timer with a focus prompt ("thoughts"); tap Notice to tally what you catch; category chips: planning, memory, worry, judgement, fantasy. Continue enabled at the bell. |
| **Ten-Minute Sit** | `ten_minute_sit` | timer | 10 min | ●●○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Gap Noticing** | `gap_noticing` | observation | 4 min | ●●●○○ | Ring timer with a focus prompt ("open"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Just Sitting** | `just_sitting` | timer | 5 min | ●○○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Inner Silence** | `inner_silence` | timer | 7 min | ●●●○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; chime every 120s; 528 Hz bell at zero, then Continue. |
| **Witness Count** | `witness_count` | observation | 5 min | ●●○○○ | Ring timer with a focus prompt ("thoughts"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Do Nothing** | `do_nothing` | timer | 3 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Contemplation** | `contemplation_sit` | timer | 7 min | ●●○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |

## Breath (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Coherent Breath** | `coherent_breath` | breath | 5 min | ●○○○○ | Orb expands on inhale and contracts on exhale (coherent pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Box Breath** | `box_breath` | breath | 4 min | ●●○○○ | Orb expands on inhale and contracts on exhale (box pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **4-7-8 Breath** | `breath_478` | breath | 4 min | ●●○○○ | Orb expands on inhale and contracts on exhale (4-7-8 pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Physiological Sigh** | `sigh_release` | breath_hold | 2 min | ●○○○○ | 5 rounds on a ring: Inhale 3s → Hold 1s → Exhale 8s → Rest 2s. Round counter, then Continue. |
| **Breath Counting** | `breath_counting` | guided | 5 min | ●●○○○ | 2-phase ring: Count 1–10 (150s) → Let the count drop (150s); current cue shown, Pause / Next phase, progress bar. |
| **Extended Exhale** | `extended_exhale` | breath | 4 min | ●○○○○ | Orb expands on inhale and contracts on exhale (natural pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Breath Pause** | `breath_pause` | breath_hold | 3 min | ●●●○○ | 6 rounds on a ring: Inhale 4s → Hold 0s → Exhale 4s → Rest 4s. Round counter, then Continue. |
| **Bellows Breath** | `bellows_breath` | breath_hold | 3 min | ●●●●○ | 3 rounds on a ring: Inhale 1s → Hold 0s → Exhale 1s → Rest 20s. Round counter, then Continue. Safety: Skip if pregnant, or if you feel dizzy or lightheaded. |
| **Ocean Breath** | `ocean_breath` | guided | 5 min | ●●○○○ | 2-phase ring: Find the sound (120s) → Ride the wave (180s); current cue shown, Pause / Next phase, progress bar. |

## Body (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Full Body Scan** | `body_scan_full` | body_map | 8 min | ●●○○○ | Tappable body diagram with labelled regions (head → feet); select where you feel it, then Continue. |
| **Tension Release** | `tension_release` | guided | 5 min | ●○○○○ | 3-phase ring: Hands and jaw (100s) → Shoulders and belly (100s) → Legs and feet (100s); current cue shown, Pause / Next phase, progress bar. |
| **Progressive Relaxation** | `progressive_relaxation` | guided | 10 min | ●○○○○ | 4-phase ring: Arms (150s) → Face (150s) → Torso (150s) → Legs (150s); current cue shown, Pause / Next phase, progress bar. |
| **Hands on Heart** | `hands_on_heart` | guided | 2 min | ●○○○○ | 2-phase ring: Place the hands (60s) → Feel the warmth (60s); current cue shown, Pause / Next phase, progress bar. |
| **5-4-3-2-1 Grounding** | `grounding_54321` | checklist | 3 min | ●○○○○ | 5 tappable items; needs 5 checked; live "x / n" counter. |
| **Posture Scan** | `posture_scan` | body_map | 3 min | ●○○○○ | Tappable body diagram with labelled regions (head → feet); select where you feel it, then Continue. |
| **Jaw & Shoulders** | `jaw_shoulders` | guided | 2 min | ●○○○○ | 2-phase ring: Unclench the jaw (60s) → Drop the shoulders (60s); current cue shown, Pause / Next phase, progress bar. |
| **Feet to Earth** | `feet_to_earth` | timer | 3 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Body Gratitude** | `body_gratitude` | body_map | 4 min | ●○○○○ | Tappable body diagram with labelled regions (head → feet); select where you feel it, then Continue. |

## Heart (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Three Good Things** | `gratitude_three` | writing | 4 min | ●○○○○ | 3 numbered prompts, each a textarea; minimum 30 characters before "Seal it". |
| **Gratitude Letter** | `gratitude_letter` | writing | 8 min | ●●○○○ | 3 numbered prompts, each a textarea; minimum 80 characters before "Seal it". |
| **Loving Kindness: Self** | `metta_self` | guided | 7 min | ●○○○○ | 3-phase ring: Settle (60s) → Offer phrases (240s) → Rest (120s); current cue shown, Pause / Next phase, progress bar. |
| **Loving Kindness: Circle** | `metta_circle` | guided | 10 min | ●●○○○ | 5-phase ring: Yourself (120s) → Someone you love (120s) → A stranger (120s) → Someone difficult (120s) → All beings (120s); current cue shown, Pause / Next phase, progress bar. |
| **Forgiveness: Self** | `forgiveness_self` | writing | 8 min | ●●●○○ | 3 numbered prompts, each a textarea; minimum 60 characters before "Seal it". Safety: This can surface strong feeling. Stop and ground if it becomes too much. |
| **Forgiveness: Other** | `forgiveness_other` | writing | 8 min | ●●●○○ | 3 numbered prompts, each a textarea; minimum 60 characters before "Seal it". Safety: Forgiveness is not reconciliation. You can release without returning. |
| **Compassion Touch** | `compassion_touch` | guided | 3 min | ●○○○○ | 3-phase ring: Place the hands (60s) → Warm the chest (60s) → Soften the belly (60s); current cue shown, Pause / Next phase, progress bar. |
| **Appreciation Walk** | `appreciation_walk` | timer | 10 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Heart Breathing** | `heart_breath` | breath | 5 min | ●○○○○ | Orb expands on inhale and contracts on exhale (coherent pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |

## Mind (11)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Who Am I?** | `who_am_i` | inquiry | 7 min | ●●●○○ | Question held on screen ("Who am I, really — beneath the name and the story?"); contemplation timer, then an optional write-in box. |
| **Neti Neti** | `neti_neti` | inquiry | 6 min | ●●●○○ | Question held on screen ("If I am not the body, not the thoughts, not the feelings — what rem..."); contemplation timer, then an optional write-in box. |
| **One-Line Truth** | `one_line_truth` | writing | 3 min | ●●○○○ | 1 numbered prompt with a textarea; minimum 15 characters before "Seal it". |
| **Thought Labeling** | `thought_labeling` | observation | 4 min | ●●○○○ | Ring timer with a focus prompt ("thoughts"); tap Notice to tally what you catch; category chips: planning, memory, judgement, worry. Continue enabled at the bell. |
| **Belief Probe** | `belief_probe` | inquiry | 8 min | ●●●○○ | Question held on screen ("What is the belief underneath this feeling — and is it actually true?"); contemplation timer, then an optional write-in box. |
| **Worry Window** | `worry_window` | writing | 5 min | ●●○○○ | 3 numbered prompts, each a textarea; minimum 40 characters before "Seal it". |
| **Clarity Question** | `clarity_question` | inquiry | 4 min | ●●○○○ | Question held on screen ("If I stopped performing, what would I do next?"); contemplation timer, then an optional write-in box. |
| **Mental Noting** | `mental_noting` | observation | 5 min | ●●○○○ | Ring timer with a focus prompt ("open"); tap Notice to tally what you catch; category chips: seeing, hearing, thinking, feeling. Continue enabled at the bell. |
| **Assumption Check** | `assumption_check` | checklist | 4 min | ●●○○○ | 5 tappable items; needs 4 checked; live "x / n" counter. |
| **Open Question** | `open_question` | writing | 4 min | ●○○○○ | 2 numbered prompts, each a textarea; minimum 30 characters before "Seal it". |
| **Free Page** | `free_page` | writing | 5 min | ●○○○○ | 1 numbered prompt with a textarea; minimum 0 characters before "Seal it". |

## Shadow (8)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Trigger Trace** | `trigger_trace` | writing | 7 min | ●●●○○ | 4 numbered prompts, each a textarea; minimum 60 characters before "Seal it". Safety: Go slowly. You can stop at any point. |
| **Inner Critic** | `inner_critic` | inquiry | 6 min | ●●●○○ | Question held on screen ("Whose voice is this — and what were they afraid of?"); contemplation timer, then an optional write-in box. |
| **Projection Check** | `projection_check` | checklist | 4 min | ●●●○○ | 4 tappable items; needs 3 checked; live "x / n" counter. |
| **Fear Inventory** | `fear_inventory` | writing | 6 min | ●●●○○ | 3 numbered prompts, each a textarea; minimum 50 characters before "Seal it". |
| **Younger Self** | `younger_self` | guided | 8 min | ●●●○○ | 4-phase ring: Arrive (120s) → Meet them (180s) → Say what was missing (120s) → Return (60s); current cue shown, Pause / Next phase, progress bar. Safety: This can be tender. Have water and a quiet room. |
| **Shadow Dialogue** | `shadow_dialogue` | writing | 7 min | ●●●○○ | 3 numbered prompts, each a textarea; minimum 60 characters before "Seal it". |
| **Shame Metabolize** | `shame_metabolize` | guided | 5 min | ●●●○○ | 3-phase ring: Name it (60s) → Locate it (120s) → Breathe around it (120s); current cue shown, Pause / Next phase, progress bar. |
| **Anger Channel** | `anger_channel` | guided | 4 min | ●●●○○ | 3-phase ring: Feel the heat (60s) → Press and release (120s) → Settle (60s); current cue shown, Pause / Next phase, progress bar. |

## Devotion (11)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Japa 108** | `japa_108` | jap | 10 min | ●●○○○ | Mala ring counts to 108; tap the bead/button per repetition; rounds tally, bell on round close. |
| **Japa 54** | `japa_54` | jap | 5 min | ●○○○○ | Mala ring counts to 54; tap the bead/button per repetition; rounds tally, bell on round close. |
| **Affirmation Loop** | `affirmation_loop` | jap | 3 min | ●○○○○ | Mala ring counts to 21; tap the bead/button per repetition (plain counter); rounds tally, bell on round close. |
| **Sankalpa** | `sankalpa` | intention | 3 min | ●○○○○ | One-line intention textarea (160 char cap) with live counter; button unlocks when text exists. |
| **Prayer of Surrender** | `prayer_surrender` | writing | 4 min | ●●○○○ | 3 numbered prompts, each a textarea; minimum 40 characters before "Seal it". |
| **Lectio Divina** | `lectio_divina` | writing | 8 min | ●●○○○ | 3 numbered prompts, each a textarea; minimum 40 characters before "Seal it". |
| **Nama Kirtan** | `nama_kirtan` | jap | 7 min | ●●○○○ | Mala ring counts to 108; tap the bead/button per repetition; rounds tally, bell on round close. |
| **Deity Visualization** | `deity_visualization` | visualization | 8 min | ●●●○○ | Scripted imagery over a guru-bg backdrop: one line at a time with a per-line timer and progress bar. |
| **Offering to Fire** | `offering_fire` | guided | 5 min | ●●○○○ | 3-phase ring: Light the fire (60s) → Offer (180s) → Watch it turn to ash (60s); current cue shown, Pause / Next phase, progress bar. |
| **Gratitude Prayer** | `gratitude_prayer` | writing | 3 min | ●○○○○ | 2 numbered prompts, each a textarea; minimum 20 characters before "Seal it". |
| **Sacred Reading** | `scripture_lectio` | reflection | 5 min | ●○○○○ | Reflection prompt plus 2 guided question boxes; Continue seals your answers. |

## Sound (8)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Ten-Minute Sound Bath** | `sound_bath_10` | ambient | 10 min | ●○○○○ | Generated bowl tone with volume slider and elapsed timer; Stop or Continue. |
| **Nada Yoga** | `nada_yoga` | observation | 5 min | ●●○○○ | Ring timer with a focus prompt ("sounds"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Binaural Focus** | `binaural_focus` | ambient | 15 min | ●○○○○ | Generated binaural tone with volume slider and elapsed timer; Stop or Continue. |
| **Singing Bowl** | `singing_bowl` | ambient | 5 min | ●○○○○ | Generated bowl tone with volume slider and elapsed timer; Stop or Continue. |
| **Om Chant** | `om_chant` | jap | 5 min | ●●○○○ | Mala ring counts to 27; tap the bead/button per repetition (plain counter); rounds tally, bell on round close. |
| **Humming Breath** | `hum_breath` | breath | 4 min | ●○○○○ | Orb expands on inhale and contracts on exhale (natural pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Sound Map** | `sound_map` | observation | 4 min | ●○○○○ | Ring timer with a focus prompt ("sounds"); tap Notice to tally what you catch; category chips: far, near, inside. Continue enabled at the bell. |
| **Silence After Sound** | `silence_after_sound` | timer | 4 min | ●○○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |

## Movement (10)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Sun Salutation** | `sun_salutation` | guided | 8 min | ●●●○○ | 3-phase ring: Round 1–2 (180s) → Round 3–4 (180s) → Round 5 (120s); current cue shown, Pause / Next phase, progress bar. |
| **Gentle Stretch** | `gentle_stretch` | guided | 5 min | ●○○○○ | 4-phase ring: Neck (60s) → Shoulders (60s) → Spine (90s) → Hips (90s); current cue shown, Pause / Next phase, progress bar. |
| **Walking Meditation** | `walking_meditation` | guided | 10 min | ●○○○○ | 3-phase ring: Feel the feet (180s) → Slow the pace (240s) → Stop and stand (180s); current cue shown, Pause / Next phase, progress bar. |
| **Tai Chi Flow** | `tai_chi_flow` | guided | 7 min | ●●○○○ | 3-phase ring: Stand and root (60s) → Weight shifts (180s) → Cloud hands (180s); current cue shown, Pause / Next phase, progress bar. |
| **Hip Openers** | `yoga_hips` | guided | 7 min | ●●○○○ | 3-phase ring: Butterfly (120s) → Low lunge (120s) → Pigeon (120s); current cue shown, Pause / Next phase, progress bar. |
| **Dance Release** | `dance_release` | timer | 5 min | ●●○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Shake & Settle** | `shake_and_settle` | guided | 3 min | ●●○○○ | 2-phase ring: Shake (120s) → Settle (60s); current cue shown, Pause / Next phase, progress bar. |
| **Tree Balance** | `balance_tree` | timer | 3 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Neck Rolls** | `neck_rolls` | guided | 2 min | ●○○○○ | 3-phase ring: Left side (40s) → Right side (40s) → Center (40s); current cue shown, Pause / Next phase, progress bar. |
| **Ten Mindful Steps** | `mindful_steps` | guided | 3 min | ●○○○○ | 2-phase ring: Steps 1–5 (90s) → Steps 6–10 (90s); current cue shown, Pause / Next phase, progress bar. |

## Energy (8)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Ujjayi Breath** | `ujjayi` | breath | 5 min | ●●○○○ | Orb expands on inhale and contracts on exhale (coherent pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Kapalabhati** | `kapalabhati` | guided | 3 min | ●●●●○ | 4-phase ring: Round 1 (60s) → Rest (30s) → Round 2 (60s) → Rest (30s); current cue shown, Pause / Next phase, progress bar. Safety: Skip if pregnant or if you have high blood pressure. |
| **Bandha Intro** | `bandha_intro` | guided | 4 min | ●●●○○ | 2-phase ring: Root lock (120s) → Upward lock (120s); current cue shown, Pause / Next phase, progress bar. Safety: Learn this with a teacher before practicing daily. |
| **Kundalini Rise** | `kundalini_rise` | visualization | 10 min | ●●●○○ | Scripted imagery over a starfield backdrop: one line at a time with a per-line timer and progress bar. |
| **Chakra Scan** | `chakra_scan` | guided | 8 min | ●●○○○ | 7-phase ring: Root (60s) → Sacral (60s) → Solar plexus (60s) → Heart (60s) → Throat (60s) → Third eye (60s) → Crown (60s); current cue shown, Pause / Next phase, progress bar. |
| **Nadi Shodhana** | `nadi_shodhana` | guided | 5 min | ●●○○○ | 3-phase ring: Left inhale (60s) → Right inhale (60s) → Both sides (180s); current cue shown, Pause / Next phase, progress bar. |
| **Energy Body** | `energy_body` | body_map | 5 min | ●●○○○ | Tappable body diagram with labelled regions (head → feet); select where you feel it, then Continue. |
| **Vitality Breath** | `vitality_breath` | breath | 4 min | ●●●○○ | Orb expands on inhale and contracts on exhale (box pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |

## Nature (8)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Earth Grounding** | `earth_grounding` | guided | 4 min | ●○○○○ | 3-phase ring: Stand (60s) → Feel the support (120s) → Let go (60s); current cue shown, Pause / Next phase, progress bar. |
| **Sky Gazing** | `sky_gazing` | timer | 5 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Water Flow** | `water_flow` | visualization | 7 min | ●○○○○ | Scripted imagery over a gradient backdrop: one line at a time with a per-line timer and progress bar. |
| **Fire Gaze** | `fire_gaze` | timer | 4 min | ●○○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Forest Bath** | `forest_bath` | observation | 10 min | ●○○○○ | Ring timer with a focus prompt ("sounds"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Moon Rest** | `moon_rest` | timer | 5 min | ●○○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Season Reflection** | `season_reflection` | writing | 5 min | ●○○○○ | 3 numbered prompts, each a textarea; minimum 30 characters before "Seal it". |
| **Nature Gratitude** | `nature_gratitude` | writing | 3 min | ●○○○○ | 1 numbered prompt with a textarea; minimum 15 characters before "Seal it". |

## Focus (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Single Point** | `single_point` | timer | 5 min | ●●○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Candle Gaze** | `candle_gaze` | timer | 4 min | ●●○○○ | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Counting Mala** | `counting_mala` | jap | 5 min | ●○○○○ | Mala ring counts to 54; tap the bead/button per repetition; rounds tally, bell on round close. |
| **Attention Shift** | `attention_shift` | guided | 5 min | ●●○○○ | 3-phase ring: Breath (100s) → Hands (100s) → Whole field (100s); current cue shown, Pause / Next phase, progress bar. |
| **Distraction Log** | `distraction_log` | observation | 4 min | ●●○○○ | Ring timer with a focus prompt ("thoughts"); tap Notice to tally what you catch. Continue enabled at the bell. |
| **Deep Work Prep** | `deep_work_prep` | intention | 3 min | ●○○○○ | One-line intention textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Focus Rating** | `focus_rating` | rating | 1 min | ●○○○○ | Large live number over a 1–10 slider with word labels; Continue. |
| **Flow Trigger** | `flow_trigger` | checklist | 2 min | ●○○○○ | 5 tappable items; needs 4 checked; live "x / n" counter. |
| **Guided Imagery** | `inner_imagery` | visualization | 5 min | ●○○○○ | Scripted imagery over a gradient backdrop: one line at a time with a per-line timer and progress bar. |

## Sleep (8)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Yoga Nidra** | `yoga_nidra` | guided | 15 min | ●○○○○ | 5-phase ring: Settle (120s) → Rotation of consciousness (300s) → Breath awareness (240s) → Opposites (120s) → Return (120s); current cue shown, Pause / Next phase, progress bar. |
| **Body Melt** | `body_melt` | guided | 10 min | ●○○○○ | 4-phase ring: Feet and legs (150s) → Hips and belly (150s) → Chest and arms (150s) → Face and head (150s); current cue shown, Pause / Next phase, progress bar. |
| **Sleep Sankalpa** | `sleep_sankalpa` | intention | 2 min | ●○○○○ | One-line intention textarea (120 char cap) with live counter; button unlocks when text exists. |
| **4-7-8 for Sleep** | `four_seven_eight_sleep` | breath | 5 min | ●○○○○ | Orb expands on inhale and contracts on exhale (4-7-8 pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Night Release** | `night_release` | writing | 4 min | ●○○○○ | 2 numbered prompts, each a textarea; minimum 30 characters before "Seal it". |
| **Dream Seed** | `dream_seed` | visualization | 5 min | ●○○○○ | Scripted imagery over a black backdrop: one line at a time with a per-line timer and progress bar. |
| **Rest Timer** | `rest_timer` | timer | 20 min | ●○○○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Tension Drop** | `tension_drop` | guided | 5 min | ●○○○○ | 3-phase ring: Eyes (100s) → Jaw (100s) → Hands (100s); current cue shown, Pause / Next phase, progress bar. |

## Integration (9)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Session Review** | `session_review` | reflection | 5 min | ●○○○○ | Reflection prompt plus 3 guided question boxes; Continue seals your answers. |
| **One Next Step** | `one_next_step` | intention | 2 min | ●○○○○ | One-line intention textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Insight to Action** | `insight_to_action` | writing | 4 min | ●●○○○ | 3 numbered prompts, each a textarea; minimum 40 characters before "Seal it". |
| **Carry Forward** | `carry_forward` | checklist | 2 min | ●○○○○ | 4 tappable items; needs 3 checked; live "x / n" counter. |
| **Micro Commitment** | `micro_commitment` | intention | 2 min | ●○○○○ | One-line intention textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Integration Journal** | `integration_journal` | writing | 5 min | ●○○○○ | 2 numbered prompts, each a textarea; minimum 40 characters before "Seal it". |
| **Gratitude Close** | `gratitude_close` | writing | 2 min | ●○○○○ | 1 numbered prompt with a textarea; minimum 10 characters before "Seal it". |
| **Progress Check** | `progress_check` | rating | 1 min | ●○○○○ | Large live number over a 1–10 slider with word labels; Continue. |
| **Daily Plan** | `daily_plan` | writing | 4 min | ●○○○○ | 3 numbered prompts, each a textarea; minimum 20 characters before "Seal it". |

## Relational (6)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Empathic Listening** | `empathic_listening` | guided | 5 min | ●●○○○ | 3-phase ring: Set the rule (60s) → Listen (180s) → Reflect back (60s); current cue shown, Pause / Next phase, progress bar. |
| **Connection Call** | `connection_call` | intention | 2 min | ●○○○○ | One-line intention textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Repair Practice** | `repair_practice` | writing | 6 min | ●●●○○ | 4 numbered prompts, each a textarea; minimum 60 characters before "Seal it". |
| **Boundary Check** | `boundary_check` | checklist | 3 min | ●●○○○ | 4 tappable items; needs 3 checked; live "x / n" counter. |
| **Appreciation Text** | `appreciation_text` | writing | 3 min | ●○○○○ | 2 numbered prompts, each a textarea; minimum 20 characters before "Seal it". |
| **Conflict Pause** | `conflict_pause` | breath | 3 min | ●●○○○ | Orb expands on inhale and contracts on exhale (coherent pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |

## Challenge (6)

| Widget | ID | Engine | Length | Intensity | UX |
|---|---|---|---|---|---|
| **Cold Exposure Prep** | `cold_exposure_prep` | breath | 3 min | ●●●○○ | Orb expands on inhale and contracts on exhale (box pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. Safety: Never practice breath holds in water. |
| **Urge Surfing** | `urge_surfing` | guided | 5 min | ●●●○○ | 3-phase ring: Notice (60s) → Locate it (120s) → Watch it peak and fall (120s); current cue shown, Pause / Next phase, progress bar. |
| **Discomfort Tolerance** | `discomfort_tolerance` | timer | 5 min | ●●●○○ | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Fear Ladder** | `fear_ladder` | checklist | 4 min | ●●●○○ | 5 tappable items; needs 4 checked; live "x / n" counter. |
| **100 Breaths** | `hundred_breaths` | breath | 10 min | ●●●○○ | Orb expands on inhale and contracts on exhale (natural pattern); live Inhale/Hold/Exhale count, cycle tally, Pause. Completes at duration. |
| **Twenty-Minute Sit** | `long_sit_20` | timer | 20 min | ●●●●○ | Orb countdown ring with M:SS; Begin / Pause / Reset; chime every 300s; 528 Hz bell at zero, then Continue. |

## How a widget reaches a step

1. Composer emits `params.widgetId` → that widget wins (`source: "explicit"`).
2. Otherwise the step `kind` maps through `KIND_DEFAULT_WIDGET` (`source: "kind"`).
3. `practice` steps fall back to their family cell in `FAMILY_DEFAULT_WIDGET` (`source: "family"`).
4. Copy in `params` (prompts, questions, mantra, phases, scenes, exercise/passage) overrides catalog defaults, and `durationSeconds` always wins over `est_minutes`.
5. On completion the widget returns `{ widgetId, engine, data, summary }`; `completionPayload.ts` normalises it for the contract, and the ledgers only count a step the contract accepts.
