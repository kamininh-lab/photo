// その先「空の果て」：てっぺんから上へ、終わりなく続く足場。毎回ちがう並び。上るほど小さく、速く、まばらになる
//   E.route = [{ it, need }]。E.grow(y) で y の高さまで足し、E.trim(y) で下の物を片づける。かならず上れる幅の中だけで作る
//   てっぺんの上では体がかるい（重さ 0.6 倍）ので、1 回とび 2.4 m・2 段 4.4 m・同じ高さなら 9 m ほどとべる
(function (G) {
  'use strict';
  var UP = G.UP, PI = Math.PI, RAD = PI / 180, lerp = UP.lerp;
  UP.newEndless = function (W, seed) {
    var R = UP.rng(seed), C = UP.newBuilder(W), E = { route: [], seed: seed, y: UP.TOP, deg: 4870 + R() * 360, r: 9.4, n: 0, lights: [] }, theme = null, left = 0, since = 0, prev = { s: 3.2 }, wn = W.winds.length, ln = W.lights.length, dirn = 1; C.zone = 5;
    function pick(a) { return a[Math.floor(R() * a.length) % a.length]; }
    function hard() { return 1 - Math.exp(-Math.max(0, E.y - UP.TOP) / 260); }
    // これまで上ってきた物が、ばらばらに浮いている。ひとまとまりごとに、どの層の物かが替わる
    var T = {
      star: function (D) { var q = R(); return q < 0.10 ? ['wakka', {}] : q < 0.62 ? ['star', { r: lerp(1.32, 0.84, D), note: Math.floor(R() * 10) }] : q < 0.82 ? ['rock', { r: lerp(1.4, 1.0, D) }] : ['sat', {}]; },
      port: function (D) { return pick([['crate', { s: lerp(1.7, 1.3, D) }], ['pallet', { w: lerp(2.0, 1.4, D), d: lerp(2.0, 1.4, D) }], ['buoy', { c: R() < 0.5 ? 1 : 0 }], ['tire', {}], ['drums', {}], ['bag', {}], ['coil', {}], ['cont', { c: pick(['R', 'B', 'W', 'G']) }]]); },
      lamp: function (D) { return pick([['chochin', { note: Math.floor(R() * 10), c: Math.floor(R() * 3) }], ['kasa', { c: Math.floor(R() * 3), spin: 1 }], ['andon', {}], ['kite', { c: Math.floor(R() * 3) }], ['hiita', { note: Math.floor(R() * 8) }]]); },
      cloud: function (D) { return pick([['cloud', { r: lerp(1.6, 1.1, D) }], ['cloud', { r: lerp(1.6, 1.1, D) }], ['mikan', {}], ['karu', {}]]); },
      town: function (D) { return pick([['vend', {}], ['booth', {}], ['sign', {}], ['slab', { w: lerp(2.6, 1.8, D), d: lerp(2.6, 1.8, D) }]]); },
      steel: function (D) { return pick([['grate', { w: lerp(2, 1.4, D), d: lerp(2, 1.4, D) }], ['rust', {}], ['plank', {}], ['tank', { r: lerp(1.5, 1.1, D), h: 2 }]]); },
      // 新しい道の物
      sea: function () { return pick([['hako', {}], ['ikada', {}], ['ukiwa', {}], ['tairyo', {}], ['fune', {}]]); },
      gear: function (D) { return pick([['gear', { r: lerp(1.9, 1.4, D), spin: 1 }], ['valve', {}], ['boil', { r: lerp(1.4, 1.1, D) }], ['odori', {}]]); },
      fair: function () { return pick([['cup', { spin: 1 }], ['fusen', {}], ['kippu', {}], ['yatai', {}], ['fusen', {}]]); },
      leaf: function (D) { return pick([['ha', { r: lerp(1.5, 1.15, D) }], ['ha', { r: lerp(1.5, 1.15, D) }], ['hana', {}], ['maki', {}], ['soap', {}]]); },
      fest: function () { return pick([['oriz', {}], ['uchiwa', {}], ['furin', {}], ['kamif', {}], ['tama', {}], ['oriz', {}]]); }
    };
    function size(it) { var b = it.b[0]; return b.t === 'cyl' ? b.r : Math.min(b.hx, b.hz); }
    // 前の足場のふちから gap m、rise m 上に置く
    function add(k, o, gap, rise, need, node) {
      o = Object.assign({}, o); var D0 = UP.KIND[k].col(Object.assign({}, o))[0], s = D0.t === 'cyl' ? D0.r : Math.min(D0.hx, D0.hz), r1 = UP.cl(E.r + (R() - 0.5) * 2.4, 7.6, 12), d = gap + s + prev.s, m = (E.r + r1) / 2, a = 2 * Math.asin(UP.cl(Math.sqrt(Math.max(0, d * d - (E.r - r1) * (E.r - r1))) / (2 * m), 0, 0.95)) / RAD; E.deg += a * dirn; E.r = r1; E.y += rise; if (o.spin) { delete o.spin; o.mv = C.spin((R() < 0.5 ? -1 : 1) * (0.4 + 0.6 * R())); }
      var it = C.pol(k, E.deg, E.r, E.y, o); it.en = E.route.length; it.enl = 1; E.route.push({ it: it, need: need || 'j', zone: 5, n: it.en, vent: node && node.vent }); prev = { s: s, it: it }; E.fresh.push(it); E.n++; return it;
    }
    function light(x, y, z) { var q = { x: x, y: y, z: z, n: W.lights.length, zone: 5, en: 1 }; W.lights.push(q); E.lights.push(q); }
    function step() {
      var D = hard(), i, it, gap, rise, o, k, q; if (left <= 0) { theme = pick(E.n < 3 ? ['star'] : ['star', 'port', 'lamp', 'cloud', 'town', 'steel', 'star', 'sea', 'gear', 'fair', 'leaf', 'fest']); left = 6 + Math.floor(R() * 5); } left--; since++;
      // 60 m ごとに、ひと休みできる大きな足場と、龍の光
      if (Math.floor((E.y - UP.TOP) / 60) > (E.rest || 0)) { E.rest = Math.floor((E.y - UP.TOP) / 60); it = add(pick(['cloud', 'rock']), { r: 2.5 }, 2.6, 2.0); light(it.x, it.y + 1.3, it.z); since = 0; return; }
      if (since > 7 + R() * 4) { // とくべつな一歩
        since = 0; q = R(); if (q < 0.30) { it = add('star', { r: 1.25 }, 2.4, 1.7); C.mark('r', it, 0, 0); it = add('star', { r: 1.35 }, 1.6 + R(), 5.2 + 0.4 * D, 'r'); } else if (q < 0.60) { it = add('star', { r: 1.25 }, 2.4, 1.7); C.mark('s', it, 0, 0); it = add('cloud', { r: 1.7 }, 10.2 + 1.6 * D, 0.2, 's'); }
        else if (q < 0.82) { it = add('taiko', { bounce: 12.4 }, 2.4, 1.0); it = add(pick(['rock', 'cloud']), { r: 1.5 }, 1.5, 5.0, 'b'); } else { it = add('vent', { h: 1.2 }, 2.4, 1.4, 'j', { vent: 1 }); W.winds.push({ k: 'up', x: it.x, z: it.z, r: 1.3, y0: it.y, y1: it.y + 11.6, v: 6.8, en: 1 }); it = add('grate', { w: 2.2, d: 2.2 }, 1.2, 11.2, 'u'); } if (R() < 0.34) light(it.x, it.y + 1.3, it.z); return;
      }
      gap = 2.0 + 1.5 * R() + 1.9 * D * (0.5 + 0.5 * R()); rise = 1.35 + 0.95 * R() + 0.45 * D; q = T[theme](D); k = q[0]; o = q[1]; if (k === 'cont' || k === 'fune') { gap = Math.min(gap, 3); } q = R(); var pb = prev.it && prev.it.st; if (!o.spin && !o.mv && !(pb && pb.k === 'blink')) {      // 出たり消えたりする足場のつぎは、ふつうの足場
        if (pb && q < 0.36 + 0.36 * D) { if (q < 0.14 && (k === 'crate' || k === 'pallet' || k === 'rock' || k === 'cloud')) o.crumble = lerp(1.5, 0.95, D); } else if (q < 0.10 + 0.24 * D) { o.mv = C.sway(E.deg + 30, 0.8 + 1.0 * D, lerp(6.4, 4.6, D), R(), R() < 0.6 ? 1 : 0); gap = Math.min(gap, 3.4); } else if (q < 0.16 + 0.36 * D && k !== 'cont') o.mv = C.updown(1.2 + 1.2 * D, lerp(6, 4.4, D), R()); else if (q < 0.24 + 0.50 * D && (k === 'crate' || k === 'pallet' || k === 'rust' || k === 'plank' || k === 'rock' || k === 'slab' || k === 'cloud' || k === 'grate')) o.crumble = lerp(1.5, 0.95, D); else if (q < 0.28 + 0.56 * D && (k === 'star' || k === 'hiita' || k === 'chochin')) o.blink = [4.4, lerp(3.4, 2.7, D), R() * 4.4];
      } if (o.mv && o.mv.length === 2 && rise > 1.9) rise = 1.9; it = add(k, o, gap, rise); if (E.n > 4 && R() < 0.055) light(it.x, it.y + 1.3, it.z);
    }
    // 足した物の列（形を作る単位）。片づけるときも、この単位で
    E.chunks = []; E.grow = function (y) { if (E.y >= y) return false; while (E.y < y) { E.fresh = []; for (var i = 0; i < 8; i++) step(); E.chunks.push({ items: E.fresh, y: Math.max.apply(null, E.fresh.map(function (q) { return q.by; })), q: null }); E.fresh = []; } return true; };
    E.trim = function (y) { var out = E.chunks.filter(function (c) { return c.y < y; }); if (!out.length) return false; E.chunks = E.chunks.filter(function (c) { return c.y >= y; }); drop(out); return true; };
    E.gone = []; function drop(L) { var S = []; L.forEach(function (c) { c.items.forEach(function (it) { it.cut = 1; S.push(it); }); E.gone.push(c); }); W.cut(function (it) { return it.cut; }); W.winds = W.winds.filter(function (w) { return !w.en || !S.some(function (it) { return it.x === w.x && it.z === w.z; }); }); W.marks = W.marks.filter(function (m) { return !m.it.cut; }); var lo = Math.max.apply(null, L.map(function (c) { return c.y; })); W.lights = W.lights.filter(function (q) { return !q.en || q.y > lo - 1; }); }
    E.stop = function () { drop(E.chunks); E.chunks = []; W.winds = W.winds.filter(function (w) { return !w.en; }); W.lights = W.lights.filter(function (q) { return !q.en; }); };
    E.fresh = []; E.grow(UP.TOP + 46); return E;
  };
})(typeof window !== 'undefined' ? window : globalThis);
