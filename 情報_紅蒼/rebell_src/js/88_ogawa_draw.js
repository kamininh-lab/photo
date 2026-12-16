// 第5章 第2話（雄川の滝）の絵: R.OgawaDraw。動きは 88_ogawa.js（R.Ogawa）。
//   川は 480x270 の粗い画面に描いて広げる（岸・水・岩・落ちこみ・うず・舟）。人物は細かい解像度で（紅・蒼・咲のドット絵と、帝国騎士のシートの色を変えた兵）。HUD は 1920x1080。
//   滝・渓谷・橋・大クス・舟・マンタは、すべてコードで描く（新しい画像ファイルは使わない）。絵の細部は私の解釈。
//   ・滝の場面: 広い断崖・壁面を伝う細い水のすじ（伏流水）・エメラルドグリーンの滝つぼ（県の観光サイト・町のガイドマップ）。岩の形や滝の本数などの細部は、写しではない。
//   ・瀧見大橋: 渓谷の高い所にかかるアーチ橋（ガイドマップ）。上から見た帯と、水に落ちる影で描く。
//   ・大クスの場面: 川の岸に立つ大きなクスノキと、うしろの橋。木の形・橋の形は私の解釈。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', hakobi: '#ff7a8e', saki: '#7ad8ff' }, NM = { kurenai: '紅', aoi: '蒼', hakobi: '隊長', saki: '大倉' };
  var cv = null, g = null, cvHi = null, h = null, Z = null, C = null, sakiImg = null, sakiPic = null;
  function mk(w, hh) { var c = document.createElement('canvas'); c.width = w; c.height = hh; return c; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function setup() {
    if (cv) return; C = R.Ogawa.core;
    cv = mk(W, H); g = cv.getContext('2d'); cvHi = mk(W, H); h = cvHi.getContext('2d');
    var D = window.REBELL_SAKI; if (D && D.img) { sakiImg = new Image(); sakiImg.src = D.img; }
    if (D && D.pics && D.pics.normal) { sakiPic = new Image(); sakiPic.src = D.pics.normal; }      // 咲の顔（フェイスカットインの絵。会話と同じもの）
  }
  function blob(x, cx, cy, r, col, n, s) {
    x.fillStyle = col; x.beginPath();
    for (var i = 0; i <= n; i++) { var a = i / n * PI * 2, rr = r * (0.82 + 0.3 * hash(s * 31 + i * 7)); if (i) x.lineTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86); else x.moveTo(cx + Math.cos(a) * rr, cy + Math.sin(a) * rr * 0.86); }
    x.closePath(); x.fill();
  }
  function rockAt(x, cx, cy, r, n, wet) {
    x.fillStyle = 'rgba(255,255,255,0.55)'; x.beginPath(); x.ellipse(cx - r * 0.5, cy + 1, r * 1.25, r * 0.95, 0, 0, PI * 2); x.fill();      // 岩に当たる白い水
    blob(x, cx, cy, r, '#4a4650', 10, n + 500); blob(x, cx - 1, cy - 2, r * 0.82, '#6e6a76', 10, n + 600); blob(x, cx - r * 0.3, cy - r * 0.35, r * 0.4, '#908c98', 8, n + 700);
    if (wet) blob(x, cx + r * 0.2, cy - r * 0.3, r * 0.4, '#4a6a3a', 8, n + 800);
  }
  function glowOrb(x, X, Y, col, k) {
    x.save(); x.globalCompositeOperation = 'lighter';
    var gr = x.createRadialGradient(X, Y, 0, X, Y, 9 * k); gr.addColorStop(0, 'rgba(255,255,255,0.9)'); gr.addColorStop(0.3, col); gr.addColorStop(1, 'rgba(0,0,0,0)');
    x.fillStyle = gr; x.beginPath(); x.arc(X, Y, 9 * k, 0, PI * 2); x.fill(); x.restore();
    x.fillStyle = '#ffffff'; x.fillRect(Math.round(X) - 1, Math.round(Y) - 1, 2, 2);
  }
  // 兵の色（帝国騎士のシートの、色あいだけ替える。87_sata_draw.js と同じやり方）
  var SOL = {};
  function recolor(f, col) {
    var M = SOL[col] || (SOL[col] = typeof WeakMap === 'function' ? new WeakMap() : null); if (!M) return f.c;
    var c = M.get(f); if (c) return c;
    c = mk(f.c.width, f.c.height); var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);
    q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0); q.globalCompositeOperation = 'source-over';
    M.set(f, c); return c;
  }
  function kf(grp, i) { var S = R.SPR.kcap; if (!S || !S[grp]) return null; var a = S[grp]; return a[i < a.length ? i : a.length - 1]; }
  function putK(F, f, x, y, face, col, white) {
    if (!f) { F.fillStyle = col || '#9a9aa6'; F.fillRect(x - 4, y - 24, 8, 24); return; }
    var c = white ? R.tinted(f, '#ffffff') : col ? recolor(f, col) : f.c;      // col が無ければ、シートの色のまま（隊長。2026-12-17: 顔グラフィックの銀と紅の鎧に合わせた。前は金色に替えていた）
    F.save(); F.translate(Math.round(x * 2) / 2, Math.round(y * 2) / 2); F.scale((face < 0 ? -1 : 1) * 0.5, 0.5); F.drawImage(c, -f.ox, -f.oy); F.restore();
  }
  function putSaki(F, x, y, face, t) {
    var D = window.REBELL_SAKI; if (!D || !sakiImg || !sakiImg.complete || !D.frames || !D.frames.idle) return;
    var A = D.frames.idle, f = A[(t >> 4) % A.length];
    F.save(); F.imageSmoothingEnabled = false; F.translate(x, y); F.scale((face < 0 ? -1 : 1) * 0.5, 0.5); F.drawImage(sakiImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function lantern(F, X, Y, col) {
    F.save(); F.globalCompositeOperation = 'lighter'; var gr = F.createRadialGradient(X, Y, 0, X, Y, 10); gr.addColorStop(0, col || 'rgba(255,240,170,0.9)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 10, 0, PI * 2); F.fill(); F.restore();
    F.fillStyle = '#3a3030'; F.fillRect(X - 2, Y - 3, 4, 1); F.fillStyle = '#ffe8a0'; F.fillRect(X - 1.5, Y - 2, 3, 3);
  }

  // ================================================================ 舟・いかだ・マンタ（粗い画面）
  function hull(x, X, Y, len, wid, c1, c2, tilt) {
    x.save(); x.translate(X, Y); if (tilt) x.rotate(tilt);
    x.fillStyle = 'rgba(0,30,40,0.3)'; x.beginPath(); x.ellipse(0, 3, len / 2 + 2, wid / 2 + 1, 0, 0, PI * 2); x.fill();
    x.fillStyle = c1; x.beginPath(); x.moveTo(len / 2 + 3, 0); x.quadraticCurveTo(len / 4, -wid / 2 - 1, -len / 2, -wid / 2 + 1); x.lineTo(-len / 2, wid / 2 - 1); x.quadraticCurveTo(len / 4, wid / 2 + 1, len / 2 + 3, 0); x.fill();
    x.fillStyle = c2; x.beginPath(); x.moveTo(len / 2 - 2, 0); x.quadraticCurveTo(len / 4, -wid / 2 + 2, -len / 2 + 2, -wid / 2 + 3); x.lineTo(-len / 2 + 2, wid / 2 - 3); x.quadraticCurveTo(len / 4, wid / 2 - 2, len / 2 - 2, 0); x.fill();
    x.fillStyle = c1; x.fillRect(-4, -wid / 2 + 2, 2, wid - 4); x.fillRect(-len / 2 + 6, -wid / 2 + 2, 2, wid - 4);
    x.restore();
  }
  function raft(x, X, Y, t, glow) {      // 丸太を組んだ いかだ（まん中に、光の芯の筒）
    x.fillStyle = 'rgba(0,30,40,0.3)'; x.fillRect(X - 19, Y - 7, 40, 18);
    for (var i = 0; i < 5; i++) { x.fillStyle = i % 2 ? '#6a4a2a' : '#7e5a34'; x.fillRect(X - 18, Y - 9 + i * 4, 36, 4); x.fillStyle = '#4a3420'; x.fillRect(X - 18, Y - 6 + i * 4, 36, 1); }
    x.fillStyle = '#3a2a1a'; x.fillRect(X - 12, Y - 10, 2, 20); x.fillRect(X + 10, Y - 10, 2, 20);
    if (glow) { x.fillStyle = '#2a2430'; x.fillRect(X - 3, Y - 4, 12, 7); x.fillStyle = '#bff6ff'; x.fillRect(X - 1, Y - 2, 8, 3); glowOrb(x, X + 3, Y - 1, 'rgba(122,243,255,0.8)', 1.5 + 0.2 * Math.sin(t * 0.1)); }
  }
  function manta(x, X, Y, t, k) {      // 咲のマンタ（上から見た形）
    var fl = Math.sin(t * 0.12) * 3 * k;
    x.fillStyle = '#2a3560'; x.beginPath(); x.moveTo(X + 12 * k, Y); x.quadraticCurveTo(X + 2 * k, Y - 6 * k, X - 4 * k, Y - 17 * k - fl); x.quadraticCurveTo(X - 8 * k, Y - 5 * k, X - 10 * k, Y); x.quadraticCurveTo(X - 8 * k, Y + 5 * k, X - 4 * k, Y + 17 * k + fl); x.quadraticCurveTo(X + 2 * k, Y + 6 * k, X + 12 * k, Y); x.fill();
    x.fillStyle = '#3a4a78'; x.beginPath(); x.ellipse(X, Y, 8 * k, 5 * k, 0, 0, PI * 2); x.fill();
    x.fillStyle = '#9ec2e8'; x.fillRect(X + 9 * k, Y - 3 * k, 3 * k, 1); x.fillRect(X + 9 * k, Y + 2 * k, 3 * k, 1);
    x.strokeStyle = '#2a3560'; x.lineWidth = 1; x.beginPath(); x.moveTo(X - 10 * k, Y); x.lineTo(X - 22 * k, Y + Math.sin(t * 0.1) * 2); x.stroke();
  }

  // ================================================================ 川（粗い画面）
  function drawRiver() {
    var S = Z.S, CC = Z.C, t = Z.t + Z.idleT, sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0, cx = Math.round(Z.camX + sh), oy = Math.round(sh * 0.6), i, sx, wx;
    var gorge = S.kind === 'gorge', n = CC.top.length, ST8 = C.STEP;
    Z.cx = cx;
    function T(x) { return CC.top[clamp(Math.round(x / ST8), 0, n - 1)] + oy; }
    function B(x) { return CC.bot[clamp(Math.round(x / ST8), 0, n - 1)] + oy; }
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false; g.globalCompositeOperation = 'source-over';
    // 岸
    g.fillStyle = gorge ? '#2e3a2c' : '#5e8a48'; g.fillRect(0, 0, W, H);
    var i0 = Math.floor((cx - 40) / 22), i1 = Math.ceil((cx + W + 40) / 22);
    for (i = i0; i <= i1; i++) {
      wx = i * 22; sx = wx - cx;
      if (gorge) {      // 谷の岩かべと木
        blob(g, sx, T(wx) - 12 - hash(i * 3) * 8, 13 + hash(i * 5) * 6, i % 2 ? '#4a4a50' : '#5a5860', 9, i * 7 + 1); blob(g, sx + 8, B(wx) + 12 + hash(i * 3 + 1) * 8, 13 + hash(i * 5 + 1) * 6, i % 2 ? '#56545c' : '#46464c', 9, i * 7 + 2);
        blob(g, sx + 4, T(wx) - 30 - hash(i * 11) * 14, 11 + hash(i * 13) * 6, i % 3 ? '#23401f' : '#2e5428', 9, i * 7 + 3); blob(g, sx - 5, B(wx) + 30 + hash(i * 11 + 1) * 14, 11 + hash(i * 13 + 1) * 6, i % 3 ? '#2a4a24' : '#1e3a1c', 9, i * 7 + 4);
      } else {      // 里の土手・田んぼ・木
        g.fillStyle = i % 2 ? '#6e9a52' : '#4e7a3c'; g.fillRect(sx, T(wx) - 26 - hash(i * 3) * 10, 14, 3); g.fillRect(sx + 6, B(wx) + 22 + hash(i * 3 + 1) * 10, 14, 3);
        if (i % 3 === 0) { blob(g, sx, T(wx) - 20, 8 + hash(i) * 4, '#2e5c2a', 9, i * 7 + 5); blob(g, sx + 6, B(wx) + 22, 8 + hash(i + 1) * 4, '#3a6a30', 9, i * 7 + 6); }
        g.fillStyle = '#c8b88a'; g.fillRect(sx, T(wx) - 4, 22, 4); g.fillRect(sx, B(wx), 22, 4);      // 川原の砂
      }
    }
    // 水
    var gr = g.createLinearGradient(0, 40, 0, 250);
    if (gorge) { gr.addColorStop(0, '#16806e'); gr.addColorStop(0.5, '#1fa48c'); gr.addColorStop(1, '#126a62'); } else { gr.addColorStop(0, '#2488a0'); gr.addColorStop(0.5, '#34a8b8'); gr.addColorStop(1, '#1c7890'); }
    g.fillStyle = gr; g.beginPath();
    for (sx = -8; sx <= W + 8; sx += 8) { if (sx === -8) g.moveTo(sx, T(cx + sx)); else g.lineTo(sx, T(cx + sx)); }
    for (sx = W + 8; sx >= -8; sx -= 8) g.lineTo(sx, B(cx + sx));
    g.closePath(); g.fill();
    // 岸の白い波
    g.fillStyle = 'rgba(255,255,255,0.6)';
    for (sx = 0; sx < W; sx += 4) { wx = cx + sx; if (hash((wx >> 2) + (t >> 3)) > 0.45) { g.fillRect(sx, T(wx) + 1, 3, 1); g.fillRect(sx, B(wx) - 2, 3, 1); } }
    // 流れのすじ
    for (i = 0; i < 46; i++) {
      var u = hash(i * 17 + 3), spd = 0.9 + hash(i * 5) * 1.2; sx = W + 30 - ((t * spd * (S.cur + (Z.state === 'play' || Z.state === 'boss' ? Z.vx - S.cur : 0) * 0.6) + hash(i * 29) * (W + 60)) % (W + 60)); wx = cx + sx;
      var yy = T(wx) + 5 + (B(wx) - T(wx) - 10) * u; g.fillStyle = 'rgba(210,250,255,' + (0.12 + 0.2 * hash(i * 7)) + ')'; g.fillRect(sx | 0, yy | 0, 6 + (hash(i * 3) * 12 | 0), 1);
    }
    // 速い流れ（白いすじ）
    CC.streaks.forEach(function (L) {
      if (L[1] < cx - 10 || L[0] > cx + W + 10) return;
      for (var x0 = Math.max(L[0], cx - 8); x0 < Math.min(L[1], cx + W + 8); x0 += 10) { var ph = ((x0 - t * 2.4) % 20 + 20) % 20; g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x0 - cx - ph, L[2] + oy - 9 + (hash(x0) * 4 | 0), 8, 1); g.fillRect(x0 - cx - ph + 4, L[2] + oy + 7 - (hash(x0 + 1) * 4 | 0), 8, 1); }
    });
    // 小びんをかざしている間: 星砂が、よい流れ筋をしめす
    if (Z.kz > 0 && !Z.boss) {
      for (i = 0; i < 30; i++) { wx = Z.x + 16 + i * 11 + ((t * 1.5) % 11); if (wx > S.len + 200) break; var ly = C.laneAt(wx) + oy, a = Math.min(1, Z.kz / 30) * (1 - i / 34); g.fillStyle = 'rgba(191,246,255,' + a + ')'; g.fillRect(wx - cx, ly + Math.sin(i * 1.3 + t * 0.1) * 2, 2, 2); if (i % 3 === 0) { g.fillStyle = 'rgba(255,255,255,' + a + ')'; g.fillRect(wx - cx + 3, ly - 3 + Math.cos(i + t * 0.07) * 2, 1, 1); } }
    }
    // 中州
    CC.isles.forEach(function (q, k) { sx = q.x - cx; if (sx < -100 || sx > W + 100) return; g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(sx - 4, q.y + oy, q.rx + 5, q.ry + 3, 0, 0, PI * 2); g.fill(); g.fillStyle = '#d6c69a'; g.beginPath(); g.ellipse(sx, q.y + oy, q.rx, q.ry, 0, 0, PI * 2); g.fill(); g.fillStyle = '#6a9a4e'; g.beginPath(); g.ellipse(sx + 6, q.y + oy - 1, q.rx * 0.6, q.ry * 0.5, 0, 0, PI * 2); g.fill(); for (var j = 0; j < 5; j++) blob(g, sx - 30 + j * 16, q.y + oy - 2 + (j % 2) * 3, 5, '#3e6a32', 7, k * 9 + j); });
    // うず
    CC.eddies.forEach(function (e) {
      sx = e.x - cx; if (sx < -40 || sx > W + 40) return;
      g.strokeStyle = 'rgba(255,255,255,0.55)'; g.lineWidth = 1;
      for (var j = 0; j < 3; j++) { g.beginPath(); for (var a2 = 0; a2 < 5; a2 += 0.3) { var rr = (a2 / 5) * e.r * (0.5 + j * 0.25), aa = a2 + t * 0.09 + j * 2.1, px = sx + Math.cos(aa) * rr, py = e.y + oy + Math.sin(aa) * rr * 0.8; if (a2) g.lineTo(px, py); else g.moveTo(px, py); } g.stroke(); }
      g.fillStyle = 'rgba(6,40,50,0.4)'; g.beginPath(); g.ellipse(sx, e.y + oy, 5, 4, 0, 0, PI * 2); g.fill();
    });
    // 落ちこみ（川の段。白い波の切れ目が「舌」）
    Z.chutes.forEach(function (c) {
      sx = c.x - cx; if (sx < -20 || sx > W + 20) return;
      var y0 = T(c.x) + 1, y1 = B(c.x) - 1, yy2;
      for (yy2 = y0; yy2 < y1; yy2 += 2) {
        var dd = Math.abs(yy2 - (c.y + oy)), inT = dd < c.w / 2;
        if (inT) { g.fillStyle = 'rgba(10,70,80,0.35)'; g.fillRect(sx - 2, yy2, 14 - dd * 0.3, 2); continue; }
        g.fillStyle = '#ffffff'; g.fillRect(sx - 1 + (hash(yy2 + (t >> 2)) * 3 | 0), yy2, 5 + (hash(yy2 * 3 + (t >> 2)) * 7 | 0), 2);
        g.fillStyle = 'rgba(255,255,255,0.45)'; g.fillRect(sx + 8, yy2, 8 + (hash(yy2 * 7 + (t >> 3)) * 10 | 0), 1);
        if ((yy2 | 0) % 14 < 2) { g.fillStyle = '#4a4650'; g.fillRect(sx - 3, yy2, 4, 3); }
      }
      g.fillStyle = 'rgba(255,255,255,0.8)'; g.fillRect(sx + 12, c.y + oy - 1, 16, 1); g.fillRect(sx + 18, c.y + oy - 6, 10, 1); g.fillRect(sx + 18, c.y + oy + 5, 10, 1);
    });
    // 岩
    Z.rocks.forEach(function (q, k) {
      sx = q.x - cx; if (sx < -30 || sx > W + 30) return;
      if (q.broken) { g.fillStyle = '#5a5660'; for (var j = 0; j < 5; j++) g.fillRect(sx - 8 + hash(k * 9 + j) * 16, q.y + oy - 4 + hash(k * 9 + j + 4) * 8, 3, 2); return; }
      var jx = q.hitT > 0 ? (Math.random() - 0.5) * 2 : 0; rockAt(g, sx + jx, q.y + oy, q.r, k, !q.brk);
      if (q.brk) { glowOrb(g, sx, q.y + oy, 'rgba(122,243,255,' + (0.45 + 0.25 * Math.sin(t * 0.12 + k)) + ')', 1.3); g.fillStyle = 'rgba(40,30,30,0.6)'; for (var k2 = 0; k2 < 2 - q.hp; k2++) g.fillRect(sx - 4 + k2 * 3, q.y + oy - 5, 5, 1); }
    });
    // しずく
    Z.drops.forEach(function (d) { if (d.got) return; sx = d.x - cx; if (sx < -10 || sx > W + 10) return; glowOrb(g, sx, d.y + oy + Math.sin(t * 0.1 + d.x) * 1.5, 'rgba(122,243,255,0.75)', 0.7); });
    // 流木・樽・運び手の小舟（舟の人は、細かい層で描く）
    Z.objs.forEach(function (o) {
      sx = o.x - cx; if (sx < -40 || sx > W + 40) return; var yy3 = o.y + oy + Math.sin(o.ph) * 1;
      if (o.k === 'log') { g.save(); g.translate(sx, yy3); g.rotate(o.a); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(-19, -5, 34, 10); g.fillStyle = o.hitT > 4 ? '#ffffff' : '#6a4a2c'; g.fillRect(-16, -4, 32, 8); g.fillStyle = '#8a6a44'; g.fillRect(-16, -4, 32, 2); g.fillStyle = '#c8a878'; g.fillRect(14, -3, 2, 6); g.fillStyle = '#4a3420'; g.fillRect(-6, -1, 8, 1); g.fillRect(-4, -8, 2, 5); g.restore(); }
      else if (o.k === 'barrel') { g.fillStyle = 'rgba(255,255,255,0.5)'; g.beginPath(); g.ellipse(sx - 2, yy3 + 1, 8, 6, 0, 0, PI * 2); g.fill(); g.fillStyle = '#5a3a22'; g.beginPath(); g.ellipse(sx, yy3, 6, 5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#8a6238'; g.beginPath(); g.ellipse(sx, yy3 - 1, 4, 3, 0, 0, PI * 2); g.fill(); g.fillStyle = (t >> 3) % 2 ? '#ff5a4a' : '#ffe8a0'; g.fillRect(sx - 1, yy3 - 2, 2, 2); }
      else hull(g, sx, yy3 + 2, 40, 14, '#2a2430', '#4a4058', 0);
    });
    // 先を行く 荷の いかだ
    if (Z.raftOn && !Z.boss && (Z.state === 'play' || Z.state === 'trans' || Z.state === 'talk')) { raft(g, Z.x + Z.gap - cx, Z.raftY + oy, t, true); }
    // 隊長の いかだ・樽流しの知らせ
    var Bs = Z.boss;
    if (Bs) {
      if (Bs.tele !== null && Bs.st === 'barrels' && Bs.stT < 46) { g.fillStyle = 'rgba(255,90,106,' + (0.25 + 0.25 * ((Bs.stT >> 2) % 2)) + ')'; g.fillRect(0, T(Bs.x), W, Bs.tele + oy - 24 - T(Bs.x)); g.fillRect(0, Bs.tele + oy + 24, W, B(Bs.x) - Bs.tele - oy - 24); g.fillStyle = 'rgba(191,246,255,0.5)'; g.fillRect(0, Bs.tele + oy - 1, W, 2); }
      if (Bs.st === 'sweep' && Bs.stT < 34) { g.strokeStyle = 'rgba(255,176,74,' + (0.3 + 0.5 * (Bs.stT / 34)) + ')'; g.lineWidth = 2; g.beginPath(); g.ellipse(Bs.x - 10 - cx, Bs.y + oy, 52, 44, 0, 0, PI * 2); g.stroke(); }
      raft(g, Bs.x - cx, Bs.y + oy + Math.sin(t * 0.07), t, Bs.st !== 'down' && !Z.ev.pass);
      if (Bs.shield) { g.save(); g.globalAlpha = 0.3 + 0.1 * Math.sin(t * 0.2); g.strokeStyle = '#ffe8a0'; g.lineWidth = 2; g.beginPath(); g.ellipse(Bs.x - cx, Bs.y + oy - 4, 26, 20, 0, 0, PI * 2); g.stroke(); g.restore(); }
      if (Z.ev.pass) { var pu = Math.min(1, (Z.sceneT - Z.ev.pass) / 50); glowOrb(g, Bs.x - cx + pu * 260, Bs.y + oy - 10 - Math.sin(pu * PI) * 70, 'rgba(122,243,255,0.9)', 1.6); }
    }
    // 二人の舟
    Z.wake.forEach(function (w) { if (w[2] <= 0) return; g.fillStyle = 'rgba(255,255,255,' + (w[2] / 20 * 0.5) + ')'; g.fillRect(w[0] - cx - 3, w[1] + oy - 5 - (20 - w[2]) * 0.3, 4, 1); g.fillRect(w[0] - cx - 3, w[1] + oy + 5 + (20 - w[2]) * 0.3, 4, 1); });
    if (Z.state !== 'over' || Z.overT < 40) hull(g, Z.x - cx - 1, Z.y + oy + 2 + Math.sin(t * 0.15) * 0.8, 46, 15, '#6e4a2a', '#a87a48', Z.spin ? Math.sin(Z.spin) * 0.5 : Z.vy * 0.08);
    // マンタの影（水の上）
    var M = Z.manta; g.fillStyle = 'rgba(0,20,30,0.22)'; g.beginPath(); g.ellipse(M.x - cx + 6, clamp(M.y + 46, T(M.x) + 6, B(M.x) - 6), 11, 5, 0, 0, PI * 2); g.fill();
  }

  // ================================================================ 人物（細かい解像度）
  var AOI_ATK = [1, 4, 3];
  function heroFrame(who, t, act) {
    var S = R.SPR[who], u;
    if (Z.state === 'over') return R.frame(who, 'down', Math.min(2, Z.overT >> 3));
    if (Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (act && Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; if (who === 'aoi') return R.frame(who, 'atk', AOI_ATK[Math.min(2, u * 3 | 0)]); var L = S.atk.length; return R.frame(who, 'atk', Math.min(L - 1, u * L | 0)); }
    if (act && Z.kz > 220) return R.frame(who, S.gem ? 'gem' : 'idle', ((260 - Z.kz) / 8 | 0));
    if (Z.state === 'goal') return R.frame(who, 'stance', (t >> 4) % 3);
    return R.frame(who, 'idle', ((t >> 4) + (act ? 0 : 2)) % 4);
  }
  function drawPeople(F, SCALE) {
    var cx = Z.cx, t = Z.t + Z.idleT, who = G.pl.who, ow = who === 'kurenai' ? 'aoi' : 'kurenai', bob = Math.sin(t * 0.15) * 0.8;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    // 運び手の小舟の兵
    Z.objs.forEach(function (o) { if (o.k !== 'boat') return; var sx = o.x - cx; if (sx < -30 || sx > W + 30) return; putK(F, kf('idle', (t >> 4) % 3), sx, o.y + 3, -1, '#3a6ab0', o.hitT > 6); lantern(F, sx - 9, o.y - 12); });
    // 隊長
    var B = Z.boss;
    if (B && !(Z.ev.kusu)) {
      var grp = B.st === 'sweep' ? 'senpu' : B.st === 'stag' ? 'hurtbig' : B.st === 'down' ? 'kneel' : B.st === 'decoy' ? 'guard' : B.st === 'bolts' ? 'taunt' : 'stance';
      var fi = B.st === 'sweep' ? (B.stT < 34 ? 0 : Math.min(3, (B.stT - 34) >> 3)) : B.st === 'down' ? 1 : (t >> 4) % 3;
      putK(F, kf(grp, fi), B.x - cx - 6, B.y + 4, -1, null, B.flash > 4);
      F.strokeStyle = '#3a2a1a'; F.lineWidth = 1; F.beginPath(); F.moveTo(B.x - cx - 10, B.y - 12); F.lineTo(B.x - cx - 22, B.y - 30); F.stroke(); lantern(F, B.x - cx - 22, B.y - 32, B.shield ? 'rgba(255,232,160,1)' : 'rgba(255,240,170,0.8)');
      if (B.st === 'stag') for (var i = 0; i < 3; i++) { var a = t * 0.1 + i * 2.1; F.fillStyle = '#fff4c0'; F.fillRect(B.x - cx - 6 + Math.cos(a) * 8, B.y - 34 + Math.sin(a) * 2, 1.5, 1.5); }
    }
    // 先を行く いかだ の隊長（遠くに小さく見える）
    if (Z.raftOn && !B && (Z.state === 'play' || Z.state === 'trans' || Z.state === 'talk')) putK(F, kf('stance', (t >> 4) % 3), Z.x + Z.gap - cx - 6, Z.raftY + 4, -1, null);
    // 囮の灯
    Z.orbs.forEach(function (o) {
      if (o.dead) return; var X = o.x - cx, Y = o.y;
      F.save(); F.globalCompositeOperation = 'lighter'; var gr = F.createRadialGradient(X, Y, 0, X, Y, 12); gr.addColorStop(0, 'rgba(255,255,230,0.95)'); gr.addColorStop(0.35, 'rgba(255,220,140,0.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr; F.beginPath(); F.arc(X, Y, 12, 0, PI * 2); F.fill(); F.restore();
      F.fillStyle = '#5a3a22'; F.fillRect(X - 4, Y + 3, 8, 2); F.fillStyle = '#fff8e0'; F.fillRect(X - 1.5, Y - 1.5, 3, 3);
    });
    // 二人（へさきに、いま動かしている方。ともに、もう一人）
    if (!(Z.state === 'over' && Z.overT >= 40)) {
      var blink = Z.inv > 0 && Z.hurtT <= 0 && Z.state !== 'over' && (Z.inv >> 2) % 2, X0 = Z.x - cx, Y0 = Z.y + 3 + bob;
      if (!blink) {
        if (R.SPR[ow]) R.drawFrame(F, heroFrame(ow, t, false), X0 - 8, Y0, 0.5, 1);
        if (Z.dashT > 0) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who, t, true), X0 - 2, Y0, 0.5, 1); F.globalAlpha = 1; }
        R.drawFrame(F, heroFrame(who, t, true), X0 + 6, Y0, 0.5, 1, Z.hurtT > 10 ? '#ffffff' : null);
      }
      if (Z.atk > 0) {
        var u = 1 - Z.atk / Z.atkLen, P = C.ST[who], sw = Z.atkN ? -1 : 1;
        F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 3 : 2; F.beginPath();
        F.arc(X0 + 6, Y0 - 8, P.reach - 6, -sw * (P.arc - u * P.arc * 2), sw * (0.2 + u * P.arc), sw < 0); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
      }
    }
    // 咲のマンタ（谷の上を飛ぶ）
    var M = Z.manta; manta(F, M.x - cx, M.y, t, 1); putSaki(F, M.x - cx - 1, M.y + 3, 1, t);
    if (Z.rescueT > 0) { F.strokeStyle = 'rgba(184,255,208,' + Math.min(1, Z.rescueT / 30) + ')'; F.lineWidth = 1.5; F.beginPath(); F.ellipse(Z.x - cx, Z.y, 24, 14, 0, 0, PI * 2); F.stroke(); }
    F.restore();
  }

  // ================================================================ 上の層（橋・弾・つぶ）
  function drawHigh() {
    var S = Z.S, cx = Z.cx, t = Z.t + Z.idleT, i;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    Z.bolts.forEach(function (b) { glowOrb(h, b.x - cx, b.y, '#fff4c0', 0.8); });
    Z.fx.forEach(function (p) { if (p.k) return; h.globalAlpha = Math.min(1, p.t / p.T * 1.5); h.fillStyle = p.c; h.fillRect(Math.round(p.x - cx), Math.round(p.y), p.s, p.s); });
    h.globalAlpha = 1;
    if (S.bridge) {      // 瀧見大橋（高い所のアーチ橋。上から見た帯と、水に落ちる影）
      var bx = S.bridge - cx;
      if (bx > -160 && bx < W + 60) {
        h.fillStyle = 'rgba(0,20,24,0.28)'; h.fillRect(bx + 46, 0, 30, H);
        h.fillStyle = 'rgba(190,196,204,0.9)'; h.fillRect(bx, 0, 30, H); h.fillStyle = 'rgba(232,236,240,0.95)'; h.fillRect(bx, 0, 3, H); h.fillRect(bx + 27, 0, 3, H);
        h.fillStyle = 'rgba(120,128,138,0.9)'; for (i = 0; i < H; i += 12) h.fillRect(bx + 3, i, 24, 1);
        h.fillStyle = 'rgba(255,255,255,0.8)'; for (i = 4; i < H; i += 22) h.fillRect(bx + 14, i, 2, 10);
      }
    }
    if (Z.sec === 0 && Z.x < 500) { h.fillStyle = 'rgba(255,255,255,' + clamp(0.5 - Z.x / 900, 0, 0.5) + ')'; h.fillRect(0, 0, clamp(160 - Z.x * 0.5, 0, 160), H); }      // 滝つぼを出た所: うしろに、滝のしぶき
    if (Z.white > 0) { h.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; h.fillRect(0, 0, W, H); }
    if (Z.fade > 0) { h.fillStyle = 'rgba(4,3,12,' + Z.fade + ')'; h.fillRect(0, 0, W, H); }
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, cx = Z.cx, S = Z.S;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, (q.x - cx) * 4, q.y * 4, q.big ? 40 : 30, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
    if (S.bridge && S.bridge - cx > -60 && S.bridge - cx < W + 40) U.T(F, '瀧見大橋', (S.bridge - cx + 15) * 4, 198 * 4, 30, '#ffffff', 'center', U.MIN || U.font, '#120a30', 6);
    Z.chutes.forEach(function (c) { var sx = c.x - cx; if (!c.done && sx > 150 && sx < W - 10) U.T(F, '▶', (sx - 12) * 4, (c.y + 3) * 4, 30, (Z.t >> 3) % 2 ? '#bff6ff' : '#ffffff', 'center', U.font, '#120a30', 5); });
    F.restore();
  }

  // ================================================================ 会話の場面（粗い画面に 1 枚で描く）
  // 滝つぼの場面: 広い断崖を、水が細いすじで伝い落ちる。下に、エメラルドグリーンの滝つぼ
  function sceneFalls(F, SCALE) {
    var t = Z.sceneT, i, x, UP = 52;      // 会話の枠が下を隠すので、絵を上へずらす（人物が枠の上に見えるように）
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#0f7a74'; g.fillRect(0, 0, W, H); g.translate(0, -UP);
    var sky = g.createLinearGradient(0, 0, 0, 60); sky.addColorStop(0, '#9ad0f0'); sky.addColorStop(1, '#d8f0f8'); g.fillStyle = sky; g.fillRect(0, 0, W, 60);
    for (i = 0; i < 30; i++) blob(g, i * 17 - 6, 30 + hash(i * 3) * 14, 13 + hash(i * 7) * 8, i % 3 ? '#2e5c2a' : '#3e7434', 10, i + 3);      // 崖の上の森
    g.fillStyle = '#5a5650'; g.fillRect(0, 44, W, 136);      // 断崖
    for (i = 0; i < 150; i++) { x = hash(i * 13) * W; var y = 46 + hash(i * 13 + 1) * 128, w2 = 8 + hash(i * 13 + 2) * 22, h2 = 6 + hash(i * 13 + 3) * 16; g.fillStyle = ['#4a4642', '#68645c', '#565248', '#74706a'][i % 4]; g.fillRect(x | 0, y | 0, w2 | 0, h2 | 0); g.fillStyle = 'rgba(0,0,0,0.18)'; g.fillRect(x | 0, (y + h2 - 1) | 0, w2 | 0, 1); }
    for (i = 0; i < 26; i++) blob(g, hash(i * 19) * W, 60 + hash(i * 19 + 1) * 100, 4 + hash(i * 19 + 2) * 5, '#3a6030', 8, i + 50);      // 岩についた草
    // 壁面を伝う細い水（伏流水）
    for (i = 0; i < 44; i++) { x = 14 + hash(i * 23) * (W - 28); var y0 = 50 + hash(i * 23 + 1) * 40, len = 60 + hash(i * 23 + 2) * 70; g.fillStyle = 'rgba(235,250,255,' + (0.25 + 0.3 * hash(i * 23 + 3)) + ')'; for (var yy = y0; yy < Math.min(180, y0 + len); yy += 3) g.fillRect((x + Math.sin(yy * 0.07 + i) * 2) | 0, yy, 1, 2 + ((hash(i + (yy | 0) + (t >> 2)) * 2) | 0)); }
    // 本流（右寄りの、太い流れ）
    for (i = 0; i < 46; i++) { x = 318 + hash(i * 5) * 44; g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.45 * hash(i * 5 + 1)) + ')'; var off = (t * (2.2 + hash(i) * 1.5) + hash(i * 9) * 140) % 140; g.fillRect(x | 0, 44 + off, 2, 10 + hash(i * 3) * 14); g.fillRect(x | 0, 44, 1, 136); }
    // 滝つぼ（エメラルドグリーン）
    var pg = g.createLinearGradient(0, 178, 0, 250); pg.addColorStop(0, '#2ac8a8'); pg.addColorStop(0.5, '#1aa890'); pg.addColorStop(1, '#0f7a74'); g.fillStyle = pg; g.fillRect(0, 178, W, 92);
    for (i = 0; i < 30; i++) { g.fillStyle = 'rgba(220,255,245,' + (0.2 + 0.25 * Math.sin(t * 0.05 + i)) + ')'; g.fillRect((hash(i * 7) * W + Math.sin(t * 0.02 + i) * 5) | 0, 184 + hash(i * 7 + 1) * 60, 6 + (i % 3) * 4, 1); }
    g.fillStyle = 'rgba(255,255,255,0.75)'; for (i = 0; i < 26; i++) g.fillRect(304 + hash(i + (t >> 2)) * 72, 176 + hash(i * 3 + (t >> 2)) * 8, 4, 2);      // 落ち口のしぶき
    g.fillStyle = 'rgba(255,255,255,0.25)'; g.beginPath(); g.ellipse(340, 182, 54 + Math.sin(t * 0.05) * 3, 9, 0, 0, PI * 2); g.fill();
    // 手前の岩と、展望所
    for (i = 0; i < 12; i++) blob(g, i * 44 - 10, 262 + hash(i) * 8, 22 + hash(i * 3) * 10, i % 2 ? '#3e3a40' : '#4e4a50', 10, i + 80);
    g.fillStyle = '#7a6a54'; g.fillRect(34, 240, 150, 30); g.fillStyle = '#9a8a70'; g.fillRect(34, 240, 150, 3); g.fillStyle = '#5a4a3a'; for (i = 0; i < 8; i++) g.fillRect(36 + i * 21, 226, 2, 14); g.fillRect(34, 226, 150, 2);
    // 小舟（岸に残された舟）
    hull(g, 236, 250, 46, 15, '#6e4a2a', '#a87a48', -0.05);
    // 隊長の いかだ（合図 raft で、流れ出す）
    var ru = Z.ev.raft ? Math.min(1, (t - Z.ev.raft) / 150) : 0;
    if (ru < 1) { g.globalAlpha = 1 - ru * ru; raft(g, 392 + ru * 120, 222 + ru * 30, t, true); g.globalAlpha = 1; }
    F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, -UP * SCALE); F.imageSmoothingEnabled = false;
    if (ru < 1) { F.globalAlpha = 1 - ru * ru; putK(F, kf('stance', (t >> 4) % 3), 386 + ru * 120, 226 + ru * 30, -1, null); lantern(F, 372 + ru * 120, 196 + ru * 30); F.globalAlpha = 1; }
    R.drawFrame(F, R.frame('kurenai', 'idle', (t >> 4) % 4), 92, 240, 0.5, 1); R.drawFrame(F, R.frame('aoi', 'idle', ((t >> 4) + 2) % 4), 114, 240, 0.5, 1);
    if (Z.ev.manta) { var mu = Math.min(1, (t - Z.ev.manta) / 70), e = mu * mu * (3 - 2 * mu), mx = -30 + e * 190, my = 80 + e * 118 + Math.sin(t * 0.06) * 3; manta(F, mx, my, t, 1.5); putSaki(F, mx - 1, my + 3, 1, t); }
    if (Z.ev.glow) { var gu = Math.min(1, (t - Z.ev.glow) / 30); F.save(); F.globalCompositeOperation = 'lighter'; var gr2 = F.createRadialGradient(104, 224, 0, 104, 224, 26); gr2.addColorStop(0, 'rgba(160,245,255,' + 0.8 * gu + ')'); gr2.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr2; F.beginPath(); F.arc(104, 224, 26, 0, PI * 2); F.fill(); F.restore(); }
    F.restore();
  }
  // 大クスの場面: 川の岸に立つ、大きなクスノキ。うしろに橋、遠くに湾
  function sceneKusu(F, SCALE) {
    var t = Z.sceneT, i, UP = 48;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.fillStyle = '#1c6a84'; g.fillRect(0, 0, W, H); g.translate(0, -UP);
    var sky = g.createLinearGradient(0, 0, 0, 120); sky.addColorStop(0, '#7ab8e8'); sky.addColorStop(1, '#e8f4f0'); g.fillStyle = sky; g.fillRect(0, 0, W, 130);
    g.fillStyle = '#8aa8c0'; g.beginPath(); g.moveTo(250, 118); g.lineTo(330, 92); g.lineTo(380, 104); g.lineTo(430, 84); g.lineTo(480, 100); g.lineTo(480, 120); g.closePath(); g.fill();      // 湾の向こうの山なみ
    g.fillStyle = '#6aa8c8'; g.fillRect(230, 116, 250, 14);      // 湾
    var su = Z.ev.kusu ? (t - Z.ev.kusu) : 0; g.fillStyle = '#2a2430'; g.fillRect(360 + su * 0.05, 114 - su * 0.004, 16, 3); g.fillRect(366 + su * 0.05, 110 - su * 0.004, 5, 4);      // 北へ行く帝国の船
    g.fillStyle = '#5e8a48'; g.fillRect(0, 124, W, 60);      // 向こう岸と土手
    for (i = 0; i < 26; i++) blob(g, i * 20 + 240, 128 + hash(i) * 6, 8 + hash(i * 3) * 5, i % 2 ? '#3a6a30' : '#4a7a3a', 9, i + 20);
    g.fillStyle = '#b0b4ba'; g.fillRect(268, 142, 212, 6); g.fillStyle = '#8a8e94'; g.fillRect(268, 148, 212, 2); for (i = 0; i < 5; i++) { g.fillStyle = '#9a9ea4'; g.fillRect(290 + i * 44, 150, 6, 26); }      // 橋
    var wg = g.createLinearGradient(0, 160, 0, 270); wg.addColorStop(0, '#3aa0b0'); wg.addColorStop(1, '#1c6a84'); g.fillStyle = wg; g.fillRect(0, 164, W, 106);
    for (i = 0; i < 30; i++) { g.fillStyle = 'rgba(220,250,255,' + (0.2 + 0.2 * Math.sin(t * 0.05 + i)) + ')'; g.fillRect((hash(i * 7) * W + t * 0.2) % W | 0, 170 + hash(i * 7 + 1) * 96, 8, 1); }
    g.fillStyle = '#6a9a50'; g.beginPath(); g.moveTo(0, 176); g.lineTo(250, 190); g.lineTo(290, 236); g.lineTo(0, 244); g.closePath(); g.fill(); g.fillStyle = '#c8b88a'; g.beginPath(); g.moveTo(0, 236); g.lineTo(286, 230); g.lineTo(300, 246); g.lineTo(0, 256); g.closePath(); g.fill();      // 手前の岸
    // 大クス（太い幹・広がる枝・こんもりした葉）
    g.fillStyle = 'rgba(0,30,10,0.25)'; g.beginPath(); g.ellipse(140, 226, 96, 10, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#4a3626'; g.beginPath(); g.moveTo(108, 226); g.quadraticCurveTo(122, 190, 112, 150); g.lineTo(168, 150); g.quadraticCurveTo(158, 190, 176, 226); g.closePath(); g.fill();
    g.fillStyle = '#5e4630'; g.fillRect(124, 150, 10, 74); g.fillStyle = '#3a2a1c'; g.fillRect(146, 156, 4, 66); g.fillRect(118, 196, 3, 28);
    g.strokeStyle = '#4a3626'; g.lineWidth = 9; g.lineCap = 'round'; [[124, 154, 70, 110], [140, 150, 140, 90], [156, 154, 214, 112], [132, 152, 100, 86], [150, 152, 184, 84]].forEach(function (q) { g.beginPath(); g.moveTo(q[0], q[1]); g.lineTo(q[2], q[3]); g.stroke(); });
    for (i = 0; i < 46; i++) { var a = hash(i * 11) * PI * 2, rr = Math.sqrt(hash(i * 11 + 1)) * 1, px = 140 + Math.cos(a) * rr * 104, py = 96 + Math.sin(a) * rr * 44 + Math.sin(t * 0.03 + i) * 0.6; blob(g, px, py, 15 + hash(i * 11 + 2) * 9, ['#1e4a22', '#2a5e2a', '#3a7434', '#4a8a40'][i % 4], 10, i + 200); }
    g.fillStyle = '#e8e0c8'; g.fillRect(104, 196, 78, 2); for (i = 0; i < 6; i++) g.fillRect(110 + i * 13, 198, 3, 6);      // 幹のしめ縄ふうの飾りは描かず、木のまわりの低い柵だけ（確かめていない飾りは描かない）
    g.fillStyle = '#5a3a22'; g.fillRect(208, 204, 2, 16); g.fillStyle = '#c8a878'; g.fillRect(198, 196, 22, 12); g.fillStyle = '#3a2a1a'; for (i = 0; i < 3; i++) g.fillRect(201, 199 + i * 3, 16 - i * 3, 1);      // 立て札
    hull(g, 304, 252, 46, 15, '#6e4a2a', '#a87a48', 0.03);
    manta(g, 368, 232 + Math.sin(t * 0.05) * 2, t, 1.6);
    F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, -UP * SCALE); F.imageSmoothingEnabled = false;
    R.drawFrame(F, R.frame('kurenai', 'idle', (t >> 4) % 4), 222, 240, 0.5, -1); R.drawFrame(F, R.frame('aoi', 'idle', ((t >> 4) + 2) % 4), 244, 242, 0.5, -1); putSaki(F, 266, 242, -1, t);
    if (Z.ev.bottle) { var gu = Math.min(1, (t - Z.ev.bottle) / 30); F.save(); F.globalCompositeOperation = 'lighter'; var gr2 = F.createRadialGradient(234, 224, 0, 234, 224, 34); gr2.addColorStop(0, 'rgba(160,245,255,' + 0.85 * gu + ')'); gr2.addColorStop(1, 'rgba(0,0,0,0)'); F.fillStyle = gr2; F.beginPath(); F.arc(234, 224, 34, 0, PI * 2); F.fill(); F.restore(); }
    if (Z.fade > 0) { F.fillStyle = 'rgba(4,3,12,' + Z.fade + ')'; F.fillRect(0, -100, W, H + 200); }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, hh, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, hh + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), hh);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, hh + 2);
  }
  function star(g2, x, y, r) { g2.beginPath(); for (var i = 0; i < 10; i++) { var a = -PI / 2 + i * PI / 5, rr = i % 2 ? r * 0.45 : r; if (i) g2.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); else g2.moveTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); } g2.closePath(); g2.fill(); }
  function bottle(g2, X, Y, v, t, n) {      // 星砂の小びん（第1話と同じ形）
    g2.save(); g2.translate(X, Y);
    if (v > 0.02) { g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(0, 10, 0, 0, 10, 120); gr.addColorStop(0, 'rgba(150,240,255,' + (0.55 * v) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(0, 10, 120, 0, PI * 2); g2.fill(); g2.globalCompositeOperation = 'source-over'; }
    g2.fillStyle = '#8a6a44'; g2.fillRect(-14, -70, 28, 16); g2.fillStyle = '#b08a5a'; g2.fillRect(-14, -70, 28, 4);
    g2.fillStyle = 'rgba(200,240,255,0.22)'; g2.strokeStyle = 'rgba(230,250,255,0.9)'; g2.lineWidth = 4;
    g2.beginPath(); g2.moveTo(-12, -54); g2.lineTo(-12, -38); g2.quadraticCurveTo(-46, -26, -46, 10); g2.quadraticCurveTo(-46, 56, 0, 58); g2.quadraticCurveTo(46, 56, 46, 10); g2.quadraticCurveTo(46, -26, 12, -38); g2.lineTo(12, -54); g2.closePath(); g2.fill(); g2.stroke();
    g2.save(); g2.clip(); g2.fillStyle = '#e8dcc0'; g2.fillRect(-50, 18, 100, 44);
    for (var i = 0; i < 70; i++) { var sx = -40 + hash(i * 3) * 80, sy = 20 + hash(i * 3 + 1) * 36, tw = Math.sin(t * 0.12 + i * 1.7) * 0.5 + 0.5; g2.fillStyle = 'rgba(' + (v > 0.05 && tw * v > 0.25 ? '191,246,255' : '255,250,230') + ',' + (0.4 + 0.6 * tw * Math.max(0.15, v)) + ')'; star(g2, sx, sy, 2.5 + (v > 0.5 ? tw * 1.5 : 0)); }
    if (v > 0.05) { g2.globalCompositeOperation = 'lighter'; g2.fillStyle = 'rgba(122,243,255,' + (0.35 * v) + ')'; g2.fillRect(-50, -40, 100, 100); g2.globalCompositeOperation = 'source-over'; }
    g2.restore(); g2.fillStyle = 'rgba(255,255,255,0.5)'; g2.fillRect(-32, -16, 5, 30); g2.restore();
    for (var k = 0; k < C.KZMAX; k++) { g2.fillStyle = k < n ? '#bff6ff' : 'rgba(255,255,255,0.18)'; star(g2, X - 40 + k * 40, Y + 86, 9); }
  }
  var BTX = 1772, BTY = 880;
  function sakiFace(g2, x, y, w, hh) {
    var D = window.REBELL_SAKI; g2.fillStyle = '#103a6a'; g2.fillRect(x, y, w, hh);
    if (sakiPic && sakiPic.complete && sakiPic.naturalWidth) { g2.drawImage(sakiPic, x, y + (hh - w * 60 / 88) / 2, w, w * 60 / 88); return; }
    if (!D || !sakiImg || !sakiImg.complete || !D.frames || !D.frames.idle) return;
    var f = D.frames.idle[0], sw = Math.min(f[2], 40), sh2 = sw * hh / w; g2.save(); g2.imageSmoothingEnabled = false; g2.drawImage(sakiImg, f[0] + (f[2] - sw) / 2, f[1] + 1, sw, sh2, x, y, w, hh); g2.restore();
  }
  function hud(g2) {
    var U = R.UI, p = G.pl, t = Z.t + Z.idleT, S = Z.S;
    if (G.state === 'talk') { if (Z.ev.glow || Z.ev.bottle) bottle(g2, BTX, BTY, Z.bottle.v, t, Z.kzN); return; }
    // 左上: 二人の顔と、舟の傷み
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 560, 112); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 10, 560, 112);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var on = p.who === k; g2.globalAlpha = on ? 1 : 0.5;
      if (U.drawFace) U.drawFace(g2, k, Z.hp < 30 ? 'damage' : 'normal', 'hud', 28 + n * 76, 22, 66, 46);
      g2.strokeStyle = on ? COL[k] : 'rgba(255,255,255,0.3)'; g2.lineWidth = on ? 3 : 1; g2.strokeRect(28 + n * 76, 22, 66, 46); g2.globalAlpha = 1;
    });
    U.T(g2, (p.who === 'kurenai' ? '紅　大鎌で一刀・岩をくだく' : '蒼　かじが速い・すばやい剣'), 190, 50, 24, COL[p.who], 'left', U.font, '#120a30', 4);
    bar(g2, 32, 84, 270, 18, Z.hp / C.HPMAX, Z.hp < 30 ? '#ff4a5e' : '#5aff8a', Z.hp < 30 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, '舟 ' + Math.ceil(Z.hp), 314, 102, 22, '#ffffff', 'left', U.font, '#120a30', 4);
    U.T(g2, Z.saved ? 'マンタの助け ―' : 'マンタの助け ●', 566, 102, 18, Z.saved ? '#8a86a8' : '#b8ffd0', 'right', U.font, '#120a30', 4);
    // 右上: 区間・進み・荷との間
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1300, 10, 606, 112); g2.strokeStyle = '#bff6ff'; g2.lineWidth = 2; g2.strokeRect(1300, 10, 606, 112);
    U.T(g2, S.name, 1320, 52, 32, '#bff6ff', 'left', U.MIN || U.font, '#120a30', 5);
    U.T(g2, '光のしずく ' + Z.drop, 1890, 52, 24, '#bff6ff', 'right', U.font, '#120a30', 4);
    if (Z.boss) U.T(g2, 'こいで近づいて斬る／囮の灯は小びんで', 1320, 96, 24, '#ffe8a0', 'left', U.font, '#120a30', 4);
    else {
      var pr = clamp(Z.x / S.len, 0, 1), gp = clamp((Z.x + Z.gap) / S.len, 0, 1.05);
      g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1320, 86, 400, 8); g2.fillStyle = '#5aff8a'; g2.fillRect(1320, 86, 400 * pr, 8);
      g2.fillStyle = '#ffffff'; g2.fillRect(1320 + 400 * pr - 3, 78, 6, 24); if (gp <= 1) { g2.fillStyle = '#ffd890'; g2.fillRect(1320 + 400 * gp - 3, 78, 6, 24); }
      var far = Z.gap > 820; U.T(g2, '荷まで ' + Math.round(Z.gap / 5) + ' m', 1890, 100, 24, far ? ((t >> 3) % 2 ? '#ff5a6a' : '#ffffff') : Z.gap < 380 ? '#b8ffd0' : '#ffffff', 'right', U.font, '#120a30', 4);
    }
    // 右下: 星砂の小びん
    bottle(g2, BTX, BTY, Z.bottle.v, t, Z.kzN);
    U.T(g2, '星砂の小びん', BTX, BTY + 128, 22, '#bff6ff', 'center', U.font, '#120a30', 4);
    Z.fx.forEach(function (q) {
      if (q.k !== 'fly') return; var u = 1 - q.t / q.T, e = u * u * (3 - 2 * u), x0 = q.x * 4, y0 = q.y * 4, mx = (x0 + BTX) / 2, my = Math.min(y0, BTY) - 200;
      var X = (1 - e) * (1 - e) * x0 + 2 * (1 - e) * e * mx + e * e * BTX, Y = (1 - e) * (1 - e) * y0 + 2 * (1 - e) * e * my + e * e * (BTY + 10);
      g2.save(); g2.globalCompositeOperation = 'lighter'; var gr = g2.createRadialGradient(X, Y, 0, X, Y, 22); gr.addColorStop(0, 'rgba(255,255,255,0.95)'); gr.addColorStop(0.4, 'rgba(122,243,255,0.6)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g2.fillStyle = gr; g2.beginPath(); g2.arc(X, Y, 22, 0, PI * 2); g2.fill(); g2.restore();
    });
    // 左下: 操作（はじめだけ）
    if (Z.tipT > 0 && !Z.boss) {
      var I = R.input, pad = I.usePad, tch = I.touchOn, rows = pad ? [['かじ', '左スティック ↑↓'], ['こぐ／止める', '→ ／ ←'], ['斬る', 'X'], ['小びんをかざす', 'Y'], ['ひとこぎ', 'B / RT'], ['交代', 'LB / RB']] : tch ? [['かじ', '▲ ▼'], ['こぐ／止める', '▶ ／ ◀'], ['斬る', '斬る'], ['小びんをかざす', 'かざす'], ['ひとこぎ', 'こぐ'], ['交代', '交代']] : [['かじ', '↑ ↓ / W S'], ['こぐ／さおで止める', '→ ／ ←'], ['斬る（流木・樽・小舟）', 'J'], ['小びんをかざす（流れ筋）', 'K'], ['ひとこぎ（急加速）', 'L / Shift'], ['交代', 'Q']];
      g2.globalAlpha = Math.min(1, Z.tipT / 40); g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 760, 500, 26 + rows.length * 38);
      rows.forEach(function (r2, i) { U.T(g2, r2[0], 36, 798 + i * 38, 24, '#ffffff', 'left', U.font, '#120a30', 4); U.T(g2, r2[1], 496, 798 + i * 38, 24, '#bff6ff', 'right', U.font, '#120a30', 4); });
      g2.globalAlpha = 1;
    }
    // 隊長の体力
    var B = Z.boss;
    if (B && B.st !== 'enter' && Z.state !== 'talk') {
      g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(420, 970, 1000, 60);
      U.T(g2, '運び手の隊長', 440, 1010, 28, '#ffd890', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 640, 988, 760, 22, B.hp / B.max, '#ffb04a', '#ffe8a0');
      if (B.shield) U.T(g2, '光の幕', 1020, 1000, 22, '#120a30', 'center', U.font, '#ffe8a0', 4);
    }
    if (Z.banner) {
      var B2 = Z.banner, u2 = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u2 * 8), sl = (1 - Math.min(1, u2 * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 330, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 330, 1920, 4); g2.fillRect(0, 456, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 416, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 448, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    if (Z.speech) {
      var Sp = Z.speech, sa = Math.min(1, Sp.t / 12);
      g2.globalAlpha = sa; g2.fillStyle = 'rgba(18,10,48,0.84)'; g2.fillRect(540, 840, 1040, 110); g2.strokeStyle = COL[Sp.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(540, 840, 1040, 110);
      if (Sp.who === 'hakobi') { if (R.SataDraw) R.SataDraw.face(g2, 556, 852, 120, 86, 'normal', t); } else if (Sp.who === 'saki') sakiFace(g2, 556, 852, 120, 86); else if (U.drawFace) U.drawFace(g2, Sp.who, 'normal', 'hud', 556, 852, 120, 86);
      U.T(g2, NM[Sp.who] || '', 700, 882, 30, COL[Sp.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, Sp.text, 700, 930, Sp.text.length > 24 ? 28 : 32, '#ffffff', 'left', U.font, '#120a30', 5);
      g2.globalAlpha = 1;
    }
    if (Z.state === 'over' && Z.lost) U.T(g2, '荷を、見うしなった……', 960, 520, 56, '#ff9ab0', 'center', U.MIN || U.font, '#120a30', 8);
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.45)'; g2.fillRect(0, 0, 1920, 1080); }
  }

  R.OgawaDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      setup(); Z = R.Ogawa.core.z(); if (!Z || !Z.S) return;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      if (Z.scene === 'falls' && Z.state === 'ready') { sceneFalls(F, SCALE); return; }
      if (Z.scene === 'kusu') { sceneKusu(F, SCALE); return; }
      drawRiver();
      F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
      drawPeople(F, SCALE);
      drawHigh();
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    hud: function (g2) { Z = R.Ogawa.core.z(); if (Z && Z.S) hud(g2); }
  };
})();
