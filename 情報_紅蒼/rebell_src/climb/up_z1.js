// 1 谷山の港（0〜45 m）と 2 煙突と鉄塔（45〜100 m）
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI; UP.Z = UP.Z || [];

  UP.Z[0] = function (C, W) {
    var a;
    C.go('pallet', 0, 13.6, 0.8, { w: 2.4, d: 2.4, h: 0.8 });
    C.go('crate', 12, 11.8, 1.6);
    C.go('cont', 34, 12, 2.6, { c: 'R' });
    C.go('cont', 64, 12, 5.2, { h: 5.2, c: 'B' });
    C.go('fork', 88, 11.5, 6.6, { out: 1 });
    C.go('ware', 125, 13, 8.4);
    C.go('crate', 141, 12, 9.8, { s: 1.4 });
    C.go('pallet', 159, 11.2, 11.1);
    C.go('crate', 178, 11, 12.6);
    C.go('load', 199, 11, 13.4, { mv: C.updown(6.4, 9), need: 'm' });
    C.to('girder', 0, 20.4, 0, 0, {}); W.put('crane', 0, 19.2, 0, 0, {});
    C.go('cont', 388, 11, 21.8, { c: 'W' });
    a = C.go('crate', 417, 11, 23.3); C.mark('r', a, 0, 0);
    var ca = C.go('cont', 440, 11, 27.3, { h: 5.2, c: 'R', need: 'r' });
    C.go('boat', 478, 11.6, 28.6);
    C.go('buoy', 508, 11, 30.0, { mv: C.bob(0.18, 3.4) });
    C.go('buoy', 525, 12.4, 31.5, { mv: C.bob(0.18, 3.4, 0.33), c: 1 });
    C.go('buoy', 541, 11, 33.0, { mv: C.bob(0.18, 3.4, 0.66) });
    a = C.go('pallet', 559, 11, 34.2, { w: 2.4, d: 3 }); C.mark('s', a, 0, 0.5);
    C.go('cont', 630.5, 11, 34.0, { c: 'B', need: 's' });
    C.go('crate', 654, 11, 35.5);
    C.go('cont', 683, 11, 36.9, { c: 'G', mv: C.sway(683, 2.6, 8), hang: 1 });
    C.go('crate', 712, 11, 38.4);
    C.go('tire', 727, 10.4, 39.0, { bounce: 10.4 });
    a = C.go('pallet', 741, 12.6, 42.0, { w: 2, d: 2, need: 'b' }); C.cut(ca, 398, 17.5, 3.7, a, { lz: -1.9 });
    a = C.go('light', 768, 9, 45); C.flag(a, '港の灯台', 1.5, 0.6);
    // 写真：つりばしのような大きなクレーンのはし。後ろに桜島
    a = C.pol('pallet', 372, 13.6, 22.6, { w: 2, d: 2 }); C.photo(a, '港', '港の上のクレーン。こんなに高い！', 48);
    C.lights(3, 14.5, 2.4, 40, 12, 4.0, 2, 0.6); C.lights(118, 12, 9.4, 134, 13, 9.4, 2); C.lights(192, 8.2, 21.4, 340, 4, 21.4, 2); C.lights(566, 11, 35.6, 612, 11, 35.6, 3, 0.8);
  };

  UP.Z[1] = function (C, W) {
    var a, i, cb;
    C.go('pipe', 802, 9.5, 46.2);
    C.go('pipe', 824, 9.5, 47.6, { d: 4, out: 1 });
    C.go('grate', 843, 9.6, 49.0);
    C.go('belt', 876, 10, 50.2, { belt: [0, 2.0] });
    C.go('belt', 918, 10, 51.5, { belt: [0, -2.2] });
    C.go('grate', 947, 9.8, 52.9);
    for (i = 0; i < 4; i++) C.go('rust', 966 + i * 19, 9.8, 54.1 + i * 1.2, { crumble: 0.95 });
    for (i = 0; i < 4; i++) { a = C.at(1048, 9.4); var t = 1048 * PI / 180 + PI / 2, s = i % 2 ? 1.35 : -1.35; var pl = C.to('plank', a[0] + Math.sin(t) * s, 59.2 + i * 2, a[1] + Math.cos(t) * s, t, { w: 1.7, d: 2.0 }); if (i === 1) cb = pl; }
    a = C.at(1048, 9.4); W.put('scaf', a[0], 58, a[1], 1048 * PI / 180 + PI / 2, {});
    C.go('grate', 1071, 9.2, 66.4);
    a = C.go('vent', 1090, 9, 67.0, { node: { vent: 1 } }); W.winds.push({ k: 'up', x: a.x, z: a.z, r: 1.25, y0: 67.0, y1: 79.4, v: 7 });
    C.go('grate', 1111, 8.6, 78.8, { need: 'u' });
    a = C.go('pipe', 1137, 8.6, 80.0); C.mark('r', a, 0, 1.2);
    C.go('tank', 1174, 9, 84.0, { need: 'r' });
    a = C.pol('grate', 1120, 13.5, 82.0, {}); C.cut(cb, 1092, 15.5, 3.7, a); C.mark('s', a, 0, 0);
    C.to('gall', 0, 85.4, 0, 0, { node: { ring: 3.25 } });
    a = C.to('chim', 0, 88, 0, 0, { need: 'j', node: { ring: 2.15 } }); W.winds.push({ k: 'up', x: 0, z: 0, r: 1.85, y0: 86, y1: 100.6, v: 7.4 });
    C.go('grate', 1236, 4.6, 98.4, { need: 'u' });
    C.go('grate', 1264, 6.8, 99.2);
    a = C.go('grate', 1300, 8, 100, { w: 4.4, d: 4.4 }); C.flag(a, '鉄塔のてっぺん', 1.6, 0.4);
    C.pol('pylon', 1300, 8, 100, {});
    a = C.pol('grate', 1052, 13.4, 65.2, { w: 2, d: 2 }); C.photo(a, '煙突', '煙突よりも、もう少しで上だね。', 1052);
    C.lights(868, 10, 51.4, 884, 10, 51.4, 2); C.lights(966, 9.8, 55.3, 1023, 9.8, 58.9, 3); C.lights(1090, 9, 70, 1090, 9, 77, 3); C.lights(20, 3.25, 86.4, 140, 3.25, 86.4, 1);
  };
})(typeof window !== 'undefined' ? window : globalThis);
