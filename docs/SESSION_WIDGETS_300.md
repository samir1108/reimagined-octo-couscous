# Session Step Widgets - 331 Widgets and Their UX

Expanded from the 138 live catalog entries with 193 proposed widgets, including a new **chat** engine for observation-based dialogue. Live rows resolve through `src/lib/session-shell/widgets/catalog.ts` and `stepWidgets.ts`; New rows follow the same contract and need only a catalog row plus the engine listed. The `chat` engine shipped in this pass: 30 chat rows are now Live.

| | |
|---|---|
| Total widgets | 331 |
| Live today | 168 |
| New in this list | 163 |
| Families | 16 |
| Chat observation widgets | 30 |
| Engines | 17 |

## Chat-based observation (new engine: `chat`)

A step with `engine: "chat"` renders a guided observation dialogue instead of a silent timer. The user reports what they noticed in words; the guide mirrors, names the quality, and asks one question at a time. The transcript is saved with the step.

**UX stages**

1. **Settle** - short focus line ("Watch the next three thoughts"). No input yet.
2. **Report** - user types or speaks one observation per turn; entries appear as quiet transcript rows.
3. **Reflect** - guide mirrors the entry in one sentence and names its quality ("planning, with some fear under it").
4. **Probe** - exactly one deepening question per turn, bounded by `maxTurns`.
5. **Seal** - tally of observations plus one summary sentence; Continue emits the completion payload.

**Config contract**

| Key | Meaning |
|---|---|
| `focus` | What the user observes (thoughts, sensations, sounds, breath, urge, dream). |
| `opener` | First guide line before any input. |
| `probes` | Allowed deepening questions, one per turn. |
| `maxTurns` | Hard cap on user turns (default 6). |
| `tallyLabel` | What gets counted ("thoughts noticed", "sounds named"). |
| `closingLine` | Sentence shown with the tally before Continue. |
| `voice` | Optional spoken mode, reusing the existing ElevenLabs surface. |

**Completion payload**: `{ widgetId, engine: "chat", data: { turns, observations, insight }, summary }` - already accepted by `completionPayload.ts` and the reflection contract.

**Files to ship it**: add `chat` to `WidgetEngine`; add `ChatObservationWidget.tsx` under `src/components/session-shell/widgets/`; switch it in `StepWidget.tsx`; add catalog rows; `stepWidgets.ts` priority stays unchanged.

## Engine UX contracts

- **timer** - Orb countdown or plain clock, Begin/Pause/Reset, optional interval chime, bell at zero.
- **breath** - Expanding/contracting orb, Inhale/Hold/Exhale count, cycle tally, Pause.
- **breath_hold** - Rounds of Inhale, Hold, Exhale, Rest on a ring with a round counter.
- **observation** - Timed noticing over a focus prompt; tap Notice to tally, optional category chips.
- **body_map** - Tappable body diagram; choose a region, then Continue.
- **inquiry** - Held question, contemplation timer, optional write-in.
- **rating** - Live value over a slider with optional word labels.
- **jap** - Mala ring or bead tap counting toward a target, with rounds and a bell.
- **audio** - Player with progress, timecodes, play/pause and mute.
- **visualization** - Scripted imagery, one line at a time with per-line timers.
- **reflection** - Prompt plus guided question boxes; Continue seals responses.
- **intention** - Textarea with char cap and live counter.
- **writing** - Numbered prompts, minimum character gate, Seal it.
- **checklist** - Tappable items with a minimum-selection gate and counter.
- **guided** - Phase ring with cue, Pause / Next phase, progress bar.
- **ambient** - Generated tone with volume and elapsed timer.
- **chat** - Guided observation dialogue: report, reflect, one probe per turn, seal with tally.

## Stillness (22)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Open Awareness** | `open_awareness` | observation | 5 min | ●●○○○ | Live | Ring timer with a focus prompt (open); tap Notice to tally. |
| **Thought Watching** | `thought_watch` | observation | 3 min | ●●○○○ | Live | Ring timer with a focus prompt (thoughts); tap Notice to tally; category chips: planning, memory, worry, judgement, fantasy. |
| **Ten-Minute Sit** | `ten_minute_sit` | timer | 10 min | ●●○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Gap Noticing** | `gap_noticing` | observation | 4 min | ●●●○○ | Live | Ring timer with a focus prompt (open); tap Notice to tally. |
| **Just Sitting** | `just_sitting` | timer | 5 min | ●○○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Inner Silence** | `inner_silence` | timer | 7 min | ●●●○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; chime every 120s; 528 Hz bell at zero, then Continue. |
| **Witness Count** | `witness_count` | observation | 5 min | ●●○○○ | Live | Ring timer with a focus prompt (thoughts); tap Notice to tally. |
| **Do Nothing** | `do_nothing` | timer | 3 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Contemplation** | `contemplation_sit` | timer | 7 min | ●●○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Observation Dialogue** | `notice_dialogue` | chat | 6 min | ●●○○○ | Live | Chat check-in: report each thing you notice; guide reflects it back, asks one deepening question, and tallies what you caught. |
| **Awareness Log** | `open_awareness_chat` | chat | 5 min | ●●○○○ | Live | Type one line per shift in attention; guide names the recurring pattern at the end. |
| **Choiceless Awareness** | `choiceless_awareness` | timer | 8 min | ●●○○○ | New | Unlabelled open sitting with a bare orb and one closing bell; no prompts. |
| **Sound of Silence** | `sound_of_silence` | observation | 6 min | ●●●○○ | New | Listen past external sound; tap Notice when the inner silence is heard. |
| **Gap Hunting** | `thought_gap_hunt` | observation | 5 min | ●●●○○ | New | Tap the moment one thought ends and the next begins; gap tally and elapsed gaps. |
| **Long Just Sitting** | `just_sitting_long` | timer | 15 min | ●●○○○ | New | Fifteen unguided minutes, orb countdown, single bell. |
| **Posture Stillness** | `posture_stillness` | guided | 4 min | ●○○○○ | New | Settle, lengthen the spine, relax the face; three timed phases with cues. |
| **Eyes-Open Sit** | `eyes_open_sit` | timer | 5 min | ●●○○○ | New | Soft gaze on one point, no orb, bell at five minutes. |
| **One-Minute Reset** | `micro_sit_60` | timer | 1 min | ●○○○○ | New | Sixty-second countdown with a single breath cue; no setup. |
| **Body as Anchor** | `body_as_anchor` | observation | 7 min | ●●○○○ | New | Return to one sensation each time the mind leaves; tap Notice per return. |
| **Silence Retreat** | `silence_retreat` | timer | 12 min | ●●●○○ | New | Twelve silent minutes with no guidance and no interval chimes. |
| **Awareness Ledger** | `awareness_ledger` | checklist | 3 min | ●●○○○ | New | Tick the states that visited the sit: restlessness, dullness, calm, spacing out, vividness. |
| **Sit and Ask** | `sit_and_ask` | inquiry | 6 min | ●●●○○ | New | Hold the question of what is aware of this moment, then write one line if it lands. |

