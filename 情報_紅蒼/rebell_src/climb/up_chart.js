// 道の地図：6 つの層の 18 本の道を、1 枚の絵（SVG）にする。計算の世界 W を読むだけで、遊びには触らない
//   UP.drawChart(入れもの, W, { y いまの高さ（無ければ null）, lane いまの道の番号, who 0 紅・1 蒼, face 顔の絵（canvas）, ways {道の id: 1}, photos [18 の 0/1], flags '110000', clear 果てまで行ける })
//   左から 2 本め（緑）・本道（金）・3 本め（桃）。渡り板は、どれも本道とのあいだにあるので、本道をまん中に置く
(function (G) {
  'use strict';
  var UP = G.UP, D = G.document, cl = UP.cl, COL = [1, 0, 2], NS = 'http://www.w3.org/2000/svg';
  function n(p, t, a, x) { var e = D.createElementNS(NS, t), k; for (k in a) e.setAttribute(k, a[k]); if (x !== undefined) e.textContent = x; p.appendChild(e); return e; }
  function f(v) { return v.toFixed(1); }
  // 点の列を、なめらかな線に
  function curve(Q) { var s = 'M' + f(Q[0][0]) + ' ' + f(Q[0][1]), i; for (i = 1; i < Q.length - 1; i++) s += 'Q' + f(Q[i][0]) + ' ' + f(Q[i][1]) + ' ' + f((Q[i][0] + Q[i + 1][0]) / 2) + ' ' + f((Q[i][1] + Q[i + 1][1]) / 2); return s + 'L' + f(Q[i][0]) + ' ' + f(Q[i][1]); }
  UP.drawChart = function (box, W, d) {
    box.textContent = ''; var w = Math.max(270, Math.round(box.clientWidth)), nar = w < 640, cen = w < 940 /* 名前を、道のまん中に置く（スマホ・小さい画面） */, band = nar ? 24 : 134, RH = nar ? 126 : cl((G.innerHeight - 214) / 6, 84, 112), cw = (w - band) / 3, amp = cen ? 21 : 27, top = 16, H = top + RH * 6 + 14, PT = {}, z, c;
    var s = n(box, 'svg', { viewBox: '0 0 ' + w + ' ' + H, width: w, height: H, role: 'img', 'aria-label': '道の地図', 'class': cen ? 'nar' : '' }), gz = n(s, 'g', {}), gb = n(s, 'g', {}), gk = n(s, 'g', {}), gl = n(s, 'g', {}), gt = n(s, 'g', {}), gm = n(s, 'g', {});
    function yz(z) { return H - 14 - z * RH; } function ax(c) { return nar ? band + cw * (c + 0.5) : cen ? band + 66 + c * (w - band - 66 - 116) / 2 : band + cw * c + 50; } function z1(z) { return z < 5 ? UP.ZONES[z + 1].y : UP.TOP; }
    // その道の、ある高さの所
    function near(l, y) { var b = 9e9, r = PT[l.id][0]; l.nodes.forEach(function (q, i) { var e = Math.abs(q.it.y - y); if (e < b) { b = e; r = PT[l.id][i]; } }); return r; }
    for (z = 0; z < 6; z++) {      // 層の帯
      var y0 = UP.ZONES[z].y, mid = yz(z) - RH / 2, col = 'var(--z' + z + ')';
      if (nar) { n(gz, 'rect', { x: 0, y: yz(z + 1) + 4, width: 18, height: RH - 8, rx: 3, style: 'fill:' + col }); n(gz, 'text', { x: 9, y: mid, 'class': 'zv' + (z === 3 ? ' dk' : ''), 'text-anchor': 'middle' }, UP.ZONES[z].name); }
      else { n(gz, 'rect', { x: 0, y: yz(z + 1) + 5, width: w, height: RH - 10, rx: 4, 'class': 'zb', style: 'fill:' + col }); n(gz, 'rect', { x: 0, y: yz(z + 1) + 5, width: 6, height: RH - 10, style: 'fill:' + col }); n(gz, 'text', { x: 18, y: mid - 2, 'class': 'zn' }, UP.ZONES[z].name); n(gz, 'text', { x: 18, y: mid + 17, 'class': 'zr' }, y0 + ' 〜 ' + z1(z) + ' m'); }
      for (c = 0; c < 3; c++) {      // 道の線：塔を横から見た形（目もりは高さ）
        var l = W.lane[z * 3 + COL[c]], N = l.nodes, m = 0.1, Q = [], x = ax(c); N.forEach(function (q) { m = Math.max(m, Math.abs(q.it.x * 0.83 + q.it.z * 0.56)); });
        N.forEach(function (q) { Q.push([x + (q.it.x * 0.83 + q.it.z * 0.56) / m * amp, yz(z) - RH * cl((q.it.y - y0) / (z1(z) - y0), 0.07, 0.93)]); }); PT[l.id] = Q;
        var dn = !!d.ways[l.id], now = d.y !== null && d.lane === l.id && UP.zoneAt(d.y) === z, p = curve([[x, yz(z)]].concat(Q, [[x, yz(z + 1)]])), g = n(gl, 'g', { 'class': 'ln c' + l.id % 3 + (dn ? ' done' : '') + (now ? ' now' : '') }); n(g, 'path', { d: p, 'class': 'u' }); n(g, 'path', { d: p, 'class': 'l' });
      }
    }
    var LK = []; W.links.forEach(function (k) { var a = PT[k.a[0]], b = PT[k.b[0]]; if (k.a[0] % 3 || !a || !b) return; a = a[k.a[1]]; b = b[k.b[1]]; LK.push([Math.floor(k.a[0] / 3), COL.indexOf(k.b[0] % 3), (a[1] + b[1]) / 2]); n(gk, 'path', { d: 'M' + f(a[0]) + ' ' + f(a[1]) + 'L' + f(b[0]) + ' ' + f(b[1]), 'class': 'lk' }); [a, b].forEach(function (q) { n(gk, 'circle', { cx: f(q[0]), cy: f(q[1]), r: 3, 'class': 'lp' }); }); });
    // いまいる所の印（丸い顔と高さの札）。道の名前は、これもよける
    var end = false, at = null, mz = -1; if (d.y !== null) { mz = UP.zoneAt(d.y); l = W.lane[d.lane]; end = d.y >= UP.TOP - 1; at = !end && l && l.zone === mz ? near(l, d.y) : [ax(1), yz(end ? 6 : mz)]; }
    // BX = 印のしめる四角（顔の丸と、高さの札）。たて長のスマホでは、高さの札を横に出す（上に出すと、名前を置く所がなくなる）
    var low = !!at && at[1] < 52, side = 0, BX = []; if (at && nar) { if (end) at[0] = ax(1) - 88; side = end ? -1 : Math.abs(at[0] - ax(1)) < cw / 2 ? at[0] > ax(1) ? 1 : -1 : at[0] > ax(1) ? -1 : 1; BX = [[at[0] - 21, at[0] + 21, at[1] - 21, at[1] + 21], [at[0] + (side > 0 ? 20 : -74), at[0] + (side > 0 ? 74 : -20), at[1] - 12, at[1] + 12]]; } else if (at) BX = [[at[0] - 30, at[0] + 30, at[1] - (low ? 21 : 45), at[1] + (low ? 45 : 21)]];
    function hit(x0, x1, y0, y1) { return BX.some(function (m) { return x0 < m[1] && x1 > m[0] && y0 < m[3] && y1 > m[2]; }); }
    for (z = 0; z < 6; z++) for (c = 0; c < 3; c++) {      // 道の名前：いまいる所の印と、渡り板の線に、重ならない高さに置く。置けないときは、印の横へずらす
      l = W.lane[z * 3 + COL[c]]; var dn2 = !!d.ways[l.id], st = '★★★'.slice(0, l.star) + '☆☆☆'.slice(l.star), nm = (dn2 ? '✓ ' : '') + l.name, tw = cen ? Math.min(cw - 4, nm.length * 11.5 + 8) : Math.max(l.sub.length * 12, nm.length * 16), US = cen ? [0.42, 0.36, 0.30, 0.50, 0.58, 0.66, 0.24, 0.74, 0.80, 0.18] : [0.50, 0.46, 0.42, 0.38, 0.35];
      var lay = function (x) { var can = US.filter(function (u) { var y = yz(z) - RH * u; return !hit(x - tw / 2, x + tw / 2, y - (cen ? 14 : 24), y + (cen ? 16 : 28)); }); return [can.filter(function (u) { var y = yz(z) - RH * u; return !LK.some(function (k) { return k[0] === z && (cen || k[1] === 0 && c === 0 || k[1] === 2 && c === 1) && k[2] > y - (cen ? 20 : 25) && k[2] < y + (cen ? 20 : 30); }); })[0], can[0]]; };
      var lx = cen ? ax(c) : ax(c) + amp + 18 + tw / 2, pk = lay(lx), sd = at ? cen && c === 2 ? at[0] - 31 - tw / 2 : at[0] + 31 + tw / 2 : lx; if (!nar && at && !pk[0]) { var p2 = lay(sd); if (p2[0] || !pk[1]) { pk = p2; lx = sd; } }
      var hid = !pk[0], y = yz(z) - RH * (pk[0] || pk[1] || 0.5); g = n(gt, 'g', { 'class': 'lb c' + l.id % 3 + (dn2 ? ' done' : '') });
      if (cen) { x = lx; n(g, 'rect', { x: f(x - tw / 2), y: f(y - 14), width: f(tw), height: 30, rx: 4, 'class': 'pl' }); n(g, 'text', { x: f(x), y: f(y - 1), 'class': 'nm', 'text-anchor': 'middle' }, nm); n(g, 'text', { x: f(x), y: f(y + 12), 'class': 'st', 'text-anchor': 'middle' }, st); }
      else { x = lx - tw / 2; if (hid) n(g, 'rect', { x: f(x - 7), y: f(y - 27), width: Math.max(l.sub.length * 12, nm.length * 16) + 14, height: 56, rx: 4, 'class': 'mk', style: '--zc:var(--z' + z + ')' }); n(g, 'text', { x: f(x), y: f(y - 9), 'class': 'nm' }, nm); n(g, 'text', { x: f(x), y: f(y + 8), 'class': 'st' }, st); n(g, 'text', { x: f(x), y: f(y + 25), 'class': 'sb' }, l.sub); }
      W.photos.forEach(function (q, i) { if ((i < 6 ? i * 3 : (i - 6 >> 1) * 3 + 1 + i % 2) !== l.id) return; var a = near(l, q.y), sg = cen && a[0] > ax(c) ? 1 : -1, of = amp + (cen ? 14 : 16), px = ax(c) + sg * of, py = a[1], bad = function () { return hit(px - 1, px + 1, py - 9, py + 9); }; if (cen && Math.abs(py - y) < 26 && Math.abs(lx - px) < tw / 2 + 10) py = py > y ? y + 27 : y - 25; if (bad()) px = ax(c) - sg * of; if (bad()) py = a[1] > at[1] ? BX[0][3] + 10 : BX[0][2] - 10; var u = n(gm, 'g', { transform: 'translate(' + f(px) + ' ' + f(py) + ')', 'class': 'ph' + (d.photos[i] ? ' got' : '') }); n(u, 'path', { d: 'M-8 -4.500a2 2 0 0 1 2-2h2.500l1.200-2h4.600l1.200 2H6a2 2 0 0 1 2 2V5a2 2 0 0 1-2 2H-6a2 2 0 0 1-2-2Z' }); n(u, 'circle', { r: 3.4, cy: 0.4 }); });
    }
    for (z = 0; z <= 6; z++) {      // 旗：3 本の道が、分かれて、また合流する所
      var fl = z ? W.flags[z - 1] : null, got = z ? d.flags.charAt(z - 1) === '1' : true, T = [z ? fl.name + '　' + z1(z - 1) + ' m' : '港のはじまり　0 m', z ? fl.name : '港のはじまり'], t, i, k, len, bw, b0, b1, by = yz(z), bx = null;
      // 旗の名前も、いまいる所の印をよける。置く所がなければ、高さの数字をはぶいて短くする（印に高さが出ている）
      for (k = 0; k < 2 && bx === null; k++) { t = T[k]; len = 0; for (i = 0; i < t.length; i++) len += t.charCodeAt(i) > 255 ? 1 : 0.55; bw = len * (cen ? 11.5 : 13) + 34; b0 = nar ? ax(1) : w - 10 - bw / 2; for (i = 0; i < 70; i++) { b1 = b0 + (i % 2 ? 1 : -1) * Math.ceil(i / 2) * 6; if ((!i || b1 - bw / 2 > band + 2 && b1 + bw / 2 < w - 2) && !hit(b1 - bw / 2 - 2, b1 + bw / 2 + 2, by - 12, by + 12)) { bx = b1; break; } } } if (bx === null) bx = b0;
      n(gb, 'path', { d: 'M' + f(ax(0) - amp - 8) + ' ' + by + 'H' + f(nar ? ax(2) + amp + 8 : w - 2), 'class': 'bar' + (got ? ' got' : '') }); g = n(gm, 'g', { 'class': 'fl' + (got ? ' got' : '') }); n(g, 'rect', { x: f(bx - bw / 2), y: by - 11, width: f(bw), height: 22, rx: 11 }); n(g, 'path', { d: 'M' + f(bx - bw / 2 + 12) + ' ' + (by + 6) + 'v-12l9 3.500l-9 3.500' }); n(g, 'text', { x: f(bx - bw / 2 + 25), y: by + 4.5 }, t);
    }
    if (d.y !== null) {      // いまいる所
      var e = D.createElement('div'), t2 = D.createElement('b');
      e.className = 'me' + (d.who ? ' a' : '') + (side ? side > 0 ? ' sr' : ' sl' : low ? ' dn' : ''); e.style.left = f(at[0] / w * 100) + '%'; e.style.top = f(at[1] / H * 100) + '%'; if (d.face) { var cv = D.createElement('canvas'); cv.width = cv.height = 64; cv.getContext('2d').drawImage(d.face, 0, 0, 64, 64); e.appendChild(cv); } t2.textContent = Math.floor(d.y + 0.05) + ' m'; e.appendChild(t2); box.appendChild(e);
    }
    return s;
  };
})(window);
