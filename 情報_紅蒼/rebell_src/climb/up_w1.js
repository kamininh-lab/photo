// 分かれ道（1 谷山の港・2 煙突と鉄塔）。2026-12-25 の言葉「一本道ではなく、複数の通路で登れるよう、よりバラエティー豊かに」。道の名前と中身は私の解釈
//   いままでの道は「本道」（up_z1.js・up_z3.js・up_z5.js）。書き方は up_course.js の C.way
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI; UP.WAY = UP.WAY || [];
  // 本道の名前（層ごと）
  UP.LANE0 = [{ name: 'コンテナの道', sub: '箱から箱へ、いつもの上り方', star: 2 }, { name: '配管の道', sub: '管とベルトをわたって、煙突の中へ', star: 2 }, { name: '市電の道', sub: '屋根をつたって、観覧車へ', star: 2 }, { name: 'おいしい雲の道', sub: '雲といもと、みかんの階段', star: 2 }, { name: '灯ろうの道', sub: 'のると鳴る、灯ろうの階段', star: 2 }, { name: '星座の道', sub: '星と星を、むすんでわたる', star: 2 }];

  UP.WAY.push(function (C, W) {
    var along = function (L, A, per, ph) { return function (e, C) { return C.swing(e.yaw * 180 / PI, L, A, per, ph); }; }, bob = function (h, per, ph) { return function (e, C) { return C.bob(h, per, ph); }; };
    // ==== 1-2 つり荷の道：ふりこ・まわる荷台・巻き上げ・ワイヤー ====
    C.way(0, 1, { name: 'つり荷の道', sub: 'ゆれる荷物と、長いワイヤー', star: 2, dir: 1, k: 1, r: 17, w1: 0.03, list: [
      ['pallet', { w: 2, d: 2, h: 0.9 }, { g: 1.7, up: 0.9 }],
      ['pipes', {}, { g: 1.9, up: 1.0, lt: 1 }],
      ['bag', {}, { g: 2.1 }],
      ['load', { w: 2.3, d: 2.3 }, { g: 2.3, mv: along(7, 0.24, 5.2) }],
      ['coil', {}, { g: 2.2 }],
      ['load', { lift: 8.4, sp: 3.6 }, { g: 1.9, up: 1.0, lz: [[4], [7]] }],
      ['flat', {}, { g: 1.9, up: 8.5, need: 'm' }],
      ['bag', { c: 1 }, { g: 2.2 }],
      ['arm', { d: 8, mv: C.spin(0.42) }, { g: 1.6, half: 3.4 }],
      ['coil', { c: 1 }, { g: 1.8 }],
      ['load', { w: 2.4, d: 2.4 }, { g: 2.0, up: 1.0, mv: function (e, C) { return C.updown(8.0, 9.4, 0.4); } }],
      ['cont', { c: 'Y' }, { g: 2.0, up: 8.1, need: 'm' }],
      ['flat', { c: 1 }, { ride: { k: 'zip', len: 17, sag: 0.8, skin: 'wire' }, up: -2.4, lt: 3 }],
      ['crate', {}, { g: 2.2 }],
      ['bag', { c: 2 }, { g: 2.2, mk: 'r', ph: { name: '港のワイヤー', cap: 'つり荷の上は、特等席だね。', dr: 4.4, up: 0.9, look: 135 } }],
      ['cont', { c: 'G' }, { g: 1.9, up: 3.9, need: 'r' }],
      ['load', { w: 2.3, d: 2.3 }, { g: 2.4, mv: along(8, 0.22, 5.6, 0.3) }],
      ['hookb', {}, { g: 2.4 }],
      ['load', { lift: 7.0, sp: 3.6 }, { g: 1.9, up: 1.0, lz: [[4.4]] }],
      ['pallet', { w: 2, d: 2 }, { g: 1.9, up: 7.1, need: 'm' }]
    ] });
    // ==== 1-3 漁船の道：やさしくて、のんびり。はねる網と、放水の水柱 ====
    C.way(0, 2, { name: '漁船の道', sub: 'のんびり、海の仲間たちと', star: 1, dir: -1, r: 20.5, list: [
      ['hako', {}, { g: 1.5, up: 1.0 }],
      ['fune', {}, { g: 1.6, lt: 1 }],
      ['ukiwa', { mv: C.bob(0.10, 3.0) }, { g: 1.7 }],
      ['ikada', { mv: C.bob(0.12, 3.6) }, { g: 1.6 }],
      ['mihari', {}, { g: 1.7 }],
      ['boat', {}, { g: 1.6, tw: PI / 2 }],
      ['ami', { bounce: 12 }, { g: 1.6, up: 0.9 }],
      ['mihari', { h: 5 }, { g: 1.7, up: 3.5, need: 'b', lt: 1, hop: 1.0 }],
      ['tairyo', {}, { g: 1.6 }],
      ['fune', { c: 1 }, { g: 1.6, ph: { name: '海の上', cap: '船が、空をおよいでるみたい。', dr: 4.0, up: 0.8, look: 60 } }],
      ['pump', { geyser: 1 }, { g: 1.6, up: 0.9, wind: { r: 1.3, y0: 0.05, h: 9.2, v: 7.4, per: 4.4, on: 2.3, skin: 'water' }, lz: [[4], [7]] }],
      ['ikada', { mv: C.bob(0.12, 3.6, 0.4) }, { g: 1.4, up: 8.0, need: 'u' }],
      ['hako', { c: 1 }, { g: 1.7 }],
      ['fune', { c: 2 }, { g: 1.6 }],
      ['tairyo', { c: 2 }, { g: 1.6 }],
      ['ukiwa', { c: 1, mv: C.bob(0.10, 3.0, 0.5) }, { g: 1.7 }],
      ['ami', { bounce: 12 }, { g: 1.6, up: 0.9 }],
      ['mihari', { h: 5 }, { g: 1.7, up: 3.5, need: 'b', lt: 1, hop: 1.0 }],
      ['tairyo', { c: 1 }, { g: 1.6 }],
      ['fune', { c: 2 }, { g: 1.8, mv: function (e, C) { return C.sway(e.yaw * 180 / PI, 1.2, 6, 0, 1); } }],
      ['pump', { geyser: 1 }, { g: 1.7, up: 0.9, wind: { r: 1.3, y0: 0.05, h: 9.2, v: 7.4, per: 4.4, on: 2.3, ph: 2, skin: 'water' }, lz: [[5]] }],
      ['ikada', { mv: C.bob(0.12, 3.6) }, { g: 1.4, up: 8.0, need: 'u' }],
      ['hako', { c: 2 }, { g: 1.7 }]
    ] });
    // ==== 2-2 電線の道：龍の風が、電線の上をおしてくれる ====
    C.way(1, 1, { name: '電線の道', sub: '電線につかまって、風で上る', star: 2, dir: -1, k: 1, r: 18.5, w: 0.07, list: [
      ['den', { h: 1.6 }, { g: 1.9 }],
      ['gaishi', {}, { g: 2.1 }],
      ['tekka', {}, { g: 2.0 }],
      ['den', { c: 1 }, { g: 2.1 }],
      ['su', {}, { ride: { k: 'zip', len: 21, sag: 1.6, skin: 'cable' }, up: 6.2, lt: 3 }],
      ['gaishi', {}, { g: 2.1 }],
      ['ant', {}, { g: 2.1 }],
      ['gaishi', { c: 1 }, { g: 2.1, mk: 'r' }],
      ['tekka', {}, { g: 1.9, up: 3.9, need: 'r' }],
      ['gond', { lift: 9.6, sp: 3.6 }, { g: 1.8, up: 1.0, lz: [[4], [7]] }],
      ['den', {}, { g: 1.8, up: 9.8, need: 'm' }],
      ['su', { c: 1 }, { ride: { k: 'zip', len: 21, sag: 1.6, skin: 'cable' }, up: 6.0, lt: 3, ph: { name: '鳥の目', cap: '鳥って、いつもこの景色なんだ。', dr: 4.4, up: 0.6, look: 249 } }],
      ['ant', {}, { g: 2.1 }],
      ['gaishi', {}, { g: 2.1 }],
      ['tekka', {}, { g: 2.1, mv: function (e, C) { return C.sway(e.yaw * 180 / PI, 1.4, 6.4, 0, 1); } }],
      ['den', { c: 1 }, { g: 2.0 }],
      ['tekka', {}, { ride: { k: 'zip', len: 19, sag: 1.4, skin: 'cable' }, up: 5.6, lt: 2 }],
      ['gaishi', { c: 1 }, { g: 2.1, mk: 's', mz: 0.2 }],
      ['ant', { r: 1.9 }, { g: 6.6, up: 0.2, need: 's', lt: 1, hop: 0.5 }],
      ['den', {}, { g: 2.1 }],
      ['gaishi', {}, { g: 2.1 }],
      ['su', {}, { g: 2.0 }]
    ] });
    // ==== 2-3 歯車の道：煙突のまわりを、機械の上で ====
    C.way(1, 2, { name: '歯車の道', sub: '蒸気とピストン。間合いが勝負', star: 3, dir: -1, k: 2, r: 6.3, w: 0.05, w1: 0.05, list: [
      ['gear', { r: 1.6, mv: C.spin(0.5) }, { g: 1.9 }],
      ['piston', { mv: C.piston(5.2, 4.6) }, { g: 2.0, up: 0.9 }],
      ['boil', {}, { g: 2.0, up: 5.4, need: 'm' }],
      ['gear', { r: 1.9, c: 1, mv: C.spin(-0.55) }, { g: 2.2 }],
      ['valve', { geyser: 1 }, { g: 2.1, up: 1.0, wind: { r: 1.25, y0: 0.05, h: 8.8, v: 7.6, per: 4.0, on: 1.9, skin: 'steam' }, lz: [[4], [7]] }],
      ['grate', { w: 1.8, d: 1.8 }, { g: 1.5, up: 7.6, need: 'u' }],
      ['gear', { r: 1.7, mv: C.spin(0.6) }, { ride: { k: 'flow', len: 9, curve: 1, skin: 'glass' }, up: 6.4, lt: 2 }],
      ['piston', { mv: C.piston(5.2, 4.4, 0.3) }, { g: 2.0, up: 0.9 }],
      ['gear', { r: 1.3, c: 1 }, { g: 2.0, up: 5.4, need: 'm' }],
      ['gear', { r: 1.9, mv: C.spin(0.7) }, { g: 2.4 }],
      ['gear', { r: 1.1, c: 1, mv: C.spin(-0.8) }, { g: 2.3, dr: -1.0 }],
      ['valve', { geyser: 1 }, { g: 2.1, up: 1.0, wind: { r: 1.25, y0: 0.05, h: 8.8, v: 7.6, per: 4.0, on: 1.8, ph: 1.5, skin: 'steam' }, lz: [[5]] }],
      ['grate', { w: 1.7, d: 1.7 }, { g: 1.5, up: 7.6, need: 'u', ph: { name: '歯車のすきま', cap: '煙突って、大きな時計みたい。', dr: 3.2, up: 0.9, look: 306, o: { w: 1.9, d: 1.9 } } }],
      ['boil', { r: 1.3 }, { ride: { k: 'flow', len: 8, curve: 1, skin: 'glass' }, up: 5.0, lt: 1 }],
      ['gear', { r: 1.6, mv: C.spin(0.7) }, { g: 2.3 }],
      ['piston', { mv: C.piston(5.2, 4.4, 0.6) }, { g: 2.1, up: 0.9 }],
      ['gear', { r: 1.4, c: 1, mv: C.spin(-0.6) }, { g: 2.0, up: 5.4, need: 'm' }]
    ] });
  });
})(typeof window !== 'undefined' ? window : globalThis);
