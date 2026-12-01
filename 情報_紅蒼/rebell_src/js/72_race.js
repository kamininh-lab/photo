// 第2章 第5話（開聞岳）: バイクで山を登るレース。R.Race（入口の形は 70_shooter.js の R.Shooter・71_vshooter.js の R.VShooter と同じ。50_game.js の R.shooterOf が S.shooter === 'race' で選ぶ）。
//   三ノ宮先生が作った登山用バイクに、紅（運転）と蒼（うしろで刀）が 2 人乗り。開聞岳の登山道（2 合目 → 10 合目）を、横から見て登っていく。
//   ・道は奥から手前へ 3 本のレーン（↑↓ で移る）。→ で加速、← で減速、Shift でターボ（電池を使う）、Space でジャンプ、J で蒼の刀（前の敵・岩・柵を斬る）。
//   ・ジャンプ台やこぶで宙に浮く。空中では ←→ で車体をかたむけ、道の傾きにそろえて着地すると NICE（加速・電池・交錯がたまる）。大きくずれると転倒。
//   ・じゃまをするもの: 帝国のバイク兵（体当たり）/ 山の障害物（岩・倒木・ぬかるみ・噴気・落石・柵）/ 空から（帝国のドローンの爆弾・砲台の砲弾。落ちる所に赤い印が出る）。
//   ・体力 = バイクの耐久（100）。回復薬でなおせる。0 になったらゲームオーバー。5 合目を過ぎていれば、そこから再開。
//   ・F で紅蒼交錯（ゲージ 100）: 画面の敵と、落ちてくる物をまとめて消す。
//   会話のキー: kaimon（スタートの前）/ kaimon_end（山頂で帝国騎士が待つ）。R.TALKS に無ければ飛ばす。
//   絵はぜんぶこのファイルの中で作る（背景・バイク・敵）。紅と蒼は本編のコマ（R.SPR）の上半身を切り出して、バイクに座らせる。騎士は 09_knight_art.js。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 空・山・道・バイクより奥の物 / 上の層 = バイクより手前の物・爆発）。間に、細かい層のバイク（2 倍の細かさ）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI;
  var LEN = 17000;                 // 道のり（ドット）。2 合目の登山口 → 10 合目（山頂）
  var SUMMIT = LEN - 240;          // ここから先は平らな山頂
  var CK_X = Math.round(LEN * 3 / 8);      // 5 合目（チェックポイント）
  var BX = 150, BASEY = 188, LDY = 11;     // バイクの画面の x、まん中のレーンの道の高さ（画面の y）、レーンの間
  var GRAV = 0.24, VMAX = 3.3, VTURBO = 4.6, VCRUISE = 2.1, VSLOW = 1.0;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', tamarin: '#7dffb0', sannomiya: '#8ab8ff' };
  var Z = null, built = false, rng = Math.random, seedN = null, ckpt = 0;
  var cvLo = null, gLo = null, cvHi = null, gHi = null;
  var BIKE = null, FOE = null, SPR = {};      // 絵

  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function lerp(a, b, t) { return a + (b - a) * t; }

  // ================================================================ 道の高さ
  //   g(x) = ゆるい登り（0.10）＋ うねり ＋ 台本の地形（ジャンプ台 ramp・こぶ bump）。山頂から先は平ら
  var TER = [];
  function ramp(x, L, H) { TER.push({ k: 'ramp', x: x, L: L, H: H }); }
  function bump(x, L, H) { TER.push({ k: 'bump', x: x, L: L, H: H }); }
  function base(x) { return x * 0.1 + Math.sin(x / 310) * 7 + Math.sin(x / 97) * 2; }
  function gRaw(x) {
    var h = base(x), i, f, u;
    for (i = 0; i < TER.length; i++) {
      f = TER[i]; u = x - f.x; if (u < 0 || u > f.L) continue;
      if (f.k === 'ramp') h += f.H * (u / f.L);
      else h += f.H * Math.sin(PI * u / f.L);
    }
    return h;
  }
  var GS = null;      // 1 ドットごとの高さの表（作ってから使う）
  function g(x) { if (x >= SUMMIT) x = SUMMIT; if (x < 0) x = 0; var i = x | 0, t = x - i; return GS ? lerp(GS[i], GS[i + 1], t) : gRaw(x); }
  function slope(x) { return (g(x + 2) - g(x - 2)) / 4; }
  function onRamp(x) { for (var i = 0; i < TER.length; i++) { var f = TER[i]; if (f.k === 'ramp' && x >= f.x && x <= f.x + f.L) return f; } return null; }

  // ================================================================ 台本（道のりの位置 x に置くもの）
  //   lane: 0 = 奥、1 = まん中、2 = 手前、-1 = 3 本ぜんぶ
  var SCRIPT = [];
  function put(kind, x, lane, o) { var e = { kind: kind, x: x, lane: lane }; for (var k in (o || {})) e[k] = o[k]; SCRIPT.push(e); }
  var GOME = [];      // 合目の看板 [{ n, x }]
  (function course() {
    var r = R.rng ? R.rng(20261201) : Math.random, i, x;
    for (i = 2; i <= 10; i++) GOME.push({ n: i, x: i === 10 ? LEN - 240 - 60 : Math.round((i - 2) / 8 * LEN) + (i === 2 ? 120 : 0) });
    // ---- 2 合目〜3 合目: 森の中。操作に慣れる
    bump(700, 90, 9); put('item', 700, 1, { it: 'star', alt: 22 });
    put('mud', 1050, 0, { L: 90 }); put('rock', 1300, 2); put('item', 1300, 1, { it: 'bat' });
    ramp(1600, 70, 22); put('item', 1690, 1, { it: 'star', alt: 40 }); put('item', 1720, 1, { it: 'star', alt: 34 });
    put('rider', 2000, 0, { mode: 'ahead' }); put('barr', 2350, 1); put('rock', 2350, 0);
    bump(2600, 70, 8); bump(2720, 70, 8);
    put('rider', 2900, 2, { mode: 'behind' }); put('mud', 3100, 1, { L: 110 }); put('item', 3150, 0, { it: 'fix' });
    ramp(3400, 80, 26); put('log', 3640, -1);
    put('rider', 3800, 1, { mode: 'ahead' }); put('rider', 3880, 0, { mode: 'ahead' });
    // ---- 3 合目〜5 合目: 森がまばらに。帝国のバイク兵とドローン
    put('drone', 4300, 1); put('rock', 4500, 1); put('rock', 4560, 2); put('item', 4560, 0, { it: 'bat' });
    ramp(4800, 70, 24); put('item', 4880, 1, { it: 'star', alt: 44 });
    put('rider', 5000, 2, { mode: 'behind' }); put('rider', 5060, 0, { mode: 'behind' });
    put('barr', 5350, 0); put('barr', 5350, 2); put('mud', 5500, 1, { L: 80 });
    put('drone', 5700, 0); put('log', 5950, -1); put('item', 5950, 1, { it: 'star', alt: 26 });
    // 5 合目（チェックポイント CK_X = 6375）
    put('item', CK_X + 80, 1, { it: 'fix' });
    // ---- 5 合目〜7 合目: 低い木と溶岩の原。噴気とドローン
    put('vent', 6700, 0); put('vent', 6820, 2); put('rider', 6900, 1, { mode: 'ahead' });
    ramp(7150, 80, 28); put('item', 7240, 0, { it: 'bat', alt: 40 });
    put('drone', 7500, 2); put('vent', 7700, 1); put('rock', 7850, 0); put('rider', 7900, 2, { mode: 'behind' });
    bump(8100, 80, 10); bump(8230, 80, 10); bump(8360, 80, 10);
    put('mud', 8600, 2, { L: 120 }); put('barr', 8700, 1); put('rider', 8800, 0, { mode: 'ahead' }); put('rider', 8860, 1, { mode: 'ahead' });
    put('log', 9100, -1); put('item', 9300, 1, { it: 'fix' });
    // ---- 7 合目〜9 合目: 岩場。落石と、帝国の砲台
    put('fall', 9500, -1, { until: 11200, every: 75 });
    put('turret', 9900, 0); put('rock', 10050, 1); put('vent', 10200, 2);
    ramp(10450, 80, 26); put('item', 10540, 1, { it: 'star', alt: 46 });
    put('rider', 10700, 1, { mode: 'behind' }); put('rider', 10760, 2, { mode: 'behind' }); put('drone', 10900, 1);
    put('turret', 11400, 0); put('barr', 11500, 0); put('barr', 11500, 1); put('item', 11600, 2, { it: 'bat' });
    put('log', 11900, -1); put('vent', 12150, 0); put('vent', 12150, 1);
    // ---- 9 合目〜10 合目: 雲の上。最後の追いこみ
    put('fall', 12400, -1, { until: 14500, every: 60 });
    put('rider', 12600, 0, { mode: 'ahead' }); put('rider', 12660, 1, { mode: 'ahead' }); put('rider', 12720, 2, { mode: 'ahead' });
    ramp(13000, 80, 30); put('item', 13100, 1, { it: 'fix', alt: 44 });
    put('turret', 13400, 0); put('drone', 13500, 2); put('rock', 13700, 2); put('mud', 13800, 1, { L: 90 });
    put('rider', 14000, 1, { mode: 'behind' }); put('rider', 14060, 0, { mode: 'behind' });
    put('log', 14400, -1); put('barr', 14700, 1); put('barr', 14700, 2); put('vent', 14900, 0);
    put('drone', 15100, 1); bump(15350, 90, 12); put('rider', 15500, 2, { mode: 'ahead' });
    ramp(15900, 90, 32); put('item', 16010, 1, { it: 'star', alt: 50 }); put('item', 16050, 1, { it: 'star', alt: 44 });
    // こまかい木の実（得点）を、ところどころに
    for (x = 800; x < LEN - 600; x += 380 + (r() * 260 | 0)) put('item', x, r() * 3 | 0, { it: 'star' });
    SCRIPT.sort(function (a, b) { return a.x - b.x; });
  })();
  function buildTerrain() { GS = new Float32Array(LEN + 4); for (var i = 0; i < GS.length; i++) GS[i] = gRaw(Math.min(i, SUMMIT)); }

  // ================================================================ 状態
  function newZ() {
    return {
      t: 0, idleT: 0, state: 'ready', paused: false, ev: 0, endT: 0, overT: 0, goT: 0, cd: 0, slashT: 0, slashCd: 0,
      b: { x: 60, y: 0, vy: 0, lane: 1, laneT: 1, air: false, airT: 0, pitch: 0, spd: 0, crashT: 0, inv: 0, spin: 0, wheel: 0, mud: false },
      camX: 0, camH: 0, hp: 100, bat: 60, cross: 0, crossT: 0, kills: 0, hits: 0, nice: 0, score: 0, shown: 0,
      foes: [], obs: [], items: [], shots: [], fx: [], pops: [], speech: null, speechCd: 0, gome: 2, gomeT: 0, flash: 0, shake: 0,
      fallZone: null, nextFall: 0, tut: 0, cdT: 0
    };
  }
  function say(who, text, dur, force) {
    if (!force && (Z.speechCd > 0 || Z.speech)) return;
    Z.speech = { who: who, text: text, t: dur || 80 }; Z.speechCd = (dur || 80) + 50;
  }
  function pop(x, alt, lane, s, c) { Z.pops.push({ x: x, alt: alt, lane: lane, s: s, c: c || '#ffffff', t: 44 }); }
  function hurt(dmg, why) {
    var b = Z.b; if (b.inv > 0 || Z.state !== 'play' || R.Race.debug.god) return false;
    Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; b.inv = 70; Z.shake = 8; Z.flash = 0.35; R.snd('hurt');
    fxBurst(b.x + 6, b.y + 10, b.lane, '#ffd36a', 10);
    if (Z.hp <= 0) { Z.state = 'over'; Z.overT = 110; b.crashT = 999; R.snd('explosion'); fxBoom(b.x, b.y + 6, b.lane, true); say('aoi', '紅っ……！', 90, true); }
    else if (why === 'crash' || Z.hp < 35) say(why === 'crash' ? 'kurenai' : 'aoi', why === 'crash' ? 'いったぁ……！　まだまだ！' : 'バイク、もう限界かも……！', 70);
    return true;
  }
  function crash() {
    var b = Z.b; if (b.crashT > 0) return;
    if (hurt(12, 'crash')) { b.crashT = 48; b.spd = Math.min(b.spd, 0.4); b.spin = 0; }
  }

  // ================================================================ 置くもの・敵
  function spawnFrom(e) {
    var b = Z.b, o;
    switch (e.kind) {
      case 'rock': Z.obs.push({ kind: 'rock', x: e.x, lane: e.lane, hp: 2, h: 12, w: 14 }); break;
      case 'barr': Z.obs.push({ kind: 'barr', x: e.x, lane: e.lane, hp: 1, h: 13, w: 12 }); break;
      case 'log': Z.obs.push({ kind: 'log', x: e.x, lane: -1, hp: 99, h: 9, w: 12 }); break;
      case 'mud': Z.obs.push({ kind: 'mud', x: e.x, lane: e.lane, L: e.L || 90, h: 0, w: e.L || 90 }); break;
      case 'vent': Z.obs.push({ kind: 'vent', x: e.x, lane: e.lane, h: 0, w: 16, ph: (e.x * 7) % 140 }); break;
      case 'turret': Z.foes.push({ kind: 'turret', x: e.x, lane: e.lane, hp: 1, cd: 40, t: 0 }); break;
      case 'item': Z.items.push({ it: e.it, x: e.x, lane: e.lane, alt: e.alt || 6, t: 0 }); break;
      case 'drone': Z.foes.push({ kind: 'drone', x: b.x + 330, lane: e.lane, alt: 70, hp: 1, t: 0, drops: 0, cd: 90, leave: false }); break;
      case 'rider':
        o = { kind: 'rider', lane: e.lane, laneT: e.lane, hp: 1, t: 0, cd: 0, ram: 0, wheel: 0 };
        if (e.mode === 'behind') { o.x = b.x - 160; o.spd = Math.max(b.spd + 1.2, 3.2); o.cruise = 2.5 + rng() * 0.4; }
        else { o.x = Math.max(e.x, b.x + 300); o.spd = 1.9 + rng() * 0.5; o.cruise = o.spd; }
        o.mode = e.mode; Z.foes.push(o);
        if (Z.tut < 3) { Z.tut = 3; say('aoi', '帝国のバイク兵……！　J で斬るね。', 90, true); }
        break;
      case 'fall': Z.fallZone = { until: e.until, every: e.every }; Z.nextFall = Z.t + 20; say('kurenai', 'うわっ、上から岩が！　赤い印をよけて！', 90, true); break;
    }
  }
  // 空から落ちてくる物（落石・爆弾・砲弾）: 落ちる所（x, lane）に印。T コマで着く
  function drop(kind, x, lane, T, from) { Z.shots.push({ kind: kind, x: x, lane: lane, T: T, t: 0, fx: from ? from.x : x, fa: from ? from.alt : 200, flane: from ? from.lane : lane }); }

  function laneHit(a, lane, w) { return lane < 0 || Math.abs(a - lane) < (w || 0.55); }
  function killFoe(e) {
    e.dead = true; Z.kills++; G.kills = (G.kills || 0) + 1; Z.score += e.kind === 'turret' ? 800 : 400; Z.cross = Math.min(100, Z.cross + 6);
    fxBoom(e.x, e.kind === 'drone' ? g(e.x) + e.alt : g(e.x) + (e.kind === 'turret' ? 30 : 8), e.kind === 'turret' ? 0 : e.lane, e.kind !== 'drone');
    pop(e.x, 26, e.lane, e.kind === 'turret' ? '800' : '400', '#ffe98a'); R.snd('enemy_die');
    if (R.GX && R.GX.gainExp) { var lv = G.pl.lv; R.GX.gainExp(1); G.toast = null; if (G.pl.lv > lv) pop(Z.b.x, 40, Z.b.lane, 'LEVEL UP!', '#ffe04a'); }
  }

  function updFoes() {
    var b = Z.b, i, e;
    for (i = 0; i < Z.foes.length; i++) {
      e = Z.foes[i]; e.t++;
      if (e.kind === 'rider') {
        // 近いと、こちらのレーンへ寄せて体当たりしてくる
        var dx = e.x - b.x;
        if (e.mode === 'behind' && dx > 30) e.spd += (e.cruise - e.spd) * 0.02;
        else if (e.mode === 'behind') e.spd += (Math.max(b.spd + 0.7, 3.0) - e.spd) * 0.05;
        if (Math.abs(dx) < 90 && --e.cd <= 0 && Z.state === 'play') { e.laneT = Math.round(b.lane); e.cd = 50; }
        e.lane += clamp(e.laneT - e.lane, -0.045, 0.045);
        e.x += e.spd; e.wheel += e.spd;
        if (e.ram > 0) e.ram--;
        if (Z.state === 'play' && !e.ram && Math.abs(e.lane - b.lane) < 0.45 && Math.abs(dx) < 17 && b.y - g(b.x) < 7) {
          e.ram = 40;
          if (hurt(6, 'ram')) { b.spd *= 0.55; b.laneT = b.lane < 1 ? b.lane + 1 : b.lane > 1 ? b.lane - 1 : (e.lane < b.lane ? 2 : 0); }
          e.spd *= dx > 0 ? 1.15 : 0.6; fxBurst((e.x + b.x) / 2, g(b.x) + 8, b.lane, '#ffffff', 6); R.snd('hit_heavy');
        }
        // 障害物に当たると、帝国兵のほうが転ぶ
        for (var k = 0; k < Z.obs.length; k++) { var o = Z.obs[k]; if (o.h && !o.dead && laneHit(e.lane, o.lane) && Math.abs(e.x - o.x) < 10) { e.dead = true; fxBoom(e.x, g(e.x) + 8, e.lane, true); R.snd('explosion'); break; } }
        if (e.x < b.x - 260 || e.x > b.x + 700) e.gone = true;
      } else if (e.kind === 'drone') {
        // 前の空に浮かんで、印をつけた所へ爆弾を落とす。3 つ落とすと去る
        var want = b.x + 110 + Math.sin(e.t / 40) * 30;
        if (e.leave) { e.x += b.spd + 2; e.alt += 0.8; }
        else e.x += clamp(want - e.x, -3, 3 + b.spd);
        if (!e.leave) e.alt += ((e.t > 60 ? 38 : 70) - e.alt) * 0.04;
        e.lane += clamp(b.lane - e.lane, -0.02, 0.02);
        if (!e.leave && --e.cd <= 0 && Z.state === 'play') {
          e.cd = 110; e.drops++;
          drop('bomb', b.x + b.spd * 48 + 6, Math.round(b.lane), 48, { x: e.x, alt: g(e.x) + e.alt, lane: e.lane }); R.snd('enemy_shot');
          if (e.drops >= 3) e.leave = true;
        }
        if (e.x < b.x - 220 || e.alt > 200) e.gone = true;
      } else if (e.kind === 'turret') {
        // 山腹の砲台: 近づくと、道へ砲弾を撃ちこむ
        var d2 = e.x - b.x;
        if (d2 < 330 && d2 > -20 && --e.cd <= 0 && Z.state === 'play') {
          e.cd = 95; e.fire = 10;
          drop('shell', b.x + b.spd * 60 + 4, (rng() * 3) | 0, 60, { x: e.x, alt: g(e.x) + 44, lane: -0.8 }); R.snd('fire');
        }
        if (e.fire > 0) e.fire--;
        if (d2 < -260) e.gone = true;
      }
    }
    Z.foes = Z.foes.filter(function (q) { return !q.dead && !q.gone; });
  }

  function updShots() {
    var b = Z.b;
    if (Z.fallZone && Z.state === 'play') {
      if (b.x > Z.fallZone.until) Z.fallZone = null;
      else if (Z.t >= Z.nextFall) {
        Z.nextFall = Z.t + Z.fallZone.every + (rng() * 30 | 0);
        var ln = rng() < 0.55 ? Math.round(b.lane) : (rng() * 3) | 0;
        drop('fall', b.x + b.spd * 64 + 10 + rng() * 40, ln, 64, null);
      }
    }
    for (var i = 0; i < Z.shots.length; i++) {
      var s = Z.shots[i]; s.t++;
      if (s.t >= s.T) {
        s.dead = true;
        fxBoom(s.x, g(s.x) + 4, s.lane, s.kind !== 'bomb');
        if (s.kind === 'fall') { fxBurst(s.x, g(s.x) + 6, s.lane, '#8a7466', 12); R.snd('slam_red'); } else R.snd('explosion');
        if (Z.state === 'play' && Math.abs(b.lane - s.lane) < 0.6 && Math.abs(b.x - s.x) < 15 && b.y - g(b.x) < 18) { if (hurt(s.kind === 'fall' ? 12 : 10, 'boom')) b.spd *= 0.6; }
      }
    }
    Z.shots = Z.shots.filter(function (q) { return !q.dead; });
  }

  function updObs() {
    var b = Z.b, i, o, alt = b.y - g(b.x);
    b.mud = false;
    for (i = 0; i < Z.obs.length; i++) {
      o = Z.obs[i];
      if (o.dead) continue;
      if (o.kind === 'mud') { if (laneHit(b.lane, o.lane, 0.6) && b.x > o.x - 4 && b.x < o.x + o.L && alt < 2) { b.mud = true; if (Z.t % 3 === 0) fxDirt(b.x - 8, b.lane, '#4a3426'); } }
      else if (o.kind === 'vent') {
        var on = ventOn(o);
        if (on && Z.t % 4 === 0) Z.fx.push({ k: 'steam', x: o.x + (rng() - 0.5) * 8, alt: 4, lane: o.lane, vx: (rng() - 0.5) * 0.3, va: 1.2 + rng() * 0.8, t: 0, T: 40 + (rng() * 20 | 0) });
        if (on && laneHit(b.lane, o.lane, 0.6) && Math.abs(b.x - o.x) < 11 && alt < 26) { if (hurt(8, 'vent')) { b.vy = Math.max(b.vy, 3); b.air = true; } }
      } else if (Math.abs(b.x + 10 - o.x) < o.w * 0.5 + 6 && laneHit(b.lane, o.lane, 0.5) && alt < o.h && Z.state === 'play') {
        crash(); if (o.kind === 'log') b.x = Math.min(b.x, o.x - 44);
        else { o.dead = true; fxBurst(o.x, g(o.x) + 6, o.lane, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 10); }
      }
      if (o.x < b.x - 240) o.gone = true;
    }
    Z.obs = Z.obs.filter(function (q) { return !q.dead && !q.gone; });
  }
  function ventOn(o) { var u = (Z.t + o.ph) % 150; return u >= 90 && u < 145; }
  function ventWarn(o) { var u = (Z.t + o.ph) % 150; return u >= 64 && u < 90; }

  function updItems() {
    var b = Z.b, alt = b.y - g(b.x);
    for (var i = 0; i < Z.items.length; i++) {
      var it = Z.items[i]; it.t++;
      if (Math.abs(b.lane - it.lane) < 0.6 && Math.abs(b.x + 8 - it.x) < 14 && Math.abs(alt + 10 - it.alt) < 18) {
        it.dead = true; R.snd('pickup');
        if (it.it === 'bat') { Z.bat = Math.min(100, Z.bat + 35); pop(it.x, it.alt + 8, it.lane, '電池+', '#7af3ff'); }
        else if (it.it === 'fix') { Z.hp = Math.min(100, Z.hp + 25); pop(it.x, it.alt + 8, it.lane, '修理+', '#9dffb0'); say('kurenai', 'へへっ、先生の工具、助かる！', 60); }
        else { Z.score += 100; Z.cross = Math.min(100, Z.cross + 2); pop(it.x, it.alt + 8, it.lane, '100', '#ffe98a'); }
      }
      if (it.x < b.x - 200) it.dead = true;
    }
    Z.items = Z.items.filter(function (q) { return !q.dead; });
  }

  // 蒼の刀: 前のレーン（となりのレーンの半分まで）を斬る。宙にいるときは、ドローンにも届く
  function slash() {
    var b = Z.b, alt = b.y - g(b.x), i, hit = false;
    Z.slashT = 10; Z.slashCd = 18; R.snd(['slash_blue1', 'slash_blue2', 'slash_blue3'][Z.t % 3]);
    for (i = 0; i < Z.foes.length; i++) {
      var e = Z.foes[i], dx = e.x - b.x;
      if (e.kind === 'rider' && dx > -6 && dx < 54 && Math.abs(e.lane - b.lane) < 0.8 && alt < 20) { killFoe(e); hit = true; }
      else if (e.kind === 'drone' && dx > -10 && dx < 60 && Math.abs(e.lane - b.lane) < 1.2 && Math.abs(e.alt - alt - 14) < 26) { killFoe(e); hit = true; }
    }
    for (i = 0; i < Z.obs.length; i++) {
      var o = Z.obs[i], d = o.x - b.x;
      if ((o.kind === 'rock' || o.kind === 'barr') && d > 0 && d < 56 && laneHit(b.lane, o.lane, 0.8) && alt < 18) {
        if (--o.hp <= 0) { o.dead = true; Z.score += 150; pop(o.x, 18, o.lane, '150', '#ffe98a'); fxBurst(o.x, g(o.x) + 6, o.lane, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 12); R.snd('hit_heavy'); }
        else fxBurst(o.x, g(o.x) + 8, o.lane, '#ffffff', 5);
        hit = true;
      }
    }
    if (hit) Z.cross = Math.min(100, Z.cross + 2);
  }
  // 紅蒼交錯: 画面の中の敵・落ちてくる物・岩と柵をまとめて消す
  function useCross() {
    if (Z.cross < 100) { R.snd('deny'); return; }
    Z.cross = 0; Z.crossT = 50; Z.flash = 0.7; Z.shake = 10; R.snd('cross');
    var b = Z.b;
    Z.foes.forEach(function (e) { if (e.x > b.x - 120 && e.x < b.x + 340) killFoe(e); });
    Z.shots.forEach(function (s) { s.dead = true; fxBurst(s.x, g(s.x) + 30, s.lane, '#ffb8e6', 6); });
    Z.obs.forEach(function (o) { if ((o.kind === 'rock' || o.kind === 'barr') && o.x > b.x && o.x < b.x + 340) { o.dead = true; fxBurst(o.x, g(o.x) + 6, o.lane, '#ffb8e6', 8); } });
    say('aoi', '紅蒼交錯――！', 60, true);
  }
  function usePotion() {
    var p = G.pl;
    if (!(p.potions > 0) || Z.hp >= 100) { R.snd('deny'); return; }
    p.potions--; Z.hp = Math.min(100, Z.hp + 50); R.snd('potion'); pop(Z.b.x, 34, Z.b.lane, '修理+50', '#9dffb0');
  }

  // ================================================================ バイク
  function updBike() {
    var b = Z.b, play = Z.state === 'play', gh, sl;
    if (b.inv > 0) b.inv--;
    var target = VCRUISE;
    if (play && b.crashT <= 0) {
      if (I.hit.up) b.laneT = Math.max(0, b.laneT - 1);
      if (I.hit.down) b.laneT = Math.min(2, b.laneT + 1);
      if (!b.air) { if (I.down.right) target = VMAX; else if (I.down.left) target = VSLOW; }
      else target = b.spd;
      if (I.down.dash && Z.bat > 0 && !b.air) { target = VTURBO; Z.bat = Math.max(0, Z.bat - 0.32); if (Z.t % 3 === 0) Z.fx.push({ k: 'spark', x: b.x - 14, alt: 6, lane: b.lane, vx: -1.5, va: 0.3, t: 0, T: 14, c: '#7af3ff' }); }
      if (I.hit.jump && !b.air) { b.vy = 3.5 + Math.max(0, slope(b.x)) * b.spd; b.air = true; b.airT = 0; R.snd('jump'); }
      if (I.hit.attack && Z.slashCd <= 0) slash();
      if (I.hit.cross || I.hit.special) useCross();
      if (I.hit.potion) usePotion();
    } else if (Z.state === 'goal') target = 0;
    else if (!play) target = 0;
    if (b.mud) target = Math.min(target, 1.3);
    if (b.crashT > 0) { b.crashT--; target = 0.3; b.spin += 0.35; if (b.crashT === 0) { b.spin = 0; b.inv = 60; } }
    if (!b.air) b.spd += (target - b.spd) * (target > b.spd ? 0.035 : 0.06);
    if (Z.state === 'goal' || Z.state === 'done') { b.spd *= 0.9; if (b.x > LEN - 70) b.spd *= 0.6; }
    b.lane += clamp(b.laneT - b.lane, -0.09, 0.09);
    b.x += b.spd; b.wheel += b.spd;
    // 上下: 地面に沿う。地面が急に下がると（ジャンプ台の先）、宙に浮く
    b.y += b.vy; b.vy -= GRAV; gh = g(b.x); sl = slope(b.x);
    if (b.y <= gh) {
      if (b.air && b.airT > 14) land(sl);
      b.y = gh; b.vy = sl * b.spd; b.air = false; b.airT = 0;
    } else if (b.y > gh + 1.5) { if (!b.air) { b.air = true; b.airT = 0; } }
    if (b.air) {
      b.airT++;
      b.pitch -= 0.011;      // 宙では、前がだんだん下がる
      if (play && b.crashT <= 0) { if (I.down.left) b.pitch += 0.034; if (I.down.right) b.pitch -= 0.026; }
      b.pitch = clamp(b.pitch, -1.1, 1.2);
    } else b.pitch += (Math.atan(sl) - b.pitch) * 0.35;
    if (!b.air && b.spd > 1 && Z.t % 3 === 0 && !b.mud) fxDirt(b.x - 16, b.lane, '#b89068');
  }
  function land(sl) {
    var b = Z.b, d = Math.abs(b.pitch - Math.atan(sl));
    if (d < 0.26) {
      Z.nice++; b.spd = Math.min(VTURBO, b.spd + 0.7); Z.bat = Math.min(100, Z.bat + 10); Z.cross = Math.min(100, Z.cross + 8); Z.score += 300;
      pop(b.x, 30, b.lane, 'NICE!', '#ffe04a'); R.snd('rankup'); fxBurst(b.x, b.y + 2, b.lane, '#ffe04a', 8);
      if (Z.nice === 1) say('kurenai', 'やったぁ、きれいに着地！', 60, true);
    } else if (d < 0.62) { R.snd('land'); fxDirt(b.x - 4, b.lane, '#b89068'); fxDirt(b.x + 6, b.lane, '#b89068'); }
    else { crash(); if (Z.tut < 4) { Z.tut = 4; say('aoi', '宙では ←→ で傾きを直して。道とそろえて着地だよ。', 110, true); } }
  }

  // ================================================================ 粒
  function fxDirt(x, lane, c) { Z.fx.push({ k: 'dirt', x: x, alt: 1, lane: lane, vx: -0.6 - rng() * 0.8, va: 0.6 + rng() * 0.8, t: 0, T: 18 + (rng() * 10 | 0), c: c }); }
  function fxBurst(x, alt, lane, c, n) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, s = 0.6 + rng() * 1.6; Z.fx.push({ k: 'spark', x: x, alt: alt - g(x), lane: lane, vx: Math.cos(a) * s, va: Math.sin(a) * s + 0.6, t: 0, T: 18 + (rng() * 14 | 0), c: c }); } }
  function fxBoom(x, h, lane, big) { Z.fx.push({ k: 'boom', x: x, alt: h - g(x), lane: lane, t: 0, T: big ? 30 : 22, big: big }); }
  function updFx() {
    Z.fx.forEach(function (p) { p.t++; p.x += p.vx || 0; p.alt += p.va || 0; if (p.k === 'spark' || p.k === 'dirt') p.va -= 0.08; if (p.k === 'steam') { p.va *= 0.98; } });
    Z.fx = Z.fx.filter(function (p) { return p.t < p.T && p.x > Z.b.x - 260; });
    Z.pops.forEach(function (p) { p.t--; p.alt += 0.4; });
    Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
  }

  // ================================================================ 1 コマ
  function step() {
    var b = Z.b;
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.slashT > 0) Z.slashT--; if (Z.slashCd > 0) Z.slashCd--;
    if (Z.crossT > 0) Z.crossT--;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.85;
    if (Z.state === 'count') {
      Z.cdT++;
      if (Z.cdT % 50 === 1 && Z.cdT < 150) R.snd('select');
      if (Z.cdT === 150) { Z.state = 'play'; R.snd('start'); say('kurenai', 'いっくよー！　つかまってて、蒼！', 90, true); }
    }
    if (Z.state === 'play' || Z.state === 'goal' || Z.state === 'over' || Z.state === 'count') {
      while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < b.x + 520) { var e = SCRIPT[Z.ev++]; if (Z.state === 'play' || Z.state === 'count') spawnFrom(e); }
      updBike(); updFoes(); updShots(); updObs(); updItems();
    }
    updFx();
    // 合目の看板
    for (var i = 0; i < GOME.length; i++) if (b.x >= GOME[i].x && Z.gome < GOME[i].n) { Z.gome = GOME[i].n; Z.gomeT = 150; if (Z.gome > 2) R.snd('checkpoint'); }
    if (Z.gomeT > 0) Z.gomeT--;
    if (Z.state === 'play' && Z.tut < 2 && b.x > 1420) { Z.tut = 2; say('aoi', 'ジャンプ台！　ふちで Space を押すと、もっと高く跳べるよ。', 110, true); }
    if (Z.state === 'play' && b.x >= CK_X && ckpt === 0) { ckpt = 1; say('aoi', '5 合目。……半分、来たね。', 90, true); }
    if (Z.state === 'play' && Z.gome === 8 && !Z.said8) { Z.said8 = true; say('kurenai', 'わぁ、下ぜんぶ雲！　空を走ってるみたい！', 100, true); }
    if (Z.state === 'play' && b.x >= SUMMIT - 40) { Z.state = 'goal'; Z.endT = 120; Z.shots = []; R.snd('finish'); say('kurenai', 'とうちゃーく！　10 合目、山頂だよ！', 100, true); }
    if (Z.state === 'goal' && b.spd < 0.05 && --Z.endT <= 0) {
      Z.state = 'done'; Z.foes = []; Z.shots = [];
      if (hasTalk('kaimon_end')) R.beginTalk('kaimon_end', { mid: true, onEnd: clear }); else clear();
    }
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    // カメラ
    var tx = b.x - BX, th = g(b.x);
    Z.camX = tx; Z.camH += (th - Z.camH) * 0.12;
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }

  // ================================================================ 絵を作る
  function binar(c) {      // 半透明のふちを、くっきり（ドット絵らしく）
    var g2 = c.getContext('2d'), im = g2.getImageData(0, 0, c.width, c.height), d = im.data;
    for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0;
    g2.putImageData(im, 0, 0); return c;
  }
  function outline(c, col) {
    var W = c.width, H = c.height, g2 = c.getContext('2d'), im = g2.getImageData(0, 0, W, H), d = im.data, o = new Uint8ClampedArray(d), v = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
    for (var y = 0; y < H; y++) for (var x = 0; x < W; x++) {
      var k = (y * W + x) * 4; if (d[k + 3]) continue;
      if ((x > 0 && d[k - 1]) || (x < W - 1 && d[k + 7]) || (y > 0 && d[k - W * 4 + 3]) || (y < H - 1 && d[k + W * 4 + 3])) { o[k] = v[0]; o[k + 1] = v[1]; o[k + 2] = v[2]; o[k + 3] = 255; }
    }
    im.data.set(o); g2.putImageData(im, 0, 0); return c;
  }
  function poly(g2, pts, col) { g2.fillStyle = col; g2.beginPath(); g2.moveTo(pts[0], pts[1]); for (var i = 2; i < pts.length; i += 2) g2.lineTo(pts[i], pts[i + 1]); g2.closePath(); g2.fill(); }
  function line(g2, x0, y0, x1, y1, w, col) { g2.strokeStyle = col; g2.lineWidth = w; g2.lineCap = 'round'; g2.beginPath(); g2.moveTo(x0, y0); g2.lineTo(x1, y1); g2.stroke(); }
  function disc(g2, x, y, r, col) { g2.fillStyle = col; g2.beginPath(); g2.arc(x, y, r, 0, PI * 2); g2.fill(); }
  function wheel(g2, cx, cy, rot, rimCol) {
    disc(g2, cx, cy, 15, '#16141e'); disc(g2, cx, cy, 11.5, '#2c2a38'); disc(g2, cx, cy, 10, rimCol); disc(g2, cx, cy, 8, '#22202c');
    for (var k = 0; k < 10; k++) { var a = rot + k * PI / 5; g2.fillStyle = '#3a3848'; g2.fillRect(Math.round(cx + Math.cos(a) * 13.6) - 1, Math.round(cy + Math.sin(a) * 13.6) - 1, 3, 3); }
    for (k = 0; k < 3; k++) { var b2 = rot + k * PI * 2 / 3; line(g2, cx, cy, cx + Math.cos(b2) * 8, cy + Math.sin(b2) * 8, 2, '#9aa0ae'); }
    disc(g2, cx, cy, 3, '#dfe6f2');
  }
  // 三ノ宮先生のバイク（2 倍の細かさ。右向き。地面 = y 58、後輪 (26, 43)・前輪 (88, 43)。絵のキャンバスは 120x100 で、(4, 36) ずらして描く = 地面は y 94）
  //   白い車体に青いパネル、水色の光の線。タイヤはでこぼこのある山道用
  function bikeBody(g2, rot, pal) {
    wheel(g2, 26, 43, rot, pal.rim); wheel(g2, 88, 43, rot * 1.0, pal.rim);
    line(g2, 26, 43, 52, 36, 5, pal.arm);                                  // スイングアーム
    line(g2, 88, 43, 77, 15, 5, pal.fork); line(g2, 87, 40, 80, 22, 2, pal.gold);      // フロントフォーク
    poly(g2, [14, 23, 36, 21, 34, 29, 15, 30], pal.shell);                 // うしろのカウル
    disc(g2, 14, 26, 2.5, pal.tail);
    poly(g2, [44, 32, 66, 32, 66, 44, 48, 44], pal.engine);               // 動力（電池）
    poly(g2, [51, 35, 61, 35, 61, 41, 51, 41], pal.cell);
    poly(g2, [38, 33, 50, 19, 76, 13, 90, 20, 80, 31, 60, 37], pal.shell);       // 車体
    poly(g2, [44, 33, 54, 24, 80, 24, 74, 32, 58, 36], pal.panel);
    line(g2, 52, 22, 84, 18, 2, pal.glow);
    poly(g2, [30, 21, 58, 17, 60, 22, 32, 25], pal.seat);                  // シート
    line(g2, 78, 14, 84, 7, 3, pal.fork); line(g2, 82, 8, 88, 8, 3, pal.seat);        // ハンドル
    poly(g2, [88, 18, 94, 18, 92, 25, 87, 24], pal.light);                 // ライト
    line(g2, 14, 33, 6, 35, 4, pal.arm);                                   // うしろの噴射口
  }
  var PAL_ME = { rim: '#37e6ff', arm: '#5a6070', fork: '#cfd3dc', gold: '#f0c050', shell: '#eef2fa', panel: '#2f5cf0', glow: '#7af3ff', seat: '#2a2440', engine: '#454a58', cell: '#37e6ff', tail: '#ff4a5e', light: '#fff6c8' };
  var PAL_FOE = { rim: '#ff4a5e', arm: '#3a2a34', fork: '#6a5a66', gold: '#a04040', shell: '#2a2030', panel: '#8a1c34', glow: '#ff6a7a', seat: '#16121c', engine: '#2c2632', cell: '#ff4a5e', tail: '#ffb04a', light: '#ffd0a0' };
  // 本編の紅・蒼のコマから上半身を切って、バイクに座らせる。cut = 上から何ドット使うか、(hx, hy) = 腰をシートのどこに置くか
  function rider(g2, who, grp, idx, cut, hx, hy, hip) {
    var S = R.SPR && R.SPR[who] && R.SPR[who][grp]; if (!S) return;
    var f = S[Math.min(idx, S.length - 1)]; g2.drawImage(f.c, 0, 0, f.w, cut, hx - hip, hy - cut, f.w, cut);
  }
  function buildBike() {
    // 状態 4 つ（ふつう・斬る・痛い・交錯）× タイヤの回り 4 コマ。riders は SPR が読めてから
    var out = {}, k;
    ['run', 'slash', 'hurt', 'cross'].forEach(function (st) {
      out[st] = [];
      for (k = 0; k < 4; k++) {
        var a = can(120, 100), c = a[0], g2 = a[1]; g2.translate(4, 36);
        // うしろの蒼（座ると、紅より少し高い）
        if (st === 'slash') rider(g2, 'aoi', 'atk', 1, 40, 36, 24, 20);
        else if (st === 'hurt') rider(g2, 'aoi', 'hurt', 0, 38, 36, 24, 26);
        else if (st === 'cross') rider(g2, 'aoi', 'atk', 2, 44, 36, 24, 30);
        else rider(g2, 'aoi', 'land', 0, 36, 36, 24, 34);
        bikeBody(g2, k * PI / 8, PAL_ME);
        // 前の紅（運転。前かがみ）
        if (st === 'hurt') rider(g2, 'kurenai', 'hurt', 0, 38, 62, 21, 26);
        else if (st === 'cross') rider(g2, 'kurenai', 'atk', 3, 42, 62, 21, 28);
        else rider(g2, 'kurenai', 'dash', 0, 34, 62, 21, 38);
        out[st].push(outline(binar(c), '#10081e'));
      }
    });
    return out;
  }
  // 帝国のバイク兵（機械兵がまたがる、黒と赤のバイク）
  function buildFoe() {
    var out = [];
    for (var k = 0; k < 4; k++) {
      var a = can(120, 100), c = a[0], g2 = a[1]; g2.translate(4, 36);
      bikeBody(g2, k * PI / 8, PAL_FOE);
      poly(g2, [44, 18, 62, 16, 66, 0, 50, 2], '#e8ecf4');                 // 胴（白い装甲）
      poly(g2, [48, 4, 62, 2, 64, 12, 50, 14], '#b8c0d0');
      disc(g2, 62, -1 + 8, 7, '#e8ecf4'); poly(g2, [60, 5, 70, 5, 70, 9, 60, 9], '#ff4a5e');      // 頭と赤い目
      line(g2, 60, 10, 80, 10, 4, '#cfd3dc');                              // 腕
      out.push(outline(binar(c), '#10081e'));
    }
    return out;
  }
  // 低い解像度の小物（1 = 1 ドット）
  function sprite(rows, pal) {
    var W = rows[0].length, H = rows.length, a = can(W, H), g2 = a[1], x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var ch = rows[y].charAt(x); if (pal[ch]) { g2.fillStyle = pal[ch]; g2.fillRect(x, y, 1, 1); } }
    return a[0];
  }
  function buildSmall() {
    var P = { o: '#1a1220', a: '#8a7a70', b: '#6a5a54', c: '#a89a8e', d: '#4a3c3a', w: '#d8d0c8', r: '#d8324a', y: '#ffe04a', W: '#ffffff', R: '#ff4a5e', k: '#2a2a36', g: '#9aa0ae', G: '#5a6070', t: '#7a4a2a', T: '#a06a3a', u: '#4a2c18', c2: '#37e6ff' };
    SPR.rock = sprite(['....oooo......', '..oocccaoo....', '.ocwcaaaabo...', '.ocaaaabbbbo..', 'occaaabbbbbdo.', 'ocaaabbbbbbdo.', 'oaaabbbbbddddo', 'oaabbbbbdddddo', 'oabbbbbdddddo.', '.oooooooooooo.'], P);
    SPR.barr = sprite(['.o........o.', 'oWo......oWo', '.ooooooooooo', 'orrWWrrWWrro', 'oWWrrWWrrWWo', 'orrWWrrWWrro', '.ooooooooooo', '.oG......Go.', '.oG......Go.', '.oG......Go.', 'oGGo....oGGo', 'oooo....oooo'], P);
    SPR.drone = [sprite(['WWWW..oo..WWWW', '....ooGGoo....', '..ookkkkkkoo..', '.okkgRRRgkkko.', '..ookkkkkkoo..', '....o.oo.o....'], P), sprite(['.WW...oo...WW.', '....ooGGoo....', '..ookkkkkkoo..', '.okkgRRRgkkko.', '..ookkkkkkoo..', '....o.oo.o....'], P)];
    SPR.turret = sprite(['......ooooo.......', '.....oGgggGo......', '....oGgggggGooooooo', '....oGgRgggGkkkkkkko', '....oGgggggGooooooo', '...ooGGGGGGGoo.....', '..oGGGGGGGGGGGo....', '.oGGkkkkkkkkkGGo...', 'oooooooooooooooo...'], P);
    SPR.bomb = sprite(['.oo.', 'okko', 'okRo', '.oo.'], P);
    SPR.boulder = sprite(['..oooo..', '.ocaabo.', 'ocaabbdo', 'oaabbddo', 'oabbddo.', '.oooooo.'], P);
    SPR.bat = sprite(['..oooo..', '.oWWWWo.', 'oWWWyWWo', 'oWWyyWWo', 'oWyyyyWo', 'oWWyyWWo', 'oWWyWWWo', '.oooooo.'], { o: P.o, W: '#bff6ff', y: '#2aa8e0' });
    SPR.fix = sprite(['.oooooo.', 'oWWggWWo', 'oWWggWWo', 'oggggggo', 'oggggggo', 'oWWggWWo', 'oWWggWWo', '.oooooo.'], { o: P.o, W: '#eafff0', g: '#2ac860' });
    SPR.star = sprite(['...o...', '..oyo..', 'ooyyyoo', 'oyyWyyo', '.oyyyo.', '.oyoyo.', '.o...o.'], P);
    SPR.sign = sprite(['oooooooooooo', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', 'oTTTTTTTTTTo', 'oooooooooooo', '.....ou.....', '.....ou.....', '.....ou.....', '.....ou.....', '.....ou.....'], P);
    SPR.shrine = sprite([
      '......oooooooooo......', '....ooTTTTTTTTTToo....', '..ooTTTTTTTTTTTTTToo..', 'ooooooooooooooooooooo.', '...oWWWWWWWWWWWWWWo...', '...oWuuWWWWWWWWuuWo...',
      '...oWuuWWWrrWWWuuWo...', '...oWWWWWrrrrWWWWWo...', '...oWWWWWWWWWWWWWWo...', '..oooooooooooooooooo..', '.ogggggggggggggggggggo', 'oooooooooooooooooooooo'], P);
  }
  var KNIGHT = null;
  function build() {
    buildTerrain(); buildSmall(); FOE = buildFoe();
    var a = can(480, 270); cvLo = a[0]; gLo = a[1]; a = can(480, 270); cvHi = a[0]; gHi = a[1];
    if (window.REBELL_KNIGHT && window.REBELL_KNIGHT.stand) KNIGHT = window.REBELL_KNIGHT.stand(1);
    built = true;
  }

  // ================================================================ 描く
  function sy(h, lane) { return BASEY - (h - Z.camH) + (lane - 1) * LDY; }      // 道の上の高さ h・レーン lane の、画面の y
  function sx(x) { return x - Z.camX; }
  function prog() { return clamp(Z.b.x / LEN, 0, 1); }
  function sky(gq) {
    var p = prog(), gr = gq.createLinearGradient(0, 0, 0, 200);
    gr.addColorStop(0, p < 0.8 ? '#4a8ef0' : '#2a5ad8'); gr.addColorStop(0.6, '#9ccaff'); gr.addColorStop(1, p < 0.3 ? '#ffe6c8' : '#e6f4ff');
    gq.fillStyle = gr; gq.fillRect(0, 0, 480, 270);
    // 太陽（左上。朝から昼へ、少しずつ上がる）
    var sy0 = 64 - p * 36; gq.fillStyle = 'rgba(255,246,210,0.35)'; gq.beginPath(); gq.arc(70, sy0, 22, 0, PI * 2); gq.fill(); gq.fillStyle = '#fff8e0'; gq.beginPath(); gq.arc(70, sy0, 11, 0, PI * 2); gq.fill();
  }
  function far(gq) {
    // 遠くの海と陸。登るほど、海が下へ下がって広く見える
    var p = prog(), hz = 112 + p * 40 - (Z.camH - g(Z.b.x)) * 0.05, off = Z.camX * 0.02, i, x;
    gq.fillStyle = '#7aa8d8'; gq.fillRect(0, hz, 480, 270 - hz);
    var gr = gq.createLinearGradient(0, hz, 0, 270); gr.addColorStop(0, '#8ab8e6'); gr.addColorStop(1, '#2e6ab8'); gq.fillStyle = gr; gq.fillRect(0, hz, 480, 270 - hz);
    // 対岸の山なみ（大隅半島）
    gq.fillStyle = '#6a8ab8';
    for (x = 0; x < 480; x++) { var wx = x + off * 2, hh = 5 + Math.sin(wx / 37) * 3 + Math.sin(wx / 13) * 1.5 + (Math.sin(wx / 160) > 0.3 ? 6 : 0); gq.fillRect(x, hz - hh, 1, hh); }
    // 波のきらめき
    gq.fillStyle = 'rgba(255,255,255,0.5)';
    for (i = 0; i < 40; i++) { var hx = (hash(i * 7) * 600 - off * 6 + Z.t * 0.1) % 520; if (hx < 0) hx += 520; var hy = hz + 6 + hash(i * 13) * (270 - hz); gq.fillRect(hx - 20, hy, 3 + (i % 3), 1); }
    // 雲（登るほど下へ。9 合目からは雲の海）
    for (i = 0; i < 9; i++) {
      var cx = ((hash(i * 31) * 900 - Z.camX * 0.08) % 620 + 620) % 620 - 70, cy = 30 + hash(i * 17) * 70 + p * 110;
      cloud(gq, cx, cy, 18 + hash(i * 5) * 24, 'rgba(255,255,255,0.85)');
    }
    if (p > 0.72) {
      var a = clamp((p - 0.72) / 0.12, 0, 1); gq.fillStyle = 'rgba(248,250,255,' + (0.85 * a) + ')';
      for (x = 0; x < 480; x++) { var top = hz + 6 + Math.sin((x + Z.camX * 0.05) / 23) * 3 + Math.sin((x + Z.camX * 0.05) / 9) * 1.5; gq.fillRect(x, top, 1, 270 - top); }
    }
  }
  function cloud(gq, x, y, r, c) { gq.fillStyle = c; gq.beginPath(); gq.arc(x, y, r * 0.6, 0, PI * 2); gq.arc(x + r * 0.6, y + 2, r * 0.5, 0, PI * 2); gq.arc(x - r * 0.6, y + 3, r * 0.45, 0, PI * 2); gq.arc(x + r * 0.1, y - r * 0.3, r * 0.45, 0, PI * 2); gq.fill(); }
  // 山の斜面（道の奥 = 上り斜面）と、道と、道の下（下り斜面のふち）を 1 列ずつ
  function slopeAndRoad(gq) {
    var p = prog(), sx0, x, h, y0, top, ridge, zone;
    for (sx0 = 0; sx0 < 480; sx0++) {
      x = Z.camX + sx0; h = g(x); y0 = sy(h, 1); top = y0 - 17;
      zone = x / LEN;
      // 上り斜面: 稜線は道より 40〜80 ドット上
      ridge = top - 46 - Math.sin(x / 140) * 16 - Math.sin(x / 47) * 6 - (zone > 0.7 ? 10 : 0);
      var c1 = zone < 0.4 ? '#2e6a3a' : zone < 0.65 ? '#5a6a3a' : '#6a5448', c2 = zone < 0.4 ? '#24552e' : zone < 0.65 ? '#4a5630' : '#584640', c3 = zone < 0.4 ? '#1a4022' : zone < 0.65 ? '#3a4426' : '#463834';
      gq.fillStyle = c2; gq.fillRect(sx0, ridge, 1, top - ridge);
      // 木（森の間）・低い木（中ほど）・岩（上のほう）のでこぼこ
      var n = hash((x >> 3) + 11), m = hash((x >> 2) * 3 + 5);
      if (zone < 0.65) { var crown = (Math.sin(x / 7.3) * 0.5 + 0.5) * (zone < 0.4 ? 12 : 6) + n * 4; gq.fillStyle = c1; gq.fillRect(sx0, ridge - crown, 1, crown + 6); if (m > 0.7) { gq.fillStyle = '#7ab05a'; gq.fillRect(sx0, ridge - crown, 1, 2); } }
      else {
        gq.fillStyle = c1; gq.fillRect(sx0, ridge, 1, 4);
        for (var q = 0; q < 4; q++) {      // 岩のかたまり（明るい上の面と、暗い影）
          var cw = 7 + (q * 3) % 5, cell = ((x + q * 53) / cw) | 0, hh = hash(cell * 7 + q * 131);
          if (hh > 0.7) { var ry0 = ridge + 6 + q * ((top - ridge) / 4) + hash(cell + q) * 9, rw = (x + q * 53) % cw; if (rw < cw - 2 - (hh > 0.85 ? 0 : 2)) { gq.fillStyle = rw < 2 ? '#9a8478' : '#7a645a'; gq.fillRect(sx0, ry0, 1, 3); gq.fillStyle = '#3e302c'; gq.fillRect(sx0, ry0 + 3, 1, 1); } }
        }
        var st = ((x * 0.6 + (top - ridge) * 2) | 0) % 46; if (st < 3) { gq.fillStyle = '#4e3c36'; gq.fillRect(sx0, ridge + 10 + (x % 23), 1, 10); }      // 溶岩のすじ
        if (zone < 0.82 && hash((x >> 2) * 5 + 1) > 0.72) { gq.fillStyle = '#6a7a3a'; gq.fillRect(sx0, top - 8 - hash(x | 0) * 3, 1, 3); }      // 草のかたまり
      }
      gq.fillStyle = c3; gq.fillRect(sx0, top - 6, 1, 6);
      // 道（3 本のレーン）
      var plank = onRamp(x), col = plank ? '#c0905e' : '#a47e56';
      gq.fillStyle = '#d8b088'; gq.fillRect(sx0, top, 1, 2);
      gq.fillStyle = col; gq.fillRect(sx0, top + 2, 1, 32);
      if (!plank) { gq.fillStyle = '#ac865c'; gq.fillRect(sx0, top + 2, 1, 10); gq.fillStyle = '#9a744e'; gq.fillRect(sx0, top + 24, 1, 10); }
      if (((x | 0) >> 2) % 3 !== 0) { gq.fillStyle = plank ? '#d8a878' : '#c8a47a'; gq.fillRect(sx0, top + 12, 1, 1); gq.fillRect(sx0, top + 23, 1, 1); }
      if (plank && (x | 0) % 6 === 0) { gq.fillStyle = '#7a5430'; gq.fillRect(sx0, top + 2, 1, 32); }
      if (!plank && hash(x | 0) > 0.86) { gq.fillStyle = '#7a5a3e'; gq.fillRect(sx0, top + 3 + hash((x | 0) + 3) * 30, 1, 1); }
      // 道の手前のふち（土）と、その下は見下ろす景色
      gq.fillStyle = '#6a4a30'; gq.fillRect(sx0, top + 34, 1, 5); gq.fillStyle = '#4a3020'; gq.fillRect(sx0, top + 39, 1, 3);
      // 山頂: 平らな岩
      if (x > SUMMIT) { gq.fillStyle = '#8a7a70'; gq.fillRect(sx0, top + 2, 1, 32); if (hash(x | 0) > 0.7) { gq.fillStyle = '#6a5a54'; gq.fillRect(sx0, top + 4 + hash((x | 0) * 5) * 28, 1, 2); } }
    }
    // 合目の看板（道の奥のふち）
    GOME.forEach(function (q) {
      var X = sx(q.x); if (X < -20 || X > 500) return;
      var Y = sy(g(q.x), 0) - 7; gq.drawImage(SPR.sign, Math.round(X - 6), Math.round(Y - 10));
      gq.fillStyle = '#fff4d8'; gq.font = '7px sans-serif'; gq.textAlign = 'center'; gq.fillText(q.n === 10 ? '頂' : q.n + '合', Math.round(X), Math.round(Y - 4)); gq.textAlign = 'left';
    });
    // 山頂のほこらと、騎士
    var SX = sx(LEN - 40);
    if (SX < 520) {
      var Y2 = sy(g(LEN - 40), 0) - 6; gq.drawImage(SPR.shrine, Math.round(SX - 11), Math.round(Y2 - 12));
      if (KNIGHT && (Z.state === 'done' || Z.state === 'goal')) gq.drawImage(KNIGHT, Math.round(sx(LEN - 6) - 10), Math.round(sy(g(LEN - 6), 1) - KNIGHT.height + 2));
    }
  }
  // 道の下の、手前の木の頭（速く流れる）
  function front(gq) {
    var p = prog();
    for (var i = 0; i < 16; i++) {
      var x = ((hash(i * 19) * 900 - Z.camX * 1.3) % 640 + 640) % 640 - 80, y = 262 + hash(i * 23) * 10;
      if (p < 0.65) cloud(gq, x, y, 22 + hash(i) * 14, p < 0.4 ? '#1e4a28' : '#3a4626');
    }
  }
  // 道の上の物を、奥のレーンから順に。lane <= cut の物だけ（バイクより奥）か、それより手前か
  function things(gq, near, bl) {
    var b = Z.b;
    function mine(l) { return near ? l > bl + 0.01 : l <= bl + 0.01; }
    var list = [];
    Z.obs.forEach(function (o) { var l = o.lane < 0 ? 1 : o.lane; if (o.kind === 'log' || o.kind === 'mud' || o.kind === 'vent') { if (!near) list.push({ l: o.lane < 0 ? -1 : l, o: o }); } else if (mine(l)) list.push({ l: l, o: o }); });
    Z.items.forEach(function (o) { if (mine(o.lane)) list.push({ l: o.lane, o: o, it: true }); });
    Z.foes.forEach(function (o) { if (o.kind === 'turret') { if (!near) list.push({ l: -2, o: o }); } else if (o.kind === 'drone') { if (near) list.push({ l: 9, o: o }); } else if (mine(o.lane)) list.push({ l: o.lane, o: o }); });
    list.sort(function (a, c) { return a.l - c.l; });
    list.forEach(function (q) {
      var o = q.o, X = sx(o.x), h = g(o.x);
      if (X < -60 || X > 540) return;
      if (q.it) { var im = SPR[o.it], bob = Math.sin((Z.t + o.x) / 9) * 1.5; gq.drawImage(im, Math.round(X - im.width / 2), Math.round(sy(h, o.lane) - o.alt - im.height / 2 + bob)); return; }
      switch (o.kind) {
        case 'rock': gq.drawImage(SPR.rock, Math.round(X - 7), Math.round(sy(h, o.lane) - 9)); break;
        case 'barr': gq.drawImage(SPR.barr, Math.round(X - 6), Math.round(sy(h, o.lane) - 11)); break;
        case 'mud':
          for (var u = 0; u < o.L; u += 2) { var xx = sx(o.x + u), yy = sy(g(o.x + u), o.lane); gq.fillStyle = (u + (Z.t >> 3)) % 14 < 2 ? '#5a4436' : '#3a2a20'; gq.fillRect(Math.round(xx), Math.round(yy - 3 + Math.sin(u / 9) * 0.5), 2, 6); }
          break;
        case 'vent':
          var vy = sy(h, o.lane); gq.fillStyle = '#2a1e1a'; gq.fillRect(Math.round(X - 7), Math.round(vy - 1), 14, 3); gq.fillStyle = ventWarn(o) && (Z.t >> 2) % 2 ? '#ffb04a' : '#c8a020'; gq.fillRect(Math.round(X - 5), Math.round(vy), 10, 1);
          if (ventOn(o)) { gq.fillStyle = 'rgba(255,240,200,0.85)'; gq.fillRect(Math.round(X - 4), Math.round(vy - 26), 8, 26); gq.fillStyle = 'rgba(255,224,120,0.7)'; gq.fillRect(Math.round(X - 2), Math.round(vy - 22), 4, 22); }
          break;
        case 'log':
          var y0 = sy(h, 0) - 4, y1 = sy(h, 2) + 4; gq.fillStyle = '#1a1220'; gq.fillRect(Math.round(X - 6), Math.round(y0 - 1), 12, Math.round(y1 - y0) + 2);
          gq.fillStyle = '#7a4a2a'; gq.fillRect(Math.round(X - 5), Math.round(y0), 10, Math.round(y1 - y0)); gq.fillStyle = '#a06a3a'; gq.fillRect(Math.round(X - 5), Math.round(y0), 3, Math.round(y1 - y0));
          gq.fillStyle = '#c89060'; gq.fillRect(Math.round(X - 5), Math.round(y1 - 6), 10, 6); gq.fillStyle = '#7a4a2a'; gq.fillRect(Math.round(X - 2), Math.round(y1 - 4), 4, 2);
          break;
        case 'turret':
          var ty = sy(h, 0) - 46 - Math.sin(o.x / 140) * 10; gq.drawImage(SPR.turret, Math.round(X - 9), Math.round(ty));
          if (o.fire > 0) { gq.fillStyle = '#ffe04a'; gq.fillRect(Math.round(X + 10), Math.round(ty + 2), 5, 3); }
          break;
        case 'drone':
          var dr = SPR.drone[(Z.t >> 2) % 2], dy = sy(h, o.lane) - o.alt; gq.drawImage(dr, Math.round(X - 7), Math.round(dy - 3));
          gq.fillStyle = 'rgba(0,0,0,0.25)'; gq.fillRect(Math.round(X - 5), Math.round(sy(h, o.lane)), 10, 2);
          break;
        case 'rider':
          var fr = FOE[(o.wheel / 6 | 0) % 4], ry = sy(h, o.lane), ang = Math.atan(slope(o.x));
          gq.save(); gq.translate(Math.round(X), Math.round(ry)); gq.rotate(-ang); gq.drawImage(fr, -30, -47, 60, 50); gq.restore();
          break;
      }
    });
  }
  // 空から落ちてくる物と、その印
  function shotsDraw(gq) {
    Z.shots.forEach(function (s) {
      var X = sx(s.x), gy = sy(g(s.x), s.lane), k = s.t / s.T;
      gq.strokeStyle = (s.t >> 2) % 2 ? '#ff4a5e' : '#ffd0d8'; gq.lineWidth = 1; gq.beginPath(); gq.ellipse(Math.round(X), Math.round(gy), 9 - k * 3, 3 - k, 0, 0, PI * 2); gq.stroke();
      var fx2, fy2;
      if (s.kind === 'fall') { fx2 = X; fy2 = gy - (1 - k) * 230; gq.drawImage(SPR.boulder, Math.round(fx2 - 4), Math.round(fy2 - 6)); }
      else { var sx1 = sx(s.fx), sy1 = BASEY - (s.fa - Z.camH) + (s.flane - 1) * LDY; fx2 = lerp(sx1, X, k); fy2 = lerp(sy1, gy, k) - Math.sin(k * PI) * (s.kind === 'shell' ? 50 : 6); gq.drawImage(SPR.bomb, Math.round(fx2 - 2), Math.round(fy2 - 2)); }
    });
  }
  function fxDraw(gq) {
    Z.fx.forEach(function (p) {
      var X = sx(p.x), Y = sy(g(p.x), p.lane) - p.alt, a = 1 - p.t / p.T;
      if (p.k === 'boom') {
        var r = (p.big ? 14 : 9) * Math.sqrt(p.t / p.T) + 2;
        gq.fillStyle = 'rgba(255,240,180,' + a + ')'; gq.beginPath(); gq.arc(X, Y - 4, r, 0, PI * 2); gq.fill();
        gq.fillStyle = 'rgba(255,120,60,' + a * 0.9 + ')'; gq.beginPath(); gq.arc(X, Y - 4, r * 0.65, 0, PI * 2); gq.fill();
      } else if (p.k === 'steam') { gq.fillStyle = 'rgba(255,248,230,' + (a * 0.6) + ')'; gq.fillRect(Math.round(X - 3), Math.round(Y - 3), 6, 6); }
      else { gq.fillStyle = p.c || '#ffffff'; gq.globalAlpha = Math.min(1, a * 1.5); gq.fillRect(Math.round(X), Math.round(Y), p.k === 'dirt' ? 2 : 1, p.k === 'dirt' ? 2 : 1); gq.globalAlpha = 1; }
    });
  }
  function draw() {
    var gq = gLo, h = gHi, b = Z.b;
    gq.setTransform(1, 0, 0, 1, 0, 0); gq.globalAlpha = 1; gq.imageSmoothingEnabled = false;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    gq.save(); gq.translate(0, Math.round(sh));
    sky(gq); far(gq); slopeAndRoad(gq); things(gq, false, b.lane);
    gq.restore();
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, 480, 270); h.imageSmoothingEnabled = false;
    h.save(); h.translate(0, Math.round(sh));
    things(h, true, b.lane); shotsDraw(h); fxDraw(h); front(h);
    h.restore();
    Z.sh = sh;
  }
  // 細かい層: バイクと二人（2 倍の細かさで作った絵を、0.5 倍で）
  function drawBike(F, SCALE) {
    var b = Z.b, st = b.crashT > 0 || Z.state === 'over' || Z.state === 'lost' ? 'hurt' : Z.crossT > 30 ? 'cross' : Z.slashT > 0 ? 'slash' : 'run';
    if (!BIKE) { if (R.SPR && R.SPR.kurenai && R.SPR.aoi) BIKE = buildBike(); else return; }
    var fr = BIKE[st][(b.wheel / 5 | 0) % 4], X = sx(b.x), Y = sy(b.y, b.lane);
    if (b.inv > 0 && (b.inv >> 2) % 2 && b.crashT <= 0) return;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, Math.round(Z.sh || 0) * SCALE); F.imageSmoothingEnabled = false;
    // 影
    F.fillStyle = 'rgba(0,0,0,0.25)'; F.fillRect(Math.round(X - 22), Math.round(sy(g(b.x), b.lane)), 44, 2);
    F.translate(X, Y); F.rotate(-(b.pitch + b.spin));
    F.drawImage(fr, -30, -47, 60, 50);
    // ターボの火
    if (I.down.dash && Z.bat > 0 && Z.state === 'play' && !b.air) { F.fillStyle = (Z.t >> 1) % 2 ? '#7af3ff' : '#ffffff'; F.fillRect(-29 - (Z.t % 3), -12, 5 + (Z.t % 3), 2); }
    // 蒼の斬撃
    if (Z.slashT > 0) { var k = 1 - Z.slashT / 10; F.strokeStyle = 'rgba(122,243,255,' + (1 - k * 0.6) + ')'; F.lineWidth = 2.5; F.beginPath(); F.arc(6, -14, 22 + k * 8, -1.2 + k * 0.6, 0.9 + k * 0.3); F.stroke(); F.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; F.lineWidth = 1; F.stroke(); }
    F.restore();
    // 紅蒼交錯の斬撃（画面いっぱい）
    if (Z.crossT > 0) {
      var q = 1 - Z.crossT / 50; F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      F.strokeStyle = 'rgba(255,79,176,' + (1 - q) + ')'; F.lineWidth = 6; F.beginPath(); F.arc(X + 60, Y - 20, 80 + q * 180, -1.0, 1.0); F.stroke();
      F.strokeStyle = 'rgba(55,230,255,' + (1 - q) + ')'; F.lineWidth = 4; F.beginPath(); F.arc(X + 50, Y - 16, 70 + q * 170, -1.1, 1.1); F.stroke();
      F.restore();
    }
  }
  function drawPops(F, SCALE) {
    F.save(); F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0);
    Z.pops.forEach(function (p) { var X = sx(p.x) * 4, Y = (sy(g(p.x), p.lane) - p.alt) * 4; R.UI.T(F, p.s, X, Y, p.s === 'NICE!' ? 44 : 30, p.c, 'center', R.UI.font, '#120a30', 6); });
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function drawHud(g2) {
    var U = R.UI, p = G.pl, b = Z.b, blink = (G.t >> 4) % 2;
    if (G.state === 'talk') return;
    // 左上: バイクの耐久・電池・交錯・薬
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(20, 20, 620, 214); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 20, 620, 214);
    U.T(g2, '耐久', 40, 70, 30, '#ffffff', 'left', U.font, '#120a30', 5); bar(g2, 140, 46, 470, 26, Z.hp / 100, Z.hp < 35 ? '#ff4a5e' : '#5aff8a', Z.hp < 35 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, 'ターボ', 40, 122, 30, '#7af3ff', 'left', U.font, '#120a30', 5); bar(g2, 140, 98, 470, 22, Z.bat / 100, '#2aa8e0', '#bff6ff');
    U.T(g2, '交錯', 40, 172, 30, '#ffb8e6', 'left', U.font, '#120a30', 5); bar(g2, 140, 150, 470, 22, Z.cross / 100, '#ff4fb0', '#37e6ff');
    if (Z.cross >= 100 && blink) U.T(g2, '[F] 紅蒼交錯！', 610, 172, 26, '#ffe04a', 'right', U.font, '#120a30', 5);
    var sp = R.SPR && R.SPR.items; if (sp && sp.potion) g2.drawImage(sp.potion, 40, 186, 28, 36);
    U.T(g2, '×' + (p.potions || 0), 78, 218, 28, '#ffffff', 'left', U.font, '#120a30', 5);
    if (Z.hp < 35 && p.potions > 0 && blink) U.T(g2, '[1] 薬で修理！', 150, 218, 26, '#9dffb0', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 610, 218, 26, '#ffffff', 'right', U.font, '#120a30', 5);
    // 右上: 時間・撃破・得点
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(1440, 20, 460, 150); g2.strokeStyle = '#ffe8a0'; g2.strokeRect(1440, 20, 460, 150);
    U.T(g2, 'TIME', 1460, 66, 26, '#ffe8a0', 'left', U.SERIF, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1880, 70, 40, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, 'SCORE', 1460, 140, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5); U.T(g2, String(Z.shown), 1880, 144, 38, '#f0f0ff', 'right', U.font, '#120a30', 6);
    U.T(g2, '撃破 ' + Z.kills + '　NICE ' + Z.nice, 1880, 206, 28, '#ffe8a0', 'right', U.font, '#120a30', 5);
    // 下: 道のり（2 合目 → 山頂）
    var x0 = 360, x1 = 1560, yy = 1036;
    g2.fillStyle = 'rgba(10,6,30,0.7)'; g2.fillRect(x0 - 20, yy - 30, x1 - x0 + 40, 52);
    g2.fillStyle = '#5a4a3a'; g2.fillRect(x0, yy - 4, x1 - x0, 8);
    g2.fillStyle = '#ffd36a'; g2.fillRect(x0, yy - 4, Math.round((x1 - x0) * prog()), 8);
    GOME.forEach(function (q) { var X = x0 + (x1 - x0) * q.x / LEN; g2.fillStyle = b.x >= q.x ? '#ffe04a' : '#8a80b0'; g2.fillRect(X - 2, yy - 14, 4, 28); U.T(g2, q.n === 10 ? '山頂' : q.n + '', X, yy - 18, 20, b.x >= q.x ? '#ffffff' : '#8a80b0', 'center', U.font, '#120a30', 4); });
    var bxp = x0 + (x1 - x0) * prog(); g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(bxp, yy, 11, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(bxp, yy, 5, 0, PI * 2); g2.fill();
    // 合目に着いたときの札
    if (Z.gomeT > 0 && Z.gome > 2) {
      var a = Math.min(1, Z.gomeT / 20, (150 - Z.gomeT) / 12); g2.globalAlpha = a;
      g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(760, 250, 400, 120); g2.strokeStyle = '#ffd36a'; g2.lineWidth = 4; g2.strokeRect(760, 250, 400, 120);
      U.T(g2, Z.gome === 10 ? '山頂' : Z.gome + ' 合目', 960, 330, 64, '#ffffff', 'center', U.MIN, '#3a1470', 8);
      g2.globalAlpha = 1;
    }
    // ひとこと（顔の色の札と文字）
    if (Z.speech) {
      var S = Z.speech, nm = { kurenai: '紅', aoi: '蒼', saki: '大倉', tamarin: 'たまりん', sannomiya: '三ノ宮' }[S.who] || '';
      g2.fillStyle = 'rgba(18,10,48,0.8)'; g2.fillRect(500, 862, 920, 120); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(500, 862, 920, 120);
      U.T(g2, nm, 528, 906, 32, COL[S.who] || '#ffffff', 'left', U.MIN, '#120a30', 5);
      U.T(g2, S.text, 528, 958, 34, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    // スタートの合図と、操作の案内
    if (Z.state === 'count') {
      var n = 3 - Math.floor(Z.cdT / 50); U.T(g2, n > 0 ? String(n) : 'GO!', 960, 520, 160, n > 0 ? '#ffffff' : '#ffe04a', 'center', U.font, '#3a1470', 12);
    }
    if ((Z.state === 'count' || (Z.state === 'play' && Z.t < 900)) && !Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(20, 250, 520, 330); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 250, 520, 330);
      [['加速 / 減速', '→ / ←'], ['レーン', '↑ ↓'], ['ジャンプ', 'Space'], ['蒼の刀', 'J'], ['ターボ', 'Shift'], ['紅蒼交錯', 'F'], ['宙で かたむき', '← →']].forEach(function (k, i) {
        U.T(g2, k[0], 40, 296 + i * 42, 26, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 300, 296 + i * 42, 26, '#7af3ff', 'left', U.font, '#120a30', 4);
      });
    }
    if (Z.paused) {
      g2.fillStyle = 'rgba(6,2,20,0.6)'; g2.fillRect(0, 0, 1920, 1080);
      U.T(g2, 'PAUSE', 960, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 960, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5);
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.6 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 入口
  R.Race = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'race'; },
    start: function (fromCheckpoint, talkKey) {
      if (!built) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) ckpt = 0;
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ();
      if (fromCk && ckpt) { Z.b.x = CK_X; Z.gome = 5; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < CK_X + 200) Z.ev++; }
      Z.b.y = g(Z.b.x); Z.camH = Z.b.y; Z.camX = Z.b.x - BX;
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { G.state = 'shoot'; Z.state = 'count'; Z.cdT = 0; R.bgm((G.S && G.S.bgm) || 'city'); };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.beginTalk(talkKey, { mid: true, onEnd: go }); }
      else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); }
      else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z.state !== 'count') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; updFx(); },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, 480 * SCALE, 270 * SCALE);
      drawBike(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, 480 * SCALE, 270 * SCALE);
      drawPops(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, k = Z ? Z.kills : 0, n = Z ? Z.nice : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 110 ? 3 : sec <= 135 ? 2 : sec <= 170 ? 1 : 0, kp = k >= 16 ? 3 : k >= 10 ? 2 : k >= 5 ? 1 : 0, np = n >= 8 ? 3 : n >= 5 ? 2 : n >= 2 ? 1 : 0;
      var hp = Math.max(0, (h <= 2 ? 3 : h <= 5 ? 2 : h <= 9 ? 1 : 0) - retry), total = tp + kp + np + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['撃破', k + ' 体', kp], ['NICE 着地', n + ' 回', np], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, x: Z.b.x, y: Z.b.y, lane: Z.b.lane, air: Z.b.air, spd: Z.b.spd, hp: Z.hp, bat: Z.bat, cross: Z.cross, kills: Z.kills, nice: Z.nice, hits: Z.hits, ckpt: ckpt, gome: Z.gome, foes: Z.foes.length, obs: Z.obs.length, shots: Z.shots.length } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    jump: function (x) { if (!Z) return; Z.b.x = x; Z.b.y = g(x); Z.camH = Z.b.y; Z.foes = []; Z.obs = []; Z.shots = []; Z.items = []; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < x + 200) Z.ev++; },
    debug: { god: false, z: function () { return Z; }, script: SCRIPT, ter: TER, g: function (x) { return g(x); }, bike: function () { return BIKE; } },
    consts: { LEN: LEN, CK_X: CK_X, SUMMIT: SUMMIT }
  };
})();
