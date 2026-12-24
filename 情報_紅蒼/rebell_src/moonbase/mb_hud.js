// 第5章の外伝「月の裏側」: 計器・地図・ポーズ・題・たずねる札・読み物・結果。座標は 1920 x 1080
//   左上 = 前にいる子が大きく、もう一人がその下（入れかわると、上下も入れかわる）。右上 = 層と部屋の名前・小さい地図。コンボ・スタイル・知らせは本編のまま（60_hud.js）
//   字は R.UI.T が、指・パッドの言い方に直す（61_kit.js）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, U = R.UI, T = U.T, V = MB.view, clamp = R.clamp, sin = Math.sin, PI = Math.PI, OL = '#0b0620', K5 = 5;
  var NAME = { kurenai: ['紅', '#ff6a8c', '#ff9ab0', '#ff3a5e'], aoi: ['蒼', '#6ab8ff', '#9ad0ff', '#3a7aff'] }, LC = [null, ['#7a3a34', '#ff9a8a'], ['#1f6a48', '#7dffb8'], ['#8a4a1c', '#ffb46a'], ['#2a4596', '#8fb4ff'], ['#553a9a', '#c8a8ff']];

  // ---- 部品 ----
  function slant(g, x, y, w, h, v, c1, c2, o) {      // ななめの帯（了承をもらった下絵の形）
    o = o || {}; var k = Math.round(h * 0.55), u = clamp(v, 0, 1), l = clamp(o.lost || 0, 0, 1 - u), q;
    function path(a, b, t, e) { t = t || 0; e = e || 1; g.beginPath(); g.moveTo(x + k * (1 - t) + w * a, y + h * t); g.lineTo(x + k * (1 - t) + w * b, y + h * t); g.lineTo(x + k * (1 - e) + w * b, y + h * e); g.lineTo(x + k * (1 - e) + w * a, y + h * e); g.closePath(); }
    path(0, 1); g.fillStyle = 'rgba(8,4,26,.76)'; g.fill(); if (l > 0.002) { path(u, u + l); g.fillStyle = 'rgba(255,226,140,.86)'; g.fill(); }
    if (u > 0) { path(0, u); q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, c1); if (o.mid) q.addColorStop(0.5, o.mid); q.addColorStop(1, c2); g.fillStyle = q; g.fill(); if (h > 10) { path(0, u, 0.12, 0.4); g.fillStyle = 'rgba(255,255,255,.34)'; g.fill(); } }
    path(0, 1); g.lineWidth = o.lw || 2.2; g.lineJoin = 'miter'; g.strokeStyle = o.line || 'rgba(255,255,255,.88)'; g.stroke();
  }
  MB.slant = slant;
  var TR = {};
  function trail(key, k) { var q = TR[key], t = MB.t; if (!q || t - q.t > 30) q = TR[key] = { k: k, s: k, t: t, d: -99 }; if (k < q.k - 0.0005) q.d = t; q.k = k; if (q.s < k) q.s = k; else if (t - q.d > 20) q.s = Math.max(k, q.s - 0.014 * (t - q.t)); q.t = t; return q.s - k; }
  function icon(g, f, x, y, k) { var im = f && MB.IM[f.set]; if (!im) return; g.imageSmoothingEnabled = false; g.drawImage(im, f.x, f.y, f.w, f.h, Math.round(x - f.w * k / 2), Math.round(y - f.h * k / 2), f.w * k, f.h * k); g.imageSmoothingEnabled = true; }
  function cap(g, s, x, y, h, on) { var w = Math.max(h, U.tw(g, s, h * 0.62) + h * 0.5); U.panel(g, x, y, w, h, 7, on ? '#fff6d0' : 'rgba(34,24,84,.95)', '#ffffff', 2.5); T(g, s, x + w / 2, y + h * 0.74, h * 0.62, on ? '#2a1450' : '#ffffff', 'center', U.font); return w; }
  function plate(g, x, y, w, h, c, a) {      // 字の下じき: 左はしが光る、うすい板
    var q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(10,5,32,' + (a || 0.86) + ')'); q.addColorStop(0.75, 'rgba(10,5,32,' + (a || 0.86) * 0.86 + ')'); q.addColorStop(1, 'rgba(10,5,32,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); g.fillStyle = c; g.fillRect(x, y, 5, h);
    q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, c); q.addColorStop(1, 'rgba(255,255,255,0)'); g.globalAlpha *= 0.7; g.fillStyle = q; g.fillRect(x, y, w, 2); g.fillRect(x, y + h - 2, w, 2); g.globalAlpha /= 0.7;
  }
  MB.plate = plate;
  function dim(g, a) { g.fillStyle = 'rgba(5,3,20,' + a + ')'; g.fillRect(0, 0, 1920, 1080); }
  function yes() { return I.touchOn ? '画面をさわる' : I.usePad ? 'A' : 'Enter'; }

  // ---- 左上: 二人 ----
  var swWho = null, swT = 0;
  function duo(g) {
    var p = G.pl, a = p.who, b = a === 'kurenai' ? 'aoi' : 'kurenai', ca = p.chars[a], cb = p.chars[b], A = NAME[a], B = NAME[b], on = (G.t >> 3) % 2, k = ca.hp / ca.max, s, full = p.cross >= 100 && !ca.down && !cb.down;
    if (swWho !== a) { swT = swWho ? 12 : 0; swWho = a; } else if (swT > 0) swT--; s = swT / 12; R.Feel.hp(a, k, true);
    g.save(); g.translate(-46 * s, 26 * s); g.globalAlpha = 1 - 0.7 * s; T(g, A[0], 84, 86, 58, A[1], 'center', U.MIN, OL, 9); slant(g, 128, 40, 400, 26, k, A[2], A[3], { lost: trail(a, k), line: k < 0.3 && on ? '#ffe04a' : '' }); T(g, Math.ceil(ca.hp), 524, 61, 22, '#ffffff', 'right', U.font, OL, 5); slant(g, 128, 74, 256, 10, ca.sp / ca.maxsp, '#fff0b0', '#ffb83a', { lw: 1.8 }); g.restore();
    g.save(); g.translate(30 * s, -20 * s); g.globalAlpha = 1 - 0.7 * s; T(g, B[0], 92, 124, 34, cb.down ? '#8a84a8' : B[1], 'center', U.MIN, OL, 7);
    if (cb.down) { slant(g, 128, 103, 264, 15, (cb.downT || 0) / MB.REVIVE, '#9dffb0', '#4ad88a', { line: 'rgba(200,255,214,.7)' }); T(g, '起きるまで ' + Math.ceil((MB.REVIVE - (cb.downT || 0)) / 60), 416, 119, 22, '#c8ffd4', 'left', U.font, OL, 5); }
    else { k = cb.hp / cb.max; slant(g, 128, 103, 264, 15, k, B[2], B[3], { lost: trail(b, k), line: k < 0.3 && on ? '#ffe04a' : '' }); } g.restore();
    T(g, '交錯', 84, 157, 22, full && on ? '#ffffff' : '#e8c8ff', 'center', U.font, OL, 5); slant(g, 128, 142, 264, 11, p.cross / 100, '#ff4fb0', '#37e6ff', { mid: '#ffffff', lw: 1.8, line: full && on ? '#ffe04a' : '' });
    if (full && !MB.finisher) T(g, '[F] 紅蒼交錯！', 410, 156, 24, on ? '#ffffff' : '#ffe04a', 'left', U.font, OL, 6);
    items(g, 580, 36, 'props.p_potion', 0, p.potions, '1'); items(g, 580, 82, 'props.p_cry', (G.t >> 3) % 6, p.crystals, '2'); T(g, 'Lv.' + p.lv, I.usePad && !I.touchOn ? 664 : 610, 157, 26, '#ffffff', 'left', U.SERIF, OL, 6);
  }
  function items(g, x, y, n, i, v, key) {
    var f = MB.fr(n === 'props.p_cry' ? n + i : n); g.globalAlpha = v ? 1 : 0.5; icon(g, f, x + 18, y + 18, 1.24); T(g, '×' + v, x + 42, y + 29, 28, '#ffffff', 'left', U.font, OL, 6); g.globalAlpha = 1; if (!I.touchOn && !I.usePad) cap(g, key, x + 100, y + 4, 26);
  }

  // ---- 地図 ----
  function here() { var m = MB.room.d.map, p = G.pl; return [m[0] + clamp(p.x / MB.room.W * m[2], 0, m[2] - 0.001), m[1] + clamp((p.y - 4) / MB.room.H * m[3], 0, m[3] - 0.001)]; }
  function map(g, x0, y0, cw, ch, mini) {
    var P = MB.P, L = MB.ROOMS, id, d, m, x, y, w, h, k, q, c, o, near = {}, cur = MB.room && MB.room.id, lw = mini ? 1.5 : 2.5, on = (MB.t >> 4) % 2;
    for (id in L) if (P.seen[id]) for (k in L[id].doors) if (!P.seen[L[id].doors[k].to]) near[L[id].doors[k].to] = 1;
    for (id in L) {
      d = L[id]; m = d.map; x = x0 + m[0] * cw; y = y0 + m[1] * ch; w = m[2] * cw; h = m[3] * ch; c = d.annex?['#493050','#e598bc']:LC[d.layer]; if (!P.seen[id] && (!near[id] || d.hidden)) continue;
      if (P.seen[id]) { g.fillStyle = c[0]; g.fillRect(x + 1, y + 1, w - 2, h - 2); if (id === cur) { g.globalAlpha = 0.34 + 0.12 * sin(MB.t * 0.1); g.fillStyle = c[1]; g.fillRect(x + 1, y + 1, w - 2, h - 2); g.globalAlpha = 1; } g.lineWidth = lw; g.strokeStyle = c[1]; g.strokeRect(x + 1, y + 1, w - 2, h - 2); }
      else { g.lineWidth = lw; g.setLineDash(mini ? [3, 3] : [7, 6]); g.strokeStyle = 'rgba(210,205,240,.55)'; g.strokeRect(x + 2, y + 2, w - 4, h - 4); g.setLineDash([]); if (!mini) T(g, '？', x + w / 2, y + h / 2 + 10, 28, 'rgba(230,226,255,.7)', 'center', U.font); }
    }
    for (id in L) if (P.seen[id]) {      // 出入り口と灯
      d = L[id]; m = d.map; for (k in d.doors) { q = d.doors[k]; if (L[q.to].hidden && !P.seen[q.to]) continue; o = q.lock && !P.sw[q.lock]; g.fillStyle = o ? '#ffb84a' : '#ffffff'; c = k[0]; w = mini ? 3 : 6; h = ch * 0.42;
        if (c === 'L' || c === 'R') { y = y0 + (m[1] + Math.min(m[3]-1,Math.floor((q.y - 1) / 18)) + 0.5) * ch - h / 2; x = x0 + (m[0] + (c === 'R' ? m[2] : 0)) * cw; g.fillRect(x - w / 2, y, w, h); }
        else if (c === 'E') { x = x0 + (m[0] + (q.x || 0) / 32) * cw; y = y0 + (m[1] + (m[1]<L[q.to].map[1]?m[3]:0)) * ch; g.fillRect(x - h / 2, y - w / 2, h, w); } else { x = x0 + (m[0] + ((q.x0 || 0) + (q.x1 || 0)) / 64) * cw; y = y0 + (m[1] + (c === 'D' ? m[3] : 0)) * ch; g.fillRect(x - h / 2, y - w / 2, h, w); } }
      if(d.annex&&!mini)d.things.forEach(function(a){if(a[0]==='seal'&&!P.got[a[1]])T(g,'◆',x0+(m[0]+a[2]/32)*cw,y0+(m[1]+.65)*ch,20,'#ffe09a','center',U.font,OL,3);});
      if (MB.LAMPS.indexOf(id) >= 0) { q = MB.lampOf(id); x = x0 + (m[0] + q[1] / 32) * cw; y = y0 + (m[1] + Math.min(m[3]-1,Math.floor((q[2] - 1) / 18)) + 0.62) * ch; g.fillStyle = '#ffcf6a'; g.beginPath(); g.arc(x, y, mini ? 2 : 5, 0, 7); g.fill(); if (!mini) { g.globalAlpha = 0.35; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); g.globalAlpha = 1; } }
    }
    if (cur) { q = here(); x = x0 + q[0] * cw; y = y0 + (Math.floor(q[1]) + 0.5) * ch; if (on || mini) { g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, mini ? 3.4 : 8, 0, 7); g.fill(); g.fillStyle = '#ff4fb0'; g.beginPath(); g.arc(x, y, mini ? 2 : 5, 0, 7); g.fill(); } }
  }
  function area(d) { var L = MB.LAYERS[d.layer]; return d.annex ? '旧聖堂区' : L.sub.split('　')[0] + '　' + L.name; }      // いまいる層の名。旧聖堂区は、どの層にも入らない
  function tint(d) { return d.annex ? '#e598bc' : LC[d.layer][1]; }
  function place(g) {      // 右上
    var d = MB.room.d, q = here(), cw = 24, ch = 16, W = cw * 9, H = ch * 5, x = 1876 - W, y = 112; T(g, area(d), 1876, 60, 34, '#ffffff', 'right', U.MIN, OL, 8); T(g, d.name, 1876, 97, 25, '#dcd4f6', 'right', U.MIN, OL, 6); if (MB.fight) return;
    g.save(); g.globalAlpha = 0.9; g.fillStyle = 'rgba(8,4,28,.62)'; g.fillRect(x, y, W, H); g.beginPath(); g.rect(x, y, W, H); g.clip(); map(g, x + W / 2 - q[0] * cw, y + H / 2 - (Math.floor(q[1]) + 0.5) * ch, cw, ch, true); g.restore(); g.strokeStyle = 'rgba(255,255,255,.4)'; g.lineWidth = 2; g.strokeRect(x, y, W, H);
  }

  // ---- 部屋の名前・使う札・無線・手に入れた力 ----
  function roomCard(g) {
    var c = G.card, t, a, x, w; if (!c || !c.big || G.cross) return; t = c.t; a = Math.min(1, t / 18) * Math.min(1, (168 - t) / 30); if (a <= 0) return; x = (1 - Math.min(1, t / 22)) * 60; g.save(); g.globalAlpha = a; w = 520 * R.ease(Math.min(1, t / 34));
    var q = g.createLinearGradient(960 - 640, 0, 960 + 640, 0); q.addColorStop(0, 'rgba(6,3,22,0)'); q.addColorStop(0.3, 'rgba(6,3,22,.62)'); q.addColorStop(0.7, 'rgba(6,3,22,.62)'); q.addColorStop(1, 'rgba(6,3,22,0)'); g.fillStyle = q; g.fillRect(320, 236, 1280, 172); g.fillStyle = 'rgba(255,255,255,.85)'; g.fillRect(960 - w, 244, w * 2, 2); g.fillRect(960 - w, 398, w * 2, 2);
    T(g, c.sub, 960 - x, 290, 30, tint(MB.room.d), 'center', U.MIN, OL, 6); T(g, c.title, 960 + x, 372, 76, '#ffffff', 'center', U.MIN, OL, 11); g.restore();
  }
  function useTag(g) {
    var o = MB.near, x, y, s, w, k, b = sin(MB.t * 0.12) * 4; MB.useBox = null; if (!o || MB.trans || G.cross) return; s = o.label || 'つかう'; x = clamp((o.x - V.cam) * K5, 160, 1760); y = Math.max(214, (o.y - 47 + V.oy) * K5) + b; if (I.touchOn && y > 440 && (x > 1130 || x < 430)) y = 418 + b;      // 指のボタンの下に かくれないように
    w = U.tw(g, s, 32) + 40 + 26; k = 40;
    U.panel(g, x - w / 2 - 16, y - 28, w + 32, 56, 12, 'rgba(12,7,40,.9)', '#ffe9a8', 3); cap(g, I.touchOn ? '▲' : '↑', x - w / 2 - 4, y - 19, 38, (MB.t >> 4) % 2); T(g, s, x - w / 2 + 48, y + 12, 32, '#ffffff', 'left', U.font, OL, 5); MB.useBox = [x - w / 2 - 16, y - 28, w + 32, 56];
  }
  function radio(g) {      // ふだんは下。ボスとの戦いでは、体力の帯をよけて上のはしへ（せまく）。指の画面では、一時停止のボタンの下
    var q = MB.sayNow, W, a, b = !I.touchOn && G.boss, x, y, w = b ? 786 : 1120, h = 128; if (!q || G.cross) return; W = MB.WHO[q.who]; a = Math.min(1, q.t / 10) * Math.min(1, (q.T - q.t) / 14); x = (b ? 726 : 400) - (1 - Math.min(1, q.t / 10)) * 40; y = I.touchOn ? MB.radY : b ? 10 : 930; g.save(); g.globalAlpha = a;
    plate(g, x, y, w, h, W[2], 0.9); MB.face(g, q.who, q.face, x + 16, y + 10, 130, 108, W[2], 0); T(g, W[1], x + 166, y + 44, 26, W[2], 'left', U.font, OL, 5); if (q.who !== 'Y') T(g, '無線', x + 176 + U.tw(g, W[1], 26), y + 43, 20, '#a8a0d0', 'left', U.font, OL, 4); T(g, q.text, x + 166, y + 94, U.fit(g, q.text, w - 200, 33, 24), '#ffffff', 'left', U.font, OL, 6);
    for (var i = 0; i < 4; i++) { g.fillStyle = W[2]; a = q.t < q.T - 30 ? 6 + 12 * Math.abs(sin(MB.t * 0.3 + i * 1.7)) : 4; g.fillRect(x + w - 80 + i * 9, y + 42 - a, 5, a); } g.restore();
  }
  function power(g) {
    var q = MB.powerCard, P, a, c, y; if (!q || G.cross || MB.mode !== 'play' || (G.card && G.card.big && G.card.t < 170)) return; y = MB.powY - 196; P = MB.POWER[q.k]; a = Math.min(1, q.t / 14) * Math.min(1, (300 - q.t) / 24); c = { k: '#ff7ab0', a: '#6cc6ff', r: '#c8a8ff' }[q.k]; g.save(); g.globalAlpha = a; g.translate(0, y); U.panel(g, 390, 196, 1140, 128, 16, 'rgba(12,7,40,.92)', c, 4); T(g, '手に入れた力', 430, 240, 24, '#d8d0f0', 'left', U.font, OL, 4); T(g, P[0], 430, 300, 54, c, 'left', U.MIN, OL, 8); T(g, P[1], 640, 282, U.fit(g, P[1], 860, 32, 22), '#ffffff', 'left', U.font, OL, 5); g.restore();
  }
  function rewind(g) {      // 四角の「刻戻し」のあいだ: 時が逆に流れる
    var k = MB.rewT, i, y; if (!(k > 0)) return; g.save(); g.globalAlpha = 0.34 * k; g.fillStyle = '#2a1a8a'; g.fillRect(0, 0, 1920, 1080); g.globalCompositeOperation = 'lighter'; for (i = 0; i < 9; i++) { y = 1080 - (MB.t * (14 + i * 3) + i * 137) % 1200; g.globalAlpha = 0.16 * k; g.fillStyle = i % 2 ? '#b89cff' : '#7af3ff'; g.fillRect(0, y, 1920, 6 + i % 3 * 8); } g.globalCompositeOperation = 'source-over'; g.globalAlpha = k; T(g, '◀◀', 960, 330, 90, '#dcd0ff', 'center', U.font, OL, 10); g.restore();
  }

  // ---- ボスの体力 ----
  R.mbBoss = function (g, b) {
    if (!b || b.gone || b.dead || MB.mode === 'talk') return; var i = G.bossIntro, ba = i > 0 ? clamp(1 - i / 110, 0, 1) : 1, x = 560, w = 800, y = 986, k = b.hp / b.max, C = b.type === 'mb' || !b.elite ? 0 : { shikaku: ['#b04aff', '#5fc8ff'], mochi: ['#ffe0b0', '#ff7a6a'], zerotype: ['#ffe08a', '#ff7a2a'] }[b.elite], a; C = C || ['#ff9a6a', '#e02a5a'];
    g.globalAlpha = ba; plate2(g, 500, 930, 920, 92); T(g, b.name, x, 968, 38, '#ffffff', 'left', U.MIN, OL, 8); T(g, b.sub || '', x + w + 8, 966, 23, '#d8ccf4', 'right', U.MIN, OL, 5); slant(g, x, y, w, 20, k * ba, C[0], C[1], { lost: trail('boss' + b.elite, k), lw: 2.6 });
    if (b.elite === 'shikaku') [0.33, 0.66].forEach(function (q) { g.fillStyle = 'rgba(255,255,255,.8)'; g.fillRect(x + w * q + 5, y - 4, 3, 28); }); g.globalAlpha = 1;
    if (i > 20 && i <= 110 && !G.cross) { a = Math.min(1, (110 - i) / 14) * Math.min(1, (i - 20) / 14); g.globalAlpha = a; g.fillStyle = 'rgba(8,2,24,.66)'; g.fillRect(0, 430, 1920, 200); g.fillStyle = C[0]; g.fillRect(0, 430, 1920, 5); g.fillStyle = C[1]; g.fillRect(0, 625, 1920, 5); T(g, b.banner || 'WARNING', 960, 500, 40, (MB.t >> 3) % 2 ? C[1] : '#ffffff', 'center', U.SERIF, OL, 8); T(g, b.name, 960, 590, 82, '#ffffff', 'center', U.MIN, OL, 12); g.globalAlpha = 1; }
  };
  // 四角の式（グラフの線・0 と 1 のます目）の札。グラフは、出た順に縦に並べる。0 と 1 は「数 → NOT 数」と 1 行に（光が落ちた方は、うすく）
  function eqY() { return I.touchOn ? 352 : 194; }      // 1 行めの高さ。左上の計器（Lv. まで）と、無線の窓の下
  MB.eqRows = function () {
    var y = eqY(), L = MB.things, bin = function (o) { return ('0000000' + (o.not ? 255 - o.n : o.n).toString(2)).slice(-8) + ' (2)'; }; if (G.cross || G.bossCut || !MB.SK) return [];
    return L.filter(function (o) { return !o.gone && (o.k === 'graph' ? o.t < o.wt + o.RUN - 4 : o.k === 'bits' && o.t < o.wt && !L.some(function (q) { return q.prev === o; })); }).map(function (o, i) {
      var f = Math.min(1, o.t / 10), W = '#fff2a0'; return { y: y + i * 46, p: o.k === 'graph' ? [[o.q.s, MB.EQ[o.ci % 4], f]] : (o.prev ? [[bin(o.prev), W, f * (o.t < o.from ? 1 : 0.35)], ['  →  ', W, f * 0.7]] : []).concat([[(o.not ? 'NOT ' : '') + bin(o), W, f * (o.t < o.from ? 0.6 : 1)]]) };
    });
  };
  function eqs(g) {
    MB.eqRows().forEach(function (q) { var w = q.p.map(function (c) { return U.tw(g, c[0], 40); }), x = 960 - w.reduce(function (a, b) { return a + b; }, 0) / 2; q.p.forEach(function (c, i) { g.globalAlpha = c[2]; T(g, c[0], x, q.y, 40, c[1], 'left', U.font, OL, 9); x += w[i]; }); g.globalAlpha = 1; });
  }
  function plate2(g, x, y, w, h) { var q = g.createLinearGradient(x, 0, x + w, 0); q.addColorStop(0, 'rgba(8,4,26,0)'); q.addColorStop(0.12, 'rgba(8,4,26,.66)'); q.addColorStop(0.88, 'rgba(8,4,26,.66)'); q.addColorStop(1, 'rgba(8,4,26,0)'); g.fillStyle = q; g.fillRect(x, y, w, h); }
  function finisher(g) { if (!MB.finisher || G.cross || G.bossCut) return; var on = (MB.t >> 3) % 2, s = I.touchOn ? '「交錯」で、とどめ！' : I.usePad ? 'LB＋RB で、とどめ！' : 'F で、とどめ！'; plate2(g, 420, 372, 1080, 132); T(g, '紅蒼交錯', 960, 424, 40, '#ffe9f6', 'center', U.MIN, OL, 8); T(g, s, 960, 486, 58, on ? '#ffffff' : '#ffe04a', 'center', U.MIN, '#5a1ea8', 10); }

  // 置き場所: 部屋の名前・無線・手に入れた力の札が出ているあいだは、知らせの字をその下へ。指の画面では、コンボとスタイルを、右のボタンの上と左へ
  R.hudUp = 0; R.hudStyle = [1700, 652, 1]; MB.radY = 176; R.toastY = 286; MB.powY = 196;
  var tq = null, pq = null;      // 前に置いた知らせ・力の札（別の物に替わったら、高さを決め直す）
  function place2() {
    var c = G.card, f = I.touchOn, big = !!(c && c.big && c.t < 170 && !G.cross), rd = f && !!MB.sayNow, pw = !!MB.powerCard && !big && MB.mode === 'play', ty, py = rd ? 330 : 196, n = G.boss ? MB.eqRows().length : 0;
    if (G.bossIntro > 0 && c) { G.card = null; big = false; }      // 部屋の名前より、ボスの名乗りを先に
    if (pw && G.bossIntro > 0) MB.powerCard = pw = null; MB.radY = big ? 424 : 176;
    MB.powY = pw && MB.powerCard === pq ? Math.max(MB.powY, py) : py; pq = MB.powerCard; ty = pw ? MB.powY + 128 + 62 : rd ? MB.radY + 190 : f ? 222 : big ? 468 : G.cross ? 456 : 286; if (n && (rd || !f)) ty = Math.max(ty, eqY() + n * 46 + (f ? 24 : 36)); R.toastY = f && big ? 222 : G.toast && G.toast === tq ? Math.max(R.toastY, ty) : ty; tq = G.toast;      // 出ているあいだは、下へだけ動く（字の上を横切らない）。指の画面で、部屋の名前が出たときは、その上へ移す
    R.hudUp = f ? 60 : 0; R.hudStyle = f ? [pw || rd || G.cross ? -900 : 1380, 368, 0.8] : [1700, 664, 1];
  }
  R.mbHudTop = function (g) { place2(); if (MB.mode === 'talk' || MB.mode === 'over') return; duo(g); place(g); };
  // 拾う物（55_render.js の絵のかわり）
  R.mbItem = function (g, it, cam) { var x = it.x - cam, b = it.loose ? 0 : sin((G.t + it.x) * 0.07) * 2.4, y = it.y + b, c = it.type === 'crystal'; MB.glow(g, x, y, c ? 15 : 14, c ? '#6c8cff' : '#ff7ac0', 0.55); MB.put(g, MB.fr(c ? 'props.p_cry' + ((G.t + (it.x | 0)) >> 3) % 6 : 'props.p_potion'), x, y, 1); };

  // ---- えらぶ札 ----
  function menu(g, x, y, w, h, gap, px) {
    var m = MB.menu; m.items.forEach(function (q, i) {
      var yy = y + i * (h + gap), on = i === m.sel, a = Math.min(1, (m.t - i * 2) / 8); if (a < 0) a = 0; q.box = [x, yy, w, h]; g.save(); g.globalAlpha = a; g.translate((1 - a) * 30, 0);
      if (on) { g.shadowColor = '#ff4fb0'; g.shadowBlur = 22; } U.panel(g, x, yy, w, h, 14, on ? 'rgba(150,34,110,.94)' : 'rgba(24,15,62,.92)', on ? '#ffffff' : 'rgba(210,200,255,.5)', on ? 5 : 3); g.shadowBlur = 0; if (on) { g.fillStyle = '#ffe04a'; g.beginPath(); g.moveTo(x + 22, yy + h / 2 - 11); g.lineTo(x + 40, yy + h / 2); g.lineTo(x + 22, yy + h / 2 + 11); g.fill(); }
      T(g, q.s, x + w / 2, yy + (q.sub ? h * 0.46 : h * 0.5 + px * 0.36), px, '#ffffff', 'center', U.font, OL, 6); if (q.sub) T(g, q.sub, x + w / 2, yy + h * 0.82, 24, on ? '#ffe9f6' : '#b8b0dc', 'center', U.font, OL, 4); g.restore();
    });
  }
  function askBox(g) { var m = MB.menu, t = m.title || ['', '']; U.panel(g, 460, 340, 1000, 400, 20, 'rgba(14,8,44,.97)', '#ffffff', 4); T(g, t[0], 960, 436, U.fit(g, t[0], 900, 46, 30), '#ffffff', 'center', U.font, OL, 7); T(g, t[1], 960, 496, U.fit(g, t[1], 900, 28, 22), '#c8c0f0', 'center', U.font, OL, 5); m.items.forEach(function (q, i) { var x = 520 + i * 450; q.box = [x, 576, 430, 92]; var on = i === m.sel; U.panel(g, x, 576, 430, 92, 14, on ? 'rgba(150,34,110,.94)' : 'rgba(30,20,74,.94)', on ? '#ffffff' : 'rgba(210,200,255,.5)', on ? 5 : 3); T(g, q.s, x + 215, 634, U.fit(g, q.s, 390, 36, 24), '#ffffff', 'center', U.font, OL, 6); }); }

  // ---- ポーズ ----
  function pausePage(g) {
    var P = MB.P, d = MB.room.d, i, x, y, k, q, s, W; dim(g, 0.84); T(g, 'PAUSE', 90, 128, 84, '#ffffff', 'left', U.SERIF, '#a8185c', 9); T(g, area(d) + '　／　' + d.name, 1200, 122, 32, tint(d), 'right', U.MIN, OL, 6);
    U.box(g, 80, 162, 1140, 404, 'rgba(210,200,255,.7)', { fill: 'rgba(10,6,34,.9)' }); map(g, 130, 200, 52, 52, false); T(g,'旧聖堂区　'+MB.annexCount()+'／9 室　 ◆ 紋章 '+MB.sealCount()+'／3　 最大体力 ＋'+(5*MB.sealCount()),120,548,22,'#ffe09a','left',U.font,OL,4); T(g, '○ いまいる所', 1190, 548, 22, '#ffffff', 'right', U.font, OL, 4); T(g, '● 記録の灯', 1010, 548, 22, '#ffcf6a', 'right', U.font, OL, 4);
    s = Math.floor(P.time); W = [['探索', MB.find(P) + '%', '#9dffb0'], ['月長石', MB.stones() + '／4', '#cfe0ff'], ['帝国の記録', MB.recs() + '／8', '#ffe9a8'], ['時間', Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2), '#ffffff']]; for (i = 0; i < 4; i++) { x = 80 + i * 290; U.box(g, x, 584, 270, 96, 'rgba(210,200,255,.5)', { fill: 'rgba(10,6,34,.9)', in: false }); T(g, W[i][0], x + 135, 618, 22, '#c8c0f0', 'center', U.font, OL, 4); T(g, W[i][1], x + 135, 664, 40, W[i][2], 'center', U.font, OL, 6); }
    ['k', 'a', 'r'].forEach(function (k, i) { var on = MB.has(k), c = ['#ff7ab0', '#6cc6ff', '#c8a8ff'][i], y = 700 + i * 92; U.box(g, 80, y, 1140, 80, on ? c : 'rgba(210,200,255,.3)', { fill: 'rgba(10,6,34,.9)', in: false }); T(g, on ? MB.POWER[k][0] : '？？？', 200, y + 54, 40, on ? c : '#6a6490', 'center', U.MIN, OL, 6); T(g, on ? MB.POWER[k][1] : 'まだ 見つけていない力', 320, y + 51, U.fit(g, MB.POWER[k][1], 860, 28, 20), on ? '#ffffff' : '#7a749c', 'left', U.font, OL, 5); });
    if (MB.menu.kind === 'pause') menu(g, 1300, 250, 540, 88, 22, 38); T(g, I.touchOn ? 'えらびたい所を、さわってください' : I.usePad ? 'START で つづける' : '↑ ↓ で えらぶ　Enter で 決定　Esc で つづける', 1570, 850, 24, '#b8b0dc', 'center', U.font, OL, 4); MB.portrait(g, 1390, 1070);
  }
  MB.portrait = function () { };

  // ---- 読み物 ----
  function reading(g) {
    var q = MB.rd, r = MB.REC[q.id], a = Math.min(1, q.t / 12), y = 330 + (1 - a) * 30, i, L; dim(g, 0.5 * a); g.save(); g.globalAlpha = a; U.panel(g, 380, y, 1160, 400, 18, 'rgba(8,34,54,.93)', '#7af3ff', 4); U.panel(g, 396, y + 16, 1128, 368, 12, null, 'rgba(122,243,255,.3)', 2); g.globalAlpha = a * 0.10; g.fillStyle = '#7af3ff'; for (i = 0; i < 24; i++) g.fillRect(400, y + 22 + i * 15, 1120, 3); g.globalAlpha = a * 0.16; g.fillRect(400, y + 20 + (q.t * 2.4) % 356, 1120, 8); g.globalAlpha = a;
    T(g, '帝国の記録　' + (Object.keys(MB.REC).indexOf(q.id) + 1) + '／8', 440, y + 72, 26, '#8fe8f8', 'left', U.font, OL, 4); T(g, r[0], 960, y + 144, 50, '#ffffff', 'center', U.MIN, OL, 8); g.fillStyle = 'rgba(122,243,255,.6)'; g.fillRect(560, y + 172, 800, 2); L = r[1].split('\n'); L.forEach(function (s, i) { T(g, s, 960, y + 238 + i * 58, 37, '#eafcff', 'center', U.MIN, OL, 6); }); if (q.t > 24 && (q.t >> 5) % 2 === 0) T(g, yes() + '： とじる', 1500, y + 366, 24, '#bfeef8', 'right', U.font, OL, 4); g.restore();
  }

  // ---- 題・読みこみ ----
  function moonArc(g, x, y, r, u) { g.save(); g.translate(x, y); g.fillStyle = '#1a0a18'; g.beginPath(); g.arc(0, 0, r, 0, 7); g.fill(); g.fillStyle = '#e0445c'; g.beginPath(); g.arc(0, 0, r, -PI / 2, PI / 2); g.ellipse(0, 0, Math.abs(1 - 2 * u) * r, r, 0, PI / 2, -PI / 2, u < 0.5); g.fill(); g.strokeStyle = '#ff9aa8'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, r, 0, 7); g.stroke(); g.restore(); }
  MB.drawLoad = function (F, u) { var k = F.canvas.width / 1920; F.setTransform(k, 0, 0, k, 0, 0); F.globalAlpha = 1; F.fillStyle = '#05030f'; F.fillRect(0, 0, 1920, 1080); moonArc(F, 960, 470, 92, clamp(u, 0, 1)); T(F, '月の裏側へ……', 960, 660, 38, '#e8dcff', 'center', U.MIN, OL, 5); F.fillStyle = 'rgba(255,255,255,.16)'; F.fillRect(760, 706, 400, 5); F.fillStyle = '#ff7a92'; F.fillRect(760, 706, 400 * clamp(u, 0, 1), 5); F.setTransform(1, 0, 0, 1, 0, 0); };
  MB.logo = function (g, x, y, a, k) {      // 「月の裏側」の題字
    g.save(); g.globalAlpha = a; g.translate(x, y); g.scale(k || 1, k || 1); T(g, '第5章　外伝', 0, -128, 34, '#ffd0dc', 'center', U.MIN, OL, 6); g.shadowColor = '#ff3a62'; g.shadowBlur = 46; T(g, '月の裏側', 0, 26, 172, '#ffffff', 'center', U.MIN, '#7a1034', 16); g.shadowBlur = 0; T(g, 'T H E   F A R   S I D E   O F   T H E   M O O N', 0, 84, 28, '#ffc8d4', 'center', U.SERIF, OL, 5); g.fillStyle = 'rgba(255,190,204,.85)'; g.fillRect(-330, -100, 660, 2); g.fillRect(-330, 108, 660, 2); g.restore();
  };
  MB.drawTitle = function (F, bare) { MB.titleBack(MB.t, bare); MB.flush(F); };
  function titlePage(g) { var m = MB.menu; MB.logo(g, 960, 330, 1); if (!m) return; if (m.kind === 'ask') { dim(g, 0.55); askBox(g); } else { menu(g, 640, 590, 640, 118, 26, 42); T(g, I.touchOn ? '' : I.usePad ? 'A で 決定' : '↑ ↓ で えらぶ　Enter で 決定', 960, 936, 26, '#c8c0f0', 'center', U.font, OL, 5); } }

  // ---- 結果 ----
  function rankPage(g) {
    var r = MB.res, t = MB.rankT, a = Math.min(1, t / 24), i, u, s = r.time, C = { S: '#ffe04a', A: '#ff9a2a', B: '#8dffb0', C: '#7af3ff', D: '#9aa0c8' }[r.rank], W = [['時間', Math.floor(s / 60) + ':' + ('0' + Math.floor(s) % 60).slice(-2), 'time'], ['受けた傷', String(Math.round(r.dmg)), 'dmg'], ['やり直し', r.retry + ' 回', 'retry'], ['探索', r.find + '%', 'find']]; dim(g, 0.5 * a); g.save(); g.globalAlpha = a; MB.logo(g, 960, 226, a, 0.74);
    U.box(g, 400, 400, 1120, 420, '#ffffff', { fill: 'rgba(12,7,40,.9)' }); W.forEach(function (q, i) { u = clamp((t - 24 - i * 14) / 12, 0, 1); g.globalAlpha = a * u; var y = 474 + i * 84; T(g, q[0], 466 + (1 - u) * 30, y + 12, 34, '#d8d0f4', 'left', U.font, OL, 5); T(g, q[1], 900, y + 14, 42, '#ffffff', 'right', U.font, OL, 6); U.pips(g, 936, y - 10, r.pips[q[2]], 3, { w: 26, h: 20, c: '#ff7ab0' }); });
    if (t > 90) { var k; u = Math.min(1, (t - 90) / 10); g.globalAlpha = u; g.save(); g.translate(1280, 612); k = 2.2 - 1.2 * R.ease(u); g.scale(k, k); g.rotate(-0.10); g.strokeStyle = C; g.lineWidth = 9; g.beginPath(); g.arc(0, 0, 130, 0, 7); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 114, 0, 7); g.stroke(); T(g, r.rank, 0, 62, 176, C, 'center', U.SERIF, OL, 14); g.restore(); if (t < 112) { g.globalAlpha = 1 - (t - 90) / 22; g.strokeStyle = C; g.lineWidth = 12; g.beginPath(); g.arc(1280, 612, 130 + (t - 90) * 16, 0, 7); g.stroke(); } }
    g.globalAlpha = 1; if (t > 130 && (t >> 5) % 2 === 0) T(g, yes() + '： マップへ', 960, 912, 36, '#ffffff', 'center', U.font, '#5a1ea8', 8); g.restore();
  }
  // ---- ぜんぶ ----
  MB.drawOver = function (F) {
    var m = MB.mode, me = MB.menu; if (m === 'title') { titlePage(F); note(F); return; } if (m === 'rank' || m === 'end') { rankPage(F); note(F); return; } if (m === 'scene') { if (MB.sceneOver) MB.sceneOver(F, MB.sc); note(F); return; } if (m === 'talk') { MB.drawTalk(F); note(F); return; } if (!MB.room) return;
    rewind(F); R.Feel.edge(F); if (m === 'read') { reading(F); note(F); return; }
    if (m === 'over') { R.drawGameOver(F); note(F); return; }
    if (m === 'pause') { if (!me) return; if (me.kind === 'keys') { dim(F, 0.5); R.drawPause(F); me.items[0].box = [800, 968, 320, 72]; U.panel(F, 800, 968, 320, 72, 14, 'rgba(150,34,110,.94)', '#ffffff', 5); T(F, 'もどる', 960, 1016, 36, '#ffffff', 'center', U.font, OL, 6); } else if (me.kind === 'ask' && G.state === 'gameover') { dim(F, 0.8); askBox(F); } else { pausePage(F); if (me.kind === 'ask') { dim(F, 0.6); askBox(F); } } note(F); return; }
    R.drawHUD(F); roomCard(F); power(F); if (m === 'play') eqs(F); radio(F); finisher(F); if (m === 'play') useTag(F); R.Ease.draw(F); note(F);
  };
  function note(g) {      // 下のまん中。無線・ボスの体力・会話の帯が出ていれば、その上
    var q = MB.note, a, w, m = MB.mode, y = m === 'talk' ? 690 : m === 'play' && (G.boss || (MB.sayNow && !I.touchOn)) ? 850 : 1010; if (!q) return; a = Math.min(1, q.t / 6) * Math.min(1, (90 - q.t) / 16); g.save(); g.globalAlpha = a; w = U.tw(g, q.s, 30) + 60; U.panel(g, 960 - w / 2, y, w, 54, 12, 'rgba(12,7,40,.92)', '#ffffff', 3); T(g, q.s, 960, y + 38, 30, '#ffffff', 'center', U.font, OL, 5); g.restore(); }
})();
