// 曲。楽譜と、それを鳴らす時計。「い・た・だ・き・ま・す」の六つの音（E E F G B C）が、どの曲にも、かくれている
//   旋律は C・E・F・G・B の五つの音（沖縄や与論のしま唄の並び）。店が いそがしくなるほど 速く、眠る二人の所では、同じふしが 子守唄になる
(function (G) {
  'use strict';
  var T = G.HAIZEN = G.HAIZEN || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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
  var KO = { C: 'C3 G3 C4 E4 G4 E4 C4 G3', Em: 'E3 B3 E4 G4 B4 G4 E4 B3', F: 'F3 C4 E4 F4 A4 F4 E4 C4', G: 'G2 D3 B3 F4 G4 F4 B3 D3', Am: 'A2 E3 A3 C4 G4 C4 A3 E3' };
  function kw(s) { return s.trim().split(/\s+/); }

  // ================= いただきますの唄 =================
  var IT = 'E5:.5 E5:.5 F5:.5 G5:.5 B5:1 C6:1 |';
  var A1 = 'G4:.5 C5:.5 C5:.5 E5:.5 E5:1 C5:1 | G4:.5 C5:.5 C5:.5 E5:.5 G5:1.5 r:.5 | F5:.5 F5:.5 E5:.5 C5:.5 F5:1 E5:1 | E5:.5 C5:.5 B4:.5 C5:.5 G4:1.5 r:.5 | C5:.5 E5:.5 G5:1 G5:.5 F5:.5 E5:1 | B4:.5 E5:.5 G5:1 F5:.5 E5:.5 B4:1 | C5:.5 E5:.5 F5:.5 G5:.5 F5:1 E5:1 | F5:.5 E5:.5 C5:.5 B4:.5 G4:1.5 r:.5 | ';
  var A2 = 'G4:.5 C5:.5 C5:.5 E5:.5 E5:1 C5:1 | G4:.5 C5:.5 E5:.5 F5:.5 G5:1.5 r:.5 | F5:.5 G5:.5 F5:.5 E5:.5 C5:1 F5:1 | E5:.5 F5:.5 E5:.5 C5:.5 G4:1.5 r:.5 | F5:1 r:.5 F5:.5 G5:.5 F5:.5 E5:.5 C5:.5 | B4:1 r:.5 B4:.5 C5:.5 E5:.5 F5:.5 G5:.5 | ' + IT + ' C6:2 r:2 | ';
  var B1 = 'E5:.5 E5:.5 r:.5 C5:.5 E5:.5 F5:.5 G5:1 | E5:.5 C5:.5 r:.5 B4:.5 C5:1.5 r:.5 | F5:.5 F5:.5 r:.5 E5:.5 F5:.5 G5:.5 C6:1 | G5:.5 E5:.5 C5:.5 E5:.5 G5:1.5 r:.5 | ', B2 = 'C6:.5 B5:.5 G5:.5 F5:.5 E5:.5 F5:.5 G5:1 | B5:.5 G5:.5 F5:.5 E5:.5 B4:1.5 r:.5 | C5:.5 F5:.5 E5:.5 C5:.5 F5:.5 G5:.5 F5:1 | B4:.5 C5:.5 E5:.5 F5:.5 G5:2 | ', B3 = 'F5:1 G5:.5 F5:.5 E5:.5 C5:.5 E5:.5 F5:.5 | G5:1 B5:.5 G5:.5 F5:.5 E5:.5 F5:.5 G5:.5 | ' + IT + ' C6:1.5 G5:.5 E5:.5 G5:.5 C6:1 |';
  var WA = 'C C F C Am Em F G C C F C F G C C', WB = 'Am Am F C Am Em F G Am Am F C F G C C';
  function up(a, h, v) { return zurasi(a, 0, h, v); }
  /** 店の唄。fusi = ふし、wa = 和音、o.asa = 打つ物の ひかえめさ。段 1 は「いただきます！」の間だけ、人がふえる */
  function mise(fusi, wa, o) {
    var W = kw(wa), u = fu(fusi), ko = [], hi = [], ne = [], ta = [], t2 = [], ka = [], hg = [], kd = [], te = [], no = [], n2 = [], ao = []; W.forEach(function (c, i) {
      var b = i * 4, r = NE[c], k = KO[c].split(' '), fin = i % 8 === 7; add(ko, kiza(k.join(' '), b, .5, [1, .5, .65, .75, .85, .6, .6, .5], 1)); add(hi, [.5, 1.5, 2.5, 3.5].reduce(function (q, x, j) { NO[c].split('+').forEach(function (n) { q.push([b + x, midi(n), .2, [.9, .7, .9, .8][j]]); }); return q; }, []));
      add(ne, o.hasi ? [0, 1, 1.5, 2.5, 3, 3.5].map(function (x, j) { return [b + x, j === 2 || j === 4 ? r[1] : r[0], .36, [1, .7, .6, .9, .7, .6][j]]; }) : [[b, r[0], .8, 1], [b + 1.5, r[0], .4, .6], [b + 2, r[1], .8, .85], [b + 3.5, r[0], .4, .5]]);
      add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(n2, kiza({ C: 'G5+C6', Em: 'G5+B5', F: 'F5+C6', G: 'F5+B5', Am: 'G5+C6' }[c], b, 4, [1], 1, 4.1)); add(ta, utu('ton', fin ? '0 6:.6 10:.7 12:.6 14:.8' : '0 6:.5 10:.7', b)); add(t2, utu('ten', fin ? '4:.8 12 13:.5 15:.7' : '4:.8 12', b)); add(ka, utu('ka', '2:.5 6:.5 10:.5 14:.6 15:.3', b)); add(hg, utu('hagu', '0 1:.35 2:.6 3:.35 4:.9 5:.35 6:.6 7:.4 8 9:.35 10:.6 11:.35 12:.9 13:.4 14:.6 15:.5', b)); if (!(i % 2)) kd.push([b, 'dodon', .25, 1]); add(te, utu('waku', '4 12', b)); add(ao, kiza({ C: 'r r G5 r C6 r G5 r', Am: 'r r G5 r C6 r E5 r', Em: 'r r G5 r B5 r G5 r', F: 'r r F5 r C6 r F5 r', G: 'r r F5 r B5 r G5 r' }[c], b, .5, [.8], 1));
    });
    return { bpm: o.bpm, haku: W.length * 4, nami: o.nami || .3, tori: o.tori, koe: [
      ['koto', 0, .25, -.2, .26, ko, 1], ['san', 0, .11, .3, .14, hi, 1], ['hiku', 0, .36, 0, .03, ne, 1], ['fue', 0, o.fue || .20, .04, .34, u, 1], ['moku', 0, .17, .16, .22, u, 1], ['ton', 0, .30 * (o.uti || 1), -.06, .14, ta, 1], ['ten', 0, .18 * (o.uti || 1), .22, .16, t2, 1], ['ka', 0, .09, -.4, .14, ka, 1], ['hagu', o.hasi ? 0 : 1, .055, .42, .08, hg, 1], ['dodon', o.hasi > 1 ? 0 : 1, .24, 0, .18, kd, 1], ['nobe', 0, .07, 0, .3, no, 1],
      ['san', 1, .26, -.12, .24, u, 1], ['yubi', 1, .13, .2, .34, up(u, 12), 1], ['suzu', 1, .12, .3, .36, ao, 1], ['waku', 1, .26, 0, .2, te, 1], ['nobe', 1, .07, -.2, .34, n2, 1]] };
  }
  /** 題と結び。段 1 = 結び（みんなの声がそろってから、はじまる） */
  function uta() {
    var q = mise(A1 + A2, WA, { bpm: 104, nami: .7, tori: 1, uti: .8 }); q.koe.forEach(function (e) { if (e[0] === 'dodon') { e[2] = .2; } if (e[0] === 'waku') e[2] = .2; }); return q;
  }
  // はじまり：だれもいない夜明けの道（段 0）→ 灯りがついて、人が出てくる（段 1）
  function hajime() {
    var W = kw('C F Am Em C F G C'), no = [], ko = [], ne = [], ta = [], ka = [], hi = [], u = fu('G4:1.5 C5:.5 E5:2 | F5:1 E5:1 C5:2 | C5:1.5 E5:.5 G5:2 | G5:1 E5:1 B4:2 | G4:1.5 C5:.5 E5:2 | F5:1 G5:1 F5:1 E5:1 | ' + IT + ' C6:3 r:1 |'); W.forEach(function (c, i) { var b = i * 4, r = NE[c]; add(no, kiza(NO[c], b, 4, [1], 1, 4.3)); add(ko, kiza(KO[c].split(' ').map(function (x, j) { return j === 0 || j === 3 || j === 6 ? x : 'r'; }).join(' '), b, .5, [1, 0, 0, .7, 0, 0, .55, 0], 1)); ne.push([b, r[0], .9, 1], [b + 2, r[1], .9, .8]); add(ta, utu('ton', '0 6:.5 10:.6', b)); add(ka, utu('ten', '4:.7 12', b)); add(hi, kiza(KO[c], b, .5, [.8, .5, .6, .7, .8, .6, .6, .5], 1)); });
    return { bpm: 92, haku: 32, nami: 1, tori: 1, koe: [['nobe', 0, .12, 0, .36, no], ['koto', 0, .28, .14, .34, ko], ['fue', 1, .22, -.05, .4, u], ['san', 1, .16, .24, .24, u], ['hiku', 1, .34, 0, .03, ne], ['ton', 1, .26, -.06, .16, ta], ['ten', 1, .14, .22, .16, ka], ['koto', 1, .18, -.22, .26, hi]] };
  }
  // 眠った二人のそば。同じふしの、子守唄。段 0 = 片づけ、1 = しずか、2 = ひなたが椀をはこぶ
  function neru() {
    var W = kw('C F Am Em F C F G C C'), no = [], ko = [], u = fu('G4:1.5 C5:.5 E5:2 | F5:1.5 E5:.5 C5:2 | C5:1.5 E5:.5 G5:2 | G5:1 E5:1 B4:2 | F5:1.5 G5:.5 F5:1 E5:1 | E5:1 C5:1 G4:2 | C5:1 F5:1 E5:1 C5:1 | B4:1 C5:1 E5:1 F5:1 | E5:.75 E5:.75 F5:.75 G5:.75 B5:1 | C6:3 r:1 |'), ne = []; W.forEach(function (c, i) { var b = i * 4; add(no, kiza(NO[c], b, 4, [1], 1, 4.4)); add(ko, kiza(KO[c], b, .5, [1, .4, .55, .65, .8, .45, .5, .35], 1)); ne.push([b, NE[c][0], 3.2, 1]); });
    return { bpm: 70, haku: 40, nami: .8, tori: 1, koe: [['nobe', 0, .12, 0, .38, no], ['koto', 0, .22, .16, .34, ko], ['suzu', 0, .15, -.12, .46, up(u, 12)], ['hiku', 2, .26, 0, .04, ne], ['yubi', 2, .15, .1, .44, up(u, 12)]] };
  }

  T.KYOKU = { fu: fu, midi: midi, uta: { daimei: uta(), hajime: hajime(), mise1: mise(A1 + A2, WA, { bpm: 112, tori: 1 }), mise2: mise(B1 + B2 + B1 + B3, WB, { bpm: 126, hasi: 1 }), mise3: mise(A1 + B1 + B2 + B1 + B3, 'Am Am F C Am Em F G ' + WB, { bpm: 142, hasi: 2, fue: .17, nami: .1 }), neru: neru() } };
})(typeof window !== 'undefined' ? window : globalThis);
