// 曲。楽譜と、それを鳴らす時計。面が進む（布が織れる）ほど、楽器がふえていく
//   旋律は D・F・G・A・C の五つの音（奄美のしま唄と同じ、日本の民謡の並び）。泡がほどける音も同じ並びなので、重なっても濁らない
(function (G) {
  'use strict';
  var T = G.AWA = G.AWA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])([b#]?)(-?\d)$/.exec(s); if (!m) throw new Error('音の名 ' + s); return NA[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + (+m[3] + 1) * 12; }
  function kazu(s) { var q = s.split('/'); return q.length > 1 ? q[0] / q[1] : +s; }
  /** 楽譜：'A4:1 C5:.5 r:1 F4+A4:2:.6' → [拍, 高さ, 長さ, 強さ] の列。| は小節の目印で、拍が合っているかも確かめる */
  function fu(s, v, bar) { var o = [], t = 0; s.trim().split(/\s+/).forEach(function (w) { if (w === '|') { if (Math.abs(t / (bar || 4) - Math.round(t / (bar || 4))) > .001) throw new Error('小節の長さが合わない ' + t + ' : ' + s.slice(0, 60)); return; } var a = w.split(':'), d = kazu(a[1] || '1'), g = (a[2] ? +a[2] : 1) * (v || 1); if (a[0] !== 'r') a[0].split('+').forEach(function (n) { o.push([t, midi(n), d, g]); }); t += d; }); o.nagasa = t; return o; }
  /** 同じきざみの列：'D4 r A4 …' を、きざみ d、強さの山 ac で */
  function kiza(s, at, d, ac, v, len) { var o = []; s.trim().split(/\s+/).forEach(function (w, i) { if (w !== 'r') w.split('+').forEach(function (n) { o.push([at + i * d, midi(n), len || d, ac[i % ac.length] * (v || 1)]); }); }); return o; }
  function add(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); return a; }
  function zurasi(a, t, h, v) { return a.map(function (e) { return [e[0] + t, typeof e[1] === 'number' ? e[1] + (h || 0) : e[1], e[2], e[3] * (v || 1)]; }); }
  /** 打つ物：'0 6 10:.5' = 16 分の何番目か */
  function utu(na, s, at, v, d) { return s.trim().split(/\s+/).map(function (w) { var a = w.split(':'); return [at + a[0] * (d || .25), na, .25, (a[1] ? +a[1] : 1) * (v || 1)]; }); }

  // ================= 庭（1〜3 面）と、題 =================
  var WA = 'Dm Fa C F Bb Fa GC F  Dm Fa C F Bb Fa GC Dm  Bb C F Dm Gm Fa BC Dm  Bb Bb F F Gm Gm C C'.split(/\s+/);
  var RI = {
    Dm: ['D4 r A4 C5 r A4 G4 A4', 'D4 r D5 C5 r A4 C5 D5'], F: ['F4 r A4 C5 r D5 C5 A4', 'F4 r C5 D5 r C5 A4 G4'], Fa: ['C4 r A4 C5 r A4 G4 F4', 'C4 r F4 A4 r C5 A4 G4'], C: ['C4 r G4 A4 r C5 A4 G4', 'C4 r G4 C5 r D5 C5 G4'],
    Bb: ['D4 r F4 A4 r C5 D5 C5', 'D4 r F4 D5 r C5 A4 F4'], Gm: ['D4 r G4 A4 r C5 D5 C5', 'G4 r A4 D5 r C5 A4 G4'], GC: ['D4 r G4 A4 r C5 A4 G4', 'G4 r D5 C5 r G4 A4 C5'], BC: ['D4 r F4 A4 r G4 C5 D5', 'F4 r A4 D5 r C5 G4 C5']
  };
  var NE = { Dm: [38, 45], F: [41, 36], Fa: [33, 41], C: [36, 43], Bb: [34, 41], Gm: [31, 38], GC: [31, 36], BC: [34, 36] }, HA = { Dm: 'D5+A5', F: 'C5+A5', Fa: 'C5+F5', C: 'C5+G5', Bb: 'D5+F5', Gm: 'D5+G5', GC: 'D5+G5', BC: 'D5+F5' };
  var AR = { Dm: 'D5 A5 D6 A5 F5 A5 D6 A5', F: 'C5 F5 A5 F5 C6 A5 F5 A5', Fa: 'A4 F5 A5 F5 C6 A5 F5 C5', C: 'C5 G5 C6 G5 D5 G5 C6 G5', Bb: 'D5 F5 A5 F5 D6 A5 F5 A5', Gm: 'D5 G5 A5 G5 D6 A5 G5 A5', GC: 'D5 G5 A5 G5 C5 G5 C6 G5', BC: 'D5 F5 A5 F5 C5 G5 C6 G5' };
  var NO = { Dm: 'D4+A4', F: 'C4+A4', Fa: 'C4+F4', C: 'C4+G4', Bb: 'D4+F4', Gm: 'D4+G4', GC: 'D4+G4', BC: 'D4+F4' };
  var UTA = 'A4:1 C5:.5 D5:1.5 F5:.5 D5:.5 | C5:1 D5:.5 A4:2.5 | G4:1 A4:.5 C5:1.5 D5:.5 C5:.5 | A4:1 G4:.5 F4:2.5 | A4:1 C5:.5 D5:1.5 F5:.5 G5:.5 | A5:1.5 G5:.5 F5:.5 D5:1.5 | C5:.5 D5:.5 F5:.5 D5:.5 C5:.5 A4:.5 G4:1 | F4:1 G4:.5 A4:2.5 | ' +
    'A4:1 C5:.5 D5:1 C5:.25 D5:.25 F5:.5 G5:.5 | A5:.5 G5:.5 F5:.5 D5:.5 C5:2 | D5:1 C5:.5 A4:1 G4:.5 A4:1 | C5:1 D5:.5 F5:2.5 | G5:1 F5:.5 D5:1.5 C5:.5 D5:.5 | F5:1 D5:.5 C5:1 A4:1.5 | G4:.5 A4:.5 C5:1 D5:.5 C5:.5 A4:1 | D5:3.5 r:.5 | ' +
    'D5:1 F5:1 G5:1.5 A5:.5 | G5:.5 F5:.5 D5:2 C5:1 | C5:1 D5:.5 F5:1.5 G5:.5 F5:.5 | D5:1.5 C5:.5 A4:2 | G4:.5 A4:.5 C5:1 D5:1 F5:1 | A5:1.5 C6:.5 A5:1 G5:1 | F5:.5 G5:.5 F5:.5 D5:.5 C5:1 D5:1 | D5:3 r:1 | ' +
    'r:2 D5:.5 F5:.5 G5:.5 A5:.5 | F5:3 r:1 | r:2 C5:.5 D5:.5 F5:.5 G5:.5 | A5:2 G5:.5 F5:.5 D5:.5 C5:.5 | D5:3 C5:.5 D5:.5 | F5:2 D5:1 C5:1 | D5:1.5 C5:.5 A4:1 G4:1 | A4:2 r:2 |';
  function niwa(o) {
    var d = o.dan, sa = [], ne = [], ha = [], ar = [], no = [], ta = [], ta2 = [], ki = [], hata = [], yu = [], na = [], v1 = [1, 0, .82, .95, 0, .9, .68, .74], i, c, b, r; WA.forEach(function (c, i) {
      var b = i * 4, r = NE[c], f2 = c === 'GC' || c === 'BC'; add(sa, kiza(RI[c][(i >> 2) & 1], b, .5, v1, 1)); if (i % 4 === 3) sa.push([b + 3.75, midi('A4'), .25, .5]); if (i % 8 === 7) add(sa, [[b + 3.25, midi('C5'), .25, .55]]);
      if (f2) add(ne, [[b, r[0], 1.4, 1], [b + 1.5, r[0], .4, .7], [b + 2, r[1], 1.3, .95], [b + 3.5, r[1], .4, .7]]); else add(ne, [[b, r[0], 1.4, 1], [b + 1.5, r[0], .4, .68], [b + 2.5, r[1], .4, .72], [b + 3, r[0], .9, .82]]);
      add(ha, kiza('r r r ' + HA[c] + ' r r r ' + HA[c], b, .5, [1, 1, 1, .9, 1, 1, 1, .7], 1)); add(ar, kiza(AR[c] + ' ' + AR[c], b, .25, [1, .55, .75, .5, .85, .55, .75, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 3.7));
      if (i % 8 === 7) { add(ta, utu('ton', '0 6 8 10 12 14 15:.7', b)); add(ta2, utu('ten', '4 11:.8 13:.7', b)); } else { add(ta, utu('ton', '0 6:.75 10:.5', b)); add(ta2, utu('ten', i % 2 ? '4 12:.9 14:.4 15:.5' : '4 12:.9 15:.35', b)); } add(ki, utu('sasa', '2 6 10 14', b, .8)); add(na, utu('sasa', '1 3 5 7 9 11 13 15', b, .4)); add(hata, utu('waku', '0:.6 8', b)); add(hata, utu('hi', '3:.7 11:.8', b));
      if (i === 7 || i === 15 || i === 25 || i === 29) add(yu, [[b + 2.5, midi('A6'), .4, .8], [b + 3, midi('D7'), .5, 1]]); if (i === 15 || i === 23 || i === 31) add(ha, kiza('D6 C6 A5 G5 F5 D5 C5 A4 G4 F4', b + 3, .1, [.5, .5, .55, .6, .62, .66, .7, .74, .78, .9]));
    });
    var u = fu(UTA), uk = zurasi(u, 0, 12, 1); return { bpm: o.bpm, haku: 128, musi: o.musi, koe: [['sami', d[0], .54, -.18, .10, sa], ['hiku', d[0], .44, 0, .02, ne], ['sasa', d[0], .42, .3, .05, ki], ['ton', d[1], .56, -.05, .10, ta], ['ten', d[1], .46, .22, .12, ta2], ['waku', d[1], .42, -.42, .12, hata], ['koto', d[1], .34, .36, .22, ha], ['fue', d[2], .29, .06, .26, u], ['suzu', d[2], .13, .10, .30, uk], ['kaku', d[3], .16, -.36, .14, ar], ['nobe', d[3], .12, .12, .20, no], ['sasa', d[3], .36, -.34, .04, na], ['yubi', d[3], .15, .40, .34, yu]] };
  }

  // ================= ガジュマル（4〜6 面）。三つずつゆれる、いたずらな森 =================
  var GW = 'Dm Gd Dm Gd Bb C Dm A  Dm Gd Dm Gd Bb C A Dm'.split(/\s+/), GM = { Dm: 'D3 A3 D4 F4 D4 A3 C4 A3 F3 A3 D3 A3', Gd: 'D3 B3 D4 G4 D4 B3 D4 B3 G3 B3 D3 B3', Bb: 'D3 Bb3 D4 F4 D4 Bb3 D4 Bb3 F3 Bb3 D3 Bb3', C: 'E3 C4 E4 G4 E4 C4 E4 C4 G3 C4 E3 C4', A: 'E3 A3 C#4 E4 C#4 A3 C#4 A3 E3 A3 C#4 E4' }, GN = { Dm: [38, 45], Gd: [31, 38], Bb: [34, 41], C: [36, 43], A: [33, 40] }, GK = { Dm: 'A5 D6 F6', Gd: 'B5 D6 G6', Bb: 'Bb5 D6 F6', C: 'C6 E6 G6', A: 'A5 C#6 E6' }, GH = { Dm: 'D3+A3', Gd: 'D3+B3', Bb: 'D3+Bb3', C: 'E3+C4', A: 'E3+A3' };
  var GU = 'A4:2/3 C5:1/3 D5:1 r:2/3 C5:1/3 A4:1 | G4:2/3 B4:1/3 D5:1 r:2/3 E5:1/3 D5:1 | F5:2/3 E5:1/3 D5:2/3 C5:1/3 A4:1 r:1 | G4:1 A4:1/3 B4:1/3 A4:1/3 G4:2 | D5:2/3 F5:1/3 D5:1 Bb4:2/3 D5:1/3 F5:1 | E5:2/3 G5:1/3 E5:1 C5:2/3 E5:1/3 G5:1 | A5:1 G5:1/3 F5:1/3 E5:1/3 D5:1 C5:2/3 A4:1/3 | C#5:2 E5:1 A4:1 | ' +
    'D5:2/3 A4:1/3 D5:2/3 E5:1/3 F5:1 E5:2/3 D5:1/3 | D5:2/3 B4:1/3 G4:1 r:2/3 A4:1/3 B4:1 | A4:2/3 D5:1/3 F5:1 A5:2/3 F5:1/3 D5:1 | E5:1 D5:1/3 B4:1/3 G4:1/3 A4:2 | D5:1 C5:2/3 Bb4:1/3 F5:1 D5:1 | E5:1 D5:2/3 C5:1/3 G5:1 E5:1 | C#5:2/3 E5:1/3 G5:2/3 E5:1/3 C#5:1 A4:1 | D5:3 r:1 |';
  function gaju() {
    var mo = [], ne = [], ta = [], ta2 = [], ka = [], sa = [], ko = [], su = [], no = [], yo = []; GW.forEach(function (c, i) {
      var b = i * 4, r = GN[c], k = GK[c].split(' '); add(mo, kiza(GM[c], b, 1 / 3, [1, .5, .66, .9, .5, .6, .86, .5, .62, .8, .5, .62], 1)); add(ne, [[b, r[0], 1.6, 1], [b + 5 / 3, r[1], .3, .55], [b + 2, r[0], .9, .8], [b + 3 + 2 / 3, r[1], .3, .6]]);
      add(ta, utu('ton', i % 4 === 3 ? '0 5:.6 6 9 10:.7 11:.8' : '0 5:.6 6', b, 1, 1 / 3)); add(ta2, utu('ten', i % 2 ? '3 9 11:.5' : '3 8:.4 9', b, 1, 1 / 3)); add(ka, utu('ka', i % 2 ? '2:.5 4 7:.5 10' : '4 7:.5', b, 1, 1 / 3)); add(sa, utu('sasa', '1 2:.6 4 5:.6 7 8:.6 10 11:.6', b, 1, 1 / 3));
      if (i % 2) add(ko, kiza([k[0], k[1], k[2], k[1], k[0], k[1], k[2], k[1], k[0]].join(' '), b + 1, 1 / 3, [.6, .5, .7, .5, .6, .45, .6, .4, .5], 1)); add(su, [[b + 1 / 3, midi(k[2]), .3, .5], [b + 2 + 1 / 3, midi(k[1]), .3, .4]]); add(no, kiza(GH[c], b, 4, [1], 1, 3.8)); if (i % 4 === 0) add(yo, [[b, midi('D3'), 2, 1], [b + 2 / 3, midi('A3'), 1, .7], [b + 8, midi('F4'), 1, .5], [b + 8 + 1 / 3, midi('D4'), 1, .6]]);
    });
    return { bpm: 84, haku: 64, musi: .9, fukurou: 1, koe: [['nobe', 0, .11, 0, .3, no], ['moku', 0, .30, .2, .34, yo, 0], ['moku', 1, .48, -.16, .16, mo], ['hiku', 1, .42, 0, .02, ne], ['ton', 2, .58, -.04, .12, ta], ['ten', 2, .48, .24, .14, ta2], ['ka', 2, .36, -.44, .2, ka], ['sasa', 2, .40, .4, .05, sa], ['tuti', 3, .24, .05, .30, fu(GU)], ['koto', 4, .32, .38, .3, ko], ['suzu', 4, .17, -.36, .36, su]] };
  }

  // ================= 夜の話 =================
  function yoru() {
    var W = 'F Dm Bb C F Dm Bb F'.split(' '), P = { F: 'C4+A4', Dm: 'D4+A4', Bb: 'D4+F4', C: 'C4+G4' }, K = { F: 'F3 r C4 r A4 r C5 r', Dm: 'D3 r A3 r F4 r A4 r', Bb: 'Bb2 r F3 r D4 r A4 r', C: 'C3 r G3 r D4 r G4 r' }, no = [], ko = []; W.forEach(function (c, i) { add(no, kiza(P[c], i * 4, 4, [1], 1, 4.2)); add(ko, kiza(K[c], i * 4, .5, [1, 0, .7, 0, .85, 0, .6, 0], 1)); });
    return { bpm: 66, haku: 32, musi: 1, fukurou: .5, koe: [['nobe', 0, .14, 0, .3, no], ['koto', 0, .34, .14, .3, ko], ['fue', 1, .20, -.1, .4, fu('A4:1 C5:.5 D5:1.5 F5:.5 D5:.5 | C5:1 D5:.5 A4:2.5 | r:4 | r:4 | A4:1 C5:.5 D5:1.5 F5:.5 G5:.5 | A5:3 r:1 | G5:1 F5:.5 D5:2.5 | C5:4 |')]] };
  }

  // ================= 結び。同じ旋律を、子守唄に =================
  function musubi() {
    var W = 'F Fa C F Bb Fa GC F  Dm Fa C F Bb Fa GC F'.split(/\s+/), K = { F: 'F3 C4 A4 C5 A4 C4', Dm: 'D3 A3 F4 A4 F4 A3', Fa: 'A2 F3 C4 A4 F4 C4', C: 'C3 G3 D4 G4 D4 G3', Bb: 'Bb2 F3 D4 A4 F4 D4' }, NN = { F: 41, Dm: 38, Fa: 33, C: 36, Bb: 34, GC: 31 }, ko = [], no = [], ne = [], ta = []; W.forEach(function (c, i) {
      var b = i * 4, ac = [1, .55, .7, .8, .55, .5]; if (c === 'GC') { add(ko, kiza('G2 D3 Bb3 D4', b, .5, ac)); add(ko, kiza('C3 G3 D4 G4', b + 2, .5, ac)); } else { add(ko, kiza(K[c], b, .5, ac)); add(ko, kiza(K[c].split(' ').slice(1, 3).join(' '), b + 3, .5, [.6, .5])); } add(no, kiza({ F: 'C4+A4', Dm: 'D4+A4', Fa: 'C4+F4', C: 'C4+G4', Bb: 'D4+F4', GC: 'D4+G4' }[c], b, 4, [1], 1, 4.1)); ne.push([b, NN[c], 3, 1]); if (c === 'GC') ne.push([b + 2, 36, 1.8, .8]); add(ta, utu('ton', '0:.6 10:.35', b));
    });
    var u = fu(UTA).filter(function (e) { return e[0] < 64; }).map(function (e) { return e[0] >= 60 ? [e[0], midi('F5'), e[2], e[3]] : e; }), s = fu('r:4 | r:2 F5:1 G5:1 | F5:4 | r:4 | r:4 | F5:2 C5:2 | D5:4 | C5:4 | F5:3 r:1 | F5:2 E5:2 | D5:4 | A4:4 | D5:3 r:1 | A5:3 G5:1 | F5:2 D5:2 | A4:4 |'); return { bpm: 72, haku: 64, musi: .6, koe: [['suzu', 1, .27, .04, .34, zurasi(u, 0, 12)], ['koto', 0, .32, -.18, .26, ko], ['nobe', 0, .15, .1, .3, no], ['fue', 2, .16, .16, .4, s], ['hiku', 2, .32, 0, .04, ne], ['ton', 2, .16, -.1, .3, ta]] };
  }

  // ================= 住用の川ぐち（7〜9 面）。三拍子で、流れる =================
  var MW = 'F C Dm Fa Bb Fa Gm C  Dm Bb Gm C Bb Fa C Dm  Bb Fa Gm Dm Bb Fa C C  F C Dm Fa Bb Gm C F'.split(/\s+/);
  var MK = { F: ['F3 C4 F4 A4 F4 C4', 'F3 C4 A4 C5 A4 F4'], C: ['C3 G3 C4 D4 G4 D4', 'C3 G3 D4 G4 C5 G4'], Dm: ['D3 A3 D4 F4 A4 F4', 'D3 A3 F4 A4 D5 A4'], Fa: ['A2 F3 C4 F4 A4 C4', 'A2 F3 C4 A4 C5 F4'], Bb: ['Bb2 F3 D4 F4 A4 F4', 'Bb2 F3 D4 A4 C5 F4'], Gm: ['G2 D3 Bb3 D4 G4 D4', 'G2 D3 Bb3 F4 A4 D4'] };
  var MN = { F: [41, 36], C: [36, 43], Dm: [38, 45], Fa: [33, 41], Bb: [34, 41], Gm: [31, 38] }, MP = { F: 'C4+A4', C: 'C4+G4', Dm: 'D4+A4', Fa: 'C4+F4', Bb: 'D4+F4', Gm: 'D4+G4' }, MS = { F: 'A5 C6 F6', C: 'G5 C6 D6', Dm: 'A5 D6 F6', Fa: 'F5 C6 F6', Bb: 'F5 D6 F6', Gm: 'G5 D6 G6' };
  var MU = 'A4:1 C5:.5 D5:1.5 | F5:.5 D5:.5 C5:2 | D5:1 C5:.5 A4:1.5 | G4:.5 A4:2.5 | A4:1 C5:.5 D5:1.5 | F5:.5 G5:.5 A5:2 | G5:1 F5:.5 D5:1.5 | D5:.5 C5:2.5 | ' +
    'D5:1 F5:.5 G5:1.5 | A5:1.5 G5:.5 F5:1 | G5:1 F5:.5 D5:1.5 | C5:3 | A4:1 C5:.5 D5:1.5 | F5:1 D5:.5 C5:1.5 | A4:.5 C5:.5 G4:1 A4:1 | D5:2.5 r:.5 | ' +
    'D5:1.5 F5:1.5 | A5:2 G5:.5 F5:.5 | G5:1 D5:2 | F5:.5 D5:.5 A4:2 | D5:1 F5:.5 D5:1.5 | C5:1 A4:2 | G4:.5 A4:.5 C5:1 D5:1 | C5:2.5 r:.5 | ' +
    'A4:1 C5:.5 D5:1.5 | F5:.5 D5:.5 C5:2 | D5:1 C5:.5 A4:1.5 | G4:.5 A4:2.5 | A4:1 C5:.5 D5:1.5 | F5:1 D5:.5 C5:.5 A4:1 | G4:.5 A4:.5 C5:1 A4:.5 G4:.5 | F4:2.5 r:.5 |';
  // あいの手（土笛）。笛がのばす所で、水の向こうから返ってくる
  var MA = 'r:3 | r:1 A4:.5 C5:.5 G4:1 | r:3 | r:1 C5:.5 D5:.5 F5:1 | r:3 | r:1 F5:.5 D5:.5 C5:1 | r:3 | r:.5 G4:.5 A4:.5 C5:.5 G4:1 | r:3 | r:3 | r:3 | r:.5 D5:.5 F5:.5 D5:.5 C5:1 | r:3 | r:3 | r:3 | r:.5 A4:.5 D5:.5 F5:.5 D5:1 | ' +
    'F4:1.5 A4:1.5 | C5:3 | D5:1.5 Bb4:1.5 | A4:3 | F4:1.5 A4:1.5 | F4:1 C5:2 | G4:2 A4:1 | G4:3 | r:3 | r:1 A4:.5 C5:.5 G4:1 | r:3 | r:1 C5:.5 D5:.5 F5:1 | r:3 | r:3 | r:3 | r:.5 C5:.5 F5:.5 A5:.5 F5:1 |';
  function mizu() {
    var ko = [], ne = [], no = [], si = [], su = [], ta = [], t2 = [], sa = [], ka = [], mo = []; MW.forEach(function (c, i) {
      var b = i * 3, r = MN[c], k = MS[c].split(' '); add(ko, kiza(MK[c][i & 1], b, .5, [1, .58, .7, .82, .64, .56], 1)); add(ne, [[b, r[0], 1.8, 1], [b + 2, r[1], .8, .62]]); if (i % 4 === 3) ne.push([b + 2.5, r[0], .4, .5]); add(no, kiza(MP[c], b, 3, [1], 1, 2.9));
      add(si, utu('sizu', i % 4 === 0 ? '2 9:.5' : i % 4 === 2 ? '5:.7' : i % 4 === 3 ? '7:.8 10:.5' : '11:.4', b)); if (i % 2) add(su, [[b + 1.5, midi(k[0]), .4, .6], [b + 2, midi(k[1]), .4, .5], [b + 2.5, midi(k[2]), .4, .62]]);
      add(ta, utu('ton', i % 4 === 3 ? '0 6:.5 9:.6' : '0 6:.45', b)); add(t2, utu('ten', i % 2 ? '4:.6 8:.8 10:.45' : '4:.6 8:.8', b)); add(sa, utu('sasa', '0:.5 2 4:.6 6:.8 8:.6 10', b)); add(ka, utu('waku', '0:.6', b)); add(ka, utu('hi', i % 2 ? '7:.7' : '3:.5', b)); add(mo, kiza(['r r ' + k[0] + ' r ' + k[1] + ' r', 'r ' + k[1] + ' r ' + k[0] + ' r ' + k[0]][i & 1], b, .5, [.8, .7, .9, .6, .8, .6], 1));
    });
    var u = fu(MU, 1, 3), a = fu(MA, 1, 3); return { bpm: 98, haku: 96, musi: .7, nami: .7, koe: [['koto', 0, .36, -.20, .26, ko], ['nobe', 0, .12, .1, .3, no], ['sizu', 0, .20, .34, .4, si], ['hiku', 1, .40, 0, .03, ne], ['suzu', 1, .15, .36, .38, su], ['fue', 2, .25, .04, .32, u], ['ton', 2, .44, -.06, .14, ta], ['ten', 2, .30, .24, .16, t2], ['sasa', 2, .26, .40, .06, sa], ['tuti', 3, .19, -.34, .36, a], ['waku', 3, .30, -.42, .14, ka], ['moku', 3, .30, .30, .26, mo], ['suzu', 4, .13, .08, .32, zurasi(u, 0, 12)]] };
  }

  // ================= 帝国の荷あげ場（10・11 面）。同じ所をまわりつづける機械と、そのすき間をぬう旋律 =================
  var FW = 'Dm Dm Bb C Dm Dm Gm A  Bb C Dm Dm Bb C Dm Dm'.split(/\s+/), FN = { Dm: 38, Bb: 34, C: 36, Gm: 31, A: 33 }, FP = { Dm: 'D3+A3', Bb: 'D3+Bb3', C: 'C3+G3', Gm: 'D3+G3', A: 'E3+A3' };
  var FK = { Dm: 'D4 r A3 D4 r F4 r A3 D4 r A3 Eb4 r D4 r A3', Bb: 'D4 r Bb3 D4 r F4 r Bb3 D4 r Bb3 F4 r D4 r Bb3', C: 'C4 r G3 C4 r E4 r G3 C4 r G3 E4 r C4 r G3', Gm: 'D4 r Bb3 D4 r G4 r Bb3 D4 r Bb3 G4 r D4 r Bb3', A: 'C#4 r A3 C#4 r E4 r A3 C#4 r A3 E4 r C#4 r A3' };
  var FS = { Dm: ['D3 r r A3 r C4 r A3', 'D3 r r A3 D4 r C4 A3'], Bb: ['Bb2 r r F3 r A3 r F3', 'Bb2 r r F3 A3 r C4 A3'], C: ['C3 r r G3 r A3 r G3', 'C3 r r G3 C4 r A3 G3'], Gm: ['G2 r r D3 r F3 r D3', 'G2 r r D3 G3 r A3 C4'], A: ['A2 r r E3 r G3 r A3', 'A2 r r E3 A3 r C4 C#4'] };
  var FU = 'A4:1.5 C5:.5 D5:2 | F5:1 D5:.5 C5:.5 A4:2 | D5:1.5 C5:.5 A4:1 F4:1 | G4:3 A4:1 | A4:1.5 C5:.5 D5:2 | F5:1 G5:1 A5:2 | G5:1 F5:.5 D5:.5 F5:1 D5:1 | A4:3.5 r:.5 | F5:1.5 D5:.5 F5:1 A5:1 | G5:1.5 F5:.5 D5:1 C5:1 | D5:1 F5:1 D5:2 | A4:3 r:1 | D5:1 C5:.5 A4:.5 F4:2 | G4:1 A4:1 C5:2 | D5:3.5 r:.5 | r:4 |';
  function fune() {
    var ne = [], no = [], ha = [], kn = [], hg = [], sa = [], ta = [], t2 = [], ko = [], KO = { Dm: 'D5 A4 F5 A4', Bb: 'D5 Bb4 F5 Bb4', C: 'C5 G4 E5 G4', Gm: 'D5 Bb4 G5 Bb4', A: 'C#5 A4 E5 A4' }; FW.forEach(function (c, i) {
      var b = i * 4, r = FN[c]; add(ne, [[b, r, .45, 1], [b + .5, r, .4, .5], [b + 1.5, r, .4, .72], [b + 2, r, .45, .9], [b + 2.75, r + (c === 'Dm' && i % 2 ? 1 : 0), .2, .55], [b + 3, r + 12, .4, .6], [b + 3.5, r, .4, .6]]); add(no, kiza(FP[c], b, 4, [1], 1, 3.9)); add(ha, kiza(FK[c], b, .25, [1, 0, .6, .8, 0, .9, 0, .5, .9, 0, .55, 1, 0, .8, 0, .5], 1));
      add(kn, utu('kan', i % 4 === 3 ? '4 12 14:.6' : '4 12', b)); add(kn, utu('kan', '7:.28', b)); add(hg, utu('hagu', '0 1:.4 2:.7 3:.4 4 5:.4 6:.7 7:.4 8 9:.4 10:.7 11:.4 12 13:.4 14:.7 15:.6', b)); add(sa, kiza(FS[c][i & 1], b, .5, [1, 0, .5, .8, .75, .7, .72, .6], 1)); add(ta, utu('dodon', '0 10:.55', b)); add(ta, utu('ton', '6:.6 8:.7', b)); add(t2, utu('ten', i % 4 === 3 ? '4:.7 11:.5 12 13:.6 14:.8 15:.7' : '4:.7 11:.45 12:.8', b)); add(ko, kiza(KO[c] + ' ' + KO[c] + ' ' + KO[c] + ' ' + KO[c], b, .25, [1, .5, .8, .5, .7, .45, .75, .5], 1));
    });
    return { bpm: 100, haku: 64, musi: .12, nami: 1, koe: [['nobe', 0, .13, 0, .34, no], ['hagu', 0, .20, .42, .10, hg], ['hiku', 1, .44, 0, .02, ne], ['kaku', 1, .13, -.34, .20, ha], ['dodon', 1, .34, 0, .10, ta.filter(function (e) { return e[1] === 'dodon'; })], ['kan', 1, .26, .26, .30, kn], ['sami', 2, .40, -.16, .14, sa], ['ton', 2, .44, -.05, .12, ta.filter(function (e) { return e[1] === 'ton'; })], ['ten', 2, .32, .22, .14, t2], ['tuti', 3, .27, .08, .34, fu(FU)], ['koto', 4, .24, .36, .24, ko]] };
  }

  // ================= 巻き取り機（12 面）。1〜3 は機械の曲。4 で、題の旋律が帰ってくる =================
  var KW = 'Dm Dm Bb C Dm Dm Bb A'.split(' '), KN = { Dm: 38, Bb: 34, C: 36, A: 33 }, KH = { Dm: 'D4 A3 D4 F4 D4 A3 Eb4 D4', Bb: 'D4 Bb3 D4 F4 D4 Bb3 F4 D4', C: 'C4 G3 C4 E4 C4 G3 F4 E4', A: 'C#4 A3 C#4 E4 C#4 A3 F4 E4' }, KS = { Dm: ['D4 D4 A4 D4 C5 A4 G4 A4', 'D4 D4 D5 C5 A4 G4 A4 F4'], Bb: ['D4 D4 F4 D4 A4 F4 D4 F4', 'D4 F4 A4 D5 C5 A4 F4 A4'], C: ['C4 C4 G4 C4 A4 G4 E4 G4', 'C4 E4 G4 C5 D5 C5 A4 G4'], A: ['C#4 C#4 E4 A4 G4 E4 C#4 E4', 'A4 G4 E4 G4 A4 C#5 E5 C#5'] };
  function kikai() {
    var ne = [], ha = [], kn = [], hg = [], dd = [], sa = [], tn = [], te = [], kei = [], ko = [], no = [], i, KA = { Dm: 'D5 F5 A5 D6', Bb: 'D5 F5 Bb5 D6', C: 'C5 E5 G5 C6', A: 'C#5 E5 A5 C#6' }, KP = { Dm: 'D3+A3', Bb: 'D3+Bb3', C: 'C3+G3', A: 'C#3+A3' }; for (i = 0; i < 16; i++) {
      var b = i * 4, c = KW[i % 8], r = KN[c], f = i % 4 === 3; add(ne, [[b, r, .4, 1], [b + .5, r, .3, .62], [b + 1, r + 12, .3, .7], [b + 1.5, r, .3, .8], [b + 2, r, .4, .92], [b + 2.5, r + 12, .3, .66], [b + 3, r, .3, .8], [b + 3.5, r + (c === 'Dm' ? 1 : c === 'A' ? 4 : 12), .3, .74]]); add(ha, kiza(KH[c] + ' ' + KH[c], b, .25, [1, .5, .7, .9, .6, .5, .95, .6], 1)); add(kn, utu('kan', f ? '4 12 14:.7 15:.5' : '4 12', b)); add(hg, utu('hagu', '0 2:.7 4 6:.7 7:.5 8 10:.7 12 14:.7 15:.5', b)); add(dd, utu('dodon', i % 2 ? '0 6:.6 8:.9 11:.5' : '0 6:.6 8:.9', b));
      add(sa, kiza(KS[c][i >> 1 & 1], b, .5, [1, .7, .95, .72, .9, .74, .82, .8], 1)); if (f) add(sa, [[b + 3.25, midi('A4'), .25, .6], [b + 3.75, midi('C5'), .25, .66]]); add(tn, utu('ton', f ? '0 3:.6 6 8 10:.7 12 14:.8' : '0 3:.6 6 8 11:.6 14:.7', b)); add(te, utu('ten', f ? '2:.5 4 7:.5 10:.6 12 13:.8 14 15:.9' : '2:.5 4 7:.5 10:.6 12 15:.5', b)); if (i % 2) add(kei, kiza('r A5 r A5 r Bb5 r A5', b, .5, [1, .9, 1, .8], 1, .3)); add(ko, kiza([KA[c], KA[c], KA[c], KA[c]].join(' '), b, .25, [.9, .6, .75, .95], 1)); add(no, kiza(KP[c], b, 4, [1], 1, 3.8));
    }
    // 4：庭の曲と同じ和音・同じ旋律を、速く、大きく
    var W4 = 'Dm Fa C F Bb Fa GC F Dm Fa C F Bb Fa GC Dm'.split(' '), n4 = [], s4 = [], a4 = [], o4 = [], t4 = [], e4 = [], k4 = [], h4 = [], y4 = [], v1 = [1, 0, .82, .95, 0, .9, .68, .74]; W4.forEach(function (c, i) {
      var b = i * 4, r = NE[c], f = i % 4 === 3; if (c === 'GC') add(n4, [[b, r[0], .9, 1], [b + 1, r[0], .4, .7], [b + 1.5, r[0], .4, .8], [b + 2, r[1], .9, 1], [b + 3, r[1], .4, .7], [b + 3.5, r[1], .4, .8]]); else add(n4, [[b, r[0], .9, 1], [b + 1, r[0], .4, .7], [b + 1.5, r[1], .4, .8], [b + 2, r[0], .9, .95], [b + 3, r[1], .4, .7], [b + 3.5, r[0], .4, .8]]);
      add(s4, kiza(RI[c][(i >> 2) & 1], b, .5, v1, 1)); add(a4, kiza(AR[c] + ' ' + AR[c], b, .25, [1, .55, .75, .5, .85, .55, .75, .5], 1)); add(o4, kiza(NO[c], b, 4, [1], 1, 3.8)); add(t4, utu('ton', f ? '0 3:.6 6 8 10:.7 12 14:.8 15:.7' : '0 3:.6 6 8:.8 11:.6 14:.6', b)); add(e4, utu('ten', f ? '4 7:.5 10:.6 12 13:.7 14 15:.8' : '4 7:.5 12 15:.5', b)); add(k4, utu('dodon', '0 8:.8', b)); if (f) add(h4, utu('ki', '12:.8 14:.6', b)); add(h4, utu('ka', '2:.5 10:.5', b)); if (i === 3 || i === 7 || i === 11 || i === 15) add(y4, [[b + 2.5, midi('A6'), .4, .8], [b + 3, midi('D7'), .5, 1]]);
    }); var u4 = fu(UTA).filter(function (e) { return e[0] < 64; });
    return { bpm: 138, haku: 64, musi: 0, nami: .4, koe: [['hiku', 1, .46, 0, .02, ne, 3], ['kaku', 1, .16, -.30, .16, ha, 3], ['dodon', 1, .42, 0, .10, dd, 3], ['kan', 1, .26, .28, .26, kn, 3], ['hagu', 1, .24, .44, .08, hg, 3], ['nobe', 1, .11, 0, .3, no, 3], ['sami', 2, .48, -.18, .10, sa, 3], ['ton', 2, .52, -.05, .10, tn, 3], ['ten', 3, .42, .22, .12, te, 3], ['kaku', 3, .12, .36, .26, kei, 3], ['koto', 3, .24, .34, .20, ko, 3],
      ['hiku', 4, .46, 0, .02, n4], ['sami', 4, .50, -.20, .10, s4], ['fue', 4, .33, .04, .26, u4], ['suzu', 4, .18, .12, .30, zurasi(u4, 0, 12)], ['koto', 4, .28, .36, .22, a4], ['nobe', 4, .15, .10, .26, o4], ['ton', 4, .56, -.05, .10, t4], ['ten', 4, .44, .22, .12, e4], ['dodon', 4, .36, 0, .10, k4], ['ka', 4, .24, -.44, .18, h4.filter(function (e) { return e[1] === 'ka'; })], ['ki', 4, .22, -.40, .2, h4.filter(function (e) { return e[1] === 'ki'; })], ['yubi', 4, .16, .40, .34, y4]] };
  }

  // ================= 朝。題の旋律が、子守唄から、日の出まで =================
  function asa() {
    var W = 'F Fa C F Bb Fa GC F  Dm Fa C F Bb Fa GC F  Bb C F Dm Gm Fa GC F  Bb Bb F F Gm Gm C C'.split(/\s+/), K = { F: 'F3 C4 F4 A4 C5 A4 F4 C4', Dm: 'D3 A3 D4 F4 A4 F4 D4 A3', Fa: 'A2 F3 C4 F4 A4 F4 C4 F3', C: 'C3 G3 C4 D4 G4 D4 C4 G3', Bb: 'Bb2 F3 D4 F4 A4 F4 D4 F3', GC: 'G2 D3 Bb3 D4 C3 G3 D4 G4', Gm: 'G2 D3 Bb3 D4 F4 D4 Bb3 D3' }, NN = { F: 41, Dm: 38, Fa: 33, C: 36, Bb: 34, GC: 31, Gm: 31 }, P = { F: 'C4+A4', Dm: 'D4+A4', Fa: 'C4+F4', C: 'C4+G4', Bb: 'D4+F4', GC: 'D4+G4', Gm: 'D4+G4' }, Q = { F: 'F5+C6', Dm: 'F5+A5', Fa: 'F5+A5', C: 'D5+G5', Bb: 'F5+A5', GC: 'D5+G5', Gm: 'D5+G5' };
    var ko = [], no = [], n2 = [], ne = [], ta = [], t2 = [], ki = []; W.forEach(function (c, i) {
      var b = i * 4; add(ko, kiza(K[c], b, .5, [1, .55, .66, .72, .82, .6, .55, .46], 1)); add(no, kiza(P[c], b, 4, [1], 1, 4.1)); add(n2, kiza(Q[c], b, 4, [1], 1, 4.1)); ne.push([b, NN[c], 2.6, 1]); if (c === 'GC') ne.push([b + 2, 36, 1.8, .85]); else ne.push([b + 3, NN[c] + (NN[c] < 36 ? 12 : 0), .9, .5]); add(ta, utu('ton', i % 4 === 3 ? '0:.8 8:.5 14:.4' : '0:.8 10:.4', b)); add(t2, utu('ten', '4:.4 12:.5', b)); add(ki, kiza(['r', 'F6', 'r', 'C6', 'r', 'A6', 'r', 'C6'].join(' '), b, .5, [.7, .8, .6, .7], 1));
    });
    var u = fu(UTA).map(function (e) { return e[0] >= 60 && e[0] < 64 || e[0] >= 92 && e[0] < 96 ? [e[0], midi('F5'), e[2], e[3]] : e; });
    return { bpm: 72, haku: 128, musi: .16, tori: 1, koe: [['koto', 0, .32, -.18, .28, ko], ['nobe', 0, .14, .1, .32, no], ['suzu', 2, .26, .04, .36, zurasi(u, 0, 12)], ['fue', 3, .28, .06, .34, u], ['hiku', 3, .34, 0, .04, ne], ['ton', 3, .30, -.08, .2, ta], ['ten', 3, .18, .2, .2, t2], ['nobe', 3, .09, -.2, .34, n2], ['suzu', 3, .10, -.36, .38, ki]] };
  }

  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: niwa({ bpm: 110, dan: [1, 1, 1, 1], musi: .4 }), niwa: niwa({ bpm: 104, dan: [1, 2, 3, 4], musi: .55 }), gaju: gaju(), yoru: yoru(), musubi: musubi(), mizu: mizu(), fune: fune(), kikai: kikai(), asa: asa() } };
})(typeof window !== 'undefined' ? window : globalThis);
