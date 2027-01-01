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
})(typeof window !== 'undefined' ? window : globalThis);
