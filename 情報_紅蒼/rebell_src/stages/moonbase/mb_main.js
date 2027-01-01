// 第5章の外伝「月の裏側」: 進行係。読みこみ →（つづきから／はじめから）→ 遊ぶ → 結果 → REBELL へ知らせる（postMessage）
//   アドレスの合図: #touch・#mute（ハイフンでつなぐ）。確かめ用: ?at=部屋 ?pow=kar ?seed=数 ?mute=1
//   親（REBELL）との知らせ: 送る = { type:'rebell-tsukiura', event:'result' | 'clear' | 'quit' | 'title' | 'mute' }、受ける = event:'mute'
//   window.__mb = 確かめ用の口。manual = true のあいだは、__mb.tick(n) で 1 コマずつ進める
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, doc = document, clamp = R.clamp;
  var TYPE = 'rebell-tsukiura', STEP = 1000 / 60, EMB = window.parent !== window, TAG = window.location.hash.slice(1).split('-'), Q = {};
  window.location.search.replace(/[?&]([^=&]+)=?([^&]*)/g, function (_, k, v) { Q[k] = decodeURIComponent(v) || '1'; });
  function tag(n) { return TAG.indexOf(n) >= 0; }
  var scr = doc.getElementById('screen'), F = scr.getContext('2d', { alpha: false }), errs = [], bad = 0, last = 0, acc = 0, busy = 0, jobs = [], jobN = 1, boot = true, D = { manual: false }, sent = [], muted = tag('mute') || Q.mute === '1';
  MB.F = F; MB.IM = {}; MB.Q = Q; MB.emb = EMB; MB.jobs = jobs; MB.errs = errs;

  // ---- 知らせ ----
  function post(ev, d) { var m = { type: TYPE, event: ev }, k; for (k in d || {}) m[k] = d[k]; sent.push(m); if (EMB) { try { window.parent.postMessage(m, '*'); } catch (e) { } } return m; }
  function slim(r) { return { rank: r.rank, time: r.time, dmg: r.dmg, retry: r.retry, find: r.find }; }
  MB.tell = function (ev, res) { if (ev === 'result') post('result', slim(res)); };
  MB.leave = function (ev) { MB.hush(); post(ev, ev === 'clear' && MB.res ? slim(MB.res) : null); if (!EMB) window.location.href = 'index.html'; };
  MB.hush = function () { if (MB.playSong) MB.playSong(null); if (R.heat) R.heat(0); };
  // ---- 音（M キー・本体からの引きつぎ）----
  MB.muted = function () { return muted; };
  function setMute(b, tell) {
    muted = b; try { window.REBELL_AUDIO.setMuted(b); } catch (e) { } if (MB.muteSong) MB.muteSong(b);
    if (tell) { MB.note = { s: b ? '音：オフ' : '音：オン', t: 0 }; post('mute', { muted: b }); }
  }
  // ---- 絵の読みこみ ----
  MB.pic = function (name, src, fn) {
    var im = new Image(); busy++;
    im.onload = function () { MB.IM[name] = im; if (fn) { try { fn(im); } catch (e) { fail(e); } } busy--; };
    im.onerror = function () { errs.push('絵を読めませんでした: ' + name); busy--; }; im.src = src; return im;
  };
  MB.hold = function (n) { busy += n; };

  // ---- えらぶ所（題・ポーズ・たしかめ）: MB.menu = { kind, items: [{ s, fn, sub }], sel, t }。絵は mb_hud.js ----
  var ptr = null;
  MB.open = function (kind, items, o) { MB.menu = { kind: kind, items: items, sel: o && o.sel || 0, t: 0, back: o && o.back, title: o && o.title }; };
  MB.shut = function () { MB.menu = null; };
  function menuStep() {
    var m = MB.menu, n, i, b, hit = -1; if (!m) return; m.t++; n = m.items.length;
    if (ptr) { for (i = 0; i < n; i++) { b = m.items[i].box; if (b && ptr.x >= b[0] - 8 && ptr.x <= b[0] + b[2] + 8 && ptr.y >= b[1] - 6 && ptr.y <= b[1] + b[3] + 6) hit = i; } I.hit.ok = false; ptr = null; if (hit < 0) return; m.sel = hit; if (m.t > 14) pick(m, hit); return; }      // 出てすぐの札は、まだ押せない（2 回つづけてさわったとき、次の札まで押さないように）
    if (I.hit.up || I.hit.left || (I.usePad && I.hit.potion)) { m.sel = (m.sel + n - 1) % n; R.snd('select'); } else if (I.hit.down || I.hit.right || (I.usePad && I.hit.crystal)) { m.sel = (m.sel + 1) % n; R.snd('select'); }      // パッドの十字の上下は、遊びでは薬とクリスタル。えらぶ所では上下に使う
    if (I.hit.pause) { if (m.back) { R.snd('select'); m.back(); } return; }
    if (m.t > 8 && (I.hit.ok || I.hit.attack || (I.hit.jump && I.usePad) || I.hit.jump)) pick(m, m.sel);
  }
  function pick(m, i) { R.snd('start'); m.items[i].fn(m.items[i]); }
  // ポーズ
  MB.pause = function () {
    if (MB.mode !== 'play') return; if (MB.trans) { D.wantPause = true; return; } MB.mode = 'pause'; MB.page = 'map'; R.snd('select'); if (MB.duckSong) MB.duckSong(true); I.releaseTouch(); top(0);
  };
  function resume() { MB.shut(); MB.mode = 'play'; if (MB.duckSong) MB.duckSong(false); I.clearHits(); }
  function top(sel) {
    MB.page = 'map';
    MB.open('pause', [{ s: 'つづける', fn: resume }, { s: '操作とこつ', fn: function () { MB.page = 'keys'; MB.open('keys', [{ s: 'もどる', fn: function () { top(1); } }], { back: function () { top(1); } }); } },
      { s: '灯からやり直す', fn: function () { ask('さいごの灯から やり直しますか？', '（拾った物は、そのまま残ります）', function () { MB.shut(); if (MB.duckSong) MB.duckSong(false); MB.retry(); }, 2); } },
      { s: 'マップへもどる', fn: function () { ask('REBELL の マップへ もどりますか？', '（さいごの灯から つづけられます）', function () { MB.save(); MB.leave('quit'); }, 3); } },
      { s: 'タイトルに戻る', fn: function () { ask('タイトルに 戻りますか？', '（さいごの灯から つづけられます）', function () { MB.save(); MB.leave('title'); }, 4); } }], { sel: sel, back: resume });
  }
  function ask(t, sub, yes, from) { MB.open('ask', [{ s: 'やめておく', fn: function () { top(from); } }, { s: 'はい', fn: yes }], { back: function () { top(from); }, title: [t, sub] }); }
  MB.askTitle = function () { MB.mode = 'pause'; MB.page = 'map'; MB.open('ask', [{ s: 'やり直す', fn: function () { MB.shut(); R.snd('start'); MB.retry(); } }, { s: 'マップへもどる', fn: function () { MB.leave('quit'); } }], { title: ['二人とも、倒れた', '（さいごの灯から つづけられます）'] }); };
  // 結果のあと
  function rankStep() { MB.rankT++; if (MB.rankT > 130 && (I.hit.ok || I.hit.attack || I.hit.jump)) { R.snd('start'); MB.mode = 'end'; MB.leave('clear'); } }
  MB.menuStep = function (m) { if (m === 'pause' || m === 'title') menuStep(); else if (m === 'rank') rankStep(); };
  // パッドの十字の上（ふだんは薬）。「つかう」の札が出ているあいだだけ、つかう になる
  MB.upPad = function () {
    var L = navigator.getGamepads ? navigator.getGamepads() : [], i, p, on = false, was = D.upWas;
    for (i = 0; i < L.length; i++) { p = L[i]; if (p && p.buttons && p.buttons[12] && p.buttons[12].pressed) on = true; }
    D.upWas = on; return on && !was;
  };

  // ---- 指・マウス ----
  function at(e) { var r = scr.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1) * 1920, y: (e.clientY - r.top) / (r.height || 1) * 1080 }; }
  scr.addEventListener('pointerdown', function (e) { ptr = at(e); try { scr.focus({ preventScroll: true }); } catch (er) { } });
  scr.addEventListener('pointermove', function (e) {      // えらぶ所では、マウスを乗せた項目に合わせる
    var m = MB.menu, q, i, b; if (!m || e.pointerType === 'touch') return; q = at(e);
    for (i = 0; i < m.items.length; i++) { b = m.items[i].box; if (b && q.x >= b[0] && q.x <= b[0] + b[2] && q.y >= b[1] && q.y <= b[1] + b[3]) m.sel = i; }
  });
  function tapUse() {      // 遊んでいる間に「つかう」の札をさわった
    var u = MB.useBox; if (!ptr) return; if (MB.mode === 'play' && u && MB.near && ptr.x > u[0] - 20 && ptr.x < u[0] + u[2] + 20 && ptr.y > u[1] - 24 && ptr.y < u[1] + u[3] + 24) I.hit.up = true; if (!MB.menu) ptr = null;
  }
  var touchQ = '';
  function touchMode() {      // 指のボタン: 会話と読み物では Ⅱ だけ、題・場面・ポーズでは出さない
    var m = MB.mode, q = boot || m === 'title' || m === 'pause' || m === 'scene' || m === 'rank' || m === 'end' || m === 'over' ? 'none' : m === 'play' ? '' : 'quiet', b; if (q !== touchQ) {
      touchQ = q; b = doc.getElementById('touch'); b.classList.toggle('quiet', q === 'quiet'); b.classList.toggle('none', q === 'none'); if (q) I.releaseTouch();
    }
    b = doc.querySelector('#touch button[data-act="up"]'); if (b) b.classList.toggle('use', !!(MB.near && m === 'play'));
  }

  // ---- 1 コマ ----
  function one() {
    I.poll(); if (MB.pilot) MB.pilot(I);
    if (I.hit.mute) setMute(!muted, true);
    if (MB.note && ++MB.note.t > 90) MB.note = null;
    if (boot) return load();
    tapUse(); MB.step(); if (D.wantPause && !MB.trans) { D.wantPause = false; MB.pause(); } R.Feel.frame(); if (MB.viewStep) MB.viewStep(); touchMode();
  }
  function load() {
    var t0 = clock(); while (jobs.length && !busy && clock() - t0 < 14) { jobs.shift()(); }
    if (!jobs.length && !busy) { boot = false; begin(); }
  }
  function draw() {
    if (boot) { MB.drawLoad ? MB.drawLoad(F, 1 - (jobs.length + busy) / Math.max(1, jobN + busy)) : 0; return; }
    MB.draw(F);
  }
  function tick(ms) {
    var dt = Math.min(ms, 100), n = 0; if (Math.abs(dt - STEP) < 1.7) dt = STEP; acc += dt;
    try {
      while (acc >= STEP - 0.01 && n < 5) { acc -= STEP; n++; one(); } if (n >= 5) acc = 0;
      if (n) draw(); bad = Math.max(0, bad - 0.02);
    } catch (e) { fail(e); }
  }
  function fail(e) {
    errs.push(String(e && e.stack || e).slice(0, 500)); if (errs.length > 20) errs.shift(); if (window.console) console.error(e);
    bad++; if (bad > 12 && !D.manual) broken();
  }
  function broken() {      // 直らないときは、読みこみなおしてもらう
    D.dead = true; F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.fillStyle = '#0a0818'; F.fillRect(0, 0, scr.width, scr.height);
    F.fillStyle = '#fff'; F.textAlign = 'center'; F.font = Math.round(scr.width / 40) + 'px sans-serif'; F.fillText('ごめんなさい。うまく動かなくなりました', scr.width / 2, scr.height * 0.44); F.font = Math.round(scr.width / 60) + 'px sans-serif'; F.fillText('ページを読みこみなおすと、さいごの灯から つづけられます', scr.width / 2, scr.height * 0.53);
  }
  function clock() { return window.performance ? performance.now() : Date.now(); }
  // 重いときは、画面の細かさを少しずつ下げる（遊びの中身には関係しない）
  var slow = 16.7, slowN = 0;
  function pace(ms) { if (D.manual || doc.hidden || boot || ms > 200) return; slow += (ms - slow) * 0.05; if (++slowN < 100) return; if (slow > 23 && MB.quality < 3) { MB.quality++; slowN = 20; slow = 16.7; } }
  function frame(now) { window.requestAnimationFrame(frame); if (D.manual || D.dead) { last = 0; return; } var ms = last ? now - last : STEP; last = now; tick(ms); pace(ms); }

  // ---- はじまり ----
  function begin() {
    var P = MB.load(), s = Q.at, i;
    if (Q.seed) MB.seed = +Q.seed;
    if (s && MB.ROOMS[s]) {      // 確かめ用: 好きな部屋から（この遊びは保存しない = 自分の「つづき」を消さない）
      MB.noSave = true;
      P = MB.fresh(); for (i = 0; i < (Q.pow || '').length; i++) P.pow[Q.pow[i]] = 1; Object.keys(MB.TALK).concat(Object.keys(MB.SAY)).forEach(function (k) { P.told[k] = 1; }); MB.begin(P); G.state = 'play'; MB.enter(s, Q.door || (MB.lampOf(s) ? 'lamp' : Object.keys(MB.ROOMS[s].doors)[0])); return;
    }
    if (!P) { MB.newGame(); return; }
    MB.P = P; MB.mode = 'title'; G.state = 'title'; if (MB.music) MB.music('moon');
    MB.open('title', [{ s: 'つづきから', sub: MB.ROOMS[P.at].name + (P.done ? '（クリアずみ）' : ''), fn: function () { MB.shut(); MB.song = null; MB.goOn(P); } },
      { s: 'はじめから', fn: function () { MB.open('ask', [{ s: 'やめておく', fn: function () { begin(); } }, { s: 'はじめから', fn: function () { MB.shut(); MB.song = null; MB.newGame(); } }], { title: ['はじめから 遊びますか？', '（いまの途中の記録は 消えます）'], back: function () { begin(); } }); } }]);
  }
  function init() {
    MB.quality = Q.q !== undefined ? +Q.q : 0; setMute(muted, false);
    if (tag('touch')) { I.touchOn = true; doc.getElementById('touch').classList.add('on'); }
    window.addEventListener('contextmenu', function (e) { e.preventDefault(); });
    window.addEventListener('blur', function () { if (MB.mode === 'play' && !MB.pilot && !D.manual && !boot) MB.pause(); });
    doc.addEventListener('visibilitychange', function () { if (doc.hidden && MB.mode === 'play' && !MB.pilot && !D.manual && !boot) MB.pause(); if (MB.hideSong) MB.hideSong(doc.hidden); last = 0; });
    window.addEventListener('message', function (e) { var d = e && e.data; if (!EMB || !e || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted, false); });
    var g0 = R.onGesture; R.onGesture = function () { g0(); if (MB.unlock) MB.unlock(); }; window.addEventListener('touchend', function () { R.onGesture(); }, true);
    jobs.push(function () { busy++; R.loadChars(function () { busy--; }); }, function () { R.buildEnemies(); });
    (window.MB_PICS || []).forEach(function (q) { MB.pic(q[0], q[1]); }); window.MB_PICS = null;
    (window.MB_ENGPICS || []).forEach(function (q) { MB.pic(q[0], q[1], function (im) { R.IMG[q[0]] = im; }); }); window.MB_ENGPICS = null;      // 本編の部品が使う顔（カットイン・紅蒼交錯・倒れたとき・操作の説明）
    if (MB.prep) MB.prep.forEach(function (f) { jobs.push(f); }); jobN = jobs.length;
    window.requestAnimationFrame(frame);
  }
  window.__mb = D; D.MB = MB; D.R = R; D.G = G; D.errs = errs; D.sent = sent; D.isBoot = function () { return boot; };
  D.tick = function (n, noDraw) { for (var i = 0; i < (n || 1); i++) { try { one(); } catch (e) { fail(e); } } if (!noDraw) try { draw(); } catch (e) { fail(e); } return MB.mode; };
  D.draw = function () { try { draw(); } catch (e) { fail(e); } };
  D.jump = function (id, at, pow) { var P = MB.fresh(), i; for (i = 0; i < (pow || '').length; i++) P.pow[pow[i]] = 1; Object.keys(MB.TALK).concat(Object.keys(MB.SAY)).forEach(function (k) { P.told[k] = 1; }); MB.menu = null; MB.begin(P); G.state = 'play'; MB.enter(id, at || (MB.lampOf(id) ? 'lamp' : Object.keys(MB.ROOMS[id].doors)[0])); };
  if (doc.readyState === 'loading') doc.addEventListener('DOMContentLoaded', init); else init();
})();
