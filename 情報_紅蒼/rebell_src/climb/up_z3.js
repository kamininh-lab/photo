// 3 空の町（100〜165 m）と 4 雲の海（165〜230 m）
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, RAD = PI / 180; UP.Z = UP.Z || [];

  UP.Z[2] = function (C, W) {
    var a, i;
    C.go('vend', 1328, 9, 101.4);
    C.go('vend', 1346, 9.4, 103.0, { c: 1 });
    C.go('slab', 1373, 10, 104.2);
    C.go('stop', 1402, 10, 105.8);
    C.go('pole', 1423, 9.6, 107.3);
    var ca = C.go('pole', 1443, 9.4, 108.7);
    C.go('slab', 1468, 9.0, 109.9, { w: 3, d: 4, stop: 1 });
    // 市電：塔のまわりをまわる 2 両。屋根にのって運ばれる
    var R = 12.4, per = 36; W.rail = { y: 107.8, r: R };
    for (i = 0; i < 2; i++) (function (ph) { var it = W.put('tram', 0, 110.9, 0, 0, { d: 8, mv: function (t, q) { var g = (t / per + ph) * PI * 2; q.x = R * Math.sin(g); q.z = R * Math.cos(g); q.w = g + PI / 2; }, c: i }); if (!i) W.tram = it; W.trams = (W.trams || []).concat(it); })(i * 0.5);
    C.node(W.tram, 'm', { any: W.trams }); W.put('rail', 0, 107.8, 0, 0, { r: R });
    C.go('slab', 1640, 8.6, 111.0, { w: 3.4, d: 6, need: 'm', stop: 1 });
    C.go('house', 1674, 8.0, 113.2);
    C.go('house', 1706, 8.0, 115.2, { c: 1 });
    C.go('kura', 1736, 8.8, 117.2);
    C.go('sign', 1758, 9.6, 118.6);
    a = C.go('sign', 1779, 10, 120.0, { c: 1 }); C.mark('r', a, 0, 0.8);
    a = C.go('kura', 1806, 10, 124.8, { h: 5, need: 'r' }); C.cut(ca, 1461, 17.5, 3.7, a);
    C.go('booth', 1829, 10, 126.2);
    a = C.go('slab', 1848, 10, 126.4, { w: 3, d: 3.4 }); C.mark('s', a, 0, 0.6);
    C.go('slab', 1918, 10, 126.2, { w: 3, d: 4, need: 's' });
    C.go('slab', 1947, 8.6, 128.4, { w: 2.6, d: 2.6 });
    // 観覧車：塔のまん中で、たてにまわる
    var aw = 1965 * RAD, cy = 136.3, r = 11, wp = 44, cab = []; W.wheel = { a: aw, y: cy - 0.6, r: r, per: wp }; W.put('wheel', 0, cy - 0.6, 0, aw, { r: r, per: wp });
    for (i = 0; i < 8; i++) (function (ph) { cab.push(W.put('cabin', 0, cy, 0, aw, { c: i, mv: function (t, q) { var g = (t / wp + ph) * PI * 2, x = r * Math.sin(g); q.x = Math.sin(aw) * x; q.z = Math.cos(aw) * x; q.y = -r * Math.cos(g); } })); })(i / 8);
    W.cabins = cab; C.node(cab[0], 'm', { any: cab });
    C.go('slab', 2006, 5.2, 147.5, { w: 3.4, d: 3.2, need: 'm' });
    C.go('pole', 2039, 6.8, 149.0);
    C.go('sign', 2063, 8, 150.4, { c: 2 });
    C.go('house', 2095, 8.8, 153);
    C.go('stairs', 2128, 9.2, 153.6, { node: { ex: 1 } });
    C.go('tram', 2170, 9.4, 158.0, { c: 2 });
    C.go('booth', 2210, 9.4, 159.6);
    C.go('sign', 2229, 9.4, 161.2);
    C.go('slab', 2249, 9.2, 162.8, { w: 2.6, d: 2.2 });
    a = C.go('station', 2286, 9.4, 165); C.flag(a, '空の駅', -1.1, 0);
    a = C.pol('slab', 1706, 14.6, 118.2, { w: 2.4, d: 2.4 }); C.photo(a, '町', '私たちの町、おもちゃみたい。', 1706);
    C.lights(1500, 12.4, 112.2, 1620, 12.4, 112.2, 2); C.lights(1857, 10, 127.8, 1905, 10, 127.8, 3, 0.8); C.lights(1965, 11, 137.4, 1965, 11, 137.4, 1); C.lights(2114, 9.2, 154.6, 2142, 9.2, 157.4, 3);
  };

  UP.Z[3] = function (C, W) {
    var a, i, p;
    C.go('cloud', 2328, 9.6, 166.3, { r: 1.6, sink: 1.1 });
    C.go('cloud', 2348, 9.8, 167.7, { r: 1.5, sink: 1.1 });
    C.go('cloud', 2368, 10, 169.1, { r: 1.5, sink: 1.1 });
    C.go('cloud', 2388, 10, 169.6, { r: 1.5, bounce: 13 });
    C.go('karu', 2410, 10, 173.4, { need: 'b' });
    C.go('karu', 2430, 10, 174.8);
    C.go('karu', 2449, 10, 176.2, { tw: 0.5 });
    C.go('kuma', 2475, 10.4, 177.4, { slip: 1 });
    C.go('mikan', 2501, 10.2, 178.0, { bounce: 11.5 });
    C.go('mikan', 2520, 10, 181.0, { bounce: 11.5, need: 'b' });
    C.go('mikan', 2539, 10, 184.0, { bounce: 11.5, need: 'b' });
    C.go('karu', 2560, 10, 187.0, { need: 'b' });
    p = C.at(2560, 1); W.winds.push({ k: 'side', y0: 187.6, y1: 197, x: p[0], z: p[1], v: 3.4, per: 5.4, on: 1.9, ph: 0 });
    C.go('karu', 2582, 10, 188.3, { w: 1.6, d: 1.9 });
    C.go('karu', 2602, 9.8, 189.6, { w: 1.6, d: 1.9 });
    C.go('karu', 2622, 9.8, 190.9, { w: 1.6, d: 1.9 });
    C.go('cloud', 2643, 9.8, 192.2, { r: 1.4 });
    a = C.go('karu', 2664, 9.8, 193.6, { w: 1.8, d: 2.2 }); C.mark('r', a, 0, 0.4);
    C.go('daikon', 2688, 9.8, 197.8, { h: 4.6, need: 'r' });
    C.go('balloon', 2712, 10, 198.4, { lift: 14.6, sp: 3.6 });
    var cn = C.go('niji', 2776, 6.6, 213.6, { d: 14, rise: 3, arc: 1.8, need: 'm', node: { ex: 1 } });
    a = C.go('cloud', 2840, 9.8, 217.6, { r: 1.7 }); C.mark('s', a, 0, 0.5);
    C.go('cloud', 2915, 9.8, 217.3, { r: 1.9, need: 's' });
    C.go('cloud', 2938, 9.8, 217.8, { r: 1.5, bounce: 13 });
    C.go('karu', 2960, 9.8, 221.6, { need: 'b' });
    C.go('karu', 2980, 9.8, 223.0, { tw: 0.4 });
    C.go('cloud', 3000, 9.8, 224.4, { r: 1.5, sink: 1.1 });
    C.go('mikan', 3019, 9.8, 225.0, { bounce: 11.5 });
    C.go('karu', 3039, 9.8, 228.2, { need: 'b' });
    a = C.go('cloud', 3070, 10, 230, { r: 3.6, big: 1 }); C.flag(a, '雲の広場', 1.9, 0.6); C.cut(cn, 2722, 18.5, 3.7, a, { lz: -6.3 });
    a = C.pol('cloud', 2478, 15, 178.6, { r: 1.5 }); C.photo(a, '雲', '見て、雲が海みたい。', 2478);
    C.lights(2388, 10, 172, 2388, 10, 174.2, 2); C.lights(2510, 10.1, 181.6, 2549, 10, 187.4, 3); C.lights(2712, 10, 203, 2712, 10, 211, 2); C.lights(2745, 7.8, 216.4, 2806, 7.8, 218.4, 2, 0.6);
  };
})(typeof window !== 'undefined' ? window : globalThis);
