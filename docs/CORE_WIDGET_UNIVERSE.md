# ConsciousOS — Core Widget Universe

The canonical widget registry. 20 families, 270 widgets, organised so that a
widget is an **interactive capability**, not a screen. Sessions, practices and
programs are assembled from these; they are not themselves widgets.

## Status legend

| Status | Meaning |
|---|---|
| `LIVE` | Already in `authoredCatalog.ts`, authored, rendering today |
| `MAPPED` | An existing live widget already covers this purpose (id shown) |
| `NEW` | Not yet built |
| `PARTIAL` | Something close exists but the intent is broader |

## ID scheme

`FAM-NNN` is the stable registry code — never renumbered, used in session
blueprints and the library. The **catalog id** (snake_case) is what ships in
`authoredCatalog.ts`; it is derived from the registry code but is the only id
code imports.

A session blueprint references registry codes (`OBS-001`), the runtime resolves
them to catalog ids (`observe_thought_watcher`), and the composer picks catalog
ids from engine pools. Three layers, one truth.

## Family summary

| # | Family | Prefix | Count | Live today |
|---|---|---|---|---|
| 1 | Observation | `OBS` | 15 | 19 |
| 2 | Self-Inquiry | `INQ` | 15 | 18 |
| 3 | Mind & Thought | `MND` | 15 | 20 |
| 4 | Emotion | `EMO` | 15 | 20 |
| 5 | Body & Somatic | `BOD` | 15 | 20 |
| 6 | Shadow Work | `SHD` | 15 | 0 |
| 7 | Meditation | `MED` | 15 | 2 |
| 8 | Yoga & Spiritual | `YOG` | 15 | 20 |
| 9 | Journal & Life | `JRN` | 15 | 21 |
| 10 | Relationship | `REL` | 15 | 20 |
| 11 | Habit & Behaviour | `HAB` | 15 | 0 |
| 12 | Focus & Productivity | `FOC` | 10 | 1 |
| 13 | Wisdom & Knowledge | `WIS` | 10 | 0 |
| 14 | Life Direction | `DIR` | 10 | 0 |
| 15 | Chakra & Energy | `CHK` | 10 | 0 |
| 16 | Creativity | `CRT` | 10 | 0 |
| 17 | Sleep & Circadian | `SLP` | 10 | 20 |
| 18 | Interactive AI Guide | `AIG` | 15 | 1 |
| 19 | Transformation | `TRN` | 15 | 40 |
| 20 | Cinematic Experience | `CIN` | 15 | 0 |

---

## 1. Observation (`OBS`) — the Witness

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| OBS-001 | Thought Watcher | `observe_thought_speed` | MAPPED |
| OBS-002 | Emotion Observer | `observe_emotion_shift` | MAPPED |
| OBS-003 | Body Observer | `observe_sensation_change` | MAPPED |
| OBS-004 | Breath Witness | `observe_breath_natural` | MAPPED |
| OBS-005 | Mind Stream | `open_observation_attention` | MAPPED |
| OBS-006 | Reaction Detector | `observe_reaction` | MAPPED |
| OBS-007 | Silence Observer | `observe_silence` | MAPPED |
| OBS-008 | Awareness Anchor | `observe_return` | MAPPED |
| OBS-009 | Inner Camera | `observe_inner_camera` | NEW |
| OBS-010 | Witness Mode | `observe_witness_mode` | NEW |
| OBS-011 | Sensory Observation | `observe_five_senses` | NEW |
| OBS-012 | Space Between Thoughts | `observe_gap` | MAPPED |
| OBS-013 | Observer–Observed | `observe_observer_observed` | NEW |
| OBS-014 | Judgment Detector | `observe_judgment` | MAPPED |
| OBS-015 | Pure Noticing | `observe_pure_noticing` | NEW |

