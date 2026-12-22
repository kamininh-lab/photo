// 第5章 第2話（雄川の滝）: 小舟で雄川をくだって、光の芯の荷を追う「急流くだり」。R.Ogawa（50_game.js の R.shooterOf が S.shooter === 'ogawa' で選ぶ）。絵は 88_ogawa_draw.js（R.OgawaDraw）。
//   2026-12-17 の要望「第5章の第2ステージ（雄川の滝）も作成してください」
//   ユーザーの答え（AskUserQuestion、同日）:
//   ・遊び方 = 急流くだりで追う。滝つぼで運び手が光の荷をいかだで流し、二人が小舟で雄川を河口までくだって追う。岩・落ちこみ・流木をかわす。
//   ・言い伝え = 滝は実在の姿 ＋ 河口の大クス。滝そのものの言い伝えは、町・県・観光庁の資料では見つからなかったので、入れない。
//     言い伝えは、雄川の河口の「南蛮船係留の大クス」を、中身を変えずに紹介する。
//   ・話の進み = 芯は逃す・行き先が分かる。荷には追いつくが、最後に船で湾を北へ運ばれる。行き先が垂水の方だと分かり、小びんの光が強くなる。内之浦と角崎卿のねらいは、まだ明かさない。
//   ・人物 = 咲とマンタが合流。敵は、第1話で退いた運び手の隊長（名前は出さない）。
//   実在のこと（出典で確かめたものだけ。中身は変えていない）:
//   ・雄川の滝: 南大隅町根占の雄川の上流。落差 46 m・幅 60 m。駐車場から滝つぼまで、渓流ぞいに約 1,200 m の遊歩道。途中に、岩肌から染み出す湧き水。
//     断崖の壁面を伝う伏流水と、エメラルドグリーンの滝つぼ。晴れた日が数日つづいたあとは、水が澄んで、色がきれいに出る。滝つぼでは泳げない。
//     瀧見大橋 = 長さ 150 m のアーチ橋。渓谷から 80 m ほどの高さ。遊歩道の入口に、ハルニレの木が群れて生える。
//     （鹿児島県観光サイト「雄川の滝」・南大隅町「雄川の滝 遊歩道ガイドマップ」・観光庁 多言語解説文）
//   ・薩摩藩の地誌『三国名勝図会』（天保 14 年）にも記された滝（ニッポン旅マガジン。この 1 つだけなので、ゲームでは「むかしの地誌にも載っている」とだけ言う）
//   ・南蛮船係留の大クス: 雄川の河口から約 500 m 上流、塩入橋の北の岸。幹まわり 9.8 m・高さ 17 m。「千年大クス」とも。町の天然記念物。
//     むかし、異国の船が入る港で、船はこのクスに ともづな を結んだ、と伝えられる（大隅の文化財の紹介ページ「南大隅町の文化財」・現地の説明を写した探訪記）
//   ここから下は、私の解釈:
//   ・小びんの光をたどって雄川をさかのぼると、滝つぼで、運び手の隊長が「光の芯」の筒を いかだ に積んでいる。咲がマンタで追いついてくる（与論島の手当てを終えて、島づたいに）。
//   ・二人は、運び手が岸に残した小舟で追う。咲は、谷の上をマンタで飛んで、先の様子を知らせる。舟がこわれかけたら、一度だけマンタで引き上げてくれる。
//   ・川は 3 つ: 雄川渓谷（せまい谷・岩と落ちこみ）→ 瀧見大橋の下（運び手の小舟・樽）→ 里の流れ（広い・中州・流木）→ 塩入橋の手前で、隊長の いかだ と戦う。
//   ・落ちこみ（川の段）は、白い波の切れ目「舌」を通ると加速する。うずは舟をつかまえる。流木と樽は斬れる。光る岩は、紅の大鎌でくだくと しずく が出る。
//   ・小びんをかざすと、星砂が、よい流れ筋を光ってしめす（星砂が光るのは作り話。島の言い伝えとしては言わせない）。
//   ・芯の筒は、河口で待つ帝国の船へ投げわたされ、船は湾を北へ。樽の荷札に「垂水」。大クスの下で、むかしの船と今の船を重ねて、二人は北へ向かう。
//   操作: ↑↓ = かじ / → = こぐ（速く）/ ← = さおで止める（おそく）/ J = 斬る / K = 小びんをかざす / L・Shift = ひとこぎ（急加速）/ Q = 交代 / Esc = ポーズ。
//   会話のキー: ogawa（滝つぼ）/ ogawa_mid1（瀧見大橋）/ ogawa_mid2（里へ）/ ogawa_boss（隊長）/ ogawa_end（大クス）。R.TALKS に無ければ飛ばす。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, HPMAX = 100, KZMAX = 3, STEP = 8, BX = 130;      // BX = 画面の中の、舟の横の位置
  var ST = {
    kurenai: { acc: 0.085, vmax: 1.5, cd: 26, len: 16, reach: 36, arc: 1.0, dmg: 26 },
    aoi: { acc: 0.16, vmax: 2.25, cd: 13, len: 11, reach: 29, arc: 0.62, dmg: 14 }
  };
  var Z = null, seedN = null, rng = Math.random, ckpt = 0, keep = null, god = false;
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function hyp(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function angDiff(a, b) { var d = a - b; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; return d; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function cp(o) { return JSON.parse(JSON.stringify(o)); }
  function lcg(s) { return function () { s = (s * 16807) % 2147483647; return s / 2147483647; }; }

  // ================================================================ 川（区間ごとに、決まった種から作る。毎回同じ形）
  //   len = 長さ（画素）、cur = 流れの速さ、mid = 川のまん中のゆれ、hw = 川の半分の幅 [せまい, 広い]、gate = 仕掛けの間かく、mix = 仕掛けの割合
  var SECS = [
    { id: 'keikoku', name: '雄川渓谷', en: 'RUN 1  -  OGAWA GORGE', len: 7000, cur: 1.7, amp: 34, hw: [50, 66], gate: 190, seed: 311, kind: 'gorge',
      mix: { rocks: 5, chute: 3, eddy: 2, log: 2, brk: 1 } },
    { id: 'ohashi', name: '瀧見大橋の下', en: 'RUN 2  -  UNDER THE TAKIMI BRIDGE', len: 7600, cur: 1.95, amp: 30, hw: [56, 74], gate: 180, seed: 523, kind: 'gorge', bridge: 1500,
      mix: { rocks: 4, chute: 3, eddy: 2, log: 3, brk: 1, boat: 3, barrel: 2 } },
    { id: 'sato', name: '里の流れ', en: 'RUN 3  -  TO THE RIVER MOUTH', len: 8000, cur: 2.1, amp: 24, hw: [70, 92], gate: 170, seed: 787, kind: 'sato',
      mix: { rocks: 3, chute: 2, eddy: 2, log: 4, brk: 1, boat: 4, barrel: 3, isle: 3 } },
    { id: 'kako', name: '塩入橋の手前', en: 'THE RIVER MOUTH', len: 999999, cur: 2.0, amp: 0, hw: [88, 88], gate: 0, seed: 1, kind: 'sato', arena: true, mix: {} }
  ];
  var TALK_NEXT = [null, 'ogawa_mid1', 'ogawa_mid2'];
  var COURSE = {};
  function pick(mix, r) { var k, s = 0, t; for (k in mix) s += mix[k]; t = r * s; for (k in mix) { t -= mix[k]; if (t < 0) return k; } return 'rocks'; }
  function build(S) {
    if (COURSE[S.id]) return COURSE[S.id];
    var rnd = lcg(S.seed), n = Math.ceil((S.len + 900) / STEP) + 2, top = [], bot = [], i, x, C = { top: top, bot: bot, rocks: [], chutes: [], eddies: [], spawns: [], drops: [], streaks: [], lane: [], isles: [] };
    var p1 = rnd() * 6, p2 = rnd() * 6, p3 = rnd() * 6;
    for (i = 0; i < n; i++) {
      x = i * STEP;
      var mid = 142 + Math.sin(x / 310 + p1) * S.amp * 0.6 + Math.sin(x / 127 + p2) * S.amp * 0.4, u = 0.5 + 0.5 * Math.sin(x / 233 + p3), hw = S.hw[0] + (S.hw[1] - S.hw[0]) * u;
      if (S.arena) { mid = 146; hw = S.hw[0]; }
      top.push(Math.max(40, mid - hw)); bot.push(Math.min(254, mid + hw));
    }
    C.n = n;
    if (S.arena) { C.lane.push([0, 146], [S.len, 146]); return (COURSE[S.id] = C); }
    function T(x) { return top[clamp(Math.round(x / STEP), 0, n - 1)]; }
    function B(x) { return bot[clamp(Math.round(x / STEP), 0, n - 1)]; }
    // よい流れ筋（lane）: 仕掛けごとに、少しずつ上下へ動く。仕掛けは、かならず この筋をあけて置く
    var ly = (T(0) + B(0)) / 2, gx = 420, last = '';
    C.lane.push([0, ly]);
    while (gx < S.len - 260) {
      var lo = T(gx) + 24, hi = B(gx) - 24, ny = clamp(ly + (rnd() - 0.5) * 84, lo, hi), kind = pick(S.mix, rnd());
      if (kind === last && rnd() < 0.7) kind = pick(S.mix, rnd());
      if (gx < 900) kind = gx < 640 ? 'rocks' : 'chute';      // はじめは、岩 → 落ちこみ の順に見せる
      last = kind; ly = ny; C.lane.push([gx, ly]);
      var t0 = T(gx), b0 = B(gx), k, y, r;
      if (kind === 'rocks' || kind === 'brk') {
        var m = kind === 'brk' ? 1 : 1 + (rnd() * 2 | 0) + (b0 - t0 > 130 ? 1 : 0), tries = 0, put = 0;
        while (put < m && tries++ < 14) {
          r = 8 + rnd() * 6; y = t0 + 10 + rnd() * (b0 - t0 - 20);
          if (Math.abs(y - ly) < 25 + r) continue;
          if (C.rocks.some(function (q) { return hyp(q.x, q.y, gx, y) < q.r + r + 26 && Math.abs(q.x - gx) < 60; })) continue;
          C.rocks.push({ x: gx + (rnd() - 0.5) * 50, y: y, r: kind === 'brk' ? 11 : r, brk: kind === 'brk' }); put++;
        }
        C.drops.push([gx, ly]);
      } else if (kind === 'chute') {
        C.chutes.push({ x: gx, y: ly, w: 46 }); C.drops.push([gx + 40, ly]); C.streaks.push([gx + 16, gx + 150, ly]);
      } else if (kind === 'eddy') {
        y = ly < (t0 + b0) / 2 ? ly + 52 : ly - 52; y = clamp(y, t0 + 22, b0 - 22);
        if (Math.abs(y - ly) >= 46) C.eddies.push({ x: gx, y: y, r: 24 });
        C.drops.push([gx, ly]); if (rnd() < 0.5) C.drops.push([gx, y]);      // うずのまん中に、しずく（取りに行くかは、お好みで）
      } else if (kind === 'log') {
        var onLane = rnd() < 0.4;
        y = onLane ? ly : (ly < (t0 + b0) / 2 ? ly + 40 + rnd() * 20 : ly - 40 - rnd() * 20);
        C.spawns.push({ x: gx, y: clamp(y, t0 + 14, b0 - 14), k: 'log', a: (rnd() - 0.5) * 1.2 }); C.drops.push([gx + 60, ly]);
      } else if (kind === 'boat') {
        y = ly < (t0 + b0) / 2 ? ly + 44 : ly - 44;
        C.spawns.push({ x: gx, y: clamp(y, t0 + 16, b0 - 16), k: 'boat' }); C.drops.push([gx - 40, ly]);
      } else if (kind === 'barrel') {
        for (k = 0, y = t0 + 14; y < b0 - 10; y += 22, k++) if (Math.abs(y - ly) > 26) C.spawns.push({ x: gx + (k % 2) * 12, y: y, k: 'barrel' });
        C.drops.push([gx + 30, ly]);
      } else if (kind === 'isle') {      // 中州: まん中に長い砂の島。上か下の流れを選ぶ（よい流れ筋の側が、速い）
        var cy = (t0 + b0) / 2, up = ly < cy; ly = up ? t0 + 26 : b0 - 26; C.lane[C.lane.length - 1][1] = ly;
        C.isles.push({ x: gx, y: cy + (up ? 14 : -14), rx: 74, ry: 17 }); C.lane.push([gx + 150, ly]);
        C.streaks.push([gx - 60, gx + 120, ly]); C.drops.push([gx - 30, ly], [gx + 40, ly], [gx + 40, up ? b0 - 18 : t0 + 18]);
        gx += 120;
      }
      gx += S.gate * (0.82 + rnd() * 0.36);
    }
    C.lane.push([S.len + 900, (T(S.len) + B(S.len)) / 2]);
    return (COURSE[S.id] = C);
  }
  var TOTAL = 0; SECS.forEach(function (S) { TOTAL += build(S).drops.length; });      // 川に落ちている しずく の数（敵の舟・光る岩から出るぶんは、数に入れない）

  // 遊びの途中の ひとこと（だれが・何を）。台本（tools/make_story_docx.py）は、ここから文を取り出す
  var SAY = {
    first: ['saki', '→ でこぐと速く、← でおそくなります！'],
    rock: ['aoi', '岩だよ！　↑↓ で、流れのまん中へ。'],
    chute: ['saki', 'この先、落ちこみです！　白い波の切れ目へ！'],
    chuteOK: ['kurenai', 'ひゃっほー！　いい流れ！'],
    chuteNG: ['aoi', '……岩にこすった。波の切れ目を、通ろうね。'],
    eddy: ['saki', 'うずです！　巻きこまれないで！'],
    eddyIn: ['kurenai', 'わわっ、回るー！　ひとこぎで、ぬけよう！'],
    log: ['kurenai', '流木だ！　あたしが、ぶった斬る！'],
    logAoi: ['aoi', '……かたい。もう一度。'],
    brk: ['aoi', '岩の中で、光ってる。紅の大鎌なら、くだけそう。'],
    rockAoi: ['aoi', '私の刀じゃ、くだけない。紅、おねがい。'],
    brkOK: ['kurenai', 'へへっ、力仕事なら、まかせて！'],
    drop1: ['aoi', '光のしずく……。あの荷から、こぼれたんだね。'],
    boat: ['saki', '運び手の小舟です！　灯の弾に、気をつけて！'],
    boatOK: ['kurenai', 'よーし、一そう、しずめた！'],
    barrel: ['aoi', '樽が流れてくる。……ふれると、はじけるよ。'],
    isle: ['saki', '中州です！　星砂の光る方が、速い流れです！'],
    kazasu: ['aoi', '星砂が、流れ筋をしめしてる。……あそこだね。'],
    kzNone: ['aoi', '星砂が、まだ落ちついてない。少し待とう。'],
    far: ['saki', 'はなされています！　→ で、こいでください！'],
    near: ['kurenai', '見えた！　あの いかだ だよ！'],
    hurt: ['aoi', '舟が、きしんでる。……気をつけよう、紅。'],
    rescue: ['saki', 'つかまって！　マンタさんが、引き上げます！'],
    switchA: ['aoi', 'うん、私が。かじは、まかせて。'],
    switchK: ['kurenai', 'よーし、あたしの番！'],
    bank: ['aoi', '岸に寄りすぎ。……まん中へ。'],
    bossBolt: ['aoi', '灯の弾。……よけて、近づこう。'],
    bossNear: ['kurenai', 'とどく！　今だよ！'],
    decoy: ['aoi', 'また、囮の灯。……本物は、小びんが教えてくれる。'],
    decoyHit: ['kurenai', 'うわっ、まぶしい！　にせものだ！'],
    realHit: ['aoi', '本物だよ！　光の幕が、消えた！'],
    ph2: ['hakobi', '……しつこい。ならば、灯で目をくらますまで。']
  };

  // ================================================================ 状態
  function newZ() {
    return { t: 0, idleT: 0, sec: 0, S: null, C: null, state: 'ready', x: 0, y: 146, vx: 1.6, vy: 0, hp: HPMAX, inv: 0, hurtT: 0, face: 1,
      atk: 0, atkLen: 1, atkN: 0, atkCd: 0, hitDone: false, dashT: 0, dashCd: 0, boost: 0, kz: 0, kzN: KZMAX, kzT: 0, swCd: 0, spin: 0, eddyT: 0, bankCd: 0, wake: [],
      rocks: [], chutes: [], objs: [], drops: [], bolts: [], fx: [], pops: [], orbs: [], sp: 0,
      gap: 520, farT: 0, raftY: 146, raftOn: false, drop: 0, hits: 0, cuts: 0, lines: 0, miss: 0, saved: false, rescueT: 0, said: {}, speech: null, banner: null, tipT: 0,
      camX: 0, shake: 0, white: 0, fade: 0, trans: null, boss: null, bottle: { v: 0, rinT: 0 }, manta: { x: 60, y: 60, ph: 0 }, ev: {}, paused: false, overT: 0, goalT: 0, scene: null, sceneT: 0, lost: false };
  }
  function say(key, force) {
    var s = SAY[key]; if (!s || !Z) return;
    if (!force && Z.said[key]) return; Z.said[key] = (Z.said[key] || 0) + 1;
    Z.speech = { who: s[0], text: s[1], t: 170 };
  }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 60, big: !!big }); }
  function banner(s, sub, c, T) { Z.banner = { s: s, sub: sub || '', c: c || '#bff6ff', t: T || 150, T: T || 150 }; }
  function part(x, y, vx, vy, life, col, sz, g) { if (Z.fx.length < 260) Z.fx.push({ x: x, y: y, vx: vx, vy: vy, t: life, T: life, c: col, s: sz || 1, g: g || 0 }); }
  function burst(x, y, n, cols, spd, life) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.3 + rng()) * (spd || 1.2); part(x, y, Math.cos(a) * v + Z.vx * 0.6, Math.sin(a) * v, (life || 24) + (rng() * 10 | 0), cols[i % cols.length], 1 + (rng() * 2 | 0), 0); } }
  var FOAM = ['#ffffff', '#d8f4ff', '#a8e0f0'];

  function topAt(x) { var T = Z.C.top; return T[clamp(Math.round(x / STEP), 0, T.length - 1)]; }
  function botAt(x) { var B = Z.C.bot; return B[clamp(Math.round(x / STEP), 0, B.length - 1)]; }
  function laneAt(x) { var L = Z.C.lane, i; for (i = 1; i < L.length; i++) if (x <= L[i][0]) { var a = L[i - 1], b = L[i], u = (x - a[0]) / Math.max(1, b[0] - a[0]); u = u * u * (3 - 2 * u); return a[1] + (b[1] - a[1]) * u; } return L[L.length - 1][1]; }

  // ================================================================ 区間に入る
  function enterSec(i) {
    var S = SECS[i], C = build(S);
    Z.sec = i; Z.S = S; Z.C = C; ckpt = i;
    Z.rocks = C.rocks.map(function (q) { return { x: q.x, y: q.y, r: q.r, brk: q.brk, hp: 2, broken: false, hitT: 0 }; });
    Z.chutes = C.chutes.map(function (q) { return { x: q.x, y: q.y, w: q.w, done: false }; });
    Z.drops = C.drops.map(function (q) { return { x: q[0], y: q[1], got: false }; });
    Z.objs = []; Z.bolts = []; Z.orbs = []; Z.sp = 0; Z.boss = null; Z.wake = [];
    Z.x = 0; Z.y = laneAt(0); Z.vx = S.cur; Z.vy = 0; Z.inv = 60; Z.hurtT = 0; Z.atk = 0; Z.dashT = 0; Z.boost = 0; Z.kz = 0; Z.kzN = KZMAX; Z.kzT = 0; Z.spin = 0; Z.eddyT = 0;
    Z.gap = 520; Z.farT = 0; Z.raftY = Z.y; Z.saved = false; Z.rescueT = 0; Z.tipT = i === 0 ? 1300 : 0; Z.camX = -BX;
    keep = { drop: Z.drop, hits: Z.hits, cuts: Z.cuts, lines: Z.lines, miss: Z.miss, said: cp(Z.said) };
  }
  function startPlay(i, fromCk) {
    enterSec(i);
    G.state = 'shoot'; Z.state = 'play'; Z.scene = null; Z.fade = fromCk ? 1 : 0.6;
    if (SECS[i].arena) { setBoss(); Z.state = 'boss'; R.bgm('boss'); return; }
    R.bgm('seiryu'); banner(Z.S.name, Z.S.en, '#bff6ff', 170);
  }
  function go() { G.state = 'shoot'; Z.state = Z.boss && Z.boss.st !== 'down' ? 'boss' : 'play'; }

  // ================================================================ 舟
  function hurt(dmg, slow, why) {
    if (Z.inv > 0 || Z.state === 'over' || Z.state === 'goal') return false;
    dmg = R.Ease.dmg(dmg); if (!god) Z.hp -= dmg;
    Z.inv = 50; Z.hurtT = 16; Z.shake = 5; Z.vx *= slow === undefined ? 0.4 : slow; Z.hits++;
    if (G.stg) { G.stg.hurts = (G.stg.hurts || 0) + 1; G.stg.dmg = (G.stg.dmg || 0) + dmg; }
    R.snd('hurt'); R.Feel.hit(5, true); burst(Z.x + 8, Z.y, 12, FOAM, 1.6, 18); if (why) pop(Z.x, Z.y - 26, why, '#ff9ab0');
    if (Z.hp <= 0) {
      if (!Z.saved) { Z.saved = true; Z.hp = 45; Z.inv = 150; Z.rescueT = 110; R.snd('potion'); say('rescue', true); pop(Z.x, Z.y - 34, 'マンタの助け', '#b8ffd0', true); }      // 咲のマンタが、一度だけ引き上げる
      else { Z.hp = 0; Z.state = 'over'; Z.overT = 0; R.bgm(null); R.snd('boss_die'); }
    } else if (Z.hp < 40) say('hurt');
    return true;
  }
  function boatUpd() {
    var who = G.pl.who, P = ST[who], S = Z.S, cur = S.cur;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.atkCd > 0) Z.atkCd--; if (Z.dashCd > 0) Z.dashCd--; if (Z.swCd > 0) Z.swCd--; if (Z.bankCd > 0) Z.bankCd--; if (Z.rescueT > 0) Z.rescueT--;
    if (Z.kzN < KZMAX && ++Z.kzT >= 420) { Z.kzT = 0; Z.kzN++; }
    if (Z.kz > 0) Z.kz--;
    var mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0);
    if (I.hit.switch && Z.swCd <= 0 && Z.atk <= 0) { G.pl.who = other(who); who = G.pl.who; P = ST[who]; Z.swCd = 24; R.snd('switch'); burst(Z.x, Z.y - 12, 10, [who === 'kurenai' ? '#ff4fb0' : '#37e6ff', '#ffffff'], 1.4, 18); say(who === 'aoi' ? 'switchA' : 'switchK'); }
    if (I.hit.dash && Z.dashCd <= 0) { Z.dashT = 26; Z.dashCd = 84; Z.eddyT = 0; R.snd('dash'); burst(Z.x - 12, Z.y, 10, FOAM, 1.4, 16); }
    if (I.hit.attack && Z.atkCd <= 0) { Z.atkN = (Z.atkN + 1) % 2; Z.atk = P.len; Z.atkLen = P.len; Z.atkCd = P.cd; Z.hitDone = false; R.snd(who === 'kurenai' ? (Z.atkN ? 'slash_red2' : 'slash_red1') : (Z.atkN ? 'slash_blue2' : 'slash_blue1')); }
    if (I.hit.special || I.hit.shot) {
      if (Z.kz > 0) { /* かざしている間は、何もしない */ }
      else if (Z.kzN > 0) { Z.kzN--; Z.kz = 260; R.snd('hoshi_kazasu'); say('kazasu'); }
      else { R.snd('deny'); say('kzNone', true); }
    }
    // 流れ: 前へは 流れ ＋ こぐ／止める ＋ 落ちこみの勢い ＋ ひとこぎ。うずの中は、おそい
    var inEd = null; Z.C.eddies.forEach(function (e) { if (hyp(Z.x, Z.y, e.x, e.y) < e.r) inEd = e; });
    var tgt = cur + mx * (mx > 0 ? 0.9 : 0.85) + Z.boost + (Z.dashT > 0 ? 1.7 : 0);
    if (inStreak()) tgt += 0.45;
    if (inEd && Z.dashT <= 0) {
      tgt = Math.min(tgt, cur * 0.3 + (mx > 0 ? 0.35 : 0)); Z.eddyT++; Z.spin += 0.2;
      Z.vy += (inEd.y - Z.y) * 0.012; if (Z.eddyT === 1) { R.snd('splash'); say('eddyIn'); Z.miss++; }
      if (Z.t % 4 === 0) part(Z.x + Math.cos(Z.spin) * 10, Z.y + Math.sin(Z.spin) * 6, 0, 0, 14, '#ffffff', 1);
    } else { Z.eddyT = 0; Z.spin *= 0.9; }
    Z.vx += (tgt - Z.vx) * (tgt > Z.vx ? 0.05 : 0.07); if (Z.vx < 0.25) Z.vx = 0.25;
    if (Z.boost > 0) Z.boost *= 0.975; if (Z.boost < 0.02) Z.boost = 0;
    if (Z.dashT > 0) { Z.dashT--; if (Z.t % 2 === 0) part(Z.x - 14, Z.y + (rng() - 0.5) * 6, -0.6, 0, 14, '#ffffff', 2); }
    Z.vy += (my * P.vmax - Z.vy) * P.acc * (inEd && Z.dashT <= 0 ? 0.7 : 1);
    Z.x += Z.vx; Z.y += Z.vy;
    // 岸
    var t0 = topAt(Z.x) + 7, b0 = botAt(Z.x) - 6;
    if (Z.y < t0 || Z.y > b0) {
      Z.y = clamp(Z.y, t0, b0); Z.vy *= -0.3;
      if (Z.bankCd <= 0) { Z.bankCd = 36; Z.vx *= 0.75; R.snd('guard'); burst(Z.x, Z.y, 6, ['#c8c0b0', '#ffffff'], 1, 12); if (Z.inv <= 0 && !Z.boss) { hurt(4, 0.8, '岸'); Z.inv = 24; say('bank'); } }
    }
    // 中州
    Z.C.isles.forEach(function (q) { var dx = (Z.x - q.x) / (q.rx + 6), dy = (Z.y - q.y) / (q.ry + 6), d = dx * dx + dy * dy; if (d < 1) { Z.y += (dy >= 0 ? 1 : -1) * 2.2; Z.vy = (dy >= 0 ? 1 : -1) * 0.8; if (Z.bankCd <= 0) { Z.bankCd = 36; Z.vx *= 0.7; R.snd('guard'); if (hurt(4, 0.8, '中州')) Z.inv = 24; } } });
    if (Z.atk > 0) { Z.atk--; if (!Z.hitDone && Z.atk <= Z.atkLen - 4) { Z.hitDone = true; strike(); } }
    if (Z.t % 3 === 0) { Z.wake.push([Z.x - 12, Z.y, 20]); if (Z.wake.length > 26) Z.wake.shift(); }
    Z.wake.forEach(function (w) { w[2]--; });
  }
  function inStreak() { var L = Z.C.streaks, i; for (i = 0; i < L.length; i++) if (Z.x > L[i][0] && Z.x < L[i][1] && Math.abs(Z.y - L[i][2]) < 15) return true; return false; }
  // 斬る: 舟のへさきから前の、扇の中
  function strike() {
    var who = G.pl.who, P = ST[who], hx = Z.x + 6, hy = Z.y, n = 0;
    function inArc(x, y, r) { var d = hyp(hx, hy, x, y); if (d > P.reach + r) return false; return d < 9 + r || Math.abs(Math.atan2(y - hy, x - hx)) < P.arc; }
    Z.rocks.forEach(function (q) {
      if (!q.brk || q.broken || !inArc(q.x, q.y, q.r)) return;
      if (who !== 'kurenai') { R.snd('guard'); burst(q.x, q.y, 4, ['#d0c8c0'], 0.8, 10); say('rockAoi'); return; }
      q.hp--; q.hitT = 8; Z.shake = 3; R.snd('hit_heavy'); burst(q.x, q.y - 2, 10, ['#9a9088', '#d8d0c8', '#5a5458'], 1.6, 20); n++;
      if (q.hp <= 0) { q.broken = true; R.snd('explosion'); say('brkOK'); Z.cuts++; for (var k = 0; k < 3; k++) Z.drops.push({ x: q.x + 10 + k * 12, y: q.y + (k - 1) * 8, got: false, pull: true }); }
    });
    Z.objs.forEach(function (o) {
      if (o.dead || !inArc(o.x, o.y, o.k === 'log' ? 12 : 8)) return;
      n++;
      if (o.k === 'log') { o.hp -= P.dmg; o.hitT = 8; R.snd(who === 'kurenai' ? 'hit_heavy' : 'hit'); burst(o.x, o.y, 8, ['#8a6a44', '#c8a878', '#ffffff'], 1.4, 16); if (o.hp <= 0) { o.dead = true; Z.cuts++; pop(o.x, o.y - 16, '一刀！', '#ffe8a0'); } else say('logAoi'); }
      else if (o.k === 'barrel') { o.dead = true; Z.cuts++; R.snd('hit'); burst(o.x, o.y, 10, ['#8a6a44', '#ffe8a0', '#ffffff'], 1.4, 16); }
      else if (o.k === 'boat') { o.hp -= P.dmg; o.hitT = 10; R.snd(who === 'kurenai' ? 'hit_heavy' : 'hit'); burst(o.x, o.y - 6, 8, ['#ffffff', '#bfe4ff'], 1.4, 14); if (o.hp <= 0) sink(o); }
    });
    Z.bolts.forEach(function (b) { if (inArc(b.x, b.y, 5)) { b.dead = true; burst(b.x, b.y, 5, ['#fff4c0'], 1, 10); n++; } });
    Z.orbs.forEach(function (o) { if (!o.dead && inArc(o.x, o.y, 8)) { orbHit(o); n++; } });
    var B = Z.boss;
    if (B && B.st !== 'down' && B.st !== 'enter' && inArc(B.x - 14, B.y, 16)) {
      if (B.shield) { R.snd('guard'); burst(B.x - 16, B.y, 6, ['#ffe8a0', '#ffffff'], 1.2, 10); }
      else { var dmg = Math.round(P.dmg * (B.st === 'stag' ? 1.6 : 1)); B.hp -= dmg; B.flash = 8; B.hitN++; n++; R.snd(who === 'kurenai' ? 'hit_heavy' : 'hit'); burst(B.x - 12, B.y - 6, 8, ['#ffffff', '#ffd890'], 1.4, 14); pop(B.x, B.y - 30, String(dmg), '#ffffff'); }
    }
    if (n) { Z.shake = Math.max(Z.shake, 2); R.Feel.hit(who === 'kurenai' ? 4 : 2); }
  }
  function sink(o) { o.dead = true; Z.cuts++; R.snd('splash'); burst(o.x, o.y, 18, FOAM, 2, 22); say('boatOK'); for (var k = 0; k < 2; k++) Z.drops.push({ x: o.x + 16 + k * 14, y: o.y + (k ? 6 : -6), got: false, pull: true }); }
  function gain(d) {
    d.got = true; Z.drop++; Z.hp = Math.min(HPMAX, Z.hp + 2);
    R.snd('hoshi_rin3'); burst(d.x, d.y, 8, ['#ffffff', '#bff6ff', '#7af3ff'], 1.2, 18);
    Z.fx.push({ k: 'fly', x: d.x - Z.camX, y: d.y, t: 34, T: 34 });
    if (!Z.said.drop1) say('drop1');
  }

  // ================================================================ 川の仕掛け
  function courseUpd() {
    var C = Z.C, S = Z.S, who = G.pl.who, sp;
    // 先に見えてくるものを出す（流木・樽・運び手の小舟）
    while (Z.sp < C.spawns.length && C.spawns[Z.sp].x < Z.x + 420) {
      sp = C.spawns[Z.sp++];
      if (sp.k === 'log') Z.objs.push({ k: 'log', x: sp.x, y: sp.y, a: sp.a, hp: 22, v: S.cur * 0.55, hitT: 0, ph: rng() * 6 });
      else if (sp.k === 'barrel') Z.objs.push({ k: 'barrel', x: sp.x, y: sp.y, v: S.cur * 0.5, ph: rng() * 6 });
      else Z.objs.push({ k: 'boat', x: sp.x, y: sp.y, y0: sp.y, hp: 26, v: S.cur * 0.72, hitT: 0, fireT: 70 + (rng() * 40 | 0), ph: rng() * 6 });
    }
    // 知らせ（はじめて見えたとき）
    Z.rocks.forEach(function (q) { if (q.x > Z.x && q.x < Z.x + 300) { if (q.brk && !q.broken) say('brk'); else say('rock'); } });
    Z.chutes.forEach(function (c) { if (c.x > Z.x && c.x < Z.x + 330) say('chute'); });
    C.eddies.forEach(function (e) { if (e.x > Z.x && e.x < Z.x + 300) say('eddy'); });
    C.isles.forEach(function (e) { if (e.x > Z.x && e.x < Z.x + 380) say('isle'); });
    // 岩
    Z.rocks.forEach(function (q) {
      if (q.hitT > 0) q.hitT--;
      if (q.broken || Math.abs(q.x - Z.x) > 40) return;
      var d = hyp(Z.x + 4, Z.y, q.x, q.y);
      if (d < q.r + 7) { var a = Math.atan2(Z.y - q.y, Z.x + 4 - q.x); Z.y = q.y + Math.sin(a) * (q.r + 8); Z.x = Math.min(Z.x, q.x + Math.cos(a) * (q.r + 8) - 4 + (Math.cos(a) > 0 ? 8 : 0)); Z.vy = Math.sin(a) * 1.2; if (hurt(10, 0.35, '岩！')) R.snd('hit_heavy'); else Z.vx = Math.min(Z.vx, 0.8); }
    });
    // 落ちこみ
    Z.chutes.forEach(function (c) {
      if (c.done || Z.x < c.x) return; c.done = true;
      if (Math.abs(Z.y - c.y) < c.w / 2) { Z.boost = 1.25; Z.lines++; R.snd('whoosh'); burst(Z.x, Z.y, 16, FOAM, 2, 20); pop(Z.x, Z.y - 28, 'ナイスライン！', '#bff6ff', true); say('chuteOK'); }
      else { Z.miss++; R.snd('splash'); if (hurt(8, 0.5, '段の岩')) say('chuteNG'); burst(Z.x, Z.y, 14, FOAM, 2, 20); }
    });
    // 流れてくるもの
    Z.objs.forEach(function (o) {
      o.ph += 0.05; if (o.hitT > 0) o.hitT--;
      o.x += o.v * (o.hitT > 0 ? 0.3 : 1);
      if (o.k === 'log') {
        say('log'); var ca = Math.cos(o.a), sa = Math.sin(o.a), k;
        for (k = -1; k <= 1; k++) if (hyp(Z.x + 4, Z.y, o.x + ca * k * 11, o.y + sa * k * 11) < 12) { if (hurt(8, 0.4, '流木')) { o.dead = true; burst(o.x, o.y, 10, ['#8a6a44', '#c8a878'], 1.4, 16); } break; }
      } else if (o.k === 'barrel') {
        if (o.x < Z.x + 340) say('barrel');
        if (hyp(Z.x + 4, Z.y, o.x, o.y) < 13) { o.dead = true; R.snd('explosion'); Z.white = 0.35; burst(o.x, o.y, 16, ['#ffe8a0', '#ffffff', '#ff9a6a'], 2, 18); hurt(12, 0.45, '樽'); }
      } else if (o.k === 'boat') {
        if (o.x < Z.x + 340) say('boat');
        o.y = clamp(o.y0 + Math.sin(o.ph * 0.6) * 16, topAt(o.x) + 14, botAt(o.x) - 14);
        var dx = o.x - Z.x;
        if (dx > 40 && dx < 300 && --o.fireT <= 0) { o.fireT = 120; fire(o.x - 10, o.y - 6, Math.atan2(Z.y - o.y, Z.x + Z.vx * 30 - o.x), 1.6); }
        if (hyp(Z.x + 4, Z.y, o.x, o.y) < 16) { if (hurt(10, 0.4, '小舟')) sink(o); }
      }
      if (o.x < Z.x - 220) o.dead = true;
    });
    Z.objs = Z.objs.filter(function (o) { return !o.dead; });
    // しずく
    Z.drops.forEach(function (d) {
      if (d.got) return; var dd = hyp(Z.x, Z.y, d.x, d.y);
      if (d.pull && dd < 110) { d.x += (Z.x - d.x) * 0.1 + Z.vx; d.y += (Z.y - d.y) * 0.1; }
      if (dd < 14) gain(d);
    });
    // 荷の いかだ との間（画素）。いかだは、流れより少し速い。近づくと、いかだも少し急ぐ（150 より近くへは、寄れない）
    var raftV = S.cur + 0.32 + (Z.gap < 230 ? (230 - Z.gap) / 80 * 0.7 : 0);
    Z.gap = clamp(Z.gap + (raftV > Z.vx ? (raftV - Z.vx) * R.Ease.chase() : raftV - Z.vx), 150, 1300);      // 手助け（58_ease.js）: 荷に引きはなされる速さ
    Z.raftOn = Z.gap < 380; Z.raftY += (laneAt(Z.x + Z.gap) - Z.raftY) * 0.06;
    if (Z.raftOn) say('near');
    if (Z.gap > 820) { if (++Z.farT % 240 === 1) say('far', true); } else Z.farT = 0;
    if (Z.gap >= 1290 && !god) { Z.lost = true; Z.state = 'over'; Z.overT = 0; R.bgm(null); R.snd('deny'); }
    // 区間の終わり
    if (Z.x >= S.len) { Z.state = 'trans'; Z.trans = { t: 0, to: Z.sec + 1 }; R.snd('select'); }
  }
  function fire(x, y, a, v) { Z.bolts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0 }); R.snd('enemy_shot'); }
  function boltsUpd() {
    Z.bolts.forEach(function (b) {
      b.t++; b.x += b.vx + Z.S.cur * 0.5; b.y += b.vy;
      if (b.t > 240 || b.x < Z.x - 200 || b.y < topAt(b.x) || b.y > botAt(b.x)) b.dead = true;
      else if (hyp(b.x, b.y, Z.x + 2, Z.y - 2) < 9) { b.dead = true; if (hurt(8, 0.7, null)) { Z.white = 0.2; burst(b.x, b.y, 8, ['#ffffff', '#fff4c0'], 1.4, 12); } }
    });
    Z.bolts = Z.bolts.filter(function (b) { return !b.dead; });
  }
  function bottleUpd() {
    var B = Z.bottle, v = 0;
    if (Z.boss) { var o = null; Z.orbs.forEach(function (q) { if (q.real && !q.dead) o = q; }); if (o) v = Math.pow(clamp(1 - hyp(Z.x, Z.y, o.x, o.y) / 190, 0, 1), 1.1); else v = clamp(1 - (Z.boss.x - Z.x) / 320, 0.15, 0.8); }
    else v = clamp(1 - (Z.gap - 150) / 700, 0.08, 1);      // 荷に近いほど、強く光る
    B.v += (v - B.v) * 0.1;
    if (Z.boss && Z.orbs.length && --B.rinT <= 0) { R.snd(B.v > 0.72 ? 'hoshi_rin3' : B.v > 0.38 ? 'hoshi_rin2' : 'hoshi_rin1'); B.rinT = Math.round(70 - 58 * B.v); }
    if (!Z.said.first && Z.sec === 0 && Z.t > 60) say('first');
  }

  // ================================================================ 隊長の いかだ（塩入橋の手前。川は流れつづける）
  function setBoss() {
    Z.y = 146; Z.vx = Z.S.cur;
    Z.boss = { dx: 250, x: Z.x + 250, y: 146, ty: 146, hp: 320, max: 320, st: 'idle', stT: 0, n: 0, ph: 1, shield: false, flash: 0, hitN: 0, kick: 0, decoys: 0, tele: null };
    Z.objs = []; Z.bolts = []; Z.orbs = [];
  }
  function orbHit(o) {
    var B = Z.boss; o.dead = true;
    if (o.real) {
      Z.orbs.forEach(function (q) { if (!q.dead) { q.dead = true; burst(q.x, q.y, 6, ['#ffe8a0'], 1, 12); } });
      R.snd('hoshi_get'); say('realHit', true); Z.drop += 3; pop(o.x, o.y - 20, '光のしずく +3', '#bff6ff', true);
      if (B) { B.shield = false; B.st = 'stag'; B.stT = 0; B.flash = 10; }
    } else { R.snd('otori'); Z.white = 0.6; burst(o.x, o.y, 14, ['#ffffff', '#ffe8a0'], 2, 16); say('decoyHit'); Z.inv = 0; hurt(5, 0.6, null); }
  }
  function bossUpd() {
    var B = Z.boss; if (!B) return;
    B.stT++; if (B.flash > 0) B.flash--;
    var S = Z.S, adv = Z.vx - S.cur, fast = B.ph >= 2 ? 0.78 : 1, t0 = topAt(Z.x) + 20, b0 = botAt(Z.x) - 20;
    if (B.hp <= B.max * 0.5 && B.ph === 1) { B.ph = 2; say('ph2', true); B.st = 'decoy'; B.stT = 0; }
    if (B.hp <= 0 && B.st !== 'down') { B.hp = 0; B.st = 'down'; B.stT = 0; B.shield = false; Z.orbs = []; Z.bolts = []; Z.objs = []; Z.state = 'goal'; Z.goalT = 0; R.snd('boss_die'); R.bgm(null); Z.shake = 8; Z.white = 0.6; return; }
    // いかだ との間: こぐと近づく。打たれると、竿で川底を突いて はなれる
    var ret = B.st === 'stag' ? -0.5 : B.st === 'decoy' ? 0.9 : 0.34;
    B.dx += ret - adv + B.kick; B.kick *= 0.92; if (B.kick < 0.05) B.kick = 0;
    B.dx = clamp(B.dx, 30, B.st === 'decoy' ? 300 : 270);
    B.x = Z.x + B.dx; B.y += (B.ty - B.y) * 0.04;
    if (B.dx < 60) say('bossNear');
    if (B.hitN >= (B.st === 'stag' ? 6 : 3)) { B.hitN = 0; B.kick = 5.2; R.snd('whoosh'); burst(B.x - 20, B.y, 12, FOAM, 2, 18); if (B.st === 'stag') { B.st = 'idle'; B.stT = 0; } }
    // 樽の流れ
    Z.objs.forEach(function (o) { o.ph += 0.05; o.x += o.v; if (hyp(Z.x + 4, Z.y, o.x, o.y) < 13) { o.dead = true; R.snd('explosion'); Z.white = 0.3; burst(o.x, o.y, 16, ['#ffe8a0', '#ffffff', '#ff9a6a'], 2, 18); hurt(11, 0.5, '樽'); } if (o.x < Z.x - 200) o.dead = true; });
    Z.objs = Z.objs.filter(function (o) { return !o.dead; });
    switch (B.st) {
      case 'idle':
        if (B.stT % 90 === 1) B.ty = clamp(Z.y + (rng() - 0.5) * 70, t0, b0);
        if (B.dx < 52 && B.stT > 30) { B.st = 'sweep'; B.stT = 0; break; }
        if (B.stT > 100 * fast) { B.n++; B.stT = 0; B.st = B.n % 4 === 0 ? 'decoy' : B.n % 2 ? 'bolts' : 'barrels'; if (B.st === 'decoy' && B.ph < 2) B.st = 'bolts'; }
        break;
      case 'bolts':       // 灯の弾: ねらって 3 つ（後半は 5 つ）
        if (B.stT === 1) say('bossBolt');
        if (B.stT === 24 || B.stT === 52 || (B.ph >= 2 && B.stT === 80)) { var a = Math.atan2(Z.y - B.y, Z.x - B.x), w = B.ph >= 2 ? 2 : 1, i; for (i = -w; i <= w; i++) fire(B.x - 16, B.y - 6, a + i * 0.24, 2.0); }
        if (B.stT > (B.ph >= 2 ? 120 : 96)) { B.st = 'idle'; B.stT = 0; }
        break;
      case 'barrels':     // 樽流し: 川いっぱいに樽をならべる。すき間は 1 つ（線で知らせる）
        if (B.stT === 1) { B.tele = clamp(Z.y + (rng() < 0.5 ? -1 : 1) * (26 + rng() * 26), t0 + 6, b0 - 6); R.snd('select'); }
        if (B.stT === 46) { for (var y = topAt(B.x) + 14; y < botAt(B.x) - 8; y += 20) if (Math.abs(y - B.tele) > 24) Z.objs.push({ k: 'barrel', x: B.x - 26, y: y, v: S.cur * 0.3, ph: rng() * 6 }); R.snd('splash'); }
        if (B.stT > 120) { B.st = 'idle'; B.stT = 0; B.tele = null; }
        break;
      case 'sweep':       // 竿の薙ぎ払い: 輪で知らせてから
        if (B.stT === Math.ceil(34 * fast)) { R.snd('whoosh'); Z.shake = 3; if (hyp(B.x - 10, B.y, Z.x, Z.y) < 52) hurt(12, 0.5, null); burst(B.x - 14, B.y, 16, ['#ffe8a0', '#ffffff'], 2.2, 14); B.kick = 4.4; }
        if (B.stT > 34 * fast + 26) { B.st = 'idle'; B.stT = 0; B.hitN = 0; }
        break;
      case 'decoy': {     // 囮の灯: 灯を川に流し、光の幕の中へ。本物を斬れば、幕が消える
        if (B.stT === 1) {
          var N = 4, real = Math.floor(rng() * N), k2; B.shield = true; B.decoys++; Z.orbs = []; R.snd('drain'); say('decoy'); Z.bottle.rinT = 0;
          for (k2 = 0; k2 < N; k2++) Z.orbs.push({ dx: 90 + k2 * 44 + rng() * 14, x: 0, y: 0, ty: t0 + (b0 - t0) * ((k2 * 2 + 1 + (rng() - 0.5)) % N + 0.5) / N, real: k2 === real && B.decoys <= 2, ph: rng() * 6, dead: false });
        }
        Z.orbs.forEach(function (o) { o.ph += 0.05; o.dx += 0.25 - adv * 0.9; o.dx = clamp(o.dx, -40, 300); o.x = Z.x + o.dx; o.y += (o.ty + Math.sin(o.ph) * 6 - o.y) * (o.y ? 0.06 : 1); if (o.dx <= -38) o.dx = 240; });
        if (B.stT % 110 === 70) fire(B.x - 16, B.y - 6, Math.atan2(Z.y - B.y, Z.x - B.x), 1.9);
        var real2 = Z.orbs.some(function (o) { return o.real && !o.dead; });
        if (B.stT > (real2 ? 1000 : 420)) { Z.orbs.forEach(function (o) { if (!o.dead) burst(o.x, o.y, 5, ['#ffe8a0'], 1, 10); }); Z.orbs = []; B.shield = false; B.st = 'idle'; B.stT = 0; }
        break;
      }
      case 'stag': if (B.stT > 210) { B.st = 'idle'; B.stT = 0; B.hitN = 0; } break;
    }
  }

  // ================================================================ 区間のつなぎ・カメラ
  function bossStart() {
    setBoss(); Z.boss.st = 'enter'; Z.state = 'talk';
    var fin = function () { Z.boss.st = 'idle'; Z.boss.stT = 0; go(); R.bgm('boss'); banner('運び手の隊長', 'CAPTAIN OF THE LIGHT BEARERS', '#ffd890', 140); };
    R.bgm('seiryu');
    if (hasTalk('ogawa_boss')) R.beginTalk('ogawa_boss', { mid: true, onEnd: fin }); else fin();
  }
  function transUpd() {
    var T = Z.trans; T.t++; Z.x += Z.vx;
    if (T.t === 26) {
      enterSec(T.to); Z.trans = null; Z.fade = 1;
      if (Z.S.arena) { bossStart(); return; }
      var key = TALK_NEXT[T.to], fin = function () { go(); banner(Z.S.name, Z.S.en, '#bff6ff', 170); };
      if (key && hasTalk(key)) { Z.state = 'talk'; R.beginTalk(key, { mid: true, onEnd: fin }); } else { Z.state = 'play'; fin(); }
    }
  }
  function common() {
    Z.fx.forEach(function (p) { p.t--; if (!p.k) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.95; p.vy *= 0.95; } });
    Z.fx = Z.fx.filter(function (p) { return p.t > 0; });
    Z.pops.forEach(function (q) { q.t--; q.y -= 0.35; q.x += Z.state === 'play' || Z.state === 'boss' ? Z.vx : 0; }); Z.pops = Z.pops.filter(function (q) { return q.t > 0; });
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.03);
    if (Z.fade > 0 && !Z.trans) Z.fade = Math.max(0, Z.fade - 0.05);
    if (Z.trans) Z.fade = Math.min(1, Z.trans.t / 24);
    if (Z.tipT > 0) Z.tipT--;
    Z.camX = Z.x - BX;
    // 咲のマンタ（谷の上を飛ぶ。助けるときは、舟へ下りてくる）
    var M = Z.manta; M.ph += 0.04;
    var mx = Z.x + 70 + Math.sin(M.ph * 0.7) * 30, my = (Z.rescueT > 0 ? Z.y - 14 : topAt(Z.x + 70) - 4 + Math.sin(M.ph) * 5);
    if (Z.rescueT > 0) mx = Z.x + 4;
    M.x += (mx - M.x) * 0.08 + (Z.state === 'play' || Z.state === 'boss' || Z.state === 'trans' ? Z.vx : 0); M.y += (my - M.y) * 0.08;
  }
  function talkScene() {      // 会話の合図（65_talk.js の ev）
    var tk = G.talk, key = tk && tk.key;
    Z.sceneT++;
    if (key === 'ogawa') {
      Z.scene = 'falls';
      if (evDone(tk, 'manta') && !Z.ev.manta) { Z.ev.manta = Z.sceneT; R.snd('whoosh'); }
      if (evDone(tk, 'raft') && !Z.ev.raft) { Z.ev.raft = Z.sceneT; R.snd('splash'); }
      if (evDone(tk, 'glow') && !Z.ev.glow) { Z.ev.glow = Z.sceneT; R.snd('hoshi_get'); Z.bottle.v = 0.7; }
    } else if (key === 'ogawa_end') {
      if (evDone(tk, 'pass') && !Z.ev.pass) { Z.ev.pass = Z.sceneT; R.snd('whoosh'); }
      if (evDone(tk, 'kusu') && !Z.ev.kusu) { Z.ev.kusu = Z.sceneT; Z.scene = 'kusu'; Z.fade = 1; R.snd('select'); }
      if (evDone(tk, 'bottle') && !Z.ev.bottle) { Z.ev.bottle = Z.sceneT; R.snd('musubi'); Z.bottle.v = 1; }
      if (!Z.ev.kusu) { Z.x += Z.S.cur * 0.5; if (Z.boss) { Z.boss.dx += 0.6; Z.boss.x = Z.x + Z.boss.dx; } }      // 川は流れつづける。いかだ は、はなれていく
    } else if (Z.state !== 'ready') { Z.x += 0.4; }      // 途中の会話の間も、ゆっくり流される
  }

  // ================================================================ 1 コマ
  function step() {
    Z.t++;
    common();
    if (Z.state === 'trans') { transUpd(); return; }
    if (Z.state === 'over') { if (++Z.overT === 70) { G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } return; }
    if (Z.state === 'goal') {
      Z.goalT++; Z.x += Z.vx; Z.vx += (Z.S.cur * 0.5 - Z.vx) * 0.05; if (Z.boss) Z.boss.x = Z.x + Z.boss.dx;
      if (Z.goalT === 70) {
        Z.state = 'talk';
        var fin = function () { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; Z.state = 'done'; };
        if (hasTalk('ogawa_end')) { R.bgm('misaki'); R.beginTalk('ogawa_end', { mid: true, onEnd: fin }); } else fin();
      }
      return;
    }
    if (Z.state !== 'play' && Z.state !== 'boss') return;
    boatUpd(); if (Z.state === 'over') return;
    if (Z.state === 'play') courseUpd(); else bossUpd();
    if (Z.state === 'over') return;
    boltsUpd(); bottleUpd();
  }

  // ================================================================ 入口
  R.Ogawa = {
    ckText: 'ENTER でこの区間の はじめから',
    pad: 'ogawa',      // タッチ: 十字（▲ つき）・斬る・かざす・ひとこぎ・交代（90_main.js・template.html の #touch.ogawa）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'ogawa'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      var fromCk = !!fromCheckpoint;
      rng = seedN === null ? Math.random : R.rng(seedN);
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      Z = newZ();
      if (fromCk && keep) { Z.drop = keep.drop; Z.hits = keep.hits; Z.cuts = keep.cuts; Z.lines = keep.lines; Z.miss = keep.miss; Z.said = cp(keep.said); }
      G.state = 'shoot'; G.stateT = 0;
      if (fromCk) { startPlay(ckpt, true); return; }
      enterSec(0);
      if (talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.scene = 'falls'; R.bgm('misaki'); R.beginTalk(talkKey, { mid: true, onEnd: function () { startPlay(0, false); } }); }
      else startPlay(0, false);
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && Z.state !== 'trans') { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z && (Z.state === 'play' || Z.state === 'boss')) { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; Z.atk = 0; Z.dashT = 0; Z.kz = 0; Z.hurtT = 0; Z.spin = 0; common(); talkScene(); },
    draw: function (F, SCALE) { if (Z && R.OgawaDraw) R.OgawaDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.OgawaDraw) R.OgawaDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, h = s.hurts || 0, d = Z ? Z.drop : 0, ln = Z ? Z.lines : 0, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      var tp = sec <= 172 ? 3 : sec <= 200 ? 2 : sec <= 240 ? 1 : 0, dp = d >= TOTAL * 0.8 ? 3 : d >= TOTAL * 0.6 ? 2 : d >= TOTAL * 0.4 ? 1 : 0, lp = ln >= 20 ? 3 : ln >= 14 ? 2 : ln >= 8 ? 1 : 0;
      var hp = Math.max(0, (h <= 4 ? 3 : h <= 10 ? 2 : h <= 18 ? 1 : 0) - (s.retry || 0)), total = tp + dp + lp + hp;
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['光のしずく', d + ' / ' + TOTAL, dp], ['ナイスライン', ln + ' 回', lp], ['舟をぶつけた', h + ' 回' + (s.retry ? '（やり直し ' + s.retry + '）' : ''), hp]],
        total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 絵（88_ogawa_draw.js）と確認用
    core: { z: function () { return Z; }, SECS: SECS, SAY: SAY, TOTAL: TOTAL, HPMAX: HPMAX, KZMAX: KZMAX, W: W, H: H, STEP: STEP, BX: BX, ST: ST,
      topAt: function (x) { return topAt(x); }, botAt: function (x) { return botAt(x); }, laneAt: function (x) { return laneAt(x); }, build: build },
    state: function () {
      if (!Z) return null;
      return { t: Z.t, state: Z.state, sec: Z.sec, ckpt: ckpt, x: Math.round(Z.x), y: Math.round(Z.y), vx: +Z.vx.toFixed(2), who: G.pl.who, hp: Z.hp, gap: Math.round(Z.gap), drop: Z.drop, hits: Z.hits, cuts: Z.cuts, lines: Z.lines, miss: Z.miss,
        saved: Z.saved, kzN: Z.kzN, objs: Z.objs.length, boss: Z.boss ? Z.boss.st + ':' + Z.boss.hp + ':' + Math.round(Z.boss.dx) + (Z.boss.shield ? ':shield' : '') : '', orbs: Z.orbs.filter(function (o) { return !o.dead; }).length,
        scene: Z.scene || '', lost: Z.lost, speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', paused: Z.paused };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: function (v) { god = !!v; },
      hurt: function (n) { if (Z) { Z.inv = 0; hurt(n, 1); } },
      sec: function (i) { if (Z) { Z.state = 'play'; startPlay(i, false); } },
      warp: function (x) { if (Z) Z.x = x; },
      boss: function (hp) { if (Z && Z.boss) Z.boss.hp = hp; },
      hp: function (v) { if (Z) Z.hp = v; }
    }
  };

  // ステージの登録（STAGES[24]）。第5章のマップの 2 つめのマス（62_map.js の CH[4].stages[1]）
  R.STAGES.push({
    id: 'ogawa', ch: 5, shooter: 'ogawa', title: '第2話　雄川の滝　光を追う急流', sub: 'STAGE 2  -  OGAWA FALLS : RAPIDS AFTER THE LIGHT', bgm: 'seiryu', len: 480,
    talk: 'ogawa', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
