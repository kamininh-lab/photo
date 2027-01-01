// 第6章 第3話「城山」：進行係。読みこみ・1 こまの流れ・描く順番・記録・本体（index.html）とのやりとり（第2話の so_main.js と同じ作り）
//   本体のセーブには触らない。この端末に 'rebell_shiro_v1'（設定・つづき・切手・いちばんよい評価・坂くだりの時間）と 'rebell_shiro_ghost'（坂くだりの、いちばん速い走り）だけを残す
//   アドレスの # に付ける しるし：in = 本体の中で開いた・touch 指・mute 音なし・low 軽い絵・fps・manual（検査用：自分では動かない）
(function () {
  'use strict';
  var D = document, KV = window.KV, UP = window.UP, S = UP.SO, CO = UP.CO, M = KV.M, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, TYPE = 'rebell-shiro', BK = 'rebell_shiro_v1', TAG = location.hash.slice(1).split('-');
  function $(s) { return D.querySelector(s); } function tag(n) { return TAG.indexOf(n) >= 0; }
  var EMB = window.parent !== window && tag('in'), cv = $('#view'), K, gl, V, SP, X, N, SN, H, C, P, W, SC, HE, PR, GS = {}, FR = {}, lost = false, LOW = false, api = window.SHIRO = { log: [], manual: tag('manual') };

  // ---------- この端末に残す物 ----------
  var opt = { bgm: 0.6, sfx: 0.8, inv: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, soft: false, q: 'auto' }, sv = { opt: opt, s: null, best: null, tt: 0, kitte: 0, n: 0 };
  function num(x, a, b) { x = +x; return x >= a && x <= b ? x : a; }
  (function () { var q, k, r; try { q = JSON.parse(localStorage.getItem(BK) || '{}') || {}; } catch (_) { return; } for (k in opt) if (q.opt && typeof q.opt[k] === typeof opt[k]) opt[k] = q.opt[k]; opt.bgm = num(opt.bgm, 0, 1); opt.sfx = num(opt.sfx, 0, 1); if (!/^(auto|high|low)$/.test(opt.q)) opt.q = 'auto'; sv.n = Math.floor(num(q.n, 0, 1e6)); sv.kitte = num(q.kitte, 0, 4095) | 0; sv.tt = num(q.tt, 0, 36000); if (q.best && /^[SABCD]$/.test(q.best.r)) sv.best = { r: q.best.r, t: num(q.best.t, 0, 1e6) }; r = q.s; if (r && ['open', 'a0', 'a1', 'a2', 'a3', 'a4', 'mid', 'b0', 'b1', 'b2', 'b3', 'guard', 'end'].indexOf(r.cp) >= 0) { sv.s = { cp: r.cp, t: num(r.t, 0, 1e6) }; ['f', 'm', 'p', 'x', 'h', 'o'].forEach(function (k) { sv.s[k] = Math.floor(num(r[k], 0, 9999)); }); } })();
  function keep() { try { localStorage.setItem(BK, JSON.stringify(sv)); } catch (_) { } }

  // ---------- 本体とのやりとり ----------
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function mute(on, tell) { if (SN && SN.muted !== on) SN.mute(on); if (tell) post('mute', { muted: on }); }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') mute(!!d.muted); });

  // ---------- いまのようす。sc = title はじめ・play 走っている・scene 場面・done 終わりの窓 ----------
  //   時計は 3 つ：T = 本当の時間、w = 二人の時間（ゆっくりになる）、wt = 町と空の時間（日が止まっている間は、進まない）
  var st = { sc: 'title', T: 0, w: 0, wt: 40, flow: 0, flowTo: 0, slow: 1, stop: 0, late: [], told: {}, fl: 0, white: 0, dark: 0, hintT: 0 };
  var Z = api.Z = { EMB: EMB, opt: opt, sv: sv, st: st, cv: cv, GS: GS, FR: FR, deco: [], move: null, hold: {}, holdT: 0, R: null, keep: keep, post: post, later: function (sec, f) { st.late.push([st.T + sec, f]); }, once: function (k) { if (st.told[k]) return false; st.told[k] = 1; return true; } };
  Z.newRace = function (o) { UP.NORI.setRun(o.run); return Z.R = UP.newRace(o); };
  // 場面の切れ目：前の場面の物を、のこさず片づける
  Z.wipe = function () { SC.stop(); st.late = []; st.slow = 1; st.stop = 0; st.white = st.dark = st.fl = 0; st.flow = st.flowTo = 0; UP.sky.k = 0; Z.move = null; Z.deco.length = 0; Z.focus = null; P.hide = [0, 0]; P.script = P.old = null; P.auto = true; P.foes.forEach(function (f) { f.on = false; }); P.me.forEach(function (m) { m.nobike = 0; m.rd.w = 1; m.rd.free = m.rd.off = null; m.rd.foot = 0; m.bk.q.nk = undefined; m.bk.q.gw = null; m.g.yaw = 0; m.g.arms = null; }); C.titleAt = null; C.free = false; X.noBag = false; X.stillOn = true; X.clear(); SP.clear(); HE.wipe(); PR.wipe(); H.why(null); H.hush(); H.card(null); H.secs(false); q.cut = 1; };

  // ---------- 読みこみ ----------
  var next = function () { return new Promise(function (r) { setTimeout(r, 12); }); };
  function bytes(t) { var a = atob(t.textContent.trim()), u = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); t.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    var i, J, t0 = performance.now(), t1, js,
      pc = /Windows NT/.test(navigator.userAgent) && !(navigator.deviceMemory < 8), fin = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches, tch = tag('touch') || fin && !EMB && !pc;      // fin 指の端末・pc 指でもさわれる ふつうの PC（メモリーが 8 GB より少ない物は、のぞく）・tch はじめから指のボタンを出す。本体の中では、本体がわたす touch のしるしに合わせる
    H = Z.H = UP.newHud({ act: act, set: set, opt: opt, sv: sv, EMB: EMB, snd: function (n) { if (SN) SN.play(n, 1); } }); H.course(CO.SEC, CO.END);
    try { K = Z.K = KV.create(cv, { shadow: 1024 }); } catch (e) { H.fail('この端末では、3Dの画面を表示できません。新しいブラウザー（Edge・Chrome・Safari など）で開いてください。'); api.err = 'webgl'; return; }
    if (!window.DecompressionStream) { H.fail('ブラウザーが古いため、3Dのモデルを開けません。新しいブラウザーで開いてください。'); api.err = 'old'; return; }
    gl = K.gl; if (!tag('nothrift')) UP.thrifty(gl); K.lineK = 0.00115; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (SN) SN.pause(true); H.fail('表示が止まりました。このページを、もう一度開いてください。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    H.load('夕方の鹿児島の地図を、ひろげています', 0.02); await next(); await UP.openMap(); await next(); CO.carve(); await next(); await UP.openFar(); api.log.push('map ' + (performance.now() - t0 | 0));
    for (i = 0; i < 2; i++) { H.load(UP.NAME[IDS[i]] + 'が、坂の上へ むかっています', 0.08 + i * 0.22); await next(); js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); } IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); api.log.push('models ' + (performance.now() - t0 | 0));
    LOW = Z.LOW = UP.LOW = (fin || tch) && !pc || opt.q === 'low' || tag('low'); SN = Z.SN = UP.newSound(); SN.vol(opt.bgm, opt.sfx); if (tag('mute')) SN.mute(true); await UP.openMieru(LOW); UP.CITY_AT = [-340, -230]; V = Z.V = UP.newView(K, { atlas: LOW ? 256 : 512, low: LOW }); J = V.jobs.concat(SN.jobs); t1 = performance.now(); for (i = 0; i < J.length; i++) { try { J[i](); } catch (e) { e.message = 'job ' + i + ': ' + e.message; throw e; } if (performance.now() - t1 > 24) { H.load(i < J.length * 0.34 ? '沈まない夕日を、描いています' : i < J.length * 0.72 ? '止まった街を、ならべています' : i < J.length * 0.9 ? '城山の木と、坂の道をつくっています' : 'エンジンの音を、合わせています', 0.52 + 0.46 * (i + 1) / J.length); await next(); t1 = performance.now(); } }
    SP = Z.SP = UP.newSpark(K, { items: [], flags: [], marks: [], rides: [], winds: [], lights: [], photos: [], t: 0, who: 0 }); C = Z.C = UP.newCamera(Z); PR = Z.PR = UP.newProps(Z); HE = Z.HE = UP.newCourier(Z); P = Z.P = UP.newCrew(Z); X = Z.X = UP.newRideFx(Z); X.calm = opt.calm; if (LOW) X.cnt = 0.6; SC = Z.scene = UP.newScenes(Z); W = Z.W = UP.newFlow(Z); V.each = function (put) { P.put(put); HE.put(put); PR.put(put); };
    N = UP.newInput(cv, { kind: function (k) { H.kind(k); if (k === 'pad' && !lost) SN.start(); }, busy: H.busy, ui: H.ui }); level(true); addEventListener('resize', function () { level(true); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (!lost) SN.start(); }, true); });      // 音は、押したときにしか始められない
    addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') N.setKind('touch'); if (!D.hasFocus()) try { window.focus(); } catch (_) { } }, true);      // 枠の中で開いたとき、外を押したあとでも、画面を押せばキーがもどる
    i = tch ? 'touch' : 'key'; N.kind = i; H.kind(i); title(true); api.log.push('all ' + (performance.now() - t0 | 0)); Object.assign(api, { K: K, V: V, GS: GS, FR: FR, SP: SP, X: X, CO: CO, N: N, SN: SN, H: H, C: C, P: P, W: W, SC: SC, HE: HE, PR: PR, opt: opt, sv: sv, st: st, q: q, LV: LV, act: act, set: set, sim: sim, draw: draw, show: show, level: level, watch: watch, title: title, ready: true, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } });
    H.load('', 1); D.body.classList.add('ready'); requestAnimationFrame(tick); post('ready');
  }
  // 顔の絵：3D の頭を写して作る（第2話と同じ）
  function faces() {
    var z = 232; cv.width = cv.height = z; IDS.forEach(function (id, i) { var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.dry(); g.pose(); var h = g.head, e = [h[0], h[1] + 0.02, h[2] + 1.5], c = { eye: e, fw: [0, 0, -1], vp: M.mul(M.persp(21 * RAD, 1, 0.1, 10), M.look(e, [h[0], h[1] + 0.005, h[2]], [0, 1, 0])), px: 2 * Math.tan(10.5 * RAD) / z }; K.shown = [g.f]; g.f.amb = [1.05, 1.0, 0.99]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.back = KV.nrm(i ? [0.8, 0.5, -0.7] : [-0.8, 0.5, -0.7]); K.rim = i ? [0.95, 0.70, 0.55] : [1.20, 0.62, 0.42]; g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; K.begin(z, z, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end({ glow: 0.12, lineR: 1.7, hair: 0.5, rimW: 2.6, rimDir: [i ? 0.75 : -0.75, 0.66] }); var p = $('#pt-' + id); p.width = p.height = z; p.getContext('2d').drawImage(cv, 0, 0); g.face = 'auto'; });
  }

  // ---------- はじめの画面と、ボタン ----------
  function title(first) { Z.wipe(); st.sc = 'title'; Z.R = null; W.run = W.fresh('open'); W.run.go = 0; W.wait = W.count = 0; H.menu(false); H.done(null); H.scene(false); H.skip(false); H.hint(''); H.phase('a'); H.title(sv); H.mode('title'); SN.music('title'); SN.hush(0); SC.title(); C.shot('title', 0); }
  function act(n, v) {
    if (n === 'go') W.begin(); else if (n === 'cont') W.cont(); else if (n === 'time') W.time(); else if (n === 'secs') H.secs(true); else if (n === 'sec') { H.secs(false); W.pickup(v); } else if (n === 'album') H.album(true); else if (n === 'retry') { H.menu(false); W.retry(); } else if (n === 'title') title(); else if (n === 'quit') { keep(); post('quit'); }
    else if (n === 'skip') { if (SC.on) SC.skip(); }
    else if (n === 'menu') { H.menu(true, st.sc === 'play'); SN.hush(0.7); SN.still(true); }
    else if (n === 'back') { var w = H.wall; if (w === 'menu') { H.menu(false); SN.hush(0); SN.still(false); } else if (w === 'secs' || w === 'album') { H.secs(false); if (st.sc === 'done') W.again(); } }
  }
  function set(k, v) { opt[k] = v; if (k === 'calm') X.calm = v; if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); if (k === 'q') level(true); if (k === 'soft' && Z.R) { W.easy = v || W.fails > 1; Z.R.soft = W.easy; } keep(); }

  // ================= 1 こま =================
  function sim(dt) {
    var i, L, u, inp = N.poll(dt), hit = inp.hit, sc = st.sc, play = sc === 'play', c = { x: 0, y: 0, tb: false, sw: false }, d, R; if (hit.mute) mute(!SN.muted, true); if (H.wall && (play || sc === 'scene')) { if (hit.menu) act('back'); return; }
    if (hit.menu) { if (H.wall) act('back'); else if (sc === 'scene') act('skip'); else if (play) { act('menu'); return; } }
    st.T += dt; if (W.sent && st.T - W.sent > 3) W.stay(); for (i = 0, L = st.late; i < L.length; i++) if (L[i] && L[i][0] <= st.T) { u = L.splice(i--, 1)[0]; u[1](); if (st.late !== L) break; }
    if (st.sc === 'scene') { if (H.telling() && (hit.cut || hit.ok || hit.cross || hit.swap)) H.next(); SC.tick(dt); }
    play = st.sc === 'play'; R = Z.R; d = dt * (st.sc === 'scene' ? st.slow : 1); if (st.stop > 0) { st.stop -= dt; d *= 0.12; } st.w += d; st.flow += (st.flowTo - st.flow) * (1 - Math.exp(-dt * 1.3)); if (Math.abs(st.flow - st.flowTo) < 0.004) st.flow = st.flowTo; st.wt += d * st.flow;
    Z.hold = inp.hold; Z.holdT = inp.hold.cut ? Z.holdT + dt : 0;
    if (play && R) {
      if (W.wait <= 0) { c.x = inp.sx; c.y = (opt.inv ? -1 : 1) * inp.sy; c.tb = !!inp.hold.cut; c.sw = !!(hit.swap || hit.cross); if (api.bot) c = api.bot(R, d); } if (W.count > 0) R.idle(W.count); else { R.step(d, c); for (i = 0, L = R.ev.splice(0); i < L.length; i++) if (W.ON[L[i].k]) W.ON[L[i].k](L[i]); }
      W.tick(d, { ok: hit.ok || hit.tap, sw: hit.swap || hit.cross, hit: hit.cut });
    } else if (st.sc === 'done' && R && W.lastTime && R.P.v > 0) { if (R.P.v > 2.3 && R.P.s < CO.GOAL) R.step(d, {}); else R.P.v = 0; R.ev.length = 0; }
    if (Z.move) Z.move(d); P.step(d, c); HE.step(d); X.tick(d); PR.step(d); SP.t = st.w; C.step(dt); H.tick(dt); st.fl *= Math.exp(-dt * 3.4); H.fade(st.sc === 'title' ? 0 : cl(st.fl, 0, 1) * (st.sc === 'scene' ? 1 : 0.75)); H.white(st.dark || st.white, st.dark > 0); SN.tick(dt, { y: 0, fall: 0, gust: 0, up: false, still: 0, warn: 0 }); ride(dt, c);
  }
  // エンジンと風の音：いまの走りから
  function ride(dt, c) { var R = Z.R, B = R && R.P, T = R && R.T, q = P.sound || null; if (st.sc === 'play' && B) q = { on: 1, v: B.v, tb: B.tb ? 1 : 0, air: B.air ? 1 : 0, f: B.f, h: B.h[B.f], th: B.tb || B.v < 2 && Z.hold.cut ? 1 : 0.55, fall: B.st === 'fall' ? 1 : 0, bst: B.bT > 0 ? 1 : 0, gust: R.mode === 'guard' ? 0.35 + 0.65 * R.gust : 0, nami: B.nami ? 1 : 0, idle: W.count > 0 ? 1 : 0, foe: T.on ? { d: Math.abs(R.mode === 'guard' ? 6 : R.gap), v: T.v, h: T.h } : null }; SN.ride(dt, q); }

  // ================= 描く =================
  // 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・a すみの暗さ・l 細かい物を描く広さ・h 空を半分の細かさで）。ぼやけるのは最後にする
  var LV = [{ d: 2, s: 4, a: 1, l: 330 }, { d: 1.5, s: 4, a: 1, l: 330 }, { d: 1.25, s: 4, a: 1, l: 330 }, { d: 1, s: 4, a: 1, l: 330, n: 1 }, { d: 1, s: 2, a: 1, l: 330, n: 1 }, { d: 1, s: 2, a: 0, l: 240 }, { d: 0.85, s: 2, a: 0, l: 200, h: 1 }, { d: 0.7, s: 2, a: 0, l: 150, h: 1 }, { d: 0.58, s: 2, a: 0, l: 120, h: 1 }];
  // step いまの段・top はじめの段・b 1 こまごとの時間・t その合計・ok いまの段で、間に合っている・n 間に合った回数（50 こまで 1 回。間に合わないと 3 へらす）・k この段になってからの回数・up もどしてからの この回数のうちに重くなったら、しくじり・ng 段ごとの、しくじった回数・bad つづけて間に合わなかった回数・cut 絵が切れた・from きっちり毎秒 30 こまになりはじめた段・lock 画面のほうが 30 こまに止められている（そのときの 1 こまの時間）
  var q = { step: 0, top: 0, b: [], t: 0, skip: 40, av: 0, ok: false, n: 0, k: 0, up: 0, bad: 0, ng: LV.map(function () { return 0; }), cut: 0, from: -1, lock: 0 };
  function level(fresh) { var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 7; q.top = q.step; q.ng.fill(0); q.from = -1; q.lock = 0; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.n; K.fx.w = 0; if (V) V.reach(l.l / 330); var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.b = []; q.t = 0; q.ok = false; q.n = q.k = q.up = q.bad = 0; }
  // 50 こまごと（おそい機械では 1.2 秒ごと）に、画面の書きかえの間（hz）とくらべる。決まりは第2話（so_main.js）とほぼ同じ
  function watch(ms) {
    if (opt.q !== 'auto' || ms > 250) return; if (q.skip > 0) { q.skip -= Math.max(1, ms / 25); return; } q.t += Math.min(ms, 60); if (q.b.push(Math.min(ms, 60)) < 50 && q.t < 1200) return;
    var b = q.b.sort(function (x, y) { return x - y; }), lo = b[b.length / 10 | 0], half = lo > 30 && b[b.length * 0.8 | 0] < 37, hz; if (lo < 28) q.lock = 0; hz = q.lock || cl(lo, 16.7, 21); if (!half) q.from = -1; else if (q.from < 0) q.from = q.step; q.av = q.t / b.length; q.b = []; q.t = 0; q.ok = q.av < hz * (q.step > 5 ? 1.14 : 1.07); q.n = q.ok ? q.n + 1 : Math.max(0, q.n - 3); q.k++; var over = q.av > hz * (q.step < 5 ? 1.18 : 1.28); q.bad = over ? q.bad + 1 : 0;
    // 段 6 から先は、絵がぼやける。ほかのソフトの、ひと時の引っかかりかもしれないので、すこし遅いだけなら、もう 50 こま たしかめてから下げる
    if (over && q.step > 4 && q.bad < 2 && q.av < hz * 1.7) return;
    if (over) { if (q.step < LV.length - 1) { if (q.k <= q.up) q.ng[q.step]++; q.step = Math.min(LV.length - 1, q.step + (half && q.from < q.step || q.av > hz * 2.2 ? 2 : 1)); level(); } else if (half) { q.lock = 33.4; q.step = q.from; level(); } } else if (q.n >= (q.step > 5 ? 6 : 10) * Math.pow(3, q.ng[q.step - 1] || 0)) rise(24);      // ぼやけた段からは、早めに もどしてみる
  }
  // 1 段もどす。絵が切れる所（場面の切りかわり）では、間に合っていれば すぐ（2 度しくじった段へは、行かない）
  function rise(k) { if (opt.q === 'auto' && q.ok && q.step > q.top) { q.step--; level(); q.up = k; } }
  function cut() { q.cut = 0; if (q.ng[q.step - 1] < 2) rise(6); }
  function amb(g, a) { var m = 0, i, v = []; for (i = 0; i < 3; i++) { v[i] = 0.62 * a.lit[i] + 0.42 * a.shd[i]; m += v[i] / 3; } g.f.amb = g.f.amb || [1, 1, 1]; for (i = 0; i < 3; i++) g.f.amb[i] = cl((v[i] + (m - v[i]) * 0.66) * 1.24, 0.42, 1.4); }      // 夕日の色に染めきらず、原画の髪と服の色を残す
  // 線とふちの光の太さ：近い人に合わせる。小さく写る人は、線を弱く
  function cel(L, cam, h) {
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(cam.fov / 2)) / ps, dn = 99, e = cam.eye, f = cam.fw, r = Math.hypot(f[0], f[2]) || 1, rt = [-f[2] / r, 0, f[0] / r], up = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], ln; L.forEach(function (g) { var d = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, d); g.f.px = d * cam.px; g.f.far = d > 9; g.f.ink = cl(Math.pow(pm / d / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / d / 200, 0.7), 0.2, 1); });
    ln = { px: ps, lineR: cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2), rimW: cl(0.0031 * pm / dn, 2.1, 8), hair: cl(pm / dn / 640, 0.26, 1) }; [K.back, K.back2].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = (j ? 0.55 : 0.80) * sm(-0.1, 0.7, l); }); return ln;
  }
  // 二人のいる所が、建物や山の かげに入っているか（入ると、体の明るい所が なめらかに消える）
  function shade(g) { if (!g) return; var h = g.hip, k = V.sunny(h[0], h[1] + 0.6, h[2]), dt = cl(st.T - (st.sunT || 0), 0, 0.2); st.sunT = st.T; K.sunK = st.sun = st.sun === undefined || C.k === 1 && C.t < 0.02 ? k : st.sun + (k - st.sun) * (1 - Math.exp(-dt * 7)); }
  var AO = { r: 1.5, k: 0.9, far: 240 };      // すみの暗さ：建物の足もとや、ひさしの下
  function draw() {
    if (lost || !C.eye) return; var w = cv.width, h = cv.height, cam = C.view(w, h), lv = LV[q.step], a = UP.skyAt(), fw = cam.fw, e = cam.eye, L = IDS.filter(function (_, i) { return !P.hide[i]; }).map(function (i) { return GS[i]; }), R = Z.R, B = R && R.P, g = B && !P.hide[B.f] ? GS[IDS[B.f]] : L[0], r, i, p; st.cam = cam;
    K.light = a.L; K.back = KV.nrm([fw[0] * 0.7 + a.L[0] * 0.5, 0.55, fw[2] * 0.7 + a.L[2] * 0.5]); K.rim = a.rim; K.back2 = KV.nrm([-a.L[0] + fw[0] * 0.5, 0.25, -a.L[2] + fw[2] * 0.5]); K.rim2 = [a.shd[0] * 0.5, a.shd[1] * 0.55, a.shd[2] * 0.62];
    P.pose(); L.forEach(function (g) { g.pose(); if (g.rd) g.rd.after(); g.dry(e); amb(g, a); }); IDS.forEach(function (id) { FR[id].drift = 0; FR[id].build(st.w, cam); }); HE.build(e, cam);
    p = Z.focus || (g ? g.hip : C.at); gl.disable(gl.BLEND); K.shown = L.map(function (g) { return g.f; }); shade(g); V.shadow(a, [p[0], p[1] - 0.5, p[2]], e); var ln = cel(L, cam, h); if (L.length) { st.fr = (st.fr || 0) + 1; L.forEach(function (q, i) { var f = q.f, m = f.mid, z = st.T - f.sT; f.mid = q.hip.slice(); f.old = st.sc === 'play' && (st.fr + i) % 2 === 0 && !f.old && z > 0 && z < 0.045 && f.px > 0.004 && Math.hypot(m[0] - f.mid[0], m[1] - f.mid[1], m[2] - f.mid[2]) < 1.6; if (!f.old) f.sT = st.T; }); K.shadowPass(1.18); }      // 走っている間、体の影の絵は 1 こまおきに作る（二人かわりばんこ）
    V.sky.clouds(cam, a, st.wt, w, h); K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); V.draw(cam, a, st.wt); if (lv.a && V.depth) V.depth.run(cam, AO); else V.zed.grab(); V.sky.draw(cam, a, st.wt, lv.h); if (L.length) K.draw(cam, { at: g.hip, scene: function (d) { V.zed.put(cam, d); } });
    SP.build(cam, a, { P: p, c: [p[0], p[1], p[2]], cnt: 0, best: 0, idle: 0, life: function (Q, t) { X.life(Q, t, e); PR.life(Q, t, e); HE.life(Q, t, e); for (var i = 0; i < Z.deco.length; i++) Z.deco[i](Q, t, e); } }); SP.draw(cam); IDS.forEach(function (id) { FR[id].draw(cam); });
    // 速さの線：ターボと、紅蒼交錯の間
    i = st.sc !== 'play' || !B || W.wait > 0 ? 0 : (0.30 * sm(27, 42, B.v) + (B.bT > 0 ? 0.26 : 0) + (B.tb ? 0.08 : 0)) * (opt.calm ? 0.4 : 1); if (i > 0.02 && g) { r = C.on(cam, g.hip); if (r) i *= (1 - sm(0.5, 0.75, Math.abs(r[0] - 0.5))) * (1 - sm(0.5, 0.75, Math.abs(r[1] - 0.5))); if (r && i > 0.02) FR[g.id].lines(Math.min(0.75, i), st.w, cam.as, r[0], 1 - r[1]); }
    ln.glow = a.glow; ln.th = a.th; ln.vig = 0.24; ln.sat = 1.05; ln.ray = lv.a ? UP.sunRay(cam, a) : null; ln.flash = [1, 1, 1, 0]; K.end(ln); SN.ear = e; r = Math.hypot(fw[0], fw[2]) || 1; SN.right = [-fw[2] / r, 0, fw[0] / r]; st.calls = V.calls;
  }
  // ---------- 画面の数字 ----------
  // とんでいる間の計器：着く所の道のかたむきと、いまの車体のかたむき。前を走る人の、行く先のがわに出す
  // うしろの人に かさねない：カメラが まだ真うしろにいる、とび出しの間は、出したいがわに うしろの人が写る。そのときは前の人の頭の上に出して、カメラが横へまわるのに合わせて、横へおろす（a 0 頭の上・1 横）
  function tilt() {
    var R = Z.R, B = R.P, f, D, k, o, q, t, u, a, w = innerWidth, h = innerHeight, r = h < 471 ? 42 : 52, x, y, p; if (!B.air || B.st !== 'run' || W.wait > 0) return null; f = R.fore(); if (!f || B.at + f.t < 0.46 || !(f.t > 0.03) || B.top < 0.12 && B.at < 0.10) return null; D = B.p - Math.atan(f.m); k = R.WHO[B.f].ok * (R.soft ? 1.5 : 1);
    p = P.at(B.f); o = C.on(st.cam, [p.x, p.y + 0.9, p.z]); t = C.on(st.cam, [p.x, p.y + 1.9, p.z]); if (!o || !t) return null; u = Math.max(20, (o[1] - t[1]) * h); p = P.at(1 - B.f); q = P.hide[1 - B.f] ? null : C.on(st.cam, [p.x, p.y + 0.9, p.z]);
    a = (q ? cl((o[0] - q[0]) * w / (u * 1.3) * (C.sd > 0 ? 1 : -1), 0, 1) : 1) * Math.PI / 2; x = o[0] * w + (C.sd > 0 ? 1 : -1) * Math.sin(a) * Math.min(150, w * 0.17); y = o[1] * h - 26 - Math.cos(a) * (u + r - 20); if (h > w * 1.1) { x = o[0] * w; y = Math.max(240, o[1] * h - h * 0.150); } return { x: cl(x, r + 18, w - r - 18), y: cl(y, h < 471 ? 106 : 150, h - 130),      // スマホ縦では、いつも頭の上に
      r: D > -0.15 * k && D < 0.21 * k ? 'pita' : D > -0.36 * k && D < 0.46 * k ? 'ok' : D > -0.66 * k && D < 0.92 * k || R.soft ? 'ara' : 'fall', k: k, m: Math.atan(f.m), p: B.p, f: C.sd < 0 ? -1 : 1 };
  }
  function show() {
    var R = Z.R, B; if (st.sc !== 'play' || !R || !st.cam) return; B = R.P; H.show({ s: B.s, he: R.T.on ? R.T.s : null, gap: R.gap, v: W.count > 0 ? 0 : B.v, front: B.f, heat: B.h[B.f], over: B.over >= 0, tame: B.tm, t: W.run ? W.run.t : 0, kitte: UP.bits(sv.kitte), guard: R.mode === 'guard' ? { h: R.T.h, on: R.shield > 0.5 } : null, solo: !R.T.on, tilt: tilt() });
  }
  var lastT = 0, fps = 16.7; function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { lastT = 0; return; } var ms = lastT ? t - lastT : 16.7; lastT = t; sim(cl(ms / 1000, 0.001, 0.05)); if (q.cut) cut(); watch(ms); draw(); show(); fps += (ms - fps) * 0.05; if (tag('fps')) H.fps((1000 / fps).toFixed(0) + 'fps 段' + q.step + ' ' + cv.width + '×' + cv.height + ' / ' + V.calls); }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden); lastT = 0; q.skip = Math.max(q.skip, 20); if (D.hidden && st.sc === 'play' && !H.wall && !api.manual) act('menu'); });
  boot().catch(function (e) { api.err = String(e && e.stack || e); if (H) H.fail('読みこみに失敗しました。このページを、もう一度開いてください。'); else $('#loadp').textContent = '読みこみに失敗しました。'; });
})();