## Breath (22)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Coherent Breath** | `coherent_breath` | breath | 5 min | ●○○○○ | Live | Orb expands on inhale and contracts on exhale (coherent); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Box Breath** | `box_breath` | breath | 4 min | ●●○○○ | Live | Orb expands on inhale and contracts on exhale (box); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **4-7-8 Breath** | `breath_478` | breath | 4 min | ●●○○○ | Live | Orb expands on inhale and contracts on exhale (4-7-8); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Physiological Sigh** | `sigh_release` | breath_hold | 2 min | ●○○○○ | Live | 5 rounds on a ring: Inhale 3s, Hold 1s, Exhale 8s, Rest 2s; round counter. |
| **Breath Counting** | `breath_counting` | guided | 5 min | ●●○○○ | Live | 2-phase ring: Count 1–10 (150s) then Let the count drop (150s); current cue, Pause / Next phase, progress bar. |
| **Extended Exhale** | `extended_exhale` | breath | 4 min | ●○○○○ | Live | Orb expands on inhale and contracts on exhale (natural); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Breath Pause** | `breath_pause` | breath_hold | 3 min | ●●●○○ | Live | 6 rounds on a ring: Inhale 4s, Hold 0s, Exhale 4s, Rest 4s; round counter. |
| **Bellows Breath** | `bellows_breath` | breath_hold | 3 min | ●●●●○ | Live | 3 rounds on a ring: Inhale 1s, Hold 0s, Exhale 1s, Rest 20s; round counter. Safety: Skip if pregnant, or if you feel dizzy or lightheaded. |
| **Ocean Breath** | `ocean_breath` | guided | 5 min | ●●○○○ | Live | 2-phase ring: Find the sound (120s) then Ride the wave (180s); current cue, Pause / Next phase, progress bar. |
| **Breath Dialogue** | `breath_watch_chat` | chat | 4 min | ●○○○○ | Live | Describe the breath each minute; guide mirrors the quality and suggests one adjustment. |
| **Equal Breath** | `equal_breath` | breath | 4 min | ●●○○○ | New | Four in, four out, no holds; phase counter and cycle tally. |
| **2:1 Breath** | `two_to_one_breath` | breath | 5 min | ●●○○○ | New | Inhale four, exhale eight; orb paced, cycle tally. |
| **Breath Sip** | `breath_sip` | guided | 3 min | ●○○○○ | New | Small sips of air through the nose, then a long release; three phases. |
| **Breath Scan** | `breath_scan` | observation | 5 min | ●○○○○ | New | Follow the breath from nostril to belly; tap Notice when attention wanders. |
| **CO2 Tolerance** | `co2_tolerance` | breath_hold | 6 min | ●●●●○ | New | Rounds with short holds after exhale and equal rest; round ring and counter. |
| **Exhale Emphasis** | `exhale_emphasis` | breath | 3 min | ●○○○○ | New | Natural inhale, twice-as-long exhale; paced orb and cycle tally. |
| **Breath Prayer** | `breath_prayer` | guided | 5 min | ●○○○○ | New | One phrase on the inhale, its release on the exhale; cue per phase. |
| **Breath Mala** | `breath_mala` | jap | 5 min | ●●○○○ | New | One bead per breath, 27 breaths; mala ring and round tally. |
| **Sigh Chain** | `sigh_chain` | guided | 2 min | ●○○○○ | New | Five physiological sighs with a rest between each. |
| **Walking Breath** | `walking_breath` | guided | 4 min | ●●○○○ | New | Match breath to steps, then lengthen the exhale; three paced phases. |
| **Long Box** | `box_breath_long` | breath | 8 min | ●●●○○ | New | Eight minutes of 4-4-4-4; phase text and cycle tally. |
| **Breath and Body** | `breath_and_body` | guided | 5 min | ●●○○○ | New | Alternate attention between breath and one body region; four phases. |

## Body (22)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Full Body Scan** | `body_scan_full` | body_map | 8 min | ●●○○○ | Live | Tappable body diagram with labelled regions (head to feet); select a region, then Continue. |
| **Tension Release** | `tension_release` | guided | 5 min | ●○○○○ | Live | 3-phase ring: Hands and jaw (100s) then Shoulders and belly (100s) then Legs and feet (100s); current cue, Pause / Next phase, progress bar. |
| **Progressive Relaxation** | `progressive_relaxation` | guided | 10 min | ●○○○○ | Live | 4-phase ring: Arms (150s) then Face (150s) then Torso (150s) then Legs (150s); current cue, Pause / Next phase, progress bar. |
| **Hands on Heart** | `hands_on_heart` | guided | 2 min | ●○○○○ | Live | 2-phase ring: Place the hands (60s) then Feel the warmth (60s); current cue, Pause / Next phase, progress bar. |
| **5-4-3-2-1 Grounding** | `grounding_54321` | checklist | 3 min | ●○○○○ | Live | 5 tappable items; needs 5 checked; live x / n counter. |
| **Posture Scan** | `posture_scan` | body_map | 3 min | ●○○○○ | Live | Tappable body diagram with labelled regions (head to feet); select a region, then Continue. |
| **Jaw & Shoulders** | `jaw_shoulders` | guided | 2 min | ●○○○○ | Live | 2-phase ring: Unclench the jaw (60s) then Drop the shoulders (60s); current cue, Pause / Next phase, progress bar. |
| **Feet to Earth** | `feet_to_earth` | timer | 3 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Body Gratitude** | `body_gratitude` | body_map | 4 min | ●○○○○ | Live | Tappable body diagram with labelled regions (head to feet); select a region, then Continue. |
| **Sensation Check-in** | `sensation_checkin` | chat | 5 min | ●●○○○ | Live | Name where you feel something; guide asks its size, temperature, and movement, then reflects it back. |
| **Three-Minute Scan** | `body_scan_quick` | body_map | 3 min | ●○○○○ | New | Fast crown-to-feet sweep; tap the first region that answers. |
| **Standing Scan** | `body_scan_standing` | guided | 5 min | ●●○○○ | New | Scan while standing: feet, legs, spine, shoulders, face. |
| **Lying-Down Scan** | `body_scan_lying` | guided | 8 min | ●○○○○ | New | Supine scan with longer holds at hips and jaw; four phases. |
| **Somatic Shake** | `somatic_shake` | guided | 3 min | ●●●○○ | New | Shake limbs for one minute, then still; guided phases with cues. |
| **Hands Release** | `progressive_hands` | guided | 4 min | ●○○○○ | New | Tense and release hands, forearms, shoulders; three timed rounds. |
| **Pelvic Floor** | `pelvic_floor` | guided | 5 min | ●●○○○ | New | Locate, lift, hold, release; four phases with breath cues. |
| **Spinal Wave** | `spinal_wave` | guided | 5 min | ●●○○○ | New | Move the spine segment by segment from sacrum to neck. |
| **Face Release** | `face_release` | guided | 3 min | ●○○○○ | New | Unclench jaw, tongue, eyes, forehead; four short phases. |
| **Waking the Feet** | `feet_wake` | guided | 3 min | ●○○○○ | New | Press, roll, spread the toes; three phases. |
| **Body Boundary** | `body_boundary` | body_map | 4 min | ●●○○○ | New | Trace the edge where body meets air; select where the edge feels clearest. |
| **Softening Pain** | `pain_softening` | guided | 6 min | ●●○○○ | New | Breathe beside the pain without pushing; paced phases. Safety: not a substitute for medical care. |
| **Body Thanks** | `body_gratitude_chat` | chat | 4 min | ●○○○○ | Live | Name one region that carried you today; guide reflects what it did for you. |

