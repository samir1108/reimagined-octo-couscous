/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 3 Â· SVABHAVA Â· Your Own Nature  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c3s13: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Mask',
    text:
      'There is a mask in the corner of the chariot. It has been there the whole time â€” you simply did not look.\n\n' +
      'It is the face of a prince. It is beautifully made. The eyes are calm. The mouth is set in the shape of someone who knows what to do.\n\n' +
      'You have worn this mask for years. You have worn it so long that the leather has taken the shape of your face.\n\n' +
      'Now you hold it in your hand and look at it.\n\n' +
      'The mask is not evil. It was useful once. Someone had to stand at the front and look as if they were not afraid.\n\n' +
      'But the mask has no breath in it. Only you can breathe.\n\n' +
      'The question is not whether to wear it. The question is: can you set it down without losing your face?',
    choices: [
      { text: 'Set the mask down. See what is under it.', fx: { clarity: 7, witness_depth: 6, sattva: 5, attachment: -4 }, tag: 'set_mask_down', log: 'Arjuna set the princeâ€™s mask down to see what was under it.', next: 'c3s14' },
      { text: 'Put it back on. It is needed for the war.', fx: { attachment: 5, rajas: 4, clarity: 3 }, tag: 'wore_mask', log: 'Arjuna put the mask back on for the war.', next: 'c3s14' },
      { text: 'Look at it a long time and do nothing.', fx: { witness_depth: 7, clarity: 5, sattva: 4 }, tag: 'looked_at_mask', log: 'Arjuna looked at the mask a long time.', next: 'c3s14' }
    ]
  },

  c3s14: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Borrowed Life',
    text:
      '"Most people," Krishna says, "live a borrowed life.\n\n' +
      'They wear a mask their father wore, or a mask a teacher praised, or a mask an enemy would fear. And underneath, there is a small quiet person who never got to speak.\n\n' +
      'That quiet person is not a ghost. It is your own nature. It has been waiting.\n\n' +
      'This is why the world is full of tired people. They are tired from carrying a life that was never theirs. And they do not know how to put it down, because they have been told it is the only way to be loved.\n\n' +
      'You are not asked to stop being Arjuna. You are asked to stop borrowing. There is a difference between your name and your self."',
    choices: [
      { text: '"I have been carrying a borrowed life."', fx: { clarity: 8, witness_depth: 6, sattva: 5, attachment: -5 }, tag: 'carried_borrowed', log: 'Arjuna saw: I have been carrying a borrowed life.', next: 'c3s15' },
      { text: '"How do I live my own?"', fx: { clarity: 7, surrender: 4, sattva: 4 }, tag: 'how_live_own', log: 'Arjuna asked how to live his own life.', next: 'c3s15' }
    ]
  },

  c3s15: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The River and the Bank',
    text:
      '"Look at how water moves," Krishna says. "A river does not choose its way. It finds the lowest place. It goes around the rock. It cuts through the soft earth because that is where the earth yields.\n\n' +
      'But notice: the river is not passive. It carries everything. It will move a mountain if you give it enough time.\n\n' +
      'Your svabhava is like the river. It is not a decision â€” it is a direction. It is not a plan â€” it is an asking of the landscape.\n\n' +
      'The bank is the river\'s shape. The bank does not command the river. It simply says: this is the way the land lies.\n\n' +
      'When you try to be someone else, you are asking the river to run along the mountain\'s spine. It will flood. It will break. It will dry up elsewhere.\n\n' +
      'When you follow your nature, you are not being lazy. You are being the river."',
    lesson: {
      term: 'Abhyasa',
      title: 'The river and the bank',
      body: 'Nature is not passivity. The river moves everything. It only asks the landscape where the way lies. Find the low place; do not climb the spine.'
    },
    choices: [
      { text: '"I want to be the river, not the mountain."', fx: { sattva: 7, clarity: 6, surrender: 5, attachment: -4 }, tag: 'want_to_be_river', log: 'Arjuna wanted to be the river.', next: 'c3s16' },
      { text: '"The mountain is what I have been fighting."', fx: { clarity: 5, rajas: 4, sattva: 3 }, tag: 'mountain_fight', log: 'Arjuna saw the mountain as what he has been fighting.', next: 'c3s16' }
    ]
  },

  c3s16: {
    ch: 3,
    voice: 'NARRATOR',
    title: "The Teacher's Question",
    text:
      'Drona once asked the class a question that has stayed with you, though you have not thought of it in years.\n\n' +
      '"What is the difference," he asked, "between a skilled archer and a great one?"\n\n' +
      'The class offered answers: the great archer is faster, steadier, stronger, calmer.\n\n' +
      'Drona shook his head. "The skilled archer hits the target. The great archer cannot miss â€” because he is not aiming at the target. He is the bow, the string, the arrow, and the target. There is no distance to miss across."\n\n' +
      'The class did not understand. You did not understand.\n\n' +
      'Now, on this field, you are beginning to.',
    choices: [
      { text: '"The great archer has no distance."', fx: { witness_depth: 7, clarity: 6, sattva: 5 }, tag: 'no_distance', log: 'Arjuna saw: the great archer has no distance.', next: 'c3s17' },
      { text: '"I have been trying to be a skilled archer."', fx: { clarity: 6, attachment: -4, sattva: 4 }, tag: 'tried_skilled_archer', log: 'Arjuna saw he has been trying to be skilled, not great.', next: 'c3s17' }
    ]
  },

  c3s17: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Story of the Elephant',
    text:
      '"There is a story," Krishna says, "of an elephant calf tied to a stake.\n\n' +
      'For a few days the calf pulls against the rope. It cannot break free. Soon, it stops pulling. It learns: the rope is stronger than me.\n\n' +
      'Years pass. The calf is an elephant now â€” enormous, powerful, able to uproot trees. And when someone ties it to the same stake, it stands still. The rope is the same rope. The stake is the same stake. The elephant\'s strength is not the same.\n\n' +
      'But the elephant does not pull. It has remembered the calf\'s answer.\n\n' +
      'How many of your "I cannots" are the rope from years ago? How many are the memory of a stake you could now uproot with one step?"',
    choices: [
      { text: '"Many of my cannots are old ropes."', fx: { clarity: 8, witness_depth: 6, sattva: 5, attachment: -5 }, tag: 'old_ropes', log: 'Arjuna saw many of his cannots are old ropes.', next: 'c3s18' },
      { text: '"The rope is still real."', fx: { tamas: 4, clarity: 4, attachment: 3 }, tag: 'rope_real', log: 'Arjuna said the rope is still real.', next: 'c3s18' },
      { text: 'Test the rope. Pull a little.', fx: { clarity: 7, rajas: 5, sattva: 4 }, tag: 'tested_rope', log: 'Arjuna tested the rope and pulled a little.', next: 'c3s18' }
    ]
  },

  c3s18: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Fear of the Small Thing',
    text:
      'You notice that the biggest fear is not the war.\n\n' +
      'The war is enormous, and therefore appropriate. A man can be afraid of a war and still function. The fear is large, so the mind has a place to put it.\n\n' +
      'The little fear is smaller and worse: the fear of doing the small thing your nature has always asked you to do â€” the letter you never wrote, the thing you made in secret, the apology you owe, the life you would live if no one was watching.\n\n' +
      'That fear has no name and no news reports. It sits at the bottom of the mind like a stone.\n\n' +
      'No one will ever know if you pick it up.\n\n' +
      'That is exactly why it is the next thing.',
    choices: [
      { text: 'Name the small thing. I know what it is.', fx: { clarity: 8, witness_depth: 7, surrender: 5 }, tag: 'named_small_thing', log: 'Arjuna named the small thing his nature asks.', next: 'c3s19' },
      { text: 'I do not want to look at it.', fx: { tamas: 5, attachment: 4, clarity: 3 }, tag: 'avoided_small_thing', log: 'Arjuna did not want to look at the small thing.', next: 'c3s19' },
      { text: 'Why has it frightened me for so long?', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'asked_why_frightened', log: 'Arjuna asked why the small thing frightens him.', next: 'c3s19' }
    ],
    reflect: 'What is the small thing your nature has been asking for? Write it plainly. Not a plan â€” a name.'
  },

  c3s19: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Lion Cub',
    text:
      '"There is another story," Krishna says. "A shepherd found a lion cub alone in the hills. He brought it up among his sheep.\n\n' +
      'The cub ate grass. It bleated. It was a very good sheep.\n\n' +
      'One day a lion came down to the valley. The shepherd\'s sheep scattered. The cub ran too â€” until the lion caught him by the neck and took him to a pond.\n\n' +
      '"Look at your face," the lion said. "Look at mine." Then it roared â€” and the cub heard, for the first time, that it had a roar in its chest.\n\n' +
      'You are the cub. The war is the pond. But you have been a very good sheep for a long time."',
    choices: [
      { text: 'Look at the pond. Look at my face.', fx: { witness_depth: 8, clarity: 7, sattva: 5 }, tag: 'looked_at_face', log: 'Arjuna looked at his own face in the pond.', next: 'c3s20' },
      { text: '"I do not know how to roar."', fx: { tamas: 4, clarity: 4, sattva: 3 }, tag: 'doesnt_know_roar', log: 'Arjuna said he does not know how to roar.', next: 'c3s20' }
    ]
  },

  c3s20: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Comparisons',
    text:
      'You think of all the people you have compared yourself to.\n\n' +
      'The cousin who was braver. The brother who was more beloved. The teacher who seemed to have no fear. The one who died and was mourned. The one who lived and was praised.\n\n' +
      'Each comparison was a small knife. Each one told you: you are not yourself yet.\n\n' +
      'But you notice something: you have never compared yourself to a tree. A tree does not compare its branches to another tree\'s branches. It grows toward the light available to it. It does not become a better tree. It becomes a more tree-shaped tree.\n\n' +
      'You are the only kind of being that can fail at being itself.\n\n' +
      'And you are also the only kind of being that can notice it is doing so.',
    choices: [
      { text: 'Put the comparisons down.', fx: { sattva: 7, attachment: -6, clarity: 6 }, tag: 'put_comparisons_down', log: 'Arjuna put the comparisons down.', next: 'c3s21' },
      { text: 'Ask: who would I be without the yardstick?', fx: { clarity: 7, witness_depth: 6, sattva: 4 }, tag: 'without_yardstick', log: 'Arjuna asked who he would be without the yardstick.', next: 'c3s21' }
    ]
  },

  c3s21: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Dancer',
    text:
      'A dancer is learning a dance that has been danced for a thousand years.\n\n' +
      'She can copy her teacher exactly. Every gesture is correct. Every position is exact. It is beautiful â€” and it is dead. It is a drawing of a dance, not a dance.\n\n' +
      'One day the teacher says: "Stop copying. Now dance â€” what you are."\n\n' +
      'For a moment she is lost. Then something happens. Her own body remembers something her teacher cannot teach â€” a certain weight, a certain breath, a way of leaning into a turn that is hers.\n\n' +
      'The dance changes. It is less correct. It is more alive.\n\n' +
      'The teacher watches and says: "Now I can see the dance. Before, I could only see my own."',
    choices: [
      { text: 'Be less correct. Be more alive.', fx: { sattva: 7, clarity: 6, surrender: 5, attachment: -4 }, tag: 'less_correct_more_alive', log: 'Arjuna chose less correct and more alive.', next: 'c3s22' },
      { text: '"If I lose the correct form, I will lose the dance."', fx: { attachment: 5, clarity: 4, tamas: 3 }, tag: 'afraid_lose_form', log: 'Arjuna feared losing the form.', next: 'c3s22' }
    ]
  },

  c3s22: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Gift',
    text:
      '"Your nature is not only what you do well," Krishna says. "It is also what you give.\n\n' +
      'There is a gift in you that the world needs, and it does not look like a gift. It might look like honesty. It might look like patience. It might look like the ability to see a person who is being ignored.\n\n' +
      'The gift is not for you to keep. It is for you to spend. And you cannot spend it by imitating someone else\'s gift.\n\n' +
      'When you give your gift, you do not lose it. It grows. The more you give it, the more it becomes yours â€” the way the river grows by giving itself to the sea.\n\n' +
      'The world has enough copies. It is waiting for the one thing only you can give."',
    lesson: {
      term: 'Yajna',
      title: 'The gift that grows',
      body: 'Your nature includes what you give. Give it and it grows. Imitate anotherâ€™s gift and the world gets another copy of something it already has.'
    },
    choices: [
      { text: '"I do not know what my gift is."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'dont_know_gift', log: 'Arjuna said he does not know what his gift is.', next: 'c3s23' },
      { text: '"I have been hiding my gift."', fx: { clarity: 7, attachment: -5, sattva: 5 }, tag: 'hid_gift', log: 'Arjuna admitted hiding his gift.', next: 'c3s23' },
      { text: '"Maybe my gift is the bow."', fx: { clarity: 6, sattva: 5, witness_depth: 4 }, tag: 'gift_is_bow', log: 'Arjuna wondered if his gift is the bow.', next: 'c3s23' }
    ]
  },

  c3s23: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Envy Door',
    text:
      'There is a door in you that envy opens.\n\n' +
      'When you see someone living the life you wanted, envy opens the door and shows you what you believe you cannot have.\n\n' +
      'The door is not evil. It is a signpost. It points to something you desire â€” or something you have not allowed yourself to want.\n\n' +
      'The problem is not the door. The problem is what you do in the dark behind it: you compare, you shrink, you become a smaller version of yourself.\n\n' +
      'But the signpost can be read differently: What does this person have that I want? Not their face, their name, their house â€” the thing underneath. Can I want that thing for myself?\n\n' +
      'If yes, the door is not a door. It is a map.',
    choices: [
      { text: 'Read the signpost. What do I want underneath?', fx: { clarity: 8, witness_depth: 6, sattva: 5 }, tag: 'read_signpost', log: 'Arjuna read the signpost under his envy.', next: 'c3s24' },
      { text: 'Shut the door fast.', fx: { attachment: 4, tamas: 4, clarity: 3 }, tag: 'shut_door', log: 'Arjuna shut the door on the envy.', next: 'c3s24' }
    ]
  },

  c3s24: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'The Three Temperaments',
    text:
      '"There are three ways a person acts in the world," Krishna says. "Three textures of work.\n\n' +
      'One works because the work is clear and needs doing. The work is its own reward. The mind is steady. This is sattvic work.\n\n' +
      'One works because the work will bring them something â€” praise, profit, position. The mind is hungry. It races. This is rajasic work.\n\n' +
      'One works because they have to. The work is dull, heavy, half-done. The mind has gone dark and grumbling. This is tamasic work.\n\n' +
      'These are not three kinds of people. They are three weathers of the same person.\n\n' +
      'Most of us move between all three in a single day. The question is not which one you are. The question is: can you notice the weather changing?"',
    lesson: {
      term: 'Guna',
      title: 'Weather of the work',
      body: 'Sattva, rajas, tamas are not castes of person. They are weathers of mind. The task goes on; the texture changes. Noticing is the practice.'
    },
    choices: [
      { text: '"I notice the weather changing."', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'noticed_weather', log: 'Arjuna noticed the weather changing.', next: 'c3s25' },
      { text: '"Mostly I work in rajas. I am always hungry."', fx: { rajas: 5, clarity: 5, sattva: 3 }, tag: 'mostly_rajas', log: 'Arjuna admitted he mostly works in rajas.', next: 'c3s25' },
      { text: '"Sometimes I am tamasic and call it rest."', fx: { tamas: 4, clarity: 6, witness_depth: 4 }, tag: 'tamas_as_rest', log: 'Arjuna admitted confusing tamas with rest.', next: 'c3s25' }
    ]
  },

  c3s25: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Sattvic Worker',
    text:
      'A sattvic worker sits at a desk at midday.\n\n' +
      'The work is the same work. The difficulty is the same difficulty. But the mind is clear and steady. The work goes out from the hand like water from a spring.\n\n' +
      'She does not need to be watched. She does not need to be praised. She is not working for the ending of the day; she is working through the day.\n\n' +
      'When the work is finished, she does not replay it. When it is criticized, she listens and takes what is true.\n\n' +
      'When she notices she has drifted into greed for the result, she returns. That is the whole of the sattvic method: return, return, return.\n\n' +
      'Sattva is not a mood that never breaks. It is a spring that keeps coming back.',
    choices: [
      { text: 'This is the texture I want.', fx: { sattva: 8, clarity: 7, attachment: -5 }, tag: 'want_sattvic', log: 'Arjuna wanted the sattvic texture of work.', next: 'c3s26' },
      { text: '"My mind has never been that still."', fx: { tamas: 4, clarity: 4, sattva: 3 }, tag: 'never_still', log: 'Arjuna said his mind has never been that still.', next: 'c3s26' }
    ]
  },

  c3s26: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Rajasic Worker',
    text:
      'A rajasic worker is on the third call of the morning.\n\n' +
      'The work is good. He is clever, quick, ambitious. He sees the result he wants and runs toward it. The running is beautiful â€” and exhausting.\n\n' +
      'If there is praise, he grows. If there is criticism, he is wounded for the whole day. If someone else succeeds, he is secretly ill.\n\n' +
      'He cannot stop. He does not know how. And yet â€” the world moves faster because of him.\n\n' +
      'Rajas is not the enemy. The raw material of the field is rajas â€” the motion, the fire, the wanting to do. The problem is not the fire. The problem is the fire burning without a hearth.\n\n' +
      'When rajas is given a hearth â€” a purpose wider than the small self â€” it becomes warmth, and light, and the strength to act.',
    choices: [
      { text: 'The hearth is what I lack.', fx: { clarity: 7, sattva: 6, attachment: -4 }, tag: 'lack_hearth', log: 'Arjuna saw the fire needed a hearth.', next: 'c3s27' },
      { text: '"I need the fire. I do not want it out."', fx: { rajas: 6, clarity: 5, sattva: 3 }, tag: 'need_fire', log: 'Arjuna said he needs the fire, not its extinction.', next: 'c3s27' }
    ]
  },

  c3s27: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Tamasic Worker',
    text:
      'A tamasic worker sits by the window with the work open on the desk.\n\n' +
      'The work is there. The morning is there. He does not move.\n\n' +
      'It is not laziness, exactly. It is a kind of fog. The mind says: later. The mind says: what is the point. The mind says: I am tired before I begin.\n\n' +
      'Tamas is the mind\'s own gravity. It is not a moral failure. It is a weather that settles.\n\n' +
      'And what lifts it? Not a whip. Not shame. Small light and small motion: the next tiny thing, the curtain opened, the first sentence typed badly.\n\n' +
      'Tamas is not overcome by force. It is overcome by the first small motion after which the field is willing to move.',
    choices: [
      { text: 'Open the curtain.', fx: { sattva: 6, clarity: 6, tamas: -5, rajas: 4 }, tag: 'opened_curtain', log: 'Arjuna opened the curtain on the tamasic fog.', next: 'c3s28' },
      { text: '"I have hated the fog. That has not helped."', fx: { clarity: 6, witness_depth: 5, tamas: -3, sattva: 4 }, tag: 'hated_fog', log: 'Arjuna admitted hating the fog has not helped.', next: 'c3s28' }
    ]
  },

  c3s28: {
    ch: 3,
    voice: 'KRISHNA',
    title: 'Your Own Ground',
    text:
      '"So," Krishna says. "You have your nature. You have your weathers. You have your next thing.\n\n' +
      'But the deep teaching is simpler than all of this: act from where you are.\n\n' +
      'Not from where you think you should be. Not from where your father was. Not from where your enemy thinks you are. From where you are â€” right now â€” with what you have â€” right now.\n\n' +
      'The field does not need the Arjuna of your imagination. It needs the one standing here.\n\n' +
      'This is svabhava: standing on your own ground, even when it is small, even when it is muddy, even when it is the ground of a man who is shaking. That ground is the only ground from which action is clean."',
    lesson: {
      term: 'Svabhava',
      title: 'Your own ground',
      body: 'Act from where you are â€” not from your imagination of who you should be. The field needs the one standing here, with what is actually in their hands.'
    },
    choices: [
      { text: '"Then this is my ground."', fx: { sattva: 8, clarity: 7, witness_depth: 6, surrender: 4 }, tag: 'this_is_my_ground', log: 'Arjuna accepted his own ground.', next: 'c3s29' },
      { text: '"My ground is very small."', fx: { clarity: 6, witness_depth: 5, sattva: 4 }, tag: 'ground_is_small', log: 'Arjuna said his ground is very small.', next: 'c3s29' }
    ]
  },

  c3s29: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Empty Suit',
    text:
      'You remember the first time you saw your father\'s armour on a stand.\n\n' +
      'It was empty. It had no shoulders in it. It had no heart beating behind the gold. And yet, as a boy, you looked at it for a long time. It seemed to be the truest thing in the room.\n\n' +
      'Now you have filled it. You have worn it. You have been the man in the armour. And you have discovered, as every man does, that the armour is just as empty when you are inside it â€” the emptiness has simply learned to move.\n\n' +
      'This is not a sadness. It is a relief. There is no one inside the armour that you have to be. There is only the one who is standing here, breathing, with a bow in his hand.\n\n' +
      'That one does not need the armour to be real.',
    choices: [
      { text: 'Let the armour be empty.', fx: { witness_depth: 8, clarity: 7, sattva: 6, attachment: -6 }, tag: 'armour_empty', log: 'Arjuna let the armour be empty.', next: 'c3s30' },
      { text: '"I still need the armour."', fx: { attachment: 5, rajas: 4, clarity: 3 }, tag: 'still_need_armour', log: 'Arjuna felt he still needs the armour.', next: 'c3s30' }
    ]
  },

  c3s30: {
    ch: 3,
    voice: 'NARRATOR',
    title: 'The Bow Lift',
    text:
      'You stand with the bow in your hand.\n\n' +
      'Behind you, the army waits. Before you, the field waits. Beside you, Krishna waits â€” with those clear eyes that see without judging.\n\n' +
      'You have stopped trying to be someone. You have stopped apologising for being no one. You have simply become the one who is here: the nature, the weather, the next thing.\n\n' +
      'The bow is heavy in your hand and light as a feather, and both are true.\n\n' +
      'Krishna says quietly: "Now you are ready to learn the hardest art."\n\n' +
      '"What is that?" you ask.\n\n' +
      '"The art of the even heart."\n\n' +
      'The horns sound. The war has truly begun.',
    choices: [
      { text: 'Lift the bow and walk into the field.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 7, attachment: -10 }, tag: 'walked_into_field', log: 'Arjuna lifted the bow and walked into the field.', next: 'c3x1' }
    ],
    reflect: 'What is your own ground? Not the ground you want to stand on â€” the ground you are standing on. Write it plainly.'
  }

});
