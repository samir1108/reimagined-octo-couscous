import type { WidgetProps } from "@/lib/session-shell/widgets-v2/types";
import { BreathOrbWidget } from "./breath/breath_orb";
import { BreathHoldWidget } from "./breath/breath_hold";
import { SighResetWidget } from "./breath/sigh_reset";
import { CalmBreathWidget } from "./breath/breath_100";
import { DeepExhaleWidget } from "./breath/breath_101";
import { SlowInhaleWidget } from "./breath/breath_102";
import { BoxBreathWidget } from "./breath/breath_103";
import { CoherentBreathWidget } from "./breath/breath_104";
import { ResonanceBreathWidget } from "./breath/breath_105";
import { SighResetPatternWidget } from "./breath/breath_106";
import { BreathLadderWidget } from "./breath/breath_107";
import { AlternateNostrilWidget } from "./breath/breath_108";
import { OceanBreathWidget } from "./breath/breath_109";
import { FireBreathWidget } from "./breath/breath_110";
import { MoonBreathWidget } from "./breath/breath_111";
import { SunBreathWidget } from "./breath/breath_112";
import { QuietBreathWidget } from "./breath/breath_113";
import { LongExhaleWidget } from "./breath/breath_114";
import { HoldPracticeWidget } from "./breath/breath_115";
import { RhythmBreathWidget } from "./breath/breath_116";
import { PaceBreathWidget } from "./breath/breath_117";
import { FlowBreathWidget } from "./breath/breath_118";
import { WaveBreathWidget } from "./breath/breath_119";
import { CalmBreathTwoWidget } from "./breath/breath_120";
import { DeepExhaleTwoWidget } from "./breath/breath_121";
import { MeditationTimerWidget } from "./attention/meditation_timer";
import { OpenAwarenessWidget } from "./attention/open_awareness";
import { SoundFieldWidget } from "./attention/sound_field";
import { TratakaWidget } from "./attention/trataka";
import { AnchorPickerWidget } from "./attention/anchor_picker";
import { NotingPadWidget } from "./attention/noting_pad";
import { ThoughtLabelerWidget } from "./attention/thought_labeler";
import { DistractionTallyWidget } from "./attention/distraction_tally";
import { AttentionFocusWidget } from "./attention/attention_100";
import { AttentionAnchorWidget } from "./attention/attention_101";
import { AttentionNoticeWidget } from "./attention/attention_102";
import { AttentionWitnessWidget } from "./attention/attention_103";
import { AttentionObserveWidget } from "./attention/attention_104";
import { AttentionAttendWidget } from "./attention/attention_105";
import { AttentionPresenceWidget } from "./attention/attention_106";
import { AttentionClarityWidget } from "./attention/attention_107";
import { AttentionStillnessWidget } from "./attention/attention_108";
import { AttentionConcentrationWidget } from "./attention/attention_109";
import { AttentionGazeWidget } from "./attention/attention_110";
import { AttentionTratakaTwoWidget } from "./attention/attention_111";
import { AttentionOpenAwarenessWidget } from "./attention/attention_112";
import { AttentionChoicelessWidget } from "./attention/attention_113";
import { AttentionBareAttentionWidget } from "./attention/attention_114";
import { AttentionMindfulWidget } from "./attention/attention_115";
import { AttentionAlertWidget } from "./attention/attention_116";
import { AttentionAwakeWidget } from "./attention/attention_117";
import { AttentionClearWidget } from "./attention/attention_118";
import { AttentionSharpWidget } from "./attention/attention_119";
import { WanderingCheckWidget } from "./attention/wandering_check";
import { BodyAnchorWidget } from "./attention/body_anchor";
import { IntervalBellWidget } from "./attention/interval_bell";
import { YantraGazeWidget } from "./attention/yantra_gaze";
import { SilenceMeterWidget } from "./attention/silence_meter";
import { AttentionShiftWidget } from "./attention/attention_shift";
import { BodyScanWidget } from "./body/body_scan";
import { RegionZoomWidget } from "./body/region_zoom";
import { ProgressiveRelaxWidget } from "./body/progressive_relax";
import { PostureCoachWidget } from "./body/posture_coach";
import { PainMapWidget } from "./body/pain_map";
import { EnergyBudgetWidget } from "./body/energy_budget";
import { YogaNidraWidget } from "./body/yoga_nidra";
import { EyeRestWidget } from "./body/eye_rest";
import { AsanaFlowWidget } from "./body/asana_flow";
import { StretchSequenceWidget } from "./body/stretch_sequence";
import { TaiChiWidget } from "./body/tai_chi";
import { BalanceCheckWidget } from "./body/balance_check";
import { MudraPickerWidget } from "./body/mudra_picker";
import { WalkingSessionWidget } from "./body/walking_session";
import { StepCounterWidget } from "./body/step_counter";
import { DanceFlowWidget } from "./body/dance_flow";
import { BodyScanTwoWidget } from "./body/body_100";
import { BodySensationWidget } from "./body/body_101";
import { BodyTensionWidget } from "./body/body_102";
import { BodyReleaseWidget } from "./body/body_103";
import { BodyStretchWidget } from "./body/body_104";
import { BodyPostureWidget } from "./body/body_105";
import { BodyGroundWidget } from "./body/body_106";
import { BodyRootWidget } from "./body/body_107";
import { BodyCoreWidget } from "./body/body_108";
import { BodySpineWidget } from "./body/body_109";
import { BodyHeartWidget } from "./body/body_110";
import { BodyBellyWidget } from "./body/body_111";
import { BreathBodyWidget } from "./body/body_112";
import { SomaticWidget } from "./body/body_113";
import { FeltSenseWidget } from "./body/body_114";
import { EmbodimentWidget } from "./body/body_115";
import { PhysicalWidget } from "./body/body_116";
import { FormWidget } from "./body/body_117";
import { ShapeWidget } from "./body/body_118";
import { WeightWidget } from "./body/body_119";
import { BodyScanTwoAltWidget } from "./body/body_120";
import { SensationTwoWidget } from "./body/body_121";
import { EmotionWheelWidget } from "./emotion/emotion_wheel";
import { IntensitySliderWidget } from "./emotion/intensity_slider";
import { TriggerMapWidget } from "./emotion/trigger_map";
import { EmotionTimelineWidget } from "./emotion/emotion_timeline";
import { CriticVoiceWidget } from "./emotion/critic_voice";
import { PartsChairWidget } from "./emotion/parts_chair";
import { ShadowMirrorWidget } from "./emotion/shadow_mirror";
import { ProjectionCheckWidget } from "./emotion/projection_check";
import { InnerChildDialogueWidget } from "./emotion/inner_child_dialogue";
import { ForgivenessLetterWidget } from "./emotion/forgiveness_letter";
import { LovingKindnessWidget } from "./emotion/loving_kindness";
import { CompassionPhrasesWidget } from "./emotion/compassion_phrases";
import { GriefRitualWidget } from "./emotion/grief_ritual";
import { AngerReleaseWidget } from "./emotion/anger_release";
import { FearLadderWidget } from "./emotion/fear_ladder";
import { SelfCompassionWidget } from "./emotion/self_compassion";
import { MoodWidget } from "./emotion/emotion_100";
import { EmotionFeelingWidget } from "./emotion/emotion_101";
import { EmotionWheelTwoWidget } from "./emotion/emotion_102";
import { EmotionTendernessWidget } from "./emotion/emotion_103";
import { EmotionGriefWidget } from "./emotion/emotion_104";
import { EmotionJoyWidget } from "./emotion/emotion_105";
import { EmotionAngerWidget } from "./emotion/emotion_106";
import { EmotionFearWidget } from "./emotion/emotion_107";
import { FreeWriteWidget } from "./journal/free_write";
import { PromptWriteWidget } from "./journal/prompt_write";
import { OneLineWidget } from "./journal/one_line";
import { VoiceNoteWidget } from "./journal/voice_note";
import { AudioDiaryWidget } from "./journal/audio_diary";
import { PoemBuilderWidget } from "./journal/poem_builder";
import { LetterWriterWidget } from "./journal/letter_writer";
import { UnsentLetterWidget } from "./journal/unsent_letter";
import { GratitudeListWidget } from "./journal/gratitude_list";
import { EvidenceLogWidget } from "./journal/evidence_log";
import { InsightCaptureWidget } from "./journal/insight_capture";
import { SketchPadWidget } from "./journal/sketch_pad";
import { PhotoCaptureWidget } from "./journal/photo_capture";
import { VideoSelfieWidget } from "./journal/video_selfie";
import { SelfInquiryWidget } from "./inquiry/self_inquiry";
import { BeliefAuditWidget } from "./inquiry/belief_audit";
import { EvidenceScaleWidget } from "./inquiry/evidence_scale";
import { ReframeBuilderWidget } from "./inquiry/reframe_builder";
import { PolarityMapWidget } from "./inquiry/polarity_map";
import { DecisionMatrixWidget } from "./inquiry/decision_matrix";
import { WorryContainerWidget } from "./inquiry/worry_container";
import { MentalLoadDumpWidget } from "./inquiry/mental_load_dump";
import { ParadoxCardWidget } from "./inquiry/paradox_card";
import { SocraticChatWidget } from "./inquiry/socratic_chat";
import { ValuesClarifierWidget } from "./inquiry/values_clarifier";
import { IdentityMapWidget } from "./inquiry/identity_map";
import { AssumptionFlipWidget } from "./inquiry/assumption_flip";
import { FutureSelfInterviewWidget } from "./inquiry/future_self_interview";
import { ScriptureReaderWidget } from "./wisdom/scripture_reader";
import { LineHoldWidget } from "./wisdom/line_hold";
import { CommentaryPaneWidget } from "./wisdom/commentary_pane";
import { TranslationCompareWidget } from "./wisdom/translation_compare";
import { FlashcardWidget } from "./wisdom/flashcard";
import { RecallQuizWidget } from "./wisdom/recall_quiz";
import { TeachBackWidget } from "./wisdom/teach_back";
import { QuoteCardWidget } from "./wisdom/quote_card";
import { LineageStoryWidget } from "./wisdom/lineage_story";
import { GlossaryWidget } from "./wisdom/glossary";
import { JapCounterWidget } from "./devotion/jap_counter";
import { MantraPlayerWidget } from "./devotion/mantra_player";
import { AratiFlameWidget } from "./devotion/arati_flame";
import { OfferingPlateWidget } from "./devotion/offering_plate";
import { SankalpaWidget } from "./devotion/sankalpa";
import { AltarBuilderWidget } from "./devotion/altar_builder";
import { PrayerCardWidget } from "./devotion/prayer_card";
import { SevaActWidget } from "./devotion/seva_act";
import { FastCheckWidget } from "./devotion/fast_check";
import { MoonRitualWidget } from "./devotion/moon_ritual";
import { PujaStepsWidget } from "./devotion/puja_steps";
import { BlessingSendWidget } from "./devotion/blessing_send";
import { DyadPromptWidget } from "./relational/dyad_prompt";
import { ActiveListeningWidget } from "./relational/active_listening";
import { RepairSentenceWidget } from "./relational/repair_sentence";
import { BoundaryScriptWidget } from "./relational/boundary_script";
import { AppreciationSendWidget } from "./relational/appreciation_send";
import { MessageDraftWidget } from "./relational/message_draft";
import { CouncilVoteWidget } from "./relational/council_vote";
import { SharedCheckinWidget } from "./relational/shared_checkin";
import { ConsentCardWidget } from "./relational/consent_card";
import { CoSessionInviteWidget } from "./relational/co_session_invite";
import { MicroActWidget } from "./behavior/micro_act";
import { CommitmentContractWidget } from "./behavior/commitment_contract";
import { ImplementationIntentionWidget } from "./behavior/implementation_intention";
import { HabitStackWidget } from "./behavior/habit_stack";
import { IfThenPlanWidget } from "./behavior/if_then_plan";
import { ExposureLadderWidget } from "./behavior/exposure_ladder";
import { UrgeSurfWidget } from "./behavior/urge_surf";
import { DelayTimerWidget } from "./behavior/delay_timer";
import { RewardBuilderWidget } from "./behavior/reward_builder";
import { AccountabilityPactWidget } from "./behavior/accountability_pact";
import { FrictionMapperWidget } from "./behavior/friction_mapper";
import { EnvironmentDesignWidget } from "./behavior/environment_design";
import { InsightCardWidget } from "./integration/insight_card";
import { CarryForwardWidget } from "./integration/carry_forward";
import { NextStepWidget } from "./integration/next_step";
import { SealRitualWidget } from "./integration/seal_ritual";
import { SessionSummaryWidget } from "./integration/session_summary";
import { MoodDeltaWidget } from "./integration/mood_delta";
import { SleepPrepWidget } from "./integration/sleep_prep";
import { TomorrowPlanWidget } from "./integration/tomorrow_plan";
import { ShareCardWidget } from "./integration/share_card";
import { ArchiveTrailWidget } from "./integration/archive_trail";
import { PracticePrescriptionWidget } from "./integration/practice_prescription";
import { ReturnTicketWidget } from "./integration/return_ticket";
import { SandMandalaWidget } from "./creative/sand_mandala";
import { RagaBuilderWidget } from "./creative/raga_builder";
import { KolamDrawWidget } from "./creative/kolam_draw";
import { StoryChoiceWidget } from "./creative/story_choice";
import { ArchetypePickerWidget } from "./creative/archetype_picker";
import { InsightDeckWidget } from "./creative/insight_deck";
import { DreamCaptureWidget } from "./creative/dream_capture";
import { MoodBoardWidget } from "./creative/mood_board";
import { AltarSceneWidget } from "./creative/altar_scene";
import { RhythmPadWidget } from "./creative/rhythm_pad";
import { AmbientMixerWidget } from "./sound/ambient_mixer";
import { BinauralPadWidget } from "./sound/binaural_pad";
import { ChakraTonesWidget } from "./sound/chakra_tones";
import { ChantRecorderWidget } from "./sound/chant_recorder";
import { HumGuideWidget } from "./sound/hum_guide";
import { ToningGuideWidget } from "./sound/toning_guide";
import { ListeningFieldWidget } from "./sound/listening_field";
import { SoundBathWidget } from "./sound/sound_bath";

