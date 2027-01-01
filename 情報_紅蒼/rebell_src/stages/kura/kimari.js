// 遊びの決まり（画面も音も知らない）。紅は押す、蒼は引く。重い荷は、二人で
//   地図の字: # かべ　. 床　~ ぬれた床（紅が押すと、荷がすべる）　o 踏み板　D 戸（踏み板が ぜんぶ踏まれている間だけ開く）
//             _ どの荷でもよい置き場　a b c 名札のついた置き場（荷 A B C）　h 重い荷の置き場
//   荷の字: $ ふつう　A B C 名札つき　H 重い荷。人は K（紅）L（蒼）、ねこは N。置き場の上に何かある時は、はじめの並びで書く
(function (G) {
  'use strict';
  var T = G.KURA = G.KURA || {}, DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  /** 面。f = 床の地図、o = 物の地図（同じ大きさ） */
  T.Men = function (f, o) {
    var F = f.split('/'), O = o.split('/'), M = this, i, c, x; M.h = F.length; M.w = F[0].length; M.n = M.w * M.h; M.yuka = []; M.oki = []; M.ita = []; M.ni = []; M.kind = []; M.neko = -1; M.K = M.L = -1;
    for (i = 0; i < M.n; i++) { c = F[i / M.w | 0][i % M.w]; x = O[i / M.w | 0][i % M.w]; M.yuka.push(c); if ('_abch'.indexOf(c) >= 0) M.oki.push(i); if (c === 'o') M.ita.push(i); if (x === 'K') M.K = i; else if (x === 'L') M.L = i; else if (x === 'N') M.neko = i; else if ('$ABCH'.indexOf(x) >= 0) { M.ni.push(i); M.kind.push(x); } }
    M.nb = []; for (i = 0; i < M.n; i++) for (c = 0; c < 4; c++) { x = i % M.w + DX[c]; var y = (i / M.w | 0) + DY[c]; M.nb.push(x < 0 || y < 0 || x >= M.w || y >= M.h || M.yuka[y * M.w + x] === '#' ? -1 : y * M.w + x); }
  };
  var P = T.Men.prototype;
  /** 荷 k が、そこで名前にもどれるか */
  P.au = function (k, i) { var y = this.yuka[i], q = this.kind[k]; return y === '_' ? q === '$' : y === 'a' ? q === 'A' : y === 'b' ? q === 'B' : y === 'c' ? q === 'C' : y === 'h' ? q === 'H' : false; };
  /** 様子 s = { k 紅, l 蒼, b [荷], n ねこがいる, g 蒼がつかんでいる向き（-1 = 手ぶら） } */
  P.hajime = function () { return { k: this.K, l: this.L, b: this.ni.slice(), n: this.neko >= 0 ? 1 : 0, g: -1 }; };
  P.aki = function (s) { var i, t; for (i = 0; i < this.ita.length; i++) { t = this.ita[i]; if (s.k !== t && s.l !== t && s.b.indexOf(t) < 0) return false; } return true; };
  P.owari = function (s) { for (var i = 0; i < s.b.length; i++) if (!this.au(i, s.b[i])) return false; return true; };
  /** 一手。who 0 = 紅、1 = 蒼。返り: { s 新しい様子, t 何が起きたか, ni 動いた荷, kara, made, suberu すべったます数 }。t: 'aruku' 'osu' 'hiku' 'futari' 'tukamu' 'hanasu'（もう一度ぶつかると、手をはなす） 'dame'（w = わけ） */
  P.te = function (s, who, d) {
    var M = this, me = who ? s.l : s.k, yo = who ? s.k : s.l, to = M.nb[me * 4 + d], ura = d + 2 & 3, open = M.ita.length ? M.aki(s) : true, j, a, b, r;
    function kabe(i, hito) { return i < 0 ? 'kabe' : M.yuka[i] === 'D' && !open && i !== s.k && i !== s.l && s.b.indexOf(i) < 0 ? 'to' : i === yo ? 'hito' : s.b.indexOf(i) >= 0 ? 'ni' : !hito && s.n && i === M.neko ? 'neko' : ''; }
    function dame(w) { return { s: s, t: 'dame', w: w }; }
    function neu(k, l, g) { return { k: k, l: l, b: s.b, n: s.n && k !== M.neko && l !== M.neko ? 1 : 0, g: g }; }
    if (to < 0) return dame('kabe');
    j = s.b.indexOf(to);
    if (who === 0) {
      if (j < 0) { a = kabe(to, 1); return a ? dame(a) : { s: neu(to, s.l, s.g), t: 'aruku' }; }
      b = M.nb[to * 4 + d];
      if (M.kind[j] === 'H') {      // 重い荷: むこうで蒼が つかんでいれば、いっしょに動く
        if (b < 0 || b !== s.l || s.g !== ura) return dame('omoi');
        a = M.nb[b * 4 + d]; r = kabe(a, 1); if (r) return dame(r);
        r = neu(to, a, s.g); r.b = s.b.slice(); r.b[j] = b; return { s: r, t: 'futari', ni: j, kara: to, made: b, suberu: 0 };
      }
      r = kabe(b); if (r) return dame(r === 'ni' ? 'ni2' : r);
      var at = b, z = 0; while (M.yuka[at] === '~') { a = M.nb[at * 4 + d]; if (kabe(a)) break; at = a; z++; }
      r = neu(to, s.l, s.g); if (s.g >= 0 && M.nb[s.l * 4 + s.g] === to) r.g = -1; r.b = s.b.slice(); r.b[j] = at; return { s: r, t: 'osu', ni: j, kara: to, made: at, suberu: z };
    }
    if (j >= 0) return s.g === d ? { s: neu(s.k, s.l, -1), t: 'hanasu', ni: j } : { s: neu(s.k, s.l, d), t: 'tukamu', ni: j };
    a = kabe(to, 1); if (a) return dame(a);
    if (s.g === ura) {
      var from = M.nb[me * 4 + s.g]; j = s.b.indexOf(from);
      if (j >= 0) {
        if (M.kind[j] === 'H') { b = M.nb[from * 4 + s.g]; if (b < 0 || b !== s.k) return dame('omoi'); r = neu(from, to, s.g); r.b = s.b.slice(); r.b[j] = me; return { s: r, t: 'futari', ni: j, kara: from, made: me, suberu: 0 }; }
        if (s.n && me === M.neko) return dame('neko');
        r = neu(s.k, to, s.g); r.b = s.b.slice(); r.b[j] = me; return { s: r, t: 'hiku', ni: j, kara: from, made: me, suberu: 0 };
      }
    }
    return { s: neu(s.k, to, -1), t: 'aruku' };
  };

  // ---- とき手: 荷を動かす回数が いちばん少ない道をさがす。歩くだけの手は 0、荷の手は 1 ----
  //   nekoMo = ねこをなでてから終える道。cap = しらべる様子の数の上限。返り { kai, te: [[who, d], …], mita } か、とけなければ null、あきらめたら false
  T.toku = function (M, s0, nekoMo, cap) {
    cap = cap || 400000; var n = M.n, mae = new Map(), cur = [], nx = [], kai = 0, mita = 0, same = {}, i;
    for (i = 0; i < M.kind.length; i++) (same[M.kind[i]] = same[M.kind[i]] || []).push(i);
    var gr = Object.keys(same).map(function (k) { return same[k]; });
    function key(s) { var a = s.k * n + s.l, q, g, j; for (g = 0; g < gr.length; g++) { if (gr[g].length === 1) a = a * n + s.b[gr[g][0]]; else { q = []; for (j = 0; j < gr[g].length; j++) q.push(s.b[gr[g][j]]); q.sort(function (x, y) { return x - y; }); for (j = 0; j < q.length; j++) a = a * n + q[j]; } } return a * 2 + s.n; }
    // つかむ手は、場所が変わらないので、別の様子として数えない（引く手を「つかむ + 下がる」とみなす）
    function dead(s) { for (var b = 0; b < s.b.length; b++) { var p = s.b[b]; if (M.au(b, p)) continue; var c = 0; for (var d = 0; d < 4; d++) if (M.nb[p * 4 + d] < 0) c++; if (c >= 3 && M.kind[b] !== 'H') { if (true) { var e = 0; for (d = 0; d < 4; d++) if (M.nb[p * 4 + d] >= 0 && M.nb[M.nb[p * 4 + d] * 4 + d] >= 0) e = 1; if (!e) return true; } } } return false; }
    var k0 = key(s0), st = { s: { k: s0.k, l: s0.l, b: s0.b, n: s0.n, g: -1 }, key: k0 }; mae.set(k0, null); cur.push(st);
    while (cur.length) {
      for (i = 0; i < cur.length; i++) {
        var q = cur[i], s = q.s; if (q.x) { if (mae.get(q.key) !== q.x) continue; }
        if (M.owari(s) && !(nekoMo && s.n)) { var te = [], k = q.key, m; while ((m = mae.get(k))) { te.push(m); k = m[2]; } te.reverse(); var out = [], z = s0; function oku(w, d) { out.push([w, d]); z = M.te(z, w, d).s; } te.forEach(function (m) { if (m[3] >= 0 ? z.g !== m[3] : m[0] && z.g === (m[1] + 2 & 3)) oku(1, m[3] >= 0 ? m[3] : z.g); oku(m[0], m[1]); }); return { kai: kai, te: out, mita: mita }; }
        if (q.done) continue; if (++mita > cap) return false; if (dead(s)) continue;
        for (var w = 0; w < 2; w++) { if ((w ? s.l : s.k) < 0) continue; for (var d = 0; d < 4; d++) for (var hk = 0; hk < 2; hk++) {
          var g = -1, me = w ? s.l : s.k; if (hk) { if (w) { var u = M.nb[me * 4 + (d + 2 & 3)]; if (u < 0 || s.b.indexOf(u) < 0) continue; g = d + 2 & 3; } else { var t1 = M.nb[me * 4 + d]; if (t1 < 0) continue; var j = s.b.indexOf(t1); if (j < 0 || M.kind[j] !== 'H' || M.nb[t1 * 4 + d] !== s.l) continue; g = d + 2 & 3; } }
          s.g = g; var r = M.te(s, w, d); s.g = -1; if (r.t === 'dame' || r.t === 'tukamu' || r.t === 'hanasu' || r.t === M.kin) continue; r.s.g = -1; var ugo = r.t !== 'aruku', ky = key(r.s); if (mae.has(ky)) continue;
          if (!ugo) { m = [w, d, q.key, -1]; mae.set(ky, m); cur.push({ s: r.s, key: ky, x: m }); } else nx.push({ s: r.s, key: ky, m: [w, d, q.key, g] });
        } }
      }
      cur = []; kai++; for (i = 0; i < nx.length; i++) { if (mae.has(nx[i].key)) continue; mae.set(nx[i].key, nx[i].m); cur.push({ s: nx[i].s, key: nx[i].key, x: nx[i].m }); } nx = [];
    }
    return null;
  };
})(typeof window !== 'undefined' ? window : globalThis);
