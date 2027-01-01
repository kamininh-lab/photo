// セーブ（2026-11-29 の要望。ちがう端末でも続きを遊べるように）。
//   ・自動セーブ: マップの画面に来るたび（＝ステージをクリアしたあと）、進み具合をこの端末のブラウザ（localStorage）に保存する。
//   ・つづきコード: 進み具合を 20 文字のコード（例 K7QF-M3XA-9PRT-2BWE-5HNC。版 4 は 16 文字、版 3 までは 14 文字）にする。別の端末のタイトル画面で入力すると、続きから遊べる。
//     サーバーは使わない。コードに入るのは進み具合の数字だけ（名前などの個人の情報は入らない）。
//   残すもの: どこまで開いたか（第1章のマス・第2章へ進んだか・いたマス）、各ステージのランク、Lv と経験値、回復薬とクリスタルの数。
//     ステージの途中は残さない（区切りはクリア）。HP は満タンで再開する。
//   コードの中身（全部で 70 ビット → 32 種類の文字 × 14）: 版 3 / 第2章 1 / マス 3 / 第1章の開いたマス 2 / Lv 5 / 経験値 10 / 回復薬 4 / クリスタル 7 /
//     ランク 3 × ステージの数（0 = なし、1 = D … 5 = S）/ 確認用。文字は、まぎらわしい 0 O 1 I を使わない 32 種類。
//   版 1（2026-11-29）: ステージ 8 つ・確認用 11 ビット。版 2（2026-12-01、第2章 第5話 開聞岳を足したとき）: ステージ 9 つ・確認用 8 ビット。
//   版 3（2026-12-02、第2章 第6話 池田湖を足したとき）: ステージ 10 個のランクを、6 進数でまとめて 26 ビットに詰める（6 の 10 乗 < 2 の 26 乗）・確認用 9 ビット。
//   版 4（2026-12-02、第3章 第1話 名瀬を足したとき）: コードを 16 文字（80 ビット）にのばす。ステージ 15 個（第3章の 5 つまで）のランクを 6 進数で 39 ビットに。
//     「第2章」「第1章の開いたマス」の代わりに、進み具合 prog 3 ビット（0〜3 = 第1章で開いたマスの数 / 4 = 第2章 / 5 = 第3章のマップ）。確認用 6 ビット。
//   版 5（2026-12-05、第3章 第5話 古仁屋を足したとき。版 4 のステージ 15 個が埋まった）: コードを 20 文字（100 ビット）にのばす。ランクは 2 つに分けて詰める
//     （ステージ 0〜14 の 15 個を 39 ビット ＋ 15〜21 の 7 個を 19 ビット。一つにまとめると 2 の 53 乗をこえて、数がくずれるため）。確認用 7 ビット。ステージは 22 個まで入る。
//     コードを作るのはいつも版 5。読むときは、頭の 3 ビットで版を見分ける（14 文字の版 1〜3、16 文字の版 4 のコードも、そのまま読める）。
//   2026-12-05（第4章のマップを足したとき）: 版は 5 のまま。進み具合 prog に 6 = 第4章のマップ を足した（3 ビットの空きを使う。前のコードは、そのまま読める）。
//   版 6（2026-12-13、第4章の外伝「月が分かたれた夜」= STAGES[22] を足したとき。版 5 のステージ 22 個が埋まった）: コードを 24 文字（120 ビット）にのばす。
//     ランクは 15 個ずつ 2 つ（39 ビット × 2）。確認用 7 ビット。ステージは 30 個まで入る。コードを作るのは、いつも版 6。版 1〜5 のコード（14・16・20 文字）も、そのまま読める。
//     版の番号は 3 ビットなので、次の版 7 が最後。その先は、頭の形を考え直すこと。
//   2026-12-13（第5章のマップを足したとき）: 版は 6 のまま。進み具合 prog に 7 = 第5章のマップ を足した（3 ビットの最後の空き。前のコードは、そのまま読める）。
//     第5章のマスは 6 つ＋外伝のマス（at は 0〜6。3 ビットに入る）。prog は、これで 0〜7 をぜんぶ使った。第6章のマップを足すときは、版を上げて prog を広げること。
//   2026-12-14（与論城跡の面の進みをコードに入れたとき）: 版は 6 のまま、長い形（28 文字 = 140 ビット。FORM の '6x'）を足した。版 6 の 120 ビットには空きが無いので、
//     うしろに 20 ビット（seal 3 = 与論城跡で封じた面の数 0〜4 ／ rsv 17 = 空き。いまは 0）を足して、確認用 7 ビットをそのあとに置く。版の番号は使わず、長さ（24 か 28）で見分ける。
//     長い形で作るのは、面の進みがあるとき（seal が 1 以上）だけ。進みが無いときは、今までどおり 24 文字。24 文字のコードは、どれもそのまま読める。
//     面の進みそのものは 83_seal.js が localStorage の rebell_seal_v1 に持っていて、ここからは R.SealProg（get・rec・set）で読み書きする。
//     rsv の 17 ビットは、ほかのステージの途中の進みを入れたくなったときに使える（長さは 28 文字のまま）。
//   2026-12-23（第5章 第6話 志布志 = STAGES[29] を足したとき）: 版は 6 のまま。ステージ 30 個の枠が、これで ぜんぶ埋まった。次のステージを足す前に、版 7（最後の番号）へ上げて、枠と prog を広げること。
//     志布志の途中の区間は、コードには入れない（moon_flight.html が、その端末の localStorage の rebell_moon1 に覚える）。
//   2026-12-24（第5章の外伝「月の裏側」= STAGES[30] を足したとき）: 版は 6 のまま、ステージの枠を 36 に広げた。長い形（'6x'、28 文字）の空き 17 ビットのうち 16 ビットに、
//     ステージ 30〜35 の 6 個のランクを 6 進数で詰める（rkC。6 の 6 乗 = 46656 < 2 の 16 乗）。のこりは 1 ビット（rsv）。
//     長い形で作るのは、面の進みがあるときか、ステージ 30〜35 の評価が 1 つでもあるとき。どちらも無ければ、今までどおり 24 文字で、中身も 1 字も変わらない。
//     前の版が作った長いコードは、この 16 ビットが 0 なので「評価なし」と読める。版 7（最後の番号）は、第6章のマップ（prog を広げるとき）のために残してある。
//     同じ日に、第2章の寄り道 2 つ（STAGES[31] 谷山の空・STAGES[32] ふたつの月の広場）が、この枠を使った。32 番は評価ではなく「のぞいた」印（B）。のこりは 33〜35。
//   版 7（2026-12-25、第6章のマップと第1話 玉龍学園 = STAGES[33] を足したとき。版の番号は 3 ビットなので、これが最後の番号）: コードを 32 文字（160 ビット）にのばす。
//     中身は 版 3 / 形の番号 fm 2 / 進み具合 prog 4（0〜7 は版 6 と同じ、8 = 第6章のマップ。のこり 9〜15）/ マス 3 / Lv 5 / 経験値 10 / 回復薬 4 / クリスタル 7 / 与論城跡の面 3 / ランク 39 + 39 + 32（42 個ぶん）/ 確認用 9。
//     作るのは、第6章のマップにいるときと、ステージ 36 番から先の評価があるときだけ。それまでは、今までどおり 24 文字か 28 文字で、中身も 1 字も変わらない（33〜35 番の評価は、28 文字の形に入る）。
//     版 1〜6 のコードは、どれもそのまま読める。このあと枠が足りなくなったら、fm（いまは 0 だけ）を 1 にした、別の長さの形を足せる（fm が 0 でないコードは、いまは「読めないコード」とことわる）。
//   2027-01-01（第4章の寄り道「渚の殻あわせ」= STAGES[42] を足したとき。版 7 の 42 個が埋まった）: 版は 7 のまま、形の番号 fm = 1 の、40 文字（200 ビット）の形（FORM の '7x'）を足した。
//     中身は 版 7 の 32 文字と同じ並びで、ランクが 39 + 39 + 39 + 32 ビット（57 個ぶん。0〜56 番）・空き 1・確認用 9。
//     作るのは、42 番から先の評価が 1 つでもあるときだけ。それまでは、今までどおり 24・28・32 文字で、中身も 1 字も変わらない。前の版のコードと、この端末のセーブは、どれもそのまま読める。
//     57 個も埋まったら、fm を 2（最後は 3）にした、もっと長い形を足せる。
//   2027-01-02（第7章の六つのステージと、この先の寄り道のために）: 版は 7 のまま、形の番号 fm = 2 の、48 文字（240 ビット）の形（FORM の '7y'）を足した。枠は 73 個（0〜72 番）。
//     中身は '7x' と同じ並びで、ランクが 39 × 4 + 34 ビット（15 個 × 4 と 13 個）・確認用 9。空きは無い。作るのは、57 番から先の評価が 1 つでもあるときだけ。それまでは、今までどおり 24〜40 文字で、中身も 1 字も変わらない。
//     前の版のコードと、この端末のセーブは、どれもそのまま読める。73 個も埋まったら、fm を 3（最後）にした形を足せる（56 文字なら 88 個）。
//   2026-12-07: 読むときに頭の「RB」を消していたのを直した。第4章のマップの 5 つめのマス（百合ヶ浜）・Lv 17 以上だと、本物のコードが RB で始まり、
//     2 文字消されて読めなかった（この端末の自動セーブも「つづきから」に出なかった）。コードの形は変えていない（今までのコードは、どれもそのまま読める）。
//   2027-01-01「第４章から第５章に出入りする際に、第５章のプロローグが毎回出現してしまう」: 章のプロローグを見た印は、つづきコードに入っていない。前の章のマップでセーブして読み直すと、
//     印が消えて、次の章へ入るたびに出ていた。直し方は 2 つ: (1) 先の章をクリアしていれば、見たことにする（コードだけでも分かる）。
//     (2) 見ただけで、まだ何もクリアしていないときのために、印をこの端末の localStorage の rebell_mita_v1 にも覚える（「つづきから」だけが読む。「はじめから」とコードの入力では、消して付け直す）。コードの形は変えていない
//   2027-01-02（第7章のマップを足したとき）: 版は 7 のまま。進み具合 prog に 9 = 第7章のマップ を足した（のこり 10〜15）。前の版のゲームで読むと、第6章のマップから続く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var KEY = 'rebell_save_v1', VER = 6, NST = 73;
  var AB = '23456789ABCDEFGHJKLMNPQRSTUVWXYZ', RK = ['', 'D', 'C', 'B', 'A', 'S'];
  var HEAD = [['ver', 3], ['ch2', 1], ['at', 3], ['unl', 2], ['lv', 5], ['exp', 10], ['pot', 4], ['cry', 7]];
  // 版ごとの形: ステージの数と、確認用のビット数。packed = ランクを 6 進数でまとめる（版 3 から）
  var HEAD4 = [['ver', 3], ['prog', 3], ['at', 3], ['lv', 5], ['exp', 10], ['pot', 4], ['cry', 7]];
  var HEAD7 = [['ver', 3], ['fm', 2], ['prog', 4], ['at', 3], ['lv', 5], ['exp', 10], ['pot', 4], ['cry', 7], ['seal', 3]];      // 版 7（2026-12-25）
  var FORM = { 1: { nst: 8, chk: 11, len: 14 }, 2: { nst: 9, chk: 8, len: 14 }, 3: { nst: 10, chk: 9, packs: [['rk', 0, 10, 26]], len: 14 }, 4: { nst: 15, chk: 6, packs: [['rk', 0, 15, 39]], len: 16, head: HEAD4 },
    5: { nst: 22, chk: 7, packs: [['rkA', 0, 15, 39], ['rkB', 15, 7, 19]], len: 20, head: HEAD4 },
    6: { nst: 30, chk: 7, packs: [['rkA', 0, 15, 39], ['rkB', 15, 15, 39]], len: 24, head: HEAD4 },
    '6x': { nst: 36, chk: 7, packs: [['rkA', 0, 15, 39], ['rkB', 15, 15, 39]], len: 28, head: HEAD4, tail: [['seal', 3], ['rkC', 16], ['rsv', 1]], more: [['rkC', 30, 6, 16]] },
    7: { nst: 42, chk: 9, packs: [['rkA', 0, 15, 39], ['rkB', 15, 15, 39], ['rkC', 30, 12, 32]], len: 32, head: HEAD7 },
    '7x': { nst: 57, chk: 9, fm: 1, packs: [['rkA', 0, 15, 39], ['rkB', 15, 15, 39], ['rkC', 30, 15, 39], ['rkD', 45, 12, 32]], len: 40, head: HEAD7, tail: [['rsv', 1]] },
    '7y': { nst: 73, chk: 9, fm: 2, packs: [['rkA', 0, 15, 39], ['rkB', 15, 15, 39], ['rkC', 30, 15, 39], ['rkD', 45, 15, 39], ['rkE', 60, 13, 34]], len: 48, head: HEAD7 } };      // more = うしろ（tail）に入っているランク（2026-12-24）      // '6x' = 版 6 の長い形（2026-12-14。ステージの途中の進みが入る。頭の版の番号は 6 のまま、長さで見分ける）      // packs = [名前, 最初のステージ, ステージの数, ビット数]（6 進数でまとめる）
  function fields(v) { var F = (FORM[v].head || HEAD).slice(); if (FORM[v].packs) { FORM[v].packs.forEach(function (q) { F.push([q[0], q[3]]); }); return FORM[v].tail ? F.concat(FORM[v].tail) : F; } for (var i = 0; i < FORM[v].nst; i++) F.push(['r' + i, 3]); return F; }
  function packsOf(F) { return (F.packs || []).concat(F.more || []); }
  function pack(d, s, n) { var v = 0; for (var k = s + n - 1; k >= s; k--) v = v * 6 + Math.min(5, d['r' + k] || 0); return v; }
  function unpack(d, v, s, n) { for (var k = s; k < s + n; k++) { d['r' + k] = v % 6; v = Math.floor(v / 6); } }

  // ---------------------------------------------------------------- 進み具合 ⇔ 数字 ⇔ コード
  function clampI(v, a, b) { v = Math.round(+v || 0); return v < a ? a : v > b ? b : v; }
  function snapshot() {
    var p = G.pl; if (!p) return null;
    // prog: 第6章のマップにいる = 8（2026-12-25。版 7 だけ）、第5章のマップにいる = 7（2026-12-13）、第4章のマップにいる = 6、第3章のマップにいる = 5、第2章へ進んだ = 4、まだ第1章 = 開いたマスの数（版 4）
    var ch = G.map ? (G.map.ch || 0) : 0, ch2 = !!(ch >= 1 || G.ch2Open), prog = ch >= 6 ? 9 : ch >= 5 ? 8 : ch >= 4 ? 7 : ch >= 3 ? 6 : ch >= 2 ? 5 : ch2 ? 4 : clampI(G.unlocked, 0, 3);
    // 2026-12-22: 第5章の寄り道（枝道のマス。62_map.js の CH[4].SIDE）にいるときも、いるマスは「もとのマス（垂水）」で残す（G.map.at は変えていない）。寄り道の評価は r28 に入る
    var d = { ver: VER, prog: prog, at: clampI(G.map ? G.map.at : 0, 0, 7),
      lv: clampI(p.lv, 1, 30) - 1, exp: clampI(p.exp, 0, 1023), pot: clampI(p.potions, 0, 9), cry: clampI(p.crystals, 0, 99) };
    for (var k = 0; k < NST; k++) d['r' + k] = Math.max(0, RK.indexOf((G.ranks && G.ranks[k]) || ''));
    d.seal = R.SealProg ? clampI(R.SealProg.get(), 0, 4) : 0;      // 与論城跡で封じた面の数（途中で戻ったときの続き。0 = 進みなし）
    return d;
  }
  function check(bits, n) {      // 確認用（打ちまちがい・写しまちがいを見つける）。n = ビット数（11 なら 2039、9 なら 509、8 なら 251、7 なら 127、6 なら 61 で割ったあまり）
    var h = 0x2a5, m = n === 11 ? 2039 : n === 9 ? 509 : n === 7 ? 127 : n === 6 ? 61 : 251;
    for (var k = 0; k < bits.length; k++) h = ((h * 31) + bits[k] * 7 + k) % m;
    return h;
  }
  function encode(d) {
    var far = false, last = d.prog > 7, naga = false, nagai = false, i; for (i = FORM[VER].nst; i < NST; i++) if (d['r' + i] > 0) { far = true; if (i >= FORM['6x'].nst) last = true; if (i >= FORM[7].nst) naga = true; if (i >= FORM['7x'].nst) nagai = true; }      // ステージ 30〜35 の評価があるか（月の裏側。2026-12-24）。last = 版 7 が要る（第6章のマップ・36 番から先。2026-12-25）。naga = 42 番から先の評価があるので、40 文字の形が要る（2027-01-01）。nagai = 57 番から先の評価があるので、48 文字の形が要る（2027-01-02）
    var key = nagai ? '7y' : naga ? '7x' : last ? 7 : d.seal > 0 || far ? '6x' : VER, bits = [], F = FORM[key];      // 面の進みか、ステージ 30〜35 の評価があるときだけ、長い形（28 文字）
    d.ver = last ? 7 : VER; d.fm = F.fm || 0; d.seal = d.seal > 0 ? Math.min(4, d.seal | 0) : 0; d.rsv = 0;
    packsOf(F).forEach(function (q) { d[q[0]] = pack(d, q[1], q[2]); });
    fields(key).forEach(function (f) { for (var b = f[1] - 1; b >= 0; b--) bits.push(Math.floor(d[f[0]] / Math.pow(2, b)) % 2); });      // ランクの 39 ビットは 32 ビットをこえるので、>> を使わない
    var c = check(bits, F.chk); for (var b = F.chk - 1; b >= 0; b--) bits.push((c >> b) & 1);
    var s = '';
    for (var k = 0; k < bits.length; k += 5) { var v = 0; for (var j = 0; j < 5; j++) v = v * 2 + (bits[k + j] || 0); s += AB.charAt(v); }
    return s.match(/.{1,4}/g).join('-');      // 版 6 は 4-4-4-4-4-4（長い形は、もう 1 組。版 7 は、もう 2 組か 4 組か 6 組）
  }
  function decode(code) {
    var s = String(code || '').toUpperCase().replace(/[\s\-ー－_]/g, '');      // 2026-12-07: 頭の「RB」を消していたのをやめた（RB で始まる本物のコードが 18 文字になり、読めなかった）
    if (s.length !== 14 && s.length !== 16 && s.length !== 20 && s.length !== 24 && s.length !== 28 && s.length !== 32 && s.length !== 40 && s.length !== 48) return { err: 'コードは 24・28・32・40・48 文字のどれかです（いま ' + s.length + ' 文字）。前の版の 20 文字のコードも使えます。' };
    var bits = [], k, j;
    for (k = 0; k < s.length; k++) {
      var v = AB.indexOf(s.charAt(k));
      if (v < 0) return { err: '「' + s.charAt(k) + '」はコードに使わない文字です。0・O・1・I は入りません。' };
      for (j = 4; j >= 0; j--) bits.push((v >> j) & 1);
    }
    var ver = bits[0] * 4 + bits[1] * 2 + bits[2], key = ver === 6 && s.length === 28 ? '6x' : ver === 7 && s.length === 40 ? '7x' : ver === 7 && s.length === 48 ? '7y' : ver, F = FORM[key];
    if (!F) return { err: 'このゲームの版では読めないコードです。' };
    if (F.len !== s.length) return { err: 'コードの長さが合いません。写しまちがいがないか、確かめてください。' };
    var NB = F.len * 5, nb = NB - F.chk, body = bits.slice(0, nb), c = 0; for (k = nb; k < NB; k++) c = c * 2 + bits[k];
    if (check(body, F.chk) !== c) return { err: 'コードがちがうようです。もう一度、写しまちがいがないか確かめてください。' };
    var d = {}, pos = 0;
    fields(key).forEach(function (f) { var v = 0; for (var b = 0; b < f[1]; b++) v = v * 2 + body[pos++]; d[f[0]] = v; });
    if ((d.fm || 0) !== (F.fm || 0)) return { err: 'このゲームの版では読めないコードです。' };      // 先の版の、別の形（2026-12-25）
    delete d.fm;
    if (F.tail || ver === 7) { if (d.seal > 4) d.seal = 0; delete d.rsv; }      // rsv は、いまは読まない（先の版が何か入れていても、進み具合はそのまま読める）
    packsOf(F).forEach(function (q) { unpack(d, d[q[0]], q[1], q[2]); delete d[q[0]]; });
    for (k = F.nst; k < NST; k++) d['r' + k] = 0;      // 古い版のコードには、あとから足したステージのランクが無い
    if (d.prog != null) { d.unl = d.prog < 4 ? d.prog : 3; d.ch2 = d.prog >= 4 ? 1 : 0; d.ch3 = d.prog >= 5 ? 1 : 0; d.ch4 = d.prog >= 6 ? 1 : 0; d.ch5 = d.prog >= 7 ? 1 : 0; d.ch6 = d.prog >= 8 ? 1 : 0; d.ch7 = d.prog >= 9 ? 1 : 0; delete d.prog; }      // 版 4 → 古い版と同じ形に（ch4 = 第4章のマップにいた、ch5 = 第5章、ch6 = 第6章）
    else { d.ch3 = 0; d.ch4 = 0; d.ch5 = 0; d.ch6 = 0; d.ch7 = 0; }
    return { d: d };
  }

  // ---------------------------------------------------------------- 保存・読みこみ（この端末）
  function store(code) { try { localStorage.setItem(KEY, code); } catch (e) { } }
  function stored() { try { return localStorage.getItem(KEY) || ''; } catch (e) { return ''; } }
  var lastCode = '';
  function autosave() {
    var d = snapshot(); if (!d) return;
    var code = encode(d); if (code === lastCode) return;
    lastCode = code; store(code);
  }
  // 一度しか出さない場面を、見た印（この端末の、いまの冒険のぶんだけ）。並びは変えない。足すときは、うしろへ
  var MITA = 'rebell_mita_v1', MITAS = ['pro3Seen', 'pro5Seen', 'pro6Seen', 'honokaMet', 'pro7Seen'], lastMita = null;
  function keepMita() {
    var s = MITAS.map(function (k) { return G[k] ? '1' : '0'; }).join(''); if (s === lastMita) return;
    lastMita = s; try { localStorage.setItem(MITA, s); } catch (e) { }
  }
  function readMita() { try { return localStorage.getItem(MITA) || ''; } catch (e) { return ''; } }
  // コードの進み具合で、ゲームを始める（全体マップから）。mita = この端末の見た印（「つづきから」のときだけ）
  function apply(d, mita) {
    var sp = R.SealProg ? R.SealProg.rec() : null;      // この端末に残っている、与論城跡の面の進み（newGame が消すので、先に読む）
    R.newGame();      // G.pl を作りなおす（Lv 1）。そのあとで、数字をのせる
    var p = G.pl, lv = d.lv + 1;
    p.lv = lv; p.exp = d.exp; p.potions = d.pot; p.crystals = d.cry;
    ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k], add = k === 'kurenai' ? 10 : 8; c.max += (lv - 1) * add; c.hp = c.max; c.down = false; });
    G.unlocked = d.unl; G.ranks = {};
    for (var k = 0; k < NST; k++) if (d['r' + k]) G.ranks[k] = RK[d['r' + k]];
    G.ch2Open = !!d.ch2; G.helpT = 0;
    // 与論城跡の面の進み（2026-12-14）: 長いコードなら、コードの数に合わせる（この端末に同じ面の記録があれば、成績と TIME はそれを使う）。
    //   短いコードには進みが入っていない。与論城跡がまだクリアされていないコードなら、この端末に残っている進みをそのまま使う（進みを入れる前に作ったコードで、消してしまわないように）
    if (R.SealProg) R.SealProg.set(d.seal > 0 ? d.seal : (sp && !d.r19 ? sp.lv : 0), sp);
    var c3 = !!d.ch3; for (k = 10; k < NST; k++) if (k !== 11 && d['r' + k] && !(R.STAGES && R.STAGES[k] && R.STAGES[k].ch === 2)) c3 = true;      // 11 = 外伝（第3章の前。クリアしていても、第3章に来たとは限らない）。第2章の寄り道（31 谷山の空・32 ふたつの月の広場）も同じ（2026-12-24）
    if (c3) { G.pro3Seen = true; G.honokaMet = true; }      // 第3章まで来ていたら、プロローグとほのかとの出会いは見たことにする
    if (d.ch5) G.pro5Seen = true;      // 第5章のマップにいたなら、プロローグは見たことにする
    for (k = 0; k < NST; k++) if (d['r' + k] && R.STAGES && R.STAGES[k] && R.STAGES[k].ch >= 5) G.pro5Seen = true;      // 第5章から先のステージをクリアしている（いまは前の章のマップにいる。2027-01-01）
    if (d.ch6) G.pro6Seen = true;      // 第6章のマップにいたなら、そのプロローグも見たことにする（2026-12-25）
    for (k = 33; k < NST; k++) if (d['r' + k] && R.STAGES && R.STAGES[k] && R.STAGES[k].ch === 6) G.pro6Seen = true;      // 第6章のステージをクリアしている（いまは前の章のマップにいる）
    MITAS.forEach(function (n, i) { if (mita && mita.charAt(i) === '1') G[n] = true; });
    if (d.ch7) G.pro7Seen = true;      // 第7章のマップにいたなら、青い線の入りも見たことにする（2027-01-02）
    if (d.ch7 && R.openMapCh && R.openMapCh(6, d.at)) { }      // 第7章のマップ（マスは 6 つ）
    else if (d.ch6 && R.openMapCh && R.openMapCh(5, d.at)) { }      // 第6章のマップ（マスは 4 つ）
    else if (d.ch5 && R.openMapCh && R.openMapCh(4, d.ch6 ? 6 : d.at)) { }      // 第5章のマップ（2026-12-13。第5章のマップが無い版では、下の第4章のマップへ）
    else if (d.ch4 && R.openMapCh && R.openMapCh(3, d.at)) { }      // 第4章のマップ（いたマスが開いていなければ、openMapCh が開いているマスまで戻す）
    else if (d.ch3 && R.openMapCh) R.openMapCh(2, Math.min(d.at, 5));      // 第3章のマップ（マスは 5 つ＋外伝のマス。2026-12-07）
    else if (d.ch2 && R.openMapCh) R.openMapCh(1, Math.min(d.at, 6));      // 第2章のマスは 6 つ（2026-12-02 から）＋外伝のマス
    else if (R.openMap) R.openMap(Math.min(d.at, d.unl), false);
    lastCode = ''; autosave();      // 2026-12-07: 前は encode(d) を保存していたが、読んだ数字 d には prog が無いので、こわれたコードになっていた（次のコマの自動セーブで直ってはいた）。いまの状態から作る
  }
  function has() { return !!stored() && !decode(stored()).err; }
  function cont() { var r = decode(stored()); if (r.err) return false; R.onGesture(); R.snd('start'); apply(r.d, readMita()); return true; }
  function fresh() { R.onGesture(); R.snd('start'); G.state = 'intro'; G.stateT = 0; G.titleFade = 0; }      // はじめから
  // この端末のセーブの、いまいる章と Lv（題の「つづきから」に添える）。読むのは、中身が変わったときだけ
  var seen = null, seenAs = null;
  function info() {
    var s = stored(), r; if (s === seen) return seenAs; seen = s; r = s ? decode(s) : { err: 1 };
    seenAs = r.err ? null : { ch: r.d.ch7 ? 7 : r.d.ch6 ? 6 : r.d.ch5 ? 5 : r.d.ch4 ? 4 : r.d.ch3 ? 3 : r.d.ch2 ? 2 : 1, lv: r.d.lv + 1 }; return seenAs;
  }

  // ---------------------------------------------------------------- 画面（タイトルのボタン・コード入力・マップのコード表示）
  function css(el, s) { el.setAttribute('style', s); return el; }
  var box = null, inp = null, msg = null, panel = null, open = null;
  function build() {
    if (box) return;
    // 題とマップのボタン（57_title_bar.js）。いちばん上は、セーブがあれば「つづきから」、無ければ「はじめる」（Enter だけでも、これが選ばれる）
    R.Bar.add({ id: 'goBtn', order: 0, label: function () { var s = has() ? 'つづきから' : 'はじめる'; return [s, s]; }, sub: function () { var q = info(); return q ? '第' + q.ch + '章　Lv ' + q.lv : ''; }, show: function () { return R.onTitle(); }, click: function () { if (has()) cont(); else fresh(); } });
    // 「はじめから」は、2 度おして始まる。キーボードで選べるようになって、「つづきから」のとなりに来たので、押しまちがいで前のセーブを上書きしないように（ほかの行を選ぶと、1 度めは取り消し）
    var sure = false;
    R.Bar.add({ id: 'newBtn', order: 10, label: ['はじめから', 'はじめから'], sub: function () { if (R.Bar.now() !== 'newBtn') sure = false; return sure ? 'もう一度で上書き' : ''; }, show: function () { return R.onTitle() && has(); }, click: function () { sure = !sure; if (sure) R.snd('select'); else fresh(); } });
    R.Bar.add({ id: 'codeBtn', order: 20, label: ['つづきコード', 'つづきコード'], show: function () { return R.onTitle(); }, click: function () { openBox('in'); } });
    R.Bar.add({ id: 'showBtn', order: 50, label: ['つづきコード', 'つづきコード'], show: function () { return !open && G.state === 'map' && !!G.map && G.map.to === null && !!G.map.codeAt; }, click: function () { openBox('out'); }, at: function () { return G.map && G.map.codeAt; } });
    box = css(document.createElement('div'), 'position:fixed;inset:0;z-index:40;background:rgba(4,2,14,.72);display:none;align-items:center;justify-content:center;');
    panel = css(document.createElement('div'), 'box-sizing:border-box;width:min(94vw,674px);max-height:94vh;overflow:auto;padding:22px min(24px,4vw);background:#120a30;border:3px solid #37e6ff;border-radius:10px;box-shadow:0 0 24px rgba(55,230,255,.5);' +
      'color:#fff;font:16px "Yu Gothic UI","Meiryo",sans-serif;line-height:1.7;text-align:center;');
    box.appendChild(panel); document.body.appendChild(box);
    box.addEventListener('pointerdown', function (e) { e.stopPropagation(); if (e.target === box) closeBox(); });
    window.addEventListener('keydown', function (e) {
      if (!open) return;
      if (e.code === 'Escape') { e.preventDefault(); e.stopPropagation(); closeBox(); }
      else if (e.code === 'Enter' && open === 'in') { e.preventDefault(); e.stopPropagation(); submit(); }
      else if (e.code === 'Enter' && open === 'out') { e.preventDefault(); e.stopPropagation(); closeBox(); }
    }, true);
  }
  function button(label, fn, main) {
    var b = document.createElement('button'); b.type = 'button'; b.textContent = label;
    css(b, 'margin:12px 8px 0;padding:8px 20px;font:700 16px "Yu Gothic UI","Meiryo",sans-serif;color:#fff;cursor:pointer;border-radius:6px;' +
      (main ? 'background:linear-gradient(90deg,#c8327e,#1a8fb0);border:2px solid #fff;' : 'background:rgba(255,255,255,.08);border:2px solid #8a80b0;'));
    b.addEventListener('click', function (e) { e.preventDefault(); fn(); }); return b;
  }
  function openBox(kind) {
    build(); open = kind; panel.innerHTML = ''; R.snd('select');
    var h = document.createElement('div'); css(h, 'font-weight:700;font-size:20px;color:#7af3ff;margin-bottom:6px;');
    if (kind === 'out') {
      autosave();
      h.textContent = 'つづきコード'; panel.appendChild(h);
      var c = document.createElement('div'); c.textContent = lastCode || encode(snapshot());
      css(c, 'font:700 min(26px, 3.9vw) Consolas,"Courier New",monospace;letter-spacing:.12em;word-break:break-all;color:#ffe8a0;background:#05030f;border:2px solid #ffd36a;border-radius:8px;padding:10px 6px;margin:8px 0;user-select:all;');
      if (c.textContent.length > 34) c.style.fontSize = 'min(21px, 3.1vw)';      // 32 文字（ハイフンを入れて 39 字）でも、1 行に入るように
      if (c.textContent.length > 44) { var ko = c.textContent, naka = ko.length > 54 ? 30 : 25; c.style.fontSize = naka > 25 ? 'min(24px, 3.4vw)' : ''; c.textContent = ''; c.appendChild(document.createTextNode(ko.slice(0, naka))); c.appendChild(document.createElement('br')); c.appendChild(document.createTextNode(ko.slice(naka))); }      // 40 文字は 5 組ずつ、48 文字は 6 組ずつ、2 行に
      panel.appendChild(c);
      var t = document.createElement('div'); t.textContent = 'ほかの端末で続きを遊ぶときは、タイトル画面の「つづきコード」（せまい画面では「コード入力」）を押して、このコードを入れてください。この端末では、自動でセーブされています。' + (c.textContent.length > 44 ? '（クリアしたステージが増えたので、コードは ' + c.textContent.replace(/-/g, '').length + ' 文字です。2 行つづけて入れてください）' : c.textContent.length > 34 ? '（第6章まで進んだので、コードは 32 文字です）' : c.textContent.replace(/-/g, '').length > 24 ? '（与論城跡の面の進みか、第5章の外伝の評価が入っているので、コードがいつもより 4 文字長くなっています）' : '');
      css(t, 'font-size:14px;color:#d8d0ff;'); panel.appendChild(t);
      var cp = button('コピーする', function () {
        var done = function () { cp.textContent = 'コピーしました'; };
        try { navigator.clipboard.writeText(c.textContent).then(done, function () { selectText(c); }); } catch (e) { selectText(c); }
      }, true);
      panel.appendChild(cp); panel.appendChild(button('閉じる', closeBox));
    } else {
      h.textContent = 'つづきコードを入力'; panel.appendChild(h);
      inp = document.createElement('input'); inp.type = 'text'; inp.autocomplete = 'off'; inp.spellcheck = false; inp.placeholder = '例  K7QF-M3XA-9PRT-2BWE-5HNC-W8DJ'; inp.maxLength = 90;
      css(inp, 'width:100%;box-sizing:border-box;font:700 min(21px, 3.2vw) Consolas,"Courier New",monospace;letter-spacing:.1em;text-transform:uppercase;text-align:center;color:#ffe8a0;background:#05030f;border:2px solid #37e6ff;border-radius:8px;padding:8px;margin:6px 0;');
      panel.appendChild(inp);
      msg = document.createElement('div'); css(msg, 'min-height:1.7em;font-size:14px;color:#ffb8c0;'); panel.appendChild(msg);
      var t2 = document.createElement('div'); t2.textContent = 'ハイフンや小文字はそのままで大丈夫です。読みこむと、この端末のセーブは、コードの進み具合に置きかわります。';
      css(t2, 'font-size:13px;color:#b8a8f0;'); panel.appendChild(t2);
      panel.appendChild(button('このコードで始める', submit, true)); panel.appendChild(button('もどる', closeBox));
      setTimeout(function () { try { inp.focus(); } catch (e) { } }, 30);
    }
    box.style.display = 'flex';
  }
  function selectText(el) { try { var r = document.createRange(); r.selectNodeContents(el); var s = window.getSelection(); s.removeAllRanges(); s.addRange(r); } catch (e) { } }
  function submit() {
    var r = decode(inp.value);
    if (r.err) { msg.textContent = r.err; R.snd('deny'); return; }
    closeBox(); R.onGesture(); R.snd('start'); apply(r.d);
  }
  function closeBox() { if (!box) return; box.style.display = 'none'; open = null; if (I && I.clearHits) I.clearHits(); try { document.getElementById('screen').focus(); } catch (e) { } }
  // マップに来たら自動セーブ
  function watch() {
    if (G.state === 'prologue2') G.ch2Open = true;
    if (G.state === 'map' && G.pl) { autosave(); keepMita(); }
    requestAnimationFrame(watch);
  }
  var started = false;
  function start() { if (started || !document.body) return; started = true; build(); watch(); }
  window.addEventListener('DOMContentLoaded', start);
  if (document.readyState !== 'loading') start();
  R.Save = { has: has, cont: cont, info: info, now: autosave, code: function () { var d = snapshot(); return d ? encode(d) : ''; }, decode: decode, encode: encode, apply: apply, isOpen: function () { return !!open; } };
})();
