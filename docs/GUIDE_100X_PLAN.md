# Guide Tab — 100× Plan (2026-12-31)

## What already exists (baseline — already strong)

- Streaming SSE typewriter chat (`useGuideChat`, `guide-chat`)
- Multi-master council with `[GUEST:]` voice weaving + Elder synthesis
- Voice in/out (Deepgram `stt-listen` / `tts-speak`), mic + text fallback
- 6 guide modes + mode router/meta/analytics (`guide/sessionModes.ts`, `modeMeta.ts`, `modeAnalytics.ts`)
- Five modality libraries: observation · inquiry · emotional · shadow · wisdom
- Live loop detection chips + LoopRevealOverlay
- Master picker / guest master roster (`guru-data`, `guide/masters.ts`)
- Memory: quick chat + insight recall (`guideMemory.ts`), server long-term memory block
- Need engine (`decideSession`), session flow, consciousness engine, session completion
- Journal entries, life events, open threads, goals, soul profile
- Interactive widgets in chat (`GuideMessageBlocks`, `WidgetResult`)
- Resistance Jap, SilentSit, MasterBlessing, SessionComplete, bookmarks, history
- Theme of the day, cinematic directive, soul context, guru programs

So 100× is not "add chat" — it is making the Guide **the most informed, most personal, most consequential conversation in the app**.

---

## The 12 pillars of 100×

### 1. Evidence-grounded answers (retrieval → answer, with citations)
Wire `retrieveKnowledge()` (`knowledge/universalGraph.ts`) into `guide-chat` and `Guide.tsx`:
- every answer retrieves concepts, articles, loops, evidence categories
- show 1–3 citation chips ("from The Attention Essay · tradition")
- never present tradition as empirical science (`evidenceCategories` visible)
- "what this can't know" line when confidence is low

### 2. The Guide reads the Unified State Vector
`unifiedStateFromMatrix(userMatrix)` pehle se hai. Guide ko do:
- V/H, top-3 salience mirrors, loops, life stress, weakest dimensions, witness
- open with "what I'm noticing about you" (one sentence, optional)
- close with ONE action drawn from `doseForPractice`/`needEngine`
- context pack module: `src/lib/guide/guideContextPack.ts` (shipped)

### 3. Structured protocols instead of free chat
Multi-turn scripts with gates: teach → taste → reflect → carry.
- need engine already has `NeedSessionShape` (teachRatio, steps) — surface it in the chat
- protocols: "5-min inquiry", "loop dissolve", "crisis grounding", "gratitude close"
- each protocol has an end state + completion → outcome record

### 4. Active learning — ask the question that reduces uncertainty most
- pick the next question/mirror via value-of-information (uncertainty × relevance)
- top-3 salience from `salience.ts` + mirror gaps → question of the day
- avoids interviewing the user with random prompts

### 5. One-tap "do this as a sitting"
From any guide turn: "Turn this into a 10-min sitting" → calls composer with
intent + loop + top mirror + state → plan opens. Closes the loop from
conversation to practice (today it's separate).

### 6. Memory that feels like being known
- recall last insights, recent themes, old sessions ("last week you said…")
- personal knowledge graph `addKnowledgeConcepts` after each guide turn
- future-self whispers + callback to sessions (already in composer)
- never repeat the same opener; track what was said before

### 7. Council as real diversity (not random)
- pick 2–3 masters deterministically from `yogaPath` + topic + reader's practice
- show what the masters *disagree* about in the weave
- keep the Elder's synthesis grounded and short (3–4 sentences)
- allow "disagree / go deeper" buttons

### 8. Voice-first, natural conversation
- barge-in, push-to-talk, hands-free toggle, interruption handling
- stream TTS sentence-by-sentence (start speaking before text finishes)
- quiet mode / prosody-aware responses (slow down when the text is heavy)
- transcripts saved to journal with consent

### 9. Safety as behavior, not a filter
- crisis gate first (already streams `crisisStreamResponse`)
- bypassing / dark-night / regression (`consciousnessV3.ts`) → different mode:
  grounding instead of insight, shorter turns, human resources
- never diagnose; "lens, not verdict" copy
- escalation ladder documented & tested

### 10. Outcome loop on every answer
- quick "did this help?" (yes/somewhat/no) → `outcomeLedger` → guide learns
- guide quality = outcome lift, not messages sent
- A/B prompt variants with `predictionCalibration`

### 11. Knowledge provenance + honesty
- every factual claim with source/evidence category (from the graph)
- "how I know this" toggle: what data of yours it came from
- "I don't know" when evidence below floor (match the brain's evidence floor)

### 12. Speed & craft
- pre-build context while user types; cache retrieval per session
- model router: fast for presence/reflection, main for council/synthesis
- streaming sentence-level TTS; optimistic feedback
- transcript-level quality scoring + drop-off analytics

---

## 10-phase Guide build (G1–G10)

| Phase | Goal | Key files | Done when |
|---|---|---|---|
| G1 | Context pack from matrix+state+retrieval | `guide/guideContextPack.ts` ✅ shipped | guide prompt includes state + citations |
| G2 | Citations in chat UI | guide-chat + `Guide.tsx` citation chips | every answer shows 1–3 sources |
| G3 | Active question picker | `salience` + `needEngine` → next question | question-of-the-day driven by state |
| G4 | One-tap "do this as a sitting" | `GuideActionBar` → `startGenerativeSession` | turn → plan opened |
| G5 | Protocols (teach→taste→reflect→carry) | need shape + chat steps | protocol completes + outcome row |
| G6 | Memory: insight recall + graph link | `guideMemory`, `addKnowledgeConcepts` | "last time you said…" works |
| G7 | Council diversity + disagreement | `masters.ts`, `masterSelector` | weave names disagreement |
| G8 | Voice-first (barge-in, sentence TTS) | voice hooks, `tts-speak` | hands-free works |
| G9 | Safety ladder (bypassing/dark night) | `consciousnessV3` → guide mode | modes trigger correctly |
| G10 | Outcome loop + guide quality | "did this help?" → outcomes | outcome lift shown for Guide |

**Quick wins first**: G1 (shipped), G2 citations, G4 one-tap sitting, G10 outcome loop
— highest impact per hour.

---

## North-star metrics for the Guide tab

- **Turn → action rate** (guide answer → sitting opened)
- **Outcome lift** on guide-initiated practices (`outcomeLift.ts`)
- **"Did this help?"** positive rate
- **Memory echo rate** (user says "yes, that's me")
- **Time to first insight** < 2 min
- **Safety precision** (crisis/bypassing true positives; no false alarms)
