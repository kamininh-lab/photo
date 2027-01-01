// 足場の部品：種類ごとの当たり。形（見た目）は up_shape.js。
//   item の y = 立つ面の高さ。col(o) = [{ t, x, z, hx, hz（または r）, y1（立つ面から見た上）, y0（下）, …}]。いちばん目が、立つ所
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI;
  function box(w, d, h, o) { return Object.assign({ t: 'box', hx: w / 2, hz: d / 2, y0: -h }, o || {}); }
  function cyl(r, h, o) { return Object.assign({ t: 'cyl', r: r, y0: -h }, o || {}); }
  function def(o, d) { for (var k in d) if (o[k] === undefined) o[k] = d[k]; return o; }
  // かわら屋根：手前と奥の坂 2 つ ＋ 下の部屋。いちばん高い所（むね）が y = 0
  function roof(w, d, rise, body, eave) { return [{ t: 'ramp', hx: w / 2, hz: d / 4, z: -d / 4, y1: 0, ra: -rise, rb: 0, y0: -rise - 0.25 }, { t: 'ramp', hx: w / 2, hz: d / 4, z: d / 4, y1: 0, ra: 0, rb: -rise, y0: -rise - 0.25 }, box(w - eave, d - eave, rise + body, { y1: -rise - 0.05, side: 1 })]; }

  UP.KIND = {
    // ---- 1 谷山の港 ----
    crate: { col: function (o) { def(o, { s: 1.6 }); return [box(o.s, o.s, o.s)]; } },
    pallet: { col: function (o) { def(o, { w: 1.7, d: 1.7, h: 0.16 }); return [box(o.w, o.d, o.h)]; } },
    cont: { col: function (o) { def(o, { d: 6.06, w: 2.44, h: 2.6 }); return [box(o.w, o.d, o.h)]; } },
    ware: { col: function (o) { def(o, { w: 9, d: 10, h: 8.4 }); return [box(o.w, o.d, o.h), box(0.5, 2.2, 0.1, { x: -2.2, z: 1.5, y1: 1.5, y0: 0, side: 1 })]; } },
    fork: { col: function () { return [box(1.7, 1.7, 0.16), box(1.3, 2.1, 1.7, { z: -1.98, y1: 0.55, side: 1 }), box(0.9, 0.16, 1.7, { z: -0.9, y1: 1.0, side: 1 })]; } },
    girder: { col: function (o) { def(o, { w: 1.3, d: 17, h: 1.1 }); return [box(o.w, o.d, o.h), box(1.3, 1.5, 0.1, { z: 0, y1: 1.15, y0: 0 })]; } },
    load: { col: function (o) { def(o, { w: 2.5, d: 2.5 }); return [box(o.w, o.d, 0.28)]; } },
    boat: { col: function () { return [box(2.3, 6.6, 1.3), box(1.5, 1.9, 0.3, { z: -1.7, y1: 1.7, y0: 0 }), box(1.3, 1.2, 1.1, { z: 3.7 })]; } },
    buoy: { col: function (o) { def(o, { r: 0.85 }); return [cyl(o.r, 0.8)]; } },
    drums: { col: function () { return [box(1.3, 1.3, 0.9)]; } },
    tire: { col: function () { return [cyl(0.72, 0.9)]; } },
    light: { col: function () { return [cyl(2.7, 0.35), cyl(1.35, 6, { y1: -0.1, side: 1 }), cyl(0.72, 0.1, { y1: 2.3, y0: 0, side: 1, noClimb: 1 })]; } },
    // ---- 2 煙突と鉄塔 ----
    pipe: { col: function (o) { def(o, { d: 5 }); return [box(0.72, o.d, 0.72)]; } },
    grate: { col: function (o) { def(o, { w: 2, d: 2 }); return [box(o.w, o.d, 0.14)]; } },
    belt: { col: function (o) { def(o, { w: 1.7, d: 6 }); return [box(o.w, o.d, 0.5)]; } },
    rust: { col: function (o) { def(o, { w: 1.7, d: 1.7 }); return [box(o.w, o.d, 0.12)]; } },
    plank: { col: function (o) { def(o, { w: 1.0, d: 2.3 }); return [box(o.w, o.d, 0.1)]; } },
    vent: { col: function (o) { def(o, { h: 1.3 }); return [box(2.4, 2.4, o.h)]; } },
    chim: { col: function (o) { def(o, { h: 36, r: 2.3 }); var L = [], n = 10, i, a; for (i = 0; i < n; i++) { a = (i + 0.5) / n * PI * 2; L.push(box(1.62, 0.55, 2.0, { x: Math.sin(a) * (o.r - 0.15), z: Math.cos(a) * (o.r - 0.15), yaw: a })); } L.push(cyl(o.r, o.h, { y1: -2.0, side: 1 })); return L; } },
    gall: { col: function (o) { def(o, { r: 3.25, w: 1.7, n: 10 }); var L = [], i, a, s = 2 * (o.r + o.w / 2) * Math.tan(PI / o.n); for (i = 0; i < o.n; i++) { a = (i + 0.5) / o.n * PI * 2; L.push(box(s, o.w, 0.14, { x: Math.sin(a) * o.r, z: Math.cos(a) * o.r, yaw: a })); } return L; } },
    tank: { col: function (o) { def(o, { r: 2.1, h: 3 }); return [cyl(o.r, o.h)]; } },
    // ---- 3 空の町 ----
    slab: { col: function (o) { def(o, { w: 3.4, d: 5 }); return [box(o.w, o.d, 0.5)]; } },
    tram: { col: function (o) { def(o, { d: 9 }); return [box(2.3, o.d, 3.1)]; } },
    house: { ext: function (o) { return [o.w / 2, o.d / 2]; }, col: function (o) { def(o, { w: 5, d: 4.6, rise: 1.15, h: 2.6 }); return roof(o.w, o.d, o.rise, o.h, 0.9); } },
    kura: { ext: function (o) { return [o.w / 2, o.d / 2]; }, col: function (o) { def(o, { w: 3.6, d: 4, rise: 0.75, h: 3 }); return roof(o.w, o.d, o.rise, o.h, 0.04); } },
    pole: { col: function (o) { def(o, { h: 7 }); return [box(0.55, 2.4, 0.2), cyl(0.16, o.h, { y1: -0.2, side: 1 })]; } },
    vend: { col: function () { return [box(1.15, 0.95, 1.9)]; } },
    booth: { col: function () { return [box(1.15, 1.15, 2.35)]; } },
    stop: { col: function () { return [box(1.9, 3.4, 0.16), box(0.14, 3.0, 2.3, { x: 0.8, y1: -0.16, side: 1 })]; } },
    sign: { col: function (o) { def(o, { d: 3 }); return [box(0.6, o.d, 1.15)]; } },
    cabin: { col: function () { return [box(1.75, 1.75, 2.05)]; } },
    stairs: { col: function (o) { def(o, { w: 2, d: 5, rise: 3 }); return [{ t: 'ramp', hx: o.w / 2, hz: o.d / 2, y1: 0, ra: 0, rb: o.rise, y0: -0.6 }]; } },
    station: { col: function () { return [box(3.6, 9, 1.0), box(0.2, 0.2, 0.1, { x: 1.2, z: -3, y1: 2.6, y0: 0, side: 1 }), box(0.2, 0.2, 0.1, { x: 1.2, z: 3, y1: 2.6, y0: 0, side: 1 }), box(2.4, 7.6, 0.1, { x: 0.8, y1: 2.8, y0: 2.6 })]; } },
    // ---- 4 雲の海 ----
    cloud: { col: function (o) { def(o, { r: 1.5 }); return [cyl(o.r, 0.7, { thru: true })]; } },
    karu: { col: function (o) { def(o, { w: 1.7, d: 2.6, h: 0.8 }); return [box(o.w, o.d, o.h)]; } },
    kuma: { col: function () { return [cyl(2.3, 1.3)]; } },
    daikon: { col: function (o) { def(o, { h: 4 }); return [cyl(1.6, o.h)]; } },
    mikan: { col: function () { return [cyl(0.95, 1.2)]; } },
    balloon: { col: function () { return [box(2.1, 2.1, 1.0)]; } },
    niji: { ext: function (o) { return [o.w / 2, o.d / 2]; }, col: function (o) { def(o, { d: 14, rise: 3.2, n: 10, w: 1.8 }); var L = [], i, s = o.d / o.n, H = function (u) { return o.arc * 4 * u * (1 - u) + o.rise * u; }; def(o, { arc: 1.6 }); for (i = 0; i < o.n; i++) { var a = H(i / o.n), b = H((i + 1) / o.n); L.push({ t: 'ramp', hx: o.w / 2, hz: s / 2, z: -o.d / 2 + s * (i + 0.5), y1: 0, ra: a, rb: b, y0: Math.min(a, b) - 0.3, thru: true }); } return L; } },
    // ---- 5 夕焼けの灯ろう ----
    chochin: { col: function (o) { def(o, { r: 0.85 }); return [cyl(o.r, 1.5, { thru: true })]; } },
    andon: { col: function (o) { def(o, { w: 1.4 }); return [box(o.w, o.w, 1.7)]; } },
    kasa: { col: function (o) { def(o, { r: 1.75 }); return [cyl(o.r, 0.25, { thru: true })]; } },
    kite: { col: function (o) { def(o, { w: 2.1, d: 2.6 }); return [box(o.w, o.d, 0.1, { thru: true })]; } },
    torii: { col: function (o) { def(o, { h: 5 }); return [box(6.2, 0.75, 0.55), box(4.6, 0.35, 0.3, { y1: -1.05, y0: -1.4, side: 1 }), cyl(0.22, o.h, { x: -1.75, y1: -0.5, side: 1 }), cyl(0.22, o.h, { x: 1.75, y1: -0.5, side: 1 })]; } },
    taiko: { col: function () { return [cyl(1.25, 1.5)]; } },
    toro: { col: function (o) { def(o, { h: 2.4 }); return [box(1.2, 1.2, 0.4), box(0.6, 0.6, o.h, { y1: -0.4, side: 1 })]; } },
    hiita: { col: function (o) { def(o, { w: 1.7 }); return [box(o.w, o.w, 0.12, { thru: true })]; } },
    yashiro: { col: function () { return [box(5, 6, 0.6), box(1.5, 1.9, 0.1, { x: -1.55, z: -0.2, y1: 1.7, y0: 0, side: 1, noClimb: 1 })]; } },
    // ---- 6 星の階 ----
    star: { col: function (o) { def(o, { r: 1.15 }); return [cyl(o.r, 0.3, { thru: true })]; } },
    line: { col: function (o) { def(o, { d: 5 }); return [box(0.62, o.d, 0.1, { thru: true })]; } },
    sat: { col: function () { return [box(1.6, 1.6, 1.8), box(3.3, 1.35, 0.1, { x: 2.75, y1: -0.7, y0: -0.8 }), box(3.3, 1.35, 0.1, { x: -2.75, y1: -0.7, y0: -0.8 })]; } },
    rocket: { col: function (o) { def(o, { d: 7 }); return [box(2.2, o.d, 2.2)]; } },
    stage: { col: function (o) { def(o, { h: 5.4, r: 1.7 }); return [cyl(o.r, o.h)]; } },
    rock: { col: function (o) { def(o, { r: 1.35 }); return [cyl(o.r, 1.1)]; } },
    island: { col: function () { return [cyl(6, 2.4), cyl(0.5, 0.1, { x: -3.2, z: -2.6, y1: 3, y0: 0, side: 1, noClimb: 1 })]; } },
    // ==== 分かれ道の足場（2026-12-25） ====
    // ---- 1 つり荷の道・漁船の道 ----
    bag: { col: function () { return [box(1.5, 1.5, 1.4)]; } },
    coil: { col: function () { return [cyl(1.1, 1.1)]; } },
    pipes: { col: function (o) { def(o, { d: 4.4 }); return [box(1.6, o.d, 0.9)]; } },
    flat: { col: function (o) { def(o, { d: 4.4 }); return [box(2.4, o.d, 0.4)]; } },
    arm: { col: function (o) { def(o, { d: 8 }); return [box(1.4, o.d, 0.45)]; } },
    hookb: { col: function () { return [cyl(0.8, 0.8)]; } },
    fune: { col: function (o) { def(o, { d: 5.2 }); return [box(1.8, o.d, 0.9)]; } },
    mihari: { col: function (o) { def(o, { h: 6 }); return [box(1.7, 1.7, 0.3), cyl(0.14, o.h, { y1: -0.3, side: 1, noClimb: 1 })]; } },
    ami: { col: function (o) { def(o, { w: 2.6 }); return [box(o.w, o.w, 0.2)]; } },
    ikada: { col: function (o) { def(o, { w: 2.6 }); return [box(o.w, o.w, 0.6)]; } },
    hako: { col: function (o) { def(o, { w: 1.5 }); return [box(o.w, o.w, 1.1)]; } },
    tairyo: { col: function (o) { def(o, { w: 2.0, d: 3.6 }); return [box(o.w, o.d, 0.12, { thru: true })]; } },
    pump: { col: function () { return [box(2.2, 2.2, 0.9)]; } },
    ukiwa: { col: function () { return [cyl(1.2, 0.5)]; } },
    // ---- 2 電線の道・歯車の道 ----
    den: { col: function (o) { def(o, { h: 9 }); return [box(1.5, 1.5, 0.3), cyl(0.17, o.h, { y1: -0.3, side: 1, noClimb: 1 })]; } },
    gaishi: { col: function () { return [cyl(0.85, 1.4)]; } },
    tekka: { col: function (o) { def(o, { d: 5 }); return [box(1.2, o.d, 0.7)]; } },
    su: { col: function () { return [cyl(1.7, 0.8)]; } },
    ant: { col: function (o) { def(o, { r: 1.5 }); return [cyl(o.r, 0.4)]; } },
    gond: { col: function (o) { def(o, { d: 3.2 }); return [box(1.9, o.d, 1.1)]; } },
    gear: { col: function (o) { def(o, { r: 2.1 }); return [cyl(o.r, 0.5)]; } },
    valve: { col: function () { return [box(2.1, 2.1, 0.9)]; } },
    piston: { col: function (o) { def(o, { r: 1.2 }); return [cyl(o.r, 2.2)]; } },
    boil: { col: function (o) { def(o, { r: 1.5 }); return [cyl(o.r, 2.6)]; } },
    // ---- 3 商店街の道・遊園地の道 ----
    odori: { col: function (o) { def(o, { w: 2.2, d: 2.2 }); return [box(o.w, o.d, 0.3)]; } },
    arcade: { col: function (o) { def(o, { d: 7 }); return [box(2.6, o.d, 0.5)]; } },
    futon: { col: function () { return [box(1.9, 2.3, 0.3)]; } },
    hodo: { col: function (o) { def(o, { d: 8 }); return [box(1.9, o.d, 0.6)]; } },
    yatai: { col: function () { return [box(2.1, 2.9, 0.35)]; } },
    post: { col: function () { return [cyl(0.6, 1.5)]; } },
    merry: { col: function (o) { def(o, { r: 3.3 }); return [cyl(o.r, 0.7), cyl(0.7, 0.1, { y1: 3.0, y0: 0, side: 1, noClimb: 1 })]; } },
    cup: { col: function () { return [cyl(1.25, 1.0)]; } },
    coaster: { col: function (o) { def(o, { d: 2.8 }); return [box(1.7, o.d, 0.7)]; } },
    swingb: { col: function (o) { def(o, { d: 5.6 }); return [box(1.9, o.d, 1.0)]; } },
    tramp: { col: function (o) { def(o, { r: 1.55 }); return [cyl(o.r, 0.35)]; } },
    kippu: { col: function () { return [box(1.7, 1.7, 2.3)]; } },
    fusen: { col: function () { return [cyl(1.3, 0.9, { thru: true })]; } },
    // ---- 4 シャボン玉の道・からいものつるの道 ----
    awa: { col: function (o) { def(o, { r: 1.3 }); return [cyl(o.r, 0.8, { thru: true })]; } },
    soap: { col: function () { return [box(1.6, 2.5, 0.8)]; } },
    ha: { col: function (o) { def(o, { r: 1.5 }); return [cyl(o.r, 0.12, { thru: true })]; } },
    hana: { col: function (o) { def(o, { r: 1.45 }); return [cyl(o.r, 0.3, { thru: true })]; } },
    maki: { col: function () { return [cyl(0.95, 0.9)]; } },
    miki: { col: function (o) { def(o, { h: 60, r: 0.8 }); return [cyl(o.r, o.h, { y1: -0.4, side: 1, noClimb: 1 })]; } },
    // ---- 5 折り鶴の道・花火の道 ----
    oriz: { col: function (o) { def(o, { w: 1.5, d: 2.6 }); return [box(o.w, o.d, 0.4, { thru: true })]; } },
    furin: { col: function () { return [cyl(0.95, 1.2, { thru: true })]; } },
    uchiwa: { col: function (o) { def(o, { r: 1.6 }); return [cyl(o.r, 0.12, { thru: true })]; } },
    kamif: { col: function () { return [cyl(1.15, 1.6)]; } },
    tsutsu: { col: function () { return [cyl(1.05, 2.4)]; } },
    yagura: { col: function (o) { def(o, { w: 3.2 }); return [box(o.w, o.w, 0.5)]; } },
    tama: { col: function () { return [cyl(1.0, 1.2)]; } },
    // ---- 6 紅と蒼の道・天の川の道 ----
    iro: { col: function (o) { def(o, { r: 1.35 }); return [cyl(o.r, 0.3, { thru: true })]; } },
    futa: { col: function (o) { def(o, { r: 1.7 }); return [cyl(o.r, 0.35, { thru: true })]; } },
    wakka: { col: function () { return [cyl(1.25, 1.0)]; } },
    hoki: { col: function () { return [box(1.7, 2.6, 0.7)]; } },
    // 線の乗り物の見た目（当たりなし）・立て札・道しるべの板
    sen: {}, fuda: {}, ita: { col: function (o) { def(o, { w: 0.9, d: 3 }); return [box(o.w, o.d, 0.12, { thru: true })]; } },
    // ---- 近道：龍の風だまり（のると、風が上へはこぶ） ----
    kaze: { col: function (o) { def(o, { r: 1.2 }); return [cyl(o.r, 0.26, { thru: true })]; } },
    // ---- 飾り（当たりなし） ----
    deco: {}, scaf: {}, wheel: {}, rail: {},
    // クレーンの脚・鉄塔：上れない柱
    crane: { col: function () { return [[-1.9, 8], [1.9, 8], [-1.9, -8], [1.9, -8]].map(function (p) { return box(0.55, 0.55, 19.2, { x: p[0], z: p[1], y1: 0, side: 1, noClimb: 1 }); }); } },
    pylon: { col: function (o) { def(o, { h: 43 }); return [box(2.4, 2.4, o.h, { y1: -0.3, side: 1, noClimb: 1 })]; } }
  };
})(typeof window !== 'undefined' ? window : globalThis);
