// 第6章 第4話「甲突川」：進行係。読みこみ・1 こまの流れ・描く順番・記録・本体（index.html）とのやりとり（第3話の si_main.js と同じ作り）
//   本体のセーブには触らない。この端末に 'rebell_kawa_v1'（設定・つづき・いちばんよい評価・遠投の記録）だけを残す
//   アドレスの # に付ける しるし：in = 本体の中で開いた・touch 指・mute 音なし・low 軽い絵・fps・manual（検査用：自分では動かない）
(function () {
  'use strict';
  var D = document, KV = window.KV, UP = window.UP, KW = UP.KW, M = KV.M, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, TYPE = 'rebell-kawa', BK = 'rebell_kawa_v1', TAG = location.hash.slice(1).split('-');
  function $(s) { return D.querySelector(s); } function tag(n) { return TAG.indexOf(n) >= 0; }
  var EMB = window.parent !== window && tag('in'), cv = $('#view'), K, gl, V, SP, X, N, SN, H, C, P, W, SC, GS = {}, FR = {}, lost = false, LOW = false, api = window.KAWA = { log: [], manual: tag('manual') };

  // 同じ値を、二度 送らない（第3話の si_matome.js と同じ）
  UP.thrifty = function (gl) {
    function num(name, n) { var f = gl[name]; gl[name] = n === 1 ? function (l, a) { if (l && l.v !== a) { l.v = a; f.call(gl, l, a); } } : function (l, a, b, c, d) { if (!l) return; if (l.v === a && l.w === b && l.x === c && l.y === d) return; l.v = a; l.w = b; l.x = c; l.y = d; if (n === 2) f.call(gl, l, a, b); else if (n === 3) f.call(gl, l, a, b, c); else f.call(gl, l, a, b, c, d); }; }
    function vec(name, n) { var f = gl[name]; gl[name] = function (l, a) { if (!l) return; if (a.length !== n) { l.v = NaN; f.call(gl, l, a); return; } if (l.v === a[0] && l.w === a[1] && l.x === a[2] && (n < 4 || l.y === a[3])) return; l.v = a[0]; l.w = a[1]; l.x = a[2]; l.y = n < 4 ? undefined : a[3]; f.call(gl, l, a); }; }
    num('uniform1f', 1); num('uniform1i', 1); num('uniform2f', 2); num('uniform3f', 3); num('uniform4f', 4); vec('uniform3fv', 3); vec('uniform4fv', 4);
    var M4 = gl.uniformMatrix4fv; gl.uniformMatrix4fv = function (l, t, m) { if (!l) return; var i, o = l.m; if (m.length !== 16) { l.m = null; M4.call(gl, l, t, m); return; } if (o) { for (i = 0; i < 16; i++) if (o[i] !== m[i]) break; if (i === 16) return; } else o = l.m = new Float64Array(16); for (i = 0; i < 16; i++) o[i] = m[i]; M4.call(gl, l, t, m); };
  };

  // ---------- この端末に残す物 ----------
  var opt = { bgm: 0.6, sfx: 0.8, calm: matchMedia('(prefers-reduced-motion: reduce)').matches && !/Windows NT/.test(navigator.userAgent), soft: false, q: 'auto' }, sv = { opt: opt, s: null, best: null, far: 0, n: 0 };
  function num(x, a, b) { x = +x; return x >= a && x <= b ? x : a; }
  (function () { var q, k, r; try { q = JSON.parse(localStorage.getItem(BK) || '{}') || {}; } catch (_) { return; } for (k in opt) if (q.opt && typeof q.opt[k] === typeof opt[k]) opt[k] = q.opt[k]; opt.bgm = num(opt.bgm, 0, 1); opt.sfx = num(opt.sfx, 0, 1); if (!/^(auto|high|low)$/.test(opt.q)) opt.q = 'auto'; sv.n = Math.floor(num(q.n, 0, 1e6)); sv.far = Math.round(num(q.far, 0, 2400)); if (q.best && /^[SABCD]$/.test(q.best.r)) sv.best = { r: q.best.r, n: Math.floor(num(q.best.n, 1, 9999)) }; r = q.s; if (r && ['open', 'p0', 'p1', 'p2', 'p3', 'p4', 'mid', 'p5', 'p6', 'p7', 'end'].indexOf(r.cp) >= 0) { sv.s = { cp: r.cp, t: num(r.t, 0, 1e6), l: (Array.isArray(r.l) ? r.l : []).filter(function (v, i, a) { return v === (v | 0) && v >= 0 && v < KW.LA.length && a.indexOf(v) === i; }) }; ['n', 'p', 'o', 'h', 'x'].forEach(function (k) { sv.s[k] = Math.floor(num(r[k], 0, 99999)); }); } })();
  function keep() { try { localStorage.setItem(BK, JSON.stringify(sv)); } catch (_) { } }

  // ---------- 本体とのやりとり ----------
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function mute(on, tell) { if (SN && SN.muted !== on) SN.mute(on); if (tell) post('mute', { muted: on }); }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') mute(!!d.muted); });

  // ---------- いまのようす。sc = title はじめ・play 遊んでいる・scene 場面・done 終わりの窓 ----------
  //   時計は 2 つ：T = 本当の時間、w = 川と二人の時間（ゆっくりになる）
  var st = { sc: 'title', T: 0, w: 0, slow: 1, stop: 0, late: [], told: {}, fl: 0, white: 0, dark: 0, hintT: 0 };
  var Z = api.Z = { EMB: EMB, opt: opt, sv: sv, st: st, cv: cv, GS: GS, FR: FR, deco: [], R: null, keep: keep, post: post, later: function (sec, f) { st.late.push([st.T + sec, f]); }, once: function (k) { if (st.told[k]) return false; st.told[k] = 1; return true; } };
  Z.newStone = function (o) { return Z.R = UP.newStone(o); };
  // 場面の切れ目：前の場面の物を、のこさず片づける
  Z.wipe = function () { SC.stop(); st.late = []; st.slow = 1; st.stop = 0; st.white = st.dark = st.fl = 0; Z.deco.length = 0; Z.focus = null; P.free(); P.hide = [0, 0]; P.act = [null, null]; P.arm = [null, null]; P.eye = [null, null]; C.titleAt = null; X.clear(); X.fly = null; X.shard = null; X.flyk = null; X.flyc = undefined; X.flyr = 0; SP.clear(); H.why(null); H.hush(); H.card(null); H.secs(false); Z.R = null; q.cut = 1; };

  // ---------- 読みこみ ----------
  var next = function () { return new Promise(function (r) { setTimeout(r, 12); }); };
  function bytes(t) { var a = atob(t.textContent.trim()), u = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); t.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    var i, J, t0 = performance.now(), t1, js,
      pc = /Windows NT/.test(navigator.userAgent) && !(navigator.deviceMemory < 8), fin = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches, tch = tag('touch') || fin && !EMB && !pc;      // fin 指の端末・pc 指でもさわれる ふつうの PC（メモリーが 8 GB より少ない物は、のぞく）・tch はじめから指のボタンを出す。本体の中では、本体がわたす touch のしるしに合わせる
    H = Z.H = UP.newHud({ act: act, set: set, opt: opt, sv: sv, EMB: EMB, snd: function (n) { if (SN) SN.play(n, 1); } }); H.course(KW.SEC, KW.GOAL);
    try { K = Z.K = KV.create(cv, { shadow: 1024 }); } catch (e) { H.fail('この端末では、3Dの画面を表示できません。新しいブラウザー（Edge・Chrome・Safari など）で開いてください。'); api.err = 'webgl'; return; }
    if (!window.DecompressionStream) { H.fail('ブラウザーが古いため、3Dのモデルを開けません。新しいブラウザーで開いてください。'); api.err = 'old'; return; }
    gl = K.gl; Z.q = q; if (!tag('nothrift')) UP.thrifty(gl); K.lineK = 0.00115; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (SN) SN.pause(true); H.fail('表示が止まりました。このページを、もう一度開いてください。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    for (i = 0; i < 2; i++) { H.load(UP.NAME[IDS[i]] + 'が、川べりへ むかっています', 0.03 + i * 0.25); await next(); js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); } IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); api.log.push('models ' + (performance.now() - t0 | 0));
    LOW = Z.LOW = UP.LOW = (fin || tch) && !pc || opt.q === 'low' || tag('low'); SN = Z.SN = UP.newSound(); SN.vol(opt.bgm, opt.sfx); if (tag('mute')) SN.mute(true); V = Z.V = UP.newView(K, { atlas: LOW ? 256 : 512, low: LOW }); J = V.jobs.concat(SN.jobs); t1 = performance.now(); for (i = 0; i < J.length; i++) { try { J[i](); } catch (e) { e.message = 'job ' + i + ': ' + e.message; throw e; } if (performance.now() - t1 > 24) { H.load(i < J.length * 0.34 ? '日の沈んだ空を、描いています' : i < J.length * 0.72 ? '川に、水をはっています' : i < J.length * 0.9 ? '石橋に、灯をともしています' : '水の音を、合わせています', 0.52 + 0.46 * (i + 1) / J.length); await next(); t1 = performance.now(); } }
    SP = Z.SP = UP.newSpark(K, { items: [], flags: [], marks: [], rides: [], winds: [], lights: [], photos: [], t: 0, who: 0 }); C = Z.C = UP.newCamera(Z); P = Z.P = UP.newCrew(Z); X = Z.X = UP.newFx(Z); X.calm = opt.calm; if (LOW) X.cnt = 0.6; SC = Z.scene = UP.newScenes(Z); W = Z.W = UP.newFlow(Z); V.each = function (put) { X.put(put); SC.put(put); };
    N = UP.newInput(cv, { kind: function (k) { H.kind(k); if (k === 'pad' && !lost) SN.start(); }, busy: H.busy, ui: H.ui }); level(true); addEventListener('resize', function () { level(true); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (!lost) SN.start(); }, true); });      // 音は、押したときにしか始められない
    addEventListener('pointerdown', function (e) { if (e.pointerType === 'touch') N.setKind('touch'); if (!D.hasFocus()) try { window.focus(); } catch (_) { } }, true);      // 枠の中で開いたとき、外を押したあとでも、画面を押せばキーがもどる
    i = tch ? 'touch' : 'key'; N.kind = i; H.kind(i); title(true); api.log.push('all ' + (performance.now() - t0 | 0)); Object.assign(api, { K: K, V: V, GS: GS, FR: FR, SP: SP, X: X, KW: KW, N: N, SN: SN, H: H, C: C, P: P, W: W, SC: SC, opt: opt, sv: sv, st: st, q: q, LV: LV, act: act, set: set, sim: sim, draw: draw, show: show, level: level, watch: watch, title: title, ready: true, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } });
    H.load('', 1); D.body.classList.add('ready'); requestAnimationFrame(tick); post('ready');
  }
  // 顔の絵：3D の頭を写して作る（第2話と同じ）
  function faces() {
    var z = 232; cv.width = cv.height = z; IDS.forEach(function (id, i) { var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.dry(); g.pose(); var h = g.head, e = [h[0], h[1] + 0.02, h[2] + 1.5], c = { eye: e, fw: [0, 0, -1], vp: M.mul(M.persp(21 * RAD, 1, 0.1, 10), M.look(e, [h[0], h[1] + 0.005, h[2]], [0, 1, 0])), px: 2 * Math.tan(10.5 * RAD) / z }; K.shown = [g.f]; g.f.amb = [1.05, 1.0, 0.99]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.back = KV.nrm(i ? [0.8, 0.5, -0.7] : [-0.8, 0.5, -0.7]); K.rim = i ? [0.60, 0.72, 1.05] : [1.10, 0.66, 0.62]; g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; K.begin(z, z, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end({ glow: 0.12, lineR: 1.7, hair: 0.5, rimW: 2.6, rimDir: [i ? 0.75 : -0.75, 0.66] }); var p = $('#pt-' + id); p.width = p.height = z; p.getContext('2d').drawImage(cv, 0, 0); g.face = 'auto'; });
  }

  // ---------- はじめの画面と、ボタン ----------
  function title() { Z.wipe(); st.sc = 'title'; W.run = W.fresh('open'); W.run.go = 0; W.wait = 0; H.menu(false); H.done(null); H.scene(false); H.skip(false); H.hint(''); H.title(sv); H.mode('title'); SN.music('title'); SN.hush(0); SN.still(false); SC.title(); C.shot('title', 0); }
  function act(n, v) {
    if (n === 'go') W.begin(); else if (n === 'cont') W.cont(); else if (n === 'en') W.endless(); else if (n === 'secs') H.secs(true); else if (n === 'sec') { H.secs(false); W.pickup(v); } else if (n === 'retry') { H.menu(false); SN.still(false); W.retry(); } else if (n === 'title') title(); else if (n === 'quit') { keep(); post('quit'); }
    else if (n === 'skip') { if (SC.on) SC.skip(); }
    else if (n === 'menu') { H.menu(true, st.sc === 'play'); SN.hush(0.7); SN.still(true); }
    else if (n === 'back') { var w = H.wall; if (w === 'menu') { H.menu(false); SN.hush(0); SN.still(false); } else if (w === 'secs') { H.secs(false); if (st.sc === 'done') W.again(); } }
  }
  function set(k, v) { opt[k] = v; if (k === 'calm') X.calm = v; if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); if (k === 'q') level(true); if (k === 'soft' && Z.R) Z.R.soft = v; keep(); }

  // ================= 1 こま =================
  function sim(dt) {
    var i, L, u, inp = N.poll(dt), hit = inp.hit, sc = st.sc, play = sc === 'play', c, d, R, P0; if (hit.mute) mute(!SN.muted, true); if (H.wall && (play || sc === 'scene')) { if (hit.menu) act('back'); return; }
    if (hit.menu) { if (H.wall) act('back'); else if (sc === 'scene') act('skip'); else if (play) { act('menu'); return; } }
    st.T += dt; if (W.sent && st.T - W.sent > 3) W.stay(); for (i = 0, L = st.late; i < L.length; i++) if (L[i] && L[i][0] <= st.T) { u = L.splice(i--, 1)[0]; u[1](); if (st.late !== L) break; }
    if (st.sc === 'scene') { if (H.telling() && (hit.ok || hit.go || hit.k || hit.a) && !hit.tap) H.next(); SC.tick(dt); }
    play = st.sc === 'play'; R = Z.R; d = dt * (st.sc === 'done' ? 1 : st.slow); if (st.stop > 0) { st.stop -= dt; d *= 0.12; } st.w += d;
    if (play && R) { // かじ：画面の右が +。川の目もりでは、左（こちら岸）が +
      P0 = R.P; c = { x: -inp.sx, hold: inp.go && W.wait <= 0, k: !!hit.k, a: !!hit.a }; if (W.wait > 0) c = {}; else if (api.bot) c = api.bot(R, d) || c; R.step(d, c); if (P0.st === 'done' && !R.goalOn && !R.far) { P0.s += P0.v * d; P0.y = 0.08 + 0.55 * Math.abs(Math.sin(P0.t * 6)); }
      for (i = 0, L = R.ev.splice(0); i < L.length; i++) if (W.ON[L[i].k]) W.ON[L[i].k](L[i]); W.tick(d, { any: hit.ok || hit.tap || hit.k || hit.a || hit.go }); }
    P.step(d); X.tick(d); SP.t = st.w; C.step(dt); H.tick(dt); st.fl *= Math.exp(-dt * 3.4); H.fade(st.sc === 'title' ? 0 : cl(st.fl, 0, 1) * (st.sc === 'scene' ? 1 : 0.75)); H.white(st.dark || st.white, st.dark > 0); SN.tick(dt, { y: 0, fall: 0, gust: 0, up: false, still: 0, warn: 0 }); R = Z.R; P0 = R && R.P; i = 0; if (play && P0 && P0.st === 'fly') KW.OB.forEach(function (o) { if (o.k === 2) i = Math.max(i, 1 - Math.abs(o.s - P0.s) / 60); }); SN.river(dt, { k: 1, v: play && P0 && P0.st === 'fly' ? P0.v : 0, n: i });
  }

  // ================= 描く =================
  // 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・a すみの暗さ・l 細かい物を描く広さ・h 空を半分の細かさで）。ぼやけるのは最後にする
  var LV = [{ d: 2, s: 4, a: 1, l: 1 }, { d: 1.5, s: 4, a: 1, l: 1 }, { d: 1.25, s: 4, a: 1, l: 1 }, { d: 1, s: 4, a: 1, l: 1, n: 1 }, { d: 1, s: 2, a: 1, l: 1, n: 1 }, { d: 1, s: 2, a: 0, l: 1 }, { d: 0.85, s: 2, a: 0, l: 1, h: 1 }, { d: 0.7, s: 2, a: 0, l: 1, h: 1 }, { d: 0.58, s: 2, a: 0, l: 1, h: 1 }];
  // step いまの段・top はじめの段・b 1 こまごとの時間・t その合計・ok いまの段で、間に合っている・n 間に合った回数（50 こまで 1 回。間に合わないと 3 へらす）・k この段になってからの回数・up もどしてからの この回数のうちに重くなったら、しくじり・ng 段ごとの、しくじった回数・bad つづけて間に合わなかった回数・cut 絵が切れた・from きっちり毎秒 30 こまになりはじめた段・lock 画面のほうが 30 こまに止められている（そのときの 1 こまの時間）
  var q = { step: 0, top: 0, b: [], t: 0, skip: 40, av: 0, ok: false, n: 0, k: 0, up: 0, bad: 0, ng: LV.map(function () { return 0; }), cut: 0, from: -1, lock: 0 };
  function level(fresh) { var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 7; q.top = q.step; q.ng.fill(0); q.from = -1; q.lock = 0; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.n; K.fx.w = 0; var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.b = []; q.t = 0; q.ok = false; q.n = q.k = q.up = q.bad = 0; }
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
  function amb(g, a) { var m = 0, i, v = []; for (i = 0; i < 3; i++) { v[i] = 0.62 * a.lit[i] + 0.42 * a.shd[i]; m += v[i] / 3; } g.f.amb = g.f.amb || [1, 1, 1]; for (i = 0; i < 3; i++) g.f.amb[i] = cl((v[i] + (m - v[i]) * 0.72) * 1.5, 0.64, 1.4); }      // 夕日の色に染めきらず、原画の髪と服の色を残す
  // 線とふちの光の太さ：近い人に合わせる。小さく写る人は、線を弱く
  function cel(L, cam, h) {
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(cam.fov / 2)) / ps, dn = 99, e = cam.eye, f = cam.fw, r = Math.hypot(f[0], f[2]) || 1, rt = [-f[2] / r, 0, f[0] / r], up = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], ln; L.forEach(function (g) { var d = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, d); g.f.px = d * cam.px; g.f.far = d > 9; g.f.ink = cl(Math.pow(pm / d / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / d / 200, 0.7), 0.2, 1); });
    ln = { px: ps, lineR: cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2), rimW: cl(0.0031 * pm / dn, 2.1, 8), hair: cl(pm / dn / 640, 0.26, 1) }; [K.back, K.back2].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = (j ? 0.55 : 0.80) * sm(-0.1, 0.7, l); }); return ln;
  }
  var AO = { r: 1.5, k: 0.9, far: 160 };      // すみの暗さ：橋の下や、岸の石がき
  function draw() {
    if (lost || !C.eye) return; var w = cv.width, h = cv.height, cam = C.view(w, h), lv = LV[q.step], a = UP.skyAt(), fw = cam.fw, e = cam.eye, L = P.seen(cam), g, r, p, ln = {}; st.cam = cam;
    K.light = a.L; K.back = KV.nrm([fw[0] * 0.7 + a.L[0] * 0.5, 0.55, fw[2] * 0.7 + a.L[2] * 0.5]); K.rim = a.rim; K.back2 = KV.nrm([-a.L[0] + fw[0] * 0.5, 0.25, -a.L[2] + fw[2] * 0.5]); K.rim2 = [a.shd[0] * 0.5, a.shd[1] * 0.55, a.shd[2] * 0.62]; K.sunK = 0.72;
    L.forEach(function (g) { g.pose(); g.dry(e); amb(g, a); }); IDS.forEach(function (id) { FR[id].drift = 0; FR[id].build(st.w, cam); }); g = L.length > 1 && Math.hypot(L[1].hip[0] - e[0], L[1].hip[2] - e[2]) < Math.hypot(L[0].hip[0] - e[0], L[0].hip[2] - e[2]) ? L[1] : L[0];
    gl.disable(gl.BLEND); K.shown = L.map(function (g) { return g.f; }); if (L.length) { ln = cel(L, cam, h); L.forEach(function (q) { q.f.mid = q.hip.slice(); q.f.old = false; }); K.shadowPass(1.18); }
    V.gather(); V.mirror(cam, a, st.w, w, h); V.sky.clouds(cam, a, st.w, w, h); K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); V.draw(cam, a, st.w); V.water(cam, a, st.w, w, h); if (lv.a && V.depth) V.depth.run(cam, AO); else V.zed.grab(); V.sky.draw(cam, a, st.w, lv.h); V.glow(cam, a); if (L.length) K.draw(cam, { at: g.hip, scene: function (d) { V.zed.put(cam, d); } });
    p = Z.focus || (g ? g.hip : C.at); SP.build(cam, a, { P: p, c: [p[0], p[1], p[2]], cnt: 0, best: 0, idle: 0, life: function (Q, t) { X.life(Q, t, e); for (var i = 0; i < Z.deco.length; i++) Z.deco[i](Q, t, e); } }); SP.draw(cam); IDS.forEach(function (id) { FR[id].draw(cam); });
    // 速さの線：いきおいの ある間
    r = Z.R && Z.R.P; if (st.sc === 'play' && r && r.st === 'fly' && r.v > 32) { p = C.on(cam, KW.pos(r.s, r.d, r.y)); if (p) FR.aoi.lines(0.30 * sm(32, 38, r.v) * (opt.calm ? 0.4 : 1), st.w, cam.as, p[0], 1 - p[1]); }
    ln.glow = a.glow; ln.th = a.th; ln.vig = 0.24; ln.sat = 1.05; ln.flash = [1, 1, 1, 0]; K.end(ln); SN.ear = e; r = Math.hypot(fw[0], fw[2]) || 1; SN.right = [-fw[2] / r, 0, fw[0] / r]; st.calls = V.calls;
  }
  function show() {
    var R = Z.R, B; if (st.sc !== 'play' || !R) return; B = R.P; H.show({ sub: B.st === 'aim' ? 'aim' : 'fly', s: B.s, left: R.far ? B.s : R.sec().end - B.s, far: R.far, last: B.last, ch: B.ch, v: (B.v - UP.ISHI.VMIN) / (UP.ISHI.VMAX - UP.ISHI.VMIN), pow: B.hold ? R.pow() : 0, hold: B.hold, win: R.win(), lamps: W.run.l.length, stones: W.run.n, who: B.who });
  }
  var lastT = 0, fps = 16.7; function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { lastT = 0; return; } var ms = lastT ? t - lastT : 16.7; lastT = t; sim(cl(ms / 1000, 0.001, 0.05)); if (q.cut) cut(); watch(ms); draw(); show(); fps += (ms - fps) * 0.05; if (tag('fps')) H.fps((1000 / fps).toFixed(0) + 'fps 段' + q.step + ' ' + cv.width + '×' + cv.height + ' / ' + V.calls); }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden); lastT = 0; q.skip = Math.max(q.skip, 20); if (D.hidden && st.sc === 'play' && !H.wall && !api.manual) act('menu'); });
  boot().catch(function (e) { api.err = String(e && e.stack || e); if (H) H.fail('読みこみに失敗しました。このページを、もう一度開いてください。'); else $('#loadp').textContent = '読みこみに失敗しました。'; });
})();
