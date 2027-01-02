/* ═══════════════════════════════════════════════════════════════════════════
   CHAPTER 4 · SAMATVA · The Even Heart  (scenes 1–12)
   ═══════════════════════════════════════════════════════════════════════════ */
KY.addScenes({

  c4s1: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Blow of Success',
    text:
      'The arrow has flown. The war has begun — but not the war of armies. The war inside.\n\n' +
      'A messenger runs toward you. "The left flank holds! We are winning!"\n\n' +
      'You feel it rise — the warmth in the chest, the loosening of the shoulders, the taste of victory before it is won.\n\n' +
      'And then Krishna, quietly, beside you:\n\n' +
      '"This is the first blow of success. It is harder than failure. Failure makes you heavy. Success makes you drunk."',
    choices: [
      { text: 'Let the victory rise. Feel it fully.', fx: { rajas: 8, attachment: 6, clarity: -3, sattva: -2 }, tag: 'let_victory_rise', log: 'Arjuna let the taste of victory rise.', next: 'c4s2' },
      { text: 'Watch it rise. Do not push it away, do not hold it.', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'watched_victory', log: 'Arjuna watched the victory rise without holding it.', next: 'c4s2' },
      { text: 'Force it down. Victory is not mine.', fx: { sattva: 4, clarity: 3, tamas: 3, surrender: 3 }, tag: 'forced_victory_down', log: 'Arjuna forced the victory down.', next: 'c4s2' }
    ]
  },

  c4s2: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'Samatva',
    text:
      '"Samatva," Krishna says, "is not indifference. It is not numbness. It is not the absence of feeling.\n\n' +
      'It is the presence of balance — the steadiness that does not depend on the shape of what is happening.\n\n' +
      'When you are balanced in success, success does not bind you. When you are balanced in failure, failure does not bind you.\n\n' +
      'The one who is balanced in both — that one is free. Not free from action. Free in action.\n\n' +
      'This is not a state you achieve. It is a state you remember. You have never actually lost it. You have only been pulled away from it."',
    lesson: {
      term: 'Samatva',
      title: 'The even heart',
      body: 'Samatva is not the absence of feeling. It is the steadiness that is not owned by what is happening. Not achieved — remembered.'
    },
    choices: [
      { text: '"I have been pulled away from it my whole life."', fx: { clarity: 6, witness_depth: 5, attachment: -3, sattva: 4 }, tag: 'pulled_away', log: 'Arjuna admitted being pulled away his whole life.', next: 'c4s3' },
      { text: '"How do I remember it?"', fx: { clarity: 7, surrender: 4, sattva: 4 }, tag: 'how_remember', log: 'Arjuna asked how to remember it.', next: 'c4s3' }
    ]
  },

  c4s3: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Scale of the Heart',
    text:
      '"Imagine," Krishna says, "a scale in your chest. On one side, the praise of the world. On the other, the blame of the world.\n\n' +
      'Most hearts are tipped. They lean toward praise — or they lean toward blame. Either way, they are not free.\n\n' +
      'Samatva is the scale that is even. Not because praise and blame are equal in value — they are not. But because your center is not the scale\'s center. Your center is the one who holds the scale.\n\n' +
      'When you are the one who holds the scale, the pan may tip — but you do not. The praise and the blame are both in your hands. But neither is your master."',
    choices: [
      { text: '"I have been the pan. Not the hand."', fx: { clarity: 7, witness_depth: 6, sattva: 5, attachment: -4 }, tag: 'been_the_pan', log: 'Arjuna saw he has been the pan, not the hand.', next: 'c4s4' },
      { text: '"What if I cannot feel anything at all?"', fx: { clarity: 4, tamas: 4, witness_depth: 3 }, tag: 'cannot_feel', log: 'Arjuna wondered if he cannot feel at all.', next: 'c4s4' }
    ]
  },

  c4s4: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Two Blows',
    text:
      'The battle rages. But you are not watching the battle — you are watching what the battle does to you.\n\n' +
      'First blow: a small victory. A chariot turned back, a line held. The chest swells.\n\n' +
      'Second blow: a small defeat. A position lost, a friend wounded. The chest hollows.\n\n' +
      'Neither blow is the test. The test is: who is it that feels the swelling and the hollowing? And who is it that watches?\n\n' +
      'Both are you. But only one is free.',
    choices: [
      { text: 'Feel both. Do not choose between them.', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'felt_both', log: 'Arjuna felt both blows without choosing.', next: 'c4s5' },
      { text: 'Stay with the one who watches.', fx: { witness_depth: 10, sattva: 6, clarity: 5, surrender: 4 }, tag: 'stayed_with_watcher', log: 'Arjuna stayed with the one who watches.', next: 'c4s5' },
      { text: '"I cannot do this. The blows are too fast."', fx: { tamas: 5, rajas: 4, clarity: -2 }, tag: 'blows_too_fast', log: 'Arjuna said the blows are too fast.', next: 'c4s5' }
    ]
  },

  c4s5: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Equality of Opposites',
    text:
      '"Heat and cold," Krishna says. "Pleasure and pain. Gain and loss. Victory and defeat. Praise and blame.\n\n' +
      'These are not opposites. They are the same thing — seen from two sides.\n\n' +
      'When you understand this, you do not stop feeling them. You stop being owned by them. The one who is owned by nothing is the one who can act in everything.\n\n' +
      'This is the warrior\'s heart: not a heart that has stopped beating, but a heart that beats without being commanded.',
    verse: {
      devanagari: 'सिद्ध्यसिद्ध्योः समो भूत्वा समत्वं योग उच्यते',
      iast: 'siddhyasiddhyoḥ samo bhūtvā samatvaṁ yoga ucyate',
      translation: 'Having become equal in success and failure, that equanimity is called yoga.',
      source: 'Bhagavad Gita 2.48'
    },
    lesson: {
      term: 'Dvandva',
      title: 'The pairs',
      body: 'Heat and cold, praise and blame, victory and defeat — not enemies, but two sides of the same coin. Feel them; do not be owned by them.'
    },
    choices: [
      { text: '"I want this heart."', fx: { sattva: 7, clarity: 6, witness_depth: 5, surrender: 4 }, tag: 'want_this_heart', log: 'Arjuna said: I want this heart.', next: 'c4s6' },
      { text: '"I am not sure I do. This heart sounds cold."', fx: { clarity: 4, attachment: 4, rajas: 3 }, tag: 'heart_sounds_cold', log: 'Arjuna is not sure he wants this heart.', next: 'c4s6' }
    ]
  },

  c4s6: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Ordinary Morning',
    text:
      'A man wakes up. The same bed. The same ceiling. The same thoughts — I am late, I am tired, I am not enough, I am too much.\n\n' +
      'And then, for no reason he can name, he pauses. He notices the breathing. He notices the light on the wall. He notices that he is here.\n\n' +
      'Nothing has changed. But the morning is different.\n\n' +
      'This is samatva. Not a special state. Not a spiritual achievement. Just a pause — and then another pause — and then the pauses become the day.',
    choices: [
      { text: 'He paused. He saw the light. That is enough.', fx: { sattva: 7, clarity: 6, witness_depth: 5, attachment: -4 }, tag: 'pause_enough', log: 'Arjuna saw: the pause is enough.', next: 'c4s7' },
      { text: 'He should not have paused. He should have acted.', fx: { rajas: 5, tamas: 3, clarity: 1 }, tag: 'should_have_acted', log: 'Arjuna thought the man should have acted.', next: 'c4s7' }
    ],
    reflect: 'Where in your day do you have a pause — a moment that is not commanded by what comes next? Do not create one. Just find the one that is already there.'
  },

  c4s7: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Two Egos',
    text:
      '"There are two egos," Krishna says. "One says: I am the doer. The other says: I am not the doer.\n\n' +
      'Both are lies. Both are traps.\n\n' +
      'When you say \'I am the doer,\' you bind yourself to the fruit. When you say \'I am not the doer,\' you bind yourself to the denial.\n\n' +
      'Samatva is beyond both. It is the one who acts — without claiming the action, and without denying it. It is the one who is here — fully, without being heavy.\n\n' +
      'This is the warrior\'s secret: the hand that holds the sword and the one who does not hold it are the same hand."',
    choices: [
      { text: '"I have been trapped in both."', fx: { clarity: 7, witness_depth: 6, sattva: 4 }, tag: 'trapped_in_both', log: 'Arjuna admitted being trapped in both egos.', next: 'c4s8' },
      { text: '"How do I find the one beyond both?"', fx: { clarity: 7, surrender: 5, witness_depth: 4 }, tag: 'asked_beyond_both', log: 'Arjuna asked how to find the one beyond both.', next: 'c4s8' }
    ]
  },

  c4s8: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Field Turns',
    text:
      'The battle shifts. A messenger runs toward you — this time, not with victory or defeat, but with news.\n\n' +
      '"Your son," the messenger says, "Abhimanyu — he holds the line alone."\n\n' +
      'The chest tightens. The son. The son is in danger. The son who is the future, the son who is the proof of your life, the son who may die before you.\n\n' +
      'And Krishna, quietly: "This is the test. Not the battlefield. This."',
    choices: [
      { text: 'Run to him. The son is everything.', fx: { attachment: 12, rajas: 8, clarity: -3 }, tag: 'ran_to_son', log: 'Arjuna ran to his son.', next: 'c4s9' },
      { text: 'Stay. Hold the line. The son is where he must be.', fx: { sattva: 7, clarity: 6, witness_depth: 6, attachment: -6, surrender: 5 }, tag: 'stayed_the_line', log: 'Arjuna stayed. The son is where he must be.', next: 'c4s9' },
      { text: 'Feel the fear. Do not run. Do not stay. Just feel.', fx: { witness_depth: 9, clarity: 7, sattva: 5, attachment: -3 }, tag: 'felt_without_moving', log: 'Arjuna felt the fear without moving.', next: 'c4s9' }
    ]
  },

  c4s9: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Son and the Field',
    text:
      '"Your son is not yours," Krishna says. "Your son is his own. The field does not belong to your love for him — and your love for him does not belong to the field.\n\n' +
      'This is the hardest samatva. Not the balance of victory and defeat. The balance of love and fear.\n\n' +
      'Love without grasping. Fear without running. This is the heart that beats without being commanded. This is the heart that can hold the son and the sword in the same hand — without dropping either."',
    choices: [
      { text: '"I cannot hold both. One must drop."', fx: { attachment: 6, clarity: 4, tamas: 3 }, tag: 'one_must_drop', log: 'Arjuna said one must drop.', next: 'c4s10' },
      { text: '"I can hold both. I am learning."', fx: { sattva: 7, clarity: 6, witness_depth: 6, surrender: 4 }, tag: 'can_hold_both', log: 'Arjuna said: I can hold both.', next: 'c4s10' }
    ]
  },

  c4s10: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Line Holds',
    text:
      'The messenger returns. "The son holds. The line holds. The battle is not lost."\n\n' +
      'The chest loosens. The breath comes back.\n\n' +
      'You are still standing. The bow is still in your hand.\n\n' +
      'Nothing has changed on the outside. Everything has changed on the inside.\n\n' +
      'Krishna is watching you. He does not smile. But something in his stillness is different — quieter, deeper. He is seeing what you are becoming.',
    choices: [
      { text: '"I am still afraid. But I am here."', fx: { sattva: 7, clarity: 6, witness_depth: 6, surrender: 4 }, tag: 'still_afraid_here', log: 'Arjuna said: I am still afraid, but I am here.', next: 'c4s11' },
      { text: '"I did not run. That is enough."', fx: { sattva: 6, clarity: 5, witness_depth: 5, attachment: -4 }, tag: 'did_not_run', log: 'Arjuna said: I did not run. That is enough.', next: 'c4s11' }
    ]
  },

  c4s11: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Balance in Action',
    text:
      '"Samatva is not a state you enter," Krishna says. "It is a state you keep returning to. Each return is a practice. Each return is a victory.\n\n' +
      'You will lose it. You will be pulled. The praise will lift you, the blame will crush you, the love will grip you, the fear will chase you.\n\n' +
      'And then, again, you will pause. You will notice. You will return.\n\n' +
      'This is samatva. Not never being pulled — but always returning."',
    choices: [
      { text: '"I will return."', fx: { sattva: 8, clarity: 7, surrender: 6, witness_depth: 5 }, tag: 'i_will_return', log: 'Arjuna said: I will return.', next: 'c4s12' },
      { text: '"I have lost it so many times."', fx: { clarity: 5, witness_depth: 5, sattva: 3 }, tag: 'lost_it_many', log: 'Arjuna said he has lost it many times.', next: 'c4s12' }
    ]
  },

  c4s12: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Even Heart',
    text:
      'The sun is setting. The battle is not over — but the day is.\n\n' +
      'The dead have been counted. The wounded have been tended. The line has held.\n\n' +
      'And you — you are still here.\n\n' +
      'You look at your hands. They are the same hands that held the bow this morning. But now they are steady. Not because the battle has stopped. Because you have stopped being pulled by it.\n\n' +
      'Krishna stands beside you. He says nothing. He does not need to.\n\n' +
      'The even heart does not need a witness. It is its own witness.',
    choices: [
      { text: 'Breathe. The day is done.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 7, attachment: -8 }, tag: 'breathed_day_done', log: 'Arjuna breathed. The day is done.', next: 'c4s13' }
    ],
    reflect: 'What has samatva taught you today? Not what you have learned — what have you practiced? Write it now.'
  }

});
