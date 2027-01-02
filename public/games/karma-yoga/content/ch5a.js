/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 5 · BHAKTI · The Small One, Held  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c5s1: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Night',
    text:
      'The battle has stopped. The fires have been lit. The camp is quiet.\n\n' +
      'And in the quiet, a different question arises.\n\n' +
      'You have learned to act without grasping. You have learned to act from your nature. You have learned to stay even in the storm. But there is a question you have not asked.\n\n' +
      'What is the one who acts? What is the one who is even? What is the one who is aware?\n\n' +
      'And — quietly, almost too quiet — is it too small to bear the weight of the whole field?',
    choices: [
      { text: '"Yes. I am too small."', fx: { surrender: 8, clarity: 5, sattva: 4, witness_depth: 4 }, tag: 'i_am_too_small', log: 'Arjuna admitted: I am too small.', next: 'c5s2' },
      { text: '"No. I am not too small. I am learning."', fx: { rajas: 5, clarity: 4, attachment: 3 }, tag: 'not_too_small', log: 'Arjuna said: I am not too small.', next: 'c5s2' },
      { text: '"I do not know what \'too small\' means."', fx: { witness_depth: 7, clarity: 6, sattva: 4 }, tag: 'dont_know_too_small', log: 'Arjuna does not know what "too small" means.', next: 'c5s2' }
    ]
  },

  c5s2: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'Bhakti',
    text:
      '"You have been trying to be enough," Krishna says. "You have been trying to be strong enough, wise enough, pure enough, brave enough.\n\n' +
      'This is the burden of the ego. It never ends. There is always more to be enough of.\n\n' +
      'Bhakti is the end of that burden. It is not a technique. It is not a practice. It is a turning — a turning away from the attempt to be enough, and toward the one who is always more than enough.\n\n' +
      'You do not need to be enough. You need to give yourself to what is. And what is — is always more than enough."',
    lesson: {
      term: 'Bhakti',
      title: 'The turning',
      body: 'Bhakti is not another self-improvement project. It is the end of the attempt to be enough — a turning toward that which is always more than enough.'
    },
    choices: [
      { text: '"I have been trying to be enough my whole life."', fx: { clarity: 7, witness_depth: 5, surrender: 6, attachment: -4 }, tag: 'trying_enough', log: 'Arjuna admitted trying to be enough his whole life.', next: 'c5s3' },
      { text: '"Give myself to what is? What is?"', fx: { clarity: 6, surrender: 5, witness_depth: 4 }, tag: 'what_is', log: 'Arjuna asked: what is?', next: 'c5s3' }
    ]
  },

  c5s3: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Thief in the Night',
    text:
      '"Bhakti is not for the strong," Krishna says. "It is not for the pure. It is not for the ones who have made themselves enough.\n\n' +
      'Bhakti is for the thief in the night. For the one who has failed. For the one who has nothing left. For the one who cannot be enough.\n\n' +
      'The one who says \'I am too small\' is closer to bhakti than the one who says \'I am enough.\' Because the first has already let go of the lie.\n\n' +
      'The night is dark. The fires are low. And in the dark, the only thing that can be given is the darkness itself."',
    choices: [
      { text: '"I have nothing left to give."', fx: { surrender: 8, clarity: 5, sattva: 4 }, tag: 'nothing_left', log: 'Arjuna said: I have nothing left to give.', next: 'c5s4' },
      { text: '"Then give the nothing. That is the whole of it."', fx: { surrender: 9, clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'give_the_nothing', log: 'Arjuna saw: give the nothing.', next: 'c5s4' }
    ]
  },

  c5s4: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Voice of the Fire',
    text:
      'You sit by the fire. The flames are low. The night is cold.\n\n' +
      'And in the silence, a voice arises — not a voice in the air, but a voice in the heart. It is your own voice, but it is not your own. It is the voice of the one who has been waiting — the one who has always been there, beneath the fear, beneath the hope, beneath the effort.\n\n' +
      'It says: "I am here. I have always been here. You have been looking for me everywhere — but I have never left you."\n\n' +
      'You do not know if this is real. And that is the point.',
    choices: [
      { text: 'Listen. Let it be real.', fx: { surrender: 9, witness_depth: 7, clarity: 6, sattva: 4 }, tag: 'listened_fire', log: 'Arjuna listened to the voice in the fire.', next: 'c5s5' },
      { text: '"I am afraid it is a trick of my mind."', fx: { clarity: 5, witness_depth: 5, surrender: 3 }, tag: 'afraid_trick', log: 'Arjuna wondered if the voice is a trick of the mind.', next: 'c5s5' },
      { text: '"I am afraid it is real."', fx: { surrender: 7, witness_depth: 6, clarity: 5 }, tag: 'afraid_real', log: 'Arjuna was afraid it is real.', next: 'c5s5' }
    ]
  },

  c5s5: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Thief of the Heart',
    text:
      '"There is a story," Krishna says, "of the thief who came to the temple at night.\n\n' +
      'He did not come to pray. He came to steal. But the god of the temple — the one who is always awake — saw him come and saw him kneel and saw him empty his pockets.\n\n' +
      'The thief said: \'I have nothing to offer. I am a thief.\' And the god said: \'You have stolen nothing yet. You have only stolen from yourself. Give me what you have.\'\n\n' +
      'And the thief gave — not what he had stolen, but what he was. And what he was was received.\n\n' +
      'Bhakti is this. Not the perfect offering. The honest one."',
    lesson: {
      term: 'Prasada',
      title: 'Received',
      body: 'What is given honestly is received. Not because it is worthy — because the whole is not waiting for you to be worthy. The thief gave what he was.'
    },
    choices: [
      { text: '"What do I have to give?"', fx: { surrender: 7, clarity: 6, witness_depth: 5 }, tag: 'what_to_give', log: 'Arjuna asked what he has to give.', next: 'c5s6' },
      { text: '"The nothing. The darkness. The smallness."', fx: { surrender: 9, clarity: 7, sattva: 5, witness_depth: 5 }, tag: 'give_darkness', log: 'Arjuna saw: give the nothing, the darkness, the smallness.', next: 'c5s6' }
    ]
  },

  c5s6: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Offering',
    text:
      'Krishna takes a leaf. A single leaf — dry, brown, fallen from the tree.\n\n' +
      '"This," he says. "This is enough. Not because the leaf is special. Because the offering is real.\n\n' +
      'If you have a leaf, give a leaf. If you have a flower, give a flower. If you have water, give water. If you have nothing — give the nothing.\n\n' +
      'What is offered is not the thing. What is offered is the one who offers."\n\n' +
      'He places the leaf in your hand. It is the smallest thing you have ever held. It weighs nothing.',
    verse: {
      devanagari: 'पत्रं पुष्पं फलं तोयं यो मे भक्त्या प्रयच्छति।\nतदहं भक्त्युपहृतमश्नामि प्रयतात्मनः॥',
      iast: 'patraṁ puṣpaṁ phalaṁ toyaṁ yo me bhaktyā prayacchati\ntad ahaṁ bhaktyupahṛtam aśnāmi prayatātmanaḥ',
      translation: 'A leaf, a flower, a fruit, water — whoever offers it to me with devotion, that offering of love I accept from the pure-hearted.',
      source: 'Bhagavad Gita 9.26'
    },
    choices: [
      { text: 'Hold the leaf. Feel its weight.', fx: { surrender: 8, clarity: 6, witness_depth: 6, sattva: 5 }, tag: 'held_leaf', log: 'Arjuna held the leaf and felt its weight.', next: 'c5s7' },
      { text: '"This is not enough. I need to give more."', fx: { attachment: 5, rajas: 4, clarity: 3 }, tag: 'leaf_not_enough', log: 'Arjuna said the leaf is not enough.', next: 'c5s7' }
    ]
  },

  c5s7: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Leaf and the Whole',
    text:
      '"You think," Krishna says, "that the leaf is small and the whole is large. But the leaf and the whole are the same offering — if the one who offers is whole.\n\n' +
      'If you are divided, the largest gift is small. If you are whole, the smallest gift is enough.\n\n' +
      'The leaf is not the point. The point is: can you offer this — without holding back, without calculating, without hoping it will be received?\n\n' +
      'The offering is complete when you do not need it to be received."',
    choices: [
      { text: '"I do not need it to be received."', fx: { surrender: 9, clarity: 7, witness_depth: 6, sattva: 5 }, tag: 'need_no_receipt', log: 'Arjuna said: I do not need it to be received.', next: 'c5s8' },
      { text: '"I am still hoping. I am still holding back."', fx: { clarity: 6, witness_depth: 5, surrender: 3 }, tag: 'still_hoping', log: 'Arjuna admitted he is still hoping.', next: 'c5s8' }
    ]
  },

  c5s8: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Fire Grows',
    text:
      'You place the leaf in the fire.\n\n' +
      'It burns. It is gone in an instant.\n\n' +
      'And in the burning, something shifts.\n\n' +
      'Not the fire. Not the night. Not the leaf. Something in you.\n\n' +
      'The fire has received it. The night has received it. The whole has received it.\n\n' +
      'And you — you are still here. Smaller than before. Lighter than before. More present than before.\n\n' +
      'This is bhakti. Not the addition of something. The subtraction of everything that was never yours.',
    choices: [
      { text: 'Sit with the fire. Let the night be.', fx: { surrender: 10, witness_depth: 8, sattva: 6, clarity: 6, attachment: -6 }, tag: 'sat_with_fire', log: 'Arjuna sat with the fire. The night was.', next: 'c5s9' },
      { text: '"I am still here. I am still afraid."', fx: { clarity: 6, witness_depth: 6, surrender: 5 }, tag: 'still_here_afraid', log: 'Arjuna said: I am still here, still afraid.', next: 'c5s9' }
    ]
  },

  c5s9: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Play of the Infinite',
    text:
      '"You think you are giving something to me," Krishna says. "But it is the other way.\n\n' +
      'I am giving myself to you — in every moment, in every breath, in every leaf, in every fire, in every night.\n\n' +
      'The whole play is this: the infinite giving itself to the infinite — through the finite, through the small, through the one who thinks they are too small.\n\n' +
      'Bhakti is not a relationship. It is a recognition. You have always been held. You have always been received. You have always been loved."',
    choices: [
      { text: '"I have never felt held."', fx: { surrender: 6, clarity: 5, witness_depth: 5, attachment: -3 }, tag: 'never_felt_held', log: 'Arjuna said he has never felt held.', next: 'c5s10' },
      { text: '"I feel held now."', fx: { surrender: 9, witness_depth: 7, sattva: 6, clarity: 6 }, tag: 'feel_held_now', log: 'Arjuna said: I feel held now.', next: 'c5s10' }
    ]
  },

  c5s10: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Small One',
    text:
      'The fire has died. The night has deepened.\n\n' +
      'And in the dark, you are small. Smaller than you have ever been.\n\n' +
      'Not small as an insult. Small as a truth.\n\n' +
      'You are not the field. You are not the battle. You are not the victory. You are not the defeat. You are not the son. You are not the grandfather. You are not the warrior. You are not the prince.\n\n' +
      'You are the small one — the one who is held by something larger, the one who is carried by something that was always here.\n\n' +
      'And that is enough.',
    choices: [
      { text: 'Be small. Be held.', fx: { surrender: 10, witness_depth: 7, sattva: 6, clarity: 5 }, tag: 'small_and_held', log: 'Arjuna was small. Arjuna was held.', next: 'c5s11' },
      { text: '"I am afraid of being small."', fx: { clarity: 5, witness_depth: 5, surrender: 4 }, tag: 'afraid_small', log: 'Arjuna is afraid of being small.', next: 'c5s11' }
    ]
  },

  c5s11: {
    ch: 5,
    voice: 'KRISHNA',
    title: 'The Two Hands',
    text:
      '"You have two hands," Krishna says. "One for action. One for surrender.\n\n' +
      'The hand of action does what is to be done. The hand of surrender opens — and lets the fruit fall.\n\n' +
      'You have been trying to use one hand for both. That is why you are tired.\n\n' +
      'The hand of action must be strong. The hand of surrender must be open.\n\n' +
      'And the one who holds both hands — that one is free."',
    lesson: {
      term: 'Ishvara Pranidhana',
      title: 'The two hands',
      body: 'One hand acts; one hand opens. Trying to use a single hand for both is the exhaustion of the spiritual life. Give each its own work.'
    },
    choices: [
      { text: '"I have been trying to use one hand for both."', fx: { clarity: 6, surrender: 6, sattva: 5, witness_depth: 5 }, tag: 'one_hand_both', log: 'Arjuna saw he has been using one hand for both.', next: 'c5s12' },
      { text: '"Both hands. I am learning."', fx: { surrender: 8, clarity: 6, sattva: 5, witness_depth: 5 }, tag: 'both_hands_learning', log: 'Arjuna said: both hands, I am learning.', next: 'c5s12' }
    ]
  },

  c5s12: {
    ch: 5,
    voice: 'NARRATOR',
    title: 'The Dawn',
    text:
      'The night passes. The sky is grey, then pink, then gold.\n\n' +
      'And in the light, the field is still there. The armies still wait. The grandfather is still standing. The son is still alive.\n\n' +
      'But you — you have changed.\n\n' +
      'You are not the one who was sitting in the chariot at dawn yesterday. You are the one who has been held by the night, who has offered the leaf, who has been small.\n\n' +
      'You are the one who has been received.\n\n' +
      'And you are ready — not because you are strong, but because you are held.',
    choices: [
      { text: 'Rise. The day is here.', fx: { surrender: 10, sattva: 8, clarity: 7, witness_depth: 7, attachment: -8 }, tag: 'rose_day_here', log: 'Arjuna rose. The day is here.', next: 'c5s13' }
    ],
    reflect: 'What did you offer in the night? Not what you prayed — what did you give? Write it now, before the day takes it.'
  }

});
