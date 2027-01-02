/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · INTERLUDES B (Chapters 4–6)
   Short passages that close each chapter before the next opens.
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  /* ── Chapter 4 interlude ── */
  c4x1: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Fire After the Day',
    text:
      'The camp has grown quiet. The fires are burning down to their red hearts.\n\n' +
      'Around the fires, the men are talking. Their voices are low. They are telling stories about the day — the line that held, the boy who died, the commander who shouted, the strange calm of the prince.\n\n' +
      'They are not telling the story of a victory. They are telling the story of a day survived.\n\n' +
      'You listen. You notice something: the men are not as afraid of dying as they are of dying without meaning.\n\n' +
      'The even heart is not the absence of fear. It is the discovery that the meaning does not depend on the outcome.',
    choices: [
      { text: 'Listen to the men tell their day.', fx: { sattva: 7, clarity: 6, witness_depth: 5 }, tag: 'listened_to_men', log: 'Arjuna listened to the men tell their day.', next: 'c4x2' },
      { text: 'The meaning does not depend on the outcome.', fx: { clarity: 7, witness_depth: 6, sattva: 5 }, tag: 'meaning_not_outcome', log: 'Arjuna saw the meaning does not depend on the outcome.', next: 'c4x2' }
    ]
  },

  c4x2: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Praise, the Blame, the Day',
    text:
      '"Tomorrow," Krishna says, "the field will praise you and then forget you. That is not a corruption. That is the nature of praise.\n\n' +
      'Tomorrow the field will blame you and then forget you. That is not a wound. That is the nature of blame.\n\n' +
      'The one who stays even in both is not the one who feels nothing. It is the one who knows where the centre of the scale is.\n\n' +
      'You found the centre today — for a moment. Tomorrow you will lose it. Tomorrow you will find it again.\n\n' +
      'The return is the whole practice."',
    choices: [
      { text: '"The return is the whole practice."', fx: { sattva: 7, clarity: 6, witness_depth: 6 }, tag: 'return_is_practice', log: 'Arjuna accepted: the return is the whole practice.', next: 'c4x3' },
      { text: '"It is hard to keep returning."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'hard_returning', log: 'Arjuna said it is hard to keep returning.', next: 'c4x3' }
    ]
  },

  c4x3: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Scale at Rest',
    text:
      'Think of the scale in your chest. It is at rest now.\n\n' +
      'Notice how much of your life has been spent trying to keep it at rest — arranging events, controlling outcomes, avoiding blame, seeking praise.\n\n' +
      'All that effort was to keep a scale from tipping. And the scale tipped anyway, every day, because scales tip.\n\n' +
      'The discovery is this: you do not need to keep the scale from tipping. You need to notice that you are the hand.\n\n' +
      'The hand does not need to be arranged. It only needs to be seen.',
    choices: [
      { text: 'I am the hand. Let the pan tip.', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'i_am_the_hand', log: 'Arjuna saw: I am the hand, let the pan tip.', next: 'c4x4' },
      { text: 'I have tried to control the scale all my life.', fx: { clarity: 7, witness_depth: 6, attachment: -4 }, tag: 'tried_to_control_scale', log: 'Arjuna admitted trying to control the scale.', next: 'c4x4' }
    ]
  },

  c4x4: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'What Samatva Is For',
    text:
      '"Do not think samatva is for comfort," Krishna says. "It is not a way to feel better.\n\n' +
      'It is a way to be useful. The one who is thrown off by praise and blame is not available to the field. They are busy with their own weather.\n\n' +
      'The one who is even is available. They can hear the truth in a criticism without being crushed by the hook. They can hear the lie in a praise without being lifted by the flattery.\n\n' +
      'The even heart is not withdrawn from the world. It is the most available thing in the world.\n\n' +
      'That is what it is for."',
    choices: [
      { text: '"Be available to the field."', fx: { sattva: 8, clarity: 6, witness_depth: 5, surrender: 4 }, tag: 'available_to_field', log: 'Arjuna understood: the even heart is available to the field.', next: 'c4x5' },
      { text: '"I thought samatva was for my own peace."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'thought_own_peace', log: 'Arjuna thought samatva was for his own peace.', next: 'c4x5' }
    ]
  },

  c4x5: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Fourth Chapter Closes',
    text:
      'The fire is nearly out. Someone adds a log. The flames rise again, briefly, and settle.\n\n' +
      'You have seen the scale. You have seen the hand. You have seen the way back.\n\n' +
      'Tomorrow the war will continue. Tomorrow the panic will continue. Tomorrow the same questions will arrive, wearing different clothes.\n\n' +
      'But tonight, a man sits by a fire who has learned where the centre is.\n\n' +
      'That is enough for tonight. And tonight is all there is.',
    choices: [
      { text: 'Rest by the fire.', fx: { sattva: 7, clarity: 6, surrender: 5, witness_depth: 5 }, tag: 'interlude_4_done', log: 'Arjuna rested by the fire.', next: '__END__' }
    ]
  },

  /* ── Chapter 5 interlude ── */
  c5x1: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Morning After',
    text:
      'The night is over. The fire is ash. The camp is waking.\n\n' +
      'You sit where you sat all night. Your back is stiff. Your eyes are dry. The morning is grey and ordinary, and you are still here.\n\n' +
      'Something has happened — not the dramatic thing, not the lightning thing, but the small thing: you were carried through the night.\n\n' +
      'You do not feel enlightened. You do not feel strong. You feel small, and you feel held.\n\n' +
      'The morning has a strange and beautiful quality: it is enough.',
    choices: [
      { text: 'Sit with the ordinary morning.', fx: { sattva: 8, clarity: 6, surrender: 6, witness_depth: 5 }, tag: 'sat_ordinary_morning', log: 'Arjuna sat with the ordinary morning.', next: 'c5x2' },
      { text: 'The morning is enough.', fx: { sattva: 7, clarity: 6, surrender: 5 }, tag: 'morning_is_enough', log: 'Arjuna saw the morning is enough.', next: 'c5x2' }
    ]
  },

  c5x2: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Offering Returns',
    text:
      '"You gave something last night," Krishna says. "You may not know what it was. It may have been a leaf. It may have been a handful of darkness.\n\n' +
      'You are wondering whether it was received. You will always wonder that. That wondering is the last thin thread of the ego.\n\n' +
      'Listen: it was received. Not because you are good — because the whole is not a gatekeeper. It has been receiving offerings since before there were names for them.\n\n' +
      'The only thing that remains is this: do not ask for a receipt.\n\n' +
      'You gave. That is the whole of the practice."',
    choices: [
      { text: '"Do not ask for a receipt."', fx: { surrender: 9, clarity: 7, sattva: 5 }, tag: 'no_receipt', log: 'Arjuna resolved not to ask for a receipt.', next: 'c5x3' },
      { text: '"I still want to know it was received."', fx: { clarity: 6, witness_depth: 5, surrender: 4 }, tag: 'want_receipt', log: 'Arjuna admitted wanting a receipt.', next: 'c5x3' }
    ]
  },

  c5x3: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Boy by the Fire',
    text:
      'You remember the boy from the camp — the one who was crying in the night, and the mother who picked him up.\n\n' +
      'He is here this morning, feeding a horse. He is not thinking about last night. He has not worried about whether he deserved to be comforted. He was comforted, and now he is here, in the morning, with a horse.\n\n' +
      'The whole of bhakti is in that boy.\n\n' +
      'You do not have to deserve the comfort. You do not have to earn the morning. You are here. The horse is here. The day is here.\n\n' +
      'That is the whole of it.',
    choices: [
      { text: 'Be like the boy.', fx: { surrender: 8, sattva: 7, clarity: 5 }, tag: 'like_the_boy', log: 'Arjuna wanted to be like the boy in the morning.', next: 'c5x4' },
      { text: 'He has not been taught to deserve.', fx: { clarity: 7, witness_depth: 5, surrender: 5 }, tag: 'boy_not_taught', log: 'Arjuna saw the boy had not been taught to deserve.', next: 'c5x4' }
    ]
  },

  c5x4: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'What Bhakti Is For',
    text:
      '"Bhakti is not a mood," Krishna says. "It is not a feeling of sweetness. It is the direction of a life.\n\n' +
      'The one who has turned does not need to feel turned. They simply are facing the whole — the way a plant faces the light even in the shade.\n\n' +
      'Do not wait for the feeling. Do not chase it. Let it come when it comes. Meanwhile: face the light.\n\n' +
      'The direction is the devotion. The rest is weather."',
    choices: [
      { text: '"The direction is the devotion."', fx: { surrender: 8, clarity: 6, sattva: 5, witness_depth: 5 }, tag: 'direction_is_devotion', log: 'Arjuna understood: the direction is the devotion.', next: 'c5x5' },
      { text: '"Face the light, even without the feeling."', fx: { surrender: 7, clarity: 6, sattva: 5 }, tag: 'faced_light_without_feeling', log: 'Arjuna resolved to face the light without the feeling.', next: 'c5x5' }
    ]
  },

  c5x5: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Fifth Chapter Closes',
    text:
      'The sun is up over the camp. The smell of woodsmoke and wet grass. The war is still coming.\n\n' +
      'But you have been made small, and it has not destroyed you. You have been made small, and you are held.\n\n' +
      'This is the last chapter of the teaching that deals with "you" — the one who acts, who is small, who offers.\n\n' +
      'What remains is a question that has been waiting at the bottom of all of this:\n\n' +
      'Who is the one who sees?',
    choices: [
      { text: 'Turn toward the witness.', fx: { witness_depth: 8, clarity: 6, sattva: 5, surrender: 5 }, tag: 'interlude_5_done', log: 'Arjuna turned toward the witness.', next: '__END__' }
    ]
  },

  /* ── Chapter 6 interlude ── */
  c6x1: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Field, Seen',
    text:
      'You stand in the chariot and look at the field.\n\n' +
      'The dust has not settled. The banners are lifting. The armies are waiting.\n\n' +
      'And you notice: you are not looking at the field the way you looked at it at dawn. At dawn, you were looking at a problem. Now you are simply looking.\n\n' +
      'The field is not a problem. The field is what is.\n\n' +
      'The seeing does not want to change the field. It wants to see it. And out of that seeing, action comes — clear, quiet, without hatred.',
    choices: [
      { text: 'Simply look.', fx: { witness_depth: 9, clarity: 7, sattva: 6 }, tag: 'simply_looked', log: 'Arjuna simply looked at the field.', next: 'c6x2' },
      { text: 'The field is what is.', fx: { witness_depth: 8, clarity: 7, sattva: 6 }, tag: 'field_is_what_is', log: 'Arjuna saw: the field is what is.', next: 'c6x2' }
    ]
  },

  c6x2: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Last Thing',
    text:
      '"The last thing I can say is this," Krishna says.\n\n' +
      'You are not the body. You are not the mind. You are not the story. You are not the small one. You are not the one who is held — though you are also held.\n\n' +
      'You are the seeing.\n\n' +
      'It cannot be lost, because it is not a possession. It cannot be gained, because it is not an attainment. It is what is looking through your eyes right now.\n\n' +
      'This is not something you need to believe. It is something you can notice. And the noticing is the end of the question."',
    choices: [
      { text: '"I am the seeing."', fx: { witness_depth: 10, clarity: 8, sattva: 7 }, tag: 'i_am_the_seeing', log: 'Arjuna said: I am the seeing.', next: 'c6x3' },
      { text: '"I will notice. That is all I can do."', fx: { witness_depth: 9, clarity: 7, sattva: 6 }, tag: 'will_notice', log: 'Arjuna said: I will notice.', next: 'c6x3' }
    ]
  },

  c6x3: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Lamp in the Morning',
    text:
      'The morning is bright. You do not need a lamp to see by.\n\n' +
      'But you have found the lamp inside the chest — the small, steady light that does not need the sun to be a light.\n\n' +
      'It was there in the dark before the dawn. It was there while you were grieving. It was there while you were doubting. It is here now.\n\n' +
      'It is not your light. It was never your light. It is the light by which "your" was written.\n\n' +
      'You do not have to carry it. It carries you.',
    choices: [
      { text: 'Let the light be the light.', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6 }, tag: 'light_is_the_light', log: 'Arjuna let the light be the light.', next: 'c6x4' },
      { text: 'The light was always there.', fx: { witness_depth: 9, clarity: 7, sattva: 6 }, tag: 'light_always_there', log: 'Arjuna saw the light was always there.', next: 'c6x4' }
    ]
  },

  c6x4: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'Now',
    text:
      '"Now," Krishna says, "the teaching is finished.\n\n' +
      'There is nothing to remember. There is nothing to carry. There is nothing to become. This is the moment the field has been waiting for.\n\n' +
      'Not the moment when you understand. The moment when you simply are what you have always been — acting, seeing, being seen, and knowing none of it as a possession.\n\n' +
      'The bow is in your hand. The arrow is on the string. The morning is as it is.\n\n' +
      'Ready?"',
    choices: [
      { text: '"Ready."', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 7, attachment: -8 }, tag: 'ready_at_last', log: 'Arjuna said: Ready.', next: 'c6x5' }
    ]
  },

  c6x5: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Sixth Chapter Closes',
    text:
      'The field is one. The seeing is one. The man in the chariot is one.\n\n' +
      'The war begins. It will take the day. Many things will happen that cannot be undone.\n\n' +
      'And in the middle of all of it — in the noise, the dust, the grief, the courage — there will be a quiet seeing that is not disturbed.\n\n' +
      'That is the end of the teaching. That is the whole of the field.\n\n' +
      'ॐ शान्तिः शान्तिः शान्तिः',
    choices: [
      { text: 'Let the field be the field.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 8, attachment: -10 }, tag: 'interlude_6_done', log: 'Arjuna let the field be the field.', next: '__END__' }
    ]
  }

});
