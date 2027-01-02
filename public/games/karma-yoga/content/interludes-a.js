/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · INTERLUDES A (Chapters 1–3)
   Short passages that close each chapter before the next opens.
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  /* ── Chapter 1 interlude ── */
  c1x1: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Other Side of the Field',
    text:
      'While you were sitting on the earth, the enemy camp was also sitting.\n\n' +
      'An old soldier on the other side watches the sun move. He is thinking of his daughter. He has not seen her in six months. He has a small stone in his pocket that she gave him, and he has been rubbing it with his thumb until it has become smooth.\n\n' +
      'A boy on the other side has taken off his helmet and is pressing his palms to his eyes.\n\n' +
      'An officer shouts orders he does not believe.\n\n' +
      'The field is full of people who would rather be anywhere else.\n\n' +
      'You turn back. The seeing does not choose a side. It simply sees what is.',
    choices: [
      { text: 'See them as men, not as the enemy.', fx: { witness_depth: 8, clarity: 6, sattva: 5, attachment: -4 }, tag: 'saw_enemy_as_men', log: 'Arjuna saw the other army as men.', next: 'c1x2' },
      { text: 'Look away. The war is still the war.', fx: { attachment: 5, clarity: 4, tamas: 3 }, tag: 'looked_away_enemy', log: 'Arjuna looked away from the other side.', next: 'c1x2' }
    ]
  },

  c1x2: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'The Question You Did Not Ask',
    text:
      '"You have asked me why you cannot act," Krishna says. "There is a question underneath that one.\n\n' +
      'Why do you want to act?\n\n' +
      'Not: why must you act. Not: what should you do. Why do you want it — this victory, this kingdom, this proof?\n\n' +
      'If you find the answer to that question, you may find that the bow is not the only thing that fell on this field."',
    choices: [
      { text: '"I want to be free of this war."', fx: { clarity: 6, surrender: 5, sattva: 4 }, tag: 'wanted_free_of_war', log: 'Arjuna said: I want to be free of this war.', next: 'c1x3' },
      { text: '"I want to prove I am worthy."', fx: { attachment: 7, clarity: 6, witness_depth: 4 }, tag: 'wanted_to_prove', log: 'Arjuna admitted: I want to prove I am worthy.', next: 'c1x3' },
      { text: '"I do not know why I want it anymore."', fx: { clarity: 8, witness_depth: 6, sattva: 5 }, tag: 'dont_know_why_want', log: 'Arjuna admitted not knowing why he wants it.', next: 'c1x3' }
    ]
  },

  c1x3: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The Weight of the Morning',
    text:
      'The sun is fully up now. The morning that began two hours ago has become a real morning — the kind where the day has decided what it is going to be.\n\n' +
      'You notice your body: the dry mouth, the wet palms. The fear has not left. It has simply become a companion.\n\n' +
      'There is something in the fear that is honest. It knows this is a field. It knows something real is about to happen.\n\n' +
      'A man who is not afraid on this field has not understood what is at stake.\n\n' +
      'You are afraid. And you are here. Those two facts sit together in the middle of the morning like two birds on the same branch.',
    choices: [
      { text: 'Let fear sit. Do not make it a verdict.', fx: { witness_depth: 9, clarity: 6, sattva: 5 }, tag: 'let_fear_sit', log: 'Arjuna let the fear sit without making it a verdict.', next: 'c1x4' },
      { text: 'Thank the fear for its honesty.', fx: { sattva: 7, clarity: 6, witness_depth: 5 }, tag: 'thanked_fear', log: 'Arjuna thanked the fear for its honesty.', next: 'c1x4' }
    ]
  },

  c1x4: {
    ch: 1,
    voice: 'KRISHNA',
    title: 'What the First Chapter Is For',
    text:
      '"The first chapter," Krishna says, "has no doctrine. It has one movement only.\n\n' +
      'It moves a person from the question — what should I do? — to the question — who is the one who cannot act?\n\n' +
      'The first question has a thousand answers, and all of them are arguments. The second question has one answer, and the answer is not an argument. It is a seeing.\n\n' +
      'When the second question is truly asked, the first question begins to answer itself.\n\n' +
      'This is what the field is for. Not to give you a rule. To take you to the place where a rule is no longer needed."',
    choices: [
      { text: '"Who is the one who cannot act?"', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'asked_who_cannot_act', log: 'Arjuna asked: who is the one who cannot act?', next: 'c1x5' },
      { text: '"I am still not sure I see the difference."', fx: { clarity: 5, witness_depth: 5, tamas: 3 }, tag: 'not_sure_difference', log: 'Arjuna was not sure he sees the difference.', next: 'c1x5' }
    ]
  },

  c1x5: {
    ch: 1,
    voice: 'NARRATOR',
    title: 'The First Chapter Closes',
    text:
      'The morning has done what it came to do.\n\n' +
      'The bow lies on the earth beside you. The field waits. The grandfather waits. The war waits.\n\n' +
      'And in the middle of all that waiting, a man has walked into the dark and asked who walks.\n\n' +
      'That is the whole of the first chapter. Nothing has been decided. Nothing has been won. But something in the one who entered the field has been turned around — and that turning is the first step of every path.\n\n' +
      'Krishna places his hand on the reins.\n\n' +
      '"Now," he says, "let us speak of action."',
    choices: [
      { text: 'Sit still. Listen.', fx: { sattva: 8, clarity: 6, witness_depth: 6 }, tag: 'interlude_1_done', log: 'Arjuna sat still and listened for what comes next.', next: '__END__' }
    ]
  },

  /* ── Chapter 2 interlude ── */
  c2x1: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Question of the Merchant',
    text:
      'You think of the trader at the fork in the road — the one you imagined an hour ago.\n\n' +
      'He has made his choice now. You do not know what it was. You do not need to know. What matters is what he understood before he chose: the fruit he was holding, and the moment he put it down.\n\n' +
      'Most people never visit that moment. They are too busy with the fruit itself.\n\n' +
      'You have visited it, on this field, with a bow in your hand. You have seen how heavy the fruit is, and how light the hand becomes when the fruit is put down.\n\n' +
      'That is why the trader is on the field with you now.',
    choices: [
      { text: 'He understood something. That is enough.', fx: { sattva: 7, clarity: 6, attachment: -4 }, tag: 'merchant_understood', log: 'Arjuna saw that the merchant understood.', next: 'c2x2' },
      { text: 'What did he choose? Do I need to know?', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'wondered_merchant_choice', log: 'Arjuna wondered what the merchant chose.', next: 'c2x2' }
    ]
  },

  c2x2: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Two Kinds of Rest',
    text:
      '"There are two kinds of rest," Krishna says. "One is the rest of the one who has stopped acting. One is the rest of the one who has stopped grasping.\n\n' +
      'The first is temporary. The action will find you again — it always does.\n\n' +
      'The second is the rest of the soldier in the middle of the battle who is not afraid of the battle. When he sees his fellow soldier, the same thing is there: a rest at the centre of the action.\n\n' +
      'This is what Karma Yoga offers. Not an island. Not a cave. A rest that can move.\n\n' +
      'You do not have to stop the war to be still. You have to find the stillness that can stand inside the war."',
    choices: [
      { text: '"A rest that can move."', fx: { sattva: 8, clarity: 6, witness_depth: 5, surrender: 4 }, tag: 'rest_that_moves', log: 'Arjuna wanted the rest that can move.', next: 'c2x3' },
      { text: '"I only know the rest that stops."', fx: { clarity: 5, tamas: 3, witness_depth: 5 }, tag: 'only_stop_rest', log: 'Arjuna only knows the rest that stops.', next: 'c2x3' }
    ]
  },

  c2x3: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Arrow in the Air',
    text:
      'Where is the arrow you shot?\n\n' +
      'It is in the air. It is no longer in your hand. It is no longer your decision.\n\n' +
      'The archer who keeps his mind on the arrow he has already shot is an archer who cannot see the bird.\n\n' +
      'You put the bow down for a moment and watch the farthest edge of the field. You cannot see where the arrow landed. You will probably never know.\n\n' +
      'That is the correct relationship between an action and its doer.\n\n' +
      'The arrow goes where the whole sends it. The hand returns to rest. And then the next arrow is given to the hand.',
    choices: [
      { text: 'Let the arrow be in the air.', fx: { sattva: 7, clarity: 6, attachment: -4, witness_depth: 5 }, tag: 'arrow_in_air', log: 'Arjuna let the arrow be in the air.', next: 'c2x4' },
      { text: 'Watch the field. There is nothing to do now.', fx: { witness_depth: 7, clarity: 6, sattva: 5 }, tag: 'watched_field_calm', log: 'Arjuna watched the field and found nothing to do.', next: 'c2x4' }
    ]
  },

  c2x4: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Fruit, Revisited',
    text:
      '"You have heard: the fruit is not yours. Let me be exact, so you do not turn it into an excuse for carelessness.\n\n' +
      'You are responsible for the action. You are not responsible for the fruit.\n\n' +
      'You must take care. You must aim true. You must use all the skill you have been given. The teaching does not let you be sloppy and say: the fruit is not mine.\n\n' +
      'What it takes from you is the demand — the belief that the field must reward you for what you did.\n\n' +
      'The hand must be excellent. The heart must be free of the demand. That is the whole of it."',
    choices: [
      { text: '"Excellent hand. Free heart."', fx: { sattva: 7, clarity: 7, witness_depth: 5, surrender: 4 }, tag: 'excellent_hand_free_heart', log: 'Arjuna took the lesson: excellent hand, free heart.', next: 'c2x5' },
      { text: '"So I must care, and not care, at once."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'care_not_care', log: 'Arjuna saw he must care and not care at once.', next: 'c2x5' }
    ]
  },

  c2x5: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Second Chapter Closes',
    text:
      'The teaching of Karma Yoga has landed.\n\n' +
      'It is not a technique. It is a way of standing in the middle of the field with the hand ready and the heart free.\n\n' +
      'The sun has moved. The armies stir. The second chapter closes with a man who is still afraid, who is still standing, and who has understood what the bow is for.\n\n' +
      'Now the next question rises — quieter than the others, and harder:\n\n' +
      'Who is the one who acts at all?',
    choices: [
      { text: 'Walk into the next question.', fx: { sattva: 7, clarity: 6, witness_depth: 5 }, tag: 'interlude_2_done', log: 'Arjuna walked into the next question.', next: '__END__' }
    ]
  },

  /* ── Chapter 3 interlude ── */
  c3x1: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Road Home',
    text:
      'There is a road that goes from the field back to Hastinapura. You have travelled it many times.\n\n' +
      'As a boy, you loved it: the dust, the trees, the smell of the village fires. As a young warrior, you wanted to return with news of victory. As a king, you wanted to return quickly.\n\n' +
      'As a person who has just seen his own nature, you notice something: the road does not lead home. The road leads to a place called home, which is not the same thing.\n\n' +
      'Home is the place where your nature is welcome.\n\n' +
      'You have found the nature. The road is still waiting.',
    choices: [
      { text: 'Walk the road as what you are.', fx: { sattva: 8, clarity: 6, witness_depth: 5, attachment: -4 }, tag: 'walked_road_self', log: 'Arjuna walked the road as what he is.', next: 'c3x2' },
      { text: 'The road is not home. I know that now.', fx: { clarity: 7, witness_depth: 6, sattva: 4 }, tag: 'road_not_home', log: 'Arjuna saw the road is not home.', next: 'c3x2' }
    ]
  },

  c3x2: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Mask Laid Down',
    text:
      '"You have laid down the mask," Krishna says. "Do not pick it up again out of habit.\n\n' +
      'The world will ask you to wear it. The court will ask for the prince. The army will ask for the warrior. Your family will ask for the obedient son.\n\n' +
      'You can put the clothes on when they are needed. Just remember: they are clothes.\n\n' +
      'The one who knows what they are cannot be lost by a costume."\n\n' +
      'He looks at the field.\n\n' +
      '"The war will test this more than the court ever could."',
    choices: [
      { text: '"I will remember they are clothes."', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'clothes_remembered', log: 'Arjuna agreed to remember the clothes.', next: 'c3x3' },
      { text: '"I am afraid the war will make me forget."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'war_will_make_forget', log: 'Arjuna feared the war would make him forget.', next: 'c3x3' }
    ]
  },

  c3x3: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The River Finds Its Way',
    text:
      'Lie down for a moment, not to sleep, but to listen.\n\n' +
      'Imagine you are the river. Not "you are like a river" — you are the river. You do not decide where to flow. You find the low place. The earth makes the way for you.\n\n' +
      'The river has been flowing since before it was named. It will flow after the name is gone.\n\n' +
      'It does not ask whether it is a good river. It simply is what it is — and on its way it waters fields, cuts valleys, and finds the sea.\n\n' +
      'Your nature is like this. It is not a thing you have. It is a thing you are. When you stop arguing with it, it begins to work.',
    choices: [
      { text: 'Let the river find its way.', fx: { sattva: 8, clarity: 6, surrender: 5, witness_depth: 5 }, tag: 'river_finds_way', log: 'Arjuna let the river find its way.', next: 'c3x4' },
      { text: 'What if the way is hard?', fx: { clarity: 5, witness_depth: 5, tamas: 3 }, tag: 'what_if_hard', log: 'Arjuna asked: what if the way is hard?', next: 'c3x4' }
    ]
  },

  c3x4: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Gift and the Giver',
    text:
      '"Every nature is a gift," Krishna says. "And every gift is also a debt.\n\n' +
      'You did not give yourself your nature. You received it — from generations, from the earth, from whatever moves through the world and takes shape as a person.\n\n' +
      'So: spend it. Do not hoard it. Do not be ashamed of it. Do not use it to feel special.\n\n' +
      'A river does not hoard its water. A fire does not hoard its heat. A person who hoards their nature becomes bitter.\n\n' +
      'Give what you are. It is the only thing that was ever asked of you."',
    choices: [
      { text: '"Give what I am."', fx: { sattva: 8, clarity: 6, surrender: 5, witness_depth: 5 }, tag: 'give_what_you_are', log: 'Arjuna resolved to give what he is.', next: 'c3x5' },
      { text: '"I am afraid of what giving will cost."', fx: { clarity: 6, witness_depth: 5, attachment: 3 }, tag: 'afraid_cost_giving', log: 'Arjuna was afraid of what giving would cost.', next: 'c3x5' }
    ]
  },

  c3x5: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Third Chapter Closes',
    text:
      'Svabhava is known now — not as a word, but as a recognition.\n\n' +
      'You know what shape your life takes when no one is watching. You know what you cannot help doing well. You know the difference between your nature and your habits.\n\n' +
      'Now the field will ask for more than that. It will ask for something harder than knowing: it will ask for the even heart.\n\n' +
      'Success will come. It will be sweet. Failure will come. It will be bitter. And the question will be: who is it that is being sweetened and embittered?\n\n' +
      'Krishna looks at the sun, then at you.\n\n' +
      '"Let us speak of balance," he says.',
    choices: [
      { text: 'Turn toward the balance.', fx: { sattva: 7, clarity: 6, witness_depth: 5 }, tag: 'interlude_3_done', log: 'Arjuna turned toward the balance.', next: '__END__' }
    ]
  }

});