## 2. Self-Inquiry (`INQ`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| INQ-001 | Who Am I? | `inquiry_who_am_i` | NEW |
| INQ-002 | Neti Neti | `neti_neti_attention` | MAPPED |
| INQ-003 | I Am Inquiry | `inquiry_i_am` | NEW |
| INQ-004 | Identity Deconstruction | `inquiry_identity_deconstruction` | NEW |
| INQ-005 | Inner Question | `inquiry_uncertainty` | PARTIAL |
| INQ-006 | Belief Explorer | `inquiry_belief` | MAPPED |
| INQ-007 | Ego Mirror | `inquiry_role` | PARTIAL |
| INQ-008 | Attachment Inquiry | `inquiry_desire` | PARTIAL |
| INQ-009 | Desire Inquiry | `inquiry_desire` | MAPPED |
| INQ-010 | Awareness Inquiry | `inquiry_awareness_boundary` | MAPPED |
| INQ-011 | The Silent Question | `inquiry_silence` | MAPPED |
| INQ-012 | Self-Image Explorer | `inquiry_name` | MAPPED |
| INQ-013 | Reality Inquiry | `inquiry_thought_owner` | PARTIAL |
| INQ-014 | Consciousness Layers | `inquiry_layers` | NEW |
| INQ-015 | Identity Beyond Roles | `inquiry_role` | MAPPED |

## 3. Mind & Thought (`MND`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| MND-001 | Thought Classifier | `mind_thought_classifier` | NEW |
| MND-002 | Thought Pattern Mapper | `mind_loop_map` | MAPPED |
| MND-003 | Cognitive Distortion Explorer | `mind_distortion` | NEW |
| MND-004 | Mental Noise Meter | `mind_noise_meter` | NEW |
| MND-005 | Thought Timeline | `mind_thought_timeline` | NEW |
| MND-006 | Recurring Thought Detector | `observe_repetition` | MAPPED |
| MND-007 | Overthinking Interrupter | `mind_overthinking` | NEW |
| MND-008 | Mental Clarity Exercise | `mind_clarity` | NEW |
| MND-009 | Belief Reconstruction | `mind_belief_reconstruction` | NEW |
| MND-010 | Inner Dialogue Explorer | `mind_inner_dialogue` | NEW |
| MND-011 | Attention Training | `mind_focus` | MAPPED |
| MND-012 | Focus Anchor | `mind_focus_anchor` | NEW |
| MND-013 | Thought Origin Explorer | `mind_origin` | NEW |
| MND-014 | Mental Model Explorer | `mind_model` | NEW |
| MND-015 | Cognitive Flexibility Exercise | `mind_flexibility` | NEW |

## 4. Emotion (`EMO`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| EMO-001 | Emotion Mapping | `emotion_body_link` | MAPPED |
| EMO-002 | Emotion Naming | `emotion_noticing_emotion` | MAPPED |
| EMO-003 | Emotion Timeline | `emotion_timeline` | NEW |
| EMO-004 | Emotional Intensity Scale | `emotion_intensity` | MAPPED |
| EMO-005 | Emotion Root Explorer | `emotion_root` | NEW |
| EMO-006 | Emotional Release | `emotion_release_boundary` | PARTIAL |
| EMO-007 | Emotional Acceptance | `emotion_allow` | MAPPED |
| EMO-008 | Emotional Pattern Detector | `emotion_pattern` | NEW |
| EMO-009 | Trigger Mapping | `emotion_trigger_map` | NEW |
| EMO-010 | Emotional Needs Explorer | `emotion_need` | MAPPED |
| EMO-011 | Inner Child Dialogue | `emotion_inner_child` | NEW |
| EMO-012 | Emotional Regulation Practice | `emotion_regulation` | NEW |
| EMO-013 | Emotional Contradiction Explorer | `emotion_contradiction` | NEW |
| EMO-014 | Feeling vs Story | `emotion_feeling_story` | NEW |
| EMO-015 | Emotional Integration | `emotion_self_forgiveness` | PARTIAL |