## Heart (22)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Three Good Things** | `gratitude_three` | writing | 4 min | ●○○○○ | Live | 3 numbered prompt, each a textarea; minimum 30 characters before Seal it. |
| **Gratitude Letter** | `gratitude_letter` | writing | 8 min | ●●○○○ | Live | 3 numbered prompt, each a textarea; minimum 80 characters before Seal it. |
| **Loving Kindness: Self** | `metta_self` | guided | 7 min | ●○○○○ | Live | 3-phase ring: Settle (60s) then Offer phrases (240s) then Rest (120s); current cue, Pause / Next phase, progress bar. |
| **Loving Kindness: Circle** | `metta_circle` | guided | 10 min | ●●○○○ | Live | 5-phase ring: Yourself (120s) then Someone you love (120s) then A stranger (120s) then Someone difficult (120s) then All beings (120s); current cue, Pause / Next phase, progress bar. |
| **Forgiveness: Self** | `forgiveness_self` | writing | 8 min | ●●●○○ | Live | 3 numbered prompt, each a textarea; minimum 60 characters before Seal it. Safety: This can surface strong feeling. Stop and ground if it becomes too much. |
| **Forgiveness: Other** | `forgiveness_other` | writing | 8 min | ●●●○○ | Live | 3 numbered prompt, each a textarea; minimum 60 characters before Seal it. Safety: Forgiveness is not reconciliation. You can release without returning. |
| **Compassion Touch** | `compassion_touch` | guided | 3 min | ●○○○○ | Live | 3-phase ring: Place the hands (60s) then Warm the chest (60s) then Soften the belly (60s); current cue, Pause / Next phase, progress bar. |
| **Appreciation Walk** | `appreciation_walk` | timer | 10 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Heart Breathing** | `heart_breath` | breath | 5 min | ●○○○○ | Live | Orb expands on inhale and contracts on exhale (coherent); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Gratitude Dialogue** | `gratitude_dialogue` | chat | 5 min | ●○○○○ | Live | Name one good thing; guide asks who or what made it possible, then reflects it. |
| **Compassion Break** | `self_compassion_break` | guided | 3 min | ●○○○○ | New | Three phrases with hand on heart; timed phases. |
| **Loving Eyes** | `loving_eyes` | guided | 4 min | ●○○○○ | New | Soften the gaze and offer kindness through the eyes; two phases. |
| **Metta for the Difficult** | `metta_difficult` | guided | 8 min | ●●●○○ | New | Phrases for someone hard to love, with a rest after each round. |
| **Forgiveness Dialogue** | `forgiveness_chat` | chat | 7 min | ●●●●○ | Live | Name what you are ready to release; guide reflects without pushing reconciliation. Safety: stop if flooded. |
| **Three Appreciations** | `appreciation_three` | writing | 3 min | ●○○○○ | New | Three short boxes for what you appreciate right now. |
| **Kindness Note** | `kindness_note` | intention | 3 min | ●○○○○ | New | Write one kind sentence to send someone today. |
| **Receiving Praise** | `receive_praise` | reflection | 4 min | ●●○○○ | New | Recall a compliment and answer why it was hard or easy to take. |
| **Heart Opening** | `heart_opening` | guided | 5 min | ●●○○○ | New | Breathe into the chest, widen the collarbones, soften; three phases. |
| **Tending Grief** | `grief_tending` | writing | 8 min | ●●●○○ | New | Three prompts for what was lost and what remains. Safety: ground afterwards. |
| **Savoring Joy** | `joy_savoring` | guided | 3 min | ●○○○○ | New | Recall one good moment and stay with the body sensation; two phases. |
| **Connection Ritual** | `connection_ritual` | intention | 3 min | ●●○○○ | New | Name one person and one concrete act of contact for today. |
| **Compassion Fatigue** | `compassion_fatigue` | guided | 6 min | ●●○○○ | New | Acknowledge depletion, then offer yourself the care you give others. |

## Mind (24)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Who Am I?** | `who_am_i` | inquiry | 7 min | ●●●○○ | Live | Question held on screen ("Who am I, really — beneath the name and the story?"); contemplation timer, then optional write-in. |
| **Neti Neti** | `neti_neti` | inquiry | 6 min | ●●●○○ | Live | Question held on screen ("If I am not the body, not the thoughts, not the feelings ..."); contemplation timer, then optional write-in. |
| **One-Line Truth** | `one_line_truth` | writing | 3 min | ●●○○○ | Live | 1 numbered prompt with a textarea; minimum 15 characters before Seal it. |
| **Thought Labeling** | `thought_labeling` | observation | 4 min | ●●○○○ | Live | Ring timer with a focus prompt (thoughts); tap Notice to tally; category chips: planning, memory, judgement, worry. |
| **Belief Probe** | `belief_probe` | inquiry | 8 min | ●●●○○ | Live | Question held on screen ("What is the belief underneath this feeling — and is it ac..."); contemplation timer, then optional write-in. |
| **Worry Window** | `worry_window` | writing | 5 min | ●●○○○ | Live | 3 numbered prompt, each a textarea; minimum 40 characters before Seal it. |
| **Clarity Question** | `clarity_question` | inquiry | 4 min | ●●○○○ | Live | Question held on screen ("If I stopped performing, what would I do next?"); contemplation timer, then optional write-in. |
| **Mental Noting** | `mental_noting` | observation | 5 min | ●●○○○ | Live | Ring timer with a focus prompt (open); tap Notice to tally; category chips: seeing, hearing, thinking, feeling. |
| **Assumption Check** | `assumption_check` | checklist | 4 min | ●●○○○ | Live | 5 tappable items; needs 4 checked; live x / n counter. |
| **Open Question** | `open_question` | writing | 4 min | ●○○○○ | Live | 2 numbered prompt, each a textarea; minimum 30 characters before Seal it. |
| **Free Page** | `free_page` | writing | 5 min | ●○○○○ | Live | 1 numbered prompt with a textarea; minimum 0 characters before Seal it. |
| **Thought Dialogue** | `thought_dialogue` | chat | 6 min | ●●○○○ | Live | Report the loudest thought; guide asks what it protects and what it predicts. |
| **Belief Dialogue** | `belief_dialogue` | chat | 8 min | ●●●○○ | Live | State a belief; guide probes evidence, cost, and what would change if it were false. |
| **Labeling Drill** | `labeling_drill` | observation | 3 min | ●●○○○ | New | Label each mental event: plan, remember, judge, worry, fantasy; chip tally. |
| **Defusion** | `cognitive_defusion` | writing | 5 min | ●●○○○ | New | Write the thought as I am having the thought that, three times. |
| **Worry Later** | `worry_postpone` | intention | 3 min | ●●○○○ | New | Name the worry and set a specific 15-minute window for it. |
| **Mind as Sky** | `mind_as_sky` | visualization | 6 min | ●●○○○ | New | Weather passes through a wide sky; scripted scenes with timers. |
| **Attention Shapes** | `attention_shapecast` | guided | 6 min | ●●●○○ | New | Zoom attention wide, narrow, and back; three timed phases. |
| **Mental Filing** | `mental_filing` | checklist | 4 min | ●●○○○ | New | Sort each open loop into now, next, later, or drop. |
| **Open Question Dialogue** | `open_question_chat` | chat | 5 min | ●●○○○ | Live | Ask one real question; guide follows the answer with two probes. |
| **Socratic Probe** | `socratic_probe` | chat | 8 min | ●●●○○ | Live | Guide asks what you mean, how you know, and what follows; up to five turns. |
| **Assumption Audit** | `assumption_audit` | writing | 6 min | ●●●○○ | New | Separate fact, assumption, and interpretation in three boxes. |
| **Story Rewrite** | `story_rewrite` | writing | 7 min | ●●●○○ | New | Write the story you tell, then a truer version in three prompts. |
| **Decision Clarity** | `decision_clarity` | checklist | 5 min | ●●○○○ | New | Check what is known, assumed, reversible, and yours to decide. |

