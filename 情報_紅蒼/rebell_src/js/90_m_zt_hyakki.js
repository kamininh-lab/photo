// 外伝「百鬼一矢」（第4章 第3話 与論城跡の枝道。百合ヶ浜のあと）: 月がむらさきに染まった夜。仮面の弓使いが、城跡の石垣の上から、沖より迫る魔物を、曲がる矢で射ぬいて、眠る島の灯を守る 3D の狙撃。STAGES[55]。題は仮。
//   R.Hyakki（50_game.js の R.shooterOf が S.shooter === 'hyakki' で選ぶ）。
//   2027-01-03 の要望:「与論ステージの外伝として、この陰陽師のキャラが登場するステージをお願いしたい。内容は弓で迫ってくる魔物を撃ち抜くシューティングゲームである。内容はblenderとUnityを駆使して、より狙撃する楽しさを全面的に推すステージを作成せよ。」
//     ユーザーが決めたこと（カード）: 島を守るわけは言わない（聞かれても、軽口ではぐらかす。結びに一度だけ、だまる）。ほか（題・八つの段・魔物・台詞・曲・弓の札の印）は、作り手の案。
//     だから、ここ（マップの説明・クリア画面）でも、この人の名や素性は言わない。この断片は index.html に入って、だれでも読めるので、ここにも書かない。ゲームの中の名は「？？？」。
//   人・魔物・景色は Blender、動かすのは Unity。それを Web へ書き出し、画面の字・操作・曲といっしょに、1 つの HTML（one_arrow.html）に組んである（rebell_src/stages/hyakki・unity/hyakki・tools/make_hyakki.py）。
//   ここは入口だけ（90_m_ze_saiten.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップの枝道のマスへ。
//   続きの段・弓の札の印・好みは、one_arrow.html がこの端末に覚える（localStorage の rebell_hyakki1・hyakki_tsuzuki・hyakki_konomi。つづきコードには入らない）。評価（C〜S）は本体のセーブ（r55）に入る。
//   番号の決まり: STAGES[55] で固定（62_map.js の CH[3].SIDES・セーブの r55）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var KURAI = ['見習射手', '月夜の射手', '名手', '弓の名人', '弓の鬼', '百鬼一矢'], RANKS = ['C', 'C', 'B', 'A', 'S', 'S'];      // 弓の位（ついた印の数 0〜5）→ 本体の評価
  var TYPE = 'rebell-hyakki', PAGE = 'one_arrow.html', KEY = 'rebell_hyakki1', NI = 5;      // NI = 弓の札の印の数
  var KAN = ['', '一', '二', '三', '四', '五', '六', '七'];      // ページの段（1〜7）→ 言葉
  var IDX = 55;      // このステージの番号。前の番号がまだ無い版では、空の席を置いて、番号を守る
  while (R.STAGES.length < IDX) R.STAGES.push({ id: 'aki' + R.STAGES.length, ch: 0, side: true, kara: true, title: '', sub: '', bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] });
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン（×）: 読みこみの間と、表示が止まった時だけ、右下に出す。始められるようになったら消す（ページの題・ひと休み・負けた時の画面・弓の札に「地図へもどる」がある）。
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#120d24;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#120d24;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#f6f3e8;background:rgba(12,26,51,.82);border:1px solid #d8b36a;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 茶花からの枝道のマスへ（開けなければタイトルへ）。続きの問は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、inn = ついた印の数、akari = 残った島の灯、kyusho = 急所に当てた数、tao = たおした数、ren = 一本で貫いたいちばん多い数、level = 難しさ、han = 途中の段から始めた
  function tidy(d) {
    d = d || {}; var n = num(d.inn, NI), h = !!d.han, k = h ? Math.min(3, n) : n;      // 途中の段から始めた時は A まで
    return { inn: n, rank: RANKS[k], time: num(d.time, 59999), akari: num(d.akari, 5), kyusho: num(d.kyusho, 9999), tao: num(d.tao, 9999), ren: num(d.ren, 99), yari: num(d.yari, 999), lv: num(d.level, 2), half: h };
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

  // ---- 弓の札の印と、続きの段を、マップの説明に出す ----
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.inn, NI); rec = { inn: rec ? Math.max(rec.inn, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: num(q.run, 7) }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null, q = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); q = JSON.parse(window.localStorage.getItem('hyakki_tsuzuki') || 'null'); } catch (e) { }
    if (d && typeof d === 'object' || q && typeof q === 'object') note({ inn: d && Array.isArray(d.inn) ? d.inn.length : 0, clear: d && d.clear, run: q && typeof q === 'object' ? q.d : 0 });
  }
  function words(base) {
    if (!rec || !(rec.clear || rec.run)) return base;
    return [rec.run ? '石垣の上で、弓が待っている。' + KAN[rec.run] + 'の段から。' : '浜の砂に、矢が一本、立っている。', !rec.clear ? base[1] : rec.inn < NI ? '弓の札の印は、五つのうち ' + rec.inn + ' つ。' : '弓の札の印は、五つとも そろった。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[3].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夜明けの浜。砂に立った一本の矢（09_hyakki_art.js）。動くのは、水のきらめきと、朝の風にほどけていく紅い札 ----
  var HAI = { umi: [157, 195], hi: [247, 154], ya: [363, 158] };      // 絵の中の、海の帯（y）・朝日・矢のところ
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function glow(F, x, y, r, c, a) { var g = F.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); g.addColorStop(0.35, 'rgba(' + c + ',' + (a * 0.4).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); F.fillStyle = g; F.fillRect(x - r, y - r, r * 2, r * 2); }
  function art() { var A = window.REBELL_HYAKKI; if (!im && A) { im = { hai: new Image(), kao: new Image() }; im.hai.src = A.hai; im.kao.src = A.kao; } return im; }
  function ok(q) { return !!(q && q.complete && q.naturalWidth); }

  R.Hyakki = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'hyakki'; },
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
      if (box) { if (t < 4) { F.fillStyle = '#120d24'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!A || !ok(A.hai)) { F.fillStyle = '#5a4f8e'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.imageSmoothingEnabled = true; F.drawImage(A.hai, 0, 0, W, H);
      F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 70; i++) {      // 水のきらめき
        u = star(i + 400); x = star(i + 430) * W; y = HAI.umi[0] + u * u * (HAI.umi[1] - HAI.umi[0]); s = (1.4 + u * 8) * (0.6 + star(i + 450)); a = 0.5 * Math.pow(Math.max(0, Math.sin(t * (0.02 + 0.016 * star(i + 470)) + i * 1.9)), 3); if (a < 0.02) continue;
        F.globalAlpha = a; F.fillStyle = i % 4 ? '#ffe2c0' : '#d9ccff'; F.fillRect(x - s / 2, y, s, u > 0.5 ? 0.8 : 0.5);
      }
      F.globalAlpha = 1; glow(F, HAI.hi[0], HAI.hi[1], 60 + Math.sin(t * 0.012) * 3, '255,190,120', 0.16 + 0.04 * Math.sin(t * 0.017)); F.globalCompositeOperation = 'source-over';      // のぼる朝日
      for (i = 0; i < 16; i++) { u = (star(i + 600) + t * (0.0009 + 0.0007 * star(i + 620))) % 1; x = HAI.ya[0] - 10 + u * (W - HAI.ya[0] + 40); y = HAI.ya[1] - u * (40 + 110 * star(i + 640)) + Math.sin(u * 9 + i * 2.1) * 7; F.save(); F.globalAlpha = Math.min(1, u * 6, (1 - u) * 4) * 0.9; F.translate(x, y); F.rotate(t * 0.03 + i); F.scale(1, Math.cos(t * 0.06 + i * 1.3)); F.fillStyle = i % 3 ? '#c81e35' : '#f1eadd'; F.fillRect(-1, -1.6, 2, 3.2); F.restore(); }      // 風にほどける、紅い札
      F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () { var A = art(); return A && ok(A.kao) ? A.kao : null; },      // クリア画面の顔（60_hud.js の picFrame）。名は出さない
    // クリア画面の評価。位と印は、ページの弓の札と同じ
    grade: function () {
      var r = res || tidy({ level: 1 }), up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, p = r.tao ? Math.round(r.kyusho / r.tao * 100) : 0;
      var rows = [
        ['弓の位', KURAI[r.inn], up(r.inn, 4, 3, 2)],
        ['守った 島の灯', r.akari + ' / 5', up(r.akari, 5, 4, 2)],
        ['急所を射ぬいた', p + ' ％', up(p, 80, 60, 40)],
        ['一本で 貫いた数', r.ren + ' 体', up(r.ren, 5, 4, 3)],
        ['かかった時間', r.half ? '途中の段から' : clock(r.time), r.half || !r.time ? 0 : r.time <= 720 ? 3 : r.time <= 1080 ? 2 : r.time <= 1500 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { time, inn, akari, kyusho, tao, ren, level, han }）
    debugClear: function (o) { var d = { time: 781, inn: 3, akari: 5, kyusho: 66, tao: 84, ren: 5, yari: 1, level: 1, han: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'hyakki', ch: 4, side: true, shooter: 'hyakki', title: '外伝　百鬼一矢', sub: 'SIDE STORY  -  ONE ARROW, A HUNDRED DEMONS', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
