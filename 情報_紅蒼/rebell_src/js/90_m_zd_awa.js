// 寄り道「泡ほどきの夜」（第3章 第4話 住用と、第5話 古仁屋のあいだの枝道）: 梨之迫 ほのかが、ひと晩で糸を取りもどし、お守りを縫い上げる、2D の泡パズル。STAGES[39]。
//   R.Awa（50_game.js の R.shooterOf が S.shooter === 'awa' で選ぶ）。
//   2026-12-31 の要望:「第3章の奄美のステージに寄り道ステージを作成してほしい。２DでUNITYで…バブルシューターパズル…主役は梨の迫ほのか」「別ファイルとして、HTMLファイルで」
//     ユーザーが決めたこと: お守りができた夜の話／紅と蒼は最後まで知らない／ケンムンは影と赤い目だけ／考えて解き、最後の面だけ泡が迫る／改良版の細かいドット絵を使う／2D アーケードの見た目。
//     ほか（題・仕掛け・巻き取り機・台詞・入口）は、作り手の案（企画書は 2026-12-31 に了承）。黒糖でケンムンが静まる話と、泡の糸は、作り話。島の言い伝えのようには語らせない。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（bubble_night.html）に組んである。
//   ここは入口だけ（90_m_zb_tsuru.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第3章のマップの枝道のマスへ。
//   どこまで進んだか・星・貝は、bubble_night.html がこの端末に覚える（localStorage の rebell_awahodoki_1_awa。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r39）に入る。
//   番号の決まり: STAGES[39] で固定（62_map.js の CH[2].SIDES・セーブの r39）。38 は「引き潮の宮」（90_m_zc_*.js）。ファイルの名前は、その後ろ・90_main.js の前。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-awahodoki', PAGE = 'bubble_night.html', KEY = 'rebell_awahodoki_1_awa', NH = 36, NK = 12;      // NH = 星、NK = スイジガイ（面の数も 12）
  var IDX = R.STAGES.length;      // このステージの番号（39）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, pic = null, im = null;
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#090a22;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#090a22;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 住用からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星、kai = スイジガイ、yo = 夜ふけに解いた面、ten = 面ごとの最高点の合計
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH), kai: num(d.kai, NK), yo: num(d.yo, NK), ten: num(d.ten, 9999999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 12 面まで解いた時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・見つけた貝の数を、マップの説明に出す。ページの覚え書き: "1|すんだ面|ゆれ|走査線|音|星,点,貝|…（12 面ぶん）|夜ふけ" ----
  function look() {
    var a = null, n = 0, i; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 5 + NK) return;
    for (i = 0; i < NK; i++) if (a[5 + i].split(',')[2] === '1') n++;
    rec = { men: num(a[1], NK), kai: n };
  }
  function words(base) {
    if (!rec || !(rec.men || rec.kai)) return base;
    return [rec.kai >= NK ? '魔よけの貝を、12 ぜんぶ 見つけた。' : '魔よけの貝は、12 のうち ' + rec.kai + '。', rec.men < NK ? '布は、' + rec.men + ' まい 織れた。つづきから遊べる。' : rec.kai >= NK ? '夜ふけの面が、ひらいている。' : 'まだ、ほどけていない泡がある。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[2].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  // 小さな絵（09_awa_art.js の ko。i = 0〜4 糸の束、5 まだ色のない束、6〜10 泡、11〜13 ほのか）を、点の目にそろえて描く
  var KO = [[0, 18, 45], [18, 18, 45], [36, 18, 45], [54, 18, 45], [72, 18, 45], [90, 18, 45], [108, 28, 28], [136, 28, 28], [164, 28, 28], [192, 28, 28], [220, 28, 28], [248, 42, 128], [290, 44, 128], [334, 44, 128]];
  function art() { var A = window.REBELL_AWA, k; if (!im && A) { im = {}; for (k in A) { im[k] = new Image(); im[k].src = A[k]; } } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y, y0, n) { var q = KO[i]; y0 = y0 || 0; n = n || q[2] - y0; F.drawImage(im.ko, q[0], y0, q[1], n, Math.round(x), Math.round(y) + y0, q[1], n); }

  R.Awa = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'awa'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; R.Awa.face(); art();      // 絵を先に読んでおく
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 朝いちばんの機屋の軒先と海（640 × 360 のドット絵）。竿に返した十二の糸束は、見つけた貝の数だけ色がもどる。庭に立つほのかと、空へのぼっていく、さいごの泡
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, u, x, y, s, gr, lit = res ? res.kai : 0;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#090a22'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#4a2c5e'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      F.save(); F.beginPath(); F.rect(0, 47, 640, 183); F.clip(); F.globalCompositeOperation = 'lighter'; F.fillStyle = '#ffb866'; for (i = 0; i < 8; i++) { u = 3.2 + i * 0.235 + Math.sin(t * 0.004 + i * 1.9) * 0.03; k = 0.035 + 0.02 * star(i + 60); F.globalAlpha = 0.1 + 0.05 * Math.sin(t * 0.013 + i * 2.1); F.beginPath(); F.moveTo(552, 230); F.lineTo(552 + Math.cos(u - k) * 700, 230 + Math.sin(u - k) * 700); F.lineTo(552 + Math.cos(u + k) * 700, 230 + Math.sin(u + k) * 700); F.fill(); } F.restore();      // 水平線から空へひらく、朝日のすじ
      F.fillStyle = '#fff6d2'; for (i = 0; i < 44; i++) { u = star(i * 3 + 5) - 0.5; x = 552 + u * Math.abs(u) * 230; y = 233 + Math.floor(star(i * 3 + 6) * 29); s = Math.sin(t * (0.03 + 0.05 * star(i + 400)) + i * 2.4); if (s > 0.3) { F.globalAlpha = (s - 0.3) * 1.2; F.fillRect(Math.round(x), y, 2 + i % 4, 1); } }      // 朝日の道の、水のきらめき
      F.globalAlpha = 1; k = t % 260; F.save(); F.beginPath(); F.rect(0, 0, 640, 262); F.clip(); ko(F, k < 150 ? 11 : k < 158 ? 13 : k < 230 ? 12 : 13, 80, 156 - (Math.sin(t * 0.03) > 0.2 ? 1 : 0)); F.restore();      // 庭のほのか。縁側の向こうに立って、竿を見上げている
      for (i = 0; i < NK; i++) {      // 糸の束。裾ほど、風に大きくゆれる
        x = (i < 6 ? 78 + i * 31 : 394 + (i - 6) * 30); s = Math.sin(t * 0.021 + i * 0.62) * 1.6; k = i < lit ? i % 5 : 5; for (u = 0; u < 3; u++) ko(F, k, x + s * u * 0.62, 56, u * 15, 15);
      }
      for (i = 0; i < 11; i++) {      // のぼっていく泡
        u = (star(i + 200) + t * (0.0006 + 0.0005 * star(i + 240))) % 1; x = 8 + (i + 0.2 + star(i + 320) * 0.6) / 11 * 596 + Math.sin(u * 8 + i) * 9; y = 366 - u * 400; F.globalAlpha = Math.max(0, Math.min(1, u * 6, (1 - u) * 3.6)) * 0.9; ko(F, 6 + i % 5, x, y);
      }
      F.globalCompositeOperation = 'lighter'; F.globalAlpha = 1;
      gr = F.createRadialGradient(552, 226, 6, 552, 226, 250); u = 0.9 + 0.1 * Math.sin(t * 0.017); gr.addColorStop(0, 'rgba(255,214,140,' + (0.5 * u).toFixed(3) + ')'); gr.addColorStop(0.3, 'rgba(255,170,96,' + (0.2 * u).toFixed(3) + ')'); gr.addColorStop(1, 'rgba(255,140,80,0)'); F.fillStyle = gr; F.fillRect(300, 0, 340, 360);      // 日の出の光
      F.restore(); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () { var P = window.REBELL_HONOKA && window.REBELL_HONOKA.pics; if (!pic && P && P.happy) { pic = new Image(); pic.src = P.happy; } return pic && pic.complete && pic.naturalWidth ? pic : null; },      // クリア画面の顔（60_hud.js の picFrame。09_honoka_art.js の絵）
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0, kai: 0, yo: 0, ten: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 30, 22, 14)],
        ['見つけた貝', r.kai + ' / ' + NK, up(r.kai, 12, 8, 4)],
        ['夜ふけの面', r.yo + ' / ' + NK, up(r.yo, 12, 6, 1)],
        ['ハイスコア', String(r.ten).replace(/\B(?=(\d{3})+$)/g, ','), up(r.ten, 260000, 180000, 110000)]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi, kai, yo, ten }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 25, kai: 9, yo: 0, ten: 214300 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'awa', ch: 3, side: true, shooter: 'awa', title: '寄り道　泡ほどきの夜', sub: 'SIDE TRIP  -  A NIGHT OF UNTANGLING', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
