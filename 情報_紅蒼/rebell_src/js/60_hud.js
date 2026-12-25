// HUD と各画面（タイトル・ポーズ・クリアなど）。1920x1080 の仮想座標で、高解像度のまま描く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, clamp = R.clamp, PI = Math.PI;
  var UI = '"DotGothic16","Yu Gothic UI","Meiryo",sans-serif', SERIF = 'Georgia,"Times New Roman","Yu Mincho",serif', MIN = '"Yu Mincho","Hiragino Mincho ProN",Georgia,serif';
  var RED = '#ff4a5e', CYAN = '#37e6ff', PINK = '#ff4fb0';

  function T(g, s, x, y, size, col, align, font, stroke, sw) {
    if (R.UI.dev) s = R.UI.dev(s);      // 指・パッドで遊んでいるときは、キーの名前をボタンの名前に（61_kit.js）
    g.font = size + 'px ' + (font || UI); g.textAlign = align || 'left'; g.textBaseline = 'alphabetic';
    if (stroke) { g.lineJoin = 'round'; g.lineWidth = sw || Math.max(4, size * 0.18); g.strokeStyle = stroke; g.strokeText(s, x, y); }
    g.fillStyle = col; g.fillText(s, x, y);
  }
  // 角を落とした枠（ドット絵風の角丸）
  function cham(g, x, y, w, h, c) {
    g.beginPath(); g.moveTo(x + c, y); g.lineTo(x + w - c, y); g.lineTo(x + w, y + c); g.lineTo(x + w, y + h - c);
    g.lineTo(x + w - c, y + h); g.lineTo(x + c, y + h); g.lineTo(x, y + h - c); g.lineTo(x, y + c); g.closePath();
  }
  function panel(g, x, y, w, h, c, fill, line, lw) {
    cham(g, x, y, w, h, c); if (fill) { g.fillStyle = fill; g.fill(); }
    if (line) { g.lineWidth = lw || 4; g.strokeStyle = line; g.lineJoin = 'miter'; g.stroke(); }
  }
  function bar(g, x, y, w, h, v, c1, c2) {
    panel(g, x, y, w, h, 6, '#15122e', '#ffffff', 4);
    var iw = (w - 12) * clamp(v, 0, 1);
    if (iw > 1) {
      var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c1);
      g.fillStyle = gr; g.fillRect(x + 6, y + 6, iw, h - 12);
      g.fillStyle = 'rgba(255,255,255,.55)'; g.fillRect(x + 8, y + 7, Math.max(0, iw - 4), 3);
    }
  }
  function pix(g, img, x, y, w, h) { g.imageSmoothingEnabled = false; g.drawImage(img, x, y, w, h); }
  R.UI = { T: T, panel: panel, cham: cham, font: UI, MIN: MIN, SERIF: SERIF };      // 会話シーン（65_talk.js）でも使う部品

  function logo(g, cx, y, s) {
    g.save(); g.translate(cx, y); g.scale(s, s);
    g.font = 'italic 104px ' + SERIF; g.textAlign = 'center'; g.textBaseline = 'alphabetic';
    g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = 'rgba(18,10,48,.9)'; g.strokeText('REBELL', 0, 0);
    g.fillStyle = 'rgba(255,60,150,.9)'; g.fillText('REBELL', -4, 3);
    g.fillStyle = 'rgba(60,220,255,.9)'; g.fillText('REBELL', 4, -2);
    var gr = g.createLinearGradient(0, -80, 0, 6); gr.addColorStop(0, '#ffffff'); gr.addColorStop(0.5, '#e6dcff'); gr.addColorStop(1, '#a898e8');
    g.fillStyle = gr; g.fillText('REBELL', 0, 0);
    // きらめき
    g.fillStyle = '#ffffff'; g.fillRect(168, -98, 3, 44); g.fillRect(148, -78, 44, 3);
    g.fillStyle = '#ff7ad1'; g.fillRect(-212, -40, 2, 22); g.fillRect(-222, -30, 22, 2);
    // 副題
    g.font = '46px ' + MIN; var sub = ['紅', '蒼', '交', '錯'], cols = [RED, CYAN, '#ff7ad1', '#7af3ff'];
    for (var i = 0; i < 4; i++) { g.lineWidth = 8; g.strokeStyle = 'rgba(18,10,48,.9)'; g.strokeText(sub[i], -93 + i * 62, 58); g.fillStyle = cols[i]; g.fillText(sub[i], -93 + i * 62, 58); }
    g.fillStyle = '#ff7ad1'; g.fillRect(-230, 40, 86, 3); g.fillStyle = '#7af3ff'; g.fillRect(144, 40, 86, 3);
    g.restore();
  }
  R.drawLogo = logo;

  // ---- 顔グラフィック（用意された表情一覧。expr = normal / damage / anger / joy、2 枚目の sad（悲しみ）/ silly（おとぼけ）/ shy（照れ））----
  function faceKey(who, expr) { return (who === 'kurenai' ? 'k_' : 'a_') + expr; }
  // 枠（x, y, w, h）を埋めるように顔を描く。kind = 'hud'（顔のアップ）か 'band'（目のあたりの横長）。縦横比が違うぶんは中央で切る
  // 外伝（騎士の黒瀬。20_chars.js の R.setSkin）のあいだの紅の顔 = 兜の騎士の顔（09_kknight_art.js の faces）
  var GOLD = '#ffd36a', KKF = { anger: 'anger', damage: 'hurt', sad: 'hurt', silly: 'surprise', shy: 'scorn' };
  function solo() { return !!(G.S && G.S.solo && R.skinOn && R.skinOn()); }
  R.UI.solo = solo;
  function drawFace(g, who, expr, kind, x, y, w, h) {
    if (who === 'kurenai' && solo()) {
      var kim = R.IMG['kkFace_' + (KKF[expr] || 'normal')]; if (!kim || !kim.complete || !kim.naturalWidth) return false;
      var kar = w / h, ksh = kim.height * (kind === 'hud' ? 0.66 : 1), ksw = Math.min(kim.width, ksh * kar); ksh = ksw / kar;
      g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
      g.drawImage(kim, (kim.width - ksw) / 2, kind === 'hud' ? kim.height * 0.06 : 0, ksw, ksh, x, y, w, h);
      return true;
    }
    var key = faceKey(who, expr), img = R.IMG['face_' + key], FM = window.REBELL_FACES;
    if (!img || !img.complete || !img.naturalWidth || !FM || !FM[key]) return false;
    var m = FM[key][kind] || FM[key].hud, s = FM.scale, sx = m[0] * s, sy = m[1] * s, sw = m[2] * s, sh = m[3] * s, ar = w / h;
    if (sw / sh > ar) { sx += (sw - sh * ar) / 2; sw = sh * ar; } else { sy += (sh - sw / ar) / 2; sh = sw / ar; }
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(img, sx, sy, sw, sh, x, y, w, h);
    return true;
  }
  R.UI.drawFace = drawFace;
  // いまの表情。やられた直後・体力わずか = ダメージ、攻撃中 = 怒り、アイテムやレベルアップ = 喜び、
  //   ゲームオーバー・相棒が倒れた直後 = 悲しみ、合体技のあと・薬で復帰した子 = 照れ、
  //   SP やゲージが足りないのに技を出そうとした・しばらく何も操作しない = おとぼけ（気持ちの表情は 50_game.js の R.mood で付ける）
  function exprOf(who) {
    var p = G.pl, c = p.chars[who], act = p.who === who, m = p.mood;
    if (G.state === 'gameover') return 'sad';
    if (c.down) return 'damage';
    if (G.state === 'clear') return 'joy';
    if (act && p.hurtFaceT > 0) return 'damage';
    if (m && m.t > 0 && (m.who === 'both' || m.who === who)) return m.expr;
    if (p.joyT > 0 && (act || p.joyAll)) return 'joy';
    if (G.cross) return 'anger';
    if (act && p.angerT > 0) return 'anger';
    if (act && c.hp <= c.max * 0.25) return 'damage';
    if (p.idleT > IDLE && (act || p.idleT > IDLE * 2)) return 'silly';      // 放っておくと、ぼんやりし始める（長いと相棒も）
    return 'normal';
  }
  var IDLE = 420;      // 7 秒
  // 八角形の枠つきの顔
  function faceFrame(g, who, expr, x, y, w, h, col, glow, shade) {
    g.save();
    if (glow) { g.shadowColor = col; g.shadowBlur = 26; cham(g, x + 2, y + 2, w - 4, h - 4, 16); g.fillStyle = col; g.fill(); g.shadowBlur = 0; }
    cham(g, x, y, w, h, 16); g.fillStyle = '#2e2170'; g.fill();
    g.save(); cham(g, x, y, w, h, 16); g.clip();
    drawFace(g, who, expr, 'hud', x, y, w, h);
    if (shade) { g.fillStyle = shade; g.fillRect(x, y, w, h); }
    g.restore();
    g.lineJoin = 'miter'; cham(g, x, y, w, h, 16); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    cham(g, x + 5, y + 5, w - 10, h - 10, 12); g.lineWidth = 2; g.strokeStyle = glow ? col : 'rgba(255,255,255,.4)'; g.stroke();
    g.restore();
  }
  function portrait(g, who, x, y, w, h, active, down) {
    faceFrame(g, who, exprOf(who), x, y, w, h, who === 'kurenai' ? (solo() ? GOLD : PINK) : CYAN, active, down ? 'rgba(40,0,10,.62)' : (active ? null : 'rgba(10,8,40,.42)'));
    if (down) T(g, 'DOWN', x + w / 2, y + h / 2 + 12, 34, '#ff5a6a', 'center', UI, '#1a0a20');
  }
  // 外伝「？？？の脱出」（79_hime_escape.js）のクリア画面: 主人公は名前も顔も伏せるので、紅と蒼の顔ではなく「？」の枠（2026-12-07）
  function unknownFrame(g, x, y, w, h) {
    g.save();
    g.shadowColor = GOLD; g.shadowBlur = 26; cham(g, x + 2, y + 2, w - 4, h - 4, 16); g.fillStyle = GOLD; g.fill(); g.shadowBlur = 0;
    var gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, '#3a0a14'); gr.addColorStop(1, '#0c0206');
    cham(g, x, y, w, h, 16); g.fillStyle = gr; g.fill();
    T(g, '？', x + w / 2, y + h / 2 + 46, 132, GOLD, 'center', MIN, '#120a30', 10);
    g.lineJoin = 'miter'; cham(g, x, y, w, h, 16); g.lineWidth = 6; g.strokeStyle = '#ffffff'; g.stroke();
    cham(g, x + 5, y + 5, w - 10, h - 10, 12); g.lineWidth = 2; g.strokeStyle = GOLD; g.stroke();
    g.restore();
  }
  // 武器の絵（表情一覧に描かれている大鎌と刀）
  function icon(g, key, x, y, w, h) {
    var im = R.IMG[key]; if (!im || !im.complete || !im.naturalWidth) return;
    g.save(); g.imageSmoothingEnabled = true; g.drawImage(im, x, y, w, h); g.restore();
  }

  function charBlock(g, who, y, active) {
    var p = G.pl, c = p.chars[who], K = who === 'kurenai';
    portrait(g, who, 69, y, 168, 114, active, c.down);
    if (K && solo()) { T(g, '？？？', 281, y + 46, 44, GOLD, 'center', MIN, '#120a30', 8); T(g, '???', 281, y + 79, 20, '#ffffff', 'center', UI, '#120a30', 5); }
    else {
      T(g, K ? '紅' : '蒼', 281, y + 50, 62, K ? RED : CYAN, 'center', MIN, '#120a30', 8);
      T(g, K ? 'KURENAI' : 'AOI', 281, y + 79, 20, '#ffffff', 'center', UI, '#120a30', 5);
    }
    T(g, 'Lv.' + p.lv, 596, y + 30, 32, '#ffffff', 'center', SERIF, '#120a30', 6);
    T(g, 'HP', 345, y + 66, 30, '#ffffff', 'left', UI, '#120a30', 6);
    bar(g, 396, y + 40, 262, 30, c.hp / c.max, '#ff7a86', '#d82c46'); R.Feel.hp(who, c.hp / c.max, active);
    T(g, 'SP', 345, y + 101, 30, '#ffffff', 'left', UI, '#120a30', 6);
    bar(g, 396, y + 75, 262, 30, c.sp / c.maxsp, '#7af3ff', '#16b6e6');
    T(g, Math.ceil(c.hp) + '/' + c.max, 652, y + 63, 21, '#ffffff', 'right', UI, '#120a30', 5);
    if (c.sp >= 30 && active && !c.down) { g.fillStyle = '#ffffff'; g.fillRect(396 + 6 + 250 * 0.3, y + 79, 2, 22); }
  }

  // 縦のステージの地図の代わり: 高さ計（左がふもと、右がてっぺん。S.pxPerM ドットを 1 m として数える）
  function altimeter(g, S, x, y, w, h) {
    var y0 = R.GY, y1 = S.goal[1], bx = x + 24, bw = w - 70, by = y + 92, f = function (wy) { return bx + clamp((y0 - wy) / (y0 - y1), 0, 1) * bw; };
    var pm = S.pxPerM || 14, top = Math.round((y0 - y1) / pm), m = Math.max(0, Math.round((y0 - G.pl.y) / pm));
    T(g, 'ALTITUDE', x + 24, y + 46, 26, '#c8b8ff', 'left', UI, '#120a30', 5);
    T(g, m + ' m', x + w - 24, y + 50, 40, '#ffffff', 'right', UI, '#120a30', 6);
    g.fillStyle = '#2a2266'; g.fillRect(bx, by, bw, 14);
    g.fillStyle = '#8a70e0'; g.fillRect(bx, by, f(G.pl.y) - bx, 14); g.fillStyle = '#b49cff'; g.fillRect(bx, by, f(G.pl.y) - bx, 4);
    G.terminals.forEach(function (tm) { g.fillStyle = tm.on ? CYAN : '#5a8ab0'; g.fillRect(f(tm.y) - 2, by - 12, 5, 12); });
    // てっぺん（旗）
    var gx = bx + bw + 4; g.fillStyle = '#ffffff'; g.fillRect(gx, by - 30, 3, 44); g.fillStyle = '#ff2e48'; g.beginPath(); g.moveTo(gx + 3, by - 30); g.lineTo(gx + 26, by - 22); g.lineTo(gx + 3, by - 14); g.fill();
    // 自分（赤い菱形）
    var px = f(G.pl.y), py = by + 7, r = 11 + ((G.t >> 4) % 2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(px, py - r - 3); g.lineTo(px + r + 3, py); g.lineTo(px, py + r + 3); g.lineTo(px - r - 3, py); g.fill();
    g.fillStyle = '#ff2e48'; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.fill();
    T(g, 'TOP ' + top + ' m', x + w - 24, y + 132, 20, '#8a7ac8', 'right', UI, '#120a30', 4);
  }
  // 空のステージの地図の代わり: ゴール（着艦デッキ）までの道のり。右上がりの線の上を、自分の印が進む
  function skyRoute(g, S, x, y, w, h) {
    var gx0 = S.goal[0], pm = S.pxPerM || 14, bx = x + 24, bw = w - 70, by = y + 118, rise = 40;
    var f = function (wx) { return clamp(wx / gx0, 0, 1); }, left = Math.max(0, Math.round((gx0 - G.pl.x) / pm));
    T(g, 'SKY ROUTE', x + 24, y + 46, 26, '#c8b8ff', 'left', UI, '#120a30', 5);
    T(g, 'あと ' + left + ' m', x + w - 24, y + 50, 34, '#ffffff', 'right', UI, '#120a30', 6);
    g.strokeStyle = '#2a2266'; g.lineWidth = 12; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw, by - rise); g.stroke();
    var u = f(G.pl.x); g.strokeStyle = '#8a70e0'; g.beginPath(); g.moveTo(bx, by); g.lineTo(bx + bw * u, by - rise * u); g.stroke();
    G.terminals.forEach(function (tm) { var v = f(tm.x); g.fillStyle = tm.on ? CYAN : '#5a8ab0'; g.fillRect(bx + bw * v - 2, by - rise * v - 20, 5, 12); });
    var fx = bx + bw + 4, fy = by - rise; g.fillStyle = '#ffffff'; g.fillRect(fx, fy - 30, 3, 36); g.fillStyle = '#ffe04a'; g.beginPath(); g.moveTo(fx + 3, fy - 30); g.lineTo(fx + 26, fy - 22); g.lineTo(fx + 3, fy - 14); g.fill();
    var px = bx + bw * u, py = by - rise * u, r = 11 + ((G.t >> 4) % 2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(px, py - r - 3); g.lineTo(px + r + 3, py); g.lineTo(px, py + r + 3); g.lineTo(px - r - 3, py); g.fill();
    g.fillStyle = '#ff2e48'; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.fill();
  }
  function minimap(g) {
    var S = G.S, x = 1552, y = 20, w = 343, h = 143, i;
    panel(g, x, y, w, h, 10, 'rgba(22,16,60,.86)', '#ffffff', 5);
    g.save(); cham(g, x + 4, y + 4, w - 8, h - 8, 8); g.clip();
    g.strokeStyle = 'rgba(120,100,220,.35)'; g.lineWidth = 2;
    for (i = 1; i < 12; i++) { g.beginPath(); g.moveTo(x + i * 29, y); g.lineTo(x + i * 29, y + h); g.stroke(); }
    for (i = 1; i < 5; i++) { g.beginPath(); g.moveTo(x, y + i * 29); g.lineTo(x + w, y + i * 29); g.stroke(); }
    if (S.vertical) { altimeter(g, S, x, y, w, h); g.restore(); return; }
    if (S.sky) { skyRoute(g, S, x, y, w, h); g.restore(); return; }
    if (S.dun && R.Dungeon && R.Dungeon.inside()) { R.Dungeon.minimap(g, x, y, w, h, T); g.restore(); return; }      // 外伝の城の中: 部屋の地図（57_dungeon.js）
    if (S.id === 'chabana' && R.ChabMaze) { R.ChabMaze.minimap(g, x, y, w, h, T); g.restore(); return; }      // 茶花: 通った所だけ見える迷路の地図（82_chabana_maze.js）
    var sx = (w - 30) / S.len, bx = x + 15, by = y + 96;
    g.fillStyle = '#8a70e0';
    S.ground.forEach(function (q) { g.fillRect(bx + q[0] * sx, by, (q[1] - q[0]) * sx, 22); });
    g.fillStyle = '#b49cff';
    S.ground.forEach(function (q) { g.fillRect(bx + q[0] * sx, by, (q[1] - q[0]) * sx, 5); });
    (S.blocks || []).forEach(function (q) {      // 石の段
      g.fillStyle = '#8a70e0'; g.fillRect(bx + q[0] * sx, by - q[2] * 0.5, Math.max(4, q[1] * sx), q[2] * 0.5 + 2);
      g.fillStyle = '#b49cff'; g.fillRect(bx + q[0] * sx, by - q[2] * 0.5, Math.max(4, q[1] * sx), 4);
    });
    S.plats.forEach(function (q) { g.fillStyle = '#8a70e0'; g.fillRect(bx + q[0] * sx - 2, by - (R.GY - q[1]) * 0.5, Math.max(8, q[2] * sx + 4), 7); });
    G.terminals.forEach(function (tm) { g.fillStyle = tm.on ? CYAN : '#5a8ab0'; g.fillRect(bx + tm.x * sx - 2, by - 12, 5, 12); });
    // 中ボスのいる所（退けるまで、紫の菱形）
    if (S.mid && !G.midDone) {
      var mx = bx + S.mid.x * sx, my = by - 12;
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(mx, my - 11); g.lineTo(mx + 9, my); g.lineTo(mx, my + 11); g.lineTo(mx - 9, my); g.fill();
      g.fillStyle = (G.t >> 4) % 2 ? '#a050ff' : '#7a2be0'; g.beginPath(); g.moveTo(mx, my - 8); g.lineTo(mx + 6, my); g.lineTo(mx, my + 8); g.lineTo(mx - 6, my); g.fill();
    }
    // ゴール（宝箱の印）
    var gx = bx + (S.boss ? S.boss.x : S.goal[0] + S.goal[2] / 2) * sx, gy = by - 24;      // ボスのいないステージ（谷山）は、ゴールの標識
    g.fillStyle = '#7a4a18'; g.fillRect(gx - 14, gy - 2, 28, 24); g.fillStyle = '#ffc83e'; g.fillRect(gx - 11, gy + 1, 22, 18);
    g.fillStyle = '#7a4a18'; g.fillRect(gx - 11, gy + 7, 22, 3); g.fillRect(gx - 3, gy + 5, 6, 8); g.fillStyle = '#fff3b0'; g.fillRect(gx - 1, gy + 7, 2, 4);
    // 自分（赤い菱形）
    var px = bx + G.pl.x * sx, py = by - 14 - clamp((R.GY - G.pl.y) * 0.5, 0, 60), r = 11 + ((G.t >> 4) % 2);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(px, py - r - 3); g.lineTo(px + r + 3, py); g.lineTo(px, py + r + 3); g.lineTo(px - r - 3, py); g.fill();
    g.fillStyle = '#ff2e48'; g.beginPath(); g.moveTo(px, py - r); g.lineTo(px + r, py); g.lineTo(px, py + r); g.lineTo(px - r, py); g.fill();
    g.restore();
  }

  function helpPanel(g, a) {
    var x = 22, y = 852, w = 608, h = 206;
    g.save(); g.globalAlpha = a;
    panel(g, x, y, w, h, 16, 'rgba(18,12,52,.9)', PINK, 5);
    panel(g, x + 8, y + 8, w - 16, h - 16, 12, null, 'rgba(120,230,255,.7)', 2);
    if (R.input.touchOn) keycap(g, x + 62, y + 22, '交代', 116);
    else { keycap(g, x + 46, y + 22, R.input.usePad ? 'LB' : 'Q'); T(g, '/', x + 122, y + 60, 34, '#fff', 'center'); keycap(g, x + 140, y + 22, R.input.usePad ? 'RB' : 'E'); }
    T(g, '：キャラ切り替え', x + 222, y + 60, 34, '#ffffff', 'left', UI, '#120a30', 6);
    // 紅
    panel(g, x + 40, y + 78, 208, 78, 12, 'rgba(60,16,60,.9)', '#ff7a6a', 4);
    drawFace(g, 'kurenai', 'normal', 'hud', x + 46, y + 83, 100, 68); icon(g, 'iconKurenai', x + 150, y + 85, 96, 64);
    T(g, '⇄', x + 304, y + 132, 54, '#ffffff', 'center', UI);
    panel(g, x + 360, y + 78, 208, 78, 12, 'rgba(16,30,80,.9)', CYAN, 4);
    drawFace(g, 'aoi', 'normal', 'hud', x + 366, y + 83, 100, 68); icon(g, 'iconAoi', x + 470, y + 85, 96, 64);
    T(g, '紅（くれない）', x + 144, y + 190, 27, '#ffffff', 'center', UI, '#120a30', 5);
    T(g, '蒼（あおい）', x + 464, y + 190, 27, '#ffffff', 'center', UI, '#120a30', 5);
    g.restore();
  }
  function keycap(g, x, y, s, w) {
    w = w || 62; panel(g, x, y, w, 46, 10, 'rgba(20,14,56,.9)', '#ffffff', 4);
    T(g, s, x + w / 2, y + 35, 30, '#ffffff', 'center', UI);
  }
  function keyHints(g, a) {
    var list = R.input.usePad ? [['左スティック', '移動'], ['A', 'ジャンプ'], ['X', '攻撃'], ['LT', '遠距離'], ['↓+X', '斬り上げ'], ['B', 'ダッシュ'], ['Y', '特技'], ['LB+RB', '交錯']] : [['←→', '移動'], ['Space', 'ジャンプ'], ['J', '攻撃'], ['U', '遠距離'], ['↓+J', '斬り上げ'], ['L', 'ダッシュ'], ['K', '特技'], ['F', '交錯']], x = solo() ? 22 : 648, i;
    if (solo()) { list.pop(); if (G.S && G.S.dun) list.push([R.input.usePad ? 'LB' : 'Q', 'フラッシュ'], [R.input.usePad ? 'LB+RB' : 'F', '構え']); }      // 外伝の城: 黒瀬の新しい技（57_dungeon.js）
    g.save(); g.globalAlpha = a;
    // 右下に 2P のドローンや助っ人の枠（x 1452 から）が出ているときは、その手前で折り返して 2 段にする（2026-12-22）
    var x0 = x, xm = (G.drone && G.drone.on) || (G.mako && G.mako.on) ? 1440 : 1900, P = [], row = 0, kw, w;
    for (i = 0; i < list.length; i++) {
      g.font = '24px ' + UI; kw = Math.max(42, g.measureText(list[i][0]).width + 18); w = kw + 7 + g.measureText(list[i][1]).width;
      if (x > x0 && x + w > xm) { x = x0; row++; }
      P.push([x, row, kw]); x += w + 16;
    }
    for (i = 0; i < list.length; i++) {
      var y = 1014 - (row - P[i][1]) * 48; x = P[i][0]; kw = P[i][2];
      panel(g, x, y, kw, 38, 8, 'rgba(20,14,56,.85)', '#ffffff', 3); T(g, list[i][0], x + kw / 2, y + 28, 24, '#fff', 'center');
      T(g, list[i][1], x + kw + 7, y + 28, 24, '#e8e0ff', 'left', UI, '#120a30', 5);
    }
    g.restore();
  }

  // 右下の斜めカットイン（交代した相棒が斬り込んでくる）。顔グラフィックの「怒り」＝戦う顔を大きく見せる
  function cutin(g) {
    var c = G.cutin, u = c.t / 52, k = u < 0.2 ? R.ease(u / 0.2) : (u > 0.8 ? 1 - R.ease((u - 0.8) / 0.2) : 1), off = (1 - k) * 1000;
    var blue = c.who === 'aoi', col = blue ? CYAN : PINK, dark = blue ? '#0c1450' : '#40103c';
    g.save(); g.translate(off, 0);
    g.beginPath(); g.moveTo(1010, 1080); g.lineTo(1300, 790); g.lineTo(1930, 790); g.lineTo(1930, 1080); g.closePath();
    g.save(); g.clip();
    var gr = g.createLinearGradient(0, 790, 0, 1080); gr.addColorStop(0, dark); gr.addColorStop(1, blue ? '#162a8a' : '#7a1c58');
    g.fillStyle = gr; g.fillRect(1000, 780, 940, 310);
    drawFace(g, c.who, 'anger', 'band', 1176, 790, 764, 290);
    gr = g.createLinearGradient(1176, 0, 1400, 0); gr.addColorStop(0, dark); gr.addColorStop(1, 'rgba(0,0,0,0)');      // 顔の左端をなじませる
    g.fillStyle = gr; g.fillRect(1170, 790, 236, 290);
    // 斬撃の帯
    g.globalCompositeOperation = 'lighter';
    for (var i = 0; i < 5; i++) { g.fillStyle = i % 2 ? col : '#ffffff'; g.globalAlpha = 0.42; g.fillRect(1100 + ((c.t * 40 + i * 260) % 1000), 840 + i * 44, 300, 6 + i % 2 * 4); }
    g.globalCompositeOperation = 'source-over'; g.globalAlpha = 1;
    g.imageSmoothingEnabled = false;
    R.drawFrame(g, blue ? R.frame('aoi', 'renjin', 1 + ((c.t >> 2) % 3)) : R.frame('kurenai', 'senpu', (c.t >> 2) % 4), 1232 - (1 - k) * 200, 1072, 3, 1);
    g.restore();
    g.lineWidth = 7; g.strokeStyle = '#ffffff'; g.beginPath(); g.moveTo(1010, 1080); g.lineTo(1300, 790); g.lineTo(1930, 790); g.stroke();
    g.lineWidth = 3; g.strokeStyle = col; g.beginPath(); g.moveTo(1022, 1080); g.lineTo(1305, 797); g.lineTo(1930, 797); g.stroke();
    T(g, blue ? '蒼' : '紅', 1856, 874, 78, col, 'center', MIN, '#ffffff', 6);
    g.restore();
  }
  // 中ボス（黒瀬）の、戦いの最中のカットイン: 左上から紫の帯がすべり込み、シートのカットインの絵と、ひとことを出す（52_karate.js の bossCut）
  function bossCut(g) {
    var c = G.bossCut, u = c.t / 84, k = u < 0.14 ? R.ease(u / 0.14) : (u > 0.82 ? 1 - R.ease((u - 0.82) / 0.18) : 1), off = -(1 - k) * 1300;
    var y = 300, h = 230, x0 = -40, w = 1180, sk = 90, im = R.IMG[(c.img || 'midPic_') + c.pic], i, gr, nm = c.name || '黒瀬', bl = !!c.blue;      // 左上の HP の表示にかからない高さ。img・name・blue = 黒瀬以外のボス（井立は青い帯）
    g.save(); g.translate(off, 0);
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w + sk, y); g.lineTo(x0 + w, y + h); g.lineTo(x0, y + h); g.closePath();
    g.save(); g.clip();
    var gd = !!c.gold, acc = gd ? '#ffc83e' : bl ? '#7af3ff' : '#c98bff', dk = bl ? '#081a40' : '#2a0c50';      // gold = 覚醒のカットイン（金色の帯）
    gr = g.createLinearGradient(x0, 0, x0 + w, 0); gr.addColorStop(0, gd ? '#6a4210' : bl ? '#123a86' : '#3a1470'); gr.addColorStop(1, gd ? '#1e1006' : bl ? '#050d26' : '#12052a');
    g.fillStyle = gr; g.fillRect(x0, y, w + sk, h);
    if (im && im.complete && im.naturalWidth) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, 40, y, h * 450 / 306, h); }
    gr = g.createLinearGradient(40 + h * 450 / 306 - 120, 0, 40 + h * 450 / 306, 0); gr.addColorStop(0, gd ? 'rgba(60,36,8,0)' : bl ? 'rgba(8,26,64,0)' : 'rgba(18,5,42,0)'); gr.addColorStop(1, gd ? '#4a2e0a' : bl ? '#0c2456' : '#1c0838');      // 絵の右端をなじませる
    g.fillStyle = gr; g.fillRect(40 + h * 450 / 306 - 120, y, 122, h);
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 5; i++) { g.fillStyle = i % 2 ? acc : '#ffffff'; g.globalAlpha = 0.3; g.fillRect(x0 + ((c.t * 44 + i * 300) % (w + 200)), y + 22 + i * 48, 260, 4 + i % 2 * 4); }
    g.restore();
    g.lineJoin = 'miter'; g.lineWidth = 7; g.strokeStyle = '#ffffff';
    g.beginPath(); g.moveTo(x0, y); g.lineTo(x0 + w + sk, y); g.lineTo(x0 + w, y + h); g.lineTo(x0, y + h); g.stroke();
    g.lineWidth = 3; g.strokeStyle = acc;
    g.beginPath(); g.moveTo(x0, y + 9); g.lineTo(x0 + w + sk - 9, y + 9); g.moveTo(x0, y + h - 9); g.lineTo(x0 + w - 4, y + h - 9); g.stroke();
    if (c.line2) {      // 2 行の台詞（覚醒）: 名前を小さく上へ
      T(g, nm, 1020, y + 72, 64, acc, 'right', MIN, '#ffffff', 6);
      T(g, c.line, 1030, y + 136, 42, '#ffffff', 'right', MIN, gd ? '#4a2a06' : dk, 8);
      T(g, c.line2, 1030, y + 194, 46, gd ? '#fff3b0' : '#ffffff', 'right', MIN, gd ? '#4a2a06' : dk, 8);
    } else {
      T(g, nm, 1020, y + 100, 90, acc, 'right', MIN, '#ffffff', 7);
      T(g, c.line, 1030, y + 180, 44, '#ffffff', 'right', MIN, dk, 8);
    }
    g.restore();
  }
  // 合体技のカットイン: 紅は左から、蒼は右から、目のあたりの帯がすべり込む
  function crossBand(g, who, dx, y, a) {
    var K = who === 'kurenai', col = K ? PINK : CYAN, dark = K ? '#40103c' : '#0c1450', w = 1180, h = 176, sk = 70, x0 = K ? -80 : 1920 + 80 - w - sk;
    g.save(); g.translate(dx, 0); g.globalAlpha = a;
    g.beginPath(); g.moveTo(x0 + sk, y); g.lineTo(x0 + w + sk, y); g.lineTo(x0 + w, y + h); g.lineTo(x0, y + h); g.closePath();
    g.save(); g.clip();
    var gr = g.createLinearGradient(x0, 0, x0 + w + sk, 0);
    gr.addColorStop(K ? 0 : 1, K ? '#8a2062' : '#1a36a8'); gr.addColorStop(K ? 1 : 0, dark);
    g.fillStyle = gr; g.fillRect(x0, y, w + sk, h);
    var fw = 560, fx = K ? x0 + 150 : x0 + w + sk - 150 - fw;
    drawFace(g, who, 'anger', 'band', fx, y - 18, fw, 213);
    gr = g.createLinearGradient(K ? fx + fw - 170 : fx, 0, K ? fx + fw : fx + 170, 0);      // 顔の内側の端をなじませる
    gr.addColorStop(K ? 0 : 1, 'rgba(0,0,0,0)'); gr.addColorStop(K ? 1 : 0, K ? '#5a1650' : '#12246e');
    g.fillStyle = gr; g.fillRect(K ? fx + fw - 170 : fx - 2, y, 174, h);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * 0.4;
    for (var i = 0; i < 4; i++) { g.fillStyle = i % 2 ? col : '#ffffff'; g.fillRect(x0 + ((G.t * 46 + i * 330) % (w + 300)) * (K ? 1 : -1) + (K ? 0 : w), y + 18 + i * 40, 260, 5 + i % 2 * 4); }
    g.restore();
    g.lineJoin = 'miter'; g.lineWidth = 6; g.strokeStyle = '#ffffff';
    g.beginPath(); g.moveTo(x0 + sk, y); g.lineTo(x0 + w + sk, y); g.moveTo(x0, y + h); g.lineTo(x0 + w, y + h); g.stroke();
    g.lineWidth = 3; g.strokeStyle = col;
    g.beginPath(); g.moveTo(x0 + sk, y + 8); g.lineTo(x0 + w + sk, y + 8); g.moveTo(x0, y + h - 8); g.lineTo(x0 + w, y + h - 8); g.stroke();
    T(g, K ? '紅' : '蒼', K ? x0 + w - 130 : x0 + sk + 150, y + 128, 118, col, 'center', MIN, '#ffffff', 8);
    g.restore();
  }

  // 合体技の題字と、二人の顔のカットイン（t = 始まってからのコマ数）。古仁屋の船への とどめ（78_survivor.js）でも使う
  function crossCut(g, t) {
    var xa = Math.min(1, t / 10) * (t > 96 ? Math.max(0, (118 - t) / 22) : 1), sp = 150 + Math.max(0, 26 - t) * 24, i;
    var cu = t < 9 ? R.ease(t / 9) : t > 40 ? Math.max(0, 1 - (t - 40) / 9) : 1;      // 二人の顔のカットイン
    if (cu > 0) { crossBand(g, 'kurenai', -1300 * (1 - cu), 470, Math.min(1, cu * 2)); crossBand(g, 'aoi', 1300 * (1 - cu), 806, Math.min(1, cu * 2)); }
    g.globalAlpha = xa;
    var ch = ['紅', '蒼', '交', '錯'], cc = [RED, CYAN, '#ffffff', '#ffffff'];
    for (i = 0; i < 4; i++) T(g, ch[i], 960 + (i - 1.5) * sp, 330, 150, cc[i], 'center', MIN, i < 2 ? '#ffffff' : (i === 2 ? RED : CYAN), 10);
    T(g, 'C R O S S   R E B E L L I O N', 960, 392, 30, '#ffffff', 'center', SERIF, '#120a30', 6);
    g.globalAlpha = 1;
  }
  R.UI.crossCut = crossCut;

  // 右下: 2P（四角のドローン）の状態。四角の顔と、修理・シールドが使えるまでの帯。ドローンを呼ぶまでは出さない
  var shikakuPic = null, tamaPic = null;      // 第2章 第4話のあとは、たまりんが動かすドローン（R.DRONE_TAMA）
  function droneHud(g) {
    if (!shikakuPic && window.REBELL_SHIKAKU) { shikakuPic = new Image(); shikakuPic.src = window.REBELL_SHIKAKU.smile; }
    if (!tamaPic && window.REBELL_TAMARIN && window.REBELL_TAMARIN.pics) { tamaPic = new Image(); tamaPic.src = window.REBELL_TAMARIN.pics.fight || window.REBELL_TAMARIN.pics.smile; }
    var d = G.drone; if (!d || !d.on || G.state === 'pause') return;      // ポーズ中は、操作説明に重なるので出さない
    var C = R.DRONE_CFG, x = 1452, y = 916, i, tama = R.DRONE_TAMA && R.DRONE_TAMA(), col = tama ? '#7dffb0' : '#ffc84a', pic = tama ? tamaPic : shikakuPic;
    R.UI.box(g, x, y, 440, 132, col, { fill: 'rgba(10,22,52,.88)', in: false });
    R.UI.tile(g, null, x + 12, y + 12, 150, 108, { c: col, glow: false, draw: function (g2, x1, y1, w1, h1) { R.UI.cover(g2, pic, x1, y1, w1, h1); } });
    T(g, tama ? '2P たまりんのドローン' : '2P 四角のドローン', x + 176, y + 38, tama ? 24 : 26, col, 'left', UI, '#07122e', 5);
    var rows = [['5 修理', 1 - d.repCd / C.REP_CD, d.healT > 0, '#9dffb0'], ['+ シールド', d.shieldT > 0 ? 1 : 1 - d.shdCd / C.SHD_CD, d.shieldT > 0, '#ffe8a0']];
    for (i = 0; i < 2; i++) {
      var r = rows[i], yy = y + 66 + i * 38, ready = r[1] >= 1;
      T(g, r[0], x + 176, yy + 13, 24, ready ? '#ffffff' : '#a8b8e0', 'left', UI, '#07122e', 5);
      R.UI.bar(g, x + 316, yy - 3, 108, 14, r[1], ready || r[2] ? '#ffffff' : '#8a9ac8', ready || r[2] ? r[3] : '#4a5a8a', { line: r[2] && (G.t >> 3) % 2 ? r[3] : '#ffffff' });
    }
    if (d.introT > 0) {      // 呼んだばかりのときは、操作の案内（助っ人の枠が上に出ていれば、もう一つ上へ）
      var iy = G.mako && G.mako.on ? 620 : 760;
      g.globalAlpha = Math.min(1, d.introT / 40);
      R.UI.box(g, 1452, iy, 440, 140, '#ffc84a', { fill: 'rgba(10,22,52,.88)', in: false });
      T(g, 'テンキー  8 4 6 2: 移動', 1474, iy + 40, 24, '#ffffff', 'left', UI, '#07122e', 4);
      T(g, '0: 電撃弾（押しっぱなし）', 1474, iy + 76, 24, '#ffffff', 'left', UI, '#07122e', 4);
      T(g, '5: 修理　+: シールド　-: 戻す', 1474, iy + 112, 24, '#ffffff', 'left', UI, '#07122e', 4);
      g.globalAlpha = 1;
    }
  }
  // 右下: 助っ人の大森（36_mako.js）の状態。顔と、リカバー・プロテクションが使えるまでの帯。ドローンが出ていれば、その上に
  var makoPic = null;
  function makoHud(g) {
    if (!makoPic && window.REBELL_MAKO && window.REBELL_MAKO.pics) { makoPic = new Image(); makoPic.src = window.REBELL_MAKO.pics.normal; }
    var m = G.mako; if (!m || !m.on || G.state === 'pause') return;
    var C = R.MAKO_CFG, x = 1452, y = G.drone && G.drone.on ? 776 : 916, i;
    R.UI.box(g, x, y, 440, 132, '#ff8ae0', { fill: 'rgba(34,10,48,.88)', in: false });
    R.UI.tile(g, null, x + 12, y + 12, 150, 108, { c: '#ff8ae0', glow: false, draw: function (g2, x1, y1, w1, h1) { R.UI.cover(g2, makoPic, x1, y1, w1, h1); } });
    T(g, '助っ人 大森 茉子', x + 176, y + 38, 26, '#ff8ae0', 'left', UI, '#1e0a2e', 5);
    var rows = [['リカバー', 1 - m.healCd / C.HEAL_CD, m.healT > 0, '#7dffc4'], ['プロテクト', m.domeT > 0 ? 1 : 1 - m.domeCd / C.DOME_CD, m.domeT > 0, '#9af0ff']];
    for (i = 0; i < 2; i++) {
      var r = rows[i], yy = y + 66 + i * 38, ready = r[1] >= 1;
      T(g, r[0], x + 176, yy + 13, 24, ready ? '#ffffff' : '#c8b0d8', 'left', UI, '#1e0a2e', 5);
      R.UI.bar(g, x + 316, yy - 3, 108, 14, r[1], ready || r[2] ? '#ffffff' : '#a88ac0', ready || r[2] ? r[3] : '#5a3a7a', { line: r[2] && (G.t >> 3) % 2 ? r[3] : '#ffffff' });
    }
  }
  R.drawHUD = function (g) {
    var p = G.pl, i;
    if (G.state === 'gameover' || G.state === 'clear') { hudVeil(g); return; }      // 結果の画面: 体力やコンボの表示は出さない（白とび・暗転の幕だけ）
    // 文字（ダメージ数字）
    R.UI.pops(g, G.texts, function (t) { return [(t.x - R.viewCam) * 4, (t.y + (G.cam.y || 0)) * 4, t.big ? 46 : 32, t.col, (1 - t.t / t.life) * 2.2, 7]; }, 'str');      // 重なる字は、古いほうが上へよける（61_kit.js）
    g.globalAlpha = 1;
    // 左上: 二人の状態
    charBlock(g, 'kurenai', 18, p.who === 'kurenai');
    if (!solo()) charBlock(g, 'aoi', 138, p.who === 'aoi');      // 外伝は黒瀬ひとり（交代の矢印も出さない）
    g.fillStyle = '#ffffff';
    if (!solo()) { g.beginPath(); g.moveTo(43, 96); g.lineTo(56, 114); g.lineTo(47, 114); g.lineTo(47, 146); g.lineTo(56, 146); g.lineTo(43, 164); g.lineTo(30, 146); g.lineTo(39, 146); g.lineTo(39, 114); g.lineTo(30, 114); g.fill(); }
    // アイテム枠
    var slots = [[703, 'potion', p.potions, '1'], [817, 'crystal', p.crystals, '2'], [931, null, 0, '']];
    for (i = 0; i < 3; i++) {
      var sx = slots[i][0];
      panel(g, sx, 40, i < 2 ? 100 : 78, 72, 12, 'rgba(22,16,60,.86)', '#ffffff', 5);
      if (slots[i][1] === 'potion') pix(g, R.SPR.items.potion, sx + 10, 46, 13 * 3.6, 16 * 3.6);
      if (slots[i][1] === 'crystal') pix(g, R.SPR.items.crystal[(G.t >> 4) % 4], sx + 10, 44, 15 * 3.2, 19 * 3.2);
      if (slots[i][1]) { T(g, '×' + slots[i][2], sx + 92, 100, 29, '#ffffff', 'right', UI, '#120a30', 6); T(g, slots[i][3], sx + 50, 138, 24, '#e0dcff', 'center', UI, '#120a30', 5); }
    }
    // 交錯ゲージ
    var full = p.cross >= 100, cx0 = 1020, cw = 0;
    if (!solo()) {      // 外伝（ひとり）には、交錯ゲージがない
    T(g, '交錯', 703, 186, 26, full && (G.t >> 3) % 2 ? '#ffffff' : '#ffb8e6', 'left', UI, '#120a30', 6);
    panel(g, 766, 160, 244, 30, 6, '#15122e', full ? ((G.t >> 3) % 2 ? '#ffffff' : PINK) : '#ffffff', 4);
    cw = 232 * p.cross / 100;
    if (cw > 1) { var cg = g.createLinearGradient(772, 0, 1004, 0); cg.addColorStop(0, '#ff4fb0'); cg.addColorStop(0.5, '#ffffff'); cg.addColorStop(1, '#37e6ff'); g.fillStyle = cg; g.fillRect(772, 166, cw, 18); }
    if (full && !p.chars.kurenai.down && !p.chars.aoi.down) T(g, '[F] 紅蒼交錯！', 766, 222, 24, (G.t >> 3) % 2 ? '#ffffff' : '#ffe04a', 'left', UI, '#120a30', 6);
    }
    if (solo() && G.S.dun && R.Dungeon) R.Dungeon.hud(g, T, panel);      // 外伝の城: フラッシュのたまり具合・鍵・宝（57_dungeon.js）
    logo(g, 1296, 100, 0.86);
    minimap(g);
    droneHud(g);
    makoHud(g);
    // コンボ
    if (G.combo >= 2) {
      g.save(); g.translate(1680, 392); var s = 1 + G.comboPop * 0.035; g.scale(s, s); g.transform(1, 0, -0.18, 1, 0, 0);
      g.globalAlpha = Math.min(1, G.comboT / 20);
      var gr = g.createLinearGradient(0, -110, 0, 0); gr.addColorStop(0, '#fff3a0'); gr.addColorStop(0.5, '#ff9a2a'); gr.addColorStop(1, '#e8501a');
      g.font = 'bold 128px ' + SERIF; g.textAlign = 'right'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#2a0c20'; g.strokeText(G.combo, 4, 0); g.fillStyle = gr; g.fillText(G.combo, 4, 0);
      g.font = 'bold 60px ' + SERIF; g.textAlign = 'left'; g.lineWidth = 12; g.strokeText('HIT', 12, 0); g.fillStyle = gr; g.fillText('HIT', 12, 0);
      g.fillStyle = '#ff7a2a'; g.beginPath(); g.moveTo(-170, 26); g.lineTo(150, 12); g.lineTo(150, 18); g.fill();
      g.restore();
    }
    styleHud(g);      // スタイルランク（D 〜 紅蒼）
    // 連続攻撃のリズム（BEAT）: 段数の目盛りと、SP・ゲージのたまり方の倍率
    var rb = G.pl.rhythm;
    if (rb > 0 && G.state === 'play') {
      var full = rb >= 6, bc = full ? '#ffe04a' : (G.pl.who === 'kurenai' ? '#ff9ad8' : '#7af3ff');
      T(g, 'BEAT', 1560, 462, 34, bc, 'right', UI, '#120a30', 7);
      for (i = 0; i < 6; i++) { g.fillStyle = i < rb ? bc : 'rgba(40,24,80,.8)'; g.save(); g.translate(1590 + i * 36, 450); g.rotate(PI / 4); g.fillRect(-10, -10, 20, 20); g.restore(); }
      T(g, 'SP・ゲージ ×' + R.beatGain().toFixed(2), 1800, 504, 26, '#ffffff', 'right', UI, '#120a30', 6);
    }
    // ボスの体力
    var b = G.boss;
    if (b && !b.gone && !(b.dead && b.type !== 'dragon')) {
      var mid = !!b.mid, ba = G.bossIntro > 0 ? clamp(1 - G.bossIntro / 110, 0, 1) : 1;      // mid = 中ボス（紫の帯と、顔のアイコン）
      g.globalAlpha = ba;
      T(g, b.name, 520, 968, 38, '#ffffff', 'left', MIN, mid ? '#1e0a3c' : '#2a0818', 8); T(g, b.sub, 1400, 968, 20, mid ? '#d9b8ff' : '#ffb0c0', 'right', UI, mid ? '#1e0a3c' : '#2a0818', 5);
      if (mid && b.phase === 3) bar(g, 510, 978, 900, 30, b.hp / b.max * ba, (G.t >> 3) % 2 ? '#fff3b0' : '#ffd36a', '#c07818');      // 覚醒中は金色の帯
      else if (mid) bar(g, 510, 978, 900, 30, b.hp / b.max * ba, '#c98bff', '#7a2be0'); else bar(g, 510, 978, 900, 30, b.hp / b.max * ba, '#ff9a6a', '#e02a5a');
      if (mid || b.iconOf) midFace(g, b, 392, 906, 104, 114);      // 中ボスと、顔のアイコンを持つボス（井立）
      g.globalAlpha = 1;
      if (G.bossIntro > 20 && G.bossIntro <= 110) {
        var ia = Math.min(1, (110 - G.bossIntro) / 14) * Math.min(1, (G.bossIntro - 20) / 14);
        g.globalAlpha = ia; g.fillStyle = 'rgba(8,2,24,.6)'; g.fillRect(0, 430, 1920, 200);
        g.fillStyle = mid ? '#a050ff' : '#ff2e60'; g.fillRect(0, 430, 1920, 5); g.fillRect(0, 625, 1920, 5);
        if (mid) T(g, b.mid.banner || 'MID BOSS　―　空手使い', 960, 500, 40, (G.t >> 3) % 2 ? '#c98bff' : '#f0e0ff', 'center', UI, '#1e0a3c', 8);
        else T(g, b.banner || (b.type === 'dragon' ? '囚われの姫を救え！' : 'WARNING'), 960, 500, 44, (G.t >> 3) % 2 ? '#ff5a6a' : '#ffd0d6', 'center', SERIF, '#2a0818', 8);
        T(g, b.name, 960, 584, 78, '#ffffff', 'center', MIN, mid ? '#5a1ea8' : '#a8183c', 10); g.globalAlpha = 1;
      }
    }
    if (G.helpT > 0 && !G.boss && G.state === 'play') { var ha = Math.min(1, G.helpT / 40); if (R.input.touchOn) R.UI.chip(g, ha); else { if (!solo()) helpPanel(g, ha); keyHints(g, ha); } }      // 外伝: キャラ切り替えの説明は出さない
    if (G.cutin) cutin(g);
    if (G.bossCut && G.state === 'play') bossCut(g);
    // 合体技の題字
    if (G.cross) crossCut(g, G.cross.t);
    if (G.toast) { var ta = Math.min(1, G.toast.t / 8) * Math.min(1, (130 - G.toast.t) / 20); g.globalAlpha = ta; T(g, G.toast.str, 960, 286 - Math.max(0, 8 - G.toast.t) * 3, 40, G.toast.col, 'center', UI, '#120a30', 9); g.globalAlpha = 1; }
    if (G.card && G.state === 'play') {
      var ct = G.card.t, ca = Math.min(1, ct / 24) * Math.min(1, (190 - ct) / 30);
      g.globalAlpha = ca; g.fillStyle = 'rgba(8,4,30,.62)'; g.fillRect(0, 420, 1920, 220);
      g.fillStyle = PINK; g.fillRect(0, 420, 960 * Math.min(1, ct / 30) * 2, 4); g.fillStyle = CYAN; g.fillRect(1920 - 1920 * Math.min(1, ct / 30), 636, 1920, 4);
      T(g, G.card.title, 960, 540, 74, '#ffffff', 'center', MIN, '#3a1470', 10); T(g, G.card.sub, 960, 598, 28, '#c8b8ff', 'center', SERIF, '#120a30', 5);
      g.globalAlpha = 1;
    }
    hudVeil(g);
  };
  // 画面いっぱいの幕: 目つぶしの光・白とび・色の反転・暗転
  function hudVeil(g) {
    if (G.dazzle > 0) {      // 中ボスのフラッシュで目がくらんでいる: 画面が白く飛び、だんだん戻る
      g.fillStyle = 'rgba(255,255,255,' + (0.88 * Math.pow(G.dazzle / 84, 1.25)) + ')'; g.fillRect(0, 0, 1920, 1080);
    }
    if (G.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(1, G.flash) + ')'; g.fillRect(0, 0, 1920, 1080); }
    if (G.invert > 0 && G.state === 'play') { g.save(); g.globalCompositeOperation = 'difference'; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1920, 1080); g.restore(); }      // とどめの一瞬: 色を反転
    if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); }
  }
  // ---- スタイルランク ----
  //   コンボ数の下に、ランクの大きな文字・次のランクまでの目盛り・いま決めた技の名前（JUST DODGE / CHAIN など）を出す。
  //   S 以上では、画面の端をネオンの光が走る（紅蒼は桃色と水色、S は金色）
  var STYLE_COL = ['', '#9aa0c8', '#7af3ff', '#8dffb0', '#ffe04a', '#ff9a2a', '#ff4fb0'];
  function styleHud(g) {
    var s = G.style; if (!s || s.rank < 1 || G.state !== 'play') return;
    var r = s.rank, AT = R.STYLE_AT, name = R.STYLE_NAMES[r], col = STYLE_COL[r], top = r >= 6, t = G.t, i;
    var lo = AT[r], hi = r < 6 ? AT[r + 1] : 640, u = clamp((s.pts - lo) / (hi - lo), 0, 1);
    // 画面の端の光
    if (r >= 5) {
      var pa = (top ? 0.34 : 0.22) * (0.75 + 0.25 * Math.sin(t * 0.12));
      g.save(); g.globalCompositeOperation = 'lighter';
      [[0, 0, 150, 0, 0], [1920, 0, 1770, 0, 1], [0, 0, 0, 90, 2], [0, 1080, 0, 990, 3]].forEach(function (e) {
        var gr = g.createLinearGradient(e[0], e[1], e[2], e[3]), c = top ? (e[4] % 2 ? '55,230,255' : '255,79,176') : '255,214,90';
        gr.addColorStop(0, 'rgba(' + c + ',' + pa + ')'); gr.addColorStop(1, 'rgba(' + c + ',0)');
        g.fillStyle = gr;
        if (e[4] < 2) g.fillRect(Math.min(e[0], e[2]), 0, 150, 1080); else g.fillRect(0, Math.min(e[1], e[3]), 1920, 90);
      });
      // 端を走る光の筋
      for (i = 0; i < 6; i++) {
        var yy = ((t * (9 + i * 2) + i * 317) % 1300) - 110, left = i % 2 === 0;
        g.fillStyle = 'rgba(' + (top ? (left ? '255,120,200' : '120,240,255') : '255,230,140') + ',' + (pa * 1.6) + ')';
        g.fillRect(left ? 6 + (i >> 1) * 10 : 1908 - (i >> 1) * 10, yy, 4, 110);
      }
      g.restore();
    }
    // ランクの文字
    g.save(); g.translate(1700, 600); var sc = 1 + s.pop * 0.03; g.scale(sc, sc); g.transform(1, 0, -0.18, 1, 0, 0);
    T(g, 'STYLE', -150, -84, 26, '#ffffff', 'left', UI, '#120a30', 6);
    g.font = 'bold ' + (top ? 104 : 132) + 'px ' + (top ? MIN : SERIF); g.textAlign = 'center'; g.lineJoin = 'round'; g.lineWidth = 16; g.strokeStyle = '#1a0a30';
    if (top) {      // 紅蒼: 紅は桃色、蒼は水色
      g.strokeText('紅蒼', 0, 20);
      g.shadowColor = (t >> 2) % 2 ? PINK : CYAN; g.shadowBlur = 30;
      g.fillStyle = PINK; g.textAlign = 'right'; g.fillText('紅', 0, 20); g.fillStyle = CYAN; g.textAlign = 'left'; g.fillText('蒼', 0, 20);
    } else {
      g.strokeText(name, 0, 28);
      if (r >= 4) { g.shadowColor = col; g.shadowBlur = 24; }
      var gr2 = g.createLinearGradient(0, -80, 0, 28); gr2.addColorStop(0, '#ffffff'); gr2.addColorStop(0.55, col); gr2.addColorStop(1, col);
      g.fillStyle = gr2; g.fillText(name, 0, 28);
    }
    g.shadowBlur = 0;
    // 次のランクまでの目盛り
    g.fillStyle = 'rgba(20,10,48,.85)'; g.fillRect(-152, 48, 304, 16);
    g.fillStyle = col; g.fillRect(-148, 52, 296 * u, 8);
    if (s.word) { var wa = Math.min(1, s.word.t / 5) * Math.min(1, (50 - s.word.t) / 14); g.globalAlpha = wa; T(g, s.word.str, 0, 104 - Math.max(0, 6 - s.word.t) * 3, 30, '#ffffff', 'center', UI, '#120a30', 7); g.globalAlpha = 1; }
    g.restore();
  }

  // 中ボスの顔（シートの表情アイコン）。八角形の枠に入れる
  function midFace(g, b, x, y, w, h) {
    var own = !!b.iconOf, im = own ? R.IMG[b.iconImg] : R.IMG.midIcons, D = own ? b.iconData : window.REBELL_MIDBOSS, i = own ? b.iconOf(b) : R.Karate.icon(b);
    if (!im || !im.complete || !im.naturalWidth || !D) return;
    g.save();
    cham(g, x, y, w, h, 14); g.fillStyle = '#1e0a3c'; g.fill();
    g.save(); cham(g, x, y, w, h, 14); g.clip();
    g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(im, i * D.iconSize[0], 0, D.iconSize[0], D.iconSize[1], x, y, w, h);
    if (b.flash > 0) { g.fillStyle = 'rgba(255,255,255,.35)'; g.fillRect(x, y, w, h); }
    g.restore();
    g.lineJoin = 'miter'; cham(g, x, y, w, h, 14); g.lineWidth = 5; g.strokeStyle = '#ffffff'; g.stroke();
    cham(g, x + 4, y + 4, w - 8, h - 8, 11); g.lineWidth = 2; g.strokeStyle = own ? '#7af3ff' : '#c98bff'; g.stroke();
    g.restore();
  }

  // ---- 各画面 ----
  function dim(g, a) { g.fillStyle = 'rgba(6,3,22,' + a + ')'; g.fillRect(0, 0, 1920, 1080); }
  function blinkText(g, s, x, y, size) { if ((G.t >> 5) % 2 === 0) T(g, s, x, y, size, '#ffffff', 'center', UI, '#3a1470', 8); }

  // ---- 起動時のロゴ（GYOKURYU → PHOTO TEAM → presents By KONOMI → タイトル）----
  // 時間はフレーム数（60 で 1 秒）。l1・l2・l3 = それぞれのロゴが始まる時刻
  var SP = { l1: 22, len1: 186, gap: 14, len2: 168, len3: 200, tail: 14 };
  SP.l2 = SP.l1 + SP.len1 + SP.gap; SP.l3 = SP.l2 + SP.len2 + SP.gap; SP.total = SP.l3 + SP.len3 + SP.tail;
  R.SPLASH_LEN = SP.total;
  var SANS = '"Segoe UI","Yu Gothic UI","Meiryo",sans-serif', JADE = '#4be8c0', JADE_L = '#c8fff2', embC = null;

  // 1 文字ずつ、字間をあけて中央ぞろえで並べる。fn(文字, x, 何文字目) が 1 文字ぶんを描く
  function spaced(g, text, cx, font, gap, fn) {
    g.font = font; g.textAlign = 'left'; g.textBaseline = 'alphabetic';
    var ws = [], total = -gap, i, x;
    for (i = 0; i < text.length; i++) { ws.push(g.measureText(text[i]).width); total += ws[i] + gap; }
    x = cx - total / 2;
    for (i = 0; i < text.length; i++) { fn(text[i], x, i); x += ws[i] + gap; }
  }

  // ロゴ 1 の龍が吐く炎。u だけで決まる（状態を持たない）。mx, my = 口の位置（画面の座標）
  //   BR.charge〜BR.fire: 口に光が集まる（火の粉が吸い込まれる）→ BR.fire: 着火の閃光 → BR.end まで炎を吐き続け、BR.end + 炎の寿命で消える
  //   炎は、下の漢字「玉龍」をめがけて吐く（TGT = ねらう点）。文字に当たった炎は、文字に沿って左右へはじける
  var MOUTH = [184, 22], BR = { charge: 36, fire: 58, end: 112, life: 32 }, TGT = [960, 810];      // MOUTH = 龍の影の中の口の位置（emblem のドット）
  function fhash(n) { n = Math.imul(n ^ 0x2545f491, 0x9e3779b1); n ^= n >>> 15; n = Math.imul(n, 0x85ebca6b); n ^= n >>> 13; return (n >>> 0) / 4294967296; }
  function breath(g, u, a, mx, my) {
    var i, k;
    if (u < BR.charge || u > BR.end + BR.life) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    // ため: 口に熱が集まり、まわりの火の粉が吸い込まれていく
    if (u < BR.fire + 6) {
      k = clamp((u - BR.charge) / (BR.fire - BR.charge), 0, 1);
      var cg = g.createRadialGradient(mx, my, 0, mx, my, 10 + 34 * k);
      cg.addColorStop(0, 'rgba(255,240,200,' + (0.9 * k * a) + ')'); cg.addColorStop(0.4, 'rgba(255,150,40,' + (0.55 * k * a) + ')'); cg.addColorStop(1, 'rgba(255,60,20,0)');
      g.fillStyle = cg; g.beginPath(); g.arc(mx, my, 10 + 34 * k, 0, PI * 2); g.fill();
      for (i = 0; i < 14; i++) {
        var ph = ((u - BR.charge) / 14 + fhash(i)) % 1, ang = fhash(i * 7 + 1) * PI * 2, d = (1 - ph) * (60 + 50 * fhash(i * 3));
        g.fillStyle = 'rgba(255,' + (160 + Math.round(80 * ph)) + ',80,' + (ph * a * k) + ')';
        g.fillRect(mx + Math.cos(ang) * d - 1.5, my + Math.sin(ang) * d - 1.5, 3, 3);
      }
    }
    // 炎: 口から「玉龍」の文字へ、粒が広がりながら流れる（白 → 黄 → 橙 → 赤 → 煙）。文字に届いた粒は、左右へはじけて立ちのぼる
    //   1 回目はふつうに重ねて（白い翼や文字の上でも炎の色が見えるように）、2 回目は光として足す
    var L = Math.hypot(TGT[0] - mx, TGT[1] - my), dx = (TGT[0] - mx) / L, dy = (TGT[1] - my) / L, nx = -dy, ny = dx, pass;
    for (pass = 0; pass < 2; pass++) {
      g.globalCompositeOperation = pass ? 'lighter' : 'source-over';
      for (i = 0; ; i++) {
        var ts = BR.fire + i * 0.4; if (ts > BR.end) break;
        var age = u - ts; if (age < 0 || age > BR.life) continue;
        var q = age / BR.life, sp = 32 + 8 * fhash(i * 11), wob = (fhash(i * 5 + 2) - 0.5) * (0.22 + q * 0.5);
        var dist = sp * age * (1 - 0.3 * q), px, py;
        if (dist < L) { px = mx + dx * dist + nx * wob * dist * 0.6; py = my + dy * dist + ny * wob * dist * 0.6; }
        else { var over = dist - L, side = fhash(i * 5 + 2) < 0.5 ? -1 : 1; px = TGT[0] + side * over * (0.35 + 0.5 * fhash(i * 17)); py = TGT[1] - over * 0.28 - q * q * 30; }      // はじけて、文字に沿って広がる
        var rr = (pass ? 1.3 : 0.8) * (12 + 40 * q + 10 * fhash(i * 13)), al = a * (1 - q) * (q < 0.06 ? q / 0.06 : 1);
        var col = q < 0.15 ? '255,248,215' : q < 0.38 ? '255,196,60' : q < 0.65 ? '255,100,24' : '180,30,24';
        var pg = g.createRadialGradient(px, py, 0, px, py, rr);
        pg.addColorStop(0, 'rgba(' + col + ',' + ((pass ? 0.5 : 0.8) * al) + ')'); pg.addColorStop(pass ? 1 : 0.7, 'rgba(' + col + ',0)');
        g.fillStyle = pg; g.beginPath(); g.arc(px, py, rr, 0, PI * 2); g.fill();
      }
    }
    // 着火の閃光と、吐いている間の口の光
    if (u >= BR.fire && u < BR.end + 8) {
      k = u < BR.fire + 10 ? 1 - (u - BR.fire) / 10 : 0;
      if (k > 0) { g.fillStyle = 'rgba(255,200,120,' + (0.35 * k * a) + ')'; g.fillRect(0, 0, 1920, 1080); }
      var mg = g.createRadialGradient(mx, my, 0, mx, my, 30), fl = 0.75 + 0.25 * Math.sin(u * 1.7);
      mg.addColorStop(0, 'rgba(255,250,220,' + (0.9 * fl * a) + ')'); mg.addColorStop(1, 'rgba(255,120,30,0)');
      g.fillStyle = mg; g.beginPath(); g.arc(mx, my, 30, 0, PI * 2); g.fill();
    }
    g.restore();
  }
  // 炎に合わせた翼の動き: ためで大きく振り上げ → 吐く瞬間に打ち下ろす → 吐いている間は小さく羽ばたき → 元に戻る。
  //   龍の影は 1 枚の絵なので、上半分（翼）を縦 2 ドットの帯に切り、体の中心から離れるほど上端を上下させて（伸び縮み）曲げる。
  //   下半分（脚と尾）と、体のまん中（頭）は動かさない。lift = 翼の先の上がり幅（ドット。正 = 上）
  //   動きはゆっくり大きく: 龍が出てすぐから約 0.7 秒かけて振り上げ（38）→ 吐く瞬間から約 0.27 秒で打ち下ろし（-22）→
  //   約 0.87 秒で 1 回、大きくゆったり羽ばたき → 0.4 秒で元の形へ。WF = 各区切りの時刻（ロゴが始まってからのフレーム数）
  var WG = { pad: 44, cut: 54, xc: 172, body: 22, len: 150 }, wingC = null;
  var WF = { up: 14, down: BR.fire, flap: BR.fire + 16, back: BR.fire + 16 + 52, end: BR.fire + 16 + 52 + 24 }, WUP = 38, WDN = 22;
  function wingLift(u) {
    var e = R.ease;
    if (u < WF.up) return 0;
    if (u < WF.down) return WUP * e((u - WF.up) / (WF.down - WF.up));                          // ゆっくり振り上げる
    if (u < WF.flap) return WUP - (WUP + WDN) * e((u - WF.down) / (WF.flap - WF.down));        // 炎と同時に打ち下ろす
    if (u < WF.back) return -WDN * Math.cos(2 * PI * (u - WF.flap) / (WF.back - WF.flap));     // 大きく 1 回羽ばたく（下 → 上 → 下）
    if (u < WF.end) return -WDN * (1 - e((u - WF.back) / (WF.end - WF.back)));                  // 元の形へ
    return 0;
  }
  function wings(src, u) { return bendWings(src, wingLift(u)); }
  function bendWings(src, lift) {
    var P = WG.pad, W = src.width, H = src.height, x, t, dy;
    if (!wingC || wingC.width !== W) wingC = R.mk(W, H + P * 2);
    var c = wingC.getContext('2d'); c.clearRect(0, 0, W, H + P * 2);
    c.drawImage(src, 0, WG.cut, W, H - WG.cut, 0, WG.cut + P, W, H - WG.cut);      // 脚と尾はそのまま
    for (x = 0; x < W; x += 2) {
      t = clamp((Math.abs(x + 1 - WG.xc) - WG.body) / WG.len, 0, 1);
      dy = Math.round(-lift * Math.pow(t, 1.4));
      c.drawImage(src, x, 0, 2, WG.cut, x, P + dy, 2, WG.cut - dy);      // 上端だけを動かし、付け根（下端）は脚につないだまま伸び縮みさせる
    }
    return wingC;
  }
  // 炎を浴びた「玉龍」の文字が焦げていく。BURN.start で炎が届き、BURN.full で焦げきる。焦げた文字には、くすぶる火の粉と煙が残る
  var BURN = { start: 70, full: 108 }, burnC = null;
  function scorch(g, u, a, font) {
    var b = clamp((u - BURN.start) / (BURN.full - BURN.start), 0, 1);
    if (!burnC) burnC = R.mk(440, 110);
    var c = burnC.getContext('2d'), W = burnC.width, H = burnC.height, by = 80, i;
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    spaced(c, '玉龍', W / 2, font, 26, function (ch, x) { c.fillStyle = JADE_L; c.fillText(ch, x, by); });
    if (b > 0) {
      c.globalCompositeOperation = 'source-atop';
      // 下から焦げが広がる（焦げの境目は熱で赤く光る）。焦げた色は、黒い背景でも字が読める焦げ茶
      var fy = H - (H + 20) * R.ease(b), cg = c.createLinearGradient(0, fy - 16, 0, fy + 12);
      cg.addColorStop(0, 'rgba(0,0,0,0)'); cg.addColorStop(0.45, 'rgba(255,150,40,1)'); cg.addColorStop(1, 'rgba(120,70,44,1)');
      c.fillStyle = cg; c.fillRect(0, fy - 16, W, 28);
      var bg = c.createLinearGradient(0, 20, 0, H); bg.addColorStop(0, '#8a5a3a'); bg.addColorStop(1, '#5a3424');
      c.fillStyle = bg; c.fillRect(0, fy + 12, W, H);
      // 焦げのむら（黒い点）と、くすぶる火の粉（明滅する橙の点）
      for (i = 0; i < 260; i++) {
        var x = fhash(i * 3) * W, y = fhash(i * 3 + 1) * H; if (y < fy + 6) continue;
        if (i % 3) { c.fillStyle = 'rgba(20,8,4,.85)'; c.fillRect(x | 0, y | 0, 2 + (i % 3), 2 + (i % 2)); }
        else { var fl = 0.5 + 0.5 * Math.sin(u * (0.2 + fhash(i) * 0.3) + i); c.fillStyle = 'rgba(255,' + (110 + Math.round(100 * fl)) + ',40,' + (0.5 + 0.5 * fl) + ')'; c.fillRect(x | 0, y | 0, 2, 2); }
      }
    }
    var dx0 = 960 - W / 2, dy0 = 826 - by;
    g.save(); g.globalAlpha = a * R.ease(clamp((u - 44) / 24, 0, 1));
    g.drawImage(burnC, dx0, dy0);
    if (b > 0) {      // 焦げた文字のまわりの、くすぶる熱の光と、立ちのぼる煙
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * b * (0.4 + 0.15 * Math.sin(u * 0.31));
      g.shadowColor = '#ff6a20'; g.shadowBlur = 24; g.drawImage(burnC, dx0, dy0); g.shadowBlur = 0;
      g.globalCompositeOperation = 'source-over';
      for (i = 0; i < 18; i++) {
        var per = 46 + Math.floor(fhash(i * 7) * 30), ph = ((u - BURN.start + fhash(i * 9) * per) % per) / per;
        var sx = 960 + (fhash(i * 5) - 0.5) * 150 + Math.sin(ph * 5 + i) * 8, sy = 812 - ph * 90, sr = 6 + ph * 16;
        g.globalAlpha = a * b * (1 - ph) * 0.3; g.fillStyle = 'rgb(110,100,96)';
        g.beginPath(); g.arc(sx, sy, sr, 0, PI * 2); g.fill();
      }
    }
    g.restore();
  }
  // 「GYOKURYU」の文字も焦げる: 炎が文字の列のまん中（K と U の間）を突き抜けた所から、焦げが左右へ燃え広がる。
  //   ABURN.start で燃え始め、ABURN.full で両端まで焦げる。燃え広がる先は赤く光り、焦げた所には火の粉と煙が残る
  var ABURN = { start: 66, full: 128 }, aburnC = null;
  function scorchAlpha(g, u, a, font) {
    var b = clamp((u - ABURN.start) / (ABURN.full - ABURN.start), 0, 1);
    if (b <= 0) return;
    if (!aburnC) aburnC = R.mk(1240, 170);
    var c = aburnC.getContext('2d'), W = aburnC.width, H = aburnC.height, by = 130, mid = W / 2, i;
    var r = 40 + (W / 2) * R.ease(b);      // 焦げの広がり（まん中からの横の距離）
    c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, W, H);
    spaced(c, 'GYOKURYU', mid, font, 22, function (ch, x) { c.fillStyle = '#ffffff'; c.fillText(ch, x, by); });
    c.globalCompositeOperation = 'source-in';      // 文字の形の中だけに、焦げを塗る（焦げていない所は透明にする）
    var bg = c.createLinearGradient(0, 30, 0, H); bg.addColorStop(0, '#8a5a3a'); bg.addColorStop(1, '#4e2c1e');
    c.fillStyle = bg; c.beginPath(); c.rect(mid - r, 0, r * 2, H); c.fill();
    c.globalCompositeOperation = 'source-atop';
    [-1, 1].forEach(function (sd) {      // 燃え広がる先の、赤く光る帯
      var ex = mid + sd * r, eg = c.createLinearGradient(ex - sd * 34, 0, ex, 0);
      eg.addColorStop(0, 'rgba(255,150,40,0)'); eg.addColorStop(0.7, 'rgba(255,170,60,1)'); eg.addColorStop(1, 'rgba(255,230,150,1)');
      c.fillStyle = eg; c.fillRect(sd < 0 ? ex : ex - 34, 0, 34, H);
    });
    for (i = 0; i < 700; i++) {      // 焦げのむらと、くすぶる火の粉
      var x = fhash(i * 3 + 7) * W, y = fhash(i * 3 + 8) * H; if (Math.abs(x - mid) > r - 8) continue;
      if (i % 3) { c.fillStyle = 'rgba(20,8,4,.85)'; c.fillRect(x | 0, y | 0, 2 + (i % 3), 2 + (i % 2)); }
      else { var fl = 0.5 + 0.5 * Math.sin(u * (0.2 + fhash(i) * 0.3) + i); c.fillStyle = 'rgba(255,' + (110 + Math.round(100 * fl)) + ',40,' + (0.5 + 0.5 * fl) + ')'; c.fillRect(x | 0, y | 0, 2, 2); }
    }
    var dx0 = 960 - mid, dy0 = 716 - by;
    g.save(); g.globalAlpha = a; g.drawImage(aburnC, dx0, dy0);
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = a * (0.3 + 0.12 * Math.sin(u * 0.27));      // くすぶる熱の光
    g.shadowColor = '#ff6a20'; g.shadowBlur = 26; g.drawImage(aburnC, dx0, dy0); g.shadowBlur = 0;
    g.globalCompositeOperation = 'source-over';
    for (i = 0; i < 26; i++) {      // 焦げた所から立ちのぼる煙
      var sx0 = (fhash(i * 5 + 3) - 0.5) * 2 * r; if (Math.abs(sx0) > 560) continue;
      var per = 50 + Math.floor(fhash(i * 7 + 2) * 30), ph = ((u - ABURN.start + fhash(i * 9 + 4) * per) % per) / per;
      g.globalAlpha = a * (1 - ph) * 0.26; g.fillStyle = 'rgb(110,100,96)';
      g.beginPath(); g.arc(960 + sx0 + Math.sin(ph * 5 + i) * 8, 690 - ph * 100, 8 + ph * 18, 0, PI * 2); g.fill();
    }
    g.restore();
  }
  // 炎を吐いている間の、画面の小さな揺れ（drawSplash から）
  function breathShake(u) { return u >= BR.fire && u < BR.end ? (u - BR.fire < 12 ? 5 : 1.6) : 0; }

  // ロゴ 1: GYOKURYU。玉（光る輪）の前に龍の影。u = このロゴが始まってからのフレーム数
  function logoGyokuryu(g, u, len) {
    var a = Math.min(1, u / 30) * Math.min(1, (len - u) / 26);
    if (a <= 0) return;
    var cx = 960, cy = 372, pop = 1 + 0.05 * (1 - R.ease(Math.min(1, u / 44))), font = 'bold 112px ' + SERIF;
    g.save();
    var shk = breathShake(u); if (shk) g.translate((fhash(u * 2) - 0.5) * 2 * shk, (fhash(u * 2 + 1) - 0.5) * 2 * shk);      // 炎を吐くと、画面が揺れる
    // 玉
    var rg = g.createRadialGradient(cx, cy, 20, cx, cy, 270);
    rg.addColorStop(0, 'rgba(75,232,192,.36)'); rg.addColorStop(0.6, 'rgba(75,232,192,.10)'); rg.addColorStop(1, 'rgba(75,232,192,0)');
    g.globalAlpha = a; g.fillStyle = rg; g.fillRect(cx - 280, cy - 280, 560, 560);
    g.strokeStyle = JADE; g.lineWidth = 3; g.beginPath();
    g.arc(cx, cy, 196 * pop, -PI / 2, -PI / 2 + PI * 2 * R.ease(Math.min(1, u / 46))); g.stroke();      // 輪を一筆で描く
    g.globalAlpha = a * 0.45; g.lineWidth = 1.5; g.beginPath(); g.arc(cx, cy, 214 * pop, 0, PI * 2); g.stroke();
    // 龍（ボスのドット絵のうち、翼を広げた正面の姿を単色の影にして、紋章として使う）
    var dc = R.Dragon.emblem();
    if (!embC) embC = R.mk(dc.width, dc.height);
    var e = embC.getContext('2d'), eg = e.createLinearGradient(0, 0, 0, embC.height);
    eg.addColorStop(0, '#ffffff'); eg.addColorStop(0.55, JADE_L); eg.addColorStop(1, JADE);
    e.globalCompositeOperation = 'source-over'; e.clearRect(0, 0, embC.width, embC.height); e.drawImage(dc, 0, 0);
    e.globalCompositeOperation = 'source-in'; e.fillStyle = eg; e.fillRect(0, 0, embC.width, embC.height);
    var s = 1.5 * pop;
    g.globalAlpha = a * clamp((u - 6) / 30, 0, 1); g.imageSmoothingEnabled = false; g.shadowColor = JADE; g.shadowBlur = 34;
    var ex0 = cx - embC.width / 2 * s, ey0 = cy - embC.height * 0.46 * s, wd = wings(embC, u);
    g.drawImage(wd, ex0, ey0 - WG.pad * s, wd.width * s, wd.height * s);
    g.shadowBlur = 0;
    // 文字: 1 文字ずつ浮かび上がる
    var burnR = u > ABURN.start ? 40 + 620 * R.ease(clamp((u - ABURN.start) / (ABURN.full - ABURN.start), 0, 1)) : -1;      // 焦げた範囲（scorchAlpha と同じ）
    spaced(g, 'GYOKURYU', 960, font, 22, function (ch, x, i) {
      var k = R.ease(clamp((u - 16 - i * 3) / 16, 0, 1)), y = 716 + (1 - k) * 16, burnt = Math.abs(x + g.measureText(ch).width / 2 - 960) < burnR;
      var gr = g.createLinearGradient(0, y - 90, 0, y + 6); gr.addColorStop(0, '#f4fffb'); gr.addColorStop(0.6, JADE_L); gr.addColorStop(1, '#7af0d4');
      g.globalAlpha = a * k; g.fillStyle = gr; g.shadowColor = burnt ? '#8a2a10' : JADE; g.shadowBlur = 16; g.fillText(ch, x, y); g.shadowBlur = 0;      // 焦げた字は、翡翠の光が消えて赤黒くくすむ
    });
    // 文字の上を走る光
    var sw = (u - 50) / 34;
    if (sw > 0 && sw < 1) {
      var sx = 960 - 560 + sw * 1120;
      g.save(); g.beginPath(); g.moveTo(sx - 20, 610); g.lineTo(sx + 70, 610); g.lineTo(sx + 20, 740); g.lineTo(sx - 70, 740); g.closePath(); g.clip();
      g.globalAlpha = a; g.shadowColor = '#ffffff'; g.shadowBlur = 26;
      spaced(g, 'GYOKURYU', 960, font, 22, function (ch, x) { g.fillStyle = '#ffffff'; g.fillText(ch, x, 716); });
      g.restore();
    }
    scorchAlpha(g, u, a, font);      // 炎が突き抜けたまん中から、焦げが左右へ燃え広がる
    // 下線と、漢字
    var lw = 660 * R.ease(Math.min(1, u / 36));
    g.globalAlpha = a; g.fillStyle = JADE; g.fillRect(960 - lw / 2, 754, lw, 3);
    g.save(); g.translate(960, 755.5); g.rotate(PI / 4); g.fillStyle = JADE_L; g.fillRect(-7, -7, 14, 14); g.restore();
    scorch(g, u, a, '62px ' + MIN);      // 「玉龍」（炎を浴びると焦げる）
    g.globalAlpha = 1;
    breath(g, u, a, ex0 + MOUTH[0] * s, ey0 + MOUTH[1] * s);      // 炎は、文字より手前に
    g.restore();
  }

  // カメラのしぼり（6 枚羽根）。open = 開きぐあい（0〜1）、rot = 回転
  function aperture(g, cx, cy, r, open, rot, col, edge) {
    var n = 6, ri = r * 0.84, ro = Math.max(3, ri * open), i, a, b;
    g.save(); g.translate(cx, cy);
    g.lineWidth = r * 0.085; g.strokeStyle = col; g.beginPath(); g.arc(0, 0, r, 0, PI * 2); g.stroke();      // 外側の輪
    g.beginPath(); g.arc(0, 0, ri, 0, PI * 2);                                                              // 羽根 = 円から六角形の穴を抜いた形
    for (i = 0; i <= n; i++) { a = rot + i * PI * 2 / n; if (i) g.lineTo(Math.cos(a) * ro, Math.sin(a) * ro); else g.moveTo(Math.cos(a) * ro, Math.sin(a) * ro); }
    g.closePath(); g.fillStyle = col; g.fill('evenodd');
    g.strokeStyle = edge; g.lineWidth = 4; g.lineCap = 'butt';                                              // 羽根の境目: 穴の辺を外へ延ばした線
    for (i = 0; i < n; i++) {
      a = rot + i * PI * 2 / n; b = rot + (i + 1) * PI * 2 / n;
      var x0 = Math.cos(a) * ro, y0 = Math.sin(a) * ro, dx = x0 - Math.cos(b) * ro, dy = y0 - Math.sin(b) * ro, L = Math.sqrt(dx * dx + dy * dy) || 1;
      dx /= L; dy /= L;
      var pd = x0 * dx + y0 * dy, t = -pd + Math.sqrt(Math.max(0, pd * pd - (ro * ro - ri * ri)));
      g.beginPath(); g.moveTo(x0, y0); g.lineTo(x0 + dx * (t + 2), y0 + dy * (t + 2)); g.stroke();
    }
    g.restore();
  }

  // ロゴ 2: PHOTO TEAM。ファインダーでピントを合わせ、シャッターを切ると、文字がはっきり写る
  function logoPhoto(g, u, len) {
    var a = Math.min(1, u / 20) * Math.min(1, (len - u) / 26), SH = 46;      // SH = シャッターが切れる時刻
    if (a <= 0) return;
    var cx = 960, cy = 372, shot = u >= SH, k = R.ease(Math.min(1, u / 38)), font = 'bold 100px ' + SANS;
    g.save(); g.globalAlpha = a;
    // ファインダーの四隅（内側へ寄ってくる）
    var bw = 600 + (1 - k) * 230, bh = 350 + (1 - k) * 130, L = 66;
    g.strokeStyle = shot ? '#ffffff' : 'rgba(255,255,255,.7)'; g.lineWidth = 6; g.lineJoin = 'miter'; g.lineCap = 'square';
    [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(function (c) {
      var x = 960 + c[0] * bw, y = 520 + c[1] * bh;
      g.beginPath(); g.moveTo(x - c[0] * L, y); g.lineTo(x, y); g.lineTo(x, y - c[1] * L); g.stroke();
    });
    // しぼり: 絞り込んでいき、切れた瞬間に開く
    var open = shot ? 0.14 + 0.36 * R.ease(Math.min(1, (u - SH) / 18)) : 0.66 - 0.54 * R.ease(Math.min(1, u / (SH - 6)));
    g.globalAlpha = a * 0.55; aperture(g, cx - 4, cy + 3, 122, open, u * 0.012, PINK, '#000000');       // 色のずれ（紅と蒼）
    aperture(g, cx + 4, cy - 3, 122, open, u * 0.012, CYAN, '#000000');
    g.globalAlpha = a; aperture(g, cx, cy, 122, open, u * 0.012, '#ffffff', '#000000');
    // 文字: 切る前はピントの合っていない像、切ったあとは、はっきりした文字
    if (!shot) {
      var blur = (1 - k) * 14 + 3;
      g.save(); if ('filter' in g) g.filter = 'blur(' + blur.toFixed(1) + 'px)';
      g.globalAlpha = a * 0.5;
      spaced(g, 'PHOTO TEAM', 960, font, 24, function (ch, x) { g.fillStyle = '#ffffff'; g.fillText(ch, x, 706); });
      g.restore();
    } else {
      spaced(g, 'PHOTO TEAM', 960, font, 24, function (ch, x) {
        g.globalAlpha = a * 0.85; g.fillStyle = PINK; g.fillText(ch, x - 4, 709); g.fillStyle = CYAN; g.fillText(ch, x + 4, 703);
        g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillText(ch, x, 706);
      });
      var lw = 700 * R.ease(Math.min(1, (u - SH) / 26));
      g.globalAlpha = a; g.fillStyle = '#ffffff'; g.fillRect(960 - lw / 2, 746, lw, 3);
      g.fillStyle = PINK; g.fillRect(960 - lw / 2, 753, lw / 2, 2); g.fillStyle = CYAN; g.fillRect(960, 753, lw / 2, 2);
    }
    // フラッシュ
    var fl = shot ? Math.max(0, 1 - (u - SH) / 18) : 0;
    if (fl > 0) { g.globalAlpha = fl * fl; g.fillStyle = '#ffffff'; g.fillRect(0, 0, 1920, 1080); }
    g.restore();
  }

  // ---- ロゴ 3: presents By KONOMI ----
  // 二人が左右から走ってきてすれ違い（紅蒼交錯）、通ったあとに文字がぽんぽんと生える。振り返って、跳んで、決めポーズ。
  // 文字はフォントに頼らず、丸い線で描く（どの環境でも同じ形になり、1 文字ずつ弾ませられる）。
  //   1 文字 = [字送り, 線…]。座標は、大文字の上端 y=0・小文字の上端 y=40・ベースライン y=100
  //   'M' x y = 始点、'L' x y = 直線、'C' … = 曲線、'E' cx cy rx ry = だ円
  var GLY = {
    K: [78, 'M', 10, 0, 'L', 10, 100, 'M', 66, 0, 'L', 12, 58, 'M', 32, 40, 'L', 70, 100],
    O: [92, 'E', 46, 50, 36, 50],
    N: [88, 'M', 10, 100, 'L', 10, 0, 'L', 78, 100, 'L', 78, 0],
    M: [104, 'M', 10, 100, 'L', 10, 0, 'L', 52, 64, 'L', 94, 0, 'L', 94, 100],
    I: [28, 'M', 14, 0, 'L', 14, 100],
    B: [68, 'M', 10, 0, 'L', 10, 100, 'M', 10, 0, 'L', 30, 0, 'C', 58, 0, 58, 46, 30, 46, 'L', 10, 46, 'M', 30, 46, 'C', 64, 46, 64, 100, 30, 100, 'L', 10, 100],
    y: [52, 'M', 6, 42, 'L', 26, 96, 'M', 46, 42, 'L', 22, 108, 'C', 18, 120, 12, 130, 2, 126],
    p: [62, 'M', 10, 42, 'L', 10, 130, 'E', 31, 70, 21, 28],
    r: [42, 'M', 10, 42, 'L', 10, 100, 'M', 10, 62, 'C', 12, 48, 24, 40, 36, 44],
    e: [56, 'M', 8, 70, 'L', 48, 70, 'C', 48, 34, 8, 34, 8, 70, 'C', 8, 102, 36, 106, 46, 90],
    s: [46, 'M', 38, 50, 'C', 30, 38, 8, 40, 9, 56, 'C', 10, 70, 38, 68, 38, 84, 'C', 38, 100, 14, 104, 6, 92],
    n: [56, 'M', 10, 42, 'L', 10, 100, 'M', 10, 62, 'C', 12, 42, 46, 36, 46, 62, 'L', 46, 100],
    t: [40, 'M', 16, 18, 'L', 16, 84, 'C', 16, 98, 26, 102, 34, 96, 'M', 4, 44, 'L', 32, 44]
  };
  function glyph(g, d) {
    g.beginPath();
    for (var i = 1; i < d.length;) {
      var c = d[i];
      if (c === 'M') { g.moveTo(d[i + 1], d[i + 2]); i += 3; }
      else if (c === 'L') { g.lineTo(d[i + 1], d[i + 2]); i += 3; }
      else if (c === 'C') { g.bezierCurveTo(d[i + 1], d[i + 2], d[i + 3], d[i + 4], d[i + 5], d[i + 6]); i += 7; }
      else { g.moveTo(d[i + 1] + d[i + 3], d[i + 2]); g.ellipse(d[i + 1], d[i + 2], d[i + 3], d[i + 4], 0, 0, PI * 2); i += 5; }
    }
  }
  // 各文字の左端（文字の座標）。.w = 全体の幅
  function wordLayout(s, gap) {
    var x = 0, a = [], i;
    for (i = 0; i < s.length; i++) { a.push(x); x += GLY[s[i]][0] + gap; }
    a.w = x - gap; return a;
  }
  // ぽんっと出る大きさ: 0 から始まり、少し行きすぎてから 1 に落ち着く
  function boing(v) { return v <= 0 ? 0 : 1 - Math.exp(-v * 0.32) * Math.cos(v * 0.55); }
  function rnd(i) { var s = Math.sin(i * 127.1 + 311.7) * 43758.5453; return s - Math.floor(s); }
  // 細い丸線の文字（presents / By）。中央ぞろえ。pop(i) = i 文字目の大きさ
  function lineWord(g, s, cx, base, sc, gap, lw, col, glow, pop) {
    var L = wordLayout(s, gap), x = cx - L.w * sc / 2, i, k, d;
    g.lineCap = 'round'; g.lineJoin = 'round';
    for (i = 0; i < s.length; i++) {
      k = pop(i); if (k <= 0) continue;
      d = GLY[s[i]];
      g.save(); g.translate(x + (L[i] + d[0] / 2) * sc, base); g.scale(sc * k, sc * k); g.translate(-d[0] / 2, -100);
      glyph(g, d);
      g.strokeStyle = glow; g.lineWidth = lw * 2.6; g.globalAlpha = 0.3; g.stroke();
      g.strokeStyle = col; g.lineWidth = lw; g.globalAlpha = 1; g.stroke();
      g.restore();
    }
  }
  // あめ玉のような太い文字（KONOMI）。w = 線の太さ（文字の座標で）、col = [地の色, 上のほうの明るい色]
  //   halo = true なら、まわりににじむ光だけを描く（となりの文字に光がかぶらないよう、先に全部の光を描く）
  function candy(g, d, w, col, halo) {
    g.lineCap = 'round'; g.lineJoin = 'round';
    glyph(g, d);
    if (halo) {
      g.strokeStyle = col[0]; g.globalAlpha = 0.1; g.lineWidth = w + 30; g.stroke(); g.globalAlpha = 0.13; g.lineWidth = w + 20; g.stroke(); g.globalAlpha = 0.16; g.lineWidth = w + 12; g.stroke();
      g.globalAlpha = 1; return;
    }
    g.globalAlpha = 1; g.strokeStyle = '#ffffff'; g.lineWidth = w + 6; g.stroke();         // 白いふち
    var gr = g.createLinearGradient(0, -8, 0, 108); gr.addColorStop(0, col[1]); gr.addColorStop(0.55, col[0]); gr.addColorStop(1, col[0]);
    g.strokeStyle = gr; g.lineWidth = w; g.stroke();
    g.save(); g.beginPath(); g.rect(-40, -40, 240, 92); g.clip();                           // つや（上半分だけ）
    g.translate(-w * 0.15, -w * 0.17); glyph(g, d);
    g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = w * 0.2; g.stroke(); g.restore();
  }
  // O の中の顔。mood: 0 = ふつう、1 = にっこり、2 = まばたき。look = 目線（-1 = 左、1 = 右）
  function oFace(g, col, mood, look) {
    var i, x;
    g.fillStyle = col[0]; g.globalAlpha = 0.16; g.beginPath(); g.ellipse(46, 50, 27, 41, 0, 0, PI * 2); g.fill();
    g.globalAlpha = 1; g.fillStyle = '#ffffff'; g.strokeStyle = '#ffffff'; g.lineWidth = 2.6; g.lineCap = 'round';
    for (i = -1; i <= 1; i += 2) {
      x = 46 + i * 11 + look * 1.6; g.beginPath();
      if (mood === 1) { g.arc(x, 49, 4.6, PI * 1.12, PI * 1.88); g.stroke(); }
      else if (mood === 2) { g.moveTo(x - 4, 46); g.lineTo(x + 4, 46); g.stroke(); }
      else { g.arc(x, 46, 3.9, 0, PI * 2); g.fill(); }
    }
    g.beginPath(); g.arc(46, 53, mood === 1 ? 6.5 : 5, PI * 0.12, PI * 0.88); g.stroke();      // 口
    g.fillStyle = '#ff9ac6'; g.globalAlpha = 0.8;                                               // ほっぺ
    g.beginPath(); g.ellipse(27, 58, 5.2, 3.2, 0, 0, PI * 2); g.fill();
    g.beginPath(); g.ellipse(65, 58, 5.2, 3.2, 0, 0, PI * 2); g.fill();
    g.globalAlpha = 1;
  }
  function heart(g, x, y, s, rot) {
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.scale(s, s); g.beginPath(); g.moveTo(0, 0.9);
    g.bezierCurveTo(-1.5, -0.2, -0.75, -1.25, 0, -0.45); g.bezierCurveTo(0.75, -1.25, 1.5, -0.2, 0, 0.9); g.closePath(); g.fill(); g.restore();
  }
  // きらめき（4 つの角がとがった星）。thin = くびれの細さ（小さいほど、細い光の筋になる）
  function spark(g, x, y, r, rot, thin) {
    var q = r * (thin || 0.14);
    g.save(); g.translate(x, y); g.rotate(rot || 0); g.beginPath(); g.moveTo(r, 0);
    for (var i = 1; i <= 4; i++) { var a = i * PI / 2, m = a - PI / 4; g.quadraticCurveTo(Math.cos(m) * q, Math.sin(m) * q, Math.cos(a) * r, Math.sin(a) * r); }
    g.closePath(); g.fill(); g.restore();
  }
  // 光の筋 1 本（細長いひし形）
  function ray(g, x, y, r, w, rot) {
    g.save(); g.translate(x, y); g.rotate(rot); g.beginPath(); g.moveTo(r, 0); g.lineTo(0, w); g.lineTo(-r, 0); g.lineTo(0, -w); g.closePath(); g.fill(); g.restore();
  }
  // ぱっと光る（やわらかい光の玉 + 細い十字の筋）
  function flare(g, x, y, r, al) {
    if (r <= 1 || al <= 0) return;
    var rg = g.createRadialGradient(x, y, 0, x, y, r * 0.62);
    rg.addColorStop(0, 'rgba(255,255,255,' + 0.9 * al + ')'); rg.addColorStop(0.16, 'rgba(255,236,250,' + 0.55 * al + ')'); rg.addColorStop(0.45, 'rgba(255,190,235,' + 0.16 * al + ')'); rg.addColorStop(1, 'rgba(190,170,255,0)');
    g.globalAlpha = 1; g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
    g.globalAlpha = al; g.fillStyle = '#ffffff';
    ray(g, x, y, r, r * 0.04, 0); ray(g, x, y, r * 0.82, r * 0.04, PI / 2); ray(g, x, y, r * 0.42, r * 0.028, PI / 4); ray(g, x, y, r * 0.42, r * 0.028, -PI / 4);
    g.globalAlpha = 1;
  }
  function glowSpot(g, x, y, r, rgb, al) {
    if (al <= 0) return;
    var rg = g.createRadialGradient(x, y, 0, x, y, r);
    rg.addColorStop(0, 'rgba(' + rgb + ',' + al + ')'); rg.addColorStop(1, 'rgba(' + rgb + ',0)');
    g.fillStyle = rg; g.fillRect(x - r, y - r, r * 2, r * 2);
  }

  // 時間割（このロゴが始まってからのフレーム数）
  //   T0 走り出す、T1 止まりはじめる、T2 止まる、T3 跳ぶ（蒼は wait だけ遅れる）、JD・JH = ジャンプの長さと高さ、H2 = 2 回目の小さなジャンプ
  //   FLOOR = 床の高さ、S = KONOMI の大きさ、W = 線の太さ、GAP = 字間
  var KN = { T0: 8, T1: 46, T2: 60, T3: 70, JD: 26, JH: 132, H2: 142, HD: 18, FLOOR: 756, S: 1.5, W: 17.4, GAP: 20, BURST: 36 };
  var ACT = {
    kurenai: { x0: -160, x1: 1620, dir: 1, rate: 0.55, wait: 0, idle: 1 },
    aoi: { x0: 2080, x1: 300, dir: -1, rate: 0.5, wait: 6, idle: 0 }
  };
  var KCOL = [['#55ccff', '#c8f0ff'], ['#7ab2ff', '#d3e4ff'], ['#a79aff', '#e0dbff'], ['#d48ef2', '#f3dafc'], ['#ff84cc', '#ffd6ee'], ['#ff6c9c', '#ffcbdd']];
  // またたく星: [x, 床からの高さ, 大きさ, またたきのずれ, 色]
  var KTW = [[742, 246, 13, 0, '#ffffff'], [1184, 264, 16, 1.7, '#ffd9ef'], [640, 324, 10, 3.1, '#bfe9ff'], [1312, 218, 11, 4.4, '#ffffff'], [872, 364, 9, 2.2, '#ffe9a8'], [1060, 360, 8, 5.3, '#bfe9ff'],
    [452, 150, 9, 0.9, '#ffd9ef'], [1470, 156, 10, 3.8, '#bfe9ff'], [960, -84, 9, 1.2, '#ffe9a8'], [706, -90, 7, 2.9, '#ffffff'], [1226, -96, 8, 4.9, '#ffd9ef']];
  var kPop = null;
  // 走ってくる位置: 一定の速さで来て、T1 からだんだん遅くなり、T2 で止まる
  function runX(A, u) {
    var v0 = Math.abs(A.x1 - A.x0) / (KN.T1 - KN.T0 + (KN.T2 - KN.T1) / 2), v;
    if (u <= KN.T0) return A.x0;
    if (u < KN.T1) return A.x0 + A.dir * v0 * (u - KN.T0);
    v = Math.min(1, (u - KN.T1) / (KN.T2 - KN.T1));
    return A.x0 + A.dir * v0 * (KN.T1 - KN.T0 + (KN.T2 - KN.T1) * (v - v * v / 2));
  }
  // 文字が生える時刻: その場所を、走っている子が通りすぎた少しあと（真ん中から外へ順に出る）
  function konomiPops(L) {
    var a = [], i, cx, u, A;
    for (i = 0; i < 6; i++) {
      cx = 960 + (L[i] + GLY['KONOMI'[i]][0] / 2 - L.w / 2) * KN.S;
      A = cx >= 960 ? ACT.kurenai : ACT.aoi;
      for (u = KN.T0; u < KN.T2; u += 0.25) if ((runX(A, u) - cx) * A.dir >= 0) break;
      a.push({ cx: cx, t: u + 4 });
    }
    return a;
  }
  // 着地の時刻と、どちら側か（1 = 右の紅、-1 = 左の蒼）、文字の跳ねる高さ
  function landings() {
    var k = KN.T3 + KN.JD, a = k + ACT.aoi.wait, h = KN.H2 + KN.HD;
    return [[k, 1, 20], [a, -1, 20], [h, 1, 11], [h + ACT.aoi.wait, -1, 11]];
  }
  // 二人が着地するたび、近い文字から順に小さく跳ねる。そのあとは、ゆるく波うつ
  function letterHop(u, i) {
    var y = 0, E = landings(), n, v;
    for (n = 0; n < E.length; n++) {
      v = u - E[n][0] - 2 - (E[n][1] > 0 ? 5 - i : i) * 2.2;
      if (v > 0 && v < 12) y -= E[n][2] * Math.sin(PI * v / 12);
    }
    if (u > 114) y -= 5 * Math.pow(Math.max(0, Math.sin(u * 0.105 - i * 0.8)), 2) * Math.min(1, (u - 114) / 20);
    return y;
  }
  // 主人公のコマを、ロゴ画面の大きさ（シートの 1 ドット = 4）で描く。位置は 4 の倍数にそろえて、ドットをくずさない
  function chibi(g, f, x, y, face, sx, sy) {
    g.save(); g.translate(Math.round(x / 4) * 4, Math.round(y / 4) * 4); g.scale(face * 4 * sx, 4 * sy);
    g.imageSmoothingEnabled = false; g.drawImage(f.c, -f.ox, -f.oy); g.restore();
  }
  function actor(g, who, u) {
    if (u < KN.T0 || !R.SPR[who]) return;
    var A = ACT[who], x = runX(A, u), y = KN.FLOOR, face = A.dir, sx = 1, sy = 1, f, v;
    var J0 = KN.T3 + A.wait, L0 = J0 + KN.JD, H0 = KN.H2 + A.wait;
    if (u < KN.T1) f = R.frame(who, 'run', Math.floor((u - KN.T0) * A.rate) % R.SPR[who].run.length);      // 走ってくる
    else if (u < KN.T2 - 4) f = R.frame(who, 'slide', 1);                                                     // 砂ぼこりを上げて止まる
    else if (u < KN.T2 + 1) f = R.frame(who, 'stop', 0);
    else {
      face = -A.dir;                                                                                           // 振り返って、文字のほうを見る
      if (u < J0 - 3) { f = R.frame(who, 'idle', A.idle); v = (u - KN.T2 - 1) / 5; if (v < 1) y -= 16 * Math.sin(PI * v); }
      else if (u < J0) { f = R.frame(who, 'idle', A.idle); sx = 1.07; sy = 0.9; }                             // ぐっと沈んで
      else if (u < L0) {                                                                                       // 跳ぶ
        v = (u - J0) / KN.JD; y -= KN.JH * 4 * v * (1 - v);
        f = R.frame(who, 'jump', v < 0.3 ? 2 : v < 0.62 ? 3 : 4);
        if (v < 0.2) { sx = 0.94; sy = 1.08; }
      }
      else if (u < L0 + 6) f = R.frame(who, 'land', 1);                                                       // 着地
      else {                                                                                                   // 決めポーズ（きらきら付き）
        f = R.frame(who, 'event', 1); v = u - L0 - 6;
        if (v < 7) { sx = 1 - 0.06 * (1 - v / 7); sy = 1 + 0.09 * (1 - v / 7); }
        v = (u - H0) / KN.HD; if (v > 0 && v < 1) y -= 46 * 4 * v * (1 - v);                                   // もう一度、小さく跳ねる
      }
    }
    chibi(g, f, x, y, face, sx, sy);
  }

  function logoKonomi(g, u, len) {
    var a = Math.min(1, u / 14) * Math.min(1, (len - u) / 24), FL = KN.FLOOR, i, v, k, d;
    if (a <= 0) return;
    var L = wordLayout('KONOMI', KN.GAP), E = landings();
    if (!kPop) kPop = konomiPops(L);
    g.save();
    // 奥の明かり（左 = 蒼の色、右 = 紅の色）
    var ga = R.ease(clamp((u - 30) / 40, 0, 1));
    glowSpot(g, 300, FL - 120, 560, '85,204,255', 0.2 * ga); glowSpot(g, 1620, FL - 120, 560, '255,108,156', 0.2 * ga); glowSpot(g, 960, FL - 60, 640, '167,154,255', 0.12 * ga);
    // 床の線（二人がすれ違ったところから、左右へ伸びる）
    var fw = 830 * R.ease(clamp((u - KN.BURST) / 22, 0, 1));
    if (fw > 0) {
      var lg = g.createLinearGradient(130, 0, 1790, 0);
      lg.addColorStop(0, 'rgba(85,204,255,0)'); lg.addColorStop(0.12, '#55ccff'); lg.addColorStop(0.5, '#b7a0ff'); lg.addColorStop(0.88, '#ff6c9c'); lg.addColorStop(1, 'rgba(255,108,156,0)');
      g.fillStyle = lg; g.fillRect(960 - fw, FL + 3, fw * 2, 4);
    }
    // すれ違った瞬間の光（文字と二人の後ろで光る）
    var bx = 960, by = FL - 128, bv = u - KN.BURST;
    if (bv >= 0 && bv < 18) { g.globalAlpha = 0.85 * (1 - bv / 18); g.strokeStyle = '#e8dcff'; g.lineWidth = 7 * (1 - bv / 18) + 1; g.beginPath(); g.arc(bx, by, 24 + 190 * R.ease(bv / 18), 0, PI * 2); g.stroke(); }
    if (bv >= 0 && bv < 16) flare(g, bx, by, 230 * Math.sin(PI * bv / 16), Math.min(1, (16 - bv) / 7));
    g.globalAlpha = 1;
    // presents（1 文字ずつ、ぽんぽんと出る）
    lineWord(g, 'presents', 960, FL - 286, 0.66, 9, 10, '#fff0f8', '#ff7ac8', function (n) { return boing(u - 6 - n * 2.6); });
    // By（K の左上に、少しかたむけて）
    v = u - 53;
    if (v > 0) {
      g.save(); g.translate(538, FL - 232); g.rotate(-0.12 + 0.12 * Math.exp(-v * 0.2) * Math.sin(v * 0.7));
      lineWord(g, 'By', 0, 0, 0.62, 6, 11, '#ffffff', '#a79aff', function () { return boing(v); }); g.restore();
    }
    // KONOMI（先に全部の文字の光、そのあと文字）
    var happy = (u >= E[0][0] - 24 && u < E[1][0] + 14) || (u >= KN.H2 + 2 && u < E[3][0] + 6);
    var mood = happy ? 1 : ((u + 22) % 72 >= 66 ? 2 : 0), pass;
    for (pass = 0; pass < 2; pass++) for (i = 0; i < 6; i++) {
      v = u - kPop[i].t; if (v <= 0) continue;
      k = boing(v); d = GLY['KONOMI'[i]];
      g.save(); g.translate(kPop[i].cx, FL - 15 + letterHop(u, i)); g.rotate(0.16 * Math.exp(-v * 0.22) * Math.sin(v * 0.7)); g.scale(KN.S * k, KN.S * k); g.translate(-d[0] / 2, -100);
      candy(g, d, KN.W, KCOL[i], pass === 0);
      if (pass && d === GLY.O) oFace(g, KCOL[i], mood, i === 1 ? 1 : -1);
      g.restore();
    }
    // 二人
    actor(g, 'aoi', u); actor(g, 'kurenai', u);
    // すれ違った瞬間に飛びちる、ハートと星
    v = bv;
    if (v >= 0 && v < 46) {
      for (i = 0; i < 16; i++) {
        var an = i / 16 * PI * 2 + rnd(i) * 0.5, sp = 9 + rnd(i + 20) * 9, life = 30 + rnd(i + 40) * 14;
        if (v >= life) continue;
        var dist = sp * (1 - Math.exp(-v * 0.09)) / 0.09, px = bx + Math.cos(an) * dist, py = by + Math.sin(an) * dist * 0.8 + 0.09 * v * v, sz = (10 + rnd(i + 60) * 8) * Math.min(1, v / 4);
        g.globalAlpha = Math.min(1, (life - v) / 10);
        if (i % 3 === 0) { g.fillStyle = i % 2 ? '#7fd4ff' : '#ff7fb5'; heart(g, px, py, sz, (rnd(i + 80) - 0.5) * 0.8); }
        else if (i % 3 === 1) { g.fillStyle = i % 2 ? '#ffe9a0' : '#ffffff'; spark(g, px, py, sz * 1.2, v * 0.08); }
        else { g.fillStyle = '#c9b8ff'; g.beginPath(); g.arc(px, py, sz * 0.4, 0, PI * 2); g.fill(); }
      }
    }
    // まわりで、またたく星
    for (i = 0; i < KTW.length; i++) {
      var tw = KTW[i], ta = clamp((u - 44 - i * 3) / 14, 0, 1), ts = 0.5 + 0.5 * Math.sin(u * 0.17 + tw[3]);
      if (ta <= 0) continue;
      g.globalAlpha = ta * (0.3 + 0.7 * ts); g.fillStyle = tw[4]; spark(g, tw[0], FL - tw[1], tw[2] * (0.6 + 0.5 * ts), 0);
    }
    // 決めポーズのあと、ハートがふわふわ昇る
    [['kurenai', '#ff7fb5'], ['aoi', '#8fd6ff']].forEach(function (h) {
      var A = ACT[h[0]], s0 = KN.T3 + A.wait + KN.JD + 8, j, t, hx, hy;
      for (j = 0; j < 3; j++) {
        t = u - s0 - j * 15; if (t < 0) continue;
        t %= 46; hx = A.x1 + (j - 1) * 34 + 10 * Math.sin(t * 0.2 + j * 2); hy = FL - 300 - t * 1.8;
        g.globalAlpha = Math.sin(PI * t / 46) * 0.95; g.fillStyle = h[1]; heart(g, hx, hy, 11 + j * 2 + t * 0.08, 0.2 * Math.sin(t * 0.15 + j));
      }
    });
    // 入りと終わりは、黒をかぶせてフェード
    g.globalAlpha = 1 - a; g.fillStyle = '#000000'; g.fillRect(0, 0, 1920, 1080);
    g.restore();
  }

  R.drawSplash = function (g) {
    var t = G.stateT;
    g.fillStyle = '#000000'; g.fillRect(0, 0, 1920, 1080);
    if (t >= SP.l1 && t < SP.l1 + SP.len1) logoGyokuryu(g, t - SP.l1, SP.len1);
    else if (t >= SP.l2 && t < SP.l2 + SP.len2) logoPhoto(g, t - SP.l2, SP.len2);
    else if (t >= SP.l3 && t < SP.l3 + SP.len3) logoKonomi(g, t - SP.l3, SP.len3);
  };

  // ---- タイトル画面の、紅い月と、羽ばたく龍の影 ----
  //   空の絵の月を大きく描き直し、その前で、龍の影が大きく羽ばたきながら浮かぶ。
  //   龍の影は起動ロゴと同じ絵（R.Dragon.emblem）を黒く塗ったもの。翼の曲げ方は起動ロゴと同じ bendWings
  var TM = { x: 935, y: 236, r: 150 }, darkC = null;      // ポスターとタイトルロゴの間（月の左端はポスターの後ろに隠れる）
  //   2026-12-03 の要望「タイトルの二つの月はゆっくり対照的に回るように」: 紅い月は右回り、青い月は左回りに、約 150 秒で 1 回転。
  //   月の絵（68 ドット四方）を、ドットのまま（ぼかさずに）小さな画面の上で回してから広げるので、回ってもドットの粗さが変わらない
  var MOON_SPIN = PI * 2 / (60 * 150), spinC = {};
  function spunMoon(key, src, sx, sy, a) {
    var c = spinC[key] || (spinC[key] = R.mk(68, 68)), q = c.getContext('2d');
    q.setTransform(1, 0, 0, 1, 0, 0); q.clearRect(0, 0, 68, 68); q.imageSmoothingEnabled = false;
    q.translate(34, 34); q.rotate(a); q.drawImage(src, sx, sy, 68, 68, -34, -34, 68, 68); q.setTransform(1, 0, 0, 1, 0, 0);
    return c;
  }
  function titleMoon(g, t) {
    var sky = R.BG.sky, x = TM.x, y = TM.y, r = TM.r, i;
    g.save();
    var hg = g.createRadialGradient(x, y, r * 0.9, x, y, r * 2);      // 月のまわりの赤い光（ゆっくり脈打つ）
    hg.addColorStop(0, 'rgba(255,40,70,' + (0.32 + 0.06 * Math.sin(t * 0.03)) + ')'); hg.addColorStop(1, 'rgba(255,0,40,0)');
    g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 2, 0, PI * 2); g.fill();
    g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.clip();
    g.imageSmoothingEnabled = false; g.drawImage(spunMoon('red', sky, 245 - 34, 56 - 34, t * MOON_SPIN), x - r, y - r, r * 2, r * 2);      // 右回りに、ゆっくり回る
    var mg = g.createLinearGradient(0, y - r, 0, y + r); mg.addColorStop(0, 'rgba(255,60,80,.18)'); mg.addColorStop(1, 'rgba(60,0,20,.45)');
    g.fillStyle = mg; g.fillRect(x - r, y - r, r * 2, r * 2);
    for (i = 0; i < 3; i++) {      // 月の前を流れる黒い雲の筋
      var w = r * (1 + fhash(i * 3) * 0.8), cx = x - r - w + ((t * (0.25 + 0.15 * fhash(i)) + fhash(i * 7) * 900) % (r * 2 + w * 2)), cy = y - r * 0.5 + i * r * 0.45;
      g.fillStyle = 'rgba(14,4,18,.55)'; g.fillRect(cx, cy, w, 7); g.fillRect(cx + w * 0.25, cy + 9, w * 0.5, 3);
    }
    g.restore();
    // 龍の影
    var dc = R.Dragon.emblem();
    if (dc.width <= 8) return;      // 龍の絵がまだ読み込まれていない
    if (!darkC) {
      darkC = R.mk(dc.width, dc.height);
      var d = darkC.getContext('2d'); d.drawImage(dc, 0, 0); d.globalCompositeOperation = 'source-in'; d.fillStyle = '#0c0414'; d.fillRect(0, 0, dc.width, dc.height);
    }
    // 羽ばたき: ゆっくり大きく振り上げ（周期の 6 割）→ 力強く打ち下ろす（4 割）。打ち下ろすと体が浮き、振り上げる間に沈む
    var P = 84, p = (t % P) / P, e = R.ease, s = 1.0;
    var lift = p < 0.6 ? -24 + 60 * e(p / 0.6) : 36 - 60 * e((p - 0.6) / 0.4);
    var rise = p < 0.6 ? 8 * e(p / 0.6) : 8 - 16 * e((p - 0.6) / 0.4);      // 正 = 沈む
    var wd = bendWings(darkC, lift), dx = x - darkC.width / 2 * s + Math.sin(t * 0.011) * 12, dy = y - 56 + rise + Math.sin(t * 0.017) * 6;
    g.save(); g.imageSmoothingEnabled = false; g.shadowColor = 'rgba(255,40,60,.9)'; g.shadowBlur = 18;
    g.drawImage(wd, dx, dy - WG.pad * s, wd.width * s, wd.height * s);
    g.restore();
  }

  // ---- タイトル画面の、青い月（2026-12-03 の要望「タイトル画面に青い月も加えて、赤と青が対比しているように」）----
  //   紅い月（左、龍の影）と向かい合うように、右上に青い月。右半分が画面の外に少しはみ出す。
  //   絵は紅い月と同じ空の月を、左右を反転し青く塗り直したもの（blueTex、一度だけ作る）。光の脈打ちは紅い月と逆の拍子で、雲の筋は逆向きに流れる
  var BM = { x: 1812, y: 120, r: 124 }, blueTex = null;
  function makeBlueTex(sky) {
    var c = R.mk(68, 68), q = c.getContext('2d'), i;
    q.translate(68, 0); q.scale(-1, 1); q.drawImage(sky, 245 - 34, 56 - 34, 68, 68, 0, 0, 68, 68);
    var d = q.getImageData(0, 0, 68, 68), a = d.data;
    for (i = 0; i < a.length; i += 4) {
      var v = a[i] * 0.62 + a[i + 1] * 0.28 + a[i + 2] * 0.1;
      a[i] = Math.min(255, v * 0.26); a[i + 1] = Math.min(255, v * 0.68 + 6); a[i + 2] = Math.min(255, v * 1.5 + 34);
    }
    q.putImageData(d, 0, 0); return c;
  }
  // 青い月の中の少女の影（2026-12-03 の要望「青い月にルイの影もうっすら入れて」）。
  //   月詠 ルイの立ち姿（art/source の FFF4D309、上げない素材）を見ながら、全身の輪郭（長い髪・ケープ・左右非対称のスカート・ブーツ）を手でなぞった多角形。絵そのものは使わない。
  //   座標は立ち姿の切り出し（幅 400 に縮めたもの）の上での位置。小さな画面（k 倍）に塗ってふちを切り、ドットの粗さで広げる
  var RUI_SIL = [[205, 6], [240, 12], [262, 30], [280, 65], [292, 110], [305, 140], [340, 150], [388, 132], [370, 160], [330, 175], [312, 200], [330, 240], [350, 280], [392, 300], [360, 312], [352, 340], [362, 398], [328, 405], [330, 445],
    [350, 560], [360, 680], [372, 800], [376, 1012], [300, 1000], [292, 1170], [150, 1170], [150, 1045], [60, 1000], [45, 880], [58, 800], [100, 700], [120, 650], [72, 612],
    [62, 560], [72, 500], [80, 440], [92, 380], [100, 320], [104, 260], [110, 205], [125, 170], [142, 130], [152, 90], [162, 50], [178, 20]];
  var RUI_HOLE = [[[124, 236], [142, 232], [150, 430], [138, 470], [122, 430]],      // 抜くすき間: 左の髪と腕の間・右の髪の房とケープの間・スカートの下の両足の間
    [[350, 316], [380, 312], [354, 346]], [[205, 1040], [232, 1040], [222, 1110], [214, 1110]]];
  var RS = { k: 0.1, s: 0.205, cx: 215, dx: -26 }, ruiSil = null;      // s = 画面での倍率、cx = 体の中心の x、dx = 月の中心からのずれ
  function makeRuiSil() {
    var k = RS.k, c = R.mk(Math.ceil(400 * k), Math.ceil(1172 * k)), q = c.getContext('2d'), i;
    function poly(P) { q.beginPath(); P.forEach(function (p, j) { if (j) q.lineTo(p[0] * k, p[1] * k); else q.moveTo(p[0] * k, p[1] * k); }); q.closePath(); q.fill(); }
    q.fillStyle = '#000'; poly(RUI_SIL);
    q.globalCompositeOperation = 'destination-out'; RUI_HOLE.forEach(poly); q.globalCompositeOperation = 'source-over';
    var d = q.getImageData(0, 0, c.width, c.height), a = d.data;
    for (i = 0; i < a.length; i += 4) { a[i] = 2; a[i + 1] = 6; a[i + 2] = 26; a[i + 3] = a[i + 3] > 110 ? 255 : 0; }
    q.putImageData(d, 0, 0); return c;
  }
  function titleBlueMoon(g, t) {
    var sky = R.BG.sky, x = BM.x, y = BM.y, r = BM.r, i;
    if (!blueTex) blueTex = makeBlueTex(sky);
    g.save();
    var hg = g.createRadialGradient(x, y, r * 0.9, x, y, r * 2.6);      // 月のまわりの青い光（紅い月と逆の拍子で脈打つ）
    hg.addColorStop(0, 'rgba(40,140,255,' + (0.42 - 0.07 * Math.sin(t * 0.03)) + ')'); hg.addColorStop(1, 'rgba(10,60,255,0)');
    g.fillStyle = hg; g.beginPath(); g.arc(x, y, r * 2.6, 0, PI * 2); g.fill();
    g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.clip();
    g.imageSmoothingEnabled = false; g.drawImage(spunMoon('blue', blueTex, 0, 0, -t * MOON_SPIN), x - r, y - r, r * 2, r * 2);      // 紅い月と逆に、左回り
    var mg = g.createLinearGradient(0, y - r, 0, y + r); mg.addColorStop(0, 'rgba(80,170,255,.18)'); mg.addColorStop(1, 'rgba(0,14,80,.45)');
    g.fillStyle = mg; g.fillRect(x - r, y - r, r * 2, r * 2);
    // 月の中に、うっすらと少女の影（月詠 ルイ。名前は出さない）。ゆっくり濃くなったり薄れたりする。雲の筋はその手前を流れる
    if (!ruiSil) ruiSil = makeRuiSil();
    var rs = RS.s / RS.k, ra = 0.4 + 0.12 * Math.sin(t * 0.021);
    g.globalAlpha = ra; g.shadowColor = 'rgba(150,210,255,.8)'; g.shadowBlur = 12;
    g.drawImage(ruiSil, Math.round(x + RS.dx - RS.cx * RS.s), Math.round(y - r * 0.9), ruiSil.width * rs, ruiSil.height * rs);
    g.globalAlpha = 1; g.shadowBlur = 0;
    for (i = 0; i < 3; i++) {      // 月の前を流れる雲の筋（紅い月とは逆に、右から左へ）
      var w = r * (1 + fhash(i * 5 + 2) * 0.8), span = r * 2 + w * 2, cx = x + r - ((t * (0.22 + 0.12 * fhash(i + 9)) + fhash(i * 11) * 900) % span) + w, cy = y - r * 0.4 + i * r * 0.42;
      g.fillStyle = 'rgba(4,8,26,.55)'; g.fillRect(cx - w, cy, w, 6); g.fillRect(cx - w * 0.75, cy + 8, w * 0.5, 3);
    }
    g.restore();
  }

  // ---- タイトル画面の二人の動き ----
  //   TH.cycle フレームで一巡: しばらく走り、ゲームと同じ並びのコマで連続攻撃（ATK.g を順に）、続けて遠距離攻撃（ATK.s を順に）、また走る。
  //   斬撃の光・紅の鎖鎌・蒼の飛ぶ刃は、この画面用に簡単に描く（ゲームの当たり判定や音はない）。G.t だけで決まる
  //   k = コマを描く倍率（シートの 1 ドット → 画面の k ドット）
  var TH = { cycle: 400, run: 150, k: 2.8 };
  function seqFrame(seq, tt) { var e = seq[0], i; for (i = 0; i < seq.length; i++) if (seq[i][0] <= tt) e = seq[i]; return [e[1], e[2]]; }
  function titleMoves(who) {      // [{ a: 技, t0: 始まる時刻 }]（走り終わってから）
    var A = R.ATK[who], L = [], t0 = 0;
    A.g.forEach(function (a) { L.push({ a: a, t0: t0 }); t0 += a.dur; });
    t0 += 10;
    A.s.forEach(function (a) { L.push({ a: a, t0: t0 }); t0 += a.dur; });
    return { list: L, end: t0 };
  }
  var moveCache = {};
  function titleHero(g, who, x, t) {
    var K = who === 'kurenai', col = K ? PINK : CYAN, k = TH.k, y = 880, ph = ((t % TH.cycle) + TH.cycle) % TH.cycle, f, i, fx = null;
    var M = moveCache[who] || (moveCache[who] = titleMoves(who)), tt = ph - TH.run, cur = null;
    if (tt >= 0) for (i = 0; i < M.list.length; i++) if (tt >= M.list[i].t0 && tt < M.list[i].t0 + M.list[i].a.dur) cur = M.list[i];
    if (cur) { var at = tt - cur.t0, fr = seqFrame(cur.a.seq, at); f = R.frame(who, fr[0], fr[1]); fx = { a: cur.a, at: at }; }
    else if (tt >= 0 && tt < M.end) f = R.frame(who, 'stance', R.STAND[who].stance.i);      // 技と技の間の構え
    else f = R.frame(who, 'run', Math.floor(ph / (K ? 5 : 4)) % R.SPR[who].run.length);      // t は蒼だと負になるので、一巡の中の時刻で数える
    // 足もとの光
    var lg = g.createRadialGradient(x, y + 2, 0, x, y + 2, 110); lg.addColorStop(0, col); lg.addColorStop(1, 'rgba(0,0,0,0)');
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.3; g.fillStyle = lg; g.fillRect(x - 110, y - 40, 220, 60); g.restore();
    g.imageSmoothingEnabled = false;
    if (fx && fx.a.kusari) kusariFx(g, x, y, k, fx.a, fx.at);      // 鎖は体の後ろから伸びる
    g.save(); g.shadowColor = col; g.shadowBlur = 18; R.drawFrame(g, f, x, y, k, 1); g.restore();
    if (fx) {
      if (fx.a.shot) shotFx(g, x, y, k, fx.a, fx.at);
      else if (!fx.a.kusari) slashFx(g, x, y, k, fx.a, fx.at, K);
    }
    // 遠距離の刃は、技が終わってからも飛び続ける（直前の遠距離技の刃を描く）
    if (tt >= 0) M.list.forEach(function (m) { if (m.a.shot && (!fx || fx.a !== m.a) && tt - m.t0 > m.a.dur && tt - m.t0 < m.a.dur + 40) shotFx(g, x, y, k, m.a, tt - m.t0); });
  }
  // 斬撃の光: 当たるあいだ（h0〜h1）、体の前に三日月形の光の弧
  function slashFx(g, x, y, k, a, at, K) {
    if (at < a.h0 - 1 || at > a.h1 + 4) return;
    var u = clamp((at - a.h0 + 1) / (a.h1 - a.h0 + 5), 0, 1), r = (K ? 34 : 24) * k, cx = x + (K ? 16 : 12) * k, cy = y - 20 * k, up = a.fx ? a.fx[1] < 0 : (at & 1);
    var s0 = up ? 0.9 : -1.3, s1 = up ? -1.3 : 0.9, now = s0 + (s1 - s0) * R.ease(Math.min(1, u * 1.6));
    g.save(); g.globalCompositeOperation = 'lighter'; g.lineCap = 'round';
    [[K ? '#ff4fb0' : '#37e6ff', 14, 0.55], ['#ffffff', 5, 0.9]].forEach(function (L) {
      g.strokeStyle = L[0]; g.lineWidth = L[1] * (1 - u * 0.6); g.globalAlpha = L[2] * (1 - u);
      g.beginPath(); g.arc(cx, cy, r, Math.min(s0, now), Math.max(s0, now)); g.stroke();
    });
    g.restore();
  }
  // 紅の鎖鎌: 伸びる（out）→ 止まる（hold）→ 戻る（back）。鎖は小さな輪の連なり、先に鎌
  function kusariFx(g, x, y, k, a, at) {
    var q = a.kusari, t0 = a.h0, len;
    if (at < t0) return;
    var u = at - t0;
    if (u < q.out) len = R.ease(u / q.out); else if (u < q.out + q.hold) len = 1; else if (u < q.out + q.hold + q.back) len = 1 - R.ease((u - q.out - q.hold) / q.back); else return;
    var L = 180 * len, hx = x + 12 * k, hy = y + q.hy * k * 0.5 - 30, i, n = Math.floor(L / 14);
    g.save();
    for (i = 0; i < n; i++) { g.fillStyle = i % 2 ? '#c8b8d8' : '#8a7aa0'; g.fillRect(hx + i * 14, hy - 3 + Math.sin(i * 0.9 + at) * 1.5, 10, 6); }
    var tx = hx + L;      // 鎌（くるくる回る）
    g.translate(tx, hy); g.rotate(at * 0.6);
    g.strokeStyle = '#ffe2f0'; g.lineWidth = 7; g.beginPath(); g.arc(0, 0, 22, -2.4, 0.6); g.stroke();
    g.strokeStyle = '#ff4fb0'; g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 22, -2.4, 0.6); g.stroke();
    g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5; g.fillStyle = '#ff4fb0'; g.beginPath(); g.arc(0, 0, 30, 0, PI * 2); g.fill();
    g.restore();
  }
  // 蒼の飛ぶ刃: 撃った所から右へ飛ぶ三日月（big = 3 発目の大きな刃）
  function shotFx(g, x, y, k, a, at) {
    var s = a.shot, age = at - s.at; if (age < 0 || age > 40) return;
    var px = x + 16 * k + age * 22, py = y + s.y * k * 0.5 - 36, r = (s.big ? 40 : 24), al = Math.min(1, (40 - age) / 10);
    if (px > 1900) return;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = al;
    g.fillStyle = 'rgba(55,230,255,.5)'; g.beginPath(); g.arc(px, py, r, -PI / 2, PI / 2); g.arc(px - r * 0.45, py, r * 0.8, PI / 2, -PI / 2, true); g.fill();
    g.fillStyle = '#ffffff'; g.beginPath(); g.arc(px, py, r * 0.8, -PI / 2, PI / 2); g.arc(px - r * 0.3, py, r * 0.7, PI / 2, -PI / 2, true); g.fill();
    g.fillStyle = 'rgba(55,230,255,.35)'; g.fillRect(px - r - 90, py - 2, 90, 4);      // 光の尾
    g.restore();
  }

  // ---- タイトル画面の、ビルの窓の明かり ----
  //   遠景（R.BG.far）の窓のうち 6 割ほどが、窓ごとにばらばらの間隔で、ついたり消えたりする。
  //   切り替わる瞬間は、蛍光灯のように数回ちらつく。消えた窓は、その窓のビルの壁の色で塗りつぶす。
  //   ox, oy = 遠景を描いた位置、k = 倍率。遠景は 960 × k ごとにくり返す
  function winLit(i, t) {
    var P = 90 + Math.floor(fhash(i * 7 + 1) * 420), o = Math.floor(fhash(i * 7 + 2) * P), c = Math.floor((t + o) / P), on = fhash(i * 131 + c) > 0.4;
    var since = (t + o) % P, before = fhash(i * 131 + c - 1) > 0.4;
    if (on !== before && since < 18 && fhash(i * 7 + 3) < 0.7) return ((since >> 2) & 1) ? before : on;      // 切り替わりのちらつき
    return on;
  }
  function titleWindows(g, t, ox, oy, k, vw) {
    var W = R.BG.far.wins, i, w, x, rep = 960 * k;
    if (!W) return;
    for (i = 0; i < W.length; i++) {
      w = W[i];
      if (fhash(i * 7 + 5) < 0.4) continue;      // 4 割はずっと点いたまま
      if (winLit(i, t)) continue;
      for (var s = 0; s < 2; s++) {
        x = ox + s * rep + w[0] * k;
        if (x + w[2] * k < 0 || x > vw) continue;
        g.fillStyle = w[5]; g.fillRect(x, oy + w[1] * k, w[2] * k, w[3] * k);
      }
    }
  }

  // ---- タイトル画面の、ネオンがにじむ街 ----
  //   街（遠景 + 窓の点け消し）を 1/4 の大きさの画面 cityC に描き、それをドットのまま 4 倍で出す。
  //   さらに cityC を小さく縮めた絵（bl1・bl2）を、なめらかに引き伸ばして加算で重ねると、ネオンの光がぼやけてにじむ。
  //   最後に、地平線のあたりの桃色のもやと、ゆっくり漂う玉ボケ
  var cityC = null, bl1 = null, bl2 = null;
  function titleCity(g, t) {
    if (!cityC) { cityC = R.mk(480, 270); bl1 = R.mk(160, 90); bl2 = R.mk(60, 34); }
    var c = cityC.getContext('2d'), ox = -((t * 0.6) % 3840) / 4, i;
    c.clearRect(0, 0, 480, 270); c.imageSmoothingEnabled = false;
    c.drawImage(R.BG.far, Math.round(ox), 45); c.drawImage(R.BG.far, Math.round(ox) + 960, 45);
    titleWindows(c, t, Math.round(ox), 45, 1, 480);
    g.save();
    g.globalAlpha = 0.8; pix(g, cityC, 0, 0, 1920, 1080);
    g.globalAlpha = 1; dim(g, 0.35);      // 街は少し暗く沈め、光だけを上から重ねる
    // にじむ光（縮めてから、なめらかに引き伸ばす）
    var b1 = bl1.getContext('2d'), b2 = bl2.getContext('2d');
    b1.clearRect(0, 0, 160, 90); b1.imageSmoothingEnabled = true; b1.drawImage(cityC, 0, 0, 160, 90);
    b2.clearRect(0, 0, 60, 34); b2.imageSmoothingEnabled = true; b2.drawImage(bl1, 0, 0, 60, 34);
    // にじみは、約 10 秒（600 フレーム）かけてゆっくり強まったり弱まったりする（いちばん弱いときは 3 割）
    var pulse = 0.3 + 0.7 * (0.5 - 0.5 * Math.cos(t * PI * 2 / 600));
    g.globalCompositeOperation = 'lighter'; g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.globalAlpha = 0.34 * pulse; g.drawImage(bl1, 0, 0, 1920, 1080);
    g.globalAlpha = 0.36 * pulse; g.drawImage(bl2, 0, 0, 1920, 1080);
    // 地平線のあたりの、桃色と紫のもや
    var hz = g.createLinearGradient(0, 560, 0, 1080);
    hz.addColorStop(0, 'rgba(255,60,170,0)'); hz.addColorStop(0.55, 'rgba(255,70,170,.16)'); hz.addColorStop(1, 'rgba(120,60,255,.22)');
    g.globalAlpha = 1; g.fillStyle = hz; g.fillRect(0, 560, 1920, 520);
    // 玉ボケ（大きくぼやけた光の粒が、ゆっくり右から左へ漂う）
    for (i = 0; i < 18; i++) {
      var r = 18 + fhash(i * 5 + 1) * 46, sp = 0.15 + fhash(i * 5 + 2) * 0.35;
      var bx = 1960 - ((t * sp + fhash(i * 5 + 3) * 2200) % 2200), by = 420 + fhash(i * 5 + 4) * 560 + Math.sin(t * 0.01 + i) * 14;
      var col = i % 3 === 0 ? '55,230,255' : i % 3 === 1 ? '255,79,176' : '200,140,255';
      var bk = g.createRadialGradient(bx, by, 0, bx, by, r);
      bk.addColorStop(0, 'rgba(' + col + ',.20)'); bk.addColorStop(0.7, 'rgba(' + col + ',.12)'); bk.addColorStop(1, 'rgba(' + col + ',0)');
      g.globalAlpha = 0.6 + 0.4 * Math.sin(t * 0.03 + i * 1.7); g.fillStyle = bk; g.beginPath(); g.arc(bx, by, r, 0, PI * 2); g.fill();
    }
    g.restore();
  }

  R.drawTitle = function (g) {
    var t = G.t, i;
    var gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#0b0a26'); gr.addColorStop(0.6, '#2a1a66'); gr.addColorStop(1, '#5a2470');
    g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
    g.globalAlpha = 0.55; pix(g, R.BG.sky, 0, 0, 1920, 1080); g.globalAlpha = 1;
    titleCity(g, t);      // ネオンがにじむ街（窓の明かりは、ついたり消えたりする）
    titleBlueMoon(g, t);      // 右上の青い月（左の紅い月と対になる）
    titleMoon(g, t);      // 紅い月と、羽ばたく龍の影
    R.drawArtFrame(g, R.IMG.poster, 112, 40, 640, 960, PINK, CYAN);      // ポスター
    T(g, 'キャラクターデザイン：このみ', 432, 1058, 26, '#d8d0ff', 'center', UI, '#120a30', 5);
    var LX = 1420;      // タイトルロゴの中心（左の月と龍にかからないよう、少し右寄せ）
    R.drawMagicCircleHi(g, LX, 560, 330, t * 0.004, 0.16);
    logo(g, LX, 300, 1.55);
    T(g, '交わる運命、ぶつかる色。', LX, 470, 46, '#ffffff', 'center', MIN, '#3a1470', 8);
    T(g, 'サイバーパンク 2D ドットアクション　（ゲームパッドでも遊べます）', LX, 524, 26, '#c8b8ff', 'center', UI, '#120a30', 5);
    blinkText(g, R.Save && R.Save.has() ? 'ENTER : つづきから' : 'PRESS  ENTER  /  SPACE', LX, 600, 46);      // この下（y 622〜690）に、ボタンの列（57_title_bar.js）
    // 主人公の二人: 走る → 連続攻撃 → 遠距離攻撃 → また走る、をくり返す（titleHero）。二人は交互に技を見せる
    [['255,226,255', 880, 1], ['200,150,240', 884, 0.5]].forEach(function (q) { var fl = g.createLinearGradient(930, 0, 1910, 0); fl.addColorStop(0, 'rgba(' + q[0] + ',0)'); fl.addColorStop(0.14, 'rgba(' + q[0] + ',' + q[2] + ')'); fl.addColorStop(0.86, 'rgba(' + q[0] + ',' + q[2] + ')'); fl.addColorStop(1, 'rgba(' + q[0] + ',0)'); g.fillStyle = fl; g.fillRect(930, q[1], 980, 4); });
    titleHero(g, 'kurenai', 1180, t);
    titleHero(g, 'aoi', 1480, t - TH.cycle / 2);
    // 操作の一覧（キーボード・指・パッドの、いま使っているほうの名前で出る。くわしい表はポーズの画面）
    var A = [['移動', '← → / A D', '◀ ▶', 'スティック'], ['ジャンプ', 'Space / W', '跳ぶ', 'A'], ['攻撃（長押しでチャージ）', 'J / Z', '攻撃', 'X'], ['遠距離', 'U / G', '遠距離', 'LT']],
      B = [['ダッシュ', 'L / Shift', 'ダッシュ', 'B / RT'], ['特技（SP を使う）', 'K / X', '特技', 'Y'], ['交代', 'Q / E', '交代', 'LB / RB'], ['紅蒼交錯（満タンで）', 'F / V', '交錯', 'LB＋RB']], tc = R.input.touchOn;
    if (tc) { A.pop(); B = [['遠距離', '', '遠距離', ''], B[0], B[1]]; }      // 指の画面では、字を大きくして 3 つずつ
    R.UI.keys(g, { x: 942, y: 896, w: 470, px: tc ? 28 : 22, lh: tc ? 46 : 36, rows: A, c: PINK });
    R.UI.keys(g, { x: 1428, y: 896, w: 470, px: tc ? 28 : 22, lh: tc ? 46 : 36, rows: B, c: CYAN });
  };
  // ポスター・原画の額: 角を落とした白い額と、外がわの細い線（題と「第1章 完」で使う）
  R.drawArtFrame = function (g, img, x, y, w, h, glow, line) {
    g.save(); g.shadowColor = glow; g.shadowBlur = 46; panel(g, x - 8, y - 8, w + 16, h + 16, 30, '#ffffff'); g.restore();
    g.save(); cham(g, x, y, w, h, 24); g.clip(); g.fillStyle = '#120a30'; g.fillRect(x, y, w, h);
    if (img && img.complete && img.naturalWidth) { g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(img, x, y, w, h); }
    g.restore();
    panel(g, x - 18, y - 18, w + 36, h + 36, 38, null, line, 3);
  };
  R.drawMagicCircleHi = function (g, x, y, r, rot, alpha) {
    g.save(); g.translate(x, y); g.globalCompositeOperation = 'lighter'; g.lineWidth = 3; var i, a;
    for (i = 0; i < 4; i++) { g.globalAlpha = alpha; g.strokeStyle = i % 2 ? CYAN : PINK; g.beginPath(); g.arc(0, 0, r * (1 - i * 0.2), 0, PI * 2); g.stroke(); }
    g.rotate(rot);
    for (var s = 0; s < 2; s++) { g.strokeStyle = s ? CYAN : PINK; g.beginPath(); for (i = 0; i <= 3; i++) { a = i * PI * 2 / 3 + s * PI / 3; g.lineTo(Math.cos(a) * r * 0.8, Math.sin(a) * r * 0.8); } g.stroke(); }
    g.strokeStyle = '#ffffff'; for (i = 0; i < 6; i++) { a = i * PI / 3; g.beginPath(); g.moveTo(Math.cos(a) * r * 0.2, Math.sin(a) * r * 0.2); g.lineTo(Math.cos(a) * r, Math.sin(a) * r); g.stroke(); }
    g.restore();
  };

  // あらすじ: 龍にさらわれた姫を、二人が救いに行く（7 行目だけ大きく、桃色で出る）
  //   2026-11-29 の修正指示書（修正10）: 「龍が姫をさらった」は、街を駆け巡った知らせ（ミスリード）。最後の行だけ大きく、桃色で出る
  //   2026-12-02 の要望で、文字が下から上へ、奥へ倒れながら流れていく形（スター・ウォーズの冒頭のような形）にした。
  //   文の中身は前と同じ。画面に収まるよう行を短く切り、頭に「序章」を足した。STORY_HI の行（最後の行）だけ桃色
  //   行の頭の記号: '#' = 見出し（小さめ）、'!' = 大きく桃色（いちばん伝えたい行）、'*' = 赤み（帝国の不穏な行）。記号は画面に出さない
  var STORY = ['#― 序章 ―', '', '紅い月が昇る夜。', '玉龍学園に、', '巨大な《龍》が姿を現した。', '玉龍の姫――このみ姫が', '龍にさらわれたという知らせが、', '街を駆け巡る。', '',
    'その知らせを受け、', '二人の少女が立ち上がった――', '大鎌を振るう 紅（くれない）。', '刀を閃かせる 蒼（あおい）。', '', 'しかし、二人はまだ知らなかった。', 'その知らせに隠された、', '!もう一つの真実を。'];
  var CRAWL = { w: 1500, lh: 92, top: 70, speed: 1.9, horizon: -900, far: 1450, fade: [170, 390] };      // horizon = 消える点（画面の上の外）。fade = この高さの間で、上へ行くほど消える
  //   2026-12-02 の要望「文字はレトロ風のドット形式にして」: ドットの字（DotGothic16）を 1/4 の大きさで描き、半透明のふちを切ってくっきりさせ、
  //   4 倍に（ぼかさずに）広げる。字が 1 ドット = 4 画素の、ゲームの絵と同じ粗さになる。フォントがまだ読めていないときは、読めたら作り直す
  var DOT = 4;
  function dotFontOK() { return !document.fonts || !document.fonts.check || document.fonts.check('16px DotGothic16'); }
  function makeCrawl(lines, col, pal) {      // 文を 1 枚の絵にしておく（毎コマ、これを 1 行ずつ縮めて並べる）。col = ふつうの行の色、pal = { hi, red }（'!' と '*' の行の色。省くと桃色と橙）
    pal = pal || {};
    var cw = CRAWL.w / DOT, ch = Math.ceil((CRAWL.top + lines.length * CRAWL.lh + 40) / DOT), c = R.mk(cw, ch), q = c.getContext('2d'), i;
    for (i = 0; i < lines.length; i++) {
      var s = lines[i], k = s.charAt(0), mark = k === '#' || k === '!' || k === '*';
      if (mark) s = s.slice(1);
      if (!s) continue;
      var y = Math.round((CRAWL.top + i * CRAWL.lh) / DOT), sz = k === '!' ? 18 : k === '#' ? 14 : 16, fc = k === '!' ? (pal.hi || '#ff9ad8') : k === '*' ? (pal.red || '#ffb070') : col;
      q.font = sz + 'px ' + UI; q.textAlign = 'center'; q.textBaseline = 'alphabetic';
      for (var ox = -1; ox <= 1; ox++) for (var oy = -1; oy <= 1; oy++) { q.fillStyle = '#1a0c40'; q.fillText(s, cw / 2 + ox, y + oy); }      // 1 ドットの黒ぶち
      q.fillStyle = fc; q.fillText(s, cw / 2, y);
      q.fillStyle = 'rgba(255,255,255,.35)'; q.fillText(s, cw / 2, y - 1);      // 上の明るい縁（レトロなゲームの字の光り）
    }
    var d = q.getImageData(0, 0, cw, ch), p = d.data;      // ふちのぼかしを切る（ドットをくっきり）
    for (i = 3; i < p.length; i += 4) p[i] = p[i] >= 110 ? 255 : 0;
    q.putImageData(d, 0, 0);
    var ready = dotFontOK();
    return { tex: c, end: (ch * DOT + CRAWL.far) / CRAWL.speed, ready: ready };
  }
  // 奥へ倒れた板に文を貼る: 画面の下の端が手前（等倍）、上へ行くほど遠く小さい。板の上の位置 v = scroll - span * (1/s - 1)
  function drawCrawl(g, cr, t) {
    var tex = cr.tex, yh = CRAWL.horizon, span = 1080 - yh, scroll = t * CRAWL.speed - 30;
    g.imageSmoothingEnabled = false;      // ぼかさない（ドットのまま広げる）
    for (var y = 1079; y > CRAWL.fade[0]; y -= 2) {
      var s = (y - yh) / span, v = Math.floor((scroll - span * (1 / s - 1)) / DOT);
      if (v < 0) break;
      if (v >= tex.height) continue;
      g.globalAlpha = clamp((y - CRAWL.fade[0]) / (CRAWL.fade[1] - CRAWL.fade[0]), 0, 1);
      var w = CRAWL.w * s;
      g.drawImage(tex, 0, v, tex.width, 1, Math.round(960 - w / 2), y - 1, Math.round(w), 2);
    }
    g.globalAlpha = 1; g.imageSmoothingEnabled = false;
  }
  var introCr = null;
  R.drawIntro = function (g) {
    var t = G.stateT;
    if (!introCr || (!introCr.ready && dotFontOK())) introCr = makeCrawl(STORY, '#ffd86a');
    g.imageSmoothingEnabled = false; g.drawImage(R.BG.sky, 0, 0, 1920, 1080); g.globalAlpha = 0.85; g.drawImage(R.BG.far, -((t * 0.8) % 3840), 120, 3840, 1080); g.drawImage(R.BG.far, 3840 - ((t * 0.8) % 3840), 120, 3840, 1080); g.globalAlpha = 1;
    dim(g, 0.62);
    drawCrawl(g, introCr, t);
    if (t > 60) blinkText(g, 'ENTER でスキップ', 1700, 1040, 24);
  };
  R.introDone = function () { if (!introCr || (!introCr.ready && dotFontOK())) introCr = makeCrawl(STORY, '#ffd86a'); return G.stateT > introCr.end; };

  // 第2章のプロローグ（エンディングのあと、第2章のマップの前。90_main.js の 'prologue2'）。2026-11-28 の要望:
  //   玉龍学園が「玉龍帝国」と名を改めた / 二人は反逆者として帝国のお尋ね者になった / 裏切りの悲しみ / 黒瀬の形見（カメラ）を手に、真実を探しに行く
  //   二人が「反逆者（REBELL）」と呼ばれるのは、ここが初めて（序章では呼ばない。ユーザー指定）
