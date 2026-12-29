// 進行係：読みこみ・1 コマの流れ・場面（はじめの画面・会話・上る・写真・てっぺん・評価・空の果て）・本体（REBELL）とのやりとり
//   第2章 第1話（谷山）の寄り道「谷山の空」。入口は js/90_m_ue.js、組み立ては tools/make_climb.py
(function () {
  'use strict';
  var D = document, KV = window.KV, UP = window.UP, M = KV.M, PI = Math.PI, TAU = PI * 2, RAD = PI / 180, cl = UP.cl, lerp = UP.lerp, sm = UP.sm, ang = UP.ang, IDS = UP.IDS, BK = UP.K;
  function $(s) { return D.querySelector(s); }
  var cv = $('#view'), K, gl, W, P, F, V, SP, C, A, N, SN, H, GS = {}, FR = {}, api = {}, lost = false;
  function sum(a) { return a.reduce(function (x, y) { return x + y; }, 0); }

  // ---- 本体（REBELL）とのやりとり：寄り道として開かれているとき（iframe の中）だけ、知らせを送る ----
  var TYPE = 'rebell-ue', EMB = window.parent !== window, TAG = location.hash.slice(1).split('-');
  function tag(n) { return TAG.indexOf(n) >= 0; }
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function memo(x) { x = x || {}; if (F) { var s = F.saved(), r = F.run; x.rec = { best: Math.floor(F.rec.best), end: Math.floor(F.rec.end), clear: !!F.rec.clear, run: !!s || !!(r && /^(play|photo|top|talk)$/.test(F.mode) && (sum(r.flags) || sum(r.sm))) }; } return x; }      // マップの説明に出す、いちばん高い記録
  function leave(ev, x) { if (F && F.run) F.keep(); if (EMB) post(ev, memo(x)); else location.href = 'index.html'; }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted); });      // 本体のほうで M をおした（送り返さない）
  function setMute(b) { opt.mute = b; if (SN) SN.mute(b); keep(); if (H) H.mark(); }

  // ---- この端末にだけ残す物：設定・記録と続き・写真 ----
  var KO = 'rebell_ue_opt1', KS = 'rebell_ue1', KA = 'rebell_ue_album', opt = { bgm: 0.6, sfx: 0.8, mute: false, cam: 1, flip: false, follow: true, guide: true, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, q: 'auto', tips: '' }, cnt = {}, album = [], NA = 19; while (album.length < NA) album.push(null);
  function get(k) { try { return localStorage.getItem(k); } catch (_) { return null; } } function put(k, v) { try { localStorage.setItem(k, v); } catch (_) { } }
  try { var sv = JSON.parse(get(KO) || '{}'), kk; for (kk in opt) if (typeof sv[kk] === typeof opt[kk]) opt[kk] = sv[kk]; opt.tips.split(',').forEach(function (t) { var a = t.split(':'); if (/^\w{1,8}$/.test(a[0]) && +a[1] > 0) cnt[a[0]] = Math.min(9, +a[1]); }); } catch (_) { }
  try { JSON.parse(get(KA) || '[]').slice(0, NA).forEach(function (u, i) { if (typeof u === 'string' && u.length < 260000 && /^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(u)) album[i] = u; }); } catch (_) { }
  if (EMB || tag('mute')) opt.mute = tag('mute');      // 消音は、本体に合わせる
  function keep() { opt.tips = Object.keys(cnt).map(function (k) { return k + ':' + cnt[k]; }).join(','); put(KO, JSON.stringify(opt)); }
  function slot(n) { return n < 0 ? 6 : n < 6 ? n : n + 1; } function laneOf(n) { return n < 6 ? n * 3 : (n - 6 >> 1) * 3 + 1 + n % 2; }      // 写真の番号 → 置き場・道の番号
  function pics() { // 上から下へ：てっぺん、そのあと、層ごとに 3 枚（道の順）
    var L = [{ url: album[6], cap: 'てっぺんで、風もいっしょに！', name: 'てっぺん', no: UP.TOP + ' m', big: true }], z; for (z = 5; z >= 0; z--) [z, 6 + z * 2, 7 + z * 2].forEach(function (i) { var q = W.photos[i], l = W.lane[laneOf(i)]; if (q) L.push({ url: album[slot(i)], cap: q.cap, name: q.name, no: Math.round(q.y) + ' m', zone: z, lane: l, done: !!F.rec.ways[l.id] }); }); return L;
  }

  // ---- 読みこみ ----
  var next = function () { return new Promise(function (r) { setTimeout(r, 12); }); };
  function bytes(t) { var s = atob(t.textContent.trim()), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); t.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    var i, J, t0, tch = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches; H = UP.newHud({ act: act, snd: function (n, v) { if (SN) SN.play(n, v); }, opt: opt, set: set });
    try { K = KV.create(cv, { shadow: 1024 }); } catch (e) { H.fail('この端末では、この 3D のステージを表示できません。新しいブラウザー（Edge・Chrome・Safari など）で遊んでください。'); return; }
    if (!window.DecompressionStream) { H.fail('ブラウザーが古いため、3D のモデルを開けません。新しいブラウザーで遊んでください。'); return; }
    gl = K.gl; K.lineK = 0.00115; CEL = K.ink !== undefined; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (F && F.run) F.keep(); if (SN) SN.pause(true); H.fail('表示が止まりました。マップへもどって、もう一度入ってください。旗の記録は、残っています。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    for (i = 0; i < 2; i++) { H.load(UP.NAME[IDS[i]] + 'が、くつひもを結んでいます', 0.05 + i * 0.26); await next(); var js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); }
    IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); H.load('空に、足場をならべています', 0.56); await next();
    W = UP.buildCourse(); P = UP.newPlayer(W); F = UP.newFlow(W, P, { load: function () { return get(KS); }, save: function (s) { put(KS, s); }, on: function (k, d) { if (ON[k]) ON[k](d); }, pev: pev }); SN = UP.newSound(); SN.vol(opt.bgm, opt.sfx); SN.mute(opt.mute);
    V = UP.newView(K, W, { atlas: tch || opt.q === 'low' ? 256 : 512, low: tch }); J = V.jobs.concat(SN.jobs); t0 = performance.now(); for (i = 0; i < J.length; i++) { J[i](); if (performance.now() - t0 > 24) { js = V.atlas.jobs.length; H.load(i < js ? '足場に、色をぬっています' : i < js + V.sky.jobs.length ? '桜島と、入道雲を描いています' : i < V.jobs.length ? '空に、足場をならべています' : '楽器の音を合わせています', 0.58 + 0.41 * (i + 1) / J.length); await next(); t0 = performance.now(); } }
    SP = UP.newSpark(K, W); A = UP.newActor(K, GS, FR, { snd: snd, eye: function () { return C.eye; }, gap: function (x, z, y) { return !W.ground(x, z, y, 0.05, 0.25, 0.45).ref; }, edge: function () { var c = P.c, b = c && c.b; return c ? [W.topAt(b, b.x + c.lx * b.c + c.lz * b.s, b.z - c.lx * b.s + c.lz * b.c, 0.3), (P.x - c.x) * c.ux + (P.z - c.z) * c.uz] : null; } }); C = UP.newCam(); N = UP.newInput(cv, { kind: H.kind, busy: H.busy, ui: H.ui }); N.speed = opt.cam; N.flip = opt.flip; A.calm = opt.calm; P.put(0, 0, 18.5, PI); A.put(P);
    level(true); addEventListener('resize', function () { level(true); if (st.sc === 'title' && st.tall !== undefined && st.tall !== innerWidth < innerHeight * 0.78 && !H.wall) title(); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (!lost) SN.start(); }, true); });
    Object.assign(api, { K: K, W: W, P: P, F: F, V: V, SP: SP, C: C, A: A, N: N, SN: SN, H: H, GS: GS, FR: FR, opt: opt, st: st, q: q, LV: LV, sim: sim, draw: draw, level: level, act: act, title: title, take: take, pics: pics, album: album, photo: photo, manual: false, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } }); window.CLIMB = api;
    var k = tag('touch') || (!EMB && tch) ? 'touch' : 'key'; N.kind = k; H.kind(k); H.mark(); if (tag('fps')) api.fps = 1; H.load('', 1); D.body.classList.add('ready'); title(); if (EMB) SN.start(); requestAnimationFrame(tick);
  }
  // 顔の絵：3D の頭を写して作る（左上の丸い顔）
  var CEL = false;      // 人物の線画を、画面で引く土台か
  function faces() {
    var s = 232; cv.width = cv.height = s; IDS.forEach(function (id, i) {
      var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.pose(); var h = g.head, e = [h[0], h[1] + 0.02, h[2] + 1.5], c = { eye: e, fw: [0, 0, -1], vp: M.mul(M.persp(21 * RAD, 1, 0.1, 10), M.look(e, [h[0], h[1] + 0.005, h[2]], [0, 1, 0])), px: 2 * Math.tan(10.5 * RAD) / s };
      K.shown = [g.f]; g.f.amb = [1.04, 1.02, 1.02]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.back = KV.nrm(i ? [0.8, 0.5, -0.7] : [-0.8, 0.5, -0.7]); K.rim = i ? [0.45, 0.85, 1.1] : [1.15, 0.45, 0.62]; if (CEL) { g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; } else K.shadowPass(0, 0.80, 0, 1.1); K.begin(s, s, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end(CEL ? { glow: 0.12, lineR: 1.7, hair: 0.5, rimW: 2.6, rimDir: [i ? 0.75 : -0.75, 0.66] } : { glow: 0.12 }); var p = $('#pt-' + id); p.width = p.height = s; p.getContext('2d').drawImage(cv, 0, 0); g.face = 'auto';
    });
  }

  // ---- 状態。sc = title はじめ / talk 会話 / play 上る / photo 写真 / result 評価 / over 空の果ての終わり ----
  var st = { sc: 'title', fg: 3, fw: 1, t: 0, q: [], mat: 'stone', hold: 0, free: true, fl: 0, wh: 0, sh: null, S: null, bl: null, gd: 0, tp: 0, bt: 0, lt: 0, ln: 0, ding: 6, felt: 0, idle: 0, sure: 0, over: null, sun: 0, fk: 0, rt: -99, sb: -99, wb: 0, cam: null, hr: 0, br: 0 };
  function later(s, f) { st.q.push({ t: st.t + s, f: f }); }
  function scene(s, m) { st.sc = s; if (m) H.mode(m); }
  // カメラを、いまの絵からなめらかに、いつもの場所へ
  function blend(sec, yaw) { var a = C.from(); C.snap(P, yaw); st.bl = sec > 0 ? { a: a, t: 0, s: sec } : null; }
  function white(k) { st.wh = Math.max(st.wh, k); }

  // ---- 音・光のうけとり ----
  function snd(n, v, pos, id) { SN.play(n, v, pos, id, st.mat); }
  function at(it) { return [it.x, it.y, it.z]; }
  function bit(kind, z, wait) { if (wait) { later(wait, function () { bit(kind, z); }); return; } if (F.mode !== 'play' && F.mode !== 'endless') return; st.bt = st.t; var t = UP.pickSay(kind, P.who, z), f = UP.FEEL[kind]; H.bit(P.who, t); A.speak(P.who, t, P); if (kind === 'zone') f = f[z]; if (f) A.feel(f[P.who][UP.sayN], P); }
  // 旗の所のひとこと：言う人が、しぐさもする。そのあと、まだ旗のそばに立っていれば、ふたりで
  function cue(i, q) { H.bit(i, q.text[0], 2.4); A.speak(i, q.text[0], P); if (P.who === i) A.feel(q.act, P); else if (A.mt.on) A.mt.act = q.act; }
  function together(id, n) { if (F.mode !== 'play' || st.sc !== 'play' || !A.mt.on) return; if (!A.meet(id, P) && n > 0) later(1.2, function () { together(id, n - 1); }); }
  function tip(id, max, sec) { var c = cnt[id] || 0; if (c >= max) return false; cnt[id] = c + 1; H.tip(id, sec || 6); st.tp = (sec || 6) + 0.8; keep(); return true; }

  // 体の知らせ（up_play.js の P.ev）
  var RK = { wire: 0, cable: 0, star: 1, wind: 2, glass: 2, vine: 3 }, RC = { wire: 0, cable: 0, star: 5, wind: 1, glass: 1, vine: 1 };      // 線の見た目 → 音の種類
  function rare(k, z, wait) { if (st.t - st.sb < 9) return; st.sb = st.t; bit(k, z, wait); }      // のり物のひとことは、続けて言わない
  var NC = [[1, 0.62, 0.30], [1, 0.80, 0.36], [1, 0.48, 0.44], [0.60, 0.86, 1]];
  function pev(e) {
    var it = e.b && e.b.it, g; if (e.b) st.mat = UP.matOf(it); A.on(e, P); g = A.lead; switch (e.k) {
      case 'land': case 'step':
        if (it) { V.hit(it, e.v || 3, it.o.note !== undefined ? 1 : 0); if (it.o.note !== undefined) { SN.play('note', 1, at(it), null, it.o.note); SP.fire('note', at(it), { c: NC[it.zone === 5 ? 3 : it.o.note % 3], r: it.o.r || 1 }); } }
        if (e.k === 'land') { if (!(e.d > BK.BIG || e.soft)) SN.play('land', cl(0.35 + e.v * 0.06, 0.3, 1), [P.x, P.y, P.z], g.id, st.mat); else C.jolt(cl(e.d / 30, 0.25, 1)); if (e.d > 5) H.fell(e.d); if (st.mat === 'soft' && e.v > 5) SP.fire('pop', [P.x, P.y, P.z]); if (it && it.st && it.st.k === 'car' && it.st.d < 0.4) { SN.play('car', 1, at(it)); rare('car', 0, 0.3); } } break;
      case 'bounce': V.squash(it); V.hit(it, 9); C.jolt(0.15); if (e.d > 5) H.fell(e.d); break;
      case 'climb': if (it) V.hit(it, 3); break;
      case 'crumble': if (it) { SN.play('crack', 1, at(it)); SP.fire('dust', at(it)); } break;
      case 'catch': SP.fire('catch', [P.x, e.y, P.z]); SN.play('catch', 1); break;
      case 'nice': H.noDrop(); H.big('ナイスキャッチ！', e.d > 6 ? Math.round(e.d) + ' m 落ちて、ひろった' : '風が、ひろってくれた', 'nice'); SN.play('nice', 1); SP.fire('nice', [P.x, P.y, P.z]); bit('nice', 0, 0.5); break;
      case 'updraft': it = W.wind(P.x, P.y + 0.6, P.z).w; it = it && it.skin; SN.play(it ? 'jet' : 'up', 1); if (it) rare(it === 'water' ? 'pump' : 'steam', 0, 0.2); break;
      case 'ride': g = RK[e.r.skin] || 0; st.rk = g; SN.play('zip', 1, null, null, g); C.jolt(0.12); SP.fire('grab', [P.x, P.y + (e.r.k === 'zip' ? 2.0 : 0.2), P.z], { c: RC[e.r.skin] }); H.noTip(); rare('ride', 0, 0.4); break;
      case 'rideoff': SN.play('zipoff', 1); break;
      case 'load': SN.play('fuse', 1, at(it)); SP.fire('fuse', at(it)); V.squash(it); H.noTip(); break;
      case 'shot': SN.play('shot', 1, at(it)); SP.fire('shot', at(it)); V.squash(it); C.jolt(0.55); rare('shot', 0, 0.45); break;
      case 'bubble': SN.play('note', 0.6, at(it), null, 7); V.squash(it); rare('bubble', 0, 0.3); break;
    }
  }
  // 進み方の知らせ（up_flow.js）
  var ON = {
    zone: function (d) { SN.music(d.zone); if (d.first) { var z = UP.ZONES[d.zone]; H.zone(z.name, z.sub); bit('zone', d.zone, d.zone ? 1.4 : 0.8); } },
    way: function (d) { var l = d.lane; if (st.t - st.t0 > 0.5) H.way(l, d.first); SN.play('way', 0.9); if (!(st.wb >> l.id & 1)) { st.wb |= 1 << l.id; bit('way', l.id, 1.1); } },
    wayend: function (d) { later(2.4, function () { if (F.mode !== 'play') return; H.big(d.first ? 'この道を、通りきった！' : 'また、通りきった！', d.lane.name + '　（通った道 ' + d.got + ' / 18）', 'light'); SN.play('wayend', 1); if (d.first && A.mt.on) A.mt.act = P.who ? 'cheer' : 'clap'; }); if (d.first) later(6.1, function () { bit('wayend'); }); },
    back: function (d) { H.noDrop(); A.put(P, true); C.snap(P); st.bl = null; white(0.8); SP.clear(); if (!d.flag && F.run.backs === 1) H.say('旗にさわると、つぎからは そこへもどれます'); },
    helper: function (d) { later(1.6, function () { SN.play('helper', 1); H.big('小さな旗が立った', Math.round(d.flag.y) + ' m　「' + UP.ZONES[d.zone].name + '」のとちゅう'); bit('helper', 0, 0.6); }); },
    cut: function (d) { H.big(d.first ? '近道、はっけん！' : '近道！', '龍の風が、' + d.up + ' m 上へ はこんでくれる' + (d.first ? '　（' + d.got + ' / 6）' : ''), 'light'); SN.play(d.first ? 'best' : 'nice', 1); C.jolt(0.2); bit('cut', 0, 0.8); },
    fall: function () { SN.play('fall', 1); bit('fall'); },
    lost: function (d) { st.idle = 0; SP.fire('lost', [P.x, P.y, P.z]); bit('lost', 0, 1.3); later(2.6, function () { if (F.flag()) tip('lost', 3, 6); }); },
    best: function (d) { H.pop(); H.big('記録、こうしん！', F.mode === 'endless' ? 'ここから先は、はじめての空' : 'いままでの ' + Math.floor(d.old) + ' m を こえた', 'best'); SP.fire('best', [P.x, P.y, P.z]); SN.play('best', 1); bit('best', 0, 0.9); },
    mark: function (d) { H.pop(); later(0.2, function () { H.big(d.y + ' m', d.text); SN.play('mark', 1); }); },
    light: function (d) { st.ln = st.t - st.lt < 2.2 ? Math.min(9, st.ln + 1) : 0; st.lt = st.t; SP.fire('light', d.p); SN.play('light', 1, d.p, null, st.ln); if (d.en) { F.life(); tip('life', 2, 5); } else if (d.got === 1 || (d.got % 15 === 0)) bit('light', 0, 0.3); },
    flag: function (d) {
      var f = d.flag, L = UP.FLAGS[f.name]; SP.fire('flag', [f.x, f.y, f.z]); SN.play('flag', 1); C.jolt(0.1); if (f.small) { bit('flag', 0, 0.6); return; } st.fk = -55; H.big(f.name, Math.round(f.y) + ' m　ここから、やり直せる');
      if (L && L.length) { later(1.0, function () { cue(0, L[0]); }); later(3.4, function () { cue(1, L[1]); }); later(7.2, function () { together(UP.PAIRS[f.name], 6); }); } st.bt = st.t + 6; if (d.n < W.route.length && d.flag.y < UP.TOP) later(2.4, function () { tip('flag', 2, 6); });
    },
    photo: function (d) { photo(d.n, d.photo); },
    top: function () { top(); },
    chunk: function () { V.sync(F.en); },
    save: function (d) { A.put(P, true); C.snap(P, C.yaw); white(0.7); SN.play('catch', 1); SP.fire('catch', [P.x, P.y, P.z]); H.big('光が、助けてくれた', d.left ? 'のこりの光　' + d.left : 'もう光は、のこっていない', 'light'); bit('save', 0, 0.8); },
    over: function (d) { scene('over'); st.over = { t: 0, d: d, sh: 0 }; H.noTip(); SN.play('fall', 1); }
  };

  // ================= 場面 =================
  var FACE3 = { surprise: 'surprise', cheer: 'laugh', joy: 'happy', wonder: 'hatena', smile: 'smile', normal: 'normal', puzzled: 'trouble', blank: 'hatena', warm: 'gentle', relief: 'relief', grin: 'proud', silly: 'wink', shy: 'shy', sad: 'sad' };
  // しぐさを始める。'動き' か '動き/顔'、from = 動きのとちゅうから。'動き/顔/1.2-1.4' = 1.4 秒まで動いて、そのあいだの姿のまま、つぎの台詞を待つ
  function move(id, a, from) { var q = st.S && st.S[id]; if (!q || !a) return; a = a.split('/'); q.act = a[0]; q.af = a[1] || 'auto'; q.from = from || 0; q.was = null; q.stay = a[2] === '*'; q.hl = a[2] && !q.stay ? a[2].split('-').map(Number) : null; q.hd = 0; q.rt = +a[3] || 1; }
  function duo(x, y, z, yaw, w, k, a) { // 二人をならべる。w = まん中からの長さ、向き yaw。紅は、向いている側から見て右（こちらを向くと、画面の左。大鎌の刃が、蒼の顔にかからない）
    var rx = Math.cos(yaw), rz = -Math.sin(yaw); return { kurenai: Object.assign({ x: x - rx * w, y: y, z: z - rz * w, yaw: yaw, act: 'idle', face: 'auto' }, k || {}), aoi: Object.assign({ x: x + rx * w, y: y, z: z + rz * w, yaw: yaw, act: 'idle', face: 'auto' }, a || {}) };
  }
  function story(L, ev, end) {
    scene('talk', 'scene'); H.story(L, {
      ev: ev, end: end, line: function (q) { var S = st.S; if (S) IDS.forEach(function (id) { GS[id].say = id === q.who ? UP.speech(q.text.join('\n')) : null; if (q.cap) return; S[id].face = id === q.who ? FACE3[q.face] || 'smile' : S[id].face === 'surprise' ? 'normal' : S[id].face; if (q.act) move(id, q.act[id]); }); }
    });
  }
  function stage(S) { st.S = S; A.stage(S); }
  // はじめの画面と評価の画面：ときどき、どちらか一人がしぐさをする
  var FID = { title: [['wave', 'stretch', 'peace', 'goofy', 'lookout', 'dance', 'yawn', 'cheer'], ['gentle', 'lookout', 'think', 'stretch', 'nod', 'listen', 'clap', 'beam']], result: [['peace', 'laugh', 'cheer', 'proud', 'dance', 'goofy'], ['clap', 'gentle', 'beam', 'laugh', 'nod', 'joy']] };
  function fidget(dt) { var i, q; if (!st.S || (st.fg -= dt) > 0) return; st.fg = 3.2 + Math.random() * 2.4; i = st.fw = st.fw ? 0 : 1; q = st.S[IDS[i]]; if (!q.act || q.act === 'idle') move(IDS[i], A.pick(st.sc + i, FID[st.sc][i])); }

  // はじめの画面
  function title() {
    st.q = []; st.sure = 0; st.over = st.sh = st.bl = null; st.wh = st.fl = 0; F.home(); H.ways(null); H.finder(false); H.noTip(); W.reset(W.t); SP.clear(); P.put(0, 0, 18.5, PI); A.put(P); var tall = innerWidth < innerHeight * 0.78; st.tall = tall; stage(duo(0, 0, 18.5, 0, tall ? 0.45 : 0.60, { yaw: 0.30, ly: 0.05, face: 'smile' }, { yaw: -0.22, ly: -0.05, face: 'smile' }));
    // たて長の画面では、下に並ぶボタンの上に二人が立つように、少し引いて、左へよせる
    C.play(tall ? [{ t: 0, eye: [0.16, 1.40, 25.2], at: [0.60, 0.05, 14], fov: 46 }, { t: 9, eye: [0.70, 1.50, 25.4], at: [0.24, 0.00, 14], fov: 46 }, { t: 18, eye: [0.16, 1.40, 25.2], at: [0.60, 0.05, 14], fov: 46 }] : [{ t: 0, eye: [-1.7, 1.55, 22.6], at: [-0.55, 2.55, 14], fov: 46 }, { t: 9, eye: [-1.0, 1.70, 22.9], at: [-0.35, 2.75, 14], fov: 46 }, { t: 18, eye: [-1.7, 1.55, 22.6], at: [-0.55, 2.55, 14], fov: 46 }], true); st.sc = 'title'; st.fg = 2.4; st.fw = 1; SN.music(7); H.rule(false); D.body.classList.remove('far');
    var s = F.saved(); H.title({ saved: s, clear: F.rec.clear, rank: F.rec.rank, best: F.rec.best, end: F.rec.end, photos: sum(album.map(function (u) { return u ? 1 : 0; })), ways: sum(F.rec.ways) });
  }
  function ready() { st.q = []; st.t0 = st.t; st.tp = 0; st.bt = st.t; st.ding = 6; st.idle = 0; st.gd = 0; st.lt = -9; st.sb = -99; st.wb = 0; st.fk = 0; N.clear(); H.close(); H.ways(null); H.noDrop(); H.rule(false); D.body.classList.remove('far'); H.finder(false); }
  // 上りはじめる（カメラは、いまの絵からうしろへまわりこむ）
  function play(sec) { st.S = null; A.stage(null); A.put(P); blend(opt.calm ? 0 : sec || 0, undefined); scene('play', 'play'); N.clear(); F.go(); }

  function begin() {
    F.begin(); F.mode = 'talk'; ready(); SN.play('go', 1); SN.music(0); P.put(0, 0, 18.5, PI); stage(duo(0, 0, 18.5, PI, 0.52, { lx: -0.30, face: 'surprise' }, { lx: -0.34, face: 'surprise' }));
    var S = st.S; C.play([{ t: 0, eye: [1.7, 1.45, 15.4], at: [0, 1.30, 18.5], fov: 42 }, { t: 3, eye: [1.2, 1.55, 15.2], at: [0, 1.32, 18.5], fov: 42 }]);
    story(UP.TALK.start, function (ev) {
      if (ev === 'up') later(1.3, function () { if (st.sc !== 'talk' || P.y > 5) return; C.play([{ t: 0, eye: [1.5, 2.0, 23.4], at: [0.2, 3.2, 14], fov: 50 }, { t: 5, eye: [1.1, 2.2, 23.9], at: [0, 15, 4], fov: 56 }]); });
      if (ev === 'beam') { SP.fire('beam', [0, 1.05, 18.05]); SN.play('beam', 1); IDS.forEach(function (id) { S[id].lx = -0.45; S[id].face = 'normal'; }); C.play([{ t: 0, eye: [2.6, 1.9, 22.2], at: [0, 1.4, 18], fov: 46 }, { t: 3.4, eye: [2.2, 2.0, 22.9], at: [0, 11, 12], fov: 58 }]); }
      if (ev === 'us') { SP.clear(); S.kurenai.lx = S.aoi.lx = -0.12; C.play([{ t: 0, eye: [-0.95, 0.92, 15.7], at: [0, 1.22, 18.5], fov: 42 }, { t: 10, eye: [-0.35, 1.12, 15.6], at: [0, 1.16, 18.5], fov: 42 }]); }      // 二人の顔へもどる
      if (ev === 'two') { SP.clear(); S.kurenai.yaw = PI + 0.75; S.aoi.yaw = PI - 0.75; S.kurenai.lx = S.aoi.lx = 0; S.kurenai.ly = -0.25; S.aoi.ly = 0.25; C.play([{ t: 0, eye: [0.5, 1.50, 15.6], at: [0, 1.10, 18.5], fov: 40 }, { t: 12, eye: [-0.5, 1.45, 15.7], at: [0, 1.10, 18.5], fov: 40 }]); }
      if (ev === 'end') { S.kurenai.yaw = S.aoi.yaw = PI; S.kurenai.ly = S.aoi.ly = 0; }
    }, function () { play(0.9); tip('go', 99, 9); });
  }
  function resume() { if (!F.resume()) { begin(); return; } ready(); SN.play('go', 1); var z = UP.zoneAt(P.y); SN.music(z); play(0); A.put(P, true); C.snap(P); white(0.9); tip('go', 2, 7); }

  // 写真：二人がならんで、その場の本当の景色で撮る
  //   ポーズ（道の番号の順。18 = てっぺん）：「動き@シャッターの時刻」を、紅・蒼の順に。1 つだけのときは、ふたりでする動き。/ のうしろは顔。すわるときは、カメラも低く
  var POSE = 'joy@0.7 peace@1.6,sit@3 sit@4.5,goofy@1.2 laugh@1.4,lookout@2.6 point@1.6,balance@1.2/laugh balance@0.8/happy,point@1.1 think@1.3,peace@2 gentle@1.3,hungry@2.4 awkward@1.5,p_hifive@0.84,wave@1.6 joy@1.3,p_whisper@1.7,eat@3 eat@2.4,p_back@1.4,bow@1.9 pray@1.6,cheer@0.8 clap@2,stretch@1.4 lookout@2.8,p_hug@1.4,p_promise@1.6,win@0.62/laugh joy@1.2/laugh'.split(',').map(function (s) { s = s.split(' '); return { k: spec(s[0]), a: spec(s[1] || s[0]), pair: !s[1], low: s[0].indexOf('sit') === 0 }; });
  function spec(s) { var m = /^(\w+)@([\d.]+)(\/\w+)?$/.exec(s); return [m[1] + (m[3] || ''), +m[2], m[1]]; }
  function photo(n, q) {
    var x, y, z, look, w, spot = n >= 0; H.noTip(); H.ways(null); if (spot) { x = q.it.x; y = q.it.y; z = q.it.z; look = q.look; } else { x = 0; y = UP.TOP; z = 0.6; look = q.look; } var d = [Math.sin(look), Math.cos(look)], ps = POSE[spot ? laneOf(n) : 18], S = duo(x, y, z, look + PI, ps.pair ? GS.kurenai.by[ps.k[2]].pair.g / 2 : 0.35, { act: 'idle', face: 'smile' }, { act: 'idle', face: 'smile' }); S.gust = spot ? 0.45 : 1.5; if (!spot) S.wy = look + PI + 1.6; var me = IDS[P.who]; H.noDrop(); scene('photo', 'scene shoot');
    if (spot) { var to = Object.assign({}, S[me]); S[me] = Object.assign({}, S[me], { x: P.x, z: P.z, yaw: P.yaw }); stage(S); A.fx(A.mate, 'warp'); SN.play('warp', 0.8); S[me].x = to.x; S[me].z = to.z; S[me].yaw = to.yaw; } else stage(S);
    var a = C.from(), h = y + (ps.low ? 0.95 : 1.50), r = ps.low ? 2.35 : spot ? 2.75 : 3.1, e = { eye: [x - d[0] * r, h, z - d[1] * r], at: [x, y + (ps.low ? 0.66 : 1.20), z], fov: spot ? 44 : 48 }; if (!spot) a = { eye: [x - d[0] * (r + 1.7), h + 0.45, z - d[1] * (r + 1.7)], at: e.at, fov: e.fov }; C.play([{ t: 0, eye: a.eye, at: a.at, fov: a.fov }, { t: opt.calm ? 0.02 : 0.75, eye: e.eye, at: e.at, fov: e.fov }]); if (spot) SP.fire('guest', [x, y, z], { n: n, d: d }); H.finder(true, '二人で、ならんで……'); st.sh = { n: n, lane: spot ? laneOf(n) : 18, t: 0, k: 0, cap: q.cap, y: y, e: e };
  }
  function shoot(dt) {
    var s = st.sh, S = st.S; s.t += dt; if (s.k === 0 && s.t > 1.05) { s.k = 1; H.finder(true, 'はい、チーズ！'); IDS.forEach(function (id, i) { var q = POSE[s.lane][i ? 'a' : 'k']; move(id, q[0], Math.max(0, q[1] - 0.62)); S[id].stay = 1; }); }
    if (s.k === 1 && s.t > 1.05 + 0.62) { s.k = 2; SN.play('shutter', 1); album[slot(s.n)] = take(); put(KA, JSON.stringify(album)); st.fl = 1; }
    if (s.k === 2 && s.t > 1.95 && !s.up) { s.up = 1; H.finder(false); /* わくは、カメラが上を向く前に消す */ var g = s.e; C.play([{ t: 0, eye: g.eye, at: g.at, fov: g.fov }, { t: opt.calm ? 0.02 : 0.7, eye: g.eye, at: [g.at[0], g.eye[1] + 1.75, g.at[2]], fov: g.fov + 4 }]); }
    if (s.k === 2 && s.t > 2.45) { s.k = 3; SN.play('print', 1); var c = sum(F.run.photos); H.card(album[slot(s.n)], s.cap, s.n >= 0 ? '写真 ' + c + ' / 18' : UP.TOP + ' m', function () { st.sh = null; if (s.n >= 0) { var m = A.mate; play(0.6); A.fx(m, 'warp'); } else after(); }); }
  }
  // いまの絵を、写真の大きさで写す
  function take() { var w = cv.width, h = cv.height, c = D.createElement('canvas'), u = null, x = c.getContext('2d'); c.width = 480; c.height = 300; cv.width = 960; cv.height = 600; draw({ photo: 1 }); x.drawImage(cv, 0, 0, 480, 300); cv.width = w; cv.height = h; draw(); try { u = c.toDataURL('image/jpeg', 0.82); } catch (_) { } return u; }

  // てっぺん
  var LOOK = 262 * RAD;      // てっぺんで見る向き（夕日のなごりの空）
  function top() {
    H.noDrop(); H.noTip(); SN.music(8); H.pop(); var d = [Math.sin(LOOK), Math.cos(LOOK)], x = 0, y = UP.TOP, z = 0.6, S = duo(x, y, z, LOOK, 0.46, { face: 'laugh' }, { face: 'happy' }), me = IDS[P.who]; stage(S); if (opt.calm === false) white(0.5); SN.play('flag', 1);
    function side(t, r, h, ah, fov, b) { var a = LOOK + PI + b * RAD; return { t: t, eye: [x + Math.sin(a) * r, y + h, z + Math.cos(a) * r], at: [x + d[0] * 0.1, y + ah, z + d[1] * 0.1], fov: fov }; }
    C.play([side(0, 3.0, 1.55, 0.98, 42, 150), side(6, 2.7, 1.5, 0.98, 42, 170)]);
    story(UP.TALK.top, function (ev) {
      if (ev === 'look') C.play([side(0, 3.1, 1.9, 1.20, 52, -14), side(7, 3.6, 2.2, 1.35, 54, 6)]);
      if (ev === 'wind') { S.gust = 1.1; S.wv = 1.75; later(3.8, function () { S.wv = 0; S.wy = undefined; if (S.gust === 1.1) S.gust = 0.32; });      // 風が、二人のまわりをひとまわり
        SP.fire('dragon', [x, y, z], { ph: 0.6 }); SN.play('dragon', 1); IDS.forEach(function (id) { S[id].face = 'surprise'; }); move('aoi', 'listen/gentle'); [0.6, 0.1, -0.6, 0].forEach(function (v, i) { later(0.2 + i * 0.8, function () { if (st.S === S) S.kurenai.ly = v; }); }); C.play([side(0, 4.1, 1.75, 1.02, 48, 128), side(7, 3.7, 1.9, 1.02, 48, 200)]); }
      if (ev === 'near') { S.kurenai.yaw = LOOK + 0.35; S.aoi.yaw = LOOK - 0.50; C.play([side(0, 2.7, 1.55, 1.22, 40, 172), side(9, 2.5, 1.50, 1.22, 40, 186)]); }
      if (ev === 'blow') { S.gust = 2.4; S.wy = LOOK - 1.78; later(5.5, function () { if (S.gust === 2.4) S.gust = 0.7; }); SN.play('up', 0.8); SP.fire('catch', [x, y, z]); S.kurenai.af = S.kurenai.face = 'happy'; S.aoi.face = 'calm'; S.kurenai.lx = S.aoi.lx = -0.18; C.play([side(0, 3.0, 1.45, 1.06, 42, 196), side(8, 2.5, 1.35, 1.12, 40, 176)]); }      // 風が、二人の髪をなでていく
      if (ev === 'sorry') { S.kurenai.lx = 0.12; S.aoi.lx = 0.12; S.aoi.face = 'calm'; }
      if (ev === 'wind2') { S.gust = 0.55; S.kurenai.face = 'smile'; later(1.1, function () { if (S.kurenai.hd) S.kurenai.af = 'gentle'; }); SP.fire('dragon', [x, y, z], { ph: 3.4 }); SP.fire('catch', [x, y, z]); SN.play('dragon', 1); S.kurenai.yaw = S.aoi.yaw = LOOK; S.kurenai.lx = S.aoi.lx = -0.25; C.play([side(0, 3.4, 1.6, 1.02, 46, 190), side(6, 4.0, 1.9, 1.45, 50, 170)]); }
    }, function () { photo(-1, { look: LOOK, cap: 'てっぺんで、風もいっしょに！' }); });
  }
  function after() { var S = duo(0, UP.TOP, 0.6, LOOK, 0.46, { face: 'surprise', lx: 0.25 }, { lx: 0.2, face: 'smile' }); stage(S); var d = [Math.sin(LOOK), Math.cos(LOOK)]; C.play([{ t: 0, eye: [-d[0] * 4.2, UP.TOP + 3.0, 0.6 - d[1] * 4.2], at: [d[0] * 3, UP.TOP + 0.2, 0.6 + d[1] * 3], fov: 54 }, { t: 8, eye: [-d[0] * 4.8, UP.TOP + 3.4, 0.6 - d[1] * 4.8], at: [d[0] * 4, UP.TOP - 0.4, 0.6 + d[1] * 4], fov: 54 }]); story(UP.TALK.after, null, result); }
  // 評価
  var last = null; function result() {
    last = F.finish(); post('result', memo({ data: last })); var g = 'SA'.indexOf(last.rank) >= 0 ? ['win', 'joy'] : last.rank === 'B' ? ['peace', 'clap'] : ['resolve', 'cheer'], S = duo(0, UP.TOP, 0.6, LOOK + PI, 0.5, { face: 'happy', act: g[0], af: 'auto' }, { face: 'smile', act: g[1], af: 'auto' }); stage(S); st.fg = 5.5; C.play([{ t: 0, eye: [Math.sin(LOOK + PI) * 4.4, UP.TOP + 1.9, 0.6 + Math.cos(LOOK + PI) * 4.4], at: [0, UP.TOP + 1.5, 0.6], fov: 50 }]); scene('result', 'scene'); SN.music(7); SN.play('rank', 1); H.result(last, pics(), { emb: EMB });
  }
  // 空の果て
  function endless() {
    var first = !(cnt.beyond > 0), wz = first || st.sc !== 'title' ? 0 : 0.65; ready(); function go() { F.leave(); F.endless(api.seed); st.S = null; A.stage(null); A.put(P); C.snap(P); st.bl = null; scene('play', 'play'); D.body.classList.add('far'); SN.music(6); later(wz, function () { H.zone('空の果て', '行けるところまで、どこまでも'); }); H.rule(true, Math.max(F.rec.end, UP.TOP + 100)); N.clear(); tip('life', 1, 6); }
    if (!first) { SN.play('go', 1); white(0.6); go(); return; } cnt.beyond = 1; keep(); F.mode = 'end'; SN.music(8); P.put(0, UP.TOP, 0.6, LOOK); stage(duo(0, UP.TOP, 0.6, LOOK, 0.46, { lx: -0.45, face: 'surprise' }, { lx: -0.45, face: 'normal' })); C.play([{ t: 0, eye: [Math.sin(LOOK) * 3.2, UP.TOP + 1.6, 0.6 + Math.cos(LOOK) * 3.2], at: [0, UP.TOP + 1.3, 0.6], fov: 44 }, { t: 6, eye: [Math.sin(LOOK) * 3.0, UP.TOP + 1.5, 0.6 + Math.cos(LOOK) * 3.0], at: [0, UP.TOP + 1.3, 0.6], fov: 44 }]); story(UP.TALK.beyond, null, go);
  }
  function over(dt) {
    H.ways(null);     var o = st.over; o.t += dt; if (!o.sh && o.t < 1.5) { W.step(dt); P.step(dt, UP.blank()); P.ev.length = 0; } if (o.sh || o.t < 1.15) return; o.sh = 1; SN.play('over', 1); SN.music(7); white(1); var it = F.en.last.it, a = UP.TOP, r = F.en.route, i; if (it.st && (it.st.k === 'crumble' || it.st.k === 'blink')) for (i = r.length - 1; i >= 0; i--) if (!r[i].it.st && !r[i].it.cut && r[i].it.by <= it.by) { it = r[i].it; break; }      // 消える足場の上では、おわらない
    H.noDrop(); P.put(it.x, it.y + 0.02, it.z, P.yaw); A.put(P); A.end(o.d.best); C.snap(P, P.yaw + 0.5);
    H.over({ y: o.d.y, nw: o.d.best, top: F.rec.end, cmp: 'てっぺんから、さらに ' + Math.max(0, Math.floor(o.d.y - a)) + ' m　／　' + UP.clock(o.d.t) }); F.keep();
  }

  // ---- 画面のボタン ----
  function menu(on) { if (on) { H.ways(null); H.menu({ title: st.sc === 'title', flag: F.mode === 'play' }); SN.play('open', 1); SN.hush(1); } else { H.close(); SN.hush(0); SN.play('ui', 1); } N.clear(); }
  // 道の地図：ひと休みの画面と、アルバムから開く。とじると、開いた所へもどる
  function chart() { var pl = st.sc === 'play', ph = [], i; st.cf = H.wall; for (i = 0; i < 18; i++) ph.push(album[slot(i)] ? 1 : 0); H.chart(W, { y: pl ? (F.en ? UP.TOP : Math.min(P.y, UP.TOP)) : null, lane: F.lane, who: P.who, face: $('#pt-' + IDS[P.who]), ways: F.rec.ways, nw: sum(F.rec.ways), photos: ph, np: sum(ph), flags: pl && F.run ? F.run.flags.join('') : '000000' }); SN.play('open', 1); N.clear(); }
  function still() { return H.wall === 'menu' || H.wall === 'album' || H.wall === 'chart'; }
  function act(n) {
    if (lost || !F) { if (n === 'map') leave('quit'); return; }
    switch (n) {
      case 'begin': if (F.saved() && !st.sure) { st.sure = 1; $('#s-go small').textContent = '旗のつづきが消えます。\nもう一度おすと始めます'; SN.play('no', 1); return; } begin(); break;
      case 'resume': resume(); break; case 'endless': endless(); break; case 'again': SN.play('go', 1); ready(); endless(); break;
      case 'menu': if (st.sc === 'title' || st.sc === 'play') menu(true); break; case 'album': H.album(pics()); SN.play('open', 1); break; case 'chart': chart(); break;
      case 'back': if (H.wall === 'chart') { SN.play('ui', 1); if (st.cf === 'album') { H.album(pics()); H.pick($('#a-chart'), true); } else { H.menu({ title: st.sc === 'title', flag: F.mode === 'play' }); H.pick($('#m-chart'), true); } N.clear(); } else if (H.wall === 'menu') menu(false); else if (H.wall === 'album') { H.close(); SN.play('ui', 1); if (st.sc === 'title') H.pick($('#s-alb'), true); } else if (st.sc === 'title') leave('quit'); break;
      case 'flag': menu(false); F.back(); break; case 'home': SN.hush(0); H.close(); SN.play('ui', 1); title(); break;
      case 'map': leave('quit'); break; case 'title': leave('title'); break; case 'clear': leave('clear', { data: last }); break;
    }
  }
  function set(k) { if (k === 'mute') { SN.mute(opt.mute); post('mute', { muted: opt.mute }); } if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); if (k === 'cam') N.speed = opt.cam; if (k === 'flip') N.flip = opt.flip; if (k === 'calm') A.calm = opt.calm; if (k === 'q') { level(true); draw(); } keep(); }

  // ================= 時間を進める =================
  var I = UP.blank();
  function sim(dt) {
    var s = N.poll(dt), h = s.hit, i, n, c, w, pl; if (h.mute) { setMute(!opt.mute); post('mute', { muted: opt.mute }); H.say(opt.mute ? '音を消しました' : '音を出します'); } if (h.menu) { if (still()) act('back'); else if (!H.wall && (st.sc === 'play')) menu(true); }
    H.tick(dt); if (still()) return; st.t += dt; SP.t += dt; if (SP.boom !== st.hr) { st.hr = SP.boom; if (st.sc === 'play') SN.play('hanabi', 0.5); } for (i = 0; i < st.q.length; i++) if (st.q[i].t <= st.t) { var f = st.q.splice(i--, 1)[0].f; f(); }
    st.fl = Math.max(0, st.fl - dt * 1.9); st.wh = Math.max(0, st.wh - dt * 2.2); pl = st.sc === 'play' && (F.mode === 'play' || F.mode === 'endless');
    if (pl) {
      c = Math.cos(C.yaw); w = Math.sin(C.yaw); I.mx = c * s.sx - w * s.sy; I.mz = -w * s.sx - c * s.sy; I.jumpHold = !!s.hold.jump; if (h.cam) { if (F.fork && P.st === 'ground') F.turn(); C.reset(); } F.look = Math.atan2(C.fw[0], C.fw[2]); flagKey(s, dt);
      n = cl(Math.ceil(dt / 0.0175), 1, 5); for (i = 0; i < n; i++) { I.jump = !i && !!h.jump; I.dash = !i && !!h.dash; I.swap = !i && !!h.swap; F.tick(dt / n, I); if (F.mode !== 'play' && F.mode !== 'endless') break; }
      pl = st.sc === 'play'; if (pl) { mate(); guide(dt); }
    } else if (st.sc !== 'over') W.step(dt);
    if (st.sc === 'title' || st.sc === 'result') fidget(dt); if (st.sc === 'photo' && st.sh) shoot(dt); if (st.sc === 'over') over(dt);
    A.step(dt, P, pl ? F.next : null); V.tick(dt, W.items); C.step(dt, P, { look: pl ? s.look : null, next: pl ? F.next : null, follow: opt.follow, calm: opt.calm, roof: W.ceil(P.x, P.z, P.y, 2.4, 0.25), hit: inside });
    if (st.bl) { var b = st.bl; b.t += dt; i = cl(b.t / b.s, 0, 1); i = i * i * (3 - 2 * i); for (n = 0; n < 3; n++) { C.eye[n] = lerp(b.a.eye[n], C.eye[n], i); C.fw[n] = lerp((b.a.at[n] - b.a.eye[n]) / 5, C.fw[n], i); } n = Math.hypot(C.fw[0], C.fw[1], C.fw[2]) || 1; C.fw = [C.fw[0] / n, C.fw[1] / n, C.fw[2] / n]; C.fov = lerp(b.a.fov, C.fov, i); if (b.t >= b.s) st.bl = null; }
    // くずれて落ちた足場・市電の鈴
    for (i = 0; i < W.mov.length; i++) { var it = W.mov[i]; if (it.st && it.st.k === 'crumble' && it.al === 0 && it.fell > st.felt) { SN.play('crash', 1, at(it)); SP.fire('dust', at(it)); } else if (it.st && it.st.k === 'bubble' && it.al === 0 && it.fell > st.felt) { SN.play('pop', 1, at(it)); SP.fire('burst', at(it), { r: it.o.r || 1.3 }); } } st.felt = W.t;
    st.ding -= dt; if (pl && st.ding < 0 && W.trams) for (i = 0; i < W.trams.length; i++) { it = W.trams[i]; if (Math.hypot(it.x - P.x, it.y - P.y, it.z - P.z) < 13) { SN.play('ding', 0.8, at(it)); st.ding = 11; break; } }
    var o = W.wind(P.x, P.y + 0.6, P.z); SN.tick(dt, { y: P.y, fall: pl && P.falling ? sm(8, 30, -P.vy) : 0, gust: Math.min(1, Math.hypot(o.x, o.z) / 3), warn: o.warn, up: P.up > 0, ride: pl && P.st === 'ride' ? cl(P.rv / 10, 0.25, 1) : 0, rk: st.rk });
  }
  // 旗へもどる：長おし（空の果てでは、おわりにする）
  function flagKey(s, dt) { if (!s.hold.flag) { st.hold = 0; st.free = true; } else if (st.free) { st.hold += dt / 0.55; if (st.hold >= 1) { st.hold = 0; st.free = false; if (F.mode === 'endless') F.give(); else F.back(); } } H.hold(st.hold, F.mode === 'endless' ? 'ここで おわりにする' : F.flag() ? '旗へもどる' : '港へもどる'); }
  // 旗の所では、相棒も出てならぶ
  function mate() {
    var i = F.near, m = A.mt, f, a, x, z, r, d, b = null, bd = 9; if (i < 0 || !W.flags[i] || W.flags[i].small || P.st !== 'ground') { if (i < 0) m.on = 0; return; } f = W.flags[i];
    if (!m.on && m.k <= 0) { for (a = 0; a < 14; a++) { x = f.x + Math.sin(a / 14 * TAU) * 1.05; z = f.z + Math.cos(a / 14 * TAU) * 1.05; r = W.ground(x, z, f.y, 0.25, 0.3, 0.3); if (!r.ref || Math.abs(r.y - f.y) > 0.12 || !W.free(x, z, f.y)) continue; d = Math.abs(Math.hypot(x - P.x, z - P.z) - 1.35); if (d < bd && Math.hypot(x - P.x, z - P.z) > 0.8) { bd = d; b = [x, z]; } } if (!b) return; m.on = 1; m.x = b[0]; m.z = b[1]; m.y = f.y; m.it = f.it; m.dy = f.y - f.it.y; m.act = null; }
    if (m.on) { d = Math.hypot(P.x - m.x, P.z - m.z); if (d > 0.5) m.yaw = Math.atan2(P.x - m.x, P.z - m.z); }
  }
  // 案内：道しるべの光・操作の案内・ときどきのひとこと
  function guide(dt) {
    var n = F.next, g = P.st === 'ground', w = opt.guide ? (F.fork ? 0.4 : F.mode === 'play' && F.run.hi < 16 ? 0.7 : 4.5) : 1e9, b = P.gnd, on = !!b && (F.en ? (F.at < 0 ? !b.it || b.it.en === undefined : !!b.it && b.it.en === F.at) : F.cur ? b.it === F.cur : !b.it), i, q; st.gd += ((g && F.still > w && n ? 1 : 0) - st.gd) * (1 - Math.exp(-dt * 3)); st.tp -= dt; st.idle += dt; if (P.m > 0.1) st.idle = Math.min(st.idle, 8);
    if (st.idle > 24 && st.t - st.bt > 20) { st.idle = 0; bit('idle'); } if (st.tp > 0 || !n || !g) return; var S = n.st && n.st.k, m = F.still > 9 ? 9 : 2;
    if (F.fork) { if (F.still > 0.8 || !F.cur) tip('fork', 3, 7); return; }
    if (on && F.need === 'z') { for (i = 0; i < W.rides.length; i++) if (W.rides[i].to === n) { if (tip(W.rides[i].k, m, 6)) return; } } if (on && F.need === 'l' && tip('shot', m, 6)) return; if (n.o.tone !== undefined && n.o.tone !== P.who && tip(P.who ? 'tone0' : 'tone1', F.still > 5 ? 9 : 4, 6)) return; if (S === 'bubble' && tip('bub', 2)) return; if ((S === 'car' || on && b.it && b.it.st && b.it.st.k === 'car') && tip('car', 2)) return;
    if (F.need === 'u') { q = W.wind(n.x, n.y - 1.2, n.z).w; for (i = 0; i < W.winds.length && !(q && q.skin); i++) if (W.winds[i].skin && Math.hypot(W.winds[i].x - P.x, W.winds[i].z - P.z) < 6 && Math.abs(W.winds[i].y0 - P.y) < 6) q = W.winds[i]; if (q && q.skin && on) { if (tip(q.skin === 'water' ? 'jet' : 'steam', 2)) return; } } if (!F.en && st.t - st.t0 > 20) for (i = 0; i < W.links.length; i++) { q = W.links[i].it; if (b.it !== q && Math.abs(q.y - P.y) < 3 && Math.hypot(q.x - P.x, q.z - P.z) < 5.5) { if (tip('ita', 2)) return; } }
    if (on && F.need === 'r') { if (tip(P.who ? 'r1' : 'r0', m, 7)) return; } if (on && F.need === 's') { if (tip(P.who ? 's0' : 's1', m, 7)) return; } if (on && 'ubm'.indexOf(F.need) >= 0 && tip(F.need, 2, 6)) return; if (on && F.mode === 'play' && F.still > 1.2 && (F.run.hi > UP.ZONES[1].y || F.rec.clear)) for (i = 0; i < W.cuts.length; i++) if (W.cuts[i].from === b.it && tip('x', 3, 8)) return; if (S === 'crumble' && tip('crumble', 2)) return; if (S === 'blink' && tip('blink', 2)) return; if (P.y > 184 && P.y < 196 && F.mode === 'play' && tip('gust', 2)) return;
    if (F.need === 'j' && n.y - P.y > 1.7 && tip('climb', 2)) return; for (i = 0; i < W.photos.length; i++) { q = W.photos[i]; if (!q.got && Math.abs(q.y - P.y) < 3.5 && Math.hypot(q.x - P.x, q.z - P.z) < 7 && F.mode === 'play') { if (tip('photo', 2)) return; } } if (st.t - st.t0 > 26) tip('cam', 1);
  }

  // ================= 描く =================
  // 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・f 見える遠さ・p ただよう物・g 残像）
  //   a = すみの暗さ・w = 遠くの足場にも落ちる影（どちらも、低い設定とスマホでは使わない）
  var LV = [{ d: 2, s: 4, f: 150, p: 90, g: 1, a: 1, w: 1 }, { d: 1.5, s: 4, f: 150, p: 90, g: 1, a: 1, w: 1 }, { d: 1.25, s: 4, f: 150, p: 80, g: 1, a: 1, w: 1 }, { d: 1, s: 4, f: 150, p: 80, g: 1, a: 1, w: 1, n: 1 }, { d: 1, s: 4, f: 140, p: 70, g: 1, a: 0, w: 1 }, { d: 1, s: 2, f: 130, p: 60, g: 1 }, { d: 0.85, s: 2, f: 120, p: 44, g: 1 }, { d: 0.7, s: 2, f: 100, p: 30, g: 0 }, { d: 0.58, s: 2, f: 80, p: 18, g: 0 }], q = { step: 0, n: 0, acc: 0, skip: 40, av: 0 };
  function level(fresh) { var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 7; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.n; K.fx.w = 0; var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.n = q.acc = 0; }
  function watch(ms) { if (q.skip > 0) { q.skip--; return; } if (ms > 250 || opt.q !== 'auto') return; q.acc += ms; if (++q.n < 50) return; q.av = q.acc / q.n; q.acc = q.n = 0; if (q.av > 20.5 && q.step < LV.length - 1) { q.step++; level(); } }
  // 日なた・日かげ：胸から太陽の向きへ、足場に当たるかを調べる
  function sun(g, s) { var i, k = 1, L = s.L, x, y, z; for (i = 1; i < 15; i++) { x = g.x + L[0] * i * 0.85; y = g.y + 1 + L[1] * i * 0.85; z = g.z + L[2] * i * 0.85; if (W.push(x, z, y, 0.12, 0.05, 0)[2]) { k = 0; break; } } g.shd = k; }
  function amb(g, s) { var a = [], m = 0, i, w = [0.80, 0.84, 0.95]; if (g.shd === undefined) sun(g, s); if (g.sh === undefined) g.sh = g.shd; g.sh += (g.shd - g.sh) * 0.14; for (i = 0; i < 3; i++) { a[i] = 0.62 * s.lit[i] + 0.42 * s.shd[i]; m += a[i] / 3; } g.f.amb = g.f.amb || [1, 1, 1]; for (i = 0; i < 3; i++) g.f.amb[i] = cl((a[i] + (m - a[i]) * 0.45) * 1.15 * lerp(w[i], 1, g.sh), 0.42, 1.3); }
  function inside(x, y, z, r) { return W.push(x, z, y - r / 2, r, r, 0)[2]; }
  var fc = 0;
  // 線とふちの光の太さ：近い人に合わせる。小さく写る人は、線を弱く
  function cel(L, cam, h, s) {
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(cam.fov / 2)) / ps, dn = 99, e = cam.eye, f = cam.fw, r = Math.hypot(f[0], f[2]) || 1, rt = [-f[2] / r, 0, f[0] / r], up = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], ln; L.forEach(function (g) { var q = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, q); g.f.px = q * cam.px; g.f.far = q > 9; g.f.ink = cl(Math.pow(pm / q / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / q / 200, 0.7), 0.2, 1); });
    ln = { px: ps, lineR: cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2), rimW: cl(0.0031 * pm / dn, 2.1, 8), hair: cl(pm / dn / 640, 0.26, 1) }; [K.back, K.back2].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = (j ? 0.55 : 0.80) * sm(-0.1, 0.7, l); }); return ln;
  }
  function draw(o) {
    if (lost) return; o = o || {}; var w = cv.width, h = cv.height, cam = C.cam(w, h), lv = LV[q.step], e = cam.eye, fw = cam.fw, s = UP.skyAt(Math.max(0, e[1] - 1.2)), L = A.seen(), g = A.lead, S = A.scene, c, i, r, pl = st.sc === 'play' || st.sc === 'over', near = Math.hypot(P.x - e[0], P.y + 0.9 - e[1], P.z - e[2]); fc++;
    if (pl) g.f.di = 0.12 + 0.88 * sm(0.45, 1.0, near); K.light = s.L; var bk = KV.nrm([fw[0] * 0.7 + s.L[0] * 0.5, 0.55, fw[2] * 0.7 + s.L[2] * 0.5]); K.back = bk; K.rim = s.rim; K.back2 = KV.nrm([-s.L[0] + fw[0] * 0.5, 0.25, -s.L[2] + fw[2] * 0.5]); K.rim2 = [s.shd[0] * 0.5, s.shd[1] * 0.55, s.shd[2] * 0.62];
    L.forEach(function (g, i) { if ((fc + i) % 4 === 0) sun(g, s); g.pose(); amb(g, s); if (o.photo) for (var j = 0; j < 3; j++) g.f.amb[j] = lerp(g.f.amb[j], [1.10, 1.06, 1.02][j], 0.62); });
    if (o.photo) K.light = KV.nrm([s.L[0] * 0.55 - fw[0] * 0.8, 0.62, s.L[2] * 0.55 - fw[2] * 0.8]);      // 写真：カメラのフラッシュ（逆光でも、顔が暗くならない）
    L.forEach(function (g) { g.build(cam); g.tr = lv.g && !opt.calm && !S ? g.trail() : []; if (g.tr.length) g.ghost(g.tr, cam, w, h); }); IDS.forEach(function (id) { FR[id].drift = 0; FR[id].build(A.t, cam); });
    // 影：足場に落ちる影（まわり 14 m）と、体の中の影
    gl.disable(gl.BLEND); c = S ? [(GS.kurenai.x + GS.aoi.x) / 2, g.y, (GS.kurenai.z + GS.aoi.z) / 2] : [P.x, P.y, P.z]; K.shown = L.map(function (g) { return g.f; }); V.shadow(s, c); V.wideOn = !!lv.w && !!V.depth; V.wide(s, P.y); var all = K.shown, a = L[0], b = L[1], gap = b ? Math.hypot(a.hip[0] - b.hip[0], a.hip[1] - b.hip[1], a.hip[2] - b.hip[2]) : 0, ln = CEL ? cel(L, cam, h, s) : {}; if (CEL) { L.forEach(function (q) { q.f.mid = q.hip.slice(); }); K.shadowPass(1.18); } else if (b && gap < 2.6) K.shadowPass((a.hip[0] + b.hip[0]) / 2, (a.hip[1] + b.hip[1]) / 2, (a.hip[2] + b.hip[2]) / 2, 1.18 + gap / 2); else { K.shown = [g.f]; K.shadowPass(g.hip[0], g.hip[1], g.hip[2], 1.18); K.shown = all; }
    // 着地の輪：真下の足場に出す（上るときの、いちばんの目やす）
    var D0 = { pl: [c[0], c[1] + 0.95, c[2]], py: c[1], b0: [g.x, g.y, g.z, 0.40], far: lv.f, see: pl }; if (pl && P.st === 'ride' && W.rides[P.rd].k === 'zip') D0.grip = [P.x, P.y, P.z, P.yaw]; if (b) D0.b1 = [b.x, b.y, b.z, 0.40]; if (pl && P.st !== 'ground' && P.st !== 'climb') { r = W.ground(P.x, P.z, P.y, BK.FOOT, 0.1, 40); if (r.ref) { D0.ring = [P.x, r.y, P.z, cl(0.42 + (P.y - r.y) * 0.014, 0.42, 0.75)]; D0.rc = P.who ? [0.35, 0.80, 1.3, 0.85] : [1.35, 0.42, 0.62, 0.85]; D0.b1 = [P.x, r.y + 0.01, P.z, 0.34]; } }
    st.cam = cam; V.sky.clouds(cam, s, A.t, w, h); K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); V.draw(cam, s, A.t, D0); if (lv.a && V.depth) V.depth.run(cam); else if (CEL && V.zed) V.zed.grab(); var fo = V.depth && S && (o.photo || lv.a && !opt.nofo); V.sky.draw(cam, s, A.t, 1, fo && !o.photo); if (fo) V.depth.focus(cam, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2]), o.photo ? 5.5 : 5, !lv.a, o.photo); L.forEach(function (g) { if (g.tr.length) g.over(); }); K.draw(cam, CEL ? { at: g.hip, scene: V.zed ? function (d) { V.zed.put(cam, d); } : null } : {}); V.over(cam, s);
    SP.build(cam, s, { P: P, hush: !!S, c: [e[0] + fw[0] * 5, e[1] + fw[1] * 5, e[2] + fw[2] * 5], cnt: lv.p, life: V.life && V.life.fx, nx: pl ? heads() : null, idle: pl ? st.gd : 0, best: !pl || F.broke ? 0 : F.old }); SP.draw(cam); L.forEach(function (g) { g.light(cam); }); IDS.forEach(function (id) { FR[id].draw(cam); });
    // 速さの線：落ちるとき・ダッシュ
    i = opt.calm || !pl || o.photo ? 0 : P.falling ? 0.75 * sm(9, 27, -P.vy) : P.st === 'slide' || P.st === 'gdash' ? 0.42 : P.st === 'rise' ? 0.30 : P.st === 'shot' ? 0.5 * sm(4, 16, P.vy) : P.st === 'ride' ? 0.34 * sm(5, 11, P.rv) : 0; if (i > 0.02) { r = C.on(cam, g.hip); if (r) FR[g.id].lines(i, A.t, cam.as, r[0], r[1]); }
    i = o.photo ? 0 : Math.max(st.fl * st.fl * (opt.calm ? 0.45 : 1), cl(st.wh * (opt.calm ? 0.5 : 1), 0, 1) * 0.92); ln.glow = s.glow; ln.th = s.th; ln.vig = 0.22; ln.sat = 1.05; ln.ray = lv.a && !opt.calm ? UP.sunRay(cam, s) : null; ln.flash = [1, 1, 1, cl(i, 0, 1)]; K.end(ln); SN.ear = e; r = Math.hypot(fw[0], fw[2]) || 1; SN.right = [-fw[2] / r, 0, fw[0] / r];
  }
  // 道しるべの行き先：分かれ道では 3 本とも（道の色で）
  function heads() { var n = F.next; if (!n) return null; if (F.fork && P.st === 'ground') return F.nexts.filter(function (e) { return !e.x; }).map(function (e) { var q = e.n.it; return { x: q.x, y: q.y, z: q.z, c: e.lane % 3, on: e === F.pk }; }); return [{ x: n.x, y: n.y, z: n.z, c: F.en ? 1 : F.nexts[0] ? F.nexts[0].lane % 3 : 1, on: true }]; }
  // 分かれ道の札：入口の上に、道の名前。画面の外の道は、右か左のはしに
  function cards() {
    var on = st.sc === 'play' && F.mode === 'play' && F.fork && P.st === 'ground' && !H.wall && st.cam; st.fk = on ? st.fk + 1 : 0; if (st.fk < 14) { H.ways(null); return; } var cam = st.cam, r = [-cam.fw[2], cam.fw[0]], L = [];
    F.nexts.forEach(function (e) { if (e.x) return; var q = e.n.it, l = W.lane[e.lane], o = C.on(cam, [q.x, q.y + 1.0, q.z]), d = r[0] * (q.x - P.x) + r[1] * (q.z - P.z), c = { l: l, sel: e === F.pk, done: !!F.rec.ways[l.id], e: 0 }; if (o && o[0] > 0.03 && o[0] < 0.97) { c.x = o[0]; c.y = 1 - o[1]; } else { c.e = d < 0 ? -1 : 1; c.x = d < 0 ? 0 : 1; c.y = 0.52; } L.push(c); }); H.ways(L);
  }
  function show() {
    if (st.sc === 'play') cards(); else H.ways(null);
    if (st.sc !== 'play' && st.sc !== 'over') return; var r = F.run, en = F.en; if (!r) return; var top = en ? F.rec.end : F.rec.best; if (en) H.rule(true, Math.max(top, P.y, UP.TOP + 100));
    H.show({ y: P.y, name: en ? '空の果て' : UP.ZONES[UP.zoneAt(P.y)].name, who: P.who, t: en ? en.t : r.t, photos: sum(r.photos) + '/18', way: en || !W.lane[F.lane] || W.lane[F.lane].zone !== UP.zoneAt(P.y) || !F.vis[F.lane] ? null : W.lane[F.lane], lights: en ? en.life + '/3' : sum(r.lights), flags: en ? '' : r.flags.join(''), best: en ? (F.rec.end > UP.TOP + 1 ? F.rec.end : 0) : top, drop: F.drop });
  }
  var lastT = 0, fps = 16.7;
  function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { lastT = 0; return; } var ms = lastT ? t - lastT : 16.7; lastT = t; sim(cl(ms / 1000, 0.001, 0.07)); if (still()) return; draw(); show(); watch(ms); fps += (ms - fps) * 0.05; if (api.fps) H.fps((1000 / fps).toFixed(0) + 'fps ' + LV[q.step].d + ' ' + cv.width + '×' + cv.height + ' / ' + V.calls); }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden); if (D.hidden && F && F.run) F.keep(); lastT = 0; });
  if (EMB) D.body.classList.add('emb'); $('#s-map').addEventListener('click', function () { if (!F) leave('quit'); });
  boot().catch(function (e) { window.ERR = String(e && e.stack || e); var t = '読みこみに失敗しました。マップへもどって、もう一度入ってください。'; if (H) H.fail(t); else $('#loadp').textContent = t; });
})();
