// 曲。楽譜と、それを鳴らす時計。
//   浜の町は、遠い灯りのように静かな短調。戦いは、同じ「ラ・レ・ファ」の動きを速く。大波が近いと、楽器がふえる
(function (G) {
  'use strict';
  var T = G.HAMA = G.HAMA || {}, NA = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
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
  var NE = { Dm: [38, 33], F: [41, 36], C: [36, 43], Am: [33, 40], Bb: [34, 41], Gm: [31, 38], A: [33, 40] };
  var NO = { Dm: 'F4+A4', F: 'F4+C5', C: 'E4+G4', Am: 'E4+A4', Bb: 'F4+D5', Gm: 'G4+D5', A: 'E4+C#5' };
  var KO = { Dm: 'D3 A3 D4 F4 A4 F4 D4 A3', F: 'F3 C4 F4 A4 C5 A4 F4 C4', C: 'C3 G3 C4 E4 G4 E4 C4 G3', Am: 'A2 E3 A3 C4 E4 C4 A3 E3', Bb: 'Bb2 F3 Bb3 D4 F4 D4 Bb3 F3', Gm: 'G2 D3 Bb3 D4 G4 D4 Bb3 D3', A: 'A2 E3 A3 C#4 E4 C#4 A3 E3' };
  function kw(s) { return s.trim().split(/\s+/); } function up(a, h, v) { return zurasi(a, 0, h, v); }

  // ================= 灯りの浜 =================
  var A = 'A4:1.5 D5:.5 F5:1.5 E5:.5 | D5:2.5 C5:.5 A4:1 | C5:1.5 D5:.5 A4:1 G4:.5 F4:.5 | G4:3 r:1 | A4:1.5 D5:.5 F5:1 G5:1 | A5:1.5 G5:.5 F5:.5 E5:.5 D5:1 | F5:1 E5:.5 D5:.5 C5:1 D5:1 | E5:3 r:1 | ', WA = 'Dm Bb F C Dm Gm Bb Am ';
  var B = 'F5:1.5 G5:.5 A5:2 | G5:1 F5:.5 E5:.5 C5:2 | D5:1 E5:.5 F5:.5 G5:1 Bb5:1 | A5:3 r:1 | D5:1.5 F5:.5 A5:1 C6:1 | Bb5:.5 A5:.5 G5:.5 F5:.5 A5:2 | G5:1 F5:.5 E5:.5 D5:1 E5:1 | E5:1.5 C#5:.5 A4:2 | ', WB = 'F C Gm Dm Bb F Gm A ';
  var Z = 'r:4 | r:4 | r:2 A4:.5 D5:.5 F5:1 | E5:3 r:1 | ', WZ = 'Dm Bb Dm A ';
  function hama() {
    var W = kw(WA + WB + WA + WZ), u1 = fu(A), u2 = zurasi(fu(B), 32), u3 = zurasi(fu(A), 64), u4 = zurasi(fu(Z), 96), ko = [], no = [], ne = [], su = [], ta = [], ut = []; W.forEach(function (c, i) {
      var b = i * 4, K = KO[c].split(' '), usu = i < 8 || i >= 24; add(ko, kiza(usu ? [K[0], 'r', K[2], K[3], 'r', K[4], K[3], K[2]].join(' ') : KO[c], b, .5, [1, .45, .6, .7, .8, .55, .5, .4], 1)); add(no, kiza(NO[c], b, 4, [1], usu ? .8 : 1, 4.5)); ne.push([b, NE[c][0], 2.4, 1]); if (!usu) ne.push([b + 2.5, NE[c][1], 1.2, .6]);
      if (i % 4 === 3) add(su, kiza([K[5], K[4], K[3]].join(' '), b + 2.5, .5, [.9, .7, .5], 1, 1.2)); if (!usu) add(ta, utu('ton', i % 2 ? '0 10:.4 14:.5' : '0', b)); });
    add(ut, u3); return { bpm: 76, haku: W.length * 4, nami: 1, koe: [['nobe', 0, .12, 0, .55, no], ['koto', 0, .25, .16, .42, ko], ['fue', 0, .20, -.06, .55, u1.concat(u4)], ['nobe', 0, .13, .05, .5, u2], ['san', 0, .16, .2, .36, u2], ['tuti', 0, .20, -.05, .5, ut], ['koto', 0, .10, -.28, .5, up(u3, 12)], ['hiku', 0, .24, 0, .05, ne], ['suzu', 0, .09, .34, .7, up(su, 12)], ['ton', 0, .13, -.06, .3, ta]] };
  }
  // ================= 灯守（戦い） =================
  var C = 'D5:.75 E5:.25 F5:.5 D5:.5 A5:1.5 G5:.5 | F5:.5 E5:.5 D5:.5 E5:.5 F5:1 D5:1 | Bb4:.5 D5:.5 F5:.5 Bb5:.5 A5:1 F5:1 | G5:1.5 F5:.5 E5:1 C5:1 | D5:.75 E5:.25 F5:.5 D5:.5 A5:1 C6:1 | Bb5:.5 A5:.5 G5:.5 F5:.5 A5:2 | G5:.5 Bb5:.5 D6:1 C6:.5 Bb5:.5 G5:1 | A5:1.5 E5:.5 C#5:1 A4:1 | ', WC = 'Dm Dm Bb C Dm F Gm A ';
  var Y = 'D6:2 C6:1 Bb5:1 | C6:1.5 Bb5:.5 G5:2 | A5:1 F5:1 D5:1 F5:1 | E5:2 C5:1 E5:1 | F5:1 G5:1 Bb5:1 D6:1 | C6:1 Bb5:1 G5:1 C6:1 | A5:2 F5:1 A5:1 | E5:1 A5:1 C#6:2 | ', WY = 'Bb C Dm Am Bb C F A ';
  function nusi() {
    var W = kw(WC + WY + WC), u = fu(C + Y + C), ue_ = [], na = [], ha = [], ne = [], no = [], ki = [], st = [], t1 = [], t2 = [], hg = [], kd = [], kn = []; u.forEach(function (e) { (e[0] >= 32 && e[0] < 64 ? na : ue_).push(e); });
    W.forEach(function (c, i) {
      var b = i * 4, r = NE[c], K = KO[c].split(' '), mid = i >= 8 && i < 16, fin = i % 8 === 7; add(ne, [0, .5, .75, 1, 1.5, 2, 2.5, 2.75, 3, 3.5].map(function (x, j) { return [b + x, j > 7 ? r[1] : r[0], .24, [1, .7, .5, .8, .7, .95, .7, .5, .8, .7][j]]; })); add(no, kiza(NO[c], b, 4, [1], 1, 4.1)); add(ha, zurasi(kiza(NO[c].split('+')[0], b, 4, [1], 1, 3.9), 0, 12));
      add(ki, kiza([K[2], K[3], K[4], K[3], K[5], K[3], K[4], K[3], K[2], K[3], K[4], K[3], K[5], K[4], K[3], K[2]].join(' '), b, .25, [1, .5, .6, .5, .9, .5, .6, .5], 1)); if (!mid) [0, 1.5, 3].forEach(function (x) { add(st, kiza(NO[c], b + x, 1, [1], x ? .8 : 1, .4)); });
      add(t1, utu('ton', mid ? '0 6:.6 10:.8 12:.5' : '0 3:.5 6:.8 8 11:.5 14:.8', b)); add(t2, utu('ten', fin ? '4 8:.6 10:.7 12 13:.6 14:.8 15' : '4 12 15:.4', b)); add(hg, utu('hagu', '0:.7 2:.5 3:.3 4:.9 6:.5 7:.3 8:.7 10:.5 11:.3 12:.9 14:.5 15:.4', b)); if (!(i % 2) || fin) kd.push([b, 'dodon', .25, 1]); if (i % 4 === 0) kn.push([b, 'kan', .25, 1]); });
    return { bpm: 148, haku: W.length * 4, nami: .45, koe: [['san', 0, .27, .14, .24, u], ['nobe', 0, .12, -.1, .4, ue_], ['fue', 0, .18, -.08, .42, na], ['hiku', 0, .40, 0, .03, ne], ['nobe', 0, .07, .05, .4, no], ['nobe', 0, .05, .22, .5, ha], ['nobe', 0, .10, .2, .25, st], ['koto', 0, .14, -.25, .28, ki], ['ton', 0, .36, -.06, .2, t1], ['ten', 0, .20, .22, .2, t2], ['hagu', 0, .05, .42, .08, hg], ['dodon', 0, .26, 0, .24, kd], ['kan', 0, .05, -.4, .5, kn], ['kaku', 1, .06, .3, .18, up(ki, 12)], ['suzu', 1, .07, -.34, .5, up(ue_, 12)], ['ka', 1, .10, .36, .2, utuRetu(W.length)]] };
  }
  function utuRetu(n) { var o = [], i; for (i = 0; i < n; i++) add(o, utu('ka', '2 6:.7 10 14:.8', i * 4)); return o; }


  // ================= ここから本番の曲 =================
  //   どの曲にも、わらべうたの「ひとつ（ラ）、ふたつ（レ）、ひと休み」が かくれている。
  //   町の曲は休みを忘れて歩きつづけ、塔の曲は「ひとつ」だけをくり返す。夜明けに、やっと三つめの拍が休む
  var ON = { F: [5, 9, 0], Dm: [2, 5, 9], Bb: [10, 2, 5], C: [0, 4, 7], Gm: [7, 10, 2], Am: [9, 0, 4], A: [9, 1, 4], Eb: [3, 7, 10], Cs: [0, 5, 7] };
  /** 和音の音を、lo から上へ n 個 */
  function tumu(c, lo, n) { var o = [], m = lo; while (o.length < n) { if (ON[c].indexOf(m % 12) >= 0) o.push(m); m++; } return o; }
  function ne(c, lo) { return lo + ((ON[c][0] - lo) % 12 + 12) % 12; }
  /** 分散和音：lo から上の和音の音を、番号の列 s で。- は休み */
  function waru(c, lo, s, at, d, ac, len) { var t = tumu(c, lo, 9), o = []; kw(s).forEach(function (w, i) { if (w !== '-') o.push([at + i * d, t[+w], len || d, ac[i % ac.length]]); }); return o; }
  function hiro(c, lo, n, at, len, v) { return tumu(c, lo, n).map(function (m) { return [at, m, len, v || 1]; }); }
  /** 小節ごとに f(和音, 何小節め, はじめの拍) を呼んで、まとめる */
  function goto_(W, bar, f) { var o = []; W.forEach(function (c, i) { add(o, f(c, i, i * bar) || []); }); return o; }
  function u(s, bar, at, h, v) { return zurasi(fu(s, 1, bar), at || 0, h, v); }

  // ---- わらべうた ----
  var L1 = 'A4:.5 A4:.5 D5:1 r:1 | A4:.5 C5:.5 D5:1 r:1 | F5:1 D5:.5 C5:.5 A4:1 | G4:2 r:1 | ', L2 = 'A4:.5 A4:.5 D5:1 r:1 | A4:.5 C5:.5 F5:1 r:1 | G5:1 F5:.5 D5:.5 C5:1 | D5:2 r:1 | ', L3 = 'F5:.5 F5:.5 D5:.5 C5:.5 r:1 | A4:.5 C5:.5 D5:1 r:1 | C5:1 A4:.5 G4:.5 A4:1 | F4:2 r:1 | ', WL = 'F Dm Bb C F F Gm Bb Bb Dm C F ';
  var LS = 'F4:3 | F4:3 | D4:3 | E4:3 | F4:3 | A4:3 | Bb4:3 | F4:3 | D4:3 | F4:3 | E4:3 | C4:3 | ';      // 下でささえる声

  // ================= 暗い浜（0 = 暗がり、1 = 星が見えた） =================
  function yoru() {
    var W = kw('Bb C Dm Am Bb C F F Gm Am Bb C Gm Bb C Dm'), N = 4, S = 'D5:2 F5:2 | E5:3 G5:1 | A5:3 G5:.5 F5:.5 | E5:3 r:1 | D5:2 F5:1 A5:1 | G5:2 C6:2 | A5:4 | r:2 A4:1 D5:1 | Bb5:2 A5:1 G5:1 | A5:2 E5:2 | F5:1 G5:1 A5:1 D6:1 | C6:3 r:1 | D6:2 Bb5:2 | A5:1.5 G5:.5 F5:2 | E5:2 G5:2 | A5:3 r:1 | ';
    var futa = [], eko = [], siz = []; for (var i = 0; i < 16; i += 2) { futa.push([i * 4, 69, 1, 1], [i * 4 + 1, 74, 2, .9]); eko.push([i * 4 + 1.5, 69, 1, .8], [i * 4 + 2.5, 74, 2, .7], [i * 4 + 4, 74, 2, .35]); if (i % 4 === 2) siz.push([i * 4 + 5.75, 'sizu', .25, 1], [i * 4 + 6.5, 'sizu', .25, .5]); }
    return { bpm: 63, haku: 64, nami: 1.25, koe: [
      ['kaze', 0, .075, -.35, .6, goto_(W, N, function (c, i, b) { return i % 4 ? 0 : [[b, 62, 8, 1]]; })], ['kaze', 0, .045, .4, .7, goto_(W, N, function (c, i, b) { return i % 4 === 2 ? [[b, i < 8 ? 69 : 74, 7, 1]] : 0; })],
      ['nobe', 0, .075, 0, .55, goto_(W, N, function (c, i, b) { return [[b, 50, 4.2, 1], [b, 57, 4.2, .8]]; }), 0], ['hiku', 0, .13, 0, .2, goto_(W, N, function (c, i, b) { return i % 2 ? 0 : [[b, 38, 3, 1]]; }), 0],
      ['koto', 0, .25, -.18, .8, futa], ['koto', 0, .10, .42, .9, eko], ['fue', 0, .10, .3, 1, add(u('A4:1.5 D5:.5 F5:2 | E5:3 r:1 |', 4, 16), u('A4:1.5 D5:.5 F5:1.5 D5:.5 | A4:3 r:1 |', 4, 52)), 0], ['sizu', 0, .05, .35, .8, siz],
      ['nobe', 1, .10, .05, .5, goto_(W, N, function (c, i, b) { return hiro(c, 57, 3, b, 4.2); })], ['nobe', 1, .05, -.2, .6, goto_(W, N, function (c, i, b) { return hiro(c, 72, 2, b, 4.2); })], ['hiku', 1, .20, 0, .08, goto_(W, N, function (c, i, b) { return [[b, ne(c, 33), 3, 1]]; })],
      ['koto', 1, .13, .22, .6, goto_(W, N, function (c, i, b) { return waru(c, 55, '0 1 2 3 4 3 2 1', b, .5, [1, .5, .6, .7, .9, .6, .5, .5], 1.5); })], ['fue', 1, .17, -.08, .7, u(S, 4)], ['yumi', 1, .055, .1, .6, u(S, 4, 0, -12)], ['suzu', 1, .06, .4, .9, goto_(W, N, function (c, i, b) { return waru(c, 84, i % 2 ? '- - - 2 - 1 - -' : '- 0 - - 2 - 3 -', b, .5, [1, .7, .8], 2); })]] };
  }

  // ================= 影（戦い。1 = 大波が来た後・塔の中） =================
  function kage() {
    var A = 'A4:.5 A4:.5 D5:2 r:1 | A4:.5 C5:.5 D5:2 r:1 | F5:1 E5:.5 D5:.5 C5:1 A4:1 | G4:3 r:1 | A4:.5 A4:.5 D5:2 r:1 | A4:.5 C5:.5 F5:2 r:1 | G5:1 F5:.5 E5:.5 D5:1 C#5:1 | D5:3 r:1 | ', B = 'D5:1.5 F5:.5 Bb5:1 A5:1 | G5:1.5 F5:.5 E5:2 | C5:1.5 E5:.5 A5:1 G5:1 | F5:1.5 E5:.5 D5:2 | Bb4:1 D5:1 G5:1 F5:1 | E5:1 C5:1 E5:1 A5:1 | F5:1 G5:.5 F5:.5 D5:1 F5:1 | E5:2 C#5:2 | ';
    var W = kw('Dm Dm Bb C Dm F A Dm Bb C Am Dm Gm Am Bb A Dm Dm Bb C Dm F A Dm'), N = 4, Q = 'D4:4 | F4:4 | F4:2 D4:2 | E4:4 | F4:4 | A4:4 | G4:2 E4:2 | F4:4 | '; function naka(i) { return i >= 8 && i < 16; }
    return { bpm: 140, haku: 96, nami: .5, koe: [
      ['hiku', 0, .38, 0, .03, goto_(W, N, function (c, i, b) { var r = ne(c, 33); return [0, .75, 1.5, 2, 2.75, 3.5].map(function (x, j) { return [b + x, j === 2 || j === 5 ? r + 7 : r, .4, [1, .7, .8, .95, .7, .75][j]]; }); })],
      ['san', 0, .17, -.3, .2, goto_(W, N, function (c, i, b) { return waru(c, 50, '0 - 1 0 - 1 2 - 0 - 1 2 - 1 0 1', b, .25, [1, .5, .6, .7, .5, .6, .9, .5]); })], ['koto', 0, .12, .3, .35, goto_(W, N, function (c, i, b) { return waru(c, 62, '3 2 1 2 3 2 1 0', b, .5, [.9, .5, .6, .5], 1); })],
      ['nobe', 0, .09, .05, .4, goto_(W, N, function (c, i, b) { return hiro(c, 57, 3, b, 4.1); })], ['fue', 0, .21, -.06, .5, add(u(A, 4), u(A, 4, 64, 12, .9))], ['yumi', 0, .21, .1, .35, add(u(B, 4, 32), u(Q, 4, 64, 12))], ['san', 0, .20, .15, .3, u(B, 4, 32)], ['tuti', 0, .10, -.2, .6, u(A, 4, 0, -12)],
      ['suzu', 0, .10, .45, .8, goto_(W, N, function (c, i, b) { return i % 8 === 3 || i % 16 === 7 ? [[b + 2, 81, 1, 1], [b + 2.5, 86, 2, 1]] : 0; })],
      ['dodon', 0, .26, 0, .22, goto_(W, N, function (c, i, b) { return i % 2 ? [[b, 'dodon', .25, .8]] : [[b, 'dodon', .25, 1], [b + 2.75, 'dodon', .25, .55]]; })], ['ton', 0, .27, -.1, .2, goto_(W, N, function (c, i, b) { return utu('ton', i % 8 === 7 ? '0 3:.6 6:.8 8 10:.7 12 13:.7 14:.9 15' : '0 3:.5 6:.8 8:.6 11:.5 14:.8', b); })], ['sasa', 0, .05, .3, .1, goto_(W, N, function (c, i, b) { return utu('sasa', '0:.5 2:.3 4 6:.3 8:.5 10:.3 12 14:.4', b); })],
      ['ten', 1, .22, .25, .2, goto_(W, N, function (c, i, b) { return utu('ten', naka(i) ? '4 10:.5 12 15:.5' : '4 12 14:.5 15:.4', b); })], ['yumi', 1, .10, -.25, .25, goto_(W, N, function (c, i, b) { return [0, 1.5, 3].reduce(function (o, x) { return add(o, hiro(c, 62, 3, b + x, .5, x ? .7 : 1)); }, []); })], ['kaku', 1, .05, .35, .2, goto_(W, N, function (c, i, b) { return waru(c, 74, '0 1 2 3 2 1 0 1 2 3 4 3 2 1 0 1', b, .25, [1, .5, .6, .7]); })], ['ka', 1, .08, .4, .15, goto_(W, N, function (c, i, b) { return utu('ka', '2 6:.7 10 14:.8', b); })]] };
  }

  // ================= 再会（四人の戦い） =================
  function saikai() {
    var I = 'r:4 | r:2 C5:.5 D5:.5 E5:.5 G5:.5 | ', X = 'F5:.5 G5:.5 A5:1.5 F5:.5 D5:1 | G5:1.5 A5:.5 G5:1 E5:1 | C5:.5 E5:.5 A5:1.5 G5:.5 E5:1 | F5:2 r:1 D5:.5 E5:.5 | F5:1 D5:.5 F5:.5 Bb5:1 A5:1 | G5:1.5 C5:.5 C6:1 Bb5:1 | A5:1.5 G5:.5 F5:1 G5:1 | A5:3 r:1 | F5:.5 G5:.5 A5:1.5 F5:.5 D5:1 | G5:1.5 A5:.5 G5:1 C6:1 | C#6:1 A5:1 G5:1 E5:1 | F5:1 A5:1 D6:2 | D6:1 C6:.5 Bb5:.5 A5:1 G5:1 | C6:1 Bb5:.5 A5:.5 G5:1 E5:1 | F5:4 | r:1 A4:.5 A4:.5 D5:1 r:1 | ';
    var A = 'A4:1 D5:.5 E5:.5 F5:1 E5:.5 D5:.5 | D5:1 Bb4:.5 C5:.5 D5:2 | C5:1 A4:.5 C5:.5 F5:1 E5:.5 D5:.5 | E5:2 C5:1 r:1 | A4:1 D5:.5 E5:.5 F5:1 G5:1 | A5:1 F5:.5 D5:.5 F5:2 | G5:1 F5:.5 E5:.5 D5:1 Bb4:1 | C#5:1 E5:1 A5:1 r:1 | ', B = 'Bb4:1 D5:1 G5:1.5 F5:.5 | E5:1 C5:1 A4:1 C5:1 | D5:1 F5:1 Bb5:1.5 A5:.5 | G5:1 E5:1 C5:1 E5:1 | D5:1 G5:1 Bb5:1 D6:1 | C6:1 A5:1 E5:1 A5:1 | Bb5:1 A5:.5 G5:.5 F5:1 G5:1 | G5:2 C5:.5 D5:.5 E5:.5 G5:.5 | ';
    var W = kw('C C Bb C Am Dm Gm C F F Bb C A Dm Gm C F F Dm Bb F C Dm Bb Gm A Gm Am Bb C Gm Am Bb C'), N = 4, M1 = u(X, 4, 8), M2 = u(A, 4, 72), M3 = u(B, 4, 104); function sabi(i) { return i >= 2 && i < 18; } function kita(i) { return i >= 26; }
    // 主旋律の下に、和音の音で もうひとつの声を重ねる
    function sita(L) { return L.map(function (e) { var c = W[Math.min(W.length - 1, e[0] / 4 | 0)], m = e[1] - 3; while (ON[c].indexOf(m % 12) < 0) m--; return [e[0], m, e[2], e[3]]; }); }
    return { bpm: 162, haku: W.length * 4, iri: 8, nami: .35, koe: [
      ['hiku', 0, .38, 0, .03, goto_(W, N, function (c, i, b) { var r = ne(c, 33); return i < 1 ? [[b, r, 3.5, 1]] : [0, .5, 1, 1.5, 2, 2.5, 3, 3.5].map(function (x, j) { return [b + x, j % 2 ? r + 12 : r, .34, [1, .7, .85, .7, .95, .7, .85, .8][j]]; }); })],
      ['yumi', 0, .28, .06, .4, add(u(I, 4), M1).concat(M3)], ['fue', 0, .17, -.08, .5, add(u(I, 4), M1).concat(zurasi(M3, 0, 0, .8))], ['san', 0, .29, .16, .3, M1.concat(M2)], ['yumi', 0, .15, -.25, .4, sita(M1)], ['koto', 0, .15, -.2, .4, zurasi(M2, 0, 12)],
      ['nobe', 0, .10, 0, .4, goto_(W, N, function (c, i, b) { return hiro(c, 57, 3, b, 4.1); })], ['yumi', 0, .085, .3, .3, goto_(W, N, function (c, i, b) { return sabi(i) ? [0, 1.5, 3].reduce(function (o, x) { return add(o, hiro(c, 64, 3, b + x, .9, x ? .7 : 1)); }, []) : kita(i) ? [0, 1, 2, 3].reduce(function (o, x) { return add(o, hiro(c, 62, 3, b + x, .6, .6 + x * .12)); }, []) : 0; })],
      ['koto', 0, .12, .34, .3, goto_(W, N, function (c, i, b) { return i < 2 ? 0 : waru(c, 62, '0 1 2 3 4 3 2 1 0 1 2 3 4 5 4 3', b, .25, [1, .5, .6, .7], .6); })], ['kaku', 0, .05, -.36, .2, goto_(W, N, function (c, i, b) { return sabi(i) ? waru(c, 77, '4 2 1 0 4 2 1 0 5 3 2 1 4 2 1 0', b, .25, [1, .5, .5, .5]) : 0; })],
      ['dodon', 0, .30, 0, .22, goto_(W, N, function (c, i, b) { return i < 1 ? [[b, 'dodon', .25, 1]] : [[b, 'dodon', .25, 1], [b + 2.5, 'dodon', .25, .7]]; })], ['ton', 0, .32, -.1, .2, goto_(W, N, function (c, i, b) { return utu('ton', i === 1 || i === 17 || i === 25 || i === 33 ? '0 2:.5 4:.6 6:.7 8:.8 10:.9 12 13 14 15' : i < 1 ? '0' : '0 3:.5 6:.7 8 11:.5 14:.8', b); })],
      ['ten', 0, .28, .2, .22, goto_(W, N, function (c, i, b) { return i < 1 ? 0 : utu('ten', i % 4 === 1 ? '4 12 14:.6 15:.7' : '4 12', b); })], ['ka', 0, .08, .4, .15, goto_(W, N, function (c, i, b) { return i < 2 ? 0 : utu('ka', '2:.8 6 10:.8 14', b); })], ['sasa', 0, .055, -.3, .1, goto_(W, N, function (c, i, b) { return i < 2 ? 0 : utu('sasa', '0 1:.3 2:.5 3:.3 4 5:.3 6:.5 7:.3 8 9:.3 10:.5 11:.3 12 13:.3 14:.5 15:.3', b); })], ['kan', 0, .07, -.3, .6, goto_(W, N, function (c, i, b) { return i === 2 || i === 10 || i === 18 || i === 26 ? [[b, 'kan', .25, 1]] : 0; })],
      ['suzu', 0, .09, .36, .6, zurasi(M1, 0, 12)], ['ten', 1, .14, -.35, .2, goto_(W, N, function (c, i, b) { return utu('ten', '2:.6 7:.7 10:.6 13:.5', b); })]] };
  }

  // ================= 朝を待つ町（0 = 手さげの灯り、1 = 空を見上げた後） =================
  function matu() {
    var A = 'A4:1.5 D5:.5 F5:1.5 E5:.5 | D5:2.5 C5:.5 A4:1 | C5:1.5 D5:.5 A4:1 G4:.5 F4:.5 | G4:3 r:1 | A4:1.5 D5:.5 F5:1 G5:1 | A5:1.5 G5:.5 F5:.5 E5:.5 D5:1 | F5:1 E5:.5 D5:.5 C5:1 D5:1 | E5:3 r:1 | ', B = 'F5:1.5 G5:.5 A5:2 | G5:1 F5:.5 D5:.5 C5:2 | D5:1 F5:.5 G5:.5 A5:1 C6:1 | A5:3 r:1 | Bb5:1 A5:.5 G5:.5 F5:1 D5:1 | C5:1 F5:1 A5:1 G5:.5 F5:.5 | G5:1 F5:.5 D5:.5 C5:1 E5:1 | F5:3 r:1 | ';
    var W = kw('Bb F Dm C Bb Dm Gm C Bb C Dm F Gm F C F'), N = 4, K2 = 'D4:4 | C4:4 | F4:4 | E4:4 | F4:4 | F4:4 | Bb4:2 A4:2 | G4:4 | D5:4 | E5:2 C5:2 | F5:4 | E5:2 C5:2 | D5:2 Bb4:2 | C5:4 | Bb4:4 | A4:4 | ';
    return { bpm: 80, haku: 64, nami: .9, koe: [
      ['san', 0, .33, .1, .45, add(u(A, 4), u(B, 4, 32))], ['nobe', 0, .10, -.05, .5, goto_(W, N, function (c, i, b) { return hiro(c, 55, 3, b, 4.2); })], ['koto', 0, .15, -.25, .45, goto_(W, N, function (c, i, b) { return waru(c, 50, '0 - 2 3 - 2 1 2', b, .5, [1, .5, .6, .8, .5, .5, .5, .4], 1.5); })], ['hiku', 0, .22, 0, .06, goto_(W, N, function (c, i, b) { var r = ne(c, 33); return [[b, r, 2, 1], [b + 2.5, r + 7, 1.2, .5]]; })],
      ['orug', 0, .05, .4, .8, goto_(W, N, function (c, i, b) { return i % 4 === 3 ? [[b + 1.5, 81, 1, 1], [b + 2, 86, 2, .9]] : 0; })],
      ['tuti', 1, .15, -.1, .5, u(K2, 4)], ['fue', 1, .13, -.15, .6, u(B, 4, 32)], ['yumi', 1, .11, .25, .5, u(K2, 4)], ['suzu', 1, .05, .35, .8, goto_(W, N, function (c, i, b) { return waru(c, 81, i % 2 ? '- - 1 - - - 2 -' : '- 0 - - - 2 - 1', b, .5, [1, .7], 2); })], ['ton', 1, .11, -.05, .3, goto_(W, N, function (c, i, b) { return utu('ton', i % 2 ? '0 8:.5 14:.4' : '0 8:.5', b); })]] };
  }

  // ================= 塔の中（歯車と、くり返す「ひとつ」） =================
  function tou() {
    var W = kw('Dm Dm Bb Bb Gm Gm A A Dm Dm Eb Eb Gm A Dm Dm'), N = 4;
    return { bpm: 76, haku: 64, nami: .12, koe: [
      ['hiku', 0, .24, 0, .2, goto_(W, N, function (c, i, b) { return [[b, ne(c, 33), 3.5, 1], [b + 3, ne(c, 33), .8, .5]]; })], ['nobe', 0, .085, 0, .55, goto_(W, N, function (c, i, b) { return hiro(c, 50, 3, b, 4.2); })], ['kaze', 0, .055, .3, .6, goto_(W, N, function (c, i, b) { return i % 4 ? 0 : [[b, 74, 8, 1]]; })], ['kaze', 0, .045, -.35, .6, goto_(W, N, function (c, i, b) { return i % 4 === 2 ? [[b, c === 'Eb' || c === 'Dm' ? 62 : 69, 7, 1]] : 0; })],
      ['orug', 0, .15, -.15, .8, goto_(W, N, function (c, i, b) { return i % 2 ? [[b, 69, .5, .5], [b + .5, 69, .5, .4]] : [[b, 69, .5, 1], [b + .5, 69, .5, .8], [b + 1, 74, 2, 1]]; })], ['orug', 0, .05, .45, .9, goto_(W, N, function (c, i, b) { return i % 2 ? 0 : [[b + 2, 69, .5, 1], [b + 2.5, 69, .5, .8], [b + 3, 74, 1, .9]]; })],
      ['tuti', 0, .13, .12, .7, u('r:4 | r:4 | D4:3 C4:1 | Bb3:4 | r:4 | r:2 G4:1 F4:1 | E4:3 C#4:1 | A3:3 r:1 | r:4 | r:4 | G4:3 F4:1 | Eb4:4 | D4:2 Bb4:2 | A4:2 E4:1 C#4:1 | D4:4 | r:4 |', 4)],
      ['hagu', 0, .07, .4, .2, goto_(W, N, function (c, i, b) { return utu('hagu', '0 3:.4 6:.6 8:.9 11:.4 14:.6', b); })], ['hagu', 0, .045, -.45, .3, goto_(W, N, function (c, i, b) { return utu('hagu', '2:.6 5:.4 10:.7 13:.4', b); })], ['waku', 0, .09, -.2, .45, goto_(W, N, function (c, i, b) { return utu('waku', i % 2 ? '8' : '0 12:.5', b); })], ['kan', 0, .035, .5, .9, goto_(W, N, function (c, i, b) { return i % 4 === 1 ? [[b + 2, 'kan', .25, 1]] : 0; })]] };
  }

  // ================= 日誌（オルゴール。1 = 声がそう、2 = 島の夜が海へ帰る） =================
  function nikki() {
    var W = kw(WL + 'F C F F'), N = 3, S = L1 + L2 + L3, sita = '0 1 2 - - -', ao = 'r:3 | C6:1 A5:.5 G5:.5 A5:1 | F5:2 r:1 | r:3 | ';
    return { bpm: 126, haku: 48, bar: 3, nami: .5, koe: [
      ['orug', 0, .27, .05, .6, add(u(S, 3), u(ao, 3, 36))], ['orug', 0, .12, -.12, .6, goto_(W, N, function (c, i, b) { return waru(c, 53, sita, b, .5, [1, .6, .7], 1.5); })],
      ['tuti', 1, .15, -.05, .6, u(S, 3)], ['nobe', 1, .10, 0, .5, goto_(W, N, function (c, i, b) { return hiro(c, 55, 3, b, 3.1); })], ['hiku', 1, .17, 0, .06, goto_(W, N, function (c, i, b) { return [[b, ne(c, 33), 1.9, 1]]; })],
      ['yumi', 2, .30, .08, .5, add(u(S, 3, 0, 12), u(ao, 3, 36))], ['yumi', 2, .18, -.2, .5, u(LS, 3, 0, 12)], ['yumi', 2, .15, .25, .5, u(LS, 3)], ['fue', 2, .15, -.1, .6, u(S, 3, 0, 12)], ['koto', 2, .15, .3, .4, goto_(W, N, function (c, i, b) { return waru(c, 60, '0 1 2 3 4 3', b, .5, [1, .5, .6, .7, .7, .5], 1.2); })], ['suzu', 2, .08, -.35, .8, goto_(W, N, function (c, i, b) { return waru(c, 84, '- 2 - 1 - 3', b, .5, [1, .7], 2); })], ['dodon', 2, .22, 0, .4, goto_(W, N, function (c, i, b) { return [[b, 'dodon', .25, i % 4 ? .5 : 1]]; })], ['kan', 2, .04, -.3, .8, goto_(W, N, function (c, i, b) { return i % 4 ? 0 : [[b, 'kan', .25, 1]]; })]] };
  }

  // ================= 影の大亀（三拍子。太鼓は、ドン、ドン、ひと休み） =================
  function oo() {
    // 1 小節 = 6 拍（三拍子 2 つ）。わらべうたを 2 倍の長さで、暗い短調の上に
    var P1 = 'A4:1 A4:1 D5:2 r:2 | A4:1 C5:1 D5:2 r:2 | F5:2 D5:1 C5:1 A4:2 | G4:4 r:2 | A4:1 A4:1 D5:2 r:2 | A4:1 C5:1 F5:2 r:2 | G5:2 F5:1 D5:1 C5:2 | D5:4 r:2 | F5:1 F5:1 D5:1 C5:1 r:2 | A4:1 C5:1 D5:2 r:2 | C5:2 A4:1 G4:1 A4:2 | F4:4 r:2 | ', P2 = 'D6:2 C6:1 Bb5:1 A5:2 | A5:3 F5:3 | G5:2 F5:1 Eb5:1 Bb5:2 | Bb5:2 A5:1 G5:1 F5:2 | D6:2 C6:1 Bb5:1 G5:2 | A5:2 D6:2 F6:2 | E6:3 C#6:3 | A5:4 r:2 | ';
    var W = kw('Dm Dm Dm Dm Bb C Dm F Gm Bb Bb Dm Am Dm Gm Dm Eb Bb Gm Dm A A Dm Dm'), N = 6, K3 = 'F4:6 | F4:6 | D4:6 | E4:6 | F4:6 | A4:6 | Bb4:6 | F4:6 | D4:6 | F4:6 | E4:6 | D4:6 | '; function tai(i) { return i < 2 || i > 21; } function naku(i) { return i > 13 && i < 22; }
    return { bpm: 190, haku: 144, bar: 6, nami: .5, koe: [
      ['dodon', 0, .36, 0, .25, goto_(W, N, function (c, i, b) { return [[b, 'dodon', .25, 1], [b + 1, 'dodon', .25, .85], [b + 3, 'dodon', .25, .95], [b + 4, 'dodon', .25, .8]]; })], ['ton', 0, .30, -.15, .2, goto_(W, N, function (c, i, b) { return utu('ton', i % 4 === 3 || i === 1 || i === 23 ? '0 1 3 4 4.5:.7 5 5.5:.8' : tai(i) ? '0 1 1.5:.5 3 4' : '0 1 3 4 4.5:.5', b, 1, 1); })],
      ['ten', 0, .22, .25, .2, goto_(W, N, function (c, i, b) { return utu('ten', i % 4 === 3 ? '1 4 5 5.5:.7' : '1 4', b, 1, 1); })], ['ki', 0, .05, .4, .4, goto_(W, N, function (c, i, b) { return tai(i) ? utu('ki', '1 4', b, 1, 1) : 0; })],
      ['hiku', 0, .40, 0, .03, goto_(W, N, function (c, i, b) { var r = ne(c, 33); return [[0, r, .9, 1], [1, r, .9, .85], [1.5, r + 12, .4, .5], [3, r, .9, .95], [4, r + 7, .9, .8], [4.5, r + 12, .4, .5]].map(function (e) { return [b + e[0], e[1], e[2], e[3]]; }); })],
      ['yumi', 0, .12, -.25, .3, goto_(W, N, function (c, i, b) { return waru(c, 50, '0 0 1 0 - - 0 0 2 1 - -', b, .5, [1, .6, .8, .6], .45); })], ['nobe', 0, .10, .05, .45, goto_(W, N, function (c, i, b) { return hiro(c, 57, 3, b, 6.1); })],
      ['yumi', 0, .29, .1, .45, add(u(P1, 6, 12), u(P2, 6, 84))], ['fue', 0, .17, -.1, .55, add(u(P1, 6, 12, 12, .8), u(P2, 6, 84))], ['san', 0, .18, .2, .35, u(P1, 6, 12)], ['tuti', 0, .12, -.2, .5, u(K3, 6, 12)], ['orug', 0, .07, .42, .8, goto_(W, N, function (c, i, b) { return i === 0 || i === 22 ? [[b, 69, 1, 1], [b + 1, 74, 2, 1]] : 0; })],
      ['yumi', 1, .11, .3, .35, goto_(W, N, function (c, i, b) { return [0, 1, 3, 4].reduce(function (o, x) { return add(o, hiro(c, 64, 3, b + x, .8, x % 3 ? .75 : 1)); }, []); })], ['koto', 1, .13, .35, .3, goto_(W, N, function (c, i, b) { return waru(c, 62, '0 1 2 3 4 3 2 1 2 3 4 5', b, .5, [1, .5, .6, .7, .6, .5], .8); })], ['kaku', 1, .05, -.35, .2, goto_(W, N, function (c, i, b) { return waru(c, 74, '3 2 1 0 1 2 3 2 1 0 1 2', b, .5, [1, .5, .6]); })], ['ka', 1, .09, -.4, .15, goto_(W, N, function (c, i, b) { return utu('ka', '.5:.6 1.5 3.5:.6 4.5', b, 1, 1); })], ['suzu', 1, .07, -.3, .6, u(P1, 6, 12, 12)], ['kan', 1, .06, .3, .6, goto_(W, N, function (c, i, b) { return i % 4 ? 0 : [[b, 'kan', .25, 1]]; })]] };
  }

  // ================= 夜明け（0 = 亀が帰る、1 = 朝） =================
  function ake() {
    var H = 'F5:1 G5:.5 A5:1.5 | G5:1 F5:.5 D5:.5 C5:1 | D5:1 F5:.5 G5:.5 A5:1 | C6:2 r:1 | Bb5:1 A5:.5 G5:.5 F5:1 | A5:1 F5:.5 D5:.5 C5:1 | D5:1 F5:1 G5:1 | G5:2 r:1 | ', W = kw(WL + 'Bb C Dm Am Gm F Bb C ' + 'F Dm Bb C Dm F Gm Bb Bb Dm C F'), N = 3, S = L1 + L2 + L3, HS = 'D4:3 | E4:3 | F4:3 | E4:3 | D4:3 | F4:3 | F4:3 | E4:3 | ';
    return { bpm: 104, haku: 96, bar: 3, nami: 1.1, koe: [
      ['tuti', 0, .20, -.05, .6, add(u(S, 3), u(S, 3, 60))], ['koto', 0, .15, .2, .45, goto_(W, N, function (c, i, b) { return waru(c, 53, '0 1 2 3 - -', b, .5, [1, .5, .6, .8], 1.8); })], ['nobe', 0, .09, 0, .5, goto_(W, N, function (c, i, b) { return hiro(c, 55, 3, b, 3.1); })], ['hiku', 0, .17, 0, .06, goto_(W, N, function (c, i, b) { return [[b, ne(c, 33), 1.9, 1]]; })], ['fue', 0, .13, .1, .7, u(H, 3, 36)],
      ['san', 1, .22, .15, .4, add(u(H, 3, 36), u(S, 3, 60))], ['yumi', 1, .21, .05, .5, add(u(H, 3, 36), u(S, 3, 60, 12, .8))], ['yumi', 1, .13, -.22, .5, add(add(u(LS, 3), u(HS, 3, 36)), u(LS, 3, 60))], ['fue', 1, .12, -.12, .6, u(S, 3, 60, 12)], ['orug', 1, .08, .38, .8, add(u(S, 3, 0, 12), u(S, 3, 60, 12))], ['suzu', 1, .05, -.38, .8, goto_(W, N, function (c, i, b) { return waru(c, 84, '- - 1 - - 2', b, .5, [1, .7], 2); })], ['ton', 1, .10, -.05, .3, goto_(W, N, function (c, i, b) { return i < 12 ? 0 : utu('ton', '0 1:.5', b, 1, 1); })], ['dodon', 1, .12, 0, .35, goto_(W, N, function (c, i, b) { return i === 12 || i === 20 || i === 24 ? [[b, 'dodon', .25, 1]] : 0; })]] };
  }

  // ================= 勝った時（一度だけ） =================
  function kati() {
    var S = 'A4:.5 A4:.25 C5:.25 F5:1 D5:.5 F5:.5 G5:1 | A5:1.5 G5:.5 A5:2 | r:4 | ', T2 = 'F4:.5 F4:.25 A4:.25 C5:1 Bb4:.5 D5:.5 E5:1 | F5:1.5 E5:.5 F5:2 | r:4 | ';
    return { bpm: 138, haku: 12, ikkai: 1, nami: .5, koe: [['yumi', 0, .20, .08, .5, u(S, 4)], ['san', 0, .24, .15, .4, u(S, 4)], ['fue', 0, .18, -.1, .5, u(S, 4)], ['yumi', 0, .13, -.2, .5, u(T2, 4)], ['koto', 0, .16, -.3, .5, [[4, 65, 2, 1], [4.12, 69, 2, .9], [4.25, 72, 2, .9], [4.37, 77, 3, 1], [4.5, 81, 3, 1]]], ['hiku', 0, .36, 0, .05, [[0, 41, .9, 1], [1, 41, .9, .9], [2, 46, .9, 1], [3, 48, .9, 1], [4, 41, 3, 1]]], ['nobe', 0, .10, 0, .5, [[4, 57, 4, 1], [4, 60, 4, 1], [4, 65, 4, 1]]], ['dodon', 0, .34, 0, .3, [[0, 'dodon', .25, 1], [1, 'dodon', .25, .8], [4, 'dodon', .25, 1]]], ['ton', 0, .32, -.1, .25, utu('ton', '0 2:.6 3:.7 4 8 10:.7 12 13:.6 14:.8 15 16', 0)], ['suzu', 0, .12, .35, .8, [[4.5, 89, 2, 1], [5, 93, 2, .9], [5.5, 86, 2, .5]]]] };
  }

  T.KYOKU = { fu: fu, midi: midi, LINE: [L1, L2, L3], uta: { hama: hama(), yoru: yoru(), nusi: nusi(), kage: kage(), saikai: saikai(), matu: matu(), tou: tou(), nikki: nikki(), oo: oo(), ake: ake(), kati: kati() } };
})(typeof window !== 'undefined' ? window : globalThis);
