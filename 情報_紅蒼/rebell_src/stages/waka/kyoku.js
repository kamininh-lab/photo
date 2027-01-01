// 曲。楽譜と、それを鳴らす時計。どの曲の旋律も、五・七・五・七・七の句でできている（句の音の数が、歌の字の数）
//   夜のあいだの曲は、四つめの句で とぎれて、結びの七音だけが 鳴らない。結びは、角崎卿が 月読の歌を 詠みおえる「yomu」で、はじめて鳴る
//   音の並びは都節（D Eb G A Bb）。結びの句でだけ、F# が入って、明るくひらく
(function (G) {
  'use strict';
  var T = G.WAKA = G.WAKA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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

  function kw(s) { return s.trim().split(/\s+/); }
  // 和音：低い弦、ひろがり、琴のくり返し
  var NE = { D: [38, 45], G: [31, 43], E: [39, 46], A: [33, 45], B: [34, 41], C: [36, 43], F: [30, 42] };
  var NO = { D: 'D4+A4', G: 'D4+Bb4', E: 'Eb4+Bb4', A: 'Eb4+A4', B: 'D4+Bb4', C: 'Eb4+G4', F: 'D4+F#4' };
  var KO = { D: 'D3 A3 D4 Eb4 A4 Eb4 D4 A3', G: 'G3 Bb3 D4 G4 Bb4 G4 D4 Bb3', E: 'Eb3 Bb3 Eb4 G4 Bb4 G4 Eb4 Bb3', A: 'A3 Bb3 Eb4 G4 A4 G4 Eb4 Bb3', B: 'Bb3 D4 G4 A4 Bb4 A4 G4 D4', C: 'G3 Eb4 G4 A4 Eb5 A4 G4 Eb4', F: 'D3 A3 D4 F#4 A4 F#4 D4 A3' };

  // ================= 歌の節：五・七・五・七（・七） =================
  var K1 = 'D5:1 Eb5:1 D5:1 Bb4:1 | A4:3 r:1 | ', K2 = 'G4:1 A4:1 Bb4:1 D5:1 | Eb5:1.5 D5:.5 Bb4:2 | ', K3 = 'A4:1 Bb4:1 D5:1 G5:1 | Eb5:3 r:1 | ', K4 = 'D5:1 Eb5:1 G5:1 A5:1 | G5:1.5 Eb5:.5 D5:2 | ', K5 = 'A5:1 Bb5:1 D6:1 A5:1 | G5:1 F#5:1 D5:2 | ', YASUMI = 'r:4 | r:4 | ';
  // 速い節（戦い）。同じ句を、半分の長さで
  var S1 = 'D5:.5 Eb5:.5 D5:.5 Bb4:.5 A4:1.5 r:.5 | ', S2 = 'G4:.5 A4:.5 Bb4:.5 D5:.5 Eb5:.75 D5:.25 Bb4:1 | ', S3 = 'A4:.5 Bb4:.5 D5:.5 G5:.5 Eb5:1.5 r:.5 | ', S4 = 'D5:.5 Eb5:.5 G5:.5 A5:.5 G5:.75 Eb5:.25 D5:1 | ', S0 = 'r:4 | ';
  var T1 = 'A5:.5 G5:.5 Eb5:.5 D5:.5 Eb5:1.5 r:.5 | ', T2 = 'G5:.5 Eb5:.5 D5:.5 Bb4:.5 D5:.75 Bb4:.25 A4:1 | ', T3 = 'Bb4:.5 D5:.5 Eb5:.5 A5:.5 G5:1.5 r:.5 | ', T4 = 'A5:.5 Bb5:.5 A5:.5 G5:.5 Eb5:.75 G5:.25 A5:1 | ';
  function up(a, h, v) { return zurasi(a, 0, h, v); }

  /** 戦いの曲。段 0 = 琴と太鼓だけ、1 = 節が入る、2 = ぜんぶ、3 = 強敵のあとの残り */
  function ikusa(fusi, wa, o) {
    var W = kw(wa), u = fu(fusi), ko = [], k2 = [], ne = [], ta = [], t2 = [], ka = [], hg = [], dd = [], no = [], hi = []; W.forEach(function (c, i) {
      var b = i * 4, r = NE[c], k = KO[c].split(' '), fin = i % 5 === 4;      // 五つめの小節は、結びの句が とぎれる所：太鼓だけが のこる
      add(ko, kiza((fin ? k.map(function (x, j) { return j < 2 ? x : 'r'; }) : k).join(' '), b, .5, [1, .45, .7, .5, .9, .5, .65, .5], 1)); add(k2, kiza([0, 2, 4, 2, 5, 4, 2, 4, 0, 2, 4, 6, 5, 4, 2, 3].map(function (j) { return fin ? 'r' : k[j]; }).join(' '), b, .25, [1, .4, .6, .45, .85, .4, .6, .5], 1));
      add(ne, (o.hasi ? [0, .5, 1, 1.5, 2, 2.5, 3, 3.5] : [0, .75, 1.5, 2, 2.75, 3.5]).map(function (x, j) { return [b + x, j === 3 || j === 5 || j === 7 ? r[1] : r[0], o.hasi ? .42 : .6, [1, .6, .75, .7, .95, .6, .75, .7][j]]; }));
      add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(ta, utu('ton', fin ? '0 3:.6 6:.8 8:.7 10:.9 12 13:.7 14 15:.8' : o.hasi ? '0 3:.5 6:.7 8:.9 11:.5 14:.7' : '0 6:.6 8:.8 14:.6', b)); add(t2, utu('ten', fin ? '4:.8 7:.6 9:.7 11:.9 14 15' : '4:.9 12 15:.4', b)); add(ka, utu('ka', '2:.5 5:.3 10:.5 13:.35', b)); add(hg, utu('hagu', '0 1:.3 2:.6 3:.35 4:.9 5:.3 6:.6 7:.4 8 9:.3 10:.6 11:.35 12:.9 13:.4 14:.6 15:.5', b)); add(dd, utu('dodon', fin ? '0 8:.7 14:.6' : i % 2 ? '0:.8' : '0', b)); if (i % 5 === 0) hi.push([b, midi('D6'), 1, .9]); if (i % 5 === 3) hi.push([b + 3, midi('A5'), 1, .6]);
    });
    return { bpm: o.bpm, haku: W.length * 4, nami: o.nami, koe: [['koto', 0, .24, -.2, .26, ko], ['hiku', 0, .34, 0, .03, ne], ['dodon', 0, .26, 0, .2, dd], ['ton', 0, .24, -.06, .14, ta], ['ten', 1, .17, .22, .16, t2], ['ka', 0, .08, -.4, .14, ka], ['hagu', 1, .05, .42, .08, hg], ['nobe', 1, .09, 0, .34, no], ['fue', 1, .22, .05, .4, u], ['sami', 2, .20, .3, .16, k2], ['sami', 2, .20, -.12, .2, u], ['suzu', 1, .10, .2, .5, hi]] };
  }
  var F1 = S1 + S2 + S3 + S4 + S0, F2 = T1 + T2 + T3 + T4 + S0, W1 = 'D G E A D ', W2 = 'E G B A D ';

  /** しずかな曲。題・会話。段 0 = 節なし、1 = 節あり */
  function sizuka(fusi, wa, o) {
    var W = kw(wa), u = fu(fusi), ko = [], no = [], ne = [], su = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.4)); add(ko, kiza(KO[c].split(' ').map(function (x, j) { return o.mabara && (j === 1 || j === 3 || j === 6) ? 'r' : x; }).join(' '), b, .5, [1, .45, .6, .5, .85, .5, .55, .4], 1)); ne.push([b, NE[c][0], 2.6, 1]); if (i % 4 === 0) su.push([b + 2, midi('D6'), 1, .8]); });
    return { bpm: o.bpm, haku: W.length * 4, nami: o.nami, musi: 1, koe: [['koto', 0, o.ko || .24, .14, .38, ko], ['nobe', 0, .11, 0, .4, no], ['hiku', 0, .24, 0, .05, ne], ['fue', 0, o.fue || .2, -.08, .46, u], ['suzu', 0, .10, .3, .5, su]] };
  }
  // 影の声：低い弦と、土笛。節は、さかさに歩く
  function kage() {
    var W = kw('D E A D'), no = [], ne = [], ta = [], u = fu('A4:1 Bb4:1 D5:1 Eb5:1 | D5:4 | r:2 Bb4:1 A4:1 | G4:3 r:1 |'); W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.4)); ne.push([b, NE[c][0], 3, 1]); add(ta, utu('dodon', i % 2 ? '0:.5 3:.3' : '0:.8 3:.5', b)); }); return { bpm: 60, haku: 16, nami: .6, koe: [['nobe', 0, .13, 0, .42, no], ['nobe', 0, .09, 0, .42, up(no, -12)], ['tuti', 0, .20, .1, .5, u], ['hiku', 0, .30, 0, .05, ne], ['dodon', 0, .18, 0, .3, ta]] };
  }
  /** 月読の歌を詠む。九つの句（一つ 1.55 秒 = 2 拍）のあとで、結びの七音が、はじめて鳴る */
  function yomu() {
    var B = 1.55, no = [], ko = [], W = kw('D G E A D G E A F'), u = [], ku = ['D5 Eb5 D5', 'Bb4 D5 Eb5', 'A4 Bb4 D5', 'Eb5 D5 Bb4', 'G4 A4 Bb4', 'D5 Eb5 G5', 'G5 Eb5 D5', 'Eb5 G5 A5']; W.forEach(function (c, i) { add(no, kiza(NO[c], i * 2, 2, [1], 1, i === 8 ? 9 : 2.3)); ko.push([i * 2, NE[c][0] + 12, 2, 1], [i * 2 + 1, NE[c][1] + 12, 1, .5]); }); ku.forEach(function (s, i) { add(u, kiza(s, i * 2, .5, [.8, .8, 1], 1, .52)); });
    var k = fu(K5).map(function (e) { return [16 + e[0] * .75, e[1], e[2] * .8, e[3]]; }), a = kiza(KO.F + ' ' + KO.F, 16, .375, [1, .6, .7, .7, .8, .6, .6, .5], .8); return { bpm: 120 / B, haku: 400, nami: .8, koe: [['nobe', 0, .12, 0, .42, no], ['koto', 0, .26, .1, .42, ko], ['fue', 0, .15, -.1, .5, u], ['fue', 0, .24, 0, .5, k], ['koto', 0, .24, .16, .44, up(k, 0)], ['suzu', 0, .14, -.16, .5, k], ['koto', 0, .16, -.2, .4, a], ['hiku', 0, .26, 0, .05, [[0, 38, 3, .6], [16, 38, 4, 1], [20.5, 38, 4, .8]]]] };
  }

  var D1 = K1 + K2 + K3 + K4 + YASUMI, DW = 'D D G E A E G D D A ';
  T.KYOKU = { fu: fu, midi: midi, uta: {
    daimei: sizuka(D1, DW, { bpm: 84, nami: .8, fue: .22 }), hanasi: sizuka('r:4 | r:4 | ' + K1 + YASUMI + K2 + YASUMI + K3 + 'r:4 | r:4 | ', 'D D D G E A G E D D D E A A', { bpm: 70, nami: .9, mabara: 1, fue: .12, ko: .18 }), kage: kage(), musubi: sizuka('r:4 | r:4 | r:4 | r:4 | ', 'D G E A', { bpm: 56, nami: 1, mabara: 1, ko: .14 }), yomu: yomu(),
    maku0: ikusa(F1 + F1 + F2, W1 + W1 + W2, { bpm: 116, nami: .5 }), maku1: ikusa(F1 + F2 + F1 + F2, W1 + W2 + W1 + 'B C E A D ', { bpm: 130, hasi: 1, nami: .3 }), maku2: ikusa(F2 + F1 + F2 + F2, W2 + W1 + 'B C E A D ' + W2, { bpm: 144, hasi: 1, nami: .2 }),
    nusi: (function () { var q = ikusa(F2 + F2, 'D D E E D G G A A D ', { bpm: 152, hasi: 1, nami: .1 }); q.koe.forEach(function (e) { e[1] = 0; }); q.koe[2][2] = .32; return q; })(), kati: sizuka(K1 + K2 + K3 + K4, 'D D G E A E G D', { bpm: 92, nami: .8, fue: .2 }) } };
})(typeof window !== 'undefined' ? window : globalThis);
