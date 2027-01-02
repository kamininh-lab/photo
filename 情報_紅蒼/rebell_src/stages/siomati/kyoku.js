// 曲。楽譜と、それを鳴らす時計。「待つ」の五つの音（ラ・ド・レ……ファ・レ）が、どの曲にも、かくれている
//   旋律は D・F・G・A・C の五つの音（奄美のしま唄に多い、民謡の並び）。潮が速くなるほど 速く、水の中では、同じふしが ゆっくり沈む
(function (G) {
  'use strict';
  var T = G.SIOMATI = G.SIOMATI || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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

  // 和音：低い弦、ひろがり、琴のくり返し
  var NE = { Dm: [38, 33], F: [41, 36], C: [36, 43], Am: [33, 40], Bb: [34, 41], Gm: [31, 38] };
  var NO = { Dm: 'F4+A4', F: 'F4+C5', C: 'E4+G4', Am: 'E4+A4', Bb: 'F4+D5', Gm: 'G4+D5' };
  var KO = { Dm: 'D3 A3 D4 F4 A4 F4 D4 A3', F: 'F3 C4 F4 A4 C5 A4 F4 C4', C: 'C3 G3 C4 E4 G4 E4 C4 G3', Am: 'A2 E3 A3 C4 E4 C4 A3 E3', Bb: 'Bb2 F3 Bb3 D4 F4 D4 Bb3 F3', Gm: 'G2 D3 Bb3 D4 G4 D4 Bb3 D3' };
  function kw(s) { return s.trim().split(/\s+/); } function up(a, h, v) { return zurasi(a, 0, h, v); }

  // ================= 潮待ちの唄 =================
  var A = 'A4:.5 C5:.5 D5:1.5 C5:.5 D5:1 | F5:1 D5:.5 C5:.5 A4:2 | G4:.5 A4:.5 C5:1 A4:.5 G4:.5 F4:1 | G4:1 A4:2.5 r:.5 | A4:.5 C5:.5 D5:1.5 F5:.5 G5:1 | A5:1 G5:.5 F5:.5 D5:2 | F5:.5 D5:.5 C5:1 A4:.5 C5:.5 D5:1 | D5:3 r:1 | ', WA = 'Dm F C Am Dm Bb C Dm ';
  var B = 'D5:1.5 C5:.5 A4:1 C5:1 | D5:.5 F5:.5 G5:1 F5:.5 D5:.5 C5:1 | A4:1 C5:.5 D5:.5 F5:1 D5:1 | C5:3 r:1 | A5:1.5 G5:.5 F5:1 D5:1 | G5:1 F5:.5 D5:.5 C5:2 | D5:.5 F5:.5 G5:.5 A5:.5 C6:1 A5:1 | G5:1 A5:2 r:1 | ', WB = 'Bb C F C Bb C Dm Am ';
  var C = 'D5:.5 D5:.5 r:.5 C5:.5 D5:.5 F5:.5 G5:1 | F5:.5 D5:.5 r:.5 C5:.5 A4:1.5 r:.5 | G4:.5 A4:.5 C5:.5 D5:.5 F5:1 D5:1 | C5:.5 D5:.5 F5:.5 G5:.5 A5:2 | C6:.5 A5:.5 G5:.5 F5:.5 G5:.5 A5:.5 F5:1 | D5:.5 F5:.5 D5:.5 C5:.5 A4:1.5 r:.5 | F5:1 G5:.5 F5:.5 D5:.5 C5:.5 D5:.5 F5:.5 | D5:3 r:1 | ', WC = 'Dm C Bb F Dm Am Bb Dm ';
  /** 合いの手。ふしの休む所で、高い鈴がこたえる */
  function kotae(n) { var o = [], i; for (i = 0; i < n; i++) { var b = i * 16 + 13.5; add(o, kiza(i % 2 ? 'A5 C6 D6' : 'D6 C6 A5', b, .5, [.8, .7, .9], 1, 1)); } return o; }
  /** 遊びの曲。hayai 0 = 浅瀬、1 = 潮、2 = 影、3 = うき */
  function asobi(fusi, wa, bpm, h) {
    var W = kw(wa), u = fu(fusi), ko = [], ne = [], no = [], ta = [], t2 = [], hg = [], kk = [], kd = []; W.forEach(function (c, i) {
      var b = i * 4, r = NE[c], K = KO[c].split(' '), fin = i % 8 === 7; add(ko, kiza(KO[c], b, .5, [1, .5, .65, .75, .85, .6, .6, .5], 1)); add(no, kiza(NO[c], b, 4, [1], 1, 4.2));
      add(ne, h === 0 ? [[b, r[0], 1.2, 1], [b + 2.5, r[1], .9, .7]] : h === 1 ? [[b, r[0], .9, 1], [b + 1.5, r[0], .4, .7], [b + 2, r[1], .9, .9], [b + 3.5, r[1], .4, .6]] : [0, .5, 1.5, 2, 2.5, 3.5].map(function (x, j) { return [b + x, j === 3 ? r[1] : r[0], .4, [1, .6, .8, .95, .6, .7][j]]; }));
      add(ta, utu('ton', h > 1 ? '0 3:.5 6:.7 8 11:.5 14:.8' : fin ? '0 6:.5 10:.7 14:.7' : '0 10:.7', b)); add(t2, utu('ten', fin ? '4:.8 12 13:.5 15:.7' : '4:.8 12', b)); add(hg, utu('hagu', '0:.7 2:.5 3:.3 4:.9 6:.5 7:.3 8:.7 10:.5 11:.3 12:.9 14:.5 15:.4', b));
      add(kk, kiza([K[0], K[2], K[3], K[2], K[4], K[3], K[2], K[3], K[0], K[2], K[4], K[3], K[5], K[4], K[3], K[2]].join(' '), b, .25, [1, .5, .6, .5, .8, .5, .6, .5], 1)); if (!(i % 2)) kd.push([b, 'dodon', .25, 1]);
    });
    var koe = [['koto', 0, h > 1 ? .18 : .25, -.2, .34, ko], ['hiku', 0, h > 1 ? .38 : .32, 0, .03, ne], ['nobe', 0, h > 1 ? .08 : .07, 0, .4, no], ['suzu', 0, .10, .34, .5, kotae(W.length / 4 | 0)]];
    if (h === 0) koe.push(['tuti', 0, .19, .04, .4, u], ['san', 0, .13, .2, .3, u]); else if (h === 1) koe.push(['san', 0, .26, .1, .28, u], ['fue', 0, .13, -.1, .4, u]); else koe.push(['san', 0, .28, .12, .22, u], ['fue', 0, .17, -.08, .36, h > 2 ? up(u, 0) : u]);
    koe.push(['ton', 0, [.16, .28, .34, .38][h], -.06, .18, ta], ['ten', 0, [.06, .15, .19, .22][h], .22, .2, t2]); if (h) koe.push(['hagu', 0, .035 + h * .01, .42, .08, hg]); if (h > 1) koe.push(['kaku', 0, .055, .3, .16, kk], ['dodon', 0, .22, 0, .2, kd]); return { bpm: bpm, haku: W.length * 4, nami: h > 1 ? .35 : .6, koe: koe };
  }
  /** ゆっくりした唄。題・夜・結びで、楽器と速さを変える */
  function yuru(fusi, wa, bpm, o) {
    var W = kw(wa), u = fu(fusi), ko = [], no = [], n2 = [], ne = [], ta = [], hi = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.4)); add(n2, kiza(NO[c], b, 4, [1], 1, 4.4)); add(ko, kiza(KO[c], b, .5, [1, .45, .55, .65, .8, .5, .5, .4], 1)); ne.push([b, NE[c][0], 1.8, 1], [b + 2.5, NE[c][1], 1.2, .6]); add(ta, utu('ton', '0 10:.5', b)); add(hi, kiza(KO[c], b + .25, .5, [.5, .3, .4, .5, .6, .4, .4, .3], 1)); });
    return { bpm: bpm, haku: W.length * 4, nami: 1, fukurou: o.fukurou, koe: [['nobe', 0, .11, 0, .5, no], ['koto', 0, .25, .14, .42, ko], [o.fue, o.f0 || 0, .20, -.05, .5, u], ['hiku', o.f1, .28, 0, .05, ne], ['san', o.f1, .15, .24, .34, u], ['suzu', o.f1, .07, .3, .6, up(u, 12)], ['ton', o.f1, .17, -.06, .24, ta], ['koto', o.f1, .11, -.3, .4, zurasi(hi, 0, 12)], ['nobe', o.f1, .05, .2, .5, zurasi(n2, 0, 12)]] };
  }
  /** 水の中。同じふしが、ぽつり、ぽつりと沈んでいく */
  function sizuka() { var W = kw('Dm Bb F C Dm Gm Bb Am'), no = [], ne = []; W.forEach(function (c, i) { add(no, kiza(NO[c], i * 4, 4, [1], 1, 4.6)); ne.push([i * 4, NE[c][0], 3, 1]); }); return { bpm: 58, haku: 32, nami: .5, koe: [['nobe', 0, .13, 0, .6, no], ['suzu', 0, .17, .1, .8, fu('A5:.5 C6:.5 D6:3 | r:4 | F5:1 D5:1 C5:2 | r:4 | A5:.5 C6:.5 D6:1 F6:2 | D6:4 | r:2 C6:1 A5:1 | A5:4 |')], ['koto', 0, .20, -.15, .6, fu('r:4 | D4:1 F4:1 Bb4:2 | r:4 | C4:1 E4:1 G4:2 | r:4 | G3:1 D4:1 G4:2 | r:4 | A3:1 E4:1 A4:2 |')], ['hiku', 0, .16, 0, .1, ne]] }; }

  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: yuru(A + B + A, WA + WB + WA, 84, { fue: 'fue', f1: 0, fukurou: .6 }), yoru: yuru(A + B, WA + WB, 74, { fue: 'tuti', f1: 1, fukurou: 1 }), sizuka: sizuka(), asobi1: asobi(A + B, WA + WB, 100, 0), asobi2: asobi(B + A + C, WB + WA + WC, 116, 1), asobi3: asobi(C + A + C + B, WC + WA + WC + WB, 128, 2), nusi: asobi(C + C + B + C, WC + WC + WB + WC, 142, 3), musubi: yuru(A + B + B + A, WA + WB + WB + WA, 80, { fue: 'fue', f1: 1 }) } };
})(typeof window !== 'undefined' ? window : globalThis);
