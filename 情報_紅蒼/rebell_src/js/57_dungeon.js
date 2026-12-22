// 外伝「黒き騎士の離反」の城の奥（2026-12-09 の要望「第2章の外伝ステージが単調なので、もっとアクション要素と足場ギミック、そしてダンジョンの複雑さを作りこんでください」）。
//   ユーザーの答え: 潜入は短くして残す / 上下の階を行き来する城（地下・1 階・2 階・塔。縦穴・昇降機でつなぐ。鍵とレバーで閉じた扉と跳ね橋を開ける。寄り道に宝。小さな地図）/
//     長さは 1.5 倍・少し手ごわく（チェックポイントの端末は多め）/ 新しい敵・閉じこめられる戦い・黒瀬の新しい技。
//   部屋の並び・仕掛け・数字・技の中身・会話は、すべて私の解釈。
//
//   道すじ（x 1950〜6310。床の高さ: 地下 332 / 1 階 192 / 2 階 52 / 塔の屋上 -88）:
//     大広間（1 階。入るとすぐ包囲 A1）→ 床の穴から地下牢へ落ちる（会話 gaiden_deep）→ 棘の穴・動く足場・弩の騎士 → 牢番（盾の騎士）が「鉄の鍵」を落とす →
//     牢の奥のレバー（兵舎の落とし格子が上がる）→ 昇降機で 1 階へ → 兵舎（包囲 A2。上の穴はふさがる）→ 棚の「金の鍵」→ 足場を登って 2 階の回廊へ →
//     西の回廊の奥の宝物庫（金の鍵）/ 東の回廊（下は炉。動く足場・上昇気流・崩れる足場）→ 塔の扉（鉄の鍵）→ 塔（床の棘・崩れる足場・半分の柱で壁キック）→
//     塔の屋上（会話 gaiden_roof → 包囲 A3）→ 巻き上げ機（落とし戸が開き、跳ね橋が下りる）→ 落とし戸から東の広間へ → 跳ね橋を渡って城壁へ。
//   宝は 5 つ（宝箱 relic。開けると「宝 n/5」）。穴の棘・炉の火に落ちると、少し削られて手前へ戻る（落下でゲームオーバーにはしない）。
//   黒瀬の新しい技（ひとりなので、交代と交錯のキーを使う）:
//     Q / E = カメラのフラッシュ（前の敵の目をくらませる。騎士はひざをつき、盾も崩れる。少し待つとまた使える。潜入の間は使えない）
//     F / V = 騎士の構え（受け流し。構えた直後に攻撃を受けると、無傷で斬り返す。弩の太矢は撃ち返せる）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand;
  var X = null;
  var DX0 = 1950, DX1 = 6150, MOAT = [6150, 6310];
  var F1 = 192, F2 = 52, FB = 332, FT = -88;

  // ---- 地形（[x, y, w, h]。床・壁・天井）----
  var SOL = [
    [1950, F1, 490, 16], [2500, F1, 924, 16], [3488, F1, 2662, 16],                       // 1 階の床（穴 H1 = 2440〜2500、昇降機の穴 = 3424〜3488）
    [2300, FB, 330, 88], [2690, FB, 190, 88], [3000, FB, 150, 88], [3230, FB, 270, 88],    // 地下牢の床（間は棘の穴）
    [2630, 372, 60, 48], [2880, 372, 120, 48], [3150, 372, 80, 48],                        // 棘の穴の底
    [2284, 208, 16, 212], [3500, 208, 16, 212],                                            // 地下牢の両はしの壁
    [1950, FT, 750, 156],                                                                  // 大広間の西の上（岩）
    [2700, F2, 400, 16], [3160, F2, 440, 16], [3660, F2, 540, 16], [4260, F2, 180, 16], [4520, F2, 180, 16], [4820, F2, 180, 16], [5120, F2, 280, 16],      // 2 階の床（穴 H4・H3・H2、炉の上の火の穴）
    [2700, FT, 2700, 16],                                                                  // 2 階の天井
    [4300, 68, 16, 124], [5384, 68, 16, 124],                                              // 炉の部屋の両側の壁（1 階）
    [5400, F2, 480, 16],                                                                   // 塔の 2 階の床
    [5872, FT, 8, 156], [5936, FT, 16, 156], [5952, FT, 198, 156],                         // 落とし戸の縦穴の壁・塔の東の壁・東の広間の上（岩）
    [5400, FT, 400, 16], [5860, FT, 12, 16],                                               // 塔の屋上の床（穴 HT = 5800〜5860）
    [5384, -240, 16, 152], [5952, -240, 16, 152]                                           // 屋上の両はしの小塔
  ];
  // 動く扉（閉じている間だけ、地形に入る）。kind: gate = 落とし格子 / door = 鍵の扉 / hatch = 待ち伏せの間だけふさがる穴 / trap = 落とし戸 / bridge = 跳ね橋
  var DOORS = {
    g1: { r: [3494, 68, 12, 124], kind: 'gate', name: '落とし格子' },
    d2: { r: [5394, -72, 12, 124], kind: 'door', key: 'iron', name: '塔の扉' },
    gd: { r: [2894, -72, 12, 124], kind: 'door', key: 'gold', name: '宝物庫の扉' },
    h2: { r: [4200, F2, 60, 16], kind: 'hatch' },
    ht: { r: [5800, FT, 60, 16], kind: 'hatch' },
    tr: { r: [5880, FT, 56, 16], kind: 'trap' },
    br: { r: [6142, 68, 10, 124], kind: 'bridge' }
  };
  var BRIDGE = [6150, F1, 160, 12];
  var LEVER = [3400, FB], WINCH = [5480, FT];
  // 落ちると戻される所: 棘の穴（地下）と、炉（2 階の床の下）
  var PITS = [[2630, 2690, 352], [2880, 3000, 352], [3150, 3230, 352]], FORGE = [4316, 5384, 80];
  var DSPIKE = [5600, 5740, F2];      // 塔の床の棘
  // 部屋（地図・部屋に入ったときの名前・絵）
  var ROOMS = [
    { id: 'hall', name: '大広間', x0: 1950, x1: 3494, y0: 68, y1: F1 },
    { id: 'cell', name: '地下牢', x0: 2300, x1: 3500, y0: 208, y1: FB },
    { id: 'bar', name: '兵舎', x0: 3506, x1: 4300, y0: 68, y1: F1 },
    { id: 'forge', name: '炉', x0: 4316, x1: 5384, y0: 68, y1: F1, off: true },
    { id: 'east', name: '東の広間', x0: 5400, x1: 6150, y0: 68, y1: F1 },
    { id: 'trea', name: '宝物庫', x0: 2700, x1: 2894, y0: -72, y1: F2 },
    { id: 'galW', name: '西の回廊', x0: 2906, x1: 4300, y0: -72, y1: F2 },
    { id: 'galE', name: '東の回廊（下は炉）', x0: 4300, x1: 5394, y0: -72, y1: F2 },
    { id: 'tower', name: '塔', x0: 5406, x1: 5872, y0: -72, y1: F2 },
    { id: 'roof', name: '塔の屋上', x0: 5400, x1: 5952, y0: -210, y1: FT, sky: true }
  ];
  var RELICS = ['', '古い騎士団の勲章', '牢の壁に刻まれた名前の拓本', '割れた月の盾飾り', '先代の王の銀の杯', '黒曜の指輪'];      // 宝の名前（私の解釈）

  // ---- ステージの表に足す（40_stage.js の escape。buildStages より前に読まれる）----
  var S0 = (R.STAGES || []).filter(function (s) { return s.id === 'escape'; })[0];
  if (S0) {
    S0.dunSolids = SOL;
    S0.walls = (S0.walls || []).concat([[5560, -30, 16, 82]]);      // 塔の半分の柱（壁キック）
    S0.plats = S0.plats.concat([[2560, 150, 50], [2630, 106, 60], [3112, 112, 44], [2306, 252, 50], [3030, 280, 60], [3700, 108, 40], [4130, 150, 50], [4204, 108, 52],
      [3320, 0, 60], [4000, -20, 50], [4830, -40, 44], [5230, 0, 60], [5800, -20, 60], [5650, 132, 50]]);
    S0.movers = (S0.movers || []).concat([[3426, FB, 60, 0, -140, 300], [2890, 300, 40, 70, 0, 170], [4450, 34, 40, 40, 0, 150]]);      // 昇降機・地下の動く足場・炉の上の動く足場
    S0.crumbles = (S0.crumbles || []).concat([[2380, 290, 36], [3176, 320, 28], [3600, F2, 60], [3950, 10, 30], [5010, F2, 30], [5050, F2, 30], [5090, F2, 30], [5610, 14, 30], [5660, 4, 30], [5710, 14, 30]]);
    S0.fans = (S0.fans || []).concat([[4712, -60, 96, 112]]);
    S0.rings = (S0.rings || []).concat([[5830, -140], [2940, 240]]);
    S0.lasers = (S0.lasers || []).concat([[2950, 181, 50, 150, 0], [3480, 41, 50, 140, 0], [3900, 41, 50, 140, 70], [5200, 41, 50, 130, 40], [5760, 41, 36, 120, 0]]);
    S0.enemies = S0.enemies.concat([
      ['robot', 2800, F1], ['drone', 3000, 120], ['kshield', 3250, F1],
      ['robot', 2560, FB], ['drone', 2660, 270], ['ksol', 2800, FB], ['kbow', 3060, 280], ['drone', 3250, 262], ['kshield', 3320, FB, null, null, { key: 'iron' }],
      ['kheavy', 3040, F2], ['kbow', 3350, 0], ['kshield', 3800, F2], ['drone', 3600, -20], ['drone', 4100, -30],
      ['drone', 4600, -20], ['ksol', 4920, F2], ['kbow', 5260, 0], ['drone', 5300, -30],
      ['drone', 5650, -30], ['kbow', 5850, F2],
      ['robot', 5480, F1], ['kshield', 5600, F1], ['ksol', 5760, F1], ['kbow', 6080, F1]
    ]);
    S0.items = S0.items.concat([
      ['chest', 2660, 106, 1], ['chest', 2330, 252, 2], ['chest', 4025, -20, 3], ['chest', 2760, F2, 4], ['chest', 4852, -40, 5], ['gkey', 3720, 96],
      ['crystal', 2120, 170], ['crystal', 2240, 170], ['crystal', 2585, 130], ['crystal', 2850, 170], ['crystal', 3050, 170], ['crystal', 3134, 92], ['crystal', 3300, 170],
      ['crystal', 2400, 310], ['crystal', 2470, 310], ['crystal', 2560, 310], ['crystal', 2660, 300], ['crystal', 2780, 310], ['crystal', 2925, 276], ['crystal', 3060, 258], ['crystal', 3190, 296], ['crystal', 3300, 310], ['potion', 3460, 310],
      ['crystal', 3600, 170], ['crystal', 3800, 170], ['crystal', 4000, 170], ['crystal', 4155, 130], ['crystal', 4230, 88],
      ['crystal', 2960, 30], ['crystal', 3130, 20], ['crystal', 3345, -20], ['crystal', 3500, 30], ['crystal', 3630, 20], ['crystal', 3780, 30], ['crystal', 3965, -10], ['crystal', 4100, 30],
      ['crystal', 2730, 30], ['crystal', 2800, 30], ['crystal', 2850, 30],
      ['crystal', 4380, 30], ['crystal', 4470, 10], ['crystal', 4600, 30], ['crystal', 4760, -30], ['crystal', 4900, 30], ['crystal', 5065, 30], ['crystal', 5255, -20], ['crystal', 5350, 30], ['potion', 5440, 30],
      ['crystal', 5480, 30], ['crystal', 5625, -8], ['crystal', 5675, -18], ['crystal', 5725, -8], ['crystal', 5830, -40],
      ['crystal', 5520, -110], ['crystal', 5660, -110],
      ['crystal', 5560, 170], ['crystal', 5675, 112], ['crystal', 5820, 170], ['potion', 5990, 170], ['crystal', 6060, 170]
    ]);
    S0.checkpoints = S0.checkpoints.concat([[1990, F1], [2520, FB], [3110, FB], [3530, F1], [4285, F2], [5340, F2], [5420, F2], [5770, FT], [5990, F1]]);
    S0.ambushes = S0.ambushes.concat([
      { id: 'A1', trigger: 2010, zoneTo: 2380, arena: [1966, 2420], y: F1,
        waves: [[['ksol', 2100, F1], ['robot', 2380, F1], ['drone', 2240, 130]], [['kshield', 2000, F1], ['ksol', 2400, F1], ['drone', 2200, 120]]],
        msg: '追っ手だ！ ― 大広間に閉じこめられた。倒しきれ！', done: '突破！ ― 床の穴の下は地下牢だ' },
      { id: 'A2', trigger: 3570, zoneTo: 4270, arena: [3510, 4290], y: F1, seal: 'h2',
        waves: [[['kbow', 4200, F1], ['ksol', 3640, F1], ['robot', 3950, F1]], [['kshield', 3560, F1], ['kbow', 4240, F1], ['ksol', 3900, F1], ['drone', 3800, 110]]],
        msg: '兵舎だ！ ― 囲まれた。倒しきるまで出られない', done: '突破！ ― 棚の上に、何か光っている' },
      { id: 'A3', trigger: 5404, zoneTo: 5740, arena: [5404, 5948], y: FT, seal: 'ht',
        waves: [[['kheavy', 5520, FT], ['kbow', 5900, FT]], [['ksol', 5450, FT], ['kshield', 5860, FT], ['kbow', 5420, FT], ['drone', 5650, -150]]],
        msg: '塔の屋上 ― 騎士たちが待ちかまえていた！', done: '退けた！ ― 巻き上げ機で、跳ね橋を下ろせ' }
    ]);
    S0.story = S0.story.concat([{ x: 2430, y: FB, key: 'gaiden_deep' }, { x: 5404, y: FT, key: 'gaiden_roof' }]);
  }

  // ---- 状態（G.dun。端末からやり直しても覚えておく）----
  function fresh() { return { dead: {}, tm: {}, open: {}, keys: {}, got: {}, lever: {}, seal: {}, seen: {}, keyDrop: null, flashCd: 0, parryCd: 0, bridgeT: 0, anim: {}, hintT: {}, safe: null, foot: F1, camX: 0, focus: null, fx: null }; }
  function closed(id) {
    var D = G.dun, d = DOORS[id];
    if (d.kind === 'hatch') return !!D.seal[id];
    return !D.open[id];
  }
  function rebuild() {
    var S = G.S;
    if (!S.solidsBase) S.solidsBase = S.solids.slice();
    var L = S.solidsBase.slice();
    for (var id in DOORS) if (closed(id)) { var r = DOORS[id].r; L.push({ x: r[0], y: r[1], w: r[2], h: r[3], door: id }); }
    if (G.dun.open.br && G.dun.bridgeT >= 80) L.push({ x: BRIDGE[0], y: BRIDGE[1], w: BRIDGE[2], h: BRIDGE[3] });
    S.solids = L;
  }
  function roomAt(x, y) { for (var i = 0; i < ROOMS.length; i++) { var q = ROOMS[i]; if (x >= q.x0 && x < q.x1 && y >= q.y0 && y <= q.y1 + 2) return q; } return null; }
  function relicN() { var n = 0; for (var k in G.dun.got) if (G.dun.got[k]) n++; return n; }
  function amb(id) { var A = G.S.ambushes || []; for (var i = 0; i < A.length; i++) if (A[i].id === id) return i; return -1; }

  function start(fromCk, sx, sy) {
    X = R.GX; var S = G.S;
    if (!fromCk || !G.dun) G.dun = fresh();
    var D = G.dun;
    D.seal = {}; D.focus = null; D.fx = null; D.flashCd = 0; D.parryCd = 0; D.hintT = {};
    if (D.open.br) D.bridgeT = 80;
    for (var id in D.anim) D.anim[id] = 1;
    // 敵: やり直すときは、倒した敵を出さない。城の奥から始めるときは、潜入の区間の敵も出さない
    if (fromCk) {
      G.enemies = [];
      S.enemies.forEach(function (q, n) {
        if (D.dead[n]) return;
        var inDun = sx >= DX0 && sx < MOAT[1];
        if (inDun ? q[1] < DX0 : q[1] <= sx + 200) return;
        var e = X.spawn(q[0], q[1], q[2]); if (q[3] != null) e.pat = [q[3], q[4]]; if (q[5]) for (var k in q[5]) e[k] = q[5][k]; e.qi = n; G.enemies.push(e);
      });
      G.terminals.forEach(function (tm, i) {
        tm.on = !!D.tm[i] || (sx < DX0 ? tm.x <= sx : sx < MOAT[1] ? tm.x < DX0 : tm.x <= sx);
      });
    }
    // 宝と鍵
    G.items = G.items.filter(function (it) { return !((it.type === 'gkey' && D.keys.gold) || (it.type === 'ikey' && D.keys.iron)); });
    G.items.forEach(function (it) { if (it.relic && D.got[it.relic]) it.open = true; });
    if (D.keyDrop && !D.keys.iron) G.items.push({ type: 'ikey', x: D.keyDrop[0], y: D.keyDrop[1], t: 0, open: false });
    rebuild();
    D.safe = { x: sx, y: sy }; D.foot = sy;
    if (sx >= DX0 - 10 && sx < MOAT[1]) G.cam.y = clamp(192 - sy, -150, 300);
    D.camX = G.cam.x;
  }

  // ---- 毎フレーム ----
  function hurtDirect(dmg, msg) {      // 罠に落ちた: のけぞらせずに削って、手前へ戻す
    var p = G.pl, c = p.chars[p.who], D = G.dun, s = D.safe || { x: p.x, y: p.y }; dmg = R.Ease.dmg(dmg);
    p.x = s.x; p.y = s.y; p.vx = 0; p.vy = 0; p.st = 'free'; p.atk = null; p.kusari = null; p.flipT = 0; p.ground = true; p.inv = Math.max(p.inv, 80);
    c.hp -= dmg; p.hurtFlash = 8; p.hurtFaceT = 55; if (G.stg) { G.stg.dmg += dmg; G.stg.hurts++; }
    X.text(p.x, p.y - 36, '-' + dmg, '#ff5a6a'); R.snd('hurt'); X.shake(4); G.flash = Math.max(G.flash, 0.2); X.toast(msg, '#ff9db8');
    X.fx({ type: 'ring', x: p.x, y: p.y - X.MID, life: 20, r: 40, col: '#ff9db8' });
    if (c.hp <= 0) { c.hp = 0; c.down = true; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
  }
  function inPit(x, y) {
    for (var i = 0; i < PITS.length; i++) if (x > PITS[i][0] && x < PITS[i][1] && y > PITS[i][2]) return true;
    return false;
  }
  function inForge(x, y) { return x > FORGE[0] && x < FORGE[1] && y > FORGE[2] && y < 200; }
  function near(x, y, dx, dy) { var p = G.pl; return Math.abs(p.x - x) < dx && Math.abs(p.y - y) < dy; }
  function atFloor(x, y, dx) { var p = G.pl; return Math.abs(p.x - x) < dx && p.y <= y + 2 && p.y > y - 40; }      // ↑ はジャンプも兼ねるので、少し跳ねていても引ける
  function say(id, str, col) { var D = G.dun; if (D.hintT[id] > 0) return; D.hintT[id] = 300; X.toast(str, col || '#ffe04a'); }
  function focus(x, y, dur, fy) { var p = G.pl; G.dun.focus = { x: x, y: y, t: 0, dur: dur, px: p.x, py: fy != null ? fy : p.y }; p.ground = true; }
  function openDoor(id, msg) {
    var D = G.dun; D.open[id] = true; D.anim[id] = 0; rebuild();
    R.snd('levelup'); X.shake(3); if (msg) X.toast(msg, '#ffe04a');
  }
  function update() {
    if (!X) X = R.GX;
    var D = G.dun, p = G.pl, I = R.input, i, e, id;
    if (!D) return;
    for (id in D.hintT) if (D.hintT[id] > 0) D.hintT[id]--;
    for (id in D.anim) if (D.anim[id] < 1) D.anim[id] = Math.min(1, D.anim[id] + 1 / 40);
    if (D.flashCd > 0) D.flashCd--;
    if (D.parryCd > 0) D.parryCd--;
    if (D.fx) { D.fx.t++; if (D.fx.t > 24) D.fx = null; }
    G.terminals.forEach(function (tm, n) { if (tm.on) D.tm[n] = true; });
    // 跳ね橋が下りる
    if (D.open.br && D.bridgeT < 80) { D.bridgeT++; if (D.bridgeT % 10 === 0) R.snd('land'); if (D.bridgeT === 80) { rebuild(); X.shake(7); R.snd('hit_heavy'); X.dust(6230, F1, 14); } }
    // 見せたい所へカメラを向ける（その間、黒瀬はその場で待つ）
    var f = D.focus;
    if (f) { f.t++; p.x = f.px; p.y = f.py; p.vx = 0; p.vy = 0; p.inv = Math.max(p.inv, 2); if (f.t >= f.dur) D.focus = null; return; }
    if (G.state !== 'play') return;
    var inside = p.x >= DX0 && p.x < DX1;
    // 罠: 棘の穴・炉・塔の床の棘
    if (inside && !G.bossDefeated) {
      if (inPit(p.x, p.y)) { hurtDirect(14, '棘の穴 ― 手前へ戻された'); return; }
      if (inForge(p.x, p.y)) { hurtDirect(16, '炉の火 ― 手前へ戻された'); return; }
      if (p.ground && Math.abs(p.y - DSPIKE[2]) < 2 && p.x > DSPIKE[0] && p.x < DSPIKE[1]) { hurtDirect(12, '床の棘 ― 崩れる足場を渡れ'); return; }
      if (p.ground && X.standAt(p.x - 10, p.y) && X.standAt(p.x + 10, p.y) && !(Math.abs(p.y - DSPIKE[2]) < 2 && p.x > DSPIKE[0] - 12 && p.x < DSPIKE[1] + 12) && !onCrumble(p)) D.safe = { x: p.x, y: p.y };
    }
    for (i = 0; i < G.enemies.length; i++) {      // 敵も、穴と炉に落ちれば倒れる
      e = G.enemies[i]; if (e.dead || e.dying || e.gone || e.type === 'drone' || e === G.boss) continue;
      if (inPit(e.x, e.y) || inForge(e.x, e.y)) { X.text(e.x, e.y - 30, inPit(e.x, e.y) ? 'PIT!' : 'BURN!', '#ffd36a', true); X.styleAdd(30, 'ENV KILL'); X.killEnemy(e, 1); }
    }
    // 待ち伏せの間は、その階の天井より上へ出られない
    if (G.amb && G.arenaY != null) { var top = G.arenaY - 124 + 32; if (p.y < top) { p.y = top; if (p.vy < 0) p.vy = 0; } }
    // 部屋に入ったら、名前を出す
    var rm = roomAt(p.x, p.y - 6);
    if (rm && !D.seen[rm.id]) { D.seen[rm.id] = true; if (rm.id !== 'hall' && rm.id !== 'roof') X.toast('― ' + rm.name + ' ―', '#d9c8ff'); }
    var up = I.hit.up, act = up || (p.st === 'attack' && p.stT === 6);
    // レバー（地下牢の奥）: 兵舎の落とし格子が上がる
    if (!D.lever.L1 && atFloor(LEVER[0], LEVER[1], 22)) {
      if (act) { D.lever.L1 = true; openDoor('g1', 'レバーを引いた ― 兵舎の落とし格子が上がった！　昇降機で 1 階へ'); focus(3470, 150, 120, FB); return; }
      say('lever', '↑ でレバーを引く');
    }
    // 巻き上げ機（塔の屋上）: 落とし戸が開き、跳ね橋が下りる
    if (!D.lever.W && atFloor(WINCH[0], WINCH[1], 26)) {
      var a3 = amb('A3');
      if (a3 >= 0 && !G.ambDone[a3]) say('winch0', '騎士たちを退けてから');
      else if (act) {
        D.lever.W = true; D.open.tr = true; D.open.br = true; D.bridgeT = 0; D.anim.tr = 0; rebuild();
        R.snd('levelup'); X.toast('巻き上げ機を回した ― 跳ね橋が下りる！　落とし戸から、東の広間へ', '#ffe04a');
        focus(6200, 120, 150, FT); return;
      } else say('winch', '↑ で巻き上げ機を回す');
    }
    // 鍵の扉・落とし格子・跳ね橋の前で
    for (id in DOORS) {
      var d = DOORS[id], r = d.r; if (!closed(id) || d.kind === 'hatch' || d.kind === 'trap') continue;
      if (Math.abs(p.x - (r[0] + r[2] / 2)) > r[2] / 2 + 14 || p.y < r[1] + 20 || p.y > r[1] + r[3] + 2) continue;
      if (d.kind === 'door' && D.keys[d.key]) { openDoor(id, d.key === 'iron' ? '鉄の鍵で、塔の扉を開けた' : '金の鍵で、宝物庫の扉を開けた'); continue; }
      if (d.kind === 'door') say(id, d.key === 'iron' ? '鉄の扉 ― 鍵がかかっている。地下牢の牢番が、鍵を持っていたはずだ' : '金の扉 ― 宝物庫。兵舎のどこかに鍵があるはずだ');
      else if (d.kind === 'gate') say(id, '落とし格子 ― 下りている。地下牢の奥に、巻き上げのレバーがあったはずだ');
      else if (d.kind === 'bridge') say(id, '跳ね橋が上がっている ― 塔の屋上の巻き上げ機で下ろせるはずだ');
    }
  }
  function onCrumble(p) { var C = G.crumbles || []; for (var i = 0; i < C.length; i++) if (Math.abs(p.y - C[i].y) < 1.5 && p.x > C[i].x - 6 && p.x < C[i].x + C[i].w + 6) return true; return false; }

  // カメラ: 足もとの階に合わせて上下する（50_game.js の updatePlay から。false なら、ふつうのカメラ）
  function cam(p) {
    var D = G.dun; if (!D) return false;
    var f = D.focus;
    if (f) {
      var k = f.t < 40 ? f.t / 40 : f.t > f.dur - 30 ? (f.dur - f.t) / 30 : 1, tx = clamp(f.x - R.W / 2, 0, G.S.len - R.W), ty = clamp(150 - f.y, -150, 300);
      var bx = clamp(p.x - R.W * 0.42, 0, G.S.len - R.W), by = clamp(192 - D.foot, -150, 300);
      G.cam.x = bx + (tx - bx) * R.ease(Math.max(0, k)); G.cam.y = by + (ty - by) * R.ease(Math.max(0, k)); D.camX = G.cam.x;
      return true;
    }
    if (p.x < DX0 - 10 || p.x > MOAT[1]) { D.camX = G.cam.x; return false; }
    if (p.ground) D.foot = p.y;
    var t = 192 - D.foot, sy = p.y + t;
    if (sy < 96) t = 96 - p.y; if (sy > 236) t = 236 - p.y;
    t = clamp(t, -150, 300);
    var dy = t - (G.cam.y || 0);
    G.cam.y = (G.cam.y || 0) + dy * (Math.abs(dy) > 60 ? 0.16 : 0.1);
    D.camX = G.cam.x;
    return true;
  }
  function deathY(x) { return x >= DX0 && x < DX1 ? 470 : R.H + 60; }
  function inside() { if (!G.S || !G.S.dun) return false; var cx = G.cam.x + R.W / 2; return cx > DX0 + 20 && cx < DX1; }

  // ---- 敵を倒したとき・宝・鍵 ----
  function onKill(e) {
    var D = G.dun; if (!D) return;
    if (e.qi != null) D.dead[e.qi] = true;
    if (e.key === 'iron' && !D.keyDrop) {      // 牢番の鍵: 牢の床の、穴でない所に残る
      var kx = clamp(e.x, 3244, 3390); D.keyDrop = [kx, FB - 12];
      G.items.push({ type: 'ikey', x: kx, y: FB - 12, t: 0, open: false });
      X.text(kx, FB - 40, '鍵を落とした', '#ffe8a0'); X.fx({ type: 'ring', x: kx, y: FB - 14, life: 22, r: 30, col: '#ffe8a0' });
    }
  }
  function pickup(it) {
    var D = G.dun, p = G.pl; if (!D) return;
    if (it.type === 'ikey') { D.keys.iron = true; X.toast('鉄の鍵を手に入れた ― 塔の扉が開けられる', '#ffe8a0'); }
    else if (it.type === 'gkey') { D.keys.gold = true; X.toast('金の鍵を手に入れた ― 宝物庫の扉が開けられる', '#ffe04a'); }
    R.snd('levelup'); p.joyT = 70; X.burst(it.x, it.y, 14, ['#ffe04a', '#ffffff'], 2.8, 24);
  }
  function relic(it) {
    var D = G.dun; if (!D) return;
    D.got[it.relic] = true;
    X.toast('宝 ' + relicN() + '/5 ― ' + (RELICS[it.relic] || '古い宝'), '#ffe04a'); R.snd('levelup');
    X.dropItem('crystal', it.x - 14, it.y - 18); X.dropItem('crystal', it.x + 14, it.y - 18); X.gainExp(40);
  }
  function seal(id, on) { if (!G.dun) return; G.dun.seal[id] = on; rebuild(); if (on) { R.snd('hit_heavy'); X.shake(4); } }

  // ---- 黒瀬の新しい技 ----
  var PARRY = { parry: true, seq: [[0, 'combo', 0], [18, 'atk', 0]], dur: 26, h0: 99, h1: 0, dmg: 0, kb: 0, snd: 'whoosh', sndAt: 0, cancel: 99, stop: 0 };
  var RIPOSTE = null;
  function riposte() {
    if (!RIPOSTE) { RIPOSTE = {}; var b = R.ATK.kurenai.dash, k; for (k in b) RIPOSTE[k] = b[k]; RIPOSTE.dmg = 46; RIPOSTE.kb = 5.5; RIPOSTE.fin = true; RIPOSTE.riposte = true; }
    return RIPOSTE;
  }
  function flash() {
    if (!X) X = R.GX;
    var D = G.dun, p = G.pl; if (!D || G.state !== 'play') return;
    if (p.st === 'hurt' || p.st === 'special' || p.st === 'cross') return;
    if (G.sth && !G.sth.done) { R.snd('deny'); say('flash0', 'いまは光らせられない ― 見つかってしまう', '#ff9db8'); return; }
    if (D.flashCd > 0) { R.snd('deny'); return; }
    D.flashCd = 300; D.fx = { x: p.x + p.face * 8, y: p.y - 24, face: p.face, t: 0 };
    R.snd('shutter'); G.flash = Math.max(G.flash, 0.3); X.shake(2);
    var n = 0;
    G.enemies.forEach(function (e) {
      if (e.dead || e.dying || e.gone) return;
      var dx = (e.x - p.x) * p.face, dy = Math.abs((e.y - (e.h || 20) / 2) - (p.y - 18));
      if (dx < -12 || dx > 160 || dy > 50 + dx * 0.35) return;
      if (e.type === 'kcap' || e.type === 'ksol' || e.type === 'kshield' || e.type === 'kbow' || e.type === 'kheavy') { if (R.KCap.dazzle(e, 'FLASH!')) n++; return; }
      if (e === G.boss || e.type === 'noma' || e.type === 'karate' || e.type === 'photo') return;      // 中ボス・ボスには効かない
      e.stun = 80; e.vx = 0; e.aim = 0; n++; X.text(e.x, e.y - (e.h || 20) - 8, 'FLASH!', '#ffffff', true);
    });
    if (n) X.styleAdd(20 + n * 10, 'FLASH');
  }
  function parry() {
    if (!X) X = R.GX;
    var D = G.dun, p = G.pl; if (!D || G.state !== 'play') return;
    if (p.st === 'hurt' || p.st === 'special' || p.st === 'cross' || p.st === 'dash') return;
    if (p.st === 'attack' && (p.atk === PARRY || (p.atk && p.atk.kusari))) return;
    if (D.parryCd > 0) return;
    D.parryCd = 34; X.startAttack(PARRY); p.vx *= 0.3;
  }
  function parrying() { var p = G.pl; return p.st === 'attack' && p.atk === PARRY && p.stT <= 16; }
  function parryOK(x, y, noRip) {
    var p = G.pl;
    R.snd('guard'); X.text(p.x + p.face * 6, p.y - 44, 'PARRY!', '#ffe04a', true); X.styleAdd(50, 'PARRY');
    G.hitstop = Math.max(G.hitstop, 7); G.flash = Math.max(G.flash, 0.15); X.shake(3);
    X.fx({ type: 'ring', x: p.x + p.face * 10, y: p.y - 20, life: 16, r: 30, col: '#ffe04a' }); X.burst(p.x + p.face * 12, p.y - 20, 12, ['#ffe04a', '#ffffff', '#aebcff'], 3.4, 18);
    p.inv = Math.max(p.inv, 24); G.dun.parryCd = 0;
    if (noRip) { p.st = 'free'; return; }
    // 斬り返し: 前にいる敵を崩して、踏みこんで斬る
    G.enemies.forEach(function (e) {
      if (e.dead || e.dying || e.gone) return;
      var dx = (e.x - p.x) * p.face; if (dx < -16 || dx > 80 || Math.abs(e.y - p.y) > 50) return;
      if (e.sol || e.type === 'kcap') R.KCap.dazzle(e, 'BREAK!'); else if (e !== G.boss && e.type !== 'noma') e.stun = Math.max(e.stun || 0, 40);
    });
    X.startAttack(riposte());
  }
  function parryHit(dmg, dir, big) { if (!parrying()) return false; parryOK(); return true; }

  // ---- 城の奥の絵（40_stage.js の buildCastle から。世界の座標で描く）----
  function spikesAt(P, x, w, y, c1, c2) {
    for (var i = 0; i + 6 <= w; i += 6) {
      P.poly([[x + i, y], [x + i + 3, y - 9], [x + i + 6, y]], c1 || '#a8a4b8');
      P.poly([[x + i + 2, y], [x + i + 3, y - 7], [x + i + 4, y]], c2 || '#e8e4f8');
    }
  }
  function paint(P, c, r, S, H) {
    var B = H.bricks, ST = H.ST, x, y, i, k, q, gr;
    // 1. 城の奥の石（全体を暗い石積みに）。上は空（城の屋根の線）
    B(P, r, DX0, -150, MOAT[0] - DX0, 570, false);
    c.fillStyle = 'rgba(6,4,16,.5)'; c.fillRect(DX0, -150, MOAT[0] - DX0, 570);
    // 城の屋根の胸壁（空との境い目）
    for (x = DX0; x < 5384; x += 22) { B(P, r, x, -166, 12, 16, false); P.rect(x, -166, 12, 1, ST[4]); }
    P.rect(DX0, -150, 5384 - DX0, 1, ST[4]);
    c.globalCompositeOperation = 'destination-out'; c.fillRect(5400, -300, 552, 212); c.fillRect(5968, -300, 182, 212); c.globalCompositeOperation = 'source-over';      // 塔の屋上と、その東は空
    for (x = 5968; x < MOAT[0]; x += 22) { B(P, r, x, -104, 12, 16, false); P.rect(x, -104, 12, 1, ST[4]); }
    // 2. 部屋の中（奥の壁）
    ROOMS.forEach(function (q) {
      if (q.sky) return;
      B(P, r, q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0, false);
      c.fillStyle = q.id === 'forge' ? 'rgba(40,8,4,.55)' : q.id === 'cell' ? 'rgba(4,10,12,.58)' : 'rgba(10,6,24,.42)'; c.fillRect(q.x0, q.y0, q.x1 - q.x0, q.y1 - q.y0);
      gr = c.createLinearGradient(0, q.y0, 0, q.y0 + 30); gr.addColorStop(0, 'rgba(0,0,0,.55)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); c.fillStyle = gr; c.fillRect(q.x0, q.y0, q.x1 - q.x0, 30);      // 天井の下の影
    });
    // 穴・縦穴（床を抜けた所）
    [[2440, F1, 60, 16], [3424, F1, 64, 16], [3100, F2, 60, 16], [3600, F2, 60, 16], [4200, F2, 60, 16], [5800, FT, 60, 16], [5880, -72, 56, 140],
     [2630, FB, 60, 40], [2880, FB, 120, 40], [3150, FB, 80, 40]].forEach(function (h) { P.rect(h[0], h[1], h[2], h[3], '#0c0918'); });
    // 3. 部屋ごとの飾り
    // 大広間: 柱・旗・松明・紅いじゅうたん・吊り燭台
    for (x = 2010; x < 3470; x += 240) { B(P, r, x, 68, 16, 124, true); P.rect(x - 3, 68, 22, 5, ST[4]); P.rect(x - 3, 186, 22, 6, ST[4]); }
    for (x = 2130; x < 3400; x += 240) { H.flag(P, x, 82, 18, 46); }
    for (x = 2070; x < 3460; x += 240) H.sconce(P, c, x, 150);
    for (x = 2200; x < 3400; x += 480) { P.rect(x, 68, 1, 30, '#2a2438'); P.rect(x - 14, 98, 30, 3, '#5a4a30'); for (k = 0; k < 4; k++) { P.rect(x - 12 + k * 8, 92, 2, 6, '#c8b060'); P.px(x - 12 + k * 8, 90, '#ffd36a'); } }
    P.rect(1950, F1 - 3, 490, 3, '#5a0a1a'); P.rect(2500, F1 - 3, 924, 3, '#5a0a1a');
    // 地下牢: 牢の格子・鎖・水たまり・緑がかった灯り
    for (x = 2320; x < 3480; x += 96) {
      if (x > 2600 && x < 2700 || x > 2860 && x < 3000 || x > 3130 && x < 3230) continue;
      P.rect(x, 246, 58, 86, '#05070a'); P.rect(x - 3, 243, 64, 4, '#3a3e4c');
      for (k = 2; k < 58; k += 7) P.rect(x + k, 247, 2, 85, '#4a4e5c');
      P.rect(x, 280, 58, 2, '#4a4e5c');
      if (r() < 0.5) { P.rect(x + 20, 300, 18, 2, '#2a2420'); P.rect(x + 24, 296, 3, 4, '#3a3028'); }      // 牢の中の古い寝台
    }
    for (x = 2350; x < 3480; x += 140) { var ln = 14 + (r() * 22 | 0); for (k = 0; k < ln; k += 2) P.px(x, 210 + k, '#6a6478'); P.rect(x - 2, 210 + ln, 5, 3, '#4a4458'); }
    for (x = 2340; x < 3480; x += 230) { P.rect(x - 2, 270, 6, 2, '#5a4a30'); var gg = c.createRadialGradient(x + 1, 264, 1, x + 1, 264, 26); gg.addColorStop(0, 'rgba(120,255,180,.30)'); gg.addColorStop(1, 'rgba(60,200,140,0)'); c.fillStyle = gg; c.fillRect(x - 26, 238, 54, 54); P.rect(x - 1, 262, 4, 7, '#5af0a0'); P.rect(x, 259, 2, 4, '#c8ffe0'); }
    [[2330, 18], [2760, 22], [3300, 26]].forEach(function (w) { P.ell(w[0], FB - 1, w[1], 2, '#1a2a3a'); P.rect(w[0] - w[1] + 4, FB - 2, 6, 1, '#4a7a9a'); });
    PITS.forEach(function (q) { spikesAt(P, q[0], q[1] - q[0], 372); c.fillStyle = 'rgba(120,10,30,.25)'; c.fillRect(q[0], 352, q[1] - q[0], 20); });
    // レバーの台（動く柄は 55_render.js の後で描く）
    P.rect(LEVER[0] - 10, FB - 8, 20, 8, '#2a2e3a'); P.rect(LEVER[0] - 10, FB - 8, 20, 1, '#6a7484');
    // 兵舎: 二段の寝台・槍かけ・たる・小さな窓
    for (x = 3540; x < 4280; x += 150) {
      P.rect(x, 120, 56, 3, '#4a3020'); P.rect(x, 160, 56, 3, '#4a3020'); P.rect(x, 120, 3, 72, '#2a1a10'); P.rect(x + 53, 120, 3, 72, '#2a1a10');
      P.rect(x + 4, 116, 48, 4, '#6a5a70'); P.rect(x + 4, 156, 48, 4, '#6a5a70');
    }
    for (x = 3610; x < 4280; x += 300) { P.rect(x, 96, 2, 96, '#3a2a1a'); P.rect(x + 26, 96, 2, 96, '#3a2a1a'); for (k = 0; k < 4; k++) { P.rect(x + 3 + k * 6, 82, 1, 108, '#8a8f9c'); P.poly([[x + 2 + k * 6, 84], [x + 3.5 + k * 6, 76], [x + 5 + k * 6, 84]], '#c8ccd6'); } }
    for (x = 3680; x < 4280; x += 260) { P.rect(x, 176, 14, 16, '#4a3020'); P.rect(x, 180, 14, 1, '#2a1a10'); P.rect(x, 186, 14, 1, '#2a1a10'); }
    P.rect(3690, 104, 60, 4, '#4a3020');      // 鍵の棚（足場の下の板）
    // 炉（入れない。2 階の床の穴から見える）: 溶けた鉄の床と、炎の光
    gr = c.createLinearGradient(0, 68, 0, F1); gr.addColorStop(0, 'rgba(255,80,20,.05)'); gr.addColorStop(1, 'rgba(255,120,30,.55)'); c.fillStyle = gr; c.fillRect(FORGE[0], 68, FORGE[1] - FORGE[0], 124);
    P.rect(FORGE[0], 172, FORGE[1] - FORGE[0], 20, '#c8401a');
    for (x = FORGE[0]; x < FORGE[1]; x += 5) { P.rect(x, 172 + (r() * 4 | 0), 3, 2, r() < 0.5 ? '#ff9a3a' : '#ffe08a'); }
    for (x = FORGE[0] + 60; x < FORGE[1] - 40; x += 210) { P.rect(x, 100, 60, 72, '#1a0a08'); P.rect(x + 14, 120, 32, 30, '#ff6a1a'); P.rect(x + 20, 126, 20, 18, '#ffd36a'); P.rect(x + 24, 68, 12, 32, '#1a0a08'); }
    for (x = FORGE[0] + 30; x < FORGE[1]; x += 90) { var cl = 20 + (r() * 40 | 0); for (k = 0; k < cl; k += 2) P.px(x, 68 + k, '#3a2018'); P.rect(x - 3, 68 + cl, 7, 5, '#2a1410'); }
    [[4440, 80], [4700, 120], [5000, 120]].forEach(function (g2) { var lg = c.createLinearGradient(0, F2, 0, 68); lg.addColorStop(0, 'rgba(255,170,60,.9)'); lg.addColorStop(1, 'rgba(255,80,20,.6)'); c.fillStyle = lg; c.fillRect(g2[0], F2, g2[1], 16); });
    // 回廊（2 階）: アーチの窓（月あかり）・肖像画・甲冑・紅い敷物
    for (x = 2960; x < 5360; x += 200) {
      if (x > 4180 && x < 4300) continue;
      P.rect(x, -50, 26, 60, '#0e1430'); P.ell(x + 12.5, -50, 13, 14, '#0e1430');
      c.fillStyle = 'rgba(150,170,255,.10)'; c.fillRect(x, -50, 26, 60);
      P.rect(x + 12, -62, 2, 72, ST[3]); P.rect(x, -18, 26, 2, ST[3]); P.rect(x - 3, 10, 32, 3, ST[4]);
    }
    for (x = 3060; x < 5300; x += 400) { P.rect(x, -46, 34, 42, '#5a4020'); P.rect(x + 3, -43, 28, 36, '#1a1428'); P.ell(x + 17, -28, 8, 10, '#3a3048'); P.rect(x + 9, -18, 16, 10, '#2a2040'); }      // 肖像画
    for (x = 3260; x < 5300; x += 400) { P.rect(x, 18, 12, 34, '#3a3e4c'); P.rect(x + 2, 6, 8, 12, '#4a4e5c'); P.rect(x + 3, 9, 6, 2, '#0a0a10'); P.rect(x - 2, 24, 16, 3, '#4a4e5c'); }      // 甲冑
    [[2906, 3100], [3160, 3600], [3660, 4200], [4260, 4440], [4520, 4700], [4820, 5000], [5120, 5394]].forEach(function (q2) { P.rect(q2[0], F2 - 3, q2[1] - q2[0], 3, '#5a0a1a'); });
    // 宝物庫: 金の山・宝の棚
    for (x = 2716; x < 2880; x += 40) { P.rect(x, -40, 30, 3, '#4a3020'); P.rect(x + 4, -48, 6, 8, '#c8a040'); P.rect(x + 16, -46, 8, 6, '#8a6aa0'); }
    P.poly([[2716, F2], [2740, 36], [2770, F2]], '#c8a040'); P.poly([[2800, F2], [2830, 30], [2870, F2]], '#c8a040'); for (k = 0; k < 18; k++) P.px(2720 + (r() * 150 | 0), 34 + (r() * 16 | 0), '#ffe08a');
    // 塔: 丸い窓と、らせん階段の影
    for (y = -60; y < 40; y += 50) { P.disc(5480, y, 9, '#0e1430'); P.rect(5479, y - 9, 2, 18, ST[3]); }
    for (k = 0; k < 9; k++) P.rect(5620 + (k % 3) * 30 - (k / 3 | 0) * 10, -60 + k * 12, 34, 3, '#1a1428');
    spikesAt(P, DSPIKE[0], DSPIKE[1] - DSPIKE[0], DSPIKE[2], '#ff2e88', '#ffb0e0');
    // 東の広間: 大きな扉の枠（跳ね橋へ）・旗・松明
    B(P, r, 6110, 68, 32, 124, true); P.rect(6110, 68, 32, 2, ST[5]);
    for (x = 5460; x < 6100; x += 200) H.flag(P, x, 82, 18, 46);
    for (x = 5520; x < 6100; x += 200) H.sconce(P, c, x, 150);
    // 塔の屋上: 後ろの胸壁・帝国の旗の柱
    for (x = 5400; x < 5952; x += 20) { B(P, r, x, FT - 26, 12, 26, false); P.rect(x, FT - 26, 12, 1, ST[4]); }
    P.rect(5700, FT - 120, 3, 94, '#3a3e4c'); H.flag(P, 5703, FT - 118, 22, 40);
    // 4. 床・壁・天井の石（上面を明るく）
    SOL.forEach(function (s) {
      if (s[2] > 600 && s[3] > 100) return;      // 大きな岩は、奥の石のまま
      B(P, r, s[0], s[1], s[2], s[3], true);
      P.rect(s[0], s[1], s[2], 1, '#e8d8ff'); P.rect(s[0], s[1] + 1, s[2], 1, '#a88ad8'); P.rect(s[0], s[1] + 2, s[2], 1, ST[4]);
      if (s[2] > s[3]) H.moss(P, r, s[0], s[0] + s[2], s[1] + 3);
    });
    // 屋上の小塔の上
    [5384, 5952].forEach(function (x2) { for (k = 0; k < 2; k++) { B(P, r, x2 - 2 + k * 10, -252, 7, 12, true); } P.rect(x2, -240, 16, 1, '#e8d8ff'); });
  }

  // ---- 毎フレームの絵（55_render.js の renderMid。fg は世界の y に合わせて平行移動済み）----
  function draw(g, cam) {
    var D = G.dun, p = G.pl, t = G.t, i, x, y, k, a, e; if (!D) return;
    var vis = function (xx) { return xx - cam > -80 && xx - cam < R.W + 80; };
    // 扉
    for (var id in DOORS) {
      var d = DOORS[id], r = d.r; if (!vis(r[0])) continue;
      x = Math.round(r[0] - cam); y = r[1];
      var op = !closed(id), an = op ? (D.anim[id] == null ? 1 : D.anim[id]) : 0;
      if (d.kind === 'gate') {      // 落とし格子: 開くと上がる
        var lift = Math.round(an * 110);
        g.fillStyle = '#2a2e3a'; for (k = 0; k < 3; k++) g.fillRect(x + 1 + k * 4, y - lift, 2, r[3] - 6);
        for (k = 0; k < 6; k++) g.fillRect(x - 1, y + 12 + k * 20 - lift, r[2] + 2, 2);
        g.fillStyle = '#8a8f9c'; for (k = 0; k < 3; k++) g.fillRect(x + 1 + k * 4, y + r[3] - 8 - lift, 2, 3);
      } else if (d.kind === 'door') {      // 鍵の扉: 開くと消える（光の粒）
        if (an >= 1) continue;
        g.globalAlpha = 1 - an;
        g.fillStyle = d.key === 'gold' ? '#5a4010' : '#2a2e3a'; g.fillRect(x - 1, y, r[2] + 2, r[3]);
        g.fillStyle = d.key === 'gold' ? '#c8a040' : '#5a6070'; g.fillRect(x, y + 2, r[2], 2); g.fillRect(x, y + r[3] - 6, r[2], 2); g.fillRect(x, y + 40, r[2], 2); g.fillRect(x, y + 80, r[2], 2);
        g.fillStyle = d.key === 'gold' ? '#ffe04a' : '#c8ccd6'; g.fillRect(x + 4, y + 58, 4, 6); g.fillStyle = '#05050a'; g.fillRect(x + 5, y + 60, 2, 3);
        if (!op && (t >> 4) % 2 && Math.abs(p.x - r[0]) < 80) { g.fillStyle = d.key === 'gold' ? '#ffe04a' : '#e8e8f0'; g.fillRect(x + 5, y + 50, 2, 3); }
        g.globalAlpha = 1;
      } else if (d.kind === 'hatch') {      // 待ち伏せの間だけ、紅い光の柵でふさがる
        if (op) continue;
        g.globalAlpha = 0.4 + 0.2 * Math.sin(t * 0.3); g.fillStyle = '#ff2e48'; g.fillRect(x, y + 4, r[2], 8);
        g.globalAlpha = 1; g.fillStyle = '#ff7a8a'; for (k = 0; k < r[2]; k += 8) g.fillRect(x + k, y + 2, 2, 12);
      } else if (d.kind === 'trap') {      // 落とし戸: 開くと下へたれる
        if (op) { g.fillStyle = '#4a3020'; g.fillRect(x, y + 14, 4, 40); g.fillRect(x + r[2] - 4, y + 14, 4, 40); continue; }
        g.fillStyle = '#4a3020'; g.fillRect(x, y, r[2], 10); g.fillStyle = '#6a4a30'; g.fillRect(x, y, r[2], 2);
        g.fillStyle = '#2a1a10'; for (k = 8; k < r[2]; k += 12) g.fillRect(x + k, y + 2, 1, 8);
        g.fillStyle = '#8a8f9c'; g.fillRect(x + 4, y + 4, 6, 2); g.fillRect(x + r[2] - 10, y + 4, 6, 2);
      } else if (d.kind === 'bridge') {      // 跳ね橋: 上がっている間は立ったまま。下りるとき倒れてくる
        var u = op ? Math.min(1, D.bridgeT / 80) : 0, ang = -Math.PI / 2 * (1 - R.ease(u)), hx = Math.round(BRIDGE[0] - cam), hy = F1;
        g.save(); g.translate(hx, hy); g.rotate(ang);
        g.fillStyle = '#3a2414'; g.fillRect(0, -10, BRIDGE[2], 12); g.fillStyle = '#6a4428'; g.fillRect(0, -10, BRIDGE[2], 2);
        g.fillStyle = '#2a1a10'; for (k = 10; k < BRIDGE[2]; k += 14) g.fillRect(k, -8, 1, 10);
        g.fillStyle = '#5a6070'; g.fillRect(BRIDGE[2] - 6, -12, 6, 16);
        g.restore();
        if (u < 1) { g.strokeStyle = '#6a6478'; g.lineWidth = 1; g.beginPath(); g.moveTo(hx + 0.5, 70); g.lineTo(hx + Math.cos(ang) * BRIDGE[2] + 0.5, hy + Math.sin(ang) * BRIDGE[2]); g.stroke(); }
        if (!op) { g.fillStyle = '#2a2e3a'; g.fillRect(x, y, r[2], r[3]); g.fillStyle = '#5a6070'; for (k = 0; k < 5; k++) g.fillRect(x, y + 10 + k * 24, r[2], 2); }
      }
    }
    // レバー
    if (vis(LEVER[0])) {
      x = Math.round(LEVER[0] - cam); y = LEVER[1] - 8;
      a = D.lever.L1 ? 0.7 : -0.7;
      g.strokeStyle = '#8a8f9c'; g.lineWidth = 2; g.beginPath(); g.moveTo(x, y); g.lineTo(x + Math.sin(a) * 18, y - Math.cos(a) * 18); g.stroke();
      g.fillStyle = D.lever.L1 ? '#3ae070' : '#ff3048'; g.fillRect(Math.round(x + Math.sin(a) * 18) - 2, Math.round(y - Math.cos(a) * 18) - 2, 5, 5);
      if (!D.lever.L1 && near(LEVER[0], LEVER[1], 60, 30)) arrow(g, x, y - 34, t);
    }
    // 巻き上げ機
    if (vis(WINCH[0])) {
      x = Math.round(WINCH[0] - cam); y = WINCH[1];
      g.fillStyle = '#3a2414'; g.fillRect(x - 16, y - 20, 4, 20); g.fillRect(x + 12, y - 20, 4, 20);
      g.fillStyle = '#5a6070'; g.beginPath(); g.arc(x, y - 16, 9, 0, Math.PI * 2); g.fill();
      a = D.lever.W ? t * 0.2 : 0; g.strokeStyle = '#c8ccd6'; g.lineWidth = 2;
      for (k = 0; k < 4; k++) { g.beginPath(); g.moveTo(x, y - 16); g.lineTo(x + Math.cos(a + k * Math.PI / 2) * 13, y - 16 + Math.sin(a + k * Math.PI / 2) * 13); g.stroke(); }
      g.strokeStyle = '#8a8478'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + 9, y - 16); g.lineTo(x + 60, y - 2); g.stroke();
      if (!D.lever.W && near(WINCH[0], WINCH[1], 70, 30)) arrow(g, x, y - 40, t);
    }
    // 鍵
    for (i = 0; i < G.items.length; i++) {
      var it = G.items[i]; if ((it.type !== 'ikey' && it.type !== 'gkey') || !vis(it.x)) continue;
      x = Math.round(it.x - cam); y = Math.round(it.y + Math.sin((t + it.x) * 0.08) * 2);
      var gold = it.type === 'gkey', c1 = gold ? '#ffe04a' : '#c8ccd6', c2 = gold ? '#a07818' : '#6a7080';
      g.globalAlpha = 0.35 + 0.2 * Math.sin(t * 0.15); g.fillStyle = c1; g.beginPath(); g.arc(x, y, 10, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.fillStyle = c2; g.fillRect(x - 7, y - 3, 6, 6); g.fillStyle = c1; g.fillRect(x - 6, y - 2, 4, 4); g.fillStyle = '#05050a'; g.fillRect(x - 5, y - 1, 2, 2);
      g.fillStyle = c1; g.fillRect(x - 1, y - 1, 9, 2); g.fillRect(x + 5, y + 1, 2, 3); g.fillRect(x + 2, y + 1, 2, 2);
    }
    // 目がくらんだ敵の星
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i]; if (e.dead || !(e.stun > 0) || !vis(e.x)) continue;
      for (k = 0; k < 3; k++) { a = t * 0.15 + k * 2.1; g.fillStyle = k % 2 ? '#ffe04a' : '#ffffff'; g.fillRect(Math.round(e.x - cam + Math.cos(a) * 10), Math.round(e.y - (e.h || 20) - 6 + Math.sin(a) * 3), 2, 2); }
    }
    // 騎士の構え（受け流しの間）: 前に光の盾
    if (parrying()) {
      x = Math.round(p.x - cam + p.face * 12); y = Math.round(p.y - 20);
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.6 + 0.3 * Math.sin(t * 0.8);
      for (k = -5; k <= 5; k++) { g.fillStyle = k % 2 ? '#aebcff' : '#ffffff'; g.fillRect(x + p.face * (3 - Math.abs(k) * 0.6) - 1, y + k * 3.4, 2, 3); }
      g.restore();
    }
    // フラッシュの光（前へ広がる扇）
    if (D.fx) {
      var fx = D.fx, u2 = fx.t / 24;
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 * (1 - u2);
      var gx = Math.round(fx.x - cam), grd = g.createRadialGradient(gx, fx.y, 2, gx, fx.y, 170);
      grd.addColorStop(0, 'rgba(255,255,255,1)'); grd.addColorStop(0.4, 'rgba(255,250,220,.6)'); grd.addColorStop(1, 'rgba(255,240,200,0)');
      g.fillStyle = grd; g.beginPath(); g.moveTo(gx, fx.y); g.arc(gx, fx.y, 170, fx.face > 0 ? -0.55 : Math.PI - 0.55, fx.face > 0 ? 0.55 : Math.PI + 0.55); g.closePath(); g.fill();
      g.restore();
    }
  }
  function arrow(g, x, y, t) {
    var b = (t >> 3) % 2;
    g.fillStyle = '#120a30'; g.fillRect(x - 7, y - 1 + b, 14, 12);
    g.fillStyle = '#ffe04a'; g.fillRect(x - 1, y + 2 + b, 2, 7); g.fillRect(x - 3, y + 4 + b, 6, 1); g.fillRect(x - 2, y + 3 + b, 4, 1);
  }

  // ---- 右上の地図（60_hud.js の minimap から。1920x1080 の座標）----
  function minimap(g, x, y, w, h, T) {
    var D = G.dun, p = G.pl; if (!D) return;
    var bx = x + 14, by = y + 12, sx = (w - 28) / (MOAT[1] - DX0), sy = (h - 40) / (FB + 10 - (-210));
    function rx(v) { return bx + (v - DX0) * sx; } function ry(v) { return by + (v + 210) * sy; }
    ROOMS.forEach(function (q) {
      var seen = D.seen[q.id] || q.off;
      g.fillStyle = q.off ? 'rgba(200,70,30,.45)' : seen ? (q.sky ? 'rgba(90,80,180,.6)' : '#6a54c0') : 'rgba(80,70,140,.25)';
      g.fillRect(rx(q.x0), ry(q.y0), (q.x1 - q.x0) * sx, (q.y1 - q.y0) * sy);
      if (seen && !q.off) { g.fillStyle = '#b49cff'; g.fillRect(rx(q.x0), ry(q.y1) - 2, (q.x1 - q.x0) * sx, 2); }
    });
    g.fillStyle = 'rgba(80,70,140,.5)'; g.fillRect(rx(MOAT[0]), ry(F1) - 1, (MOAT[1] - MOAT[0]) * sx, 2);
    for (var id in DOORS) {
      var d = DOORS[id]; if (d.kind === 'hatch') continue;
      var cl = closed(id);
      g.fillStyle = !cl ? '#3ae070' : d.kind === 'door' ? (d.key === 'gold' ? '#ffe04a' : '#c8ccd6') : '#ff3048';
      g.fillRect(rx(d.r[0] + d.r[2] / 2) - 4, ry(d.r[1] + d.r[3] / 2) - 6, 8, 12);
    }
    G.items.forEach(function (it) { if (it.relic && !it.open && D.seen[(roomAt(it.x, it.y - 10) || {}).id]) { g.fillStyle = (G.t >> 4) % 2 ? '#ffe04a' : '#c07818'; g.fillRect(rx(it.x) - 4, ry(it.y) - 8, 8, 8); } });
    var px = rx(clamp(p.x, DX0, MOAT[1])), py = ry(p.y - 16);
    g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(px, py - 9); g.lineTo(px + 8, py); g.lineTo(px, py + 9); g.lineTo(px - 8, py); g.fill();
    g.fillStyle = '#ff3048'; g.beginPath(); g.moveTo(px, py - 6); g.lineTo(px + 5, py); g.lineTo(px, py + 6); g.lineTo(px - 5, py); g.fill();
    var rm = roomAt(p.x, p.y - 6);
    T(g, rm ? rm.name : '城の奥', x + 14, y + h - 10, 22, '#ffffff', 'left', null, '#120a30', 5);
    T(g, '宝 ' + relicN() + '/5', x + w - 14, y + h - 10, 22, '#ffe04a', 'right', null, '#120a30', 5);
  }
  // ---- HUD（交錯ゲージの場所に、フラッシュのたまり具合・鍵）----
  function hud(g, T, panel) {
    var D = G.dun; if (!D) return;
    var k = 1 - D.flashCd / 300, full = D.flashCd <= 0;
    T(g, 'フラッシュ', 703, 186, 24, full && (G.t >> 4) % 2 ? '#ffffff' : '#ffe8a0', 'left', null, '#120a30', 6);
    panel(g, 830, 162, 180, 26, 6, '#15122e', full ? '#ffe8a0' : '#ffffff', 4);
    if (k > 0) { g.fillStyle = full ? '#ffffff' : '#c8b878'; g.fillRect(836, 168, 168 * k, 14); }
    var kx = 1030;
    if (D.keys.iron) { keyIcon(g, kx, 175, '#c8ccd6', '#6a7080'); kx += 48; }
    if (D.keys.gold) { keyIcon(g, kx, 175, '#ffe04a', '#a07818'); kx += 48; }
  }
  function keyIcon(g, x, y, c1, c2) {
    g.fillStyle = '#120a30'; g.fillRect(x - 4, y - 16, 44, 32);
    g.fillStyle = c2; g.fillRect(x, y - 10, 16, 20); g.fillStyle = c1; g.fillRect(x + 3, y - 7, 10, 14); g.fillStyle = '#120a30'; g.fillRect(x + 6, y - 3, 4, 6);
    g.fillStyle = c1; g.fillRect(x + 16, y - 3, 20, 6); g.fillRect(x + 28, y + 3, 4, 7); g.fillRect(x + 21, y + 3, 4, 5);
  }

  R.Dungeon = {
    MOAT: MOAT, start: start, update: update, cam: cam, deathY: deathY, inside: inside, onKill: onKill, pickup: pickup, relic: relic, seal: seal,
    flash: flash, parry: parry, parrying: parrying, parryOK: parryOK, parryHit: parryHit, paint: paint, draw: draw, minimap: minimap, hud: hud,
    ROOMS: ROOMS, DOORS: DOORS
  };
})();
