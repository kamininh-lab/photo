// 第5章の外伝「月の裏側」: 物語の場面。
//   open    志布志、先生の作業場（会話 open）→ 星砂号で飛び立つ → 紅い月のふちに、地球が沈む（題字）→ 月のふちの部屋へ
//   reunion 再会の動画（moon_base_reunion.mp4。「とばす」のボタンつき）。読めないときは、絵と文字で同じ場面
//   fall    時の道（これまでの写真が、新しいものから逆もどり）→ 昼の玉龍学園（会話 school）→ つづく → だれもいない広間に、帝王の声
//   どの場面も、MB.sc の 1 コマずつで進む（動画だけは実時間）。Esc（Ⅱ・START）= 場面を飛ばす、Enter など = その区切りを飛ばす
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, U = R.UI, T = U.T, V = MB.view, D = MB.D, g = MB.g, clamp = R.clamp, sin = Math.sin, cos = Math.cos, PI = Math.PI, OL = '#0b0620', GW = 960, GH = 540, FEET = 144, S = null, doc = document;
  function sm(a, b, t) { t = clamp((t - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function dots() { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; }
  function px() { g.setTransform(D, 0, 0, D, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; }
  function pic(n, x, y) { var im = MB.IM[n]; if (im) g.drawImage(im, Math.round(x), Math.round(y)); }
  function fill(c, a) { g.globalAlpha = a == null ? 1 : a; g.fillStyle = c; g.fillRect(0, 0, GW, GH); g.globalAlpha = 1; }
  function man(who, x, face, pose) { return { who: who, x: x, y: FEET, x0: x, a: 1, pose: pose || null, pt: 0, face: face }; }
  function shade(x, w, a) { g.fillStyle = 'rgba(8,4,20,' + (a || 0.38) + ')'; g.beginPath(); g.ellipse(x, FEET, w, 2.4, 0, 0, 7); g.fill(); }
  function tap() { return I.hit.ok || I.hit.attack || I.hit.jump; }

  // ---- 画面の幕（場面と遊びのつなぎ目）----
  MB.veil = null;
  function veil(from, to, T0, col) { MB.veil = { t: 0, T: T0, a: from, b: to, col: col || '#04030c' }; }
  var step0 = MB.viewStep, over0 = MB.drawOver;
  MB.viewStep = function () { step0(); if (MB.veil && ++MB.veil.t > MB.veil.T && MB.veil.b <= 0) MB.veil = null; };
  MB.drawOver = function (F) { var q = MB.veil, a; over0(F); if (!q) return; a = q.a + (q.b - q.a) * clamp(q.t / q.T, 0, 1); if (a > 0.004) { F.globalAlpha = a; F.fillStyle = q.col; F.fillRect(0, 0, 1920, 1080); F.globalAlpha = 1; } };

  // ---- 時の輪（時環炉の輪）。1 枚だけ描いておき、回して使う ----
  var RP = {};
  function ringPic(col) {
    if (RP[col]) return RP[col]; var c = R.mk(560, 560), k = c.getContext('2d'), i, a, NUM = ['XII', 'I', 'II', 'III', 'IV', 'V', 'VI', 'VII', 'VIII', 'IX', 'X', 'XI']; k.translate(280, 280); k.strokeStyle = k.fillStyle = col;
    function arc(r, w) { k.lineWidth = w; k.beginPath(); k.arc(0, 0, r, 0, 7); k.stroke(); } arc(270, 4); arc(254, 1.5); arc(208, 2.5); arc(198, 1.2); arc(112, 1.6);
    for (i = 0; i < 60; i++) { a = i / 60 * PI * 2; k.lineWidth = i % 5 ? 1.5 : 5; k.beginPath(); k.moveTo(cos(a) * (i % 5 ? 260 : 210), sin(a) * (i % 5 ? 260 : 210)); k.lineTo(cos(a) * 268, sin(a) * 268); k.stroke(); }
    for (i = 0; i < 24; i++) { k.save(); k.rotate(i / 24 * PI * 2); k.fillRect(270, -7, 9, 14); k.restore(); }
    k.textAlign = 'center'; k.textBaseline = 'middle'; k.font = '700 28px ' + U.SERIF; for (i = 0; i < 12; i++) { k.save(); k.rotate((i + 0.5) / 12 * PI * 2); k.fillText(NUM[i], 0, -231); k.restore(); }
    k.lineWidth = 2; for (i = 0; i < 12; i++) { a = i / 12 * PI * 2; k.beginPath(); k.moveTo(cos(a) * 112, sin(a) * 112); k.lineTo(cos(a + PI / 6) * 198, sin(a + PI / 6) * 198); k.lineTo(cos(a + PI / 3) * 112, sin(a + PI / 3) * 112); k.stroke(); }
    return RP[col] = c;
  }
  function ring(x, y, r, rot, a, col) { if (a <= 0.01) return; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.min(1, a); g.imageSmoothingEnabled = true; g.translate(x, y); g.rotate(rot); g.drawImage(ringPic(col), -r, -r, r * 2, r * 2); g.restore(); }
  var CRACK = [[0.3, 0.2, 0.75, -0.1], [1.7, 0.1, 0.9, 0.2], [2.9, 0.25, 0.85, -0.15], [4.1, 0.05, 1, 0.12], [5.2, 0.3, 0.8, -0.2], [0.9, 0.4, 1, 0.1]];
  function cracks(x, y, r, u, a) {      // 輪のひび
    var i, j, q, p; g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = a; g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.translate(x, y);
    CRACK.forEach(function (c, i) { g.beginPath(); for (j = 0; j <= 7; j++) { q = c[1] + (c[2] - c[1]) * j / 7 * u; p = c[0] + c[3] * j / 7 + sin(j * 5.1 + i * 3) * 0.10; g[j ? 'lineTo' : 'moveTo'](cos(p) * r * q, sin(p) * r * q); } g.stroke(); }); g.restore();
  }
  // 戦いのあとの広間: 奥に、輪が浮かび上がる（会話 after の合図から）
  MB.backFx = function (cam, oy) {
    var q = MB.tk, t, x, y; if (!q || !q.alarm || MB.stage) return; t = q.alarm; x = (264 - cam) * D; y = (72 + oy) * D; if (q.crack) q.crk = (q.crk || 0) + 1;
    MB.glow2(g, x, y, 330, '#7a5cff', 0.5 * sm(0, 50, t)); ring(x, y, 170 + 10 * sin(t * 0.05), t * t * 0.00004 + t * 0.008, 0.85 * sm(0, 60, t), q.crack ? '#ff9ab8' : '#a8e8ff'); ring(x, y, 96, -t * 0.02, 0.6 * sm(20, 80, t), '#ffd98a');
    if (q.crack) { cracks(x, y, 172, sm(0, 70, q.crk), 0.9); MB.glow2(g, x, y, 200 + 90 * sm(0, 200, q.crk), '#ffffff', 0.18 + 0.25 * sm(0, 240, q.crk)); }
    MB.glow2(g, x, (180 + oy) * D, 420, q.crack ? '#ff7ac8' : '#8f6cff', 0.35 * sm(0, 60, t) + 0.10 * sin(t * 0.2));      // 床が光る
  };

  // ---- はじまり・終わり ----
  MB.sceneStart = function (name) { S = { name: name, t: 0, part: '', at: {} }; if (name === 'open') openStart(); else if (name === 'reunion') filmStart(); else if (name === 'fall') fallStart(); else over(); };
  function over() { MB.stage = null; MB.cast = null; MB.cap = null; S = null; MB.sceneEnd(); }
  function part(n) { S.part = n; S.t = 0; }
  function cast() { var C = MB.cast, k; for (k in C) { C[k].pt++; } }
  MB.sceneStep = function () {
    if (!S) return; S.t++; if (MB.cap && ++MB.cap.t > 260) MB.cap = null;
    if (S.name === 'open') { cast(); openStep(); } else if (S.name === 'reunion') filmStep(); else { cast(); fallStep(); }
  };
  MB.sceneDraw = function (F) {
    if (!S) { dots(); fill('#04030c'); MB.flush(F); return; }
    if (S.name === 'reunion') { dots(); fill('#000'); } else if (S.name === 'open') { if (S.part === 'space') space(); else lab(); } else if (S.part === 'tunnel') tunnel(); else if (S.part === 'tbc') { dots(); fill('#04030c'); } else if (S.part === 'hall') { hall(); } else school();
    MB.flush(F);
  };
  MB.sceneOver = function (F) {
    if (!S) return; var t = S.t;
    if (S.name === 'reunion') { if (S.part === 'still') stills(F); return; }
    if (S.part === 'space') { MB.logo(F, 960, 322, sm(80, 130, t) * (1 - sm(318, 352, t)), 0.94 + 0.06 * sm(80, 352, t)); }
    if (S.part === 'tbc') { T(F, 'つづく', 960, 580, 92, 'rgba(255,255,255,' + sm(16, 60, t) * (1 - sm(150, 190, t)) + ')', 'center', U.MIN); }
    if (S.part === 'hall') { var a = sm(150, 190, t) * (1 - sm(330, 366, t)); if (a > 0) { F.globalAlpha = a; var q = F.createLinearGradient(0, 700, 0, 1080); q.addColorStop(0, 'rgba(6,0,10,0)'); q.addColorStop(0.45, 'rgba(6,0,10,.88)'); q.addColorStop(1, 'rgba(6,0,10,.96)'); F.fillStyle = q; F.fillRect(0, 700, 1920, 380); T(F, MB.WHO.E[1], 960, 880, 28, '#ffb0b8', 'center', U.MIN, OL, 5); F.save(); F.shadowColor = '#ff2040'; F.shadowBlur = 34; T(F, MB.LAST, 960, 962, 66, '#ff8290', 'center', U.MIN, '#2a0010', 6); F.restore(); F.globalAlpha = 1; } }
    if (MB.cap) MB.caption(F);
    if (t > 24 && t < 150 && /go|space|tunnel/.test(S.part)) { F.globalAlpha = sm(24, 44, t) * (1 - sm(130, 150, t)) * 0.8; T(F, I.touchOn ? '画面をさわる： とばす' : I.usePad ? 'START： とばす' : 'Esc： とばす', 960, 1046, 22, '#cfc8ee', 'center', U.font, OL, 5); F.globalAlpha = 1; }
  };

  // ==== はじまり: 先生の作業場 ====
  var SHIP = { x: 242, y: 133 };
  function openStart() {
    MB.music('moon'); MB.stage = { ev: function () { } }; MB.cast = { K: man('kurenai', 126, 1), A: man('aoi', 98, 1) }; S.part = 'lab'; veil(1, 0, 40);
    MB.talk('open', function () { MB.mode = 'scene'; part('go'); MB.setPose(MB.cast.K, 'run'); MB.setPose(MB.cast.A, 'run'); });
  }
  function openStep() {
    var C = MB.cast, t = S.t; if (I.hit.pause && t > 6) { veil(1, 0, 26); over(); return; }
    if (S.part === 'go') {
      ['K', 'A'].forEach(function (k, i) { var c = C[k], to = SHIP.x - 4 + i * 8; if (c.x < to) { c.x = Math.min(to, c.x + 2.7); if (c.x >= to) { c.pose = 'jump'; c.pt = 4; c.out = 1; } } else if (c.out && ++c.out > 14) c.a = Math.max(0, c.a - 0.14); });
      if (t === 62) MB.snd('mech'); if (t === 78) MB.snd('charge'); if (t === 128) { MB.snd('dash'); MB.snd('lift'); } if (t === 176) veil(0, 1, 18);
      if (t > 196 || (t > 30 && tap())) { part('space'); veil(1, 0, 30); }
    } else if (S.part === 'space') { if (t === 6) MB.snd('dash'); if (t === 400) veil(0, 1, 28); if (t > 430 || (t > 40 && tap())) { veil(1, 0, 30); over(); } }
  }
  function flap(L, t, n) { return L[Math.floor(t / n) % L.length]; }
  function idle(p, t, off) { var u = (t + off) % 230; return MB.fr('cast.' + p + '_i', MB.frN('cast.' + p + '_i') > 2 ? (u < 9 ? 2 : Math.floor(u / 34) % 2 ? 1 : 0) : Math.floor(u / 40) % 2); }
  function friend(p, t, off, say, face, bye) {      // 咲 s・ひなた h・たまりん b・先生 t。話しているあいだは、顔に合わせた所作
    var n = null, q = MB.tk, go = q && q.n < q.L[q.i][2].length;
    if (bye) n = p === 's' ? ['wave', flap([0, 1], t, 13)] : p === 'h' ? ['cheer', flap([0, 1], t, 15)] : p === 'b' ? ['wave', flap([0, 1], t, 12)] : null;
    else if (say) n = p === 's' ? [{ resolve: 'res', think: 'think', worry: 'hand' }[face] || (go && t % 24 < 14 ? 'talk' : 'i'), 0] : p === 'h' ? [{ pout: 'pout', grin: 'wave', panic: 'arms' }[face] || 'cheer', 0] : p === 'b' ? (face === 'think' ? ['think', 0] : [go ? 'talk' : 'joy', flap([0, 1], t, 10)]) : null;
    return n ? MB.fr('cast.' + p + '_' + n[0], n[1]) : idle(p, t, off);
  }
  function lab() {
    var C = MB.cast, t = MB.t, q = MB.tk, l = q && S.part === 'lab' ? q.L[q.i] : null, who = l && l[0], fc = l && l[1], go = S.part === 'go' ? S.t : 0, u = sm(128, 190, go), up = 9 * sm(82, 126, go), k = 1 - 0.94 * u * u, x = SHIP.x + (107 - SHIP.x) * u, y = (SHIP.y - up) + (62 - SHIP.y + up) * Math.pow(u, 0.8), hot = sm(76, 118, go), i, w;
    dots(); pic('sc_lab', 0, 0); MB.glow2(g, 267, 176, 150 + 5 * sin(t * 0.02), '#ff4a4a', 0.16); MB.glow2(g, 499, 134, 92, '#ffb866', 0.20 + 0.03 * sin(t * 0.07) + (t % 340 < 5 ? -0.14 : 0)); MB.glow2(g, 838, 134, 86, '#ffb866', 0.17); MB.glow2(g, 826, 216, 70, '#6ae8ff', 0.13 + 0.03 * sin(t * 0.11));
    for (i = 0; i < 9; i++) { w = 0.5 + 0.5 * sin(t * 0.05 + i * 2.1); g.fillStyle = 'rgba(255,96,96,' + 0.34 * w + ')'; g.fillRect(236 + ((i * 29) % 62), 290 + i * 2.7, 8 + 12 * w, 1); }      // 海の照り返し
    px(); shade(SHIP.x, 56 * (1 - u), 0.42 * (1 - u)); if (hot > 0) { MB.glow(g, x + 60 * k, y - 15 * k, 34 * k * hot + 8 * hot, '#6cc6ff', 0.9 * hot); MB.glow(g, x + 60 * k, y - 15 * k, 15 * k * hot + 3, '#ffffff', 0.9 * hot); }
    if (k > 0.02) MB.put(g, MB.fr('props.ship'), x, y + (hot > 0 && u < 0.05 ? sin(t * 0.5) * 0.4 : 0), -1, { k: k, rot: 0.10 * u }); if (u > 0) for (i = 0; i < 16; i++) { w = u - i * 0.02; if (w > 0) { w = Math.max(0, w); MB.glow(g, SHIP.x + (107 - SHIP.x) * w + 40 * (1 - w), SHIP.y - up + (62 - SHIP.y + up) * Math.pow(w, 0.8) - 14 * (1 - w), 7 * (1 - w) + 1.5, '#8fd8ff', 0.30 * (1 - i / 16)); } }
    if (go > 80 && go < 150 && go % 2) for (i = 0; i < 2; i++) { g.fillStyle = 'rgba(190,180,200,' + 0.22 * (1 - u) + ')'; w = SHIP.x + MB.vr(-50, 58); g.beginPath(); g.arc(w, FEET - MB.vr(0, 5), MB.vr(1.5, 4), 0, 7); g.fill(); }
    shade(188, 9); shade(306, 8); shade(330, 9); shade(356, 9);
    MB.put(g, idle('t', t, 0), 188, FEET, C.K.x > 150 ? 1 : -1, { dy: who === 'T' && q.n < l[2].length && t % 22 < 11 ? -1 : 0 }); MB.put(g, friend('b', t, 60, who === 'B', fc, go > 40), 306, FEET, -1, { dy: Math.round(-1.2 + 1.2 * sin(t * 0.06)) }); MB.put(g, friend('s', t, 20, who === 'S', fc, go > 40), 330, FEET, -1); MB.put(g, friend('h', t, 110, who === 'H', fc, go > 40), 357, FEET, -1);
    if (C.A.a > 0) { shade(C.A.x, 9); MB.drawBody(C.A, g, 0); } if (C.K.a > 0) { shade(C.K.x, 9); MB.drawBody(C.K, g, 0); } dots(); MB.bloom(g, MB.world, 0.8); MB.vignette(g);
  }
  // 紅い月のふちをこえる
  function space() {
    var t = S.t, im = MB.IM.sky_moon, x, i, a, sx, sy, k; dots(); fill('#05030f'); if (im) for (x = -Math.round(t * 0.12) % 960; x < GW; x += 960) g.drawImage(im, x, -60);
    for (i = 0; i < 26; i++) { a = (i * 137.5 + 960 - t * (2.2 + i % 5)) % 1000; if (a < 0) a += 1000; g.fillStyle = 'rgba(200,215,255,' + (0.10 + 0.05 * (i % 4)) + ')'; g.fillRect(Math.round(a) - 20, 20 + (i * 71) % 300, 10 + (i % 5) * 7, 1); }
    pic('sc_earth', 612 - t * 0.10, 62 + 262 * Math.pow(sm(0, 400, t), 0.9)); pic('sc_limb', 0, 286 - 20 * sm(0, 430, t));
    sx = -90 + 330 * (1 - Math.pow(1 - clamp(t / 170, 0, 1), 2.4)) + Math.pow(Math.max(0, t - 330) / 100, 2) * 330; sy = 152 - 24 * sm(0, 170, t) + 2 * sin(t * 0.035); k = 0.92; px();
    MB.glow(g, sx - 60 * k, sy - 15 * k, 26 + 3 * sin(t * 0.7), '#6cc6ff', 0.85); MB.glow(g, sx - 60 * k, sy - 15 * k, 11, '#ffffff', 0.9); for (i = 1; i < 14; i++) MB.glow(g, sx - 60 * k - i * 9, sy - 15 * k, 9 - i * 0.55, '#7ab8ff', 0.34 * (1 - i / 14)); MB.put(g, MB.fr('props.ship'), sx, sy, 1, { k: k, rot: -0.05 + 0.02 * sin(t * 0.03) });
    dots(); MB.bloom(g, MB.world, 0.9); MB.vignette(g);
  }

  // ==== 再会: 動画 ====
  var FILM = 'moon_base_reunion.mp4', SUBS = [[0.43, 1.85, 'なんで……？', '#ff8fb4'], [2.14, 3.22, '嘘だよね？', '#ff8fb4'], [3.73, 8.33, 'どうして……あなたが、その鎧を着てるの？', '#8fd2ff'], [11.40, 14.20, '久しぶりだね、二人とも。', '#cdb0ff']], el = {}, asked = false;
  function els() { if (!el.v) { el.v = doc.getElementById('reunion'); el.box = doc.getElementById('film'); el.b = doc.getElementById('skip'); el.s = doc.getElementById('sub'); el.v.addEventListener('error', function () { el.bad = true; }); el.b.addEventListener('click', function (e) { e.stopPropagation(); if (S && S.name === 'reunion') S.skip = true; }); doc.addEventListener('visibilitychange', function () { if (S && S.part === 'film') { if (doc.hidden) el.v.pause(); else play(); } }); } return el; }
  MB.filmLoad = function () { if (asked || MB.noFilm) return; asked = true; var e = els(); e.v.preload = 'auto'; e.v.src = FILM; try { e.v.load(); } catch (er) { e.bad = true; } };
  MB.roomEvent = function (id) { if (/^e/.test(id)) MB.filmLoad(); };      // 第五層に来たら、動画を先に読んでおく
  function play() { var v = el.v, p; try { v.muted = MB.muted(); v.volume = 0.92; p = v.play(); if (p && p.catch) p.catch(function (er) { if (!S || S.part !== 'film' || (er && er.name === 'AbortError')) return; if (!v.muted) { v.muted = true; S.hush = true; p = v.play(); if (p && p.catch) p.catch(function () { el.bad = true; }); } else el.bad = true; }); } catch (e) { el.bad = true; } }
  function filmStart() { MB.music(null); MB.sayNow = null; MB.says = []; if (MB.noFilm) { still(); return; } MB.filmLoad(); els(); S.part = 'film'; S.wait = 0; el.s.textContent = ''; el.box.classList.add('on'); el.b.classList.add('on'); I.releaseTouch(); if (el.v.error) el.bad = true; try { el.v.currentTime = 0; } catch (e) { } play(); }
  function filmStep() {
    if (S.part === 'still') { stillStep(); return; }
    var v = el.v, t = v.currentTime, s = ''; if (el.bad) { filmShut(); still(); return; } if (!S.hush) v.muted = MB.muted(); if (t > 0.02) { v.classList.add('ok'); S.wait = 0; } else if (++S.wait > 540) { filmShut(); still(); return; }      // 9 秒待っても始まらない
    if (v.paused && !v.ended && !doc.hidden && t > 0.02 && S.t % 20 === 0) play();      // メディアキーなどで止められたとき
    if (S.seen === t && t > 0.02 && !v.paused) { if (++S.stop > 600) { filmShut(); over(); return; } } else S.stop = 0; S.seen = t;      // 途中で止まったまま
    SUBS.forEach(function (q) { if (t >= q[0] && t < q[1]) s = q; }); if (S.sub !== (s && s[2])) { S.sub = s && s[2]; el.s.textContent = s ? s[2] : ''; if (s) el.s.style.color = s[3]; }
    if (v.ended || S.skip || (S.t > 40 && (I.hit.pause || I.hit.ok))) { filmShut(); veil(1, 0, 30); over(); }
  }
  function filmShut() { var v = el.v; try { v.pause(); } catch (e) { } v.classList.remove('ok'); el.box.classList.remove('on'); el.b.classList.remove('on'); el.s.textContent = ''; }
  // 動画が読めないとき: 絵 4 枚と文字
  var STILL = [['re0', [['なんで……？', '#ff8fb4'], ['嘘だよね？', '#ff8fb4']], 190], ['re1', [['どうして……あなたが、その鎧を着てるの？', '#8fd2ff']], 220], ['re2', [['久しぶりだね、二人とも。', '#cdb0ff']], 210], ['re3', [], 150]];
  function still() { S.part = 'still'; S.n = 0; S.t = 0; }
  function stillStep() { if (I.hit.pause && S.t > 10) { veil(1, 0, 30); over(); return; } if (S.t > STILL[S.n][2] || (tap() && S.t > 24)) { S.t = 0; if (++S.n >= STILL.length) { veil(1, 0, 30); over(); } } }
  function stills(F) {
    var q = STILL[S.n], im = MB.IM[q[0]], t = S.t, k, L = q[1], h = 804; F.fillStyle = '#000'; F.fillRect(0, 0, 1920, 1080); if (im) { F.save(); F.beginPath(); F.rect(0, 138, 1920, h); F.clip(); F.globalAlpha = sm(0, 22, t) * (1 - sm(q[2] - 18, q[2], t)); k = 1920 / im.width * (1.02 + t * 0.0003); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; F.drawImage(im, 960 - im.width * k / 2, 540 - im.height * k / 2, im.width * k, im.height * k); F.restore(); }
    L.forEach(function (s, i) { F.globalAlpha = sm(20 + i * 64, 38 + i * 64, t); T(F, s[0], 960 + (L.length > 1 ? (i ? 230 : -230) : 0), 1022, 44, s[1], 'center', U.MIN, '#000', 8); }); F.globalAlpha = 1; T(F, I.touchOn ? '画面をさわる： つぎへ' : 'Enter： つぎへ　　Esc： とばす', 1880, 60, 22, '#8a84a8', 'right', U.font);
  }

  // ==== 時の道 ====
  var PH = ['鹿屋', '垂水', '雄川の滝', '茶花', '与論港', '大浜海岸', '平川', '谷山', '空中回廊', '玉龍学園'];
  function fallStart() { MB.music(null); MB.sk && (MB.sk.fade = 1); MB.cast = { K: man('kurenai', 178, 1), A: man('aoi', 206, -1) }; MB.stage = { ev: schoolEv }; part('tunnel'); veil(1, 0, 26, '#ffffff'); MB.snd('tunnel'); }
  function fallStep() {
    var t = S.t, n = S.part;
    if (n === 'tunnel') { if (t === 500) veil(0, 1, 34, '#ffffff'); if (t > 536 || (t > 40 && (tap() || I.hit.pause))) { part('arrive'); MB.cast = { K: man('kurenai', 224, -1, 'lie'), A: man('aoi', 258, -1, 'lie') }; veil(1, 0, 70, '#ffffff'); MB.snd('hush'); } }
    else if (n === 'arrive') { if (t > 84) { S.part = 'school'; MB.talk('school', function () { MB.mode = 'scene'; part('stop'); ['K', 'A'].forEach(function (k) { MB.cast[k].face = 1; MB.setPose(MB.cast[k], 'shock'); }); }); } }
    else if (n === 'stop') { if (t === 30) MB.snd('gem'); if (t === 96) veil(0, 1, 30); if (t > 128) { part('tbc'); veil(1, 0, 1); if (!S.song) MB.music(null); } }
    else if (n === 'tbc') { if (t === 1) MB.snd('chime2'); if (t > 206 || (t > 40 && (tap() || I.hit.pause))) { MB.music(null); part('hall'); veil(1, 0, 50); MB.skyOff = true; } }
    else if (n === 'hall') { if (t < 150 && (t === 6 || t === 26 || t === 52 || t === 86 || t === 130)) MB.snd('tick'); if (t === 150) MB.snd('emperor'); if (t === 356) veil(0, 1, 30); if (t > 390 || (t > 60 && (tap() || I.hit.pause))) { veil(1, 0, 30); over(); } }
  }
  function photo(i, x, y, k, rot, a) {      // 白いふちの写真。ふちに、場所の名
    var im = MB.IM['ph' + i]; if (!im) return; g.save(); g.globalAlpha = a; g.translate(x, y); g.rotate(rot); g.scale(k, k); g.imageSmoothingEnabled = true; g.fillStyle = 'rgba(0,0,20,.35)'; g.fillRect(-168, -114, 348, 258); g.fillStyle = '#f6f2ea'; g.fillRect(-174, -120, 348, 258); g.drawImage(im, -160, -106, 320, 200);
    g.fillStyle = 'rgba(255,214,150,.10)'; g.fillRect(-160, -106, 320, 200); g.fillStyle = '#5a5068'; g.font = '700 26px ' + U.MIN; g.textAlign = 'center'; g.textBaseline = 'alphabetic'; g.fillText(PH[i], 0, 126); g.restore();
  }
  function tunnel() {
    var t = S.t, i, z, r, a, b, x, y, C = MB.cast, o; dots(); fill('#04061c'); MB.glow2(g, 480, 262, 470, '#2c4cff', 0.40); MB.glow2(g, 480, 262, 210, '#9fd8ff', 0.36 + 0.05 * sin(t * 0.09)); for (i = 0; i < 5; i++) { a = i * 1.257 + t * 0.006; MB.glow2(g, 480 + cos(a) * 400, 262 + sin(a) * 250, 300, ['#5a2cff', '#ff4ab8', '#2c8cff', '#a03cff', '#2cc8e8'][i], 0.20); }
    for (i = 0; i < 70; i++) { a = i * 2.39996; z = ((i * 0.37 + t * 0.012 * (1 + (i % 3) * 0.4)) % 1); r = 30 + Math.pow(z, 2.2) * 640; b = Math.min(0.95, 1.1 * z); g.strokeStyle = i % 4 ? 'rgba(150,205,255,' + b + ')' : 'rgba(255,220,150,' + b + ')'; g.lineWidth = 1 + 1.6 * z; g.beginPath(); g.moveTo(480 + cos(a) * r, 262 + sin(a) * r * 0.8); g.lineTo(480 + cos(a) * r * (1.08 + z * 0.22), 262 + sin(a) * r * 0.8 * (1.08 + z * 0.22)); g.stroke(); }
    for (i = 7; i >= 0; i--) { z = (i - (t * 0.021) % 1) + 0.55; a = Math.floor(t * 0.021) + i; ring(480, 262, 250 / z, (a % 2 ? 1 : -1) * t * 0.012 + a * 1.1, 0.62 * clamp(z * 2.2 - 0.9, 0, 1) * clamp(1.4 - z * 0.17, 0, 1), a % 3 ? '#8fe0ff' : '#ffd98a'); }
    for (i = 9; i >= 0; i--) { z = (t - 16 - i * 45) / 92; if (z <= 0 || z >= 1) continue; a = i * 2.2 + 0.5; r = 60 + 330 * Math.pow(z, 1.7); photo(i, 480 + cos(a) * r, 262 + sin(a) * r * 0.62, 0.10 + 0.78 * Math.pow(z, 1.8), (i % 2 ? 1 : -1) * (0.10 + 0.10 * z) + 0.05 * sin(t * 0.04 + i), sm(0, 0.18, z) * (1 - sm(0.86, 1, z))); }
    px(); x = 192 + 6 * sin(t * 0.021); y = 122 + 5 * sin(t * 0.033); MB.glow(g, x, y - 18, 58, '#ffffff', 0.32); b = 0.16 * sin(t * 0.028);      // 手をつないで落ちる二人
    o = [[C.A, 13, -1, 0.10], [C.K, -13, 1, -0.10]]; o.forEach(function (q) { g.globalAlpha = 1; R.charDraw(g, R.frame(q[0].who, 'jump', 3), x + q[1] * cos(b), y + q[1] * sin(b), q[2], b + q[3] + 0.05 * sin(t * 0.05 + q[1]), 1, 1, null, null); }); MB.glow(g, x, y - 17, 9 + 2 * sin(t * 0.2), '#fff2c0', 0.8);
    dots(); MB.bloom(g, MB.world, 0.9); MB.vignette(g);
  }

  // ==== 昼の玉龍学園 ====
  var FL = null;
  function flagPic() {      // 学園の旗: 紺地に金で、六角の中に六枚の花びら（本編の学園の校舎にある校章と同じ形）。白地に青い線では、よその国の旗に見えてしまう
    if (FL) return FL; var c = R.mk(104, 66), k = c.getContext('2d'), i, a, cx = 50, cy = 33, Y = '#ffd36a', q = []; k.fillStyle = '#c8902e'; k.fillRect(0, 0, 104, 66); k.fillStyle = '#232c6e'; k.fillRect(0, 3, 101, 60); k.lineJoin = 'round';
    function pg(L, w, e, f) { k.beginPath(); L.forEach(function (p, i) { k[i ? 'lineTo' : 'moveTo'](cx + p[0], cy + p[1]); }); k.closePath(); if (f) { k.fillStyle = f; k.fill(); } k.strokeStyle = e; k.lineWidth = w; k.stroke(); }
    pg([[0, -26], [23, -13], [23, 13], [0, 26], [-23, 13], [-23, -13]], 3, Y, '#141a4a'); for (i = 0; i < 12; i++) { a = -PI / 2 + i * PI / 6; q.push([cos(a) * (i % 2 ? 11 : 21), sin(a) * (i % 2 ? 11 : 21)]); } pg(q, 1, '#8a7434');
    for (i = 0; i < 6; i++) { a = -PI / 2 + i * PI / 3; pg([[cos(a) * 18, sin(a) * 18], [cos(a + 0.52) * 10, sin(a + 0.52) * 10], [cos(a) * 3.4, sin(a) * 3.4], [cos(a - 0.52) * 10, sin(a - 0.52) * 10]], 1.2, '#c8902e', '#ffeeb8'); } k.fillStyle = '#ff7ad1'; k.beginPath(); k.arc(cx, cy, 3.6, 0, 7); k.fill(); return FL = c;
  }
  function flag(x, y, t) { var im = flagPic(), i, w = im.width, u, d, s; for (i = 0; i < w; i += 2) { u = i / w; d = sin(i * 0.075 - t * 0.10) * 6.5 * u + u * 6; s = cos(i * 0.075 - t * 0.10); g.drawImage(im, i, 0, 2, 66, x + i * 0.96, Math.round(y + d), 2, 66); if (s) { g.fillStyle = s > 0 ? 'rgba(20,30,90,' + 0.16 * s * u + ')' : 'rgba(255,255,255,' + -0.20 * s * u + ')'; g.fillRect(x + i * 0.96, Math.round(y + d), 2, 66); } } }
  function schoolEv(ev, skip) {
    var C = MB.cast; if (!S) return; if (ev === 'chime') { S.at.chime = MB.t; if (!skip) MB.snd('chime'); MB.music('school'); } if (ev === 'sky') S.at.sky = MB.t; if (ev === 'boy') S.at.boy = MB.t;
    if (ev === 'turn' || skip) { C.K.face = C.A.face = 1; if (S.at.boy == null) S.at.boy = MB.t; }
  }
  function school() {
    var t = MB.t, C = MB.cast, i, u, x, y, k, z; ['chime', 'sky', 'boy'].forEach(function (n) { S[n] = S.at[n] == null ? 0 : t - S.at[n] + 1; }); dots(); z = S.part === 'stop' ? 1 + 0.30 * sm(0, 110, S.t) : 1; if (z > 1) { g.setTransform(z, 0, 0, z, -(z - 1) * 740, -(z - 1) * 290); g.imageSmoothingEnabled = true; }
    pic('sc_school', 0, 0); flag(520, 62, t); if (S.sky) { u = sm(0, 80, S.sky); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.30 * u; g.imageSmoothingEnabled = true; g.drawImage(MB.dotOf('#bfe4ff'), 260, -330, 760, 620); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; for (i = 0; i < 6; i++) { x = -30 + (S.sky * 1.5 + i * 23 + (i % 2) * 14); y = 96 - S.sky * 0.10 + i * 9 * (i % 2 ? 1 : -0.6); k = sin(t * 0.28 + i); if (x < 990) { g.strokeStyle = 'rgba(255,255,255,.95)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(x - 7, y - 4 * k); g.quadraticCurveTo(x - 3, y - 2 - k, x, y); g.quadraticCurveTo(x + 3, y - 2 - k, x + 7, y - 4 * k); g.stroke(); } } }
    if (S.chime && S.chime < 420) for (i = 0; i < 4; i++) { u = ((S.chime + i * 45) % 180) / 180; if (S.chime + i * 45 < 180 && i) continue; g.globalAlpha = 0.55 * (1 - u) * (1 - sm(340, 420, S.chime)); g.strokeStyle = '#fff6c8'; g.lineWidth = 2; g.beginPath(); g.arc(441, 166, 18 + u * 120, 0, 7); g.stroke(); g.globalAlpha = 1; }      // 時計から、鐘の音の輪
    if (S.boy) { u = sm(0, 70, S.boy); g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.globalAlpha = 0.72 * u; g.drawImage(MB.dotOf('#fff0c4'), 812 - 190, 292 - 250, 380, 470); g.globalAlpha = 0.5 * u; g.drawImage(MB.dotOf('#ffffff'), 812 - 90, 276 - 120, 180, 230); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false; }
    g.save(); g.scale(D, D); g.fillStyle = 'rgba(70,48,30,.30)'; [C.K.x, C.A.x].forEach(function (x) { g.beginPath(); g.ellipse(x - 3, FEET, 12, 2.2, 0, 0, 7); g.fill(); }); if (S.boy) { u = sm(6, 60, S.boy); g.fillStyle = 'rgba(30,20,40,' + 0.45 * u + ')'; g.beginPath(); g.ellipse(319, FEET, 14, 2.4, 0, 0, 7); g.fill(); }
    MB.drawBody(C.A, g, 0); MB.drawBody(C.K, g, 0); g.restore(); if (S.boy) { u = sm(6, 60, S.boy); x = 812 + 14 * (1 - u); g.globalAlpha = u; img('cast.boy', x, 360, -1); g.globalAlpha = 1; if (S.part === 'stop') { k = sm(24, 36, S.t) * (1 - sm(52, 84, S.t)); if (k > 0) glint(x - 8, 266, k); } }
    dots(); MB.bloom(g, MB.world, 0.30);
  }
  function img(n, x, y, f) { var q = MB.fr(n), im = q && MB.IM[q.set]; if (!im) return; g.save(); g.translate(Math.round(x), y); g.scale(f, 1); g.drawImage(im, q.x, q.y, q.w, q.h, -q.ox, -q.oy, q.w, q.h); g.restore(); }
  function glint(x, y, k) { var i; g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.fillStyle = '#ffffff'; for (i = 0; i < 2; i++) { g.rotate(i * PI / 2); g.beginPath(); g.moveTo(-26 * k, 0); g.lineTo(0, -2.2); g.lineTo(26 * k, 0); g.lineTo(0, 2.2); g.fill(); } g.globalAlpha = 0.9 * k; g.imageSmoothingEnabled = true; g.drawImage(MB.dotOf('#cfe8ff'), -20, -20, 40, 40); g.restore(); }

  // ==== だれもいない広間 ====
  function hall() {
    var t = S.t, u = sm(0, 150, t), rot = 2.6 * u * (2 - u) * 0.5 + u * 0.4, x = 480, y = 200, a = 0.8 - 0.55 * sm(60, 300, t); if (MB.room && MB.room.id === 'e4') MB.drawRoom(true); else { dots(); fill('#06030f'); }
    dots(); MB.glow2(g, x, y, 300, '#5a4cff', 0.30 * a); ring(x, y, 172, rot, a, '#a8c8ff'); ring(x, y, 96, -rot * 1.6, a * 0.7, '#ffd98a'); cracks(x, y, 172, 1, 0.55 * a); if (t > 150) MB.glow2(g, 480, 300, 520, '#ff2a4a', 0.20 * sm(150, 200, t) * (1 - sm(330, 370, t))); MB.vignette(g);
  }
})();
