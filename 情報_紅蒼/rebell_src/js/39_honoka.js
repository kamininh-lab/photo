// 梨之迫 ほのか（なしのさこ ほのか）。第3章（奄美大島）の案内役（2026-12-02 の要望「奄美大島についた後、梨之迫が主人公たちと出会い、島を案内してくれる設定に」）。
//   絵は 09_honoka_art.js（make_honoka.py が作る）。戦いには加わらない:
//     出会い … 第3章のマップで名瀬のマスに初めて着いたとき、会話 honoka_meet（65_talk.js。状態 'maptalk'、90_main.js）。最初の台詞から、町のほう（右）から歩いてくる
//     そのあと … 第3章のマップで、二人の少し前を歩いて道案内をする（G.honokaMet。つづきコードで第3章から再開したときも出る。64_save.js）
//     ステージの中 … 第1話（名瀬）の前の会話では、最初から蒼の右に立つ（40_stage.js の withHonoka）。最後の台詞のあと、近道へ右へ走っていく。
//                    ゴールのあとの会話では、ほのかの最初の台詞から、右から歩いてくる（draw。55_render.js の renderChars の会話のところから）
//   台詞の pose: wave 手をふる / bow 二人へおじぎ / bowAway 二人に背を向けて（係船柱へ）おじぎ / point 右を指さす / pointBack 左を指さす。face: 'guide' も右を指さす
(function () {
  'use strict';
  var R = window.REBELL, D = window.REBELL_HONOKA, img = null, SC = 1.5, SCW = 0.5;      // SC = マップの紅・蒼と同じ倍率（シートの背丈 62 点）。SCW = ステージの中（咲と同じ。背丈 約 31 ドット）
  if (D) { img = new Image(); img.src = D.img; }
  function put(g, F, i, x, y, face, sc) {
    var f = F[i % F.length]; sc = sc || SC;
    g.save(); g.imageSmoothingEnabled = false; g.translate(Math.round(x), Math.round(y)); g.scale(face * sc, sc);
    g.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); g.restore();
  }
  function shadow(g, x, y, k) { k = k || 1; g.globalAlpha = 0.35; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(x, y, 20 * k, 5 * k, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1; }
  // 話している台詞に合わせた姿: [コマの列, 何コマ目, 向き]。toward = 二人のいる向き（-1 = 左）。null = ふつうに立つ
  function pose(tk, toward) {
    var Fr = D.frames, ln = tk.lines[tk.i], mine = ln && ln.who === 'honoka' && tk.inT >= 30;
    if (!mine) return null;
    if (ln.face === 'guide' || ln.pose === 'point') return [Fr.point, Math.min(2, (tk.t >> 3) + 1), 1];      // 道の先（右）を指さす
    if (ln.pose === 'pointBack') return [Fr.point, Math.min(2, (tk.t >> 3) + 1), -1];      // 左（来た道）を指さす
    if (ln.pose === 'wave') return [Fr.wave, tk.t >> 3, toward];
    if (ln.pose === 'bow') return [Fr.bow, Math.min(3, tk.t >> 3), toward];
    if (ln.pose === 'bowAway') return [Fr.bow, Math.min(3, tk.t >> 3), -toward];      // 二人に背を向けて、おじぎ（天然）
    return null;
  }
  R.Honoka = {
    // 全体マップ（62_map.js の drawMap から）。pk = 紅の足もと、ahead = 道のりの少し先の点（歩いているとき）、moving = 二人が走っているか
    drawMap: function (g, ch, pk, ahead, moving, face, t) {
      var G = R.game, tk = G.talk, Fr = D && D.frames;
      if (!img || !Fr || ch !== 2) return;
      if (G.state === 'maptalk' && tk && tk.key === 'honoka_meet') {
        var k0 = -1, i; for (i = 0; i < tk.lines.length; i++) if (tk.lines[i].who === 'honoka') { k0 = i; break; }
        if (k0 < 0 || tk.i < k0) { tk.honT = null; return; }
        if (tk.honT == null) tk.honT = tk.T;
        var u = Math.min(1, (tk.T - tk.honT) / 50), tx = pk[0] + 96, sx = pk[0] + 520, x = sx + (tx - sx) * u, y = pk[1] - 30, ps = pose(tk, -1);
        shadow(g, x, y);
        if (u < 1) { put(g, Fr.walk, (tk.T >> 2), x, y, -1); return; }      // 町のほうから歩いてくる
        if (ps) { put(g, ps[0], ps[1], x, y, ps[2]); return; }
        put(g, Fr.idle, (tk.T >> 4), x, y, -1);
        return;
      }
      if (!G.honokaMet || G.state !== 'map') return;
      if (moving) { shadow(g, ahead[0], ahead[1] - 30); put(g, Fr.walk, (t >> 2), ahead[0], ahead[1] - 30, face); return; }      // 二人の少し前を歩く
      shadow(g, pk[0] + 70, pk[1] - 30); put(g, Fr.idle, (t >> 4), pk[0] + 70, pk[1] - 30, 1);      // 止まっているときは、紅の右で道の先を向いて立つ
    },
    // ステージの中の会話（55_render.js の renderChars から。g は主人公と同じ細かい層、座標はゲームのドット）
    draw: function (g, cam) {
      var G = R.game, tk = G.talk, p = G.pl, Fr = D && D.frames, i, k0 = -1, k1 = -1;
      if (!img || !Fr || !tk || !p || !G.S) return;
      for (i = 0; i < tk.lines.length; i++) if (tk.lines[i].who === 'honoka') { if (k0 < 0) k0 = i; k1 = i; }
      if (k0 < 0) return;
      var stay = !!G.S.withHonoka && tk.key === G.S.talk;      // ステージの前の会話: 最初から立っている
      if (!stay && tk.i < k0) { tk.honT = null; return; }
      if (tk.honT == null) tk.honT = tk.T;
      var tx = Math.max(cam + 22, Math.min(cam + R.W - 22, p.x + (stay ? 104 : 80))), u = stay ? 1 : Math.min(1, (tk.T - tk.honT) / 46), sx = cam + R.W + 16;
      var x = sx + (tx - sx) * u, y = p.y, F = Fr.idle, fi = tk.T >> 4, face = -1, ps = pose(tk, -1);
      if (stay && tk.i > k1) {      // 最後の台詞のあと: 近道へ、右へ走っていく
        if (tk.offT == null) tk.offT = tk.T;
        x = tx + (tk.T - tk.offT) * 2.4; F = Fr.walk; fi = tk.T >> 2; face = 1; y -= Math.abs(Math.sin((tk.T - tk.offT) * 0.4)) * 2;
        if (x > cam + R.W + 24) return;
      } else if (u < 1) { F = Fr.walk; fi = tk.T >> 2; y -= Math.abs(Math.sin((tk.T - tk.honT) * 0.4)) * 2; }      // 小走りで来る
      else if (ps) { F = ps[0]; fi = ps[1]; face = ps[2]; }
      else if (tk.lines[tk.i].who === 'honoka' && tk.t < 14) y -= Math.round(4 * Math.sin(Math.PI * tk.t / 14));      // 話しはじめに、ぴょこん
      g.save();
      g.globalAlpha = 0.25; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(x - cam, p.y, 8, 1.6, 0, 0, Math.PI * 2); g.fill(); g.globalAlpha = 1;
      g.restore();
      put(g, F, fi, x - cam, y, face, SCW);
    }
  };
})();