import { Body122Widget } from "./body/body_122";
import { Body123Widget } from "./body/body_123";
import { Body124Widget } from "./body/body_124";
import { Body125Widget } from "./body/body_125";
import { Body126Widget } from "./body/body_126";
import { Body127Widget } from "./body/body_127";
import { Body128Widget } from "./body/body_128";
import { Body129Widget } from "./body/body_129";
import { Body130Widget } from "./body/body_130";
import { Body131Widget } from "./body/body_131";
import { Body132Widget } from "./body/body_132";
import { Body133Widget } from "./body/body_133";
import { Body134Widget } from "./body/body_134";
import { Body135Widget } from "./body/body_135";
import { Body136Widget } from "./body/body_136";
import { Body137Widget } from "./body/body_137";
import { Body138Widget } from "./body/body_138";
import { Body139Widget } from "./body/body_139";
import { Body140Widget } from "./body/body_140";
import { Body141Widget } from "./body/body_141";
import { Body142Widget } from "./body/body_142";
import { Body143Widget } from "./body/body_143";
import { Body144Widget } from "./body/body_144";
import { Body145Widget } from "./body/body_145";
import { Body146Widget } from "./body/body_146";
import { Body147Widget } from "./body/body_147";
import { Body148Widget } from "./body/body_148";
import { Body149Widget } from "./body/body_149";
import { Body150Widget } from "./body/body_150";
import { Body151Widget } from "./body/body_151";
import { Body152Widget } from "./body/body_152";
import { Body153Widget } from "./body/body_153";
import { Body154Widget } from "./body/body_154";
import { Body155Widget } from "./body/body_155";
import { Body156Widget } from "./body/body_156";
import { Body157Widget } from "./body/body_157";
import { Body158Widget } from "./body/body_158";
import { Body159Widget } from "./body/body_159";
import { Body160Widget } from "./body/body_160";
import { Body161Widget } from "./body/body_161";
import { Body162Widget } from "./body/body_162";
import { Body163Widget } from "./body/body_163";
import { Body164Widget } from "./body/body_164";
import { Body165Widget } from "./body/body_165";
import { Body166Widget } from "./body/body_166";
import { Body167Widget } from "./body/body_167";
import { Body168Widget } from "./body/body_168";
import { Body169Widget } from "./body/body_169";
import { Body170Widget } from "./body/body_170";
import { Body171Widget } from "./body/body_171";
import { Body172Widget } from "./body/body_172";
import { Body173Widget } from "./body/body_173";
import { Body174Widget } from "./body/body_174";
import { Body175Widget } from "./body/body_175";
import { Body176Widget } from "./body/body_176";
import { Body177Widget } from "./body/body_177";
import { Body178Widget } from "./body/body_178";
import { Body179Widget } from "./body/body_179";
import { Body180Widget } from "./body/body_180";
import { Body181Widget } from "./body/body_181";
import { Body182Widget } from "./body/body_182";
import { Body183Widget } from "./body/body_183";
import { Body184Widget } from "./body/body_184";
import { Body185Widget } from "./body/body_185";
import { Body186Widget } from "./body/body_186";
import { Body187Widget } from "./body/body_187";
import { Body188Widget } from "./body/body_188";
import { Body189Widget } from "./body/body_189";
import { Body190Widget } from "./body/body_190";
import { Body191Widget } from "./body/body_191";
import { Body192Widget } from "./body/body_192";
import { Body193Widget } from "./body/body_193";
import { Body194Widget } from "./body/body_194";
import { Body195Widget } from "./body/body_195";
import { Body196Widget } from "./body/body_196";
import { Body197Widget } from "./body/body_197";
import { Body198Widget } from "./body/body_198";
import { Body199Widget } from "./body/body_199";
import { Body200Widget } from "./body/body_200";
import { Body201Widget } from "./body/body_201";
import { Body202Widget } from "./body/body_202";
import { Body203Widget } from "./body/body_203";
import { Body204Widget } from "./body/body_204";

import { Emotion108Widget } from "./emotion/emotion_108";
import { Emotion109Widget } from "./emotion/emotion_109";
import { Emotion110Widget } from "./emotion/emotion_110";
import { Emotion111Widget } from "./emotion/emotion_111";
import { Emotion112Widget } from "./emotion/emotion_112";
import { Emotion113Widget } from "./emotion/emotion_113";
import { Emotion114Widget } from "./emotion/emotion_114";
import { Emotion115Widget } from "./emotion/emotion_115";
import { Emotion116Widget } from "./emotion/emotion_116";
import { Emotion117Widget } from "./emotion/emotion_117";
import { Emotion118Widget } from "./emotion/emotion_118";
import { Emotion119Widget } from "./emotion/emotion_119";
import { Emotion120Widget } from "./emotion/emotion_120";
import { Emotion121Widget } from "./emotion/emotion_121";
import { Emotion122Widget } from "./emotion/emotion_122";
import { Emotion123Widget } from "./emotion/emotion_123";
import { Emotion124Widget } from "./emotion/emotion_124";
import { Emotion125Widget } from "./emotion/emotion_125";
import { Emotion126Widget } from "./emotion/emotion_126";
import { Emotion127Widget } from "./emotion/emotion_127";
import { Emotion128Widget } from "./emotion/emotion_128";
import { Emotion129Widget } from "./emotion/emotion_129";
import { Emotion130Widget } from "./emotion/emotion_130";
import { Emotion131Widget } from "./emotion/emotion_131";
import { Emotion132Widget } from "./emotion/emotion_132";
import { Emotion133Widget } from "./emotion/emotion_133";
import { Emotion134Widget } from "./emotion/emotion_134";
import { Emotion135Widget } from "./emotion/emotion_135";
import { Emotion136Widget } from "./emotion/emotion_136";
import { Emotion137Widget } from "./emotion/emotion_137";
import { Emotion138Widget } from "./emotion/emotion_138";
import { Emotion139Widget } from "./emotion/emotion_139";
import { Emotion140Widget } from "./emotion/emotion_140";
import { Emotion141Widget } from "./emotion/emotion_141";
import { Emotion142Widget } from "./emotion/emotion_142";
import { Emotion143Widget } from "./emotion/emotion_143";
import { Emotion144Widget } from "./emotion/emotion_144";
import { Emotion145Widget } from "./emotion/emotion_145";
import { Emotion146Widget } from "./emotion/emotion_146";
import { Emotion147Widget } from "./emotion/emotion_147";
import { Emotion148Widget } from "./emotion/emotion_148";
import { Emotion149Widget } from "./emotion/emotion_149";
import { Emotion150Widget } from "./emotion/emotion_150";
import { Emotion151Widget } from "./emotion/emotion_151";
import { Emotion152Widget } from "./emotion/emotion_152";
import { Emotion153Widget } from "./emotion/emotion_153";
import { Emotion154Widget } from "./emotion/emotion_154";
import { Emotion155Widget } from "./emotion/emotion_155";
import { Emotion156Widget } from "./emotion/emotion_156";
import { Emotion157Widget } from "./emotion/emotion_157";
import { Emotion158Widget } from "./emotion/emotion_158";
import { Emotion159Widget } from "./emotion/emotion_159";
import { Emotion160Widget } from "./emotion/emotion_160";
import { Emotion161Widget } from "./emotion/emotion_161";
import { Emotion162Widget } from "./emotion/emotion_162";
import { Emotion163Widget } from "./emotion/emotion_163";
import { Emotion164Widget } from "./emotion/emotion_164";
import { Emotion165Widget } from "./emotion/emotion_165";
import { Emotion166Widget } from "./emotion/emotion_166";
import { Emotion167Widget } from "./emotion/emotion_167";
import { Emotion168Widget } from "./emotion/emotion_168";
import { Emotion169Widget } from "./emotion/emotion_169";
import { Emotion170Widget } from "./emotion/emotion_170";
import { Emotion171Widget } from "./emotion/emotion_171";
import { Emotion172Widget } from "./emotion/emotion_172";
import { Emotion173Widget } from "./emotion/emotion_173";
import { Emotion174Widget } from "./emotion/emotion_174";
import { Emotion175Widget } from "./emotion/emotion_175";
import { Emotion176Widget } from "./emotion/emotion_176";
import { Emotion177Widget } from "./emotion/emotion_177";
import { Emotion178Widget } from "./emotion/emotion_178";
import { Emotion179Widget } from "./emotion/emotion_179";
import { Emotion180Widget } from "./emotion/emotion_180";
import { Emotion181Widget } from "./emotion/emotion_181";
import { Emotion182Widget } from "./emotion/emotion_182";
import { Emotion183Widget } from "./emotion/emotion_183";
import { Emotion184Widget } from "./emotion/emotion_184";
import { Emotion185Widget } from "./emotion/emotion_185";
import { Emotion186Widget } from "./emotion/emotion_186";
import { Emotion187Widget } from "./emotion/emotion_187";
import { Emotion188Widget } from "./emotion/emotion_188";
import { Emotion189Widget } from "./emotion/emotion_189";
import { Emotion190Widget } from "./emotion/emotion_190";
import { Emotion191Widget } from "./emotion/emotion_191";
import { Emotion192Widget } from "./emotion/emotion_192";
import { Emotion193Widget } from "./emotion/emotion_193";
import { Emotion194Widget } from "./emotion/emotion_194";
import { Emotion195Widget } from "./emotion/emotion_195";
import { Emotion196Widget } from "./emotion/emotion_196";
import { Emotion197Widget } from "./emotion/emotion_197";
import { Emotion198Widget } from "./emotion/emotion_198";
import { Emotion199Widget } from "./emotion/emotion_199";
import { Emotion200Widget } from "./emotion/emotion_200";
import { Emotion201Widget } from "./emotion/emotion_201";
import { Emotion202Widget } from "./emotion/emotion_202";
import { Emotion203Widget } from "./emotion/emotion_203";
import { Emotion204Widget } from "./emotion/emotion_204";

import { Journal100Widget } from "./journal/journal_100";
import { Journal101Widget } from "./journal/journal_101";
import { Journal102Widget } from "./journal/journal_102";
import { Journal103Widget } from "./journal/journal_103";
import { Journal104Widget } from "./journal/journal_104";
import { Journal105Widget } from "./journal/journal_105";
import { Journal106Widget } from "./journal/journal_106";
import { Journal107Widget } from "./journal/journal_107";
import { Journal108Widget } from "./journal/journal_108";
import { Journal109Widget } from "./journal/journal_109";
import { Journal110Widget } from "./journal/journal_110";
import { Journal111Widget } from "./journal/journal_111";
import { Journal112Widget } from "./journal/journal_112";
import { Journal113Widget } from "./journal/journal_113";
import { Journal114Widget } from "./journal/journal_114";
import { Journal115Widget } from "./journal/journal_115";
import { Journal116Widget } from "./journal/journal_116";
import { Journal117Widget } from "./journal/journal_117";
import { Journal118Widget } from "./journal/journal_118";
import { Journal119Widget } from "./journal/journal_119";
import { Journal120Widget } from "./journal/journal_120";
import { Journal121Widget } from "./journal/journal_121";
import { Journal122Widget } from "./journal/journal_122";
import { Journal123Widget } from "./journal/journal_123";
import { Journal124Widget } from "./journal/journal_124";
import { Journal125Widget } from "./journal/journal_125";
import { Journal126Widget } from "./journal/journal_126";
import { Journal127Widget } from "./journal/journal_127";
import { Journal128Widget } from "./journal/journal_128";
import { Journal129Widget } from "./journal/journal_129";
import { Journal130Widget } from "./journal/journal_130";
import { Journal131Widget } from "./journal/journal_131";
import { Journal132Widget } from "./journal/journal_132";
import { Journal133Widget } from "./journal/journal_133";
import { Journal134Widget } from "./journal/journal_134";
import { Journal135Widget } from "./journal/journal_135";
import { Journal136Widget } from "./journal/journal_136";
import { Journal137Widget } from "./journal/journal_137";
import { Journal138Widget } from "./journal/journal_138";
import { Journal139Widget } from "./journal/journal_139";
import { Journal140Widget } from "./journal/journal_140";
import { Journal141Widget } from "./journal/journal_141";
import { Journal142Widget } from "./journal/journal_142";
import { Journal143Widget } from "./journal/journal_143";
import { Journal144Widget } from "./journal/journal_144";
import { Journal145Widget } from "./journal/journal_145";
import { Journal146Widget } from "./journal/journal_146";
import { Journal147Widget } from "./journal/journal_147";
import { Journal148Widget } from "./journal/journal_148";
import { Journal149Widget } from "./journal/journal_149";
import { Journal150Widget } from "./journal/journal_150";
import { Journal151Widget } from "./journal/journal_151";
import { Journal152Widget } from "./journal/journal_152";
import { Journal153Widget } from "./journal/journal_153";
import { Journal154Widget } from "./journal/journal_154";
import { Journal155Widget } from "./journal/journal_155";
import { Journal156Widget } from "./journal/journal_156";
import { Journal157Widget } from "./journal/journal_157";
import { Journal158Widget } from "./journal/journal_158";
import { Journal159Widget } from "./journal/journal_159";
import { Journal160Widget } from "./journal/journal_160";
import { Journal161Widget } from "./journal/journal_161";
import { Journal162Widget } from "./journal/journal_162";
import { Journal163Widget } from "./journal/journal_163";
import { Journal164Widget } from "./journal/journal_164";
import { Journal165Widget } from "./journal/journal_165";
import { Journal166Widget } from "./journal/journal_166";
import { Journal167Widget } from "./journal/journal_167";
import { Journal168Widget } from "./journal/journal_168";
import { Journal169Widget } from "./journal/journal_169";
import { Journal170Widget } from "./journal/journal_170";
import { Journal171Widget } from "./journal/journal_171";
import { Journal172Widget } from "./journal/journal_172";
import { Journal173Widget } from "./journal/journal_173";
import { Journal174Widget } from "./journal/journal_174";
import { Journal175Widget } from "./journal/journal_175";
import { Journal176Widget } from "./journal/journal_176";
import { Journal177Widget } from "./journal/journal_177";
import { Journal178Widget } from "./journal/journal_178";
import { Journal179Widget } from "./journal/journal_179";
import { Journal180Widget } from "./journal/journal_180";
import { Journal181Widget } from "./journal/journal_181";
import { Journal182Widget } from "./journal/journal_182";
import { Journal183Widget } from "./journal/journal_183";
import { Journal184Widget } from "./journal/journal_184";
import { Journal185Widget } from "./journal/journal_185";
import { Journal186Widget } from "./journal/journal_186";
import { Journal187Widget } from "./journal/journal_187";
import { Journal188Widget } from "./journal/journal_188";
import { Journal189Widget } from "./journal/journal_189";
import { Journal190Widget } from "./journal/journal_190";
import { Journal191Widget } from "./journal/journal_191";
import { Journal192Widget } from "./journal/journal_192";
import { Journal193Widget } from "./journal/journal_193";
import { Journal194Widget } from "./journal/journal_194";
import { Journal195Widget } from "./journal/journal_195";
import { Journal196Widget } from "./journal/journal_196";
import { Journal197Widget } from "./journal/journal_197";
import { Journal198Widget } from "./journal/journal_198";
import { Journal199Widget } from "./journal/journal_199";
import { Journal200Widget } from "./journal/journal_200";
import { Journal201Widget } from "./journal/journal_201";
import { Journal202Widget } from "./journal/journal_202";
import { Journal203Widget } from "./journal/journal_203";
import { Journal204Widget } from "./journal/journal_204";

