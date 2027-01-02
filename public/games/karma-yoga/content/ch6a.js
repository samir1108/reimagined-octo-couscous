/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 6 · SAKSHI · Who Is the One Who Sees?  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c6s1: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Witness',
    text:
      'The sun is up. The field is bright.\n\n' +
      'And you are still here. Still watching. Still the one who sees.\n\n' +
      'But now a question has returned — the question that has been underneath every other question.\n\n' +
      'Who is the one who sees?\n\n' +
      'Not the warrior. Not the prince. Not the son. Not the one who is small. Not the one who is held.\n\n' +
      'Who is it that has been watching all of this — from the beginning, without interruption, without judgment?',
    choices: [
      { text: '"It is me. I am the one who sees."', fx: { attachment: 6, clarity: 3, rajas: 3 }, tag: 'me_who_sees', log: 'Arjuna said: it is me who sees.', next: 'c6s2' },
      { text: '"I do not know. But something is seeing."', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'something_sees', log: 'Arjuna said: something is seeing.', next: 'c6s2' },
      { text: '"It has always been here. It has never left."', fx: { witness_depth: 10, clarity: 7, sattva: 6, surrender: 4 }, tag: 'always_here', log: 'Arjuna saw: it has always been here.', next: 'c6s2' }
    ]
  },

  c6s2: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'Sakshi',
    text:
      '"Sakshi," Krishna says, "is the witness. It is not a thing. It is not a person. It is not a state.\n\n' +
      'It is that which cannot be seen — because it is the seeing itself.\n\n' +
      'You cannot see your own eyes. You cannot hear your own ears. You cannot know your own knowing — with the mind that knows.\n\n' +
      'But you can notice: something is aware. Something has been aware all along. It has been aware of the grief, of the fear, of the joy, of the smallness, of the held.\n\n' +
      'That something — that is sakshi. It is what you are. Not what you have become. What you have always been."',
    lesson: {
      term: 'Sakshi',
      title: 'The witness',
      body: 'Sakshi is not a thing you can see. It is the seeing itself. You cannot see your own eyes — you can only notice that seeing is.'
    },
    choices: [
      { text: '"I have always been aware. I just did not notice."', fx: { witness_depth: 10, clarity: 8, sattva: 6, surrender: 4 }, tag: 'always_aware', log: 'Arjuna saw: I have always been aware.', next: 'c6s3' },
      { text: '"If I am awareness — why do I suffer?"', fx: { clarity: 7, witness_depth: 6, sattva: 4 }, tag: 'why_suffer', log: 'Arjuna asked: if I am awareness, why do I suffer?', next: 'c6s3' }
    ]
  },

  c6s3: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Reflection and the Mirror',
    text:
      '"You suffer," Krishna says, "because you are identified with the reflection — not with the mirror.\n\n' +
      'The reflection is always changing. It is the body, the mind, the story, the roles, the feelings. The reflection suffers. The reflection rejoices. The reflection lives and dies.\n\n' +
      'The mirror is still. It holds the reflection — but it is not the reflection. The mirror is not harmed by what appears in it. The mirror is not changed by what disappears from it.\n\n' +
      'You are the mirror. Not the reflection. The reflection is what you see. The mirror is what you are."',
    choices: [
      { text: '"I have been the reflection my whole life."', fx: { witness_depth: 8, clarity: 7, attachment: -5, sattva: 5 }, tag: 'been_reflection', log: 'Arjuna admitted being the reflection.', next: 'c6s4' },
      { text: '"How do I remember I am the mirror?"', fx: { witness_depth: 8, clarity: 7, surrender: 4, sattva: 5 }, tag: 'how_remember_mirror', log: 'Arjuna asked how to remember he is the mirror.', next: 'c6s4' }
    ]
  },

  c6s4: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Stillness',
    text:
      'You close your eyes.\n\n' +
      'The field is still. The armies are still. The grandfather is still. The son is still.\n\n' +
      'And you — you are still. Not the body. Not the mind. Not the story. Something beneath all of it. Something that has never moved.\n\n' +
      'And in that stillness, you notice: you are aware.\n\n' +
      'Not aware of anything. Just — aware.\n\n' +
      'This is not a thought. This is not a feeling. This is the ground you have always stood on.',
    choices: [
      { text: 'Rest in the awareness. Do not do anything.', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 5 }, tag: 'rested_awareness', log: 'Arjuna rested in the awareness.', next: 'c6s5' },
      { text: '"I am aware. But I am still afraid."', fx: { clarity: 6, witness_depth: 7, sattva: 4 }, tag: 'aware_still_afraid', log: 'Arjuna said: I am aware, but still afraid.', next: 'c6s5' }
    ]
  },

  c6s5: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Witness and the World',
    text:
      '"The witness is not separate from the world," Krishna says. "It is not the watcher behind the veil. It is not the ghost in the machine.\n\n' +
      'The witness is the world — seen without distortion.\n\n' +
      'When you see clearly, there is no witness and no world. There is only seeing.\n\n' +
      'The sakshi is not a thing that sees. It is the seeing itself — empty, luminous, complete.\n\n' +
      'This is what you are. Not the one who sees. The seeing."',
    choices: [
      { text: '"The seeing. Not the seer."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 5 }, tag: 'the_seeing', log: 'Arjuna saw: the seeing, not the seer.', next: 'c6s6' },
      { text: '"This is too much. I am only a man."', fx: { tamas: 4, clarity: 3, witness_depth: 4 }, tag: 'only_a_man', log: 'Arjuna said: this is too much, I am only a man.', next: 'c6s6' }
    ]
  },

  c6s6: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Small Man',
    text:
      'You laugh. It is the first time you have laughed in a long time.\n\n' +
      '"I am only a man," you say. And it is true.\n\n' +
      'You are a man. You are afraid. You are tired. You are small.\n\n' +
      'And — at the same time — you are the seeing. You are the awareness. You are that which has never been born and will never die.\n\n' +
      'Both are true. Neither cancels the other.\n\n' +
      'This is the paradox of sakshi. It is not that you stop being a man. It is that you are a man — and the seeing — at the same time.',
    choices: [
      { text: 'Both are true. I am a man. I am the seeing.', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 5 }, tag: 'both_true_man_seeing', log: 'Arjuna saw: both are true.', next: 'c6s7' },
      { text: '"I do not understand. But I see it."', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'see_without_understand', log: 'Arjuna said: I do not understand, but I see it.', next: 'c6s7' }
    ]
  },

  c6s7: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Eye of the Needle',
    text:
      '"You have been trying to be the seeing," Krishna says. "You have been trying to be the witness. You have been trying to be the mirror.\n\n' +
      'This is the last trap. The witness cannot be attained. It cannot be achieved. It cannot be practiced.\n\n' +
      'It can only be noticed. It is already here. It has never left. You are not trying to become it — you are trying to stop pretending you are something else.\n\n' +
      'The eye of the needle is not narrow. It is the only way in. And the only way in is to see that you have never been out."',
    choices: [
      { text: '"I have never been out."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6 }, tag: 'never_been_out', log: 'Arjuna saw: I have never been out.', next: 'c6s8' },
      { text: '"I am still trying. I am still pretending."', fx: { clarity: 7, witness_depth: 7, surrender: 5 }, tag: 'still_trying', log: 'Arjuna admitted he is still trying.', next: 'c6s8' }
    ]
  },

  c6s8: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Field Again',
    text:
      'You open your eyes.\n\n' +
      'The field is there. The armies are there. The grandfather is there. The son is there.\n\n' +
      'And you — you are there too.\n\n' +
      'But now you see it differently. Not as a battlefield. Not as a tragedy. Not as a test.\n\n' +
      'As the seeing. As the play of the seeing. As the one thing that has always been here — appearing as everything, and as nothing.\n\n' +
      'The bow is in your hand. The arrow is on the string. The day is beginning.\n\n' +
      'And you are ready — not because you have become the seeing. Because you have noticed you always were.',
    choices: [
      { text: 'Release the arrow. Let it fly.', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6, attachment: -10 }, tag: 'released_arrow_seeing', log: 'Arjuna released the arrow.', next: 'c6s9' },
      { text: '"Wait. I am not ready."', fx: { clarity: 7, witness_depth: 7, surrender: 5 }, tag: 'wait_not_ready', log: 'Arjuna said: wait, I am not ready.', next: 'c6s9' }
    ]
  },

  c6s9: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Final Instruction',
    text:
      '"You are ready," Krishna says. "You have always been ready. You have only been waiting to notice.\n\n' +
      'Now — look at the field. Not as the one who is about to act. As the one who is seeing.\n\n' +
      'And act from that seeing — not from the man, not from the warrior, not from the son. From the seeing itself.\n\n' +
      'This is the final instruction. There is nothing more. There has never been anything more.\n\n' +
      'You are the seeing. The field is the seen. And the action — the action is the play of the two."',
    choices: [
      { text: '"I am the seeing. The field is the seen."', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 7 }, tag: 'seeing_and_seen', log: 'Arjuna said: I am the seeing, the field is the seen.', next: 'c6s10' },
      { text: '"I am ready. But I am afraid."', fx: { clarity: 7, witness_depth: 8, surrender: 6 }, tag: 'ready_but_afraid', log: 'Arjuna said: I am ready, but afraid.', next: 'c6s10' }
    ]
  },

  c6s10: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Arrow',
    text:
      'You release the arrow.\n\n' +
      'It flies. It does not fly toward the grandfather. It does not fly toward the cousins. It does not fly toward victory or defeat.\n\n' +
      'It flies — as the seeing flies. It is the action of the seeing.\n\n' +
      'And you — you watch it go. Not with hope. Not with fear. With the stillness of the one who has always been still.\n\n' +
      'The arrow lands. You do not see where. It does not matter.\n\n' +
      'What matters is: you are here. You have always been here. You will always be here.',
    choices: [
      { text: 'Breathe. The arrow has flown.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 7, attachment: -10 }, tag: 'arrow_has_flown', log: 'Arjuna breathed. The arrow has flown.', next: 'c6s11' }
    ]
  },

  c6s11: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The End of the Teaching',
    text:
      '"You have heard," Krishna says, "the teaching of Karma Yoga. You have heard the teaching of Svabhava. You have heard the teaching of Samatva. You have heard the teaching of Bhakti. You have heard the teaching of Sakshi.\n\n' +
      'All of these are one teaching. All of these are one seeing.\n\n' +
      'There is nothing more to say. There is nothing more to learn.\n\n' +
      'There is only this: to see. To act. To be seen. To be the seeing.\n\n' +
      'You have always been this. You will always be this. And in this — you are free."',
    lesson: {
      term: 'Kaivalya',
      title: 'The one seeing',
      body: 'Karma, svabhava, samatva, bhakti, sakshi — one seeing from five sides. Nothing to add. Nothing to become. Only notice.'
    },
    choices: [
      { text: '"I am free."', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 8, attachment: -10 }, tag: 'i_am_free', log: 'Arjuna said: I am free.', next: 'c6s12' },
      { text: '"I am not free. But I see the one who is."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 7 }, tag: 'see_the_free_one', log: 'Arjuna said: I am not free, but I see the one who is.', next: 'c6s12' }
    ]
  },

  c6s12: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Field Is One',
    text:
      'The sun is high. The field is bright.\n\n' +
      'The armies still wait. The grandfather is still standing. The son is still alive. The war is still about to begin.\n\n' +
      'But you — you are no longer the one who was sitting in the chariot at dawn.\n\n' +
      'You are the one who has seen the two birds. You have seen the potter\'s wheel. You have seen the sun and the rain. You have seen the thief in the night. You have seen the mirror and the reflection.\n\n' +
      'You are the one who has seen the seeing.\n\n' +
      'And the field — the whole field — is one.\n\n' +
      'Krishna is beside you. He does not smile. He does not nod. He simply stands — the way the sky stands behind the clouds, the way the earth stands beneath the feet.\n\n' +
      'And you stand with him — not as the one who has learned. As the one who has seen.\n\n' +
      'ॐ शान्तिः शान्तिः शान्तिः',
    choices: [
      { text: 'Stand. Be still. Be the seeing.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 8, attachment: -10 }, tag: 'stood_as_seeing', log: 'Arjuna stood. Arjuna was still. Arjuna was the seeing.', next: 'c6s13' }
    ],
    reflect: 'What have you seen in these six chapters? Not what you have learned — what have you seen? Write it now. It is the only teaching that matters.'
  }

});
