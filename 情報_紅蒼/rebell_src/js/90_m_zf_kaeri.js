// 寄り道「ふたつの空席」（第5章の外伝「月の裏側」のあと）: 大倉 咲とひなたが、空の星砂号で、崩れる月の基地から地球へ帰る、3D の脱出飛行。STAGES[41]。
//   R.Kaeri（50_game.js の R.shooterOf が S.shooter === 'kaeri' で選ぶ）。
//   2027-01-01 の要望:「第5章の最後のステージに寄り道ステージを別ファイルで作成してほしい。Blender及びUnityで作成し、残ったメンバーで地球に帰還するステージである。SF映画さながらの脱出ゲームにしてほしい。ファイルは別ファイルにHTMLで」「疾走感あるゲームに」
//     ユーザーが決めたこと: 乗るのは咲とひなた。地図につないで公開すること。題は作り手の案（仮）。
//     紅と蒼の生死と、残ったわけは、どこにも書かない。
//   3D は Unity で作ってある。それを Web へ書き出し、画面の字・操作・曲といっしょに、1 つの HTML（homeward.html）に組んである（rebell_src/stages/kaeri・unity/kaeri・tools/make_kaeri.py）。
//   ここは入口だけ（90_m_ze_saiten.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第5章のマップの枝道のマスへ。
//   続きの場面・見つけた灯・好みは、homeward.html がこの端末に覚える（localStorage の rebell_kaeri1・kaeri_tsuzuki・kaeri_konomi。つづきコードには入らない）。評価は本体のセーブ（r41）に入る。
//   番号の決まり: STAGES[41] で固定（62_map.js の CH[4].SIDES・セーブの r41）。**セーブの表（64_save.js の NST = 42）は、これでいっぱい。つぎのステージを足す前に、版を上げる。** ファイルの名前は 90_m_ze_saiten.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var HOSHI = ['四等星', '三等星', '二等星', '一等星'], RANKS = ['C', 'B', 'A', 'S'], NAN = ['やさしい', 'ふつう', 'むずかしい'];      // ページの星 → 本体の評価
  var TYPE = 'rebell-kaeri', PAGE = 'homeward.html', KEY = 'rebell_kaeri1', NA = 13;      // NA = 帰り道の灯の数
  var BA = ['', '月の谷', '帝国の艦隊', '月のふち', '大気圏', '志布志湾'];      // 途中の場面（1〜5）→ 言葉
  var IDX = R.STAGES.length;      // このステージの番号（41）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン（×）: 読みこみの間と、表示が止まった時だけ、右下に出す。始められるようになったら消す（ページの題・ひと休み・落第・成績に「地図へもどる」がある）。
  //   1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る
  var BTN = '×', BTN_TITLE = 'REBELL へもどる', BTN2 = 'もう一度おすと REBELL へもどります', ARM = 240, bw = 24;
  function close() { if (box && box.parentNode) box.parentNode.removeChild(box); box = null; fr = null; btn = null; try { window.focus(); } catch (e) { } }
  function muted() { try { return !!(window.REBELL_AUDIO && window.REBELL_AUDIO.isMuted()); } catch (e) { return false; } }      // 本体で音を消している（M キー）
  function setMuted(b) { try { var A = window.REBELL_AUDIO; if (A && A.setMuted && A.isMuted() !== b) A.setMuted(b); } catch (e) { } }
  function tell(msg) { try { if (fr && fr.contentWindow) fr.contentWindow.postMessage(msg, '*'); } catch (e) { } }
  function calm() { if (!btn) return; btn.textContent = BTN; btn.style.width = bw + 'px'; btn.style.padding = '0'; btn.style.opacity = '.7'; }
  function tick() {
    if (!Z) return;
    Z.t++; if (Z.arm > 0 && --Z.arm === 0) calm();
    var mu = muted(); if (mu !== Z.mute) { Z.mute = mu; tell({ type: TYPE, event: 'mute', muted: mu }); }      // 本体のほうで M をおした: ページの音も合わせる
  }
  function open() {
    close();
    box = document.createElement('div');
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#05060d;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#05060d;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#f6f3e8;background:rgba(5,6,13,.82);border:1px solid #d8b36a;border-radius:4px;cursor:pointer;opacity:.7;';
    b.onclick = function () {      // 2 回おして戻る（1 回目は、字が変わるだけ。キーがまたページへ届くように、戻しておく）
      if (!Z) return;
      if (Z.arm > 0) { quit(); return; }
      Z.arm = ARM; b.textContent = BTN2; b.style.width = 'auto'; b.style.padding = '0 8px'; b.style.opacity = '1';
      try { b.blur(); f.focus(); } catch (e) { }
    };
    box.appendChild(b);
    document.body.appendChild(box);
    try { f.focus(); } catch (e) { }
  }
  function quit() {      // 途中でやめる: 外伝のマスからの枝道のマスへ（開けなければタイトルへ）。続きの場面は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、sure = すれすれの数、ren = いちばん長い連続、kaeshi = 返した弾、tomo = 灯、yabure = やぶれた布、ochita = 落ちた数、toku = 得点、lv = 難しさ、half = 途中の場面から始めた
  //   hoshi（0 四等星 〜 3 一等星）は、ページの成績（stages/kaeri/main.js の seisekiTukuru）と同じ決まり。一等星は、一度も落ちずに 5000 点。途中の場面からは、二等星まで
  function tidy(d) {
    d = d || {}; var o = num(d.ochita, 999), p = num(d.toku, 99999), h = !!d.half, s = p >= 5000 && o === 0 && !h ? 3 : p >= 3300 ? 2 : p >= 1500 ? 1 : 0;
    return { hoshi: s, rank: RANKS[s], toku: p, time: num(d.time, 59999), sure: num(d.sure, 9999), ren: num(d.ren, 9999), kaeshi: num(d.kaeshi, 9999), tomo: num(d.tomo, NA), yabure: num(d.yabure, 999), ochita: o, lv: num(d.lv, 2), half: h };
  }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.rec) note(d.rec);
    if (d.event === 'ready' || d.event === 'trouble') { if (btn) btn.style.display = d.event === 'ready' ? 'none' : ''; }
    else if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 成績が決まった: すぐ覚える（このあと、どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 灯の数と、続きの場面を、マップの説明に出す ----
  function bits(v) { v = num(v, 8191); for (var n = 0; v; v >>= 1) n += v & 1; return n; }
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.tomo, NA); rec = { tomo: rec ? Math.max(rec.tomo, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: num(q.run, 5) }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null, q = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); q = JSON.parse(window.localStorage.getItem('kaeri_tsuzuki') || 'null'); } catch (e) { }
    if (d && typeof d === 'object' || q && typeof q === 'object') note({ tomo: d ? bits(d.tomo) : 0, clear: d && d.clear, run: q && typeof q === 'object' ? q.n : 0 });
  }
  function words(base) {
    if (!rec || !(rec.tomo || rec.clear || rec.run)) return base;
    return [rec.run ? BA[rec.run] + 'まで来た。つづきから飛べる。' : rec.clear ? '港の灯は、今夜も消さずにある。' : base[0], rec.clear ? rec.tomo >= NA ? '帰り道の灯は、十三ぜんぶ見つけた。' : '帰り道の灯は、十三のうち ' + rec.tomo + ' つ見つけた。' : base[1]];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[4].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夜明けの港に帰った星砂号（09_kaeri_art.js）。動くのは、朝日の息・水のきらめき・港の灯 ----
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function glow(F, x, y, r, c, a) { var g = F.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); g.addColorStop(0.35, 'rgba(' + c + ',' + (a * 0.4).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); F.fillStyle = g; F.fillRect(x - r, y - r, r * 2, r * 2); }
  function art() { var A = window.REBELL_KAERI, k; if (!im && A) { im = {}; for (k in A) { im[k] = new Image(); im[k].src = A[k]; } } return im; }
  function ok(q) { return !!(q && q.complete && q.naturalWidth); }
  R.Kaeri = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'kaeri'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; art();      // 絵を先に読んでおく
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, A = art(), i, u, v, x, y, s, a, k;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#05060d'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!A || !ok(A.minato)) { F.fillStyle = '#4a3a52'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.imageSmoothingEnabled = true; F.drawImage(A.minato, 0, 0, W, H); F.globalCompositeOperation = 'lighter';
      glow(F, 244, 69, 74 + Math.sin(t * 0.011) * 5, '255,196,130', 0.20 + 0.05 * Math.sin(t * 0.015));      // 朝日
      for (i = 0; i < 70; i++) {      // 水のきらめき（沖の線 y 101 から、岸壁まで。朝日の下に集まる）
        u = Math.pow(star(i + 400), 1.4); x = 244 + (star(i + 430) - 0.5) * (30 + u * 190); y = 102 + u * 58; s = (1.2 + u * 5) * (0.6 + star(i + 450)); a = 0.5 * Math.pow(Math.max(0, Math.sin(t * (0.02 + 0.016 * star(i + 470)) + i * 1.9)), 3); if (a < 0.02 || x > 290 && y > 104) continue;
        F.globalAlpha = a; F.fillStyle = '#ffe2bd'; F.fillRect(x - s / 2, y, s, u > 0.5 ? 0.7 : 0.45);
      }
      F.globalAlpha = 1; glow(F, 107, 81, 15 + Math.sin(t * 0.05), '255,240,205', 0.42 + 0.10 * Math.sin(t * 0.05));      // 港の灯。消さずにある
      F.globalCompositeOperation = 'source-over'; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    faces: function () { var A = art(); return A && ok(A.hinata) && ok(A.saki) ? [A.hinata, A.saki] : null; },      // クリア画面の顔（60_hud.js の picFrame）
    // クリア画面の評価。行の名前は、ページの採点表と同じ
    grade: function () {
      var r = res || tidy({ lv: 1 }), up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['帰り道の明るさ', HOSHI[r.hoshi] + '（' + NAN[r.lv] + '）', r.hoshi],
        ['すれすれ', r.sure + ' 回', up(r.sure, 90, 45, 15)],
        ['帰り道の灯', r.tomo + ' / ' + NA, up(r.tomo, 13, 8, 3)],
        ['落ちた', r.ochita + ' 回', r.ochita <= 0 ? 3 : r.ochita <= 2 ? 2 : r.ochita <= 5 ? 1 : 0],
        ['かかった時間', r.half ? '途中の場面から' : clock(r.time), r.half || !r.time ? 0 : r.time <= 330 ? 3 : r.time <= 390 ? 2 : r.time <= 480 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする
    debugClear: function (o) { var d = { time: 352, sure: 64, ren: 17, kaeshi: 18, tomo: 9, yabure: 6, ochita: 1, toku: 3900, lv: 1, half: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'kaeri', ch: 5, side: true, shooter: 'kaeri', title: '寄り道　ふたつの空席', sub: 'SIDE TRIP  -  TWO EMPTY SEATS', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
