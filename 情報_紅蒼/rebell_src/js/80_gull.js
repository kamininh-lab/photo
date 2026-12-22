// 第4章 第1話（与論港）: カモメに乗って、夜明けの嵐の海を越える横スクロール。R.Gull
//   （入口の形は 73_chase.js の R.Chase と同じ。50_game.js の R.shooterOf が S.shooter === 'gull' で選ぶ）。
//   2026-12-07 の要望:「第4章の第一ステージは、久しぶりに大倉咲が登場する。三宮先生とたまりんは本土に残っている。
//     ステージ1はバルーンファイトのようなカモメにふわふわ乗って、障害物をよけていく横スクロールアクションにしたい。」
//     似せるのは「羽ばたいて、ふわふわ浮く」動きだけ。絵・敵・音・名前は、このゲームのもの。
//   ユーザーの答え（2026-12-07。2 回に分けて聞いた）:
//     ・咲はマンタで並んで飛ぶ（カモメを呼んで二人を乗せ、自分はマンタで横を行き、道案内と回復でたすける。操作はしない）
//     ・与論へのフェリーが帝国の封鎖で止まる → 三ノ宮先生の知らせを持って、マンタで追ってきた咲がカモメを呼ぶ → 海を渡り、与論港に着いたらゴール
//     ・障害物は 4 つとも: 嵐（突風・雷雲・高い波しぶき）/ 帝国の空の部隊（見張りのドローン・張られた網・飛空艇の砲火）/
//       海の岩と船（岩の柱・止められた船の帆柱とクレーン）/ 海の生き物（トビウオの群れ・クジラの潮ふき = 当たると押し上げられる）
//     ・攻撃はなし（よけるだけ）
//     ・終わりは、帝国の大きな飛空艇が追ってくる。砲火をよけながら、嵐の雷雲の下へ誘いこみ、雷で落とす
//     ・一羽ずつ乗る。動かすのは前の一人、もう一人はうしろをついて来る。紅は力強い羽ばたき（大きく上がり、落ちるのも速い）、蒼は軽い羽ばたき（細かく動ける）
//     ・夜明けの嵐（紅い月が残る）→ 嵐をぬけると、朝日の中に与論島の白い浜とサンゴ礁
//     ・2P（たまりんのドローン）は嵐で来られない（このステージは 1 人用。会話でふれる）
//   ここから先は私の解釈: 数字・区間・飛空艇の名前「帝国飛空艦 ジズ」・咲の「光るしずく」（取ると回復）・マンタの背でひと休み（体力が少し戻る）・
//     風の結界（紅蒼交錯。少しのあいだ何も当たらない。攻撃ではない）・かすり・羽根・会話（65_talk.js の yoron / yoron_boss / yoron_end）。
//   操作: 羽ばたく = Space / ↑（押しっぱなしで続けて羽ばたく）/ ← → 前後 / ↓ 急降下 / Q・E 交代 / F 風の結界 / 1 回復薬 / Esc ポーズ。
//     タッチ（90_main.js・template.html の #touch.gull）: 羽ばたく・◀ ▶ ▼・交代・交錯・薬・Ⅱ。
//   ・海にさわると、しぶきを浴びて体力が減り、はね上がる。嵐のあいだは、上の雲にさわると、しびれる。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 空・遠景・海・障害物 / 上の層 = 手前の波・雨・雷・しぶき）。
//     間に、細かい層のカモメと二人・マンタと咲（2 倍の細かさ。紅・蒼・咲の上半身は本編の絵から切り出す）。ほかの絵は、ぜんぶこのファイルの中で作る。
//   2026-12-07 のつづきの要望:「大倉のドット絵を少し小さくしてほしいのと、ステージの作りこみを深くし、嵐の騒然としたステージにして」
//     咲（マンタの背の上半身）は、本編（37_saki.js）の 0.76 倍の大きさ（カモメの上の紅・蒼より、ひとまわり小さく見える）。マンタは波のすぐ上を飛ぶ。
//     嵐の仕掛け（ここも私の解釈）: 横なぐりの雨と雨のカーテン・稲光と遅れて来る雷鳴・うねり（海面が大きく上下する）・
//     海の竜巻（吸いよせる。先が上がったときに、下をくぐる）・漂流物（波に放り上げられる樽と木箱、風で飛んでくる板と帆布）・
//     雷で岩の柱がくずれる・帝国の探照灯と警報（光につかまると、ドローンが来る）・画面にかかるしぶき・逃げまどう海鳥・嵐の曲（gull_storm）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, HZ = 148, SEA = 232, PR = 9;
  var QY = SEA - 46, SAKI_K = 0.76;      // 与論港の岸壁の上の高さ（終わりの会話の窓に、二人がかくれないように高い岸壁）・咲の大きさ（本編の絵に対して）
  var SPD = 1.3, BOSS_SPD = 0.5;      // 画面が流れる速さ（ドット / コマ）。ジズと戦うあいだは、ゆっくり
  var BOSS_X = 10800, GOALX = 12500, CKS = [4800, 8000, BOSS_X], FERRY_X = 24;      // 道のり（コースの x）。CKS = 再開の場所（封鎖線の入口〔2026-12-22 に足した。前半の 100 秒を、毎回やり直さなくてよいように〕・嵐の芯・雷雲の下）
  var SEC = [
    { k: 'dawn', x: 0, name: '嵐の入口' }, { k: 'rocks', x: 2200, name: '岩の海' }, { k: 'block', x: 4800, name: '帝国の封鎖線' },
    { k: 'core', x: 8000, name: '嵐の芯' }, { k: 'boss', x: BOSS_X, name: '雷雲の下で' }
  ];
  // カモメの飛び方。g = 重さ、flap = 1 回の羽ばたきで上がる力、up = 上がる速さの上限、fall = 落ちる速さの上限、ax・mx = 前後の動き、
  //   cd = 羽ばたきの間（連打）、hold = 押しっぱなしのときの羽ばたきの間。紅 = 力強い（大きく上がり、落ちるのも速い）、蒼 = 軽い（細かく動ける）
  var BIRD = {
    kurenai: { g: 0.1, flap: 2.3, up: 3.1, fall: 2.3, ax: 0.085, mx: 1.25, drag: 0.9, cd: 7, hold: 15 },
    aoi: { g: 0.06, flap: 1.3, up: 2.1, fall: 1.45, ax: 0.15, mx: 1.85, drag: 0.86, cd: 3, hold: 8 }
  };
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff' }, NAME = { kurenai: '紅', aoi: '蒼', saki: '大倉' };
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['羽ばたく（長押しで続けて）', 'Space / ↑', '羽ばたく', 'A / スティック ↑'], ['前へ / 後ろへ', '→ / ←', '▶ / ◀', 'スティック → / ←'], ['急降下', '↓', '▼', 'スティック ↓'], ['交代（前とうしろ）', 'Q / E', '交代', 'LB / RB'], ['風の結界', 'F', '交錯', 'Y'], ['回復薬', '1', '薬', '十字 ↑'], ['マンタの背に降りる', 'ひと休み']];
  var Z = null, built = false, rng = Math.random, seedN = null, ckpt = 0, bossTalkSeen = false;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, GULL = null, MANTA = null, SAKI = null, FERRY = null, SPR = {};
  var SAKI_IMG = null; if (window.REBELL_SAKI && window.REBELL_SAKI.img) { SAKI_IMG = new Image(); SAKI_IMG.src = window.REBELL_SAKI.img; }

  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function mix(c1, c2, t) {      // 2 つの色（#rrggbb）のあいだ
    var a = [1, 3, 5].map(function (i) { return parseInt(c1.slice(i, i + 2), 16); }), b = [1, 3, 5].map(function (i) { return parseInt(c2.slice(i, i + 2), 16); });
    return '#' + a.map(function (v, i) { var c = Math.round(lerp(v, b[i], clamp(t, 0, 1))); return (c < 16 ? '0' : '') + c.toString(16); }).join('');
  }
  function secI(x) { var n = 0; for (var i = 0; i < SEC.length; i++) if (x >= SEC[i].x) n = i; return n; }
  function K(kb, tc) { return I.touchOn ? tc : kb; }      // キーボードとタッチで、言い方を変える

  // ================================================================ 台本（コースの x に置くもの）
  var SCRIPT = [], FEATHERS = 0;
  function put(kind, x, o) { var e = { kind: kind, x: x }; for (var k in (o || {})) e[k] = o[k]; SCRIPT.push(e); if (kind === 'feather') FEATHERS++; }
  function fe(x, y) { put('feather', x, { y: y }); }
  function arc(x, y, n, dx, dy) { for (var i = 0; i < n; i++) fe(x + i * dx, Math.round(y + Math.sin(n > 1 ? i / (n - 1) * PI : 0) * dy)); }
  (function course() {
    // ---- 嵐の入口（止まったフェリーの先）: 羽ばたきに慣れる。海にさわらない。最初の岩と、向かい風・下向きの風。
    //      近い稲光・逃げまどう海鳥・波に放り上げられる樽。この区間の終わりの岩の柱には、雷が落ちて上がくずれる
    arc(330, 160, 3, 26, -20); arc(540, 196, 4, 22, -34);
    put('rock', 660, { top: 176, w: 26 }); fe(660, 148);
    put('birds', 700, {}); put('flash', 820, {});
    put('rock', 880, { top: 150, w: 30 });
    put('gust', 1020, { L: 320, vx: -0.7, vy: 0, say: ['saki', '向かい風です！　羽ばたきで、こらえてください！'] });
    arc(1080, 120, 4, 24, -12);
    put('toss', 1200, { n: 2 });
    put('rock', 1320, { top: 186, w: 24 }); put('rock', 1420, { top: 132, w: 30 }); fe(1420, 104);
    put('fish', 1600, { n: 3 });
    put('gust', 1780, { L: 260, vx: 0, vy: 0.7, say: ['saki', '下向きの風です！　しっかり羽ばたいて！'] });
    arc(1820, 150, 3, 24, -16);
    put('rock', 2020, { top: 120, w: 34, zap: true }); fe(2020, 92);
    // ---- 岩の海: 岩の柱・岩のアーチ（穴をくぐれる）・トビウオ・クジラの潮ふき・大波。うねりが出てくる。風で飛んでくる板・つづけて来る大波（三角波）
    put('arch', 2360, { top: 74, gy: 138, gh: 50, w: 44 }); fe(2360, 163);
    put('whale', 2580, {});
    put('toss', 2700, { n: 3 });
    put('rock', 2780, { top: 110, w: 30 }); put('rock', 2860, { top: 164, w: 26 }); fe(2820, 84);
    put('fish', 3000, { n: 4 });
    put('gust', 3060, { L: 240, vx: -0.6, vy: 0 }); put('fly', 3120, { ys: [96, 150] });
    put('arch', 3220, { top: 62, gy: 116, gh: 48, w: 48 }); fe(3220, 140);
    put('wave', 3420, {});
    put('rock', 3580, { top: 94, w: 36 }); put('whale', 3680, {}); put('rock', 3820, { top: 100, w: 32 });
    arc(3660, 120, 4, 20, -50);
    put('rogue', 3900, {}); put('wave', 3900, {}); put('wave', 3985, {});
    put('fish', 4060, { n: 5 }); put('gust', 4100, { L: 300, vx: -0.8, vy: -0.25 });
    put('arch', 4290, { top: 54, gy: 148, gh: 44, w: 50 }); fe(4290, 170);
    put('rock', 4460, { top: 172, w: 24 }); put('birds', 4480, {});
    put('wave', 4600, {}); put('fish', 4720, { n: 3 }); fe(4620, 120); fe(4660, 110);
    // ---- 帝国の封鎖線: 止められた船（帆柱・クレーンの揺れるフック）・見張りのドローン・張られた網・小さな飛空艇の砲火。
    //      3 隻の船には探照灯（光につかまると警報が鳴り、ドローンが 2 機来る）。船から飛ばされた帆布
    put('ship', 4980, { masts: [[-26, 96], [28, 116]], light: true });
    put('drone', 5130, { y: 84, amp: 20 });
    put('ship', 5330, { masts: [[30, 120]], crane: { dx: -14, top: 78, L: 64, len: 58, ph: 0 } }); fe(5300, 60);
    put('net', 5540, { y0: 150, y1: 240 }); fe(5540, 118);
    put('net', 5680, { y0: 20, y1: 104 }); fe(5680, 130);
    put('airship', 5780, { shots: 6 });
    put('ship', 6020, { masts: [[-30, 84], [20, 104]], light: true });
    put('drone', 6170, { y: 126, amp: 26 }); put('fly', 6280, { ys: [118] });
    put('ship', 6400, { masts: [], crane: { dx: 10, top: 64, L: 74, len: 76, ph: 1.6 } }); fe(6380, 44);
    put('net', 6580, { y0: 20, y1: 116, move: 26 });
    put('drone', 6780, { y: 64, amp: 18 }); put('drone', 6840, { y: 156, amp: 18 });
    put('ship', 6980, { masts: [[0, 72]], light: true }); fe(6980, 52);
    put('net', 7140, { y0: 136, y1: 240 }); put('airship', 7170, { shots: 6 });
    put('ship', 7400, { masts: [[34, 100]], crane: { dx: -20, top: 54, L: 82, len: 88, ph: 0.4 } });
    put('drone', 7620, { y: 96, amp: 40 });
    put('net', 7840, { y0: 20, y1: 96 }); put('net', 7840, { y0: 172, y1: 240 }); fe(7840, 134);
    // ---- 嵐の芯: 雷雲（光ってから落ちる）・大波・強い風・トビウオ。上の雲が低い。大きなうねり・海の竜巻 2 つ・風で飛ぶ板・放り上げられる樽
    put('cloud', 8160, { ph: 40 }); put('rock', 8330, { top: 152, w: 28 }); put('cloud', 8460, { ph: 150 }); fe(8330, 124);
    put('twist', 8800, {});
    put('wave', 9060, {}); put('fish', 9150, { n: 4 });
    put('cloud', 9240, { ph: 90 }); put('gust', 9320, { L: 300, vx: -0.4, vy: 0.6, say: ['saki', '強い風……！　海へ押されます、上へ！'] }); put('fly', 9400, { ys: [84, 150, 118] });
    put('whale', 9540, {}); put('cloud', 9650, { ph: 200 }); put('rock', 9780, { top: 118, w: 30 }); arc(9520, 110, 3, 20, -30);
    put('twist', 10180, {});
    put('cloud', 10360, { ph: 60 }); put('arch', 10560, { top: 76, gy: 130, gh: 48, w: 46 }); fe(10560, 154);
    put('gust', 10600, { L: 180, vx: -0.8, vy: 0 }); put('toss', 10640, { n: 3 }); put('cloud', 10660, { ph: 170 });
    // ---- 朝の与論（ジズを落としたあと）: 晴れた海。サンゴ礁の上を、港まで。クジラがあいさつに来る。白いカモメの群れ。
    //      BOSS_X + 560 より先に置く（ジズとの戦いが終わってから、画面の右の外で出てくるように）
    arc(BOSS_X + 560, 140, 5, 24, -40); put('birds', BOSS_X + 600, { calm: true });
    put('whale', BOSS_X + 820, { friend: true });
    arc(BOSS_X + 1000, 110, 6, 22, -30); arc(BOSS_X + 1230, 172, 5, 22, -40); arc(BOSS_X + 1440, 120, 6, 20, -24);
    put('port', GOALX, {});
    SCRIPT.sort(function (a, b) { return a.x - b.x; });
  })();

  // ================================================================ 状態
  function newZ() {
    var who = G.pl && G.pl.who === 'aoi' ? 'aoi' : 'kurenai';
    return {
      t: 0, idleT: 0, state: 'ready', paused: false, ev: 0, cx: 0, camX: 0, camV: 0, sec: 0, tev: {},
      p: { sx: FERRY_X + 280, y: SEA - 100, vx: 0, vy: 0, who: who, fcd: 0, hold: 0, flapT: 0, inv: 0, hurtT: 0, rest: false, restT: 0, stunT: 0, spinT: 0, dive: false, swT: 0, swFrom: null, dead: false, splashed: false },
      trail: [], hp: 100, cross: 0, shieldT: 0, feathers: 0, graze: 0, hits: 0, score: 0, shown: 0, seaBy: { kurenai: 0, aoi: 0 },
      obs: [], items: [], shots: [], flak: [], bolts: [], gusts: [], fx: [], pops: [], drops: [], birds: [], rumble: [],
      speech: null, speechCd: 0, sayQ: [], banner: null, flash: 0, shake: 0, sh: 0, lit: 0, bigLit: 0, litT: 140, farBolt: null,
      storm: 0.55, day: 0.08, swA: 0.15, wind: -3, rainX: 0, rainY: 0, alarm: 0, alarmN: 0, chatT: 700, chatN: 0,
      manta: { sx: FERRY_X + 334, y: SEA + 20, sub: 1, wing: 0, healT: 1100, vis: 0, lift: 18 },
      boss: null, bossDone: false, bossT0: 0, bossTime: 0, bclouds: null, clearT: 0, port: null, endT: 0, overT: 0, cdT: 0, tut: 0, said: {}, hintT: 0, land: 0, landT: 0
    };
  }
  function say(who, text, dur, force) {
    var s = { who: who, text: text, t: dur || 90 };
    if (Z.speech && force) { if (Z.sayQ.length < 3) Z.sayQ.push(s); return; }
    if (!force && (Z.speechCd > 0 || Z.speech)) return;
    Z.speech = s; Z.speechCd = s.t + 40;
  }
  function first(key, who, text, dur) { if (Z.said[key]) return; Z.said[key] = true; say(who, text, dur || 110, true); }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 44, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 120, T: t || 120 }; }
  function amp() { return 1.5 + Z.storm * 5; }
  // うねり（嵐の大きな上下。swA = 0〜1、嵐の芯で 1 = 海面が ±10 ドットほど上下する）
  function swell(wx) { return Z.swA > 0.01 ? Z.swA * (Math.sin(wx / 160 - Z.t * 0.016) * 7 + Math.sin(wx / 83 + Z.t * 0.011) * 3) : 0; }
  function seaAt(wx) { var A = amp(); return SEA + Math.sin(wx / 29 + Z.t * 0.05) * A * 0.6 + Math.sin(wx / 71 - Z.t * 0.03) * A * 0.5 + swell(wx); }
  // 画面にかかるしぶき（画面の位置。ゆっくり下へ流れて消える）
  function wet(n) { for (var i = 0; i < n && Z.drops.length < 40; i++) Z.drops.push({ x: 10 + rng() * (W - 20), y: 8 + rng() * (H * 0.75), r: 1.5 + rng() * 3, t: 0, T: 70 + (rng() * 80 | 0), vy: 0.04 + rng() * 0.16 }); }
  // 逃げまどう海鳥（遠く。嵐では右から左へ流される。朝は白いカモメが、のんびり左から）
  function flock(calm) {
    var y = 26 + rng() * 70, n = 4 + (rng() * 4 | 0);
    for (var i = 0; i < n; i++) Z.birds.push({ x: calm ? -16 - i * 11 : W + 16 + i * 10 + rng() * 8, y: y + (rng() - 0.5) * 16 + i * 2, vx: calm ? 0.45 + rng() * 0.2 : -2.4 - rng() * 1.3, vy: calm ? 0 : (rng() - 0.5) * 0.5, ph: rng() * 6, calm: calm });
  }
  // 稲光（big = 近い雷: 画面じゅうが白く光り、すぐに雷鳴。遠い雷は、少し遅れて低く鳴る）
  function lightning(big) {
    Z.lit = big ? 1 : 0.7; if (big) Z.bigLit = 1;
    Z.farBolt = { x: 30 + rng() * 420, t: 0, s: (rng() * 9999) | 0, big: big };
    Z.rumble.push({ t: big ? 4 + (rng() * 10 | 0) : 30 + (rng() * 50 | 0), big: big });
  }
  function skyEvents() {      // 嵐のあいだの稲光（ゲームのあいだも、会話のあいだも）
    if (Z.storm > 0.5 && --Z.litT <= 0) {
      var core = Z.storm > 0.9;
      Z.litT = (core ? 70 : 130) + (rng() * (core ? 150 : 260) | 0);
      lightning(rng() < (core ? 0.4 : 0.22));
    }
    if (Z.farBolt && ++Z.farBolt.t > (Z.farBolt.big ? 18 : 14)) Z.farBolt = null;
    for (var q = Z.rumble.length - 1; q >= 0; q--) if (--Z.rumble[q].t <= 0) { R.snd(Z.rumble[q].big ? 'thunder' : 'rumble'); Z.rumble.splice(q, 1); }
    if (Z.bigLit > 0) Z.bigLit = Math.max(0, Z.bigLit - 0.07);
    Z.birds.forEach(function (b) { b.x += b.vx; b.y += b.vy + (b.calm ? Math.sin(Z.t * 0.05 + b.ph) * 0.15 : Math.sin(Z.t * 0.3 + b.ph) * 0.5); });
    Z.birds = Z.birds.filter(function (b) { return b.x > -30 && b.x < W + 60; });
    Z.drops.forEach(function (d) { d.t++; d.y += d.vy; }); Z.drops = Z.drops.filter(function (d) { return d.t < d.T; });
  }
  function ceil() { return 16 + 18 * clamp((Z.storm - 0.72) / 0.28, 0, 1); }      // 上の雲のふち（嵐の芯では低い）
  function pwx() { return Z.camX + Z.p.sx; }
  // 当たり: カモメの体と、乗っている子の胸までを、横 9・縦 7.8 ドットの楕円とみなす（中心は体の 6 ドット上。縦は 1.15 倍して円にする）。頭の先は、当たりに入れない
  var HY = 6, HK = 1.15;
  function dRect(x0, y0, x1, y1) { var px = pwx(), py = Z.p.y - HY, qx = clamp(px, x0, x1), qy = clamp(py, y0, y1), dx = px - qx, dy = (py - qy) * HK; return Math.sqrt(dx * dx + dy * dy); }
  function dCirc(x, y, r) { var dx = pwx() - x, dy = (Z.p.y - HY - y) * HK; return Math.max(0, Math.sqrt(dx * dx + dy * dy) - r); }
  // 当たったら hurt。すれすれ（PR + 9 の内）まで近づいて、当たらずに離れたら「かすり」
  function touch(o, d, dmg, why) {
    if (Z.state !== 'play' || Z.p.dead) return false;
    if (d < PR) { o.hitMe = true; return hurt(dmg, why); }
    if (d < PR + 9) o.near = true;
    else if (o.near && !o.hitMe && !o.grazed && d > PR + 14 && Z.p.inv <= 0) { o.grazed = true; graze(); }
    return false;
  }
  function graze() {
    var P = Z.p; Z.graze++; Z.cross = Math.min(100, Z.cross + 5); Z.score += 50;
    pop(pwx(), P.y - 16, 'かすり', '#bff6ff'); R.snd('graze');
    if (Z.graze === 1) say(P.who, P.who === 'kurenai' ? 'へへっ、すれすれ！' : 'ふふっ。……すれすれ。', 60);
  }
  function hurt(dmg, why) {
    var P = Z.p;
    if (P.inv > 0 || Z.shieldT > 0 || Z.state !== 'play' || P.dead || R.Gull.debug.god) return false;
    dmg = R.Ease.dmg(dmg); Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; P.inv = 80; P.hurtT = 34; Z.shake = 6; Z.flash = 0.28; R.snd('hurt');
    if (why === 'zap') P.vy = Math.max(P.vy, 1.4);      // 上の雲にさわった: 下へはじかれる
    else if (why !== 'sea') { P.vx = -1.4; P.vy = Math.min(P.vy, 0) - 0.6; }
    if (P.rest) P.rest = false;
    fxBurst(pwx(), P.y - 2, '#ffd36a', 10); fxFeather(pwx(), P.y, 3);
    if (Z.hp <= 0) { lose(); return true; }
    if (Z.hp < 40 && Z.manta.healT > 240 && !Z.items.some(function (q) { return q.k === 'drop'; })) Z.manta.healT = 60;      // 体力が少ないと、咲がすぐにしずくを送る
    if (Z.hp < 40) say('saki', 'しずくを送ります！　受け取ってください！', 90);
    else if (why === 'rock' || why === 'ship') say(P.who, P.who === 'kurenai' ? 'いったぁ……！　まだまだ！' : 'っ……！　だいじょうぶ、まだ飛べる。', 70);
    else if (why === 'bolt') say(P.who === 'kurenai' ? 'aoi' : 'kurenai', P.who === 'kurenai' ? '紅……！　雷の下から、はなれて！' : '蒼っ！　光ったら、すぐ逃げて！', 80);
    else if (why === 'net') say(P.who, P.who === 'kurenai' ? 'わわっ、からまった！　しびれるー！' : '網……！　うごけない……。', 70);
    else if (why === 'debris') say(P.who, P.who === 'kurenai' ? 'いたっ！　なにか当たったー！' : 'っ……！　木切れ……？', 70);
    else if (why === 'twist') say('saki', '竜巻から、はなれて！　吸いこまれます！', 90);
    return true;
  }
  function lose() {
    var P = Z.p; Z.state = 'over'; Z.overT = 130; P.dead = true; P.vy = -1.6; P.rest = false;
    say(P.who === 'kurenai' ? 'aoi' : 'kurenai', P.who === 'kurenai' ? '紅っ……！' : '蒼……！', 100, true);
    Z.shots = []; Z.flak = [];
  }

  // ================================================================ 置くもの
  function wxOf(cx) { return Z.camX + (cx - Z.cx); }
  function spawnFrom(e) {
    var x = wxOf(e.x), i;
    switch (e.kind) {
      case 'feather': Z.items.push({ k: 'feather', x: x, y: e.y, t: (rng() * 60) | 0 }); break;
      case 'rock': Z.obs.push({ k: 'rock', x: x, top: e.top, w: e.w, seed: e.x | 0, t: 0, zap: !!e.zap }); first('rock', 'saki', '岩の柱です！　上を越えるか、すき間を通って！'); break;
      case 'arch': Z.obs.push({ k: 'arch', x: x, top: e.top, gy: e.gy, gh: e.gh, w: e.w, seed: e.x | 0, t: 0 }); first('arch', 'aoi', '岩のアーチ……。まん中の穴、くぐれそう。'); break;
      case 'ship':
        Z.obs.push({ k: 'ship', x: x, masts: e.masts, crane: e.crane || null, seed: e.x | 0, t: 0, bob: 0, light: e.light ? { ang: -PI / 2, ph: rng() * 6, lock: 0, red: 0, cd: 0 } : null });
        first('ship', 'aoi', '止められた船……。帆柱とクレーンに、気をつけて。'); if (e.crane) first('crane', 'kurenai', 'フックが揺れてる！　タイミングを見て！');
        if (e.light) first('light', 'saki', '探照灯です！　光につかまると、見つかってしまいます！', 120);
        break;
      case 'toss':      // 波に放り上げられる樽と木箱（波紋の予告のあと）
        for (i = 0; i < e.n; i++) Z.obs.push({ k: 'deb', mode: 'toss', kind: i % 2 ? 'crate' : 'barrel', x: Z.camX + 350 + i * 44 + rng() * 12, y: SEA + 6, vx: 0, vy: 0, rot: rng() * 6, vr: 0, t: -(40 + i * 22) });
        first('toss', 'saki', '波が、樽や木箱を放り上げています！　気をつけて！', 110); break;
      case 'fly':       // 風で飛んでくる板と帆布（右のふちに「！」の予告）
        (e.ys || [120]).forEach(function (yy, j) { Z.obs.push({ k: 'deb', mode: 'fly', kind: j % 2 ? 'tarp' : 'plank', x: Z.camX + W + 26, y: yy, vx: -2.2 - rng() * 0.5, vy: 0, rot: rng() * 6, vr: 0.12 + rng() * 0.1, t: -(50 + j * 34) }); });
        first('fly', 'kurenai', '右から、なにか飛んでくるー！', 90); break;
      case 'twist': Z.obs.push({ k: 'twist', x: x, t: 0, ph: rng() * 6 }); R.snd('twister'); first('twist', 'saki', '海の竜巻です！　先が上がったら、下をくぐってください！', 130); break;
      case 'flash': lightning(true); first('bigLit', 'kurenai', 'ひゃっ！　今の雷、近い……！', 90); break;
      case 'birds': flock(!!e.calm); if (!e.calm) first('birds', 'aoi', '鳥たちも、嵐から逃げてる……。', 90); break;
      case 'rogue': first('rogue', 'aoi', '波が、つづけて来る……！　高く飛んで。', 100); break;
      case 'drone': Z.obs.push({ k: 'drone', x: x, by: e.y, y: e.y, amp: e.amp || 20, ph: rng() * 6, ang: PI / 2, lock: 0, cd: 0, t: 0 }); first('drone', 'saki', '見張りのドローンです！　光に入ると、撃ってきます！'); break;
      case 'net': Z.obs.push({ k: 'net', x: x, y0: e.y0, y1: e.y1, move: e.move || 0, oy: 0, ph: rng() * 6, t: 0 }); first('net', 'aoi', '網……ビリビリしてる。すき間をくぐろう。'); break;
      case 'airship': Z.obs.push({ k: 'air', x: x + 30, y: 46, shots: e.shots || 6, cd: 70, t: 0 }); first('air', 'kurenai', '飛空艇！　赤い印から、はなれて！'); break;
      case 'fish': for (i = 0; i < e.n; i++) Z.obs.push({ k: 'fish', x: Z.camX + 372 + i * 17 + rng() * 10, y: SEA + 4, vx: 0, vy: 0, t: -(26 + i * 12), leap: false }); first('fish', 'saki', 'トビウオの群れです！　波の跳ねる所に、気をつけて！'); break;
      case 'whale': Z.obs.push({ k: 'whale', x: x, t: 0, wait: true, friend: !!e.friend, top: null }); break;      // wait = 画面に入るまで、海の中で待つ
      case 'wave': Z.obs.push({ k: 'wave', x: x, t: 0, wait: true, top: null }); break;
      case 'gust': Z.gusts.push({ x0: x, x1: x + e.L, vx: e.vx, vy: e.vy }); if (e.say) say(e.say[0], e.say[1], 100, true); break;
      case 'cloud': Z.obs.push({ k: 'cloud', x: x, y: 24 + rng() * 10, w: 30 + rng() * 8, t: e.ph || 0, cyc: 300, ch: 0, seed: e.x | 0 }); first('cloud', 'saki', '雷雲が光ったら、その下から、はなれてください！'); break;
      case 'port': Z.port = { x: x }; break;
    }
  }
  function gustAt(wx) { for (var i = 0; i < Z.gusts.length; i++) { var q = Z.gusts[i]; if (wx >= q.x0 && wx <= q.x1) return q; } return null; }
  function angDiff(a, b) { var d = a - b; while (d > PI) d -= 2 * PI; while (d < -PI) d += 2 * PI; return d; }
  function aimShot(x, y, sp, r) {      // 二人をねらって撃つ（画面に対して、その向きに sp の速さ。画面が流れるぶんを足す）
    var a = Math.atan2(Z.p.y - y, pwx() - x);
    Z.shots.push({ x: x, y: y, vx: Math.cos(a) * sp + Z.camV, vy: Math.sin(a) * sp, r: r || 3, t: 0 });
    R.snd('enemy_shot');
  }
  function hook(o) {      // クレーンのフックの位置（振り子）: [フックの x, y, 吊り元の x, y]
    var c = o.crane, px = o.x + c.dx - c.L + 4, py = c.top + 3 + (o.bob || 0), a = Math.sin(Z.t * 0.032 + c.ph) * 0.75;
    return [px + Math.sin(a) * c.len, py + Math.cos(a) * c.len, px, py];
  }
  function updObs() {
    var P = Z.p, i, o, d;
    for (i = 0; i < Z.obs.length; i++) {
      o = Z.obs[i]; o.t++;
      switch (o.k) {
        case 'rock':
          if (o.zap && !o.zapped && o.x - Z.camX < 340 && Z.state === 'play') crumble(o);
          touch(o, dRect(o.x - o.w / 2, o.top + 3, o.x + o.w / 2, H), 10, 'rock'); break;
        case 'arch': touch(o, Math.min(dRect(o.x - o.w / 2, o.top + 3, o.x + o.w / 2, o.gy), dRect(o.x - o.w / 2, o.gy + o.gh, o.x + o.w / 2, H)), 10, 'rock'); break;
        case 'ship':      // 船は、うねりで上下する（bob）
          o.bob = (seaAt(o.x) - SEA) * 0.85; var b = o.bob, dk = SEA - 12 + b;
          d = Math.min(dRect(o.x - 50, dk, o.x + 50, H), dRect(o.x - 12, SEA - 30 + b, o.x + 18, dk));
          o.masts.forEach(function (m) { var mx = o.x + m[0], my = m[1] + b; d = Math.min(d, dRect(mx - 2, my, mx + 2, dk), dRect(mx - 16, my + 8, mx + 16, my + 11), dRect(mx - 11, my + 26, mx + 11, my + 29)); });
          if (o.crane) { var c = o.crane, cx = o.x + c.dx, hk = hook(o), ct = c.top + b; d = Math.min(d, dRect(cx - 3, ct, cx + 3, dk), dRect(cx - c.L, ct - 2, cx + 4, ct + 3), dCirc(hk[0], hk[1], 5)); }
          touch(o, d, 10, 'ship');
          if (o.light) updLight(o);
          break;
        case 'deb': updDeb(o); break;
        case 'chunk': updChunk(o); break;
        case 'twist': updTwist(o); break;
        case 'drone': updDrone(o); break;
        case 'net':
          o.oy = o.move ? Math.sin(o.t * 0.025 + o.ph) * o.move : 0;
          if (touch(o, dRect(o.x - 4, o.y0 + o.oy, o.x + 4, o.y1 + o.oy), 10, 'net')) { P.stunT = 26; R.snd('zap'); fxBurst(pwx(), P.y, '#bff6ff', 10); }
          break;
        case 'air': updAir(o); break;
        case 'fish': updFish(o); break;
        case 'whale': updWhale(o); break;
        case 'wave': updWave(o); break;
        case 'cloud': updCloud(o); break;
      }
      if (o.x < Z.camX - 170) o.gone = true;
    }
    Z.obs = Z.obs.filter(function (q) { return !q.gone; });
    Z.gusts = Z.gusts.filter(function (q) { return q.x1 > Z.camX - 20; });
  }
  // 雷が岩の柱に落ちて、上がくずれる（かけらが海へ落ちる。かけらにも当たる）
  function crumble(o) {
    o.zapped = true; var top = o.top, pts = [], y = 8, xx = o.x, k;
    while (y < top) { pts.push([xx, y]); y += 8 + rng() * 10; xx = o.x + (rng() - 0.5) * 14; }
    pts.push([o.x, top]); Z.bolts.push({ pts: pts, t: 0, T: 24 });
    Z.flash = Math.max(Z.flash, 0.55); Z.shake = Math.max(Z.shake, 9); Z.lit = 1; Z.bigLit = 1; R.snd('thunder'); R.snd('crash');
    for (k = 0; k < 5; k++) Z.obs.push({ k: 'chunk', x: o.x + (k - 2) * o.w / 5, y: top + 4 + rng() * 10, vx: (k - 2) * 0.32 - 0.25, vy: -1.6 - rng() * 1.2, r: 3 + rng() * 2.5, rot: rng() * 6, vr: (rng() - 0.5) * 0.3, t: 0 });
    fxBurst(o.x, top, '#fff0b0', 14); o.top = top + 38;
    for (k = 0; k < 4; k++) fxSmoke(o.x + (rng() - 0.5) * o.w, o.top - 2);
    first('crumble', 'aoi', '雷が、岩に……！　かけらが落ちてくる！', 100);
  }
  function updChunk(o) {
    o.vy += 0.09; o.x += o.vx; o.y += o.vy; o.rot += o.vr;
    var sy = seaAt(o.x); if (o.y > sy) { o.gone = true; fxSplash(o.x, sy, 8, true); return; }
    touch(o, dCirc(o.x, o.y, o.r), 8, 'rock');
  }
  // 漂流物: 'toss' = 波に放り上げられる樽・木箱（波紋の予告のあと、弧をえがいて海へ）/ 'fly' = 風で飛んでくる板・帆布（右のふちに「！」の予告）
  function updDeb(o) {
    if (o.t < 0) { if (o.mode === 'fly') o.x = Z.camX + W + 26; return; }
    if (o.mode === 'toss') {
      if (!o.up) { o.up = true; o.vx = -0.5 - rng() * 0.5; o.vy = -3.3 - rng() * 0.9; o.vr = (rng() - 0.5) * 0.3; fxSplash(o.x, seaAt(o.x), 8, true); R.snd('splash'); }
      o.vy += 0.075;
    } else { if (o.t === 0) R.snd('whoosh'); o.vy = Math.sin(o.t * 0.09 + o.rot) * 0.5; }
    o.x += o.vx; o.y += o.vy; o.rot += o.vr;
    if (o.mode === 'toss' && o.vy > 0 && o.y > seaAt(o.x) + 4) { o.gone = true; fxSplash(o.x, seaAt(o.x), 6, false); return; }
    if (touch(o, dCirc(o.x, o.y, o.mode === 'fly' ? 6 : 5), 8, 'debris')) { o.gone = true; fxBurst(o.x, o.y, '#c8a070', 10); R.snd('crash'); }
  }
  // 海の竜巻: 雲から海へ立つ渦。ゆっくり左へ動き、まわりの二人を吸いよせる（近いほど強く、上へも持ち上げる）。
  //   先（下の端）は、上がったり下がったりする。上がっているあいだは、先と海のあいだを、くぐれる。渦にふれると、はじき飛ばされる
  function twTop() { return ceil() + 6; }
  function twTip(o) { var lift = 0.5 - 0.5 * Math.cos(2 * PI * (o.t - 90) / 260); return seaAt(o.x) - 2 - lift * 76; }
  function twHalf(o, y) { var top = twTop(), bot = seaAt(o.x); return lerp(25, 7, clamp((y - top) / (bot - top), 0, 1)); }
  function twCx(o, y) { return o.x + Math.sin(y * 0.045 - Z.t * 0.07 + o.ph) * 4; }
  function updTwist(o) {
    var P = Z.p; o.x -= 0.22;
    var sx = o.x - Z.camX, on = sx > -40 && sx < W + 40;
    if (on && o.t % 70 === 1) R.snd('twister');
    if (rng() < 0.5) fxSplash(o.x + (rng() - 0.5) * 30, seaAt(o.x), 1, true);
    if (Z.state !== 'play' || P.dead) return;
    var py = P.y - HY, dx = twCx(o, py) - pwx(), adx = Math.abs(dx), tip = twTip(o);
    if (adx < 110 && Z.shieldT <= 0) { var k = 1 - adx / 110; P.vx += (dx > 0 ? 1 : -1) * 0.05 * k; P.vy -= 0.035 * k; if (adx < 50 && rng() < 0.05) wet(1); }
    var d = py <= tip + 4 ? Math.max(0, adx - twHalf(o, py) * 0.6) : 99;
    if (touch(o, d, 10, 'twist')) { P.vx = dx > 0 ? -2.4 : 2.0; P.vy = -2.4; P.spinT = 34; }
  }
  // 探照灯（船の艦橋の上）: 空をゆっくりなでる。光の中に 0.4 秒いると、警報（サイレン）が鳴り、ドローンが 2 機、右から来る
  function lightSrc(o) { return [o.x + 3, SEA - 34 + (o.bob || 0)]; }
  function updLight(o) {
    var L = o.light, P = Z.p, s = lightSrc(o);
    if (L.cd > 0) L.cd--;
    if (L.red > 0) { L.red--; L.ang += clamp(angDiff(Math.atan2(P.y - HY - s[1], pwx() - s[0]), L.ang), -0.02, 0.02); }      // 見つけたあとは、しばらく二人を追う
    else L.ang = -PI / 2 + Math.sin(o.t * 0.012 + L.ph) * 0.95;
    if (Z.state !== 'play' || P.dead || Z.shieldT > 0 || L.cd > 0) { L.lock = Math.max(0, L.lock - 2); return; }
    var dx = pwx() - s[0], dy = P.y - HY - s[1], inB = Math.sqrt(dx * dx + dy * dy) < 330 && Math.abs(angDiff(Math.atan2(dy, dx), L.ang)) < 0.085;
    if (inB) { if (L.lock === 0) R.snd('lock'); if (++L.lock >= 26) { L.lock = 0; L.red = 110; L.cd = 260; alarm(); } }
    else L.lock = Math.max(0, L.lock - 2);
  }
  function alarm() {
    var P = Z.p; Z.alarm = 260; Z.alarmN++; R.snd('siren'); Z.shake = Math.max(Z.shake, 3);
    for (var k = 0; k < 2; k++) Z.obs.push({ k: 'drone', x: Z.camX + W + 18 + k * 26, by: clamp(P.y + (k ? 40 : -36), 50, 200), y: 0, amp: 14, ph: rng() * 6, ang: PI / 2, lock: 0, cd: 40, t: 0, rush: 70 });
    if (Z.alarmN === 1) say('saki', '見つかりました！　ドローンが来ます、気をつけて！', 110, true);
    else say(P.who, P.who === 'kurenai' ? 'わわっ、また見つかった！　ごめーん！' : '……見つかった。光から、はなれる。', 90, true);
  }
  // 見張りのドローン: 上下にただよい、下うしろへ光を振る。光の中に 0.5 秒いると、撃ってくる。警報で来たもの（rush）は、右から急いで入ってくる
  function updDrone(o) {
    var P = Z.p;
    if (o.rush > 0) { o.rush--; o.x += Z.camV - 1.3 * (o.rush / 70); }
    o.x -= 0.25; o.y = o.by + Math.sin(o.t * 0.03 + o.ph) * o.amp;
    o.ang = PI / 2 + 0.5 + Math.sin(o.t * 0.022 + o.ph) * 0.4;
    touch(o, dCirc(o.x, o.y, 6), 8, 'drone');
    var dx = pwx() - o.x, dy = P.y - o.y, dist = Math.sqrt(dx * dx + dy * dy);
    var inBeam = dist < 140 && Math.abs(angDiff(Math.atan2(dy, dx), o.ang)) < 0.3 && Z.state === 'play' && !P.dead && Z.shieldT <= 0;
    if (o.cd > 0) o.cd--;
    if (inBeam && o.cd <= 0) {
      if (o.lock === 0) R.snd('lock');
      if (++o.lock >= 32) { aimShot(o.x, o.y + 4, 2.0, 3); o.lock = 0; o.cd = 80; first('beam', 'kurenai', 'うわっ、撃ってきた！　光から出なきゃ！', 90); }
    } else o.lock = Math.max(0, o.lock - 2);
  }
  // 小さな飛空艇: 画面の右上にとどまって、二人のいる所へ砲火（赤い印のあとで破裂）。撃ち終えたら上へ去る
  function updAir(o) {
    var P = Z.p, sx = o.x - Z.camX;
    if (o.shots > 0) { o.x += Z.camV + (sx > 400 ? -1.4 : -0.1); o.y = 46 + Math.sin(o.t * 0.02) * 6; }      // 右から入ってきて、画面の右上にとどまる
    else { o.x += Z.camV + 0.3; o.y -= 0.5; if (o.y < -30) o.gone = true; }
    touch(o, dRect(o.x - 28, o.y - 9, o.x + 28, o.y + 9), 10, 'air');
    if (o.shots > 0 && sx < W - 30 && sx > 60 && --o.cd <= 0 && Z.state === 'play') {
      o.cd = 100; o.shots--;
      Z.flak.push({ sx: clamp(P.sx + P.vx * 28, 20, 450), y: clamp(P.y + P.vy * 16, 30, 222), t: 0, T: 56 }); R.snd('enemy_shot');
    }
  }
  // トビウオ: 波紋（予告）のあと、海から跳び出して、弧をえがいて左へ
  function updFish(o) {
    if (o.t < 0) return;
    if (!o.leap) { o.leap = true; o.y = seaAt(o.x) + 4; o.vx = -1.0 - rng() * 0.6; o.vy = -3.9 - rng() * 0.9; fxSplash(o.x, seaAt(o.x), 5, false); }
    o.vy += 0.085; o.x += o.vx; o.y += o.vy;
    if (o.y > seaAt(o.x) + 8 && o.vy > 0) { o.gone = true; fxSplash(o.x, seaAt(o.x), 5, false); return; }
    touch(o, dCirc(o.x, o.y, 4), 6, 'fish');
  }
  // クジラ: 画面に入ると浮かんで、潮をふく（潮に当たると、押し上げられる。けがはしない）。それから、もぐる
  function updWhale(o) {
    var P = Z.p;
    if (o.wait) { o.t = 0; if (o.x - Z.camX >= 400) return; o.wait = false; if (!o.friend) first('whale', 'saki', 'クジラさんです！　潮ふきに乗ると、高く上がれますよ。'); }
    o.x -= 0.15;
    var sb = seaAt(o.x);
    if (o.t === 60) { R.snd('spout'); fxSplash(o.x + 6, sb - 10, 8, true); }
    if (o.t >= 60 && o.t < 170) {
      var k = Math.min(1, (o.t - 60) / 16) * (o.t > 150 ? (170 - o.t) / 20 : 1);
      o.top = sb - 10 - k * 156;
      if (Math.abs(pwx() - (o.x + 6)) < 11 && P.y > o.top - 6 && P.y < sb && (Z.state === 'play' || Z.state === 'goal') && !P.dead) {
        P.vy = Math.min(P.vy, -4.3); if (P.rest) P.rest = false;
        if (!o.rode) { o.rode = true; wet(4); Z.cross = Math.min(100, Z.cross + 4); pop(pwx(), P.y - 18, '潮ふき！', '#bff6ff', true); R.snd('spout'); if (!Z.said.rodeW) { Z.said.rodeW = true; say(P.who, P.who === 'kurenai' ? 'わっ、ぐーんと上がった！　クジラさん、ありがと！' : 'ふわっ……。ありがとう、クジラさん。', 90); } }
      }
    } else o.top = null;
    if (o.t > 240) o.gone = true;
  }
  // 大波: ふくらんで（予告）、高い波しぶきが立ち上がり、くずれる
  function updWave(o) {
    if (o.wait) { o.t = 0; if (o.x - Z.camX >= 440) return; o.wait = false; first('wave', 'saki', '大波が来ます！　高く飛んでください！'); }
    o.x -= 0.3;
    var t = o.t, top, b = o.base = seaAt(o.x);
    if (t < 50) top = b - t / 50 * 10;
    else if (t < 80) top = b - 10 - (t - 50) / 30 * 120;
    else if (t < 110) top = b - 130;
    else if (t < 150) top = b - 130 + (t - 110) / 40 * 130;
    else { o.gone = true; return; }
    if (t === 52) R.snd('splash');
    if (t === 80 && Math.abs(o.x - pwx()) < 90) wet(5);      // 波頭がくだけて、しぶきが画面にかかる
    o.top = top;
    if (t >= 56 && t < 140) touch(o, dRect(o.x - 13, top + 4, o.x + 13, H), 10, 'wave');
  }
  // 雷雲（嵐の芯）: ためて光り、その真下へ雷を落とす
  function updCloud(o) {
    var u = o.t % o.cyc;
    o.ch = u > o.cyc - 130 ? (u - (o.cyc - 130)) / 130 : 0;
    if (u === o.cyc - 1 && o.x - Z.camX > -20 && o.x - Z.camX < W + 20) strike(o.x, o.y + 12, false);
  }
  // 雷を落とす（x = 世界の x、y0 = 雲の下のふち）。ジズが真下にいれば、ジズに落ちる（その下には届かない）
  function strike(x, y0, arena) {
    var B = Z.boss, P = Z.p, sea = seaAt(x), stop = sea, hitB = false, pts = [], y = y0, xx = x;
    var onB = !!B && !B.dead && B.st !== 'enter' && Math.abs(B.x - x) < 48;      // ジズが真下にいる: 雷はジズに落ちる（しびれている間は、数えない）
    if (onB) { stop = B.y - 8; hitB = hitBoss(); }
    while (y < stop) { pts.push([xx, y]); y += 8 + rng() * 10; xx = x + (rng() - 0.5) * 14; }
    pts.push([x + (rng() - 0.5) * 6, stop]);
    Z.bolts.push({ pts: pts, t: 0, T: 22 });
    Z.flash = Math.max(Z.flash, hitB ? 0.7 : 0.4); Z.shake = Math.max(Z.shake, 6); Z.lit = 1; Z.bigLit = Math.max(Z.bigLit, 0.6); R.snd('thunder');
    if (stop >= sea) fxSplash(x, sea, 8, true);
    if (!onB && Z.state === 'play' && !P.dead && P.y > y0) {
      var dx = Math.abs(pwx() - x);
      if (dx < 11) hurt(14, 'bolt');
      else if (dx < 30 && P.inv <= 0 && Z.shieldT <= 0) graze();
    }
  }
  function updBolts() { Z.bolts.forEach(function (b) { b.t++; }); Z.bolts = Z.bolts.filter(function (b) { return b.t < b.T; }); }
  function updShots() {
    Z.shots.forEach(function (s) {
      s.t++; if (s.g) s.vy += s.g; s.x += s.vx; s.y += s.vy;
      var d = dCirc(s.x, s.y, s.r || 3);
      if (Z.shieldT > 0 && d < PR + 14) { s.dead = true; fxBurst(s.x, s.y, '#ffd0f0', 5); return; }
      if (touch(s, d, s.bomb ? 10 : 8, 'shot')) s.dead = true;
      if (s.bomb && s.y > seaAt(s.x) - 2) { s.dead = true; fxSplash(s.x, SEA, 10, false); fxBoom(s.x, SEA - 4, false); R.snd('explosion'); }
      var sx = s.x - Z.camX; if (sx < -30 || sx > W + 30 || s.y < -30 || s.y > H + 20) s.dead = true;
    });
    Z.shots = Z.shots.filter(function (s) { return !s.dead; });
  }
  // 砲火: 赤い印（画面の位置）が縮んでいき、破裂する
  function updFlak() {
    var P = Z.p;
    Z.flak.forEach(function (f) {
      if (++f.t !== f.T) return;
      f.dead = true; var wx = Z.camX + f.sx; fxBoom(wx, f.y, true); fxBurst(wx, f.y, '#ffb070', 10); R.snd('explosion'); Z.shake = Math.max(Z.shake, 4);
      if (Z.state !== 'play' || P.dead) return;
      var d = Math.max(0, Math.sqrt(Math.pow(P.sx - f.sx, 2) + Math.pow((P.y - HY - f.y) * HK, 2)) - 18);
      if (Z.shieldT <= 0 && d < PR) hurt(10, 'flak'); else if (d < PR + 12 && P.inv <= 0) graze();
    });
    Z.flak = Z.flak.filter(function (f) { return !f.dead; });
  }
  function updItems() {
    var P = Z.p, Fo = follower();
    Z.items.forEach(function (it) {
      it.t++;
      if (it.k === 'drop') { it.x += Z.camV; it.y += it.vy; it.vy = Math.max(-0.7, it.vy - 0.002); if (it.y < 26 || it.t > 760) { it.dead = true; fxBurst(it.x, it.y, '#9dfff0', 6); } }
      var yy = it.y + (it.k === 'feather' ? Math.sin((Z.t + it.x) / 14) * 2 : 0), d = dCirc(it.x, yy, 5), d2 = Math.sqrt(Math.pow(Z.camX + Fo.sx - it.x, 2) + Math.pow(Fo.y - yy, 2));
      if ((d < PR + 4 || (it.k === 'feather' && d2 < 12)) && (Z.state === 'play' || Z.state === 'goal') && !P.dead && !it.dead) {
        it.dead = true;
        if (it.k === 'feather') { Z.feathers++; Z.score += 100; Z.cross = Math.min(100, Z.cross + 6); pop(it.x, yy - 8, '羽根', '#ffffff'); R.snd('pickup'); }
        else {
          Z.hp = Math.min(100, Z.hp + 22); pop(it.x, yy - 8, '回復+22', '#9dffb0', true); R.snd('potion'); fxBurst(it.x, yy, '#9dfff0', 10);
          first('dropGot', P.who, P.who === 'kurenai' ? 'つめたくて、気持ちいい！　咲ちゃん、ありがと！' : 'ありがとう、咲さん。……元気が出る。', 90);
        }
      }
      if (it.x < Z.camX - 30) it.dead = true;
    });
    Z.items = Z.items.filter(function (q) { return !q.dead; });
  }

  // ================================================================ 咲とマンタ
  //   波のすぐ上を、二人の少し前で飛ぶ（ジズと戦うあいだは、左の後ろへ下がる）。岩・船・大波・クジラ・竜巻が近いと、海へもぐってよける。
  //   背中に降りると、ひと休みできる（体力が少しずつ戻る）。ときどき、光るしずくを送ってくれる。港では、岸壁の高さまで上がる
  function updManta() {
    var M = Z.manta, P = Z.p;
    if (Z.state === 'ready') return;
    var end = Z.state === 'goal' || Z.state === 'done';
    var tx = Z.boss && !Z.bossDone ? 76 + Math.sin(Z.t / 200) * 30 : end ? (Z.port ? Z.port.x - Z.camX - 34 : 300) : 300 + Math.sin(Z.t / 160) * 26;
    M.sx += (tx - M.sx) * 0.02;
    var wx = Z.camX + M.sx, danger = false;
    if (!end) Z.obs.forEach(function (o) { if ((o.k === 'rock' || o.k === 'arch' || o.k === 'ship' || o.k === 'wave' || o.k === 'twist' || (o.k === 'whale' && o.t >= 0)) && Math.abs(o.x - wx) < (o.k === 'ship' ? 92 : o.k === 'twist' ? 80 : 58)) danger = true; });
    var s0 = M.sub; M.sub += ((danger ? 1 : 0) - M.sub) * 0.08;
    if ((s0 - 0.5) * (M.sub - 0.5) < 0) fxSplash(wx, seaAt(wx), 10, true);      // 海へもぐる・海から出る: しぶき
    M.lift += ((end ? 56 : 18) - M.lift) * 0.03;
    M.y = seaAt(wx) - M.lift + M.sub * 34 + Math.sin(Z.t * 0.05) * 1.5; M.wing += 0.06; M.vis = 1;
    if (Z.state === 'play' && --M.healT <= 0) { M.healT = Z.boss && !Z.bossDone ? 840 : 1300; if (Z.hp < 92 && M.sub < 0.6) sendDrop(); }
  }
  function sendDrop() {
    var M = Z.manta; Z.items.push({ k: 'drop', x: Z.camX + M.sx + 6, y: M.y - 16, vy: -0.45, t: 0 }); R.snd('mirror');
    if (!Z.said.drop) { Z.said.drop = true; say('saki', '光るしずくです！　受け取ってください！', 100, true); }
  }
  function follower() {      // うしろの子のカモメ（前の子が通った所を、少し遅れてついて来る）
    var P = Z.p, n = Z.trail.length, q = Z.trail[Math.max(0, n - 20)] || { x: pwx() - 26, y: P.y };
    var sx = Math.min(q.x - Z.camX, P.sx - 20); if (sx < 6) sx = 6;
    return { sx: sx, y: q.y + 3 };
  }

  // ================================================================ 二人（前の子を動かす）
  function flap(B) {
    var P = Z.p; if (P.rest) P.rest = false;
    P.vy = Math.max(-B.up, Math.min(P.vy, 0.6) - B.flap); P.fcd = B.cd; P.hold = 0; P.flapT = 14;
    R.snd('flap');
    if (rng() < 0.2) fxFeather(pwx() - 8, P.y + 2, 1);
  }
  function swap() {
    var P = Z.p, Fo = follower();
    if (P.swT > 0 || Z.state !== 'play' || P.dead) return;
    P.who = P.who === 'kurenai' ? 'aoi' : 'kurenai';
    P.swFrom = { sx: Fo.sx, y: Fo.y, osx: P.sx, oy: P.y }; P.swT = 18; P.inv = Math.max(P.inv, 18); P.fcd = 0; P.hold = 0; P.vy = Math.min(P.vy, 0.4);
    R.snd('switch'); fxBurst(pwx(), P.y, COL[P.who], 8);
    if (!Z.said['sw_' + P.who]) { Z.said['sw_' + P.who] = true; say(P.who, P.who === 'kurenai' ? 'あたしの番！　力持ちの羽ばたき、いっくよー！' : '交代。……私の子は、軽くて細かく動ける。', 90, true); }
  }
  function useShield() {
    if (Z.state !== 'play' || Z.p.dead) return;
    if (Z.cross < 100 || Z.shieldT > 0) { R.snd('deny'); return; }
    Z.cross = 0; Z.shieldT = 300; Z.flash = 0.5; R.snd('cross');
    say(Z.p.who, Z.p.who === 'kurenai' ? '紅蒼交錯――風の結界！' : '紅蒼交錯。……風よ、守って。', 80, true);
    Z.shots.forEach(function (s) { if (Math.abs(s.x - pwx()) < 120) { s.dead = true; fxBurst(s.x, s.y, '#ffb8e6', 4); } });
  }
  function usePotion() {
    var p = G.pl;
    if (!p || !(p.potions > 0) || Z.hp >= 100) { R.snd('deny'); return; }
    p.potions--; Z.hp = Math.min(100, Z.hp + 40); R.snd('potion'); pop(pwx(), Z.p.y - 18, '回復+40', '#9dffb0', true);
  }
  function seaTouch(sy) {
    var P = Z.p;
    P.y = sy - 8; P.vy = -3.5; P.vx *= 0.6;
    fxSplash(pwx(), sy, 14, true); R.snd('splash'); wet(6);
    if (Z.state === 'play' && !P.dead) {
      Z.seaBy[P.who]++;
      if (hurt(8, 'sea') && !Z.said.sea) { Z.said.sea = true; say(P.who, P.who === 'kurenai' ? 'つめたっ！　海、しょっぱい！' : 'っ……！　海は、だめ。', 80, true); }
    }
  }
  function updPlayer() {
    var P = Z.p, B = BIRD[P.who], play = Z.state === 'play', dn = I.down, ht = I.hit, g = B.g, fall = B.fall;
    if (P.inv > 0) P.inv--; if (P.hurtT > 0) P.hurtT--; if (P.fcd > 0) P.fcd--; if (P.flapT > 0) P.flapT--; if (P.swT > 0) P.swT--; if (P.stunT > 0) P.stunT--; if (P.spinT > 0) P.spinT--;
    if (P.dead) {      // 力つきて、海へ
      P.vy = Math.min(2.6, P.vy + 0.12); P.y += P.vy;
      if (P.y > SEA - 4 && !P.splashed) { P.splashed = true; fxSplash(pwx(), SEA, 18, true); R.snd('splash'); }
      if (P.y > SEA + 26) P.y = SEA + 26;
      return;
    }
    if (Z.state === 'goal' || Z.state === 'done') { autoLand(); return; }
    if (play && P.stunT <= 0) {
      var ax = (dn.right ? 1 : 0) - (dn.left ? 1 : 0);
      if (ax) { P.vx += ax * B.ax; if (P.rest) { P.rest = false; P.vy = -0.8; } } else P.vx *= B.drag;
      P.dive = !!dn.down && !P.rest;
      var hold = dn.jump || dn.up;
      if ((ht.jump || ht.up) && P.fcd <= 0) flap(B);
      else if (hold) { if (++P.hold >= B.hold && P.fcd <= 0) flap(B); }
      if (!hold) P.hold = 0;
      if (ht['switch']) swap();
      if (ht.cross || ht.special) useShield();
      if (ht.potion) usePotion();
    } else if (Z.state === 'count') { if (P.y > SEA - 70 && P.fcd <= 0) flap(B); P.vx *= 0.9; P.dive = false; }      // 合図のあいだは、その場で羽ばたいて待つ
    else { P.vx *= 0.92; P.dive = false; }
    if (P.stunT > 0) P.vx = Math.max(P.vx - 0.05, -1.0);      // 網にからまると、羽ばたけず、少し流される
    P.vx = clamp(P.vx, -B.mx - 0.6, B.mx + 0.3);
    if (P.rest) { restOnManta(); return; }
    if (P.dive) { g *= 2.4; fall *= 1.7; }
    var gu = gustAt(pwx());
    if (gu && play) { P.vx += gu.vx * 0.06; P.vy += gu.vy * 0.05; }
    P.vy = Math.min(fall, P.vy + g);
    P.sx += P.vx; P.y += P.vy;
    if (P.sx < 14) { P.sx = 14; if (P.vx < 0) P.vx = 0; }
    if (P.sx > 380) { P.sx = 380; if (P.vx > 0) P.vx = 0; }
    var top = ceil() + 14;      // 乗っている子の頭が、雲のふちに届くところ
    if (P.y < top) { P.y = top; P.vy = Math.max(P.vy, 0.9); if (Z.storm > 0.5 && play && hurt(5, 'zap')) { R.snd('zap'); fxBurst(pwx(), P.y - 6, '#bff6ff', 8); first('zap', P.who === 'kurenai' ? 'aoi' : 'kurenai', '雲に近づきすぎ……！　しびれちゃう。', 80); } }
    var sy = seaAt(pwx());
    if (P.y > sy - 7) seaTouch(sy);
    // マンタの背に降りる（上から、ゆっくり降りてきたとき）
    var M = Z.manta, mt = M.y - 9;
    if ((play || Z.state === 'count') && P.vy > 0 && M.sub < 0.3 && M.vis && Math.abs(pwx() - (Z.camX + M.sx)) < 18 && P.y > mt - 6 && P.y < mt + 7) {
      P.rest = true; P.restT = 0; P.vy = 0; P.vx = 0; R.snd('land');
      if (play) first('rest', 'saki', 'どうぞ、マンタさんの背中で、ひと休みしてください。', 100);
    }
  }
  function restOnManta() {
    var P = Z.p, M = Z.manta;
    P.restT++; P.sx += (M.sx - 2 - P.sx) * 0.3; P.y = M.y - 9; P.vy = 0;
    if (Z.state === 'play' && Z.hp < 100) Z.hp = Math.min(100, Z.hp + 0.045);
    if (M.sub > 0.35) { P.rest = false; P.vy = -2.2; first('dive', 'saki', 'しっかり！　マンタさん、少しもぐります！', 90); }
  }
  // ゴール: 二人は、与論港の岸壁へ降りる。降りたら、カモメの背から下りて、岸壁に立つ（カモメは横で羽を休める）
  function autoLand() {
    var P = Z.p; P.rest = false; P.dive = false; P.vx = 0; P.vy = 0; P.spinT = 0;
    if (!Z.port) return;
    var tx = Z.port.x - Z.camX + 56, ty = QY - 6;
    if (Z.land < 1) {
      P.sx += clamp((tx - P.sx) * 0.05, -1.6, 1.6);
      P.y += clamp((ty - P.y) * 0.05, -1.4, 1.4); if (P.y > ty - 30 && (Z.t % 20 === 0)) P.flapT = 14;
      if (Math.abs(tx - P.sx) < 3 && Math.abs(ty - P.y) < 3 && Z.camV < 0.01) { Z.land = 1; Z.landT = 0; P.sx = tx; P.y = ty; R.snd('land'); fxFeather(pwx(), P.y - 4, 4); }
    } else { P.sx = tx; P.y = ty; Z.landT++; }
  }

  // ================================================================ 帝国飛空艦 ジズ
  //   うしろ（左）から来て、二人の斜め上に付いてくる（少し遅れて。二人の前か後ろ、60〜72 ドット横にずれて。ずれる側は、ときどき入れかわる）。
  //   砲撃（ねらい撃ち。ねらっているあいだは、その場にとどまる）・爆弾（真下へ）・砲火（赤い印）。
  //   画面の上の雷雲 3 つが、順番にためて雷を落とす（120 コマごと）。光っている雷雲の下へジズを連れていき、雷が落ちる前に二人だけ抜けると、
  //   ジズに雷が落ちる。3 回で墜ちる
  function startBoss() {
    if (Z.boss || Z.bossDone) return;
    Z.boss = { x: Z.camX - 130, y: 70, hp: 3, st: 'enter', t: 0, actT: 150, tel: 0, stun: 0, inv: 0, dead: false, deadT: 0, bombs: 0, bombT: 0, side: 1, sideT: 320 };
    Z.bclouds = [{ sx: 96, y: 26, t: 40, ch: 0 }, { sx: 240, y: 20, t: 160, ch: 0 }, { sx: 384, y: 28, t: 280, ch: 0 }];
    Z.obs.forEach(function (o) { if (o.k === 'twist' || o.k === 'deb') o.gone = true; });      // 竜巻と漂流物は、ジズが来る前に消える
    Z.bossT0 = Z.t; Z.hintT = 300;
    banner('帝国飛空艦　ジズ', '#ff8a7a', 170); R.bgm('boss');
    if (!bossTalkSeen && hasTalk('yoron_boss')) {
      bossTalkSeen = true;
      R.beginTalk('yoron_boss', { mid: true, onEnd: function () { G.state = 'shoot'; } });
    } else say('saki', '光っている雷雲の下へ、飛空艇を連れていってください！', 130, true);
  }
  function updBoss() {
    var B = Z.boss, P = Z.p; if (!B) return;
    B.t++; if (B.inv > 0) B.inv--;
    if (B.dead) {
      B.deadT++; B.x += Z.camV + 0.2; B.y += 0.4 + B.deadT * 0.018;
      if (B.deadT % 7 === 0) { fxBoom(B.x + (rng() - 0.5) * 90, B.y + (rng() - 0.5) * 24, true); R.snd('explosion'); }
      if (B.deadT % 3 === 0) fxSmoke(B.x + (rng() - 0.5) * 60, B.y - 10);
      if (B.y > SEA + 10 && !B.sunk) { B.sunk = true; fxSplash(B.x, SEA, 40, true); fxSplash(B.x - 40, SEA, 20, true); fxSplash(B.x + 40, SEA, 20, true); R.snd('splash'); Z.shake = 12; }
      if (B.y > SEA + 60) Z.boss = null;
      return;
    }
    var sx = B.x - Z.camX;
    if (B.st === 'enter') { B.x += Z.camV + 1.7; B.y = 70 + Math.sin(B.t / 30) * 4; if (sx > 120) B.st = 'fight'; return; }
    if (B.stun > 0) B.stun--;
    if (--B.sideT <= 0) { B.sideT = 260 + (rng() * 160 | 0); B.side = -B.side; }
    var tx = P.sx - B.side * (60 + (3 - B.hp) * 6) + Math.sin(B.t / 90) * 14;
    var v = clamp((tx - sx) * 0.022, -0.85, 0.85) * (B.stun > 0 ? 0.3 : B.tel > 0 ? 0.35 : 1);
    B.x += Z.camV + v;
    B.y = 74 + Math.sin(B.t / 46) * 7 + (B.stun > 0 ? Math.sin(Math.min(1, (130 - B.stun) / 16) * PI / 2) * 14 * Math.min(1, B.stun / 30) : 0);
    if (B.hp < 3 && B.t % (B.hp === 1 ? 5 : 9) === 0) fxSmoke(B.x - 30 + rng() * 40, B.y - 12);
    if (Z.state === 'play' && B.stun <= 0) {
      if (--B.actT <= 0) bossAttack(B);
      if (B.tel > 0 && --B.tel === 0) fireBoss(B);
      if (B.bombs > 0 && --B.bombT <= 0) { B.bombT = 15; B.bombs--; Z.shots.push({ x: B.x + (rng() - 0.5) * 50, y: B.y + 18, vx: Z.camV, vy: 0.5, g: 0.05, r: 4, bomb: true, t: 0 }); R.snd('enemy_shot'); }
    }
    touch(B, dRect(B.x - 58, B.y - 16, B.x + 58, B.y + 14), 12, 'boss');
  }
  function bossAttack(B) {
    var ph = 3 - B.hp, r = rng(), k;
    if (r < 0.42) { B.tel = 34; B.actT = 120 - ph * 15; }      // 砲撃（砲口が光ってから）
    else if (r < 0.78) { B.bombs = 3 + ph; B.bombT = 0; B.actT = 140 - ph * 15; }      // 爆弾
    else {      // 砲火
      B.actT = 130 - ph * 15;
      for (k = 0; k < 2 + ph; k++) Z.flak.push({ sx: clamp(Z.p.sx + (k - 1) * 42 + Z.p.vx * 20, 20, 450), y: clamp(Z.p.y + (rng() - 0.5) * 34, 30, 222), t: -k * 12, T: 56 });
      R.snd('enemy_shot');
    }
  }
  function fireBoss(B) {      // 砲撃: 二人へ向けて、扇に
    var n = 3 + (3 - B.hp), ox = B.x - 18, oy = B.y + 18, a0 = Math.atan2(Z.p.y - oy, pwx() - ox);
    for (var k = 0; k < n; k++) { var a = a0 + (k - (n - 1) / 2) * 0.2, sp = 2.0 + (3 - B.hp) * 0.15; Z.shots.push({ x: ox, y: oy, vx: Math.cos(a) * sp + Z.camV, vy: Math.sin(a) * sp, r: 3, t: 0 }); }
    R.snd('enemy_shot');
  }
  function hitBoss() {
    var B = Z.boss; if (!B || B.dead || B.stun > 0 || B.st === 'enter') return false;
    B.hp--; B.stun = 130; B.inv = 30; B.tel = 0; B.bombs = 0; Z.shake = 12; Z.score += 1000; Z.cross = Math.min(100, Z.cross + 15);
    pop(B.x, Math.max(70, B.y - 34), '命中！', '#ffe04a', true); R.snd('hit_heavy'); R.snd('explosion');      // 字は、上の表示にかからない高さに
    for (var i = 0; i < 4; i++) fxBoom(B.x + (rng() - 0.5) * 80, B.y + (rng() - 0.5) * 20, true);
    if (B.hp <= 0) {
      B.dead = true; Z.bossDone = true; Z.bossTime = Z.t - Z.bossT0; Z.score += 3000; Z.shots = []; Z.flak = [];
      banner('ジズ　撃墜！', '#ffe04a', 170); R.snd('boss_die'); Z.flash = 0.8;
      say('kurenai', 'やったぁ！　雷、命中！　ジズが落ちてく！', 110, true);
      say('aoi', '……嵐が、晴れていく。', 90, true);
      return true;
    }
    if (B.hp === 2) say('saki', '当たりました！　あと、二回……！', 100, true);
    else say('aoi', 'もう一回。……次で、落とそう。', 100, true);
    return true;
  }
  function updBClouds() {      // 雷雲の下で: 画面の上の雷雲 3 つ（画面といっしょに動く）
    if (!Z.bclouds) return;
    var B = Z.boss;
    Z.bclouds.forEach(function (c) {
      if (Z.bossDone) { c.fade = (c.fade || 0) + 0.01; return; }
      c.t++; var cyc = 360, u = c.t % cyc;
      c.ch = u > cyc - 160 ? (u - (cyc - 160)) / 160 : 0;
      if (u === cyc - 1 && Z.state === 'play') strike(Z.camX + c.sx, c.y + 14, true);
    });
    if (Z.bossDone && Z.bclouds[0].fade >= 1) Z.bclouds = null;
    // ヒント: 光っている雷雲の下にジズがいないとき、咲が教える
    if (B && !B.dead && B.st === 'fight' && Z.state === 'play' && --Z.hintT <= 0) {
      Z.hintT = 720;
      if (B.hp === 3) say('saki', '光っている雷雲の下へ、ジズを連れていって！　落ちる前に、二人は離れて！', 130);
      else if (B.hp === 2) say('saki', 'ジズは、二人の少し横を飛んでいます！　ジズが雷雲の下に来るように！', 130);
      else say('saki', '光る雷雲の下で待って、ジズが来たら、さっと離れてください！', 120);
    }
  }

  // ================================================================ 粒（世界の x・y）
  function fxBurst(x, y, c, n) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, s = 0.5 + rng() * 1.5; Z.fx.push({ k: 'spark', x: x, y: y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 0.4, t: 0, T: 16 + (rng() * 14 | 0), c: c }); } }
  function fxSplash(x, y, n, big) { for (var i = 0; i < n; i++) Z.fx.push({ k: 'drop', x: x + (rng() - 0.5) * 10, y: y - 2, vx: (rng() - 0.5) * (big ? 2.4 : 1.4), vy: -0.8 - rng() * (big ? 3.4 : 2), t: 0, T: 30 + (rng() * 20 | 0), c: rng() < 0.5 ? '#ffffff' : '#bfe6ff' }); }
  function fxFeather(x, y, n) { for (var i = 0; i < n; i++) Z.fx.push({ k: 'feather', x: x, y: y, vx: (rng() - 0.5) * 1.2, vy: -0.4 - rng() * 0.8, t: 0, T: 80, r: rng() * 6 }); }
  function fxBoom(x, y, big) { Z.fx.push({ k: 'boom', x: x, y: y, t: 0, T: big ? 30 : 22, big: big }); }
  function fxSmoke(x, y) { Z.fx.push({ k: 'smoke', x: x, y: y, vx: -0.3 - rng() * 0.4, vy: -0.4 - rng() * 0.3, t: 0, T: 50 }); }
  function updFx() {
    Z.fx.forEach(function (p) {
      p.t++; p.x += p.vx || 0; p.y += p.vy || 0;
      if (p.k === 'spark' || p.k === 'drop') p.vy += 0.09;
      else if (p.k === 'feather') { p.vy = Math.min(0.5, p.vy + 0.015); p.vx = p.vx * 0.98 + Math.sin(p.t / 9 + p.r) * 0.03; }
      else if (p.k === 'smoke') p.vy *= 0.98;
    });
    Z.fx = Z.fx.filter(function (p) { return p.t < p.T && p.x > Z.camX - 60 && p.y < H + 10; });
    Z.pops.forEach(function (p) { p.t--; p.y -= 0.4; }); Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
  }

  // ================================================================ 1 コマ
  function weather() {
    var k = Z.cx, base = k < SEC[1].x ? 0.55 : k < SEC[2].x ? 0.62 : k < SEC[3].x - 400 ? 0.68 : k < SEC[3].x ? 0.68 + (k - (SEC[3].x - 400)) / 400 * 0.32 : 1;
    if (Z.bossDone) { Z.clearT++; base = 0; }
    Z.storm += (base - Z.storm) * (Z.bossDone ? 0.008 : 0.02);
    var d = Z.bossDone ? Math.min(1, 0.25 + Z.clearT / 420) : 0.08 + 0.14 * clamp(Z.cx / BOSS_X, 0, 1);
    Z.day += (d - Z.day) * 0.02;
    // うねり（入口は小さく、岩の海から大きく、嵐の芯でいちばん大きい。朝はなくなる）
    var sw = Z.bossDone ? 0 : [0.15, 0.45, 0.35, 1.0, 0.7][secI(k)];
    Z.swA += (sw - Z.swA) * (Z.bossDone ? 0.006 : 0.004);
    // 風（雨の傾き。突風の中では強く。朝は、そよ風）。雨の位置は、風と画面の流れでずらしていく
    var gu = Z.state === 'play' ? gustAt(pwx()) : null, wd = Z.bossDone ? -0.4 : -2.2 - Z.storm * 1.6 + (gu ? gu.vx * 2.5 : 0);
    Z.wind += (wd - Z.wind) * 0.05;
    Z.rainX += Z.wind - Z.camV; Z.rainY += 8;
  }
  // 嵐の中の、ひとりごと（話していないときだけ。順番に）
  var CHAT = [
    ['kurenai', 'すっごい雨……！　前が、よく見えないよー！'],
    ['saki', '雨で、羽が重くなります。早めに羽ばたいてください！'],
    ['aoi', '波の音、すごいね……。でも、だいじょうぶ。'],
    ['kurenai', 'カモメさん、がんばって！　あたしたちも、がんばるから！'],
    ['saki', '稲光のたびに、まわりをよく見てください！'],
    ['aoi', 'ふふっ。紅、びしょびしょ。……私もだけど。']
  ];
  function prog() { return clamp(Z.cx / GOALX, 0, 1); }
  function step() {
    var P = Z.p, play;
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) { Z.speech = Z.sayQ.length ? Z.sayQ.shift() : null; if (Z.speech) Z.speechCd = Z.speech.t + 40; }
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.86;
    if (Z.lit > 0) Z.lit = Math.max(0, Z.lit - 0.05);
    if (Z.shieldT > 0) Z.shieldT--;
    skyEvents();      // 稲光と雷鳴・海鳥・画面のしぶき
    if (Z.alarm > 0 && --Z.alarm % 80 === 20 && Z.state === 'play') R.snd('siren');      // 警報（鳴りはじめは alarm()）
    if (Z.state === 'count') {
      Z.cdT++;
      if (Z.cdT % 50 === 1 && Z.cdT < 150) R.snd('select');
      if (Z.cdT === 150) {
        Z.state = 'play'; R.snd('start');
        if (Z.tut < 1) { Z.tut = 1; banner(SEC[0].name, '#ffffff', 110); say('saki', K('Space で羽ばたくと、ふわっと浮かびます。海に落ちないでくださいね！', '「羽ばたく」で、ふわっと浮かびます。海に落ちないでくださいね！'), 150, true); }
        else banner(SEC[secI(Z.cx)].name, '#ffffff', 110);
      }
    }
    var bossOn = !!Z.boss && !Z.bossDone;
    Z.camV = Z.state === 'play' || Z.state === 'over' ? (bossOn ? BOSS_SPD : SPD) : Z.state === 'goal' ? Math.max(0, Z.camV - 0.02) : 0;
    Z.camX += Z.camV;
    if (Z.state === 'play' && !bossOn) Z.cx += Z.camV;      // コースの道のり（ジズと戦うあいだは止まる）
    play = Z.state === 'play';
    // ジズと戦うあいだは、新しく置かない。朝のもの（BOSS_X より先）は、ジズを落としてから（朝の羽根が先に流れてこないように）
    if (play && !bossOn) while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < Z.cx + W + 60 && (Z.bossDone || SCRIPT[Z.ev].x < BOSS_X)) spawnFrom(SCRIPT[Z.ev++]);
    if (Z.state !== 'ready') { updPlayer(); updManta(); updObs(); updShots(); updFlak(); updBolts(); updItems(); updBoss(); updBClouds(); }
    Z.trail.push({ x: pwx(), y: P.y }); if (Z.trail.length > 40) Z.trail.shift();
    updFx(); weather();
    if (play) {
      var si = secI(Z.cx);
      if (si > Z.sec && si < 4) {
        Z.sec = si; banner(SEC[si].name, si === 3 ? '#ff9a9a' : '#ffffff', 120);
        if (si === 1) say('saki', 'ここから、岩の海です。クジラさんたちも、いますよ。', 100, true);
        else if (si === 2) say('aoi', '帝国の船……。ここが、封鎖の線だね。', 100, true);
        else if (si === 3) say('saki', '嵐の芯です！　上の雲が、低くなっています！', 110, true);
      }
      if (Z.tut < 2 && Z.cx > 700) { Z.tut = 2; say(P.who, K('押しっぱなしでも、羽ばたけるよ！', '「羽ばたく」は、押しっぱなしでもいいよ！'), 90); }
      if (Z.tut < 3 && Z.cx > 1250) { Z.tut = 3; say(P.who === 'kurenai' ? 'aoi' : 'kurenai', P.who === 'kurenai' ? K('Q で交代できるよ。私の子は、軽くて細かく動ける。', '「交代」で入れかわれるよ。私の子は、軽くて細かく動ける。') : K('Q で交代！　あたしの子は、一回でぐーんと上がるよ！', '「交代」で入れかわり！　あたしの子は、一回でぐーんと上がるよ！'), 120, true); }
      if (Z.tut < 4 && Z.cx > 1950) { Z.tut = 4; say('saki', K('↓ を押すと、すっと下がれます。', '▼ を押すと、すっと下がれます。'), 90); }
      if (Z.cross >= 100 && !Z.said.full) { Z.said.full = true; say(P.who === 'kurenai' ? 'aoi' : 'kurenai', K('ゲージがたまった。F で、風の結界！', 'ゲージがたまった。「交錯」で、風の結界！'), 100, true); }
      if (!bossOn && !Z.bossDone && Z.storm > 0.6) {
        if (--Z.chatT <= 0 && !Z.speech) { Z.chatT = 620 + (rng() * 420 | 0); var C = CHAT[Z.chatN++ % CHAT.length]; say(C[0], C[1], 100); }
        if (Z.t % 540 === 270 && rng() < 0.5) flock(false);      // 嵐から逃げる海鳥
        if (Z.storm > 0.9 && rng() < 0.03) wet(1);      // 嵐の芯: 雨つぶが、画面にかかる
      }
      while (ckpt < CKS.length && Z.cx >= CKS[ckpt]) ckpt++;
      if (!Z.boss && !Z.bossDone && Z.cx >= BOSS_X) startBoss();
      if (Z.bossDone && Z.clearT === 150) R.bgm('gull');      // 曲を、朝の曲へ（ステージの曲は嵐の gull_storm）
      if (Z.bossDone && Z.clearT === 200) { banner('朝の与論', '#ffe9a0', 150); say('saki', '見てください、与論島です！　白い浜と、サンゴの海……！', 130, true); }
      if (Z.bossDone && Z.clearT === 420) say('kurenai', '海が、きらきらしてる！　嵐、どこ行っちゃったの！？', 110, true);
      if (Z.port && Z.port.x - Z.camX < 330) {
        Z.state = 'goal'; Z.shots = []; Z.flak = []; R.snd('finish'); banner('与論港　到着！', '#ffe04a', 200);
        say('aoi', '港……！　あの岸壁に、降りよう。', 110, true);
      }
    }
    if (Z.state === 'goal' && Z.land >= 1 && ++Z.endT > 70) {
      Z.state = 'done'; Z.shots = []; Z.flak = [];
      if (hasTalk('yoron_end')) R.beginTalk('yoron_end', { mid: true, onEnd: clear }); else clear();
    }
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  // 会話の ev（前の会話 yoron の、マンタ・カモメ・乗る / 終わりの会話 yoron_end の、カモメが帰る）: その台詞まで来たら、時刻を覚える（絵が動きはじめる）
  function talkEvents() {
    var tk = G.talk; if (!tk || (tk.key !== 'yoron' && tk.key !== 'yoron_end')) return;
    for (var i = 0; i <= tk.i && i < tk.lines.length; i++) { var e = tk.lines[i].ev; if (e && Z.tev[e] == null && (i < tk.i || tk.inT >= 30)) Z.tev[e] = Z.idleT; }
  }
  // 会話のあいだの絵。前の会話（ready）: 雨と稲光の中、マンタが海から跳ね上がり、フェリーの船首のそばに浮かぶ。
  //   終わりの会話（done）: 朝の港。マンタは岸壁の横に浮かび、二人は岸壁に立ったまま（カモメは ev の bye で帰る）
  function idleScene() {
    var M = Z.manta, tv = Z.tev;
    Z.t++;      // 波と雨を動かす
    skyEvents();
    var wd = Z.bossDone ? -0.4 : -2.2 - Z.storm * 1.6; Z.wind += (wd - Z.wind) * 0.05; Z.rainX += Z.wind; Z.rainY += 8;
    if (Z.state === 'ready') {
      if (tv.manta != null) {
        var u = Z.idleT - tv.manta, wx = Z.camX + M.sx;
        M.vis = 1; M.sx = FERRY_X + 334; M.wing += 0.06;
        if (u < 50) { M.sub = 1 - u / 50; M.y = seaAt(wx) + 16 - u * 1.4; }      // 海の中から、ななめ上へ跳ねる
        else { M.sub = 0; M.lift = 60; M.y += ((seaAt(wx) - M.lift + Math.sin(Z.t * 0.05) * 2) - M.y) * 0.08; }      // 船首の高さに浮かぶ（始まると、波のすぐ上へ下りていく）
        if (u === 12) { fxSplash(wx, seaAt(wx), 16, true); R.snd('splash'); }
      } else { M.vis = 0; M.sub = 1; }
      if (tv.gulls != null && Z.idleT - tv.gulls === 1) flock(false);
    } else if (Z.state === 'done') {
      M.wing += 0.03; M.sub = 0; M.y = seaAt(Z.camX + M.sx) - M.lift + Math.sin(Z.t * 0.05) * 1.5;
      Z.landT++;
    }
  }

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
  function ell(g2, x, y, rx, ry, col) { g2.fillStyle = col; g2.beginPath(); g2.ellipse(x, y, rx, ry, 0, 0, PI * 2); g2.fill(); }
  function sprite(rows, pal) {
    var Wd = rows[0].length, Hd = rows.length, a = can(Wd, Hd), g2 = a[1], x, y;
    for (y = 0; y < Hd; y++) for (x = 0; x < Wd; x++) { var ch = rows[y].charAt(x); if (pal[ch]) { g2.fillStyle = pal[ch]; g2.fillRect(x, y, 1, 1); } }
    return a[0];
  }
  // ---- カモメ（2 倍の細かさ。右向き。体のまん中 (58, 66)。120x100 の絵を、60x50 ドットで描く）
  var WINGS = [      // こちら側の翼: 付け根の前・前のふち・翼の先・うしろのふち・付け根のうしろ
    [[66, 60], [58, 34], [44, 10], [38, 26], [46, 62]],      // 0 上げる
    [[66, 60], [46, 44], [16, 34], [20, 44], [44, 62]],      // 1 なかば
    [[66, 60], [56, 80], [42, 96], [36, 86], [44, 64]],      // 2 打ちおろす
    [[66, 60], [40, 54], [8, 50], [14, 58], [44, 64]],       // 3 広げて、すべる
    [[64, 61], [50, 58], [24, 63], [30, 67], [46, 66]]       // 4 たたむ（マンタの背・港の岸壁で休む）
  ];
  function wing(g2, f, dx, dy, c1, c2) {
    var w = WINGS[f], pts = [], L = w[1], T = w[2], B = w[3];
    w.forEach(function (p) { pts.push(p[0] + dx, p[1] + dy); });
    poly(g2, pts, c1);
    poly(g2, [lerp(L[0], T[0], 0.5) + dx, lerp(L[1], T[1], 0.5) + dy, T[0] + dx, T[1] + dy, lerp(B[0], T[0], 0.5) + dx, lerp(B[1], T[1], 0.5) + dy], c2);      // 先の黒
    line(g2, w[4][0] + dx, w[4][1] + dy, B[0] + dx, B[1] + dy, 2, '#f8fbff');      // うしろのふちの白
  }
  function gullBody(g2, f, riderFn) {
    wing(g2, f, 7, -3, '#8796ac', '#1a1d2c');      // 向こう側の翼
    poly(g2, [38, 62, 20, 59, 17, 65, 21, 71, 38, 70], '#eef2f8'); poly(g2, [20, 59, 25, 60, 25, 70, 21, 71, 17, 65], '#2a2e3e');      // 尾
    ell(g2, 58, 66, 22, 9, '#f6f8fc'); ell(g2, 58, 70, 18, 5, '#d6dde8'); ell(g2, 52, 61, 14, 4, '#a9b6c8');      // 体・おなか・背
    disc(g2, 80, 59, 7.5, '#f6f8fc'); ell(g2, 80, 62, 6, 3, '#e2e8f0');      // 頭
    poly(g2, [86, 57, 99, 59.5, 86, 62], '#ffd23a'); g2.fillStyle = '#e8404a'; g2.fillRect(94, 60, 3, 2);      // くちばし（赤い点）
    g2.fillStyle = '#141420'; g2.fillRect(81, 56, 3, 3); g2.fillStyle = '#ffffff'; g2.fillRect(82, 56, 1, 1);      // 目
    line(g2, 56, 75, 49, 78, 2, '#ff9a3a');      // 足（たたんでいる）
    if (f <= 1) wing(g2, f, 0, 0, '#c2cede', '#1e2232');      // 上げた翼は、乗っている子のうしろに見せる（子がかくれないように）
    if (riderFn) riderFn(g2);
    if (f > 1) wing(g2, f, 0, 0, '#c2cede', '#1e2232');
  }
  function rider(g2, who, grp, idx, cut, hx, hy) {      // 本編のコマ（R.SPR）の上半身を切り出して、カモメの背に座らせる
    var S = R.SPR && R.SPR[who] && R.SPR[who][grp]; if (!S) return;
    var f = S[Math.min(idx, S.length - 1)]; g2.drawImage(f.c, 0, 0, f.w, cut, hx - f.ox, hy - cut, f.w, cut);
  }
  function riderOf(who, st) {
    return function (g2) {
      if (st === 'hurt') rider(g2, who, 'hurt', 0, 38, 58, 59);
      else if (st === 'shield') rider(g2, who, 'atk', who === 'aoi' ? 1 : 3, 42, 58, 59);
      else rider(g2, who, 'land', 0, 36, 58, 59);
    };
  }
  function buildGulls() {
    var out = { kurenai: {}, aoi: {}, none: [] }, f;
    ['kurenai', 'aoi'].forEach(function (who) {
      ['ride', 'hurt', 'shield'].forEach(function (st) {
        out[who][st] = [];
        for (f = 0; f < 5; f++) { var a = can(120, 100); gullBody(a[1], f, riderOf(who, st)); out[who][st].push(outline(binar(a[0]), '#10081e')); }
      });
    });
    for (f = 0; f < 5; f++) { var b = can(120, 100); gullBody(b[1], f, null); out.none.push(outline(binar(b[0]), '#10081e')); }
    return out;
  }
  // ---- 咲のマンタ（横から見た形。2 倍の細かさ。180x104 の絵を 90x52 ドットで描く。体のまん中 (110, 76)）。
  //   体（body）と、こちら側のひれ（fin）に分けて作る。咲は、そのあいだに描く（drawFine。背中の前寄りに座る）
  function buildManta() {
    var out = { body: [], fin: [] };
    [-36, -14, 16, -14].forEach(function (up) {
      var a = can(180, 104), g2 = a[1];
      line(g2, 50, 78, 8, 88, 2, '#16203a');      // 尾
      poly(g2, [126, 74, 92, 76, 104, 72 + up * 0.8], '#16224a');      // 向こう側のひれ
      poly(g2, [170, 74, 152, 66, 112, 62, 72, 68, 48, 76, 72, 84, 112, 87, 154, 83], '#22325e');      // 体
      poly(g2, [170, 74, 154, 83, 112, 87, 72, 84, 112, 80, 150, 78], '#dfe8f6');      // おなか
      poly(g2, [166, 70, 179, 63, 175, 72], '#22325e'); poly(g2, [166, 79, 179, 84, 172, 86], '#22325e');      // 頭のひれ
      line(g2, 78, 70, 146, 65, 2, '#3a5a9a'); disc(g2, 104, 68, 1.6, '#cfe0ff'); disc(g2, 122, 66, 1.6, '#cfe0ff'); disc(g2, 90, 71, 1.4, '#cfe0ff');
      g2.fillStyle = '#0a0e1e'; g2.fillRect(160, 72, 2, 2);
      out.body.push(outline(binar(a[0]), '#08061a'));
      var b = can(180, 104), g3 = b[1];
      poly(g3, [134, 76, 80, 80, 98, 76 + up], '#2c4074'); line(g3, 98, 76 + up, 84, 79, 1, '#4a6aa8');      // こちら側のひれ
      out.fin.push(outline(binar(b[0]), '#08061a'));
    });
    return out;
  }
  // ---- 咲（本編のシートの立ち姿の上半身を切り出して、ふちどる。描くときに SAKI_K 倍へ縮める）
  function buildSaki() {
    var D = window.REBELL_SAKI, f0 = D && D.frames && D.frames.idle && D.frames.idle[0], cut = 42;
    if (!f0 || !SAKI_IMG || !SAKI_IMG.complete || !SAKI_IMG.naturalWidth) return null;
    var a = can(f0[2] + 2, cut + 2); a[1].drawImage(SAKI_IMG, f0[0], f0[1], f0[2], cut, 1, 1, f0[2], cut);
    return { c: outline(binar(a[0]), '#08061a'), w: f0[2] + 2, h: cut + 2, ox: f0[4] + 1 };
  }
  // ---- 止まったフェリー（300x140 ドット。右が船首。喫水線は y 128、船首の甲板は y 72 = 海の 56 ドット上）。嵐の夜明けなので、暗めの色
  function buildFerry() {
    var a = can(300, 140), g2 = a[1], x;
    poly(g2, [4, 66, 240, 72, 298, 60, 284, 108, 272, 140, 18, 140, 6, 110], '#7c869c');      // 船体
    poly(g2, [5, 100, 289, 100, 284, 108, 272, 140, 18, 140, 6, 110], '#2c3652');      // 下の方（濃い色）
    g2.fillStyle = '#2a5aa8'; g2.fillRect(6, 88, 282, 4); g2.fillStyle = '#c8d0e0'; g2.fillRect(6, 93, 282, 1);      // 青い帯と白い線
    for (x = 16; x < 262; x += 9) { g2.fillStyle = hash(x * 3) > 0.45 ? '#ffd98a' : '#1c2234'; g2.fillRect(x, 79, 3, 3); }      // 丸窓
    g2.fillStyle = '#5a6478'; g2.fillRect(6, 66, 236, 3);      // 甲板のふち
    poly(g2, [16, 72, 16, 44, 186, 44, 198, 72], '#9aa2b4'); g2.fillStyle = '#7a8296'; g2.fillRect(16, 44, 172, 3);      // 2 階
    for (x = 24; x < 186; x += 8) { g2.fillStyle = hash(x + 11) > 0.35 ? '#ffe39a' : '#2a3450'; g2.fillRect(x, 52, 5, 5); }
    poly(g2, [112, 44, 112, 24, 172, 24, 186, 44], '#a8b0c2'); g2.fillStyle = '#1a2440'; g2.fillRect(130, 28, 50, 6);      // 艦橋（ブリッジ）と窓
    for (x = 132; x < 178; x += 8) { g2.fillStyle = hash(x + 3) > 0.5 ? '#9ad8ff' : '#3a5a8a'; g2.fillRect(x, 29, 5, 4); }
    poly(g2, [58, 44, 62, 8, 86, 8, 86, 44], '#3a4258'); g2.fillStyle = '#2a5aa8'; g2.fillRect(62, 14, 24, 5); g2.fillStyle = '#1a1e2a'; g2.fillRect(62, 8, 24, 3);      // えんとつ
    ell(g2, 40, 42, 10, 3.5, '#ff7a2a'); ell(g2, 96, 42, 10, 3.5, '#ff7a2a'); g2.fillStyle = '#5a3018'; g2.fillRect(31, 42, 18, 1); g2.fillRect(87, 42, 18, 1);      // 救命ボート
    g2.fillStyle = '#5a6070'; g2.fillRect(158, 4, 2, 20); g2.fillRect(150, 10, 18, 1); g2.fillStyle = '#ffd84a'; g2.fillRect(157, 2, 4, 3);      // マスト
    g2.fillStyle = '#c8d0dc'; g2.fillRect(198, 64, 92, 1); for (x = 200; x < 290; x += 6) g2.fillRect(x, 64, 1, 7 - Math.max(0, (x - 250) / 10));      // 船首の手すり
    g2.fillStyle = '#3a4258'; g2.fillRect(262, 67, 10, 5); g2.fillStyle = '#5a6478'; g2.fillRect(264, 65, 6, 2);      // いかりの巻き上げ機
    g2.globalCompositeOperation = 'source-atop';      // 鋼板のつぎ目・さび・下と船首のかげ・階の下のかげ
    for (x = 28; x < 284; x += 24) { g2.fillStyle = 'rgba(14,18,42,0.24)'; g2.fillRect(x, 74, 1, 66); g2.fillStyle = 'rgba(224,232,255,0.12)'; g2.fillRect(x + 1, 74, 1, 66); }
    [86, 99, 112, 125].forEach(function (y) { g2.fillStyle = 'rgba(14,18,42,0.24)'; g2.fillRect(0, y, 300, 1); g2.fillStyle = 'rgba(224,232,255,0.1)'; g2.fillRect(0, y + 1, 300, 1); });
    for (x = 0; x < 22; x++) { g2.fillStyle = 'rgba(130,78,58,0.34)'; g2.fillRect(Math.round(14 + hash(x * 7) * 262), x % 3 ? 100 : 72, 1 + (x % 2), 5 + Math.round(hash(x * 5) * 18)); }
    for (x = 104; x < 140; x += 3) { g2.fillStyle = 'rgba(6,8,26,' + ((x - 104) / 36 * 0.42).toFixed(2) + ')'; g2.fillRect(0, x, 300, 3); }
    for (x = 236; x < 300; x += 4) { g2.fillStyle = 'rgba(10,12,34,' + ((x - 236) / 64 * 0.3).toFixed(2) + ')'; g2.fillRect(x, 60, 4, 80); }
    g2.fillStyle = 'rgba(10,12,34,0.34)'; g2.fillRect(16, 47, 184, 2); g2.fillRect(112, 24, 66, 2); g2.fillRect(6, 72, 234, 2); for (x = 30; x < 190; x += 32) g2.fillRect(x, 47, 1, 25);
    g2.fillStyle = 'rgba(255,214,190,0.24)'; g2.fillRect(16, 47, 1, 25); g2.fillRect(112, 26, 1, 18); g2.fillRect(4, 66, 1, 40); g2.fillRect(58, 10, 5, 34);      // 左（夜あけの空）からの光
    g2.globalCompositeOperation = 'source-over'; return wear(a[0], 0.5, 3);
  }
  // ================================================================ 背景の描きこみ（2026-12-22）
  //   空・雲・海・島・岩・船・港を、はじめ（岩と雷雲は、はじめて出るとき）に 1 回だけ描いておく（部品は 61_paint.js の R.Paint）。
  //   [0] = 嵐の夜あけ前の色、[1] = 朝の色。Z.day で重ねてまぜる
  var BG = null, PORT = null;
  function img(w, h, fn) { var a = can(w, h); fn(a[1]); return a[0]; }
  function wear(c, al, sd) {      // 絵の中だけに、雨と潮のよごれを重ねる
    var m = can(c.width, c.height), g2 = c.getContext('2d');
    R.Paint.put(m[1], R.Paint.tex('flat', ['#30303c', '#5c5c68', '#808088', '#a4a4ac', '#dcdce4'], { seed: 21, a: 0.7, b: 0.3, st: 0.4 }), 0, 0, c.width, c.height, sd * 37, sd * 11);
    m[1].globalCompositeOperation = 'destination-in'; m[1].drawImage(c, 0, 0);
    g2.save(); g2.globalCompositeOperation = 'overlay'; g2.globalAlpha = al; g2.drawImage(m[0], 0, 0); g2.restore(); return c;
  }
  function buildBg() {
    var q = R.Paint, vn = q.vn, hh = q.hash, b = BG = { cl: [[], []], lt: [[], []], wc: [], cor: [], tc: {}, strip: [] }, i, L, k, y;
    // 空・夜あけの光・紅い月
    b.sky = [q.ramp('#08081c', '#221a40', 5).concat(q.ramp('#2e1e44', '#5a3050', 4)), q.ramp('#3a84de', '#88c6f2', 5).concat(q.ramp('#a8d0ea', '#ffe4b4', 4))].map(function (cols, n) { return img(W, HZ + 6, function (g) { q.sky(g, W, HZ + 6, cols, 5 + n); }); });
    b.glow = img(340, HZ + 6, function (g) { g.fillStyle = 'rgba(255,140,120,0.022)'; for (var n = 0; n < 22; n++) q.disc(g, 110, HZ, 232 * Math.pow((22 - n) / 22, 1.15)); });
    b.moon = q.bake(27, 27, ['#7c1a3a', '#b02c4e', '#d8405e', '#f2586e', '#ff7c88'], function (x, y) { var dx = x - 13, dy = y - 13, d = dx * dx + dy * dy; return d > 178 ? null : 0.7 + (q.fbm(x, y, 8, 8, 3) - 0.5) * 1.1 - dx * 0.012 - (d > 140 ? 0.16 : 0); }, 0.8);
    // 嵐の雲（lt = 稲光に照らされた色）・低くたれこめた雲（この中へ入ると、しびれる）・朝の雲と、沖の入道雲
    for (L = 0; L < 2; L++) for (i = 0; i < 5; i++) {
      var wd = 40 + i * 14 + L * 10, sd = i * 3 + L * 17 + 2, kk = 1.7 + i * 0.16 + L * 0.2;
      b.cl[L].push(q.cloud(wd, 6 + i, L ? '#171228' : '#110d22', L ? '#463c5a' : '#2c2540', sd, -0.16, kk)); b.lt[L].push(q.cloud(wd, 6 + i, '#4c4a80', '#c4ccff', sd, -0.16, kk));
    }
    var Q = []; for (i = 0; i < 40; i++) Q.push([i * 12.8 + (hh(i, 1, 7) - 0.5) * 10, 12 + hh(i, 2, 7) * 11, 10 + hh(i, 3, 7) * 8]);
    b.ceil = q.bake(512, 42, ['#0a0816', '#110d20', '#1a142c', '#281e3c', '#3c2c4c', '#583a54'], function (x, y) {
      var best = y < 10 ? 0.1 : null, m, dx, dy, d; for (m = 0; m < 40; m++) { dx = Math.abs(x - Q[m][0]); if (dx > 256) dx = 512 - dx; dy = y - Q[m][1]; d = dx * dx + dy * dy; if (d < Q[m][2] * Q[m][2]) { d = 0.32 + dy / Q[m][2] * 0.44; if (best === null || d > best) best = d; } }
      return best === null ? null : best + (vn(x, y, 16, 8, 9) - 0.5) * 0.26;
    }, 1);
    for (i = 0; i < 4; i++) b.wc.push(q.cloud(26 + i * 10, 4 + i, '#b8d2ec', '#ffffff', i * 5 + 3, -0.14, 0.9 + i * 0.12));
    var B = []; for (i = 0; i < 5; i++) for (k = 0; k < 10; k++) { var u = (k + 0.5) / 10 * 2 - 1; B.push([60 + i * 102 + u * (34 + hh(i, 1, 9) * 14), 44 - (1 - u * u) * (8 + hh(i, 2, 9) * 22) * (0.5 + hh(i * 11 + k, 3, 9) * 0.6), 6 + hh(i * 11 + k, 4, 9) * 7]); }
    b.bank = q.bake(512, 50, ['#a4c4e4', '#bcd6ee', '#d6e6f4', '#f0f2f2', '#fffaf0'], function (x, y) {
      var best = null, m, dx, dy, d; for (m = 0; m < 50; m++) { dx = x - B[m][0]; if (dx > 256) dx -= 512; if (dx < -256) dx += 512; dy = y - B[m][1]; d = dx * dx + dy * dy; if (d < B[m][2] * B[m][2]) { d = 0.66 - dy / B[m][2] * 0.4 - dx / B[m][2] * 0.2; if (best === null || d > best) best = d; } }
      if (best === null) for (m = 0; m < 50; m++) { dx = Math.abs(x - B[m][0]); if (dx > 256) dx = 512 - dx; if (dx < B[m][2] * 0.92 && y > B[m][1]) best = 0.5; }      // かたまりの下は、すき間をあけない
      return best === null ? null : best - (y > 30 ? (y - 30) / 50 : 0);
    }, 0.9);
    // 海（奥ほど細かい波。横に 256 でくり返す）・夜あけの光の道・近くの海・手前の波
    b.sea = [['#0a1224', '#0e1930', '#14223c', '#1b2d4b', '#263c5e', '#3c5678'], ['#1f6ebe', '#2a7ecc', '#368eda', '#48a2e6', '#6cbaf0', '#a8dcf8']].map(function (cols, n) {
      var t = q.bake(256, 104, cols, function (x, y) {
        var f = y / 104, A = vn(x, y, 16, 2, 31 + n), C = vn(x, y, 32, 4, 33 + n), D = vn(x, y, 64, 8, 35 + n), m = lerp(lerp(A, C, clamp(f * 2.4, 0, 1)), D, clamp(f * 2 - 0.8, 0, 1)) * 0.62 + lerp(A, C, clamp(f * 2 - 0.8, 0, 1)) * 0.38;
        return (n ? 0.62 - f * 0.4 : 0.56 - f * 0.34) + (m - 0.5) * 0.62 + (m > 0.7 ? 0.16 : 0) + (y < 1 ? (n ? 0.3 : 0.12) : 0);
      }, 0.9);
      return img(768, 104, function (g) { g.drawImage(t, 0, 0); g.drawImage(t, 256, 0); g.drawImage(t, 512, 0); });
    });
    for (y = 0, i = 0; y < 104; i++) { k = Math.min(104 - y, 3 + Math.floor(i * 0.7)); b.strip.push([y, k, 0.04 + 0.66 * (y + k / 2) / 104]); y += k; }
    b.path = [['#e8707e', '#ffa898'], ['#fff0b8', '#ffffff']].map(function (c) { return [0, 1].map(function (n) { return img(120, 74, function (g) {
      for (var y = 1; y < 74; y++) for (var i = 0; i < 4; i++) { var ww = 8 + y * 0.6, x0 = 60 + (hh(y, i, 5 + n) - 0.5) * ww * 1.7; g.globalAlpha = 0.62 * (1 - y / 80) * (1 - Math.abs(x0 - 60) / (ww * 1.1)); g.fillStyle = c[y % 3 ? 0 : 1]; g.fillRect(Math.floor(x0), y, 2 + Math.floor(hh(y, i, 9 + n) * 6), 1); }
    }); }); });
    function near(cols, n, hgt) { return q.bake(256, hgt, cols, function (x, y) { var t = lerp(vn(x, y, 16, 2, 41 + n), vn(x, y, 32, 4, 43 + n), clamp(y / 14, 0, 1)); return (y < 1 ? 0.92 : y < 2 ? 0.78 : 0.6 - y / 44 * 0.46) + (t - 0.5) * 0.6 + (t > 0.72 ? 0.14 : 0); }, 0.9); }
    b.near = [near(['#0a1626', '#0f1e34', '#152942', '#1c3a5c', '#2a5078', '#5480a6'], 0, 60), near(['#1a5aa8', '#2068b8', '#2678c8', '#2f8fdc', '#52a8ea', '#a4daf8'], 1, 60), near(['#1a8aa8', '#1c9cb4', '#24b0c0', '#3ad0d0', '#74e4dc', '#c8fff0'], 2, 60)];
    b.front = [near(['#0a1a2e', '#0f2238', '#142c48', '#1c3c5e', '#2e5278', '#6c90b4'], 5, 30), near(['#1a62ae', '#1f70c0', '#2680d0', '#3694e0', '#60b2f2', '#c4eafc'], 6, 30)];
    // うしろの島・与論島（平らな島・畑・家・白い浜・浅い海。34 段めが水平線）・サンゴ
    b.isl = q.peak(284, 28, ['#0c0c1e', '#131328', '#1b1a34', '#262242', '#3a2f52'], function (x) { var p = x - 152, t = p < 0 ? (p + 150) / 150 : p / 130, m = p < 0 ? 48 * t * (1 - t) + 18 * t * t : 18 * (1 - t) * (1 - t) + 52 * t * (1 - t); return 28 - Math.max(0, m + (vn(x, 5, 16, 16, 52) - 0.5) * 4); }, 61);
    b.yoron = img(600, 48, function (g) {
      var T = [[0, 0], [0.08, 0.8], [0.3, 1], [0.55, 0.9], [0.62, 1.15], [0.8, 1], [1, 0]], x, n, X, Y, ww;
      function ht(x) { var u = x / 560, j = 1; while (j < 6 && u > T[j][0]) j++; return 28 * lerp(T[j - 1][1], T[j][1], clamp((u - T[j - 1][0]) / (T[j][0] - T[j - 1][0]), 0, 1)); }
      g.drawImage(q.bake(600, 12, ['#3cc4cc', '#58dcd6', '#8af0e2', '#d0fff2'], function (x, y) { var t = 1 - y / 12 + (vn(x, y, 32, 4, 57) - 0.5) * 0.6; return t * Math.min(1, Math.min(x, 599 - x) / 40) < 0.2 + ((x + y) % 2) * 0.16 ? null : t; }, 1), 0, 36);
      q.inShape(g, q.tex('leaf', ['#1c5a44', '#246a4a', '#2f7c52', '#3f925c', '#5cac6c', '#86c884'], { seed: 1, r: 5, n: 1500 }), 600, 48, function (z) { for (var x = 0; x < 560; x++) { var h = Math.round(ht(x) + (vn(x, 3, 8, 8, 51) - 0.5) * 5 * Math.min(1, ht(x) / 10)); if (h > 0) z.fillRect(20 + x, 34 - h, 1, h); } }, 0);
      for (n = 0; n < 13; n++) {      // 畑（さとうきび・赤土）
        X = 50 + hh(n, 1, 3) * 470; Y = 34 - 5 - hh(n, 2, 3) * Math.max(0, ht(X) - 13); ww = 18 + hh(n, 3, 3) * 26; g.fillStyle = ['#74b464', '#92c470', '#a8a062', '#68aa5e', '#86bc6a'][n % 5]; g.fillRect(Math.round(X), Math.round(Y), Math.round(ww), 3); g.fillStyle = 'rgba(24,72,56,0.4)'; for (x = 2; x < ww; x += 3) g.fillRect(Math.round(X + x), Math.round(Y), 1, 3); g.fillRect(Math.round(X), Math.round(Y) + 3, Math.round(ww), 1);
      }
      for (n = 0; n < 26; n++) { X = Math.round(46 + hh(n, 4, 3) * 480); Y = 31 - Math.round(hh(n, 5, 3) * 8); g.fillStyle = 'rgba(20,60,56,0.5)'; g.fillRect(X, Y + 3, 5, 1); g.fillStyle = '#f6f4ea'; g.fillRect(X, Y, 4, 3); g.fillStyle = '#c4ccd4'; g.fillRect(X + 3, Y, 1, 3); g.fillStyle = n % 3 ? '#e08a5c' : '#c8d4dc'; g.fillRect(X - 1, Y - 1, 6, 1); }      // 家
      for (x = 22; x < 576; x += 2) if (vn(x, 9, 16, 16, 53) > 0.42) { n = 2 + Math.floor(hh(x, 1, 4) * 3); g.fillStyle = hh(x, 2, 4) > 0.5 ? '#1c5644' : '#256a4e'; g.fillRect(x, 33 - n, 3, n + 1); }      // 浜のそばの林
      for (x = 14; x < 586; x++) { n = vn(x, 11, 16, 16, 55) > 0.5 ? 3 : 2; g.fillStyle = '#fff8e6'; g.fillRect(x, 33, 1, n); g.fillStyle = '#ead6b0'; g.fillRect(x, 33 + n, 1, 1); }      // 白い浜
    });
    [['#7a4654', '#a45e6a', '#d08a86', '#f4bcae'], ['#146870', '#1c8486', '#34a6a0', '#7cd6c8'], ['#8a6a4a', '#b08e5c', '#d4b87c', '#f2e2ac']].forEach(function (p, n) { b.cor.push(q.bush(22 + n * 4, 10, p, n + 1), q.bush(16 + n * 3, 8, p, n + 4)); });
    b.rock = q.tex('rock', ['#1a1626', '#282234', '#3a3246', '#4e4458', '#665a6a', '#847484'], { seed: 15, cw: 32, ch: 256 / 11, crack: 1.2 });
    // 止められた船（左上 = 船のまん中 x - 56・海面 - 32）
    SPR.ship = wear(img(116, 48, function (g) {
      var x; poly(g, [4, 20, 102, 20, 114, 12, 106, 46, 10, 46, 2, 26], '#2e3342'); g.globalCompositeOperation = 'source-atop';
      for (x = 14; x < 110; x += 13) { g.fillStyle = 'rgba(8,10,24,0.4)'; g.fillRect(x, 20, 1, 28); g.fillStyle = 'rgba(170,180,220,0.14)'; g.fillRect(x + 1, 20, 1, 28); }
      g.fillStyle = 'rgba(8,10,24,0.4)'; g.fillRect(0, 34, 116, 1); g.fillStyle = 'rgba(8,10,24,0.34)'; g.fillRect(0, 38, 116, 12); g.fillStyle = 'rgba(150,84,64,0.36)'; for (x = 0; x < 9; x++) g.fillRect(8 + x * 12, 28, 1, 4 + (x * 7) % 9);
      g.fillStyle = '#9a2234'; g.fillRect(6, 25, 96, 3); g.fillStyle = '#c23a48'; g.fillRect(6, 25, 96, 1); g.fillStyle = '#5a6074'; g.fillRect(2, 20, 100, 1); g.fillRect(102, 13, 12, 1); g.globalCompositeOperation = 'source-over';
      g.fillStyle = '#3a3f50'; g.fillRect(44, 2, 30, 18); g.fillStyle = '#4e5466'; g.fillRect(46, 4, 26, 3); g.fillStyle = '#5e6478'; g.fillRect(44, 2, 30, 1); g.fillRect(44, 2, 1, 18); g.fillStyle = '#262a38'; g.fillRect(44, 14, 30, 1); g.fillRect(68, 3, 6, 17);
      g.fillStyle = '#4a4e5e'; for (x = 6; x < 44; x += 6) g.fillRect(x, 15, 1, 5); for (x = 78; x < 112; x += 6) g.fillRect(x, 13, 1, 7); g.fillRect(6, 15, 38, 1); g.fillRect(76, 13, 38, 1);      // 手すり
      g.fillStyle = '#322e36'; g.fillRect(18, 14, 12, 6); g.fillStyle = '#46414a'; g.fillRect(18, 14, 12, 1); g.fillRect(24, 14, 1, 6);      // 甲板の箱
    }), 0.55, 5);
  }
  // 横にくり返す絵を、ox だけ左へずらして敷く
  function tile(g, c, ox, y) { var w = c.width, x = -(((Math.round(ox) % w) + w) % w); for (; x < W; x += w) g.drawImage(c, x, y); }
  function tsp(w, seed) {      // 雷雲の絵（d = ふだん・l = 光をためたとき）
    var n = Math.round(w / 2) * 2, v = Math.abs(seed | 0) % 3, key = n * 4 + v, q = R.Paint;
    if (!BG.tc[key]) {
      var e = BG.tc[key] = { k: n / 15, d: q.cloud(n * 1.6, 8, '#05040c', '#241e38', v * 7 + 4, -0.12, n / 15), l: q.cloud(n * 1.6, 8, '#8a7a9a', '#fff2c0', v * 7 + 4, -0.12, n / 15) }, g2 = e.d.getContext('2d'), y = Math.floor(18 * e.k);
      g2.globalCompositeOperation = 'source-atop'; g2.fillStyle = '#4c3f86'; g2.fillRect(0, y - 4, e.d.width, 5); g2.fillStyle = '#8878d0'; g2.fillRect(0, y - 1, e.d.width, 2);      // 底の、紫に光るふち（うしろの雲と見分ける目じるし）
      e.d = outline(e.d, '#6a5cae');
    }
    return BG.tc[key];
  }
  // 岩の柱・アーチの絵（形は前と同じ式。岩の割れ目・右のかげ・左からの夜あけの光・ぬれた根もと・上の草）
  function rockSpr(o) {
    var w = o.w, y0 = Math.floor(o.top) - 3, h = SEA + 20 - y0, a = can(w, h), g2 = a[1], hole = o.k === 'arch', T = [], c, i, e, t2, h0, h1, y, S = o.seed; g2.fillStyle = '#ffffff';
    for (c = -w / 2, i = 0; c < w / 2; c++, i++) {
      e = Math.abs(c) / (w / 2); t2 = o.top + e * e * 10 + hash(S + ((c + 60) | 0) * 7) * 4; T.push(Math.round(t2) - y0);
      if (!hole) { g2.fillRect(i, Math.round(t2) - y0, 1, h); continue; }
      h0 = o.gy + 6 * e * e; h1 = o.gy + o.gh - 2 * e * e; g2.fillRect(i, Math.round(t2) - y0, 1, Math.max(0, Math.round(h0 - t2))); g2.fillRect(i, Math.round(h1) - y0, 1, h);      // 穴（角を丸く）
    }
    g2.save(); g2.globalCompositeOperation = 'source-in'; g2.translate(-(S % 200), -(S % 130)); g2.fillStyle = g2.createPattern(BG.rock, 'repeat'); g2.fillRect(S % 200, S % 130, w, h); g2.restore();
    g2.globalCompositeOperation = 'source-atop';
    for (i = 0; i < w; i++) { e = i / w; g2.fillStyle = e < 0.12 ? 'rgba(255,170,160,0.2)' : e < 0.34 ? 'rgba(8,6,20,0.16)' : 'rgba(8,6,20,' + (e > 0.62 ? (e - 0.62) / 0.38 * 0.5 : 0).toFixed(2) + ')'; g2.fillRect(i, 0, 1, h); }
    for (c = 0; c < 3 + w / 14; c++) { i = Math.round(hash(S + c * 5) * w); y = T[Math.min(w - 1, i)] + 4 + hash(S + c * 11) * 40; for (e = 0; e < 14 + hash(S + c) * 34; e++) { if (hash(S + c * 7 + e) > 0.78) i += hash(S + e * 3 + c) > 0.5 ? 1 : -1; g2.fillStyle = 'rgba(8,6,20,0.55)'; g2.fillRect(i, Math.round(y + e), 1, 1); g2.fillStyle = 'rgba(200,180,200,0.16)'; g2.fillRect(i + 1, Math.round(y + e), 1, 1); } }      // 縦の割れ目
    g2.fillStyle = 'rgba(4,10,26,0.42)'; g2.fillRect(0, h - 34, w, 34); for (i = 0; i < w; i++) { g2.fillStyle = hash(S + i * 9) > 0.5 ? '#2a4c46' : '#203c3a'; g2.fillRect(i, h - 36 + Math.round(hash(S + i * 13) * 3), 1, 3); }      // ぬれた根もとと、のり
    if (hole) for (i = 0; i < w; i++) { e = Math.abs(i - w / 2) / (w / 2); h0 = Math.round(o.gy + 6 * e * e) - y0; h1 = Math.round(o.gy + o.gh - 2 * e * e) - y0; g2.fillStyle = 'rgba(8,6,18,0.6)'; g2.fillRect(i, h0 - 3, 1, 3); g2.fillStyle = 'rgba(220,190,200,0.28)'; g2.fillRect(i, h1, 1, 1); g2.fillStyle = 'rgba(8,6,18,0.3)'; g2.fillRect(i, h1 + 1, 1, 3); }
    for (i = 0; i < w; i++) if (hash(S + i * 5 + 1) > 0.35) { y = 1 + Math.round(hash(S + i * 17) * 4); g2.fillStyle = '#26443a'; g2.fillRect(i, T[i], 1, y); g2.fillStyle = '#48725a'; g2.fillRect(i, T[i], 1, 1); }      // 上の草
    return a[0];
  }
  // 与論港の絵（朝の光。左上 = 港の x・QY - 46）
  function buildPort() {
    var q = R.Paint, Pw = 620, top = QY - 46, a = can(Pw, SEA + 24 - top), g = a[1], y1 = 46, x, i, PL = ['#1c5a40', '#2c7a4e', '#46985a', '#74b86a', '#b4dc88'], LF = ['#1c5240', '#286a4a', '#3a8656', '#5aa468', '#8cc482'];
    q.palm(g, 292, y1, 34, 15, PL, 1); q.palm(g, 322, y1, 28, 14, PL, 3); q.palm(g, 408, y1, 36, 15, PL, 2); q.palm(g, 520, y1, 30, 14, PL, 4);
    [[132, 26, 12], [262, 34, 13], [350, 44, 15], [440, 40, 13], [560, 50, 16]].forEach(function (b, n) { g.drawImage(q.bush(b[1], b[2], LF, n + 1), b[0] - (b[1] >> 1), y1 - b[2] + 2); });
    // 待合所
    var tx = 150; g.fillStyle = '#eef1f3'; g.fillRect(tx, y1 - 30, 96, 30); q.inShape(g, q.tex('flat', ['#c8ced6', '#dce0e4', '#eaedf0', '#f6f7f7', '#ffffff'], { seed: 17, a: 0.5, b: 0.3 }), Pw, 116, function (z) { z.fillRect(tx, y1 - 30, 96, 30); }, 0);
    g.fillStyle = 'rgba(90,110,140,0.4)'; g.fillRect(tx, y1 - 30, 96, 3); g.fillStyle = 'rgba(90,110,140,0.22)'; g.fillRect(tx + 80, y1 - 30, 16, 30); g.fillRect(tx, y1 - 3, 96, 3);
    q.inShape(g, q.tex('brick', ['#184a94', '#1f5cb0', '#2a6ac8', '#3c80dc', '#62a0ee'], { bw: 8, bh: 4, seed: 4 }), Pw, 116, function (z) { z.beginPath(); z.moveTo(tx - 6, y1 - 30); z.lineTo(tx + 48, y1 - 44); z.lineTo(tx + 102, y1 - 30); z.closePath(); z.fill(); }, 0); g.fillStyle = '#143c7c'; g.fillRect(tx - 6, y1 - 31, 108, 1);
    for (x = tx + 8; x < tx + 92; x += 12) { g.fillStyle = '#5a6a80'; g.fillRect(x - 1, y1 - 23, 9, 9); g.fillStyle = '#6cb0dc'; g.fillRect(x, y1 - 22, 7, 7); g.fillStyle = '#b8e4f8'; g.fillRect(x, y1 - 22, 3, 2); g.fillRect(x, y1 - 20, 2, 2); g.fillStyle = '#3a7aa8'; g.fillRect(x + 3, y1 - 17, 4, 2); }
    g.fillStyle = '#4a5a72'; g.fillRect(tx + 43, y1 - 13, 11, 13); g.fillStyle = '#84c0e0'; g.fillRect(tx + 44, y1 - 12, 4, 11); g.fillRect(tx + 49, y1 - 12, 4, 11);
    [tx + 22, tx + 72].forEach(function (bx) { g.fillStyle = '#c8283a'; g.fillRect(bx, y1 - 28, 8, 22); g.fillStyle = '#e04a58'; g.fillRect(bx, y1 - 28, 2, 20); g.fillStyle = '#9a1c2c'; g.fillRect(bx + 6, y1 - 28, 2, 20); g.fillStyle = '#ffd36a'; g.fillRect(bx + 3, y1 - 22, 2, 2); g.fillRect(bx + 2, y1 - 20, 4, 1); g.fillStyle = '#7a1824'; g.fillRect(bx, y1 - 8, 8, 2); });      // 帝国のたれ幕
    // 岸壁: 上の面・コンクリートの箱のつなぎ目・雨だれ・こけ
    g.save(); g.beginPath(); g.rect(0, y1, Pw, 90); g.clip(); q.put(g, q.tex('flat', ['#8e897c', '#a39e90', '#b6b1a4', '#c8c3b6', '#dcd8cc'], { seed: 19, a: 0.6, b: 0.24, st: 0.4 }), 0, y1, Pw, 80); g.restore();
    g.fillStyle = '#ece9de'; g.fillRect(0, y1, Pw, 2); g.fillStyle = '#d2cec0'; g.fillRect(0, y1 + 2, Pw, 1); g.fillStyle = 'rgba(60,56,48,0.6)'; g.fillRect(0, y1 + 3, Pw, 2);
    for (x = 22; x < Pw; x += 26) { g.fillStyle = 'rgba(40,38,34,0.45)'; g.fillRect(x, y1 + 5, 1, 70); g.fillStyle = 'rgba(255,255,250,0.28)'; g.fillRect(x + 1, y1 + 5, 1, 70); }
    g.fillStyle = 'rgba(40,38,34,0.36)'; g.fillRect(0, y1 + 24, Pw, 1); g.fillStyle = 'rgba(255,255,250,0.22)'; g.fillRect(0, y1 + 25, Pw, 1);
    for (i = 0; i < 60; i++) { g.fillStyle = i % 4 ? 'rgba(70,66,56,0.2)' : 'rgba(140,90,60,0.26)'; g.fillRect(Math.round(q.hash(i, 1, 2) * Pw), y1 + 5, 1 + (i % 2), 6 + Math.round(q.hash(i, 2, 2) * 22)); }
    for (x = 0; x < Pw; x++) { i = y1 + 33 + Math.round(q.vn(x, 2, 8, 8, 77) * 7); g.fillStyle = '#5c7a5c'; g.fillRect(x, i, 1, 2); g.fillStyle = q.hash(x, 3, 2) > 0.5 ? '#35594c' : '#2c4c44'; g.fillRect(x, i + 2, 1, 50); }
    for (x = 12; x < Pw; x += 52) { ell(g, x, y1 + 15, 5, 6, 'rgba(40,36,34,0.35)'); ell(g, x, y1 + 14, 4, 5, '#18161a'); ell(g, x, y1 + 14, 2, 2.5, '#4a454a'); g.fillStyle = '#4c484e'; g.fillRect(x - 3, y1 + 11, 1, 4); g.fillStyle = '#5a5650'; g.fillRect(x, y1 + 3, 1, 6); }      // 防げん材のタイヤ
    for (x = 66; x < Pw; x += 64) { g.fillStyle = '#2a2a30'; g.fillRect(x - 2, y1 - 4, 5, 4); g.fillRect(x - 3, y1 - 5, 7, 2); g.fillStyle = '#5c5c68'; g.fillRect(x - 3, y1 - 5, 6, 1); g.fillRect(x - 2, y1 - 3, 1, 3); }      // 係船柱
    // 灯台
    g.fillStyle = '#f4f4f0'; g.fillRect(4, y1 - 34, 9, 34); g.fillStyle = '#e83a3a'; g.fillRect(4, y1 - 26, 9, 4); g.fillRect(4, y1 - 14, 9, 4); g.fillStyle = 'rgba(70,80,110,0.3)'; g.fillRect(10, y1 - 34, 3, 34); g.fillStyle = 'rgba(255,255,255,0.6)'; g.fillRect(5, y1 - 34, 1, 34); g.fillStyle = '#3a4a62'; g.fillRect(7, y1 - 6, 3, 6);
    g.fillStyle = '#3a3a44'; g.fillRect(2, y1 - 40, 13, 6); g.fillStyle = '#6a6a78'; g.fillRect(2, y1 - 35, 13, 1); g.fillStyle = '#e83a3a'; g.fillRect(3, y1 - 44, 11, 4); g.fillStyle = '#ff7a72'; g.fillRect(3, y1 - 44, 11, 1);
    return a[0];
  }
  function buildSmall() {
    SPR.feather = sprite(['....w', '...ww', '..wwg', '.wwwg', 'wwwg.', 'wwg..', 'wg...', 'g....'], { w: '#ffffff', g: '#a8b4c8' });
    SPR.fish = [sprite(['..bb.....', '.bbbbbbo.', 'bbswwwwwo', '.wwwwww..', '..ww.....'], { b: '#3a6ad8', s: '#9ac8ff', w: '#dfe8f6', o: '#10182a' }),
      sprite(['..bbbb...', 'bbbbbbbo.', 'bbswwwwwo', '..wwww...', '.........'], { b: '#3a6ad8', s: '#9ac8ff', w: '#dfe8f6', o: '#10182a' })];
    SPR.flag = [sprite(['rrrrrr', 'rryyrr', 'rrrrr.', 'rrrr..'], { r: '#c8283a', y: '#ffd36a' }), sprite(['rrrrr.', 'rryyrr', 'rrrrrr', '.rrrr.'], { r: '#c8283a', y: '#ffd36a' })];
    SPR.bigflag = [sprite(['rrrrrrrrrr.', 'rrrryyrrrrr', 'rrryyyyrrrr', 'rrrryyrrrr.', 'rrrrrrrrr..', 'rrrrrrrr...'], { r: '#c8283a', y: '#ffd36a' }),
      sprite(['rrrrrrrrr..', 'rrrryyrrrrr', 'rrryyyyrrrr', 'rrrryyrrrrr', 'rrrrrrrrrr.', '.rrrrrrr...'], { r: '#c8283a', y: '#ffd36a' })];      // 港の帝国の旗
    // 漂流物（樽・木箱・板・帆布）
    SPR.barrel = sprite(['.oooooo.', 'obbbbbbo', 'ohhhhhho', 'obbbbbbo', 'obbbbbbo', 'ohhhhhho', 'obbbbbbo', '.oooooo.'], { o: '#2a1a10', b: '#8a5a2a', h: '#4a4a52' });
    SPR.crate = sprite(['ooooooooo', 'oklllllko', 'olklllklo', 'ollklkllo', 'ollklkllo', 'olklllklo', 'oklllllko', 'ooooooooo'], { o: '#3a2410', l: '#b8884a', k: '#6a4a24' });
    SPR.plank = sprite(['ooooooooooooooooo', 'obbbbdbbbbbbdbbbo', 'ooooooooooooooooo'], { o: '#2a1a10', b: '#9a6a3a', d: '#5a3a1a' });
  }
  function build() {
    buildBg(); buildSmall(); FERRY = buildFerry();
    var a = can(W, H); cvLo = a[0]; gLo = a[1]; a = can(W, H); cvHi = a[0]; gHi = a[1];
    built = true;
  }

  // ================================================================ 描く（下の層）
  // 逃げまどう海鳥（画面の位置。小さな「く」の字。嵐では黒っぽく、朝は白く）
  function drawBirds(g) {
    Z.birds.forEach(function (b) {
      var X = Math.round(b.x), Y = Math.round(b.y), up = Math.sin(Z.t * (b.calm ? 0.18 : 0.45) + b.ph) > 0 ? -1 : 0;
      g.fillStyle = b.calm ? '#f4f8ff' : mix('#141024', '#3a3a50', Z.day);
      g.fillRect(X - 2, Y + up, 2, 1); g.fillRect(X, Y, 1, 1); g.fillRect(X + 1, Y + up, 2, 1);
    });
  }
  // 雨のカーテン（遠くを、斜めに流れていく灰色の帯）
  function curtains(g) {
    var S = Z.storm, i; if (S < 0.3 || Z.bossDone && Z.clearT > 200) return;
    var k = clamp((S - 0.3) / 0.5, 0, 1), sl = Z.wind * 7, hh = HZ + 40;
    for (i = 0; i < 4; i++) {
      var px = ((hash(i * 37 + 3) * 900 - Z.camX * (0.18 + i * 0.05) + Z.rainX * 0.02) % 780 + 780) % 780 - 150, wd = 60 + hash(i * 5 + 1) * 80;
      g.save(); g.translate(0, hh); g.transform(1, 0, sl / hh, 1, 0, 0);
      var gr = g.createLinearGradient(px, 0, px + wd, 0); gr.addColorStop(0, 'rgba(140,150,185,0)'); gr.addColorStop(0.5, 'rgba(140,150,185,' + (0.1 + 0.12 * k) + ')'); gr.addColorStop(1, 'rgba(140,150,185,0)');
      g.fillStyle = gr; g.fillRect(px, -hh, wd, hh);
      g.restore();
    }
  }
  function sky(g) {
    var S = Z.storm, D = Z.day, core = clamp((S - 0.7) / 0.3, 0, 1), i;
    if (D < 0.98) g.drawImage(BG.sky[0], 0, 0);
    if (D > 0.02) { g.globalAlpha = D < 0.98 ? D : 1; g.drawImage(BG.sky[1], 0, 0); g.globalAlpha = 1; }
    if (S > 0.05) { g.fillStyle = 'rgba(16,14,30,' + (S * 0.32) + ')'; g.fillRect(0, 0, W, HZ + 6); }
    g.globalAlpha = (1 - D * 0.5) * (1 - core * 0.6); g.drawImage(BG.glow, -30, 0); g.globalAlpha = 1;      // 夜明けの光（左の地平）
    if (D < 0.5 && core < 0.5) { g.fillStyle = 'rgba(255,255,255,' + ((0.5 - D) * (1 - S * 0.6)) + ')'; for (i = 0; i < 40; i++) { var sx0 = (hash(i * 13) * 520 - Z.camX * 0.01) % 500; if (sx0 < 0) sx0 += 500; g.fillRect(Math.round(sx0), Math.round(hash(i * 7) * 90), 1, 1); } }
    // 紅い月（右上。夜明けとともに薄れ、嵐の芯では雲にかくれる）
    var ma = clamp(1 - D * 1.5, 0, 1) * (1 - core * 0.85);
    if (ma > 0.02) {
      var mx = 400 - Z.cx * 0.004, my = 40 + Z.cx * 0.0016;
      mx = Math.round(mx); my = Math.round(my); g.fillStyle = '#ff3c5a'; g.globalAlpha = ma * 0.12; R.Paint.disc(g, mx, my, 27); g.globalAlpha = ma * 0.16; R.Paint.disc(g, mx, my, 20);
      g.globalAlpha = ma; g.drawImage(BG.moon, mx - 13, my - 13);
      g.globalAlpha = 1;
    }
    if (D > 0.3) {      // 朝日（左から昇る）
      var su = clamp((D - 0.3) / 0.7, 0, 1), sy0 = HZ - su * 74, sx1 = 120 - su * 20;
      R.Paint.sun(g, Math.round(sx1), Math.round(sy0), 13, mix('#ffb46a', '#fff6d8', su), '#ffecaa', su);
    }
    if (Z.lit > 0) { g.fillStyle = 'rgba(200,210,255,' + (Z.lit * 0.18 * S) + ')'; g.fillRect(0, 0, W, HZ + 6); }
  }
  function cloudsFar(g) {
    var S = Z.storm, D = Z.day, L, i;
    if (Z.farBolt && S > 0.3) {      // 稲光（big = 近い雷: 太く、ちらついて、枝分かれして、地平の海まで落ちる）
      var fb = Z.farBolt, T = fb.big ? 18 : 14, k = fb.t < 3 ? 1 : 1 - fb.t / T, x = fb.x, y = fb.big ? 0 : 20, n = fb.big ? 13 : 9, bx = x, by = y;
      if (!fb.big || fb.t % 4 < 3) {
        g.lineCap = 'round'; g.beginPath(); g.moveTo(x, y);
        for (i = 0; i < n; i++) { x += (hash(fb.s + i) - 0.5) * (fb.big ? 16 : 12); y += 12; g.lineTo(x, y); if (i === 4) { bx = x; by = y; } }
        if (fb.big) { g.strokeStyle = 'rgba(170,190,255,' + 0.35 * k + ')'; g.lineWidth = 5; g.stroke(); }
        g.strokeStyle = 'rgba(235,240,255,' + (fb.big ? 1 : 0.8) * k + ')'; g.lineWidth = fb.big ? 2 : 1; g.stroke();
        if (fb.big) { g.beginPath(); g.moveTo(bx, by); for (i = 0; i < 4; i++) { bx += 5 + hash(fb.s + 40 + i) * 7; by += 9; g.lineTo(bx, by); } g.lineWidth = 1; g.stroke(); }      // 枝
      }
    }
    for (L = 0; L < 2; L++) {
      var par = 0.08 + L * 0.12, a = clamp(S * 1.3 - L * 0.1, 0, 1);
      if (a <= 0.02) continue;
      g.globalAlpha = a;
      for (i = 0; i < 10; i++) {
        var px = ((hash(i * 17 + L * 5) * 760 - Z.camX * par) % 640 + 640) % 640 - 80, py = 6 + hash(i * 7 + L) * 36 + L * 16, r = 26 + hash(i * 3 + L) * 30;
        var v = Math.min(4, Math.floor((r - 26) / 6)), im = BG.cl[L][v], ix = Math.round(px - im.width / 2), iy = Math.round(py - im.height * 0.5);
        g.drawImage(im, ix, iy);
        if (Z.lit > 0.2) { g.globalAlpha = a * Z.lit * 0.6; g.drawImage(BG.lt[L][v], ix, iy); g.globalAlpha = a; }
      }
      g.globalAlpha = 1;
    }
    var ca = clamp((S - 0.45) / 0.2, 0, 1); if (ca > 0) { g.globalAlpha = ca; tile(g, BG.ceil, Z.camX * 0.45, Math.round(ceil()) - 39); g.globalAlpha = 1; }      // 低くたれこめた雲（下のふちが ceil()。ここへ入ると、しびれる）
    if (D > 0.35) { g.globalAlpha = clamp((D - 0.35) * 1.7, 0, 1); tile(g, BG.bank, Z.camX * 0.012 + 40, HZ - 47); g.globalAlpha = 1; }      // 沖の入道雲
    if (S < 0.6) {      // 朝: 白い小さな雲
      g.globalAlpha = clamp((0.6 - S) * 1.6, 0, 1) * clamp(D, 0, 1);
      for (i = 0; i < 6; i++) { var qx = ((hash(i * 29) * 700 - Z.camX * 0.05) % 600 + 600) % 600 - 60; var wc = BG.wc[i % 4]; g.drawImage(wc, Math.round(qx - wc.width / 2), Math.round(18 + hash(i * 11) * 50)); }
      g.globalAlpha = 1;
    }
  }
  // 遠景: 地平線の海・遠くの島（はじめは後ろに沖の島、朝は前に与論島）・封鎖の船の列
  function far(g) {
    var S = Z.storm, D = Z.day, i, x;
    function rows(c) { BG.strip.forEach(function (s) { g.drawImage(c, ((Math.round(Z.camX * s[2] + Z.t * 0.04) % 256) + 256) % 256, s[0], W, s[1], 0, HZ + s[0], W, s[1]); }); }      // 手前の段ほど、速く流れる
    if (D < 0.98) rows(BG.sea[0]);
    if (D > 0.02) { g.globalAlpha = D < 0.98 ? D : 1; rows(BG.sea[1]); g.globalAlpha = 1; }
    var pk = (Z.t >> 3) & 1; if (D < 0.9) { g.globalAlpha = (1 - D) * (1 - clamp((S - 0.7) / 0.3, 0, 1) * 0.7); g.drawImage(BG.path[0][pk], 20, HZ); }      // 夜あけの光の道
    if (D > 0.4) { g.globalAlpha = (D - 0.4) * 1.4; g.drawImage(BG.path[1][pk], Math.round(60 - clamp((D - 0.3) / 0.7, 0, 1) * 20), HZ); }
    g.globalAlpha = 1;
    // うしろの島（はじめだけ見える。左へ流れて消える）
    var bx = 60 - Z.camX * 0.05;
    if (bx > -200) g.drawImage(BG.isl, Math.round(bx) - 152, HZ - 27);
    // 与論島（ジズを落としたあと、前に見えてくる。平らな島・白い浜・サンゴ礁）
    if (Z.bossDone) {
      var k = clamp((Z.cx - BOSS_X) / (GOALX - BOSS_X), 0, 1), a = clamp(Z.clearT / 240, 0, 1), iw = 140 + k * 420, ix = W + 30 - iw * 0.55 - k * 120, ih = 12 + k * 16;
      g.globalAlpha = a;
      var sc = iw / 560; g.imageSmoothingEnabled = true; if (sc > 0.985) g.drawImage(BG.yoron, Math.round(ix - 20), HZ - 34); else g.drawImage(BG.yoron, ix - 20 * sc, HZ - 34 * sc, 600 * sc, 48 * sc); g.imageSmoothingEnabled = false;
      g.globalAlpha = 1;
    }
    // 封鎖の船の列（帝国の封鎖線のあたり。地平の上に、赤い灯とサーチライト）
    var bl = clamp(1 - Math.abs(Z.cx - 6400) / 2400, 0, 1);
    if (bl > 0 && !Z.bossDone) {
      for (i = 0; i < 7; i++) {
        var sx = ((hash(i * 23) * 900 - Z.camX * 0.06) % 620 + 620) % 620 - 70, w2 = 24 + hash(i * 3) * 20;
        g.globalAlpha = bl; g.fillStyle = '#0c0c1a'; g.fillRect(Math.round(sx), HZ - 4, Math.round(w2), 4); g.fillRect(Math.round(sx + w2 * 0.4), HZ - 9, 6, 5); g.fillRect(Math.round(sx + w2 * 0.6), HZ - 15, 1, 6);
        if ((Z.t >> 4) % 2 === i % 2) { g.fillStyle = '#ff4a5e'; g.fillRect(Math.round(sx + w2 * 0.6), HZ - 16, 2, 2); }
        var ba = -PI / 2 + Math.sin(Z.t * 0.01 + i * 1.7) * 0.6; g.globalAlpha = bl * 0.18; poly(g, [sx + w2 * 0.5, HZ - 9, sx + w2 * 0.5 + Math.cos(ba - 0.05) * 160, HZ - 9 + Math.sin(ba - 0.05) * 160, sx + w2 * 0.5 + Math.cos(ba + 0.05) * 160, HZ - 9 + Math.sin(ba + 0.05) * 160], '#fff0b0');
      }
      g.globalAlpha = 1;
    }
    // 遠くの白波
    g.fillStyle = 'rgba(255,255,255,' + (0.2 + S * 0.3) + ')';
    for (i = 0; i < 40; i++) { var wx2 = (hash(i * 7) * 640 - Z.camX * 0.3 + Z.t * 0.2) % 520; if (wx2 < 0) wx2 += 520; g.fillRect(Math.round(wx2 - 20), Math.round(HZ + 4 + hash(i * 13) * (SEA - HZ - 10)), 2 + (i % 3), 1); }
    if (D > 0.4) { g.fillStyle = 'rgba(255,250,220,' + (D - 0.4) + ')'; for (i = 0; i < 24; i++) { var gx = (hash(i * 31) * 600 + Z.t * 0.3) % 500; g.fillRect(Math.round(gx - 10), Math.round(HZ + 3 + hash(i * 17) * 30), 3, 1); } }      // 朝日のきらめき
  }
  // 近くの海（波打つ面）: 下の層。波の前のふち（手前の波）は、上の層の front()
  function seaNear(g) {
    var D = Z.day, x, y, ci = Math.floor(Z.camX), ys = [];
    var reef = Z.bossDone ? clamp((Z.cx - BOSS_X - 300) / 1200, 0, 1) : 0;
    for (x = 0; x <= W + 3; x++) ys.push(seaAt(Z.camX + x));
    function cols(c, al) { if (al < 0.02) return; g.globalAlpha = al > 0.98 ? 1 : al; for (x = -(ci & 3); x < W; x += 4) g.drawImage(c, (x + ci) & 255, 0, 4, 60, x, Math.round(ys[Math.max(0, x + 2)]), 4, 60); g.globalAlpha = 1; }      // 4 点ずつ、波の高さに合わせて置く
    if (D < 0.98) cols(BG.near[0], 1);
    cols(BG.near[1], D); cols(BG.near[2], reef * 0.8);
    g.fillStyle = 'rgba(255,255,255,' + (0.35 + Z.storm * 0.4) + ')';
    for (x = 0; x < W; x++) { y = ys[x]; var y2 = ys[x + 2]; if (y < y2 - 0.6 && hash((Z.camX + x) | 0) > 0.4) g.fillRect(x, Math.round(y), 1, 2); }      // 波頭の白
    if (reef > 0) { g.globalAlpha = reef * 0.55; for (var i = 0; i < 18; i++) { var cx = ((hash(i * 41) * 700 - Z.camX) % 560 + 560) % 560 - 40; g.drawImage(BG.cor[i % 6], Math.round(cx), Math.round(242 + hash(i * 3) * 9)); } g.globalAlpha = 1; }      // サンゴ
    if (Z.storm > 0.3) {      // 海の面をたたく雨（白い点が、ちらちら）
      g.fillStyle = 'rgba(225,235,255,' + (0.25 + Z.storm * 0.35) + ')';
      for (var j = 0, nn = Math.round(Z.storm * 46); j < nn; j++) { var rx = Math.floor(hash(j * 31 + Z.t * 7) * W); g.fillRect(rx, Math.round(seaAt(Z.camX + rx) + 1 + hash(j * 17 + Z.t * 3) * 30), 1, 1 + (j & 1)); }
    }
  }
  // フェリー（foam = 海を描いたあとの、喫水線の白い泡）
  function drawFerry(g, foam) {
    var X = Math.round(FERRY_X - Z.camX), i; if (X < -310 || X > W) return;
    if (!foam) { g.drawImage(FERRY, X, SEA - 128); return; }
    g.fillStyle = 'rgba(255,255,255,0.6)';
    for (i = 0; i < 9; i++) { var fx = X + 14 + ((Z.t * 0.4 + i * 34) % 270); g.fillRect(Math.round(fx), Math.round(seaAt(Z.camX + fx) - 1 + (i % 2)), 5, 1); }
  }
  // 岩の柱・アーチ（spray = 海を描いたあとの、根もとの白いしぶき。嵐が強いほど高く）
  function drawRock(g, o, spray) {
    var X = Math.round(o.x - Z.camX), w = o.w, c;
    if (X < -w || X > W + w) return;
    if (spray) {
      g.fillStyle = 'rgba(255,255,255,0.75)';
      for (c = 0; c < 8 + Z.storm * 6; c++) g.fillRect(Math.round(X - w / 2 - 3 + hash(o.seed + c + (Z.t >> 3)) * (w + 6)), Math.round(seaAt(o.x) - 2 - hash(c * 5 + (Z.t >> 2)) * (5 + Z.storm * 7)), 2, 2);
      return;
    }
    if (o.sprT !== o.top) { o.spr = rockSpr(o); o.sprT = o.top; }      // 雷でくずれて低くなったら、描き直す
    g.drawImage(o.spr, Math.round(X - w / 2), Math.floor(o.top) - 3);
    if (o.zapped) { g.fillStyle = 'rgba(16,10,20,0.55)'; for (c = -w / 2; c < w / 2; c += 2) g.fillRect(X + c, Math.round(o.top + hash(o.seed + c * 11) * 5), 2, 3); }      // 雷でくずれた所（焦げ）
  }
  // 止められた船（うねりで上下する。o.bob）
  function drawShip(g, o) {
    var X = Math.round(o.x - Z.camX), b = Math.round(o.bob || 0), y0 = SEA - 12 + b;
    if (X < -150 || X > W + 120) return;
    g.drawImage(SPR.ship, X - 56, SEA - 32 + b);
    g.fillStyle = (Z.t >> 5) % 2 ? '#ff6a6a' : '#ffb0a0'; g.fillRect(X - 6, SEA - 22 + b, 3, 2); g.fillRect(X + 2, SEA - 22 + b, 3, 2); g.fillRect(X + 10, SEA - 22 + b, 3, 2);
    o.masts.forEach(function (m) {
      var mx = X + m[0], my = m[1] + b;
      g.strokeStyle = 'rgba(150,150,170,0.55)'; g.lineWidth = 1; g.beginPath(); g.moveTo(mx + 0.5, my + 2); g.lineTo(X - 50, y0); g.moveTo(mx + 0.5, my + 2); g.lineTo(X + 46, y0); g.stroke();
      g.fillStyle = '#5a5e6a'; g.fillRect(mx - 1, my, 3, y0 - my);
      g.fillStyle = '#4a4e5a'; g.fillRect(mx - 16, my + 8, 32, 3); g.fillRect(mx - 11, my + 26, 22, 3);
      g.drawImage(SPR.flag[(Z.t >> 3) % 2], mx + 2, my - 2);
      if ((Z.t >> 4) % 2) { g.fillStyle = '#ff4a5e'; g.fillRect(mx - 1, my - 3, 3, 2); }
    });
    if (o.crane) {
      var c = o.crane, cx = X + c.dx, ct = c.top + b, hk = hook(o), hx = hk[0] - Z.camX, i;
      g.fillStyle = '#8a6a2a'; g.fillRect(cx - 3, ct, 6, y0 - ct);
      for (i = ct; i < y0 - 4; i += 6) { g.fillStyle = '#2a2420'; g.fillRect(cx - 3, i, 6, 1); g.fillRect(cx - 3 + ((i >> 1) % 2) * 5, i, 1, 6); }
      g.fillStyle = '#9a7a30'; g.fillRect(cx - c.L, ct - 2, c.L + 6, 5);
      for (i = cx - c.L; i < cx; i += 8) { g.fillStyle = '#2a2420'; g.fillRect(i, ct - 2, 4, 1); }
      line(g, hk[2] - Z.camX, hk[3], hx, hk[1] - 4, 1, '#c0c4d0');
      g.fillStyle = '#7a7e8c'; g.fillRect(Math.round(hx - 4), Math.round(hk[1] - 5), 8, 6); g.fillStyle = '#c8283a'; g.fillRect(Math.round(hx - 2), Math.round(hk[1]), 4, 3);
      g.strokeStyle = '#9aa0ae'; g.lineWidth = 2; g.beginPath(); g.arc(hx, hk[1] + 4, 3, 0, PI); g.stroke();
    }
  }
  function shipFoam(g, o) {      // 海を描いたあとの、船の喫水線の白い泡
    var X = o.x - Z.camX, i; if (X < -70 || X > W + 70) return;
    g.fillStyle = 'rgba(255,255,255,0.55)';
    for (i = 0; i < 7; i++) { var fx = X - 50 + ((Z.t * 0.5 + i * 15) % 104); g.fillRect(Math.round(fx), Math.round(seaAt(Z.camX + fx) - 1), 4, 1); }
  }
  // 探照灯の光（ふだんは白っぽく、つかまりかけると明るく、見つかったら赤く）と、艦橋の上の灯
  function drawBeam(g, o) {
    var L = o.light, s = lightSrc(o), X = s[0] - Z.camX, Y = s[1], R2 = 330; if (X < -340 || X > W + 340) return;
    var red = L.red > 0, col = red ? '255,70,80' : '255,244,200', al = red ? 0.3 : 0.13 + Math.min(1, L.lock / 26) * 0.22, a1 = L.ang - 0.085, a2 = L.ang + 0.085;
    var gr = g.createRadialGradient(X, Y, 2, X, Y, R2); gr.addColorStop(0, 'rgba(' + col + ',' + al + ')'); gr.addColorStop(1, 'rgba(' + col + ',0)');
    g.fillStyle = gr; g.beginPath(); g.moveTo(X, Y); g.lineTo(X + Math.cos(a1) * R2, Y + Math.sin(a1) * R2); g.lineTo(X + Math.cos(a2) * R2, Y + Math.sin(a2) * R2); g.closePath(); g.fill();
    g.fillStyle = '#2a2e3a'; g.fillRect(Math.round(X - 3), Math.round(Y - 1), 6, 4);
    disc(g, X + Math.cos(L.ang) * 2, Y + Math.sin(L.ang) * 2, 2, red ? ((Z.t >> 2) % 2 ? '#ff4a5e' : '#ffd0d0') : '#fff6c8');
  }
  // 漂流物（toss の予告 = 海の波紋。fly の予告 = 右のふちの「！」は HUD に描く）
  function drawDeb(g, o) {
    var X = o.x - Z.camX;
    if (o.t < 0) {
      if (o.mode === 'toss') {
        var k = (o.t + 40) / 40, sy = seaAt(o.x); if (k <= 0) return;
        g.strokeStyle = 'rgba(255,255,255,' + (0.3 + k * 0.5) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, sy + 1, 5 + k * 8, 1.5 + k * 1.5, 0, 0, PI * 2); g.stroke();
        if ((o.t >> 2) % 2) { g.fillStyle = 'rgba(255,255,255,0.75)'; g.fillRect(Math.round(X - 6 + hash(o.t + 99) * 12), Math.round(sy - 2), 2, 2); }
      }
      return;
    }
    if (X < -20 || X > W + 30) return;
    g.save(); g.translate(Math.round(X), Math.round(o.y)); g.rotate(o.rot);
    if (o.kind === 'barrel') g.drawImage(SPR.barrel, -4, -4);
    else if (o.kind === 'crate') g.drawImage(SPR.crate, -4, -4);
    else if (o.kind === 'plank') g.drawImage(SPR.plank, -8, -1);
    else {      // 帆布（帝国の船の帆。はためく）
      var f = Math.sin(o.t * 0.5) * 3;
      poly(g, [-8, -5 + f * 0.3, 8, -4 - f, 7, 5 + f * 0.5, -7, 4 - f * 0.4], '#b8a888');
      line(g, -8, -5 + f * 0.3, 8, -4 - f, 1, '#4a3e2a'); g.fillStyle = '#9a2234'; g.fillRect(-4, -1, 8, 2);
    }
    g.restore();
  }
  function drawChunk(g, o) {      // くずれた岩のかけら
    var X = o.x - Z.camX, r = o.r; if (X < -10 || X > W + 10) return;
    g.save(); g.translate(Math.round(X), Math.round(o.y)); g.rotate(o.rot);
    poly(g, [-r, -r * 0.4, -r * 0.3, -r, r * 0.8, -r * 0.6, r, r * 0.5, 0, r, -r * 0.8, r * 0.6], '#4a4252'); poly(g, [-r * 0.3, -r, r * 0.8, -r * 0.6, r * 0.2, -r * 0.1], '#6a6070');
    g.restore();
  }
  // 海の竜巻（雲の根もと・らせんの帯・先のしぶき。先が上がっているあいだは、海の上に渦の跡）
  //   帯は、ななめに巻きつく筋（手前に来た筋だけ描く）。雲の近くは暗く、海の近くはしぶきで白っぽい。左がかげ、右のふちが明るい
  function drawTwist(g, o) {
    var X = o.x - Z.camX, top = twTop(), tip = twTip(o), sea = seaAt(o.x), y, i, s; if (X < -70 || X > W + 70) return;
    var tc = tsp(36, o.ph * 97); g.drawImage(tc.d, Math.round(X - tc.d.width / 2), Math.round(top + 6 - 18 * tc.k));
    for (y = Math.round(top); y < tip; y += 2) {
      var f = clamp((y - top) / Math.max(1, sea - top), 0, 1), hw = twHalf(o, y) * clamp((tip - y) / 12, 0.35, 1), cx = twCx(o, y) - Z.camX;
      var x0 = Math.round(cx - hw), w = Math.max(1, Math.round(hw * 2));
      g.fillStyle = 'rgba(' + Math.round(50 + 44 * f) + ',' + Math.round(54 + 48 * f) + ',' + Math.round(82 + 50 * f) + ',0.8)'; g.fillRect(x0, y, w, 2);
      g.fillStyle = 'rgba(14,12,30,0.3)'; g.fillRect(x0, y, Math.max(1, Math.round(w * 0.3)), 2);
      for (s = 0; s < 2; s++) {      // 巻きつく筋: 上へ流れて見える
        var a2 = y * 0.16 + Z.t * 0.25 + o.ph + s * PI, c2 = Math.cos(a2); if (c2 <= 0) continue;
        var sw = Math.max(1, Math.round(hw * 0.5 * (0.4 + 0.6 * c2)));
        g.fillStyle = 'rgba(196,206,232,' + ((0.3 + 0.32 * f) * (0.5 + 0.5 * Math.sin(y * 0.07 - Z.t * 0.05 + s * 2))).toFixed(2) + ')'; g.fillRect(Math.round(cx + Math.sin(a2) * hw * 0.8 - sw / 2), y, sw, 2);      // 筋の濃さを、ゆっくりむらにする
      }
      g.fillStyle = 'rgba(210,220,240,0.45)'; g.fillRect(Math.round(cx + hw - 1), y, 1, 2);
      if ((y >> 1) % 3 === 0) { var wv = hash(y * 13 + (Z.t >> 2) + (o.ph * 97 | 0)); if (wv > 0.45) { g.fillStyle = 'rgba(150,160,192,0.35)'; g.fillRect(Math.round(wv > 0.72 ? cx + hw + 1 + (wv * 40 | 0) % 4 : cx - hw - 3 - (wv * 40 | 0) % 4), y, 2, 1); } }      // ふちの細かいちぎれ
    }
    for (i = 0; i < 5; i++) {      // 渦に巻かれて上っていく木切れ
      var yy = tip - 6 - ((Z.t * 0.7 + i * 37) % Math.max(10, tip - top - 14)), ang = Z.t * 0.16 + i * 1.3;
      g.fillStyle = Math.sin(ang) > 0 ? '#2a2018' : '#5a4630'; g.fillRect(Math.round(twCx(o, yy) - Z.camX + Math.cos(ang) * (twHalf(o, yy) + 3)), Math.round(yy), 2, 1);
    }
    if (sea - tip < 12) { for (i = 0; i < 16; i++) { var a = hash(i * 7 + (Z.t >> 1)) * PI * 2, rr = 8 + hash(i * 3 + (Z.t >> 2)) * 18; g.fillStyle = 'rgba(235,245,255,0.8)'; g.fillRect(Math.round(X + Math.cos(a) * rr), Math.round(sea - 3 - Math.abs(Math.sin(a)) * rr * 0.7), 2, 2); } }
    else { g.strokeStyle = 'rgba(220,235,255,' + (0.3 + 0.3 * Math.sin(Z.t * 0.2)) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, sea, 18, 3, 0, 0, PI * 2); g.stroke(); }
  }
  function drawDrone(g, o) {
    var X = Math.round(o.x - Z.camX), Y = Math.round(o.y), a = o.ang, L = 140;
    if (X < -150 || X > W + 40) return;
    poly(g, [X, Y + 3, X + Math.cos(a - 0.3) * L, Y + 3 + Math.sin(a - 0.3) * L, X + Math.cos(a + 0.3) * L, Y + 3 + Math.sin(a + 0.3) * L], o.lock > 0 ? 'rgba(255,60,80,' + (0.1 + o.lock / 32 * 0.22) + ')' : 'rgba(255,240,170,0.1)');
    g.fillStyle = '#1a1a26'; g.fillRect(X - 6, Y - 2, 12, 5); g.fillStyle = '#3a3a4e'; g.fillRect(X - 5, Y - 2, 10, 2);
    g.fillStyle = '#2a2a38'; g.fillRect(X - 9, Y - 3, 4, 1); g.fillRect(X + 5, Y - 3, 4, 1);
    g.fillStyle = 'rgba(200,210,230,0.7)'; var r = (Z.t >> 1) % 2 ? 4 : 2; g.fillRect(X - 7 - r, Y - 5, r * 2, 1); g.fillRect(X + 7 - r, Y - 5, r * 2, 1);
    g.fillStyle = o.lock > 0 && (o.lock >> 2) % 2 ? '#ffffff' : '#ff3a4e'; g.fillRect(X - 1, Y + 1, 3, 2);
    if (o.lock > 8 && (o.lock >> 2) % 2) { g.fillStyle = '#ff4a5e'; g.fillRect(X - 1, Y - 13, 2, 6); g.fillRect(X - 1, Y - 6, 2, 2); }
  }
  function drawNet(g, o) {
    var X = Math.round(o.x - Z.camX), y0 = Math.round(o.y0 + o.oy), y1 = Math.round(Math.min(o.y1 + o.oy, SEA + 6)), y;
    if (X < -20 || X > W + 20) return;
    g.fillStyle = 'rgba(30,50,80,0.45)'; g.fillRect(X - 4, y0, 8, y1 - y0);
    g.strokeStyle = 'rgba(150,200,235,0.75)'; g.lineWidth = 1; g.beginPath();
    for (y = y0; y < y1; y += 4) { g.moveTo(X - 4, y); g.lineTo(X + 4, y + 4); g.moveTo(X + 4, y); g.lineTo(X - 4, y + 4); }
    g.stroke();
    g.fillStyle = '#6a7080'; g.fillRect(X - 5, y0, 1, y1 - y0); g.fillRect(X + 4, y0, 1, y1 - y0);
    for (var i = 0; i < 3; i++) { var sy = y0 + hash(i * 7 + (Z.t >> 2) + o.x) * (y1 - y0); g.fillStyle = (Z.t + i) % 3 ? '#bff6ff' : '#ffffff'; g.fillRect(X - 3 + (i * 3) % 7, Math.round(sy), 2, 2); }      // 電気
    if (o.y1 >= SEA) {      // 海から立つ網: 浮き・柱・赤い灯
      ell(g, X, SEA - 1, 6, 3, '#c8283a'); g.fillStyle = '#f0f0f0'; g.fillRect(X - 5, SEA - 2, 10, 1);
      g.fillStyle = '#4a4e5a'; g.fillRect(X - 1, y0 - 6, 2, 6); g.fillStyle = (Z.t >> 4) % 2 ? '#ff4a5e' : '#7a2030'; g.fillRect(X - 1, y0 - 8, 2, 2);
    } else {      // 空につるされた網: 上と下にドローン
      [y0 - 4, y1 + 3].forEach(function (dy) { g.fillStyle = '#1a1a26'; g.fillRect(X - 6, dy - 2, 12, 4); g.fillStyle = 'rgba(200,210,230,0.7)'; var r = (Z.t >> 1) % 2 ? 4 : 2; g.fillRect(X - 7 - r, dy - 4, r * 2, 1); g.fillRect(X + 7 - r, dy - 4, r * 2, 1); g.fillStyle = '#ff3a4e'; g.fillRect(X - 1, dy, 2, 1); });
    }
  }
  function drawAir(g, o) {
    var X = Math.round(o.x - Z.camX), Y = Math.round(o.y);
    if (X < -60 || X > W + 60) return;
    poly(g, [X - 26, Y, X - 40, Y - 11, X - 34, Y], '#2a2638'); poly(g, [X - 26, Y + 2, X - 40, Y + 11, X - 34, Y + 2], '#2a2638');
    ell(g, X, Y, 30, 10, '#3a3648'); ell(g, X + 2, Y - 3, 25, 5, '#4e4a60'); g.fillStyle = '#9a2234'; g.fillRect(X - 24, Y + 1, 48, 2);
    disc(g, X + 8, Y - 2, 3, '#ffd36a'); disc(g, X + 8, Y - 2, 1.5, '#3a2a10');
    g.fillStyle = '#26222e'; g.fillRect(X - 10, Y + 9, 20, 6); g.fillStyle = '#ffb060'; g.fillRect(X - 7, Y + 11, 3, 2); g.fillRect(X - 1, Y + 11, 3, 2); g.fillRect(X + 5, Y + 11, 3, 2);
    g.fillStyle = '#5a5468'; g.fillRect(X - 16, Y + 13, 7, 2);
    g.fillStyle = 'rgba(200,200,220,0.7)'; var r = (Z.t >> 1) % 2 ? 6 : 3; g.fillRect(X - 42, Y - r, 1, r * 2);
  }
  function drawWhale(g, o) {
    if (o.wait) return;
    var X = Math.round(o.x - Z.camX), t = o.t, sb = seaAt(o.x), up = t < 60 ? t / 60 : t < 170 ? 1 : Math.max(0, 1 - (t - 170) / 40), top = sb + 8 - up * 16, i;
    if (X < -80 || X > W + 80) return;
    g.fillStyle = mix('#22324a', '#3a5a7a', Z.day); g.beginPath(); g.ellipse(X, top + 14, 44, 15, 0, PI, 2 * PI); g.fill();
    g.fillStyle = mix('#3a4e6a', '#5a7a9a', Z.day); g.beginPath(); g.ellipse(X - 4, top + 8, 30, 5, 0, PI, 2 * PI); g.fill();
    g.fillStyle = 'rgba(220,230,255,0.5)'; for (i = 0; i < 5; i++) g.fillRect(X - 20 + i * 9, Math.round(top + 6 + (i % 2)), 2, 1);
    if (t > 170 && t < 232) { var ft = (t - 170) / 62, fy = sb - Math.sin(ft * PI) * 20; poly(g, [X - 40, sb + 2, X - 46, fy, X - 58, fy - 6, X - 50, fy + 2, X - 40, fy - 8, X - 34, fy], mix('#22324a', '#3a5a7a', Z.day)); }      // 尾びれ
    if (o.top != null) {      // 潮ふき
      var sx = X + 6, h0 = top + 2;
      for (var y = Math.round(o.top); y < h0; y += 2) { var wv = Math.sin(y * 0.4 + Z.t * 0.3) * 2, wd = 3 + (h0 - y) * 0.02; g.fillStyle = (y >> 1) % 3 ? 'rgba(235,248,255,0.85)' : 'rgba(170,220,255,0.75)'; g.fillRect(Math.round(sx - wd + wv), y, Math.round(wd * 2), 2); }
      for (i = 0; i < 10; i++) { var a = -PI / 2 + (hash(i * 7) - 0.5) * 2.2, rr = 6 + hash(i + (Z.t >> 2)) * 10; g.fillStyle = 'rgba(235,248,255,0.8)'; g.fillRect(Math.round(sx + Math.cos(a) * rr), Math.round(o.top + 2 + Math.sin(a) * rr * 0.6 + hash(i * 3 + (Z.t >> 2)) * 6), 2, 2); }
    }
  }
  function drawWave(g, o) {
    if (o.wait || o.top == null) return;
    var X = Math.round(o.x - Z.camX), top = o.top, sb = o.base || SEA, c = mix('#1e3a5e', '#2f8fdc', Z.day);
    if (X < -50 || X > W + 50) return;
    if (o.t < 50) { g.fillStyle = c; g.beginPath(); g.ellipse(X, sb + 2, 28, Math.max(1, sb + 2 - top), 0, PI, 2 * PI); g.fill(); if ((o.t >> 3) % 2) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.fillRect(X - 10, Math.round(top), 20, 1); } return; }
    //   立ち上がった水の壁: 上ほど薄く明るい・右（風下の反対）はかげ・中を泡の筋が上る（くずれるときは下る）・頭は白い泡で、しぶきが風に飛ぶ
    var h = Math.max(8, sb - top), fall = o.t >= 110, i, k, wdx = Z.wind < 0 ? -1 : 1, peak = o.t >= 70 && o.t < 116, N = 16, L = [], Rr = [];
    for (k = 0; k <= N; k++) {      // ふちは、すそが広がり、ゆらゆら波打つ
      var f = k / N, yk = sb + 8 - (sb + 4 - top) * f, s1 = Math.sqrt(f), wob = (1 - f * 0.5) * 1.8;
      L.push([X - lerp(30, 8, s1) + Math.sin(yk * 0.21 + Z.t * 0.35) * wob, yk]); Rr.push([X + lerp(32, 10, s1) + Math.sin(yk * 0.27 - Z.t * 0.3 + 1) * wob, yk]);
    }
    g.save(); g.fillStyle = c; g.beginPath(); g.moveTo(L[0][0], L[0][1]);
    for (k = 1; k <= N; k++) g.lineTo(L[k][0], L[k][1]);
    g.quadraticCurveTo(X - 3, top - 5, X + 4, top - 3); g.quadraticCurveTo(X + 9, top - 1, Rr[N][0], Rr[N][1]);
    for (k = N - 1; k >= 0; k--) g.lineTo(Rr[k][0], Rr[k][1]);
    g.closePath(); g.fill();
    g.clip();
    var gy = g.createLinearGradient(0, top, 0, sb); gy.addColorStop(0, 'rgba(236,248,255,0.72)'); gy.addColorStop(0.22, 'rgba(196,232,255,0.3)'); gy.addColorStop(0.55, 'rgba(120,190,235,0.08)'); gy.addColorStop(1, 'rgba(120,190,235,0)');
    g.fillStyle = gy; g.fillRect(X - 34, top - 6, 70, h + 16);
    var gx = g.createLinearGradient(X - 16, 0, X + 26, 0); gx.addColorStop(0, 'rgba(170,222,252,0.22)'); gx.addColorStop(0.45, 'rgba(0,0,0,0)'); gx.addColorStop(1, 'rgba(4,10,28,0.4)');
    g.fillStyle = gx; g.fillRect(X - 34, top - 6, 70, h + 16);
    for (i = 0; i < 20; i++) {      // 泡の筋
      var yy = top + 4 + (((hash(i * 13) * h + (fall ? 1 : -1.4) * Z.t) % h) + h) % h, ln = 2 + (hash(i * 3) * 7 | 0);
      g.fillStyle = 'rgba(235,248,255,' + (0.2 + 0.45 * (1 - (yy - top) / h)).toFixed(2) + ')'; g.fillRect(Math.round(X - 16 + hash(i * 7) * 28), Math.round(yy), ln, 1);
    }
    g.restore();
    g.lineWidth = 1; g.setLineDash([5, 4]); g.lineDashOffset = (fall ? 0.6 : -0.9) * Z.t;      // ふちを流れる泡（立ち上がるときは上へ、くずれるときは下へ）
    g.strokeStyle = 'rgba(225,244,255,0.55)'; g.beginPath(); g.moveTo(L[0][0] + 1, L[0][1]); for (k = 1; k <= N; k++) g.lineTo(L[k][0] + 1, L[k][1]); g.stroke();
    g.strokeStyle = 'rgba(200,232,255,0.32)'; g.beginPath(); g.moveTo(Rr[0][0] - 1, Rr[0][1]); for (k = 1; k <= N; k++) g.lineTo(Rr[k][0] - 1, Rr[k][1]); g.stroke();
    g.setLineDash([]); g.lineDashOffset = 0;
    g.fillStyle = 'rgba(242,250,255,0.94)';      // 頭の白い泡
    for (i = 0; i < 7; i++) { g.beginPath(); g.arc(X - 10 + i * 3.3, top + 1.5 + Math.sin(i * 1.7 + Z.t * 0.3) * 1.5, 2.4 + hash(i * 11) * 1.8, 0, PI * 2); g.fill(); }
    for (i = 0; i < 5; i++) g.fillRect(Math.round(X - 9 + hash(i * 17) * 18), Math.round(top + 4 + hash(i * 9 + (Z.t >> 3)) * 8), 2, 2);      // こぼれる泡
    var nS = peak ? 26 : 12;
    for (i = 0; i < nS; i++) {      // 風に飛ぶしぶき
      var k2 = hash(i * 5 + (Z.t >> 2)), up = hash(i * 3 + (Z.t >> 1));
      g.fillStyle = i % 3 ? 'rgba(235,248,255,0.8)' : 'rgba(255,255,255,0.95)';
      g.fillRect(Math.round(X - 4 + (k2 - 0.4) * 22 + wdx * up * (peak ? 22 : 12)), Math.round(top - 2 - up * (peak ? 16 : 8) + k2 * 6), 2, i % 4 ? 1 : 2);
    }
  }
  function tcloud(g, X, Y, w, ch, seed) {      // 雷雲（ch = ため具合 0〜1）
    var tc = tsp(w, seed), tx = Math.round(X - tc.d.width / 2), ty = Math.round(Y + w * 0.4 - 18 * tc.k), al = g.globalAlpha;
    g.drawImage(tc.d, tx, ty); if (ch > 0) { g.globalAlpha = al * ch * 0.5; g.drawImage(tc.l, tx, ty); g.globalAlpha = al; }
    if (ch > 0) {
      var gl = g.createRadialGradient(X, Y + 4, 2, X, Y + 4, w * 1.1); gl.addColorStop(0, 'rgba(255,244,170,' + (ch * 0.75) + ')'); gl.addColorStop(1, 'rgba(255,244,170,0)');
      g.fillStyle = gl; g.fillRect(X - w * 1.2, Y - w, w * 2.4, w * 2);
      if ((Z.t + seed) % 6 < 2) { g.fillStyle = '#fffbe0'; g.fillRect(Math.round(X + (hash(Z.t + seed) - 0.5) * w), Math.round(Y + hash(Z.t * 3 + seed) * 8), 3, 1); }
      if (ch > 0.68 && (Z.t >> 2) % 2) { g.fillStyle = 'rgba(255,240,170,0.3)'; for (var y = Y + 14; y < SEA; y += 7) g.fillRect(Math.round(X), y, 1, 4); }      // 落ちる所の印
    }
  }
  function drawFish(g, o) {
    var X = Math.round(o.x - Z.camX);
    if (o.t < 0) { var k = (o.t + 40) / 40; if (k > 0) { g.strokeStyle = 'rgba(255,255,255,' + (0.3 + k * 0.4) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(X, SEA + 1, 4 + k * 6, 1.5 + k, 0, 0, PI * 2); g.stroke(); } return; }
    g.save(); g.translate(X, Math.round(o.y)); g.rotate(Math.atan2(o.vy, o.vx) + PI); g.drawImage(SPR.fish[(o.t >> 2) % 2], -4, -2); g.restore();
  }
  function drawBoss(g, B) {
    var X = Math.round(B.x - Z.camX), Y = Math.round(B.y), t = Z.t, white = B.inv > 0 && (B.inv >> 1) % 2;
    if (X < -150 || X > W + 150) return;
    var hull = white ? '#ffffff' : '#3a3448', hull2 = white ? '#ffe8e8' : '#4e4862', dark = '#221e2e', i;
    g.save(); g.translate(X, Y);
    if (B.dead) g.rotate(Math.min(0.55, B.deadT * 0.004)); else if (B.stun > 0) g.rotate(Math.sin(B.stun * 0.3) * 0.05);
    poly(g, [-58, -4, -86, -22, -80, -6, -90, -2, -80, 4, -86, 18, -58, 6], dark);      // 尾羽
    var wf = Math.sin(t * 0.05) * 6;
    poly(g, [-14, -12, -46, -40 - wf, -34, -36 - wf, -26, -14], '#2a2638');      // 向こうの翼
    ell(g, 0, 0, 62, 17, hull); ell(g, 2, -6, 54, 8, hull2);
    for (i = -48; i <= 48; i += 12) { var hh = Math.sqrt(Math.max(0, 1 - (i * i) / (62 * 62))) * 16; g.fillStyle = 'rgba(20,16,30,0.45)'; g.fillRect(i, Math.round(-hh), 1, Math.round(hh * 2)); }
    g.fillStyle = '#9a2234'; g.fillRect(-56, 3, 112, 3);
    disc(g, 12, -5, 5, '#ffd36a'); disc(g, 12, -5, 2.5, '#3a2a10');
    poly(g, [56, -11, 76, -7, 88, 0, 76, 5, 56, 11], hull2); poly(g, [76, -6, 96, 1, 76, 5], '#c8a040');      // 鳥の頭とくちばし
    g.fillStyle = (t >> 3) % 2 ? '#ff4a5e' : '#ffb0b8'; g.fillRect(70, -4, 3, 2);
    poly(g, [-10, -12, -40, -44 + wf, -28, -40 + wf, -20, -14], dark);      // こちらの翼
    g.fillStyle = dark; g.fillRect(-28, 15, 56, 11);
    for (i = -22; i < 24; i += 8) { g.fillStyle = '#ffb060'; g.fillRect(i, 18, 4, 3); }
    g.fillStyle = '#5a5468'; g.fillRect(-36, 21, 10, 3); g.fillRect(26, 21, 10, 3);
    if (B.tel > 0 && (B.tel >> 2) % 2) { disc(g, -36, 22, 4, '#ffd36a'); }
    g.fillStyle = 'rgba(210,210,230,0.75)'; var r = (t >> 1) % 2 ? 9 : 4; g.fillRect(-66, -r, 2, r * 2);
    g.restore();
  }
  // 与論港: 高いコンクリートの岸壁（上の面が QY。二人はここに降りる）・灯台・待合所・帝国の旗とたれ幕。海を描く前に描く（海が、岸壁の下をかくす）
  function drawPort(g) {
    if (!Z.port) return; var X = Math.round(Z.port.x - Z.camX); if (X > W + 20) return;
    if (!PORT) PORT = buildPort(); g.drawImage(PORT, X, QY - 46);
    [128, 262, 330].forEach(function (fx, k) { var px = X + fx; g.fillStyle = '#5a5e6a'; g.fillRect(px, QY - 40, 1, 40); g.drawImage(SPR.bigflag[((Z.t >> 3) + k) % 2], px + 1, QY - 40); });      // 帝国の旗
    if ((Z.t >> 4) % 2) { g.fillStyle = 'rgba(255,240,170,0.95)'; g.fillRect(X + 6, QY - 39, 5, 4); }
  }
  function drawItems(g) {
    Z.items.forEach(function (it) {
      var X = Math.round(it.x - Z.camX); if (X < -10 || X > W + 10) return;
      if (it.k === 'feather') {
        var yy = Math.round(it.y + Math.sin((Z.t + it.x) / 14) * 2);
        g.fillStyle = 'rgba(255,255,255,' + (0.15 + 0.1 * Math.sin(Z.t / 8 + it.x)) + ')'; g.beginPath(); g.arc(X, yy, 7, 0, PI * 2); g.fill();
        g.drawImage(SPR.feather, X - 2, yy - 4);
      } else {
        var Y = Math.round(it.y), p = 0.5 + 0.5 * Math.sin(Z.t / 6);
        g.fillStyle = 'rgba(120,255,230,' + (0.2 + p * 0.2) + ')'; g.beginPath(); g.arc(X, Y, 9, 0, PI * 2); g.fill();
        disc(g, X, Y, 4.5, '#7af0e0'); disc(g, X - 1.5, Y - 1.5, 1.5, '#ffffff'); g.fillStyle = '#ffffff'; g.fillRect(X - 1, Y + 6 + (Z.t >> 3) % 3, 1, 1);
      }
    });
  }
  function drawShots(g) {
    Z.flak.forEach(function (f) {
      if (f.t < 0) return;
      var k = f.t / f.T, r = 30 - k * 12, X = Math.round(f.sx), Y = Math.round(f.y);
      g.fillStyle = 'rgba(255,60,80,' + (0.06 + k * 0.12) + ')'; g.beginPath(); g.arc(X, Y, 18, 0, PI * 2); g.fill();
      g.strokeStyle = (f.t >> 2) % 2 ? '#ff4a5e' : '#ffd0d8'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, r, 0, PI * 2); g.stroke();
      g.fillStyle = '#ff4a5e'; g.fillRect(X - 4, Y, 9, 1); g.fillRect(X, Y - 4, 1, 9);
    });
    Z.shots.forEach(function (s) {
      var X = Math.round(s.x - Z.camX), Y = Math.round(s.y);
      if (s.bomb) { disc(g, X, Y, 3.5, '#1a1622'); g.fillStyle = (s.t >> 2) % 2 ? '#ff4a5e' : '#ffd36a'; g.fillRect(X - 1, Y - 1, 2, 2); }
      else { disc(g, X, Y, (s.r || 3) + 1, 'rgba(255,120,80,0.5)'); disc(g, X, Y, s.r || 3, '#ffb070'); g.fillStyle = '#fff4d0'; g.fillRect(X - 1, Y - 1, 2, 2); }
    });
  }
  function drawLo() {
    var g = gLo, sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    g.save(); g.translate(0, Math.round(sh));
    sky(g); cloudsFar(g); drawBirds(g); far(g); curtains(g);
    if (Z.bclouds) Z.bclouds.forEach(function (c, i) { g.globalAlpha = 1 - (c.fade || 0); tcloud(g, c.sx, c.y, 34, c.ch, i * 17); g.globalAlpha = 1; });
    Z.obs.forEach(function (o) { if (o.k === 'cloud') tcloud(g, o.x - Z.camX, o.y, o.w, o.ch, o.seed); });
    // 海に根もとがあるもの（このあと描く海の面が、下の方をかくす。うねりで海面が上下しても、根もとが浮かないように）
    drawFerry(g, false); drawPort(g);
    Z.obs.forEach(function (o) {
      switch (o.k) {
        case 'rock': case 'arch': drawRock(g, o, false); break;
        case 'ship': drawShip(g, o); break;
        case 'whale': drawWhale(g, o); break;
        case 'wave': drawWave(g, o); break;
      }
    });
    seaNear(g); drawFerry(g, true);
    Z.obs.forEach(function (o) {
      switch (o.k) {
        case 'rock': case 'arch': drawRock(g, o, true); break;
        case 'ship': shipFoam(g, o); if (o.light) drawBeam(g, o); break;
        case 'net': drawNet(g, o); break;
        case 'drone': drawDrone(g, o); break;
        case 'air': drawAir(g, o); break;
        case 'fish': drawFish(g, o); break;
        case 'deb': drawDeb(g, o); break;
        case 'chunk': drawChunk(g, o); break;
        case 'twist': drawTwist(g, o); break;
      }
    });
    if (Z.boss) drawBoss(g, Z.boss);
    drawItems(g);
    // 風（突風の区間に、流れる線）
    Z.gusts.forEach(function (q) {
      var x0 = q.x0 - Z.camX, x1 = q.x1 - Z.camX; if (x1 < 0 || x0 > W) return;
      g.fillStyle = 'rgba(220,235,255,0.35)';
      for (var i = 0; i < 14; i++) { var u = (hash(i * 11) * 1000 + Z.t * (2 + Math.abs(q.vx) * 3) * (q.vx < 0 ? -1 : 1)) % (x1 - x0); if (u < 0) u += x1 - x0; var yy = 30 + hash(i * 7) * 190 + (q.vy ? (Z.t * q.vy * 2 + i * 13) % 40 : 0); g.fillRect(Math.round(x0 + u), Math.round(yy), q.vx ? 10 : 1, q.vx ? 1 : 8); }
    });
    g.restore();
    Z.sh = sh;
  }
  // ================================================================ 描く（上の層）: 手前の波・雨・雷・しぶき・砲火の印
  function drawHi() {
    var h = gHi, S = Z.storm, i;
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    h.save(); h.translate(0, Math.round(Z.sh || 0));
    drawShots(h);
    Z.fx.forEach(function (p) {
      var X = p.x - Z.camX, Y = p.y, a = 1 - p.t / p.T;
      if (p.k === 'boom') { var r = (p.big ? 14 : 9) * Math.sqrt(p.t / p.T) + 2; h.fillStyle = 'rgba(255,240,180,' + a + ')'; h.beginPath(); h.arc(X, Y, r, 0, PI * 2); h.fill(); h.fillStyle = 'rgba(255,120,60,' + a * 0.9 + ')'; h.beginPath(); h.arc(X, Y, r * 0.65, 0, PI * 2); h.fill(); }
      else if (p.k === 'smoke') { h.fillStyle = 'rgba(70,70,84,' + (a * 0.6) + ')'; var sr = 4 + (1 - a) * 7; h.fillRect(Math.round(X - sr / 2), Math.round(Y - sr / 2), Math.round(sr), Math.round(sr)); }
      else if (p.k === 'feather') { h.globalAlpha = Math.min(1, a * 2); h.save(); h.translate(Math.round(X), Math.round(Y)); h.rotate(Math.sin(p.t / 10 + p.r) * 0.8); h.drawImage(SPR.feather, -2, -4); h.restore(); h.globalAlpha = 1; }
      else { h.globalAlpha = Math.min(1, a * 1.5); h.fillStyle = p.c || '#ffffff'; h.fillRect(Math.round(X), Math.round(Y), 2, 2); h.globalAlpha = 1; }
    });
    // 雷
    Z.bolts.forEach(function (b) {
      var k = b.t < 4 ? 1 : 1 - b.t / b.T;
      h.lineCap = 'round'; h.strokeStyle = 'rgba(150,210,255,' + (0.5 * k) + ')'; h.lineWidth = 5; h.beginPath(); b.pts.forEach(function (p, j) { if (j) h.lineTo(p[0] - Z.camX, p[1]); else h.moveTo(p[0] - Z.camX, p[1]); }); h.stroke();
      h.strokeStyle = 'rgba(255,255,255,' + k + ')'; h.lineWidth = 2; h.stroke();
    });
    // 手前の波（速く流れる。うねりで大きく上下する）
    var cj = Math.floor(Z.camX * 1.3), fy = [], x;
    for (x = 0; x <= W + 3; x += 4) fy.push(Math.round(256 + Math.sin((Z.camX * 1.3 + x) / 23 + Z.t * 0.06) * (2 + S * 3) + Math.sin(x / 9 - Z.t * 0.1) * 1 + swell(Z.camX * 1.3 + x) * 0.8));
    function fcols(c, al) { h.globalAlpha = al > 0.98 ? 1 : al; for (x = -(cj & 3); x < W; x += 4) h.drawImage(c, (x + cj) & 255, 0, 4, 30, x, fy[Math.max(0, (x + 3) >> 2)], 4, 30); h.globalAlpha = 1; }
    if (Z.day < 0.98) fcols(BG.front[0], 1);
    if (Z.day > 0.02) fcols(BG.front[1], Z.day);
    h.fillStyle = 'rgba(255,255,255,0.45)'; for (i = 0; i < 30; i++) { var fx = ((hash(i * 19) * 700 - Z.camX * 1.3 - Z.t * 0.5) % 520 + 520) % 520 - 20; h.fillRect(Math.round(fx), Math.round(256 + hash(i * 3) * 4 + swell(Z.camX * 1.3 + fx) * 0.8), 4, 1); }
    // 雨（嵐のあいだ。風に流されて斜めに。奥の細い雨と、手前の太い雨）
    if (S > 0.15) {
      var n = Math.round(S * 170), sl = (Z.wind - Z.camV) / 8;
      for (var L = 0; L < 2; L++) {
        var k = L ? 1.3 : 0.75, cnt = Math.round(n * (L ? 0.4 : 0.6)), len = L ? 13 : 7;
        h.strokeStyle = L ? 'rgba(205,218,248,' + (0.22 + S * 0.26) + ')' : 'rgba(165,180,222,' + (0.14 + S * 0.16) + ')'; h.lineWidth = 1; h.beginPath();
        for (i = 0; i < cnt; i++) {
          var rx = ((hash(i * 13 + L * 997) * 640 + Z.rainX * k) % 560 + 560) % 560 - 40, ry = ((hash(i * 7 + L * 557) * 330 + Z.rainY * k) % 330 + 330) % 330 - 30;
          h.moveTo(Math.round(rx) + 0.5, Math.round(ry)); h.lineTo(Math.round(rx + sl * len) + 0.5, Math.round(ry + len));
        }
        h.stroke();
      }
    }
    h.restore();
    // 画面にかかったしぶき（画面に対して止まっている。ゆっくり流れて消える）
    Z.drops.forEach(function (d) {
      var a = Math.min(1, (d.T - d.t) / 30) * Math.min(1, d.t / 3), tr = Math.round(d.t * d.vy * 0.6);
      h.globalAlpha = a; disc(h, d.x, d.y, d.r, 'rgba(190,215,255,0.3)');
      h.fillStyle = 'rgba(255,255,255,0.75)'; h.fillRect(Math.round(d.x - d.r * 0.45), Math.round(d.y - d.r * 0.5), 1, 1);
      if (tr > 0) { h.fillStyle = 'rgba(190,215,255,0.2)'; h.fillRect(Math.round(d.x), Math.round(d.y - d.r - tr), 1, tr); }
    });
    h.globalAlpha = 1;
    if (Z.bigLit > 0) { h.fillStyle = 'rgba(232,238,255,' + (Z.bigLit * 0.3) + ')'; h.fillRect(0, 0, W, H); }      // 近い雷: 画面じゅうが、白く光る
  }

  // ================================================================ 描く（細かい層）: マンタと咲・カモメと二人・フェリーの甲板の二人
  function gullFrame(P) {
    if (P.rest || (Z.land >= 1 && Z.state !== 'goal') || Z.land >= 1 && Math.abs(P.vy) < 0.1) return 4;
    if (P.dead) return 2;
    if (P.flapT > 11) return 0; if (P.flapT > 8) return 1; if (P.flapT > 3) return 2; if (P.flapT > 0) return 1;
    return P.dive ? 4 : 3;
  }
  function drawOne(F, set, f, x, y, rot) { var c = set[f]; F.save(); F.translate(Math.round(x), Math.round(y)); F.rotate(rot); F.drawImage(c, -29, -33, 60, 50); F.restore(); }
  function drawFine(F, SCALE) {
    var sh = Math.round(Z.sh || 0), P = Z.p, M = Z.manta, tv = Z.tev;
    if (!GULL) { if (R.SPR && R.SPR.kurenai && R.SPR.aoi && R.SPR.kurenai.land && R.SPR.aoi.land) GULL = buildGulls(); }
    if (!MANTA) MANTA = buildManta();
    if (!SAKI && SAKI_IMG && SAKI_IMG.complete && SAKI_IMG.naturalWidth) SAKI = buildSaki();
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, sh * SCALE); F.imageSmoothingEnabled = false;
    // マンタと咲（体 → 咲 → こちら側のひれ。咲は本編の絵の SAKI_K 倍。背中の前寄りに座る）
    if (M.vis) {
      var mf = (M.wing | 0) % 4, sc = 0.5 * SAKI_K;
      F.save(); F.translate(Math.round(M.sx), Math.round(M.y)); F.rotate(Math.sin(Z.t * 0.05) * 0.04);
      F.drawImage(MANTA.body[mf], -55, -38, 90, 52);
      if (SAKI) F.drawImage(SAKI.c, 2 - SAKI.ox * sc, -4 - SAKI.h * sc, SAKI.w * sc, SAKI.h * sc);
      F.drawImage(MANTA.fin[mf], -55, -38, 90, 52);
      F.restore();
    }
    if (GULL) {
      if (Z.state === 'ready') drawTalkScene(F);
      else if (Z.land >= 1) drawEndScene(F);
      else {
        var other = P.who === 'kurenai' ? 'aoi' : 'kurenai', Fo = follower(), fx = Fo.sx, fy = Fo.y, u;
        if (P.swT > 0 && P.swFrom) { u = 1 - P.swT / 18; fx = lerp(P.swFrom.osx, fx, u); fy = lerp(P.swFrom.oy, fy, u); }
        var ff = P.dead ? 2 : [3, 3, 0, 1, 2, 1, 3, 3][((Z.t + 5) >> 2) % 8];
        drawOne(F, GULL[other].ride, ff, fx, fy, 0);
        var lx = P.sx, ly = P.y;
        if (P.swT > 0 && P.swFrom) { u = 1 - P.swT / 18; lx = lerp(P.swFrom.sx, P.sx, u); ly = lerp(P.swFrom.y, P.y, u); }
        var st = P.hurtT > 0 || P.dead ? 'hurt' : Z.shieldT > 0 ? 'shield' : 'ride';
        var rot = P.dead ? 0.5 : P.spinT > 0 ? (34 - P.spinT) * 0.37 : clamp(P.vy * 0.07, -0.28, 0.3);      // 竜巻にはじかれると、くるくる回る
        if (!(P.inv > 0 && (P.inv >> 2) % 2 && !P.dead && P.hurtT <= 0 && Z.shieldT <= 0)) drawOne(F, GULL[P.who][st], gullFrame(P), lx, ly, rot);
        if (Z.shieldT > 0) {      // 風の結界（紅と蒼の色の、回る輪）
          var a = Math.min(1, Z.shieldT / 40), rr = 21 + Math.sin(Z.t * 0.2);
          F.lineWidth = 2; F.strokeStyle = 'rgba(255,79,176,' + 0.8 * a + ')'; F.beginPath(); F.arc(lx, ly - 4, rr, Z.t * 0.12, Z.t * 0.12 + PI * 1.2); F.stroke();
          F.strokeStyle = 'rgba(55,230,255,' + 0.8 * a + ')'; F.beginPath(); F.arc(lx, ly - 4, rr - 3, -Z.t * 0.15, -Z.t * 0.15 + PI * 1.2); F.stroke();
        }
        if (P.stunT > 0 && (Z.t >> 1) % 2) { F.fillStyle = '#bff6ff'; F.fillRect(Math.round(lx - 10 + hash(Z.t) * 20), Math.round(ly - 14 + hash(Z.t * 3) * 16), 2, 2); }
      }
    }
    F.restore();
  }
  // 立ち姿は、きれいな 1 コマ（20_chars.js の R.STAND。順に回すと、ちらつく）。本編の絵の半分の大きさ
  function standAt(F, who, x, feetY) {
    var S = R.SPR[who] && R.SPR[who].idle; if (!S) return; var f = S[Math.min(S.length - 1, (R.STAND && R.STAND[who] ? R.STAND[who].idle.i : 0))];
    F.drawImage(f.c, 0, 0, f.w, f.h, Math.round(x - f.ox * 0.5), Math.round(feetY - f.oy * 0.5), f.w * 0.5, f.h * 0.5);
  }
  // ステージの前の会話の絵: 止まったフェリーの船首の甲板（海の 56 ドット上。会話の窓にかくれない高さ）に二人。
  //   咲のマンタが海から跳ねて、船首の横に浮かぶ（ev manta）。カモメが二羽、二人の頭の上をよけて飛んでくる（ev gulls）。二人が乗ると、出発の位置へ（ev ride）
  function drawTalkScene(F) {
    var tv = Z.tev, deckY = SEA - 56, P = Z.p, other = P.who === 'kurenai' ? 'aoi' : 'kurenai', hv = Math.sin(Z.idleT * 0.08) * 2;
    var h1 = [FERRY_X + 300 - Z.camX, SEA - 108], h2 = [FERRY_X + 196 - Z.camX, SEA - 114];      // 乗る前に、待っている所
    var p1 = [FERRY_X + 280 - Z.camX, SEA - 100], p2 = [FERRY_X + 246 - Z.camX, SEA - 96];      // 乗ったあと（= ゲームの始まりの位置）
    var fl = function (i) { return [3, 3, 0, 1, 2, 1, 3, 3][((Z.idleT >> 2) + i * 3) % 8]; };
    if (tv.ride == null) {
      standAt(F, 'kurenai', FERRY_X + 236 - Z.camX, deckY); standAt(F, 'aoi', FERRY_X + 262 - Z.camX, deckY);
      if (tv.gulls != null) {
        var u = Math.min(1, (Z.idleT - tv.gulls) / 90), e = 1 - Math.pow(1 - u, 3);
        [h1, h2].forEach(function (p, i) { var x = lerp(W + 40 + i * 30, p[0], e), y = lerp(30 + i * 16, p[1], e) + (u >= 1 ? (i ? -hv : hv) : 0); drawOne(F, GULL.none, u < 1 ? [0, 1, 2, 1][((Z.idleT >> 2) + i) % 4] : fl(i), x, y, 0); });
      }
    } else {
      var r = Math.min(1, (Z.idleT - tv.ride) / 40), q = 1 - Math.pow(1 - r, 2);
      drawOne(F, GULL[other].ride, fl(1), lerp(h2[0], p2[0], q), lerp(h2[1], p2[1], q) - hv, 0);
      drawOne(F, GULL[P.who].ride, fl(0), lerp(h1[0], p1[0], q), lerp(h1[1], p1[1], q) + hv, 0);
    }
  }
  // ゴールのあと: 二人は岸壁（QY）に立ち、カモメ二羽は横で羽を休める。終わりの会話の ev bye で、カモメは右上の空へ帰っていく
  function drawEndScene(F) {
    var P = Z.p, other = P.who === 'kurenai' ? 'aoi' : 'kurenai', tv = Z.tev, u = tv.bye != null ? Z.idleT - tv.bye : -1;
    standAt(F, other, P.sx - 30, QY); standAt(F, P.who, P.sx - 6, QY);
    [P.sx + 26, P.sx + 58].forEach(function (x, i) {
      var y = QY - 6, f = 4, v = u >= 0 ? Math.max(0, u - i * 12) : 0;
      if (v > 0) { x += v * 1.2 + v * v * 0.006; y -= v * 0.8 + v * v * 0.004; f = [0, 1, 2, 1][((v >> 2) + i) % 4]; }
      if (x < W + 40 && y > -40) drawOne(F, GULL.none, f, x, y, 0);
    });
  }
  function drawPops(F, SCALE) {
    F.save(); F.setTransform(SCALE / 4, 0, 0, SCALE / 4, 0, 0);
    R.UI.pops(F, Z.pops, function (p) { return [(p.x - Z.camX) * 4, p.y * 4, p.big ? 46 : 30, p.c, p.t / 12]; });
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function tw(s, fs) { var w = 0; for (var i = 0; i < s.length; i++) w += s.charCodeAt(i) < 256 ? fs * 0.55 : fs; return w; }      // 字の並びの幅（だいたい）
  function drawHud(g2) {
    var U = R.UI, p = G.pl || {}, P = Z.p, blink = (G.t >> 4) % 2;
    if (G.state === 'talk' || Z.state === 'ready') return;
    if (Z.alarm > 0 && G.state === 'shoot') {      // 警報: 画面のふちが赤く脈打つ（表示の板より下に描く）
      g2.strokeStyle = 'rgba(255,40,64,' + ((0.35 + 0.25 * Math.sin(Z.t * 0.25)) * Math.min(1, Z.alarm / 40)) + ')'; g2.lineWidth = 26; g2.strokeRect(13, 13, 1894, 1054);
    }
    // 左上: 体力・前を飛ぶ子・交錯（風の結界）・薬
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(20, 20, 620, 214); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(20, 20, 620, 214);
    U.T(g2, '体力', 40, 70, 30, '#ffffff', 'left', U.font, '#120a30', 5); bar(g2, 140, 46, 470, 26, Z.hp / 100, Z.hp < 35 ? '#ff4a5e' : '#5aff8a', Z.hp < 35 ? '#ff9a6a' : '#b8ffd0');
    U.T(g2, '前', 40, 122, 26, '#c8c0f0', 'left', U.font, '#120a30', 5);
    U.T(g2, NAME[P.who] + (P.who === 'kurenai' ? '　力強い羽ばたき' : '　軽い羽ばたき'), 96, 122, 28, COL[P.who], 'left', U.font, '#120a30', 5);
    if (P.rest) U.T(g2, 'マンタでひと休み', 610, 122, 24, '#9dffb0', 'right', U.font, '#120a30', 5);
    U.T(g2, '交錯', 40, 172, 30, '#ffb8e6', 'left', U.font, '#120a30', 5); bar(g2, 140, 150, 470, 22, Z.shieldT > 0 ? Z.shieldT / 300 : Z.cross / 100, '#ff4fb0', '#37e6ff');
    if (Z.shieldT > 0) U.T(g2, '風の結界', 610, 172, 26, '#ffffff', 'right', U.font, '#120a30', 5);
    else if (Z.cross >= 100 && blink) U.T(g2, K('[F] 風の結界！', '[交錯] 風の結界！'), 610, 172, 26, '#ffe04a', 'right', U.font, '#120a30', 5);
    var sp = R.SPR && R.SPR.items; if (sp && sp.potion) g2.drawImage(sp.potion, 40, 186, 28, 36);
    U.T(g2, '×' + (p.potions || 0), 78, 218, 28, '#ffffff', 'left', U.font, '#120a30', 5);
    if (Z.hp < 35 && p.potions > 0 && blink) U.T(g2, K('[1] 回復薬！', '[薬] 回復薬！'), 150, 218, 26, '#9dffb0', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 610, 218, 26, '#ffffff', 'right', U.font, '#120a30', 5);
    // 右上: 得点・羽根・かすり
    g2.fillStyle = 'rgba(18,10,48,0.62)'; g2.fillRect(1440, 20, 460, 150); g2.strokeStyle = '#ffe8a0'; g2.strokeRect(1440, 20, 460, 150);
    U.T(g2, 'SCORE', 1460, 66, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5); U.T(g2, String(Z.shown), 1880, 70, 40, '#f0f0ff', 'right', U.font, '#120a30', 6);
    U.T(g2, '羽根', 1460, 140, 26, '#ffffff', 'left', U.font, '#120a30', 5); U.T(g2, Z.feathers + ' / ' + FEATHERS, 1700, 144, 32, '#ffffff', 'right', U.font, '#120a30', 5);
    U.T(g2, 'かすり ' + Z.graze, 1880, 144, 28, '#bff6ff', 'right', U.font, '#120a30', 5);
    // 下のはし: 道のり（フェリー → 与論港）。台詞の帯の下
    var x0 = 360, x1 = 1400, yy = 1050, pr = prog();
    g2.fillStyle = 'rgba(10,6,30,0.7)'; g2.fillRect(x0 - 20, yy - 18, x1 - x0 + 150, 36);
    g2.fillStyle = '#2a3a5a'; g2.fillRect(x0, yy - 4, x1 - x0, 8); g2.fillStyle = '#7ad8ff'; g2.fillRect(x0, yy - 4, Math.round((x1 - x0) * pr), 8);
    SEC.forEach(function (s, i) { if (!i) return; var X = x0 + (x1 - x0) * s.x / GOALX; g2.fillStyle = Z.cx >= s.x ? '#ffe04a' : '#8a80b0'; g2.fillRect(X - 2, yy - 12, 4, 24); });
    g2.fillStyle = '#ffffff'; g2.fillRect(x0 - 8, yy - 8, 6, 16); U.T(g2, '与論港', x1 + 16, yy + 9, 22, '#9fe9ff', 'left', U.font, '#120a30', 4);
    var bxp = x0 + (x1 - x0) * pr; g2.fillStyle = '#ff4fb0'; g2.beginPath(); g2.arc(bxp, yy, 11, 0, PI * 2); g2.fill(); g2.fillStyle = '#37e6ff'; g2.beginPath(); g2.arc(bxp, yy, 5, 0, PI * 2); g2.fill();
    // 右のふちの「！」: 風で飛んでくる板・帆布の予告（その高さに）
    Z.obs.forEach(function (o) {
      if (o.k !== 'deb' || o.mode !== 'fly' || o.t >= 0 || o.t < -50 || (Z.t >> 2) % 2 === 0) return;
      var wy = o.y * 4; g2.fillStyle = '#ffd24a'; g2.beginPath(); g2.moveTo(1866, wy - 32); g2.lineTo(1900, wy + 24); g2.lineTo(1832, wy + 24); g2.closePath(); g2.fill();
      g2.strokeStyle = '#120a30'; g2.lineWidth = 4; g2.stroke(); g2.fillStyle = '#120a30'; g2.fillRect(1863, wy - 12, 7, 22); g2.fillRect(1863, wy + 14, 7, 6);
    });
    if (Z.alarm > 0 && G.state === 'shoot' && (Z.t >> 3) % 2) U.T(g2, '！　警報　！', 960, 190, 44, '#ff5a6e', 'center', U.MIN, '#120a30', 8);
    // ジズ
    if (Z.boss && !Z.boss.dead && Z.boss.st !== 'enter') {
      var BB = Z.boss; g2.fillStyle = 'rgba(18,10,48,0.72)'; g2.fillRect(660, 22, 600, 96); g2.strokeStyle = '#ff8a7a'; g2.lineWidth = 3; g2.strokeRect(660, 22, 600, 96);
      U.T(g2, '帝国飛空艦　ジズ', 684, 66, 30, '#ffb8a8', 'left', U.MIN, '#120a30', 5);
      for (var k = 0; k < 3; k++) { var on = k < BB.hp; g2.fillStyle = on ? '#ff6a5a' : 'rgba(90,70,90,0.8)'; g2.fillRect(1100 + k * 48, 40, 36, 28); g2.strokeStyle = '#ffffff'; g2.lineWidth = 2; g2.strokeRect(1100 + k * 48, 40, 36, 28); }
      U.T(g2, '光る雷雲の下へ誘いこむ', 960, 106, 24, blink ? '#ffe9a0' : '#d8d0ff', 'center', U.font, '#120a30', 4);
    }
    if (Z.banner) U.ribbon(g2, Z.banner, { y: 300, px: 84 });      // 区間の名前の帯。操作の板は、この帯が消えてから出す
    // 台詞: 画面の下のはしの細い帯に、名前と 1 行（長いときは「　」で 2 行に分けて、字を小さく）。マンタと海を、かくさないように。
    //   タッチのときは、左右のボタンにかからない幅。クリア・ゲームオーバーの画面の下には出さない
    if (Z.speech && G.state === 'shoot' && !Z.paused) {
      var S = Z.speech, tc = I.touchOn, sx0 = tc ? 540 : 380, sx1 = tc ? 1380 : 1540, nm = NAME[S.who] || '', nw = tw(nm, 30) + 26, area = sx1 - sx0 - 44 - nw, lines = [S.text], fs = 30;
      if (tw(S.text, 30) > area) {
        var cut = S.text.indexOf('　');
        if (cut > 0 && tw(S.text, 24) > area) lines = [S.text.slice(0, cut), S.text.slice(cut + 1)];
        fs = Math.max(20, Math.min(30, Math.floor(30 * area / Math.max.apply(null, lines.map(function (l) { return tw(l, 30); })))));
      }
      var lh = fs + 10, hh = lines.length * lh + 14, sy0 = 1020 - hh;
      g2.fillStyle = 'rgba(18,10,48,0.72)'; g2.fillRect(sx0, sy0, sx1 - sx0, hh); g2.fillStyle = COL[S.who] || '#ffffff'; g2.fillRect(sx0, sy0, 6, hh);
      U.T(g2, nm, sx0 + 22, sy0 + 7 + fs, 30, COL[S.who] || '#ffffff', 'left', U.MIN, '#120a30', 5);
      lines.forEach(function (ln, i) { U.T(g2, ln, sx0 + 22 + nw, sy0 + 7 + fs + i * lh, fs, '#ffffff', 'left', U.font, '#120a30', 4); });
    }
    if (Z.state === 'count') { var n2 = 3 - Math.floor(Z.cdT / 50); U.T(g2, n2 > 0 ? String(n2) : 'GO!', 960, 560, 160, n2 > 0 ? '#ffffff' : '#ffe04a', 'center', U.font, '#3a1470', 12); }
    if ((Z.state === 'count' || (Z.state === 'play' && Z.t < 1000 && Z.cx < 1500)) && !Z.paused && !Z.banner) U.keys(g2, { x: 20, y: 250, w: 560, rows: KEYS, px: 26, lh: 42 });      // 始めの操作の板（左）
    if (Z.paused) U.pause(g2, { rows: KEYS });
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.6 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 会話の need（yoron_end: 海にさわったかどうかで、台詞が変わる）
  var prevNeed = R.talkNeed;
  R.talkNeed = function (k) {
    if (/^gull_/.test(k)) {
      var s = Z ? Z.seaBy : { kurenai: 0, aoi: 0 };
      return k === 'gull_seaK' ? s.kurenai > 0 : k === 'gull_seaA' ? s.aoi > 0 && s.kurenai === 0 : k === 'gull_dry' ? s.kurenai === 0 && s.aoi === 0 : true;
    }
    return prevNeed ? prevNeed(k) : true;
  };

  // ================================================================ 入口
  R.Gull = {
    pad: 'gull',      // タッチでは、羽ばたく（「跳ぶ」）・◀ ▶ ▼・交代・交錯（「特技」）・薬・Ⅱ（90_main.js・template.html の #touch.gull）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'gull'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!built) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint, i;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; bossTalkSeen = false; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ();
      if (fromCk && ckpt) {      // 再開: 封鎖線の入口・嵐の芯の入口・ジズの少し手前
        Z.cx = CKS[ckpt - 1] - (ckpt === 3 ? 160 : 0); Z.camX = Z.cx;
        while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < Z.cx + (ckpt === 1 ? 340 : 300)) Z.ev++;      // 封鎖線は、すぐ前のドローンを置かずに始める
        Z.sec = secI(Z.cx); Z.tut = 9; Z.storm = ckpt === 1 ? 0.66 : 1; Z.swA = [0.4, 1, 0.7][ckpt - 1]; Z.day = 0.08 + 0.14 * Z.cx / BOSS_X;
        Z.p.sx = 140; Z.p.y = 130; Z.manta.sx = 300; Z.manta.sub = 0; Z.manta.vis = 1; Z.tev = { manta: 0, gulls: 0, ride: 0 };
      }
      for (i = 0; i < 40; i++) Z.trail.push({ x: Z.camX + Z.p.sx - 34, y: Z.p.y + 4 });
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'count'; Z.cdT = 0; Z.tev.ride = Z.tev.ride == null ? 0 : Z.tev.ride; Z.manta.vis = 1;
        if (!fromCk) { Z.manta.sx = FERRY_X + 334; Z.manta.sub = 0; if (Z.tev.manta == null) Z.manta.y = SEA - 40; }
        R.bgm((G.S && G.S.bgm) || 'gull_storm');
      };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z.state !== 'count') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; talkEvents(); idleScene(); updFx(); },
    draw: function (F, SCALE) {
      if (!Z) return;
      drawLo(); drawHi();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawFine(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawPops(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, retry = s.retry || 0, f = Z ? Z.feathers : 0, gz = Z ? Z.graze : 0, h = Z ? Z.hits : 0, bt = Z ? Z.bossTime / 60 : 999;
      var fp = f >= FEATHERS * 0.8 ? 3 : f >= FEATHERS * 0.6 ? 2 : f >= FEATHERS * 0.4 ? 1 : 0, gp = gz >= 30 ? 3 : gz >= 18 ? 2 : gz >= 8 ? 1 : 0;
      var hp = Math.max(0, (h <= 2 ? 3 : h <= 5 ? 2 : h <= 9 ? 1 : 0) - retry), bp = bt <= 45 ? 3 : bt <= 70 ? 2 : bt <= 100 ? 1 : 0, total = fp + gp + hp + bp;
      var bm = Math.floor(bt / 60), bs = Math.floor(bt % 60);
      return { rows: [['羽根', f + ' / ' + FEATHERS, fp], ['かすり', gz + ' 回', gp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp], ['ジズ撃墜', bt < 900 ? bm + ':' + ('0' + bs).slice(-2) : '-', bp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () {
      if (!Z) return null; var P = Z.p, B = Z.boss;
      return { t: Z.t, state: Z.state, cx: Math.round(Z.cx), camX: Math.round(Z.camX), sx: Math.round(P.sx), y: Math.round(P.y), vy: +P.vy.toFixed(2), who: P.who, rest: P.rest, hp: Math.round(Z.hp), cross: Z.cross, shield: Z.shieldT,
        feathers: Z.feathers, total: FEATHERS, graze: Z.graze, hits: Z.hits, sea: Z.seaBy.kurenai + '/' + Z.seaBy.aoi, sec: Z.sec, ckpt: ckpt, obs: Z.obs.length, shots: Z.shots.length, flak: Z.flak.length,
        boss: B ? (B.dead ? 'dead' : B.st + ':' + B.hp + (B.stun ? '*' : '')) : (Z.bossDone ? 'done' : '-'), storm: +Z.storm.toFixed(2), day: +Z.day.toFixed(2), land: Z.land, manta: Math.round(Z.manta.sx) + ':' + Z.manta.sub.toFixed(1),
        swA: +Z.swA.toFixed(2), wind: +Z.wind.toFixed(1), alarms: Z.alarmN, drops: Z.drops.length, birds: Z.birds.length };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    jump: function (cx) { if (!Z) return; Z.cx = cx; Z.camX = cx; Z.obs = []; Z.shots = []; Z.flak = []; Z.items = []; Z.gusts = []; Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].x < cx + 200) Z.ev++; Z.sec = secI(cx); Z.trail = []; },
    debug: { god: false, hurt: function (n) { if (Z) { Z.p.inv = 0; Z.shieldT = 0; hurt(n, 'check'); } }, z: function () { return Z; }, sea: function (x) { return seaAt(x); }, sec: SEC, script: SCRIPT },
    consts: { BOSS_X: BOSS_X, GOALX: GOALX, CKS: CKS, SPD: SPD, FEATHERS: FEATHERS }
  };
})();