## Shadow (20)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Trigger Trace** | `trigger_trace` | writing | 7 min | ●●●○○ | Live | 4 numbered prompt, each a textarea; minimum 60 characters before Seal it. Safety: Go slowly. You can stop at any point. |
| **Inner Critic** | `inner_critic` | inquiry | 6 min | ●●●○○ | Live | Question held on screen ("Whose voice is this — and what were they afraid of?"); contemplation timer, then optional write-in. |
| **Projection Check** | `projection_check` | checklist | 4 min | ●●●○○ | Live | 4 tappable items; needs 3 checked; live x / n counter. |
| **Fear Inventory** | `fear_inventory` | writing | 6 min | ●●●○○ | Live | 3 numbered prompt, each a textarea; minimum 50 characters before Seal it. |
| **Younger Self** | `younger_self` | guided | 8 min | ●●●○○ | Live | 4-phase ring: Arrive (120s) then Meet them (180s) then Say what was missing (120s) then Return (60s); current cue, Pause / Next phase, progress bar. Safety: This can be tender. Have water and a quiet room. |
| **Shadow Dialogue** | `shadow_dialogue` | writing | 7 min | ●●●○○ | Live | 3 numbered prompt, each a textarea; minimum 60 characters before Seal it. |
| **Shame Metabolize** | `shame_metabolize` | guided | 5 min | ●●●○○ | Live | 3-phase ring: Name it (60s) then Locate it (120s) then Breathe around it (120s); current cue, Pause / Next phase, progress bar. |
| **Anger Channel** | `anger_channel` | guided | 4 min | ●●●○○ | Live | 3-phase ring: Feel the heat (60s) then Press and release (120s) then Settle (60s); current cue, Pause / Next phase, progress bar. |
| **Shadow Dialogue** | `shadow_dialogue_chat` | chat | 10 min | ●●●●○ | Live | Speak as the part you avoid; guide asks what it wants and what it fears. Safety: close with grounding. |
| **Projection Probe** | `projection_dialogue` | guided | 7 min | ●●●○○ | New | Recall someone who irritates you; name the trait, then find its seed in yourself. |
| **Inner Critic Dialogue** | `inner_critic_chat` | chat | 6 min | ●●●○○ | Live | Let the critic speak; guide asks what it is protecting and what it needs. |
| **Softening Shame** | `shame_soften` | guided | 8 min | ●●●●○ | New | Locate shame, breathe beside it, offer one kind sentence. Safety: stop if flooded. |
| **Envy Map** | `envy_map` | writing | 6 min | ●●●○○ | New | Name the envy, what it points to, and one step toward it. |
| **Unsent Anger Letter** | `anger_letter` | writing | 7 min | ●●●○○ | New | Write the letter you will not send, then one line of need. Safety: ground after. |
| **Parts Dialogue** | `parts_dialogue` | guided | 9 min | ●●●○○ | New | Give voice to two conflicting parts and let each answer the other. |
| **Trigger Ledger** | `trigger_ledger` | checklist | 4 min | ●●●○○ | New | Tick the trigger, the body signal, the story, and the old strategy. |
| **Disowned Qualities** | `disowned_qualities` | reflection | 6 min | ●●●○○ | New | Name qualities you judge in others and where they live in you. |
| **Dream Integration** | `nightmare_integration` | visualization | 8 min | ●●●○○ | New | Re-enter the dream image with a safe exit; scripted scenes. |
| **Unsent Apology** | `apology_unsent` | writing | 6 min | ●●●○○ | New | Write what you would say without asking for anything back. |
| **Boundary Shadow** | `boundary_shadow` | checklist | 5 min | ●●●○○ | New | Check where you over-give, over-please, or disappear. |

## Devotion (23)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Japa 108** | `japa_108` | jap | 10 min | ●●○○○ | Live | Mala ring counts to 108; tap the bead per repetition; rounds tally, bell on round close. |
| **Japa 54** | `japa_54` | jap | 5 min | ●○○○○ | Live | Mala ring counts to 54; tap the bead per repetition; rounds tally, bell on round close. |
| **Affirmation Loop** | `affirmation_loop` | jap | 3 min | ●○○○○ | Live | Mala ring counts to 21; tap the bead per repetition (plain counter); rounds tally, bell on round close. |
| **Sankalpa** | `sankalpa` | intention | 3 min | ●○○○○ | Live | Textarea (160 char cap) with live counter; button unlocks when text exists. |
| **Prayer of Surrender** | `prayer_surrender` | writing | 4 min | ●●○○○ | Live | 3 numbered prompt, each a textarea; minimum 40 characters before Seal it. |
| **Lectio Divina** | `lectio_divina` | writing | 8 min | ●●○○○ | Live | 3 numbered prompt, each a textarea; minimum 40 characters before Seal it. |
| **Nama Kirtan** | `nama_kirtan` | jap | 7 min | ●●○○○ | Live | Mala ring counts to 108; tap the bead per repetition; rounds tally, bell on round close. |
| **Deity Visualization** | `deity_visualization` | visualization | 8 min | ●●●○○ | Live | Scripted imagery over a guru-bg backdrop: one line at a time with a per-line timer and progress bar. |
| **Offering to Fire** | `offering_fire` | guided | 5 min | ●●○○○ | Live | 3-phase ring: Light the fire (60s) then Offer (180s) then Watch it turn to ash (60s); current cue, Pause / Next phase, progress bar. |
| **Gratitude Prayer** | `gratitude_prayer` | writing | 3 min | ●○○○○ | Live | 2 numbered prompt, each a textarea; minimum 20 characters before Seal it. |
| **Sacred Reading** | `scripture_lectio` | reflection | 5 min | ●○○○○ | Live | Reflection prompt plus 2 guided question boxes; Continue seals answers. |
| **Devotional Check-in** | `devotional_checkin` | chat | 4 min | ●○○○○ | Live | Name what you are offering today; guide reflects it into one sentence. |
| **Long Japa** | `japa_long` | jap | 20 min | ●●●○○ | New | Twenty minutes of repetition with mala ring and round bells. |
| **Mala Offering** | `mala_offer` | jap | 10 min | ●●○○○ | New | One round offered for someone; bead counter with dedication line. |
| **Deity Gaze** | `deity_gaze` | visualization | 8 min | ●●○○○ | New | Steady gaze on a chosen form, then close and hold the afterimage. |
| **Heart Arati** | `arati_heart` | guided | 4 min | ●●○○○ | New | Offer light, water, and flower in imagination; three phases. |
| **Prayer Before Sleep** | `prayer_before_sleep` | writing | 4 min | ●○○○○ | New | Write one line of thanks and one line of surrender. |
| **Surrender Ritual** | `surrender_ritual` | intention | 3 min | ●●○○○ | New | Name what you cannot control and set it down in one sentence. |
| **Gratitude Puja** | `gratitude_puja` | guided | 6 min | ●●○○○ | New | Name five gifts and bow to each; five timed phases. |
| **Sacred Reading** | `sacred_reading` | reflection | 8 min | ●●○○○ | New | Read a passage slowly and answer three lectio questions. |
| **Nama Repetition** | `nama_repeat` | jap | 12 min | ●●○○○ | New | Repeat one name for twelve minutes; bead ring and rounds. |
| **Altar Setup** | `altar_setup` | checklist | 3 min | ●○○○○ | New | Clear space, light, offering, seat, intention; five ticks. |
| **Sankalpa Seal** | `sankalpa_seal` | intention | 3 min | ●●○○○ | New | Write the vow in one present-tense sentence and seal it. |

