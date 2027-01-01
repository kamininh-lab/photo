// 曲。楽譜と、それを鳴らす時計。子ガメが海へ帰るほど、楽器がふえていく
//   旋律は C・E・F・G・B の五つの音（沖縄や与論のしま唄の並び）。E から始めると暗く、C に落ちると明るい。夜も朝も、同じ五つの音でできている
(function (G) {
  'use strict';
  var T = G.NAGISA = G.NAGISA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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

  // ================= 題と、1〜3 面。波にゆれる、しま唄 =================
  var WA = kw('C Em G C C F G C  C Em G C Am F G C  C F Am G F Am G C  C F C G Am F G G');
  var UA = 'G4:1.5 B4:.5 C5:2 | E5:1 C5:.5 B4:.5 G4:2 | F4:1 G4:.5 B4:1 C5:.5 B4:1 | G4:3 r:1 | E4:.5 F4:.5 G4:1 B4:1 C5:1 | E5:1.5 F5:.5 E5:1 C5:1 | B4:.5 C5:.5 B4:.5 G4:.5 F4:1 G4:1 | E4:3 r:1 | ' +
    'G4:1.5 B4:.5 C5:2 | E5:1 C5:.5 B4:.5 G4:1 B4:1 | F4:1 G4:.5 B4:1 C5:.5 B4:1 | G4:2.5 B4:.5 C5:1 | E5:1.5 C5:.5 B4:1 C5:1 | F5:1.5 G5:.5 F5:.5 E5:.5 C5:1 | B4:.5 C5:.5 E5:.5 C5:.5 B4:1 G4:1 | C5:3 r:1 | ';
  var UB = 'G5:1.5 F5:.5 E5:2 | F5:1 E5:.5 C5:.5 B4:1 C5:1 | C5:1 E5:1 F5:1 G5:1 | B5:2 G5:2 | C6:1.5 B5:.5 G5:1 F5:1 | E5:1 F5:.5 E5:.5 C5:2 | B4:.5 C5:.5 E5:1 F5:.5 E5:.5 B4:1 | C5:3 r:1 |';
  var UTA = UA + UB + ' r:16 | r:2 G4:.5 B4:.5 C5:.5 E5:.5 | F5:2 E5:1 C5:1 | B4:2 G4:1 F4:1 | G4:3 r:1 |';
  // 三線の手。ひとつ弾いて、ひとつすくう
  var SA = { C: ['C4 r G4 B4 C5 r B4 G4', 'C4 G4 r B4 C5 E5 C5 B4'], Em: ['E4 r G4 B4 E5 r B4 G4', 'E4 B4 r G4 B4 C5 B4 G4'], F: ['F4 r C5 E5 F5 r E5 C5', 'F4 C5 r E5 C5 B4 C5 E5'], G: ['G4 r B4 F4 G4 r B4 C5', 'G4 B4 r C5 B4 G4 F4 G4'], Am: ['E4 r C5 B4 C5 r E5 C5', 'E4 C5 r E5 C5 B4 G4 B4'] };
  function hama1(o) {
    var d = o.dan, sa = [], ne = [], ar = [], no = [], ko = [], ta = [], t2 = [], sb = [], ss = [], yu = []; WA.forEach(function (c, i) {
      var b = i * 4, r = NE[c]; add(sa, kiza(SA[c][i % 2], b, .5, [1, .7, .76, .86, .94, .66, .8, .64], 1)); add(ne, [[b, r[0], 1.4, 1], [b + 1.5, r[1], .4, .6], [b + 2.5, r[0], .9, .8], [b + 3.5, r[1], .4, .6]]); add(ar, kiza(AR[c] + ' ' + AR[c], b, .25, [1, .5, .7, .5, .85, .5, .75, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 3.8)); add(ko, kiza(KO[c], b, .5, [1, .5, .65, .75, .85, .6, .6, .5], 1));
      add(ta, utu('ton', i % 4 === 3 ? '0 6:.7 8 12:.6 14:.8' : '0 6:.7 8:.8', b)); add(t2, utu('ten', i % 4 === 3 ? '4 10:.5 12 13:.5 15:.7' : '4 12:.9 14:.45', b)); add(sb, utu('ka', i % 2 ? '2:.6 3:.5 4 10:.6 11:.5 12 14:.5' : '2:.6 3:.5 4 10:.6 11:.5 12', b)); add(ss, utu('sasa', '0:.4 2 4:.5 6 8:.4 10 12:.5 14', b)); if (i === 15 || i === 23 || i === 31) add(yu, [[b + 2.5, midi('G6'), .4, .8], [b + 3, midi('C7'), .5, 1]]);
    });
    var u = fu(UTA); return { bpm: o.bpm, haku: 128, nami: o.nami, musi: .25, koe: [['san', d[0], .50, -.16, .14, sa], ['hiku', d[0], .38, 0, .02, ne], ['ton', d[1], .46, -.05, .12, ta], ['ten', d[1], .36, .22, .14, t2], ['ka', d[1], .20, -.42, .14, sb], ['koto', d[1], .20, .36, .24, ko], ['fue', d[2], .28, .06, .28, u], ['suzu', d[2], .13, .12, .32, zurasi(u, 0, 12)], ['kaku', d[3], .12, -.34, .16, ar], ['nobe', d[3], .12, .12, .22, no], ['sasa', d[3], .30, .30, .05, ss], ['yubi', d[3], .13, .40, .34, yu]] };
  }

  // ================= 4〜6 面。エイサーのように、はねる（三つずつ） =================
  var W2 = kw('C C F C Am Em G G  C C F C F G C C  F C F G Am Em F G');
  var U2 = 'C5:2/3 B4:1/3 G4:1 B4:2/3 C5:1/3 E5:1 | C5:2/3 B4:1/3 G4:2/3 E4:1/3 G4:2 | F4:2/3 G4:1/3 B4:1 C5:2/3 B4:1/3 C5:1 | E5:2/3 C5:1/3 B4:2/3 C5:1/3 G4:2 | E5:1 C5:2/3 B4:1/3 C5:1 E5:1 | G5:1 E5:2/3 C5:1/3 B4:2 | F5:2/3 E5:1/3 B4:2/3 C5:1/3 B4:1 G4:1 | G4:2 r:2 | ' +
    'C5:2/3 B4:1/3 G4:1 B4:2/3 C5:1/3 E5:1 | C5:2/3 B4:1/3 G4:2/3 E4:1/3 G4:1 C5:1 | F5:2/3 G5:1/3 F5:1 E5:2/3 C5:1/3 F5:1 | E5:2/3 F5:1/3 E5:2/3 C5:1/3 G4:2 | F5:1 E5:2/3 C5:1/3 F5:1 G5:1 | B5:1 G5:2/3 F5:1/3 E5:2/3 F5:1/3 B4:1 | C5:3 r:1 | r:4 | ' +
    'C6:2 B5:2/3 G5:1/3 F5:1 | E5:2 G5:2 | F5:2/3 E5:1/3 C5:1 F5:2/3 E5:1/3 C5:1 | B4:2 G4:2 | C5:1 E5:1 G5:1 E5:1 | B5:1.5 G5:.5 E5:2 | F5:2/3 G5:1/3 F5:2/3 E5:1/3 C5:1 E5:1 | F5:1 B4:1 G4:2 |';
  var S2 = { C: 'C4 r G4 C5 r B4 G4 r E4 G4 r B4', F: 'F4 r C5 E5 r C5 F4 r C5 E5 r C5', G: 'G4 r B4 F4 r B4 G4 r B4 C5 r B4', Am: 'E4 r C5 E5 r C5 B4 r G4 B4 r C5', Em: 'E4 r B4 E5 r B4 G4 r E4 G4 r B4' };
  function hama2() {
    var sa = [], ne = [], no = [], ta = [], t2 = [], ka = [], ss = [], mo = [], yu = []; W2.forEach(function (c, i) {
      var b = i * 4, r = NE[c], a = AR[c].split(' ').filter(function (_, j) { return j < 6; }); add(sa, kiza(S2[c], b, 1 / 3, [1, 0, .7, .9, 0, .66, .96, 0, .7, .86, 0, .62], 1)); add(ne, [[b, r[0], .9, 1], [b + 1, r[1], .6, .7], [b + 5 / 3, r[0], .3, .6], [b + 2, r[0], .9, .9], [b + 3, r[1], .6, .7]]); add(no, kiza(NO[c], b, 4, [1], 1, 3.8));
      add(ta, utu('ton', i % 4 === 3 ? '0 3:.7 6 8:.6 9 10:.6 11:.8' : '0 3:.6 5:.6 6 9:.7', b, 1, 1 / 3)); add(t2, utu('ten', i % 2 ? '3 9 11:.6' : '3 8:.5 9', b, 1, 1 / 3)); add(ka, utu('ka', '2:.6 3 5:.6 8:.6 9 11:.6', b, 1, 1 / 3)); add(ss, utu('sasa', '0 2:.6 3 5:.6 6 8:.6 9 11:.6', b, 1, 1 / 3)); add(mo, kiza(a.concat(a).join(' '), b, 1 / 3, [.9, .5, .7, .8, .5, .6], 1)); if (i % 8 === 7) add(yu, [[b + 1, midi('G6'), .3, .7], [b + 5 / 3, midi('G6'), .3, .7], [b + 2, midi('C7'), .5, 1]]);
    });
    var u = fu(U2); return { bpm: 112, haku: 96, nami: .6, musi: .2, koe: [['san', 0, .52, -.14, .12, sa], ['hiku', 0, .40, 0, .02, ne], ['ten', 0, .32, .22, .14, t2], ['ton', 1, .54, -.05, .12, ta], ['ka', 1, .24, -.42, .14, ka], ['fue', 1, .28, .06, .26, u], ['san', 2, .22, .30, .16, zurasi(u, 0, 0)], ['moku', 2, .18, .38, .2, mo], ['nobe', 3, .12, .1, .22, no], ['sasa', 3, .32, .32, .05, ss], ['suzu', 3, .15, -.3, .32, zurasi(u, 0, 12)], ['yubi', 3, .15, .42, .34, yu]] };
  }

  // ================= 7〜9 面。E から始まる、潮の三拍子 =================
  var W3 = kw('E E Fd E E Am Fd B  E E Fd E Am Fd B E  C G Am Em F C Fd B  E Fd E Fd Am Fd B E');
  var K3 = { E: 'E3 B3 E4 F4 B4 F4', Fd: 'F3 C4 E4 F4 C5 F4', Am: 'A2 E3 C4 E4 B4 E4', B: 'B2 F3 B3 E4 F4 B4', C: 'C3 G3 C4 E4 B4 G4', G: 'G2 F3 B3 F4 G4 B4', Em: 'E3 B3 G4 B4 E5 B4', F: 'F3 C4 F4 C5 E5 C5' };
  var U3 = 'E5:1.5 F5:.5 E5:1 | B4:2 C5:1 | F5:1 E5:.5 C5:.5 B4:1 | E4:2.5 r:.5 | G4:1 B4:1 C5:1 | E5:1.5 C5:.5 B4:1 | C5:.5 B4:.5 G4:1 F4:1 | B4:2.5 r:.5 | ' +
    'E5:1.5 F5:.5 E5:1 | B4:2 C5:1 | F5:1 G5:.5 F5:.5 E5:1 | B5:2.5 r:.5 | C6:1 B5:.5 G5:.5 E5:1 | F5:1 E5:.5 C5:.5 B4:1 | F4:.5 G4:.5 B4:1 F4:1 | E4:2.5 r:.5 | ' +
    'G5:1.5 E5:.5 C5:1 | B4:1 G4:2 | C5:1 E5:1 G5:1 | B5:2 G5:1 | F5:1.5 G5:.5 F5:1 | E5:1 C5:2 | F5:.5 E5:.5 C5:1 B4:1 | F4:1 B4:1.5 r:.5 | ' +
    'E5:2 B4:1 | C5:1 F5:2 | E5:2 B5:1 | C6:1 B5:.5 G5:.5 F5:1 | E5:1.5 C5:.5 B4:1 | C5:1 B4:.5 G4:.5 F4:1 | B4:1 F4:1 G4:1 | E4:2.5 r:.5 |';
  function hama3() {
    var ko = [], ne = [], no = [], sa = [], ta = [], t2 = [], ka = [], su = []; W3.forEach(function (c, i) {
      var b = i * 3, r = NE[c], k = K3[c].split(' '); add(ko, kiza(K3[c], b, .5, [1, .55, .7, .8, .9, .6], 1)); add(ne, [[b, r[0], 1.8, 1], [b + 2, r[1], .8, .65]]); add(no, kiza(NO[c], b, 3, [1], 1, 3)); add(sa, kiza([k[2], 'r', k[3], k[4], 'r', k[3]].join(' '), b, .5, [1, 0, .7, .9, 0, .7], 1));
      add(ta, utu('ton', i % 4 === 3 ? '0 6:.6 8:.7 10' : '0 6:.6', b)); add(t2, utu('ten', i % 2 ? '4 8 11:.5' : '4:.8 8', b)); add(ka, utu('ka', '2:.5 4 7:.5 8', b)); if (i % 2) add(su, kiza('B5 E6 F6 B6', b + 1, .5, [.6, .8, .7, .5], 1));
    });
    var u = fu(U3, 1, 3); return { bpm: 108, haku: 96, nami: 1, koe: [['koto', 0, .36, -.16, .22, ko], ['hiku', 0, .40, 0, .03, ne], ['nobe', 0, .12, .1, .24, no], ['ton', 1, .54, -.05, .14, ta], ['san', 1, .34, .24, .14, sa], ['fue', 1, .29, .05, .30, u], ['ten', 2, .40, .22, .14, t2], ['ka', 2, .22, -.42, .16, ka], ['suzu', 3, .15, .32, .36, su], ['kaku', 3, .13, -.28, .2, zurasi(u, 0, 0)], ['suzu', 3, .12, .1, .32, zurasi(u, 0, 12)]] };
  }

  // ================= 巡視機。同じ五つの音が、機械のきざみに追われる =================
  var W4 = kw('E E Fd Fd E E B B  E E Fd Fd Am Fd B B  C C G G Am Am Fd B');
  var U4 = 'E5:.5 E5:.5 F5:.5 E5:1 B4:1.5 | r:.5 B4:.5 C5:.5 B4:.5 G4:1 B4:1 | F5:.5 F5:.5 G5:.5 F5:1 C5:1.5 | r:.5 C5:.5 E5:.5 F5:.5 E5:1 C5:1 | E5:.5 E5:.5 F5:.5 E5:1 B5:1.5 | r:.5 B5:.5 G5:.5 F5:.5 E5:2 | F5:.5 E5:.5 C5:.5 B4:1 F4:1.5 | B4:3 r:1 | ' +
    'E5:.5 E5:.5 F5:.5 E5:1 B4:1.5 | r:.5 B4:.5 C5:.5 E5:.5 G5:1 E5:1 | F5:.5 F5:.5 G5:.5 F5:1 C6:1.5 | r:.5 B5:.5 G5:.5 F5:.5 C5:2 | E5:1 C5:.5 E5:1 G5:1.5 | F5:1 E5:.5 C5:1 F5:1.5 | B5:1 G5:.5 F5:1 B4:1.5 | F5:1 B5:3 | ' +
    'C6:1.5 B5:.5 G5:2 | E5:1 G5:1 C6:2 | B5:1.5 G5:.5 F5:2 | G5:1 B5:3 | C6:1 B5:1 G5:1 E5:1 | G5:1.5 E5:.5 C5:2 | F5:.5 E5:.5 C5:.5 B4:.5 F5:1 G5:1 | B5:2 F5:1 G5:1 |';
  function junsi() {
    var ba = [], sa = [], ar = [], no = [], kd = [], ta = [], t2 = [], hg = [], kn = [], ss = []; W4.forEach(function (c, i) {
      var b = i * 4, r = NE[c], a = r[0] < 31 ? r[0] + 12 : r[0]; add(ba, [0, .5, .75, 1.5, 2, 2.5, 2.75, 3.5].map(function (x, j) { return [b + x, a + (j === 3 || j === 7 ? 12 : 0), .3, [1, .6, .7, .8, .95, .6, .7, .8][j]]; })); add(ar, kiza(AR[c] + ' ' + AR[c], b, .25, [1, .5, .7, .9, .5, .7, .9, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 3.9)); add(sa, kiza({ E: 'E4 E4 r E4 F4 r E4 B4', Fd: 'F4 F4 r F4 G4 r F4 C5', B: 'B4 B4 r G4 F4 r G4 B4', Am: 'C5 C5 r B4 C5 r E5 C5', C: 'C5 C5 r G4 C5 r B4 G4', G: 'G4 G4 r B4 C5 r B4 G4' }[c], b, .5, [1, .6, 0, .8, .9, 0, .7, .8], 1));
      add(kd, utu('dodon', i % 4 === 3 ? '0 8:.8 12:.7' : '0 10:.7', b)); add(ta, utu('ton', '0 3:.6 6 10 11:.5 14:.7', b)); add(t2, utu('ten', i % 4 === 3 ? '4 8:.5 10:.6 12 13:.6 14:.7 15:.9' : '4 12 15:.4', b)); add(hg, utu('hagu', '0 1:.5 2:.7 3:.5 4 5:.5 6:.7 7:.5 8 9:.5 10:.7 11:.5 12 13:.5 14:.7 15:.5', b)); if (i % 2) add(kn, utu('kan', '4 12:.7', b)); add(ss, utu('sasa', '2 6 10 14', b));
    });
    var u = fu(U4); return { bpm: 138, haku: 96, nami: .5, koe: [['hiku', 0, .46, 0, .02, ba], ['hagu', 0, .17, .36, .08, hg], ['dodon', 0, .46, 0, .12, kd], ['san', 0, .36, -.2, .12, sa], ['ton', 1, .50, -.05, .1, ta], ['ten', 1, .44, .22, .12, t2], ['fue', 1, .28, .05, .26, u], ['kan', 1, .12, -.44, .2, kn], ['kaku', 2, .15, -.34, .14, ar], ['suzu', 2, .15, .14, .3, zurasi(u, 0, 12)], ['nobe', 3, .14, .1, .24, no], ['sasa', 3, .36, .3, .05, ss], ['koto', 3, .26, .3, .2, u]] };
  }
  // 最後のひと手。心の音と、息
  function saigo() { return { bpm: 72, haku: 16, nami: 1, koe: [['dodon', 0, .34, 0, .2, utu('dodon', '0 1.2:.6 4 5.2:.6 8 9.2:.6 12 13.2:.6', 0, 1, 1)], ['nobe', 0, .15, 0, .36, kiza('E4+B4 F4+B4', 0, 8, [1], 1, 8)], ['suzu', 0, .18, .2, .5, fu('r:2 B5:1 C6:1 | E6:4 | r:2 B5:1 F6:1 | E6:4 |')]] }; }

  // ================= 夜の話 =================
  function yoru() {
    var W = kw('C F Am G C F G C'), ko = [], no = []; W.forEach(function (c, i) { add(no, kiza(NO[c], i * 4, 4, [1], 1, 4.2)); add(ko, kiza(KO[c].split(' ').map(function (x, j) { return j % 2 && j !== 3 ? 'r' : x; }).join(' '), i * 4, .5, [1, 0, .7, .5, .85, 0, .6, 0], 1)); });
    return { bpm: 66, haku: 32, nami: 1, musi: .5, koe: [['nobe', 0, .13, 0, .3, no], ['koto', 0, .32, .14, .3, ko], ['san', 1, .30, -.1, .34, fu('r:4 | r:2 G4:.5 B4:.5 C5:1 | E5:1.5 C5:.5 B4:2 | G4:4 | r:4 | r:1 F4:.5 G4:.5 B4:1 C5:1 | B4:1 G4:.5 F4:.5 G4:2 | E4:4 |')]] };
  }

  // ================= 結び。同じしま唄が、オルゴールから、朝の光まで =================
  function musubi() {
    var W = WA.slice(0, 24), ko = [], no = [], n2 = [], ne = [], ta = [], t2 = []; W.forEach(function (c, i) { var b = i * 4; add(ko, kiza(KO[c], b, .5, [1, .5, .65, .75, .85, .6, .6, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(n2, kiza({ C: 'G5+C6', Em: 'G5+B5', F: 'F5+C6', G: 'F5+B5', Am: 'G5+C6' }[c], b, 4, [1], 1, 4.1)); ne.push([b, NE[c][0], 2.8, 1], [b + 3, NE[c][1], .9, .6]); add(ta, utu('ton', '0:.7 10:.4', b)); add(t2, utu('ten', '4:.4 12:.5', b)); });
    var u = fu(UA + UB); return { bpm: 76, haku: 96, nami: 1, tori: 1, koe: [['koto', 0, .32, -.18, .28, ko], ['nobe', 0, .14, .1, .3, no], ['suzu', 1, .27, .04, .36, zurasi(u, 0, 12)], ['fue', 2, .28, .06, .34, u], ['san', 2, .20, .22, .26, u], ['hiku', 2, .34, 0, .04, ne], ['ton', 2, .28, -.08, .2, ta], ['ten', 2, .16, .2, .2, t2], ['nobe', 2, .09, -.2, .34, n2]] };
  }

  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: hama1({ bpm: 96, dan: [0, 0, 0, 1], nami: .8 }), hama1: hama1({ bpm: 102, dan: [0, 1, 1, 2], nami: .7 }), hama2: hama2(), hama3: hama3(), junsi: junsi(), saigo: saigo(), yoru: yoru(), musubi: musubi(), asa: hama1({ bpm: 122, dan: [0, 0, 1, 2], nami: .5 }) } };
})(typeof window !== 'undefined' ? window : globalThis);