import { Inquiry100Widget } from "./inquiry/inquiry_100";
import { Inquiry101Widget } from "./inquiry/inquiry_101";
import { Inquiry102Widget } from "./inquiry/inquiry_102";
import { Inquiry103Widget } from "./inquiry/inquiry_103";
import { Inquiry104Widget } from "./inquiry/inquiry_104";
import { Inquiry105Widget } from "./inquiry/inquiry_105";
import { Inquiry106Widget } from "./inquiry/inquiry_106";
import { Inquiry107Widget } from "./inquiry/inquiry_107";
import { Inquiry108Widget } from "./inquiry/inquiry_108";
import { Inquiry109Widget } from "./inquiry/inquiry_109";
import { Inquiry110Widget } from "./inquiry/inquiry_110";
import { Inquiry111Widget } from "./inquiry/inquiry_111";
import { Inquiry112Widget } from "./inquiry/inquiry_112";
import { Inquiry113Widget } from "./inquiry/inquiry_113";
import { Inquiry114Widget } from "./inquiry/inquiry_114";
import { Inquiry115Widget } from "./inquiry/inquiry_115";
import { Inquiry116Widget } from "./inquiry/inquiry_116";
import { Inquiry117Widget } from "./inquiry/inquiry_117";
import { Inquiry118Widget } from "./inquiry/inquiry_118";
import { Inquiry119Widget } from "./inquiry/inquiry_119";
import { Inquiry120Widget } from "./inquiry/inquiry_120";
import { Inquiry121Widget } from "./inquiry/inquiry_121";
import { Inquiry122Widget } from "./inquiry/inquiry_122";
import { Inquiry123Widget } from "./inquiry/inquiry_123";
import { Inquiry124Widget } from "./inquiry/inquiry_124";
import { Inquiry125Widget } from "./inquiry/inquiry_125";
import { Inquiry126Widget } from "./inquiry/inquiry_126";
import { Inquiry127Widget } from "./inquiry/inquiry_127";
import { Inquiry128Widget } from "./inquiry/inquiry_128";
import { Inquiry129Widget } from "./inquiry/inquiry_129";
import { Inquiry130Widget } from "./inquiry/inquiry_130";
import { Inquiry131Widget } from "./inquiry/inquiry_131";
import { Inquiry132Widget } from "./inquiry/inquiry_132";
import { Inquiry133Widget } from "./inquiry/inquiry_133";
import { Inquiry134Widget } from "./inquiry/inquiry_134";
import { Inquiry135Widget } from "./inquiry/inquiry_135";
import { Inquiry136Widget } from "./inquiry/inquiry_136";
import { Inquiry137Widget } from "./inquiry/inquiry_137";
import { Inquiry138Widget } from "./inquiry/inquiry_138";
import { Inquiry139Widget } from "./inquiry/inquiry_139";
import { Inquiry140Widget } from "./inquiry/inquiry_140";
import { Inquiry141Widget } from "./inquiry/inquiry_141";
import { Inquiry142Widget } from "./inquiry/inquiry_142";
import { Inquiry143Widget } from "./inquiry/inquiry_143";
import { Inquiry144Widget } from "./inquiry/inquiry_144";
import { Inquiry145Widget } from "./inquiry/inquiry_145";
import { Inquiry146Widget } from "./inquiry/inquiry_146";
import { Inquiry147Widget } from "./inquiry/inquiry_147";
import { Inquiry148Widget } from "./inquiry/inquiry_148";
import { Inquiry149Widget } from "./inquiry/inquiry_149";
import { Inquiry150Widget } from "./inquiry/inquiry_150";
import { Inquiry151Widget } from "./inquiry/inquiry_151";
import { Inquiry152Widget } from "./inquiry/inquiry_152";
import { Inquiry153Widget } from "./inquiry/inquiry_153";
import { Inquiry154Widget } from "./inquiry/inquiry_154";
import { Inquiry155Widget } from "./inquiry/inquiry_155";
import { Inquiry156Widget } from "./inquiry/inquiry_156";
import { Inquiry157Widget } from "./inquiry/inquiry_157";
import { Inquiry158Widget } from "./inquiry/inquiry_158";
import { Inquiry159Widget } from "./inquiry/inquiry_159";
import { Inquiry160Widget } from "./inquiry/inquiry_160";
import { Inquiry161Widget } from "./inquiry/inquiry_161";
import { Inquiry162Widget } from "./inquiry/inquiry_162";
import { Inquiry163Widget } from "./inquiry/inquiry_163";
import { Inquiry164Widget } from "./inquiry/inquiry_164";
import { Inquiry165Widget } from "./inquiry/inquiry_165";
import { Inquiry166Widget } from "./inquiry/inquiry_166";
import { Inquiry167Widget } from "./inquiry/inquiry_167";
import { Inquiry168Widget } from "./inquiry/inquiry_168";
import { Inquiry169Widget } from "./inquiry/inquiry_169";
import { Inquiry170Widget } from "./inquiry/inquiry_170";
import { Inquiry171Widget } from "./inquiry/inquiry_171";
import { Inquiry172Widget } from "./inquiry/inquiry_172";
import { Inquiry173Widget } from "./inquiry/inquiry_173";
import { Inquiry174Widget } from "./inquiry/inquiry_174";
import { Inquiry175Widget } from "./inquiry/inquiry_175";
import { Inquiry176Widget } from "./inquiry/inquiry_176";
import { Inquiry177Widget } from "./inquiry/inquiry_177";
import { Inquiry178Widget } from "./inquiry/inquiry_178";
import { Inquiry179Widget } from "./inquiry/inquiry_179";
import { Inquiry180Widget } from "./inquiry/inquiry_180";
import { Inquiry181Widget } from "./inquiry/inquiry_181";
import { Inquiry182Widget } from "./inquiry/inquiry_182";
import { Inquiry183Widget } from "./inquiry/inquiry_183";
import { Inquiry184Widget } from "./inquiry/inquiry_184";
import { Inquiry185Widget } from "./inquiry/inquiry_185";
import { Inquiry186Widget } from "./inquiry/inquiry_186";
import { Inquiry187Widget } from "./inquiry/inquiry_187";
import { Inquiry188Widget } from "./inquiry/inquiry_188";
import { Inquiry189Widget } from "./inquiry/inquiry_189";
import { Inquiry190Widget } from "./inquiry/inquiry_190";
import { Inquiry191Widget } from "./inquiry/inquiry_191";
import { Inquiry192Widget } from "./inquiry/inquiry_192";
import { Inquiry193Widget } from "./inquiry/inquiry_193";
import { Inquiry194Widget } from "./inquiry/inquiry_194";
import { Inquiry195Widget } from "./inquiry/inquiry_195";
import { Inquiry196Widget } from "./inquiry/inquiry_196";
import { Inquiry197Widget } from "./inquiry/inquiry_197";
import { Inquiry198Widget } from "./inquiry/inquiry_198";
import { Inquiry199Widget } from "./inquiry/inquiry_199";
import { Inquiry200Widget } from "./inquiry/inquiry_200";
import { Inquiry201Widget } from "./inquiry/inquiry_201";
import { Inquiry202Widget } from "./inquiry/inquiry_202";
import { Inquiry203Widget } from "./inquiry/inquiry_203";
import { Inquiry204Widget } from "./inquiry/inquiry_204";

import { Wisdom100Widget } from "./wisdom/wisdom_100";
import { Wisdom101Widget } from "./wisdom/wisdom_101";
import { Wisdom102Widget } from "./wisdom/wisdom_102";
import { Wisdom103Widget } from "./wisdom/wisdom_103";
import { Wisdom104Widget } from "./wisdom/wisdom_104";
import { Wisdom105Widget } from "./wisdom/wisdom_105";
import { Wisdom106Widget } from "./wisdom/wisdom_106";
import { Wisdom107Widget } from "./wisdom/wisdom_107";
import { Wisdom108Widget } from "./wisdom/wisdom_108";
import { Wisdom109Widget } from "./wisdom/wisdom_109";
import { Wisdom110Widget } from "./wisdom/wisdom_110";
import { Wisdom111Widget } from "./wisdom/wisdom_111";
import { Wisdom112Widget } from "./wisdom/wisdom_112";
import { Wisdom113Widget } from "./wisdom/wisdom_113";
import { Wisdom114Widget } from "./wisdom/wisdom_114";
import { Wisdom115Widget } from "./wisdom/wisdom_115";
import { Wisdom116Widget } from "./wisdom/wisdom_116";
import { Wisdom117Widget } from "./wisdom/wisdom_117";
import { Wisdom118Widget } from "./wisdom/wisdom_118";
import { Wisdom119Widget } from "./wisdom/wisdom_119";
import { Wisdom120Widget } from "./wisdom/wisdom_120";
import { Wisdom121Widget } from "./wisdom/wisdom_121";
import { Wisdom122Widget } from "./wisdom/wisdom_122";
import { Wisdom123Widget } from "./wisdom/wisdom_123";
import { Wisdom124Widget } from "./wisdom/wisdom_124";
import { Wisdom125Widget } from "./wisdom/wisdom_125";
import { Wisdom126Widget } from "./wisdom/wisdom_126";
import { Wisdom127Widget } from "./wisdom/wisdom_127";
import { Wisdom128Widget } from "./wisdom/wisdom_128";
import { Wisdom129Widget } from "./wisdom/wisdom_129";
import { Wisdom130Widget } from "./wisdom/wisdom_130";
import { Wisdom131Widget } from "./wisdom/wisdom_131";
import { Wisdom132Widget } from "./wisdom/wisdom_132";
import { Wisdom133Widget } from "./wisdom/wisdom_133";
import { Wisdom134Widget } from "./wisdom/wisdom_134";
import { Wisdom135Widget } from "./wisdom/wisdom_135";
import { Wisdom136Widget } from "./wisdom/wisdom_136";
import { Wisdom137Widget } from "./wisdom/wisdom_137";
import { Wisdom138Widget } from "./wisdom/wisdom_138";
import { Wisdom139Widget } from "./wisdom/wisdom_139";
import { Wisdom140Widget } from "./wisdom/wisdom_140";
import { Wisdom141Widget } from "./wisdom/wisdom_141";
import { Wisdom142Widget } from "./wisdom/wisdom_142";
import { Wisdom143Widget } from "./wisdom/wisdom_143";
import { Wisdom144Widget } from "./wisdom/wisdom_144";
import { Wisdom145Widget } from "./wisdom/wisdom_145";
import { Wisdom146Widget } from "./wisdom/wisdom_146";
import { Wisdom147Widget } from "./wisdom/wisdom_147";
import { Wisdom148Widget } from "./wisdom/wisdom_148";
import { Wisdom149Widget } from "./wisdom/wisdom_149";
import { Wisdom150Widget } from "./wisdom/wisdom_150";
import { Wisdom151Widget } from "./wisdom/wisdom_151";
import { Wisdom152Widget } from "./wisdom/wisdom_152";
import { Wisdom153Widget } from "./wisdom/wisdom_153";
import { Wisdom154Widget } from "./wisdom/wisdom_154";
import { Wisdom155Widget } from "./wisdom/wisdom_155";
import { Wisdom156Widget } from "./wisdom/wisdom_156";
import { Wisdom157Widget } from "./wisdom/wisdom_157";
import { Wisdom158Widget } from "./wisdom/wisdom_158";
import { Wisdom159Widget } from "./wisdom/wisdom_159";
import { Wisdom160Widget } from "./wisdom/wisdom_160";
import { Wisdom161Widget } from "./wisdom/wisdom_161";
import { Wisdom162Widget } from "./wisdom/wisdom_162";
import { Wisdom163Widget } from "./wisdom/wisdom_163";
import { Wisdom164Widget } from "./wisdom/wisdom_164";
import { Wisdom165Widget } from "./wisdom/wisdom_165";
import { Wisdom166Widget } from "./wisdom/wisdom_166";
import { Wisdom167Widget } from "./wisdom/wisdom_167";
import { Wisdom168Widget } from "./wisdom/wisdom_168";
import { Wisdom169Widget } from "./wisdom/wisdom_169";
import { Wisdom170Widget } from "./wisdom/wisdom_170";
import { Wisdom171Widget } from "./wisdom/wisdom_171";
import { Wisdom172Widget } from "./wisdom/wisdom_172";
import { Wisdom173Widget } from "./wisdom/wisdom_173";
import { Wisdom174Widget } from "./wisdom/wisdom_174";
import { Wisdom175Widget } from "./wisdom/wisdom_175";
import { Wisdom176Widget } from "./wisdom/wisdom_176";
import { Wisdom177Widget } from "./wisdom/wisdom_177";
import { Wisdom178Widget } from "./wisdom/wisdom_178";
import { Wisdom179Widget } from "./wisdom/wisdom_179";
import { Wisdom180Widget } from "./wisdom/wisdom_180";
import { Wisdom181Widget } from "./wisdom/wisdom_181";
import { Wisdom182Widget } from "./wisdom/wisdom_182";
import { Wisdom183Widget } from "./wisdom/wisdom_183";
import { Wisdom184Widget } from "./wisdom/wisdom_184";
import { Wisdom185Widget } from "./wisdom/wisdom_185";
import { Wisdom186Widget } from "./wisdom/wisdom_186";
import { Wisdom187Widget } from "./wisdom/wisdom_187";
import { Wisdom188Widget } from "./wisdom/wisdom_188";
import { Wisdom189Widget } from "./wisdom/wisdom_189";
import { Wisdom190Widget } from "./wisdom/wisdom_190";
import { Wisdom191Widget } from "./wisdom/wisdom_191";
import { Wisdom192Widget } from "./wisdom/wisdom_192";
import { Wisdom193Widget } from "./wisdom/wisdom_193";
import { Wisdom194Widget } from "./wisdom/wisdom_194";
import { Wisdom195Widget } from "./wisdom/wisdom_195";
import { Wisdom196Widget } from "./wisdom/wisdom_196";
import { Wisdom197Widget } from "./wisdom/wisdom_197";
import { Wisdom198Widget } from "./wisdom/wisdom_198";
import { Wisdom199Widget } from "./wisdom/wisdom_199";
import { Wisdom200Widget } from "./wisdom/wisdom_200";
import { Wisdom201Widget } from "./wisdom/wisdom_201";
import { Wisdom202Widget } from "./wisdom/wisdom_202";
import { Wisdom203Widget } from "./wisdom/wisdom_203";
import { Wisdom204Widget } from "./wisdom/wisdom_204";

