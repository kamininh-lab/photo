// 決まりと、たまりんの頭の中（絵を持たない。node でも動く）
//   札 = { e 絵の番号, r らくがきか, p 置き場所, o とられたか（0 まだ、1 紅と蒼、2 たまりん） }
(function (G) {
  'use strict';
  var T = G.EFUDA = G.EFUDA || {};
  T.NA = ['マンタ', 'イルカ', 'ロケット', 'コアラ', 'おいも', '白熊', '温泉たまご', '開聞岳', '桜島', '菜の花', '灯台', 'カメラ', 'ドローン', '湯おけ', '市電'];
  T.KEY = ['manta', 'iruka', 'rocket', 'koala', 'imo', 'sirokuma', 'tamago', 'kaimon', 'sakura', 'nano', 'toudai', 'camera', 'drone', 'oke', 'siden'];
  T.TABE = { 4: 1, 5: 1, 6: 1 };      // たまりんの好きな札
  // oboe = めくられた札をおぼえる見こみ、wasure = 番が終わるごとに 1 枚ずつわすれる見こみ、sippo = はずれた時にしっぽの風がおきる見こみ、raku = らくがきの組の数、tabe = おやつの組
  T.SEN = [
    { na: 'はじめの 十まい', kumi: 5, oboe: .38, wasure: .18, sippo: 0, raku: 0, tabe: [4], chikara: [0, 0], setu: 'おなじ絵を 二まい。' },
    { na: 'おやつの 札', kumi: 7, oboe: .68, wasure: .08, sippo: 0, raku: 0, tabe: [4, 5, 6], chikara: [1, 1], setu: 'おやつを取ると、うっかり わすれる。' },
    { na: 'しっぽの 風', kumi: 9, oboe: .68, wasure: .08, sippo: 1, raku: 0, tabe: [5], chikara: [1, 1], setu: 'しっぽの風で、札が 入れかわる。' },
    { na: 'たまりんの らくがき', kumi: 9, oboe: .72, wasure: .07, sippo: 0, raku: 9, tabe: [4, 5], chikara: [1, 1], setu: '絵と らくがきで、ひと組。' },
    { na: 'ほんきの 夜', kumi: 11, oboe: .84, wasure: .05, sippo: .5, raku: 3, tabe: [4, 6], chikara: [1, 1], setu: 'いままでの ぜんぶ。' }
  ];
  T.RAKU = [0, 1, 2, 3, 4, 5, 7, 9, 10, 11];      // らくがきのある絵
  T.narabi = function (n, tate) { return tate ? { 10: [3, 4, 3], 14: [3, 4, 4, 3], 18: [4, 5, 5, 4], 22: [4, 5, 4, 5, 4] }[n] : { 10: [5, 5], 14: [5, 4, 5], 18: [6, 6, 6], 22: [7, 8, 7] }[n]; };
  function maze(a, ran) { for (var i = a.length - 1; i > 0; i--) { var j = ran() * (i + 1) | 0, t = a[i]; a[i] = a[j]; a[j] = t; } return a; }

  /** 一番。o = { ran, honki, nemui 負けた回数 } */
  T.Sen = function (no, o) {
    var S = T.SEN[no], M = this, ran = o && o.ran || Math.random, honki = !!(o && o.honki), nemui = o && o.nemui || 0, e, i, L, R = {};
    M.no = no; M.S = S; M.honki = honki; M.oboe = honki ? 1 : Math.max(.2, S.oboe - .12 * nemui); M.wasure = honki ? .004 : Math.min(.4, S.wasure + .05 * nemui); M.toku = [0, 0]; M.ren = 0; M.chikara = S.chikara.slice(); M.mita = {}; M.kioku = {}; M.ban = 0;
    L = maze(T.NA.map(function (_, k) { return k; }).filter(function (k) { return !T.TABE[k] && (S.raku < S.kumi || T.RAKU.indexOf(k) >= 0); }), ran).slice(0, S.kumi - S.tabe.length).concat(S.tabe); maze(L.filter(function (k) { return T.RAKU.indexOf(k) >= 0; }), ran).slice(0, S.raku).forEach(function (k) { R[k] = 1; });
    M.L = []; for (i = 0; i < L.length; i++) { e = L[i]; M.L.push({ e: e, r: 0, o: 0 }, { e: e, r: R[e] || 0, o: 0 }); } var P = maze(M.L.map(function (_, k) { return k; }), ran); M.L.forEach(function (c, k) { c.p = P[k]; });
    M.nokori = function () { var a = []; M.L.forEach(function (c, k) { if (!c.o) a.push(k); }); return a; };
    /** めくられた札を、たまりんが見る */
    M.miru = function (k) { M.mita[k] = 1; if (ran() < M.oboe) M.kioku[k] = 1; };
    M.onaji = function (a, b) { return a !== b && M.L[a].e === M.L[b].e; };
    /** 取る。w = 0 紅と蒼、1 たまりん。返り：ふえた力（0 紅、1 蒼、null） */
    M.toru = function (a, b, w) {
      var f = null, K; M.L[a].o = M.L[b].o = w + 1; M.toku[w]++; delete M.kioku[a]; delete M.kioku[b];
      if (w === 0) { M.ren++; if (M.ren >= 2 && no > 0) { f = M.chikara[0] <= M.chikara[1] ? 0 : 1; if (M.chikara[f] >= 2) f = null; else M.chikara[f]++; } }
      else if (T.TABE[M.L[a].e] && !honki) { K = maze(Object.keys(M.kioku), ran); M.wasureta = K.slice(0, 3).length; K.slice(0, 3).forEach(function (k) { delete M.kioku[k]; }); } return f;
    };
    M.owari = function () { return M.toku[0] + M.toku[1] >= S.kumi; };
    /** 番が終わる */
    M.kawaru = function () { M.ren = 0; M.ban ^= 1; for (var k in M.kioku) if (ran() < M.wasure) delete M.kioku[k]; };
    /** たまりんが、両方おぼえている組 */
    M.sitteru = function () { var m = {}, o = []; Object.keys(M.kioku).forEach(function (k) { var c = M.L[k]; if (c.o) return; if (m[c.e] !== undefined) o.push([m[c.e], +k]); else m[c.e] = +k; }); return o.sort(function (a, b) { return (T.TABE[M.L[b[0]].e] || 0) - (T.TABE[M.L[a[0]].e] || 0); }); };
    M.ichi = function () {      // 1 枚め
      var s = M.sitteru(), N, U, t; if (s.length) return { k: s[0][ran() * 2 | 0], siru: 1 }; N = M.nokori(); if (!honki) { t = N.filter(function (k) { return M.kioku[k] && T.TABE[M.L[k].e]; }); if (t.length && ran() < .3) return { k: t[0], tabe: 1 }; } U = N.filter(function (k) { return !M.kioku[k]; }); if (!U.length) U = N; return { k: U[ran() * U.length | 0] };
    };
    M.ni = function (a) {      // 2 枚め
      var N = M.nokori().filter(function (k) { return k !== a; }), q = N.filter(function (k) { return M.kioku[k] && M.onaji(a, k); }), U; if (q.length) return q[0]; U = N.filter(function (k) { return !M.kioku[k]; }); if (!U.length) U = N; return U[ran() * U.length | 0];
    };
    /** しっぽの風：のこりの 2 枚が入れかわる */
    M.sippo = function () { var N, a, b, p; if (!S.sippo || ran() >= S.sippo) return null; N = maze(M.nokori(), ran); if (N.length < 4) return null; a = N[0]; b = N[1]; p = M.L[a].p; M.L[a].p = M.L[b].p; M.L[b].p = p; return [a, b]; };
  };
  T.hyouka = function (n) { return n >= 14 ? 'S' : n >= 11 ? 'A' : n >= 8 ? 'B' : n >= 5 ? 'C' : 'D'; };
})(typeof window !== 'undefined' ? window : globalThis);
