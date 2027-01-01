// 寄り道「谷山の空」：数の道具と、動きの決まりの数字。画面には触らない（Node でも動く）
(function (G) {
  'use strict';
  var UP = G.UP = G.UP || {}, PI = Math.PI, TAU = PI * 2;
  UP.PI = PI; UP.TAU = TAU;
  UP.cl = function (x, a, b) { return x < a ? a : x > b ? b : x; };
  UP.lerp = function (a, b, t) { return a + (b - a) * t; };
  UP.sm = function (a, b, x) { var t = (x - a) / (b - a); t = t < 0 ? 0 : t > 1 ? 1 : t; return t * t * (3 - 2 * t); };
  UP.ang = function (d) { d = (d + PI) % TAU; if (d < 0) d += TAU; return d - PI; };
  // 種つきの乱数（同じ種なら、いつも同じ並び）
  UP.rng = function (s) { s = s >>> 0; return function () { s = (s + 0x6D2B79F5) >>> 0; var t = Math.imul(s ^ s >>> 15, 1 | s); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; };
  UP.IDS = ['kurenai', 'aoi']; UP.NAME = { kurenai: '紅', aoi: '蒼' };

  // 向き（yaw）：0 = +z、増えると +x。−z = 北、+x = 東。長さ m、時間 秒
  UP.K = {
    G: 20, RUN: 4.4, WALK: 1.3,                                  // 重さ・走る速さ・歩く速さ
    J1: 7.6, J2: 7.0,                                            // 1 回めと 2 回めのとび上がり（1.44 m・＋1.22 m）
    ACC: 36, DEC: 42, AIR: 19, AIRD: 5,                          // 速さの上がり方・下がり方（床・空中）
    COY: 0.13, BUF: 0.17,                                        // ふちを出てもとべる間・押したボタンを覚えている間
    RISE: 7.2, RISEH: 2.2, RISET: 0.30, RISEC: 3.0,              // 紅のかけ上がり：上への速さ（＋1.3 m）・そのあいだの横の速さ・長さ・そのあとの横の速さ
    SLIDE: 11, SLIDET: 0.42,                                     // 蒼のすべり：横の速さ・長さ（＋4.6 m）
    GD: 8.2, GDT: 0.24, GDC: 0.34,                               // 床のダッシュ：速さ・長さ・次までの間
    RAD: 0.26, TALL: 1.5, FOOT: 0.12, STEP: 0.36,                // 体の太さ・高さ・足もとの広さ・のぼれる段
    CLO: 0.10, CHI: 0.95, CT: 0.28,                              // よじのぼり：低い・高い・かかる時間
    VMAX: 15, VLONG: 34,                                         // 落ちる速さの上限（ふつう・長く落ちたとき）
    LOAD: 0.75,                                                  // 花火の筒：力をためる間
    BIG: 4.5, LONG: 12                                           // ひざをつく落ち方・「落ちた」と数える高さ
  };
  // 6 つの層。y = 始まりの高さ
  UP.ZONES = [
    { id: 'port', y: 0, name: '谷山の港', sub: '真昼の、海のにおい' },
    { id: 'stack', y: 45, name: '煙突と鉄塔', sub: '風が、下からふいてくる' },
    { id: 'town', y: 100, name: '空の町', sub: '市電が、空を走っている' },
    { id: 'cloud', y: 165, name: '雲の海', sub: 'ふわふわで、つめたくて、あまい' },
    { id: 'lamp', y: 230, name: '夕焼けの灯ろう', sub: 'のると、音が鳴る' },
    { id: 'star', y: 295, name: '星の階', sub: '体が、かるくなる' }
  ];
  UP.TOP = 360;
  UP.zoneAt = function (y) { for (var i = UP.ZONES.length - 1; i > 0; i--) if (y >= UP.ZONES[i].y - 0.01) return i; return 0; };
  // ---------- なぎ：町から色が消える・もどる ----------
  //   a = 色を奪う波（まん中と半径）、b = 色のもどった球 3 つ、k = 全体の強さ。世界の絵（up_view.js）と空の絵（up_sky.js）が使う
  UP.NAGI = 'uniform vec4 uNa, uNb[3]; uniform float uNk; vec3 nagi(vec3 c, vec3 p){ if (uNk < 0.004) return c; float d = length((p - uNa.xyz) * vec3(1.0, 0.7, 1.0)), g = 1.0 - smoothstep(uNa.w * 0.94 - 14.0, uNa.w, d), cd = g * (1.0 - g) * 4.0 * step(uNa.w, 5200.0), wm = 0.0; for (int i = 0; i < 3; i++) { float r = uNb[i].w; if (r < 0.5) continue; float e = length(p - uNb[i].xyz), s = smoothstep(r * 0.90 - 10.0, r, e); wm = max(wm, s * (1.0 - s) * 4.0 * g); g *= s; } g *= uNk; vec3 y = vec3(dot(c, vec3(0.2126, 0.7152, 0.0722))) * vec3(0.97, 0.99, 1.04); c = mix(c, y * 0.94, g * 0.93); c = mix(c, vec3(1.0, 0.97, 0.88), cd * uNk * 0.62); return c + vec3(1.0, 0.66, 0.24) * wm * uNk * (0.20 + 0.5 * dot(c, vec3(0.33))); }';
  UP.GREY = { k: 0, a: [0, 0, 0, 0], b: new Float32Array(12), set: function (gl, u) { gl.uniform1f(u.uNk, this.k); gl.uniform4fv(u.uNa, this.a); gl.uniform4fv(u['uNb[0]'] || u.uNb, this.b); } };
})(typeof window !== 'undefined' ? window : globalThis);