import { Devotion100Widget } from "./devotion/devotion_100";
import { Devotion101Widget } from "./devotion/devotion_101";
import { Devotion102Widget } from "./devotion/devotion_102";
import { Devotion103Widget } from "./devotion/devotion_103";
import { Devotion104Widget } from "./devotion/devotion_104";
import { Devotion105Widget } from "./devotion/devotion_105";
import { Devotion106Widget } from "./devotion/devotion_106";
import { Devotion107Widget } from "./devotion/devotion_107";
import { Devotion108Widget } from "./devotion/devotion_108";
import { Devotion109Widget } from "./devotion/devotion_109";
import { Devotion110Widget } from "./devotion/devotion_110";
import { Devotion111Widget } from "./devotion/devotion_111";
import { Devotion112Widget } from "./devotion/devotion_112";
import { Devotion113Widget } from "./devotion/devotion_113";
import { Devotion114Widget } from "./devotion/devotion_114";
import { Devotion115Widget } from "./devotion/devotion_115";
import { Devotion116Widget } from "./devotion/devotion_116";
import { Devotion117Widget } from "./devotion/devotion_117";
import { Devotion118Widget } from "./devotion/devotion_118";
import { Devotion119Widget } from "./devotion/devotion_119";
import { Devotion120Widget } from "./devotion/devotion_120";
import { Devotion121Widget } from "./devotion/devotion_121";
import { Devotion122Widget } from "./devotion/devotion_122";
import { Devotion123Widget } from "./devotion/devotion_123";
import { Devotion124Widget } from "./devotion/devotion_124";
import { Devotion125Widget } from "./devotion/devotion_125";
import { Devotion126Widget } from "./devotion/devotion_126";
import { Devotion127Widget } from "./devotion/devotion_127";
import { Devotion128Widget } from "./devotion/devotion_128";
import { Devotion129Widget } from "./devotion/devotion_129";
import { Devotion130Widget } from "./devotion/devotion_130";
import { Devotion131Widget } from "./devotion/devotion_131";
import { Devotion132Widget } from "./devotion/devotion_132";
import { Devotion133Widget } from "./devotion/devotion_133";
import { Devotion134Widget } from "./devotion/devotion_134";
import { Devotion135Widget } from "./devotion/devotion_135";
import { Devotion136Widget } from "./devotion/devotion_136";
import { Devotion137Widget } from "./devotion/devotion_137";
import { Devotion138Widget } from "./devotion/devotion_138";
import { Devotion139Widget } from "./devotion/devotion_139";
import { Devotion140Widget } from "./devotion/devotion_140";
import { Devotion141Widget } from "./devotion/devotion_141";
import { Devotion142Widget } from "./devotion/devotion_142";
import { Devotion143Widget } from "./devotion/devotion_143";
import { Devotion144Widget } from "./devotion/devotion_144";
import { Devotion145Widget } from "./devotion/devotion_145";
import { Devotion146Widget } from "./devotion/devotion_146";
import { Devotion147Widget } from "./devotion/devotion_147";
import { Devotion148Widget } from "./devotion/devotion_148";
import { Devotion149Widget } from "./devotion/devotion_149";
import { Devotion150Widget } from "./devotion/devotion_150";
import { Devotion151Widget } from "./devotion/devotion_151";
import { Devotion152Widget } from "./devotion/devotion_152";
import { Devotion153Widget } from "./devotion/devotion_153";
import { Devotion154Widget } from "./devotion/devotion_154";
import { Devotion155Widget } from "./devotion/devotion_155";
import { Devotion156Widget } from "./devotion/devotion_156";
import { Devotion157Widget } from "./devotion/devotion_157";
import { Devotion158Widget } from "./devotion/devotion_158";
import { Devotion159Widget } from "./devotion/devotion_159";
import { Devotion160Widget } from "./devotion/devotion_160";
import { Devotion161Widget } from "./devotion/devotion_161";
import { Devotion162Widget } from "./devotion/devotion_162";
import { Devotion163Widget } from "./devotion/devotion_163";
import { Devotion164Widget } from "./devotion/devotion_164";
import { Devotion165Widget } from "./devotion/devotion_165";
import { Devotion166Widget } from "./devotion/devotion_166";
import { Devotion167Widget } from "./devotion/devotion_167";
import { Devotion168Widget } from "./devotion/devotion_168";
import { Devotion169Widget } from "./devotion/devotion_169";
import { Devotion170Widget } from "./devotion/devotion_170";
import { Devotion171Widget } from "./devotion/devotion_171";
import { Devotion172Widget } from "./devotion/devotion_172";
import { Devotion173Widget } from "./devotion/devotion_173";
import { Devotion174Widget } from "./devotion/devotion_174";
import { Devotion175Widget } from "./devotion/devotion_175";
import { Devotion176Widget } from "./devotion/devotion_176";
import { Devotion177Widget } from "./devotion/devotion_177";
import { Devotion178Widget } from "./devotion/devotion_178";
import { Devotion179Widget } from "./devotion/devotion_179";
import { Devotion180Widget } from "./devotion/devotion_180";
import { Devotion181Widget } from "./devotion/devotion_181";
import { Devotion182Widget } from "./devotion/devotion_182";
import { Devotion183Widget } from "./devotion/devotion_183";
import { Devotion184Widget } from "./devotion/devotion_184";
import { Devotion185Widget } from "./devotion/devotion_185";
import { Devotion186Widget } from "./devotion/devotion_186";
import { Devotion187Widget } from "./devotion/devotion_187";
import { Devotion188Widget } from "./devotion/devotion_188";
import { Devotion189Widget } from "./devotion/devotion_189";
import { Devotion190Widget } from "./devotion/devotion_190";
import { Devotion191Widget } from "./devotion/devotion_191";
import { Devotion192Widget } from "./devotion/devotion_192";
import { Devotion193Widget } from "./devotion/devotion_193";
import { Devotion194Widget } from "./devotion/devotion_194";
import { Devotion195Widget } from "./devotion/devotion_195";
import { Devotion196Widget } from "./devotion/devotion_196";
import { Devotion197Widget } from "./devotion/devotion_197";
import { Devotion198Widget } from "./devotion/devotion_198";
import { Devotion199Widget } from "./devotion/devotion_199";
import { Devotion200Widget } from "./devotion/devotion_200";
import { Devotion201Widget } from "./devotion/devotion_201";
import { Devotion202Widget } from "./devotion/devotion_202";
import { Devotion203Widget } from "./devotion/devotion_203";
import { Devotion204Widget } from "./devotion/devotion_204";

import { Relational100Widget } from "./relational/relational_100";
import { Relational101Widget } from "./relational/relational_101";
import { Relational102Widget } from "./relational/relational_102";
import { Relational103Widget } from "./relational/relational_103";
import { Relational104Widget } from "./relational/relational_104";
import { Relational105Widget } from "./relational/relational_105";
import { Relational106Widget } from "./relational/relational_106";
import { Relational107Widget } from "./relational/relational_107";
import { Relational108Widget } from "./relational/relational_108";
import { Relational109Widget } from "./relational/relational_109";
import { Relational110Widget } from "./relational/relational_110";
import { Relational111Widget } from "./relational/relational_111";
import { Relational112Widget } from "./relational/relational_112";
import { Relational113Widget } from "./relational/relational_113";
import { Relational114Widget } from "./relational/relational_114";
import { Relational115Widget } from "./relational/relational_115";
import { Relational116Widget } from "./relational/relational_116";
import { Relational117Widget } from "./relational/relational_117";
import { Relational118Widget } from "./relational/relational_118";
import { Relational119Widget } from "./relational/relational_119";
import { Relational120Widget } from "./relational/relational_120";
import { Relational121Widget } from "./relational/relational_121";
import { Relational122Widget } from "./relational/relational_122";
import { Relational123Widget } from "./relational/relational_123";
import { Relational124Widget } from "./relational/relational_124";
import { Relational125Widget } from "./relational/relational_125";
import { Relational126Widget } from "./relational/relational_126";
import { Relational127Widget } from "./relational/relational_127";
import { Relational128Widget } from "./relational/relational_128";
import { Relational129Widget } from "./relational/relational_129";
import { Relational130Widget } from "./relational/relational_130";
import { Relational131Widget } from "./relational/relational_131";
import { Relational132Widget } from "./relational/relational_132";
import { Relational133Widget } from "./relational/relational_133";
import { Relational134Widget } from "./relational/relational_134";
import { Relational135Widget } from "./relational/relational_135";
import { Relational136Widget } from "./relational/relational_136";
import { Relational137Widget } from "./relational/relational_137";
import { Relational138Widget } from "./relational/relational_138";
import { Relational139Widget } from "./relational/relational_139";
import { Relational140Widget } from "./relational/relational_140";
import { Relational141Widget } from "./relational/relational_141";
import { Relational142Widget } from "./relational/relational_142";
import { Relational143Widget } from "./relational/relational_143";
import { Relational144Widget } from "./relational/relational_144";
import { Relational145Widget } from "./relational/relational_145";
import { Relational146Widget } from "./relational/relational_146";
import { Relational147Widget } from "./relational/relational_147";
import { Relational148Widget } from "./relational/relational_148";
import { Relational149Widget } from "./relational/relational_149";
import { Relational150Widget } from "./relational/relational_150";
import { Relational151Widget } from "./relational/relational_151";
import { Relational152Widget } from "./relational/relational_152";
import { Relational153Widget } from "./relational/relational_153";
import { Relational154Widget } from "./relational/relational_154";
import { Relational155Widget } from "./relational/relational_155";
import { Relational156Widget } from "./relational/relational_156";
import { Relational157Widget } from "./relational/relational_157";
import { Relational158Widget } from "./relational/relational_158";
import { Relational159Widget } from "./relational/relational_159";
import { Relational160Widget } from "./relational/relational_160";
import { Relational161Widget } from "./relational/relational_161";
import { Relational162Widget } from "./relational/relational_162";
import { Relational163Widget } from "./relational/relational_163";
import { Relational164Widget } from "./relational/relational_164";
import { Relational165Widget } from "./relational/relational_165";
import { Relational166Widget } from "./relational/relational_166";
import { Relational167Widget } from "./relational/relational_167";
import { Relational168Widget } from "./relational/relational_168";
import { Relational169Widget } from "./relational/relational_169";
import { Relational170Widget } from "./relational/relational_170";
import { Relational171Widget } from "./relational/relational_171";
import { Relational172Widget } from "./relational/relational_172";
import { Relational173Widget } from "./relational/relational_173";
import { Relational174Widget } from "./relational/relational_174";
import { Relational175Widget } from "./relational/relational_175";
import { Relational176Widget } from "./relational/relational_176";
import { Relational177Widget } from "./relational/relational_177";
import { Relational178Widget } from "./relational/relational_178";
import { Relational179Widget } from "./relational/relational_179";
import { Relational180Widget } from "./relational/relational_180";
import { Relational181Widget } from "./relational/relational_181";
import { Relational182Widget } from "./relational/relational_182";
import { Relational183Widget } from "./relational/relational_183";
import { Relational184Widget } from "./relational/relational_184";
import { Relational185Widget } from "./relational/relational_185";
import { Relational186Widget } from "./relational/relational_186";
import { Relational187Widget } from "./relational/relational_187";
import { Relational188Widget } from "./relational/relational_188";
import { Relational189Widget } from "./relational/relational_189";
import { Relational190Widget } from "./relational/relational_190";
import { Relational191Widget } from "./relational/relational_191";
import { Relational192Widget } from "./relational/relational_192";
import { Relational193Widget } from "./relational/relational_193";
import { Relational194Widget } from "./relational/relational_194";
import { Relational195Widget } from "./relational/relational_195";
import { Relational196Widget } from "./relational/relational_196";
import { Relational197Widget } from "./relational/relational_197";
import { Relational198Widget } from "./relational/relational_198";
import { Relational199Widget } from "./relational/relational_199";
import { Relational200Widget } from "./relational/relational_200";
import { Relational201Widget } from "./relational/relational_201";
import { Relational202Widget } from "./relational/relational_202";
import { Relational203Widget } from "./relational/relational_203";
import { Relational204Widget } from "./relational/relational_204";

import { Behavior100Widget } from "./behavior/behavior_100";
import { Behavior101Widget } from "./behavior/behavior_101";
import { Behavior102Widget } from "./behavior/behavior_102";
import { Behavior103Widget } from "./behavior/behavior_103";
import { Behavior104Widget } from "./behavior/behavior_104";
import { Behavior105Widget } from "./behavior/behavior_105";
import { Behavior106Widget } from "./behavior/behavior_106";
import { Behavior107Widget } from "./behavior/behavior_107";
import { Behavior108Widget } from "./behavior/behavior_108";
import { Behavior109Widget } from "./behavior/behavior_109";
import { Behavior110Widget } from "./behavior/behavior_110";
import { Behavior111Widget } from "./behavior/behavior_111";
import { Behavior112Widget } from "./behavior/behavior_112";
import { Behavior113Widget } from "./behavior/behavior_113";
import { Behavior114Widget } from "./behavior/behavior_114";
import { Behavior115Widget } from "./behavior/behavior_115";
import { Behavior116Widget } from "./behavior/behavior_116";
import { Behavior117Widget } from "./behavior/behavior_117";
import { Behavior118Widget } from "./behavior/behavior_118";
import { Behavior119Widget } from "./behavior/behavior_119";
import { Behavior120Widget } from "./behavior/behavior_120";
import { Behavior121Widget } from "./behavior/behavior_121";
import { Behavior122Widget } from "./behavior/behavior_122";
import { Behavior123Widget } from "./behavior/behavior_123";
import { Behavior124Widget } from "./behavior/behavior_124";
import { Behavior125Widget } from "./behavior/behavior_125";
import { Behavior126Widget } from "./behavior/behavior_126";
import { Behavior127Widget } from "./behavior/behavior_127";
import { Behavior128Widget } from "./behavior/behavior_128";
import { Behavior129Widget } from "./behavior/behavior_129";
import { Behavior130Widget } from "./behavior/behavior_130";
import { Behavior131Widget } from "./behavior/behavior_131";
import { Behavior132Widget } from "./behavior/behavior_132";
import { Behavior133Widget } from "./behavior/behavior_133";
import { Behavior134Widget } from "./behavior/behavior_134";
import { Behavior135Widget } from "./behavior/behavior_135";
import { Behavior136Widget } from "./behavior/behavior_136";
import { Behavior137Widget } from "./behavior/behavior_137";
import { Behavior138Widget } from "./behavior/behavior_138";
import { Behavior139Widget } from "./behavior/behavior_139";
import { Behavior140Widget } from "./behavior/behavior_140";
import { Behavior141Widget } from "./behavior/behavior_141";
import { Behavior142Widget } from "./behavior/behavior_142";
import { Behavior143Widget } from "./behavior/behavior_143";
import { Behavior144Widget } from "./behavior/behavior_144";
import { Behavior145Widget } from "./behavior/behavior_145";
import { Behavior146Widget } from "./behavior/behavior_146";
import { Behavior147Widget } from "./behavior/behavior_147";
import { Behavior148Widget } from "./behavior/behavior_148";
import { Behavior149Widget } from "./behavior/behavior_149";
import { Behavior150Widget } from "./behavior/behavior_150";
import { Behavior151Widget } from "./behavior/behavior_151";
import { Behavior152Widget } from "./behavior/behavior_152";
import { Behavior153Widget } from "./behavior/behavior_153";
import { Behavior154Widget } from "./behavior/behavior_154";
import { Behavior155Widget } from "./behavior/behavior_155";
import { Behavior156Widget } from "./behavior/behavior_156";
import { Behavior157Widget } from "./behavior/behavior_157";
import { Behavior158Widget } from "./behavior/behavior_158";
import { Behavior159Widget } from "./behavior/behavior_159";
import { Behavior160Widget } from "./behavior/behavior_160";
import { Behavior161Widget } from "./behavior/behavior_161";
import { Behavior162Widget } from "./behavior/behavior_162";
import { Behavior163Widget } from "./behavior/behavior_163";
import { Behavior164Widget } from "./behavior/behavior_164";
import { Behavior165Widget } from "./behavior/behavior_165";
import { Behavior166Widget } from "./behavior/behavior_166";
import { Behavior167Widget } from "./behavior/behavior_167";
import { Behavior168Widget } from "./behavior/behavior_168";
import { Behavior169Widget } from "./behavior/behavior_169";
import { Behavior170Widget } from "./behavior/behavior_170";
import { Behavior171Widget } from "./behavior/behavior_171";
import { Behavior172Widget } from "./behavior/behavior_172";
import { Behavior173Widget } from "./behavior/behavior_173";
import { Behavior174Widget } from "./behavior/behavior_174";
import { Behavior175Widget } from "./behavior/behavior_175";
import { Behavior176Widget } from "./behavior/behavior_176";
import { Behavior177Widget } from "./behavior/behavior_177";
import { Behavior178Widget } from "./behavior/behavior_178";
import { Behavior179Widget } from "./behavior/behavior_179";
import { Behavior180Widget } from "./behavior/behavior_180";
import { Behavior181Widget } from "./behavior/behavior_181";
import { Behavior182Widget } from "./behavior/behavior_182";
import { Behavior183Widget } from "./behavior/behavior_183";
import { Behavior184Widget } from "./behavior/behavior_184";
import { Behavior185Widget } from "./behavior/behavior_185";
import { Behavior186Widget } from "./behavior/behavior_186";
import { Behavior187Widget } from "./behavior/behavior_187";
import { Behavior188Widget } from "./behavior/behavior_188";
import { Behavior189Widget } from "./behavior/behavior_189";
import { Behavior190Widget } from "./behavior/behavior_190";
import { Behavior191Widget } from "./behavior/behavior_191";
import { Behavior192Widget } from "./behavior/behavior_192";
import { Behavior193Widget } from "./behavior/behavior_193";
import { Behavior194Widget } from "./behavior/behavior_194";
import { Behavior195Widget } from "./behavior/behavior_195";
import { Behavior196Widget } from "./behavior/behavior_196";
import { Behavior197Widget } from "./behavior/behavior_197";
import { Behavior198Widget } from "./behavior/behavior_198";
import { Behavior199Widget } from "./behavior/behavior_199";
import { Behavior200Widget } from "./behavior/behavior_200";
import { Behavior201Widget } from "./behavior/behavior_201";
import { Behavior202Widget } from "./behavior/behavior_202";
import { Behavior203Widget } from "./behavior/behavior_203";
import { Behavior204Widget } from "./behavior/behavior_204";

