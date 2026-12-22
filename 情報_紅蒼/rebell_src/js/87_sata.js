// 第5章 第1話（佐多岬）: 星砂の小びんで「光のかけら」をさがす、見下ろしの探索。R.Sata（50_game.js の R.shooterOf が S.shooter === 'sata' で選ぶ）。絵は 87_sata_draw.js（R.SataDraw）。
//   2026-12-16 の要望「第5章の第1ステージを作成してください。このステージでは、大隅の神話・伝説にちなんだステージを作成してください。ゲームジャンルは任せます」
//   ユーザーの答え（AskUserQuestion、同日）:
//   ・御崎祭り = 祭りの日に重ねる。二人が上陸する朝が、ちょうど祭りの日。行列は遠景と会話だけに出し、祭りの中身は変えない（行列を戦いに巻きこまない）。
//   ・遊び方 = 星砂でさがす探索。ひなたの星砂の小びんが、持ち去られた光の かけら に近づくほど強く光り、音が速くなる（宝さがし）。
//     七浦の浜辺・岩屋・御崎神社の参道を歩いて、かけらを集める。小びんが光るのは、ここが初めて。
//   ・敵 = 光の運び手の部隊。光を内之浦へ運ぶ、帝国の新しい部隊。道中は見張りをかわし、最後に隊長と短く戦う。隊長の名前は出さない。
//   実在のこと（出典で確かめたものだけ。中身は変えていない）:
//   ・佐多の御崎祭り（県の無形民俗文化財）: 佐多岬の御崎神社の妹神が、郡の近津宮神社の姉神へ、年に一度あいさつに行く。1 日目は御崎神社から旧郡小学校まで。
//     先払いと鉾が神輿を先導し、七浦（田尻・大泊・外之浦・間泊・竹之浦・古里・坂元）を笛や太鼓でめぐり、浦ごとに一年の無病息災を祈る。
//     鉾の先には赤と青の旗があり、旗にさわるとご利益があると言われる。大泊の浜を行列が行く。
//     （南大隅町の広報誌「広報みなみおおすみ」2014 年 3 月号・鹿児島県観光サイト。祭神の名前・日付は、ゲームには出さない）
//   ・御崎神社: 岬のけわしい崖の岩屋に建てられたと伝わる。赤い社殿に、魔よけのハート形「猪目（いのめ）」。縁結びでも知られる（観光庁 多言語解説文）。
//   ・佐多岬は九州本土の最南端。沖の大輪島の灯台は、R. H. ブラントンの設計（観光庁 多言語解説文）。
//   ここから下は、私の解釈:
//   ・持ち去られた「ひとしずくの光」は、運び手が小さな かけら に分けて運んでいる（追う者の目をくらますため）。芯は、もう先へ送られている。
//   ・区画は 3 つ: 岬の磯（上陸・灯台が見える）→ 御崎神社の参道（森と岩屋・神社は静かで、見張りは入ってこない・そこで休む）→ 大泊の浜（遠くの道に行列）→ 浜の東の舟着き場で隊長。
//     区画ごとに、決まった数の かけら を集めると先へ進める（全部でなくてよい）。
//   ・かけら のありか: 砂の中・潮だまり・岩屋の奥（小びんの光だけが明かり）・岩の下（紅の大鎌でくだく）・運び手の籠（たたいて落とさせる。舟まで逃げられると、取り返せない）。
//   ・見張り: ランタンの光の中に入ると、気づかれていく（蒼は足音が静かで、気づかれにくい）。うしろから打つと気絶する。前から打つと盾で防がれ、気づかれる。
//     気づかれると、閃光の礫を投げてくる。運び手は走りだす。倒せない（かわすのが本筋）。
//   ・隊長: 長い竿の先に灯籠。突き・薙ぎ払い・囮の灯（いくつもの灯のうち、本物の光は一つ。小びんで見わける。囮を打つと目がくらむ）。
//   ・取り返した かけら は、星砂の小びんに吸いこまれ、小びんは北（芯のある方）をさす。行列が浜に下りてきて、二人は道をあけて見送る。
//   操作: 矢印 = 移動 / J = 斬る / K = さがす / U = 小びんをかざす（向きが分かる。3 回まで、少しずつ戻る）/ L・Shift = ダッシュ / Q = 交代 / Esc = ポーズ。
//   会話のキー: sata（上陸）/ sata_mid1（参道へ）/ sata_jinja（神社）/ sata_mid2（大泊の浜）/ sata_boss（隊長）/ sata_end（そのあと）。R.TALKS に無ければ飛ばす。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, HPMAX = 100, KZMAX = 3;
  var ST = {
    kurenai: { spd: 1.2, dash: 3.0, dashN: 12, dmg: 16, cd: 22, reach: 25, arc: 1.25, quiet: 1 },
    aoi: { spd: 1.45, dash: 3.7, dashN: 13, dmg: 10, cd: 13, reach: 21, arc: 1.0, quiet: 0.6 }
  };
  var Z = null, seedN = null, rng = Math.random, ckpt = 0, keep = null, god = false;
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function hyp(ax, ay, bx, by) { var dx = ax - bx, dy = ay - by; return Math.sqrt(dx * dx + dy * dy); }
  function angDiff(a, b) { var d = a - b; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; return d; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function cp(o) { return JSON.parse(JSON.stringify(o)); }

  // ================================================================ 区画（座標はゲームの画素。画面は 480x270）
  //   block = 通れない四角 [x, y, w, h]、sea = 海（通れない。絵は波）、rocks = 通れない岩 [x, y, r]、brk = くだける岩 [x, y, r]（下に かけら）、trees = 木 [x, y, r]（幹だけ通れない）、
  //   pools = 潮だまり [x, y, rx, ry]、dark = 岩屋の中 [x, y, w, h]（暗い）、frags = かけら [x, y, 'sand' | 'pool' | 'cave' | 'rock' | 'leaf']、
  //   looks = 見張り { x, y, a = 向き, sw = 首ふりの幅, path = 行き来する 2 点 }、cars = 運び手 { path, wait = 歩きだすまで（コマ）}、signs = 立て札、exit = 出口 [x, y, w, h]
  var AREAS = [
    { id: 'iso', name: '岬の磯', en: 'AREA 1  -  CAPE ROCKS', w: 840, h: 405, need: 3, start: [76, 318], kind: 'iso',
      block: [[0, 0, 596, 62], [652, 0, 188, 62]], sea: [[0, 352, 840, 53], [640, 120, 200, 232]],
      rocks: [[124, 246, 13], [212, 176, 17], [262, 298, 11], [378, 318, 15], [300, 108, 19], [442, 262, 13], [528, 196, 20], [566, 318, 11], [176, 96, 15], [420, 88, 17], [604, 256, 13], [80, 150, 18], [370, 220, 9]],
      brk: [[330, 206, 11]], trees: [], pools: [[520, 302, 26, 13], [150, 334, 17, 8]], dark: [],
      frags: [[164, 296, 'sand'], [330, 206, 'rock'], [520, 303, 'pool'], [612, 92, 'sand']],
      looks: [{ x: 470, y: 148, a: 2.3, sw: 0.6 }],
      cars: [{ path: [[232, 78], [330, 150], [470, 222], [596, 300], [664, 336]], wait: 1500 }],
      signs: [{ x: 100, y: 206, lines: ['佐多岬', '九州本土の、いちばん南の岬。', '沖の大輪島に立つ灯台は、ブラントンの設計。'] }],
      exit: [600, 12, 48, 34], exitTxt: '▲ 参道へ', boat: [44, 344], lighthouse: [730, 228] },
    { id: 'sando', name: '御崎神社の参道', en: 'AREA 2  -  PATH TO THE MISAKI SHRINE', w: 560, h: 760, need: 4, start: [280, 724], kind: 'forest',
      block: [[40, 288, 130, 12], [40, 390, 130, 12], [28, 288, 12, 114], [160, 288, 12, 40], [160, 362, 12, 40],
        [410, 508, 132, 12], [410, 600, 132, 12], [530, 508, 12, 104], [410, 508, 12, 30], [410, 570, 12, 42], [250, 62, 60, 30]],
      cliff: [[150, 0, 190, 64], [336, 128, 224, 16]],      // 岬の崖（社殿のうしろと、出口の手前）。出口へは、境内のそばのすき間を通る（神社に寄らずに先へ進めないように）
      sea: [], rocks: [[96, 450, 12], [470, 420, 14], [210, 700, 12], [380, 650, 13], [60, 560, 14], [500, 300, 12]],
      brk: [[150, 618, 11]], pools: [], dark: [[40, 300, 120, 90], [422, 520, 108, 80]],
      path: [[280, 760], [280, 662], [200, 582], [200, 482], [300, 422], [330, 332], [262, 252], [280, 160], [280, 112]], path2: [[300, 130], [420, 90], [524, 30]],
      frags: [[80, 346, 'cave'], [498, 560, 'cave'], [150, 618, 'rock'], [400, 262, 'leaf'], [112, 172, 'leaf']],
      looks: [{ x: 300, y: 470, a: -1.3, sw: 0, path: [[300, 474], [330, 336]] }, { x: 440, y: 214, a: PI * 0.9, sw: 0.6 }],      // 2 人めは、境内に光がかからない所
      cars: [{ path: [[120, 700], [200, 582], [200, 482], [300, 422], [330, 332], [262, 252], [300, 150], [342, 100], [420, 88], [540, 18]], wait: 600 }],
      signs: [{ x: 226, y: 150, lines: ['御崎神社', '岬のけわしい崖の、岩屋に建てられたと伝わる。', '赤い社殿の「猪目」（ハートの形）は、魔よけのしるし。'] }],
      shrine: { x: 280, y: 76, r: 86, cx: 280, cy: 118 }, exit: [496, 6, 56, 34], exitTxt: '▲ 大泊の浜へ' },
    { id: 'odomari', name: '大泊の浜', en: 'AREA 3  -  ODOMARI BEACH', w: 900, h: 405, need: 4, start: [52, 86], kind: 'beach',
      block: [[0, 0, 900, 48]], sea: [[0, 332, 900, 73]],
      rocks: [[200, 150, 15], [262, 290, 11], [350, 200, 17], [470, 120, 13], [520, 262, 15], [640, 168, 19], [720, 282, 11], [160, 252, 11], [96, 300, 14]],
      brk: [[566, 196, 11]], trees: [], pools: [[452, 314, 24, 10], [180, 320, 14, 7]], dark: [],
      frags: [[300, 250, 'sand'], [452, 315, 'pool'], [566, 196, 'rock'], [692, 302, 'sand'], [380, 108, 'sand']],
      looks: [{ x: 420, y: 196, a: PI / 2, sw: 0.8 }, { x: 600, y: 108, a: 0, sw: 0, path: [[600, 108], [780, 108]] }],
      cars: [{ path: [[80, 182], [250, 222], [480, 240], [700, 250], [862, 326]], wait: 420 }, { path: [[300, 92], [520, 150], [760, 200], [868, 328]], wait: 1500 }],
      signs: [{ x: 112, y: 98, lines: ['佐多の御崎祭り', '御崎神社の妹神さまが、年に一度、', '近津宮神社の姉神さまへ、ごあいさつに。', '七つの浦を、笛と太鼓でめぐります。', '（県の無形民俗文化財）'] }],
      net: [380, 108], exit: [790, 200, 104, 128], exitTxt: '▶ 舟着き場', arena: [580, 120, 300, 206], boat: [866, 344] }
  ];
  var TOTAL = 0; AREAS.forEach(function (A) { TOTAL += A.frags.length + A.cars.length; }); TOTAL += 2;      // 2 = 隊長の囮の灯の中の、本物の光（2 回まで）
  var TALK_NEXT = ['sata_mid1', 'sata_mid2'];

  // 遊びの途中の ひとこと（だれが・何を）。台本（tools/make_story_docx.py）は、ここから文を取り出す
  var SAY = {
    first: ['aoi', '小びんの光が強いほど、かけらは近いみたい。'],
    near: ['aoi', '小びんが、強く光ってる。……このへんだね。'],
    got1: ['kurenai', 'あった！　光のかけら！'],
    miss: ['kurenai', 'うーん、ここじゃないみたい。'],
    rock: ['aoi', '岩の下で、光ってる。紅の大鎌なら、くだけそう。'],
    rockAoi: ['aoi', '……かたい。紅、おねがい。'],
    rockOK: ['kurenai', 'へへっ、力仕事なら、まかせて！'],
    carGo: ['aoi', '見て、籠を背負った兵。……光を運んでるんだね。'],
    carHit: ['kurenai', '籠を落とさせれば、こっちのものだよ！'],
    carGot: ['kurenai', '籠から、かけらが出てきた！'],
    carLost: ['aoi', '……舟で、運ばれちゃった。次は、止めようね。'],
    look: ['aoi', 'ランタンの見張り。……光の中に、入らないで。'],
    spotted: ['kurenai', 'わっ、見つかった！　はなれて、身をかくそう！'],
    calm: ['aoi', '……あきらめたみたい。気をつけて進もうね。'],
    stun: ['kurenai', 'へへっ、しばらく おやすみー！'],
    clang: ['aoi', '前からは、だめ。……うしろへ回ろう。'],
    need: ['aoi', 'これだけあれば、先へ進めるね。'],
    needLeft: ['aoi', 'かけらが、まだ足りない。小びんを見て。'],
    all: ['kurenai', 'この浦のかけら、ぜんぶ取り返した！'],
    cave: ['kurenai', '真っ暗……！　小びんの光だけが、たよりだね。'],
    kazasu: ['aoi', '星砂が、流れていく。……あっちだね。'],
    kzNone: ['aoi', '星砂が、まだ落ちついてない。少し待とう。'],
    switchA: ['aoi', 'うん、私が行く。足音は、たてないからね。'],
    switchK: ['kurenai', 'よーし、あたしの番！'],
    hurt: ['aoi', '紅、無理しないで。'],
    decoy: ['aoi', 'どれか一つが、本物の光。……小びんで見わけよう。'],
    decoyHit: ['kurenai', 'うわっ、まぶしい！　にせものだ！'],
    realHit: ['aoi', '本物だよ！　光の幕が、消えた！'],
    ph2: ['hakobi', '……やるな。だが、灯は、まだある。'],
    sign: ['kurenai', '立て札だ。……読んでいこう！']
  };

  // ================================================================ 状態
  function newZ() {
    return { t: 0, idleT: 0, area: 0, A: null, state: 'ready', x: 0, y: 0, face: 1, dir: 0, moving: false, walkA: 0, hp: HPMAX, inv: 0, hurtT: 0, stunT: 0,
      atk: 0, atkN: 0, atkCd: 0, hitDone: false, dashT: 0, dashCd: 0, dvx: 1, dvy: 0, srch: 0, kz: 0, kzN: KZMAX, kzT: 0, kzA: 0, swCd: 0, bowT: 0,
      trail: [], trees: [], frags: [], rocks: [], looks: [], cars: [], loose: [], bolts: [], fx: [], pops: [], orbs: [],
      foundA: 0, need: 0, found: 0, lost: 0, spotted: 0, said: {}, speech: null, banner: null, sign: null, tipT: 0,
      camX: 0, camY: 0, shake: 0, flash: 0, white: 0, fade: 0, trans: null, boss: null, arena: null, bottle: { v: 0, rinT: 0, tgt: null, dx: 0, dy: 0 },
      proc: { x: 150, y: 24, on: false, beach: false, t: 0 }, ev: {}, paused: false, carStart: false, shrineMet: false, caveMet: false, boatGo: 0, overT: 0, goalT: 0 };
  }
  function say(key, force) {
    var s = SAY[key]; if (!s || !Z) return;
    if (!force && Z.said[key]) return; Z.said[key] = (Z.said[key] || 0) + 1;
    Z.speech = { who: s[0], text: s[1], t: 170 };
  }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 60, big: !!big }); }
  function banner(s, sub, c, T) { Z.banner = { s: s, sub: sub || '', c: c || '#ffe8a0', t: T || 150, T: T || 150 }; }
  function part(x, y, vx, vy, life, col, sz, g) { Z.fx.push({ x: x, y: y, vx: vx, vy: vy, t: life, T: life, c: col, s: sz || 1, g: g || 0 }); }
  function burst(x, y, n, cols, spd, life) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.3 + rng()) * (spd || 1.2); part(x, y, Math.cos(a) * v, Math.sin(a) * v - 0.4, (life || 24) + (rng() * 10 | 0), cols[i % cols.length], 1 + (rng() * 2 | 0), 0.03); } }

  // ================================================================ 当たり（主人公は半径 5 の円）
  function inRect(x, y, q, m) { return x > q[0] - m && x < q[0] + q[2] + m && y > q[1] - m && y < q[1] + q[3] + m; }
  function blocked(x, y, r) {
    var A = Z.A, i, q;
    if (x < r || y < r + 6 || x > A.w - r || y > A.h - r) return true;
    for (i = 0; i < A.block.length; i++) if (inRect(x, y, A.block[i], r)) return true;
    if (A.cliff) for (i = 0; i < A.cliff.length; i++) if (inRect(x, y, A.cliff[i], r)) return true;
    for (i = 0; i < A.sea.length; i++) if (inRect(x, y, A.sea[i], r - 2)) return true;
    for (i = 0; i < A.rocks.length; i++) { q = A.rocks[i]; if (hyp(x, y, q[0], q[1]) < q[2] + r - 2) return true; }
    for (i = 0; i < Z.rocks.length; i++) { q = Z.rocks[i]; if (!q.broken && hyp(x, y, q.x, q.y) < q.r + r - 2) return true; }
    for (i = 0; i < Z.trees.length; i++) { q = Z.trees[i]; if (hyp(x, y, q[0], q[1]) < 5 + r) return true; }
    if (Z.arena) { q = Z.arena; if (x < q[0] + r || x > q[0] + q[2] - r || y < q[1] + r || y > q[1] + q[3] - r) return true; }
    return false;
  }
  function slide(o, dx, dy, r) {
    var ox = o.x, oy = o.y;
    if (!blocked(o.x + dx, o.y, r)) o.x += dx; else if (dx && !blocked(o.x + dx * 0.4, o.y, r)) o.x += dx * 0.4;
    if (!blocked(o.x, o.y + dy, r)) o.y += dy; else if (dy && !blocked(o.x, o.y + dy * 0.4, r)) o.y += dy * 0.4;
    // まっすぐ丸い岩・木の幹・角に当たって止まったら、横へ少しすべらせて回りこむ（引っかからない）。平らな壁では動かない
    if (o.x === ox && o.y === oy && (dx || dy)) {
      var L = Math.hypot(dx, dy), ux = dx / L, uy = dy / L, j, k, sg, px, py, st, m, ST = [2, 4, 7];
      for (j = 0; j < ST.length; j++) for (k = 0; k < 2; k++) {
        sg = k ? -1 : 1; px = -uy * sg; py = ux * sg; st = ST[j];
        if (blocked(o.x + px * st + ux * L, o.y + py * st + uy * L, r)) continue;      // その側へ st ずれても、先へ進めない
        m = Math.min(L * 0.8, st);
        if (!blocked(o.x + px * m, o.y + py * m, r)) { o.x += px * m; o.y += py * m; return; }
      }
    }
  }
  function losClear(ax, ay, bx, by) {      // 見張りの目から、まっすぐ見えるか（大きな岩・木・壁で切れる。海は見とおせる）
    var d = hyp(ax, ay, bx, by), n = Math.ceil(d / 6), A = Z.A, i, k, x, y, q;
    for (k = 1; k < n; k++) {
      x = ax + (bx - ax) * k / n; y = ay + (by - ay) * k / n;
      for (i = 0; i < A.block.length; i++) if (inRect(x, y, A.block[i], 0)) return false;
      if (A.cliff) for (i = 0; i < A.cliff.length; i++) if (inRect(x, y, A.cliff[i], 0)) return false;
      for (i = 0; i < A.rocks.length; i++) { q = A.rocks[i]; if (q[2] >= 11 && hyp(x, y, q[0], q[1]) < q[2] - 2) return false; }
      for (i = 0; i < Z.rocks.length; i++) { q = Z.rocks[i]; if (!q.broken && hyp(x, y, q.x, q.y) < q.r - 2) return false; }
      for (i = 0; i < Z.trees.length; i++) { q = Z.trees[i]; if (hyp(x, y, q[0], q[1]) < 7) return false; }
    }
    return true;
  }
  function inDark(x, y) { var D = Z.A.dark; for (var i = 0; i < D.length; i++) if (inRect(x, y, D[i], 0)) return true; return false; }
  function inSafe(x, y) { var S = Z.A.shrine; return !!S && hyp(x, y, S.cx, S.cy) < S.r; }
  function inPool(x, y) { var P = Z.A.pools; for (var i = 0; i < P.length; i++) { var q = P[i], dx = (x - q[0]) / q[2], dy = (y - q[1]) / q[3]; if (dx * dx + dy * dy < 1) return true; } return false; }

  // 参道の木（決まった種から、道と空き地をよけて並べる。毎回同じ並び）
  function makeTrees(A) {
    if (A.kind !== 'forest') return [];
    var T = [], s = 41, i, x, y, ok, q, k;
    function rnd() { s = (s * 16807) % 2147483647; return s / 2147483647; }
    function nearPath(x, y, P, w) { for (var j = 1; j < P.length; j++) { var ax = P[j - 1][0], ay = P[j - 1][1], bx = P[j][0], by = P[j][1], vx = bx - ax, vy = by - ay, L = vx * vx + vy * vy, u = clamp(((x - ax) * vx + (y - ay) * vy) / (L || 1), 0, 1); if (hyp(x, y, ax + vx * u, ay + vy * u) < w) return true; } return false; }
    for (i = 0; i < 900 && T.length < 150; i++) {
      x = 14 + rnd() * (A.w - 28); y = 40 + rnd() * (A.h - 60); ok = true;
      if (nearPath(x, y, A.path, 30) || nearPath(x, y, A.path2, 26)) ok = false;
      for (k = 0; ok && k < A.frags.length; k++) if (hyp(x, y, A.frags[k][0], A.frags[k][1]) < 34) ok = false;
      for (k = 0; ok && k < A.block.length; k++) if (inRect(x, y, A.block[k], 26)) ok = false;      // 壁と幹のすき間で、引っかからないように
      for (k = 0; ok && A.cliff && k < A.cliff.length; k++) if (inRect(x, y, A.cliff[k], 22)) ok = false;
      for (k = 0; ok && k < A.dark.length; k++) if (inRect(x, y, A.dark[k], 26)) ok = false;
      for (k = 0; ok && k < A.rocks.length; k++) if (hyp(x, y, A.rocks[k][0], A.rocks[k][1]) < A.rocks[k][2] + 14) ok = false;
      for (k = 0; ok && k < A.brk.length; k++) if (hyp(x, y, A.brk[k][0], A.brk[k][1]) < 30) ok = false;
      for (k = 0; ok && k < A.looks.length; k++) if (hyp(x, y, A.looks[k].x, A.looks[k].y) < 26) ok = false;
      if (ok && A.shrine && hyp(x, y, A.shrine.cx, A.shrine.cy) < A.shrine.r + 6) ok = false;
      if (ok && A.signs.some(function (g) { return hyp(x, y, g.x, g.y) < 24; })) ok = false;
      if (ok && hyp(x, y, A.start[0], A.start[1]) < 30) ok = false;
      if (ok && inRect(x, y, A.exit, 20)) ok = false;
      for (k = 0; ok && k < T.length; k++) if (hyp(x, y, T[k][0], T[k][1]) < 17) ok = false;
      if (ok) T.push([Math.round(x), Math.round(y), 12 + Math.round(rnd() * 8), rnd()]);
    }
    q = A.cars[0].path; T = T.filter(function (t) { return !nearPath(t[0], t[1], q, 18); });      // 運び手の道もあける
    for (k = 0; k < A.looks.length; k++) if (A.looks[k].path) T = T.filter(function (t) { return !nearPath(t[0], t[1], A.looks[k].path, 22); });
    return T;
  }

  // ================================================================ 区画に入る
  // 足あと。もう一人は、16 歩うしろを付いてくる。動いたときだけ残す（2026-12-22: 立っている間も残していたので、止まるたびに、もう一人が前の子に重なって、どちらを動かしているのか見えなかった）
  function mark() { var T = Z.trail, q = T[T.length - 1]; if (q && Math.abs(q[0] - Z.x) + Math.abs(q[1] - Z.y) < 0.4) return; T.push([Z.x, Z.y]); Z.trailT = Z.t + Z.idleT; if (T.length > 40) T.shift(); }
  function lineUp() { Z.trail = []; for (var k = 16; k >= 0; k--) Z.trail.push([Z.x - Math.cos(Z.dir) * k * 1.15, Z.y - Math.sin(Z.dir) * k * 1.15]); Z.trailT = -99; }
  function enterArea(i, boss) {
    var A = AREAS[i];
    Z.area = i; Z.A = A; ckpt = boss ? 3 : i;
    Z.trees = makeTrees(A);
    Z.frags = A.frags.map(function (f, n) { return { x: f[0], y: f[1], how: f[2], st: f[2] === 'rock' ? 'rock' : 'hid', n: n, ph: n * 1.7 }; });
    Z.rocks = A.brk.map(function (q) { return { x: q[0], y: q[1], r: q[2], hp: 3, broken: false, hitT: 0 }; });
    Z.looks = A.looks.map(function (q) { return { x: q.x, y: q.y, hx: q.x, hy: q.y, a: q.a, a0: q.a, sw: q.sw, path: q.path || null, pi: 1, st: 'watch', meter: 0, stT: 0, fireT: 40, lostT: 0, ph: rng() * 6, walk: 0, face: Math.cos(q.a) >= 0 ? 1 : -1 }; });
    Z.cars = A.cars.map(function (q) { return { path: q.path, pi: 1, x: q.path[0][0], y: q.path[0][1], wait: q.wait, st: 'wait', hp: 26, hitT: 0, face: 1, walk: 0, run: false }; });
    Z.loose = []; Z.bolts = []; Z.orbs = []; Z.boss = null; Z.arena = null; Z.sign = null;
    Z.foundA = 0; Z.need = A.need; Z.carStart = false; Z.inv = 60; Z.hurtT = 0; Z.stunT = 0; Z.atk = 0; Z.dashT = 0; Z.srch = 0; Z.kz = 0; Z.kzN = KZMAX; Z.kzT = 0;
    Z.x = A.start[0]; Z.y = A.start[1]; Z.dir = i === 1 ? -PI / 2 : 0; Z.face = 1; lineUp();
    Z.proc = { x: 150, y: 24, on: A.id === 'odomari', beach: false, t: 0 };      // 道の上の行列（区画に入ったときは、西の端から少し来た所）
    Z.tipT = i === 0 ? 1400 : 600;
    keep = { found: Z.found, lost: Z.lost, spotted: Z.spotted, said: cp(Z.said), shrine: Z.shrineMet, cave: Z.caveMet };
    cam(true);
  }
  function startPlay(i, boss, fromCk) {
    enterArea(i, boss);
    G.state = 'shoot'; Z.state = 'play'; Z.fade = fromCk ? 1 : 0;
    R.bgm('misaki');
    if (boss) { setBoss(); Z.state = 'boss'; Z.foundA = Math.max(Z.foundA, Z.need); R.bgm('boss'); return; }
    banner(Z.A.name, Z.A.en, '#ffe8a0', 170);
  }
  function go() { G.state = 'shoot'; Z.state = Z.boss && Z.boss.st !== 'down' ? 'boss' : 'play'; }

  // ================================================================ 主人公
  function hurt(dmg, fx, fy, stun) {
    if (Z.inv > 0 || Z.dashT > 0 || Z.state === 'over' || Z.state === 'goal') return false;
    dmg = R.Ease.dmg(dmg); if (!god) Z.hp -= dmg;
    Z.inv = 56; Z.hurtT = 16; Z.shake = 4; if (stun) Z.stunT = stun;
    if (G.stg) { G.stg.hurts = (G.stg.hurts || 0) + 1; G.stg.dmg = (G.stg.dmg || 0) + dmg; }
    var a = Math.atan2(Z.y - fy, Z.x - fx); slide(Z, Math.cos(a) * 6, Math.sin(a) * 6, 5);
    R.snd('hurt'); R.Feel.hit(5, true); burst(Z.x, Z.y - 10, 8, ['#ffffff', '#ff9ab0'], 1.2, 16);
    if (Z.hp <= 0) { Z.hp = 0; Z.state = 'over'; Z.overT = 0; R.bgm(null); R.snd('boss_die'); }
    else if (Z.hp < 40) say('hurt');
    return true;
  }
  function heroUpd() {
    var who = G.pl.who, S = ST[who];
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.atkCd > 0) Z.atkCd--; if (Z.dashCd > 0) Z.dashCd--; if (Z.swCd > 0) Z.swCd--; if (Z.bowT > 0) Z.bowT--;
    if (Z.kzN < KZMAX && ++Z.kzT >= 520) { Z.kzT = 0; Z.kzN++; }
    if (Z.kz > 0) Z.kz--;
    var mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), busy = false;
    if (Z.stunT > 0) { Z.stunT--; mx = my = 0; busy = true; }
    if (Z.srch > 0) { Z.srch--; if (Z.srch === 8) search(); mx = my = 0; busy = true; }
    if (!busy) {
      if (I.hit.switch && Z.swCd <= 0 && Z.atk <= 0) { G.pl.who = other(who); who = G.pl.who; S = ST[who]; Z.swCd = 24; R.snd('switch'); burst(Z.x, Z.y - 12, 10, [who === 'kurenai' ? '#ff4fb0' : '#37e6ff', '#ffffff'], 1.4, 18); say(who === 'aoi' ? 'switchA' : 'switchK'); }
      if (I.hit.dash && Z.dashCd <= 0 && Z.dashT <= 0) {
        var dl = Math.hypot(mx, my); Z.dvx = dl ? mx / dl : Math.cos(Z.dir); Z.dvy = dl ? my / dl : Math.sin(Z.dir);
        Z.dashT = S.dashN; Z.dashCd = 34; Z.atk = 0; R.snd('dash');
      }
      if (I.hit.attack && Z.atkCd <= 0 && Z.dashT <= 0) { Z.atkN = (Z.atkN + 1) % 2; Z.atk = who === 'kurenai' ? 16 : 11; Z.atkLen = Z.atk; Z.atkCd = S.cd; Z.hitDone = false; R.snd(who === 'kurenai' ? (Z.atkN ? 'slash_red2' : 'slash_red1') : (Z.atkN ? 'slash_blue2' : 'slash_blue1')); }
      if (I.hit.special && Z.atk <= 0 && Z.dashT <= 0) { Z.srch = 26; R.snd('suna'); }
      if (I.hit.shot && Z.kz <= 0) {
        if (Z.kzN > 0) { var tg = target(); Z.kzN--; Z.kz = 150; Z.kzA = tg ? Math.atan2(tg.y - Z.y, tg.x - Z.x) : null; R.snd('hoshi_kazasu'); if (tg) say('kazasu'); }
        else { R.snd('deny'); say('kzNone', true); }
      }
    }
    Z.moving = false;
    if (Z.dashT > 0) {
      Z.dashT--; slide(Z, Z.dvx * S.dash, Z.dvy * S.dash, 5);
      if (Z.t % 2 === 0) part(Z.x, Z.y - 4, -Z.dvx * 0.4, -0.2, 14, who === 'kurenai' ? '#ff9ad8' : '#9af0ff', 2);
    } else if (mx || my) {
      var l = Math.hypot(mx, my), sp = S.spd * (Z.atk > 0 ? 0.35 : 1) * (inPool(Z.x, Z.y) ? 0.6 : 1) * (Z.kz > 120 ? 0.5 : 1);
      Z.dir = Math.atan2(my, mx); if (mx) Z.face = mx > 0 ? 1 : -1;
      var ox = Z.x, oy = Z.y; slide(Z, mx / l * sp, my / l * sp, 5);
      Z.moving = Math.abs(Z.x - ox) + Math.abs(Z.y - oy) > 0.05; if (Z.moving) Z.walkA += sp;
    }
    if (Z.atk > 0) { Z.atk--; if (!Z.hitDone && Z.atk <= Z.atkLen - 4) { Z.hitDone = true; strike(); } }
    mark();
    // 拾う（籠から出た かけら・岩の下から出た かけら）
    Z.loose.forEach(function (f) { if (!f.got && f.t > 14 && hyp(Z.x, Z.y - 4, f.x, f.y) < 12) { f.got = true; gain(f.x, f.y); } });
    Z.loose = Z.loose.filter(function (f) { f.t++; return !f.got; });
    // 立て札
    Z.sign = null; Z.A.signs.forEach(function (s) { if (hyp(Z.x, Z.y, s.x, s.y + 8) < 26) { Z.sign = s; say('sign'); } });
    if (!Z.caveMet && inDark(Z.x, Z.y)) { Z.caveMet = true; say('cave'); }
  }
  // 斬る: 向いている方の、半円の中
  function strike() {
    var who = G.pl.who, S = ST[who], hx = Z.x, hy = Z.y - 6, n = 0;
    function inArc(x, y, r) { var d = hyp(hx, hy, x, y); if (d > S.reach + r) return false; return d < 8 + r || Math.abs(angDiff(Math.atan2(y - hy, x - hx), Z.dir)) < S.arc; }
    Z.rocks.forEach(function (q) {
      if (q.broken || !inArc(q.x, q.y, q.r)) return;
      if (who !== 'kurenai') { R.snd('guard'); burst(q.x, q.y, 4, ['#d0c8c0'], 0.8, 10); say('rockAoi'); return; }
      q.hp--; q.hitT = 8; Z.shake = 3; R.snd('hit_heavy'); burst(q.x, q.y - 4, 10, ['#9a9088', '#d8d0c8', '#5a5458'], 1.6, 20); n++;
      if (q.hp <= 0) { q.broken = true; R.snd('explosion'); say('rockOK'); Z.frags.forEach(function (f) { if (f.st === 'rock' && hyp(f.x, f.y, q.x, q.y) < 4) { f.st = 'out'; Z.loose.push({ x: f.x, y: f.y, t: 0 }); f.st = 'gone'; } }); }
    });
    Z.cars.forEach(function (c) {
      if ((c.st !== 'walk' && c.st !== 'wait') || !inArc(c.x, c.y - 8, 8)) return;
      c.hp -= S.dmg; c.hitT = 10; c.st = 'walk'; c.run = true; R.snd(who === 'kurenai' ? 'hit_heavy' : 'hit'); burst(c.x, c.y - 10, 8, ['#ffffff', '#bfe4ff'], 1.4, 14); n++;
      slide(c, Math.cos(Z.dir) * 5, Math.sin(Z.dir) * 5, 0); say('carHit');
      if (c.hp <= 0) { c.st = 'flee'; c.run = true; Z.loose.push({ x: c.x, y: c.y - 2, t: 0, cage: true }); R.snd('kago'); burst(c.x, c.y - 12, 16, ['#bfe4ff', '#7af3ff', '#ffffff'], 1.8, 24); say('carGot'); }
    });
    Z.looks.forEach(function (L) {
      if (L.st === 'stun' || !inArc(L.x, L.y - 8, 7)) return;
      var back = Math.abs(angDiff(Math.atan2(Z.y - L.y, Z.x - L.x), L.a)) > 1.9;
      if (back && L.st !== 'alert') { L.st = 'stun'; L.stT = 900; L.meter = 0; R.snd('hit_heavy'); Z.shake = 3; pop(L.x, L.y - 30, '気絶', '#fff4c0'); burst(L.x, L.y - 18, 10, ['#fff4c0', '#ffffff'], 1.2, 18); say('stun'); n++; }
      else { R.snd('guard'); burst(L.x, L.y - 12, 6, ['#ffffff', '#ffe8a0'], 1.2, 10); alert(L); say('clang'); slide(Z, -Math.cos(Z.dir) * 8, -Math.sin(Z.dir) * 8, 5); }
    });
    Z.orbs.forEach(function (o) { if (!o.dead && inArc(o.x, o.y, 6)) { orbHit(o); n++; } });
    var B = Z.boss;
    if (B && !B.shield && B.st !== 'down' && B.st !== 'enter' && inArc(B.x, B.y - 10, 10)) {
      var dmg = Math.round(S.dmg * (B.st === 'stag' ? 1.6 : 1)); B.hp -= dmg; B.flash = 8; n++; R.snd(who === 'kurenai' ? 'hit_heavy' : 'hit');
      burst(B.x, B.y - 16, 8, ['#ffffff', '#ffd890'], 1.4, 14); pop(B.x, B.y - 34, String(dmg), '#ffffff');
      if (B.st !== 'stag' && B.st !== 'thrust') slide(B, Math.cos(Z.dir) * 3, Math.sin(Z.dir) * 3, 7);
    } else if (B && B.shield && B.st !== 'down' && inArc(B.x, B.y - 10, 10)) { R.snd('guard'); burst(B.x, B.y - 16, 6, ['#ffe8a0', '#ffffff'], 1.2, 10); }
    if (n) { Z.shake = Math.max(Z.shake, 2); R.Feel.hit(who === 'kurenai' ? 4 : 2); }
  }
  // さがす: 足もとの砂・潮だまり・落ち葉をすくう
  function search() {
    var best = null, bd = 1e9;
    Z.frags.forEach(function (f) { if (f.st !== 'hid') return; var d = hyp(Z.x, Z.y, f.x, f.y); if (d < bd) { bd = d; best = f; } });
    var rk = null; Z.rocks.forEach(function (q) { if (!q.broken && hyp(Z.x, Z.y, q.x, q.y) < q.r + 22) rk = q; });
    var wet = inPool(Z.x, Z.y), cols = wet ? ['#bfe4ff', '#7ac8ff', '#ffffff'] : Z.A.kind === 'forest' ? ['#6a5a30', '#8a7a48', '#3a5a2a'] : ['#e8d6a8', '#c8b080', '#fff0c8'];
    burst(Z.x + Math.cos(Z.dir) * 6, Z.y + 2, 10, cols, 1.1, 18);
    if (best && bd <= 18) { best.st = 'got'; gain(best.x, best.y); return; }
    if (rk) { say('rock', true); return; }
    if (best && bd <= 46) { pop(Z.x, Z.y - 30, '近い……！', '#bff6ff'); say('near'); return; }
    pop(Z.x, Z.y - 30, 'なにもない', '#c8c0e0'); if (Z.foundA === 0) say('miss');
  }
  function gain(x, y) {
    Z.foundA++; Z.found++; Z.hp = Math.min(HPMAX, Z.hp + 6);
    R.snd('hoshi_get'); burst(x, y - 4, 18, ['#ffffff', '#bff6ff', '#7af3ff', '#ffe8a0'], 1.6, 26);
    Z.fx.push({ k: 'fly', x: x - Z.camX, y: y - Z.camY - 4, t: 40, T: 40 });      // HUD の小びんへ飛んでいく光（画面の座標）
    pop(x, y - 28, '光のかけら +1', '#bff6ff', true);
    if (!Z.said.got1) say('got1');
    if (!Z.carStart) startCars();
    if (Z.foundA === Z.need) say('need', true);
    else if (left() === 0 && Z.foundA > Z.need) say('all');
  }
  function left() { return Z.frags.filter(function (f) { return f.st === 'hid' || f.st === 'rock'; }).length + Z.cars.filter(function (c) { return c.st === 'wait' || c.st === 'walk'; }).length + Z.loose.length; }
  // 小びんが感じる、いちばん近い かけら（隠れているもの。隊長の囮のときは、本物の灯）
  function target() {
    var best = null, bd = 1e9;
    Z.frags.forEach(function (f) { if (f.st !== 'hid' && f.st !== 'rock') return; var d = hyp(Z.x, Z.y, f.x, f.y); if (d < bd) { bd = d; best = f; } });
    Z.orbs.forEach(function (o) { if (o.real && !o.dead) { var d = hyp(Z.x, Z.y, o.x, o.y); if (d < bd) { bd = d; best = o; } } });
    return best;
  }
  function bottleUpd() {
    var B = Z.bottle, tg = target(), d = tg ? hyp(Z.x, Z.y, tg.x, tg.y) : 999, v = tg ? Math.pow(clamp(1 - d / 210, 0, 1), 1.25) : 0;
    B.v += (v - B.v) * 0.12; B.tgt = tg; B.d = d;
    if (B.v > 0.03 && (Z.state === 'play' || Z.state === 'boss')) {
      if (--B.rinT <= 0) { R.snd(B.v > 0.72 ? 'hoshi_rin3' : B.v > 0.38 ? 'hoshi_rin2' : 'hoshi_rin1'); B.rinT = Math.round(78 - 66 * B.v); }
      if (B.v > 0.72) say('near');
    } else B.rinT = Math.min(B.rinT, 20);
    if (!Z.said.first && Z.area === 0 && Z.t > 90) say('first');
  }

  // ================================================================ 見張り
  function sees(L) {
    if (inSafe(Z.x, Z.y) || Z.state !== 'play') return 0;
    var d = hyp(L.x, L.y - 6, Z.x, Z.y - 6); if (d > 98) return 0;
    if (d < 15) return 1.6;
    if (Math.abs(angDiff(Math.atan2(Z.y - L.y, Z.x - L.x), L.a)) > 0.56) return 0;
    if (!losClear(L.x, L.y - 6, Z.x, Z.y - 6)) return 0;
    return 0.6 + (1 - d / 98) * 1.2;
  }
  function alert(L) {
    if (L.st === 'alert') return;
    L.st = 'alert'; L.meter = 1; L.lostT = 0; L.fireT = 50; Z.spotted++; R.snd('fue'); pop(L.x, L.y - 36, '！', '#ff5a6a', true); say('spotted');
    Z.cars.forEach(function (c) { if (c.st === 'walk' || c.st === 'wait') { c.st = 'walk'; c.run = true; } });
  }
  function looksUpd() {
    var who = G.pl.who;
    Z.looks.forEach(function (L) {
      L.ph += 0.016;
      if (L.st === 'stun') { if (--L.stT <= 0) { L.st = 'watch'; pop(L.x, L.y - 30, '……？', '#c8c0e0'); } return; }
      if (L.st === 'watch' || L.st === 'back') {
        if (L.st === 'back') {      // 持ち場へ戻る
          var bd = hyp(L.x, L.y, L.hx, L.hy); if (bd < 2) { L.st = 'watch'; L.meter = 0; }
          else { var ba = Math.atan2(L.hy - L.y, L.hx - L.x); L.a = ba; L.x += Math.cos(ba) * 0.6; L.y += Math.sin(ba) * 0.6; L.walk += 0.6; }
        } else if (L.path) {
          var P = L.path[L.pi], pa = Math.atan2(P[1] - L.y, P[0] - L.x); L.a += angDiff(pa, L.a) * 0.15; L.x += Math.cos(pa) * 0.32; L.y += Math.sin(pa) * 0.32; L.walk += 0.32;
          if (hyp(L.x, L.y, P[0], P[1]) < 1.5) { L.pi = 1 - L.pi; L.hx = L.x; L.hy = L.y; }
        } else L.a = L.a0 + Math.sin(L.ph * 1.3) * L.sw;
        var s = sees(L);
        if (s > 0) { L.meter += s / 46 * ST[who].quiet * (Z.dashT > 0 ? 1.4 : 1); if (!Z.said.look) say('look'); }
        else L.meter = Math.max(0, L.meter - 1 / 140);
        if (L.meter >= 1) alert(L);
      } else if (L.st === 'alert') {
        var d = hyp(L.x, L.y, Z.x, Z.y), a = Math.atan2(Z.y - L.y, Z.x - L.x), safe = inSafe(Z.x, Z.y);
        L.a += angDiff(a, L.a) * 0.2;
        if (!safe && d > 58) { var ox = L.x, oy = L.y; slide(L, Math.cos(a) * 0.7, Math.sin(a) * 0.7, 6); if (inSafe(L.x, L.y)) { L.x = ox; L.y = oy; } L.walk += 0.7; }
        var seen = !safe && Z.state === 'play' && d < 150 && losClear(L.x, L.y - 6, Z.x, Z.y - 6);
        L.lostT = seen ? 0 : L.lostT + (safe ? 3 : 1);
        if (seen && --L.fireT <= 0) { L.fireT = 84; fire(L.x, L.y - 14, a, 2.1); }
        if (L.lostT > 260) { L.st = 'back'; pop(L.x, L.y - 30, '……', '#c8c0e0'); say('calm'); }
      }
      L.face = Math.cos(L.a) >= 0 ? 1 : -1;
    });
  }
  function fire(x, y, a, v, big) { Z.bolts.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 0, big: !!big }); R.snd('enemy_shot'); }
  function boltsUpd() {
    Z.bolts.forEach(function (b) {
      b.t++; b.x += b.vx; b.y += b.vy;
      if (b.t % 3 === 0) part(b.x, b.y, 0, 0, 10, '#fff4c0', 1);
      if (b.t > 160 || b.x < 0 || b.y < 0 || b.x > Z.A.w || b.y > Z.A.h) b.dead = true;
      else if (hyp(b.x, b.y, Z.x, Z.y - 8) < (b.big ? 10 : 8)) { b.dead = true; if (hurt(b.big ? 12 : 9, b.x, b.y)) { Z.white = 0.25; burst(b.x, b.y, 10, ['#ffffff', '#fff4c0'], 1.6, 14); } }
      else { var A = Z.A, i; for (i = 0; i < A.rocks.length; i++) if (hyp(b.x, b.y, A.rocks[i][0], A.rocks[i][1]) < A.rocks[i][2]) { b.dead = true; burst(b.x, b.y, 5, ['#fff4c0'], 1, 10); break; } }
    });
    Z.bolts = Z.bolts.filter(function (b) { return !b.dead; });
  }

  // ================================================================ 運び手
  function startCars() { if (Z.carStart) return; Z.carStart = true; Z.cars.forEach(function (c) { c.wait = Math.min(c.wait, 60 + (c.wait > 900 ? 700 : 0)); }); }
  function carsUpd() {
    Z.cars.forEach(function (c) {
      if (c.hitT > 0) c.hitT--;
      if (c.st === 'wait') { if (--c.wait <= 0) { c.st = 'walk'; if (!Z.said.carGo) say('carGo'); } return; }
      if (c.st === 'walk' || c.st === 'flee') {
        var P = c.path[c.pi], sp = c.st === 'flee' ? 1.3 : c.run ? 0.9 : 0.42;
        if (c.hitT > 0) sp *= 0.2;
        var a = Math.atan2(P[1] - c.y, P[0] - c.x), d = hyp(c.x, c.y, P[0], P[1]);
        c.x += Math.cos(a) * Math.min(sp, d); c.y += Math.sin(a) * Math.min(sp, d); c.walk += sp; c.face = Math.cos(a) >= 0 ? 1 : -1;
        if (d < 1.2) { c.pi++; if (c.pi >= c.path.length) { if (c.st === 'walk') { c.st = 'escaped'; Z.lost++; say('carLost'); R.snd('splash'); } else c.st = 'gone'; } }
      }
    });
  }

  // ================================================================ 隊長（浜の東の舟着き場）
  function setBoss() {
    var A = Z.A; Z.arena = A.arena.slice();
    Z.x = 640; Z.y = 232; Z.face = 1; Z.dir = 0; lineUp();
    Z.boss = { x: 790, y: 228, hp: 330, max: 330, st: 'idle', stT: 0, face: -1, shield: false, ph: 1, n: 0, ax: 0, ay: 0, flash: 0, walk: 0, decoys: 0, sweepR: 0 };
    Z.looks = []; Z.cars.forEach(function (c) { if (c.st === 'wait' || c.st === 'walk') c.st = 'gone'; });
    Z.bolts = []; Z.loose = []; cam(true);
  }
  function orbHit(o) {
    var B = Z.boss; o.dead = true;
    if (o.real) {
      Z.orbs.forEach(function (q) { if (!q.dead) { q.dead = true; burst(q.x, q.y, 6, ['#ffe8a0'], 1, 12); } });
      R.snd('hoshi_get'); gain(o.x, o.y); say('realHit', true);
      if (B) { B.shield = false; B.st = 'stag'; B.stT = 0; B.flash = 10; }
    } else {
      R.snd('otori'); Z.white = 0.7; burst(o.x, o.y, 16, ['#ffffff', '#ffe8a0'], 2, 16); say('decoyHit');
      Z.inv = 0; hurt(5, o.x, o.y, 30);
    }
  }
  function bossUpd() {
    var B = Z.boss; if (!B) return;
    B.stT++; if (B.flash > 0) B.flash--;
    var d = hyp(B.x, B.y, Z.x, Z.y), a = Math.atan2(Z.y - B.y, Z.x - B.x), A = Z.arena, fast = B.ph >= 2 ? 0.75 : 1;
    if (B.st !== 'thrust' && B.st !== 'down') B.face = Z.x >= B.x ? 1 : -1;
    if (B.hp <= B.max * 0.5 && B.ph === 1) { B.ph = 2; say('ph2', true); B.st = 'decoy'; B.stT = 0; }
    if (B.hp <= 0 && B.st !== 'down') { B.hp = 0; B.st = 'down'; B.stT = 0; B.shield = false; Z.orbs = []; Z.bolts = []; Z.state = 'goal'; Z.goalT = 0; R.snd('boss_die'); R.bgm(null); Z.shake = 8; Z.white = 0.6; return; }
    switch (B.st) {
      case 'idle': {
        var want = 66;
        if (d > want + 10) { slide(B, Math.cos(a) * 0.8, Math.sin(a) * 0.8, 8); B.walk += 0.8; }
        else if (d < want - 16) { slide(B, -Math.cos(a) * 0.6, -Math.sin(a) * 0.6, 8); B.walk += 0.6; }
        if (B.stT > 64 * fast) { B.n++; B.stT = 0; B.st = B.n % 3 === 0 ? 'decoy' : B.n % 2 ? 'thrust' : 'sweep'; if (B.st === 'thrust') { B.ax = Math.cos(a); B.ay = Math.sin(a); } }
        break;
      }
      case 'thrust':      // 竿の突き: 線で知らせてから、まっすぐ突っこむ
        if (B.stT < 34 * fast) { B.ax += (Math.cos(a) - B.ax) * 0.04; B.ay += (Math.sin(a) - B.ay) * 0.04; var al = Math.hypot(B.ax, B.ay) || 1; B.ax /= al; B.ay /= al; B.face = B.ax >= 0 ? 1 : -1; }
        else if (B.stT < 34 * fast + 18) {
          if (B.stT === Math.ceil(34 * fast)) R.snd('whoosh');
          slide(B, B.ax * 4.6, B.ay * 4.6, 8); if (B.stT % 2 === 0) part(B.x, B.y - 10, 0, 0, 12, '#ffe8a0', 2);
          if (hyp(B.x + B.ax * 14, B.y - 8 + B.ay * 14, Z.x, Z.y - 8) < 14) hurt(14, B.x, B.y);
        } else if (B.stT > 34 * fast + 18 + 30) { B.st = 'idle'; B.stT = 0; }
        break;
      case 'sweep':       // 薙ぎ払い: 輪で知らせてから、ぐるりと
        B.sweepR = 46;
        if (B.stT === Math.ceil(30 * fast)) { R.snd('whoosh'); Z.shake = 3; if (d < 48) hurt(12, B.x, B.y); burst(B.x, B.y - 8, 18, ['#ffe8a0', '#ffffff'], 2.2, 14); }
        if (B.stT > 30 * fast + 30) { B.st = 'idle'; B.stT = 0; }
        break;
      case 'decoy': {     // 囮の灯: いくつもの灯をまいて、光の幕の中へ。本物を打てば、幕が消える
        if (B.stT === 1) {
          var N = B.ph >= 2 ? 5 : 4, real = Math.floor(rng() * N), i, ang, cx = A[0] + A[2] / 2, cy = A[1] + A[3] / 2;
          B.shield = true; B.decoys++; Z.orbs = []; R.snd('drain'); say('decoy');
          for (i = 0; i < N; i++) { ang = i / N * PI * 2 + rng() * 0.5; Z.orbs.push({ x: B.x, y: B.y - 16, tx: cx + Math.cos(ang) * (A[2] * 0.34), ty: cy + Math.sin(ang) * (A[3] * 0.3), real: i === real && B.decoys <= 2, ph: rng() * 6, dead: false }); }
          if (B.decoys > 2) Z.orbs[real].real = false;      // 本物の光は 2 つまで（3 回目からは、どれも囮。時間で幕が消える）
        }
        var bx = A[0] + A[2] - 40, by = A[1] + A[3] / 2; if (hyp(B.x, B.y, bx, by) > 3) slide(B, (bx - B.x) * 0.03, (by - B.y) * 0.03, 8);
        Z.orbs.forEach(function (o) { o.ph += 0.05; o.x += (o.tx + Math.cos(o.ph) * 8 - o.x) * 0.05; o.y += (o.ty + Math.sin(o.ph * 1.3) * 5 - o.y) * 0.05; });
        if (B.stT % (B.ph >= 2 ? 96 : 110) === 60) { if (B.ph >= 2) { fire(B.x, B.y - 18, a - 0.3, 1.9); fire(B.x, B.y - 18, a, 1.9); fire(B.x, B.y - 18, a + 0.3, 1.9); } else fire(B.x, B.y - 18, a, 2.0); }
        var real2 = Z.orbs.some(function (o) { return o.real && !o.dead; });
        if (B.stT > (real2 ? 900 : 420)) { Z.orbs.forEach(function (o) { if (!o.dead) burst(o.x, o.y, 5, ['#ffe8a0'], 1, 10); }); Z.orbs = []; B.shield = false; B.st = 'idle'; B.stT = 0; }
        break;
      }
      case 'stag':        // よろめき（光の幕が消えた）
        if (B.stT > 190) { B.st = 'idle'; B.stT = 0; }
        break;
    }
  }

  // ================================================================ 区画の出口・神社・カメラ
  function areaUpd() {
    var A = Z.A;
    if (A.shrine && !Z.shrineMet && hyp(Z.x, Z.y, A.shrine.cx, A.shrine.cy) < A.shrine.r - 4) {
      Z.shrineMet = true;
      if (hasTalk('sata_jinja')) { Z.state = 'talk'; R.beginTalk('sata_jinja', { mid: true, onEnd: function () { Z.hp = HPMAX; Z.kzN = KZMAX; go(); pop(Z.x, Z.y - 30, '体力が もどった', '#b8ffd0'); } }); return; }
      Z.hp = HPMAX;
    }
    if (inRect(Z.x, Z.y, A.exit, 0)) {
      if (Z.foundA < Z.need) { if (!Z.exitDeny) { Z.exitDeny = true; say('needLeft', true); R.snd('deny'); } return; }
      if (Z.area < 2) { Z.state = 'trans'; Z.trans = { t: 0, to: Z.area + 1 }; R.snd('select'); }
      else if (!Z.boss) bossStart();
    } else Z.exitDeny = false;
  }
  function bossStart() {
    setBoss(); Z.boss.st = 'enter'; Z.state = 'talk'; ckpt = 3; keep = { found: Z.found, lost: Z.lost, spotted: Z.spotted, said: cp(Z.said), shrine: true, cave: Z.caveMet };
    var fin = function () { Z.boss.st = 'idle'; Z.boss.stT = 0; go(); R.bgm('boss'); banner('運び手の隊長', 'CAPTAIN OF THE LIGHT BEARERS', '#ffd890', 140); };
    R.bgm('misaki');
    if (hasTalk('sata_boss')) R.beginTalk('sata_boss', { mid: true, onEnd: fin }); else fin();
  }
  function transUpd() {
    var T = Z.trans; T.t++;
    if (T.t === 26) {
      enterArea(T.to, false); Z.trans = null; Z.fade = 1;
      var key = TALK_NEXT[T.to - 1], fin = function () { go(); banner(Z.A.name, Z.A.en, '#ffe8a0', 170); };
      if (key && hasTalk(key)) { Z.state = 'talk'; R.beginTalk(key, { mid: true, onEnd: fin }); } else { Z.state = 'play'; fin(); }
    }
  }
  // 会話の間に見せたい所（上の帯と下の文の枠にかくれない高さへ。地図の外は、絵の側で崖や丘を描く）:
  //   上陸の会話のはじめ = 沖の灯台 / 神社 = 社殿 / 大泊の浜 = 上の道を行く行列
  function focus() {
    var tk = G.state === 'talk' && G.talk, k = tk && tk.key, i = tk ? tk.i : 0, A = Z.A;
    if (k === 'sata' && i <= 2 && A.lighthouse) return [clamp(A.lighthouse[0] - 330, 0, A.w - W), clamp(A.lighthouse[1] - 170, 0, A.h - H)];
    if (k === 'sata_jinja' && A.shrine) return [A.shrine.x - W / 2, A.shrine.y - 150];
    if (k === 'sata_mid2' && A.id === 'odomari') return [0, -108];
    return null;
  }
  function cam(snap) {
    var A = Z.A, tx = clamp(Z.x - W / 2, 0, A.w - W), ty = clamp(Z.y - 14 - H / 2, 0, A.h - H), f = focus();
    if (f) { tx = f[0]; ty = f[1]; }
    if (snap) { Z.camX = tx; Z.camY = ty; } else { var k = f ? 0.06 : 0.12; Z.camX += (tx - Z.camX) * k; Z.camY += (ty - Z.camY) * k; }
  }
  function common() {
    Z.fx.forEach(function (p) { p.t--; if (!p.k) { p.x += p.vx; p.y += p.vy; p.vy += p.g; p.vx *= 0.96; } });
    Z.fx = Z.fx.filter(function (p) { return p.t > 0; });
    Z.pops.forEach(function (q) { q.t--; q.y -= 0.35; }); Z.pops = Z.pops.filter(function (q) { return q.t > 0; });
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.03); if (Z.flash > 0) Z.flash--;
    if (Z.fade > 0 && !Z.trans) Z.fade = Math.max(0, Z.fade - 0.05);
    if (Z.trans) Z.fade = Math.min(1, Z.trans.t / 24);
    if (Z.tipT > 0) Z.tipT--;
    var P = Z.proc;
    if (P.on) { P.t++; P.x += P.beach ? 0.32 : 0.06; }
    if (Z.boatGo > 0) Z.boatGo++;
    cam(false);
  }
  function talkScene() {      // 会話の合図（65_talk.js の ev）
    var tk = G.talk, key = tk && tk.key;
    if (key === 'sata') { if (evDone(tk, 'glow') && !Z.ev.glow) { Z.ev.glow = true; R.snd('hoshi_get'); Z.bottle.v = 0.6; burst(Z.x, Z.y - 14, 20, ['#bff6ff', '#ffffff', '#7af3ff'], 1.2, 30); } }
    else if (key === 'sata_jinja') {
      if (evDone(tk, 'bow') && !Z.ev.bow) { Z.ev.bow = true; Z.bowT = 90; R.snd('musubi'); }
      var gx = Z.A.shrine.x - 18, gy = Z.A.shrine.y + 36, d = hyp(Z.x, Z.y, gx, gy);      // 社殿の前へ（ゆっくり歩く）
      Z.moving = d > 1.5;
      if (Z.moving) { var a = Math.atan2(gy - Z.y, gx - Z.x); Z.x += Math.cos(a) * Math.min(0.9, d); Z.y += Math.sin(a) * Math.min(0.9, d); Z.walkA += 0.9; Z.dir = a; Z.face = Math.cos(a) >= 0 ? 1 : -1; mark(); }
      else { Z.face = 1; Z.dir = -PI / 2; }
    }
    else if (key === 'sata_end') {
      var B = Z.boss;
      if (evDone(tk, 'smoke') && B && !B.gone) { B.gone = true; R.snd('explosion'); for (var i = 0; i < 30; i++) part(B.x + (rng() - 0.5) * 20, B.y - rng() * 20, (rng() - 0.5) * 1.2, -rng() * 1.2, 50 + (rng() * 30 | 0), i % 2 ? '#c8c0d0' : '#8a8090', 3); }
      if (evDone(tk, 'boat') && !Z.boatGo) { Z.boatGo = 1; R.snd('splash'); }
      if (evDone(tk, 'bottle') && !Z.ev.bottle) { Z.ev.bottle = true; R.snd('musubi'); Z.bottle.v = 1; for (var j = 0; j < 16; j++) Z.fx.push({ k: 'fly', x: Z.x - Z.camX + (rng() - 0.5) * 120, y: Z.y - Z.camY - 20 + (rng() - 0.5) * 60, t: 40 + j * 3, T: 40 + j * 3 }); }
      if (evDone(tk, 'parade') && !Z.proc.beach) { Z.proc.beach = true; Z.proc.on = true; Z.proc.x = Z.camX - 30; Z.proc.y = 262; R.snd('taiko'); }
    }
    if (Z.proc.beach && Z.y > 186) Z.y -= 0.6;      // 行列に道をあける
  }

  // ================================================================ 1 コマ
  function step() {
    Z.t++;
    common();
    if (Z.state === 'trans') { transUpd(); return; }
    if (Z.state === 'over') { if (++Z.overT === 70) { G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } return; }
    if (Z.state === 'goal') {
      Z.goalT++;
      if (Z.goalT === 70) {
        Z.state = 'talk';
        var fin = function () { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; Z.state = 'done'; };
        if (hasTalk('sata_end')) { R.bgm('misaki'); R.beginTalk('sata_end', { mid: true, onEnd: fin }); } else fin();
      }
      return;
    }
    if (Z.state !== 'play' && Z.state !== 'boss') return;
    heroUpd(); if (Z.state === 'over') return;
    if (Z.state === 'play') { looksUpd(); carsUpd(); }
    boltsUpd(); bottleUpd();
    if (Z.state === 'boss') bossUpd();
    if (Z.state === 'play') areaUpd();
  }

  // ================================================================ 入口
  R.Sata = {
    ckText: 'ENTER でこの区画の はじめから',
    pad: 'sata',      // タッチ: 十字（▲ つき）・斬る・さがす・かざす・ダッシュ・交代（90_main.js・template.html の #touch.sata）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'sata'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      var fromCk = !!fromCheckpoint;
      rng = seedN === null ? Math.random : R.rng(seedN);
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      Z = newZ();
      if (fromCk && keep) { Z.found = keep.found; Z.lost = keep.lost; Z.spotted = keep.spotted; Z.said = cp(keep.said); Z.shrineMet = keep.shrine; Z.caveMet = keep.cave; }
      G.state = 'shoot'; G.stateT = 0;
      if (fromCk) { startPlay(Math.min(ckpt, 2), ckpt === 3, true); if (ckpt === 1 && Z.shrineMet) { Z.x = 280; Z.y = 150; cam(true); } return; }
      enterArea(0, false);
      if (talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.bgm('misaki'); R.beginTalk(talkKey, { mid: true, onEnd: function () { startPlay(0, false, false); Z.bottle.v = 0.6; } }); }
      else startPlay(0, false, false);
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
    idle: function () { if (!Z) return; Z.idleT++; Z.atk = 0; Z.dashT = 0; Z.srch = 0; Z.kz = 0; Z.stunT = 0; Z.hurtT = 0; common(); talkScene(); },      // 会話の間は、斬る・ダッシュなどの途中の形で止めない
    draw: function (F, SCALE) { if (Z && R.SataDraw) R.SataDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.SataDraw) R.SataDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, h = s.hurts || 0, f = Z ? Z.found : 0, sp = Z ? Z.spotted : 0, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      var tp = sec <= 480 ? 3 : sec <= 660 ? 2 : sec <= 900 ? 1 : 0, fp = f >= 18 ? 3 : f >= 15 ? 2 : f >= 12 ? 1 : 0, spp = sp === 0 ? 3 : sp <= 2 ? 2 : sp <= 5 ? 1 : 0;
      var hp = Math.max(0, (h <= 3 ? 3 : h <= 8 ? 2 : h <= 15 ? 1 : 0) - (s.retry || 0)), total = tp + fp + spp + hp;
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['取り返したかけら', f + ' / ' + TOTAL, fp], ['見つかった回数', sp + ' 回', spp], ['受けた傷', h + ' 回' + (s.retry ? '（やり直し ' + s.retry + '）' : ''), hp]],
        total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 絵（87_sata_draw.js）と確認用
    core: { z: function () { return Z; }, AREAS: AREAS, SAY: SAY, TOTAL: TOTAL, HPMAX: HPMAX, KZMAX: KZMAX, W: W, H: H, inDark: function (x, y) { return inDark(x, y); }, inSafe: function (x, y) { return inSafe(x, y); },
      blocked: function (x, y, r) { return blocked(x, y, r); }, target: function () { return target(); }, left: function () { return left(); } },
    state: function () {
      if (!Z) return null;
      return { t: Z.t, state: Z.state, area: Z.area, ckpt: ckpt, x: Math.round(Z.x), y: Math.round(Z.y), who: G.pl.who, hp: Z.hp, foundA: Z.foundA, need: Z.need, found: Z.found, lost: Z.lost, spotted: Z.spotted,
        frags: Z.frags.map(function (f) { return f.st; }).join(','), cars: Z.cars.map(function (c) { return c.st; }).join(','), looks: Z.looks.map(function (L) { return L.st + ':' + L.meter.toFixed(2); }).join(','),
        loose: Z.loose.length, bottle: +Z.bottle.v.toFixed(2), kzN: Z.kzN, boss: Z.boss ? Z.boss.st + ':' + Z.boss.hp + (Z.boss.shield ? ':shield' : '') : '', orbs: Z.orbs.filter(function (o) { return !o.dead; }).length,
        speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', paused: Z.paused };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: function (v) { god = !!v; },
      hurt: function (n) { if (Z) { Z.inv = 0; Z.dashT = 0; hurt(n, Z.x - 1, Z.y); } },
      area: function (i) { if (Z) { Z.state = 'play'; startPlay(Math.min(i, 2), i >= 3, false); } },
      boss: function (hp) { if (Z && Z.boss) Z.boss.hp = hp; },
      hp: function (v) { if (Z) Z.hp = v; },
      give: function (n) { if (Z) for (var i = 0; i < n; i++) { Z.foundA++; Z.found++; } }
    }
  };

  // ステージの登録（STAGES[23]）。第5章のマップの最初のマス（62_map.js の CH[4].stages[0]）
  R.STAGES.push({
    id: 'sata', ch: 5, shooter: 'sata', title: '第1話　佐多岬　星砂のしるべ', sub: 'STAGE 1  -  CAPE SATA : THE STAR-SAND COMPASS', bgm: 'misaki', len: 480,
    talk: 'sata', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
