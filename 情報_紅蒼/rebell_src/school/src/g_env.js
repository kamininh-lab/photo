'use strict';
// ============================================================
//  g_env.js : 時間帯と天気。太陽の向き・光と空の色・霞・露出の値をひとそろい作る
// ============================================================
// lampA = 天井の灯りが部屋を照らす強さ（明るさの立体地図の B にかける）
const TIMES = [
  { id: 'morning', name: '朝', az: 98, el: 17, sun: [1.0, 0.78, 0.54], sunI: 2.95, zen: [0.12, 0.34, 0.86], hor: [0.86, 0.80, 0.76], glow: [1.25, 0.60, 0.32],
    skyAmb: [0.40, 0.52, 0.94], ambI: 0.80, gnd: [0.34, 0.27, 0.20], gndI: 0.40, indoor: [0.46, 0.46, 0.50], indI: 0.40, lampA: 0.30, lamp: 1.5, win: 0.4, night: 0,
    expo: 0.86, expoIn: 1.70, fog: 0.0009, fogK: 1.25, mist: 0.0013, cloudLit: [1.08, 0.93, 0.80], cloudDark: [0.64, 0.60, 0.80], tintS: [0.94, 0.99, 1.10], tintH: [1.07, 1.01, 0.93], sat: 1.26, rays: 0.7,
    mote: [1.0, 0.86, 0.60], moteI: 0.85, shaft: 0.62 },
  { id: 'noon', name: '昼', az: 200, el: 58, sun: [1.0, 0.96, 0.86], sunI: 3.1, zen: [0.07, 0.26, 0.80], hor: [0.58, 0.79, 0.98], glow: [0.26, 0.26, 0.22],
    skyAmb: [0.44, 0.60, 1.0], ambI: 0.84, gnd: [0.36, 0.33, 0.27], gndI: 0.45, indoor: [0.50, 0.51, 0.54], indI: 0.55, lampA: 0.34, lamp: 1.5, win: 0.3, night: 0,
    expo: 0.42, expoIn: 1.66, fog: 0.0007, fogK: 1.7, mist: 0.0015, cloudLit: [1.0, 1.0, 1.0], cloudDark: [0.62, 0.70, 0.91], tintS: [0.93, 1.0, 1.10], tintH: [1.04, 1.01, 0.95], sat: 1.28, rays: 0.5,
    mote: [1.0, 0.97, 0.80], moteI: 0.60, shaft: 0.55 },
  { id: 'evening', name: '夕方', az: 225, el: 13, sun: [1.0, 0.50, 0.21], sunI: 2.9, zen: [0.13, 0.15, 0.50], hor: [0.92, 0.42, 0.30], glow: [1.9, 0.58, 0.20],
    skyAmb: [0.52, 0.42, 0.80], ambI: 0.80, gnd: [0.44, 0.27, 0.16], gndI: 0.42, indoor: [0.60, 0.48, 0.40], indI: 0.40, lampA: 0.55, lamp: 2.4, win: 1.4, night: 0,
    expo: 0.74, expoIn: 1.66, fog: 0.0009, fogK: 1.25, mist: 0.0010, cloudLit: [1.5, 0.74, 0.44], cloudDark: [0.42, 0.26, 0.54], tintS: [0.96, 0.94, 1.14], tintH: [1.10, 1.0, 0.90], sat: 1.28, rays: 0.8,
    mote: [1.0, 0.72, 0.36], moteI: 1.3, shaft: 0.75 },
  { id: 'night', name: '夜', az: 150, el: 42, sun: [0.62, 0.76, 1.0], sunI: 0.33, zen: [0.010, 0.020, 0.066], hor: [0.045, 0.075, 0.165], glow: [0.03, 0.05, 0.10],
    skyAmb: [0.28, 0.40, 0.76], ambI: 0.17, gnd: [0.10, 0.10, 0.14], gndI: 0.03, indoor: [0.80, 0.78, 0.86], indI: 0.16, lampA: 6.8, lamp: 5.0, win: 3.6, night: 1,
    expo: 1.6, expoIn: 0.72, fog: 0.0014, fogK: 1.5, mist: 0.0032, cloudLit: [0.20, 0.25, 0.40], cloudDark: [0.03, 0.04, 0.09], tintS: [0.88, 0.98, 1.20], tintH: [1.0, 1.02, 1.05], sat: 1.14, rays: 0,
    mote: [0.72, 1.0, 0.42], moteI: 2.0, shaft: 0.5 },
];
const WEATHERS = [
  { id: 'clear', name: '晴れ', cov: 0.36, sunK: 1, ambK: 1, gray: 0, fogK: 1, wet: 0, rain: 0, rays: 1, expoK: 1 },
  { id: 'cloudy', name: 'くもり', cov: 0.93, sunK: 0.14, ambK: 1.35, gray: 0.7, fogK: 1.9, wet: 0, rain: 0, rays: 0, expoK: 1.2 },
  { id: 'rain', name: '雨', cov: 1.0, sunK: 0.02, ambK: 0.95, gray: 0.9, fogK: 5, wet: 1, rain: 1, rays: 0, expoK: 1.45 },
];
const ENVC = { ti: 2, wi: 0 };
// 光の向きから見た座標の軸（右・上・奥）
function lightAxes(L) {
  const f = [-L[0], -L[1], -L[2]], up = Math.abs(L[1]) > 0.95 ? [0, 0, 1] : [0, 1, 0];
  let r = [f[1] * up[2] - f[2] * up[1], f[2] * up[0] - f[0] * up[2], f[0] * up[1] - f[1] * up[0]];
  const rl = Math.hypot(r[0], r[1], r[2]); r = [r[0] / rl, r[1] / rl, r[2] / rl];
  return { f, r, u: [r[1] * f[2] - r[2] * f[1], r[2] * f[0] - r[0] * f[2], r[0] * f[1] - r[1] * f[0]] };
}
function orthoOf(A, x0, x1, y0, y1, d0, d1) {
  const m = new Float32Array(16), sx = 2 / (x1 - x0), sy = 2 / (y1 - y0), sz = 2 / (d1 - d0), { f, r, u } = A;
  m[0] = r[0] * sx; m[4] = r[1] * sx; m[8] = r[2] * sx; m[12] = -(x1 + x0) / (x1 - x0);
  m[1] = u[0] * sy; m[5] = u[1] * sy; m[9] = u[2] * sy; m[13] = -(y1 + y0) / (y1 - y0);
  m[2] = f[0] * sz; m[6] = f[1] * sz; m[10] = f[2] * sz; m[14] = -(d1 + d0) / (d1 - d0);
  m[15] = 1;
  return m;
}
// 学校の全体が入る影の絵
function lightMatrix(L) {
  const A = lightAxes(L), { f, r, u } = A;
  let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9, d0 = 1e9, d1 = -1e9;
  for (const x of [-74, 180]) for (const y of [-3, 26]) for (const z of [-130, 134]) {
    const a = r[0] * x + r[1] * y + r[2] * z, b = u[0] * x + u[1] * y + u[2] * z, c = f[0] * x + f[1] * y + f[2] * z;
    x0 = Math.min(x0, a); x1 = Math.max(x1, a); y0 = Math.min(y0, b); y1 = Math.max(y1, b); d0 = Math.min(d0, c); d1 = Math.max(d1, c);
  }
  return orthoOf(A, x0, x1, y0, y1, d0 - 10, d1 + 2);
}
// 立っている所のまわりだけの、細かい影の絵。中心は 1m きざみで動かす（影のふちが、歩くたびにちらつかないように）
const NEARR = 17;
function nearMatrix(L, c, S) {
  const A = lightAxes(L), dot = (a, b) => a[0] * b[0] + a[1] * b[1] + a[2] * b[2], st = NEARR * 2 / S * 64;
  const a = Math.round(dot(A.r, c) / st) * st, b = Math.round(dot(A.u, c) / st) * st, d = Math.round(dot(A.f, c) / 2) * 2;
  const m = orthoOf(A, a - NEARR, a + NEARR, b - NEARR, b + NEARR, d - 150, d + 45);
  m.key = a.toFixed(2) + ',' + b.toFixed(2) + ',' + d;
  return m;
}
// 太陽（夜は月）の向き。方位（真北から時計回り）と高さ[度]を、世界座標の向きに直す
function sunDir(azDeg, elDeg) { const az = (azDeg + NORTH_DEG) * Math.PI / 180, el = elDeg * Math.PI / 180; return [Math.cos(el) * Math.sin(az), Math.sin(el), -Math.cos(el) * Math.cos(az)]; }
// 霞の、太陽の側の色づき。霞の色・地平線の光・日ざしの色から決まる
function fogSunOf(E) { return [0, 1, 2].map(i => E.fog[i] + E.glow[i] * 0.34 + E.sunCol[i] * 0.05); }
// 時間帯 ti・天気 wi のときに描画で使う値をひとそろい（太陽の向き、光と空の色、霞、露出など）作って返す
function envOf(ti, wi) {
  const T = TIMES[ti], W = WEATHERS[wi], E = {};
  const mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  const gray = (c, k) => { const l = c[0] * 0.3 + c[1] * 0.55 + c[2] * 0.15; return [c[0] + (l - c[0]) * k, c[1] + (l * 1.02 - c[1]) * k, c[2] + (l * 1.06 - c[2]) * k]; };
  const mix = (a, b, k) => [a[0] + (b[0] - a[0]) * k, a[1] + (b[1] - a[1]) * k, a[2] + (b[2] - a[2]) * k];
  E.ti = ti; E.wi = wi; E.T = T; E.W = W; E.az = T.az; E.el = T.el;
  E.sun = sunDir(T.az, T.el);
  E.sunCol = mul(T.sun, T.sunI * W.sunK);
  E.zen = gray(T.zen, W.gray); E.hor = gray(T.hor, W.gray); E.glow = mul(T.glow, (1 - W.gray) * (1 - W.gray));
  if (W.gray > 0) { const k = W.rain ? 0.55 : 0.9; E.zen = mul(mix(E.zen, E.hor, 0.6), k); E.hor = mul(E.hor, k); }
  E.skyAmb = mul(gray(T.skyAmb, W.gray * 0.8), T.ambI * W.ambK);
  E.gnd = mul(T.gnd, T.gndI * (0.35 + 0.65 * W.sunK) * W.ambK);
  E.indoor = mul(T.indoor, T.indI * (T.night ? 1 : 0.75 + 0.25 * W.sunK));
  E.lampAmb = mul(T.night ? [1.0, 0.81, 0.55] : [1.0, 0.90, 0.74], T.lampA * (W.gray > 0 && !T.night ? 1.4 : 1));
  E.fog = mul(mix(E.hor, E.zen, 0.22), 0.9);
  E.fogSun = fogSunOf(E);
  E.fogD = T.fog * W.fogK * (W.gray ? 1 : T.fogK);
  E.mist = T.mist * (W.gray ? 0.5 : 1);                                          // 地面近くにたまるもや
  const cl = T.cloudLit, cd = T.cloudDark, ll = (cl[0] + cl[1] + cl[2]) / 3, ld = (cd[0] + cd[1] + cd[2]) / 3;
  E.cloudLit = mix(cl, mul([0.92, 0.94, 0.98], ll * (W.rain ? 0.5 : 0.85)), W.gray);
  E.cloudDark = mix(cd, mul([0.9, 0.93, 1.0], ld * (W.rain ? 0.55 : 0.9)), W.gray);
  E.cov = W.cov; E.night = T.night; E.disc = W.sunK > 0.5 ? 1 : W.sunK > 0.1 ? 0.15 : 0;
  E.lamp = T.lamp * (W.gray > 0 && !T.night ? 1.4 : 1) * 1.25; E.win = T.win * (W.gray > 0 && !T.night ? 1.6 : 1) * 1.25;
  E.expo = T.expo * W.expoK; E.expoIn = T.expoIn * (T.night ? 1 : 0.9 + 0.1 * W.expoK);
  E.wet = W.wet; E.rain = W.rain; E.rays = T.rays * W.rays * 1.25; E.shaft = T.shaft * W.rays * (0.3 + 0.7 * W.sunK);
  E.tintS = T.tintS; E.tintH = T.tintH; E.sat = T.sat * (1 - 0.18 * W.gray);
  E.mote = !W.rain ? mul(T.mote, T.moteI * (W.gray ? 0.6 : 1)) : null;           // 光の粒（雨の日は出ない）
  return E;
}
// 作った値を、描画で使う ENVC に入れる。lazy = 影は作り直さない（時間を少しずつ動かしているあいだ、毎コマ作り直さなくてすむように）
function envUse(E, lazy) { Object.assign(ENVC, E); if (!lazy) { RD.lvp = lightMatrix(ENVC.sun); RD.lsun = ENVC.sun.slice(); RD.shadowDirty = true; } }
// 時間帯を決め打ちで使う（撮影と検査用。ゲームでは setEnvAt を使う）
function setEnv(ti, wi) { envUse(envOf(ti, wi)); }
// 時間帯のあいだの時刻で使う。tod = 0 朝、1 昼、2 夕方、3 夜（小数はその途中。3〜4 は、夜から次の朝へ）。となりあう 2 つの時間帯の値を混ぜて作る。
// 朝 → 昼 → 夕方は、太陽が空を動いていく。夕方 → 夜（と、夜 → 朝）は、前半で日が沈みながら光が消え、後半で月がのぼって光が戻る
// （光の向きが太陽から月へ入れかわるのは、光がちょうど消えた瞬間なので、影や空の光がとぶことはない）
function setEnvAt(tod, wi, lazy) {
  const n = TIMES.length; tod = ((tod % n) + n) % n;
  const i = Math.floor(tod), u = tod - i;
  if (u < 1e-4) { envUse(envOf(i, wi), lazy); return; }
  const A = envOf(i, wi), B = envOf((i + 1) % n, wi), near = u < 0.5 ? A : B, E = { wi, W: A.W, T: near.T, ti: near.ti };   // 曲・環境音・画面の表示は、近いほうの時間帯のもの
  const lerp = (a, b, k) => a + (b - a) * k, mixv = (a, b, k) => [lerp(a[0], b[0], k), lerp(a[1], b[1], k), lerp(a[2], b[2], k)], mul = (c, k) => [c[0] * k, c[1] * k, c[2] * k];
  for (const k of ['zen', 'hor', 'skyAmb', 'gnd', 'indoor', 'lampAmb', 'fog', 'cloudLit', 'cloudDark', 'tintS', 'tintH']) E[k] = mixv(A[k], B[k], u);
  for (const k of ['fogD', 'mist', 'lamp', 'win', 'expo', 'expoIn', 'sat', 'cov', 'wet', 'rain']) E[k] = lerp(A[k], B[k], u);
  E.mote = A.mote && B.mote ? mixv(A.mote, B.mote, u) : A.mote || B.mote;
  if (A.night === B.night) {                               // 昼のあいだ：太陽の向きと色を、そのまま混ぜる
    E.az = lerp(A.az, B.az, u); E.el = lerp(A.el, B.el, u); E.sunCol = mixv(A.sunCol, B.sunCol, u); E.glow = mixv(A.glow, B.glow, u);
    E.disc = lerp(A.disc, B.disc, u); E.rays = lerp(A.rays, B.rays, u); E.shaft = lerp(A.shaft, B.shaft, u); E.night = A.night;
  } else {                                                 // 昼と夜の境目：前半は A の光が消えていき、後半は B の光が現れる
    const first = u < 0.5, S = first ? A : B, k = first ? 1 - u * 2 : u * 2 - 1, day = !S.night;        // k = いま出ているほうの光の強さ（1 → 0 → 1）
    E.az = S.az + (day ? (first ? 14 : -14) * (1 - k) : 0); E.el = day ? lerp(2.5, S.el, k) : S.el;   // 太陽は、地平線の近くまで沈む（そこからのぼる）。月は動かさない
    E.sunCol = mul(S.sunCol, k); E.glow = mul(S.glow, k); E.disc = S.disc * k; E.rays = S.rays * k; E.shaft = S.shaft * k;
    E.night = lerp(A.night, B.night, u < 0.5 ? 2 * u * u : 1 - 2 * (1 - u) * (1 - u));                // 星は、日が沈んでから出そろう（半分をこえると、空の光は月になる）
  }
  E.sun = sunDir(E.az, E.el); E.fogSun = fogSunOf(E);
  envUse(E, lazy);
}