import { Integration100Widget } from "./integration/integration_100";
import { Integration101Widget } from "./integration/integration_101";
import { Integration102Widget } from "./integration/integration_102";
import { Integration103Widget } from "./integration/integration_103";
import { Integration104Widget } from "./integration/integration_104";
import { Integration105Widget } from "./integration/integration_105";
import { Integration106Widget } from "./integration/integration_106";
import { Integration107Widget } from "./integration/integration_107";
import { Integration108Widget } from "./integration/integration_108";
import { Integration109Widget } from "./integration/integration_109";
import { Integration110Widget } from "./integration/integration_110";
import { Integration111Widget } from "./integration/integration_111";
import { Integration112Widget } from "./integration/integration_112";
import { Integration113Widget } from "./integration/integration_113";
import { Integration114Widget } from "./integration/integration_114";
import { Integration115Widget } from "./integration/integration_115";
import { Integration116Widget } from "./integration/integration_116";
import { Integration117Widget } from "./integration/integration_117";
import { Integration118Widget } from "./integration/integration_118";
import { Integration119Widget } from "./integration/integration_119";
import { Integration120Widget } from "./integration/integration_120";
import { Integration121Widget } from "./integration/integration_121";
import { Integration122Widget } from "./integration/integration_122";
import { Integration123Widget } from "./integration/integration_123";
import { Integration124Widget } from "./integration/integration_124";
import { Integration125Widget } from "./integration/integration_125";
import { Integration126Widget } from "./integration/integration_126";
import { Integration127Widget } from "./integration/integration_127";
import { Integration128Widget } from "./integration/integration_128";
import { Integration129Widget } from "./integration/integration_129";
import { Integration130Widget } from "./integration/integration_130";
import { Integration131Widget } from "./integration/integration_131";
import { Integration132Widget } from "./integration/integration_132";
import { Integration133Widget } from "./integration/integration_133";
import { Integration134Widget } from "./integration/integration_134";
import { Integration135Widget } from "./integration/integration_135";
import { Integration136Widget } from "./integration/integration_136";
import { Integration137Widget } from "./integration/integration_137";
import { Integration138Widget } from "./integration/integration_138";
import { Integration139Widget } from "./integration/integration_139";
import { Integration140Widget } from "./integration/integration_140";
import { Integration141Widget } from "./integration/integration_141";
import { Integration142Widget } from "./integration/integration_142";
import { Integration143Widget } from "./integration/integration_143";
import { Integration144Widget } from "./integration/integration_144";
import { Integration145Widget } from "./integration/integration_145";
import { Integration146Widget } from "./integration/integration_146";
import { Integration147Widget } from "./integration/integration_147";
import { Integration148Widget } from "./integration/integration_148";
import { Integration149Widget } from "./integration/integration_149";
import { Integration150Widget } from "./integration/integration_150";
import { Integration151Widget } from "./integration/integration_151";
import { Integration152Widget } from "./integration/integration_152";
import { Integration153Widget } from "./integration/integration_153";
import { Integration154Widget } from "./integration/integration_154";
import { Integration155Widget } from "./integration/integration_155";
import { Integration156Widget } from "./integration/integration_156";
import { Integration157Widget } from "./integration/integration_157";
import { Integration158Widget } from "./integration/integration_158";
import { Integration159Widget } from "./integration/integration_159";
import { Integration160Widget } from "./integration/integration_160";
import { Integration161Widget } from "./integration/integration_161";
import { Integration162Widget } from "./integration/integration_162";
import { Integration163Widget } from "./integration/integration_163";
import { Integration164Widget } from "./integration/integration_164";
import { Integration165Widget } from "./integration/integration_165";
import { Integration166Widget } from "./integration/integration_166";
import { Integration167Widget } from "./integration/integration_167";
import { Integration168Widget } from "./integration/integration_168";
import { Integration169Widget } from "./integration/integration_169";
import { Integration170Widget } from "./integration/integration_170";
import { Integration171Widget } from "./integration/integration_171";
import { Integration172Widget } from "./integration/integration_172";
import { Integration173Widget } from "./integration/integration_173";
import { Integration174Widget } from "./integration/integration_174";
import { Integration175Widget } from "./integration/integration_175";
import { Integration176Widget } from "./integration/integration_176";
import { Integration177Widget } from "./integration/integration_177";
import { Integration178Widget } from "./integration/integration_178";
import { Integration179Widget } from "./integration/integration_179";
import { Integration180Widget } from "./integration/integration_180";
import { Integration181Widget } from "./integration/integration_181";
import { Integration182Widget } from "./integration/integration_182";
import { Integration183Widget } from "./integration/integration_183";
import { Integration184Widget } from "./integration/integration_184";
import { Integration185Widget } from "./integration/integration_185";
import { Integration186Widget } from "./integration/integration_186";
import { Integration187Widget } from "./integration/integration_187";
import { Integration188Widget } from "./integration/integration_188";
import { Integration189Widget } from "./integration/integration_189";
import { Integration190Widget } from "./integration/integration_190";
import { Integration191Widget } from "./integration/integration_191";
import { Integration192Widget } from "./integration/integration_192";
import { Integration193Widget } from "./integration/integration_193";
import { Integration194Widget } from "./integration/integration_194";
import { Integration195Widget } from "./integration/integration_195";
import { Integration196Widget } from "./integration/integration_196";
import { Integration197Widget } from "./integration/integration_197";
import { Integration198Widget } from "./integration/integration_198";
import { Integration199Widget } from "./integration/integration_199";
import { Integration200Widget } from "./integration/integration_200";
import { Integration201Widget } from "./integration/integration_201";
import { Integration202Widget } from "./integration/integration_202";
import { Integration203Widget } from "./integration/integration_203";
import { Integration204Widget } from "./integration/integration_204";

import { Creative100Widget } from "./creative/creative_100";
import { Creative101Widget } from "./creative/creative_101";
import { Creative102Widget } from "./creative/creative_102";
import { Creative103Widget } from "./creative/creative_103";
import { Creative104Widget } from "./creative/creative_104";
import { Creative105Widget } from "./creative/creative_105";
import { Creative106Widget } from "./creative/creative_106";
import { Creative107Widget } from "./creative/creative_107";
import { Creative108Widget } from "./creative/creative_108";
import { Creative109Widget } from "./creative/creative_109";
import { Creative110Widget } from "./creative/creative_110";
import { Creative111Widget } from "./creative/creative_111";
import { Creative112Widget } from "./creative/creative_112";
import { Creative113Widget } from "./creative/creative_113";
import { Creative114Widget } from "./creative/creative_114";
import { Creative115Widget } from "./creative/creative_115";
import { Creative116Widget } from "./creative/creative_116";
import { Creative117Widget } from "./creative/creative_117";
import { Creative118Widget } from "./creative/creative_118";
import { Creative119Widget } from "./creative/creative_119";
import { Creative120Widget } from "./creative/creative_120";
import { Creative121Widget } from "./creative/creative_121";
import { Creative122Widget } from "./creative/creative_122";
import { Creative123Widget } from "./creative/creative_123";
import { Creative124Widget } from "./creative/creative_124";
import { Creative125Widget } from "./creative/creative_125";
import { Creative126Widget } from "./creative/creative_126";
import { Creative127Widget } from "./creative/creative_127";
import { Creative128Widget } from "./creative/creative_128";
import { Creative129Widget } from "./creative/creative_129";
import { Creative130Widget } from "./creative/creative_130";
import { Creative131Widget } from "./creative/creative_131";
import { Creative132Widget } from "./creative/creative_132";
import { Creative133Widget } from "./creative/creative_133";
import { Creative134Widget } from "./creative/creative_134";
import { Creative135Widget } from "./creative/creative_135";
import { Creative136Widget } from "./creative/creative_136";
import { Creative137Widget } from "./creative/creative_137";
import { Creative138Widget } from "./creative/creative_138";
import { Creative139Widget } from "./creative/creative_139";
import { Creative140Widget } from "./creative/creative_140";
import { Creative141Widget } from "./creative/creative_141";
import { Creative142Widget } from "./creative/creative_142";
import { Creative143Widget } from "./creative/creative_143";
import { Creative144Widget } from "./creative/creative_144";
import { Creative145Widget } from "./creative/creative_145";
import { Creative146Widget } from "./creative/creative_146";
import { Creative147Widget } from "./creative/creative_147";
import { Creative148Widget } from "./creative/creative_148";
import { Creative149Widget } from "./creative/creative_149";
import { Creative150Widget } from "./creative/creative_150";
import { Creative151Widget } from "./creative/creative_151";
import { Creative152Widget } from "./creative/creative_152";
import { Creative153Widget } from "./creative/creative_153";
import { Creative154Widget } from "./creative/creative_154";
import { Creative155Widget } from "./creative/creative_155";
import { Creative156Widget } from "./creative/creative_156";
import { Creative157Widget } from "./creative/creative_157";
import { Creative158Widget } from "./creative/creative_158";
import { Creative159Widget } from "./creative/creative_159";
import { Creative160Widget } from "./creative/creative_160";
import { Creative161Widget } from "./creative/creative_161";
import { Creative162Widget } from "./creative/creative_162";
import { Creative163Widget } from "./creative/creative_163";
import { Creative164Widget } from "./creative/creative_164";
import { Creative165Widget } from "./creative/creative_165";
import { Creative166Widget } from "./creative/creative_166";
import { Creative167Widget } from "./creative/creative_167";
import { Creative168Widget } from "./creative/creative_168";
import { Creative169Widget } from "./creative/creative_169";
import { Creative170Widget } from "./creative/creative_170";
import { Creative171Widget } from "./creative/creative_171";
import { Creative172Widget } from "./creative/creative_172";
import { Creative173Widget } from "./creative/creative_173";
import { Creative174Widget } from "./creative/creative_174";
import { Creative175Widget } from "./creative/creative_175";
import { Creative176Widget } from "./creative/creative_176";
import { Creative177Widget } from "./creative/creative_177";
import { Creative178Widget } from "./creative/creative_178";
import { Creative179Widget } from "./creative/creative_179";
import { Creative180Widget } from "./creative/creative_180";
import { Creative181Widget } from "./creative/creative_181";
import { Creative182Widget } from "./creative/creative_182";
import { Creative183Widget } from "./creative/creative_183";
import { Creative184Widget } from "./creative/creative_184";
import { Creative185Widget } from "./creative/creative_185";
import { Creative186Widget } from "./creative/creative_186";
import { Creative187Widget } from "./creative/creative_187";
import { Creative188Widget } from "./creative/creative_188";
import { Creative189Widget } from "./creative/creative_189";
import { Creative190Widget } from "./creative/creative_190";
import { Creative191Widget } from "./creative/creative_191";
import { Creative192Widget } from "./creative/creative_192";
import { Creative193Widget } from "./creative/creative_193";
import { Creative194Widget } from "./creative/creative_194";
import { Creative195Widget } from "./creative/creative_195";
import { Creative196Widget } from "./creative/creative_196";
import { Creative197Widget } from "./creative/creative_197";
import { Creative198Widget } from "./creative/creative_198";
import { Creative199Widget } from "./creative/creative_199";
import { Creative200Widget } from "./creative/creative_200";
import { Creative201Widget } from "./creative/creative_201";
import { Creative202Widget } from "./creative/creative_202";
import { Creative203Widget } from "./creative/creative_203";
import { Creative204Widget } from "./creative/creative_204";

export type BespokeWidgetImpl = (props: WidgetProps) => JSX.Element;

/**
 * Single entry point for bespoke widgets.
 *
 * Every migrated widget is registered here (one component per file under
 * `bespoke/<family>/<widgetId>.tsx`). Entries override the legacy generated
 * registry; an empty map means the existing renderers stay in charge.
 */
