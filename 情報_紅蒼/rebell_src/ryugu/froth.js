// 場面のうつりかわりの「泡のかべ」：下からわき上がって画面をおおい、待つあいだも流れつづけ、上へぬけていく
//   var f = RYUGU.newFroth(D.querySelector('#froth')) … f.up(秒) おおう ／ f.off(秒) ぬける ／ f.on おおっているか
//   絵は、はじめに 1 度だけ描く（くり返しの 1 枚と、上と下のふち）。動かすのは CSS だけなので、軽い（動きをへらす設定のときは、中の流れだけが止まる）
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, D = G.document, W = 1280, H = 960, E = 420, IN = 120, SKIN = ['#f6fefd', '#ecfbf9', '#dff6f4', '#d2f0ef'];
  R.newFroth = function (box) {
    var w = box.querySelector('.w'), run = box.querySelector('.f i'), F = { on: false }, tm = 0, seed = 20261230;
    function rnd(a, b) { seed = seed * 16807 % 2147483647; return a + seed / 2147483647 * (b - a); }
    function dot(g, x, y, r) { g.beginPath(); g.arc(x, y, r, 0, 6.2832); }
    /** 泡 1 つ。セル塗りの 2 段（明るい面と、右下の影）。glass は、すきとおった、はなれ泡 */
    function bub(g, x, y, r, c, glass) {
      if (glass) { dot(g, x, y, r); g.fillStyle = 'rgba(226,250,248,.30)'; g.fill(); }
      else { dot(g, x, y, r); g.fillStyle = '#b3e0e3'; g.fill(); g.save(); g.clip(); dot(g, x - r * 0.13, y - r * 0.16, r * 0.96); g.fillStyle = c; g.fill(); g.restore(); }
      dot(g, x, y, r); g.lineWidth = Math.max(1.3, r * 0.05); g.strokeStyle = glass ? 'rgba(242,251,249,.95)' : '#86cbd2'; g.stroke();
      g.save(); g.translate(x - r * 0.42, y - r * 0.46); g.rotate(-0.75); g.scale(1, 0.55); dot(g, 0, 0, r * 0.24); g.restore(); g.fillStyle = '#fff'; g.fill();
    }
    function paper(h) { var c = D.createElement('canvas'); c.width = W; c.height = h; return c; }
    /** 大きい泡から先に描いて、小さい泡を上へのせる。wrap なら、上下左右でつながる */
    function pile(g, L, wrap) {
      L.sort(function (a, b) { return b[2] - a[2]; }).forEach(function (q) {
        for (var i = -1; i <= 1; i++) for (var j = wrap ? -1 : 0; j <= (wrap ? 1 : 0); j++) { var x = q[0] + i * W, y = q[1] + j * H; if (x + q[2] > -2 && x - q[2] < W + 2 && y + q[2] > -2 && y - q[2] < g.canvas.height + 2) bub(g, x, y, q[2], q[3], q[4]); }
      });
    }
    function skin() { return SKIN[rnd(0, 3.999) | 0]; }
    function wall() { var c = paper(H), g = c.getContext('2d'), L = [], i; g.fillStyle = '#9fd7dc'; g.fillRect(0, 0, W, H); for (i = 0; i < 90; i++) L.push([rnd(0, W), rnd(0, H), rnd(62, 104), skin()]); for (i = 0; i < 190; i++) L.push([rnd(0, W), rnd(0, H), rnd(28, 58), skin()]); for (i = 0; i < 300; i++) L.push([rnd(0, W), rnd(0, H), rnd(8, 24), skin()]); pile(g, L, true); return c; }
    /** ふち。k = 1 は上（泡は上へちらばる）、−1 は下。かべのまっすぐな切り口を、大きい泡でかくす。かべの側へ IN だけ重ねて、泡がふちの紙で切れないようにする */
    function edge(k) {
      var c = paper(E), g = c.getContext('2d'), y0 = k > 0 ? E - IN : IN, L = [], i, u; for (i = 0; i < 30; i++) L.push([(i + rnd(-0.45, 0.45)) * W / 30, y0 + k * rnd(-14, 24), rnd(56, 88), skin()]); for (i = 0; i < 46; i++) L.push([rnd(0, W), y0 - k * rnd(-30, 74), rnd(24, 60), skin()]);
      for (i = 0; i < 120; i++) { u = Math.pow(rnd(0, 1), 1.4); L.push([rnd(0, W), y0 - k * (10 + 150 * u), rnd(8, 34) * (1 - 0.5 * u), skin()]); } for (i = 0; i < 46; i++) { u = Math.pow(rnd(0, 1), 1.3); L.push([rnd(0, W), y0 - k * (80 + 190 * u), rnd(6, 24) * (1 - 0.35 * u), '', true]); }
      pile(g, L, false); c.className = k > 0 ? 'a' : 'b'; return c;
    }
    w.appendChild(edge(1)); w.appendChild(edge(-1)); wall().toBlob(function (b) { if (b) run.style.backgroundImage = 'url("' + G.URL.createObjectURL(b) + '")'; });

    function go(y, s, ease) { w.style.transition = s ? 'transform ' + s + 's ' + ease : 'none'; w.style.transform = 'translateY(' + y + '%)'; }
    F.up = function (s) { clearTimeout(tm); F.on = true; box.classList.add('on'); go(125); void w.offsetWidth; go(0, s, 'cubic-bezier(.3,.25,.5,1)'); };
    F.off = function (s) { if (!F.on) return; F.on = false; go(-128, s, 'cubic-bezier(.45,.05,.8,.75)'); tm = setTimeout(function () { box.classList.remove('on'); }, s * 1000 + 60); };
    return F;
  };
})(window);
