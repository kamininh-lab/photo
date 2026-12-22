// 手ごたえ（2026-12-22 の要望「動きと演出の手ごたえ」）: 当たった瞬間の止まり・体力が減ったときの赤いふち・画面の切りかわり。
//   R.Feel.hit(n, force) … つぎの n コマ、ステージの時を止める。自分の作りを持つステージのうち、止まりが無かった所で使う
//        （ふつうのステージは G.hitstop、喜入・ガン・ローグ・サバイバル・防衛・内之浦は、自分の止まりを持っている。歌合は、曲と合わせるので止めない）。
//        当てつづけても止まりっぱなしにならないように、使える量に限りがある（多くても、全体の 2 割まで）。force = 傷を受けたとき（かならず止まる）
//   R.Feel.hold(sh)      … 90_main.js が、ステージを 1 コマ進める前に聞く。true なら進めない。そのあいだに押したボタンは、つぎのコマへ送る。ポーズは、すぐ効く
//   R.Feel.hp(key, k, me) … 体力の表示が、描くたびに残りの割合（0〜1）を知らせる。減ったら、画面のふちが赤く光って消える。
//        me = true（いま動かしている子）なら、残りが 2.5 割を切っているあいだ、ゆっくり光る
//   R.Feel.edge(g, x, w) … 赤いふちを描く（世界の絵の上、表示の下）。x・w = 戦場の左はしと幅
//   R.Feel.snap(cv)・wipe(g) … 題・マップ・ステージ・物語の画面が入れかわるとき、紅と蒼の線が左から右へ通りぬけて、つぎの画面が開く（0.4 秒）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var FUEL = 9, CLOSE = 9, SHUT = 2, OPEN = 13, SLANT = 260, DARK = '#0d0826';
  var T = 0, stop = 0, cool = 0, fuel = FUEL;      // 止まり: あと何コマか・つぎに止められるまで・使える量
  var seen = {}, glow = 0, lowT = -99, art = null;      // 赤いふち: 覚えた残り・光の強さ・残りが少ないと聞いたとき・ふちの絵
  var now = null, wt = 99, need = false, old = null;      // 切りかわり: いまの画面の種類・始まってからのコマ・前の画面を写すか・写した絵

  function kind() {
    var s = G.state;
    if (s === 'logo' || s === 'pv') return null;      // ロゴと PV は、自分の出し入れを持っている
    if (s === 'map' || s === 'maptalk') return 'map' + (G.map && G.map.ch || 0);
    if (s === 'talk' || s === 'play' || s === 'shoot' || s === 'pause' || s === 'gameover' || s === 'clear') return 'stage' + G.stageIdx;
    return s;
  }
  function edgeArt() {      // ふちの赤（小さく描いておいて、引きのばす）
    var c = R.mk(240, 135), g = c.getContext('2d');
    [[0, 0, 24, 0], [240, 0, 216, 0], [0, 0, 0, 16], [0, 135, 0, 117]].forEach(function (q) {
      var r = g.createLinearGradient(q[0], q[1], q[2], q[3]);
      r.addColorStop(0, 'rgba(255,44,72,0.9)'); r.addColorStop(0.35, 'rgba(255,34,64,0.34)'); r.addColorStop(1, 'rgba(255,34,64,0)');
      g.fillStyle = r; g.fillRect(0, 0, 240, 135);
    });
    return c;
  }
  function slab(g, x0, x1, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x0 + SLANT, 0); g.lineTo(x1 + SLANT, 0); g.lineTo(x1, 1080); g.lineTo(x0, 1080); g.closePath(); g.fill(); }

  R.Feel = {
    frame: function () {      // 1 コマごと（90_main.js の update の終わり）
      T++; if (cool > 0) cool--; fuel = Math.min(FUEL, fuel + 0.15);
      glow = glow < 0.02 ? 0 : glow * 0.9;
      if (G.state !== 'shoot') stop = 0;
      if (wt < 99) wt++;
      var k = kind(); if (k !== now) { if (k && now) { wt = 0; need = true; } now = k; }
    },
    hit: function (n, force) {
      if (!force) { if (cool > 0) return; n = Math.min(n, Math.floor(fuel)); }
      if (n > stop) { fuel = Math.max(0, fuel - (n - stop)); stop = n; }
    },
    hold: function (sh) {
      if (stop <= 0) return false;
      if (I.hit.pause || (sh.paused && sh.paused())) { stop = 0; return false; }
      if (--stop <= 0) cool = 10;
      for (var a in I.hit) if (I.hit[a] && a !== 'mute' && a !== 'bloom') I.tap(a);      // 音（M）と光のにじみ（B）は、止まっていても 90_main.js がもう受けとっている。送ると、止まりの長さだけ何度も切りかわる
      return true;
    },
    hp: function (key, k, me) {
      var id = G.stageIdx + '/' + key, q = seen[id];
      if (me && k > 0 && k <= 0.25) lowT = T;
      if (q && T - q[1] <= 30 && k < q[0] - 0.004) glow = Math.max(glow, Math.min(0.85, 0.35 + (q[0] - k) * 1.6));
      seen[id] = [k, T];
    },
    edge: function (g, x, w) {
      var a = glow; if (T - lowT < 8) a = Math.max(a, 0.2 + 0.16 * Math.sin(T * 0.07));
      if (a < 0.02) return;
      art = art || edgeArt(); g.save(); g.globalAlpha = a; g.imageSmoothingEnabled = true; g.drawImage(art, x || 0, 0, w || 1920, 1080); g.restore();
    },
    busy: function () { return wt < CLOSE + SHUT + OPEN; },      // 切りかわりの途中か（題とマップのボタンは、そのあいだ しまっておく）
    snap: function (cv) {      // 描きはじめる前（まだ、前の画面が残っている）
      if (!need) return;
      need = false; if (wt >= CLOSE || !cv.width) return;
      old = R.mk(cv.width, cv.height); old.getContext('2d').drawImage(cv, 0, 0);
    },
    wipe: function (g) {
      var u, x;
      if (wt >= CLOSE + SHUT + OPEN) { old = null; return; }
      g.save();
      if (wt < CLOSE) {      // 閉じる: 前の画面の上を、左から
        u = wt / CLOSE; x = -SLANT - 110 + u * u * (1920 + SLANT + 110);
        if (old) { g.imageSmoothingEnabled = false; g.drawImage(old, 0, 0, 1920, 1080); }
        slab(g, -SLANT - 2000, x, DARK); slab(g, x, x + 46, '#ff3f6e'); slab(g, x + 58, x + 104, '#2fd4ff');
      } else {      // 開く: つぎの画面が、左から見えてくる
        old = null; u = Math.max(0, wt - CLOSE - SHUT) / OPEN; x = -SLANT + (1 - (1 - u) * (1 - u)) * (1920 + SLANT + 110);
        slab(g, x, 4000, DARK); if (u > 0) { slab(g, x - 46, x, '#2fd4ff'); slab(g, x - 104, x - 58, '#ff3f6e'); }
      }
      g.restore();
    }
  };
})();
