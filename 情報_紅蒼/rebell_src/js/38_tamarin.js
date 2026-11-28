// たまりん（玉に乗った、竜の子）。第2章 第3話（喜入）の、ステージの前の会話 kiire で、カメラの光の中から現れ、最後に竜へ変身する。
//   絵は 09_tamarin_art.js（make_tamarin.py が作る。1 ドット = ゲームの 0.5 ドット、基準点は玉の下の中心）。
//   主人公と同じ細かい層に描く（55_render.js の renderChars の会話のところから）。正体は語らない（会話でも、ここでも）。
//   会話の間は G.fx・G.parts・G.flash が進まないので、演出はぜんぶ「その台詞に来てからのコマ数 n（= tk.t）」から、ここで描く。
//   台詞の旗（65_talk.js の R.TALKS）:
//     glow: true   … 二人の間に、白い光の玉が出る（カメラの光。だれが持っているかは決めない）
//     appear: true … 光の玉が二人の左へ移り、中から たまりん が出てくる（この台詞より前は、たまりんを描かない）
//     morph: true  … 変身。足もとの輪 → 白い影になって横へのびる → 白い円が広がって、画面ぜんぶが白くなる
//   口: draw（体。二人の立ち姿より奥）/ drawOver（光。二人より手前）/ hud（HUD の層に描く、広がる白い円）/ white（画面ぜんぶの白さ 0〜1。65_talk.js の drawTalk が HUD の層に塗る）/
//       tick（音。65_talk.js の updateTalk から、1 コマに 1 回）/ end（会話の終わり。65_talk.js の finish から）/ onStage（もう出てきているか）
(function () {
  'use strict';
  var R = window.REBELL, D = window.REBELL_TAMARIN, img = null, PI = Math.PI;
  var SC = ((D && D.scale) || 0.5) * 0.86, TINT = {}, carryT = -999;      // TINT = 白い影にしたコマ（名前ごとに 1 回だけ作る）。carryT = 変身の会話が終わった時刻（G.t）
  var DX = -40, FLOAT = 4;      // 立つ場所 = 紅（p.x）の 40 左。足もとの玉は、地面から 4 浮く
  var GREEN = '#7dffb0', ORANGE = '#f9b905';
  if (D) { img = new Image(); img.src = D.img; }

  function clamp01(v) { return v < 0 ? 0 : v > 1 ? 1 : v; }
  // 旗のある台詞の番号（無ければ -1）。会話ごとに 1 回だけ数える
  function flags(tk) {
    if (tk.tamF) return tk.tamF;
    var F = { glow: -1, appear: -1, morph: -1, any: false }, i, ln;
    for (i = 0; i < tk.lines.length; i++) {
      ln = tk.lines[i];
      if (ln.who === 'tamarin') F.any = true;
      if (ln.glow && F.glow < 0) F.glow = i;
      if (ln.appear && F.appear < 0) F.appear = i;
      if (ln.morph && F.morph < 0) F.morph = i;
    }
    tk.tamF = F; return F;
  }
  // 白い影（コマを白 1 色にぬった写し）
  function whiteOf(name, i, f) {
    var k = name + i, c = TINT[k];
    if (!c && img && img.complete && img.naturalWidth) {
      c = R.mk(f[2], f[3]); c.getContext('2d').drawImage(img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
      c = TINT[k] = R.tint(c, '#ffffff');
    }
    return c || null;
  }
  // コマを 1 枚描く。(x, y) = 玉の下の中心。sx・sy = 横・縦の倍率、wh = 白い影の濃さ（0〜1）
  function put(g, name, i, x, y, sx, sy, wh, alpha) {
    var f = D.frames[name][i], fc = D.facing[name] || 1, c;
    g.save(); g.translate(x, y); g.scale(fc * SC * sx, SC * sy);
    if (wh < 1) { g.globalAlpha = alpha; g.drawImage(img, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); }
    if (wh > 0) { c = whiteOf(name, i, f); if (c) { g.globalAlpha = alpha * wh; g.drawImage(c, -f[4], -f[5]); } }
    g.restore();
  }
  function glowBall(g, x, y, r, a) {      // 白い光の玉（まわりに緑の輪と、にじみ）
    if (r <= 0 || a <= 0) return;
    var gr = g.createRadialGradient(x, y, 0, x, y, r * 2.6);
    gr.addColorStop(0, 'rgba(255,255,255,' + a + ')'); gr.addColorStop(0.36, 'rgba(255,255,240,' + (0.9 * a) + ')'); gr.addColorStop(0.5, 'rgba(184,255,208,' + (0.55 * a) + ')'); gr.addColorStop(1, 'rgba(184,255,208,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(x, y, r * 2.6, 0, PI * 2); g.fill();
    g.globalAlpha = a; g.strokeStyle = '#b8ffd0'; g.lineWidth = 0.8; g.beginPath(); g.arc(x, y, r + 1.5, 0, PI * 2); g.stroke(); g.globalAlpha = 1;
  }
  function ringAt(g, x, y, r, col, a) {      // 足もとの輪（地面に寝かせた だ円）
    if (r <= 0 || a <= 0) return;
    g.globalAlpha = a; g.strokeStyle = col; g.lineWidth = 1.5; g.beginPath(); g.ellipse(x, y, r, r * 0.26, 0, 0, PI * 2); g.stroke(); g.globalAlpha = 1;
  }

  R.Tamarin = {
    // 体（立ち姿・出てくるところ・変身の白い影）。R.talkChars の前に呼ぶ（二人の奥）
    draw: function (g, cam) {
      var G = R.game, tk = G.talk, p = G.pl;
      if (!img || !D || !tk || tk.vs) return;
      var F = flags(tk); if (!F.any) return;
      var ln = tk.lines[tk.i], n = tk.t, x = p.x + DX - cam, gy = p.y, y = gy - FLOAT + Math.sin(tk.T * 0.07) * 1.5;
      var started = tk.inT >= 30, speaking = started && tk.outT < 0 && ln.who === 'tamarin';
      if (F.appear >= 0 && (tk.i < F.appear || !started)) return;      // まだ出ていない
      var name = 'right', fi = 0, sx = 1, sy = 1, wh = 0, a = 1, sh = 1;
      if (tk.i === F.appear && n < 32) {      // 光の玉の中から: 白い影 → もとの色、小さい → もとの大きさ
        if (n < 18) return;
        var u = R.ease((n - 18) / 14); name = 'jump'; fi = 1; sx = sy = 0.3 + 0.7 * u; wh = 1 - u; y = gy - FLOAT - 12 * (1 - u); sh = u;
      } else if (tk.i === F.morph && started) {      // 変身
        name = 'aura';
        if (n >= 20) { var v = clamp01((n - 20) / 30); wh = n >= 50 ? 1 : R.ease(v); sx = 1 + 0.6 * R.ease(v); sy = 1 - 0.08 * v; }
        if (n >= 50) a = clamp01(1 - (n - 50) / 10);      // 白い円の中へとける
      } else if (speaking) {
        if (ln.face === 'fight') { name = 'cheer'; fi = (tk.T >> 3) % 2; }
        else { name = 'idle'; fi = (tk.T >> 4) % 2; }
        if (n < 14) y -= Math.round(4 * Math.sin(PI * n / 14));      // 話しはじめに、ぴょこん
      }
      g.save();
      g.globalAlpha = 0.25 * sh * a; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(x, gy, 7 * sx, 1.6, 0, 0, PI * 2); g.fill(); g.globalAlpha = 1;
      g.restore();
      if (a > 0) put(g, name, fi, x, y, sx, sy, wh, a);
    },
    // 二人の立ち姿より手前に出す光: カメラの光の玉・足もとの輪。R.talkChars のあとに呼ぶ
    drawOver: function (g, cam) {
      var G = R.game, tk = G.talk, p = G.pl;
      if (!tk || tk.vs) return;
      var F = flags(tk); if (F.glow < 0 && F.morph < 0) return;
      var n = tk.t, started = tk.inT >= 30, cx = p.x + 25 - cam, cy = p.y - 20, tx = p.x + DX - cam, ty = p.y - 16, pulse = 1 + 0.08 * Math.sin(tk.T * 0.3);
      g.save();
      if (started && F.glow >= 0 && tk.i >= F.glow && (F.appear < 0 || tk.i <= F.appear)) {
        if (tk.i === F.glow) glowBall(g, cx, cy, (2 + 8 * clamp01(n / 24)) * pulse, 1);
        else if (F.appear < 0 || tk.i < F.appear) glowBall(g, cx, cy, 10 * pulse, 1);      // 早く進められても、玉は出たまま
        else if (n < 40) {      // たまりんの立つ場所へ移り、中から出てきたら消える
          var u = R.ease(clamp01(n / 24)), fa = n < 26 ? 1 : clamp01(1 - (n - 26) / 14);
          glowBall(g, cx + (tx - cx) * u, cy + (ty - cy) * u, (10 + (n > 16 ? (n - 16) * 0.5 : 0)) * pulse, fa);
        }
      }
      if (started && tk.i === F.morph) {
        var gy = p.y;
        if (n < 60) {      // 足もとの輪（緑と橙が、ずれて広がる）
          var k1 = clamp01(n / 20), k2 = clamp01((n - 6) / 20);
          ringAt(g, tx, gy, 6 + 34 * R.ease(k1), GREEN, 0.9 * (n < 44 ? 1 : clamp01(1 - (n - 44) / 16)));
          if (n >= 6) ringAt(g, tx, gy, 6 + 34 * R.ease(k2), ORANGE, 0.8 * (n < 44 ? 1 : clamp01(1 - (n - 44) / 16)));
          if (n >= 20) glowBall(g, tx, gy - 18, 6 + (n - 20) * 0.45, clamp01((n - 20) / 12) * 0.9);
        }
      }
      g.restore();
    },
    // HUD の層（1920x1080）に描く光: 変身の白い円（毎コマ +14 ドット。n = 80 で、いちばん遠い画面の角までとどく）。65_talk.js の drawTalk が、会話の帯の前に呼ぶ。
    //   世界の層に描くと、会話の間の暗がりと画面のふちの影がかぶって灰色に見えるので、その上に描く
    hud: function (g) {
      var G = R.game, tk = G.talk, p = G.pl;
      if (!tk || tk.vs || tk.outT >= 0 || tk.inT < 30) return;
      var F = flags(tk), n = tk.t; if (tk.i !== F.morph || n < 50) return;
      var x = (p.x + DX - (R.viewCam || 0)) * 4, y = (p.y - 18 + (R.viewOy || 0)) * 4, r = (20 + (n - 50) * 14) * 4;
      g.save();
      g.fillStyle = '#ffffff'; g.beginPath(); g.arc(x, y, r, 0, PI * 2); g.fill();
      g.globalAlpha = 0.6; g.strokeStyle = GREEN; g.lineWidth = 12; g.beginPath(); g.arc(x, y, r + 8, 0, PI * 2); g.stroke();
      g.globalAlpha = 0.5; g.strokeStyle = ORANGE; g.lineWidth = 6; g.beginPath(); g.arc(x, y, r + 22, 0, PI * 2); g.stroke();
      g.restore();
    },
    // たまりんが、もう出てきているか（65_talk.js の talkChars が、紅をたまりんのほうへ向かせるのに使う）
    onStage: function (tk) {
      if (!tk || tk.vs || !D) return false;
      var F = flags(tk); if (!F.any || F.appear < 0) return false;
      return tk.i > F.appear || (tk.i === F.appear && tk.t >= 18);
    },
    // 画面ぜんぶの白さ（0〜1）。変身の最後と、その会話の終わり（飛ばしたときも）。次の場面（空の会話）の頭 40 コマは、白から引く
    white: function () {
      var G = R.game, tk = G.talk, w = 0, d = G.t - carryT;
      if (d >= 0 && d < 40) w = 1 - d / 40;
      if (!tk) return w;
      var F = flags(tk); if (F.morph < 0) return w;
      if (tk.i === F.morph && tk.inT >= 30) w = Math.max(w, clamp01((tk.t - 66) / 12));      // n >= 78 で 1
      if (tk.outT >= 0) w = Math.max(w, clamp01(tk.outT / 30));
      return w;
    },
    // 音（1 コマに 1 回、updateTalk から。描くほうでは鳴らさない）
    tick: function (tk) {
      var F = flags(tk), n = tk.t;
      if (tk.i === F.glow && n >= 1 && !tk.sndG) { tk.sndG = true; R.snd('checkpoint'); }
      if (tk.i === F.appear && n >= 18 && !tk.sndA) { tk.sndA = true; R.snd('pickup'); }
      if (tk.i === F.morph) {
        if (n >= 1 && !tk.sndM) { tk.sndM = true; R.snd('levelup'); }
        if (n >= 50 && !tk.sndR) { tk.sndR = true; R.snd('roar'); }
      }
    },
    // 会話の終わり（finish から。G.talk を消す前）: 変身の会話なら、次の場面を白から始める
    end: function (tk) { if (tk && flags(tk).morph >= 0) carryT = R.game.t; }
  };
})();
