// 曲。楽譜と、それを鳴らす時計。「おつかいの うた」一つのふしを、朝・遊び・夕方で、楽器と速さを変えて鳴らす
//   ト長調。口笛・木琴・おもちゃのピアノ。ふしの休む所では、ねじと歯車の音がこたえる
(function (G) {
  'use strict';
  var T = G.RAJI = G.RAJI || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])([b#]?)(-?\d)$/.exec(s); if (!m) throw new Error('音の名 ' + s); return NA[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + (+m[3] + 1) * 12; }
  /** 楽譜：'A4:1 C5:.5 r:1 F4+A4:2:.6' → [拍, 高さ, 長さ, 強さ] の列。| は小節の目印で、拍が合っているかも確かめる */
  function fu(s, v) { var o = [], t = 0; s.trim().split(/\s+/).forEach(function (w) { if (w === '|') { if (Math.abs(t / 4 - Math.round(t / 4)) > .001) throw new Error('小節の長さが合わない ' + t + ' : ' + s.slice(0, 60)); return; } var a = w.split(':'), d = +(a[1] || 1), g = (a[2] ? +a[2] : 1) * (v || 1); if (a[0] !== 'r') a[0].split('+').forEach(function (n) { o.push([t, midi(n), d, g]); }); t += d; }); o.nagasa = t; return o; }
  function kiza(s, at, d, ac, v, len) { var o = []; s.trim().split(/\s+/).forEach(function (w, i) { if (w !== 'r') w.split('+').forEach(function (n) { o.push([at + i * d, midi(n), len || d, ac[i % ac.length] * (v || 1)]); }); }); return o; }
  function add(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); return a; }
  function up(a, h, v, t) { return a.map(function (e) { return [e[0] + (t || 0), e[1] + h, e[2], e[3] * (v || 1)]; }); }
  function utu(na, s, at, v) { return s.trim().split(/\s+/).map(function (w) { var a = w.split(':'); return [at + a[0] * .25, na, .25, (a[1] ? +a[1] : 1) * (v || 1)]; }); }

  var NE = { G: [43, 38], C: [36, 43], D: [38, 45], Em: [40, 35], Am: [33, 40], Bm: [35, 42] };
  var NO = { G: 'G4+B4+D5', C: 'G4+C5+E5', D: 'F#4+A4+D5', Em: 'G4+B4+E5', Am: 'A4+C5+E5', Bm: 'F#4+B4+D5' };
  var KO = { G: 'G3 D4 G4 B4 D5 B4 G4 D4', C: 'C3 G3 C4 E4 G4 E4 C4 G3', D: 'D3 A3 D4 F#4 A4 F#4 D4 A3', Em: 'E3 B3 E4 G4 B4 G4 E4 B3', Am: 'A2 E3 A3 C4 E4 C4 A3 E3', Bm: 'B2 F#3 B3 D4 F#4 D4 B3 F#3' };
  function kw(s) { return s.trim().split(/\s+/); }

  // ================= おつかいの うた =================
  var A = 'G4:.5 B4:.5 D5:1 E5:.5 D5:.5 B4:1 | C5:.5 D5:.5 E5:1 D5:2 | G4:.5 B4:.5 D5:1 G5:.5 F#5:.5 E5:1 | D5:2.5 r:1.5 | E5:.5 F#5:.5 G5:1 D5:.5 E5:.5 D5:1 | C5:.5 B4:.5 A4:1 B4:.5 C5:.5 D5:1 | A4:.5 D5:.5 F#5:1 E5:.5 D5:.5 C5:.5 A4:.5 | G4:2.5 r:1.5 | ', WA = 'G C Em D C Am D G ';
  var B = 'E5:1.5 G5:.5 E5:1 D5:1 | B4:.5 D5:.5 E5:.5 D5:.5 B4:2 | C5:1.5 E5:.5 D5:1 C5:1 | B4:.5 C5:.5 D5:2 r:1 | E5:.5 E5:.5 G5:1 F#5:.5 E5:.5 D5:1 | B4:.5 D5:.5 G5:.5 B5:.5 A5:1 G5:1 | E5:.5 G5:.5 F#5:.5 E5:.5 D5:.5 C5:.5 A4:.5 B4:.5 | G4:2.5 r:1.5 | ', WB = 'C G Am G C Em D G ';
  // 間：ふしを休んで、木琴だけが、ころころ考えている
  var M = 'r:4 | r:2 B4:.5 D5:.5 E5:1 | r:4 | r:2 A4:.5 B4:.5 D5:1 | r:4 | r:2 G5:.5 E5:.5 D5:1 | r:1 C5:.5 r:.5 B4:.5 r:.5 A4:.5 r:.5 | G4:1 r:3 | ', WM = 'Em C Am D Em C Am D ';
  /** 遊びの曲。h 0 = 机と庭、1 = 湯の町、2 = 浜、3 = さいごの ねじ */
  function asobi(fusi, wa, bpm, h) {
    var W = kw(wa), u = fu(fusi), ko = [], ne = [], no = [], ta = [], sa = [], ne2 = [], kk = [], kd = []; W.forEach(function (c, i) {
      var b = i * 4, r = NE[c], K = KO[c].split(' '), fin = i % 4 === 3; add(ko, h === 1 ? kiza(KO[c], b, .5, [1, .5, .7, .8, .9, .6, .7, .5], 1) : kiza('r ' + K[2] + '+' + K[3] + ' r ' + K[3] + '+' + K[4] + ' r ' + K[2] + '+' + K[3] + ' r ' + K[3] + '+' + K[4], b, .5, [1, .8, 1, .7], 1, .3));
      add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(ne, h < 2 ? [[b, r[0], .9, 1], [b + 2, r[1], .9, .8]] : h === 2 ? [[b, r[0], 1.3, 1], [b + 1.5, r[0], .4, .6], [b + 2.5, r[1], .9, .8]] : [0, .5, 1.5, 2, 3, 3.5].map(function (x, j) { return [b + x, j > 2 ? r[1] : r[0], .4, [1, .6, .8, .95, .6, .7][j]]; }));
      add(ta, utu('ka', h === 3 ? '4 7:.4 12 15:.5' : '4 12', b)); add(sa, utu('sasa', '0:.5 2:.9 4:.5 6:.9 8:.5 10:.9 12:.5 14:.9', b)); add(ne2, utu('hagu', fin ? '10 11:.8 12 13:.8 14 15:.8' : '14:.6 15:.4', b)); add(kk, kiza([K[2], K[3], K[4], K[3], K[5], K[4], K[3], K[4]].join(' ') + ' ' + [K[2], K[3], K[4], K[3], K[5], K[4], K[3], K[2]].join(' '), b, .25, [1, .5, .7, .5], 1)); add(kd, utu('ton', h === 3 ? '0 6:.6 8:.9 14:.6' : '0 8:.8', b));
    });
    var koe = [['koto', 0, h === 1 ? .22 : .20, -.2, .26, ko], ['hiku', 0, .30, 0, .03, ne], ['nobe', 0, .045, 0, .4, no], ['ka', 0, .10, .2, .14, ta], ['sasa', 0, .055, .35, .06, sa], ['hagu', 0, .075, -.4, .12, ne2], ['ton', 0, .16, -.05, .14, kd]];
    if (h === 0) koe.push(['moku', 0, .42, .08, .2, u], ['omo', 0, .09, .25, .24, u]); else if (h === 1) koe.push(['san', 0, .36, .1, .26, u], ['moku', 0, .18, -.2, .2, up(u, 12)]); else if (h === 2) koe.push(['kuti', 0, .13, .05, .4, u], ['omo', 0, .10, .3, .3, u]); else koe.push(['omo', 0, .20, .1, .24, u], ['kuti', 0, .10, -.1, .36, up(u, 0)], ['kaku', 0, .05, .3, .14, kk]);
    return { bpm: bpm, haku: W.length * 4, nami: h === 2 ? .6 : 0, tori: h < 2 ? 1 : 0, koe: koe };
  }
  /** ゆっくりした唄。段が上がると、楽器がふえる */
  function yuru(fusi, wa, bpm, o) {
    var W = kw(wa), u = fu(fusi), ko = [], no = [], ne = [], ta = [], ka = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.4)); add(ko, kiza(KO[c], b, .5, [1, .45, .55, .65, .8, .5, .5, .4], 1)); ne.push([b, NE[c][0], 1.8, 1], [b + 2.5, NE[c][1], 1.2, .6]); add(ta, utu('sasa', '4:.8 12', b)); add(ka, utu('hagu', i % 4 === 3 ? '12 13:.8 14 15:.8' : '14:.7', b)); });
    return { bpm: bpm, haku: W.length * 4, nami: o.nami || 0, tori: o.tori, koe: [['nobe', 0, o.n || .07, 0, .5, no], ['koto', 0, .22, .14, .4, ko], [o.fue, o.f0 || 0, o.v || .17, -.05, .5, u], ['hiku', o.f1, .26, 0, .05, ne], ['omo', o.f1, .11, .24, .4, o.f1 > 0 ? up(u, 12) : u], ['sasa', o.u || 0, .05, .3, .1, ta], ['hagu', o.u || 0, .06, -.35, .14, ka], ['suzu', o.f1 + (o.f1 > 0 ? 1 : 9), .09, .3, .6, up(u, 12)]] };
  }
  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: yuru(A + B, WA + WB, 104, { fue: 'kuti', f1: 0, tori: 1 }), hajime: yuru(A + M + B, WA + WM + WB, 92, { fue: 'moku', v: .38, f1: 0, n: .06, tori: 1 }), yuu: yuru(B + A, WB + WA, 68, { fue: 'kuti', f1: 1, u: 9, n: .11, v: .15 }), asobi1: asobi(A + M + B + M, WA + WM + WB + WM, 108, 0), asobi2: asobi(B + M + A + M, WB + WM + WA + WM, 104, 1), asobi3: asobi(A + B + M, WA + WB + WM, 100, 2), asobi4: asobi(A + B + M + B, WA + WB + WM + WB, 126, 3) } };
})(typeof window !== 'undefined' ? window : globalThis);