## 5. Body & Somatic (`BOD`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| BOD-001 | Body Scan | `body_scan_sensation` | MAPPED |
| BOD-002 | Body Tension Map | `body_tension` | MAPPED |
| BOD-003 | Breath Awareness | `breath_natural` | MAPPED |
| BOD-004 | Heartbeat Awareness | `body_heartbeat` | NEW |
| BOD-005 | Grounding Practice | `body_ground_close` | MAPPED |
| BOD-006 | Progressive Relaxation | `rest_relaxation` | MAPPED |
| BOD-007 | Somatic Check-in | `body_check_in` | NEW |
| BOD-008 | Body Memory Reflection | `body_memory` | NEW |
| BOD-009 | Energy Awareness | `body_energy` | NEW |
| BOD-010 | Posture Awareness | `body_posture` | MAPPED |
| BOD-011 | Five-Sense Grounding | `sense_anchor_choice` | MAPPED |
| BOD-012 | Movement Awareness | `move_body_led` | MAPPED |
| BOD-013 | Body–Mind Connection | `body_mind_link` | NEW |
| BOD-014 | Relaxation Journey | `body_relaxation_journey` | NEW |
| BOD-015 | Somatic Integration | `body_somatic_integration` | NEW |

## 6. Shadow Work (`SHD`) — *all new*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| SHD-001 | Shadow Mirror | `shadow_mirror` | NEW |
| SHD-002 | Projection Detector | `shadow_projection` | NEW |
| SHD-003 | Hidden Fear Explorer | `shadow_hidden_fear` | NEW |
| SHD-004 | Repressed Desire Inquiry | `shadow_desire` | NEW |
| SHD-005 | Rejection Pattern Explorer | `shadow_rejection` | NEW |
| SHD-006 | Jealousy Mirror | `shadow_jealousy` | NEW |
| SHD-007 | Anger Root Explorer | `shadow_anger` | NEW |
| SHD-008 | Shame Explorer | `shadow_shame` | NEW |
| SHD-009 | Inner Critic Dialogue | `mind_critic` | PARTIAL |
| SHD-010 | Avoidance Detector | `shadow_avoidance` | NEW |
| SHD-011 | Unconscious Pattern Mapper | `shadow_pattern` | NEW |
| SHD-012 | Shadow Dialogue | `shadow_dialogue` | NEW |
| SHD-013 | Contradiction Mirror | `shadow_contradiction` | NEW |
| SHD-014 | Hidden Need Explorer | `shadow_hidden_need` | NEW |
| SHD-015 | Shadow Integration | `shadow_integration` | NEW |

## 7. Meditation (`MED`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| MED-001 | Breath Meditation | `breath_comfortable_pace` | MAPPED |
| MED-002 | Mantra Meditation | `japa_silent` | MAPPED |
| MED-003 | Trataka | `med_trataka` | NEW |
| MED-004 | Open Awareness | `med_open_awareness` | NEW |
| MED-005 | Loving-Kindness Meditation | `emotion_self_metta` | MAPPED |
| MED-006 | Body Awareness Meditation | `body_scan_sensation` | MAPPED |
| MED-007 | Silent Sitting | `med_silent_sitting` | NEW |
| MED-008 | Walking Meditation | `move_mindful_walk` | MAPPED |
| MED-009 | Yoga Nidra | `rest_nidra_setup` | PARTIAL |
| MED-010 | Sound Meditation | `sound_observation_sound` | MAPPED |
| MED-011 | Chakra Meditation | `chk_meditation` | NEW |
| MED-012 | Witness Meditation | `med_witness` | NEW |
| MED-013 | Self-Inquiry Meditation | `med_self_inquiry` | NEW |
| MED-014 | Om Meditation | `japa_om` | MAPPED |
| MED-015 | Non-Dual Awareness Practice | `med_non_dual` | NEW |

