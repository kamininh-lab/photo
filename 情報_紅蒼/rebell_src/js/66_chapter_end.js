// 章の終わりの画面（「第1章 完」「第3章 完」「第4章 完」「第5章 完」「第6章 完」）。2026-12-22 の全体の修正。
//   前は 3 つのファイル（60_hud.js・78_survivor.js・85_uta_draw.js）に分かれていて、第3章と第4章は、丸と四角だけの絵だった。
//   いまは、どれも同じ組み立て: 絵 → 「第◯章　名前　完」 → ひとこと（文は前と同じ）→ その章の話ごとの評価（G.ranks）→ ENTER。
//     第1章 … このみさんの原画と、第4話の成績（前と同じ中身）
//     第3章 … 夜の古仁屋の岸壁。海の向こうに加計呂麻島、空に青い月と紅い月。紅・蒼・ほのか
//     第4章 … 夜明けの百合ヶ浜。星砂の光が、道の島を北へ流れていく。紅・蒼・ひなた
//     第5章 … 朝の志布志の港（2026-12-23）。取り返した光が、枇榔島の沖を南へ帰っていく。岸壁に星砂号。空に、大きな紅い月。紅・蒼・ひなた・咲
//     第6章 … 日の沈んだ甲突川（2027-01-01）。灯のともった岸と石橋。むこう岸の船着き場には、灯が一つだけ。水の上に、四つのかけらがそろった時の輪。紅・蒼
//            2027-01-01 から、第5話「あしたの月」のあとに出す絵（R.END6 が 'tsuki' のとき）。絵は、二人が行ったあとの、桜島の展望所。だれもいない床に、紅い月の光だけが とどいている
//            2027-01-01 から、外伝「白い頁」のあとに出す（R.END6）。絵は、時の道に ひらいたままの本。白い頁に、青い線が一本 引かれていく
//   絵は 480x270 のドット絵（61_paint.js の部品）で、はじめて出すときに 1 度だけ描いておく。動くのは、星・波・光だけ。絵の中身は私の解釈。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, U = R.UI, clamp = R.clamp, PI = Math.PI, OL = '#1a0c40', GOLD = '#ffd36a', RC = { S: '#ffe04a', A: '#ff9a2a', B: '#8dffb0', C: '#7af3ff', D: '#9aa0c8' };
  var lo = null, IMG = {}, BG = {}, P = function () { return R.Paint; };
  function h1(n) { return P().hash(n, 7, 3); }
  function load(k, D) { if (!IMG[k] && D && D.img) { IMG[k] = new Image(); IMG[k].src = D.img; } return IMG[k]; }
  function fade(t, a, n) { return clamp((t - a) / n, 0, 1); }

  // ---------------------------------------------------------------- 話ごとの評価の札
  //   o = { x, y, w 札の幅, h, gap, t はじめてから何コマ目か（左から順に出る） }
  function count(ch) { var C = R.MAP_DEBUG.CH[ch]; return C.GI === undefined ? C.stages.length : C.GI; }      // その章の話の数（外伝のマスは数えない）
  function plates(g, ch, o) {
    var C = R.MAP_DEBUG.CH[ch], S = C.stages, n = count(ch), k;
    for (k = 0; k < n; k++) {
      var u = R.ease(fade(o.t, k * 9, 22)); if (u <= 0) continue;
      var x = o.x + k * (o.w + o.gap), y = o.y + (1 - u) * 30, rk = G.ranks && G.ranks[S[k]], nm = C.INFO[k].name, room = o.w - 104;
      g.save(); g.globalAlpha *= u;
      U.box(g, x, y, o.w, o.h, rk ? GOLD : '#8a7ad0', { fill: 'rgba(14,8,40,.86)' });
      U.T(g, '第' + (k + 1) + '話', x + 20, y + 40, 24, '#c8b8ff', 'left', U.font, OL, 5);
      U.T(g, nm, x + 20, y + o.h - 26, U.fit(g, nm, room, 32, 22), '#ffffff', 'left', U.font, OL, 6);
      U.T(g, rk || '―', x + o.w - 46, y + o.h / 2 + 24, rk ? 68 : 40, rk ? RC[rk] : '#8a82b0', 'center', rk ? U.SERIF : U.font, OL, 8);
      g.restore();
    }
  }
  // 左右がすうっと消える、金の線
  function rule(g, cx, y, w, c) { var gr = g.createLinearGradient(cx - w / 2, 0, cx + w / 2, 0); gr.addColorStop(0, 'rgba(255,211,106,0)'); gr.addColorStop(0.5, c || GOLD); gr.addColorStop(1, 'rgba(255,211,106,0)'); g.fillStyle = gr; g.fillRect(cx - w / 2, y, w, 3); }
  function next(g, s, x, y, px) { if (G.stateT > 120 && (G.t >> 5) % 2 === 0) U.T(g, s, x, y, px, '#ffffff', 'center', U.font, '#3a1470', 8); }

  // ---------------------------------------------------------------- 人物（細かい層。x・y は 480x270 の座標で、足もと）
  function shadow(g, x, y, w) { g.fillStyle = 'rgba(4,6,24,.42)'; g.beginPath(); g.ellipse(x * 4, y * 4, w * 4, w * 1.1, 0, 0, PI * 2); g.fill(); }
  function hero(g, who, x, y, face, t) { if (!R.SPR || !R.SPR[who]) return; var f = R.frame(who, 'idle', (t >> 4) % R.SPR[who].idle.length); shadow(g, x, y, 13); g.imageSmoothingEnabled = false; R.drawFrame(g, f, x * 4, y * 4 + Math.round(Math.sin(t * 0.05 + (who === 'aoi' ? 1.5 : 0)) * 1.2), 2.5, face); }
  function guest(g, k, D, list, x, y, face, t, sc) {
    var im = load(k, D), F = D && D.frames && D.frames[list], f; if (!im || !im.complete || !im.naturalWidth || !F) return;
    f = F[(t >> 4) % F.length]; shadow(g, x, y, 13); g.save(); g.imageSmoothingEnabled = false; g.translate(x * 4, y * 4); g.scale(face * sc, sc); g.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore();
  }

  // 横に長く流れる、うすい雲。up = 光が上から来る（夜）か、下から来る（夜明け）か
  function streak(w, h, pal, seed, up, k) {
    return P().bake(w, h, pal, function (X, Y) {
      var e = 1 - Math.abs(Y - h * 0.5) / (h * 0.5), u = Math.abs(X / w - 0.5) * 2, n = P().fbm(X + seed * 37, Y * 3.4 + seed * 11, 46, 20, seed), v = n * 1.2 + e * 0.5 - 0.78 - (k || 0) - Math.pow(u, 3) * 0.5;
      return v < 0 ? null : clamp(0.2 + v * 1.5 + (up ? 0.5 - Y / h : Y / h - 0.5) * 0.8, 0, 0.99);
    }, 1);
  }
  function glow(g, x, y, r, c, a) { var q = g.createRadialGradient(x, y, 1, x, y, r); q.addColorStop(0, 'rgba(' + c + ',' + a + ')'); q.addColorStop(0.35, 'rgba(' + c + ',' + a * 0.42 + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.globalCompositeOperation = 'lighter'; g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); g.globalCompositeOperation = 'source-over'; }
  function moon(r, pal, seed, k) { var n = r * 2 + 2, c = r + 0.5; return P().bake(n, n, pal, function (X, Y) { var dx = X - c, dy = Y - c, d = Math.sqrt(dx * dx + dy * dy); return d > r ? null : clamp(0.82 - (dx * 0.5 + dy * 0.6) / (r * 2.1) - (P().fbm(X + 40, Y + 20, r * 0.62, r * 0.62, seed) - 0.42) * (k || 1.2), 0, 0.99); }, 1); }

  // ---------------------------------------------------------------- 第3章: 夜の古仁屋
  function night() {
    var c = R.mk(480, 270), g = c.getContext('2d'), Q = P(), x, y, i, HZ = 172;
    Q.sky(g, 480, HZ + 2, ['#02030f', '#050820', '#0a1034', '#101a4a', '#182a62', '#22407c', '#2e5a92'], 5);
    // 青い月（右上。大きい）と、紅い月（左。小さく、遠い）、月の光がとどく所の、うすい雲
    glow(g, 404, 62, 120, '96,164,255', 0.62); glow(g, 98, 56, 52, '255,72,120', 0.5);
    [[250, 96, 190, 15, 11, 0.05], [330, 118, 150, 12, 12, 0], [20, 78, 170, 13, 13, 0.08], [130, 128, 210, 14, 14, 0.03]].forEach(function (q) { g.globalAlpha = 0.62; g.drawImage(streak(q[2], q[3], ['#14265c', '#20397a', '#34569c', '#5a86c4', '#94bce8'], q[4], true, q[5]), q[0], q[1]); }); g.globalAlpha = 1;
    g.drawImage(moon(29, ['#2558b8', '#3a7cdc', '#5aa2f4', '#8cc8ff', '#c4e6ff'], 9), 374, 32); g.drawImage(moon(11, ['#8e1c40', '#c03058', '#e84c74', '#ff7c98', '#ffb0c0'], 21, 0.9), 86, 44);
    // 海の向こうの加計呂麻島（低い山なみ。月あかりで、上の方だけ明るい）
    g.drawImage(Q.peak(480, 40, ['#060a22', '#0a1230', '#0f1c42', '#16284f', '#223a64'], function (X) { return 17 - 9 * Math.sin(X * 0.0125 + 0.5) - 5 * Math.sin(X * 0.031 + 2) - 3 * Math.sin(X * 0.083); }, 31, 300), 0, HZ - 38);
    for (i = 0; i < 7; i++) { x = 40 + Math.round(h1(i * 7 + 1) * 400); g.fillStyle = i % 3 ? '#ffd88a' : '#9fe0ff'; g.fillRect(x, HZ - 3, 1, 1); }      // 島の集落の明かり
    // 海と、青い月の光の道
    Q.water(g, 0, HZ, 480, 98, ['#040a24', '#071534', '#0c2148', '#12305e', '#1c4678', '#2c6498'], 17, 404, '#8cc8ff');
    // 紅い月の光は、ひかえめに
    for (y = 3; y < 34; y += 2) { x = 98 + (Q.hash(y, 5, 2) - 0.5) * (6 + y * 0.5); g.globalAlpha = 0.4 * (1 - y / 44); g.fillStyle = '#ff7a9a'; g.fillRect(x | 0, HZ + y, 2 + (Q.hash(y, 6, 2) * 4 | 0), 1); } g.globalAlpha = 1;
    // 沖に泊まる小さな船
    g.save(); g.translate(-96, 0); g.fillStyle = '#0a1030'; g.fillRect(402, HZ + 5, 26, 4); g.fillRect(405, HZ + 9, 20, 1); g.fillRect(412, HZ, 9, 5); g.fillRect(416, HZ - 9, 1, 9); g.fillStyle = '#34507e'; g.fillRect(402, HZ + 5, 26, 1); g.fillRect(412, HZ, 9, 1); g.fillStyle = '#ffd88a'; g.fillRect(414, HZ + 2, 2, 2); g.fillRect(418, HZ + 2, 2, 2); g.fillStyle = '#ff5a6a'; g.fillRect(416, HZ - 10, 1, 1); g.restore();
    // 岸壁（手前）。上の面と、海に落ちる側面
    var T0 = Q.tex('flat', ['#141c38', '#1c2746', '#263456', '#324368', '#40557c'], { seed: 6 }), S0 = Q.tex('rock', ['#070b1c', '#0c122a', '#131b38', '#1b2748', '#263658'], { seed: 4 });
    Q.put(g, T0, 0, 206, 262, 22, 0, 0); Q.put(g, S0, 0, 228, 262, 42, 0, 0);
    g.fillStyle = '#5c78a6'; g.fillRect(0, 206, 262, 1); g.fillStyle = '#0a1024'; g.fillRect(0, 228, 262, 1); g.fillStyle = '#3a5078'; g.fillRect(0, 227, 262, 1); g.fillStyle = '#070b1c'; g.fillRect(262, 207, 2, 63);
    for (x = 36; x < 262; x += 52) { g.globalAlpha = 0.5; g.fillStyle = '#0a1024'; g.fillRect(x, 207, 1, 20); g.fillRect(x + 20, 229, 1, 41); g.globalAlpha = 1; }
    for (x = 14; x < 250; x += 58) { g.fillStyle = '#05070f'; g.fillRect(x, 232, 9, 26); g.fillStyle = '#1c2236'; g.fillRect(x, 232, 2, 26); g.fillRect(x, 232, 9, 1); }      // 防舷のゴム
    // 係船柱と、もやい綱
    [[232, 206], [96, 206]].forEach(function (q) { g.fillStyle = '#04060f'; g.fillRect(q[0] - 5, q[1] - 8, 12, 9); g.fillStyle = '#26304e'; g.fillRect(q[0] - 3, q[1] - 7, 8, 8); g.fillStyle = '#6a82ae'; g.fillRect(q[0] - 5, q[1] - 9, 12, 2); g.fillStyle = '#3a4a70'; g.fillRect(q[0] - 3, q[1] - 7, 2, 7); });
    g.fillStyle = '#9a8a6a'; for (i = 0; i < 44; i++) g.fillRect(236 + i, 204 + Math.round(26 * Math.pow(i / 44, 1.7)), 1, 1);
    // 明かりの柱（左）
    g.fillStyle = '#060a18'; g.fillRect(33, 118, 5, 88); g.fillStyle = '#34466e'; g.fillRect(33, 118, 1, 88); g.fillStyle = '#060a18'; g.fillRect(30, 202, 11, 5); g.fillRect(34, 114, 20, 4); g.fillStyle = '#34466e'; g.fillRect(34, 114, 20, 1); g.fillStyle = '#1c2746'; g.fillRect(46, 118, 9, 4); g.fillStyle = '#ffe7b0'; g.fillRect(47, 121, 7, 2);
    // 積んだ箱と、浮き玉
    [[4, 188, 24, 18], [8, 172, 18, 16]].forEach(function (q, n) { Q.put(g, Q.tex('flat', ['#2a2030', '#3c2e3c', '#54404a', '#6e5658', '#8a7068'], { seed: 9 }), q[0], q[1], q[2], q[3], n * 30, 0); g.fillStyle = '#17101e'; g.fillRect(q[0], q[1] + q[3] - 1, q[2], 1); g.fillRect(q[0], q[1], 1, q[3]); g.fillRect(q[0] + q[2] - 1, q[1], 1, q[3]); g.fillStyle = '#a88a78'; g.fillRect(q[0], q[1], q[2], 1); g.fillStyle = '#17101e'; g.fillRect(q[0] + (q[2] >> 1), q[1], 1, q[3]); });
    [[62, 201, 5, '#e0584a'], [72, 203, 4, '#e8a03a']].forEach(function (q) { g.fillStyle = '#0a0a16'; Q.disc(g, q[0], q[1], q[2] + 1); g.fillStyle = q[3]; Q.disc(g, q[0], q[1], q[2]); g.fillStyle = '#ffffff'; g.globalAlpha = 0.6; g.fillRect(q[0] + 1, q[1] - 3, 2, 1); g.globalAlpha = 1; });
    return c;
  }
  function nightLive(g, t) {
    var i, x, y, a;
    for (i = 0; i < 90; i++) { x = Math.floor(h1(i * 3 + 1) * 480); y = Math.floor(Math.pow(h1(i * 3 + 2), 1.4) * 108); if (Math.hypot(x - 404, y - 62) < 46 || Math.hypot(x - 98, y - 56) < 20) continue; a = 0.35 + 0.5 * h1(i * 3 + 3) + 0.25 * Math.sin(t * 0.05 + i * 2.1); g.globalAlpha = clamp(a, 0.1, 1); g.fillStyle = i % 7 === 0 ? '#ffd0dc' : i % 3 ? '#dce8ff' : '#a8c8ff'; g.fillRect(x, y, 1, 1); if (i % 11 === 0) { g.globalAlpha *= 0.4; g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
    for (i = 0; i < 46; i++) { y = 174 + Math.floor(Math.pow(h1(i + 200), 0.8) * 92); x = 404 + (h1(i + 300) - 0.5) * (14 + (y - 172) * 1.7) + Math.sin(t * 0.03 + i) * 3; if (x < 264 && y > 204) continue; a = Math.sin(t * 0.045 + i * 1.7); if (a < 0) continue; g.globalAlpha = 0.75 * a; g.fillStyle = '#e8f6ff'; g.fillRect(Math.round(x), y, 2 + (i % 4), 1); }      // 光の道のまたたき
    for (i = 0; i < 26; i++) { y = 180 + Math.floor(h1(i + 400) * 86); x = (h1(i + 500) * 520 + t * 0.06 * (1 + h1(i))) % 500 - 10; if (x < 264 && y > 204) continue; g.globalAlpha = 0.16 + 0.12 * Math.sin(t * 0.04 + i * 2); g.fillStyle = '#6a9cd0'; g.fillRect(Math.round(x), y, 7 + (i % 5) * 2, 1); }
    a = 0.8 + 0.2 * Math.sin(t * 0.11) * Math.sin(t * 0.037); g.globalCompositeOperation = 'lighter';      // 柱の明かり（下へ広がる）
    [[34, 0.05], [26, 0.07], [16, 0.1]].forEach(function (q) { g.globalAlpha = q[1] * a; g.fillStyle = '#ffcf80'; g.beginPath(); g.moveTo(47, 123); g.lineTo(54, 123); g.lineTo(54 + q[0], 206); g.lineTo(47 - q[0], 206); g.closePath(); g.fill(); });
    [[34, 9, 0.12], [24, 6, 0.12], [13, 3.4, 0.14]].forEach(function (q) { g.globalAlpha = q[2] * a; g.beginPath(); g.ellipse(51, 215, q[0], q[1], 0, 0, PI * 2); g.fill(); }); g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- 第4章: 夜明けの百合ヶ浜
  function dawn() {
    var c = R.mk(480, 270), g = c.getContext('2d'), Q = P(), i, x, y, HZ = 156;
    Q.sky(g, 480, HZ + 2, ['#0c1444', '#18235e', '#2c3478', '#4a4690', '#74589c', '#a86c9a', '#dc8690', '#ffa884', '#ffcf94'], 8);
    // 朝の空に残る、青い月と紅い月。水平線の下の太陽に、下から照らされた雲
    glow(g, 404, 58, 86, '150,190,255', 0.34);
    g.globalAlpha = 0.92; g.drawImage(moon(25, ['#4a78cc', '#6c9ce4', '#94c0f6', '#c0dcff', '#e8f4ff'], 9), 378, 32); g.globalAlpha = 0.85; g.drawImage(moon(9, ['#8a3a74', '#b04a7c', '#d26488', '#ee8a9c'], 21, 0.9), 88, 38); g.globalAlpha = 1;
    [[-20, 88, 250, 18, 21, 0.02, 0.85], [210, 104, 290, 20, 22, 0, 0.9], [60, 122, 230, 13, 23, 0, 0.95], [300, 132, 200, 11, 24, 0, 0.95], [120, 66, 220, 14, 25, 0.1, 0.5], [330, 76, 170, 12, 26, 0.08, 0.5]].forEach(function (q) { g.globalAlpha = q[6]; g.drawImage(streak(q[2], q[3], q[1] < 80 ? ['#2e3478', '#46488e', '#6a5c9e', '#9474ac'] : ['#5a4a90', '#8a5e9c', '#c87a94', '#ff9e8c', '#ffd0a0'], q[4], false, q[5]), q[0], q[1]); }); g.globalAlpha = 1;
    // 北の海の先に、道の島（遠い島かげ）
    [[92, 74, 15, 41, '#6a5a9a', 0.6], [30, 52, 10, 42, '#7a68a4', 0.42], [176, 40, 7, 43, '#8a78ae', 0.32]].forEach(function (q) { g.globalAlpha = q[5]; g.drawImage(Q.peak(q[1], q[2] + 2, ['#3c3a7a', '#4a4486', '#5a5092', q[4]], function (X) { var u = X / q[1]; return q[2] * (1 - Math.pow(Math.sin(u * PI), 0.8)) + Math.sin(X * 0.4) * 0.8; }, q[3]), q[0], HZ - q[2]); }); g.globalAlpha = 1;
    // 海: 沖は青、浜のまわりは浅い緑
    Q.water(g, 0, HZ, 480, 114, ['#123668', '#1a4c86', '#2668a0', '#3a8ab4', '#60b0c4', '#96d4d2'], 19);
    g.fillStyle = '#ffcf9c'; for (y = 1; y < 20; y++) for (i = 0; i < 9; i++) { x = Q.hash(y, i, 6) * 480; g.globalAlpha = 0.5 * (1 - y / 22) * Q.hash(y, i, 8); g.fillRect(x | 0, HZ + y, 3 + (Q.hash(y, i, 9) * 9 | 0), 1); } g.globalAlpha = 1;      // 朝やけの映り
    function bank(q, gx, gy) {      // 砂の浜の形（三日月。gx・gy = 外へ広げる量）
      q.beginPath(); q.moveTo(64 - gx, 236 + gy * 0.4); q.bezierCurveTo(120 - gx * 0.7, 196 - gy, 214, 186 - gy, 268, 190 - gy); q.bezierCurveTo(340, 194 - gy, 402 + gx * 0.7, 204 - gy * 0.8, 436 + gx, 226 + gy * 0.3); q.bezierCurveTo(400 + gx * 0.5, 240 + gy, 330, 250 + gy, 262, 252 + gy); q.bezierCurveTo(186, 254 + gy, 108 - gx * 0.4, 252 + gy, 64 - gx, 236 + gy * 0.4); q.closePath(); q.fill();
    }
    var SH1 = Q.tex('flat', ['#3a94b4', '#4caac0', '#62bec8', '#7cd0d0', '#98e0d8'], { seed: 12 }), SH2 = Q.tex('flat', ['#7cd0d0', '#94dcd6', '#aee8de', '#c8f2e8', '#dcf8f0'], { seed: 13 }), SD = Q.tex('sand', ['#c8b48c', '#dcc8a0', '#ecdcb8', '#f8eed2', '#fffaea'], { seed: 2 });
    Q.inShape(g, SH1, 480, 270, function (q) { bank(q, 34, 13); }, 5); Q.inShape(g, SH2, 480, 270, function (q) { bank(q, 13, 5); }, 3);
    Q.inShape(g, SD, 480, 270, function (q) { bank(q, 0, 0); }, 2);
    g.globalAlpha = 0.5; Q.inShape(g, Q.tex('sand', ['#a8906c', '#b8a27c', '#c8b48c', '#d8c69e', '#e4d4b0'], { seed: 5 }), 480, 270, function (q) { q.beginPath(); q.moveTo(84, 238); q.bezierCurveTo(170, 250, 330, 248, 424, 229); q.bezierCurveTo(380, 244, 320, 250, 262, 252); q.bezierCurveTo(186, 254, 118, 250, 84, 238); q.fill(); }, 2); g.globalAlpha = 1;      // 手前の、ぬれた砂
    for (i = 0; i < 70; i++) { x = 100 + h1(i + 60) * 300; y = 200 + h1(i + 160) * 44; g.fillStyle = i % 2 ? '#b8a07a' : '#ffffff'; g.globalAlpha = 0.6; if (g.getImageData(x | 0, y | 0, 1, 1).data[0] > 200) g.fillRect(x | 0, y | 0, 1 + (i % 3 === 0 ? 1 : 0), 1); } g.globalAlpha = 1;      // 貝がらや、砂の模様
    return c;
  }
  // 光の流れ（浜 → 北の島）。u = 0（浜）〜 1（遠く）
  function way(u) { var v = 1 - u; return [v * v * v * 250 + 3 * v * v * u * 330 + 3 * v * u * u * 60 + u * u * u * 128, v * v * v * 214 + 3 * v * v * u * 120 + 3 * v * u * u * 128 + u * u * u * 146]; }
  function dawnLive(g, t) {
    var i, x, y, a, p, u;
    for (i = 0; i < 40; i++) { x = Math.floor(h1(i * 3 + 1) * 480); y = Math.floor(h1(i * 3 + 2) * 70); if (Math.hypot(x - 404, y - 58) < 30) continue; g.globalAlpha = clamp((0.6 - y / 130) * (0.6 + 0.4 * Math.sin(t * 0.05 + i * 2)), 0, 1); g.fillStyle = '#e8ecff'; g.fillRect(x, y, 1, 1); }
    for (i = 0; i < 44; i++) { y = 158 + Math.floor(Math.pow(h1(i + 200), 1.3) * 108); x = h1(i + 300) * 480 + Math.sin(t * 0.02 + i) * 4; if (y > 184 && x > 50 && x < 450) continue; a = Math.sin(t * 0.05 + i * 1.9); if (a < 0.1) continue; g.globalAlpha = 0.7 * a; g.fillStyle = y < 176 ? '#ffe2bc' : '#dffaf4'; g.fillRect(Math.round(x), y, 2 + (i % 4), 1); }
    // 波うちぎわ（寄せて、返す）
    var w = Math.sin(t * 0.024) * 1.6; g.fillStyle = '#ffffff';
    for (x = 70; x < 432; x += 1) { u = (x - 64) / 372; y = 236 - 46 * Math.pow(Math.sin(Math.min(1, u * 1.02) * PI * 0.5 + (u > 0.55 ? (u - 0.55) * 1.1 : 0)), 0.7); if (P().hash(x >> 2, 3, 4) < 0.3) continue; g.globalAlpha = 0.5 + 0.3 * Math.sin(x * 0.2 + t * 0.03); g.fillRect(x, Math.round(y - 2 + w + Math.sin(x * 0.09) * 1.2), 1, 1); }
    // 星砂のきらめき
    for (i = 0; i < 34; i++) { a = Math.sin(t * 0.06 + i * 2.6); if (a < 0.35) continue; x = Math.round(118 + h1(i + 60) * 270); y = Math.round(203 + h1(i + 90) * 40); g.globalAlpha = (a - 0.35) * 1.5; g.fillStyle = i % 3 ? '#fff6c0' : '#bff4ff'; g.fillRect(x, y, 1, 1); if (a > 0.8) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
    // 光が、道の島を北へ流れていく
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 60; i++) { p = way(i / 60); g.globalAlpha = 0.1 * Math.sin(i / 60 * PI); g.fillStyle = '#9fe4ff'; var gw = Math.round(9 * (1 - i / 80)); g.fillRect(Math.round(p[0] - gw / 2), Math.round(p[1] - gw / 3), gw, Math.max(1, Math.round(gw * 0.66))); }
    for (i = 0; i < 150; i++) { u = (i / 150 + t * 0.0016) % 1; p = way(u); a = Math.min(1, Math.sin(u * PI) * 1.5) * (0.55 + 0.45 * Math.sin(t * 0.08 + i)); var z = 1 - u * 0.75, ox = (h1(i + 700) - 0.5) * 18 * z, oy = (h1(i + 800) - 0.5) * 10 * z; g.globalAlpha = Math.max(0.12, a); g.fillStyle = i % 4 === 0 ? '#ffffff' : i % 2 ? '#7cdcff' : '#c8f4ff'; x = Math.round(p[0] + ox); y = Math.round(p[1] + oy); g.fillRect(x, y, z > 0.5 ? 2 : 1, z > 0.5 ? 2 : 1); if (i % 8 === 0 && a > 0.5) { g.globalAlpha *= 0.45; g.fillRect(x - 2, y, 6, 1); g.fillRect(x, y - 2, 1, 6); } }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- 第5章: 朝の志布志の港
  function harbor() {
    var c = R.mk(480, 270), g = c.getContext('2d'), Q = P(), i, x, y, HZ = 152;
    Q.sky(g, 480, HZ + 2, ['#16265e', '#243c7c', '#3c5a9a', '#6478b2', '#9690c0', '#cca2bc', '#f0b2ac', '#ffcc9e', '#ffe2b0'], 14);
    // 紅い月（右上。大きい。ふちの青は、もう うすい）と、小さな青い月（左）。朝日は、左の水平線の下から
    glow(g, 392, 60, 104, '255,96,110', 0.42); glow(g, 60, 152, 170, '255,214,150', 0.5);
    g.globalAlpha = 0.95; g.drawImage(moon(33, ['#8a2444', '#b23854', '#d45866', '#ec8480', '#ffb4a2'], 27, 1.5), 358, 26);
    g.globalAlpha = 0.42; g.fillStyle = '#a8dcff'; for (i = 0; i < 230; i++) { y = i / 230 * PI * 2; if (Q.hash(i, 4, 7) < 0.36) continue; g.fillRect(Math.round(392 + Math.cos(y) * 34.4), Math.round(60 + Math.sin(y) * 34.4), 1, 1); }
    g.globalAlpha = 0.8; g.drawImage(moon(8, ['#6a94d8', '#8cb4ea', '#b2d4fa', '#dcecff'], 9, 0.8), 74, 30); g.globalAlpha = 1;
    [[-30, 74, 230, 17, 31, 0.03, 0.9], [150, 96, 250, 16, 32, 0, 0.92], [300, 118, 220, 13, 33, 0, 0.95], [40, 120, 210, 11, 34, 0, 0.95], [250, 44, 170, 12, 35, 0.11, 0.5]].forEach(function (q) { g.globalAlpha = q[6]; g.drawImage(streak(q[2], q[3], q[1] < 90 ? ['#4a5a9a', '#7478ae', '#a894be', '#e0b0b8', '#ffd2b4'] : ['#a07cae', '#cc94ae', '#f0b0a6', '#ffceA2', '#fff0c8'], q[4], false, q[5]), q[0], q[1]); }); g.globalAlpha = 1;
    // 湾の両がわの山（左 = 都井岬のほう、右 = 肝属の山なみ）
    g.globalAlpha = 0.72; g.drawImage(Q.peak(170, 22, ['#5a5a94', '#6e689e', '#8a7aa8', '#a88eb0'], function (X) { return 6 + X * 0.085 + 3 * Math.sin(X * 0.06) + 1.4 * Math.sin(X * 0.21); }, 52, 0), 0, HZ - 21);
    g.globalAlpha = 0.86; g.drawImage(Q.peak(232, 44, ['#3a4682', '#4a5490', '#62669e', '#8078aa'], function (X) { return 38 - X * 0.115 - 6 * Math.sin(X * 0.034 + 0.6) - 3 * Math.sin(X * 0.11) - 1.2 * Math.sin(X * 0.31); }, 51, 230), 248, HZ - 43); g.globalAlpha = 1;
    Q.water(g, 0, HZ, 480, 118, ['#16386e', '#1f4c86', '#2e689e', '#4a8ab4', '#7cb2c8', '#c2d8d2'], 23, 62, '#ffe0a8');
    g.fillStyle = '#ffd4a4'; for (y = 1; y < 24; y++) for (i = 0; i < 10; i++) { x = Q.hash(y, i, 16) * 480; g.globalAlpha = 0.5 * (1 - y / 26) * Q.hash(y, i, 18) * (1.2 - x / 520); g.fillRect(x | 0, HZ + y, 3 + (Q.hash(y, i, 19) * 9 | 0), 1); }
    for (y = 4; y < 60; y += 2) { x = 392 + (Q.hash(y, 5, 12) - 0.5) * (18 + y * 0.6); g.globalAlpha = 0.34 * (1 - y / 70); g.fillStyle = '#ff9a9c'; g.fillRect(x | 0, HZ + y, 3 + (Q.hash(y, 6, 12) * 6 | 0), 1); } g.globalAlpha = 1;      // 海に映る、紅い月
    // 枇榔島（ビロウの林におおわれた、低い島）と、白い波
    Q.inShape(g, Q.tex('leaf', ['#122a3c', '#1c4048', '#2c5a52', '#477a5e', '#74a072'], { seed: 3, r: 5, n: 1500 }), 480, 270, function (q) { q.beginPath(); q.moveTo(196, 160); q.bezierCurveTo(204, 148, 214, 143, 226, 140); q.bezierCurveTo(238, 134, 252, 137, 260, 143); q.bezierCurveTo(272, 147, 284, 152, 290, 160); q.closePath(); q.fill(); }, 2);
    g.fillStyle = '#1a2c3c'; g.fillRect(194, 159, 98, 2); g.fillStyle = '#c8b494'; g.fillRect(200, 160, 40, 1); g.fillStyle = '#ffffff'; for (x = 190; x < 296; x += 2) if (Q.hash(x, 2, 5) > 0.35) { g.globalAlpha = 0.6; g.fillRect(x, 161 + (Q.hash(x, 3, 5) > 0.6 ? 1 : 0), 2, 1); } g.globalAlpha = 1;
    for (i = 0; i < 9; i++) { x = 210 + i * 8 + Math.round(h1(i + 31) * 5); y = 141 + Math.round(Math.abs(i - 4) * 1.6); g.fillStyle = '#1c3a40'; g.fillRect(x, y - 4, 1, 5); g.fillStyle = '#5c8c66'; g.fillRect(x - 2, y - 5, 5, 1); g.fillRect(x - 1, y - 6, 3, 1); }
    // 沖へ出ていく、大きなフェリー
    g.save(); g.translate(8, 0); g.fillStyle = '#24406e'; g.fillRect(118, 156, 50, 5); g.fillRect(121, 161, 44, 1); g.fillStyle = '#f2f4fa'; g.fillRect(117, 152, 52, 5); g.fillRect(124, 147, 38, 5); g.fillRect(130, 143, 22, 4); g.fillStyle = '#c8d0e4'; g.fillRect(117, 156, 52, 1); g.fillRect(124, 151, 38, 1); g.fillStyle = '#4a628e'; for (x = 127; x < 160; x += 3) g.fillRect(x, 149, 1, 1); for (x = 121; x < 166; x += 3) g.fillRect(x, 154, 1, 1); g.fillStyle = '#e4a04a'; g.fillRect(140, 138, 6, 5); g.fillStyle = '#24406e'; g.fillRect(140, 138, 6, 1); g.fillStyle = '#ffffff'; g.globalAlpha = 0.7; g.fillRect(112, 162, 60, 1); g.fillRect(170, 161, 12, 1); g.restore(); g.globalAlpha = 1;
    // 岸壁（手前の左）
    var T0 = Q.tex('flat', ['#5a5872', '#746e84', '#908796', '#b0a4a8', '#d2c2ba'], { seed: 6 }), S0 = Q.tex('rock', ['#1c2442', '#283254', '#384466', '#4e5a7a', '#6a7490'], { seed: 4 });
    Q.put(g, T0, 0, 206, 276, 22, 0, 0); Q.put(g, S0, 0, 228, 276, 42, 0, 0);
    g.fillStyle = '#f4e4d0'; g.fillRect(0, 206, 276, 1); g.fillStyle = '#2a3050'; g.fillRect(0, 228, 276, 1); g.fillStyle = '#e8d4c0'; g.globalAlpha = 0.5; g.fillRect(0, 227, 276, 1); g.globalAlpha = 1; g.fillStyle = '#1c2442'; g.fillRect(276, 207, 2, 63);
    for (x = 30; x < 276; x += 52) { g.globalAlpha = 0.45; g.fillStyle = '#3a3a58'; g.fillRect(x, 207, 1, 20); g.fillRect(x + 20, 229, 1, 41); g.globalAlpha = 1; }
    for (x = 14; x < 262; x += 58) { g.fillStyle = '#0c1024'; g.fillRect(x, 232, 9, 26); g.fillStyle = '#343c58'; g.fillRect(x, 232, 2, 26); g.fillRect(x, 232, 9, 1); }
    [[258, 206], [110, 206]].forEach(function (q) { g.fillStyle = '#1a1e36'; g.fillRect(q[0] - 5, q[1] - 8, 12, 9); g.fillStyle = '#4a5474'; g.fillRect(q[0] - 3, q[1] - 7, 8, 8); g.fillStyle = '#f0c8a8'; g.fillRect(q[0] - 5, q[1] - 9, 12, 2); g.fillStyle = '#8a86a0'; g.fillRect(q[0] - 3, q[1] - 7, 2, 7); });
    // 大漁旗のさお（左）と、積んだ箱・浮き玉
    g.fillStyle = '#4a3a34'; g.fillRect(24, 96, 3, 110); g.fillStyle = '#b08a68'; g.fillRect(24, 96, 1, 110); g.fillStyle = '#241c24'; g.fillRect(21, 202, 9, 5);
    [[2, 188, 22, 18], [34, 191, 20, 15]].forEach(function (q, n) { Q.put(g, Q.tex('flat', ['#3a4a7a', '#4c6296', '#647cae', '#86a0c4', '#aec4da'], { seed: 9 }), q[0], q[1], q[2], q[3], n * 30, 0); g.fillStyle = '#1e2848'; g.fillRect(q[0], q[1] + q[3] - 1, q[2], 1); g.fillRect(q[0] + q[2] - 1, q[1], 1, q[3]); g.fillRect(q[0], q[1] + (q[3] >> 1), q[2], 1); g.fillStyle = '#dce8f4'; g.fillRect(q[0], q[1], q[2], 1); });
    [[62, 201, 5, '#e0584a'], [72, 203, 4, '#f0a83c']].forEach(function (q) { g.fillStyle = '#2a2038'; Q.disc(g, q[0], q[1], q[2] + 1); g.fillStyle = q[3]; Q.disc(g, q[0], q[1], q[2]); g.fillStyle = '#ffffff'; g.globalAlpha = 0.6; g.fillRect(q[0] + 1, q[1] - 3, 2, 1); g.globalAlpha = 1; });
    return c;
  }
  // 大漁旗: 上は朝やけの紅、下は波の蒼、まん中に ハイビスカス（星砂号のしるしと同じ花）
  var FLAG = null;
  function flag() {
    return P().bake(64, 34, ['#a82a4a', '#e2506a', '#ff8a8e', '#ffc49a', '#fff2d4', '#8cd0ff', '#4a9ce8', '#2a6cc0', '#1c3f86'], function (X, Y) {
      var dx = X - 32, dy = Y - 16, r = Math.sqrt(dx * dx + dy * dy), an = Math.atan2(dy, dx), pt = 6.4 + 3.6 * Math.cos(an * 5 + PI / 2), w = 21 + 2.6 * Math.sin(X * 0.42), w2 = 27 + 2 * Math.sin(X * 0.42 + 2.2);
      if (Y < 1 || Y > 32 || X > 62) return 4 / 8; if (r < 1.9) return 3 / 8; if (r < pt) return r > pt - 1.3 ? 0 : (r < 3.4 ? 0 : 1 / 8); if (r < pt + 1.6) return 4 / 8;
      if (Y > w) return Math.abs(Y - w) < 1.1 ? 4 / 8 : Math.abs(Y - w2) < 0.9 ? 5 / 8 : Y > w2 ? 7 / 8 : 6 / 8;
      return Y < 4 ? 1 / 8 : (Math.floor((X + Y * 0.6) / 9) % 2 ? 2 / 8 : 3 / 8);
    }, 0);
  }
  // 光の流れ（岸壁と船のあいだ → 枇榔島の横 → 南の水平線）
  function home(u) { var v = 1 - u; return [v * v * v * 306 + 3 * v * v * u * 282 + 3 * v * u * u * 366 + u * u * u * 318, v * v * v * 236 + 3 * v * v * u * 196 + 3 * v * u * u * 176 + u * u * u * 153]; }
  function harborLive(g, t) {
    var i, x, y, a, p, u, z;
    for (i = 0; i < 26; i++) { x = Math.floor(h1(i * 3 + 7) * 480); y = Math.floor(h1(i * 3 + 8) * 52); if (Math.hypot(x - 392, y - 60) < 42) continue; g.globalAlpha = clamp((0.5 - y / 110) * (0.6 + 0.4 * Math.sin(t * 0.05 + i * 2)), 0, 1); g.fillStyle = '#eef0ff'; g.fillRect(x, y, 1, 1); }
    for (i = 0; i < 52; i++) { y = 155 + Math.floor(Math.pow(h1(i + 200), 1.2) * 112); x = h1(i + 300) * 480 + Math.sin(t * 0.02 + i) * 4; if (y > 203 && x < 284) continue; a = Math.sin(t * 0.05 + i * 1.9); if (a < 0.1) continue; g.globalAlpha = 0.7 * a; g.fillStyle = x < 170 ? '#fff0c8' : '#e4f4ff'; g.fillRect(Math.round(x), y, 2 + i % 4, 1); }
    // 帰っていく光: 海の上を、南へ
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 70; i++) { u = i / 70; p = home(u); z = 1 - u * 0.86; g.globalAlpha = 0.11 * Math.pow(Math.sin(u * PI), 0.6); g.fillStyle = '#7cc8ff'; var gw = Math.round(34 * z); g.fillRect(Math.round(p[0] - gw / 2), Math.round(p[1] - 2 * z), gw, Math.max(1, Math.round(5 * z))); }
    for (i = 0; i < 190; i++) { u = (i / 190 + t * 0.0013) % 1; p = home(u); z = 1 - u * 0.86; a = Math.min(1, Math.sin(u * PI) * 1.6) * (0.5 + 0.5 * Math.sin(t * 0.08 + i * 1.7)); g.globalAlpha = Math.max(0.1, a); g.fillStyle = i % 4 === 0 ? '#ffffff' : i % 2 ? '#8ad4ff' : '#c4ecff'; g.fillRect(Math.round(p[0] + (h1(i + 700) - 0.5) * 44 * z), Math.round(p[1] + (h1(i + 800) - 0.5) * 9 * z - 2 * z), z > 0.62 ? 2 : 1, 1); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    // 海鳥
    for (i = 0; i < 5; i++) { x = (h1(i + 40) * 520 + t * (0.13 + i * 0.02)) % 540 - 30; y = 84 + h1(i + 50) * 44 + Math.sin(t * 0.03 + i * 2) * 3; a = Math.sin(t * 0.16 + i * 1.3) > 0 ? 1 : 0; g.fillStyle = '#ffffff'; g.fillRect(Math.round(x), Math.round(y), 2, 1); g.fillRect(Math.round(x) - 2, Math.round(y) - a, 2, 1); g.fillRect(Math.round(x) + 2, Math.round(y) - a, 2, 1); }
    // 大漁旗（紅と蒼の 2 色。風にゆれる）
    if (!FLAG) FLAG = flag();
    for (x = 0; x < 64; x++) { y = 96 + Math.round(Math.sin(x * 0.17 - t * 0.075) * (0.6 + x * 0.045)); a = Math.cos(x * 0.17 - t * 0.075); g.drawImage(FLAG, x, 0, 1, 34, 27 + x, y, 1, 34); g.fillStyle = a > 0 ? 'rgba(255,250,230,' + (a * 0.2).toFixed(2) + ')' : 'rgba(30,10,50,' + (-a * 0.26).toFixed(2) + ')'; g.fillRect(27 + x, y, 1, 34); }
    // 星砂号（波に、ゆっくりゆれる）と、水にうつる影
    var D = window.REBELL_HOSHIZUNA, im = D && load('hoshizuna', D.harbor); if (!im || !im.complete || !im.naturalWidth) return;
    y = 172 + Math.round(Math.sin(t * 0.03) * 1.2); x = 332; g.imageSmoothingEnabled = false;      // 下の札（y 225 から）に、かくれない高さ
    g.save(); g.globalAlpha = 0.3; g.translate(x, y + 82); g.scale(1, -0.72); g.drawImage(im, 0, 0); g.restore();
    g.fillStyle = 'rgba(14,30,66,.34)'; g.beginPath(); g.ellipse(x + 72, y + 42, 56, 5, 0, 0, PI * 2); g.fill(); g.drawImage(im, x, y);
    g.fillStyle = '#ffffff'; for (i = 0; i < 22; i++) { a = Math.sin(t * 0.05 + i * 2.2); if (a < 0) continue; g.globalAlpha = 0.6 * a; g.fillRect(Math.round(x + 18 + i * 5 + Math.sin(t * 0.02 + i) * 2), y + 43 + (i * 7) % 5, 4, 1); } g.globalAlpha = 1;
    g.fillStyle = '#e8dcc4'; for (i = 0; i < 50; i++) g.fillRect(262 + Math.round(i * 1.9), 198 + Math.round(9 * Math.sin(i / 50 * PI * 0.9)), 2, 1);      // もやい綱
  }

  // ---------------------------------------------------------------- 第6章: 日の沈んだ甲突川
  function kawa() {
    var c = R.mk(480, 270), g = c.getContext('2d'), Q = P(), i, j, x, y, w, h, n, HZ = 158;
    Q.sky(g, 480, 132, ['#0c1238', '#141a4c', '#222460', '#383072', '#563e82', '#7c4c88', '#a8607e', '#d07c70'], 21);
    glow(g, 96, 124, 150, '255,150,110', 0.34);      // 川かみの空に、夕やけの なごり
    [[-20, 78, 220, 17, 61, 0.03, 0.8], [180, 92, 210, 13, 62, 0.02, 0.7], [330, 70, 190, 16, 63, 0.06, 0.65], [60, 104, 200, 10, 64, 0, 0.9]].forEach(function (q) { g.globalAlpha = q[6]; g.drawImage(streak(q[2], q[3], ['#3a2f72', '#5c4084', '#8a548c', '#c0708a', '#f0a090'], q[4], false, q[5]), q[0], q[1]); }); g.globalAlpha = 1;
    g.drawImage(Q.peak(480, 34, ['#1c1a4c', '#241f56', '#2e2662', '#3c2f6e'], function (X) { return 20 - 8 * Math.sin(X * 0.011 + 0.4) - 4 * Math.sin(X * 0.034 + 1) - 2 * Math.sin(X * 0.09); }, 71, 60), 0, 104);
    // 川かみ（左）の石橋。三つの丸い口
    var ST = Q.tex('rock', ['#2c2a56', '#3a3566', '#4c4476', '#645686', '#7e6a92'], { seed: 8 });
    Q.inShape(g, ST, 480, 270, function (q) { q.beginPath(); q.moveTo(0, 124); q.quadraticCurveTo(66, 112, 146, 126); q.lineTo(146, 160); q.lineTo(0, 160); q.closePath(); q.fill(); }, 1);
    for (i = 0; i < 3; i++) { x = 24 + i * 47; for (y = 0; y < 24; y++) { w = Math.round(Math.sqrt(Math.max(0, 17 * 17 - Math.pow(Math.max(0, 17 - y), 2)))); g.fillStyle = y < 8 ? '#5a3a72' : '#3a2c66'; g.fillRect(x - w, 136 + y, w * 2, 1); } g.strokeStyle = '#a8889e'; g.lineWidth = 1.6; g.beginPath(); g.arc(x, 153, 18, PI, 0); g.stroke(); }
    for (x = 0; x < 146; x += 9) { y = 124 - Math.round(7.5 * Math.sin((x + 8) / 160 * PI)); g.fillStyle = '#4c4476'; g.fillRect(x, y - 5, 10, 2); g.fillStyle = '#7e6a92'; g.fillRect(x, y - 6, 2, 7); }
    [18, 70, 122].forEach(function (q) { y = 117 - Math.round(7.5 * Math.sin((q + 8) / 160 * PI)); g.fillStyle = '#1a1836'; g.fillRect(q - 2, y - 5, 5, 1); g.fillStyle = '#ffd27a'; g.fillRect(q - 1, y - 4, 3, 4); glow(g, q, y - 2, 14, '255,190,100', 0.7); });
    // むこう岸の石垣と、灯のついた家なみ
    Q.put(g, Q.tex('rock', ['#16183c', '#1e204a', '#2a2a5a', '#38356a', '#4a4478'], { seed: 14 }), 140, 138, 340, 20, 0, 0); g.fillStyle = '#6a5c8c'; g.fillRect(140, 138, 340, 1);
    for (i = 0, x = 142; x < 478; i++) {
      w = 26 + Math.round(h1(i + 11) * 22); h = i % 3 === 1 ? 22 : 13 + Math.round(h1(i + 31) * 4); y = 138 - h; if (x + w > 480) w = 480 - x; g.fillStyle = i % 2 ? '#211a3e' : '#2a2048'; g.fillRect(x, y, w, h);
      for (j = 0; j < 6; j++) { g.fillStyle = j ? ['#1c2148', '#232a56', '#2c3464', '#232a56', '#1c2148'][j % 5] : '#56608e'; g.fillRect(x - 3 + j, y - 6 + j, w + 6 - j * 2 + (j < 1 ? 0 : 0), 1); }
      for (n = 0; n < (h > 18 ? 2 : 1); n++) for (j = 3; j < w - 7; j += 8) { if (h1(i * 17 + j + n * 5) < 0.2) continue; g.fillStyle = h1(i * 7 + j) < 0.3 ? '#ff9c58' : '#ffd07a'; g.fillRect(x + j, y + 3 + n * 10, 6, 5); g.fillStyle = '#8a4a3a'; g.fillRect(x + j + 3, y + 3 + n * 10, 1, 5); g.fillRect(x + j, y + 5 + n * 10, 6, 1); }
      x += w + 2 + Math.round(h1(i + 51) * 10); }
    for (i = 0; i < 7; i++) { x = 168 + i * 46 + Math.round(h1(i + 71) * 12); g.fillStyle = '#1a1030'; g.fillRect(x, 116, 2, 22); n = i % 3 === 1 ? ['#5a2434', '#8a3a3c', '#c0603e'] : ['#16303c', '#22463e', '#3a6444']; for (j = 0; j < 90; j++) { y = h1(i * 91 + j); w = h1(i * 47 + j + 300); g.fillStyle = n[Math.min(2, (1 - y) * 3 | 0)]; if (i % 3 === 1) g.fillRect(x + Math.round(Math.cos(w * 6.3) * 10 * Math.sqrt(h1(j + i))), 112 + Math.round(Math.sin(w * 6.3) * 7 * Math.sqrt(h1(j + i))), 2, 1); else g.fillRect(x - 10 + Math.round(w * 21), 108 + Math.round(Math.abs(w - 0.5) * 8 + y * 18), 1, 3); } }
    // 川と、灯の映り
    Q.water(g, 0, HZ, 480, 112, ['#0c1238', '#121a48', '#1a245a', '#26306c', '#3a3e80', '#5c5494'], 27, 96, '#f0a090');
    for (i = 0; i < 46; i++) { x = 146 + h1(i + 400) * 330; for (y = 1; y < 26 + h1(i + 420) * 22; y += 2) { g.globalAlpha = 0.62 * (1 - y / 52) * Q.hash(y, i, 31); g.fillStyle = i % 4 ? '#ffc070' : '#ff9a60'; g.fillRect(Math.round(x + (Q.hash(y, i, 33) - 0.5) * 7), HZ + y, 3 + (Q.hash(y, i, 35) * 4 | 0), 1); } } g.globalAlpha = 1;
    // むこう岸の船着き場。だれもいない。灯が一つ
    g.fillStyle = '#1a1230'; g.fillRect(314, 158, 46, 3); g.fillStyle = '#5a4458'; g.fillRect(314, 157, 46, 1); [316, 336, 356].forEach(function (q) { g.fillStyle = '#120c24'; g.fillRect(q, 160, 2, 6); });
    // こちらの船着き場（手前の左）
    var WD = Q.tex('flat', ['#2a1c34', '#3a263c', '#4e3444', '#66464c', '#845c56'], { seed: 9 }); Q.put(g, WD, 0, 210, 236, 18, 0, 0); g.fillStyle = '#b08068'; g.fillRect(0, 210, 236, 1); g.fillStyle = '#1a1028'; for (x = 10; x < 236; x += 13) g.fillRect(x, 211, 1, 17); g.fillStyle = '#1c122c'; g.fillRect(0, 228, 236, 5); g.fillStyle = '#4e3444'; g.fillRect(0, 228, 236, 1);
    [6, 78, 150, 226].forEach(function (q) { g.fillStyle = '#140c22'; g.fillRect(q, 231, 7, 39); g.fillStyle = '#3a263c'; g.fillRect(q, 231, 2, 39); }); g.fillStyle = '#1a1028'; g.fillRect(224, 196, 8, 16); g.fillStyle = '#5a3e48'; g.fillRect(224, 196, 3, 16); g.fillStyle = '#845c56'; g.fillRect(224, 196, 8, 1);
    return c;
  }
  function kawaLive(g, t) {
    var i, j, x, y, a, u, z, cx = 400, cy = 130, r = 24, q;
    for (i = 0; i < 70; i++) { x = Math.floor(h1(i * 3 + 5) * 480); y = Math.floor(Math.pow(h1(i * 3 + 6), 1.3) * 84); if (Math.hypot(x - cx, y - cy) < r + 8) continue; g.globalAlpha = clamp((0.9 - y / 120) * (0.6 + 0.4 * Math.sin(t * 0.05 + i * 2)), 0, 1); g.fillStyle = i % 5 ? '#e6e4ff' : '#ffd8c8'; g.fillRect(x, y, 1, 1); }
    for (i = 0; i < 50; i++) { y = 161 + Math.floor(Math.pow(h1(i + 200), 1.1) * 106); x = h1(i + 300) * 480 + Math.sin(t * 0.02 + i) * 4; if (y > 205 && x < 240) continue; a = Math.sin(t * 0.045 + i * 1.9); if (a < 0.1) continue; g.globalAlpha = 0.5 * a; g.fillStyle = i % 3 ? '#8c86d0' : '#ffc890'; g.fillRect(Math.round(x), y, 2 + i % 5, 1); }
    // むこう岸の、一つの灯と、こちらの灯
    [[355, 150, 26, 0.9], [210, 196, 44, 0.8]].forEach(function (p, n) { a = 0.85 + 0.15 * Math.sin(t * 0.13 + n * 2) * Math.sin(t * 0.047); g.globalAlpha = 1; glow(g, p[0], p[1] + 3 * (n + 1), p[2], '255,180,90', p[3] * a); z = n + 1; g.fillStyle = '#1a1028'; g.fillRect(p[0] - 3 * z, p[1] - 1, 6 * z, 1 + n); g.fillRect(p[0] - 2 * z, p[1] + 6 * z + n, 4 * z + 1, 1 + n); g.fillStyle = '#ffd27a'; g.fillRect(p[0] - 2 * z, p[1] + 1 + n, 4 * z, 5 * z); g.fillStyle = '#fff2c4'; g.fillRect(p[0] - z, p[1] + 2 + n, 2 * z, 3 * z); });
    for (y = 0; y < 34; y += 2) { g.globalAlpha = 0.6 * (1 - y / 36); g.fillStyle = '#ffc070'; g.fillRect(Math.round(355 + Math.sin(t * 0.05 + y * 0.6) * 2) - 2, 163 + y, 4, 1); }
    // むこうから、輪が ひとつずつ 近づいてくる
    for (i = 0; i < 6; i++) { a = (t - i * 24) % 330; if (a < 0 || a > 100) continue; u = a / 100; z = 0.35 + i * 0.16; x = 336 - i * 13; y = 172 + i * i * 1.9 + i * 5; for (j = 0; j < 44; j++) { q = j / 44 * PI * 2; if (P().hash(j, i, 5) < u * 0.6) continue; g.globalAlpha = 0.9 * (1 - u); g.fillStyle = j % 3 ? '#ffc4b0' : '#b0fff0'; g.fillRect(Math.round(x + Math.cos(q) * (3 + 30 * u) * z), Math.round(y + Math.sin(q) * (1 + 7.5 * u) * z), 1 + (z > 0.8 ? 1 : 0), 1); } }
    // 四つのかけらが そろった、時の輪。水にも映る
    a = 0.85 + 0.15 * Math.sin(t * 0.05); g.globalAlpha = 1; glow(g, cx, cy, 64, '140,255,220', 0.55 * a); glow(g, cx, 200, 52, '140,255,220', 0.22 * a); u = t * 0.006;
    for (i = 0; i < 180; i++) { q = i / 180 * PI * 2; z = Math.abs(((q - u) / (PI / 2)) % 1 + 1) % 1; if (z < 0.05) continue; g.globalAlpha = 0.95; g.fillStyle = z < 0.5 ? '#fff6d0' : '#ffd36a'; g.fillRect(Math.round(cx + Math.cos(q) * r), Math.round(cy + Math.sin(q) * r), 2, 2); g.globalAlpha = 0.6; g.fillStyle = '#c0843a'; g.fillRect(Math.round(cx + Math.cos(q) * (r - 3)), Math.round(cy + Math.sin(q) * (r - 3)), 1, 1); g.globalAlpha = 0.30 * (0.5 + 0.5 * Math.sin(t * 0.07 + Math.sin(q) * 9)); g.fillStyle = '#c8ffe8'; g.fillRect(Math.round(cx + Math.cos(q) * r + Math.sin(t * 0.05 + Math.sin(q) * 8) * 2), Math.round(204 - Math.sin(q) * r * 0.8), 2, 1); }
    for (i = 0; i < 4; i++) { q = u + i * PI / 2; x = Math.round(cx + Math.cos(q) * r); y = Math.round(cy + Math.sin(q) * r); g.globalAlpha = 1; for (j = -4; j < 5; j++) { z = Math.max(0, 2 - Math.abs(j) * 0.5) | 0; g.fillStyle = j < 0 ? '#e8fff8' : '#7af0cc'; g.fillRect(x - z, y + j, z * 2 + 1, 1); } }
    for (i = 0; i < 30; i++) { u = (h1(i + 600) + t * (0.0016 + 0.0012 * h1(i))) % 1; x = cx + (h1(i + 620) - 0.5) * 70 + Math.sin(u * 7 + i) * 4; y = 200 - u * 84; g.globalAlpha = Math.sin(u * PI) * 0.8; g.fillStyle = i % 3 ? '#a8ffe4' : '#ffe9a8'; g.fillRect(Math.round(x), Math.round(y), 1, 1); } g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- 第6章 第5話: 二人が行ったあとの、桜島の展望所（2027-01-01）
  //   下絵は、ステージの中（tomorrow_moon.html の展望所）を写して、480x270 のドットに落とした物（09_tsuki_art.js の end）。ここで動かすのは、星・床にとどく月の光・二人が歩いた道の、光の粉だけ
  var im6 = null;
  function moon6() { var c = R.mk(480, 270), g = c.getContext('2d'), q = g.createLinearGradient(0, 0, 0, 270); q.addColorStop(0, '#1c1434'); q.addColorStop(0.5, '#5a2440'); q.addColorStop(1, '#c84a3c'); g.fillStyle = q; g.fillRect(0, 0, 480, 270); return c; }
  function moon6Live(g, t) {
    var i, x, y, a, u, w, mx = 401, my = 69;
    if (!im6 && window.REBELL_TSUKI_ART) { im6 = new Image(); im6.src = window.REBELL_TSUKI_ART.end; } if (!im6 || !im6.complete || !im6.naturalWidth) return; g.drawImage(im6, 0, 0);
    for (i = 0; i < 60; i++) { x = 214 + Math.floor(h1(i * 3 + 5) * 264); y = Math.floor(h1(i * 3 + 6) * 112); if (y > Math.pow(clamp((x - 200) / 280, 0, 1), 0.62) * 112 - 8 || Math.hypot(x - mx, y - my) < 50) continue; a = Math.sin(t * 0.05 + i * 2); if (a < 0) continue; g.globalAlpha = 0.9 * a; g.fillStyle = i % 4 ? '#ffe6f4' : '#ffe0b0'; g.fillRect(x, y, 1, 1); }      // 山の肩より上の、星
    a = 0.5 + 0.5 * Math.sin(t * 0.021); g.globalAlpha = 1; glow(g, mx, my, 84, '255,70,90', 0.10 + 0.07 * a);
    for (i = 0; i < 46; i++) { a = Math.sin(t * 0.04 + i * 1.9); if (a < 0.1) continue; y = 212 + Math.floor(Math.pow(h1(i + 200), 0.9) * 56); x = h1(i + 300) * 480 + Math.sin(t * 0.013 + i) * 3; w = 2 + Math.floor((y - 206) / 9); g.globalAlpha = 0.5 * a; g.fillStyle = i % 3 ? '#ffb48c' : '#ffe2b8'; g.fillRect(Math.round(x), y, w, 1); }      // 床の板に、月の光
    for (i = 0; i < 34; i++) { u = (h1(i + 600) + t * (0.0013 + 0.0009 * h1(i))) % 1; x = 236 + (mx - 236) * u + Math.sin(u * 9 + i * 1.7) * (5 + 7 * (1 - u)); y = 166 - 92 * u - 18 * Math.sin(u * PI) + Math.cos(u * 7 + i) * 3; a = Math.sin(u * PI); g.globalAlpha = 0.95 * a * (0.6 + 0.4 * Math.sin(t * 0.11 + i * 2)); g.fillStyle = i % 3 ? '#fff0c0' : '#ffc878'; w = u < 0.45 && i % 2 ? 2 : 1; g.fillRect(Math.round(x), Math.round(y), w, w); } g.globalAlpha = 1;      // 手すりから月のほうへ、光の粉が のぼっていく
  }

  // ---------------------------------------------------------------- 第6章の外伝: 時の道に、ひらいたままの本（2027-01-01）
  var PG = [150, 118, 180, 104];      // ひらいた本の、二枚の頁の所 [x, y, 幅, 高さ]
  function page6() {
    var c = R.mk(480, 270), g = c.getContext('2d'), Q = P(), i, j, x, y, a, q, n;
    Q.sky(g, 480, 270, ['#05061c', '#0a0b2c', '#12103c', '#1c154c', '#2a1c5c', '#3c276c', '#54367a', '#6e4884'], 33);
    glow(g, 240, 176, 190, '255,214,150', 0.34); glow(g, 240, 176, 90, '255,236,200', 0.30);
    // 床の大きな時計（横から見た、うすい輪）
    for (n = 0; n < 3; n++) for (i = 0; i < 900; i++) { a = i / 900 * PI * 2; q = [226, 196, 120][n]; x = 240 + Math.cos(a) * q; y = 236 + Math.sin(a) * q * 0.15; if (Q.hash(i, n, 41) < 0.18) continue; g.globalAlpha = n === 2 ? 0.4 : 0.75; g.fillStyle = n ? '#a8743c' : '#e0a85a'; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
    for (i = 0; i < 60; i++) { a = i / 60 * PI * 2; q = i % 5 ? 212 : 202; for (j = q; j < 224; j += 1) { g.globalAlpha = 0.6; g.fillStyle = '#c88a48'; g.fillRect(Math.round(240 + Math.cos(a) * j), Math.round(236 + Math.sin(a) * j * 0.15), 1, 1); } } g.globalAlpha = 1;
    // 白くなった六枚の思い出。左に三つ、右に三つ
    [[26, 104, 30, 40], [70, 128, 24, 32], [106, 146, 18, 24], [424, 104, 30, 40], [386, 128, 24, 32], [356, 146, 18, 24]].forEach(function (p, k) {
      glow(g, p[0] + p[2] / 2, p[1] + p[3] / 2, p[3], '255,236,210', 0.28); g.fillStyle = '#2a1c4c'; g.fillRect(p[0] + 2, p[1] + 2, p[2], p[3]); g.fillStyle = '#8c7a9c'; g.fillRect(p[0], p[1], p[2], p[3]); Q.put(g, Q.tex('flat', ['#b8aebc', '#cdc4cc', '#ded6d8', '#ece5e2'], { seed: 50 + k }), p[0] + 1, p[1] + 1, p[2] - 2, p[3] - 2, 0, 0); });
    // ひらいた本: 紺の表紙、金のふち、白い二枚の頁
    x = PG[0]; y = PG[1]; g.fillStyle = 'rgba(4,4,20,.5)'; g.beginPath(); g.ellipse(240, y + PG[3] + 7, 112, 9, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#0c1438'; g.fillRect(x - 7, y - 3, PG[2] + 14, PG[3] + 11); g.fillStyle = '#1c2c66'; g.fillRect(x - 6, y - 2, PG[2] + 12, PG[3] + 8); g.fillStyle = '#d8a24e'; g.fillRect(x - 6, y + PG[3] + 5, PG[2] + 12, 1); g.fillRect(x - 6, y - 2, 1, PG[3] + 8); g.fillRect(x + PG[2] + 5, y - 2, 1, PG[3] + 8);
    for (i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#cbbfae' : '#e6dccb'; g.fillRect(x - 4 + i, y + PG[3] + 3 - i, PG[2] + 8 - i * 2, 1); }
    Q.put(g, Q.tex('flat', ['#e2d8c6', '#ece3d3', '#f5eee0', '#fbf6ea'], { seed: 61 }), x, y, PG[2], PG[3], 0, 0);
    for (i = 0; i < 16; i++) { g.globalAlpha = 0.34 * Math.pow(1 - i / 16, 1.6); g.fillStyle = '#6a5470'; g.fillRect(239 - i, y, 1, PG[3]); g.fillRect(240 + i, y, 1, PG[3]); } g.globalAlpha = 1;
    return c;
  }
  function page6Live(g, t) {
    var i, x, y, a, u, n, s = G.stateT, L = clamp((s - 130) / 190, 0, 1), Y = PG[1] + 62, w; L = L * L * (3 - 2 * L);
    for (i = 0; i < 80; i++) { x = Math.floor(h1(i * 3 + 5) * 480); y = Math.floor(h1(i * 3 + 6) * 190); if (x > PG[0] - 10 && x < PG[0] + PG[2] + 10 && y > PG[1] - 6) continue; g.globalAlpha = clamp((0.9 - y / 260) * (0.55 + 0.45 * Math.sin(t * 0.05 + i * 2)), 0, 1); g.fillStyle = i % 5 ? '#e6e4ff' : '#ffe0b0'; g.fillRect(x, y, 1, 1); }
    // 青い線が、左から右へ、ゆっくり引かれていく。手で引いたように、すこし ゆれる
    w = Math.round((PG[2] - 16) * L); for (i = 0; i < w; i++) { x = PG[0] + 8 + i; y = Y + Math.round(Math.sin(i * 0.07) * 0.8 + Math.sin(i * 0.19 + 1) * 0.4); g.globalAlpha = 0.95; g.fillStyle = i % 7 === 3 ? '#4a8ad8' : '#2a68c0'; g.fillRect(x, y, 1, 2); g.globalAlpha = 0.35; g.fillRect(x, y + 2, 1, 1); }
    if (L > 0 && L < 1) { g.globalAlpha = 1; glow(g, PG[0] + 8 + w, Y, 12, '120,190,255', 0.9); }
    a = clamp((s - 330) / 200, 0, 1); for (i = 0; i < 40 && a > 0; i++) { u = Math.sin(t * 0.045 + i * 1.9); if (u < 0.2) continue; x = PG[0] + 10 + h1(i + 210) * (PG[2] - 22); y = Y + 4 + Math.floor(Math.pow(h1(i + 230), 1.4) * 34); g.globalAlpha = 0.42 * a * u; g.fillStyle = i % 4 ? '#6aa8e4' : '#f0c890'; g.fillRect(Math.round(x), y, 2 + i % 5, 1); }      // 引き終わると、線の下が、ほんの少し 波に見える
    for (i = 0; i < 26; i++) { u = (h1(i + 600) + t * (0.0011 + 0.0009 * h1(i))) % 1; x = h1(i + 620) * 480 + Math.sin(u * 7 + i) * 10; y = 262 - u * 250; n = Math.abs(Math.cos(t * 0.03 + i * 1.3)); if (x > PG[0] - 4 && x < PG[0] + PG[2] + 4 && y > PG[1] - 4 && i % 3) continue; g.globalAlpha = 0.9 * Math.sin(u * PI); g.fillStyle = '#fff4e0'; g.fillRect(Math.round(x), Math.round(y), 1 + Math.round(2 * n), 3 + i % 2); } g.globalAlpha = 1;      // 舞う頁
  }

  function scene(F, key, make, live, a) {
    if (!lo) lo = R.mk(480, 270);
    if (!BG[key]) BG[key] = make();
    var g = lo.getContext('2d'); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.drawImage(BG[key], 0, 0); live(g, G.t);
    F.fillStyle = '#04061a'; F.fillRect(0, 0, 1920, 1080); F.imageSmoothingEnabled = false; F.globalAlpha = a; F.drawImage(lo, 0, 0, 1920, 1080);
  }
  // 絵の上の、共通の組み立て
  function chapter(F, o) {
    var t = G.stateT, a = fade(t, 0, 50), k, n = count(o.ch), gap = n > 5 ? 14 : 22, w = Math.min(330, Math.floor((1840 - (n - 1) * gap) / n));      // 6 話の章（第5章）は、札を少し細く
    scene(F, o.key, o.make, o.live, a); o.people(F, G.t); F.globalAlpha = 1;
    F.save(); F.translate(960, 262); F.scale(1, 0.4); var gr = F.createRadialGradient(0, 0, 60, 0, 0, 720); gr.addColorStop(0, 'rgba(6,4,28,.5)'); gr.addColorStop(0.55, 'rgba(6,4,28,.34)'); gr.addColorStop(1, 'rgba(6,4,28,0)'); F.fillStyle = gr; F.fillRect(-720, -720, 1440, 1440); F.restore();      // 字の後ろだけ、少し暗く（左右の月の色は、そのまま）
    gr = F.createLinearGradient(0, 830, 0, 1080); gr.addColorStop(0, 'rgba(6,4,28,0)'); gr.addColorStop(0.5, 'rgba(6,4,28,.66)'); gr.addColorStop(1, 'rgba(6,4,28,.8)'); F.fillStyle = gr; F.fillRect(0, 830, 1920, 250);
    F.globalAlpha = fade(t, 26, 40);
    U.T(F, o.no + '　' + o.name, 960, 146 - (1 - R.ease(fade(t, 26, 40))) * 20, 58, '#dcecff', 'center', U.MIN, OL, 10); rule(F, 960, 172, 900);
    k = R.ease(fade(t, 46, 34)); F.globalAlpha = k; F.save(); F.translate(960, 262); F.scale(1.5 - 0.5 * k, 1.5 - 0.5 * k); U.T(F, '完', 0, 42, 128, GOLD, 'center', U.MIN, OL, 14); F.restore();
    F.globalAlpha = fade(t, 80, 40); rule(F, 960, 330, 900); U.T(F, o.line, 960, 392, 38, '#ffffff', 'center', U.MIN, OL, 8);
    F.globalAlpha = 1; plates(F, o.ch, { x: 960 - (n * w + (n - 1) * gap) / 2, y: 900, w: w, h: 112, gap: gap, t: t - 100 });
    next(F, 'ENTER で次へ', 960, 1062, 30);
    F.globalAlpha = 1;
  }
  R.drawEnding3 = function (F) {
    chapter(F, { key: 'koniya', ch: 2, no: '第3章', name: 'AMAMI OSHIMA', line: '青い月は、二人を見ている。　―― 第4章へ、つづく', make: night, live: nightLive,
      people: function (g, t) { guest(g, 'honoka', window.REBELL_HONOKA, 'idle', 122, 217, 1, t, 2.5); hero(g, 'aoi', 160, 219, 1, t); hero(g, 'kurenai', 196, 218, 1, t); } });
  };
  R.drawEnding4 = function (F) {
    chapter(F, { key: 'yuri', ch: 3, no: '第4章', name: 'YORON ISLAND', line: '光は、道の島を北へ。　―― 二つの月の物語は、つづく', make: dawn, live: dawnLive,      // 2026-12-15: 前は「門は、半ば開いた。」。次の章（大隅）へつながる一言に
      people: function (g, t) { hero(g, 'kurenai', 214, 219, -1, t); hero(g, 'aoi', 254, 222, -1, t); guest(g, 'hinata', window.REBELL_HIBI, 'idle', 296, 219, -1, t, 2.7); } });
  };

  // ひとことは、志布志の会話の終わり（光はみんなの海へ帰る・「……数が、合わぬ。」）から。第6章の行き先は書かない
  R.drawEnding5 = function (F) {
    chapter(F, { key: 'shibushi', ch: 4, no: '第5章', name: 'OSUMI PENINSULA', line: '光は、みんなの海へ帰った。　―― 帝王の数は、まだ、合わない。', make: harbor, live: harborLive,
      people: function (g, t) { guest(g, 'saki', window.REBELL_SAKI, 'idle', 128, 219, 1, t, 2.5); hero(g, 'aoi', 164, 221, 1, t); hero(g, 'kurenai', 200, 219, 1, t); guest(g, 'hinata', window.REBELL_HIBI, 'idle', 234, 220, 1, t, 2.7); } });
  };

  // どのステージのあとに「第6章 完」を出すか（ステージの id。90_main.js が見る）。いちばん最後の話が変わったら、ここだけ直す
  //   'kodama' = 外伝「白い頁」（STAGES[48]）。2027-01-01 の要望「第6章完の前に、外伝を入れて欲しい」
  //   'tsuki' = 第5話「あしたの月」（STAGES[46]）。その前は 'kawa'（甲突川。絵は kawa・kawaLive のまま残してある）。'tsuki' 以外にすると、第5話は、翌朝の一枚を出さずに終わる（90_m_zk_tsuki.js の nolast）。そのときは「完」のあとに R.after6 が見せる
  R.END6 = 'kodama';
  // ひとことは、それぞれの結びから。外伝 = ひとりの姫が、白い頁に 青い線を 一本引く（姫がこのあとどうなるかは、書かない）。第5話 = 紅い月が はじめてのぼる・翌朝、あの手紙がポストを出る（手紙のあて先は、書かない）
  R.drawEnding6 = function (F) {
    if (R.END6 === 'kodama') chapter(F, { key: 'kodama', ch: 5, no: '第6章', name: 'KAGOSHIMA CITY', line: '白い頁に、青い線が 一本。　―― それは、海に 似ていた。', make: page6, live: page6Live, people: function () { } });
    else if (R.END6 === 'tsuki') chapter(F, { key: 'tsuki', ch: 5, no: '第6章', name: 'KAGOSHIMA CITY', line: '紅い月が、のぼった。　―― あさ 8時。手紙が、ポストを 出た。', make: moon6, live: moon6Live, people: function () { } });
    else chapter(F, { key: 'kawa', ch: 5, no: '第6章', name: 'KAGOSHIMA CITY', line: '四つのかけらが、輪になった。　―― 返ってきた石は、まだ、あたたかい。', make: kawa, live: kawaLive,
      people: function (g, t) { hero(g, 'aoi', 118, 220, 1, t); hero(g, 'kurenai', 158, 221, 1, t); } });
  };

  // ---------------------------------------------------------------- 第1章: 原画と、評価
  R.drawEnding = function (g) {
    var t = G.stateT, a = Math.min(1, t / 60), CX = 1360, gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#0b0a26'); gr.addColorStop(1, '#3a1c66'); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
    g.imageSmoothingEnabled = false; g.globalAlpha = 0.5 * a; g.drawImage(R.BG.sky, 0, 0, 1920, 1080); g.globalAlpha = a;
    R.drawMagicCircleHi(g, CX, 540, 420, t * 0.003, 0.14);
    var img = R.IMG.original, ph = 950, pw = img && img.naturalWidth ? ph * img.naturalWidth / img.naturalHeight : 672;
    R.drawArtFrame(g, img, 90, 42, pw, ph, '#37e6ff', '#ff4fb0');      // このみさんの原画
    U.T(g, 'Original Illustration by このみ', 90 + pw / 2, 1050, 26, '#c8b8ff', 'center', U.SERIF, OL, 5);
    R.drawLogo(g, CX, 158, 1.05);
    U.T(g, '龍は倒れた。だが、姫はまだ結界の中。', CX, 304, 38, '#ffd0ec', 'center', U.MIN, OL, 8);      // 四角の裏切りのあと（会話 dragon_end）
    U.T(g, '裏切りの夜が明け、街に朝の色が戻る。', CX, 356, 38, '#ffffff', 'center', U.MIN, OL, 8);
    U.T(g, '――ふたりの反逆は、ここから始まる。', CX, 408, 38, '#ffffff', 'center', U.MIN, OL, 8);
    g.globalAlpha = a * fade(t, 50, 40); rule(g, CX, 440, 900); U.T(g, '第1章　KAGOSHIMA CITY　完', CX, 500, 46, GOLD, 'center', U.MIN, OL, 9); rule(g, CX, 526, 900);      // 少し遅れて浮かび上がる
    g.globalAlpha = 1; plates(g, 0, { x: CX - 484, y: 552, w: 232, h: 112, gap: 13, t: t - 90 });
    // 最後の話（玉龍学園）の成績
    var s = Math.floor(G.time / 60), L = [['TIME', Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2)], ['MAX COMBO', G.maxCombo + ' HIT'], ['撃破数', String(G.kills)], ['LEVEL', 'Lv.' + G.pl.lv]];
    g.globalAlpha = fade(t, 130, 30); U.box(g, CX - 484, 688, 967, 116, '#7af3ff', { fill: 'rgba(14,8,40,.72)' });
    L.forEach(function (r, i) { var x = CX - 484 + 967 * (i + 0.5) / 4; U.T(g, r[0], x, 734, 26, '#c8b8ff', 'center', U.font, OL, 5); U.T(g, r[1], x, 780, 36, '#ffffff', 'center', U.font, OL, 6); });
    g.globalAlpha = a; U.T(g, 'キャラクターデザイン・原案　このみ', CX, 862, 28, '#ffffff', 'center', U.font, '#120a30', 6);
    U.T(g, 'ゲーム制作　Claude  ×  Codex', CX, 904, 26, '#c8b8ff', 'center', U.font, '#120a30', 5);
    U.T(g, 'THANK YOU FOR PLAYING', CX, 968, 40, '#7af3ff', 'center', U.SERIF, '#120a30', 6);
    g.globalAlpha = 1; next(g, 'ENTER で 第2章のマップへ', CX, 1044, 32);      // 90_main.js: 決定で、第2章のマップへ
  };
})();
