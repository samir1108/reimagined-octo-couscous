/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 3 · SVABHAVA · Your Own Nature  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c3s1: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Question Beneath',
    text:
      'The arrow has flown. You do not see where it lands.\n\n' +
      'Krishna does not look at the field. He looks at you — the way a mirror looks at a face, without judgment, without flattery.\n\n' +
      '"You have acted," he says. "Now the harder question.\n\n' +
      'Who acted?\n\n' +
      'Not the warrior — that is a role. Not the prince — that is a story. Not the son — that is a wound. Who is the one who raised the bow?"\n\n' +
      'You open your mouth. Nothing comes. The question is not asking for an answer. It is asking for a seeing.\n\n' +
      'The dust of the plain settles around the chariot wheels. The war has begun in earnest now — a noise like a thousand rivers starting at once.',
    choices: [
      { text: '"I acted. I am the one who raised the bow."', fx: { attachment: 8, clarity: 2, rajas: 4 }, tag: 'i_acted', log: 'Arjuna said: I acted.', next: 'c3s2' },
      { text: '"I do not know who acted."', fx: { clarity: 8, witness_depth: 7, sattva: 4 }, tag: 'dont_know_who', log: 'Arjuna admitted: I do not know who acted.', next: 'c3s2' },
      { text: '"Something acted through me."', fx: { surrender: 7, clarity: 6, witness_depth: 5, sattva: 3 }, tag: 'something_acted', log: 'Arjuna said: something acted through me.', next: 'c3s2' }
    ]
  },

  c3s2: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'Svabhava',
    text:
      '"Your nature," Krishna says, "is not what you do. It is not what you have done. It is not what you will do.\n\n' +
      'Your nature is the shape of your own life when no one is watching. It is what remains when the roles are stripped away — the prince, the son, the warrior, the man who lost his kingdom.\n\n' +
      'Look at a river. It does not decide to flow. It flows. Look at a fire. It does not decide to burn. It burns. This is svabhava — the nature that is not chosen, but is.\n\n' +
      'You have been trying to be someone. You have been trying to act as someone. But your nature has been waiting for you to stop trying."',
    lesson: {
      term: 'Svabhava',
      title: 'The shape of your life',
      body: 'Svabhava is not chosen, it is recognised. When the roles are removed, what is left? That is the ground the whole life stands on.'
    },
    choices: [
      { text: '"How do I find it? I have been trying for so long."', fx: { clarity: 6, sattva: 4, surrender: 3 }, tag: 'how_find_nature', log: 'Arjuna asked how to find his nature.', next: 'c3s3' },
      { text: '"What if my nature is to be a warrior — and that is wrong?"', fx: { attachment: 5, clarity: 4, rajas: 3 }, tag: 'nature_wrong', log: 'Arjuna worried his nature might be wrong.', next: 'c3s3' }
    ]
  },

  c3s3: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Four Kinds',
    text:
      '"There are four kinds of nature," Krishna says. "Not four castes — four shapes of the same water.\n\n' +
      'Some are born to lead — their nature is to stand at the front, to bear the weight of others.\n\n' +
      'Some are born to fight — their nature is to meet resistance, to protect, to defend.\n\n' +
      'Some are born to make — their nature is to shape, to build, to bring order from chaos.\n\n' +
      'Some are born to serve — their nature is to give, to hold, to sustain.\n\n' +
      'None is higher. None is lower. Each is a way the same river reaches the sea.\n\n' +
      'Which shape are you — not what you have been told, but what you have always been?"',
    choices: [
      { text: 'The one who leads. The weight of others is familiar.', fx: { rajas: 6, sattva: 4, clarity: 4 }, tag: 'nature_leader', log: 'Arjuna felt the nature of the leader.', next: 'c3s4' },
      { text: 'The one who fights. Resistance is where I come alive.', fx: { rajas: 8, clarity: 4, attachment: 2 }, tag: 'nature_warrior', log: 'Arjuna felt the nature of the warrior.', next: 'c3s4' },
      { text: 'The one who makes. I have always been shaping.', fx: { sattva: 5, clarity: 5, witness_depth: 3 }, tag: 'nature_maker', log: 'Arjuna felt the nature of the maker.', next: 'c3s4' },
      { text: 'The one who serves. I have always been holding.', fx: { sattva: 6, surrender: 5, clarity: 4 }, tag: 'nature_servant', log: 'Arjuna felt the nature of the servant.', next: 'c3s4' }
    ]
  },

  c3s4: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'Your Own Dharma',
    text:
      '"Better," Krishna says, "to do your own duty imperfectly than to do another\'s duty perfectly.\n\n' +
      'When you do another\'s dharma, you are split. Part of you acts. Part of you watches — and knows it is a lie.\n\n' +
      'The warrior who tries to be a merchant is a merchant who cannot make change. The merchant who tries to be a warrior is a warrior who cannot hold a bow.\n\n' +
      'But the warrior who does his own duty — even badly, even fearfully — is whole.\n\n' +
      'This is not a rule. It is a seeing. Look at where you split yourself. Look at where you wear another\'s skin. That is where your suffering lives."',
    verse: {
      devanagari: 'श्रेयान्स्वधर्मो विगुणः परधर्मात्स्वनुष्ठितात्।\nस्वधर्मे निधनं श्रेयः परधर्मो भयावहः॥',
      iast: 'śreyān svadharmo viguṇaḥ paradharmāt svanuṣṭhitāt\nsvadharme nidhanaṁ śreyaḥ paradharmo bhayāvahaḥ',
      translation: 'Better your own duty done imperfectly than another’s duty done well. Better to die in your own duty — another’s duty brings danger.',
      source: 'Bhagavad Gita 3.35'
    },
    choices: [
      { text: '"I have been wearing another\'s skin for years."', fx: { clarity: 8, attachment: -6, sattva: 5, witness_depth: 4 }, tag: 'wore_skin', log: 'Arjuna admitted wearing another’s skin.', next: 'c3s5' },
      { text: '"How do I take it off?"', fx: { clarity: 7, surrender: 4, sattva: 4 }, tag: 'how_take_off', log: 'Arjuna asked how to take the skin off.', next: 'c3s5' },
      { text: '"What if the skin has become my nature?"', fx: { tamas: 4, clarity: 3, attachment: 4 }, tag: 'skin_nature', log: 'Arjuna wondered if the skin has become his nature.', next: 'c3s5' }
    ]
  },

  c3s5: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Inclination',
    text:
      'Krishna asks you to close your eyes.\n\n' +
      '"Forget the war," he says. "Forget the kingdom. Forget the grandfather. Forget the cousin. Forget the bow.\n\n' +
      'What is left? What is the thing you cannot help doing well — the thing you would do even if no one paid you, even if no one saw, even if it cost you?\n\n' +
      'That is your svabhava. It is not a choice. It is a recognition."\n\n' +
      'You close your eyes. The field is still there — but quieter now. And underneath the silence, something is stirring. Something that has always been there.',
    choices: [
      { text: 'It is the bow. It has always been the bow.', fx: { sattva: 7, clarity: 6, witness_depth: 5, attachment: -3 }, tag: 'always_the_bow', log: 'Arjuna recognised: it has always been the bow.', next: 'c3s6' },
      { text: 'It is something else. Something I have ignored.', fx: { clarity: 8, witness_depth: 6, surrender: 4, sattva: 4 }, tag: 'something_ignored', log: 'Arjuna recognised something he has ignored.', next: 'c3s6' },
      { text: 'I do not know. And that is honest.', fx: { witness_depth: 8, clarity: 5, sattva: 3 }, tag: 'dont_know_honest', log: 'Arjuna admitted he does not know.', next: 'c3s6' }
    ],
    reflect: 'What is the thing you cannot help doing well — the thing you would do even if no one saw? Do not decide. Just notice what arises.'
  },

  c3s6: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Sun and the Rain',
    text:
      '"The sun does not ask permission to rise," Krishna says. "The rain does not consult before falling.\n\n' +
      'Yet the sun shines and the rain falls without harm.\n\n' +
      'A farmer cannot help but love the field. A warrior cannot help but stand at the front. A teacher cannot help but speak. A mother cannot help but hold.\n\n' +
      'This is not ego. This is nature. The ego says: I am doing this. Nature says: this is being done.\n\n' +
      'When you act from nature, you are not making a choice. You are remembering what you already are. And the action — even the hard action, even the terrible action — becomes clean."',
    choices: [
      { text: '"But my nature may lead me to harm."', fx: { attachment: 5, clarity: 4, rajas: 3 }, tag: 'nature_may_harm', log: 'Arjuna worried his nature may harm.', next: 'c3s7' },
      { text: '"Then I must do what I am — not what I should be."', fx: { sattva: 8, clarity: 6, surrender: 5, witness_depth: 4 }, tag: 'do_what_i_am', log: 'Arjuna saw: do what I am, not what I should be.', next: 'c3s7' }
    ]
  },

  c3s7: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Ego and the Nature',
    text:
      '"The ego will tell you," Krishna says, "that your nature is your enemy. That your nature is the thing you must overcome.\n\n' +
      'This is a lie. The ego is the one who has been fighting your nature — and calling the fight self-improvement.\n\n' +
      'Your nature is not your enemy. Your nature is your path. The ego is the one who makes you doubt it.\n\n' +
      'When you act from nature, the ego is quiet. It has nothing to say. It cannot claim the action — because the action is not yours, it is the nature\'s.\n\n' +
      'This is the beginning of freedom: to act from what you are, not from what you think you should be."',
    lesson: {
      term: 'Ahamkara',
      title: 'The editor of the act',
      body: 'The ego is not the actor. It is the editor who takes credit and assigns blame after the fact. Act from nature and the editor falls silent.'
    },
    choices: [
      { text: '"My ego has been very loud."', fx: { clarity: 5, sattva: 4, witness_depth: 5, attachment: -3 }, tag: 'ego_loud', log: 'Arjuna admitted his ego has been loud.', next: 'c3s8' },
      { text: '"How do I quiet it?"', fx: { clarity: 7, surrender: 4, sattva: 4 }, tag: 'how_quiet_ego', log: 'Arjuna asked how to quiet the ego.', next: 'c3s8' }
    ]
  },

  c3s8: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Small Voice',
    text:
      'You sit. The field is still. The armies have not moved.\n\n' +
      'Somewhere, a small voice speaks.\n\n' +
      'It is not the voice of the ego — that one is loud, certain, afraid. It is not the voice of the grandfather — that one is memory, and love, and grief.\n\n' +
      'It is a quieter voice. It has been there all along. It has been drowned out by the others — the voices of should, of fear, of what others expect.\n\n' +
      'And now, in the silence, it speaks. It says something simple. It says something you have always known.',
    choices: [
      { text: 'Listen. Do not interrupt.', fx: { witness_depth: 10, sattva: 6, clarity: 5 }, tag: 'listened_small_voice', log: 'Arjuna listened to the small voice.', next: 'c3s9' },
      { text: '"What is it saying?"', fx: { clarity: 6, witness_depth: 5, sattva: 3 }, tag: 'what_saying', log: 'Arjuna asked what the small voice is saying.', next: 'c3s9' },
      { text: '"I am afraid to hear it."', fx: { attachment: 5, clarity: 4, witness_depth: 5 }, tag: 'afraid_hear', log: 'Arjuna was afraid to hear it.', next: 'c3s9' }
    ]
  },

  c3s9: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Path of the Heart',
    text:
      '"The small voice," Krishna says, "is not a voice. It is a knowing. It does not argue. It does not persuade. It simply knows.\n\n' +
      'This knowing is not yours. It is not the ego\'s. It is not the mind\'s. It is the knowing of your nature — the same knowing that tells the sun to shine and the rain to fall.\n\n' +
      'You have been ignoring it for years. You have been overriding it with thought, with fear, with calculation. But it has never left you.\n\n' +
      'When you act from this knowing, the action is whole. It does not require approval. It does not require certainty. It requires only that you listen."',
    choices: [
      { text: '"I have been ignoring it for years."', fx: { clarity: 6, attachment: -5, witness_depth: 5, sattva: 4 }, tag: 'ignored_knowing', log: 'Arjuna admitted ignoring the knowing.', next: 'c3s10' },
      { text: '"Then I must listen now."', fx: { sattva: 7, clarity: 6, surrender: 5, witness_depth: 4 }, tag: 'listen_now', log: 'Arjuna resolved to listen now.', next: 'c3s10' }
    ]
  },

  c3s10: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Question of the Heart',
    text:
      'Krishna asks you one final question — not a riddle, not a test, but a question that has been waiting.\n\n' +
      '"If you knew," he says, "that no one would ever know what you did — no one would ever praise you, no one would ever remember — what would you do?\n\n' +
      'What is the action that is so much yours that it does not need a witness?"\n\n' +
      'The question is not asking for an answer. It is asking for a recognition.',
    choices: [
      { text: '"I would fight. Not for victory — for the fight itself."', fx: { sattva: 8, clarity: 7, witness_depth: 6, surrender: 5 }, tag: 'fight_for_fight', log: 'Arjuna would fight for the fight itself.', next: 'c3s11' },
      { text: '"I would do something else. Something I have not done yet."', fx: { clarity: 7, witness_depth: 5, surrender: 4 }, tag: 'something_not_yet', log: 'Arjuna would do something he has not done yet.', next: 'c3s11' },
      { text: '"I do not know. But I would listen to the knowing."', fx: { witness_depth: 8, sattva: 5, clarity: 5 }, tag: 'would_listen', log: 'Arjuna would listen to the knowing.', next: 'c3s11' }
    ]
  },

  c3s11: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'Svabhava and Karma',
    text:
      '"Now," Krishna says, "you have the two halves of the teaching.\n\n' +
      'Karma Yoga is action without grasping. Svabhava is action without pretending.\n\n' +
      'When you act from your nature — without grasping the fruit, without pretending to be someone else — the action is complete. It does not bind. It does not wound.\n\n' +
      'This is not a technique. It is a seeing. It is not something you add to yourself. It is something you stop covering up.\n\n' +
      'You have been trying to be good. You have been trying to be right. You have been trying to be what others need. Now — simply be what you are. And act."',
    lesson: {
      term: 'Svadharma',
      title: 'Two halves of one seeing',
      body: 'Action without grasping; action without pretending. When both are true the deed is whole — it neither binds you nor wounds you.'
    },
    choices: [
      { text: '"I am ready."', fx: { sattva: 8, clarity: 7, surrender: 6, witness_depth: 5 }, tag: 'i_am_ready', log: 'Arjuna said: I am ready.', next: 'c3s12' },
      { text: '"I am not ready. But I will act anyway."', fx: { clarity: 8, witness_depth: 6, surrender: 5, sattva: 4 }, tag: 'not_ready_will_act', log: 'Arjuna said: not ready, but I will act anyway.', next: 'c3s12' }
    ]
  },

  c3s12: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Skinning of the Bow',
    text:
      'You look at the bow in your hand.\n\n' +
      'It is the same bow. It has been the same bow all along. But now you see it differently.\n\n' +
      'It is not a weapon. It is not a burden. It is not a symbol.\n\n' +
      'It is the shape of your own nature — made of wood and string, yes, but also of something else. Something you have always known.\n\n' +
      'The sun is high now. The field is clear. The armies have not moved — but the one who holds the bow has.\n\n' +
      'You are no longer Arjuna, the prince, the son, the warrior. You are Arjuna — the one who has always been here. The one who was always going to pick up the bow.\n\n' +
      'And you are ready.',
    choices: [
      { text: 'Lift the bow. Not as a warrior — as that which you are.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 7, attachment: -10 }, tag: 'lifted_bow_as_self', log: 'Arjuna lifted the bow as that which he is.', next: 'c3s13' }
    ],
    reflect: 'What is your svabhava? Not what you do — what you are. Write it now, in your own words, before the seeing fades.'
  }

});