## 8. Yoga & Spiritual (`YOG`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| YOG-001 | Raja Yoga Practice | `yog_raja` | NEW |
| YOG-002 | Jnana Yoga Practice | `yog_jnana` | NEW |
| YOG-003 | Bhakti Yoga Practice | `yog_bhakti` | NEW |
| YOG-004 | Karma Yoga Practice | `yog_karma` | NEW |
| YOG-005 | Yama Reflection | `yog_yama` | NEW |
| YOG-006 | Niyama Reflection | `yog_niyama` | NEW |
| YOG-007 | Pranayama Practice | `breath_long_exhale` | MAPPED |
| YOG-008 | Dharana Practice | `yog_dharana` | NEW |
| YOG-009 | Dhyana Practice | `med_silent_sitting` | PARTIAL |
| YOG-010 | Samadhi Contemplation | `yog_samadhi` | NEW |
| YOG-011 | Gita Wisdom Contemplation | `wis_gita` | NEW |
| YOG-012 | Upanishadic Inquiry | `wis_upanishad` | NEW |
| YOG-013 | Mantra Japa | `japa_27` | MAPPED |
| YOG-014 | Seva Reflection | `yog_seva` | NEW |
| YOG-015 | Sankalpa Practice | `japa_sankalpa` | MAPPED |

## 9. Journal & Life (`JRN`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| JRN-001 | Life Journal | `write_free_page` | MAPPED |
| JRN-002 | Voice-to-Journal | `write_voice_note` | MAPPED |
| JRN-003 | Automatic Journal Structuring | `jrn_auto_structure` | NEW |
| JRN-004 | Daily Reflection | `rest_day_three_lines` | MAPPED |
| JRN-005 | Memory Explorer | `write_memory` | MAPPED |
| JRN-006 | Life Timeline | `jrn_life_timeline` | NEW |
| JRN-007 | Dream Journal | `write_dream` | MAPPED |
| JRN-008 | Gratitude Journal | `write_thanks` | MAPPED |
| JRN-009 | Relationship Journal | `jrn_relationship` | NEW |
| JRN-010 | Decision Journal | `mind_decision` | MAPPED |
| JRN-011 | Emotional Journal | `write_need` | MAPPED |
| JRN-012 | Pattern Discovery | `jrn_pattern` | NEW |
| JRN-013 | Personal Knowledge Graph | `jrn_knowledge_graph` | NEW |
| JRN-014 | Life Chapter Mapping | `jrn_life_chapters` | NEW |
| JRN-015 | Daily Life Synthesis | `jrn_daily_synthesis` | NEW |

## 10. Relationship (`REL`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| REL-001 | Relationship Mirror | `rel_mirror` | NEW |
| REL-002 | Attachment Pattern Explorer | `rel_attachment` | NEW |
| REL-003 | Communication Reflection | `conversation_reflect_back` | MAPPED |
| REL-004 | Conflict Deconstruction | `conversation_perspective` | MAPPED |
| REL-005 | Empathy Exercise | `rel_empathy` | NEW |
| REL-006 | Boundary Explorer | `conversation_boundary` | MAPPED |
| REL-007 | Relationship Needs Map | `rel_needs_map` | NEW |
| REL-008 | Projection in Relationships | `rel_projection` | NEW |
| REL-009 | Forgiveness Practice | `rel_forgiveness` | NEW |
| REL-010 | Relationship Timeline | `rel_timeline` | NEW |
| REL-011 | Listening Practice | `conversation_listen` | MAPPED |
| REL-012 | Love vs Attachment | `rel_love_attachment` | NEW |
| REL-013 | Dependency Explorer | `rel_dependency` | NEW |
| REL-014 | Trust Reflection | `rel_trust` | NEW |
| REL-015 | Relationship Integration | `rel_integration` | NEW |

## 11. Habit & Behaviour (`HAB`) — *all new*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| HAB-001 | Habit Tracker | `hab_tracker` | NEW |
| HAB-002 | Behaviour Loop Mapper | `hab_loop_map` | NEW |
| HAB-003 | Trigger–Action Explorer | `hab_trigger_action` | NEW |
| HAB-004 | Reward Pattern Explorer | `hab_reward` | NEW |
| HAB-005 | Habit Replacement | `hab_replacement` | NEW |
| HAB-006 | Dopamine Awareness | `hab_dopamine` | NEW |
| HAB-007 | Automatic Behaviour Detector | `hab_automatic` | NEW |
| HAB-008 | Daily Discipline Practice | `hab_discipline` | NEW |
| HAB-009 | Micro-Commitment | `action_two_minutes` | MAPPED |
| HAB-010 | Behaviour Reflection | `hab_reflection` | NEW |
| HAB-011 | Procrastination Explorer | `hab_procrastination` | NEW |
| HAB-012 | Avoidance Pattern Mapper | `hab_avoidance` | NEW |
| HAB-013 | Consistency Builder | `integration_streak` | MAPPED |
| HAB-014 | Habit Integration | `hab_integration` | NEW |
| HAB-015 | Behaviour Change Simulator | `hab_simulator` | NEW |

