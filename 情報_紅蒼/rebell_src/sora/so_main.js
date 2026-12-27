// 第6章 第2話「空」：進行係。読みこみ・1 こまの流れ・描く順番・記録・本体（index.html）とのやりとり
//   本体のセーブには触らない。この端末に 'rebell_sora_v1' だけを残す（設定・つづき・風の羽・いちばんよい評価）
//   アドレスの # に付ける しるし：in = 本体の中で開いた・touch 指・mute 音なし・low 軽い絵・fps・manual（検査用：自分では動かない）
(function () {
  'use strict';
  var D = document, KV = window.KV, UP = window.UP, S = UP.SO, M = KV.M, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, TYPE = 'rebell-sora', BK = 'rebell_sora_v1', TAG = location.hash.slice(1).split('-');
  function $(s) { return D.querySelector(s); } function tag(n) { return TAG.indexOf(n) >= 0; }
  var EMB = window.parent !== window && tag('in'), cv = $('#view'), K, gl, V, SP, X, F, s, N, SN, H, C, P, R, Y, W, SC, GS = {}, FR = {}, lost = false, LOW = false, api = window.SORA = { log: [], manual: tag('manual') };

  // ---------- この端末に残す物 ----------
  var opt = { bgm: 0.6, sfx: 0.8, inv: false, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, q: 'auto' }, sv = { opt: opt, s: null, best: null, hane: 0, n: 0 };
  function num(x, a, b) { x = +x; return x >= a && x <= b ? x : a; }
  (function () { var q, k, r; try { q = JSON.parse(localStorage.getItem(BK) || '{}') || {}; } catch (_) { return; } for (k in opt) if (q.opt && typeof q.opt[k] === typeof opt[k]) opt[k] = q.opt[k]; opt.bgm = num(opt.bgm, 0, 1); opt.sfx = num(opt.sfx, 0, 1); sv.n = Math.floor(num(q.n, 0, 1e6)); sv.hane = num(q.hane, 0, 4095) | 0; if (q.best && /^[SABCD]$/.test(q.best.r)) sv.best = { r: q.best.r, t: num(q.best.t, 0, 1e6) }; r = q.s; if (r && ['open', 'tie', 'town', 'cliff', 'high', 'nagi', 'dive', 'ride'].indexOf(r.cp) >= 0) sv.s = { cp: r.cp, cut: [0, 1, 2].map(function (i) { return r.cut && r.cut[i] ? 1 : 0; }), t: num(r.t, 0, 1e6), n: num(r.n, 0, 999), sn: num(r.sn, 0, 999), one: num(r.one, 0, 3), hane: num(r.hane, 0, 4095) | 0 }; if (sv.s && sv.s.cut[0] + sv.s.cut[1] + sv.s.cut[2] > 2) sv.s.cut = [0, 0, 0]; })();
  function keep() { try { localStorage.setItem(BK, JSON.stringify(sv)); } catch (_) { } }

  // ---------- 本体とのやりとり ----------
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function mute(on, tell) { if (SN && SN.muted !== on) SN.mute(on); if (tell) post('mute', { muted: on }); }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') mute(!!d.muted); });

  // ---------- いまのようす。sc = title はじめ・play 飛んでいる・scene 場面・done 終わりの窓 ----------
  //   時計は 3 つ：T = 本当の時間、w = 二人の時間（ゆっくりになる）、wt = 風の時間（なぎでは止まる）
  var st = { sc: 'title', T: 0, w: 0, wt: 0, flow: 1, flowTo: 1, still: 0, slow: 1, stop: 0, late: [], told: {}, fl: 0, gust: 0, hush: 0, white: 0, pal: null, vy: 0, hintT: 0 };
  var Z = api.Z = { EMB: EMB, opt: opt, sv: sv, st: st, cv: cv, GS: GS, FR: FR, deco: [], move: null, kite: null, hook: null, keep: keep, post: post, shot: function (n, sec, low) { C.shot(n, sec, low); if (!(sec > 0)) q.cut = 1; }, later: function (sec, f) { st.late.push([st.T + sec, f]); }, once: function (k) { if (st.told[k]) return false; st.told[k] = 1; return true; } };
  // 本編の技の光（fx.js）。cross には、のびる向き d と大きさ s が要る
  Z.fx = function (id, o) { var L = FR[id].ev; while (L.length > 20) L.shift(); o.t = st.w; o.g = GS[id].yaw; L.push(o); };
  Z.wipe = function () { SC.stop(); st.late = []; st.slow = 1; st.stop = 0; st.hush = 0; st.gust = 0; st.white = 0; st.toneH = 0; Z.move = Z.kite = null; Z.deco.length = 0; P.wipe(); H.why(null); H.hush(); H.card(null); H.secs(false); X.clear(); SP.clear(); };

  // ---------- 読みこみ ----------
  var next = function () { return new Promise(function (r) { setTimeout(r, 12); }); };
  function bytes(t) { var a = atob(t.textContent.trim()), u = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); t.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    var i, J, t0 = performance.now(), t1, tch = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches || tag('touch'), js; H = Z.H = UP.newHud({ act: act, set: set, opt: opt, sv: sv, EMB: EMB, snd: function (n) { if (SN) SN.play(n, 1); } });
    try { K = KV.create(cv, { shadow: 1024 }); } catch (e) { H.fail('この端末では、3Dの画面を表示できません。新しいブラウザー（Edge・Chrome・Safari など）で開いてください。'); api.err = 'webgl'; return; }
    if (!window.DecompressionStream) { H.fail('ブラウザーが古いため、3Dのモデルを開けません。新しいブラウザーで開いてください。'); api.err = 'old'; return; }
    gl = K.gl; K.lineK = 0.00115; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (SN) SN.pause(true); H.fail('表示が止まりました。このページを、もう一度開いてください。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    H.load('鹿児島の地図を、ひろげています', 0.02); await next(); await UP.openMap(); await next(); await UP.openFar(); F = Z.F = UP.newFly({}); s = F.s; F.inv = opt.inv; api.log.push('map ' + (performance.now() - t0 | 0));
    for (i = 0; i < 2; i++) { H.load(UP.NAME[IDS[i]] + 'が、空へ のぼっています', 0.08 + i * 0.22); await next(); js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); } IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); await flag(); api.log.push('models ' + (performance.now() - t0 | 0));
    LOW = Z.LOW = UP.LOW = tch || opt.q === 'low' || tag('low'); SN = Z.SN = UP.newSound(); SN.vol(opt.bgm, opt.sfx); if (tag('mute')) SN.mute(true); V = Z.V = UP.newView(K, { atlas: LOW ? 256 : 512, low: LOW }); J = V.jobs.concat(SN.jobs); t1 = performance.now(); for (i = 0; i < J.length; i++) { try { J[i](); } catch (e) { e.message = 'job ' + i + ': ' + e.message; throw e; } if (performance.now() - t1 > 24) { H.load(i < J.length * 0.34 ? '空と雲を、描いています' : i < J.length * 0.72 ? '鹿児島の街を、建てています' : i < J.length * 0.9 ? '桜島と、海を描いています' : '風の音を、合わせています', 0.52 + 0.46 * (i + 1) / J.length); await next(); t1 = performance.now(); } }
    Y = Z.Y = UP.newHeishi(V); R = Z.R = UP.newRopes(F); SP = Z.SP = UP.newSpark(K, { items: [], flags: [], marks: [], rides: [], winds: [], lights: [], photos: [], t: 0, who: 0 }); X = Z.X = UP.newWindFx(F); X.calm = opt.calm; if (LOW) X.cnt = 0.6; C = Z.C = UP.newCamera(Z); P = Z.P = UP.newCrew(Z); SC = Z.scene = UP.newScenes(Z); W = Z.W = UP.newFlow(Z);
    N = UP.newInput(cv, { kind: function (k) { H.kind(k); if (k === 'pad' && !lost) SN.start(); }, busy: H.busy, ui: H.ui }); level(true); addEventListener('resize', function () { level(true); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (!lost) SN.start(); }, true); });      // 音は、押したときにしか始められない
    addEventListener('pointerdown', function () { if (!D.hasFocus()) try { window.focus(); } catch (_) { } }, true);      // 枠の中で開いたとき、外を押したあとでも、画面を押せばキーがもどる
    i = tch ? 'touch' : 'key'; N.kind = i; H.kind(i); title(true); api.log.push('all ' + (performance.now() - t0 | 0)); Object.assign(api, { K: K, V: V, GS: GS, FR: FR, SP: SP, X: X, F: F, S: S, N: N, SN: SN, H: H, C: C, P: P, R: R, Y: Y, W: W, SC: SC, opt: opt, sv: sv, st: st, q: q, LV: LV, act: act, sim: sim, draw: draw, show: show, level: level, title: title, ready: true, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } });
    H.load('', 1); D.body.classList.add('ready'); requestAnimationFrame(tick); post('ready');
  }
  // 帝国の旗の絵を開く（開けなくても、深紅の布で先へ進む）
  function flag() { return new Promise(function (r) { if (!UP.HATA) return r(); var m = new Image(), end = function (ok) { UP.HATA_IMG = ok ? m : null; UP.HATA = null; r(); }; m.onload = function () { end(true); }; m.onerror = function () { end(false); }; m.src = UP.HATA; }); }
  // 顔の絵：3D の頭を写して作る（谷山の空と同じ）
  function faces() {
    var z = 232; cv.width = cv.height = z; IDS.forEach(function (id, i) { var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.dry(); g.pose(); var h = g.head, e = [h[0], h[1] + 0.02, h[2] + 1.5], c = { eye: e, fw: [0, 0, -1], vp: M.mul(M.persp(21 * RAD, 1, 0.1, 10), M.look(e, [h[0], h[1] + 0.005, h[2]], [0, 1, 0])), px: 2 * Math.tan(10.5 * RAD) / z }; K.shown = [g.f]; g.f.amb = [1.04, 1.02, 1.02]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.back = KV.nrm(i ? [0.8, 0.5, -0.7] : [-0.8, 0.5, -0.7]); K.rim = i ? [0.45, 0.85, 1.1] : [1.15, 0.45, 0.62]; g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; K.begin(z, z, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end({ glow: 0.12, lineR: 1.7, hair: 0.5, rimW: 2.6, rimDir: [i ? 0.75 : -0.75, 0.66] }); var p = $('#pt-' + id); p.width = p.height = z; p.getContext('2d').drawImage(cv, 0, 0); g.face = 'auto'; });
  }

  // ---------- はじめの画面と、ボタン ----------
  //   はじめは、だれも乗っていない凧が、糸につながれて浮いている。一度クリアすると、二人が乗っている
  function title(first) {
    Z.wipe(); st.sc = 'title'; F.roam = false; F.tether(); W.run = W.fresh('open'); W.run.go = 0; W.world('norm'); R.reset(); R.show = 0; P.guard = 0; P.free(); P.kake = null; P.lead = 'tie'; P.hide[0] = P.hide[1] = !sv.n; W.grain = []; H.menu(false); H.done(null); H.scene(false); H.skip(false); H.cut(false); H.hint(''); H.goal(''); H.count(null); H.phase('open'); H.title(sv); H.mode('title'); SN.music(first ? null : 7); SN.hush(0); C.shot('title', first ? 0 : 1.4); IDS.forEach(function (i) { P.stand(GS[i], 0); }); }
  function act(n, v) {
    if (n === 'go') W.begin(); else if (n === 'cont') W.cont(); else if (n === 'roam') W.roam(); else if (n === 'secs') H.secs(true); else if (n === 'sec') { H.secs(false); W.pickup(v); } else if (n === 'retry') { H.menu(false); W.retry(); } else if (n === 'title') title(); else if (n === 'quit') { keep(); post('quit'); }
    else if (n === 'skip') { if (SC.on) SC.skip(); else if (s.mode === 'cut') F.skip(); }
    else if (n === 'menu') { H.menu(true, st.sc === 'play'); SN.hush(0.7); }
    else if (n === 'back') { if (H.wall === 'menu') { H.menu(false); SN.hush(0); } else if (H.wall === 'secs') { H.secs(false); if (st.sc === 'done') H.done(W.last, sv); } }
  }
  function set(k, v) { opt[k] = v; if (k === 'inv') F.inv = v; if (k === 'calm') X.calm = v; if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); if (k === 'q') level(true); keep(); }

  // ================= 1 こま =================
  function sim(dt) {
    var i, q, inp = N.poll(dt), hit = inp.hit, sc = st.sc, play = sc === 'play', c = { sx: 0, sy: 0 }, d, dF, L; if (hit.mute) mute(!SN.muted, true); if (H.wall && (play || sc === 'scene')) { if (hit.menu) act('back'); return; }
    if (hit.menu) { if (H.wall) act('back'); else if (sc === 'scene') act('skip'); else if (play) { if (s.mode === 'cut') F.skip(); else { act('menu'); return; } } }
    st.T += dt; if (W.sent && st.T - W.sent > 3) W.stay(); for (i = 0, L = st.late; i < L.length; i++) if (L[i] && L[i][0] <= st.T) { q = L.splice(i--, 1)[0]; q[1](); if (st.late !== L) break; } sc = st.sc; play = sc === 'play';
    if (sc === 'scene') { if (H.telling() && (hit.cut || hit.ok || hit.cross)) H.next(); SC.tick(dt); }
    d = dt * (st.sc === 'scene' ? st.slow : s.mode === 'cut' ? Math.max(0.35, s.sl || 1) : 1); dF = s.mode === 'cut' ? dt : d; if (st.stop > 0) { st.stop -= dt; d *= 0.12; dF *= 0.12; } st.w += d; st.flow += (st.flowTo - st.flow) * (1 - Math.exp(-dt * 1.3)); if (Math.abs(st.flow - st.flowTo) < 0.004) st.flow = st.flowTo; st.wt += d * st.flow;
    if (play && !H.wall) { c = { sx: inp.sx, sy: inp.sy, cut: hit.cut, swap: hit.swap && s.mode !== 'cut', cross: hit.cross, ok: hit.ok || hit.tap }; if (s.mode === 'cut' && s.t > 0.6 && hit.ok) F.skip(); if (s.mode === 'tether' && !W.can && !sv.n) c.cut = 0; if (api.bot) c = api.bot.next(dt); }
    if (st.sc === 'title') { var h = S.HOME, p = S.W(h.u + 6, h.v - 10); s.T += dt; s.x = p[0] + 1.2 * Math.sin(st.w * 0.31); s.z = p[1] + 1.0 * Math.sin(st.w * 0.23); s.y = h.h + 1.1 * Math.sin(st.w * 0.6); s.yaw = -PI / 2 + 0.62 + 0.10 * Math.sin(st.w * 0.27); s.lean = 0.10 * Math.sin(st.w * 0.45); s.pit = 0.03 * Math.sin(st.w * 0.8); s.vy = 0; s.taut = 0.45; C.yaw = s.yaw; R.step(d, c); }
    else { if (Z.move) Z.move(d); if (!(W.wait > 0)) F.step(dF, c); R.step(d, play ? c : {}); }
    for (i = 0, L = F.ev.splice(0); i < L.length; i++) if (W.ON[L[i].k]) W.ON[L[i].k](L[i]); W.tick(d, c); play = st.sc === 'play';
    if (H.hinted() && H.hinted() !== 'tether' && st.T - st.hintT > (H.hinted() === 'fly' ? 13 : 16)) H.hint('');
    P.step(d); X.tick(d, { m: V.life.kite[0].m, on: s.mode === 'fly' || s.mode === 'dive' || s.mode === 'ride', hide: st.sc === 'scene' }); SP.t = st.w; C.step(dt, play && !H.wall ? inp.look : null); H.tick(dt); st.fl *= Math.exp(-dt * 3.4); H.fade(st.sc === 'title' ? 0 : cl(st.fl, 0, 1) * (st.sc === 'scene' ? 1 : 0.8)); H.white(st.white);
    var m = s.mode; SN.tick(dt, { y: s.y, still: st.still, fall: st.hush && !st.gust ? 0 : m === 'fly' ? cl((s.v - 16.5) / 13, 0, 0.62) : m === 'dive' ? 0.70 : m === 'ride' ? 0.55 : m === 'cut' && s.snap === 1 ? 0.05 : 0.8 * st.gust, gust: m === 'tether' ? s.taut * 0.4 : 0.4 * st.gust, up: m === 'fly' && s.up > 1.5, warn: R.warn() }); if (play) { tone(); flap(d); }
  }
  // 昇っている間、高さに合わせて音が 1 つずつ上がる
  function tone() { if (s.mode === 'fly' && s.vy > 1.2 && (s.up > 1 || s.bst)) { var n = Math.floor(s.y / 9); if (n > (st.toneH || 0)) { if (st.toneH) SN.play('note', 0.34, null, null, n - 9 - (n > 26 ? 5 : 0)); st.toneH = n; } } else if (s.y / 9 < (st.toneH || 0) - 1) st.toneH = Math.floor(s.y / 9); }
  function flap(dt) { st.flT = (st.flT || 0) - dt * (0.5 + s.v / 12); if (st.flT < 0) { st.flT = 0.5 + Math.random() * 1.3; if (s.mode !== 'cut' && s.mode !== 'down' && st.flow > 0.3) SN.play('flap', 0.25 + 0.5 * sm(15, 24, s.v)); } }

  // ================= 描く =================
  // 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・a すみの暗さ・g 残像・l 細かい物を描く広さ・h 空を半分の細かさで）。ぼやけるのは最後にする
  var LV = [{ d: 2, s: 4, a: 1, g: 1, l: 330 }, { d: 1.5, s: 4, a: 1, g: 1, l: 330 }, { d: 1.25, s: 4, a: 1, g: 1, l: 330 }, { d: 1, s: 4, a: 1, g: 1, l: 330, n: 1 }, { d: 1, s: 2, a: 1, g: 1, l: 330, n: 1 }, { d: 1, s: 2, a: 0, g: 1, l: 240 }, { d: 0.85, s: 2, a: 0, g: 1, l: 200, h: 1 }, { d: 0.7, s: 2, a: 0, g: 0, l: 150, h: 1 }, { d: 0.58, s: 2, a: 0, g: 0, l: 120, h: 1 }];
  // step いまの段・top はじめの段・b 1 こまごとの時間・t その合計・ok いまの段で、間に合っている・n 間に合った回数（50 こまで 1 回。間に合わないと 3 へらす）・k この段になってからの回数・up もどしてからの この回数のうちに重くなったら、しくじり・ng 段ごとの、しくじった回数・cut 絵が切れた・from きっちり毎秒 30 こまになりはじめた段・lock 画面のほうが 30 こまに止められている（そのときの 1 こまの時間）
  var q = { step: 0, top: 0, b: [], t: 0, skip: 40, av: 0, ok: false, n: 0, k: 0, up: 0, ng: LV.map(function () { return 0; }), cut: 0, from: -1, lock: 0 };
  function level(fresh) { var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 7; q.top = q.step; q.ng.fill(0); q.from = -1; q.lock = 0; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.n; K.fx.w = 0; if (V) V.reach(l.l / 330); var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.b = []; q.t = 0; q.ok = false; q.n = q.k = q.up = 0; }
  // 50 こまごと（おそい機械では 1.2 秒ごと）に、画面の書きかえの間（hz）とくらべる。間に合っていなければ、1 段（半分も間に合わないときは 2 段）下げる。5 より下の段は 絵がぼやけるので、毎秒 47 こまを切るまでは下げない。8 秒（10 回）ほど間に合ったら、1 段もどしてためす（ほかのソフトのせいで、一時だけ重かったとき）。しくじるたびに、待つ時間を 3 倍にのばす。きっちり毎秒 30 こまのまま、いちばん下の段でも速くならないときは、画面のほうが止めている（電池を節約する設定など）ので、もとの段へ戻す
  function watch(ms) {
    if (opt.q !== 'auto' || ms > 250) return; if (q.skip > 0) { q.skip -= Math.max(1, ms / 25); return; } q.t += Math.min(ms, 60); if (q.b.push(Math.min(ms, 60)) < 50 && q.t < 1200) return;
    var b = q.b.sort(function (x, y) { return x - y; }), lo = b[b.length / 10 | 0], half = lo > 30 && b[b.length * 0.8 | 0] < 37, hz; if (lo < 28) q.lock = 0; hz = q.lock || cl(lo, 16.7, 21); if (!half) q.from = -1; else if (q.from < 0) q.from = q.step; q.av = q.t / b.length; q.b = []; q.t = 0; q.ok = q.av < hz * (q.step > 5 ? 1.14 : 1.07); q.n = q.ok ? q.n + 1 : Math.max(0, q.n - 3); q.k++; if (q.av > hz * (q.step < 5 ? 1.18 : 1.28)) { if (q.step < LV.length - 1) { if (q.k <= q.up) q.ng[q.step]++; q.step = Math.min(LV.length - 1, q.step + (half && q.from < q.step || q.av > hz * 2.2 ? 2 : 1)); level(); } else if (half) { q.lock = 33.4; q.step = q.from; level(); } } else if (q.n >= 10 * Math.pow(3, q.ng[q.step - 1] || 0)) rise(24);
  }
  // 1 段もどす。絵が切れる所（場面の切りかわり）では、間に合っていれば すぐ（2 度しくじった段へは、行かない）
  function rise(k) { if (opt.q === 'auto' && q.ok && q.step > q.top) { q.step--; level(); q.up = k; } }
  function cut() { q.cut = 0; if (q.ng[q.step - 1] < 2) rise(6); }
  function amb(g, a) { var m = 0, i, v = []; for (i = 0; i < 3; i++) { v[i] = 0.62 * a.lit[i] + 0.42 * a.shd[i]; m += v[i] / 3; } g.f.amb = g.f.amb || [1, 1, 1]; for (i = 0; i < 3; i++) g.f.amb[i] = cl((v[i] + (m - v[i]) * 0.45) * 1.15, 0.42, 1.3); }
  // 線とふちの光の太さ：近い人に合わせる。小さく写る人は、線を弱く
  function cel(L, cam, h) {
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(cam.fov / 2)) / ps, dn = 99, e = cam.eye, f = cam.fw, r = Math.hypot(f[0], f[2]) || 1, rt = [-f[2] / r, 0, f[0] / r], up = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], ln; L.forEach(function (g) { var d = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, d); g.f.px = d * cam.px; g.f.far = d > 9; g.f.ink = cl(Math.pow(pm / d / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / d / 200, 0.7), 0.2, 1); });
    ln = { px: ps, lineR: cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2), rimW: cl(0.0031 * pm / dn, 2.1, 8), hair: cl(pm / dn / 640, 0.26, 1) }; [K.back, K.back2].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = (j ? 0.55 : 0.80) * sm(-0.1, 0.7, l); }); return ln;
  }
  // 二人のいる所が、建物や山の かげに入っているか（入ると、体の明るい所が なめらかに消える）
  function shade(g) { if (!g) return; var h = g.hip, k = V.sunny(h[0], h[1] + 0.6, h[2]), dt = cl(st.T - (st.sunT || 0), 0, 0.2); st.sunT = st.T; K.sunK = st.sun = st.sun === undefined ? k : st.sun + (k - st.sun) * (1 - Math.exp(-dt * 9)); }
  var AO = { r: 1.5, k: 0.9, far: 240 };      // すみの暗さ：建物の足もとや、ひさしの下
  function draw() {
    if (lost || !C.eye) return; var w = cv.width, h = cv.height, cam = C.view(w, h), lv = LV[q.step], a = UP.skyAt(34), fw = cam.fw, e = cam.eye, L = IDS.filter(function (_, i) { return !P.hide[i]; }).map(function (i) { return GS[i]; }), g = P.hide[s.front] ? L[0] : GS[IDS[s.front]], r, i, bird = P.bird; st.cam = cam; if (e[1] > UP.CLOUD_Y) a = Object.assign({}, a, { cls: [0.47, 0.63, 0.91] });      // 雲の海を見おろすときは、かげを濃くする

    K.light = a.L; K.back = KV.nrm([fw[0] * 0.7 + a.L[0] * 0.5, 0.55, fw[2] * 0.7 + a.L[2] * 0.5]); K.rim = a.rim; K.back2 = KV.nrm([-a.L[0] + fw[0] * 0.5, 0.25, -a.L[2] + fw[2] * 0.5]); K.rim2 = [a.shd[0] * 0.5, a.shd[1] * 0.55, a.shd[2] * 0.62]; L.forEach(function (g) { g.pose(); g.dry(e); amb(g, a); }); L.forEach(function (g) { g.build(cam); g.tr = lv.g && !opt.calm ? g.trail() : []; if (g.tr.length) g.ghost(g.tr, cam, w, h); }); IDS.forEach(function (id) { FR[id].drift = 0; FR[id].build(st.w, cam); }); Y.build(e);
    gl.disable(gl.BLEND); K.shown = L.map(function (g) { return g.f; }); shade(g); V.cast(V.life.kq ? V.life.kite[0].m : null, 1); V.shadow(a, [s.x, s.y, s.z], e); var ln = cel(L, cam, h); if (L.length) { L.forEach(function (q) { q.f.mid = q.hip.slice(); }); K.shadowPass(1.18); }
    V.life.wind = cl(st.flow, 0, 1.2); if (V.city.nori) V.city.nori.look = W.ph === 'ride' ? sm(0, 2.5, W.pt) : 0;      // 風がもどったら、立っている人が空を見上げる
    V.life.ru = F.s.mode === 'ride' && F.s.rd ? F.s.rd.u : null; V.sky.clouds(cam, a, st.wt, w, h); K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); V.draw(cam, a, st.wt); if (lv.a && V.depth) V.depth.run(cam, AO); else V.zed.grab(); V.sky.draw(cam, a, st.wt, lv.h); L.forEach(function (g) { if (g.tr.length) g.over(); }); if (L.length) K.draw(cam, { at: g.hip, scene: function (d) { V.zed.put(cam, d); } });
    SP.build(cam, a, { P: s, c: [s.x, s.y, s.z], cnt: 0, best: 0, idle: 0, life: function (Q, t) { X.life(Q, t, e, { wt: st.wt, pal: st.pal, grain: W.grain, hane: st.sc === 'play' ? W.hane : null, on: P.kiteOn, rush: s.mode === 'ride' ? sm(0, 1.4, s.t) : 0 }); R.life(Q, t, e, R.cage > 0.01 ? [bird.x, bird.y, bird.z] : null); P.life(Q, t, e); for (var i = 0; i < Z.deco.length; i++) Z.deco[i](Q, t, e); } }); SP.draw(cam); L.forEach(function (g) { g.light(cam); }); IDS.forEach(function (id) { FR[id].draw(cam); });
    i = opt.calm ? 0 : st.sc === 'scene' ? 0.5 * st.gust : st.sc !== 'play' ? 0 : s.cross > 0 ? 0.6 : s.mode === 'fly' ? 0.55 * sm(19, 26, s.v) : s.mode === 'dive' || s.mode === 'ride' ? 0.20 + 0.45 * sm(26, 42, s.v) : s.mode === 'cut' && s.snap === 1 ? 0.35 : 0; if (i > 0.02 && g) { r = C.on(cam, g.hip); if (r) i *= (1 - sm(0.5, 0.75, Math.abs(r[0] - 0.5))) * (1 - sm(0.5, 0.75, Math.abs(r[1] - 0.5))); if (r && i > 0.02) FR[g.id].lines(i, st.w, cam.as, r[0], 1 - r[1]); }
    ln.glow = a.glow; ln.th = a.th; ln.vig = 0.22; ln.sat = 1.05; ln.ray = lv.a && !opt.calm && UP.GREY.k < 0.5 ? UP.sunRay(cam, a) : null; ln.flash = [1, 1, 1, 0]; K.end(ln); SN.ear = e; r = Math.hypot(fw[0], fw[2]) || 1; SN.right = [-fw[2] / r, 0, fw[0] / r]; st.calls = V.calls;
  }
  // ---------- 画面の数字と、空のしるし ----------
  function pin(id, p, nm, txt) { if (!p || !st.cam) { H.pin(id, null); return; } var c = st.cam, o = C.on(c, p), d = [p[0] - c.eye[0], p[2] - c.eye[2]], side = c.fw[0] * d[1] - c.fw[2] * d[0]; if (o && o[0] > 0.02 && o[0] < 0.98 && o[1] > 0.02 && o[1] < 0.9) H.pin(id, o[0], o[1], '', nm, txt); else H.pin(id, 0, o && o[1] > 0 && o[1] < 1 ? o[1] : 0.42, side < 0 ? 'l' : 'r', nm, txt); }
  function m10(x) { return Math.max(0, Math.round(x / 10) * 10) + ' m'; }
  function show() {
    if (st.sc !== 'play') return; var ph = W.ph, need = S.need(s.x, s.z, s.front), d = F.at(), c = S.lean(s.y + 6), fly = s.mode === 'fly' && !H.wall, mk = null, a = null, b = null, i, p; if (ph === 'town') mk = { y: need, t: 'ここから届く', f: 1 }; else if (ph === 'cliff') mk = { y: 246, t: '桜島の風' }; else if (ph === 'high') mk = { y: 316, t: '雲のすぐ下' }; else if (ph === 'nagi' && (i = R.aim()) !== undefined) { p = R.near(i, s.x, s.y, s.z); mk = { y: p.y, t: '糸の高さ' }; }
    H.show({ y: s.y, vy: s.mode === 'fly' ? s.vy : 0, mark: mk, goal: ph === 'nagi' ? 0 : S.TOP, front: s.front, power: s.power, t: W.run ? W.run.t : 0, hane: UP.bits(sv.hane), nagi: ph === 'nagi' });
    if (fly && ph === 'town') { a = [[S.DECK.x, S.TOP + 12, S.DECK.z], '城山', m10(d - 20)]; var r = Math.hypot(s.x - c[0], s.z - c[1]); if (s.th < 0.12 && r < d + 60 && (!W.reach || s.y < need - 12)) b = [[c[0], s.y + 16, c[1]], '昇る風', m10(r)]; }
    else if (fly && F.roam) { r = Math.hypot(s.x - c[0], s.z - c[1]); if (s.th < 0.12) b = [[c[0], Math.min(s.y, 200) + 16, c[1]], '昇る風', m10(r)]; a = [[S.DECK.x, S.TOP + 12, S.DECK.z], '城山', m10(d - 20)]; }
    else if (fly && ph === 'cliff' && s.cf < 0.12) { p = S.W(S.foot(0) - 30, 0); b = [[p[0], s.y + 8, p[1]], '崖の風', m10(Math.hypot(p[0] - s.x, p[1] - s.z))]; }
    else if (fly && ph === 'high' && s.face < 0.72) b = [[s.x + 700 * Math.sin(s.wdir), s.y + 24, s.z + 700 * Math.cos(s.wdir)], '桜島の風', 'こちらから'];
    else if (fly && ph === 'nagi' && p) a = [[p.x, p.y, p.z], R.L[i].hit ? '糸（あと ' + (3 - R.L[i].hit) + '度）' : '糸', Math.round(p.d) + ' m'];
    else if (s.mode === 'dive' && W.sh && W.sh.x !== undefined && s.dv) a = [[W.sh.x, W.sh.y + 1.2, W.sh.z], 'かけら', Math.max(0, Math.round(s.dv.g)) + ' m'];
    else if (s.mode === 'tether' && st.told.tobi && !H.wall) a = [[P.bird.x, P.bird.y + 0.6, P.bird.z], 'かけら', Math.round(Math.hypot(P.bird.x - s.x, P.bird.y - s.y, P.bird.z - s.z)) + ' m'];
    pin('p-goal', a && a[0], a && a[1], a && a[2]); pin('p-wind', b && b[0], b && b[1], b && b[2]);
  }
  var lastT = 0, fps = 16.7; function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { lastT = 0; return; } var ms = lastT ? t - lastT : 16.7; lastT = t; sim(cl(ms / 1000, 0.001, 0.05)); if (q.cut) cut(); watch(ms); draw(); show(); fps += (ms - fps) * 0.05; if (tag('fps')) H.fps((1000 / fps).toFixed(0) + 'fps 段' + q.step + ' ' + cv.width + '×' + cv.height + ' / ' + V.calls); }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden); lastT = 0; q.skip = Math.max(q.skip, 20); });
  boot().catch(function (e) { api.err = String(e && e.stack || e); if (H) H.fail('読みこみに失敗しました。このページを、もう一度開いてください。'); else $('#loadp').textContent = '読みこみに失敗しました。'; });
})();
