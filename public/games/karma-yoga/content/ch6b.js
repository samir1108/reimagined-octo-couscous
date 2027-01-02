/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 6 Â· SAKSHI Â· Who Is the One Who Sees?  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c6s13: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Morning Chorus',
    text:
      'And now the field begins to sing.\n\n' +
      'Not with voices â€” with the whole of itself. The horns, the conches, the stamping of horses, the creak of chariot wheels, the far-off call of a bird that does not know a war is about to happen.\n\n' +
      'You stand in the middle of the sound. The sound passes through you. You are not the sound, and you are not separate from it.\n\n' +
      'The morning is enormous. The morning is ordinary.\n\n' +
      'You notice: you are not waiting for the war to begin. You are not waiting for it to be over. You are simply here, in the middle of the morning, with the bow in your hand and the seeing in your chest.',
    choices: [
      { text: 'Let the morning be the morning.', fx: { witness_depth: 9, sattva: 7, clarity: 6 }, tag: 'let_morning_be', log: 'Arjuna let the morning be the morning.', next: 'c6s14' },
      { text: 'Listen to the bird that does not know.', fx: { witness_depth: 9, sattva: 6, clarity: 7 }, tag: 'listened_bird', log: 'Arjuna listened to the bird that does not know about the war.', next: 'c6s14' }
    ]
  },

  c6s14: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Two Witnesses',
    text:
      '"There are two witnesses," Krishna says. "The small witness and the great witness.\n\n' +
      'The small witness is the one who watches your thoughts, your reactions, your memories. It is a wonderful thing â€” most people never meet it. It is the beginning of freedom.\n\n' +
      'The great witness is the seeing itself. It does not watch thoughts. It is the light in which thoughts appear. It does not change when the thoughts change. It does not age when the body ages.\n\n' +
      'The small witness is a window. The great witness is the sky on the other side of the window.\n\n' +
      'You have looked through the window. Now stop looking through it and notice the sky. The sky does not need a window to be the sky."',
    lesson: {
      term: 'Sakshi',
      title: 'Two witnesses',
      body: 'The small witness watches thoughts. The great witness is the light in which thoughts appear. One is a window; the other is the sky.'
    },
    choices: [
      { text: '"The sky does not need a window."', fx: { witness_depth: 10, clarity: 8, sattva: 6 }, tag: 'sky_no_window', log: 'Arjuna saw: the sky does not need a window.', next: 'c6s15' },
      { text: '"I have been watching through the window my whole life."', fx: { clarity: 7, witness_depth: 7, sattva: 5 }, tag: 'watched_through_window', log: 'Arjuna admitted watching through the window his whole life.', next: 'c6s15' }
    ]
  },

  c6s15: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Watcher of the Watcher',
    text:
      '"Now the last question," Krishna says. "The one that has no answer â€” because it is the answer.\n\n' +
      'Who is the watcher of the watcher?\n\n' +
      'If you say: I am the watcher. Then who knows that? If you say: I am the one who knows the watcher. Then who knows that? Keep going. Every answer you give, you can stand behind as a new watcher.\n\n' +
      'Where does the sequence end? It ends in that which cannot be watched â€” the seeing itself. Not a watcher. The watching.\n\n' +
      'You are not the watcher of the watcher. You are the watching."\n\n' +
      'The field is very quiet now. The armies are still waiting, but even the waiting seems to be made of the same light.',
    choices: [
      { text: '"The watching. Not the watcher."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 5 }, tag: 'the_watching', log: 'Arjuna saw: the watching, not the watcher.', next: 'c6s16' },
      { text: '"I cannot go any further."', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'cannot_go_further', log: 'Arjuna admitted he cannot go any further.', next: 'c6s16' }
    ]
  },

  c6s16: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Lamps',
    text:
      'Night falls on the last camp â€” but in the camp there are lamps.\n\n' +
      'Each lamp is lit by a different hand. A cook lights one for the kitchen. A boy lights one for the horse. An old soldier lights one for his dead friend. An officer lights one to write his report by.\n\n' +
      'Each lamp is a small flame, and each flame is the same fire.\n\n' +
      'The lamps do not compare themselves to one another. The lamps do not ask which flame is the true one. Each lamp simply shines as the fire does.\n\n' +
      'You are one of those lamps. The whole is the fire. You do not have to be the fire. You only have to shine as that which lights you.',
    choices: [
      { text: 'Be a lamp. Let the fire be the fire.', fx: { witness_depth: 9, sattva: 6, clarity: 6, surrender: 5 }, tag: 'be_a_lamp', log: 'Arjuna saw: be a lamp and let the fire be the fire.', next: 'c6s17' },
      { text: '"I have spent my life trying to be the fire."', fx: { clarity: 6, witness_depth: 6, surrender: 5 }, tag: 'tried_to_be_fire', log: 'Arjuna admitted trying to be the fire.', next: 'c6s17' }
    ]
  },

  c6s17: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Dream',
    text:
      'You sleep â€” the first deep sleep in weeks â€” and you dream.\n\n' +
      'In the dream, you are Arjuna on the field. The war is happening. The grandfather is there. The bow is in your hand. And a man is standing next to you with a bow who looks exactly like you but is not you.\n\n' +
      'The man says: "You have been dreaming you are Arjuna. I am dreaming the same dream. We are both the dream of someone who is sleeping."\n\n' +
      'You wake up.\n\n' +
      'The field is grey with pre-dawn. The war has not yet begun. And you notice: the person who was dreaming and the person who woke up are the same one. The one who watches both is the same one.',
    choices: [
      { text: 'The dreamer and the waking are the same watch.', fx: { witness_depth: 10, clarity: 7, sattva: 6 }, tag: 'dreamer_same_watch', log: 'Arjuna saw: the dreamer and the waking are watched by the same one.', next: 'c6s18' },
      { text: '"It was only a dream."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'only_a_dream', log: 'Arjuna called it only a dream.', next: 'c6s18' }
    ]
  },

  c6s18: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Dreamer',
    text:
      '"You are right to call it a dream," Krishna says. "The whole of it is a dream.\n\n' +
      'The field is a dream. The war is a dream. The body is a dream. The name is a dream. But the dreamer is not a dream â€” and the dreamer is what you are.\n\n' +
      'This is not a reason to despise the dream. A dream is not a lesser thing. It is the play of the dreamer. The dreamer is the one who enjoys the dream.\n\n' +
      'You have been taking the dream so seriously that you forgot to enjoy it. You have been taking the dream so seriously that you have been afraid of it.\n\n' +
      'But you are the dreamer. And the dreamer is not afraid of the dream, because the dreamer knows it is the dreamer."',
    choices: [
      { text: '"I am the dreamer. The dream cannot harm me."', fx: { witness_depth: 10, clarity: 8, sattva: 7, attachment: -6 }, tag: 'dreamer_unkillable', log: 'Arjuna saw: I am the dreamer, the dream cannot harm me.', next: 'c6s19' },
      { text: '"But the dream still hurts."', fx: { clarity: 6, witness_depth: 6, sattva: 4 }, tag: 'dream_hurts', log: 'Arjuna said the dream still hurts.', next: 'c6s19' }
    ]
  },

  c6s19: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Waking',
    text:
      'Dawn comes. The grey becomes pink. The pink becomes gold.\n\n' +
      'You sit up. Your body is sore. Your heart is quiet.\n\n' +
      'You feel something like a man who has woken from a long sleep â€” except the sleep was not long, and the waking is not to a different world. It is the same world, seen with different eyes.\n\n' +
      'The field is still there. The war is still coming. The grandfather is still standing in the distance like a question you have stopped asking.\n\n' +
      'And you notice: the waking is not something you achieved. You were dreaming, and then you were awake. The one who noticed the dream is the same one who is awake now.',
    choices: [
      { text: 'Stand. The day is here.', fx: { witness_depth: 9, clarity: 7, sattva: 6 }, tag: 'stood_day_here', log: 'Arjuna stood. The day is here.', next: 'c6s20' },
      { text: 'Sit a moment longer. Let the waking settle.', fx: { witness_depth: 10, clarity: 6, sattva: 6, surrender: 4 }, tag: 'sat_waking', log: 'Arjuna sat a moment longer and let the waking settle.', next: 'c6s20' }
    ]
  },

  c6s20: {
    ch: 6,
    voice: 'KRISHNA',
    title: "The Mirror's Edge",
    text:
      '"There is a last place the mind hides," Krishna says. "It hides at the edge of the mirror.\n\n' +
      'It says: I am the one who sees. I have understood. I am awakened. And it takes the seeing as a possession â€” the final possession.\n\n' +
      'This is the mirror\'s edge. The seer is just the last reflection. Even the one who knows the truth can become proud of knowing it.\n\n' +
      'What is beyond the edge? Nothing you can own. Not even an understanding. Just the seeing â€” empty, ordinary, unimpressive, and completely free.\n\n' +
      'You do not have to say: I am aware. You are aware. The saying is not needed. The seeing does not need to be announced."',
    choices: [
      { text: '"Let the seeing be unannounced."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6 }, tag: 'unannounced_seeing', log: 'Arjuna let the seeing be unannounced.', next: 'c6s21' },
      { text: '"I will try not to be proud of this."', fx: { clarity: 6, witness_depth: 6, surrender: 5 }, tag: 'try_not_proud', log: 'Arjuna vowed not to be proud of the seeing.', next: 'c6s21' }
    ]
  },

  c6s21: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Sound of the Bowstring',
    text:
      'You take the bow. You place the arrow. You draw the string.\n\n' +
      'And you listen.\n\n' +
      'The sound of the bowstring when it is drawn is a very small sound. It is the sound of tension, of intention, of something about to happen.\n\n' +
      'The whole field holds its breath.\n\n' +
      'And in that small sound, you hear everything: the boy who has been drawing bows since he was six. The soldier who stood on the field. The man who grieved. The man who let go. The seeing that watched it all.\n\n' +
      'The string hums. The arrow waits. You do not rush.\n\n' +
      'You are listening to the sound of your own life â€” and for the first time, it is not a problem to be solved.',
    choices: [
      { text: 'Hold the draw. Listen.', fx: { witness_depth: 10, clarity: 7, sattva: 7 }, tag: 'held_draw', log: 'Arjuna held the draw and listened.', next: 'c6s22' },
      { text: 'Let the sound pass through you.', fx: { witness_depth: 9, clarity: 7, sattva: 6, surrender: 5 }, tag: 'sound_passed', log: 'Arjuna let the sound pass through him.', next: 'c6s22' }
    ]
  },

  c6s22: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Sky and the Clouds',
    text:
      '"The mind is like clouds," Krishna says. "Thoughts, feelings, memories, fears â€” clouds coming and going across the sky.\n\n' +
      'You have spent your life trying to arrange the clouds. To make the good clouds stay, the bad clouds go.\n\n' +
      'But the sky does not arrange the clouds. It holds them. And the sky is not changed by them.\n\n' +
      'You are the sky. Not the clouds. The clouds are not your enemy. They are the weather of the sky.\n\n' +
      'And so: let the clouds come. Let them go. The sky does not need to do anything. The sky is already free."',
    lesson: {
      term: 'Dhyana',
      title: 'Sky and weather',
      body: 'You are not the weather. You are the sky in which it passes. Let the clouds come and go; the sky is already free.'
    },
    choices: [
      { text: '"I am the sky. The clouds come and go."', fx: { witness_depth: 10, clarity: 8, sattva: 7 }, tag: 'i_am_sky', log: 'Arjuna saw: I am the sky, the clouds come and go.', next: 'c6s23' },
      { text: '"The clouds feel very real."', fx: { clarity: 6, witness_depth: 6, sattva: 4 }, tag: 'clouds_real', log: 'Arjuna said the clouds feel very real.', next: 'c6s23' }
    ]
  },

  c6s23: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Man Who Was Afraid',
    text:
      'You remember the man who fell. Not the one who dropped the bow â€” you. The one who sat in the chariot at dawn and could not see how to live.\n\n' +
      'He was not a coward. He was a man in the dark, doing what he could.\n\n' +
      'You look at him now with something you did not expect: kindness. He was doing his best. He was afraid. He was honest. He was standing on a field that was asking him to kill his own family.\n\n' +
      'You do not have to be ashamed of him anymore.\n\n' +
      'He was not the self. He was a passing cloud.\n\n' +
      'And the sky does not judge the cloud. It just holds it. And watches it go.',
    choices: [
      { text: 'Let the man be. He was doing his best.', fx: { witness_depth: 9, sattva: 7, clarity: 6, attachment: -5 }, tag: 'let_the_man_be', log: 'Arjuna let the man who fell be.', next: 'c6s24' },
      { text: 'Thank him for holding on.', fx: { sattva: 8, witness_depth: 7, clarity: 6 }, tag: 'thanked_him', log: 'Arjuna thanked the man who held on.', next: 'c6s24' }
    ]
  },

  c6s24: {
    ch: 6,
    voice: 'ARJUNA',
    title: 'The Last Question of Arjuna',
    text:
      '"Krishna, before we begin â€” one last question.\n\n' +
      'You have told me I am the seeing. You have told me the field is a dream. You have told me the dead never die, the fruit is not mine, my nature is my path, and the even heart is free.\n\n' +
      'But I am still here. I still have a bow. I still have a grandfather across the field. And in a moment I will do something that cannot be undone.\n\n' +
      'So tell me plainly: what do I do when the teaching ends and the afternoon begins?"\n\n' +
      'You are not being clever. You are asking as a man.',
    choices: [
      { text: 'Wait. Do not fill the silence.', fx: { sattva: 6, clarity: 6, witness_depth: 5 }, tag: 'waited_last_question', log: 'Arjuna waited in the silence.', next: 'c6s25' },
      { text: '"Tell me plainly."', fx: { clarity: 7, witness_depth: 5, sattva: 4 }, tag: 'asked_plainly', log: 'Arjuna asked Krishna to answer plainly.', next: 'c6s25' }
    ]
  },

  c6s25: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Silence of Krishna',
    text:
      'Krishna does not answer at first.\n\n' +
      'He looks out at the field. His eyes move slowly over the armies, the banners, the bright dust. He looks like a man looking at a garden.\n\n' +
      'And then he says, quietly:\n\n' +
      '"Do what is in front of you. Do it as the seeing. And then do the next thing.\n\n' +
      'That is the whole of it. The afternoon is not different from the morning. The bow is not different from the bow. Only the one who acts has changed â€” and the one who acts has never been the one you thought.\n\n' +
      'You do not have to carry the teaching into the afternoon. The teaching is not a burden. Let it fall from your hands like a leaf. What remains is the seeing. It will do the afternoon for you."',
    choices: [
      { text: '"Let the teaching fall. Keep the seeing."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6 }, tag: 'teaching_fell', log: 'Arjuna let the teaching fall like a leaf.', next: 'c6s26' },
      { text: '"I am afraid to lose the teaching."', fx: { clarity: 6, witness_depth: 7, attachment: 3 }, tag: 'afraid_lose_teaching', log: 'Arjuna was afraid to lose the teaching.', next: 'c6s26' }
    ]
  },

  c6s26: {
    ch: 6,
    voice: 'KRISHNA',
    title: 'The Seeing Is the Action',
    text:
      '"Do not be afraid," Krishna says. "The teaching was never yours to lose. It is the seeing that will do the work.\n\n' +
      'The hand will draw the bow. The eye will find the mark. The arrow will fly. And all of it will be done by the whole, through the one you call Arjuna â€” who is not the doer, and never was.\n\n' +
      'This is what it means: the seeing is the action.\n\n' +
      'There is no separate one who sees and then acts. The seeing and the acting are one movement â€” the way the sun shines and the light arrives at once.\n\n' +
      'You are that light. You were always that light. The field is what the light is falling on."',
    lesson: {
      term: 'Karma Yoga',
      title: 'Seeing is action',
      body: 'There is no separate seer who then acts. Seeing and acting are one movement â€” like the sun and the light arriving at once.'
    },
    choices: [
      { text: '"Seeing is acting. I will let it be."', fx: { witness_depth: 10, clarity: 8, sattva: 7, surrender: 6 }, tag: 'seeing_is_action', log: 'Arjuna agreed: seeing is acting.', next: 'c6s27' },
      { text: '"Let it be done."', fx: { surrender: 8, witness_depth: 8, clarity: 7 }, tag: 'let_it_be_done', log: 'Arjuna said: let it be done.', next: 'c6s27' }
    ]
  },

  c6s27: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Whole Field',
    text:
      'And now you look at the field â€” not with hope, not with fear, not with philosophy, but with the whole of what you are.\n\n' +
      'You see the grandfather, old and straight-backed, the sun on his face. You see the teacher, whose hands made yours. You see the cousins, the uncles, the friends, the boys who are too young to be here. You see the horses, the banners, the dust, the small birds that live in the grass and do not care about any of this.\n\n' +
      'You see the whole field. You see it is all one field. You see that you cannot divide it.\n\n' +
      'The seeing does not say: kill this one, spare that one. The seeing simply sees. And the hand will act â€” as it has always acted â€” from the seeing it has.\n\n' +
      'You breathe. The field breathes with you.',
    choices: [
      { text: 'Let the whole field be seen.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 6 }, tag: 'whole_field_seen', log: 'Arjuna let the whole field be seen.', next: 'c6s28' }
    ],
    reflect: 'What is the whole field, as you see it now â€” your work, your people, your life? Write the one sentence that holds it all.'
  },

  c6s28: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Return of the Names',
    text:
      'And then the names return.\n\n' +
      'You are Arjuna. This is Kurukshetra. That is Krishna beside you. That is Bhishma across the field. That is your bow in your hand. That is the sun rising higher.\n\n' +
      'The names return and they are lighter now. They are not chains. They are like the clothes you wear in the world. The clothes do not make the body; the names do not make the self.\n\n' +
      'You do not have to lose the names. You only had to stop being their slave.\n\n' +
      'Arjuna. The son of Kunti. The prince of Hastinapura. The one who held the bow. All of them are weather. All of them are welcome. And none of them is the sky.',
    choices: [
      { text: 'Wear the names lightly.', fx: { witness_depth: 9, clarity: 7, sattva: 7 }, tag: 'wear_names_lightly', log: 'Arjuna wore the names lightly.', next: 'c6s29' },
      { text: 'The names are welcome. The sky is not moved.', fx: { witness_depth: 10, clarity: 7, sattva: 6 }, tag: 'names_welcome', log: 'Arjuna welcomed the names; the sky was not moved.', next: 'c6s29' }
    ]
  },

  c6s29: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Last Dawn',
    text:
      'The last dawn of the morning.\n\n' +
      'The sun is fully up. The plain is gold. The armies are a great silence waiting to break.\n\n' +
      'You stand in the chariot. Krishna\'s hands are on the reins. The bow is in your hand â€” the same bow you dropped at the beginning of all this.\n\n' +
      'But nothing is the same. You have been the man who fell. You have been the man who struck. You have been the man who was praised and the man who was blamed. You have been the man who did not believe. You have been the man who was too small. You have been the seeing.\n\n' +
      'All of these are you â€” and none of them is all of you.\n\n' +
      'The field is one. The bow is one. The one who sees is one.\n\n' +
      'And the arrow â€” the arrow is waiting.',
    choices: [
      { text: 'Take the arrow. Say the name. Release.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 8, attachment: -10 }, tag: 'take_say_release', log: 'Arjuna took the arrow, said the name, and released.', next: 'c6s30' }
    ]
  },

  c6s30: {
    ch: 6,
    voice: 'NARRATOR',
    title: 'The Field Is One',
    text:
      'The arrow flies.\n\n' +
      'It does not fly toward the grandfather. It does not fly toward the cousin. It does not fly toward victory or defeat. It flies as the seeing â€” and the seeing is not yours, and it is not mine, and it has always been here.\n\n' +
      'The armies move. The conches sound. The war begins â€” a real war, with real blood, on a real field, in a real morning.\n\n' +
      'And in the middle of it, a man with a bow is standing in a chariot, and the man is not carrying the war. The war is simply happening â€” and the seeing is watching, and the seeing is not disturbed.\n\n' +
      'This is the end of the teaching.\n\n' +
      'There was never anything to learn. There was only something to notice.\n\n' +
      'You noticed.\n\n' +
      'à¥ à¤¶à¤¾à¤¨à¥à¤¤à¤¿à¤ƒ à¤¶à¤¾à¤¨à¥à¤¤à¤¿à¤ƒ à¤¶à¤¾à¤¨à¥à¤¤à¤¿à¤ƒ',
    choices: [
      { text: 'Stand. Be still. Be the seeing.', fx: { witness_depth: 10, clarity: 8, sattva: 8, surrender: 8, attachment: -10, karma: 20 }, tag: 'the_seeing_final', log: 'Arjuna stood. Arjuna was still. Arjuna was the seeing.', next: 'c6x1' }
    ],
    reflect: 'What have you seen in these six chapters? Not what you have learned â€” what have you seen? Write it now. It is the only teaching that matters.'
  }

});
