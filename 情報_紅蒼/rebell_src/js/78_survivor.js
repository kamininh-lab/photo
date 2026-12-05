// 第3章 第5話（古仁屋）: 押し寄せる影をひたすら倒す、見下ろしのサバイバル。R.Surv（50_game.js の R.shooterOf が S.shooter === 'surv' で選ぶ）。町の形と絵は 78_surv_art.js（R.SurvArt）。
//   2026-12-05 の要望「ステージ5は（略）押し寄せる敵たちをひたすら倒していくローグライクサバイバルアクションゲームにして欲しい。」
//   ユーザーが選んだこと（AskUserQuestion の答え）:
//   ・舞台と敵 = 青い月にひかれた影の群れ。マングローブから海へ帰った月の光にひかれて、海から「影」の群れが押し寄せる。帝国も手を焼いていて、ときどき帝国の兵もまざる。
//   ・章の終わり = ルイが現れ、名前を明かす。ボスは帝国の大型艦。倒したあと青い月の下にルイが現れ、はじめて「月詠 ルイ」と名乗る。第4章への引き。
//   ・操作 = 二人いっしょに戦う。動かすのは片方だけで、もう片方は後ろをついて来る。紅が近くを大鎌でなぎ、蒼が遠くを射る。体力は共通。攻撃は自動。
//   ・長さ = 10 分。10 分生きのびると大型の敵（ボス）が出る。
//   ここから下の細部（武器・強化・敵の種類・中ボス・船の名前と攻撃・数字・台詞）は、私の解釈。
//   ・物語の形: 夜の古仁屋の港。青い月がのぼると、海から影が上がってくる。影は青い月の光にひかれるので、青い月にこたえる二人の武器へ集まる。
//     ほのかは待合所で町の人と待つ。「潮が変わるまで、あと十分くらい」（大島海峡の潮）。潮が変わると、影を生んでいた帝国の船（吸光艦）が海峡に入ってくる。
//   ・武器は 7 つ（はじめは紅の「紅月薙ぎ」と蒼の「青月の矢」）。強化は 8 つ。レベルが上がるたびに 3 つ（星まわり Lv2 から 4 つ）から 1 つ選ぶ。武器 Lv5 と組の強化で「進化」。
//   ・前に立つほう（Q で交代）の武器が少し強くなる。L・Shift = ダッシュ（少しのあいだ無敵）、K・F = 紅蒼交錯（影を倒すとたまる。画面じゅうの影をなぎはらう）。
//   ・木箱に「黒糖」（回復。ほのかのおばあちゃんの）・「ほら貝」（かけらを全部よせる）・「月の鈴」（影を止める）。大きな影は「月の宝箱」を落とす。
//   ・5 分で中ボス「影の大ダコ」。倒すと、そこから再開できる。10 分で帝国の吸光艦（両側の砲台 → 光を吸う芯）。船の前からも、再開できる。
//   ・会話のキー: koniya（はじめ）/ koniya_boss（10 分で船が来る）/ koniya_end（船のあと。ルイが名を明かす）。R.TALKS に無ければ飛ばす。
//   2026-12-05 の要望「第3章の第5話をもっと作りこんで」。足すもの（AskUserQuestion の答え。4 つとも）: 町の中の出来事・新しい敵と中ボス・宝箱と育てる楽しさ・途中の会話と演出。
//   ここから下の中身は、ぜんぶ私の解釈:
//   ・町の人: 逃げおくれた 4 人（漁師のおじさん・子ども・店のお姉さん・おばあさん）が、ときどき町に現れる。そばへ行くとついて来るので、待合所まで送る
//     （体力が回復し、月の宝箱。待合所の前で、ほのかが手をふる）。1 分たつと家に隠れる。送った人数で、終わりの会話と評価が変わる。
//   ・石の灯籠（8 つ）: そばで少し待つと月の光がともり、しばらく まわりの影を焼いて遅くする。北の神社が光ったら、お参りで「祈り」を 1 つ（6 つのうち 3 つから）。
//   ・月食（7 分〜8 分）: 月が欠けて赤く暗くなり、影が速くなる。東の防波堤の灯台に灯をともすと、まわる光が影を焼く（船が来るまで）。
//   ・新しい影: 影のヤドカリ（からが割れるまで かたい）・影のウミヘビ（くねって飛びつく）・帝国の盾の機兵（正面からの矢・羽・音符をはじく）。帝国の小隊（盾 2・機兵 6 の隊列）。
//   ・8 分で、2 体目の中ボス「影の大ウミヘビ」（頭をねらう。もぐって飛び出す・とぐろで囲む・墨の弾）。倒すと、そこから再開できる。再開の印は 4 つ（はじめ・大ダコのあと・ウミヘビのあと・船の前）。
//   ・月の宝箱は、開けると 1・3・5 個の強化がまとめて出る。武器の進化は宝箱からだけ。紅月・大薙ぎ と 青月・流星 がそろうと、合わせ技「紅蒼一閃」。
//   ・武器を 2 つ（ルリカケスの羽・月の譜）、強化を 1 つ（月夜の長さ）足した。
//   ・会話: koniya_mid（大ダコのあと）/ koniya_eclipse（月食の前）。koniya_end は、送った人数で台詞が変わる（台詞の need: town4 / town1 / town0。R.talkNeed で選ぶ）。
//   ・夜の色: 時間とともに暗く、海の色が変わる。月食のあいだは赤い暗さで、曲は 'eclipse'。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, T = 16, A = null, MW = 110, MH = 80, SEA = 60, LIMIT = 600 * 60;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', honoka: '#ffc0dc', rui: '#8fd0ff', town: '#ffe0b0' }, NM = { kurenai: '紅', aoi: '蒼', honoka: 'ほのか', town: '町の人' };
  var Z = null, seedN = null, rng = Math.random, ATT = 1, CK = null, bossTalkSeen = false, midTalkSeen = false, eclTalkSeen = false;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, cvDk = null, gDk = null, honImg = null, ruiImg = null;
  var FL = null, GRID = null, GW = 55, GH = 40, GC = 32;

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function sec() { return Z.time / 60; }
  function sfx(n, gap) { if ((Z.sfxT[n] | 0) > Z.t) return; Z.sfxT[n] = Z.t + (gap || 4); R.snd(n); }

  // ================================================================ 武器と強化（私の解釈）
  var WP = [
    { id: 'scythe', nm: '紅月薙ぎ', who: 'kurenai', k: '鎌', c: '#ff5aa8', ev: 'mig', evn: '紅月・大薙ぎ',
      d: ['紅が大鎌で、前をなぎはらう', '威力 +25%・少し広く', 'うしろも、なぎはらう', '威力 +25%・間隔が短くなる', 'ぐるりと一周、なぎはらう'], evd: '二回なぎ、紅い三日月の波を飛ばす' },
    { id: 'arrow', nm: '青月の矢', who: 'aoi', k: '矢', c: '#5ae0ff', ev: 'cd', evn: '青月・流星',
      d: ['蒼が、いちばん近い影を射る', '矢が 2 本になる', '矢が 2 体をつらぬく', '矢が 3 本になる・威力 +20%', '矢が 3 体をつらぬく・間隔が短くなる'], evd: '矢が 4 本・当たると 3 つに分かれる' },
    { id: 'orbit', nm: '月の輪', k: '輪', c: '#e0e6ff', ev: 'area', evn: '満月の環',
      d: ['三日月が 2 つ、二人のまわりを回る', '三日月が 3 つになる', '威力 +30%・大きく回る', '三日月が 4 つになる', '回る速さ +30%・威力 +20%'], evd: '三日月が 6 つ・大きな満月の輪になる' },
    { id: 'flash', nm: '黒瀬のカメラ', k: '写', c: '#ffffff', ev: 'luck', evn: '真実を写す一枚',
      d: ['前に向けて写真をとる。光で影を止めて焼く', '間隔が短くなる', '光が横に広がる', '威力 +40%・止める時間がのびる', '間隔が短くなる・遠くまで届く'], evd: '画面じゅうの影を写して、止めて焼く' },
    { id: 'tide', nm: '潮鳴り', k: '潮', c: '#5ac8ff', ev: 'spd', evn: '大潮',
      d: ['まわりに波を起こし、影を押しかえす', '波が広がる', '威力 +30%', '波が 2 回つづく', '波が広がる・間隔が短くなる'], evd: '大きな波が 2 回・波にのまれた影はおそくなる' },
    { id: 'star', nm: '星くず', k: '星', c: '#ffe08a', ev: 'mag', evn: '星降る夜',
      d: ['星くずが 2 つ、影の上に落ちる', '星が 3 つになる', '落ちたときの広さ +20%', '星が 4 つになる・威力 +25%', '星が 5 つになる'], evd: '星が 8 つ・大きく、強く落ちる' },
    { id: 'pool', nm: '月だまり', k: '泉', c: '#9fd8ff', ev: 'reg', evn: '月の泉',
      d: ['月の光の水たまりを作り、上の影を焼く', '水たまりが少し広がる', '水たまりが 2 つになる', '威力 +30%・長く残る', '水たまりが 3 つになる'], evd: '水たまりが 4 つ・大きく、入ると体力が回復する' },
    // 2026-12-05 の作りこみで足した 2 つ（私の解釈）。ルリカケスは奄美の青い鳥
    { id: 'jay', nm: 'ルリカケスの羽', k: '羽', c: '#6a90ff', ev: 'vit', evn: '瑠璃の群れ',
      d: ['青い鳥が 2 羽、二人のまわりを飛び、近くの影へ飛びこむ', '鳥が 3 羽になる', '威力 +30%・飛びこむ間隔が短くなる', '鳥が 4 羽になる', '一度の飛びこみで、2 体をつらぬく'], evd: '鳥が 6 羽・一度に 3 体をつらぬき、すぐに また飛びこむ' },
    { id: 'fu', nm: '月の譜', k: '譜', c: '#c8a0ff', ev: 'dur', evn: '月の大譜',
      d: ['月の音符が、影から影へ はねる', '音符が 2 つになる', 'はねる回数 +2', '音符が 3 つになる・威力 +25%', 'はねる回数 +2・間隔が短くなる'], evd: '音符が 4 つ・当たるたびに、まわりへ響く' }
  ];
  var PS = [
    { id: 'vit', nm: '島の風', k: '体', c: '#9dffb0', d: '体力の上限 +15' },
    { id: 'mig', nm: '満ち潮', k: '力', c: '#ff8a8a', d: '攻撃の威力 +10%' },
    { id: 'spd', nm: '追い風', k: '速', c: '#bfe4ff', d: '歩く速さ +8%' },
    { id: 'cd', nm: '月の拍子', k: '拍', c: '#d0b0ff', d: '攻撃の間隔 -6%' },
    { id: 'area', nm: '月暈', k: '暈', c: '#fff4c0', d: '攻撃の広さ +10%' },
    { id: 'mag', nm: '引き潮', k: '引', c: '#7af3ff', d: 'かけらを引きよせる範囲 +40%' },
    { id: 'reg', nm: '結の心', k: '結', c: '#ffc0dc', d: '1 秒に 0.3 ずつ体力が回復する' },
    { id: 'luck', nm: '星まわり', k: '運', c: '#ffe04a', d: 'もらえる経験 +8%（Lv2 から、選べる数が 4 つ）' },
    { id: 'dur', nm: '月夜の長さ', k: '夜', c: '#b0c0ff', d: '月だまり・灯籠・音符が、長く残る（+12%）' }
  ];
  // 神社の祈り（神社が光ったときに、お参りで 1 つ。6 つのうち、まだ受けていない 3 つから選ぶ）
  var BLESS = [
    { id: 'bMight', nm: '月の加護', k: '月', c: '#bfe4ff', d: '攻撃の威力 +15%' },
    { id: 'bLife', nm: '島の守り', k: '守', c: '#9dffb0', d: '体力の上限 +40・体力が ぜんぶ もどる' },
    { id: 'bWind', nm: '神の風', k: '風', c: '#d8f0ff', d: '歩く速さ +12%・ダッシュの間隔が短くなる' },
    { id: 'bHarv', nm: '豊漁の祈り', k: '漁', c: '#ffe8a0', d: 'もらえる経験 +20%・かけらを引きよせる範囲 +50%' },
    { id: 'bCross', nm: '交錯の祈り', k: '交', c: '#ffb0e0', d: '交錯ゲージのたまり方 ×1.6・いますぐ満タン' },
    { id: 'bLuck', nm: '縁むすび', k: '縁', c: '#ffd0a0', d: '選びなおし +3・月の宝箱から、たくさん出やすくなる' }
  ];
  var WPI = {}, PSI = {}, BLI = {}; WP.forEach(function (w) { WPI[w.id] = w; }); PS.forEach(function (p) { PSI[p.id] = p; }); BLESS.forEach(function (b) { BLI[b.id] = b; });
  var UNI = { k: '閃', c: '#ffffff', nm: '紅蒼一閃', d: '紅と蒼が、画面を X の字に斬りぬく（紅月・大薙ぎ ＋ 青月・流星）' };
  function wl(id) { return Z.wp[id] | 0; }
  function evo(id) { return !!Z.evo[id]; }
  function pl(id) { return Z.ps[id] | 0; }
  function bl(id) { return !!(Z.bless && Z.bless[id]); }
  function cdK() { return 1 - 0.06 * pl('cd'); }
  function areaK() { return 1 + 0.1 * pl('area'); }
  function durK() { return 1 + 0.12 * pl('dur'); }
  function mightK() { return (1 + 0.1 * pl('mig')) * (1 + 0.01 * ((G.pl && G.pl.lv || 1) - 1)) * (bl('bMight') ? 1.15 : 1); }      // REBELL の Lv も少しだけ効く
  function leadK(id) { var w = WPI[id]; return w && w.who === G.pl.who ? 1.15 : 1; }
  function maxHp() { var p = G.pl, b = p ? Math.round((p.chars.kurenai.max + p.chars.aoi.max) / 2) : 100; return Math.max(120, b) + 15 * pl('vit') + (bl('bLife') ? 40 : 0); }      // 体力は二人の平均（REBELL の Lv で増える）。120 より少なくはしない
  function dashMax() { return bl('bWind') ? 56 : 80; }
  function need(lv) { return 5 + lv * 5; }

  // ================================================================ 影（敵）
  var EN = {
    kage: { hp: 9, spd: 0.62, dmg: 5, r: 6, exp: 1 },
    kani: { hp: 24, spd: 0.5, dmg: 7, r: 8, exp: 2 },
    uo: { hp: 10, spd: 2.3, dmg: 6, r: 6, exp: 1, fly: true },
    kurage: { hp: 42, spd: 0.38, dmg: 7, r: 7, exp: 3, fly: true },
    ei: { hp: 32, spd: 0.9, dmg: 9, r: 9, exp: 3, fly: true },
    hei: { hp: 40, spd: 0.55, dmg: 7, r: 8, exp: 4 },
    oni: { hp: 420, spd: 0.46, dmg: 13, r: 15, exp: 25 },
    yado: { hp: 40, spd: 0.42, dmg: 8, r: 9, exp: 4 },      // 影のヤドカリ: からが割れるまで、受ける傷が 1/4（から = 体力の 8 割ぶん）
    hebi: { hp: 22, spd: 1.05, dmg: 7, r: 6, exp: 3 },      // 影のウミヘビ: くねって進み、近くで飛びつく
    tate: { hp: 130, spd: 0.4, dmg: 10, r: 10, exp: 8 }      // 帝国の盾の機兵: 正面からの矢・羽・音符をはじく。近くで盾ごと体当たり
  };
  // [何秒から, 1 秒に何体, 出る影の重み]
  var WAVES = [
    [0, 1.4, { kage: 1 }], [45, 2.2, { kage: 3, kani: 1 }], [100, 2.8, { kage: 3, kani: 2 }], [160, 3.4, { kage: 3, kani: 2, kurage: 1 }],
    [190, 3.7, { kage: 3, kani: 2, kurage: 1, yado: 0.5 }],
    [220, 4.2, { kage: 3, kani: 2, kurage: 1, ei: 1, hei: 0.35, yado: 0.6 }], [330, 5.5, { kage: 3, kani: 1.6, kurage: 1.4, ei: 1.2, hei: 0.45, yado: 0.8, hebi: 0.8 }],
    [420, 7.0, { kage: 3, kani: 1.6, kurage: 1.6, ei: 1.5, hei: 0.5, yado: 1, hebi: 1 }], [480, 8.5, { kage: 4, kani: 2, kurage: 2, ei: 2, hei: 0.55, yado: 1, hebi: 1.2 }],
    [540, 10.5, { kage: 5, kani: 2, kurage: 2.5, ei: 2.5, hei: 0.6, yado: 1, hebi: 1.4, tate: 0.12 }], [600, 1.2, { kage: 1 }]
  ];
  // wall = 影の大波（一方から、帯になって押し寄せる）。town = 町の人 / shrine = 神社が光る / eclipse = 月食 / hebi = 影の大ウミヘビ / squad = 帝国の小隊（2026-12-05 の作りこみ）
  var EVENTS = [[75, 'town'], [130, 'school'], [150, 'elite'], [165, 'shrine'], [200, 'school'], [215, 'town'], [240, 'wall'], [270, 'ring'], [300, 'mid'],
    [345, 'squad'], [360, 'school'], [375, 'town'], [390, 'elite'], [410, 'wall'], [420, 'eclipse'], [440, 'school'], [455, 'shrine'], [465, 'ring'], [483, 'hebi'],
    [510, 'elite'], [520, 'school'], [530, 'town'], [545, 'squad'], [560, 'school'], [575, 'ring'], [588, 'wall']];
  var MAXEN = 300;
  function wave() { var s = sec(), w = WAVES[0]; for (var i = 0; i < WAVES.length; i++) if (s >= WAVES[i][0]) w = WAVES[i]; return w; }
  function hpK() { var s = sec(), q = Math.max(0, s - 300) / 100; return 1 + s / 100 + q * q * 0.6; }      // 5 分をすぎると、影は急に しぶとくなる（画面に たまって、押し寄せる）
  function dK() { return 1 + Math.min(1, sec() / 600) * 0.6; }

  // ================================================================ 町（当たり・道のり）
  function colAt(px, py) { var tx = Math.floor(px / T), ty = Math.floor(py / T); return tx < 0 || ty < 0 || tx >= MW || ty >= MH ? 1 : A.col[ty * MW + tx]; }
  function blockedP(x, y) { return colAt(x - 4, y) !== 0 || colAt(x + 4, y) !== 0 || colAt(x, y - 3) !== 0; }
  function flowUpd() {
    var tx = Math.floor(Z.x / T), ty = Math.floor(Z.y / T), ti = ty * MW + tx;
    if (ti === Z.flowAt && Z.t - Z.flowT < 30) return; if (Z.t - Z.flowT < 6) return;
    Z.flowAt = ti; Z.flowT = Z.t;
    if (!FL) FL = new Uint16Array(MW * MH);
    FL.fill(65535); var q = new Int32Array(MW * MH), h = 0, tl = 0; FL[ti] = 0; q[tl++] = ti;
    while (h < tl) {
      var i = q[h++], x = i % MW, y = (i / MW) | 0, d = FL[i] + 1;
      if (x > 0 && A.col[i - 1] !== 1 && FL[i - 1] > d) { FL[i - 1] = d; q[tl++] = i - 1; }
      if (x < MW - 1 && A.col[i + 1] !== 1 && FL[i + 1] > d) { FL[i + 1] = d; q[tl++] = i + 1; }
      if (y > 0 && A.col[i - MW] !== 1 && FL[i - MW] > d) { FL[i - MW] = d; q[tl++] = i - MW; }
      if (y < MH - 1 && A.col[i + MW] !== 1 && FL[i + MW] > d) { FL[i + MW] = d; q[tl++] = i + MW; }
    }
  }
  function flowDir(e) {      // 歩数の減るほうのマスの中心へ
    var tx = Math.floor(e.x / T), ty = Math.floor(e.y / T); if (tx < 0 || ty < 0 || tx >= MW || ty >= MH) return null;
    var i = ty * MW + tx, best = FL[i], bx = 0, by = 0, k;
    if (best === 65535) return null;
    for (k = 0; k < 8; k++) {
      var dx = [1, -1, 0, 0, 1, 1, -1, -1][k], dy = [0, 0, 1, -1, 1, -1, 1, -1][k], nx = tx + dx, ny = ty + dy;
      if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      var j = ny * MW + nx; if (FL[j] >= best) continue;
      if (dx && dy && (A.col[ty * MW + nx] === 1 || A.col[ny * MW + tx] === 1)) continue;
      best = FL[j]; bx = dx; by = dy;
    }
    if (!bx && !by) return null;
    var vx = (tx + bx) * T + 8 - e.x, vy = (ty + by) * T + 8 - e.y, l = Math.hypot(vx, vy) || 1; return [vx / l, vy / l];
  }
  // 敵を区画ごとに分けておく（当たり・押し合いの検索用）
  function gridBuild() {
    if (!GRID) { GRID = []; for (var i = 0; i < GW * GH; i++) GRID.push([]); }
    for (var j = 0; j < GRID.length; j++) GRID[j].length = 0;
    Z.en.forEach(function (e) { if (e.dead) return; var gx = clamp(Math.floor(e.x / GC), 0, GW - 1), gy = clamp(Math.floor(e.y / GC), 0, GH - 1); GRID[gy * GW + gx].push(e); });
  }
  function near(x, y, r, fn) {
    var x0 = clamp(Math.floor((x - r - 16) / GC), 0, GW - 1), x1 = clamp(Math.floor((x + r + 16) / GC), 0, GW - 1), y0 = clamp(Math.floor((y - r - 16) / GC), 0, GH - 1), y1 = clamp(Math.floor((y + r + 16) / GC), 0, GH - 1);
    for (var gy = y0; gy <= y1; gy++) for (var gx = x0; gx <= x1; gx++) { var L = GRID[gy * GW + gx]; for (var i = 0; i < L.length; i++) if (!L[i].dead) fn(L[i]); }
  }

  // ================================================================ 小物
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: text, t: dur || 110 }; Z.speechCd = (dur || 110) + 60; }
  function once(key, who, text, dur) { if (Z.tut[key]) return; Z.tut[key] = 1; say(who, text, dur, true); }
  // 順番待ちのひとこと（いま話している途中・画面が開いているときは、あとで出す）
  function sayQ(who, text, dur) { if (!Z.menu && !Z.speech && Z.speechCd <= 0 && !Z.sq.length) { say(who, text, dur, true); return; } if (Z.sq.length < 5) Z.sq.push([who, text, dur]); }
  function onceQ(key, who, text, dur) { if (Z.tut[key]) return; Z.tut[key] = 1; sayQ(who, text, dur); }
  function pop(x, y, s, c, big) { if (Z.pops.length > 46 && !big) return; Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: big ? 60 : 30, big: !!big }); }
  function banner(s, c, t, sub) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 120, T: t || 120, sub: sub || '' }; }
  function spark(x, y, n, cols, sp) { if (Z.fx.length > 420) n = Math.min(n, 2); for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 14 + (rng() * 12 | 0), c: cols[i % cols.length] }); } }
  function ring(x, y, r, c, n) { Z.rings.push({ x: x, y: y, r: r, t: 0, n: n || 22, c: c || '#ffffff' }); }
  function heroPos(who) { return who === G.pl.who ? { x: Z.x, y: Z.y } : { x: Z.fx2, y: Z.fy2 }; }
  function freeSpot(x0, y0, r0, r1) {      // (x0, y0) から r0〜r1 はなれた、歩ける所
    for (var k = 0; k < 30; k++) { var a = rng() * PI * 2, d = r0 + rng() * (r1 - r0), x = x0 + Math.cos(a) * d, y = y0 + Math.sin(a) * d; if (x < 3 * T || y < 4 * T || x > (MW - 3) * T || y > (SEA - 1) * T) continue; if (colAt(x, y) === 0 && colAt(x + 8, y) === 0 && colAt(x - 8, y) === 0 && colAt(x, y - 8) === 0) return { x: x, y: y }; }
    return null;
  }

  // ================================================================ 一回の挑戦
  function newZ() {
    return {
      t: 0, idleT: 0, time: 0, state: 'ready', x: 56 * T, y: 54 * T, fx2: 56 * T - 18, fy2: 54 * T, hist: [], ax: 0, ay: 1, fa: PI / 2, face: 1, moving: false, fmoving: false, walkA: 0, ffa: 1,
      hp: 100, max: 100, inv: 60, hurtT: 0, dashT: 0, dashCd: 0, dvx: 0, dvy: 1, lv: 1, exp: 0, lvQ: 0, kills: 0, hits: 0, maxLv: 1, cross: 0, crossT: 0, swapT: 0,
      wp: { scythe: 1, arrow: 1 }, wpO: ['scythe', 'arrow'], ps: {}, psO: [], evo: {}, cd: { scythe: 30, arrow: 20 }, rer: 2,
      en: [], gems: [], crates: [], dmgBy: {}, items: [], shots: [], proj: [], sweeps: [], pools: [], marks: [], lines: [], inks: [], fx: [], pops: [], rings: [], motes: [], deco: [],
      orbA: 0, flashFx: null, tideQ: [], crateT: 0, spawnAcc: 0, evI: 0, vacuum: 0, freeze: 0, sfxT: {},
      camX: 0, camY: 0, shake: 0, flash: 0, fade: 0, banner: null, speech: null, speechCd: 0, paused: false, menu: null, tut: {}, ev: {},
      mid: null, boss: null, hon: null, rui: null, goalT: 0, overT: 0, overA: 0, attempt: 1, ck: 1, flowAt: -1, flowT: -99, tide: 0,
      // 2026-12-05 の作りこみ
      sq: [], bless: {}, uni: false, xs: null, birds: [], town: { L: [], i: 0, saved: 0, hid: 0 }, lan: [], lanN: 0, shr: { on: 0, ch: 0, n: 0 }, ecl: null, eclDone: false,
      light: { ch: 0, on: false, a: 0, t: 0 }, hebi: null, hebiDone: false, chestQ: [], chestT: 0, chests: 0, squads: [], sqId: 0, ckTo: 0
    };
  }
  var CKN = { 2: '影の大ダコのあと', 3: '影の大ウミヘビのあと', 4: '船が来る前' };      // 再開の印の名前（1 = はじめ）
  function snapshot(ck) {      // 中ボスのあと・船の前から再開するときの、強さの写し
    CK = { ck: ck, time: Z.time, lv: Z.lv, exp: Z.exp, maxLv: Z.maxLv, wp: JSON.parse(JSON.stringify(Z.wp)), wpO: Z.wpO.slice(), ps: JSON.parse(JSON.stringify(Z.ps)), psO: Z.psO.slice(), evo: JSON.parse(JSON.stringify(Z.evo)), kills: Z.kills, hits: Z.hits, rer: Z.rer, x: Z.x, y: Z.y, midDone: !!(Z.mid && Z.mid.dead) || ck >= 2,
      bless: JSON.parse(JSON.stringify(Z.bless)), uni: Z.uni, saved: Z.town.saved, hid: Z.town.hid, shrN: Z.shr.n, lightOn: Z.light.on, hebiDone: !!(Z.hebi && Z.hebi.dead) || Z.hebiDone || ck >= 3, chests: Z.chests, lanN: Z.lanN };
  }
  function restore() {
    var c = CK; if (!c) return;
    var cp = function (o) { return JSON.parse(JSON.stringify(o)); };      // 写しのまま使うと、再開したあとの強化で印の中身まで変わってしまうので、もう一度写す
    Z.time = c.time; Z.lv = c.lv; Z.exp = c.exp; Z.maxLv = c.maxLv; Z.wp = cp(c.wp); Z.wpO = c.wpO.slice(); Z.ps = cp(c.ps); Z.psO = c.psO.slice(); Z.evo = cp(c.evo); Z.kills = c.kills; Z.hits = c.hits; Z.rer = Math.max(c.rer, 1); Z.ck = c.ck;
    Z.x = c.x; Z.y = c.y; Z.fx2 = Z.x - 18; Z.fy2 = Z.y; Z.cd = {}; Z.wpO.forEach(function (id) { Z.cd[id] = 20; });
    var s = Z.time / 60; Z.evI = 0; while (Z.evI < EVENTS.length && EVENTS[Z.evI][0] <= s) { if (EVENTS[Z.evI][1] === 'town') Z.town.i++; Z.evI++; }
    if (c.midDone) Z.midDone = true;
    Z.bless = c.bless ? JSON.parse(JSON.stringify(c.bless)) : {}; Z.uni = !!c.uni; if (Z.uni) Z.cd.uni = 60;
    Z.town.saved = c.saved | 0; Z.town.hid = c.hid | 0; Z.shr.n = c.shrN | 0; Z.light.on = !!c.lightOn; Z.hebiDone = !!c.hebiDone; Z.eclDone = s >= 480; Z.chests = c.chests | 0; Z.lanN = c.lanN | 0;
    Z.max = maxHp(); Z.hp = Z.max; Z.cross = 50;
  }
  function placeCrates(n, nearP) {
    for (var i = 0; i < n; i++) { var p = nearP ? freeSpot(Z.x, Z.y, 260, 560) : freeSpot(56 * T, 40 * T, 40, 900); if (p) Z.crates.push({ x: p.x, y: p.y, hp: 1, br: 0 }); }
  }

  // ================================================================ 影を出す
  function spawnAt(ty, x, y, o) {
    var D = EN[ty], k = hpK(), e = { ty: ty, x: x, y: y, hp: D.hp * k * (o && o.hpx || 1), max: 0, spd: D.spd, dmg: D.dmg, r: D.r, exp: D.exp, fly: !!D.fly, t: 0, animT: (rng() * 40) | 0, face: 1, flash: 0, stun: 0, slow: 0, kx: 0, ky: 0, ohT: 0, dead: false, deadT: 0, st: 'go', cd: 60 + (rng() * 60 | 0), id: ++Z.eid, rise: o && o.rise ? 30 : 0 };
    e.max = e.hp; if (o && o.vx !== undefined) { e.vx = o.vx; e.vy = o.vy; e.straight = true; }
    if (ty === 'oni') e.elite = true;
    if (ty === 'yado') e.shell = e.hp * 0.8;
    if (ty === 'hebi') { e.tr = []; e.ph = rng() * PI * 2; }
    Z.en.push(e); return e;
  }
  function edgeSpot(fly, south) {
    for (var k = 0; k < 8; k++) {
      var a = south ? (0.15 + rng() * 0.7) * PI : rng() * PI * 2, d = 290 + rng() * 40, x = clamp(Z.x + Math.cos(a) * d, 2 * T, (MW - 2) * T), y = clamp(Z.y + Math.sin(a) * d * 0.8, 3 * T, (MH - 1) * T);
      if (Math.hypot(x - Z.x, y - Z.y) < 200) continue;
      var c = colAt(x, y); if (fly || c !== 1) return { x: x, y: y };
    }
    return null;
  }
  function pickTy(w) { var s = 0, k; for (k in w) s += w[k]; var r = rng() * s; for (k in w) { r -= w[k]; if (r < 0) return k; } return 'kage'; }
  function spawnTick() {
    var w = wave(), rate = w[1] * ((Z.mid && !Z.mid.dead) || (Z.hebi && !Z.hebi.dead) ? 0.45 : 1) * (Z.ecl ? 1.15 : 1), live = Z.en.length;
    Z.spawnAcc += rate / 60;
    while (Z.spawnAcc >= 1) {
      Z.spawnAcc -= 1; if (live >= MAXEN) continue;
      var ty = pickTy(w[2]), seaNear = Z.y > SEA * T - 300, p = Z.boss ? { x: Z.boss.x + (rng() - 0.5) * 200, y: SEA * T + 10 } : edgeSpot(EN[ty].fly, seaNear && rng() < 0.4);
      if (!p) continue; spawnAt(ty, p.x, p.y, Z.boss ? { rise: true } : null); live++;
    }
  }
  function event(kind) {
    var i, n, a, p;
    if (kind === 'school') {      // 影トビウオの群れ（画面を横切る）
      var dir = rng() < 0.5 ? 1 : -1, y0 = Z.y + (rng() - 0.5) * 120; n = 16 + Math.min(24, Math.floor(sec() / 25));
      for (i = 0; i < n; i++) spawnAt('uo', Z.x - dir * (260 + i * 9 + rng() * 20), clamp(y0 + (rng() - 0.5) * 70, 4 * T, (MH - 2) * T), { vx: dir * (2.4 + rng() * 0.4), vy: 0 });
      say('aoi', '横から、群れが来る……！', 90);
    } else if (kind === 'ring') {      // 影ぼうしが、まわりをかこむ
      n = 30 + Math.floor(sec() / 20);
      for (i = 0; i < n; i++) { a = i / n * PI * 2; var x = Z.x + Math.cos(a) * 170, y = Z.y + Math.sin(a) * 130; if (colAt(x, y) === 1) continue; spawnAt('kage', x, y, { rise: true }); }
      say('kurenai', 'かこまれた！？　一気に、ぬけるよ！', 100, true);
    } else if (kind === 'wall') {      // 影の大波: 画面の外の一方（海の近くなら海のほう）から、帯になって押し寄せる
      var sd = Z.y > SEA * T - 200 ? 1 : [0, 1, 2, 3][(rng() * 4) | 0], nw = 46 + Math.floor(sec() / 8), mx = Math.min(nw, MAXEN + 60 - Z.en.length);
      for (i = 0; i < mx; i++) {
        var u = rng() - 0.5, dpt = rng() * 70, wx, wy;
        if (sd === 0) { wx = Z.x + u * 520; wy = Z.y - 170 - dpt; } else if (sd === 1) { wx = Z.x + u * 520; wy = Z.y + 160 + dpt; } else if (sd === 2) { wx = Z.x - 270 - dpt; wy = Z.y + u * 320; } else { wx = Z.x + 270 + dpt; wy = Z.y + u * 320; }
        wx = clamp(wx, 2 * T, (MW - 2) * T); wy = clamp(wy, 3 * T, (MH - 1) * T); var ty0 = rng() < 0.7 ? 'kage' : 'kani';
        if (colAt(wx, wy) === 1) continue; var ew = spawnAt(ty0, wx, wy, { hpx: 0.7 }); ew.spd *= 1.15;
      }
      banner('影の大波', '#8fd0ff', 90, 'SHADOW TIDE'); R.snd('wave'); Z.shake = 4;
      say(Z.t % 2 ? 'aoi' : 'kurenai', sd === 1 ? '海から、まとめて来る……！' : 'いっぱい来た！　かたまって、来るよ！', 100, true);
    } else if (kind === 'elite') {
      p = edgeSpot(false, false); if (p) { var e = spawnAt('oni', p.x, p.y); e.hp *= 1 + sec() / 300; e.max = e.hp; }
      say('aoi', '大きな影……。たおすと、なにか落としそう。', 120, true);
    } else if (kind === 'mid') { if (!Z.midDone && !Z.mid) spawnMid(); }
    else if (kind === 'town') townSpawn();
    else if (kind === 'shrine') shrineOn();
    else if (kind === 'eclipse') eclipseEvent();
    else if (kind === 'hebi') { if (!Z.hebiDone && !Z.hebi) spawnHebi(); }
    else if (kind === 'squad') squad();
  }
  function squad() {      // 帝国の小隊: 盾の機兵 2 体を前に、機兵 6 体が隊列を組んで来る。近づくか、盾の機兵が倒れると、隊列がくずれる
    var p = edgeSpot(false, false); if (!p) return;
    var dx = Z.x - p.x, dy = Z.y - p.y, d = Math.hypot(dx, dy) || 1, ux = dx / d, uy = dy / d, px = -uy, py = ux, id = ++Z.sqId, i, e;
    for (i = 0; i < 2; i++) { var s = i ? 15 : -15; e = spawnAt('tate', p.x + px * s + ux * 18, p.y + py * s + uy * 18); e.sq = id; e.ox = px * s + ux * 18; e.oy = py * s + uy * 18; }
    for (i = 0; i < 6; i++) { var c = (i % 3) - 1, r = i < 3 ? 0 : 1, ox = px * c * 22 - ux * (8 + r * 18), oy = py * c * 22 - uy * (8 + r * 18); e = spawnAt('hei', p.x + ox, p.y + oy); e.sq = id; e.ox = ox; e.oy = oy; }
    Z.squads.push({ id: id, x: p.x, y: p.y, on: true });
    banner('帝国の小隊', '#ff9a8a', 100, 'IMPERIAL SQUAD'); R.snd('lock');
    onceQ('guard', 'aoi', '盾の機兵……正面からの矢は、はじかれる。横から、ね。', 150);
  }
  function sqOf(e) { for (var i = 0; i < Z.squads.length; i++) if (Z.squads[i].id === e.sq) return Z.squads[i]; return null; }
  function shieldFront(e, vx) { return e.ty === 'tate' && !e.dead && e.stun <= 0 && vx * e.face < -0.05; }      // 盾の機兵の正面から来た（矢・羽・音符）
  function guardFx(e) { spark(e.x + e.face * 9, e.y - 12, 6, ['#e0e6ff', '#ffd36a', '#ffffff'], 1.4); sfx('guard', 6); e.gT = 8; onceQ('guard', 'aoi', '盾の機兵……正面からの矢は、はじかれる。横から、ね。', 150); }

  // ================================================================ 当たり（武器の側）
  function hitEnemy(e, dmg, kx, ky, kb) {
    if (e.dead || e.rise > 0) return;
    if (e.shell > 0) {      // ヤドカリのから: 傷は 1/4、からが割れると速くなる
      e.shell -= dmg; dmg *= 0.25; kb *= 0.3;
      if (e.shell <= 0) { e.shell = 0; e.spd *= 1.6; sfx('guard', 5); spark(e.x, e.y - 8, 10, ['#4658c8', '#7a8aff', '#ffffff'], 1.6); pop(e.x, e.y - 24, 'から が割れた', '#bfe8ff'); }
    }
    e.hp -= dmg; e.flash = 6; if (kb) { var l = Math.hypot(kx, ky) || 1, m = kb * (e.elite ? 0.25 : e.ty === 'tate' ? 0.4 : 1); e.kx += kx / l * m; e.ky += ky / l * m; }
    if (Z.pops.length < 46 && (dmg >= 14 || rng() < 0.35)) pop(e.x + (rng() - 0.5) * 6, e.y - 14 - e.r, String(Math.round(dmg)), dmg >= 40 ? '#ffe04a' : '#ffffff');
    if (e.hp <= 0) killEnemy(e);
  }
  function killEnemy(e) {
    e.dead = true; e.deadT = 0; Z.kills++; Z.cross = Math.min(100, Z.cross + (e.elite ? 8 : 0.55) * (bl('bCross') ? 1.6 : 1));
    spark(e.x, e.y - 6, e.elite ? 24 : 4, ['#5a6aff', '#bfe8ff', '#1a1640'], e.elite ? 2.4 : 1.2);
    if (Z.kills % 12 === 0 && R.GX && R.GX.gainExp) R.GX.gainExp(1);
    dropGem(e.x, e.y, e.exp);
    if (e.elite) { var cp = landSpot(e.x, e.y); Z.items.push({ x: cp.x, y: cp.y, k: 'chest', q: 0, t: 0 }); sfx('explosion', 2); Z.shake = 6; if (R.GX && R.GX.gainExp) R.GX.gainExp(4); }
    else if (e.ty === 'tate') {
      sfx('explosion', 3); spark(e.x, e.y - 10, 12, ['#ff8a3a', '#ffd36a', '#e0e6ff'], 1.8); if (rng() < 0.25) Z.items.push({ x: e.x, y: e.y, k: rng() < 0.6 ? 'sugar' : 'bell', t: 0 });
      var sq = e.sq ? sqOf(e) : null; if (sq && sq.on) { sq.on = false; pop(e.x, e.y - 30, '隊列がくずれた', '#ffb0a0'); }      // 盾の機兵が倒れると、小隊の隊列がくずれる
    }
    else sfx('enemy_die', 3);
    if (e.ty === 'kurage' && Z.en.length < MAXEN) for (var i = 0; i < 2; i++) { var c = spawnAt('kage', e.x + (i ? 6 : -6), e.y); c.hp *= 0.5; c.max = c.hp; }
  }
  function landSpot(x, y) {      // 海の上で倒したとき、落とし物は岸の近くの歩ける所へ
    if (colAt(x, y) === 0 && y < (SEA - 1) * T) return { x: x, y: y };
    var p = freeSpot(x, Math.min(y, (SEA - 3) * T), 0, 60) || freeSpot(x, (SEA - 4) * T, 0, 160); return p || { x: Z.x, y: Z.y };
  }
  function dropGem(x, y, v) {
    v *= (1 + 0.08 * pl('luck')) * (bl('bHarv') ? 1.2 : 1);
    if (Z.gems.length >= 380) { var g = Z.gems[(Z.t * 7 + Z.kills) % Z.gems.length]; g.v += v; return; }
    Z.gems.push({ x: x + (rng() - 0.5) * 4, y: y - 2, v: v, t: 0, mag: false });
  }
  function hitCrates(x, y, r) {
    Z.crates.forEach(function (c) { if (!c.br && Math.hypot(c.x - x, c.y - 6 - y) < r + 8) breakCrate(c); });
  }
  function breakCrate(c) {
    c.br = 1; c.t = 0; sfx('hit_heavy', 3); spark(c.x, c.y - 6, 8, ['#8a6238', '#c8a070'], 1.4);
    var r = rng(), k = r < 0.55 ? 'sugar' : r < 0.8 ? 'shell' : 'bell'; Z.items.push({ x: c.x, y: c.y, k: k, t: 0 });
  }
  function hitParts(x, y, r, dmg) {      // 中ボス・船の部品
    var M = Z.mid, B = Z.boss, n = 0;
    if (M && !M.dead && M.st !== 'rise' && Math.hypot(M.x - x, (M.y - 18) - y) < r + 26) { hitMid(dmg); n++; }
    if (B && !B.dead && B.st === 'fight') B.parts.forEach(function (p) { if (p.hp > 0 && (p.id !== 'core' || B.open > 0.7) && Math.hypot(p.x - x, p.y - y) < r + p.r) { hitPart(p, dmg); n++; } });
    var Hb = Z.hebi;      // 大ウミヘビ: 頭は そのまま、胴は 0.35 倍
    if (Hb && !Hb.dead && Hb.z < 0.5) {
      if (Math.hypot(Hb.x - x, Hb.y - 8 - y) < r + 13) { hitHebi(dmg); n++; }
      else for (var i = 2; i < Hb.segs.length; i += 2) { var s = Hb.segs[i]; if (Math.hypot(s.x - x, s.y - 6 - y) < r + 9) { hitHebi(dmg * 0.35); n++; break; } }
    }
    return n;
  }
  function circleHit(x, y, r, dmg, kb, set, opt) {      // まるい範囲の影を斬る。set = 一回の攻撃で同じ影に二度当てない印
    var n = 0;
    near(x, y, r, function (e) { if (set && set[e.id]) return; var d = Math.hypot(e.x - x, (e.y - (e.fly ? 10 : 4)) - y); if (d > r + e.r) return; if (set) set[e.id] = 1; hitEnemy(e, dmg, e.x - x, e.y - y, kb); if (opt && opt.stun) e.stun = Math.max(e.stun, opt.stun); if (opt && opt.slow) e.slow = Math.max(e.slow, opt.slow); n++; });
    hitCrates(x, y, r);
    if (!set || !set.parts) { if (hitParts(x, y, r, dmg * (opt && opt.partK || 1)) && set) set.parts = 1; }
    return n;
  }
  function nearestTarget(x, y, rmax) {
    var best = null, bd = rmax;
    near(x, y, rmax, function (e) { if (e.rise > 0) return; var d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = { x: e.x, y: e.y - (e.fly ? 10 : 6) }; } });
    var M = Z.mid; if (M && !M.dead && M.st !== 'rise') { var d2 = Math.hypot(M.x - x, M.y - 18 - y) - 20; if (d2 < bd) { bd = d2; best = { x: M.x, y: M.y - 18 }; } }
    var B = Z.boss; if (B && !B.dead && B.st === 'fight') B.parts.forEach(function (p) { if (p.hp <= 0 || (p.id === 'core' && B.open < 0.7)) return; var d3 = Math.hypot(p.x - x, p.y - y) - 8; if (d3 < bd) { bd = d3; best = { x: p.x, y: p.y }; } });
    var Hb = Z.hebi; if (Hb && !Hb.dead && Hb.z < 0.5) { var d4 = Math.hypot(Hb.x - x, Hb.y - 6 - y) - 18; if (d4 < bd) { bd = d4; best = { x: Hb.x, y: Hb.y - 6 }; } }
    return best;
  }
  function seek(x, y, rmax, skip) {      // いちばん近い影（skip の印のついた影は、とばす）。音符がはねる先
    var best = null, bd = rmax;
    near(x, y, rmax, function (e) { if (e.rise > 0 || (skip && skip[e.id])) return; var d = Math.hypot(e.x - x, e.y - y); if (d < bd) { bd = d; best = e; } });
    return best ? { x: best.x, y: best.y - (best.fly ? 10 : 6) } : nearestTarget(x, y, rmax * 0.6);
  }

  // ================================================================ 武器（毎コマ）
  function weapons() {
    var K = mightK();
    Z.wpO.forEach(function (id) {
      if (id === 'orbit' || id === 'jay') return;
      Z.cd[id] = (Z.cd[id] || 0) - 1; if (Z.cd[id] > 0) return;
      var L = wl(id), E = evo(id), k = K * leadK(id);
      if (id === 'scythe') {
        var P = heroPos('kurenai'), Rr = [0, 34, 37, 38, 40, 44][L] * areaK() * (E ? 1.45 : 1), dmg = [0, 16, 20, 22, 27, 30][L] * (E ? 1.7 : 1) * k;
        var arcs = L >= 5 || E ? [Z.fa, Z.fa + PI * 2 / 3, Z.fa - PI * 2 / 3] : L >= 3 ? [Z.fa, Z.fa + PI] : [Z.fa];
        Z.sweeps.push({ who: 'kurenai', t: 0, n: 14, r: Rr, arcs: arcs, dmg: dmg, hit: {}, two: E });
        Z.an.kurenai = 12; sfx(Z.t % 2 ? 'slash_red1' : 'slash_red2', 6);
        if (E) Z.proj.push({ k: 'wave', x: P.x, y: P.y - 8, vx: Math.cos(Z.fa) * 3.6, vy: Math.sin(Z.fa) * 3.6, r: 14, dmg: dmg * 0.6, pierce: 99, hit: {}, life: 46, t: 0 });
        Z.cd[id] = [0, 70, 66, 62, 52, 50][L] * cdK() * (E ? 0.85 : 1);
      } else if (id === 'arrow') {
        var Pa = heroPos('aoi'), tg = nearestTarget(Pa.x, Pa.y - 8, 230), a0 = tg ? Math.atan2(tg.y - (Pa.y - 8), tg.x - Pa.x) : Z.fa;
        var n = E ? 4 : [0, 1, 2, 2, 3, 3][L], pr = [0, 1, 1, 2, 2, 3][L] + (E ? 1 : 0), dm = [0, 11, 12, 13, 16, 17][L] * (E ? 1.4 : 1) * k;
        for (var i = 0; i < n; i++) { var a = a0 + (i - (n - 1) / 2) * 0.14; Z.proj.push({ k: 'arrow', x: Pa.x, y: Pa.y - 8, vx: Math.cos(a) * 5.4, vy: Math.sin(a) * 5.4, r: 4, dmg: dm, pierce: pr, hit: {}, life: 50, t: 0, split: E }); }
        Z.an.aoi = 10; Z.aoiFa = a0; sfx('slash_blue1', 7);
        Z.cd[id] = [0, 46, 44, 40, 38, 32][L] * cdK() * (E ? 0.7 : 1);
      } else if (id === 'flash') {
        var cx = (Z.x + Z.fx2) / 2, cy = (Z.y + Z.fy2) / 2 - 8, len = E ? 999 : [0, 110, 110, 130, 130, 150][L] * areaK(), half = [0, 0.42, 0.42, 0.6, 0.6, 0.62][L], dmf = (E ? 60 : [0, 22, 22, 26, 36, 38][L]) * k, stun = E ? 120 : [0, 45, 45, 50, 80, 80][L];
        Z.flashFx = { t: 0, x: cx, y: cy, a: Z.fa, len: len, half: half, ev: E };
        var setF = {};
        Z.en.forEach(function (e) {
          if (e.dead || e.rise > 0) return; var dx = e.x - cx, dy = e.y - 6 - cy;
          if (E) { if (Math.abs(e.x - Z.camX - W / 2) > W / 2 + 10 || Math.abs(e.y - Z.camY - H / 2) > H / 2 + 10) return; }
          else { var d = Math.hypot(dx, dy); if (d > len) return; var ad = Math.atan2(dy, dx) - Z.fa; while (ad > PI) ad -= PI * 2; while (ad < -PI) ad += PI * 2; if (Math.abs(ad) > half) return; }
          e.stun = Math.max(e.stun, stun); hitEnemy(e, dmf, dx, dy, 1);
        });
        var fp = E ? 1 : 0; if (fp || Math.hypot(0, 0) === 0) { var tx = cx + Math.cos(Z.fa) * len * 0.5, ty = cy + Math.sin(Z.fa) * len * 0.5; hitParts(E ? (Z.boss ? Z.boss.x : tx) : tx, E ? (Z.boss ? Z.boss.y : ty) : ty, E ? 300 : len * 0.5, dmf); hitCrates(tx, ty, len * 0.4); }
        Z.flash = Math.max(Z.flash, E ? 0.32 : 0.12); sfx('shutter', 8);
        Z.cd[id] = (E ? 230 : [0, 300, 260, 260, 230, 200][L]) * cdK();
      } else if (id === 'tide') {
        var Rt = [0, 56, 66, 70, 74, 86][L] * areaK() * (E ? 1.3 : 1), dt = [0, 10, 10, 13, 13, 15][L] * (E ? 1.6 : 1) * k;
        Z.tideQ.push({ t: 0, r: Rt, dmg: dt, ev: E }); if (L >= 4 || E) Z.tideQ.push({ t: -22, r: Rt * 1.1, dmg: dt, ev: E });
        sfx('wave', 10); Z.cd[id] = [0, 230, 220, 210, 200, 170][L] * cdK();
      } else if (id === 'star') {
        var ns = E ? 8 : [0, 2, 3, 3, 4, 5][L], rs = (E ? 26 : [0, 16, 16, 19, 20, 21][L]) * areaK(), ds = (E ? 40 : [0, 18, 18, 20, 25, 26][L]) * k;
        var cand = Z.en.filter(function (e) { return !e.dead && e.rise <= 0 && Math.abs(e.x - Z.x) < W / 2 && Math.abs(e.y - Z.y) < H / 2; });
        for (var s2 = 0; s2 < ns; s2++) { var tgt = cand.length ? cand[(rng() * cand.length) | 0] : { x: Z.x + (rng() - 0.5) * 200, y: Z.y + (rng() - 0.5) * 140 }; Z.marks.push({ k: 'star', x: tgt.x + (rng() - 0.5) * 8, y: tgt.y, t: -s2 * 3, T: 18, r: rs, dmg: ds }); }
        Z.cd[id] = [0, 100, 96, 96, 90, 84][L] * cdK();
      } else if (id === 'pool') {
        var np = E ? 4 : [0, 1, 1, 2, 2, 3][L], rp = (E ? 32 : [0, 18, 20, 20, 22, 24][L]) * areaK(), dp = (E ? 11 : [0, 6, 6, 6, 8, 8][L]) * k, lf = Math.round((E ? 240 : [0, 170, 170, 170, 200, 200][L]) * durK());
        for (var q = 0; q < np; q++) { var tg2 = nearestTarget(Z.x + (rng() - 0.5) * 120, Z.y + (rng() - 0.5) * 90, 120), p2 = tg2 || { x: Z.x + (rng() - 0.5) * 140, y: Z.y + (rng() - 0.5) * 100 }; Z.pools.push({ x: p2.x, y: p2.y + 4, r: rp, dmg: dp, t: 0, life: lf, ev: E }); }
        sfx('wave', 12); Z.cd[id] = [0, 210, 200, 200, 190, 180][L] * cdK();
      } else if (id === 'fu') {      // 月の譜: 影から影へ はねる音符
        var nn = E ? 4 : [0, 1, 2, 2, 3, 3][L], bn = [0, 2, 2, 4, 4, 6][L] + (E ? 2 : 0) + Math.floor(pl('dur') / 2), dn = (E ? 22 : [0, 14, 14, 15, 18.75, 19][L]) * k;
        for (var q3 = 0; q3 < nn; q3++) { var tgN = seek(Z.x, Z.y - 8, 200, null), an = (tgN ? Math.atan2(tgN.y - (Z.y - 12), tgN.x - Z.x) : rng() * PI * 2) + (q3 - (nn - 1) / 2) * 0.6; Z.proj.push({ k: 'note', x: Z.x, y: Z.y - 12, vx: Math.cos(an) * 2.6, vy: Math.sin(an) * 2.6, r: 4, dmg: dn, pierce: bn + 1, hit: {}, life: Math.round(160 * durK()), t: 0, home: true, res: E }); }
        sfx('crystal', 14); Z.cd[id] = (E ? 84 : [0, 120, 110, 110, 100, 88][L]) * cdK();
      }
    });
    // ルリカケスの羽（いつも二人のまわりを飛び、ときどき影へ飛びこむ）
    if (wl('jay')) {
      var Lj = wl('jay'), Ej = evo('jay'), nb = Ej ? 6 : [0, 2, 3, 3, 4, 4][Lj], dj = (Ej ? 26 : [0, 12, 12, 15.6, 15.6, 17][Lj]) * K * leadK('jay'), pj = Ej ? 3 : Lj >= 5 ? 2 : 1, cdj = (Ej ? 40 : Lj >= 3 ? 70 : 90) * cdK();
      while (Z.birds.length < nb) Z.birds.push({ st: 'orbit', x: Z.x, y: Z.y - 14, cd: 30 + Z.birds.length * 14, hit: {}, t: 0, n: 0, vx: 1, vy: 0 });
      if (Z.birds.length > nb) Z.birds.length = nb;
      Z.birds.forEach(function (b, i) {
        b.t++; var oa = Z.t * 0.035 + i / Z.birds.length * PI * 2, ox = Z.x + Math.cos(oa) * 46, oy = Z.y - 16 + Math.sin(oa) * 30;
        if (b.st === 'orbit') {
          var bx = (ox - b.x) * 0.12, by = (oy - b.y) * 0.12; b.x += bx; b.y += by; if (Math.abs(bx) > 0.1) b.vx = bx;
          if (--b.cd <= 0) { var tgB = nearestTarget(b.x, b.y, 150); if (tgB) { var l = Math.hypot(tgB.x - b.x, tgB.y - b.y) || 1; b.st = 'dive'; b.t = 0; b.hit = {}; b.hitP = 0; b.n = pj; b.vx = (tgB.x - b.x) / l * 4.4; b.vy = (tgB.y - b.y) / l * 4.4; } else b.cd = 20; }
        } else if (b.st === 'dive') {
          b.x += b.vx; b.y += b.vy;
          near(b.x, b.y, 12, function (e) {
            if (b.st !== 'dive' || b.hit[e.id] || e.rise > 0 || Math.hypot(e.x - b.x, e.y - (e.fly ? 10 : 6) - b.y) > 6 + e.r) return;
            b.hit[e.id] = 1; if (shieldFront(e, b.vx)) { guardFx(e); b.st = 'back'; return; }
            hitEnemy(e, dj, b.vx, b.vy, 1.2); spark(b.x, b.y, 3, ['#6a90ff', '#bfe8ff'], 1); if (--b.n <= 0) b.st = 'back';
          });
          if (b.st === 'dive' && !b.hitP && hitParts(b.x, b.y, 6, dj)) { b.hitP = 1; b.st = 'back'; }
          hitCrates(b.x, b.y, 5); if (b.t > 40) b.st = 'back';
        } else { b.x += (ox - b.x) * 0.16; b.y += (oy - b.y) * 0.16; b.vx = ox - b.x; if (Math.hypot(ox - b.x, oy - b.y) < 8) { b.st = 'orbit'; b.cd = cdj; } }
      });
    } else Z.birds.length = 0;
    // 紅蒼一閃（合わせ技）: 二人の位置から、X の字に画面を斬りぬく
    if (Z.uni && --Z.cd.uni <= 0) {
      Z.cd.uni = 280 * cdK();
      var ua = rng() * PI, ucx = Z.x, ucy = Z.y - 8, ulen = 260, udm = 70 * K * (1 + Z.lv * 0.02), uset = {};
      [ua, ua + PI / 2].forEach(function (a) { for (var s = -ulen; s <= ulen; s += 12) circleHit(ucx + Math.cos(a) * s, ucy + Math.sin(a) * s * 0.8, 8, udm, 2.2, uset, { partK: 0.6 }); });
      Z.xs = { t: 0, x: ucx, y: ucy, a: ua, len: ulen }; sfx('cross', 30); Z.shake = Math.max(Z.shake, 4); Z.flash = Math.max(Z.flash, 0.12);
    }
    if (Z.xs && ++Z.xs.t > 22) Z.xs = null;
    // 月の輪（いつも回っている）
    if (wl('orbit')) {
      var L2 = wl('orbit'), E2 = evo('orbit'), no = E2 ? 6 : [0, 2, 3, 3, 4, 4][L2], ro = (E2 ? 54 : [0, 36, 36, 42, 42, 44][L2]) * areaK(), dor = (E2 ? 18 : [0, 8, 8, 10.4, 10.4, 12.5][L2]) * K * leadK('orbit');
      Z.orbA += (E2 ? 0.075 : L2 >= 5 ? 0.07 : 0.055); Z.orbs = [];
      for (var o = 0; o < no; o++) {
        var oa = Z.orbA + o / no * PI * 2, ox = Z.x + Math.cos(oa) * ro, oy = Z.y - 8 + Math.sin(oa) * ro * 0.8; Z.orbs.push({ x: ox, y: oy, a: oa });
        near(ox, oy, 9, function (e) { if (e.ohT > 0 || e.rise > 0) return; if (Math.hypot(e.x - ox, e.y - 6 - oy) > 8 + e.r) return; e.ohT = 18; hitEnemy(e, dor, e.x - Z.x, e.y - Z.y, 1.2); });
        if ((Z.t + o * 5) % 18 === 0) { hitCrates(ox, oy, 6); hitParts(ox, oy, 6, dor); }
      }
    } else Z.orbs = null;
  }
  function updWeapons() {
    var i;
    // 大鎌の弧（3 コマ目に当たる）
    Z.sweeps = Z.sweeps.filter(function (s) {
      s.t++; var P = heroPos(s.who);
      if (s.t === 3 || (s.two && s.t === 9)) {
        if (s.t === 9) s.hit = {};
        near(P.x, P.y - 6, s.r, function (e) {
          if (s.hit[e.id] || e.rise > 0) return; var dx = e.x - P.x, dy = e.y - 6 - (P.y - 6), d = Math.hypot(dx, dy); if (d > s.r + e.r) return;
          var a = Math.atan2(dy, dx), ok = false; s.arcs.forEach(function (a0) { var ad = a - a0; while (ad > PI) ad -= PI * 2; while (ad < -PI) ad += PI * 2; if (Math.abs(ad) < 1.15 || d < 10) ok = true; }); if (!ok) return;
          s.hit[e.id] = 1; hitEnemy(e, s.dmg, dx, dy, 2.2);
        });
        s.arcs.forEach(function (a0) { var hx = P.x + Math.cos(a0) * s.r * 0.6, hy = P.y - 6 + Math.sin(a0) * s.r * 0.6; hitCrates(hx, hy, s.r * 0.5); if (!s.hit.parts && hitParts(hx, hy, s.r * 0.55, s.dmg)) s.hit.parts = 1; });
      }
      return s.t < s.n;
    });
    // 矢・紅い三日月の波
    Z.proj = Z.proj.filter(function (p) {
      if (p.home) {      // 音符: いちばん近い、まだ当たっていない影へ曲がっていく
        if (!p.tg || p.t % 6 === 0) p.tg = seek(p.x, p.y, 190, p.hit);
        if (p.tg) { var ta = Math.atan2(p.tg.y - p.y, p.tg.x - p.x), ca = Math.atan2(p.vy, p.vx), da = ta - ca; while (da > PI) da -= PI * 2; while (da < -PI) da += PI * 2; ca += clamp(da, -0.2, 0.2); p.vx = Math.cos(ca) * 2.8; p.vy = Math.sin(ca) * 2.8; }
      }
      p.x += p.vx; p.y += p.vy; p.t++;
      if (p.k !== 'wave' && p.k !== 'note' && colAt(p.x, p.y + 6) === 1) { spark(p.x, p.y, 3, ['#bfe8ff', '#ffffff'], 0.8); return false; }
      var alive = true;
      near(p.x, p.y, p.r + 4, function (e) {
        if (!alive || p.hit[e.id] || e.rise > 0) return; if (Math.hypot(e.x - p.x, e.y - (e.fly ? 10 : 6) - p.y) > p.r + e.r) return;
        p.hit[e.id] = 1;
        if (p.k !== 'wave' && shieldFront(e, p.vx)) { guardFx(e); alive = false; return; }      // 盾の機兵の正面: はじかれる
        hitEnemy(e, p.dmg, p.vx, p.vy, p.k === 'wave' ? 1.6 : 1); if (p.k === 'arrow') sfx('arrow_hit', 5);
        if (p.k === 'note') { p.tg = null; sfx('crystal', 6); if (p.res) { circleHit(e.x, e.y - 6, 22 * areaK(), p.dmg * 0.5, 0.8, {}); ring(e.x, e.y - 6, 22 * areaK(), '#c8a0ff', 12); } }
        if (p.split) { for (var j = -1; j <= 1; j++) { var a = Math.atan2(p.vy, p.vx) + j * 0.6; var c = { k: 'shard', x: p.x, y: p.y, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, r: 3, dmg: p.dmg * 0.45, pierce: 1, hit: {}, life: 18, t: 0 }; c.hit[e.id] = 1; Z.proj.push(c); } p.split = false; }
        if (--p.pierce <= 0) alive = false;
      });
      if (alive && !p.hitP) { if (hitParts(p.x, p.y, p.r, p.dmg)) { p.hitP = 1; if (p.k !== 'wave') alive = false; } }
      hitCrates(p.x, p.y, p.r);
      return alive && p.t < p.life;
    });
    // 潮鳴り
    Z.tideQ = Z.tideQ.filter(function (q) {
      q.t++;
      if (q.t === 1) { ring(Z.x, Z.y - 6, q.r, q.ev ? '#7af3ff' : '#5ac8ff', 22); ring(Z.x, Z.y - 6, q.r * 0.7, '#ffffff', 18); circleHit(Z.x, Z.y - 6, q.r, q.dmg, q.ev ? 4.5 : 3.2, {}, q.ev ? { slow: 90 } : null); for (i = 0; i < 10; i++) { var a = i / 10 * PI * 2; Z.fx.push({ x: Z.x + Math.cos(a) * q.r * 0.8, y: Z.y - 6 + Math.sin(a) * q.r * 0.6, vx: Math.cos(a) * 1.2, vy: Math.sin(a) * 0.8, t: 16, c: '#bfeaff' }); } }
      return q.t < 1;
    });
    // 星くず
    Z.marks = Z.marks.filter(function (m) {
      m.t++;
      if (m.k === 'star' && m.t === m.T) { circleHit(m.x, m.y - 4, m.r, m.dmg, 1.4, {}); spark(m.x, m.y - 4, 8, ['#ffe08a', '#ffffff', '#ffb04a'], 1.8); ring(m.x, m.y, m.r, '#ffe08a', 14); sfx('hit', 4); }
      if (m.k === 'shell' && m.t === m.T) { spark(m.x, m.y - 2, 12, ['#ff8a3a', '#ffffff', '#ffd36a'], 1.8); ring(m.x, m.y, m.r, '#ff8a3a', 14); sfx('explosion', 4); Z.shake = Math.max(Z.shake, 3); if (Z.state === 'play' && Math.hypot(Z.x - m.x, (Z.y - m.y) * 1.2) < m.r) hurt(m.dmg, 'shell'); }
      return m.t < m.T + 2;
    });
    // 月だまり
    Z.pools = Z.pools.filter(function (p) {
      p.t++;
      if (p.t % 15 === 0) circleHit(p.x, p.y - 2, p.r, p.dmg, 0, null, { partK: 0.5 });
      if (p.ev && Math.hypot(Z.x - p.x, (Z.y - p.y) * 1.3) < p.r) Z.hp = Math.min(Z.max, Z.hp + 0.012);
      return p.t < p.life;
    });
    if (Z.flashFx && ++Z.flashFx.t > 14) Z.flashFx = null;
  }

  // ================================================================ 影の動き
  function updEnemies() {
    var tx = Z.x, ty = Z.y, frz = Z.freeze > 0, eK = Z.ecl ? 1.2 : 1;
    // 帝国の小隊: 隊列のまんなかが、ゆっくり二人のほうへ。近づくと、隊列がくずれる
    Z.squads.forEach(function (s) { if (!s.on) return; var sx = tx - s.x, sy = ty - s.y, sd = Math.hypot(sx, sy) || 1; s.x += sx / sd * 0.5; s.y += sy / sd * 0.5; s.t = (s.t || 0) + 1; if (sd < 110 || s.t > 900) s.on = false; });
    Z.squads = Z.squads.filter(function (s) { return s.on; });
    for (var i = 0; i < Z.en.length; i++) {
      var e = Z.en[i];
      if (e.dead) { e.deadT++; continue; }
      e.t++; e.animT++; if (e.flash > 0) e.flash--; if (e.ohT > 0) e.ohT--; if (e.slow > 0) e.slow--; if (e.gT > 0) e.gT--;
      if (e.rise > 0) { e.rise--; continue; }
      if (e.kx || e.ky) { var nx = e.x + e.kx, ny = e.y + e.ky; if (e.fly || colAt(nx, e.y) !== 1) e.x = nx; if (e.fly || colAt(e.x, ny) !== 1) e.y = ny; e.kx *= 0.78; e.ky *= 0.78; if (Math.abs(e.kx) < 0.05) e.kx = 0; if (Math.abs(e.ky) < 0.05) e.ky = 0; }
      if (e.stun > 0) { e.stun--; continue; }
      if (frz) continue;
      var dx = tx - e.x, dy = (ty - 4) - e.y, d = Math.hypot(dx, dy) || 1, sp = e.spd * (e.slow > 0 ? 0.5 : 1) * eK, vx = 0, vy = 0;
      var sq = e.sq ? sqOf(e) : null;
      if (sq) {      // 隊列のまま歩く（盾の機兵は前、機兵はうしろ）
        var gx = sq.x + e.ox - e.x, gy = sq.y + e.oy - e.y, gl = Math.hypot(gx, gy);
        if (gl > 1) { var gs = Math.min(0.9, gl * 0.1); var mx2 = e.x + gx / gl * gs, my2 = e.y + gy / gl * gs; if (colAt(mx2, e.y) !== 1) e.x = mx2; if (colAt(e.x, my2) !== 1) e.y = my2; }
        e.face = dx > 0 ? 1 : -1;
      }
      else if (e.straight) { e.x += e.vx; e.y += e.vy; e.face = e.vx > 0 ? 1 : -1; if (e.t > 420) { e.dead = true; e.deadT = 99; } }
      else if (e.ty === 'hebi') {      // くねって進み、近くで飛びつく
        if (e.st === 'tel') { if (e.t >= 16) { e.st = 'lunge'; e.t = 0; e.dvx = dx / d * 2.8; e.dvy = dy / d * 2.8; } }
        else if (e.st === 'lunge') { var lx2 = e.x + e.dvx, ly2 = e.y + e.dvy; if (colAt(lx2, e.y) !== 1) e.x = lx2; if (colAt(e.x, ly2) !== 1) e.y = ly2; if (e.t > 20) { e.st = 'go'; e.cd = 90 + (rng() * 60 | 0); } }
        else { if (--e.cd <= 0 && d < 56) { e.st = 'tel'; e.t = 0; } else moveGround(e, dx, dy, d, sp); }
        e.face = (e.st === 'lunge' ? e.dvx : dx) > 0 ? 1 : -1;
        if (e.t % 3 === 0) { e.tr.unshift({ x: e.x, y: e.y }); if (e.tr.length > 6) e.tr.length = 6; }
      } else if (e.ty === 'tate') {      // 盾の機兵: ゆっくり近づき、近くで盾ごと体当たり
        if (e.st === 'tel') { if (e.t >= 24) { e.st = 'bash'; e.t = 0; e.dvx = dx / d * 2.4; e.dvy = dy / d * 2.4; sfx('dash', 10); } }
        else if (e.st === 'bash') { var bx2 = e.x + e.dvx, by2 = e.y + e.dvy; if (colAt(bx2, e.y) !== 1) e.x = bx2; if (colAt(e.x, by2) !== 1) e.y = by2; if (e.t > 18) { e.st = 'go'; e.cd = 150 + (rng() * 60 | 0); } }
        else { if (--e.cd <= 0 && d < 64) { e.st = 'tel'; e.t = 0; } else moveGround(e, dx, dy, d, sp); }
        e.face = (e.st === 'bash' ? e.dvx : dx) > 0 ? 1 : -1;
      }
      else if (e.ty === 'ei') {
        if (e.st === 'go') { var a = Math.atan2(e.y - ty, e.x - tx) + 0.025, rr = 95; vx = (tx + Math.cos(a) * rr - e.x) * 0.06; vy = (ty + Math.sin(a) * rr * 0.75 - e.y) * 0.06; var l = Math.hypot(vx, vy); if (l > sp * 1.6) { vx = vx / l * sp * 1.6; vy = vy / l * sp * 1.6; } e.x += vx; e.y += vy; if (--e.cd <= 0 && d < 160) { e.st = 'tel'; e.t = 0; } }
        else if (e.st === 'tel') { if (e.t >= 28) { e.st = 'dive'; e.t = 0; e.dvx = dx / d * 3.3; e.dvy = dy / d * 3.3; } }
        else { e.x += e.dvx; e.y += e.dvy; if (e.t > 46) { e.st = 'go'; e.cd = 120 + (rng() * 80 | 0); } }
        e.face = (e.st === 'dive' ? e.dvx : dx) > 0 ? 1 : -1;
      } else if (e.ty === 'hei') {
        if (e.st === 'aim') { if (e.t >= 46) { var aa = Math.atan2(dy, dx); Z.shots.push({ x: e.x, y: e.y - 12, vx: Math.cos(aa) * 1.9, vy: Math.sin(aa) * 1.9, t: 0, dmg: 5 * dK(), r: 3 }); sfx('enemy_shot', 6); e.st = 'go'; e.cd = 170 + (rng() * 80 | 0); } }
        else { if (--e.cd <= 0 && d < 130) { e.st = 'aim'; e.t = 0; } else moveGround(e, dx, dy, d, sp); }
        e.face = dx > 0 ? 1 : -1;
      } else if (e.ty === 'oni') {
        if (e.st === 'tel') { if (e.t >= 34) { e.st = 'rush'; e.t = 0; e.dvx = dx / d * 2.6; e.dvy = dy / d * 2.6; } }
        else if (e.st === 'rush') { var mx = e.x + e.dvx, my = e.y + e.dvy; if (colAt(mx, e.y) !== 1) e.x = mx; if (colAt(e.x, my) !== 1) e.y = my; if (e.t > 40) { e.st = 'go'; e.cd = 200 + (rng() * 100 | 0); } }
        else { if (--e.cd <= 0 && d < 150) { e.st = 'tel'; e.t = 0; } else moveGround(e, dx, dy, d, sp); }
        e.face = dx > 0 ? 1 : -1;
      } else if (e.fly) { e.x += dx / d * sp; e.y += dy / d * sp; e.face = dx > 0 ? 1 : -1; }
      else { moveGround(e, dx, dy, d, sp); e.face = dx > 0 ? 1 : -1; }
      // 遠くへ離れた影は、二人の近くへ出なおす
      if (!e.straight && !e.elite && (Math.abs(e.x - tx) > 520 || Math.abs(e.y - ty) > 420)) { var p = edgeSpot(e.fly, false); if (p) { e.x = p.x; e.y = p.y; } }
      // 二人にふれた
      if (Z.state === 'play' && Z.inv <= 0 && Math.abs(e.x - tx) < e.r + 6 && Math.abs(e.y - ty) < e.r + 6 && Math.hypot(e.x - tx, (e.y - ty) * 1.2) < e.r + 5) hurt(e.dmg * dK(), e.ty);
    }
    // 押し合い（重ならないように）
    for (var gi = 0; gi < GRID.length; gi++) {
      var Lc = GRID[gi]; if (Lc.length < 2) continue;
      for (var a2 = 0; a2 < Lc.length; a2++) for (var b2 = a2 + 1; b2 < Lc.length; b2++) {
        var A2 = Lc[a2], B2 = Lc[b2]; if (A2.dead || B2.dead || A2.straight || B2.straight) continue;
        var ddx = A2.x - B2.x, ddy = A2.y - B2.y, dd = ddx * ddx + ddy * ddy, mn = (A2.r + B2.r) * 0.75; if (dd >= mn * mn || dd < 0.01) continue;
        dd = Math.sqrt(dd); var ux = ddx / dd * 0.45, uy = ddy / dd * 0.45, wa = A2.elite ? 0.1 : 1, wb = B2.elite ? 0.1 : 1;
        if (A2.fly || colAt(A2.x + ux * wa, A2.y + uy * wa) !== 1) { A2.x += ux * wa; A2.y += uy * wa; } if (B2.fly || colAt(B2.x - ux * wb, B2.y - uy * wb) !== 1) { B2.x -= ux * wb; B2.y -= uy * wb; }
      }
    }
    Z.en = Z.en.filter(function (e) { return !(e.dead && e.deadT > 18) && e.x > -100 && e.x < MW * T + 100; });
  }
  function moveGround(e, dx, dy, d, sp) {
    var vx, vy, f = d > 36 ? flowDir(e) : null;
    if (f) { vx = f[0] * 0.75 + dx / d * 0.25; vy = f[1] * 0.75 + dy / d * 0.25; var l = Math.hypot(vx, vy) || 1; vx /= l; vy /= l; } else { vx = dx / d; vy = dy / d; }
    if (e.ty === 'kani') { var w = Math.sin(e.t * 0.08) * 0.6; var px = -vy, py = vx; vx += px * w; vy += py * w; }
    else if (e.ty === 'hebi') { var w3 = Math.sin(e.t * 0.13 + e.ph) * 0.95; var qx = -vy, qy = vx; vx += qx * w3; vy += qy * w3; }
    var nx = e.x + vx * sp, ny = e.y + vy * sp;
    if (colAt(nx, e.y) !== 1) e.x = nx; if (colAt(e.x, ny) !== 1) e.y = ny;
  }

  // ================================================================ 中ボス「影の大ダコ」（私の解釈）
  var MIDHP = 3800;
  function spawnMid() {
    var p = freeSpot(Z.x, Z.y, 92, 120) || freeSpot(Z.x, Z.y, 60, 160), x = p ? p.x : clamp(Z.x, 8 * T, (MW - 8) * T), y = p ? p.y : Z.y - 90;
    ring(x, y, 46, '#b08aff', 40); ring(x, y, 30, '#ffffff', 30);
    Z.mid = { x: x, y: y, hp: MIDHP, max: MIDHP, st: 'rise', t: 0, cd: 90, flash: 0, dead: false, deadT: 0, legA: 0, seq: 0 };
    banner('影の大ダコ', '#b08aff', 150, 'SHADOW OCTOPUS'); R.snd('roar'); Z.shake = 8; R.bgm('boss');
    say('kurenai', 'た、タコ！？　ほのかちゃんが言ってたやつ……じゃないよね！？', 160, true);
  }
  function updMid() {
    var M = Z.mid; if (!M) return;
    M.t++; M.legA += 0.08; if (M.flash > 0) M.flash--;
    if (M.dead) { M.deadT++; if (M.deadT % 6 === 0 && M.deadT < 80) { spark(M.x + (rng() - 0.5) * 50, M.y - 18 + (rng() - 0.5) * 30, 10, ['#b08aff', '#ffffff', '#5a6aff'], 2); sfx('explosion', 3); } return; }
    if (M.st === 'rise') { if (M.t >= 70) { M.st = 'walk'; M.t = 0; } return; }
    var dx = Z.x - M.x, dy = Z.y - M.y, d = Math.hypot(dx, dy) || 1;
    if (M.st === 'walk') {
      if (d > 30) { M.x += dx / d * 0.34; M.y += dy / d * 0.34; }
      if (--M.cd <= 0) { var k = ['slam', 'ink', 'slam', 'call'][M.seq++ % 4]; M.st = k + 'W'; M.t = 0; if (k === 'slam') { var a0 = Math.atan2(dy, dx); M.lines = [a0 - 0.55, a0, a0 + 0.55].map(function (a) { return { a: a, len: 150 }; }); } }
    } else if (M.st === 'slamW') { if (M.t >= 44) { M.st = 'slam'; M.t = 0; Z.shake = 7; R.snd('hit_heavy'); M.lines.forEach(function (Ln) { for (var s = 20; s < Ln.len; s += 12) { var px = M.x + Math.cos(Ln.a) * s, py = M.y - 10 + Math.sin(Ln.a) * s; spark(px, py, 2, ['#3a2a6a', '#b08aff'], 1.2); circleHit(px, py, 0, 0, 0, null); if (Z.state === 'play' && Math.hypot(Z.x - px, Z.y - 6 - py) < 12) hurt(16 * dK(), 'slam'); } }); } }
    else if (M.st === 'slam') { if (M.t >= 26) { M.st = 'walk'; M.cd = 90; M.lines = null; } }
    else if (M.st === 'inkW') { if (M.t === 20) { for (var i = 0; i < 3; i++) { var tx = Z.x + (i - 1) * 40 + (rng() - 0.5) * 16, ty = Z.y + (rng() - 0.5) * 30; Z.marks.push({ k: 'ink', x: tx, y: ty, sx: M.x, sy: M.y - 26, t: 0, T: 40, r: 24 }); } R.snd('fire'); } if (M.t >= 50) { M.st = 'walk'; M.cd = 110; } }
    else if (M.st === 'callW') { if (M.t === 24) { for (var j = 0; j < 10; j++) { var a = j / 10 * PI * 2; spawnAt('kage', M.x + Math.cos(a) * 40, M.y + Math.sin(a) * 30, { rise: true }); } R.snd('roar'); } if (M.t >= 50) { M.st = 'walk'; M.cd = 100; } }
    if (Z.state === 'play' && Z.inv <= 0 && Math.hypot(Z.x - M.x, (Z.y - M.y) * 1.3) < 24) hurt(14 * dK(), 'tako');
  }
  function hitMid(dmg) {
    var M = Z.mid; M.hp -= dmg; M.flash = 4; if (rng() < 0.4) pop(M.x + (rng() - 0.5) * 30, M.y - 46, String(Math.round(dmg)), '#ffd0ff');
    if (M.hp <= 0) {
      M.hp = 0; M.dead = true; M.deadT = 0; M.lines = null; Z.midDone = true; R.snd('boss_die'); Z.flash = 0.5; Z.shake = 10;
      for (var i = 0; i < 26; i++) dropGem(M.x + (rng() - 0.5) * 60, M.y + (rng() - 0.5) * 40, 3);
      var cpM = landSpot(M.x, M.y); Z.items.push({ x: cpM.x, y: cpM.y, k: 'chest', q: 2, t: 0 }); Z.cross = Math.min(100, Z.cross + 30);
      if (R.GX && R.GX.gainExp) R.GX.gainExp(15);
      banner('影の大ダコを、しずめた', '#d8c8ff', 150, 'ここから、やりなおせる'); R.bgm(Z.ecl ? 'eclipse' : 'koniya');
      say('aoi', '……しずまった。でも、まだ影は来る。', 140, true);
      Z.ckQ = 90; Z.ckTo = 2;      // 少したってから、再開の印をとる（宝箱を拾う前の形で）
    }
  }

  // ================================================================ 2 体目の中ボス「影の大ウミヘビ」（8 分。2026-12-05 の作りこみ、私の解釈）
  //   頭と、28 の節の胴。頭への傷はそのまま、胴は 0.35 倍。もぐる → 地の下を波紋が追ってくる → 赤い輪の所から飛び出す / とぐろで囲んで、輪をちぢめる / 墨の弾を 3 回
  var HEBIHP = 5600, HN = 28, HS = 8;
  function spawnHebi() {
    var x = clamp(Z.x + (rng() - 0.5) * 140, 12 * T, (MW - 12) * T), y = SEA * T + 46, segs = [];
    for (var i = 0; i < HN; i++) segs.push({ x: x, y: y + i * 2 });
    Z.hebi = { x: x, y: y, a: -PI / 2, segs: segs, hp: HEBIHP, max: HEBIHP, st: 'rise', t: 0, cd: 90, seq: 0, flash: 0, dead: false, deadT: 0, z: 1, rip: null, warn: null, coil: null };
    banner('影の大ウミヘビ', '#7af3ff', 150, 'SHADOW SEA SERPENT'); R.snd('roar'); Z.shake = 8; R.bgm('boss');
    say('aoi', '海から、長い影……！　頭をねらって！', 150, true);
  }
  function hebiTurn(H, ta, k) { var d = ta - H.a; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; H.a += clamp(d, -k, k); }
  function updHebi() {
    var H = Z.hebi; if (!H) return;
    H.t++; if (H.flash > 0) H.flash--;
    if (H.dead) { H.deadT++; if (H.deadT % 5 === 0 && H.deadT < 90) { var s0 = H.segs[(H.deadT / 5 * 3) % HN | 0]; spark(s0.x, s0.y - 6, 10, ['#1a1640', '#7af3ff', '#ffffff'], 2); sfx('explosion', 3); } if (H.deadT > 130) Z.hebi = null; return; }
    var dx = Z.x - H.x, dy = Z.y - H.y, d = Math.hypot(dx, dy) || 1, sp = 0, ox = H.x, oy = H.y;
    if (H.st === 'rise') { H.z = Math.max(0, 1 - H.t / 50); hebiTurn(H, Math.atan2(dy, dx), 0.05); sp = 1.1; if (H.t >= 70) { H.st = 'chase'; H.t = 0; H.cd = 80; } }
    else if (H.st === 'chase') {
      hebiTurn(H, Math.atan2(dy, dx) + Math.sin(H.t * 0.07) * 0.55, 0.05); sp = d > 70 ? 1.35 : 0.9;
      if (--H.cd <= 0) {
        var k = ['dive', 'spit', 'coil', 'dive', 'coil', 'spit'][H.seq++ % 6]; H.st = k; H.t = 0;
        if (k === 'coil') H.coil = { cx: Z.x, cy: Z.y, r: 84, a: Math.atan2(H.y - Z.y, H.x - Z.x), dir: rng() < 0.5 ? 1 : -1 };
        if (k === 'dive') R.snd('whoosh');
      }
    } else if (H.st === 'dive') { H.z = Math.min(1, H.t / 30); sp = 1.5; hebiTurn(H, Math.atan2(dy, dx), 0.08); if (H.t >= 34) { H.st = 'under'; H.t = 0; H.rip = { x: H.x, y: H.y }; } }
    else if (H.st === 'under') {      // 地の下を、波紋だけが追ってくる
      var Rp = H.rip, rx = Z.x - Rp.x, ry = Z.y - Rp.y, rd = Math.hypot(rx, ry) || 1;
      if (H.t < 66 && rd > 3) { Rp.x += rx / rd * Math.min(2.4, rd); Rp.y += ry / rd * Math.min(2.4, rd); }
      if (H.t === 66) { H.warn = { x: Rp.x, y: Rp.y, r: 34, t: 0 }; R.snd('lock'); }
      if (H.warn) H.warn.t++;
      if (H.t >= 108) {      // 飛び出す
        var Wn = H.warn; H.x = Wn.x; H.y = Wn.y; H.a = -PI / 2 + (rng() - 0.5) * 0.8;
        H.segs.forEach(function (s, i) { s.x = H.x - Math.cos(H.a) * i * 1.5; s.y = H.y + i * 1.2; });
        H.z = 0; H.st = 'erupt'; H.t = 0; Z.shake = 9; R.snd('explosion'); spark(Wn.x, Wn.y - 6, 26, ['#1a1640', '#7af3ff', '#ffffff'], 2.6); ring(Wn.x, Wn.y, Wn.r + 10, '#7af3ff', 22);
        if (Z.state === 'play' && Math.hypot(Z.x - Wn.x, (Z.y - Wn.y) * 1.2) < Wn.r + 4) hurt(18 * dK(), 'hebi');
        H.warn = null; H.rip = null;
      }
    } else if (H.st === 'erupt') { sp = 0.5; hebiTurn(H, Math.atan2(dy, dx), 0.06); if (H.t >= 40) { H.st = 'chase'; H.t = 0; H.cd = 110; } }
    else if (H.st === 'coil') {      // とぐろ: 回りながら、輪をちぢめる（ダッシュでぬける）
      var C = H.coil; C.r = Math.max(30, 84 - H.t * 0.34); C.a += C.dir * 2.5 / C.r;
      var nx = C.cx + Math.cos(C.a) * C.r, ny = C.cy + Math.sin(C.a) * C.r * 0.8; H.a = Math.atan2(ny - H.y, nx - H.x); H.x += (nx - H.x) * 0.35; H.y += (ny - H.y) * 0.35;
      if (H.t === 1) { R.snd('gust'); sayQ('kurenai', 'かこまれる……！　ダッシュで ぬけよう！', 110); }
      if (H.t >= 170) { H.st = 'chase'; H.t = 0; H.cd = 90; H.coil = null; }
    } else if (H.st === 'spit') {      // 頭を上げて、墨の弾を 3 回
      hebiTurn(H, Math.atan2(dy, dx), 0.1);
      if (H.t === 24 || H.t === 54 || H.t === 84) { var a0 = Math.atan2(dy - 6, dx); for (var b = -3; b <= 3; b++) { var aa = a0 + b * 0.2; Z.shots.push({ x: H.x, y: H.y - 10, vx: Math.cos(aa) * 1.8, vy: Math.sin(aa) * 1.8, t: 0, dmg: 9 * dK(), r: 4, ink: true }); } R.snd('fire'); }
      if (H.t >= 110) { H.st = 'chase'; H.t = 0; H.cd = 100; }
    }
    if (sp > 0) { H.x += Math.cos(H.a) * sp; H.y += Math.sin(H.a) * sp; }
    H.x = clamp(H.x, 3 * T, (MW - 3) * T); H.y = clamp(H.y, 4 * T, (MH - 2) * T);
    H.mv = Math.hypot(H.x - ox, H.y - oy);
    // 胴: 前の節から HS ドットはなれて、ついていく
    if (H.st !== 'under') { var px = H.x, py = H.y; H.segs.forEach(function (s) { var sx = s.x - px, sy = s.y - py, sl = Math.hypot(sx, sy); if (sl > HS) { s.x = px + sx / sl * HS; s.y = py + sy / sl * HS; } px = s.x; py = s.y; }); }
    // 二人にふれた（頭 14・胴 9）
    if (Z.state === 'play' && Z.inv <= 0 && H.z < 0.5) {
      if (Math.hypot(Z.x - H.x, (Z.y - H.y) * 1.2) < 13) hurt(14 * dK(), 'hebi');
      else for (var i = 2; i < HN; i += 2) { var s2 = H.segs[i]; if (Math.abs(Z.x - s2.x) < 10 && Math.hypot(Z.x - s2.x, (Z.y - s2.y) * 1.2) < 9) { hurt(9 * dK(), 'hebi'); break; } }
    }
  }
  function hitHebi(dmg) {
    var H = Z.hebi; if (!H || H.dead || H.z > 0.5) return;
    H.hp -= dmg; H.flash = 4; if (rng() < 0.4) pop(H.x + (rng() - 0.5) * 20, H.y - 26, String(Math.round(dmg)), '#bff4ff');
    if (H.hp <= 0) {
      H.hp = 0; H.dead = true; H.deadT = 0; H.warn = null; H.rip = null; H.coil = null; Z.hebiDone = true; R.snd('boss_die'); Z.flash = 0.5; Z.shake = 10;
      for (var i = 0; i < 30; i++) { var s = H.segs[(i * 3) % HN]; dropGem(s.x + (rng() - 0.5) * 16, Math.min(s.y, (SEA - 2) * T) + (rng() - 0.5) * 12, 3); }
      var cp = landSpot(H.x, H.y); Z.items.push({ x: cp.x, y: cp.y, k: 'chest', q: 3, t: 0 }); Z.cross = Math.min(100, Z.cross + 30);
      if (R.GX && R.GX.gainExp) R.GX.gainExp(15);
      banner('影の大ウミヘビを、しずめた', '#bff4ff', 150, 'ここから、やりなおせる'); R.bgm(Z.ecl ? 'eclipse' : 'koniya');
      sayQ('kurenai', 'へへっ、ウミヘビも おしまい！　潮が変わるまで、あと少し！', 140);
      Z.ckQ = 90; Z.ckTo = 3;
    }
  }

  // ================================================================ 町の人（2026-12-05 の作りこみ、私の解釈）。1 分のうちに迎えに行くと、うしろをついて来る。待合所の戸口まで送る
  var TOWNS = [
    { k: 'oji', call: 'おーい！', fol: 'すまん、腰がぬけて……！　待合所まで、たのむ！', safe: 'おじさん、ぶじでよかった～！' },
    { k: 'ko', call: 'こわいよ～', fol: 'おねえちゃんたち……いっしょに行って、いいの？', safe: 'よしよし。もう、だいじょうぶですよ～' },
    { k: 'ane', call: 'だれか～！', fol: 'お店の戸じまりしてたら、にげおくれちゃって……！', safe: 'あっ、お店のおねえさん！　こっちです～！' },
    { k: 'oba', call: 'おやまあ……', fol: 'ありがとうねえ。ゆっくりで、ごめんねえ', safe: 'おばあちゃん！　……あれ？　うちのおばあちゃんじゃ、なかったです～' }
  ];
  function townSpawn() {
    var D = TOWNS[Z.town.i % 4], p = null, k; Z.town.i++;
    for (k = 0; k < 30 && !p; k++) { var q = freeSpot(Z.x, Z.y, 230, 440); if (q && Math.hypot(q.x - A.door.x, q.y - A.door.y) > 260 && q.y < (SEA - 4) * T) p = q; }
    if (!p) p = freeSpot(Z.x, Z.y, 200, 520); if (!p) return;
    Z.town.L.push({ k: D.k, D: D, x: p.x, y: p.y, st: 'wait', left: 60 * 60, t: 0, face: p.x < Z.x ? 1 : -1, walkA: 0, mv: false, sc: 0 });
    R.snd('checkpoint');
    if (!Z.tut.town) onceQ('town', 'aoi', '町の人が、まだ外にいる……！　待合所まで、送ってあげよう。', 150); else sayQ('kurenai', '町の人が、また外に！　むかえに行こう！', 120);
  }
  function updTown() {
    Z.town.L.forEach(function (v) {
      v.t++; v.mv = false;
      var d = Math.hypot(Z.x - v.x, Z.y - v.y);
      if (v.st === 'wait') {
        v.face = Z.x > v.x ? 1 : -1;
        if (--v.left <= 0) { v.st = 'hide'; v.t = 0; Z.town.hid++; pop(v.x, v.y - 30, '家の中へ、隠れた', '#ffe0b0', true); return; }
        if (d < 30 && Z.state === 'play') { v.st = 'follow'; v.t = 0; sayQ('town', v.D.fol, 140); R.snd('select'); onceQ('town2', 'kurenai', 'よーし、待合所まで いっしょに行こう！', 120); }
      } else if (v.st === 'follow' || v.st === 'scare') {
        if (v.st === 'scare') { if (--v.sc <= 0) v.st = 'follow'; }
        else {
          var tg = Z.hist.length > 26 ? Z.hist[Z.hist.length - 26] : { x: Z.fx2, y: Z.fy2 }, tx = tg.x - v.x, ty = tg.y - v.y, tl = Math.hypot(tx, ty);
          if (tl > 10) { var s = Math.min(v.k === 'oba' ? 1.3 : 1.7, tl * 0.08 + 0.4), nx = v.x + tx / tl * s, ny = v.y + ty / tl * s; if (colAt(nx, v.y) === 0) v.x = nx; if (colAt(v.x, ny) === 0) v.y = ny; v.mv = true; v.walkA++; if (Math.abs(tx) > 0.5) v.face = tx > 0 ? 1 : -1; }
          if (d > 230) { v.st = 'wait'; v.left = Math.max(v.left, 20 * 60); sayQ('town', 'ま、待って～！', 80); }      // はぐれた
          if (v.t % 6 === 0) near(v.x, v.y, 14, function (e) { if (v.st !== 'follow' || e.rise > 0 || e.straight) return; if (Math.hypot(e.x - v.x, e.y - v.y) < e.r + 5) { v.st = 'scare'; v.sc = 30; pop(v.x, v.y - 30, 'ひゃっ！', '#ffe0b0'); } });      // 影にふれると、こわがって少し止まる（けがはしない）
        }
        if (Math.hypot(v.x - A.door.x, v.y - A.door.y) < 26) { v.st = 'in'; v.t = 0; rescued(v); }
      } else if (v.st === 'in') { v.x += (A.door.x - v.x) * 0.1; v.y += (A.door.y - 10 - v.y) * 0.08; v.mv = true; v.walkA++; }
    });
    Z.town.L = Z.town.L.filter(function (v) { return !((v.st === 'in' || v.st === 'hide') && v.t > 40); });
  }
  function rescued(v) {
    var TN = Z.town; TN.saved++;
    var hv = Math.round(Z.max * 0.25); Z.hp = Math.min(Z.max, Z.hp + hv); pop(Z.x, Z.y - 44, '体力 +' + hv, '#9dffb0', true);
    R.snd('checkpoint'); ring(A.door.x, A.door.y - 8, 40, '#ffe0b0', 24); spark(A.door.x, A.door.y - 10, 16, ['#ffe0b0', '#ffffff', '#ffd36a'], 1.6);
    banner('町の人を、待合所へ送った', '#ffe0b0', 120, TN.saved + ' / 4 人');
    sayQ('honoka', v.D.safe, 140);
    Z.hon = { x: A.door.x + 18, y: A.door.y + 2, face: -1, mode: 'wave', t: 0, door: 220, a: 0 };      // 戸口で、ほのかが手をふる
    Z.chestQ.push(1); Z.chestT = 80;      // お礼の月の宝箱
  }
  function townShip() {      // 船が来たとき: ついて来ていた人は待合所へ走りこみ、待っていた人は家に隠れる
    Z.town.L.forEach(function (v) { if (v.st === 'follow' || v.st === 'scare' || v.st === 'in') { if (v.st !== 'in') Z.town.saved++; } else if (v.st === 'wait') Z.town.hid++; });
    Z.town.L = [];
  }

  // ================================================================ 石の灯籠・神社・月食と灯台（2026-12-05 の作りこみ、私の解釈）
  function updLanterns() {
    var LIT = Math.round(70 * 60 * durK());
    Z.lan.forEach(function (l) {
      var d = Math.hypot(Z.x - l.x, Z.y - l.y);
      if (l.lit > 0) {
        l.lit--; l.pT++;
        if (l.pT % 50 === 0) { var r = 62 * areaK(); circleHit(l.x, l.y - 10, r, (6 + sec() / 30) * mightK(), 1.2, {}, { slow: 50, partK: 0.5 }); ring(l.x, l.y - 6, r, '#bfe8ff', 18); }
        if (l.lit === 0) { l.cd = 12 * 60; spark(l.x, l.y - 12, 6, ['#bfe8ff', '#ffffff'], 1); }
      } else if (l.cd > 0) l.cd--;
      else if (d < 20 && Z.state === 'play') {
        if (++l.ch >= 60) { l.ch = 0; l.lit = LIT; l.pT = 0; Z.lanN++; R.snd('crystal'); ring(l.x, l.y - 10, 40, '#bfe8ff', 24); spark(l.x, l.y - 12, 14, ['#bfe8ff', '#ffffff', '#5ac8ff'], 1.6); pop(l.x, l.y - 30, '灯籠に、月の光', '#bfe8ff', true); onceQ('lan2', 'kurenai', 'わっ、灯籠が光った！　影が、近よれないみたい！', 120); }
      } else if (l.ch > 0) l.ch = Math.max(0, l.ch - 2);
      if (!Z.tut.lan && l.lit <= 0 && l.cd <= 0 && d < 90 && sec() > 25) onceQ('lan', 'aoi', 'この灯籠……月の光をためられるみたい。そばで少し待ってみよう。', 150);
    });
  }
  function shrineOn() {
    Z.shr.on = 90 * 60; Z.shr.ch = 0; R.snd('moon_half');
    if (!Z.shr.n) sayQ('aoi', '……北の神社が、光ってる。行ってみよう。', 150); else sayQ('kurenai', 'また神社が光ってる！　お参りしに行こう！', 140);
  }
  function updShrine() {
    var S = Z.shr; if (S.on <= 0) return; S.on--;
    if (Math.hypot(Z.x - A.shrine.x, Z.y - A.shrine.y) < 24 && Z.state === 'play') {
      if (++S.ch >= 45) { S.ch = 0; S.on = 0; S.n++; R.snd('seal'); ring(A.shrine.x, A.shrine.y - 8, 50, '#ffe08a', 26); spark(A.shrine.x, A.shrine.y - 14, 18, ['#ffe08a', '#ffffff', '#bfe4ff'], 1.8); openShrine(); }
    } else S.ch = Math.max(0, S.ch - 2);
  }
  function openShrine() {
    var c = BLESS.filter(function (b) { return !bl(b.id); }), L = [];
    while (L.length < 3 && c.length) { var j = (rng() * c.length) | 0; L.push({ t: 'bl', id: c[j].id }); c.splice(j, 1); }
    if (!L.length) { L.push({ t: 'heal' }); L.push({ t: 'cross' }); }
    Z.menu = { kind: 'shrine', opts: L, sel: 0, t: 0 };
    onceQ('shrine', 'aoi', '島の神さまに、お願いしよう。……ひとつだけ、ね。', 130);
  }
  function eclipseEvent() {
    if (Z.eclDone || Z.ecl) return;
    if (!eclTalkSeen && hasTalk('koniya_eclipse')) { eclTalkSeen = true; Z.state = 'talk'; Z.ev.eclA = 0; R.beginTalk('koniya_eclipse', { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; startEclipse(); } }); }
    else startEclipse();
  }
  function startEclipse() {
    Z.ecl = { t: Math.round(72 * Math.min(1, Z.ev.eclA || 0)), T: 60 * 60 }; Z.ev.eclA = 0;      // 会話のあいだに欠けはじめた月（暗さ 0.6 まで）の続きから
    banner('月食', '#ff8a7a', 140, 'LUNAR ECLIPSE'); R.snd('moon_new'); if (!Z.hebi) R.bgm('eclipse');
    if (!Z.light.on) sayQ('aoi', '灯台は、東の防波堤の先……！　灯をともそう。', 150);
  }
  function endEclipse() {
    if (!Z.ecl) return; Z.ecl = null; Z.eclDone = true;
    banner('月が、もどってきた', '#bfe4ff', 110, 'THE MOON RETURNS'); R.snd('moon_full');
    if (!Z.hebi || Z.hebi.dead) R.bgm('koniya');
  }
  function updEclipse() {
    var E = Z.ecl, L = Z.light;
    if (E && ++E.t >= E.T) endEclipse();
    if (!L.on && E) {
      if (Math.hypot(Z.x - A.light.x, Z.y - A.light.y) < 22 && Z.state === 'play') {
        if (++L.ch >= 90) {
          L.on = true; L.ch = 0; L.a = PI; L.t = 0; Z.flash = 0.35; R.snd('mirror'); ring(90 * T, 72 * T, 60, '#ffe8a0', 30);
          banner('灯台に、灯がともった', '#ffe8a0', 120, 'THE LIGHTHOUSE SHINES'); say('kurenai', 'やった、灯台がついた！　光が、町じゅうを照らしてる！', 140, true);
          Z.chestQ.push(2); Z.chestT = 90;
        }
      } else L.ch = Math.max(0, L.ch - 2);
    }
    if (L.on && !Z.boss) {      // まわる光（船が来るまで）: 光の筋の中の影を焼いて止める
      L.a += 0.025; L.t++;
      if (L.t % 6 === 0) {
        var ox = 90 * T, oy = 72 * T, dm = 20 * mightK();
        Z.en.forEach(function (e) {
          if (e.dead || e.rise > 0) return; var ex = e.x - ox, ey = e.y - oy, ed = Math.hypot(ex, ey); if (ed > 900 || ed < 10) return;
          var ad = Math.atan2(ey, ex) - L.a; while (ad > PI) ad -= PI * 2; while (ad < -PI) ad += PI * 2; if (Math.abs(ad) > 0.09) return;
          e.stun = Math.max(e.stun, 30); hitEnemy(e, dm, ex, ey, 0.6);
        });
        var Hb = Z.hebi; if (Hb && !Hb.dead && Hb.z < 0.5) { var ha = Math.atan2(Hb.y - oy, Hb.x - ox) - L.a; while (ha > PI) ha -= PI * 2; while (ha < -PI) ha += PI * 2; if (Math.abs(ha) < 0.09) hitHebi(dm * 0.5); }
      }
    }
  }
  function mood() {      // 夜の色: a = 暗さ、c = 暗さの色、sea = 海の上にかける色、moon = 月の光の道の強さ、hr = 二人のまわりの明るさ
    var s = sec(), E = Z.ecl, u = 0;
    if (E) u = Math.min(1, E.t / 120, (E.T - E.t) / 120); else if (Z.state === 'talk' && Z.ev.eclA) u = Math.min(1, Z.ev.eclA) * 0.6;
    if (Z.boss && !Z.boss.dead) return { a: 0.5, c: '4,8,30', sea: 'rgba(60,20,40,0.10)', moon: 0.8, hr: 120 };
    if (u > 0) return { a: 0.44 + 0.22 * u, c: Math.round(4 + 26 * u) + ',' + Math.round(8 - 4 * u) + ',' + Math.round(30 - 16 * u), sea: 'rgba(110,14,24,' + (0.24 * u).toFixed(3) + ')', moon: 1 - 0.85 * u, hr: 120 - 30 * u };
    if (s < 420) { var k = s / 420; return { a: 0.40 + 0.07 * k, c: '4,8,30', sea: 'rgba(40,20,90,' + (0.13 * k).toFixed(3) + ')', moon: 1, hr: 120 }; }
    return { a: 0.44, c: '4,10,34', sea: 'rgba(40,150,210,0.12)', moon: 1.25, hr: 124 };      // 月食のあと: 青い月が、いちばん強く光る
  }

  // ================================================================ 帝国の吸光艦（私の解釈）
  function newBoss() {
    var x = clamp(Z.x, 26 * T, 80 * T), y = SEA * T + 34;
    return { x: MW * T + 160, tx: x, y: y, st: 'enter', t: 0, open: 0, dead: false, deadT: 0, beamA: -PI / 2, lamp: 0, beamT: 0, sink: 0, cd: { tL: 60, tR: 100, launch: 240, laser: 200, pull: 420, bub: 120 }, pullT: 0, laser: null,
      parts: [{ id: 'tL', dx: -64, dy: -16, r: 12, hp: 2000, max: 2000, flash: 0 }, { id: 'tR', dx: 64, dy: -16, r: 12, hp: 2000, max: 2000, flash: 0 }, { id: 'core', dx: 0, dy: -10, r: 14, hp: 7000, max: 7000, flash: 0 }] };
  }
  function bossParts() { var B = Z.boss; B.parts.forEach(function (p) { p.x = B.x + p.dx; p.y = B.y + p.dy + Math.sin(B.t * 0.03) * 1; }); }
  function bossHp() { var B = Z.boss, s = 0, m = 0; B.parts.forEach(function (p) { s += Math.max(0, p.hp); m += p.max; }); return [s, m]; }
  function updBoss() {
    var B = Z.boss; if (!B) return;
    B.t++; B.parts.forEach(function (p) { if (p.flash > 0) p.flash--; });
    if (B.st === 'enter') { B.x += (B.tx - B.x) * 0.03; if (Math.abs(B.x - B.tx) < 2) { B.x = B.tx; } bossParts(); return; }
    if (B.dead) { B.deadT++; B.sink = Math.min(1, B.deadT / 160); if (B.deadT % 7 === 0 && B.deadT < 150) { spark(B.x + (rng() - 0.5) * 180, B.y - 20 + (rng() - 0.5) * 30, 12, ['#ff8a3a', '#ffd36a', '#ffffff'], 2.4); sfx('explosion', 3); Z.shake = 5; } bossParts(); return; }
    if (B.st !== 'fight') { bossParts(); return; }
    B.x = B.tx + Math.sin(B.t * 0.008) * 18; bossParts();
    var tL = B.parts[0], tR = B.parts[1], core = B.parts[2], ph2 = tL.hp <= 0 && tR.hp <= 0;
    if (ph2 && B.open < 1) { B.open = Math.min(1, B.open + 0.012); if (B.open > 0.98 && !B.saidOpen) { B.saidOpen = 1; say('aoi', '芯が開いた……！　いまだよ、紅！', 120, true); banner('光を吸う芯が、開いた', '#bfe4ff', 100); } }
    // 探照灯（光を吸う灯り）: 陸のほうをゆっくりなめる。灯りの中にいると、影がわいて少し痛い
    B.beamA = -PI / 2 + Math.sin(B.t * 0.011) * 0.95; var lx = B.x + 20, ly = B.y - 30;
    var bdx = Z.x - lx, bdy = Z.y - 6 - ly, bd = Math.hypot(bdx, bdy), ba = Math.atan2(bdy, bdx) - B.beamA; while (ba > PI) ba -= PI * 2; while (ba < -PI) ba += PI * 2;
    if (Z.state === 'play' && bd < 320 && Math.abs(ba) < 0.15) { if (++B.beamT % 30 === 0) { for (var i = 0; i < 3; i++) { var a = rng() * PI * 2; spawnAt('kage', Z.x + Math.cos(a) * 60, Z.y + Math.sin(a) * 45, { rise: true }); } Z.hp = Math.max(1, Z.hp - 3); pop(Z.x, Z.y - 40, '光を吸われた', '#bfe4ff'); once('beam', 'aoi', 'あの灯りの中は、だめ……！　光を吸われる！', 140); } } else B.beamT = 0;
    // 砲台の砲弾（落ちる所に印）
    [tL, tR].forEach(function (p) { if (p.hp <= 0) return; if (--B.cd[p.id] <= 0) { B.cd[p.id] = 96 + (rng() * 30 | 0); for (var j = 0; j < 3; j++) Z.marks.push({ k: 'shell', x: Z.x + (j - 1) * 26 + (rng() - 0.5) * 20, y: Z.y + (rng() - 0.5) * 24, sx: p.x, sy: p.y - 8, t: -j * 6, T: 56, r: 20, dmg: 16 * dK() }); R.snd('fire'); } });
    // 甲板から影を放つ
    if (--B.cd.launch <= 0) { B.cd.launch = ph2 ? 260 : 340; for (var k = 0; k < 7; k++) spawnAt('kage', B.x + (k - 3) * 22, SEA * T - 6, { rise: true }); sfx('roar', 30); }
    if (ph2 && B.open > 0.9) {
      // 吸光砲: 岸にそって横一線（予告のあと）
      if (!B.laser && --B.cd.laser <= 0) { B.laser = { y: clamp(Z.y - 6, SEA * T - 170, SEA * T - 14), t: 0 }; R.snd('lock'); }
      if (B.laser) { var Lz = B.laser; Lz.t++; if (Lz.t === 60) { R.snd('rail'); Z.shake = 8; Z.flash = 0.3; } if (Lz.t > 60 && Lz.t < 90 && Z.state === 'play' && Math.abs(Z.y - 6 - Lz.y) < 9) hurt(22 * dK(), 'laser'); if (Lz.t >= 92) { B.laser = null; B.cd.laser = 230; } }
      // 吸いこみ: 船のほうへ引っぱられる
      if (B.pullT > 0) { B.pullT--; var px = B.x - Z.x, py = (SEA * T) - Z.y, pd = Math.hypot(px, py) || 1; if (Z.dashT <= 0) { var nx = Z.x + px / pd * 0.5, ny = Z.y + py / pd * 0.5; if (!blockedP(nx, Z.y)) Z.x = nx; if (!blockedP(Z.x, ny)) Z.y = ny; } if (B.pullT % 12 === 0) Z.motes.push({ x: Z.x + (rng() - 0.5) * 80, y: Z.y + (rng() - 0.5) * 60, t: 0, tx: B.x, ty: B.y - 20, sp: 3 }); }
      else if (--B.cd.pull <= 0) { B.pullT = 150; B.cd.pull = 460; say('kurenai', '吸いこまれる……！　足をふんばって！', 110, true); R.snd('gust'); }
      // 芯からの泡の弾
      if (--B.cd.bub <= 0) { B.cd.bub = 110; var a0 = Math.atan2(Z.y - 8 - core.y, Z.x - core.x); for (var b = -2; b <= 2; b++) { var aa = a0 + b * 0.22; Z.shots.push({ x: core.x, y: core.y - 6, vx: Math.cos(aa) * 1.9, vy: Math.sin(aa) * 1.9, t: 0, dmg: 12 * dK(), r: 5, bub: true }); } sfx('enemy_shot', 8); }
    }
  }
  function hitPart(p, dmg) {
    var B = Z.boss; if (p.hp <= 0) return;
    if (p.id === 'core') dmg *= 1.0;
    p.hp -= dmg; p.flash = 4; if (rng() < 0.45) pop(p.x + (rng() - 0.5) * 16, p.y - 20, String(Math.round(dmg)), '#ffd0a0');
    if (p.hp <= 0) {
      p.hp = 0; R.snd('explosion'); Z.shake = 9; Z.flash = 0.35; spark(p.x, p.y, 30, ['#ff8a3a', '#ffd36a', '#ffffff'], 2.6); ring(p.x, p.y, 40, '#ffb04a', 22);
      if (p.id !== 'core') { banner(p.id === 'tL' ? '左の砲台を、こわした' : '右の砲台を、こわした', '#ffd36a', 90); for (var i = 0; i < 10; i++) dropGem(p.x + (rng() - 0.5) * 30, SEA * T - 10 - rng() * 20, 4); }
      else { B.dead = true; B.deadT = 0; B.laser = null; B.pullT = 0; R.snd('boss_die'); Z.flash = 0.7; if (R.GX && R.GX.gainExp) R.GX.gainExp(30); goal(); }
    }
  }
  function startBoss() {
    Z.boss = newBoss(); bossParts(); Z.marks = Z.marks.filter(function (m) { return m.k !== 'ink'; });
    banner('潮が、変わった', '#bfe4ff', 140, 'THE TIDE TURNS'); R.snd('mirror');
    if (Z.mid && !Z.mid.dead) { spark(Z.mid.x, Z.mid.y - 20, 30, ['#3a2a6a', '#b08aff', '#ffffff'], 2.2); ring(Z.mid.x, Z.mid.y - 10, 60, '#b08aff', 24); Z.mid = null; Z.midDone = true; }   // しずめきれなかった大ダコは、船が来ると海へ帰る
    if (Z.hebi && !Z.hebi.dead) { spark(Z.hebi.x, Z.hebi.y - 10, 30, ['#1a1640', '#7af3ff', '#ffffff'], 2.2); ring(Z.hebi.x, Z.hebi.y, 60, '#7af3ff', 24); Z.hebi = null; Z.hebiDone = true; }   // 大ウミヘビも
    if (Z.ecl) { Z.ecl = null; Z.eclDone = true; }
    Z.shr.on = 0; townShip(); Z.chestQ = [];
    Z.ckQ = 0;
    if (!CK || CK.ck < 4) snapshot(4); Z.ck = 4;
    var go = function () { G.state = 'shoot'; Z.state = 'play'; Z.boss.st = 'fight'; Z.boss.x = Z.boss.tx; bossParts(); R.bgm('boss'); banner('帝国の吸光艦', '#ff9a8a', 140, 'IMPERIAL LIGHT-EATER'); };
    if (!bossTalkSeen && hasTalk('koniya_boss')) { bossTalkSeen = true; Z.state = 'talk'; R.beginTalk('koniya_boss', { mid: true, onEnd: go }); } else { Z.boss.x = Z.boss.tx; go(); }
  }

  // ================================================================ 二人
  function hurt(dmg, src) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Surv.debug.god || Z.crossT > 0) return false;
    dmg = Math.round(dmg); Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; Z.inv = 40; Z.dmgBy[src || '?'] = (Z.dmgBy[src || '?'] || 0) + dmg; Z.hurtT = 12; Z.shake = 5; Z.flashR = 0.3; R.snd('hurt');
    pop(Z.x, Z.y - 36, '-' + dmg, '#ff6a7a', true);
    if (Z.hp < Z.max * 0.3 && Z.hp > 0) once('low', 'aoi', '体力が、あぶない……！　木箱の黒糖をさがそう。', 140);
    if (Z.hp <= 0) { Z.state = 'over'; Z.overT = 100; Z.overA = 0; R.bgm('gameover'); }
    return true;
  }
  function updPlayer() {
    var p = G.pl, B = R.Surv.debug.auto ? bot() : null, i;
    var inp = B || { mx: (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my: (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), dash: I.hit.dash || I.hit.jump, cross: I.hit.special || I.hit.cross, sw: I.hit.switch };
    var mx = inp.mx, my = inp.my, ml = Math.hypot(mx, my);
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.dashCd > 0) Z.dashCd--; if (Z.swapT > 0) Z.swapT--; if (Z.crossT > 0) Z.crossT--;
    Z.an.kurenai = Math.max(0, Z.an.kurenai - 1); Z.an.aoi = Math.max(0, Z.an.aoi - 1);
    // 体力の回復（結の心）
    if (pl('reg')) Z.hp = Math.min(Z.max, Z.hp + 0.005 * pl('reg'));
    if (ml > 0 && Z.dashT <= 0) { Z.ax = mx / ml; Z.ay = my / ml; Z.fa = Math.atan2(Z.ay, Z.ax); if (mx) Z.face = mx > 0 ? 1 : -1; }
    // 交代（前に立つほうの武器が少し強い）
    if (inp.sw && Z.swapT <= 0) { p.who = other(p.who); Z.swapT = 20; R.snd('switch'); spark(Z.x, Z.y - 14, 12, [COL[p.who], '#ffffff'], 1.8); circleHit(Z.x, Z.y - 6, 40, 12 * mightK(), 3, {}); ring(Z.x, Z.y - 6, 40, COL[p.who], 16); var fx = Z.fx2, fy = Z.fy2; Z.fx2 = Z.x; Z.fy2 = Z.y; if (!blockedP(fx, fy)) { Z.x = fx; Z.y = fy; } Z.hist = []; }
    // 紅蒼交錯
    if (inp.cross) { if (Z.cross >= 100 && Z.crossT <= 0) crossArt(); else if (Z.cross < 100) R.snd('deny'); }
    // ダッシュ
    if (inp.dash && Z.dashCd <= 0 && Z.dashT <= 0) { Z.dashT = 10; Z.dashCd = dashMax(); Z.dvx = ml > 0 ? mx / ml : Z.ax; Z.dvy = ml > 0 ? my / ml : Z.ay; Z.inv = Math.max(Z.inv, 16); R.snd('dash'); }
    var spd, vx, vy;
    if (Z.dashT > 0) { Z.dashT--; vx = Z.dvx * 3.6; vy = Z.dvy * 3.6; spark(Z.x, Z.y - 4, 1, [COL[p.who]], 0.4); }
    else { spd = 1.25 * (1 + 0.08 * pl('spd')) * (bl('bWind') ? 1.12 : 1) * (inInk() ? 0.55 : 1); vx = ml > 0 ? mx / ml * spd : 0; vy = ml > 0 ? my / ml * spd : 0; }
    Z.moving = Math.abs(vx) + Math.abs(vy) > 0.01;
    if (Z.moving) {
      var n = Math.ceil(Math.max(Math.abs(vx), Math.abs(vy)) / 1.2);
      for (i = 0; i < n; i++) { if (!blockedP(Z.x + vx / n, Z.y)) Z.x += vx / n; else nudge(0, vx); if (!blockedP(Z.x, Z.y + vy / n)) Z.y += vy / n; else nudge(1, vy); }
      Z.walkA++;
    }
    // ついてくる、もう一人（歩いた道を、少しうしろから）
    var hl = Z.hist[Z.hist.length - 1]; if (!hl || Math.hypot(hl.x - Z.x, hl.y - Z.y) > 2) Z.hist.push({ x: Z.x, y: Z.y }); if (Z.hist.length > 40) Z.hist.shift();
    var tgt = Z.hist.length > 9 ? Z.hist[Z.hist.length - 10] : null, ox = Z.fx2, oy = Z.fy2;
    if (tgt) { Z.fx2 += (tgt.x - Z.fx2) * 0.3; Z.fy2 += (tgt.y - Z.fy2) * 0.3; }
    else if (Math.hypot(Z.x - Z.fx2, Z.y - Z.fy2) > 22) { Z.fx2 += (Z.x - Z.fx2) * 0.08; Z.fy2 += (Z.y - Z.fy2) * 0.08; }
    Z.fmoving = Math.hypot(Z.fx2 - ox, Z.fy2 - oy) > 0.3; if (Math.abs(Z.fx2 - ox) > 0.2) Z.ffa = Z.fx2 > ox ? 1 : -1;
  }
  function nudge(axis, v) {
    var s = v > 0 ? 1 : -1, k;
    for (k = 1; k <= 6; k++) {
      if (axis === 0) { if (!blockedP(Z.x + s, Z.y - k)) { Z.y -= 0.6; return; } if (!blockedP(Z.x + s, Z.y + k)) { Z.y += 0.6; return; } }
      else { if (!blockedP(Z.x - k, Z.y + s)) { Z.x -= 0.6; return; } if (!blockedP(Z.x + k, Z.y + s)) { Z.x += 0.6; return; } }
    }
  }
  function inInk() { for (var i = 0; i < Z.inks.length; i++) { var q = Z.inks[i]; if (Math.hypot(Z.x - q.x, (Z.y - q.y) * 1.4) < q.r) return true; } return false; }
  function crossArt() {      // 紅蒼交錯: 画面の影をすべてなぎはらう
    Z.cross = 0; Z.crossT = 54; Z.inv = Math.max(Z.inv, 60); Z.flash = 0.6; Z.shake = 10; R.snd('cross');
    var dmg = (60 + Z.lv * 10) * mightK();
    Z.en.forEach(function (e) { if (e.dead || Math.abs(e.x - Z.camX - W / 2) > W / 2 + 20 || Math.abs(e.y - Z.camY - H / 2) > H / 2 + 20) return; e.stun = Math.max(e.stun, 40); hitEnemy(e, dmg, e.x - Z.x, e.y - Z.y, 3); });
    if (Z.mid && !Z.mid.dead && Z.mid.st !== 'rise') hitMid(dmg * 2.5);
    if (Z.boss && Z.boss.st === 'fight') Z.boss.parts.forEach(function (q) { if (q.hp > 0 && (q.id !== 'core' || Z.boss.open > 0.7)) hitPart(q, dmg * 3); });
    if (Z.hebi && !Z.hebi.dead && Z.hebi.z < 0.5) hitHebi(dmg * 2.5);
    Z.crates.forEach(function (c) { if (!c.br && Math.abs(c.x - Z.camX - W / 2) < W / 2 && Math.abs(c.y - Z.camY - H / 2) < H / 2) breakCrate(c); });
    once('cross', 'kurenai', 'これが、あたしたちの……紅蒼交錯！', 120);
  }

  // ================================================================ 拾うもの・レベル
  function updPickups() {
    var MR = 36 * (1 + 0.4 * pl('mag')) * (bl('bHarv') ? 1.5 : 1);
    if (Z.vacuum > 0) Z.vacuum--; if (Z.freeze > 0) Z.freeze--;
    Z.gems = Z.gems.filter(function (g) {
      g.t++; var dx = Z.x - g.x, dy = Z.y - 8 - g.y, d = Math.hypot(dx, dy);
      if (Z.vacuum > 0 || d < MR) g.mag = true;
      if (g.mag) { var sp = Math.min(7, 1.6 + g.t * 0.0 + (g.ms = (g.ms || 0) + 0.18)); g.x += dx / (d || 1) * sp; g.y += dy / (d || 1) * sp; if (d < 8) { gainExp(g.v); return false; } }
      return true;
    });
    Z.items = Z.items.filter(function (it) {
      it.t++; if (Math.hypot(Z.x - it.x, Z.y - it.y) > 14) return true;
      if (it.k === 'sugar') { var hv = Math.round(Z.max * 0.35); Z.hp = Math.min(Z.max, Z.hp + hv); pop(Z.x, Z.y - 44, '黒糖 +' + hv, '#9dffb0', true); R.snd('potion'); once('sugar', 'kurenai', 'あまーい！　ほのかちゃんの、おばあちゃんの黒糖だ！', 130); }
      else if (it.k === 'shell') { Z.vacuum = 120; pop(Z.x, Z.y - 44, 'ほら貝', '#ffe8c0', true); R.snd('checkpoint'); }
      else if (it.k === 'bell') { Z.freeze = 200; pop(Z.x, Z.y - 44, '月の鈴', '#ffe08a', true); R.snd('seal'); ring(Z.x, Z.y - 8, 120, '#ffe08a', 26); }
      else if (it.k === 'chest') { R.snd('pickup'); openChest(it.q | 0); }
      spark(it.x, it.y - 6, 10, ['#ffffff', '#ffe08a'], 1.4);
      return false;
    });
    Z.crates = Z.crates.filter(function (c) { if (c.br) c.t++; return !c.br || c.t < 30; });
    if (++Z.crateT > 60 * 40) { Z.crateT = 0; if (Z.crates.length < 14) placeCrates(4, true); }
  }
  function gainExp(v) {
    Z.exp += v; sfx('pickup', 3);
    while (Z.exp >= need(Z.lv)) { Z.exp -= need(Z.lv); Z.lv++; Z.lvQ++; Z.maxLv = Math.max(Z.maxLv, Z.lv); }
    if (Z.lvQ > 0 && !Z.menu) openMenu('lv');
  }
  function options(n) {      // レベルアップで選べるもの（進化は、月の宝箱からだけ）
    var cand = [];
    WP.forEach(function (w) { var L = wl(w.id); if (L > 0 && L < 5) cand.push({ t: 'w', id: w.id, wt: 1.5 }); else if (!L && Z.wpO.length < 6) cand.push({ t: 'w', id: w.id, wt: 1 }); });
    PS.forEach(function (p) { var L = pl(p.id); if (L > 0 && L < 5) cand.push({ t: 'p', id: p.id, wt: 1.1 }); else if (!L && Z.psO.length < 6) cand.push({ t: 'p', id: p.id, wt: 0.8 }); });
    var L2 = [];
    while (L2.length < n && cand.length) { var s = 0, j; for (j = 0; j < cand.length; j++) s += cand[j].wt; var r = rng() * s; for (j = 0; j < cand.length; j++) { r -= cand[j].wt; if (r < 0) break; } j = Math.min(j, cand.length - 1); L2.push(cand[j]); cand.splice(j, 1); }
    if (!L2.length) { L2.push({ t: 'heal' }); L2.push({ t: 'cross' }); }
    return L2;
  }
  function openMenu(kind) {
    var n = pl('luck') >= 2 ? 4 : 3;
    Z.menu = { kind: kind, opts: options(n), sel: 0, t: 0 }; R.snd('levelup');
    if (kind === 'lv') once('lv', 'aoi', 'かけらが集まると、力が増える……。ひとつ選ぼう。', 140);
  }
  // ---------------------------------------------------------------- 月の宝箱（開けると 1・3・5 個の強化が、まとめて出る）
  //   q: 0 = 大きな影 / 1 = 町の人のお礼 / 2 = 大ダコ・灯台 / 3 = 大ウミヘビ。縁むすびと星まわりで、たくさん出やすくなる
  function chestN(q) {
    var r = rng(), lk = (bl('bLuck') ? 0.12 : 0) + pl('luck') * 0.03;
    if (q >= 3) return 5; if (q === 2) return r < 0.4 + lk ? 5 : 3; if (q === 1) return r < 0.3 + lk ? 3 : 1;
    return r < 0.06 + lk * 0.5 ? 5 : r < 0.32 + lk ? 3 : 1;
  }
  function evoReady() { for (var i = 0; i < WP.length; i++) { var w = WP[i]; if (wl(w.id) >= 5 && !evo(w.id) && pl(w.ev) > 0) return w.id; } return null; }
  function chestPick() {      // 進化 → 合わせ技 → 持っている武器・強化の Lv アップ → 回復か交錯
    var ev = evoReady(); if (ev) return { t: 'ev', id: ev };
    if (evo('scythe') && evo('arrow') && !Z.uni) return { t: 'uni' };
    var c = [];
    Z.wpO.forEach(function (id) { if (wl(id) < 5) { c.push({ t: 'w', id: id }); c.push({ t: 'w', id: id }); } });      // 武器は 2 倍出やすい
    Z.psO.forEach(function (id) { if (pl(id) < 5) c.push({ t: 'p', id: id }); });
    if (c.length) return c[(rng() * c.length) | 0];
    return rng() < 0.5 ? { t: 'heal' } : { t: 'cross' };
  }
  function openChest(q) {
    if (Z.menu) { Z.chestQ.push(q); return; }
    Z.menu = { kind: 'chest', q: q, n: chestN(q), items: [], sel: 0, t: 0 }; Z.chests++;
    R.snd('seal');
  }
  function take(o, quiet) {
    var c = '#ffffff', s = '';
    if (o.t === 'w') { if (!wl(o.id)) { Z.wpO.push(o.id); Z.cd[o.id] = 20; } Z.wp[o.id] = wl(o.id) + 1; c = WPI[o.id].c; s = WPI[o.id].nm + (Z.wp[o.id] > 1 ? ' Lv' + Z.wp[o.id] : ''); }
    else if (o.t === 'p') { if (!pl(o.id)) Z.psO.push(o.id); Z.ps[o.id] = pl(o.id) + 1; c = PSI[o.id].c; s = PSI[o.id].nm + (Z.ps[o.id] > 1 ? ' Lv' + Z.ps[o.id] : ''); if (o.id === 'vit') { Z.max = maxHp(); Z.hp = Math.min(Z.max, Z.hp + 15); } }
    else if (o.t === 'ev') { Z.evo[o.id] = true; c = WPI[o.id].c; s = '進化！ ' + WPI[o.id].evn; banner(WPI[o.id].evn, c, 110, '― 進化 ―'); Z.flash = 0.4; if (!quiet) R.snd('special_red'); }
    else if (o.t === 'uni') { Z.uni = true; Z.cd.uni = 90; c = '#ffffff'; s = '合わせ技！ 紅蒼一閃'; banner('紅蒼一閃', '#ffffff', 130, '― 合わせ技 ―'); Z.flash = 0.5; sayQ('kurenai', 'へへっ……あたしと蒼の、合わせ技！', 120); }
    else if (o.t === 'bl') { Z.bless[o.id] = 1; var b = BLI[o.id]; c = b.c; s = b.nm; banner(b.nm, c, 100, '― 祈り ―'); if (o.id === 'bLife') { Z.max = maxHp(); Z.hp = Z.max; } if (o.id === 'bCross') Z.cross = 100; if (o.id === 'bLuck') Z.rer += 3; }
    else if (o.t === 'heal') { Z.hp = Math.min(Z.max, Z.hp + 40); s = '体力 +40'; c = '#9dffb0'; }
    else if (o.t === 'cross') { Z.cross = 100; s = '交錯ゲージ満タン'; c = '#ffb0e0'; }
    if (!quiet) { spark(Z.x, Z.y - 14, 18, [c, '#ffffff'], 1.8); ring(Z.x, Z.y - 8, 30, c, 20); pop(Z.x, Z.y - 50, s, c, true); }
    if ((o.t === 'w' || o.t === 'p') && evoReady() && !Z.tut.evoHint) onceQ('evoHint', 'aoi', '……この武器、もっと強くなれそう。月の宝箱を開けてみよう。', 150);
  }
  function updMenu() {
    var M = Z.menu, B = R.Surv.debug.auto; M.t++;
    var L = I.hit.left || I.hit.up, Rr = I.hit.right || I.hit.down, ok = I.hit.attack || I.hit.ok;
    if (M.kind === 'chest') {      // ひとつずつ出てきて、そのたびに受けとる。J・Enter で早送り → 閉じる
      var R0 = 50, RS = 22, end = R0 + M.n * RS;
      if (ok && M.t < end) { M.t = end; ok = false; }
      for (var i = M.items.length; i < M.n && M.t >= R0 + i * RS; i++) { var o0 = chestPick(); M.items.push(o0); take(o0, true); o0.lv = o0.t === 'w' ? wl(o0.id) : o0.t === 'p' ? pl(o0.id) : 0; R.snd(o0.t === 'ev' ? 'special_red' : o0.t === 'uni' ? 'special_blue' : i === M.n - 1 ? 'rankup' : 'crystal'); if (o0.t === 'ev' || o0.t === 'uni') Z.flash = 0; }
      if (M.t >= end + 16 && (ok || (B && M.t >= end + 50))) { Z.menu = null; R.snd('select'); spark(Z.x, Z.y - 14, 18, ['#ffe08a', '#ffffff'], 1.8); ring(Z.x, Z.y - 8, 34, '#ffe08a', 20); if (Z.lvQ > 0) openMenu('lv'); }
      return;
    }
    if (B) { L = Rr = ok = false; if (M.t >= 14) { M.sel = botPick(M.opts); ok = true; } }
    if (M.t < 12) return;
    if (L) { M.sel = (M.sel + M.opts.length - 1) % M.opts.length; R.snd('select'); }
    if (Rr) { M.sel = (M.sel + 1) % M.opts.length; R.snd('select'); }
    if (I.hit.switch && !B && M.kind === 'lv') { if (Z.rer > 0) { Z.rer--; M.opts = options(M.opts.length); M.sel = 0; R.snd('shutter'); } else R.snd('deny'); }
    if (ok) { var o = M.opts[M.sel], kind = M.kind; Z.menu = null; take(o); if (kind === 'lv') Z.lvQ = Math.max(0, Z.lvQ - 1); if (Z.lvQ > 0) openMenu('lv'); }
  }

  // ================================================================ 1 コマ
  function midTalk() {      // 大ダコのあとの短い会話（一度だけ）
    if (midTalkSeen || !hasTalk('koniya_mid')) return; midTalkSeen = true;
    Z.state = 'talk'; R.beginTalk('koniya_mid', { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; } });
  }
  function step() {
    Z.t++;
    if (!Z.menu) {      // 画面（レベル・宝箱・祈り）が開いているあいだは、ひとことと題を止めておく
      if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
      if (!Z.speech && Z.sq.length && Z.speechCd <= 40) { var q0 = Z.sq.shift(); say(q0[0], q0[1], q0[2], true); }
      if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    }
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03); if (Z.flashR > 0) Z.flashR = Math.max(0, Z.flashR - 0.03);
    updFx();
    if (Z.menu) { updMenu(); cam(); return; }
    if (Z.state === 'play') {
      if (!Z.boss) { Z.time++; G.time++; if (G.stg) G.stg.time++; }
      var s = sec();
      while (Z.evI < EVENTS.length && s >= EVENTS[Z.evI][0]) { event(EVENTS[Z.evI][1]); Z.evI++; }
      if (Z.state !== 'play') { cam(); return; }      // 月食の前の会話
      if (!Z.boss && Z.time >= LIMIT) { startBoss(); if (Z.state !== 'play') { cam(); return; } }
      if (Z.time === 60 * 60 * 5 - 60 * 8 && !Z.midDone) say('aoi', '……海の中で、なにか大きなものが動いた。', 140, true);
      if (Z.time === LIMIT - 60 * 30) say('kurenai', 'もうすぐ潮が変わる！　あと少し！', 130, true);
      Z.max = maxHp();
      updPlayer(); flowUpd(); gridBuild(); spawnTick(); weapons(); updWeapons(); updEnemies(); updMid(); updHebi(); updBoss(); updShots(); updPickups();
      updTown(); updLanterns(); updShrine(); updEclipse();
      if (Z.chestQ.length && !Z.menu && --Z.chestT <= 0) { openChest(Z.chestQ.shift()); Z.chestT = 40; }
      if (Z.ckQ > 0 && --Z.ckQ === 0 && Z.ck < Z.ckTo) { snapshot(Z.ckTo); Z.ck = Z.ckTo; if (Z.ckTo === 2) midTalk(); }   // 先の印より古い印で、上書きしない
      Z.inks = Z.inks.filter(function (q) { return ++q.t < q.life; });
    } else if (Z.state === 'over') {
      Z.overA++; if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; ATT++; }
      updEnemies();
    } else if (Z.state === 'goal') {
      Z.goalT++; updBoss();
      Z.en.forEach(function (e) { if (!e.dead && Z.goalT % 3 === 0 && rng() < 0.2) { e.dead = true; e.deadT = 0; Z.motes.push({ x: e.x, y: e.y - 6, t: 0, tx: e.x + (rng() - 0.5) * 40, ty: e.y - 200, sp: 1.4 }); } });
      Z.en = Z.en.filter(function (e) { return !(e.dead && ++e.deadT > 18); });
      if (Z.goalT === 170) { if (hasTalk('koniya_end')) { Z.state = 'talk'; R.beginTalk('koniya_end', { mid: true, onEnd: clear }); } else clear(); }
    }
    cam();
  }
  function updShots() {
    Z.shots = Z.shots.filter(function (s) {
      s.x += s.vx; s.y += s.vy; s.t++;
      if (s.t > 240 || (!s.bub && colAt(s.x, s.y + 6) === 1)) return false;
      if (Z.state === 'play' && Math.hypot(s.x - Z.x, s.y - (Z.y - 8)) < s.r + 3) { if (hurt(s.dmg, s.bub ? 'bubble' : s.ink ? 'hebiInk' : 'shot')) return false; }
      return true;
    });
    // ほかのしるし（墨・砲弾）
    Z.marks.forEach(function (m) { if (m.k === 'ink' && m.t === m.T) { Z.inks.push({ x: m.x, y: m.y, r: m.r, t: 0, life: 300 }); spark(m.x, m.y, 10, ['#1a1030', '#4a3a6a'], 1.6); R.snd('land'); once('ink', 'aoi', '墨の上は、足がとられる……。よけて！', 120); } });
  }
  function goal() { Z.gems.forEach(function (g) { if (Z.motes.length < 300) Z.motes.push({ x: g.x, y: g.y, t: 0, tx: g.x + (rng() - 0.5) * 30, ty: g.y - 120, sp: 1.2 }); }); Z.gems = []; Z.state = 'goal'; Z.goalT = 0; Z.shots = []; Z.marks = Z.marks.filter(function (m) { return m.k !== 'shell'; }); R.snd('finish'); }
  function clear() { G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
  function cam() {
    var tx = Z.x - W / 2 + Z.ax * 14, ty = Z.y - 10 - H / 2 + Z.ay * 12;
    if (Z.boss && !Z.boss.dead && Z.boss.st !== 'enter') { tx = (Z.x * 3 + Z.boss.x) / 4 - W / 2; ty = clamp((Z.y + Z.boss.y - 30) / 2 - H / 2, Z.y - H + 40, Z.y - 70); }   // 二人と船のあいだ。二人は画面の上下の端に寄せない
    if (Z.boss && ((Z.boss.st === 'enter' && Z.ev.ship) || Z.boss.dead) && (Z.state === 'talk' || Z.state === 'goal')) { tx = Z.boss.x - W / 2 + (Z.x - Z.boss.x) * 0.4; ty = (Z.y + Z.boss.y) / 2 - H / 2 - 10; }
    tx = clamp(tx, 0, MW * T - W); ty = clamp(ty, 0, MH * T - H);
    Z.camX += (tx - Z.camX) * 0.12; Z.camY += (ty - Z.camY) * 0.12;
  }
  function updFx() {
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vx *= 0.92; f.vy *= 0.92; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y -= 0.4; return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < q.n; });
    Z.motes = Z.motes.filter(function (m) { m.t++; var dx = m.tx - m.x, dy = m.ty - m.y, dd = Math.hypot(dx, dy) || 1, sp = m.sp || 2; m.x += dx / dd * sp; m.y += dy / dd * sp; return dd > 4 && m.t < 260; });
  }

  // ================================================================ 自動操作（確認用。R.Surv.debug.auto = true）
  var BOT = { wob: 0 }, BOTF = {};
  function botPick(opts) {
    var best = 0, bs = -1, BS = { bMight: 26, bLife: Z.hp < Z.max * 0.5 ? 30 : 22, bWind: 18, bHarv: 16, bCross: 14, bLuck: 12 };
    opts.forEach(function (o, i) { var s = o.t === 'ev' ? 100 : o.t === 'w' ? (wl(o.id) ? 30 + wl(o.id) : 24) : o.t === 'p' ? (['mig', 'cd', 'area', 'vit'].indexOf(o.id) >= 0 ? 20 : 12) + pl(o.id) : o.t === 'bl' ? BS[o.id] || 10 : 1; if (s > bs) { bs = s; best = i; } });
    return best;
  }
  function botField(key, gx, gy) {      // 目的地からの歩数（町の形は変わらないので、一度だけ数える）
    if (BOTF[key]) return BOTF[key];
    var f = new Int16Array(MW * MH).fill(-1), q = [], s0 = Math.floor(gy / T) * MW + Math.floor(gx / T); f[s0] = 0; q.push(s0);
    for (var h = 0; h < q.length; h++) { var c = q[h], x = c % MW, y = (c / MW) | 0; for (var k = 0; k < 4; k++) { var nx = x + [1, -1, 0, 0][k], ny = y + [0, 0, 1, -1][k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue; var n = ny * MW + nx; if (f[n] >= 0 || A.col[n] !== 0) continue; f[n] = f[c] + 1; q.push(n); } }
    return (BOTF[key] = f);
  }
  function botDir(f) {      // 歩数の減るほうのマス（ななめは、両どなりが歩けるときだけ）
    var tx = Math.floor(Z.x / T), ty = Math.floor(Z.y / T), b = f[ty * MW + tx], bx = 0, by = 0, ok = false;
    if (b < 0) return null;
    for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
      if (!dx && !dy) continue; var nx = tx + dx, ny = ty + dy; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      if (dx && dy && (A.col[ty * MW + nx] !== 0 || A.col[ny * MW + tx] !== 0)) continue;
      var v = f[ny * MW + nx]; if (v >= 0 && v < b) { b = v; bx = nx * T + 8 - Z.x; by = ny * T + 8 - Z.y; ok = true; }
    }
    return ok ? { x: bx, y: by } : null;
  }
  function botGoal() {      // 人を連れていれば待合所 → 待っている人 → 月食の灯台 → 光る神社 → 近くの灯籠
    var fol = false, wv = null, wd = 1e9, lb = null, ld = 170;
    Z.town.L.forEach(function (v) { if (v.st === 'follow' || v.st === 'scare') fol = true; else if (v.st === 'wait') { var d = Math.hypot(v.x - Z.x, v.y - Z.y); if (d < wd) { wd = d; wv = v; } } });
    if (fol) return { key: 'door', x: A.door.x, y: A.door.y };
    if (wv) return { key: 'v' + Math.round(wv.x) + ',' + Math.round(wv.y), x: wv.x, y: wv.y };
    if (Z.ecl && !Z.light.on) return { key: 'light', x: A.light.x, y: A.light.y };
    if (Z.shr.on > 0) return { key: 'shrine', x: A.shrine.x, y: A.shrine.y };
    Z.lan.forEach(function (l, i) { if (l.lit > 0 || l.cd > 0) return; var d = Math.hypot(l.x - Z.x, l.y - Z.y); if (d < ld) { ld = d; lb = { key: 'lan' + i, x: l.x, y: l.y }; } });
    return lb;
  }
  function bot() {
    var o = { mx: 0, my: 0, dash: false, cross: false, sw: false }, vx = 0, vy = 0, close = 0, onScr = 0;
    near(Z.x, Z.y, 110, function (e) {
      if (e.rise > 0) return; var dx = Z.x - e.x, dy = Z.y - e.y, d = Math.hypot(dx, dy) || 1; if (d > 110) return;
      var w = (e.elite ? 4 : 1) * (e.ty === 'ei' && e.st !== 'go' ? 3 : 1) / (d * d + 40) * 900; vx += dx / d * w; vy += dy / d * w; if (d < 20) close++;
    });
    Z.marks.forEach(function (m) { if (m.k !== 'shell' && m.k !== 'ink') return; var dx = Z.x - m.x, dy = Z.y - m.y, d = Math.hypot(dx, dy) || 1; if (d < m.r + 22) { vx += dx / d * 6; vy += dy / d * 6; } });
    Z.inks.forEach(function (q) { var dx = Z.x - q.x, dy = Z.y - q.y, d = Math.hypot(dx, dy) || 1; if (d < q.r + 14) { vx += dx / d * 3; vy += dy / d * 3; } });
    Z.shots.forEach(function (s) {
      var dx = Z.x - s.x, dy = Z.y - 8 - s.y, d = Math.hypot(dx, dy) || 1, sl = Math.hypot(s.vx, s.vy) || 1, ux = s.vx / sl, uy = s.vy / sl;
      if (d > 70 || dx * ux + dy * uy < 0) return;
      var side = dx * -uy + dy * ux, sg = side >= 0 ? 1 : -1, w = 5 * (1 - d / 70) + (Math.abs(side) < 10 ? 2 : 0); vx += -uy * sg * w; vy += ux * sg * w;
    });
    var M = Z.mid; if (M && !M.dead) { var mdx = Z.x - M.x, mdy = Z.y - M.y, md = Math.hypot(mdx, mdy) || 1; var want = 62; vx += mdx / md * (md < want ? 4 : -1.2); vy += mdy / md * (md < want ? 4 : -1.2); if (M.lines) M.lines.forEach(function (Ln) { var px = Math.cos(Ln.a), py = Math.sin(Ln.a), rx = Z.x - M.x, ry = Z.y - 6 - (M.y - 10), along = rx * px + ry * py, perp = rx * -py + ry * px; if (along > 0 && along < Ln.len + 10 && Math.abs(perp) < 18) { vx += -py * (perp > 0 ? 1 : -1) * 8; vy += px * (perp > 0 ? 1 : -1) * 8; } }); }
    var Hh = Z.hebi, dashOut = false;      // 大ウミヘビ: 頭から 70 ほど はなれる・胴をよける・赤い輪から出る・とぐろはダッシュでぬける
    if (Hh && !Hh.dead && Hh.z < 0.6) {
      var hdx = Z.x - Hh.x, hdy = Z.y - Hh.y, hd = Math.hypot(hdx, hdy) || 1; vx += hdx / hd * (hd < 70 ? 4 : -0.8); vy += hdy / hd * (hd < 70 ? 4 : -0.8);
      for (var si = 2; si < HN; si += 3) { var sg = Hh.segs[si], sdx = Z.x - sg.x, sdy = Z.y - sg.y, sd = Math.hypot(sdx, sdy) || 1; if (sd < 26) { vx += sdx / sd * 3; vy += sdy / sd * 3; } }
    }
    if (Hh && Hh.warn) { var wdx = Z.x - Hh.warn.x, wdy = Z.y - Hh.warn.y, wd2 = Math.hypot(wdx, wdy) || 1; if (wd2 < Hh.warn.r + 24) { vx += wdx / wd2 * 12; vy += wdy / wd2 * 12; } }
    if (Hh && Hh.coil) { var Co = Hh.coil, cdx = Z.x - Co.cx, cdy = Z.y - Co.cy, cd2 = Math.hypot(cdx, cdy) || 1; if (cd2 < Co.r + 10) { vx += cdx / cd2 * 8; vy += cdy / cd2 * 8; if (Co.r - cd2 < 30) dashOut = true; } }
    var Bs = Z.boss;
    if (Bs && Bs.st === 'fight' && !Bs.dead) {
      var tgtP = null; Bs.parts.forEach(function (p) { if (!tgtP && p.hp > 0 && (p.id !== 'core' || Bs.open > 0.7)) tgtP = p; });
      if (tgtP) { var gx = tgtP.x + Math.sin(Z.t * 0.01) * 24 - Z.x, gy = SEA * T - 26 - Z.y, gl = Math.hypot(gx, gy) || 1; vx += gx / gl * 1.6; vy += gy / gl * 1.6; }
      if (Bs.laser && Bs.laser.t > 20) { var ldy = Z.y - 6 - Bs.laser.y; if (Math.abs(ldy) < 22) vy += (ldy >= 0 ? 1 : -1) * 10; }
      if (Bs.pullT > 0) vy -= 2.5;
      var lx = Bs.x + 20, ly = Bs.y - 30, ba = Math.atan2(Z.y - 6 - ly, Z.x - lx) - Bs.beamA; while (ba > PI) ba -= PI * 2; while (ba < -PI) ba += PI * 2; if (Math.abs(ba) < 0.3) vx += (ba > 0 ? 1 : -1) * 5;
    } else {
      var danger = Math.hypot(vx, vy), goal = Hh && !Hh.dead ? null : botGoal();
      if (goal && M && !M.dead && (goal.key === 'shrine' || goal.key.indexOf('lan') === 0)) goal = null;      // 大ダコがいる間は、灯籠・神社より大ダコ
      if (goal) {      // 町の中の目的地へ（道は歩数で選ぶ）。近くまで来たら、そこで待つ
        var gd = Math.hypot(goal.x - Z.x, goal.y - Z.y), dir = gd > 14 ? botDir(botField(goal.key, goal.x, goal.y)) : null, gx2 = dir ? dir.x : goal.x - Z.x, gy2 = dir ? dir.y : goal.y - Z.y, gl2 = Math.hypot(gx2, gy2) || 1, gw = gd < 18 ? 7 : 2.8;
        vx = vx * 0.5 + gx2 / gl2 * gw; vy = vy * 0.5 + gy2 / gl2 * gw;
      }
      // かけら・宝箱・黒糖へ（危なくなければ）
      var tg = null, td = goal ? 50 : 170;
      Z.items.forEach(function (it) { var d = Math.hypot(it.x - Z.x, it.y - Z.y) - (it.k === 'chest' ? 80 : it.k === 'sugar' && Z.hp < Z.max * 0.6 ? 80 : 20); if (d < td) { td = d; tg = it; } });
      if (!tg && danger < 5) Z.gems.forEach(function (g) { var d = Math.hypot(g.x - Z.x, g.y - Z.y) - g.v * 6; if (d < td && d > -40) { td = d; tg = g; } });
      var lowHp = Z.hp < Z.max * 0.6;
      if ((!tg && danger < 2) || lowHp) Z.crates.forEach(function (c) { if (c.br) return; var d = Math.hypot(c.x - Z.x, c.y - Z.y) - (lowHp ? 120 : 0); if (d < (lowHp ? 200 : 140) && d < td) { td = d; tg = c; } });
      if (tg) { var tdx = tg.x - Z.x, tdy = tg.y - Z.y, tl = Math.hypot(tdx, tdy) || 1; vx += tdx / tl * 2.2; vy += tdy / tl * 2.2; }
      // 広場のほうへ（壁ぎわ・岸のきわを避ける）
      if (!goal) { var cx = 55 * T - Z.x, cy = 46 * T - Z.y, cl = Math.hypot(cx, cy) || 1; vx += cx / cl * Math.min(1, cl / 300) * 0.8; vy += cy / cl * Math.min(1, cl / 300) * 0.8; }
      BOT.wob += 0.02; vx += Math.cos(BOT.wob) * 0.4; vy += Math.sin(BOT.wob * 1.3) * 0.4;
    }
    if (dashOut && Z.dashCd <= 0) o.dash = true;
    var l = Math.hypot(vx, vy);
    if (l > 0.05) {
      vx /= l; vy /= l;
      for (var k = 0; k < 7; k++) { var a = Math.atan2(vy, vx) + [0, 0.6, -0.6, 1.2, -1.2, 1.9, -1.9][k]; if (!blockedP(Z.x + Math.cos(a) * 12, Z.y + Math.sin(a) * 12)) { o.mx = Math.cos(a); o.my = Math.sin(a); break; } }
    }
    if (close >= 3 && Z.dashCd <= 0) o.dash = true;
    Z.en.forEach(function (e) { if (!e.dead && Math.abs(e.x - Z.camX - W / 2) < W / 2 && Math.abs(e.y - Z.camY - H / 2) < H / 2) onScr++; });
    if (Z.cross >= 100 && (onScr > 70 || (Bs && Bs.st === 'fight' && Bs.open > 0.7) || (M && !M.dead && M.st !== 'rise') || Z.hp < Z.max * 0.35)) o.cross = true;
    return o;
  }

  // ================================================================ 描く
  function spr(g, c, x, y, face, ox, oy) { x = Math.round(x); y = Math.round(y); if (face < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ox, -oy); g.restore(); } else g.drawImage(c, x - ox, y - oy); }
  function shadow(g, x, y, rx) { g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), rx, rx * 0.35, 0, 0, PI * 2); g.fill(); }
  var OFS = { kage: [8, 16], kani: [11, 14], uo: [10, 6], kurage: [9, 20], ei: [14, 8], oni: [18, 33], yado: [11, 16] };
  function drawShield(g, e, x, y) {      // 盾の機兵の盾（帝国の黒鉄と金のふち）。はじいた直後は白く光る
    var sx = Math.round(x + e.face * 11), sy = Math.round(y - 26), w = e.gT > 0 ? '#ffffff' : null;
    g.fillStyle = 'rgba(0,0,0,0.4)'; g.fillRect(sx - 3, sy + 1, 7, 21);
    g.fillStyle = w || '#2a3048'; g.fillRect(sx - 3, sy, 6, 20); g.fillStyle = w || '#3a4264'; g.fillRect(sx - 2, sy + 1, 4, 18);
    g.fillStyle = w || '#e0b850'; g.fillRect(sx - 3, sy, 6, 1); g.fillRect(sx - 3, sy + 19, 6, 1); g.fillRect(sx - 1, sy + 4, 2, 12);
    g.fillStyle = w || '#ff5a6a'; g.fillRect(sx - 1, sy + 9, 2, 2);
  }
  function drawEnemy(g, e, cx, cy, t) {
    var x = e.x - cx, y = e.y - cy; if (x < -40 || x > W + 40 || y < -50 || y > H + 40) return;
    if (e.dead) { g.globalAlpha = Math.max(0, 1 - e.deadT / 18); }
    if (e.rise > 0) g.globalAlpha = 1 - e.rise / 30;
    if (e.ty === 'hei' || e.ty === 'tate') {
      var tt = e.ty === 'tate', S = tt ? (R.SPR.guardS || R.SPR.guard) : (R.SPR.robotG || R.SPR.robotS), at = tt ? e.st === 'tel' || e.st === 'bash' : e.st === 'aim';
      var c = at ? S.attack.frames[Math.min(S.attack.frames.length - 1, tt && e.st === 'bash' ? 3 : 1)] : S.walk.frames[Math.floor(e.animT / 6) % S.walk.frames.length]; if (e.flash > 0 || (tt && e.st === 'tel' && (e.t >> 2) % 2)) c = A2.white(c);
      shadow(g, x, y, tt ? 10 : 7); spr(g, c, x, y, e.face, S.ox, S.oy);
      if (tt && !e.dead) drawShield(g, e, x, y);
      if (e.st === 'aim' && (e.t >> 1) % 2) { g.strokeStyle = 'rgba(255,60,80,0.5)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x + e.face * 6, y - 14); g.lineTo(Z.x - cx, Z.y - 8 - cy); g.stroke(); }
    } else if (e.ty === 'hebi') {      // 影のウミヘビ（頭と、うしろに 6 つの節）
      var Pw = R.painter(g), wf2 = e.flash > 0 || (e.st === 'tel' && (e.t >> 2) % 2);
      for (var k2 = e.tr.length - 1; k2 >= 1; k2--) { var q2 = e.tr[k2], r2 = 3.6 - k2 * 0.4; Pw.disc(q2.x - cx, q2.y - cy - 3, r2, wf2 ? '#ffffff' : k2 % 2 ? '#120e2c' : '#1c1842'); }
      shadow(g, x, y, 5); Pw.ell(x, y - 4, 4.6, 3.4, wf2 ? '#ffffff' : '#120e2c'); Pw.ell(x - e.face, y - 5, 2.6, 1.8, wf2 ? '#ffffff' : '#262058'); Pw.rect(x - 3, y - 7, 5, 1, '#4658c8'); Pw.px(x + e.face * 4, y - 5, '#7a8aff');
    } else {
      var F2 = A.en[e.ty === 'yado' && !(e.shell > 0) ? 'yadoN' : e.ty], f = F2[(e.animT >> (e.ty === 'uo' ? 2 : 3)) % F2.length], O = OFS[e.ty], fy = e.fly ? 10 + Math.sin(e.animT * 0.1) * 1.5 : 0;
      if (e.fly) shadow(g, x, y, e.r * 0.8); else shadow(g, x, y, e.r);
      if (e.flash > 0 || (e.st === 'tel' && (e.t >> 2) % 2)) f = A2.white(f);
      g.globalAlpha *= e.ty === 'kurage' ? 0.9 : 1;
      spr(g, f, x, y - fy, e.face, O[0], O[1]);
      if (e.stun > 0 && !e.dead) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(x) - 3 + ((t >> 3) % 3) * 3, Math.round(y - fy) - O[1] - 2, 1, 1); }
      if (e.elite && !e.dead) { g.strokeStyle = 'rgba(176,120,255,' + (0.4 + 0.3 * Math.sin(t * 0.2)) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y, e.r + 5, (e.r + 5) * 0.4, 0, 0, PI * 2); g.stroke(); }
    }
    g.globalAlpha = 1;
    if (e.elite && !e.dead && e.hp < e.max) { var by = Math.round(y) - 40; g.fillStyle = '#120a30'; g.fillRect(Math.round(x) - 15, by, 30, 3); g.fillStyle = '#d08aff'; g.fillRect(Math.round(x) - 14, by + 1, Math.round(28 * e.hp / e.max), 1); }
  }
  var A2 = { white: function (c) { return R.SurvArt.white(c); } };
  function drawMid(g, M, cx, cy, t) {
    var P = R.painter(g), x = Math.round(M.x - cx), y = Math.round(M.y - cy), wf = M.flash > 0 && (M.flash >> 1) % 2 === 0, i, up = M.st === 'rise' ? Math.min(1, M.t / 70) : 1;
    if (M.dead) g.globalAlpha = Math.max(0, 1 - M.deadT / 90);
    var C1 = wf ? '#ffffff' : '#241a56', C2 = wf ? '#ffffff' : '#3a2c80', C3 = wf ? '#ffffff' : '#9a7aff', C0 = wf ? '#ffffff' : '#7a5ae0';
    g.save(); if (up < 1) { g.globalAlpha *= up; y += Math.round((1 - up) * 18); }
    var gl = g.createRadialGradient(x, y - 14, 4, x, y - 14, 50); gl.addColorStop(0, 'rgba(150,110,255,0.35)'); gl.addColorStop(1, 'rgba(150,110,255,0)'); g.fillStyle = gl; g.fillRect(x - 50, y - 64, 100, 100);
    shadow(g, x, y + 2, 34);
    for (i = 0; i < 8; i++) { var a0 = (i / 8) * PI * 2 + Math.sin(M.legA + i) * 0.25, L0 = 34 + Math.sin(M.legA * 1.3 + i * 2) * 5; P.line(x + Math.cos(a0) * 18, y - 6 + Math.sin(a0) * 9, x + Math.cos(a0 + 0.3) * L0, y + Math.sin(a0 + 0.3) * L0 * 0.5, 7, C0); }
    P.ell(x, y - 18, 24, 22, C0);
    for (i = 0; i < 8; i++) { var a = (i / 8) * PI * 2 + Math.sin(M.legA + i) * 0.25, L = 34 + Math.sin(M.legA * 1.3 + i * 2) * 5, x1 = x + Math.cos(a) * 18, y1 = y - 6 + Math.sin(a) * 9, x2 = x + Math.cos(a + 0.3) * L, y2 = y + Math.sin(a + 0.3) * L * 0.5; P.line(x1, y1, (x1 + x2) / 2 + Math.sin(M.legA + i) * 4, (y1 + y2) / 2, 5, C1); P.line((x1 + x2) / 2 + Math.sin(M.legA + i) * 4, (y1 + y2) / 2, x2, y2, 3, C1); }
    P.ell(x, y - 18, 22, 20, C1); P.ell(x + 2, y - 15, 15, 13, C2); P.rect(x - 14, y - 36, 18, 2, C3); P.rect(x - 19, y - 31, 2, 9, C3);
    for (i = 0; i < 6; i++) P.px(x - 10 + i * 4, y - 6 + (i % 2) * 2, '#c8b0ff');      // 吸盤
    g.restore(); g.globalAlpha = 1;
  }
  function drawBoss(g, B, cx, cy, t) {
    var P = R.painter(g), x = Math.round(B.x - cx), y = Math.round(B.y - cy + B.sink * 30), i;
    if (x < -160 || x > W + 160) return;
    g.save(); if (B.sink > 0) { g.globalAlpha = Math.max(0, 1 - B.sink * 0.9); }
    // 船体（帝国の色: 鉄の黒と、金の線）
    P.ell(x, y + 4, 112, 22, 'rgba(0,0,0,0.35)');
    P.ell(x, y - 5, 110, 24, '#8a94c8'); P.ell(x, y - 6, 108, 22, '#2a3048'); P.ell(x, y - 8, 104, 19, '#3a4264'); P.rect(x - 96, y - 10, 192, 3, '#e0b850'); P.ell(x - 4, y - 12, 92, 13, '#4a5480'); P.ell(x - 4, y - 14, 84, 9, '#56609a');
    P.rect(x - 100, y - 4, 200, 1, 'rgba(255,90,106,0.7)');      // 船べりの赤い灯り
    for (i = -4; i <= 4; i++) P.rect(x + i * 20 - 3, y - 1, 6, 3, '#ffd36a');      // 舷窓
    P.rect(x - 20, y - 30, 40, 18, '#2a2e44'); P.rect(x - 18, y - 28, 36, 4, '#3e4460'); P.rect(x - 14, y - 22, 28, 3, '#ff5a6a');      // 艦橋
    P.rect(x + 18, y - 48, 4, 22, '#4a5068'); P.disc(x + 20, y - 50, 5, '#bfe4ff'); P.disc(x + 20, y - 50, 3, '#ffffff');      // 探照灯のマスト
    // 部品
    B.parts.forEach(function (p) {
      var px = Math.round(p.x - cx), py = Math.round(p.y - cy + B.sink * 30), wf = p.flash > 0 && (p.flash >> 1) % 2 === 0;
      if (p.id === 'core') { var o = B.open; P.rect(px - 12, py - 6, 24, 10, wf ? '#ffffff' : '#1a1e30'); if (o > 0.05) { var h2 = Math.round(16 * o); P.rect(px - 7, py - 2 - h2, 14, h2, p.hp > 0 ? '#5ac8ff' : '#2a3a4a'); P.rect(px - 4, py - 2 - h2, 4, h2, p.hp > 0 ? '#e0f8ff' : '#3a4a5a'); if (p.hp > 0 && (t >> 2) % 2) { g.fillStyle = 'rgba(90,200,255,0.25)'; g.beginPath(); g.arc(px, py - 10, 18 + o * 6, 0, PI * 2); g.fill(); } } else { P.rect(px - 8, py - 8, 16, 4, '#2a3248'); } return; }
      if (p.hp <= 0) { P.disc(px, py, 9, '#1a1a22'); P.disc(px - 2, py - 2, 4, '#3a2a2a'); if ((t + p.dx) % 12 < 6) { g.fillStyle = 'rgba(120,120,140,0.5)'; g.fillRect(px - 2, py - 14 - (t % 12), 3, 3); } return; }
      P.disc(px, py, 10, wf ? '#ffffff' : '#3a4058'); P.disc(px, py - 1, 7, wf ? '#ffffff' : '#545c7c'); var aa = Math.atan2(Z.y - p.y, Z.x - p.x); P.line(px, py - 2, px + Math.cos(aa) * 14, py - 2 + Math.sin(aa) * 10, 3, '#22263a'); P.px(px - 2, py - 4, '#ff5a6a');
    });
    g.restore();
  }
  function drawTown(g, v, cx, cy, t) {      // 町の人（待っている間は、ときどき手をふる）
    var x = v.x - cx, y = v.y - cy; if (x < -20 || x > W + 20 || y < -40 || y > H + 20) return;
    var F = A.town[v.k], f = v.st === 'wait' ? F[(v.t >> 4) % 3 === 0 ? 0 : 3] : v.mv ? F[1 + ((v.walkA >> 3) % 2)] : F[0];
    g.globalAlpha = v.st === 'in' || v.st === 'hide' ? Math.max(0, 1 - v.t / 40) : 1;
    shadow(g, x, y, 5); spr(g, f, x, y + (v.st === 'scare' ? -2 : 0), v.face, 8, 25);
    g.globalAlpha = 1;
  }
  function drawLantern(g, l, cx, cy, t) {      // 石の灯籠（ためている間は、上に光の輪）
    var x = Math.round(l.x - cx), y = Math.round(l.y - cy); if (x < -20 || x > W + 20 || y < -30 || y > H + 20) return;
    g.drawImage(A.lantern[l.lit > 0 && !(l.lit < 240 && (l.lit >> 3) % 2) ? 1 : 0], x - 6, y - 18);
    if (l.ch > 0) { g.strokeStyle = '#bfe8ff'; g.lineWidth = 1.5; g.beginPath(); g.arc(x, y - 27, 5, -PI / 2, -PI / 2 + PI * 2 * l.ch / 60); g.stroke(); }
  }
  function hebiR(i) { return 10 - i * 0.2; }      // 大ウミヘビの胴の太さ（頭の近くが太い）
  function drawHebi(g, Hb, cx, cy, t) {      // 影の大ウミヘビ（しっぽから頭へ）。月食の暗さでも形が分かるよう、ふちは水色
    var P = R.painter(g), up = 1 - Hb.z, i, s, x, y, r, fl = Hb.flash > 0 && (Hb.flash >> 1) % 2 === 0, sink = Hb.dead ? Hb.deadT * 0.12 : 0;
    if (up <= 0.02) return;
    g.save(); g.globalAlpha = up * (Hb.dead ? Math.max(0, 1 - Hb.deadT / 130) : 1);
    function vis(x, y) { return x > -26 && x < W + 26 && y > -36 && y < H + 36; }
    for (i = HN - 1; i >= 0; i--) {      // 1 回目: 影とふち（ふちが体の外まわりの線になる）
      s = Hb.segs[i]; x = s.x - cx; y = s.y - cy + sink; r = hebiR(i); if (!vis(x, y)) continue;
      if (i % 3 === 0) P.ell(x, y + 1, r + 1, (r + 1) * 0.35, 'rgba(0,0,0,0.25)');
      P.disc(x, y - 8, r + 1.2, fl ? '#d8d0ff' : '#3aa8c8');
    }
    for (i = HN - 1; i >= 0; i--) {      // 2 回目: 胴（当たると、うすむらさきに光る）
      s = Hb.segs[i]; x = s.x - cx; y = s.y - cy + sink; r = hebiR(i); if (!vis(x, y)) continue;
      P.disc(x, y - 8, r, fl ? '#8a7aff' : '#1e1a4e'); P.disc(x - 0.5, y - 9, r - 2, fl ? '#a898ff' : i % 2 ? '#2c2668' : '#342c78');
      if (i % 3 === 1) P.rect(x - 1, y - 9 - r * 0.6, 2, 2, '#7af3ff');      // 背の光る点
      if (i % 4 === 2 && i < HN - 4) P.line(x, y - 8 - r, x - Math.cos(Hb.a) * 4, y - 12 - r, 1, '#5a8ae0');      // 背びれ
    }
    var hx = Hb.x - cx, hy = Hb.y - cy + sink, ca = Math.cos(Hb.a), sa = Math.sin(Hb.a), lift = Hb.st === 'spit' ? 7 : 0, wf = fl;
    var hy0 = hy - 11 - lift, sx = hx + ca * 8, sy = hy0 + sa * 5;      // 頭と鼻先
    P.disc(hx, hy0, 13.2, wf ? '#ffffff' : '#3aa8c8'); P.disc(sx, sy, 10.2, wf ? '#ffffff' : '#3aa8c8');
    P.disc(hx, hy0, 12, wf ? '#ffffff' : '#1e1a4e'); P.disc(sx, sy, 9, wf ? '#ffffff' : '#1e1a4e');
    P.disc(hx - 0.5, hy0 - 1, 9.6, wf ? '#ffffff' : '#2e2870'); P.disc(sx - 0.5, sy - 1, 7, wf ? '#ffffff' : '#3a3288');
    P.line(hx - ca * 5 - sa * 8, hy0 - 6, hx - ca * 12 - sa * 12, hy0 - 15, 2, '#5a8ae0'); P.line(hx - ca * 5 + sa * 8, hy0 - 6, hx - ca * 12 + sa * 12, hy0 - 15, 2, '#5a8ae0');      // つの
    if (Hb.st === 'spit' && (t >> 2) % 2) P.disc(hx + ca * 15, hy0 + sa * 7, 3, '#b08aff');      // 口に墨
    g.restore();
  }
  function heroFrame(who, lead) {
    var S = R.SPR[who], t = Z.t + Z.idleT, mv = lead ? Z.moving : Z.fmoving;
    if (Z.state === 'over' || Z.state === 'lost') return R.frame(who, 'down', Math.min(2, Z.overA >> 3));
    if (lead && Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (Z.crossT > 0) return R.frame(who, who === 'kurenai' ? (S.spin ? 'spin' : 'atk') : (S.flash ? 'flash' : 'atk'), (t >> 2) % 3);
    if (Z.an[who] > 0) { var L = S.atk.length; return R.frame(who, 'atk', Math.min(L - 1, ((12 - Z.an[who]) / 12 * L) | 0)); }
    if (lead && Z.dashT > 0) return R.frame(who, 'dash', (t >> 2) % 3);
    if (mv && Z.state === 'play') return R.frame(who, 'run', ((Z.walkA / 5) | 0) % 4);
    return R.frame(who, 'idle', ((t >> 4) + (lead ? 0 : 2)) % 4);
  }
  function drawHeroes(F, SCALE) {
    var p = G.pl, lead = p.who, fol = other(lead);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    var L = [{ who: lead, x: Z.x, y: Z.y, lead: true }, { who: fol, x: Z.fx2, y: Z.fy2, lead: false }];
    if (Z.hon && Z.hon.mode !== 'gone') L.push({ hon: true, x: Z.hon.x, y: Z.hon.y });
    if (Z.rui && Z.rui.a > 0.01) L.push({ rui: true, x: Z.rui.x, y: Z.rui.y });
    L.sort(function (a, b) { return a.y - b.y; });
    L.forEach(function (h) {
      var X = h.x - Z.cx, Y = h.y - Z.cy;
      if (h.hon) { drawHon(F); return; } if (h.rui) { drawRui(F); return; }
      F.fillStyle = 'rgba(0,0,0,0.28)'; F.beginPath(); F.ellipse(X, Y, 8, 2.5, 0, 0, PI * 2); F.fill();
      var blink = h.lead && Z.inv > 0 && Z.hurtT <= 0 && Z.dashT <= 0 && Z.crossT <= 0 && (Z.inv >> 2) % 2 && Z.state === 'play';
      if (blink) return;
      var face = h.lead ? Z.face : (Z.an[h.who] > 0 && h.who === 'aoi' && Z.aoiFa !== undefined ? (Math.cos(Z.aoiFa) >= 0 ? 1 : -1) : Z.ffa);
      if (h.lead && Z.dashT > 0) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(h.who, true), X - Z.dvx * 9, Y - Z.dvy * 9, 0.5, face, COL[h.who]); F.globalAlpha = 1; }
      R.drawFrame(F, heroFrame(h.who, h.lead), X, Y, 0.5, face, Z.swapT > 12 && h.lead ? '#ffffff' : null);
      if (h.lead && Z.state === 'play') { F.fillStyle = COL[h.who]; F.fillRect(Math.round(X) - 1, Math.round(Y) + 4, 3, 1); }
    });
    F.restore();
  }
  function drawHon(F) {
    var hn = Z.hon, D = window.REBELL_HONOKA; if (!hn || !honImg || !D || !D.frames || !honImg.complete || hn.mode === 'gone') return;
    var Fr = D.frames, t = Z.t + Z.idleT, f = hn.mode === 'walk' ? Fr.walk[(t >> 3) % Fr.walk.length] : hn.mode === 'wave' ? Fr.wave[(t >> 3) % Fr.wave.length] : Fr.idle[(t >> 5) % Fr.idle.length];
    F.save(); F.globalAlpha = hn.a === undefined ? 1 : hn.a; F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(hn.x - Z.cx, hn.y - Z.cy, 8, 2.5, 0, 0, PI * 2); F.fill();
    F.translate(Math.round(hn.x - Z.cx), Math.round(hn.y - Z.cy)); F.scale(hn.face * 0.5, 0.5); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function drawRui(F) {
    var D = window.REBELL_RUI, r = Z.rui; if (!ruiImg || !D || !ruiImg.complete || !r || r.a <= 0.01) return;
    var Fr = D.frames, tk = G.talk, ln = tk && tk.lines && tk.lines[tk.i], t = Z.t + Z.idleT, f = Fr.idle[(t % 200) < 8 ? 1 : 0];
    if (ln && (ln.who === 'rui' || ln.who === 'ruiN') && G.state === 'talk') f = ln.rpose && Fr[ln.rpose] ? Fr[ln.rpose][0] : ln.face === 'think' ? Fr.think[0] : ln.face === 'surprise' ? Fr.surprise[0] : ln.face === 'gentle' || ln.face === 'smile' ? Fr.smile[0] : ln.face === 'warn' ? Fr.full[0] : Fr.calm[0];
    if (r.pose && Fr[r.pose]) f = Fr[r.pose][0];
    var X = r.x - Z.cx, Y = r.y - Z.cy;
    F.save(); F.globalAlpha = r.a * 0.55; var gl = F.createRadialGradient(X, Y - 16, 2, X, Y - 16, 40); gl.addColorStop(0, 'rgba(150,210,255,0.6)'); gl.addColorStop(1, 'rgba(150,210,255,0)'); F.fillStyle = gl; F.fillRect(X - 42, Y - 58, 84, 84);
    F.strokeStyle = '#dff2ff'; F.lineWidth = 0.6; for (var i = 0; i < 2; i++) { var u = ((t * 0.02 + i * 0.5) % 1); F.globalAlpha = r.a * (1 - u) * 0.8; F.beginPath(); F.ellipse(X, Y + 1, 5 + u * 14, 1 + u * 3, 0, 0, PI * 2); F.stroke(); }
    F.globalAlpha = r.a; F.translate(X, Y + Math.sin(t * 0.05) * 0.6); F.scale(r.face * 0.5, 0.5); F.drawImage(ruiImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function drawGround(g) {
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT, i;
    g.fillStyle = '#05080e'; g.fillRect(0, 0, W, H);
    g.drawImage(A.map, -cx, -cy);
    // 海: 青い月の光の道・きらめき（夜の色は mood() で変わる。月食では赤く、月の道は消えていく）
    var md = mood(), sy = SEA * T - cy; if (sy < H) {
      var mA = (Z.ev.moonA === undefined ? 1 : Z.ev.moonA) * md.moon, mx = 70 * T - cx;
      g.fillStyle = md.sea; [[0, SEA, 12, MH - SEA], [15, SEA, 73, MH - SEA], [92, SEA, MW - 92, MH - SEA], [12, 68, 3, MH - 68], [88, 75, 4, MH - 75]].forEach(function (r) { var x0 = r[0] * T - cx, y0 = r[1] * T - cy; if (x0 > W || y0 > H || x0 + r[2] * T < 0 || y0 + r[3] * T < 0) return; g.fillRect(x0, y0, r[2] * T, r[3] * T); });      // 桟橋と防波堤をよけて、海だけ
      for (i = 0; i < 26; i++) { var yy = sy + 6 + i * 10 + ((t * 0.3) % 10); if (yy > H) break; var w = 10 + i * 2.2 + Math.sin(t * 0.03 + i) * 4; g.fillStyle = 'rgba(150,200,255,' + (0.28 - i * 0.008) * mA + ')'; g.fillRect(Math.round(mx - w / 2 + Math.sin(t * 0.02 + i * 1.7) * 6), Math.round(yy), Math.round(w), 1); }
      for (i = 0; i < 40; i++) { var k = hash(i * 31), x = (k * 1777 + t * 0.15 * (k > 0.5 ? 1 : -1)) % (MW * T) - cx, y2 = SEA * T + 12 + hash(i * 7) * (MH - SEA - 1) * T - cy; if (x < 0 || x > W || y2 < 0 || y2 > H) continue; if (((t >> 3) + i) % 7 < 3) { g.fillStyle = 'rgba(200,230,255,0.45)'; g.fillRect(Math.round(x), Math.round(y2), 3, 1); } }
    }
    // 月だまり・墨
    Z.pools.forEach(function (p) { var u = Math.min(1, p.t / 10, (p.life - p.t) / 20); g.fillStyle = 'rgba(140,200,255,' + 0.28 * u + ')'; g.beginPath(); g.ellipse(p.x - cx, p.y - cy, p.r * u, p.r * 0.6 * u, 0, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(220,240,255,' + 0.6 * u + ')'; g.lineWidth = 1; g.stroke(); if (p.ev) { g.strokeStyle = 'rgba(157,255,176,' + 0.5 * u + ')'; g.beginPath(); g.ellipse(p.x - cx, p.y - cy, p.r * u * 0.6, p.r * 0.36 * u, 0, 0, PI * 2); g.stroke(); } });
    Z.inks.forEach(function (q) { var u = Math.min(1, q.t / 8, (q.life - q.t) / 30); g.fillStyle = 'rgba(14,8,30,' + 0.75 * u + ')'; g.beginPath(); g.ellipse(q.x - cx, q.y - cy, q.r, q.r * 0.65, 0, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(80,60,140,' + 0.4 * u + ')'; g.beginPath(); g.ellipse(q.x - cx - 4, q.y - cy - 2, q.r * 0.4, q.r * 0.2, 0, 0, PI * 2); g.fill(); });
    // しるし（砲弾・墨・星の落ちる所）
    Z.marks.forEach(function (m) { if (m.t < 0) return; var u = Math.min(1, m.t / m.T), c = m.k === 'star' ? '255,224,138' : m.k === 'ink' ? '176,138,255' : '255,90,70'; g.strokeStyle = 'rgba(' + c + ',' + (0.4 + 0.5 * u) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(m.x - cx, m.y - cy, m.r, m.r * 0.6, 0, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(' + c + ',' + 0.22 * u + ')'; g.beginPath(); g.ellipse(m.x - cx, m.y - cy, m.r * u, m.r * 0.6 * u, 0, 0, PI * 2); g.fill(); });
    // 町の中の目印: 光る神社の前・月食の灯台の下・人を連れているときの待合所の戸口
    var S = Z.shr, pu = 0.5 + 0.5 * Math.sin(t * 0.09);
    function spotMark(p, rx, c, a, ch, chN) { var x0 = p.x - cx, y0 = p.y - cy; if (x0 < -40 || x0 > W + 40 || y0 < -20 || y0 > H + 20) return; g.fillStyle = 'rgba(' + c + ',' + (0.12 + 0.1 * pu) * a + ')'; g.beginPath(); g.ellipse(x0, y0, rx, rx * 0.4, 0, 0, PI * 2); g.fill(); g.strokeStyle = 'rgba(' + c + ',' + (0.45 + 0.35 * pu) * a + ')'; g.lineWidth = 1; g.stroke(); if (ch > 0) { g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(x0, y0, rx, rx * 0.4, 0, -PI / 2, -PI / 2 + PI * 2 * ch / chN); g.stroke(); } }
    if (S.on > 0) { spotMark(A.shrine, 22, '255,224,138', Math.min(1, S.on / 60), S.ch, 45); for (i = 0; i < 6; i++) { var u0 = ((t * 0.6 + i * 23) % 46) / 46; g.fillStyle = 'rgba(255,232,170,' + (1 - u0) + ')'; g.fillRect(Math.round(A.shrine.x - cx + (hash(i * 7) - 0.5) * 34), Math.round(A.shrine.y - cy - 4 - u0 * 34), 1, 2); } }
    if (Z.ecl && !Z.light.on) spotMark(A.light, 20, '255,232,160', 1, Z.light.ch, 90);
    if (Z.town.L.some(function (v) { return v.st === 'follow' || v.st === 'scare'; })) spotMark(A.door, 26, '255,224,176', 1, 0, 1);
    // 大ウミヘビの波紋・赤い輪・とぐろの輪は、暗さの上に描く（drawDark）
    // 大ダコの足の予告・吸光砲の予告
    var M = Z.mid; if (M && M.lines && M.st === 'slamW' && (t >> 2) % 2) M.lines.forEach(function (Ln) { g.strokeStyle = 'rgba(200,120,255,0.5)'; g.lineWidth = 10; g.beginPath(); g.moveTo(M.x - cx, M.y - 10 - cy); g.lineTo(M.x + Math.cos(Ln.a) * Ln.len - cx, M.y - 10 + Math.sin(Ln.a) * Ln.len - cy); g.stroke(); });
    var B = Z.boss; if (B && B.laser) { var Lz = B.laser, ly = Lz.y - cy; if (Lz.t < 60) { if ((t >> 2) % 2) { g.fillStyle = 'rgba(255,60,80,0.35)'; g.fillRect(0, ly - 9, W, 18); } g.fillStyle = 'rgba(255,60,80,0.7)'; g.fillRect(0, ly - 9, W, 1); g.fillRect(0, ly + 8, W, 1); } }
    Z.rings.forEach(function (q) { var u = q.t / q.n; g.strokeStyle = q.c; g.globalAlpha = (1 - u) * 0.75; g.lineWidth = 1.5; g.beginPath(); g.ellipse(q.x - cx, q.y - cy, q.r * u, q.r * u * 0.72, 0, 0, PI * 2); g.stroke(); g.globalAlpha = 1; });
    // 木箱・落とし物・かけら
    Z.crates.forEach(function (c) { var x = c.x - cx, y = c.y - cy; if (x < -20 || x > W + 20 || y < -20 || y > H + 20) return; if (c.br) g.globalAlpha = Math.max(0, 1 - c.t / 30); shadow(g, x, y + 1, 8); g.drawImage(A.crate[c.br ? 1 : 0], Math.round(x - 8), Math.round(y - 13)); g.globalAlpha = 1; });
    Z.items.forEach(function (it) { var x = it.x - cx, y = it.y - cy - 4 + Math.sin(t * 0.08 + it.x) * 1.5; shadow(g, x, it.y - cy + 1, 6); g.drawImage(A.item[it.k], Math.round(x - 7), Math.round(y - 12)); });
    Z.gems.forEach(function (gm) { var x = gm.x - cx, y = gm.y - cy; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) return; var k = gm.v >= 8 ? 2 : gm.v >= 2 ? 1 : 0, im = A.gem[k]; g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2 + Math.sin(t * 0.1 + gm.x) * 1)); });
  }
  function drawOver(h) {      // 木の葉・弾・効果（人や影より上）
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT, i;
    A.canopy.forEach(function (o) {
      var x = o.x - cx, y = o.y - cy; if (x > W || y > H || x + o.img.width < 0 || y + o.img.height < 0) return;
      var r = o.r, under = Z.x > r[0] && Z.x < r[0] + r[2] && Z.y > r[1] && Z.y < r[1] + r[3];
      h.globalAlpha = under ? 0.4 : 0.95; h.drawImage(o.img, Math.round(x), Math.round(y)); h.globalAlpha = 1;
    });
    // 大鎌の弧
    Z.sweeps.forEach(function (s) {
      var P = heroPos(s.who), X = P.x - cx, Y = P.y - 8 - cy, u = s.t / s.n;
      s.arcs.forEach(function (a0) { h.strokeStyle = s.two ? '#ff3a7a' : COL.kurenai; h.globalAlpha = Math.max(0, 1 - u); h.lineWidth = s.two ? 4 : 3; h.beginPath(); h.arc(X, Y, s.r * (0.7 + u * 0.3), a0 - 1.1 + u * 0.4, a0 + 1.1 * (u * 2 - 0.4 > 1 ? 1 : u * 2 - 0.4)); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 1; h.stroke(); });
      h.globalAlpha = 1;
    });
    // 月の輪
    if (Z.orbs) Z.orbs.forEach(function (o) { var x = o.x - cx, y = o.y - cy; h.fillStyle = evo('orbit') ? '#fff4c0' : '#e0e6ff'; h.beginPath(); h.arc(x, y, 5, o.a + 0.5, o.a + 0.5 + PI * 1.3); h.arc(x + Math.cos(o.a + 1.15) * 2.4, y + Math.sin(o.a + 1.15) * 2.4, 3.8, o.a + 0.5 + PI * 1.3, o.a + 0.5, true); h.fill(); });
    if (Z.orbs && evo('orbit')) { h.strokeStyle = 'rgba(255,244,192,0.25)'; h.lineWidth = 2; h.beginPath(); h.ellipse(Z.x - cx, Z.y - 8 - cy, 54 * areaK(), 54 * areaK() * 0.8, 0, 0, PI * 2); h.stroke(); }
    // ルリカケス
    Z.birds.forEach(function (b, i) { var x = b.x - cx, y = b.y - cy; if (b.st === 'dive') { h.strokeStyle = 'rgba(106,144,255,0.55)'; h.lineWidth = 1; h.beginPath(); h.moveTo(x - b.vx * 3, y - b.vy * 3); h.lineTo(x, y); h.stroke(); } spr(h, A.bird[((t >> 2) + i) % 2], x, y, b.vx < 0 ? -1 : 1, 6, 5); if (evo('jay') && (t + i * 3) % 8 < 4) { h.fillStyle = '#bfe8ff'; h.fillRect(Math.round(x) - 1, Math.round(y) - 6, 1, 1); } });
    // 矢・波
    Z.proj.forEach(function (p) {
      var x = p.x - cx, y = p.y - cy, a = Math.atan2(p.vy, p.vx);
      if (p.k === 'wave') { h.strokeStyle = '#ff3a7a'; h.lineWidth = 3; h.globalAlpha = 0.9; h.beginPath(); h.arc(x - Math.cos(a) * 4, y - Math.sin(a) * 4, p.r, a - 1.2, a + 1.2); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 1; h.stroke(); h.globalAlpha = 1; }
      else if (p.k === 'note') { if (p.res) { h.fillStyle = 'rgba(200,160,255,0.35)'; h.beginPath(); h.arc(x, y, 6, 0, PI * 2); h.fill(); } h.drawImage(A.note, Math.round(x - 4), Math.round(y - 6 + Math.sin(p.t * 0.3))); }
      else { h.strokeStyle = p.k === 'shard' ? '#bfe8ff' : '#5ae0ff'; h.lineWidth = 2; h.beginPath(); h.moveTo(x - Math.cos(a) * 7, y - Math.sin(a) * 7); h.lineTo(x, y); h.stroke(); h.fillStyle = '#ffffff'; h.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
    });
    // 星が落ちてくる
    Z.marks.forEach(function (m) { if (m.t < 0 || m.t >= m.T) return; var u = m.t / m.T; if (m.k === 'star') { var x = m.x - cx + (1 - u) * 30, y = m.y - cy - (1 - u) * 120; h.strokeStyle = 'rgba(255,224,138,0.8)'; h.lineWidth = 2; h.beginPath(); h.moveTo(x + 8, y - 24); h.lineTo(x, y); h.stroke(); h.fillStyle = '#ffffff'; h.fillRect(Math.round(x) - 1, Math.round(y) - 1, 3, 3); } else { var px = m.sx + (m.x - m.sx) * u, py = m.sy + (m.y - m.sy) * u - Math.sin(u * PI) * 70; h.fillStyle = m.k === 'ink' ? '#3a2a6a' : '#ffb04a'; h.fillRect(Math.round(px - cx) - 2, Math.round(py - cy) - 2, 5, 5); h.fillStyle = '#ffffff'; h.fillRect(Math.round(px - cx) - 1, Math.round(py - cy) - 1, 2, 2); } });
    // 敵の弾
    Z.shots.forEach(function (s) { var x = Math.round(s.x - cx), y = Math.round(s.y - cy); if (s.ink) { h.fillStyle = '#2a1a5a'; h.beginPath(); h.arc(x, y, s.r, 0, PI * 2); h.fill(); h.strokeStyle = '#b08aff'; h.lineWidth = 1; h.stroke(); h.fillStyle = '#e0d0ff'; h.fillRect(x - 1, y - 2, 2, 1); } else if (s.bub) { h.strokeStyle = 'rgba(191,234,255,0.9)'; h.lineWidth = 1; h.beginPath(); h.arc(x, y, s.r, 0, PI * 2); h.stroke(); h.fillStyle = 'rgba(120,200,255,0.3)'; h.fill(); } else { h.fillStyle = '#ff3048'; h.fillRect(x - 2, y - 2, 4, 4); h.fillStyle = '#ffd0d8'; h.fillRect(x - 1, y - 1, 2, 2); } });
    // カメラの光
    var Ff = Z.flashFx; if (Ff) { var u2 = Ff.t / 14; h.globalAlpha = (1 - u2) * 0.6; h.fillStyle = '#ffffff'; if (Ff.ev) h.fillRect(0, 0, W, H); else { h.beginPath(); h.moveTo(Ff.x - cx, Ff.y - cy); h.arc(Ff.x - cx, Ff.y - cy, Ff.len, Ff.a - Ff.half, Ff.a + Ff.half); h.closePath(); h.fill(); } h.globalAlpha = 1; }
    // 吸光砲
    var B = Z.boss; if (B && B.laser && B.laser.t >= 60) { var ly = B.laser.y - cy; h.fillStyle = 'rgba(160,220,255,0.85)'; h.fillRect(0, ly - 6, W, 12); h.fillStyle = '#ffffff'; h.fillRect(0, ly - 2, W, 4); }
    Z.motes.forEach(function (m) { h.fillStyle = (m.t >> 2) % 2 ? '#bfe4ff' : '#5ac8ff'; h.fillRect(Math.round(m.x - cx), Math.round(m.y - cy), 1, 1); });
    Z.fx.forEach(function (f) { h.fillStyle = f.c; h.fillRect(Math.round(f.x - cx), Math.round(f.y - cy), f.t > 10 ? 2 : 1, f.t > 10 ? 2 : 1); });
    // 紅蒼一閃（合わせ技の X。二人の所から、紅と蒼の線が のびる）
    if (Z.xs) {
      var X6 = Z.xs, g6 = Math.min(1, X6.t / 5), al6 = X6.t < 6 ? 1 : Math.max(0, 1 - (X6.t - 6) / 16), x6 = X6.x - cx, y6 = X6.y - cy;
      [[X6.a, COL.kurenai], [X6.a + PI / 2, COL.aoi]].forEach(function (q) { var dx6 = Math.cos(q[0]) * X6.len * g6, dy6 = Math.sin(q[0]) * X6.len * 0.8 * g6; h.globalAlpha = al6; h.strokeStyle = q[1]; h.lineWidth = Math.max(1, 6 - X6.t * 0.22); h.beginPath(); h.moveTo(x6 - dx6, y6 - dy6); h.lineTo(x6 + dx6, y6 + dy6); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 1.5; h.stroke(); });
      h.globalAlpha = 1;
    }
    // 紅蒼交錯（画面いっぱいの X）
    if (Z.crossT > 0) { var u3 = 1 - Z.crossT / 54, k3 = Math.min(1, u3 * 4); h.globalAlpha = Math.min(1, Z.crossT / 20); h.lineWidth = 6; h.strokeStyle = COL.kurenai; h.beginPath(); h.moveTo(-20, -20); h.lineTo(-20 + (W + 40) * k3, -20 + (H + 40) * k3); h.stroke(); h.strokeStyle = COL.aoi; h.beginPath(); h.moveTo(W + 20, -20); h.lineTo(W + 20 - (W + 40) * k3, -20 + (H + 40) * k3); h.stroke(); h.lineWidth = 2; h.strokeStyle = '#ffffff'; h.stroke(); h.globalAlpha = 1; }
  }
  function drawDark() {      // 夜の暗さ。二人・街灯・灯台・光る物のまわりだけ明るい
    var g = gDk, cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT, md = mood(), Lh = Z.light, ecl = !!Z.ecl, strong = Lh.on && !Z.boss, Hb = Z.hebi, pu = 0.5 + 0.5 * Math.sin(t * 0.09);
    g.globalCompositeOperation = 'source-over'; g.clearRect(0, 0, W, H); g.fillStyle = 'rgba(' + md.c + ',' + md.a.toFixed(3) + ')'; g.fillRect(0, 0, W, H);
    g.globalCompositeOperation = 'destination-out';
    function hole(x, y, r, s) { var X = x - cx, Y = y - cy; if (X < -r || X > W + r || Y < -r || Y > H + r) return; var gr = g.createRadialGradient(X, Y, 0, X, Y, r); gr.addColorStop(0, 'rgba(0,0,0,' + (s || 1) + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gr; g.fillRect(X - r, Y - r, r * 2, r * 2); }
    hole(Z.x, Z.y - 10, md.hr, 0.9);
    A.lamps.forEach(function (l) { hole(l.x, l.y - 14, ecl ? 30 : 46, ecl ? 0.45 : 0.7); });      // 月食の間は、街灯も暗い
    if (strong) hole(90 * T, 72 * T, 84, 0.9); else if (ecl) hole(90 * T, 72 * T, 26, 0.35); else hole(90 * T, 72 * T, 60, 0.8);
    hole(A.door.x, A.door.y - 12, 36, 0.5);      // 待合所の戸口
    Z.lan.forEach(function (l) { if (l.lit > 0) hole(l.x, l.y - 12, 56 * (l.lit < 300 ? 0.55 + 0.45 * l.lit / 300 : 1), 0.85); else if (l.cd <= 0) hole(l.x, l.y - 12, 14, 0.3); });
    if (Z.shr.on > 0) hole(A.shrine.x, A.shrine.y - 10, 46, 0.4 + 0.25 * pu);
    Z.town.L.forEach(function (v) { if (v.st !== 'in' && v.st !== 'hide') hole(v.x, v.y - 12, 26, 0.6); });
    if (Z.hon && Z.hon.door) hole(Z.hon.x, Z.hon.y - 14, 40, 0.6 * (Z.hon.a === undefined ? 1 : Z.hon.a));
    if (Hb && !Hb.dead && Hb.z < 0.9) { hole(Hb.x, Hb.y - 10, 50, 0.5 * (1 - Hb.z)); for (var hk = 3; hk < HN; hk += 4) hole(Hb.segs[hk].x, Hb.segs[hk].y - 8, 26, 0.4 * (1 - Hb.z)); }      // 頭と胴のまわりも、少し明るく
    if (Hb && Hb.warn) hole(Hb.warn.x, Hb.warn.y, 46, 0.55);      // 飛び出す所
    var B = Z.boss; if (B && !B.dead) { hole(B.x + 20, B.y - 50, 40, 0.9); hole(B.x - 60, B.y - 10, 80, 0.7); hole(B.x + 60, B.y - 10, 80, 0.7); hole(B.x, B.y - 14, 70, 0.8); }
    if (Z.rui && Z.rui.a > 0.05) hole(Z.rui.x, Z.rui.y - 16, 70, Z.rui.a * 0.9);
    if (Z.mid && !Z.mid.dead) hole(Z.mid.x, Z.mid.y - 18, 70, 0.55);
    var lx = 90 * T - cx, ly = 72 * T - cy;
    if (strong) { var gb = g.createRadialGradient(lx, ly, 0, lx, ly, 900); gb.addColorStop(0, 'rgba(0,0,0,0.8)'); gb.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = gb; g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 900, Lh.a - 0.09, Lh.a + 0.09); g.closePath(); g.fill(); }      // 灯台の光が、暗さを切りひらく
    g.globalCompositeOperation = 'source-over';
    // 灯台のまわる光（月食の間は消えている。灯をともすと、強く光って影を焼く）
    if (strong) { g.fillStyle = 'rgba(255,240,190,0.14)'; g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 900, Lh.a - 0.09, Lh.a + 0.09); g.closePath(); g.fill(); g.strokeStyle = 'rgba(255,248,220,0.35)'; g.lineWidth = 1; g.beginPath(); g.moveTo(lx, ly); g.lineTo(lx + Math.cos(Lh.a) * 900, ly + Math.sin(Lh.a) * 900); g.stroke(); }
    else if (!ecl) { var la = t * 0.02; g.fillStyle = 'rgba(255,240,190,0.08)'; g.beginPath(); g.moveTo(lx, ly); g.arc(lx, ly, 260, la - 0.12, la + 0.12); g.closePath(); g.fill(); }
    else if ((t >> 4) % 2) { g.fillStyle = '#ff5a6a'; g.fillRect(Math.round(lx) - 1, Math.round(ly) - 22, 2, 2); }      // 消えた灯台の、赤い小さな灯り
    // 灯籠の窓・神社の光
    Z.lan.forEach(function (l) { if (l.lit > 0) { g.globalAlpha = 0.5 + 0.2 * pu; g.drawImage(A.glow.moon, Math.round(l.x - cx - 16), Math.round(l.y - cy - 28)); g.globalAlpha = 1; } });
    if (Z.shr.on > 0) { g.globalAlpha = 0.35 + 0.3 * pu; g.drawImage(A.glow.gold, Math.round(A.shrine.x - cx - 12), Math.round(A.shrine.y - cy - 22)); g.globalAlpha = 1; }
    // 探照灯（光を吸う灯り）
    if (B && !B.dead && B.st === 'fight') { var bx = B.x + 20 - cx, by = B.y - 50 - cy; g.fillStyle = 'rgba(190,230,255,' + (0.16 + 0.04 * Math.sin(t * 0.2)) + ')'; g.beginPath(); g.moveTo(bx, by); g.arc(bx, by, 330, B.beamA - 0.15, B.beamA + 0.15); g.closePath(); g.fill(); }
    // 光るもの（暗さの上に描く）: かけら・影の目・矢
    Z.gems.forEach(function (gm) { var x = gm.x - cx, y = gm.y - cy; if (x < -10 || x > W + 10 || y < -10 || y > H + 10) return; var im = gm.v >= 8 ? A.glow.gold : A.glow.blue; g.globalAlpha = 0.55; g.drawImage(im, Math.round(x - im.width / 2), Math.round(y - im.height / 2)); });
    g.globalAlpha = 1;
    Z.en.forEach(function (e) {
      if (e.dead || e.ty === 'hei' || e.ty === 'tate') return; var x = e.x - cx, y = e.y - cy - (e.fly ? 10 + Math.sin(e.animT * 0.1) * 1.5 : 0); if (x < -20 || x > W + 20 || y < -40 || y > H + 20) return;
      var E = e.ty === 'hebi' ? [[4, -5]] : A.eyes[e.ty === 'yado' && !(e.shell > 0) ? 'yadoN' : e.ty]; if (!E) return; g.fillStyle = e.elite ? '#d8a0ff' : e.st === 'tel' || e.st === 'aim' ? '#ff6a7a' : '#8ff6ff';
      for (var i = 0; i < E.length; i++) { var ex = Math.round(x + E[i][0] * e.face), ey = Math.round(y + E[i][1]); g.fillRect(ex, ey, 1, e.elite ? 2 : 2); }
    });
    if (Hb && !Hb.dead) {      // 大ウミヘビ: もぐったあとの波紋・飛び出す所の赤い輪・とぐろの輪（暗さの上に描いて、月食でも見えるように）
      var hk2, Wn;
      if (Hb.rip) for (hk2 = 0; hk2 < 3; hk2++) { var u1 = (t * 0.04 + hk2 / 3) % 1, rr = 4 + u1 * 22; g.strokeStyle = 'rgba(122,243,255,' + 0.75 * (1 - u1) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(Hb.rip.x - cx, Hb.rip.y - cy, rr, rr * 0.45, 0, 0, PI * 2); g.stroke(); }
      if ((Wn = Hb.warn)) { var u2 = Math.min(1, Wn.t / 42), wr = Wn.r + 4; g.fillStyle = 'rgba(255,60,80,' + (0.1 + 0.2 * u2) + ')'; g.beginPath(); g.ellipse(Wn.x - cx, Wn.y - cy, wr * u2, wr / 1.2 * u2, 0, 0, PI * 2); g.fill(); g.strokeStyle = (t >> 2) % 2 ? 'rgba(255,90,100,0.95)' : 'rgba(255,210,210,0.95)'; g.lineWidth = 1; g.beginPath(); g.ellipse(Wn.x - cx, Wn.y - cy, wr, wr / 1.2, 0, 0, PI * 2); g.stroke(); }
      if (Hb.coil) { g.setLineDash([3, 3]); g.strokeStyle = 'rgba(122,243,255,0.55)'; g.lineWidth = 1; g.beginPath(); g.ellipse(Hb.coil.cx - cx, Hb.coil.cy - cy, Hb.coil.r, Hb.coil.r * 0.8, 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }
    }
    if (Hb && !Hb.dead && Hb.z < 0.6) {      // 大ウミヘビの背の光る点と、赤い目
      g.globalAlpha = 1 - Hb.z; g.fillStyle = '#7af3ff';
      for (hk2 = 1; hk2 < HN; hk2 += 3) { var sg = Hb.segs[hk2], rg = hebiR(hk2); g.fillRect(Math.round(sg.x - cx) - 1, Math.round(sg.y - cy - 9 - rg * 0.6) - 1, 2, 2); }
      var ca = Math.cos(Hb.a), sa = Math.sin(Hb.a), hx = Hb.x - cx + ca * 9, hy = Hb.y - cy - 14 - (Hb.st === 'spit' ? 7 : 0) + sa * 5;
      g.fillStyle = Hb.st === 'spit' || Hb.st === 'coil' ? '#ffffff' : '#ff4a5e';
      g.fillRect(Math.round(hx - sa * 4) - 1, Math.round(hy + ca * 3) - 1, 2, 2); g.fillRect(Math.round(hx + sa * 4) - 1, Math.round(hy - ca * 3) - 1, 2, 2);
      g.globalAlpha = (1 - Hb.z) * 0.45; g.drawImage(A.glow.red, Math.round(hx - 14), Math.round(hy - 14)); g.globalAlpha = 1;
    }
    Z.shots.forEach(function (s) { if (s.ink) { g.fillStyle = '#c8a0ff'; g.fillRect(Math.round(s.x - cx) - 1, Math.round(s.y - cy) - 1, 2, 2); } });
    Z.proj.forEach(function (p) { if (p.k === 'arrow') { g.globalAlpha = 0.5; g.drawImage(A.glow.moon, Math.round(p.x - cx - 16), Math.round(p.y - cy - 16)); g.globalAlpha = 1; } });
    if (Z.mid && !Z.mid.dead && Z.mid.st !== 'rise') { var mx = Z.mid.x - cx, my = Z.mid.y - cy; g.fillStyle = '#d8a0ff'; [[-9, -27], [-3, -29], [3, -29], [9, -27]].forEach(function (q) { g.fillRect(Math.round(mx + q[0]), Math.round(my + q[1]), 2, 2); }); }
  }
  function draw() {
    var g = gLo, h = gHi, i;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    Z.cx = Math.round(Z.camX + sh); Z.cy = Math.round(Z.camY + sh * 0.6);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    drawGround(g);
    var t = Z.t + Z.idleT, cx = Z.cx, cy = Z.cy, L = [];
    Z.en.forEach(function (e) { L.push({ by: e.y, e: e }); });
    if (Z.mid) L.push({ by: Z.mid.y, mid: 1 }); if (Z.boss) L.push({ by: Z.boss.y, boss: 1 });
    Z.town.L.forEach(function (v) { L.push({ by: v.y, v: v }); });
    Z.lan.forEach(function (l) { L.push({ by: l.y, lan: l }); });
    if (Z.hebi) L.push({ by: Z.hebi.z > 0.5 ? -1e9 : Z.hebi.y, hebi: 1 });      // もぐっている間は、地面のすぐ上
    L.sort(function (a, b) { return a.by - b.by; });
    for (i = 0; i < L.length; i++) {
      var q = L[i], dst = q.by <= Z.y ? g : h;
      if (q.e) drawEnemy(dst, q.e, cx, cy, t); else if (q.v) drawTown(dst, q.v, cx, cy, t); else if (q.lan) drawLantern(dst, q.lan, cx, cy, t);
      else if (q.hebi) drawHebi(dst, Z.hebi, cx, cy, t); else if (q.mid) drawMid(dst, Z.mid, cx, cy, t); else drawBoss(dst, Z.boss, cx, cy, t);
    }
    drawOver(h);
    drawDark();
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, cx = Z.cx, cy = Z.cy;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 10); U.T(F, q.s, (q.x - cx) * 4, (q.y - cy) * 4, q.big ? 40 : 24, q.c, 'center', U.font, '#120a30', q.big ? 6 : 4); F.globalAlpha = 1; });
    // 町の人のふきだし（呼ぶ声と、のこり秒数）
    if (Z.state === 'play' && !Z.menu) Z.town.L.forEach(function (v) {
      if (v.st !== 'wait') return; var X = (v.x - cx) * 4, Y = (v.y - cy - 34) * 4, s = Math.ceil(v.left / 60), urg = s <= 10 && (G.t >> 3) % 2; if (X < -120 || X > 2040 || Y < -40 || Y > 1120) return;
      F.fillStyle = 'rgba(255,248,236,0.94)'; F.fillRect(X - 92, Y - 46, 184, 56); F.beginPath(); F.moveTo(X - 10, Y + 10); F.lineTo(X + 10, Y + 10); F.lineTo(X, Y + 24); F.closePath(); F.fill();
      F.strokeStyle = urg ? '#ff4a5e' : '#c08a64'; F.lineWidth = 3; F.strokeRect(X - 92, Y - 46, 184, 56);
      U.T(F, v.D.call, X - 16, Y - 6, 26, '#5a3a20', 'center', U.font); U.T(F, String(s), X + 68, Y - 6, 26, urg ? '#ff4a5e' : '#c06a20', 'center', U.font);
    });
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function icon(g2, b, x, y, s, L, ev) {
    g2.fillStyle = 'rgba(10,6,30,0.85)'; g2.beginPath(); g2.arc(x, y, s / 2, 0, PI * 2); g2.fill();
    g2.strokeStyle = ev ? '#ffe04a' : b.c; g2.lineWidth = ev ? 5 : 3; g2.stroke();
    R.UI.T(g2, b.k, x, y + s * 0.2, s * 0.52, b.c, 'center', R.UI.MIN || R.UI.font, '#120a30', 4);
    if (L) for (var i = 0; i < 5; i++) { g2.fillStyle = i < L ? (ev ? '#ffe04a' : b.c) : 'rgba(255,255,255,0.2)'; g2.fillRect(x - 22 + i * 9, y + s / 2 + 3, 7, 5); }
  }
  function mmss(f) { var s = Math.max(0, Math.floor(f / 60)); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function edgeMark(g2, wx, wy, col, label) {      // 画面の外にある目的地へ、画面のふちから矢印
    var sx = wx - Z.camX, sy = wy - Z.camY; if (sx > 6 && sx < W - 6 && sy > 6 && sy < H - 6) return;
    var ax = clamp(sx * 4, 110, 1810), ay = clamp(sy * 4, 200, 880), an = Math.atan2(sy * 4 - ay, sx * 4 - ax), bo = (G.t >> 4) % 2 ? 6 : 0;
    g2.save(); g2.translate(ax + Math.cos(an) * bo, ay + Math.sin(an) * bo); g2.rotate(an); g2.fillStyle = col; g2.strokeStyle = '#120a30'; g2.lineWidth = 4; g2.beginPath(); g2.moveTo(26, 0); g2.lineTo(-6, -20); g2.lineTo(-6, 20); g2.closePath(); g2.stroke(); g2.fill(); g2.restore();
    R.UI.T(g2, label, ax - Math.cos(an) * 64, ay - Math.sin(an) * 40 + 8, 22, col, 'center', R.UI.font, '#120a30', 4);
  }
  var KEYS = [['移動', '← → ↑ ↓'], ['攻撃', '自動'], ['ダッシュ', 'L / Shift'], ['紅蒼交錯（ゲージ満タン）', 'K / F'], ['交代（前に立つほうが強い）', 'Q'], ['選びなおし（レベルの画面）', 'Q'], ['ポーズ', 'Esc']];
  function drawHud(g2) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2;
    if (G.state === 'talk') return;
    // 左上: 二人・体力・交錯・レベル
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 700, 150); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 10, 700, 150);
    if (U.drawFace) { U.drawFace(g2, p.who, Z.hp < Z.max * 0.3 ? 'damage' : 'normal', 'hud', 26, 18, 76, 54); g2.globalAlpha = 0.65; U.drawFace(g2, other(p.who), 'normal', 'hud', 26, 80, 56, 40); g2.globalAlpha = 1; }
    U.T(g2, '前：' + NM[p.who], 112, 46, 26, COL[p.who], 'left', U.MIN || U.font, '#120a30', 5);
    bar(g2, 230, 26, 380, 20, Z.hp / Z.max, Z.hp / Z.max < 0.3 ? '#ff4a5e' : '#5aff8a', Z.hp / Z.max < 0.3 ? '#ff9a6a' : '#b8ffd0'); U.T(g2, Math.ceil(Z.hp) + '/' + Z.max, 622, 46, 22, '#ffffff', 'left', U.font, '#120a30', 4);
    bar(g2, 230, 62, 300, 10, Z.cross / 100, '#ff4fb0', '#37e6ff'); U.T(g2, Z.cross >= 100 ? (blink ? '紅蒼交錯 [K]' : '紅蒼交錯') : '交錯', 540, 74, 20, Z.cross >= 100 ? '#ffe04a' : '#c8c0f0', 'left', U.font, '#120a30', 4);
    g2.fillStyle = Z.dashCd <= 0 ? '#bfe4ff' : 'rgba(255,255,255,0.2)'; g2.fillRect(230, 82, 40 * (1 - Z.dashCd / dashMax()), 6);
    U.T(g2, 'Lv ' + Z.lv, 112, 116, 34, '#ffe04a', 'left', U.MIN || U.font, '#120a30', 6);
    bar(g2, 230, 102, 470, 12, Z.exp / need(Z.lv), '#7ab8ff', '#e0f4ff'); U.T(g2, '月のかけら', 230, 140, 18, '#bfe4ff', 'left', U.font, '#120a30', 3);
    // 持っている武器・強化
    var n = 0; Z.wpO.forEach(function (id) { icon(g2, WPI[id], 50 + n * 58, 200, 46, wl(id), evo(id)); n++; });
    if (Z.uni) icon(g2, UNI, 50 + n * 58, 200, 46, 0, true);      // 合わせ技
    n = 0; Z.psO.forEach(function (id) { icon(g2, PSI[id], 50 + n * 58, 272, 40, pl(id), false); n++; });
    n = 0; BLESS.forEach(function (b) { if (bl(b.id)) { icon(g2, b, 44 + n * 46, 330, 34, 0, false); n++; } });      // 神社の祈り
    // 月（月食で欠けて、赤くなる）
    var md = mood(), eu = Z.ecl ? Math.min(1, Z.ecl.t / 120, (Z.ecl.T - Z.ecl.t) / 120) : 0, mxc = 763, myc = 60;
    var gm = g2.createRadialGradient(mxc, myc, 10, mxc, myc, 52); gm.addColorStop(0, eu > 0.5 ? 'rgba(255,90,80,0.35)' : 'rgba(150,210,255,' + (0.25 * md.moon) + ')'); gm.addColorStop(1, 'rgba(150,210,255,0)'); g2.fillStyle = gm; g2.fillRect(mxc - 52, myc - 52, 104, 104);
    g2.fillStyle = eu > 0 ? 'rgb(' + Math.round(191 - 40 * eu) + ',' + Math.round(228 - 170 * eu) + ',' + Math.round(255 - 190 * eu) + ')' : '#bfe4ff'; g2.beginPath(); g2.arc(mxc, myc, 28, 0, PI * 2); g2.fill();
    if (eu > 0) { g2.save(); g2.beginPath(); g2.arc(mxc, myc, 28, 0, PI * 2); g2.clip(); g2.fillStyle = 'rgba(30,6,16,' + (0.75 - 0.35 * eu) + ')'; g2.beginPath(); g2.arc(mxc + 58 * (1 - eu), myc - 6 * (1 - eu), 30, 0, PI * 2); g2.fill(); g2.restore(); }
    else { g2.fillStyle = 'rgba(120,170,230,0.5)'; g2.beginPath(); g2.arc(mxc - 8, myc - 6, 6, 0, PI * 2); g2.arc(mxc + 9, myc + 8, 4, 0, PI * 2); g2.fill(); }
    g2.strokeStyle = 'rgba(255,255,255,0.6)'; g2.lineWidth = 2; g2.beginPath(); g2.arc(mxc, myc, 28, 0, PI * 2); g2.stroke();
    if (Z.ecl) U.T(g2, '月食', mxc, myc + 58, 22, '#ff9a8a', 'center', U.font, '#120a30', 4);
    // 上のまん中: 時間
    var left = LIMIT - Z.time;
    g2.fillStyle = 'rgba(18,10,48,0.6)'; g2.fillRect(810, 10, 300, 100);
    U.T(g2, mmss(Z.time), 960, 66, 54, Z.boss ? '#ff9a8a' : '#ffffff', 'center', U.MIN || U.font, '#120a30', 7);
    U.T(g2, Z.boss ? (Z.boss.dead ? '' : '帝国の吸光艦をしずめろ') : '潮が変わるまで あと ' + mmss(left), 960, 98, 22, Z.boss ? '#ffd0c0' : left < 60 * 30 && blink ? '#ffe04a' : '#bfe4ff', 'center', U.font, '#120a30', 4);
    // 右上: 倒した数
    var tw = Z.town.i > 0, ph = tw ? 136 : 100;
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1560, 10, 346, ph); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 2; g2.strokeRect(1560, 10, 346, ph);
    U.T(g2, '倒した影 ' + Z.kills, 1580, 50, 28, '#8fd0ff', 'left', U.font, '#120a30', 5);
    if (tw) U.T(g2, '町の人を送った ' + Z.town.saved + ' / 4', 1580, 88, 24, '#ffe0b0', 'left', U.font, '#120a30', 4);
    U.T(g2, Z.attempt + ' 回目の挑戦' + (Z.attempt > 1 && Z.from >= 2 ? '（' + ({ 2: '大ダコのあと', 3: 'ウミヘビのあと', 4: '船の前' })[Z.from] + 'から）' : ''), 1580, ph - 10, 20, '#ffe8a0', 'left', U.font, '#120a30', 4);
    // 画面の外の目印（町の人・待合所・神社・灯台）
    if (Z.state === 'play' && !Z.menu && !Z.boss) {
      var wv = null, wd = 1e9, fol = false;
      Z.town.L.forEach(function (v) { if (v.st === 'wait') { var d0 = Math.hypot(v.x - Z.x, v.y - Z.y); if (d0 < wd) { wd = d0; wv = v; } } else if (v.st === 'follow' || v.st === 'scare') fol = true; });
      if (wv) edgeMark(g2, wv.x, wv.y - 14, '#ffe0b0', '町の人 ' + Math.ceil(wv.left / 60) + '秒');
      if (fol) edgeMark(g2, A.door.x, A.door.y - 10, '#ffe0b0', '待合所');
      if (Z.shr.on > 0) edgeMark(g2, A.shrine.x, A.shrine.y - 10, '#ffe08a', '神社');
      if (Z.ecl && !Z.light.on) edgeMark(g2, A.light.x, A.light.y - 10, '#ffe8a0', '灯台');
    }
    // 中ボス・船の体力
    if (Z.mid && !Z.mid.dead && Z.mid.st !== 'rise') { g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(460, 960, 1000, 60); U.T(g2, '影の大ダコ', 480, 1000, 28, '#d8a0ff', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 660, 978, 780, 22, Z.mid.hp / Z.mid.max, '#8a5aff', '#d8a0ff'); }
    if (Z.hebi && !Z.hebi.dead && Z.hebi.st !== 'rise') { var hy0 = Z.mid && !Z.mid.dead ? 890 : 960; g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(460, hy0, 1000, 60); U.T(g2, '影の大ウミヘビ', 480, hy0 + 40, 28, '#7af3ff', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 700, hy0 + 18, 740, 22, Z.hebi.hp / Z.hebi.max, '#2a8aff', '#7af3ff'); }
    if (Z.boss && Z.boss.st === 'fight') { var bh = bossHp(); g2.fillStyle = 'rgba(18,10,48,0.75)'; g2.fillRect(460, 960, 1000, 60); U.T(g2, '帝国の吸光艦', 480, 1000, 28, '#ff8a8a', 'left', U.MIN || U.font, '#120a30', 5); bar(g2, 680, 978, 760, 22, bh[0] / bh[1], '#ff4a5e', '#ffb04a');
      var sbx = Z.boss.x - Z.camX, sby = Z.boss.y - Z.camY;
      if (!Z.boss.dead && (sbx + 110 < 0 || sbx - 110 > W || sby - 50 > H)) {   // 船が画面の外に隠れているときの目印
        var ax = clamp(sbx, 40, W - 40) * 4, ay = clamp(sby, 60, H - 46) * 4, an = Math.atan2(sby * 4 - ay, sbx * 4 - ax) || PI / 2, bo = blink ? 6 : 0;
        g2.save(); g2.translate(ax + Math.cos(an) * bo, ay + Math.sin(an) * bo); g2.rotate(an); g2.fillStyle = '#ff8a8a'; g2.beginPath(); g2.moveTo(30, 0); g2.lineTo(-6, -26); g2.lineTo(-6, 26); g2.closePath(); g2.fill(); g2.restore();
        U.T(g2, '船はこっち', ax - Math.cos(an) * 60, ay - Math.sin(an) * 60 + 8, 24, '#ffd0c0', 'center', U.font, '#120a30', 4);
      }
    }
    // 題
    if (Z.banner && !Z.menu) {
      var B2 = Z.banner, u = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 330, 1920, 130); g2.fillStyle = B2.c; g2.fillRect(0, 330, 1920, 4); g2.fillRect(0, 456, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 416, 72, B2.c, 'center', U.MIN || U.font, '#120a30', 10); if (B2.sub) U.T(g2, B2.sub, 960 - sl, 448, 24, '#ffffff', 'center', U.SERIF || U.font, '#120a30', 4); g2.globalAlpha = 1;
    }
    // ひとこと
    if (Z.speech && !Z.menu) {
      var S = Z.speech, sy0 = Z.boss && !Z.boss.dead ? 180 : 820;      // 船との戦いでは、船が見えるよう上に出す
      g2.fillStyle = 'rgba(18,10,48,0.84)'; g2.fillRect(440, sy0, 1040, 110); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(440, sy0, 1040, 110);
      U.T(g2, NM[S.who] || '', 468, sy0 + 42, 30, COL[S.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, S.text, 468, sy0 + 90, S.text.length > 30 ? 28 : 32, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    if (Z.menu) drawMenu(g2);
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.55)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 640, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 640, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if ((Z.state === 'play' && Z.time < 60 * 12 && Z.attempt === 1 && !Z.menu) || Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.8)'; g2.fillRect(1300, 420, 600, 340); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(1300, 420, 600, 340);
      KEYS.forEach(function (k, n2) { U.T(g2, k[0], 1320, 466 + n2 * 42, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 1890, 466 + n2 * 42, 24, '#7af3ff', 'right', U.font, '#120a30', 4); });
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,255,255,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (Z.flashR > 0) { g2.fillStyle = 'rgba(255,40,60,' + Z.flashR * 0.4 + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (Z.fade > 0) { g2.fillStyle = 'rgba(4,6,14,' + Z.fade + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }
  function optInfo(o) {
    if (o.t === 'w') { var w = WPI[o.id], L = wl(o.id); return { b: w, nm: w.nm, sub: L ? 'Lv' + L + ' → Lv' + (L + 1) : 'あたらしい武器', d: w.d[L], c: w.c, L: L, mx: 5, tag: w.who ? (w.who === 'kurenai' ? '紅' : '蒼') + 'の武器' : '武器' }; }
    if (o.t === 'p') { var p = PSI[o.id], L2 = pl(o.id); return { b: p, nm: p.nm, sub: L2 ? 'Lv' + L2 + ' → Lv' + (L2 + 1) : 'あたらしい強化', d: p.d, c: p.c, L: L2, mx: 5, tag: '強化' }; }
    if (o.t === 'ev') { var w2 = WPI[o.id]; return { b: { k: w2.k, c: '#ffe04a' }, nm: w2.evn, sub: '進化', d: w2.evd, c: '#ffe04a', L: 5, mx: 5, tag: w2.nm + ' ＋ ' + PSI[w2.ev].nm }; }
    if (o.t === 'bl') { var b = BLI[o.id]; return { b: b, nm: b.nm, sub: '祈り', d: b.d, c: b.c, L: 0, mx: 0, tag: '島の神さま' }; }
    if (o.t === 'uni') return { b: UNI, nm: UNI.nm, sub: '合わせ技', d: UNI.d, c: '#ffffff', L: 0, mx: 0, tag: '紅 ＋ 蒼' };
    if (o.t === 'heal') return { b: { k: '糖', c: '#9dffb0' }, nm: '黒糖', sub: '', d: '体力を 40 回復する', c: '#9dffb0', L: 0, mx: 0, tag: '' };
    return { b: { k: '交', c: '#ffb0e0' }, nm: '交錯の光', sub: '', d: '交錯ゲージが満タンになる', c: '#ffb0e0', L: 0, mx: 0, tag: '' };
  }
  function chestInfo(o) {      // 宝箱から出たもの（受けとったあとの Lv で書く）
    if (o.t === 'w' || o.t === 'p') { var b = o.t === 'w' ? WPI[o.id] : PSI[o.id]; return { b: b, nm: b.nm, sub: o.lv > 1 ? 'Lv' + (o.lv - 1) + ' → Lv' + o.lv : o.t === 'w' ? 'あたらしい武器' : 'あたらしい強化', c: b.c, L: o.lv }; }
    var q = optInfo(o); return { b: q.b, nm: q.nm, sub: o.t === 'ev' ? '進化！' : o.t === 'uni' ? '合わせ技！' : q.d, c: q.c, L: 0 };
  }
  function drawChest(g2, M) {      // 月の宝箱: ふたが開いて、光の中から 1・3・5 個がひとつずつ出てくる
    var U = R.UI, a = Math.min(1, M.t / 10), n = M.n, R0 = 50, RS = 22, end = R0 + n * RS, cxm = 960, cym = 360, op = clamp((M.t - 16) / 20, 0, 1), sh = M.t < 16 ? Math.sin(M.t * 2.2) * 5 : 0, i;
    g2.globalAlpha = a; g2.fillStyle = 'rgba(6,4,20,0.78)'; g2.fillRect(0, 0, 1920, 1080);
    U.T(g2, '月の宝箱', 960, 130, 60, '#ffe08a', 'center', U.MIN || U.font, '#120a30', 8);
    if (op > 0) {      // 光の筋
      g2.save(); g2.translate(cxm, cym - 10); g2.rotate(M.t * 0.008);
      for (i = 0; i < 12; i++) { g2.rotate(PI / 6); g2.fillStyle = 'rgba(255,224,138,' + (n >= 5 ? 0.13 : 0.09) * op + ')'; g2.beginPath(); g2.moveTo(0, 0); g2.lineTo(-46, -560); g2.lineTo(46, -560); g2.closePath(); g2.fill(); }
      g2.restore();
      var gl = g2.createRadialGradient(cxm, cym - 20, 10, cxm, cym - 20, 200); gl.addColorStop(0, 'rgba(255,240,190,' + 0.55 * op + ')'); gl.addColorStop(1, 'rgba(255,240,190,0)'); g2.fillStyle = gl; g2.fillRect(cxm - 200, cym - 220, 400, 400);
    }
    var bx = cxm + sh;      // 箱（瑠璃色に金のふち）
    g2.fillStyle = '#1a2460'; g2.fillRect(bx - 96, cym - 12, 192, 112); g2.fillStyle = '#2a3a8a'; g2.fillRect(bx - 90, cym - 6, 180, 100); g2.fillStyle = '#3a52b8'; g2.fillRect(bx - 90, cym - 6, 180, 26);
    g2.fillStyle = '#ffd36a'; g2.fillRect(bx - 96, cym - 12, 10, 112); g2.fillRect(bx + 86, cym - 12, 10, 112); g2.fillRect(bx - 96, cym + 30, 192, 8); g2.fillRect(bx - 12, cym + 18, 24, 36); g2.fillStyle = '#7a4a18'; g2.fillRect(bx - 4, cym + 30, 8, 12);
    g2.save(); g2.translate(bx, cym - 12); g2.rotate(-0.5 * op); g2.translate(-op * 30, -op * 50);      // ふた
    g2.fillStyle = '#2a3a8a'; g2.fillRect(-100, -46, 200, 46); g2.fillStyle = '#4a62c8'; g2.fillRect(-100, -46, 200, 12); g2.fillStyle = '#ffd36a'; g2.fillRect(-100, -6, 200, 6); g2.fillRect(-100, -46, 10, 46); g2.fillRect(90, -46, 10, 46); g2.fillStyle = '#bfe8ff'; g2.fillRect(-62, -36, 14, 8);
    g2.restore();
    if (M.t >= 40 && n > 1) U.T(g2, n + ' つ の 力！', 960, cym + 160, 44, n >= 5 ? '#ffe04a' : '#ffe08a', 'center', U.MIN || U.font, '#120a30', 6);
    var cw = n >= 5 ? 300 : n >= 3 ? 340 : 400, gap = 24, x0 = 960 - (n * cw + (n - 1) * gap) / 2;
    M.items.forEach(function (o, k) {
      var q = chestInfo(o), x = x0 + k * (cw + gap) + cw / 2, ap = clamp((M.t - (R0 + k * RS)) / 10, 0, 1), y = 590 + (1 - ap) * 40, big = o.t === 'ev' || o.t === 'uni';
      g2.globalAlpha = a * ap; g2.fillStyle = big ? 'rgba(60,40,20,0.95)' : 'rgba(20,12,50,0.92)'; g2.fillRect(x - cw / 2, y, cw, 300); g2.strokeStyle = big ? '#ffe04a' : q.c; g2.lineWidth = big ? 6 : 3; g2.strokeRect(x - cw / 2, y, cw, 300);
      icon(g2, q.b, x, y + 82, 100, 0, big);
      U.T(g2, q.nm, x, y + 186, q.nm.length > 6 ? 30 : 36, q.c, 'center', U.MIN || U.font, '#120a30', 5);
      U.T(g2, q.sub, x, y + 232, q.sub.length > 12 ? 20 : 24, big ? '#ffe04a' : '#9dffb0', 'center', U.font, '#120a30', 4);
      if (q.L) for (var j = 0; j < 5; j++) { g2.fillStyle = j < q.L ? q.c : 'rgba(255,255,255,0.18)'; g2.fillRect(x - 100 + j * 42, y + 262, 32, 12); }
    });
    g2.globalAlpha = a;
    if (M.t < end + 16) U.T(g2, 'J・Enter で早送り', 960, 980, 26, '#c8c0f0', 'center', U.font, '#120a30', 4);
    else if ((G.t >> 4) % 2) U.T(g2, 'J・Enter で閉じる', 960, 980, 30, '#ffffff', 'center', U.font, '#120a30', 5);
    g2.globalAlpha = 1;
  }
  function drawMenu(g2) {
    var U = R.UI, M = Z.menu; if (M.kind === 'chest') { drawChest(g2, M); return; }
    var a = Math.min(1, M.t / 10), n = M.opts.length, cw = n >= 4 ? 420 : 500, shr = M.kind === 'shrine';
    g2.globalAlpha = a; g2.fillStyle = shr ? 'rgba(24,14,4,0.74)' : 'rgba(6,4,20,0.72)'; g2.fillRect(0, 0, 1920, 1080);
    U.T(g2, shr ? '神社の祈り' : 'レベルアップ！　Lv ' + Z.lv, 960, 190, 60, shr ? '#ffe08a' : '#bfe4ff', 'center', U.MIN || U.font, '#120a30', 8);
    U.T(g2, shr ? '← → で選んで、J・Enter で祈る（ひとつだけ）' : '← → で選んで、J・Enter で受けとる' + (Z.rer > 0 ? '　／　Q で選びなおし（のこり ' + Z.rer + '）' : ''), 960, 244, 26, '#ffffff', 'center', U.font, '#120a30', 4);
    M.opts.forEach(function (o, i) {
      var q = optInfo(o), x = 960 + (i - (n - 1) / 2) * (cw + 30), y = 290, on = i === M.sel;
      g2.fillStyle = on ? 'rgba(40,26,90,0.95)' : 'rgba(20,12,50,0.9)'; g2.fillRect(x - cw / 2, y, cw, 540); g2.strokeStyle = on ? q.c : 'rgba(255,255,255,0.35)'; g2.lineWidth = on ? 6 : 2; g2.strokeRect(x - cw / 2, y, cw, 540);
      icon(g2, q.b, x, y + 110, 120, 0, o.t === 'ev');
      if (q.tag) U.T(g2, q.tag, x, y + 196, 22, '#c8c0f0', 'center', U.font, '#120a30', 3);
      U.T(g2, q.nm, x, y + 248, q.nm.length > 6 ? 38 : 44, q.c, 'center', U.MIN || U.font, '#120a30', 6);
      if (q.sub) U.T(g2, q.sub, x, y + 294, 26, q.L ? '#ffe04a' : '#9dffb0', 'center', U.font, '#120a30', 4);
      wrap(g2, q.d, x, y + 350, 28, '#ffffff', cw - 60);
      if (q.mx) for (var k = 0; k < q.mx; k++) { g2.fillStyle = k < q.L ? q.c : k === q.L ? (((G.t >> 3) % 2) ? q.c : 'rgba(255,255,255,0.5)') : 'rgba(255,255,255,0.18)'; g2.fillRect(x - 100 + k * 42, y + 494, 32, 12); }
    });
    g2.globalAlpha = 1;
  }
  function wrap(g2, s, x, y, size, col, maxW) {
    var U = R.UI, lines = [], cur = ''; g2.font = size + 'px ' + (U.font || 'sans-serif');
    for (var i = 0; i < s.length; i++) { var nx = cur + s[i]; if (g2.measureText(nx).width > maxW && cur) { lines.push(cur); cur = s[i]; } else cur = nx; }
    if (cur) lines.push(cur);
    lines.forEach(function (l, n) { U.T(g2, l, x, y + n * (size + 12), size, col, 'center', U.font, '#120a30', 4); });
  }
  function overInfo(g2, a) {
    var U = R.UI; if (!Z) return;
    g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.85)'; g2.fillRect(510, 820, 900, 190); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(510, 820, 900, 190);
    U.T(g2, '生きのびた時間 ' + mmss(Z.time) + '・倒した影 ' + Z.kills + '・Lv ' + Z.lv, 960, 874, 32, '#8fd0ff', 'center', U.font, '#120a30', 5);
    U.T(g2, CK && CK.ck >= 2 ? CKN[CK.ck] + 'の強さから、やりなおせる' : 'はじめから、やりなおし', 960, 930, 26, '#ffffff', 'center', U.font, '#120a30', 4);
    U.T(g2, ['木箱の黒糖と、月の宝箱をわすれずに', '町の人を待合所へ送ると、お礼の宝箱がもらえる', '光る灯籠のそばには、影が近よりにくい', '月食のときは、東の防波堤の灯台へ'][(Z.attempt - 1) % 4], 960, 978, 24, '#ffe8a0', 'center', U.font, '#120a30', 4);
    g2.globalAlpha = 1;
  }

  // ================================================================ 会話の場面（ev）
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key, t = Z.t + Z.idleT, i;
    if (key === 'koniya') {
      Z.ev.moonA = evDone(tk, 'moon') ? Math.min(1, (Z.ev.moonA || 0) + 0.01) : 0;
      if (evDone(tk, 'kage') && !Z.ev.kage) { Z.ev.kage = 1; R.snd('roar'); for (i = 0; i < 14; i++) { var e = spawnAt('kage', Z.x - 160 + i * 24 + (rng() - 0.5) * 10, SEA * T + 10 + rng() * 40, { rise: true }); e.stun = 9999; e.talk = true; } }
      if (evDone(tk, 'kage')) Z.en.forEach(function (e2) { if (e2.talk && e2.rise > 0) e2.rise--; if (e2.talk && e2.y > SEA * T - 20 && t % 2 === 0) e2.y -= 0.3; });
    }
    if (key === 'koniya_boss' && Z.boss) { if (evDone(tk, 'ship')) { Z.ev.ship = 1; if (Z.boss.st === 'enter') { Z.boss.t++; Z.boss.x += (Z.boss.tx - Z.boss.x) * 0.035; bossParts(); } } }
    if (key === 'koniya_eclipse' && evDone(tk, 'ecl')) Z.ev.eclA = Math.min(1, (Z.ev.eclA || 0) + 0.01);      // 会話のあいだに、月が欠けはじめる
    if (key === 'koniya_end') {
      if (Z.hon && Z.hon.door) Z.hon = null;      // 戸口で手をふっていた、ほのか（このあと会話で走って来る）
      var B = Z.boss;
      if (B && B.dead) { B.deadT++; B.sink = Math.min(1, B.deadT / 160); bossParts(); }
      if (evDone(tk, 'light') && t % 3 === 0) Z.motes.push({ x: (B ? B.x : Z.x) + (rng() - 0.5) * 200, y: SEA * T + 10 + rng() * 60, t: 0, tx: (B ? B.x : Z.x) + (rng() - 0.5) * 120, ty: Z.camY - 40, sp: 1.6 });
      if (evDone(tk, 'rui') && !Z.rui) { Z.rui = { x: clamp(Z.x + 50, 20 * T, 85 * T), y: SEA * T + 28, a: 0, face: -1 }; R.snd('seal'); }
      if (Z.rui) { if (!evDone(tk, 'vanish')) Z.rui.a = Math.min(1, Z.rui.a + 0.02); else { if (!Z.ev.vanish) { Z.ev.vanish = 1; for (i = 0; i < 30; i++) Z.fx.push({ x: Z.rui.x + (rng() - 0.5) * 16, y: Z.rui.y - rng() * 40, vx: (rng() - 0.5) * 1.6, vy: -0.4 - rng() * 1.2, t: 50, c: ['#ffd0e8', '#ffffff', '#bfe4ff'][i % 3] }); } Z.rui.a = Math.max(0, Z.rui.a - 0.03); } }
      if (evDone(tk, 'name') && !Z.ev.name) { Z.ev.name = 1; Z.flash = 0.5; R.snd('mirror'); ring(Z.rui ? Z.rui.x : Z.x, Z.rui ? Z.rui.y - 16 : Z.y, 60, '#8fd0ff', 30); }
      if (evDone(tk, 'honoka') && !Z.hon) Z.hon = { x: Z.x - 170, y: Z.y + 6, face: 1, mode: 'walk', t: 0 };
      if (Z.hon) { if (Z.hon.x < Z.x - 34) { Z.hon.x += 1.1; Z.hon.mode = 'walk'; } else Z.hon.mode = 'wave'; }
    }
    if (Z.hon && key === 'koniya') { Z.hon.mode = 'idle'; Z.hon.face = -1; }
    updFx();
  }
  function honLeave() {      // はじめの会話のあと、ほのかは待合所へ走っていく
    if (!Z.hon) return; var hn = Z.hon;
    if (hn.door) { hn.mode = 'wave'; hn.face = Z.x > hn.x ? 1 : -1; hn.door--; hn.a = Math.min(1, (220 - hn.door) / 20, hn.door / 20); if (hn.door <= 0) { hn.mode = 'gone'; Z.hon = null; } return; }      // 町の人を送ったとき: 戸口で手をふる
    hn.mode = 'walk'; hn.face = -1; hn.x -= 1.4; hn.y += (51 * T + 8 - hn.y) * 0.02; if (hn.x < 26 * T || hn.x < Z.camX - 30) { hn.mode = 'gone'; Z.hon = null; }
  }

  // ================================================================ 第3章の終わり（90_main.js の 'ending3'）
  R.drawEnding3 = function (F) {
    var U = R.UI, t = G.stateT, a = Math.min(1, t / 60);
    F.fillStyle = '#04061a'; F.fillRect(0, 0, 1920, 1080);
    var gr = F.createRadialGradient(1380, 300, 10, 1380, 300, 520); gr.addColorStop(0, 'rgba(120,180,255,' + 0.35 * a + ')'); gr.addColorStop(1, 'rgba(120,180,255,0)'); F.fillStyle = gr; F.fillRect(0, 0, 1920, 1080);
    F.fillStyle = 'rgba(190,225,255,' + a + ')'; F.beginPath(); F.arc(1380, 300, 110, 0, PI * 2); F.fill();
    F.fillStyle = 'rgba(255,90,140,' + 0.8 * a + ')'; F.beginPath(); F.arc(520, 250, 46, 0, PI * 2); F.fill();
    for (var i = 0; i < 60; i++) { var x = hash(i * 13) * 1920, y = hash(i * 29) * 640; F.fillStyle = 'rgba(255,255,255,' + (0.3 + 0.5 * hash(i + (t >> 4))) * a + ')'; F.fillRect(x, y, 3, 3); }
    F.fillStyle = 'rgba(20,40,90,' + a + ')'; F.fillRect(0, 760, 1920, 320); for (i = 0; i < 18; i++) { F.fillStyle = 'rgba(160,210,255,' + 0.25 * a + ')'; F.fillRect(1380 - 30 - i * 8 + Math.sin(t * 0.03 + i) * 10, 770 + i * 16, 60 + i * 16, 3); }
    F.globalAlpha = Math.min(1, Math.max(0, (t - 30) / 50));
    U.T(F, '第3章　AMAMI OSHIMA', 960, 470, 64, '#bfe4ff', 'center', U.MIN || U.font, '#120a30', 8);
    U.T(F, '完', 960, 600, 120, '#ffffff', 'center', U.MIN || U.font, '#120a30', 10);
    F.globalAlpha = Math.min(1, Math.max(0, (t - 100) / 50));
    U.T(F, '青い月は、二人を見ている。　―― 第4章へ、つづく', 960, 700, 34, '#e0e6ff', 'center', U.SERIF || U.font, '#120a30', 5);
    if (t > 120 && (t >> 5) % 2) U.T(F, 'ENTER', 960, 1000, 30, '#c8c0f0', 'center', U.font, '#120a30', 4);
    F.globalAlpha = 1;
  };

  // ================================================================ 入口
  R.talkNeed = function (k) {      // 会話の need: 古仁屋の終わりの会話は、待合所へ送った人数で変わる
    var s = Z && Z.town ? Z.town.saved : 0;
    return k === 'town4' ? s >= 4 : k === 'town1' ? s >= 1 && s < 4 : k === 'town0' ? s === 0 : true;
  };
  function setup() {
    if (!A) { A = R.SurvArt.build(); MW = R.SurvArt.MW; MH = R.SurvArt.MH; SEA = R.SurvArt.SEA; T = R.SurvArt.T; }
    if (!cvLo) { cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); cvHi = R.mk(W, H); gHi = cvHi.getContext('2d'); cvDk = R.mk(W, H); gDk = cvDk.getContext('2d'); }
    if (!honImg && window.REBELL_HONOKA && window.REBELL_HONOKA.img) { honImg = new Image(); honImg.src = window.REBELL_HONOKA.img; }
    if (!ruiImg && window.REBELL_RUI && window.REBELL_RUI.img) { ruiImg = new Image(); ruiImg.src = window.REBELL_RUI.img; }
  }
  R.Surv = {
    ckText: 'ENTER で、もう一度',
    overInfo: function (g, a) { overInfo(g, a); },
    pad: 'surv',      // タッチでは、十字（▲ つき）・ダッシュ・交錯（特技のボタン）・交代。決めるのは「攻撃」（90_main.js・template.html の #touch.surv）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'surv'; },
    start: function (fromCheckpoint, talkKey) {
      setup();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { bossTalkSeen = false; midTalkSeen = false; eclTalkSeen = false; ATT = 1; CK = null; }
      Z = newZ(); Z.an = { kurenai: 0, aoi: 0 }; Z.eid = 0; Z.attempt = fromCk ? Math.max(2, ATT) : 1; ATT = Z.attempt;
      Z.lan = A.lanterns.map(function (p) { return { x: p.x, y: p.y, lit: 0, ch: 0, cd: 0, pT: 0 }; });
      Z.max = maxHp(); Z.hp = Z.max; G.pl.who = 'kurenai';
      if (fromCk && CK) restore(); else CK = null;
      Z.from = fromCk && CK ? Z.ck : 0;      // どこから やりなおしたか（画面の右上に出す）
      placeCrates(16, false);
      Z.camX = clamp(Z.x - W / 2, 0, MW * T - W); Z.camY = clamp(Z.y - H / 2 - 10, 0, MH * T - H);
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'play'; R.bgm('koniya'); Z.ev.moonA = 1;
        Z.en.forEach(function (e) { if (e.talk) { e.stun = 0; e.talk = false; } });
        if (!fromCk) banner('古仁屋', '#bfe4ff', 150, 'STAGE 5  -  KONIYA : TIDE OF SHADOWS');
        else banner(Z.ck >= 4 ? '潮が変わる前から' : Z.ck >= 3 ? '影の大ウミヘビのあとから' : Z.ck >= 2 ? '影の大ダコのあとから' : '古仁屋', '#bfe4ff', 110);
        if (Z.ck >= 4) Z.time = LIMIT;
      };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.ev.moonA = 0; Z.hon = { x: Z.x + 34, y: Z.y + 2, face: -1, mode: 'idle', t: 0 }; R.bgm('moon'); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (Z.state === 'talk' || Z.state === 'ready') { Z.idleT++; return; }
      if (!Z.menu && I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      if (Z.hon && Z.state === 'play') honLeave();
      step();
    },
    idle: function () {
      if (!Z) return; Z.idleT++;
      if (Z.shake > 0) Z.shake *= 0.86; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.02);
      talkScene(); cam();
    },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawHeroes(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      F.drawImage(cvDk, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var kl = Z ? Z.kills : 0, ht = Z ? Z.hits : 0, lv = Z ? Z.maxLv : 1, att = Z ? Z.attempt : 1, sv = Z ? Z.town.saved : 0;
      var kp = kl >= 2400 ? 3 : kl >= 1800 ? 2 : kl >= 1100 ? 1 : 0, hp = ht <= 12 ? 3 : ht <= 28 ? 2 : ht <= 50 ? 1 : 0, lp = lv >= 36 ? 3 : lv >= 30 ? 2 : lv >= 24 ? 1 : 0, ap = att <= 1 ? 3 : att <= 2 ? 2 : att <= 4 ? 1 : 0, tp = sv >= 4 ? 3 : sv >= 3 ? 2 : sv >= 2 ? 1 : 0;
      var total = kp + hp + lp + ap + tp;
      return { rows: [['倒した影', kl + ' 体', kp], ['町の人', sv + ' / 4 人', tp], ['被弾', ht + ' 回', hp], ['最高レベル', 'Lv ' + lv, lp], ['挑戦', att + ' 回目', ap]], total: total, rank: total >= 13 ? 'S' : total >= 10 ? 'A' : total >= 6 ? 'B' : total >= 4 ? 'C' : 'D' };
    },
    state: function () {
      if (!Z) return null;
      var oc = 0; Z.en.forEach(function (e) { if (!e.dead) oc++; });
      return { t: Z.t, time: Math.floor(Z.time / 60), state: Z.state, x: Math.round(Z.x), y: Math.round(Z.y), who: G.pl.who, hp: Math.ceil(Z.hp) + '/' + Z.max, lv: Z.lv, kills: Z.kills, hits: Z.hits, en: oc, gems: Z.gems.length, menu: Z.menu ? Z.menu.kind : '',
        wp: Z.wpO.map(function (id) { return id + wl(id) + (evo(id) ? '*' : ''); }).join(','), ps: Z.psO.map(function (id) { return id + pl(id); }).join(','), cross: Math.round(Z.cross), ck: Z.ck, attempt: Z.attempt,
        mid: Z.mid ? Z.mid.st + ':' + Math.round(Z.mid.hp) : '', dmg: JSON.stringify(Z.dmgBy).replace(/"/g, ''), boss: Z.boss ? Z.boss.st + ':' + Z.boss.parts.map(function (p) { return Math.round(p.hp); }).join('/') + (Z.boss.dead ? ':dead' : '') : '',
        town: Z.town.saved + '/' + Z.town.hid + (Z.town.L.length ? ' ' + Z.town.L.map(function (v) { return v.k + ':' + v.st + (v.st === 'wait' ? Math.ceil(v.left / 60) : ''); }).join('|') : ''),
        hebi: Z.hebi ? Z.hebi.st + ':' + Math.round(Z.hebi.hp) + (Z.hebi.dead ? ':dead' : '') : Z.hebiDone ? 'done' : '', ecl: Z.ecl ? Z.ecl.t : Z.eclDone ? 'done' : '', light: Z.light.on ? 'on' : Z.light.ch,
        uni: Z.uni, bless: Object.keys(Z.bless).join(','), chests: Z.chests, lanN: Z.lanN, shr: Z.shr.n + (Z.shr.on > 0 ? ':on' : ''), squads: Z.squads.length };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, auto: false, z: function () { return Z; },
      time: function (s) { if (Z) { Z.time = Math.round(s * 60); var q = s; Z.evI = 0; while (Z.evI < EVENTS.length && EVENTS[Z.evI][0] <= q) Z.evI++; } },
      give: function (n) { if (Z) gainExp(n); }, wp: function (id, L) { if (!Z) return; if (!wl(id)) { Z.wpO.push(id); Z.cd[id] = 10; } Z.wp[id] = L; }, ps: function (id, L) { if (!Z) return; if (!pl(id)) Z.psO.push(id); Z.ps[id] = L; Z.max = maxHp(); }, evo: function (id) { if (Z) Z.evo[id] = true; },
      mid: function () { if (Z) { Z.midDone = false; spawnMid(); } }, boss: function () { if (Z) { Z.time = LIMIT; } }, hurt: function (n) { if (Z) hurt(n); }, ck: function () { return CK; },
      town: function () { if (Z) townSpawn(); }, hebi: function () { if (Z) { Z.hebiDone = false; spawnHebi(); } }, ecl: function () { if (Z) eclipseEvent(); }, chest: function (q) { if (Z) openChest(q | 0); },
      shrine: function () { if (Z) shrineOn(); }, squad: function () { if (Z) squad(); }, ev: function (k) { if (Z) event(k); } }
  };
})();
