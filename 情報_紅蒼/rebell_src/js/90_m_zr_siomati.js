// 寄り道「潮待ちの入り江」（第3章 加計呂麻島。古仁屋のあと、「引き潮の宮」のマスのさらに先）: 三ノ宮先生の知らせを抱えて与論へ急ぐ大倉咲が、影に色を吸われた白いサンゴの入り江で足をとめ、夜明けの潮まで、光をならべて手当てをする、2D の落ちものパズル。STAGES[52]。
//   R.Siomati（50_game.js の R.shooterOf が S.shooter === 'siomati' で選ぶ）。
//   2027-01-02 の要望:「第3章奄美の寄り道ステージを作成して欲しい。加計呂麻島に、2dドット絵ベースで Unityでドクターマリオのような落ちものパズルステージを作って欲しい」
//     ユーザーが決めたこと（カード）: 「大倉咲、白いサンゴの手当て」。ほか（題・面の仕掛け・マンタ・台詞・地図の場所の名）は、作り手の案。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（tide_cove.html）に組んである。
//   ここは入口だけ（90_m_zq_waka.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第3章のマップの枝道のマスへ。
//   どこまで進んだか・星・終わりのない夜の最高点は、tide_cove.html がこの端末に覚える（localStorage の rebell_siomati_1_yoru。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r52）に入る。
//   番号の決まり: STAGES[52] で固定（62_map.js の CH[2].SIDES・セーブの r52）。44（島灯りの空）がまだ無い版の空の席は、90_m_zp_haizen.js が置く。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-siomati', PAGE = 'tide_cove.html', KEY = 'rebell_siomati_1_yoru', NH = 30, NM = 10;      // NH = 星、NM = 面の数
  var IDX = 52;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。置き場は右はし、休みのボタンのすぐ下。右下には、まわすボタンがある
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#060a20;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#060a20;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;top:10vmin;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#e4faff;background:rgba(8,20,48,.8);border:1px solid #4aa0c8;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 古仁屋からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH), best: num(d.best, 999999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 結びまで見た時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|すんだ面|音|結びを見た|終わりのない夜の最高点|星の数|…（10 面ぶん）" ----
  function look() {
    var a = null, n = 0, m = 0, i, v; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 5 + NM) return;
    for (i = 0; i < NM; i++) { v = num(a[5 + i], 3); if (v === 3) m++; n += v; }
    rec = { men: num(a[1], NM), hosi: n, mita: num(a[3], 1), san: m, best: num(a[4], 999999) };
  }
  function words(base) {
    if (!rec || !rec.men) return base;
    return !rec.mita ? ['夜明けの潮まで、ここにいる。', rec.men + ' か所の サンゴが、息をしている。'] : ['「……また、来ます。かならず。」', rec.hosi >= NH ? '星を、30 ぜんぶ 集めた。' : '集めた星は、30 のうち ' + rec.hosi + '。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[2].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 青の消えた月と、色のもどった、夜の入り江（09_siomati_art.js。640 × 360 のドット絵）。マンタに乗った咲と、もどってきた小魚 ----
  function art() { var A = window.REBELL_SIOMATI; if (!im && A) { im = { e: new Image(), ko: new Image(), kao: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; im.kao.src = A.kao; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y, flip) { var q = im.k[i]; F.save(); F.translate(Math.round(x), Math.round(y)); if (flip) F.scale(-1, 1); F.drawImage(im.ko, q[0], 0, q[1], q[2], -q[3], -q[4], q[1], q[2]); F.restore(); }      // i = 0〜5 小魚（3 種 × 2 こま）、6〜9 光の粒
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  R.Siomati = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'siomati'; },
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
      var t = Z ? Z.t : 0, i, u, x, y, hx, s;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#060a20'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#184070'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      for (i = 0; i < 40; i++) {      // 夜の水面のきらめき
        u = star(i * 3 + 1); y = 124 + u * u * 22; x = star(i * 3 + 2) * 640; s = Math.sin(t * (0.02 + 0.03 * star(i + 400)) + i * 2.4);
        if (s > 0.2) { F.globalAlpha = (s - 0.2) * 0.8; F.fillStyle = '#c4fbff'; F.fillRect(Math.round(x), Math.round(y), 3 + Math.round(u * 9), 1); }
      }
      F.globalAlpha = 1; for (i = 0; i < 16; i++) { hx = (star(i + 40) * 1400 + t * (0.5 + 0.7 * star(i + 60))) % 1400; x = hx < 700 ? hx - 30 : 1370 - hx; ko(F, (i % 5 ? 1 + i % 2 : 0) * 2 + (Math.floor(t / 9 + i) & 1), x, 160 + star(i + 80) * 150 + Math.sin(t * 0.03 + i) * 6, hx >= 700); }      // もどってきた小魚
      for (i = 0; i < 18; i++) { u = (star(i + 90) + t * 0.0013 * (0.7 + 0.6 * star(i + 120))) % 1; F.globalAlpha = Math.sin(u * Math.PI) * 0.9; ko(F, 6 + ((t >> 3) + i) % 4, star(i + 150) * 640 + Math.sin(t * 0.02 + i) * 8, 340 - u * 200); }      // サンゴからのぼる、光の粒
      F.restore(); F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, san = rec ? rec.san : 0;
      var rows = [['手当てした サンゴ', NM + ' か所', 3], ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 27, 22, 17)], ['星が そろった所', san + ' / ' + NM, up(san, 8, 5, 2)]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    face: function () { art(); return im && im.kao.naturalWidth ? im.kao : null; },      // クリア画面の顔（咲）
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 23, best: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({ id: 'siomati', ch: 3, side: true, shooter: 'siomati', title: '寄り道　潮待ちの入り江', sub: 'SIDE TRIP  -  TIDE COVE', bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] });
})();