//   玉座に誰がいるかは明かさない（ユーザー指定）。帝国は鹿児島全土の征服を始めた（ユーザー指定）。「南へ向かう」は私の解釈。HI = 大きく桃色で出す行、RED = 赤みのある行
  //   2026-11-29 の修正指示書（修正04）: 帝国は何年も前から水面下で準備していて、龍が倒れた夜に表へ出た。帝王直属の騎士たちが姿を現す
  //   2026-12-02 の要望で、序章と同じ「下から奥へ流れる文字」にした。文の中身は同じ（行を短く切り、見出しも流れる文字の頭に入れた）
  var PRO2 = ['#第2章', '#IBUSUKI・TANIYAMA', '#― プロローグ ―', '', '龍が倒れた、あの夜から――', '長きにわたり、鹿児島の地下で', '進められていた計画が動き始めた。', 'その夜、玉龍学園から、', '鹿児島全土に布告が届いた。',
    '*《玉龍帝国》の、正式な成立。', '*その玉座に座る者の名は、', '*まだ誰も知らない。', '各地に潜んでいた帝国の機械兵が、', '一斉に動き出す。', '*そして、帝王直属の騎士たちが', '*姿を現した。', '*鹿児島全土は、静かに', '*帝国の支配下へと置かれていく。', '',
    '*「龍を討った反逆者（REBELL）を、', '*捕らえよ」――帝国の布告。', '紅と蒼は、反逆者として', '帝国のお尋ね者となった。', '',
    '信じていた人に、裏切られた。', '守ってくれた人を、置いてきた。', '',
    '――それでも、', '黒瀬の託したカメラが、ここにある。', '!真実を探しに、二人は南へ向かう。'];
  var pro2Cr = null;
  // 第2章のプロローグの背景（480x270 のドット絵を 1 回だけ描いて、4 倍で出す）: 血の色の空、縦に裂けた瞳のような月（血がしたたる）、とがった塔のならぶ帝国の城
  var pro2Bg = null;
  function buildPro2Bg() {
    var c = R.mk(480, 270), x = c.getContext('2d'), i, j, y, w, s = 7;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function disc(cx, cy, r, col) { x.fillStyle = col; for (var q = -r; q <= r; q++) { var ww = Math.round(Math.sqrt(r * r - q * q)); x.fillRect(cx - ww, cy + q, ww * 2 + 1, 1); } }
    var gr = x.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#07010a'); gr.addColorStop(0.5, '#2a0410'); gr.addColorStop(0.8, '#6a0a16'); gr.addColorStop(1, '#2a0208');
    x.fillStyle = gr; x.fillRect(0, 0, 480, 270);
    for (i = 0; i < 70; i++) { x.fillStyle = 'rgba(255,120,120,' + (0.2 + rnd() * 0.4) + ')'; x.fillRect((rnd() * 480) | 0, (rnd() * 150) | 0, 1, 1); }
    // 月
    var mx = 240, my = 84, mr = 66;
    disc(mx, my, mr + 3, 'rgba(255,60,60,.25)');
    for (y = -mr; y <= mr; y++) { w = Math.round(Math.sqrt(mr * mr - y * y)); var k = (y + mr) / (2 * mr); x.fillStyle = 'rgb(' + Math.round(232 - 110 * k) + ',' + Math.round(40 - 30 * k) + ',' + Math.round(36 - 16 * k) + ')'; x.fillRect(mx - w, my + y, w * 2 + 1, 1); }
    [[-34, -26, 13], [26, -36, 8], [-42, 14, 9], [36, 22, 15], [-14, 44, 10], [44, -8, 6]].forEach(function (q) { disc(mx + q[0], my + q[1], q[2], 'rgba(90,0,16,.4)'); disc(mx + q[0] + 1, my + q[1] + 1, q[2] - 3, 'rgba(60,0,10,.35)'); });
    for (i = 0; i < 12; i++) {      // ひび（瞳から外へ）
      var a = rnd() * PI * 2, px = mx + Math.cos(a) * 10, py = my + Math.sin(a) * 30, n = 14 + (rnd() * 26 | 0);
      x.fillStyle = 'rgba(50,0,8,.75)';
      for (j = 0; j < n; j++) { px += Math.cos(a) + (rnd() - 0.5) * 1.2; py += Math.sin(a) + (rnd() - 0.5) * 1.2; if ((px - mx) * (px - mx) + (py - my) * (py - my) < mr * mr) x.fillRect(px | 0, py | 0, 1, 1); }
    }
    for (y = -46; y <= 46; y++) {      // 縦に裂けた瞳
      w = Math.round(9 * Math.sqrt(1 - y * y / 2116));
      x.fillStyle = '#ffb060'; x.fillRect(mx - w - 1, my + y, w * 2 + 3, 1); x.fillStyle = '#10000a'; x.fillRect(mx - w, my + y, w * 2 + 1, 1);
    }
    x.fillStyle = '#ff3040'; x.fillRect(mx, my - 30, 1, 60);
    for (i = 0; i < 10; i++) {      // したたる血
      var dx = mx - 52 + i * 11 + (rnd() * 6 | 0), len = 8 + (rnd() * 44 | 0), sy = my + Math.round(Math.sqrt(Math.max(0, mr * mr - (dx - mx) * (dx - mx)))) - 3;
      x.fillStyle = '#8a0a18'; x.fillRect(dx, sy, 2, len); x.fillRect(dx - 1, sy + len - 2, 4, 3); x.fillStyle = '#c81428'; x.fillRect(dx, sy, 1, len);
    }
    for (i = 0; i < 16; i++) { x.fillStyle = 'rgba(10,0,8,' + (0.4 + rnd() * 0.35) + ')'; x.fillRect((rnd() * 520 - 60) | 0, (20 + rnd() * 130) | 0, (50 + rnd() * 150) | 0, 2 + (rnd() * 3 | 0)); }      // 雲のすじ
    // 遠くの街（とがった屋根の列）
    x.fillStyle = '#1c040e';
    for (i = 0; i < 480; i += 6) { var h = 18 + (rnd() * 52 | 0); x.fillRect(i, 216 - h, 5, h); x.fillRect(i + 2, 216 - h - 5, 1, 5); }
    // 帝国の城
    function tower(cx, top, hw, banner) {
      var sh = hw * 3, by = top + sh;
      x.fillStyle = '#070106';
      for (j = 0; j <= sh; j++) { w = Math.ceil(hw * j / sh); x.fillRect(cx - w, top + j, w * 2 + 1, 1); }
      x.fillRect(cx - hw, by, hw * 2 + 1, 270 - by); x.fillRect(cx, top - 12, 1, 12);
      x.fillRect(cx - hw - 2, by + 4, hw * 2 + 5, 3);      // 張り出し
      for (j = -hw - 2; j <= hw + 2; j += 3) x.fillRect(cx + j, by + 1, 2, 3);
      x.fillStyle = '#ff2a3a'; x.fillRect(cx, top - 13, 1, 2);
      for (j = 0; j < hw * 3; j++) { x.fillStyle = rnd() < 0.75 ? '#ff2a3a' : '#ffb040'; x.fillRect(cx - hw + 2 + (rnd() * (hw * 2 - 3) | 0), by + 10 + (rnd() * Math.max(4, 208 - by) | 0), 1, 2); }      // 窓の明かり（城壁より上だけ）
      if (banner) { x.fillStyle = '#a00a1e'; x.fillRect(cx - 3, by + 12, 7, 30); x.fillStyle = '#070106'; x.fillRect(cx, by + 39, 1, 3); x.fillStyle = '#ffd36a'; x.fillRect(cx - 1, by + 20, 3, 3); x.fillRect(cx, by + 18, 1, 7); }
    }
    x.fillStyle = '#070106'; x.fillRect(0, 222, 480, 48);
    for (i = 0; i < 480; i += 8) x.fillRect(i, 218, 3, 4);      // 城壁の歯
    [[40, 190, 7], [90, 178, 9], [440, 190, 7], [390, 178, 9], [160, 170, 8], [320, 170, 8], [200, 148, 10, 1], [280, 148, 10, 1], [240, 112, 16, 1]].forEach(function (q) { tower(q[0], q[1], q[2], q[3]); });
    x.fillStyle = '#ff3040'; x.fillRect(233, 240, 15, 30); x.fillRect(235, 237, 11, 3); x.fillStyle = '#070106'; for (i = 235; i < 248; i += 3) x.fillRect(i, 237, 1, 33);      // 紅く光る城門（鉄格子）
    gr = x.createLinearGradient(0, 196, 0, 270); gr.addColorStop(0, 'rgba(255,30,50,0)'); gr.addColorStop(1, 'rgba(255,30,50,.3)'); x.fillStyle = gr; x.fillRect(0, 196, 480, 74);      // 足もとの紅い霧
    return c;
  }
  R.drawPrologue2 = function (g) {
    var t = G.stateT, i;
    if (!pro2Bg) pro2Bg = buildPro2Bg();
    g.imageSmoothingEnabled = false; g.drawImage(pro2Bg, 0, 0, 1920, 1080);      // まがまがしい帝国の城と、不気味な月（2026-11-28 の要望）
    g.save(); g.globalCompositeOperation = 'lighter';
    var mg = g.createRadialGradient(960, 336, 200, 960, 336, 520), pa = 0.2 + 0.08 * Math.sin(t * 0.05);      // 月の脈うつ光
    mg.addColorStop(0, 'rgba(255,40,50,' + pa + ')'); mg.addColorStop(1, 'rgba(255,40,50,0)'); g.fillStyle = mg; g.fillRect(0, 0, 1920, 1080);
    for (i = 0; i < 2; i++) {      // 帝国の探照灯（左右の塔から、空をなめる）
      var sx = i ? 1560 : 360, an = -PI / 2 + (i ? -1 : 1) * (0.45 + 0.4 * Math.sin(t * 0.012 + i * 2));
      g.fillStyle = 'rgba(255,60,70,.09)'; g.beginPath(); g.moveTo(sx, 720); g.lineTo(sx + Math.cos(an - 0.07) * 1300, 720 + Math.sin(an - 0.07) * 1300); g.lineTo(sx + Math.cos(an + 0.07) * 1300, 720 + Math.sin(an + 0.07) * 1300); g.closePath(); g.fill();
    }
    g.restore();
    dim(g, 0.12 + 0.44 * clamp((t - 10) / 110, 0, 1));      // はじめは絵を見せて、文が流れてくるにつれて暗くする
    if (!pro2Cr || (!pro2Cr.ready && dotFontOK())) pro2Cr = makeCrawl(PRO2, '#ffffff');
    drawCrawl(g, pro2Cr, t);
    if (t > 60) blinkText(g, 'ENTER でスキップ', 1700, 1040, 24);
  };
  R.prologue2Done = function () { if (!pro2Cr || (!pro2Cr.ready && dotFontOK())) pro2Cr = makeCrawl(PRO2, '#ffffff'); return G.stateT > pro2Cr.end; };

  // 第3章のプロローグ（第2章の池田湖をクリアしたあと、第3章のマップの前。90_main.js の 'prologue3'）。2026-12-02 の要望:
  //   「神聖な奄美大島に向かう内容で構わない。ストーリは任せる。神聖な感じにしてほしい」→ 文の中身は私が書いた（未確認）。
  //   ネリヤカナヤ（海の彼方の神の国）は奄美の言い伝え。龍・たまりん・帝王の正体には触れない。追っ手を振り切って海を渡る、ところまで
  var PRO3 = ['#第3章', '#AMAMI OSHIMA', '#― プロローグ ―', '',
    '追っ手を振り切った、その夜。', '黒瀬のカメラは、', '海の向こうの島を指した。', '',
    'あくる日の夕暮れ、', '二人は、南の海へと船を出した。', '船は、一晩をかけて海を渡る。', '',
    '鹿児島のはるか南、', '黒潮の流れの先に、', '神々の宿る島がある。', '',
    '海の彼方には、ネリヤカナヤ――', '神の住む国があると、', '島の人々は、語り継いできた。', '',
    '深い森は息をひそめ、', '白い砂の浜に、波が祈りを運ぶ。', '',
    '*けれど、紅い月は', '*この海の上にも、昇っていた。', '',
    '島の祈りは、', 'いったい何を守ってきたのか。', '',
    '!神の島は、静かに二人を待っていた。'];
  var pro3Cr = null, pro3Bg = null;
  // 2026-12-03 の矛盾修正 10・13: 池田湖の夜にカメラが奄美を指す → あくる日の夕方に指宿の港を出る → 一晩の船旅 → 朝、名瀬に着く。
  //   月は、ナレーション（「けれど、紅い月は この海の上にも、昇っていた」）と、ほのかの「ゆうべ、海の上に紅い月が出た」に合わせて、紅い月にした（前は白い月だった）
  // 背景（480x270 を 4 倍）: 夜の青い海、紅い月と海の上の光の道、湯湾岳のある島の影、手前の岩にガジュマルの木
  function buildPro3Bg() {
    var c = R.mk(480, 270), x = c.getContext('2d'), i, j, y, w, s = 11;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var gr = x.createLinearGradient(0, 0, 0, 170); gr.addColorStop(0, '#020614'); gr.addColorStop(0.55, '#0a2240'); gr.addColorStop(1, '#2a5a74');
    x.fillStyle = gr; x.fillRect(0, 0, 480, 170);
    for (i = 0; i < 110; i++) { x.fillStyle = 'rgba(200,240,255,' + (0.25 + rnd() * 0.6) + ')'; x.fillRect((rnd() * 480) | 0, (rnd() * 120) | 0, 1, 1); }
    var mx = 300, my = 62, mr = 26;      // 月（紅い月。第1章からずっと空にある、あの月）
    for (y = -mr - 2; y <= mr + 2; y++) { w = Math.round(Math.sqrt(Math.max(0, (mr + 2) * (mr + 2) - y * y))); x.fillStyle = 'rgba(255,70,90,.4)'; x.fillRect(mx - w, my + y, w * 2 + 1, 1); }
    for (y = -mr; y <= mr; y++) { w = Math.round(Math.sqrt(mr * mr - y * y)); x.fillStyle = y < -10 ? '#ffa696' : y < 10 ? '#f0707a' : '#c8465a'; x.fillRect(mx - w, my + y, w * 2 + 1, 1); }
    [[-8, -6, 5], [7, 8, 4], [-4, 12, 3], [10, -10, 3]].forEach(function (q) { x.fillStyle = 'rgba(130,20,50,.4)'; for (var yy = -q[2]; yy <= q[2]; yy++) { var ww = Math.round(Math.sqrt(q[2] * q[2] - yy * yy)); x.fillRect(mx + q[0] - ww, my + q[1] + yy, ww * 2 + 1, 1); } });
    for (i = 0; i < 9; i++) { x.fillStyle = 'rgba(160,200,230,' + (0.12 + rnd() * 0.12) + ')'; x.fillRect((rnd() * 500 - 20) | 0, (70 + rnd() * 70) | 0, (40 + rnd() * 120) | 0, 2); }      // うすい雲
    // 島の影（左から右へ。まん中に湯湾岳の高まり）
    x.fillStyle = '#0c2232';
    for (i = 0; i < 480; i++) { var h = 6 + 10 * Math.sin(i * 0.02) + 20 * Math.exp(-Math.pow((i - 210) / 46, 2)) + 6 * Math.exp(-Math.pow((i - 330) / 30, 2)) + rnd() * 1.4; if (i > 30 && i < 420) x.fillRect(i, 170 - h, 1, h); }
    x.fillStyle = 'rgba(140,230,220,.6)'; for (i = 0; i < 14; i++) x.fillRect((60 + rnd() * 340) | 0, 166, 1, 1);      // 島の小さな灯り
    // 海
    gr = x.createLinearGradient(0, 170, 0, 270); gr.addColorStop(0, '#173c56'); gr.addColorStop(1, '#03101e'); x.fillStyle = gr; x.fillRect(0, 170, 480, 100);
    for (i = 0; i < 260; i++) { y = 172 + (rnd() * 96) | 0; x.fillStyle = 'rgba(120,200,230,' + (0.08 + rnd() * 0.18) + ')'; x.fillRect((rnd() * 480) | 0, y, 2 + (rnd() * 8 | 0), 1); }
    // 手前の岩と、ガジュマルの木（垂れる気根）
    x.fillStyle = '#020a10';
    for (i = 0; i < 150; i++) { var rh = 40 + 30 * Math.cos(i / 150 * PI / 2) + rnd() * 3; x.fillRect(i, 270 - rh, 1, rh); }
    var tx = 62, ty = 206;
    x.fillRect(tx - 4, ty - 44, 9, 52); x.fillRect(tx - 7, ty - 4, 15, 12); x.fillRect(tx - 12, ty + 2, 25, 8);      // 幹と、岩をつかむ根
    x.fillRect(tx - 16, ty - 44, 4, 10); x.fillRect(tx + 10, ty - 46, 4, 12);      // 枝
    function blob(cx, cy, rx, ry) { for (var yy = -ry; yy <= ry; yy++) { var ww = Math.round(rx * Math.sqrt(1 - (yy * yy) / (ry * ry)) + rnd() * 2); x.fillRect(cx - ww, cy + yy, ww * 2 + 1, 1); } }
    [[0, -62, 34, 14], [-30, -54, 24, 11], [30, -56, 26, 11], [-14, -72, 20, 9], [16, -74, 18, 8], [-48, -46, 14, 7], [48, -48, 14, 7]].forEach(function (b) { blob(tx + b[0], ty + b[1], b[2], b[3]); });      // こんもりした葉
    for (i = 0; i < 60; i++) { var a = rnd() * PI * 2; x.fillRect((tx + Math.cos(a) * (40 + rnd() * 22)) | 0, (ty - 60 + Math.sin(a) * (16 + rnd() * 8)) | 0, 2, 2); }      // 葉のふちのぎざぎざ
    x.fillStyle = 'rgba(120,180,200,.18)'; for (i = 0; i < 40; i++) { var a3 = PI + rnd() * PI * 0.5; x.fillRect((tx + 10 + Math.cos(a3) * rnd() * 40) | 0, (ty - 66 + Math.sin(a3) * rnd() * 14) | 0, 3, 1); }      // 月の側に、うすい葉の光
    x.fillStyle = '#020a10';
    for (i = 0; i < 22; i++) { var rx = tx - 44 + (rnd() * 88) | 0, top = ty - 50 + (rnd() * 8 | 0); x.fillRect(rx, top, 1, 18 + (rnd() * 34 | 0)); }      // 気根
    // 小さな舟（光の道の上。二人を乗せて、島へ）
    x.fillStyle = '#020a10'; x.fillRect(286, 214, 22, 3); x.fillRect(289, 217, 16, 2); x.fillRect(296, 202, 1, 12); x.fillRect(297, 204, 7, 8);
    return c;
  }
  R.drawPrologue3 = function (g) {
    var t = G.stateT, i;
    if (!pro3Bg) pro3Bg = buildPro3Bg();
    g.imageSmoothingEnabled = false; g.drawImage(pro3Bg, 0, 0, 1920, 1080);
    g.save(); g.globalCompositeOperation = 'lighter';
    var mg = g.createRadialGradient(1200, 248, 60, 1200, 248, 560), pa = 0.16 + 0.05 * Math.sin(t * 0.03);      // 月の光の輪
    mg.addColorStop(0, 'rgba(255,170,180,' + pa + ')'); mg.addColorStop(1, 'rgba(255,170,180,0)'); g.fillStyle = mg; g.fillRect(0, 0, 1920, 1080);
    for (i = 0; i < 40; i++) {      // 海の上の光の道（ゆらめく）
      var yy = 690 + i * 10, ww = 30 + i * 5 + 18 * Math.sin(t * 0.05 + i * 1.7), al = 0.05 + 0.1 * (0.5 + 0.5 * Math.sin(t * 0.07 + i * 2.3));
      g.fillStyle = 'rgba(255,196,200,' + al + ')'; g.fillRect(1200 - ww / 2 + 10 * Math.sin(i * 0.9 + t * 0.02), yy, ww, 4);
    }
    for (i = 0; i < 26; i++) {      // 立ちのぼる光の粒（島の祈り）
      var ph = (t * 0.6 + i * 97) % 900, px = (i * 263) % 1920 + 30 * Math.sin(t * 0.01 + i), py = 1060 - ph, a2 = Math.sin(PI * ph / 900) * 0.5;
      g.fillStyle = 'rgba(170,255,230,' + a2 + ')'; g.fillRect(Math.round(px / 4) * 4, Math.round(py / 4) * 4, 8, 8);
      g.fillStyle = 'rgba(170,255,230,' + a2 * 0.3 + ')'; g.fillRect(Math.round(px / 4) * 4 - 4, Math.round(py / 4) * 4 - 4, 16, 16);
    }
    g.restore();
    dim(g, 0.1 + 0.38 * clamp((t - 10) / 110, 0, 1));
    if (!pro3Cr || (!pro3Cr.ready && dotFontOK())) pro3Cr = makeCrawl(PRO3, '#eaf8ff', { hi: '#ffe08a', red: '#ff9ab0' });
    drawCrawl(g, pro3Cr, t);
    if (t > 60) blinkText(g, 'ENTER でスキップ', 1700, 1040, 24);
  };
  R.prologue3Done = function () { if (!pro3Cr || (!pro3Cr.ready && dotFontOK())) pro3Cr = makeCrawl(PRO3, '#eaf8ff', { hi: '#ffe08a', red: '#ff9ab0' }); return G.stateT > pro3Cr.end; };

  // 第5章のプロローグ（第4章の外伝のマスの先から、第5章のマップへ初めて入るとき。90_main.js の 'prologue5'）。2026-12-13:
  //   ユーザーの答え「流れる文字のプロローグを入れる」（第3章と同じ作りの短いもの。与論島から大隅へ船で向かう内容）。文の中身は私が書いた（未確認）。
  //   新しい設定は足していない。百合ヶ浜の終わりの会話にあること（持ち去られたひとしずくの光・知られた門・「取り返す」・島のことはひなたたちに）と、
  //     第2章からの決まり（本土は帝国の支配下）だけで書いた。大隅で何が待つか・なぜ大隅なのかは、書いていない（第5章のステージを作るときに決める）。
  //   「九州本土のいちばん南の岬」「白い灯台」は、佐多岬のこと（灯台は、岬の沖の小島に立つ）
  //   2026-12-15: 百合ヶ浜の終わりの会話に足した伏線（ユーザーの答え）に合わせた: 「道の島」を北へ（前の「黒潮にのって」は、流れの向きと合わないので、やめた）・
  //     積み荷の札の「大隅 内之浦」・星砂の小びん（光に近づくと光る、は作り話）・佐多岬の御崎祭り（妹の神が、年に一度、姉の神へ会いに行く）。
  //     内之浦で何が待つかは、まだ書いていない（第5章のステージを作るときに決める）。1 行は 20 字まで（流れる板の幅）
  var PRO5 = ['#第5章', '#OSUMI PENINSULA', '#― プロローグ ―', '',
    'まぼろしの浜に、朝が来た。', '星砂の光る与論島を、', '二人は、あとにする。', '',
    '島のことは、島の仲間にまかせて。', '船は、北へ。', 'むかし「道の島」と呼ばれた', '島々をたどって、海を渡る。', '',
    '*持ち去られた、ひとしずくの光。', '*知られてしまった、月の門。', '',
    '取り返すと、決めた。', '光も、門も、守ると決めた。', '',
    '手がかりは、一枚の写真。', '積み荷の札に、「大隅　内之浦」。', '',
    '二人の手には、星砂の小びん。', 'あの光に近づけば、砂は光るという。', '',
    'やがて、夜明けの水平線に、', '白い灯台が見えてくる。', '九州本土の、いちばん南の岬。', '',
    '妹の神が、年に一度、', '姉の神へ会いに出かける岬。', '',
    'その向こうに、大隅の山なみと、', '煙を上げる桜島。', '',
    '*そこは、帝国の支配する地。', '*紅い月は、本土の空にも昇っている。', '',
    '!それでも二人は、', '!ふたたび、本土の土を踏む。'];
  var pro5Cr = null, pro5Bg = null, PRO5PAL = { hi: '#ffd98a', red: '#ff9ab0' };
  // 背景（480x270 を 4 倍）: 夜明けの海。左の空に沈みかけた紅い月、水平線に大隅の山なみと煙を上げる桜島、右に岬と沖の小島の白い灯台、手前にソテツの影
  function buildPro5Bg() {
    var c = R.mk(480, 270), x = c.getContext('2d'), i, y, w, h, s = 23;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    var gr = x.createLinearGradient(0, 0, 0, 172); gr.addColorStop(0, '#050a22'); gr.addColorStop(0.45, '#1c2a5c'); gr.addColorStop(0.78, '#6a4a82'); gr.addColorStop(0.93, '#e08a6a'); gr.addColorStop(1, '#ffd08a');
    x.fillStyle = gr; x.fillRect(0, 0, 480, 172);
    for (i = 0; i < 80; i++) { y = (rnd() * 96) | 0; x.fillStyle = 'rgba(220,235,255,' + (0.2 + rnd() * 0.5) * (1 - y / 110) + ')'; x.fillRect((rnd() * 480) | 0, y, 1, 1); }      // 消えのこる星
    var mx = 88, my = 58, mr = 17;      // 紅い月（西の空に、沈みかけている）
    for (y = -mr - 2; y <= mr + 2; y++) { w = Math.round(Math.sqrt(Math.max(0, (mr + 2) * (mr + 2) - y * y))); x.fillStyle = 'rgba(255,70,90,.35)'; x.fillRect(mx - w, my + y, w * 2 + 1, 1); }
    for (y = -mr; y <= mr; y++) { w = Math.round(Math.sqrt(mr * mr - y * y)); x.fillStyle = y < -6 ? '#ff9a8c' : y < 6 ? '#ea6672' : '#c04058'; x.fillRect(mx - w, my + y, w * 2 + 1, 1); }
    [[-5, -4, 3], [5, 6, 3], [-2, 9, 2]].forEach(function (q) { x.fillStyle = 'rgba(130,20,50,.4)'; for (var yy = -q[2]; yy <= q[2]; yy++) { var ww = Math.round(Math.sqrt(q[2] * q[2] - yy * yy)); x.fillRect(mx + q[0] - ww, my + q[1] + yy, ww * 2 + 1, 1); } });
    for (i = 0; i < 10; i++) { x.fillStyle = 'rgba(255,190,170,' + (0.10 + rnd() * 0.14) + ')'; x.fillRect((rnd() * 520 - 20) | 0, (96 + rnd() * 62) | 0, (40 + rnd() * 130) | 0, 2); }      // 朝焼けの雲のすじ
    // 遠くの山なみ（大隅の山）と、桜島（二つのこぶと、東へ流れる煙）
    x.fillStyle = '#3a3566';
    for (i = 0; i < 480; i++) { h = 7 + 5 * Math.sin(i * 0.021 + 1) + 4 * Math.sin(i * 0.053) + 9 * Math.exp(-Math.pow((i - 300) / 60, 2)) + rnd() * 1.2; if (i > 96) x.fillRect(i, 172 - h, 1, h); }
    x.fillStyle = '#2c2a58';
    for (i = 150; i < 236; i++) { h = 20 * Math.exp(-Math.pow((i - 186) / 22, 2)) + 16 * Math.exp(-Math.pow((i - 204) / 16, 2)); x.fillRect(i, 172 - h, 1, h); }
    for (i = 0; i < 30; i++) { var u = i / 29; x.fillStyle = 'rgba(214,190,214,' + (0.34 - 0.26 * u) + ')'; x.fillRect((200 + u * 86 + rnd() * 5) | 0, (146 - 22 * Math.sin(u * 1.7) + rnd() * 4) | 0, (6 + u * 16) | 0, (2 + u * 4) | 0); }
    x.fillStyle = '#ff7a50'; x.fillRect(199, 150, 2, 1);
    // 海（水平線の朝の光）
    gr = x.createLinearGradient(0, 172, 0, 270); gr.addColorStop(0, '#c88470'); gr.addColorStop(0.08, '#5a5a8a'); gr.addColorStop(0.4, '#1c3058'); gr.addColorStop(1, '#040c1e'); x.fillStyle = gr; x.fillRect(0, 172, 480, 98);
    for (i = 0; i < 280; i++) { y = 173 + (rnd() * 96) | 0; x.fillStyle = 'rgba(255,214,190,' + (0.05 + rnd() * 0.16) + ')'; x.fillRect((rnd() * 480) | 0, y, 2 + (rnd() * 8 | 0), 1); }
    // 右: 岬（だんだんに落ちる崖）と、沖の小島の白い灯台
    x.fillStyle = '#0a1024';
    for (i = 372; i < 480; i++) { h = 16 + 44 * Math.pow((i - 372) / 108, 0.8) + 3 * Math.sin(i * 0.4) + rnd() * 2; x.fillRect(i, 196 - h, 1, h + 74); }
    for (i = 0; i < 26; i++) x.fillRect((384 + rnd() * 94) | 0, (150 + rnd() * 26) | 0, 2, 2);      // 崖の上の木立ち
    x.fillRect(336, 188, 26, 10); x.fillRect(340, 184, 16, 5);      // 小島
    x.fillStyle = '#f4f2ff'; x.fillRect(346, 162, 5, 22); x.fillStyle = '#c8c4e6'; x.fillRect(349, 162, 2, 22);      // 灯台
    x.fillStyle = '#0a1024'; x.fillRect(345, 159, 7, 3); x.fillStyle = '#ffe9a0'; x.fillRect(346, 156, 5, 3); x.fillStyle = '#0a1024'; x.fillRect(347, 153, 3, 3);
    // 左の手前: ソテツの影
    x.fillStyle = '#030814';
    for (i = 0; i < 120; i++) { h = 18 + 22 * Math.cos(i / 120 * PI / 2) + rnd() * 3; x.fillRect(i, 270 - h, 1, h); }
    function cycad(cx, cy, r) {
      x.fillRect(cx - 2, cy, 5, 14);
      for (var a = -170; a <= -10; a += 16) { var px = cx, py = cy, dx = Math.cos(a * PI / 180), dy = Math.sin(a * PI / 180); for (var j = 0; j < r; j++) { px += dx; py += dy + j * 0.045; x.fillRect(px | 0, py | 0, 2, 1); if (j % 2 === 0) x.fillRect((px - dy * 2) | 0, (py + dx * 2 + 1) | 0, 1, 2); } }
    }
    cycad(34, 226, 22); cycad(78, 236, 17);
    // 小さな船（灯台へ向かう。二人を乗せて）
    x.fillStyle = '#0a1024'; x.fillRect(230, 214, 24, 3); x.fillRect(233, 217, 18, 2); x.fillRect(240, 205, 8, 9); x.fillRect(243, 200, 1, 5); x.fillStyle = '#ffd98a'; x.fillRect(242, 208, 2, 2);
    return c;
  }
  R.drawPrologue5 = function (g) {
    var t = G.stateT, i;
    if (!pro5Bg) pro5Bg = buildPro5Bg();
    g.imageSmoothingEnabled = false; g.drawImage(pro5Bg, 0, 0, 1920, 1080);
    g.save(); g.globalCompositeOperation = 'lighter';
    var hg = g.createLinearGradient(0, 560, 0, 720), pa = 0.20 + 0.06 * Math.sin(t * 0.02);      // 水平線の朝の光（ゆっくり強まる）
    hg.addColorStop(0, 'rgba(255,170,110,0)'); hg.addColorStop(0.8, 'rgba(255,170,110,' + (pa * clamp(t / 600, 0.5, 1)) + ')'); hg.addColorStop(1, 'rgba(255,170,110,0)'); g.fillStyle = hg; g.fillRect(0, 560, 1920, 160);
    var lx = 1394, ly = 630, an = t * 0.014;      // 灯台の光（ぐるりと回る。こちらを向くと強い）
    for (i = 0; i < 2; i++) {
      var a = an + i * PI, cs = Math.cos(a), w = 0.05 + 0.05 * Math.abs(cs), al = 0.05 + 0.10 * Math.max(0, Math.sin(a));
      g.fillStyle = 'rgba(255,240,180,' + al + ')'; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + cs * 1500, ly - 40 + Math.sin(a) * 120 - w * 1500 * 0.4); g.lineTo(lx + cs * 1500, ly - 40 + Math.sin(a) * 120 + w * 1500 * 0.4); g.closePath(); g.fill();
    }
    var fl = 0.35 + 0.3 * Math.max(0, Math.sin(an)); g.fillStyle = 'rgba(255,240,180,' + fl + ')'; g.fillRect(lx - 14, ly - 14, 28, 28); g.fillStyle = 'rgba(255,240,180,' + fl * 0.3 + ')'; g.fillRect(lx - 34, ly - 34, 68, 68);
    for (i = 0; i < 34; i++) {      // 海のきらめき
      var yy = 700 + i * 11, ww = 40 + i * 7 + 20 * Math.sin(t * 0.05 + i * 1.7), al2 = 0.04 + 0.07 * (0.5 + 0.5 * Math.sin(t * 0.07 + i * 2.3));
      g.fillStyle = 'rgba(255,206,170,' + al2 + ')'; g.fillRect(1180 - ww / 2 + 12 * Math.sin(i * 0.9 + t * 0.02), yy, ww, 4);
    }
    g.restore();
    dim(g, 0.1 + 0.38 * clamp((t - 10) / 110, 0, 1));
    if (!pro5Cr || (!pro5Cr.ready && dotFontOK())) pro5Cr = makeCrawl(PRO5, '#fff2e0', PRO5PAL);
    drawCrawl(g, pro5Cr, t);
    if (t > 60) blinkText(g, 'ENTER でスキップ', 1700, 1040, 24);
  };
  R.prologue5Done = function () { if (!pro5Cr || (!pro5Cr.ready && dotFontOK())) pro5Cr = makeCrawl(PRO5, '#fff2e0', PRO5PAL); return G.stateT > pro5Cr.end; };

  // 第6章のプロローグ（第5章の外伝「月の裏側」のあと、第6章のマップへ初めて入るとき。90_main.js の 'prologue6'）。2026-12-25:
  //   「第6章は第1章マップ KAGOSHIMA CITY の過去編」（ユーザー指定）。文は私が書いた（未確認）。「月の裏側」の終わり（時環炉がこわれ、四角の手に届かず、二人は昼の玉龍学園へ落ちた）を受ける。
  //   時の輪が四つに割れて、この町のどこかへ落ちた・四つそろえなければ帰れない、は私の案（マスが 4 つ = ユーザーの答え）。四角が騎士になったわけや、いま無事かどうかは、書いていない
  //   絵は 2 枚: 時の道（輪が割れるまで）→ お昼のチャイムで白く光って → 紅い月がのぼるまえの、昼の鹿児島（桜島・錦江湾・瓦屋根の町・丘の上の学園）。1 行は 20 字まで
  var PRO6 = ['#第6章', '#KAGOSHIMA CITY', '#― プロローグ ―', '',
    '月の裏側で、時の輪が こわれた。', '*一手もどすたびに、ひびが一本。', '*最後の一手で、輪は 四つに割れた。', '',
    'のばした手は、届かなかった。', '光の中へ、四角は消えていった。', '',
    '二人は、時のむこうへ落ちていく。', '紅い月が しずみ、', '帝国の旗が ほどけ、', '鉄塔も、水道橋も、消えていく。', '夜が、一枚ずつ めくれていく。', '',
    '――お昼の、チャイムが聞こえる。', '',
    '空が、青い。', '海が、光っている。', '町には、昼の風が吹いている。', '',
    'ここは、紅い月が のぼるまえの、', '二人のよく知る、鹿児島の町。', '',
    '割れた輪は、四つのかけらになって、', 'この町の どこかへ落ちた。', '四つ そろえなければ、帰れない。', '',
    '!二人は、もう一度 歩きだす。', '!まだ、なにも失っていない町を。'];
  var pro6Cr = null, pro6Bg = null, pro6Cl = null, pro6Tn = null, pro6Mk = null, PRO6PAL = { hi: '#ffe9a0', red: '#ffb0a0' }, P6 = { crack: 430, brk: 515, fall: 600, day: 1046 };
  function p6cr() { if (!pro6Cr || (!pro6Cr.ready && dotFontOK())) pro6Cr = makeCrawl(PRO6, '#fff8ea', PRO6PAL); return pro6Cr; }
  // 昼の鹿児島（480x270 を 4 倍）
  function buildPro6Bg() {
    var c = R.mk(480, 270), x = c.getContext('2d'), i, j, k, y, w, h, s = 61, HZ = 126;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function r(col, a, b, ww, hh) { x.fillStyle = col; x.fillRect(Math.round(a), Math.round(b), Math.round(ww), Math.round(hh)); }
    function disc(col, cx, cy, q) { x.fillStyle = col; for (var yy = -q; yy <= q; yy++) { var ww = Math.round(Math.sqrt(q * q - yy * yy)); x.fillRect(cx - ww, cy + yy, ww * 2 + 1, 1); } }
    var SKY = ['#2a78cc', '#3a8ad8', '#4c9ce2', '#62aeea', '#7cc0f0', '#98d0f4', '#b4e0f8', '#d0eefa']; for (i = 0; i < 8; i++) { r(SKY[i], 0, i * 16, 480, 16); if (i) for (j = 0; j < 480; j += 2) { r(SKY[i - 1], j + (i % 2), i * 16, 1, 1); r(SKY[i - 1], j * 2, i * 16 + 1, 1, 1); } }
    // 海（むこう岸ほど明るい）
    var SEA = ['#a8e2ee', '#7ed0e6', '#5cbede', '#44aad2', '#3496c4', '#2a84b4', '#2272a2']; for (i = 0; i < 7; i++) r(SEA[i], 0, HZ + i * i * 1.3, 480, 60);
    for (i = 0; i < 260; i++) { y = HZ + 1 + Math.pow(rnd(), 1.4) * 62; r('rgba(255,255,255,' + (0.10 + rnd() * 0.26) + ')', rnd() * 480, y, 2 + rnd() * (y - HZ) * 0.25, 1); }
    // むこう岸の、うすい山なみ（大隅の山）
    for (i = 0; i < 480; i++) { h = 8 + 4 * Math.sin(i * 0.02 + 2) + 3 * Math.sin(i * 0.057) + 6 * Math.exp(-Math.pow((i - 250) / 46, 2)); r('#8cbcd8', i, HZ - h, 1, h); if (i % 3 === 0) r('#a4cce2', i, HZ - h, 1, 1); }
    // 桜島（昼。ふもとは緑、上は茶色の谷すじ）
    var SH = [[0, 1], [22, 7], [44, 19], [62, 36], [76, 54], [84, 65], [90, 68], [96, 66], [102, 60], [108, 62], [114, 64], [120, 59], [126, 56], [132, 59], [138, 58], [146, 49], [158, 35], [174, 21], [194, 9], [212, 2]];
    function shima(u) { for (var n = 1; n < SH.length; n++) if (u <= SH[n][0]) { var v = (u - SH[n - 1][0]) / (SH[n][0] - SH[n - 1][0]); return SH[n - 1][1] + (SH[n][1] - SH[n - 1][1]) * v; } return 0; }
    for (i = 268; i < 480; i++) {
      var u = i - 268, hh = shima(u) + Math.sin(u * 0.9) * 0.6;
      if (hh < 1) continue; for (j = 0; j < hh; j++) { var v = j / 66, n = Math.sin(u * 0.55 + j * 0.10 * (u < 92 ? 1 : -1)) + 0.6 * Math.sin(u * 0.23 - j * 0.06), lit = u < 90 || (u > 102 && u < 113) || (u > 126 && u < 133) ? 1 : 0, g0 = j + 5 * Math.sin(u * 0.3) + 4 * Math.sin(u * 0.11), col = g0 < 24 ? (n > 0.5 ? '#6cae62' : n > -0.5 ? '#569a54' : '#448648') : g0 < 36 ? (n > 0.2 ? '#9a9a6a' : '#7e8a5a') : (n > 0.6 ? '#c2a68c' : n > -0.3 ? (lit ? '#a88870' : '#947462') : (lit ? '#8a6a5a' : '#785a50')); r(col, i, HZ - 1 - j, 1, 1); }
    }
    r('#e8f4e8', 274, HZ - 1, 190, 1); for (i = 0; i < 34; i++) r(i % 3 ? '#f4f0e4' : '#d88a6a', 290 + rnd() * 160, HZ - 3 - rnd() * 3, 2, 1);      // ふもとの家
    // フェリー
    r('rgba(255,255,255,.7)', 196, HZ + 13, 26, 1); r('#f8f6ee', 222, HZ + 9, 20, 3); r('#c8483c', 223, HZ + 12, 18, 1); r('#e8eef2', 226, HZ + 6, 12, 3); r('#5f8fb0', 227, HZ + 7, 10, 1); r('#f08c3c', 231, HZ + 3, 3, 3);
    // 町（手前ほど大きい、瓦と白壁の屋根のならび。まん中には、木と道）
    var RF = [['#d0705a', '#b0543e'], ['#5a7898', '#445e7c'], ['#8a94a4', '#6c7686'], ['#c88a5c', '#a86c44'], ['#e8e2d4', '#c4beb0'], ['#6a8a8e', '#506e74']];
    for (y = 176, k = 0; y < 272; k++) {
      var sc = 0.5 + (y - 176) / 96 * 1.5, hs = 6 * sc; for (i = -20 + (k % 2) * 7 * sc; i < 490; i += (12 + rnd() * 7) * sc) {
        w = (9 + rnd() * 5) * sc; var q = RF[(rnd() * 6) | 0], tall = rnd() < 0.10 ? 1.8 + rnd() : 1, bh = hs * tall, by = y + rnd() * 2 * sc; if (rnd() < 0.13) { disc('#3f7f48', Math.round(i + w / 2), Math.round(by - 2 * sc), Math.round(3.4 * sc)); disc('#5a9e54', Math.round(i + w / 2 - sc), Math.round(by - 3 * sc), Math.round(2.2 * sc)); continue; }
        r('rgba(30,50,80,.30)', i + 1.5 * sc, by - bh * 0.4 + 2, w, bh); r(tall > 1 ? '#eef0ee' : '#f6efe0', i, by - bh, w, bh + 3 * sc); r(tall > 1 ? '#c8d2da' : '#dccfb8', i + w * 0.68, by - bh, w * 0.32, bh + 3 * sc);
        if (tall > 1) { for (j = 1; j < bh - 1; j += 2.4 * sc) r('#8fb2c8', i + sc, by - bh + j, w - 2 * sc, Math.max(1, sc * 0.9)); }
        else { r(q[1], i - sc, by - bh - 0.6 * sc, w + 2 * sc, 2.6 * sc); r(q[0], i - 0.4 * sc, by - bh - 2.6 * sc, w + 0.8 * sc, 2.6 * sc); r('rgba(255,255,255,.35)', i, by - bh - 2.6 * sc, w, 0.7 * sc); r('#6a7f94', i + w * 0.2, by - bh * 0.35, 1.6 * sc, 1.8 * sc); }
      }
      y += 5.2 * sc;
    }
    // 左: 丘の上の学園（時計台・校旗のポール・クスノキ）
    for (i = 0; i < 176; i++) { h = 64 * Math.cos(i / 176 * PI / 2) + 3 * Math.sin(i * 0.2) + 2 * Math.sin(i * 0.55); for (j = 0; j < h; j += 1) r((i * 7 + j * 13) % 11 < 3 ? '#4c9450' : j > h - 3 ? '#8ac86a' : '#5fa858', i, 200 - h + j, 1, 1); }
    for (i = 0; i < 40; i++) { var tx = rnd() * 168, ty = 200 - 62 * Math.cos(tx / 176 * PI / 2) + 14 + rnd() * 44; if (ty > 204) continue; disc('#2f6e42', tx | 0, ty | 0, 5); disc('#4a9250', (tx - 1) | 0, (ty - 2) | 0, 3); r('#8ac86a', tx - 2, ty - 4, 2, 1); }
    r('#cfc6b2', 8, 136, 118, 4); r('#e6decc', 10, 104, 112, 33); r('#f8f2e4', 10, 104, 112, 3); r('#a8543e', 8, 101, 116, 4); r('#c8705a', 8, 100, 116, 2);      // 校舎（れんが色の屋根）
    for (j = 0; j < 3; j++) for (i = 0; i < 13; i++) { if (i === 6) continue; r('#5c8cac', 14 + i * 8.2, 110 + j * 9, 5, 5); r('#a8d4e8', 14 + i * 8.2, 110 + j * 9, 2, 3); }
    r('#efe6d4', 56, 74, 20, 63); r('#d4c8b2', 70, 74, 6, 63); r('#a8543e', 54, 71, 24, 4); for (i = 0; i < 9; i++) r(i % 2 ? '#c8705a' : '#b4604a', 56 + i, 70 - i, 20 - i * 2, 1); disc('#ffffff', 65, 84, 6); disc('#e8e0d0', 65, 84, 5); r('#2a2438', 65, 80, 1, 5); r('#8a6a3a', 62, 128, 7, 9);      // 時計は、正午
    r('#d8dce4', 104, 60, 1, 42); r('#ffd98a', 103, 58, 3, 2);
    disc('#2f6e42', 18, 132, 9); disc('#3f8548', 14, 128, 7); disc('#5aa054', 13, 125, 4); disc('#2f6e42', 116, 134, 8); disc('#3f8548', 119, 130, 6); disc('#5aa054', 118, 127, 3);
    return c;
  }
  function buildPro6Cloud() {      // 入道雲（白・うす青・影の 3 色のドット）
    var c = R.mk(240, 90), x = c.getContext('2d'), i, s = 17, P = []; function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    for (i = 0; i < 34; i++) { var u = rnd(), a = 1 - Math.abs(u - 0.5) * 1.7; P.push([20 + u * 200, 74 - rnd() * 48 * a, 7 + 14 * a * (0.5 + rnd() * 0.6)]); }
    [['#9cc4e4', 0, 5], ['#d2e8f6', 0, 2], ['#ffffff', -2, -2]].forEach(function (q, n) { x.fillStyle = q[0]; P.forEach(function (p) { var r = p[2] - n * 1.5; for (var y = -r; y <= r; y++) { var yy = Math.round(p[1] + q[2] + y); if (yy > 80) continue; var w = Math.sqrt(r * r - y * y); x.fillRect(Math.round(p[0] + q[1] - w), yy, Math.round(w * 2), 1); } }); });
    return c;
  }
  function buildPro6Mask() {      // 流れる文字のうしろの、うすい影（文字の板と同じ、上ほど細い形。ふちはぼかす）
    var c = R.mk(480, 270), x = c.getContext('2d'); for (var y = 30; y < 270; y++) { var sc = (y * 4 - CRAWL.horizon) / (1080 - CRAWL.horizon), w = 200 * sc, a = 0.60 * clamp((y - 30) / 60, 0, 1), g = x.createLinearGradient(240 - w, 0, 240 + w, 0); g.addColorStop(0, 'rgba(8,24,58,0)'); g.addColorStop(0.22, 'rgba(8,24,58,' + a + ')'); g.addColorStop(0.78, 'rgba(8,24,58,' + a + ')'); g.addColorStop(1, 'rgba(8,24,58,0)'); x.fillStyle = g; x.fillRect(0, y, 480, 1); }
    return c;
  }
  // 時の道（480x270 に毎コマ描いて、4 倍に）: 時計の輪 → ひび → 四つに割れて飛ぶ → 二人が落ちていく
  function drawP6tunnel(g, t) {
    if (!pro6Tn) pro6Tn = R.mk(480, 270); var x = pro6Tn.getContext('2d'), i, z, a, r, b, cx = 240, cy = 104, k;
    var gr = x.createRadialGradient(cx, cy, 4, cx, cy, 300); gr.addColorStop(0, '#3a3aa0'); gr.addColorStop(0.25, '#1c1c62'); gr.addColorStop(0.7, '#0a0a30'); gr.addColorStop(1, '#040414'); x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1; x.fillStyle = gr; x.fillRect(0, 0, 480, 270);
    x.globalCompositeOperation = 'lighter'; x.lineCap = 'butt';
    for (i = 0; i < 80; i++) { a = i * 2.39996; z = (i * 0.37 + t * 0.0055 * (1 + (i % 3) * 0.4)) % 1; r = 12 + Math.pow(z, 2.2) * 320; b = Math.min(0.8, z); x.strokeStyle = i % 5 ? 'rgba(140,196,255,' + b + ')' : 'rgba(255,214,140,' + b + ')'; x.lineWidth = 1 + z; x.beginPath(); x.moveTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); x.lineTo(cx + Math.cos(a) * r * (1.05 + z * 0.16), cy + Math.sin(a) * r * 0.8 * (1.05 + z * 0.16)); x.stroke(); }
    for (i = 0; i < 6; i++) { z = ((i / 6 + t * 0.0016) % 1); r = 20 + 330 * z * z; x.globalAlpha = 0.5 * Math.sin(PI * z); x.strokeStyle = i % 2 ? '#6a8cff' : '#c08cff'; x.lineWidth = 1; x.beginPath(); x.ellipse(cx, cy, r, r * 0.8, 0, 0, PI * 2); x.stroke(); for (k = 0; k < 12; k++) { a = k * PI / 6 + (i % 2 ? 1 : -1) * t * 0.004; x.beginPath(); x.moveTo(cx + Math.cos(a) * r * 0.94, cy + Math.sin(a) * r * 0.75); x.lineTo(cx + Math.cos(a) * r, cy + Math.sin(a) * r * 0.8); x.stroke(); } }
    x.globalCompositeOperation = 'source-over'; x.globalAlpha = 1;
    // 時の輪
    var br = clamp((t - P6.brk) / 300, 0, 1), sh = t > P6.crack && t < P6.brk ? Math.sin(t * 1.9) * 1.6 * (t - P6.crack) / 85 : 0, rot = -t * 0.006 - Math.pow(clamp(t / P6.brk, 0, 1), 3) * 3;
    if (br < 1) for (k = 0; k < 4; k++) {
      a = rot + k * PI / 2 + PI / 4; var ou = Math.pow(br, 1.5), sz = 46 * (1 + ou * 0.8), fx = cx + sh + Math.cos(a) * (46 + ou * 300), fy = cy + Math.sin(a) * (46 + ou * 210) + ou * 20; x.save(); x.translate(fx, fy); x.rotate(ou * (k % 2 ? 5 : -4)); x.globalAlpha = 1 - Math.pow(br, 4);
      var ox = -Math.cos(a) * sz, oy = -Math.sin(a) * sz, a0 = rot + k * PI / 2 + 0.02, a1 = a0 + PI / 2 - 0.04;
      x.lineWidth = 9; x.strokeStyle = '#7a4a1c'; x.beginPath(); x.arc(ox, oy + 1, sz, a0, a1); x.stroke(); x.lineWidth = 7; x.strokeStyle = '#e0a040'; x.beginPath(); x.arc(ox, oy, sz, a0, a1); x.stroke(); x.lineWidth = 2; x.strokeStyle = '#fff0b8'; x.beginPath(); x.arc(ox, oy, sz + 2, a0, a1); x.stroke(); x.strokeStyle = '#8a5420'; x.lineWidth = 1; for (i = 0; i < 4; i++) { b = a0 + (i + 0.5) * (a1 - a0) / 4; x.beginPath(); x.moveTo(ox + Math.cos(b) * (sz - 3), oy + Math.sin(b) * (sz - 3)); x.lineTo(ox + Math.cos(b) * (sz + 3), oy + Math.sin(b) * (sz + 3)); x.stroke(); }
      x.restore();
    }
    if (t < P6.brk) {      // 針と、ひび
      x.lineCap = 'round'; x.strokeStyle = '#fff6da'; x.lineWidth = 2; x.beginPath(); x.moveTo(cx + sh, cy); x.lineTo(cx + sh + Math.cos(-t * 0.05 - 1.57) * 34, cy + Math.sin(-t * 0.05 - 1.57) * 34); x.stroke(); x.strokeStyle = '#ffd36a'; x.lineWidth = 3; x.beginPath(); x.moveTo(cx + sh, cy); x.lineTo(cx + sh + Math.cos(-t * 0.0042 - 1.57) * 22, cy + Math.sin(-t * 0.0042 - 1.57) * 22); x.stroke();
      var nk = Math.floor(clamp((t - 200) / (P6.brk - 200), 0, 1) * 9); for (i = 0; i < nk; i++) { a = rot + i * 2.4; x.strokeStyle = i % 2 ? '#ffffff' : '#ff9a8a'; x.lineWidth = 1; x.beginPath(); x.moveTo(cx + sh + Math.cos(a) * 41, cy + Math.sin(a) * 41); x.lineTo(cx + sh + Math.cos(a + 0.09) * 46, cy + Math.sin(a + 0.09) * 46); x.lineTo(cx + sh + Math.cos(a - 0.03) * 51, cy + Math.sin(a - 0.03) * 51); x.stroke(); }
    }
    g.imageSmoothingEnabled = false; g.drawImage(pro6Tn, 0, 0, 1920, 1080);
    // 手をつないで落ちる二人
    var fa = clamp((t - P6.fall) / 70, 0, 1); if (fa > 0 && R.SPR && R.SPR.kurenai) {
      var px = 1560 + 26 * Math.sin(t * 0.021), py = 300 + 22 * Math.sin(t * 0.033) + (1 - fa) * -420, sw = 0.16 * Math.sin(t * 0.028); g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.45 * fa; var hg = g.createRadialGradient(px, py - 60, 8, px, py - 60, 260); hg.addColorStop(0, 'rgba(190,214,255,.9)'); hg.addColorStop(1, 'rgba(120,150,255,0)'); g.fillStyle = hg; g.fillRect(px - 280, py - 340, 560, 560); g.globalCompositeOperation = 'source-over'; g.globalAlpha = fa; g.translate(px, py - 60); g.imageSmoothingEnabled = false;
      [['aoi', 52, -1, 0.10], ['kurenai', -52, 1, -0.10]].forEach(function (q) { var f = R.frame(q[0], 'jump', 3); if (!f || !f.c) return; g.save(); g.translate(q[1] * Math.cos(sw), q[1] * Math.sin(sw)); g.rotate(sw + q[3] + 0.05 * Math.sin(t * 0.05 + q[1])); g.scale(q[2] * 2.2, 2.2); g.drawImage(f.c, -f.ox, -f.oy + 34); g.restore(); }); g.restore();
    }
    if (t >= P6.brk && t < P6.brk + 26) { g.fillStyle = 'rgba(255,246,214,' + 0.85 * (1 - (t - P6.brk) / 26) + ')'; g.fillRect(0, 0, 1920, 1080); }
  }
  R.drawPrologue6 = function (g) {
    var t = G.stateT, i, d = t - P6.day; g.save(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    if (d < 0) { drawP6tunnel(g, t); dim(g, 0.06 + 0.26 * clamp((t - 10) / 110, 0, 1)); if (d > -50) { g.fillStyle = 'rgba(255,253,244,' + Math.pow((d + 50) / 50, 2) + ')'; g.fillRect(0, 0, 1920, 1080); } }
    else {
      if (!pro6Bg) { pro6Bg = buildPro6Bg(); pro6Cl = buildPro6Cloud(); pro6Mk = buildPro6Mask(); }
      g.imageSmoothingEnabled = false; g.drawImage(pro6Bg, 0, 0, 480, 126, 0, 0, 1920, 504);
      [[60, 60, 1, 0.16], [980, 6, 0.8, 0.11], [1700, 130, 0.62, 0.08], [2300, 20, 1.1, 0.15]].forEach(function (q) { var cx = Math.round(((q[0] + d * q[3] + 1000) % 3000 - 1000) / 4) * 4; g.drawImage(pro6Cl, cx, q[1], 960 * q[2], 360 * q[2]); });
      if (!pro6Bg.low) { var L = R.mk(480, 270), lx = L.getContext('2d'); lx.drawImage(pro6Bg, 0, 0); var im = lx.getImageData(0, 0, 480, 126), pd = im.data, SK = [[42, 120, 204], [58, 138, 216], [76, 156, 226], [98, 174, 234], [124, 192, 240], [152, 208, 244], [180, 224, 248], [208, 238, 250]]; for (i = 0; i < pd.length; i += 4) for (var q0 = 0; q0 < 8; q0++) if (pd[i] === SK[q0][0] && pd[i + 1] === SK[q0][1] && pd[i + 2] === SK[q0][2]) { pd[i + 3] = 0; break; } lx.putImageData(im, 0, 0); pro6Bg.low = L; }
      g.drawImage(pro6Bg.low, 0, 0, 1920, 1080);
      for (i = 0; i < 24; i++) { var s = (d * 0.0018 + i / 24) % 1, rr = Math.round((3 + 11 * s) * (0.8 + 0.2 * Math.sin(i * 7))) * 4, sx = 1572 + 60 * s * s * 4 + 18 * Math.sin(i * 5.3) * s * 2, sy = 268 - 262 * Math.pow(s, 0.8); g.globalAlpha = 0.75 * Math.min(1, s * 8) * (1 - s); g.fillStyle = i % 3 ? '#ffffff' : '#dce8f2'; g.beginPath(); g.arc(Math.round(sx / 4) * 4, Math.round(sy / 4) * 4, rr, 0, PI * 2); g.fill(); }      // 桜島の白い煙
      g.globalAlpha = 1; for (i = 0; i < 44; i++) { var gl = Math.sin(d * 0.06 + i * 2.7); if (gl > 0.4) { g.globalAlpha = (gl - 0.4) * 1.4; g.fillStyle = '#ffffff'; g.fillRect(Math.round(((i * 263) % 1500 + 380) / 4) * 4, 512 + Math.round(((i * 71) % 190) / 4) * 4, 8 + (i % 4) * 8, 4); } }
      g.globalAlpha = 1; for (i = 0; i < 26; i++) { var fy = Math.round(Math.sin(i * 0.42 - d * 0.10) * 2 * (i / 26) + i * 0.06); g.fillStyle = '#1c2c66'; g.fillRect(420 + i * 4, 240 + fy * 4, 4, 68); if (i > 7 && i < 18) { var hx = Math.round(Math.sqrt(Math.max(0, 30 - Math.pow(i - 12.5, 2)))); g.fillStyle = '#ffd36a'; g.fillRect(420 + i * 4, 240 + (8 - hx + fy) * 4, 4, hx * 8); if (hx > 2) { g.fillStyle = '#1c2c66'; g.fillRect(420 + i * 4, 240 + (8 - hx + 2 + fy) * 4, 4, (hx - 2) * 8); } if (i === 12 || i === 13 || i === 10 || i === 15) { g.fillStyle = '#ffd36a'; g.fillRect(420 + i * 4, 240 + (6 + fy) * 4, 4, 16); } } }      // 紺の校旗（金の六角と花びら）
      for (i = 0; i < 7; i++) { var a = d * 0.011 + i * 0.9, bx = 1180 + i * 74 + 60 * Math.cos(a), by = 300 + (i * 53) % 150 + 26 * Math.sin(a * 1.4), f = Math.sin(d * 0.2 + i * 2) * 8, u = i % 3 ? 14 : 20; g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); g.moveTo(bx - u, by - f); g.lineTo(bx, by); g.lineTo(bx + u, by - f); g.stroke(); }
      g.globalCompositeOperation = 'lighter'; for (i = 0; i < 3; i++) { g.globalAlpha = 0.05 + 0.02 * Math.sin(d * 0.015 + i); g.fillStyle = '#fff6d0'; g.beginPath(); g.moveTo(1180 + i * 170, -20); g.lineTo(1290 + i * 170, -20); g.lineTo(620 + i * 260, 1100); g.lineTo(300 + i * 260, 1100); g.closePath(); g.fill(); } g.globalCompositeOperation = 'source-over';
      g.globalAlpha = clamp((d - 20) / 90, 0, 1) * clamp((p6cr().end - 60 - t) / 160, 0, 1); g.imageSmoothingEnabled = true; g.drawImage(pro6Mk, 0, 0, 1920, 1080); g.globalAlpha = 1;
      if (d < 80) { g.fillStyle = 'rgba(255,253,244,' + Math.pow(1 - d / 80, 1.5) + ')'; g.fillRect(0, 0, 1920, 1080); }
    }
    g.restore(); drawCrawl(g, p6cr(), t);
    if (t > 60) blinkText(g, 'ENTER でスキップ', 1700, 1040, 24);
  };
  // 音: 時の道のあいだは静かな曲。輪が割れて、お昼のチャイムが鳴ったら、昼の町の曲へ
  R.prologue6Tick = function () { var t = G.stateT; if (t === 1) R.bgm('moon'); if (t < P6.brk && t > 200 && t % (t < P6.crack ? 60 : 20) === 0) R.snd('tick'); if (t === P6.brk) R.snd('crash'); if (t === P6.day - 60) R.bgm(null); if (t === P6.day) R.snd('chime'); if (t === P6.day + 330) R.bgm('hiru'); };
  R.prologue6Done = function () { return G.stateT > p6cr().end; };

  // ポーズ（いつもの横スクロールの画面）。2026-12-22: 20 行つづきの字を、「動きとボタン」「こつ」「紅と蒼のわざ」の板に分けた（部品は 61_kit.js。書いてあることは前と同じ）
  R.drawPause = function (g) {
    var U = R.UI, so = solo(), dun = !!(G.S && G.S.dun), A, B, y;
    dim(g, 0.82);
    T(g, 'PAUSE', 960, 112, 84, '#ffffff', 'center', SERIF, PINK, 10); T(g, 'Esc / P で再開', 960, 160, 28, '#c8c0f0', 'center', UI, '#120a30', 5);
    A = [['移動（逆を押すと切り返し）', '← → / A D', '◀ ▶', 'スティック'], ['ジャンプ（2 回まで）', 'Space / W', '跳ぶ', 'A'], ['攻撃（続けて押す）', 'J / Z', '攻撃', 'X'], ['遠距離', 'U / G', '遠距離', 'LT'], [so ? 'ダッシュ（空中は 1 回）' : 'ダッシュ（空中は紅 1・蒼 2 回）', 'L / Shift', 'ダッシュ', 'B / RT'], ['特技（SP 30）', 'K / X', '特技', 'Y']];
    if (!so) A.push(['交代（斬りこみながら）', 'Q / E', '交代', 'LB / RB'], ['紅蒼交錯（満タンで）', 'F / V', '交錯', 'LB＋RB']);
    else if (dun) A.push(['カメラのフラッシュ', 'Q / E', '交代', 'LB / RB'], ['騎士の構え', 'F / V', '交錯', 'LB＋RB']);
    A.push(['回復薬 / 結晶', '1 / 2', '薬 / 晶', '十字 ↑ / ↓'], ['音 / 光のにじみ', 'M / B', null, null]);
    y = 190 + U.keys(g, { x: 40, y: 190, w: 620, rows: A, px: 26, lh: 46, title: '動きとボタン', c: PINK });
    if (!so && !R.input.touchOn) U.tips(g, { x: 40, y: y + 14, w: 620, lw: 190, lh: 36, px: 24, title: '2P: 四角のドローン（テンキー）', c: '#ffc84a', rows: [['8 4 6 2', '移動'], ['0 / 5 / +', '電撃弾 / 修理 / シールド']] });
    B = [['攻撃を長押し', 'チャージ攻撃（刃が光ったら、離す）'], [R.input.touchOn ? '▼ + 攻撃' : R.input.usePad ? '↓ + X' : '↓ + 攻撃', '地上: 斬り上げて追いかける　空中: 急降下'], ['つながる瞬間に攻撃', so ? 'BEAT: SP がたまりやすくなる（連打は MISS）' : 'BEAT: SP と交錯がたまりやすくなる（連打は MISS）'], ['ダッシュ中に攻撃', 'ダッシュ斬り'], ['攻撃が当たったあと', 'ジャンプ・ダッシュで、次の動きへつなげる'], ['ぎりぎりでダッシュ', '見切り: まわりがゆっくりになり、反撃が重くなる'], ['はじき飛ばされたら', '空中でジャンプ: 受け身で立て直せる']];
    if (!so) B.splice(5, 0, ['当てた直後に交代', 'チェイン: 登場の攻撃が強くなる']);
    y = U.tips(g, { x: 680, y: 190, w: 1200, lw: 270, lh: 39, rows: B, title: 'こつ', c: '#7af3ff' });
    // わざの板: 顔・ひとこと・わざの名前
    function arts(x, w, h, who, nm, c, one, L) {
      U.box(g, x, y + 14, w, h, c); U.tile(g, who, x + 20, y + 32, 112, 76, { c: c });
      T(g, nm, x + 150, y + 86, 48, c, 'left', MIN, '#120a30', 7); T(g, one, x + (so ? 310 : 216), y + 82, 26, '#ffffff', 'left', UI, '#120a30', 5);
      L.forEach(function (r, i) { var by = y + 152 + i * 37; T(g, r[0], x + 24, by, 24, c, 'left', UI, '#120a30', 5); T(g, r[1], x + 168, by, U.fit(g, r[1], w - 188, 24, 20), '#ffffff', 'left', UI, '#120a30', 5); });
    }
    if (so) arts(680, 1200, 328, 'kurenai', '？？？', GOLD, '騎士の剣。重い大振りで、ひるまない（外伝は、ひとりで戦う）', [['遠距離', '鎖を投げて、敵を引き寄せる　／　空中で: 打ちこんで、叩きつける'], ['チャージ', '黒月旋'], ['特技', '黒牙砕　／　→ 黒風旋舞　／　↑ 昇月斬　／　↓ 闇華葬']].concat(dun ? [['フラッシュ', '前の敵の目をくらませ、盾を崩す'], ['構え', '受け流して斬り返す・矢を撃ち返す']] : []));
    else {
      arts(680, 592, 328, 'kurenai', '紅', RED, '重い大振り。ひるまない', [['遠距離', '鎖鎌を投げて、引き寄せる'], ['空中で', '鎌を打ちこんで、叩きつける'], ['チャージ', '紅月旋'], ['特技', '紅蓮砕'], ['方向と特技', '→ 紅蓮旋舞　↑ 昇月鎌　↓ 血華葬']]);
      arts(1288, 592, 328, 'aoi', '蒼', CYAN, '速い連撃。一発は軽い', [['遠距離', '飛ぶ斬撃を 3 連射'], ['空中で', '空から撃つ（↓ で斜め下）'], ['チャージ', '蒼月一閃'], ['特技', '蒼刃閃'], ['方向と特技', '→ 瞬影斬　↑ 天翔刃　↓ 蒼雨']]);
    }
  };
  // ポーズのメニュー（2026-12-12 の要望:「ステージが始まると、クリアするまでマップ選択画面に行けないため、ポーズメニューからタイトルに戻る項目を追加してほしい」）。
  //   どのステージのポーズでも、同じ場所（下のまん中）に出す。選ぶのと決めるのは 90_main.js の pauseMenu。
  //   R.PAUSE_BTN = 押せる範囲（1920x1080 の座標。90_main.js が、クリック・タップの位置と比べる）
  R.PAUSE_BTN = [{ x: 690, y: 954, w: 270, h: 76, s: 'つづける' }, { x: 990, y: 954, w: 340, h: 76, s: 'タイトルに戻る' }];
  R.drawPauseMenu = function (g, sel) {
    R.PAUSE_BTN.forEach(function (b, i) {
      var on = i === sel;
      R.UI.box(g, b.x, b.y, b.w, b.h, on ? '#ffffff' : '#8a7ad0', { fill: on ? 'rgba(214,40,140,.94)' : 'rgba(18,12,52,.94)', lw: 4, in: false, r: 14 });
      T(g, (on ? '▶ ' : '') + b.s, b.x + b.w / 2, b.y + 51, 34, on ? '#ffffff' : '#c8c0f0', 'center', UI, '#120a30', 6);
    });
    T(g, R.input.touchOn ? 'さわって選ぶ' : '← → で選ぶ　Enter で決定', 1010, 1064, 22, '#c8c0f0', 'center', UI, '#120a30', 5);
  };
  R.drawGameOver = function (g) {
    var a = Math.min(1, G.stateT / 40); dim(g, 0.72 * a); g.globalAlpha = a;
    if (G.S && G.S.gaiden3 && R.TwinDraw) R.TwinDraw.clearFaces(g, 150);      // 外伝「月が分かたれた夜」
    else if (solo()) faceFrame(g, 'kurenai', 'sad', 810, 150, 300, 204, GOLD, false, 'rgba(40,0,10,.25)');      // 外伝: 黒瀬だけ
    else faceFrame(g, 'kurenai', 'sad', 636, 150, 300, 204, PINK, false, 'rgba(40,0,10,.25)'), faceFrame(g, 'aoi', 'sad', 984, 150, 300, 204, CYAN, false, 'rgba(40,0,10,.25)');
    T(g, 'GAME OVER', 960, 530, 130, '#ff5a6a', 'center', SERIF, '#2a0818', 12);
    T(g, G.S && G.S.gaiden3 ? '二つの月は、まだ沈んでいない。' : solo() ? '……まだだ。ここで終わるわけにはいかない。' : '二人の色は、まだ消えていない。', 960, 620, 40, '#ffffff', 'center', MIN, '#2a0818', 8);      // 外伝の文は私の解釈
    if (R.Ease) R.Ease.drawOver(g, a);      // 次の手助け（58_ease.js）
    // シューティング（第2章 第3話）は、再開の地点が「中ボスの後」の 1 つだけ。R.Shooter.state().ckpt（0 = 最初から、1 = 中ボスの後）が読めれば、それに合わせる
    var how = 'ENTER でチェックポイントから再開', sh = R.shooterOf ? R.shooterOf() : R.Shooter, ck;
    if (sh && sh.on && sh.on()) { ck = sh.state ? sh.state().ckpt : undefined; how = ck === undefined ? 'ENTER でやり直す（中ボスの後まで進んでいれば、そこから）' : ck ? (sh.ckText || 'ENTER で中ボスの後から再開') : 'ENTER で最初からやり直す'; }
    g.globalAlpha = 1; if (G.stateT > 50) blinkText(g, how, 960, 750, 38);
    if (sh && sh.on && sh.on() && sh.overInfo) sh.overInfo(g, a);      // ステージ独自の集計（第3章 第4話のローグライト: 拾ったしずく・ぬけた部屋。77_roguelite.js）
  };
  function stats(g, y) {
    var s = Math.floor(G.time / 60), rows = [['TIME', Math.floor(s / 60) + ':' + ('0' + (s % 60)).slice(-2)], ['MAX COMBO', G.maxCombo + ' HIT'], ['撃破数', G.kills], ['LEVEL', 'Lv.' + G.pl.lv]];
    for (var i = 0; i < rows.length; i++) { T(g, rows[i][0], 900, y + i * 56, 36, '#c8b8ff', 'right', UI, '#120a30', 6); T(g, String(rows[i][1]), 960, y + i * 56, 40, '#ffffff', 'left', UI, '#120a30', 6); }
  }
  // クリアの画面。2026-12-22 の全体の修正: 項目と判を 1 つの枠に入れ、ステージの名前を出し、判が押された瞬間に光の輪とゆれを足した（S と A は紙ふぶきも）
  R.drawClear = function (g) {
    var t = G.stateT, a = Math.min(1, t / 30), i, j; dim(g, 0.6 * a); g.globalAlpha = a;
    var gd = R.stageGrade ? R.stageGrade() : null, n = gd ? gd.rows.length : 4, sp = n > 4 ? 48 : 56, BX = 390, BY = 520, BW = 1140, BH = Math.max(268, n * sp + 44), RX = 1366, RY = BY + BH / 2, Y0 = BY + (BH - n * sp) / 2;      // 項目が少なくても、ランクの丸（直径 236）が枠に収まる高さに
    var st = t - 96, rc = gd ? { S: '#ffe04a', A: '#ff9a2a', B: '#8dffb0', C: '#7af3ff', D: '#9aa0c8' }[gd.rank] : '#ffffff', hit = st - 9;      // hit = 判が押されてから何コマか
    var hanaLost = !!(G.S && G.S.shooter === 'hana' && R.Hana && R.Hana.lost && R.Hana.lost());      // 花札の寄り道（90_m_hana.js。2026-12-22。ほかの寄り道には効かない = 2026-12-24）: 負けても先へ進めるが、見出しは GAME SET
    if (gd && hit > 0 && (gd.rank === 'S' || gd.rank === 'A')) {      // 紙ふぶき（紅・蒼・金）
      g.save();
      for (i = 0; i < (gd.rank === 'S' ? 70 : 34); i++) {
        var fy = (fhash(i * 5 + 1) * 1200 + hit * (2.2 + fhash(i * 5 + 2) * 2.6)) % 1200 - 60, fx = fhash(i * 5 + 3) * 1920 + Math.sin(hit * 0.04 + i) * 34;
        g.save(); g.translate(fx, fy); g.rotate(hit * 0.05 * (i % 2 ? 1 : -1) + i); g.scale(1, Math.cos(hit * 0.09 + i * 1.3)); g.globalAlpha = a * Math.min(1, hit / 16) * 0.85; g.fillStyle = [PINK, CYAN, '#ffd36a', '#ffffff'][i % 4]; g.fillRect(-9, -5, 18, 10); g.restore();
      }
      g.restore();
    }
    if (G.S && G.S.gaiden3 && R.TwinDraw) R.TwinDraw.clearFaces(g, 84);      // 外伝「月が分かたれた夜」: 女神と神（86_twin_draw.js）
    else if (G.S && G.S.gaiden2) unknownFrame(g, 810, 84, 300, 204);      // 外伝「？？？の脱出」: 顔を見せない
    else if (solo()) portrait(g, 'kurenai', 810, 84, 300, 204, true, false);      // 外伝: 黒瀬ひとり
    else if (hanaLost) ['kurenai', 'aoi'].forEach(function (who, i) {      // 寄り道の花札で負けた・引き分けた: 笑顔にしない（紅はくやしい顔、蒼はいつもの顔）
      faceFrame(g, who, who === 'kurenai' ? 'sad' : 'normal', 636 + i * 348, 84, 300, 204, who === 'kurenai' ? PINK : CYAN, false, null);
    });
    else ['kurenai', 'aoi'].forEach(function (who, i) {      // 戦闘不能のままクリアした子は、笑顔にしない（HP は次のステージへ持ち越す）
      var down = G.pl.chars[who].down;
      portrait(g, who, 636 + i * 348, 84, 300, 204, !down, down);
    });
    var hk = 1.3 - 0.3 * R.ease(clamp((t - 4) / 16, 0, 1));
    g.save(); g.translate(960, 412); g.scale(hk, hk); T(g, hanaLost ? 'GAME SET' : 'STAGE CLEAR', 0, 0, 116, '#ffffff', 'center', SERIF, PINK, 12); g.restore();
    var ln = g.createLinearGradient(390, 0, 1530, 0); ln.addColorStop(0, 'rgba(55,230,255,0)'); ln.addColorStop(0.25, CYAN); ln.addColorStop(0.75, CYAN); ln.addColorStop(1, 'rgba(55,230,255,0)'); g.fillStyle = ln; g.fillRect(390, 440, 1140, 4);
    if (G.S && G.S.title) T(g, G.S.title, 960, 490, R.UI.fit(g, G.S.title, 1100, 34, 24), '#e8e0ff', 'center', UI, '#120a30', 7);
    var sk = hit > 0 && hit < 14 ? (14 - hit) * 0.7 : 0; g.save(); g.translate(Math.sin(hit * 2.7) * sk, Math.cos(hit * 3.3) * sk);
    R.UI.box(g, BX, BY, BW, BH, hit > 0 && gd ? rc : '#7af3ff', { fill: 'rgba(14,8,40,.78)' });
    if (!gd) stats(g, BY + 58);
    else {
      // 評価: 4 つ（5 つ）の項目が順に出て（それぞれ ◆ 0 〜 3 個）、最後に総合ランクの判が押される
      for (i = 0; i < n; i++) {
        var ra = clamp((t - 30 - i * 14) / 12, 0, 1), y = Y0 + sp * i + Math.round(sp / 2) + 13, row = gd.rows[i]; if (ra <= 0) continue;
        g.globalAlpha = a * ra;
        T(g, row[0], 706 - (1 - ra) * 30, y, 34, '#c8b8ff', 'right', UI, '#120a30', 6); T(g, String(row[1]), 746 - (1 - ra) * 30, y, 38, '#ffffff', 'left', UI, '#120a30', 6);
        for (j = 0; j < 3; j++) {      // ◆ は、1 つずつ はずんで入る
          var dk = t - 40 - i * 14 - j * 4, ds = j < row[2] && dk >= 0 && dk < 10 ? 1 + 0.7 * (1 - dk / 10) : 1;
          g.save(); g.translate(1090 + j * 40, y - 13); g.rotate(PI / 4); g.scale(ds, ds); g.fillStyle = 'rgba(60,40,110,.9)'; g.fillRect(-11, -11, 22, 22); if (j < row[2] && dk >= 0) { g.fillStyle = '#ffe04a'; g.fillRect(-11, -11, 22, 22); g.fillStyle = '#fffbe0'; g.fillRect(-11, -11, 22, 6); } g.restore();
        }
      }
      if (st > 0) {
        var k = st < 10 ? 2.4 - 1.4 * R.ease(st / 10) : 1;
        if (hit > 0) {      // 押された瞬間: 光の輪が 2 つ広がり、まわりへ光の筋が飛ぶ。S は、うしろで光がゆっくり回る
          g.save(); g.translate(RX, RY); g.globalCompositeOperation = 'lighter';
          if (gd.rank === 'S') { g.save(); g.rotate(hit * 0.006); g.fillStyle = rc; g.globalAlpha = a * 0.16 * Math.min(1, hit / 20); for (i = 0; i < 12; i++) { g.rotate(PI / 6); g.beginPath(); g.moveTo(0, 0); g.lineTo(300, -26); g.lineTo(300, 26); g.closePath(); g.fill(); } g.restore(); }
          if (hit < 34) {
            var hu = hit / 34, al = (1 - hu) * (1 - hu); g.strokeStyle = rc; g.globalAlpha = a * al; g.lineWidth = 26 * (1 - hu) + 2; g.beginPath(); g.arc(0, 0, 120 + 170 * R.ease(hu), 0, PI * 2); g.stroke();
            g.strokeStyle = '#ffffff'; g.lineWidth = 8 * (1 - hu) + 1; g.beginPath(); g.arc(0, 0, 118 + 90 * R.ease(hu), 0, PI * 2); g.stroke();
            for (i = 0; i < 18; i++) { var an = i * PI / 9 + 0.17, r0 = 130 + 210 * R.ease(hu) * (0.7 + 0.3 * fhash(i + 3)); g.globalAlpha = a * al; g.strokeStyle = i % 3 ? rc : '#ffffff'; g.lineWidth = 6 * (1 - hu) + 1; g.beginPath(); g.moveTo(Math.cos(an) * r0, Math.sin(an) * r0); g.lineTo(Math.cos(an) * (r0 + 46 * (1 - hu)), Math.sin(an) * (r0 + 46 * (1 - hu))); g.stroke(); }
          }
          g.restore();
        }
        g.globalAlpha = a * Math.min(1, st / 6);
        g.save(); g.translate(RX, RY); g.rotate(-0.12); g.scale(k, k);
        g.fillStyle = 'rgba(14,8,40,.72)'; g.beginPath(); g.arc(0, 0, 118, 0, PI * 2); g.fill();
        g.strokeStyle = rc; g.lineWidth = 8; g.beginPath(); g.arc(0, 0, 118, 0, PI * 2); g.stroke(); g.lineWidth = 3; g.beginPath(); g.arc(0, 0, 102, 0, PI * 2); g.stroke();
        g.shadowColor = rc; g.shadowBlur = 30; T(g, gd.rank, 0, 52, 170, rc, 'center', SERIF, '#1a0a30', 14); g.shadowBlur = 0;
        T(g, 'RANK', 0, -72, 26, '#ffffff', 'center', UI, '#120a30', 6);
        g.restore();
      }
    }
    g.restore();
    g.globalAlpha = 1; if (t > 120) blinkText(g, 'ENTER で次へ', 960, BY + BH + 62, 40);
  };
})();
