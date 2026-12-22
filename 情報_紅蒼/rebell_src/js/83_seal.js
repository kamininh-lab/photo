// 第4章 第3話「与論城跡　魔物の源泉を封じよ」: マインスイーパー型のパズル（2026-12-12）。R.Seal（S.shooter === 'seal'）。
//   ユーザーの依頼（原文）:「与論ステージの次のステージを作成してほしい。内容は、パズルゲームのようなもので、マインスイーパーである。
//     主人公たちが移動し、魔物の源泉である場所をマインスイーパーと同じように封鎖していくゲームである。
//     新たな登場人物として、この双子の中橋姉妹が、主人公のサポートをする。」
//   ユーザーの答え（2026-12-12）: 場所 = 第3話 与論城跡 ／ ハイビスカスの子は、この話には出さない ／ 姉妹は玉龍学園の同級生 ／
//     助け方 = 回数つきの技を 2 つ（ひまりの撮影 = マスを写して、源泉かどうかを安全に知る。レオナの結界 = 源泉を踏んでも 1 回だけ防ぐ）／
//     まちがえたら、その面をやり直し（新しい並びで）／ 5 面でじっくり ／ 最後は「源泉の主」とパズルで決着 ／ 魔物は少しだけうろつく。
//   ここから下の細部（盤の大きさ・源泉の数・岩・魔物の動き・主の技・会話・絵）は、私（Claude）の解釈。
//
//   決まり:
//     ・盤は、閉じた石だたみのマス。紅と蒼は、開いたマスの上だけを歩く（閉じたマスへは入れない = うっかり踏まない）。
//     ・開いたマスの数字 = まわり 8 マスにある源泉の数。J で目の前のマスを開ける。源泉を開けると「あふれて」、その面を新しい並びでやり直し。
//     ・K で札（源泉のしるし）。Space で、立っているマスのまわりをまとめて開ける（札の数が数字と同じときだけ）。
//     ・安全なマスを全部開けると、源泉がまとめて封じられて、次の面へ。5 面めは「源泉の主」がじゃまをする（爪・霧・魔物を呼ぶ）。
//     ・盤は「数字の手筋だけで解ける」ものを選んで作る（solveLeft）。どうしても迷ったら、ひまりの撮影（U）。
//     ・紅 = 魔物を一撃。蒼 = 歩くのが速い（魔物は 2 回）。
//   2026-12-15（ユーザー指定）: 「隅っこに地雷があるとクリアできなくなる」→ ななめに向かないと開けられないマス（隅や端が源泉でふさがれた形）があり、
//     タッチの十字ではななめが出せなかった。直しは 2 つ（ユーザーの答え）:
//     ① 盤は、ななめを使わなくても（上下左右に歩く・開けるだけで）解ける並びだけにする（solveLeft）。
//     ② マウスと指で、マスを直接さして動かせる。さしたマスのとなりまで自動で歩いてから、開ける・札を貼る（歩く決まりと魔物とのかけひきは残す）。
//        マウス: 左クリック = 開ける（魔物なら斬る）／ 右クリック = 札 ／ Shift + クリック（または中ボタン）= 撮影。指: タップ = 開ける ／ 長押し = 札。
//        開いたマスをさす = そこへ歩く。立っているマスをさす = まわりをまとめて開ける。つづけてさすと、順番に片づける（8 つまで）。キーを押すと、注文は取り消し。
//        「撮影の出し方」「立っているマスでまとめ開け」「順番待ち」は、私（Claude）の解釈。
//   絵: 盤と背景は 480x270 の 2 枚（下の層・上の層）。紅と蒼・姉妹・咲は細かい層（紅と蒼は HS 倍。姉妹と咲は、紅と蒼と同じ背丈になる倍率 = nsc）。姉妹の絵は 09_nakahashi_art.js（tools/make_nakahashi.py）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, CS = 20, BCX = 240, BCY = 140, HS = 0.38, NY = 204;      // HS = 紅と蒼の大きさ（上のマスの数字を隠しにくいように、少し小さく）。NY = 姉妹と咲の立つ高さ（会話の枠に隠れない、盤の横）
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', himari: '#ff9ac8', leona: '#9aa8ff' };
  var NM = { kurenai: '紅', aoi: '蒼', saki: '大倉', himari: 'ひまり', leona: 'レオナ' };
  var NUMC = ['', '#6ad0ff', '#7af09a', '#ff7a9a', '#c89aff', '#ffb46a', '#6af0e0', '#ffffff', '#b0b0c0'];
  var DIG = [null,
    ['00100', '01100', '00100', '00100', '00100', '00100', '01110'], ['01110', '10001', '00001', '00110', '01000', '10000', '11111'],
    ['11110', '00001', '00001', '01110', '00001', '00001', '11110'], ['00010', '00110', '01010', '10010', '11111', '00010', '00010'],
    ['11111', '10000', '11110', '00001', '00001', '10001', '01110'], ['00110', '01000', '10000', '11110', '10001', '10001', '01110'],
    ['11111', '00001', '00010', '00100', '01000', '01000', '01000'], ['01110', '10001', '10001', '01110', '10001', '10001', '01110']];
  // 5 つの面。cap = 同時にうろつく魔物の数、gap = 湧く間隔（コマ）、photo・barrier = その面の始めに持っている回数
  //   魔物は「少しだけうろつく」（ユーザーの答え）: 2・3 面めは 30 秒前後に 1 体、4・5 面めは 25 秒前後に 1 体（確認用のボットで数えて、始めの案から減らした）
  var LV = [
    { name: '登り口の石段', w: 8, h: 6, mines: 6, rocks: 0, cap: 0, gap: 0, photo: 2, barrier: 1 },
    { name: '石垣の坂', w: 10, h: 7, mines: 11, rocks: 3, cap: 1, gap: 2100, photo: 2, barrier: 1 },
    { name: '石垣の広場', w: 12, h: 8, mines: 17, rocks: 4, cap: 1, gap: 1700, photo: 2, barrier: 1 },
    { name: '二つの社の庭', w: 13, h: 9, mines: 21, rocks: 3, cap: 2, gap: 1500, photo: 3, barrier: 1, holes: [[3, 3, 2, 2], [8, 3, 2, 2]] },
    { name: '城の頂', w: 14, h: 9, mines: 24, rocks: 2, cap: 2, gap: 1600, photo: 3, barrier: 2, holes: [[5, 0, 4, 2]], boss: true }
  ];
  var ST = { kurenai: { step: 8, dmg: 2 }, aoi: { step: 6, dmg: 1 } };
  var FOG_MAX = 12;
  var Z = null, ckpt = 0, keep = null, seedN = null, rng = Math.random;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, cvBg = null, gBg = null, himImg = null, leoImg = null, sakiImg = null, ICON = {};

  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function mk(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = rng() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
  function cheb(i, x, y, w) { return Math.max(Math.abs(i % w - x), Math.abs((i / w | 0) - y)); }

  // ================================================================ 盤を作る
  function rawBoard(L) {
    var w = L.w, h = L.h, n = w * h, i, j, x, y, dx, dy, d, X, Y, a, c;
    var b = { w: w, h: h, n: n, hole: new Uint8Array(n), rock: new Uint8Array(n), mine: new Uint8Array(n), num: new Uint8Array(n), st: new Uint8Array(n), rt: new Int32Array(n), nb: [], o4: [], sx: w >> 1, sy: h - 1, total: 0, safe: 0, seed: rng() * 9999 | 0 };
    (L.holes || []).forEach(function (q) { for (y = q[1]; y < q[1] + q[3]; y++) for (x = q[0]; x < q[0] + q[2]; x++) b.hole[y * w + x] = 1; });
    var far = [], near = [];      // 始まりのマスとまわり 8 マスには、源泉も岩も置かない。岩は、さらに 1 マスはなす
    for (i = 0; i < n; i++) { if (b.hole[i]) continue; d = cheb(i, b.sx, b.sy, w); if (d > 2) far.push(i); else if (d > 1) near.push(i); }
    shuffle(far);
    for (i = 0; i < L.rocks && far.length; i++) b.rock[far.pop()] = 1;
    var pool = shuffle(far.concat(near));
    for (i = 0; i < L.mines && pool.length; i++) { b.mine[pool.pop()] = 1; b.total++; }
    for (i = 0; i < n; i++) {
      a = [];
      if (!b.hole[i] && !b.rock[i]) {
        x = i % w; y = i / w | 0;
        for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { if (!dx && !dy) continue; X = x + dx; Y = y + dy; if (X < 0 || Y < 0 || X >= w || Y >= h) continue; j = Y * w + X; if (!b.hole[j] && !b.rock[j]) a.push(j); }
        if (!b.mine[i]) b.safe++;
      }
      b.nb.push(a); b.o4.push(a.filter(function (q) { return q % w === i % w || (q / w | 0) === (i / w | 0); }));      // o4 = 上下左右のとなりだけ
    }
    for (i = 0; i < n; i++) { c = 0; for (j = 0; j < b.nb[i].length; j++) c += b.mine[b.nb[i][j]]; b.num[i] = c; }
    return b;
  }
  // 数字の手筋だけで、どこまで開けられるか（残った安全なマスの数を返す。0 = 当てずっぽうなしで解ける）
  //   使う手筋: ① 数字 = まわりの残りの数 → 全部源泉 ／ 数字ぶんの源泉が分かった → 残りは安全
  //            ② となりあう 2 つの数字の差（B の数 − A の数 = B だけにあるマスの数 → そこは全部源泉、A だけにあるマスは安全）
  //            ③ 残りの源泉の数（HUD に出ている）と、①② の組み合わせ
  //   2026-12-15: 「ななめを使わなくても解ける」盤だけを通す（ユーザー指定。タッチの十字はななめが出せず、隅や端のマスが開けられなくて詰まった）。
  //     歩くのも開けるのも、上下左右だけで数える: 開けられるのは、始まりのマスから上下左右につながった開いたマス（reach）の、上下左右のとなりだけ。
  //     安全と分かっても、まだ届かないマスは「あとで」（s = 3）にしておき、届くようになったら開ける。最後まで届かなければ、その盤は使わない。
  //     最後に、開いたマスがぜんぶ上下左右でつながっていることも確かめる（主の霧で閉じたマスも、上下左右から開け直せるように）。
  function solveLeft(b) {
    var n = b.n, w = b.w, nb = b.nb, o4 = b.o4, s = new Uint8Array(n), reach = new Uint8Array(n), pend = [], start = b.sy * w + b.sx, opened = 0, known = 0, prog = true, i, j, k, a, c, u, cons, A, B2, d, e, unk, Rm, guard = 0;
    function op(i0) { var st = [i0], cc, kk; while (st.length) { cc = st.pop(); if (s[cc] === 1 || s[cc] === 2) continue; s[cc] = 1; opened++; if (!b.num[cc]) for (kk = 0; kk < nb[cc].length; kk++) if (s[nb[cc][kk]] !== 1) st.push(nb[cc][kk]); } }
    function mine(i0) { if (!s[i0]) { s[i0] = 2; known++; return true; } return false; }
    function safe(i0) { if (s[i0]) return false; s[i0] = 3; pend.push(i0); return true; }      // 安全と分かった（開けるのは flush で、届いてから）
    function walk() { var st = [start], cc, kk, jj; reach.fill(0); reach[start] = 1; while (st.length) { cc = st.pop(); for (kk = 0; kk < o4[cc].length; kk++) { jj = o4[cc][kk]; if (s[jj] === 1 && !reach[jj]) { reach[jj] = 1; st.push(jj); } } } }
    function flush() {
      var any = true, q, kk, ok;
      while (any && pend.length) {
        any = false; walk();
        pend = pend.filter(function (p) {
          if (s[p] === 1) return false;
          for (ok = false, kk = 0; kk < o4[p].length; kk++) if (reach[o4[p][kk]]) { ok = true; break; }
          if (ok) { op(p); any = true; return false; }
          return true;
        });
      }
    }
    op(start);
    while (prog && guard++ < 400) {
      prog = false; cons = [];
      for (i = 0; i < n; i++) {
        if (s[i] !== 1 || !b.num[i]) continue;
        u = []; k = b.num[i];
        for (j = 0; j < nb[i].length; j++) { c = nb[i][j]; if (s[c] === 2) k--; else if (!s[c]) u.push(c); }
        if (u.length) cons.push({ c: i, u: u, k: k });
      }
      for (a = 0; a < cons.length; a++) {      // ①
        A = cons[a];
        if (A.k === 0) { for (j = 0; j < A.u.length; j++) if (safe(A.u[j])) prog = true; }
        else if (A.k === A.u.length) { for (j = 0; j < A.u.length; j++) if (mine(A.u[j])) prog = true; }
      }
      if (prog) { flush(); continue; }
      for (a = 0; a < cons.length && !prog; a++) {      // ②
        A = cons[a];
        for (c = 0; c < cons.length; c++) {
          if (c === a) continue; B2 = cons[c];
          if (Math.abs(A.c % w - B2.c % w) > 2 || Math.abs((A.c / w | 0) - (B2.c / w | 0)) > 2) continue;
          d = B2.u.filter(function (q) { return A.u.indexOf(q) < 0; });
          if (d.length === B2.u.length || B2.k - A.k !== d.length) continue;
          e = A.u.filter(function (q) { return B2.u.indexOf(q) < 0; });
          for (j = 0; j < d.length; j++) if (mine(d[j])) prog = true;
          for (j = 0; j < e.length; j++) if (safe(e[j])) prog = true;
          if (prog) break;
        }
      }
      if (prog) { flush(); continue; }
      unk = []; for (i = 0; i < n; i++) if (!s[i] && !b.hole[i] && !b.rock[i]) unk.push(i);      // ③
      if (!unk.length) break;
      Rm = b.total - known;
      if (Rm === 0) { for (j = 0; j < unk.length; j++) safe(unk[j]); prog = true; flush(); continue; }
      if (Rm === unk.length) { for (j = 0; j < unk.length; j++) mine(unk[j]); prog = true; continue; }
      for (a = 0; a < cons.length && !prog; a++) {
        A = cons[a];
        if (Rm - A.k === unk.length - A.u.length) { for (j = 0; j < unk.length; j++) if (A.u.indexOf(unk[j]) < 0 && mine(unk[j])) prog = true; }
        else if (A.k === Rm) { for (j = 0; j < unk.length; j++) if (A.u.indexOf(unk[j]) < 0 && safe(unk[j])) prog = true; }
      }
      if (prog) flush();
    }
    flush(); walk();
    for (i = 0, k = 0; i < n; i++) if (s[i] === 1 && !reach[i]) k++;      // 開いたのに、上下左右では行けないマス
    return b.safe - opened + k;
  }
  function mkBoard(L) {
    var best = null, t, b, left;
    for (t = 0; t < 2500; t++) { b = rawBoard(L); left = solveLeft(b); if (!best || left < best.left) { best = b; best.left = left; } if (!left) break; }
    best.tries = t + 1;
    return best;
  }

  // ================================================================ 状態
  function newZ() {
    var K = (ckpt && keep) || null;
    return {
      t: 0, idleT: 0, state: 'ready', seq: 0, lv: 0, b: null, lvT: 0,
      cx: 0, cy: 0, px: 0, py: 0, dx: 0, dy: -1, face: 1, mv: null, raw: 0, rawT: 0, nStep: 0, holdT: 0, run: false, walkA: 0, atk: 0, lock: 0, buf: null, bufT: 0, ord: [],
      inv: 0, hurtT: 0, swT: 0, overT: 0, overA: 0,
      part: { cx: 0, cy: 0, px: 0, py: 0, mv: null, face: 1 },
      safeLeft: 0, photo: 0, barrier: 0, fogN: 0, moves: 0, idleHint: 0, hintN: 0, show: false, burstAt: -1,
      miss: K ? K.miss : 0, hits: K ? K.hits : 0, helps: K ? K.helps : 0, kills: K ? K.kills : 0,
      mons: [], spawnT: 0, boss: null, sealQ: null, shot: null, claw: null, rootA: 0,
      him: { x: 62, tx: 62, mode: 'post', pose: null, t: 0, face: 1 }, leo: { x: 418, tx: 418, mode: 'post', pose: null, t: 0, face: -1 },
      fx: [], pops: [], rings: [], pillars: [], shake: 0, flash: 0, white: 0, fade: 0, fadeTo: 0, pre: false, camY: 0, camTo: 0, banner: null, speech: null, speechCd: 0, sq: [], paused: false, tut: {}
    };
  }
  function save(l) { ckpt = l; keep = { miss: Z.miss, hits: Z.hits, helps: Z.helps, kills: Z.kills }; if (l > 0) storeProg(); }
  // ---- 面の進みを、この端末のブラウザーに残す（2026-12-14。途中でマップやタイトルへ戻っても、続きの面から始められる。localStorage の rebell_seal_v1）
  //   残すのは、いまの面の番号と、そこまでの成績（やり直した面・被弾・姉妹の助け・TIME）。面の途中の盤は残さない（続きは、その面の始めから・新しい並びで）。
  //   ステージをクリアしたら消す。「はじめから」（R.newGame）でも消す。
  //   2026-12-14: つづきコードにも、封じた面の数が入る（64_save.js の長い形。成績と TIME は入らないので、ほかの端末では 0 から）。64_save.js は R.SealProg で読み書きする。
  //   面を封じたら、すぐ自動セーブを呼ぶ（この端末のコードにも、いまの面の数を入れておく。入れておかないと、タイトルへ戻って「つづきから」で、古いコードの数に戻ってしまう）。
  var PKEY = 'rebell_seal_v1';
  function loadProg() { var m = null; try { m = JSON.parse(localStorage.getItem(PKEY) || 'null'); } catch (e) { m = null; } return m && m.lv === (m.lv | 0) && m.lv >= 1 && m.lv < LV.length ? m : null; }
  function saveNow() { if (G.map && G.pl && R.Save && R.Save.now) R.Save.now(); }      // ステージの中（マップから入って、まだ G.map がある）だけ
  function writeProg(m) { try { localStorage.setItem(PKEY, JSON.stringify(m)); } catch (e) { } }
  function storeProg() { if (!keep) return; writeProg({ lv: ckpt, miss: keep.miss, hits: keep.hits, helps: keep.helps, kills: keep.kills, time: G.stg ? G.stg.time || 0 : 0, retry: G.stg ? G.stg.retry || 0 : 0 }); saveNow(); }
  function clearProg() { try { localStorage.removeItem(PKEY); } catch (e) { } }
  R.SealProg = {      // 64_save.js（つづきコード）から
    get: function () { var m = loadProg(); return m ? m.lv : 0; },      // 封じた面の数（0 = 進みなし）
    rec: loadProg,
    set: function (lv, rec) { lv = lv | 0; if (!(lv >= 1 && lv < LV.length)) { clearProg(); return; } writeProg(rec && rec.lv === lv ? rec : { lv: lv, miss: 0, hits: 0, helps: 0, kills: 0, time: 0, retry: 0 }); }
  };
  var newGame0 = R.newGame;
  if (newGame0) R.newGame = function () { clearProg(); return newGame0.apply(this, arguments); };      // 「はじめから」: 残してある面の進みも消す（コードから始めるときは、64_save.js の apply が、このあとで入れ直す）
  // 入るときに、残してある進みがあれば「つづける／はじめから」を選ぶ
  function pickUpd() {
    var k = Z.pick; Z.t++; k.t++;
    if (ptr.pick >= 0) { if (k.t > 20) { k.sel = ptr.pick; ptr.pick = -1; R.snd('select'); (k.sel ? k.no : k.yes)(); return; } ptr.pick = -1; }      // ボタンを直接さした
    else if (ptr.pickMiss) { ptr.pickMiss = false; return; }      // ボタンの外をさした: 何もしない（画面をさすと「決定」が立つので、ここで捨てる）
    if (I.hit.left || I.hit.right || I.hit.up || I.hit.down) { k.sel = 1 - k.sel; R.snd('select'); }
    else if (k.t > 20 && (I.hit.ok || I.hit.attack || I.hit.jump)) { R.snd('select'); (k.sel ? k.no : k.yes)(); }
  }
  function drawPick(g2) {
    var U = R.UI, k = Z.pick, P = k.P, a = Math.min(1, k.t / 14), sec = (P.time || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(6,2,20,' + (0.8 * a) + ')'; g2.fillRect(0, 0, 1920, 1080); g2.globalAlpha = a;
    U.T(g2, '与論城跡　封印のつづき', 960, 330, 64, '#ffffff', 'center', U.MIN || U.font, '#3a1470', 10);
    U.T(g2, '第 ' + P.lv + ' 面まで、源泉を封じてある。', 960, 414, 34, '#bfe4ff', 'center', U.font, '#120a30', 6);
    U.T(g2, 'ここまでの TIME  ' + mm + ':' + ('0' + ss).slice(-2), 960, 464, 26, '#c8c0f0', 'center', U.font, '#120a30', 5);
    [['第 ' + (P.lv + 1) + ' 面から つづける', LV[P.lv].name], ['はじめから', '第 1 面　' + LV[0].name]].forEach(function (t, i) {
      var on = i === k.sel, x = 470 + i * 500, y = 540, w = 480, h = 140;
      g2.fillStyle = on ? 'rgba(214,40,140,.94)' : 'rgba(10,6,34,.9)'; g2.fillRect(x, y, w, h);
      g2.lineWidth = 4; g2.strokeStyle = on ? '#ffffff' : '#7a6cc0'; g2.strokeRect(x + 2, y + 2, w - 4, h - 4);
      U.T(g2, (on ? '▶ ' : '') + t[0], x + w / 2, y + 62, 34, on ? '#ffffff' : '#c8c0f0', 'center', U.font, '#120a30', 6);
      U.T(g2, t[1], x + w / 2, y + 108, 24, on ? '#ffe0f0' : '#9088c0', 'center', U.font, '#120a30', 5);
    });
    U.T(g2, I.touchOn ? 'ボタンをタップ（← → で選んで「開ける」でも）' : '← → で選ぶ　Enter で決定（クリックでも）', 960, 744, 24, '#c8c0f0', 'center', U.font, '#120a30', 5);
    U.T(g2, '「はじめから」を選ぶと、残してある進みは消える。', 960, 790, 22, '#9088c0', 'center', U.font, '#120a30', 5);
    g2.globalAlpha = 1;
  }
  function inB(x, y) { var b = Z.b; return x >= 0 && y >= 0 && x < b.w && y < b.h && !b.hole[y * b.w + x]; }
  function cellOk(x, y) { return inB(x, y) && !Z.b.rock[y * Z.b.w + x]; }      // 盤のマス（岩ではない）
  function walkable(x, y) { return cellOk(x, y) && Z.b.st[y * Z.b.w + x] === 1; }
  function cpx(x) { return Z.b.x0 + x * CS + CS / 2; }
  function cpy(y) { return Z.b.y0 + y * CS + CS - 1; }
  function setLevel(l) {
    var L = LV[l], b = mkBoard(L);
    b.x0 = Math.round(BCX - b.w * CS / 2); b.y0 = Math.round(BCY - b.h * CS / 2);
    Z.lv = l; Z.b = b; Z.lvT = 0; Z.cx = b.sx; Z.cy = b.sy; Z.px = cpx(b.sx); Z.py = cpy(b.sy); Z.dx = 0; Z.dy = -1; Z.mv = null; Z.raw = 0; Z.rawT = 0; Z.nStep = 0; Z.run = false; Z.atk = 0; Z.lock = 0; Z.buf = null; Z.ord = []; ptr.clicks.length = 0; ptr.hold = null;
    Z.part = { cx: b.sx - 1, cy: b.sy, px: cpx(b.sx - 1), py: cpy(b.sy), mv: null, face: 1 };
    Z.safeLeft = b.safe; Z.fogN = 0; openCell(b.sy * b.w + b.sx, true);
    Z.photo = L.photo; Z.barrier = L.barrier + R.Ease.level(); Z.mons = []; Z.spawnT = L.gap; Z.boss = L.boss ? { a: 1, t: 0, next: 560, k: 0, n: 0, act: null, actT: 0, actL: 1, cells: null, shown: true, dead: false, deadT: 0 } : null;
    Z.pillars = []; Z.show = false; Z.burstAt = -1; Z.sealQ = null; Z.shot = null; Z.claw = null; Z.idleHint = 0; Z.hintN = 0; Z.sq = [];
    paintBg(l);
  }
  // マスを開ける（0 のマスからは、まわりへ広がる）。開いた数を返す
  function openCell(i, quiet) {
    var b = Z.b, q = [[i, 0]], n = 0, c, d, k, j, fog;
    while (q.length) {
      c = q.shift(); d = c[1]; c = c[0];
      if (b.st[c] === 1 || b.st[c] === 3 || b.mine[c]) continue;
      if (b.st[c] === 2 && c !== i) continue;      // 札を立てたマスは、広がりでは開かない
      fog = b.st[c] === 4; if (fog) Z.fogN--;
      b.st[c] = 1; b.rt[c] = quiet ? 0 : Z.t + d * 2; n++;
      for (k = 0; k < b.nb[c].length; k++) { j = b.nb[c][k]; if (b.st[j] === 4 && (fog || !b.num[c])) q.push([j, d + 1]); else if (b.st[j] === 0 && !b.num[c]) q.push([j, d + 1]); }      // 霧は、つながっているぶんが まとめて晴れる
    }
    Z.safeLeft -= n; return n;
  }
  function counts() { var b = Z.b, f = 0, s = 0, i; for (i = 0; i < b.n; i++) { if (b.st[i] === 2) f++; else if (b.st[i] === 3) s++; } return { flag: f, seal: s, left: b.total - f - s }; }

  // ================================================================ 文字・音・効果
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: typeof text === 'string' ? [text] : text, t: dur || 170 }; Z.speechCd = (dur || 170) + 30; var n = who === 'himari' ? Z.him : who === 'leona' ? Z.leo : null; if (n && !n.pose) { n.pose = 'talk'; n.t = dur || 170; } }
  function once(key, who, text, dur) { if (Z.tut[key]) return false; Z.tut[key] = 1; say(who, text, dur, true); return true; }
  function queue(who, text, dur) { Z.sq.push([who, text, dur]); }
  function pop(x, y, s, c, big) { R.UI.popAdd(Z.pops, { x: x, y: y, s: s, c: c || '#ffffff', t: 56, big: !!big }); }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#bfe4ff', t: t || 130, T: t || 130 }; }
  function spark(x, y, n, cols, sp, grav) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: grav || 0, t: 18 + (rng() * 14 | 0), c: cols[i % cols.length] }); } }
  function ring(x, y, c) { Z.rings.push({ x: x, y: y, t: 0, c: c || '#bfe4ff' }); }
  function stageBgm() { R.bgm(Z && Z.boss && Z.boss.shown ? 'boss' : ((G.S && G.S.bgm) || 'moon')); }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return i < tk.i || tk.inT >= 30; return false; }
  function pose(n, p, t) { n.pose = p; n.t = t; }
  function intro(l, again) {      // 面の始めのひとこと（やり直しのときは短く）
    if (again) { queue(l % 2 ? 'leona' : 'himari', l % 2 ? '並びが変わったわ。数字を、もう一度読みなおして。' : '並びが変わりました。あわてずに、数字から。', 170); return; }
    pose(Z.leo, 'device', 110);
    if (l === 0) { queue('himari', '数字は、まわり 8 マスにある源泉の数です。'); queue('leona', '安全なマスは J で開けて。源泉だと思ったら、K で札よ。'); queue('himari', '迷ったら U で、私が写して確かめますね。'); }
    else if (l === 1) { queue('saki', '岩のマスは通れません。数にも入りませんよ。'); queue('leona', '魔物が湧いてくるわ。J で斬れるから、あわてないで。'); }
    else if (l === 2) { queue('leona', '数字と札の数が合ったら、Space でまわりを一気に開けられるわ。'); }
    else if (l === 3) { queue('himari', '社のまわりは、マスが欠けています。数え方に気をつけて。'); }
    else { queue('leona', '主の動きは私が見てる。赤く光った列からは、すぐ離れて！'); queue('himari', '全部封じれば、主も止まるはずです。'); queue('leona', '結界は、こんどは二度まで。……少し、コツがつかめたの。'); }      // 最後の面は、結界が 2 回（2026-12-13: 会話の「一度だけ」と合うように、ここで言う）
  }

  // ================================================================ 操作
  function monAt(x, y) { for (var i = 0; i < Z.mons.length; i++) { var m = Z.mons[i]; if (!m.dead && m.x === x && m.y === y) return m; } return null; }
  function hurt(dmg, sx) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Seal.debug.god) return false;
    var p = G.pl, c = p.chars[p.who], o = p.chars[other(p.who)];
    dmg = R.Ease.dmg(dmg); c.hp = Math.max(0, c.hp - dmg); Z.hits++; Z.inv = 80; Z.hurtT = 16; Z.shake = 6; Z.flash = 0.25; Z.atk = 0; Z.ord.length = 0; R.snd('hurt');
    pop(Z.px, Z.py - 34, '-' + dmg, '#ff6a7a');
    if (c.hp <= 0) {
      c.down = true;
      if (!o.down && o.hp > 0) { var was = p.who; p.who = other(p.who); Z.inv = 120; Z.swT = 20; R.snd('switch'); say(p.who, was === 'kurenai' ? '紅……！　あとは、まかせてね。' : '蒼っ！？　ここからは、まかせて！', 120, true); }
      else { Z.state = 'over'; Z.overT = 80; Z.overA = 0; }
    }
    return true;
  }
  function checkClear() {
    if (Z.safeLeft > 0 || Z.state !== 'play') return;
    var b = Z.b, i, q = [];
    for (i = 0; i < b.n; i++) if (b.mine[i]) q.push(i);
    q.sort(function (a, c) { return cheb(a, Z.cx, Z.cy, b.w) - cheb(c, Z.cx, Z.cy, b.w); });
    Z.state = 'sealing'; Z.seq = 0; Z.sealQ = q; R.snd('checkpoint');
    Z.mons.forEach(function (m) { if (!m.dead) { m.dead = true; m.deadT = 0; spark(m.px, m.py - 6, 8, ['#c070ff', '#ffffff'], 1.6); } });
    if (Z.boss) { Z.boss.act = null; Z.claw = null; }
    pose(Z.him, 'victory', 150); pose(Z.leo, 'victory', 150);
    banner(Z.boss ? '源泉を、すべて見つけた！' : '源泉を、封じる！', '#7af3ff', 110);
  }
  function barrier(i) {      // レオナの結界: 源泉を踏んでも、1 回だけ防ぐ
    var b = Z.b, x = cpx(i % b.w), y = cpy(i / b.w | 0) - 7;
    Z.barrier--; Z.helps++; b.st[i] = 3; pose(Z.leo, 'support', 70); R.snd('guard'); Z.shake = 3; Z.white = 0.25;
    ring(x, y, '#7ab8ff'); spark(x, y, 16, ['#7ab8ff', '#ffffff', '#bfe4ff'], 2); pop(x, y - 14, '結界！', '#bfe4ff', true);
    say('leona', Z.barrier > 0 ? '危ない！　……結界、間に合ったわ。そこは源泉よ。' : '危ないっ！　……今ので、結界は最後よ。', 190, true);
  }
  function burst(i) {      // 源泉を開けてしまった → その面を、新しい並びでやり直す
    var b = Z.b;
    Z.state = 'burst'; Z.seq = 0; Z.burstAt = i; Z.miss++; Z.show = true; Z.shake = 9; Z.flash = 0.45; R.snd('explosion'); R.snd('roar');
    pose(Z.him, 'surprise', 130); pose(Z.leo, 'surprise', 130);
    pop(cpx(i % b.w), cpy(i / b.w | 0) - 20, '源泉があふれた！', '#ff8ad0', true);
    say(Z.miss % 2 ? 'leona' : 'himari', Z.miss % 2 ? 'あふれたわ！　下がって、すぐ立てなおす！' : 'あふれました……！　いったん、下がってください！', 150, true);
  }
  function digAt(i) {      // false = あふれた
    var b = Z.b, n;
    if (b.mine[i]) { if (Z.barrier > 0) { barrier(i); return true; } burst(i); return false; }
    n = openCell(i); Z.moves++; Z.idleHint = 0;
    R.snd(n >= 5 ? 'pickup' : 'select');
    spark(cpx(i % b.w), cpy(i / b.w | 0) - 7, n >= 5 ? 10 : 4, ['#dff2ff', '#8fd0ff', '#ffffff'], 1.2);
    if (n >= 8) pop(cpx(i % b.w), cpy(i / b.w | 0) - 18, 'ひらけた！', '#dff2ff');
    checkClear();
    return true;
  }
  function hitMon(m, dmg) {
    m.hp -= dmg; m.flash = 8; R.snd('hit'); spark(m.px, m.py - 6, 6, ['#c070ff', '#ffffff'], 1.6);
    if (m.hp <= 0) { m.dead = true; m.deadT = 0; Z.kills++; R.snd('enemy_die'); pop(m.px, m.py - 16, '撃破', '#ffe08a'); }
  }
  function actDig() {
    var who = G.pl.who, tx = Z.cx + Z.dx, ty = Z.cy + Z.dy, b = Z.b, m = monAt(tx, ty), i;
    Z.atk = 10; Z.lock = 5;
    if (m && m.st !== 'spawn') { hitMon(m, ST[who].dmg); return; }
    if (!cellOk(tx, ty)) { R.snd('whoosh'); return; }
    i = ty * b.w + tx;
    if (b.st[i] === 2) { R.snd('deny'); pop(cpx(tx), cpy(ty) - 18, viaPtr ? '札がある（' + (ptr.touch ? '長押し' : '右クリック') + 'ではがす）' : '札がある（K ではがす）', '#ffe08a'); return; }
    if (b.st[i] === 0 || b.st[i] === 4) digAt(i); else R.snd('whoosh');
  }
  function actFlag() {
    var tx = Z.cx + Z.dx, ty = Z.cy + Z.dy, b = Z.b, i;
    if (!cellOk(tx, ty)) { R.snd('deny'); return; }
    i = ty * b.w + tx; Z.lock = 4;
    if (b.st[i] === 0) { b.st[i] = 2; R.snd('lock'); Z.idleHint = 0; spark(cpx(tx), cpy(ty) - 8, 5, ['#fff0c0', '#ff6a7a'], 1.1); once('flag', 'leona', viaPtr ? ['札は「ここは源泉」のしるし。', 'まちがえたら、もう一度 ' + (ptr.touch ? '長押し' : '右クリック') + 'で はがせるわ。'] : '札は「ここは源泉」のしるし。まちがえたら、K ではがせるわ。'); }
    else if (b.st[i] === 2) { b.st[i] = 0; R.snd('select'); }
    else R.snd('deny');
  }
  function actChord() {      // 立っているマスのまわりを、まとめて開ける
    var b = Z.b, i = Z.cy * b.w + Z.cx, nb = b.nb[i], f = 0, tg = [], k, j;
    for (k = 0; k < nb.length; k++) { j = nb[k]; if (b.st[j] === 2 || b.st[j] === 3) f++; else if (b.st[j] === 0 || b.st[j] === 4) tg.push(j); }
    Z.lock = 6;
    if (!tg.length) { R.snd('deny'); return; }
    if (f !== b.num[i]) { R.snd('deny'); pop(Z.px, Z.py - 34, '札の数が、数字と合わない', '#ffe08a'); return; }
    Z.atk = 10; ring(Z.px, Z.py - 8, COL[G.pl.who]);
    for (k = 0; k < tg.length; k++) { if (Z.state !== 'play') break; if (Z.b.st[tg[k]] === 1) continue; if (!digAt(tg[k])) break; }
  }
  function actPhoto() {      // ひまりの撮影: 目の前のマスを写して、源泉かどうかを確かめる
    var tx = Z.cx + Z.dx, ty = Z.cy + Z.dy, b = Z.b, i, x, y;
    if (!cellOk(tx, ty)) { R.snd('deny'); return; }
    i = ty * b.w + tx;
    if (b.st[i] !== 0 && b.st[i] !== 2) { R.snd('deny'); return; }
    if (Z.photo <= 0) { R.snd('deny'); say('himari', 'ごめんなさい、この面のフィルムは、もう……。', 140, true); return; }
    x = cpx(tx); y = cpy(ty) - 7;
    Z.photo--; Z.helps++; Z.lock = 14; Z.idleHint = 0; pose(Z.him, 'shoot', 46); Z.shot = { x: x, y: y, t: 26 }; Z.white = 0.3; R.snd('shutter');
    if (b.mine[i]) { b.st[i] = 3; ring(x, y, '#ff8ad0'); pop(x, y - 14, '源泉！', '#ff8ad0', true); say('himari', '写りました。……そこは、源泉です。', 160, true); }
    else { openCell(i); Z.moves++; ring(x, y, '#bfe4ff'); pop(x, y - 14, '安全', '#bfe4ff'); say('himari', '写りました。そこは、安全です。', 140, true); checkClear(); }
  }
  // ================================================================ マウスと指で、マスを直接さす（2026-12-15）
  //   #screen の上の位置を 480x270 の絵のドットに直して、マスを決める。出来事は ptr.clicks にためて、更新（ptrUpd）で注文（Z.ord）にする。
  //   注文 = { k: 'dig' | 'flag' | 'photo' | 'go' | 'chord' | 'hit', i: マス, m: 魔物 }。先頭から 1 つずつ片づける（ordStep）:
  //     閉じたマス・魔物 → となり（ななめもふくむ 8 マス）の開いたマスまで歩いて、そちらを向いて、いつものキーと同じ動き（actDig・actFlag・actPhoto）。
  //     開いたマス → そこまで歩く。立っているマス → まとめて開ける（actChord）。道が無ければ「行けない」。
  var ptr = { x: -1, y: -1, mouse: false, touch: false, clicks: [], hold: null, pick: -1, pickMiss: false }, viaPtr = false, HOLD_T = 22, ORD_MAX = 8;
  var ORDC = { dig: '#ffffff', hit: '#ffffff', flag: '#ffe08a', photo: '#ff9ac8', go: '#bfe4ff', chord: '#bfe4ff' };
  function ptrLive() { return !!Z && G.state === 'shoot' && !!G.S && G.S.shooter === 'seal'; }
  function ptrXY(e, scr) { var r = scr.getBoundingClientRect(); return [(e.clientX - r.left) / (r.width || 1) * W, (e.clientY - r.top) / (r.height || 1) * H]; }
  function cellAt(x, y) { if (!Z || !Z.b || x < 0) return -1; var b = Z.b, X = Math.floor((x - b.x0) / CS), Y = Math.floor((y - Math.round(Z.camY) - b.y0) / CS); return cellOk(X, Y) ? Y * b.w + X : -1; }
  function hookPointer() {
    var scr = document.getElementById('screen'); if (!scr || scr._sealHook) return; scr._sealHook = 1;
    scr.addEventListener('pointermove', function (e) {
      if (!ptrLive()) return; var q = ptrXY(e, scr), h = ptr.hold;
      if (e.pointerType === 'mouse') { ptr.x = q[0]; ptr.y = q[1]; ptr.mouse = true; }
      else if (h && h.id === e.pointerId && Math.abs(q[0] - h.x) + Math.abs(q[1] - h.y) > 12) ptr.hold = null;      // 指が大きく動いた = なぞっただけ
    });
    scr.addEventListener('pointerdown', function (e) {
      if (!ptrLive()) return; var q = ptrXY(e, scr), i, m = e.pointerType === 'mouse';
      ptr.touch = !m; if (m) { ptr.x = q[0]; ptr.y = q[1]; ptr.mouse = true; } else ptr.mouse = false;
      if (Z.paused) return;
      if (Z.state === 'choose') { ptr.pick = -1; for (i = 0; i < 2; i++) if (q[0] * 4 >= 470 + i * 500 && q[0] * 4 < 950 + i * 500 && q[1] * 4 >= 540 && q[1] * 4 < 680) ptr.pick = i; ptr.pickMiss = ptr.pick < 0; return; }
      if (Z.state !== 'play') return;
      if (m) { if (e.button === 1) e.preventDefault(); if (e.button > 2) return; ptr.clicks.push({ x: q[0], y: q[1], act: e.button === 2 ? 'flag' : (e.button === 1 || e.shiftKey) ? 'photo' : 'dig' }); }
      else if (!ptr.hold) ptr.hold = { id: e.pointerId, x: q[0], y: q[1], t: 0, done: false };
    });
    scr.addEventListener('pointerup', function (e) { var h = ptr.hold; if (!h || h.id !== e.pointerId) return; ptr.hold = null; if (!h.done && ptrLive() && Z.state === 'play' && !Z.paused) ptr.clicks.push({ x: h.x, y: h.y, act: 'dig' }); });
    scr.addEventListener('pointercancel', function (e) { if (ptr.hold && ptr.hold.id === e.pointerId) ptr.hold = null; });
    scr.addEventListener('pointerleave', function (e) { if (e.pointerType === 'mouse') ptr.x = -1; });
    scr.addEventListener('contextmenu', function (e) { if (Z && G.S && G.S.shooter === 'seal') e.preventDefault(); });      // 右クリック = 札。指の長押しでも、メニューを出さない
    window.addEventListener('blur', function () { ptr.hold = null; ptr.x = -1; });
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', hookPointer); else hookPointer();
  function ptrUpd() {      // 遊んでいる間の毎コマ: 長押しを数えて、たまった出来事を注文にする
    var h = ptr.hold, c;
    if (h && !h.done && ++h.t >= HOLD_T) { h.done = true; ptr.clicks.push({ x: h.x, y: h.y, act: 'flag' }); }
    while (ptr.clicks.length) { c = ptr.clicks.shift(); order(cellAt(c.x, c.y), c.act); }
  }
  function order(i, act) {
    if (i < 0) return;
    var b = Z.b, x = i % b.w, y = i / b.w | 0, st = b.st[i], m = monAt(x, y), k;
    Z.idleHint = 0;
    if (act === 'dig') {
      if (m && m.st !== 'spawn') { Z.ord = [{ k: 'hit', m: m, i: i }]; return; }      // 魔物: すぐ向かう
      if (st === 1) { Z.ord = [{ k: x === Z.cx && y === Z.cy ? 'chord' : 'go', i: i }]; return; }      // 開いたマス: そこへ歩く（立っているマスなら、まとめて開ける）
      if (st === 3) { R.snd('deny'); return; }
    } else if (st !== 0 && st !== 2) { R.snd('deny'); return; }      // 札・撮影は、閉じたマスだけ
    for (k = 0; k < Z.ord.length; k++) if (Z.ord[k].i === i && Z.ord[k].k === act) { Z.ord.splice(k, 1); R.snd('select'); return; }      // 同じ注文をもう一度 = 取り消し
    if (Z.ord.length && (Z.ord[0].k === 'go' || Z.ord[0].k === 'chord')) Z.ord = [];
    if (Z.ord.length >= ORD_MAX) { R.snd('deny'); return; }
    Z.ord.push({ k: act, i: i });
  }
  // いま立っているマスから、goal(x, y) が真になる開いたマスへの道（はばの広い順）。返すのは、最初の 1 歩 [x, y]。無ければ null。free = 魔物を無視する
  var DIR8 = [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]];
  function pathTo(goal, free) {
    var b = Z.b, w = b.w, from = new Int16Array(b.n).fill(-1), q = [Z.cy * w + Z.cx], c, x, y, k, X, Y, j, head = 0;
    from[q[0]] = q[0];
    while (head < q.length) {
      c = q[head++]; x = c % w; y = c / w | 0;
      if (c !== q[0] && goal(x, y)) { while (from[c] !== q[0]) c = from[c]; return [c % w, c / w | 0]; }
      for (k = 0; k < 8; k++) { X = x + DIR8[k][0]; Y = y + DIR8[k][1]; if (!walkable(X, Y)) continue; j = Y * w + X; if (from[j] >= 0 || (!free && monAt(X, Y))) continue; from[j] = c; q.push(j); }
    }
    return null;
  }
  function ordAct(f) { viaPtr = true; try { f(); } finally { viaPtr = false; } }
  function ordStep() {
    var o = Z.ord[0], b = Z.b, tx, ty, st, p, goal;
    if (!o || Z.lock > 0) return;
    if (o.k === 'hit') { if (o.m.dead || Z.mons.indexOf(o.m) < 0) { Z.ord.shift(); return; } tx = o.m.x; ty = o.m.y; }
    else { tx = o.i % b.w; ty = o.i / b.w | 0; }
    st = b.st[ty * b.w + tx];
    if (o.k === 'go' || o.k === 'chord') {
      if (tx === Z.cx && ty === Z.cy) { Z.ord.shift(); if (o.k === 'chord') ordAct(actChord); return; }
      if (st !== 1) { Z.ord.shift(); return; }      // 霧で閉じた
      goal = function (x, y) { return x === tx && y === ty; };
    } else {
      if (o.k !== 'hit' && (st === 1 || st === 3 || (st === 4 && o.k !== 'dig'))) { Z.ord.shift(); return; }      // もう開いている・封じてある
      if (Math.max(Math.abs(tx - Z.cx), Math.abs(ty - Z.cy)) === 1) {
        Z.dx = tx - Z.cx; Z.dy = ty - Z.cy; if (Z.dx) Z.face = Z.dx; Z.ord.shift();
        ordAct(o.k === 'flag' ? actFlag : o.k === 'photo' ? actPhoto : actDig);
        return;
      }
      goal = function (x, y) { return Math.max(Math.abs(tx - x), Math.abs(ty - y)) === 1; };
    }
    p = pathTo(goal, false);
    if (!p) {
      if (pathTo(goal, true) && (o.wait = (o.wait || 0) + 1) < 90) return;      // 魔物が道をふさいでいるだけ: 少し待つ
      Z.ord.shift(); R.snd('deny'); pop(cpx(tx), cpy(ty) - 18, 'そこへは、まだ行けない', '#ffe08a'); return;
    }
    o.wait = 0; Z.dx = p[0] - Z.cx; Z.dy = p[1] - Z.cy; if (Z.dx) Z.face = Z.dx;
    startMove(p[0], p[1]);
  }
  function startMove(tx, ty) {
    var who = G.pl.who, o = G.pl.chars[other(who)], T = Math.round(ST[who].step * (tx !== Z.cx && ty !== Z.cy ? 1.3 : 1)), q = Z.part;
    if (!o.down) { q.mv = { fx: q.px, fy: q.py, tx: cpx(Z.cx), ty: cpy(Z.cy), t: 0, T: T }; if (cpx(Z.cx) !== q.px) q.face = cpx(Z.cx) > q.px ? 1 : -1; q.cx = Z.cx; q.cy = Z.cy; }
    Z.mv = { fx: Z.px, fy: Z.py, tx: cpx(tx), ty: cpy(ty), t: 0, T: T }; Z.cx = tx; Z.cy = ty;
  }
  function adv(o) { var m = o.mv; if (!m) return; m.t++; var u = Math.min(1, m.t / m.T); o.px = m.fx + (m.tx - m.fx) * u; o.py = m.fy + (m.ty - m.fy) * u; if (u >= 1) o.mv = null; }
  function updPlayer() {
    var p = G.pl, who = p.who, c = p.chars[who], o = p.chars[other(who)], ix, iy, raw, comp, tx, ty;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.swT > 0) Z.swT--; if (Z.atk > 0) Z.atk--; if (Z.lock > 0) Z.lock--;
    if (Z.mv) Z.walkA++;
    adv(Z); adv(Z.part);
    ptrUpd();
    // 向きのキー（動いている間も読む。ちょんと押す = 1 マス、押しつづける = 少し間をおいてから歩きつづける）
    ix = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0); iy = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0); raw = ix * 3 + iy;
    if (raw !== Z.raw) { Z.raw = raw; Z.rawT = 0; Z.nStep = 0; } else Z.rawT++;
    if (!raw) Z.run = false; else Z.ord.length = 0;      // 向きのキーを押したら、さしてあった注文は取り消し
    if (I.hit.switch) { if (o.down || o.hp <= 0) R.snd('deny'); else { p.who = other(who); Z.swT = 20; R.snd('switch'); spark(Z.px, Z.py - 12, 10, [COL[p.who], '#ffffff'], 1.6); who = p.who; } }
    if (I.hit.potion) {
      if (p.potions <= 0 || (c.hp >= c.max && !o.down)) R.snd('deny');
      else { p.potions--; R.snd('potion'); if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); pop(Z.px, Z.py - 46, NM[other(who)] + ' が復帰！', '#9dffb0'); Z.part.cx = Z.cx; Z.part.cy = Z.cy; Z.part.px = Z.px; Z.part.py = Z.py; Z.part.mv = null; } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(Z.px, Z.py - 34, '+HP', '#9dffb0'); spark(Z.px, Z.py - 12, 12, ['#9dffb0', '#ffffff'], 1.4); }
    }
    if (I.hit.attack) { Z.buf = 'a'; Z.bufT = 9; } else if (I.hit.special) { Z.buf = 'f'; Z.bufT = 9; } else if (I.hit.jump) { Z.buf = 'c'; Z.bufT = 9; } else if (I.hit.shot) { Z.buf = 'p'; Z.bufT = 9; }
    if (Z.buf && Z.bufT === 9) Z.ord.length = 0;
    if (Z.buf && --Z.bufT < 0) Z.buf = null;
    if (Z.mv || Z.hurtT > 0) return;
    if (Z.buf && Z.lock <= 0) { var k = Z.buf; Z.buf = null; if (k === 'a') actDig(); else if (k === 'f') actFlag(); else if (k === 'c') actChord(); else actPhoto(); return; }
    if (Z.ord.length) { ordStep(); return; }
    // 向きと歩き: 押した向きを向く。その先が開いたマスなら歩く（閉じたマス・岩・魔物なら、向くだけ）
    if (!raw || Z.lock > 0) return;
    comp = Z.dx && Z.dy && !(ix && iy) && (ix === Z.dx || iy === Z.dy);      // ななめから、片方のキーだけが先に離れた（離しぎわ）: 少し待つ
    if (comp && Z.rawT < 5 && !Z.run) return;
    Z.dx = ix; Z.dy = iy; if (ix) Z.face = ix;
    if (!Z.run && Z.rawT < (Z.nStep ? Z.holdT : 3)) return;      // 始めの 3 コマ = ななめの同時押しを待つ。1 歩めのあと = 押しつづけているかを見る
    tx = Z.cx + ix; ty = Z.cy + iy;
    if (walkable(tx, ty) && !monAt(tx, ty)) { startMove(tx, ty); if (++Z.nStep === 1) Z.holdT = Z.rawT + Z.mv.T + 5; else Z.run = true; }
  }

  // ================================================================ 魔物
  function spawnMon() {
    var b = Z.b, c = [], c2 = [], i, d;
    for (i = 0; i < b.n; i++) { if (b.st[i] !== 1 || monAt(i % b.w, i / b.w | 0)) continue; d = cheb(i, Z.cx, Z.cy, b.w); if (d >= 4) c.push(i); else if (d >= 2) c2.push(i); }
    if (!c.length) c = c2; if (!c.length) return false;
    i = c[rng() * c.length | 0];
    Z.mons.push({ x: i % b.w, y: i / b.w | 0, px: cpx(i % b.w), py: cpy(i / b.w | 0), hp: 2, t: 0, st: 'spawn', mvT: 0, wind: 0, flash: 0, mv: null, dead: false, deadT: 0, ph: rng() * 6 });
    R.snd('rumble');
    once('mon', 'saki', '魔物が湧きました！　近づいてきたら、J で！', 170);
    return true;
  }
  function distMap() {      // 主人公のマスからの歩数（開いたマスと霧のマスを通る）
    var b = Z.b, d = new Int16Array(b.n).fill(-1), q = [Z.cy * b.w + Z.cx], h = 0, c, k, j;
    d[q[0]] = 0;
    while (h < q.length) { c = q[h++]; for (k = 0; k < b.nb[c].length; k++) { j = b.nb[c][k]; if (d[j] < 0 && (b.st[j] === 1 || b.st[j] === 4)) { d[j] = d[c] + 1; q.push(j); } } }
    return d;
  }
  function updMon(m) {
    var b = Z.b, d, i, nb, best, bd, k, j, dm;
    m.t++; if (m.flash > 0) m.flash--;
    if (m.dead) { m.deadT++; return; }
    if (m.st === 'spawn') { if (m.t > 56) { m.st = 'walk'; m.mvT = 34; } return; }
    if (m.mv) { adv(m); return; }
    d = Math.max(Math.abs(m.x - Z.cx), Math.abs(m.y - Z.cy));
    if (m.st === 'wind') { if (--m.wind <= 0) { if (d <= 1) { hurt(8, m.px); spark(Z.px, Z.py - 10, 8, ['#c070ff', '#ff6a7a'], 1.8); } m.st = 'walk'; m.mvT = 70; } return; }
    if (d <= 1) { if (m.mvT > 22) m.mvT = 22; if (--m.mvT <= 0) { m.st = 'wind'; m.wind = 44; } return; }
    if (--m.mvT > 0) return;
    m.mvT = 46; i = m.y * b.w + m.x; nb = b.nb[i]; dm = distMap(); best = -1; bd = dm[i] < 0 ? 9999 : dm[i];
    for (k = 0; k < nb.length; k++) { j = nb[k]; if (b.st[j] !== 1 && b.st[j] !== 4) continue; if (monAt(j % b.w, j / b.w | 0) || dm[j] === 0) continue; if (dm[j] >= 0 && dm[j] < bd) { bd = dm[j]; best = j; } }
    if (best < 0 && dm[i] < 0) { var c = nb.filter(function (q) { return (b.st[q] === 1 || b.st[q] === 4) && !monAt(q % b.w, q / b.w | 0); }); if (c.length) best = c[rng() * c.length | 0]; }
    if (best >= 0) { m.mv = { fx: m.px, fy: m.py, tx: cpx(best % b.w), ty: cpy(best / b.w | 0), t: 0, T: 16 }; m.x = best % b.w; m.y = best / b.w | 0; }
  }
  function alive() { var n = 0; Z.mons.forEach(function (m) { if (!m.dead) n++; }); return n; }

  // ================================================================ 源泉の主（5 面め）
  function fogCells() {      // 主人公から 2 マス以上はなれた、開いたマスの 3x3
    var b = Z.b, best = null, bn = 0, t, c, x, y, dx, dy, L, i;
    for (t = 0; t < 24; t++) {
      c = rng() * b.n | 0; x = c % b.w; y = c / b.w | 0; L = [];
      for (dy = -1; dy <= 1; dy++) for (dx = -1; dx <= 1; dx++) { if (!cellOk(x + dx, y + dy)) continue; i = (y + dy) * b.w + x + dx; if (b.st[i] === 1 && cheb(i, Z.cx, Z.cy, b.w) >= 2) L.push(i); }
      if (L.length > bn) { bn = L.length; best = L; }
    }
    return bn >= 3 && Z.fogN + bn <= FOG_MAX ? best : null;
  }
  function updBoss() {
    var B = Z.boss, b = Z.b, p = 1 - Z.safeLeft / b.safe, kind, cells, i, x, y, row, col;
    B.t++;
    if (B.act) {
      if (--B.actT > 0) return;
      if (B.act === 'claw') {
        Z.claw = { cells: B.cells, t: 16 }; R.snd('hit_heavy'); Z.shake = 5;
        if (B.cells.indexOf(Z.cy * b.w + Z.cx) >= 0) { if (hurt(12, cpx(b.w / 2))) once('clawhit', 'leona', '大丈夫！？　赤い列は、主の爪の通り道よ！', 170); }
      } else if (B.act === 'fog') {
        var n = 0; B.cells.forEach(function (c) { if (b.st[c] !== 1 || (c === Z.cy * b.w + Z.cx) || (c === Z.part.cy * b.w + Z.part.cx)) return; b.st[c] = 4; Z.fogN++; Z.safeLeft++; n++; });
        if (n) { R.snd('gust'); once('fog', 'leona', '霧で閉じなおされた！　中は安全よ、J で斬れば晴れるわ。', 200); }
      } else { spawnMon(); if (p >= 0.5 && alive() < 3) spawnMon(); }
      B.act = null; B.cells = null; B.next = Math.round(820 - 330 * p);
      return;
    }
    if (--B.next > 0) return;
    kind = ['claw', 'fog', 'summon'][B.k % 3]; B.k++;
    if (kind === 'fog') { cells = fogCells(); if (!cells) kind = 'summon'; }
    if (kind === 'summon' && alive() >= 3) kind = 'claw';
    if (kind === 'claw') {
      cells = []; row = B.n % 2 === 0 || p >= 0.4; col = B.n % 2 === 1 || p >= 0.4; B.n++;
      for (i = 0; i < b.n; i++) { if (b.hole[i]) continue; x = i % b.w; y = i / b.w | 0; if ((row && y === Z.cy) || (col && x === Z.cx)) cells.push(i); }
      B.actL = p >= 0.7 ? 66 : 84; R.snd('roar'); once('claw', 'leona', '主の爪が来る！　赤く光った列から、はなれて！', 150);
    } else if (kind === 'fog') { B.actL = 70; R.snd('gust'); }
    else { B.actL = 60; R.snd('rumble'); }
    B.act = kind; B.cells = cells || null; B.actT = B.actL;
  }

  // ================================================================ 進行
  function tips() {
    var L = LV[Z.lv];
    if (!Z.speech && Z.speechCd <= 0 && Z.sq.length) { var s = Z.sq.shift(); say(s[0], s[1], s[2] || 190, true); }
    if (Z.safeLeft > 0 && Z.safeLeft <= 3 && !Z.tut['near' + Z.lv]) { Z.tut['near' + Z.lv] = 1; say(G.pl.who, G.pl.who === 'kurenai' ? 'あと少し！　よーし、一気に行くよ！' : 'あと少しだね。……うん、落ちついていこう。', 130); }
    if (++Z.idleHint > 2700 && Z.hintN < 2 && !Z.speech) { Z.idleHint = 0; Z.hintN++; say(Z.photo > 0 ? 'himari' : 'leona', Z.photo > 0 ? '迷ったら、U で写しますよ。目の前のマスを確かめられます。' : '残りの源泉の数も、手がかりになるわ。右上を見て。', 190); }
    if (L.cap && alive() < L.cap && --Z.spawnT <= 0) { spawnMon(); Z.spawnT = Math.round(L.gap * (0.8 + rng() * 0.4)); }
  }
  function nextLevel() {
    var p = G.pl, l = Z.lv + 1;
    ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; if (c.down) { c.down = false; c.hp = Math.round(c.max * 0.4); } else c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.25)); });      // 咲が、面のあいだに手当てをする
    save(l); setLevel(l); Z.fadeTo = 0; R.snd('potion');
    if (LV[l].boss && hasTalk('yoronjo_boss')) {
      Z.state = 'ready'; Z.boss.a = 0; Z.boss.shown = false;
      R.beginTalk('yoronjo_boss', { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; Z.camTo = 0; Z.boss.a = 1; Z.boss.shown = true; stageBgm(); banner('源泉の主を、封じよ', '#ff8ad0', 150); intro(l); } });
    } else { Z.state = 'play'; if (LV[l].boss) stageBgm(); banner('第 ' + (l + 1) + ' 面　' + LV[l].name, '#bfe4ff', 140); queue('saki', '手当てをしました。次も、気をつけてくださいね。', 150); intro(l); }
  }
  function step() {
    var b = Z.b, i, x, y;
    Z.t++; Z.lvT++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    common();
    if (Z.state === 'play') {
      updPlayer();
      if (Z.state === 'play') { Z.mons.forEach(updMon); if (Z.boss) updBoss(); }
      if (Z.state === 'play') tips();
    } else if (Z.state === 'burst') {      // 源泉があふれる → 同じ面を、新しい並びで
      Z.seq++;
      if (Z.seq % 3 === 0 && Z.seq < 90) { i = Z.burstAt; spark(cpx(i % b.w), cpy(i / b.w | 0) - 6, 4, ['#c070ff', '#ff4ad0', '#2a0f4a'], 2.6, -0.03); }
      if (Z.seq === 84) Z.fadeTo = 1;
      if (Z.seq >= 116) { R.Ease.lost(); setLevel(Z.lv); Z.fadeTo = 0; Z.state = 'play'; Z.inv = 0; banner('もう一度　――　' + LV[Z.lv].name, '#ffb0d8', 130); intro(Z.lv, true); }
    } else if (Z.state === 'sealing') {      // 源泉を、順に封じる
      Z.seq++;
      if (Z.seq > 26 && Z.seq % 5 === 0 && Z.sealQ.length) { i = Z.sealQ.shift(); b.st[i] = 3; x = cpx(i % b.w); y = cpy(i / b.w | 0) - 7; Z.pillars.push({ x: x, y: y, t: 0 }); spark(x, y, 6, ['#7af3ff', '#ffffff'], 1.4, -0.04); if (Z.sealQ.length % 2 === 0) R.snd('seal'); if (!Z.sealQ.length) Z.seq = 1000; }
      if (!Z.sealQ.length && Z.seq < 1000) Z.seq = 1000;
      if (Z.seq >= 1056) { if (Z.boss) { Z.state = 'finish'; Z.seq = 0; } else { Z.state = 'next'; Z.seq = 0; Z.fadeTo = 1; } }
    } else if (Z.state === 'next') { if (Z.fade >= 1) nextLevel(); }
    else if (Z.state === 'finish') {      // 光の鎖で主をしばって、紅蒼交錯でとどめ
      Z.seq++; var B = Z.boss, bx = bossX(), by = bossY();
      if (Z.seq === 1) R.snd('special_blue');
      if (Z.seq === 60) { banner('紅蒼交錯', '#ffffff', 100); R.snd('cross'); Z.white = 0.7; Z.shake = 8; }
      if (Z.seq === 78) { R.snd('finish'); R.snd('boss_die'); B.dead = true; Z.white = 0.5; }
      if (Z.seq > 78 && Z.seq < 150 && Z.seq % 2 === 0) spark(bx + (rng() - 0.5) * 50, by - 20 - rng() * 30, 4, ['#c070ff', '#7af3ff', '#ff8ad0', '#ffffff'], 2.4, -0.05);
      if (B.dead) { B.deadT++; B.a = Math.max(0, 1 - B.deadT / 70); }
      if (Z.seq === 190) { Z.state = 'goal'; if (hasTalk('yoronjo_end')) R.beginTalk('yoronjo_end', { mid: true, onEnd: clear }); else clear(); }
    } else if (Z.state === 'over') { Z.overA++; if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
  }
  function common() {      // 遊んでいる間も、会話の間も進むもの
    var q;
    if (Z.shake > 0) Z.shake *= 0.85; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03); if (Z.white > 0) Z.white = Math.max(0, Z.white - 0.04);
    Z.fade += clamp(Z.fadeTo - Z.fade, -0.05, 0.05); Z.camY += clamp(Z.camTo - Z.camY, -2, 2);
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.vx *= 0.94; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q2) { q2.y -= 0.3; return --q2.t > 0; });
    Z.rings = Z.rings.filter(function (q2) { return ++q2.t < 26; });
    Z.pillars = Z.pillars.filter(function (q2) { return ++q2.t < 60; });
    Z.mons = Z.mons.filter(function (m) { return !(m.dead && m.deadT > 18); });
    if (Z.shot && --Z.shot.t <= 0) Z.shot = null;
    if (Z.claw && --Z.claw.t <= 0) Z.claw = null;
    [Z.him, Z.leo].forEach(function (n) {
      if (n.mode === 'in') { n.x += clamp(n.tx - n.x, -1.1, 1.1); if (Math.abs(n.tx - n.x) < 0.6) { n.x = n.tx; n.mode = 'post'; } }
      if (n.t > 0 && --n.t <= 0) n.pose = null;
    });
    q = Z.part; if (!Z.mv && q.mv) adv(q);
  }
  function clear() { clearProg(); R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key, B = Z.boss;
    Z.camTo = key === 'yoronjo_boss' && G.state === 'talk' ? 72 : 0;      // 主が現れる会話: 画面を下へずらす（盤の上の主が、会話の帯に隠れないように）
    if (key === 'yoronjo') { if (Z.him.mode === 'off' && evDone(tk, 'sisters')) { Z.him.mode = 'in'; Z.leo.mode = 'in'; Z.him.x = -16; Z.leo.x = W + 16; } }
    else if (key === 'yoronjo_boss' && B) { if (!B.shown && evDone(tk, 'boss')) { B.shown = true; R.snd('roar'); Z.shake = 7; stageBgm(); pose(Z.him, 'surprise', 90); pose(Z.leo, 'surprise', 90); } if (B.shown) B.a = Math.min(1, B.a + 0.02); }
    else if (key === 'yoronjo_end') { if (evDone(tk, 'root')) Z.rootA = Math.min(1, Z.rootA + 0.02); }
  }

  // ================================================================ 絵
  function bossX() { var b = Z.b; return b.x0 + 7 * CS; }
  function bossY() { var b = Z.b; return b.y0 + 2 * CS - 5; }
  function digit(g, n, x, y, k, c) {
    var d = DIG[n], r, q; if (!d) return;
    g.fillStyle = '#0c0a1c'; for (r = 0; r < 7; r++) for (q = 0; q < 5; q++) if (d[r].charAt(q) === '1') g.fillRect(x + q * k + 1, y + r * k + 1, k, k);
    g.fillStyle = c; for (r = 0; r < 7; r++) for (q = 0; q < 5; q++) if (d[r].charAt(q) === '1') g.fillRect(x + q * k, y + r * k, k, k);
  }
  var SKY = [['#f0a860', '#ffe2a8', '#e8c890'], ['#d86a5a', '#ffc088', '#d8a880'], ['#6a4494', '#f08a70', '#b07a90'], ['#24246a', '#8a5aa0', '#5a4a88'], ['#080a2c', '#2a2a74', '#2c2c66']];
  var DARK = [0, 0.1, 0.22, 0.36, 0.5];
  // ---- 絵の部品（2026-12-22 に描きこんだ。質感は 61_paint.js）
  var LIME = ['#38362e', '#5a5646', '#7a745e', '#989078', '#b4ac92', '#d2caae', '#efe8cf'], CELLS = null;
  // マスの石。cov = 開けていない石（こけむした石だたみ）、open = 開いた床、rock = 岩。はじめに 1 度だけ描いて、毎コマは貼るだけ
  function cellArt() {
    if (CELLS) return CELLS;
    var P = R.Paint, c = { cov: [], open: [], rock: [] }, i;
    function slab(s, pal, lo, hi, n) {
      return P.bake(CS, CS, pal, function (x, y) {
        var t = 0.5 + (P.vn(x + s * 31, y + s * 17, 8, 8, s) - 0.5) * n + (P.hash(x, y, s) - 0.5) * 0.12;
        if (x === CS - 1 || y === CS - 1) return lo; if (x === 0 || y === 0) return hi; if (x === CS - 2 || y === CS - 2) return lo + 0.2; if (x === 1 || y === 1) t += 0.1;
        return t;
      }, 1);
    }
    function crack(g, s, col) { var x = 4 + (P.hash(s, 1, 7) * 11 | 0), y = 2, k; g.fillStyle = col; for (k = 0; k < 9; k++) { g.fillRect(x, y, 1, 1); y++; if (P.hash(s, k, 8) < 0.6) x += P.hash(s, k, 9) < 0.5 ? -1 : 1; } }
    for (i = 0; i < 6; i++) {
      var k = slab(i + 1, ['#37423a', '#4a564a', '#5a6858', '#687664', '#768472', '#8a9884', '#a4b09a'], 0, 0.92, 0.5), g = k.getContext('2d');
      g.drawImage(P.bake(CS, CS, ['#3f5a40', '#4c6e48', '#5e8652'], (function (s) { return function (x, y) { var m = P.vn(x + s * 23, y + s * 41, 8, 8, s + 40); return x < 1 || y < 1 || x > 17 || y > 17 || m < 0.62 + P.hash(x, y, s) * 0.08 ? null : (m - 0.6) * 3.2; }; })(i + 1), 1), 0, 0);
      if (i % 3 === 1) crack(g, i, '#3a463c');
      c.cov.push(k);
    }
    for (i = 0; i < 4; i++) { k = slab(i + 21, ['#1a1828', '#232137', '#2b2942', '#33304c', '#3d3a5a'], 0.02, 0.62, 0.62); g = k.getContext('2d'); if (i === 2) crack(g, i + 5, '#1c1a2c'); c.open.push(k); }
    for (i = 0; i < 3; i++) (function (s) {      // 岩: 角ばった形。面ごとに明るさがちがう
      var poly = [[[2, 17], [3, 9], [7, 3], [13, 3], [17, 8], [18, 17]], [[1, 17], [4, 7], [10, 2], [15, 5], [18, 12], [18, 17]], [[2, 17], [2, 11], [6, 5], [12, 4], [16, 7], [18, 17]]][s], mx = [9, 10, 10][s], my = [8, 7, 9][s];
      function inside(x, y) { var c0 = false, m, n; for (m = 0, n = poly.length - 1; m < poly.length; n = m++) if ((poly[m][1] > y) !== (poly[n][1] > y) && x < (poly[n][0] - poly[m][0]) * (y - poly[m][1]) / (poly[n][1] - poly[m][1]) + poly[m][0]) c0 = !c0; return c0; }
      k = P.bake(CS, CS, ['#26241f', '#403d33', '#5a5647', '#746f5c', '#8e8872', '#aaa38a'], function (x, y) {
        if (!inside(x + 0.5, y + 0.5)) return null;
        var t = y < my - Math.abs(x - mx) * 0.35 ? 0.86 : x < mx + (y - my) * 0.25 ? 0.58 : 0.3; t += (P.hash(x, y, s) - 0.5) * 0.18 - (y > 15 ? 0.16 : 0);
        return !inside(x + 1.5, y + 0.5) || !inside(x + 0.5, y + 1.5) ? 0.06 : t;
      }, 1); var c1 = c.rock[s] = R.mk(CS, CS); g = c1.getContext('2d'); g.fillStyle = 'rgba(8,6,20,0.55)'; g.fillRect(2, 16, 17, 3); g.drawImage(k, 0, 0); g.fillStyle = '#3f6440'; g.fillRect(11, 14, 5, 2); g.fillStyle = '#5a8650'; g.fillRect(12, 13, 3, 1); g.fillRect(3, 15, 3, 1);
    })(i);
    CELLS = c; return c;
  }
  function shrine(g, x, y) {      // 小さな社（2x2 マスのぶん。x, y = 左上）
    var i; g.fillStyle = 'rgba(8,6,20,0.4)'; g.fillRect(x + 1, y + 35, 38, 5);
    R.Paint.put(g, R.Paint.tex('rock', LIME, { seed: 34, cw: 16, ch: 256 / 24, crack: 1 }), x + 3, y + 30, 34, 8); g.fillStyle = '#efe8cf'; g.fillRect(x + 3, y + 30, 34, 1);      // 石の台
    g.fillStyle = '#5a3a2a'; g.fillRect(x + 9, y + 14, 22, 17); g.fillStyle = '#7a5238'; for (i = 0; i < 4; i++) g.fillRect(x + 9 + i * 7, y + 14, 1, 17); g.fillStyle = '#3e261c'; g.fillRect(x + 9, y + 14, 22, 2);
    g.fillStyle = '#1e1210'; g.fillRect(x + 15, y + 18, 10, 13); g.fillStyle = '#8a5a3a'; g.fillRect(x + 19, y + 18, 2, 13); g.fillStyle = '#ffdc8a'; g.fillRect(x + 16, y + 20, 2, 3); g.fillRect(x + 22, y + 20, 2, 3);
    for (i = 0; i < 13; i++) { var w = 4 + i * 2.9; g.fillStyle = i % 3 === 0 ? '#d8604e' : i % 3 === 1 ? '#b84440' : '#983438'; g.fillRect(Math.round(x + 20 - w / 2), y + 2 + i, Math.round(w), 1); }      // かわら屋根
    g.fillStyle = '#6a2228'; g.fillRect(x + 1, y + 15, 38, 1); g.fillStyle = '#f0a080'; g.fillRect(x + 1, y + 14, 38, 1); g.fillStyle = '#ffd24a'; g.fillRect(x + 18, y + 1, 4, 2); g.fillRect(x + 1, y + 13, 2, 2); g.fillRect(x + 37, y + 13, 2, 2);
    g.fillStyle = '#e8dcb0'; g.fillRect(x + 12, y + 16, 16, 1); g.fillStyle = '#ffffff'; g.fillRect(x + 14, y + 17, 1, 3); g.fillRect(x + 25, y + 17, 1, 3);      // しめなわ
  }
  function paintBg(l) {
    var g = gBg, b = Z.b, rnd = R.rng(300 + l * 17), S = SKY[l], P = R.Paint, i, x, y, k, gr, x0 = b.x0, y0 = b.y0, bw = b.w * CS, bh = b.h * CS, HY = 50, GY = 66, sunX = [368, 344, 320, 0, 240][l], sunY = [28, 36, 46, 0, 26][l], day = l < 3, SEA = P.mix(S[2], '#1c4a80', [0.5, 0.42, 0.4, 0.5, 0.45][l]);
    var wall = P.tex('rock', LIME, { seed: 31, cw: 16, ch: 256 / 24, crack: 1.1 }), grass = P.tex('grass', ['#2a4228', '#365230', '#446438', '#547840', '#6a924e', '#8cb062'], { seed: 32, h: 4, n: 3000, flower: ['#f6e27a', '#ffffff', '#f4a8c8'], fn: 34 });
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1;
    g.drawImage(P.bake(W, HY, P.ramp(S[0], S[1], 10), function (px, py) { return py / (HY - 1); }, 1.3), 0, 0);      // 空
    if (l >= 3) for (i = 0; i < 70; i++) { g.fillStyle = 'rgba(255,255,255,' + (0.3 + rnd() * 0.6) + ')'; x = rnd() * W | 0; y = rnd() * 44 | 0; g.fillRect(x, y, 1, 1); if (i % 12 === 0) { g.fillRect(x - 1, y, 3, 1); g.fillRect(x, y - 1, 1, 3); } }
    if (l === 4) { gr = g.createRadialGradient(240, 26, 4, 240, 26, 60); gr.addColorStop(0, 'rgba(160,210,255,0.7)'); gr.addColorStop(1, 'rgba(160,210,255,0)'); g.fillStyle = gr; g.fillRect(170, 0, 140, HY); g.fillStyle = '#d8eeff'; g.beginPath(); g.arc(240, 26, 20, 0, PI * 2); g.fill(); g.fillStyle = '#a8cff0'; [[233, 21, 5], [247, 31, 3], [246, 17, 2], [236, 35, 2], [228, 29, 2]].forEach(function (q) { g.beginPath(); g.arc(q[0], q[1], q[2], 0, PI * 2); g.fill(); }); }
    else if (day) { gr = g.createRadialGradient(sunX, sunY, 2, sunX, sunY, 60); gr.addColorStop(0, 'rgba(255,240,200,0.9)'); gr.addColorStop(1, 'rgba(255,220,160,0)'); g.fillStyle = gr; g.fillRect(sunX - 60, 0, 120, HY); g.fillStyle = '#fff6da'; g.beginPath(); g.arc(sunX, sunY, 9, 0, PI * 2); g.fill(); }
    // 雲（日の当たる側が明るい）
    function cloud(cx, cy, n, wd, a) {
      var Q = [], q, cw = wd + 24, ch = 22, lit = P.mix(S[1], '#ffffff', day ? 0.62 : 0.16), mid = P.mix(S[0], S[1], day ? 0.7 : 0.55), low = P.mix(S[0], S[1], 0.32);
      for (q = 0; q < n; q++) Q.push([12 + wd * (q + 0.5) / n, 15 - Math.sin((q + 0.5) / n * PI) * (4 + rnd() * 4), 4 + rnd() * 4.5]);
      g.globalAlpha = a; g.drawImage(P.bake(cw, ch, [low, mid, P.mix(mid, lit, 0.55), lit], function (px, py) { var best = null, d, m; if (py > 16) return null; for (m = 0; m < n; m++) { d = Math.pow(px - Q[m][0], 2) + Math.pow(py - Q[m][1], 2); if (d < Q[m][2] * Q[m][2]) { d = 0.62 - (py - Q[m][1]) / Q[m][2] * 0.5 + (px - Q[m][0]) / Q[m][2] * (day ? 0.16 : 0); if (best === null || d > best) best = d; } } return best; }, 0.8), Math.round(cx - cw / 2), Math.round(cy - 11)); g.globalAlpha = 1;
    }
    cloud(150, 34, 7, 70, day ? 0.9 : 0.5); cloud(262, 41, 6, 52, day ? 0.8 : 0.4); cloud(430, 38, 6, 60, day ? 0.85 : 0.45); cloud(36, 40, 6, 58, day ? 0.8 : 0.4); if (l < 2) cloud(206, 19, 5, 40, 0.7);
    // 海: 沖ほど空の色、手前は深い色。太陽と月の光の道、リーフの白い波
    g.drawImage(P.bake(W, GY - HY, P.ramp(P.mix(SEA, S[1], 0.5), SEA, 6), function (px, py) { return py / (GY - HY) * 0.9 + (P.vn(px, py * 6, 16, 8, 5) - 0.5) * 0.5; }, 1), 0, HY);
    if (sunY) for (i = 0; i < 190; i++) { y = HY + 1 + (rnd() * 14 | 0); x = sunX + (rnd() - 0.5) * (14 + (y - HY) * 5) | 0; g.fillStyle = day ? (rnd() < 0.5 ? '#fff4d0' : '#ffd890') : (rnd() < 0.5 ? '#eaf6ff' : '#9cc4f0'); g.fillRect(x, y, 2 + (rnd() * 4 | 0), 1); }
    for (i = 0; i < 60; i++) { g.fillStyle = 'rgba(255,255,255,' + (day ? 0.4 : 0.2) + ')'; g.fillRect(rnd() * W | 0, HY + 2 + (rnd() * 13 | 0), 2 + (rnd() * 5 | 0), 1); }
    for (x = 0; x < W; x += 2) { y = 60 + Math.round(Math.sin(x * 0.05) * 1.2 + Math.sin(x * 0.013) * 1.4); g.fillStyle = 'rgba(255,255,255,' + (0.5 + 0.4 * rnd()) * (day ? 1 : 0.6) + ')'; if (rnd() < 0.8) g.fillRect(x, y, 2, 1); }
    g.fillStyle = P.mix(SEA, S[0], 0.42); for (x = 96; x < 236; x++) { y = Math.sin((x - 96) / 140 * PI) * (5 + 3 * Math.sin(x * 0.07)) + P.vn(x, 3, 8, 8, 2) * 1.6; g.fillRect(x, HY + 1 - Math.round(y), 1, Math.round(y)); }      // 沖の島かげ
    // 城跡の草地（遠くは空の色が少しまざる）
    P.put(g, grass, 0, GY, W, H - GY, 0, 0);
    gr = g.createLinearGradient(0, GY, 0, 150); gr.addColorStop(0, S[1] + '66'); gr.addColorStop(1, S[1] + '00'); g.fillStyle = gr; g.fillRect(0, GY, W, 84);
    gr = g.createLinearGradient(0, 170, 0, H); gr.addColorStop(0, 'rgba(10,20,24,0)'); gr.addColorStop(1, 'rgba(10,20,24,0.42)'); g.fillStyle = gr; g.fillRect(0, 170, W, H - 170);
    // 石垣: (xa, ya) から (xb, yb) まで。y は下のはし、hh は高さ
    function seg(xa, ya, xb, yb, hh, jag) {
      var X, Y, h1; for (X = xa; X < xb; X++) {
        Y = Math.round(ya + (yb - ya) * (X - xa) / (xb - xa)); h1 = Math.round(hh + (P.vn(X, 7, 32, 32, 9) - 0.5) * (jag || 0)); if (h1 < 2) continue;
        g.fillStyle = 'rgba(8,14,20,0.35)'; g.fillRect(X, Y, 1, 3); g.drawImage(wall, X % 256, 64, 1, h1, X, Y - h1, 1, h1);
        g.fillStyle = 'rgba(20,18,40,0.3)'; g.fillRect(X, Y - Math.round(h1 * 0.35), 1, Math.round(h1 * 0.35)); g.fillStyle = '#efe8cf'; g.fillRect(X, Y - h1, 1, 1); if (P.hash(X >> 2, Y, 4) < 0.3) { g.fillStyle = '#5a8a4c'; g.fillRect(X, Y - h1 - 1, 1, 2); }
      }
    }
    function shrub(cx, cy, w1, h1, col, sd) { var c = P.bush(w1, h1, ['#16301f', '#1f4428', '#2c5c32', '#3e7a3e', '#5a9a4c', '#86bc5c'], sd), j; g.fillStyle = 'rgba(8,14,20,0.32)'; g.beginPath(); g.ellipse(cx, cy, w1 * 0.42, 3, 0, 0, PI * 2); g.fill(); g.drawImage(c, Math.round(cx - w1 / 2), Math.round(cy - h1 + 2)); if (col) for (j = 0; j < w1 / 4; j++) { x = cx + (P.hash(j, sd, 1) - 0.5) * w1 * 0.66 | 0; y = cy - h1 * (0.25 + P.hash(j, sd, 2) * 0.45) | 0; g.fillStyle = col; g.fillRect(x - 1, y, 3, 2); g.fillRect(x, y - 1, 1, 4); g.fillStyle = '#ffe89a'; g.fillRect(x, y, 1, 1); } }
    function tree(tx, ty, w1, h1, sd) {      // ガジュマル: 太い幹と、たれさがる根
      var j, X; g.fillStyle = 'rgba(8,14,20,0.34)'; g.beginPath(); g.ellipse(tx + 4, ty, w1 * 0.46, 5, 0, 0, PI * 2); g.fill();
      [[-7, 3, 0.3], [-3, 5, 0], [3, 4, -0.1], [8, 2, -0.35]].forEach(function (q, m) { for (j = 0; j < 26; j++) { X = tx + q[0] + q[2] * (j - 13) * 0.7 + Math.sin(j * 0.5 + m) * 0.8; g.fillStyle = '#2c1f1c'; g.fillRect(X | 0, ty - j, q[1] + (j < 3 ? 2 : 0), 1); g.fillStyle = m === 1 ? '#7a5e4c' : '#5a4438'; g.fillRect(X | 0, ty - j, Math.max(1, q[1] - 2), 1); } });
      for (j = 0; j < 9; j++) { X = tx - w1 * 0.36 + j * w1 * 0.09 | 0; g.fillStyle = '#4a382e'; g.fillRect(X, ty - 24, 1, 8 + (P.hash(j, sd, 6) * 15 | 0)); }
      g.drawImage(P.bush(w1, h1, ['#12281c', '#1a3a24', '#26502c', '#366c38', '#4e8c46', '#7cb458'], sd), Math.round(tx - w1 / 2), Math.round(ty - 18 - h1 * 0.76));
    }
    function sotetsu(tx, ty, k1) {      // ソテツ
      var j, m, X, Y; g.fillStyle = 'rgba(8,14,20,0.32)'; g.beginPath(); g.ellipse(tx, ty, 9 * k1, 2.6, 0, 0, PI * 2); g.fill();
      for (j = 0; j < 9 * k1; j++) { g.fillStyle = j % 2 ? '#5a4634' : '#3c2e24'; g.fillRect(tx - 3, ty - j, 6, 1); } Y = ty - 9 * k1;
      for (m = 0; m < 11; m++) { var an = -PI * (0.02 + m / 10 * 0.96), L1 = (14 + P.hash(m, tx, 3) * 5) * k1; for (j = 0; j < L1; j++) { X = tx + Math.cos(an) * j; var Y1 = Y + Math.sin(an) * j * 0.8 + j * j * 0.03 / k1; g.fillStyle = j > L1 * 0.6 ? '#7ab050' : m % 2 ? '#3c7a40' : '#2a5a34'; g.fillRect(X | 0, Y1 | 0, 1, 1); if (j % 2) g.fillRect(X | 0, (Y1 | 0) + 1, 1, 1); } }
    }
    function crate(tx, ty) { g.fillStyle = 'rgba(8,6,20,0.45)'; g.fillRect(tx - 1, ty - 1, 18, 3); g.fillStyle = '#241e34'; g.fillRect(tx, ty - 13, 15, 13); g.fillStyle = '#37304e'; g.fillRect(tx + 1, ty - 12, 13, 10); g.fillStyle = '#5a5078'; g.fillRect(tx, ty - 13, 15, 2); g.fillRect(tx, ty - 13, 1, 13); g.fillStyle = '#1a1526'; g.fillRect(tx + 6, ty - 11, 3, 10); g.fillStyle = '#8a7ab0'; g.fillRect(tx + 1, ty - 11, 1, 1); g.fillRect(tx + 13, ty - 11, 1, 1); g.fillStyle = '#d890ff'; g.fillRect(tx + 3, ty - 7, 2, 2); g.fillRect(tx + 11, ty - 7, 2, 2); }
    function lantern(tx, ty) { g.fillStyle = 'rgba(8,14,20,0.35)'; g.beginPath(); g.ellipse(tx, ty, 8, 2.4, 0, 0, PI * 2); g.fill(); g.fillStyle = '#7a745e'; g.fillRect(tx - 2, ty - 13, 5, 12); g.fillStyle = '#b4ac92'; g.fillRect(tx - 2, ty - 13, 2, 12); g.fillStyle = '#989078'; g.fillRect(tx - 5, ty - 3, 11, 3); g.fillStyle = '#d2caae'; g.fillRect(tx - 5, ty - 3, 11, 1); g.fillStyle = '#989078'; g.fillRect(tx - 5, ty - 21, 11, 8); g.fillStyle = '#5a5646'; g.fillRect(tx - 5, ty - 14, 11, 1); g.fillStyle = '#ffd86a'; g.fillRect(tx - 3, ty - 19, 6, 4); g.fillStyle = '#fff6cc'; g.fillRect(tx - 1, ty - 18, 2, 2); g.fillStyle = '#d2caae'; g.fillRect(tx - 7, ty - 23, 15, 2); g.fillRect(tx - 4, ty - 25, 9, 2); g.fillRect(tx - 1, ty - 27, 3, 2); }
    seg(0, GY + 3, W, GY + 3, 9, 12);      // 崖のふちの石垣（ところどころ くずれている）
    for (i = 0; i < 7; i++) shrub(20 + i * 74 + (rnd() * 20 | 0), GY + 7 + (rnd() * 5 | 0), 24 + (rnd() * 12 | 0), 12 + (rnd() * 5 | 0), i % 3 === 0 ? '#e8508a' : null, 60 + i);
    // 左右の一段高い所と、その石垣
    tree(30, 112, 66, 40, 71); tree(456, 110, 62, 38, 72); sotetsu(74, 104, 1); sotetsu(408, 104, 0.9);
    k = [14, 18, 20, 20, 22][l]; seg(0, 136, 88, 118, k, 5); seg(392, 118, 480, 136, k, 5);
    shrub(10, 140, 26, 14, '#ff5a5a', 81); shrub(70, 128, 22, 11, null, 82); shrub(402, 127, 22, 11, '#ff5a5a', 83); shrub(466, 141, 28, 14, null, 84);
    for (i = 0; i < 16; i++) { x = rnd() * W | 0; y = 150 + (rnd() * 110 | 0); if (x > x0 - 14 && x < x0 + bw + 12 && y < y0 + bh + 20) continue; k = 5 + (rnd() * 6 | 0); g.fillStyle = 'rgba(8,14,20,0.32)'; g.fillRect(x, y + 3, k + 2, 1); g.drawImage(wall, (i * 16) % 240, (i * 21) % 230, k, 4, x, y - 1, k, 4); g.fillStyle = '#efe8cf'; g.fillRect(x + 1, y - 1, k - 2, 1); }
    // 石だたみの道（第 1 面は石段）
    if (l === 0) for (i = 0; y0 + bh + 16 + i * 9 < H; i++) { y = y0 + bh + 16 + i * 9; k = 34 + i * 3; g.drawImage(wall, 0, 100 + i * 9, k * 2, 9, 240 - k, y, k * 2, 9); g.fillStyle = '#efe8cf'; g.fillRect(240 - k, y, k * 2, 1); g.fillStyle = 'rgba(20,18,40,0.42)'; g.fillRect(240 - k, y + 5, k * 2, 4); }
    else for (y = y0 + bh + 14; y < H; y++) { k = Math.round(26 + (y - y0 - bh) * 0.35 + (P.hash(1, y >> 1, 3) - 0.5) * 4); g.drawImage(P.tex('rock', ['#3e3c34', '#5a5648', '#746e5a', '#8a846c', '#a49c82', '#c4bca0'], { seed: 35, cw: 32, ch: 256 / 20, crack: 1.4 }), 0, y - 60, k * 2, 1, 240 - k, y, k * 2, 1); }
    // 盤の台（石垣の上に、石だたみの盤がのっている）
    g.fillStyle = 'rgba(8,14,20,0.4)'; g.fillRect(x0 - 12, y0 + bh + 17, bw + 26, 4); g.fillRect(x0 + bw + 10, y0 - 4, 4, bh + 22);
    P.put(g, wall, x0 - 10, y0 - 10, bw + 20, bh + 28, 0, 0); g.fillStyle = 'rgba(20,18,40,0.44)'; g.fillRect(x0 - 10, y0 + bh + 10, bw + 20, 8);
    g.fillStyle = '#efe8cf'; g.fillRect(x0 - 10, y0 - 10, bw + 20, 1); g.fillRect(x0 - 10, y0 - 10, 1, bh + 20); g.fillRect(x0 - 10, y0 + bh + 9, bw + 20, 1); g.fillStyle = 'rgba(20,18,40,0.5)'; g.fillRect(x0 + bw + 9, y0 - 9, 1, bh + 27);
    for (i = 0; i < 26; i++) { x = x0 - 9 + (rnd() * (bw + 14) | 0); y = rnd() < 0.5 ? y0 - 9 + (rnd() * 5 | 0) : y0 + bh + 3 + (rnd() * 6 | 0); g.fillStyle = i % 2 ? '#5a8a4c' : '#78a85a'; g.fillRect(x, y, 3 + (rnd() * 4 | 0), 1); g.fillRect(x + 1, y + 1, 2, 1); }
    g.fillStyle = '#14121e'; g.fillRect(x0 - 2, y0 - 2, bw + 4, bh + 4);
    lantern(x0 - 24, y0 + 24); lantern(x0 + bw + 24, y0 + 24); crate(8, 252); crate(26, 256); crate(450, 254);
    if (l === 3) LV[3].holes.forEach(function (q) { P.put(g, grass, x0 + q[0] * CS, y0 + q[1] * CS, q[2] * CS, q[3] * CS); shrine(g, x0 + q[0] * CS, y0 + q[1] * CS); });
    if (l === 4) P.put(g, P.tex('rock', ['#120c1e', '#1c1430', '#281c42', '#362856', '#48386e'], { seed: 36, cw: 16, ch: 256 / 20, crack: 1.2 }), x0 + 5 * CS, y0, 4 * CS, 2 * CS);
    if (DARK[l]) { g.fillStyle = 'rgba(14,8,50,' + DARK[l] + ')'; g.fillRect(0, GY - 8, W, H - GY + 8); }
    // 灯ろうの明かり（暗くしたあとに重ねる）
    if (l > 0) [[x0 - 24, y0 + 8], [x0 + bw + 24, y0 + 8]].concat(l === 3 ? LV[3].holes.map(function (q) { return [x0 + (q[0] + 1) * CS, y0 + q[1] * CS + 22]; }) : []).forEach(function (q) { var a = 0.16 + DARK[l] * 0.7; gr = g.createRadialGradient(q[0], q[1], 1, q[0], q[1], 34); gr.addColorStop(0, 'rgba(255,214,120,' + a + ')'); gr.addColorStop(1, 'rgba(255,180,80,0)'); g.save(); g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(q[0] - 34, q[1] - 34, 68, 68); g.restore(); });
  }
  function drawBoss(g, t) {
    var B = Z.boss, bx = bossX(), by = bossY(), sw = Math.sin(t * 0.03) * 2, a = B.a, k, ang, ex, ey, rage = B.act === 'claw', fin = Z.state === 'finish' || Z.state === 'sealing', i;
    if (a <= 0.01) return;
    g.save(); g.globalAlpha = a;
    if (fin) { bx += (Math.random() - 0.5) * 2; }
    g.fillStyle = '#12061f'; g.beginPath(); g.ellipse(bx, by - 2, 38, 7, 0, 0, PI * 2); g.fill(); g.strokeStyle = '#8a3ad8'; g.lineWidth = 1; g.stroke();      // 源泉の穴
    g.strokeStyle = '#2a1050'; g.lineWidth = 4; g.lineCap = 'round';      // うで（4 本）
    for (k = 0; k < 4; k++) { ang = (k < 2 ? -1 : 1); ex = bx + ang * (30 + (k % 2) * 12) + Math.sin(t * 0.05 + k * 1.7) * 4; ey = by - 10 - (k % 2) * 18 + Math.cos(t * 0.04 + k) * 4 - (rage ? 8 : 0); g.beginPath(); g.moveTo(bx + ang * 14, by - 16); g.quadraticCurveTo(bx + ang * 26, by - 34 - (k % 2) * 6, ex, ey); g.stroke(); g.fillStyle = rage ? '#ff5a7a' : '#8a3ad8'; g.fillRect(ex - 1, ey - 1, 3, 3); }
    g.fillStyle = '#1c0b33'; g.beginPath(); g.ellipse(bx - 18 + sw * 0.5, by - 10, 14, 12, 0, 0, PI * 2); g.ellipse(bx + 18 + sw * 0.5, by - 10, 14, 12, 0, 0, PI * 2); g.fill();
    g.beginPath(); g.ellipse(bx + sw, by - 22, 24, 22, 0, 0, PI * 2); g.fill();
    g.strokeStyle = '#6a2ab8'; g.lineWidth = 1; g.beginPath(); g.ellipse(bx + sw, by - 22, 24, 22, 0, PI * 1.05, PI * 1.95); g.stroke();
    g.fillStyle = '#3a1a66'; g.beginPath(); g.moveTo(bx - 16 + sw, by - 36); g.lineTo(bx - 24 + sw, by - 54); g.lineTo(bx - 7 + sw, by - 42); g.closePath(); g.fill(); g.beginPath(); g.moveTo(bx + 16 + sw, by - 36); g.lineTo(bx + 24 + sw, by - 54); g.lineTo(bx + 7 + sw, by - 42); g.closePath(); g.fill();      // 角
    g.fillStyle = rage ? '#ff3a5a' : fin ? '#7af3ff' : '#ffd24a';      // 目
    g.beginPath(); g.ellipse(bx - 9 + sw, by - 26, 5, (t % 180) < 6 ? 0.8 : 3, 0.2, 0, PI * 2); g.ellipse(bx + 9 + sw, by - 26, 5, (t % 180) < 6 ? 0.8 : 3, -0.2, 0, PI * 2); g.fill();
    g.fillStyle = '#12061f'; g.fillRect(bx - 10 + sw, by - 28, 2, 4); g.fillRect(bx + 8 + sw, by - 28, 2, 4);
    g.fillStyle = '#ff4ad0'; for (i = -3; i <= 3; i++) g.fillRect(bx + i * 3 + sw, by - 15 + (i % 2 ? 1 : 0), 2, 2);      // 口
    if (B.act === 'summon') { g.fillStyle = '#c070ff'; for (i = 0; i < 6; i++) g.fillRect(bx - 30 + i * 12, by - 4 + ((t + i * 7) % 20) * 0.6, 2, 3); }
    if (Z.state === 'finish') {      // 光の鎖
      var u = Math.min(1, Z.seq / 50); g.globalAlpha = a * Math.min(1, Z.seq / 20); g.strokeStyle = '#7af3ff'; g.lineWidth = 2;
      for (k = 0; k < 4; k++) { g.beginPath(); g.moveTo(bx - 44 * u, by - 6 - k * 12); g.lineTo(bx + 44 * u, by - 42 + k * 12); g.stroke(); }
      g.strokeStyle = '#ffffff'; g.lineWidth = 1; for (k = 0; k < 4; k++) { g.beginPath(); g.moveTo(bx - 44 * u, by - 6 - k * 12); g.lineTo(bx + 44 * u, by - 42 + k * 12); g.stroke(); }
    }
    g.restore();
  }
  function draw() {
    var g = gLo, h = gHi, b = Z.b, t = Z.t + Z.idleT, i, x, y, s, hs, open, B = Z.boss, c, u, k;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.globalAlpha = 1; h.clearRect(0, 0, W, H); h.imageSmoothingEnabled = false;
    g.drawImage(cvBg, 0, 0); var CA = cellArt();
    for (i = 0; i < 16; i++) { u = Math.sin(t * 0.05 + i * 2.3); if (u < 0.2) continue; g.fillStyle = 'rgba(255,255,255,' + u * (Z.lv < 3 ? 0.8 : 0.5) + ')'; g.fillRect((hash(i * 7 + (t >> 6) * 31) * W) | 0, 52 + (hash(i * 13 + (t >> 6)) * 12 | 0), 2 + (i % 3), 1); }      // 海のきらめき
    if (Z.lv >= 2) for (i = 0; i < 12; i++) { u = Math.sin(t * 0.04 + i * 1.9); if (u < 0) continue; x = (i % 2 ? 396 + hash(i * 5) * 76 : 6 + hash(i * 5) * 78) + Math.sin(t * 0.013 + i) * 8; y = 146 + hash(i * 9) * 90 + Math.cos(t * 0.017 + i * 2) * 6; g.fillStyle = 'rgba(214,255,130,' + 0.22 * u + ')'; g.fillRect((x | 0) - 1, (y | 0) - 1, 3, 3); g.fillStyle = 'rgba(240,255,190,' + u + ')'; g.fillRect(x | 0, y | 0, 1, 1); }      // ほたる
    if (Z.rootA > 0) {      // 源泉の「根」: 南東（赤崎）のほうへ続く光のすじ
      g.save(); g.globalAlpha = Z.rootA * (0.6 + 0.3 * Math.sin(t * 0.1)); g.strokeStyle = '#c070ff'; g.lineWidth = 2; g.beginPath(); g.moveTo(b.x0 + b.w * CS + 8, b.y0 + 4 * CS);
      for (i = 1; i <= 8; i++) g.lineTo(b.x0 + b.w * CS + 8 + i * 12, b.y0 + 4 * CS + i * 7 + Math.sin(i * 1.7) * 4); g.stroke(); g.strokeStyle = '#ffffff'; g.lineWidth = 0.6; g.stroke(); g.restore();
    }
    // マス
    for (i = 0; i < b.n; i++) {
      if (b.hole[i]) continue;
      x = b.x0 + (i % b.w) * CS; y = b.y0 + (i / b.w | 0) * CS; hs = hash(i * 7 + b.seed); s = b.st[i]; open = Z.pre ? (b.rock[i] || i === Z.cy * b.w + Z.cx || i === Z.part.cy * b.w + Z.part.cx) : ((s === 1 && Z.t >= b.rt[i]) || s === 4 || b.rock[i]);      // pre = はじめの会話のあいだ（まだ 1 歩めを踏んだだけ）
      if (open) {
        g.drawImage(CA.open[(hs * 4) | 0], x, y);
        if (b.rock[i]) {      // 岩（通れない。数にも入らない）
          g.drawImage(CA.rock[(hs * 3) | 0], x, y);
          continue;
        }
        if (b.num[i]) digit(g, b.num[i], x + 5, y + 3, 2, s === 4 ? '#6a6488' : NUMC[b.num[i]]);
        if (s === 4) { g.fillStyle = 'rgba(120,60,200,' + (0.42 + 0.1 * Math.sin(t * 0.08 + hs * 9)) + ')'; g.fillRect(x, y, CS, CS); g.fillStyle = 'rgba(210,160,255,0.5)'; u = t * 0.06 + hs * 20; g.fillRect(x + 9 + Math.cos(u) * 6, y + 9 + Math.sin(u) * 6, 2, 2); g.fillRect(x + 9 - Math.cos(u) * 5, y + 9 - Math.sin(u) * 5, 2, 1); }
        else if (Z.t - b.rt[i] < 6 && b.rt[i]) { g.fillStyle = 'rgba(255,255,255,' + (0.5 - (Z.t - b.rt[i]) * 0.08) + ')'; g.fillRect(x, y, CS, CS); }
      } else {
        g.drawImage(CA.cov[(hs * 6) | 0], x, y);
        u = Math.max(0, Math.sin(t * 0.04 + hs * 40)) * 0.14; if (u > 0.01) { g.fillStyle = 'rgba(150,80,220,' + u + ')'; g.fillRect(x + 2, y + 2, CS - 4, CS - 4); }      // 瘴気のゆらぎ（どのマスも同じ。源泉の場所は教えない）
        if (s === 3) { u = 0.35 + 0.2 * Math.sin(t * 0.1 + hs * 6); g.fillStyle = 'rgba(122,243,255,' + u + ')'; g.fillRect(x + 1, y + 1, CS - 2, CS - 2); g.strokeStyle = '#7af3ff'; g.lineWidth = 1; g.beginPath(); g.arc(x + 10, y + 10, 7.5, 0, PI * 2); g.stroke(); }
        if (s === 2 || s === 3) {      // 札
          g.fillStyle = 'rgba(0,0,0,0.35)'; g.fillRect(x + 8, y + 4, 6, 13); g.fillStyle = '#f6f0dc'; g.fillRect(x + 7, y + 3, 6, 13);
          g.fillStyle = s === 3 ? '#d89a1a' : '#e03a4a'; g.fillRect(x + 9, y + 5, 2, 2); g.fillRect(x + 8, y + 8, 4, 1); g.fillRect(x + 9, y + 10, 2, 4);
        }
      }
      if (Z.show && b.mine[i] && s !== 3) { u = Math.min(1, Z.seq / 20); g.fillStyle = 'rgba(30,8,50,' + 0.85 * u + ')'; g.beginPath(); g.arc(x + 10, y + 10, 7, 0, PI * 2); g.fill(); g.fillStyle = 'rgba(255,74,208,' + u + ')'; g.beginPath(); g.arc(x + 10, y + 10, 2.5 + Math.sin(t * 0.3 + i) * 1, 0, PI * 2); g.fill(); }
    }
    // 主の予告（爪の通り道・霧）
    if (B && B.act && B.cells) {
      u = 1 - B.actT / B.actL;
      B.cells.forEach(function (ci) {
        var X = b.x0 + (ci % b.w) * CS, Y = b.y0 + (ci / b.w | 0) * CS;
        if (B.act === 'claw') { g.fillStyle = 'rgba(255,50,80,' + (0.14 + 0.3 * u * (0.6 + 0.4 * Math.sin(t * 0.5))) + ')'; g.fillRect(X, Y, CS, CS); g.fillStyle = 'rgba(255,120,140,' + (0.4 + 0.5 * u) + ')'; g.fillRect(X, Y, CS, 1); g.fillRect(X, Y + CS - 1, CS, 1); }
        else { g.fillStyle = 'rgba(150,80,230,' + (0.12 + 0.34 * u) + ')'; g.fillRect(X, Y, CS, CS); }
      });
    }
    if (Z.claw) Z.claw.cells.forEach(function (ci) { var X = b.x0 + (ci % b.w) * CS, Y = b.y0 + (ci / b.w | 0) * CS; g.fillStyle = 'rgba(255,255,255,' + (Z.claw.t / 16) * 0.8 + ')'; g.fillRect(X, Y + 6, CS, 3); g.fillRect(X + 6, Y, 3, CS); g.fillStyle = 'rgba(255,60,100,' + (Z.claw.t / 16) * 0.6 + ')'; g.fillRect(X, Y, CS, CS); });
    if (B) drawBoss(g, t);
    // 上の層: 目の前のマスのしるし・足もとの数字・魔物・効果
    if (Z.state === 'play' || Z.state === 'ready') {
      x = Z.cx + Z.dx; y = Z.cy + Z.dy;
      if (cellOk(x, y) && !Z.mv && !Z.pre) { c = COL[G.pl.who]; k = (t >> 4) % 2; var X0 = b.x0 + x * CS - k, Y0 = b.y0 + y * CS - k, Sz = CS + k * 2; h.fillStyle = b.st[y * b.w + x] === 1 ? 'rgba(255,255,255,0.35)' : c; [[0, 0, 5, 1], [0, 0, 1, 5], [Sz - 5, 0, 5, 1], [Sz - 1, 0, 1, 5], [0, Sz - 1, 5, 1], [0, Sz - 5, 1, 5], [Sz - 5, Sz - 1, 5, 1], [Sz - 1, Sz - 5, 1, 5]].forEach(function (q) { h.fillRect(X0 + q[0], Y0 + q[1], q[2], q[3]); }); }
      if (Z.state === 'play' && !Z.pre) {      // マウスでさしているマス・待っている注文・指の長押し
        var box = function (ci, col, a) { var X = b.x0 + (ci % b.w) * CS, Y = b.y0 + (ci / b.w | 0) * CS; h.globalAlpha = a; h.fillStyle = col; h.fillRect(X, Y, CS, 1); h.fillRect(X, Y + CS - 1, CS, 1); h.fillRect(X, Y, 1, CS); h.fillRect(X + CS - 1, Y, 1, CS); h.globalAlpha = 1; };
        Z.ord.forEach(function (o, m) { if (o.k === 'hit') return; box(o.i, ORDC[o.k], m ? 0.55 : 0.6 + 0.4 * Math.abs(Math.sin(t * 0.2))); });
        if (ptr.mouse && (c = cellAt(ptr.x, ptr.y)) >= 0) box(c, '#ffffff', 0.85);
        if (ptr.hold && (c = cellAt(ptr.hold.x, ptr.hold.y)) >= 0) { box(c, '#ffe08a', 0.9); if (!ptr.hold.done) { h.fillStyle = '#ffe08a'; h.fillRect(b.x0 + (c % b.w) * CS + 1, b.y0 + (c / b.w | 0) * CS + CS - 4, Math.round((CS - 2) * Math.min(1, ptr.hold.t / HOLD_T)), 3); } }
      }
    }
    Z.pillars.forEach(function (q) { var a = q.t < 8 ? q.t / 8 : Math.max(0, 1 - (q.t - 8) / 52); h.fillStyle = 'rgba(122,243,255,' + a * 0.55 + ')'; h.fillRect(q.x - 5, q.y - 150, 10, 156); h.fillStyle = 'rgba(255,255,255,' + a * 0.8 + ')'; h.fillRect(q.x - 2, q.y - 150, 4, 156); });
    Z.mons.forEach(function (m) {
      var X = Math.round(m.px), Y = Math.round(m.py), bob = Math.round(Math.sin(t * 0.12 + m.ph) * 1.2), up = m.st === 'spawn' ? Math.min(1, m.t / 56) : 1, hh = Math.round(11 * up), a = m.dead ? Math.max(0, 1 - m.deadT / 18) : 1;
      h.globalAlpha = a * 0.5; h.fillStyle = '#12061f'; h.beginPath(); h.ellipse(X, Y, 7, 2.5, 0, 0, PI * 2); h.fill(); h.globalAlpha = a;
      if (hh < 2) { h.globalAlpha = 1; return; }
      h.fillStyle = m.flash > 0 || (m.st === 'wind' && (m.wind >> 2) % 2) ? '#ff5a7a' : '#2a0f4a'; h.fillRect(X - 5, Y - hh - bob, 10, hh); h.fillRect(X - 6, Y - hh + 2 - bob, 12, Math.max(0, hh - 4));
      h.fillStyle = '#7a3ad0'; h.fillRect(X - 5, Y - hh - bob, 10, 1); h.fillRect(X - 6, Y - hh + 2 - bob, 1, Math.max(0, hh - 5)); h.fillRect(X - 4, Y - hh - 2 - bob, 2, 2); h.fillRect(X + 2, Y - hh - 2 - bob, 2, 2);
      if (hh > 7) { h.fillStyle = '#ffe04a'; h.fillRect(X - 3, Y - hh + 3 - bob, 2, 2); h.fillRect(X + 1, Y - hh + 3 - bob, 2, 2); }
      h.globalAlpha = 1;
    });
    [[Z.cx, Z.cy], [Z.part.cx, Z.part.cy]].forEach(function (q, n) {      // 人が立っているマスの数字は、右上の小さな札に出す
      if (n && G.pl.chars[other(G.pl.who)].down) return; var ci = q[1] * b.w + q[0], nn = b.num[ci]; if (!nn || b.st[ci] !== 1) return;
      var X = b.x0 + q[0] * CS + CS - 8, Y = b.y0 + q[1] * CS - 3; h.fillStyle = 'rgba(12,10,28,0.9)'; h.fillRect(X, Y, 9, 11); h.fillStyle = NUMC[nn]; h.fillRect(X, Y, 9, 1); digit(h, nn, X + 2, Y + 2, 1, NUMC[nn]);
    });
    if (Z.shot) { u = Z.shot.t / 26; h.strokeStyle = 'rgba(255,255,255,' + u + ')'; h.lineWidth = 1; h.beginPath(); h.moveTo(Z.him.x + 8, NY - 20); h.lineTo(Z.shot.x, Z.shot.y); h.stroke(); h.strokeStyle = 'rgba(255,240,160,' + u + ')'; h.strokeRect(Z.shot.x - 9.5, Z.shot.y - 9.5, 19, 19); }
    Z.rings.forEach(function (q) { h.strokeStyle = q.c; h.globalAlpha = 1 - q.t / 26; h.lineWidth = 1; h.beginPath(); h.arc(q.x, q.y, 3 + q.t * 0.9, 0, PI * 2); h.stroke(); h.globalAlpha = 1; });
    Z.fx.forEach(function (f) { h.fillStyle = f.c; h.globalAlpha = Math.min(1, f.t / 10); h.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }); h.globalAlpha = 1;
    if (Z.state === 'finish' && Z.seq >= 60 && Z.seq < 96) {      // 紅蒼交錯（紅と蒼の斬撃が、主の上で交わる）
      u = (Z.seq - 60) / 36; x = bossX(); y = bossY() - 22; h.lineCap = 'round'; h.globalAlpha = 1 - u * 0.8;
      [[COL.kurenai, -1], [COL.aoi, 1]].forEach(function (q) { var L = 70 * Math.min(1, u * 3); h.strokeStyle = q[0]; h.lineWidth = 5; h.beginPath(); h.moveTo(x - q[1] * L, y + L * 0.6); h.lineTo(x + q[1] * L, y - L * 0.6); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 1.5; h.stroke(); });
      h.globalAlpha = 1;
    }
    if (Z.state === 'burst') { u = Math.min(1, Z.seq / 60); h.fillStyle = 'rgba(60,10,90,' + 0.4 * u + ')'; h.fillRect(0, 0, W, H); }
    if (Z.white > 0) { h.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; h.fillRect(0, 0, W, H); }
  }
  // 細かい層: 咲・姉妹・紅と蒼
  function npc(F, img, f, x, y, face, k) { if (!img || !img.complete || !f) return; F.fillStyle = 'rgba(0,0,0,0.26)'; F.beginPath(); F.ellipse(x, y, 7, 2.2, 0, 0, PI * 2); F.fill(); F.save(); F.translate(x, y); F.scale(face * k, k); F.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  // 姉妹と咲の大きさ: 紅と蒼と同じ背丈にそろえる（2026-12-15 ユーザー指定「主人公とサイズを合わせて」。それまでは 0.38・0.42・0.38 の決め打ちで、
  //   96 コマのシートに差しかえたあと、紅と蒼（約 28 ドット）より 15% ほど小さく写っていた）。紅と蒼の立ち姿は 72〜74 点 → HERO_H。立ち姿（idle）の絵の高さから倍率を出す。
  var HERO_H = 73;
  function nsc(D) { var f = D && D.frames && D.frames.idle && D.frames.idle[0]; return f && f[3] ? HERO_H * HS / f[3] : HS; }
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
    var Fr = window.REBELL_LEONA.frames, n = Z.leo, B = Z.boss;
    if (n.mode === 'in') return Fr.walk[(t >> 3) % 4];
    if (n.pose === 'support') return Fr.support[Math.min(3, (70 - n.t) / 9 | 0)];
    if (n.pose === 'device') return Fr.device[(t >> 3) % 3];
    if (n.pose === 'surprise') return Fr.surprise[0];
    if (n.pose === 'victory') return Fr.victory[(t >> 4) % 2];
    if (B && B.act && Z.state === 'play') return Fr.cast[1 + ((t >> 3) % 2)];
    return Fr.idle[(t >> 4) % 4];
  }
  function heroFrame(who, me) {
    var t = Z.t + Z.idleT;
    if (me && (Z.state === 'over' || Z.state === 'lost')) return R.frame(who, 'down', Math.min(2, Z.overA >> 3));
    if (me && Z.hurtT > 0) return R.frame(who, 'hurt', 0);
    if (me && Z.atk > 0) return who === 'aoi' ? R.frame(who, 'atk', [1, 4, 3][Math.min(2, (1 - Z.atk / 10) * 3 | 0)]) : R.frame(who, 'atk', Math.min(R.SPR[who].atk.length - 1, (1 - Z.atk / 10) * R.SPR[who].atk.length | 0));
    if ((me ? Z.mv : Z.part.mv) && Z.state === 'play') return R.frame(who, 'run', ((Z.walkA / 4) | 0) % 4);
    return R.frame(who, 'idle', ((t >> 4) + (me ? 0 : 2)) % 4);
  }
  function drawChars(F, SCALE, ox, oy) {
    var p = G.pl, who = p.who, ow = other(who), t = Z.t + Z.idleT, q = Z.part, D = window.REBELL_SAKI, f, L = [];
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
    if (D && sakiImg) npc(F, sakiImg, D.frames.idle[(t >> 4) % D.frames.idle.length], 26, NY + 5, 1, nsc(D));
    if (window.REBELL_HIMARI && Z.him.mode !== 'off') npc(F, himImg, himFrame(t), Z.him.x, NY, Z.him.face, nsc(window.REBELL_HIMARI));
    if (window.REBELL_LEONA && Z.leo.mode !== 'off') npc(F, leoImg, leoFrame(t), Z.leo.x, NY, Z.leo.face, nsc(window.REBELL_LEONA));
    if (R.SPR[ow] && !p.chars[ow].down) L.push([q.py, function () { F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(q.px, q.py, 6, 2, 0, 0, PI * 2); F.fill(); R.drawFrame(F, heroFrame(ow, false), q.px, q.py, HS, q.face); }]);
    L.push([Z.py + 0.1, function () {
      F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(Z.px, Z.py, 6, 2, 0, 0, PI * 2); F.fill();
      if (!(Z.inv > 0 && Z.hurtT <= 0 && (Z.inv >> 2) % 2 && Z.state === 'play')) R.drawFrame(F, heroFrame(who, true), Z.px, Z.py, HS, Z.face, Z.swT > 12 ? '#ffffff' : null);
      if (Z.atk > 0) { var u = 1 - Z.atk / 10, a = Math.atan2(Z.dy, Z.dx); F.strokeStyle = COL[who]; F.globalAlpha = Math.max(0, 1 - u * 0.9); F.lineWidth = who === 'kurenai' ? 2.5 : 1.6; F.beginPath(); F.arc(Z.px, Z.py - 9, 15, a - 0.9 + u * 0.5, a + 0.9 + u * 0.5); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 0.8; F.stroke(); F.globalAlpha = 1; }
    }]);
    L.sort(function (a, c) { return a[0] - c[0]; }).forEach(function (e) { e[1](); });
    F.restore();
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4, t = Z.t + Z.idleT;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    U.pops(F, Z.pops, function (q) { return [q.x * 4, q.y * 4, q.big ? 42 : 28, q.c, q.t / 12]; });
    Z.mons.forEach(function (m) { if (!m.dead && m.st === 'wind') U.T(F, '！', m.px * 4, (m.py - 18) * 4, 40, (t >> 2) % 2 ? '#ff5a7a' : '#ffffff', 'center', U.font, '#120a30', 6); });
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
  // 操作の表（すること・キーボード・タッチ・パッド。null = その遊び方では出さない。61_kit.js の U.keys）
  var KEYS = [['歩く / 向きを変える', '← → ↑ ↓', null, 'スティック'], ['目の前を開ける / 斬る', 'J', null, 'X'], ['札を立てる・はがす', 'K', null, 'Y'], ['まわりをまとめて開ける', 'Space', null, 'A'], ['ひまりの撮影', 'U', null, 'LT'], ['交代', 'Q', null, 'LB / RB'], ['回復薬', '1', null, '十字 ↑'], ['-'],
    ['マスをクリック', '歩いていって開ける', null, null], ['右クリック', '札', null, null], ['Shift + クリック', '撮影', null, null], ['立っているマスをクリック', 'まとめて開ける', null, null],
    ['マスをタップ', null, '歩いていって開ける', null], ['マスを長押し', null, '札', null], ['立っているマスをタップ', null, 'まとめて開ける', null], ['「撮影」ボタン', null, '向いているマスを写す', null], ['十字と「開ける」「札」', null, '1 マスずつ動かす', null]];
  function drawHud(g2) {
    var U = R.UI, p = G.pl, b = Z.b, n = counts(), L = LV[Z.lv], i;
    if (G.state === 'talk') return;
    if (Z.state === 'choose' && !Z.paused) { drawPick(g2); return; }
    // 左上: 二人の体力
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 16, 368, 196); g2.strokeStyle = COL[p.who]; g2.lineWidth = 3; g2.strokeRect(16, 16, 368, 196);
    ['kurenai', 'aoi'].forEach(function (k, m) {
      var c = p.chars[k], y = 28 + m * 70, on = p.who === k;
      g2.globalAlpha = on ? 1 : 0.6;
      if (U.drawFace) U.drawFace(g2, k, 'normal', 'hud', 26, y, 84, 56);
      U.T(g2, NM[k], 122, y + 26, 28, COL[k], 'left', U.MIN || U.font, '#120a30', 5); if (c.down) U.T(g2, 'DOWN', 122, y + 54, 20, '#ff6a7a', 'left', U.font, '#120a30', 4);
      bar(g2, 172, y + 8, 196, 18, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff4a5e' : '#5aff8a', c.hp / c.max < 0.3 ? '#ff9a6a' : '#b8ffd0');
      U.T(g2, k === 'kurenai' ? '魔物を一撃' : '歩くのが速い', 172, y + 52, 20, '#c8c0f0', 'left', U.font, '#120a30', 4);
      g2.globalAlpha = 1;
    });
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 30, 174, 22, 28); U.T(g2, '×' + (p.potions || 0), 60, 200, 26, '#ffffff', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 368, 200, 22, '#ffffff', 'right', U.font, '#120a30', 5);
    // 上のまん中: 面の名前（5 面めは、主の力 = のこりのマス）
    U.T(g2, '第 ' + (Z.lv + 1) + ' 面　' + L.name, 960, 50, 34, '#ffffff', 'center', U.MIN || U.font, '#120a30', 7);
    if (Z.boss && Z.boss.a > 0.5 && Z.state !== 'ready') { U.T(g2, '源泉の主', 700, 98, 24, '#ff8ad0', 'right', U.MIN || U.font, '#120a30', 5); bar(g2, 716, 80, 520, 16, Z.safeLeft / b.safe, '#c070ff', '#ff4ad0'); }
    else U.T(g2, '数字 = まわり 8 マスにある源泉の数', 960, 90, 22, '#c8c0f0', 'center', U.font, '#120a30', 4);
    // 右上: 源泉の残り・姉妹の技・時間
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1536, 16, 368, 300); g2.strokeStyle = '#c070ff'; g2.lineWidth = 3; g2.strokeRect(1536, 16, 368, 300);
    U.T(g2, '源泉　のこり', 1556, 62, 28, '#ffb0e0', 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, '' + n.left, 1884, 70, 50, n.left < 0 ? '#ff6a7a' : '#ffffff', 'right', U.font, '#120a30', 7);
    U.T(g2, '安全なマス　のこり', 1556, 110, 22, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, '' + Math.max(0, Z.safeLeft), 1884, 112, 28, '#dff2ff', 'right', U.font, '#120a30', 5);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1552, 126, 336, 2);
    U.T(g2, 'ひまりの撮影（U）', 1556, 168, 24, COL.himari, 'left', U.font, '#120a30', 5); U.T(g2, '×' + Z.photo, 1884, 170, 32, Z.photo ? '#ffffff' : '#7a7498', 'right', U.font, '#120a30', 5);
    U.T(g2, 'レオナの結界', 1556, 212, 24, COL.leona, 'left', U.font, '#120a30', 5); U.T(g2, '×' + Z.barrier, 1884, 214, 32, Z.barrier ? '#ffffff' : '#7a7498', 'right', U.font, '#120a30', 5);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1552, 230, 336, 2);
    U.T(g2, 'TIME', 1556, 270, 22, '#bfe4ff', 'left', U.SERIF || U.font, '#120a30', 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1884, 274, 32, '#ffffff', 'right', U.font, '#120a30', 6);
    U.T(g2, 'やり直し ' + Z.miss, 1556, 304, 20, '#c8c0f0', 'left', U.font, '#120a30', 4);
    // ひとこと（画面の下の細い帯）
    if (Z.speech && !Z.paused) {
      var S = Z.speech, two = S.text.length > 1, c = COL[S.who] || '#ffffff';
      g2.fillStyle = 'rgba(18,10,48,0.88)'; g2.fillRect(420, 962, 1080, 104); g2.strokeStyle = c; g2.lineWidth = 3; g2.strokeRect(420, 962, 1080, 104);
      faceIcon(g2, S.who, 430, 970);
      if (!two) U.T(g2, NM[S.who] || '', 536, 998, 22, c, 'left', U.MIN || U.font, '#120a30', 5);
      S.text.forEach(function (ln, m) { U.T(g2, ln, 536, (two ? 1006 : 1042) + m * 42, 30, '#ffffff', 'left', U.font, '#120a30', 5); });
    }
    // 操作の説明（1 面めの始めと、ポーズのあいだ）
    if (Z.state === 'play' && Z.lv === 0 && Z.moves < 4 && !Z.miss && !Z.paused && !Z.banner) U.keys(g2, { x: 1380, y: 340, w: 524, rows: KEYS, px: 22, lh: 36, c: '#8fd0ff', kc: '#bfe4ff', t: { y: 330, lh: 34 } });
    if (Z.paused) U.pause(g2, { rows: KEYS, px: 27, lh: 43 });
    // 題
    if (Z.banner && !Z.paused) U.ribbon(g2, Z.banner, { y: 460, h: 110, px: 62, fill: 'rgba(6,10,40,0.66)' });
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 入口
  // 会話の need（yoronjo の終わり）: 姉妹の技（撮影・結界）を一度でも使ったか（2026-12-13）
  var prevNeed = R.talkNeed;
  R.talkNeed = function (k) {
    if (k === 'seal_help' || k === 'seal_solo') return (k === 'seal_help') === !!(Z && Z.helps > 0);
    return prevNeed ? prevNeed(k) : true;
  };
  R.Seal = {
    ckText: 'ENTER でこの面から再開',      // ゲームオーバーの画面の案内（60_hud.js）
    pad: 'seal',      // タッチでは、十字（上下つき）と、開ける・札・まとめ・撮影・交代・薬を出す（90_main.js・template.html の #touch.seal）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'seal'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む
    start: function (fromCheckpoint, talkKey) {
      var a, k;
      if (!cvLo) { a = mk(W, H); cvLo = a[0]; gLo = a[1]; a = mk(W, H); cvHi = a[0]; gHi = a[1]; a = mk(W, H); cvBg = a[0]; gBg = a[1]; }
      if (!himImg && window.REBELL_HIMARI) { himImg = new Image(); himImg.src = window.REBELL_HIMARI.img; k = new Image(); k.src = window.REBELL_HIMARI.icons.normal; ICON.himari = k; }
      if (!leoImg && window.REBELL_LEONA) { leoImg = new Image(); leoImg.src = window.REBELL_LEONA.img; k = new Image(); k.src = window.REBELL_LEONA.icons.normal; ICON.leona = k; }
      if (!sakiImg && window.REBELL_SAKI) { sakiImg = new Image(); sakiImg.src = window.REBELL_SAKI.img; if (window.REBELL_SAKI.pics && window.REBELL_SAKI.pics.normal) { k = new Image(); k.src = window.REBELL_SAKI.pics.normal; ICON.saki = k; } }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint, P = fromCk ? null : loadProg();      // P = 残してある進み（前に途中で戻った）
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ(); setLevel(ckpt);
      G.state = 'shoot'; G.stateT = 0;
      var go = function (res) {
        var ck = fromCk || res === true;      // res === true = 残してあった進みの、続きの面から
        G.state = 'shoot'; Z.state = 'play'; Z.him.mode = Z.leo.mode = 'post'; Z.him.x = Z.him.tx; Z.leo.x = Z.leo.tx; stageBgm();
        if (Z.pre) { Z.pre = false; var b = Z.b, i; for (i = 0; i < b.n; i++) if (b.st[i] === 1) b.rt[i] = Z.t + 8 + cheb(i, b.sx, b.sy, b.w) * 5; R.snd('pickup'); }      // 始まりのまわりが、波のように開く
        banner(ck ? '第 ' + (Z.lv + 1) + ' 面　' + LV[Z.lv].name : '数字を手がかりに、源泉を封じよ', '#bfe4ff', 150); intro(Z.lv, ck);
      };
      var first = function () { if (talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.pre = true; Z.him.mode = Z.leo.mode = 'off'; stageBgm(); R.beginTalk(talkKey, { mid: true, onEnd: function () { go(); } }); } else go(); };
      if (fromCk) { if (ckpt) storeProg(); go(); }      // ゲームオーバーからの再開（やり直しの回数も残す）
      else if (P) {      // 前に途中で戻った: 「つづける／はじめから」を選ぶ（はじめの会話は、つづけるなら出さない）
        Z.state = 'choose'; Z.pre = true; Z.him.mode = Z.leo.mode = 'off'; stageBgm();
        Z.pick = { sel: 0, t: 0, P: P,
          yes: function () { ckpt = P.lv; keep = { miss: P.miss | 0, hits: P.hits | 0, helps: P.helps | 0, kills: P.kills | 0 }; if (G.stg) { G.stg.time = P.time | 0; G.stg.retry = P.retry | 0; } Z = newZ(); setLevel(ckpt); go(true); },
          no: function () { clearProg(); saveNow(); Z.pick = null; first(); } };
      } else first();
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) { if (Z.pick) Z.pick.t = 0; ptr.clicks.length = 0; ptr.hold = null; ptr.pick = -1; ptr.pickMiss = false; return; }      // 選ぶ画面でポーズを解いた Enter が、そのまま「決定」にならないように
      if (Z.state === 'choose') { pickUpd(); return; }
      step();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () { if (!Z) return; Z.idleT++; common(); talkScene(); },      // 会話・クリア・ゲームオーバーのあいだ
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = (Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0) + Math.round(Z.camY);
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      if (oy > 0) { F.fillStyle = SKY[Z.lv][0]; F.fillRect(0, 0, W * SCALE, (oy + 1) * SCALE); }
      F.drawImage(cvLo, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      drawChars(F, SCALE, ox, oy);
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false;
      F.drawImage(cvHi, ox * SCALE, oy * SCALE, W * SCALE, H * SCALE);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, ms = Z ? Z.miss : 0, hl = Z ? Z.helps : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 840 ? 3 : sec <= 1200 ? 2 : sec <= 1680 ? 1 : 0, mp = ms === 0 ? 3 : ms <= 2 ? 2 : ms <= 5 ? 1 : 0, lp = hl <= 3 ? 3 : hl <= 7 ? 2 : hl <= 12 ? 1 : 0;
      var hp = Math.max(0, (h <= 2 ? 3 : h <= 6 ? 2 : h <= 12 ? 1 : 0) - retry), total = tp + mp + lp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['やり直した面', ms + ' 回', mp], ['姉妹の助け', hl + ' 回', lp], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { if (!Z) return null; var n = counts(), B = Z.boss; return { t: Z.t, state: Z.state, lv: Z.lv, w: Z.b.w, h: Z.b.h, cx: Z.cx, cy: Z.cy, dx: Z.dx, dy: Z.dy, moving: !!Z.mv, who: G.pl.who, safeLeft: Z.safeLeft, left: n.left, flags: n.flag, sealed: n.seal, photo: Z.photo, barrier: Z.barrier, miss: Z.miss, hits: Z.hits, helps: Z.helps, kills: Z.kills, ckpt: ckpt, mons: alive(), fog: Z.fogN, boss: B ? (B.act || '-') + ':' + B.next : '', solvable: Z.b.left === 0, tries: Z.b.tries, him: Z.him.mode, speech: Z.speech ? Z.speech.who : '' }; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: {
      god: false, z: function () { return Z; }, pop: function (x, y, s, c) { pop(x, y, s, c); },
      board: function () { var b = Z.b; return { w: b.w, h: b.h, mine: Array.prototype.slice.call(b.mine), st: Array.prototype.slice.call(b.st), num: Array.prototype.slice.call(b.num), rock: Array.prototype.slice.call(b.rock), hole: Array.prototype.slice.call(b.hole) }; },
      gen: function (l, n) { var ok = 0, tr = 0, i, b, t0 = Date.now(); for (i = 0; i < (n || 20); i++) { b = mkBoard(LV[l]); if (!b.left) ok++; tr += b.tries; } return { ok: ok, of: n || 20, tries: tr, ms: Date.now() - t0 }; },      // 盤作りの検査（解ける盤が出る割合と、かかる時間）
      win: function () { if (!Z || Z.state !== 'play') return; var b = Z.b, i; for (i = 0; i < b.n; i++) if (!b.hole[i] && !b.rock[i] && !b.mine[i] && b.st[i] !== 1) { if (b.st[i] === 4) Z.fogN--; b.st[i] = 1; } Z.safeLeft = 0; checkClear(); },
      level: function (l) { if (Z) { save(l); setLevel(l); Z.state = 'play'; stageBgm(); } },
      hurt: function (n) { if (Z) hurt(n, Z.px - 1); },
      ptr: ptr, order: function (i, act) { order(i, act); }, cellXY: function (i) { var b = Z.b; return [b.x0 + (i % b.w) * CS + CS / 2, b.y0 + (i / b.w | 0) * CS + CS / 2 + Math.round(Z.camY)]; },      // マウスと指の確認用（cellXY = マスのまん中の、480x270 での位置）
      prog: function () { return loadProg(); }, clearProg: clearProg      // 残してある面の進み（rebell_seal_v1）
    }
  };

  // ステージの登録（STAGES[19]）。第4章のマップの 3 マス目「与論城跡」（62_map.js の CH[3].stages）
  R.STAGES.push({
    id: 'yoronjo', ch: 4, shooter: 'seal', title: '第3話　与論城跡　魔物の源泉を封じよ', sub: 'STAGE 3  -  YORON CASTLE RUINS : SEAL THE WELLSPRINGS', bgm: 'moon', len: 480,
    talk: 'yoronjo', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
