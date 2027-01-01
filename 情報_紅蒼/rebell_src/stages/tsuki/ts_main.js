// 第6章 第5話「桜島」：進行係。読みこみ・1 こまの流れ・描く順番・記録・本体（index.html）とのやりとり（第4話の ka_main.js と同じ作り）
//   本体のセーブには触らない。この端末に 'rebell_tsuki_v1'（設定・つづき・いちばんよい評価・絵はがき）と、'rebell_tsuki_kage_v1'（一筆駆けの 自分の影）だけを残す
//   アドレスの # に付ける しるし：in = 本体の中で開いた・touch 指・mute 音なし・low 軽い絵・fps・manual（検査用：自分では動かない）
//     nolast = 翌朝の場面を 見せずに終わる（あとの話の 後ろへ 回すとき）・last = 翌朝の場面だけを 見せる
(function () {
  'use strict';
  var D = document, KV = window.KV, UP = window.UP, TS = UP.TS, M4 = KV.M, PI = Math.PI, RAD = PI / 180, cl = UP.cl, sm = UP.sm, lerp = UP.lerp, IDS = UP.IDS, TYPE = 'rebell-tsuki', BK = 'rebell_tsuki_v1', KG = 'rebell_tsuki_kage_v1', TAG = location.hash.slice(1).split('-');
  function $(s) { return D.querySelector(s); } function tag(n) { return TAG.indexOf(n) >= 0; }
  var EMB = window.parent !== window && tag('in'), cv = $('#view'), K, gl, V, W, P, E, F, A, M, SP, X, N, SN, H, C, FL, SC, GS = {}, FR = {}, lost = false, LOW = false, api = window.TSUKI = { log: [], manual: tag('manual') };

  // 同じ値を、二度 送らない（第3話の si_matome.js と同じ）
  function thrifty(gl) {
    function num(name, n) { var f = gl[name]; gl[name] = n === 1 ? function (l, a) { if (l && l.v !== a) { l.v = a; f.call(gl, l, a); } } : function (l, a, b, c, d) { if (!l) return; if (l.v === a && l.w === b && l.x === c && l.y === d) return; l.v = a; l.w = b; l.x = c; l.y = d; if (n === 2) f.call(gl, l, a, b); else if (n === 3) f.call(gl, l, a, b, c); else f.call(gl, l, a, b, c, d); }; }
    function vec(name, n) { var f = gl[name]; gl[name] = function (l, a) { if (!l) return; if (a.length !== n) { l.v = NaN; f.call(gl, l, a); return; } if (l.v === a[0] && l.w === a[1] && l.x === a[2] && (n < 4 || l.y === a[3])) return; l.v = a[0]; l.w = a[1]; l.x = a[2]; l.y = n < 4 ? undefined : a[3]; f.call(gl, l, a); }; }
    num('uniform1f', 1); num('uniform1i', 1); num('uniform2f', 2); num('uniform3f', 3); num('uniform4f', 4); vec('uniform3fv', 3); vec('uniform4fv', 4);
    var F4 = gl.uniformMatrix4fv; gl.uniformMatrix4fv = function (l, t, m) { if (!l) return; var i, o = l.m; if (m.length !== 16) { l.m = null; F4.call(gl, l, t, m); return; } if (o) { for (i = 0; i < 16; i++) if (o[i] !== m[i]) break; if (i === 16) return; } else o = l.m = new Float64Array(16); for (i = 0; i < 16; i++) o[i] = m[i]; F4.call(gl, l, t, m); };
  }

  // ---------- この端末に残す物 ----------
  var opt = { bgm: 0.6, sfx: 0.8, calm: matchMedia('(prefers-reduced-motion: reduce)').matches && !/Windows NT/.test(navigator.userAgent), soft: false, q: 'auto' }, sv = { opt: opt, s: null, best: null, en: null, n: 0, c: [] };
  function num(x, a, b) { x = +x; return x >= a && x <= b ? x : a; } function cards(L) { return (Array.isArray(L) ? L : []).filter(function (v, i, a) { return v === (v | 0) && v >= 0 && v < 40 && a.indexOf(v) === i; }); }
  (function () {
    var q, k, r; try { q = JSON.parse(localStorage.getItem(BK) || '{}') || {}; } catch (_) { return; } for (k in opt) if (q.opt && typeof q.opt[k] === typeof opt[k]) opt[k] = q.opt[k]; opt.bgm = num(opt.bgm, 0, 1); opt.sfx = num(opt.sfx, 0, 1); if (!/^(auto|low)$/.test(opt.q)) opt.q = 'auto'; sv.n = Math.floor(num(q.n, 0, 1e6)); sv.c = cards(q.c);
    if (q.best && /^[SABCD]$/.test(q.best.r)) sv.best = { r: q.best.r, t: Math.round(num(q.best.t, 1, 1e6)) }; if (q.en && q.en.s > 0) { sv.en = { s: Math.round(num(q.en.s, 1, 960)) }; if (q.en.t > 0) sv.en.t = Math.round(num(q.en.t, 1, 1e6)); }
    r = q.s; if (r && ['open', 'a0', 'a1', 'b0', 'mid', 'b1', 'c0', 'c1', 'c2', 'd0', 'toki', 'e0', 'end'].indexOf(r.cp) >= 0) { sv.s = { cp: r.cp, t: num(r.t, 0, 1e6), c: cards(r.c), fire: r.fire ? 1 : 0 }; ['f', 'n', 'x', 'p'].forEach(function (k) { sv.s[k] = Math.floor(num(r[k], 0, 99999)); }); } })();
  function keep() { try { localStorage.setItem(BK, JSON.stringify(sv)); } catch (_) { } }
  // 一筆駆けの 自分の影：[x, y, z（10 倍の整数）, だれ] を 1 秒に 8 つ
  function kage(L) { try { if (L) { localStorage.setItem(KG, JSON.stringify(L.slice(0, 24000))); return L; } L = JSON.parse(localStorage.getItem(KG) || 'null'); } catch (_) { return null; } return Array.isArray(L) && L.length % 4 === 0 && L.length && L.every(function (v) { return typeof v === 'number' && isFinite(v); }) ? L : null; }

  // ---------- 本体とのやりとり ----------
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; api.sent = m; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function mute(on, tell) { if (SN && SN.muted !== on) SN.mute(on); if (tell) post('mute', { muted: on }); }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') mute(!!d.muted); });

  // ---------- いまのようす。sc = title はじめ・play 遊んでいる・scene 場面・done 終わりの窓 ----------
  //   時計は 2 つ：T = 本当の時間、w = 世界の時間（ゆっくりになる）。dip = 暗くして、場面を替えて、明るくする
  var st = { sc: 'title', T: 0, w: 0, slow: 1, stop: 0, late: [], told: {}, fl: 0, white: 0, dark: 0, dip: null }, press = 0;
  var Z = api.Z = { EMB: EMB, NOLAST: tag('nolast'), ONLY: tag('last'), opt: opt, sv: sv, st: st, cv: cv, GS: GS, FR: FR, sNow: 0, keep: keep, post: post, kage: kage, later: function (sec, f) { st.late.push([st.T + sec, f]); }, once: function (k) { if (st.told[k]) return false; st.told[k] = 1; return true; },
    dip: function (f) { if (st.dip && st.dip.f) return; st.dip = { t: 0, f: f }; }, title: function () { title(); }, now: function () { var w = V.wp; return st.sc !== 'scene' && !M.on ? P.who : Z.tone !== undefined ? Z.tone : w.o; }, press: function () { return press > 0; } };
  // 場面の切れ目：前の場面の物を、のこさず片づける
  Z.wipe = function () { SC.stop(); H.endStory(); st.late = []; st.slow = 1; st.stop = 0; st.white = st.dark = st.fl = 0; if (st.dip && st.dip.f) st.dip = null; Z.focus = null; Z.tone = undefined; M.clear(); X.clear(); SP.clear(); F.act = null; F.hide(); E.stop(); E.nami.on = false; FL.rw = null; FL.end = 0; C.to(null); V.wp = { c: [0, 0, 0], r: 0, i: 0, o: 0 }; V.noghost = false; V.mood({ day: 0, moon: 0, md: KV.nrm([-0.16, 0.20, 1]), ms: 0.085, gray: 0, gr: 9999, nami: null, asa: 0, hi: null }); IDS.forEach(function (id) { FR[id].ev.length = 0; }); P.freeze = false; H.hands = false; H.hold(null); H.rw(false); H.why(null); H.hush(); H.card(null); H.secs(false); H.skip(false); H.hint(''); H.jump('とぶ'); q.cut = 1; };

  // ---------- 読みこみ ----------
  var next = function () { return new Promise(function (r) { setTimeout(r, 12); }); };
  function bytes(t) { var a = atob(t.textContent.trim()), u = new Uint8Array(a.length); for (var i = 0; i < a.length; i++) u[i] = a.charCodeAt(i); t.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    var i, J, t0 = performance.now(), t1, js,
      pc = /Windows NT/.test(navigator.userAgent) && !(navigator.deviceMemory < 8), fin = navigator.maxTouchPoints > 0 && matchMedia('(pointer: coarse)').matches, tch = tag('touch') || fin && !EMB && !pc;      // fin 指の端末・pc 指でもさわれる ふつうの PC（メモリーが 8 GB より少ない物は、のぞく）・tch はじめから指のボタンを出す。本体の中では、本体がわたす touch のしるしに合わせる
    H = Z.H = UP.newHud({ act: act, set: set, opt: opt, sv: sv, EMB: EMB, snd: function (n) { if (SN) SN.play(n, 1); } }); H.course(TS.SEC, -14, TS.END);
    try { K = Z.K = KV.create(cv, { shadow: 1024 }); } catch (e) { H.fail('この端末では、3Dの画面を表示できません。新しいブラウザー（Edge・Chrome・Safari など）で開いてください。'); api.err = 'webgl ' + e; return; }
    if (!window.DecompressionStream) { H.fail('ブラウザーが古いため、3Dのモデルを開けません。新しいブラウザーで開いてください。'); api.err = 'old'; return; }
    gl = K.gl; Z.q = q; if (!tag('nothrift')) thrifty(gl); K.lineK = 0.00115; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (SN) SN.pause(true); H.fail('表示が止まりました。このページを、もう一度開いてください。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    for (i = 0; i < 2; i++) { H.load(UP.NAME[IDS[i]] + 'が、海べの道へ むかっています', 0.03 + i * 0.22); await next(); js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); } IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); api.log.push('models ' + (performance.now() - t0 | 0));
    LOW = Z.LOW = UP.LOW = (fin || tch) && !pc || opt.q === 'low' || tag('low'); W = Z.W = UP.buildCourse(); P = Z.P = UP.newPlayer(W); E = Z.E = UP.newTeki(W, P, { soft: function () { return opt.soft; } }); SN = Z.SN = UP.newSound(); SN.vol(opt.bgm, opt.sfx); if (tag('mute')) SN.mute(true); V = Z.V = UP.newView(K, W, { low: LOW }); J = V.jobs.concat(SN.jobs); t1 = performance.now();
    for (i = 0; i < J.length; i++) { try { J[i](); } catch (e) { e.message = 'job ' + i + ': ' + e.message; throw e; } if (performance.now() - t1 > 24) { H.load(i < J.length * 0.3 ? '夜の道に、灯を ともしています' : i < J.length * 0.6 ? '昼の海に、風を おくっています' : i < J.length * 0.85 ? '山の上に、時の輪を うかべています' : '二つの時を、かさねています', 0.46 + 0.52 * (i + 1) / J.length); await next(); t1 = performance.now(); } }
    F = Z.FO = UP.newFoes(V, W, E); SP = Z.SP = UP.newSpark(K, { items: [], flags: [], marks: [], rides: [], winds: [], lights: [], photos: [], t: 0, who: 0 }); C = Z.C = UP.newCamera(Z); M = Z.M = UP.newCrew(Z); X = Z.X = UP.newFx(Z); X.calm = opt.calm; if (LOW) X.cnt = 0.6;
    A = Z.A = UP.newActor(K, GS, FR, { snd: function (n, v, p, id) { SN.play(n, v, p, id, 'rock'); }, eye: function () { return C.eye; }, gap: function (x, z, y) { return !W.ground(x, z, y, 0.05, 0.25, 0.45).ref; }, edge: function () { var c = P.c, b = c && c.b; return c ? [W.topAt(b, b.x + c.lx * b.c + c.lz * b.s, b.z - c.lx * b.s + c.lz * b.c, 0.3), (P.x - c.x) * c.ux + (P.z - c.z) * c.uz] : null; } });
    SC = Z.SC = UP.newScenes(Z); FL = Z.FL = UP.newFlow(Z);
    N = Z.N = UP.newInput(cv, { kind: function (k) { H.kind(k); if (k === 'pad' && !lost) SN.start(); }, busy: H.busy, ui: H.ui }); level(true); addEventListener('resize', function () { level(true); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); }); ['pointerdown', 'pointerup', 'touchend', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (!lost) SN.start(); }, true); });      // 音は、押したときにしか始められない
    addEventListener('pointerdown', function (e) { if (!(e.target && e.target.closest && e.target.closest('button'))) press = 1; if (e.pointerType === 'touch') N.setKind('touch'); if (!D.hasFocus()) try { window.focus(); } catch (_) { } }, true); ['pointerup', 'pointercancel', 'blur'].forEach(function (n) { addEventListener(n, function () { press = 0; }, true); });      // 枠の中で開いたとき、外を押したあとでも、画面を押せばキーがもどる
    i = tch ? 'touch' : 'key'; N.kind = i; H.kind(i); title(true); api.log.push('all ' + (performance.now() - t0 | 0)); Object.assign(api, { K: K, V: V, W: W, P: P, E: E, F: F, A: A, M: M, GS: GS, FR: FR, SP: SP, X: X, TS: TS, N: N, SN: SN, H: H, C: C, FL: FL, SC: SC, opt: opt, sv: sv, st: st, q: q, LV: LV, act: act, set: set, sim: sim, draw: draw, show: show, level: level, watch: watch, title: title, ready: true, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } });
    H.load('', 1); D.body.classList.add('ready'); if (Z.ONLY) { FL.run = FL.fresh('end'); FL.scene('last'); } requestAnimationFrame(tick); post('ready');
  }
  // 顔の絵：3D の頭を写して作る（第2話と同じ）
  function faces() {
    var z = 232; cv.width = cv.height = z; IDS.forEach(function (id, i) { var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.pose(); var h = g.head, e = [h[0], h[1] + 0.02, h[2] + 1.5], c = { eye: e, fw: [0, 0, -1], vp: M4.mul(M4.persp(21 * RAD, 1, 0.1, 10), M4.look(e, [h[0], h[1] + 0.005, h[2]], [0, 1, 0])), px: 2 * Math.tan(10.5 * RAD) / z }; K.shown = [g.f]; g.f.amb = [1.05, 1.0, 0.99]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.back = KV.nrm(i ? [0.8, 0.5, -0.7] : [-0.8, 0.5, -0.7]); K.rim = i ? [0.60, 0.72, 1.05] : [1.10, 0.66, 0.62]; g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; K.begin(z, z, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end({ glow: 0.12, lineR: 1.7, hair: 0.5, rimW: 2.6, rimDir: [i ? 0.75 : -0.75, 0.66] }); var p = $('#pt-' + id); p.width = p.height = z; p.getContext('2d').drawImage(cv, 0, 0); g.face = 'auto'; });
  }

  // ---------- はじめの画面と、ボタン ----------
  function title() { Z.wipe(); st.sc = 'title'; FL.run = FL.fresh('open'); FL.run.go = 0; FL.sent = 0; H.menu(false); H.done(null); H.scene(false); H.look(false); H.title(sv, FL.pairs(sv.c)); H.mode('title'); SN.music('title'); SN.hush(0); SN.still(false); SC.title(); M.step(0); C.step(0, null, {}); SC.cut(); }
  function act(n, v) {
    if (n === 'go') FL.begin(); else if (n === 'cont') FL.cont(); else if (n === 'en') FL.endless(); else if (n === 'secs') H.secs(true); else if (n === 'sec') { H.secs(false); FL.pickup(v); } else if (n === 'retry') FL.retry(); else if (n === 'title') title(); else if (n === 'quit') { keep(); post('quit'); }
    else if (n === 'album') FL.album(); else if (n === 'help') FL.help(); else if (n === 'ok') { if (H.telling()) H.next(); } else if (n === 'skip') { if (SC.on) SC.skip(); }
    else if (n === 'menu') { H.menu(true, st.sc === 'play'); if (st.sc !== 'title') { SN.hush(0.7); SN.still(true); } }
    else if (n === 'back') { var w = H.wall; if (w === 'album') H.album(null); else if (w === 'menu') { H.menu(false); SN.hush(0); SN.still(false); } else if (w === 'secs') { H.secs(false); if (st.sc === 'done') FL.again(); } }
  }
  function set(k, v) { opt[k] = v; if (k === 'calm') X.calm = v; if (k === 'bgm' || k === 'sfx') SN.vol(opt.bgm, opt.sfx); if (k === 'q') level(true); keep(); }

  // ================= 1 こま =================
  function sim(dt) {
    var i, L, u, w, n, d, inp = N.poll(dt), hit = inp.hit, sc = st.sc, play = sc === 'play'; if (hit.mute) mute(!SN.muted, true); if (H.wall && (play || sc === 'scene')) { if (hit.menu) act('back'); return; }
    if (hit.menu) { if (H.wall) act('back'); else if (sc === 'scene') act('skip'); else if (play) { act('menu'); return; } }
    st.T += dt; if (FL.sent && st.T - FL.sent > 3) FL.stay(); for (i = 0, L = st.late; i < L.length; i++) if (L[i] && L[i][0] <= st.T) { u = L.splice(i--, 1)[0]; u[1](); if (st.late !== L) break; }
    if (st.dip) { st.dip.t += dt; if (st.dip.f && st.dip.t > 0.36) { u = st.dip.f; st.dip.f = null; st.dip.t = 0.36; u(); } if (st.dip && st.dip.t > 0.86) st.dip = null; }
    // 二つの時の さかい目の玉：はじめは ゆっくり、すぐに 見わたす限りへ
    w = V.wp; if (w.r > 0 && !w.n) { w.t = (w.t || 0) + dt; w.r = 0.5 + 22 * w.t + Math.exp(w.t * 8.2) - 1; if (w.r > 2400) { w.o = w.i; w.r = 0; } } FL.wT += dt;
    d = dt * (st.sc === 'done' || st.sc === 'title' ? 1 : st.slow) * (st.stop > 0 ? 0.06 : 1); if (st.stop > 0 && st.sc !== 'play') st.stop -= dt; st.w += d;
    if (st.sc === 'scene' || st.sc === 'title') { if (H.telling() && (hit.ok || hit.jump) && !hit.tap) H.next(); if (sc === 'title' && SC.ti) SC.ti(); SC.tick(dt, inp); } if (st.sc === 'play') FL.tick(dt, inp);
    if (M.on) { M.step(d); C.step(dt, null, {}); SC.cut(); } else { n = FL.follow(d); C.step(dt, P, { look: st.sc === 'play' ? inp.look : null, next: n, follow: !FL.look || true, calm: opt.calm, hit: null }); }
    Z.sNow = M.on ? TS.sd(C.eye[0], C.eye[2])[0] : E.s; F.step(d); X.tick(d); SP.t = st.w; H.tick(dt); st.fl *= Math.exp(-dt * 3.4); if (st.fl < 0.004) st.fl = 0; u = st.dip ? st.dip.f ? sm(0, 0.34, st.dip.t) : 1 - sm(0.40, 0.84, st.dip.t) : 0; H.fade(st.sc === 'title' ? 0 : cl(st.fl, 0, 1)); u = Math.max(u, st.dark); H.white(u || st.white, u > 0);
    SN.tick(dt, { y: C.eye[1], s: Z.sNow, who: Z.now(), play: st.sc === 'play' ? 1 : 0, v: st.sc === 'play' ? Math.hypot(P.vx, P.vz) : 0, fall: st.sc === 'play' && !FL.rw && P.st === 'air' ? sm(12, 26, -P.vy) : 0, slide: P.st === 'slide' || P.st === 'gdash' ? 1 : 0, nami: E.nami.on ? E.s - E.nami.s : null, mix: M.on ? SC.mix() : P.who, two: M.on ? SC.two() : 0, gray: st.sc === 'play' ? FL.gray * 0.8 : cl(V.env.gray || 0, 0, 1), still: 0, gust: 0, up: false, warn: 0, ride: 0 });
  }

  // ================= 描く =================
  // 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・a すみの暗さ・f 遠くまで 描く広さ・g 草の広さ）。ぼやけるのは最後にする
  var LV = [{ d: 2, s: 4, a: 1, f: 1, g: 1 }, { d: 1.5, s: 4, a: 1, f: 1, g: 1 }, { d: 1.25, s: 4, a: 1, f: 1, g: 1 }, { d: 1, s: 4, a: 1, f: 1, g: 1, n: 1 }, { d: 1, s: 2, a: 1, f: 0.9, g: 0.8, n: 1 }, { d: 1, s: 2, a: 0, f: 0.75, g: 0.6 }, { d: 0.85, s: 2, a: 0, f: 0.7, g: 0.5 }, { d: 0.7, s: 2, a: 0, f: 0.65, g: 0.45 }, { d: 0.58, s: 2, a: 0, f: 0.6, g: 0.4 }];
  // step いまの段・top はじめの段・b 1 こまごとの時間・t その合計・ok いまの段で、間に合っている・n 間に合った回数（50 こまで 1 回。間に合わないと 3 へらす）・k この段になってからの回数・up もどしてからの この回数のうちに重くなったら、しくじり・ng 段ごとの、しくじった回数・bad つづけて間に合わなかった回数・cut 絵が切れた・from きっちり毎秒 30 こまになりはじめた段・lock 画面のほうが 30 こまに止められている（そのときの 1 こまの時間）・ph 絵はがきを 写したあと、画面の大きさを もどす
  var q = { step: 0, top: 0, b: [], t: 0, skip: 40, av: 0, ok: false, n: 0, k: 0, up: 0, bad: 0, ng: LV.map(function () { return 0; }), cut: 0, from: -1, lock: 0, ph: 0 };
  function level(fresh) { var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 7; q.top = q.step; q.ng.fill(0); q.from = -1; q.lock = 0; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.n; K.fx.w = 0; V.far = l.f; V.kusa = l.g; var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.b = []; q.t = 0; q.ok = false; q.n = q.k = q.up = q.bad = 0; }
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
  // 人の色：世界の光に 染めきらず、原画の髪と服の色を残す。夜は すこし紅く、昼は 白く、紅い月の下では はっきり紅く
  function amb(k) { var e = V.env, a = [0.94, 0.84, 0.97], d = e.day; if (k) { a = UP.vmix([1.06, 1.06, 1.07], [1.12, 0.92, 0.82], sm(0, 1, d)); a = UP.vmix(a, [0.94, 0.84, 0.97], sm(1, 2, d)); } return UP.vmix(a, [1.08, 0.76, 0.78], e.moon * 0.75 * (k ? sm(1, 2, d) : 1)); }
  // 線とふちの光の太さ：近い人に合わせる。小さく写る人は、線を弱く
  function cel(L, cam, h) {
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(cam.fov / 2)) / ps, dn = 99, e = cam.eye, f = cam.fw, r = Math.hypot(f[0], f[2]) || 1, rt = [-f[2] / r, 0, f[0] / r], up = [rt[1] * f[2] - rt[2] * f[1], rt[2] * f[0] - rt[0] * f[2], rt[0] * f[1] - rt[1] * f[0]], ln; L.forEach(function (g) { var d = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, d); g.f.px = d * cam.px; g.f.far = d > 9; g.f.ink = cl(Math.pow(pm / d / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / d / 200, 0.7), 0.2, 1); });
    ln = { px: ps, lineR: cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2), rimW: cl(0.0031 * pm / dn, 2.1, 8), hair: cl(pm / dn / 640, 0.26, 1) }; [K.back, K.back2].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = (j ? 0.55 : 0.80) * sm(-0.1, 0.7, l); }); return ln;
  }
  var AO = { r: 1.1, k: 0.8, far: 70 }, NO = [0, -999, 0, 0];
  function foot(g, k) { var w = W.who, r; W.who = k; r = W.ground(g.x, g.z, g.y + 0.1, 0.1, 0.1, 12); W.who = w; return r.ref ? [g.x, r.y, g.z, cl(0.44 + (g.y - r.y) * 0.02, 0.44, 0.6)] : NO; }
  // 世界を描く（人より前）。c = 影を くわしく描く所
  function world(cam, w, h, now, c, ao) { V.shadow(now, c); K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); V.draw(cam, st.w); if (ao) V.depth.run(cam, Z.ao || AO); else V.depth.grab(); V.sky(cam, st.w); V.ghost(cam, st.w); V.glow(cam, st.w); }
  function draw() {
    if (lost || !C.eye) return; if (q.ph) { q.ph = 0; level(); } var w = cv.width, h = cv.height, cam = C.view(w, h), lv = LV[q.step], k = Z.now(), fr = !M.on, fw = cam.fw, e = cam.eye, L = fr ? [A.lead, A.mate] : M.seen(cam), g, s, r, i, ln = {}, T = fr ? A.t : st.w; st.cam = cam; V.begin(); s = V.L[k];
    K.light = KV.nrm([s.L[0] * (k ? 1 : 0.35) - fw[0] * 0.55, 0.72, s.L[2] * (k ? 1 : 0.35) - fw[2] * 0.55]); K.back = KV.nrm([fw[0] * 0.7 + s.L[0] * 0.5, 0.55, fw[2] * 0.7 + s.L[2] * 0.5]); K.rim = s.rim; K.back2 = KV.nrm([-s.L[0] + fw[0] * 0.5, 0.25, -s.L[2] + fw[2] * 0.5]); K.rim2 = [s.shd[0] * 0.5, s.shd[1] * 0.55, s.shd[2] * 0.62]; K.sunK = 0.72;
    if (fr) { A.lead.f.di = 1; A.mate.f.di = 0.36; } L.forEach(function (g) { g.pose(); g.f.amb = amb(fr ? k : M.tone[IDS.indexOf(g.id)]); }); IDS.forEach(function (id) { FR[id].drift = 0; FR[id].build(T, cam); }); g = L[0]; if (!fr && L.length > 1 && Math.hypot(L[1].hip[0] - e[0], L[1].hip[2] - e[2]) < Math.hypot(g.hip[0] - e[0], g.hip[2] - e[2])) g = L[1]; if (fr) g.build(cam);
    gl.disable(gl.BLEND); K.shown = L.map(function (g) { return g.f; }); if (L.length) { ln = cel(L, cam, h); L.forEach(function (q) { q.f.mid = q.hip.slice(); }); K.shadowPass(1.18); }
    V.near = fr ? 3.2 : 0; V.bl = fr ? foot(P, P.who) : M.hide[0] ? NO : foot(M.g(0), M.tone[0]); V.bl2 = fr || M.hide[1] ? NO : foot(M.g(1), M.tone[1]); F.put(st.w, e); X.put(st.w, e); r = Z.focus || (fr ? [P.x, P.y, P.z] : g ? [g.x, g.y, g.z] : C.at); world(cam, w, h, k, r, lv.a);
    if (L.length) K.draw(cam, { at: g.hip, scene: function (d) { V.depth.put(cam, d); } }); if (fr) g.light(cam); IDS.forEach(function (id) { FR[id].draw(cam); });
    // 速さの線：すべる・かけあがる・時をかわった直後
    if (fr && st.sc === 'play') { i = P.st === 'slide' || P.st === 'gdash' || E.hom ? 0.45 : P.st === 'rise' ? 0.30 : 0; if (FL.wT < 0.35) i = Math.max(i, 0.4 * (1 - FL.wT / 0.35)); if (i > 0.02) { r = C.on(cam, g.hip); if (r) FR[g.id].lines(i * (opt.calm ? 0.4 : 1), A.t, cam.as, r[0], r[1]); } }
    V.veil(cam, st.w); r = g ? g.hip : C.at; SP.build(cam, { em: k ? sm(1.1, 1.9, V.env.day) : 1, lit: s.lit, shd: s.shd }, { P: P, c: [r[0], r[1], r[2]], cnt: 0, best: 0, idle: 0, life: function (Q, t) { X.life(Q, t, e); } }); SP.draw(cam);
    i = opt.calm || st.sc === 'scene' ? 0 : cl(1 - FL.wT / 0.16, 0, 1); ln.glow = s.glow; ln.th = s.th; ln.vig = 0.24; ln.sat = 1.06; ln.flash = k ? [0.8, 0.95, 1, 0.30 * i] : [1, 0.55, 0.45, 0.26 * i]; K.end(ln); SN.ear = e; r = Math.hypot(fw[0], fw[2]) || 1; SN.right = [-fw[2] / r, 0, fw[0] / r]; st.calls = V.calls;
  }
  function show() { if (st.sc === 'play') FL.show(); }

  // ---------- 絵はがき帳の絵：その場所を、左は 昼、右は 夜で 写す ----------
  //   [道のり, 横, 高さ, 見る道のり, 横, 高さ, 画角]
  var PICS = [[-12, 9, 3.2, 40, -4, 4, 52], [6, 6.5, 2.4, 20, -2, 1.2, 54], [34, -6, 2.0, 52, 2, 4, 52], [239, 4.5, 1.6, 247, -1, 1.0, 46], [226, -7, 3.0, 268, 4, 6, 56], [428, 8, 5.0, 480, -4, 3, 56], [471, 5, 1.8, 479, -1, 1.5, 48], [566, -8, 4.0, 606, 2, 7, 54], [724, 9, 4.0, 790, -4, 8, 56], [938, 3, 2.2, 975, 2, 11, 58]], PH = [], BX = 480, BY = 320;
  Z.photo = function (i, on) {
    var c = D.createElement('canvas'), x, p, a, b, d, o, cam; c.width = BX; c.height = BY; if (!on) return c; x = c.getContext('2d'); if (!PH[i]) { p = PICS[i]; o = [C.eye, C.at, C.fw, C.fov, V.wp, Object.assign({}, V.env), V.bl, V.bl2, V.noghost, K.fx.samples]; if (!q.ph) { cv.width = BX; cv.height = BY; K.fx.w = 0; K.fx.samples = 4; q.ph = 1; }
      a = TS.at(p[0], p[1]); b = TS.at(p[3], p[4]); C.eye = [a[0], TS.ph(p[0]) + p[2], a[2]]; C.at = [b[0], TS.ph(p[3]) + p[5], b[2]]; C.fw = KV.nrm([C.at[0] - C.eye[0], C.at[1] - C.eye[1], C.at[2] - C.eye[2]]); C.fov = p[6]; V.wp = C.seam(0.5, 1, 0); V.noghost = true; V.bl = V.bl2 = NO; V.mood({ day: 0, moon: 0, gray: 0, gr: 9999, nami: null }); cam = C.view(BX, BY); V.begin(); X.put(st.w, C.eye); K.shown = []; world(cam, BX, BY, 1, C.at, true); K.end({ glow: 0.3, th: 0.95, vig: 0.10, sat: 1.06, flash: [1, 1, 1, 0] }); d = D.createElement('canvas'); d.width = BX; d.height = BY; d.getContext('2d').drawImage(cv, 0, 0); PH[i] = d; C.eye = o[0]; C.at = o[1]; C.fw = o[2]; C.fov = o[3]; V.wp = o[4]; V.env = o[5]; V.bl = o[6]; V.bl2 = o[7]; V.noghost = o[8]; }
    x.drawImage(PH[i], 0, 0); return c; };

  var lastT = 0, fps = 16.7; function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { lastT = 0; return; } var ms = lastT ? t - lastT : 16.7; lastT = t; sim(cl(ms / 1000, 0.001, 0.05)); if (q.cut) cut(); watch(ms); draw(); show(); fps += (ms - fps) * 0.05; if (tag('fps')) H.fps((1000 / fps).toFixed(0) + 'fps 段' + q.step + ' ' + cv.width + '×' + cv.height + ' / ' + V.calls); }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden); lastT = 0; q.skip = Math.max(q.skip, 20); if (D.hidden && st.sc === 'play' && !H.wall && !api.manual) act('menu'); });
  boot().catch(function (e) { api.err = String(e && e.stack || e); if (H) H.fail('読みこみに失敗しました。このページを、もう一度開いてください。'); else $('#loadp').textContent = '読みこみに失敗しました。'; });
})();
