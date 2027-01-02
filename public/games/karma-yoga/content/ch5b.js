/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 5 Â· BHAKTI Â· The Small One, Held  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c5s13: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Night Watch',
    text:
      'The camp is asleep. A sentry walks his round with a lantern and a spear. Somewhere a horse shifts and sighs.\n\n' +
      'You cannot sleep. But this is not the insomnia of fear. It is the wakefulness of someone who has been up all night and is not tired.\n\n' +
      'You sit by the embers. The embers are still warm. You put your hand near them, not close enough to burn.\n\n' +
      'And you notice: you have never once, in your whole life, sat like this. Not waiting. Not planning. Not regretting. Just sitting.\n\n' +
      'The embers glow. The night goes on. There is nothing to do about any of it.',
    choices: [
      { text: 'Sit with the embers.', fx: { sattva: 7, witness_depth: 7, surrender: 5 }, tag: 'sat_with_embers', log: 'Arjuna sat with the embers.', next: 'c5s14' },
      { text: 'Ask: who is this that is sitting?', fx: { witness_depth: 9, clarity: 6, surrender: 4 }, tag: 'who_is_sitting', log: 'Arjuna asked: who is this that is sitting?', next: 'c5s14' }
    ]
  },

  c5s14: {
    ch: 5,
    voice: 'ARJUNA',
    title: 'The Question of the Worthless',
    text:
      '"Krishna, there is a question I have been ashamed to ask.\n\n' +
      'If I am too small â€” if I am a thief, a failed man, a man who has done harm â€” what is the worth of me?\n\n' +
      'I know the teaching says to offer what I am. But what if what I am is not worth offering? What if the whole receives everything except this?"\n\n' +
      'The shame is hot in the throat. It has been there under all the war and the philosophy. This is the actual wound: not death â€” worthlessness.',
    choices: [
      { text: 'Stay with the shame. Do not hide it.', fx: { witness_depth: 8, surrender: 6, clarity: 5 }, tag: 'stayed_with_shame', log: 'Arjuna stayed with the shame without hiding it.', next: 'c5s15' },
      { text: 'Ask the question aloud: "Is it worth offering?"', fx: { clarity: 6, surrender: 5, witness_depth: 5 }, tag: 'asked_worth', log: 'Arjuna asked if his life is worth offering.', next: 'c5s15' }
    ]
  },

  c5s15: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Surrender of the Will',
    text:
      'Krishna does not answer with a doctrine. He asks you to look at the fire.\n\n' +
      '"When you put the leaf in," he says, "did you ask whether the leaf was worthy of the fire?\n\n' +
      'The fire does not weigh the leaf. The fire takes what is given â€” and what is given is turned into light and warmth. The fire is not diminished by the smallness of the offering.\n\n' +
      'You are asking the wrong question. You are sitting outside the fire, weighing yourself, and calling that surrender.\n\n' +
      'Surrender is not the decision that you are worthy. Surrender is putting your hand into the fire with no claim of worth at all."',
    lesson: {
      term: 'Sharanagati',
      title: 'No claim of worth',
      body: 'The fire does not weigh the leaf. Surrender is not deciding you are worthy â€” it is putting the hand in with no worth to claim at all.'
    },
    choices: [
      { text: '"Put my hand in. No claim."', fx: { surrender: 9, clarity: 7, sattva: 6, witness_depth: 5 }, tag: 'hand_in_fire', log: 'Arjuna agreed to put his hand in with no claim of worth.', next: 'c5s16' },
      { text: '"I do not know how to put my hand in."', fx: { clarity: 6, witness_depth: 5, surrender: 4 }, tag: 'dont_know_put_hand', log: 'Arjuna did not know how to put his hand in.', next: 'c5s16' }
    ]
  },

  c5s16: {
    ch: 5,
    voice: 'ARJUNA',
    title: 'The Great Doubt',
    text:
      '"Krishna, I have to say this plainly.\n\n' +
      'I do not believe. Not really. I have followed every teaching. I have felt the seeing. I have watched the anger pass. But underneath, there is a doubt that never leaves: what if none of this is true? What if the field is only the field, and the dead are only dead, and the whole is only a word?\n\n' +
      'What do I do with the doubt?"\n\n' +
      'The question is the most honest thing you have said on this field.',
    choices: [
      { text: 'Hold the doubt in the open.', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'held_doubt', log: 'Arjuna held the doubt in the open.', next: 'c5s17' },
      { text: '"I want the doubt to leave."', fx: { rajas: 5, attachment: 4, clarity: 3 }, tag: 'wanted_doubt_leave', log: 'Arjuna wanted the doubt to leave.', next: 'c5s17' }
    ]
  },

  c5s17: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Doubt and the Longing',
    text:
      '"The doubt is not the enemy," Krishna says. "The doubt is the other side of longing.\n\n' +
      'Only someone who wants the whole with their whole heart can doubt it this well. The shallow never doubt â€” they have not looked up.\n\n' +
      'So do not fight the doubt. Let it sit beside you. Let it be the ache that proves you have a heart.\n\n' +
      'And when the doubt speaks, answer it with one thing only: your longing. Not an argument. Not a proof. Just this: I want it to be true. I want it enough to keep sitting here.\n\n' +
      'That wanting is not a weakness. It is the seed of bhakti. The mustard seed can move the mountain, not by argument, but by being alive."',
    choices: [
      { text: '"I want it to be true."', fx: { surrender: 8, clarity: 6, witness_depth: 5 }, tag: 'want_it_true', log: 'Arjuna said: I want it to be true.', next: 'c5s18' },
      { text: '"I want it enough to keep sitting here."', fx: { surrender: 9, sattva: 6, clarity: 6 }, tag: 'sit_here_wanting', log: 'Arjuna said he wants it enough to keep sitting.', next: 'c5s18' }
    ]
  },

  c5s18: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Child and the Mother',
    text:
      'A child is crying in the night. Not far away â€” in the camp, one of the boys who came to serve.\n\n' +
      'The mother is there already. She does not ask the child whether it deserves comfort. She does not weigh the child. She simply picks it up.\n\n' +
      'The child does not have to be good first. The child does not have to be worthy first. The child only has to be there â€” and it is held.\n\n' +
      'You listen from your place by the fire. The crying stops.\n\n' +
      'And something in you understands, for the first time in your life: the whole is not a court that judges your worth. The whole is a mother who picks you up.',
    choices: [
      { text: 'Hear the mother. Be the child.', fx: { surrender: 10, sattva: 6, clarity: 6, witness_depth: 5 }, tag: 'be_the_child', log: 'Arjuna heard the mother and let himself be the child.', next: 'c5s19' },
      { text: '"I have never been picked up like that."', fx: { clarity: 5, witness_depth: 5, surrender: 4 }, tag: 'never_picked_up', log: 'Arjuna admitted he has never been picked up like that.', next: 'c5s19' }
    ]
  },

  c5s19: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Name',
    text:
      '"There is a practice," Krishna says, "that is older than all the philosophies and simpler than all the techniques.\n\n' +
      'A name. A syllable. Something â€” anything â€” that you love.\n\n' +
      'It does not matter what the name is. What matters is what happens in you when you repeat it. The mind is a river; the name is a stone placed in it; the river begins to move around the stone.\n\n' +
      'When the mind wanders, you bring it back. Not with force. With warmth. The name is not a punishment for the mind. It is a place for the mind to rest.\n\n' +
      'You do not need to be a scholar. You need only to be willing to come home."',
    choices: [
      { text: '"A name. Just a name."', fx: { surrender: 8, sattva: 5, clarity: 6 }, tag: 'just_a_name', log: 'Arjuna saw: just a name can be a home.', next: 'c5s20' },
      { text: '"I have no name I love."', fx: { clarity: 5, witness_depth: 5, surrender: 4 }, tag: 'no_name_loved', log: 'Arjuna said he has no name he loves.', next: 'c5s20' }
    ]
  },

  c5s20: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Longing',
    text:
      'There is a kind of longing that does not want satisfaction.\n\n' +
      'It is not the longing for food, or victory, or rest. It is the longing for the beloved â€” the one you have not met, perhaps, or the one you have been meeting all your life without knowing it.\n\n' +
      'This longing is not a problem. It is the being itself, turned upward.\n\n' +
      'When you feel it, do not try to fill it. It is not a hole. It is a doorway.\n\n' +
      'You notice it now: in the night, by the fire, with the field waiting â€” you are longing. You have been longing since you were a boy. All your wars, all your victories, all your comparisons â€” they were attempts to fill a doorway.',
    choices: [
      { text: 'Let the longing be a doorway.', fx: { surrender: 9, witness_depth: 7, clarity: 6 }, tag: 'longing_doorway', log: 'Arjuna let the longing be a doorway.', next: 'c5s21' },
      { text: '"It has been a hole my whole life."', fx: { clarity: 5, attachment: 4, surrender: 4 }, tag: 'longing_hole', log: 'Arjuna saw his longing as a hole.', next: 'c5s21' }
    ]
  },

  c5s21: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Absence',
    text:
      'There is a night when the whole seems to have gone.\n\n' +
      'Not a dramatic disappearance. A simple absence. You reach for the held feeling and it is not there. The fire is only embers. The prayer is only words. The silence is only silence.\n\n' +
      'This is the darkest hour of bhakti â€” not the doubt of the intellect, but the absence of the feeling.\n\n' +
      'You sit there. You cannot make the feeling come back. You try to remember it and it is like remembering a face you have forgotten.\n\n' +
      'And you notice: you are still sitting here. You did not leave. The one who is sitting here waiting â€” that one is real. The absence is proof that you were never doing this for the taste of it.',
    choices: [
      { text: 'Stay in the absence. Do not leave.', fx: { surrender: 10, witness_depth: 8, sattva: 5 }, tag: 'stayed_absence', log: 'Arjuna stayed in the absence and did not leave.', next: 'c5s22' },
      { text: '"I must find the feeling again."', fx: { rajas: 5, attachment: 5, clarity: 2 }, tag: 'chased_feeling', log: 'Arjuna tried to find the feeling again.', next: 'c5s22' }
    ]
  },

  c5s22: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Return',
    text:
      '"In the absence, you discovered something," Krishna says. "You discovered that your love is not a feeling. Feelings come and go.\n\n' +
      'A mother does not stop loving her child when she is too tired to feel it. The love is still there â€” it has simply gone deeper than feeling.\n\n' +
      'The same is true of bhakti. In the absence, the love goes deeper. It becomes the willingness to sit in the dark without the taste of light.\n\n' +
      'This is the return. Not the return of the feeling â€” the return to the one who is sitting in the dark, still wanting the whole."',
    choices: [
      { text: '"I am still sitting here."', fx: { surrender: 9, witness_depth: 8, clarity: 6 }, tag: 'still_sitting', log: 'Arjuna saw: I am still sitting here.', next: 'c5s23' },
      { text: '"Then the absence was a gift."', fx: { surrender: 8, clarity: 7, sattva: 5 }, tag: 'absence_gift', log: 'Arjuna saw the absence as a gift.', next: 'c5s23' }
    ]
  },

  c5s23: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Fire and the Ash',
    text:
      'Morning comes. The fire is ash. You stir it, and a spark glows, then dies.\n\n' +
      'The fire is not the flame. The fire was never the flame â€” it was the whole: the fuel, the warmth, the smoke, the light, the ash.\n\n' +
      'That is why the fire is a good teacher for bhakti. You do not hold the flame. You feed the fire. You do not ask the flame to stay. You keep the fuel near.\n\n' +
      'The heart does not need to feel burning in order to be warm. It needs to keep returning to the hearth.\n\n' +
      'You build a small fire again. The day is beginning.',
    choices: [
      { text: 'Feed the fire. Keep the hearth.', fx: { surrender: 8, clarity: 6, sattva: 6 }, tag: 'feed_fire', log: 'Arjuna fed the fire and kept the hearth.', next: 'c5s24' },
      { text: 'The ash is also the fire.', fx: { witness_depth: 8, clarity: 6, surrender: 5 }, tag: 'ash_is_fire', log: 'Arjuna saw the ash as the fire too.', next: 'c5s24' }
    ]
  },

  c5s24: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Grief of Bhakti',
    text:
      'And with the first light, the grief comes back â€” the grief of the loss you have not yet suffered.\n\n' +
      'You look across the camp at your son, asleep and alive, and you know that one day he will die. You look at your own hands and know they will be ash.\n\n' +
      'The grief of bhakti is not ordinary grief. It is the grief of the one who loves the whole â€” a grief with a light in it.\n\n' +
      'It is the awareness that everything you love is made of that which you love even more. And that the whole is one, and nothing that is one can be lost.\n\n' +
      'This is not a comfort. It is a seeing. And the seeing makes the grief holy.',
    choices: [
      { text: 'Let the grief be holy.', fx: { surrender: 9, witness_depth: 8, sattva: 6 }, tag: 'grief_holy', log: 'Arjuna let the grief be holy.', next: 'c5s25' },
      { text: 'The grief is too heavy.', fx: { tamas: 5, attachment: 5, clarity: 3 }, tag: 'grief_too_heavy', log: 'Arjuna said the grief is too heavy.', next: 'c5s25' }
    ]
  },

  c5s25: {
    ch: 5,
    voice: 'KRISHNA',
    title: "The Beloved's Complaint",
    text:
      '"There is an old complaint that lovers make," Krishna says. "They say: I give and you do not come. I call and you do not answer. I love and I am alone.\n\n' +
      'And the beloved answers, always, in the same way: I was with you when you thought you were alone. I was the breath in the calling. I was the love in the loving.\n\n' +
      'You cannot feel me because you are looking for me as a feeling. But look at the one who is looking. That one is me. That one is the whole, longing for itself through you.\n\n' +
      'The complaint is not wrong. The complaint is the beginning of the love."',
    choices: [
      { text: '"The one who is looking is you."', fx: { surrender: 10, witness_depth: 8, clarity: 7 }, tag: 'looker_is_you', log: 'Arjuna saw: the one who is looking is the whole.', next: 'c5s26' },
      { text: '"I have been lonely my whole life."', fx: { clarity: 5, surrender: 5, witness_depth: 5 }, tag: 'lonely_life', log: 'Arjuna admitted he has been lonely his whole life.', next: 'c5s26' }
    ]
  },

  c5s26: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Whole as Lover',
    text:
      '"There is a way to see the whole," Krishna says, "that is like a lover â€” not a judge, not a machine, not a doctrine.\n\n' +
      'The whole is not waiting for you to get it right. The whole has been singing to you all your life: in the sunrise, in the face of your son, in the taste of water, in the sound of the bowstring. You did not hear the song because you were busy with the war.\n\n' +
      'Now you hear a little of it. That is enough. The lover is not annoyed that it took you so long. The lover is simply glad you have come.\n\n' +
      'And the lover says: do not stay standing in the doorway. Come and eat."',
    lesson: {
      term: 'Ishvara',
      title: 'The whole as lover',
      body: 'The whole is not a judge. It is the song that has been everywhere, in every sunrise and every water â€” unheard until now.'
    },
    choices: [
      { text: 'Come and eat.', fx: { surrender: 10, sattva: 8, clarity: 6, witness_depth: 5 }, tag: 'come_and_eat', log: 'Arjuna came to the table.', next: 'c5s27' },
      { text: '"I am not sure I deserve the table."', fx: { attachment: 5, clarity: 5, surrender: 4 }, tag: 'not_sure_deserve', log: 'Arjuna was not sure he deserved the table.', next: 'c5s27' }
    ]
  },

  c5s27: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Surrender Hand',
    text:
      '"The last thing I will say about bhakti is this," Krishna says.\n\n' +
      'Abandon all your small calculations. Take refuge in the whole. I will free you from every evil. Do not grieve.\n\n' +
      'This is not a trick. It is not a rule. It is a hand held out in the dark. You are only asked to take it.\n\n' +
      'The hand does not require you to be clean first. The hand does not require you to understand. The hand is not impressed by your virtues and not displeased by your failures. The hand is simply open.\n\n' +
      'The whole is one, and you are that. Do not grieve."',
    verse: {
      devanagari: 'à¤¸à¤°à¥à¤µà¤§à¤°à¥à¤®à¤¾à¤¨à¥à¤ªà¤°à¤¿à¤¤à¥à¤¯à¤œà¥à¤¯ à¤®à¤¾à¤®à¥‡à¤•à¤‚ à¤¶à¤°à¤£à¤‚ à¤µà¥à¤°à¤œà¥¤\nà¤…à¤¹à¤‚ à¤¤à¥à¤µà¤¾ à¤¸à¤°à¥à¤µà¤ªà¤¾à¤ªà¥‡à¤­à¥à¤¯à¥‹ à¤®à¥‹à¤•à¥à¤·à¤¯à¤¿à¤·à¥à¤¯à¤¾à¤®à¤¿ à¤®à¤¾ à¤¶à¥à¤šà¤ƒà¥¥',
      iast: 'sarvadharmÄn parityajya mÄm ekaá¹ Å›araá¹‡aá¹ vraja\nahaá¹ tvÄ sarvapÄpebhyo moká¹£ayiá¹£yÄmi mÄ Å›ucaá¸¥',
      translation: 'Abandoning all duties, take refuge in me alone. I will free you from all evil. Do not grieve.',
      source: 'Bhagavad Gita 18.66'
    },
    choices: [
      { text: 'Take the hand.', fx: { surrender: 10, sattva: 7, clarity: 6, witness_depth: 6, attachment: -6 }, tag: 'took_the_hand', log: 'Arjuna took the hand.', next: 'c5s28' },
      { text: '"I will take it. Slowly. With doubt in my other hand."', fx: { surrender: 8, clarity: 7, sattva: 5 }, tag: 'hand_with_doubt', log: 'Arjuna took the hand with doubt in the other.', next: 'c5s28' }
    ]
  },

  c5s28: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Weight of the Small',
    text:
      'You stand. The day is here. The fire is burning.\n\n' +
      'And you notice: you are small. Smaller than you were yesterday. And it does not hurt.\n\n' +
      'The small one has a strange gift. Because it is small, it can be held. Because it is small, it can be carried. Because it is small, it does not have to do the work of the whole.\n\n' +
      'The small one only has to say: I am here. I am yours. I am held.\n\n' +
      'The weight lifts. You are not the whole. You are the small one who is held by the whole. And that is the difference between a burden and a gift.',
    choices: [
      { text: 'Carry the small one lightly.', fx: { surrender: 9, sattva: 7, clarity: 6 }, tag: 'carry_small_light', log: 'Arjuna carried the small one lightly.', next: 'c5s29' },
      { text: '"I am held. That is enough."', fx: { surrender: 10, sattva: 6, witness_depth: 6 }, tag: 'held_enough', log: 'Arjuna said: I am held. That is enough.', next: 'c5s29' }
    ]
  },

  c5s29: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The First Light',
    text:
      'The sun rises over the field. The grass is wet. The banners lift.\n\n' +
      'The battlefield is the same battlefield. The grandfather is the same grandfather. The war is the same war.\n\n' +
      'But the one who is standing here has been carried all night â€” carried through the doubt, through the absence, through the grief, through the shame â€” and has not been put down.\n\n' +
      'You have been carried all your life. You simply did not know.\n\n' +
      'The first light is not a reward. It is a reminder that the light was always there, waiting for you to turn around.',
    choices: [
      { text: 'Turn around. See the light.', fx: { surrender: 9, sattva: 7, witness_depth: 7 }, tag: 'turned_to_light', log: 'Arjuna turned to see the light.', next: 'c5s30' },
      { text: 'Walk into the day.', fx: { surrender: 8, sattva: 7, clarity: 6 }, tag: 'walked_into_day', log: 'Arjuna walked into the day.', next: 'c5s30' }
    ]
  },

  c5s30: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Dawn Is Enough',
    text:
      'The dawn is enough.\n\n' +
      'Not because the night is over â€” the night will come again, every night of your life. Not because the doubt is gone â€” the doubt will return, because you have a heart that can long.\n\n' +
      'The dawn is enough because this morning, you looked at the light and did not ask it to prove itself.\n\n' +
      'You fed the fire. You offered the leaf. You sat in the absence. You took the hand. You were small, and you were held.\n\n' +
      'Krishna stands beside you. He says nothing. The whole says nothing. The light says nothing. And the nothing is full of everything.\n\n' +
      'You have become what you have always been: the small one who is held by what was always here.\n\n' +
      'Now the bow. And the day. And the one who sees.',
    choices: [
      { text: 'Take up the bow again â€” as the small one who is held.', fx: { surrender: 10, sattva: 8, clarity: 7, witness_depth: 7, attachment: -8 }, tag: 'small_held_bow', log: 'Arjuna took up the bow as the small one who is held.', next: 'c5x1' }
    ],
    reflect: 'What are you being held by? Not what the teaching says â€” what have you felt this night? Write it before the day takes it.'
  }

});
