// 第4章 第4話「赤崎鍾乳洞　島の水を守れ」: タワーディフェンス（2026-12-13）。R.TDef（S.shooter === 'tdef'）。
//   ユーザーの依頼（原文）:「第4章の第4ステージを、土地にちなんだストーリー展開にし、今まで使用していないジャンルのゲームにしてほしい。必要な部分については質問せよ」
//   ユーザーの答え（2026-12-13）: ジャンル = タワーディフェンス（紅と蒼は自分で走って斬り、仲間の道具を持ち場に置いて強くしていく）／
//     話の軸 = 島の水を守る・十五夜踊りの雨乞い・鍾乳石の名所・1965 年の発見 ／ 出る人 = 中橋姉妹と大倉 咲（与論島の子・たまりんは出さない）／
//     山場 = 根の本体と決着 ／ 長さ = 3 面＋根の本体 ／ 守りきれなかったら、その面の初めから ／
//     置くもの = 仲間の道具 3 種（ひまりの撮影機・レオナの結界柱・咲のコウモリ。3 段階まで強くできる）。姉妹と咲は水脈のそばで見守り、回数つきの技で助ける。
//   使った事実（調べて確かめたもの）: 与論島は隆起サンゴ礁の島で、鍾乳洞は地下水が石灰岩をとかしてできた ／ 赤崎鍾乳洞の入口は窪地（ドリーネ）の底 ／
//     本洞 120m・北支洞 130m・南支洞 20m ／ 1965 年に大学の探検部の学生が見つけて調べたのが始まり ／ 「幸福の門」「剣の間」という名前の鍾乳石がある ／
//     城跡の地主神社の与論十五夜踊りは、雨乞いの踊りから始まる。
//   ここから下の細部（洞の形・水脈の口・魔物の種類と数・道具の数字・根の本体の動き・会話・絵）は、私（Claude）の解釈。
//     「幸福の門」「剣の間」が洞のどこにあるかは確かめられなかったので、面の名前に借りただけで、場所は書いていない。帝国が掘った奥の道は作り話。
//
//   決まり:
//     ・魔物は、根の穴から出て、道にそって「水脈の口」（青く光る水）へ歩く。届くと、水の清らかさが減る。0 になると、その面を初めからやり直し。
//     ・紅と蒼は洞の中を自由に歩く。J で斬る。光る足場の上で K = 道具を置く・強くする・しまう（選んでいる間は、時間が止まる）。
//     ・魔物を倒すと「しずく」が手に入る。鍾乳石から落ちる光るしずくも、ふれると拾える。しずくで道具を置く。
//     ・波と波のあいだは準備の時間。Space で、すぐ次の波を呼べる（残りの秒数ぶん、しずくがもらえる）。
//     ・U = ひまりの大フラッシュ（魔物を全部しばらく止める。面ごとの回数）。レオナの結界 = 水脈に届いた魔物を、面ごとの回数だけ自動で止める。
//     ・水脈のそばにいると、咲が手当てをしてくれる（少しずつ回復）。
//     ・紅 = 大振りで、まとめて斬る。蒼 = 走るのが速く、斬るのも速い。
//     ・第 4 面は「根の本体」。道具を根でしばってくる（J で斬ってほどく）。最後の波で、本体そのものが道を進んでくる。
//   絵: 洞の地形は、道と足場からの距離で作る（build）。背景は 480x270 の 1 枚、その上に魔物と道具。紅と蒼・姉妹・咲は細かい層。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, HS = 0.4, SPRING = 20;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', himari: '#ff9ac8', leona: '#9aa8ff' };
  var NM = { kurenai: '紅', aoi: '蒼', saki: '大倉', himari: 'ひまり', leona: 'レオナ' };
  var ST = { kurenai: { spd: 1.2, rng: 25, arc: 1.15, dmg: 10, cd: 28, anim: 12, max: 9, cut: 2 }, aoi: { spd: 1.6, rng: 21, arc: 0.95, dmg: 4.5, cd: 12, anim: 8, max: 2, cut: 1 } };
  // 置く道具。cost[0] = 置く、cost[1]・cost[2] = 強くする。数字は 3 段階ぶん
  var TW = {
    cam: { name: 'ひまりの撮影機', col: '#ff9ac8', cost: [30, 35, 50], range: [46, 54, 62], cd: [150, 130, 110], dmg: [2, 4, 6], slow: [0.5, 0.5, 0.4], slowT: [90, 110, 130], desc: ['フラッシュで、まわりの魔物を', 'まとめて おそくする'] },
    pil: { name: 'レオナの結界柱', col: '#9aa8ff', cost: [40, 45, 65], range: [58, 64, 72], cd: [50, 44, 38], dmg: [6, 10, 16], pierce: [0, 1, 9], desc: ['光の弾で、先頭の魔物を撃つ', '強くすると 固い殻もつらぬく'] },
    bat: { name: '咲のコウモリ', col: '#7ad8ff', cost: [25, 30, 45], range: [48, 52, 58], cd: [16, 14, 12], dmg: [1.5, 2.5, 3.5], n: [1, 1, 2], desc: ['速くて軽い 連続攻撃', '固い殻は にがて'] }
  };
  var ORDER = ['cam', 'pil', 'bat'];
  // 魔物。spd = 1 コマに進む長さ、rew = しずく、leak = 水脈に届いたときに減る清らかさ、armor = 1 発ごとに引かれる数、swipe = 近くの主人公をなぐる
  var EN = {
    drop: { hp: 10, spd: 0.34, rew: 3, leak: 1, r: 5 },
    wing: { hp: 7, spd: 0.6, rew: 3, leak: 1, r: 5 },
    shell: { hp: 44, spd: 0.2, rew: 8, leak: 2, r: 7, armor: 2, swipe: { rng: 16, wind: 40, dmg: 8, cd: 150 } },
    spore: { hp: 20, spd: 0.3, rew: 4, leak: 1, r: 6, split: 2 },
    mini: { hp: 5, spd: 0.5, rew: 1, leak: 1, r: 3 },
    root: { hp: 110, spd: 0.17, rew: 15, leak: 4, r: 9, armor: 1, swipe: { rng: 24, wind: 50, dmg: 12, cd: 170 }, bind: 420 },
    boss: { hp: 1500, spd: 0.085, rew: 0, leak: 99, r: 16, armor: 2, swipe: { rng: 34, wind: 60, dmg: 16, cd: 200 }, bind: 340, slowRes: 0.5 }
  };
  // 4 つの面。paths = 魔物の道（どれも水脈の口で終わる）、spots = 道具を置ける足場、waves = 波ごとの [始まるコマ, 種類, 数, 間隔, 道]
  var LV = [
    { name: '洞の口', sub: '窪地（ドリーネ）の底', start: 80, hpK: 1.6, flash: 1, barrier: 2, prep0: 1500,
      paths: [[[36, 150], [110, 150], [110, 92], [200, 92], [200, 190], [300, 190], [300, 122], [392, 122], [424, 160]]],
      spring: [428, 166], spots: [[78, 174], [133, 120], [160, 68], [223, 140], [250, 214], [277, 156], [346, 98], [352, 148]],
      waves: [
        [[0, 'drop', 6, 80, 0]],
        [[0, 'drop', 7, 60, 0], [360, 'wing', 4, 45, 0]],
        [[0, 'drop', 6, 50, 0], [180, 'shell', 2, 200, 0], [520, 'wing', 5, 36, 0]],
        [[0, 'spore', 3, 110, 0], [150, 'drop', 10, 42, 0], [560, 'shell', 3, 130, 0], [700, 'wing', 4, 40, 0]]
      ] },
    { name: '幸福の門', sub: '二本の石の柱', start: 110, hpK: 2.2, flash: 2, barrier: 2, prep0: 1100,
      paths: [[[30, 84], [108, 84], [150, 122], [208, 140], [272, 140], [302, 100], [362, 100], [384, 150], [346, 196], [404, 212]],
        [[40, 230], [118, 214], [168, 182], [208, 140], [272, 140], [302, 100], [362, 100], [384, 150], [346, 196], [404, 212]]],
      spring: [420, 214], spots: [[72, 108], [146, 92], [88, 196], [150, 224], [172, 148], [240, 116], [240, 164], [330, 124], [332, 76], [406, 160], [334, 168]],
      waves: [
        [[0, 'drop', 6, 70, 0], [200, 'drop', 6, 70, 1]],
        [[0, 'wing', 6, 40, 0], [120, 'drop', 8, 55, 1], [500, 'shell', 2, 160, 0]],
        [[0, 'spore', 4, 90, 1], [100, 'drop', 10, 45, 0], [520, 'wing', 6, 34, 1]],
        [[0, 'shell', 3, 120, 0], [60, 'shell', 3, 120, 1], [300, 'drop', 12, 36, 0], [420, 'wing', 6, 34, 1]],
        [[0, 'root', 1, 0, 0], [120, 'spore', 5, 80, 1], [200, 'drop', 12, 36, 0], [640, 'wing', 8, 30, 1], [760, 'shell', 3, 100, 0]]
      ] },
    { name: '剣の間', sub: '剣のような鍾乳石', start: 130, hpK: 2.8, flash: 2, barrier: 2, prep0: 1100,
      paths: [[[30, 140], [88, 140], [128, 84], [228, 72], [288, 108], [322, 140], [380, 140], [408, 178]],
        [[30, 140], [88, 140], [128, 202], [228, 214], [288, 176], [322, 140], [380, 140], [408, 178]]],
      spring: [424, 192], spots: [[58, 116], [58, 164], [170, 104], [170, 182], [180, 48], [236, 104], [236, 180], [286, 142], [350, 116], [352, 166]],
      waves: [
        [[0, 'drop', 8, 60, 0], [240, 'drop', 8, 60, 1]],
        [[0, 'wing', 8, 34, 1], [200, 'shell', 3, 130, 0], [420, 'drop', 8, 44, 1]],
        [[0, 'spore', 5, 80, 0], [60, 'spore', 5, 80, 1], [520, 'wing', 8, 30, 0]],
        [[0, 'root', 1, 0, 1], [100, 'drop', 14, 34, 0], [300, 'shell', 4, 100, 1], [640, 'wing', 8, 30, 0]],
        [[0, 'root', 1, 0, 0], [40, 'root', 1, 0, 1], [160, 'spore', 6, 70, 0], [200, 'drop', 14, 32, 1], [680, 'shell', 4, 90, 0], [760, 'wing', 10, 28, 1]]
      ] },
    { name: '根の間', sub: '帝国が掘った、奥の道', start: 170, hpK: 3.4, flash: 3, barrier: 3, prep0: 1200, boss: true,
      paths: [[[92, 140], [150, 140], [150, 82], [240, 82], [240, 200], [330, 200], [330, 132], [398, 132], [424, 160]],
        [[84, 186], [150, 226], [240, 200], [330, 200], [330, 132], [398, 132], [424, 160]]],
      spring: [430, 168], spots: [[128, 116], [176, 110], [196, 58], [216, 140], [264, 140], [196, 190], [284, 224], [306, 166], [354, 166], [364, 108]],
      rooms: [[54, 140, 42], [76, 186, 16]],
      waves: [
        [[0, 'drop', 10, 50, 0], [200, 'wing', 6, 36, 1]],
        [[0, 'shell', 3, 120, 0], [100, 'spore', 5, 80, 1], [520, 'drop', 10, 36, 0]],
        [[0, 'root', 1, 0, 0], [120, 'wing', 10, 28, 1], [300, 'drop', 12, 34, 0], [700, 'shell', 3, 100, 1]],
        [[0, 'root', 1, 0, 1], [60, 'spore', 6, 70, 0], [240, 'shell', 4, 90, 0], [500, 'drop', 14, 30, 1], [800, 'wing', 10, 26, 0]],
        [[0, 'boss', 1, 0, 0], [200, 'drop', 10, 60, 1], [700, 'wing', 8, 40, 1], [1300, 'spore', 5, 90, 1], [2000, 'shell', 3, 140, 1], [2700, 'drop', 12, 50, 1], [3600, 'wing', 10, 40, 1], [4600, 'spore', 6, 80, 1]]
      ] }
  ];
  var TH = [      // 面ごとの岩の色（床・岩）
    { fl: [116, 112, 118], rk: [28, 30, 46] }, { fl: [124, 114, 104], rk: [34, 30, 40] }, { fl: [100, 110, 128], rk: [22, 28, 48] }, { fl: [106, 92, 120], rk: [30, 18, 46] }
  ];
  var Z = null, ckpt = 0, keep = null, seedN = null, rng = Math.random, MAPS = [], BGS = [];
  var cvLo = null, gLo = null, cvHi = null, gHi = null, cvDk = null, gDk = null, himImg = null, leoImg = null, sakiImg = null, ICON = {}, TICON = {};

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function mk(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function dist(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }

  // ================================================================ 洞の形（道と足場からの距離）
  function mkPath(pts) { var L = [0], i; for (i = 1; i < pts.length; i++) L.push(L[i - 1] + dist(pts[i][0], pts[i][1], pts[i - 1][0], pts[i - 1][1])); return { p: pts, L: L, len: L[L.length - 1] }; }
  function at(P, d) {
    var p = P.p, L = P.L, k, u;
    d = clamp(d, 0, P.len);
    for (k = 1; k < p.length; k++) if (d <= L[k]) { u = (d - L[k - 1]) / ((L[k] - L[k - 1]) || 1); return [p[k - 1][0] + (p[k][0] - p[k - 1][0]) * u, p[k - 1][1] + (p[k][1] - p[k - 1][1]) * u]; }
    return [p[p.length - 1][0], p[p.length - 1][1]];
  }
  function segPt(px, py, ax, ay, bx, by) { var vx = bx - ax, vy = by - ay, c = vx * vx + vy * vy, t = c ? clamp(((px - ax) * vx + (py - ay) * vy) / c, 0, 1) : 0; return [ax + vx * t, ay + vy * t]; }
  function build(l) {
    if (MAPS[l]) return MAPS[l];
    var L = LV[l], M = { paths: L.paths.map(mkPath), df: new Float32Array(W * H) }, segs = [], circ = [], x, y, i, k, v, d, s, q, bd, best;
    L.paths.forEach(function (pp) { for (k = 1; k < pp.length; k++) segs.push([pp[k - 1][0], pp[k - 1][1], pp[k][0], pp[k][1], 13]); circ.push([pp[0][0], pp[0][1], 16]); });
    L.spots.forEach(function (sp) {      // 足場と、いちばん近い道をつなぐ
      bd = 1e9; best = null;
      L.paths.forEach(function (pp) { for (k = 1; k < pp.length; k++) { q = segPt(sp[0], sp[1], pp[k - 1][0], pp[k - 1][1], pp[k][0], pp[k][1]); d = dist(sp[0], sp[1], q[0], q[1]); if (d < bd) { bd = d; best = q; } } });
      circ.push([sp[0], sp[1], 11]); segs.push([sp[0], sp[1], best[0], best[1], 7]);
    });
    circ.push([L.spring[0], L.spring[1], 38]); (L.rooms || []).forEach(function (c) { circ.push(c); });
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      v = 99;
      for (i = 0; i < segs.length; i++) { s = segs[i]; q = segPt(x, y, s[0], s[1], s[2], s[3]); d = dist(x, y, q[0], q[1]) - s[4]; if (d < v) v = d; }
      for (i = 0; i < circ.length; i++) { s = circ[i]; d = dist(x, y, s[0], s[1]) - s[2]; if (d < v) v = d; }
      M.df[y * W + x] = v;
    }
    for (k = 0; k < 2; k++) {      // うすい岩の壁（道と足場が すれすれの所）は、通れるように ならす
      s = M.df.slice();
      for (y = 12; y < H - 8; y++) for (x = 9; x < W - 9; x++) {
        i = y * W + x; if (s[i] < -2) continue;
        if ((open3(s, x, y, -1, 0) && open3(s, x, y, 1, 0)) || (open3(s, x, y, 0, -1) && open3(s, x, y, 0, 1)) || (open3(s, x, y, -1, -1) && open3(s, x, y, 1, 1)) || (open3(s, x, y, -1, 1) && open3(s, x, y, 1, -1))) M.df[i] = -2.6;
      }
    }
    MAPS[l] = M; return M;
  }
  function open3(s, x, y, dx, dy) { for (var d = 1; d <= 3; d++) if (s[(y + dy * d) * W + x + dx * d] < -2) return true; return false; }
  function free(x, y) { return x >= 5 && y >= 8 && x < W - 5 && y < H - 4 && Z.M.df[(y | 0) * W + (x | 0)] < -2; }

  // ================================================================ 状態
  function newZ() {
    var K = (ckpt && keep) || null;
    return {
      t: 0, idleT: 0, state: 'ready', seq: 0, lv: 0, M: null, lvT: 0, phase: 'prep', prepT: 0, wave: 0, waveT: 0, groups: null,
      px: 0, py: 0, dx: 1, dy: 0, face: -1, walkA: 0, moving: false, atk: 0, atkCd: 0, atkA: 0, inv: 0, hurtT: 0, swT: 0, overT: 0, overA: 0, healT: 0,
      part: { px: 0, py: 0, face: -1, moving: false }, trail: [],
      drops: 0, spring: SPRING, flashN: 0, barrier: 0, spots: [], ens: [], items: [], dripT: 0, menu: null, lastPick: 1, boss: null,
      miss: K ? K.miss : 0, hits: K ? K.hits : 0, helps: K ? K.helps : 0, kills: K ? K.kills : 0, leaks: K ? K.leaks : 0,
      him: { x: 0, y: 0, tx: 0, mode: 'post', pose: null, t: 0, face: -1 }, leo: { x: 0, y: 0, tx: 0, mode: 'post', pose: null, t: 0, face: -1 }, saki: { x: 0, y: 0, t: 0 },
      fx: [], pops: [], rings: [], beams: [], shake: 0, flash: 0, white: 0, fade: 0, fadeTo: 0, pre: false, banner: null, speech: null, speechCd: 0, sq: [], paused: false, tut: {}, sndT: {}, cleanA: 0, sealA: 0
    };
  }
  function save(l) { ckpt = l; keep = { miss: Z.miss, hits: Z.hits, helps: Z.helps, kills: Z.kills, leaks: Z.leaks }; }
  function setLevel(l) {
    var L = LV[l], M = build(l), sx = L.spring[0], sy = L.spring[1];
    Z.lv = l; Z.M = M; Z.lvT = 0; Z.phase = 'prep'; Z.prepT = L.prep0; Z.wave = 0; Z.waveT = 0; Z.groups = null;
    Z.px = sx - 30; Z.py = sy + 2; Z.dx = -1; Z.dy = 0; Z.face = -1; Z.atk = 0; Z.atkCd = 0; Z.inv = 0; Z.hurtT = 0;
    Z.part = { px: sx - 20, py: sy + 14, face: -1, moving: false }; Z.trail = [];
    Z.drops = L.start; Z.spring = SPRING; Z.flashN = L.flash; Z.barrier = L.barrier;
    Z.spots = L.spots.map(function (s, i) { return { i: i, x: s[0], y: s[1], tw: null }; });
    Z.ens = []; Z.items = []; Z.dripT = 240; Z.menu = null; Z.beams = []; Z.sq = []; Z.cleanA = 0; Z.sealA = 0;
    Z.him.x = Z.him.tx = sx - 16; Z.him.y = sy + 24; Z.leo.x = Z.leo.tx = sx + 22; Z.leo.y = sy + 5; Z.saki.x = sx + 10; Z.saki.y = sy + 30;
    Z.boss = L.boss ? { x: 54, y: 140, a: 1, shown: true, t: 0, next: 520, act: null, actT: 0, tgt: null, walk: false, ent: null, dead: false, deadT: 0 } : null;
    paintBg(l);
  }
  function alive() { var n = 0, i; for (i = 0; i < Z.ens.length; i++) if (!Z.ens[i].dead) n++; return n; }

  // ================================================================ 文字・音・効果
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: typeof text === 'string' ? [text] : text, t: dur || 170 }; Z.speechCd = (dur || 170) + 30; var n = who === 'himari' ? Z.him : who === 'leona' ? Z.leo : null; if (n && !n.pose) { n.pose = 'talk'; n.t = dur || 170; } }
  function once(key, who, text, dur) { if (Z.tut[key]) return false; Z.tut[key] = 1; say(who, text, dur, true); return true; }
  function queue(who, text, dur) { Z.sq.push([who, text, dur]); }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 56, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#bfe4ff', t: t || 130, T: t || 130 }; }
  function spark(x, y, n, cols, sp, grav) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: grav || 0, t: 16 + (rng() * 12 | 0), c: cols[i % cols.length] }); } }
  function ring(x, y, c, r) { Z.rings.push({ x: x, y: y, t: 0, c: c || '#bfe4ff', r: r || 24 }); }
  function snd(name, gap) { if (gap) { if (Z.sndT[name] && Z.t - Z.sndT[name] < gap) return; Z.sndT[name] = Z.t; } R.snd(name); }      // gap = 同じ音を続けて鳴らさないコマ数
  function stageBgm() { R.bgm(Z && Z.boss && Z.boss.shown ? 'boss' : ((G.S && G.S.bgm) || 'moon')); }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return i < tk.i || tk.inT >= 30; return false; }
  function pose(n, p, t) { n.pose = p; n.t = t; }
  function intro(l, again) {      // 面の始めのひとこと（やり直しのときは短く）
    if (again) { queue(l % 2 ? 'leona' : 'himari', l % 2 ? '置き方を変えてみて。魔物が長く通る所が、ねらい目よ。' : 'もう一度です。道の曲がり角に置くと、長く届きますよ。', 190); return; }
    pose(Z.leo, 'device', 110);
    if (l === 0) { queue('leona', '光っている足場の上で K。道具を置けるわ。'); queue('himari', '魔物は J で斬れます。倒すと、しずくが手に入ります。'); queue('saki', '準備ができたら、Space で波を呼んでくださいね。'); }
    else if (l === 1) { queue('himari', '二本の石の柱……「幸福の門」と呼ばれる鍾乳石です。'); queue('leona', '根の穴が 2 つ。道が合わさる所を、固めて。'); }
    else if (l === 2) { queue('himari', '天井から、剣のような鍾乳石が……「剣の間」ですね。'); queue('leona', '道が上と下に分かれるわ。また合わさる所が、かなめよ。'); }
    else { queue('leona', '本体が、根で道具をしばってくる。しばられたら、J で斬って！'); queue('saki', '水脈のそばに来れば、すぐ手当てしますから。'); }
  }

  // ================================================================ 魔物
  function spawn(type, pi, d0) {
    var D = EN[type], P = Z.M.paths[pi], hp = Math.round(D.hp * (type === 'boss' ? 1 : LV[Z.lv].hpK)), q = at(P, d0 || 0);
    var e = { type: type, D: D, P: P, d: d0 || 0, hp: hp, max: hp, slowT: 0, slowK: 1, freeze: 0, flash: 0, wind: 0, swCd: 70, bindT: D.bind ? Math.round(D.bind * 0.6) : 0, x: q[0], y: q[1], ox: (rng() - 0.5) * 7, oy: (rng() - 0.5) * 7, t: 0, ph: rng() * 6, dead: false, gone: false, deadT: 0 };
    if (type === 'boss') { e.ox = e.oy = 0; }
    Z.ens.push(e); return e;
  }
  function dmgE(e, dmg, pierce) {
    if (e.dead) return;
    var ar = Math.max(0, (e.D.armor || 0) - (pierce || 0)), d = Math.max(dmg * 0.25, dmg - ar);
    e.hp -= d; e.flash = 5;
    if (e.hp <= 0) kill(e);
  }
  function kill(e) {
    var D = e.D, i, m;
    e.dead = true; e.deadT = 0; Z.kills++;
    if (D.rew) { Z.drops += D.rew; pop(e.x, e.y - 14, '+' + D.rew, '#9fe9ff'); }
    spark(e.x, e.y - 5, e.type === 'boss' ? 40 : 7, ['#c070ff', '#ffffff', '#7a3ad0'], e.type === 'boss' ? 3 : 1.6);
    snd(e.type === 'root' ? 'explosion' : 'enemy_die', 5);
    if (D.split) for (i = 0; i < D.split; i++) { m = spawn('mini', Z.M.paths.indexOf(e.P), Math.max(0, e.d - 3 - i * 7)); m.ox = e.ox + (i ? 4 : -4); }
    if (e.type === 'boss') bossDown();
  }
  function leak(e) {
    var L = LV[Z.lv], sx = L.spring[0], sy = L.spring[1];
    e.dead = true; e.gone = true;
    if (e.type === 'boss') { fail(true); return; }
    if (Z.barrier > 0) {      // レオナの結界: 面ごとの回数だけ、自動で止める
      Z.barrier--; Z.helps++; pose(Z.leo, 'support', 70); R.snd('guard'); Z.white = 0.2; ring(sx, sy, '#7ab8ff', 30); spark(e.x, e.y - 4, 14, ['#7ab8ff', '#ffffff', '#bfe4ff'], 2);
      pop(sx, sy - 22, '結界！', '#bfe4ff', true);
      say('leona', Z.barrier > 0 ? '危ない！　……結界、間に合ったわ。' : '危ないっ！　……今ので、結界は最後よ。', 170, true);
      return;
    }
    Z.spring -= e.D.leak; Z.leaks++; Z.shake = 6; Z.flash = 0.2; R.snd('hurt'); spark(sx, sy - 2, 12, ['#c070ff', '#7a3ad0', '#2a0f4a'], 1.8);
    pop(sx, sy - 22, '水がにごる！ -' + e.D.leak, '#ff8ad0', true);
    if (Z.spring <= 0) { Z.spring = 0; fail(false); return; }
    if (Z.spring <= 8) once('low' + Z.lv, 'himari', '水が、にごってきています……！　これ以上は、通さないで！', 190);
    else once('leak', 'saki', '魔物が水脈に……！　道具を増やすか、強くしましょう。', 190);
  }
  function fail(byBoss) {
    Z.state = 'fail'; Z.seq = 0; Z.miss++; Z.menu = null; Z.shake = 9; Z.flash = 0.45; R.snd('explosion'); R.snd('roar');
    pose(Z.him, 'surprise', 130); pose(Z.leo, 'surprise', 130);
    banner(byBoss ? '根の本体が、水脈に届いた……' : '水脈が、にごってしまった……', '#ff8ad0', 110);
    say(Z.miss % 2 ? 'leona' : 'himari', Z.miss % 2 ? 'いったん引くわ！　結界を張りなおす！' : 'さ、下がってください！　もう一度、清めます！', 150, true);
  }
  function bindTower(tw, fx, fy) {
    if (!tw || tw.bound > 0) return;
    tw.bound = 3; snd('rumble', 20); Z.beams.push({ x0: fx, y0: fy, x1: tw.x, y1: tw.y - 6, t: 14, T: 14, c: '#c070ff', w: 2 }); spark(tw.x, tw.y - 8, 10, ['#c070ff', '#7a3ad0'], 1.4);
    pop(tw.x, tw.y - 26, 'しばられた！', '#ff8ad0');
    once('bind', 'leona', '道具が、根でしばられた！　近くで J、斬ってほどいて！', 200);
  }
  function hurt(dmg) {
    if (Z.inv > 0 || Z.state !== 'play' || R.TDef.debug.god) return false;
    var p = G.pl, c = p.chars[p.who], o = p.chars[other(p.who)];
    c.hp = Math.max(0, c.hp - dmg); Z.hits++; Z.inv = 80; Z.hurtT = 16; Z.shake = 6; Z.flash = 0.25; Z.atk = 0; R.snd('hurt');
    pop(Z.px, Z.py - 34, '-' + dmg, '#ff6a7a');
    if (c.hp <= 0) {
      c.down = true;
      if (!o.down && o.hp > 0) { var was = p.who; p.who = other(p.who); Z.inv = 120; Z.swT = 20; R.snd('switch'); say(p.who, was === 'kurenai' ? '紅……！　あとは、まかせてね。' : '蒼っ！？　ここからは、まかせて！', 120, true); }
      else { Z.state = 'over'; Z.overT = 80; Z.overA = 0; Z.menu = null; }
    }
    return true;
  }
  function updEnemies() {
    var i, e, D, sw, v, q, k, hd, bd, best, s;
    for (i = 0; i < Z.ens.length; i++) {
      e = Z.ens[i]; e.t++; if (e.flash > 0) e.flash--;
      if (e.dead) { e.deadT++; continue; }
      D = e.D; if (e.slowT > 0) e.slowT--;
      if (e.freeze > 0) { e.freeze--; continue; }
      hd = dist(e.x, e.y, Z.px, Z.py); sw = D.swipe;
      if (sw) {      // 近くの主人公をなぐる（かまえている間は、止まる）
        if (e.wind > 0) { if (--e.wind === 0) { e.swCd = sw.cd; ring(e.x, e.y - 4, '#ff5a7a', sw.rng); snd('hit_heavy', 6); if (hd < sw.rng + 5) hurt(sw.dmg); } continue; }
        if (e.swCd > 0) e.swCd--; else if (hd < sw.rng && Z.inv <= 0) { e.wind = sw.wind; snd('whoosh', 10); if (e.type === 'shell') once('swipe', 'himari', '殻の魔物が、かまえました！　はなれてください！', 160); }
      }
      if (D.bind && --e.bindT <= 0) {      // 根: 近くの道具をしばる
        e.bindT = D.bind; bd = 70; best = null;
        for (k = 0; k < Z.spots.length; k++) { s = Z.spots[k].tw; if (s && !s.bound) { v = dist(e.x, e.y, s.x, s.y); if (v < bd) { bd = v; best = s; } } }
        if (best) bindTower(best, e.x, e.y - 8);
      }
      k = e.slowT > 0 ? e.slowK : 1; if (D.slowRes && k < 1) k = 1 - (1 - k) * D.slowRes;
      e.d += D.spd * k; q = at(e.P, e.d); e.x = q[0] + e.ox; e.y = q[1] + e.oy;
      if (e.d >= e.P.len - 5) leak(e);
      if (Z.state !== 'play') return;
    }
  }

  // ================================================================ 道具
  function updTowers() {
    var i, j, s, tw, D, l, rng2, e, d, best, bv, list, n;
    for (i = 0; i < Z.spots.length; i++) {
      tw = Z.spots[i].tw; if (!tw) continue;
      tw.t++; if (tw.fx > 0) tw.fx--;
      if (tw.bound > 0) continue;
      if (tw.cd > 0) { tw.cd--; continue; }
      D = TW[tw.type]; l = tw.lv - 1; rng2 = D.range[l]; list = [];
      for (j = 0; j < Z.ens.length; j++) { e = Z.ens[j]; if (e.dead) continue; d = dist(tw.x, tw.y, e.x, e.y); if (d <= rng2) list.push([e, d]); }
      if (!list.length) continue;
      tw.cd = D.cd[l];
      if (tw.type === 'cam') {      // フラッシュ: まわりをまとめて、おそくする
        tw.fx = 14; snd('shutter', 24); ring(tw.x, tw.y - 12, '#ffffff', rng2);
        for (j = 0; j < list.length; j++) { e = list[j][0]; e.slowT = D.slowT[l]; e.slowK = D.slow[l]; dmgE(e, D.dmg[l], 9); }
      } else if (tw.type === 'pil') {      // 光の弾: いちばん先へ進んでいる魔物を撃つ
        best = null; bv = -1; for (j = 0; j < list.length; j++) { e = list[j][0]; d = e.d / e.P.len; if (d > bv) { bv = d; best = e; } }
        Z.beams.push({ x0: tw.x, y0: tw.y - 17, x1: best.x, y1: best.y - 5, t: 7, T: 7, c: '#bcd0ff', w: 1.5 }); tw.fx = 6; snd('mirror', 26);
        spark(best.x, best.y - 5, 3, ['#bcd0ff', '#ffffff'], 1.2); dmgE(best, D.dmg[l], D.pierce[l]);
      } else {      // コウモリ: 近い魔物へ、すばやく
        list.sort(function (a, b) { return a[1] - b[1]; }); n = Math.min(D.n[l], list.length);
        for (j = 0; j < n; j++) { e = list[j][0]; Z.beams.push({ x0: tw.x, y0: tw.y - 14, x1: e.x, y1: e.y - 5, t: 6, T: 6, c: '#7ad8ff', w: 0.8, bat: true }); dmgE(e, D.dmg[l], 0); }
        tw.fx = 5; snd('flap', 40);
      }
    }
  }
  function nearSpot(r) { var i, s, d, bd = r, best = null; for (i = 0; i < Z.spots.length; i++) { s = Z.spots[i]; d = dist(Z.px, Z.py, s.x, s.y); if (d < bd) { bd = d; best = s; } } return best; }
  function refund(tw) { return Math.floor(tw.spent * 0.6); }
  function itemCost(it, s) { return it === 'up' ? TW[s.tw.type].cost[s.tw.lv] : it === 'sell' ? 0 : TW[it].cost[0]; }
  function openMenu() {
    var s = nearSpot(18);
    if (!s) { R.snd('deny'); pop(Z.px, Z.py - 34, '光る足場の上で K', '#ffe08a'); return; }
    if (s.tw && s.tw.bound > 0) { R.snd('deny'); pop(s.x, s.y - 28, 'J で根を斬って、ほどく', '#ff8ad0'); return; }
    Z.menu = { s: s, items: s.tw ? (s.tw.lv < 3 ? ['up', 'sell'] : ['sell']) : ORDER.slice(), sel: s.tw ? 0 : Z.lastPick, t: 0 }; R.snd('select');
  }
  function updMenu() {      // 選んでいる間は、時間が止まる
    var m = Z.menu, s = m.s, it, c, tw;
    m.t++;
    if (I.hit.left) { m.sel = (m.sel + m.items.length - 1) % m.items.length; R.snd('select'); }
    if (I.hit.right) { m.sel = (m.sel + 1) % m.items.length; R.snd('select'); }
    if (I.hit.shot || I.hit.down) { Z.menu = null; R.snd('select'); return; }
    if (!(I.hit.attack || I.hit.special) || m.t < 2) return;
    it = m.items[m.sel]; c = itemCost(it, s);
    if (it === 'sell') { c = refund(s.tw); Z.drops += c; pop(s.x, s.y - 22, 'しまった　+' + c, '#9fe9ff'); s.tw = null; R.snd('pickup'); Z.menu = null; return; }
    if (Z.drops < c) { R.snd('deny'); m.no = 20; return; }
    Z.drops -= c;
    if (it === 'up') { tw = s.tw; tw.lv++; tw.spent += c; tw.fx = 20; R.snd('levelup'); ring(s.x, s.y - 8, TW[tw.type].col, 22); spark(s.x, s.y - 10, 12, [TW[tw.type].col, '#ffffff'], 1.6); pop(s.x, s.y - 26, tw.lv === 3 ? '最大！' : '強くなった！', '#ffe08a'); }
    else {
      s.tw = { type: it, lv: 1, cd: 30, t: 0, fx: 20, bound: 0, spent: c, x: s.x, y: s.y }; Z.lastPick = m.sel; R.snd('lock'); ring(s.x, s.y - 8, TW[it].col, 22); spark(s.x, s.y - 8, 10, [TW[it].col, '#ffffff'], 1.5);
      if (it === 'cam') once('t_cam', 'himari', '撮影機、置きました。フラッシュで足を止めます。', 150);
      else if (it === 'pil') once('t_pil', 'leona', '結界柱ね。先頭のやつから、撃ちぬくわ。', 150);
      else once('t_bat', 'saki', 'コウモリさんたち、おねがいしますね。', 150);
    }
    Z.menu = null;
  }

  // ================================================================ 操作
  function attack() {
    var who = G.pl.who, s = ST[who], i, e, d, bd = 1e9, best = null, a, da, list = [], n = 0, tw;
    for (i = 0; i < Z.ens.length; i++) { e = Z.ens[i]; if (e.dead) continue; d = dist(Z.px, Z.py, e.x, e.y) - e.D.r; if (d < s.rng + 6) { list.push([e, d]); if (d < bd) { bd = d; best = e; } } }
    a = best ? Math.atan2(best.y - Z.py, best.x - Z.px) : Math.atan2(Z.dy, Z.dx);      // 近くに魔物がいれば、そちらを向いて斬る
    if (best && Math.abs(best.x - Z.px) > 2) Z.face = best.x > Z.px ? 1 : -1;
    Z.atkA = a; Z.atk = s.anim; Z.atkCd = s.cd; R.snd(who === 'kurenai' ? 'slash_red3' : 'slash_blue3');
    list.sort(function (p, q) { return p[1] - q[1]; });
    for (i = 0; i < list.length && n < s.max; i++) {
      e = list[i][0]; if (list[i][1] > s.rng) continue;
      da = Math.abs(Math.atan2(e.y - Z.py, e.x - Z.px) - a); if (da > PI) da = PI * 2 - da;
      if (da > s.arc && list[i][1] > 4) continue;
      dmgE(e, s.dmg, 0); n++; spark(e.x, e.y - 5, 4, [COL[who], '#ffffff'], 1.5);
    }
    if (n) snd('hit', 4);
    for (i = 0; i < Z.spots.length; i++) {      // しばられた道具を、斬ってほどく
      tw = Z.spots[i].tw; if (!tw || tw.bound <= 0 || dist(Z.px, Z.py, tw.x, tw.y) > s.rng + 8) continue;
      tw.bound -= s.cut; spark(tw.x, tw.y - 8, 6, ['#c070ff', '#ffffff'], 1.6); snd('hit', 4);
      if (tw.bound <= 0) { tw.bound = 0; tw.cd = 20; tw.fx = 16; R.snd('pickup'); pop(tw.x, tw.y - 26, 'ほどけた！', '#9dffb0'); }
    }
  }
  function callWave() {
    if (Z.phase !== 'prep') return;
    var b = Math.floor(Z.prepT / 60);
    if (b > 0 && Z.wave > 0) { Z.drops += b; pop(Z.px, Z.py - 40, '早めに呼んだ　+' + b, '#9fe9ff'); }
    startWave();
  }
  function startWave() {
    var L = LV[Z.lv], w = L.waves[Z.wave], last = Z.wave === L.waves.length - 1;
    Z.phase = 'wave'; Z.waveT = 0; Z.groups = w.map(function (q) { return { t0: q[0], type: q[1], n: q[2], gap: q[3], path: q[4], sent: 0 }; });
    R.snd('wave'); banner(last ? (L.boss ? '根の本体が、動きだした！' : '最後の波！') : '第 ' + (Z.wave + 1) + ' 波', last ? '#ff8ad0' : '#bfe4ff', last ? 120 : 80);
    if (last && L.boss) { R.snd('roar'); Z.shake = 8; queue('leona', '本体そのものが来る……！　水脈に届く前に、倒して！', 200); }
  }
  function waveDone() {
    var L = LV[Z.lv];
    Z.wave++; Z.groups = null;
    if (Z.wave >= L.waves.length) { levelClear(); return; }
    Z.phase = 'prep'; Z.prepT = 660; Z.drops += 10; R.snd('checkpoint'); pop(L.spring[0], L.spring[1] - 26, '波をしのいだ　+10', '#9fe9ff', true);
    if (Z.wave === 1 && Z.lv === 0) queue('leona', 'しずくがたまったら、道具の上で K。強くできるわ。', 190);
    else if (Z.wave === 2 && Z.lv === 0) queue('himari', '危ないときは U で、大きなフラッシュをたきます。', 190);
    else if (Z.wave === L.waves.length - 1) queue('leona', L.boss ? '結界は、あと少し……。次が、山よ。' : '結界は、あと少し。次が、最後の波よ。', 170);
  }
  function levelClear() {
    Z.state = 'sealed'; Z.seq = 0; Z.menu = null; R.snd('seal'); R.snd('checkpoint');
    pose(Z.him, 'victory', 170); pose(Z.leo, 'victory', 170);
    banner('水脈を、守りきった！', '#7af3ff', 130);
    say('leona', '結界、張り終えたわ！　ここの水脈は、もう大丈夫。', 170, true);
  }
  function bossDown() {
    var B = Z.boss;
    Z.state = 'finish'; Z.seq = 0; Z.menu = null; B.dead = true;
    Z.ens.forEach(function (e) { if (!e.dead) { e.dead = true; e.deadT = 0; spark(e.x, e.y - 5, 6, ['#c070ff', '#ffffff'], 1.6); } });
    Z.spots.forEach(function (s) { if (s.tw) s.tw.bound = 0; });
    pose(Z.him, 'victory', 240); pose(Z.leo, 'victory', 240);
  }
  function bigFlash() {      // ひまりの大フラッシュ: 魔物を全部、しばらく止める
    if (Z.flashN <= 0) { R.snd('deny'); say('himari', 'ごめんなさい、この面のフラッシュは、もう……。', 140, true); return; }
    if (!alive()) { R.snd('deny'); return; }
    Z.flashN--; Z.helps++; pose(Z.him, 'shoot', 46); Z.white = 0.75; R.snd('shutter'); R.snd('just');
    Z.ens.forEach(function (e) { if (e.dead) return; e.freeze = e.type === 'boss' ? 70 : 170; e.wind = 0; dmgE(e, 4, 9); });
    say('himari', '大フラッシュ、いきます！　……今のうちです！', 150, true);
  }
  function updPlayer() {
    var p = G.pl, who = p.who, c = p.chars[who], o = p.chars[other(who)], s = ST[who], ix, iy, k, nx, ny, L = LV[Z.lv], q = Z.part, tr, i, it, near;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.swT > 0) Z.swT--; if (Z.atk > 0) Z.atk--; if (Z.atkCd > 0) Z.atkCd--;
    ix = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0); iy = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0);
    Z.moving = false;
    if ((ix || iy) && Z.hurtT <= 0) {
      k = (ix && iy ? 0.7071 : 1) * s.spd * (Z.atk > 0 ? 0.55 : 1);
      nx = Z.px + ix * k; ny = Z.py + iy * k;
      if (free(nx, Z.py)) { Z.px = nx; Z.moving = true; } if (free(Z.px, ny)) { Z.py = ny; Z.moving = true; }
      if (!Z.moving && !(ix && iy)) {      // 岩の角にひっかかったら、あいている側へ すべる
        for (i = 2; i <= 8 && !Z.moving; i += 2) for (near = -1; near <= 1; near += 2) {
          if (ix && free(nx, Z.py + near * i) && free(Z.px, Z.py + near * k)) { Z.py += near * k; Z.moving = true; break; }
          if (iy && free(Z.px + near * i, ny) && free(Z.px + near * k, Z.py)) { Z.px += near * k; Z.moving = true; break; }
        }
      }
      Z.dx = ix; Z.dy = iy; if (ix) Z.face = ix;
      if (Z.moving) { Z.walkA++; Z.trail.push([Z.px, Z.py]); if (Z.trail.length > 16) Z.trail.shift(); }
    }
    tr = Z.trail.length >= 16 ? Z.trail[0] : null; q.moving = false;      // もう一人は、うしろをついて来る
    if (tr && Z.moving) { if (Math.abs(tr[0] - q.px) > 0.5) q.face = tr[0] > q.px ? 1 : -1; q.px += clamp(tr[0] - q.px, -2.4, 2.4); q.py += clamp(tr[1] - q.py, -2.4, 2.4); q.moving = true; }
    if (I.hit.switch) { if (o.down || o.hp <= 0) R.snd('deny'); else { p.who = other(who); Z.swT = 20; R.snd('switch'); spark(Z.px, Z.py - 12, 10, [COL[p.who], '#ffffff'], 1.6); who = p.who; c = p.chars[who]; o = p.chars[other(who)]; } }
    if (I.hit.potion) {
      if (p.potions <= 0 || (c.hp >= c.max && !o.down)) R.snd('deny');
      else { p.potions--; R.snd('potion'); if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); pop(Z.px, Z.py - 46, NM[other(who)] + ' が復帰！', '#9dffb0'); q.px = Z.px; q.py = Z.py; } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.px, Z.py - 34, '+HP', '#9dffb0'); spark(Z.px, Z.py - 12, 12, ['#9dffb0', '#ffffff'], 1.4); }
    }
    if (I.hit.attack && Z.atkCd <= 0 && Z.hurtT <= 0) attack();
    if (I.hit.special) openMenu();
    if (I.hit.jump) callWave();
    if (I.hit.shot) bigFlash();
    for (i = 0; i < Z.items.length; i++) {      // 光るしずくを拾う（もう一人がふれても拾える）
      it = Z.items[i]; if (it.fall > 0) continue;
      if (dist(Z.px, Z.py, it.x, it.y) < 11 || (!o.down && dist(q.px, q.py, it.x, it.y) < 10)) { it.t = 0; Z.drops += it.v; pop(it.x, it.y - 10, '+' + it.v, '#9fe9ff'); snd('pickup', 6); spark(it.x, it.y - 3, 6, ['#9fe9ff', '#ffffff'], 1.2); once('drip', 'himari', '鍾乳石のしずくです。拾うと、道具に使えます。', 160); }
    }
    near = dist(Z.px, Z.py, L.spring[0], L.spring[1]) < 40;      // 水脈のそば: 咲の手当て
    if (near && ++Z.healT >= 26) {
      Z.healT = 0;
      if (c.hp < c.max) { c.hp = Math.min(c.max, c.hp + 1); if (Z.t % 3 === 0) spark(Z.px, Z.py - 14, 1, ['#9dffb0'], 0.6, -0.03); }
      if (!o.down && o.hp < o.max) o.hp = Math.min(o.max, o.hp + 1);
    }
  }
  function updItems() {
    var i, x, y, tries;
    Z.items = Z.items.filter(function (it) { if (it.fall > 0) { it.fall--; if (it.fall === 0) snd('splash', 30); } else it.t--; return it.t > 0; });
    if (--Z.dripT > 0 || Z.items.length >= 3) return;
    Z.dripT = 380 + (rng() * 160 | 0);
    for (tries = 0; tries < 40; tries++) {
      x = 20 + rng() * (W - 40); y = 30 + rng() * (H - 70);
      if (Z.M.df[(y | 0) * W + (x | 0)] < -4 && dist(x, y, LV[Z.lv].spring[0], LV[Z.lv].spring[1]) > 44 && !(x < 100 && y < 56) && !(x > 380 && y < 82)) { Z.items.push({ x: x, y: y, v: 6, t: 720, fall: 24 }); return; }
    }
  }

  // ================================================================ 根の本体（第 4 面）
  function updBoss() {
    var B = Z.boss, c, i, tw;
    B.t++;
    if (B.walk || B.dead || Z.phase !== 'wave') return;
    if (B.act) { if (--B.actT <= 0) { bindTower(B.tgt, B.x + 26, B.y - 10); B.act = null; B.tgt = null; B.next = Math.max(420, 760 - Z.wave * 80); } return; }
    if (--B.next > 0) return;
    c = []; for (i = 0; i < Z.spots.length; i++) { tw = Z.spots[i].tw; if (tw && !tw.bound) c.push(tw); }
    if (!c.length) { B.next = 200; return; }
    c.sort(function (a, b) { return b.lv - a.lv; }); B.tgt = c[rng() * Math.min(3, c.length) | 0]; B.act = 'bind'; B.actT = 80; snd('roar', 30);
  }

  // ================================================================ 進行
  function tips() {
    var s;
    if (!Z.speech && Z.speechCd <= 0 && Z.sq.length) { s = Z.sq.shift(); say(s[0], s[1], s[2] || 190, true); }
    if (Z.phase === 'wave' && Z.lv === 0 && Z.wave === 0 && Z.waveT === 200) { var any = false; Z.spots.forEach(function (q) { if (q.tw) any = true; }); if (!any) say('leona', '道具が、まだ無いわよ。光る足場の上で K！', 180, true); }
  }
  function updWave() {
    var i, g, done = true;
    if (Z.phase === 'prep') { if (--Z.prepT <= 0) startWave(); return; }
    Z.waveT++;
    for (i = 0; i < Z.groups.length; i++) {
      g = Z.groups[i];
      while (g.sent < g.n && Z.waveT >= g.t0 + g.sent * g.gap) {
        var e = spawn(g.type, g.path); g.sent++;
        if (g.type === 'boss') { Z.boss.walk = true; Z.boss.ent = e; }
        else if (g.type === 'shell') once('e_shell', 'leona', '殻の魔物は固いわ。紅の大振りか、強くした結界柱で！', 190);
        else if (g.type === 'spore') once('e_spore', 'saki', '胞子の魔物は、倒すと 2 つに分かれます。気をつけて！', 190);
        else if (g.type === 'wing') once('e_wing', 'himari', '羽の魔物は速いです。フラッシュで、足を止めましょう。', 190);
        else if (g.type === 'root') once('e_root', 'leona', '太い根が来る……！　近くの道具を、しばってくるわよ。', 190);
      }
      if (g.sent < g.n) done = false;
    }
    if (done && !alive()) { if (Z.boss && Z.boss.walk) return; waveDone(); }      // 根の本体が歩いている波は、本体を倒して終わる
  }
  function tend() { var p = G.pl; ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; if (c.down) { c.down = false; c.hp = Math.round(c.max * 0.5); } else c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.4)); }); }      // 咲が、面のあいだ（やり直しの前）に手当てをする
  function nextLevel() {
    var l = Z.lv + 1;
    tend(); save(l); setLevel(l); Z.fadeTo = 0; R.snd('potion');
    if (LV[l].boss && hasTalk('akasaki_boss')) {
      Z.state = 'ready'; Z.boss.a = 0; Z.boss.shown = false;
      R.beginTalk('akasaki_boss', { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; Z.boss.a = 1; Z.boss.shown = true; stageBgm(); banner('根の本体から、水脈を守れ', '#ff8ad0', 150); intro(l); } });
    } else { Z.state = 'play'; stageBgm(); banner('第 ' + (l + 1) + ' 面　' + LV[l].name, '#bfe4ff', 140); queue('saki', '手当てをしました。奥は暗いので、足もとに気をつけて。', 160); intro(l); }
  }
  function step() {
    var L = LV[Z.lv], sx = L.spring[0], sy = L.spring[1], B = Z.boss;
    Z.t++; Z.lvT++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    common();
    if (Z.state === 'play') {
      if (Z.menu) { updMenu(); return; }
      updPlayer();
      if (Z.state === 'play' && !Z.menu) { updWave(); if (Z.state === 'play') updEnemies(); if (Z.state === 'play') { updTowers(); updItems(); if (B) updBoss(); tips(); } }
    } else if (Z.state === 'fail') {      // 水脈がにごった → 同じ面を、初めから
      Z.seq++;
      if (Z.seq % 3 === 0 && Z.seq < 90) spark(sx + (rng() - 0.5) * 24, sy - 2, 3, ['#c070ff', '#ff4ad0', '#2a0f4a'], 2.2, -0.03);
      if (Z.seq === 84) Z.fadeTo = 1;
      if (Z.seq >= 116) { tend(); setLevel(Z.lv); Z.fadeTo = 0; Z.state = 'play'; Z.inv = 0; stageBgm(); banner('もう一度　――　' + L.name, '#ffb0d8', 130); intro(Z.lv, true); }
    } else if (Z.state === 'sealed') {      // 結界が張り終わる
      Z.seq++; Z.sealA = Math.min(1, Z.seq / 50);
      if (Z.seq % 6 === 0 && Z.seq < 100) spark(sx + (rng() - 0.5) * 30, sy - 4, 3, ['#7af3ff', '#ffffff'], 1.4, -0.05);
      if (Z.seq === 20) Z.ens.forEach(function (e) { if (!e.dead) { e.dead = true; e.deadT = 0; } });
      if (Z.seq === 150) Z.fadeTo = 1;
      if (Z.seq > 150 && Z.fade >= 1) nextLevel();
    } else if (Z.state === 'finish') {      // 根の本体が止まる → 光の鎖 → 紅蒼交錯
      Z.seq++;
      var bx = B.ent ? B.ent.x : B.x, by = B.ent ? B.ent.y : B.y;
      if (Z.seq === 1) { R.snd('special_blue'); Z.shake = 6; }
      if (Z.seq === 60) { banner('紅蒼交錯', '#ffffff', 100); R.snd('cross'); Z.white = 0.7; Z.shake = 8; }
      if (Z.seq === 78) { R.snd('finish'); R.snd('boss_die'); Z.white = 0.5; }
      if (Z.seq > 78 && Z.seq < 150 && Z.seq % 2 === 0) spark(bx + (rng() - 0.5) * 40, by - 8 - rng() * 20, 4, ['#c070ff', '#7af3ff', '#ff8ad0', '#ffffff'], 2.4, -0.05);
      if (Z.seq > 78) { B.deadT++; B.a = Math.max(0, 1 - B.deadT / 70); Z.sealA = Math.min(1, B.deadT / 80); }
      if (Z.seq === 190) { Z.state = 'goal'; if (hasTalk('akasaki_end')) R.beginTalk('akasaki_end', { mid: true, onEnd: clear }); else clear(); }
    } else if (Z.state === 'over') { Z.overA++; if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
  }
  function common() {      // 遊んでいる間も、会話の間も進むもの
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03); if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.04);
    Z.fade += clamp(Z.fadeTo - Z.fade, -0.05, 0.05);
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.vx *= 0.94; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y -= 0.3; return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < 22; });
    Z.beams = Z.beams.filter(function (q) { return --q.t > 0; });
    Z.ens = Z.ens.filter(function (e) { return !(e.gone || (e.dead && e.deadT > (e.type === 'boss' ? 400 : 14))); });
    [Z.him, Z.leo].forEach(function (n) {
      if (n.mode === 'in') { n.x += clamp(n.tx - n.x, -1.2, 1.2); if (Math.abs(n.tx - n.x) < 0.7) { n.x = n.tx; n.mode = 'post'; } }
      if (n.t > 0 && --n.t <= 0) n.pose = null;
    });
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key, B = Z.boss;
    if (key === 'akasaki') { if (Z.him.mode === 'off' && evDone(tk, 'sisters')) { Z.him.mode = 'in'; Z.leo.mode = 'in'; Z.him.x = W + 14; Z.leo.x = W + 34; } }
    else if (key === 'akasaki_boss' && B) { if (!B.shown && evDone(tk, 'boss')) { B.shown = true; R.snd('roar'); Z.shake = 7; stageBgm(); pose(Z.him, 'surprise', 90); pose(Z.leo, 'surprise', 90); } if (B.shown) B.a = Math.min(1, B.a + 0.02); }
    else if (key === 'akasaki_end') { if (evDone(tk, 'clean')) Z.cleanA = Math.min(1, Z.cleanA + 0.015); }
  }

  // ================================================================ 絵（背景）
  function paintBg(l) {
    if (BGS[l]) return;
    var a = mk(W, H), c = a[0], g = a[1], L = LV[l], M = MAPS[l], df = M.df, T = TH[l], fl = T.fl, rk = T.rk, img = g.createImageData(W, H), d = img.data, rnd = R.rng(700 + l * 31), x, y, i, v, n, n2, k, below, r0, g0, b0, cnt, tx, ty, hgt, wd, sx = L.spring[0], sy = L.spring[1], gr;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      i = y * W + x; v = df[i]; n = hash(i * 13 + l * 977); n2 = hash((x >> 2) + (y >> 2) * 131 + l * 31);
      if (v < 0) {      // 床
        k = 0.62 + Math.min(1, -v / 10) * 0.2 + n * 0.1 + n2 * 0.1; if (v > -1.6) k *= 0.72;
        r0 = fl[0] * k; g0 = fl[1] * k; b0 = fl[2] * k;
      } else {
        below = y + 7 < H ? df[i + 7 * W] : 9;
        if (below < 0) { k = 0.82 + hash(x * 7 + l) * 0.26 - (7 - Math.min(7, v)) * 0.02 + n * 0.06; r0 = fl[0] * k * 0.92; g0 = fl[1] * k * 0.92; b0 = fl[2] * k; }      // 床の奥の壁（鍾乳石のひだ）
        else if (v < 1.8) { r0 = rk[0] * 0.6; g0 = rk[1] * 0.6; b0 = rk[2] * 0.6; }
        else { k = 0.75 + n * 0.35 + n2 * 0.5 + Math.min(0.4, v * 0.012); r0 = rk[0] * k; g0 = rk[1] * k; b0 = rk[2] * k; }
      }
      d[i * 4] = r0; d[i * 4 + 1] = g0; d[i * 4 + 2] = b0; d[i * 4 + 3] = 255;
    }
    g.putImageData(img, 0, 0);
    // 道のあと（魔物の通り道が、うっすら分かるように）
    g.strokeStyle = 'rgba(40,20,70,0.16)'; g.lineWidth = 9; g.lineCap = 'round'; g.lineJoin = 'round';
    L.paths.forEach(function (pp) { g.beginPath(); g.moveTo(pp[0][0], pp[0][1]); for (k = 1; k < pp.length; k++) g.lineTo(pp[k][0], pp[k][1]); g.stroke(); });
    g.strokeStyle = 'rgba(190,150,255,0.10)'; g.lineWidth = 1; g.setLineDash([3, 5]);
    L.paths.forEach(function (pp) { g.beginPath(); g.moveTo(pp[0][0], pp[0][1]); for (k = 1; k < pp.length; k++) g.lineTo(pp[k][0], pp[k][1]); g.stroke(); });
    g.setLineDash([]);
    // 石筍（床から伸びる）と、小石
    function stal(px, py, w2, h2, lite) { g.fillStyle = lite ? '#c8c0b4' : '#8a8490'; g.beginPath(); g.moveTo(px - w2, py); g.lineTo(px, py - h2); g.lineTo(px + w2, py); g.closePath(); g.fill(); g.fillStyle = lite ? '#f0e8d8' : '#b4aebc'; g.beginPath(); g.moveTo(px - w2 * 0.3, py); g.lineTo(px, py - h2); g.lineTo(px + w2 * 0.1, py); g.closePath(); g.fill(); g.fillStyle = 'rgba(0,0,0,0.3)'; g.fillRect(px - w2, py, w2 * 2, 1); }
    for (cnt = 0, i = 0; i < 2600 && cnt < 110; i++) {
      tx = 6 + (rnd() * (W - 12) | 0); ty = 12 + (rnd() * (H - 16) | 0); v = df[ty * W + tx];
      if (v > 3 && v < 20) { stal(tx, ty, 2 + rnd() * 2.5, 5 + rnd() * 9, rnd() < 0.3); cnt++; }
    }
    for (i = 0; i < 500; i++) { tx = rnd() * W | 0; ty = rnd() * H | 0; v = df[ty * W + tx]; if (v < -3) { g.fillStyle = rnd() < 0.5 ? 'rgba(255,255,255,0.10)' : 'rgba(0,0,0,0.14)'; g.fillRect(tx, ty, 1 + (rnd() * 2 | 0), 1); } }
    for (i = 0; i < 60; i++) { tx = rnd() * W | 0; ty = rnd() * H | 0; v = df[ty * W + tx]; if (v > 8) { g.fillStyle = 'rgba(190,220,255,' + (0.2 + rnd() * 0.4) + ')'; g.fillRect(tx, ty, 1, 1); } }      // 岩のきらめき
    if (l === 0) {      // 洞の口: 右から、外の光が差しこむ
      gr = g.createLinearGradient(W, 0, 300, 0); gr.addColorStop(0, 'rgba(210,240,255,0.34)'); gr.addColorStop(1, 'rgba(210,240,255,0)'); g.fillStyle = gr; g.fillRect(300, 0, 180, H);
      g.fillStyle = '#3f7a44'; for (i = 0; i < 26; i++) { tx = 440 + (rnd() * 40 | 0); ty = rnd() * H | 0; if (df[ty * W + tx] > 2) g.fillRect(tx, ty, 2 + (rnd() * 3 | 0), 2); }      // 口のまわりの草
    } else if (l === 1) {      // 幸福の門: 道をはさむ、二本の石の柱（下の柱は、魔物の手前に描く = drawFront）
      pillar(g, 256, 121, 30);
    } else if (l === 2) {      // 剣の間: 天井から下がる、剣のような鍾乳石
      for (cnt = 0, i = 0; i < 3000 && cnt < 70; i++) {
        tx = 8 + (rnd() * (W - 16) | 0); ty = 8 + (rnd() * (H - 30) | 0); v = df[ty * W + tx]; below = df[Math.min(H - 1, ty + 9) * W + tx];
        if (v > 1 && v < 8 && below < 0) { hgt = 8 + rnd() * 12; wd = 1.2 + rnd() * 1.2; g.fillStyle = '#aeb8cc'; g.beginPath(); g.moveTo(tx - wd, ty - 2); g.lineTo(tx + wd, ty - 2); g.lineTo(tx, ty + hgt); g.closePath(); g.fill(); g.fillStyle = '#e8f0ff'; g.fillRect(tx, ty - 2, 1, hgt * 0.7); cnt++; }
      }
    } else {      // 根の間: 壁をはう根と、帝国の掘りあと（支えの柱）
      g.strokeStyle = 'rgba(138,58,216,0.55)'; g.lineWidth = 1.5;
      for (i = 0; i < 16; i++) { tx = 60 + rnd() * 120; ty = 40 + rnd() * 200; g.beginPath(); g.moveTo(54, 140); g.quadraticCurveTo((54 + tx) / 2 + (rnd() - 0.5) * 60, (140 + ty) / 2 + (rnd() - 0.5) * 60, tx, ty); g.stroke(); }
      for (i = 0; i < 7; i++) { tx = 130 + i * 44; ty = df[26 * W + tx] > 4 ? 26 : 250; g.fillStyle = '#2a2438'; g.fillRect(tx, ty - 10, 5, 12); g.fillStyle = '#4a4266'; g.fillRect(tx, ty - 10, 5, 2); g.fillStyle = '#c070ff'; g.fillRect(tx + 2, ty - 5, 1, 2); }
    }
    // 根の穴
    L.paths.forEach(function (pp, n3) {
      if (L.boss && n3 === 0) return;
      tx = pp[0][0] - 4; ty = pp[0][1];
      g.fillStyle = '#12061f'; g.beginPath(); g.ellipse(tx, ty, 11, 7, 0, 0, PI * 2); g.fill(); g.strokeStyle = '#8a3ad8'; g.lineWidth = 1; g.stroke();
      g.strokeStyle = '#5a2a98'; for (i = 0; i < 5; i++) { g.beginPath(); g.moveTo(tx, ty); g.quadraticCurveTo(tx - 8 + i * 5, ty - 12 + (i % 2) * 20, tx - 16 + i * 8, ty - 8 + (i % 3) * 9); g.stroke(); }
    });
    BGS[l] = c;
  }
  function pillar(g, x, y, h2) {      // 太い石の柱（x, y = 足もと）
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x, y, 9, 3, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#b8ac98'; g.beginPath(); g.moveTo(x - 7, y); g.lineTo(x - 4, y - h2 * 0.5); g.lineTo(x - 6, y - h2); g.lineTo(x + 6, y - h2); g.lineTo(x + 4, y - h2 * 0.5); g.lineTo(x + 7, y); g.closePath(); g.fill();
    g.fillStyle = '#e8dcc4'; g.fillRect(x - 3, y - h2, 2, h2 - 1); g.fillStyle = '#8a8070'; g.fillRect(x + 3, y - h2 + 2, 1, h2 - 3);
    g.fillStyle = '#ffe9a8'; g.fillRect(x - 1, y - h2 * 0.6, 1, 1); g.fillRect(x + 2, y - h2 * 0.3, 1, 1);
  }

  // ================================================================ 絵（道具・魔物）
  function drawTower(g, type, lv, x, y, t, fx, bound) {
    var i, a;
    g.fillStyle = 'rgba(0,0,0,0.35)'; g.beginPath(); g.ellipse(x, y + 1, 8, 3, 0, 0, PI * 2); g.fill();
    g.fillStyle = '#5a5666'; g.fillRect(x - 6, y - 2, 12, 3); g.fillStyle = '#9a96a8'; g.fillRect(x - 6, y - 3, 12, 1);
    if (type === 'cam') {      // 三脚の撮影機
      g.strokeStyle = '#3a3448'; g.lineWidth = 1; g.beginPath(); g.moveTo(x, y - 10); g.lineTo(x - 5, y - 2); g.moveTo(x, y - 10); g.lineTo(x + 5, y - 2); g.moveTo(x, y - 10); g.lineTo(x, y - 2); g.stroke();
      g.fillStyle = '#f4eef8'; g.fillRect(x - 5, y - 17, 10, 7); g.fillStyle = '#ff9ac8'; g.fillRect(x - 5, y - 17, 10, 2); g.fillStyle = '#2a2438'; g.fillRect(x - 2, y - 14, 4, 4); g.fillStyle = fx > 8 ? '#ffffff' : '#7ad8ff'; g.fillRect(x - 1, y - 13, 2, 2);
      g.fillStyle = fx > 8 ? '#ffffff' : '#ffe08a'; g.fillRect(x + 3, y - 19, 2, 2);
      if (lv >= 2) { g.fillStyle = '#ffe08a'; g.fillRect(x - 5, y - 19, 2, 2); }
      if (lv >= 3) { g.fillStyle = '#ff9ac8'; g.fillRect(x - 7, y - 15, 2, 4); g.fillRect(x + 5, y - 15, 2, 4); }
    } else if (type === 'pil') {      // 光る結界柱
      g.fillStyle = '#6a78d8'; g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x - 4, y - 14 - lv); g.lineTo(x, y - 19 - lv * 2); g.lineTo(x + 4, y - 14 - lv); g.lineTo(x + 4, y - 2); g.closePath(); g.fill();
      g.fillStyle = '#bcd0ff'; g.fillRect(x - 3, y - 14 - lv, 2, 11 + lv); g.fillStyle = fx > 0 ? '#ffffff' : '#e8f0ff'; g.fillRect(x - 1, y - 17 - lv * 2, 2, 3);
      g.fillStyle = '#ffffff'; g.fillRect(x, y - 10, 2, 1); g.fillRect(x + 1, y - 7, 1, 2);
      for (i = 0; i < lv - 1; i++) { a = t * 0.05 + i * PI; g.fillStyle = '#bcd0ff'; g.fillRect(Math.round(x + Math.cos(a) * 8), Math.round(y - 12 + Math.sin(a) * 3), 2, 2); }
    } else {      // コウモリの止まり木（石筍）
      g.fillStyle = '#7a7480'; g.beginPath(); g.moveTo(x - 4, y - 2); g.lineTo(x - 1, y - 13); g.lineTo(x + 2, y - 13); g.lineTo(x + 4, y - 2); g.closePath(); g.fill(); g.fillStyle = '#a8a2b0'; g.fillRect(x - 1, y - 12, 1, 9);
      for (i = 0; i < lv + 1; i++) { a = t * 0.09 + i * (PI * 2 / (lv + 1)); var bx = Math.round(x + Math.cos(a) * 8), by = Math.round(y - 15 + Math.sin(a) * 3), fl2 = ((t >> 2) + i) % 2; g.fillStyle = '#1a2a4a'; g.fillRect(bx - 1, by, 3, 2); g.fillRect(bx - 3, by - (fl2 ? 1 : -1), 2, 1); g.fillRect(bx + 2, by - (fl2 ? 1 : -1), 2, 1); g.fillStyle = '#7ad8ff'; g.fillRect(bx, by, 1, 1); }
    }
    g.fillStyle = TW[type].col; for (i = 0; i < lv; i++) g.fillRect(x - 5 + i * 4, y + 2, 3, 2);      // 段階のしるし
    if (bound > 0) {      // 根にしばられた
      g.strokeStyle = '#8a3ad8'; g.lineWidth = 2; for (i = 0; i < 3; i++) { g.beginPath(); g.ellipse(x, y - 5 - i * 5, 7 - i, 2.5, 0.25 * (i % 2 ? 1 : -1), 0, PI * 2); g.stroke(); }
      g.fillStyle = (t >> 3) % 2 ? '#ff4ad0' : '#c070ff'; g.fillRect(x - 1, y - 22, 2, 2);
    }
  }
  function drawEnemy(g, e, t) {
    var X = Math.round(e.x), Y = Math.round(e.y), ty = e.type, a = e.dead ? Math.max(0, 1 - e.deadT / 14) : 1, bob = Math.round(Math.sin(t * 0.14 + e.ph) * 1.2), hit = e.flash > 0, wind = e.wind > 0 && (e.wind >> 2) % 2, body = hit ? '#ffffff' : wind ? '#ff5a7a' : '#2a0f4a', i, q, u;
    if (ty === 'boss') { drawBossWalk(g, e, t); return; }
    g.globalAlpha = a * 0.5; g.fillStyle = '#0a0414'; g.beginPath(); g.ellipse(X, Y, e.D.r + 1, 2.5, 0, 0, PI * 2); g.fill(); g.globalAlpha = a;
    if (ty === 'drop') { g.fillStyle = body; g.fillRect(X - 4, Y - 8 - bob, 8, 7); g.fillRect(X - 3, Y - 10 - bob, 6, 2); g.fillRect(X - 1, Y - 12 - bob, 2, 2); g.fillStyle = '#7a3ad0'; g.fillRect(X - 4, Y - 8 - bob, 1, 6); g.fillRect(X - 3, Y - 10 - bob, 5, 1); g.fillStyle = '#ffe04a'; g.fillRect(X - 2, Y - 6 - bob, 2, 2); g.fillRect(X + 1, Y - 6 - bob, 2, 2); }
    else if (ty === 'wing') { u = (t >> 2) % 2; g.fillStyle = body; g.fillRect(X - 2, Y - 14 - bob, 5, 4); g.fillRect(X - 7, Y - 15 - bob - (u ? 2 : -1), 5, 2); g.fillRect(X + 3, Y - 15 - bob - (u ? 2 : -1), 5, 2); g.fillStyle = '#7a3ad0'; g.fillRect(X - 7, Y - 15 - bob - (u ? 2 : -1), 5, 1); g.fillRect(X + 3, Y - 15 - bob - (u ? 2 : -1), 5, 1); g.fillStyle = '#ff5ad0'; g.fillRect(X - 1, Y - 13 - bob, 1, 1); g.fillRect(X + 1, Y - 13 - bob, 1, 1); }
    else if (ty === 'shell') { g.fillStyle = hit ? '#ffffff' : wind ? '#ff5a7a' : '#6e6a7c'; g.beginPath(); g.moveTo(X - 7, Y - 1); g.lineTo(X - 6, Y - 8); g.lineTo(X - 2, Y - 12); g.lineTo(X + 3, Y - 12); g.lineTo(X + 7, Y - 7); g.lineTo(X + 7, Y - 1); g.closePath(); g.fill(); g.fillStyle = '#a8a4b8'; g.fillRect(X - 4, Y - 10, 5, 2); g.fillStyle = '#8a3ad8'; g.fillRect(X - 1, Y - 9, 1, 5); g.fillRect(X + 2, Y - 7, 3, 1); g.fillStyle = '#2a0f4a'; g.fillRect(X - 5, Y - 3, 10, 2); g.fillStyle = '#ffe04a'; g.fillRect(X - 3, Y - 3, 2, 1); g.fillRect(X + 1, Y - 3, 2, 1); }
    else if (ty === 'spore' || ty === 'mini') { q = ty === 'mini' ? 3 : 6 + Math.round(Math.sin(t * 0.1 + e.ph)); g.fillStyle = hit ? '#ffffff' : '#5a1a6a'; g.beginPath(); g.arc(X, Y - q - 1 - bob, q, 0, PI * 2); g.fill(); g.fillStyle = '#ff7ad8'; g.fillRect(X - 2, Y - q - 3 - bob, 2, 2); if (ty === 'spore') { g.fillRect(X + 2, Y - q - bob, 2, 2); g.fillRect(X - 4, Y - q + 1 - bob, 1, 1); g.fillStyle = '#ffe04a'; g.fillRect(X - 2, Y - q - bob, 1, 2); g.fillRect(X + 1, Y - q - 3 - bob, 1, 2); } }
    else if (ty === 'root') {      // 太い根: うしろに節が続く
      for (i = 3; i >= 1; i--) { q = at(e.P, e.d - i * 7); g.fillStyle = hit ? '#ffffff' : '#3a1a66'; g.beginPath(); g.arc(Math.round(q[0] + e.ox), Math.round(q[1] + e.oy) - 5 + Math.round(Math.sin(t * 0.12 + i) * 1.5), 6 - i, 0, PI * 2); g.fill(); }
      g.fillStyle = hit ? '#ffffff' : wind ? '#ff5a7a' : '#2a1050'; g.beginPath(); g.arc(X, Y - 7 - bob, 8, 0, PI * 2); g.fill(); g.strokeStyle = '#8a3ad8'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y - 7 - bob, 8, PI * 1.1, PI * 1.9); g.stroke();
      g.fillStyle = '#ffd24a'; g.beginPath(); g.ellipse(X, Y - 8 - bob, 3.5, (t % 150) < 6 ? 0.8 : 2.5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#12061f'; g.fillRect(X - 1, Y - 10 - bob, 2, 4);
    }
    if (e.freeze > 0) { g.fillStyle = 'rgba(255,255,255,0.55)'; g.fillRect(X - e.D.r, Y - e.D.r * 2 - 2, e.D.r * 2, e.D.r * 2 + 2); }
    else if (e.slowT > 0) { g.fillStyle = '#bfe4ff'; g.fillRect(X - 4, Y + 1, 2, 1); g.fillRect(X + 2, Y + 1, 2, 1); }
    if (!e.dead && e.hp < e.max) { u = clamp(e.hp / e.max, 0, 1); q = e.D.r + 2; g.fillStyle = '#12061f'; g.fillRect(X - q, Y - e.D.r * 2 - 8, q * 2, 2); g.fillStyle = u < 0.35 ? '#ff5a7a' : '#9dffb0'; g.fillRect(X - q, Y - e.D.r * 2 - 8, Math.round(q * 2 * u), 2); }
    g.globalAlpha = 1;
  }
  function drawBossWalk(g, e, t) {      // 道を進む、根の本体
    var B = Z.boss, a = B ? B.a : 1, i, q, hit = e.flash > 0, wind = e.wind > 0 && (e.wind >> 2) % 2, X, Y, fin = Z.state === 'finish';
    if (a <= 0.01) return;
    g.save(); g.globalAlpha = a;
    for (i = 6; i >= 1; i--) { q = at(e.P, e.d - i * 9); X = Math.round(q[0]) + (fin ? Math.round((Math.random() - 0.5) * 2) : 0); Y = Math.round(q[1]) - 6 + Math.round(Math.sin(t * 0.08 + i) * 2); g.fillStyle = 'rgba(10,4,20,0.5)'; g.beginPath(); g.ellipse(X, Y + 7, 13 - i, 3, 0, 0, PI * 2); g.fill(); g.fillStyle = hit ? '#ffffff' : i % 2 ? '#2a1050' : '#1c0b33'; g.beginPath(); g.arc(X, Y, 13 - i, 0, PI * 2); g.fill(); g.strokeStyle = '#6a2ab8'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, 13 - i, PI * 1.1, PI * 1.9); g.stroke(); }
    X = Math.round(e.x) + (fin ? Math.round((Math.random() - 0.5) * 2) : 0); Y = Math.round(e.y) - 10;
    g.fillStyle = 'rgba(10,4,20,0.5)'; g.beginPath(); g.ellipse(X, Y + 11, 17, 4, 0, 0, PI * 2); g.fill();
    g.strokeStyle = '#2a1050'; g.lineWidth = 3; g.lineCap = 'round';
    for (i = 0; i < 4; i++) { var s2 = i < 2 ? -1 : 1, ex = X + s2 * (18 + (i % 2) * 6) + Math.sin(t * 0.06 + i * 1.7) * 3, ey = Y - 6 - (i % 2) * 12 + Math.cos(t * 0.05 + i) * 3 - (wind ? 6 : 0); g.beginPath(); g.moveTo(X + s2 * 9, Y - 4); g.quadraticCurveTo(X + s2 * 16, Y - 18, ex, ey); g.stroke(); g.fillStyle = wind ? '#ff5a7a' : '#8a3ad8'; g.fillRect(ex - 1, ey - 1, 3, 3); }
    g.fillStyle = hit ? '#ffffff' : '#1c0b33'; g.beginPath(); g.arc(X, Y, 16, 0, PI * 2); g.fill(); g.strokeStyle = '#6a2ab8'; g.lineWidth = 1; g.beginPath(); g.arc(X, Y, 16, PI * 1.05, PI * 1.95); g.stroke();
    g.fillStyle = '#3a1a66'; g.beginPath(); g.moveTo(X - 10, Y - 11); g.lineTo(X - 15, Y - 24); g.lineTo(X - 4, Y - 14); g.closePath(); g.fill(); g.beginPath(); g.moveTo(X + 10, Y - 11); g.lineTo(X + 15, Y - 24); g.lineTo(X + 4, Y - 14); g.closePath(); g.fill();
    g.fillStyle = wind ? '#ff3a5a' : fin ? '#7af3ff' : '#ffd24a'; g.beginPath(); g.ellipse(X, Y - 2, 7, (t % 170) < 6 ? 1 : 4.5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#12061f'; g.fillRect(X - 1, Y - 6, 3, 8);
    g.fillStyle = '#ff4ad0'; for (i = -2; i <= 2; i++) g.fillRect(X + i * 3, Y + 8 + (i % 2 ? 1 : 0), 2, 2);
    if (e.freeze > 0) { g.fillStyle = 'rgba(255,255,255,0.4)'; g.beginPath(); g.arc(X, Y, 17, 0, PI * 2); g.fill(); }
    if (fin) { var u = Math.min(1, Z.seq / 50); g.globalAlpha = a * Math.min(1, Z.seq / 20); g.strokeStyle = '#7af3ff'; g.lineWidth = 2; for (i = 0; i < 4; i++) { g.beginPath(); g.moveTo(X - 28 * u, Y + 10 - i * 9); g.lineTo(X + 28 * u, Y - 18 + i * 9); g.stroke(); } }
    g.restore();
  }
  function drawBossHome(g, t) {      // 根の間の奥に居すわる、根の本体
    var B = Z.boss, a = B.walk ? 0.35 * B.a : B.a, bx = B.x, by = B.y + 6, sw = Math.sin(t * 0.03) * 2, i, k, rage = B.act === 'bind';
    if (a <= 0.01) return;
    g.save(); g.globalAlpha = a;
    g.fillStyle = '#12061f'; g.beginPath(); g.ellipse(bx, by, 34, 9, 0, 0, PI * 2); g.fill(); g.strokeStyle = '#8a3ad8'; g.lineWidth = 1; g.stroke();
    g.strokeStyle = '#2a1050'; g.lineWidth = 4; g.lineCap = 'round';
    for (k = 0; k < 6; k++) { var s2 = k < 3 ? -1 : 1, ex = bx + s2 * (22 + (k % 3) * 9) + Math.sin(t * 0.05 + k * 1.7) * 4, ey = by - 12 - (k % 3) * 16 + Math.cos(t * 0.04 + k) * 4 - (rage ? 6 : 0); g.beginPath(); g.moveTo(bx + s2 * 12, by - 14); g.quadraticCurveTo(bx + s2 * 24, by - 36 - (k % 3) * 5, ex, ey); g.stroke(); g.fillStyle = rage ? '#ff5a7a' : '#8a3ad8'; g.fillRect(ex - 1, ey - 1, 3, 3); }
    if (!B.walk) {
      g.fillStyle = '#1c0b33'; g.beginPath(); g.ellipse(bx - 16 + sw * 0.5, by - 8, 13, 11, 0, 0, PI * 2); g.ellipse(bx + 16 + sw * 0.5, by - 8, 13, 11, 0, 0, PI * 2); g.fill();
      g.beginPath(); g.ellipse(bx + sw, by - 22, 22, 21, 0, 0, PI * 2); g.fill(); g.strokeStyle = '#6a2ab8'; g.lineWidth = 1; g.beginPath(); g.ellipse(bx + sw, by - 22, 22, 21, 0, PI * 1.05, PI * 1.95); g.stroke();
      g.fillStyle = '#3a1a66'; g.beginPath(); g.moveTo(bx - 14 + sw, by - 36); g.lineTo(bx - 22 + sw, by - 54); g.lineTo(bx - 6 + sw, by - 41); g.closePath(); g.fill(); g.beginPath(); g.moveTo(bx + 14 + sw, by - 36); g.lineTo(bx + 22 + sw, by - 54); g.lineTo(bx + 6 + sw, by - 41); g.closePath(); g.fill();
      g.fillStyle = rage ? '#ff3a5a' : '#ffd24a'; g.beginPath(); g.ellipse(bx + sw, by - 24, 9, (t % 180) < 6 ? 1 : 5.5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#12061f'; g.fillRect(bx - 1 + sw, by - 29, 3, 10);
      g.fillStyle = '#ff4ad0'; for (i = -3; i <= 3; i++) g.fillRect(bx + i * 3 + sw, by - 10 + (i % 2 ? 1 : 0), 2, 2);
    }
    if (B.act && B.tgt) { var u = 1 - B.actT / 80; g.strokeStyle = 'rgba(255,74,208,' + (0.3 + 0.5 * u) + ')'; g.lineWidth = 1; g.setLineDash([3, 3]); g.beginPath(); g.moveTo(bx + 26, by - 16); g.lineTo(B.tgt.x, B.tgt.y - 6); g.stroke(); g.setLineDash([]); g.strokeStyle = '#ff4ad0'; g.beginPath(); g.arc(B.tgt.x, B.tgt.y - 6, 12 - 6 * u, 0, PI * 2); g.stroke(); }
    g.restore();
  }
  function drawSpring(g, t) {
    var L = LV[Z.lv], x = L.spring[0], y = L.spring[1], u = clamp(Z.spring / SPRING, 0, 1), cl = Math.max(Z.cleanA, Z.sealA), r = Math.round(60 + (1 - u) * 90), gg = Math.round(200 * u + 40), b = 255, i, k, n = L.waves.length, gr;
    gr = g.createRadialGradient(x, y, 2, x, y, 44); gr.addColorStop(0, 'rgba(' + r + ',' + gg + ',' + b + ',' + (0.4 + cl * 0.3) + ')'); gr.addColorStop(1, 'rgba(' + r + ',' + gg + ',' + b + ',0)'); g.fillStyle = gr; g.fillRect(x - 46, y - 46, 92, 92);
    g.fillStyle = '#0c1a3a'; g.beginPath(); g.ellipse(x, y, 17, 8, 0, 0, PI * 2); g.fill();
    g.fillStyle = 'rgb(' + Math.round(r * 0.7) + ',' + gg + ',' + b + ')'; g.beginPath(); g.ellipse(x, y, 15, 6.5, 0, 0, PI * 2); g.fill();
    g.strokeStyle = 'rgba(255,255,255,0.7)'; g.lineWidth = 1; for (i = 0; i < 2; i++) { k = ((t * 0.02 + i * 0.5) % 1); g.globalAlpha = 1 - k; g.beginPath(); g.ellipse(x, y, 3 + k * 11, 1 + k * 5, 0, 0, PI * 2); g.stroke(); } g.globalAlpha = 1;
    g.fillStyle = '#ffffff'; g.fillRect(x - 6 + ((t >> 3) % 5) * 3, y - 2, 1, 1); g.fillRect(x + 5 - ((t >> 4) % 4) * 3, y + 2, 1, 1);
    for (i = 0; i < n; i++) {      // 結界の進み（波をしのぐごとに、光の弧が増える）
      k = -PI / 2 + i * (PI * 2 / n); g.strokeStyle = i < Z.wave || Z.sealA > 0 ? '#7af3ff' : 'rgba(122,243,255,0.22)'; g.lineWidth = i < Z.wave ? 1.5 : 1;
      g.beginPath(); g.ellipse(x, y, 23, 11, 0, k + 0.08, k + PI * 2 / n - 0.08); g.stroke();
    }
    for (i = 0; i < Z.barrier; i++) { g.strokeStyle = 'rgba(154,168,255,' + (0.5 + 0.2 * Math.sin(t * 0.08 + i)) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(x, y - 2, 27 + i * 3, 14 + i * 2, 0, PI, PI * 2); g.stroke(); }
    if (cl > 0) { g.fillStyle = 'rgba(190,240,255,' + cl * 0.5 + ')'; g.fillRect(x - 3, y - 120, 6, 120); g.fillStyle = 'rgba(255,255,255,' + cl * 0.7 + ')'; g.fillRect(x - 1, y - 120, 2, 120); }
  }
  function draw() {
    var g = gLo, h = gHi, t = Z.t + Z.idleT, L = LV[Z.lv], i, s, e, q, u, k, near = Z.state === 'play' && !Z.pre ? nearSpot(18) : null, list = [], D, m = Z.menu, rr;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    g.drawImage(BGS[Z.lv], 0, 0);
    drawSpring(g, t);
    // 暗がり（背景だけを暗くして、主人公・道具・水脈のまわりを照らす）
    gDk.globalCompositeOperation = 'source-over'; gDk.clearRect(0, 0, W, H); gDk.fillStyle = 'rgba(3,4,18,' + (Z.lv === 0 ? 0.4 : 0.54) + ')'; gDk.fillRect(0, 0, W, H); gDk.globalCompositeOperation = 'destination-out';
    function lite(x, y, r2, a2) { var gr = gDk.createRadialGradient(x, y, 1, x, y, r2); gr.addColorStop(0, 'rgba(0,0,0,' + a2 + ')'); gr.addColorStop(1, 'rgba(0,0,0,0)'); gDk.fillStyle = gr; gDk.fillRect(x - r2, y - r2, r2 * 2, r2 * 2); }
    lite(Z.px, Z.py - 8, 56, 0.95); lite(L.spring[0], L.spring[1], 64, 0.9);
    if (Z.lv === 0) lite(470, 150, 150, 0.8);
    for (i = 0; i < Z.spots.length; i++) { s = Z.spots[i]; lite(s.x, s.y - 6, s.tw ? 34 : 18, s.tw ? 0.8 : 0.5); }
    for (i = 0; i < Z.items.length; i++) lite(Z.items[i].x, Z.items[i].y, 14, 0.7);
    g.drawImage(cvDk, 0, 0);
    // 根の穴の光
    L.paths.forEach(function (pp, n) { if (L.boss && n === 0) return; var x = pp[0][0] - 4, y = pp[0][1]; g.fillStyle = 'rgba(192,112,255,' + (0.25 + 0.15 * Math.sin(t * 0.07 + n)) + ')'; g.beginPath(); g.ellipse(x, y, 8, 4.5, 0, 0, PI * 2); g.fill(); g.fillStyle = '#ff4ad0'; g.fillRect(x - 5 + ((t >> 3) % 6) * 2, y - 1 - ((t >> 2) % 7), 1, 2); });
    // 足場
    for (i = 0; i < Z.spots.length; i++) {
      s = Z.spots[i]; u = 0.5 + 0.3 * Math.sin(t * 0.08 + i);
      if (!s.tw) { g.strokeStyle = 'rgba(160,230,255,' + (s === near ? 1 : u * 0.8) + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(s.x, s.y, 8, 4, 0, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(160,230,255,' + (s === near ? 0.45 : 0.14) + ')'; g.fill(); g.fillStyle = 'rgba(220,245,255,' + (s === near ? 1 : u) + ')'; g.fillRect(s.x - 2, s.y, 5, 1); g.fillRect(s.x, s.y - 2, 1, 5); }
      else if (s === near) { g.strokeStyle = '#ffffff'; g.lineWidth = 1; g.beginPath(); g.ellipse(s.x, s.y, 10, 5, 0, 0, PI * 2); g.stroke(); }
    }
    if (Z.boss) drawBossHome(g, t);
    // 道具と魔物を、奥から順に
    for (i = 0; i < Z.spots.length; i++) if (Z.spots[i].tw) list.push([Z.spots[i].y, 0, Z.spots[i].tw]);
    for (i = 0; i < Z.ens.length; i++) list.push([Z.ens[i].y, 1, Z.ens[i]]);
    list.sort(function (a, b) { return a[0] - b[0]; });
    for (i = 0; i < list.length; i++) { q = list[i]; if (q[1]) drawEnemy(g, q[2], t); else drawTower(g, q[2].type, q[2].lv, q[2].x, q[2].y, t + q[2].x, q[2].fx, q[2].bound); }
    if (Z.lv === 1) pillar(g, 256, 163, 30);      // 幸福の門の、手前の柱
    // しずく
    for (i = 0; i < Z.items.length; i++) { q = Z.items[i]; if (q.fall > 0) { h.fillStyle = '#9fe9ff'; h.fillRect(Math.round(q.x), Math.round(q.y - q.fall * 5), 1, 4); continue; } if (q.t < 120 && (q.t >> 3) % 2) continue; u = Math.round(Math.sin(t * 0.12 + q.x) * 1.2); h.fillStyle = 'rgba(159,233,255,0.35)'; h.beginPath(); h.ellipse(q.x, q.y, 5, 2, 0, 0, PI * 2); h.fill(); h.fillStyle = '#9fe9ff'; h.fillRect(Math.round(q.x) - 2, Math.round(q.y) - 6 - u, 4, 4); h.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 8 - u, 2, 2); h.fillStyle = '#ffffff'; h.fillRect(Math.round(q.x) - 1, Math.round(q.y) - 5 - u, 1, 2); }
    // とどく範囲（足場のそば・選んでいる間）
    s = m ? m.s : near;
    if (s && (s.tw || m)) { D = m && !s.tw ? TW[m.items[m.sel]] : s.tw ? TW[s.tw.type] : null; if (D) { rr = D.range[s.tw ? Math.min(2, s.tw.lv - 1 + (m && m.items[m.sel] === 'up' ? 1 : 0)) : 0]; h.strokeStyle = D.col; h.globalAlpha = 0.55 + 0.2 * Math.sin(t * 0.15); h.lineWidth = 1; h.setLineDash([3, 3]); h.beginPath(); h.arc(s.x, s.y - 2, rr, 0, PI * 2); h.stroke(); h.setLineDash([]); h.globalAlpha = 0.08; h.fillStyle = D.col; h.fill(); h.globalAlpha = 1; } }
    Z.beams.forEach(function (b) { var v = b.t / b.T; h.globalAlpha = v; h.strokeStyle = b.c; h.lineWidth = b.w; h.beginPath(); h.moveTo(b.x0, b.y0); h.lineTo(b.x1, b.y1); h.stroke(); if (b.bat) { var bx = b.x0 + (b.x1 - b.x0) * (1 - v), by = b.y0 + (b.y1 - b.y0) * (1 - v); h.globalAlpha = 1; h.fillStyle = '#1a2a4a'; h.fillRect(bx - 2, by - 1, 4, 2); h.fillStyle = '#7ad8ff'; h.fillRect(bx, by - 1, 1, 1); } else { h.strokeStyle = '#ffffff'; h.lineWidth = 0.6; h.stroke(); } h.globalAlpha = 1; });
    Z.rings.forEach(function (q2) { var v = q2.t / 22; h.strokeStyle = q2.c; h.globalAlpha = 1 - v; h.lineWidth = 1; h.beginPath(); h.arc(q2.x, q2.y, 3 + (q2.r - 3) * v, 0, PI * 2); h.stroke(); h.globalAlpha = 1; });
    Z.fx.forEach(function (f) { h.fillStyle = f.c; h.globalAlpha = Math.min(1, f.t / 10); h.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }); h.globalAlpha = 1;
    if (Z.state === 'finish' && Z.seq >= 60 && Z.seq < 96 && Z.boss) {      // 紅蒼交錯
      e = Z.boss.ent; u = (Z.seq - 60) / 36; var cx = e ? e.x : Z.boss.x, cy = (e ? e.y : Z.boss.y) - 10; h.lineCap = 'round'; h.globalAlpha = 1 - u * 0.8;
      [[COL.kurenai, -1], [COL.aoi, 1]].forEach(function (c) { var Ln = 64 * Math.min(1, u * 3); h.strokeStyle = c[0]; h.lineWidth = 5; h.beginPath(); h.moveTo(cx - c[1] * Ln, cy + Ln * 0.6); h.lineTo(cx + c[1] * Ln, cy - Ln * 0.6); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 1.5; h.stroke(); });
      h.globalAlpha = 1;
    }
    if (Z.state === 'fail') { u = Math.min(1, Z.seq / 60); h.fillStyle = 'rgba(60,10,90,' + 0.4 * u + ')'; h.fillRect(0, 0, W, H); }
    if (Z.white > 0) { h.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; h.fillRect(0, 0, W, H); }
  }
  // 細かい層: 咲・姉妹・紅と蒼
  function npc(F, img, f, x, y, face, k) { if (!img || !img.complete || !f) return; F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(x, y, 7, 2.2, 0, 0, PI * 2); F.fill(); F.save(); F.translate(x, y); F.scale(face * k, k); F.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function himFrame(t) {
    var Fr = window.REBELL_HIMARI.frames, n = Z.him, tk = G.talk, ln = G.state === 'talk' && tk && tk.lines && tk.lines[tk.i];
    if (n.mode === 'in') return Fr.walk[(t >> 3) % 4];
    if (n.pose === 'shoot') return n.t > 34 ? Fr.ready[Math.min(2, (46 - n.t) >> 2)] : n.t > 14 ? Fr.shoot[Math.min(2, (34 - n.t) / 7 | 0)] : Fr.shoot[3];
    if (n.pose === 'surprise') return Fr.surprise[1];
    if (n.pose === 'victory') return Fr.victory[(t >> 4) % 2];
    if (n.pose === 'talk' || (ln && ln.who === 'himari')) return Fr.talk[(t >> 4) % 2];
    return Fr.idle[(t >> 4) % 4];
  }
  function leoFrame(t) {
    var Fr = window.REBELL_LEONA.frames, n = Z.leo;
    if (n.mode === 'in') return Fr.walk[(t >> 3) % 4];
    if (n.pose === 'support') return Fr.support[Math.min(3, (70 - n.t) / 9 | 0)];
    if (n.pose === 'device') return Fr.device[(t >> 3) % 3];
    if (n.pose === 'surprise') return Fr.surprise[0];
    if (n.pose === 'victory') return Fr.victory[(t >> 4) % 2];
    if (Z.state === 'play' && Z.phase === 'wave') return Fr.cast[1 + ((t >> 3) % 2)];      // 波のあいだは、結界を張りつづけている
    return Fr.idle[(t >> 4) % 4];
  }
  function heroFrame(who, me) {
    var t = Z.t + Z.idleT;
    if (me && (Z.state === 'over' || Z.state === 'lost')) return R.frame(who, 'down', Math.min(2, Z.overA >> 3));
    if (me && Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (me && Z.atk > 0) { var u = 1 - Z.atk / ST[who].anim; return who === 'aoi' ? R.frame(who, 'atk', [1, 4, 3][Math.min(2, u * 3 | 0)]) : R.frame(who, 'atk', Math.min(R.SPR[who].atk.length - 1, u * R.SPR[who].atk.length | 0)); }
    if ((me ? Z.moving : Z.part.moving) && Z.state === 'play' && !Z.menu) return R.frame(who, 'run', ((Z.walkA / 4) | 0) % 4);
    return R.frame(who, 'idle', ((t >> 4) + (me ? 0 : 2)) % 4);
  }
  function drawChars(F, SCALE, ox, oy) {
    var p = G.pl, who = p.who, ow = other(who), t = Z.t + Z.idleT, q = Z.part, D = window.REBELL_SAKI, L = [];
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
    if (D && sakiImg) L.push([Z.saki.y, function () { npc(F, sakiImg, D.frames.idle[(t >> 4) % D.frames.idle.length], Z.saki.x, Z.saki.y, -1, 0.36); }]);
    if (window.REBELL_HIMARI && Z.him.mode !== 'off') L.push([Z.him.y, function () { npc(F, himImg, himFrame(t), Z.him.x, Z.him.y, Z.him.face, 0.36); }]);
    if (window.REBELL_LEONA && Z.leo.mode !== 'off') L.push([Z.leo.y, function () { npc(F, leoImg, leoFrame(t), Z.leo.x, Z.leo.y, Z.leo.face, 0.4); }]);
    if (R.SPR[ow] && !p.chars[ow].down) L.push([q.py, function () { F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(q.px, q.py, 6, 2, 0, 0, PI * 2); F.fill(); R.drawFrame(F, heroFrame(ow, false), q.px, q.py, HS, q.face); }]);
    L.push([Z.py + 0.1, function () {
      F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(Z.px, Z.py, 6, 2, 0, 0, PI * 2); F.fill();
      if (!(Z.inv > 0 && Z.hurtT <= 0 && (Z.inv >> 2) % 2 && Z.state === 'play')) R.drawFrame(F, heroFrame(who, true), Z.px, Z.py, HS, Z.face, Z.swT > 12 ? '#ffffff' : null);
      if (Z.atk > 0) { var s = ST[who], u = 1 - Z.atk / s.anim, a = Z.atkA; F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 3 : 1.8; F.beginPath(); F.arc(Z.px, Z.py - 8, s.rng - 4, a - s.arc + u * 0.5, a + s.arc + u * 0.5); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 0.8; F.stroke(); F.globalAlpha = 1; }
    }]);
    L.sort(function (a, c) { return a[0] - c[0]; }).forEach(function (e) { e[1](); });
    F.restore();
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, t = Z.t + Z.idleT, s = Z.state === 'play' && !Z.menu && !Z.pre ? nearSpot(18) : null, c;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, q.x * 4, q.y * 4, q.big ? 40 : 28, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
    Z.ens.forEach(function (e) { if (!e.dead && e.wind > 0) U.T(F, '！', e.x * 4, (e.y - e.D.r * 2 - 12) * 4, 40, (t >> 2) % 2 ? '#ff5a7a' : '#ffffff', 'center', U.font, '#120a30', 6); });
    if (s) {      // 足場のそばの案内
      if (!s.tw) U.T(F, 'K：置く', s.x * 4, (s.y - 12) * 4, 24, '#dff6ff', 'center', U.font, '#120a30', 5);
      else if (s.tw.bound > 0) U.T(F, 'J：根を斬る！', s.x * 4, (s.y - 30) * 4, 26, (t >> 3) % 2 ? '#ff8ad0' : '#ffffff', 'center', U.font, '#120a30', 5);
      else { c = s.tw.lv < 3 ? TW[s.tw.type].cost[s.tw.lv] : 0; U.T(F, s.tw.lv < 3 ? 'K：強くする（' + c + '）' : 'K：しまう', s.x * 4, (s.y - 30) * 4, 22, c && Z.drops < c ? '#a8a0c8' : '#dff6ff', 'center', U.font, '#120a30', 5); }
    }
    if (Z.fade > 0.01) { F.globalAlpha = Z.fade; F.fillStyle = '#06041a'; F.fillRect(0, 0, 1920, 1080); F.globalAlpha = 1; }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function faceIcon(g2, who, x, y) {
    var U = R.UI, im = ICON[who];
    if (who === 'kurenai' || who === 'aoi') { if (U.drawFace) U.drawFace(g2, who, 'normal', 'hud', x, y + 14, 88, 60); }
    else if (im && im.complete && im.naturalWidth) { if (who === 'saki') g2.drawImage(im, x, y + 14, 88, 60); else g2.drawImage(im, x + 4, y, 80, 88); }
  }
  function towerIcon(type, lv) {      // メニューに出す道具の絵（小さな絵を、あとで大きく写す）
    var k = type + lv, a;
    if (!TICON[k]) { a = mk(28, 32); drawTower(a[1], type, lv, 14, 27, 0, 0, 0); TICON[k] = a[0]; }
    return TICON[k];
  }
  var KEYS = [['歩く', '← → ↑ ↓'], ['斬る', 'J'], ['道具を置く・強くする', 'K（足場の上で）'], ['次の波を呼ぶ', 'Space'], ['ひまりの大フラッシュ', 'U'], ['交代', 'Q'], ['回復薬', '1']];
  function drawMenu(g2) {
    var U = R.UI, m = Z.menu, s = m.s, n = m.items.length, cw = 330, x0 = 960 - (n * cw + (n - 1) * 16) / 2, y0 = 690, i, it, D, c, x, on, ok, tw = s.tw, lv;
    g2.fillStyle = 'rgba(6,2,20,0.45)'; g2.fillRect(0, 0, 1920, 1080);
    U.T(g2, tw ? TW[tw.type].name + '（' + tw.lv + ' 段階め）' : 'どの道具を置く？', 960, y0 - 26, 34, '#ffffff', 'center', U.MIN || U.font, '#120a30', 7);
    for (i = 0; i < n; i++) {
      it = m.items[i]; on = i === m.sel; x = x0 + i * (cw + 16); D = it === 'up' || it === 'sell' ? TW[tw.type] : TW[it]; c = it === 'sell' ? refund(tw) : itemCost(it, s); ok = it === 'sell' || Z.drops >= c; lv = it === 'up' ? tw.lv + 1 : it === 'sell' ? tw.lv : 1;
      g2.fillStyle = on ? 'rgba(30,24,80,0.96)' : 'rgba(18,10,48,0.9)'; g2.fillRect(x, y0, cw, 230); g2.strokeStyle = on ? (m.no > 0 ? '#ff6a7a' : D.col) : 'rgba(255,255,255,0.3)'; g2.lineWidth = on ? 5 : 2; g2.strokeRect(x, y0, cw, 230);
      g2.imageSmoothingEnabled = false; g2.globalAlpha = it === 'sell' ? 0.6 : 1; g2.drawImage(towerIcon(it === 'up' || it === 'sell' ? tw.type : it, lv), x + 12, y0 + 12, 28 * 3.4, 32 * 3.4); g2.globalAlpha = 1;
      U.T(g2, it === 'up' ? '強くする' : it === 'sell' ? 'しまう' : D.name, x + 116, y0 + 46, it === 'up' || it === 'sell' ? 32 : 26, on ? '#ffffff' : '#c8c0f0', 'left', U.MIN || U.font, '#120a30', 5);
      U.T(g2, it === 'sell' ? 'しずく +' + c : 'しずく ' + c, x + 116, y0 + 92, 30, it === 'sell' ? '#9dffb0' : ok ? '#9fe9ff' : '#ff6a7a', 'left', U.font, '#120a30', 5);
      if (it === 'up') { U.T(g2, '→ ' + lv + ' 段階め', x + 20, y0 + 152, 24, '#ffe08a', 'left', U.font, '#120a30', 4); U.T(g2, tw.type === 'cam' ? 'とどく広さ・おそくする力 ↑' : tw.type === 'pil' ? (lv === 3 ? '威力 ↑　固い殻をつらぬく' : '威力・速さ ↑') : (lv === 3 ? '威力 ↑　2 体を同時に' : '威力・速さ ↑'), x + 20, y0 + 192, 22, '#c8c0f0', 'left', U.font, '#120a30', 4); }
      else if (it === 'sell') { U.T(g2, '使ったしずくの 6 割が戻る', x + 20, y0 + 152, 22, '#c8c0f0', 'left', U.font, '#120a30', 4); }
      else D.desc.forEach(function (ln, k) { U.T(g2, ln, x + 20, y0 + 152 + k * 38, 22, '#c8c0f0', 'left', U.font, '#120a30', 4); });
      if (!ok && on) U.T(g2, 'しずくが足りない', x + cw / 2, y0 + 262, 24, '#ff6a7a', 'center', U.font, '#120a30', 5);
    }
    if (m.no > 0) m.no--;
    U.T(g2, '← →  えらぶ　　　K / J  決定　　　U / ↓  やめる', 960, y0 + 300, 24, '#bfe4ff', 'center', U.font, '#120a30', 5);
  }
  function drawHud(g2) {
    var U = R.UI, p = G.pl, L = LV[Z.lv], n = L.waves.length, i, B = Z.boss, e;
    if (G.state === 'talk') return;
    // 左上: 二人の体力
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 16, 368, 196); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 16, 368, 196);
    ['kurenai', 'aoi'].forEach(function (k, m) {
      var c = p.chars[k], y = 28 + m * 70, on = p.who === k;
      g2.globalAlpha = on ? 1 : 0.6;
      if (U.drawFace) U.drawFace(g2, k, 'normal', 'hud', 26, y, 84, 56);
      U.T(g2, NM[k], 122, y + 26, 28, COL[k], 'left', U.MIN || U.font, '#120a30', 5); if (c.down) U.T(g2, 'DOWN', 122, y + 54, 20, '#ff6a7a', 'left', U.font, '#120a30', 4);
      bar(g2, 172, y + 8, 196, 18, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff4a5e' : '#5aff8a', c.hp / c.max < 0.3 ? '#ff9a6a' : '#b8ffd0');
      U.T(g2, k === 'kurenai' ? '大振りで まとめて斬る' : '走るのも斬るのも速い', 172, y + 52, 20, '#c8c0f0', 'left', U.font, '#120a30', 4);
      g2.globalAlpha = 1;
    });
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 30, 174, 22, 28); U.T(g2, '×' + (p.potions || 0), 60, 200, 26, '#ffffff', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 368, 200, 22, '#ffffff', 'right', U.font, '#120a30', 5);
    // 上のまん中: 面の名前と波
    U.T(g2, '第 ' + (Z.lv + 1) + ' 面　' + L.name, 960, 48, 34, '#ffffff', 'center', U.MIN || U.font, '#120a30', 7);
    e = B && B.walk ? B.ent : null;
    if (e && !e.dead && Z.state === 'play') { U.T(g2, '根の本体', 700, 98, 24, '#ff8ad0', 'right', U.MIN || U.font, '#120a30', 5); bar(g2, 716, 80, 520, 16, e.hp / e.max, '#c070ff', '#ff4ad0'); }
    else if (Z.state === 'play' || Z.state === 'ready') {
      for (i = 0; i < n; i++) { g2.fillStyle = i < Z.wave ? '#7af3ff' : i === Z.wave && Z.phase === 'wave' ? '#ff8ad0' : 'rgba(255,255,255,0.25)'; g2.fillRect(960 - n * 22 + i * 44 + 4, 66, 36, 8); }
      if (Z.state === 'play') {
        if (Z.phase === 'prep') U.T(g2, '第 ' + (Z.wave + 1) + ' 波まで ' + Math.ceil(Z.prepT / 60) + ' 秒　（Space で すぐ呼ぶ）', 960, 110, 24, (Z.t >> 4) % 2 ? '#ffffff' : '#bfe4ff', 'center', U.font, '#120a30', 5);
        else U.T(g2, '第 ' + (Z.wave + 1) + ' 波 / ' + n + '　　魔物 ' + alive(), 960, 110, 24, '#ffb0e0', 'center', U.font, '#120a30', 5);
      }
    }
    // 右上: しずく・水の清らかさ・姉妹の技・時間
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1536, 16, 368, 312); g2.strokeStyle = '#7ad8ff'; g2.lineWidth = 3; g2.strokeRect(1536, 16, 368, 312);
    g2.fillStyle = '#9fe9ff'; g2.beginPath(); g2.moveTo(1574, 30); g2.quadraticCurveTo(1596, 58, 1574, 70); g2.quadraticCurveTo(1552, 58, 1574, 30); g2.fill(); g2.fillStyle = '#ffffff'; g2.fillRect(1566, 52, 4, 8);
    U.T(g2, 'しずく', 1606, 62, 28, '#9fe9ff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, '' + Z.drops, 1884, 70, 50, '#ffffff', 'right', U.font, '#120a30', 7);
    U.T(g2, '水の清らかさ', 1556, 112, 22, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, Z.spring + ' / ' + SPRING, 1884, 112, 24, Z.spring <= 8 ? '#ff6a7a' : '#dff2ff', 'right', U.font, '#120a30', 5);
    bar(g2, 1556, 124, 328, 14, Z.spring / SPRING, Z.spring <= 8 ? '#c070ff' : '#37e6ff', Z.spring <= 8 ? '#ff4ad0' : '#bff6ff');
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1552, 152, 336, 2);
    U.T(g2, 'ひまりの大フラッシュ（U）', 1556, 190, 22, COL.himari, 'left', U.font, '#120a30', 5); U.T(g2, '×' + Z.flashN, 1884, 192, 32, Z.flashN ? '#ffffff' : '#7a7498', 'right', U.font, '#120a30', 5);
    U.T(g2, 'レオナの結界', 1556, 232, 22, COL.leona, 'left', U.font, '#120a30', 5); U.T(g2, '×' + Z.barrier, 1884, 234, 32, Z.barrier ? '#ffffff' : '#7a7498', 'right', U.font, '#120a30', 5);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1552, 250, 336, 2);
    U.T(g2, 'TIME', 1556, 288, 22, '#bfe4ff', 'left', U.SERIF || U.font, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1884, 292, 32, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, 'やり直し ' + Z.miss, 1556, 318, 18, '#c8c0f0', 'left', U.font, '#120a30', 4);
    // ひとこと（画面の下の細い帯）
    if (Z.speech && !Z.paused && !Z.menu) {
      var S = Z.speech, two = S.text.length > 1, c = COL[S.who] || '#ffffff';
      g2.fillStyle = 'rgba(18,10,48,0.88)'; g2.fillRect(420, 962, 1080, 104); g2.strokeStyle = c; g2.lineWidth = 3; g2.strokeRect(420, 962, 1080, 104);
      faceIcon(g2, S.who, 430, 970);
      if (!two) U.T(g2, NM[S.who] || '', 536, 998, 22, c, 'left', U.MIN || U.font, '#120a30', 5);
      S.text.forEach(function (ln, m) { U.T(g2, ln, 536, (two ? 1006 : 1042) + m * 42, 30, '#ffffff', 'left', U.font, '#120a30', 5); });
    }
    if (Z.menu && !Z.paused) drawMenu(g2);
    // 操作の説明（1 面めの始めと、ポーズのあいだ）
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.5)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 330, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 960, 400, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if ((Z.state === 'play' && Z.lv === 0 && Z.wave === 0 && Z.phase === 'prep' && !Z.miss && !Z.menu) || Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.82)'; g2.fillRect(24, 776, 564, 284); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(24, 776, 564, 284);      // 左下（1 面めは岩だけの所。水脈のそばの人物に かからない）
      KEYS.forEach(function (k, m) { U.T(g2, k[0], 42, 814 + m * 37, 23, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 570, 814 + m * 37, 23, '#bfe4ff', 'right', U.font, '#120a30', 4); });
    }
    // 題
    if (Z.banner && !Z.paused && !Z.menu) {
      var B2 = Z.banner, u = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(6,10,40,0.66)'; g2.fillRect(0, 460, 1920, 110); g2.fillStyle = B2.c; g2.fillRect(0, 460, 1920, 4); g2.fillRect(0, 566, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 538, 62, B2.c, 'center', U.MIN || U.font, '#120a30', 10); g2.globalAlpha = 1;
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 入口
  R.TDef = {
    ckText: 'ENTER でこの面から再開',      // ゲームオーバーの画面の案内（60_hud.js）
    pad: 'tdef',      // タッチでは、十字（上下つき）と、斬る・置く・波を呼ぶ・フラッシュ・交代・薬を出す（90_main.js・template.html の #touch.tdef）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tdef'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む
    start: function (fromCheckpoint, talkKey) {
      var a, k;
      if (!cvLo) { a = mk(W, H); cvLo = a[0]; gLo = a[1]; a = mk(W, H); cvHi = a[0]; gHi = a[1]; a = mk(W, H); cvDk = a[0]; gDk = a[1]; }
      if (!himImg && window.REBELL_HIMARI) { himImg = new Image(); himImg.src = window.REBELL_HIMARI.img; k = new Image(); k.src = window.REBELL_HIMARI.icons.normal; ICON.himari = k; }
      if (!leoImg && window.REBELL_LEONA) { leoImg = new Image(); leoImg.src = window.REBELL_LEONA.img; k = new Image(); k.src = window.REBELL_LEONA.icons.normal; ICON.leona = k; }
      if (!sakiImg && window.REBELL_SAKI) { sakiImg = new Image(); sakiImg.src = window.REBELL_SAKI.img; if (window.REBELL_SAKI.pics && window.REBELL_SAKI.pics.normal) { k = new Image(); k.src = window.REBELL_SAKI.pics.normal; ICON.saki = k; } }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); setLevel(ckpt);
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'play'; Z.pre = false; Z.him.mode = Z.leo.mode = 'post'; Z.him.x = Z.him.tx; Z.leo.x = Z.leo.tx; stageBgm();
        banner(fromCk ? '第 ' + (Z.lv + 1) + ' 面　' + LV[Z.lv].name : '道具を置いて、島の水を守れ', '#bfe4ff', 150); intro(Z.lv, fromCk);
      };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.pre = true; Z.him.mode = Z.leo.mode = 'off'; stageBgm(); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { if (Z.menu && !Z.paused) { Z.menu = null; R.snd('select'); } else { Z.paused = !Z.paused; R.snd('select'); } } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z && Z.state === 'play' && !Z.menu) { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; common(); talkScene(); },      // 会話・クリア・ゲームオーバーのあいだ
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      drawChars(F, SCALE, ox, oy);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, ms = Z ? Z.miss : 0, lk = Z ? Z.leaks : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 1020 ? 3 : sec <= 1260 ? 2 : sec <= 1560 ? 1 : 0, mp = ms === 0 ? 3 : ms <= 1 ? 2 : ms <= 3 ? 1 : 0, lp = lk === 0 ? 3 : lk <= 5 ? 2 : lk <= 12 ? 1 : 0;
      var hp = Math.max(0, (h <= 3 ? 3 : h <= 8 ? 2 : h <= 15 ? 1 : 0) - retry), total = tp + mp + lp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['やり直した面', ms + ' 回', mp], ['水脈に届いた魔物', lk + ' 体', lp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () {
      if (!Z) return null;
      return { t: Z.t, state: Z.state, phase: Z.phase, lv: Z.lv, wave: Z.wave, waves: LV[Z.lv].waves.length, prepT: Z.prepT, drops: Z.drops, spring: Z.spring, flashN: Z.flashN, barrier: Z.barrier, px: Z.px, py: Z.py, who: G.pl.who, alive: alive(), menu: Z.menu ? { items: Z.menu.items.slice(), sel: Z.menu.sel, spot: Z.menu.s.i } : null,
        miss: Z.miss, hits: Z.hits, helps: Z.helps, kills: Z.kills, leaks: Z.leaks, ckpt: ckpt, boss: Z.boss ? (Z.boss.walk ? 'walk' : Z.boss.act || '-') : '', speech: Z.speech ? Z.speech.who : '',
        spots: Z.spots.map(function (s) { return { x: s.x, y: s.y, type: s.tw ? s.tw.type : null, lv: s.tw ? s.tw.lv : 0, bound: s.tw ? s.tw.bound : 0 }; }),
        ens: Z.ens.filter(function (e) { return !e.dead; }).map(function (e) { return { type: e.type, x: e.x, y: e.y, f: e.d / e.P.len, hp: e.hp, wind: e.wind }; }), items: Z.items.map(function (q) { return { x: q.x, y: q.y, fall: q.fall }; }) };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: false, z: function () { return Z; }, LV: LV, TW: TW, EN: EN,
      free: function (x, y) { return Z ? free(x, y) : false; },
      level: function (l) { if (Z) { save(l); setLevel(l); Z.state = 'play'; stageBgm(); } },
      wave: function (n) { if (Z && Z.state === 'play') { Z.ens = []; Z.wave = n; Z.phase = 'prep'; Z.prepT = 120; Z.groups = null; } },
      give: function (n) { if (Z) Z.drops += n; },
      win: function () { if (Z && Z.state === 'play') { if (Z.boss) { if (!Z.boss.ent) { Z.boss.walk = true; Z.boss.ent = spawn('boss', 0, 60); } kill(Z.boss.ent); } else { Z.wave = LV[Z.lv].waves.length; levelClear(); } } },
      lose: function () { if (Z && Z.state === 'play') { Z.spring = 0; Z.barrier = 0; fail(false); } },
      hurt: function (n) { if (Z) hurt(n); }
    }
  };

  // ステージの登録（STAGES[20]）。第4章のマップの 4 マス目「赤崎鍾乳洞」（62_map.js の CH[3].stages）
  R.STAGES.push({
    id: 'akasaki', ch: 4, shooter: 'tdef', title: '第4話　赤崎鍾乳洞　島の水を守れ', sub: 'STAGE 4  -  AKASAKI LIMESTONE CAVE : GUARD THE WATER', bgm: 'moon', len: 480,
    talk: 'akasaki', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