## Sound (19)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Ten-Minute Sound Bath** | `sound_bath_10` | ambient | 10 min | ●○○○○ | Live | Generated bowl tone with volume slider and elapsed timer; Stop or Continue. |
| **Nada Yoga** | `nada_yoga` | observation | 5 min | ●●○○○ | Live | Ring timer with a focus prompt (sounds); tap Notice to tally. |
| **Binaural Focus** | `binaural_focus` | ambient | 15 min | ●○○○○ | Live | Generated binaural tone with volume slider and elapsed timer; Stop or Continue. |
| **Singing Bowl** | `singing_bowl` | ambient | 5 min | ●○○○○ | Live | Generated bowl tone with volume slider and elapsed timer; Stop or Continue. |
| **Om Chant** | `om_chant` | jap | 5 min | ●●○○○ | Live | Mala ring counts to 27; tap the bead per repetition (plain counter); rounds tally, bell on round close. |
| **Humming Breath** | `hum_breath` | breath | 4 min | ●○○○○ | Live | Orb expands on inhale and contracts on exhale (natural); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Sound Map** | `sound_map` | observation | 4 min | ●○○○○ | Live | Ring timer with a focus prompt (sounds); tap Notice to tally; category chips: far, near, inside. |
| **Silence After Sound** | `silence_after_sound` | timer | 4 min | ●○○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Sound Dialogue** | `sound_dialogue` | chat | 4 min | ●●○○○ | Live | Name one sound and where it lands in the body; guide reflects the shift. |
| **360 Listening** | `listen_360` | observation | 5 min | ●●○○○ | New | Sweep attention around the room; tap Notice per new sound. |
| **Nada Scan** | `nada_scan` | observation | 7 min | ●●●○○ | New | Follow inner sound from ears to crown; tap when the pitch changes. |
| **Bowl Bath** | `bowl_bath` | ambient | 12 min | ●○○○○ | New | Twelve minutes of generated bowl tones with volume control. |
| **Drone Immersion** | `drone_immersion` | ambient | 15 min | ●●○○○ | New | Fifteen minutes of layered drone; fade in and out. |
| **Theta Binaural** | `binaural_theta` | ambient | 20 min | ●●○○○ | New | Twenty minutes of binaural theta; headphones recommended. |
| **Rain Rest** | `rain_rest` | ambient | 10 min | ●○○○○ | New | Ten minutes of filtered rain noise; volume and timer. |
| **Sound into Silence** | `sound_and_silence` | timer | 6 min | ●●○○○ | New | Listen until the room goes quiet, then rest in the quiet. |
| **Chant Along** | `chant_along` | audio | 8 min | ●●○○○ | New | Guided chant with call-and-response pacing and a bell. |
| **Inner Sound** | `internal_sound` | observation | 6 min | ●●●○○ | New | Find the finest inner sound and hold it; tap when it vanishes. |
| **Sound Map Dialogue** | `sound_map_chat` | chat | 5 min | ●●○○○ | Live | Describe the soundscape in three lines; guide names what you avoided hearing. |

## Movement (22)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Sun Salutation** | `sun_salutation` | guided | 8 min | ●●●○○ | Live | 3-phase ring: Round 1–2 (180s) then Round 3–4 (180s) then Round 5 (120s); current cue, Pause / Next phase, progress bar. |
| **Gentle Stretch** | `gentle_stretch` | guided | 5 min | ●○○○○ | Live | 4-phase ring: Neck (60s) then Shoulders (60s) then Spine (90s) then Hips (90s); current cue, Pause / Next phase, progress bar. |
| **Walking Meditation** | `walking_meditation` | guided | 10 min | ●○○○○ | Live | 3-phase ring: Feel the feet (180s) then Slow the pace (240s) then Stop and stand (180s); current cue, Pause / Next phase, progress bar. |
| **Tai Chi Flow** | `tai_chi_flow` | guided | 7 min | ●●○○○ | Live | 3-phase ring: Stand and root (60s) then Weight shifts (180s) then Cloud hands (180s); current cue, Pause / Next phase, progress bar. |
| **Hip Openers** | `yoga_hips` | guided | 7 min | ●●○○○ | Live | 3-phase ring: Butterfly (120s) then Low lunge (120s) then Pigeon (120s); current cue, Pause / Next phase, progress bar. |
| **Dance Release** | `dance_release` | timer | 5 min | ●●○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Shake & Settle** | `shake_and_settle` | guided | 3 min | ●●○○○ | Live | 2-phase ring: Shake (120s) then Settle (60s); current cue, Pause / Next phase, progress bar. |
| **Tree Balance** | `balance_tree` | timer | 3 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Neck Rolls** | `neck_rolls` | guided | 2 min | ●○○○○ | Live | 3-phase ring: Left side (40s) then Right side (40s) then Center (40s); current cue, Pause / Next phase, progress bar. |
| **Ten Mindful Steps** | `mindful_steps` | guided | 3 min | ●○○○○ | Live | 2-phase ring: Steps 1–5 (90s) then Steps 6–10 (90s); current cue, Pause / Next phase, progress bar. |
| **Salutation Rounds** | `sun_salutation_rounds` | guided | 10 min | ●●●○○ | New | Five rounds paced by breath; phase ring per movement. |
| **Hip Hold** | `yoga_hips_hold` | guided | 8 min | ●●○○○ | New | Three long hip holds with breath cues and a counter. |
| **Shoulder Release** | `yoga_shoulders` | guided | 6 min | ●●○○○ | New | Four shoulder openers, held and timed. |
| **Cadence Walk** | `walking_breath_movement` | guided | 8 min | ●●○○○ | New | Match steps to breath, then lengthen the exhale; three phases. |
| **Step Count** | `walking_count` | observation | 6 min | ●○○○○ | New | Count steps to ten and restart; tap Notice when the count is lost. |
| **Short Tai Chi** | `tai_chi_short` | guided | 6 min | ●●○○○ | New | Four slow forms with weight-shift cues. |
| **Balance Flow** | `balance_flow` | guided | 5 min | ●●○○○ | New | Tree, warrior, and single-leg holds; two sides per phase. |
| **Desk Stretch** | `stretch_desk` | guided | 4 min | ●○○○○ | New | Neck, chest, wrists, hips; four short phases. |
| **Embodied Anger** | `embodied_anger` | guided | 6 min | ●●●○○ | New | Push, stomp, and exhale the charge, then still. |
| **Free Dance** | `dance_free` | guided | 8 min | ●●○○○ | New | Three tempo phases: wake, express, settle. |
| **Eight Pieces** | `qigong_8` | guided | 12 min | ●●○○○ | New | Eight qigong movements paced by breath. |
| **Movement Check-in** | `movement_checkin` | chat | 4 min | ●●○○○ | Live | Name how the body wants to move; guide turns it into a two-minute practice. |