## 12. Focus & Productivity (`FOC`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| FOC-001 | Deep Work Timer | `foc_deep_work` | NEW |
| FOC-002 | Attention Reset | `foc_attention_reset` | NEW |
| FOC-003 | Focus Environment Setup | `foc_environment` | NEW |
| FOC-004 | Priority Mapping | `foc_priority` | NEW |
| FOC-005 | Task Deconstruction | `action_next_step` | MAPPED |
| FOC-006 | Decision Matrix | `foc_decision_matrix` | NEW |
| FOC-007 | Cognitive Load Check | `foc_cognitive_load` | NEW |
| FOC-008 | Distraction Explorer | `action_distraction` | MAPPED |
| FOC-009 | Flow State Preparation | `foc_flow` | NEW |
| FOC-010 | Work Reflection | `mind_focus` | MAPPED |

## 13. Wisdom & Knowledge (`WIS`) — *all new unless mapped*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| WIS-001 | Gita Verse Explorer | `wis_gita` | NEW |
| WIS-002 | Upanishad Explorer | `wis_upanishad` | NEW |
| WIS-003 | Buddhist Wisdom Explorer | `wis_buddhist` | NEW |
| WIS-004 | Advaita Inquiry | `wis_advaita` | NEW |
| WIS-005 | Yoga Sutra Explorer | `wis_yoga_sutra` | NEW |
| WIS-006 | Philosophy Dialogue | `wis_philosophy` | NEW |
| WIS-007 | Wisdom Story | `wis_story` | NEW |
| WIS-008 | Koan Contemplation | `wis_koan` | NEW |
| WIS-009 | Concept Deconstruction | `wis_concept` | NEW |
| WIS-010 | Wisdom-to-Life Translator | `wis_to_life` | NEW |

## 14. Life Direction (`DIR`) — *all new*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| DIR-001 | Purpose Explorer | `dir_purpose` | NEW |
| DIR-002 | Values Mapping | `write_values` | PARTIAL |
| DIR-003 | Life Vision Builder | `dir_vision` | NEW |
| DIR-004 | Strength Discovery | `dir_strengths` | NEW |
| DIR-005 | Passion Explorer | `dir_passion` | NEW |
| DIR-006 | Life Domain Assessment | `dir_domains` | NEW |
| DIR-007 | Future Self Dialogue | `write_future_self` | MAPPED |
| DIR-008 | Life Decision Explorer | `dir_decision` | NEW |
| DIR-009 | Career Alignment | `dir_career` | NEW |
| DIR-010 | Personal Mission Builder | `dir_mission` | NEW |

## 15. Chakra & Energy (`CHK`) — *all new*

> Presented as traditional contemplative frameworks, not diagnostic measures.

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| CHK-001 | Root Chakra Reflection | `chk_root` | NEW |
| CHK-002 | Sacral Chakra Reflection | `chk_sacral` | NEW |
| CHK-003 | Solar Plexus Reflection | `chk_solar` | NEW |
| CHK-004 | Heart Chakra Reflection | `chk_heart` | NEW |
| CHK-005 | Throat Chakra Reflection | `chk_throat` | NEW |
| CHK-006 | Third Eye Reflection | `chk_third_eye` | NEW |
| CHK-007 | Crown Chakra Reflection | `chk_crown` | NEW |
| CHK-008 | Chakra Relationship Mapping | `chk_mapping` | NEW |
| CHK-009 | Chakra Meditation | `chk_meditation` | NEW |
| CHK-010 | Energy Balance Reflection | `chk_balance` | NEW |

