// 分かれ道（5 夕焼けの灯ろう・6 星の階）。道の名前と中身は私の解釈
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI; UP.WAY = UP.WAY || [];
  UP.WAY.push(function (C, W) {
    // ==== 5-2 折り鶴の道：飛んでいる折り鶴の背にのる・風鈴・うちわの風 ====
    C.way(4, 1, { name: '折り鶴の道', sub: '折り鶴の背にのって、空をわたる', star: 2, dir: -1, k: 1, r: 17.5, w: 0.06, list: [
      ['furin', { note: 0 }, { g: 2.0, dr: 3.4, up: 1.9 }],
      ['furin', { note: 2, c: 1 }, { g: 2.1 }],
      ['uchiwa', {}, { g: 2.0 }],
      ['kamif', { bounce: 12.5 }, { g: 1.9, up: 0.9 }],
      ['uchiwa', { c: 1 }, { g: 1.8, up: 3.8, need: 'b' }],
      ['oriz', { c: 0 }, { g: 1.9, loop: { len: 11, up: 5, v: 3.0 }, lz: [[2.4]] }],
      ['furin', { note: 4 }, { g: 1.9, up: 6.0, need: 'm' }],
      ['furin', { note: 5, c: 2 }, { g: 2.1 }],
      ['oriz', { c: 1 }, { g: 2.1, mv: function (t, q) { q.y = 0.16 * Math.sin(t * 1.4); } }],
      ['uchiwa', { c: 2 }, { g: 2.0, mk: 'r', ph: { name: '折り鶴', cap: 'せなかにのせてくれて、ありがとう。', dr: 4.4, up: 0.7, look: 150, k: 'uchiwa', o: { r: 1.5 } } }],
      ['andon', { w: 1.6 }, { g: 1.9, up: 3.9, need: 'r' }],
      ['oriz', { c: 1 }, { g: 2.0, loop: { len: 11, up: 5, v: 3.0 } }],
      ['uchiwa', { r: 2.0 }, { g: 1.8, up: 5.8, need: 'm' }],
      ['uchiwa', { open: 1, r: 1.7, c: 1 }, { g: 2.0, up: 1.0, node: { vent: 1 }, wind: { r: 1.35, y0: 0.1, h: 10.6, v: 7 }, lz: [[4], [8]] }],
      ['furin', { note: 7 }, { g: 1.7, up: 9.6, need: 'u' }],
      ['furin', { note: 9, c: 1 }, { g: 2.1 }],
      ['oriz', { c: 2 }, { g: 2.1, mv: function (t, q) { q.y = 0.16 * Math.sin(t * 1.4 + 2); } }],
      ['uchiwa', {}, { g: 2.0, mk: 's' }],
      ['uchiwa', { r: 1.9, c: 2 }, { g: 6.5, up: 0.1, need: 's', lt: 1, hop: 0.5 }],
      ['kamif', { bounce: 12.5, c: 1 }, { g: 1.9, up: 0.9 }],
      ['uchiwa', { c: 1 }, { g: 1.8, up: 3.8, need: 'b', lt: 1, hop: 1 }],
      ['oriz', { c: 2 }, { g: 1.9, loop: { len: 11, up: 5, v: 3.0 } }],
      ['furin', { note: 5 }, { g: 1.9, up: 6.0, need: 'm' }],
      ['uchiwa', {}, { g: 2.1 }],
      ['oriz', { c: 1 }, { g: 2.1, mv: function (t, q) { q.y = 0.16 * Math.sin(t * 1.4); } }],
      ['furin', { note: 7, c: 2 }, { g: 2.1 }]
    ] });
    // ==== 5-3 花火の道：花火の筒で、どーんと打ち上がる ====
    C.way(4, 2, { name: '花火の道', sub: '筒に入ると、どーんと空へ', star: 3, dir: -1, k: 3, r: 5.9, w: 0.05, w1: 0.05, list: [
      ['tama', {}, { g: 2.0 }],
      ['yagura', {}, { g: 2.2 }],
      ['tama', { c: 1 }, { g: 2.2 }],
      ['tsutsu', { launch: true, lh: 2.2 }, { g: 1.9, up: 1.0 }],
      ['yagura', { w: 3.4, c: 1 }, { g: 2.6, up: 8.5, need: 'l', lt: 3, hop: 3 }],
      ['tama', { c: 2 }, { g: 2.2 }],
      ['uchiwa', { r: 1.4, c: 1 }, { g: 2.2 }],
      ['hiita', { w: 2, blink: [3.8, 2.2, 0], note: 3 }, { g: 2.3 }],
      ['hiita', { w: 2, blink: [3.8, 2.2, 1.8], note: 5 }, { g: 2.3 }],
      ['tsutsu', { launch: true, lh: 2.2, c: 1 }, { g: 2.0, up: 1.0 }],
      ['yagura', { w: 3.4 }, { g: 2.6, up: 8.5, need: 'l', lt: 3, hop: 3, ph: { name: '花火', cap: 'うちあがる側の、とくべつ席！', dr: 3.6, up: 0.8, look: 123, k: 'andon', o: { w: 1.6 } } }],
      ['taiko', { bounce: 14 }, { g: 2.0, up: 0.9 }],
      ['tama', { c: 2 }, { g: 1.9, up: 4.8, need: 'b', mk: 'r' }],
      ['tama', { c: 1 }, { g: 2.0, up: 4.0, need: 'r' }],
      ['uchiwa', { r: 1.4, c: 2 }, { g: 2.2 }],
      ['yagura', {}, { g: 2.2 }],
      ['tsutsu', { launch: true, lh: 2.2 }, { g: 2.1, up: 1.0 }],
      ['tsutsu', { launch: true, lh: 2.2, c: 1 }, { g: 3.0, up: 8.0, need: 'l', lt: 1, hop: 3 }],
      ['yagura', { w: 3.4, c: 1 }, { g: 2.6, up: 8.5, need: 'l', lt: 2, hop: 3 }],
      ['hiita', { w: 2, blink: [3.8, 2.2, 0], note: 7 }, { g: 2.3 }],
      ['uchiwa', { r: 1.4 }, { g: 2.2 }],
      ['tama', { c: 2 }, { g: 2.3 }]
    ] });
    // ==== 6-2 紅と蒼の道：紅い光は紅、蒼い光は蒼。空中で入れかわる ====
    C.way(5, 1, { name: '紅と蒼の道', sub: '光の色に合わせて、空中で交代', star: 3, dir: -1, k: 4, r: 5.2, w: 0.05, up1: 1.6, g1: 1.7, b: [348, 6.0], bh: 0.01, rf: function (u, rm, A, B) { var s = UP.sm; return rm + (A.r - rm) * (1 - s(0, 0.05, u)) + (8.8 - rm) * s(0.86, 0.94, u) + (B.r - 8.8) * s(0.975, 1, u); }, list: [
      ['futa', {}, { g: 2.0 }],
      ['iro', { tone: 0 }, { g: 2.0 }],
      ['iro', { tone: 1 }, { g: 2.0 }],
      ['iro', { tone: 0 }, { g: 2.1 }],
      ['iro', { tone: 1 }, { g: 2.1 }],
      ['futa', {}, { g: 2.1 }],
      ['iro', { tone: 1 }, { g: 2.1 }],
      ['iro', { tone: 0 }, { g: 2.1 }],
      ['iro', { tone: 1 }, { g: 2.1 }],
      ['iro', { tone: 0 }, { g: 2.1 }],
      ['futa', {}, { g: 2.2, mk: 'r', lt: 1 }],
      ['iro', { tone: 0, r: 1.5 }, { g: 2.0, up: 4.6, need: 'r' }],
      ['iro', { tone: 1 }, { g: 2.4 }],
      ['iro', { tone: 0 }, { g: 2.4 }],
      ['iro', { tone: 1 }, { g: 2.4 }],
      ['iro', { tone: 0 }, { g: 2.4 }],
      ['futa', {}, { g: 2.4, mk: 's', ph: { name: '紅と蒼', cap: 'ふたりだから、ここまで来られた。', dr: 3.6, up: 0.9, look: 270, k: 'star', o: { r: 1.4 } } }],
      ['iro', { tone: 1, r: 1.6 }, { g: 6.6, up: 0.6, need: 's', lt: 1 }],
      ['iro', { tone: 0, mv: function (t, q) { q.y = 0.5 * Math.sin(t * 1.5); } }, { g: 2.6 }],
      ['iro', { tone: 1, mv: function (t, q) { q.y = 0.5 * Math.sin(t * 1.5 + 2); } }, { g: 2.6 }],
      ['iro', { tone: 0, mv: function (t, q) { q.y = 0.5 * Math.sin(t * 1.5 + 4); } }, { g: 2.6 }],
      ['iro', { tone: 1 }, { g: 2.6 }],
      ['futa', {}, { g: 2.6, lt: 1 }],
      ['iro', { tone: 1 }, { g: 2.8 }],
      ['iro', { tone: 0 }, { g: 2.8 }],
      ['futa', {}, { g: 2.8 }],
      ['iro', { tone: 0 }, { g: 2.8 }],
      ['iro', { tone: 1 }, { g: 2.8 }],
      ['futa', {}, { g: 2.8 }]
    ] });
    // ==== 6-3 天の川の道：光のレールをすべり、ほうき星にのる ====
    C.way(5, 2, { name: '天の川の道', sub: '光のレールで、星の川をすべる', star: 2, dir: 1, k: 0, r: 18.5, w: 0.06, up1: 1.8, g1: 1.6, b: [336, 6.0], bh: 0.01, list: [
      ['wakka', {}, { g: 2.0 }],
      ['star', { note: 0 }, { g: 2.1 }],
      ['star', { note: 2 }, { g: 2.1 }],
      ['hoki', { c: 0 }, { g: 2.0, loop: { len: 11, up: 5.4, v: 3.4, side: -4.4 }, lz: [[2.4]] }],
      ['wakka', { c: 1 }, { g: 2.0, up: 6.6, need: 'm' }],
      ['star', { r: 1.6, note: 5 }, { ride: { k: 'rail', len: 24, curve: 1, skin: 'star', f: function (v) { return 1.6 * Math.sin(v * PI * 2) * -1 * (1 - v * 0.4); } }, up: 10, lt: 4 }],
      ['wakka', { c: 2 }, { g: 2.8, ph: { name: '天の川', cap: '星の川に、足をつけてみたい。', dr: 4.6, up: 0.9, look: 303, k: 'star', o: { r: 1.5 } } }],
      ['star', { note: 5 }, { g: 2.7 }],
      ['star', { bounce: 11, note: 7 }, { g: 2.6, up: 1.4 }],
      ['wakka', {}, { g: 2.6, up: 5.6, need: 'b' }],
      ['hoki', { c: 1 }, { g: 2.6, loop: { len: 12, up: 6, v: 3.4, side: -4.4 } }],
      ['star', { r: 1.5, note: 9 }, { g: 2.4, up: 7.8, need: 'm' }],
      ['wakka', { c: 1 }, { ride: { k: 'rail', len: 26, curve: 1, skin: 'star', f: function (v) { return 1.8 * Math.sin(v * PI * 2) * -1 * (1 - v * 0.4); } }, up: 12.5, lt: 4 }],
      ['star', { note: 4 }, { g: 2.8 }],
      ['wakka', { c: 2 }, { g: 2.8 }],
      ['star', { note: 7 }, { g: 2.8 }]
    ] });
  });
})(typeof window !== 'undefined' ? window : globalThis);
