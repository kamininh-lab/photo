// 曲。「ねむれない夜のうた」（3 拍子の子守唄）を、題・話・結びで使う。遊びの曲は、木琴が ころころ 鳴る 4 拍子
//   uta[名] = { bpm, haku 輪の拍の数, nami 波, musi 虫, koe: [[楽器, 何段めから鳴るか, 大きさ, 左右, ひびき, 音の列, （何段めまで）], …] }
(function (G) {
  'use strict';
  var T = G.EFUDA = G.EFUDA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
  function midi(s) { var m = /^([A-G])([b#]?)(-?\d)$/.exec(s); if (!m) throw new Error('音の名 ' + s); return NA[m[1]] + (m[2] === 'b' ? -1 : m[2] === '#' ? 1 : 0) + (+m[3] + 1) * 12; }
  /** 楽譜：'A4:1 C5:.5 r:1 F4+A4:2:.6' → [拍, 高さ, 長さ, 強さ]。| は小節の目印で、拍が合うかも確かめる */
  function fu(s, bar, v, h) { var o = [], t = 0; s.trim().split(/\s+/).forEach(function (w) { if (w === '|') { if (Math.abs(t / bar - Math.round(t / bar)) > .001) throw new Error('小節の長さが合わない ' + t + ' : ' + s.slice(0, 60)); return; } var a = w.split(':'), d = +(a[1] || 1), g = (a[2] ? +a[2] : 1) * (v || 1); if (a[0] !== 'r') a[0].split('+').forEach(function (n) { o.push([t, midi(n) + (h || 0), d, g]); }); t += d; }); return o; }
  function utu(s, n, hani, v) { var o = [], i; for (i = 0; i < n; i++) (Array.isArray(s) ? s[i % s.length] : s).trim().split(/\s+/).forEach(function (w) { var a = w.split(':'); o.push([i * hani + a[0] * .25, 'x', .25, (a[1] ? +a[1] : 1) * (v || 1)]); }); return o; }
  function kw(s) { return s.trim().split(/\s+/); }
  var WAON = { F: 'F2 C3 F3 A3 C4', Bb: 'Bb2 F3 Bb3 D4 F4', C: 'C3 G3 C4 E4 G4', Dm: 'D3 A3 D4 F4 A4', Gm: 'G2 D3 G3 Bb3 D4', Am: 'A2 E3 A3 C4 E4', G: 'G2 D3 G3 B3 D4', Em: 'E3 B3 E4 G4 B4', A: 'A2 E3 A3 C#4 E4', D: 'D3 A3 D4 F#4 A4' };
  function oto(c) { return kw(WAON[c]).map(midi); }

  // ---- 子守唄（3 拍子、16 小節） ----
  var KW = kw('F Bb F C F Bb F C Bb Bb F Dm Gm C F F'), KF = 'A4:2 C5:1 | D5:2 C5:1 | A4:2 F4:1 | G4:3 | A4:2 C5:1 | F5:2 D5:1 | C5:2 A4:1 | G4:3 | Bb4:2 D5:1 | F5:2 D5:1 | C5:2 A4:1 | F4:3 | G4:2 A4:1 | Bb4:1 A4:1 G4:1 | F4:3 | r:3 |';
  function komori(o) {
    var ko = [], no = [], ne = []; KW.forEach(function (c, i) { var w = oto(c), b = i * 3; ko.push([b, w[1], 1, .8], [b + 1, w[3], 1, .55], [b + 2, w[4], 1, .6]); if (o.komaka) ko.push([b + 1.5, w[2], .5, .35], [b + 2.5, w[3], .5, .35]); [w[2], w[3]].forEach(function (m) { no.push([b, m, 3.1, 1]); }); ne.push([b, w[0], 2.4, 1]); });
    return { bpm: o.bpm, haku: 48, nami: o.nami, musi: o.musi, koe: [['koto', 0, .26, -.15, .3, ko], ['nobe', 0, o.nobe || .11, 0, .34, no], ['hiku', 0, .24, 0, .04, ne]].concat(o.fusi) };
  }
  // ---- 遊び：木琴のかけあい（4 拍子、16 小節） ----
  function asobi() {
    var W = kw('F F Bb C F Dm Gm C Bb C Am Dm Gm C F F'), a = [], ne = [], no = []; W.forEach(function (c, i) { var w = oto(c), b = i * 4; [[0, 2], [.5, 3], [1.5, 4], [2, 3], [3, 2], [3.5, 3]].forEach(function (e, k) { a.push([b + e[0], w[e[1]] + (i % 4 === 3 && k > 3 ? 12 : 0), .5, [1, .6, .85, .7, .8, .6][k]]); }); ne.push([b, w[0], .8, 1], [b + 1.5, w[0], .4, .6], [b + 2, w[1], .8, .85], [b + 3.5, w[1], .4, .5]); no.push([b, w[2], 4, 1], [b, w[3], 4, .9]); });
    var f = 'C5:1 A4:.5 C5:.5 D5:1 C5:1 | A4:1.5 G4:.5 F4:2 | D5:1 Bb4:.5 D5:.5 F5:1 D5:1 | C5:3 r:1 | C5:1 A4:.5 C5:.5 F5:1 E5:1 | D5:1.5 C5:.5 A4:2 | Bb4:1 A4:1 G4:1 Bb4:1 | C5:3 r:1 | r:4 | r:4 | r:1 E5:.5 D5:.5 C5:1 A4:1 | D5:3 r:1 | Bb4:.5 C5:.5 D5:1 F5:1 D5:1 | C5:1 Bb4:1 A4:.5 G4:.5 E4:1 | F4:3 r:1 | r:4 |';
    return { bpm: 108, haku: 64, nami: .35, musi: .5, koe: [['moku', 0, .22, -.25, .18, a], ['hiku', 0, .32, 0, .03, ne], ['nobe', 0, .07, 0, .3, no], ['tuti', 0, .17, .2, .3, fu(f, 4)], ['ka', 1, .07, .4, .2, utu('4:.7 12:.7 14:.4', 16, 4)], ['ton', 2, .16, -.1, .14, utu(['0 6:.5 8:.8', '0 8:.8 11:.4'], 16, 4)], ['koto', 3, .15, .35, .26, fu(f, 4, .8)], ['ten', 3, .09, .25, .16, utu('4:.6 12 15:.4', 16, 4)]] };
  }
  // ---- ほんきの勝負：同じ部屋の、少し速い短調 ----
  function honki() {
    var W = kw('Dm Dm Bb C Dm Am Bb A Gm C F Bb Gm A Dm Dm'), a = [], ne = [], no = []; W.forEach(function (c, i) { var w = oto(c), b = i * 4; [2, 3, 4, 3, 2, 3, 4, 3].forEach(function (k, j) { a.push([b + j * .5, w[k], .5, [1, .55, .8, .6, .9, .55, .8, .6][j]]); }); ne.push([b, w[0], .6, 1], [b + .75, w[0], .3, .6], [b + 1.5, w[0], .4, .8], [b + 2, w[1], .6, .9], [b + 3, w[0], .4, .7], [b + 3.5, w[1], .4, .6]); no.push([b, w[2], 4, 1], [b, w[3], 4, .9]); });
    var f = 'D5:1.5 E5:.5 F5:1 E5:1 | D5:1 C5:.5 A4:.5 D5:2 | F5:1.5 G5:.5 F5:1 D5:1 | E5:3 r:1 | D5:1.5 E5:.5 F5:1 A5:1 | G5:1 E5:1 C5:2 | D5:1 F5:1 D5:1 Bb4:1 | C#5:3 r:1 | Bb4:1 D5:1 G5:2 | G5:1 F5:.5 E5:.5 C5:2 | A4:1 C5:1 F5:2 | F5:1 E5:.5 D5:.5 Bb4:2 | G4:1 Bb4:1 D5:1 G5:1 | F5:1 E5:1 C#5:1 E5:1 | D5:3 r:1 | r:4 |';
    return { bpm: 128, haku: 64, nami: .3, musi: .2, koe: [['moku', 0, .20, -.25, .16, a], ['hiku', 0, .34, 0, .03, ne], ['nobe', 0, .08, 0, .3, no], ['koto', 0, .22, .2, .26, fu(f, 4)], ['fue', 0, .10, -.1, .42, fu(f, 4).filter(function (e) { return e[0] >= 32; })], ['ton', 0, .24, -.06, .14, utu(['0 6:.5 8:.8 14:.5', '0 6:.5 8:.8 11:.4 14:.6'], 16, 4)], ['ten', 0, .13, .2, .16, utu('4:.7 12 15:.4', 16, 4)], ['ka', 0, .06, .42, .2, utu('2:.5 6:.5 10:.5 14:.6', 16, 4)]] };
  }
  T.KYOKU = { midi: midi, uta: {
    daimei: komori({ bpm: 92, nami: .7, musi: .5, komaka: 1, fusi: [['suzu', 0, .17, .15, .4, fu(KF, 3)], ['tuti', 1, .16, -.2, .35, fu(KF, 3, 1, -12)]] }),
    hanasi: komori({ bpm: 76, nami: .8, musi: .8, fusi: [['suzu', 0, .07, -.3, .5, fu('r:3 | r:3 | r:3 | r:1 G5:1 E5:1 | r:3 | r:3 | r:3 | r:1 E5:1 C5:1 | r:3 | r:3 | r:3 | r:1 A5:1 F5:1 | r:3 | r:3 | r:3 | r:1 C5:1 F5:1 |', 3)]] }),
    asobi: asobi(), honki: honki(),
    // 灯を消したあと：子守唄のふしが、とぎれとぎれに
    sizuka: { bpm: 56, haku: 48, nami: 1, koe: [['suzu', 0, .16, .05, .55, fu('A4:2 C5:1 | D5:3 | r:3 | r:3 | A4:2 C5:1 | F5:3 | r:3 | r:3 | Bb4:2 D5:1 | C5:3 | r:3 | r:3 | G4:2 A4:1 | F4:3 | r:3 | r:3 |', 3)], ['nobe', 0, .10, 0, .4, fu('F3+C4:6 | r:6 | F3+C4:6 | r:6 | Bb2+F3:6 | r:6 | F3+C4:6 | r:6 |', 3)]] },
    musubi: komori({ bpm: 80, nami: .9, nobe: .15, komaka: 1, fusi: [['fue', 0, .20, .05, .45, fu(KF, 3)], ['suzu', 0, .11, .2, .45, fu(KF, 3, 1, 12)], ['koto', 0, .14, .3, .3, fu(KF, 3)]] })
  } };
})(typeof window !== 'undefined' ? window : globalThis);