export const BESPOKE_WIDGETS: Record<string, BespokeWidgetImpl> = {
  breath_orb: BreathOrbWidget,
  breath_hold: BreathHoldWidget,
  sigh_reset: SighResetWidget,
  breath_100: CalmBreathWidget,
  breath_101: DeepExhaleWidget,
  breath_102: SlowInhaleWidget,
  breath_103: BoxBreathWidget,
  breath_104: CoherentBreathWidget,
  breath_105: ResonanceBreathWidget,
  breath_106: SighResetPatternWidget,
  breath_107: BreathLadderWidget,
  breath_108: AlternateNostrilWidget,
  breath_109: OceanBreathWidget,
  breath_110: FireBreathWidget,
  breath_111: MoonBreathWidget,
  breath_112: SunBreathWidget,
  breath_113: QuietBreathWidget,
  breath_114: LongExhaleWidget,
  breath_115: HoldPracticeWidget,
  breath_116: RhythmBreathWidget,
  breath_117: PaceBreathWidget,
  breath_118: FlowBreathWidget,
  breath_119: WaveBreathWidget,
  breath_120: CalmBreathTwoWidget,
  breath_121: DeepExhaleTwoWidget,
  meditation_timer: MeditationTimerWidget,
  open_awareness: OpenAwarenessWidget,
  sound_field: SoundFieldWidget,
  trataka: TratakaWidget,
  anchor_picker: AnchorPickerWidget,
  noting_pad: NotingPadWidget,
  thought_labeler: ThoughtLabelerWidget,
  distraction_tally: DistractionTallyWidget,
  attention_100: AttentionFocusWidget,
  attention_101: AttentionAnchorWidget,
  attention_102: AttentionNoticeWidget,
  attention_103: AttentionWitnessWidget,
  attention_104: AttentionObserveWidget,
  attention_105: AttentionAttendWidget,
  attention_106: AttentionPresenceWidget,
  attention_107: AttentionClarityWidget,
  attention_108: AttentionStillnessWidget,
  attention_109: AttentionConcentrationWidget,
  attention_110: AttentionGazeWidget,
  attention_111: AttentionTratakaTwoWidget,
  attention_112: AttentionOpenAwarenessWidget,
  attention_113: AttentionChoicelessWidget,
  attention_114: AttentionBareAttentionWidget,
  attention_115: AttentionMindfulWidget,
  attention_116: AttentionAlertWidget,
  attention_117: AttentionAwakeWidget,
  attention_118: AttentionClearWidget,
  attention_119: AttentionSharpWidget,
  wandering_check: WanderingCheckWidget,
  body_anchor: BodyAnchorWidget,
  interval_bell: IntervalBellWidget,
  yantra_gaze: YantraGazeWidget,
  silence_meter: SilenceMeterWidget,
  attention_shift: AttentionShiftWidget,
  body_scan: BodyScanWidget,
  region_zoom: RegionZoomWidget,
  progressive_relax: ProgressiveRelaxWidget,
  posture_coach: PostureCoachWidget,
  pain_map: PainMapWidget,
  energy_budget: EnergyBudgetWidget,
  yoga_nidra: YogaNidraWidget,
  eye_rest: EyeRestWidget,
  asana_flow: AsanaFlowWidget,
  stretch_sequence: StretchSequenceWidget,
  tai_chi: TaiChiWidget,
  balance_check: BalanceCheckWidget,
  mudra_picker: MudraPickerWidget,
  walking_session: WalkingSessionWidget,
  step_counter: StepCounterWidget,
  dance_flow: DanceFlowWidget,
  body_100: BodyScanTwoWidget,
  body_101: BodySensationWidget,
  body_102: BodyTensionWidget,
  body_103: BodyReleaseWidget,
  body_104: BodyStretchWidget,
  body_105: BodyPostureWidget,
  body_106: BodyGroundWidget,
  body_107: BodyRootWidget,
  body_108: BodyCoreWidget,
  body_109: BodySpineWidget,
  body_110: BodyHeartWidget,
  body_111: BodyBellyWidget,
  body_112: BreathBodyWidget,
  body_113: SomaticWidget,
  body_114: FeltSenseWidget,
  body_115: EmbodimentWidget,
  body_116: PhysicalWidget,
  body_117: FormWidget,
  body_118: ShapeWidget,
  body_119: WeightWidget,
  body_120: BodyScanTwoAltWidget,
  body_121: SensationTwoWidget,
  body_122: Body122Widget,
  body_123: Body123Widget,
  body_124: Body124Widget,
  body_125: Body125Widget,
  body_126: Body126Widget,
  body_127: Body127Widget,
  body_128: Body128Widget,
  body_129: Body129Widget,
  body_130: Body130Widget,
  body_131: Body131Widget,
  body_132: Body132Widget,
  body_133: Body133Widget,
  body_134: Body134Widget,
  body_135: Body135Widget,
  body_136: Body136Widget,
  body_137: Body137Widget,
  body_138: Body138Widget,
  body_139: Body139Widget,
  body_140: Body140Widget,
  body_141: Body141Widget,
  body_142: Body142Widget,
  body_143: Body143Widget,
  body_144: Body144Widget,
  body_145: Body145Widget,
  body_146: Body146Widget,
  body_147: Body147Widget,
  body_148: Body148Widget,
  body_149: Body149Widget,
  body_150: Body150Widget,
  body_151: Body151Widget,
  body_152: Body152Widget,
  body_153: Body153Widget,
  body_154: Body154Widget,
  body_155: Body155Widget,
  body_156: Body156Widget,
  body_157: Body157Widget,
  body_158: Body158Widget,
  body_159: Body159Widget,
  body_160: Body160Widget,
  body_161: Body161Widget,
  body_162: Body162Widget,
  body_163: Body163Widget,
  body_164: Body164Widget,
  body_165: Body165Widget,
  body_166: Body166Widget,
  body_167: Body167Widget,
  body_168: Body168Widget,
  body_169: Body169Widget,
  body_170: Body170Widget,
  body_171: Body171Widget,
  body_172: Body172Widget,
  body_173: Body173Widget,
  body_174: Body174Widget,
  body_175: Body175Widget,
  body_176: Body176Widget,
  body_177: Body177Widget,
  body_178: Body178Widget,
  body_179: Body179Widget,
  body_180: Body180Widget,
  body_181: Body181Widget,
  body_182: Body182Widget,
  body_183: Body183Widget,
  body_184: Body184Widget,
  body_185: Body185Widget,
  body_186: Body186Widget,
  body_187: Body187Widget,
  body_188: Body188Widget,
  body_189: Body189Widget,
  body_190: Body190Widget,
  body_191: Body191Widget,
  body_192: Body192Widget,
  body_193: Body193Widget,
  body_194: Body194Widget,
  body_195: Body195Widget,
  body_196: Body196Widget,
  body_197: Body197Widget,
  body_198: Body198Widget,
  body_199: Body199Widget,
  body_200: Body200Widget,
  body_201: Body201Widget,
  body_202: Body202Widget,
  body_203: Body203Widget,
  body_204: Body204Widget,
  emotion_wheel: EmotionWheelWidget,
  intensity_slider: IntensitySliderWidget,
  trigger_map: TriggerMapWidget,
  emotion_timeline: EmotionTimelineWidget,
  critic_voice: CriticVoiceWidget,
  parts_chair: PartsChairWidget,
  shadow_mirror: ShadowMirrorWidget,
  projection_check: ProjectionCheckWidget,
  inner_child_dialogue: InnerChildDialogueWidget,
  forgiveness_letter: ForgivenessLetterWidget,
  loving_kindness: LovingKindnessWidget,
  compassion_phrases: CompassionPhrasesWidget,
  grief_ritual: GriefRitualWidget,
  anger_release: AngerReleaseWidget,
  fear_ladder: FearLadderWidget,
  self_compassion: SelfCompassionWidget,
  emotion_100: MoodWidget,
  emotion_101: EmotionFeelingWidget,
  emotion_102: EmotionWheelTwoWidget,
  emotion_103: EmotionTendernessWidget,
  emotion_104: EmotionGriefWidget,
  emotion_105: EmotionJoyWidget,
  emotion_106: EmotionAngerWidget,
  emotion_107: EmotionFearWidget,
  emotion_108: Emotion108Widget,
  emotion_109: Emotion109Widget,
  emotion_110: Emotion110Widget,
  emotion_111: Emotion111Widget,
  emotion_112: Emotion112Widget,
  emotion_113: Emotion113Widget,
  emotion_114: Emotion114Widget,
  emotion_115: Emotion115Widget,
  emotion_116: Emotion116Widget,
  emotion_117: Emotion117Widget,
  emotion_118: Emotion118Widget,
  emotion_119: Emotion119Widget,
  emotion_120: Emotion120Widget,
  emotion_121: Emotion121Widget,
  emotion_122: Emotion122Widget,
  emotion_123: Emotion123Widget,
  emotion_124: Emotion124Widget,
  emotion_125: Emotion125Widget,
  emotion_126: Emotion126Widget,
  emotion_127: Emotion127Widget,
  emotion_128: Emotion128Widget,
  emotion_129: Emotion129Widget,
  emotion_130: Emotion130Widget,
  emotion_131: Emotion131Widget,
  emotion_132: Emotion132Widget,
  emotion_133: Emotion133Widget,
  emotion_134: Emotion134Widget,
  emotion_135: Emotion135Widget,
  emotion_136: Emotion136Widget,
  emotion_137: Emotion137Widget,
  emotion_138: Emotion138Widget,
  emotion_139: Emotion139Widget,
  emotion_140: Emotion140Widget,
  emotion_141: Emotion141Widget,
  emotion_142: Emotion142Widget,
  emotion_143: Emotion143Widget,
  emotion_144: Emotion144Widget,
  emotion_145: Emotion145Widget,
  emotion_146: Emotion146Widget,
  emotion_147: Emotion147Widget,
  emotion_148: Emotion148Widget,
  emotion_149: Emotion149Widget,
  emotion_150: Emotion150Widget,
  emotion_151: Emotion151Widget,
  emotion_152: Emotion152Widget,
  emotion_153: Emotion153Widget,
  emotion_154: Emotion154Widget,
  emotion_155: Emotion155Widget,
  emotion_156: Emotion156Widget,
  emotion_157: Emotion157Widget,
  emotion_158: Emotion158Widget,
  emotion_159: Emotion159Widget,
  emotion_160: Emotion160Widget,
  emotion_161: Emotion161Widget,
  emotion_162: Emotion162Widget,
  emotion_163: Emotion163Widget,
  emotion_164: Emotion164Widget,
  emotion_165: Emotion165Widget,
  emotion_166: Emotion166Widget,
  emotion_167: Emotion167Widget,
  emotion_168: Emotion168Widget,
  emotion_169: Emotion169Widget,
  emotion_170: Emotion170Widget,
  emotion_171: Emotion171Widget,
  emotion_172: Emotion172Widget,
  emotion_173: Emotion173Widget,
  emotion_174: Emotion174Widget,
  emotion_175: Emotion175Widget,
  emotion_176: Emotion176Widget,
  emotion_177: Emotion177Widget,
  emotion_178: Emotion178Widget,
  emotion_179: Emotion179Widget,
  emotion_180: Emotion180Widget,
  emotion_181: Emotion181Widget,
  emotion_182: Emotion182Widget,
  emotion_183: Emotion183Widget,
  emotion_184: Emotion184Widget,
  emotion_185: Emotion185Widget,
  emotion_186: Emotion186Widget,
  emotion_187: Emotion187Widget,
  emotion_188: Emotion188Widget,
  emotion_189: Emotion189Widget,
  emotion_190: Emotion190Widget,
  emotion_191: Emotion191Widget,
  emotion_192: Emotion192Widget,
  emotion_193: Emotion193Widget,
  emotion_194: Emotion194Widget,
  emotion_195: Emotion195Widget,
  emotion_196: Emotion196Widget,
  emotion_197: Emotion197Widget,
  emotion_198: Emotion198Widget,
  emotion_199: Emotion199Widget,
  emotion_200: Emotion200Widget,
  emotion_201: Emotion201Widget,
  emotion_202: Emotion202Widget,
  emotion_203: Emotion203Widget,
  emotion_204: Emotion204Widget,
  free_write: FreeWriteWidget,
  prompt_write: PromptWriteWidget,
  one_line: OneLineWidget,
  voice_note: VoiceNoteWidget,
  audio_diary: AudioDiaryWidget,
  poem_builder: PoemBuilderWidget,
  letter_writer: LetterWriterWidget,
  unsent_letter: UnsentLetterWidget,
  gratitude_list: GratitudeListWidget,
  evidence_log: EvidenceLogWidget,
  insight_capture: InsightCaptureWidget,
  sketch_pad: SketchPadWidget,
  photo_capture: PhotoCaptureWidget,
  video_selfie: VideoSelfieWidget,
  journal_100: Journal100Widget,
  journal_101: Journal101Widget,
  journal_102: Journal102Widget,
  journal_103: Journal103Widget,
  journal_104: Journal104Widget,
  journal_105: Journal105Widget,
  journal_106: Journal106Widget,
  journal_107: Journal107Widget,
  journal_108: Journal108Widget,
  journal_109: Journal109Widget,
  journal_110: Journal110Widget,
  journal_111: Journal111Widget,
  journal_112: Journal112Widget,
  journal_113: Journal113Widget,
  journal_114: Journal114Widget,
  journal_115: Journal115Widget,
  journal_116: Journal116Widget,
  journal_117: Journal117Widget,
  journal_118: Journal118Widget,
  journal_119: Journal119Widget,
  journal_120: Journal120Widget,
  journal_121: Journal121Widget,
  journal_122: Journal122Widget,
  journal_123: Journal123Widget,
  journal_124: Journal124Widget,
  journal_125: Journal125Widget,
  journal_126: Journal126Widget,
  journal_127: Journal127Widget,
  journal_128: Journal128Widget,
  journal_129: Journal129Widget,
  journal_130: Journal130Widget,
  journal_131: Journal131Widget,
  journal_132: Journal132Widget,
  journal_133: Journal133Widget,
  journal_134: Journal134Widget,
  journal_135: Journal135Widget,
  journal_136: Journal136Widget,
  journal_137: Journal137Widget,
  journal_138: Journal138Widget,
  journal_139: Journal139Widget,
  journal_140: Journal140Widget,
  journal_141: Journal141Widget,
  journal_142: Journal142Widget,
  journal_143: Journal143Widget,
  journal_144: Journal144Widget,
  journal_145: Journal145Widget,
  journal_146: Journal146Widget,
  journal_147: Journal147Widget,
  journal_148: Journal148Widget,
  journal_149: Journal149Widget,
  journal_150: Journal150Widget,
  journal_151: Journal151Widget,
  journal_152: Journal152Widget,
  journal_153: Journal153Widget,
  journal_154: Journal154Widget,
  journal_155: Journal155Widget,
  journal_156: Journal156Widget,
  journal_157: Journal157Widget,
  journal_158: Journal158Widget,
  journal_159: Journal159Widget,
  journal_160: Journal160Widget,
  journal_161: Journal161Widget,
  journal_162: Journal162Widget,
  journal_163: Journal163Widget,
  journal_164: Journal164Widget,
  journal_165: Journal165Widget,
  journal_166: Journal166Widget,
  journal_167: Journal167Widget,
  journal_168: Journal168Widget,
  journal_169: Journal169Widget,
  journal_170: Journal170Widget,
  journal_171: Journal171Widget,
  journal_172: Journal172Widget,
  journal_173: Journal173Widget,
  journal_174: Journal174Widget,
  journal_175: Journal175Widget,
  journal_176: Journal176Widget,
  journal_177: Journal177Widget,
  journal_178: Journal178Widget,
  journal_179: Journal179Widget,
  journal_180: Journal180Widget,
  journal_181: Journal181Widget,
  journal_182: Journal182Widget,
  journal_183: Journal183Widget,
  journal_184: Journal184Widget,
  journal_185: Journal185Widget,
  journal_186: Journal186Widget,
  journal_187: Journal187Widget,
  journal_188: Journal188Widget,
  journal_189: Journal189Widget,
  journal_190: Journal190Widget,
  journal_191: Journal191Widget,
  journal_192: Journal192Widget,
  journal_193: Journal193Widget,
  journal_194: Journal194Widget,
  journal_195: Journal195Widget,
  journal_196: Journal196Widget,
  journal_197: Journal197Widget,
  journal_198: Journal198Widget,
  journal_199: Journal199Widget,
  journal_200: Journal200Widget,
  journal_201: Journal201Widget,
  journal_202: Journal202Widget,
  journal_203: Journal203Widget,
  journal_204: Journal204Widget,
  self_inquiry: SelfInquiryWidget,
  belief_audit: BeliefAuditWidget,
  evidence_scale: EvidenceScaleWidget,
  reframe_builder: ReframeBuilderWidget,
  polarity_map: PolarityMapWidget,
  decision_matrix: DecisionMatrixWidget,
  worry_container: WorryContainerWidget,
  mental_load_dump: MentalLoadDumpWidget,
  paradox_card: ParadoxCardWidget,
  socratic_chat: SocraticChatWidget,
  values_clarifier: ValuesClarifierWidget,
  identity_map: IdentityMapWidget,
  assumption_flip: AssumptionFlipWidget,
  future_self_interview: FutureSelfInterviewWidget,
  inquiry_100: Inquiry100Widget,
  inquiry_101: Inquiry101Widget,
  inquiry_102: Inquiry102Widget,
  inquiry_103: Inquiry103Widget,
  inquiry_104: Inquiry104Widget,
  inquiry_105: Inquiry105Widget,
  inquiry_106: Inquiry106Widget,
  inquiry_107: Inquiry107Widget,
  inquiry_108: Inquiry108Widget,
  inquiry_109: Inquiry109Widget,
  inquiry_110: Inquiry110Widget,
  inquiry_111: Inquiry111Widget,
  inquiry_112: Inquiry112Widget,
  inquiry_113: Inquiry113Widget,
  inquiry_114: Inquiry114Widget,
  inquiry_115: Inquiry115Widget,
  inquiry_116: Inquiry116Widget,
  inquiry_117: Inquiry117Widget,
  inquiry_118: Inquiry118Widget,
  inquiry_119: Inquiry119Widget,
  inquiry_120: Inquiry120Widget,
  inquiry_121: Inquiry121Widget,
  inquiry_122: Inquiry122Widget,
  inquiry_123: Inquiry123Widget,
  inquiry_124: Inquiry124Widget,
  inquiry_125: Inquiry125Widget,
  inquiry_126: Inquiry126Widget,
  inquiry_127: Inquiry127Widget,
  inquiry_128: Inquiry128Widget,
  inquiry_129: Inquiry129Widget,
  inquiry_130: Inquiry130Widget,
  inquiry_131: Inquiry131Widget,
  inquiry_132: Inquiry132Widget,
  inquiry_133: Inquiry133Widget,
  inquiry_134: Inquiry134Widget,
  inquiry_135: Inquiry135Widget,
  inquiry_136: Inquiry136Widget,
  inquiry_137: Inquiry137Widget,
  inquiry_138: Inquiry138Widget,
  inquiry_139: Inquiry139Widget,
  inquiry_140: Inquiry140Widget,
  inquiry_141: Inquiry141Widget,
  inquiry_142: Inquiry142Widget,
  inquiry_143: Inquiry143Widget,
  inquiry_144: Inquiry144Widget,
  inquiry_145: Inquiry145Widget,
  inquiry_146: Inquiry146Widget,
  inquiry_147: Inquiry147Widget,
  inquiry_148: Inquiry148Widget,
  inquiry_149: Inquiry149Widget,
  inquiry_150: Inquiry150Widget,
  inquiry_151: Inquiry151Widget,
  inquiry_152: Inquiry152Widget,
  inquiry_153: Inquiry153Widget,
  inquiry_154: Inquiry154Widget,
  inquiry_155: Inquiry155Widget,
  inquiry_156: Inquiry156Widget,
  inquiry_157: Inquiry157Widget,
  inquiry_158: Inquiry158Widget,
  inquiry_159: Inquiry159Widget,
  inquiry_160: Inquiry160Widget,
  inquiry_161: Inquiry161Widget,
  inquiry_162: Inquiry162Widget,
  inquiry_163: Inquiry163Widget,
  inquiry_164: Inquiry164Widget,
  inquiry_165: Inquiry165Widget,
  inquiry_166: Inquiry166Widget,
  inquiry_167: Inquiry167Widget,
  inquiry_168: Inquiry168Widget,
  inquiry_169: Inquiry169Widget,
  inquiry_170: Inquiry170Widget,
  inquiry_171: Inquiry171Widget,
  inquiry_172: Inquiry172Widget,
  inquiry_173: Inquiry173Widget,
  inquiry_174: Inquiry174Widget,
  inquiry_175: Inquiry175Widget,
  inquiry_176: Inquiry176Widget,
  inquiry_177: Inquiry177Widget,
  inquiry_178: Inquiry178Widget,
  inquiry_179: Inquiry179Widget,
  inquiry_180: Inquiry180Widget,
  inquiry_181: Inquiry181Widget,
  inquiry_182: Inquiry182Widget,
  inquiry_183: Inquiry183Widget,
  inquiry_184: Inquiry184Widget,
  inquiry_185: Inquiry185Widget,
  inquiry_186: Inquiry186Widget,
  inquiry_187: Inquiry187Widget,
  inquiry_188: Inquiry188Widget,
  inquiry_189: Inquiry189Widget,
  inquiry_190: Inquiry190Widget,
  inquiry_191: Inquiry191Widget,
  inquiry_192: Inquiry192Widget,
  inquiry_193: Inquiry193Widget,
  inquiry_194: Inquiry194Widget,
  inquiry_195: Inquiry195Widget,
  inquiry_196: Inquiry196Widget,
  inquiry_197: Inquiry197Widget,
  inquiry_198: Inquiry198Widget,
  inquiry_199: Inquiry199Widget,
  inquiry_200: Inquiry200Widget,
  inquiry_201: Inquiry201Widget,
  inquiry_202: Inquiry202Widget,
  inquiry_203: Inquiry203Widget,
  inquiry_204: Inquiry204Widget,
  scripture_reader: ScriptureReaderWidget,
  line_hold: LineHoldWidget,
  commentary_pane: CommentaryPaneWidget,
  translation_compare: TranslationCompareWidget,
  flashcard: FlashcardWidget,
  recall_quiz: RecallQuizWidget,
  teach_back: TeachBackWidget,
  quote_card: QuoteCardWidget,
  wisdom_100: Wisdom100Widget,
  wisdom_101: Wisdom101Widget,
  wisdom_102: Wisdom102Widget,
  wisdom_103: Wisdom103Widget,
  wisdom_104: Wisdom104Widget,
  wisdom_105: Wisdom105Widget,
  wisdom_106: Wisdom106Widget,
  wisdom_107: Wisdom107Widget,
  wisdom_108: Wisdom108Widget,
  wisdom_109: Wisdom109Widget,
  wisdom_110: Wisdom110Widget,
  wisdom_111: Wisdom111Widget,
  wisdom_112: Wisdom112Widget,
  wisdom_113: Wisdom113Widget,
  wisdom_114: Wisdom114Widget,
  wisdom_115: Wisdom115Widget,
  wisdom_116: Wisdom116Widget,
  wisdom_117: Wisdom117Widget,
  wisdom_118: Wisdom118Widget,
  wisdom_119: Wisdom119Widget,
  wisdom_120: Wisdom120Widget,
  wisdom_121: Wisdom121Widget,
  wisdom_122: Wisdom122Widget,
  wisdom_123: Wisdom123Widget,
  wisdom_124: Wisdom124Widget,
  wisdom_125: Wisdom125Widget,
  wisdom_126: Wisdom126Widget,
  wisdom_127: Wisdom127Widget,
  wisdom_128: Wisdom128Widget,
  wisdom_129: Wisdom129Widget,
  wisdom_130: Wisdom130Widget,
  wisdom_131: Wisdom131Widget,
  wisdom_132: Wisdom132Widget,
  wisdom_133: Wisdom133Widget,
  wisdom_134: Wisdom134Widget,
  wisdom_135: Wisdom135Widget,
  wisdom_136: Wisdom136Widget,
  wisdom_137: Wisdom137Widget,
  wisdom_138: Wisdom138Widget,
  wisdom_139: Wisdom139Widget,
  wisdom_140: Wisdom140Widget,
  wisdom_141: Wisdom141Widget,
  wisdom_142: Wisdom142Widget,
  wisdom_143: Wisdom143Widget,
  wisdom_144: Wisdom144Widget,
  wisdom_145: Wisdom145Widget,
  wisdom_146: Wisdom146Widget,
  wisdom_147: Wisdom147Widget,
  wisdom_148: Wisdom148Widget,
  wisdom_149: Wisdom149Widget,
  wisdom_150: Wisdom150Widget,
  wisdom_151: Wisdom151Widget,
  wisdom_152: Wisdom152Widget,
  wisdom_153: Wisdom153Widget,
  wisdom_154: Wisdom154Widget,
  wisdom_155: Wisdom155Widget,
  wisdom_156: Wisdom156Widget,
  wisdom_157: Wisdom157Widget,
  wisdom_158: Wisdom158Widget,
  wisdom_159: Wisdom159Widget,
  wisdom_160: Wisdom160Widget,
  wisdom_161: Wisdom161Widget,
  wisdom_162: Wisdom162Widget,
  wisdom_163: Wisdom163Widget,
  wisdom_164: Wisdom164Widget,
  wisdom_165: Wisdom165Widget,
  wisdom_166: Wisdom166Widget,
  wisdom_167: Wisdom167Widget,
  wisdom_168: Wisdom168Widget,
  wisdom_169: Wisdom169Widget,
  wisdom_170: Wisdom170Widget,
  wisdom_171: Wisdom171Widget,
  wisdom_172: Wisdom172Widget,
  wisdom_173: Wisdom173Widget,
  wisdom_174: Wisdom174Widget,
  wisdom_175: Wisdom175Widget,
  wisdom_176: Wisdom176Widget,
  wisdom_177: Wisdom177Widget,
  wisdom_178: Wisdom178Widget,
  wisdom_179: Wisdom179Widget,
  wisdom_180: Wisdom180Widget,
  wisdom_181: Wisdom181Widget,
  wisdom_182: Wisdom182Widget,
  wisdom_183: Wisdom183Widget,
  wisdom_184: Wisdom184Widget,
  wisdom_185: Wisdom185Widget,
  wisdom_186: Wisdom186Widget,
  wisdom_187: Wisdom187Widget,
  wisdom_188: Wisdom188Widget,
  wisdom_189: Wisdom189Widget,
  wisdom_190: Wisdom190Widget,
  wisdom_191: Wisdom191Widget,
  wisdom_192: Wisdom192Widget,
  wisdom_193: Wisdom193Widget,
  wisdom_194: Wisdom194Widget,
  wisdom_195: Wisdom195Widget,
  wisdom_196: Wisdom196Widget,
  wisdom_197: Wisdom197Widget,
  wisdom_198: Wisdom198Widget,
  wisdom_199: Wisdom199Widget,
  wisdom_200: Wisdom200Widget,
  wisdom_201: Wisdom201Widget,
  wisdom_202: Wisdom202Widget,
  wisdom_203: Wisdom203Widget,
  wisdom_204: Wisdom204Widget,
  lineage_story: LineageStoryWidget,
  glossary: GlossaryWidget,
  jap_counter: JapCounterWidget,
  mantra_player: MantraPlayerWidget,
  arati_flame: AratiFlameWidget,
  offering_plate: OfferingPlateWidget,
  sankalpa: SankalpaWidget,
  altar_builder: AltarBuilderWidget,
  prayer_card: PrayerCardWidget,
  seva_act: SevaActWidget,
  devotion_100: Devotion100Widget,
  devotion_101: Devotion101Widget,
  devotion_102: Devotion102Widget,
  devotion_103: Devotion103Widget,
  devotion_104: Devotion104Widget,
  devotion_105: Devotion105Widget,
  devotion_106: Devotion106Widget,
  devotion_107: Devotion107Widget,
  devotion_108: Devotion108Widget,
  devotion_109: Devotion109Widget,
  devotion_110: Devotion110Widget,
  devotion_111: Devotion111Widget,
  devotion_112: Devotion112Widget,
  devotion_113: Devotion113Widget,
  devotion_114: Devotion114Widget,
  devotion_115: Devotion115Widget,
  devotion_116: Devotion116Widget,
  devotion_117: Devotion117Widget,
  devotion_118: Devotion118Widget,
  devotion_119: Devotion119Widget,
  devotion_120: Devotion120Widget,
  devotion_121: Devotion121Widget,
  devotion_122: Devotion122Widget,
  devotion_123: Devotion123Widget,
  devotion_124: Devotion124Widget,
  devotion_125: Devotion125Widget,
  devotion_126: Devotion126Widget,
  devotion_127: Devotion127Widget,
  devotion_128: Devotion128Widget,
  devotion_129: Devotion129Widget,
  devotion_130: Devotion130Widget,
  devotion_131: Devotion131Widget,
  devotion_132: Devotion132Widget,
  devotion_133: Devotion133Widget,
  devotion_134: Devotion134Widget,
  devotion_135: Devotion135Widget,
  devotion_136: Devotion136Widget,
  devotion_137: Devotion137Widget,
  devotion_138: Devotion138Widget,
  devotion_139: Devotion139Widget,
  devotion_140: Devotion140Widget,
  devotion_141: Devotion141Widget,
  devotion_142: Devotion142Widget,
  devotion_143: Devotion143Widget,
  devotion_144: Devotion144Widget,
  devotion_145: Devotion145Widget,
  devotion_146: Devotion146Widget,
  devotion_147: Devotion147Widget,
  devotion_148: Devotion148Widget,
  devotion_149: Devotion149Widget,
  devotion_150: Devotion150Widget,
  devotion_151: Devotion151Widget,
  devotion_152: Devotion152Widget,
  devotion_153: Devotion153Widget,
  devotion_154: Devotion154Widget,
  devotion_155: Devotion155Widget,
  devotion_156: Devotion156Widget,
  devotion_157: Devotion157Widget,
  devotion_158: Devotion158Widget,
  devotion_159: Devotion159Widget,
  devotion_160: Devotion160Widget,
  devotion_161: Devotion161Widget,
  devotion_162: Devotion162Widget,
  devotion_163: Devotion163Widget,
  devotion_164: Devotion164Widget,
  devotion_165: Devotion165Widget,
  devotion_166: Devotion166Widget,
  devotion_167: Devotion167Widget,
  devotion_168: Devotion168Widget,
  devotion_169: Devotion169Widget,
  devotion_170: Devotion170Widget,
  devotion_171: Devotion171Widget,
  devotion_172: Devotion172Widget,
  devotion_173: Devotion173Widget,
  devotion_174: Devotion174Widget,
  devotion_175: Devotion175Widget,
  devotion_176: Devotion176Widget,
  devotion_177: Devotion177Widget,
  devotion_178: Devotion178Widget,
  devotion_179: Devotion179Widget,
  devotion_180: Devotion180Widget,
  devotion_181: Devotion181Widget,
  devotion_182: Devotion182Widget,
  devotion_183: Devotion183Widget,
  devotion_184: Devotion184Widget,
  devotion_185: Devotion185Widget,
  devotion_186: Devotion186Widget,
  devotion_187: Devotion187Widget,
  devotion_188: Devotion188Widget,
  devotion_189: Devotion189Widget,
  devotion_190: Devotion190Widget,
  devotion_191: Devotion191Widget,
  devotion_192: Devotion192Widget,
  devotion_193: Devotion193Widget,
  devotion_194: Devotion194Widget,
  devotion_195: Devotion195Widget,
  devotion_196: Devotion196Widget,
  devotion_197: Devotion197Widget,
  devotion_198: Devotion198Widget,
  devotion_199: Devotion199Widget,
  devotion_200: Devotion200Widget,
  devotion_201: Devotion201Widget,
  devotion_202: Devotion202Widget,
  devotion_203: Devotion203Widget,
  devotion_204: Devotion204Widget,
  fast_check: FastCheckWidget,
  moon_ritual: MoonRitualWidget,
  puja_steps: PujaStepsWidget,
  blessing_send: BlessingSendWidget,
  dyad_prompt: DyadPromptWidget,
  active_listening: ActiveListeningWidget,
  repair_sentence: RepairSentenceWidget,
  boundary_script: BoundaryScriptWidget,
  appreciation_send: AppreciationSendWidget,
  message_draft: MessageDraftWidget,
  council_vote: CouncilVoteWidget,
  shared_checkin: SharedCheckinWidget,
  relational_100: Relational100Widget,
  relational_101: Relational101Widget,
  relational_102: Relational102Widget,
  relational_103: Relational103Widget,
  relational_104: Relational104Widget,
  relational_105: Relational105Widget,
  relational_106: Relational106Widget,
  relational_107: Relational107Widget,
  relational_108: Relational108Widget,
  relational_109: Relational109Widget,
  relational_110: Relational110Widget,
  relational_111: Relational111Widget,
  relational_112: Relational112Widget,
  relational_113: Relational113Widget,
  relational_114: Relational114Widget,
  relational_115: Relational115Widget,
  relational_116: Relational116Widget,
  relational_117: Relational117Widget,
  relational_118: Relational118Widget,
  relational_119: Relational119Widget,
  relational_120: Relational120Widget,
  relational_121: Relational121Widget,
  relational_122: Relational122Widget,
  relational_123: Relational123Widget,
  relational_124: Relational124Widget,
  relational_125: Relational125Widget,
  relational_126: Relational126Widget,
  relational_127: Relational127Widget,
  relational_128: Relational128Widget,
  relational_129: Relational129Widget,
  relational_130: Relational130Widget,
  relational_131: Relational131Widget,
  relational_132: Relational132Widget,
  relational_133: Relational133Widget,
  relational_134: Relational134Widget,
  relational_135: Relational135Widget,
  relational_136: Relational136Widget,
  relational_137: Relational137Widget,
  relational_138: Relational138Widget,
  relational_139: Relational139Widget,
  relational_140: Relational140Widget,
  relational_141: Relational141Widget,
  relational_142: Relational142Widget,
  relational_143: Relational143Widget,
  relational_144: Relational144Widget,
  relational_145: Relational145Widget,
  relational_146: Relational146Widget,
  relational_147: Relational147Widget,
  relational_148: Relational148Widget,
  relational_149: Relational149Widget,
  relational_150: Relational150Widget,
  relational_151: Relational151Widget,
  relational_152: Relational152Widget,
  relational_153: Relational153Widget,
  relational_154: Relational154Widget,
  relational_155: Relational155Widget,
  relational_156: Relational156Widget,
  relational_157: Relational157Widget,
  relational_158: Relational158Widget,
  relational_159: Relational159Widget,
  relational_160: Relational160Widget,
  relational_161: Relational161Widget,
  relational_162: Relational162Widget,
  relational_163: Relational163Widget,
  relational_164: Relational164Widget,
  relational_165: Relational165Widget,
  relational_166: Relational166Widget,
  relational_167: Relational167Widget,
  relational_168: Relational168Widget,
  relational_169: Relational169Widget,
  relational_170: Relational170Widget,
  relational_171: Relational171Widget,
  relational_172: Relational172Widget,
  relational_173: Relational173Widget,
  relational_174: Relational174Widget,
  relational_175: Relational175Widget,
  relational_176: Relational176Widget,
  relational_177: Relational177Widget,
  relational_178: Relational178Widget,
  relational_179: Relational179Widget,
  relational_180: Relational180Widget,
  relational_181: Relational181Widget,
  relational_182: Relational182Widget,
  relational_183: Relational183Widget,
  relational_184: Relational184Widget,
  relational_185: Relational185Widget,
  relational_186: Relational186Widget,
  relational_187: Relational187Widget,
  relational_188: Relational188Widget,
  relational_189: Relational189Widget,
  relational_190: Relational190Widget,
  relational_191: Relational191Widget,
  relational_192: Relational192Widget,
  relational_193: Relational193Widget,
  relational_194: Relational194Widget,
  relational_195: Relational195Widget,
  relational_196: Relational196Widget,
  relational_197: Relational197Widget,
  relational_198: Relational198Widget,
  relational_199: Relational199Widget,
  relational_200: Relational200Widget,
  relational_201: Relational201Widget,
  relational_202: Relational202Widget,
  relational_203: Relational203Widget,
  relational_204: Relational204Widget,
  consent_card: ConsentCardWidget,
  co_session_invite: CoSessionInviteWidget,
  micro_act: MicroActWidget,
  commitment_contract: CommitmentContractWidget,
  implementation_intention: ImplementationIntentionWidget,
  habit_stack: HabitStackWidget,
  if_then_plan: IfThenPlanWidget,
  exposure_ladder: ExposureLadderWidget,
  urge_surf: UrgeSurfWidget,
  delay_timer: DelayTimerWidget,
  behavior_100: Behavior100Widget,
  behavior_101: Behavior101Widget,
  behavior_102: Behavior102Widget,
  behavior_103: Behavior103Widget,
  behavior_104: Behavior104Widget,
  behavior_105: Behavior105Widget,
  behavior_106: Behavior106Widget,
  behavior_107: Behavior107Widget,
  behavior_108: Behavior108Widget,
  behavior_109: Behavior109Widget,
  behavior_110: Behavior110Widget,
  behavior_111: Behavior111Widget,
  behavior_112: Behavior112Widget,
  behavior_113: Behavior113Widget,
  behavior_114: Behavior114Widget,
  behavior_115: Behavior115Widget,
  behavior_116: Behavior116Widget,
  behavior_117: Behavior117Widget,
  behavior_118: Behavior118Widget,
  behavior_119: Behavior119Widget,
  behavior_120: Behavior120Widget,
  behavior_121: Behavior121Widget,
  behavior_122: Behavior122Widget,
  behavior_123: Behavior123Widget,
  behavior_124: Behavior124Widget,
  behavior_125: Behavior125Widget,
  behavior_126: Behavior126Widget,
  behavior_127: Behavior127Widget,
  behavior_128: Behavior128Widget,
  behavior_129: Behavior129Widget,
  behavior_130: Behavior130Widget,
  behavior_131: Behavior131Widget,
  behavior_132: Behavior132Widget,
  behavior_133: Behavior133Widget,
  behavior_134: Behavior134Widget,
  behavior_135: Behavior135Widget,
  behavior_136: Behavior136Widget,
  behavior_137: Behavior137Widget,
  behavior_138: Behavior138Widget,
  behavior_139: Behavior139Widget,
  behavior_140: Behavior140Widget,
  behavior_141: Behavior141Widget,
  behavior_142: Behavior142Widget,
  behavior_143: Behavior143Widget,
  behavior_144: Behavior144Widget,
  behavior_145: Behavior145Widget,
  behavior_146: Behavior146Widget,
  behavior_147: Behavior147Widget,
  behavior_148: Behavior148Widget,
  behavior_149: Behavior149Widget,
  behavior_150: Behavior150Widget,
  behavior_151: Behavior151Widget,
  behavior_152: Behavior152Widget,
  behavior_153: Behavior153Widget,
  behavior_154: Behavior154Widget,
  behavior_155: Behavior155Widget,
  behavior_156: Behavior156Widget,
  behavior_157: Behavior157Widget,
  behavior_158: Behavior158Widget,
  behavior_159: Behavior159Widget,
  behavior_160: Behavior160Widget,
  behavior_161: Behavior161Widget,
  behavior_162: Behavior162Widget,
  behavior_163: Behavior163Widget,
  behavior_164: Behavior164Widget,
  behavior_165: Behavior165Widget,
  behavior_166: Behavior166Widget,
  behavior_167: Behavior167Widget,
  behavior_168: Behavior168Widget,
  behavior_169: Behavior169Widget,
  behavior_170: Behavior170Widget,
  behavior_171: Behavior171Widget,
  behavior_172: Behavior172Widget,
  behavior_173: Behavior173Widget,
  behavior_174: Behavior174Widget,
  behavior_175: Behavior175Widget,
  behavior_176: Behavior176Widget,
  behavior_177: Behavior177Widget,
  behavior_178: Behavior178Widget,
  behavior_179: Behavior179Widget,
  behavior_180: Behavior180Widget,
  behavior_181: Behavior181Widget,
  behavior_182: Behavior182Widget,
  behavior_183: Behavior183Widget,
  behavior_184: Behavior184Widget,
  behavior_185: Behavior185Widget,
  behavior_186: Behavior186Widget,
  behavior_187: Behavior187Widget,
  behavior_188: Behavior188Widget,
  behavior_189: Behavior189Widget,
  behavior_190: Behavior190Widget,
  behavior_191: Behavior191Widget,
  behavior_192: Behavior192Widget,
  behavior_193: Behavior193Widget,
  behavior_194: Behavior194Widget,
  behavior_195: Behavior195Widget,
  behavior_196: Behavior196Widget,
  behavior_197: Behavior197Widget,
  behavior_198: Behavior198Widget,
  behavior_199: Behavior199Widget,
  behavior_200: Behavior200Widget,
  behavior_201: Behavior201Widget,
  behavior_202: Behavior202Widget,
  behavior_203: Behavior203Widget,
  behavior_204: Behavior204Widget,
  reward_builder: RewardBuilderWidget,
  accountability_pact: AccountabilityPactWidget,
  friction_mapper: FrictionMapperWidget,
  environment_design: EnvironmentDesignWidget,
  insight_card: InsightCardWidget,
  carry_forward: CarryForwardWidget,
  next_step: NextStepWidget,
  seal_ritual: SealRitualWidget,
  session_summary: SessionSummaryWidget,
  mood_delta: MoodDeltaWidget,
  sleep_prep: SleepPrepWidget,
  tomorrow_plan: TomorrowPlanWidget,
  integration_100: Integration100Widget,
  integration_101: Integration101Widget,
  integration_102: Integration102Widget,
  integration_103: Integration103Widget,
  integration_104: Integration104Widget,
  integration_105: Integration105Widget,
  integration_106: Integration106Widget,
  integration_107: Integration107Widget,
  integration_108: Integration108Widget,
  integration_109: Integration109Widget,
  integration_110: Integration110Widget,
  integration_111: Integration111Widget,
  integration_112: Integration112Widget,
  integration_113: Integration113Widget,
  integration_114: Integration114Widget,
  integration_115: Integration115Widget,
  integration_116: Integration116Widget,
  integration_117: Integration117Widget,
  integration_118: Integration118Widget,
  integration_119: Integration119Widget,
  integration_120: Integration120Widget,
  integration_121: Integration121Widget,
  integration_122: Integration122Widget,
  integration_123: Integration123Widget,
  integration_124: Integration124Widget,
  integration_125: Integration125Widget,
  integration_126: Integration126Widget,
  integration_127: Integration127Widget,
  integration_128: Integration128Widget,
  integration_129: Integration129Widget,
  integration_130: Integration130Widget,
  integration_131: Integration131Widget,
  integration_132: Integration132Widget,
  integration_133: Integration133Widget,
  integration_134: Integration134Widget,
  integration_135: Integration135Widget,
  integration_136: Integration136Widget,
  integration_137: Integration137Widget,
  integration_138: Integration138Widget,
  integration_139: Integration139Widget,
  integration_140: Integration140Widget,
  integration_141: Integration141Widget,
  integration_142: Integration142Widget,
  integration_143: Integration143Widget,
  integration_144: Integration144Widget,
  integration_145: Integration145Widget,
  integration_146: Integration146Widget,
  integration_147: Integration147Widget,
  integration_148: Integration148Widget,
  integration_149: Integration149Widget,
  integration_150: Integration150Widget,
  integration_151: Integration151Widget,
  integration_152: Integration152Widget,
  integration_153: Integration153Widget,
  integration_154: Integration154Widget,
  integration_155: Integration155Widget,
  integration_156: Integration156Widget,
  integration_157: Integration157Widget,
  integration_158: Integration158Widget,
  integration_159: Integration159Widget,
  integration_160: Integration160Widget,
  integration_161: Integration161Widget,
  integration_162: Integration162Widget,
  integration_163: Integration163Widget,
  integration_164: Integration164Widget,
  integration_165: Integration165Widget,
  integration_166: Integration166Widget,
  integration_167: Integration167Widget,
  integration_168: Integration168Widget,
  integration_169: Integration169Widget,
  integration_170: Integration170Widget,
  integration_171: Integration171Widget,
  integration_172: Integration172Widget,
  integration_173: Integration173Widget,
  integration_174: Integration174Widget,
  integration_175: Integration175Widget,
  integration_176: Integration176Widget,
  integration_177: Integration177Widget,
  integration_178: Integration178Widget,
  integration_179: Integration179Widget,
  integration_180: Integration180Widget,
  integration_181: Integration181Widget,
  integration_182: Integration182Widget,
  integration_183: Integration183Widget,
  integration_184: Integration184Widget,
  integration_185: Integration185Widget,
  integration_186: Integration186Widget,
  integration_187: Integration187Widget,
  integration_188: Integration188Widget,
  integration_189: Integration189Widget,
  integration_190: Integration190Widget,
  integration_191: Integration191Widget,
  integration_192: Integration192Widget,
  integration_193: Integration193Widget,
  integration_194: Integration194Widget,
  integration_195: Integration195Widget,
  integration_196: Integration196Widget,
  integration_197: Integration197Widget,
  integration_198: Integration198Widget,
  integration_199: Integration199Widget,
  integration_200: Integration200Widget,
  integration_201: Integration201Widget,
  integration_202: Integration202Widget,
  integration_203: Integration203Widget,
  integration_204: Integration204Widget,
  share_card: ShareCardWidget,
  archive_trail: ArchiveTrailWidget,
  practice_prescription: PracticePrescriptionWidget,
  return_ticket: ReturnTicketWidget,
  sand_mandala: SandMandalaWidget,
  raga_builder: RagaBuilderWidget,
  kolam_draw: KolamDrawWidget,
  story_choice: StoryChoiceWidget,
  archetype_picker: ArchetypePickerWidget,
  insight_deck: InsightDeckWidget,
  dream_capture: DreamCaptureWidget,
  mood_board: MoodBoardWidget,
  creative_100: Creative100Widget,
  creative_101: Creative101Widget,
  creative_102: Creative102Widget,
  creative_103: Creative103Widget,
  creative_104: Creative104Widget,
  creative_105: Creative105Widget,
  creative_106: Creative106Widget,
  creative_107: Creative107Widget,
  creative_108: Creative108Widget,
  creative_109: Creative109Widget,
  creative_110: Creative110Widget,
  creative_111: Creative111Widget,
  creative_112: Creative112Widget,
  creative_113: Creative113Widget,
  creative_114: Creative114Widget,
  creative_115: Creative115Widget,
  creative_116: Creative116Widget,
  creative_117: Creative117Widget,
  creative_118: Creative118Widget,
  creative_119: Creative119Widget,
  creative_120: Creative120Widget,
  creative_121: Creative121Widget,
  creative_122: Creative122Widget,
  creative_123: Creative123Widget,
  creative_124: Creative124Widget,
  creative_125: Creative125Widget,
  creative_126: Creative126Widget,
  creative_127: Creative127Widget,
  creative_128: Creative128Widget,
  creative_129: Creative129Widget,
  creative_130: Creative130Widget,
  creative_131: Creative131Widget,
  creative_132: Creative132Widget,
  creative_133: Creative133Widget,
  creative_134: Creative134Widget,
  creative_135: Creative135Widget,
  creative_136: Creative136Widget,
  creative_137: Creative137Widget,
  creative_138: Creative138Widget,
  creative_139: Creative139Widget,
  creative_140: Creative140Widget,
  creative_141: Creative141Widget,
  creative_142: Creative142Widget,
  creative_143: Creative143Widget,
  creative_144: Creative144Widget,
  creative_145: Creative145Widget,
  creative_146: Creative146Widget,
  creative_147: Creative147Widget,
  creative_148: Creative148Widget,
  creative_149: Creative149Widget,
  creative_150: Creative150Widget,
  creative_151: Creative151Widget,
  creative_152: Creative152Widget,
  creative_153: Creative153Widget,
  creative_154: Creative154Widget,
  creative_155: Creative155Widget,
  creative_156: Creative156Widget,
  creative_157: Creative157Widget,
  creative_158: Creative158Widget,
  creative_159: Creative159Widget,
  creative_160: Creative160Widget,
  creative_161: Creative161Widget,
  creative_162: Creative162Widget,
  creative_163: Creative163Widget,
  creative_164: Creative164Widget,
  creative_165: Creative165Widget,
  creative_166: Creative166Widget,
  creative_167: Creative167Widget,
  creative_168: Creative168Widget,
  creative_169: Creative169Widget,
  creative_170: Creative170Widget,
  creative_171: Creative171Widget,
  creative_172: Creative172Widget,
  creative_173: Creative173Widget,
  creative_174: Creative174Widget,
  creative_175: Creative175Widget,
  creative_176: Creative176Widget,
  creative_177: Creative177Widget,
  creative_178: Creative178Widget,
  creative_179: Creative179Widget,
  creative_180: Creative180Widget,
  creative_181: Creative181Widget,
  creative_182: Creative182Widget,
  creative_183: Creative183Widget,
  creative_184: Creative184Widget,
  creative_185: Creative185Widget,
  creative_186: Creative186Widget,
  creative_187: Creative187Widget,
  creative_188: Creative188Widget,
  creative_189: Creative189Widget,
  creative_190: Creative190Widget,
  creative_191: Creative191Widget,
  creative_192: Creative192Widget,
  creative_193: Creative193Widget,
  creative_194: Creative194Widget,
  creative_195: Creative195Widget,
  creative_196: Creative196Widget,
  creative_197: Creative197Widget,
  creative_198: Creative198Widget,
  creative_199: Creative199Widget,
  creative_200: Creative200Widget,
  creative_201: Creative201Widget,
  creative_202: Creative202Widget,
  creative_203: Creative203Widget,
  creative_204: Creative204Widget,
  altar_scene: AltarSceneWidget,
  rhythm_pad: RhythmPadWidget,
  ambient_mixer: AmbientMixerWidget,
  binaural_pad: BinauralPadWidget,
  chakra_tones: ChakraTonesWidget,
  chant_recorder: ChantRecorderWidget,
  hum_guide: HumGuideWidget,
  toning_guide: ToningGuideWidget,
  listening_field: ListeningFieldWidget,
  sound_bath: SoundBathWidget,
};