## 16. Creativity (`CRT`) — *all new unless mapped*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| CRT-001 | Creative Flow | `crt_flow` | NEW |
| CRT-002 | Imagination Explorer | `crt_imagination` | NEW |
| CRT-003 | Idea Expansion | `crt_idea_expand` | NEW |
| CRT-004 | Creative Block Explorer | `crt_block` | NEW |
| CRT-005 | Inner Artist Dialogue | `crt_inner_artist` | NEW |
| CRT-006 | Possibility Mapping | `crt_possibility` | NEW |
| CRT-007 | Perspective Shift | `mind_perspective` | MAPPED |
| CRT-008 | Creative Visualization | `sense_imagery_place` | MAPPED |
| CRT-009 | Intuition Journal | `crt_intuition` | NEW |
| CRT-010 | Idea-to-Action | `crt_idea_action` | NEW |

## 17. Sleep & Circadian (`SLP`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| SLP-001 | Sleep Reflection | `rest_check_out` | MAPPED |
| SLP-002 | Bedtime Wind Down | `rest_light` | MAPPED |
| SLP-003 | Morning Awareness | `slp_morning` | NEW |
| SLP-004 | Dream Exploration | `write_dream` | MAPPED |
| SLP-005 | Sleep Preparation | `rest_nidra_setup` | MAPPED |
| SLP-006 | Circadian Rhythm Reflection | `slp_circadian` | NEW |
| SLP-007 | Nightly Release | `rest_day_unload` | MAPPED |
| SLP-008 | Morning Intention | `slp_morning_intention` | NEW |
| SLP-009 | Relaxation Journey | `rest_relaxation` | MAPPED |
| SLP-010 | Sleep Soundscape | `rest_sound` | MAPPED |

## 18. Interactive AI Guide (`AIG`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| AIG-001 | Socratic Dialogue | `aig_socratic` | NEW |
| AIG-002 | Personal Guide Chat | `aig_guide` | PARTIAL |
| AIG-003 | Guru Dialogue | `aig_guru` | NEW |
| AIG-004 | Self-Inquiry Conversation | `aig_self_inquiry` | NEW |
| AIG-005 | Emotional Companion | `aig_companion` | NEW |
| AIG-006 | Reflection Interview | `aig_interview` | NEW |
| AIG-007 | Life Story Interview | `aig_life_story` | NEW |
| AIG-008 | Wisdom Conversation | `aig_wisdom` | NEW |
| AIG-009 | Contradiction Challenger | `aig_contradiction` | NEW |
| AIG-010 | Personalized Questioning | `aig_questioning` | NEW |
| AIG-011 | Guided Discovery | `aig_discovery` | NEW |
| AIG-012 | Conversation Memory | `aig_memory` | NEW |
| AIG-013 | Adaptive Follow-up | `aig_follow_up` | NEW |
| AIG-014 | Insight Summarizer | `aig_summary` | NEW |
| AIG-015 | Session Companion | `chat` | PARTIAL |

## 19. Transformation (`TRN`)

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| TRN-001 | Before–After Reflection | `integration_before_after` | MAPPED |
| TRN-002 | Insight Capture | `integration_insight_action` | MAPPED |
| TRN-003 | Pattern Integration | `integration_pattern` | MAPPED |
| TRN-004 | Awareness Checkpoint | `trn_checkpoint` | NEW |
| TRN-005 | Behaviour Commitment | `action_rehearsal` | MAPPED |
| TRN-006 | Daily Integration | `trn_daily` | NEW |
| TRN-007 | Weekly Integration | `trn_weekly` | NEW |
| TRN-008 | Resistance Explorer | `trn_resistance` | NEW |
| TRN-009 | Transformation Timeline | `trn_timeline` | NEW |
| TRN-010 | Progress Reflection | `trn_progress` | NEW |
| TRN-011 | Learning Consolidation | `write_lesson` | MAPPED |
| TRN-012 | Personal Experiment | `trn_experiment` | NEW |
| TRN-013 | Integration Challenge | `trn_challenge` | NEW |
| TRN-014 | Real-Life Application | `integration_usefulness` | PARTIAL |
| TRN-015 | Session Closure | `integration_close` | MAPPED |

