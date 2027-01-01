// 曲。楽譜と、それを鳴らす時計。遊んでいる間の曲には、ふしが無い。ひなたの一歩一歩が、その続きを鳴らす
//   旋律は C・E・F・G・B の五つの音（沖縄や与論のしま唄の並び）。E から始めると暗く、C に落ちると明るい。夜も朝も、同じ五つの音でできている
(function (G) {
  'use strict';
  var T = G.TODOKE = G.TODOKE || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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

  // 和音：低い弦、ひろがり、琴・四角い波のくり返し
  var NE = { C: [36, 43], Em: [40, 35], F: [41, 36], G: [31, 38], Am: [33, 40], E: [28, 40], Fd: [29, 41], B: [35, 40] };
  var NO = { C: 'E4+G4', Em: 'E4+B4', F: 'C4+A4', G: 'D4+B4', Am: 'E4+A4', E: 'E4+B4', Fd: 'F4+C5', B: 'F4+B4' };
  var AR = { C: 'C5 G5 B5 G5 E5 G5 C6 G5', Em: 'B4 E5 G5 B5 G5 E5 B5 G5', F: 'C5 F5 A5 F5 E5 F5 C6 A5', G: 'B4 F5 G5 B5 G5 F5 B5 G5', Am: 'C5 E5 A5 E5 G5 E5 C6 A5', E: 'B4 E5 F5 E5 B5 E5 G5 F5', Fd: 'C5 F5 G5 F5 C6 F5 E5 F5', B: 'B4 F5 G5 F5 B5 G5 E5 F5' };
  var KO = { C: 'C3 G3 C4 E4 G4 E4 C4 G3', Em: 'E3 B3 E4 G4 B4 G4 E4 B3', F: 'F3 C4 E4 F4 A4 F4 E4 C4', G: 'G2 D3 B3 F4 G4 F4 B3 D3', Am: 'A2 E3 A3 C4 G4 C4 A3 E3' };
  function kw(s) { return s.trim().split(/\s+/); }

  // ================= 花の唄 =================
  // 一歩ごとに鳴る音（Dai.cs の FUSI と同じ並び）。題と結びでは、この並びに拍がついて、ひとつの唄になる
  var GO = [60, 64, 65, 67, 71], FUSI = [5, 6, 7, 7, 8, 7, 6, 5, 4, 5, 6, 5, 3, 4, 5, 5, 7, 8, 10, 10, 8, 7, 8, 6, 5, 6, 7, 6, 5, 4, 3, 5, 5, 7, 8, 10, 11, 10, 8, 7, 8, 7, 6, 5, 4, 6, 5, 5], HAKU = [[0, 1], [1, .5], [1.5, .5], [2, 1], [3, 1], [4, .5], [4.5, .5], [5, 2.8]];
  function oto(i) { return GO[i % 5] + 12 * (i / 5 | 0); }
  function hana(h, v) { return FUSI.map(function (n, i) { var q = HAKU[i % 8]; return [(i / 8 | 0) * 8 + q[0], oto(n) + (h || 0), q[1], (i % 8 === 0 ? 1 : i % 8 === 7 ? .94 : .8) * (v || 1)]; }); }
  /** 唄の下にそう声。ひとつ下の音を、二拍ごとに */
  function soe() { var o = [], j; for (j = 0; j < 24; j++) { var i = (j / 4 | 0) * 8 + [0, 3, 5, 7][j % 4], q = HAKU[i % 8]; o.push([(i / 8 | 0) * 8 + q[0], oto(Math.max(0, FUSI[i] - 2)), [1.9, 1.9, .9, 2.6][j % 4], .8]); } return o; }
  var WH = kw('C Am Em C F C Am C F F G C');

  // 題・朝の道・結び
  function uta1(o) {
    var ko = [], no = [], ne = [], ta = [], t2 = [], ka = [], sa = [], n2 = []; WH.forEach(function (c, i) { var b = i * 4; add(ko, kiza(KO[c], b, .5, [1, .5, .65, .75, .85, .6, .6, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(n2, kiza({ C: 'G5+C6', Em: 'G5+B5', F: 'F5+C6', G: 'F5+B5', Am: 'G5+C6' }[c], b, 4, [1], 1, 4.1)); ne.push([b, NE[c][0], 2.8, 1], [b + 3, NE[c][1], .9, .6]); add(sa, kiza('r ' + { C: 'G4 r C5', Em: 'G4 r B4', F: 'F4 r C5', G: 'F4 r B4', Am: 'E4 r C5' }[c] + ' r ' + { C: 'E5 C5 G4', Em: 'E5 B4 G4', F: 'E5 C5 F4', G: 'G4 F4 G4', Am: 'E5 C5 E4' }[c], b, .5, [0, .8, 0, .9, 0, .9, .7, .6], 1)); add(ta, utu('ton', i % 4 === 3 ? '0 6:.5 10:.6 14:.5' : '0 10:.5', b)); add(t2, utu('ten', i % 2 ? '4:.7 12 15:.4' : '4:.7 12', b)); add(ka, utu('ka', '2:.4 6:.5 10:.4 14:.6', b)); });
    var u = hana(), d = o.dan; return { bpm: o.bpm, haku: 48, nami: o.nami, musi: o.musi, tori: o.tori, koe: [['yubi', o.hako ? 0 : 9, .20, 0, .4, hana(12)], ['suzu', o.hako ? 0 : 9, .12, .1, .4, hana(12)], ['nobe', 0, .12, 0, .32, no], ['koto', d[0], .30, -.2, .28, ko], ['fue', d[1], .30, .05, .36, u], ['san', d[1], .17, .22, .24, u], ['hiku', d[1], .34, 0, .04, ne], ['koto', d[2], .18, .3, .3, soe()], ['san', d[2], .22, -.3, .16, sa], ['ton', d[2], .34, -.06, .16, ta], ['ten', d[2], .20, .22, .18, t2], ['ka', d[2], .10, -.4, .16, ka], ['nobe', d[3], .08, -.2, .34, n2], ['suzu', d[3], .12, .14, .4, hana(12)]] };
  }

  // ================= 1〜4 面。しのび足の夜 =================
  function men1() {
    var W = kw('C C F F Am Am Em Em C C F F Em Em C C'), ko = [], no = [], ne = [], ka = [], mo = [], su = []; W.forEach(function (c, i) { var b = i * 4, k = KO[c].split(' '); add(no, kiza(NO[c], b, 4, [1], 1, 4.2)); add(ko, kiza([k[0], 'r', k[2], k[3], 'r', k[4], 'r', i % 2 ? k[5] : 'r'].join(' '), b, .5, [1, 0, .6, .75, 0, .6, 0, .5], 1)); ne.push([b, NE[c][0], .5, 1], [b + 1.5, NE[c][0], .3, .6], [b + 2.5, NE[c][1], .4, .8]); add(ka, utu('ka', i % 4 === 3 ? '4:.7 12:.7 14:.4 15:.5' : '4:.7 12:.7', b)); add(mo, kiza(i % 2 ? 'r r G4 r r C5 r r' : 'r r C5 r r r G4 r', b, .5, [.7], 1)); if (i % 4 === 3) su.push([b + 2, oto(13), 1, .7], [b + 3, oto(14), 1, .5]); });
    return { bpm: 92, haku: 64, nami: .25, musi: 1, koe: [['koto', 0, .26, -.18, .28, ko], ['nobe', 0, .11, 0, .3, no], ['hiku', 0, .36, 0, .03, ne], ['moku', 0, .15, .34, .22, mo], ['ka', 0, .08, -.42, .2, ka], ['suzu', 0, .10, .2, .4, su]] };
  }
  // ================= 5〜8 面。見回りの機械と、だるまさんがころんだ =================
  function men2() {
    var W = kw('Am Am Fd Fd Am Am E E F F C C Fd Fd E E'), ne = [], no = [], hg = [], mo = [], sa = [], kd = [], kn = []; W.forEach(function (c, i) { var b = i * 4, r = NE[c]; add(ne, [0, 1, 1.5, 2.5, 3, 3.5].map(function (x, j) { return [b + x, j === 3 ? r[1] : r[0], .26, [1, .7, .6, .9, .6, .7][j]]; })); add(no, kiza(NO[c], b, 4, [1], 1, 4)); add(hg, utu('hagu', '0 4:.5 8:.8 12:.5', b)); add(mo, kiza(i % 2 ? 'E4 r r E4 r F4 r r' : 'E4 r r E4 r r B4 r', b, .5, [1, .6, .7, .8], 1)); add(sa, kiza({ Am: 'r E4 r C5 r r E4 r', Fd: 'r F4 r C5 r r E4 r', E: 'r E4 r B4 r F4 r r', F: 'r F4 r C5 r E5 r r', C: 'r G4 r C5 r E5 r r' }[c], b, .5, [.8], 1)); if (i % 2 === 0) kd.push([b, 'dodon', .25, .7]); if (i % 4 === 3) kn.push([b + 3, 'kan', .25, .7]); });
    return { bpm: 104, haku: 64, nami: .15, musi: .7, koe: [['hiku', 0, .42, 0, .03, ne], ['nobe', 0, .11, 0, .3, no], ['moku', 0, .18, .3, .18, mo], ['san', 0, .20, -.24, .18, sa], ['hagu', 0, .07, .4, .1, hg], ['dodon', 0, .22, 0, .2, kd], ['kan', 0, .05, -.4, .3, kn]] };
  }
  // ================= 9〜11 面。潮の三拍子 =================
  function men3() {
    var W = kw('F F C C F F Em Em Am Am F F G G C C'), K = { C: 'C3 G3 E4 G4 B4 G4', F: 'F3 C4 E4 G4 C5 G4', Em: 'E3 B3 E4 G4 B4 G4', Am: 'A2 E3 C4 E4 G4 E4', G: 'G2 F3 B3 F4 G4 F4' }, ko = [], no = [], ne = [], ta = [], t2 = [], su = []; W.forEach(function (c, i) { var b = i * 3, r = NE[c]; add(ko, kiza(K[c], b, .5, [1, .5, .65, .75, .9, .55], 1)); add(no, kiza(NO[c], b, 3, [1], 1, 3.1)); ne.push([b, r[0], 1.7, 1], [b + 2, r[1], .8, .6]); add(ta, utu('ton', i % 4 === 3 ? '0 8:.5 10:.6' : '0 8:.4', b)); add(t2, utu('ten', i % 2 ? '4:.6 8:.7' : '4:.6', b)); if (i % 2) su.push([b, oto(13 + i % 3), 1, .5], [b + 1, oto(12), 1, .4]); });
    return { bpm: 100, haku: 48, nami: 1, musi: .4, koe: [['koto', 0, .29, -.16, .28, ko], ['nobe', 0, .12, 0, .32, no], ['hiku', 0, .36, 0, .04, ne], ['ton', 0, .26, -.05, .18, ta], ['ten', 0, .12, .24, .2, t2], ['suzu', 0, .09, .2, .44, su]] };
  }
  // ================= 12 面と、そのあと。さいごの戸口 =================
  function saigo() {
    var W = kw('Am F C Em Am F G C'), ko = [], no = [], ne = [], kd = [], n2 = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.3)); add(n2, kiza({ C: 'G5+C6', Em: 'G5+B5', F: 'F5+C6', G: 'F5+B5', Am: 'E5+C6' }[c], b, 4, [1], 1, 4.3)); add(ko, kiza(KO[c], b, .5, [1, .45, .6, .7, .85, .5, .55, .4], 1)); ne.push([b, NE[c][0], 3.4, 1]); add(kd, utu('dodon', '0 1.2:.55', b, 1, 1)); });
    return { bpm: 80, haku: 32, nami: .6, musi: .5, koe: [['nobe', 0, .14, -.1, .36, no], ['koto', 0, .25, .16, .34, ko], ['hiku', 0, .32, 0, .05, ne], ['dodon', 0, .14, 0, .2, kd], ['nobe', 1, .07, .2, .4, n2]] };
  }

  // ================= 話 =================
  // 岬：海と、遠い船
  function misaki() { var W = kw('C F Am F C F Em C'), no = [], ko = []; W.forEach(function (c, i) { add(no, kiza(NO[c], i * 4, 4, [1], 1, 4.4)); add(ko, kiza(KO[c].split(' ').map(function (x, j) { return j === 0 || j === 3 || j === 6 ? x : 'r'; }).join(' '), i * 4, .5, [1, 0, 0, .7, 0, 0, .55, 0], 1)); }); return { bpm: 62, haku: 32, nami: 1, musi: .5, koe: [['nobe', 0, .14, 0, .36, no], ['koto', 0, .30, .14, .34, ko], ['fue', 1, .20, -.05, .5, fu('r:4 | r:1 C5:1 E5:1 F5:1 | E5:3 r:1 | r:4 | r:4 | r:1 F5:1 E5:1 C5:1 | B4:3 r:1 | r:4 |')]] }; }
  // 通り：しのび足
  function tori() { var W = kw('C F Am Em C F Em C'), ne = [], mo = [], no = [], sa = []; W.forEach(function (c, i) { var b = i * 4; add(ne, [[b, NE[c][0], .3, 1], [b + 1, NE[c][1], .26, .6], [b + 2, NE[c][0], .3, .8], [b + 3, NE[c][1], .26, .6]]); add(mo, kiza(i % 2 ? 'r C5 r r G4 r r r' : 'r G4 r r C5 r E5 r', b, .5, [.8], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 4.2)); if (i % 2) add(sa, kiza({ F: 'F4 r C5 r', Em: 'E4 r G4 B4', C: 'G4 r E4 C4' }[c] || 'E4 r C5 r', b + 2, .5, [.9, 0, .8, .7], 1)); }); return { bpm: 84, haku: 32, nami: .3, musi: 1, koe: [['hiku', 0, .34, 0, .04, ne], ['moku', 0, .18, .28, .24, mo], ['nobe', 0, .09, 0, .32, no], ['san', 1, .20, -.2, .26, sa]] }; }
  // 船の灯りが、こちらを向く
  function fune() { var W = kw('E E Fd Fd E E B E'), no = [], ne = [], kd = [], hg = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.2)); add(ne, [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(function (x, j) { return [b + x, NE[c][0], .24, j % 4 ? .5 : 1]; })); add(kd, utu('dodon', '0 1.2:.5 4:0', b, 1, 1)); add(hg, utu('hagu', '0 4:.6 8:.8 12:.6', b)); }); return { bpm: 96, haku: 32, nami: .8, koe: [['nobe', 0, .17, 0, .34, no], ['hiku', 0, .32, 0, .03, ne], ['dodon', 0, .34, 0, .2, kd], ['hagu', 0, .07, .3, .1, hg]] }; }

  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: uta1({ bpm: 78, dan: [0, 0, 9, 0], nami: .8, musi: .5 }), misaki: misaki(), tori: tori(), mati1: men1(), mati2: men2(), mati3: men3(), fune: fune(), saigo: saigo(), asa: uta1({ bpm: 104, dan: [0, 9, 0, 9], nami: .3, tori: 1 }), musubi: uta1({ bpm: 74, hako: 1, dan: [1, 1, 2, 2], nami: .7, tori: 1 }) } };
})(typeof window !== 'undefined' ? window : globalThis);
