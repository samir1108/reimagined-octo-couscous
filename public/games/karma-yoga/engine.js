/* ═══════════════════════════════════════════════════════════════════════════
   KARMA YOGA · ENGINE
   The field, the bow, and the one who sees.
   ═══════════════════════════════════════════════════════════════════════════ */
(function (global) {
  'use strict';

  /* ─────────────────────────────────────────────────────────────────────
     CHAPTERS
     ───────────────────────────────────────────────────────────────────── */
  var CHAPTERS = {
    1: { name: 'Sankata',  sanskrit: 'सङ्कट',  question: 'Why can I not act?',                    blurb: 'The field, the grief, the falling bow.' },
    2: { name: 'Karma',    sanskrit: 'कर्म',   question: 'What is action without grasping?',       blurb: 'The potter, the wheel, the fruit released.' },
    3: { name: 'Svabhava', sanskrit: 'स्वभाव', question: 'What is my own nature?',                blurb: 'The shape of your own life when no one watches.' },
    4: { name: 'Samatva',  sanskrit: 'समत्व',  question: 'How to stay steady in success and failure?', blurb: 'The even heart in the middle of the war.' },
    5: { name: 'Bhakti',   sanskrit: 'भक्ति',  question: 'How to let go when I am too small?',    blurb: 'The leaf, the fire, the held night.' },
    6: { name: 'Sakshi',   sanskrit: 'साक्षी', question: 'Who is the one who sees?',              blurb: 'The mirror and the reflection.' }
  };

  var CHAPTER_ORDER = [1, 2, 3, 4, 5, 6];

  /* ─────────────────────────────────────────────────────────────────────
     DIMENSIONS
     ───────────────────────────────────────────────────────────────────── */
  var DIMS = ['sattva', 'rajas', 'tamas', 'attachment', 'clarity', 'witness_depth', 'surrender'];

  var LABELS = {
    sattva: 'Sattva',
    rajas: 'Rajas',
    tamas: 'Tamas',
    attachment: 'Attachment',
    clarity: 'Clarity',
    witness_depth: 'Witness',
    surrender: 'Surrender',
    karma: 'Karma'
  };

  var COLORS = {
    sattva: '#5eead4',
    rajas: '#fbbf24',
    tamas: '#a5b4fc',
    attachment: '#f87171',
    clarity: '#38bdf8',
    witness_depth: '#fde047',
    surrender: '#f0abfc'
  };

  var GUNAS = ['sattva', 'rajas', 'tamas'];

  /* ─────────────────────────────────────────────────────────────────────
     DEFAULT STATE
     ───────────────────────────────────────────────────────────────────── */
  var DEFAULT_STATE = {
    ch: 1,
    scene: 'c1s1',
    sattva: 30,
    rajas: 40,
    tamas: 25,
    attachment: 60,
    clarity: 25,
    karma: 0,
    witness_depth: 10,
    surrender: 10,
    decisions: [],
    reflections: [],
    tags: [],
    tagHistory: [],
    audioOn: false,
    showHints: true,
    version: '3.1',
    completedChapters: [],
    chapterScores: {},
    chapterQuestions: {},
    endingSeen: null,
    witnessInterjections: [],
    visitedScenes: [],
    lessonsUnlocked: [],
    achievements: [],
    endingsSeen: [],
    startedAt: null,
    lastSavedAt: null,
    playSeconds: 0,
    sceneCount: 0,
    choiceCount: 0
  };

  var S = clone(DEFAULT_STATE);
  var lastFx = {};
  var typing = false;
  var typeTimer = null;
  var SCENES = {};
  var SEEN_SCENES = {};
  var BOOTED = false;
  var pendingChapterAdvance = false;
  var lessonStack = [];

  /* ─────────────────────────────────────────────────────────────────────
     SMALL HELPERS
     ───────────────────────────────────────────────────────────────────── */
  function clone(o) {
    return JSON.parse(JSON.stringify(o));
  }

  function clamp(v, min, max) {
    return Math.max(min, Math.min(max, v));
  }

  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function pad2(n) {
    return String(n).padStart(2, '0');
  }

  function clockString(ts) {
    var d = new Date(ts);
    return pad2(d.getHours()) + ':' + pad2(d.getMinutes()) + ':' + pad2(d.getSeconds());
  }

  function $(id) {
    return document.getElementById(id);
  }

  function isArray(v) {
    return Object.prototype.toString.call(v) === '[object Array]';
  }

  /* ─────────────────────────────────────────────────────────────────────
     SCENE REGISTRY
     ───────────────────────────────────────────────────────────────────── */
  function addScenes(map) {
    if (!map) return;
    for (var key in map) {
      if (!Object.prototype.hasOwnProperty.call(map, key)) continue;
      SCENES[key] = map[key];
      SEEN_SCENES[key] = true;
    }
  }

  function sceneCount() {
    return Object.keys(SCENES).length;
  }

  function scenesForChapter(ch) {
    var out = [];
    for (var k in SCENES) {
      if (SCENES[k] && Number(SCENES[k].ch) === Number(ch)) out.push(k);
    }
    out.sort(function (a, b) {
      var na = parseInt(String(a).replace(/\D+/g, ''), 10) || 0;
      var nb = parseInt(String(b).replace(/\D+/g, ''), 10) || 0;
      return na - nb;
    });
    return out;
  }

  function chapterStartKey(ch) {
    return 'c' + ch + 's1';
  }

  function chapterEndKey(ch) {
    var keys = scenesForChapter(ch);
    return keys.length ? keys[keys.length - 1] : null;
  }

  /* ─────────────────────────────────────────────────────────────────────
     VALIDATOR
     ───────────────────────────────────────────────────────────────────── */
  function validateScenes() {
    var errors = [];
    var warnings = [];
    var reachable = {};
    var start = 'c1s1';

    if (!SCENES[start]) {
      errors.push('Start scene c1s1 missing');
      return { errors: errors, warnings: warnings, reachable: 0, total: sceneCount() };
    }

    // Every chapter start is a root: chapters are linked through the
    // chapter-summary flow, not by scene "next" pointers.
    var queue = [start];
    for (var c = 1; c <= CHAPTER_ORDER.length; c++) {
      var chStart = chapterStartKey(c);
      if (SCENES[chStart]) queue.push(chStart);
    }
    while (queue.length) {
      var key = queue.shift();
      if (reachable[key]) continue;
      reachable[key] = true;
      var sc = SCENES[key];
      if (!sc) {
        errors.push('Reachable but missing scene: ' + key);
        continue;
      }
      var choices = sc.choices || [];
      for (var i = 0; i < choices.length; i++) {
        var c = choices[i];
        if (c.next && c.next !== '__END__' && !reachable[c.next]) queue.push(c.next);
      }
    }

    for (var k in SCENES) {
      if (!Object.prototype.hasOwnProperty.call(SCENES, k)) continue;
      var s = SCENES[k];
      if (!s.ch) errors.push(k + ': missing ch');
      if (!s.voice) errors.push(k + ': missing voice');
      if (!s.title) errors.push(k + ': missing title');
      if (!s.text) errors.push(k + ': missing text');
      if (!s.choices || !s.choices.length) errors.push(k + ': no choices');
      var chs = s.choices || [];
      for (var j = 0; j < chs.length; j++) {
        var ch = chs[j];
        if (!ch.text) errors.push(k + ': choice ' + j + ' missing text');
        if (!ch.next) errors.push(k + ': choice ' + j + ' missing next');
        if (ch.next && ch.next !== '__END__' && !SCENES[ch.next]) {
          errors.push(k + ': next "' + ch.next + '" does not exist');
        }
        if (!ch.log) warnings.push(k + ': choice ' + j + ' has no log');
      }
      if (!reachable[k]) errors.push(k + ': orphan (unreachable from c1s1)');
    }

    return {
      errors: errors,
      warnings: warnings,
      reachable: Object.keys(reachable).length,
      total: sceneCount()
    };
  }

  /* ─────────────────────────────────────────────────────────────────────
     FX + TAGS + TRACE
     ───────────────────────────────────────────────────────────────────── */
  function applyFx(fx) {
    lastFx = {};
    if (!fx) return;
    for (var k in fx) {
      if (!Object.prototype.hasOwnProperty.call(fx, k)) continue;
      var v = fx[k] || 0;
      if (!v) continue;
      lastFx[k] = v;
      if (k === 'karma') {
        S.karma = clamp(S.karma + v, -100, 100);
      } else if (S[k] !== undefined) {
        S[k] = clamp(S[k] + v, 0, 100);
      }
    }
  }

  function addTag(tag) {
    if (!tag) return;
    if (S.tags.indexOf(tag) === -1) S.tags.push(tag);
    S.tagHistory.push({ tag: tag, scene: S.scene, t: Date.now() });
  }

  function pushTrace(log) {
    if (!log) return;
    S.decisions.push({ t: clockString(Date.now()), log: log, scene: S.scene });
    if (S.decisions.length > 400) S.decisions = S.decisions.slice(-400);
    renderTrace();
  }

  function trackVisit(sceneId) {
    if (!sceneId) return;
    if (S.visitedScenes.indexOf(sceneId) === -1) {
      S.visitedScenes.push(sceneId);
    }
    S.sceneCount = (S.sceneCount || 0) + 1;
  }

  /* ─────────────────────────────────────────────────────────────────────
     WITNESS INTERJECTIONS
     ───────────────────────────────────────────────────────────────────── */
  var INTERJECTIONS = [
    {
      match: /turned away|stared|forced|pushed away|waited for certainty/i,
      line: 'You have looked away more than once. The third time, notice what you are looking at.'
    },
    {
      match: /watched|listened|sat|still|silent|rested/i,
      line: 'You have been still more than once. The stillness is not passive. It is the seeing.'
    },
    {
      match: /asked|question|how do i|what is|what if/i,
      line: 'You have asked more than once. Asking is not weakness. It is the beginning of seeing.'
    },
    {
      match: /fear|afraid|scared|shaking/i,
      line: 'The fear keeps returning. Do not make it an enemy. It is the field the seeing stands in.'
    },
    {
      match: /grief|grieve|loss|lost|death/i,
      line: 'The grief is still here. Good. A grief that stays has not been buried alive.'
    },
    {
      match: /bow|arrow|field|armies/i,
      line: 'You keep speaking of the bow. Look at the hand. Look at the one who holds it.'
    },
    {
      match: /release|let go|offer|given|surrendered|small/i,
      line: 'Something in you has been letting go. Do not name it a victory. Just keep watching.'
    }
  ];

  function witnessInterject() {
    var recent = S.decisions.slice(-4).map(function (d) { return d.log.toLowerCase(); }).join(' ');
    var line = null;
    for (var i = 0; i < INTERJECTIONS.length; i++) {
      if (INTERJECTIONS[i].match.test(recent)) {
        line = INTERJECTIONS[i].line;
        break;
      }
    }
    if (!line) {
      line = 'Notice the pattern of your last four choices. Do not judge it. Just see it.';
    }
    S.witnessInterjections.push({ line: line, t: Date.now() });
    if (S.witnessInterjections.length > 60) S.witnessInterjections = S.witnessInterjections.slice(-60);
    var el = $('witness-log');
    if (!el) return;
    el.insertAdjacentHTML(
      'afterbegin',
      '<div class="w-entry sakshi"><span class="wt">' + clockString(Date.now()) + '</span> · ' + esc(line) + '</div>'
    );
    toast('Sakshi · ' + line.slice(0, 46) + (line.length > 46 ? '…' : ''));
  }

  /* ─────────────────────────────────────────────────────────────────────
     TYPEWRITER
     ───────────────────────────────────────────────────────────────────── */
  function normalizeHtml(html) {
    var out = '';
    var i = 0;
    var n = html.length;
    while (i < n) {
      if (html[i] === '<') {
        var end = html.indexOf('>', i);
        if (end > -1) {
          out += html.slice(i, end + 1);
          i = end + 1;
          continue;
        }
      }
      var ch = html[i];
      if (ch === '\n') out += '<br>';
      else out += esc(ch);
      i++;
    }
    return out;
  }

  /**
   * Progressive typewriter. The full markup is inserted at once when the
   * pref is off, or built into a document fragment when on. Simpler and safer:
   * we hide trailing content behind a single animated span.
   */
  function typeText(el, html, onDone) {
    cancelTyping();
    var built = normalizeHtml(html);
    el.innerHTML = built;

    var reduce = false;
    try {
      reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    } catch (e) { /* ignore */ }

    if (reduce || !S.typingEnabled) {
      typing = false;
      if (onDone) onDone();
      return;
    }

    // Fade the whole block in: cheaper than char-by-char, keeps long passages readable.
    typing = true;
    el.style.opacity = '0';
    el.style.transition = 'opacity .45s ease';
    requestAnimationFrame(function () {
      el.style.opacity = '1';
    });
    typeTimer = setTimeout(function () {
      typing = false;
      typeTimer = null;
      if (onDone) onDone();
    }, 420);
  }

  function cancelTyping() {
    if (typeTimer) {
      clearTimeout(typeTimer);
      typeTimer = null;
    }
    typing = false;
  }

  function skipTyping() {
    if (!typing) return;
    cancelTyping();
    var el = $('text');
    if (el) el.style.opacity = '1';
    revealChoices();
  }

  /* ─────────────────────────────────────────────────────────────────────
     RENDER
     ───────────────────────────────────────────────────────────────────── */
  function render() {
    if (S.scene === '__END__') {
      renderEnd();
      return;
    }
    var sc = SCENES[S.scene];
    if (!sc) {
      console.error('Missing scene', S.scene);
      return;
    }

    S.ch = sc.ch;
    trackVisit(S.scene);
    updateChapterBar();
    renderChapterHead();
    updateJourney();
    syncAtmosphere();
    if (global.KYAudio) global.KYAudio.setChapter(S.ch);

    // Karma drift: the field pulls gently toward equilibrium.
    if (S.karma > 0) S.karma = clamp(S.karma - 1, -100, 100);
    else if (S.karma < 0) S.karma = clamp(S.karma + 1, -100, 100);

    var voiceEl = $('voice');
    voiceEl.textContent = sc.voice;
    voiceEl.className = String(sc.voice || '').toLowerCase();

    $('title').textContent = sc.title;

    var html = sc.text || '';
    if (sc.verse) html += renderVerse(sc.verse);
    if (sc.text2) html += '\n\n' + sc.text2;
    if (sc.verse2) html += renderVerse(sc.verse2);
    if (sc.lesson) html += renderLesson(sc.lesson);
    if (sc.whisper) html += '\n\n<span class="whisper">' + esc(sc.whisper) + '</span>';

    var choicesEl = $('choices');
    choicesEl.innerHTML = '';

    var existingR = $('reflection');
    if (existingR) existingR.parentNode.removeChild(existingR);

    typeText($('text'), html, function () {
      revealChoices();
      if (sc.reflect) showReflection(sc.reflect);
      if (sc.lesson) unlockLesson(sc.lesson);
    });

    renderStatePanel();
    renderGunaPanel();
    renderTrace();
    renderPathStamps();
    updateKarmaBar();

    try {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (e) {
      window.scrollTo(0, 0);
    }

    saveSoon();
  }

  function renderVerse(v) {
    return '<div class="verse">' +
      '<div class="verse-dev" lang="sa">' + esc(v.devanagari).replace(/\n/g, '<br>') + '</div>' +
      '<div class="verse-iast" lang="sa-Latn">' + esc(v.iast).replace(/\n/g, '<br>') + '</div>' +
      '<div class="verse-tr">' + esc(v.translation) + '</div>' +
      '<div class="verse-src">' + esc(v.source) + '</div>' +
      '</div>';
  }

  function renderLesson(lesson) {
    return '<div class="lesson-card">' +
      '<div class="lesson-title">' + esc(lesson.title || 'Seeing') + '</div>' +
      '<div class="lesson-body">' + esc(lesson.body) + '</div>' +
      '</div>';
  }

  function renderChapterHead() {
    var ch = CHAPTERS[S.ch];
    if (!ch) return;
    $('chapter-kicker').textContent = 'Chapter ' + S.ch + ' · ' + ch.sanskrit;
    var keys = scenesForChapter(S.ch);
    var idx = keys.indexOf(S.scene);
    $('chapter-title').textContent = idx >= 0
      ? ch.name + ' · ' + (idx + 1) + ' / ' + keys.length
      : ch.name;
  }

  function revealChoices() {
    var sc = SCENES[S.scene];
    if (!sc) return;
    var chEl = $('choices');
    chEl.innerHTML = '';

    var choices = sc.choices || [];
    for (var i = 0; i < choices.length; i++) {
      (function (c) {
        var btn = document.createElement('button');
        btn.className = 'choice';
        btn.innerHTML = esc(c.text) + renderFxHint(c.fx);
        btn.onclick = function (ev) { makeChoice(c, ev); };
        chEl.appendChild(btn);
      })(choices[i]);
    }
  }

  /* ── Journey progress + chapter atmosphere ───────────────── */
  function updateJourney() {
    var fill = $('journey-fill');
    if (!fill) return;
    var total = sceneCount() || 1;
    var seen = S.visitedScenes.length;
    var pct = Math.max(2, Math.min(100, Math.round((seen / total) * 100)));
    fill.style.width = pct + '%';
  }

  function syncAtmosphere() {
    var fx = global.KYFX;
    if (!fx) return;
    var total = 6;
    var base = (S.ch - 1) / total;
    var local = 0;
    try {
      var keys = scenesForChapter(S.ch);
      var idx = keys.indexOf(S.scene);
      if (idx >= 0 && keys.length) local = idx / keys.length;
    } catch (e) { local = 0; }
    var glyph = (CHAPTERS[S.ch] && CHAPTERS[S.ch].sanskrit) || '';
    fx.setChapter(S.ch, base + local / total, glyph);
  }

  /* ── Curtain between scenes ───────────────────────────────── */
  var curtainBusy = false;
  function curtainTo(fn, delay) {
    var c = $('curtain');
    if (!c || S.reducedMotion) { fn(); return; }
    if (curtainBusy) { fn(); return; }
    curtainBusy = true;
    c.classList.add('run');
    setTimeout(function () {
      fn();
      setTimeout(function () {
        c.classList.remove('run');
        curtainBusy = false;
      }, 140);
    }, delay || 150);
  }

  function toggleHints() {
    S.showHints = !S.showHints;
    var btn = $('hints-btn');
    if (btn) {
      btn.classList.toggle('off', !S.showHints);
      btn.textContent = S.showHints ? 'Hints ●' : 'Hints ○';
    }
    toast(S.showHints ? 'Hints on — the field shows its weather' : 'Witness mode — hints hidden');
    revealChoices();
    saveSoon();
  }

  function renderFxHint(fx) {
    if (!fx) return '';
    if (!S.showHints) return '';
    var parts = [];
    for (var k in fx) {
      if (!Object.prototype.hasOwnProperty.call(fx, k)) continue;
      var v = fx[k];
      if (!v) continue;
      var lbl = (LABELS[k] || k).slice(0, 10);
      parts.push('<span class="' + (v > 0 ? 'up' : 'down') + '">' + esc(lbl) + ' ' + (v > 0 ? '+' : '') + v + '</span>');
    }
    if (!parts.length) return '';
    return '<div class="choice-fx">' + parts.join(' · ') + '</div>';
  }

  /* ─────────────────────────────────────────────────────────────────────
     REFLECTION
     ───────────────────────────────────────────────────────────────────── */
  function showReflection(prompt) {
    var div = document.createElement('div');
    div.id = 'reflection';
    div.innerHTML =
      '<label>Sakshi · Reflection</label>' +
      '<div class="prompt">' + esc(prompt) + '</div>' +
      '<textarea id="reflection-input" placeholder="Write without deciding..."></textarea>' +
      '<button id="reflection-save" onclick="KY.saveReflection()">Save Reflection</button>';
    $('main').appendChild(div);
  }

  function saveReflection() {
    var sc = SCENES[S.scene];
    if (!sc || !sc.reflect) return;
    var input = $('reflection-input');
    if (!input || !input.value.trim()) {
      toast('Write something first');
      return;
    }
    S.reflections.push({ prompt: sc.reflect, text: input.value.trim(), t: Date.now(), scene: S.scene });
    input.value = '';
    input.placeholder = 'Saved.';
    input.disabled = true;
    var btn = $('reflection-save');
    if (btn) {
      btn.disabled = true;
      btn.textContent = 'Saved';
    }
    toast('Reflection saved');
    audioOnReflect();
  }

  /* ─────────────────────────────────────────────────────────────────────
     CHOICES
     ───────────────────────────────────────────────────────────────────── */
  function makeChoice(c, ev) {
    if (curtainBusy) return;
    cancelTyping();
    // Lock the choice list immediately so a fast double-tap cannot skip a scene.
    var listEl = $('choices');
    if (listEl) listEl.innerHTML = '';
    applyFx(c.fx || {});
    if (c.tag) addTag(c.tag);
    S.choiceCount = (S.choiceCount || 0) + 1;
    pushTrace(c.log || c.text.slice(0, 60));

    // Atmosphere: an ember burst from the chosen line, coloured by its weather.
    if (global.KYFX) {
      var neg = false;
      var fx = c.fx || {};
      for (var k in fx) {
        if (Object.prototype.hasOwnProperty.call(fx, k) && fx[k] < 0) { neg = true; break; }
      }
      var bx = ev && typeof ev.clientX === 'number' ? ev.clientX : window.innerWidth / 2;
      var by = ev && typeof ev.clientY === 'number' ? ev.clientY : window.innerHeight * 0.75;
      try { global.KYFX.burst(bx, by, neg ? 'negative' : 'positive'); } catch (e) { /* ignore */ }
    }

    var picked = ev && ev.currentTarget;
    if (picked && picked.classList) picked.classList.add('picked');

    var existing = $('reflection');
    if (existing) existing.parentNode.removeChild(existing);

    if (S.decisions.length > 0 && S.decisions.length % 4 === 0) {
      witnessInterject();
    }

    checkAchievements();

    if (c.next === '__END__') {
      S.scene = '__END__';
      trackChapterCompletion();
      if (global.KYAudio) global.KYAudio.bell();
      renderEnd();
    } else {
      var target = c.next;
      curtainTo(function () {
        S.scene = target;
        render();
      }, 150);
    }

    renderStatePanel();
    renderGunaPanel();
    updateKarmaBar();
    audioOnChoice(c, ev);
  }

  /* ─────────────────────────────────────────────────────────────────────
     STATE PANELS
     ───────────────────────────────────────────────────────────────────── */
  function renderStatePanel() {
    var el = $('state-bars');
    if (!el) return;
    el.innerHTML = DIMS.map(function (k) {
      var v = Math.round(S[k]);
      var d = lastFx[k] || 0;
      var delta = d === 0
        ? ''
        : '<div class="dim-delta" style="color:' + (d > 0 ? '#4ade80' : '#f87171') + '">' + (d > 0 ? '+' : '') + d + '</div>';
      return '<div class="dim-row">' +
        '<div class="dim-label">' + LABELS[k] + '</div>' +
        '<div class="dim-track"><div class="dim-fill" style="width:' + v + '%;background:' + COLORS[k] + '"></div></div>' +
        '<div class="dim-val">' + v + '</div>' + delta +
        '</div>';
    }).join('');

    var kn = $('karma-num');
    var kw = $('karma-word');
    var kv = Math.round(S.karma);
    if (kn) {
      kn.textContent = (kv > 0 ? '+' : '') + kv;
      kn.style.color = kv > 20 ? '#4ade80' : kv < -20 ? '#f87171' : '#c9a24a';
    }
    if (kw) {
      kw.textContent = kv > 20 ? 'Accumulating' : kv < -20 ? 'Burdened' : 'Equilibrium';
    }
  }

  function renderGunaPanel() {
    var el = $('guna-bars');
    if (!el) return;
    var total = Math.max(1, S.sattva + S.rajas + S.tamas);
    el.innerHTML = GUNAS.map(function (k) {
      var pct = Math.round((S[k] / total) * 100);
      return '<div class="dim-row">' +
        '<div class="dim-label">' + LABELS[k] + '</div>' +
        '<div class="dim-track"><div class="dim-fill" style="width:' + pct + '%;background:' + COLORS[k] + '"></div></div>' +
        '<div class="dim-val">' + pct + '%</div>' +
        '</div>';
    }).join('');
  }

  function updateKarmaBar() {
    var fill = $('karma-bar-fill');
    if (!fill) return;
    var pct = ((S.karma + 100) / 200) * 100;
    fill.style.width = Math.max(2, Math.min(98, pct)) + '%';
    fill.style.background = S.karma > 20
      ? 'linear-gradient(90deg,#4ade80,#16a34a)'
      : S.karma < -20
        ? 'linear-gradient(90deg,#f87171,#dc2626)'
        : 'linear-gradient(90deg,#c9a24a,#8b6f2f)';
  }

  function renderTrace() {
    var el = $('witness-log');
    if (!el) return;
    var recent = S.decisions.slice(-10);
    el.innerHTML = recent.map(function (d) {
      return '<div class="w-entry"><span class="wt">' + esc(d.t) + '</span> · ' + esc(d.log) + '</div>';
    }).join('');
  }

  function renderPathStamps() {
    var el = $('path-stamps');
    if (!el) return;
    var stamps = [];
    for (var i = 0; i < CHAPTER_ORDER.length; i++) {
      var n = CHAPTER_ORDER[i];
      var done = S.completedChapters.indexOf(n) !== -1;
      stamps.push('<span class="stamp ' + (done ? 'hot' : '') + '">' + CHAPTERS[n].name + (done ? ' ✓' : '') + '</span>');
    }
    for (var t = 0; t < Math.min(S.tags.length, 10); t++) {
      stamps.push('<span class="stamp">' + esc(S.tags[t].replace(/_/g, ' ')) + '</span>');
    }
    el.innerHTML = stamps.join('');
  }

  /* ─────────────────────────────────────────────────────────────────────
     CHAPTER BAR
     ───────────────────────────────────────────────────────────────────── */
  function updateChapterBar() {
    var el = $('chapter-bar');
    if (!el) return;
    el.innerHTML = CHAPTER_ORDER.map(function (n) {
      var ch = CHAPTERS[n];
      var cls = n === S.ch ? 'active' : (S.completedChapters.indexOf(n) !== -1 ? 'done' : 'locked');
      var click = S.completedChapters.indexOf(n) !== -1 ? ' onclick="KY.replayChapter(' + n + ')"' : '';
      return '<div class="chip ' + cls + '"' + click + '>' + ch.name + '</div>';
    }).join('');
  }

  /* ─────────────────────────────────────────────────────────────────────
     CHAPTER COMPLETION
     ───────────────────────────────────────────────────────────────────── */
  function trackChapterCompletion() {
    var chNum = S.ch;
    if (S.completedChapters.indexOf(chNum) !== -1) return;

    S.completedChapters.push(chNum);
    S.chapterScores[chNum] = {
      karma: Math.round(S.karma),
      clarity: Math.round(S.clarity),
      attachment: Math.round(S.attachment),
      witness: Math.round(S.witness_depth),
      surrender: Math.round(S.surrender),
      sattva: Math.round(S.sattva),
      rajas: Math.round(S.rajas),
      tamas: Math.round(S.tamas),
      decisions: S.decisions.length,
      reflections: S.reflections.length,
      completedAt: Date.now()
    };
    save();
  }

  /* ─────────────────────────────────────────────────────────────────────
     CHAPTER SUMMARY + ONE QUESTION
     ───────────────────────────────────────────────────────────────────── */
  function showChapterSummary(chNum, onContinue) {
    var ch = CHAPTERS[chNum];
    var sc = S.chapterScores[chNum] || {};
    var kv = sc.karma || 0;
    var layer = $('summary-layer');
    var card = $('summary-card');

    card.innerHTML =
      '<div style="font-size:11px;letter-spacing:.4em;color:#c9a24a;text-transform:uppercase;margin-bottom:12px;text-align:center">Chapter ' + chNum + ' Complete</div>' +
      '<h2 style="font-family:var(--font-ed);font-size:34px;letter-spacing:.1em;text-transform:uppercase;color:#e8c877;margin-bottom:8px;text-align:center">' + ch.name + '</h2>' +
      '<div style="font-family:var(--font-dev);font-size:22px;color:#e8c877;margin-bottom:18px;text-align:center">' + ch.sanskrit + '</div>' +
      '<div style="font-family:var(--font-ed);font-style:italic;font-size:14px;color:#d8d2c4;margin-bottom:20px;text-align:center">' + ch.question + '</div>' +
      '<div style="font-family:var(--font-mono);font-size:11px;line-height:2;color:#9a917f;padding:14px;border:1px solid rgba(201,162,74,.15);border-radius:8px;background:rgba(201,162,74,.03);text-align:left;margin-bottom:20px">' +
        'Karma: ' + (kv > 0 ? '+' : '') + kv + '<br>' +
        'Clarity: ' + (sc.clarity || 0) + ' · Attachment: ' + (sc.attachment || 0) + '<br>' +
        'Witness: ' + (sc.witness || 0) + ' · Surrender: ' + (sc.surrender || 0) + '<br>' +
        'Sattva ' + (sc.sattva || 0) + ' · Rajas ' + (sc.rajas || 0) + ' · Tamas ' + (sc.tamas || 0) +
      '</div>' +
      '<div style="font-family:var(--font-ed);font-style:italic;font-size:14px;color:#d8d2c4;margin-bottom:10px;text-align:left">One question before you continue:</div>' +
      '<div style="font-family:var(--font-ed);font-style:italic;font-size:16px;color:#e8c877;margin-bottom:12px;text-align:left">"' + esc(ch.question) + '"</div>' +
      '<textarea id="chapter-question-input" style="width:100%;min-height:80px;background:#0a0806;border:1px solid rgba(255,255,255,.08);color:#f5f2ea;padding:10px;font-family:var(--font-ed);font-size:14px;line-height:1.6;border-radius:6px;resize:vertical" placeholder="Answer in your own words..."></textarea>' +
      '<div style="text-align:center;margin-top:14px">' +
        '<button class="btn-gold" id="summary-continue">' + (chNum < CHAPTER_ORDER.length ? 'Continue' : 'See the Final Field') + '</button>' +
      '</div>';

    layer.classList.add('show');

    $('summary-continue').onclick = function () {
      var input = $('chapter-question-input');
      var answer = input && input.value.trim();
      if (!answer) {
        toast('Write your answer before continuing');
        if (input) input.focus();
        return;
      }
      S.chapterQuestions[chNum] = { question: ch.question, answer: answer, t: Date.now() };
      layer.classList.remove('show');
      if (onContinue) onContinue();
    };
  }

  /* ─────────────────────────────────────────────────────────────────────
     ENDINGS
     ───────────────────────────────────────────────────────────────────── */
  function selectEnding() {
    var w = Math.round(S.witness_depth);
    var a = Math.round(S.attachment);

    if (w >= 70 && a <= 30) {
      return {
        key: 'witness',
        title: 'The Field Is One',
        line: 'You have seen the seeing. The bow is not a burden. The field is not a war.',
        note: "The witness's ending."
      };
    }
    if (S.surrender >= 70) {
      return {
        key: 'bhakti',
        title: 'The Small One, Held',
        line: 'You gave what you had. You were received.',
        note: 'The bhakti ending.'
      };
    }
    if (S.clarity >= 70 && S.sattva >= 60) {
      return {
        key: 'samatva',
        title: 'The Even Heart',
        line: 'You stayed steady in success and failure.',
        note: 'The samatva ending.'
      };
    }
    if (a >= 60) {
      return {
        key: 'honest',
        title: 'The Bow Still Weighs',
        line: 'You acted. You saw. But the fruit still held you.',
        note: 'The honest ending.'
      };
    }
    return {
      key: 'complete',
      title: 'The Field Is One',
      line: 'You have walked the six chapters.',
      note: 'The complete ending.'
    };
  }

  function renderEnd() {
    var chNum = S.ch;
    if (chNum < CHAPTER_ORDER.length && S.completedChapters.indexOf(chNum) !== -1 && !S.endingSeen) {
      showChapterSummary(chNum, function () {
        advanceChapter();
      });
      return;
    }
    if (chNum < CHAPTER_ORDER.length) {
      advanceChapter();
      return;
    }
    // Final chapter: ask its closing question once, then the ending screen.
    if (!S.chapterQuestions[chNum] && !S.endingSeen) {
      showChapterSummary(chNum, function () {
        renderEndScreen(true);
      });
      return;
    }
    renderEndScreen(true);
  }

  function advanceChapter() {
    var nextCh = S.ch + 1;
    if (!CHAPTERS[nextCh]) {
      renderEndScreen(true);
      return;
    }
    var nextScene = chapterStartKey(nextCh);
    if (!SCENES[nextScene]) {
      renderEndScreen(true);
      return;
    }
    S.ch = nextCh;
    S.scene = nextScene;
    showChapterIntro(nextCh, function () {
      render();
    });
  }

  function renderEndScreen(isFinal) {
    var main = $('main');
    var end = $('end');
    if (main) main.style.display = 'none';
    end.classList.add('show');

    var kv = Math.round(S.karma);

    if (isFinal) {
      var e = selectEnding();
      S.endingSeen = { key: e.key, title: e.title, t: Date.now() };
      if (S.endingsSeen.indexOf(e.key) === -1) S.endingsSeen.push(e.key);
      var achList = (global.KY_ACHIEVEMENTS || []).filter(function (a) {
        return S.achievements.indexOf(a.id) !== -1;
      });
      end.innerHTML =
        '<div class="end-om">ॐ</div>' +
        '<div class="end-title">' + e.title + '</div>' +
        '<p class="end-line">' + e.line + '</p>' +
        '<p class="end-line" style="font-size:13px;color:#9a917f">' + e.note + '</p>' +
        '<div class="end-stats">' +
          'Chapters complete: ' + S.completedChapters.length + ' / ' + CHAPTER_ORDER.length + '<br>' +
          'Karma: ' + (kv > 0 ? '+' : '') + kv + '<br>' +
          'Clarity: ' + Math.round(S.clarity) + ' · Attachment: ' + Math.round(S.attachment) + '<br>' +
          'Witness: ' + Math.round(S.witness_depth) + ' · Surrender: ' + Math.round(S.surrender) + '<br>' +
          'Reflections: ' + S.reflections.length + ' · Decisions: ' + S.decisions.length + '<br>' +
          'Scenes seen: ' + S.visitedScenes.length + ' / ' + sceneCount() +
        '</div>' +
        (achList.length
          ? '<div class="end-achievements">' + achList.map(function (a) {
              return '<span class="ach-chip" title="' + esc(a.desc || '') + '">' + esc(a.title) + '</span>';
            }).join('') + '</div>'
          : '') +
        '<div class="end-buttons">' +
          '<button class="btn-gold" onclick="KY.resetGame()">Begin Again</button>' +
          '<button class="btn-ghost" onclick="KY.shareEnding()">Share Ending Card</button>' +
          '<button class="btn-ghost" onclick="KY.exportPlainText()">Export Plain Text</button>' +
        '</div>';
      save();
    } else {
      end.innerHTML =
        '<div class="end-om">ॐ</div>' +
        '<div class="end-title">' + CHAPTERS[S.ch].name + '</div>' +
        '<p class="end-line">Chapter ' + S.ch + ' complete.</p>' +
        '<div class="end-buttons">' +
          '<button class="btn-gold" onclick="KY.advanceChapter()">Continue</button>' +
        '</div>';
    }
  }

  /* ─────────────────────────────────────────────────────────────────────
     CHAPTER INTRO OVERLAY
     ───────────────────────────────────────────────────────────────────── */
  function pickVignette(chNum) {
    var list = global.KY_VIGNETTES || [];
    if (!list.length) return null;
    var idx = ((chNum - 1) * 5 + S.completedChapters.length) % list.length;
    return list[idx];
  }

  function showChapterIntro(chNum, cb) {
    var ch = CHAPTERS[chNum];
    if (!ch) { if (cb) cb(); return; }
    var layer = $('chapter-intro');
    $('ci-num').textContent = 'Chapter ' + chNum;
    $('ci-sanskrit').textContent = ch.sanskrit;
    $('ci-name').textContent = ch.name;
    $('ci-question').textContent = '"' + ch.question + '"';
    if (global.KYAudio && global.KYAudio.on) {
      try { global.KYAudio.setChapter(Number(chNum)); global.KYAudio.breath(); } catch (e) { /* ignore */ }
    }

    var vignetteEl = $('ci-vignette');
    var v = pickVignette(chNum);
    if (vignetteEl) {
      vignetteEl.innerHTML = v
        ? '<div class="ci-vig-title">' + esc(v.title) + '</div>' +
          '<div class="ci-vig-body">' + esc(v.body).replace(/\n/g, '<br>') + '</div>'
        : '';
    }

    layer.classList.add('show');

    var btn = $('ci-btn');
    var handler = function () {
      btn.onclick = null;
      layer.classList.remove('show');
      if (cb) cb();
    };
    btn.onclick = handler;
  }

  function beginChapterIntro() {
    var layer = $('chapter-intro');
    layer.classList.remove('show');
    render();
  }

  /* ─────────────────────────────────────────────────────────────────────
     NAVIGATION EVENTS
     ───────────────────────────────────────────────────────────────────── */
  function replayChapter(chNum) {
    if (!window.confirm('Replay Chapter ' + chNum + '?')) return;
    S.scene = chapterStartKey(chNum);
    S.ch = chNum;
    S.completedChapters = S.completedChapters.filter(function (c) { return c !== chNum; });
    $('end').classList.remove('show');
    $('main').style.display = 'flex';
    render();
  }

  function continueToNextChapter() {
    var nextCh = S.ch + 1;
    if (!CHAPTERS[nextCh]) {
      $('end').classList.remove('show');
      $('main').style.display = 'flex';
      renderEndScreen(true);
      return;
    }
    $('end').classList.remove('show');
    $('main').style.display = 'flex';
    S.ch = nextCh;
    S.scene = chapterStartKey(nextCh);
    render();
  }

  /* ─────────────────────────────────────────────────────────────────────
     EXPORT + SHARE
     ───────────────────────────────────────────────────────────────────── */
  function shareEnding() {
    var e = selectEnding();
    var canvas = document.createElement('canvas');
    canvas.width = 1080;
    canvas.height = 1350;
    var ctx = canvas.getContext('2d');

    // Ground: deep ember wash with a quiet halo
    var grad = ctx.createLinearGradient(0, 0, 1080, 1350);
    grad.addColorStop(0, '#120d08');
    grad.addColorStop(0.55, '#0a0806');
    grad.addColorStop(1, '#16110a');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 1080, 1350);

    var halo = ctx.createRadialGradient(540, 360, 10, 540, 360, 620);
    halo.addColorStop(0, 'rgba(201,162,74,0.20)');
    halo.addColorStop(0.5, 'rgba(201,162,74,0.05)');
    halo.addColorStop(1, 'rgba(201,162,74,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(0, 0, 1080, 1350);

    // Frame: double rule
    ctx.strokeStyle = 'rgba(201,162,74,0.55)';
    ctx.lineWidth = 2;
    ctx.strokeRect(44, 44, 992, 1262);
    ctx.strokeStyle = 'rgba(201,162,74,0.22)';
    ctx.lineWidth = 1;
    ctx.strokeRect(58, 58, 964, 1234);

    // Corner marks
    var corners = [[44, 44, 1, 1], [1036, 44, -1, 1], [44, 1306, 1, -1], [1036, 1306, -1, -1]];
    ctx.strokeStyle = 'rgba(232,200,119,0.7)';
    ctx.lineWidth = 3;
    for (var c = 0; c < corners.length; c++) {
      var cx = corners[c][0], cy = corners[c][1], dx = corners[c][2], dy = corners[c][3];
      ctx.beginPath();
      ctx.moveTo(cx + dx * 34, cy);
      ctx.lineTo(cx, cy);
      ctx.lineTo(cx, cy + dy * 34);
      ctx.stroke();
    }

    ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(201,162,74,0.72)';
    ctx.font = '84px "Noto Sans Devanagari", sans-serif';
    ctx.fillText('ॐ', 540, 190);

    ctx.fillStyle = '#f5f2ea';
    ctx.font = '60px "Fraunces", Georgia, serif';
    ctx.fillText(e.title, 540, 288);

    ctx.fillStyle = '#d8d2c4';
    ctx.font = 'italic 27px "Fraunces", Georgia, serif';
    var words = e.line.split(' ');
    var lineY = 352;
    var lineStr = '';
    for (var i = 0; i < words.length; i++) {
      var test = lineStr + words[i] + ' ';
      if (ctx.measureText(test).width > 800) {
        ctx.fillText(lineStr, 540, lineY);
        lineY += 42;
        lineStr = words[i] + ' ';
      } else {
        lineStr = test;
      }
    }
    ctx.fillText(lineStr, 540, lineY);

    // Chapter pips — six small lamps, lit as each chapter was completed
    var pipY = lineY + 92;
    for (var p = 0; p < 6; p++) {
      var px = 540 - 125 + p * 50;
      var done = S.completedChapters.indexOf(p + 1) !== -1;
      ctx.beginPath();
      ctx.arc(px, pipY, 8, 0, Math.PI * 2);
      ctx.fillStyle = done ? 'rgba(232,200,119,0.95)' : 'rgba(201,162,74,0.18)';
      ctx.fill();
      if (done) {
        ctx.beginPath();
        ctx.arc(px, pipY, 16, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(232,200,119,0.35)';
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }
    }
    ctx.fillStyle = 'rgba(154,145,127,0.85)';
    ctx.font = '15px ui-monospace, monospace';
    ctx.fillText('SANKATA · KARMA · SVABHAVA · SAMATVA · BHAKTI · SAKSHI', 540, pipY + 42);

    // Stats block
    ctx.fillStyle = '#9a917f';
    ctx.font = '21px ui-monospace, monospace';
    ctx.fillText('Karma: ' + (Math.round(S.karma) > 0 ? '+' : '') + Math.round(S.karma), 540, pipY + 110);
    ctx.fillText('Clarity: ' + Math.round(S.clarity) + ' · Attachment: ' + Math.round(S.attachment), 540, pipY + 146);
    ctx.fillText('Witness: ' + Math.round(S.witness_depth) + ' · Surrender: ' + Math.round(S.surrender), 540, pipY + 182);
    ctx.fillText('Decisions: ' + S.decisions.length + ' · Reflections: ' + S.reflections.length, 540, pipY + 218);
    ctx.fillText('Scenes seen: ' + S.visitedScenes.length + ' / ' + sceneCount(), 540, pipY + 254);

    ctx.fillStyle = 'rgba(154,145,127,0.75)';
    ctx.font = '17px "Instrument Sans", sans-serif';
    ctx.fillText('KARMA YOGA · FIELD OF THE SEEING', 540, 1288);

    canvas.toBlob(function (blob) {
      var a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'karma-yoga-ending-' + e.key + '.png';
      a.click();
      toast('Ending card saved');
    }, 'image/png');
  }

  function exportPlainText() {
    var txt = 'KARMA YOGA — JOURNAL\n';
    txt += 'Exported: ' + new Date().toISOString() + '\n\n';
    txt += 'CHAPTERS COMPLETE: ' + S.completedChapters.length + '\n\n';
    for (var i = 0; i < S.completedChapters.length; i++) {
      var chNum = S.completedChapters[i];
      var ch = CHAPTERS[chNum];
      txt += '\n═══ CHAPTER ' + chNum + ' — ' + ch.name.toUpperCase() + ' ═══\n';
      txt += 'Question: ' + ch.question + '\n';
      var decs = S.decisions.filter(function (d) {
        return d.scene && d.scene.indexOf('c' + chNum + 's') === 0;
      });
      if (decs.length) {
        txt += '\nDecisions:\n';
        for (var j = 0; j < decs.length; j++) txt += '  · ' + decs[j].t + ' — ' + decs[j].log + '\n';
      }
      if (S.chapterQuestions[chNum]) txt += '\nYour answer:\n  ' + S.chapterQuestions[chNum].answer + '\n';
      var refl = S.reflections.filter(function (r) {
        return r.scene && r.scene.indexOf('c' + chNum + 's') === 0;
      });
      if (refl.length) {
        txt += '\nReflections:\n';
        for (var r = 0; r < refl.length; r++) txt += '  · ' + refl[r].prompt + '\n    ' + refl[r].text + '\n';
      }
    }
    txt += '\nENDING: ' + (S.endingSeen ? S.endingSeen.title : '(not yet reached)') + '\n';
    txt += 'Karma: ' + Math.round(S.karma) + ' · Clarity: ' + Math.round(S.clarity) + ' · Attachment: ' + Math.round(S.attachment) + '\n';
    txt += 'Witness: ' + Math.round(S.witness_depth) + ' · Surrender: ' + Math.round(S.surrender) + '\n';
    var blob = new Blob([txt], { type: 'text/plain' });
    var a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'karma-yoga-journal-' + Date.now() + '.txt';
    a.click();
    toast('Plain text exported');
  }

  /* ─────────────────────────────────────────────────────────────────────
     PERSISTENCE (localStorage — works in iframe + file://)
     ───────────────────────────────────────────────────────────────────── */
  var STORAGE_KEY = 'karmaYoga_v3_main';

  function safeStorage() {
    try {
      var t = '__ky_test__';
      window.localStorage.setItem(t, '1');
      window.localStorage.removeItem(t);
      return window.localStorage;
    } catch (e) {
      return null;
    }
  }

  function saveNow() {
    var store = safeStorage();
    if (!store) { toast('Storage unavailable'); return false; }
    try {
      S.lastSavedAt = Date.now();
      store.setItem(STORAGE_KEY, JSON.stringify(S));
      return true;
    } catch (e) {
      return false;
    }
  }

  function save() {
    var ok = saveNow();
    if (ok) toast('Saved');
    else toast('Save failed');
    return ok;
  }

  var saveSoonTimer = null;
  function saveSoon() {
    if (saveSoonTimer) clearTimeout(saveSoonTimer);
    saveSoonTimer = setTimeout(function () {
      saveSoonTimer = null;
      saveNow();
    }, 1200);
  }

  function loadRaw() {
    var store = safeStorage();
    if (!store) return null;
    try {
      var raw = store.getItem(STORAGE_KEY);
      if (!raw) return null;
      return JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }

  function loadGame() {
    var data = loadRaw();
    if (!data) {
      toast('No save found');
      return;
    }
    var merged = clone(DEFAULT_STATE);
    for (var k in data) {
      if (Object.prototype.hasOwnProperty.call(data, k)) merged[k] = data[k];
    }
    S = merged;
    $('end').classList.remove('show');
    $('main').style.display = 'flex';
    if (S.scene === '__END__') renderEnd();
    else render();
    renderStatePanel();
    renderGunaPanel();
    renderTrace();
    updateChapterBar();
    syncAudioButton();
    armAudioOnGesture();
    toast('Loaded');
  }

  function resetGame() {
    if (!window.confirm('Reset all progress?')) return;
    S = clone(DEFAULT_STATE);
    lastFx = {};
    var store = safeStorage();
    if (store) {
      try { store.removeItem(STORAGE_KEY); } catch (e) { /* ignore */ }
    }
    $('end').classList.remove('show');
    $('main').style.display = 'flex';
    $('start').style.display = 'none';
    render();
    renderTrace();
    renderStatePanel();
    renderGunaPanel();
    updateChapterBar();
    toast('Reset complete');
  }

  /* ─────────────────────────────────────────────────────────────────────
     AUDIO
     ───────────────────────────────────────────────────────────────────── */
  var Audio_ = {
    ctx: null,
    drone: null,
    on: false,
    init: function () {
      if (this.ctx) return;
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) return;
      try {
        this.ctx = new Ctx();
      } catch (e) {
        this.ctx = null;
      }
    },
    startDrone: function () {
      if (!this.ctx) this.init();
      if (!this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      var ctx = this.ctx;
      var gain = ctx.createGain();
      gain.gain.value = 0;
      gain.connect(ctx.destination);
      var filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 220;
      filter.Q.value = 0.7;
      filter.connect(gain);
      var osc1 = ctx.createOscillator();
      osc1.type = 'sine';
      osc1.frequency.value = 108;
      var g1 = ctx.createGain();
      g1.gain.value = 0.35;
      osc1.connect(g1);
      g1.connect(filter);
      osc1.start();
      var osc2 = ctx.createOscillator();
      osc2.type = 'sine';
      osc2.frequency.value = 108.7;
      var g2 = ctx.createGain();
      g2.gain.value = 0.28;
      osc2.connect(g2);
      g2.connect(filter);
      osc2.start();
      gain.gain.linearRampToValueAtTime(0.085, ctx.currentTime + 3);
      this.drone = { osc1: osc1, osc2: osc2, gain: gain, filter: filter };
    },
    stopDrone: function () {
      if (!this.drone) return;
      var d = this.drone;
      if (d.gain && this.ctx) d.gain.gain.linearRampToValueAtTime(0, this.ctx.currentTime + 1.2);
      setTimeout(function () {
        try { d.osc1.stop(); d.osc2.stop(); } catch (e) { /* ignore */ }
      }, 1400);
      this.drone = null;
    },
    chime: function (freqA, freqB, dur, vol) {
      if (!this.on || !this.ctx) return;
      if (this.ctx.state === 'suspended') this.ctx.resume();
      var ctx = this.ctx;
      var t = ctx.currentTime;
      var osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freqA, t);
      osc.frequency.exponentialRampToValueAtTime(freqB, t + dur * 0.55);
      var g = ctx.createGain();
      g.gain.setValueAtTime(0, t);
      g.gain.linearRampToValueAtTime(vol, t + 0.05);
      g.gain.exponentialRampToValueAtTime(0.001, t + dur);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(t);
      osc.stop(t + dur + 0.1);
    }
  };

  function toggleAudio() {
    var btn = $('audio-btn');
    if (global.KYAudio) {
      global.KYAudio.setChapter(S.ch);
      var on = global.KYAudio.toggle();
      S.audioOn = !!on;
      if (btn) {
        btn.classList.toggle('on', !!on);
        btn.textContent = on ? 'Audio ●' : 'Audio ○';
      }
      return;
    }
    Audio_.init();
    if (Audio_.on) {
      Audio_.stopDrone();
      Audio_.on = false;
      S.audioOn = false;
      if (btn) {
        btn.classList.remove('on');
        btn.textContent = 'Audio ○';
      }
    } else {
      Audio_.startDrone();
      Audio_.on = true;
      S.audioOn = true;
      if (btn) {
        btn.classList.add('on');
        btn.textContent = 'Audio ●';
      }
    }
  }

  function syncAudioButton() {
    var btn = $('audio-btn');
    if (!btn) return;
    var on = !!S.audioOn;
    btn.classList.toggle('on', on);
    btn.textContent = on ? 'Audio ●' : 'Audio ○';
  }

  var audioArmed = false;
  function armAudioOnGesture() {
    if (audioArmed) return;
    audioArmed = true;
    if (!S.audioOn) return;
    var start = function () {
      if (global.KYAudio && !global.KYAudio.on) {
        try {
          global.KYAudio.setChapter(S.ch);
          global.KYAudio.start();
        } catch (e) { /* ignore */ }
      }
      document.removeEventListener('pointerdown', start);
      document.removeEventListener('keydown', start);
    };
    document.addEventListener('pointerdown', start);
    document.addEventListener('keydown', start);
  }

  function audioOnChoice(c, ev) {
    if (!global.KYAudio || !global.KYAudio.on) return;
    var neg = false;
    var fx = (c && c.fx) || {};
    for (var k in fx) {
      if (Object.prototype.hasOwnProperty.call(fx, k) && fx[k] < 0) { neg = true; break; }
    }
    global.KYAudio.chime(neg ? 'negative' : 'positive');
  }

  function audioOnReflect() {
    if (global.KYAudio && global.KYAudio.on) global.KYAudio.chime('reflect');
    else Audio_.chime(396, 528, 1.0, 0.06);
  }

  /* ─────────────────────────────────────────────────────────────────────
     TOAST
     ───────────────────────────────────────────────────────────────────── */
  var toastTimer = null;
  function toast(msg) {
    var el = $('toast');
    if (!el) return;
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { el.classList.remove('show'); }, 2200);
  }

  /* ─────────────────────────────────────────────────────────────────────
     DEBUG
     ───────────────────────────────────────────────────────────────────── */
  function openDebug() {
    var panel = $('debug');
    var content = $('debug-content');
    var v = validateScenes();
    var html = '<div class="stats">' +
      '<div>Scenes total: ' + v.total + '</div>' +
      '<div>Reachable: ' + v.reachable + '</div>' +
      '<div>Errors: ' + v.errors.length + '</div>' +
      '<div>Warnings: ' + v.warnings.length + '</div>' +
      (v.errors.length ? '<div style="color:#f87171;margin-top:8px">' + v.errors.join('<br>') + '</div>' : '') +
      '</div>';
    for (var key in SCENES) {
      if (!Object.prototype.hasOwnProperty.call(SCENES, key)) continue;
      var cls = key === S.scene ? 'current' : '';
      html += '<button class="scene-btn ' + cls + '" onclick="KY.jumpToScene(\'' + key + '\')">' +
        key + ' · ' + esc(SCENES[key].title) + '</button>';
    }
    content.innerHTML = html;
    panel.classList.add('show');
  }

  function closeDebug() {
    var panel = $('debug');
    if (panel) panel.classList.remove('show');
  }

  function jumpToScene(key) {
    if (!SCENES[key]) return;
    closeDebug();
    var end = $('end');
    if (end) end.classList.remove('show');
    var main = $('main');
    if (main) main.style.display = 'flex';
    S.scene = key;
    S.ch = SCENES[key].ch || S.ch;
    render();
  }

  /* ─────────────────────────────────────────────────────────────────────
     CODEX + LESSONS
     ───────────────────────────────────────────────────────────────────── */
  function checkAchievements() {
    var list = global.KY_ACHIEVEMENTS || [];
    if (!list.length) return;
    for (var i = 0; i < list.length; i++) {
      var a = list[i];
      if (S.achievements.indexOf(a.id) !== -1) continue;
      if (a.cond && a.cond(S)) {
        S.achievements.push(a.id);
        toast('◆ ' + a.title);
      }
    }
  }

  function unlockLesson(lesson) {
    if (!lesson || !lesson.term) return;
    if (S.lessonsUnlocked.indexOf(lesson.term) === -1) {
      S.lessonsUnlocked.push(lesson.term);
    }
  }

  var codexTab = 'glossary';

  var CODEX_TABS = [
    { id: 'glossary', label: 'Glossary' },
    { id: 'verses', label: 'Verses' },
    { id: 'stories', label: 'Stories' },
    { id: 'practices', label: 'Practices' },
    { id: 'commentary', label: 'Field Notes' }
  ];

  function openCodex(tab) {
    if (tab) codexTab = tab;
    var layer = $('codex-modal');
    var tabsEl = $('codex-tabs');
    var content = $('codex-content');

    if (tabsEl) {
      tabsEl.innerHTML = CODEX_TABS.map(function (t) {
        return '<button class="codex-tab ' + (t.id === codexTab ? 'on' : '') + '" onclick="KY.openCodex(\'' + t.id + '\')">' + t.label + '</button>';
      }).join('');
    }

    content.innerHTML = renderCodexTab(codexTab);
    layer.classList.add('show');
  }

  function renderCodexTab(tab) {
    if (tab === 'verses') return renderVerses();
    if (tab === 'stories') return renderStories();
    if (tab === 'practices') return renderPractices();
    if (tab === 'commentary') return renderCommentary();
    return renderGlossary();
  }

  function renderGlossary() {
    var codex = global.KY_CODEX || [];
    var html = '<h2>Codex</h2>' +
      '<div class="codex-sub">The words the field speaks. Unlocked as you listen.</div>';
    for (var i = 0; i < codex.length; i++) {
      var e = codex[i];
      var unlocked = S.lessonsUnlocked.indexOf(e.term) !== -1 || e.always;
      html += '<div class="codex-entry ' + (unlocked ? '' : 'locked') + '">' +
        '<div class="term">' + esc(e.term) + '</div>' +
        '<div class="sanskrit">' + esc(e.sanskrit || '') + '</div>' +
        '<div class="def">' + (unlocked ? esc(e.def) : 'Not yet seen on the field.') + '</div>' +
        '</div>';
    }
    return html;
  }

  function renderVerses() {
    var list = global.KY_VERSE_READER || [];
    var html = '<h2>Verse Reader</h2>' +
      '<div class="codex-sub">' + list.length + ' verses from the field, each with a field note.</div>';
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      html += '<div class="codex-entry">' +
        '<div class="term">' + esc(v.key) + '</div>' +
        '<div class="verse-dev">' + esc(v.devanagari).replace(/\n/g, '<br>') + '</div>' +
        '<div class="verse-iast">' + esc(v.iast).replace(/\n/g, '<br>') + '</div>' +
        '<div class="def"><em>' + esc(v.translation) + '</em></div>' +
        '<div class="def" style="margin-top:8px;opacity:.85">' + esc(v.note) + '</div>' +
        '</div>';
    }
    return html;
  }

  function renderStories() {
    var list = global.KY_VIGNETTES || [];
    var html = '<h2>Stories of the Field</h2>' +
      '<div class="codex-sub">' + list.length + ' stories the teaching keeps telling.</div>';
    for (var i = 0; i < list.length; i++) {
      var v = list[i];
      html += '<div class="codex-entry">' +
        '<div class="term">' + esc(v.title) + '</div>' +
        '<div class="def">' + esc(v.body).replace(/\n/g, '<br>') + '</div>' +
        '</div>';
    }
    return html;
  }

  function renderPractices() {
    var list = global.KY_PRACTICES || [];
    var prompts = global.KY_PROMPTS || [];
    var html = '<h2>Field Practices</h2>' +
      '<div class="codex-sub">' + list.length + ' small practices, each tied to a chapter.</div>';
    for (var i = 0; i < list.length; i++) {
      var p = list[i];
      html += '<div class="codex-entry">' +
        '<div class="term">' + esc(p.name) + ' <span style="font-size:10px;color:#9a917f">· Ch ' + p.chapter + ' · ' + p.minutes + ' min</span></div>' +
        '<div class="def"><strong>How.</strong> ' + esc(p.how) + '</div>' +
        '<div class="def" style="margin-top:6px;opacity:.8"><em>' + esc(p.why) + '</em></div>' +
        '</div>';
    }
    html += '<h2 style="margin-top:26px">Journal Prompts</h2>' +
      '<div class="codex-sub">' + prompts.length + ' prompts for the reflection panels.</div>';
    for (var j = 0; j < prompts.length; j++) {
      html += '<div class="codex-entry">' +
        '<div class="term" style="font-size:13px">Ch ' + prompts[j].chapter + '</div>' +
        '<div class="def">' + esc(prompts[j].p) + '</div>' +
        '</div>';
    }
    return html;
  }

  function renderCommentary() {
    var list = (global.KY_COMMENTARY || [])
      .concat(global.KY_COMMENTARY_II || [])
      .concat(global.KY_COMMENTARY_III || []);
    var html = '<h2>Field Notes</h2>' +
      '<div class="codex-sub">' + list.length + ' essays on the teaching.</div>';
    for (var i = 0; i < list.length; i++) {
      var c = list[i];
      html += '<div class="codex-entry">' +
        '<div class="term">' + esc(c.title) + '</div>' +
        '<div class="def">' + esc(c.body).replace(/\n/g, '<br>') + '</div>' +
        '</div>';
    }
    return html;
  }

  function closeCodex() {
    var layer = $('codex-modal');
    if (layer) layer.classList.remove('show');
  }

  /* ─────────────────────────────────────────────────────────────────────
     MOBILE DRAWER
     ───────────────────────────────────────────────────────────────────── */
  function toggleDrawer() {
    var side = $('side');
    if (side) side.classList.toggle('open');
  }

  /* ─────────────────────────────────────────────────────────────────────
     START / BOOT
     ───────────────────────────────────────────────────────────────────── */
  function refreshStartScreen() {
    var save = loadRaw();
    var cont = $('continue-btn');
    var meta = $('start-meta');
    if (save && save.scene) {
      if (cont) cont.style.display = 'inline-block';
      var chName = (CHAPTERS[save.ch] && CHAPTERS[save.ch].name) || 'the field';
      var done = (save.completedChapters || []).length;
      if (meta) {
        meta.textContent = 'Saved path · ' + chName + ' · ' + done + ' / ' + CHAPTER_ORDER.length + ' chapters complete';
      }
    } else {
      if (cont) cont.style.display = 'none';
      if (meta) meta.textContent = sceneCount() + ' scenes · 6 chapters';
    }
  }

  function startGame() {
    $('start').style.display = 'none';
    S.startedAt = S.startedAt || Date.now();
    render();
    renderStatePanel();
    renderGunaPanel();
    renderTrace();
    updateChapterBar();
  }

  function continueGame() {
    var save = loadRaw();
    if (!save) {
      startGame();
      return;
    }
    $('start').style.display = 'none';
    loadGame();
  }

  /* ─────────────────────────────────────────────────────────────────────
     KEYBOARD
     ───────────────────────────────────────────────────────────────────── */
  function onKeyDown(e) {
    if (e.key === ' ' && typing) {
      e.preventDefault();
      skipTyping();
      return;
    }
    if (e.key === 'Escape') {
      closeDebug();
      closeCodex();
      return;
    }
    if (e.key >= '1' && e.key <= '4') {
      var idx = Number(e.key) - 1;
      var choices = document.querySelectorAll('#choices .choice');
      if (choices && choices[idx]) {
        e.preventDefault();
        choices[idx].click();
      }
    }
  }

  function onWindowClick(e) {
    if (e.target && e.target.closest && e.target.closest('#text')) skipTyping();
  }

  /* ─────────────────────────────────────────────────────────────────────
     BOOT
     ───────────────────────────────────────────────────────────────────── */
  function boot() {
    if (BOOTED) return;
    BOOTED = true;

    document.addEventListener('keydown', onKeyDown);
    document.addEventListener('click', onWindowClick);

    if (global.KYFX) {
      try { global.KYFX.init(); } catch (e) { /* ignore */ }
      syncAtmosphere();
    }

    var hb = $('hints-btn');
    if (hb) {
      hb.classList.toggle('off', !S.showHints);
      hb.textContent = S.showHints ? 'Hints ●' : 'Hints ○';
    }

    refreshStartScreen();
    updateChapterBar();
    updateJourney();
    syncAudioButton();
    armAudioOnGesture();

    var v = validateScenes();
    if (v.errors.length) {
      console.warn('Karma Yoga validator: ' + v.errors.length + ' error(s):');
      v.errors.slice(0, 40).forEach(function (e) { console.warn('  ' + e); });
    } else {
      console.log('Karma Yoga: ' + v.total + ' scenes, ' + v.reachable + ' reachable, 0 errors.');
    }
  }

  /* ─────────────────────────────────────────────────────────────────────
     PUBLIC API
     ───────────────────────────────────────────────────────────────────── */
  global.KY = {
    addScenes: addScenes,
    boot: boot,
    startGame: startGame,
    continueGame: continueGame,
    render: render,
    makeChoice: makeChoice,
    saveGame: save,
    loadGame: loadGame,
    saveReflection: saveReflection,
    resetGame: resetGame,
    replayChapter: replayChapter,
    continueToNextChapter: continueToNextChapter,
    advanceChapter: advanceChapter,
    shareEnding: shareEnding,
    exportPlainText: exportPlainText,
    toggleAudio: toggleAudio,
    toggleHints: toggleHints,
    updateJourney: updateJourney,
    syncAtmosphere: syncAtmosphere,
    toggleDrawer: toggleDrawer,
    openDebug: openDebug,
    closeDebug: closeDebug,
    jumpToScene: jumpToScene,
    openCodex: openCodex,
    closeCodex: closeCodex,
    beginChapterIntro: beginChapterIntro,
    validate: validateScenes,
    state: function () { return S; },
    scenes: function () { return SCENES; },
    chapters: CHAPTERS,
    dims: DIMS,
    labels: LABELS,
    colors: COLORS
  };

  global.validateScenes = validateScenes;
})(window);
