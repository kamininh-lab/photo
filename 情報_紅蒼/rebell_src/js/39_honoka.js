// 梨之迫 ほのか（なしのさこ ほのか）。第3章（奄美大島）の案内役（2026-12-02 の要望「奄美大島についた後、梨之迫が主人公たちと出会い、島を案内してくれる設定に」）。
//   絵は 09_honoka_art.js（make_honoka.py が作る）。いまは全体マップの上にだけ立つ（戦いには加わらない）:
//     出会い … 第3章のマップで名瀬のマスに初めて着いたとき、会話 honoka_meet（65_talk.js。状態 'maptalk'、90_main.js）。最初の台詞から、町のほう（右）から歩いてくる
//     そのあと … 第3章のマップで、二人の少し前を歩いて道案内をする（G.honokaMet。セーブには残らない）
(function () {
  'use strict';
  var R = window.REBELL, D = window.REBELL_HONOKA, img = null, SC = 1.5;      // マップの紅・蒼と同じ倍率（シートの背丈 62 点 → 紅・蒼より少し小さい）
  if (D) { img = new Image(); img.src = D.img; }
  function put(g, F, i, x, y, face) {
    var f = F[i % F.length];
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * SC, SC);
    g.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore();
  }
  function shadow(g, x, y) { g.globalAlpha = 0.35; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(x, y, 20, 5, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  R.Honoka = {
    // 全体マップ（62_map.js の drawMap から）。pk = 紅の足もと、ahead = 道のりの少し先の点（歩いているとき）、moving = 二人が走っているか
    drawMap: function (g, ch, pk, ahead, moving, face, t) {
      var G = R.game, tk = G.talk, Fr = D && D.frames;
      if (!img || !Fr || ch !== 2) return;
      if (G.state === 'maptalk' && tk && tk.key === 'honoka_meet') {
        var k0 = -1, i; for (i = 0; i < tk.lines.length; i++) if (tk.lines[i].who === 'honoka') { k0 = i; break; }
        if (k0 < 0 || tk.i < k0) { tk.honT = null; return; }
        if (tk.honT == null) tk.honT = tk.T;
        var u = Math.min(1, (tk.T - tk.honT) / 50), tx = pk[0] + 96, sx = pk[0] + 520, x = sx + (tx - sx) * u, y = pk[1] - 30, ln = tk.lines[tk.i], mine = ln.who === 'honoka' && tk.inT >= 30;
        shadow(g, x, y);
        if (u < 1) { put(g, Fr.walk, (tk.T >> 2), x, y, -1); return; }      // 町のほうから歩いてくる
        if (mine && ln.face === 'guide') { put(g, Fr.point, Math.min(2, (tk.t >> 3) + 1), x, y, 1); return; }      // 島のほうを指さす
        if (mine && ln.pose === 'wave') { put(g, Fr.wave, (tk.t >> 3), x, y, -1); return; }
        if (mine && ln.pose === 'bow') { put(g, Fr.bow, Math.min(3, tk.t >> 3), x, y, -1); return; }
        put(g, Fr.idle, (tk.T >> 4), x, y, -1);
        return;
      }
      if (!G.honokaMet || G.state !== 'map') return;
      if (moving) { shadow(g, ahead[0], ahead[1] - 30); put(g, Fr.walk, (t >> 2), ahead[0], ahead[1] - 30, face); return; }      // 二人の少し前を歩く
      shadow(g, pk[0] + 70, pk[1] - 30); put(g, Fr.idle, (t >> 4), pk[0] + 70, pk[1] - 30, 1);      // 止まっているときは、紅の右で道の先を向いて立つ
    }
  };
})();
