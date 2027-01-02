/* â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•
   CHAPTER 2 Â· KARMA Â· Action Without Grasping  (scenes 13â€“30)
   â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â•â• */
KY.addScenes({

  c2s13: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The First Arrow',
    text:
      'The arrow leaves the string.\n\n' +
      'It does not fly toward the grandfather. It does not fly toward the cousins. It does not fly toward victory or defeat. It simply flies â€” the way a bird flies, because it has nowhere else to be.\n\n' +
      'You watch it go. Your hand is still raised. Your breath has stopped somewhere between the release and the sound.\n\n' +
      'And then you notice something: you are not waiting to see where it lands.\n\n' +
      'The waiting is gone. There is only the watching.\n\n' +
      'Far off, a banner shivers. The armies draw their breath. The war has begun â€” but the man who began it is not the man they think he is.',
    choices: [
      { text: 'Lower the bow. Feel the hand.', fx: { sattva: 6, clarity: 5, witness_depth: 6 }, tag: 'lowered_bow', log: 'Arjuna lowered the bow and felt his hand.', next: 'c2s14' },
      { text: 'Keep watching the arrow.', fx: { witness_depth: 8, clarity: 4, attachment: 2 }, tag: 'watched_arrow', log: 'Arjuna kept watching the arrow.', next: 'c2s14' },
      { text: '"What have I done?"', fx: { attachment: 5, rajas: 4, clarity: 3 }, tag: 'what_have_i_done', log: 'Arjuna asked: what have I done?', next: 'c2s14' }
    ]
  },

  c2s14: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Grip',
    text:
      '"Look at your hand," Krishna says.\n\n' +
      'You look. The fingers are still curled around the spot where the string was. The grip is perfect â€” the grip you learned as a boy â€” and completely empty.\n\n' +
      '"That is the whole of it," Krishna says. "The grip stays. The holding goes.\n\n' +
      'Karma Yoga is not the destruction of skill. It is not the end of care. It is the end of the extra weight that the hand puts on the action â€” the weight of needing, of demanding, of leaning forward into a result that has not happened.\n\n' +
      'The hand stays ready. The hand stops clutching."',
    lesson: {
      term: 'Anasakti',
      title: 'The empty grip',
      body: 'Detachment is not the loss of the grip â€” it is the loss of the clutching. The skilled hand stays skilled. Only the fear is gone from it.'
    },
    choices: [
      { text: '"My hand has always clutched. It does not know anything else."', fx: { attachment: 5, clarity: 5, sattva: 3 }, tag: 'hand_clutches', log: 'Arjuna said his hand has always clutched.', next: 'c2s15' },
      { text: '"Can the hand listen, instead of clutching?"', fx: { clarity: 7, surrender: 5, sattva: 5 }, tag: 'hand_listens', log: 'Arjuna asked if the hand can listen instead of clutch.', next: 'c2s15' }
    ]
  },

  c2s15: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Offering',
    text:
      '"There is a word," Krishna says. "Yajna. Offering.\n\n' +
      'Every action you do can be done as an offering â€” or as a theft. The action is the same. The direction is not.\n\n' +
      'When you act as an offering, the action is given to the whole. It does not come back to you as a debt. You will not meet it again.\n\n' +
      'When you act as a theft, the action is taken for the small self. It comes back â€” and it comes back with interest.\n\n' +
      'This is not a moral rule. It is the mechanics of a field. What is held is a weight. What is offered is light.\n\n' +
      'The same arrow. Offered, it is a sacrifice. Grasped, it is a wound that you will carry."',
    lesson: {
      term: 'Yajna',
      title: 'Offering',
      body: 'The same act can be offering or theft. What is offered does not return as a debt. What is grasped returns with interest.'
    },
    choices: [
      { text: '"Offer what? I do not even know what I am doing."', fx: { clarity: 6, surrender: 4, sattva: 4 }, tag: 'offer_what', log: 'Arjuna asked what there is to offer.', next: 'c2s16' },
      { text: '"Let this arrow be an offering."', fx: { surrender: 8, sattva: 6, clarity: 5, attachment: -6 }, tag: 'offered_arrow', log: 'Arjuna offered the arrow.', next: 'c2s16' },
      { text: '"I feel like a thief taking someone\'s life."', fx: { attachment: 6, clarity: 4, tamas: 3 }, tag: 'felt_like_thief', log: 'Arjuna felt like a thief taking life.', next: 'c2s16' }
    ]
  },

  c2s16: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Marketplace',
    text:
      'Every morning, a marketplace fills with people who are doing their work.\n\n' +
      'The baker gets up before the sun. The tailor bends over the cloth. The ferryman takes the same crossing a hundred times a day. The teacher says the same thing to the same class and hopes, every year, that it lands somewhere new.\n\n' +
      'None of them know if it will matter. The baker\'s bread will be eaten and forgotten. The tailor\'s work will outlast the tailor but not the fashion. The ferryman\'s passengers will not remember his name.\n\n' +
      'And still: the bread is warm. The coat fits. The river is crossed.\n\n' +
      'This is Karma Yoga in the middle of the world. Not the great renunciation. The small, daily offering of work offered without asking to be remembered.',
    choices: [
      { text: 'See the baker. See the tailor. They are already practicing.', fx: { sattva: 6, clarity: 6, witness_depth: 4 }, tag: 'saw_market', log: 'Arjuna saw the marketplace as a field of practice.', next: 'c2s17' },
      { text: '"They have no choice. I have a choice."', fx: { rajas: 5, attachment: 4, clarity: 3 }, tag: 'market_no_choice', log: 'Arjuna thought they had no choice.', next: 'c2s17' },
      { text: 'Ask: is my duty also just the next loaf of bread?', fx: { clarity: 7, sattva: 5, witness_depth: 4 }, tag: 'next_loaf', log: 'Arjuna asked if his duty is the next loaf of bread.', next: 'c2s17' }
    ],
    reflect: 'What is your "next loaf of bread" â€” the small work that is in front of you that you could offer rather than grasp? Do not plan it. Name it.'
  },

  c2s17: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Three Debts',
    text:
      '"A person is born in debt," Krishna says. "To the teachers who carried them before they could walk. To the world that made their body out of air, water, food and other people\'s work. To the ancestors whose wounds and whose gifts live in their hands.\n\n' +
      'You do not have to repay these debts. You cannot. But you can live as if you were repaying them â€” and that is enough.\n\n' +
      'This is why the work of a householder is a yajna. Cooking, cleaning, going to work, raising children â€” done without grasping, this is a debt being paid.\n\n' +
      'Do not ask what the whole owes you. Ask what the whole needs from you today. That question, honestly asked, is the beginning of Karma Yoga in ordinary family life."',
    choices: [
      { text: '"I have been asking what the world owes me."', fx: { clarity: 7, attachment: -5, sattva: 4 }, tag: 'asked_world_owes', log: 'Arjuna admitted asking what the world owes him.', next: 'c2s18' },
      { text: '"What does the whole need from me today?"', fx: { surrender: 7, clarity: 6, sattva: 5 }, tag: 'asked_whole_needs', log: 'Arjuna asked what the whole needs from him today.', next: 'c2s18' }
    ]
  },

  c2s18: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Weigher',
    text:
      'A merchant keeps a scale in his shop. He weighs grain, spices, cloth. He has done it so long that his hand knows the weight before the scale does.\n\n' +
      'One day a stranger asks: "How much is enough?"\n\n' +
      'The merchant laughs. "I have never known. I weigh, and it is never enough."\n\n' +
      'The stranger says: "Then you have been weighing the wrong thing. The scale is not for knowing when you are rich. It is for knowing when you are honest."\n\n' +
      'The merchant puts down the grain and sits with the question.\n\n' +
      'What does he weigh in his heart? The profit, or the honesty?',
    choices: [
      { text: 'He weighs the profit. It is what keeps the shop open.', fx: { rajas: 4, attachment: 5, clarity: 3 }, tag: 'weighed_profit', log: 'Arjuna saw the merchant weighing profit.', next: 'c2s19' },
      { text: 'He weighs the honesty. It is what keeps the merchant.', fx: { sattva: 7, clarity: 6, attachment: -5 }, tag: 'weighed_honesty', log: 'Arjuna saw the merchant weighing honesty.', next: 'c2s19' },
      { text: 'He weighs both. He is trying to learn how.', fx: { witness_depth: 6, clarity: 6, sattva: 4 }, tag: 'weighed_both', log: 'Arjuna saw the merchant weighing both.', next: 'c2s19' }
    ]
  },

  c2s19: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Wheel',
    text:
      '"The world is a wheel," Krishna says. "It turns because it is fed. The rain feeds the field, the field feeds the people, the people give back to the world.\n\n' +
      'When you act, you are turning the wheel. When you act without grasping, you are feeding the wheel without demanding a personal return. The wheel keeps turning â€” and you are part of its turning.\n\n' +
      'This is not a sacrifice for something. It is a participation in something.\n\n' +
      'The one who steps off the wheel to find peace alone will find their peace, for a while. The one who stays on the wheel and turns it without grasping will find peace that does not depend on being alone."',
    verse: {
      devanagari: 'à¤¤à¤¸à¥à¤®à¤¾à¤¦à¤¸à¤•à¥à¤¤à¤ƒ à¤¸à¤¤à¤¤à¤‚ à¤•à¤¾à¤°à¥à¤¯à¤‚ à¤•à¤°à¥à¤® à¤¸à¤®à¤¾à¤šà¤°à¥¤\nà¤…à¤¸à¤•à¥à¤¤à¥‹ à¤¹à¥à¤¯à¤¾à¤šà¤°à¤¨à¥à¤•à¤°à¥à¤® à¤ªà¤°à¤®à¤¾à¤ªà¥à¤¨à¥‹à¤¤à¤¿ à¤ªà¥‚à¤°à¥à¤·à¤ƒà¥¥',
      iast: 'tasmÄd asaktaá¸¥ satataá¹ kÄryaá¹ karma samÄcara\nasakto hy Äcaran karma param Äpnoti pÅ«ruá¹£aá¸¥',
      translation: 'Therefore always perform the work that must be done without attachment. Acting without attachment, a person reaches the highest.',
      source: 'Bhagavad Gita 3.19'
    },
    choices: [
      { text: '"I have wanted to step off the wheel."', fx: { clarity: 5, tamas: 3, surrender: 4 }, tag: 'step_off_wheel', log: 'Arjuna admitted wanting to step off the wheel.', next: 'c2s20' },
      { text: '"Then let me stay on the wheel and turn it cleanly."', fx: { sattva: 8, clarity: 7, surrender: 5, attachment: -5 }, tag: 'turn_wheel', log: 'Arjuna chose to stay on the wheel and turn it cleanly.', next: 'c2s20' }
    ]
  },

  c2s20: {
    ch: 2,
    voice: 'ARJUNA',
    title: 'The Unwilling Saint',
    text:
      '"Krishna, I have to be honest about something.\n\n' +
      'When I let go of the fruit, some part of me feels like a saint. And I like the feeling of being a saint.\n\n' +
      'So the letting go has become a new kind of grasping â€” I am grasping at being the one who does not grasp.\n\n' +
      'Is there a way out of this? Every move I make seems to feed the same animal."\n\n' +
      'The confession is fresh and embarrassing. You can hear how it sounds. You are almost laughing at yourself.',
    choices: [
      { text: '"I want to be free. But I also want to want it."', fx: { clarity: 7, witness_depth: 6, attachment: 3 }, tag: 'wanted_to_want', log: 'Arjuna admitted wanting to want it.', next: 'c2s21' },
      { text: '"How do I stop grasping at not grasping?"', fx: { clarity: 8, witness_depth: 6, sattva: 4 }, tag: 'asked_stop_spiritual_grasping', log: 'Arjuna asked how to stop grasping at not grasping.', next: 'c2s21' }
    ]
  },

  c2s21: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Actionless Action',
    text:
      '"You cannot defeat the grasping mind by grasping the opposite," Krishna says. "That is a war you would lose forever, because the mind would only have to change uniforms.\n\n' +
      'But there is a way out. It is not another move of the mind. It is a watching.\n\n' +
      'When you want to be a saint, notice the wanting. Do not fight it. Do not obey it. Just see it rise, like a wave.\n\n' +
      'The wave was not you. The wave was a wave.\n\n' +
      'The mind will keep producing reasons to feel special. Let them come. You do not have to answer them. You can simply watch them until they go. And they will go, because everything the mind produces is coming and going."',
    choices: [
      { text: '"So I just watch the wanting?"', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'just_watch', log: 'Arjuna asked: so I just watch the wanting?', next: 'c2s22' },
      { text: '"That feels too passive. I want to change."', fx: { rajas: 6, clarity: 4, witness_depth: 4 }, tag: 'wanted_change', log: 'Arjuna wanted to change, not simply watch.', next: 'c2s22' }
    ]
  },

  c2s22: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'Skill in Action',
    text:
      '"Yoga is skill in action," Krishna says. "Not inaction. Not pure thought. Skill.\n\n' +
      'The archer\'s skill is not in the bow. It is in the hand that does not tremble when the wind changes.\n\n' +
      'The same is true of life. The skilled one does not refuse to move because the field is uncertain. The skilled one has learned how to move in the uncertainty.\n\n' +
      'How? By watching. By seeing where the wind is. By acting from where they actually are, not where they wish they were.\n\n' +
      'Skill in action is the fruit of attention. You have been paying attention to the wrong field â€” the field of what might happen. Pay attention to the field that is here."',
    verse: {
      devanagari: 'à¤¬à¥à¤¦à¥à¤§à¤¿à¤¯à¥à¤•à¥à¤¤à¥‹ à¤œà¤¹à¤¾à¤¤à¥€à¤¹ à¤‰à¤­à¥‡ à¤¸à¥à¤•à¥ƒà¤¤à¤¦à¥à¤·à¥à¤•à¥ƒà¤¤à¥‡à¥¤\nà¤¤à¤¸à¥à¤®à¤¾à¤¦à¥à¤¯à¥‹à¤—à¤¾à¤¯ à¤¯à¥à¤œà¥à¤¯à¤¸à¥à¤µ à¤¯à¥‹à¤—à¤ƒ à¤•à¤°à¥à¤®à¤¸à¥ à¤•à¥Œà¤¶à¤²à¤®à¥à¥¥',
      iast: 'buddhiyukto jahÄtÄ«ha ubhe suká¹›taduá¹£ká¹›te\ntasmÄd yogÄya yujyasva yogaá¸¥ karmasu kauÅ›alam',
      translation: 'One established in awareness abandons both good and evil deeds here. Therefore devote yourself to yoga â€” yoga is skill in action.',
      source: 'Bhagavad Gita 2.50'
    },
    lesson: {
      term: 'Buddhi',
      title: 'Skill in action',
      body: 'Yoga is not withdrawal from action. It is skill in it â€” the steady hand that has stopped trembling because it stopped demanding.'
    },
    choices: [
      { text: '"Attention. I can learn attention."', fx: { clarity: 8, sattva: 6, witness_depth: 5 }, tag: 'learn_attention', log: 'Arjuna said: attention, I can learn attention.', next: 'c2s23' },
      { text: '"I have never been skilled at anything except fear."', fx: { tamas: 4, clarity: 4, sattva: 3 }, tag: 'skilled_at_fear', log: 'Arjuna said he is skilled at fear.', next: 'c2s23' }
    ]
  },

  c2s23: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Small Business',
    text:
      'A woman runs a small business from a room in her house.\n\n' +
      'Every morning she opens the shutters and makes the first call. Some months are good. Some months she cannot pay the rent. She has a competitor who is louder, cheaper, faster.\n\n' +
      'She has noticed something on the days she is most afraid: she works badly. She works to please, to prove, to win. And the work suffers.\n\n' +
      'On the days she is not afraid â€” when she simply does the work because it is hers to do â€” the work is good. Sometimes the work is very good.\n\n' +
      'She is not a yogi. She has never read a scripture. She has simply noticed where the quality of her work comes from.',
    choices: [
      { text: 'Her work is better when she is not grasping. She already knows.', fx: { sattva: 7, clarity: 7, attachment: -5 }, tag: 'her_work_knows', log: 'Arjuna saw: the womanâ€™s work is better when she is not grasping.', next: 'c2s24' },
      { text: 'She should protect herself first. The rent is real.', fx: { attachment: 5, rajas: 4, clarity: 3 }, tag: 'rent_is_real', log: 'Arjuna said she must protect herself first.', next: 'c2s24' },
      { text: 'She is doing Karma Yoga without knowing its name.', fx: { sattva: 6, witness_depth: 5, clarity: 6 }, tag: 'karma_yoga_unnamed', log: 'Arjuna saw: she is doing Karma Yoga without its name.', next: 'c2s24' }
    ],
    reflect: 'Think of a moment when your work went well because you were not afraid. What were you doing differently? Write the difference, not the memory.'
  },

  c2s24: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Second Arrow',
    text:
      'There is an old saying: the first arrow wounds. The second arrow is the one we shoot at ourselves.\n\n' +
      'The first arrow is the event. The blow. The pain that comes from outside â€” the loss, the betrayal, the failure, the death.\n\n' +
      'The second arrow is our reaction: "Why me? I am worthless. This always happens to me. I should have known. I will never recover."\n\n' +
      'The second arrow is optional. It is the one we make ourselves.\n\n' +
      'On this field, the arrows are real. The war is real. Suffering is not optional â€” not all of it. But the second arrow is where all the unnecessary pain lives.\n\n' +
      'Notice it the next time it flies.',
    choices: [
      { text: 'Feel the first arrow. Do not shoot the second.', fx: { witness_depth: 8, clarity: 6, sattva: 5 }, tag: 'first_arrow_only', log: 'Arjuna resolved to feel the first arrow only.', next: 'c2s25' },
      { text: 'I have been shooting the second arrow my whole life.', fx: { clarity: 7, witness_depth: 6, attachment: -4 }, tag: 'second_arrow_life', log: 'Arjuna saw he has been shooting the second arrow his whole life.', next: 'c2s25' }
    ]
  },

  c2s25: {
    ch: 2,
    voice: 'ARJUNA',
    title: 'The Question of Motive',
    text:
      '"Krishna, I have one more question about the action without grasping.\n\n' +
      'If I act without grasping â€” without wanting the fruit â€” what is my motive? The soldier still wants to protect his people. The mother still wants her child to live. The merchant still wants to earn.\n\n' +
      'Do I pretend I want nothing? That seems like a lie. Or is my wanting itself the problem?"\n\n' +
      'You look at him. The question sounds simpler than it is.',
    choices: [
      { text: 'Wait for the answer without gripping it.', fx: { sattva: 5, clarity: 6, surrender: 4 }, tag: 'waited_motive', log: 'Arjuna waited for the answer without gripping it.', next: 'c2s26' },
      { text: '"I want to act cleanly. That is my motive."', fx: { clarity: 7, sattva: 5, surrender: 4 }, tag: 'clean_motive', log: 'Arjuna said his motive is to act cleanly.', next: 'c2s26' }
    ]
  },

  c2s26: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Mirror of Motive',
    text:
      '"Your wanting is not the problem," Krishna says. "The problem is the hidden wanting behind the wanting.\n\n' +
      'The mother wants her child to live â€” that is love. Behind it may be: I could not survive if my child died, which is fear.\n\n' +
      'The warrior wants to protect â€” that is duty. Behind it may be: I want to be seen as the one who protected, which is vanity.\n\n' +
      'The action may be good. The hidden motive is what leaves the trace.\n\n' +
      'Do not remove the wanting. Illuminate it. Watch until the hidden one shows itself â€” and when it shows itself, it loses some of its power over you.\n\n' +
      'This is not self-improvement. It is self-seeing. And self-seeing is the only real purification."',
    lesson: {
      term: 'Viveka',
      title: 'Between the want and the wanting',
      body: 'Love and fear can drive the same act. The act looks the same; the trace is different. Watch the hidden motive â€” do not attack it.'
    },
    choices: [
      { text: '"So I need to see my own hidden motives."', fx: { clarity: 8, witness_depth: 7, sattva: 5 }, tag: 'see_hidden_motives', log: 'Arjuna understood he must see his hidden motives.', next: 'c2s27' },
      { text: '"That sounds like a lifetime of vigilance."', fx: { tamas: 4, clarity: 4, witness_depth: 4 }, tag: 'lifetime_vigilance', log: 'Arjuna thought it sounds like a lifetime of vigilance.', next: 'c2s27' }
    ]
  },

  c2s27: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Clean Hand',
    text:
      '"Vigilance sounds tiring," Krishna says. "But you are not being asked to stand guard over your own mind for fifty years.\n\n' +
      'You are being asked to look â€” now and then, honestly. The hand that has been washed once can be washed again. You do not have to keep it perfectly clean from now until death.\n\n' +
      'The clean hand is not the hand that never touched anything. It is the hand that keeps returning to the water.\n\n' +
      'The field is long. The war will last for days. You will get dirty. You will grip again. You will forget and grasp at the fruit.\n\n' +
      'And then you will notice. And the noticing will return you.\n\n' +
      'That is all. The one who returns is already home."',
    choices: [
      { text: '"So I just need to keep returning."', fx: { sattva: 7, clarity: 7, surrender: 5, attachment: -4 }, tag: 'keep_returning', log: 'Arjuna understood: just keep returning.', next: 'c2s28' },
      { text: '"I am afraid I will forget."', fx: { clarity: 5, witness_depth: 5, sattva: 4 }, tag: 'afraid_forget', log: 'Arjuna was afraid he would forget.', next: 'c2s28' }
    ]
  },

  c2s28: {
    ch: 2,
    voice: 'KRISHNA',
    title: 'The Practice of the Next Thing',
    text:
      '"You will forget," Krishna says. "And then you will remember. That is the practice.\n\n' +
      'Do not imagine a future in which you never forget. That is another fruit to grasp â€” a perfect self, a finished saint.\n\n' +
      'Just do the next thing. Clean. Offered. Without demanding the result.\n\n' +
      'And when you notice the gripping has returned, loosen it. Not with a great effort. With a small breath. The way a hand lets go of a stone.\n\n' +
      'This is Karma Yoga. There is nothing more to it. There is a great deal to live through it."',
    lesson: {
      term: 'Abhyasa',
      title: 'The return',
      body: 'Practice is not perfection. It is the return â€” again and again, small and unheroic. The one who returns is already home.'
    },
    choices: [
      { text: '"Then let me do the next thing."', fx: { sattva: 8, clarity: 7, surrender: 5 }, tag: 'do_next_thing', log: 'Arjuna resolved to do the next thing.', next: 'c2s29' },
      { text: '"What is the next thing?"', fx: { clarity: 6, sattva: 5, witness_depth: 4 }, tag: 'whats_the_next_thing', log: 'Arjuna asked what the next thing is.', next: 'c2s29' }
    ]
  },

  c2s29: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Sun Has Moved',
    text:
      'The sun has moved a hand\'s width again. The sound of the field has changed â€” the armies are moving now, slowly, like a tide deciding.\n\n' +
      'You are standing. The bow is in your hand. The breath is quiet.\n\n' +
      'You have learned a great deal this morning â€” or perhaps the same one thing, seen from a dozen sides. The fruit is not yours. The hand is. The action is. The seeing is.\n\n' +
      'And there is something else: you are no longer asking the field to justify itself to you.\n\n' +
      'The field does not justify itself. The field simply asks, moment by moment: what is the next thing, and how will you hold it?',
    choices: [
      { text: 'Take the next breath.', fx: { sattva: 7, witness_depth: 6, clarity: 5 }, tag: 'took_breath', log: 'Arjuna took the next breath.', next: 'c2s30' },
      { text: 'Take the next step.', fx: { clarity: 7, sattva: 6, surrender: 4 }, tag: 'took_step', log: 'Arjuna took the next step.', next: 'c2s30' }
    ]
  },

  c2s30: {
    ch: 2,
    voice: 'NARRATOR',
    title: 'The Bow, Raised',
    text:
      'You raise the bow a second time.\n\n' +
      'The first time, you raised it as that which sees. This time, you raise it as one who has forgotten and remembered â€” which is to say, as a human being.\n\n' +
      'The string is taut. The arrow waits. The grandfather is across the field â€” an old man with a straight back, who once lifted you up to see the sunrise.\n\n' +
      'And you see him. You really see him. Not as the enemy. Not as the beloved. As the field itself â€” the whole of it, standing there in one body.\n\n' +
      'Krishna is quiet beside you.\n\n' +
      'The next thing is in your hand. It always was.',
    choices: [
      { text: 'Let it go. Not as a warrior â€” as the seeing.', fx: { sattva: 10, clarity: 8, witness_depth: 8, surrender: 6, attachment: -10 }, tag: 'let_go_as_seeing', log: 'Arjuna let the arrow go as the seeing.', next: 'c2x1' }
    ],
    reflect: 'What are you carrying out of this chapter â€” not in words, but in the hand? Write it before the next arrow flies.'
  }

});