## Energy (20)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Ujjayi Breath** | `ujjayi` | breath | 5 min | ●●○○○ | Live | Orb expands on inhale and contracts on exhale (coherent); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Kapalabhati** | `kapalabhati` | guided | 3 min | ●●●●○ | Live | 4-phase ring: Round 1 (60s) then Rest (30s) then Round 2 (60s) then Rest (30s); current cue, Pause / Next phase, progress bar. Safety: Skip if pregnant or if you have high blood pressure. |
| **Bandha Intro** | `bandha_intro` | guided | 4 min | ●●●○○ | Live | 2-phase ring: Root lock (120s) then Upward lock (120s); current cue, Pause / Next phase, progress bar. Safety: Learn this with a teacher before practicing daily. |
| **Kundalini Rise** | `kundalini_rise` | visualization | 10 min | ●●●○○ | Live | Scripted imagery over a starfield backdrop: one line at a time with a per-line timer and progress bar. |
| **Chakra Scan** | `chakra_scan` | guided | 8 min | ●●○○○ | Live | 7-phase ring: Root (60s) then Sacral (60s) then Solar plexus (60s) then Heart (60s) then Throat (60s) then Third eye (60s) then Crown (60s); current cue, Pause / Next phase, progress bar. |
| **Nadi Shodhana** | `nadi_shodhana` | guided | 5 min | ●●○○○ | Live | 3-phase ring: Left inhale (60s) then Right inhale (60s) then Both sides (180s); current cue, Pause / Next phase, progress bar. |
| **Energy Body** | `energy_body` | body_map | 5 min | ●●○○○ | Live | Tappable body diagram with labelled regions (head to feet); select a region, then Continue. |
| **Vitality Breath** | `vitality_breath` | breath | 4 min | ●●●○○ | Live | Orb expands on inhale and contracts on exhale (box); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Energy Check-in** | `energy_checkin` | chat | 4 min | ●●○○○ | Live | Describe energy level and location; guide reflects where it is stuck. |
| **Quick Chakra Scan** | `chakra_scan_quick` | guided | 5 min | ●●○○○ | New | Crown to root in five timed passes with color cues. |
| **Circulation** | `kundalini_circulation` | guided | 8 min | ●●●○○ | New | Draw energy up the spine and down the front in paced cycles. |
| **Ida-Pingala** | `ida_pingala` | guided | 6 min | ●●○○○ | New | Alternate nostril breathing with hand cues and cycle count. |
| **Short Bellows** | `kapalabhati_short` | breath_hold | 3 min | ●●●●○ | New | Three short rounds of active exhales with rest. Safety: skip if dizzy or pregnant. |
| **Bandha Hold** | `bandha_hold` | breath_hold | 5 min | ●●●●○ | New | Root and abdominal locks held briefly across rounds. |
| **Hand Scan** | `energy_hand_scan` | body_map | 5 min | ●●○○○ | New | Trace energy between palms and body; select where it pools. |
| **Root Lock** | `root_lock` | guided | 4 min | ●●●○○ | New | Engage the root, lift the pelvic floor, hold, release. |
| **Third-Eye Gaze** | `third_eye_gaze` | timer | 4 min | ●●○○○ | New | Soft gaze upward with eyes closed; minimal timer. |
| **Energy Ledger** | `energy_ledger` | checklist | 3 min | ●●○○○ | New | Tick what moved: heat, tingling, pressure, lightness, none. |
| **Morning Ignite** | `morning_ignite` | guided | 4 min | ●●○○○ | New | Breath of fire, stretch, and one intention; three phases. |
| **Evening Wind-Down** | `evening_wind_down` | guided | 6 min | ●○○○○ | New | Slow exhales, spinal roll, and body stilling. |

## Nature (19)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Earth Grounding** | `earth_grounding` | guided | 4 min | ●○○○○ | Live | 3-phase ring: Stand (60s) then Feel the support (120s) then Let go (60s); current cue, Pause / Next phase, progress bar. |
| **Sky Gazing** | `sky_gazing` | timer | 5 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Water Flow** | `water_flow` | visualization | 7 min | ●○○○○ | Live | Scripted imagery over a gradient backdrop: one line at a time with a per-line timer and progress bar. |
| **Fire Gaze** | `fire_gaze` | timer | 4 min | ●○○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; silent finish. |
| **Forest Bath** | `forest_bath` | observation | 10 min | ●○○○○ | Live | Ring timer with a focus prompt (sounds); tap Notice to tally. |
| **Moon Rest** | `moon_rest` | timer | 5 min | ●○○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Season Reflection** | `season_reflection` | writing | 5 min | ●○○○○ | Live | 3 numbered prompt, each a textarea; minimum 30 characters before Seal it. |
| **Nature Gratitude** | `nature_gratitude` | writing | 3 min | ●○○○○ | Live | 1 numbered prompt with a textarea; minimum 15 characters before Seal it. |
| **Nature Dialogue** | `nature_dialogue` | chat | 5 min | ●○○○○ | Live | Name what the landscape is doing; guide asks what it mirrors in you. |
| **Long Forest Bath** | `forest_bath_long` | observation | 20 min | ●●○○○ | New | Twenty slow minutes of sensory noticing outdoors. |
| **Sky Watching** | `sky_watching` | timer | 10 min | ●○○○○ | New | Ten minutes watching cloud movement; no prompts. |
| **Tree Grounding** | `tree_grounding` | guided | 6 min | ●○○○○ | New | Root through the feet, lengthen the spine, sway like a trunk. |
| **Water Meditation** | `water_meditation` | guided | 8 min | ●○○○○ | New | Follow the sound and movement of water; three phases. |
| **Fire Gazing** | `fire_gazing_nature` | timer | 5 min | ●●○○○ | New | Gaze at a flame until the gaze softens; single bell. |
| **Barefoot Walk** | `barefoot_walk` | guided | 10 min | ●●○○○ | New | Slow steps on uneven ground; sensation cues. |
| **Nature Sound Map** | `nature_sound_map` | observation | 8 min | ●●○○○ | New | Map near, middle, and far sounds; tap per layer. |
| **Season Attunement** | `season_attunement` | reflection | 5 min | ●○○○○ | New | Name what this season asks of you in three answers. |
| **Moon Tracking** | `moon_tracking` | writing | 4 min | ●○○○○ | New | Note the moon phase and what it reflects in your energy. |
| **Garden Offering** | `garden_offering` | intention | 3 min | ●○○○○ | New | Offer one act to a living thing today. |

