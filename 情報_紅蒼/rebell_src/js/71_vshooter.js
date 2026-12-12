// 第2章 第4話（指宿）: 縦スクロールのシューティング。R.VShooter（入口の形は 70_shooter.js の R.Shooter と同じ）。
//   自機 = 大倉 咲が操る大きなマンタ。紅と蒼が背に乗り、切りかえ（Q・E）で前に出る子と弾が変わる（紅 = 広がる重い弾、蒼 = まっすぐ速い弾）。
//   たまりんは竜の姿で、ときどき上を横切って火を吐き、アイテムを落とす。ボム = 紅蒼交錯（ゲージ 100 で 1 回、二人そろって）。
//   体力は本編の紅と蒼の HP（G.pl.chars）。回復薬も使える。二人とも倒れたらゲームオーバー。中ボスを越えていれば、そこから再開。
//   画面: 480x270 のまん中に縦長の戦場（幅 FW = 224、左はし FX = 128）、左右のあいた所に HUD。
//   会話のキー: ibusuki（出撃の前。戦場の絵の上）/ ibusuki_boss（ボスが浮かび上がったとき）/ ibusuki_end（倒したあと）。R.TALKS に無ければ飛ばす。
//
// このファイルは「遊びの中身」と HUD だけを持つ。絵は 2 つの部品に分けてある（どちらも、このファイルより先に読みこまれる）:
//
// ■ R.VSBg（71_vs_bg.js）= 背景。指宿の海岸線を北から南へ（画面では下から上へ）。位置は「w = 下から数えたドット」で言う（0 = スタートの画面の下はし、LEN - 1 = いちばん上）。
//     build(env)                  はじめて始めるときに 1 回。env = { FW, FH, LEN, MID_W（中ボスで画面が止まる位置）, seed }
//     kindAt(x, w)                地形の種類を返す: 'sea' / 'shallow'（この 2 つが水）/ 'sand' / 'land' / 'rock' / 'road'。x = 0〜FW-1（整数）
//     sites                       地上の敵の置き場所 [{ kind: 'boat' | 'mine' | 'turret' | 'tank', x, w, drop?: 'P' | 'H' | 'C' }]。画面に入る少し前に、エンジンが出す
//     draw(g, scroll, t, day)     地形を描く。g = 戦場の左上を原点にした 2D コンテキスト（幅 FW・高さ FH に切りぬき済み）。scroll = いま画面の下はしにある w（小数）。
//                                 t = 止まらないコマ数（波などの動き用）。day = 0（夜明け前）〜 1（明るい朝）。エンジンは DAY0（夜明け）から 1 までを渡す
//     drawOver(g, scroll, t, day) 地形の上の動くもの（湯けむり・列車・鳥・雲の影など）。敵より下に描かれる
//     thumb(w, h)                 HUD の地図用の小さな絵（背景ぜんぶを w x h に縮めたキャンバス。下が w = 0）
//     marks                       HUD の地図に出す地名 [{ name, w }]
//     pier                        スタートの桟橋の先 { x, w }（出撃の前の会話の間、ここに 3 人とたまりんが立つ）
//
// ■ R.VSArt（71_vs_art.js）= 敵・自機・弾・爆発の絵と動き。V = { Z, G, FW, FH, FX, LEN, t, day, pre, water(x, y), kindAt(x, y) }（Z = 下の newZ の中身。読むだけ）
//     build(env)                  はじめて始めるときに 1 回。env = { FW, FH }
//     reset()                     ステージの始め・やり直しのたび（粒などを空に）
//     event(name, o)              出来事の知らせ（下の ev(...) の一覧）。爆発・火花・水しぶきなどは、これを受けて部品の中で出す
//     update(V)                   遊んでいる間、毎コマ（ポーズ中は呼ばれない）
//     idle(V)                     会話・結果の画面の間、毎コマ（粒だけ進める）
//     drawGround(g, V)            地形のすぐ上: 地上の敵（boat・mine・turret・tank）・中ボス・ボス・その航跡、空の敵の影
//     drawAir(g, V)               空の敵（drone・jet・carrier）・アイテム・自機の弾・たまりんの火
//     drawChars(F, V)             細かい層: マンタと 3 人・たまりんの竜（座標は戦場のドットのまま。絵は 2 倍の細かさで持ち、0.5 倍で描く。本編の主人公と同じ細かさ）
//     drawTop(g, V)               いちばん上: 敵弾・爆発・火花・水しぶき・交錯の斬撃
//   当たり判定の大きさは、このファイルが持つ（DEF の r、中ボス 22x30、ボス = 甲羅のだ円 52x46・頭 14x15・砲台 7）。絵は、その大きさに合わせる。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp;
  if (!R.VSBg || !R.VSArt) return;      // 絵の部品が読めていなければ、このステージは「準備中」のまま（R.shooterOf が null を返す）
  var Bg = R.VSBg, Art = R.VSArt;
  var FW = 224, FH = 270, FX = 128;          // 戦場の幅・高さ・左はし（480x270 の中）
  var MID_AT = 62 * 60, BOSS_AT = 122 * 60;   // 中ボスとボスの出るコマ（道中の時計 Z.st。中ボスとボスがいる間は止まる）
  var LEN = 5600;                             // 背景の長さ（ドット）
  var SPEED = (LEN - FH) / BOSS_AT;           // 背景の流れる速さ（ドット / コマ）。ボスが出るときに、ちょうど背景のいちばん上（長崎鼻の先の外海）に着く
  var MID_W = MID_AT * SPEED;                 // 中ボスで画面が止まる位置（w）
  var DAY_AT = 95 * 60;                       // 夜明けから朝になるまでのコマ数（Z.st）
  var DAY0 = 0.24;                            // 始まりの明るさ（0 = まっ暗な夜明け前。出撃の前から、海のきらめきと町の灯りが見えるくらいにしておく）
  var XS = FW / 192;                          // 台本の x（幅 192 で書いてある）を、いまの幅に合わせる
  var BOSS_NAME = '帝国機亀 アスピドケロン', MID_NAME = '帝国装甲艇 トリトン';
  var MID_X = 66, MID_SWAY = 34;              // 中ボスの動くまん中と、ゆれ幅（背景の約束: 中ボスの間は x 0〜125 が海。船体の幅は ±26）
  var BOSS_X = FW / 2 - 6;                    // ボスの動くまん中（背景の約束: ボスの間は x 0〜199 が海）
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', tamarin: '#48b762' };

  var Z = null;                // 中身（null = まだ始めていない）
  var cvLo = null, gLo = null; // 480x270 の裏キャンバス（下の層: 左右の地・地形・敵）
  var cvHi = null, gHi = null; // 480x270 の裏キャンバス（上の層: 敵弾・爆発。透明）
  var built = false, SITES = [], THUMB = null;
  var rng = Math.random, seedN = null, ckpt = 0, snap = null, talked = {};

  function can(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  // 絵の部品への知らせ。名前の一覧:
  //   shot { who }（自機が撃った）/ hit { x, y, k }（自機の弾が当たった）/ kill { x, y, kind, big, water }（敵を倒した）/ boom { x, y, big, water }（爆発 1 つ）
  //   hurt { x, y }（被弾）/ down { who }（倒れた）/ over { x, y }（二人とも倒れた）/ swap { who }（切りかえ）/ cross { x, y }（紅蒼交錯）/ pickup { x, y, k }
  //   tamIn { dir }（たまりんが来た）/ midIn / midDie { x, y } / bossIn / bossPhase { phase, x, y } / gunDie { x, y } / bossDie { x, y }
  //   surface { x, y }（出撃の前、マンタが浮かび上がる）/ start（出撃）
  function ev(name, o) { if (Art.event) Art.event(name, o || {}); }
  function kindAt(x, y) { return Bg.kindAt(clamp(Math.round(x), 0, FW - 1), clamp(Math.round(Z.scroll + (FH - y)), 0, LEN - 1)); }
  function isWater(x, y) { var k = kindAt(x, y); return k === 'sea' || k === 'shallow'; }
  var VV = { Z: null, G: G, FW: FW, FH: FH, FX: FX, LEN: LEN, t: 0, day: 0, pre: null, water: isWater, kindAt: kindAt };
  function view() { VV.Z = Z; VV.t = Z.t + Z.idleT; VV.day = DAY0 + (1 - DAY0) * clamp(Z.st / DAY_AT, 0, 1); VV.pre = Z.state === 'ready' ? Z.pre : null; return VV; }

  // ---------------------------------------------------------------- 状態
  function newZ() {
    return {
      t: 0, st: 0, vs: 0, scroll: 0, idleT: 0, state: 'play', paused: false, x: FW * 0.45, y: FH - 112, bank: 0, inv: 120, cd: 0, power: 1, score: 0, shown: 0,
      chain: 0, chainT: 0, maxChain: 0, kills: 0, hits: 0, shots: [], eb: [], foes: [], items: [], pops: [],
      cross: 100, crossT: 0, crossX: 0, crossY: 0, swapCd: 0, swapT: 0, boss: null, mid: null, warnT: 0, introT: 170, flashT: 0,
      tam: null, tamNext: 25 * 60, tamCount: 0, endT: 0, overT: 0, speech: null, speechCd: 0, ev: 0, site: 0, shake: 0, sx: 0, sy: 0, resumeT: 0,
      bossDone: false, midDone: false, pre: null, auto: false
    };
  }
  function say(who, text, dur, force) {
    if (!force && (Z.speechCd > 0 || Z.speech)) return;
    Z.speech = { who: who, text: text, t: dur || 70 }; Z.speechCd = (dur || 70) + 40;
  }
  function front() { return G.pl.chars[G.pl.who]; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function both() { return !G.pl.chars.kurenai.down && !G.pl.chars.aoi.down; }
  function pinch() { var c = front(); return c.hp <= c.max * 0.25 || G.pl.chars[other(G.pl.who)].down; }
  function boom(x, y, big) { ev('boom', { x: x, y: y, big: !!big, water: isWater(x, y) }); }
  function pop(x, y, s, c) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 40 }); }

  // ---------------------------------------------------------------- 敵
  //   r = 当たり判定の半径。ground = 地上の敵（'water' = 海の上、'land' = 陸の上。背景と一緒に流れる。置き場所は Bg.sites）
  var DEF = {
    drone: { hp: 3, r: 6, pts: 100 },
    jet: { hp: 5, r: 7, pts: 200 },
    carrier: { hp: 70, r: 16, pts: 2000, big: true },
    boat: { hp: 16, r: 8, pts: 400, ground: 'water', big: true },
    mine: { hp: 6, r: 5, pts: 150, ground: 'water' },
    turret: { hp: 22, r: 7, pts: 500, ground: 'land', big: true },
    tank: { hp: 18, r: 7, pts: 450, ground: 'land' }
  };
  function spawn(kind, x, y, o) {
    var d = DEF[kind], e = { kind: kind, x: x, y: y, hp: d.hp, max: d.hp, r: d.r, t: 0, flash: 0, vx: 0, vy: 0, cd: 40 + (rng() * 40 | 0) };
    for (var k in (o || {})) e[k] = o[k];
    Z.foes.push(e); return e;
  }
  function aim(x, y) { return Math.atan2(Z.y - y, Z.x - x); }
  function shoot(x, y, ang, sp, col, r) { Z.eb.push({ x: x, y: y, vx: Math.cos(ang) * sp, vy: Math.sin(ang) * sp, c: col || 'r', r: r || 0 }); }
  function fan(x, y, ang, n, spread, sp, col, r) { for (var i = 0; i < n; i++) shoot(x, y, ang + (n > 1 ? (i / (n - 1) - 0.5) * spread : 0), sp, col, r); }
  function ring(x, y, n, sp, col, off, r) { for (var i = 0; i < n; i++) shoot(x, y, (off || 0) + i * Math.PI * 2 / n, sp, col, r); }

  function updFoe(e) {
    e.t++;
    if (DEF[e.kind].ground) {      // 地上の敵: 背景の上の位置 e.w から、画面の y を出す
      if (e.kind === 'tank' && !e.stop) {      // 戦車は、ゆっくり手前（北）へ進む。水ぎわで止まる
        var k2 = Bg.kindAt(clamp(Math.round(e.x), 0, FW - 1), clamp(Math.round(e.w - 10), 0, LEN - 1));
        if (k2 === 'sea' || k2 === 'shallow') e.stop = true; else e.w -= 0.25;
      }
      e.y = FH - (e.w - Math.floor(Z.scroll));
    }
    switch (e.kind) {
      case 'drone':
        e.y += e.vy || 1.1; e.x += Math.sin((e.t + (e.ph || 0)) / 20) * (e.amp || 0.8);
        if (--e.cd <= 0 && e.y < FH - 80) { e.cd = 70 + (rng() * 50 | 0); shoot(e.x, e.y, aim(e.x, e.y), 1.6, 'r'); }
        break;
      case 'jet':      // 上から速く入り、途中で横へ曲がって去る
        if (e.t < 50) e.y += 2.6; else { e.y += 0.6; e.x += e.dir * 2.2; }
        if (e.t === 40) fan(e.x, e.y, aim(e.x, e.y), 3, 0.5, 2.0, 'o');
        break;
      case 'boat':
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 60) { e.cd = 100; fan(e.x, e.y, aim(e.x, e.y), 3, 0.42, 1.6, 'r'); }
        break;
      case 'mine': break;
      case 'turret':
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 70) { e.cd = 90; fan(e.x, e.y, aim(e.x, e.y), 5, 0.9, 1.4, 'v'); }
        break;
      case 'tank':
        if (--e.cd <= 0 && e.y > 10 && e.y < FH - 60) { e.cd = 80; shoot(e.x, e.y, aim(e.x, e.y), 1.9, 'o'); }
        break;
      case 'carrier':
        e.y += e.y < 50 ? 0.8 : 0.12;
        if (--e.cd <= 0 && e.y > 20) { e.cd = 70; ring(e.x, e.y, 12, 1.3, 'c', e.t / 30); }
        break;
    }
    if (e.flash > 0) e.flash--;
    if (e.y > FH + 30 || e.y < -80 || e.x < -40 || e.x > FW + 40) e.gone = true;
  }
  function killFoe(e, byCross) {
    e.dead = true; Z.kills++; G.kills = (G.kills || 0) + 1;
    var d = DEF[e.kind], mult = 1 + Math.min(7, Math.floor(Z.chain / 8));
    Z.chain++; Z.chainT = 70; Z.maxChain = Math.max(Z.maxChain, Z.chain);
    Z.score += d.pts * mult; pop(e.x, e.y - 6, String(d.pts * mult), '#ffe98a');
    ev('kill', { x: e.x, y: e.y, kind: e.kind, big: !!d.big, water: isWater(e.x, e.y) });
    R.snd(e.kind === 'carrier' ? 'explosion' : 'enemy_die');
    if (!byCross) Z.cross = Math.min(200, Z.cross + (e.kind === 'carrier' ? 8 : 1.2));
    if (e.kind === 'mine') ring(e.x, e.y, 8, 1.2, 'o');      // 機雷は、こわすと弾がはじける
    if (e.drop) dropItem(e.x, e.y, e.drop);
    else if (rng() < (e.kind === 'drone' ? 0.06 : 0.18)) dropItem(e.x, e.y, 'star');
    if (R.GX && R.GX.gainExp) { var lv = G.pl.lv; R.GX.gainExp(e.kind === 'carrier' ? 6 : 1); G.toast = null; if (G.pl.lv > lv) pop(Z.x, Z.y - 22, 'LEVEL UP!', '#ffe04a'); }
    if (Z.chain > 0 && Z.chain % 20 === 0) say('tamarin', 'すごいすごい！', 50);
  }
  function hurtFoe(e, dmg) {
    if (e.dead || e.inv) return;
    e.hp -= dmg; e.flash = 3; Z.score += 2;
    if (e.hp <= 0) killFoe(e, Z.crossT > 0);
  }
  function dropItem(x, y, k) { Z.items.push({ x: x, y: y, k: k, vy: -1.2, t: 0 }); }

  // ---------------------------------------------------------------- 台本（空の敵。t = 秒。x は幅 192 で書いてある）。地上の敵は、背景の置き場所（Bg.sites）から出る
  function line(kind, n, x0, dx, gap, o) { var L = []; for (var i = 0; i < n; i++) L.push([kind, x0 + dx * i, i * gap, o]); return L; }
  function vee(kind, n, xc, dx, gap, o) { var L = []; for (var i = 0; i < n; i++) { var k = Math.ceil(i / 2) * (i % 2 ? -1 : 1); L.push([kind, xc + dx * k, Math.abs(k) * gap, o]); } return L; }
  var SCRIPT = [];
  function at(sec, list) { list.forEach(function (q) { SCRIPT.push({ t: Math.round(sec * 60) + q[2], kind: q[0], x: q[1] * XS, o: q[3] || {} }); }); }
  (function () {
    at(3, line('drone', 5, 40, 28, 14, { amp: 0.6 }));
    at(8, line('drone', 5, 150, -28, 14, { amp: 0.6 }));
    at(14, line('jet', 3, 30, 10, 18, { dir: 1 }).concat(line('jet', 3, 160, -10, 18, { dir: -1 })));
    at(19, vee('drone', 7, 96, 20, 12, { amp: 0.4 }));
    at(25, [['carrier', 96, 0, { drop: 'P' }]]);
    at(30, line('drone', 8, 20, 22, 10, { amp: 1.2, vy: 1.3 }));
    at(36, line('jet', 4, 20, 14, 14, { dir: 1 }));
    at(41, line('drone', 6, 96, 0, 16, { amp: 2.2 }));
    at(46, line('jet', 3, 170, -12, 16, { dir: -1 }).concat(line('jet', 3, 20, 12, 16, { dir: 1 })));
    at(51, vee('drone', 7, 60, 14, 10, { amp: 0.8 }));
    at(56, line('drone', 5, 150, -20, 12, { amp: 1.0 }));
    // 中ボス（MID_AT = 62 秒。中ボスがいる間は、この時計は止まる）
    at(64, line('drone', 6, 60, 14, 12, { amp: 1.6 }));
    at(69, line('jet', 3, 170, -12, 16, { dir: -1 }).concat(line('jet', 3, 20, 12, 16, { dir: 1 })));
    at(75, [['carrier', 60, 0, { drop: 'H' }], ['drone', 140, 20], ['drone', 160, 30]]);
    at(81, line('drone', 10, 14, 18, 8, { amp: 1.0, vy: 1.4 }));
    at(87, line('jet', 5, 30, 32, 10, { dir: 1 }));
    at(93, vee('drone', 9, 96, 18, 10, { amp: 0.5 }));
    at(99, [['carrier', 130, 0, { drop: 'C' }], ['drone', 40, 30], ['drone', 60, 44]]);
    at(105, line('jet', 5, 160, -32, 10, { dir: -1 }));
    at(110, line('drone', 8, 160, -20, 10, { amp: 0.8 }));
    at(116, line('drone', 6, 40, 24, 10, { amp: 1.2 }).concat(line('jet', 2, 96, 20, 30, { dir: 1 })));
    SCRIPT.sort(function (a, b) { return a.t - b.t; });
  })();
  function runScript() {
    while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].t <= Z.st) {
      var q = SCRIPT[Z.ev++], o = {}; for (var k in q.o) o[k] = q.o[k];
      spawn(q.kind, q.x, -12, o);
    }
  }
  // 地上の敵: 置き場所が画面の上のはしに近づいたら出す
  function runSites() {
    while (Z.site < SITES.length && SITES[Z.site].w <= Z.scroll + FH + 24) {
      var s = SITES[Z.site++]; if (!DEF[s.kind] || !DEF[s.kind].ground) continue;
      var e = spawn(s.kind, s.x, 0, { w: s.w, drop: s.drop }); e.y = FH - (e.w - Math.floor(Z.scroll));
    }
  }

  // 背景が置き場所（sites）を持っていないときの予備: 110 ドットごとに 1 つ、その場所の地形に合うものを置く（固定の乱数。スタート・中ボス・ボスの画面には置かない）
  function autoSites() {
    var rnd = R.rng(4711), S = [], w, tries, x, k, wet, ok, dx, kd;
    function kk(px, pw) { var q = Bg.kindAt(clamp(px, 0, FW - 1), clamp(pw, 0, LEN - 1)); return q === 'sea' ? 1 : q === 'shallow' ? 2 : q === 'sand' || q === 'road' ? 3 : 4; }
    for (w = 430; w < LEN - FH - 140; w += 110) {
      if (w > MID_W - 60 && w < MID_W + FH + 60) continue;
      for (tries = 0; tries < 16; tries++) {
        x = 16 + Math.floor(rnd() * (FW - 32)); k = kk(x, w); if (k === 2) continue;
        wet = k === 1; ok = true;
        for (dx = -10; dx <= 10; dx += 10) if ((kk(x + dx, w) === 1) !== wet || (kk(x + dx, w + 10) === 1) !== wet || (kk(x + dx, w - 10) === 1) !== wet) ok = false;
        if (!ok) continue;
        kd = wet ? (rnd() < 0.5 ? 'boat' : 'mine') : k === 3 ? 'tank' : 'turret';
        S.push({ kind: kd, x: x, w: w });
        if (kd === 'mine') { S.push({ kind: 'mine', x: clamp(x + 20, 12, FW - 12), w: w + 16 }); S.push({ kind: 'mine', x: clamp(x - 18, 12, FW - 12), w: w + 30 }); }
        break;
      }
    }
    return S;
  }

  // ---------------------------------------------------------------- たまりん（竜）の援護: 上を横切りながら、下へ火を吐き、アイテムを 1 つ落とす
  var TAM_LINES = ['ぼくもいるよー！', 'もえちゃえー！', 'まかせて！', 'ぼくも てつだう！'];
  function updTamarin() {
    if (!Z.tam && Z.t >= Z.tamNext && !Z.mid && Z.state === 'play') {
      var dir = rng() < 0.5 ? 1 : -1; Z.tamCount++;
      Z.tam = { x: dir > 0 ? -20 : FW + 20, y: 46, dir: dir, t: 0, dropped: false };
      Z.tamNext = Z.t + (Z.boss ? 14 : 24) * 60;
      say('tamarin', TAM_LINES[(Z.tamCount - 1) % TAM_LINES.length], 70, true); ev('tamIn', { dir: dir });
    }
    var T = Z.tam; if (!T) return;
    T.t++; T.x += T.dir * 1.3; T.y = 46 + Math.sin(T.t / 14) * 5;
    if (T.t % 5 === 0 && T.x > 6 && T.x < FW - 6) Z.shots.push({ x: T.x, y: T.y + 12, vx: (rng() - 0.5) * 0.4, vy: 3.2, dmg: 1.4, k: 'fire', pierce: 1, tam: true });
    if (!T.dropped && Math.abs(T.x - FW / 2) < 4) { T.dropped = true; dropItem(T.x, T.y + 10, pinch() ? 'H' : Z.power < 4 ? 'P' : 'star'); }
    if (T.x < -30 || T.x > FW + 30) Z.tam = null;
  }

  // ---------------------------------------------------------------- 中ボス（装甲艇トリトン）とボス（機亀アスピドケロン）
  function startMid() {
    Z.mid = { x: MID_X, y: -40, hp: 1200, max: 1200, t: 0, t0: -1, r: 20, flash: 0, leave: 0 };
    R.bgm('midboss'); say('kurenai', 'でっかい船！', 60, true); ev('midIn');
  }
  function updMid() {
    var M = Z.mid; M.t++;
    if (M.y < 56 && !M.leave) M.y += 0.8;
    else if (!M.leave) {
      if (M.t0 < 0) M.t0 = M.t;                                  // 動き始めは、いまいる所から（とちゅうで飛ばない）
      M.x = MID_X + Math.sin((M.t - M.t0) / 70) * MID_SWAY;      // 海の上だけを左右に動く（右がわは砂浜と町）
      if (M.t % 50 === 0) fan(M.x, M.y + 20, aim(M.x, M.y + 20), 5, 0.8, 1.7, 'r');
      if (M.t % 120 === 60) ring(M.x, M.y, 16, 1.2, 'v', M.t / 40);
      if (M.t % 90 === 30) { fan(M.x - 16, M.y + 10, Math.PI / 2, 3, 0.6, 1.4, 'o'); fan(M.x + 16, M.y + 10, Math.PI / 2, 3, 0.6, 1.4, 'o'); }
      if (M.t > 25 * 60) M.leave = 1;
    } else M.y -= 1.2;
    if (M.flash > 0) M.flash--;
    if (M.hp <= 0 && !M.dead) {
      M.dead = true; Z.score += 20000; pop(M.x, M.y, '20000', '#ffe98a');
      ev('midDie', { x: M.x, y: M.y });
      R.snd('boss_die'); Z.eb = []; dropItem(M.x - 10, M.y, 'P'); dropItem(M.x + 10, M.y, 'H');
      endMid();
    } else if (M.leave && M.y < -60) { dropItem(FW / 2, 20, 'P'); endMid(); }
  }
  function endMid() {
    Z.mid = null; Z.midDone = true; R.bgm((G.S && G.S.bgm) || 'city');
    ckpt = 1; snap = { score: Z.score, kills: Z.kills, maxChain: Z.maxChain, hits: Z.hits, st: Z.st, t: Z.t, scroll: Z.scroll };
    say('aoi', 'うん、抜けたね。', 60, true);
  }
  function startBoss() {
    var ease = Math.max(0.6, 1 - 0.15 * ((G.stg && G.stg.retry) || 0));      // やり直すたび、ボスの体力 −15%（下限 60%）
    var hp = Math.round(3600 * ease);
    Z.boss = { x: BOSS_X, y: -70, hp: hp, max: hp, t: 0, t0: -1, sway: 24, phase: 0, flash: 0, guns: [{ dx: -30, dy: -16, hp: 60 }, { dx: 30, dy: -16, hp: 60 }, { dx: -26, dy: 20, hp: 60 }, { dx: 26, dy: 20, hp: 60 }], met: false };
    Z.warnT = 200; R.bgm('boss'); ev('bossIn');
  }
  function bossGunPos(B, g) { return { x: B.x + g.dx, y: B.y + g.dy }; }
  function updBoss() {
    var B = Z.boss; B.t++;
    if (Z.warnT > 0) return;
    if (B.y < 70) { B.y += 0.7; if (B.y >= 70 && !B.met) { B.met = true; if (!talked.boss && hasTalk('ibusuki_boss')) { talked.boss = true; Z.eb = []; Z.shots = []; talk('ibusuki_boss'); return; } } return; }
    var ph = B.hp > B.max * 0.6 ? 0 : B.hp > B.max * 0.3 ? 1 : 2;
    if (ph !== B.phase) { B.phase = ph; Z.eb = []; dropItem(B.x, B.y + 40, 'P'); Z.shake = 12; R.snd('roar'); ev('bossPhase', { phase: ph, x: B.x, y: B.y }); if (ph === 2) say('tamarin', 'まけないもん！', 70, true); }
    if (B.t0 < 0) B.t0 = B.t;
    B.sway += ((ph === 2 ? 34 : 24) - B.sway) * 0.03;      // ゆれ幅は、ゆっくり変える（段が変わっても飛ばない）
    B.x = BOSS_X + Math.sin((B.t - B.t0) / 120) * B.sway;  // 甲羅のはし（±52）が、右の岸にかからない範囲
    var t = B.t;
    // 甲羅の砲台（残っているもの）
    B.guns.forEach(function (g, i) {
      if (g.hp <= 0) return;
      var p = bossGunPos(B, g);
      if ((t + i * 23) % (ph === 0 ? 90 : 70) === 0) fan(p.x, p.y, aim(p.x, p.y), 3, 0.5, 1.5, 'r');
    });
    var hx = B.x, hy = B.y + 52;      // 頭（口）
    if (ph === 0) {
      if (t % 100 === 50) ring(hx, hy, 14, 1.2, 'c', t / 50);
    } else if (ph === 1) {
      if (t % 6 === 0) shoot(hx, hy, Math.PI / 2 + Math.sin(t / 25) * 1.0, 1.9, 'v');      // 首をふって、うずを吐く
      if (t % 110 === 0) ring(hx, hy, 20, 1.0, 'o', t / 40);
    } else {
      if (t % 5 === 0) { shoot(hx, hy, Math.PI / 2 + Math.sin(t / 18) * 1.2, 2.1, 'v'); shoot(hx, hy, Math.PI / 2 - Math.sin(t / 18) * 1.2, 2.1, 'c'); }
      if (t % 80 === 0) fan(hx, hy, aim(hx, hy), 7, 1.1, 1.8, 'r');
    }
    if (B.flash > 0) B.flash--;
    if (B.t > 100 * 60 && !B.dead) { B.timeout = true; B.hp = 0; }      // 時間切れ: 沈んでいく（クリアにはなる）
    if (B.hp <= 0 && !B.dead) {
      B.dead = true; B.deadT = 0; Z.eb = []; R.snd('boss_die'); ev('bossDie', { x: B.x, y: B.y });
      if (!B.timeout) { Z.score += 50000; pop(B.x, B.y, '50000', '#ffe98a'); }
      say('tamarin', 'やったぁー！', 90, true);
    }
  }
  function updBossDead() {
    var B = Z.boss; B.deadT++;
    if (B.deadT % 6 === 0 && B.deadT < 120) boom(B.x + (rng() - 0.5) * 90, B.y + (rng() - 0.5) * 80, true);
    B.y += 0.25; Z.shake = B.deadT < 120 ? 4 : 0;
    if (B.deadT === 150) { Z.boss = null; Z.bossDone = true; Z.endT = 90; R.bgm((G.S && G.S.bgm) || 'city'); }
  }

  // ---------------------------------------------------------------- 自機
  function fire() {
    var who = G.pl.who, p = Z.power, i;
    if (Z.cd > 0) return;
    if (who === 'aoi') {      // 蒼: まっすぐ速い連射（針）
      Z.cd = 4;
      var n = [1, 2, 3, 4][p - 1], gap = 5;
      for (i = 0; i < n; i++) Z.shots.push({ x: Z.x + (i - (n - 1) / 2) * gap, y: Z.y - 14, vx: 0, vy: -7.5, dmg: 1.5, k: 'needle' });
      if (Z.t % 8 === 0) R.snd('slash_blue1');
    } else {      // 紅: 広がる重い弾（三日月。貫通）
      Z.cd = 10;
      var m = [3, 3, 5, 7][p - 1], sp = [0.28, 0.42, 0.62, 0.84][p - 1];
      for (i = 0; i < m; i++) { var a = -Math.PI / 2 + (i / (m - 1) - 0.5) * sp; Z.shots.push({ x: Z.x, y: Z.y - 12, vx: Math.cos(a) * 4.4, vy: Math.sin(a) * 4.4, dmg: i === (m - 1) / 2 ? 6 : 4, k: 'crescent', pierce: 2 }); }
      R.snd('slash_red1');
    }
    ev('shot', { who: who });
  }
  function updPlayer() {
    var s = I.down.dash ? 1.1 : 2.2, mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), x0 = Z.x;
    if (mx && my) { mx *= 0.7071; my *= 0.7071; }
    var dg = I.drag; if (dg && (dg.dx || dg.dy)) { Z.x += dg.dx * 1.5; Z.y += dg.dy * 1.5; dg.dx = 0; dg.dy = 0; }      // 指でなぞった量（320x180 のドット）→ この画面（480x270）のドット。2026-12-07: 前は / 4 で、指の 6 分の 1 しか動かなかった
    Z.x = clamp(Z.x + mx * s, 14, FW - 14); Z.y = clamp(Z.y + my * s, 20, FH - 16);
    Z.bank += (clamp((Z.x - x0) / 2.2, -1, 1) - Z.bank) * 0.18;      // 横へ動くと、少し傾く（-1 = 左、1 = 右）
    if (Z.cd > 0) Z.cd--; if (Z.inv > 0) Z.inv--; if (Z.swapCd > 0) Z.swapCd--; if (Z.swapT > 0) Z.swapT--;
    if (I.down.attack || I.down.jump || I.down.shot || Z.auto || (dg && dg.on)) fire();      // タッチでは、画面にさわっているあいだ撃ちつづける（喜入と同じ。2026-12-07）
  }
  function hurtPlayer() {
    if (Z.inv > 0 || Z.crossT > 0 || (R.VShooter.debug && R.VShooter.debug.god)) return;
    var p = G.pl, c = front();
    c.hp = Math.max(0, c.hp - Math.ceil(c.max * 0.25)); Z.hits++; if (G.stg) { G.stg.hurts++; G.stg.dmg = (G.stg.dmg || 0) + 1; }
    Z.inv = 110; Z.eb = Z.eb.filter(function (b) { return Math.hypot(b.x - Z.x, b.y - Z.y) > 40; });
    Z.power = Math.max(Math.min(Z.power, 2), Z.power - 1); Z.shake = 8; Z.chain = 0;
    R.snd('hurt'); ev('hurt', { x: Z.x, y: Z.y });
    say(p.who, p.who === 'kurenai' ? 'いったぁ！' : 'っ……！', 50, true);
    if (c.hp <= 0) {
      c.down = true; var o = other(p.who); ev('down', { who: p.who });
      if (!p.chars[o].down) { p.who = o; Z.inv = 150; R.snd('switch'); say('saki', o === 'kurenai' ? '紅さん、お願いします！' : '蒼さん、お願いします！', 80, true); }
      else { Z.state = 'over'; Z.overT = 60; ev('over', { x: Z.x, y: Z.y }); R.snd('explosion'); }
    }
  }
  function useCross() {
    if (Z.cross < 100 || !both() || Z.crossT > 0) { R.snd('deny'); return; }
    Z.cross -= 100; Z.crossT = 90; Z.crossX = Z.x; Z.crossY = Z.y; Z.inv = Math.max(Z.inv, 150);
    R.snd('cross'); Z.eb = []; Z.shake = 10; ev('cross', { x: Z.x, y: Z.y });
    Z.foes.forEach(function (e) { if (e.y > -10) hurtFoe(e, 40); });
    if (Z.mid) { Z.mid.hp -= 60; Z.mid.flash = 6; }
    if (Z.boss && !Z.boss.dead && Z.boss.y >= 70) { Z.boss.hp -= 90; Z.boss.flash = 6; }
    say('kurenai', '紅蒼――', 40, true);
  }
  function usePotion() {
    var p = G.pl, c = front(), ow = other(p.who), o = p.chars[ow];
    if (!(p.potions > 0) || (c.hp >= c.max && !o.down)) { R.snd('deny'); return; }
    p.potions--; R.snd('potion'); ev('pickup', { x: Z.x, y: Z.y, k: 'potion' });
    if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); say('tamarin', ow === 'kurenai' ? 'くれない！' : 'あおい！', 60, true); }
    c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.x, Z.y - 14, 'HP+', '#9dffb0');
  }
  function swap() {
    var p = G.pl, to = other(p.who);
    if (p.chars[to].down) { R.snd('deny'); return; }
    if (Z.swapCd > 0) return;
    p.who = to; Z.swapCd = 30; Z.swapT = 12; R.snd('switch'); ev('swap', { who: to });
    say(to, to === 'kurenai' ? 'あたしの番！' : '私が撃つね', 50);
  }

  // ---------------------------------------------------------------- 1 コマ
  function step() {
    Z.t++; if (Z.speechCd > 0) Z.speechCd--; if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.introT > 0) Z.introT--; if (Z.flashT > 0) Z.flashT--; if (Z.resumeT > 0) Z.resumeT--; if (Z.shake > 0) Z.shake--;
    if (Z.crossT > 0) { Z.crossT--; if (Z.crossT === 70) say('aoi', '――交錯！', 40, true); }
    if (Z.chainT > 0 && --Z.chainT === 0) Z.chain = 0;
    Z.vs = 0;
    if (!Z.mid && !Z.boss && !Z.bossDone) { Z.st++; var s0 = Z.scroll; Z.scroll = Math.min(LEN - FH, Z.st * SPEED); Z.vs = Z.scroll - s0; }
    if (Z.st === MID_AT && !Z.midDone && !Z.mid) startMid();
    if (Z.st === BOSS_AT && !Z.boss && !Z.bossDone) startBoss();
    if (Z.warnT > 0) Z.warnT--;
    if (!Z.mid && !Z.boss) runScript();
    runSites();
    updTamarin();
    if (Z.state === 'play') updPlayer();
    var i, j, e, b, s;
    for (i = 0; i < Z.foes.length; i++) updFoe(Z.foes[i]);
    if (Z.mid) updMid();
    if (Z.boss) { if (Z.boss.dead) updBossDead(); else updBoss(); }
    if (G.state !== 'shoot') return;      // ボスの前の会話が始まった
    // 自機の弾
    for (i = 0; i < Z.shots.length; i++) {
      s = Z.shots[i]; s.x += s.vx; s.y += s.vy;
      if (s.y < -10 || s.y > FH + 10 || s.x < -10 || s.x > FW + 10) { s.dead = true; continue; }
      for (j = 0; j < Z.foes.length && !s.dead; j++) {
        e = Z.foes[j]; if (e.dead || e.y < -4) continue;
        if (Math.abs(s.x - e.x) < e.r + 3 && Math.abs(s.y - e.y) < e.r + 4) { if (s.hit === e) continue; hurtFoe(e, s.dmg); s.hit = e; ev('hit', { x: s.x, y: s.y, k: s.k }); if (!(s.pierce > 0) || --s.pierce < 0) s.dead = true; }
      }
      var M = Z.mid;
      if (!s.dead && M && !M.dead && Math.abs(s.x - M.x) < 22 && Math.abs(s.y - M.y) < 30) { M.hp -= s.dmg; M.flash = 3; Z.score += 5; s.dead = true; ev('hit', { x: s.x, y: s.y, k: s.k }); }
      var B = Z.boss;
      if (!s.dead && B && !B.dead && B.y >= 60) {
        for (j = 0; j < B.guns.length; j++) { var g = B.guns[j]; if (g.hp <= 0) continue; var gp = bossGunPos(B, g); if (Math.abs(s.x - gp.x) < 7 && Math.abs(s.y - gp.y) < 7) { g.hp -= s.dmg; s.dead = true; ev('hit', { x: s.x, y: s.y, k: s.k }); if (g.hp <= 0) { ev('gunDie', { x: gp.x, y: gp.y }); Z.score += 3000; pop(gp.x, gp.y, '3000', '#ffe98a'); R.snd('explosion'); } break; } }
        if (!s.dead && Math.abs(s.x - B.x) < 14 && s.y > B.y + 36 && s.y < B.y + 66) { B.hp -= s.dmg * 1.3; B.flash = 3; Z.score += 5; s.dead = true; ev('hit', { x: s.x, y: s.y, k: s.k }); }      // 頭（弱点）
        else if (!s.dead && Math.pow((s.x - B.x) / 52, 2) + Math.pow((s.y - B.y) / 46, 2) < 1) { B.hp -= s.dmg * 0.35; B.flash = 2; s.dead = true; ev('hit', { x: s.x, y: s.y, k: s.k, hard: true }); }      // 甲羅（かたい）
      }
    }
    Z.shots = Z.shots.filter(function (q) { return !q.dead; });
    // 敵弾
    for (i = 0; i < Z.eb.length; i++) {
      b = Z.eb[i]; b.x += b.vx; b.y += b.vy;
      if (b.x < -8 || b.x > FW + 8 || b.y < -8 || b.y > FH + 8) { b.dead = true; continue; }
      if (Z.state === 'play' && Math.abs(b.x - Z.x) < 3 + b.r && Math.abs(b.y - Z.y) < 3 + b.r && Math.hypot(b.x - Z.x, b.y - Z.y) < 2.2 + b.r + 1) { b.dead = true; hurtPlayer(); }
    }
    Z.eb = Z.eb.filter(function (q) { return !q.dead; });
    // 体当たり
    if (Z.state === 'play') for (i = 0; i < Z.foes.length; i++) { e = Z.foes[i]; if (!e.dead && Math.hypot(e.x - Z.x, e.y - Z.y) < e.r + 4) { hurtPlayer(); hurtFoe(e, 10); } }
    Z.foes = Z.foes.filter(function (q) { return !q.dead && !q.gone; });
    // アイテム
    for (i = 0; i < Z.items.length; i++) {
      var it = Z.items[i]; it.t++; it.vy = Math.min(1.0, it.vy + 0.05); it.y += it.vy;
      var d = Math.hypot(it.x - Z.x, it.y - Z.y);
      if (d < 36 && Z.state === 'play') { it.x += (Z.x - it.x) * 0.12; it.y += (Z.y - it.y) * 0.12; }
      if (d < 10 && Z.state === 'play') {
        it.dead = true; R.snd('pickup'); ev('pickup', { x: it.x, y: it.y, k: it.k });
        if (it.k === 'P') { if (Z.power < 4) { Z.power++; pop(Z.x, Z.y - 16, Z.power === 4 ? 'PMAX!' : 'P+', '#ff9ab8'); } else Z.score += 2000; }
        else if (it.k === 'H') { var c = front(); c.hp = Math.min(c.max, c.hp + Math.ceil(c.max * 0.35)); pop(Z.x, Z.y - 16, 'HP+', '#9dffb0'); say('tamarin', 'ありがと！', 40); }
        else if (it.k === 'C') { Z.cross = Math.min(200, Z.cross + 50); pop(Z.x, Z.y - 16, '交錯+', '#ffb8e6'); }
        else { Z.score += 1000; pop(Z.x, Z.y - 16, '1000', '#ffe98a'); }
      }
      if (it.y > FH + 10) it.dead = true;
    }
    Z.items = Z.items.filter(function (q) { return !q.dead; });
    for (i = 0; i < Z.pops.length; i++) { Z.pops[i].t--; Z.pops[i].y -= 0.4; }
    Z.pops = Z.pops.filter(function (q) { return q.t > 0; });
    Z.shown += Math.ceil((Z.score - Z.shown) / 6);
    if (Art.update) Art.update(view());
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'done'; Z.lost = true; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    if (Z.endT > 0 && --Z.endT === 0) {
      var C = G.pl.chars; ['kurenai', 'aoi'].forEach(function (k) { if (C[k].down) { C[k].down = false; C[k].hp = 1; } });
      Z.state = 'done';
      Z.shots = []; Z.eb = []; Z.tam = null;      // 会話の間は、自機の弾・たまりんの火と竜・敵弾を消しておく
      if (hasTalk('ibusuki_end')) R.beginTalk('ibusuki_end', { mid: true, onEnd: clear }); else clear();
    }
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k], C = G.pl.chars; return !!(L && L.length && R.beginTalk && L.some(function (l) { return !(C[l.who] && C[l.who].down); })); }
  function talk(k, fn) {
    if (!hasTalk(k)) { if (fn) fn(); return; }
    Z.shots = []; Z.eb = []; Z.tam = null;      // 会話の間は、弾・火・竜を消しておく
    R.beginTalk(k, { mid: true, onEnd: function () { G.state = 'shoot'; G.stateT = 0; Z.inv = Math.max(Z.inv, 60); if (fn) fn(); } });
  }

  // ---------------------------------------------------------------- 描く（480x270 の裏キャンバス 2 枚。下の層 = 地形と敵、上の層 = 敵弾と爆発。その間に、細かい層のマンタが入る）
  function draw() {
    var g = gLo, h = gHi, V = view(), i;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.imageSmoothingEnabled = false;
    // 左右のあいた所（HUD の地）
    var gr = g.createLinearGradient(0, 0, 0, 270); gr.addColorStop(0, '#120a30'); gr.addColorStop(1, '#241450');
    g.fillStyle = gr; g.fillRect(0, 0, FX, 270); g.fillRect(FX + FW, 0, 480 - FX - FW, 270);
    g.fillStyle = 'rgba(255,79,176,0.08)'; for (i = 0; i < 270; i += 6) g.fillRect(0, i, FX, 1);
    g.fillStyle = 'rgba(55,230,255,0.08)'; for (i = 3; i < 270; i += 6) g.fillRect(FX + FW, i, 480 - FX - FW, 1);
    // 戦場（下の層）
    Z.sx = Z.shake > 0 ? Math.round((Math.random() - 0.5) * Z.shake * 0.5) : 0; Z.sy = Z.shake > 0 ? Math.round((Math.random() - 0.5) * Z.shake * 0.5) : 0;
    g.save(); g.beginPath(); g.rect(FX, 0, FW, FH); g.clip(); g.translate(FX + Z.sx, Z.sy);
    Bg.draw(g, Z.scroll, V.t, V.day);
    if (Bg.drawOver) Bg.drawOver(g, Z.scroll, V.t, V.day);
    g.setTransform(1, 0, 0, 1, FX + Z.sx, Z.sy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    Art.drawGround(g, V);
    g.setTransform(1, 0, 0, 1, FX + Z.sx, Z.sy); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    Art.drawAir(g, V);
    g.restore();
    // 戦場（上の層）
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over'; h.imageSmoothingEnabled = false;
    h.clearRect(0, 0, 480, 270);
    h.save(); h.beginPath(); h.rect(FX, 0, FW, FH); h.clip(); h.translate(FX + Z.sx, Z.sy);
    Art.drawTop(h, V);
    h.setTransform(1, 0, 0, 1, FX, 0); h.globalAlpha = 1; h.globalCompositeOperation = 'source-over';
    if (Z.warnT > 0 && (Z.warnT >> 3) % 2) { h.fillStyle = 'rgba(255,20,40,0.22)'; h.fillRect(0, 100, FW, 50); }
    if (Z.flashT > 0) { h.fillStyle = 'rgba(255,255,255,' + (Z.flashT / 30).toFixed(2) + ')'; h.fillRect(0, 0, FW, FH); }
    if (pinch() && Z.state === 'play' && (Z.t >> 4) % 2) { h.strokeStyle = 'rgba(255,40,60,0.6)'; h.lineWidth = 3; h.strokeRect(1.5, 1.5, FW - 3, FH - 3); }
    h.restore();
    // 戦場のふち
    h.fillStyle = '#ff4fb0'; h.fillRect(FX - 2, 0, 1, 270); h.fillStyle = '#37e6ff'; h.fillRect(FX + FW + 1, 0, 1, 270);
    h.fillStyle = '#0a0620'; h.fillRect(FX - 1, 0, 1, 270); h.fillRect(FX + FW, 0, 1, 270);
  }

  // ---------------------------------------------------------------- HUD（1920x1080。ゲームの 1 ドット = 4）。左の地 = x 0〜512、戦場 = 512〜1408、右の地 = 1408〜1920
  var SAKI_IMG = null, TAM_ICONS = null;
  function img(src) { var m = new Image(); m.src = src; return m; }
  function bar(g, x, y, w, h, v, c1, c2) {
    g.fillStyle = '#ffffff'; g.fillRect(x, y, w, h); g.fillStyle = '#15122e'; g.fillRect(x + 2, y + 2, w - 4, h - 4);
    var iw = Math.round((w - 6) * clamp(v, 0, 1)); if (iw <= 0) return;
    var gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2); g.fillStyle = gr; g.fillRect(x + 3, y + 3, iw, h - 6);
  }
  function card(g, x, y, w, h, col) {      // うすい板（HUD の区切り）
    g.fillStyle = 'rgba(10,6,34,0.55)'; g.fillRect(x, y, w, h);
    g.fillStyle = col; g.fillRect(x, y, w, 3); g.globalAlpha = 0.35; g.fillRect(x, y + h - 2, w, 2); g.fillRect(x, y, 2, h); g.fillRect(x + w - 2, y, 2, h); g.globalAlpha = 1;
  }
  function hudChar(g, who, y) {
    var U = R.UI, c = G.pl.chars[who], K = who === 'kurenai', fr = G.pl.who === who;
    card(g, 16, y - 10, 480, 100, K ? COL.kurenai : COL.aoi);
    g.fillStyle = '#2e2170'; g.fillRect(28, y, 116, 80);
    if (U.drawFace) U.drawFace(g, who, c.down ? 'sad' : Z.state === 'done' && !Z.lost ? 'joy' : 'normal', 'hud', 28, y, 116, 80);
    g.imageSmoothingEnabled = false;
    if (c.down) { g.fillStyle = 'rgba(40,0,10,0.55)'; g.fillRect(28, y, 116, 80); } else if (!fr) { g.fillStyle = 'rgba(8,6,30,0.35)'; g.fillRect(28, y, 116, 80); }
    if (fr && !c.down) { g.lineWidth = 4; g.strokeStyle = '#ffffff'; g.strokeRect(30, y + 2, 112, 76); }
    U.T(g, K ? '紅' : '蒼', 160, y + 38, 38, K ? '#ff4a5e' : '#37e6ff', 'left', U.MIN, '#120a30', 6);
    if (fr && !c.down) U.T(g, K ? '前（広がる弾）' : '前（まっすぐの弾）', 212, y + 34, 22, '#ffffff', 'left', U.font, '#120a30', 5);
    if (c.down) U.T(g, 'DOWN', 160, y + 76, 28, '#ff5a6a', 'left', U.font, '#120a30', 5);
    else bar(g, 160, y + 50, 322, 24, c.max ? c.hp / c.max : 0, '#ff7a86', '#d82c46');
  }
  function drawHud(g) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2, i;
    if (G.state === 'shoot' || G.state === 'clear' || G.state === 'gameover' || G.state === 'talk') {
      // 左: 二人の顔と HP・交錯ゲージ・薬・Lv・パワー
      hudChar(g, 'kurenai', 34); hudChar(g, 'aoi', 148);
      card(g, 16, 252, 480, 108, '#ffb8e6');
      U.T(g, '交錯', 28, 296, 28, '#ffb8e6', 'left', U.font, '#120a30', 5);
      bar(g, 104, 272, 188, 26, Math.min(100, Z.cross) / 100, '#ff4fb0', '#37e6ff'); bar(g, 298, 272, 188, 26, (Z.cross - 100) / 100, '#ff4fb0', '#37e6ff');
      if (Z.cross >= 100 && both() && blink) U.T(g, '[F] 紅蒼交錯！', 256, 342, 28, '#ffe04a', 'center', U.font, '#120a30', 6);
      else if (Z.cross >= 100 && !both()) U.T(g, '相棒が倒れている', 256, 342, 24, '#ffb8e6', 'center', U.font, '#120a30', 5);
      card(g, 16, 372, 480, 76, '#9dffb0');
      var sp = R.SPR && R.SPR.items;
      if (sp && sp.potion) g.drawImage(sp.potion, 30, 388, 34, 42);
      U.T(g, '×' + (p.potions || 0), 72, 424, 30, '#ffffff', 'left', U.font, '#120a30', 5);
      if (pinch() && p.potions > 0 && blink) U.T(g, '[1] 薬！', 140, 424, 28, '#9dffb0', 'left', U.font, '#120a30', 5);
      U.T(g, 'P', 262, 424, 30, '#ff9ab8', 'left', U.font, '#120a30', 5);
      for (i = 0; i < 4; i++) { g.fillStyle = i < Z.power ? '#ff9ab8' : '#4a3050'; g.fillRect(292 + i * 28, 400, 22, 22); }
      U.T(g, 'Lv.' + (p.lv || 1), 484, 424, 26, '#ffffff', 'right', U.font, '#120a30', 5);
      // 話の題と、いまいる所（左のまん中）
      card(g, 16, 462, 480, 294, '#ffe8a0');
      U.T(g, '第2章　第4話', 256, 506, 26, '#ffe8a0', 'center', U.MIN, '#120a30', 5);
      U.T(g, '指宿', 256, 580, 64, '#ffffff', 'center', U.MIN, '#3a1470', 8);
      U.T(g, '朝の海をマンタで', 256, 624, 28, '#ffffff', 'center', U.MIN, '#3a1470', 6);
      g.fillStyle = 'rgba(255,232,160,0.5)'; g.fillRect(56, 646, 400, 2);
      var here = '錦江湾', ms = Bg.marks || [];
      for (i = 0; i < ms.length; i++) if (Z.scroll + FH * 0.5 >= ms[i].w) here = ms[i].name;
      if (Z.boss || Z.bossDone) here = '長崎鼻の沖';
      U.T(g, 'いまいる所', 256, 686, 22, '#c8c0f0', 'center', U.font, '#120a30', 4);
      U.T(g, here, 256, 732, 36, '#7af3ff', 'center', U.MIN, '#120a30', 6);
      // 操作の案内（左下）
      card(g, 16, 770, 480, 286, '#7af3ff');
      (I.touchOn ? [['移動', '画面をなぞる'], ['ショット', 'さわっている間'], ['切りかえ', '交代'], ['紅蒼交錯', '交錯'], ['回復薬', '薬'], ['ポーズ', 'Ⅱ']]      // タッチで遊んでいるときは、ボタンの名前で（2026-12-07）
        : [['移動', '←→↑↓ / WASD'], ['ショット', 'J / Z（押したまま）'], ['切りかえ', 'Q / E'], ['紅蒼交錯', 'F / V'], ['回復薬', '1 / R'], ['ゆっくり', 'Shift']]).forEach(function (k, n) {
        U.T(g, k[0], 30, 818 + n * 42, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g, k[1], 180, 818 + n * 42, 24, '#7af3ff', 'left', U.font, '#120a30', 4);
      });
      // 右: 得点・連鎖・咲・たまりん・道のりの地図
      card(g, 1424, 24, 480, 170, '#c8b8ff');
      U.T(g, 'SCORE', 1440, 66, 26, '#c8b8ff', 'left', U.SERIF, '#120a30', 5);
      U.T(g, String(Z.state === 'done' ? Z.score : Z.shown), 1888, 112, 44, '#f0f0ff', 'right', U.font, '#120a30', 6);
      if (Z.chain >= 2) { U.T(g, 'CHAIN x' + Z.chain, 1888, 164, 32, Z.chain >= 25 ? '#ff5a3c' : '#ffe23c', 'right', U.font, '#120a30', 6); g.fillStyle = '#ffe23c'; g.fillRect(1608, 176, Math.round(280 * Z.chainT / 70), 5); }
      card(g, 1424, 206, 480, 150, COL.saki);
      if (SAKI_IMG && SAKI_IMG.complete && SAKI_IMG.naturalWidth) { g.imageSmoothingEnabled = true; g.drawImage(SAKI_IMG, 70, 30, 320, 222, 1436, 220, 180, 125); g.imageSmoothingEnabled = false; }
      U.T(g, '大倉 咲', 1632, 268, 30, COL.saki, 'left', U.MIN, '#120a30', 5); U.T(g, 'マンタを操る', 1632, 312, 22, '#c8c0f0', 'left', U.font, '#120a30', 4);
      card(g, 1424, 368, 480, 130, COL.tamarin);
      var D = window.REBELL_TAMARIN;
      if (TAM_ICONS && TAM_ICONS.complete && TAM_ICONS.naturalWidth && D) {
        var nm = Z.tam ? 'fired_up' : Z.boss ? 'kiri' : Z.speech && Z.speech.who === 'tamarin' ? 'laugh' : 'normal', ix = Math.max(0, D.iconNames.indexOf(nm)), sz = D.iconSize;
        g.imageSmoothingEnabled = true; g.drawImage(TAM_ICONS, ix * sz[0], 0, sz[0], sz[1], 1440, 380, 100, 106); g.imageSmoothingEnabled = false;
      }
      U.T(g, 'たまりん', 1560, 424, 30, COL.tamarin, 'left', U.MIN, '#120a30', 5);
      U.T(g, Z.tam ? '援護中！' : '空で待機', 1560, 468, 22, Z.tam ? '#ffe04a' : '#c8c0f0', 'left', U.font, '#120a30', 4);
      // 道のりの地図（背景ぜんぶを縮めた帯。下 = 北、上 = 南）
      card(g, 1424, 510, 480, 546, '#37e6ff');
      U.T(g, '指宿　道のり', 1440, 548, 24, '#c8c0f0', 'left', U.font, '#120a30', 4);
      var mx0 = 1812, my0 = 566, mw = 56, mh = 470, prog = Z.bossDone || Z.boss ? 1 : clamp(Z.scroll / (LEN - FH), 0, 1);
      if (THUMB) { g.imageSmoothingEnabled = false; g.drawImage(THUMB, mx0, my0, mw, mh); }
      g.lineWidth = 3; g.strokeStyle = '#ffffff'; g.strokeRect(mx0 - 1.5, my0 - 1.5, mw + 3, mh + 3);
      (Bg.marks || []).forEach(function (q) {
        var yy = my0 + mh * (1 - clamp(q.w / LEN, 0, 1)), past = Z.scroll + FH * 0.5 >= q.w;
        g.fillStyle = past ? '#ffe04a' : '#8a80b0'; g.fillRect(mx0 - 16, yy - 1, 12, 3);
        U.T(g, q.name, mx0 - 24, yy + 8, 22, past ? '#ffffff' : '#8a80b0', 'right', U.font, '#120a30', 4);
      });
      var py = my0 + mh * (1 - prog * (LEN - FH) / LEN) - mh * (FH * 0.15 / LEN);
      g.fillStyle = '#ff4fb0'; g.beginPath(); g.moveTo(mx0 + mw + 4, py); g.lineTo(mx0 + mw + 22, py - 10); g.lineTo(mx0 + mw + 22, py + 10); g.closePath(); g.fill();
      g.strokeStyle = '#ffffff'; g.lineWidth = 2; g.strokeRect(mx0 - 1, py - mh * (FH * 0.85 / LEN), mw + 2, mh * (FH / LEN));
    }
    if (G.state !== 'shoot') { fade(g); return; }
    // 戦場の上（字は HUD の層に）
    var fx0 = FX * 4, fw4 = FW * 4, cxm = fx0 + fw4 / 2;
    if (Z.mid && !Z.mid.dead) { bar(g, fx0 + 20, 16, fw4 - 40, 18, Z.mid.hp / Z.mid.max, '#ff7ab0', '#c02a7a'); U.T(g, MID_NAME, fx0 + 24, 64, 24, '#f0e0ff', 'left', U.font, '#120a30', 5); }
    if (Z.boss && !Z.boss.dead && Z.warnT <= 0 && Z.boss.y >= 40) { bar(g, fx0 + 20, 16, fw4 - 40, 18, Z.boss.hp / Z.boss.max, '#ff7ab0', '#c02a7a'); U.T(g, BOSS_NAME, fx0 + 24, 64, 24, '#f0e0ff', 'left', U.font, '#120a30', 5); }
    if (Z.warnT > 0 && (Z.warnT >> 3) % 2 === 0) { U.T(g, 'W A R N I N G', cxm, 470, 64, '#ff2432', 'center', U.SERIF, '#2a0408', 8); U.T(g, '竜宮の亀、浮上ス', cxm, 540, 30, '#ffb8c0', 'center', U.font, '#2a0408', 5); }
    if (Z.introT > 0 && !(Z.introT < 24 && Z.introT % 4 < 2)) {
      var S = G.S || {}, e2 = 170 - Z.introT; g.save(); g.globalAlpha = Math.min(1, e2 / 24);
      g.fillStyle = 'rgba(8,4,30,0.78)'; g.fillRect(fx0, 220, fw4, 220);
      g.fillStyle = '#ff4fb0'; g.fillRect(fx0, 220, fw4 * Math.min(1, e2 / 30), 4); g.fillStyle = '#37e6ff'; g.fillRect(fx0 + fw4 - fw4 * Math.min(1, e2 / 30), 436, fw4, 4);
      U.T(g, '第4話', cxm, 290, 40, '#ffe8a0', 'center', U.MIN, '#3a1470', 6);
      U.T(g, (S.title || '').replace('第4話　', ''), cxm, 350, 40, '#ffffff', 'center', U.MIN, '#3a1470', 7);
      U.T(g, '― 指宿・朝の海 ―', cxm, 404, 26, '#c8b8ff', 'center', U.font, '#120a30', 5); g.restore();
    }
    if (Z.resumeT > 0) U.T(g, 'つづきから', cxm, 300, 44, '#ffffff', 'center', U.font, '#3a1470', 8);
    // 吹き出し（戦場の中。自機の上か、たまりんの下）
    var spc = Z.speech;
    if (spc && !(spc.t < 8 && spc.t % 2 === 0)) {
      var ax = Z.x, ay = Z.y - 24;
      if (spc.who === 'tamarin' && Z.tam) { ax = Z.tam.x; ay = Z.tam.y + 26; }
      g.font = '30px ' + U.font;
      var w = Math.ceil(g.measureText(spc.text).width) + 36, bx = clamp((FX + ax) * 4 - w / 2, fx0 + 6, fx0 + fw4 - 6 - w), by = clamp(ay * 4 - 70, 80, 1000);
      U.panel(g, bx, by, w, 52, 10, 'rgba(255,250,240,0.9)', COL[spc.who] || COL.tamarin, 4);
      U.T(g, spc.text, bx + w / 2, by + 37, 30, '#2a1a34', 'center', U.font);
    }
    for (var n = 0; n < Z.pops.length; n++) { var q2 = Z.pops[n]; U.T(g, q2.s, (FX + q2.x) * 4, q2.y * 4, q2.s.length > 5 ? 28 : 24, q2.c, 'center', U.font, '#120a30', 5); }
    if (Z.crossT > 0) {
      var ct = 90 - Z.crossT, sp2 = 120 + Math.max(0, 26 - ct) * 18, ch = ['紅', '蒼', '交', '錯'], cc = ['#ff4a5e', '#37e6ff', '#ffffff', '#ffffff'], st2 = ['#ffffff', '#ffffff', '#ff4a5e', '#37e6ff'];
      g.save(); g.globalAlpha = clamp(ct / 10, 0, 1) * (ct > 68 ? clamp((90 - ct) / 22, 0, 1) : 1);
      for (var m = 0; m < 4; m++) U.T(g, ch[m], cxm + (m - 1.5) * sp2, 560, 120, cc[m], 'center', U.MIN, st2[m], 10);
      g.restore();
    }
    if (Z.paused) {
      g.fillStyle = 'rgba(6,3,22,0.66)'; g.fillRect(0, 0, 1920, 1080);
      U.T(g, 'PAUSE', 960, 300, 96, '#ffffff', 'center', U.SERIF, '#ff4fb0', 10);
      (I.touchOn ? [['画面をなぞる', '移動（指の動きに合わせて動く）'], ['さわっている間', 'ショット'], ['交代', '前に出る子を切りかえ（紅: 広がる重い弾　蒼: まっすぐ速い弾）'], ['交錯', '紅蒼交錯（ゲージ 1 本・二人そろって。敵の弾を消す）'], ['薬', '回復薬'], ['Ⅱ', 'ポーズ（画面をさわると、つづける）']]
        : [['←→↑↓ / W A S D', '移動'], ['J / Z / Space', 'ショット（押したまま）'], ['Q / E', '前に出る子を切りかえ（紅: 広がる重い弾　蒼: まっすぐ速い弾）'], ['F / V（K / X でも）', '紅蒼交錯（ゲージ 1 本・二人そろって。敵の弾を消す）'], ['1 / R', '回復薬'], ['Shift / L / C', 'ゆっくり動く（当たる所が見える）'], ['Esc / P', 'ポーズ']]).forEach(function (k, n2) {
        U.T(g, k[0], 880, 400 + n2 * 46, 28, '#7af3ff', 'right', U.font, '#120a30', 6); U.T(g, k[1], 910, 400 + n2 * 46, 28, '#ffffff', 'left', U.font, '#120a30', 6);
      });
      if (!I.touchOn) U.T(g, 'オート連射: ' + (Z.auto ? 'ON' : 'OFF') + '（J / Z で切りかえ）', 960, 780, 30, Z.auto ? '#7cd8a8' : '#ffffff', 'center', U.font, '#120a30', 6);
      U.T(g, '当たるのは、マンタのまん中の小さな点だけ', 960, 840, 26, '#c8c0f0', 'center', U.font, '#120a30', 5);
    }
    fade(g);
  }
  function fade(g) { if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); } }

  // ---------------------------------------------------------------- 入口（R.Shooter と同じ形）
  var active = false;
  R.VShooter = {
    debug: { god: false, imgs: function () { return { saki: SAKI_IMG, tam: TAM_ICONS }; } },
    on: function () { return active && !!G.S && G.S.shooter === 'v'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!built) {
        Bg.build({ FW: FW, FH: FH, LEN: LEN, MID_W: MID_W, seed: 20261204 });
        Art.build({ FW: FW, FH: FH });
        SITES = (Bg.sites || []).slice();
        if (!SITES.length) SITES = autoSites();      // 背景が置き場所を持っていないときの予備
        SITES.sort(function (a, b) { return a.w - b.w; });
        THUMB = Bg.thumb ? Bg.thumb(14, 118) : null;
        if (window.REBELL_SAKI && window.REBELL_SAKI.pics && window.REBELL_SAKI.pics.normal) SAKI_IMG = img(window.REBELL_SAKI.pics.normal);
        if (window.REBELL_TAMARIN && window.REBELL_TAMARIN.icons) TAM_ICONS = img(window.REBELL_TAMARIN.icons);
        var a = can(480, 270); cvLo = a[0]; gLo = a[1]; a = can(480, 270); cvHi = a[0]; gHi = a[1];
        built = true;
      }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint, p = G.pl, C = p.chars;
      G.card = null; G.toast = null; G.flash = 0; G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; snap = null; talked = {}; ['kurenai', 'aoi'].forEach(function (k) { C[k].down = false; C[k].hp = C[k].max; }); if (!(p.potions > 0)) p.potions = 1; }
      else if (C.kurenai.down && C.aoi.down) { C.kurenai.down = C.aoi.down = false; C.kurenai.hp = C.kurenai.max; C.aoi.hp = C.aoi.max; }
      if (C[p.who].down) p.who = other(p.who);
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); active = true;
      if (Art.reset) Art.reset();
      if (fromCk && ckpt && snap) {      // 中ボスの後から
        Z.st = snap.st; Z.t = snap.t; Z.scroll = snap.scroll; Z.midDone = true;
        while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].t <= Z.st) Z.ev++;
        while (Z.site < SITES.length && SITES[Z.site].w <= Z.scroll + FH + 24) Z.site++;
        Z.power = 3; Z.score = Z.shown = snap.score; Z.kills = snap.kills; Z.maxChain = snap.maxChain; Z.hits = snap.hits;
        Z.introT = 0; Z.resumeT = 90; Z.tamNext = Z.t + 6 * 60; Z.x = FW / 2;
      }
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { Z.state = 'play'; Z.pre = null; Z.flashT = 30; Z.inv = 120; say('saki', 'マンタさん、お願いします！', 80, true); R.bgm((G.S && G.S.bgm) || 'city'); ev('start'); };
      if (!fromCk && talkKey && hasTalk(talkKey)) {
        Z.state = 'ready'; Z.introT = 0;
        R.beginTalk(talkKey, { mid: true, onEnd: function () { G.state = 'shoot'; Z.introT = 170; go(); } });
        var L = (G.talk && G.talk.lines) || [], at0 = -1;
        for (var i = 0; i < L.length; i++) if (L[i].manta) { at0 = i; break; }
        Z.pre = { i: 0, t: 0, at: at0, rise: -1 };      // rise = マンタが浮かび上がってからのコマ数（-1 = まだ海の中）
      } else if (!fromCk) go();
      else { R.bgm((G.S && G.S.bgm) || 'city'); ev('start'); }
    },
    stop: function () { active = false; Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); }
      else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      else if (Z.paused && I.hit.attack) { Z.auto = !Z.auto; R.snd('select'); }
      if (Z.paused) return;
      if (Z.state === 'play') {
        if (I.hit.switch) swap();
        if (I.hit.potion) usePotion();
        if (I.hit.cross || I.hit.special) useCross();
      }
      step();
      if (G.state === 'shoot' || G.state === 'talk') { G.time++; if (G.stg) G.stg.time++; }
    },
    // 会話・クリア・ゲームオーバーの間、毎フレーム 1 回。出撃の前の会話では、マンタが浮かび上がるきっかけ（台詞の旗 manta）もここで見る
    idle: function () {
      if (!Z) return;
      Z.idleT++;
      if (Z.state === 'ready' && Z.pre && G.talk) {
        var P = Z.pre, tk = G.talk; P.i = tk.i; P.t = tk.t;
        if (P.rise < 0) { if (P.at < 0 || tk.i > P.at || (tk.i === P.at && tk.t >= 24)) { P.rise = 0; ev('surface', { x: Z.x, y: Z.y }); R.snd('wave'); } }
        else P.rise++;
      }
      if (Art.idle) Art.idle(view());
    },
    // 表示用のキャンバス F（480 * SCALE x 270 * SCALE）へ: 下の層 → 細かい層（マンタと 3 人・たまりん）→ 上の層
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, 480 * SCALE, 270 * SCALE);
      F.save(); F.beginPath(); F.rect(FX * SCALE, 0, FW * SCALE, FH * SCALE); F.clip();
      F.setTransform(SCALE, 0, 0, SCALE, (FX + Z.sx) * SCALE, Z.sy * SCALE);      // 1 = 戦場の 1 ドット
      F.imageSmoothingEnabled = SCALE % 2 === 1; if (F.imageSmoothingEnabled) F.imageSmoothingQuality = 'high';      // 2 倍の細かさの絵は、SCALE が奇数のとき、なめらかに縮める（本編の主人公と同じ）
      Art.drawChars(F, view());
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, 480 * SCALE, 270 * SCALE);
    },
    drawHud: function (g) { if (Z) drawHud(g); },
    drawOver: function (g) { if (G.state === 'clear' && G.stateT > 30) R.UI.T(g, 'SpecialThanks Green4', 1896, 1062, 24, '#c8c0f0', 'right', R.UI.font, '#120a30', 4); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, sc = Z ? Z.score : 0, mc = Z ? Z.maxChain : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 185 ? 3 : sec <= 215 ? 2 : sec <= 255 ? 1 : 0, sp = sc >= 170000 ? 3 : sc >= 130000 ? 2 : sc >= 80000 ? 1 : 0;
      var cp = mc >= 25 ? 3 : mc >= 15 ? 2 : mc >= 8 ? 1 : 0, hp = Math.max(0, (h <= 2 ? 3 : h <= 5 ? 2 : h <= 9 ? 1 : 0) - retry);
      var total = tp + sp + cp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['SCORE', String(sc), sp], ['MAX CHAIN', 'x' + mc, cp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, st: Z.st, scroll: Z.scroll, state: Z.state, x: Z.x, y: Z.y, power: Z.power, score: Z.score, kills: Z.kills, hits: Z.hits, cross: Z.cross, foes: Z.foes, eb: Z.eb, items: Z.items, mid: Z.mid, boss: Z.boss, midDone: Z.midDone, bossDone: Z.bossDone, ckpt: ckpt, tam: Z.tam, speech: Z.speech, paused: Z.paused, maxChain: Z.maxChain, warnT: Z.warnT, pre: Z.pre, sites: SITES.length, site: Z.site, raw: Z } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    // 確認用: 道中の時計を sec 秒へ飛ばす（いまの敵と弾は消す。その位置の地上の敵は、次のコマで置かれる）
    jump: function (sec) {
      if (!Z) return;
      Z.st = Math.round(sec * 60); Z.scroll = Math.min(LEN - FH, Z.st * SPEED); Z.foes = []; Z.eb = []; Z.shots = []; Z.items = [];
      Z.ev = 0; while (Z.ev < SCRIPT.length && SCRIPT[Z.ev].t <= Z.st) Z.ev++;
      Z.site = 0; while (Z.site < SITES.length && SITES[Z.site].w <= Z.scroll - 20) Z.site++;
      if (Z.st > MID_AT) Z.midDone = true;
    },
    consts: { FW: FW, FH: FH, FX: FX, LEN: LEN, MID_AT: MID_AT, BOSS_AT: BOSS_AT, SPEED: SPEED, MID_W: MID_W }
  };
})();
