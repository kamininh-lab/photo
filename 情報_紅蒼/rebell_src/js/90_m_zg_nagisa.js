// 寄り道「渚の殻あわせ」（第4章 第3話 与論城跡の枝道）: 紅と蒼が城跡に来る前の夜。中橋 ひまりとレオナが、南の浜で、灯りに迷った子ガメを海へ帰す、2D の落ち物パズル。STAGES[42]。
//   R.Nagisa（50_game.js の R.shooterOf が S.shooter === 'nagisa' で選ぶ）。
//   2027-01-01 の要望:「与論ステージの寄り道を作成して欲しい。中橋姉妹が主役であるパズルゲームである。任天堂のヨッシーの卵のようなイメージである。これを別ファイルで、Unityを使ってドット絵ベースのゲームにして欲しい」
//     ユーザーが決めたこと: 子ガメを海へ帰す夜の話／時は、紅と蒼が城跡に来る前の夜。ほか（題・仕掛け・台詞・入口）は、作り手の案。
//     二人は、巣と卵と子ガメに、手をふれない。月の卵は、レオナの術で作った光の殻。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（turtle_shore.html）に組んである。
//   ここは入口だけ（90_m_zd_awa.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップの枝道のマスへ。
//   どこまで進んだか・星・「朝まで」の最高は、turtle_shore.html がこの端末に覚える（localStorage の rebell_nagisakara_1_kara。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r42）に入る。
//   番号の決まり: STAGES[42] で固定（62_map.js の CH[3].SIDES・セーブの r42）。ファイルの名前は 90_m_zf_kaeri.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-nagisakara', PAGE = 'turtle_shore.html', KEY = 'rebell_nagisakara_1_kara', NH = 30, NM = 10;      // NH = 星、NM = 面の数
  var IDX = R.STAGES.length;      // このステージの番号（42）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null, pics = null, TEN = [45000, 32000, 18000];      // TEN = ハイスコアの三つ星・二つ星・一つ星
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に、押す物を置かない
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a0e2a;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a0e2a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff2d0;background:rgba(18,16,48,.8);border:1px solid #c08a4a;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 与論城跡からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星、asa = 「朝まで」の最高（匹）、ten = 面ごとの最高点の合計
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH), asa: num(d.asa, 9999), ten: num(d.ten, 9999999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 10 面まで解いた時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|すんだ面|音|朝までの最高|星の印,点|…（10 面ぶん）" ----
  function look() {
    var a = null, n = 0, i, h; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 4 + NM) return;
    for (i = 0; i < NM; i++) for (h = num(a[4 + i].split(',')[0], 7); h; h >>= 1) n += h & 1;
    rec = { men: num(a[1], NM), hosi: n, asa: num(a[3], 9999) };
  }
  function words(base) {
    if (!rec || !rec.men) return base;
    return rec.men < NM ? ['海が、すこしずつ 明るくなっていく。', '道は、' + rec.men + ' つめまで灯した。つづきから遊べる。'] : [rec.hosi >= NH ? '星を、30 ぜんぶ 集めた。' : '集めた星は、30 のうち ' + rec.hosi + '。', rec.asa ? '「朝まで」で海へ帰した子ガメは、' + rec.asa + ' 匹。' : '「朝まで」が、ひらいている。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[3].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夜が明けた南の浜（09_nagisa_art.js。640 × 360 のドット絵）。海へ帰っていく子ガメと、見送る二人 ----
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function art() { var A = window.REBELL_NAGISA; if (!im && A) { im = { e: new Image(), ko: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y, n) { var q = im.k[i], h = n || q[2]; F.drawImage(im.ko, q[0], 0, q[1], h, Math.round(x) - q[3], Math.round(y) - q[4], q[1], h); }      // i = 0〜3 歩く子ガメ、4〜7 泳ぐ子ガメ、8・9 ひまり、10・11 レオナ。n = 上から何段めまで描くか
  var KY = [200, 210, 222, 240, 260, 280, 305, 330, 345, 360], KX = [500, 385, 320, 260, 215, 178, 154, 108, 68, 36];      // 波うちぎわ（画面の高さ → x）
  function kisi(y) { for (var i = 0; i < 8 && KY[i + 1] < y; i++); return KX[i] + (KX[i + 1] - KX[i]) * (y - KY[i]) / (KY[i + 1] - KY[i]); }
  R.Nagisa = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'nagisa'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; R.Nagisa.faces(); art();      // 絵を先に読んでおく
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, u, x, y, s, k, gr;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0a0e2a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#8a6a90'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      for (i = 0; i < 64; i++) {      // 朝の海のきらめき
        u = star(i * 3 + 5); y = Math.floor(202 + Math.pow(star(i * 3 + 6), 1.6) * 140); x = star(i * 3 + 7) < 0.5 ? 176 + (u - 0.5) * (50 + (y - 200) * 0.7) : u * kisi(y); s = Math.sin(t * (0.02 + 0.03 * star(i + 400)) + i * 2.4);
        if (s > 0.25 && x < kisi(y) - 12) { F.globalAlpha = (s - 0.25) * 1.1; F.fillStyle = i % 4 ? '#fff6d8' : '#d6fff0'; F.fillRect(Math.round(x), y, 2 + Math.floor((y - 200) / 22), 1); }
      }
      F.globalAlpha = 1;
      for (i = 0; i < 9; i++) {      // 砂から海へ。波うちぎわを越えると、泳いで、沖へ小さくなっていく
        u = (star(i + 90) + t * 0.00042 * (0.85 + 0.3 * star(i + 120))) % 1; y = 246 + i * 11; k = kisi(y); x = 560 - u * 760;
        if (x > k - 2) { ko(F, (t / 9 + i) & 3, x, y + Math.sin(x * 0.05 + i) * 1.5); F.globalAlpha = 0.16; F.fillStyle = '#7a5a68'; for (s = 1; s < 9; s++) if (x + 12 + s * 7 < 600) F.fillRect(Math.round(x + 12 + s * 7), Math.round(y) - 1 - (s & 1) * 3, 2, 1); F.globalAlpha = 1; }
        else { s = (k - x) / 190; if (s < 1) { F.globalAlpha = Math.min(1, (1 - s) * 2); ko(F, 4 + ((t / 11 + i) & 3), x, y - (y - 214) * s * 0.5); F.globalAlpha = 1; } }
      }
      k = t % 300 < 290 ? 0 : 1; ko(F, 10 + k, 566, 292 + (Math.sin(t * 0.03 + 1) > 0.2 ? 0 : 1)); ko(F, 8 + k, 532, 296 + (Math.sin(t * 0.03) > 0.2 ? 0 : 1));      // 見送る二人
      F.globalCompositeOperation = 'lighter'; gr = F.createRadialGradient(176, 190, 6, 176, 190, 260); u = 0.9 + 0.1 * Math.sin(t * 0.017); gr.addColorStop(0, 'rgba(255,226,160,' + (0.34 * u).toFixed(3) + ')'); gr.addColorStop(0.35, 'rgba(255,190,130,' + (0.14 * u).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,150,110,0)'); F.fillStyle = gr; F.fillRect(0, 0, 440, 360);      // 朝の光
      F.restore(); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    faces: function () {      // クリア画面の顔（60_hud.js の picFrame。09_nakahashi_art.js の絵）
      var H2 = window.REBELL_HIMARI && window.REBELL_HIMARI.pics, L2 = window.REBELL_LEONA && window.REBELL_LEONA.pics;
      if (!pics && H2 && L2) { pics = [new Image(), new Image()]; pics[0].src = H2.joy; pics[1].src = L2.relief; }
      return pics && pics[0].naturalWidth && pics[1].naturalWidth ? pics : null;
    },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0, asa: 0, ten: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 26, 20, 14)],
        ['ハイスコア', String(r.ten).replace(/\B(?=(\d{3})+$)/g, ','), up(r.ten, TEN[0], TEN[1], TEN[2])],
        ['朝までに 帰した数', r.asa ? r.asa + ' 匹' : 'まだ', up(r.asa, 60, 40, 20)]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi, asa, ten }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 23, asa: 34, ten: 64000 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'nagisa', ch: 4, side: true, shooter: 'nagisa', title: '寄り道　渚の殻あわせ', sub: 'SIDE TRIP  -  SHELLS UNDER THE MOON', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
