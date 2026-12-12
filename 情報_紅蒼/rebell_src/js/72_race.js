// 第2章 第5話（開聞岳）: バイクで山を登るレース。R.Race（入口の形は 70_shooter.js の R.Shooter・71_vshooter.js の R.VShooter と同じ。50_game.js の R.shooterOf が S.shooter === 'race' で選ぶ）。
//   三ノ宮先生が作った登山用バイクに、紅（運転）と蒼（うしろで刀）が 2 人乗り。バイクのうしろから見て、奥へ向かって走る（2026-12-01 の要望）。
//   登山道は山をぐるりと左回りに登る（2 合目 → 10 合目）。道の右は谷側の崖で、下に海が見える。左の空には、近づいてくる山頂。
//   ・↑ 加速 / ↓ 減速 / ←→ ハンドル / Shift ターボ（電池）/ Space ジャンプ / J 蒼の刀 / F 紅蒼交錯（ゲージ 100）/ 1 回復薬。
//   ・速いほど視界が広がり、速さの線が出る。道の上の加速板に乗ると一気に加速。ジャンプ台で宙に浮き、道の上に着地すると NICE、長く飛ぶと BIG AIR。
//   ・疾走感（2026-12-02）: 速さを上げた（最高 138 / ターボ 184 / 加速板 214）。道の両側の杭・道ばたの木・つづく鳥居・落石よけの屋根が流れていく。
//     ターボと加速板では、奥へ吸いこまれるぶれ・残像・水色の速さの線。きれいな着地のあとは少し加速。兵をすれすれで抜くと NEAR MISS（電池がたまる）。
//     エンジンと風の音（R.engine → 10_codex_audio.js の setEngine）。右下は弧の速さメーター。
//   ・カーブでは外（谷側）へ流される。崖から落ちるとダメージ。溶岩の地割れは跳び越える。
//   ・じゃまをするもの: 帝国のバイク兵（体当たり・地雷を落とす・盾で 2 回斬らないと倒れない）/ 岩・倒木・ぬかるみ・噴気・柵・転がる岩・地割れ / ドローンの爆弾・砲台の砲弾・落石（落ちる所に赤い印）。
//   ・体力 = バイクの耐久（100）。回復薬で修理。0 でゲームオーバー。5 合目を過ぎていれば、そこから再開。
//   ・区間: 森（2〜4 合目）→ 帝国の検問 → 崖ぞいのヘアピン（5 合目）→ 溶岩の原 → 岩場（落石）→ 霧 → 雲の上 → 最後の追いこみ → 大ジャンプで山頂。
//   会話のキー: kaimon（スタートの前）/ kaimon_end（山頂で帝国騎士が待つ）。R.TALKS に無ければ飛ばす。
//   画面: 480x270 の裏キャンバス（空・道・まわりの物・敵）。その上に、細かい層のバイクと二人（2 倍の細かさ）。
//   道の描き方は、区間（SEG）ごとに奥へ投影する、よくある疑似 3D のやり方。絵はこのファイルの中で作る（二人のうしろ姿の行は 71_vs_art.js と同じ。騎士は 09_knight_art.js）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var SEGL = 200, ROADW = 1500, CAMH = 880, CAMD = 1 / Math.tan(50 * PI / 180), DRAWD = 150, RUMBLE = 3;
  var PZ = CAMH * CAMD;                  // カメラからバイクまでの奥行き
  var CD = CAMD;                         // いまの視界（速いほど小さく = 広い）
  // 速さ（2026-12-02「より疾走感を」で上げた。前は 118 / 158 / 178 / 78）。ターボと加速板は、ふだんの最高速よりはっきり速い
  var GRAV = 2.0, VMAX = 138, VTURBO = 184, VBOOST = 214, VCRUISE = 92, VSLOW = 44, VOFF = 50;
  var CLIFF = 1.42;                      // 谷側の崖のふち（道の横の位置）
  var LANE = [-0.62, 0, 0.62];           // 台本のレーン（0 = 左、1 = まん中、2 = 右）→ 道の横の位置（-1〜1 が道）
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', tamarin: '#7dffb0', sannomiya: '#8ab8ff' };
  var Z = null, built = false, rng = Math.random, seedN = null, ckpt = 0;
  var cv = null, gx = null, SPR = {}, BIKE = null;
  var KNIGHT_IMG = null;      // 山頂に立つ帝国騎士（09_knight_art.js）。ステージが始まる前に読みこんでおく
  if (window.REBELL_KNIGHT && window.REBELL_KNIGHT.stand) { KNIGHT_IMG = new Image(); KNIGHT_IMG.src = window.REBELL_KNIGHT.stand; }

  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(a, b, t) { return a + (b - a) * ((-Math.cos(t * PI) / 2) + 0.5); }

  // ================================================================ 道（区間の列）
  var SEG = [], LEN = 0, SUMMIT = 0, CK_Z = 0, M = {};
  var LONG = 2.0;      // 区間の長さの倍率（目で見て決めた）
  function lastY() { return SEG.length ? SEG[SEG.length - 1].p2.w.y : 0; }
  function lastC() { return SEG.length ? SEG[SEG.length - 1].curve : 0; }
  function addSeg(curve, y) {
    var n = SEG.length;
    SEG.push({ i: n, curve: curve, spr: [], p1: { w: { y: lastY(), z: n * SEGL }, c: {}, s: {} }, p2: { w: { y: y, z: (n + 1) * SEGL }, c: {}, s: {} }, clip: H, ramp: false, gap: false, boost: null });
  }
  function mark(k) { M[k] = SEG.length; }
  // n 区間で、曲がり curve に入って出る。そのあいだに climb だけ登る（ゆるい起伏つき）
  function road(n, curve, climb) {
    n = Math.round(n * LONG);
    var e = Math.min(30, Math.floor(n / 4)), y0 = lastY(), i;
    for (i = 0; i < n; i++) {
      var c = i < e ? ease(0, curve, i / e) : i >= n - e ? ease(curve, 0, (i - (n - e)) / e) : curve;
      addSeg(c, y0 + climb * ((i + 1) / n) + Math.sin(SEG.length / 23) * 90 * Math.min(1, i / 20, (n - 1 - i) / 20));
    }
  }
  function rampAt(h) { var y0 = lastY(), c = lastC(); for (var i = 1; i <= 4; i++) { addSeg(c, y0 + h * i / 4); SEG[SEG.length - 1].ramp = true; } addSeg(c, y0 + 20); }
  function hill(n, h) { n = Math.round(n * LONG); var y0 = lastY(), c = lastC(); for (var i = 0; i < n; i++) addSeg(c, y0 + Math.sin(PI * (i + 1) / n) * h + 10 * (i + 1) / n); }
  // 溶岩の地割れ（n 区間）。宙にいないと落ちる
  function gapAt(n) { var y0 = lastY(), c = lastC(); for (var i = 0; i < n; i++) { addSeg(c, y0 - 20 * (i + 1)); SEG[SEG.length - 1].gap = true; } }
  function boost(s, x, n) { for (var i = 0; i < (n || 3); i++) if (SEG[s + i]) SEG[s + i].boost = x; }

  var SCRIPT = [], GOME = [];
  function put(kind, s, x, o) { var e = { kind: kind, s: s, x: x }; for (var k in (o || {})) e[k] = o[k]; SCRIPT.push(e); }
  function P(kind, s, lane, o) { put(kind, s, lane === -1 ? 0 : LANE[lane], o); }
  (function course() {
    road(40, 0, 30); mark('start');
    mark('f1'); road(110, -3.5, 1300);
    mark('f2'); road(80, 4.5, 900);
    rampAt(260); mark('r1');
    road(90, -5.5, 1200); mark('f3');
    hill(36, 300); hill(36, 300);
    mark('f4'); road(80, 5.5, 900);
    road(90, -4.5, 1100);
    mark('gate'); road(60, 0, 300);                 // 帝国の検問
    mark('hair'); road(110, -7, 1500);              // 崖ぞいのヘアピン（5 合目）
    mark('lava'); road(70, 3.5, 700);              // 溶岩の原
    rampAt(280); gapAt(3); mark('g1');
    road(100, -5.5, 1300);
    hill(30, 280); hill(30, 280);
    mark('lava2'); road(80, 6, 1000);
    rampAt(300); gapAt(4); mark('g2');
    road(90, -5, 1200);
    mark('rock'); road(110, -6.5, 1600);           // 岩場（落石）
    road(80, 5.5, 1000);
    mark('narrow'); road(100, -5.5, 1400);         // 岩のすき間
    mark('fog'); road(90, -3.5, 1100);             // 霧
    road(70, 4, 900); mark('cloud');               // 雲の上
    mark('final'); road(110, -5, 1500);            // 最後の追いこみ
    rampAt(320); road(50, 0, 500); mark('sprint');
    road(40, -2, 300); rampAt(420); mark('leap');  // 山頂への大ジャンプ
    SUMMIT = SEG.length * SEGL + SEGL * 6;
    road(110, 0, 0);
    LEN = SUMMIT; CK_Z = (M.hair + 40) * SEGL;
    GOME.push({ n: 2, z: SEGL * 6 });
    [3, 4].forEach(function (g2) { GOME.push({ n: g2, z: Math.round(CK_Z * (g2 - 2) / 3) }); });
    GOME.push({ n: 5, z: CK_Z });
    [6, 7, 8, 9].forEach(function (g2) { GOME.push({ n: g2, z: Math.round(CK_Z + (SUMMIT - CK_Z) * (g2 - 5) / 5) }); });
    GOME.push({ n: 10, z: SUMMIT });
    // ---- 加速板
    boost(M.f1 + 40, 0); boost(M.f2 + 100, LANE[2]); boost(M.f4 + 100, LANE[0]); boost(M.lava + 95, 0); boost(M.lava2 + 110, 0);
    boost(M.cloud + 10, 0); boost(M.cloud + 40, LANE[0]); boost(M.final + 230, 0); boost(M.sprint - 70, 0); boost(M.sprint + 10, 0, 4); boost(M.sprint + 40, 0, 4);
    // ---- 台本
    var r = R.rng ? R.rng(20261201) : Math.random, s;
    // 森
    P('rider', M.f1 + 70, 0, { mode: 'ahead' }); P('rock', M.f1 + 110, 2); P('rock', M.f1 + 120, 0); P('mud', M.f1 + 150, 1, { len: 8 });
    P('item', M.f1 + 150, 0, { it: 'bat' });
    P('rider', M.f2 + 20, 2, { mode: 'behind' }); P('rider', M.f2 + 30, 0, { mode: 'behind' });
    P('barr', M.f2 + 60, 0); P('barr', M.f2 + 75, 2); P('barr', M.f2 + 90, 1);
    P('log', M.f3 + 40, -1); P('drone', M.f3 + 60, 1); P('rider', M.f3 + 90, 1, { mode: 'ahead', bomber: true }); P('rock', M.f3 + 130, 0); P('rock', M.f3 + 130, 1);
    P('item', M.f3 + 50, 2, { it: 'fix' });
    P('rider', M.f4 + 20, 1, { mode: 'ahead', shield: true }); P('mud', M.f4 + 50, 2, { len: 7 }); P('drone', M.f4 + 130, 0); P('log', M.f4 + 200, -1);
    P('rider', M.f4 + 230, 0, { mode: 'behind' });
    // 帝国の検問: 柵のジグザグ・砲台・ゲートの向こうから飛び出すバイク兵
    P('turret', M.gate + 5, 0); P('barr', M.gate + 20, 0); P('barr', M.gate + 20, 2); P('barr', M.gate + 45, 1); P('barr', M.gate + 45, 2); P('turret', M.gate + 60, 0);
    P('barr', M.gate + 70, 0); P('barr', M.gate + 70, 1);
    P('rider', M.gate + 95, 0, { mode: 'ahead', shield: true }); P('rider', M.gate + 100, 2, { mode: 'ahead', bomber: true }); P('rider', M.gate + 110, 1, { mode: 'behind' });
    // 崖ぞいのヘアピン（5 合目）
    P('item', M.hair + 60, 0, { it: 'fix' }); P('drone', M.hair + 110, 1); P('rider', M.hair + 150, 2, { mode: 'behind' });
    // 溶岩の原: 噴気・地割れ・地雷のバイク兵
    P('vent', M.lava + 20, 0); P('vent', M.lava + 40, 2); P('vent', M.lava + 60, 1); P('vent', M.lava + 75, 0);
    P('rider', M.g1 + 30, 1, { mode: 'ahead', bomber: true }); P('vent', M.g1 + 60, 2); P('vent', M.g1 + 80, 0); P('rock', M.g1 + 110, 1);
    P('drone', M.g1 + 140, 2); P('mud', M.g1 + 170, 0, { len: 9 }); P('item', M.g1 + 200, 2, { it: 'bat' });
    P('vent', M.lava2 + 30, 1); P('vent', M.lava2 + 50, 2); P('rider', M.lava2 + 70, 0, { mode: 'ahead', shield: true });
    P('drone', M.g2 + 30, 1); P('rider', M.g2 + 60, 2, { mode: 'behind' }); P('rider', M.g2 + 64, 0, { mode: 'behind' }); P('log', M.g2 + 120, -1);
    // 岩場: 落石・砲台・転がる岩
    P('fall', M.rock, -1, { until: M.rock + 300, every: 55 });
    P('turret', M.rock + 40, 0); P('roll', M.rock + 80, 0); P('rock', M.rock + 110, 2); P('turret', M.rock + 150, 0); P('roll', M.rock + 200, 0);
    P('rider', M.rock + 220, 1, { mode: 'ahead', bomber: true }); P('turret', M.rock + 260, 0); P('roll', M.rock + 290, 0); P('item', M.rock + 240, 0, { it: 'fix' });
    // 岩のすき間（3 本のうち 2 本がふさがる）
    [[0, 1], [1, 2], [0, 2], [0, 1], [1, 2], [0, 2]].forEach(function (q, i) { q.forEach(function (l) { P('rock', M.narrow + 15 + i * 25, l); }); });
    P('rider', M.narrow + 30, 1, { mode: 'behind' }); P('drone', M.narrow + 90, 1);
    // 霧
    P('drone', M.fog + 30, 0); P('drone', M.fog + 70, 2); P('vent', M.fog + 100, 1); P('rider', M.fog + 120, 0, { mode: 'ahead', shield: true }); P('roll', M.fog + 140, 0);
    // 雲の上・最後の追いこみ
    P('rider', M.cloud + 60, 0, { mode: 'ahead', bomber: true }); P('rider', M.cloud + 66, 1, { mode: 'ahead', shield: true }); P('rider', M.cloud + 72, 2, { mode: 'ahead' });
    P('fall', M.final, -1, { until: M.final + 200, every: 45 });
    P('turret', M.final + 30, 0); P('rider', M.final + 60, 1, { mode: 'behind' }); P('rider', M.final + 64, 2, { mode: 'behind' }); P('log', M.final + 120, -1);
    P('drone', M.final + 150, 1); P('turret', M.final + 170, 0); P('barr', M.final + 200, 0); P('barr', M.final + 200, 1);
    P('item', M.final + 90, 1, { it: 'fix' });
    // 星（得点）を、ところどころに。ジャンプ台の先の空にも
    for (s = 30; s < M.leap; s += 22 + (r() * 18 | 0)) P('item', s, r() * 3 | 0, { it: 'star' });
    SEG.forEach(function (q, i) { if (q.ramp && !(SEG[i + 1] && SEG[i + 1].ramp)) { put('item', i + 9, 0, { it: i % 3 ? 'star' : 'bat', alt: 260 }); put('item', i + 13, 0, { it: 'star', alt: 220 }); } });
    SCRIPT.sort(function (a, b) { return a.s - b.s; });
  })();
  function segAt(z) { var i = Math.floor(z / SEGL); return SEG[clamp(i, 0, SEG.length - 1)]; }
  function roadY(z) { var s = segAt(z), t = clamp((z % SEGL) / SEGL, 0, 1); return lerp(s.p1.w.y, s.p2.w.y, t); }
  // 景色の区間: 0 森 / 1 低い木（検問とヘアピン）/ 4 溶岩の原 / 2 岩場 / 3 雲の上
  function zoneOf(z) { var i = z / SEGL; return i < M.gate ? 0 : i < M.lava ? 1 : i < M.rock ? 4 : i < M.cloud ? 2 : 3; }

  // まわりの景色（区間に置く飾り）: 左 = 山の上り斜面（木・岩・合目の看板）、右 = 谷側の崖（柵の杭だけ。その先は海）
  //   道のすぐ横を流れていく物（両側の杭・道ばたの木）を多めにして、速さが目で分かるようにしてある（2026-12-02）
  function decorate() {
    var r = R.rng ? R.rng(9241) : Math.random;
    SEG.forEach(function (s, i) {
      if (i * SEGL > SUMMIT) return;
      var zn = zoneOf(i * SEGL), im = zn === 0 ? 'tree' : zn === 1 ? 'shrub' : 'boulder';
      if (i % 2 === 0) s.spr.push({ img: 'post', x: 1.2, w: 70 });
      else s.spr.push({ img: 'post', x: -1.16, w: 70 });      // 山側にも、杭（谷側と互い違い）
      if (r() < (zn === 0 ? 0.6 : zn === 1 ? 0.35 : 0.25)) s.spr.push({ img: im, x: -1.35 - r() * 2.2, w: zn === 0 ? 900 : zn === 1 ? 600 : 520 });
      if (r() < (zn === 0 ? 0.4 : 0.15)) s.spr.push({ img: im, x: -1.4 - r() * 1.0, w: zn === 0 ? 760 : 480 });
      if (zn === 0 && i % 5 === 2) s.spr.push({ img: 'tree', x: -1.3 - r() * 0.25, w: 820 });      // 道ばたの木（すぐ横を流れる）
      if (zn >= 1 && zn !== 3 && i % 40 === 0) s.spr.push({ img: 'flag', x: -1.25, w: 260 });      // 帝国の旗
    });
    GOME.forEach(function (q) { var s = SEG[Math.floor(q.z / SEGL)]; if (s) s.spr.push({ img: 'sign' + q.n, x: -1.3, w: 420 }); });
    SEG[M.start - 20].spr.push({ img: 'torii', x: 0, w: ROADW * 2.8 });
    for (var k = 1; k <= 9; k++) SEG[M.start + k * 7].spr.push({ img: 'torii', x: 0, w: ROADW * 2.8 });      // 登山口の、つづく鳥居（くぐり抜ける）
    SEG[M.gate + 85].spr.push({ img: 'gate', x: 0, w: ROADW * 2.9 });
    for (var j = M.rock + 312; j < M.rock + 372; j += 5) SEG[j].spr.push({ img: 'shed', x: 0, w: ROADW * 3.0 });      // 岩場の、落石よけの屋根（柱が流れていく）
    var top = Math.floor(SUMMIT / SEGL) + 22; SEG[top].spr.push({ img: 'shrine', x: -0.95, w: 1300 });
  }

  // ================================================================ 状態
  function newZ() {
    return {
      t: 0, idleT: 0, state: 'ready', paused: false, ev: 0, endT: 0, overT: 0, cdT: 0, slashT: 0, slashCd: 0,
      pos: 0, x: 0, spd: 0, alt: 0, vy: 0, air: false, airT: 0, lean: 0, crashT: 0, inv: 0, mud: false, off: false, boostT: 0,
      hp: 100, bat: 60, cross: 0, crossT: 0, kills: 0, hits: 0, nice: 0, score: 0, shown: 0, bgX: 0,
      foes: [], obs: [], items: [], shots: [], fx: [], pops: [], speech: null, speechCd: 0, gome: 2, gomeT: 0, flash: 0, shake: 0,
      fallZone: null, nextFall: 0, tut: 0, banner: null, slowT: 0, climax: false, clouded: false
    };
  }
  function pz() { return Z.pos + PZ; }
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: text, t: dur || 80 }; Z.speechCd = (dur || 80) + 50; }
  function pop(s, c, big) { Z.pops.push({ s: s, c: c || '#ffffff', t: 46, x: 960 + (rng() - 0.5) * 160, y: 640, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 110, T: t || 110 }; }
  function hurt(dmg, why) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Race.debug.god) return false;
    Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; Z.inv = 70; Z.shake = 7; Z.flash = 0.35; Z.boostT = 0; R.snd('hurt');
    if (Z.hp <= 0) { Z.state = 'over'; Z.overT = 110; Z.crashT = 999; R.snd('explosion'); fxBoom(pz(), Z.x, 0, true); say('aoi', '紅っ……！', 90, true); }
    else if (why === 'crash' || why === 'fall' || Z.hp < 35) say(why === 'fall' ? 'aoi' : why === 'crash' ? 'kurenai' : 'aoi', why === 'fall' ? '紅、崖！　山側へ寄せて！' : why === 'crash' ? 'いったぁ……！　まだまだ！' : 'バイク、もう限界かも……！', 70);
    return true;
  }
  function crash(dmg, why) { if (Z.crashT > 0) return false; if (hurt(dmg || 14, why || 'crash')) { Z.crashT = 46; Z.spd = Math.min(Z.spd, 20); return true; } return false; }

  // ================================================================ 置くもの・敵
  function spawnFrom(e) {
    var z = e.s * SEGL + SEGL / 2;
    switch (e.kind) {
      case 'rock': Z.obs.push({ kind: 'rock', z: z, x: e.x, w: 0.34, h: 150, hp: 2 }); break;
      case 'barr': Z.obs.push({ kind: 'barr', z: z, x: e.x, w: 0.42, h: 160, hp: 1 }); break;
      case 'log': Z.obs.push({ kind: 'log', z: z, x: 0, w: 2.4, h: 110, hp: 99 }); break;
      case 'mud': Z.obs.push({ kind: 'mud', z: z, x: e.x, w: 0.5, h: 0, len: (e.len || 6) * SEGL }); break;
      case 'vent': Z.obs.push({ kind: 'vent', z: z, x: e.x, w: 0.3, h: 0, ph: (e.s * 7) % 150 }); break;
      case 'turret': Z.foes.push({ kind: 'turret', z: z, x: -1.7, hp: 1, cd: 30, t: 0, fire: 0 }); break;
      case 'roll': Z.foes.push({ kind: 'roll', z: z, x: -2.1, hp: 2, t: 0, on: false, rot: 0 }); break;
      case 'item': Z.items.push({ it: e.it, z: z, x: e.x, alt: e.alt || 70 }); break;
      case 'drone': Z.foes.push({ kind: 'drone', z: pz() + 4000, x: e.x, alt: 700, hp: 1, t: 0, drops: 0, cd: 70, leave: false }); break;
      case 'rider':
        var o = { kind: 'rider', x: e.x, hp: e.shield ? 2 : 1, shield: !!e.shield, bomber: !!e.bomber, t: 0, cd: 0, ram: 0, mcd: 40 };
        if (e.mode === 'behind') { o.z = pz() - 1600; o.spd = Math.max(Z.spd + 30, 150); o.cruise = 112 + rng() * 18; }
        else { o.z = Math.max(z, pz() + 3600); o.spd = 72 + rng() * 18; o.cruise = o.spd; }
        o.mode = e.mode; Z.foes.push(o);
        if (Z.tut < 3) { Z.tut = 3; say('aoi', '帝国のバイク兵……！　J で斬るね。', 90, true); }
        else if (o.shield && !Z.saidShield) { Z.saidShield = true; say('aoi', '盾持ち……！　二回、斬らないと。', 90, true); }
        else if (o.bomber && !Z.saidBomb) { Z.saidBomb = true; say('kurenai', 'あいつ、うしろに何か落としてく！', 90, true); }
        break;
      case 'fall': Z.fallZone = { until: e.until * SEGL, every: e.every }; Z.nextFall = Z.t + 20; say('kurenai', 'うわっ、上から岩が！　赤い印をよけて！', 90, true); break;
    }
  }
  function drop(kind, z, x, T, from) { Z.shots.push({ kind: kind, z: z, x: x, T: T, t: 0, fz: from ? from.z : z, fx: from ? from.x : x, fa: from ? from.alt : 2400 }); }
  function killFoe(e) {
    e.dead = true; Z.kills++; G.kills = (G.kills || 0) + 1; var pts = e.kind === 'turret' ? 800 : e.shield ? 700 : 400; Z.score += pts; Z.cross = Math.min(100, Z.cross + 6);
    fxBoom(e.z, e.x, e.kind === 'drone' ? e.alt : 60, e.kind !== 'drone'); pop(String(pts), '#ffe98a'); R.snd('enemy_die');
    if (R.GX && R.GX.gainExp) { var lv = G.pl.lv; R.GX.gainExp(1); G.toast = null; if (G.pl.lv > lv) pop('LEVEL UP!', '#ffe04a', true); }
  }
  function updFoes() {
    var P = pz(), i, e, play = Z.state === 'play';
    for (i = 0; i < Z.foes.length; i++) {
      e = Z.foes[i]; e.t++;
      if (e.kind === 'rider') {
        var dz = e.z - P;
        if (e.mode === 'behind' && dz > 300) e.spd += (e.cruise - e.spd) * 0.02;
        if (Math.abs(dz) < 1800 && --e.cd <= 0 && play) { e.tx = clamp(Z.x + (rng() - 0.5) * 0.2, -0.9, 0.9); e.cd = 30; }
        if (e.tx !== undefined) e.x += clamp(e.tx - e.x, -0.014, 0.014);
        e.x = clamp(e.x, -0.95, 0.95);
        e.z += e.spd;
        if (e.ram > 0) e.ram--;
        // 地雷を落とすバイク兵（前にいるあいだ）
        if (e.bomber && play && dz > 600 && dz < 5000 && --e.mcd <= 0) { e.mcd = 55; Z.obs.push({ kind: 'mine', z: e.z - 150, x: e.x, w: 0.22, h: 0, hp: 1 }); }
        if (play && !e.ram && Math.abs(dz) < 220 && Math.abs(e.x - Z.x) < 0.3 && Z.alt < 60) {
          e.ram = 40; R.snd('hit_heavy'); fxSpark(Z.x, 80, '#ffffff', 6);
          if (hurt(9, 'ram')) { Z.spd *= 0.7; Z.x += (Z.x < e.x ? -0.32 : 0.32); }
          e.spd *= dz > 0 ? 1.15 : 0.6;
        }
        // すれすれで追い抜いた（前にいた兵を、横すれすれで抜き去った）: NEAR MISS。風を切る音と、ターボの電池
        if (dz > 0) e.wasAhead = true;
        else if (e.wasAhead && !e.passed && dz < -60 && play && !e.ram && Math.abs(e.x - Z.x) < 0.55 && Z.spd > e.spd + 20) {
          e.passed = true; Z.nearN = (Z.nearN || 0) + 1; Z.bat = Math.min(100, Z.bat + 8); Z.score += 200; Z.cross = Math.min(100, Z.cross + 3);
          pop('NEAR MISS!', '#7af3ff', true); R.snd('whoosh'); Z.windT = 24;
          if (Z.nearN === 1) say('kurenai', 'すれすれで抜いたっ！　風、気持ちいいー！', 80, true);
        }
        for (var k = 0; k < Z.obs.length; k++) { var o = Z.obs[k]; if (o.h && !o.dead && Math.abs(e.x - o.x) < (o.w + 0.25) / 2 && Math.abs(e.z - o.z) < 120) { e.dead = true; fxBoom(e.z, e.x, 60, true); R.snd('explosion'); break; } }
        if (dz < -2500 || dz > 9000) e.gone = true;
      } else if (e.kind === 'drone') {
        var want = P + 2600 + Math.sin(e.t / 40) * 400;
        if (e.leave) { e.z += Z.spd + 40; e.alt += 12; } else e.z += clamp(want - e.z, -60, 60 + Z.spd);
        if (!e.leave) e.alt += ((e.t > 50 ? 420 : 700) - e.alt) * 0.04;
        e.x += clamp(Z.x - e.x, -0.012, 0.012);
        if (!e.leave && --e.cd <= 0 && play) { e.cd = 80; e.drops++; drop('bomb', P + Z.spd * 40 + 200, Z.x, 40, e); R.snd('enemy_shot'); if (e.drops >= 4) e.leave = true; }
        if (e.alt > 2500 || e.z < P - 500) e.gone = true;
      } else if (e.kind === 'turret') {
        var d2 = e.z - P;
        if (d2 < 8000 && d2 > 600 && --e.cd <= 0 && play) { e.cd = 70; e.fire = 10; drop('shell', P + Z.spd * 52 + 300, rng() < 0.6 ? Z.x : LANE[(rng() * 3) | 0], 52, { z: e.z, x: e.x, alt: 300 }); R.snd('fire'); }
        if (e.fire > 0) e.fire--;
        if (d2 < -800) e.gone = true;
      } else if (e.kind === 'roll') {
        // 転がる岩: 近づくと、山側から谷側へ道を横切る
        if (!e.on && e.z - P < 6100) e.on = true;
        if (e.on) { e.x += 0.024; e.rot += 0.3; }
        if (play && e.on && Math.abs(e.z - P - 60) < 190 && Math.abs(e.x - Z.x) < 0.34 && Z.alt < 140) { if (crash(14)) { e.dead = true; fxBoom(e.z, e.x, 60, true); R.snd('explosion'); } }
        if (e.x > 1.9 || e.z < P - 800) e.gone = true;
      }
    }
    Z.foes = Z.foes.filter(function (q) { return !q.dead && !q.gone; });
  }
  function updShots() {
    var P = pz();
    if (Z.fallZone && Z.state === 'play') {
      if (P > Z.fallZone.until) Z.fallZone = null;
      else if (Z.t >= Z.nextFall) { Z.nextFall = Z.t + Z.fallZone.every + (rng() * 25 | 0); drop('fall', P + Z.spd * 56 + 400 + rng() * 600, rng() < 0.6 ? Z.x : LANE[(rng() * 3) | 0], 56, null); }
    }
    for (var i = 0; i < Z.shots.length; i++) {
      var s = Z.shots[i]; s.t++;
      if (s.t >= s.T) {
        s.dead = true; fxBoom(s.z, s.x, 40, s.kind !== 'bomb'); R.snd(s.kind === 'fall' ? 'slam_red' : 'explosion');
        if (Z.state === 'play' && Math.abs(Z.x - s.x) < 0.34 && Math.abs(P - s.z) < 280 && Z.alt < 220) { if (hurt(s.kind === 'fall' ? 14 : 12, 'boom')) Z.spd *= 0.7; }
      }
    }
    Z.shots = Z.shots.filter(function (q) { return !q.dead; });
  }
  function ventOn(o) { var u = (Z.t + o.ph) % 130; return u >= 76 && u < 126; }
  function ventWarn(o) { var u = (Z.t + o.ph) % 130; return u >= 52 && u < 76; }
  function updObs() {
    var P = pz(), i, o;
    Z.mud = false;
    for (i = 0; i < Z.obs.length; i++) {
      o = Z.obs[i]; if (o.dead) continue;
      var dx = Math.abs(Z.x - o.x);
      if (o.kind === 'mud') { if (dx < o.w / 2 + 0.08 && P > o.z - 100 && P < o.z + o.len && Z.alt < 10) Z.mud = true; }
      else if (o.kind === 'vent') {
        if (ventOn(o) && Z.t % 3 === 0) Z.fx.push({ k: 'steam', z: o.z, x: o.x + (rng() - 0.5) * 0.08, alt: 20, va: 18 + rng() * 10, t: 0, T: 34 });
        if (ventOn(o) && dx < 0.25 && Math.abs(P - o.z) < 200 && Z.alt < 320) { if (hurt(10, 'vent')) { Z.vy = Math.max(Z.vy, 22); Z.air = true; } }
      } else if (o.kind === 'mine') {
        if (Z.state === 'play' && dx < 0.24 && Math.abs(P + 40 - o.z) < 150 && Z.alt < 50) { o.dead = true; fxBoom(o.z, o.x, 30, true); R.snd('explosion'); if (hurt(11, 'boom')) Z.spd *= 0.72; }
      } else if (Z.state === 'play' && Math.abs(P + 60 - o.z) < 130 && dx < (o.w + 0.26) / 2 && Z.alt < o.h) {
        crash();
        if (o.kind === 'log') { Z.pos = Math.min(Z.pos, o.z - PZ - 700); }
        else { o.dead = true; fxSpark(o.x, 60, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 10, o.z); }
      }
      if (o.z < P - 800) o.gone = true;
    }
    Z.obs = Z.obs.filter(function (q) { return !q.dead && !q.gone; });
  }
  function updItems() {
    var P = pz();
    for (var i = 0; i < Z.items.length; i++) {
      var it = Z.items[i];
      if (Math.abs(Z.x - it.x) < 0.3 && Math.abs(P - it.z) < 200 && Math.abs(Z.alt + 80 - it.alt) < 160) {
        it.dead = true; R.snd('pickup');
        if (it.it === 'bat') { Z.bat = Math.min(100, Z.bat + 35); pop('電池+', '#7af3ff'); }
        else if (it.it === 'fix') { Z.hp = Math.min(100, Z.hp + 25); pop('修理+', '#9dffb0'); say('kurenai', 'へへっ、先生の工具、助かる！', 60); }
        else { Z.score += 100; Z.cross = Math.min(100, Z.cross + 2); pop('100', '#ffe98a'); }
      }
      if (it.z < P - 600) it.dead = true;
    }
    Z.items = Z.items.filter(function (q) { return !q.dead; });
  }
  // 蒼の刀: 前（奥行き 1000 まで）の、近い横の位置の物を斬る。宙にいると、低いドローンにも届く
  function slash() {
    var P = pz(), i, hit = false;
    Z.slashT = 10; Z.slashCd = 16; R.snd(['slash_blue1', 'slash_blue2', 'slash_blue3'][Z.t % 3]);
    for (i = 0; i < Z.foes.length; i++) {
      var e = Z.foes[i], dz = e.z - P;
      if (e.kind === 'rider' && dz > -150 && dz < 1000 && Math.abs(e.x - Z.x) < 0.5 && Z.alt < 200) {
        if (e.hp > 1) { e.hp--; e.shield = false; e.spd *= 0.8; e.x += e.x > Z.x ? 0.2 : -0.2; fxSpark(e.x, 90, '#c8a0ff', 10, e.z); R.snd('guard'); pop('盾をくだいた！', '#c8a0ff'); }
        else killFoe(e);
        hit = true;
      }
      else if (e.kind === 'drone' && dz > 0 && dz < 1600 && Math.abs(e.x - Z.x) < 0.7 && e.alt - Z.alt < 480) { killFoe(e); hit = true; }
      else if (e.kind === 'roll' && e.on && dz > 0 && dz < 1000 && Math.abs(e.x - Z.x) < 0.5) { if (--e.hp <= 0) { e.dead = true; Z.score += 300; pop('300', '#ffe98a'); fxSpark(e.x, 70, '#8a7466', 14, e.z); R.snd('hit_heavy'); } else fxSpark(e.x, 80, '#ffffff', 5, e.z); hit = true; }
    }
    for (i = 0; i < Z.obs.length; i++) {
      var o = Z.obs[i], d = o.z - P;
      if ((o.kind === 'rock' || o.kind === 'barr' || o.kind === 'mine') && d > 0 && d < 1000 && Math.abs(o.x - Z.x) < 0.5 && Z.alt < 200) {
        if (--o.hp <= 0) { o.dead = true; Z.score += 150; pop('150', '#ffe98a'); if (o.kind === 'mine') fxBoom(o.z, o.x, 30, false); else fxSpark(o.x, 70, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 12, o.z); R.snd('hit_heavy'); }
        else fxSpark(o.x, 80, '#ffffff', 5, o.z);
        hit = true;
      }
    }
    if (hit) Z.cross = Math.min(100, Z.cross + 2);
  }
  function useCross() {
    if (Z.cross < 100) { R.snd('deny'); return; }
    var P = pz(); Z.cross = 0; Z.crossT = 50; Z.flash = 0.7; Z.shake = 8; R.snd('cross');
    Z.foes.forEach(function (e) { if (e.z > P - 1500 && e.z < P + 9000) { if (e.kind === 'roll') e.dead = true; else killFoe(e); } });
    Z.shots.forEach(function (s) { s.dead = true; });
    Z.obs.forEach(function (o) { if ((o.kind === 'rock' || o.kind === 'barr' || o.kind === 'mine') && o.z > P && o.z < P + 9000) { o.dead = true; fxSpark(o.x, 60, '#ffb8e6', 8, o.z); } });
    say('aoi', '紅蒼交錯――！', 60, true);
  }
  function usePotion() {
    var p = G.pl; if (!(p.potions > 0) || Z.hp >= 100) { R.snd('deny'); return; }
    p.potions--; Z.hp = Math.min(100, Z.hp + 50); R.snd('potion'); pop('修理+50', '#9dffb0');
  }

  // ================================================================ バイク
  function updBike() {
    var play = Z.state === 'play', target = VCRUISE, steer = 0, P, seg0 = segAt(pz());
    if (Z.inv > 0) Z.inv--;
    if (play && Z.crashT <= 0) {
      if (I.down.up || (I.touchOn && !I.down.down)) target = VMAX; else if (I.down.down) target = VSLOW;      // タッチでは、いつも加速（▼ で減速。指 2 本でハンドルと加速を同時に押さなくてよいように。2026-12-07）
      if (I.down.left) steer = -1; else if (I.down.right) steer = 1;
      if (I.down.dash && Z.bat > 0 && !Z.air) { target = VTURBO; Z.bat = Math.max(0, Z.bat - 0.24); Z.turbo = true; }
      else { Z.turbo = false; if (Z.spd > VMAX * 0.8 && Z.bat < 100) Z.bat = Math.min(100, Z.bat + 0.03); }      // 速く走っているあいだ、電池が少しずつたまる
      if (I.hit.jump && !Z.air) { Z.vy = 30; Z.air = true; Z.airT = 0; R.snd('jump'); }
      if (I.hit.attack && Z.slashCd <= 0) slash();
      if (I.hit.cross || I.hit.special) useCross();
      if (I.hit.potion) usePotion();
    } else if (!play) target = 0;
    // 加速板
    if (play && !Z.air && seg0.boost !== null && Math.abs(Z.x - seg0.boost) < 0.3) { if (Z.boostT < 50) { R.snd('dash'); if (!Z.boostN) say('kurenai', 'わわっ、加速板！　いっけーっ！', 70, true); Z.boostN = (Z.boostN || 0) + 1; } Z.boostT = 70; }
    if (Z.boostT > 0) { Z.boostT--; target = Math.max(target, VBOOST); }
    if (Z.state === 'goal' || Z.state === 'done') target = 0;
    Z.off = Math.abs(Z.x) > 1.02;
    if (Z.off && !Z.air) { target = Math.min(target, VOFF); if (Z.spd > VOFF + 10) Z.shake = Math.max(Z.shake, 2); }
    if (Z.mud) target = Math.min(target, 52);
    if (Z.crashT > 0) { Z.crashT--; target = 15; if (Z.crashT === 0) Z.inv = 60; }
    if (!play) Z.turbo = false;
    if (!Z.air) Z.spd += (target - Z.spd) * (target > Z.spd ? (Z.boostT > 0 ? 0.1 : 0.032) : 0.05);
    if (Z.state === 'goal' || Z.state === 'done') Z.spd *= 0.94;
    var k = Z.spd / VMAX, seg = segAt(pz());
    Z.x += steer * (0.019 + 0.019 * Math.min(1, k)) * (Z.air ? 0.6 : 1);
    Z.x -= seg.curve * 0.0016 * k * k * 1.6;        // カーブで外へ流される（左カーブなら谷側の右へ）
    if (Z.x < -1.6) { Z.x = -1.6; Z.spd *= 0.97; Z.shake = Math.max(Z.shake, 3); }      // 山側の斜面
    Z.lean += ((steer * 0.18) + seg.curve * -0.02 * k - Z.lean) * 0.2;
    Z.bgX -= seg.curve * k * 0.6;
    // 上下: 道の高さに沿う。道が急に下がると（ジャンプ台の先）宙に浮く
    var g0 = roadY(pz()); Z.pos += Z.spd; P = pz(); var g1 = roadY(P);
    var by = g0 + Z.alt + Z.vy; Z.vy -= GRAV;
    if (by <= g1) {
      if (Z.air && Z.airT > 18) land();
      Z.alt = 0; Z.air = false; Z.airT = 0; Z.vy = Math.max(0, (roadY(P + Z.spd) - g1));
      if (segAt(P).ramp) Z.vy = (roadY(P + Z.spd) - g1);
    } else { Z.alt = by - g1; if (Z.alt > 6 && !Z.air) { Z.air = true; Z.airT = 0; } if (Z.air) Z.airT++; }
    if (Z.air && Z.vy < -70) Z.vy = -70;
    // 落ちる: 谷側の崖の外、または溶岩の地割れの上で、地面にいるとき
    if (play && !Z.air && (Z.x > CLIFF || segAt(P).gap)) fall(segAt(P).gap);
  }
  // 落ちたら、ダメージ（無敵の間は無し）を受けて、道の上へもどる。地割れなら、割れ目の手前へ
  function fall(gap) {
    if (crash(15, 'fall')) { Z.flash = 0.6; Z.shake = 10; R.snd('slam_red'); }
    if (gap) { var s = segAt(pz()); while (s.i > 0 && s.gap) s = SEG[s.i - 1]; Z.pos = s.i * SEGL - PZ - 900; say('aoi', '地割れ……！　ジャンプ台で、勢いをつけて！', 100, true); }
    Z.x = 0.4; Z.spd = Math.min(Z.spd, 20);
  }
  function land() {
    if (Math.abs(Z.x) < 0.95) {
      var big = Z.airT > 48;
      Z.nice++; Z.spd = Math.min(VBOOST, Z.spd + (big ? 40 : 24)); Z.bat = Math.min(100, Z.bat + 14); Z.cross = Math.min(100, Z.cross + (big ? 14 : 8)); Z.score += big ? 800 : 300;
      Z.boostT = Math.max(Z.boostT, big ? 45 : 24);      // きれいに着地すると、少しのあいだ加速（着地の勢いのまま走り抜ける）
      pop(big ? 'BIG AIR!' : 'NICE!', big ? '#ff9ae0' : '#ffe04a', true); R.snd('rankup'); Z.shake = big ? 6 : 3;
      if (Z.nice === 1) say('kurenai', 'やったぁ、きれいに着地！', 60, true);
      else if (big && !Z.saidBig) { Z.saidBig = true; say('aoi', 'ふふっ、いま、空を飛んでたね。', 70, true); }
    } else { R.snd('land'); Z.spd *= 0.6; Z.shake = 6; if (Z.tut < 4) { Z.tut = 4; say('aoi', '宙でも ←→ で道の上へもどせるよ。', 100, true); } }
  }

  // ================================================================ 粒
  function fxSpark(x, alt, c, n, z) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, s = 0.004 + rng() * 0.01; Z.fx.push({ k: 'spark', z: z || pz(), x: x, alt: alt, vx: Math.cos(a) * s, va: Math.sin(a) * 18 + 10, t: 0, T: 16 + (rng() * 12 | 0), c: c }); } }
  function fxBoom(z, x, alt, big) { Z.fx.push({ k: 'boom', z: z, x: x, alt: alt, t: 0, T: big ? 30 : 22, big: big }); }
  function updFx() {
    Z.fx.forEach(function (p) { p.t++; p.x += p.vx || 0; p.alt += p.va || 0; if (p.k === 'spark') p.va -= 2.5; if (p.k === 'steam') p.va *= 0.97; });
    var P = Z.pos; Z.fx = Z.fx.filter(function (p) { return p.t < p.T && p.z > P; });
    Z.pops.forEach(function (p) { p.t--; p.y -= 1.6; }); Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
  }

  // ================================================================ 1 コマ
  function step() {
    var P;
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.slashT > 0) Z.slashT--;
    if (Z.slashCd > 0) Z.slashCd--;
    if (Z.crossT > 0) Z.crossT--;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.85;
    if (Z.windT > 0) Z.windT--;
    if (Z.state === 'count') {
      Z.cdT++;
      if (Z.cdT % 50 === 1 && Z.cdT < 150) R.snd('select');
      if (Z.cdT === 150) { Z.state = 'play'; R.snd('start'); say('kurenai', 'いっくよー！　つかまってて、蒼！', 90, true); }
    }
    if (Z.state === 'play' || Z.state === 'goal' || Z.state === 'over' || Z.state === 'count') {
      P = pz();
      while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].s * SEGL < P + DRAWD * SEGL * 0.7) { var e = SCRIPT[Z.ev++]; if (Z.state === 'play' || Z.state === 'count') spawnFrom(e); }
      updBike(); updFoes(); updShots(); updObs(); updItems();
    }
    updFx();
    P = pz();
    var si = P / SEGL;
    for (var i = 0; i < GOME.length; i++) if (P >= GOME[i].z && Z.gome < GOME[i].n) { Z.gome = GOME[i].n; Z.gomeT = 150; if (Z.gome > 2) R.snd('checkpoint'); }
    if (Z.gomeT > 0) Z.gomeT--;
    if (Z.state === 'play') {
      if (Z.tut < 2 && segAt(P + 3000).ramp) { Z.tut = 2; say('aoi', 'ジャンプ台！　そのまま、まっすぐ！', 90, true); }
      if (!Z.saidGate && si > M.gate - 30) { Z.saidGate = true; banner('帝国の検問', '#c8a0ff'); say('aoi', '帝国の検問……！　柵のすき間を抜けよう。', 100, true); }
      if (P >= CK_Z && ckpt === 0) { ckpt = 1; say('aoi', '5 合目。……半分、来たね。', 90, true); }
      if (!Z.saidHair && si > M.hair + 15) { Z.saidHair = true; say('kurenai', 'わっ、右、崖！　海があんなに下に……！', 100, true); }
      if (!Z.saidLava && si > M.lava) { Z.saidLava = true; banner('溶岩の原', '#ff8a5a'); say('aoi', '地面が熱い……。地割れの前は、ジャンプ台で跳ぼう。', 110, true); }
      if (!Z.saidFog && si > M.fog) { Z.saidFog = true; say('kurenai', '霧で前が見えない……！　蒼、しっかり見てて！', 100, true); }
      if (!Z.clouded && si > M.cloud) { Z.clouded = true; banner('雲の上へ！', '#ffffff'); Z.flash = 0.5; say('kurenai', 'わぁ……！　雲を抜けた！　空を走ってるみたい！', 110, true); }
      if (!Z.climax && si > M.final + 120) { Z.climax = true; banner('LAST SPURT', '#ff4fb0'); R.bgm('boss'); say('aoi', '山頂は、もうすぐ。紅、いっけー！', 90, true); }
      if (P >= SUMMIT) { Z.state = 'goal'; Z.endT = 90; Z.shots = []; Z.slowT = 60; Z.flash = 0.8; R.snd('finish'); banner('山頂到達！　924m', '#ffe04a', 200); say('kurenai', 'とうちゃーく！　10 合目、山頂だよ！', 140, true); }
    }
    if (Z.state === 'goal' && Z.spd < 1 && --Z.endT <= 0) {
      Z.state = 'done'; Z.foes = []; Z.shots = [];
      if (hasTalk('kaimon_end')) R.beginTalk('kaimon_end', { mid: true, onEnd: clear }); else clear();
    }
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L2 = R.TALKS && R.TALKS[k]; return !!(L2 && L2.length && R.beginTalk); }
  // 山頂の会話: 騎士が最後の台詞を言い終えたら、紫の風とともに消える（蒼「風みたいに、消えちゃった」）。会話を飛ばしたときも、消えたままにする
  function knightAlpha() { return !Z.knightGone ? 1 : Math.max(0, 1 - Z.knightT / 26); }
  function knightWatch() {
    if (Z.state !== 'done') return;
    if (Z.knightGone) { Z.knightT++; return; }
    var tk = G.talk, last = -1;
    if (tk && tk.key === 'kaimon_end') { tk.lines.forEach(function (ln, i) { if (ln.who === 'knight') last = i; }); if (last < 0 || tk.i <= last || tk.inT < 30) return; }
    else if (G.state === 'talk') return;
    Z.knightGone = true; Z.knightT = 0; R.snd('gust');
    var kz = (Math.floor(SUMMIT / SEGL) + 18) * SEGL;
    for (var i = 0; i < 64; i++) Z.fx.push({ k: 'wisp', z: kz + (rng() - 0.3) * 260, x: 0.04 + (rng() - 0.5) * 0.3, alt: 20 + rng() * 320, vx: 0.008 + rng() * 0.016, va: 1 + rng() * 4, t: -(i % 18), T: 56 + (rng() * 36 | 0), c: i % 3 ? '#d8b8ff' : i % 2 ? '#ffffff' : '#9a5af8' });
  }

  // ================================================================ 絵を作る
  function sprite(rows, pal, s) {
    s = s || 1;
    var Wd = rows[0].length, Hd = rows.length, a = can(Wd * s, Hd * s), g2 = a[1], x, y;
    for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) { var ch = rows[y].charAt(x); if (pal[ch]) { g2.fillStyle = pal[ch]; g2.fillRect(x * s, y * s, s, s); } }
    return a[0];
  }
  function paint(Wd, Hd, f) {
    var a = can(Wd, Hd), g2 = a[1], im = g2.createImageData(Wd, Hd), x, y, k, col = [];
    for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) col.push(f(x, y));
    for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) {
      k = y * Wd + x; var c = col[k];
      if (!c && ((x > 0 && col[k - 1]) || (x < Wd - 1 && col[k + 1]) || (y > 0 && col[k - Wd]) || (y < Hd - 1 && col[k + Wd]))) c = '#120c1c';
      if (c) { im.data[k * 4] = parseInt(c.slice(1, 3), 16); im.data[k * 4 + 1] = parseInt(c.slice(3, 5), 16); im.data[k * 4 + 2] = parseInt(c.slice(5, 7), 16); im.data[k * 4 + 3] = 255; }
    }
    g2.putImageData(im, 0, 0); return a[0];
  }
  function buildSmall() {
    SPR.tree = paint(30, 46, function (x, y) {
      var u = x + 0.5 - 15, v = y + 0.5;
      if (v > 38 && Math.abs(u) < 2) return '#5a3a22';
      var w = 13 * Math.min(1, v / 30) * (0.82 + 0.18 * Math.sin(v * 0.9));
      if (v < 40 && Math.abs(u) < w) { var lit = u < -w * 0.3 ? 0 : u > w * 0.4 ? 2 : 1; if ((Math.floor(v / 6) % 2) && Math.abs(u) > w - 2.5) lit = 2; return ['#3a8a44', '#2a6a34', '#1a4a26'][lit]; }
      return null;
    });
    SPR.shrub = paint(26, 16, function (x, y) { var u = (x + 0.5 - 13) / 12, v = (y + 0.5 - 10) / 7; if (u * u + v * v < 1 + Math.sin(x * 1.7) * 0.15) return v < -0.3 ? '#8aa04a' : u > 0.3 ? '#4a5a2a' : '#6a7a38'; return null; });
    SPR.boulder = paint(24, 18, function (x, y) { var u = (x + 0.5 - 12) / 11, v = (y + 0.5 - 11) / 8; if (u * u + v * v < 1 && y < 17) return v < -0.4 + u * 0.2 ? '#a8968a' : u > 0.3 || v > 0.4 ? '#5a4a44' : '#7a685e'; return null; });
    SPR.rock = SPR.boulder;
    SPR.roll = paint(22, 22, function (x, y) { var u = (x + 0.5 - 11) / 10, v = (y + 0.5 - 11) / 10, d = u * u + v * v; if (d < 1) return (Math.floor((x + y) / 4) % 2 && d > 0.3) ? '#5a4a44' : v < -0.3 ? '#a8968a' : '#7a685e'; return null; });
    SPR.post = sprite(['oo', 'Ww', 'Ww', 'rr', 'Ww', 'Ww', 'Ww', 'Ww', 'Ww', 'ww', 'ww', 'ww'], { o: '#1a1220', W: '#e8e0d0', w: '#a89a88', r: '#d8324a' });
    SPR.barr = sprite(['.o..........o.', 'oWo........oWo', '.oooooooooooo.', 'orrWWrrWWrrWWo', 'oWWrrWWrrWWrro', 'orrWWrrWWrrWWo', '.oooooooooooo.', '.oG........Go.', '.oG........Go.', 'oGGo......oGGo', 'oooo......oooo'], { o: '#1a1220', W: '#ffffff', r: '#d8324a', G: '#5a6070' });
    SPR.log = paint(64, 14, function (x, y) { if (y < 2 || y > 12) return null; if (x < 4) return (y > 4 && y < 10) ? '#d8a878' : '#8a5a30'; if (x > 59) return '#8a5a30'; return y < 5 ? '#a06a3a' : (x * 7 + y * 3) % 11 < 2 ? '#5a3418' : '#7a4a2a'; });
    var DP = { o: '#1a1220', W: '#ffffff', G: '#5a6070', k: '#2a2a36', g: '#9aa0ae', R: '#ff4a5e' };
    SPR.drone = [sprite(['WWWW..oo..WWWW', '....ooGGoo....', '..ookkkkkkoo..', '.okkgRRRgkkko.', '..ookkkkkkoo..', '....o.oo.o....'], DP), sprite(['.WW...oo...WW.', '....ooGGoo....', '..ookkkkkkoo..', '.okkgRRRgkkko.', '..ookkkkkkoo..', '....o.oo.o....'], DP)];
    SPR.turret = sprite(['......ooooo.....', '.....oGgggGo....', '....oGgRgggGo...', '....oGgggggGo...', '.....oooGooo....', '......oGGo......', '...ooGGGGGGoo...', '..oGGkkkkkkGGo..', '.oGGkkkkkkkkGGo.', 'oooooooooooooooo'], DP);
    SPR.bomb = sprite(['.oo.', 'okko', 'okRo', '.oo.'], DP);
    SPR.mine = [sprite(['..oooo..', '.okkkko.', 'okgRRgko', 'okkkkkko', '.oooooo.'], DP), sprite(['..oooo..', '.okkkko.', 'okgkkgko', 'okkkkkko', '.oooooo.'], DP)];
    SPR.fall = SPR.boulder;
    SPR.bat = sprite(['..oooo..', '.oWWWWo.', 'oWWWyWWo', 'oWWyyWWo', 'oWyyyyWo', 'oWWyyWWo', 'oWWyWWWo', '.oooooo.'], { o: '#1a1220', W: '#bff6ff', y: '#2aa8e0' });
    SPR.fix = sprite(['.oooooo.', 'oWWggWWo', 'oWWggWWo', 'oggggggo', 'oggggggo', 'oWWggWWo', 'oWWggWWo', '.oooooo.'], { o: '#1a1220', W: '#eafff0', g: '#2ac860' });
    SPR.star = sprite(['...o...', '..oyo..', 'ooyyyoo', 'oyyWyyo', '.oyyyo.', '.oyoyo.', '.o...o.'], { o: '#1a1220', y: '#ffe04a', W: '#ffffff' });
    // 山頂のほこら（千木のある屋根・しめ縄と紙垂・格子の扉・石の台）。前の絵は顔に見えたので描き直した（2026-12-02）
    SPR.shrine = sprite([
      '.....oo..............oo.....', '......oo..oooooooo..oo......', '.......ooooRRRRRRoooo.......', '.....ooRRRRRRRRRRRRRRoo.....', '...ooRRRRRRRRRRRRRRRRRRoo...',
      '.ooRRRRRRRRRRRRRRRRRRRRRRoo.', 'oRRrrrrrrrrrrrrrrrrrrrrrrRRo', 'oo.oooooooooooooooooooooo.oo', '...oPPSSSSSSSSSSSSSSSSPPo...', '...oPPBBBBBBBwwBBBBBBBPPo...',
      '...oPPBLdLdLdLwwLdLdLdPPo...', '...oPPBLdLdLdLdLLdLdLdPPo...', '...oPPBLdLdLdLdLLdLdLdPPo...', '...oPPBLdLdLdLdLLdLdLdPPo...', '...oPPBLdLdLdLdLLdLdLdPPo...',
      '...oPPBBBBBBBBBBBBBBBBPPo...', '..oooooooooooooooooooooooo..', '.oggggggggggggggggggggggggo.', 'oGGGGGGGGGGGGGGGGGGGGGGGGGGo', 'oooooooooooooooooooooooooooo'],
      { o: '#1a1220', R: '#3a3a52', r: '#6a6a8a', P: '#7a4424', S: '#e0c870', w: '#ffffff', B: '#a8683a', d: '#2a1810', L: '#c8925a', g: '#b8bcc8', G: '#7a7e8e' });
    // 岩場の、落石よけの屋根の骨組み（道をまたぐ。黄と黒のしま）
    SPR.shed = sprite([
      'oooooooooooooooooooooooooooooooooooooooooooo', 'oCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCCo', 'oyykkyykkyykkyykkyykkyykkyykkyykkyykkyykkyyo', 'oooooooooooooooooooooooooooooooooooooooooooo',
      '.oCCo..................................oCCo.', '.oCco..................................oCco.', '.oCco..................................oCco.', '.oCco..................................oCco.', '.oCco..................................oCco.',
      '.oCco..................................oCco.', '.oCco..................................oCco.', '.oCco..................................oCco.', '.oCco..................................oCco.', '.oCco..................................oCco.',
      'oooooo................................oooooo'], { o: '#1a1220', C: '#a8aebc', c: '#767c8a', y: '#ffd040', k: '#2a2030' });
    // 帝国の旗（紅い旗に、呪刻の紋のような白い三つ巴）
    SPR.flag = sprite(['oo........', 'oGorrrrrro', 'oGorWWrrro', 'oGorrWWrro', 'oGorWrrWro', 'oGorrrrrro', 'oGo.rr.rr.', 'oGo.r...r.', 'oGo.......', 'oGo.......', 'oGo.......', 'oGo.......', 'ooo.......'], { o: '#1a1220', G: '#5a6070', r: '#a8183a', W: '#ffd0dc' });
    // 登山口の鳥居（道をまたぐ。まん中はあいている）
    SPR.torii = sprite([
      'oooooooooooooooooooooooooooooooooooooooo', 'orrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrro', 'oooooooooooooooooooooooooooooooooooooooo',
      '....orro........................orro....', '..oooooooooooooooooooooooooooooooooooo..', '..orrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrrro..', '..oooooooooooooooooooooooooooooooooooo..',
      '....orro........................orro....', '....orro........................orro....', '....orro........................orro....', '....orro........................orro....', '....orro........................orro....',
      '....orro........................orro....', '....orro........................orro....', '....orro........................orro....', '...okkkko......................okkkko...'], { o: '#1a1220', r: '#d8324a', k: '#2a2030' });
    // 帝国の検問ゲート（黒い門。紫の光と、紅い紋の旗）
    SPR.gate = sprite([
      'oooooooooooooooooooooooooooooooooooooooooooo', 'okkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkkko', 'okvvvvvvvvvvvvvvvkkkkkkkkkkvvvvvvvvvvvvvvvko', 'okkkkkkkkkkkkkkkkkrrrrrrrrkkkkkkkkkkkkkkkkko',
      'oooooooooooooooooorWWrrWWroooooooooooooooooo', 'okkko.rrr..........rrWWrr..........rrr.okkko', 'okkko.rWr...........rrrr...........rWr.okkko', 'okvko.rrr............rr............rrr.okvko',
      'okkko.r.r.........................r.r.okkko', 'okkko..................................okkko', 'okvko..................................okvko', 'okkko..................................okkko', 'okkko..................................okkko',
      'okvko..................................okvko', 'okkko..................................okkko', 'okkko..................................okkko', 'okkko..................................okkko', 'ooooo..................................ooooo'],
      { o: '#0a0610', k: '#2a2030', v: '#a050ff', r: '#a8183a', W: '#ffd0dc' });
    for (var n = 2; n <= 10; n++) {
      var a = can(26, 30), g2 = a[1];
      g2.fillStyle = '#1a1220'; g2.fillRect(11, 14, 4, 16); g2.fillStyle = '#5a3a22'; g2.fillRect(12, 14, 2, 16);
      g2.fillStyle = '#1a1220'; g2.fillRect(0, 0, 26, 16); g2.fillStyle = '#c89a62'; g2.fillRect(1, 1, 24, 14);
      g2.fillStyle = '#3a1e0a'; g2.font = 'bold 11px sans-serif'; g2.textAlign = 'center'; g2.textBaseline = 'middle'; g2.fillText(n === 10 ? '頂上' : n + '合目', 13, 8.5);
      SPR['sign' + n] = a[0];
    }
    SPR.knight = KNIGHT_IMG;
    // 帝国のバイク兵（うしろ姿。黒と赤のバイクに、白い機械兵）。盾持ちは紫の盾を背負う
    function foe(shield) {
      return paint(28, 34, function (x, y) {
        var u = x + 0.5 - 14, v = y + 0.5;
        if (shield && v > 3 && v < 17 && Math.abs(u + 7) < 5.5 - (v > 13 ? (v - 13) : 0)) return Math.abs(u + 7) < 1.2 || Math.abs(v - 9) < 0.8 ? '#e0b0ff' : '#6a2aa8';
        if (v > 22 && Math.abs(u) < 3.5) return v > 32 ? '#0a0810' : '#1e1a24';
        if (v > 17 && v < 24 && Math.abs(u) < 10 - (v - 17) * 0.6) return v < 19 ? '#ff4a5e' : '#3a1420';
        if (v > 13 && v < 18 && Math.abs(u) < 13) return Math.abs(u) > 11 ? '#8a1c34' : '#2a2030';
        if (v > 4 && v < 15 && Math.abs(u) < 7 - (v < 7 ? (7 - v) : 0)) return u < -2 ? '#ffffff' : u > 3 ? '#9aa0ae' : '#d8dce6';
        if (v > -1 && v < 6 && Math.abs(u) < 4.5) return v < 2 ? '#ffffff' : '#c8ccd6';
        return null;
      });
    }
    SPR.foe = foe(false); SPR.foeS = foe(true);
  }
  var RP = {
    H: '#f0683a', h: '#ffa25a', d: '#b83a2a', P: '#e8408c', p: '#ff8ac0', q: '#a82866',
    B: '#2f5cf0', b: '#6a9cff', n: '#10249c', V: '#8a4ac8', v: '#c88aff', u: '#5a2a90', E: '#37e6ff',
    S: '#ffd9b8', s: '#e0a888', D: '#2a1438', G: '#f0c050', g: '#9a7028', L: '#ff5ab8', l: '#ffc4e6', w: '#ffffff', C: '#d8f8ff', c: '#58c8f0'
  };
  var KURE = ['.....h...h.......', '....hHh.hHh..h...', '..h.hHHhHHHh.hH..', '..HhHHHHHHHHHHH..', '.hHHHhHHHHHHHHHh.', '.HHHhhHHHHHHHdHH.', 'hHHHhHHHHHHHHddHh', '.HHHHHHHHHHHHddH.', '.dHHHHHHHHHHddd..',
    '..dHHdHHHdHHddd..', '...ddHdHHdHddd...', '....ddSSSSSdd....', '...pPPPPPPPPPp...', '..SpPPPPPPPPPqS..', '..SsqPPPPPPPqsS..', '...DqPPPPPPPqD...', '....qPPPPPPqq....', '...PPPPPPPPPPq...', '...pPPqPPPqPPq...', '....DD.....DD....'];
  var AOI = ['.................', '.....bBBBBBn.....', '...bBBBBBBBBBn...', '..bBBBbBBBBBBBn..', '..BBBbBBEEBBBBn..', '.bBBbBBBbBnBBBBn.', '.BBBBBBBbBnBBBBn.', '.BBBBBBBbBnBBBnn.', '.nBBBBBBbBnBBBnn.', '..nBBBBBbBnBBnn..', '...nnBBBbBnBnn...',
    '....nnSSbBnSn....', '...vVVVVbBnVVv...', '..SvVVVVbBnVVuS..', '..SsuVVVbBnVusS..', '...DuVVVbBnVuD...', '....uVVVbBnuu....', '...VVVVVVbBnVu...', '...vVVuVVbBnVu...', '....DD...bBnD....', '.........bBn.....', '..........Bn.....', '..........n......'];
  var SCYTHE = ['.gwwww......', '.GLlllww....', '.G.LLlllw...', '.G...LLllw..', '.G.....LLlw.', '.G......LLw.', '.G.......Lw.', '.G.......L..', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.g..........'];
  var KATANA = ['.......w', '......wC', '......wC', '.....wC.', '.....wC.', '....wC..', '....wC..', '...wC...', '...wC...', '..GGG...', '..g.....', '.g......'];
  // バイクと二人（うしろから。2 倍の細かさ、96x112。下のまん中 (48, 110) = タイヤが道に着く所）。st = 'run' / 'slash' / 'hurt'
  function buildBike() {
    var out = {};
    ['run', 'slash', 'hurt'].forEach(function (st) {
      out[st] = [0, 1].map(function (fr) {
        var a = can(96, 112), g2 = a[1];
        function rows(R2, x0, y0, s, flip) { for (var y = 0; y < R2.length; y++) for (var x = 0; x < R2[y].length; x++) { var ch = R2[y].charAt(flip ? R2[y].length - 1 - x : x), c = RP[ch]; if (c) { g2.fillStyle = c; g2.fillRect(x0 + x * s, y0 + y * s, s, s); } } }
        g2.fillStyle = '#2a2440'; g2.fillRect(12, 50, 72, 4); g2.fillStyle = '#cfd3dc'; g2.fillRect(14, 49, 68, 2);
        g2.fillStyle = '#2a2440'; g2.fillRect(8, 48, 8, 8); g2.fillRect(80, 48, 8, 8);
        g2.fillStyle = '#7af3ff'; g2.fillRect(6, 40, 6, 4); g2.fillRect(84, 40, 6, 4);
        rows(SCYTHE, 58, 8 + fr, 2, true);
        rows(KURE, 46, 18 + (st === 'hurt' ? 4 : 0), 2);
        g2.fillStyle = '#2a2440'; g2.fillRect(30, 62, 36, 6);
        g2.fillStyle = '#eef2fa'; g2.fillRect(16, 66, 64, 18); g2.fillStyle = '#2f5cf0'; g2.fillRect(18, 72, 60, 10);
        g2.fillStyle = '#7af3ff'; g2.fillRect(18, 70, 60, 2); g2.fillStyle = '#454a58'; g2.fillRect(10, 76, 8, 10); g2.fillRect(78, 76, 8, 10);
        g2.fillStyle = '#37e6ff'; g2.fillRect(11, 84, 6, 3); g2.fillRect(79, 84, 6, 3);
        var ay = st === 'hurt' ? 30 : 26;
        if (st === 'slash') rows(KATANA, 2, 10, 3, true); else rows(KATANA, 8, 34, 2, true);
        rows(AOI, 12, ay, 2);
        g2.fillStyle = '#16141e'; g2.fillRect(38, 84, 20, 26); g2.fillStyle = '#2c2a38'; for (var k = 0; k < 6; k++) g2.fillRect(38, 86 + ((k * 4 + fr * 2) % 24), 20, 2);
        g2.fillStyle = '#37e6ff'; g2.fillRect(40, 84, 2, 24); g2.fillRect(54, 84, 2, 24);
        g2.fillStyle = '#eef2fa'; g2.fillRect(32, 78, 32, 8); g2.fillStyle = '#ff4a5e'; g2.fillRect(36, 80, 24, 3); g2.fillStyle = '#ffd0d8'; g2.fillRect(40, 80, 16, 1);
        var im = g2.getImageData(0, 0, 96, 112), d = im.data, o = new Uint8ClampedArray(d);
        for (var y = 0; y < 112; y++) for (var x = 0; x < 96; x++) { var q = (y * 96 + x) * 4; if (d[q + 3]) continue; if ((x > 0 && d[q - 1]) || (x < 95 && d[q + 7]) || (y > 0 && d[q - 381]) || (y < 111 && d[q + 387])) { o[q] = 16; o[q + 1] = 8; o[q + 2] = 30; o[q + 3] = 255; } }
        im.data.set(o); g2.putImageData(im, 0, 0);
        return a[0];
      });
    });
    return out;
  }
  // 遠くの景色（横に長い帯。カーブで横へ流れる）: 海と対岸の山なみ
  var FAR = null;
  function buildFar() {
    var a = can(960, 120), g2 = a[1], x, i;
    for (x = 0; x < 960; x++) {
      var h = 10 + Math.sin(x / 61) * 6 + Math.sin(x / 23) * 3 + (Math.sin(x / 190) > 0.4 ? 14 : 0);
      g2.fillStyle = '#7a9ac8'; g2.fillRect(x, 70 - h, 1, h); g2.fillStyle = '#8ab0dc'; g2.fillRect(x, 70 - h, 1, 2);
    }
    var gr = g2.createLinearGradient(0, 70, 0, 120); gr.addColorStop(0, '#8ab8e6'); gr.addColorStop(1, '#2e6ab8'); g2.fillStyle = gr; g2.fillRect(0, 70, 960, 50);
    g2.fillStyle = 'rgba(255,255,255,0.5)'; for (i = 0; i < 80; i++) g2.fillRect((hash(i * 7) * 960) | 0, 74 + (hash(i * 13) * 44 | 0), 3 + i % 3, 1);
    FAR = a[0];
  }
  function build() {
    decorate(); buildSmall(); buildFar();
    var a = can(W, H); cv = a[0]; gx = a[1];
    built = true;
  }

  // ================================================================ 描く
  function project(p, camX, camY, camZ) {
    p.c.x = (p.w.x || 0) - camX; p.c.y = p.w.y - camY; p.c.z = p.w.z - camZ;
    p.s.scale = CD / p.c.z; p.s.x = Math.round(W / 2 + p.s.scale * p.c.x * W / 2); p.s.y = Math.round(H / 2 - p.s.scale * p.c.y * H / 2); p.s.w = Math.round(p.s.scale * ROADW * W / 2);
  }
  function quad(g2, x1, y1, w1, x2, y2, w2, c) { g2.fillStyle = c; g2.beginPath(); g2.moveTo(x1 - w1, y1); g2.lineTo(x2 - w2, y2); g2.lineTo(x2 + w2, y2); g2.lineTo(x1 + w1, y1); g2.closePath(); g2.fill(); }
  function quadAt(g2, x1, y1, a1, b1, x2, y2, a2, b2, c) { g2.fillStyle = c; g2.beginPath(); g2.moveTo(x1 + a1, y1); g2.lineTo(x2 + a2, y2); g2.lineTo(x2 + b2, y2); g2.lineTo(x1 + b1, y1); g2.closePath(); g2.fill(); }
  var ZC = [      // 区間の色: 山側の草・谷側のふち・縁石・道（明・暗）
    { g: ['#3e8a46', '#357a3c'], gr: ['#2e6a36', '#285e30'], rm: ['#e8e0d0', '#a89a88'], rd: ['#a68058', '#9c7850'] },
    { g: ['#7a8a44', '#6e7e3c'], gr: ['#5e6a34', '#56622e'], rm: ['#e8e0d0', '#a89a88'], rd: ['#a68058', '#9c7850'] },
    { g: ['#7a6458', '#70594e'], gr: ['#5a4a42', '#52423a'], rm: ['#e8e0d0', '#a89a88'], rd: ['#9a8a7e', '#908074'] },
    { g: ['#9a8e88', '#908480'], gr: ['#8a807a', '#7e746e'], rm: ['#ffffff', '#c8ccd6'], rd: ['#a09488', '#968a7e'] },
    { g: ['#4a3a38', '#42322f'], gr: ['#3a2c2a', '#332624'], rm: ['#ff8a5a', '#8a3a2a'], rd: ['#7a6e68', '#72665f'] }
  ];
  function drawSeg(g2, s, light) {
    var p1 = s.p1.s, p2 = s.p2.s, zc = ZC[zoneOf(s.p1.w.z)], k = light ? 0 : 1, r1 = p1.w / 7, r2 = p2.w / 7;
    // 山側（左）の斜面
    g2.fillStyle = zc.g[k]; g2.fillRect(0, p2.y, Math.max(p1.x, p2.x), p1.y - p2.y + 1);
    // 谷側（右）: 柵の杭までの細い土のふち。その先は崖で、下の海や雲が見える
    quadAt(g2, p1.x, p1.y + 1, p1.w, p1.w * CLIFF, p2.x, p2.y, p2.w, p2.w * CLIFF, zc.gr[k]);
    quadAt(g2, p1.x, p1.y + 1, p1.w * (CLIFF - 0.06), p1.w * CLIFF, p2.x, p2.y, p2.w * (CLIFF - 0.06), p2.w * CLIFF, '#2a1e1a');
    quad(g2, p1.x, p1.y + 1, p1.w + r1, p2.x, p2.y, p2.w + r2, zc.rm[k]);
    if (s.gap) {      // 溶岩の地割れ
      quad(g2, p1.x, p1.y + 1, p1.w + r1, p2.x, p2.y, p2.w + r2, '#140606');
      quad(g2, p1.x, p1.y + 1, p1.w * 0.9, p2.x, p2.y, p2.w * 0.9, light ? '#ff5a1e' : '#c82a10');
      return;
    }
    quad(g2, p1.x, p1.y + 1, p1.w, p2.x, p2.y, p2.w, s.ramp ? (light ? '#c8985e' : '#b88a52') : zc.rd[k]);
    if (s.ramp && light) quad(g2, p1.x, p1.y + 1, p1.w * 0.96, p2.x, p2.y, p2.w * 0.96, '#d8a868');
    if (s.boost !== null) {      // 加速板（水色の矢印）
      var bx1 = p1.x + p1.w * s.boost, bx2 = p2.x + p2.w * s.boost;
      quad(g2, bx1, p1.y + 1, p1.w * 0.17, bx2, p2.y, p2.w * 0.17, (s.i + (Z.t >> 2)) % 2 ? '#37e6ff' : '#bff6ff');
      quad(g2, bx1, p1.y + 1, p1.w * 0.06, bx2, p2.y, p2.w * 0.02, '#ffffff');
    }
    if (light) {
      var lw1 = Math.max(1, p1.w / 60), lw2 = Math.max(1, p2.w / 60);
      [-1 / 3, 1 / 3].forEach(function (f) { quad(g2, p1.x + p1.w * f * 2, p1.y, lw1, p2.x + p2.w * f * 2, p2.y, lw2, 'rgba(232,216,180,0.7)'); });
    }
  }
  function fillBelow(g2, s) {
    var p1 = s.p1.s, p2 = s.p2.s, k = (H + 2 - p1.y) / Math.max(1, p1.y - p2.y), x0 = p1.x + (p1.x - p2.x) * k, w0 = p1.w + (p1.w - p2.w) * k, zc = ZC[zoneOf(s.p1.w.z)];
    g2.fillStyle = zc.g[1]; g2.fillRect(0, p1.y, Math.max(0, x0), H - p1.y + 1);
    quadAt(g2, x0, H + 2, w0, w0 * CLIFF, p1.x, p1.y, p1.w, p1.w * CLIFF, zc.gr[1]);
    quad(g2, x0, H + 2, w0 * 8 / 7, p1.x, p1.y, p1.w * 8 / 7, zc.rm[1]); quad(g2, x0, H + 2, w0, p1.x, p1.y, p1.w, zc.rd[1]);
  }
  function at(s, f, x, alt) {
    var p1 = s.p1.s, p2 = s.p2.s, sc = lerp(p1.scale, p2.scale, f);
    return { x: lerp(p1.x, p2.x, f) + sc * x * ROADW * W / 2, y: lerp(p1.y, p2.y, f) - sc * (alt || 0) * H / 2, sc: sc };
  }
  function spr(g2, img, wWorld, sx, sy, sc, clip, anchorY) {
    if (!img || !img.width) return;
    var dw = wWorld * sc * W / 2, dh = dw * img.height / img.width, dx = sx - dw / 2, dy = sy - dh * (anchorY === undefined ? 1 : anchorY);
    if (dw < 0.6 || dw > (wWorld > ROADW ? 760 : wWorld < 150 ? 40 : 420)) return;      // 細い物（杭など）は、目の前を通り過ぎるときに大きなかたまりにならないよう、早めに消す
    var cut = Math.max(0, dy + dh - clip); if (cut >= dh) return;
    var sh = img.height * (1 - cut / dh);
    g2.drawImage(img, 0, 0, img.width, sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh - cut));
  }
  function cloud(g2, x, y, r, c) { g2.fillStyle = c; g2.beginPath(); g2.arc(x, y, r * 0.6, 0, PI * 2); g2.arc(x + r * 0.6, y + 2, r * 0.5, 0, PI * 2); g2.arc(x - r * 0.6, y + 3, r * 0.45, 0, PI * 2); g2.arc(x + r * 0.1, y - r * 0.3, r * 0.45, 0, PI * 2); g2.fill(); }
  function prog() { return clamp(pz() / LEN, 0, 1); }
  // 2026-12-03 の矛盾修正 14: 出発は昼すぎ。登るうちに日が傾いて、山頂では夕焼け（73_chase.js の始まりの空 #3a2a7a / #c8508a / #ffa85a・夕日の高さ 70 と同じ）。
  //   eve = 夕方の度合い（0 = 昼 〜 1 = 夕焼け）。道のりの 4 割から、少しずつ
  function eve() { return clamp((prog() - 0.4) / 0.55, 0, 1); }
  function mixc(c1, c2, t) {      // 2 つの色（#rrggbb）のあいだ
    var a = [1, 3, 5].map(function (i) { return parseInt(c1.slice(i, i + 2), 16); }), b = [1, 3, 5].map(function (i) { return parseInt(c2.slice(i, i + 2), 16); });
    return '#' + a.map(function (v, i) { var c = Math.round(v + (b[i] - v) * clamp(t, 0, 1)); return (c < 16 ? '0' : '') + c.toString(16); }).join('');
  }
  function sky(g2) {
    var p = prog(), up = Z.clouded, gr = g2.createLinearGradient(0, 0, 0, H), ev = eve();
    gr.addColorStop(0, mixc(up ? '#1e4ad0' : '#4a8ef0', '#3a2a7a', ev)); gr.addColorStop(0.55, mixc(up ? '#7ab4ff' : '#9ccaff', '#c8508a', ev)); gr.addColorStop(1, mixc(p < 0.3 ? '#ffe6c8' : '#e6f4ff', '#ffa85a', ev));
    g2.fillStyle = gr; g2.fillRect(0, 0, W, H);
    // 遠くの海（カーブで横へ流れる。登るほど、海は下へ）
    var hz = 96 + p * 34, ox = ((Math.round(Z.bgX * 40) % 960) + 960) % 960;
    g2.drawImage(FAR, ox, 0, Math.min(480, 960 - ox), 120, 0, hz - 70, Math.min(480, 960 - ox), 120);
    if (ox > 480) g2.drawImage(FAR, 0, 0, ox - 480, 120, 960 - ox, hz - 70, ox - 480, 120);
    g2.fillStyle = mixc('#2e6ab8', '#5a3a86', ev); g2.fillRect(0, hz + 50, W, H);
    // 開聞岳の山頂（左の空。登るほど近く、低く）。いま登っている山そのもの
    if (p < 0.97) {
      var ax = 92 - p * 30 + Math.sin(Z.bgX * 0.03) * 24, ay = 6 + p * 92, sw = 150 + p * 260;
      g2.fillStyle = '#3e5a46'; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(ax + sw, H); g2.lineTo(ax - sw, H); g2.closePath(); g2.fill();
      g2.fillStyle = '#6a5a50'; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(ax + sw * 0.32, ay + (H - ay) * 0.32); g2.lineTo(ax + sw * 0.08, ay + (H - ay) * 0.26); g2.lineTo(ax - sw * 0.1, ay + (H - ay) * 0.34); g2.lineTo(ax - sw * 0.3, ay + (H - ay) * 0.3); g2.closePath(); g2.fill();
      g2.fillStyle = 'rgba(255,255,255,0.18)'; g2.beginPath(); g2.moveTo(ax, ay); g2.lineTo(ax - sw * 0.3, ay + (H - ay) * 0.3); g2.lineTo(ax - sw, H); g2.lineTo(ax - sw * 0.85, H); g2.closePath(); g2.fill();
    }
    for (var i = 0; i < 8; i++) { var cx = ((hash(i * 31) * 900 + Z.bgX * 60) % 620 + 620) % 620 - 70, cy = 26 + hash(i * 17) * 50 + p * 60; cloud(g2, cx, cy, 14 + hash(i * 5) * 20, 'rgba(255,' + Math.round(255 - 50 * ev) + ',' + Math.round(255 - 95 * ev) + ',0.85)'); }
    if (up || p > 0.8) {      // 雲の海
      var a = up ? 1 : clamp((p - 0.8) / 0.06, 0, 1); g2.fillStyle = 'rgba(' + mixrgb([248, 250, 255], [255, 206, 178], ev) + ',' + (0.95 * a) + ')'; g2.fillRect(0, hz + 4, W, H);
      g2.fillStyle = 'rgba(' + mixrgb([220, 230, 250], [236, 160, 168], ev) + ',' + (0.8 * a) + ')'; for (var x = 0; x < W; x += 3) { var hh = 3 + Math.sin((x + Z.bgX * 30) / 17) * 2; g2.fillRect(x, hz + 4 - hh, 3, hh); }
    }
    var sy = 30 - p * 10 + ev * 50;      // 太陽は、夕方に向けて下がり、だいだい色に（山頂で、第6話の夕日と同じ高さ）
    g2.fillStyle = 'rgba(' + mixrgb([255, 246, 210], [255, 200, 120], ev) + ',' + (up ? 0.55 : 0.35) + ')'; g2.beginPath(); g2.arc(400, sy, (up ? 24 : 18) + ev * 6, 0, PI * 2); g2.fill();
    if (ev > 0.25) { g2.fillStyle = 'rgba(255,216,160,' + clamp((ev - 0.25) / 0.6, 0, 1) + ')'; g2.beginPath(); g2.arc(400, sy, 14, 0, PI * 2); g2.fill(); }
  }
  function mixrgb(a, b, t) { return a.map(function (v, i) { return Math.round(v + (b[i] - v) * t); }).join(','); }
  var BK = {};
  function bucket(list, add) { list.forEach(function (o) { var i = Math.floor(o.z / SEGL); if (i >= 0 && i < SEG.length) (BK[i] || (BK[i] = [])).push(add(o)); }); }
  function draw() {
    var g2 = gx, P = Z.pos, base = segAt(P), bp = (P % SEGL) / SEGL, ply = roadY(pz()), camY = ply + CAMH + Z.alt * 0.55, x = 0, dx = -(base.curve * bp), maxy = H, n, s;
    CD = CAMD * (1 - 0.26 * clamp((Z.spd - 70) / 140, 0, 1));      // 速いほど、視界が広い
    var shx = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0, shy = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    if (Z.boostT > 0 || (I.down.dash && Z.bat > 0 && Z.spd > VMAX)) { shx += (Math.random() - 0.5) * 1.5; shy += (Math.random() - 0.5) * 1.5; }
    g2.setTransform(1, 0, 0, 1, Math.round(shx), Math.round(shy)); g2.imageSmoothingEnabled = false;
    sky(g2);
    var camX = Z.x * ROADW, list = [];
    for (n = 0; n < DRAWD; n++) {
      s = SEG[base.i + n]; if (!s) break;
      project(s.p1, camX - x, camY, P); project(s.p2, camX - x - dx, camY, P);
      x += dx; dx += s.curve;
      s.clip = maxy; list.push(s);
      if (s.p1.c.z <= CD || s.p2.s.y >= s.p1.s.y || s.p2.s.y >= maxy) continue;
      if (maxy === H && s.p1.s.y < H) fillBelow(g2, s);
      drawSeg(g2, s, Math.floor(s.i / RUMBLE) % 2 === 0);
      maxy = s.p2.s.y;
    }
    BK = {};
    bucket(Z.obs, function (o) { return { t: 'obs', o: o }; });
    bucket(Z.items, function (o) { return { t: 'item', o: o }; });
    bucket(Z.foes, function (o) { return { t: 'foe', o: o }; });
    bucket(Z.shots, function (o) { return { t: 'shot', o: o }; });
    bucket(Z.fx, function (o) { return { t: 'fx', o: o }; });
    var kSeg = Math.floor(SUMMIT / SEGL) + 18;
    for (n = list.length - 1; n >= 0; n--) {
      s = list[n]; if (s.p1.c.z <= CD) continue;
      var clip = s.clip;
      s.spr.forEach(function (d) { var q = at(s, 0, d.x, 0); spr(g2, SPR[d.img], d.w, q.x, q.y, q.sc, clip); });
      if (s.i === kSeg && SPR.knight && (Z.state === 'goal' || Z.state === 'done') && knightAlpha() > 0) {      // 山頂に立つ騎士（去るときは、風の中に薄れて消える）
        var kq = at(s, 0, 0.08, 0), ka = knightAlpha();
        g2.globalAlpha = ka; spr(g2, SPR.knight, 300, kq.x + (1 - ka) * 10, kq.y - (1 - ka) * 6, kq.sc, clip); g2.globalAlpha = 1;
      }
      (BK[s.i] || []).forEach(function (q) { drawThing(g2, s, q, clip); });
    }
    // 霧（霧の区間のまん中ほど濃い）
    var si = pz() / SEGL;
    if (si > M.fog && si < M.cloud) { var fa = Math.sin(clamp((si - M.fog) / (M.cloud - M.fog), 0, 1) * PI) * 0.72; g2.fillStyle = 'rgba(236,240,248,' + fa + ')'; g2.fillRect(-4, -4, W + 8, H + 8); }
    var ev2 = eve();      // 夕方の光（道も山も、うっすら夕焼けの色に）
    if (ev2 > 0) { g2.fillStyle = 'rgba(255,110,60,' + (0.15 * ev2) + ')'; g2.fillRect(-4, -4, W + 8, H + 8); g2.fillStyle = 'rgba(50,20,100,' + (0.12 * ev2) + ')'; g2.fillRect(-4, -4, W + 8, H + 8); }
    g2.setTransform(1, 0, 0, 1, 0, 0);
    // ターボ・加速板の速さでは、奥へ吸いこまれるようにぶれる（拡大した写しを薄く重ねる）。バイクと二人は、あとで上に描くのでぶれない
    var zb = clamp((Z.spd - VMAX * 0.97) / (VBOOST - VMAX * 0.97), 0, 1);
    if (zb > 0.04 && (Z.state === 'play' || Z.state === 'goal')) {
      if (!ZB) ZB = can(W, H);
      ZB[1].clearRect(0, 0, W, H); ZB[1].drawImage(cv, 0, 0);
      var zx = W / 2, zy = H * 0.44;
      for (var q = 1; q <= 3; q++) { var zm = 1 + zb * 0.03 * q; g2.globalAlpha = 0.24 * zb; g2.drawImage(ZB[0], zx - zx * zm, zy - zy * zm, W * zm, H * zm); }
      g2.globalAlpha = 1;
    }
  }
  var ZB = null;
  function drawThing(g2, s, q, clip) {
    var o = q.o, f = clamp((o.z % SEGL) / SEGL, 0, 1), p;
    if (q.t === 'item') { p = at(s, f, o.x, o.alt + Math.sin((Z.t + o.z) / 9) * 15); spr(g2, SPR[o.it], 130, p.x, p.y, p.sc, H, 0.5); return; }
    if (q.t === 'obs') {
      p = at(s, f, o.x, 0);
      if (o.kind === 'rock') spr(g2, SPR.rock, 420, p.x, p.y, p.sc, clip);
      else if (o.kind === 'barr') spr(g2, SPR.barr, 520, p.x, p.y, p.sc, clip);
      else if (o.kind === 'mine') spr(g2, SPR.mine[(Z.t >> 3) % 2], 260, p.x, p.y, p.sc, clip);
      else if (o.kind === 'log') spr(g2, SPR.log, ROADW * 2.3, p.x, p.y + 2, p.sc, clip, 0.85);
      else if (o.kind === 'mud') { var w2 = o.w * ROADW * p.sc * W / 2; g2.fillStyle = '#3a2a20'; g2.beginPath(); g2.ellipse(p.x, p.y, Math.max(1, w2 / 2), Math.max(1, w2 / 8), 0, 0, PI * 2); g2.fill(); g2.fillStyle = 'rgba(160,140,120,0.5)'; g2.fillRect(p.x - w2 / 6, p.y - w2 / 30, w2 / 5, Math.max(1, w2 / 40)); }
      else if (o.kind === 'vent') {
        var vw = 0.3 * ROADW * p.sc * W / 2; g2.fillStyle = '#2a1e1a'; g2.fillRect(p.x - vw / 2, p.y - vw / 10, vw, Math.max(1, vw / 6));
        g2.fillStyle = ventWarn(o) && (Z.t >> 2) % 2 ? '#ffb04a' : '#c8a020'; g2.fillRect(p.x - vw / 3, p.y - vw / 16, vw * 0.66, Math.max(1, vw / 14));
        if (ventOn(o)) { var ph = vw * 2.6; g2.fillStyle = 'rgba(255,240,200,0.8)'; g2.fillRect(p.x - vw / 4, p.y - ph, vw / 2, ph); g2.fillStyle = 'rgba(255,224,120,0.6)'; g2.fillRect(p.x - vw / 8, p.y - ph * 0.9, vw / 4, ph * 0.9); }
      }
      return;
    }
    if (q.t === 'foe') {
      if (o.kind === 'rider') { if (o.z < Z.pos + PZ * 0.85) return; p = at(s, f, o.x, 0); spr(g2, o.shield ? SPR.foeS : SPR.foe, 560, p.x, p.y, p.sc, clip); }
      else if (o.kind === 'drone') { p = at(s, f, o.x, o.alt); spr(g2, SPR.drone[(Z.t >> 2) % 2], 520, p.x, p.y, p.sc, H, 0.5); var sp = at(s, f, o.x, 0); g2.fillStyle = 'rgba(0,0,0,0.25)'; g2.fillRect(sp.x - 3, sp.y - 1, 6, 2); }
      else if (o.kind === 'turret') { p = at(s, f, o.x, 0); spr(g2, SPR.turret, 620, p.x, p.y, p.sc, clip); if (o.fire > 0) { var fw = 620 * p.sc * W / 2; g2.fillStyle = '#ffe04a'; g2.fillRect(p.x + fw * 0.2, p.y - fw * 0.55, Math.max(2, fw * 0.15), Math.max(2, fw * 0.1)); } }
      else if (o.kind === 'roll') { p = at(s, f, o.x, Math.abs(Math.sin(o.rot * 0.5)) * 60); spr(g2, SPR.roll, 560, p.x, p.y, p.sc, clip); }
      return;
    }
    if (q.t === 'shot') {
      var k = o.t / o.T, mk = at(s, f, o.x, 0), mw = 0.34 * ROADW * mk.sc * W / 2;
      g2.strokeStyle = (o.t >> 2) % 2 ? '#ff4a5e' : '#ffd0d8'; g2.lineWidth = 1; g2.beginPath(); g2.ellipse(mk.x, mk.y, Math.max(2, mw / 2 * (1 - k * 0.3)), Math.max(1, mw / 8), 0, 0, PI * 2); g2.stroke();
      var alt = o.kind === 'fall' ? (1 - k) * 2400 : lerp(o.fa, 0, k) + Math.sin(k * PI) * (o.kind === 'shell' ? 700 : 80);
      var xx = o.kind === 'fall' ? o.x : lerp(o.fx, o.x, k); p = at(s, f, xx, alt);
      spr(g2, o.kind === 'fall' ? SPR.fall : SPR.bomb, o.kind === 'fall' ? 260 : 110, p.x, p.y, p.sc, H, 0.5);
      return;
    }
    if (q.t === 'fx') {
      p = at(s, f, o.x, o.alt); var a2 = 1 - o.t / o.T;
      if (o.k === 'boom') { var r = (o.big ? 520 : 340) * p.sc * W / 2 * (0.4 + Math.sqrt(o.t / o.T) * 0.6); g2.fillStyle = 'rgba(255,240,180,' + a2 + ')'; g2.beginPath(); g2.arc(p.x, p.y, Math.max(1, r), 0, PI * 2); g2.fill(); g2.fillStyle = 'rgba(255,120,60,' + a2 * 0.9 + ')'; g2.beginPath(); g2.arc(p.x, p.y, Math.max(1, r * 0.65), 0, PI * 2); g2.fill(); }
      else if (o.k === 'steam') { var sr = 90 * p.sc * W / 2; g2.fillStyle = 'rgba(255,248,230,' + a2 * 0.6 + ')'; g2.fillRect(p.x - sr / 2, p.y - sr / 2, sr, sr); }
      else if (o.k === 'wisp') { if (o.t < 0) return; var wl = Math.max(4, 260 * p.sc * W / 2); g2.globalAlpha = Math.min(1, a2 * 1.6); g2.fillStyle = o.c; g2.fillRect(Math.round(p.x - wl), Math.round(p.y), Math.round(wl), 2); g2.globalAlpha = 1; }
      else { g2.fillStyle = o.c || '#ffffff'; g2.fillRect(Math.round(p.x), Math.round(p.y), 2, 2); }
    }
  }
  // 細かい層: バイクと二人（2 倍の細かさの絵を、0.5 倍で）。速さの線・斬撃・交錯
  function drawBike(F, SCALE) {
    if (!BIKE) BIKE = buildBike();
    var fast = Z.spd > VMAX * 0.7 && (Z.state === 'play' || Z.state === 'goal'), i;
    // 速さの線（奥の一点から外へ。速いほど多く、長く、濃く。ターボ・加速板は水色、すれすれで抜いた直後は横に風）
    if (fast) {
      var u0 = clamp((Z.spd - VMAX * 0.7) / (VBOOST - VMAX * 0.7), 0, 1), hotL = Z.boostT > 0 || Z.turbo;
      var n = Math.round(6 + u0 * 34 + (Z.windT > 0 ? 10 : 0)), L = 14 + u0 * 70;
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      for (i = 0; i < n; i++) {
        var a = hash(i * 7 + (Z.t >> 1) * 13) * PI * 2, r1 = 70 + hash(i * 3 + Z.t) * 150, lw = hash(i * 11 + Z.t) < 0.25 ? 2 : 1;
        if (Z.windT > 0 && i >= n - 10) a = (i % 2 ? 0 : PI) + (hash(i + Z.t) - 0.5) * 0.5;
        F.strokeStyle = hotL ? 'rgba(122,243,255,' + (0.35 + u0 * 0.45) + ')' : 'rgba(255,255,255,' + (0.18 + u0 * 0.4) + ')'; F.lineWidth = lw;
        F.beginPath(); F.moveTo(240 + Math.cos(a) * r1, 118 + Math.sin(a) * r1 * 0.62); F.lineTo(240 + Math.cos(a) * (r1 + L), 118 + Math.sin(a) * (r1 + L) * 0.62); F.stroke();
      }
      F.restore();
    }
    if (Z.inv > 0 && (Z.inv >> 2) % 2 && Z.crashT <= 0) return;
    var st = Z.crashT > 0 || Z.state === 'over' || Z.state === 'lost' ? 'hurt' : Z.slashT > 0 ? 'slash' : 'run';
    var fr = BIKE[st][(Z.t >> 2) % 2 && Z.spd > 5 ? 1 : 0], bob = !Z.air && Z.spd > 5 ? ((Z.t >> 2) % 2) * 0.5 : 0;
    var gy = H / 2 + (CD / PZ) * (CAMH - Z.alt * 0.45) * H / 2;      // バイクのいる所の、道の高さ（画面の y）
    var X = 240, Y = Math.min(266, gy - 6) - bob + (Z.off && !Z.air ? ((Z.t >> 1) % 2) : 0);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(X, Math.min(268, H / 2 + (CD / PZ) * CAMH * H / 2 - 4), Math.max(6, 22 - Z.alt * 0.02), 3, 0, 0, PI * 2); F.fill();
    F.translate(X, Y); F.rotate(Z.lean + (Z.crashT > 0 ? Math.sin(Z.crashT / 3) * 0.3 : 0));
    var jet = (Z.turbo && Z.state === 'play' && !Z.air) || Z.boostT > 0;
    if (jet && Z.crashT <= 0) {      // 残像（手前へ、薄く大きく 2 つ）
      F.globalAlpha = 0.22; F.drawImage(fr, -33, -66, 66, 77); F.globalAlpha = 0.1; F.drawImage(fr, -36, -62, 72, 84); F.globalAlpha = 1;
    }
    F.drawImage(fr, -30, -69, 60, 70);
    if (jet) {      // 噴射の炎（加速板のあいだは長く）
      var jl = (Z.boostT > 0 ? 14 : 8) + (Z.t % 3) * 2;
      F.fillStyle = (Z.t >> 1) % 2 ? '#7af3ff' : '#ffffff'; F.fillRect(-25, -15, 4, jl); F.fillRect(21, -15, 4, jl);
      F.fillStyle = 'rgba(122,243,255,0.45)'; F.fillRect(-27, -15, 8, jl * 0.6); F.fillRect(19, -15, 8, jl * 0.6);
    }
    F.restore();
    if (Z.slashT > 0) {
      var k = 1 - Z.slashT / 10; F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      F.strokeStyle = 'rgba(122,243,255,' + (1 - k * 0.6) + ')'; F.lineWidth = 3; F.beginPath(); F.ellipse(240, Y - 60 - k * 20, 50 + k * 40, 16 + k * 6, 0, PI * 1.05, PI * 1.95); F.stroke();
      F.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; F.lineWidth = 1; F.stroke(); F.restore();
    }
    if (Z.crossT > 0) {
      var q = 1 - Z.crossT / 50; F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      F.lineWidth = 8 * (1 - q) + 1; F.strokeStyle = 'rgba(255,79,176,' + (1 - q) + ')'; F.beginPath(); F.moveTo(60 - q * 40, 30); F.lineTo(420 + q * 40, 230); F.stroke();
      F.strokeStyle = 'rgba(55,230,255,' + (1 - q) + ')'; F.beginPath(); F.moveTo(420 + q * 40, 30); F.lineTo(60 - q * 40, 230); F.stroke(); F.restore();
    }
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  // 山をらせんに登る目印（右）。開聞岳の形に、道のらせんと、いまいる所
  function mountainGauge(g2, U) {
    var cx = 1790, top = 252, bot = 500, hw = 104, pr = prog(), i;
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(1660, 226, 240, 310); g2.strokeStyle = '#9dffb0'; g2.lineWidth = 3; g2.strokeRect(1660, 226, 240, 310);
    g2.fillStyle = '#3e5a46'; g2.beginPath(); g2.moveTo(cx, top + 14); g2.lineTo(cx + hw, bot); g2.lineTo(cx - hw, bot); g2.closePath(); g2.fill();
    g2.fillStyle = '#6a5a50'; g2.beginPath(); g2.moveTo(cx, top + 14); g2.lineTo(cx + hw * 0.3, top + 14 + (bot - top) * 0.3); g2.lineTo(cx - hw * 0.3, top + 14 + (bot - top) * 0.3); g2.closePath(); g2.fill();
    function pt(t) { var y = bot - 8 - t * (bot - top - 26), w = (hw - 10) * (1 - t * 0.92), a = t * PI * 2 * 2.5; return [cx + Math.sin(a) * w, y + Math.cos(a) * w * 0.12, Math.cos(a)]; }
    g2.lineWidth = 3;
    for (i = 0; i < 60; i++) { var a1 = pt(i / 60), a2 = pt((i + 1) / 60); g2.strokeStyle = i / 60 < pr ? '#ffd36a' : a1[2] < 0 ? 'rgba(200,180,150,0.3)' : 'rgba(230,210,170,0.7)'; g2.beginPath(); g2.moveTo(a1[0], a1[1]); g2.lineTo(a2[0], a2[1]); g2.stroke(); }
    var b = pt(pr); g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(b[0], b[1], 9, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(b[0], b[1], 4, 0, PI * 2); g2.fill();
    U.T(g2, '山頂 924m', cx, top + 6, 22, '#ffe8a0', 'center', U.font, '#120a30', 4);
    U.T(g2, Z.gome >= 10 ? '山頂' : Z.gome + ' 合目', cx, 528, 28, '#ffffff', 'center', U.MIN, '#120a30', 5);
  }
  function drawHud(g2) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2;
    if (G.state === 'talk') return;
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(20, 20, 620, 214); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 20, 620, 214);
    U.T(g2, '耐久', 40, 70, 30, '#ffffff', 'left', U.font, '#120a30', 5); bar(g2, 140, 46, 470, 26, Z.hp / 100, Z.hp < 35 ? '#ff4a5e' : '#5aff8a', Z.hp < 35 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, 'ターボ', 40, 122, 30, '#7af3ff', 'left', U.font, '#120a30', 5); bar(g2, 140, 98, 470, 22, Z.bat / 100, '#2aa8e0', '#bff6ff');
    U.T(g2, '交錯', 40, 172, 30, '#ffb8e6', 'left', U.font, '#120a30', 5); bar(g2, 140, 150, 470, 22, Z.cross / 100, '#ff4fb0', '#37e6ff');
    if (Z.cross >= 100 && blink) U.T(g2, '[F] 紅蒼交錯！', 610, 172, 26, '#ffe04a', 'right', U.font, '#120a30', 5);
    var sp = R.SPR && R.SPR.items; if (sp && sp.potion) g2.drawImage(sp.potion, 40, 186, 28, 36);
    U.T(g2, '×' + (p.potions || 0), 78, 218, 28, '#ffffff', 'left', U.font, '#120a30', 5);
    if (Z.hp < 35 && p.potions > 0 && blink) U.T(g2, '[1] 薬で修理！', 150, 218, 26, '#9dffb0', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 610, 218, 26, '#ffffff', 'right', U.font, '#120a30', 5);
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(1440, 20, 460, 150); g2.strokeStyle = '#ffe8a0'; g2.strokeRect(1440, 20, 460, 150);
    U.T(g2, 'TIME', 1460, 66, 26, '#ffe8a0', 'left', U.SERIF, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1880, 70, 40, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, 'SCORE', 1460, 140, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5); U.T(g2, String(Z.shown), 1880, 144, 38, '#f0f0ff', 'right', U.font, '#120a30', 6);
    U.T(g2, '撃破 ' + Z.kills + '　NICE ' + Z.nice, 1880, 206, 28, '#ffe8a0', 'right', U.font, '#120a30', 5);
    mountainGauge(g2, U);
    // 速さ（右下）: 弧のメーター（水色 → 黄 → 桃。ターボと加速板の速さまで振れる）
    var kmh = Math.round(Z.spd * 0.9), hot = Z.boostT > 0 || Z.spd > VMAX + 5, fr2 = clamp(Z.spd / VBOOST, 0, 1);
    var mx = 1772, my = 984, mr = 112, a0 = PI * 0.8, a1 = PI * 2.2;
    g2.lineCap = 'round'; g2.lineWidth = 20; g2.strokeStyle = 'rgba(10,6,30,0.72)'; g2.beginPath(); g2.arc(mx, my, mr, a0, a1); g2.stroke();
    var ag = g2.createLinearGradient(mx - mr, 0, mx + mr, 0); ag.addColorStop(0, '#37e6ff'); ag.addColorStop(0.62, '#ffe04a'); ag.addColorStop(1, '#ff4fb0');
    g2.lineWidth = 12; g2.strokeStyle = ag; g2.beginPath(); g2.arc(mx, my, mr, a0, a0 + (a1 - a0) * Math.max(0.005, fr2)); g2.stroke(); g2.lineCap = 'butt';
    g2.strokeStyle = 'rgba(255,255,255,0.75)'; g2.lineWidth = 3;
    for (var tk = 0; tk <= 10; tk++) { var aa = a0 + (a1 - a0) * tk / 10; g2.beginPath(); g2.moveTo(mx + Math.cos(aa) * (mr - 26), my + Math.sin(aa) * (mr - 26)); g2.lineTo(mx + Math.cos(aa) * (mr - 15), my + Math.sin(aa) * (mr - 15)); g2.stroke(); }
    U.T(g2, String(kmh), mx + 34, my + 14, 80, hot ? '#7af3ff' : '#ffffff', 'right', U.font, '#120a30', 9); U.T(g2, 'km/h', mx + 98, my + 14, 26, '#c8c0f0', 'right', U.font, '#120a30', 4);
    if (Z.boostT > 0 && blink) U.T(g2, 'BOOST!', mx, my - mr - 26, 40, '#7af3ff', 'center', U.font, '#120a30', 6);
    else if (Z.turbo && blink) U.T(g2, 'TURBO', mx, my - mr - 26, 34, '#bff6ff', 'center', U.font, '#120a30', 6);
    var x0 = 360, x1 = 1400, yy = 1040, P = pz(), pr = prog();
    g2.fillStyle = 'rgba(10,6,30,0.7)'; g2.fillRect(x0 - 20, yy - 30, x1 - x0 + 40, 52); g2.fillStyle = '#5a4a3a'; g2.fillRect(x0, yy - 4, x1 - x0, 8);
    g2.fillStyle = '#ffd36a'; g2.fillRect(x0, yy - 4, Math.round((x1 - x0) * pr), 8);
    GOME.forEach(function (q) { var X = x0 + (x1 - x0) * q.z / LEN; g2.fillStyle = P >= q.z ? '#ffe04a' : '#8a80b0'; g2.fillRect(X - 2, yy - 14, 4, 28); U.T(g2, q.n === 10 ? '山頂' : q.n + '', X, yy - 18, 20, P >= q.z ? '#ffffff' : '#8a80b0', 'center', U.font, '#120a30', 4); });
    var bxp = x0 + (x1 - x0) * pr; g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(bxp, yy, 11, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(bxp, yy, 5, 0, PI * 2); g2.fill();
    if (Z.gomeT > 0 && Z.gome > 2 && Z.gome < 10) {
      g2.globalAlpha = Math.min(1, Z.gomeT / 20, (150 - Z.gomeT) / 12);
      g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(760, 34, 400, 120); g2.strokeStyle = '#ffd36a'; g2.lineWidth = 4; g2.strokeRect(760, 34, 400, 120);
      U.T(g2, Z.gome + ' 合目', 960, 114, 64, '#ffffff', 'center', U.MIN, '#3a1470', 8); g2.globalAlpha = 1;
    }
    // 区間の題（帝国の検問・溶岩の原・雲の上へ・LAST SPURT・山頂到達）
    if (Z.banner) {
      var B = Z.banner, u = 1 - B.t / B.T, a = Math.min(1, B.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 430, 1920, 130);
      g2.fillStyle = B.c; g2.fillRect(0, 430, 1920, 4); g2.fillRect(0, 556, 1920, 4);
      U.T(g2, B.s, 960 + sl, 522, 88, B.c, 'center', U.MIN, '#120a30', 10); g2.globalAlpha = 1;
    }
    Z.pops.forEach(function (q) { g2.globalAlpha = Math.min(1, q.t / 12); U.T(g2, q.s, q.x, q.y, q.big ? 64 : 40, q.c, 'center', U.font, '#120a30', 7); g2.globalAlpha = 1; });
    if (Z.speech) {
      var S = Z.speech, nm = { kurenai: '紅', aoi: '蒼', saki: '大倉', tamarin: 'たまりん', sannomiya: '三ノ宮' }[S.who] || '';
      g2.fillStyle = 'rgba(18,10,48,0.8)'; g2.fillRect(500, 270, 920, 120); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(500, 270, 920, 120);
      U.T(g2, nm, 528, 314, 32, COL[S.who] || '#ffffff', 'left', U.MIN, '#120a30', 5); U.T(g2, S.text, 528, 366, 34, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    if (Z.state === 'count') { var n = 3 - Math.floor(Z.cdT / 50); U.T(g2, n > 0 ? String(n) : 'GO!', 960, 560, 160, n > 0 ? '#ffffff' : '#ffe04a', 'center', U.font, '#3a1470', 12); }
    if ((Z.state === 'count' || (Z.state === 'play' && Z.t < 900)) && !Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(20, 250, 520, 330); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 250, 520, 330);
      (I.touchOn ? [['加速', 'いつも（自動）'], ['減速', '減速'], ['ハンドル', '◀ ▶'], ['ジャンプ', '跳ぶ'], ['蒼の刀', '斬る'], ['ターボ', 'ターボ'], ['紅蒼交錯', '交錯']]      // タッチで遊んでいるときは、ボタンの名前で（2026-12-07）
        : [['加速 / 減速', '↑ / ↓'], ['ハンドル', '← →'], ['ジャンプ', 'Space'], ['蒼の刀', 'J'], ['ターボ', 'Shift'], ['紅蒼交錯', 'F'], ['回復薬', '1']]).forEach(function (k, i) {
        U.T(g2, k[0], 40, 296 + i * 42, 26, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 300, 296 + i * 42, 26, '#7af3ff', 'left', U.font, '#120a30', 4);
      });
    }
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.6)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, I.touchOn ? 'Ⅱ か、画面をさわると再開' : 'Esc / Enter で再開', 960, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.6 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 入口
  R.Race = {
    pad: 'race',      // タッチでは、◀▶ ハンドル・▼ 減速（加速はいつも）と、斬る・跳ぶ・ターボ・交錯・薬（90_main.js・template.html の #touch.race。2026-12-07）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'race'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!built) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) ckpt = 0;
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ();
      if (fromCk && ckpt) { Z.pos = CK_Z - PZ; Z.gome = 5; Z.saidGate = true; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].s * SEGL < CK_Z + 2000) Z.ev++; }
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { G.state = 'shoot'; Z.state = 'count'; Z.cdT = 0; R.bgm((G.S && G.S.bgm) || 'city'); };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; if (R.engine) R.engine(0); },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) { if (R.engine) R.engine(0); return; }
      if (Z.slowT > 0) { Z.slowT--; if (Z.slowT % 2) return; }      // 山頂に着いた瞬間だけ、ゆっくり
      step();
      if (G.state === 'shoot' && Z.state !== 'count') { G.time++; if (G.stg) G.stg.time++; }
      // エンジンと風の音（速いほど高く、ターボと加速板では、うなりが強くなる）
      if (R.engine) R.engine(Z.state === 'play' ? 1 : Z.state === 'count' ? 0.55 : Z.state === 'goal' && Z.spd > 3 ? 0.8 : 0, Z.spd, Z.boostT > 0 || Z.turbo ? 1 : 0);
    },
    idle: function () { if (!Z) return; Z.idleT++; knightWatch(); updFx(); if (R.engine) R.engine(0); },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
      drawBike(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, k = Z ? Z.kills : 0, n = Z ? Z.nice : 0, h = Z ? Z.hits : 0;
      // タイムの目安: 速くした（2026-12-02）ので縮めた（前は 130 / 160 / 200 秒）
      var tp = sec <= 105 ? 3 : sec <= 130 ? 2 : sec <= 165 ? 1 : 0, kp =k >= 20 ? 3 : k >= 13 ? 2 : k >= 7 ? 1 : 0, np = n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0;
      var hp = Math.max(0, (h <= 3 ? 3 : h <= 7 ? 2 : h <= 12 ? 1 : 0) - retry), total = tp + kp + np + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['撃破', k + ' 体', kp], ['NICE 着地', n + ' 回', np], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, z: pz(), x: Z.x, alt: Z.alt, air: Z.air, spd: Z.spd, hp: Z.hp, bat: Z.bat, cross: Z.cross, kills: Z.kills, nice: Z.nice, hits: Z.hits, ckpt: ckpt, gome: Z.gome, foes: Z.foes.length, obs: Z.obs.length, shots: Z.shots.length, off: Z.off, seg: Math.floor(pz() / SEGL) } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, len: function () { return LEN; }, z: function () { return Z; }, seg: function (z) { return segAt(z); }, roadY: roadY, pz: function () { return pz(); }, marks: M },
    consts: { LEN: LEN, CK_Z: CK_Z, SUMMIT: SUMMIT, SEGL: SEGL, LANE: LANE, VMAX: VMAX, CLIFF: CLIFF }
  };
})();