## Focus (21)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Single Point** | `single_point` | timer | 5 min | ●●○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Candle Gaze** | `candle_gaze` | timer | 4 min | ●●○○○ | Live | Large M:SS clock, no orb; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Counting Mala** | `counting_mala` | jap | 5 min | ●○○○○ | Live | Mala ring counts to 54; tap the bead per repetition; rounds tally, bell on round close. |
| **Attention Shift** | `attention_shift` | guided | 5 min | ●●○○○ | Live | 3-phase ring: Breath (100s) then Hands (100s) then Whole field (100s); current cue, Pause / Next phase, progress bar. |
| **Distraction Log** | `distraction_log` | observation | 4 min | ●●○○○ | Live | Ring timer with a focus prompt (thoughts); tap Notice to tally. |
| **Deep Work Prep** | `deep_work_prep` | intention | 3 min | ●○○○○ | Live | Textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Focus Rating** | `focus_rating` | rating | 1 min | ●○○○○ | Live | Large live number over a 1-10 slider with word labels; Continue. |
| **Flow Trigger** | `flow_trigger` | checklist | 2 min | ●○○○○ | Live | 5 tappable items; needs 4 checked; live x / n counter. |
| **Guided Imagery** | `inner_imagery` | visualization | 5 min | ●○○○○ | Live | Scripted imagery over a gradient backdrop: one line at a time with a per-line timer and progress bar. |
| **Focus Debrief** | `focus_debrief` | chat | 4 min | ●●○○○ | Live | Report where attention went; guide names the strongest pull. |
| **Single Point** | `single_point_short` | timer | 3 min | ●○○○○ | New | Three minutes on one point, no orb. |
| **Trataka** | `trataka_candle` | timer | 6 min | ●●●○○ | New | Unblinking gaze on a candle, then eyes closed. |
| **Dot Gazing** | `dot_gazing` | timer | 4 min | ●●○○○ | New | Fix on a small dot and return each time the eyes drift. |
| **Focus Switching** | `focus_switching` | guided | 7 min | ●●●○○ | New | Alternate narrow and wide attention every minute; seven phases. |
| **Anchor Drill** | `attention_anchor` | observation | 5 min | ●●○○○ | New | Return to one anchor and tap each return. |
| **Digital Fast** | `digital_fast_ritual` | checklist | 3 min | ●●○○○ | New | Airplane mode, phone away, one hour, one replacement act. |
| **Deep Work Blocks** | `deep_work_blocks` | intention | 5 min | ●●○○○ | New | Name the task, the block length, and the distraction plan. |
| **Distraction Audit** | `distraction_audit` | writing | 5 min | ●●○○○ | New | List what pulled you and what it promised. |
| **Focus Rating** | `focus_rating_sit` | rating | 1 min | ●○○○○ | New | Rate focus before and after the sit on a 1-10 slider. |
| **Pomodoro Sit** | `pomodoro_sit` | timer | 25 min | ●●○○○ | New | Twenty-five minutes with a five-minute bell. |
| **Attention Recovery** | `attention_recovery` | guided | 4 min | ●○○○○ | New | Look far, blink slowly, release the eyes. |

## Sleep (19)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Yoga Nidra** | `yoga_nidra` | guided | 15 min | ●○○○○ | Live | 5-phase ring: Settle (120s) then Rotation of consciousness (300s) then Breath awareness (240s) then Opposites (120s) then Return (120s); current cue, Pause / Next phase, progress bar. |
| **Body Melt** | `body_melt` | guided | 10 min | ●○○○○ | Live | 4-phase ring: Feet and legs (150s) then Hips and belly (150s) then Chest and arms (150s) then Face and head (150s); current cue, Pause / Next phase, progress bar. |
| **Sleep Sankalpa** | `sleep_sankalpa` | intention | 2 min | ●○○○○ | Live | Textarea (120 char cap) with live counter; button unlocks when text exists. |
| **4-7-8 for Sleep** | `four_seven_eight_sleep` | breath | 5 min | ●○○○○ | Live | Orb expands on inhale and contracts on exhale (4-7-8); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Night Release** | `night_release` | writing | 4 min | ●○○○○ | Live | 2 numbered prompt, each a textarea; minimum 30 characters before Seal it. |
| **Dream Seed** | `dream_seed` | visualization | 5 min | ●○○○○ | Live | Scripted imagery over a black backdrop: one line at a time with a per-line timer and progress bar. |
| **Rest Timer** | `rest_timer` | timer | 20 min | ●○○○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Tension Drop** | `tension_drop` | guided | 5 min | ●○○○○ | Live | 3-phase ring: Eyes (100s) then Jaw (100s) then Hands (100s); current cue, Pause / Next phase, progress bar. |
| **Dream Dialogue** | `dream_dialogue` | chat | 6 min | ●●○○○ | Live | Describe the dream; guide asks what the image wanted and what it mirrors. |
| **Night Review** | `night_review_chat` | chat | 5 min | ●○○○○ | Live | Name the day in three lines; guide reflects what to leave behind. |
| **Sleep Body Scan** | `body_sleep_scan` | guided | 10 min | ●○○○○ | New | Long slow scan from feet to scalp; fade-out pacing. |
| **4-7-8 for Sleep** | `breath_478_sleep` | breath | 5 min | ●○○○○ | New | Four rounds of 4-7-8 then natural breath; cycle tally. |
| **Legs Up** | `legs_up_rest` | timer | 8 min | ●○○○○ | New | Legs-up-the-wall rest with a soft timer. |
| **Thank the Day** | `thank_the_day` | writing | 3 min | ●○○○○ | New | One thing given, one thing learned, one thing released. |
| **Worry Download** | `worry_download` | writing | 5 min | ●●○○○ | New | Empty every worry onto the page, then mark what can wait. |
| **Sleep Sankalpa** | `sleep_sankalpa_chat` | chat | 3 min | ●○○○○ | Live | Set one sentence for the night; guide repeats it back softly. |
| **Gentle Release** | `gentle_release` | guided | 6 min | ●○○○○ | New | Release jaw, shoulders, belly, and hands in four phases. |
| **Darkness Rest** | `darkness_rest` | timer | 12 min | ●○○○○ | New | Twelve minutes in low light with no guidance. |
| **Wake-Up Ritual** | `wake_up_ritual` | guided | 4 min | ●○○○○ | New | Stretch, breathe, name the day's one intention. |

## Integration (21)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Session Review** | `session_review` | reflection | 5 min | ●○○○○ | Live | Reflection prompt plus 3 guided question boxes; Continue seals answers. |
| **One Next Step** | `one_next_step` | intention | 2 min | ●○○○○ | Live | Textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Insight to Action** | `insight_to_action` | writing | 4 min | ●●○○○ | Live | 3 numbered prompt, each a textarea; minimum 40 characters before Seal it. |
| **Carry Forward** | `carry_forward` | checklist | 2 min | ●○○○○ | Live | 4 tappable items; needs 3 checked; live x / n counter. |
| **Micro Commitment** | `micro_commitment` | intention | 2 min | ●○○○○ | Live | Textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Integration Journal** | `integration_journal` | writing | 5 min | ●○○○○ | Live | 2 numbered prompt, each a textarea; minimum 40 characters before Seal it. |
| **Gratitude Close** | `gratitude_close` | writing | 2 min | ●○○○○ | Live | 1 numbered prompt with a textarea; minimum 10 characters before Seal it. |
| **Progress Check** | `progress_check` | rating | 1 min | ●○○○○ | Live | Large live number over a 1-10 slider with word labels; Continue. |
| **Daily Plan** | `daily_plan` | writing | 4 min | ●○○○○ | Live | 3 numbered prompt, each a textarea; minimum 20 characters before Seal it. |
| **Integration Dialogue** | `integration_dialogue` | chat | 6 min | ●●○○○ | Live | Say what shifted; guide asks what would make it survive the day. |
| **Session Review** | `session_review_chat` | chat | 5 min | ●○○○○ | Live | Three questions about the sitting; guide summarizes the throughline. |
| **Insight Harvest** | `insight_harvest` | writing | 6 min | ●●○○○ | New | Three boxes: the insight, the evidence, the next action. |
| **Next Step** | `next_step_chat` | chat | 4 min | ●●○○○ | Live | Name the next action; guide makes it smaller until it is doable today. |
| **Carry Token** | `carry_token` | intention | 2 min | ●○○○○ | New | Choose one word to carry and one cue to remember it. |
| **Habit Stack** | `habit_stack` | checklist | 4 min | ●●○○○ | New | Attach the practice to an existing cue; check the stack. |
| **Weekly Review** | `weekly_review` | reflection | 10 min | ●●○○○ | New | Five questions across wins, slips, patterns, and next week. |
| **Noticing Log** | `noticing_log` | observation | 4 min | ●○○○○ | New | Log ordinary moments of presence through the day. |
| **One Change** | `one_change` | intention | 3 min | ●○○○○ | New | Pick one change small enough to keep for a week. |
| **Effort Gratitude** | `gratitude_for_effort` | writing | 3 min | ●○○○○ | New | Thank yourself for one thing you kept doing. |
| **Relapse Plan** | `relapse_plan` | checklist | 5 min | ●●●○○ | New | Name the early signs, the pause, the person, and the return. |
| **Seal the Sit** | `seal_the_sit` | guided | 3 min | ●○○○○ | New | Bow, name one carry, and close the session. |

