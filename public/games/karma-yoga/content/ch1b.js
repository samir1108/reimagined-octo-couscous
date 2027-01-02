/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 1 Â· SANKATA Â· The Narrow Place  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c1s13: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Teacher',
    text:
      'Krishna looks at you for a long time before he speaks again.\n\n' +
      '"You came to me for a verdict," he says. "Tell me who should die first. Whose death would make the field clean. That is what you wanted â€” a rule, a permission, a line drawn by someone else.\n\n' +
      'I will not give you that. I am not here to decide for you.\n\n' +
      'I am here to show you the one who is deciding â€” and the one who is watching the one who is deciding. When you see both, the field changes."\n\n' +
      'His voice is quiet. It has no edge. Somehow that makes it heavier than any command.',
    choices: [
      { text: '"Then show me. I am tired of not seeing."', fx: { clarity: 7, surrender: 5, sattva: 4 }, tag: 'tired_of_not_seeing', log: 'Arjuna said: show me, I am tired of not seeing.', next: 'c1s14' },
      { text: '"I did not ask for a teacher. I asked for an answer."', fx: { rajas: 7, attachment: 5, clarity: -2, surrender: -3 }, tag: 'asked_for_answer', log: 'Arjuna said he asked for an answer, not a teacher.', next: 'c1s14' },
      { text: 'Look at the field in silence.', fx: { witness_depth: 7, sattva: 5, clarity: 4 }, tag: 'looked_in_silence', log: 'Arjuna looked at the field in silence.', next: 'c1s14' }
    ]
  },

  c1s14: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Cousin',
    text:
      'Across the plain, Duryodhana stands in his chariot like a flag that has not yet been told it is only cloth.\n\n' +
      'You remember the dice game. You remember the hall. You remember Draupadi\'s voice and the silence of every elder in that room. You remember being a king who could not protect what was his.\n\n' +
      'You remember the years in the forest. The years of being no one. The exile that taught you that a name can be taken away like a coat.\n\n' +
      '"He took everything," you say. "And now he stands there and waits for me to be a warrior for him."\n\n' +
      'The anger is clean. It feels like strength. It also feels like something inside you burning its own house.',
    choices: [
      { text: 'Let the anger speak. It is honest.', fx: { rajas: 9, attachment: 6, clarity: -2 }, tag: 'anger_spoke', log: 'Arjuna let the anger speak.', next: 'c1s15' },
      { text: 'Watch the anger rise. Do not speak from it.', fx: { witness_depth: 8, sattva: 5, clarity: 6, attachment: -4 }, tag: 'watched_anger', log: 'Arjuna watched the anger rise without speaking from it.', next: 'c1s15' },
      { text: '"Even he cannot help being who he is."', fx: { clarity: 7, sattva: 5, surrender: 4, attachment: -5 }, tag: 'saw_cousin_nature', log: 'Arjuna saw: even Duryodhana cannot help being what he is.', next: 'c1s15' }
    ]
  },

  c1s15: {
    ch: 1,
    voice: 'NARRATOR',
    title: "Drona's Lesson",
    text:
      'A memory arrives without asking permission.\n\n' +
      'You are a boy. Drona has set a wooden bird on the branch of a tree. He has given each of his students a bow and told them to look at the bird.\n\n' +
      '"What do you see?" he asks.\n\n' +
      'One student says: the tree, the branch, the bird, the sky. Another says: the tree, the leaves, the bird. Another says the bird alone.\n\n' +
      'When it is your turn, you say: "I see only the eye of the bird." And the arrow, released, finds it before you have finished hearing your own voice.\n\n' +
      'You have not thought of that morning in years. It seems very long ago. It seems to belong to someone who was never afraid.',
    choices: [
      { text: '"I once saw only the eye of the bird."', fx: { clarity: 6, sattva: 5, witness_depth: 4 }, tag: 'saw_only_eye', log: 'Arjuna remembered seeing only the eye of the bird.', next: 'c1s16' },
      { text: '"What is the eye of the bird now?"', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'asked_eye_now', log: 'Arjuna asked: what is the eye of the bird now?', next: 'c1s16' },
      { text: 'The memory hurts. Push it away.', fx: { attachment: 6, tamas: 5, clarity: -3 }, tag: 'pushed_memory', log: 'Arjuna pushed the memory of Drona away.', next: 'c1s16' }
    ]
  },

  c1s16: {
    ch: 1,
    voice: 'KRISHNA',
    title: "The Bird's Eye",
    text:
      '"You remember the bird," Krishna says. "Good. That morning you were not divided. There was no one watching you fail because no one was there to fail. There was only the eye â€” and the arrow â€” and the seeing.\n\n' +
      'Now ask: what is the eye of the bird for you, this morning?\n\n' +
      'Is it victory? Then the bird is already dead and you are already its killer.\n\n' +
      'Is it your grandfather\'s face? Then the bird has grown teeth and is eating you from the inside.\n\n' +
      'Is it the seeing itself? Then the arrow is not cruel. It is only an arrow, flying where seeing sends it."\n\n' +
      'He waits. The plain is very quiet.',
    choices: [
      { text: '"The eye is victory."', fx: { rajas: 7, attachment: 6, clarity: 2 }, tag: 'eye_is_victory', log: 'Arjuna saw: the eye is victory.', next: 'c1s17' },
      { text: '"The eye is my grandfather and my cousins."', fx: { attachment: 9, clarity: 3, tamas: 3 }, tag: 'eye_is_beloved', log: 'Arjuna saw: the eye is the beloved.', next: 'c1s17' },
      { text: '"The eye is the seeing itself."', fx: { witness_depth: 9, sattva: 6, clarity: 7, attachment: -6 }, tag: 'eye_is_seeing', log: 'Arjuna saw: the eye is the seeing itself.', next: 'c1s17' },
      { text: '"I do not know what the eye is."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'eye_unknown', log: 'Arjuna admitted: I do not know what the eye is.', next: 'c1s17' }
    ]
  },

  c1s17: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Grief That Stays',
    text:
      '"Krishna, I have watched the grief. I have let it rise. I have looked at Duryodhana and I have remembered my teacher and I have asked what the eye is.\n\n' +
      'And the grief is still here.\n\n' +
      'It does not leave. It sits with me like a dog that has nowhere else to be. Is there something wrong with me? Should the grief have gone by now?"\n\n' +
      'You are not crying. You are not calm. You are something in between, that has no name.',
    choices: [
      { text: 'Let it sit. It has been honest with me.', fx: { sattva: 6, witness_depth: 6, clarity: 5 }, tag: 'let_grief_sit', log: 'Arjuna let the grief sit without asking it to leave.', next: 'c1s18' },
      { text: '"I have failed at this. I should let it go."', fx: { rajas: 5, attachment: 4, clarity: -2 }, tag: 'failed_to_let_go', log: 'Arjuna thought he had failed by still feeling grief.', next: 'c1s18' },
      { text: '"What if the grief is not mine to remove?"', fx: { clarity: 7, surrender: 6, sattva: 4 }, tag: 'grief_not_mine', log: 'Arjuna asked if the grief is his to remove.', next: 'c1s18' }
    ]
  },

  c1s18: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Refusal',
    text:
      'Something in the fight goes out of you â€” not slowly, but all at once, like a lamp.\n\n' +
      '"I will not fight," you say.\n\n' +
      'The words are quieter than you expected. They do not shake the field. The armies do not hear them. But Krishna does.\n\n' +
      '"I will not raise my bow against them. I would rather be a beggar than a king with this blood. Let them take the kingdom. Let them take everything. I will not do it."\n\n' +
      'You have heard the sound of your own refusal. It is a strange sound â€” it is a door closing, and also a door opening, and you do not know which.',
    choices: [
      { text: 'Wait for Krishna to condemn you.', fx: { attachment: 5, tamas: 3, clarity: 3 }, tag: 'waited_condemnation', log: 'Arjuna waited for Krishna to condemn the refusal.', next: 'c1s19' },
      { text: 'Wait for Krishna to agree with you.', fx: { attachment: 5, surrender: 4, clarity: 3 }, tag: 'waited_agreement', log: 'Arjuna waited for Krishna to agree.', next: 'c1s19' },
      { text: 'Do not wait. Look inward at the one who refuses.', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'watched_the_refuser', log: 'Arjuna looked inward at the one who refuses.', next: 'c1s19' }
    ]
  },

  c1s19: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'What Refusal Means',
    text:
      'Krishna does not condemn. He does not agree. He asks a question instead.\n\n' +
      '"Tell me, Arjuna â€” when you refuse to act, who is the one refusing?\n\n' +
      'Is it the one who loves his family? Then act â€” and let the action be love, not hatred.\n\n' +
      'Is it the one who is afraid of the pain of killing? Then refuse â€” but do not call it virtue when it is fear.\n\n' +
      'Is it the one who wants to be good? Then ask why being good matters more than seeing what is true."\n\n' +
      'He pauses. The reins are loose in his hands.\n\n' +
      '"Refusal is still action. It is simply the action of the one who cannot move. And it leaves a fruit too â€” a heavy one. I would not have you carry it in silence and call it peace."',
    lesson: {
      term: 'Tamas',
      title: 'The stone in the stream',
      body: 'Refusal is not inaction. It is an action whose motive you have not looked at. Tamas is not laziness â€” it is the mindâ€™s own gravity, and it can dress as virtue.'
    },
    choices: [
      { text: '"So you are saying my refusal is cowardice."', fx: { rajas: 6, clarity: 4, attachment: 3 }, tag: 'called_cowardice', log: 'Arjuna asked if the refusal is cowardice.', next: 'c1s20' },
      { text: '"I do not know why I refuse."', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'unknown_refusal', log: 'Arjuna admitted not knowing why he refuses.', next: 'c1s20' },
      { text: '"Then teach me to see the one who refuses."', fx: { clarity: 7, surrender: 5, sattva: 5 }, tag: 'asked_to_see', log: 'Arjuna asked to see the one who refuses.', next: 'c1s20' }
    ]
  },

  c1s20: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Deathless',
    text:
      '"Before you can know what to do," Krishna says, "you must know what is doing it. And to know that, you must know what cannot be done.\n\n' +
      'You grieve for those who stand across the field. You grieve for the ones you love. Come, then â€” let us look at the one you fear is going to die:',
    verse: {
      devanagari: 'à¤¨ à¤œà¤¾à¤¯à¤¤à¥‡ à¤®à¥à¤°à¤¿à¤¯à¤¤à¥‡ à¤µà¤¾ à¤•à¤¦à¤¾à¤šà¤¿à¤¨à¥à¤¨à¤¾à¤¯à¤‚ à¤­à¥‚à¤¤à¥à¤µà¤¾ à¤­à¤µà¤¿à¤¤à¤¾ à¤µà¤¾ à¤¨ à¤­à¥‚à¤¯à¤ƒà¥¤\nà¤…à¤œà¥‹ à¤¨à¤¿à¤¤à¥à¤¯à¤ƒ à¤¶à¤¾à¤¶à¥à¤µà¤¤à¥‹à¤½à¤¯à¤‚ à¤ªà¥à¤°à¤¾à¤£à¥‹ à¤¨ à¤¹à¤¨à¥à¤¯à¤¤à¥‡ à¤¹à¤¨à¥à¤¯à¤®à¤¾à¤¨à¥‡ à¤¶à¤°à¥€à¤°à¥‡à¥¥',
      iast: "na jÄyate mriyate vÄ kadÄcin nÄyaá¹ bhÅ«tvÄ bhavitÄ vÄ na bhÅ«yaá¸¥\najo nityaá¸¥ Å›ÄÅ›vato 'yaá¹ purÄá¹‡o na hanyate hanyamÄne Å›arÄ«re",
      translation: 'Never is this born, never does it die. Unborn, eternal, everlasting, ancient â€” it is not slain when the body is slain.',
      source: 'Bhagavad Gita 2.20'
    },
    text2:
      'He waits for the verse to be heard. Then, gently:\n\n' +
      '"This is not a comfort. Do not use it as a comfort. It is a seeing. The body you were about to pierce will not be pierced â€” the one you were about to lose cannot be lost.\n\n' +
      'What falls on this field is only what was always going to fall. What you are â€” what they are â€” does not fall."',
    lesson: {
      term: 'Purusha',
      title: 'That which does not fall',
      body: 'The seer is not the seen. What can be lost was never the one you are. Grief is honest; grief is not a proof that death is the end of the one you love.'
    },
    choices: [
      { text: '"I cannot believe this. It sounds like a way to make killing easy."', fx: { rajas: 5, clarity: 6, tamas: 2 }, tag: 'doubted_deathless', log: 'Arjuna doubted the teaching of the deathless.', next: 'c1s21' },
      { text: '"I want to see this. Not believe it â€” see it."', fx: { clarity: 8, witness_depth: 7, sattva: 5, surrender: 3 }, tag: 'wanted_to_see_deathless', log: 'Arjuna wanted to see the deathless, not merely believe it.', next: 'c1s21' },
      { text: 'Say nothing. Let it be too true to answer.', fx: { sattva: 6, witness_depth: 6, clarity: 5 }, tag: 'silent_on_deathless', log: 'Arjuna let the deathless teaching be too true to answer.', next: 'c1s21' }
    ]
  },

  c1s21: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Two Armies Are One',
    text:
      '"Look again at the field," Krishna says. "Do not look at the armies. Look at the water of them.\n\n' +
      'The same sun rises over every soldier and every king. The same breath fills them all. The same hunger, the same love for children, the same dread of the dark. The same light at the centre of each, the same seeing â€” as though a single mirror had been broken into a thousand pieces and each piece insists it is the only glass.\n\n' +
      'You are not fighting strangers. You are fighting a misunderstanding â€” the misunderstanding that any of them is other than you.\n\n' +
      'The war is real. The cause of the war is not."\n\n' +
      'You look at the field. For a moment it is very hard to tell where your side ends.',
    choices: [
      { text: '"How can I act if they are me?"', fx: { clarity: 8, witness_depth: 6, sattva: 5 }, tag: 'asked_how_act', log: 'Arjuna asked how to act if they are him.', next: 'c1s22' },
      { text: '"This is too beautiful. It does not feed the dead."', fx: { rajas: 4, clarity: 5, attachment: 3 }, tag: 'beauty_not_enough', log: 'Arjuna said the beautiful teaching does not feed the dead.', next: 'c1s22' },
      { text: 'Let the seeing hold. Do not argue with it.', fx: { sattva: 7, witness_depth: 7, clarity: 5 }, tag: 'held_the_seeing', log: 'Arjuna let the seeing hold without arguing.', next: 'c1s22' }
    ]
  },

  c1s22: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Chariot and the Charioteer',
    text:
      'Consider the chariot.\n\n' +
      'Five horses, straining in different directions. A charioteer, holding the reins. A passenger, seated behind.\n\n' +
      'The horses are the senses. They will run toward everything â€” beauty, danger, memory, fear. They do not know the road.\n\n' +
      'The charioteer is the mind and its discernment. If he is skilled, the chariot arrives. If he is asleep, the horses decide.\n\n' +
      'And the passenger?\n\n' +
      'The passenger has never held a rein. The passenger has never chosen a road. The passenger is the one for whom the journey is made â€” the one who watches where the chariot has gone.\n\n' +
      'You are seated on this chariot. Krishna is holding the reins.\n\n' +
      'Which of the three have you been calling "I"?',
    choices: [
      { text: 'The horses. I have always been pulled.', fx: { rajas: 5, tamas: 3, clarity: 4, witness_depth: 4 }, tag: 'i_am_horses', log: 'Arjuna identified with the horses.', next: 'c1s23' },
      { text: 'The charioteer. I am the one who should decide.', fx: { clarity: 6, rajas: 4, witness_depth: 4 }, tag: 'i_am_charioteer', log: 'Arjuna identified with the charioteer.', next: 'c1s23' },
      { text: 'The passenger. I am the one who watches.', fx: { witness_depth: 9, clarity: 7, sattva: 5, surrender: 3 }, tag: 'i_am_passenger', log: 'Arjuna identified with the passenger.', next: 'c1s23' }
    ]
  },

  c1s23: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Witness Introduced',
    text:
      '"That seated one," Krishna says, "is what the sages call sakshi â€” the witness.\n\n' +
      'It does not choose. It does not act. It does not judge. It is simply the light by which choosing, acting and judging are seen.\n\n' +
      'You have been calling it "me" and then blaming it for the horses. The horses are not you. The charioteer is not you. The road is not you.\n\n' +
      'The one who watches them is not a thing â€” it is the seeing. It is what you have always been, before the story of Arjuna was written.\n\n' +
      'You cannot see it. But you can notice that you are aware. That noticing is enough to begin."',
    lesson: {
      term: 'Sakshi',
      title: 'The witness',
      body: 'The witness is not a person behind the eyes. It is the seeing itself â€” never absent, only unnoticed. You cannot see your own eyes; you can notice that seeing is.'
    },
    choices: [
      { text: '"I can notice that I am aware."', fx: { witness_depth: 10, clarity: 8, sattva: 6 }, tag: 'noticed_awareness', log: 'Arjuna noticed that he is aware.', next: 'c1s24' },
      { text: '"It is only a thought about awareness."', fx: { clarity: 6, witness_depth: 5, sattva: 3 }, tag: 'called_it_thought', log: 'Arjuna called awareness only a thought.', next: 'c1s24' },
      { text: '"Then who is aware right now?"', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'asked_who_is_aware', log: 'Arjuna asked: who is aware right now?', next: 'c1s24' }
    ]
  },

  c1s24: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The First Watch',
    text:
      'Try it now â€” not as an exercise, but as a look.\n\n' +
      'Let the field be there. Let the grief be there. Let the anger at Duryodhana be there. Let the bow lie where it fell.\n\n' +
      'Now notice: something is aware of all of it. Something was aware of the grief before you named it. Something is aware of you reading this line.\n\n' +
      'That something did not appear when you began. It did not need to be produced. It has been quietly doing what it does â€” the way the sun has been quietly shining while your house was dark.\n\n' +
      'You do not have to become it. You have only to stop pretending you are only the things it sees.',
    choices: [
      { text: 'Rest in the noticing.', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 4 }, tag: 'rested_in_noticing', log: 'Arjuna rested in the noticing.', next: 'c1s25' },
      { text: 'Try harder to notice it. Grip it.', fx: { rajas: 6, attachment: 4, clarity: 4 }, tag: 'gripped_noticing', log: 'Arjuna tried harder, gripping the noticing.', next: 'c1s25' }
    ],
    reflect: 'What did you notice just now â€” before you tried to notice it? Write it before the trying covers it over.'
  },

  c1s25: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Reins',
    text:
      'Krishna\'s hands are still on the reins. He has not moved the chariot an inch.\n\n' +
      '"You are not required to fight this morning," he says. "You are required to see. When you see, the fighting either happens or does not â€” but it will not happen through a man who is asleep.\n\n' +
      'The armies will stand here until the sun is high. They are patient. Anger is always patient when it has been fed.\n\n' +
      'Sit a little longer. Let the seeing settle into your bones. The bow has waited this long."\n\n' +
      'He looks at you with those clear eyes.\n\n' +
      '"When you do pick it up, you will pick it up differently. I promise you nothing else."',
    choices: [
      { text: '"What if I never pick it up?"', fx: { clarity: 6, witness_depth: 5, tamas: 2 }, tag: 'asked_never_pick_up', log: 'Arjuna asked what if he never picks it up.', next: 'c1s26' },
      { text: '"What if I pick it up and nothing is different?"', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'asked_nothing_different', log: 'Arjuna asked what if nothing is different.', next: 'c1s26' },
      { text: 'Sit a little longer.', fx: { sattva: 7, witness_depth: 6, clarity: 4 }, tag: 'sat_longer', log: 'Arjuna sat a little longer.', next: 'c1s26' }
    ]
  },

  c1s26: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Question of Duty',
    text:
      '"Krishna, if the self cannot be killed, then why does the war matter? If none of this is real, why should I do anything at all?\n\n' +
      'And if it is real, why should I act as if it were not?\n\n' +
      'You tell me to see the one who sees. But the field is in front of me. The blood will be real. The widows will be real. What is my duty, then, in a field where everything is real and nothing is real at once?"\n\n' +
      'The question is honest. You are not trying to win an argument. You are trying to find the ground under your feet.',
    choices: [
      { text: 'Wait for the answer. Do not fill the silence.', fx: { sattva: 6, clarity: 6, surrender: 4, witness_depth: 4 }, tag: 'waited_silently', log: 'Arjuna waited for the answer.', next: 'c1s27' },
      { text: '"Answer me plainly. No more images."', fx: { rajas: 6, clarity: 4, surrender: 2 }, tag: 'demanded_plain_answer', log: 'Arjuna demanded a plain answer.', next: 'c1s27' }
    ]
  },

  c1s27: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Heaviness of the Field',
    text:
      '"The field is real," Krishna says. "Do not let anyone tell you otherwise. The arrow has an edge. The wound has a voice. The dead are dead.\n\n' +
      'And what is real in them is not what dies. Both are true. This is not a trick; it is a wider seeing.\n\n' +
      'Your duty is not to make the field unreal. Your duty is to act on it from the widest seeing you have â€” not from the narrowest.\n\n' +
      'From the narrowest: I must win, I must not lose, I must be the king. From the widest: this is the field where I stand, these are the actions in front of me, and the fruit belongs to the whole.\n\n' +
      'When the seeing is wide, the action is not lighter. It is cleaner."\n\n' +
      'He lets the last word sit. "Cleaner" is a strange word on a battlefield.',
    lesson: {
      term: 'Karma',
      title: 'Action and its trace',
      body: 'Karma is not punishment. It is the trace action leaves. Act from the widest seeing and the trace is clean; act from the narrowest and you carry the field home.'
    },
    choices: [
      { text: '"I want to act cleanly."', fx: { sattva: 7, clarity: 7, witness_depth: 5, surrender: 4 }, tag: 'wanted_clean_action', log: 'Arjuna said: I want to act cleanly.', next: 'c1s28' },
      { text: '"I am not sure I know what clean means."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'unsure_clean', log: 'Arjuna admitted he is not sure what clean means.', next: 'c1s28' }
    ]
  },

  c1s28: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Small Step',
    text:
      '"Begin with what is in front of you," Krishna says. "Not with the whole field.\n\n' +
      'The whole field cannot be carried by a man â€” that is the burden you have been trying to lift. The whole field is not your doing.\n\n' +
      'Your doing is smaller than you think, and more exact.\n\n' +
      'This morning: one bow, one chariot, one decision about where to look. When that is clean, the next thing will be given to you. You will not have to plan the whole war. You will only have to see the next thing.\n\n' +
      'Karma Yoga is not a plan. It is the next thing, done cleanly."',
    lesson: {
      term: 'Nishkama Karma',
      title: 'The next thing, done cleanly',
      body: 'The whole field is not yours to carry. The next thing is. Act from the widest seeing you have on the smallest thing in front of you.'
    },
    choices: [
      { text: '"Show me the next thing."', fx: { clarity: 8, sattva: 6, surrender: 4 }, tag: 'asked_next_thing', log: 'Arjuna asked to see the next thing.', next: 'c1s29' },
      { text: '"I am afraid I will see only my own feet."', fx: { witness_depth: 6, clarity: 5, sattva: 4 }, tag: 'afraid_feet', log: 'Arjuna was afraid he would only see his own feet.', next: 'c1s29' }
    ]
  },

  c1s29: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Sun Above the Plain',
    text:
      'The sun is above the plain now. The shadow of the chariot falls long on the earth.\n\n' +
      'Nothing has happened. The armies still stand. The grandfather is still waiting. The cousin is still standing in his chariot like cloth pretending to be a flag.\n\n' +
      'But this hour has been a small war of its own â€” a war fought without a single arrow. You have walked into the dark and asked who walks. You have refused to fight and refused to pretend the refusal was pure. You have looked at the deathless and wondered if it is a comfort or a seeing.\n\n' +
      'You are still here.\n\n' +
      'That is the first victory. Not a victory over an enemy â€” a victory over the idea that you had to be someone in order to stand.',
    choices: [
      { text: 'Breathe. Let the hour be enough.', fx: { sattva: 7, witness_depth: 7, clarity: 6, surrender: 4 }, tag: 'breathed', log: 'Arjuna breathed, and let the hour be enough.', next: 'c1s30' }
    ]
  },

  c1s30: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Field Is Still',
    text:
      'Krishna finally speaks, and his voice is the quiet that comes after rain.\n\n' +
      '"You have seen the grief. You have seen the one who grieves. You have seen that refusal is still action, and that the deathless is not a comfort but a seeing.\n\n' +
      'This is the first chapter. It has no doctrine. It only has one thing: the question â€” why can I not act?\n\n' +
      'You cannot act because you have been trying to act as one thing while being another. You cannot act because the action has been asked to carry the weight of your whole name. You cannot act because you have not yet seen that the one who acts and the one who watches are on the same chariot.\n\n' +
      'Now go and look at the bow again. Not to pick it up. Just to look.\n\n' +
      'What do you see?"\n\n' +
      'The bow lies on the earth. The sun moves a hand\'s width. The field waits.',
    choices: [
      { text: 'Look at the bow. See it clearly.', fx: { clarity: 6, sattva: 5, witness_depth: 5 }, tag: 'looked_at_bow', log: 'Arjuna looked at the bow clearly.', next: 'c1x1' }
    ],
    reflect: 'What have you seen in these scenes? Not what you learned â€” what have you seen? Write it now, before it fades.'
  }

});
