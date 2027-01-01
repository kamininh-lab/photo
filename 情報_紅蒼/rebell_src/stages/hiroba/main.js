// 広場の本体：読みこみ・カメラ・1 コマの流れ・画面の表示・設定
//   ゲームの寄り道（第2章 第3話 喜入の枝道。入口は js/90_m_v_hiroba.js）のページ。もとは独立した「ふたつの月の広場」で、ちがいは:
//   マップ・タイトルへもどる口と、本体への知らせ（post）／本体の消音の引きつぎ／パッドで はじめる・メニューを動かす／言葉／右下のすみを空ける（本体の「×」が乗る）。
(function () {
  'use strict';
  var D = document, KV = window.KV, M = KV.M, PB = window.PLAYB, SK = window.SKYB, PI = Math.PI, TAU = PI * 2, RAD = PI / 180;
  function $(s) { return D.querySelector(s); }
  function el(t, a, x) { var e = D.createElement(t); for (var k in a) if (a[k] !== undefined) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; return e; }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function sm(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function ang(d) { d = (d + PI) % TAU; if (d < 0) d += TAU; return d - PI; }
  var cv = $('#view'), IDS = ['kurenai', 'aoi'], NAME = { kurenai: '紅', aoi: '蒼' }, K, gl, S, W, P, IN, SN, GS = {}, FR = {}, api = {};
  // しぐさ・表情・歩き方（右上の「しぐさ」で開く）。数字キーの 1〜8 は、開いているページの物。閉じているときは、しぐさの いまのページの物
  var GAITS = [['run', '走る'], ['walk', '歩く'], ['skip', 'スキップ'], ['sneak', 'しのび足'], ['sadwalk', 'とぼとぼ'], ['swim', '空をおよぐ']], SHORT = { blow: 'ふきとぶ', twirl: '武器をおさめる', p_hand: '手をつなぐ', p_cross: '合体・紅蒼交錯' }, FSHORT = { calm: '目を閉じる', happy: 'にっこり', cry: 'ぐすん' };
  var BOOK = { emo: PB.PAGES, face: window.FACE.GROUPS.map(function (g) { return { n: g[0], L: g[1] }; }), gait: [{ n: 'T でも切りかえ', L: GAITS.map(function (g) { return g[0]; }) }] }, LP = null;

  // ---- 本体（REBELL）とのやりとり: 寄り道として開かれているとき（iframe の中）だけ、知らせを送る。じかに開いたときは index.html へもどる ----
  var TYPE = 'rebell-hiroba', EMB = window.parent !== window, TAG = location.hash.slice(1).split('-');
  function tag(n) { return TAG.indexOf(n) >= 0; }
  function post(ev, x) { var m = { type: TYPE, event: ev }, k; for (k in x || {}) m[k] = x[k]; if (EMB) { try { window.parent.postMessage(m, '*'); } catch (_) { } } }
  function toMap() { if (EMB) post('quit'); else location.href = 'index.html'; }
  function toTitle() { if (EMB) post('title'); else location.href = 'index.html'; }
  addEventListener('message', function (e) { var d = e.data; if (!EMB || e.source !== window.parent || !d || d.type !== TYPE) return; if (d.event === 'mute') setMute(!!d.muted); });      // 本体のほうで M をおした（送り返さない）
  function setMute(b) { opt.mute = b; if (SN) SN.mute(b); keep(); mark(); }

  // ---- 設定（このブラウザーにだけ残す） ----
  var KEYN = 'rebell_hiroba1', opt = { bgm: 0.6, sfx: 0.8, mute: false, cam: 1, flip: false, follow: true, calm: matchMedia('(prefers-reduced-motion: reduce)').matches, q: 'auto' };
  try { var sv = JSON.parse(localStorage.getItem(KEYN) || '{}'); for (var kk in opt) if (typeof sv[kk] === typeof opt[kk]) opt[kk] = sv[kk]; } catch (_) { }
  if (EMB) opt.mute = tag('mute');      // 消音は、本体に合わせる
  function keep() { try { localStorage.setItem(KEYN, JSON.stringify(opt)); } catch (_) { } }

  // ---- 読みこみ ----
  function fail(msg) { D.body.classList.remove('ready', 'play', 'open', 'tips'); D.body.classList.add('bad', 'title'); $('#loadp').textContent = msg; }      // 遊んでいる途中でも、はじめの画面に出す（もどるボタンもここにある）
  function say0(t, k) { $('#loadp').textContent = t; $('#bar').style.transform = 'scaleX(' + k + ')'; }
  var next = function () { return new Promise(function (r) { setTimeout(r, 16); }); };
  function bytes(tag) { var s = atob(tag.textContent.trim()), u = new Uint8Array(s.length); for (var i = 0; i < s.length; i++) u[i] = s.charCodeAt(i); tag.remove(); return u; }
  async function open(id) { var u = bytes($('#glb-' + id)); await next(); var ab = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); u = null; await next(); var js = KV.unpack(ab); ab = null; await next(); await K.load(js, id); return js; }
  async function boot() {
    try { K = KV.create(cv, { shadow: 1536, head: 768 }); } catch (e) { fail('この端末では、この 3D の広場を表示できません。新しいブラウザー（Edge・Chrome・Safari など）で遊んでください。'); return; }
    if (!window.DecompressionStream) { fail('ブラウザーが古いため、3D のモデルを開けません。新しいブラウザーで遊んでください。'); return; }
    gl = K.gl; K.lineK = 0.00115; cv.addEventListener('webglcontextlost', function (e) { e.preventDefault(); lost = true; if (SN) SN.pause(true); fail('表示が止まりました。マップへもどって、もう一度入ってください。'); }); cv.addEventListener('webglcontextrestored', function () { location.reload(); });
    for (var i = 0; i < 2; i++) { say0(NAME[IDS[i]] + 'を読みこんでいます', 0.06 + i * 0.34); await next(); var js = await open(IDS[i]); GS[IDS[i]] = window.CHARB.create(K, IDS[i], js); js = null; await next(); }
    say0('夜の港を描いています', 0.72); await next(); S = SK.create(K); await next(); W = window.WORLDB.create(K, S); await next(); var J = S.jobs.concat(W.jobs); for (i = 0; i < J.length; i++) { J[i](); say0('夜の港を描いています', 0.76 + 0.22 * (i + 1) / J.length); await next(); }
    IDS.forEach(function (id) { K.use(GS[id].f); FR[id] = window.FXV.create(K, id).free(); }); faces(); SN = window.SOUNDB.create(); SN.vol(opt.bgm, opt.sfx); SN.mute(opt.mute); var b = $('#bgm'); if (b) { LP = b.dataset.a ? [+b.dataset.a, +b.dataset.b] : null; SN.song(new Blob([bytes(b)], { type: 'audio/mp4' }), LP); }
    IN = window.INPUTB.create(cv, { kind: kind, busy: function () { return st.scene !== 'play' || st.menu; } }); IN.speed = opt.cam; IN.flip = opt.flip; P = PB.create(K, W, GS, hook); P.calm = opt.calm; home(true); ui(); level(true); addEventListener('resize', function () { level(true); }); addEventListener('orientationchange', function () { setTimeout(function () { level(true); }, 200); });
    Object.assign(api, { K: K, S: S, W: W, P: P, GS: GS, FR: FR, C: C, IN: IN, SN: SN, opt: opt, st: st, sim: sim, draw: draw, begin: begin, menu: menu, level: level, LV: LV, q: q, home: home, panel: panel, turnTo: turnTo, flip: flip, choose: choose, BOOK: BOOK, manual: false, frame: function (n, dt) { for (var i = 0; i < (n === undefined ? 1 : n); i++) sim(dt || 1 / 60); draw(); show(); } }); window.HIROBA = api;
    say0('', 1); D.body.classList.add('ready'); $('#go').focus({ preventScroll: true }); requestAnimationFrame(tick);
  }
  // はじめの立ち位置：広場のまん中。front = こちらを向く（はじめの画面）、ないときは海の方を向く
  function home(front) { IDS.forEach(function (id, i) { var g = GS[id]; g.x = i ? 0.62 : -0.62; g.y = 0; g.z = 4.6; g.yaw = front ? (i ? -0.16 : 0.16) : PI; g.vy = 0; g.air = 0; g.st = 'loco'; g.sp = 0; g.play('idle', { fade: 0 }); if (i) g.t = 1.3; }); C.t = [0, 1, 4.6]; C.yaw = 0; C.pit = 0.13; C.goal = null; }

  // ---- 顔の絵：3D の頭を写して作る ----
  // 左上の顔：大きく描いてから、見える大きさまで少しずつ縮める（線が細かい点にならないように、線は太めに）
  function faces() {
    var s = 464, n = Math.round(70 * cl(devicePixelRatio || 1, 1, 3)), lk = K.lineK, a = D.createElement('canvas'); cv.width = cv.height = s; K.lineK = 0.0021; IDS.forEach(function (id, i) {
      var g = GS[id]; g.x = g.y = g.z = 0; g.yaw = i ? -0.42 : 0.42; g.play('idle', { fade: 0 }); g.face = 'smile'; g.look(0.2, true); g.look(0.2); g.pose(); var h = g.head, d = 1.5, f = 18.4 * RAD, e = [h[0], h[1] + 0.02, h[2] + d], c = { eye: e, fw: [0, 0, -1], vp: M.mul(M.persp(f, 1, 0.1, 10), M.look(e, [h[0], h[1] + 0.012, h[2]], [0, 1, 0])), px: 2 * Math.tan(f / 2) / s };
      K.shown = [g.f]; K.light = KV.nrm([i ? -0.42 : 0.42, 0.80, 0.80]); K.rim = i ? [0.45, 0.85, 1.1] : [1.15, 0.45, 0.62]; g.f.mid = [0, 0.80, 0]; K.shadowPass(1.1); K.fx.fine = true; K.begin(s, s, { alpha: 1 }); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); K.draw(c, { keepAlpha: 1 }); K.end({ glow: 0.12, lineR: 2.6, hair: 0.35, rimW: 5.0, rimDir: [i ? 0.75 : -0.75, 0.66] });
      var p = $('#pt-' + id), w = s, x; a.width = a.height = s; x = a.getContext('2d'); x.imageSmoothingQuality = 'high'; x.globalCompositeOperation = 'copy'; x.drawImage(cv, 0, 0); while (w > n * 2) { x.drawImage(a, 0, 0, w, w, 0, 0, w / 2, w / 2); w /= 2; } p.width = p.height = n; x = p.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(a, 0, 0, w, w, 0, 0, n, n); g.face = 'auto';
    }); K.lineK = lk;
  }

  // ---- 光・音のうけとり ----
  var TTL = { step: 0.5, lane: 0.3, jet: 1.6, ring: 1.3, dust: 1.7, smash: 2.0, pick: 1.1, warp: 2.1, cross: 3.1, burst: 3.0 }, sd = 0;
  var hook = {
    fx: function (id, o) { var L = FR[id].ev; o.t = P.t; o.sd = 3 + (sd = (sd + 1) % 89); if (L.length > 64) L.shift(); L.push(o); }, snd: function (n, v, pos, id) { SN.play(n, v, pos, id); }, say: say,
    used: function (n) { if (n in B) B[n] = 0; }, gem: function () { st.gemT = 1; },
    // いま流れている曲の拍（曲の頭 0.955 秒から、1 拍 0.610525 秒。くり返しの長さは、ちょうど 80 拍）。おどりが、これに合わせる
    beat: function () { var n = SN && SN.now(), t; if (!n || !n.on || n.state !== 'running') return null; t = n.t; if (LP && t > LP[1]) t = LP[0] + (t - LP[1]) % (LP[1] - LP[0]); return (t - 0.955) / 0.610525; }
  };

  // ---- 状態 ----
  var st = { scene: 'title', menu: false, walk: false, gait: 0, open: false, auto: 0, tab: 'emo', pg: { emo: 0, face: 0, gait: 0 }, t: 0, gemT: 0, tip: 0, lead: '' }, B = { jump: 0, atk: 0, dash: 0, guard: 0, awake: 0, emo: 0 }, eid = null, held = 0, lost = false;
  function begin() { if (st.scene === 'play') return; st.scene = 'play'; st.t = 0; D.body.classList.remove('title'); D.body.classList.add('play'); SN.start(); SN.play('go', 0.9); SN.bgm(true); C.free = 0; IN.clear(); if (D.activeElement) D.activeElement.blur(); post('play'); B.emo = 0.3; eid = 'joy'; if (opt.calm && !(sv && 'calm' in sv)) setTimeout(function () { say('ゆれと強い光は、ひかえめです（「メニュー」で変えられます）'); }, 1500); }
  function menu(on) { if (st.scene !== 'play' || on === st.menu) return; st.menu = on; D.body.classList.toggle('open', on); IN.clear(); SN.play('open', 0.8); SN.hush(on ? 1 : 0); if (on) { $('#menu').scrollTop = 0; $('#mback').focus({ preventScroll: true }); } else { pickRing(null); if (D.activeElement) D.activeElement.blur(); } }

  // ---- パッドでメニューを動かす: 十字・左スティックの上下で次の物へ、左右でつまみ、A で押す、B でとじる ----
  var rep = { k: '', t: 0 }, psel = null;
  function pickRing(e) { if (e === psel) return; if (psel) psel.classList.remove('psel'); psel = e || null; if (psel) psel.classList.add('psel'); }      // 選んでいる物の枠。:focus だと、窓に入力が向いていないとき（本体の中で開いた直後など）は付かない
  function padMenu(dt) {
    if (!IN.pb) return; var L = [].filter.call($('#menu').querySelectorAll('button,input,select'), function (e) { return e.offsetParent !== null; }), i = L.indexOf(D.activeElement), e = L[i], d = IN.pd, go = false, s = d === 'right' || d === 'down' ? 1 : -1; pickRing(e);
    if (d !== rep.k) { rep.k = d; rep.t = 0.40; go = !!d; } else if (d && (rep.t -= dt) <= 0) { rep.t = 0.11; go = true; } if (IN.pb[1]) { menu(false); return; }
    function send(n) { e.dispatchEvent(new Event(n, { bubbles: true })); }
    if (go && e && e.type === 'range' && (d === 'left' || d === 'right')) { e.value = +e.value + 5 * s; send('input'); send('change'); } else if (go && e && e.tagName === 'SELECT' && (d === 'left' || d === 'right')) { e.selectedIndex = (e.selectedIndex + s + e.length) % e.length; send('change'); } else if (go) { i = i < 0 ? 0 : (i + s + L.length) % L.length; L[i].focus({ preventScroll: true }); pickRing(L[i]); L[i].scrollIntoView({ block: 'nearest' }); SN.play('ui', 0.7); }
    else if (IN.pb[0] && e) { if (e.tagName === 'SELECT') { e.selectedIndex = (e.selectedIndex + 1) % e.length; send('change'); } else e.click(); }
  }

  // ---- 時間を進める ----
  function sim(dt) {
    var s = IN.poll(dt), h = s.hit, I = PB.blank(), i, n, c, w; if (h.mute) { setMute(!opt.mute); post('mute', { muted: opt.mute }); say(opt.mute ? '音を消しました' : '音を出します'); } if (h.menu) menu(!st.menu); if (st.menu) { padMenu(dt); return; }
    if (st.scene === 'title' && IN.pb) { if (IN.pb[0] || IN.pb[9]) { begin(); return; } if (IN.pb[1]) { toMap(); return; } }      // パッド: はじめの画面は A か Start ではじまり、B でマップへもどる
    st.t += dt; st.gemT = Math.max(0, st.gemT - dt * 1.6);
    P.title = st.scene === 'title'; if (st.scene === 'play') {
      ['jump', 'atk', 'dash', 'guard', 'awake'].forEach(function (k) { B[k] = h[k] ? (k === 'atk' ? 0.24 : 0.17) : Math.max(0, B[k] - dt); }); B.emo = Math.max(0, B.emo - dt); for (i = 1; i < 9; i++) if (h['e' + i]) choose(st.open ? st.tab : 'emo', i - 1); if (h.epanel) panel(!st.open); if (h.eprev || h.enext) flip(h.enext ? 1 : -1); if (st.auto > 0 && (st.auto -= dt) <= 0) panel(false); held = s.hold.atk ? held + dt : 0;
      if (h.swap) { P.swap(); C.swap = 0; if (C.fz > 0.3) C.goal = P.lead.yaw; } if (h.cross) P.cross(); if (h.back) C.goal = P.lead.yaw + PI; if (h.walk) choose('gait', (st.gait + 1) % GAITS.length);
      c = Math.cos(C.yaw); w = Math.sin(C.yaw); I.mx = c * s.sx - w * s.sy; I.mz = -w * s.sx - c * s.sy; I.walk = st.walk; I.gait = PB.GAIT[GAITS[st.gait][0]] ? GAITS[st.gait][0] : null; C.yaw -= s.look.x; C.pit = cl(C.pit + s.look.y, -0.12, 1.22); C.gd = cl(C.gd * Math.exp(s.look.z), 1.5, 8); if (s.look.x || s.look.y) { C.free = 0; C.goal = null; } else C.free += dt;
    }
    n = cl(Math.ceil(dt / 0.0175), 1, 5); for (i = 0; i < n; i++) { P.camYaw = C.yaw; if (st.scene === 'play') { I.jump = B.jump > 0; I.jumpHold = !!s.hold.jump; I.atk = B.atk > 0 || held > 0.26; I.dash = B.dash > 0; I.guard = !!s.hold.guard; I.guardP = B.guard > 0; I.awake = B.awake > 0; I.emote = B.emo > 0 ? eid : null; } else homing(I); P.step(dt / n, I); }
    IDS.forEach(function (id) { var g = GS[id], a = g.aura; g.mood = g.awk > 0 ? 'awaken' : P.fightT > 0 ? 'serious' : g.see && st.scene === 'play' ? (id === 'aoi' ? 'gentle' : 'smile') : null; g.res = g === P.lead && C.fz > 0.4 && q.step < 5 ? 1024 : 512; g.look2 = g === P.lead && C.fz > 0.05 ? [0, 0] : null; if (g.awk > 0.6 && !a) { a = g.aura = { k: 'aura', t0: P.t, t1: 1e9, a: 0.62, p: [0, 0, 0], g: 0, n: 13, sd: 11 }; FR[id].ev.push(a); } if (a) { a.p = [g.x, g.y, g.z]; a.g = g.y; if (g.awk <= 0.6) { a.t1 = P.t; g.aura = null; } } FR[id].ev = FR[id].ev.filter(function (e) { return e.k === 'aura' ? P.t < e.t1 + 0.9 : P.t - e.t < (TTL[e.k] || 2.2); }); g.look(dt); });
    camera(dt);
  }

  // はじめの画面：動いてずれたら、もとの場所へ歩いてもどる
  function homing(I) { var L = P.lead, x = -0.62 - L.x, z = 4.6 - L.z, d = Math.hypot(x, z); if (L.st === 'loco' && !P.duo && d > (L.sp > 0.1 ? 0.05 : 0.16)) { I.mx = x / d * 0.5; I.mz = z / d * 0.5; } else { I.mx = I.mz = 0; I.face = 0.16; } }

  // ---- しぐさ・表情・歩き方を選ぶ ----
  function label(t, id) { return t === 'gait' ? GAITS.find(function (g) { return g[0] === id; })[1] : id === 'twirl' && P.lead.id === 'kurenai' ? '大鎌まわし' : (t === 'face' ? FSHORT[id] || window.FACE.SETS[P.lead.id][id].label : SHORT[id] || P.lead.by[id].name); }
  function choose(t, i) {
    var id = BOOK[t][st.pg[t]].L[i]; if (!id) return; if (t === 'emo') { B.emo = 0.3; eid = id; if (st.open && (IN.kind === 'touch' || st.auto > 0)) panel(false); } else if (t === 'face') { P.lead.face = P.lead.face === id ? 'auto' : id; SN.play('pop', 0.8); if (st.auto > 0) st.auto = 5; } else { st.gait = i; st.walk = id === 'walk'; if (!st.open) say('歩き方：' + GAITS[i][1] + (IN.kind === 'key' ? '（T で次へ）' : '')); SN.play('pop', 0.7); } paint();
  }
  function panel(on, auto) { on = !!on && st.scene === 'play'; st.auto = on && auto ? 4.5 : 0; if (on !== st.open) { st.open = on; D.body.classList.toggle('emo', on); $('#b-emo').setAttribute('aria-expanded', on); if (SN) SN.play('page', 0.8); if (!on && st.scene === 'play' && st.tab === 'face' && P.lead.face !== 'auto') say('表情は「' + label('face', P.lead.face) + '」のまま。「自動」をえらぶと、もとにもどるよ'); } if (on) paint(); if (on && st.tab === 'face') C.goal = P.lead.yaw; }
  function flip(d) { if (!st.open) { panel(true, true); st.tab = 'emo'; } else if (st.auto > 0) st.auto = 4.5; var n = BOOK[st.tab].length; st.pg[st.tab] = (st.pg[st.tab] + d + n) % n; SN.play('page', 0.8); paint(); }
  function turnTo(t) { st.tab = t; st.auto = 0; if (t === 'face') { C.goal = P.lead.yaw; } SN.play('page', 0.8); paint(); }
  function paint() {
    if (!P || !st.open) return; var t = st.tab, i = st.pg[t], p = BOOK[t][i], n = BOOK[t].length, b = $('#el'), on = t === 'face' ? P.lead.face : t === 'gait' ? GAITS[st.gait][0] : null; D.querySelectorAll('[data-book]').forEach(function (e) { e.setAttribute('aria-selected', e.getAttribute('data-book') === t ? 'true' : 'false'); });
    $('#ep-n').textContent = t === 'gait' && IN.kind !== 'key' ? 'えらんで、動いてみよう' : p.n; $('#ep-c').textContent = n > 1 ? (i + 1) + '／' + n : ''; $('#ep-l').style.visibility = $('#ep-r').style.visibility = n > 1 ? '' : 'hidden'; $('#ep-a').hidden = t !== 'face'; $('#ep-a').setAttribute('aria-pressed', P.lead.face === 'auto'); b.textContent = '';
    p.L.forEach(function (id, j) { var e = el('button', { type: 'button' }); e.appendChild(el('i', {}, j < 8 ? String(j + 1) : '')); e.appendChild(D.createTextNode(label(t, id))); if (on) e.setAttribute('aria-pressed', on === id); e.addEventListener('click', function () { choose(st.tab, j); if (D.activeElement) D.activeElement.blur(); }); b.appendChild(e); });
  }

  // ---- カメラ：yaw = 目のある向き（0 で +z がわ）、pit = 見おろす角度 ----
  var EM = null;
  //   fz = 表情を選んでいるときに、顔へ寄る割合。sx = 選ぶ窓にかくれないように、絵を横へずらす量（あおり）。du = ふたりでする動きのとき、ふたりのまん中を見る割合。hy = すわる・とび上がるときの、高さのずれ
  var C = { yaw: 0, pit: 0.13, gd: 3.9, d: 3.9, t: [0, 1, 4.6], side: [0, 0], free: 9, goal: null, swap: 9, fov: 46, far: 0, need: 5.6, fz: 0, sx: 0, du: 0, dc: [0, 1, 0], hy: 0, up: 0, eye: [0, 1, 8], dir: [0, 0, 1] };
  function camera(dt) {
    var L = P.lead, N = P.mate, q = P.link, i, k, d; C.swap += dt; k = st.open && st.scene === 'play' && !q && cv.width > cv.height && !(P.duo && P.duo.id === 'p_cross') ? (EM = EM || $('#emos')).getBoundingClientRect() : null; C.sx += ((k && k.width ? (k.left / innerWidth - 1) * (st.tab === 'face' ? 1 : 0.8) : 0) - C.sx) * (1 - Math.exp(-dt * 5));
    if (st.scene === 'title') { C.yaw = 0.30 * Math.sin(st.t * 0.16); C.pit = 0.10; C.d = C.gd = innerWidth < innerHeight ? 5.0 : 3.6; C.t = [0, 1.02, 4.6]; aim(C.t, C.d); return; }
    if (C.goal !== null) { d = ang(C.goal - C.yaw); C.yaw += d * (1 - Math.exp(-dt * 9)); if (Math.abs(d) < 0.02) C.goal = null; } else if (opt.follow && C.free > 1.3 && L.sp > 1 && !q && L.st !== 'act') C.yaw += Math.sin(ang(L.yaw + PI - C.yaw)) * 0.95 * dt * Math.min(1.2, L.sp / 3.9);
    // 見る所：先頭の胸のあたり。もう一人が近ければ、少しだけ、そちらへ寄せる
    var dx = N.x - L.x, dz = N.z - L.z, l = Math.hypot(dx, dz), nr = q ? 0 : 0.17 * (1 - sm(2.0, 3.4, l)) * (Math.abs(N.y - L.y) < 1 ? 1 : 0); k = 1 - Math.exp(-dt * 2.6); C.side[0] += (dx * nr - C.side[0]) * k; C.side[1] += (dz * nr - C.side[1]) * k;
    var B0 = q ? [q.c[0], q.y + 0.95, q.c[1]] : [L.x + C.side[0], L.y + 1.02, L.z + C.side[1]], r = lerp(4.5, 17, sm(0.1, 0.55, C.swap)), u = P.duo || (P.rest && !P.link ? { id: 'rest', c: [(L.x + P.mate.x) / 2, (L.z + P.mate.z) / 2], h: L.y } : null), want = C.gd; if (q) r = 9; else {
      d = L.st === 'air' || L.st === 'airtech' ? 0 : cl(L.hip[1] - L.y - 0.80, -0.62, 0.95); C.hy += ((Math.abs(d) < 0.12 ? 0 : d * (d < 0 ? 0.62 : 0.34)) - C.hy) * (1 - Math.exp(-dt * 5)); B0[1] += C.hy * (1 - C.du);
      if (u) { C.dc = [u.c[0], u.h + (u.id === 'rest' ? 0.60 : 0.94), u.c[1]]; C.dw = u.id === 'p_cross' ? Math.max(C.gd, 4.4) : Math.min(C.gd, u.id === 'rest' ? 3.0 : 2.75); } C.du += ((u ? 1 : 0) - C.du) * (1 - Math.exp(-dt * (u && u.id === 'rest' ? 1.1 : 4))); if (C.du > 0.004) { for (i = 0; i < 3; i++) B0[i] = lerp(B0[i], C.dc[i], C.du); want = lerp(want, C.dw, C.du); }
      var cz = st.open && st.tab === 'face' && !u && L.sp < 0.3 && !L.air && L.st !== 'tech', tall = cv.height > cv.width; P.hold = cz; C.fz += ((cz ? 1 : 0) - C.fz) * (1 - Math.exp(-dt * 4.5)); if (cz && C.free > 0.25) C.pit += (0.03 - C.pit) * (1 - Math.exp(-dt * 3));
      if (C.fz > 0.004) { B0[0] = lerp(B0[0], L.head[0], C.fz); B0[1] = lerp(B0[1], L.head[1] + (tall ? 0.15 : -0.02), C.fz); B0[2] = lerp(B0[2], L.head[2], C.fz); want = lerp(want, tall ? 1.15 : 1.05, C.fz); }
    } k = 1 - Math.exp(-dt * r); C.t[0] += (B0[0] - C.t[0]) * k; C.t[2] += (B0[2] - C.t[2]) * k; d = B0[1] - C.t[1]; C.t[1] += d * (1 - Math.exp(-dt * (L.air ? 6 + Math.abs(d) * 5 : 10)));
    // 紅蒼交錯のあいだは、ふたりとも画面に入る所まで引く
    if (q) { var as = cv.width / cv.height, tn = Math.tan(C.fov * RAD / 2) * as * (as < 1 ? Math.min(1.42, 1 / Math.pow(as, 0.55)) : 1), cy = Math.cos(C.yaw), sy = Math.sin(C.yaw); i = 5.6; [L, N].forEach(function (g) { var ox = g.x - C.t[0], oz = g.z - C.t[2]; i = Math.max(i, (Math.abs(ox * cy - oz * sy) + 0.55) / (tn * 0.90) + ox * sy + oz * cy); }); C.need = Math.max(q.t > 0.5 ? C.need : 0, Math.min(8.4, i)); }
    C.far += ((q ? 1 : 0) - C.far) * (1 - Math.exp(-dt * (q ? 14 : 4))); C.fov += ((L.st === 'dash' && L.sT < 0.3 && !opt.calm ? 52 : 46) - C.fov) * (1 - Math.exp(-dt * 8)); aim(C.t, lerp(want, Math.max(C.gd, C.need), C.far), dt, q ? 13 : 3.2);
  }
  // カメラと主人公のあいだに入った物（かかし・まと・足場・相棒）を、すけさせる。すぐには変えず、なめらかに
  function sm(a, b, x) { var t = Math.max(0, Math.min(1, (x - a) / (b - a))); return t * t * (3 - 2 * t); }
  function fades(e) {
    var L = P.lead, M = P.mate, c = [L.x, L.y + 0.95, L.z], bx = c[0] - e[0], by = c[1] - e[1], bz = c[2] - e[2], h2 = bx * bx + bz * bz + 1e-6, l = Math.hypot(bx, by, bz), on = st.scene !== 'title' && !P.link && !P.duo;
    // たての物：x, z, 下, 上, 太さ, うすさ
    function post(x, z, y0, y1, r, lo) {
      if (!on) return 1; var qx = x - e[0], qz = z - e[2], k = (qx * bx + qz * bz) / h2, y = e[1] + by * k, d = Math.hypot(qx - bx * k, qz - bz * k), n = Math.hypot(qx, qz), v = 1;
      if (k > 0 && (1 - k) * l > 0.45 && y > y0 - 0.25 && y < y1 + 0.30) v = sm(r * 0.62, r * 1.15, d); if (e[1] > y0 - 0.6 && e[1] < y1 + 0.6) v = Math.min(v, sm(r * 0.7, r + 0.75, n)); return lo + (1 - lo) * v;
    }
    function ease(o, k, v) { o[k] = o[k] === undefined ? v : o[k] + (v - o[k]) * 0.20; if (v === 1 && o[k] > 0.985) o[k] = 1; }
    W.dolls.forEach(function (d) { ease(d, 'fd', post(d.x, d.z, d.y, d.y + (d.air ? 0.9 : 1.75), d.air ? 0.62 : 0.60, 0.20)); });
    W.pads.forEach(function (p) { var v = 1, k, q; if (on) { q = Math.hypot(p.x - e[0], p.z - e[2]); if (Math.abs(p.y - e[1]) < 0.6 && q < p.r + 0.7) v = 0; k = Math.abs(by) > 1e-4 ? (p.y - e[1]) / by : -1; if (k > 0 && k < 0.92 && p.y > L.y + 0.3 && Math.hypot(e[0] + bx * k - p.x, e[2] + bz * k - p.z) < p.r + 0.25) v = 0; } ease(p, 'fd', 0.20 + 0.80 * v); });
    ease(M.f, 'di', Math.min(post(M.x, M.z, M.y, M.y + 1.5, 0.52, 0.26), on ? sm(0.55, 1.3, Math.hypot(M.x - e[0], M.y + 0.8 - e[1], M.z - e[2])) : 1)); ease(L.f, 'di', on ? 0.15 + 0.85 * sm(0.5, 1.0, l) : 1); return on ? c : null;
  }
  function aim(t, want, dt, out) {
    function dir(p) { var c = Math.cos(p); return [Math.sin(C.yaw) * c, Math.sin(p), Math.cos(C.yaw) * c]; }
    function clear(p) { var v = dir(p), m = Math.min(want, W.ray(t, v, want, 0.20)); return v[1] < -0.001 ? Math.min(m, Math.max(0.6, (t[1] - 0.22) / -v[1])) : m; }
    var m = want, u = 0, b, p, i, d; if (dt) {
      // 壁ぎわで近くなりすぎるときは、上から見おろす
      b = clear(C.pit); if (b < Math.min(1.9, want * 0.8)) for (i = 1; i < 6; i++) { p = Math.min(1.25, C.pit + i * 0.24); m = clear(p); if (m > b + 0.30) { b = m; u = p - C.pit; if (m >= Math.min(2.5, want * 0.9)) break; } } C.up += (u - C.up) * (1 - Math.exp(-dt * (u > C.up ? 6 : 2.6)));
      m = clear(C.pit + C.up); C.d += (m - C.d) * (1 - Math.exp(-dt * (m < C.d ? (out > 9 || C.far > 0.05 ? 5 : 22) : out))); if (C.d > m + 0.10) C.d = m + 0.10;
    } else C.up = 0; d = C.dir = dir(C.pit + C.up); C.eye = [t[0] + d[0] * C.d, Math.max(0.16, t[1] + d[1] * C.d), t[2] + d[2] * C.d];
  }

  // ---- 画面の効き：技の光・ゆれ・集中線を、ふたり分まとめる ----
  function fxmix() {
    var o = { x: 0, y: 0, z: 1, ca: 0, add: [0, 0, 0], dim: P.dim, vig: 0, lines: 0, pow: P.link ? 1 : 0, by: P.lead }, c = opt.calm, i; IDS.forEach(function (id) { var g = GS[id], k = g === P.lead || P.link ? 1 : 0.25; if (!g.live) return; var p = g.live.post(g.t); o.x += p.x * k; o.y += p.y * k; o.z = Math.min(o.z, 1 + (p.z - 1) * k); o.ca = Math.max(o.ca, p.ca * k); o.vig = Math.max(o.vig, p.vig * k); o.dim = Math.max(o.dim, p.dim * k); o.pow = Math.max(o.pow, p.pow * (k > 0.5 ? 1 : 0.7)); if (p.lines * k > o.lines) { o.lines = p.lines * k; o.by = g; } for (i = 0; i < 3; i++) o.add[i] = Math.max(o.add[i], (p.add[i] || 0) * k); });
    var L = P.lead; if (L.st === 'dash') { i = 0.62 * (1 - sm(0.12, 0.36, L.sT)); if (i > o.lines) { o.lines = i; o.by = L; } } var a = P.shake * 0.020; o.x += a * Math.sin(st.t * 97); o.y += a * Math.cos(st.t * 121); if (c) { o.x = o.y = o.ca = o.lines = 0; o.z = 1; o.dim *= 0.6; o.add = o.add.map(function (v) { return v * 0.35; }); } api.last = o; return o;
  }
  // ---- 1 コマを描く ----
  var LA = 34 * RAD, q = { step: 0, n: 0, acc: 0, skip: 40, av: 0 };
  function draw() {
    if (lost) return; var w = cv.width, h = cv.height, as = w / h, lv = LV[q.step], o = fxmix(), V = [], X = [], i, L = P.lead, fov = C.fov * RAD; if (as < 1) fov = 2 * Math.atan(Math.tan(fov / 2) * Math.min(1.42, 1 / Math.pow(as, 0.55)));
    var d = C.dir, rt = [Math.cos(C.yaw), 0, -Math.sin(C.yaw)], up = [d[1] * rt[2] - d[2] * rt[1], d[2] * rt[0] - d[0] * rt[2], d[0] * rt[1] - d[1] * rt[0]], sk = C.d / 3.4, e = [], T = [], z = (1 - o.z) * C.d * 0.55; for (i = 0; i < 3; i++) { var f = rt[i] * o.x * sk + up[i] * o.y * sk; e[i] = C.eye[i] - d[i] * z + f; T[i] = e[i] - d[i]; } e[1] = Math.max(0.14, e[1]);
    var cam = { eye: e, fw: [-d[0], -d[1], -d[2]], vp: M.mul(M.persp(fov, as, 0.08, 400), M.look(e, T, [0, 1, 0])), px: 2 * Math.tan(fov / 2) / h }; if (Math.abs(C.sx) > 0.002) for (i = 0; i < 4; i++) cam.vp[i * 4] += C.sx * cam.vp[i * 4 + 3];
    IDS.forEach(function (id) { var g = GS[id], dx = g.x - e[0], dy = g.y + 0.8 - e[1], dz = g.z - e[2], a = W.lit(g.x, g.z), r = a[0] / 255, b = a[1] / 255, l = a[2] / 255, ao = a[3] / 255; g.wind = lv.g && !opt.calm ? (g.st === 'dash' && g.sT < 0.30 ? g.sp : P.link && P.link.t > 0.66 && P.link.t < 0.90 ? 20 : 0) : 0; g.pose(); g.am = g.am || [1, 1, 1]; var t = [0.76 + 0.17 * r + 0.09 * b + 0.14 * l, 0.76 + 0.11 * r + 0.11 * b + 0.10 * l, 0.86 + 0.12 * r + 0.17 * b + 0.04 * l]; for (var j = 0; j < 3; j++) { g.am[j] += (t[j] * (0.72 + 0.28 * ao) - g.am[j]) * 0.16; g.f.amb[j] = g.am[j]; } var far = Math.hypot(dx, dy, dz); if (far > 0.62 && -(dx * d[0] + dy * d[1] + dz * d[2]) > -1.4) (g.gone ? X : V).push(g); });
    var a = C.yaw + LA; K.light = KV.nrm([Math.sin(a) * 0.74, 0.80, Math.cos(a) * 0.74]); K.rim = [1.10, 0.42, 0.56]; K.rim2 = [0.40, 0.78, 1.10];
    // 足もとの、やわらかい影
    var bl = S.blobs; bl.fill(0); IDS.forEach(function (id, n) { var g = GS[id], j = n * 12; if (g.gone) return; g.feet.forEach(function (p, m) { bl.set([p[0], p[1] - 0.05, p[2], 0.15], j + m * 4); }); bl.set([g.hip[0], Math.max(g.y, g.hip[1] - 0.80), g.hip[2], 0.33], j + 8); });
    X.forEach(function (g) { g.build(cam); }); V.forEach(function (g) { g.build(cam); g.tr = lv.g && !opt.calm ? g.trail() : []; if (g.tr.length) g.ghost(g.tr, cam, w, h); }); IDS.forEach(function (id) { FR[id].drift = lv.p ? { n: lv.p, c: [C.t[0] - d[0] * 2, 0, C.t[2] - d[2] * 2] } : 0; FR[id].build(P.t, cam); });
    gl.disable(gl.BLEND); var c = P.link ? [P.link.c[0], P.link.y + 0.6, P.link.c[1]] : [L.x - d[0] * 1.2, L.y + 0.6, L.z - d[2] * 1.2], F = V.map(function (g) { return g.f; }); K.shown = F; K.moonPass(0, SK.LR, c, 8, 40, W.shadow); K.moonPass(1, SK.LB, c, 8, 40, W.shadow);
    // 線とふちの光：近い人に合わせた太さ。遠い人（小さく写る人）は、線を弱く
    var ps = Math.max(1, h / 900), pm = h / (2 * Math.tan(fov / 2)) / ps, dn = 99, ln = { px: ps }; V.forEach(function (g) { var q = Math.max(0.6, Math.hypot(g.hip[0] - e[0], g.hip[1] - e[1], g.hip[2] - e[2])); dn = Math.min(dn, q); g.f.mid = g.hip; g.f.px = q * cam.px; g.f.far = q > 9; g.f.ink = cl(Math.pow(pm / q / 230, 0.8), 0.12, 1); g.f.rk = cl(Math.pow(pm / q / 200, 0.7), 0.2, 1); }); ln.lineR = cl(1.5 * Math.pow(pm / dn / 1400, 0.4), 0.95, 2.2); ln.rimW = cl(0.0031 * pm / dn, 2.1, 8); ln.hair = cl(pm / dn / 640, 0.26, 1);
    [SK.LR, SK.LB].forEach(function (m, j) { var x = m[0] * rt[0] + m[2] * rt[2], y = m[0] * up[0] + m[1] * up[1] + m[2] * up[2], l = Math.hypot(x, y) || 1; ln[j ? 'rimDir2' : 'rimDir'] = [x / l, y / l]; ln[j ? 'rim2' : 'rim'] = 0.80 * sm(-0.1, 0.7, l); });
    if (V.length) K.shadowPass(1.18);
    // ぬれた床の映りこみ
    if (lv.m) { var mc = K.mirror(cam); K.poolBegin(Math.max(2, Math.round(w / lv.m)), Math.max(2, Math.round(h / lv.m))); W.draw(mc, { mirror: 1 }); K.draw(mc, { mirror: true, lines: false, keepAlpha: 1, lod: 1 }); V.concat(X).forEach(function (g) { g.light(mc, { keep: 1 }); }); IDS.forEach(function (id) { FR[id].draw(mc, { keep: 1 }); }); K.poolEnd(); }
    // 置き物 → 床 → 空の順：空は、何もない所だけを塗ればすむ（全画面の空がいちばん重いので、あとにする）
    K.begin(w, h); gl.disable(gl.BLEND); gl.depthMask(true); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); S.t = W.t; S.pow = o.pow; S.rot = opt.calm ? 0.35 : W.t * 0.055; var see = fades(cam.eye); W.draw(cam, { see: see }); S.floor(cam, w, h, lv.m ? 1 : 0); S.sky(cam); FR.kurenai.dim(o.dim); V.forEach(function (g) { if (g.tr.length) g.over(); }); K.draw(cam, { at: L.hip, scene: function (d, s) { W.depth(cam, d, s); } }); V.concat(X).forEach(function (g) { g.light(cam); }); IDS.forEach(function (id) { FR[id].draw(cam); });
    if (o.lines > 0.01) { var v = cam.vp, p = o.by.hip, y = p[1] + 0.15, cw = v[3] * p[0] + v[7] * y + v[11] * p[2] + v[15]; if (cw > 0.1) FR[o.by.id].lines(o.lines, st.t, as, (v[0] * p[0] + v[4] * y + v[8] * p[2] + v[12]) / cw * 0.5 + 0.5, (v[1] * p[0] + v[5] * y + v[9] * p[2] + v[13]) / cw * 0.5 + 0.5); }
    ln.glow = 0.42; ln.th = 0.96; ln.vig = 0.12 + o.vig; ln.ca = o.ca; ln.add = o.add; ln.flash = [1, 0.97, 1, cl(P.flash, 0, 0.75)]; K.end(ln); SN.ear = e; SN.right = rt;
  }

  // ---- 絵のこまかさ：重いときは、自動で少しずつ下げる（d 画素・s ふちのなめらかさ・f 線画のなめらかさ・m 映りこみの小ささ・g 残像・p 花びら） ----
  var LV = [{ d: 2, s: 4, m: 2, g: 1, p: 30 }, { d: 1.5, s: 4, m: 2, g: 1, p: 30 }, { d: 1.25, s: 4, m: 2, g: 1, p: 26 }, { d: 1, s: 4, f: 1, m: 2, g: 1, p: 24 }, { d: 1, s: 2, m: 3, g: 1, p: 20 }, { d: 0.85, s: 2, m: 3, g: 1, p: 16 }, { d: 0.7, s: 2, m: 4, g: 0, p: 12 }, { d: 0.58, s: 2, m: 0, g: 0, p: 8 }];
  function level(fresh) {
    var dp = devicePixelRatio || 1, l; if (fresh === true) { q.step = 0; while (q.step < 3 && LV[q.step].d > Math.min(dp, 1.5) + 0.01) q.step++; if (opt.q === 'low') q.step = 6; } l = LV[q.step]; K.fx.samples = l.s; K.fx.fine = !!l.f; K.fx.w = 0; var w = Math.max(2, Math.round(innerWidth * Math.min(dp, l.d))), h = Math.max(2, Math.round(innerHeight * Math.min(dp, l.d))), m = Math.sqrt(Math.min(1, 3.7e6 / (w * h))); w = Math.round(w * m); h = Math.round(h * m); if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; } q.skip = 30; q.n = q.acc = 0;
  }
  function watch(ms) { if (q.skip > 0) { q.skip--; return; } if (ms > 250 || opt.q !== 'auto') return; q.acc += ms; if (++q.n < 50) return; q.av = q.acc / q.n; q.acc = q.n = 0; if (q.av > 20.5 && q.step < LV.length - 1) { q.step++; level(); } }
  var last = 0, fps = 0;
  function tick(t) { requestAnimationFrame(tick); if (api.manual || lost) { last = 0; return; } var ms = last ? t - last : 16.7; last = t; if (st.menu && !IN.pad) { var s = IN.poll(0); if (s.hit.menu) menu(false); if (s.hit.mute) { IN.tap('mute'); sim(0); } return; } sim(cl(ms / 1000, 0.001, 0.07)); if (st.menu) return; draw(); show(); watch(ms); fps += (ms - fps) * 0.05; if (api.fps) $('#fps').textContent = (1000 / fps).toFixed(0) + 'fps ' + LV[q.step].d + ' ' + cv.width + '×' + cv.height; }
  D.addEventListener('visibilitychange', function () { if (SN) SN.pause(D.hidden || st.scene !== 'play'); last = 0; });

  // ================= 表示 =================
  var said = 0, was = {};
  function say(t) { var b = $('#say'); b.textContent = t; b.classList.add('on'); D.body.classList.add('saying'); clearTimeout(said); said = setTimeout(function () { b.classList.remove('on'); D.body.classList.remove('saying'); }, 2600); }
  function put(k, v, f) { if (was[k] !== v) { was[k] = v; f(v); } }
  function show() {
    var L = P.lead; put('lead', L.id, function (v) { D.body.classList.toggle('la', v === 'aoi'); $('#nm').textContent = NAME[v]; $('#team').setAttribute('aria-label', 'いま動かしているのは' + NAME[v] + '。押すと入れかわる'); paint(); }); IDS.forEach(function (id) { put('aw' + id, Math.round(GS[id].awk / 24 * 60), function (v) { $('#c-' + id).style.setProperty('--g', (v * 6) + 'deg'); $('#c-' + id).classList.toggle('aw', v > 0); }); });
    put('gems', P.gems, function (v) { $('#gemn').textContent = v; if (v) { var g = $('#gems'); g.classList.remove('pop'); void g.offsetWidth; g.classList.add('pop'); } }); put('hits', P.hits, function (v) { if (v > 1) { var h = $('#hits'); $('#hitn').textContent = v; h.classList.add('on'); h.classList.remove('pop'); void h.offsetWidth; h.classList.add('pop'); } else $('#hits').classList.remove('on'); });
    if (st.scene === 'play') put('tip', st.t < 26 ? 1 : 0, function (v) { D.body.classList.toggle('tips', !!v); });
  }
  function kind(k) { D.body.setAttribute('data-kind', k); if (st.open && IN) { IN.kind = k; paint(); } tab(k); put('hint', k, hint); }
  var HINT = { key: [['W A S D', '走る'], ['マウス', '見まわす'], ['Space', 'とぶ'], ['J', '攻撃'], ['L', 'ダッシュ'], ['G', 'ガード'], ['K', '覚醒'], ['Q', '入れかわる'], ['F', '紅蒼交錯'], ['1〜8', 'しぐさ'], ['9・0', 'しぐさの種類'], ['Esc', 'メニュー']], pad: [['左スティック', '走る'], ['右スティック', '見まわす'], ['A', 'とぶ'], ['X', '攻撃'], ['B', 'ダッシュ'], ['LT', 'ガード'], ['Y', '覚醒'], ['LB', '入れかわる'], ['LB＋RB', '紅蒼交錯'], ['十字', 'しぐさ'], ['View＋LB・RB', 'しぐさの種類'], ['Start', 'メニュー']], touch: [['左がわをなぞる', '走る'], ['右がわをなぞる', '見まわす'], ['顔の絵', '入れかわる']] };
  function hint(k) { var b = $('#hint'); b.textContent = ''; (HINT[k] || HINT.key).forEach(function (r) { var s = el('span'); s.appendChild(el('kbd', {}, r[0])); s.appendChild(D.createTextNode(r[1])); b.appendChild(s); }); }
  var OPS = [['走る', 'W A S D ／ 矢印キー', '左スティック', '左がわをなぞる'], ['見まわす', 'マウスで引く', '右スティック', '右がわをなぞる'], ['近く・遠く', 'ホイール', '', '2 本の指でつまむ'], ['とぶ（空中でもう 1 回）', 'Space', 'A', '「とぶ」'], ['攻撃（続けて押すと 6 つの技）', 'J ／ Z ／ クリック', 'X', '「攻撃」'], ['飛び道具', 'はなれた まとへ 攻撃', 'はなれた まとへ X', 'はなれた まとへ「攻撃」'], ['空中の技', 'とんでいる時に攻撃', 'とんでいる時に X', 'とんでいる時に「攻撃」'], ['ダッシュ', 'L ／ C ／ Shift', 'B ／ RT', '「ダッシュ」'], ['ガード', 'G ／ U を押している間', 'LT を押している間', '「ガード」を押している間'], ['大技', 'ガードしながら攻撃', 'ガードしながら X', '「ガード」をおさえて「攻撃」'], ['よける（前転・飛びのく）', 'ガードしながらダッシュ', 'ガードしながら B', '「ガード」をおさえて「ダッシュ」'], ['すべりこみ', '走りながらガード', '走りながらガード', '走りながらガード'], ['かまえて歩く（横・うしろ）', 'ガードしながら動く', 'ガードしながら左スティック', '「ガード」をおさえてなぞる'], ['壁をよじのぼる', '高い壁へ とびつく（G ではなす）', '高い壁へ とびつく（LT ではなす）', '高い壁へ とびつく'], ['足場にぶらさがる', 'うかぶ足場のふちへ とびつく（Space で上がる）', 'うかぶ足場のふちへ とびつく（A で上がる）', 'うかぶ足場のふちへ とびつく（「とぶ」で上がる）'], ['覚醒（しばらく速く強く）', 'K ／ X', 'Y', '「覚醒」'], ['入れかわる', 'Q ／ E', 'LB か RB', '左上の顔の絵'], ['紅蒼交錯（ふたりの技）', 'F ／ V', 'LB と RB をいっしょに', '「紅蒼交錯」'], ['しぐさ（80 種類）', '1 〜 8（9・0 で種類をかえる）', '十字キー・View ＋ 十字キー（View ＋ LB・RB で種類）', '右上の「しぐさ」'], ['表情をえらぶ（47 種類）', 'B で開いて「表情」', '', '右上の「しぐさ」→「表情」'], ['カメラをうしろへ', 'R', '右スティックを押す', ''], ['歩き方をかえる', 'T（スキップ・しのび足 など）', 'スティックを浅くたおすと歩く', '右上の「しぐさ」→「歩き方」'], ['音を消す・出す', 'M', '', ''], ['メニュー（設定・もどる）', 'Esc ／ P', 'Start', '右上の「メニュー」']];
  function tab(k) { if (!$('#ops')) return; D.querySelectorAll('[data-tab]').forEach(function (b) { b.setAttribute('aria-selected', b.getAttribute('data-tab') === k ? 'true' : 'false'); }); var i = { key: 1, pad: 2, touch: 3 }[k], t = $('#ops'); t.textContent = ''; OPS.forEach(function (r) { if (!r[i]) return; var d = el('div'); d.appendChild(el('dt', {}, r[0])); d.appendChild(el('dd', {}, r[i])); t.appendChild(d); }); }
  function mark() { D.body.classList.toggle('mute', opt.mute); $('#o-mute').checked = !opt.mute; }
  function ui() {
    D.querySelectorAll('[data-book]').forEach(function (b) { b.addEventListener('click', function () { turnTo(b.getAttribute('data-book')); b.blur(); }); }); $('#ep-l').addEventListener('click', function () { flip(-1); this.blur(); }); $('#ep-r').addEventListener('click', function () { flip(1); this.blur(); }); $('#ep-a').addEventListener('click', function () { P.lead.face = 'auto'; SN.play('pop', 0.8); paint(); this.blur(); });
    $('#b-emo').addEventListener('click', function () { panel(!st.open); this.blur(); }); $('#b-menu').addEventListener('click', function () { menu(true); }); $('#mback').addEventListener('click', function () { menu(false); }); $('#menu').addEventListener('pointerdown', function (e) { if (e.target === this) menu(false); }); $('#go').addEventListener('click', begin); addEventListener('keydown', function (e) { if (st.scene === 'title' && D.body.classList.contains('ready') && (e.code === 'Enter' || e.code === 'Space') && !e.repeat && !(D.activeElement && D.activeElement.id === 's-map')) { e.preventDefault(); begin(); } });
    $('#m-map').addEventListener('click', toMap); $('#m-title').addEventListener('click', toTitle); ['pointerdown', 'keydown'].forEach(function (n) { addEventListener(n, function () { if (st.scene === 'play' && !lost) SN.start(); }, true); });      // パッドだけで始めたときは、音がまだ出せないことがある。はじめてさわった・押したときに、鳴らし直す
    D.querySelectorAll('[data-tab]').forEach(function (b) { b.addEventListener('click', function () { tab(b.getAttribute('data-tab')); }); });
    function rng(id, k, f) { var e = $(id); e.value = Math.round(opt[k] * 100); e.addEventListener('input', function () { opt[k] = e.value / 100; f(); keep(); }); } rng('#o-bgm', 'bgm', function () { SN.vol(opt.bgm, opt.sfx); }); rng('#o-sfx', 'sfx', function () { SN.vol(opt.bgm, opt.sfx); }); $('#o-sfx').addEventListener('change', function () { SN.play('gem', 1); }); rng('#o-cam', 'cam', function () { IN.speed = opt.cam; });
    function chk(id, k, f, inv) { var e = $(id); e.checked = inv ? !opt[k] : opt[k]; e.addEventListener('change', function () { opt[k] = inv ? !e.checked : e.checked; f && f(); keep(); mark(); }); } chk('#o-mute', 'mute', function () { SN.mute(opt.mute); post('mute', { muted: opt.mute }); }, true); chk('#o-flip', 'flip', function () { IN.flip = opt.flip; }); chk('#o-follow', 'follow'); chk('#o-calm', 'calm', function () { P.calm = opt.calm; }); var s = $('#o-q'); s.value = opt.q; s.addEventListener('change', function () { opt.q = s.value; level(true); keep(); draw(); });
    var fb = $('#b-full'); if (!D.documentElement.requestFullscreen) fb.hidden = true; else fb.addEventListener('click', function () { if (D.fullscreenElement) D.exitFullscreen(); else D.documentElement.requestFullscreen().catch(function () { say('全画面にできませんでした'); }); }); $('#b-home').addEventListener('click', function () { if (!P.link) { home(); C.gd = 3.9; } menu(false); }); mark(); var t = tag('touch') || (!EMB && matchMedia('(pointer: coarse)').matches) ? 'touch' : 'key'; IN.kind = t; kind(t); if (tag('fps')) { api.fps = 1; $('#fps').hidden = false; } show();
  }
  if (EMB) D.body.classList.add('emb'); $('#s-map').addEventListener('click', toMap); boot().catch(function (e) { window.ERR = String(e && e.stack || e); fail('読みこみに失敗しました。マップへもどって、もう一度入ってください。'); });
})();
