/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 2 · KARMA · Action Without Grasping  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c2s1: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Field After Rain',
    text:
      'Krishna does not speak for a long time.\n\n' +
      'The sun has climbed higher. The dust of the plain has settled. Somewhere a bird calls — one note, then silence, then the same note again.\n\n' +
      'You are still sitting. The bow is still beside you. But the quality of the sitting has changed.\n\n' +
      'Before, you were sitting because you could not stand. Now you are sitting because you are watching something — not the armies, not the grandfather, not the cousins. Something closer.\n\n' +
      'Krishna finally says: "You have seen the grief. Now see the one who grieves."',
    choices: [
      { text: '"I am watching myself. Is that what you mean?"', fx: { witness_depth: 8, clarity: 6, sattva: 4 }, tag: 'watching_myself', log: 'Arjuna asked if watching himself is what Krishna meant.', next: 'c2s2' },
      { text: '"I only see more confusion."', fx: { tamas: 4, clarity: -2, rajas: 3 }, tag: 'only_confusion', log: 'Arjuna said he only sees more confusion.', next: 'c2s2' },
      { text: 'Say nothing. Keep watching.', fx: { witness_depth: 10, sattva: 5, clarity: 4 }, tag: 'kept_watching', log: 'Arjuna kept watching without speaking.', next: 'c2s2' }
    ]
  },

  c2s2: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Two Birds',
    text:
      '"There is an old image," Krishna says. "Two birds sit on the same branch.\n\n' +
      'One bird eats the fruit — sweet and bitter, ripe and rotten. The other bird does not eat. It only watches.\n\n' +
      'The first bird is you as you have known yourself — the one who acts, who suffers, who hopes, who fears. The second bird is also you — the one who sees all of this without being touched by it.\n\n' +
      'They are on the same branch. They have always been on the same branch.\n\n' +
      'The question is not which bird is real. The question is: which bird are you identified with right now?"',
    lesson: {
      term: 'Purusha',
      title: 'Two birds, one branch',
      body: 'One bird eats; one bird watches. Both are you — but only the watching one is free. Identification is the whole difference.'
    },
    choices: [
      { text: '"I am the eating bird. I am always the eating bird."', fx: { attachment: 8, clarity: 3, witness_depth: 2 }, tag: 'eating_bird', log: 'Arjuna identified with the eating bird.', next: 'c2s3' },
      { text: '"I want to be the watching bird."', fx: { sattva: 6, surrender: 5, clarity: 5, attachment: -4 }, tag: 'wanted_watching_bird', log: 'Arjuna wanted to be the watching bird.', next: 'c2s3' },
      { text: '"Can I be both? Are they both me?"', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'asked_both_birds', log: 'Arjuna asked if he can be both birds.', next: 'c2s3' }
    ]
  },

  c2s3: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'Karma Yoga Defined',
    text:
      '"Karma Yoga," Krishna says, "is not a technique. It is not a method. It is not something you do.\n\n' +
      'It is the natural action of one who is no longer grasping at the fruit.\n\n' +
      'When you act without grasping, the action is complete. It does not leave a residue. It does not create a debt. It does not bind you to a future.\n\n' +
      'Most action is like writing on water — it leaves a mark, and then another mark, and the marks accumulate into a story, and the story becomes a cage.\n\n' +
      'Karma Yoga is action that leaves no mark. Not because you avoid action, but because you act without the one who would be marked."',
    choices: [
      { text: '"That sounds impossible for someone like me."', fx: { tamas: 4, clarity: 2, surrender: 3 }, tag: 'impossible_for_me', log: 'Arjuna said it sounds impossible.', next: 'c2s4' },
      { text: '"What does action without grasping look like — in ordinary life?"', fx: { clarity: 7, sattva: 5, witness_depth: 4 }, tag: 'asked_ordinary_life', log: 'Arjuna asked what it looks like in ordinary life.', next: 'c2s4' },
      { text: '"Is this not just detachment? Coldness?"', fx: { rajas: 4, clarity: 3, attachment: 2 }, tag: 'asked_detachment', log: 'Arjuna asked if this is just detachment.', next: 'c2s4' }
    ]
  },

  c2s4: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Potter and the Wheel',
    text:
      '"Consider the potter," Krishna says. "He shapes the clay. He turns the wheel. He fires the pot.\n\n' +
      'Does he stop to calculate the exact weight of the pot? Does he hold the image of the finished pot in his mind and refuse to work until he is sure of it?\n\n' +
      'No. He works. The wheel turns. The clay yields. The pot emerges — and he does not cling to the pot.\n\n' +
      'If it breaks, he does not break with it. If it is perfect, he does not stop working. He turns the wheel again.\n\n' +
      'This is not coldness. This is freedom — the freedom of the hand that has stopped shaking because it is no longer afraid of what it is making."',
    choices: [
      { text: '"I have always been afraid of what I am making."', fx: { attachment: 6, clarity: 5, sattva: 3 }, tag: 'afraid_of_making', log: 'Arjuna admitted fear of what he is making.', next: 'c2s5' },
      { text: '"But some pots matter more than others."', fx: { attachment: 8, rajas: 4, clarity: 2 }, tag: 'some_pots_matter', log: 'Arjuna said some pots matter more than others.', next: 'c2s5' },
      { text: '"How do I stop the hand from shaking?"', fx: { clarity: 8, surrender: 5, witness_depth: 4 }, tag: 'how_stop_shaking', log: 'Arjuna asked how to stop the hand from shaking.', next: 'c2s5' }
    ]
  },

  c2s5: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Weight of the Fruit',
    text:
      '"You have been taught," Krishna says, "that the fruit is the reason for the action. That the reward justifies the effort. That you must know the outcome before you begin.\n\n' +
      'This is the root of suffering. Not the action itself, but the calculation of the fruit.\n\n' +
      'The warrior who fights for victory is already defeated — because victory is not his to control. The merchant who trades for profit is already robbed — because profit is not his to keep.\n\n' +
      'The action is yours. The fruit is not. Act as if the fruit does not exist. And the action becomes pure.',
    verse: {
      devanagari: 'मा फलेषु कदाचन',
      iast: 'mā phaleṣu kadācana',
      translation: 'Never at any time in the fruits.',
      source: 'Bhagavad Gita 2.47 (fragment)'
    },
    text2:
      '"This is not a denial of the fruit," Krishna adds. "The fruit will come. It always comes. But you will not be its prisoner.\n\n' +
      'The fruit is not the enemy. The demand for the fruit is the enemy."',
    lesson: {
      term: 'Phala',
      title: 'The demand',
      body: 'The fruit will come whether or not you grip it. What you control is the hand — and the hand that grips is the hand that cannot work.'
    },
    choices: [
      { text: '"I cannot imagine acting without wanting the result."', fx: { attachment: 10, clarity: 2, tamas: 3 }, tag: 'cannot_imagine', log: 'Arjuna said he cannot imagine acting without wanting the result.', next: 'c2s6' },
      { text: '"Then what do I use as my compass, if not the fruit?"', fx: { clarity: 9, sattva: 5, witness_depth: 4 }, tag: 'asked_compass', log: 'Arjuna asked what to use as a compass if not the fruit.', next: 'c2s6' },
      { text: '"Is this what you mean by surrender?"', fx: { surrender: 8, clarity: 5, sattva: 4 }, tag: 'asked_surrender', log: 'Arjuna asked if this is what Krishna means by surrender.', next: 'c2s6' }
    ]
  },

  c2s6: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'A Smaller Field',
    text:
      'The war is not the only field.\n\n' +
      'There is another field — smaller, closer.\n\n' +
      'A man is at a desk. He has worked for years on a project. The result is uncertain. His colleagues have stopped believing in it. His own belief has thinned.\n\n' +
      'He knows what he should do — not because he is certain of the result, but because the action itself is right. The work is honest. The work is his.\n\n' +
      'But he is waiting for a guarantee. He is holding the fruit so tightly that his hands cannot work.\n\n' +
      'You have been this man. Perhaps you are this man now.\n\n' +
      'The desk is small. The waiting is large.',
    choices: [
      { text: 'He must act. The guarantee is not his to demand.', fx: { sattva: 8, attachment: -10, clarity: 6, surrender: 4 }, tag: 'man_must_act', log: 'Arjuna saw: the man must act without guarantee.', next: 'c2s7' },
      { text: 'He should wait for certainty.', fx: { tamas: 5, attachment: 6, clarity: -3 }, tag: 'man_waits', log: 'Arjuna thought the man should wait for certainty.', next: 'c2s7' },
      { text: 'Both are true. He must act — and he must know he is afraid.', fx: { witness_depth: 8, clarity: 7, sattva: 5, attachment: -4 }, tag: 'both_true', log: 'Arjuna saw: the man must act and know his fear.', next: 'c2s7' }
    ],
    reflect: 'Where in your life are you holding the fruit so tightly that your hands cannot work? Do not answer with a fix. Answer with what you see.'
  },

  c2s7: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Action and the Actor',
    text:
      '"You think," Krishna says, "that you are the one who acts. But look closer.\n\n' +
      'Is it you who breathes? Is it you who beats your heart? Is it you who grows your hair, digests your food, heals your wounds?\n\n' +
      'You do not do these things. They are done — through you, not by you.\n\n' +
      'When you understand this, the weight of action lifts. You do not stop acting. You act — but you are not the one who acts. You are the space in which action happens.\n\n' +
      'This is not passivity. This is the deepest form of action: action that is not corrupted by the actor."',
    lesson: {
      term: 'Ahamkara',
      title: 'The I-maker',
      body: 'The mind claims the action: “I did this.” That claim is the weight. The action was done through a body, a breath, a world — the claiming is the only extra.'
    },
    choices: [
      { text: '"But I feel responsible. I feel the weight of my choices."', fx: { attachment: 7, clarity: 3, rajas: 3 }, tag: 'feel_responsible', log: 'Arjuna said he feels the weight of his choices.', next: 'c2s8' },
      { text: '"Then who is it that decides?"', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'asked_who_decides', log: 'Arjuna asked who decides.', next: 'c2s8' },
      { text: '"This feels like an excuse to avoid responsibility."', fx: { rajas: 5, clarity: 4, tamas: -2 }, tag: 'called_excuse', log: 'Arjuna wondered if this is an excuse.', next: 'c2s8' }
    ]
  },

  c2s8: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Arrow and the Archer',
    text:
      '"The arrow does not choose its target," Krishna says. "But the archer does. And then the arrow flies — and the archer cannot recall it.\n\n' +
      'This is the nature of action. You choose. You release. And then you are no longer the one who acts — you are the one who watches the arrow fly.\n\n' +
      'If you try to follow the arrow with your mind, you will split yourself. You will be half here, half there. You will not be able to see the next target.\n\n' +
      'Act. Release. Watch. And then act again — from where you are, not from where the arrow is."',
    choices: [
      { text: '"I have been following my arrows for years."', fx: { witness_depth: 7, clarity: 6, attachment: -5 }, tag: 'followed_arrows', log: 'Arjuna admitted following his arrows for years.', next: 'c2s9' },
      { text: '"It feels irresponsible to release and forget."', fx: { attachment: 6, clarity: 3, rajas: 3 }, tag: 'releasing_feels_irresponsible', log: 'Arjuna said it feels irresponsible to release and forget.', next: 'c2s9' }
    ]
  },

  c2s9: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Weight of the Bow',
    text:
      'Krishna picks up the bow. He holds it — not as a weapon, but as an object.\n\n' +
      '"Feel this," he says, and hands it to you.\n\n' +
      'You take it. It is heavier than you remember. It is also lighter than you feared.\n\n' +
      '"The bow has not changed," Krishna says. "Your hand has not changed. What has changed?"\n\n' +
      'You look at the bow. You look at your hand. You look at the field.\n\n' +
      'Something has changed. But you cannot name it. And somehow, the not-naming is the point.',
    choices: [
      { text: '"I am less afraid of it now."', fx: { sattva: 6, clarity: 5, attachment: -4, witness_depth: 4 }, tag: 'less_afraid', log: 'Arjuna is less afraid of the bow now.', next: 'c2s10' },
      { text: '"I am more afraid. Because now I understand."', fx: { clarity: 7, witness_depth: 6, sattva: 3 }, tag: 'more_afraid', log: 'Arjuna is more afraid because he understands.', next: 'c2s10' },
      { text: 'Say nothing. Hold the bow.', fx: { sattva: 8, witness_depth: 6, clarity: 4 }, tag: 'held_bow_silently', log: 'Arjuna held the bow in silence.', next: 'c2s10' }
    ]
  },

  c2s10: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Middle Path',
    text:
      '"You have heard," Krishna says, "that there are two paths: the path of action and the path of renunciation.\n\n' +
      'This is a false division. They are not two paths. They are one path — seen from two sides.\n\n' +
      'The one who acts without grasping is already renouncing. The one who renounces without acting is already acting — through the renunciation itself.\n\n' +
      'Do not run to the forest. Do not stay in the marketplace. Be where you are — and act without the weight of the actor.\n\n' +
      'This is the middle path. It is not the path between two extremes. It is the path that is both extremes at once — and neither."',
    choices: [
      { text: '"I have always been running to one side or the other."', fx: { clarity: 6, sattva: 4, attachment: -4 }, tag: 'running_to_sides', log: 'Arjuna admitted running to one side or the other.', next: 'c2s11' },
      { text: '"Then what do I do — right now, on this field?"', fx: { clarity: 8, surrender: 5, witness_depth: 4 }, tag: 'what_now', log: 'Arjuna asked what to do right now.', next: 'c2s11' }
    ]
  },

  c2s11: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Only Instruction',
    text:
      'Krishna leans forward. His voice is quiet — so quiet that you lean forward too, to hear it.\n\n' +
      '"Do what is in front of you," he says. "Not what is behind. Not what is ahead. Not what you imagine. Not what you fear. What is in front of you.\n\n' +
      'And do it without holding the result. The result will come. It always comes. But you will not be its prisoner.\n\n' +
      'This is the whole of Karma Yoga. There is nothing more to add."\n\n' +
      'He sits back. The conch shells are still silent. The armies still wait.\n\n' +
      'But you are no longer waiting. You are here.',
    choices: [
      { text: '"And the bow?"', fx: { clarity: 6, sattva: 4, surrender: 3 }, tag: 'asked_bow', log: 'Arjuna asked about the bow.', next: 'c2s12' },
      { text: '"And the grandfather?"', fx: { clarity: 6, witness_depth: 5, attachment: -3 }, tag: 'asked_grandfather', log: 'Arjuna asked about the grandfather.', next: 'c2s12' },
      { text: 'Say nothing. Stand up.', fx: { sattva: 8, clarity: 6, witness_depth: 6, surrender: 5 }, tag: 'stood_up', log: 'Arjuna stood up in silence.', next: 'c2s12' }
    ]
  },

  c2s12: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Bow, Raised',
    text:
      'You stand.\n\n' +
      'The bow is in your hand. The field is in front of you. The armies have not moved. The sun has moved — a hand\'s width, no more.\n\n' +
      'Nothing has changed on the outside. Everything has changed on the inside.\n\n' +
      'Krishna stands beside you. He does not smile. He does not nod. He simply stands — the way the sky stands behind the clouds, the way the earth stands beneath the feet.\n\n' +
      'You are not the same Arjuna who sat down.\n\n' +
      'You raise the bow. Not as a warrior. Not as a prince. Not as a son. Not as a man who has lost everything and is trying to win it back.\n\n' +
      'You raise it as that which sees.\n\n' +
      'And the field — the whole field — becomes clear.',
    choices: [
      { text: 'Release the arrow.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 6, attachment: -10 }, tag: 'released_arrow', log: 'Arjuna released the arrow — as that which sees.', next: 'c2s13' }
    ],
    reflect: 'What have you seen in this chapter? Not what you learned — what have you seen? Write it now, before it fades.'
  }

});
