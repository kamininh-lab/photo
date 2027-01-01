// 曲。奄美の民謡の五つの音（ラ・ド・レ・ミ・ソ）で書いた「おかえりの唄」。荷を返すたびに、町の音が ひとつずつ、曲の中へ もどってくる
//   uta[名] = { bpm, haku 輪の拍の数, nami 波, musi 虫, tori 小鳥, koe: [[楽器, 何面 返したら鳴るか, 大きさ, 左右, ひびき, 音の列, （何面まで）], …] }
(function (G) {
  'use strict';
  var T = G.KURA = G.KURA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])([b#]?)(-?\d)$/.exec(s); if (!m) throw new Error('音の名 ' + s); return NA[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + (+m[3] + 1) * 12; }
  /** 楽譜：'A4:1 C5:.5 r:1 F4+A4:2:.6' → [拍, 高さ, 長さ, 強さ]。| は小節の目印で、拍が合うかも確かめる */
  function fu(s, v, h, bar) { var o = [], t = 0; s.trim().split(/\s+/).forEach(function (w) { if (w === '|') { if (Math.abs(t / (bar || 4) - Math.round(t / (bar || 4))) > .001) throw new Error('小節の長さが合わない ' + t + ' : ' + s.slice(0, 60)); return; } var a = w.split(':'), d = +(a[1] || 1), g = (a[2] ? +a[2] : 1) * (v || 1); if (a[0] !== 'r') a[0].split('+').forEach(function (n) { o.push([t, midi(n) + (h || 0), d, g]); }); t += d; }); return o; }
  function kiza(s, at, d, ac, len) { var o = []; s.trim().split(/\s+/).forEach(function (w, i) { if (w !== 'r') w.split('+').forEach(function (n) { o.push([at + i * d, midi(n), len || d, ac[i % ac.length]]); }); }); return o; }
  function add(a, b) { for (var i = 0; i < b.length; i++) a.push(b[i]); return a; }
  /** 打つ物：'0 6 10:.5' = 16 分の何番目か */
  function utu(s, at, v) { return s.trim().split(/\s+/).map(function (w) { var a = w.split(':'); return [at + a[0] * .25, 'x', .25, (a[1] ? +a[1] : 1) * (v || 1)]; }); }
  function kw(s) { return s.trim().split(/\s+/); }
  function kuri(n, hani, s) { var o = [], i; for (i = 0; i < n; i++) add(o, utu(Array.isArray(s) ? s[i % s.length] : s, i * hani)); return o; }

  var NE = { Am: [33, 40], F: [29, 41], C: [36, 43], G: [31, 38], Dm: [38, 33], Em: [40, 35] }, NO = { Am: 'E4+A4', F: 'C4+A4', C: 'E4+G4', G: 'D4+G4', Dm: 'D4+A4', Em: 'E4+G4' };
  var KO = { Am: 'A2 E3 A3 C4 E4 C4 A3 E3', F: 'F2 C3 A3 C4 E4 C4 A3 C3', C: 'C3 G3 C4 E4 G4 E4 C4 G3', G: 'G2 D3 G3 D4 G4 D4 G3 D3', Dm: 'D3 A3 D4 E4 A4 E4 D4 A3', Em: 'E3 G3 D4 E4 G4 E4 D4 G3' };
  // ふし（16 小節）。前の 8 小節は夜、うしろの 8 小節で ひらく
  var WA = kw('Am F C G Am F G Am F G C Am F G Am Am'), FUSI = 'A4:1.5 C5:.5 D5:1 E5:1 | C5:1.5 A4:.5 G4:2 | G4:1 A4:.5 C5:.5 E5:1 D5:1 | D5:3 r:1 | A4:1.5 C5:.5 D5:1 E5:1 | G5:1.5 E5:.5 D5:1 C5:1 | D5:.5 E5:.5 D5:.5 C5:.5 A4:1 G4:1 | A4:3 r:1 | ' +
    'A5:1.5 G5:.5 E5:1 D5:1 | G5:1.5 E5:.5 D5:2 | E5:1 G5:.5 A5:.5 G5:1 E5:1 | C5:1 D5:.5 E5:.5 A4:2 | A5:1.5 G5:.5 E5:1 D5:1 | D5:.5 E5:.5 G5:1 E5:.5 D5:.5 C5:1 | A4:3 r:1 | r:4 |';
  function wa(W, bar) { var o = { ko: [], no: [], ne: [], sa: [] }; W.forEach(function (c, i) { var b = i * 4; add(o.ko, kiza(KO[c], b, .5, [1, .5, .65, .75, .85, .6, .6, .5])); add(o.no, kiza(NO[c], b, 4, [1], 4.2)); o.ne.push([b, NE[c][0], 1.8, 1], [b + 2.5, NE[c][1], .5, .6], [b + 3, NE[c][0], .9, .7]); }); return o; }
  /** 町の音。返した面の数 d で、ひとつずつ ふえる。ぜんぶ、もとの曲の拍の上に のる */
  function mati(n, moto) {      // n = 小節の数。moto = はじめから鳴らすか（朝の船の上は 0 から、順に）
    var m = function (k) { return moto ? 0 : k; };
    return [['hou', m(1), .22, -.5, .18, kuri(n / 2, 8, '0 2:.7 4:.8 6:.6 8 10:.7')], ['geta', m(2), .16, .5, .2, kuri(n / 2, 8, '18 20:.8 22 24:.8 26 28:.7')], ['rin', m(3), .12, .3, .5, kuri(n / 4, 16, '12 34:.6')], ['pon', m(4), .20, -.3, .3, kuri(n / 4, 16, '28 60:.8')],
      ['waku', m(5), .16, -.15, .2, kuri(n, 4, '4 12')], ['hi', m(5), .10, .2, .2, kuri(n, 4, '2:.7 10')], ['mis', m(6), .07, .4, .12, kuri(n / 2, 8, '16 17:.6 18 19:.6 20 21:.6 22 23:.6')], ['kane', m(9), .15, -.6, .5, kuri(n / 8, 32, '0 8:.7')]];
  }
  function sanRiff(W) { var o = []; W.forEach(function (c, i) { add(o, kiza({ Am: 'r A4 C5 r E5 D5 C5 r', F: 'r A4 C5 r D5 C5 A4 r', C: 'r G4 C5 r E5 D5 C5 r', G: 'r G4 D5 r E5 D5 G4 r', Dm: 'r A4 D5 r E5 D5 A4 r', Em: 'r G4 D5 r E5 D5 G4 r' }[c], i * 4, .5, [.8, .8, 1, .8, .9, .7, .7, .5])); }); return o; }
  function tijin(n) { return [kuri(n, 4, ['0 6:.5 8:.8 14:.5', '0 6:.5 8:.8 11:.4 14:.6']), kuri(n, 4, ['4:.7 12 15:.4', '4:.7 12'])]; }

  // 遊んでいる間：ふしを はっきりとは弾かない。考えごとの じゃまをせず、町の音が ふえていく
  function asobi(o) {
    var W = kw(o.wa), q = wa(W), n = W.length, t = tijin(n), ka = kuri(n, 4, ['4:.7 12:.7', '4:.7 12:.7 14:.4']), fue = fu(o.fue, 1);
    return { bpm: o.bpm, haku: n * 4, nami: .6, musi: o.musi, koe: [['koto', 0, .24, -.18, .28, q.ko.filter(function (e, i) { return i % 8 !== 1 && i % 8 !== 4 && i % 8 !== 6; })], ['nobe', 0, .11, 0, .32, q.no], ['hiku', 0, .34, 0, .03, q.ne], ['ka', 0, .07, .42, .2, ka]].concat(mati(n), [['san', 7, .17, .24, .2, sanRiff(W)], ['fue', 8, .12, -.2, .5, fue], ['ton', 10, .26, -.06, .16, t[0]], ['ten', 10, .15, .2, .18, t[1]], ['yubi2', 11, .07, .5, .5, kuri(n / 8, 32, '100')]]) };
  }
  // 題・朝の船：おかえりの唄
  function uta(o) {
    var q = wa(WA), d = o.dan, f = fu(FUSI, 1), t = tijin(16), s2 = fu(FUSI, .8, -12); return { bpm: o.bpm, haku: 64, nami: o.nami, musi: o.musi, tori: o.tori, koe: [['koto', 0, .28, -.2, .3, q.ko], ['nobe', 0, .12, 0, .32, q.no], ['fue', d[0], .28, .05, .4, f], ['san', d[1], .20, .22, .24, f], ['koto', d[1], .16, .3, .3, s2], ['hiku', d[0], .34, 0, .04, q.ne], ['ton', d[2], .30, -.06, .16, t[0]], ['ten', d[2], .18, .22, .18, t[1]], ['suzu', d[2], .09, .1, .4, fu(FUSI, 1, 12)]].concat(o.mati ? mati(16).map(function (e, i) { e[1] = o.mati + (i >> 1); return e; }) : []) };
  }
  function hanasi() { var W = kw('Am F C G Am Dm G Am'), q = wa(W); return { bpm: 66, haku: 32, nami: .9, musi: .9, koe: [['nobe', 0, .13, 0, .36, q.no], ['koto', 0, .28, .14, .34, q.ko.filter(function (e, i) { return i % 8 === 0 || i % 8 === 3 || i % 8 === 4; })], ['suzu', 0, .08, -.3, .5, fu('r:4 | r:2 E5:1 D5:1 | r:4 | r:2 D5:1 G4:1 | r:4 | r:2 A5:1 G5:1 | r:4 | r:4 |')]] }; }
  function sizuka() { var W = kw('F G Am Am F G C C'), q = wa(W); return { bpm: 58, haku: 32, nami: 1, koe: [['nobe', 0, .15, 0, .4, q.no], ['koto', 0, .26, .1, .4, fu(FUSI, 1).filter(function (e) { return e[0] >= 32 && e[0] < 60; }).map(function (e) { return [e[0] - 32, e[1], e[2], e[3]]; })], ['hiku', 0, .22, 0, .05, q.ne.filter(function (e, i) { return i % 3 === 0; })]] }; }

  T.KYOKU = { midi: midi, uta: { daimei: uta({ bpm: 76, dan: [0, 9, 9], nami: .8, musi: .6 }), hanasi: hanasi(), sizuka: sizuka(),
    yoru: asobi({ bpm: 88, musi: 1, wa: 'Am Am F F C C G G Am Am F F Dm G Am Am', fue: 'r:4 | r:4 | r:1 A4:1 C5:1 D5:1 | C5:3 r:1 | r:4 | r:1 E5:1 G5:1 E5:1 | D5:3 r:1 | r:4 | r:4 | r:1 A5:1 G5:1 E5:1 | D5:2 C5:2 | r:4 | r:1 A4:1 C5:1 D5:1 | E5:1 D5:1 C5:1 G4:1 | A4:3 r:1 | r:4 |' }),
    akegata: asobi({ bpm: 98, musi: .4, wa: 'F G Am Am F G C C F G Am Em F G Am Am', fue: 'A4:1.5 C5:.5 D5:2 | D5:1 E5:1 G5:2 | E5:3 r:1 | r:4 | A5:1.5 G5:.5 E5:2 | D5:1 E5:1 G5:2 | E5:3 r:1 | r:4 | A4:1.5 C5:.5 D5:2 | D5:1 E5:1 G5:2 | A5:3 r:1 | G5:1 E5:1 D5:2 | C5:1 D5:1 E5:2 | D5:1 C5:1 G4:2 | A4:3 r:1 | r:4 |' }),
    asa: uta({ bpm: 92, dan: [1, 6, 9], nami: .8, tori: 1, mati: 2 }) } };
})(typeof window !== 'undefined' ? window : globalThis);