## 20. Cinematic Experience (`CIN`) — *all new*

| ID | Widget | Catalog id | Status |
|---|---|---|---|
| CIN-001 | Sacred Space Entrance | `cin_sacred_space` | NEW |
| CIN-002 | Golden Threshold | `cin_golden_threshold` | NEW |
| CIN-003 | Cosmic Visualization | `cin_cosmic` | NEW |
| CIN-004 | Inner Temple | `cin_inner_temple` | NEW |
| CIN-005 | Forest of Silence | `cin_forest` | NEW |
| CIN-006 | Mountain Contemplation | `cin_mountain` | NEW |
| CIN-007 | River of Thoughts | `cin_river` | NEW |
| CIN-008 | Mirror Dimension | `cin_mirror` | NEW |
| CIN-009 | Infinite Sky | `cin_sky` | NEW |
| CIN-010 | Consciousness Journey | `cin_journey` | NEW |
| CIN-011 | Light Visualization | `cin_light` | NEW |
| CIN-012 | Soundscape Journey | `cin_soundscape` | NEW |
| CIN-013 | Guided Story Experience | `cin_story` | NEW |
| CIN-014 | Symbolic Doorway | `cin_doorway` | NEW |
| CIN-015 | Silent Ending | `cin_silent_ending` | NEW |

---

## Totals

| Status | Count |
|---|---|
| MAPPED (already live) | 79 |
| PARTIAL (live widget, broader intent) | 14 |
| NEW | 177 |
| **Total registry** | **270** |

Live catalog today: **300** widgets. The 20-family registry is a *taxonomy over
the same capability space*, not a parallel library — of the 270 registry codes,
93 already resolve to a live widget. Going to 4x means adding roughly **900 new
widgets**, of which **177 are already named above** and the remainder are depth
within each family.

## The binding constraint

`src/lib/session/compose/engines.ts` references only **124 of 300** live widget
ids. **176 authored widgets are unreachable by the composer today** — the whole
`move_*`, `rest_*`, `japa_*` and `action_*` rows among them. Adding 900 more
before fixing that multiplies the unreachable set. Reachability must be fixed
first, and a test must assert it stays at 100%.

*(This section is kept as history. Reachability was fixed — the engine now draws
every one of the 300 — and the test lives in
`src/test/widgetReachability.test.ts`.)*

## The constraint that outweighs it: the schema does not match the migrations

Measured by `npm run db:check-drift` (`scripts/check-schema-drift.mjs`):

```
declared in migrations : 323
live in the database   : 211
absent                 : 122
  deliberately dropped : 18
  REAL DRIFT           : 104
```

`supabase migration list` reports all 215 migrations applied. It reports nothing
wrong, because it compares version numbers, never the resulting schema.

The cause, measured rather than guessed: the database was provisioned from a
schema state *later* than the earliest migrations describe. Per era, from the
first to the last:

| era | declared | live |
|---|---|---|
| before 2026-08 | ~130 | **1** |
| 2026-08 onward | ~190 | **190** |

And the ledger matches the file set exactly — 215 files, 215 ledger rows, zero
missing in either direction. A real ledger accumulates; an exact match means it
was constructed to agree rather than recorded as migrations ran. **The ledger is
not evidence that anything was applied.**

Replaying the missing migrations is the wrong fix: they describe a schema world
that has since evolved, and replaying them would build a schema out of two
different eras. The right fix is deliberate migration from the live schema, one
intent at a time — which is what
`20261208000000_intelligence_engine_tables.sql` is.

Ten tables exist in the database that no migration declares
(`life_people`, `life_patterns`, `guide_inquiries`, `companion_threads`,
`deep_mirror_runs`, `enrolled_programs`, …), confirming the database and the
migrations have diverged in *both* directions.
