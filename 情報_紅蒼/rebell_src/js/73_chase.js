// 第2章 第6話（池田湖へ）: 開聞岳を下って、ふもとの池田湖まで、帝国のバイク部隊から逃げる横スクロールのバイクレース。R.Chase
//   （入口の形は 72_race.js の R.Race と同じ。50_game.js の R.shooterOf が S.shooter === 'chase' で選ぶ）。2026-12-02 の要望:
//   「エキサイトバイクのような横スクロールのレースで、追っ手から逃げていくゲーム。前に作った横スクロールのバイク（開聞岳の最初の版）でよい。可能な限り作りこんで」
//   置き場所は第2章 第6話（池田湖へ下山）、追っ手は帝国のバイク部隊だけ（ユーザーの答え）。紅が運転、蒼がうしろで刀（開聞岳と同じ 2 人乗り）。
//   ・→ 加速 / ← 減速 / ↑↓ レーン（奥・まん中・手前）/ Shift ターボ / Space ジャンプ / J 蒼の刀（うしろと横の兵も斬れる）/ F 紅蒼交錯 / 1 回復薬。
//   ・ターボはエンジンを熱くする。熱が 100 になるとオーバーヒート（しばらく遅くなる）。水たまり・川・冷却材で冷える。下り坂は勢いがつく。
//   ・ジャンプ台・こぶ・段差で宙に浮く。宙では ←→ で車体をかたむけ、着く地面の傾きにそろえると NICE（加速）。大きくずれると転倒。
//   ・うしろから、帝国のバイク部隊（追っ手の群れ）が追ってくる。上に「追っ手まで ○m」。追いつかれると、群れに体当たりされる。
//     群れから、体当たり兵・地雷兵・盾兵・槍兵が飛び出してくる。最後は、バイク部隊の部隊長（大きな装甲バイク）。
//     2026-12-03 の矛盾修正 06・15: この部隊は帝王の直接の命令で動く（山頂の騎士が呼んだのではない）。ボスの呼び名は「部隊長」。
//       外伝の「追っ手の隊長」（= 開聞岳の帝国騎士）とは別の人で、騎士ではない。まぎれないよう、「隊長」から呼び名を変えた
//   ・道のり: 山頂の岩場（夕方・雲の海）→ 雲の中 → 森の下り坂（つり橋）→ すすきの原（5 合目 = 再開の場所）→ ふもとの菜の花畑（夜）→ 池田湖のほとり。
//   ・会話のキー: ikeda（スタートの前）/ ikeda_end（池田湖で三ノ宮先生たちと合流）。R.TALKS に無ければ飛ばす。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 空・遠景・斜面・道・バイクより奥の物 / 上の層 = 手前の物・爆発・手前の草）。間に、細かい層のバイク（2 倍の細かさ）。
//   絵はぜんぶこのファイルの中で作る。紅と蒼は本編のコマ（R.SPR）の上半身を切り出して、バイクに座らせる（開聞岳の最初の版と同じやり方）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var LEN = 25200;                 // 道のり（ドット）。山頂 → 池田湖
  var GOALX = LEN - 560;           // ゴール（池田湖のほとりで、先生たちが待つ）
  var CK_X = 11000;                // すすきの原（チェックポイント）
  var BX = 182, BASEY = 172, LDY = 12;      // バイクの画面の x、まん中のレーンの道の高さ（画面の y）、レーンの間
  var GRAV = 0.24, VMAX = 3.7, VTURBO = 5.2, VCRUISE = 2.5, VSLOW = 1.1, VSTALL = 1.3;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', tamarin: '#7dffb0', sannomiya: '#8ab8ff' };
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['加速 / 減速', '→ / ←', '自動 / ◀', 'スティック → / ←'], ['レーン', '↑ ↓', '▲ ▼', 'スティック ↑ ↓'], ['ジャンプ', 'Space', '跳ぶ', 'A'], ['蒼の刀', 'J', '斬る', 'X'], ['ターボ（熱くなる）', 'Shift', 'ターボ', 'B / RT'], ['紅蒼交錯', 'F', '交錯', 'Y'], ['宙で かたむき', '← →', '◀ ▶', 'スティック ← →'], ['回復薬', '1', '薬', '十字 ↑']];
  // 区間（道のりの x）: 名前・始まり
  var SEC = [
    { k: 'summit', x: 0, name: '山頂の岩場' }, { k: 'cloud', x: 3000, name: '雲の中へ' }, { k: 'forest', x: 6000, name: '森の下り坂' },
    { k: 'susuki', x: 10600, name: 'すすきの原' }, { k: 'field', x: 15200, name: '菜の花畑' }, { k: 'lake', x: 19400, name: '池田湖' }
  ];
  var Z = null, built = false, rng = Math.random, seedN = null, ckpt = 0;
  var cvLo = null, gLo = null, cvHi = null, gHi = null;
  var BIKE = null, FOE = null, BOSS = null, SPR = {};

  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function secAt(x) { var s = SEC[0]; for (var i = 0; i < SEC.length; i++) if (x >= SEC[i].x) s = SEC[i]; return s; }
  function secI(x) { var n = 0; for (var i = 0; i < SEC.length; i++) if (x >= SEC[i].x) n = i; return n; }

  // ================================================================ 道の高さ（下り）
  //   g(x) = ゆるい下り（-0.075）＋ うねり ＋ 台本の地形（ジャンプ台 ramp・こぶ bump・段差 drop・台 table）。ゴールの先は平ら
  var TER = [], GAPS = [];
  function ramp(x, L, H2) { TER.push({ k: 'ramp', x: x, L: L, H: H2 }); }
  function bump(x, L, H2) { TER.push({ k: 'bump', x: x, L: L, H: H2 }); }
  function bumps(x, n, L, H2) { for (var i = 0; i < n; i++) bump(x + i * L, L, H2); }
  function drop(x, H2) { TER.push({ k: 'drop', x: x, L: 0, H: H2 }); }      // 段差: x から先が H だけ低い（崖から飛び出す）
  function table(x, L, H2) { TER.push({ k: 'table', x: x, L: L, H: H2 }); }      // 台: 上って、平らで、下る
  function gap(x, L) { GAPS.push({ x: x, L: L }); }      // 谷（つり橋のこわれた所）: 地面にいると落ちる
  function base(x) { return -x * 0.075 + Math.sin(x / 290) * 9 + Math.sin(x / 91) * 2.5; }
  function gRaw(x) {
    var h = base(x), i, f, u;
    for (i = 0; i < TER.length; i++) {
      f = TER[i]; u = x - f.x;
      if (f.k === 'drop') { if (u >= 0) h -= f.H; continue; }
      if (u < 0 || u > f.L) continue;
      if (f.k === 'ramp') h += f.H * (u / f.L);
      else if (f.k === 'table') h += f.H * Math.min(1, u / 40, (f.L - u) / 40);
      else h += f.H * Math.sin(PI * u / f.L);
    }
    return h;
  }
  var GS = null;
  function g(x) { if (x >= LEN) x = LEN; if (x < 0) x = 0; var i = x | 0, t = x - i; return GS ? lerp(GS[i], GS[i + 1], t) : gRaw(x); }
  function slope(x) { return (g(x + 2) - g(x - 2)) / 4; }
  function onRamp(x) { for (var i = 0; i < TER.length; i++) { var f = TER[i]; if ((f.k === 'ramp' || f.k === 'table') && x >= f.x && x <= f.x + f.L) return f; } return null; }
  function inGap(x) { for (var i = 0; i < GAPS.length; i++) if (x >= GAPS[i].x && x <= GAPS[i].x + GAPS[i].L) return GAPS[i]; return null; }

  // ================================================================ 台本（道のりの位置 x に置くもの）。lane: 0 = 奥、1 = まん中、2 = 手前、-1 = 3 本ぜんぶ
  var SCRIPT = [];
  function put(kind, x, lane, o) { var e = { kind: kind, x: x, lane: lane }; for (var k in (o || {})) e[k] = o[k]; SCRIPT.push(e); }
  (function course() {
    var r = R.rng ? R.rng(20261202) : Math.random, x;
    //   surge = 追っ手が加速する（しばらく、群れがターボの速さで迫る）。ambush = 横の道から、前に兵が出てくる
    // ---- 山頂の岩場（夕方。雲の海の上）: 操作に慣れる。追っ手が見えてくる
    bump(500, 80, 8); put('item', 520, 1, { it: 'star', alt: 20 });
    put('rock', 900, 2); put('water', 1150, 1, { L: 70 }); put('item', 1180, 0, { it: 'star' });
    ramp(1400, 70, 24); put('item', 1490, 1, { it: 'star', alt: 44 }); put('item', 1530, 1, { it: 'star', alt: 36 });
    put('rider', 1700, 2, { mode: 'rammer' }); put('rock', 1900, 0); put('barr', 2050, 1);
    drop(2300, 46); put('item', 2340, 1, { it: 'star', alt: 30 });
    put('rider', 2450, 0, { mode: 'rammer' }); put('rider', 2500, 2, { mode: 'rammer' }); put('surge', 2600, -1, { len: 300 });
    // ---- 雲の中: こぶの連続（うねり）・見えにくい岩・落石
    bumps(3100, 4, 90, 10); put('water', 3500, 2, { L: 90 }); put('rock', 3600, 0);
    put('rider', 3750, 1, { mode: 'bomber' }); put('fall', 3800, -1, { until: 5000, every: 70 });
    ramp(4100, 70, 26); put('item', 4190, 1, { it: 'ice', alt: 40 });
    put('rock', 4400, 1); put('rock', 4450, 2); put('barr', 4650, 0); put('rider', 4750, 0, { mode: 'shield' });
    drop(5100, 40); put('item', 5140, 2, { it: 'star', alt: 28 });
    put('rider', 5400, 1, { mode: 'lancer' }); put('water', 5600, -1, { L: 100 });
    // ---- 森の下り坂: 倒木・水たまり・つり橋（こわれた所はジャンプ）
    put('log', 6200, -1); put('water', 6450, 0, { L: 90 }); put('water', 6450, 2, { L: 90 });
    put('rider', 6550, 2, { mode: 'lancer' }); put('item', 6600, 1, { it: 'fix' });
    bumps(6800, 3, 80, 9); put('rock', 7100, 1); put('rider', 7200, 0, { mode: 'bomber' });
    ramp(7500, 70, 34); gap(7574, 88); put('item', 7610, 1, { it: 'star', alt: 60 }); put('item', 7650, 1, { it: 'star', alt: 54 });
    put('log', 8000, -1); put('rider', 8150, 1, { mode: 'rammer' }); put('rider', 8200, 2, { mode: 'rammer' }); put('surge', 8300, -1, { len: 360 });
    put('water', 8400, -1, { L: 110 }); put('barr', 8650, 2); put('barr', 8650, 1);
    table(8900, 180, 26); put('item', 8990, 0, { it: 'star', alt: 36 }); put('rider', 9100, 0, { mode: 'lancer' });
    ramp(9400, 70, 34); gap(9474, 92); put('item', 9510, 1, { it: 'ice', alt: 56 });
    put('rider', 9800, 1, { mode: 'shield' }); put('rock', 10000, 2); put('water', 10200, 0, { L: 80 });
    // ---- すすきの原（再開の場所）。待ち伏せの柵・槍兵と盾兵
    put('item', CK_X - 300, 1, { it: 'fix' });
    put('rider', 11200, 1, { mode: 'shield' }); bumps(11400, 3, 90, 10); put('water', 11750, 1, { L: 80 });
    put('rider', 11900, 0, { mode: 'ambush' }); put('rider', 11950, 2, { mode: 'ambush' }); put('barr', 12100, 0); put('barr', 12100, 1);
    put('rider', 12300, 2, { mode: 'lancer' }); put('rock', 12400, 0); put('rider', 12550, 0, { mode: 'bomber' });
    drop(12800, 54); put('item', 12860, 1, { it: 'star', alt: 34 });
    put('log', 13100, -1); put('rider', 13300, 1, { mode: 'rammer' }); put('rider', 13350, 0, { mode: 'rammer' }); put('rider', 13400, 2, { mode: 'shield' }); put('surge', 13500, -1, { len: 360 });
    ramp(13800, 70, 28); put('item', 13890, 1, { it: 'ice', alt: 44 }); put('water', 14150, 2, { L: 90 });
    put('barr', 14400, 0); put('barr', 14400, 1); put('rider', 14550, 2, { mode: 'lancer' }); bumps(14800, 3, 80, 9);
    // ---- ふもとの菜の花畑（夜。紅い月）: 横の農道から兵が合流
    put('rider', 15400, 0, { mode: 'ambush' }); put('rider', 15460, 2, { mode: 'ambush' }); bumps(15600, 4, 80, 9);
    put('water', 16100, 0, { L: 80 }); put('rock', 16200, 1); put('rider', 16350, 1, { mode: 'bomber' });
    ramp(16600, 70, 34); gap(16674, 90); put('item', 16710, 1, { it: 'star', alt: 58 });
    put('log', 17100, -1); put('rider', 17250, 0, { mode: 'lancer' }); put('rider', 17300, 2, { mode: 'shield' }); put('item', 17400, 1, { it: 'fix' });
    put('barr', 17700, 1); put('water', 17900, -1, { L: 120 }); drop(18200, 40);
    put('surge', 18400, -1, { len: 400 }); put('rider', 18500, 0, { mode: 'rammer' }); put('rider', 18550, 2, { mode: 'rammer' }); bumps(18800, 3, 90, 9);
    // ---- 池田湖のほとり: バイク部隊の部隊長
    put('boss', 19700, 1); put('item', 20000, 2, { it: 'ice' }); bumps(20300, 3, 90, 8);
    put('water', 21000, 1, { L: 90 }); table(21400, 200, 24); put('item', 21900, 0, { it: 'fix' });
    put('water', 22600, 2, { L: 80 }); bumps(23000, 3, 80, 8); put('item', 23500, 1, { it: 'ice' });
    // こまかい星（得点）を、ところどころに
    for (x = 700; x < GOALX - 600; x += 360 + (r() * 260 | 0)) put('item', x, r() * 3 | 0, { it: 'star' });
    SCRIPT.sort(function (a, b) { return a.x - b.x; });
  })();
  function buildTerrain() { GS = new Float32Array(LEN + 4); for (var i = 0; i < GS.length; i++) GS[i] = gRaw(Math.min(i, LEN)); }

  // ================================================================ 状態
  function newZ() {
    return {
      t: 0, idleT: 0, state: 'ready', paused: false, ev: 0, endT: 0, overT: 0, cdT: 0, slashT: 0, slashCd: 0, slashDir: 1,
      b: { x: 80, y: 0, vy: 0, lane: 1, laneT: 1, air: false, airT: 0, pitch: 0, spd: 0, crashT: 0, inv: 0, spin: 0, wheel: 0, mud: false, wet: false },
      camX: 0, camH: 0, hp: 100, heat: 0, ovT: 0, cross: 0, crossT: 0, kills: 0, hits: 0, nice: 0, score: 0, shown: 0, turbo: false,
      pack: { x: -400, v: 2.9, hitCd: 0, out: 0 }, near: 999, warnT: 0,
      foes: [], obs: [], items: [], shots: [], fx: [], pops: [], speech: null, speechCd: 0, flash: 0, shake: 0, banner: null, sec: 0,
      fallZone: null, nextFall: 0, tut: 0, boss: null, bossDone: false, spawnT: 300
    };
  }
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: text, t: dur || 80 }; Z.speechCd = (dur || 80) + 50; }
  function pop(x, alt, lane, s, c, big) { Z.pops.push({ x: x, alt: alt, lane: lane, s: s, c: c || '#ffffff', t: 44, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 120, T: t || 120 }; }
  function hurt(dmg, why) {
    var b = Z.b; if (b.inv > 0 || Z.state !== 'play' || R.Chase.debug.god) return false;
    dmg = R.Ease.dmg(dmg); Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; b.inv = 70; Z.shake = 8; Z.flash = 0.35; R.snd('hurt');
    fxBurst(b.x + 6, b.y + 10, b.lane, '#ffd36a', 10);
    if (Z.hp <= 0) { Z.state = 'over'; Z.overT = 110; b.crashT = 999; R.snd('explosion'); fxBoom(b.x, b.y + 6, b.lane, true); say('aoi', '紅っ……！', 90, true); }
    else if (why === 'pack') say('aoi', '追いつかれた……！　紅、もっと速く！', 80);
    else if (why === 'crash' || Z.hp < 35) say(why === 'crash' ? 'kurenai' : 'aoi', why === 'crash' ? 'いったぁ……！　まだまだ！' : 'バイク、もう限界かも……！', 70);
    return true;
  }
  function crash() {
    var b = Z.b; if (b.crashT > 0) return;
    if (hurt(12, 'crash')) { b.crashT = 46; b.spd = Math.min(b.spd, 0.5); b.spin = 0; }
  }

  // ================================================================ 置くもの・敵
  function spawnFrom(e) {
    var b = Z.b, o;
    switch (e.kind) {
      case 'rock': Z.obs.push({ kind: 'rock', x: e.x, lane: e.lane, hp: 2, h: 12, w: 14 }); break;
      case 'barr': Z.obs.push({ kind: 'barr', x: e.x, lane: e.lane, hp: 1, h: 13, w: 12 }); break;
      case 'log': Z.obs.push({ kind: 'log', x: e.x, lane: -1, hp: 99, h: 9, w: 12 }); break;
      case 'water': Z.obs.push({ kind: 'water', x: e.x, lane: e.lane, L: e.L || 80, h: 0, w: e.L || 80 }); break;
      case 'item': Z.items.push({ it: e.it, x: e.x, lane: e.lane, alt: e.alt || 6, t: 0 }); break;
      case 'rider': spawnRider(e.mode, e.lane, e.x); break;
      case 'boss': startBoss(); break;
      case 'surge': Z.surgeT = e.len || 300; banner('追っ手が加速！', '#ff6a7a', 110); R.snd('roar'); say('aoi', 'うしろ、速くなった……！　ターボで振り切って！', 100, true); break;
      case 'fall': Z.fallZone = { until: e.until, every: e.every }; Z.nextFall = Z.t + 30; say('kurenai', 'うわっ、上から岩が！　赤い印をよけて！', 90, true); break;
    }
  }
  // バイク兵: 群れ（うしろ）から飛び出して、横に並びに来る。ambush = 横の農道から、前に出てくる
  //   rammer 体当たり / bomber 前へ出て地雷を落とす / shield 盾（2 回斬る）/ lancer 横のレーンを槍で突く（赤く光ってから）
  function spawnRider(mode, lane, x) {
    var b = Z.b, o = { kind: 'rider', mode: mode, lane: lane, laneT: lane, hp: mode === 'shield' ? 2 : 1, shield: mode === 'shield', t: 0, cd: 30, ram: 0, wheel: 0, tel: 0, poke: 0, drops: 0 };
    if (mode === 'ambush') { o.x = b.x + 260 + rng() * 60; o.spd = b.spd * 0.55; o.mode = 'rammer'; o.ambush = 40; }
    else { o.x = Math.max(b.x - 250, Math.min(b.x - 130, Z.pack.x + 20)); o.spd = Math.max(b.spd + 1.4, 4.2); }      // 群れのほうから（遠くても、画面のすぐ左の外から）
    Z.foes.push(o);
    if (Z.tut < 3) { Z.tut = 3; say('aoi', 'うしろから兵が来る……！　J で斬るね。', 90, true); }
    else if (mode === 'shield' && !Z.saidShield) { Z.saidShield = true; say('aoi', '盾持ち……！　二回、斬らないと。', 90, true); }
    else if (mode === 'lancer' && !Z.saidLance) { Z.saidLance = true; say('kurenai', '槍！　赤く光ったら、レーンをずらして！', 100, true); }
    else if (mode === 'bomber' && !Z.saidBomb) { Z.saidBomb = true; say('kurenai', 'あいつ、前に出て何か落とす気だ！', 90, true); }
    else if (o.ambush && !Z.saidAmb) { Z.saidAmb = true; say('aoi', '横の道から……！　前にも来た！', 90, true); }
  }
  // 空から落ちてくる物（落石）: 落ちる所（x, lane）に印。T コマで着く
  function dropRock(x, lane, T) { Z.shots.push({ kind: 'fall', x: x, lane: lane, T: T, t: 0 }); }
  function laneHit(a, lane, w) { return lane < 0 || Math.abs(a - lane) < (w || 0.55); }
  function killFoe(e) {
    e.dead = true; Z.kills++; G.kills = (G.kills || 0) + 1; var pts = e.shield ? 700 : e.mode === 'lancer' ? 600 : 400; Z.score += pts; Z.cross = Math.min(100, Z.cross + 6);
    fxBoom(e.x, g(e.x) + 8, e.lane, true); pop(e.x, 26, e.lane, String(pts), '#ffe98a'); R.snd('enemy_die');
    if (R.GX && R.GX.gainExp) { var lv = G.pl.lv; R.GX.gainExp(1); G.toast = null; if (G.pl.lv > lv) pop(Z.b.x, 40, Z.b.lane, 'LEVEL UP!', '#ffe04a', true); }
  }

  // 追っ手の群れ: うしろから一定の速さで追ってくる。離れすぎると速くなり（見えなくならない）、追いつくと体当たり
  function updPack() {
    var b = Z.b, P = Z.pack, p = prog(), d = b.x - P.x, play = Z.state === 'play';
    if (Z.state === 'count' || Z.state === 'ready') { P.x = b.x - 260; return; }
    if (Z.state === 'goal' || Z.state === 'done') { P.v = Math.max(0, P.v - 0.08); P.x += P.v - 2.4; return; }      // ゴールのあとは、あきらめて引き返す
    var v = d > 560 ? Math.max(3.6, b.spd + 0.4) : 3.0 + p * 0.55 + (d > 360 ? 0.5 : 0) - (d < 24 ? 0.8 : 0);      // 離れすぎると、こちらの速さに合わせて詰めてくる（見えなくならない）
    if (Z.surgeT > 0) { Z.surgeT--; v = Math.max(v, d < 30 ? 3.6 : 5.0); }      // 追っ手の加速: ターボの速さで迫る（ふつうの最高速では、少しずつ詰められる）
    if (Z.boss && !Z.boss.dead) v = Math.min(v, b.spd - 0.2);      // 部隊長のいるあいだは、群れは少しうしろで見ている
    P.v += (v - P.v) * 0.05; P.x += play && P.v > b.spd ? b.spd + (P.v - b.spd) * R.Ease.chase() : P.v;      // 手助け（58_ease.js）: 群れが詰めてくる速さ
    if (P.hitCd > 0) P.hitCd--;
    if (play && d < 26 && P.hitCd <= 0) { P.hitCd = 50; R.snd('hit_heavy'); if (hurt(8, 'pack')) { b.spd = Math.max(b.spd, 2.4); b.x += 10; } fxBurst(b.x - 8, g(b.x) + 10, b.lane, '#ffffff', 8); }
    // 群れから兵が飛び出す（台本の兵とは別に、近いほど多く）
    if (play && !Z.boss && --Z.spawnT <= 0) {
      Z.spawnT = d < 150 ? 170 : d < 300 ? 260 : 380;
      var modes = p < 0.25 ? ['rammer', 'rammer', 'bomber'] : p < 0.6 ? ['rammer', 'bomber', 'lancer', 'shield'] : ['rammer', 'bomber', 'lancer', 'shield', 'lancer'];
      if (Z.foes.filter(function (q) { return q.kind === 'rider'; }).length < 3) spawnRider(modes[(rng() * modes.length) | 0], (rng() * 3) | 0, b.x);
    }
    Z.near = d;
    if (play && d < 90) { if (++Z.warnT % 40 === 1) R.snd('deny'); } else Z.warnT = 0;
  }
  function updFoes() {
    var b = Z.b, i, e, play = Z.state === 'play';
    for (i = 0; i < Z.foes.length; i++) {
      e = Z.foes[i]; e.t++;
      if (e.kind !== 'rider') continue;
      var dx = e.x - b.x;
      if (e.ambush > 0) { e.ambush--; e.lane += clamp(e.laneT - e.lane, -0.06, 0.06); }
      // 速さ: 横に並びに来る（少し前 = dx が 0〜30）。地雷兵は前へ出て、地雷を落としたら去る
      var want = e.mode === 'bomber' ? (e.drops >= 2 ? b.spd + 2.4 : dx < 90 ? b.spd + 1.0 : b.spd) : dx < -10 ? b.spd + 1.2 : dx > 34 ? b.spd - 0.6 : b.spd + 0.05;
      if (!play) want = e.spd;
      e.spd += (want - e.spd) * 0.06; e.x += e.spd; e.wheel += e.spd;
      if (e.ram > 0) e.ram--;
      if (Math.abs(dx) < 120 && --e.cd <= 0 && play) {
        if (e.mode === 'lancer') { e.laneT = clamp(Math.round(b.lane) + (b.lane >= 1.5 ? -1 : 1), 0, 2); e.cd = 70; }      // 槍兵: となりのレーンに付く
        else if (e.mode !== 'bomber') { e.laneT = Math.round(b.lane); e.cd = 54; }
        else { e.laneT = Math.round(b.lane); e.cd = 40; }
      }
      e.lane += clamp(e.laneT - e.lane, -0.04, 0.04);
      // 体当たり
      if (play && e.mode !== 'lancer' && !e.ram && Math.abs(e.lane - b.lane) < 0.45 && Math.abs(dx) < 17 && b.y - g(b.x) < 7) {
        e.ram = 40;
        if (hurt(e.shield ? 8 : 6, 'ram')) { b.spd *= 0.7; b.laneT = b.lane < 1 ? b.lane + 1 : b.lane > 1 ? b.lane - 1 : (e.lane < b.lane ? 2 : 0); }
        e.spd *= dx > 0 ? 1.1 : 0.7; fxBurst((e.x + b.x) / 2, g(b.x) + 8, b.lane, '#ffffff', 6); R.snd('hit_heavy');
      }
      // 槍兵: 並んだら赤く光り（tel）、となりのレーンへ突く（poke）
      if (e.mode === 'lancer' && play) {
        if (!e.tel && !e.poke && Math.abs(dx) < 26 && Math.abs(e.lane - e.laneT) < 0.1 && Math.abs(e.lane - b.lane) > 0.6 && Math.abs(e.lane - b.lane) < 1.4) { e.tel = 36; e.pokeLane = b.lane > e.lane ? Math.round(e.lane) + 1 : Math.round(e.lane) - 1; }
        if (e.tel > 0 && --e.tel === 0) { e.poke = 14; R.snd('slash_red2'); if (Math.abs(b.lane - e.pokeLane) < 0.55 && Math.abs(dx) < 40 && b.y - g(b.x) < 16 && hurt(9, 'lance')) b.spd *= 0.75; }
        if (e.poke > 0 && --e.poke === 0) { e.cd = 90; e.laneT = clamp(e.laneT + (rng() < 0.5 ? -1 : 1), 0, 2); }
      }
      // 地雷兵: 前に出たら、こちらのレーンに地雷
      if (e.mode === 'bomber' && play && dx > 70 && dx < 160 && e.drops < 2 && e.t % 36 === 0) { e.drops++; Z.obs.push({ kind: 'mine', x: e.x - 10, lane: Math.round(e.lane), hp: 1, h: 0, w: 8 }); R.snd('enemy_shot'); }
      // 障害物に当たると、帝国兵のほうが転ぶ
      for (var k = 0; k < Z.obs.length; k++) { var o = Z.obs[k]; if (o.h && !o.dead && laneHit(e.lane, o.lane) && Math.abs(e.x - o.x) < 10) { e.dead = true; fxBoom(e.x, g(e.x) + 8, e.lane, true); R.snd('explosion'); break; } }
      if (inGap(e.x) && e.t > 10) { e.dead = true; fxBurst(e.x, g(e.x), e.lane, '#8a7466', 8); R.snd('explosion'); }
      if (e.x < b.x - 300 || e.x > b.x + 700) e.gone = true;
    }
    Z.foes = Z.foes.filter(function (q) { return !q.dead && !q.gone; });
  }

  // ---- バイク部隊の部隊長（大きな装甲バイク・紫の光の槍）。横に並んで 2 レーンをなぎ払う / 前へ出て地雷を並べる / 体当たり
  function startBoss() {
    if (Z.boss || Z.bossDone) return;
    var b = Z.b;
    Z.boss = { x: b.x - 220, lane: 1, laneT: 1, spd: b.spd + 2, hp: 14, maxHp: 14, t: 0, act: 'come', actT: 120, tel: 0, sweep: 0, lanes: [], inv: 0, wheel: 0, dead: false, deadT: 0, ram: 0 };
    banner('バイク部隊の部隊長', '#c8a0ff', 150); R.bgm('boss'); say('aoi', '大きいのが来た……！　あれが、部隊長。', 100, true);
  }
  function updBoss() {
    var B = Z.boss, b = Z.b, play = Z.state === 'play'; if (!B) return;
    B.t++; if (B.inv > 0) B.inv--;
    if (B.dead) { B.deadT++; B.x += B.spd; B.spd *= 0.96; if (B.deadT % 6 === 0 && B.deadT < 60) fxBoom(B.x + (rng() - 0.5) * 30, g(B.x) + 10 + rng() * 20, B.lane, true); if (B.deadT > 120) { Z.boss = null; } return; }
    var dx = B.x - b.x, want;
    if (B.act === 'come') { want = dx < -30 ? b.spd + 1.6 : b.spd; if (Math.abs(dx) < 40 && --B.actT <= 0) nextAct(B); B.laneT = clamp(Math.round(b.lane) + (b.lane >= 1 ? -1 : 1), 0, 2); }
    else if (B.act === 'sweep') {      // 横に並んで、光の槍で 2 レーンをなぎ払う（赤く光ってから）
      want = b.spd + clamp(-dx * 0.04, -0.6, 0.6);
      if (B.tel > 0 && --B.tel === 0) { B.sweep = 18; R.snd('slash_red3'); Z.shake = 6; if (B.lanes.indexOf(Math.round(b.lane)) >= 0 && Math.abs(dx) < 60 && b.y - g(b.x) < 20 && hurt(12, 'lance')) b.spd *= 0.7; }
      if (B.sweep > 0 && --B.sweep === 0) { B.actT = 40; B.act = 'rest'; }
    } else if (B.act === 'mines') {      // 前へ出て、地雷を並べる（1 本だけ空ける）
      want = dx < 150 ? b.spd + 1.4 : b.spd;
      if (dx > 120 && B.t % 20 === 0 && B.drops < 2) { B.drops++; var free = (rng() * 3) | 0; for (var l = 0; l < 3; l++) if (l !== free) Z.obs.push({ kind: 'mine', x: B.x - 16 - B.drops * 30, lane: l, hp: 1, h: 0, w: 8 }); R.snd('enemy_shot'); }
      if (B.drops >= 2 && --B.actT <= 0) { B.act = 'rest'; B.actT = 60; }
    } else if (B.act === 'ram') {      // こちらのレーンへ寄せて、体当たり
      want = dx < 0 ? b.spd + 1.0 : b.spd - 0.3; B.laneT = Math.round(b.lane);
      if (!B.ram && Math.abs(B.lane - b.lane) < 0.5 && Math.abs(dx) < 22 && b.y - g(b.x) < 8 && play) { B.ram = 50; R.snd('hit_heavy'); if (hurt(10, 'ram')) { b.spd *= 0.6; b.laneT = b.lane < 1 ? 1 : b.lane > 1 ? 1 : (rng() < 0.5 ? 0 : 2); } }
      if (--B.actT <= 0) { B.act = 'rest'; B.actT = 50; }
    } else { want = b.spd + clamp((-40 - dx) * 0.02, -0.8, 0.5); if (--B.actT <= 0) nextAct(B); }
    if (B.ram > 0) B.ram--;
    if (!play) want = B.spd;
    B.spd += (want - B.spd) * 0.06; B.x += B.spd; B.wheel += B.spd;
    B.lane += clamp(B.laneT - B.lane, -0.035, 0.035);
    // ゴールが近いのに倒せていなければ、うしろへ下がって去る
    if (b.x > GOALX - 500 && !B.dead) { B.act = 'leave'; B.spd = b.spd - 1.5; if (dx < -300) { Z.boss = null; say('kurenai', '部隊長、下がってく……！　逃げ切ったよ！', 90, true); } }
  }
  function nextAct(B) {
    var b = Z.b, k = B.t % 3, r2 = rng();
    if (r2 < 0.45) { B.act = 'sweep'; B.tel = 46; var l = Math.round(B.lane), o = l === 0 ? [1, 2] : l === 2 ? [0, 1] : (b.lane < 1 ? [0, 1] : [1, 2]); B.lanes = o; }
    else if (r2 < 0.75) { B.act = 'mines'; B.drops = 0; B.actT = 70; }
    else { B.act = 'ram'; B.actT = 90; }
  }
  function hitBoss(n) {
    var B = Z.boss; if (!B || B.dead || B.inv > 0) return false;
    B.hp -= n; B.inv = 14; fxBurst(B.x, g(B.x) + 16, B.lane, '#c8a0ff', 12); R.snd('guard');
    if (B.hp <= 0) {
      B.dead = true; Z.bossDone = true; Z.kills++; Z.score += 3000; Z.cross = Math.min(100, Z.cross + 30); R.snd('boss_die'); Z.flash = 0.7; Z.shake = 12;
      pop(B.x, 40, B.lane, '3000', '#ffe98a', true); banner('部隊長を撃破！', '#ffe04a', 150); say('kurenai', 'やったぁ！　部隊長、撃破！', 90, true);
      Z.pack.x = Math.min(Z.pack.x, Z.b.x - 700);      // 部隊長が倒れて、群れが足を止める
    }
    return true;
  }

  function updShots() {
    var b = Z.b;
    if (Z.fallZone && Z.state === 'play') {
      if (b.x > Z.fallZone.until) Z.fallZone = null;
      else if (Z.t >= Z.nextFall) { Z.nextFall = Z.t + Z.fallZone.every + (rng() * 30 | 0); dropRock(b.x + b.spd * 60 + 10 + rng() * 40, rng() < 0.55 ? Math.round(b.lane) : (rng() * 3) | 0, 60); }
    }
    for (var i = 0; i < Z.shots.length; i++) {
      var s = Z.shots[i]; s.t++;
      if (s.t >= s.T) {
        s.dead = true; fxBoom(s.x, g(s.x) + 4, s.lane, true); fxBurst(s.x, g(s.x) + 6, s.lane, '#8a7466', 12); R.snd('slam_red');
        if (Z.state === 'play' && Math.abs(b.lane - s.lane) < 0.6 && Math.abs(b.x - s.x) < 15 && b.y - g(b.x) < 18) { if (hurt(12, 'boom')) b.spd *= 0.65; }
      }
    }
    Z.shots = Z.shots.filter(function (q) { return !q.dead; });
  }
  function updObs() {
    var b = Z.b, i, o, alt = b.y - g(b.x);
    b.wet = false;
    for (i = 0; i < Z.obs.length; i++) {
      o = Z.obs[i]; if (o.dead) continue;
      if (o.kind === 'water') { if (laneHit(b.lane, o.lane, 0.6) && b.x > o.x - 4 && b.x < o.x + o.L && alt < 3) { b.wet = true; if (Z.t % 2 === 0) Z.fx.push({ k: 'splash', x: b.x - 6, alt: 2, lane: b.lane, vx: -0.4 - rng(), va: 1.2 + rng() * 1.2, t: 0, T: 22, c: '#bff6ff' }); } }
      else if (o.kind === 'mine') {
        if (Z.state === 'play' && laneHit(b.lane, o.lane, 0.45) && Math.abs(b.x + 4 - o.x) < 9 && alt < 6) { o.dead = true; fxBoom(o.x, g(o.x) + 4, o.lane, true); R.snd('explosion'); if (hurt(10, 'boom')) { b.spd *= 0.65; b.vy = 2.4; b.air = true; } }
      } else if (Math.abs(b.x + 10 - o.x) < o.w * 0.5 + 6 && laneHit(b.lane, o.lane, 0.5) && alt < o.h && Z.state === 'play') {
        crash(); if (o.kind === 'log') b.x = Math.min(b.x, o.x - 44);
        else { o.dead = true; fxBurst(o.x, g(o.x) + 6, o.lane, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 10); }
      }
      if (o.x + (o.L || 0) < b.x - 260) o.gone = true;
    }
    Z.obs = Z.obs.filter(function (q) { return !q.dead && !q.gone; });
  }
  function updItems() {
    var b = Z.b, alt = b.y - g(b.x);
    for (var i = 0; i < Z.items.length; i++) {
      var it = Z.items[i]; it.t++;
      if (Math.abs(b.lane - it.lane) < 0.6 && Math.abs(b.x + 8 - it.x) < 14 && Math.abs(alt + 10 - it.alt) < 18) {
        it.dead = true; R.snd('pickup');
        if (it.it === 'ice' || it.it === 'bat') { Z.heat = 0; Z.ovT = 0; pop(it.x, it.alt + 8, it.lane, '冷却！', '#7af3ff'); if (!Z.saidIce) { Z.saidIce = true; say('kurenai', 'つめたっ！　エンジン、ひえひえ！', 70); } }
        else if (it.it === 'fix') { Z.hp = Math.min(100, Z.hp + 25); pop(it.x, it.alt + 8, it.lane, '修理+', '#9dffb0'); say('kurenai', 'へへっ、先生の工具、助かる！', 60); }
        else { Z.score += 100; Z.cross = Math.min(100, Z.cross + 2); pop(it.x, it.alt + 8, it.lane, '100', '#ffe98a'); }
      }
      if (it.x < b.x - 200) it.dead = true;
    }
    Z.items = Z.items.filter(function (q) { return !q.dead; });
  }

  // 蒼の刀: うしろに乗っているので、横とうしろの兵も斬れる（前は少しだけ）。宙にいると、届く高さが少し上がる
  function slash() {
    var b = Z.b, alt = b.y - g(b.x), i, hit = false;
    Z.slashT = 12; Z.slashCd = 18; R.snd(['slash_blue1', 'slash_blue2', 'slash_blue3'][Z.t % 3]);
    var back = 0, front = 0;
    Z.foes.forEach(function (e) { var dx = e.x - b.x; if (dx < 0) back++; else front++; });
    Z.slashDir = back > front ? -1 : 1;
    for (i = 0; i < Z.foes.length; i++) {
      var e = Z.foes[i], dx = e.x - b.x;
      if (e.kind === 'rider' && dx > -70 && dx < 46 && Math.abs(e.lane - b.lane) < 0.9 && alt < 24) {
        if (e.hp > 1) { e.hp--; e.shield = false; e.spd *= 0.85; fxBurst(e.x, g(e.x) + 12, e.lane, '#c8a0ff', 10); R.snd('guard'); pop(e.x, 30, e.lane, '盾をくだいた！', '#c8a0ff'); }
        else killFoe(e);
        hit = true;
      }
    }
    var B = Z.boss; if (B && !B.dead && Math.abs(B.x - b.x) < 60 && Math.abs(B.lane - b.lane) < 1.1 && alt < 30) { if (hitBoss(1)) hit = true; }
    for (i = 0; i < Z.obs.length; i++) {
      var o = Z.obs[i], d = o.x - b.x;
      if ((o.kind === 'rock' || o.kind === 'barr' || o.kind === 'mine') && d > 0 && d < 52 && laneHit(b.lane, o.lane, 0.8) && alt < 18) {
        if (--o.hp <= 0) { o.dead = true; Z.score += 150; pop(o.x, 18, o.lane, '150', '#ffe98a'); if (o.kind === 'mine') fxBoom(o.x, g(o.x) + 4, o.lane, false); else fxBurst(o.x, g(o.x) + 6, o.lane, o.kind === 'rock' ? '#8a7466' : '#ff8a8a', 12); R.snd('hit_heavy'); }
        else fxBurst(o.x, g(o.x) + 8, o.lane, '#ffffff', 5);
        hit = true;
      }
    }
    if (hit) Z.cross = Math.min(100, Z.cross + 2);
  }
  function useCross() {
    if (Z.cross < 100) { R.snd('deny'); return; }
    Z.cross = 0; Z.crossT = 50; Z.flash = 0.7; Z.shake = 10; R.snd('cross');
    var b = Z.b;
    Z.foes.forEach(function (e) { if (e.x > b.x - 260 && e.x < b.x + 340) killFoe(e); });
    Z.shots.forEach(function (s) { s.dead = true; fxBurst(s.x, g(s.x) + 30, s.lane, '#ffb8e6', 6); });
    Z.obs.forEach(function (o) { if ((o.kind === 'rock' || o.kind === 'barr' || o.kind === 'mine') && o.x > b.x && o.x < b.x + 340) { o.dead = true; fxBurst(o.x, g(o.x) + 6, o.lane, '#ffb8e6', 8); } });
    if (Z.boss && !Z.boss.dead) { Z.boss.inv = 0; hitBoss(3); }
    Z.pack.x = Math.min(Z.pack.x, b.x - 420);      // 群れも、ひるんで下がる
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
    var target = VCRUISE; Z.turbo = false;
    sl = slope(b.x);
    if (play && b.crashT <= 0) {
      if (I.hit.up) b.laneT = Math.max(0, b.laneT - 1);
      if (I.hit.down) b.laneT = Math.min(2, b.laneT + 1);
      if (!b.air) { if (I.down.right || (I.touchOn && !I.down.left)) target = VMAX; else if (I.down.left) target = VSLOW; }      // タッチでは、いつも加速（◀ で減速。2026-12-07）
      else target = b.spd;
      if (I.down.dash && !b.air && Z.ovT <= 0) { target = VTURBO; Z.turbo = true; Z.heat = Math.min(100, Z.heat + 0.5); if (Z.t % 3 === 0) Z.fx.push({ k: 'spark', x: b.x - 14, alt: 6, lane: b.lane, vx: -1.8, va: 0.3, t: 0, T: 14, c: '#7af3ff' }); }
      if (I.hit.jump && !b.air) { b.vy = 3.4 + Math.max(0, sl) * b.spd; b.air = true; b.airT = 0; R.snd('jump'); }
      if (I.hit.attack && Z.slashCd <= 0) slash();
      if (I.hit.cross || I.hit.special) useCross();
      if (I.hit.potion) usePotion();
    } else if (!play) target = Z.state === 'goal' ? 0 : 0;
    // エンジンの熱: ターボで上がり、ふだんは少しずつ、水の上ではすばやく冷える。100 でオーバーヒート
    if (!Z.turbo) Z.heat = Math.max(0, Z.heat - (b.wet ? 3.2 : 0.2));
    else if (b.wet) Z.heat = Math.max(0, Z.heat - 2.4);
    if (Z.heat >= 100 && Z.ovT <= 0 && play) { Z.ovT = 150; R.snd('explosion'); Z.shake = 6; say('kurenai', 'わわっ、オーバーヒート！？　エンジンが……！', 90, true); }
    if (Z.ovT > 0) { Z.ovT--; target = Math.min(target, VSTALL); if (Z.t % 4 === 0) Z.fx.push({ k: 'smoke', x: b.x - 6, alt: 14, lane: b.lane, vx: -0.8 - rng() * 0.5, va: 0.5 + rng() * 0.4, t: 0, T: 40 }); if (Z.ovT === 0) Z.heat = 55; }
    if (b.wet && b.spd > 2) target = Math.min(target, Z.turbo ? VTURBO : VMAX * 0.95);
    // 下り坂は勢いがつく（傾きが急なほど、最高速が上がる）
    if (!b.air && sl < -0.05 && play) target += Math.min(0.9, -sl * 3);
    if (b.crashT > 0) { b.crashT--; target = 0.4; b.spin += 0.35; if (b.crashT === 0) { b.spin = 0; b.inv = 60; } }
    if (!b.air) b.spd += (target - b.spd) * (target > b.spd ? 0.04 : 0.06);
    if (Z.state === 'goal' || Z.state === 'done') { b.spd *= 0.93; }
    b.lane += clamp(b.laneT - b.lane, -0.1, 0.1);
    b.x += b.spd; b.wheel += b.spd;
    // 上下: 地面に沿う。地面が急に下がると（ジャンプ台の先・段差）、宙に浮く
    b.y += b.vy; b.vy -= GRAV; gh = g(b.x); sl = slope(b.x);
    if (b.y <= gh) {
      if (b.air && b.airT > 12) land(sl);
      b.y = gh; b.vy = sl * b.spd; b.air = false; b.airT = 0;
    } else if (b.y > gh + 1.5) { if (!b.air) { b.air = true; b.airT = 0; } }
    if (b.air) {
      b.airT++;
      b.pitch -= 0.012;      // 宙では、前がだんだん下がる
      if (play && b.crashT <= 0) { if (I.down.left) b.pitch += 0.036; if (I.down.right) b.pitch -= 0.028; }
      b.pitch = clamp(b.pitch, -1.1, 1.2);
    } else b.pitch += (Math.atan(sl) - b.pitch) * 0.35;
    // 谷（こわれたつり橋）: 地面にいると落ちる → 手前へ戻る
    if (play && !b.air && inGap(b.x)) fallGap(inGap(b.x));
    if (!b.air && b.spd > 1 && Z.t % 3 === 0 && !b.wet) fxDirt(b.x - 16, b.lane, secAt(b.x).k === 'field' ? '#8a7a3a' : '#b89068');
  }
  function fallGap(gp) {
    var b = Z.b;
    if (hurt(14, 'fall')) { Z.flash = 0.6; Z.shake = 10; R.snd('slam_red'); }
    // 手前のジャンプ台より、さらに手前へ戻す（勢いをつけ直せるように。追っ手も少し下げる）
    var rp = onRamp(gp.x - 6), back = rp ? rp.x - 300 : gp.x - 360;
    b.x = back; b.y = g(b.x); b.vy = 0; b.air = false; b.spd = VMAX; b.crashT = 0; b.inv = 120; b.pitch = Math.atan(slope(b.x));
    Z.pack.x = Math.min(Z.pack.x, b.x - 320); Z.camX = b.x - BX; Z.camH = b.y;
    say('aoi', '谷……！　ジャンプ台で、勢いをつけて跳んで！', 100, true);
  }
  function land(sl) {
    var b = Z.b, d = Math.abs(b.pitch - Math.atan(sl));
    if (d < 0.28) {
      var big = b.airT > 46;
      Z.nice++; b.spd = Math.min(VTURBO + 0.4, b.spd + (big ? 1.1 : 0.7)); Z.heat = Math.max(0, Z.heat - 12); Z.cross = Math.min(100, Z.cross + (big ? 12 : 8)); Z.score += big ? 800 : 300;
      pop(b.x, 30, b.lane, big ? 'BIG AIR!' : 'NICE!', big ? '#ff9ae0' : '#ffe04a', true); R.snd('rankup'); fxBurst(b.x, b.y + 2, b.lane, '#ffe04a', 8); Z.shake = big ? 5 : 2;
      if (Z.nice === 1) say('kurenai', 'やったぁ、きれいに着地！', 60, true);
      else if (big && !Z.saidBig) { Z.saidBig = true; say('aoi', 'ふふっ、いま、空を飛んでたね。', 70, true); }
    } else if (d < 0.62) { R.snd('land'); fxDirt(b.x - 4, b.lane, '#b89068'); fxDirt(b.x + 6, b.lane, '#b89068'); }
    else { crash(); if (Z.tut < 4) { Z.tut = 4; say('aoi', '宙では ←→ で傾きを直して。地面とそろえて着地だよ。', 110, true); } }
  }

  // ================================================================ 粒
  function fxDirt(x, lane, c) { Z.fx.push({ k: 'dirt', x: x, alt: 1, lane: lane, vx: -0.6 - rng() * 0.8, va: 0.6 + rng() * 0.8, t: 0, T: 18 + (rng() * 10 | 0), c: c }); }
  function fxBurst(x, alt, lane, c, n) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, s = 0.6 + rng() * 1.6; Z.fx.push({ k: 'spark', x: x, alt: alt - g(x), lane: lane, vx: Math.cos(a) * s, va: Math.sin(a) * s + 0.6, t: 0, T: 18 + (rng() * 14 | 0), c: c }); } }
  function fxBoom(x, h, lane, big) { Z.fx.push({ k: 'boom', x: x, alt: h - g(x), lane: lane, t: 0, T: big ? 30 : 22, big: big }); }
  function updFx() {
    Z.fx.forEach(function (p) { p.t++; p.x += p.vx || 0; p.alt += p.va || 0; if (p.k === 'spark' || p.k === 'dirt' || p.k === 'splash') p.va -= 0.08; if (p.k === 'smoke') p.va *= 0.98; });
    Z.fx = Z.fx.filter(function (p) { return p.t < p.T && p.x > Z.b.x - 300; });
    Z.pops.forEach(function (p) { p.t--; p.alt += 0.4; }); Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
  }

  // ================================================================ 1 コマ
  function prog() { return clamp(Z.b.x / GOALX, 0, 1); }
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
      if (Z.cdT === 150) { Z.state = 'play'; R.snd('start'); say('kurenai', 'いっくよー！　下りは一気に行くからね！', 90, true); }
    }
    if (Z.state === 'play' || Z.state === 'goal' || Z.state === 'over' || Z.state === 'count') {
      while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < b.x + 520) { var e = SCRIPT[Z.ev++]; if (Z.state === 'play' || Z.state === 'count') spawnFrom(e); }
      updBike(); updPack(); updFoes(); updBoss(); updShots(); updObs(); updItems();
    }
    updFx();
    // 区間の題
    var si = secI(b.x);
    if (si > Z.sec && Z.state === 'play') {
      Z.sec = si; var S2 = SEC[si]; banner(S2.name, si === 5 ? '#9fe9ff' : si === 4 ? '#ffe04a' : '#ffffff');
      if (si === 1) say('aoi', '雲の中……。前、よく見て。', 80, true);
      else if (si === 2) say('kurenai', '森だ！　倒木に気をつけて！', 80, true);
      else if (si === 3) say('aoi', 'すすきの原……。ふもとまで、あと半分。', 90, true);
      else if (si === 4) say('kurenai', '菜の花畑！　もう、ふもとだよ！', 90, true);
      else if (si === 5) say('aoi', '池田湖……！　先生たち、きっとこの先。', 90, true);
    }
    if (Z.state === 'play' && Z.tut < 1 && Z.t > 200) { Z.tut = 1; say('aoi', 'うしろ……！　帝国のバイク部隊が追ってくる。', 100, true); }
    if (Z.state === 'play' && Z.tut < 2 && b.x > 1250) { Z.tut = 2; say('kurenai', 'ジャンプ台！　宙では ←→ で、傾きをそろえてね！', 100, true); }
    if (Z.state === 'play' && Z.heat > 75 && !Z.saidHot) { Z.saidHot = true; say('aoi', '紅、エンジンが熱い……！　水たまりで冷やそう。', 100, true); }
    if (Z.state === 'play' && b.x >= CK_X && ckpt === 0) { ckpt = 1; say('aoi', 'ここで、半分。……追っ手、まだ来てる。', 90, true); }
    if (Z.state === 'play' && b.x >= GOALX) { Z.state = 'goal'; Z.endT = 100; Z.shots = []; Z.foes.forEach(function (q) { q.spd *= 0.5; }); R.snd('finish'); banner('池田湖　到着！', '#ffe04a', 200); say('kurenai', 'とうちゃーく！　池田湖だよ！', 120, true); }
    if (Z.state === 'goal' && b.spd < 0.05 && --Z.endT <= 0) {
      Z.state = 'done'; Z.foes = []; Z.shots = [];
      if (hasTalk('ikeda_end')) R.beginTalk('ikeda_end', { mid: true, onEnd: clear }); else clear();
    }
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    // カメラ: 速いほど少し前を見せる
    var look = clamp((b.spd - 3) * 14, 0, 30), tx = b.x - BX + look, th = g(b.x);
    Z.camX += (tx - Z.camX) * 0.2; Z.camH += (th - Z.camH) * 0.14;
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }

  // ================================================================ 絵を作る
  function binar(c) { var g2 = c.getContext('2d'), im = g2.getImageData(0, 0, c.width, c.height), d = im.data; for (var i = 3; i < d.length; i += 4) d[i] = d[i] > 110 ? 255 : 0; g2.putImageData(im, 0, 0); return c; }
  function outline(c, col) {
    var Wc = c.width, Hc = c.height, g2 = c.getContext('2d'), im = g2.getImageData(0, 0, Wc, Hc), d = im.data, o = new Uint8ClampedArray(d), v = [parseInt(col.slice(1, 3), 16), parseInt(col.slice(3, 5), 16), parseInt(col.slice(5, 7), 16)];
    for (var y = 0; y < Hc; y++) for (var x = 0; x < Wc; x++) {
      var k = (y * Wc + x) * 4; if (d[k + 3]) continue;
      if ((x > 0 && d[k - 1]) || (x < Wc - 1 && d[k + 7]) || (y > 0 && d[k - Wc * 4 + 3]) || (y < Hc - 1 && d[k + Wc * 4 + 3])) { o[k] = v[0]; o[k + 1] = v[1]; o[k + 2] = v[2]; o[k + 3] = 255; }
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
  // 三ノ宮先生のバイク（2 倍の細かさ。右向き。後輪 (26, 43)・前輪 (88, 43)。絵のキャンバスは 120x100 で、(4, 36) ずらして描く）
  function bikeBody(g2, rot, pal) {
    wheel(g2, 26, 43, rot, pal.rim); wheel(g2, 88, 43, rot, pal.rim);
    line(g2, 26, 43, 52, 36, 5, pal.arm);
    line(g2, 88, 43, 77, 15, 5, pal.fork); line(g2, 87, 40, 80, 22, 2, pal.gold);
    poly(g2, [14, 23, 36, 21, 34, 29, 15, 30], pal.shell); disc(g2, 14, 26, 2.5, pal.tail);
    poly(g2, [44, 32, 66, 32, 66, 44, 48, 44], pal.engine); poly(g2, [51, 35, 61, 35, 61, 41, 51, 41], pal.cell);
    poly(g2, [38, 33, 50, 19, 76, 13, 90, 20, 80, 31, 60, 37], pal.shell); poly(g2, [44, 33, 54, 24, 80, 24, 74, 32, 58, 36], pal.panel);
    line(g2, 52, 22, 84, 18, 2, pal.glow);
    poly(g2, [30, 21, 58, 17, 60, 22, 32, 25], pal.seat);
    line(g2, 78, 14, 84, 7, 3, pal.fork); line(g2, 82, 8, 88, 8, 3, pal.seat);
    poly(g2, [88, 18, 94, 18, 92, 25, 87, 24], pal.light);
    line(g2, 14, 33, 6, 35, 4, pal.arm);
  }
  var PAL_ME = { rim: '#37e6ff', arm: '#5a6070', fork: '#cfd3dc', gold: '#f0c050', shell: '#eef2fa', panel: '#2f5cf0', glow: '#7af3ff', seat: '#2a2440', engine: '#454a58', cell: '#37e6ff', tail: '#ff4a5e', light: '#fff6c8' };
  var PAL_FOE = { rim: '#ff4a5e', arm: '#3a2a34', fork: '#6a5a66', gold: '#a04040', shell: '#2a2030', panel: '#8a1c34', glow: '#ff6a7a', seat: '#16121c', engine: '#2c2632', cell: '#ff4a5e', tail: '#ffb04a', light: '#ffd0a0' };
  var PAL_BOSS = { rim: '#c8a0ff', arm: '#2a2238', fork: '#8a7aa8', gold: '#ffd36a', shell: '#1a1424', panel: '#5a2a90', glow: '#c88aff', seat: '#0c0a12', engine: '#241c30', cell: '#c88aff', tail: '#ffd36a', light: '#f0e0ff' };
  function rider(g2, who, grp, idx, cut, hx, hy, hip) {
    var S = R.SPR && R.SPR[who] && R.SPR[who][grp]; if (!S) return;
    var f = S[Math.min(idx, S.length - 1)]; g2.drawImage(f.c, 0, 0, f.w, cut, hx - hip, hy - cut, f.w, cut);
  }
  function buildBike() {
    var out = {}, k;
    ['run', 'slash', 'hurt', 'cross'].forEach(function (st) {
      out[st] = [];
      for (k = 0; k < 4; k++) {
        var a = can(120, 100), c = a[0], g2 = a[1]; g2.translate(4, 36);
        if (st === 'slash') rider(g2, 'aoi', 'atk', 1, 40, 36, 24, 20);
        else if (st === 'hurt') rider(g2, 'aoi', 'hurt', 0, 38, 36, 24, 26);
        else if (st === 'cross') rider(g2, 'aoi', 'atk', 2, 44, 36, 24, 30);
        else rider(g2, 'aoi', 'land', 0, 36, 36, 24, 34);
        bikeBody(g2, k * PI / 8, PAL_ME);
        if (st === 'hurt') rider(g2, 'kurenai', 'hurt', 0, 38, 62, 21, 26);
        else if (st === 'cross') rider(g2, 'kurenai', 'atk', 3, 42, 62, 21, 28);
        else rider(g2, 'kurenai', 'dash', 0, 34, 62, 21, 38);
        out[st].push(outline(binar(c), '#10081e'));
      }
    });
    return out;
  }
  // 帝国のバイク兵（機械兵がまたがる、黒と赤のバイク）。shield = 紫の盾、lance = 槍
  function buildFoe() {
    var out = { n: [], s: [], l: [] };
    ['n', 's', 'l'].forEach(function (v) {
      for (var k = 0; k < 4; k++) {
        var a = can(120, 100), c = a[0], g2 = a[1]; g2.translate(4, 36);
        bikeBody(g2, k * PI / 8, PAL_FOE);
        poly(g2, [44, 18, 62, 16, 66, 0, 50, 2], '#e8ecf4'); poly(g2, [48, 4, 62, 2, 64, 12, 50, 14], '#b8c0d0');
        disc(g2, 62, 7, 7, '#e8ecf4'); poly(g2, [60, 5, 70, 5, 70, 9, 60, 9], '#ff4a5e');
        line(g2, 60, 10, 80, 10, 4, '#cfd3dc');
        if (v === 's') { poly(g2, [30, -4, 44, -6, 46, 20, 32, 22], '#6a2aa8'); line(g2, 37, -3, 39, 19, 2, '#e0b0ff'); }
        if (v === 'l') { line(g2, 58, 6, 112, -2, 3, '#9aa0ae'); poly(g2, [108, -6, 118, -3, 108, 2], '#ff8a8a'); }
        out[v].push(outline(binar(c), '#10081e'));
      }
    });
    return out;
  }
  // バイク部隊の部隊長（大きな黒と金の装甲バイク。紫の光の槍。兜の飾り）
  function buildBoss() {
    var out = [];
    for (var k = 0; k < 4; k++) {
      var a = can(150, 120), c = a[0], g2 = a[1]; g2.translate(14, 50);
      bikeBody(g2, k * PI / 8, PAL_BOSS);
      poly(g2, [40, 18, 64, 15, 70, -8, 46, -6], '#2a2238'); poly(g2, [46, -4, 64, -6, 66, 10, 48, 12], '#5a4a78');
      disc(g2, 63, -8, 9, '#2a2238'); poly(g2, [60, -11, 74, -11, 74, -6, 60, -6], '#c88aff');
      poly(g2, [56, -16, 62, -30, 66, -16], '#ffd36a');      // 兜の飾り
      poly(g2, [34, -12, 48, -14, 50, 18, 36, 20], '#3a2a5a'); line(g2, 41, -11, 43, 17, 2, '#ffd36a');      // 肩の装甲
      line(g2, 60, 2, 126, -10, 3, '#8a7aa8'); poly(g2, [122, -16, 136, -10, 122, -4], '#d8b8ff');
      out.push(outline(binar(c), '#08040e'));
    }
    return out;
  }
  function sprite(rows, pal) {
    var Wd = rows[0].length, Hd = rows.length, a = can(Wd, Hd), g2 = a[1], x, y;
    for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) { var ch = rows[y].charAt(x); if (pal[ch]) { g2.fillStyle = pal[ch]; g2.fillRect(x, y, 1, 1); } }
    return a[0];
  }
  function buildSmall() {
    var P = { o: '#1a1220', a: '#8a7a70', b: '#6a5a54', c: '#a89a8e', d: '#4a3c3a', w: '#d8d0c8', r: '#d8324a', y: '#ffe04a', W: '#ffffff', R: '#ff4a5e', k: '#2a2a36', g: '#9aa0ae', G: '#5a6070', t: '#7a4a2a', T: '#a06a3a', u: '#4a2c18' };
    SPR.rock = sprite(['....oooo......', '..oocccaoo....', '.ocwcaaaabo...', '.ocaaaabbbbo..', 'occaaabbbbbdo.', 'ocaaabbbbbbdo.', 'oaaabbbbbddddo', 'oaabbbbbdddddo', 'oabbbbbdddddo.', '.oooooooooooo.'], P);
    SPR.barr = sprite(['.o........o.', 'oWo......oWo', '.ooooooooooo', 'orrWWrrWWrro', 'oWWrrWWrrWWo', 'orrWWrrWWrro', '.ooooooooooo', '.oG......Go.', '.oG......Go.', '.oG......Go.', 'oGGo....oGGo', 'oooo....oooo'], P);
    SPR.boulder = sprite(['..oooo..', '.ocaabo.', 'ocaabbdo', 'oaabbddo', 'oabbddo.', '.oooooo.'], P);
    SPR.mine = [sprite(['..oooo..', '.okkkko.', 'okgRRgko', 'okkkkkko', '.oooooo.'], P), sprite(['..oooo..', '.okkkko.', 'okgkkgko', 'okkkkkko', '.oooooo.'], P)];
    SPR.ice = sprite(['..oooo..', '.oWWWWo.', 'oWccWWWo', 'oWcWWcWo', 'oWWWccWo', 'oWWcWWWo', '.oWWWWo.', '..oooo..'], { o: P.o, W: '#dff8ff', c: '#37b8e6' });
    SPR.bat = SPR.ice;
    SPR.fix = sprite(['.oooooo.', 'oWWggWWo', 'oWWggWWo', 'oggggggo', 'oggggggo', 'oWWggWWo', 'oWWggWWo', '.oooooo.'], { o: P.o, W: '#eafff0', g: '#2ac860' });
    SPR.star = sprite(['...o...', '..oyo..', 'ooyyyoo', 'oyyWyyo', '.oyyyo.', '.oyoyo.', '.o...o.'], P);
    // 菜の花（手前の草むら）・すすき・木
    SPR.nano = sprite(['.y.y..y.', 'yyyyyyyy', '.yGyyGy.', '..G..G..', '.GG.GG..', 'GG..G.G.'], { y: '#ffe04a', G: '#4a8a3a' });
    SPR.susuki = sprite(['w...w...', 'ww.ww..w', '.ww.w.ww', '..w.www.', '..G.G.G.', '.G..G..G'], { w: '#f0d8a0', G: '#8a7a4a' });
  }
  function build() {
    buildTerrain(); buildSmall(); FOE = buildFoe(); BOSS = buildBoss();
    var a = can(W, H); cvLo = a[0]; gLo = a[1]; a = can(W, H); cvHi = a[0]; gHi = a[1];
    built = true;
  }

  // ================================================================ 描く
  function sy(h, lane) { return BASEY - (h - Z.camH) + (lane - 1) * LDY; }
  function sx(x) { return x - Z.camX; }
  // 空: 夕方（橙）→ 夜（紫と紺）。紅い月がのぼる。星
  function night() { return clamp((prog() - 0.45) / 0.35, 0, 1); }
  function mix(c1, c2, t) {      // 2 つの色（#rrggbb）のあいだ。返すのも #rrggbb（入れ子にして使える）
    var a = [1, 3, 5].map(function (i) { return parseInt(c1.slice(i, i + 2), 16); }), b = [1, 3, 5].map(function (i) { return parseInt(c2.slice(i, i + 2), 16); });
    return '#' + a.map(function (v, i) { var c = Math.round(lerp(v, b[i], clamp(t, 0, 1))); return (c < 16 ? '0' : '') + c.toString(16); }).join('');
  }
  // 2026-12-22: 斜面・道・道の下・空・山を描きこんだ（質感は 61_paint.js）。どれも 1 度だけ描いておき、毎コマは貼るだけ
  var GT = null, FA = {}, BU = {};
  var ROCKS = ['#2a2027', '#3f3138', '#59474b', '#776361', '#98817a', '#c2a997'], ROCKC = ['#453a48', '#5a4e5e', '#73677a', '#8d8191', '#aaa0ab', '#cfc6cb'];
  var LEAFC = [['#0c2016', '#13301e', '#1d4729', '#2c6134', '#437e40', '#6ba556'], ['#10260f', '#1b3a18', '#2b5624', '#437431', '#629442', '#94bc5e']], GOLD = ['#4c381c', '#684f26', '#896a32', '#aa8843', '#c9a75e', '#f0d794'], FIELD = ['#20401e', '#2e5828', '#437534', '#5f9444', '#84b45a', '#b0d47c'];
  function bush(w, hh, p, n) { var k = w + '|' + hh + '|' + p + '|' + n; return BU[k] || (BU[k] = R.Paint.bush(w, hh, LEAFC[p], n + 1)); }
  function bould(w, n, dk) { var k = 'b' + w + '|' + n + '|' + (dk || 0); return BU[k] || (BU[k] = R.Paint.boulder(w, Math.round(w * 0.86), dk === 2 ? ROCKS.map(function (c) { return R.Paint.mix(c, '#140c18', 0.5); }) : dk ? ROCKC : ROCKS, n + 2)); }
  // 草の株: 葉と、穂（すすき）・花（菜の花）・葦
  function clump(kind, w, hh, n) {
    var k = kind + w + '|' + hh + '|' + n, c = BU[k], q, i, j, x, a; if (c) return c; c = BU[k] = R.mk(w, hh); q = c.getContext('2d');
    var C = { susuki: ['#6a5428', '#8e7238', '#b39550'], nano: ['#2c5a26', '#417a32', '#64a044'], reed: ['#1e3a2a', '#2e5438', '#4a7a4a'] }[kind], m = Math.round(w * 0.8);
    for (i = 0; i < m; i++) {
      a = (i / m - 0.5) * 1.1 + (hash(n * 91 + i) - 0.5) * 0.4; x = w / 2 + (i / m - 0.5) * w * 0.4; var L = hh * (0.55 + hash(n * 37 + i) * 0.42);
      for (j = 0; j < L; j++) { q.fillStyle = C[j > L * 0.7 ? 2 : j > L * 0.35 ? 1 : 0]; q.fillRect(x + a * j * j / L * 0.8 | 0, hh - 1 - j, 1, 1); }
      var tx = x + a * L * 0.8 | 0, ty = hh - L | 0;
      if (kind === 'susuki' && i % 2 === 0) for (j = 0; j < 7; j++) { q.fillStyle = j < 2 ? '#fff4d8' : '#f0d8a4'; q.fillRect(tx + (a > 0 ? j * 0.5 | 0 : -(j * 0.5 | 0)), ty + j - 1, j < 5 ? 2 : 1, 1); }
      if (kind === 'nano' && i % 2 === 0) { q.fillStyle = '#ffe04a'; q.fillRect(tx - 1, ty, 4, 3); q.fillStyle = '#fff6a0'; q.fillRect(tx, ty - 1, 2, 2); q.fillStyle = '#d8a820'; q.fillRect(tx, ty + 2, 2, 1); }
      if (kind === 'reed' && i % 3 === 0) { q.fillStyle = '#7a5a3a'; q.fillRect(tx, ty, 2, 5); }
    }
    return c;
  }
  function groundTex() {
    if (GT) return GT; var P = R.Paint, T = GT = { slope: {}, road: {}, under: {} }, q, i, x, y, gr;
    function box(w, h2, t, sy0) { var c = R.mk(w, h2); q = c.getContext('2d'); if (t) for (y = 0; y < h2; y += 256) q.drawImage(t, 0, sy0 || 0, 256, Math.min(256 - (sy0 || 0), h2 - y), 0, y, 256, Math.min(256 - (sy0 || 0), h2 - y)); return c; }
    function shade(c, a0, a1, y0, y1) { gr = c.getContext('2d').createLinearGradient(0, y0, 0, y1); gr.addColorStop(0, 'rgba(20,8,26,' + a0 + ')'); gr.addColorStop(1, 'rgba(20,8,26,' + a1 + ')'); q = c.getContext('2d'); q.fillStyle = gr; q.fillRect(0, Math.min(y0, y1), 256, Math.abs(y1 - y0)); }
    var rk = { seed: 121, cw: 256 / 7, ch: 256 / 9, crack: 1.5 }, tx = { summit: P.tex('rock', ROCKS, rk), cloud: P.tex('rock', ROCKC, rk), forest: P.tex('leaf', LEAFC[0], { seed: 4, r: 10 }), susuki: P.tex('grass', GOLD, { seed: 122, h: 9, n: 3400 }), field: P.tex('grass', FIELD, { seed: 123, h: 5, flower: ['#ffe04a', '#fff080'], fn: 420 }), lake: P.tex('grass', ['#1c3a2a', '#294e36', '#3b6844', '#528452', '#749f66', '#9cc084'], { seed: 124, h: 5 }) };
    // 斜面（下のはしが、道の奥のふち）
    ['summit', 'cloud', 'forest', 'susuki'].forEach(function (k) { T.slope[k] = box(256, 100, tx[k]); shade(T.slope[k], 0, 0.5, 40, 100); });
    T.slope.field = box(256, 100, P.tex('grass', FIELD, { seed: 125, h: 4 }));      // 菜の花の うね（手前ほど広い）
    for (y = 96, i = 3; y > 2; y -= i, i = Math.max(4, 3 + (y / 14 | 0))) for (x = 0; x < 256; x++) { if (hash(x * 3 + y * 17) < 0.2) continue; q.fillStyle = ['#ffe04a', '#ffe04a', '#f2cc34', '#fff6a0'][hash(x * 7 + y * 5) * 4 | 0]; q.fillRect(x, y - (hash(x + y * 9) * 2 | 0), 1, Math.max(2, i >> 1)); if (hash(x * 11 + y) < 0.3) { q.fillStyle = '#c89a20'; q.fillRect(x, y + 1, 1, 1); } }
    // 道: 0〜1 = 奥のふち、2〜35 = 路面（3 レーン）、36〜43 = 手前の土のふち
    var RC = { summit: ['#5e4c48', '#7a655e', '#927c72', '#a89286', '#c0ab9c'], cloud: ['#645666', '#7e7078', '#96888c', '#aca0a0', '#c6bcb8'], forest: ['#5e4226', '#795834', '#947046', '#ac8858', '#c6a474'], susuki: ['#644a26', '#7e6034', '#9a7a46', '#b4945a', '#ceb076'], field: ['#584626', '#725c36', '#8c754a', '#a48d5e', '#bea878'], lake: ['#4c4238', '#62574a', '#7a6e5e', '#928672', '#aca08a'] };
    Object.keys(RC).forEach(function (k, n) {
      var c = P.bake(256, 44, RC[k], function (X, Y) {
        if (Y < 2) return 1; if (Y > 40) return 0; if (Y > 35) return 0.18 + (P.vn(X, Y, 8, 4, n + 131) - 0.5) * 0.4;
        var l = (Y - 5) % 12, t = 0.56 + (P.vn(X, Y, 64, 8, n + 132) - 0.5) * 0.3 + (P.hash(X, Y, n + 133) - 0.5) * 0.2; if (Math.abs(l - 0) < 1.5 || l > 10) t -= 0.12;      // わだち
        var m = P.hash(X >> 1, Y, n + 134); return m > 0.985 ? 1 : m < 0.014 ? 0.05 : t + (Y < 6 ? 0.1 : 0);
      }, 1); q = c.getContext('2d'); q.fillStyle = 'rgba(255,240,214,0.5)'; for (x = 0; x < 256; x += 16) { q.fillRect(x, 13, 10, 1); q.fillRect(x, 25, 10, 1); }
      if (k !== 'summit' && k !== 'cloud') for (x = 0; x < 256; x += 2) if (hash(x + n * 40) < 0.5) { q.fillStyle = k === 'susuki' ? '#a98a46' : '#5f9444'; q.fillRect(x, hash(x + 5) * 2 | 0, 1, 3); if (hash(x + 9) < 0.5) q.fillRect(x, 35, 1, 3); }      // ふちの草
      T.road[k] = c;
    });
    function planks(cols, rope) { var c = P.bake(256, 44, cols, function (X, Y) { var p = X >> 3; if (Y > 38) return 0; if (Y < 2 || Y > 35) return rope ? 0.1 : 0.96; return X % 8 === 7 ? 0 : 0.5 + (hash(p + 3) - 0.5) * 0.34 + (P.vn(X, Y, 2, 32, 135) - 0.5) * 0.4 + (X % 8 === 0 ? 0.2 : 0); }, 1); q = c.getContext('2d'); q.fillStyle = 'rgba(255,244,220,0.4)'; for (x = 0; x < 256; x += 16) { q.fillRect(x, 13, 10, 1); q.fillRect(x, 25, 10, 1); } return c; }
    T.plank = planks(['#6e4a28', '#94683c', '#b88654', '#d8a872', '#f4cc98'], false); T.bridge = planks(['#3c2616', '#573920', '#76512e', '#946c42', '#b48c5c'], true);
    // 道の下（手前の斜面）
    T.under.summit = box(256, 130, tx.summit, 20); T.under.cloud = box(256, 130, tx.cloud, 20); T.under.susuki = box(256, 130, tx.susuki); T.under.lake = box(256, 130, tx.lake); T.under.field = box(256, 130, tx.field);
    T.under.forest = box(256, 130, tx.forest); q.drawImage(P.bake(256, 26, ['#2a1c10', '#3e2a18', '#573c22', '#745230'], function (X, Y) { return Y > 14 + P.vn(X, 0, 16, 16, 136) * 11 ? null : 0.6 - Y / 40 + (P.vn(X, Y, 8, 8, 137) - 0.5) * 0.7; }, 1), 0, 0);
    Object.keys(T.under).forEach(function (k) { shade(T.under[k], 0.12, 0.62, 0, 100); q.fillStyle = 'rgba(20,8,26,0.62)'; q.fillRect(0, 100, 256, 30); q.fillStyle = 'rgba(14,6,20,0.4)'; q.fillRect(0, 0, 256, 3); });
    // つり橋の下の谷: 暗い森と、ずっと下の川
    T.valley = box(256, 220, P.tex('leaf', ['#0c0a18', '#121222', '#1a1e2c', '#24303a', '#304548'], { seed: 5, r: 8 })); gr = q.createLinearGradient(0, 30, 0, 220); gr.addColorStop(0, 'rgba(10,6,20,0.9)'); gr.addColorStop(0.36, 'rgba(24,18,44,0.45)'); gr.addColorStop(1, 'rgba(10,6,20,0.8)'); q.fillStyle = gr; q.fillRect(0, 0, 256, 220);
    q.drawImage(P.bake(256, 14, ['#1e3a70', '#2c5696', '#4a80c4', '#9cc8ee'], function (X, Y) { var e = 3 + (P.vn(X, 1, 32, 32, 138) - 0.5) * 5; return Math.abs(Y - 7) > e ? null : 0.4 + (P.vn(X, Y, 16, 2, 139) - 0.5) * 1.2; }, 1), 0, 118);
    return T;
  }
  function farTex() {      // 空と遠くの山（夕方と夜の 2 枚を作り、重ねる濃さで変える）
    if (FA.sun) return FA; var P = R.Paint;
    function glow(rad, halo, cols, spots) {      // 円と、3 重の光の輪
      var all = rad + 22, c = R.mk(all * 2, all * 2), q = c.getContext('2d'), d = P.bake(all * 2, all * 2, cols, function (X, Y) { var e = Math.sqrt((X - all + 0.5) * (X - all + 0.5) + (Y - all + 0.5) * (Y - all + 0.5)); return e > rad ? null : 1 - e / rad * 0.5 - (Y - all) / rad * 0.24 - (spots && P.fbm(X + 40, Y, 16, 16, 141) > 0.58 ? 0.34 : 0); }, 1);
      [[21, 0.1], [13, 0.16], [6, 0.26]].forEach(function (k) { q.fillStyle = halo; q.globalAlpha = k[1]; for (var y = -rad - k[0]; y <= rad + k[0]; y++) { var w = Math.floor(Math.sqrt(Math.max(0, (rad + k[0]) * (rad + k[0]) - y * y))); q.fillRect(all - w, all + y, w * 2, 1); } }); q.globalAlpha = 1; q.drawImage(d, 0, 0); return c;
    }
    FA.sun = glow(14, '#ffcf8a', ['#ff9e6a', '#ffbe7e', '#ffdc9a', '#fff0c4', '#fffbe6'], false); FA.moon = glow(16, '#ff4a66', ['#7a1430', '#a81e3c', '#d8304c', '#f8465e', '#ff7a80'], true);
    [['eve', '#a85a90', '#ffe6d6'], ['ngt', '#221c46', '#66548c']].forEach(function (c) { FA['cl' + c[0]] = [0, 1, 2, 3].map(function (n) { return P.cloud(40 + n * 16, 6 + n * 2, c[1], c[2], n + 7, 0.25); }); });
    function cone(pal, seed) { return P.bake(256, 160, pal, function (X, Y) { var e = 5 + Y * 0.72 + Math.max(0, Y - 44) * 0.14, dx = X - 128; if (Math.abs(dx) > e + (P.hash(X, Y, seed) - 0.5) * 1.6) return null; var a = dx / (Y + 14); return 0.46 + a * 0.5 + (P.vn(128 + a * 150 + 256, Y, 16, 256, seed) - 0.5) * 0.7 + (P.vn(X, Y, 16, 8, seed + 1) - 0.5) * 0.2 - Y / 160 * 0.16; }, 1); }
    FA.kaieve = cone(['#3a2450', '#4e3264', '#684478', '#8a5c8a', '#b87e96', '#eaa89c'], 143); FA.kaingt = cone(['#0c0a22', '#12102e', '#1a183c', '#24224c', '#30305e'], 143);
    function shore(cols, seed) { return P.bake(256, 22, cols, function (X, Y) { var h1 = 6 + P.vn(X, 0, 64, 64, seed) * 13 + P.vn(X, 0, 16, 16, seed + 1) * 3; return 22 - Y > h1 ? null : 0.4 + (P.vn(X, Y, 16, 8, seed + 2) - 0.5) * 0.7 + (22 - Y > h1 - 2 ? 0.4 : 0); }, 1); }
    FA.sheve = shore(['#6a4a80', '#7c5a90', '#94709e'], 145); FA.shngt = shore(['#120e2c', '#1a1438', '#241c48'], 145);
    FA.wave = P.bake(256, 128, ['#ffffff'], function (X, Y) { return P.vn(X, Y, 32, 4, 147) > 0.66 && P.hash(X >> 2, Y, 148) < 0.6 ? 1 : null; }, 0);
    FA.csea = P.bake(256, 130, ['#a67a9c', '#c494aa', '#dfb2b8', '#f2d0c8', '#fff0e2'], function (X, Y) {      // 雲の海: 手前ほど大きいかたまりを重ねる
      for (var j = 5; j >= 0; j--) { var ry = 10 + j * 9 + j * j * 1.6, rr = 9 + j * 5, st = 256 / Math.round(256 / (rr * 1.5)), k = Math.floor(X / st), best = 1e9; for (var m = k - 1; m <= k + 1; m++) { var n = Math.round(256 / st), mm = ((m % n) + n) % n, cx = (m + 0.3 + P.hash(mm, j, 149) * 0.4) * st, r1 = rr * (0.8 + P.hash(mm, j, 150) * 0.5), dx = X - cx; if (Math.abs(dx) < r1) best = Math.min(best, ry - Math.sqrt(r1 * r1 - dx * dx) * 0.55); } if (Y >= Math.min(best, ry)) { var u = (Y - Math.min(best, ry)) / (12 + j * 5); return 1 - u * 0.8 - (5 - j) * 0.05; } } return null;
    }, 1);
    return FA;
  }
  function pair(gq, a, b, n, x, y, w, hh) { if (n < 1) { if (w) gq.drawImage(a, x, y, w, hh); else gq.drawImage(a, x, y); } if (n > 0) { var o = gq.globalAlpha; gq.globalAlpha = o * n; if (w) gq.drawImage(b, x, y, w, hh); else gq.drawImage(b, x, y); gq.globalAlpha = o; } }
  function strip(gq, t, y, off, h2) { for (var x = -(((off % 256) + 256) % 256 | 0); x < W; x += 256) gq.drawImage(t, 0, 0, 256, h2, x, y, 256, h2); }
  function sky(gq) {
    var n = night(), gr = gq.createLinearGradient(0, 0, 0, 200); farTex();
    gr.addColorStop(0, mix('#3a2a7a', '#06061a', n)); gr.addColorStop(0.55, mix('#c8508a', '#1a1448', n)); gr.addColorStop(1, mix('#ffa85a', '#3a1a4a', n));
    gq.fillStyle = gr; gq.fillRect(0, 0, W, H);
    if (n > 0.2) for (var i = 0; i < 80; i++) { var x = (hash(i * 13) * 520 - Z.camX * 0.01) % 500; if (x < 0) x += 500; gq.fillStyle = 'rgba(255,255,255,' + (n * (0.45 + 0.4 * Math.sin(Z.t * 0.05 + i * 2))) + ')'; gq.fillRect(Math.round(x), Math.round(hash(i * 7) * 130), 1, 1); if (i % 11 === 0) { gq.fillRect(Math.round(x) - 1, Math.round(hash(i * 7) * 130), 3, 1); gq.fillRect(Math.round(x), Math.round(hash(i * 7) * 130) - 1, 1, 3); } }
    // 夕日（右下へ沈む）→ 紅い月（左からのぼる）
    var p = prog(), sunY = 70 + p * 160;
    if (sunY < 240) gq.drawImage(FA.sun, 400 - 36, Math.round(sunY - 36));
    if (n > 0) { gq.globalAlpha = Math.min(1, n * 1.6); gq.drawImage(FA.moon, Math.round(236 + n * 30 - 38), Math.round(150 - n * 96 - 38)); gq.globalAlpha = 1; }      // 左上の札にかくれないよう、まん中寄りにのぼる
  }
  // 遠くの景色: 下りるにつれて、雲の海 → 海と町の灯 → 池田湖（開聞岳がうつる）
  function far(gq) {
    var p = prog(), n = night(), off = Z.camX * 0.03, i, x, lk = clamp((Z.camX + 240 - SEC[5].x + 300) / 600, 0, 1), hz = 120 + p * 30 - lk * 58;      // 湖のほとりでは、水平線を上げて湖面を広く見せる
    // うしろ（左）に、いま下りてきた開聞岳。下りるほど高く大きく、左へ流れる
    var kx = 60 - Z.camX * 0.006, ky = 40 - p * 40, kw = 160 + p * 120;
    pair(gq, FA.kaieve, FA.kaingt, n, Math.round(kx - kw), Math.round(ky), Math.round(kw * 2), Math.round(hz + 30 - ky));
    // 海・湖の面
    var lake = clamp((p - 0.78) / 0.1, 0, 1);
    var wg = gq.createLinearGradient(0, hz, 0, H); wg.addColorStop(0, mix(mix('#e89a8a', '#2a2a5a', n), '#1a2a5a', lake)); wg.addColorStop(1, mix(mix('#6a5a9a', '#0a0a24', n), '#0a1430', lake));
    gq.fillStyle = wg; gq.fillRect(0, hz, W, H - hz); hz = Math.round(hz);
    gq.globalAlpha = 0.2; strip(gq, FA.wave, hz + 3, off * 6 + Z.t * 0.05, 128); gq.globalAlpha = 1;
    if (n < 1 && p < 0.72) for (x = hz + 2; x < H; x += 2) { var sw = 5 + (x - hz) * 0.3; gq.fillStyle = 'rgba(255,214,150,' + (0.5 * (1 - n)) + ')'; gq.fillRect(Math.round(400 - sw / 2 + Math.sin(x * 0.9 + Z.t * 0.07) * (2 + (x - hz) * 0.05)), x, Math.round(sw * (0.5 + hash(x + (Z.t >> 3)) * 0.5)), 1); }      // 夕日の光の道
    // 対岸の山なみ（大隅半島）と、夜の町の灯（ピンクと水色のネオン）
    strip(gq, FA.sheve, hz - 21, off * 2, 22); if (n > 0) { gq.globalAlpha = n; strip(gq, FA.shngt, hz - 21, off * 2, 22); gq.globalAlpha = 1; }
    if (n > 0.1) for (i = 0; i < 46; i++) { var lx = (hash(i * 17) * 700 - off * 3) % 520; if (lx < 0) lx += 520; gq.fillStyle = i % 3 ? 'rgba(255,79,176,' + n + ')' : 'rgba(55,230,255,' + n + ')'; gq.fillRect(Math.round(lx - 20), Math.round(hz - 2 - hash(i * 5) * 4), 1, 1 + (i % 2)); }
    // 波のきらめき（月の光の道）
    gq.fillStyle = n > 0.3 ? 'rgba(255,120,140,0.5)' : 'rgba(255,230,200,0.45)';
    for (i = 0; i < 36; i++) { var hx = (hash(i * 7) * 600 - off * 6 + Z.t * 0.1) % 520; if (hx < 0) hx += 520; gq.fillRect(Math.round(hx - 20), Math.round(hz + 6 + hash(i * 13) * (H - hz)), 3 + (i % 3), 1); }
    // 池田湖: 湖にうつる開聞岳と月（月の光の道）。……湖の伝説の影が、ときどき
    if (lk > 0 && n > 0) {
      var mx3 = 236 + n * 30;
      for (var yy = hz + 4; yy < H; yy += 3) { var wv = Math.sin(yy * 0.7 + Z.t * 0.08) * (2 + (yy - hz) * 0.06), ww = 6 + (yy - hz) * 0.22; gq.fillStyle = 'rgba(255,70,100,' + (0.5 * lk * n * (1 - (yy - hz) / (H - hz + 30))) + ')'; gq.fillRect(Math.round(mx3 - ww / 2 + wv), yy, Math.round(ww), 1); }
    }
    if (lake > 0) {
      gq.globalAlpha = 0.35 * lake; gq.fillStyle = '#2a2050'; gq.beginPath(); gq.moveTo(kx, hz + 30 + (hz + 30 - ky) * 0.5); gq.lineTo(kx + kw, hz + 30); gq.lineTo(kx - kw, hz + 30); gq.closePath(); gq.fill(); gq.globalAlpha = 1;
      var ix = sx(17200) * 0.6 + 120; if (ix > -40 && ix < 520 && n > 0.5) { gq.fillStyle = 'rgba(10,10,30,0.7)'; gq.fillRect(Math.round(ix), Math.round(hz + 20), 3, 6); gq.fillRect(Math.round(ix + 1), Math.round(hz + 17), 2, 3); for (var q = 1; q <= 2; q++) gq.fillRect(Math.round(ix + q * 8), Math.round(hz + 23), 5, 3); }
    }
    // 雲の海（はじめのうち）
    var ca = clamp(1 - p / 0.22, 0, 1);
    if (ca > 0) { gq.globalAlpha = Math.min(1, ca * 1.6); strip(gq, FA.csea, Math.round(hz - 8), Z.camX * 0.05, 130); gq.globalAlpha = 1; }
    for (i = 0; i < 7; i++) { var cx = ((hash(i * 31) * 900 - Z.camX * 0.06) % 620 + 620) % 620 - 70, cy = 26 + hash(i * 17) * 60 + p * 40; gq.globalAlpha = 0.9; pair(gq, FA.cleve[i % 4], FA.clngt[i % 4], n, Math.round(cx - 40), Math.round(cy)); gq.globalAlpha = 1; }
  }
  // 斜面（道の奥 = 上り斜面）と道を 1 列ずつ。区間ごとに、岩場・雲・森・すすき・菜の花・湖の岸
  function slopeAndRoad(gq) {
    var T = groundTex(), x, i, k, c0 = Z.camX, L = [], q, a, b, X, Y, w, C0 = Math.floor(c0), fr = Math.round(c0) - C0;
    for (x = 0; x < W; x++) {      // 1 列ずつの高さと種類
      var wx = Math.round(c0) + x, top = Math.round(sy(g(wx), 1)) - 17, gp = inGap(wx), near = null; for (q = 0; q < GAPS.length; q++) if (wx > GAPS[q].x - 220 && wx < GAPS[q].x + GAPS[q].L + 160) near = GAPS[q];
      L.push({ wx: wx, top: top, rg: Math.round(top - 40 - Math.sin(wx / 140) * 14 - Math.sin(wx / 47) * 6), k: secAt(Math.max(0, wx + (hash((wx >> 4) + 900) - 0.5) * 90)).k, st: gp ? 'gap' : onRamp(wx) ? 'plank' : near ? 'bridge' : 'road', vb: near ? Math.round(sy(g(near.x + near.L + 30), 1)) - 17 : null });
    }
    function runs(key, fn) { for (a = 0; a < W; a = b) { for (b = a + 1; b < W && b - a < 256 && L[b].wx % 256 && key(L[b]) === key(L[a]); b++); fn(L[a], a, b - a, (L[a].wx % 256 + 256) % 256); } }      // 始まりより左（wx が負）でも、絵の中を切り出す
    // 斜面（湖のほとりには無い。道の奥が、すぐ湖）
    runs(function (o) { return o.k + '|' + o.top + '|' + o.rg; }, function (o, x0, n, u) { if (o.k === 'lake') return; var hh = Math.min(100, o.top - o.rg); gq.drawImage(T.slope[o.k], u, 100 - hh, n, hh, x0, o.top - hh, n, hh); });
    // 尾根の上のかざり: 岩・木・すすき・葦（世界の決まった所に立つ）
    for (i = Math.floor((c0 - 40) / 9); i <= Math.ceil((c0 + W + 40) / 9); i++) {
      X = i * 9 - Math.round(c0); var o = L[clamp(X, 0, W - 1)], h1 = hash(i * 5 + 1), h2 = hash(i * 7 + 2); if (X < 0 || X >= W) { var tp = Math.round(sy(g(Math.max(0, i * 9)), 1)) - 17; o = { top: tp, rg: Math.round(tp - 40 - Math.sin(i * 9 / 140) * 14 - Math.sin(i * 9 / 47) * 6), k: secAt(Math.max(0, i * 9)).k, st: 'road' }; }
      k = o.k;
      if (k === 'forest') { w = 30 + (h1 * 3 | 0) * 6; q = bush(w, 26 + (h2 * 3 | 0) * 4, i & 1, (h1 * 40 | 0) % 4); gq.drawImage(q, X - w / 2 | 0, o.rg - q.height * 0.62 + h2 * 6 | 0); }
      else if (k === 'susuki') { q = clump('susuki', 14 + (h1 * 2 | 0) * 4, 18 + (h2 * 3 | 0) * 3, i & 3); gq.drawImage(q, X - 8 + Math.round(Math.sin(Z.t * 0.04 + i * 0.7) * 0.8), o.rg - q.height + 5); if (h1 > 0.5) gq.drawImage(clump('susuki', 14, 18, i & 3), X, o.top - 17 - (h2 * 14 | 0)); }
      else if (k === 'field') { if ((i & 7) === 3) { q = bush(30 + (h1 * 2 | 0) * 8, 24, 1, i & 3); gq.drawImage(q, X - 16, o.rg - 15); } if (h2 > 0.4) gq.drawImage(clump('nano', 12, 14, i & 3), X, o.top - 11); }
      else if (k === 'lake') { q = clump('reed', 10 + (h1 * 2 | 0) * 4, 14 + (h2 * 4 | 0) * 3, i & 3); gq.drawImage(q, X - 5 + Math.round(Math.sin(Z.t * 0.03 + i) * 0.7), o.top - q.height + 4); }
      else { if (h1 > 0.62) { w = 12 + (h2 * 4 | 0) * 5; q = bould(w, i % 5, k === 'cloud' ? 1 : 0); gq.drawImage(q, X - w / 2 | 0, o.rg - q.height * 0.5 | 0); } if (h2 > 0.74) { w = 9 + (h1 * 3 | 0) * 3; gq.drawImage(bould(w, i % 4, k === 'cloud' ? 1 : 0), X, o.top - w * 0.6 - h1 * 9 | 0); } }
    }
    // 道の下（手前の斜面。つり橋と谷の下は、深い谷）→ 道
    runs(function (o) { return o.k + '|' + o.top + '|' + o.st; }, function (o, x0, n, u) {
      var y0 = o.top + (o.st === 'gap' ? 0 : 40), v0 = Math.max(0, 60 + y0 - o.vb); if (o.vb !== null) gq.drawImage(T.valley, u, v0, n, 220 - v0, x0, y0, n, 220 - v0); else gq.drawImage(T.under[o.k], u, 0, n, 130, x0, o.top + 40, n, 130);
      if (o.st !== 'gap') gq.drawImage(o.st === 'plank' ? T.plank : o.st === 'bridge' ? T.bridge : T.road[o.k], u, 0, n, 44, x0, o.top, n, 44);
    });
    // 谷の両がわ: 岩のがけと、折れた板。つり橋の柱
    GAPS.forEach(function (gp) {
      X = Math.round(sx(gp.x - 220)); if (X > W + 40 || sx(gp.x + gp.L + 160) < -60) return;
      [[gp.x - 220, 0], [gp.x + gp.L + 160, 1]].forEach(function (e) { X = Math.round(sx(e[0])); if (X < -40 || X > W + 40) return; Y = Math.round(sy(g(e[0]), 1)) - 17; for (q = 0; q < 6; q++) { w = 26 - q * 2; gq.drawImage(bould(w, q % 5, 0), X - w / 2 + (e[1] ? 3 : -3), Y + 38 + q * 15); } });
      for (q = 0; q < 2; q++) { X = Math.round(sx(gp.x + (q ? gp.L : 0))); Y = Math.round(sy(g(gp.x + (q ? gp.L + 1 : -1)), 1)) - 17; for (i = 0; i < 4; i++) { gq.fillStyle = i % 2 ? '#76512e' : '#573920'; gq.fillRect(X + (q ? -6 - i * 3 : 2 + i * 3), Y + 4 + i * 8, 6, 3); } }
      for (x = 0; x < W; x++) { o = L[x]; if (o.st === 'plank' && o.vb !== null) { q = o.wx % 24; if (q < 3) { gq.fillStyle = q ? '#4a301c' : '#8a6038'; gq.fillRect(x, o.top + 42, 1, 90); } else if (q < 24) { gq.fillStyle = '#573920'; gq.fillRect(x, o.top + 50 + q, 1, 2); } } if (o.st === 'bridge' && o.wx % 24 < 2) { gq.fillStyle = o.wx % 24 ? '#3a2616' : '#7a5430'; gq.fillRect(x, o.top - 18, 1, 20); } }
    });
    TER.forEach(function (f, n) {      // 段差のがけ: 角をかくす岩と草
      if (f.k !== 'drop') return; X = Math.round(sx(f.x)); if (X < -30 || X > W + 30) return; Y = Math.round(sy(g(f.x - 3), 1)) - 17; k = secAt(f.x).k;
      for (q = 0; q * 11 < f.H + 26; q++) { if (k === 'susuki' || k === 'field') { gq.drawImage(clump(k === 'field' ? 'nano' : 'susuki', 18, 21, (q + n) & 3), X - 13 + (q % 2) * 5, Y + 34 + q * 11 - 18); } w = 12 + hash(q * 7 + n) * 8 | 0; gq.drawImage(bould(w, (q + n) % 5, k === 'cloud' ? 1 : 0), X - w * 0.6 - (q % 2) * 3 | 0, Y + 36 + q * 11); }
    });
    // つり橋の綱（柱の間）
    GAPS.forEach(function (gp2) {
      var X0 = sx(gp2.x - 220), X1 = sx(gp2.x + gp2.L + 160); if (X1 < 0 || X0 > W) return;
      gq.strokeStyle = '#3a2a1a'; gq.lineWidth = 1; gq.beginPath();
      for (var xx = Math.max(0, X0); xx <= Math.min(W, X1); xx += 2) { var wx = Z.camX + xx, yy = sy(g(Math.min(wx, gp2.x - 1)), 0) - 22 + Math.sin((wx - gp2.x) / 40) * 3; if (xx === Math.max(0, X0)) gq.moveTo(xx, yy); else gq.lineTo(xx, yy); }
      gq.stroke();
    });
    // ゴール: 池田湖のほとりの旗と、待っている先生たちの車
    var GX = sx(GOALX);
    if (GX > -60 && GX < W + 60) {
      var gy = sy(g(GOALX), 0) - 4;
      gq.fillStyle = '#1a1220'; gq.fillRect(Math.round(GX), Math.round(gy - 40), 2, 40);
      for (var fy = 0; fy < 4; fy++) for (var fx = 0; fx < 6; fx++) { gq.fillStyle = (fx + fy) % 2 ? '#ffffff' : '#1a1220'; gq.fillRect(Math.round(GX + 2 + fx * 3), Math.round(gy - 40 + fy * 3), 3, 3); }
      var vx = GX + 60, vy = sy(g(GOALX + 60), 0) - 4;
      gq.fillStyle = '#eef2fa'; gq.fillRect(Math.round(vx), Math.round(vy - 16), 40, 12); gq.fillStyle = '#2f5cf0'; gq.fillRect(Math.round(vx), Math.round(vy - 10), 40, 3);
      gq.fillStyle = '#7af3ff'; gq.fillRect(Math.round(vx + 26), Math.round(vy - 15), 10, 4); gq.fillStyle = '#16141e'; gq.fillRect(Math.round(vx + 5), Math.round(vy - 5), 7, 5); gq.fillRect(Math.round(vx + 28), Math.round(vy - 5), 7, 5);
    }
  }
  // 手前の草（速く流れる）: 区間ごとに、岩・雲・木の頭・すすき・菜の花・湖の葦
  function front(gq) {
    var k = secAt(Z.b.x).k;
    if (k === 'cloud') { gq.globalAlpha = 0.86; strip(gq, FA.csea, 226 + Math.round(Math.sin(Z.t * 0.02) * 2), Z.camX * 1.4, 44); gq.globalAlpha = 1; return; }
    for (var i = 0; i < 18; i++) {
      var x = ((hash(i * 19) * 900 - Z.camX * 1.4) % 640 + 640) % 640 - 80, y = 254 + hash(i * 23) * 14;
      var im = k === 'field' ? clump('nano', 34, 30, i & 3) : k === 'susuki' ? clump('susuki', 30, 40, i & 3) : k === 'lake' ? clump('reed', 26, 40, i & 3) : k === 'forest' ? bush(66 + (i % 3) * 8, 40, 0, i & 3) : bould(40 + (i % 3) * 10, i % 5, 2);
      gq.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height * 0.5 + (k === 'summit' || k === 'forest' ? 4 : -2) + Math.sin(Z.t * 0.05 + i) * (k === 'susuki' || k === 'field' || k === 'lake' ? 0.8 : 0)));
    }
  }
  // 道の上の物（奥のレーンから順に）。near = バイクより手前の物
  function things(gq, near, bl) {
    var b = Z.b, list = [];
    function mine(l) { return near ? l > bl + 0.01 : l <= bl + 0.01; }
    Z.obs.forEach(function (o) { var l = o.lane < 0 ? 1 : o.lane; if (o.kind === 'log' || o.kind === 'water') { if (!near) list.push({ l: o.lane < 0 ? -1 : l, o: o }); } else if (mine(l)) list.push({ l: l, o: o }); });
    Z.items.forEach(function (o) { if (mine(o.lane)) list.push({ l: o.lane, o: o, it: true }); });
    Z.foes.forEach(function (o) { if (mine(o.lane)) list.push({ l: o.lane, o: o }); });
    if (Z.boss && mine(Z.boss.lane)) list.push({ l: Z.boss.lane, o: Z.boss, boss: true });
    list.sort(function (a, c) { return a.l - c.l; });
    list.forEach(function (q) {
      var o = q.o, X = sx(o.x), h = g(o.x);
      if (X < -80 || X > W + 80) return;
      if (q.it) { var im = SPR[o.it] || SPR.star, bob = Math.sin((Z.t + o.x) / 9) * 1.5; gq.drawImage(im, Math.round(X - im.width / 2), Math.round(sy(h, o.lane) - o.alt - im.height / 2 + bob)); return; }
      if (q.boss) { drawBoss(gq, o); return; }
      switch (o.kind) {
        case 'rock': gq.drawImage(SPR.rock, Math.round(X - 7), Math.round(sy(h, o.lane) - 9)); break;
        case 'barr': gq.drawImage(SPR.barr, Math.round(X - 6), Math.round(sy(h, o.lane) - 11)); break;
        case 'mine': gq.drawImage(SPR.mine[(Z.t >> 3) % 2], Math.round(X - 4), Math.round(sy(h, o.lane) - 3)); break;
        case 'water':
          var lanes = o.lane < 0 ? [0, 1, 2] : [o.lane];
          lanes.forEach(function (l) { for (var u = 0; u < o.L; u += 2) { var xx = sx(o.x + u), yy = sy(g(o.x + u), l); gq.fillStyle = (u + (Z.t >> 2)) % 16 < 2 ? '#dff8ff' : night() > 0.5 ? '#2a4a8a' : '#5aa8e0'; gq.fillRect(Math.round(xx), Math.round(yy - 3 + Math.sin(u / 9) * 0.5), 2, 6); } });
          break;
        case 'log':
          var y0 = sy(h, 0) - 4, y1 = sy(h, 2) + 4; gq.fillStyle = '#1a1220'; gq.fillRect(Math.round(X - 6), Math.round(y0 - 1), 12, Math.round(y1 - y0) + 2);
          gq.fillStyle = '#7a4a2a'; gq.fillRect(Math.round(X - 5), Math.round(y0), 10, Math.round(y1 - y0)); gq.fillStyle = '#a06a3a'; gq.fillRect(Math.round(X - 5), Math.round(y0), 3, Math.round(y1 - y0));
          gq.fillStyle = '#c89060'; gq.fillRect(Math.round(X - 5), Math.round(y1 - 6), 10, 6); gq.fillStyle = '#7a4a2a'; gq.fillRect(Math.round(X - 2), Math.round(y1 - 4), 4, 2);
          break;
        case 'rider':
          var set = o.mode === 'lancer' ? FOE.l : o.shield ? FOE.s : FOE.n, fr = set[(o.wheel / 6 | 0) % 4], ry = sy(h, o.lane), ang = Math.atan(slope(o.x));
          if (o.tel > 0 && (o.tel >> 2) % 2) { gq.fillStyle = 'rgba(255,60,80,0.35)'; gq.fillRect(Math.round(X - 30), Math.round(sy(h, o.pokeLane) - 6), 64, 8); }      // 槍が来るレーン（赤く光る）
          gq.save(); gq.translate(Math.round(X), Math.round(ry)); gq.rotate(-ang); gq.drawImage(fr, -30, -47, 60, 50);
          if (o.poke > 0) { gq.fillStyle = '#ffd0d8'; gq.fillRect(20, o.pokeLane > o.lane ? 2 : -14, 26, 2); }
          gq.restore();
          if (night() > 0.4) { gq.globalCompositeOperation = 'lighter'; gq.fillStyle = 'rgba(255,200,160,0.25)'; poly(gq, [X + 16, ry - 18, X + 70, ry - 26, X + 70, ry - 6], 'rgba(255,200,160,0.22)'); gq.globalCompositeOperation = 'source-over'; }
          break;
      }
    });
  }
  function drawBoss(gq, B) {
    var X = sx(B.x), h = g(B.x), Y = sy(h, B.lane), fr = BOSS[(B.wheel / 6 | 0) % 4], ang = Math.atan(slope(B.x));
    if (B.act === 'sweep' && B.tel > 0 && (B.tel >> 2) % 2) B.lanes.forEach(function (l) { gq.fillStyle = 'rgba(200,120,255,0.38)'; gq.fillRect(Math.round(X - 50), Math.round(sy(h, l) - 6), 120, 9); });
    gq.save(); gq.translate(Math.round(X), Math.round(Y)); gq.rotate(-ang);
    if (B.inv > 0 && (B.inv >> 1) % 2) gq.globalAlpha = 0.5;
    if (B.dead) gq.globalAlpha = Math.max(0, 1 - B.deadT / 90);
    gq.drawImage(fr, -42, -66, 84, 67); gq.globalAlpha = 1;
    if (B.sweep > 0) { var k = 1 - B.sweep / 18; gq.strokeStyle = 'rgba(216,184,255,' + (1 - k) + ')'; gq.lineWidth = 3; gq.beginPath(); gq.arc(10, -20, 40 + k * 20, -1.4, 1.4); gq.stroke(); }
    gq.restore();
    if (!B.dead) { var bw = 50; gq.fillStyle = 'rgba(10,6,30,0.8)'; gq.fillRect(Math.round(X - bw / 2 - 1), Math.round(Y - 74), bw + 2, 5); gq.fillStyle = '#c88aff'; gq.fillRect(Math.round(X - bw / 2), Math.round(Y - 73), Math.round(bw * B.hp / B.maxHp), 3); }
  }
  // 追っ手の群れ（うしろ。ライトの光と、土けむり）
  function drawPack(gq) {
    var P = Z.pack, X = sx(P.x); if (X < -90 || X > W + 40) return;
    var n = night();
    for (var i = 0; i < 5; i++) {
      var l = [0, 2, 1, 0, 2][i], dx = [-6, -14, 0, -34, -38][i], xx = P.x + dx, h = g(xx), fr = FOE.n[((Z.t + i * 5) / 6 | 0) % 4];
      var Xi = sx(xx), Yi = sy(h, l) + Math.sin((Z.t + i * 11) / 5) * 0.8;
      gq.save(); gq.translate(Math.round(Xi), Math.round(Yi)); gq.rotate(-Math.atan(slope(xx))); gq.drawImage(fr, -30, -47, 60, 50); gq.restore();
      gq.globalCompositeOperation = 'lighter';
      poly(gq, [Xi + 18, Yi - 16, Xi + 90, Yi - 28, Xi + 90, Yi - 2], 'rgba(255,220,180,' + (0.14 + n * 0.16) + ')');
      gq.fillStyle = 'rgba(255,240,220,0.9)'; gq.fillRect(Math.round(Xi + 16), Math.round(Yi - 17), 2, 2);
      gq.globalCompositeOperation = 'source-over';
    }
    for (var j = 0; j < 12; j++) { var dx2 = -40 - hash(j * 7 + (Z.t >> 2)) * 50, ly = sy(g(P.x + dx2), (j % 3)) - hash(j + Z.t) * 8; gq.fillStyle = 'rgba(200,170,140,0.35)'; gq.fillRect(Math.round(sx(P.x + dx2)), Math.round(ly), 4, 3); }
  }
  function shotsDraw(gq) {
    Z.shots.forEach(function (s) {
      var X = sx(s.x), gy = sy(g(s.x), s.lane), k = s.t / s.T;
      gq.strokeStyle = (s.t >> 2) % 2 ? '#ff4a5e' : '#ffd0d8'; gq.lineWidth = 1; gq.beginPath(); gq.ellipse(Math.round(X), Math.round(gy), 9 - k * 3, 3 - k, 0, 0, PI * 2); gq.stroke();
      gq.drawImage(SPR.boulder, Math.round(X - 4), Math.round(gy - (1 - k) * 230 - 6));
    });
  }
  function fxDraw(gq) {
    Z.fx.forEach(function (p) {
      var X = sx(p.x), Y = sy(g(p.x), p.lane) - p.alt, a = 1 - p.t / p.T;
      if (p.k === 'boom') {
        var r = (p.big ? 14 : 9) * Math.sqrt(p.t / p.T) + 2;
        gq.fillStyle = 'rgba(255,240,180,' + a + ')'; gq.beginPath(); gq.arc(X, Y - 4, r, 0, PI * 2); gq.fill();
        gq.fillStyle = 'rgba(255,120,60,' + a * 0.9 + ')'; gq.beginPath(); gq.arc(X, Y - 4, r * 0.65, 0, PI * 2); gq.fill();
      } else if (p.k === 'smoke') { gq.fillStyle = 'rgba(90,90,100,' + (a * 0.6) + ')'; var sr = 4 + (1 - a) * 6; gq.fillRect(Math.round(X - sr / 2), Math.round(Y - sr / 2), Math.round(sr), Math.round(sr)); }
      else { gq.fillStyle = p.c || '#ffffff'; gq.globalAlpha = Math.min(1, a * 1.5); gq.fillRect(Math.round(X), Math.round(Y), p.k === 'dirt' || p.k === 'splash' ? 2 : 1, p.k === 'dirt' || p.k === 'splash' ? 2 : 1); gq.globalAlpha = 1; }
    });
  }
  // 夜: 暗くして、バイクのライトの光だけ明るく
  function darkness(gq, isHi) {
    var n = night(); if (n <= 0.02) return;
    var b = Z.b, X = sx(b.x), Y = sy(b.y, b.lane);
    gq.save(); gq.globalCompositeOperation = 'source-atop'; gq.fillStyle = 'rgba(8,6,30,' + (0.42 * n) + ')'; gq.fillRect(0, 0, W, H); gq.restore();
    if (!isHi) {
      gq.save(); gq.globalCompositeOperation = 'lighter';
      var lg = gq.createRadialGradient(X + 30, Y - 14, 4, X + 80, Y - 14, 110); lg.addColorStop(0, 'rgba(255,240,200,' + (0.34 * n) + ')'); lg.addColorStop(1, 'rgba(255,240,200,0)');
      gq.fillStyle = lg; gq.beginPath(); gq.moveTo(X + 22, Y - 18); gq.lineTo(X + 200, Y - 46); gq.lineTo(X + 200, Y + 24); gq.closePath(); gq.fill();
      gq.restore();
    }
  }
  function draw() {
    var gq = gLo, h = gHi, b = Z.b;
    gq.setTransform(1, 0, 0, 1, 0, 0); gq.globalAlpha = 1; gq.imageSmoothingEnabled = false;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    gq.save(); gq.translate(0, Math.round(sh));
    sky(gq); far(gq); slopeAndRoad(gq); drawPack(gq); things(gq, false, b.lane);
    gq.restore();
    // 雲の中: 白いもや
    var ci = secAt(b.x).k === 'cloud' ? Math.sin(clamp((b.x - SEC[1].x) / (SEC[2].x - SEC[1].x), 0, 1) * PI) : 0;
    if (ci > 0) { gq.fillStyle = 'rgba(245,236,245,' + (0.4 * ci) + ')'; gq.fillRect(0, 0, W, H); gq.globalAlpha = 0.55 * ci; for (var mi = 0; mi < 22; mi++) gq.drawImage(FA.cleve[mi % 4], Math.round(((hash(mi * 41) * 900 - Z.camX * (0.5 + mi % 3 * 0.25)) % 640 + 640) % 640 - 120), Math.round(20 + mi * 10 + hash(mi) * 8)); gq.globalAlpha = 1; }
    darkness(gq, false);
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    h.save(); h.translate(0, Math.round(sh));
    things(h, true, b.lane); shotsDraw(h); fxDraw(h); front(h);
    h.restore();
    darkness(h, true);
    Z.sh = sh;
  }
  // 細かい層: バイクと二人（2 倍の細かさの絵を、0.5 倍で）。ターボの炎・残像・速さの線・斬撃
  function drawBike(F, SCALE) {
    var b = Z.b, st = b.crashT > 0 || Z.state === 'over' || Z.state === 'lost' ? 'hurt' : Z.crossT > 30 ? 'cross' : Z.slashT > 0 ? 'slash' : 'run';
    if (!BIKE) { if (R.SPR && R.SPR.kurenai && R.SPR.aoi) BIKE = buildBike(); else return; }
    var fr = BIKE[st][(b.wheel / 5 | 0) % 4], X = sx(b.x), Y = sy(b.y, b.lane), i;
    // 速さの線（横に流れる）
    if (b.spd > VMAX * 0.9 && (Z.state === 'play' || Z.state === 'goal')) {
      var u = clamp((b.spd - VMAX * 0.9) / (VTURBO + 0.4 - VMAX * 0.9), 0, 1), n = Math.round(6 + u * 22);
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      for (i = 0; i < n; i++) { var yy = 20 + hash(i * 7 + (Z.t >> 1) * 3) * 230, xx = (hash(i * 13 + Z.t * 5) * 560) - 40, L = 20 + u * 50; F.fillStyle = Z.turbo ? 'rgba(122,243,255,' + (0.25 + u * 0.35) + ')' : 'rgba(255,255,255,' + (0.12 + u * 0.25) + ')'; F.fillRect(Math.round(xx), Math.round(yy), Math.round(L), 1); }
      F.restore();
    }
    if (b.inv > 0 && (b.inv >> 2) % 2 && b.crashT <= 0) return;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, Math.round(Z.sh || 0) * SCALE); F.imageSmoothingEnabled = false;
    F.fillStyle = 'rgba(0,0,0,0.25)'; F.fillRect(Math.round(X - 22), Math.round(sy(g(b.x), b.lane)), 44, 2);
    if (Z.turbo && b.crashT <= 0) { F.save(); F.translate(X - 8, Y); F.rotate(-(b.pitch + b.spin)); F.globalAlpha = 0.25; F.drawImage(fr, -30, -47, 60, 50); F.translate(-8, 0); F.globalAlpha = 0.12; F.drawImage(fr, -30, -47, 60, 50); F.restore(); }
    F.translate(X, Y); F.rotate(-(b.pitch + b.spin));
    F.drawImage(fr, -30, -47, 60, 50);
    if (Z.turbo && Z.state === 'play' && !b.air) { F.fillStyle = (Z.t >> 1) % 2 ? '#7af3ff' : '#ffffff'; F.fillRect(-31 - (Z.t % 3) * 2, -12, 7 + (Z.t % 3) * 2, 2); F.fillStyle = 'rgba(122,243,255,0.5)'; F.fillRect(-36 - (Z.t % 3) * 2, -13, 6, 4); }
    if (Z.ovT > 0 && (Z.t >> 2) % 2) { F.fillStyle = '#ff6a3a'; F.fillRect(10, -20, 3, 3); }
    if (Z.slashT > 0) {
      var k = 1 - Z.slashT / 12, d = Z.slashDir;
      F.strokeStyle = 'rgba(122,243,255,' + (1 - k * 0.6) + ')'; F.lineWidth = 2.5; F.beginPath();
      if (d < 0) F.arc(-6, -14, 24 + k * 10, PI - 0.9 - k * 0.3, PI + 1.2 - k * 0.6); else F.arc(6, -14, 22 + k * 8, -1.2 + k * 0.6, 0.9 + k * 0.3);
      F.stroke(); F.strokeStyle = 'rgba(255,255,255,' + (1 - k) + ')'; F.lineWidth = 1; F.stroke();
    }
    F.restore();
    if (Z.crossT > 0) {
      var q = 1 - Z.crossT / 50; F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      F.strokeStyle = 'rgba(255,79,176,' + (1 - q) + ')'; F.lineWidth = 6; F.beginPath(); F.arc(X + 30, Y - 20, 80 + q * 200, -PI, PI); F.stroke();
      F.strokeStyle = 'rgba(55,230,255,' + (1 - q) + ')'; F.lineWidth = 4; F.beginPath(); F.arc(X + 20, Y - 16, 70 + q * 190, -PI, PI); F.stroke();
      F.restore();
    }
  }
  function drawPops(F, SCALE) {
    F.save(); F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0);
    R.UI.pops(F, Z.pops, function (p) { return [sx(p.x) * 4, (sy(g(p.x), p.lane) - p.alt) * 4, p.big ? 46 : 30, p.c, p.t / 12]; });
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
    // 左上: 耐久・エンジンの熱・交錯・薬
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(20, 20, 620, 214); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 20, 620, 214);
    U.T(g2, '耐久', 40, 70, 30, '#ffffff', 'left', U.font, '#120a30', 5); bar(g2, 140, 46, 470, 26, Z.hp / 100, Z.hp < 35 ? '#ff4a5e' : '#5aff8a', Z.hp < 35 ? '#ff9a6a' : '#b8ffd0');
    var hot = Z.heat > 75 || Z.ovT > 0;
    U.T(g2, 'エンジン熱', 40, 122, 24, hot ? '#ff8a5a' : '#ffd0a0', 'left', U.font, '#120a30', 5); bar(g2, 170, 98, 440, 22, Z.ovT > 0 ? 1 : Z.heat / 100, '#ffd36a', hot ? '#ff3a3a' : '#ff8a3a');
    if (Z.ovT > 0 && blink) U.T(g2, 'OVERHEAT!', 600, 122, 26, '#ff4a5e', 'right', U.font, '#120a30', 5);
    U.T(g2, '交錯', 40, 172, 30, '#ffb8e6', 'left', U.font, '#120a30', 5); bar(g2, 140, 150, 470, 22, Z.cross / 100, '#ff4fb0', '#37e6ff');
    if (Z.cross >= 100 && blink) U.T(g2, '[F] 紅蒼交錯！', 610, 172, 26, '#ffe04a', 'right', U.font, '#120a30', 5);
    var sp = R.SPR && R.SPR.items; if (sp && sp.potion) g2.drawImage(sp.potion, 40, 186, 28, 36);
    U.T(g2, '×' + (p.potions || 0), 78, 218, 28, '#ffffff', 'left', U.font, '#120a30', 5);
    if (Z.hp < 35 && p.potions > 0 && blink) U.T(g2, '[1] 薬で修理！', 150, 218, 26, '#9dffb0', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 610, 218, 26, '#ffffff', 'right', U.font, '#120a30', 5);
    // 右上: 時間・得点・撃破
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(1440, 20, 460, 150); g2.strokeStyle = '#ffe8a0'; g2.strokeRect(1440, 20, 460, 150);
    U.T(g2, 'TIME', 1460, 66, 26, '#ffe8a0', 'left', U.SERIF, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1880, 70, 40, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, 'SCORE', 1460, 140, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5); U.T(g2, String(Z.shown), 1880, 144, 38, '#f0f0ff', 'right', U.font, '#120a30', 6);
    U.T(g2, '撃破 ' + Z.kills + '　NICE ' + Z.nice, 1880, 206, 28, '#ffe8a0', 'right', U.font, '#120a30', 5);
    // 上のまん中: 追っ手との距離（近いと赤く点滅）
    var dm = Math.max(0, Math.round((b.x - Z.pack.x) / 4)), close = dm < 25;
    g2.fillStyle = close && blink ? 'rgba(90,10,30,0.72)' : 'rgba(18,10,48,0.66)'; g2.fillRect(700, 22, 520, 96); g2.strokeStyle = close ? '#ff4a5e' : '#ffb8c8'; g2.lineWidth = 3; g2.strokeRect(700, 22, 520, 96);
    U.T(g2, '追っ手まで', 724, 64, 26, '#ffd0d8', 'left', U.font, '#120a30', 5); U.T(g2, dm + ' m', 1196, 70, 44, close ? '#ff6a7a' : '#ffffff', 'right', U.font, '#120a30', 7);
    var mx0 = 730, mx1 = 1190, my = 98, fr = clamp(dm / 150, 0, 1);
    g2.fillStyle = '#3a2a4a'; g2.fillRect(mx0, my - 3, mx1 - mx0, 6);
    g2.fillStyle = '#ff4a5e'; g2.beginPath(); g2.arc(mx0, my, 9, 0, PI * 2); g2.fill();
    g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(mx0 + (mx1 - mx0) * fr, my, 10, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(mx0 + (mx1 - mx0) * fr, my, 4, 0, PI * 2); g2.fill();
    if (close && Z.state === 'play' && blink) U.T(g2, 'うしろ！', 960, 160, 44, '#ff6a7a', 'center', U.font, '#120a30', 7);
    // 下: 道のり（山頂 → 池田湖）と区間の名前
    var x0 = 360, x1 = 1400, yy = 1036;
    g2.fillStyle = 'rgba(10,6,30,0.7)'; g2.fillRect(x0 - 20, yy - 30, x1 - x0 + 40, 52);
    g2.fillStyle = '#5a4a3a'; g2.fillRect(x0, yy - 4, x1 - x0, 8); g2.fillStyle = '#ffd36a'; g2.fillRect(x0, yy - 4, Math.round((x1 - x0) * prog()), 8);
    SEC.forEach(function (s, i) { if (!i) return; var X = x0 + (x1 - x0) * s.x / GOALX; g2.fillStyle = b.x >= s.x ? '#ffe04a' : '#8a80b0'; g2.fillRect(X - 2, yy - 12, 4, 24); });
    U.T(g2, '山頂', x0 - 8, yy - 16, 20, '#ffffff', 'center', U.font, '#120a30', 4); U.T(g2, '池田湖', x1 + 4, yy - 16, 20, '#9fe9ff', 'center', U.font, '#120a30', 4);
    var bxp = x0 + (x1 - x0) * prog(); g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(bxp, yy, 11, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(bxp, yy, 5, 0, PI * 2); g2.fill();
    var px = x0 + (x1 - x0) * clamp(Z.pack.x / GOALX, 0, 1); g2.fillStyle = '#ff4a5e'; g2.fillRect(Math.round(px) - 5, yy - 5, 10, 10);
    // 速さ（右下）
    var kmh = Math.round(b.spd * 30), hot2 = Z.turbo;
    U.T(g2, String(kmh), 1830, 1010, 80, hot2 ? '#7af3ff' : '#ffffff', 'right', U.font, '#120a30', 9); U.T(g2, 'km/h', 1890, 1010, 26, '#c8c0f0', 'right', U.font, '#120a30', 4);
    if (Z.turbo && blink) U.T(g2, 'TURBO', 1830, 920, 36, '#bff6ff', 'right', U.font, '#120a30', 6);
    // 区間の題・部隊長
    if (Z.banner) U.ribbon(g2, Z.banner, { y: 300, px: 84 });
    if (Z.boss && !Z.boss.dead) {
      var BB = Z.boss; g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(660, 128, 600, 44); g2.strokeStyle = '#c8a0ff'; g2.strokeRect(660, 128, 600, 44);
      U.T(g2, '部隊長', 660, 162, 28, '#d8b8ff', 'left', U.MIN, '#120a30', 5); bar(g2, 760, 140, 480, 20, BB.hp / BB.maxHp, '#8a4ae8', '#e0c0ff');
    }
    // ひとこと
    if (Z.speech && !Z.paused) U.say(g2, { x: 500, y: 862, w: 920, h: 120, nm: { kurenai: '紅', aoi: '蒼', saki: '大倉', tamarin: 'たまりん', sannomiya: '三ノ宮' }[Z.speech.who], c: COL[Z.speech.who], text: Z.speech.text, px: 34, npx: 32 });
    if (Z.state === 'count') { var n2 = 3 - Math.floor(Z.cdT / 50); U.T(g2, n2 > 0 ? String(n2) : 'GO!', 960, 560, 160, n2 > 0 ? '#ffffff' : '#ffe04a', 'center', U.font, '#3a1470', 12); }
    if ((Z.state === 'count' || (Z.state === 'play' && Z.t < 900)) && !Z.paused && !Z.banner) U.keys(g2, { x: 20, y: 250, w: 520, rows: KEYS, px: 26, lh: 42, t: 0 });
    if (Z.paused) U.pause(g2, { rows: KEYS });
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.6 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 入口
  R.Chase = {
    pad: 'chase',      // タッチでは、▲▼ 道を移る・◀ 減速（加速はいつも。宙では ◀▶ で前を上げ下げ）と、斬る・跳ぶ・ターボ・交錯・薬（90_main.js・template.html の #touch.chase。2026-12-07）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'chase'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!built) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) ckpt = 0;
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ();
      if (fromCk && ckpt) { Z.b.x = CK_X; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < CK_X + 200) Z.ev++; Z.sec = secI(CK_X); Z.tut = 4; }
      Z.b.y = g(Z.b.x); Z.camH = Z.b.y; Z.camX = Z.b.x - BX; Z.pack.x = Z.b.x - 260;
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { G.state = 'shoot'; Z.state = 'count'; Z.cdT = 0; R.bgm((G.S && G.S.bgm) || 'school'); };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; if (R.engine) R.engine(0); },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) { if (R.engine) R.engine(0); return; }
      step();
      if (G.state === 'shoot' && Z.state !== 'count') { G.time++; if (G.stg) G.stg.time++; }
      if (R.engine) R.engine(Z.state === 'play' ? (Z.ovT > 0 ? 0.5 : 1) : Z.state === 'count' ? 0.55 : Z.state === 'goal' && Z.b.spd > 0.2 ? 0.8 : 0, Z.b.spd * 38, Z.turbo ? 1 : 0);
    },
    idle: function () { if (!Z) return; Z.idleT++; updFx(); if (R.engine) R.engine(0); },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawBike(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawPops(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, k = Z ? Z.kills : 0, n = Z ? Z.nice : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 105 ? 3 : sec <= 125 ? 2 : sec <= 155 ? 1 : 0, kp = k >= 18 ? 3 : k >= 12 ? 2 : k >= 6 ? 1 : 0, np = n >= 9 ? 3 : n >= 6 ? 2 : n >= 3 ? 1 : 0;
      var hp = Math.max(0, (h <= 3 ? 3 : h <= 7 ? 2 : h <= 12 ? 1 : 0) - retry), total = tp + kp + np + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['撃破', k + ' 体', kp], ['NICE 着地', n + ' 回', np], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, x: Z.b.x, y: Z.b.y, lane: Z.b.lane, air: Z.b.air, spd: Z.b.spd, hp: Z.hp, heat: Z.heat, ov: Z.ovT, cross: Z.cross, kills: Z.kills, nice: Z.nice, hits: Z.hits, ckpt: ckpt, near: Math.round(Z.b.x - Z.pack.x), foes: Z.foes.length, obs: Z.obs.length, boss: Z.boss ? Z.boss.hp : (Z.bossDone ? 'done' : '-'), sec: Z.sec } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    jump: function (x) { if (!Z) return; Z.b.x = x; Z.b.y = g(x); Z.camH = Z.b.y; Z.camX = x - BX; Z.pack.x = x - 300; Z.foes = []; Z.obs = []; Z.shots = []; Z.items = []; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < x + 200) Z.ev++; Z.sec = secI(x); },
    debug: { god: false, hurt: function (n) { if (Z) { Z.b.inv = 0; hurt(n, 'check'); } }, z: function () { return Z; }, g: function (x) { return g(x); }, slope: function (x) { return slope(x); }, gap: function (x) { return inGap(x); }, ramp: function (x) { return onRamp(x); }, sec: SEC },
    consts: { LEN: LEN, GOALX: GOALX, CK_X: CK_X, VMAX: VMAX, VTURBO: VTURBO }
  };
})();
