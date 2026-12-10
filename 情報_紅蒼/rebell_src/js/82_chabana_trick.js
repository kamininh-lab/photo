// 第4章 第2話「茶花」のトリッキーな仕掛け（2026-12-10 の要望「第4章ステージ２をよりトリッキーなステージにしてほしい」）
//   ユーザーの答え（2026-12-10。4 つとも）: だまし・ひっかけの仕掛け / スイッチと仕組みの謎解き / あの子のいたずら / 操作のむずかしさを上げる
//   ここから下は、すべて私の解釈（種類・置き場所・数字・あの子のひとこと）:
//     だまし … にせの足場 FAKE（乗ると、すぐ抜ける。葉が黄色い）/ 見えない足場 GHOST（近づくと、きらめく。上に宝箱）/ びっくり箱 MIMIC（宝箱そっくり。錠が赤い花。叩けば見破れる）
//              切れるつる FRAY（あの子が切れ目を入れた。長くつかまっていると切れる）/ 突風 WIND（崖の上。宙にいると大きく流される。ダッシュは流されない）
//     謎解き … 島の門 GATE（灯りの順に、石の上で ↓。森の入口をふさぐ）/ 太鼓のスイッチ TIMED（叩くと、しばらくだけ入り江に足場が出る）
//              鐘のスイッチ COLOR（叩くたびに、赤い足場と青い足場が入れかわる。崖の上の宝箱へ）
//     いたずら … ヤシの実ころがし（町）/ つるの輪の罠 SNARE（はね上げて、うしろへ飛ばす）/ 大ガジュマルの上から木の実を投げる
//     むずかしさ … 上下にゆれる岩 BOB・回る足場 WHEEL（崖の切れ目）
//   足場はどれも、G.plats に足した自前の板（gone = いまは乗れない）。動く板は、ここで主人公を一緒に運ぶ。
//   呼ぶ所: R.Chabana.start / update / draw / npc（82_chabana.js）、叩いたとき = 50_game.js の openChests、つるの切れ目 = 82_chabana_vine.js。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, I = R.input, PI = Math.PI;
  var GATE = { x: 6905, stones: [6800, 6832, 6864], n: 4 };
  var TIMED = { sw: [9996, GY - 24], time: 240, plats: [[10106, 176, 30], [10156, 170, 30], [10206, 176, 30]] };
  var COLOR = { bells: [[5124, 44], [5174, 2], [5226, -40]], red: [[5092, 74, 36], [5190, 12, 36]], blue: [[5140, 44, 36], [5244, -20, 62]] };
  var GHOST = [[2452, 84, 30], [2502, 52, 30], [2556, 22, 44]];
  var FAKE = [[3556, 58, 40, 'town'], [7622, 112, 40, 'branch'], [8196, -34, 46, 'branch']];
  var BOB = [[5545, 96, 36, 16, 140, 0], [5598, 84, 36, 16, 140, 70]];      // [x, y, 幅, ゆれ幅, 周期, ずれ]
  var WHEEL = { cx: 6235, cy: 106, r: 40, n: 3, w: 30, per: 240 };
  var WIND = { x0: 5660, x1: 6140, y: 80, per: 260, warn: 40, blow: 150 };      // 周期のうち、0〜warn が前ぶれ、warn〜blow が突風
  var SNARE = [4640, 5830, 9650];
  var MIMIC = [[2372, 116], [3700, 92], [5340, GY]];
  var FRAY = { 6: 1, 8: 1, 10: 1, 12: 1 }, SNAP = 160, FRAY_WARN = 100;      // 切れ目の入ったつる（82_chabana_vine.js の SWING の番号）
  var ROOF3 = [2130, 2430, 116];      // ヤシの実ころがしの屋根
  var PERCH = [8622, -150];      // 大ガジュマルで、あの子が木の実を投げる枝

  function ks() { return R.Chabana.st().k; }
  function start(fromCheckpoint, old) {
    var Z = R.Chabana.st(), keep = fromCheckpoint && old ? old : null, rx = fromCheckpoint && G.respawn ? G.respawn.x : 0, i, K, seq = [];
    for (i = 0; i < GATE.n; i++) { var s; do { s = Math.random() * 3 | 0; } while (i && s === seq[i - 1]); seq.push(s); }
    K = Z.k = {
      gate: { seq: keep ? keep.gate.seq : seq, k: 0, open: (keep && keep.gate.open) || rx > GATE.x ? 60 : 0, bad: 0, lit: -1, litT: 0 },
      timed: 0, col: 0, colCd: 0, bellT: [0, 0, 0], swT: 0,
      snare: SNARE.map(function (x, n) { return keep ? keep.snare[n] : 0; }), mimic: MIMIC.map(function (q, n) { return keep ? keep.mimic[n] : 0; }),
      fray: {}, cut: {}, rollers: [], nuts: [],
      pA: keep ? keep.pA : 0, pD: keep ? keep.pD : 0, hi: null, windT: 0,
      plats: {}
    };
    function add(list, tag, extra) { K.plats[tag] = list.map(function (q) { var o = { x: q[0], y: q[1], w: q[2], py: q[1], gone: false, trick: tag, t: 0, kind: q[3] }; if (extra) extra(o, q); G.plats.push(o); return o; }); }
    add(GHOST, 'ghost'); add(FAKE, 'fake');
    add(BOB, 'bob', function (o, q) { o.y0 = q[1]; o.amp = q[3]; o.per = q[4]; o.ph = q[5]; });
    add([0, 1, 2].slice(0, WHEEL.n).map(function () { return [WHEEL.cx, WHEEL.cy, WHEEL.w]; }), 'wheel');
    add(TIMED.plats, 'timed', function (o) { o.gone = true; });
    add(COLOR.red, 'red'); add(COLOR.blue, 'blue', function (o) { o.gone = true; });
    if (K.pA === 1) K.pA = 0; if (K.pD === 1) K.pD = 0;
    moveDyn(K, null);
  }
  function say(x, y, str) { R.GX.text(x, y, str, '#ff9ab0', true); }
  function onTop(p, o) { return p.ground && !(p.drop > 0) && Math.abs(p.y - o.y) < 1.6 && p.x + p.w / 2 > o.x && p.x - p.w / 2 < o.x + o.w; }
  // 動く板（ゆれる岩・回る足場）: 位置を進めて、乗っていれば一緒に運ぶ
  function moveDyn(K, p) {
    var i, o, nx, ny, a;
    function put(o, nx, ny) { var ox = o.x, oy = o.y, ride = p && onTop(p, o); o.py = oy; o.x = nx; o.y = ny; if (ride) { p.x += nx - ox; p.y = ny; } }
    for (i = 0; i < K.plats.bob.length; i++) { o = K.plats.bob[i]; put(o, o.x, o.y0 + o.amp * Math.sin((G.time + o.ph) / o.per * PI * 2)); }
    for (i = 0; i < K.plats.wheel.length; i++) { o = K.plats.wheel[i]; a = G.time / WHEEL.per * PI * 2 + i * PI * 2 / WHEEL.n; put(o, WHEEL.cx + Math.cos(a) * WHEEL.r - WHEEL.w / 2, WHEEL.cy + Math.sin(a) * WHEEL.r); }
  }
  function windPhase() { return G.time % WIND.per; }
  function blowing() { var ph = windPhase(); return ph >= WIND.warn && ph < WIND.blow; }

  // ---- 叩いた（斬撃・飛び道具・鎖鎌。50_game.js の openChests から）----
  function hit(hb) {
    var K = ks(), i, q, X = R.GX; if (!K || G.state !== 'play') return;
    if (K.swT <= 0 && R.overlap(hb, { x: TIMED.sw[0] - 10, y: TIMED.sw[1] - 12, w: 20, h: 24 })) {
      K.swT = 20; K.timed = TIMED.time; K.plats.timed.forEach(function (o) { o.gone = false; });
      R.snd('switch'); X.fx({ type: 'ring', x: TIMED.sw[0], y: TIMED.sw[1], life: 16, r: 26, col: '#7af3ff' }); X.shake(2);
      R.Chabana.hint('timed', '太鼓が鳴った！ ― 音が止むまでだけ、入り江に足場が出る。急げ！', '#7af3ff');
    }
    if (K.colCd <= 0) for (i = 0; i < COLOR.bells.length; i++) {
      q = COLOR.bells[i];
      if (R.overlap(hb, { x: q[0] - 9, y: q[1] - 10, w: 18, h: 20 })) {
        K.colCd = 26; K.col = 1 - K.col; K.bellT[i] = 16;
        K.plats.red.forEach(function (o) { o.gone = K.col === 1; }); K.plats.blue.forEach(function (o) { o.gone = K.col === 0; });
        R.snd('select'); X.fx({ type: 'ring', x: q[0], y: q[1], life: 14, r: 22, col: K.col ? '#7ab8ff' : '#ff7a8a' });
        R.Chabana.hint('color', '鐘を叩くと、赤い足場と青い足場が入れかわる ― 跳んでから叩け', '#ffd0d6');
        break;
      }
    }
    for (i = 0; i < MIMIC.length; i++) if (!K.mimic[i]) {      // びっくり箱: 先に叩けば、見破れる
      q = MIMIC[i];
      if (R.overlap(hb, { x: q[0] - 12, y: q[1] - 20, w: 24, h: 20 })) {
        K.mimic[i] = 2; R.snd('hit'); X.burst(q[0], q[1] - 10, 10, ['#e8283c', '#ffd36a', '#ffffff'], 2.4, 18, 0.1);
        X.dropItem('crystal', q[0] - 8, q[1] - 16); X.dropItem('crystal', q[0] + 8, q[1] - 16); X.dropItem('crystal', q[0], q[1] - 22);
        X.styleAdd(6, 'SEEN THROUGH'); X.toast('びっくり箱を、見破った！', '#ffe9a8');
      }
    }
  }

  function update(X) {
    var K = ks(), p = G.pl, V = R.ChabVine ? R.ChabVine.st() : null, i, q, o, c;
    if (!K) return;
    moveDyn(K, p);
    if (K.swT > 0) K.swT--; if (K.colCd > 0) K.colCd--; for (i = 0; i < 3; i++) if (K.bellT[i] > 0) K.bellT[i]--;
    // ---- にせの足場: 乗ると、すぐ抜ける ----
    for (i = 0; i < K.plats.fake.length; i++) {
      o = K.plats.fake[i];
      if (o.gone) { if (--o.t <= 0) { o.gone = false; o.t = 0; } continue; }
      if (onTop(p, o)) { if (++o.t > 4) { o.gone = true; o.t = 170; R.snd('land'); X.burst(o.x + o.w / 2, o.y + 2, 12, ['#d8c860', '#8a6a44', '#b8a040'], 2.2, 20, 0.12); R.Chabana.hint('fake', 'にせの足場だ！ ― 葉の黄色い枝・色のあせた板は、乗ると抜ける', '#ffe9a8'); } }
      else o.t = 0;
    }
    // ---- 太鼓のスイッチ: 時間が切れると、足場が消える ----
    if (K.timed > 0) {
      K.timed--;
      if (K.timed % (K.timed < 70 ? 8 : 20) === 0 && Math.abs(p.x - 10130) < 320) R.snd('select');
      if (K.timed === 0) { K.plats.timed.forEach(function (o) { o.gone = true; X.burst(o.x + o.w / 2, o.y, 6, ['#7af3ff', '#ffffff'], 1.6, 14); }); R.snd('deny'); }
    }
    // ---- 島の門 ----
    var Gt = K.gate;
    if (Gt.open) { if (Gt.open < 60) Gt.open++; }
    else {
      if (p.x > GATE.x - 8) { p.x = GATE.x - 8; if (p.vx > 0) p.vx = 0; }
      if (p.x > 6730 && p.x < 6790) R.Chabana.hint('gate', '島の門 ― 門の灯りがともる順に、石の上で ↓ を押せ', '#ffe9a8');
      if (Gt.bad > 0) Gt.bad--;
      if (Gt.litT > 0) Gt.litT--;
      if (I.hit.down && p.ground && p.y >= GY - 1 && p.st === 'free' && !Gt.bad) for (i = 0; i < 3; i++) if (Math.abs(p.x - GATE.stones[i]) < 12) {
        Gt.lit = i; Gt.litT = 16;
        if (i === Gt.seq[Gt.k]) {
          Gt.k++; R.snd('select'); X.fx({ type: 'ring', x: GATE.stones[i], y: GY - 2, life: 12, r: 16, col: '#ffe04a', flat: true });
          if (Gt.k >= GATE.n) { Gt.open = 1; R.snd('checkpoint'); X.shake(4); X.burst(GATE.x, GY - 40, 26, ['#8ad86a', '#ffe9a8', '#3a8a48'], 3, 30, 0.1); X.toast('島の門が、開いた！', '#a8ffb0'); X.styleAdd(10, 'GATE OPEN'); }
        } else {
          Gt.k = 0; Gt.bad = 50; R.snd('deny'); X.toast('順番がちがう…… 木の実が落ちてきた！', '#ff9ab0');
          K.nuts.push({ x: p.x, y: p.y - 150, vx: 0, vy: 1, drop: true });
        }
        break;
      }
    }
    // ---- 突風（崖の上）----
    var inWind = p.x > WIND.x0 && p.x < WIND.x1 && p.y < WIND.y, ph = windPhase();
    if (ph === 0 && Math.abs(p.x - (WIND.x0 + WIND.x1) / 2) < 420) R.snd('gust');
    if (inWind) {
      R.Chabana.hint('wind', '崖の上は、海からの突風 ― 草がゆれたら、ふんばれ（宙にいると流される。ダッシュは流されない）', '#bfeaf4');
      if (blowing() && p.st !== 'dash' && !(V && V.on) && G.state === 'play' && !G.cross) { p.x -= p.ground ? 0.7 : 1.5; if (!p.ground && G.t % 4 === 0) X.part(p.x + 8, p.y - 16, -3, 0, 10, '#ffffff', 1); }
    }
    // ---- つるの輪の罠 ----
    for (i = 0; i < SNARE.length; i++) {
      if (K.snare[i]) { if (K.snare[i] < 40) K.snare[i]++; continue; }
      if (p.ground && p.y >= GY - 1 && Math.abs(p.x - SNARE[i]) < 8 && (p.st === 'free' || p.st === 'attack') && !G.amb) {
        K.snare[i] = 1; p.st = 'free'; p.atk = null; p.y -= 2; p.vy = -9.2; p.vx = -3.4; p.ground = false; p.coyote = 0; p.jumps = 1; p.rose = true; p.kickT = 30; p.wallDir = 0; p.flipT = 20; p.hurtFaceT = 40;
        R.snd('whoosh'); X.burst(SNARE[i], GY - 4, 10, ['#8ad86a', '#3a8a48', '#ffffff'], 2.4, 18, 0.1); X.shake(3);
        say(SNARE[i] + 30, GY - 60, 'ひっかかった！'); R.Chabana.hint('snare', 'つるの輪の罠だ！ ― はね上げられた。地面の輪と、赤い花びらに気をつけろ', '#ff9ab0');
      }
    }
    // ---- びっくり箱 ----
    for (i = 0; i < MIMIC.length; i++) {
      q = MIMIC[i]; if (K.mimic[i] === 1 || K.mimic[i] === 2) { continue; }
      if (Math.abs(p.x - q[0]) < 11 && Math.abs(p.y - q[1]) < 22 && G.state === 'play') {
        K.mimic[i] = 1; c = p.x < q[0] ? -1 : 1; R.snd('hit_heavy'); X.shake(4);
        X.burst(q[0], q[1] - 12, 12, ['#e8283c', '#ffd36a', '#ffffff'], 2.6, 18, 0.1);
        if (!X.hurtPlayer(6, c, false)) { p.vx = c * 4; p.vy = -4; p.ground = false; p.kickT = 14; }
        say(q[0], q[1] - 44, 'べーっ！'); R.Chabana.hint('mimic', 'びっくり箱だ！ ― 錠が赤い花の箱は、にせもの。先に叩けば見破れる', '#ff9ab0');
      }
    }
    // ---- 切れるつる ----
    if (V) {
      for (i in K.cut) if (K.cut[i] > 0) K.cut[i]--;
      o = V.on;
      if (o && o.type === 's' && FRAY[o.i]) {
        K.fray[o.i] = (K.fray[o.i] || 0) + 1;
        if (K.fray[o.i] === FRAY_WARN) { R.snd('lock'); R.Chabana.hint('fray', 'つるが、きしんでいる！ ― 切れ目の入ったつるは、長くはもたない', '#ff9ab0'); }
        if (K.fray[o.i] >= SNAP) {
          q = R.ChabVine.SWING[o.i]; K.cut[o.i] = 280; K.fray[o.i] = 0; V.on = null; V.cd = 30; V.last = o.i; V.lastT = 60; p.vy = 0.5; p.jumps = 1;
          R.snd('hit'); X.burst(p.x, p.y - 30, 10, ['#8ad86a', '#6a4a2c', '#ffffff'], 2.2, 18, 0.1); X.toast('つるが切れた！ ― あの子が、切れ目を入れていた', '#ff9ab0');
        }
      } else for (i in K.fray) if (K.fray[i] > 0) K.fray[i] = Math.max(0, K.fray[i] - 2);
    }
    // ---- あの子のいたずら 1: 町で、ヤシの実をころがす ----
    if (!K.pA && p.x > 2230 && p.x < 2400 && G.state === 'play') { var up = p.y < 150; K.pA = 1; K.hi = { x: up ? 2424 : 2466, y: up ? 116 : GY, t: 0, kind: 'A', n: 0, up: up }; R.snd('dash'); say(K.hi.x, K.hi.y - 46, 'これでも、くらえっ！'); }
    if (K.hi && K.hi.kind === 'A') {
      var H = K.hi; H.t++;
      if (H.flee) { if (H.flee++ > 90) { K.hi = null; K.pA = 2; } }
      else {
        if (H.n < 5 && H.t % 52 === 30) { H.n++; var lane = p.y < 150; K.rollers.push({ x: H.x - 14, y: lane ? (H.up ? 116 : 60) : (H.up ? 116 : GY), vx: -2.7, vy: lane && !H.up ? -3 : 0, roof: lane, t: 0 }); R.snd('land'); }
        if ((H.n >= 5 && H.t % 52 === 20) || p.x > H.x - 30) { H.flee = 1; R.snd('dash'); say(H.x, H.y - 46, p.x > H.x - 30 ? 'わわっ、来た！' : 'べーっ！'); }
      }
    }
    for (i = K.rollers.length - 1; i >= 0; i--) {
      q = K.rollers[i]; q.t++; q.vy += 0.3; q.x += q.vx; q.y += q.vy;
      var fl = q.roof && q.x > ROOF3[0] && q.x < ROOF3[1] + 6 && q.y <= ROOF3[2] + 8 ? ROOF3[2] : GY;
      if (q.y >= fl) { if (q.vy > 2.4) { q.vy = -q.vy * 0.4; if (Math.abs(q.x - p.x) < 260) R.snd('land'); } else q.vy = 0; q.y = fl; }
      if (Math.abs(q.x - p.x) < 11 && q.y - 5 > p.y - 30 && q.y - 5 < p.y + 2 && X.hurtPlayer(8, -1, false)) { X.burst(q.x, q.y - 5, 8, ['#8a6a44', '#ffe9a8', '#5a4028'], 2.4, 16, 0.1); K.rollers.splice(i, 1); continue; }
      if (q.x < 1840 || q.t > 400) { X.burst(q.x, q.y - 5, 6, ['#8a6a44', '#c8a878'], 2, 14, 0.1); K.rollers.splice(i, 1); }
    }
    // ---- あの子のいたずら 2: 大ガジュマルの上から、木の実を投げる ----
    if (!K.pD && p.x > 8250 && p.x < 8470 && p.y < 150 && G.state === 'play' && !G.amb) { K.pD = 1; K.hi = { x: PERCH[0], y: PERCH[1], t: 0, kind: 'D' }; say(p.x + 60, p.y - 70, '登ってこられるもんなら、来てみなよ！'); }
    if (K.hi && K.hi.kind === 'D') {
      H = K.hi; H.t++;
      if (H.flee) { if (H.flee++ > 90) { K.hi = null; K.pD = 2; } }
      else if ((p.y <= -168 && p.ground) || p.x > 8560) { H.flee = 1; R.snd('dash'); say(H.x, H.y - 46, 'うそっ、もう来た！？'); }
      else if (H.t % 84 === 40 && p.y > -150 && p.x < 8480) {
        var T = 56, gv = 0.16; K.nuts.push({ x: H.x - 8, y: H.y - 30, vx: (p.x - (H.x - 8)) / T, vy: ((p.y - 16) - (H.y - 30) - 0.5 * gv * T * T) / T, g: gv, t: 0 }); R.snd('whoosh');
      }
    }
    for (i = K.nuts.length - 1; i >= 0; i--) {
      q = K.nuts[i]; q.vy += q.g || 0.22; if (q.drop) q.vy = Math.min(q.vy, 5.5); q.x += q.vx; q.y += q.vy; q.t = (q.t || 0) + 1;
      if (Math.abs(q.x - p.x) < 10 && q.y > p.y - 34 && q.y < p.y - 2 && X.hurtPlayer(q.drop ? 5 : 7, q.vx < 0 ? -1 : 1, false)) { X.burst(q.x, q.y, 8, ['#8a6a44', '#ffe9a8', '#5a4028'], 2.4, 16, 0.1); K.nuts.splice(i, 1); continue; }
      if (q.y > GY || q.t > 260) { if (q.y > GY) X.burst(q.x, GY - 2, 6, ['#8a6a44', '#c8a878'], 2, 14, 0.1); K.nuts.splice(i, 1); }
    }
  }
  // つるが切れているか（82_chabana_vine.js が、つかまる前と描くときに聞く）。fray = きしみ具合 0〜1
  function cut(i) { var K = ks(); return !!(K && K.cut[i] > 0); }
  function frayed(i) { var K = ks(); return FRAY[i] ? (K ? Math.max(0.001, (K.fray[i] || 0) / SNAP) : 0.001) : 0; }
  // いたずら中の、あの子の立ち位置（82_chabana.js の npc から。82_chabana_boss.js の drawNpc が描く）
  function npc() {
    var K = ks(), H = K && K.hi; if (!H) return null;
    if (H.flee) return { x: H.x + H.flee * 3.6, y: H.y - Math.abs(Math.sin(H.flee * 0.16)) * 30 - H.flee * 0.5, face: 1, st: 'run', t: H.flee };
    return { x: H.x, y: H.y, face: G.pl.x < H.x ? -1 : 1, st: H.kind === 'A' ? (H.t % 52 > 22 && H.t % 52 < 40 ? 'speak' : 'tease') : (H.t % 84 > 30 && H.t % 84 < 50 ? 'speak' : 'tease'), t: G.t };
  }

  // ================= 絵 =================
  function rc(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function nut(g, x, y) { x = Math.round(x); y = Math.round(y); rc(g, x - 4, y - 4, 8, 8, '#6a4a28'); rc(g, x - 3, y - 5, 6, 10, '#6a4a28'); rc(g, x - 3, y - 4, 3, 2, '#a8845c'); rc(g, x - 1, y + 3, 3, 1, '#3a2814'); }
  function rock(g, x, y, w) { rc(g, x, y, w, 8, '#d8d0bc'); rc(g, x, y, w, 2, '#5cb85a'); rc(g, x, y, w, 1, '#8ad86a'); rc(g, x, y + 6, w, 2, '#8a8270'); rc(g, x + 4, y + 8, w - 8, 4, '#8a8270'); rc(g, x + 9, y + 12, w - 18, 3, '#6a6456'); }
  function draw(fg, cam) {
    var K = ks(), p = G.pl, i, q, o, x, y, k, t = G.t;
    if (!K) return;
    function vis(x0, m) { return x0 > cam - (m || 60) && x0 < cam + R.W + (m || 60); }
    // ゆれる岩・回る足場
    for (i = 0; i < K.plats.bob.length; i++) { o = K.plats.bob[i]; if (vis(o.x)) rock(fg, o.x - cam, o.y, o.w); }
    if (vis(WHEEL.cx, 120)) {
      x = WHEEL.cx - cam; rc(fg, x - 5, WHEEL.cy - 5, 10, 10, '#5a4028'); rc(fg, x - 3, WHEEL.cy - 3, 6, 6, '#c8a060');
      for (i = 0; i < K.plats.wheel.length; i++) {
        o = K.plats.wheel[i]; var px = o.x + o.w / 2 - cam, n = 10;
        for (k = 1; k < n; k++) rc(fg, x + (px - x) * k / n - 1, WHEEL.cy + (o.y - WHEEL.cy) * k / n - 1, 2, 2, k % 2 ? '#8a6a44' : '#6a4a2c');      // 輪の腕（丸太）
        rc(fg, o.x - cam, o.y, o.w, 6, '#9a7a50'); rc(fg, o.x - cam, o.y, o.w, 1, '#e0c088'); rc(fg, o.x - cam, o.y + 5, o.w, 1, '#5a4028'); for (k = 4; k < o.w - 2; k += 7) rc(fg, o.x - cam + k, o.y + 1, 1, 4, '#7a5a38');
      }
    }
    // にせの足場（葉が黄色い・板の色があせている。ときどき、かすかにゆれる）
    for (i = 0; i < K.plats.fake.length; i++) {
      o = K.plats.fake[i]; if (o.gone || !vis(o.x)) continue; x = o.x - cam + ((t + i * 40) % 130 < 6 ? ((t >> 1) % 2 ? 1 : -1) : 0); y = o.y + (o.t > 0 ? 1 : 0);
      if (o.kind === 'town') { rc(fg, x, y, o.w, 5, '#a89468'); rc(fg, x, y, o.w, 1, '#d8c8a0'); rc(fg, x, y + 4, o.w, 1, '#6a5a40'); for (k = 3; k < o.w - 2; k += 7) rc(fg, x + k, y + 1, 1, 3, '#8a7650'); rc(fg, x + 2, y + 5, 2, 5, '#8a7650'); }
      else { rc(fg, x, y, o.w, 6, '#7a5a34'); rc(fg, x, y, o.w, 1, '#a89060'); rc(fg, x, y + 5, o.w, 1, '#3a2814'); for (k = -4; k < o.w + 2; k += 9) { rc(fg, x + k, y - 5 - (k % 2 ? 2 : 0), 9, 4, k % 18 ? '#a8a040' : '#c8b850'); rc(fg, x + k + 2, y - 7 - (k % 2 ? 2 : 0), 5, 2, '#d8c860'); } }
    }
    // 見えない足場（近づくと、輪かくがきらめく）
    for (i = 0; i < K.plats.ghost.length; i++) {
      o = K.plats.ghost[i]; if (!vis(o.x)) continue; x = o.x - cam; var d = Math.abs(p.x - (o.x + o.w / 2)) + Math.abs(p.y - o.y) * 0.6, near = d < 90, on = onTop(p, o);
      if (on || near) { fg.globalAlpha = on ? 0.9 : 0.25 + 0.35 * (1 - d / 90); rc(fg, x, o.y, o.w, 1, '#ffffff'); rc(fg, x, o.y + 4, o.w, 1, '#bfeaf4'); rc(fg, x, o.y, 1, 5, '#ffffff'); rc(fg, x + o.w - 1, o.y, 1, 5, '#ffffff'); fg.globalAlpha = 1; }
      k = (t + i * 23) % 70; if (k < 8) { var sx = x + ((t / 70 | 0) * 13 + i * 7) % o.w; rc(fg, sx, o.y - 1, 1, 3, '#ffffff'); rc(fg, sx - 1, o.y, 3, 1, '#ffffff'); }
    }
    // 太鼓のスイッチと、時間で消える足場
    if (vis(TIMED.sw[0], 300)) {
      x = TIMED.sw[0] - cam; y = TIMED.sw[1] + (K.swT > 10 ? 1 : 0);
      rc(fg, x - 2, y + 10, 4, GY - y - 10, '#7a5a38'); rc(fg, x - 9, y - 11, 18, 22, '#a8323c'); rc(fg, x - 9, y - 11, 18, 2, '#f4e8c8'); rc(fg, x - 9, y + 9, 18, 2, '#f4e8c8'); rc(fg, x - 7, y - 7, 14, 14, '#f4e8c8'); rc(fg, x - 3, y - 3, 6, 6, K.timed > 0 ? '#7af3ff' : '#e8283c');
      if (!K.timed && (t >> 4) % 2) { rc(fg, x - 1, y - 24, 2, 6, '#ffe9a8'); rc(fg, x - 1, y - 16, 2, 2, '#ffe9a8'); }
      for (i = 0; i < K.plats.timed.length; i++) {
        o = K.plats.timed[i]; x = o.x - cam;
        if (o.gone) { fg.globalAlpha = 0.35; for (k = 0; k < o.w; k += 4) rc(fg, x + k, o.y, 2, 1, '#7af3ff'); fg.globalAlpha = 1; }
        else if (K.timed > 60 || (t >> 2) % 2) { rc(fg, x, o.y, o.w, 6, '#3aa8c8'); rc(fg, x, o.y, o.w, 2, '#bff8ff'); rc(fg, x, o.y + 5, o.w, 1, '#1a6a8a'); }
      }
      if (K.timed > 0) { rc(fg, TIMED.sw[0] - cam - 16, TIMED.sw[1] - 20, 32, 3, '#1a2a3a'); rc(fg, TIMED.sw[0] - cam - 15, TIMED.sw[1] - 19, Math.round(30 * K.timed / TIMED.time), 1, K.timed < 70 ? '#ff7a8a' : '#7af3ff'); }
    }
    // 鐘のスイッチと、赤・青の足場
    if (vis(5170, 300)) {
      for (i = 0; i < K.plats.red.length; i++) cplat(fg, K.plats.red[i], cam, '#e04858', '#ffb0b8', '#8a1a2a');
      for (i = 0; i < K.plats.blue.length; i++) cplat(fg, K.plats.blue[i], cam, '#4878e0', '#b0d0ff', '#1a2a8a');
      for (i = 0; i < COLOR.bells.length; i++) {
        q = COLOR.bells[i]; x = q[0] - cam + (K.bellT[i] > 0 ? ((t >> 1) % 2 ? 2 : -2) : 0); y = q[1];
        rc(fg, q[0] - cam, y - 22, 1, 12, '#3a8a48'); rc(fg, x - 5, y - 10, 10, 3, '#c8a040'); rc(fg, x - 7, y - 7, 14, 12, '#e8c050'); rc(fg, x - 7, y - 7, 3, 12, '#fff0a0'); rc(fg, x - 8, y + 5, 16, 3, '#a88028'); rc(fg, x - 1, y + 8, 3, 3, K.col ? '#4878e0' : '#e04858');
      }
    }
    // 島の門（イバラとつるの門）と、3 つの石・灯り
    if (vis(GATE.x, 260)) {
      var Gt = K.gate, SYM = ['#e8283c', '#f4f0e4', '#ffd36a'], op = Gt.open / 60;
      x = GATE.x - cam;
      rc(fg, x - 16, -340, 6, GY + 340, '#5a4430'); rc(fg, x + 12, -340, 6, GY + 340, '#5a4430'); rc(fg, x - 16, -340, 2, GY + 340, '#7a6046');
      if (op < 1) { fg.save(); fg.beginPath(); fg.rect(x - 10, -340, 22, (GY + 340) * (1 - op)); fg.clip(); for (y = -340; y < GY; y += 10) { rc(fg, x - 10, y, 22, 10, (y / 10 | 0) % 2 ? '#3a2434' : '#4a2e44'); rc(fg, x - 10 + ((y / 10 | 0) % 2 ? 2 : 10), y + 2, 8, 2, '#7a4a68'); rc(fg, x - 4 + ((y / 10 | 0) % 3) * 4, y + 6, 2, 3, '#f4e0ec'); rc(fg, x - 10, y + 9, 22, 1, '#2a6a3a'); } fg.restore(); }
      // 灯り（門の上の板に、3 つの印。光る順が答え）
      rc(fg, x - 38, GY - 96, 60, 20, '#5a4028'); rc(fg, x - 36, GY - 94, 56, 16, '#2a2018');
      var cyc = GATE.n * 30 + 70, u = t % cyc, li = u < GATE.n * 30 && u % 30 < 21 ? Gt.seq[u / 30 | 0] : -1; if (Gt.open) li = (t >> 3) % 3; if (Gt.bad) li = -1;
      for (i = 0; i < 3; i++) { sym(fg, x - 26 + i * 18, GY - 86, i, li === i ? SYM[i] : '#5a5048'); if (li === i) { fg.globalAlpha = 0.3; rc(fg, x - 33 + i * 18, GY - 93, 14, 14, SYM[i]); fg.globalAlpha = 1; } }
      if (!Gt.open) for (i = 0; i < GATE.n; i++) rc(fg, x - 30 + i * 12, GY - 74, 8, 2, i < Gt.k ? '#ffe04a' : '#3a3028');      // どこまで合っているか
      for (i = 0; i < 3; i++) {
        var sx2 = GATE.stones[i] - cam, lit = Gt.lit === i && Gt.litT > 0;
        rc(fg, sx2 - 11, GY - 4 + (lit ? 1 : 0), 22, 4, '#b8ae98'); rc(fg, sx2 - 11, GY - 4 + (lit ? 1 : 0), 22, 1, '#f0ead8'); rc(fg, sx2 - 9, GY - 5 + (lit ? 1 : 0), 18, 1, '#d8d0bc');
        sym(fg, sx2, GY - 16 + Math.round(Math.sin(t * 0.08 + i) * 1.5), i, Gt.bad ? '#8a8270' : SYM[i]);
        if (!Gt.open && Math.abs(p.x - GATE.stones[i]) < 12 && p.ground && (t >> 3) % 2) { rc(fg, sx2 - 1, GY - 34, 2, 6, '#ffffff'); rc(fg, sx2 - 3, GY - 30, 6, 2, '#ffffff'); }      // 「↓」
      }
    }
    // 突風（崖の上）
    if (vis((WIND.x0 + WIND.x1) / 2, 330)) {
      var ph = windPhase(), bl = blowing(), wn = ph < WIND.warn;
      for (x = WIND.x0; x < WIND.x1; x += 22) { k = bl ? -3 : wn ? ((t >> 2) % 2 ? -1 : 1) : 0; rc(fg, x - cam + k, 72, 1, 4, '#8ad86a'); rc(fg, x - cam + 6 + k * 1.5, 71, 1, 5, '#5cb85a'); }      // 草がゆれる（前ぶれ）
      if (bl || wn) { fg.globalAlpha = bl ? 0.7 : 0.3; for (i = 0; i < (bl ? 16 : 5); i++) { var wx = WIND.x1 - ((t * (bl ? 7 : 3) + i * 97) % (WIND.x1 - WIND.x0)), wy = -40 + (i * 37) % 110; rc(fg, wx - cam, wy, 14 + (i % 3) * 6, 1, '#ffffff'); if (i % 4 === 0) rc(fg, wx - cam + 20, wy + 3, 3, 2, '#8ad86a'); } fg.globalAlpha = 1; }
    }
    // つるの輪の罠
    for (i = 0; i < SNARE.length; i++) {
      if (!vis(SNARE[i])) continue; x = SNARE[i] - cam;
      if (!K.snare[i]) { rc(fg, x - 7, GY - 2, 14, 1, '#7aa850'); rc(fg, x - 8, GY - 1, 2, 1, '#3a8a48'); rc(fg, x + 6, GY - 1, 2, 1, '#3a8a48'); rc(fg, x - 3, GY - 3, 6, 1, '#a8c870'); rc(fg, x + 9, GY - 2, 2, 2, '#e8283c'); rc(fg, x - 12, GY - 1, 2, 1, '#ff6a7a'); }
      else { k = Math.min(1, K.snare[i] / 12); rc(fg, x + 16, GY - 46 * k, 2, 46 * k, '#6a4a2c'); for (y = 0; y < 30 * k; y += 2) rc(fg, x + 16 - y * 0.4, GY - 46 * k + y, 2, 2, '#a8c870'); rc(fg, x + 2, GY - 46 * k + 28 * k, 6, 5, '#7aa850'); }
    }
    // びっくり箱
    var CH = R.SPR && R.SPR.items && R.SPR.items.chest;
    for (i = 0; i < MIMIC.length; i++) {
      q = MIMIC[i]; if (!vis(q[0])) continue; x = Math.round(q[0] - cam); y = q[1];
      if (!K.mimic[i]) {
        k = (t + i * 50) % 160 < 8 ? ((t >> 1) % 2 ? 1 : -1) : 0;      // ときどき、かたっと動く
        if (CH && CH[0]) fg.drawImage(CH[0], x - 13 + k, y - 22); else { rc(fg, x - 12 + k, y - 16, 24, 16, '#8a5a2a'); rc(fg, x - 12 + k, y - 16, 24, 3, '#e8c050'); }
        rc(fg, x - 2 + k, y - 12, 5, 5, '#e8283c'); rc(fg, x + k, y - 10, 1, 1, '#ffd36a'); rc(fg, x - 3 + k, y - 10, 1, 1, '#ff6a7a'); rc(fg, x + 3 + k, y - 10, 1, 1, '#ff6a7a');      // 錠が、赤い花
      } else {
        if (CH && CH[1]) fg.drawImage(CH[1], x - 13, y - 22); else rc(fg, x - 12, y - 10, 24, 10, '#8a5a2a');
        if (K.mimic[i] === 1) { for (k = 0; k < 14; k += 3) rc(fg, x - 2 + (k % 2 ? 2 : -1), y - 14 - k, 4, 2, '#c8c8d0'); rc(fg, x - 6, y - 38, 12, 10, '#e8283c'); rc(fg, x - 6, y - 38, 12, 2, '#ff7a8a'); rc(fg, x - 8, y - 34, 3, 5, '#e8283c'); }      // ばねと、赤いグローブ
      }
    }
    // ころがるヤシの実・投げた木の実
    for (i = 0; i < K.rollers.length; i++) { q = K.rollers[i]; if (vis(q.x)) { nut(fg, q.x - cam, q.y - 5); rc(fg, q.x - cam + ((q.t >> 2) % 2 ? -3 : 1), q.y - 8 + ((q.t >> 2) % 4 > 1 ? 4 : 0), 2, 2, '#3a2814'); } }
    for (i = 0; i < K.nuts.length; i++) { q = K.nuts[i]; if (vis(q.x)) nut(fg, q.x - cam, q.y); }
  }
  function cplat(g, o, cam, c0, c1, c2) {
    var x = o.x - cam, k;
    if (o.gone) { g.globalAlpha = 0.45; for (k = 0; k < o.w; k += 4) { rc(g, x + k, o.y, 2, 1, c0); rc(g, x + k, o.y + 5, 2, 1, c0); } rc(g, x, o.y, 1, 6, c0); rc(g, x + o.w - 1, o.y, 1, 6, c0); g.globalAlpha = 1; }
    else { rc(g, x, o.y, o.w, 6, c0); rc(g, x, o.y, o.w, 2, c1); rc(g, x, o.y + 5, o.w, 1, c2); }
  }
  function sym(g, x, y, i, col) {      // 3 つの印: 0 = 花 / 1 = 貝 / 2 = 星
    x = Math.round(x); y = Math.round(y);
    if (i === 0) { rc(g, x - 1, y - 4, 3, 9, col); rc(g, x - 4, y - 1, 9, 3, col); rc(g, x - 3, y - 3, 7, 7, col); rc(g, x, y, 1, 1, '#2a2018'); }
    else if (i === 1) { rc(g, x - 4, y - 2, 9, 5, col); rc(g, x - 3, y - 4, 7, 2, col); rc(g, x - 2, y + 3, 5, 2, col); rc(g, x - 2, y - 3, 1, 6, '#2a2018'); rc(g, x + 2, y - 3, 1, 6, '#2a2018'); }
    else { rc(g, x, y - 5, 1, 11, col); rc(g, x - 5, y, 11, 1, col); rc(g, x - 1, y - 2, 3, 5, col); rc(g, x - 2, y - 1, 5, 3, col); rc(g, x - 3, y - 3, 1, 1, col); rc(g, x + 3, y - 3, 1, 1, col); rc(g, x - 3, y + 3, 1, 1, col); rc(g, x + 3, y + 3, 1, 1, col); }
  }
  R.ChabTrick = { start: start, update: update, draw: draw, hit: hit, npc: npc, cut: cut, frayed: frayed, st: ks,
    GATE: GATE, TIMED: TIMED, COLOR: COLOR, GHOST: GHOST, FAKE: FAKE, WHEEL: WHEEL, WIND: WIND, SNARE: SNARE, MIMIC: MIMIC, FRAY: FRAY, blowing: blowing };
})();
