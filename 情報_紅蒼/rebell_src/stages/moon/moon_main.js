// 志布志「紅い月へ」: 進行係。読みこみ → （つづきから）→ 場面・区間・分かれ道 → 結果 → REBELL へ知らせる（postMessage）
//   アドレスの合図: #touch・#met（千鶴が名乗っている）・#mute（ハイフンでつなぐ）。確かめ用: ?at=区間名 ?seed=数 ?mute=1 ?fast=1（会話を早送り）
//   親（REBELL）との知らせ: 送る = { type:'rebell-moon', event:'result' | 'clear' | 'quit' | 'title' | 'mute' }、受ける = event:'mute'
//   window.__moon = 確かめ用の口。M.pilot = fn(S) を入れると、操作の代わりに使う（自動操縦）
(function (root) {
  'use strict';
  var M = root.MOON, doc = root.document, G = M.gl, W = M.scene, TYPE = 'rebell-moon', KEY = 'rebell_moon1', OPT = 'rebell_moon_opt1', STEP = 1 / 60;
  var Q = {}, TAG = root.location.hash.slice(1).split('-'); root.location.search.replace(/[?&]([^=&]+)=?([^&]*)/g, function (_, k, v) { Q[k] = v || '1'; });
  function tag(n) { return TAG.indexOf(n) >= 0; }
  var EMB = root.parent !== root, MET = tag('met') || Q.met === '1', cv = doc.getElementById('cv'), opt = { inv: 0, mu: 0.8, se: 0.8 };
  function store(k, v) { try { if (v === undefined) return root.localStorage.getItem(k); if (v === '') root.localStorage.removeItem(k); else root.localStorage.setItem(k, v); } catch (e) { } return null; }
  try { var o0 = JSON.parse(store(OPT) || '{}'); ['inv', 'mu', 'se'].forEach(function (k) { if (typeof o0[k] === 'number' && o0[k] >= 0 && o0[k] <= 1) opt[k] = o0[k]; }); } catch (e) { }
  function keepOpt() { store(OPT, JSON.stringify(opt)); }
  var I = M.newInput({ inv: opt.inv }), A = M.newAudio ? M.newAudio({ mu: opt.mu, se: opt.se, mute: tag('mute') || Q.mute === '1' }) : null;
  function au(f) { if (!A) return undefined; try { return A[f].apply(A, Array.prototype.slice.call(arguments, 1)); } catch (e) { return undefined; } }
  if (tag('touch')) I.touchMode(true);
  var H = M.newHud(doc.getElementById('ui'), { input: I, sfx: function (n) { au('sfx', n); } });
  var F = M.newFlow({ met: MET, load: function () { return store(KEY); }, save: function (t) { store(KEY, t); } });
  var mode = 'boot', S = null, acc = 0, last = 0, wait = 0, waitFn = null, jobs = [], jobN = 0, jobFn = null, fade = { v: 1, to: 1, sp: 2, c: [0, 0, 0] }, slow = 0, slowN = 0, bad = 0, sent = null, errs = [], view = 1, still = 0;
  function post(ev, d) { var m = { type: TYPE, event: ev }, k; for (k in d || {}) m[k] = d[k]; if (EMB) { try { root.parent.postMessage(m, '*'); } catch (e) { } } return m; }
  function fadeTo(v, sec, c) { fade.to = v; fade.sp = 1 / Math.max(0.01, sec); if (c) fade.c = c; }
  function after(sec, fn) { wait = sec; waitFn = fn; }

  // ---------------------------------------------------------------- 用意（1 コマに 1 つずつ進めて、画面を止めない）
  function need(id, text, fn) { var a = W.prep(id); if (jobs.length) a = jobs.concat(a); jobs = a; jobN = Math.max(1, a.length); jobFn = fn; mode = 'load'; if (a.length) { H.end(); H.load(0, text); } else run(); }
  function run() { var f = jobFn; jobFn = null; H.load(null); f(); }
  function ahead() { var nx = { scene: { port: 'port', core: 'core', home1: 'space', home2: 'home', home3: 'home' } }, n = F.node, id = n.k === 'scene' ? nx.scene[n.id] : n.k === 'route' ? 'fork' : n.k === 'play' ? n.id : null; if (id && !jobs.length) jobs = W.prep(id); }      // 次の区間を、区切りの画面のあいだに用意しておく

  // ---------------------------------------------------------------- 進む
  function enter() { var n = F.node; H.close(); if (n.k === 'scene') scene(n.id); else if (n.k === 'play') play(n.id); else if (n.k === 'route') route(); else if (n.k === 'end') end(); }
  function open(id, q) { S = M.newSim(id, F.run, q || { seed: 7 }); W.start(S); acc = 0; }
  var SC = { port: 'port', core: 'core', home1: 'space', home2: 'home', home3: 'home' }, BGM = { port: 'port', core: 'fort', home1: 'home', home2: 'home', home3: 'home' };
  function scene(id) {
    need(SC[id], id === 'port' ? '出発の用意' : '', function () {
      var same = id === 'home3' && S && S.id === 'home'; if (!same) open(SC[id]); if (id === 'core') { M.coreShots(S); view = 0; } else view = 1; if (id === 'home3') S.cue('harbor'); mode = 'scene'; H.end(); fade.v = 1; fadeTo(0, 1.1); au('music', BGM[id]);
      H.story(M.talkFor(id, MET), { ev: function (e) { S.cue(e); if (id === 'home3' && e === 'end') au('sfx', 'cheer'); }, end: function (skipped) {
        if (id === 'port') { if (!skipped) { S.cue('launch'); mode = 'out'; fade.c = [1, 0.92, 0.9]; after(2.3, function () { fadeTo(1, 0.6, [1, 0.92, 0.9]); after(0.7, next); }); return; } fadeTo(1, 0.35, [0, 0, 0]); mode = 'out'; after(0.4, next); return; }
        if (id === 'core') { S.cam = null; S.camStep = null; next(); return; } mode = 'out'; fadeTo(1, id === 'home3' ? 0.01 : 0.7, [0, 0, 0]); if (id === 'home3') { fade.v = fade.to = 0; next(); } else after(0.75, next);
      } });
    });
  }
  function next() { F.done(); enter(); }
  function play(id, again) {
    need(id, (M.SECN[id].no ? '区間 ' + M.SECN[id].no + '　' : '') + M.SECN[id].name, function () {
      var q = F.opts(), warm = id === 'core' && S && S.id === 'core' && !again && S.t === 0; if (Q.seed) q.seed = +Q.seed; if (!warm) open(id, q); else W.start(S); view = 1; mode = 'play'; I.clear(); H.begin(S, M.SECN[id]); if (fade.v < 0.05 && !warm) fade.v = 1; if (id === 'escape') { fade.v = 1; fade.c = [1, 0.75, 0.5]; } fadeTo(0, 0.7); au('music', song(S));
      if (F.losses > 1) H.toast(F.easeText(), 4.5);
    });
  }
  function route() { need('fork', '', function () { open('fork'); mode = 'scene'; view = 1; H.end(); fade.v = 1; fadeTo(0, 0.8); au('music', 'port'); var ok = F.open(); H.story(M.TALK.route.concat(ok ? M.TALK.route_open : M.TALK.route_shut), { end: function () { mode = 'panel'; H.route(F, function (id) { if (!F.pick(id)) return; H.close(); mode = 'out'; fadeTo(1, 0.5, [0, 0, 0]); ahead(); after(0.55, enter); }); } }); }); }
  function end() {
    var r = F.result(); mode = 'panel'; sent = post('result', r); au('sfx', 'rank'); if (!S) { need('home', '', function () { open('home'); S.cue('harbor'); S.cue('end'); mode = 'panel'; fade.v = 1; fadeTo(0, 0.6); }); }
    H.result(r, function (w) { if (w === 'home') { root.location.href = 'index.html'; return; } if (EMB) { H.close(); post('clear', r); mode = 'panel'; H.menu({ h1: 'おかえりなさい', body: function (p) { var e = doc.createElement('p'); e.className = 'nt'; e.textContent = 'REBELL へ もどっています'; p.appendChild(e); }, wait: 2.5, items: [{ t: 'もどる', fn: function () { post('clear', r); } }] }); } else { F.begin(); enter(); } }, EMB);
  }
  // 区間が終わった
  function over() {
    var id = F.node.id, sec = M.SECN[id];
    if (S.over === 'lost') { F.lose(S); mode = 'fall'; au('music', null); au('sfx', 'lost'); after(1.7, function () { H.end(); mode = 'panel'; H.lost(F, function (w) { if (w === 'quit') { quit(); return; } if (w === 'first') F.restart(); H.close(); play(id, true); }); }); return; }
    F.win(S); au('sfx', 'clear'); if (id === 'core' || id === 'escape') { mode = 'out'; fadeTo(1, id === 'core' ? 0.5 : 0.9, id === 'core' ? [1, 0.75, 0.5] : [0, 0, 0]); after(id === 'core' ? 0.55 : 1.0, function () { H.end(); enter(); }); return; }
    mode = 'fall'; fade.c = [0, 0, 0]; after(0.7, function () { H.show(false); mode = 'panel'; var s0 = S; H.cleared(s0, sec, function () { H.close(); mode = 'out'; fadeTo(1, 0.4, [0, 0, 0]); after(0.45, function () { H.end(); enter(); }); }); ahead(); });
  }
  function quit() { post('quit'); if (!EMB) root.location.href = 'index.html'; }

  // ---------------------------------------------------------------- 一時停止
  function pct(v) { return Math.round(v * 100) + '%'; }
  function pause() {
    if (mode !== 'play') return; mode = 'pause'; H.show(false); au('duck', true); au('sfx', 'ok');
    function go() { H.close(); mode = 'play'; last = 0; H.show(true); I.clear(); au('duck', false); }
    function vol(k, name) { function s() { return '◀　' + name + '　' + pct(opt[k]) + '　▶'; } return { t: s(), s: undefined, fn: function () { }, lr: function (d) { opt[k] = M.clamp(Math.round((opt[k] + d * 0.1) * 10) / 10, 0, 1); if (d === 1 && opt[k] === 1 && this.b._full) { opt[k] = 0; this.b._full = 0; } else this.b._full = opt[k] === 1; keepOpt(); au('vol', k, opt[k]); return s(); } }; }
    function menu(sel) {
      H.menu({ h1: '一時停止', h2: (M.SECN[F.node.id].no ? '区間 ' + M.SECN[F.node.id].no + '　' : '') + M.SECN[F.node.id].name, sel: sel || 0, back: go, items: [{ t: 'つづける', fn: go }, { t: '操作のしかた', fn: function () { H.menu({ h1: '操作のしかた', body: H.keys, back: function () { menu(1); }, items: [{ t: 'もどる', fn: function () { menu(1); } }] }); } }, vol('mu', '曲の大きさ'), vol('se', '効果音の大きさ'),
        { t: '◀　上下の操作　' + (I.inv ? '逆' : 'ふつう') + '　▶', fn: function () { }, lr: function () { I.inv = !I.inv; opt.inv = I.inv ? 1 : 0; keepOpt(); return '◀　上下の操作　' + (I.inv ? '逆' : 'ふつう') + '　▶'; } }, { t: 'この区間のはじめから', fn: function () { ask('この区間を はじめから やり直しますか？', function () { H.close(); au('duck', false); F.restart(); play(F.node.id, true); }, function () { menu(5); }); } }, { t: 'やめて REBELL へもどる', s: 'この区間は覚えておきます', fn: function () { ask('REBELL へ もどりますか？', function () { au('duck', false); quit(); }, function () { menu(6); }); } }] });
    }
    menu(0);
  }
  function ask(t, yes, no) { H.menu({ h2: t, h1: '確認', back: no, sel: 1, items: [{ t: 'はい', fn: yes }, { t: 'いいえ', fn: no }] }); }
  H.onPause = pause;
  function setMute(b, tell) { au('mute', b); H.toast(b ? '音：オフ' : '音：オン'); if (tell) post('mute', { muted: b }); }

  // ---------------------------------------------------------------- 毎コマ
  function song(S) { return S.id === 'fleet' && S.act > 1 ? 'fleet' + S.act : { bay: 'bay', run: 'run', fleet: S.solo ? 'fleet3' : 'fleet', belt: 'belt', light: 'light', valley: 'fort', core: 'core', escape: 'escape' }[S.id]; }      // ② は、幕ごとに曲がかわる
  function events() { var i, e; for (i = 0; i < S.ev.length; i++) { e = S.ev[i]; if (e.k === 'act' && mode === 'play') { if (e.n > 1) F.mark(S); au('music', song(S)); } if (e.k === 'reel' && e.s > 0.7 && mode === 'play') still = 0.055; W.event(e, S); if (mode === 'play' || mode === 'fall') H.event(e, S); au('event', e, S); } S.ev.length = 0; }
  function sim(dt) {
    if (still > 0) { still -= dt; return; } acc += dt; var n = 0; while (acc >= STEP - 1e-6 && n < 5) {
      acc -= STEP; n++; if (mode === 'play') { var q = M.pilot ? M.pilot(S) : I.play(); H.used(q); S.step(q); if (S.over) { events(); over(); return; } } else if (S.scene || S.camStep) { if (S.camStep && S.id === 'core') S.camStep(STEP); else S.step({}); }
    } if (n >= 5) acc = 0;
  }
  // 重いときは、3D の細かさを少しずつ下げる（得点や動きには関係しない）
  function pace(ms) { if (Q.q !== undefined || doc.hidden) return; slow += (ms - slow) * 0.06; if (++slowN < 90) return; if (slow > 23.5 && (G.scale > 0.56 || G.q > 0)) { slowN = 30; if (G.scale > 0.72) G.scale = Math.max(0.7, G.scale - 0.15); else if (G.q > 1) G.q = 1; else if (G.scale > 0.56) G.scale = 0.55; else G.q = 0; size(); } }
  function size() { var d = Math.min(root.devicePixelRatio || 1, 2); if (G.ok) G.size(Math.max(2, Math.round(root.innerWidth * d)), Math.max(2, Math.round(root.innerHeight * d))); H.size(); }
  function frame(now) {
    root.requestAnimationFrame(frame); var ms = last ? now - last : 16.7, dt = Math.min(0.1, ms / 1000); last = now; if (Math.abs(dt - STEP) < 0.0017) dt = STEP; tick(dt, ms);
  }
  function tick(dt, ms) {
    I.poll(); if (I.hit('mute')) setMute(!au('muted'), true);
    try {
      if (mode === 'load') { var t0 = clock(); while (jobs.length && clock() - t0 < 14) { jobs.shift()(); H.load(1 - jobs.length / jobN); } if (!jobs.length && jobFn) run(); return; }
      if (jobs.length && (mode === 'panel' || mode === 'out')) jobs.shift()();
      if (fade.v !== fade.to) fade.v = fade.v < fade.to ? Math.min(fade.to, fade.v + dt * fade.sp) : Math.max(fade.to, fade.v - dt * fade.sp); if (waitFn) { wait -= dt; if (wait <= 0) { var f = waitFn; waitFn = null; f(); if (mode === 'load') return; } }
      if (mode === 'play') { if (I.hit('pause')) pause(); } if (mode === 'scene' && H.talking) H.storyStep(dt * (Q.fast ? 6 : 1)); else if (H.panel) H.panelStep(dt); if (!S || mode === 'load') return;
      if (mode !== 'pause') { sim(dt); if (mode === 'load') return; if (mode !== 'play') events(); else events(); } var live = mode === 'play' || mode === 'fall'; if (live) H.play(S, dt); W.draw(S, mode === 'pause' ? 1e-6 : dt, { fade: Math.max(fade.v, mode === 'panel' && !S.scene ? 0.42 : 0), fadeC: fade.v > 0.02 ? fade.c : [0, 0, 0], sound: mode === "play" && !S.over ? au : null, nomarks: !live || !view }); au('frame', S, dt, mode); if (live && ms) pace(ms); bad = 0;
    } catch (e) { errs.push(String(e && e.stack || e).slice(0, 400)); if (errs.length > 20) errs.shift(); if (root.console) root.console.error(e); if (++bad === 12) broken('表示の途中で、うまく動かなくなりました。'); }
  }
  function clock() { return root.performance ? root.performance.now() : Date.now(); }
  function broken(t) { mode = 'broken'; H.load(null); H.end(); H.menu({ h1: 'ごめんなさい', body: function (p) { t.split('\n').concat('進んだ区間は、この端末に覚えてあります。').forEach(function (s) { var e = doc.createElement('p'); e.className = 'nt'; e.textContent = s; p.appendChild(e); }); }, items: [{ t: '読みこみなおす', fn: function () { root.location.reload(); } }, { t: 'REBELL へもどる', fn: quit }] }); }

  // ---------------------------------------------------------------- はじまり
  function start() {
    var s = F.saved(); if (Q.at) { F.jump(Q.at); enter(); return; } if (!s) { F.begin(); enter(); return; }
    mode = 'panel'; H.load(null); H.menu({ h2: '第5章　第6話　志布志', h1: '紅い月へ', items: [{ t: 'つづきから', s: (s.no ? '区間 ' + s.no + '　' : '') + s.name, fn: function () { H.close(); F.resume(); enter(); } }, { t: 'はじめから', fn: function () { H.close(); F.begin(); enter(); } }] });
  }
  function boot() {
    I.bind(root); size(); H.load(0, '星砂号を 起こしています'); root.addEventListener('resize', size); root.addEventListener('orientationchange', size);
    ['pointerdown', 'keydown', 'touchend'].forEach(function (n) { root.addEventListener(n, function (e) { au('unlock'); if (n === 'pointerdown' && e.pointerType === 'touch' && I.mode !== 'touch') I.touchMode(true); }, true); }); I.onMode = function () { H.mode(); }; root.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    root.addEventListener('blur', function () { if (mode === 'play' && !M.pilot) pause(); }); doc.addEventListener('visibilitychange', function () { if (doc.hidden && mode === 'play' && !M.pilot) pause(); au('hidden', doc.hidden); last = 0; });
    root.addEventListener('message', function (e) { var d = e && e.data; if (!EMB || !e || e.source !== root.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted, false); });
    var ok = false; try { ok = G.init(cv); } catch (e) { errs.push(String(e)); } if (!ok) { mode = 'broken'; H.load(null); H.menu({ h1: '3D を表示できません', body: function (p) { ['この端末（ブラウザー）では、このステージの 3D の画面を出せません。', 'ほかのブラウザーか、別の端末で ためしてください。'].forEach(function (s) { var e = doc.createElement('p'); e.className = 'nt'; e.textContent = s; p.appendChild(e); }); }, items: [{ t: 'REBELL へもどる', fn: quit }] }); root.requestAnimationFrame(function menuOnly(n) { root.requestAnimationFrame(menuOnly); I.poll(); H.panelStep(0.016); void n; }); return; }
    if (Q.q !== undefined) G.q = +Q.q; size(); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); broken('画面の表示が、止まりました。'); });
    jobs = H.preload(); jobN = jobs.length; jobFn = start; mode = 'load'; root.requestAnimationFrame(function () { root.requestAnimationFrame(frame); });
  }
  root.__moon = { M: M, F: F, H: H, I: I, A: A, S: function () { return S; }, mode: function () { return mode; }, jump: function (id) { H.close(); H.hush(); waitFn = null; F.jump(id); enter(); }, errs: errs, sent: function () { return sent; }, info: function () { return { mode: mode, node: F.node, t: S ? +S.t.toFixed(1) : 0, sim: S ? S.id : '', hp: S ? Math.round(S.P.hp) : 0, over: S ? S.over : null, page: H.storyAt(), scale: G.scale, q: G.q, ms: +slow.toFixed(1), gpu: +(G.gpu || 0).toFixed(1), fade: +fade.v.toFixed(2), jobs: jobs.length, errs: errs.slice(0, 3), gl: G.err || 0 }; }, pause: pause, tick: tick, opt: opt };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', boot); else boot();
})(typeof window !== 'undefined' ? window : globalThis);
