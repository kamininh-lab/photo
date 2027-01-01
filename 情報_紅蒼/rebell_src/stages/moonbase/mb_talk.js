// 第5章の外伝「月の裏側」: 会話の画面と、会話のあいだの所作。
//   画面: 遊びの絵を少し上へずらし（V.lift）、下の帯に、顔・名前・文を出す。上の帯には、所の名前（cap）
//   所作: 紅と蒼は、二人とも並んで立つ（後ろにいた子は、ふっと現れる）。言葉の表情（ACT）か、台本の k・a（POSE）で動く。四角は e.pose（mb_foeview.js の skFrame）
//   場面の中の会話（TALK.open・TALK.school）では、mb_scene.js が MB.stage を立てて、並びと背景を決める
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, U = R.UI, T = U.T, V = MB.view, D = MB.D, clamp = R.clamp, sin = Math.sin, PI = Math.PI, OL = '#0b0620', LIFT = 180;
  V.lift = 0; MB.stage = null; MB.cast = null;

  // ---- 顔の窓（ななめの枠）。air = 無線の声（走査線が入る）----
  MB.face = function (g, who, face, x, y, w, h, col, air) {
    var im = MB.IM['face_' + who + '_' + face], s = Math.round(h * 0.11), k, i;
    function path(d) { g.beginPath(); g.moveTo(x + s - d, y - d); g.lineTo(x + w + d, y - d); g.lineTo(x + w - s + d, y + h + d); g.lineTo(x - d, y + h + d); g.closePath(); }
    g.save(); path(0); g.clip(); g.fillStyle = '#140b34'; g.fillRect(x, y, w, h);
    if (im) { k = Math.max(w / im.width, h / im.height); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x + (w - im.width * k) / 2, y + (h - im.height * k) * 0.35, im.width * k, im.height * k); }
    if (air) { g.fillStyle = 'rgba(90,220,255,.10)'; g.fillRect(x, y, w, h); g.fillStyle = 'rgba(6,16,40,.26)'; for (i = 0; i < h; i += 6) g.fillRect(x, y + i, w, 2); g.fillStyle = 'rgba(190,250,255,.16)'; g.fillRect(x, y + (MB.t * 1.7) % (h + 40) - 20, w, 12); }
    g.restore(); g.save(); g.lineJoin = 'miter'; path(4); g.lineWidth = 3; g.strokeStyle = 'rgba(255,255,255,.9)'; g.stroke(); path(0); g.lineWidth = 5; g.strokeStyle = col; g.stroke(); g.restore();
  };

  // ---- 所作。[束の名前, コマの順, 1 コマの長さ, くり返しの始まり（無ければ、最後のコマで止まる）] ----
  var POSE = {
    land: ['land', [0, 0, 1, 1, 2], 9], gem: ['gem', [0, 1, 1, 2, 2, 3], 8], win: ['win', [0, 1, 1, 2, 3], 9], kneel: ['down', [0], 9], reach: ['gem', [0], 9], ready: ['summon', [0, 1, 2, 3], 9], run: ['run', [0, 1, 2, 3], 4, 0], getup: ['getup', [0, 0, 0, 1, 1, 2, 3], 11],
    joy: ['joy', [0, 1, 2, 3], 7], joy2: ['joy', [0, 1, 2], 8], nod: ['joy', [0, 1], 9], shock: ['surprise', [0, 1, 2, 3], 4], startle: ['surprise', [0, 1, 2], 5], puzzle: ['surprise', [0, 1], 8], shy: ['shy', [0, 1, 2, 3], 10], shy1: ['shy', [0, 1], 10],
    sad: ['sad', [0, 1, 2], 13], cry: ['sad', [0, 1, 2, 3], 13], fight: ['stance', [0, 1, 2, 1], 12, 0], awake: ['awake', [0, 1, 2, 3, 2, 3], 9, 2], point: ['event', [1], 9], lie: ['getup', [0], 9], walk: ['walk', [0, 1, 2, 3], 8, 0], jump: ['jump', [0, 1, 1, 2, 3, 4], 5]
  }, STICK = { ready: 1, run: 1, lie: 1 };
  var ACT = {      // 顔に合わせた所作（台本に k・a が無いとき）
    K: { wonder: 'puzzle', grin: 'joy2', cheer: 'joy', resolve: 'fight', surprise: 'shock', wry: 'shy1', silly: 'startle', warm: 'shy1', shy: 'shy', regret: 'sad', anger: 'fight', sad: 'cry' },
    A: { sad: 'sad', relief: 'nod', smile: 'nod', puzzled: 'puzzle', surprise: 'shock', awaken: 'fight', cool: 'joy2', tease: 'shy1', shy: 'shy' }
  };
  var PAIR = { lock: 1, gain_k: 1, gain_a: 1, gain_r: 1, mochi_end: 1, zero_end: 1, silent: 1, corridor: 1, desk: 1 };      // 二人が向き合う会話
  MB.setPose = function (c, n) { if (!c || c.pose === n) return; c.pose = n; c.pt = 0; };
  function body(c, g, cam) {      // 紅か蒼を 1 人描く
    var P = POSE[c.pose], f, br = null, i, dy = 0, S, b, n; g.globalAlpha = clamp(c.a, 0, 1);
    if (P) {
      n = Math.floor(c.pt / P[2]); if (n >= P[1].length) n = P[3] == null ? P[1].length - 1 : P[3] + (n - P[1].length) % (P[1].length - P[3]); f = R.frame(c.who, P[0], P[1][n]);
      if (c.pose === 'jump') { i = c.pt % 56; if (c.pt > 112) { f = R.frame(c.who, 'joy', 3); } else { dy = i < 44 ? -46 * sin(i / 44 * PI) : 0; f = R.frame(c.who, 'jump', i < 8 ? 0 : i < 18 ? 1 : i < 26 ? 2 : i < 40 ? 3 : 4); } }
    } else { S = R.STAND[c.who].idle; f = R.frame(c.who, 'idle', S.i); b = R.breath(S, MB.t + (c.who === 'aoi' ? 50 : 0)); br = { knee: S.knee, neck: S.neck, d: b[0], e: b[1] }; }
    R.charDraw(g, f, c.x - cam, c.y + dy, c.face, 0, 1, 1, c.tint || null, br); g.globalAlpha = 1;
  }
  MB.drawBody = body;
  MB.drawCast = function (g, cam, oy) { var C = MB.cast; if (!C) return; g.save(); g.setTransform(D, 0, 0, D, 0, oy * D); g.imageSmoothingEnabled = false; ['A', 'K'].forEach(function (k) { if (C[k]) body(C[k], g, cam); }); g.restore(); };

  // ---- 進み方（mb_flow.js から呼ばれる）----
  function beside(p, f) {      // もう一人が立つ所: うしろ 26 px。床が無いか、部屋のはしなら、反対がわ
    var L = [p.x - f * 26, p.x + f * 26, p.x - f * 18, p.x + f * 18], i; for (i = 0; i < L.length; i++) if (L[i] > 14 && L[i] < MB.room.W - 14 && R.GX.standAt(L[i], p.y)) return L[i]; return p.x - f * 14;
  }
  MB.talkOpen = function (q) {
    var p = G.pl, e = MB.sk, f, b, o; MB.tkT = 0; MB.cap = null; q.cam = null; if (MB.stage) return;
    f = e && !e.gone && /reunion|again|after/.test(q.key) ? (e.x > p.x ? 1 : -1) : p.face; b = beside(p, f); o = PAIR[q.key]; p.face = f; q.p0 = p.x;
    function one(who, x, a) { return { who: who, x: x, y: p.y, x0: x, a: a, pose: null, pt: 0, face: o ? (x === p.x ? (b > p.x ? 1 : -1) : (b > p.x ? -1 : 1)) : f }; }
    MB.cast = { K: one('kurenai', p.who === 'kurenai' ? p.x : b, p.who === 'kurenai' ? 1 : 0), A: one('aoi', p.who === 'aoi' ? p.x : b, p.who === 'aoi' ? 1 : 0) };
    if (e && /reunion|again|after/.test(q.key)) { q.cam = MB.camTo = { x: (p.x + e.x) / 2, y: p.y - 60, k: 0.06 }; }
  };
  MB.talkLine = function (l, q) {
    var C = MB.cast, o = l[3] || {}, e = MB.sk, k; if (o.cap) MB.cap = { s: o.cap, t: 0 };
    if (C) ['K', 'A'].forEach(function (w) { var c = C[w], n = w === 'K' ? o.k : o.a; if (!c) return; if (n) MB.setPose(c, n); else if (l[0] === w) { k = ACT[w][l[1]]; if (!STICK[c.pose]) MB.setPose(c, k || null); } else if (!STICK[c.pose]) MB.setPose(c, null); });
    if (e && !MB.stage) { if (o.y) { e.pose = o.y === 'stand' ? null : o.y === 'fade' ? 'side' : o.y; e.stT = 0; } else if (l[0] !== 'Y' && e.pose !== 'kneel' && e.pose !== 'helmet' && e.pose !== 'side') e.pose = null; }
    if (l[2]) MB.snd('talk');
  };
  MB.talkTick = function (q) {
    var C = MB.cast, e = MB.sk, k; MB.tkT++; if (MB.cap && ++MB.cap.t > 260) MB.cap = null;
    for (k in C) { C[k].pt++; C[k].a = Math.min(1, C[k].a + 0.09); if (MB.stage) continue; if (C[k].pose === 'run' && e) C[k].x += clamp((e.x - C[k].face * 34 - C[k].x) * 0.2, -2.6, 2.6); if (q.close && k !== (G.pl.who === 'kurenai' ? 'K' : 'A')) C[k].x += (q.p0 + (C[k].x0 > q.p0 ? 15 : -15) - C[k].x) * 0.06; }
    if (MB.stage) return; if (e) { e.stT++; e.animT++; if (q.fade) e.fade = Math.min(1, (e.fade || 0) + 0.011); } R.GX.updFx(); MB.camStep(G.pl);
    if (q.alarm) { q.alarm++; G.cam.shake = Math.max(G.cam.shake, q.crack ? 3.2 : 1.3); if (q.alarm % 46 === 1) MB.snd('alert'); if (q.crack && q.alarm % 22 === 0) MB.snd('crack'); }
    if (q.fade && MB.t % 2 === 0 && e) R.GX.part(e.x + MB.vr(-12, 12), e.y - MB.vr(0, 40), MB.vr(-0.3, 0.3), MB.vr(-1.6, -0.5), 44, MB.t % 4 ? '#8fd8ff' : '#ffffff', MB.t % 6 ? 1 : 2, -0.01, true);
  };
  MB.talkEv = function (ev, q, skip) {
    var p = G.pl, e = MB.sk; if (MB.stage) { if (MB.stage.ev) MB.stage.ev(ev, skip); return; }
    if (ev === 'crack') { MB.skyOff = true; } if (skip) return;
    if (ev === 'relay') { MB.snd('radio'); R.GX.fx({ type: 'ring', x: p.x + 60, y: p.y - 54, life: 40, r: 60, col: '#7af3ff' }); }
    else if (ev === 'flick') { MB.snd('rewind'); MB.flick = 96; MB.things.forEach(function (o) { if (o.k === 'rew' && o.kind === 'bridge') q.cam = MB.camTo = { x: (o.x + o.w / 2 + p.x) / 2, y: p.y - 60, k: 0.09 }; }); }      // 橋を画面に入れてから（42 コマ後）、橋が一瞬もどる
    else if (ev === 'mochi' || ev === 'zero') { if (G.boss) { q.cam = MB.camTo = { x: G.boss.x, y: G.boss.y - 60, k: 0.07 }; MB.snd('pound'); G.cam.shake = 5; } }
    else if (ev === 'cut') { MB.snd('cut'); G.cam.shake = 1.5; MB.noRadio = true; if (MB.duckSong) MB.duckSong(true); }
    else if (ev === 'hands') { q.close = true; if (MB.duckSong) MB.duckSong(false); }
    else if (ev === 'helmet') { MB.snd('mech'); }
    else if (ev === 'alarm') { q.alarm = 1; MB.music(null); }
    else if (ev === 'crack') { q.crack = true; MB.snd('gbreak'); G.flash = 0.9; if (MB.ringCrack) MB.ringCrack(); }
    else if (ev === 'reach') { MB.snd('dash'); }
    else if (ev === 'gone') { q.fade = true; MB.snd('glitch'); }
    else if (ev === 'fall') { MB.snd('drop'); q.white = 1; }
  };
  MB.talkClose = function (q) {
    var C = MB.cast, p = G.pl, e = MB.sk, c, o; MB.cap = null; MB.closeT = 14; if (q.cam && MB.camTo === q.cam) MB.camTo = null; if (MB.stage || !C) return;
    c = C[p.who === 'kurenai' ? 'K' : 'A']; o = C[p.who === 'kurenai' ? 'A' : 'K']; if (/after/.test(q.key)) { MB.cast = null; return; }
    R.GX.ghost(p, 22, { leave: true, vx: 0, vy: -0.5, f: R.frame(o.who, 'idle', 0) }); c = G.ghosts[G.ghosts.length - 1]; if (c) { c.x = o.x; c.y = o.y; c.face = o.face; } MB.cast = null; if (e) e.pose = null; if (MB.duckSong) MB.duckSong(false);
  };

  // ---- 画面 ----
  //   帯は 772 から下。右下の 130 x 110 は、本体の「×」のためにあけておく
  MB.drawTalk = function (F) {
    var q = MB.tk, l = q.L[q.i], who = l[0], W = MB.WHO[who], s = l[2], a = R.ease(Math.min(1, MB.tkT / 14)), rt = who === 'Y', face = l[1], lone = !face, y = 772 + (1 - a) * 60, x, L, n = Math.floor(q.n), g = F, i, w, c = W[2], air, yy;
    if (q.alarm) { g.fillStyle = 'rgba(255,40,60,' + (0.10 + 0.10 * sin(q.alarm * 0.14)) + ')'; g.fillRect(0, 0, 1920, 1080); } if (q.white) { q.white++; }
    bars(g, a); if (MB.cap) caption(g);
    if (s) {
      i = g.createLinearGradient(0, y - 60, 0, y + 40); i.addColorStop(0, 'rgba(7,4,24,0)'); i.addColorStop(1, 'rgba(7,4,24,.93)'); g.fillStyle = i; g.fillRect(0, y - 60, 1920, 1140 - y);
      i = g.createLinearGradient(0, 0, 1920, 0); i.addColorStop(rt ? 1 : 0, c); i.addColorStop(rt ? 0.2 : 0.8, 'rgba(255,255,255,0)'); g.fillStyle = i; g.globalAlpha = a; g.fillRect(0, y + 6, 1920, 3); g.globalAlpha = 1;
      air = !MB.stage && /[SBTH]/.test(who); w = Math.min(1, q.t / 8);
      if (!lone) { MB.face(g, who, face, (rt ? 1464 : 96) + (1 - w) * (rt ? 26 : -26), y + 22, 322, 262, c, air); }
      L = s.split('\n'); x = lone ? 960 : rt ? 128 : 470; yy = y + 142; if (W[1]) { T(g, W[1], x, y + 68, 36, c, lone ? 'center' : 'left', U.MIN, OL, 7); if (air) radioMark(g, x + U.tw(g, W[1], 36, U.MIN) + 22, y + 66, c); } if (lone && L.length < 2) yy += 26;
      for (i = 0; i < L.length; i++) { w = L[i].slice(0, Math.max(0, n)); n -= L[i].length + 1; if (w) { if (lone) T(g, w, 960 - U.tw(g, L[i], 46, W[1] ? U.font : U.MIN) / 2, yy + i * 70, 46, W[1] ? '#ffffff' : c, 'left', W[1] ? U.font : U.MIN, OL, 7); else T(g, w, x, yy + i * 70, 46, '#ffffff', 'left', U.font, OL, 7); } }
      if (q.n >= s.length) { x = lone ? 1500 : rt ? 1420 : 1800; yy = y + 236 + sin(MB.t * 0.14) * 5; g.fillStyle = c; g.beginPath(); g.moveTo(x - 13, yy - 9); g.lineTo(x + 13, yy - 9); g.lineTo(x, yy + 9); g.fill(); }
      T(g, I.touchOn ? '画面をさわる： つぎへ　　Ⅱ： とばす' : I.usePad ? 'A： つぎへ　　START： とばす' : 'Enter： つぎへ　　Esc： とばす', 960, 1062, 21, '#9a92c4', 'center', U.font, OL, 4);
    }
    if (q.white) { g.fillStyle = 'rgba(255,255,255,' + Math.min(1, q.white / 40) + ')'; g.fillRect(0, 0, 1920, 1080); }
  };
  function bars(g, a) { var h = Math.round(64 * a); g.fillStyle = '#05030f'; g.fillRect(0, 0, 1920, h); if (V.lift > 0) g.fillRect(0, 1080 - V.lift, 1920, V.lift); }
  MB.bars = bars;
  function caption(g) { var t = MB.cap.t, a = Math.min(1, t / 16) * Math.min(1, (260 - t) / 30), s = MB.cap.s, w = U.tw(g, s, 30, U.MIN) + 80; g.save(); g.globalAlpha = a; MB.plate(g, 60 - (1 - Math.min(1, t / 16)) * 40, 92, w + 60, 58, '#e8dcff', 0.8); T(g, s, 92 - (1 - Math.min(1, t / 16)) * 40, 132, 30, '#ffffff', 'left', U.MIN, OL, 5); g.restore(); }
  MB.caption = function (g) { if (MB.cap) caption(g); };
  function radioMark(g, x, y, c) { var i, h; T(g, '無線', x + 34, y, 20, '#b8b0dc', 'left', U.font, OL, 4); g.fillStyle = c; for (i = 0; i < 4; i++) { h = 5 + 13 * Math.abs(sin(MB.t * 0.26 + i * 1.5)); g.fillRect(x + i * 7, y - h, 4, h); } }

  // 遊びの絵を持ちあげる高さ（画面の px）。場面の会話では、場面の絵が はじめから それ用なので 0
  MB.liftStep = function () { var to = MB.mode === 'talk' && !MB.stage ? LIFT : 0, d = to - V.lift; V.lift = Math.abs(d) < 2 ? to : V.lift + Math.round(d * 0.17 / 2 + (d > 0 ? 0.5 : -0.5)) * 2; if (MB.flick > 0) MB.flick--; if (MB.closeT > 0) MB.closeT--; };
})();