## Relational (18)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Empathic Listening** | `empathic_listening` | guided | 5 min | ●●○○○ | Live | 3-phase ring: Set the rule (60s) then Listen (180s) then Reflect back (60s); current cue, Pause / Next phase, progress bar. |
| **Connection Call** | `connection_call` | intention | 2 min | ●○○○○ | Live | Textarea (200 char cap) with live counter; button unlocks when text exists. |
| **Repair Practice** | `repair_practice` | writing | 6 min | ●●●○○ | Live | 4 numbered prompt, each a textarea; minimum 60 characters before Seal it. |
| **Boundary Check** | `boundary_check` | checklist | 3 min | ●●○○○ | Live | 4 tappable items; needs 3 checked; live x / n counter. |
| **Appreciation Text** | `appreciation_text` | writing | 3 min | ●○○○○ | Live | 2 numbered prompt, each a textarea; minimum 20 characters before Seal it. |
| **Conflict Pause** | `conflict_pause` | breath | 3 min | ●●○○○ | Live | Orb expands on inhale and contracts on exhale (coherent); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Relationship Dialogue** | `relationship_dialogue` | chat | 7 min | ●●●○○ | Live | Describe the recurring moment; guide asks what each person needed. |
| **Repair Dialogue** | `repair_dialogue` | chat | 8 min | ●●●○○ | Live | Say what happened and what you want to repair; guide shapes one sentence. |
| **Empathic Listening** | `empathic_listen_practice` | guided | 8 min | ●●○○○ | New | Listen without fixing for timed stretches, then reflect back. |
| **Metta for Another** | `loving_kindness_other` | guided | 6 min | ●●○○○ | New | Offer phrases to one person, then to the relationship itself. |
| **Boundary Script** | `boundary_script` | writing | 5 min | ●●○○○ | New | Write the request, the limit, and the consequence in three boxes. |
| **Apology Draft** | `apology_draft` | writing | 6 min | ●●●○○ | New | Name the act, its impact, and the repair without excuses. |
| **Forgiveness Ask** | `forgiveness_request` | intention | 4 min | ●●●○○ | New | Write one sentence asking for repair, with no demand attached. |
| **Gratitude Message** | `gratitude_message` | writing | 4 min | ●○○○○ | New | Write the message you will actually send today. |
| **Difficult Conversation** | `difficult_conversation` | intention | 7 min | ●●●○○ | New | Name the issue, the need, the ask, and the fallback. |
| **Connection Check-in** | `connection_checkin` | rating | 2 min | ●○○○○ | New | Rate closeness and honesty with one person; note one move. |
| **Listening Practice** | `listening_without_fixing` | guided | 6 min | ●●○○○ | New | Hold back advice, reflect feeling, ask one open question. |
| **Community Offering** | `community_offering` | intention | 3 min | ●○○○○ | New | Offer one hour or one skill to someone this week. |

## Challenge (17)

| Widget | ID | Engine | Length | Intensity | Status | UX |
|---|---|---|---|---|---|---|
| **Cold Exposure Prep** | `cold_exposure_prep` | breath | 3 min | ●●●○○ | Live | Orb expands on inhale and contracts on exhale (box); live Inhale/Hold/Exhale count, cycle tally, Pause. Safety: Never practice breath holds in water. |
| **Urge Surfing** | `urge_surfing` | guided | 5 min | ●●●○○ | Live | 3-phase ring: Notice (60s) then Locate it (120s) then Watch it peak and fall (120s); current cue, Pause / Next phase, progress bar. |
| **Discomfort Tolerance** | `discomfort_tolerance` | timer | 5 min | ●●●○○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; 528 Hz bell at zero, then Continue. |
| **Fear Ladder** | `fear_ladder` | checklist | 4 min | ●●●○○ | Live | 5 tappable items; needs 4 checked; live x / n counter. |
| **100 Breaths** | `hundred_breaths` | breath | 10 min | ●●●○○ | Live | Orb expands on inhale and contracts on exhale (natural); live Inhale/Hold/Exhale count, cycle tally, Pause. |
| **Twenty-Minute Sit** | `long_sit_20` | timer | 20 min | ●●●●○ | Live | Orb countdown ring with M:SS; Begin / Pause / Reset; chime every 300s; 528 Hz bell at zero, then Continue. |
| **Urge Dialogue** | `urge_dialogue` | chat | 6 min | ●●●○○ | Live | Describe the urge; guide asks where it lives, what it promises, and how it fades. |
| **Fear Dialogue** | `fear_dialogue` | chat | 7 min | ●●●○○ | Live | Name the fear; guide asks what it protects and what it costs. |
| **Cold Prep** | `cold_breath_prep` | breath | 4 min | ●●●○○ | New | Slow exhales before cold exposure; paced orb. Safety: never in water. |
| **Discomfort Hold** | `discomfort_hold` | timer | 6 min | ●●●●○ | New | Sit with mild discomfort without adjusting; single bell. |
| **Phone-Free Hour** | `no_phone_hour` | checklist | 3 min | ●●○○○ | New | Set the hour, the place, and the replacement activity. |
| **Speak the Truth** | `speak_truth` | intention | 3 min | ●●●○○ | New | Name the unsaid thing and the safest way to say it. |
| **Ask for Help** | `ask_for_help` | intention | 3 min | ●●○○○ | New | Write the ask, the person, and the timing. |
| **Fail Safely** | `fail_safely` | reflection | 5 min | ●●●○○ | New | Name the failure, the lesson, and what you would repeat. |
| **Courage Ladder** | `courage_ladder` | checklist | 5 min | ●●●○○ | New | List five steps from easy to hard and pick today's rung. |
| **Boredom Sit** | `boredom_sit` | timer | 10 min | ●●○○○ | New | Ten minutes with no stimulation and no escape. |
| **Commitment Witness** | `commitment_witness` | intention | 3 min | ●●○○○ | New | State the commitment and who will witness it. |

## How a widget reaches a step

1. Composer emits `params.widgetId` - that widget wins.
2. Otherwise the step `kind` maps through `KIND_DEFAULT_WIDGET`.
3. `practice` steps fall back to their family cell in `FAMILY_DEFAULT_WIDGET`.
4. Step params override catalog copy; `durationSeconds` always wins over `est_minutes`.
5. Completion returns `{ widgetId, engine, data, summary }`; `completionPayload.ts` normalises it and only contract-satisfied steps are counted.
