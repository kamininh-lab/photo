// 紅（くれない）と蒼（あおい）の絵。
// 用意されたスプライトシートから切り出したコマ（06_sprites.js）を読み込み、1 コマずつ使えるようにする。
// 2026-12-14 から、ユーザーが細かく直した 96 コマのシート（tools/make_sprites.py の冒頭に並びの説明）。組の名前は前のまま。
// シートの 1 ドットはゲームの 0.5 ドット（ゲームの画面より細かいので、キャラだけ高解像度で描く）。
(function () {
  'use strict';
  var R = window.REBELL;
  R.SPR = {};                 // 敵やアイテムの絵（30_enemies.js）もここに入る
  R.CHAR_K = 0.5;             // シートの 1 ドット = ゲームの 0.5 ドット
  R.CHAR_MID = 17;            // 体の中心の高さ（ゲームのドット数）。回転の軸やエフェクトの位置に使う

  // 立ちポーズ。シートの待機・構えのコマは 1 枚ごとに絵が少しずつ違い、順に回すとちらつくので、
  // きれいな 1 枚を選び、呼吸の動き（体と頭を 1 ドットずつ沈める）をプログラムで付ける。
  //   i = 使うコマ、knee・neck = 体を分ける高さ（足元からのドット数。ひざの上・首）、len = 呼吸 1 回のフレーム数
  //   2026-12-14: ユーザーが細かく直した新しいシート（96 コマ）に合わせて測り直した（待機 = シートの 0、構え = シートの 7）
  R.STAND = {
    kurenai: { idle: { i: 0, knee: 17, neck: 45, len: 132 }, stance: { i: 2, knee: 15, neck: 40, len: 76 } },
    aoi: { idle: { i: 0, knee: 18, neck: 45, len: 132 }, stance: { i: 2, knee: 14, neck: 38, len: 76 } }
  };
  // 呼吸の段階 → [体の沈み, 頭の沈み]。体が先に沈み、頭が少し遅れてついてくる（戻るときも同じ）
  R.breath = function (st, t) {
    var u = (t % st.len) / st.len;
    return u < 0.30 ? [0, 0] : u < 0.39 ? [1, 0] : u < 0.80 ? [1, 1] : u < 0.89 ? [0, 1] : [0, 0];
  };

  // 1 コマ = { c: 絵, w, h, ox, oy: 基準点（体の中心・足元）, tint: 単色版の置き場 }
  function slice(img, f) {
    var c = R.mk(f[2], f[3]);
    c.getContext('2d').drawImage(img, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]);
    return { c: c, w: f[2], h: f[3], ox: f[4], oy: f[5], tint: {} };
  }
  // 2 人ぶんの絵を読み込み、終わったら done() を呼ぶ
  R.loadChars = function (done) {
    var S = window.REBELL_SPRITES || {}, whos = ['kurenai', 'aoi'], left = whos.length;
    function fin() { if (--left === 0) done(); }
    whos.forEach(function (who) {
      var img = new Image();
      img.onload = function () {
        var out = {}, fr = S[who].frames;
        for (var g in fr) out[g] = fr[g].map(function (f) { return slice(img, f); });
        R.SPR[who] = out; fin();
      };
      img.onerror = function () {
        var el = document.getElementById('err'); if (el) el.textContent += 'スプライトを読み込めませんでした: ' + who + '\n';
        fin();
      };
      if (S[who]) img.src = S[who].img; else img.onerror();
    });
  };
  // 外伝（騎士だったころの黒瀬）の絵: 帝国騎士のシートのコマ（09_kknight_art.js）。
  //   R.SPR.kknight = 黒瀬（紫の光を金色に替えたもの。紅と同じ組の名前）、R.SPR.kcap = 追っ手の隊長（シートの色のまま。54_kcaptain.js）
  R.STAND.kknight = { idle: { i: 0, knee: 15, neck: 57, len: 132 }, stance: { i: 1, knee: 15, neck: 55, len: 76 } };      // 2026-12-14: 96 コマの絵（背丈 73。前は 80）に合わせた
  function goldify(img) {      // 紫の光（赤と青が強く、緑が弱い、明るい画素）を金色に（make_kknight.py の to_gold と同じ式）
    var c = R.mk(img.width, img.height), g = c.getContext('2d'); g.drawImage(img, 0, 0);
    var d = g.getImageData(0, 0, c.width, c.height), a = d.data, i, r, gg, b, l;
    for (i = 0; i < a.length; i += 4) {
      r = a[i]; gg = a[i + 1]; b = a[i + 2];
      if (a[i + 3] && b > 110 && r > 90 && gg < r - 20 && gg < b - 30) { l = (r + gg + b) / 3; a[i] = Math.min(255, l * 1.35 + 40); a[i + 1] = Math.min(255, l * 1.05 + 18); a[i + 2] = l * 0.35; }
    }
    g.putImageData(d, 0, 0); return c;
  }
  R.loadKKnight = function (done) {
    var D = window.REBELL_KKNIGHT; if (!D) { done(); return; }
    var img = new Image();
    img.onload = function () {
      var gold = goldify(img), a = {}, b = {}, g;
      for (g in D.frames) { a[g] = D.frames[g].map(function (f) { return slice(gold, f); }); b[g] = D.frames[g].map(function (f) { return slice(img, f); }); }
      R.SPR.kknight = a; R.SPR.kcap = b; done();
    };
    img.onerror = function () { done(); };
    img.src = D.img;
    if (D.faces) Object.keys(D.faces).forEach(function (k) { var im = new Image(); im.src = D.faces[k]; R.IMG['kkFace_' + k] = im; });
  };
  // 外伝に出る二人の帝国騎士（2026-12-05。09_imperial2_art.js、make_imperial2.py）: R.SPR.noma = 野間舌卿（白衣。中ボス、54_noma.js）、R.SPR.kado = 角崎卿（会話の場面に立つだけ）。
  //   顔のアイコン（戦いの体力の帯の左）は R.IMG.nomaIcons
  R.loadImperial2 = function (done) {
    var list = [['noma', window.REBELL_NOMA], ['kado', window.REBELL_KADO]].filter(function (q) { return q[1]; }), left = list.length;
    if (!left) { done(); return; }
    list.forEach(function (q) {
      var img = new Image();
      img.onload = function () { var o = {}, k = q[1].k || 1; for (var g in q[1].frames) o[g] = q[1].frames[g].map(function (f) { var s = slice(img, f); s.k = k; return s; }); R.SPR[q[0]] = o; if (--left === 0) done(); };      // k = シートの 1 ドットを何ドットで描くか（野間舌卿は 2026-12-14 から 0.6。54_noma.js の put）
      img.onerror = function () { if (--left === 0) done(); };
      img.src = q[1].img;
    });
    if (window.REBELL_NOMA && window.REBELL_NOMA.icons) { var ic = new Image(); ic.src = window.REBELL_NOMA.icons; R.IMG.nomaIcons = ic; }
  };
  // 外伝のあいだだけ、紅の絵・立ちポーズ・名前を、騎士の黒瀬のものに替える（動きのしくみは紅のまま。90_main.js が毎フレーム呼ぶ）
  var SKIN = null;
  R.setSkin = function (on) {
    on = !!(on && R.SPR.kknight);
    if (on === !!SKIN) return;
    if (on) { SKIN = { spr: R.SPR.kurenai, st: R.STAND.kurenai, nm: R.NAMES && R.NAMES.kurenai }; R.SPR.kurenai = R.SPR.kknight; R.STAND.kurenai = R.STAND.kknight; if (R.NAMES) R.NAMES.kurenai = '？？？'; }      // 外伝では名前を伏せる（2026-12-03）
    else { R.SPR.kurenai = SKIN.spr; R.STAND.kurenai = SKIN.st; if (R.NAMES) R.NAMES.kurenai = SKIN.nm; SKIN = null; }
  };
  R.skinOn = function () { return !!SKIN; };
  // コマを取り出す（番号がはみ出したら最後のコマ）
  R.frame = function (who, group, i) { var a = R.SPR[who][group]; return a[i < a.length ? i : a.length - 1]; };
  // 単色で塗りつぶしたコマ（被弾の白フラッシュ、残像）。一度作ったら使い回す
  R.tinted = function (f, col) { return f.tint[col] || (f.tint[col] = R.tint(f.c, col)); };
  // コマを描く。(x, y) = 基準点を置く位置、k = シートの 1 ドットを何ドットで描くか、face = 向き（1 / -1）
  R.drawFrame = function (g, f, x, y, k, face, col) {
    var c = col ? R.tinted(f, col) : f.c;
    g.save(); g.translate(x, y); g.scale((face || 1) * k, k);
    g.drawImage(c, -f.ox, -f.oy); g.restore();
  };
})();
