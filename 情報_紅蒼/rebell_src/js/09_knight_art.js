// 帝国騎士（第2章 第5話「開聞岳」の山頂で初登場）の絵。顔の絵はまだ無いので、Claude がプログラムで描いた（2026-12-01）。
//   window.REBELL_KNIGHT = { pics: { normal, glare } … 会話の顔（兜で顔は見えない。320x224 の PNG の data URL）,
//                           stand(scale) … 山頂に立つ姿のキャンバス（左向き。1 = ゲームの 1 ドット）}
//   鎧はみな灰色・白銀（物語を深める案の「灰色の鎧」。名前・人数はまだ決めていない）。マントは暗い灰紫、兜の飾り毛だけ深い赤。
(function () {
  'use strict';
  var STEEL = ['#f4f6fa', '#cfd3dc', '#a4aab8', '#7a8090', '#535868', '#343846'], INK = '#12141c';
  var PLUME = ['#c0304a', '#8e1c34', '#5e1024'], GLOW = ['#ff4a5e', '#ffb0b8', '#ffffff'];
  function mk(w, h) { var c = document.createElement('canvas'); c.width = w; c.height = h; return c; }
  function hex(h) { return [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)]; }
  // f(x, y) が色を返す絵を、W x H のドットで作り、ふちを INK で囲む
  function paint(W, H, f) {
    var col = [], x, y, k;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) col.push(f(x, y));
    var out = col.slice();
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      k = y * W + x; if (col[k]) continue;
      if ((x > 0 && col[k - 1]) || (x < W - 1 && col[k + 1]) || (y > 0 && col[k - W]) || (y < H - 1 && col[k + W])) out[k] = INK;
    }
    var c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H);
    for (k = 0; k < W * H; k++) if (out[k]) { var v = hex(out[k]); im.data[k * 4] = v[0]; im.data[k * 4 + 1] = v[1]; im.data[k * 4 + 2] = v[2]; im.data[k * 4 + 3] = 255; }
    g.putImageData(im, 0, 0); return c;
  }
  function up(c, s) { var o = mk(c.width * s, c.height * s), g = o.getContext('2d'); g.imageSmoothingEnabled = false; g.drawImage(c, 0, 0, o.width, o.height); return o; }
  // 光は左上から。nx, ny = 面の向き（-1〜1）、e = ふちからの近さ
  function shade(nx, ny, bias) { var l = -nx * 0.55 - ny * 0.75 + (bias || 0); return STEEL[l > 0.62 ? 0 : l > 0.25 ? 1 : l > -0.1 ? 2 : l > -0.45 ? 3 : l > -0.8 ? 4 : 5]; }

  // ---------------------------------------------------------------- 会話の顔（80x56 ドット × 4 = 320x224）。右から出るので、左を向いた横顔寄りの正面
  function portrait(glare) {
    var W = 80, H = 56, CX = 40;
    return paint(W, H, function (x, y) {
      var u = x + 0.5, v = y + 0.5;
      // 飾り毛（兜のてっぺんから、右うしろへ流れる）
      var pt = (u - 44) / 34;
      if (pt > 0 && pt < 1) {
        var py = 5 + pt * pt * 30 + Math.sin(pt * 7) * 1.5, th = 4.2 * (1 - pt) + 0.8;
        if (Math.abs(v - py) < th) return PLUME[v - py < -th * 0.35 ? 0 : v - py < th * 0.3 ? 1 : 2];
      }
      // 肩当て（左右）と、のどあて
      var sL = Math.pow((u - 17) / 19, 2) + Math.pow((v - 53) / 11, 2), sR = Math.pow((u - 63) / 19, 2) + Math.pow((v - 53) / 11, 2);
      if (sL < 1 || sR < 1) {
        var cx = sL < 1 ? 17 : 63, s = Math.min(sL, sR);
        if (s > 0.82) return STEEL[4];
        if (Math.abs(v - 50 + (u - cx) * 0.08) < 0.6) return STEEL[3];      // 板の重なりの線
        return shade((u - cx) / 19, (v - 53) / 11);
      }
      if (v > 39 && v < 50 && Math.abs(u - CX) < 14 - (v - 39) * 0.15) {
        if (v > 44.5 && v < 46) return STEEL[4];
        if (Math.abs(u - CX) < 2.2 && v > 41 && v < 44) return STEEL[0];      // 胸の小さな紋（色は無い）
        return shade((u - CX) / 14, 0.2);
      }
      // 兜: 丸い鉢（だ円）と、下へすぼまる面頬
      var d = Math.pow((u - CX) / 16, 2) + Math.pow((v - 21) / 17.5, 2), face = v > 19 && v < 41 && Math.abs(u - CX) < 15.5 - Math.max(0, v - 27) * 0.62;
      if (d < 1 || face) {
        var nx = (u - CX) / 16, ny = d < 1 ? (v - 21) / 17.5 : 0.35;
        if (Math.abs(u - CX) < 1.4 && v < 22) return v < 4 ? STEEL[1] : STEEL[0];      // まん中の稜線
        if (Math.abs(u - CX) < 2.6 && v < 22) return STEEL[2];
        // 目のすき間（横一文字）。奥に赤い光
        if (v > 22.5 && v < 26 && Math.abs(u - CX) < 12.5 - (v - 22.5) * 0.4) {
          var c0 = Math.abs(u - CX + 3) < (glare ? 7 : 4) && v > 23.4 && v < 25.2;
          if (c0) return glare && Math.abs(u - CX + 3) < 2.5 ? GLOW[2] : glare ? GLOW[1] : GLOW[0];
          return '#06070c';
        }
        if (v > 21 && v < 22.5 && Math.abs(u - CX) < 12) return STEEL[0];      // すき間の上の、はね返り
        if (v > 30 && v < 37 && Math.abs(u - CX) < 7 && Math.round(u - CX) % 3 === 0) return STEEL[5];      // 息の穴
        if (face && d >= 1 && Math.abs(u - CX) > 13.5 - Math.max(0, v - 27) * 0.62) return STEEL[4];
        return shade(nx, ny, d < 1 && v < 9 ? 0.15 : 0);
      }
      return null;
    });
  }
  // 目の光のにじみ（glare だけ）
  function halo(c) {
    var g = c.getContext('2d'), gr = g.createRadialGradient(37 * 4, 24 * 4, 2, 37 * 4, 24 * 4, 70);
    gr.addColorStop(0, 'rgba(255,74,94,0.55)'); gr.addColorStop(1, 'rgba(255,74,94,0)');
    g.globalCompositeOperation = 'lighter'; g.fillStyle = gr; g.fillRect(0, 0, c.width, c.height); g.globalCompositeOperation = 'source-over';
    return c;
  }

  // ---------------------------------------------------------------- 立ち姿（左向き。20x36 ドット）。大剣を地に突き立て、マントが右へなびく
  var ROWS = [
    '..........rr........',
    '.........rRRr.......',
    '........rRRr........',
    '......oooRro........',
    '.....oAAAaao........',
    '....oAAAAAaao.......',
    '....oAAAAaaao.......',
    '....oxeexaaao.......',
    '....oaAAAaaao.......',
    '.....oaAaaao........',
    '.....oggggoo........',
    '...ooAAAAAaaoMM.....',
    '..oAAAaaaaaaaoMMM...',
    '..oAAoAAAAaoaoMMMM..',
    '..oAo.oAAAao.oMMMMM.',
    '.oAao.oAaaao.oMmMMM.',
    '.oAo..oAaaao.oMMmMM.',
    '.oSo..oaaaao.oMMMmM.',
    '.oSo..ogggggooMMMMm.',
    '.oSo..oAaaaaoMMMMMM.',
    'oHHHo.oAaoaaoMMmMMM.',
    '.oSo..oAao.aaoMMMMm.',
    '.oSo..oAao.oaoMMMmMM',
    '.oSo..oAao.oaoMMMMMM',
    '.oSo..oaao.oaoMmMMMM',
    '.oSo..oaao.oaoMMMMmM',
    '.oSo..oaao.oaaoMMMMM',
    '.oSo..oAao.oAao.MMMM',
    '.oSo..oAao.oAao..MMM',
    '.oSo.oAAao.oAAao..MM',
    '.oSo.oAaao.oAaao....',
    '.oSo.oaaao.oaaao....',
    '..o..oooo..ooooo....',
    '.....................'.slice(0, 20),
    '....................',
    '....................'
  ];
  var RP = { A: STEEL[1], a: STEEL[3], g: STEEL[4], o: INK, x: '#06070c', e: GLOW[0], r: PLUME[1], R: PLUME[0], M: '#3c3a52', m: '#2a283c', S: '#dfe6f2', H: '#9a7a3a' };
  function stand(s) {
    var W = 20, H = ROWS.length, c = mk(W, H), g = c.getContext('2d'), im = g.createImageData(W, H), x, y;
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) { var ch = ROWS[y].charAt(x), col = RP[ch]; if (!col) continue; var v = hex(col), k = (y * W + x) * 4; im.data[k] = v[0]; im.data[k + 1] = v[1]; im.data[k + 2] = v[2]; im.data[k + 3] = 255; }
    g.putImageData(im, 0, 0); return s && s !== 1 ? up(c, s) : c;
  }

  var pics = {};
  try {
    pics.normal = up(portrait(false), 4).toDataURL('image/png');
    pics.glare = halo(up(portrait(true), 4)).toDataURL('image/png');
  } catch (e) { }
  window.REBELL_KNIGHT = { pics: pics, stand: stand, W: 20, H: ROWS.length };
})();
