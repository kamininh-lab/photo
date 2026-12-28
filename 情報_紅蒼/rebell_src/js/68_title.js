// 題の画面（2026-12-27 に作りなおした。要望「タイトル画面や、ロゴ等も行けるところまでクオリティを上げてほしい」）。
//   見る人に感じてほしいこと = これから二人が世界に逆らう、その直前の高鳴り。
//   絵: 二人と二つの月・魔法陣は、このみさんの原画の重なりのまま。後ろに、噴く桜島と帝国の学院（動かすのは 67_title_scene.js）。題字は 03_logo.js、メニューは 57_title_bar.js。
//   登場（起動のロゴのあとだけ。題の曲の拍に合わせる。1 拍 = 37.5 コマ）:
//     暗やみと火の粉 → 1 拍目に紅の目もと、つづけて蒼の目もと → 2 拍目に二つの刃が交わって光り、一枚絵が引いて現れる → 3 拍目から題字を 1 字ずつ打ち出す
//     → 2 小節目の頭で軌跡が走り、紅・蒼・交・錯 → 「交わる運命、ぶつかる色。」→ メニュー。何か押せば、終わりまで進む。
//   ほかの画面から戻ってきたときは、題字も一枚絵も、はじめからそろっている。
//   前の題から残した物（ユーザーの要望）: 逆向きに回る二つの月、紅い月の前の龍の影、青い月の少女の影、城壁の上で動くドット絵、点いたり消えたりする窓、10 秒ごとに強まるネオン、操作の一覧。
//   2026-12-28 の要望で、月の影（67_title_dragon.js・67_title_lady.js。12-29 の要望で、公式の絵から作りこみなおした）と、ドット絵（67_title_play.js。12-29 の要望で、一人ずつ出てくる形にした）を作りなおした。この三つは、同じ時計 lead で動く。
//   R.Title.open()  … つぎに題へ来たとき、登場の演出を頭から見せる（90_main.js の、起動のロゴの終わり）
//   R.Title.tick()  … 題の 1 コマ。返すのは、登場の途中か（そのあいだは、ほかの操作を受けつけない）
//   R.Title.busy()  … 登場の途中か（63_pv.js の R.onTitle。メニューを出さない）
//   R.Title.frame() … どの画面でも、1 コマごと。一枚絵を GPU へ送る・手ばなす
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, A = window.REBELL_TITLE, clamp = R.clamp;
  var MIN = '"REBELL Mincho","Yu Mincho","Hiragino Mincho ProN",Georgia,serif', INK = '#0a0420';
  var BEAT = 37.5, RED = 37, BLUE = 56, MEET = 75, LOGO = 112, TAG = 206, MENU = 225, DONE = 262;      // 登場の時刻（コマ）
  var LX = 1002, LY = 34, LW = 896, CX = LX + LW / 2, RING = [512, 677];      // 題字の場所と幅、魔法陣のまん中（刃が交わる所）
  var c = DONE, full = false, want = false, n = 0, hold = 0, away = 0, calm = false, lead = 8, P = R.Play;      // lead = 月の影と、城壁の舞台の時計（拍）
  try { calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches; } catch (e) { }      // 端末が「動きを少なく」なら、引きと光を弱め、奥行きのずれを止める（登場の流れと、ただよう動きは同じ）
  var cut = {}; if (A && A.cutK) ['cutK', 'cutA'].forEach(function (k) { var im = new Image(); im.onload = function () { cut[k] = im; if (im.decode) im.decode().catch(function () { }); }; im.src = A[k][1]; });
  function fhash(q) { q = Math.imul(q ^ 0x2545f491, 0x9e3779b1); q ^= q >>> 15; q = Math.imul(q, 0x85ebca6b); q ^= q >>> 13; return (q >>> 0) / 4294967296; }
  function out(t, p) { t = clamp(t, 0, 1); return 1 - Math.pow(1 - t, p || 3); }

  // ---------------------------------------------------------------- 時計
  function beats() {      // 題の曲の、いま何拍目か。音が出ていなければ、コマで数える
    var q = null; try { q = window.REBELL_AUDIO && window.REBELL_AUDIO.bgmClock && window.REBELL_AUDIO.bgmClock(); } catch (e) { }
    return q && q.name === 'title' && q.t >= 0 ? { n: q.t * q.bpm / 60, on: true } : { n: n / BEAT, on: false };
  }
  function tick() {
    var was = c, b, u, a;
    if (!G.stateT) { full = want && !!A; want = false; c = was = full ? 0 : MENU - 1; n = hold = 0; lead = full ? 8 : 12; if (P) P.enter(full); R.bgm('title'); if (full) G.titleFade = 0; }      // 月の龍は、題字が打ち出されるころ（ほかの画面から戻ったときは、すぐ）に、ほえる
    G.stateT++; n++; if (c < DONE) c++;
    b = beats(); lead += 1 / BEAT; if (b.on) { u = b.n - lead; u -= Math.round(u / 4) * 4; a = full && c < MENU ? 0.06 : 0.006; lead += clamp(u, -a, a); }      // 小節の頭を、曲に少しずつ合わせる。曲が鳴りはじめたときや止まっていたときも、絵は飛ばない
    if (full && c < MENU) {
      if (b.on && hold === 0) c = clamp(Math.round(b.n * BEAT), c, c + 3);      // 描くのが遅れたら、曲に追いつく
      if (c >= MEET && was < MEET && R.Scene && !R.Scene.ready() && hold++ < 120) c = MEET - 1;      // 一枚絵がまだ届いていない（遅い端末）: 二人の目もとのまま、少し待つ
      if (I.any && n > 4) c = MENU;
      [[RED, 'slash_red1'], [BLUE, 'slash_blue1'], [MEET, 'cross'], [LOGO, 'slam_red'], [LOGO + R.Logo.CUT, 'just']].forEach(function (q) { if (c < MENU && was < q[0] && c >= q[0]) R.snd(q[1]); });
      return true;
    }
    return false;
  }
  function frame() {
    if (!R.Scene) return; var s = G.state;
    if (s === 'title' || s === 'logo') { away = 0; if (s === 'logo' && G.stateT > 4 && G.stateT % 6 === 0) R.Scene.prepare(); if (P && (s === 'title' || G.stateT % 6 === 3)) P.load(); }      // 続けて送ると、起動のロゴが引っかかる（ユーザーの PC で測った。2026-12-27）
    else if (++away === 150) { R.Scene.release(); if (P) P.free(); }
  }

  // ---------------------------------------------------------------- 登場: 二人の目もと
  var KEY = { cutK: [757, 268, 1, '255,48,84', 2240], cutA: [748, 176, -1, '46,150,255', 2400] }, SL = 0.105;      // [絵の中の見せたい所 x, y, すべる向き, 色, 広げた幅]。SL = 帯のかたむき
  function band(g, k, u, yc) {
    var q = KEY[k], h = 214 * out(u / 9, 3), W = q[4], z = W / 1360, i, x, y, a, im = cut[k];
    if (u < 0) return;
    function edge(s, d) { g.moveTo(-20, yc + 980 * SL + s * h + d); g.lineTo(1940, yc - 980 * SL + s * h + d); }
    g.save(); g.beginPath(); g.moveTo(-20, yc + 980 * SL - h); g.lineTo(1940, yc - 980 * SL - h); g.lineTo(1940, yc - 980 * SL + h); g.lineTo(-20, yc + 980 * SL + h); g.closePath(); g.save(); g.clip();
    g.fillStyle = 'rgb(' + q[3] + ')'; g.fillRect(0, 0, 1920, 1080);
    if (im) { x = clamp(990 - q[0] * z + q[2] * (190 * Math.exp(-u / 6) + 30 - u * 1.5), 1930 - W, -10); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high'; g.drawImage(im, x, yc - q[1] * z, W, 480 * z); }
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < 16; i++) {      // 走る光のすじ
      var r = fhash(i * 3 + (q[2] > 0 ? 1 : 77)), len = 260 + 700 * fhash(i * 7 + 5), v = 70 + 90 * fhash(i * 5 + 2); x = ((r * 2900 + u * v) % 2900) - 900; if (q[2] < 0) x = 1920 - x - len;
      y = yc + (fhash(i * 11 + 9) * 2 - 1) * h - (x + len / 2 - 960) * SL; a = 0.10 + 0.22 * fhash(i * 13);
      g.strokeStyle = 'rgba(' + (i % 3 ? '255,255,255,' : q[3] + ',') + a.toFixed(2) + ')'; g.lineWidth = 1.5 + 4 * r; g.beginPath(); g.moveTo(x, y + len / 2 * SL); g.lineTo(x + len, y - len / 2 * SL); g.stroke();
    }
    a = Math.max(1 - u / 7, (c - MEET + 6) / 6 * 0.7); if (a > 0) { g.fillStyle = 'rgba(255,236,246,' + (a * (calm ? 0.5 : 0.95)).toFixed(2) + ')'; g.fillRect(0, 0, 1920, 1080); }      // 開くときと、つぎの光の前に、白く
    g.restore();
    g.globalCompositeOperation = 'lighter'; g.lineCap = 'butt';
    [[26, 0.28], [12, 0.6]].forEach(function (L) { g.strokeStyle = 'rgba(' + q[3] + ',' + L[1] + ')'; g.lineWidth = L[0]; g.beginPath(); edge(-1, 0); edge(1, 0); g.stroke(); });
    g.strokeStyle = '#ffffff'; g.lineWidth = 4; g.beginPath(); edge(-1, 0); edge(1, 0); g.stroke(); g.restore();
  }
  // 刃の光（長いひし形）。x, y = 通る点、an = 向き、u = 0〜1
  function blade(g, x, y, an, u, w, col) {
    if (u <= 0 || u >= 1) return; var L = 2300 * out(u * 2.2, 3), a = Math.pow(1 - u, 1.7), t = w * (1 - u * 0.75);
    g.save(); g.globalCompositeOperation = 'lighter'; g.translate(x, y); g.rotate(an);
    [[t * 2.6, 'rgba(' + col + ',' + (0.35 * a).toFixed(3) + ')'], [t * 1.3, 'rgba(' + col + ',' + (0.75 * a).toFixed(3) + ')'], [t * 0.55, 'rgba(255,255,255,' + a.toFixed(3) + ')']].forEach(function (q) { g.fillStyle = q[1]; g.beginPath(); g.moveTo(-L, 0); g.quadraticCurveTo(0, -q[0], L, 0); g.quadraticCurveTo(0, q[0], -L, 0); g.fill(); });
    g.restore();
  }

  // ---------------------------------------------------------------- 字
  function spaced(g, s, cx, y, px, gap, fn) {      // 1 字ずつ、字間をあけて中央ぞろえ
    g.font = '600 ' + px + 'px ' + MIN; g.textAlign = 'left'; g.textBaseline = 'alphabetic'; var w = [], all = -gap, i, x;
    for (i = 0; i < s.length; i++) { w.push(g.measureText(s[i]).width); all += w[i] + gap; } x = cx - all / 2;
    for (i = 0; i < s.length; i++) { fn(s[i], x, y, i); x += w[i] + gap; }
  }
  function tagline(g, u) {
    spaced(g, '交わる運命、ぶつかる色。', CX + 8, 452, 43, 7, function (ch, x, y, i) {
      var a = u === undefined ? 1 : clamp((u - i * 2.2) / 14, 0, 1); if (a <= 0) return; g.globalAlpha = a; y += (1 - out(a, 2)) * 14;
      g.lineJoin = 'round'; g.lineWidth = 11; g.strokeStyle = 'rgba(10,4,32,.62)'; g.strokeText(ch, x, y); g.fillStyle = '#ffffff'; g.fillText(ch, x, y);
    }); g.globalAlpha = 1;
  }
  // 下の帯: 操作の一覧（キーボード・指・パッドの、いま使っているほうの名前で出る。くわしい表はポーズの画面）。変わったときだけ描いて、使い回す
  var KEYS = [['移動', '← → / A D', '◀ ▶', 'スティック'], ['ジャンプ', 'Space / W', '跳ぶ', 'A'], ['攻撃（長押しでチャージ）', 'J / Z', '攻撃', 'X'], ['遠距離', 'U / G', '遠距離', 'LT'],
    ['ダッシュ', 'L / Shift', 'ダッシュ', 'B / RT'], ['特技（SP を使う）', 'K / X', '特技', 'Y'], ['交代', 'Q / E', '交代', 'LB / RB'], ['紅蒼交錯（満タンで）', 'F / V', '交錯', 'LB＋RB']], bar = null, barKey = '', fonts = 0;
  if (document.fonts && document.fonts.addEventListener) document.fonts.addEventListener('loadingdone', function () { fonts++; });
  function strip(g) {
    var m = I.touchOn ? 2 : I.usePad ? 3 : 1, w = Math.min(1920, g.canvas.width), key = m + '/' + w + '/' + fonts, k = w / 1920;
    if (key !== barKey) {
      barKey = key; bar = R.mk(w, Math.ceil(60 * k)); var q = bar.getContext('2d'), U = R.UI, px = m === 2 ? 28 : 22, L = KEYS.map(function (r) { return [r[0], r[m]]; }), all, i, x, gap; q.scale(k, k);
      if (m === 2) L = L.slice(0, 6);      // 指の画面では、字を大きくして 6 つ
      do { all = 0; L.forEach(function (r) { r[2] = U.tw(q, r[0], px); r[3] = U.capRow(q, r[1], 0, 0, px, '#fff', false); all += r[2] + 10 + r[3]; }); gap = (1872 - all) / (L.length - 1); } while (gap < 36 && --px >= 20);
      var gr = q.createLinearGradient(0, 0, 1920, 0); gr.addColorStop(0, 'rgba(40,4,26,.86)'); gr.addColorStop(0.5, 'rgba(12,5,36,.86)'); gr.addColorStop(1, 'rgba(4,14,46,.86)'); q.fillStyle = gr; q.fillRect(0, 0, 1920, 60);
      gr = q.createLinearGradient(0, 0, 1920, 0); gr.addColorStop(0, '#ff2f56'); gr.addColorStop(0.5, '#e86bff'); gr.addColorStop(1, '#2fb8ff'); q.fillStyle = gr; q.fillRect(0, 0, 1920, 2.5);
      gap = Math.min(gap, 64); x = 960 - (all + gap * (L.length - 1)) / 2;
      for (i = 0; i < L.length; i++) { U.T(q, L[i][0], x, 31 + px * 0.42, px, '#e6deff', 'left', U.font, INK, 4); x += L[i][2] + 10 + L[i][3]; U.capRow(q, L[i][1], x, 31 + px * 0.42, px, '#ffffff'); x += gap; }
    }
    g.imageSmoothingEnabled = true; g.drawImage(bar, 0, 1020, 1920, 60);
  }

  // ---------------------------------------------------------------- 描く
  function plain(g) {      // 一枚絵が無いとき（dev.html）
    var gr = g.createLinearGradient(0, 0, 0, 1080); gr.addColorStop(0, '#0b0a26'); gr.addColorStop(0.6, '#2a1a66'); gr.addColorStop(1, '#5a2470'); g.fillStyle = gr; g.fillRect(0, 0, 1920, 1080);
  }
  R.drawTitle = function (g) {
    var t = G.t, b = beats(), fr = b.n - Math.floor(b.n), hit = Math.exp(-fr * 3.4), u, e, a, sx = 0, sy = 0;
    g.save();
    if (full && c < MEET) {      // 暗やみの中の火の粉と、二人の目もと
      g.fillStyle = '#000000'; g.fillRect(0, 0, 1920, 1080); if (R.Scene) R.Scene.draw(g, t, { dark: 1, zoom: 0, still: true });
      band(g, 'cutK', c - RED, 296); band(g, 'cutA', c - BLUE, 784); g.restore(); return;
    }
    e = full ? out((c - MEET) / 66, 3.4) : 1;
    u = c - LOGO; if (full && !calm && u >= 0 && u < 12) { a = 7 * Math.pow(1 - u / 12, 2); sx = Math.sin(u * 2.4) * a; sy = Math.cos(u * 3.1) * a; g.translate(sx, sy); }      // R が打ちこまれた重さ
    if (!(R.Scene && R.Scene.draw(g, t, { zoom: e, z: calm ? 0.25 : 1, beat: hit * 0.9, star: Math.floor(b.n), song: lead, still: calm, burn: full ? Math.exp(-(c - MEET) / 11) * (calm ? 0.3 : 1) : 0 }))) plain(g);
    if (full && c < DONE) {
      u = (c - MEET) / 30; blade(g, RING[0], RING[1], -0.62, u, 46, '255,44,84'); blade(g, RING[0], RING[1], 0.50, u - 0.05, 40, '44,150,255');
      if (u < 1 && R.Logo) R.Logo.spark(g, RING[0], RING[1], 160 + 760 * out(u, 2), '255,120,200', Math.pow(1 - u, 2));
      a = Math.exp(-(c - MEET) / 3.6) * (calm ? 0.45 : 0.96); if (a > 0.01) { g.fillStyle = 'rgba(255,240,248,' + a.toFixed(3) + ')'; g.fillRect(-20, -20, 1960, 1120); }
    }
    // 題字
    u = c - LOGO;
    if (!(R.Logo && R.Logo.show(g, LX, LY, LW, full && u < R.Logo.LEN ? u : undefined))) R.drawLogo(g, CX, 270, 1.75);
    else if (c >= DONE || !full) {
      a = (t % 430) / 54; R.Logo.glint(g, LX, LY, LW, a);      // 7 秒に 1 度、字の面を光がすべる
      var bar4 = (b.n % 4) / 4, tw = Math.exp(-bar4 * 5); R.Logo.spark(g, LX + 355 * LW / 638, LY + 150 * LW / 638, 26 + 60 * tw, '255,150,215', 0.28 + 0.5 * tw);      // 交わる所の星は、小節の頭でまたたく
    }
    if (!full || c >= TAG) tagline(g, full && c < DONE ? c - TAG : undefined);
    // 城壁の上の舞台と、下の帯
    a = full ? clamp((c - MENU + 6) / 22, 0, 1) : 1;
    if (a > 0) {
      g.globalAlpha = a; R.UI.T(g, 'キャラクターデザイン：このみ', 26, 1000, 24, '#ffffff', 'left', R.UI.font, INK, 6); R.UI.T(g, 'ゲームパッドでも遊べます', 396, 1000, 22, '#d8d0ff', 'left', R.UI.font, INK, 5); g.globalAlpha = 1;      // 右下のすみに置くと、城壁の上の人にかくれる
      if (P && R.Bar.low() < 860) { e = R.Scene ? R.Scene.drift('sky') : [0, 0]; g.save(); g.translate(Math.round(e[0]), Math.round(e[1])); P.draw(g, lead - P.MOON, 1 - 0.25 * ((R.Bar.low() > 800) + R.Bar.wide())); g.restore(); }      // メニューが城壁の近くまで届くとき（背の低い画面）と、横に広がるとき（横に持ったスマホ）は、そのぶん小さめに。城壁まで届くなら、出さない
      g.globalAlpha = a; strip(g); g.globalAlpha = 1;
    }
    g.restore();
  };
  R.Title = { open: function () { want = true; }, tick: tick, frame: frame, busy: function () { return full && c < MENU; }, at: function (v) { if (v !== undefined) { c = v; full = v < DONE; } return c; }, calm: function (v) { if (v !== undefined) { calm = v; if (P) P.calm(v); } return calm; }, lead: function (v) { if (v !== undefined) lead = v; return lead; } };      // at・calm・lead は確認用
  if (P) P.calm(calm);
})();
