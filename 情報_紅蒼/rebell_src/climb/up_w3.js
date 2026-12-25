// 分かれ道（3 空の町・4 雲の海）。道の名前と中身は私の解釈
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI; UP.WAY = UP.WAY || [];
  UP.WAY.push(function (C, W) {
    var along = function (L, A, per, ph) { return function (e, C) { return C.swing(e.yaw * 180 / PI, L, A, per, ph); }; };
    // ==== 3-2 商店街の道：やさしくて、少し長い。団地の階段・歩道橋・アーケード ====
    C.way(2, 1, { name: '商店街の道', sub: '階段と歩道橋で、ゆっくり上る', star: 1, dir: -1, k: 1, r: 18.5, w1: 0.17, list: [
      ['odori', {}, { g: 1.6, up: 1.1 }],
      ['stairs', { dan: 1 }, { g: 0.12, up: 0.05, node: { ex: 1 } }],
      ['odori', {}, { g: 0.12, up: 3.0 }],
      ['stairs', { dan: 1 }, { g: 0.12, up: 0.05, node: { ex: 1 } }],
      ['odori', { c: 1 }, { g: 0.12, up: 3.0, lt: 1 }],
      ['futon', { bounce: 12 }, { g: 1.6, up: 0.9 }],
      ['hodo', { d: 7 }, { g: 1.7, up: 3.5, need: 'b' }],
      ['post', {}, { g: 1.7 }],
      ['yatai', {}, { g: 1.7 }],
      ['arcade', {}, { g: 1.7, lt: 1 }],
      ['vend', {}, { g: 1.7 }],
      ['odori', { ele: 1, lift: 12, sp: 4 }, { g: 1.6, up: 0.9, lz: [[4], [8]] }],
      ['hodo', { d: 6 }, { g: 1.6, up: 12.2, need: 'm', ph: { name: '商店街', cap: '夕ごはんのにおいが、しそうだね。', dr: 4.6, up: 0.7, look: 234 } }],
      ['yatai', { c: 2 }, { g: 1.7 }],
      ['futon', { bounce: 12, c: 1 }, { g: 1.6, up: 0.9 }],
      ['yatai', { c: 1 }, { g: 1.7, up: 3.5, need: 'b', lt: 1, hop: 1 }],
      ['stairs', { dan: 1 }, { g: 1.5, up: 0.8, node: { ex: 1 } }],
      ['arcade', { c: 1 }, { g: 0.15, up: 3.05 }],
      ['sign', { c: 1 }, { g: 1.7 }],
      ['odori', { ele: 1, lift: 12, sp: 4 }, { g: 1.6, up: 0.9, lz: [[5]] }],
      ['house', { w: 4.4, d: 4.2, c: 1 }, { g: 1.6, up: 12.2, need: 'm' }],
      ['vend', { c: 1 }, { g: 1.7 }],
      ['futon', { bounce: 12 }, { g: 1.6, up: 0.9 }],
      ['hodo', { d: 6 }, { g: 1.7, up: 3.5, need: 'b' }],
      ['yatai', { c: 2 }, { g: 1.7 }],
      ['stairs', { dan: 1 }, { g: 1.5, up: 0.8, node: { ex: 1 } }],
      ['odori', {}, { g: 0.12, up: 3.0 }],
      ['booth', {}, { g: 1.7 }]
    ] });
    // ==== 3-3 遊園地の道：回転台・コーヒーカップ・コースター ====
    C.way(2, 2, { name: '遊園地の道', sub: 'まわって、ゆれて、かけ上がる', star: 2, dir: 1, r: 22.5, w: 0.07, w1: 0.12, list: [
      ['fusen', {}, { g: 2.0 }],
      ['kippu', {}, { g: 2.0 }],
      ['merry', { mv: C.spin(0.42) }, { g: 1.9 }],
      ['cup', { c: 0, mv: C.orbit(2.3, 8, 0, 1.6) }, { g: 1.8, half: 3.3, any: function (it, e) { return [it, W.put('cup', e.x, e.y, e.z, e.yaw, { c: 1, mv: C.orbit(2.3, 8, 1 / 3, 1.6) }), W.put('cup', e.x, e.y, e.z, e.yaw, { c: 2, mv: C.orbit(2.3, 8, 2 / 3, 1.6) })]; }, lz: [[2.2]] }],
      ['tramp', { bounce: 13 }, { g: 1.8, up: 0.9 }],
      ['kippu', { c: 1 }, { g: 1.8, up: 4.0, need: 'b', lt: 1, hop: 1 }],
      ['coaster', { v: 8.5 }, { g: 1.6, up: 0.8, car: { len: 8, up: 15, turn: 1, r: 4 } }],
      ['odori', { c: 1 }, { g: 1.6, up: 15.2, need: 'm' }],
      ['swingb', { mv: function (t, q) { } }, { g: 2.5, mv: along(8, 0.16, 5.6), ph: { name: '遊園地', cap: 'もう一回のりたい！　もう一回！', dr: 4.8, up: 0.9, look: 165 } }],
      ['tramp', { bounce: 13, c: 1 }, { g: 2.5, up: 0.9 }],
      ['fusen', { c: 1 }, { g: 1.8, up: 4.0, need: 'b' }],
      ['balloon', { lift: 10, sp: 3.6, c: 1 }, { g: 1.9, up: 1.0, lz: [[4], [7.5]] }],
      ['kippu', {}, { g: 1.9, up: 10.2, need: 'm' }],
      ['merry', { r: 2.5, mv: C.spin(-0.6), c: 1 }, { g: 2.0 }],
      ['coaster', { v: 8.5, c: 1 }, { g: 1.7, up: 0.8, car: { len: 8, up: 13, turn: 1, r: 4 } }],
      ['odori', { c: 1 }, { g: 1.6, up: 13.2, need: 'm' }],
      ['tramp', { bounce: 13 }, { g: 1.9, up: 0.9 }],
      ['kippu', { c: 1 }, { g: 1.8, up: 4.0, need: 'b' }]
    ] });
    // ==== 4-2 シャボン玉の道：のると上がって、われる。風のトンネル ====
    C.way(3, 1, { name: 'シャボン玉の道', sub: 'われる前に、つぎの玉へ', star: 2, dir: 1, k: 1, r: 17.5, w: 0.05, list: [
      ['cloud', { r: 1.3 }, { g: 2.0 }],
      ['soap', { slip: 1 }, { g: 2.0 }],
      ['awa', { bubble: 6.4, sp: 2.6 }, { g: 1.9, up: 0.9, lz: [[4]] }],
      ['awa', { bubble: 6.4, sp: 2.6, c: 1 }, { g: 1.9, up: 5.2, need: 'm' }],
      ['cloud', { r: 1.4 }, { g: 1.9, up: 5.4, need: 'm' }],
      ['cloud', { r: 1.6 }, { ride: { k: 'flow', len: 15, curve: 1, skin: 'wind', f: function (v) { return 1.1 * Math.sin(v * PI * 3) * Math.sin(v * PI); } }, up: 7, lt: 3 }],
      ['awa', { bubble: 6.4, sp: 2.6, c: 2 }, { g: 1.9, up: 0.9, lz: [[4]] }],
      ['awa', { bubble: 6.4, sp: 2.6 }, { g: 1.9, up: 5.2, need: 'm' }],
      ['soap', { slip: 1, c: 1 }, { g: 1.9, up: 5.4, need: 'm' }],
      ['cloud', { r: 1.5, bounce: 13 }, { g: 1.9, up: 0.9 }],
      ['awa', { bubble: 6.4, sp: 2.6, c: 1 }, { g: 1.8, up: 4.1, need: 'b' }],
      ['cloud', { r: 1.5 }, { g: 1.9, up: 5.4, need: 'm', mk: 's', ph: { name: 'シャボン玉', cap: '玉の中に、さかさまの私たち。', dr: 4.4, up: 0.5, look: 168, k: 'cloud', o: { r: 1.4 } } }],
      ['cloud', { r: 1.9 }, { g: 6.4, up: 0.1, need: 's', lt: 1, hop: 0.5 }],
      ['soap', { slip: 1, c: 2 }, { ride: { k: 'flow', len: 14, curve: 1, skin: 'wind', f: function (v) { return 1.1 * Math.sin(v * PI * 3) * Math.sin(v * PI); } }, up: 7, lt: 2 }],
      ['awa', { bubble: 6.4, sp: 2.6 }, { g: 1.9, up: 0.9 }],
      ['awa', { bubble: 6.4, sp: 2.6, c: 2 }, { g: 1.9, up: 5.2, need: 'm' }],
      ['cloud', { r: 1.4 }, { g: 1.9, up: 5.4, need: 'm' }],
      ['soap', { slip: 1 }, { g: 1.9 }],
      ['cloud', { r: 1.3 }, { g: 1.9 }]
    ] });
    // ==== 4-3 からいものつるの道：まん中の、大きなつるを、ぐるぐると ====
    W.put('miki', 0, 227, 0, 0, { h: 63, r: 0.8 });
    C.way(3, 2, { name: 'からいものつるの道', sub: '葉っぱの階段を、ぐるぐると', star: 1, dir: -1, k: 4, r: 4.7, w: 0.03, w1: 0.03, list: [
      ['ha', { sink: 0.35 }, { g: 1.6 }],
      ['ha', { sink: 0.35, c: 1 }, { g: 1.6 }],
      ['karu', { w: 1.8, d: 2.6 }, { g: 1.6 }],
      ['maki', { bounce: 12 }, { g: 1.5, up: 0.9 }],
      ['ha', { r: 1.6 }, { g: 1.6, up: 3.5, need: 'b' }],
      ['hana', { blink: [4.8, 3.6, 0] }, { g: 1.6 }],
      ['hana', { blink: [4.8, 3.6, 2.4], c: 1 }, { g: 1.6 }],
      ['karu', { w: 1.8, d: 2.6 }, { g: 1.6 }],
      ['ha', { r: 1.6 }, { ride: { k: 'zip', len: 10, curve: 1, skin: 'vine', sag: 0.5 }, up: 7, lt: 2 }],
      ['ha', { lift: 11, sp: 3.8, c: 1, r: 1.6 }, { g: 1.6, up: 0.9, lz: [[4], [8]] }],
      ['karu', { w: 1.8, d: 2.6 }, { g: 1.6, up: 11.1, need: 'm' }],
      ['maki', { bounce: 12, c: 1 }, { g: 1.5, up: 0.9 }],
      ['ha', { r: 1.6, c: 1 }, { g: 1.6, up: 3.5, need: 'b', ph: { name: 'つるの上', cap: 'この葉っぱ、日がさになりそう。', dr: 3.4, up: 0.8, look: 135, k: 'ha', o: { r: 1.5 } } }],
      ['hana', { blink: [4.8, 3.6, 0], c: 2 }, { g: 1.6 }],
      ['ha', { sink: 0.35 }, { g: 1.6 }],
      ['karu', { w: 1.8, d: 2.6 }, { ride: { k: 'zip', len: 10, curve: 1, skin: 'vine', sag: 0.5 }, up: 7, lt: 1 }],
      ['ha', { sink: 0.35, c: 1 }, { g: 1.6 }],
      ['hana', { blink: [4.8, 3.6, 2.4], c: 1 }, { g: 1.6 }],
      ['maki', { bounce: 12 }, { g: 1.5, up: 0.9 }],
      ['karu', { w: 1.8, d: 2.6 }, { g: 1.6, up: 3.5, need: 'b' }],
      ['ha', { lift: 11, sp: 3.8, r: 1.6 }, { g: 1.6, up: 0.9, lz: [[5]] }],
      ['karu', { w: 1.8, d: 2.6 }, { g: 1.6, up: 11.1, need: 'm' }],
      ['ha', { sink: 0.35 }, { g: 1.6 }],
      ['ha', { sink: 0.35, c: 1 }, { g: 1.6 }]
    ] });
  });
})(typeof window !== 'undefined' ? window : globalThis);
