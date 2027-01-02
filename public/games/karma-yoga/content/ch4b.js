/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 4 Â· SAMATVA Â· The Even Heart  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c4s13: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The First Victory Cry',
    text:
      'A great cry goes up from the left flank. The line has not only held â€” it has advanced. Men are running forward, shouting, carried by something larger than themselves.\n\n' +
      'You feel it in your own chest: the pull of the cry. The body wants to shout too. The body wants to be part of the thing that is rising.\n\n' +
      'There is nothing wrong with the cry. It is the sound of a field finding its courage. It is honest.\n\n' +
      'But notice: the cry will not last. In an hour the same men will be tired. In a day some of them will be dead. The cry will have been forgotten by everyone who shouted it.\n\n' +
      'And still, the line was held. The work was done. The cry is not the work. It is only the weather of the work.',
    choices: [
      { text: 'Let the cry pass through. Do not hold it.', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'let_cry_pass', log: 'Arjuna let the victory cry pass through without holding it.', next: 'c4s14' },
      { text: 'Shout with them. Be a man in the field.', fx: { rajas: 7, attachment: 4, sattva: 3 }, tag: 'shouted_with_them', log: 'Arjuna shouted with the men.', next: 'c4s14' },
      { text: 'Turn away from the noise.', fx: { tamas: 4, clarity: 4, witness_depth: 4 }, tag: 'turned_from_cry', log: 'Arjuna turned away from the noise.', next: 'c4s14' }
    ]
  },

  c4s14: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Praise',
    text:
      'An old soldier â€” one who served under your father â€” comes to you at dusk.\n\n' +
      '"You are your father\'s son," he says. "I saw you this morning. You did not flinch. The men are saying your name."\n\n' +
      'The words land with an unexpected weight. You have grown up wanting to hear exactly this sentence.\n\n' +
      'And now it is here â€” and you notice how it opens something in the chest. A door you thought was shut. A hunger you thought was fed.\n\n' +
      'Praise is not poison. But it is a door. And the door does not stay open long.',
    choices: [
      { text: 'Receive it. Let it be warm, then let it go.', fx: { sattva: 6, clarity: 6, witness_depth: 5, attachment: -3 }, tag: 'received_praise', log: 'Arjuna received the praise and let it go.', next: 'c4s15' },
      { text: 'Hold it. Keep it close. It is the best thing you have heard in years.', fx: { attachment: 9, rajas: 5, clarity: -3 }, tag: 'held_praise', log: 'Arjuna held the praise close.', next: 'c4s15' },
      { text: 'Say: "The men are saying the field\'s name, not mine."', fx: { surrender: 6, clarity: 6, sattva: 5, attachment: -5 }, tag: 'named_the_field', log: 'Arjuna said the men are saying the fieldâ€™s name.', next: 'c4s15' }
    ]
  },

  c4s15: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Blame',
    text:
      'Before you have finished with the praise, a different voice finds you.\n\n' +
      'A commander of the right wing is angry. "Where were you? A position was lost on the right because our line was stretched. The men expected the prince to see it. You were looking at the sky."\n\n' +
      'The words hit harder than the praise. That is always the way. Praise is a door; blame is a hook.\n\n' +
      'You feel a reply rise in you â€” sharp, defensive, ready. And underneath the reply, you feel the child who has been told they are not enough.\n\n' +
      'Both are weather. But this weather has a hook in it.',
    choices: [
      { text: 'Let the hook set. Say nothing.', fx: { tamas: 5, attachment: 4, clarity: 3 }, tag: 'let_hook_set', log: 'Arjuna let the blame hook set into him.', next: 'c4s16' },
      { text: 'Answer the facts. Not the hook.', fx: { clarity: 7, sattva: 5, witness_depth: 5 }, tag: 'answered_facts', log: 'Arjuna answered the facts and not the hook.', next: 'c4s16' },
      { text: 'Watch the hook. Watch the child. Do not act from either.', fx: { witness_depth: 9, clarity: 7, sattva: 3, attachment: -3 }, tag: 'watched_hook', log: 'Arjuna watched the hook and the child, and did not act from either.', next: 'c4s16' }
    ]
  },

  c4s16: {
    ch: 4,
    voice: 'KRISHNA',
    title: "The Warrior's Heart",
    text:
      '"Do you see the scale now?" Krishna asks. "The praise went in and the pan went up. The blame came and the pan went down. You are the whole scale, Arjuna â€” not the pan.\n\n' +
      'There is an old instruction given to the warrior: become equal in pleasure and pain, in gain and loss, in victory and defeat. Then the action is clean, because it is not being done by the pan. It is being done by the one who holds it.\n\n' +
      'The praise and the blame are both in your hands. Let them sit there. Do not give either of them the reins."',
    verse: {
      devanagari: 'à¤¯à¥‹à¤—à¤¸à¥à¤¥à¤ƒ à¤•à¥à¤°à¥ à¤•à¤°à¥à¤®à¤¾à¤£à¤¿ à¤¸à¤™à¥à¤—à¤‚ à¤¤à¥à¤¯à¤•à¥à¤¤à¥à¤µà¤¾ à¤§à¤¨à¤žà¥à¤œà¤¯à¥¤\nà¤¸à¤¿à¤¦à¥à¤§à¥à¤¯à¤¸à¤¿à¤¦à¥à¤§à¥à¤¯à¥‹à¤ƒ à¤¸à¤®à¥‹ à¤­à¥‚à¤¤à¥à¤µà¤¾ à¤¸à¤®à¤¤à¥à¤µà¤‚ à¤¯à¥‹à¤— à¤‰à¤šà¥à¤¯à¤¤à¥‡à¥¥',
      iast: 'yogasthaá¸¥ kuru karmÄá¹‡i saá¹…gaá¹ tyaktvÄ dhanaÃ±jaya\nsiddhyasiddhyoá¸¥ samo bhÅ«tvÄ samatvaá¹ yoga ucyate',
      translation: 'Established in yoga, perform action, casting off attachment. Equal in success and failure â€” that equanimity is called yoga.',
      source: 'Bhagavad Gita 2.48'
    },
    choices: [
      { text: '"Hold the reins. Not the pan."', fx: { clarity: 8, sattva: 6, witness_depth: 6, surrender: 4 }, tag: 'hold_reins', log: 'Arjuna resolved to hold the reins, not the pan.', next: 'c4s17' },
      { text: '"It is hard to be the scale when I am also the man being weighed."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'also_the_man', log: 'Arjuna said it is hard to be the scale and the man.', next: 'c4s17' }
    ]
  },

  c4s17: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Awkward Hour',
    text:
      'There is an awkward hour in the afternoon when nothing is decided.\n\n' +
      'The left flank is quiet. The right flank is quiet. The sun is too hot to be hopeful. Everyone is waiting for something to happen, and nothing is happening.\n\n' +
      'This is when the mind goes looking for a verdict. This is when the old wounds come out for their walk. This is when you remember what someone said three years ago and feel your face go hot.\n\n' +
      'Samatva in the awkward hour is not excitement. It is the willingness to let the hour be awkward. To do the small work. To wait without becoming the waiting.\n\n' +
      'Nothing happens. The field stays quiet. You are breathing.',
    choices: [
      { text: 'Let the hour be awkward.', fx: { sattva: 6, clarity: 5, witness_depth: 5 }, tag: 'let_awkward', log: 'Arjuna let the awkward hour be awkward.', next: 'c4s18' },
      { text: 'Use the hour. There is work in the quiet.', fx: { clarity: 7, sattva: 5, rajas: 3 }, tag: 'used_quiet', log: 'Arjuna used the quiet hour for small work.', next: 'c4s18' }
    ],
    reflect: 'What happens in your awkward hours â€” when nothing is decided and nobody is watching? Write what arises before you tidy it.'
  },

  c4s18: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Comparison Again',
    text:
      'Word comes from the other wing: another warrior is having a great day. Three positions held. Two commanders saved. The men are singing his name.\n\n' +
      'The old comparison rises â€” the one from the courtyard of your childhood. Why him and not me. Why does he get the day of the trumpet and I get the awkward hour?\n\n' +
      'You watch it rise. You notice something: the comparison is not really about the other warrior. It is about a question the mind has been asking since it was small â€” am I enough?\n\n' +
      'And you notice, more quietly: the question has never once been answered by a comparison. Not in thirty years. Not by one victory. Not by one praise.\n\n' +
      'The question is not a question about you. It is a question about how the mind keeps its own weather.',
    choices: [
      { text: 'Let the comparison rise and pass.', fx: { witness_depth: 8, clarity: 6, sattva: 5, attachment: -4 }, tag: 'comparison_passed', log: 'Arjuna let the comparison rise and pass.', next: 'c4s19' },
      { text: 'Go to him. Congratulate him honestly.', fx: { sattva: 7, clarity: 6, attachment: -5, surrender: 4 }, tag: 'congratulated_him', log: 'Arjuna went to congratulate the other warrior honestly.', next: 'c4s19' }
    ]
  },

  c4s19: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Steady Hand',
    text:
      '"Samatva is not a mood," Krishna says. "It is a steady hand.\n\n' +
      'Look at the archer who has been shooting in the wind all his life. He does not expect the wind to stop. He has simply learned to be the weight that the arrow answers to.\n\n' +
      'You are learning to be the weight. The wind will continue. The praise, the blame, the awkward hours â€” the wind does not stop for any man.\n\n' +
      'But the hand that has learned its own weight is not thrown off by the wind. It moves with it. It still finds the target. Not because the wind is friendly â€” because the hand is its own.\n\n' +
      'This is the end of being pushed around by the field."',
    lesson: {
      term: 'Titiksha',
      title: 'The steady hand',
      body: 'Endurance is not the absence of the wind. It is a hand that has learned its own weight and is no longer thrown off by the weather.'
    },
    choices: [
      { text: '"Let me be the weight the arrow answers to."', fx: { sattva: 8, clarity: 7, witness_depth: 6 }, tag: 'be_the_weight', log: 'Arjuna resolved to be the weight the arrow answers to.', next: 'c4s20' },
      { text: '"I have been thrown off by every wind."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'thrown_by_wind', log: 'Arjuna admitted being thrown off by every wind.', next: 'c4s20' }
    ]
  },

  c4s20: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Wheel of Weather',
    text:
      'Throughout the day, you notice the weather change again and again.\n\n' +
      'Morning: focused, clear. That was sattva.\n' +
      'Midday: hungry, sharp, wanting to win. That was rajas.\n' +
      'Afternoon: dull, heavy, wondering if any of this matters. That was tamas.\n' +
      'Evening: quiet, steady again.\n\n' +
      'Four weathers in one day. None of them was you. All of them were passing through.\n\n' +
      'The old Arjuna would have taken each weather as a verdict on his worth. The new one is beginning to notice that the weather is not the sky.\n\n' +
      'This is samatva: not getting identified with the weather. Not fighting the weather. Just watching the wheel turn, and continuing to work.',
    choices: [
      { text: 'Watch the wheel turn.', fx: { witness_depth: 9, clarity: 7, sattva: 5 }, tag: 'watched_wheel', log: 'Arjuna watched the wheel of weather turn.', next: 'c4s21' },
      { text: 'Work in every weather.', fx: { clarity: 7, sattva: 6, rajas: 4 }, tag: 'worked_in_weather', log: 'Arjuna continued working in every weather.', next: 'c4s21' }
    ]
  },

  c4s21: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Man Who Praised You',
    text:
      'The old soldier finds you again, later, as the lamps are being lit.\n\n' +
      '"Did you hear what they are saying?" he asks, glowing. "They are calling you the steady one. The men trust you more than they trust their own bows."\n\n' +
      'You feel the praise again. This time you notice something: you are not as hungry for it as you were at dusk. It still feels good. But it does not feel like water when you have been dying of thirst.\n\n' +
      'Something has shifted. The pan has moved â€” the hand has not.\n\n' +
      'You thank him. You mean it. And the sentence ends when the sentence ends.',
    choices: [
      { text: 'The praise passed through. The hand did not move.', fx: { sattva: 7, clarity: 6, witness_depth: 6, attachment: -4 }, tag: 'praise_passed_through', log: 'Arjuna noticed the praise passed through and the hand did not move.', next: 'c4s22' },
      { text: 'Say honestly: "I was not steady. I was learning."', fx: { clarity: 7, sattva: 5, surrender: 4 }, tag: 'was_learning', log: 'Arjuna said he was not steady â€” he was learning.', next: 'c4s22' }
    ]
  },

  c4s22: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Man Who Blamed You',
    text:
      'And later still, the commander of the right wing passes you.\n\n' +
      'He does not stop. He does not say anything. But his silence is louder than his anger was.\n\n' +
      'You feel the old hook twitch. The mind offers the reply again, ready-made. The reply would be good. It would be just. It would put the man in his place.\n\n' +
      'You let it wait. And as you wait, you see something: he is not wrong about the position. He is wrong about your worth â€” but the facts he spoke were facts.\n\n' +
      'So there is something to take from him and something to leave. The take is the fact. The leave is the hook.\n\n' +
      'This is discernment. It is the blade that cuts between the two.',
    choices: [
      { text: 'Take the fact. Leave the hook.', fx: { clarity: 8, witness_depth: 7, sattva: 5, attachment: -4 }, tag: 'took_fact_left_hook', log: 'Arjuna took the fact and left the hook.', next: 'c4s23' },
      { text: 'Reply anyway. The reply is deserved.', fx: { rajas: 6, attachment: 5, clarity: 2 }, tag: 'replied_anyway', log: 'Arjuna made the reply that was deserved.', next: 'c4s23' },
      { text: 'Say nothing at all.', fx: { tamas: 4, clarity: 4, witness_depth: 4 }, tag: 'said_nothing_twice', log: 'Arjuna said nothing at all.', next: 'c4s23' }
    ]
  },

  c4s23: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Narrow Bridge',
    text:
      '"The path is narrow," Krishna says. "It is not the wide road of the good opinion of others, and it is not the wide road of the contempt for others.\n\n' +
      'It is a bridge as wide as one man\'s footprint.\n\n' +
      'On the left: needing to be praised. On the right: needing to blame. Both are the same need â€” the need to be the centre of the scale.\n\n' +
      'The bridge is this: you hold the scale, and you do not need the scale to say you are good.\n\n' +
      'This is narrow, and it is hard, and it is the only road that goes all the way."',
    lesson: {
      term: 'Viveka',
      title: 'The narrow bridge',
      body: 'Discernment cuts between the fact and the hook â€” the useful word and the wound behind it. Take the fact; leave the hook. Every time.'
    },
    choices: [
      { text: '"Take the fact. Leave the hook. I can do that."', fx: { clarity: 8, sattva: 6, witness_depth: 5 }, tag: 'can_do_that', log: 'Arjuna knew he could take the fact and leave the hook.', next: 'c4s24' },
      { text: '"The hook feels more real than the fact."', fx: { clarity: 5, attachment: 4, witness_depth: 4 }, tag: 'hook_more_real', log: 'Arjuna said the hook feels more real than the fact.', next: 'c4s24' }
    ]
  },

  c4s24: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Unbroken Thread',
    text:
      'Look back at the day.\n\n' +
      'You were praised. You were blamed. You were afraid for your son. You lost the line and held the line. You watched the weather change four times.\n\n' +
      'And through all of it â€” the praise, the blame, the fear, the awkward hour â€” there is something that did not change. Something that noticed all of it. Something that is noticing now.\n\n' +
      'This is the thread. It is not a feeling. It is not a mood. It is the one who is aware of every mood.\n\n' +
      'It has been unbroken all day. It was unbroken before the day began. It is not disturbed by praise and not broken by blame.\n\n' +
      'This is what samatva rests on. Not a strong feeling of balance â€” a quiet noticing of what never tipped.',
    choices: [
      { text: 'Follow the thread back.', fx: { witness_depth: 10, clarity: 7, sattva: 6 }, tag: 'followed_thread', log: 'Arjuna followed the unbroken thread back.', next: 'c4s25' },
      { text: 'I cannot find the thread. I am too tired.', fx: { tamas: 5, clarity: 4, witness_depth: 4 }, tag: 'too_tired_thread', log: 'Arjuna felt too tired to find the thread.', next: 'c4s25' }
    ]
  },

  c4s25: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Rage at Noon',
    text:
      'But the day is not over. And on this field, the day has a noon that you have not yet lived through.\n\n' +
      'A horn sounds. A fresh wave of the enemy army moves forward. And on the front of that wave, you see a face you know â€” a boy from Hastinapura, one of Duryodhana\'s nephews, who used to play with your own son in the courtyards of the palace.\n\n' +
      'He is sixteen. He is holding a spear much too big for him.\n\n' +
      'Something in you breaks and something in you rages â€” and the rage is not at the boy. It is at the whole thing: the stupidity, the waste, the endless machine that makes boys into spears.\n\n' +
      'The rage is the purest thing you have felt all day.',
    choices: [
      { text: 'Let the rage be. It is true.', fx: { rajas: 8, clarity: 5, attachment: 4 }, tag: 'rage_true', log: 'Arjuna let the rage be, because it is true.', next: 'c4s26' },
      { text: 'Watch the rage. It is not the action.', fx: { witness_depth: 9, clarity: 7, sattva: 5, attachment: -4 }, tag: 'watched_rage', log: 'Arjuna watched the rage without acting from it.', next: 'c4s26' },
      { text: 'Let the rage move you. There is work to do because of it.', fx: { rajas: 6, sattva: 5, clarity: 6 }, tag: 'rage_moved_me', log: 'Arjuna let the rage move him into action.', next: 'c4s26' }
    ]
  },

  c4s26: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Rage Watched',
    text:
      '"The rage is not the enemy," Krishna says. "Do not make it a villain. It is the field speaking in your chest â€” the field saying: this is wrong, this waste is wrong.\n\n' +
      'But watch what the rage wants. It wants you to forget you are a man and become a fire. It wants the boy to be a target, not a boy.\n\n' +
      'Let the rage name the wrong. Then put down the fire. Act â€” but act as the one who sees the wrong, not as the fire itself.\n\n' +
      'The same act can be done by a fire or by a man. The fire does not care about the boy. The man does."',
    choices: [
      { text: '"The man does care. I will act as the man."', fx: { sattva: 8, clarity: 7, witness_depth: 6, surrender: 4 }, tag: 'act_as_man', log: 'Arjuna chose to act as the man, not the fire.', next: 'c4s27' },
      { text: '"The fire feels more honest than the man."', fx: { rajas: 6, clarity: 4, witness_depth: 3 }, tag: 'fire_more_honest', log: 'Arjuna said the fire feels more honest than the man.', next: 'c4s27' }
    ]
  },

  c4s27: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Grief of the Field',
    text:
      'The boy will not survive the afternoon. You know this, in the way one knows the weather.\n\n' +
      'And you notice what has happened to your samatva: it is not gone. It is sitting with the grief. It is not unmoved. It is exactly as sad as a man should be â€” and still steady.\n\n' +
      'This is the thing you did not expect. You had thought samatva meant the grief would go. It does not go.\n\n' +
      'Samatva is grief without being thrown off. It is sorrow that does not become bitterness. It is the heart that can break and still beat clearly.\n\n' +
      'The field is full of grief. The field is full of boys. The field is full of the same question: how do we stop this? And no one on the field has an answer. But the one who holds the scale can keep asking.',
    choices: [
      { text: 'Let the grief sit in the even heart.', fx: { sattva: 7, witness_depth: 8, clarity: 6, surrender: 4 }, tag: 'grief_in_even_heart', log: 'Arjuna let the grief sit in the even heart.', next: 'c4s28' },
      { text: 'Turn away. It is too much.', fx: { tamas: 6, attachment: 5, clarity: 2 }, tag: 'turned_from_grief', log: 'Arjuna turned away from the grief of the field.', next: 'c4s28' }
    ]
  },

  c4s28: {
    ch: 4,
    voice: 'KRISHNA',
    title: 'The Grief and the Evenness',
    text:
      '"Do not ask samatva to remove your grief," Krishna says. "That is a misunderstanding that has cost the world many people.\n\n' +
      'The even heart is not a heart that does not break. It is the heart of a person who has stopped being surprised by breaking â€” and has stopped making the breaking into a wound.\n\n' +
      'You will grieve for the boy. You should. The grief is the field\'s own voice in you. Let it be there.\n\n' +
      'And at the same time â€” this is the miracle â€” you can still act. You can still aim. You can still see the next thing.\n\n' +
      'The even heart holds the grief and the action at once. That is why it is called the warrior\'s heart."',
    lesson: {
      term: 'Santosha',
      title: 'Grief and the even heart',
      body: 'Samatva does not remove grief. It removes the shock that grief is here. Sorrow with a steady hand is not less sorrow.'
    },
    choices: [
      { text: '"Hold the grief and the action at once."', fx: { sattva: 8, witness_depth: 7, clarity: 6, surrender: 5 }, tag: 'hold_both', log: 'Arjuna agreed to hold the grief and the action at once.', next: 'c4s29' },
      { text: '"I do not know if I can."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'dont_know_if_can', log: 'Arjuna did not know if he could.', next: 'c4s29' }
    ]
  },

  c4s29: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Long Day',
    text:
      'The afternoon wears on. The sun begins its slow descent.\n\n' +
      'The boy is dead by the fourth hour. You did not see it happen. Word came, and then the day simply continued â€” as days do, even after a boy has died.\n\n' +
      'And so: the long day. The work continues. The line holds. Someone brings water. Someone is wounded. Someone is brave.\n\n' +
      'This is the field. The whole day has been a lesson in the one thing you least wanted to learn: that grief and action are not enemies. They are the two hands of the same life.\n\n' +
      'By the last hour, you notice your hands are steady again. Nothing has been fixed. But the hands are steady.',
    choices: [
      { text: 'Let the day be long.', fx: { sattva: 7, witness_depth: 7, clarity: 5 }, tag: 'let_day_be_long', log: 'Arjuna let the day be long.', next: 'c4s30' },
      { text: 'The day was enough.', fx: { sattva: 7, clarity: 6, surrender: 5, witness_depth: 5 }, tag: 'day_was_enough', log: 'Arjuna said the day was enough.', next: 'c4s30' }
    ]
  },

  c4s30: {
    ch: 4,
    voice: 'NARRATOR',
    title: 'The Even Heart',
    text:
      'The lamps are lit. The field is dark. The dead are counted.\n\n' +
      'Krishna says: "Tomorrow there will be praise again. And blame again. And another boy. And another line to hold. And another hour when nothing is decided.\n\n' +
      'Tomorrow you will lose your evenness. And tomorrow you will return to it. This is not a failure. This is the practice.\n\n' +
      'The even heart is not a heart that never tips. It is the heart that has learned the way back â€” and takes it, every time, without shame."\n\n' +
      'You look at the scale in your chest. It is even â€” for now. It will tip again. You know the way back.\n\n' +
      'You set the bow down and sit beside the fire. The field is quiet. The thread is unbroken.',
    choices: [
      { text: 'Sit by the fire. Let the day close.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 7, attachment: -8 }, tag: 'sat_by_fire', log: 'Arjuna sat by the fire and let the day close.', next: 'c4x1' }
    ],
    reflect: 'What tipped you today â€” and what brought you back? Write the way back, so you can find it again.'
  }

});
