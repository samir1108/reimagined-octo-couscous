/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 1 · SANKATA · The Narrow Place  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c1s1: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'Kurukshetra',
    text:
      "Two armies stretch across the plain like two oceans that have forgotten they are the same water.\n\n" +
      "The conch shells are silent. The banners wait. Your chariot stands between them — neither this side, nor that.\n\n" +
      "Krishna holds the reins. He has not spoken yet. His hands are still on the leather, and his eyes are not on the battlefield. They are on YOU.\n\n" +
      "Your palms are wet. Your mouth is dry. The bow in your hand feels like it belongs to someone else — someone who once knew what to do.\n\n" +
      "Somewhere behind you, a horse stamps the earth. The sound is very loud. Everything else is louder.",
    choices: [
      { text: 'Look at both armies. See them clearly.', fx: { clarity: 6, witness_depth: 4, attachment: 2 }, tag: 'saw_clearly', log: 'Arjuna looked at both armies — saw faces, not enemies.', next: 'c1s2' },
      { text: 'Look only at those you love across the field.', fx: { attachment: 10, rajas: 5, clarity: -2 }, tag: 'saw_loved', log: 'Arjuna looked only at the faces of loved ones.', next: 'c1s2' },
      { text: 'Look at nothing. Stare at the ground.', fx: { tamas: 8, clarity: -4, rajas: -2 }, tag: 'saw_nothing', log: 'Arjuna stared at the ground and saw nothing.', next: 'c1s2' }
    ]
  },

  c1s2: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'What I See',
    text:
      '"Krishna," you say, and your voice sounds far away from yourself.\n\n' +
      '"I see my grandfather across the field. Bhishma — the one who taught me to hold a bow before I could hold a word. I see my teacher Drona, who shaped my hands. I see cousins I played with, brothers of my own blood.\n\n' +
      'If I win this war, I win by killing them. If I lose, they kill me.\n\n' +
      'Tell me — what is the use of a kingdom won this way? What is the use of victory if it stands on their bones?"\n\n' +
      'The words come out slowly. You did not plan them. They have been waiting behind your teeth for days.',
    choices: [
      { text: 'Let the grief rise. Do not push it away.', fx: { clarity: 5, sattva: 4, witness_depth: 5 }, tag: 'allowed_grief', log: 'Arjuna allowed grief to rise. He watched it.', next: 'c1s3' },
      { text: 'Force the grief down. A warrior does not weep.', fx: { rajas: 8, attachment: 6, tamas: -3, clarity: -2 }, tag: 'forced_grief', log: 'Arjuna forced the grief down. It went somewhere.', next: 'c1s3' },
      { text: 'Turn to Krishna directly: "What should I do?"', fx: { clarity: 6, surrender: 4, sattva: 2 }, tag: 'asked_directly', log: 'Arjuna asked Krishna directly: "What should I do?"', next: 'c1s3' }
    ]
  },

  c1s3: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The First Question',
    text:
      'Krishna turns. His eyes are calm — not cold, not soft. Just clear, the way still water is clear.\n\n' +
      '"You have spoken of what you see," he says. "Good. Now answer me one thing, Arjuna.\n\n' +
      'Who is the one who sees this grief? Is it you — this body, this name, this story of a man who lost his kingdom? Or is it something watching the man who grieves?"\n\n' +
      'The battlefield is silent. Somewhere a horse shifts its weight. Krishna waits. He does not fill the silence. He lets it ask.',
    choices: [
      { text: '"It is me. I am the one grieving."', fx: { attachment: 10, rajas: 4, clarity: -3 }, tag: 'claimed_grief', log: 'Arjuna claimed the grief as his own.', next: 'c1s4' },
      { text: '"I do not know who sees it."', fx: { clarity: 9, sattva: 5, witness_depth: 8 }, tag: 'admitted_not_knowing', log: 'Arjuna admitted: I do not know who sees it.', next: 'c1s4' },
      { text: '"This is no time for riddles, Krishna."', fx: { rajas: 10, sattva: -4, clarity: -3 }, tag: 'rejected_riddle', log: 'Arjuna rejected the question as a riddle.', next: 'c1s4' }
    ]
  },

  c1s4: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Grandfather',
    text:
      'You look again at Bhishma. He is old now — the same eyes, the same straight back. He once lifted you onto his shoulder so you could see the sunrise over Hastinapura. He said, "Look, Arjuna. The sun does not ask permission to rise."\n\n' +
      'Now he stands against you. His bow is not raised yet. He is waiting.\n\n' +
      'He knows what is coming. He has always known.\n\n' +
      '"Krishna," you whisper, "he is not my enemy. He never was. How can I...?"\n\n' +
      'The words do not finish. Some sentences do not have an end.',
    choices: [
      { text: 'Sit with this. Let it be unfinished.', fx: { sattva: 5, clarity: 4, witness_depth: 5 }, tag: 'sat_with_unfinished', log: 'Arjuna sat with the unfinished grief.', next: 'c1s5' },
      { text: 'Ask Krishna: "Does he know? Does he know what I must do?"', fx: { clarity: 5, surrender: 3 }, tag: 'asked_bhishma', log: 'Arjuna asked if Bhishma knows what must happen.', next: 'c1s5' },
      { text: 'Turn away from the sight of him.', fx: { tamas: 6, attachment: 5, clarity: -3 }, tag: 'turned_from_bhishma', log: 'Arjuna turned away from Bhishma.', next: 'c1s5' }
    ]
  },

  c1s5: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Bow Falls',
    text:
      'Krishna turns to you fully now.\n\n' +
      '"Sit down," he says quietly. It is not a command. It is an invitation.\n\n' +
      'You look at him. Then at the bow in your hand. It weighs nothing. And it weighs everything.\n\n' +
      'You let it fall.\n\n' +
      'The sound it makes on the earth is small — softer than you expected. Krishna does not pick it up. He does not tell you to. He simply waits, and lets the sound finish.\n\n' +
      '"Now," he says, "we can begin."',
    choices: [
      { text: 'Sit. Listen.', fx: { sattva: 6, clarity: 6, witness_depth: 6, rajas: -4 }, tag: 'sat_and_listened', log: 'Arjuna sat and listened.', next: 'c1s6' },
      { text: '"Begin what? I have already lost everything."', fx: { attachment: 6, tamas: 4, clarity: 2 }, tag: 'asked_begin_what', log: 'Arjuna asked: "Begin what?"', next: 'c1s6' }
    ]
  },

  c1s6: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Bow Weighs Nothing',
    text:
      '"You say the bow weighs everything," Krishna says. "And also that it weighs nothing. Both are true.\n\n' +
      'The bow is not the weight. The hand is the weight. The one who holds the hand — that is the weight.\n\n' +
      'When you act as Arjuna, the prince, the son, the warrior — the bow weighs everything. When you act as that which sees, the bow is only wood and string.\n\n' +
      'This is not a trick. It is not a way to escape. It is a way to be here, fully, without being crushed."',
    lesson: {
      term: 'Karma Yoga',
      title: 'First seeing',
      body: 'The weight is never in the object. It is in the one who holds it. Move the centre of the holding and the same bow becomes light.'
    },
    choices: [
      { text: '"Show me how."', fx: { clarity: 6, surrender: 5, sattva: 3 }, tag: 'asked_show_me', log: 'Arjuna asked: "Show me how."', next: 'c1s7' },
      { text: '"And if I cannot?"', fx: { clarity: 4, rajas: 3, tamas: 2 }, tag: 'asked_if_i_cannot', log: 'Arjuna asked: "And if I cannot?"', next: 'c1s7' },
      { text: 'Say nothing. Let the words settle.', fx: { sattva: 6, clarity: 4, witness_depth: 5 }, tag: 'let_words_settle', log: 'Arjuna was silent. The words settled.', next: 'c1s7' }
    ]
  },

  c1s7: {
    ch: 1,
    voice: 'ARJUNA',
    title: 'The Question of Action',
    text:
      '"Krishna, if seeing this grief is wisdom, then should I simply not act? If action leads to suffering, is inaction better?\n\n' +
      'Tell me — should I walk away from this field?"\n\n' +
      'The words come out before you have decided to say them. But they are true. They are the question underneath all the other questions.\n\n' +
      'The wind moves across the plain. The banners lift, and fall, and lift again.',
    choices: [
      { text: 'Consider walking away. Test the thought.', fx: { tamas: 5, clarity: 2 }, tag: 'tested_walking_away', log: 'Arjuna tested the thought of walking away.', next: 'c1s8' },
      { text: 'Wait for Krishna — do not decide yet.', fx: { sattva: 4, clarity: 4 }, tag: 'waited_for_krishna', log: 'Arjuna waited for Krishna without deciding.', next: 'c1s8' }
    ]
  },

  c1s8: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'Karmaṇy Evādhikāras Te',
    text:
      'Krishna smiles — not at you, but at something you cannot see.\n\n' +
      '"You think inaction is an option," he says. "It is not. Even sitting still, the mind acts. Even silence, breath, and thought are action.\n\n' +
      'You cannot escape action. But you can change how you act — and for what.\n\n' +
      'Listen. This is the heart of it:',
    verse: {
      devanagari: 'कर्मण्येवाधिकारस्ते मा फलेषु कदाचन।\nमा कर्मफलहेतुर्भूर्मा ते सङ्गोऽस्त्वकर्मणि॥',
      iast: "karmaṇy evādhikāras te mā phaleṣu kadācana\nmā karmaphalahetur bhūr mā te saṅgo 'stv akarmaṇi",
      translation: 'You have a right to action alone, never to its fruits. Do not let the fruits be your motive. Do not let inaction be your refuge.',
      source: 'Bhagavad Gita 2.47'
    },
    text2:
      '"You are not asked to give up action," Krishna continues. "You are asked to give up the grabbing.\n\n' +
      'Act. Do what is to be done. But do not let the fruit be the reason. The fruit will come. It always does. But it is not yours to hold."',
    lesson: {
      term: 'Phala',
      title: 'The fruit and the demand',
      body: 'The fruit is not the enemy. The demand for the fruit is the enemy. Action is yours; outcome is the whole field’s.'
    },
    choices: [
      { text: 'Try to feel this. Let the fruit go — right now.', fx: { attachment: -12, sattva: 8, clarity: 6, surrender: 5 }, tag: 'released_fruit', log: 'Arjuna tried to release the fruit of action.', next: 'c1s9' },
      { text: 'Hold the fruit. Demand to know the result first.', fx: { attachment: 10, rajas: 6 }, tag: 'held_fruit', log: 'Arjuna demanded to know the result before acting.', next: 'c1s9' },
      { text: 'Listen silently. Let the words settle.', fx: { sattva: 6, clarity: 4, witness_depth: 4 }, tag: 'listened_silently', log: 'Arjuna listened silently. The words settled.', next: 'c1s9' }
    ]
  },

  c1s9: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'A Test of Action',
    text:
      'A small test, then — not a war. Only a moment.\n\n' +
      'A trader on the road, one hour before a choice. A business deal that will make him wealthy, but by betraying a friend\'s trust.\n\n' +
      'He knows the fruit. He can feel it — the money, the house, the safety. What is he holding?\n\n' +
      'You are not him. But you have been him. Somewhere. In some smaller way.\n\n' +
      'The trader stands at the fork in the road. His hands are on the reins of nothing. His horse waits. The thought has already been thought — the deal is as good as done in his mind. All that is left is the word yes.',
    choices: [
      { text: 'He holds the fruit. So does everyone.', fx: { clarity: 5, attachment: 4 }, tag: 'saw_holding', log: 'Arjuna saw: everyone holds the fruit.', next: 'c1s10' },
      { text: 'He can put it down. Even now.', fx: { sattva: 7, attachment: -8, clarity: 5, surrender: 4 }, tag: 'saw_putting_down', log: 'Arjuna saw: it can be put down, even now.', next: 'c1s10' },
      { text: 'Ask: what would the trader do if he were not afraid?', fx: { clarity: 8, witness_depth: 5, attachment: -4 }, tag: 'asked_traders_fear', log: 'Arjuna asked what the trader would do without fear.', next: 'c1s10' }
    ],
    reflect: 'Where in your life are you holding the fruit — calculating the reward before the action? Do not fix it. Just see it.'
  },

  c1s10: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'Svabhava',
    text:
      '"Now," Krishna says, "a question you have not asked yet.\n\n' +
      'What is your own nature? Not your duty — that comes later. First, your svabhava. The shape of your own life when no one is watching.\n\n' +
      'Your own duty, done imperfectly, is better than another\'s duty done perfectly. Why? Because when you do another\'s dharma, you are split. Part of you acts. Part of you watches and knows it is a lie.\n\n' +
      'When you do your own dharma — even badly — you are whole."',
    choices: [
      { text: 'Ask: "How do I know my own nature?"', fx: { clarity: 6, sattva: 5, witness_depth: 5 }, tag: 'asked_own_nature', log: 'Arjuna asked how to know his own nature.', next: 'c1s11' },
      { text: '"But doing my own badly hurts people too."', fx: { attachment: 6, clarity: 3, surrender: 3 }, tag: 'worried_harm', log: 'Arjuna worried about harm from imperfect action.', next: 'c1s11' }
    ]
  },

  c1s11: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Sun and the Rain',
    text:
      '"Look at what moves you," Krishna says. "Not what you think should move you. Not what impresses others.\n\n' +
      'Your svabhava is written in what you cannot help doing well, and cannot help wanting.\n\n' +
      'Sun does not ask if shining is right. Rain does not consult before falling. Yet the sun shines and the rain falls without harm.\n\n' +
      'A farmer cannot help but love the field. A warrior cannot help but stand at the front. A teacher cannot help but speak. This is not ego. This is nature.\n\n' +
      'Find it. Then do it, without hesitation."',
    lesson: {
      term: 'Svabhava',
      title: 'The shape of your life',
      body: 'Svabhava is not chosen. It is recognised — in what you cannot help doing well, and cannot help wanting.'
    },
    choices: [
      { text: 'Search inside. What have I always done?', fx: { clarity: 8, sattva: 6, attachment: -4, witness_depth: 4 }, tag: 'searched_inside', log: 'Arjuna searched for his natural inclination.', next: 'c1s12' },
      { text: '"But my nature may be wrong."', fx: { clarity: 3, tamas: 3, rajas: 2 }, tag: 'nature_may_be_wrong', log: 'Arjuna worried his nature might be wrong.', next: 'c1s12' }
    ]
  },

  c1s12: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Bow, Picked Up',
    text:
      'The sun has moved a hand\'s width in the sky.\n\n' +
      'The armies still wait. The conch shells still hang silent. Nothing has changed on the outside.\n\n' +
      'But something has shifted on the inside.\n\n' +
      'You are sitting on the earth of Kurukshetra. Your bow lies beside you where you dropped it. Krishna sits near, still, watching nothing in particular — which is to say, watching everything.\n\n' +
      'For the first time in a long time, you are not about to do anything.\n\n' +
      'You are just here. And you are seeing.',
    choices: [
      { text: 'Pick up the bow.', fx: { sattva: 6, clarity: 5, witness_depth: 6, surrender: 4 }, tag: 'picked_up_bow', log: 'Arjuna picked up the bow — not as a warrior, but as that which sees.', next: 'c1s13' },
      { text: 'Leave the bow. Ask what comes next.', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'left_bow', log: 'Arjuna left the bow and asked what comes next.', next: 'c1s13' }
    ]
  }

});
