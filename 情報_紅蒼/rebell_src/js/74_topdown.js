// 第3章 第1話（名瀬）: 見下ろしの潜入ステージ。R.TopDown（入口の形は 73_chase.js の R.Chase と同じ。50_game.js の R.shooterOf が S.shooter === 'top' で選ぶ）。
//   2026-12-03 の要望:「第3章の名瀬ステージのステルスステージを…２Dマップのような見下ろしステージにしてください」。
//   紅と蒼の絵は、今の横向きのコマをそのまま使う（ユーザーの答え）。町の形（74_top_map.js）・あそびの決まり・台詞は私の解釈。
//   ・上から見た港町を、上下左右に歩く。名瀬港 → 魚市場（市場の鍵）→ シャッター → 商店街 → 船だまり（桟橋のレバー）→ 石垣の門 → 石垣の道 → 大浜海岸への標識。
//   ・見張りの機兵は決まった道を巡回する。前に「視界の扇」があり、入ると気づかれていく（頭の上のゲージ）。壁・建物・コンテナは視界をさえぎる。
//     ドローンは足もとの光の輪、監視カメラは首を振る扇、赤外線の柵は点いたり消えたりする。
//   ・Space（押している間）= 忍び足（おそく・足音なし）。茂み・網・市場のひさしの下は物陰（見つからない）。L / Shift = ダッシュ（速いが足音が大きい）。
//   ・J = 攻撃（3 連）。気づいていない見張りを、視界の外から斬ると一撃（SILENT）。正面から斬ると警報。U = 小石（音で見張りを引きつける）。
//     K = 特技（SP 30。紅 = 回転斬り、蒼 = 音のしない居合の踏みこみ）。Q / E = 交代（蒼は速くて静か、紅は力が強い）。1 = 回復薬、2 = クリスタル。
//   ・見つかると警報（増援が来る）。視界から消えてしばらくすると警戒 → 元の巡回へ戻る。
//   ・会話のキー: naze（スタートの前）/ naze_end（ゴールのあと）。R.TALKS に無ければ飛ばす。
//   2026-12-03 の要望「もっとステージ１をステルスアクションぽく作りこんでほしい」で足したもの（中身は私の解釈）:
//   ・倒した機兵は残骸になって残る。巡回中の見張りが残骸を見つけると「！？」→ 町じゅうが警戒。物陰に置いた残骸は見つからない。
//   ・Space（忍び足）を押しながら J = 残骸をつかむ / 放す（引きずって物陰へ運ぶ。運ぶあいだは足がおそい）。
//   ・壁に向いて U = ノック（コンコンという音で、見張りを自分のところへ呼びよせる。待ちぶせ用）。壁がなければ今までどおり小石。
//   ・見張りのひとりごと（「……いまの音は？」「……気のせいか。」「侵入者、発見！」など）。背後から一撃できる位置では、足もとに緑の輪と「J：背後から一撃」。
//   ・見張りが近いとき、ふつうに歩くと足音の輪が見える。
//   2026-12-08 の要望「見つかったらすぐにゲームオーバーにして下さい。難易度が簡単なので、より複雑さと、ステルス要素をかなり作りこんでください」で変えたもの（中身は私の解釈）:
//   ・見つかったら、その場でゲームオーバー（警報・戦い・増援はなくした）。見張りの頭の上のゲージが満ちる・カメラに映る・赤外線に触れる・探照灯に照らされる・
//     正面から斬りかかる、のどれでも。ゲージが「？」のうちに視界から消えれば、見張りは見に来るだけ。再開の台から（始めの 2.5 秒は見つからない）。
//   ・見張りの種類: 巡回の機兵（ときどき「…」のあとで振り返る）・重装機兵（背後からも倒せない。市場の番は「市場の鍵」を腰に下げていて、背後から J でスる）・
//     機械の猟犬（物陰にいても、近くではにおいで気づく）・ドローン（光の輪）。沖の巡視艇と屋根の見張り台からの探照灯。
//   ・音: 桟橋の板（ギシッ）と魚市場の水たまり（ピチャ）は、ふつうに歩くと音が出る。忍び足でも少しだけ。
//   ・道具: 1 = 煙玉（煙の中は見えない。煙ごしにも見えない）、2 = 空き缶（遠くへ投げて、大きな音で呼びよせる。見に来た見張りは、しばらくそこにとどまる）。
//     商店街の路地の配電盤（J）を落とすと、商店街のカメラと赤外線が 25 秒止まる（しばらくして、見張りが配電盤を見に来る）。
//   ・倒した見張りには、25 秒ほどあとで本部から定時連絡が来る。応答がないと町じゅうが警戒（視界が広く、気づくのが速い）。残骸が見つかっても警戒。
//   ・紅: 投げる力が強く、残骸を運んでもおそくならない。蒼: 足音が小さく、忍び足が速い。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 床・主人公より奥の物 / 上の層 = 手前の物・屋根・ひさし）。間に、細かい解像度で紅・蒼・ほのかを描く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, T = 16;
  var CAUTION_T = 900, GRACE = 150, RADIO_T = 1500, POWER_T = 1500;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', honoka: '#ffc0dc' }, NM = { kurenai: '紅', aoi: '蒼', honoka: 'ほのか' };
  // 速さ・忍び足・ダッシュ、攻撃の強さ（3 連）と長さ、足音の大きさ（歩き / ダッシュ）、投げる遠さ、残骸を運ぶときの速さ
  var ST = {
    kurenai: { spd: 1.25, sneak: 0.62, dash: 3.1, dmg: [14, 14, 24], len: [15, 15, 24], step: 30, dstep: 82, thr: 1.3, drag: 0.95 },
    aoi: { spd: 1.5, sneak: 0.8, dash: 3.6, dmg: [10, 10, 17], len: [11, 11, 18], step: 18, dstep: 56, thr: 1, drag: 0.6 }
  };
  // 見つかった理由 → ゲームオーバーの画面の 1 行と、ヒント
  var WHY = {
    guard: ['見張りの機兵に見つかった', 'ゲージが「？」のうちに、物陰か視界の外へ。ふり返る前には「…」が出る。'],
    heavy: ['重装機兵に見つかった', '重装機兵は背後からも倒せない。小石・空き缶・壁のノックで持ち場から離そう。'],
    hound: ['機械の猟犬に、においで気づかれた', '猟犬は物陰にいても、近くでは気づく。距離をとるか、煙玉で。'],
    drone: ['ドローンの光に入った', 'ドローンの光の輪は、物陰（茂み・網・ひさしの下）なら当たらない。'],
    cam: ['監視カメラに映った', 'カメラは首を振る。真下と真横は見えていない。商店街は、配電盤を落とせば止まる。'],
    laser: ['赤外線に触れた', '赤外線は点いたり消えたりする。点く前の、うすい赤の点滅が合図。'],
    light: ['探照灯に照らされた', '探照灯は決まった道をめぐる。物陰で、光が通りすぎるのを待とう。'],
    attack: ['正面から斬りかかって、見つかった', '「J：背後から一撃」の緑の輪が出ているときだけ、そっと倒せる。']
  };
  var DX = [1, -1, 0, 0, 1, 1, -1, -1], DY = [0, 0, 1, -1, 1, -1, 1, -1];
  var M = null, Z = null, ckpt = 0, keep = null, MW = 0, MH = 0, N = 0, QB = null;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, honImg = null, ART = null, seedN = null, rng = Math.random;

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function dist(a, b) { return Math.hypot(a.x - b.x, a.y - b.y); }
  function angDiff(a, b) { var d = a - b; while (d > PI) d -= PI * 2; while (d < -PI) d += PI * 2; return d; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }

  // ================================================================ 小さな絵（宝箱・レバー・再開の台・カメラ）
  function art() {
    var A = {};
    function mk(w, h, f) { var c = R.mk(w, h), P = R.painter(c.getContext('2d')); f(P); return c; }
    function chest(c1, c2, c3, open) {
      return mk(14, 13, function (P) {
        if (open) { P.rect(1, 0, 12, 4, c3); P.rect(2, 1, 10, 2, c2); P.rect(1, 5, 12, 8, c2); P.rect(2, 5, 10, 3, '#1c0e06'); P.rect(1, 9, 12, 1, c3); }
        else { P.rect(1, 2, 12, 11, c2); P.rect(1, 2, 12, 4, c1); P.rect(1, 6, 12, 1, c3); P.rect(6, 5, 2, 4, '#fff0a0'); P.rect(1, 2, 12, 1, '#ffffff'); }
        P.rect(0, open ? 5 : 2, 1, open ? 8 : 11, '#2a1408'); P.rect(13, open ? 5 : 2, 1, open ? 8 : 11, '#2a1408'); P.rect(1, 12, 12, 1, '#2a1408');
      });
    }
    A.chest = [chest('#d09a58', '#a86a30', '#6a3c18', false), chest('#d09a58', '#a86a30', '#6a3c18', true)];
    A.keyChest = [chest('#ffe08a', '#e8a838', '#9a6410', false), chest('#ffe08a', '#e8a838', '#9a6410', true)];
    A.lever = [0, 1].map(function (on) {
      return mk(16, 16, function (P) {
        P.rect(2, 10, 12, 5, '#5a5a6a'); P.rect(2, 10, 12, 1, '#9a9aaa'); P.rect(2, 15, 12, 1, '#2a2a34');
        P.line(8, 11, on ? 13 : 3, 3, 2, '#c8c8d4'); P.disc(on ? 13 : 3, 3, 2, on ? '#5aff8a' : '#ff4a5e'); P.rect(11, 12, 2, 2, on ? '#5aff8a' : '#3a3a48');
      });
    });
    A.pad = [0, 1].map(function (on) {
      return mk(18, 12, function (P) {
        P.ell(9, 6, 8, 5, '#2a2a40'); P.ell(9, 5, 8, 4, on ? '#2a8a9a' : '#5a5a78'); P.ell(9, 5, 5, 2, on ? '#bff6ff' : '#8a8aa8'); if (on) P.ell(9, 5, 2, 1, '#ffffff');
      });
    });
    A.cam = mk(12, 10, function (P) { P.rect(1, 1, 10, 6, '#4a4a5c'); P.rect(1, 1, 10, 1, '#9a9aae'); P.rect(4, 7, 4, 2, '#2a2a38'); P.rect(4, 3, 4, 3, '#1a1a24'); P.rect(5, 4, 2, 1, '#ff3048'); });
    A.key = mk(12, 7, function (P) { P.disc(3, 3, 3, '#ffd36a'); P.disc(3, 3, 1, '#7a5410'); P.rect(5, 3, 7, 1, '#ffd36a'); P.rect(9, 4, 1, 2, '#ffd36a'); P.rect(11, 4, 1, 2, '#ffd36a'); });
    // 機械の猟犬（横から見た 4 コマ。右向き。足もと = (12, 15)）
    A.hound = [0, 1, 2, 3].map(function (k) {
      var lg = [[0, 2], [2, 0], [0, -2], [-2, 0]][k];
      return mk(26, 16, function (P) {
        P.line(5, 6, 1, 2, 1, '#5a5a6c');
        P.rect(6 + lg[0], 10, 2, 5, '#3a3a48'); P.rect(9 - lg[0], 10, 2, 5, '#4a4a5c'); P.rect(16 + lg[1], 10, 2, 5, '#3a3a48'); P.rect(19 - lg[1], 10, 2, 5, '#4a4a5c');
        P.rect(5, 5, 15, 6, '#5a5a6e'); P.rect(5, 5, 15, 1, '#9a9ab0'); P.rect(6, 9, 13, 1, '#44445a'); P.rect(9, 6, 6, 2, '#ff9a3a'); P.rect(10, 6, 1, 2, '#ffd36a');
        P.rect(18, 2, 5, 5, '#6a6a80'); P.rect(18, 2, 5, 1, '#a8a8c0'); P.rect(22, 4, 3, 3, '#5a5a6e'); P.rect(24, 5, 1, 1, '#2a2a34');
        P.rect(20, 3, 2, 1, '#ff3048'); P.rect(18, 0, 1, 2, '#4a4a5c'); P.rect(21, 0, 1, 2, '#4a4a5c');
      });
    });
    A.smokeI = mk(16, 16, function (P) { P.disc(8, 9, 6, '#4a4a58'); P.disc(7, 8, 4, '#7a7a8c'); P.rect(5, 6, 2, 1, '#c8c8d4'); P.rect(8, 1, 1, 3, '#c8a060'); P.rect(9, 0, 1, 1, '#ffb040'); });
    A.canI = mk(12, 16, function (P) { P.rect(2, 2, 8, 13, '#b8c0c8'); P.rect(2, 2, 8, 2, '#eef2f6'); P.rect(2, 6, 8, 5, '#e84a4a'); P.rect(3, 7, 2, 3, '#ffd0d0'); P.rect(2, 14, 8, 1, '#6a7078'); P.rect(1, 3, 1, 11, '#7a8088'); P.rect(10, 3, 1, 11, '#7a8088'); });
    A.canG = mk(7, 4, function (P) { P.rect(0, 0, 7, 3, '#b8c0c8'); P.rect(2, 0, 3, 3, '#e84a4a'); P.rect(0, 0, 7, 1, '#eef2f6'); P.rect(0, 3, 7, 1, 'rgba(0,0,0,.3)'); });
    A.sign = null;
    return A;
  }
  function build() {
    M = R.TopMap.build(); MW = M.W; MH = M.H; N = MW * MH; QB = new Int32Array(N);
    cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); cvHi = R.mk(W, H); gHi = cvHi.getContext('2d');
    var D = window.REBELL_HONOKA; if (D && D.img) { honImg = new Image(); honImg.src = D.img; }
    ART = art();
    // 標識の板（文字は細かい層で書く）
    var c = R.mk(44, 30), P = R.painter(c.getContext('2d'));
    P.rect(9, 18, 2, 12, '#6a5a4a'); P.rect(33, 18, 2, 12, '#6a5a4a'); P.rect(1, 2, 42, 17, '#1e4a34'); P.rect(2, 3, 40, 15, '#2e7a54'); P.rect(1, 2, 42, 1, '#f4f0e0'); P.rect(1, 18, 42, 1, '#12281c');
    ART.sign = c;
  }

  // ================================================================ 地形・道さがし
  function colAt(px, py) { var tx = px >> 4, ty = py >> 4; return tx < 0 || ty < 0 || tx >= MW || ty >= MH ? 1 : Z.col[ty * MW + tx]; }
  function blocked(x, y) {      // 主人公の足もと（幅 8・奥行 5）が、物に当たるか
    var x0 = (x - 4) >> 4, x1 = (x + 3) >> 4, y0 = (y - 3) >> 4, y1 = (y + 1) >> 4, tx, ty;
    for (ty = y0; ty <= y1; ty++) for (tx = x0; tx <= x1; tx++) if (tx < 0 || ty < 0 || tx >= MW || ty >= MH || Z.col[ty * MW + tx]) return true;
    return false;
  }
  function inSmoke(x, y) {      // 煙玉の煙の中か（煙の中は見えない・煙ごしにも見えない）
    var C = Z.clouds, i, c; for (i = 0; i < C.length; i++) { c = C[i]; if (c.r > 6 && (x - c.x) * (x - c.x) + (y - c.y) * (y - c.y) < c.r * c.r * 0.8) return true; }
    return false;
  }
  function los(x0, y0, x1, y1) {      // 高い物（建物・コンテナ・塀）と煙にさえぎられずに見えるか
    var dx = x1 - x0, dy = y1 - y0, n = Math.ceil(Math.hypot(dx, dy) / 5), i, px, py, sm = Z.clouds.length > 0;
    for (i = 1; i < n; i++) { px = x0 + dx * i / n; py = y0 + dy * i / n; if (colAt(px, py) === 1 || (sm && inSmoke(px, py))) return false; }
    return true;
  }
  function ray(x, y, a, range) { var c = Math.cos(a), s = Math.sin(a), d, sm = Z.clouds.length > 0; for (d = 5; d < range; d += 5) if (colAt(x + c * d, y + s * d) === 1 || (sm && inSmoke(x + c * d, y + s * d))) return d; return range; }
  // 幅優先で、target からの歩数を buf に入れる（stopAt に届いたら止める）。8 方向。ななめは、角を横切らないときだけ
  function field(buf, target, stopAt) {
    var c = Z.col, h = 0, t = 0, i, x, y, d, k, nx, ny, j;
    buf.fill(-1); buf[target] = 0; QB[t++] = target;
    while (h < t) {
      i = QB[h++]; if (i === stopAt) break;
      x = i % MW; y = (i / MW) | 0; d = buf[i] + 1;
      for (k = 0; k < 8; k++) {
        nx = x + DX[k]; ny = y + DY[k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
        j = ny * MW + nx; if (buf[j] >= 0 || c[j]) continue;
        if (k >= 4 && (c[y * MW + nx] || c[ny * MW + x])) continue;
        buf[j] = d; QB[t++] = j;
      }
    }
  }
  function nearFree(ti) {
    if (!Z.col[ti]) return ti;
    var x = ti % MW, y = (ti / MW) | 0, r, dx, dy, j;
    for (r = 1; r < 8; r++) for (dy = -r; dy <= r; dy++) for (dx = -r; dx <= r; dx++) {
      if (Math.max(Math.abs(dx), Math.abs(dy)) !== r) continue;
      if (x + dx < 0 || y + dy < 0 || x + dx >= MW || y + dy >= MH) continue;
      j = (y + dy) * MW + x + dx; if (!Z.col[j]) return j;
    }
    return ti;
  }
  function tileOf(o) { return (o.y >> 4) * MW + (o.x >> 4); }
  function goTo(g, px, py) {
    if (!g.f) g.f = new Int16Array(N);
    var ti = nearFree((clamp(py, 0, MH * T - 1) >> 4) * MW + (clamp(px, 0, MW * T - 1) >> 4));
    field(g.f, ti, tileOf(g)); g.dest = ti;
  }
  function turn(g, a, rate) { g.dir += angDiff(a, g.dir) * rate; }
  function moveTo(g, x, y, spd) {
    var dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy); if (d < 0.01) return true;
    var s = Math.min(spd, d); g.x += dx / d * s; g.y += dy / d * s; g.walking = true;
    turn(g, Math.atan2(dy, dx), 0.2); if (Math.abs(dx) > 0.3) g.face = dx > 0 ? 1 : -1;
    return d <= spd;
  }
  // buf の歩数が減るほうへ 1 歩。着いた（またはもう進めない）ら true
  function stepField(g, f, spd) {
    var tx = g.x >> 4, ty = g.y >> 4, i = ty * MW + tx, bd = f[i], best = -1, k, nx, ny, j, c = Z.col;
    if (bd < 0) return true;
    if (bd === 0) return moveTo(g, tx * T + 8, ty * T + 8, spd);
    for (k = 0; k < 8; k++) {
      nx = tx + DX[k]; ny = ty + DY[k]; if (nx < 0 || ny < 0 || nx >= MW || ny >= MH) continue;
      j = ny * MW + nx; if (f[j] < 0 || f[j] >= bd || c[j]) continue;
      if (k >= 4 && (c[ty * MW + nx] || c[ny * MW + tx])) continue;
      bd = f[j]; best = j;
    }
    if (best < 0) return true;
    moveTo(g, (best % MW) * T + 8, ((best / MW) | 0) * T + 8, spd);
    return false;
  }

  // ================================================================ 始めの状態
  function lookGap(kind, id, n) { return (kind === 'heavy' ? 250 : 380) + Math.floor(hash(id * 53 + n * 17 + 5) * 300); }      // 次に振り返るまでのコマ数
  function newGuard(q, id) {
    var wp = q.slice(1).map(function (p) { return [p[0] * T + 8, p[1] * T + 8]; }), kind = q[0], hd = q[1][2] !== undefined ? q[1][2] * PI / 180 : 0;
    return { id: id, kind: kind, x: wp[0][0], y: wp[0][1], wp: wp, wi: 0, dir: wp.length > 1 ? Math.atan2(wp[1][1] - wp[0][1], wp[1][0] - wp[0][0]) : hd, base: PI / 2, face: Math.cos(hd) < -0.2 ? -1 : 1,
      hd: hd, st: 'patrol', t: 0, sus: 0, hp: 40, flash: 0, animT: id * 7, cd: 0, f: null, dest: -1, go: false, ix: 0, iy: 0, q: false, mark: null, markT: 0, dead: false, deadT: 0, walking: false, lure: false, can: false,
      lbT: lookGap(kind, id, 0), lbN: 0, key: id === M.keyGuard };
  }
  function ground(g) { return g.kind !== 'drone'; }
  function newZ() {
    var p = G.pl, K = (ckpt && keep) || null, s = ckpt ? M.checks[ckpt - 1] : M.start;
    var z = {
      t: 0, idleT: 0, state: 'ready', x: s[0], y: s[1] + (ckpt ? 10 : 0), ax: 1, ay: 0, face: 1, moving: false, walkA: 0, sneak: false, hidden: false, seenAt: -999,
      atk: 0, atkLen: 1, atkN: 0, atkQ: 0, comboT: 0, atkHit: null, dashT: 0, dashCd: 0, dvx: 0, dvy: 0, inv: 60, hurtT: 0, spT: 0, spN: 1, spHit: null, swT: 0, pebCd: 0, stepT: 0, fstep: 0, overA: 0, overT: 0,
      col: new Uint8Array(M.col), key: !!(K && K.key), lever: !!(K && K.lever), smoke: K ? K.smoke : 1, cans: K ? K.cans : 2,
      gates: M.gates.map(function (q, i) { return { x: q.x, y: q.y, w: q.w, h: q.h, key: q.key, name: q.name, open: K && K.gates[i] ? 1 : 0, opening: false, saidT: 0 }; }),
      guards: [], cams: M.cams.map(function (q, i) { return { x: q[0], y: q[1], base: q[2], amp: q[3], dir: q[2], sus: 0, dead: !!(K && K.cams[i]), off: false, i: i }; }),
      lasers: M.lasers.map(function (q) { return { x0: q[0], y0: q[1], x1: q[2], y1: q[3], per: q[4], off: q[5], on: false, warn: false, dark: false }; }),
      lights: M.lights.map(function (q) { var pts = q.path.map(function (p2) { return [p2[0] * T + 8, p2[1] * T + 8]; }); return { x: pts[0][0], y: pts[0][1], pts: pts, wi: 1, spd: q.spd, r: q.r, src: q.src, sus: 0 }; }),
      power: { x: M.power.x, y: M.power.y, t: 0, checkT: 0, area: M.power.area },
      shards: M.crystals.map(function (q, i) { return { x: q[0] * T + 8, y: q[1] * T + 8, got: !!(K && K.shards[i]) }; }),
      canItems: M.cans.map(function (q, i) { return { x: q[0] * T + 8, y: q[1] * T + 8, got: !!(K && K.canItems[i]) }; }),
      chests: M.chests.map(function (q, i) { return { x: q[0] * T + 8, y: q[1] * T + 8, item: q[2], open: !!(K && K.chests[i]) }; }),
      checks: M.checks.map(function (q, i) { return { x: q[0], y: q[1], on: i < ckpt }; }),
      fx: [], pops: [], pebbles: [], tins: [], clouds: [], rings: [], wrecks: [], drag: null, bs: null, pick: null, nearPow: false, wfound: 0, creakT: -99,
      caution: 0, radio: [], radioMsg: null, grace: GRACE, why: null, catcher: null, caughtT: 0, susN: K ? K.susN : 0,
      found: K ? K.found : 0, kills: K ? K.kills : 0, silent: K ? K.silent : 0, got: K ? K.got : 0,
      camX: 0, camY: 0, shake: 0, flash: 0, banner: null, speech: null, speechCd: 0, paused: false, zone: '', tut: K ? K.tut : {}, goalT: 0, lv: p.lv,
      hon: { x: M.honoka[0], y: M.honoka[1], mode: ckpt ? 'gone' : 'stand', t: 0, face: -1 }
    };
    z.gates.forEach(function (gt) { if (gt.open < 1) fillGate(z, gt, 1); else fillGate(z, gt, 0); });
    M.guards.forEach(function (q, i) { var g = newGuard(q, i); if (g.key && z.key) g.key = false; z.guards.push(g); });
    z.camX = clamp(z.x - W / 2, 0, MW * T - W); z.camY = clamp(z.y - H / 2 - 10, 0, MH * T - H);
    return z;
  }
  function fillGate(z, gt, v) { for (var yy = gt.y; yy < gt.y + gt.h; yy++) for (var xx = gt.x; xx < gt.x + gt.w; xx++) z.col[yy * MW + xx] = v; }
  function save(i) {
    ckpt = i;
    var tut = {}; for (var k in Z.tut) tut[k] = Z.tut[k];
    keep = { key: Z.key, lever: Z.lever, smoke: Z.smoke, cans: Z.cans, gates: Z.gates.map(function (q) { return q.open > 0 || q.opening; }), cams: Z.cams.map(function (q) { return q.dead; }), shards: Z.shards.map(function (q) { return q.got; }),
      canItems: Z.canItems.map(function (q) { return q.got; }), chests: Z.chests.map(function (q) { return q.open; }), found: Z.found, kills: Z.kills, silent: Z.silent, got: Z.got, susN: Z.susN, tut: tut };
  }

  // ================================================================ 文字・音・効果
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: text, t: dur || 110 }; Z.speechCd = (dur || 110) + 60; }
  function once(key, who, text, dur) { if (Z.tut[key]) return; Z.tut[key] = 1; say(who, text, dur, true); }
  function pop(x, y, s, c, big) { Z.pops.push({ x: x, y: y, s: s, c: c || '#ffffff', t: 50, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#ffe04a', t: t || 120, T: t || 120 }; }
  function spark(x, y, n, cols, sp) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, t: 18 + (rng() * 14 | 0), c: cols[i % cols.length] }); } }
  function ring(x, y, r, c) { Z.rings.push({ x: x, y: y, r: r, t: 0, c: c || '#ffffff' }); }
  function stageBgm() { R.bgm((G.S && G.S.bgm) || 'city'); }

  // ================================================================ 見張り
  // (x, y) にいる主人公が、見張り g に見えている強さ（0 = 見えない、近いほど 1 に近い）。hid = 物陰、snk = 忍び足
  function see(g, x, y, hid, snk) {
    if (R.TopDown.debug.blind) return 0;
    var dx = x - g.x, dy = y - g.y, d = Math.hypot(dx, dy), cau = Z.caution > 0;
    if (inSmoke(x, y)) return d < 10 ? 1 : 0;
    if (g.kind === 'drone') { var rr = 28 * (cau ? 1.2 : 1); return !hid && d < rr ? 1 - d / rr * 0.5 : 0; }
    if (g.kind === 'hound') { var sn = snk ? 18 : 28; if (d < sn && los(g.x, g.y, x, y)) return 1 - d / sn * 0.4; }      // においで気づく（物陰にいても）
    if (hid) return d < 14 && los(g.x, g.y, x, y) ? 1 : 0;
    if (d < 13 && !snk && los(g.x, g.y, x, y)) return 1;      // すぐそばを歩けば、うしろでも気づく
    var range = (g.kind === 'heavy' ? 112 : g.kind === 'hound' ? 80 : 96) * (snk ? 0.82 : 1) * (cau ? 1.2 : 1), half = g.kind === 'hound' ? 0.7 : g.kind === 'heavy' ? 0.55 : 0.6;
    if (d > range) return 0;
    var ad = Math.abs(angDiff(Math.atan2(dy, dx), g.dir));
    if (ad > half) return d < 40 && ad < 1.3 && los(g.x, g.y, x, y) ? (1 - d / 40) * 0.35 : 0;      // 目の端（近いときだけ、うすく）
    return los(g.x, g.y, x, y) ? 1 - d / range * 0.75 : 0;
  }
  function sight(g) { return Z.state === 'play' ? see(g, Z.x, Z.y, Z.hidden, Z.sneak) : 0; }
  function susRate(g, v) { return (0.9 + v * v * 4.5) * (Z.caution > 0 ? 1.4 : 1) * (g.kind === 'heavy' ? 1.15 : 1); }      // 見えている強さ → ゲージのたまる速さ（1 コマ。100 で見つかる）
  function mark(g, s, c, t) { g.mark = { s: s, c: c }; g.markT = t || 50; }
  function gsay(g, s, force) { if (!force && g.vo && g.vo.t > 40) return; g.vo = { s: s, t: 120 }; }      // 見張りのひとりごと（頭の上に出る）
  var CHAT = ['ピピッ……異常なし。', '巡回、続行。', '……港、異常なし。', '持ち場、確認。'];
  function suspect(g, x, y, minSus, lure, can) {
    if (g.dead || !ground(g) || Z.state !== 'play') return;
    g.ix = x; g.iy = y; g.sus = Math.max(g.sus, minSus); g.lure = !!lure; g.can = !!can;
    if (g.st !== 'suspect' && g.st !== 'look') {
      g.st = 'suspect'; g.t = 0; g.go = false; g.wreck = null; mark(g, '？', '#ffd36a'); R.snd('select'); Z.susN++;
      gsay(g, can ? '……いまの音、なんだ？' : lure ? '……いまの音は？' : g.kind === 'hound' ? 'グルル……？' : '……？　なにか、動いた？', true);
      once('sus', 'kurenai', 'わっ、気づかれそう……！　かくれなきゃ。', 100);
    }
    else if (g.go || g.st === 'look') { g.st = 'suspect'; g.t = 30; g.go = false; }
  }
  function noiseAt(x, y, r, lure, can) {
    Z.guards.forEach(function (g) { if (!g.dead && Math.hypot(g.x - x, g.y - y) < r * (g.kind === 'hound' ? 1.25 : 1)) suspect(g, x, y, lure ? 20 : 45, lure, can); });
  }
  // 見つかった → その場でゲームオーバー（why = WHY の名前。src = 見つけた見張り・カメラなど）
  function caught(src, why) {
    if (Z.state !== 'play' || R.TopDown.debug.god) return;
    Z.state = 'caught'; Z.caughtT = 0; Z.found++; Z.why = why; Z.seenAt = Z.t;
    Z.catcher = src ? { x: src.x, y: src.y - (src.kind === 'drone' ? 30 : src.kind ? 22 : 0) } : null;
    if (src && src.kind) {
      if (ground(src)) { src.dir = Math.atan2(Z.y - src.y, Z.x - src.x); if (Math.abs(Z.x - src.x) > 2) src.face = Z.x > src.x ? 1 : -1; }
      mark(src, '！', '#ff4a5e', 9999); gsay(src, src.kind === 'hound' ? 'ワンッ！　ワンワンッ！' : '侵入者、発見！', true); src.sus = 100;
    }
    Z.drag = null; Z.atk = 0; Z.spT = 0; Z.dashT = 0; Z.moving = false; Z.hidden = false; Z.speech = null;
    Z.banner = null; R.snd('siren'); R.snd('deny'); Z.shake = 6; Z.flash = 0.55;
  }
  function kill(g, silent) {
    g.dead = true; g.deadT = 0; Z.kills++; if (silent) Z.silent++;
    Z.wrecks.push({ x: g.x, y: g.y, face: g.face, kind: g.kind, found: false, t: 0 });      // 残骸が残る（ほかの見張りに見つかると警戒）
    spark(g.x, g.y - 14, 14, ['#ffd36a', '#ffffff', '#7af3ff'], 1.8); R.snd('hit_red');
    pop(g.x, g.y - 34, 'SILENT!', '#9dffb0', true); once('silent', 'kurenai', 'へへっ、気づかれてない！', 90);
    Z.radio.push({ t: Z.t + RADIO_T + (g.id % 4) * 150, id: g.id, x: g.wp[0][0], y: g.wp[0][1], done: false });      // しばらくすると、本部から定時連絡が来る
    if (R.GX && R.GX.gainExp) R.GX.gainExp(10);
    if (G.pl.lv > Z.lv) { Z.lv = G.pl.lv; pop(Z.x, Z.y - 44, 'LEVEL UP!', '#ffe04a', true); }
  }
  function aware(g) { return g.sus >= 40 || g.st === 'suspect' || g.st === 'look'; }
  function behind(g, x, y) { return Math.abs(angDiff(Math.atan2(y - g.y, x - g.x), g.dir)) > 0.75; }      // 見張りの前の扇の外（うしろ・横）にいるか
  function canSilent(g) { return ground(g) && g.kind !== 'heavy' && !aware(g) && behind(g, Z.x, Z.y); }      // 気づかれていなくて、視界の外からなら、ひと太刀で倒せる（重装機兵は倒せない）
  function hitGuard(g) {
    if (canSilent(g)) { kill(g, true); return; }
    if (g.kind === 'heavy') { pop(g.x, g.y - 34, 'ガキン！', '#ffffff', true); R.snd('guard'); spark(g.x, g.y - 16, 8, ['#ffffff', '#ffd36a'], 1.4); }
    else { g.flash = 8; R.snd('hit_red'); }
    caught(g, 'attack');
  }
  function hideAt(x, y) { return M.hide[(y >> 4) * MW + (x >> 4)] === 1; }
  function startCaution(msg, line) {
    var was = Z.caution > 0; Z.caution = CAUTION_T;
    if (!was) { banner(msg, '#ffb040', 120); if (line) say(line[0], line[1], 140, true); }
  }
  // 巡回中の見張りが、視界の中の残骸に気づく（物陰の残骸・運んでいる最中の残骸は見えない）→ 町じゅうが警戒、近くの見張りも残骸を見に来る
  function spotWreck(g) {
    for (var i = 0; i < Z.wrecks.length; i++) {
      var w = Z.wrecks[i]; if (w.found || w === Z.drag || w.t < 30 || hideAt(w.x, w.y)) continue;
      var dx = w.x - g.x, dy = w.y - g.y, d = Math.hypot(dx, dy);
      if (d > 90 || Math.abs(angDiff(Math.atan2(dy, dx), g.dir)) > 0.6 || !los(g.x, g.y, w.x, w.y)) continue;
      w.found = true; Z.wfound++;
      g.st = 'suspect'; g.t = 0; g.go = false; g.ix = w.x; g.iy = w.y; g.sus = Math.max(g.sus, 45); g.lure = false; g.wreck = w;
      mark(g, '！？', '#ffb040'); gsay(g, '……！？　仲間が、倒れている！', true); R.snd('deny');
      startCaution('残骸を見つけられた ― 警戒', ['aoi', '倒した機兵が見つかった……！　次は、物陰へ運んでおこう。']);
      Z.guards.forEach(function (q) { if (q !== g && !q.dead && ground(q) && dist(q, w) < 220) suspect(q, w.x, w.y, 30); });
      return;
    }
  }
  function gspd(g, s) { return s * (g.kind === 'heavy' ? 0.8 : g.kind === 'hound' ? 1.5 : 1) * (Z.caution > 0 ? 1.15 : 1); }
  function updGuard(g) {
    if (g.dead) { g.deadT++; return; }
    g.animT++; g.walking = false; if (g.flash > 0) g.flash--; if (g.cd > 0) g.cd--; if (g.markT > 0 && g.markT < 9000) g.markT--; if (g.vo && --g.vo.t <= 0) g.vo = null;
    var v = sight(g), gr = ground(g), wp, arrived;
    if (v > 0) {
      g.sus = Math.min(100, g.sus + susRate(g, v));
      if (Z.grace > 0) g.sus = Math.min(g.sus, 70);      // 始め（再開の直後）は見つからない
      if (g.sus >= 100) { caught(g, g.kind === 'robot' ? 'guard' : g.kind); return; }
      if (g.sus >= 40) { if (gr) suspect(g, Z.x, Z.y, 0); else if (!g.q) { g.q = true; mark(g, '？', '#ffd36a'); R.snd('select'); } }
    } else { g.sus = Math.max(0, g.sus - (g.st === 'suspect' || g.st === 'look' ? 0.12 : 0.5)); if (g.sus < 10) g.q = false; }
    if (gr && (g.st === 'patrol' || g.st === 'wait' || g.st === 'glance' || g.st === 'back' || g.st === 'look') && !g.wreck && Z.wrecks.length && (g.animT & 3) === 0) spotWreck(g);
    g.t++;
    switch (g.st) {
      case 'patrol':
        wp = g.wp[g.wi];
        if (!gr) { if (moveTo(g, wp[0], wp[1], 0.6 * (Z.caution > 0 ? 1.2 : 1))) g.wi = (g.wi + 1) % g.wp.length; break; }
        if (g.wp.length === 1 && Math.hypot(g.x - wp[0], g.y - wp[1]) < 3) { g.dir = g.hd + Math.sin(Z.t * 0.014 + g.id * 2.1) * 1.35; break; }
        if (g.dest < 0) goTo(g, wp[0], wp[1]);
        if (stepField(g, g.f, gspd(g, 0.55))) { g.dest = -1; if (g.wp.length > 1) { g.st = 'wait'; g.t = 0; g.base = g.dir; } break; }
        if (g.wp.length > 1 && --g.lbT <= 0) { g.st = 'glance'; g.t = 0; g.base = g.dir; g.lbT = lookGap(g.kind, g.id, ++g.lbN); mark(g, '…', '#d8e4ff', 40); }      // ときどき、立ち止まって振り返る（「…」が合図）
        break;
      case 'glance':      // 振り返る: 立ち止まる → うしろを向く → 見まわす → もどる
        if (g.t < 24) break;
        if (g.t < 46) { turn(g, g.base + PI, 0.16); break; }
        if (g.t < 100) { g.dir = g.base + PI + Math.sin((g.t - 46) * 0.09) * 0.35; break; }
        if (g.t < 122) { turn(g, g.base, 0.16); break; }
        g.st = 'patrol'; break;
      case 'wait':
        g.dir = g.base + Math.sin(g.t * 0.07) * 0.7;
        if (g.t === 8 && hash(g.id * 31 + (Z.t >> 7)) < 0.3) gsay(g, g.kind === 'hound' ? 'クン、クン……。' : CHAT[(g.id + (Z.t >> 7)) % CHAT.length]);
        if (g.t > 70) { g.wi = (g.wi + 1) % g.wp.length; g.st = 'patrol'; g.dest = -1; }
        break;
      case 'suspect':
        if (g.t < 30) { turn(g, Math.atan2(g.iy - g.y, g.ix - g.x), 0.18); break; }
        if (!g.go) { g.go = true; goTo(g, g.ix, g.iy); }
        arrived = stepField(g, g.f, gspd(g, 0.7));
        if (arrived || g.t > 420) { g.st = 'look'; g.t = 0; g.base = g.dir; if (g.can) gsay(g, '……空き缶？　だれが、こんな所に……。', true); }
        break;
      case 'look':
        g.dir = g.base + Math.sin(g.t * 0.08) * 1.3;
        if (g.pw && g.t === 60 && Z.power.t > 1) { Z.power.t = 1; gsay(g, '……ブレーカーが落ちていたか。', true); }      // 配電盤を直す
        if (g.t > (g.can ? 230 : 110)) { gsay(g, g.wreck ? '……警戒を、強めろ。' : g.pw ? '……これでよし。持ち場へ戻る。' : g.lure ? '……気のせいか。' : '……異常なし。持ち場へ戻る。'); g.st = 'back'; g.dest = -1; g.lure = false; g.wreck = null; g.can = false; g.pw = false; }
        break;
      case 'back':
        wp = g.wp[g.wi];
        if (g.dest < 0) goTo(g, wp[0], wp[1]);
        if (stepField(g, g.f, gspd(g, 0.6))) { g.st = 'patrol'; g.dest = -1; g.sus = Math.min(g.sus, 20); }
        break;
    }
    if (gr && !g.walking && Math.abs(Math.cos(g.dir)) > 0.25) g.face = Math.cos(g.dir) > 0 ? 1 : -1;
  }

  // ================================================================ 主人公
  function tryHit(px, py, r, set) {      // (px, py) のまわり r の中の見張り・カメラを斬る（ドローンは高くて届かない）
    var n = 0;
    Z.guards.forEach(function (g) {
      if (g.dead || set[g.id] || !ground(g) || Z.state !== 'play') return;
      if (Math.hypot(g.x - px, g.y - 8 - py) < r + 8) { set[g.id] = 1; hitGuard(g); n++; }
    });
    Z.cams.forEach(function (c) {
      if (c.dead || set['c' + c.i] || Z.state !== 'play' || Math.hypot(c.x - px, c.y - py) >= r + 6) return;
      set['c' + c.i] = 1; c.dead = true; spark(c.x, c.y, 10, ['#ffffff', '#ff8a3a', '#ffd36a'], 1.6); R.snd('explosion'); pop(c.x, c.y - 14, 'カメラ破壊', '#ffd36a'); n++;
      noiseAt(c.x, c.y, 80); startCaution('カメラの映像が消えた ― 警戒', ['aoi', 'カメラをこわしたら、気づかれちゃった……。警戒してる。']);
    });
    return n;
  }
  function steal() {      // 市場の番（重装機兵）の腰から、鍵をスる
    var g = Z.pick; Z.pick = null; if (!g) return;
    g.key = false; Z.key = true; R.snd('levelup'); spark(g.x, g.y - 16, 10, ['#ffe04a', '#ffffff'], 1.2);
    pop(g.x, g.y - 44, '市場の鍵をスった！', '#ffe04a', true); say('kurenai', 'へへっ、市場の鍵、いただき！　気づかれないうちに離れよう。', 120, true);
  }
  function powerOff() {      // 商店街の配電盤を落とす（カメラと赤外線が止まる）
    var P = Z.power; P.t = POWER_T; R.snd('zap'); R.snd('switch'); spark(M.power.bx, M.power.by + 6, 12, ['#7af3ff', '#ffffff'], 1.4);
    pop(P.x, P.y - 40, '配電盤を落とした', '#7af3ff', true);
    say('aoi', 'うん、商店街のカメラと赤外線が止まった。……でも、長くはもたないよ。', 140, true);
  }
  function updPlayer() {
    var p = G.pl, who = p.who, c = p.chars[who], o = p.chars[other(who)], S0 = ST[who];
    var mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), ml = Math.hypot(mx, my), spd, i;
    if (Z.inv > 0) Z.inv--; if (Z.dashCd > 0) Z.dashCd--; if (Z.comboT > 0) Z.comboT--; if (Z.atkQ > 0) Z.atkQ--; if (Z.swT > 0) Z.swT--; if (Z.pebCd > 0) Z.pebCd--;
    c.sp = Math.min(c.maxsp, c.sp + 0.03);
    Z.sneak = !!I.down.jump && Z.dashT <= 0;
    if (ml > 0 && Z.spT <= 0 && Z.dashT <= 0) { Z.ax = mx / ml; Z.ay = my / ml; if (mx) Z.face = mx; }
    // 交代
    if (I.hit.switch && Z.atk <= 0 && Z.spT <= 0 && !Z.drag) { if (o.down || o.hp <= 0) R.snd('deny'); else { p.who = other(who); Z.swT = 20; R.snd('switch'); spark(Z.x, Z.y - 16, 10, [COL[p.who], '#ffffff'], 1.6); return; } }
    // 1 = 煙玉（その場に煙。煙の中と、煙ごしは見えない）
    if (I.hit.potion) {
      if (Z.smoke <= 0) { R.snd('deny'); pop(Z.x, Z.y - 40, '煙玉がない', '#c8c8d4'); }
      else {
        Z.smoke--; Z.clouds.push({ x: Z.x, y: Z.y - 4, r: 4, t: 0 }); R.snd('gust'); noiseAt(Z.x, Z.y, 50, true);
        spark(Z.x, Z.y - 6, 12, ['#c8c8d4', '#8a8a9c', '#ffffff'], 1.2);
        once('smoke', 'aoi', '煙の中は見えないし、煙ごしにも見えないよ。今のうちに！', 130);
      }
    }
    // 2 = 空き缶（向いている方へ投げる。落ちた所で大きな音）
    if (I.hit.crystal) {
      if (Z.cans <= 0) { R.snd('deny'); pop(Z.x, Z.y - 40, '空き缶がない', '#ffd0d0'); }
      else {
        var ta = Math.atan2(Z.ay, Z.ax), td = Math.max(12, ray(Z.x, Z.y - 2, ta, 150 * S0.thr) - 8);
        Z.cans--; Z.tins.push({ x0: Z.x, y0: Z.y - 14, x1: Z.x + Math.cos(ta) * td, y1: Z.y + Math.sin(ta) * td, t: 0, T: Math.round(16 + td / 6), land: false }); R.snd('dash');
      }
    }
    // 特技
    if (I.hit.special && Z.spT <= 0 && Z.atk <= 0 && Z.dashT <= 0 && !Z.drag) {
      if (c.sp < 30) R.snd('deny');
      else { c.sp -= 30; Z.spT = Z.spN = who === 'kurenai' ? 30 : 16; Z.spHit = {}; R.snd(who === 'kurenai' ? 'slash_red3' : 'slash_blue4'); if (who === 'kurenai') ring(Z.x, Z.y - 10, 40, COL.kurenai); }
    }
    if (Z.spT > 0) {
      Z.spT--;
      if (who === 'kurenai') { if (Z.spT === 15) Z.spHit = {}; if (Z.spT % 5 === 0) tryHit(Z.x, Z.y - 8, 32, Z.spHit); if (Z.spT === 1 && Z.state === 'play') noiseAt(Z.x, Z.y, 90); }      // 回転斬りは、終わりに大きな音
      else { for (i = 0; i < 3; i++) { if (!blocked(Z.x + Z.ax * 2, Z.y)) Z.x += Z.ax * 2; if (!blocked(Z.x, Z.y + Z.ay * 2)) Z.y += Z.ay * 2; } tryHit(Z.x + Z.ax * 6, Z.y - 8 + Z.ay * 6, 16, Z.spHit); }
      Z.moving = false; return;
    }
    // ダッシュ
    if (I.hit.dash && Z.dashCd <= 0 && Z.atk <= 0 && !Z.drag) { Z.dashT = 11; Z.dashCd = 42; Z.dvx = Z.ax; Z.dvy = Z.ay; R.snd('dash'); noiseAt(Z.x, Z.y, S0.dstep); ring(Z.x, Z.y, S0.dstep * 0.5, '#ffffff'); }
    // J: スリ・配電盤・残骸を引きずる（忍び足のまま。Space をはなすと置く）・攻撃
    var atkPress = I.hit.attack;
    if (Z.drag && (!Z.sneak || Z.dashT > 0)) dropWreck();
    if (atkPress && Z.atk <= 0) {
      if (Z.pick) { steal(); atkPress = false; }
      else if (Z.nearPow) { powerOff(); atkPress = false; }
      else if (Z.sneak && !Z.bs) {
        if (Z.drag) { dropWreck(); atkPress = false; }
        else if (Z.nw) { Z.drag = Z.nw; atkPress = false; R.snd('select'); once('drag', 'aoi', 'うん、そのまま物陰まで……。Space をはなすと、置くよ。', 120); }
      }
    }
    if (Z.drag) atkPress = false;
    // 攻撃（3 連）
    if (atkPress) Z.atkQ = 10;
    if (Z.atkQ > 0 && Z.atk <= 0 && Z.dashT <= 0) {
      Z.atkQ = 0; Z.atkN = Z.comboT > 0 ? (Z.atkN + 1) % 3 : 0; Z.atk = Z.atkLen = S0.len[Z.atkN]; Z.atkHit = {};
      R.snd(who === 'kurenai' ? 'slash_red' + (Z.atkN + 1) : 'slash_blue' + (Z.atkN + 2));
    }
    if (Z.atk > 0) {
      var k = Z.atkLen - Z.atk; Z.atk--;
      if (k < 4) { if (!blocked(Z.x + Z.ax, Z.y)) Z.x += Z.ax; if (!blocked(Z.x, Z.y + Z.ay)) Z.y += Z.ay; }
      if (k >= 3 && k <= 8) tryHit(Z.x + Z.ax * 12, Z.y - 8 + Z.ay * 12, who === 'kurenai' ? 13 : 11, Z.atkHit);
      if (Z.atk === 0) Z.comboT = 22;
      if (Z.state !== 'play') return;
    }
    // 歩く
    if (Z.dashT > 0) { Z.dashT--; mx = Z.dvx; my = Z.dvy; ml = 1; spd = S0.dash; }
    else spd = (Z.sneak ? S0.sneak : S0.spd) * (Z.atk > 0 ? 0.25 : 1) * (Z.drag ? S0.drag : 1);
    Z.moving = ml > 0 && (Z.atk <= 0 || Z.dashT > 0);
    if (ml > 0) {
      var vx = mx / ml * spd, vy = my / ml * spd, n = Math.ceil(spd / 1.5);
      for (i = 0; i < n; i++) {
        if (!blocked(Z.x + vx / n, Z.y)) Z.x += vx / n; else if (!vy && Z.dashT <= 0) nudge(0, vx);
        if (!blocked(Z.x, Z.y + vy / n)) Z.y += vy / n; else if (!vx && Z.dashT <= 0) nudge(1, vy);
      }
      Z.walkA++;
      // 足音: 桟橋の板（ギシッ）と水たまり（ピチャ）は大きい。忍び足でも、ときどき小さく鳴る
      var fl = M.fl[(Z.y >> 4) * MW + (Z.x >> 4)], loud = fl === M.PLANK || fl === M.PUDDLE;
      if (Z.dashT <= 0 && ++Z.stepT >= (Z.sneak ? 30 : 9)) {
        Z.stepT = 0;
        if (!Z.sneak) {
          if (loud) {
            noiseAt(Z.x, Z.y, fl === M.PLANK ? 70 : 80); ring(Z.x, Z.y, fl === M.PLANK ? 56 : 64, '#ffe8a0');
            if (Z.t - Z.creakT > 26) { Z.creakT = Z.t; pop(Z.x, Z.y - 30, fl === M.PLANK ? 'ギシッ' : 'ピチャ', '#ffe8a0'); }
            if (fl === M.PLANK) once('plank', 'aoi', '桟橋の板は、ふつうに歩くとギシッて鳴るよ。忍び足でね。', 130);
            else once('puddle', 'aoi', '水たまりは、歩くとピチャッて音がするよ。よけるか、忍び足で。', 130);
          } else {
            noiseAt(Z.x, Z.y, S0.step);
            if (Z.guards.some(function (g) { return !g.dead && ground(g) && dist(g, Z) < S0.step + 60; })) ring(Z.x, Z.y, S0.step * 0.8, '#ffffff');      // 見張りが近いときは、足音の届く輪を見せる
          }
        } else if (loud) { noiseAt(Z.x, Z.y, 24); ring(Z.x, Z.y, 20, '#ffe8a0'); }
      }
    }
    if (Z.drag) {      // 残骸は、うしろからついてくる
      var w = Z.drag, wx = Z.x - w.x, wy = Z.y - w.y, wd = Math.hypot(wx, wy);
      if (wd > 12) { var nx2 = w.x + wx / wd * (wd - 12), ny2 = w.y + wy / wd * (wd - 12); if (colAt(nx2, ny2)) { nx2 = Z.x; ny2 = Z.y; } w.x = nx2; w.y = ny2; }
    }
    // 小石・壁のノック
    if (I.hit.shot && Z.pebCd <= 0 && Z.atk <= 0) {
      if (colAt(Z.x + Z.ax * 9, Z.y - 2 + Z.ay * 7) === 1) {      // 壁に向いていれば、コンコンと叩いて近くの見張りを呼ぶ
        Z.pebCd = 40; R.snd('select'); noiseAt(Z.x, Z.y, 92, true); ring(Z.x + Z.ax * 6, Z.y + Z.ay * 4, 70, '#ffe8a0');
        pop(Z.x + Z.ax * 10, Z.y - 26, 'コン、コン', '#ffe8a0');
      } else {
        var d = ray(Z.x, Z.y, Math.atan2(Z.ay, Z.ax), 84) - 6; Z.pebCd = 45; R.snd('select');
        Z.pebbles.push({ x0: Z.x, y0: Z.y - 14, x1: Z.x + Z.ax * d, y1: Z.y + Z.ay * d, t: 0 });
      }
    }
    // 物陰
    var was = Z.hidden;
    Z.hidden = hideAt(Z.x, Z.y) && Z.dashT <= 0 && Z.atk <= 0;
    if (Z.hidden && !was) { R.snd('select'); once('hide', 'aoi', 'うん、物陰にいれば、見つからないね。……猟犬の鼻と、すぐそばの目は別だけど。', 120); }
  }
  function dropWreck() {
    var w = Z.drag; Z.drag = null; if (!w) return;
    if (hideAt(w.x, w.y)) { pop(w.x, w.y - 20, 'かくした', '#9dffb0'); R.snd('pickup'); once('hidw', 'kurenai', 'へへっ、これで見つからないね！', 90); }
  }
  function nudge(axis, v) {      // 角に引っかかったとき、少しだけ横へすべらせる
    var s = v > 0 ? 1 : -1, k;
    for (k = 1; k <= 5; k++) {
      if (axis === 0) { if (!blocked(Z.x + s, Z.y - k)) { Z.y -= 0.6; return; } if (!blocked(Z.x + s, Z.y + k)) { Z.y += 0.6; return; } }
      else { if (!blocked(Z.x - k, Z.y + s)) { Z.x -= 0.6; return; } if (!blocked(Z.x + k, Z.y + s)) { Z.x += 0.6; return; } }
    }
  }

  // ================================================================ 町の仕かけ
  function zoneName() {
    var tx = Z.x >> 4, ty = Z.y >> 4;
    return ty >= 46 ? '名瀬港' : ty >= 24 && ty < 42 ? (tx >= 48 ? '魚市場' : '商店街') : ty < 20 ? (tx < 47 ? '船だまり' : '石垣の道') : Z.zone;
  }
  function keyGuard() { for (var i = 0; i < Z.guards.length; i++) if (Z.guards[i].key && !Z.guards[i].dead) return Z.guards[i]; return null; }
  function objective() { return !Z.key ? '市場の番（重装機兵）の腰の「市場の鍵」をスる' : Z.gates[0].open <= 0 && !Z.gates[0].opening ? 'シャッターを開けて、商店街へ' : !Z.lever ? '船だまりの桟橋で、門のレバーを引く' : '石垣の道を抜けて、大浜海岸へ'; }
  function powered(x, y) { var P = Z.power, A = P.area; return !(P.t > 0 && x >= A[0] * T && x < (A[2] + 1) * T && y >= A[1] * T && y < (A[3] + 1) * T); }
  // 見張りを (x, y) へ見に行かせる（主人公があやしまれたのではない用事: 配電盤・定時連絡）
  function sendTo(g, x, y, line, pw) { g.st = 'suspect'; g.t = 0; g.go = false; g.ix = x; g.iy = y; g.lure = true; g.can = false; g.wreck = null; g.pw = !!pw; mark(g, '…', '#d8e4ff', 50); if (line) gsay(g, line, true); }
  function idleGuard(g) { return !g.dead && ground(g) && (g.st === 'patrol' || g.st === 'wait' || g.st === 'glance' || g.st === 'back'); }
  function updWorld() {
    var p = G.pl, i, zn = zoneName(), P = Z.power;
    if (zn !== Z.zone) { Z.zone = zn; if (Z.t > 30) banner(zn, '#ffe8a0', 110); }
    if (Z.grace > 0) Z.grace--;
    // 門
    Z.gates.forEach(function (gt) {
      if (gt.saidT > 0) gt.saidT--;
      if (gt.opening) { gt.open = Math.min(1, gt.open + 1 / 46); if (gt.open >= 0.7) fillGate(Z, gt, 0); if (gt.open >= 1) gt.opening = false; return; }
      if (gt.open > 0) return;
      var cx = (gt.x + gt.w / 2) * T, cy = (gt.y + gt.h / 2) * T, near = Math.abs(Z.x - cx) < gt.w * 8 + 12 && Math.abs(Z.y - cy) < gt.h * 8 + 6;
      if (gt.key === 'market' && near) {
        if (Z.key) { gt.opening = true; R.snd('checkpoint'); pop(cx, cy - 20, 'シャッターが開いた', '#ffe04a', true); say('kurenai', 'よーし、開いた！　商店街へ！', 100, true); }
        else if (gt.saidT <= 0) { gt.saidT = 300; R.snd('deny'); say('aoi', 'シャッターに鍵……。市場の番の重装機兵が、腰に下げてたよ。', 130, true); }
      }
      if (gt.key === 'lever' && near && !Z.lever && gt.saidT <= 0) { gt.saidT = 300; R.snd('deny'); say('aoi', '門が閉まってる……。桟橋のレバーで、開くみたい。', 120, true); }
    });
    // レバー
    if (!Z.lever && Math.hypot(Z.x - M.lever[0], Z.y - M.lever[1]) < 13) {
      Z.lever = true; R.snd('checkpoint'); pop(M.lever[0], M.lever[1] - 20, '石垣の門が開いた', '#ffe04a', true); Z.gates[1].opening = true;
      say('aoi', 'うん、門の開く音がした。……行こう、紅。', 110, true);
    }
    // 宝箱（煙玉・空き缶）・落ちている空き缶・光のかけら
    Z.chests.forEach(function (ch) {
      if (ch.open || Math.hypot(Z.x - ch.x, Z.y - ch.y) > 13) return;
      ch.open = true; R.snd('pickup'); spark(ch.x, ch.y - 6, 10, ['#ffe04a', '#ffffff'], 1.4);
      if (ch.item === 'smoke') { Z.smoke = Math.min(5, Z.smoke + 1); pop(ch.x, ch.y - 20, '煙玉 +1', '#d8d8e4', true); once('gotSmoke', 'aoi', '煙玉……1 で足もとに投げると、煙の中は見えなくなるよ。', 130); }
      else { Z.cans = Math.min(5, Z.cans + 1); pop(ch.x, ch.y - 20, '空き缶 +1', '#ffd0d0', true); }
    });
    Z.canItems.forEach(function (s) { if (s.got || Math.abs(Z.x - s.x) > 10 || Math.abs(Z.y - s.y) > 10) return; s.got = true; Z.cans = Math.min(5, Z.cans + 1); R.snd('pickup'); pop(s.x, s.y - 16, '空き缶 +1', '#ffd0d0'); once('gotCan', 'kurenai', '空き缶！　2 で遠くへ投げれば、カランって音で見張りを呼べるよ。', 130); });
    Z.shards.forEach(function (s) {
      if (s.got || Math.abs(Z.x - s.x) > 10 || Math.abs(Z.y - 6 - s.y) > 12) return;
      s.got = true; Z.got++; R.snd('pickup'); spark(s.x, s.y - 4, 5, ['#7af3ff', '#ffffff'], 1.2);
      ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; c.sp = Math.min(c.maxsp, c.sp + 5); });
    });
    // 再開の台（台の 1.5 マス以内を通れば保存）
    Z.checks.forEach(function (ck, n) { if (ck.on || Math.hypot(Z.x - ck.x, Z.y - ck.y) > 24) return; ck.on = true; for (i = 0; i <= n; i++) Z.checks[i].on = true; save(n + 1); R.snd('checkpoint'); pop(ck.x, ck.y - 18, 'CHECKPOINT', '#7af3ff', true); });
    // 配電盤（落とすと、商店街のカメラと赤外線が止まる。しばらくすると見張りが直しに来る）
    Z.nearPow = Z.state === 'play' && P.t <= 0 && Math.hypot(Z.x - P.x, Z.y - P.y) < 16;
    if (Z.nearPow) once('pow', 'aoi', '配電盤……J で落とせば、商店街のカメラと赤外線が止まるはず。', 140);
    if (P.t > 0) {
      P.t--;
      if (P.t === POWER_T - 360) {
        var best = null, bd = 1e9;
        Z.guards.forEach(function (g) { if (!idleGuard(g) || g.kind === 'heavy') return; var d0 = Math.hypot(g.x - P.x, g.y - P.y); if (d0 < bd && d0 < 600) { bd = d0; best = g; } });
        if (best) sendTo(best, P.x, P.y + 4, '……停電か？　配電盤を見てくる。', true);
      }
      if (P.t === 0) { R.snd('switch'); pop(Z.x, Z.y - 44, '電気が戻った', '#ffd36a', true); }
    }
    // 監視カメラ（首を振る。真下と真横は見えない）
    Z.cams.forEach(function (c) {
      c.off = !powered(c.x, c.y);
      if (c.dead || c.off) { c.sus = 0; return; }
      c.dir = c.base + Math.sin(Z.t * 0.018 + c.i * 2.3) * c.amp;
      var dx = Z.x - c.x, dy = Z.y - c.y, d = Math.hypot(dx, dy);
      var see = Z.state === 'play' && !Z.hidden && !R.TopDown.debug.blind && d < 104 && Math.abs(angDiff(Math.atan2(dy, dx), c.dir)) < 0.4 && !inSmoke(Z.x, Z.y) && los(c.x, c.y, Z.x, Z.y);
      if (see) { c.sus += Z.sneak ? 2 : 3.2; if (Z.grace > 0) c.sus = Math.min(c.sus, 30); if (c.sus >= 45) caught(c, 'cam'); }
      else c.sus = Math.max(0, c.sus - 1.5);
    });
    if (Z.state !== 'play') return;
    // 赤外線の柵（点く前に、うすい赤が点滅する）
    Z.lasers.forEach(function (L) {
      var ph = (Z.t + L.off) % L.per; L.dark = !powered((L.x0 + L.x1) / 2, (L.y0 + L.y1) / 2);
      L.on = !L.dark && ph < L.per * 0.55; L.warn = !L.dark && !L.on && ph > L.per - 26;
      if (!L.on || Z.state !== 'play' || Z.grace > 0 || R.TopDown.debug.blind) return;
      var hit = L.x0 === L.x1 ? Math.abs(Z.x - L.x0) < 4 && Z.y > L.y0 && Z.y < L.y1 + 2 : Math.abs(Z.y - L.y0) < 4 && Z.x > L.x0 - 2 && Z.x < L.x1 + 2;
      if (hit) caught({ x: L.x0 === L.x1 ? L.x0 : Z.x, y: L.x0 === L.x1 ? Z.y : L.y0 }, 'laser');
    });
    if (Z.state !== 'play') return;
    // 探照灯（沖の巡視艇・屋根の見張り台から。光の輪が決まった道をめぐる）
    Z.lights.forEach(function (L) {
      var tp = L.pts[L.wi], dx = tp[0] - L.x, dy = tp[1] - L.y, d = Math.hypot(dx, dy);
      if (d <= L.spd) { L.x = tp[0]; L.y = tp[1]; L.wi = (L.wi + 1) % L.pts.length; } else { L.x += dx / d * L.spd; L.y += dy / d * L.spd; }
      if (Z.state !== 'play') return;
      var ex = (Z.x - L.x) / L.r, ey = (Z.y - L.y) / (L.r * 0.8);
      if (ex * ex + ey * ey < 1 && !Z.hidden && !inSmoke(Z.x, Z.y) && !R.TopDown.debug.blind) {
        L.sus += 3.5; if (Z.grace > 0) L.sus = Math.min(L.sus, 30);
        if (L.sus >= 45) caught({ x: L.x, y: L.y }, 'light');
        once('light', 'aoi', '探照灯……！　照らされたら終わり。物陰で、通りすぎるのを待とう。', 130);
      } else L.sus = Math.max(0, L.sus - 2);
    });
    if (Z.state !== 'play') return;
    // 小石・空き缶・煙
    Z.pebbles = Z.pebbles.filter(function (b) { if (++b.t < 22) return true; noiseAt(b.x1, b.y1, 96, true); ring(b.x1, b.y1, 60, '#ffe8a0'); R.snd('select'); return false; });
    Z.tins = Z.tins.filter(function (b) {
      if (b.land) return ++b.t < 1800;      // 落ちた缶は、30 秒ほど床に残る
      if (++b.t < b.T) return true;
      b.land = true; b.t = 0; noiseAt(b.x1, b.y1, 150, true, true); ring(b.x1, b.y1, 96, '#ffd0d0'); R.snd('drum_kick'); pop(b.x1, b.y1 - 22, 'カラン！', '#ffd0d0', true);
      return true;
    });
    Z.clouds = Z.clouds.filter(function (c) { c.t++; c.r = c.t < 24 ? 4 + 32 * c.t / 24 : c.t > 420 ? 36 * Math.max(0, (480 - c.t) / 60) : 36; return c.t < 480; });
    // 倒した見張りへの定時連絡（応答がないと警戒。近くの見張りが持ち場を見に来る）
    Z.radio.forEach(function (r) {
      if (r.done || Z.t < r.t) return;
      r.done = true; Z.radioMsg = { s: '本部「' + (r.id + 1) + '号機、定時連絡を。」……応答なし', t: 300 }; R.snd('deny');
      startCaution('定時連絡に応答がない ― 警戒', ['aoi', '倒した機兵の連絡が途絶えて、あやしまれてる……！']);
      Z.guards.filter(function (g) { return idleGuard(g) && g.kind !== 'heavy'; }).sort(function (a, b) { return Math.hypot(a.x - r.x, a.y - r.y) - Math.hypot(b.x - r.x, b.y - r.y); }).slice(0, 2)
        .forEach(function (g) { sendTo(g, r.x, r.y, '……' + (r.id + 1) + '号機の持ち場を見てくる。'); });
    });
    if (Z.radioMsg && --Z.radioMsg.t <= 0) Z.radioMsg = null;
    if (Z.caution > 0 && --Z.caution <= 0) pop(Z.x, Z.y - 44, '警戒が解けた', '#9dffb0', true);
    // 残骸・背後からの一撃・スリの案内
    Z.wrecks.forEach(function (w) { w.t++; });
    Z.bs = null; Z.nw = null; Z.pick = null;
    if (Z.state === 'play' && !Z.drag) {
      var bd2 = 28, wd = 14;
      Z.guards.forEach(function (g) { if (g.dead || !ground(g)) return; var d2 = dist(g, Z); if (d2 < bd2 && canSilent(g)) { bd2 = d2; Z.bs = g; } });
      Z.wrecks.forEach(function (w) { var d2 = dist(w, Z); if (w.t > 30 && d2 < wd) { wd = d2; Z.nw = w; } });
      var kg = !Z.key && keyGuard();
      if (kg && !aware(kg) && behind(kg, Z.x, Z.y) && dist(kg, Z) < 24) Z.pick = kg;
      if (kg && dist(kg, Z) < 150 && los(kg.x, kg.y, Z.x, Z.y)) once('heavyKey', 'aoi', '市場の番の重装機兵……腰に鍵。倒せないけど、うしろからならスれるかも。', 150);
    }
    if (Z.pick) once('pick', 'kurenai', '鍵まで、あと少し……！　うしろから J で、そっといただき！', 120);
    if (Z.wrecks.some(function (w) { return w.t > 50 && !w.found && !hideAt(w.x, w.y); })) once('wreck', 'aoi', '倒した機兵は、見つかると警戒されるよ。忍び足のまま J で、物陰へ運ぼう。', 170);
    if (Z.wrecks.length && Z.kills === 1) once('radio', 'aoi', '倒した機兵には、そのうち本部から連絡が来るはず……。倒すのは、ほどほどにね。', 150);
    if (Z.sneak && colAt(Z.x + Z.ax * 9, Z.y - 2 + Z.ay * 7) === 1 && Z.guards.some(function (g) { return !g.dead && ground(g) && dist(g, Z) < 110 && canSilent(g); })) once('knock', 'kurenai', '壁のそばで U なら、コンコンって呼びよせられるよ！', 140);
    // 見張りどうしが重ならないように、少し離す
    var gs = Z.guards, a, b, j, dd;
    for (i = 0; i < gs.length; i++) { a = gs[i]; if (a.dead || !ground(a)) continue; for (j = i + 1; j < gs.length; j++) { b = gs[j]; if (b.dead || !ground(b)) continue; dd = Math.hypot(a.x - b.x, a.y - b.y); if (dd < 10 && dd > 0.01) { var ux = (a.x - b.x) / dd * 0.5, uy = (a.y - b.y) / dd * 0.5; if (!colAt(a.x + ux, a.y + uy)) { a.x += ux; a.y += uy; } if (!colAt(b.x - ux, b.y - uy)) { b.x -= ux; b.y -= uy; } } } }
    Z.guards = Z.guards.filter(function (g) { return !(g.dead && g.deadT > 40); });
    // ほのか
    var hn = Z.hon;
    hn.t++;
    if (hn.mode === 'leave') { hn.x += 1.1; hn.face = 1; if (hn.t > 110) hn.mode = 'gone'; }
    // ゴール
    if (Z.state === 'play' && Z.x >= M.goalX && Z.y < 6 * T) { Z.state = 'goal'; Z.goalT = 0; Z.caution = 0; R.snd('finish'); banner('港町を抜けた！', '#ffe04a', 130); }
  }
  function step() {
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.02);
    updFx();
    if (Z.state === 'play') { updPlayer(); if (Z.state === 'play') updWorld(); if (Z.state === 'play') Z.guards.forEach(updGuard); }
    else if (Z.state === 'caught') {      // 見つかった: 時間が止まり、見つけた相手と主人公を映して、ゲームオーバーへ
      Z.caughtT++; Z.moving = false; Z.guards.forEach(function (g) { g.walking = false; if (g.vo && g.vo.t < 60) g.vo.t = 60; if (g.markT > 0 && g.markT < 9000) g.markT = Math.max(g.markT, 20); });
      if (Z.caughtT === 100) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    }
    else if (Z.state === 'goal') {
      Z.goalT++; Z.moving = Z.goalT < 40; if (Z.moving) { Z.x += 0.7; Z.walkA++; Z.face = 1; }
      Z.guards.forEach(function (g) { g.walking = false; });
      if (Z.goalT === 120) { if (hasTalk('naze_end')) R.beginTalk('naze_end', { mid: true, onEnd: clear }); else clear(); }
    }
    cam();
  }
  function cam() {
    var fx = Z.x + (Z.state === 'play' ? Z.ax * 26 : 0), fy = Z.y - 12 + (Z.state === 'play' ? Z.ay * 18 : 0);
    if ((Z.state === 'caught' || Z.state === 'lost') && Z.catcher) { var u = Math.min(1, Z.caughtT / 30); fx = Z.x + (Z.catcher.x - Z.x) * 0.5 * u; fy = Z.y - 12 + (Z.catcher.y - Z.y) * 0.5 * u; }
    var tx = clamp(fx - W / 2, 0, MW * T - W), ty = clamp(fy - H / 2, 0, MH * T - H);
    Z.camX += (tx - Z.camX) * 0.1; Z.camY += (ty - Z.camY) * 0.1;
  }
  function updFx() {
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vx *= 0.92; f.vy *= 0.92; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y -= 0.35; return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < 26; });
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  // ================================================================ 絵
  function white(c) { return c._w || (c._w = R.tint(c, '#ffffff')); }
  function spr(g, c, x, y, face, ox, oy) { x = Math.round(x); y = Math.round(y); if (face < 0) { g.save(); g.translate(x, y); g.scale(-1, 1); g.drawImage(c, -ox, -oy); g.restore(); } else g.drawImage(c, x - ox, y - oy); }
  function cone(g, x, y, dir, half, range, col) {
    var n = 9, i, a, d; g.beginPath(); g.moveTo(x - Z.cx, y - Z.cy);
    for (i = 0; i <= n; i++) { a = dir - half + 2 * half * i / n; d = ray(x, y, a, range); g.lineTo(x + Math.cos(a) * d - Z.cx, y + Math.sin(a) * d - Z.cy); }
    g.closePath(); g.fillStyle = col; g.fill();
  }
  function gview(e) {      // 見張りの視界の [遠さ, 半分の角度]（絵用。忍び足の分は入れない）
    var k = Z.caution > 0 ? 1.2 : 1;
    return e.kind === 'heavy' ? [112 * k, 0.55] : e.kind === 'hound' ? [80 * k, 0.7] : [96 * k, 0.6];
  }
  function drawRobot(g, e) {
    var x = e.x - Z.cx, y = e.y - Z.cy, c, S;
    if (e.kind === 'hound') {      // 機械の猟犬
      if (e.dead) { if ((e.deadT >> 1) % 2) return; g.globalAlpha = Math.max(0, 1 - e.deadT / 40); spr(g, white(ART.hound[0]), x, y, e.face, 12, 15); g.globalAlpha = 1; return; }
      g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), 9, 2.5, 0, 0, PI * 2); g.fill();
      c = ART.hound[e.walking ? (e.animT >> 2) % 4 : 0]; if (e.flash > 0 && (e.flash >> 1) % 2 === 0) c = white(c);
      spr(g, c, x, y - (e.walking ? (e.animT >> 2) % 2 : 0), e.face, 12, 15); return;
    }
    S = e.kind === 'heavy' ? (R.SPR.guardS || R.SPR.robotS || R.SPR.robot) : (R.SPR.robotS || R.SPR.robot);
    if (e.dead) { if ((e.deadT >> 1) % 2) return; c = S.hurt.frames[0]; g.globalAlpha = Math.max(0, 1 - e.deadT / 40); spr(g, white(c), x, y, e.face, S.ox, S.oy); g.globalAlpha = 1; return; }
    g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(Math.round(x), Math.round(y), e.kind === 'heavy' ? 13 : 9, e.kind === 'heavy' ? 4 : 3, 0, 0, PI * 2); g.fill();
    c = e.flash > 0 ? S.hurt.frames[0] : S.walk.frames[e.walking ? Math.floor(e.animT / (e.kind === 'heavy' ? 8 : 6)) % 6 : 0];
    if (e.flash > 0 && (e.flash >> 1) % 2 === 0) c = white(c);
    spr(g, c, x, y, e.face, S.ox, S.oy);
    if (e.key) {      // 腰に下げた「市場の鍵」（きらっと光る）
      var kx = Math.round(x - e.face * 7), ky = Math.round(y - 22), t = Z.t + Z.idleT;
      g.drawImage(ART.key, kx - 3, ky, 6, 4);
      if ((t >> 3) % 6 === 0) { g.fillStyle = '#ffffff'; g.fillRect(kx + 1, ky - 3, 1, 3); g.fillRect(kx, ky - 2, 3, 1); }
    }
  }
  function drawDrone(g, e) {
    var S = R.SPR.drone, c = S.fly.frames[(e.animT >> 3) % 2], x = e.x - Z.cx, y = e.y - Z.cy - 30 + Math.sin(e.animT * 0.08) * 2;
    if (e.dead) { if ((e.deadT >> 1) % 2) return; g.globalAlpha = Math.max(0, 1 - e.deadT / 40); c = white(c); }
    else if (e.flash > 0) c = white(c);
    spr(g, c, x, y, 1, S.ox, S.oy); g.globalAlpha = 1;
  }
  function drawGate(g, gt) {
    if (gt.open >= 1) return;
    var x0 = gt.x * T - Z.cx, y0 = gt.y * T - Z.cy, w = gt.w * T, hh = Math.round(gt.h * T * (1 - gt.open)), y;
    if (gt.key === 'market') {
      g.fillStyle = '#9aa6b2'; g.fillRect(x0, y0, w, hh); g.fillStyle = '#7a8692'; for (y = 2; y < hh; y += 4) g.fillRect(x0, y0 + y, w, 1);
      g.fillStyle = '#f0c840'; g.fillRect(x0, y0 + hh - 3, w, 3); g.fillStyle = '#2a2a34'; for (y = 0; y < w; y += 8) g.fillRect(x0 + y, y0 + hh - 3, 4, 3);
      if (gt.open <= 0) { g.fillStyle = '#ffd36a'; g.fillRect(x0 + w / 2 - 3, y0 + hh / 2 - 2, 6, 6); g.fillStyle = '#7a5410'; g.fillRect(x0 + w / 2 - 1, y0 + hh / 2, 2, 3); g.strokeStyle = '#ffd36a'; g.lineWidth = 1; g.strokeRect(x0 + w / 2 - 1.5, y0 + hh / 2 - 5.5, 3, 4); }
    } else {
      g.fillStyle = '#8a5a30'; g.fillRect(x0, y0, w, hh); g.fillStyle = '#6a4220'; for (y = 0; y < w; y += 5) g.fillRect(x0 + y, y0, 1, hh);
      g.fillStyle = '#4a4a58'; g.fillRect(x0, y0 + 3, w, 2); if (hh > 12) g.fillRect(x0, y0 + hh - 6, w, 2); g.fillStyle = '#c8a060'; g.fillRect(x0, y0, w, 1);
    }
    g.fillStyle = 'rgba(20,10,30,0.5)'; g.fillRect(x0, y0 + hh, w, 2);
  }
  function near(o, m) { return o.x > Z.cx - m && o.x < Z.cx + W + m && o.y > Z.cy - m && o.y < Z.cy + H + m; }
  function drawGround(g) {
    var cx = Z.cx, cy = Z.cy, t = Z.t + Z.idleT, tx0 = cx >> 4, ty0 = cy >> 4, x, y, k, caughtBy = Z.state === 'caught' || Z.state === 'lost';
    g.drawImage(M.floor, -cx, -cy);
    for (k = 1; cy < 0 && k <= Math.ceil(-cy / T); k++) g.drawImage(M.floor, cx, 0, W, T, 0, -cy - k * T, W, T);      // ゴールの会話で画面を下げたとき: マップの上に、いちばん上の森の段をくり返して描く
    // 海のきらめき・水たまりのゆらぎ
    for (y = ty0; y <= ty0 + 17 && y < MH; y++) for (x = tx0; x <= tx0 + 30 && x < MW; x++) {
      var fl = M.fl[y * MW + x];
      if (fl === M.PUDDLE) { k = hash(x * 41 + y * 97); if (((t >> 4) + (k * 8 | 0)) % 8 === 0) { g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(x * T - cx + (k * 11 | 0) + 2, y * T - cy + (k * 7 | 0) + 4, 3, 1); } continue; }
      if (fl !== M.SEA) continue;
      k = hash(x * 57 + y * 131); var ph = (t * 0.02 + k * 7) % 1, px = x * T - cx + ((k * 97 + t * 0.12) % 16 | 0), py = y * T - cy + (k * 13 | 0) + 2;
      if (ph < 0.5) { g.fillStyle = ph < 0.25 ? 'rgba(255,255,255,0.55)' : 'rgba(190,240,255,0.4)'; g.fillRect(px, py, 5, 1); if (k > 0.5) g.fillRect(px + 7, py + 6, 3, 1); }
    }
    Z.gates.forEach(function (gt) { drawGate(g, gt); });
    // 再開の台・ゴールの光
    Z.checks.forEach(function (c) { g.drawImage(ART.pad[c.on ? 1 : 0], Math.round(c.x - cx - 9), Math.round(c.y - cy - 6)); if (c.on && (t >> 3) % 2) { g.fillStyle = 'rgba(190,246,255,0.5)'; g.fillRect(Math.round(c.x - cx) - 1, Math.round(c.y - cy) - 14, 2, 8); } });
    var gx = M.goalX - cx, pul = 0.35 + 0.2 * Math.sin(t * 0.08); g.fillStyle = 'rgba(255,224,74,' + pul + ')'; g.fillRect(Math.round(gx), 3 * T - cy, 3, 3 * T); g.fillStyle = 'rgba(255,224,74,' + pul * 0.4 + ')'; g.fillRect(Math.round(gx) + 3, 3 * T - cy, 14, 3 * T);
    // 床に落ちた空き缶
    Z.tins.forEach(function (b) { if (b.land) g.drawImage(ART.canG, Math.round(b.x1 - cx - 3), Math.round(b.y1 - cy - 2)); });
    // 視界の扇・猟犬の鼻・ドローンの光の輪・カメラの扇
    Z.guards.forEach(function (e) {
      if (e.dead || !near(e, 140)) return;
      var hot = caughtBy && e.sus >= 100, col = hot ? 'rgba(255,60,80,0.34)' : e.sus >= 40 ? 'rgba(255,170,60,0.32)' : e.st === 'glance' ? 'rgba(255,220,120,0.26)' : 'rgba(255,240,130,0.2)';
      if (e.kind === 'drone') { var rr = 28 * (Z.caution > 0 ? 1.2 : 1); g.fillStyle = col; g.beginPath(); g.ellipse(e.x - cx, e.y - cy, rr, rr * 0.8, 0, 0, PI * 2); g.fill(); g.strokeStyle = hot ? 'rgba(255,90,110,0.7)' : 'rgba(255,250,200,0.55)'; g.lineWidth = 1; g.stroke(); return; }
      var v = gview(e); cone(g, e.x, e.y, e.dir, v[1], v[0], col);
      if (e.kind === 'hound') { g.strokeStyle = 'rgba(255,150,60,' + (0.35 + 0.15 * Math.sin(t * 0.2)) + ')'; g.lineWidth = 1; g.setLineDash([2, 3]); g.beginPath(); g.ellipse(e.x - cx, e.y - cy, 28, 22, 0, 0, PI * 2); g.stroke(); g.setLineDash([]); }
    });
    Z.cams.forEach(function (c) { if (c.dead || c.off) return; cone(g, c.x, c.y, c.dir, 0.4, 104, c.sus > 0 ? 'rgba(255,90,90,' + (0.22 + c.sus / 45 * 0.25) + ')' : 'rgba(120,220,255,0.22)'); });
    // 赤外線（配電盤を落とすと消える）
    Z.lasers.forEach(function (L) {
      var x0 = Math.round(L.x0 - cx), y0 = Math.round(L.y0 - cy), x1 = Math.round(L.x1 - cx), y1 = Math.round(L.y1 - cy);
      g.fillStyle = '#4a4a5c'; g.fillRect(x0 - 2, y0 - 3, 4, 5); g.fillRect(x1 - 2, y1 - 3, 4, 5); g.fillStyle = L.dark ? '#2a2a34' : L.on ? '#ff3048' : '#6a2a34'; g.fillRect(x0 - 1, y0 - 2, 2, 2); g.fillRect(x1 - 1, y1 - 2, 2, 2);
      if (L.on || (L.warn && (t >> 2) % 2)) { g.fillStyle = L.on ? 'rgba(255,48,72,0.85)' : 'rgba(255,48,72,0.3)'; if (x0 === x1) g.fillRect(x0, y0, 1, y1 - y0); else g.fillRect(x0, y0, x1 - x0, 1); if (L.on) { g.fillStyle = 'rgba(255,48,72,0.22)'; if (x0 === x1) g.fillRect(x0 - 1, y0, 3, y1 - y0); else g.fillRect(x0, y0 - 1, x1 - x0, 3); } }
    });
    // 背後から倒せる見張り・鍵をスれる見張りの足もと
    var tg = Z.state === 'play' ? (Z.pick || Z.bs) : null;
    if (tg) { var pb = 0.45 + 0.3 * Math.sin(t * 0.25), cc = Z.pick ? '255,224,74' : '157,255,176'; g.strokeStyle = 'rgba(' + cc + ',' + pb + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(tg.x - cx, tg.y - cy, 12, 4, 0, 0, PI * 2); g.stroke(); g.fillStyle = 'rgba(' + cc + ',' + pb * 0.3 + ')'; g.fill(); }
    // 音の輪
    Z.rings.forEach(function (q) { var u = q.t / 26; g.strokeStyle = q.c; g.globalAlpha = (1 - u) * 0.6; g.lineWidth = 1; g.beginPath(); g.ellipse(q.x - cx, q.y - cy, q.r * u, q.r * u * 0.8, 0, 0, PI * 2); g.stroke(); g.globalAlpha = 1; });
    // 光のかけら
    var It = R.SPR.items;
    Z.shards.forEach(function (s, n) { if (s.got || s.x < cx - 10 || s.x > cx + W + 10 || s.y < cy - 10 || s.y > cy + H + 20) return; var bob = Math.round(Math.sin(t * 0.1 + n) * 1.5); g.fillStyle = 'rgba(0,0,0,0.22)'; g.fillRect(Math.round(s.x - cx) - 3, Math.round(s.y - cy) + 3, 6, 2); if (It && It.crystal) g.drawImage(It.crystal[(t >> 3) % 4], Math.round(s.x - cx - 4), Math.round(s.y - cy - 9 + bob), 8, 10); else { g.fillStyle = '#7af3ff'; g.fillRect(Math.round(s.x - cx) - 2, Math.round(s.y - cy) - 6 + bob, 4, 6); } });
  }
  function entities() {      // 足もとの y の順にならべる物（置き物・見張り・宝箱・標識・空き缶）
    var L = [], cx = Z.cx, cy = Z.cy, P = M.props, i, p;
    for (i = 0; i < P.length; i++) { p = P[i]; if (p.x > cx + W || p.x + p.img.width < cx || p.y > cy + H || p.by < cy) continue; L.push({ by: p.by, k: 0, o: p }); }
    Z.guards.forEach(function (e) { if (ground(e) && e.x > cx - 40 && e.x < cx + W + 40 && e.y > cy - 20 && e.y < cy + H + 60) L.push({ by: e.y, k: 1, o: e }); });
    Z.wrecks.forEach(function (w) { if (w.t >= 20 && w.x > cx - 40 && w.x < cx + W + 40 && w.y > cy - 20 && w.y < cy + H + 40) L.push({ by: w.y - 6, k: 5, o: w }); });
    Z.chests.forEach(function (c) { L.push({ by: c.y + 5, k: 2, o: c, a: ART.chest }); });
    Z.canItems.forEach(function (c) { if (!c.got) L.push({ by: c.y + 3, k: 6, o: c }); });
    L.push({ by: M.lever[1] + 6, k: 3 });
    M.signs.forEach(function (s) { L.push({ by: s[1], k: 4, o: s }); });
    L.push({ by: M.goalSign[1], k: 4, o: [M.goalSign[0], M.goalSign[1], '大浜海岸 →'] });
    L.sort(function (a, b) { return a.by - b.by; });
    return L;
  }
  function drawEnt(g, e) {
    var cx = Z.cx, cy = Z.cy, o = e.o, t = Z.t + Z.idleT;
    if (e.k === 0) { if (o.a < 1) g.globalAlpha = o.a; g.drawImage(o.img, o.x - cx, o.y - cy); g.globalAlpha = 1; }
    else if (e.k === 1) drawRobot(g, o);
    else if (e.k === 2) {
      g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(Math.round(o.x - cx) - 7, Math.round(o.y - cy) + 4, 14, 2); g.drawImage(e.a[o.open ? 1 : 0], Math.round(o.x - cx - 7), Math.round(o.y - cy - 8));
      if (!o.open && ((t + (o.x | 0)) >> 4) % 4 === 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(o.x - cx) + 4, Math.round(o.y - cy) - 10, 1, 3); g.fillRect(Math.round(o.x - cx) + 3, Math.round(o.y - cy) - 9, 3, 1); }
    }
    else if (e.k === 3) g.drawImage(ART.lever[Z.lever ? 1 : 0], Math.round(M.lever[0] - cx - 8), Math.round(M.lever[1] - cy - 10));
    else if (e.k === 4) g.drawImage(ART.sign, Math.round(o[0] - cx), Math.round(o[1] - cy - 30));
    else if (e.k === 5) drawWreck(g, o);
    else if (e.k === 6) { g.fillStyle = 'rgba(0,0,0,0.25)'; g.fillRect(Math.round(o.x - cx) - 3, Math.round(o.y - cy) + 2, 7, 2); g.drawImage(ART.canI, Math.round(o.x - cx - 3), Math.round(o.y - cy - 7), 6, 8); if (((t + (o.y | 0)) >> 4) % 5 === 0) { g.fillStyle = '#ffffff'; g.fillRect(Math.round(o.x - cx) + 2, Math.round(o.y - cy) - 9, 1, 2); } }
  }
  function darkSpr(c) {
    if (c._dk) return c._dk;
    var d = document.createElement('canvas'); d.width = c.width; d.height = c.height; var x = d.getContext('2d');
    x.drawImage(c, 0, 0); x.globalCompositeOperation = 'source-atop'; x.fillStyle = 'rgba(24,14,40,0.5)'; x.fillRect(0, 0, d.width, d.height);
    return (c._dk = d);
  }
  function drawWreck(g, w) {      // 倒れた機兵・猟犬（横になって、ときどき火花）
    var hd = w.kind === 'hound', S = R.SPR.robotS || R.SPR.robot; if (!hd && (!S || !S.hurt)) return;
    var c = darkSpr(hd ? ART.hound[0] : S.hurt.frames[0]), ox = hd ? 12 : S.ox, oy = hd ? 15 : S.oy, x = Math.round(w.x - Z.cx), y = Math.round(w.y - Z.cy), hid = hideAt(w.x, w.y);
    g.fillStyle = 'rgba(0,0,0,0.3)'; g.beginPath(); g.ellipse(x, y, hd ? 10 : 16, 4, 0, 0, PI * 2); g.fill();
    g.save(); g.globalAlpha = Math.min(1, (w.t - 20) / 15) * (hid ? 0.55 : 1); g.translate(x, y - 3);
    if (hd) { g.scale(w.face, -1); g.drawImage(c, -ox, -oy + 4); } else { g.rotate(w.face > 0 ? -PI / 2 : PI / 2); g.drawImage(c, -ox, -oy); }
    g.restore();
    if (!hid && ((Z.t + Z.idleT + (w.x | 0)) % 90) < 4) { g.fillStyle = '#ffd36a'; g.fillRect(x + ((w.x * 7) % 9) - 4, y - 8, 2, 2); }
    if (w.found) { g.fillStyle = 'rgba(255,176,64,' + (0.35 + 0.25 * Math.sin((Z.t + Z.idleT) * 0.15)) + ')'; g.fillRect(x - 1, y - 20, 2, 6); g.fillRect(x - 1, y - 12, 2, 2); }
  }
  function drawLights(h) {      // 探照灯: 光のもとから、うすい光の帯と、地面の明るい輪
    var t = Z.t + Z.idleT;
    Z.lights.forEach(function (L) {
      if (L.x < Z.cx - 80 || L.x > Z.cx + W + 80 || L.y < Z.cy - 80 || L.y > Z.cy + H + 80) return;
      var x = L.x - Z.cx, y = L.y - Z.cy, sx = L.src[0] - Z.cx, sy = L.src[1] - Z.cy, a = Math.atan2(y - sy, x - sx), px = -Math.sin(a), py = Math.cos(a), hot = L.sus > 0;
      h.fillStyle = hot ? 'rgba(255,120,120,0.1)' : 'rgba(255,250,210,0.08)'; h.beginPath(); h.moveTo(sx - px * 3, sy - py * 3); h.lineTo(x - px * L.r * 0.9, y - py * L.r * 0.7); h.lineTo(x + px * L.r * 0.9, y + py * L.r * 0.7); h.lineTo(sx + px * 3, sy + py * 3); h.closePath(); h.fill();
      h.fillStyle = hot ? 'rgba(255,110,110,0.3)' : 'rgba(255,250,200,0.24)'; h.beginPath(); h.ellipse(x, y, L.r, L.r * 0.8, 0, 0, PI * 2); h.fill();
      h.fillStyle = hot ? 'rgba(255,170,170,0.25)' : 'rgba(255,255,235,0.22)'; h.beginPath(); h.ellipse(x, y, L.r * 0.55, L.r * 0.44, 0, 0, PI * 2); h.fill();
      h.strokeStyle = 'rgba(255,250,200,' + (0.35 + 0.15 * Math.sin(t * 0.15)) + ')'; h.lineWidth = 1; h.beginPath(); h.ellipse(x, y, L.r, L.r * 0.8, 0, 0, PI * 2); h.stroke();
      h.fillStyle = '#fff8d0'; h.fillRect(Math.round(sx) - 2, Math.round(sy) - 2, 4, 4);
    });
  }
  function drawSmoke(h) {
    Z.clouds.forEach(function (c) {
      var n = 9, i, a, rr, x, y, k = Math.min(1, c.r / 36);
      for (i = 0; i < n; i++) {
        a = i / n * PI * 2 + c.t * 0.01 * (i % 2 ? 1 : -1); rr = c.r * (0.45 + 0.2 * Math.sin(c.t * 0.05 + i));
        x = c.x + Math.cos(a) * rr - Z.cx; y = c.y + Math.sin(a) * rr * 0.75 - Z.cy;
        h.fillStyle = 'rgba(' + (150 + (i % 3) * 20) + ',' + (150 + (i % 3) * 20) + ',' + (165 + (i % 3) * 20) + ',' + (0.55 * k) + ')'; h.beginPath(); h.ellipse(x, y, c.r * 0.5, c.r * 0.4, 0, 0, PI * 2); h.fill();
      }
      h.fillStyle = 'rgba(200,200,214,' + 0.6 * k + ')'; h.beginPath(); h.ellipse(c.x - Z.cx, c.y - Z.cy, c.r * 0.6, c.r * 0.48, 0, 0, PI * 2); h.fill();
    });
  }
  function draw() {
    var g = gLo, h = gHi, i, L, t = Z.t + Z.idleT;
    var sh = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    Z.cx = Math.round(Z.camX); Z.cy = Math.round(clamp(Z.camY + sh, 0, MH * T - H)) - Math.round(Z.lift || 0);
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    drawGround(g);
    L = entities(); Z.ents = L;
    for (i = 0; i < L.length; i++) drawEnt(L[i].by <= Z.y ? g : h, L[i]);
    // 上の層: 屋根より上の物（木の葉・ひさし・アーケード）。主人公が下にいると、すける
    M.over.forEach(function (o) {
      if (o.x > Z.cx + W || o.x + o.img.width < Z.cx || o.y > Z.cy + H || o.y + o.img.height < Z.cy) return;
      var r = o.r, under = r && Z.x > r[0] && Z.x < r[0] + r[2] && Z.y > r[1] && Z.y < r[1] + r[3] + 6;
      h.globalAlpha = under ? 0.4 : 1; h.drawImage(o.img, o.x - Z.cx, o.y - Z.cy); h.globalAlpha = 1;
    });
    // 配電盤の明かり（緑 = 電気が来ている / 赤の点滅 = 落ちている）
    var pw = Z.power, bx = Math.round(M.power.bx - Z.cx), by = Math.round(M.power.by - Z.cy);
    if (bx > -20 && bx < W + 20 && by > -40 && by < H + 20) { h.fillStyle = pw.t > 0 ? ((t >> 3) % 2 ? '#ff3048' : '#5a1a24') : '#5aff8a'; h.fillRect(bx - 1, by - 10, 2, 2); }
    // カメラ・ドローン・探照灯・煙・小石・空き缶・火花
    Z.cams.forEach(function (c) { if (c.dead) return; h.drawImage(ART.cam, Math.round(c.x - Z.cx - 6), Math.round(c.y - Z.cy - 8)); if (c.off) { h.fillStyle = 'rgba(10,10,20,0.55)'; h.fillRect(Math.round(c.x - Z.cx) - 6, Math.round(c.y - Z.cy) - 8, 12, 10); } else if (c.sus > 0 && (t >> 2) % 2) { h.fillStyle = '#ff3048'; h.fillRect(Math.round(c.x - Z.cx) - 1, Math.round(c.y - Z.cy) - 13, 2, 3); } });
    Z.guards.forEach(function (e) { if (e.kind === 'drone') drawDrone(h, e); });
    drawLights(h);
    drawSmoke(h);
    Z.pebbles.forEach(function (b) { var u = b.t / 22, x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * PI) * 16; h.fillStyle = '#5a5a66'; h.fillRect(Math.round(x - Z.cx) - 1, Math.round(y - Z.cy) - 1, 3, 3); h.fillStyle = '#c8c8d4'; h.fillRect(Math.round(x - Z.cx) - 1, Math.round(y - Z.cy) - 1, 1, 1); });
    Z.tins.forEach(function (b) { if (b.land) return; var u = b.t / b.T, x = b.x0 + (b.x1 - b.x0) * u, y = b.y0 + (b.y1 - b.y0) * u - Math.sin(u * PI) * 26; h.save(); h.translate(Math.round(x - Z.cx), Math.round(y - Z.cy)); h.rotate(b.t * 0.5); h.drawImage(ART.canG, -3, -2); h.restore(); });
    Z.fx.forEach(function (f) { h.fillStyle = f.c; h.fillRect(Math.round(f.x - Z.cx), Math.round(f.y - Z.cy), f.t > 10 ? 2 : 1, f.t > 10 ? 2 : 1); });
    // 頭の上のゲージ（満ちたら見つかる）・カメラのゲージ
    Z.guards.forEach(function (e) {
      if (e.dead || e.sus <= 0 || e.sus >= 100) return;
      var x = Math.round(e.x - Z.cx), y = Math.round(e.y - Z.cy) - (e.kind === 'drone' ? 48 : e.kind === 'hound' ? 26 : e.kind === 'heavy' ? 54 : 46);
      h.fillStyle = '#120a30'; h.fillRect(x - 9, y, 18, 4); h.fillStyle = e.sus >= 70 ? '#ff4a5e' : e.sus >= 40 ? '#ff8a3a' : '#ffe04a'; h.fillRect(x - 8, y + 1, Math.round(16 * e.sus / 100), 2);
    });
    Z.cams.forEach(function (c) { if (c.dead || c.off || c.sus <= 0) return; var x = Math.round(c.x - Z.cx), y = Math.round(c.y - Z.cy) - 18; h.fillStyle = '#120a30'; h.fillRect(x - 9, y, 18, 4); h.fillStyle = '#ff6a7a'; h.fillRect(x - 8, y + 1, Math.round(16 * Math.min(1, c.sus / 45)), 2); });
    // 見つかったとき: 見つけた相手から主人公への赤い線
    if ((Z.state === 'caught' || Z.state === 'lost') && Z.catcher) {
      var u2 = Math.min(1, Z.caughtT / 12);
      h.strokeStyle = 'rgba(255,60,80,' + (0.75 * u2) + ')'; h.lineWidth = 2; h.beginPath(); h.moveTo(Z.catcher.x - Z.cx, Z.catcher.y - Z.cy); h.lineTo(Z.catcher.x + (Z.x - Z.catcher.x) * u2 - Z.cx, Z.catcher.y + (Z.y - 14 - Z.catcher.y) * u2 - Z.cy); h.stroke();
      h.strokeStyle = 'rgba(255,255,255,' + (0.6 * u2) + ')'; h.lineWidth = 1; h.stroke();
    }
  }
  // 細かい層: 紅と蒼（2 倍の細かさのコマを 0.5 倍で）・ほのか・標識の文字・斬撃の弧
  function heroFrame(who) {
    var S = R.SPR[who], t = Z.t + Z.idleT, u, grp, L;
    if (Z.state === 'caught' || Z.state === 'lost') return R.frame(who, 'hurt', 0);
    if (Z.spT > 0) { u = 1 - Z.spT / Z.spN; return who === 'kurenai' ? R.frame(who, S.spin ? 'spin' : 'atk', (u * 9 | 0) % 3) : R.frame(who, S.flash ? 'flash' : 'atk', Math.min(2, u * 3 | 0)); }
    if (Z.atk > 0) { u = 1 - Z.atk / Z.atkLen; grp = Z.atkN === 2 && S.combo ? 'combo' : 'atk'; L = S[grp].length; return R.frame(who, grp, Math.min(L - 1, u * L | 0)); }
    if (Z.dashT > 0) return R.frame(who, 'dash', (t >> 2) % 3);
    if (Z.moving) return R.frame(who, 'run', ((Z.walkA / (Z.sneak ? 9 : 5)) | 0) % 4);
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  function drawHon(F) {
    var hn = Z.hon, D = window.REBELL_HONOKA; if (!honImg || !D || !D.frames || hn.mode === 'gone' || !honImg.complete) return;
    var Fr = D.frames, t = Z.t + Z.idleT, f = hn.mode === 'leave' || (hn.mode === 'arrive' && hn.x > M.honokaEnd[0]) ? Fr.walk[(t >> 3) % Fr.walk.length] : hn.mode === 'arrive' && hn.t - (hn.at || 0) < 70 ? Fr.wave[(t >> 3) % Fr.wave.length] : Fr.idle[(t >> 5) % Fr.idle.length];
    F.save(); F.globalAlpha = hn.mode === 'leave' ? clamp((110 - hn.t) / 40, 0, 1) : 1;
    F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(hn.x - Z.cx, hn.y - Z.cy, 8, 2.5, 0, 0, PI * 2); F.fill();
    F.translate(hn.x - Z.cx, hn.y - Z.cy); F.scale(hn.face * 0.5, 0.5); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
  }
  function drawHero(F, SCALE) {
    var p = G.pl, who = p.who, X = Z.x - Z.cx, Y = Z.y - Z.cy, t = Z.t + Z.idleT, honFirst = Z.hon.y <= Z.y;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    if (honFirst) drawHon(F);
    if (Z.state === 'ready' && R.SPR[other(who)]) {      // 始まる前の会話のあいだは、二人ならんで立つ
      F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(X - 16, Y + 2, 8, 2.5, 0, 0, PI * 2); F.fill();
      R.drawFrame(F, R.frame(other(who), 'idle', ((t >> 4) + 2) % 4), X - 16, Y + 2, 0.5, 1);
    }
    F.fillStyle = 'rgba(0,0,0,0.28)'; F.beginPath(); F.ellipse(X, Y, 8, 2.5, 0, 0, PI * 2); F.fill();
    if (Z.dashT > 0 || (Z.spT > 0 && who === 'aoi')) { F.globalAlpha = 0.3; R.drawFrame(F, heroFrame(who), X - Z.dvx * 9 * (Z.dashT > 0 ? 1 : 0) - (Z.spT > 0 ? Z.ax * 12 : 0), Y - Z.dvy * 9 * (Z.dashT > 0 ? 1 : 0) - (Z.spT > 0 ? Z.ay * 12 : 0), 0.5, Z.face, COL[who]); }
    F.globalAlpha = Z.hidden ? 0.6 : Z.sneak ? 0.85 : 1;
    var caughtNow = Z.state === 'caught' && Z.caughtT < 24 && (Z.caughtT >> 2) % 2;
    R.drawFrame(F, heroFrame(who), X, Y, 0.5, Z.face, Z.swT > 12 || caughtNow ? '#ffffff' : null);
    F.globalAlpha = 1;
    if (Z.atk > 0 || (Z.spT > 0 && who === 'kurenai')) {      // 斬撃の弧（向いている 8 方向へ）
      var u = Z.spT > 0 ? 1 - Z.spT / Z.spN : 1 - Z.atk / Z.atkLen, a = Math.atan2(Z.ay, Z.ax), rr = Z.spT > 0 ? 30 : who === 'kurenai' ? 24 : 21, sw = Z.atkN === 1 ? -1 : 1;
      F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = Z.atkN === 2 || Z.spT > 0 ? 3 : 2; F.beginPath();
      if (Z.spT > 0) F.arc(X, Y - 10, rr, u * 12, u * 12 + 4.2);
      else F.arc(X, Y - 10, rr, a - sw * (1.2 - u * 2.2), a + sw * (0.2 + u * 1.0), sw < 0);
      F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1; F.stroke(); F.globalAlpha = 1;
    }
    if (!honFirst) drawHon(F);
    F.restore();
  }
  function drawTexts(F, SCALE) {      // 世界の中の文字（標識・浮かぶ文字・見張りの「？」「！」）
    var U = R.UI, k = SCALE / 4;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    M.signs.concat([[M.goalSign[0], M.goalSign[1], '大浜海岸→']]).forEach(function (s) {
      var x = (s[0] - Z.cx + 22) * 4, y = (s[1] - Z.cy - 16) * 4; if (x < -200 || x > 2120 || y < -100 || y > 1180) return;
      U.T(F, s[2], x, y, s[2].length > 4 ? 30 : 38, '#f4f0e0', 'center', U.MIN || U.font, '#12281c', 5);
    });
    Z.guards.forEach(function (e) { if (e.dead || e.markT <= 0 || !e.mark) return; var x = (e.x - Z.cx) * 4, y = (e.y - Z.cy - (e.kind === 'drone' ? 52 : e.kind === 'hound' ? 30 : e.kind === 'heavy' ? 58 : 50)) * 4; F.globalAlpha = Math.min(1, e.markT / 10); U.T(F, e.mark.s, x, y, e.mark.s === '！' ? 76 : 60, e.mark.c, 'center', U.font, '#120a30', 8); F.globalAlpha = 1; });
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, (q.x - Z.cx) * 4, (q.y - Z.cy) * 4, q.big ? 44 : 32, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
    Z.guards.forEach(function (e) {      // 見張りのひとりごと
      if (e.dead || !e.vo) return; var x = (e.x - Z.cx) * 4, y = (e.y - Z.cy - (e.kind === 'hound' ? 40 : e.kind === 'heavy' ? 70 : 62)) * 4; if (x < -300 || x > 2220 || y < -60 || y > 1140) return;
      F.globalAlpha = Math.min(1, e.vo.t / 15, (120 - e.vo.t) / 8 + 0.2); U.T(F, e.vo.s, x, y, 26, e.sus >= 100 ? '#ffb0b8' : e.st === 'suspect' || e.st === 'look' ? '#ffe8a0' : '#e8f0ff', 'center', U.font, '#120a30', 5); F.globalAlpha = 1;
    });
    if (Z.state === 'play') {
      var hy = (Z.y - Z.cy - 42) * 4, hx = (Z.x - Z.cx) * 4;
      if (Z.pick) U.T(F, 'J：鍵をスる', (Z.pick.x - Z.cx) * 4, (Z.pick.y - Z.cy - 64) * 4, 30, '#ffe04a', 'center', U.font, '#120a30', 5);
      else if (Z.bs) U.T(F, 'J：背後から一撃', (Z.bs.x - Z.cx) * 4, (Z.bs.y - Z.cy - (Z.bs.kind === 'hound' ? 36 : 54)) * 4, 28, '#9dffb0', 'center', U.font, '#120a30', 5);
      if (Z.nearPow) U.T(F, 'J：配電盤を落とす', (M.power.bx - Z.cx) * 4, (M.power.by - Z.cy - 22) * 4, 28, '#7af3ff', 'center', U.font, '#120a30', 5);
      if (Z.drag) U.T(F, '引きずっている（Space をはなすと置く）', hx, hy - 34, 24, '#ffe8a0', 'center', U.font, '#120a30', 5);
      else if (Z.nw && !Z.bs && Z.sneak) U.T(F, 'J：残骸を引きずる', hx, hy - 34, 24, '#ffe8a0', 'center', U.font, '#120a30', 5);
      if (Z.hidden) U.T(F, 'かくれている', hx, hy, 28, '#9dffb0', 'center', U.font, '#120a30', 5);
      else if (inSmoke(Z.x, Z.y)) U.T(F, '煙の中', hx, hy, 28, '#d8d8e4', 'center', U.font, '#120a30', 5);
    }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  var KEYS = [['移動', '← → ↑ ↓'], ['忍び足（足音が小さい）', 'Space 長押し'], ['背後から一撃 / スる / 配電盤', 'J'], ['ダッシュ（音が大きい）', 'L / Shift'], ['小石 / 壁ぎわでノック', 'U'], ['残骸を引きずる', 'Space + J'], ['煙玉 / 空き缶', '1 / 2'], ['特技（SP 30）', 'K'], ['交代', 'Q']];
  var TRAIT = { kurenai: '投げる力が強い・運ぶのが速い', aoi: '足音が小さい・忍び足が速い' };
  function mmss(f) { var s = f / 60; return Math.floor(s / 60) + ':' + ('0' + Math.floor(s % 60)).slice(-2); }
  function drawHud(g2) {
    var U = R.UI, p = G.pl, blink = (G.t >> 4) % 2, caughtNow = Z.state === 'caught' || Z.state === 'lost';
    if (G.state === 'talk' || Z.state === 'lost') return;      // ゲームオーバーの画面の下には出さない
    // 左上: 二人（とくい）と SP、持っている道具
    g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(20, 20, 600, 200); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(20, 20, 600, 200);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var c = p.chars[k], y = 34 + n * 76, on = p.who === k;
      g2.globalAlpha = on ? 1 : 0.55;
      if (U.drawFace) { U.drawFace(g2, k, 'normal', 'hud', 32, y, 96, 64); }
      U.T(g2, NM[k], 144, y + 30, 30, COL[k], 'left', U.MIN || U.font, '#120a30', 5);
      U.T(g2, TRAIT[k], 200, y + 28, 22, on ? '#ffffff' : '#c8c0f0', 'left', U.font, '#120a30', 4);
      bar(g2, 200, y + 42, 300, 12, c.sp / c.maxsp, '#37a6ff', '#7af3ff');
      if (on && c.sp >= 30) U.T(g2, '[K]', 520, y + 56, 22, '#7af3ff', 'left', U.font, '#120a30', 4);
      g2.globalAlpha = 1;
    });
    g2.imageSmoothingEnabled = false;
    g2.drawImage(ART.smokeI, 34, 182, 32, 32); U.T(g2, '×' + Z.smoke, 72, 210, 26, Z.smoke ? '#ffffff' : '#8a84a8', 'left', U.font, '#120a30', 5); U.T(g2, '[1]', 112, 210, 18, '#c8c0f0', 'left', U.font, '#120a30', 4);
    g2.drawImage(ART.canI, 160, 182, 24, 32); U.T(g2, '×' + Z.cans, 190, 210, 26, Z.cans ? '#ffffff' : '#8a84a8', 'left', U.font, '#120a30', 5); U.T(g2, '[2]', 230, 210, 18, '#c8c0f0', 'left', U.font, '#120a30', 4);
    if (Z.key) { g2.drawImage(ART.key, 280, 190, 48, 28); U.T(g2, '市場の鍵', 336, 210, 24, '#ffe04a', 'left', U.font, '#120a30', 4); }
    U.T(g2, 'Lv.' + (p.lv || 1), 600, 210, 24, '#ffffff', 'right', U.font, '#120a30', 5);
    // 上のまん中: 見つかり具合と、いまの目的
    var maxS = 0; Z.guards.forEach(function (e) { if (!e.dead && e.sus > maxS) maxS = e.sus; }); Z.cams.forEach(function (c) { if (c.sus * 100 / 45 > maxS) maxS = c.sus * 100 / 45; }); Z.lights.forEach(function (L) { if (L.sus * 100 / 45 > maxS) maxS = L.sus * 100 / 45; });
    var colS = caughtNow ? '#ff4a5e' : Z.caution > 0 ? '#ffb040' : maxS >= 40 ? '#ffe04a' : '#9dffb0';
    g2.fillStyle = caughtNow && blink ? 'rgba(90,10,30,0.8)' : 'rgba(18,10,48,0.68)'; g2.fillRect(690, 20, 540, 104); g2.strokeStyle = colS; g2.lineWidth = 3; g2.strokeRect(690, 20, 540, 104);
    U.T(g2, caughtNow ? '見つかった！' : Z.caution > 0 ? 'CAUTION ― 警戒中' : maxS >= 40 ? '？ 怪しまれている' : Z.hidden ? '物陰にかくれている' : '潜入中', 960, 64, 36, colS, 'center', U.font, '#120a30', 6);
    if (!caughtNow && Z.caution > 0) bar(g2, 720, 82, 480, 10, Z.caution / CAUTION_T, colS, '#ffffff');
    else if (!caughtNow && maxS > 0) bar(g2, 720, 82, 480, 10, maxS / 100, maxS >= 70 ? '#ff4a5e' : '#ffe04a', '#ff8a3a');
    U.T(g2, Z.power.t > 0 ? '商店街の電気が落ちている ' + Math.ceil(Z.power.t / 60) + ' 秒' : (Z.zone || '') + '　見つかったら ゲームオーバー', 960, 116, 22, Z.power.t > 0 ? '#7af3ff' : '#ffe8a0', 'center', U.font, '#120a30', 4);
    g2.fillStyle = 'rgba(18,10,48,0.6)'; g2.fillRect(620, 132, 680, 44); U.T(g2, '目的: ' + objective(), 960, 164, 26, '#ffffff', 'center', U.font, '#120a30', 5);
    if (Z.radioMsg) { var ra = Math.min(1, Z.radioMsg.t / 20); g2.globalAlpha = ra; g2.fillStyle = 'rgba(40,10,24,0.78)'; g2.fillRect(560, 184, 800, 44); U.T(g2, Z.radioMsg.s, 960, 216, 26, '#ffb0b8', 'center', U.font, '#120a30', 5); g2.globalAlpha = 1; }
    // 右上: 時間・やり直し・SILENT・かけら
    g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(1500, 20, 400, 150); g2.strokeStyle = '#ffe8a0'; g2.lineWidth = 3; g2.strokeRect(1500, 20, 400, 150);
    U.T(g2, 'TIME', 1520, 62, 24, '#ffe8a0', 'left', U.SERIF || U.font, '#120a30', 5); U.T(g2, mmss((G.stg && G.stg.time) || 0), 1880, 66, 38, '#ffffff', 'right', U.font, '#120a30', 6);
    var rt = (G.stg && G.stg.retry) || 0;
    U.T(g2, 'やり直し ' + rt + ' 回', 1520, 110, 26, rt ? '#ff9aa8' : '#9dffb0', 'left', U.font, '#120a30', 5); U.T(g2, 'SILENT ' + Z.silent, 1880, 110, 26, '#9dffb0', 'right', U.font, '#120a30', 5);
    U.T(g2, '光のかけら ' + Z.got + ' / ' + Z.shards.length, 1880, 152, 24, '#7af3ff', 'right', U.font, '#120a30', 5);
    // 右下: 小さい地図（見張りの色: 機兵 = だいだい・重装 = 赤・猟犬 = 黄・ドローン = 桃。黄色の四角 = 目的）
    var mx = 1606, my = 186, mk = 3;
    g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(mx - 6, my - 6, MW * mk + 12, MH * mk + 12); g2.globalAlpha = 0.9; g2.drawImage(M.mini, mx, my, MW * mk, MH * mk); g2.globalAlpha = 1;
    if (Z.power.t > 0) { var A = Z.power.area; g2.fillStyle = 'rgba(0,10,40,0.45)'; g2.fillRect(mx + A[0] * mk, my + A[1] * mk, (A[2] - A[0] + 1) * mk, (A[3] - A[1] + 1) * mk); }
    Z.gates.forEach(function (gt) { if (gt.open < 1) { g2.fillStyle = '#ffd36a'; g2.fillRect(mx + gt.x * mk, my + gt.y * mk, gt.w * mk, gt.h * mk); } });
    Z.lights.forEach(function (L) { g2.fillStyle = 'rgba(255,250,200,0.55)'; g2.beginPath(); g2.ellipse(mx + L.x / T * mk, my + L.y / T * mk, L.r / T * mk, L.r / T * mk * 0.8, 0, 0, PI * 2); g2.fill(); });
    Z.guards.forEach(function (e) { if (e.dead) return; g2.fillStyle = e.kind === 'drone' ? '#ffb0ff' : e.kind === 'heavy' ? '#ff4a4a' : e.kind === 'hound' ? '#ffe04a' : '#ff9a3a'; g2.fillRect(mx + e.x / T * mk - 3, my + e.y / T * mk - 3, 6, 6); });
    Z.wrecks.forEach(function (w) { if (w.found) { g2.fillStyle = '#ffb040'; g2.fillRect(mx + w.x / T * mk - 2, my + w.y / T * mk - 2, 4, 4); } });
    var kg = !Z.key && keyGuard(), tg = kg ? [kg.x, kg.y] : Z.gates[0].open <= 0 && !Z.gates[0].opening ? [48.5 * T, 32.5 * T] : !Z.lever ? M.lever : [M.goalX, 4.5 * T];
    if (blink) { g2.strokeStyle = '#ffe04a'; g2.lineWidth = 3; g2.strokeRect(mx + tg[0] / T * mk - 8, my + tg[1] / T * mk - 8, 16, 16); }
    g2.fillStyle = '#ffffff'; g2.fillRect(mx + Z.x / T * mk - 5, my + Z.y / T * mk - 5, 10, 10); g2.fillStyle = COL[p.who]; g2.fillRect(mx + Z.x / T * mk - 3, my + Z.y / T * mk - 3, 6, 6);
    g2.strokeStyle = 'rgba(255,255,255,0.7)'; g2.lineWidth = 2; g2.strokeRect(mx + Z.cx / T * mk, my + Z.cy / T * mk, W / T * mk, H / T * mk);
    // 題
    if (Z.banner) {
      var B2 = Z.banner, u = 1 - B2.t / B2.T, a = Math.min(1, B2.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.6)'; g2.fillRect(0, 300, 1920, 120); g2.fillStyle = B2.c; g2.fillRect(0, 300, 1920, 4); g2.fillRect(0, 416, 1920, 4);
      U.T(g2, B2.s, 960 + sl, 386, 78, B2.c, 'center', U.MIN || U.font, '#120a30', 10); g2.globalAlpha = 1;
    }
    // 見つかった理由（見つかった直後）
    if (Z.state === 'caught' && Z.why) {      // 下のほうに大きく（見つけた相手の「！」に重ならないように）
      var w2 = WHY[Z.why] || WHY.guard, ca = Math.min(1, Z.caughtT / 10), sc = 1 + Math.max(0, 1 - Z.caughtT / 8) * 0.4;
      g2.globalAlpha = ca; g2.fillStyle = 'rgba(40,4,16,0.72)'; g2.fillRect(0, 760, 1920, 150); g2.fillStyle = '#ff4a5e'; g2.fillRect(0, 760, 1920, 4); g2.fillRect(0, 906, 1920, 4);
      U.T(g2, '見つかった！', 960, 840, Math.round(76 * sc), '#ff5a6a', 'center', U.MIN || U.font, '#2a0818', 10);
      if (Z.caughtT > 20) U.T(g2, w2[0], 960, 892, 34, '#ffd0d8', 'center', U.font, '#120a30', 6);
      g2.globalAlpha = 1;
    }
    // ひとこと
    if (Z.speech) {
      var S = Z.speech;
      g2.fillStyle = 'rgba(18,10,48,0.82)'; g2.fillRect(440, 880, 1040, 120); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(440, 880, 1040, 120);
      U.T(g2, NM[S.who] || '', 468, 924, 32, COL[S.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, S.text, 468, 976, 30, '#ffffff', 'left', U.font, '#120a30', 5);
    }
    // 操作の説明（始めのうちと、ポーズのあいだ）
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.5)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 640, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 640, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if ((Z.state === 'play' && Z.t < 720 && !ckpt) || Z.paused) {
      g2.fillStyle = 'rgba(18,10,48,0.8)'; g2.fillRect(1300, 380, 600, 470); g2.strokeStyle = '#7af3ff'; g2.lineWidth = 3; g2.strokeRect(1300, 380, 600, 470);
      U.T(g2, '見つかったら ゲームオーバー', 1600, 424, 30, '#ff8a9a', 'center', U.font, '#120a30', 5);
      KEYS.forEach(function (k, n) { U.T(g2, k[0], 1320, 474 + n * 40, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k[1], 1700, 474 + n * 40, 24, '#7af3ff', 'left', U.font, '#120a30', 4); });
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
    if (caughtNow || Z.caution > 0) { var va = caughtNow ? 0.3 + 0.12 * Math.sin(G.t * 0.3) : 0.1 + 0.06 * Math.sin(G.t * 0.12), vc = caughtNow ? '255,40,70' : '255,160,40'; g2.fillStyle = 'rgba(' + vc + ',' + va + ')'; g2.fillRect(0, 0, 1920, 10); g2.fillRect(0, 1070, 1920, 10); g2.fillRect(0, 0, 10, 1080); g2.fillRect(1910, 0, 10, 1080); }
  }
  // ゲームオーバーの画面（60_hud.js の R.drawGameOver）の下に出す、見つかった理由とヒント。a = 画面の濃さ
  function overInfo(g2, a) {
    var U = R.UI; if (!Z || !Z.why) return; var w = WHY[Z.why] || WHY.guard, tips = w[1].split('。').filter(function (s) { return s; });
    g2.globalAlpha = a; g2.fillStyle = 'rgba(10,4,24,0.85)'; g2.fillRect(460, 800, 1000, 70 + tips.length * 46); g2.strokeStyle = '#ff6a7a'; g2.lineWidth = 3; g2.strokeRect(460, 800, 1000, 70 + tips.length * 46);
    U.T(g2, w[0], 960, 852, 36, '#ff8a9a', 'center', U.font, '#120a30', 6);
    tips.forEach(function (s, n) { U.T(g2, (n ? '' : 'ヒント: ') + s + '。', 960, 904 + n * 46, 28, '#ffe8a0', 'center', U.font, '#120a30', 5); });
    g2.globalAlpha = 1;
  }
  // 見つかる危なさ（確認用のボット）: (x, y) に立ったとき、だれかに見えるか（0〜1）
  function risk(x, y, hid, snk) {
    var r = 0, i, g, c, L;
    for (i = 0; i < Z.guards.length; i++) { g = Z.guards[i]; if (!g.dead) r = Math.max(r, see(g, x, y, hid, snk)); }
    for (i = 0; i < Z.cams.length; i++) { c = Z.cams[i]; if (c.dead || c.off || hid) continue; var dx = x - c.x, dy = y - c.y; if (Math.hypot(dx, dy) < 104 && Math.abs(angDiff(Math.atan2(dy, dx), c.dir)) < 0.4 && !inSmoke(x, y) && los(c.x, c.y, x, y)) r = Math.max(r, 1); }
    for (i = 0; i < Z.lights.length; i++) { L = Z.lights[i]; if (hid) continue; var ex = (x - L.x) / L.r, ey = (y - L.y) / (L.r * 0.8); if (ex * ex + ey * ey < 1 && !inSmoke(x, y)) r = Math.max(r, 1); }
    return r;
  }

  // ================================================================ 入口
  R.TopDown = {
    ckText: 'ENTER でチェックポイントから再開',      // ゲームオーバーの画面の案内（60_hud.js）
    overInfo: function (g, a) { overInfo(g, a); },      // ゲームオーバーの画面の下に出す、見つかった理由とヒント（60_hud.js の R.drawGameOver が呼ぶ）
    pad: true,      // タッチでは、十字のボタン（▲ つき）と攻撃などのボタンを出す（90_main.js・template.html の #touch.top）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'top'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!M) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); Z.zone = zoneName();
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'play'; stageBgm();
        if (Z.hon.mode === 'stand') { Z.hon.mode = 'leave'; Z.hon.t = 0; }
        banner(fromCk && ckpt ? 'チェックポイントから' : '見つかったら、そこで終わり', fromCk && ckpt ? '#ffe8a0' : '#ff8a9a', 130);
        if (!fromCk) say('aoi', '見張りの目をくぐって、町を抜けよう。頭の上のゲージが満ちたら、見つかっちゃう。', 170, true);
        else if (ckpt && !Z.key) say('aoi', '市場の番の鍵は、うしろから J でスれるよ。', 110, true);
      };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && Z.state === 'play') { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) return;
      step();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () {
      if (!Z) return; Z.idleT++; updFx();
      var hn = Z.hon, tk = G.talk, i, sp = false;
      if (hn.mode === 'leave') { hn.t++; hn.x += 1.1; if (hn.t > 110) hn.mode = 'gone'; }
      // ゴールのあとの会話: ほのかは、自分の最初の台詞から、右から歩いてくる（近道のはずが遅れて着く。65_talk.js の naze_end）
      if (hn.mode !== 'arrive' && Z.state === 'goal' && tk && tk.key === 'naze_end' && tk.lines) {
        for (i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].who === 'honoka') sp = true;
        if (sp) { hn.mode = 'arrive'; hn.t = 0; hn.x = MW * T + 14; hn.y = M.honokaEnd[1]; hn.face = -1; }
      }
      if (Z.state === 'goal' && tk && tk.key === 'naze_end') Z.lift = (Z.lift || 0) + (80 - (Z.lift || 0)) * 0.08;      // ゴールはマップの上の端。話者の帯に隠れないよう、会話のあいだ画面を下げる
      if (hn.mode === 'arrive') { hn.t++; if (hn.x > M.honokaEnd[0]) { hn.x -= 0.9; hn.at = hn.t; } }
    },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      drawHero(F, SCALE);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    // クリアの評価: 時間・やり直し・あやしまれた回数・倒した数（0 体 = GHOST）
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, sn = Z ? Z.susN : 0, kl = Z ? Z.kills : 0;
      var tp = sec <= 360 ? 3 : sec <= 480 ? 2 : sec <= 660 ? 1 : 0, rp = retry === 0 ? 3 : retry <= 2 ? 2 : retry <= 5 ? 1 : 0, sp = sn <= 2 ? 3 : sn <= 5 ? 2 : sn <= 10 ? 1 : 0, kp = kl === 0 ? 3 : kl <= 3 ? 2 : kl <= 8 ? 1 : 0;
      var total = tp + rp + sp + kp;
      return { rows: [['TIME', mmss(s.time || 0), tp], ['やり直し', retry + ' 回', rp], ['あやしまれた', sn + ' 回', sp], ['倒した', kl ? kl + ' 体' : '0 体（GHOST）', kp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, x: Math.round(Z.x), y: Math.round(Z.y), who: G.pl.who, caution: Z.caution, found: Z.found, why: Z.why, susN: Z.susN, kills: Z.kills, silent: Z.silent, got: Z.got, key: Z.key, lever: Z.lever, ckpt: ckpt, hidden: Z.hidden, smoke: Z.smoke, cans: Z.cans, power: Z.power.t, guards: Z.guards.filter(function (g) { return !g.dead; }).length, zone: Z.zone } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, blind: false, z: function () { return Z; }, map: function () { if (!M) build(); return M; }, field: function (buf, ti) { field(buf, ti, -1); }, tp: function (x, y) { if (Z) { Z.x = x; Z.y = y; Z.camX = clamp(x - W / 2, 0, MW * T - W); Z.camY = clamp(y - H / 2, 0, MH * T - H); } },
      see: function (g, x, y, hid, snk) { return see(g, x, y, hid, snk); }, risk: function (x, y, hid, snk) { return risk(x, y, hid, snk); }, los: function (a, b, c, d) { return los(a, b, c, d); }, inSmoke: function (x, y) { return inSmoke(x, y); }, hideAt: function (x, y) { return hideAt(x, y); },
      caught: function (why) { if (Z) caught(Z.guards[0], why || 'guard'); } }
  };
})();
