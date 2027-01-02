/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · ACHIEVEMENTS
   Small recognitions for the field. None is required; all are noticed.
   ═══════════════════════════════════════════════════════════════════════════ */
window.KY_ACHIEVEMENTS = [
  {
    id: 'first_step',
    title: 'Entered the Field',
    desc: 'You sat down and looked at the field.',
    cond: function (s) { return s.decisions.length >= 1; }
  },
  {
    id: 'first_reflection',
    title: 'First Reflection',
    desc: 'You wrote something down before it faded.',
    cond: function (s) { return s.reflections.length >= 1; }
  },
  {
    id: 'three_reflections',
    title: 'Witness in Ink',
    desc: 'You wrote three reflections.',
    cond: function (s) { return s.reflections.length >= 3; }
  },
  {
    id: 'all_reflections',
    title: 'Six Chapters, Six Silences',
    desc: 'You wrote a reflection in every chapter.',
    cond: function (s) {
      if (s.reflections.length < 6) return false;
      var chaptersSeen = {};
      for (var i = 0; i < s.reflections.length; i++) {
        var sc = s.reflections[i].scene || '';
        var m = /^c(\d+)s/.exec(sc);
        if (m) chaptersSeen[m[1]] = true;
      }
      return Object.keys(chaptersSeen).length >= 6;
    }
  },
  {
    id: 'saw_clearly',
    title: 'Saw Both Armies',
    desc: 'You looked at the field clearly in the first moment.',
    cond: function (s) { return s.tags.indexOf('saw_clearly') !== -1; }
  },
  {
    id: 'allowed_grief',
    title: 'Let Grief Rise',
    desc: 'You did not push the grief away.',
    cond: function (s) { return s.tags.indexOf('allowed_grief') !== -1; }
  },
  {
    id: 'admitted_not_knowing',
    title: 'Not Knowing',
    desc: 'You admitted that you do not know.',
    cond: function (s) { return s.tags.indexOf('admitted_not_knowing') !== -1; }
  },
  {
    id: 'released_fruit',
    title: 'The Hand Opens',
    desc: 'You tried to release the fruit of action.',
    cond: function (s) { return s.tags.indexOf('released_fruit') !== -1; }
  },
  {
    id: 'held_fruit',
    title: 'The Honest Grip',
    desc: 'You admitted you were still holding the fruit.',
    cond: function (s) { return s.tags.indexOf('held_fruit') !== -1; }
  },
  {
    id: 'wanted_watching_bird',
    title: 'The Second Bird',
    desc: 'You wanted to be the watching bird.',
    cond: function (s) { return s.tags.indexOf('wanted_watching_bird') !== -1; }
  },
  {
    id: 'i_am_too_small',
    title: 'Small Enough',
    desc: 'You admitted you are too small.',
    cond: function (s) { return s.tags.indexOf('i_am_too_small') !== -1; }
  },
  {
    id: 'be_the_child',
    title: 'Picked Up',
    desc: 'You let yourself be the child who is held.',
    cond: function (s) { return s.tags.indexOf('be_the_child') !== -1; }
  },
  {
    id: 'the_seeing',
    title: 'The Seeing',
    desc: 'You saw that you are the seeing, not the seer.',
    cond: function (s) { return s.tags.indexOf('the_seeing') !== -1; }
  },
  {
    id: 'never_been_out',
    title: 'Never Out',
    desc: 'You saw that you have never been out.',
    cond: function (s) { return s.tags.indexOf('never_been_out') !== -1; }
  },
  {
    id: 'witness_30',
    title: 'Witness 30',
    desc: 'Your witness depth crossed 30.',
    cond: function (s) { return s.witness_depth >= 30; }
  },
  {
    id: 'witness_50',
    title: 'Witness 50',
    desc: 'Your witness depth crossed 50.',
    cond: function (s) { return s.witness_depth >= 50; }
  },
  {
    id: 'witness_70',
    title: 'Witness 70',
    desc: 'Your witness depth crossed 70.',
    cond: function (s) { return s.witness_depth >= 70; }
  },
  {
    id: 'witness_90',
    title: 'Witness 90',
    desc: 'Your witness depth crossed 90.',
    cond: function (s) { return s.witness_depth >= 90; }
  },
  {
    id: 'clarity_50',
    title: 'Clear Seeing',
    desc: 'Your clarity crossed 50.',
    cond: function (s) { return s.clarity >= 50; }
  },
  {
    id: 'clarity_80',
    title: 'Clear Water',
    desc: 'Your clarity crossed 80.',
    cond: function (s) { return s.clarity >= 80; }
  },
  {
    id: 'surrender_50',
    title: 'The Open Hand',
    desc: 'Your surrender crossed 50.',
    cond: function (s) { return s.surrender >= 50; }
  },
  {
    id: 'surrender_80',
    title: 'The Held Night',
    desc: 'Your surrender crossed 80.',
    cond: function (s) { return s.surrender >= 80; }
  },
  {
    id: 'sattva_60',
    title: 'Sattva Rising',
    desc: 'Your sattva crossed 60.',
    cond: function (s) { return s.sattva >= 60; }
  },
  {
    id: 'attachment_30',
    title: 'The Grip Loosens',
    desc: 'Your attachment fell below 30.',
    cond: function (s) { return s.attachment <= 30; }
  },
  {
    id: 'karma_positive',
    title: 'Karma Accumulating',
    desc: 'Your karma balance rose above +20.',
    cond: function (s) { return s.karma >= 20; }
  },
  {
    id: 'karma_negative',
    title: 'Burdened',
    desc: 'Your karma balance fell below -20.',
    cond: function (s) { return s.karma <= -20; }
  },
  {
    id: 'karma_equilibrium',
    title: 'Equilibrium',
    desc: 'You brought your karma back to equilibrium.',
    cond: function (s) {
      return s.decisions.length >= 10 && Math.abs(s.karma) <= 5;
    }
  },
  {
    id: 'chapter_1',
    title: 'Sankata',
    desc: 'Chapter 1 complete — the narrow place.',
    cond: function (s) { return s.completedChapters.indexOf(1) !== -1; }
  },
  {
    id: 'chapter_2',
    title: 'Karma',
    desc: 'Chapter 2 complete — action without grasping.',
    cond: function (s) { return s.completedChapters.indexOf(2) !== -1; }
  },
  {
    id: 'chapter_3',
    title: 'Svabhava',
    desc: 'Chapter 3 complete — your own nature.',
    cond: function (s) { return s.completedChapters.indexOf(3) !== -1; }
  },
  {
    id: 'chapter_4',
    title: 'Samatva',
    desc: 'Chapter 4 complete — the even heart.',
    cond: function (s) { return s.completedChapters.indexOf(4) !== -1; }
  },
  {
    id: 'chapter_5',
    title: 'Bhakti',
    desc: 'Chapter 5 complete — the small one, held.',
    cond: function (s) { return s.completedChapters.indexOf(5) !== -1; }
  },
  {
    id: 'chapter_6',
    title: 'Sakshi',
    desc: 'Chapter 6 complete — the seeing.',
    cond: function (s) { return s.completedChapters.indexOf(6) !== -1; }
  },
  {
    id: 'all_chapters',
    title: 'The Whole Field',
    desc: 'All six chapters complete.',
    cond: function (s) { return s.completedChapters.length >= 6; }
  },
  {
    id: 'scenes_30',
    title: 'A Thirty-Scene Morning',
    desc: 'You saw thirty distinct scenes.',
    cond: function (s) { return s.visitedScenes.length >= 30; }
  },
  {
    id: 'scenes_60',
    title: 'Sixty Scenes',
    desc: 'You saw sixty distinct scenes.',
    cond: function (s) { return s.visitedScenes.length >= 60; }
  },
  {
    id: 'scenes_120',
    title: 'A Hundred and Twenty',
    desc: 'You saw a hundred and twenty distinct scenes.',
    cond: function (s) { return s.visitedScenes.length >= 120; }
  },
  {
    id: 'choices_50',
    title: 'Fifty Decisions',
    desc: 'You made fifty decisions on the field.',
    cond: function (s) { return s.choiceCount >= 50; }
  },
  {
    id: 'choices_100',
    title: 'A Hundred Decisions',
    desc: 'You made a hundred decisions on the field.',
    cond: function (s) { return s.choiceCount >= 100; }
  },
  {
    id: 'all_endings',
    title: 'Every Ending',
    desc: 'You saw every ending the field has to give.',
    cond: function (s) {
      var seen = s.endingsSeen || [];
      return seen.length >= 5;
    }
  },
  {
    id: 'all_tags',
    title: 'The Whole Road',
    desc: 'You walked the road of the tags — every choice some time.',
    cond: function (s) { return s.tags.length >= 40; }
  }
];
