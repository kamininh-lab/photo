// 第4章 第2話「茶花」の迷路（2026-12-10 の要望「第4章ステージ２をさらに広大にして、迷路みたいにしてほしい」）
//   ユーザーの答え（2026-12-10）: 上下にも広い迷路 / 抜け方は 鍵と扉・あの子の手がかり・地図（ミニマップ）・ワープの抜け道（4 つとも）/ 広さは 1.5 倍くらい
//   ここから下は、すべて私の解釈（洞くつの形・鍵の置き場所・数字・石碑と大門の会話）:
//     地下に洞くつを 2 つ掘った: 町の地下のガマ（x 1480〜4140）と、森の地下の鍾乳洞（x 7040〜8420）。床は 3 段（上の段 y 300・下の段 420・いちばん下 500）。
//       入口は、道の穴（落ちる。中の登るつるで出られる）と、ワープの抜け道。地底の川に落ちると、流されて手前へ戻される。
//     岬の大門（x 9182）: 森を抜けた所をふさぐ。島の鍵 3 つ（花・貝・星）がそろうと開く。花の鍵 = 町の地下の奥、貝の鍵 = 森の地下の奥、星の鍵 = 大ガジュマルのこずえの上。
//       町の入口の石碑（会話 chabana_keys）が、鍵のありかを教える。
//     あの子の手がかり: 赤いハイビスカスの花びらが、鍵への道に落ちている。紫のブーゲンビリアの花びらは、あの子のいたずら（行き止まりで、天井の岩が落ちてくる）。
//     ワープの抜け道: 広場の井戸 ⇔ 町の地下（どちらからでも）/ 町の地下の祠 ⇔ 森の地下の祠（森の側から開ける）/ こずえのうろ ⇔ 大ガジュマルの根元のうろ（上から開ける）。
//     地図: HUD の右上の地図を、通った所だけ見える迷路の地図に（自分のまわりの横 2800 ドットぶん）。鍵・抜け道・大門の印つき。
//   地下があるので、ステージに deep（落ちて終わりになる高さ）を付けた。50_game.js は、deep のステージで城の奥（S.dun）と同じく「上下に重なった床」として扱う。
//   呼ぶ所: R.Chabana.start / update / draw / build（82_chabana.js）、カメラ = 50_game.js、地図 = 60_hud.js。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, I = R.input, PI = Math.PI;
  var S0 = (R.STAGES || []).filter(function (s) { return s.id === 'chabana'; })[0];
  if (!S0) return;
  var TOP = S0.top, CT = 216, BOT = 560, DEATH = 640, FL = 620;      // CT = 洞くつの天井の下面 / BOT = 地形の絵の下端 / FL = 床の下の端
  var U = 300, L = 420, D = 500, WP = 470;      // 床の 3 段と、地底の川の水面
  var CAVES = [{ id: 'A', name: '町の地下（ガマ）', x0: 1480, x1: 4220 }, { id: 'B', name: '森の鍾乳洞', x0: 7040, x1: 8420 }];
  var SHAFTS = [[1745, 1785], [4140, 4180], [7100, 7150], [7860, 7900]];      // 道の穴は、屋根の下に置かない（跳ぶと頭をぶつけて、こえられない）。森の入口の穴は、バネ（7040）の先      // 道の穴（落ちると洞くつへ）
  function F(x, y, w) { return [x, y, w, FL - y]; }
  var SOL = [
    [1480, CT, 20, FL - CT], [4200, CT, 20, FL - CT],      // 町の地下の両はしの壁
    F(1500, U, 410), F(1910, L, 790), F(2700, D, 110), F(2810, L, 610), [3420, U, 30, FL - U], F(3450, L, 150), F(3600, D, 100), F(3700, L, 150), F(3850, U, 350),
    [7040, CT, 20, FL - CT], [8400, CT, 20, FL - CT],      // 森の地下の両はしの壁
    F(7060, U, 260), F(7320, L, 260), F(7580, D, 180), F(7760, L, 380), F(8140, D, 120), F(8260, L, 140)
  ];
  var PLATS = [
    [1914, 360, 36], [2080, 360, 40], [2744, 438, 24], [2140, U, 260], [3300, 360, 40], [2960, U, 460], [3450, U, 280], [3800, 360, 50],      // 町の地下
    [7330, 360, 30], [7380, U, 140], [7630, 440, 26], [7700, 436, 26], [7796, 360, 36], [7840, U, 80],                                         // 森の地下
    [8170, -210, 70], [8040, -250, 120]                                                                                       // こずえ（星の鍵の枝）
  ];
  var POOLS = [[2700, 2810], [7580, 7760]];      // 地底の川
  var CLIMBS = [[1765, 188, U, 1], [4160, 188, U, 1], [7124, 188, U, -1], [7880, 188, U, 1], [3612, 418, D, -1], [8150, 418, D, -1]];      // 82_chabana_vine.js の登るつるに足す
  var SWINGS = [];      // ゆれるつる（地下には置かない。地底の川は、飛び石で渡る）
  var KEYS = [
    { id: 'flower', name: '花の鍵', x: 3660, y: D, col: '#ff4a5e', sym: 0 },
    { id: 'shell', name: '貝の鍵', x: 8210, y: D, col: '#f4f0e4', sym: 1 },
    { id: 'star', name: '星の鍵', x: 8070, y: -250, col: '#ffd36a', sym: 2 }
  ];
  var WARPS = [
    { id: 'w1', name: '井戸', a: [2617, GY], b: [2560, L], open: 'both', na: '広場の井戸', nb: '町の地下' },
    { id: 'w2', name: '祠', a: [3520, L], b: [7180, U], open: 'b', na: '町の地下の祠', nb: '森の地下の祠' },
    { id: 'w3', name: 'うろ', a: [8140, -250], b: [8440, GY], open: 'a', na: 'こずえのうろ', nb: '大ガジュマルの根元' }
  ];
  var DOOR = { x: 9182, w: 20, s: null };
  var PETALS = [      // [x, 床の y, 本物か]（本物 = 赤いハイビスカス / にせ = 紫のブーゲンビリア）
    [1730, GY, 1], [1790, U, 1], [1850, U, 1], [1880, U, 1], [1990, L, 1], [2280, L, 1], [2620, L, 1], [2870, L, 1], [3200, L, 1], [3316, 360, 1], [3380, U, 1], [3600, U, 1], [3580, L, 1], [3640, D, 1],
    [1570, U, 0], [1540, U, 0], [2060, L, 0], [2096, 360, 0], [2170, U, 0],
    [7110, 140, 1], [7150, U, 1], [7250, U, 1], [7310, U, 1], [7400, L, 1], [7540, L, 1], [7800, L, 1], [7990, L, 1], [8100, L, 1], [8180, D, 1],
    [7400, U, 0], [7470, U, 0],
    [8262, -170, 1], [8200, -210, 1], [8110, -250, 1]
  ];
  var TRAPS = [[2140, 2400, U], [7380, 7520, U]];      // にせの花びらの行き止まり: 天井の岩が落ちてくる
  var TABLET = 1180;      // 町の入口の石碑
  var CW = 200, CH = 100, COLS = Math.ceil(S0.len / CW), ROWS = Math.ceil((BOT - TOP) / CH), MS = 6;      // 地図のます目と、縮めた絵の倍率

  // ---- ステージの表に足す（buildStages より前）----
  S0.deep = DEATH;
  S0.plats = S0.plats.concat(PLATS);
  S0.enemies = S0.enemies.concat([
    ['robot', 1840, U], ['robot', 2400, L], ['drone', 2550, 350], ['robot', 3150, L], ['drone', 3550, 360], ['robot', 3980, U],
    ['drone', 7450, 360], ['robot', 7950, L], ['drone', 8080, 370], ['robot', 8330, L]
  ]);
  S0.items = S0.items.concat([
    ['crystal', 1700, U - 16], ['crystal', 1800, U - 16], ['crystal', 2100, L - 16], ['crystal', 2200, L - 16], ['crystal', 2756, 400], ['crystal', 3000, L - 16], ['crystal', 3100, L - 16],
    ['crystal', 3050, U - 16], ['crystal', 3150, U - 16], ['crystal', 3250, U - 16], ['crystal', 3520, U - 16], ['crystal', 3620, U - 16], ['crystal', 3930, U - 16], ['crystal', 4100, U - 16], ['crystal', 3825, 344],
    ['crystal', 2200, U - 16], ['crystal', 2260, U - 16], ['crystal', 2320, U - 16], ['chest', 2380, U], ['potion', 2500, L - 16], ['potion', 3780, L - 16],
    ['crystal', 7160, U - 16], ['crystal', 7400, L - 16], ['crystal', 7500, L - 16], ['crystal', 7643, 400], ['crystal', 7713, 396], ['crystal', 7850, L - 16], ['crystal', 7950, L - 16], ['crystal', 8060, L - 16],
    ['crystal', 7420, U - 16], ['crystal', 7480, U - 16], ['crystal', 8290, L - 16], ['crystal', 8330, L - 16], ['chest', 8370, L], ['potion', 7300, L - 16], ['potion', 8060, L - 16],
    ['crystal', 8200, -226], ['crystal', 8100, -266]
  ]);
  S0.checkpoints = S0.checkpoints.concat([[2240, L], [7290, U]]);
  S0.story = S0.story.concat([{ x: 1250, key: 'chabana_keys' }]);      // 町の入口の石碑（65_talk.js）。待ち伏せは、地下では始まらない（50_game.js の deep）

  // ---- 1 回だけ: 当たりの地形を、洞くつのぶん掘る / つる・びっくり箱を足す ----
  function cut(segs, a, b) { var out = []; segs.forEach(function (q) { if (b <= q[0] || a >= q[1]) out.push(q); else { if (a > q[0]) out.push([q[0], a]); if (b < q[1]) out.push([b, q[1]]); } }); return out; }
  function init(S) {
    if (!S.mazeInit) {
      S.mazeInit = true;
      var n = S.ground.length, out = [], i;
      for (i = 0; i < S.solids.length; i++) {
        var s = S.solids[i];
        if (i >= n) { out.push(s); continue; }
        var segs = [[s.x, s.x + s.w]];
        CAVES.forEach(function (cv) { segs = cut(segs, cv.x0, cv.x1); });
        segs.forEach(function (q) { out.push({ x: q[0], y: GY, w: q[1] - q[0], h: s.h }); });
        CAVES.forEach(function (cv) {
          var a = Math.max(s.x, cv.x0), b = Math.min(s.x + s.w, cv.x1); if (b <= a) return;
          var ss = [[a, b]]; SHAFTS.forEach(function (sh) { ss = cut(ss, sh[0], sh[1]); });
          ss.forEach(function (q) { out.push({ x: q[0], y: GY, w: q[1] - q[0], h: CT - GY }); });      // 洞くつの天井（地面の厚さ 24）
        });
      }
      SOL.forEach(function (w) { out.push({ x: w[0], y: w[1], w: w[2], h: w[3] }); });
      DOOR.s = { x: DOOR.x, y: TOP, w: DOOR.w, h: GY - TOP }; out.push(DOOR.s);
      S.solids = out;
    }
    if (R.ChabVine && !R.ChabVine.mazeInit) { R.ChabVine.mazeInit = true; CLIMBS.forEach(function (q) { R.ChabVine.CLIMB.push(q); }); SWINGS.forEach(function (q) { R.ChabVine.SWING.push(q); }); }
    if (R.ChabTrick && !R.ChabTrick.mazeInit) { R.ChabTrick.mazeInit = true; R.ChabTrick.MIMIC.push([1525, U]); }      // にせの花びらの先の、びっくり箱
  }
  function st() { var Z = R.Chabana.st(); return Z.m; }
  function start(fromCheckpoint, old) {
    var Z = R.Chabana.st(), keep = fromCheckpoint && old ? old : null;
    Z.m = {
      keys: keep ? keep.keys : {}, warp: keep ? keep.warp : {}, seen: keep ? keep.seen : [], door: keep ? keep.door : 0, trap: keep ? keep.trap : {},
      stones: [], safe: null, wcd: 0, doorT: 0, near: null, flash: 0, veil: G.pl.y > 214 ? 0 : 1
    };
    setDoor(Z.m.door > 0);
    var p = G.pl;
    if (p.y > 214) G.cam.y = camT(p);
  }
  function setDoor(open) { if (DOOR.s) { DOOR.s.y = open ? -99999 : TOP; } }
  function keyN() { var Z = st(), n = 0; KEYS.forEach(function (k) { if (Z && Z.keys[k.id]) n++; }); return n; }
  function under(p) { return p.y > 214; }
  // カメラの高さ（50_game.js から）: 地下にいる間は下へ、地上では いままでどおり上へ
  function camT(p) { return under(p) ? clamp(160 - p.y, -(BOT - R.H), 0) : clamp(104 - p.y, 0, -TOP); }
  function caveAt(x, y) { if (y < 214) return null; for (var i = 0; i < CAVES.length; i++) if (x >= CAVES[i].x0 && x <= CAVES[i].x1) return CAVES[i]; return null; }
  function areaName(x, y) {
    var cv = caveAt(x, y); if (cv) return cv.name;
    if (y < -120) return '大ガジュマルのこずえ';
    return x < 1300 ? '港のはずれ' : x < 4230 ? (y < 150 ? '茶花の屋根の上' : '茶花の町') : x < 7000 ? (y < 150 ? '崖の上' : '崖と浜') : x < 9190 ? 'ガジュマルの森' : x < 11000 ? '岬の崖' : '岬の白い浜';
  }
  function mark(x, y) {
    var Z = st(), cx = Math.floor(x / CW), cy = Math.floor((y - 16 - TOP) / CH), jm = y > 214 ? cy + 1 : Math.min(cy + 1, Math.floor((CT - TOP) / CH)), i, j;      // 地上にいる間は、地下の段までは描かない
    for (i = cx - 2; i <= cx + 2; i++) for (j = cy - 1; j <= jm; j++) if (i >= 0 && i < COLS && j >= 0 && j < ROWS) Z.seen[j * COLS + i] = 1;
  }
  function seenAt(x, y) { var Z = st(), cx = Math.floor(x / CW), cy = Math.floor((y - TOP) / CH); return !!(Z && Z.seen[cy * COLS + cx]); }

  function update(X) {
    var Z = st(), p = G.pl, i, q, w;
    if (!Z) return;
    if (G.state !== 'play') { Z.veil = p.y > GY + 6 ? 0 : 1; return; }
    mark(p.x, p.y);
    Z.veil += ((p.y > GY + 6 ? 0 : 1) - Z.veil) * 0.2;      // 洞くつのふた（地下へ降りると消える。絵は draw）
    if (Z.wcd > 0) Z.wcd--; if (Z.flash > 0) Z.flash--;
    if (p.ground && under(p) && X.standAt(p.x - 10, p.y) && X.standAt(p.x + 10, p.y)) Z.safe = [p.x, p.y];
    // 地下に入った（はじめの 1 回だけ、案内）
    var cv = caveAt(p.x, p.y);
    if (cv && cv.id === 'A') R.Chabana.hint('caveA', '町の地下の洞くつ（ガマ）！ ― 右上の地図に、通った所が描かれていく', '#bfeaf4');
    if (cv && cv.id === 'B') R.Chabana.hint('caveB', '森の下の鍾乳洞 ― 地底の川に落ちると、流されて戻される', '#bfeaf4');
    // 地底の川
    for (i = 0; i < POOLS.length; i++) {
      q = POOLS[i];
      if (p.x > q[0] && p.x < q[1] && p.y > WP + 8) {
        var c = p.chars[p.who], to = Z.safe || [q[0] - 30, L];
        X.burst(p.x, WP, 16, ['#a8f4ec', '#ffffff', '#3ab0d0'], 3, 24, 0.12);
        c.hp = Math.max(1, c.hp - 10); p.hurtFlash = 8; p.hurtFaceT = 50; if (G.stg) { G.stg.dmg += 10; G.stg.hurts++; }
        p.x = to[0]; p.y = to[1]; p.vx = 0; p.vy = 0; p.ground = true; p.inv = 90; p.flipT = 0; p.jumps = 0; p.airDashed = 0; p.kusari = null; if (!G.cross) p.st = 'free';
        var V = R.ChabVine && R.ChabVine.st(); if (V) V.on = null;
        X.text(p.x, p.y - 40, '-10', '#7ad8ff'); X.toast('地底の川に流された…… 手前へ戻った', '#7ad8ff'); R.snd('hurt'); X.shake(3);
      }
    }
    // 鍵
    for (i = 0; i < KEYS.length; i++) {
      q = KEYS[i];
      if (!Z.keys[q.id] && Math.abs(p.x - q.x) < 14 && p.y > q.y - 30 && p.y < q.y + 4) {
        Z.keys[q.id] = 1; Z.flash = 40; R.snd('levelup'); X.shake(3); X.styleAdd(10, 'ISLAND KEY');
        X.burst(q.x, q.y - 16, 24, [q.col, '#ffffff', '#ffe9a8'], 3, 30, 0.04); X.fx({ type: 'ring', x: q.x, y: q.y - 16, life: 24, r: 40, col: q.col });
        X.toast(q.name + 'を手に入れた！（島の鍵 ' + keyN() + '/3）' + (keyN() >= 3 ? ' ― 岬の大門へ！' : ''), '#ffe9a8');
      }
    }
    // ワープの抜け道
    Z.near = null;
    for (i = 0; i < WARPS.length && !Z.near; i++) {
      w = WARPS[i];
      ['a', 'b'].forEach(function (side) {
        var e = w[side]; if (Z.near || Math.abs(p.x - e[0]) > 12 || Math.abs(p.y - e[1]) > 4 || !p.ground) return;
        Z.near = { w: w, side: side };
        if (w.open === side && !Z.warp[w.id]) { Z.warp[w.id] = 1; R.snd('checkpoint'); X.fx({ type: 'ring', x: e[0], y: e[1] - 14, life: 20, r: 30, col: '#7af3ff' }); X.toast(w[side === 'a' ? 'na' : 'nb'] + 'の抜け道が開いた！ ― ↓ で、' + w[side === 'a' ? 'nb' : 'na'] + 'へ', '#7af3ff'); }
        else R.Chabana.hint('warp', '抜け道 ― 上で ↓ を押すと、つながった場所へ出る', '#7af3ff');
      });
    }
    if (Z.near && I.hit.down && p.st === 'free' && Z.wcd <= 0) {
      w = Z.near.w; var from = w[Z.near.side], dest = w[Z.near.side === 'a' ? 'b' : 'a'];
      if (G.amb) X.toast('いまは、戦いの最中！', '#ff9ab0');
      else if (w.open !== 'both' && !Z.warp[w.id]) { R.snd('deny'); X.toast('抜け道は、向こう側から ふさがれている……', '#ff9ab0'); Z.wcd = 30; }
      else {
        X.burst(from[0], from[1] - 14, 14, ['#7af3ff', '#ffffff'], 2.4, 20);
        p.x = dest[0]; p.y = dest[1]; p.vx = 0; p.vy = 0; p.ground = true; p.inv = 40; p.flipT = 0; Z.wcd = 30; Z.safe = null;
        var V2 = R.ChabVine && R.ChabVine.st(); if (V2) V2.on = null;
        G.cam.x = clamp(p.x - R.W * 0.42, 0, G.S.len - R.W); G.cam.y = camT(p);
        X.burst(dest[0], dest[1] - 14, 18, ['#7af3ff', '#ffffff'], 2.6, 24); X.fx({ type: 'ring', x: dest[0], y: dest[1] - 14, life: 22, r: 34, col: '#7af3ff' });
        R.snd('mirror'); X.toast(w[Z.near.side === 'a' ? 'nb' : 'na'] + 'へ抜けた', '#7af3ff');
      }
    }
    // 岬の大門
    if (!Z.door) {
      if (Math.abs(p.x - DOOR.x) < 40 && p.y < GY + 4) {
        if (keyN() >= 3) {
          Z.door = 1; setDoor(true); R.snd('boss_die'); X.shake(8); X.styleAdd(14, 'GREAT GATE');
          X.burst(DOOR.x + 10, GY - 60, 40, ['#ffe9a8', '#ffffff', '#b8ae98'], 3.4, 36, 0.1); X.toast('島の鍵が光った…… 岬の大門が、開いた！', '#ffe9a8');
        } else if (Z.doorT <= 0) { Z.doorT = 240; R.snd('deny'); X.toast('岬の大門 ― 花・貝・星の、島の鍵が 3 つ要る（いま ' + keyN() + '/3）', '#ffe9a8'); }
      }
    } else if (Z.door < 90) Z.door++;
    if (Z.doorT > 0) Z.doorT--;
    // にせの花びらの行き止まり: 天井の岩
    for (i = 0; i < TRAPS.length; i++) {
      q = TRAPS[i];
      if (!Z.trap[i] && p.ground && Math.abs(p.y - q[2]) < 2 && p.x > q[0] + 30 && p.x < q[1]) {
        Z.trap[i] = 1; R.snd('roar'); X.shake(4);
        [-40, 6, 48].forEach(function (dx, k) { Z.stones.push({ x: p.x + dx, y: CT + 4, vy: 0, wait: k * 14 }); });
        X.toast('紫の花びらは、あの子のワナ！ ― 天井の岩が落ちてくる！', '#ff9ab0');
      }
    }
    for (i = Z.stones.length - 1; i >= 0; i--) {
      q = Z.stones[i];
      if (q.wait > 0) { q.wait--; continue; }
      q.vy = Math.min(6, q.vy + 0.3); q.y += q.vy;
      if (Math.abs(q.x - p.x) < 12 && q.y > p.y - 34 && q.y < p.y && X.hurtPlayer(6, p.x < q.x ? -1 : 1, false)) { X.burst(q.x, q.y, 8, ['#8a8270', '#d8d0bc'], 2.4, 16, 0.1); Z.stones.splice(i, 1); continue; }
      var fy = X.floorAt(q.x, q.y - q.vy - 2);
      if ((fy != null && q.y >= fy) || q.y > BOT) { X.burst(q.x, q.y - 2, 8, ['#8a8270', '#d8d0bc', '#6a6456'], 2.2, 16, 0.1); R.snd('land'); Z.stones.splice(i, 1); }
    }
    // あの子の手がかり（はじめて見たとき）
    for (i = 0; i < PETALS.length; i++) {
      q = PETALS[i]; if (Math.abs(p.x - q[0]) > 70 || Math.abs(p.y - q[1]) > 40) continue;
      if (q[2]) R.Chabana.hint('petal', '赤いハイビスカスの花びら ― あの子が通った跡かも。たどってみよう', '#ffb0b8');
      else R.Chabana.hint('fpetal', '紫の花びら……？ ブーゲンビリアだ。あの子のいたずらかも', '#d8a8ff');
    }
  }

  // ================= 絵（地形の絵に描きこむ。82_chabana.js の build から）=================
  var COVER = [];      // 洞くつのふた: 地上にいる間は、洞くつの上半分（天井の下〜画面の下）に、元の地面の絵をかぶせて隠す
  function paint(P, c, r, S) {
    var i, x, y, k, cv;
    COVER = CAVES.map(function (q) {
      var cc = R.mk(q.x1 - q.x0, R.H - CT), g = cc.getContext('2d');
      g.drawImage(c.canvas, q.x0, CT - TOP, q.x1 - q.x0, R.H - CT, 0, 0, q.x1 - q.x0, R.H - CT);
      SHAFTS.forEach(function (sh) { if (sh[0] >= q.x0 && sh[1] <= q.x1) { g.fillStyle = '#0e1418'; g.fillRect(sh[0] - q.x0, 0, sh[1] - sh[0], R.H - CT); g.fillStyle = '#3a3630'; g.fillRect(sh[0] - q.x0, 0, 2, R.H - CT); g.fillRect(sh[1] - q.x0 - 2, 0, 2, R.H - CT); } });
      return cc;
    });
    // 地面より下の岩（入り江の水の下も）
    var rg = c.createLinearGradient(0, R.H, 0, BOT); rg.addColorStop(0, '#5a5448'); rg.addColorStop(1, '#2a2620'); c.fillStyle = rg; c.fillRect(0, R.H, S.len, BOT - R.H);
    for (i = 0; i < S.len / 6; i++) P.rect(r() * S.len, R.H + r() * (BOT - R.H), 3 + r() * 6, 2, r() < 0.5 ? '#6a6456' : '#3e3a32');
    // 洞くつの中（奥の壁）
    CAVES.forEach(function (cv) {
      var g = c.createLinearGradient(0, CT, 0, BOT); g.addColorStop(0, '#24343c'); g.addColorStop(0.5, '#1a262e'); g.addColorStop(1, '#10181e');
      c.fillStyle = g; c.fillRect(cv.x0, CT, cv.x1 - cv.x0, BOT - CT);
      for (i = 0; i < (cv.x1 - cv.x0) / 3; i++) { x = cv.x0 + r() * (cv.x1 - cv.x0); y = CT + r() * (BOT - CT); P.ell(x, y, 10 + r() * 26, 5 + r() * 12, r() < 0.5 ? 'rgba(60,90,100,.35)' : 'rgba(10,16,22,.45)'); }
      for (x = cv.x0 + 20; x < cv.x1 - 20; x += 60 + r() * 90) {      // 奥の石灰岩の柱（絵だけ）
        var pw = 14 + r() * 16;
        for (y = CT; y < BOT; y++) { var u = (y - CT) / (BOT - CT), ww = pw * (0.5 + 0.9 * Math.pow(Math.abs(u - 0.5) * 1.8, 2)); P.rect(x - ww / 2, y, ww, 1, 'rgba(70,96,104,.45)'); }
      }
      for (x = cv.x0 + 6; x < cv.x1 - 6; x += 7 + r() * 14) { k = 4 + r() * 22; P.poly([[x, CT], [x + 6, CT], [x + 3, CT + k]], r() < 0.5 ? '#6a7470' : '#8a928a'); P.rect(x + 2, CT, 1, k * 0.7, '#a8b0a4'); }      // つらら石
      for (i = 0; i < (cv.x1 - cv.x0) / 40; i++) { x = cv.x0 + r() * (cv.x1 - cv.x0); y = CT + 20 + r() * (BOT - CT - 40); P.disc(x, y, 1, r() < 0.5 ? '#7af3d0' : '#c8ffe8'); }      // 光るこけ
      for (x = cv.x0; x < cv.x1; x += 4) P.rect(x, CT - 3, 4, 3, r() < 0.5 ? '#5a4a36' : '#6a5a44');      // 天井（地面の厚さ）の下側
    });
    // 天井の地面は、地上から見た所は元の地面の絵のまま。道の穴だけ暗く
    SHAFTS.forEach(function (sh) {
      var w = sh[1] - sh[0];
      c.fillStyle = '#0e1418'; c.fillRect(sh[0], GY, w, CT - GY + 2);
      P.rect(sh[0] - 3, GY - 1, 4, CT - GY + 1, '#8a8270'); P.rect(sh[1] - 1, GY - 1, 4, CT - GY + 1, '#6a6456');
      P.rect(sh[0] - 4, GY - 2, w + 8, 2, 'rgba(0,0,0,.25)');
      for (y = GY + 2; y < CT; y += 5) { P.rect(sh[0], y, 2, 2, '#3a3630'); P.rect(sh[1] - 2, y + 2, 2, 2, '#3a3630'); }
    });
    // 地底の川
    POOLS.forEach(function (q) {
      var g = c.createLinearGradient(0, WP, 0, D); g.addColorStop(0, '#2aa0c0'); g.addColorStop(1, '#0c4a66'); c.fillStyle = g; c.fillRect(q[0], WP, q[1] - q[0], D - WP);
      P.rect(q[0], WP, q[1] - q[0], 1, '#bff8ff'); for (k = 0; k < 10; k++) P.rect(q[0] + r() * (q[1] - q[0] - 8), WP + 4 + r() * 24, 3 + r() * 6, 1, '#7ad8f0');
    });
    // 岩（床・壁）
    SOL.forEach(function (s) {
      var h = Math.min(s[3], BOT - s[1] + 4);
      P.rect(s[0], s[1], s[2], h, '#6e675c');
      for (i = 0; i < s[2] * h / 90; i++) P.rect(s[0] + r() * (s[2] - 4), s[1] + 4 + r() * (h - 6), 3 + r() * 5, 2, r() < 0.5 ? '#5a544a' : '#857d70');
      if (s[1] > CT + 2) { P.rect(s[0], s[1], s[2], 3, '#b8ae98'); P.rect(s[0], s[1], s[2], 1, '#e8e0cc'); for (x = s[0] + 2; x < s[0] + s[2] - 3; x += 5) if (r() < 0.4) P.rect(x, s[1] - 1, 2, 1, '#5cb88a'); }
      P.rect(s[0], s[1], 1, h, '#8a8270'); P.rect(s[0] + s[2] - 1, s[1], 1, h, '#4a463e');
    });
    (S.blocks || []).forEach(function (b) { CAVES.forEach(function (cv) { if (b[0] + b[1] > cv.x0 && b[0] < cv.x1) { P.rect(b[0], CT, b[1], GY + 60 - CT, '#6e675c'); P.rect(b[0], GY + 58, b[1], 2, '#4a463e'); } }); });      // 石の段の根もと（天井から垂れる岩に）
    // 井戸の底（町の地下）・石碑
    x = 2560; P.rect(x - 20, L - 10, 40, 10, '#8a8270'); P.rect(x - 20, L - 10, 40, 2, '#c8c0a8'); P.rect(x - 16, L - 8, 32, 6, '#1a2a3a');
    c.fillStyle = 'rgba(255,255,220,.10)'; c.beginPath(); c.moveTo(x - 10, CT); c.lineTo(x + 10, CT); c.lineTo(x + 24, L - 10); c.lineTo(x - 24, L - 10); c.closePath(); c.fill();
    x = TABLET; P.rect(x, GY - 40, 30, 40, '#9a948a'); P.rect(x, GY - 40, 30, 2, '#d8d0bc'); P.rect(x + 1, GY - 38, 2, 38, '#b8b0a2'); P.rect(x + 27, GY - 38, 3, 38, '#6a6456');
    P.rect(x - 3, GY - 3, 36, 3, '#6a6456');
    sym(P.ctx, x + 7, GY - 28, 0, '#5a4a40'); sym(P.ctx, x + 15, GY - 18, 1, '#5a4a40'); sym(P.ctx, x + 23, GY - 28, 2, '#5a4a40');
  }
  // 洞くつの中の足場（82_chabana.js の build が、y が地面より下の足場で呼ぶ）
  function ledge(P, r, q) {
    var x = q[0], y = q[1], w = q[2], i;
    P.rect(x, y, w, 7, '#8a8270'); P.rect(x, y, w, 2, '#c8c0a8'); P.rect(x, y, w, 1, '#e8e0cc'); P.rect(x, y + 6, w, 1, '#4a463e');
    for (i = x + 2; i < x + w - 3; i += 6) P.rect(i, y + 3, 3, 1, '#6e675c');
    P.poly([[x + 3, y + 7], [x + w - 3, y + 7], [x + w / 2, y + 16]], '#6e675c');
  }

  // ================= 絵（動くもの。82_chabana.js の draw から）=================
  function rc(g, x, y, w, h, col) { g.fillStyle = col; g.fillRect(Math.round(x), Math.round(y), w, h); }
  function sym(g, x, y, i, col) {      // 3 つの印: 0 = 花 / 1 = 貝 / 2 = 星（82_chabana_trick.js の門と同じ形）
    x = Math.round(x); y = Math.round(y);
    if (i === 0) { rc(g, x - 1, y - 4, 3, 9, col); rc(g, x - 4, y - 1, 9, 3, col); rc(g, x - 3, y - 3, 7, 7, col); rc(g, x, y, 1, 1, '#2a2018'); }
    else if (i === 1) { rc(g, x - 4, y - 2, 9, 5, col); rc(g, x - 3, y - 4, 7, 2, col); rc(g, x - 2, y + 3, 5, 2, col); rc(g, x - 2, y - 3, 1, 6, '#2a2018'); rc(g, x + 2, y - 3, 1, 6, '#2a2018'); }
    else { rc(g, x, y - 5, 1, 11, col); rc(g, x - 5, y, 11, 1, col); rc(g, x - 1, y - 2, 3, 5, col); rc(g, x - 2, y - 1, 5, 3, col); rc(g, x - 3, y - 3, 1, 1, col); rc(g, x + 3, y - 3, 1, 1, col); rc(g, x - 3, y + 3, 1, 1, col); rc(g, x + 3, y + 3, 1, 1, col); }
  }
  function draw(fg, cam) {
    var Z = st(), p = G.pl, t = G.t, i, q, x, y, k;
    if (!Z) return;
    if (Z.veil > 0.02) { fg.globalAlpha = Math.min(1, Z.veil); CAVES.forEach(function (q, n) { if (COVER[n] && q.x1 > cam && q.x0 < cam + R.W) fg.drawImage(COVER[n], Math.round(q.x0 - cam), CT); }); fg.globalAlpha = 1; }
    function vis(x0, m) { return x0 > cam - (m || 40) && x0 < cam + R.W + (m || 40); }
    // 花びら
    for (i = 0; i < PETALS.length; i++) {
      q = PETALS[i]; if (!vis(q[0])) continue; x = q[0] - cam; y = q[1];
      var c1 = q[2] ? '#e8283c' : '#b04ad8', c2 = q[2] ? '#ff7a8a' : '#e08aff';
      rc(fg, x - 3, y - 2, 4, 2, c1); rc(fg, x + 2, y - 3, 3, 2, c2); rc(fg, x - 1, y - 4, 2, 1, c2); rc(fg, x + 5, y - 1, 2, 1, c1);
      if (((t + i * 17) >> 5) % 4 === 0) rc(fg, x, y - 6, 1, 1, '#ffffff');
    }
    // 鍵
    for (i = 0; i < KEYS.length; i++) {
      q = KEYS[i]; if (Z.keys[q.id] || !vis(q.x)) continue;
      x = q.x - cam; y = q.y - 18 + Math.sin(t * 0.08 + i) * 3;
      fg.globalAlpha = 0.25 + 0.15 * Math.sin(t * 0.1); fg.fillStyle = q.col; fg.beginPath(); fg.arc(x, y, 11, 0, PI * 2); fg.fill(); fg.globalAlpha = 1;
      rc(fg, x - 1, y + 4, 3, 9, '#c8a040'); rc(fg, x + 2, y + 9, 3, 2, '#c8a040'); rc(fg, x + 2, y + 12, 2, 1, '#c8a040');      // 鍵の軸と歯
      rc(fg, x - 6, y - 6, 13, 12, '#c8a040'); rc(fg, x - 5, y - 5, 11, 10, '#2a2018'); sym(fg, x + 0.5, y, q.sym, q.col);
      if ((t >> 3) % 3 === 0) rc(fg, x + 6, y - 9, 1, 3, '#ffffff');
    }
    // ワープの抜け道（祠・うろ。井戸は地形の絵）
    WARPS.forEach(function (w) {
      ['a', 'b'].forEach(function (side) {
        var e = w[side], ok = w.open === 'both' || Z.warp[w.id]; if (!vis(e[0])) return;
        x = e[0] - cam; y = e[1];
        if (w.id === 'w2') {      // 石の祠
          rc(fg, x - 12, y - 30, 24, 30, '#8a8270'); rc(fg, x - 15, y - 34, 30, 5, '#b8ae98'); rc(fg, x - 13, y - 38, 26, 4, '#6e675c');
          rc(fg, x - 7, y - 24, 14, 24, ok ? '#0c3a48' : '#2a2620');
        } else if (w.id === 'w3') {      // うろ
          fg.fillStyle = '#3e2e20'; fg.beginPath(); fg.ellipse(x, y - 14, 11, 15, 0, 0, PI * 2); fg.fill();
          fg.fillStyle = ok ? '#0c3a48' : '#1a120c'; fg.beginPath(); fg.ellipse(x, y - 13, 7, 11, 0, 0, PI * 2); fg.fill();
        } else if (side === 'b') return;      // 井戸の底の石の輪は、地形の絵
        if (ok && w.id !== 'w1') { fg.globalAlpha = 0.35 + 0.25 * Math.sin(t * 0.12); rc(fg, x - 4, y - 20, 8, 16, '#7af3ff'); fg.globalAlpha = 1; }
        if (!ok) { rc(fg, x - 5, y - 18, 10, 2, '#5a5048'); rc(fg, x - 1, y - 22, 2, 10, '#5a5048'); }      // ふさがれている（×）
      });
      if (Z.near && Z.near.w === w && (t >> 3) % 2) { var e2 = w[Z.near.side]; x = e2[0] - cam; rc(fg, x - 1, e2[1] - 52, 2, 6, '#ffffff'); rc(fg, x - 3, e2[1] - 48, 6, 2, '#ffffff'); rc(fg, x - 2, e2[1] - 46, 4, 1, '#ffffff'); }      // 「↓」
    });
    // 岬の大門
    if (vis(DOOR.x, 60) && Z.door < 90) {
      var off = Z.door ? Math.pow(Z.door / 90, 2) * (GY - TOP) : 0, x0 = DOOR.x - cam;
      fg.save(); fg.beginPath(); fg.rect(x0 - 8, TOP, DOOR.w + 16, GY - TOP); fg.clip();
      for (y = TOP - off; y < GY - off; y += 12) { rc(fg, x0 - 6, y, DOOR.w + 12, 12, ((y - TOP + 9999) / 12 | 0) % 2 ? '#9a948a' : '#8a8478'); rc(fg, x0 - 6, y, DOOR.w + 12, 1, '#c8c0a8'); rc(fg, x0 + 3 + ((y / 12 | 0) % 2) * 6, y + 3, 1, 8, '#6a6456'); }
      for (y = TOP - off + 30; y < GY - off; y += 70) { rc(fg, x0 - 7, y, 2, 30, '#3a8a48'); rc(fg, x0 + DOOR.w + 5, y + 20, 2, 26, '#3a8a48'); }      // からむつた
      y = GY - 110 - off;
      rc(fg, x0 - 4, y - 10, DOOR.w + 8, 60, '#6e675c'); rc(fg, x0 - 4, y - 10, DOOR.w + 8, 2, '#c8c0a8');
      KEYS.forEach(function (kq, n) { var on = Z.keys[kq.id]; rc(fg, x0 + 1, y - 4 + n * 18, DOOR.w - 2, 14, on ? '#2a2018' : '#3a3630'); sym(fg, x0 + DOOR.w / 2, y + 3 + n * 18, kq.sym, on ? kq.col : '#5a5048'); if (on && (t >> 4) % 2) { fg.globalAlpha = 0.3; rc(fg, x0 - 2, y - 6 + n * 18, DOOR.w + 4, 18, kq.col); fg.globalAlpha = 1; } });
      fg.restore();
      rc(fg, x0 - 12, TOP, 6, GY - TOP, '#5a544a'); rc(fg, x0 + DOOR.w + 6, TOP, 6, GY - TOP, '#5a544a');      // 両わきの柱
    }
    // 落ちてくる岩
    for (i = 0; i < Z.stones.length; i++) { q = Z.stones[i]; if (q.wait > 0) { if ((t >> 1) % 2) rc(fg, q.x - cam - 3, CT, 6, 2, '#d8d0bc'); continue; } rc(fg, q.x - cam - 6, q.y - 10, 12, 10, '#8a8270'); rc(fg, q.x - cam - 5, q.y - 10, 10, 2, '#c8c0a8'); rc(fg, q.x - cam - 6, q.y - 2, 12, 2, '#5a544a'); }
  }

  // ================= 地図（60_hud.js の minimap から。g は 1920x1080 の HUD）=================
  var MAPC = null;
  function mapCanvas() {
    if (MAPC) return MAPC;
    var S = G.S, cv = R.mk(Math.ceil(S.len / MS), Math.ceil((BOT - TOP) / MS)), c = cv.getContext('2d'), i;
    function rr(x, y, w, h, col) { c.fillStyle = col; c.fillRect(x / MS, (y - TOP) / MS, Math.max(1, w / MS), Math.max(1, h / MS)); }
    rr(0, GY, S.len, BOT - GY, '#2a2258');
    CAVES.forEach(function (cv2) { rr(cv2.x0, CT, cv2.x1 - cv2.x0, BOT - CT, '#100c2a'); });
    for (i = 0; i + 1 < S.ground.length; i++) rr(S.ground[i][1], GY + 16, S.ground[i + 1][0] - S.ground[i][1], 60, '#2a5ac0');
    POOLS.forEach(function (q) { rr(q[0], WP, q[1] - q[0], D - WP, '#2a5ac0'); });
    S.solids.forEach(function (s) { if (s === DOOR.s || s.y < -9000) return; var h = Math.min(s.h, BOT - s.y); rr(s.x, s.y, s.w, h, '#6a54c0'); rr(s.x, s.y, s.w, 6, '#b49cff'); });
    SHAFTS.forEach(function (sh) { rr(sh[0], GY, sh[1] - sh[0], CT - GY, '#100c2a'); });
    S.plats.forEach(function (q) { rr(q[0], q[1], q[2], 6, '#b49cff'); });
    return (MAPC = cv);
  }
  function minimap(g, x, y, w, h, T) {
    var Z = st(), p = G.pl, S = G.S, i, cx, cy;
    if (!Z) return;
    var ix = x + 10, iy = y + 10, iw = w - 20, ih = h - 46, sc = ih / (BOT - TOP), ww = iw / sc, wx0 = clamp(p.x - ww / 2, 0, S.len - ww), mc = mapCanvas();
    function mx(v) { return ix + (v - wx0) * sc; } function my(v) { return iy + (v - TOP) * sc; }
    g.save(); g.beginPath(); g.rect(ix, iy, iw, ih); g.clip();
    g.imageSmoothingEnabled = false; g.fillStyle = '#0c0820'; g.fillRect(ix, iy, iw, ih);
    g.drawImage(mc, wx0 / MS, 0, ww / MS, mc.height, ix, iy, iw, ih);
    g.fillStyle = 'rgba(16,12,44,.94)';
    for (cx = Math.floor(wx0 / CW); cx * CW < wx0 + ww; cx++) for (cy = 0; cy < ROWS; cy++) if (!Z.seen[cy * COLS + cx]) g.fillRect(Math.floor(mx(cx * CW)), Math.floor(my(TOP + cy * CH)), Math.ceil(CW * sc) + 1, Math.ceil(CH * sc) + 1);
    G.terminals.forEach(function (tm) { if (seenAt(tm.x, tm.y - 10)) { g.fillStyle = tm.on ? '#7af3ff' : '#5a8ab0'; g.fillRect(mx(tm.x) - 2, my(tm.y) - 10, 5, 10); } });
    WARPS.forEach(function (wq) { ['a', 'b'].forEach(function (sd) { var e = wq[sd]; if (!seenAt(e[0], e[1] - 10)) return; var ok = wq.open === 'both' || Z.warp[wq.id]; g.fillStyle = ok ? '#7af3ff' : '#8a8aa0'; g.beginPath(); g.arc(mx(e[0]), my(e[1]) - 6, 5, 0, PI * 2); g.fill(); g.fillStyle = '#0c0820'; g.beginPath(); g.arc(mx(e[0]), my(e[1]) - 6, 2.5, 0, PI * 2); g.fill(); }); });
    KEYS.forEach(function (kq) { if (Z.keys[kq.id] || !seenAt(kq.x, kq.y - 10)) return; g.fillStyle = (G.t >> 4) % 2 ? kq.col : '#ffe04a'; g.fillRect(mx(kq.x) - 5, my(kq.y) - 14, 10, 10); });
    if (seenAt(DOOR.x, GY - 10)) { g.fillStyle = Z.door ? '#3ae070' : '#ffe04a'; g.fillRect(mx(DOOR.x) - 3, my(GY) - 30, 7, 30); }
    var px = mx(p.x), py = my(p.y - 16);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(px, py - 8); g.lineTo(px + 7, py); g.lineTo(px, py + 8); g.lineTo(px - 7, py); g.fill();
    g.fillStyle = '#ff3048'; g.beginPath(); g.moveTo(px, py - 5); g.lineTo(px + 4, py); g.lineTo(px, py + 5); g.lineTo(px - 4, py); g.fill();
    g.restore();
    T(g, areaName(p.x, p.y), x + 14, y + h - 12, 21, '#ffffff', 'left', null, '#120a30', 5);
    T(g, '鍵', x + w - 92, y + h - 12, 21, '#ffe04a', 'right', null, '#120a30', 5);
    KEYS.forEach(function (kq, n) { var bx = x + w - 84 + n * 24, by = y + h - 30; g.fillStyle = Z.keys[kq.id] ? '#2a2018' : 'rgba(40,30,80,.8)'; g.fillRect(bx, by, 20, 20); sym4(g, bx + 10, by + 10, kq.sym, Z.keys[kq.id] ? kq.col : '#4a4070'); });
  }
  function sym4(g, x, y, i, col) { g.save(); g.translate(x, y); g.scale(1.6, 1.6); sym(g, 0, 0, i, col); g.restore(); }

  R.ChabMaze = { init: init, start: start, update: update, draw: draw, paint: paint, ledge: ledge, minimap: minimap, camT: camT, st: st, keyN: keyN, areaName: areaName,
    BOT: BOT, CT: CT, U: U, L: L, D: D, WP: WP, CAVES: CAVES, SHAFTS: SHAFTS, KEYS: KEYS, WARPS: WARPS, DOOR: DOOR, POOLS: POOLS, PETALS: PETALS, TRAPS: TRAPS, TABLET: TABLET };
})();
