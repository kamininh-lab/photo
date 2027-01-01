// 進行係：読みこみ・はじめの画面・Unity のできごとを、字と音にする・続きの記録・本体（REBELL）とのやりとり
//   第2章 第4話（指宿）の寄り道「竜宮の海へ」。3D は Unity で作り（rebell_src/unity/ryugu/）、入口は js/90_m_z_ryugu.js、組み立ては tools/make_ryugu.py
(function () {
  'use strict';
  var D = document, R = window.RYUGU, IDS = ['kurenai', 'aoi'], cv = D.getElementById('view'), H, N, SN, api = {};
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; } function bits(m) { var n = 0; for (; m; m >>>= 1) n += m & 1; return n; }

  // ---- 本体（REBELL）とのやりとり：寄り道として開かれているとき（iframe の中）だけ、知らせを送る ----
  var TYPE = 'rebell-ryugu', EMB = window.parent !== window, TAG = location.hash.slice(1).split('-');
  function tag(n) { return TAG.indexOf(n) >= 0; } var BOT = tag('bot');      // bot = 確かめ用の自動の遊び手（会話も、ひとりでに進む）
  function post(ev, x) { var m = { type: TYPE, event: ev, rec: { rank: sv.rec.rank, wishes: bits(sv.rec.wishes), clear: sv.rec.clear, run: !!sv.run } }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function leave(ev, x) { if (EMB) post(ev, x); else location.href = 'index.html'; }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted); });      // 本体のほうで M をおした（送り返さない）
  function setMute(b) { opt.mute = b; if (SN) SN.mute(b); keep(); if (H) H.mark(); }

  // ---- この端末にだけ残す物：設定・続き・ひろった願い ----
  var KO = 'rebell_ryugu_opt1', KS = 'rebell_ryugu1', RANKS = 'DCBAS', opt = { bgm: 0.6, sfx: 0.8, mute: false, cam: 1, flip: false, q: 'auto' }, sv = { rec: { rank: '', points: 0, wishes: 0, clear: false }, run: null };
  function get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } } function put(k, v) { try { localStorage.setItem(k, v); } catch (_) { } }
  function isRun(q) { return q && q.cp >= 1 && q.cp <= 7 && q.cp === Math.floor(q.cp) && typeof q.s === 'string' && /^\d{1,8}(,\d{1,8}){5}$/.test(q.s); }
  try { var a = JSON.parse(get(KO) || '{}'), k; for (k in opt) if (typeof a[k] === typeof opt[k]) opt[k] = a[k]; } catch (_) { }
  try { var b = JSON.parse(get(KS) || '{}'), c = b.rec || {}; if (RANKS.indexOf(c.rank) >= 0) sv.rec.rank = c.rank; sv.rec.points = cl(+c.points || 0, 0, 100); sv.rec.wishes = (+c.wishes || 0) & 0xffffff; sv.rec.clear = !!c.clear; if (isRun(b.run)) sv.run = { cp: b.run.cp, s: b.run.s }; } catch (_) { }
  if (EMB || tag('mute')) opt.mute = tag('mute');      // 消音は、本体に合わせる
  function keep() { put(KO, JSON.stringify(opt)); } function save() { put(KS, JSON.stringify(sv)); }

  // ---- 絵のこまかさ：重いときは、少しずつあらくする ----
  var LV = { k: 1, n: 0, t: 0, ok: 0, ups: 0, fps: 0, skip: 3 };
  function size() { var w = innerWidth, h = innerHeight, d = Math.min(window.devicePixelRatio || 1, opt.q === 'high' ? 2 : 1.5) * (opt.q === 'low' ? 0.60 : opt.q === 'high' ? 1 : LV.k), m = Math.min(1, (opt.q === 'high' ? 2560 : 1920) / (Math.max(w, h) * d)), x = Math.max(320, Math.round(w * d * m / 2) * 2), y = Math.max(180, Math.round(h * d * m / 2) * 2); if (cv.width !== x || cv.height !== y) { cv.width = x; cv.height = y; LV.skip = 1.5; } }
  function pace(dt) { // 2 秒ごとに、なめらかさを見る
    LV.n++; LV.t += dt; if (LV.t < 2) return; var f = LV.fps = LV.n / LV.t; LV.n = LV.t = 0; if (tag('fps')) H.fps(f.toFixed(1) + ' fps  ' + cv.width + '×' + cv.height); if (LV.skip > 0) { LV.skip -= 2; return; } if (opt.q !== 'auto' || st.sc !== 'play' || H.wall || D.hidden) return;
    if (f < 41 && LV.k > 0.5) { LV.k = Math.max(0.5, LV.k * (f < 28 ? 0.76 : 0.87)); LV.ok = 0; size(); } else if (f > 57 && LV.k < 1 && LV.ups < 3 && ++LV.ok >= 6) { LV.k = Math.min(1, LV.k * 1.12); LV.ok = 0; LV.ups++; size(); }
  }

  // ---- 状態。sc = load / title はじめ / play 泳ぐ（会話をふくむ） / result 結果 ----
  var st = { sc: 'load', h: null, feel: ['', ''], lip: null, beat: 0, tide: false, still: false, t: 0, solo: 0, tips: 0, heard: false, pad: 0, pdir: '', wait: 0, res: null, stop: false };
  var tell = R.tell, MUSIC = [-1, 0, 1, 1, 1, -1, -1, -1];      // 続きから始めたときの曲（−1 = 場面のほうで決まる）

  // ================= Unity のできごと =================
  var ON = {
    ready: function () { st.unity = true; open(); },
    talk: function (o) {
      var m = R.MOOD[o.id] || ['', '']; st.feel = m.slice(); N.clear(); H.hint(''); H.talk(o.id, {
        line: function (q, i) { var w = IDS.indexOf(q.who), k; st.feel[w] = R.FEEL[q.who][q.face] || 'normal'; st.lip = { w: w, s: R.speech(q.text.join('\n')), t: 0 }; tell({ c: 'line', id: o.id, n: i }); for (k in q.act || {}) tell({ c: 'act', who: k, id: q.act[k] }); },
        end: function () { st.lip = null; st.feel = ['', '']; tell({ c: 'talked', id: o.id }); }
      });
    },
    chat: function (o) { H.chat(o.id); }, hint: function (o) { H.hint(o.id); st.solo = 0; }, fade: function (o) { H.fade(o.k, o.s); }, ask: function () { N.clear(); H.ask(function (n) { tell({ c: 'chose', n: n }); }); if (BOT) setTimeout(function () { var b = D.querySelectorAll('#ask button')[tag('box1') ? 1 : 0]; if (H.asking() && b) b.click(); }, 2500); },
    zone: function (o) { H.zone(o.n); if (o.n === 4) SN.music(null, false, 2.4); else if (o.n !== 3) SN.music(o.n); if (o.n) SN.play('zone'); },
    sound: function (o) { var k = o.k; if (CUE[k]) CUE[k](); if (k !== 'lamps') SN.play(k); },
    got: function (o) { H.wish(o.id); H.count(o.n, st.fr); st.sh = o.n; SN.play('got'); sv.rec.wishes |= 1 << o.id; save(); }, free: function (o) { st.fr = o.n; H.count(st.sh, o.n); SN.play('friend', o.k); H.say((R.KIND[o.k] || '生き物') + 'が、自由になった'); },
    stroke: function (o) { SN.play('stroke', o.k, o.who, o.n); if (o.k === 2) H.good(); }, swap: function (o) { SN.play('swap', o.k, o.who); if (o.k === 3) H.say('カメが、遠い。もう少しそばで'); else if (o.k === 2 && !st.tide) H.say('ふたりの息が、ぴったり！', 1.7); st.solo = 0; },
    air: function () { SN.play('air'); H.say('岩のくぼみに、空気がのこっていた', 2.2); }, listen: function (o) { st.heard = true; if (H.hinting() === 'listen') H.hint(''); SN.play('listen'); if (!o.n) H.say('ここには、貝の声はないみたい'); },
    ring: function (o) { SN.ring(o.i, o.k); H.chain(o.k, o.n); }, lit: function (o) { SN.lamp(o.n); },
    save: function (o) { if (isRun(o)) { sv.run = { cp: o.cp, s: o.s }; save(); } }, saved: function () { SN.hush(0); },
    feel: function (o) { st.feel = [o.k || '', o.a || '']; },
    result: function (r) { result(r); }
  };
  // 場面の音といっしょに、曲を替える
  var CUE = { dive: function () { SN.music(0, true); }, dark: function () { SN.music(2, true); }, crash: function () { SN.music(null, false, 1.2); }, rescue: function () { SN.music(7, true); }, rumble: function () { SN.music(null, false, 0.9); }, tide: function () { SN.tide(); st.tide = true; st.beat = 0; }, still: function () { st.tide = false; SN.music(null, false, 3); }, look: function () { SN.music(4, true); }, open: function () { SN.music(null, false, 2.4); }, leave: function () { SN.music(null, false, 3); }, rise: function () { SN.music(6, true); } };
  function heard(o) { if (o.e === 'words') { if (st.sc === 'play') H.words(o.p); return; } api.log.push(o); if (api.log.length > 400) api.log.shift(); if (st.sc === 'load' && o.e !== 'ready') return; if (st.sc !== 'play' && !/^(ready|title)$/.test(o.e)) return; if (ON[o.e]) ON[o.e](o); if (o.e === 'hint' && o.id === 'look') CUE.look(); }

  // 毎コマの数。息の少ないときは、音もこもる
  function state(h) { st.h = h; if (st.sc === 'play') H.state(h); }
  function mouth(w) { return st.lip && st.lip.w === w && H.telling() ? st.lip.s.at(st.lip.t) : ''; }

  // ================= 場面 =================
  function pause(b) { if (st.stop === b) return; st.stop = b; tell({ c: 'pause', n: b ? 1 : 0 }); if (st.tide || D.hidden) SN.pause(b); else { SN.pause(D.hidden); SN.hush(b ? 1 : 0); } }
  function title() { st.sc = 'title'; st.tide = false; st.res = null; st.lip = null; st.feel = ['', '']; pause(false); SN.pause(false); tell({ c: 'idle' }); H.fade('', 0.8); H.title({ cp: sv.run ? sv.run.cp : -1, rank: sv.rec.rank, wishes: bits(sv.rec.wishes) }); SN.music(5); }
  function start(n, s) {
    var q = (s || '0,0').split(','); st.sc = 'play'; st.tide = false; st.feel = ['', '']; st.lip = null; st.res = null; st.t = 0; st.solo = 0; st.sh = bits(+q[0]); st.fr = bits(+q[1]); N.clear(); pause(false); SN.pause(false); SN.hush(0); H.open(null); H.clear(); H.mode('play cut'); H.count(st.sh, st.fr); H.fade('', 0.6); SN.play('go'); if (n > 0) { if (MUSIC[n] >= 0) SN.music(MUSIC[n], true); else SN.music(null, false, 0.6); }
    if (BOT) tell({ c: 'auto', n: 3, v: tag('weak') ? 0 : 1, w: tag('box1') ? 1 : 0, who: tag('ina') ? 'aoi' : tag('ink') ? 'kurenai' : '' }); tell({ c: 'start', n: n, s: s || '' });
  }
  function result(r) {
    var first = !sv.rec.clear, m = +String(r.s || '0').split(',')[0] & 0xffffff; st.sc = 'result'; st.tide = false; sv.run = null; sv.rec.wishes |= m; sv.rec.clear = true; if (!sv.rec.rank || RANKS.indexOf(r.rank) > RANKS.indexOf(sv.rec.rank)) sv.rec.rank = r.rank; sv.rec.points = Math.max(sv.rec.points, r.points); save(); st.res = { rank: r.rank, shells: r.shells, friends: r.friends, chain: r.chain, perfects: r.perfects, saved: r.saved, time: r.seconds, box: r.box };
    post('result', { data: st.res }); H.result(r, m, { emb: EMB, first: first }); H.fade('', 1.6);
  }
  function menu() { if (H.wall === 'result' || st.sc === 'load') return; if (H.wall) return act('back'); if (st.sc !== 'play') return; pause(true); SN.play('open_'); H.menu(false); }
  function act(n) {
    if (n === 'resume') { if (sv.run) start(sv.run.cp, sv.run.s); } else if (n === 'begin') { sv.run = null; save(); start(0, ''); } else if (n === 'album') { st.from = H.wall; H.album(sv.rec.wishes); SN.play('ui'); }
    else if (n === 'menu') { if (st.sc === 'title') { H.menu(true); SN.play('open_'); } else menu(); }
    else if (n === 'back') { if (H.wall === 'album' && st.from === 'menu') { st.from = null; H.menu(false); return; } if (H.wall === 'result' || !H.wall) return; H.open(null); SN.play('ui'); if (st.sc === 'play') { N.clear(); pause(false); } else if (st.sc === 'title') H.title({ cp: sv.run ? sv.run.cp : -1, rank: sv.rec.rank, wishes: bits(sv.rec.wishes) }); }
    else if (n === 'map') leave('quit'); else if (n === 'title') title(); else if (n === 'home') title(); else if (n === 'clear') leave('clear', { data: st.res });
  }
  function set(k) { if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); else if (k === 'mute') { SN.mute(opt.mute); post('mute', { muted: opt.mute }); } else if (k === 'cam') N.speed = opt.cam; else if (k === 'flip') N.flip = opt.flip; else if (k === 'q') { LV.k = 1; LV.ups = 0; size(); } keep(); }

  // ================= 1 コマ =================
  var last = 0; function tick(now) {
    requestAnimationFrame(tick); var dt = Math.min(0.1, (now - last) / 1000 || 0), h = st.h, q, a; last = now; if (st.sc === 'load') return; st.t += dt; pace(dt); if (st.lip) st.lip.t += dt; if (!H.wall) H.tick(dt);
    SN.tick(dt, h && st.sc !== 'title' ? { up: !!(h.flags & 128) || st.sc === 'result', sc: h.scene, speed: h.speed, breath: h.lead > 0.5 ? h.ba : h.bk, safe: !(h.flags & 2) } : { up: true, sc: 0, speed: 0, breath: 1, safe: true });
    if (st.tide && !st.stop && (st.beat -= dt) <= 0) { st.beat = 0.4; a = SN.clock(); if (a >= 0) tell({ c: 'beat', v: a }); }      // 曲と輪を、合わせつづける
    // ゲームパッドで、窓や会話を進める
    if (H.busy()) { q = N.menuPad(); if (q.pb[0]) H.ui('ok'); if (q.pb[1] || q.pb[2]) H.ui('back'); if (q.pb[9]) menu(); if (q.pb[3] && H.telling()) H.skip(); if (q.pd) { if (q.pd !== st.pdir) { st.pad = 0.42; H.ui(q.pd); } else if ((st.pad -= dt) <= 0) { st.pad = 0.14; H.ui(q.pd); } } st.pdir = q.pd; }
    // 蒼の「貝の声」は、ふだんの泳ぎの中で、そっと教える
    if (st.sc === 'play' && h && !H.busy() && h.flags & 1 && h.flags & 8 && h.lead > 0.5 && h.scene < 2 && !h.near && !st.heard && st.tips < 3) { st.solo += dt; if (st.solo > 6 && !H.hinting()) { st.solo = -26; st.tips++; H.hint('listen'); setTimeout(function () { if (H.hinting() === 'listen') H.hint(''); }, 7000); } }
  }

  // ================= 読みこみ =================
  var next = function () { return new Promise(function (r) { setTimeout(r, 10); }); };
  function open() { if (!st.unity || !st.sound || st.sc !== 'load') return; H.load('', 1); H.ready(); title(); if (EMB) SN.start(); if (tag('go')) start(+(location.hash.match(/cp(\d)/) || [0, 0])[1], ''); }
  async function boot() {
    var i, J, touch = tag('touch') || !EMB && navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches; if (EMB) D.body.classList.add('emb'); if (touch) LV.k = 0.8; SN = R.newSound(); SN.vol(opt.bgm, opt.sfx); SN.mute(opt.mute);
    H = R.newHud({ act: act, snd: function (n, v) { SN.play(n, v); }, opt: opt, set: set, auto: BOT ? 1.4 : 0 }); N = R.input(cv, { kind: H.kind, busy: H.busy, menu: menu, mute: function () { setMute(!opt.mute); post('mute', { muted: opt.mute }); } }); N.speed = opt.cam; N.flip = opt.flip; N.kind = touch ? 'touch' : 'key'; H.kind(N.kind); H.mark();
    R.link({ input: N, heard: heard, state: state, feel: function (w) { return st.feel[w]; }, mouth: mouth }); size(); addEventListener('resize', size); addEventListener('orientationchange', function () { setTimeout(size, 200); });
    ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { SN.start(); }, true); }); cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); st.sc = 'load'; SN.pause(true); H.fail('表示が止まりました。マップへもどって、もう一度入ってください。とちゅうの記録は、残っています。'); });
    // 窓をはなれたら、ひと休み
    D.addEventListener('visibilitychange', function () { if (st.sc === 'load') return; if (D.hidden) { if (st.sc === 'play' && !H.wall && !H.telling() && !H.asking()) { menu(); } SN.pause(true); } else if (!(st.stop && st.tide)) SN.pause(false); });
    Object.assign(api, { H: H, N: N, SN: SN, st: st, sv: sv, opt: opt, act: act, start: start, heard: heard, tell: tell, LV: LV, set: set, sound: function (a) { SN = a; } }); requestAnimationFrame(tick);
    var STEP = ['海へ向かっています', '海へ向かっています', '海の水をはっています', '海の水をはっています', '溶岩の門を組んでいます', 'カメと待ち合わせています'];
    R.boot(cv, function (k) { H.load(STEP[Math.min(5, Math.floor(k * 6))], k * 0.97); }).catch(function (e) { api.error = String(e && e.message || e); H.fail(api.error === 'old' ? 'ブラウザーが古いため、この 3D のステージを開けません。新しいブラウザー（Edge・Chrome・Safari など）で遊んでください。' : 'この端末では、この 3D のステージを表示できませんでした。マップへもどって、もう一度ためしてください。'); });
    J = SN.jobs; for (i = 0; i < J.length; i++) { J[i](); await next(); } st.sound = true; open();
  }
  api.log = []; window.RYUGU_PAGE = api; D.getElementById('s-map').textContent = EMB ? 'マップへもどる' : 'REBELL へ'; boot();
})();
