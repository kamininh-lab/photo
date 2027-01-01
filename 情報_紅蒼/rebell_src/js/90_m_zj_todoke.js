// 寄り道「花をとどける夜」（第4章 第2話 茶花の枝道）: 紅と蒼が茶花に来る前の夜（遊べるのは、百合ヶ浜をクリアしたあと）。与論 ひなたが、同じ道を二度通らずに町を駆け、家々の戸口へ「かくれんぼ」の花を置いていく、2D の一筆パズル。STAGES[45]。
//   R.Todoke（50_game.js の R.shooterOf が S.shooter === 'todoke' で選ぶ）。
//   2027-01-01 の要望:「同じように与論ステージに、寄り道で、2dドット絵ベースでパズルゲームを作って欲しい。」（「同じように」= 渚の殻あわせ（42）と同じ、Unity・別ファイル・ドット絵）
//     ユーザーが決めたこと（カード）: 「ひなたの一筆パズル『花をとどける夜』」。茶花の店が閉まる前の夜、同じ道は二度通れない町を一筆で駆け、全部の家の戸口へ知らせの花を置く。入口は百合ヶ浜の後。
//     ほか（かくれんぼの決まり・面の仕掛け・台詞・地図の場所の名）は、作り手の案。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（flower_night.html）に組んである。
//   ここは入口だけ（90_m_zg_nagisa.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップの枝道のマスへ。
//   どこまで進んだか・星は、flower_night.html がこの端末に覚える（localStorage の rebell_todoke_1_yoru。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r45）に入る。
//   番号の決まり: STAGES[45] で固定（62_map.js の CH[3].SIDES・セーブの r45）。44（奄美の「島灯りの空」90_m_zi_akari.js）がまだ無い版では、下で空の席を置いて、番号をそろえる。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-todoke', PAGE = 'flower_night.html', KEY = 'rebell_todoke_1_yoru', NH = 36, NM = 12;      // NH = 星、NM = 面の数
  var IDX = 45;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null, face = null;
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0a1030;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0a1030;';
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 茶花からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。hosi = 星
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', hosi: num(d.hosi, NH) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); look(); }      // 12 けん とどけた時と、そのあと星がふえた時: すぐ覚える
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|すんだ面|音|結びを見た|星の印|…（12 面ぶん）" ----
  function look() {
    var a = null, n = 0, m = 0, i, h, v; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 4 + NM) return;
    for (i = 0; i < NM; i++) { v = num(a[4 + i], 7); if (v === 7) m++; for (h = v; h; h >>= 1) n += h & 1; }
    rec = { men: num(a[1], NM), hosi: n, mita: num(a[3], 1), san: m };
  }
  function words(base) {
    if (!rec || !rec.men) return base;
    return !rec.mita ? ['町の灯りが、ひとつずつ 消えていく。', '花は、' + rec.men + ' けんに とどいた。'] : ['島じゅうの 戸口に、花が 咲いている。', rec.hosi >= NH ? '星を、36 ぜんぶ 集めた。' : '集めた星は、36 のうち ' + rec.hosi + '。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[3].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 花のとどいた町の朝（09_todoke_art.js。640 × 360 のドット絵）。ひなたが、花びらを残して、駆けていく ----
  function art() { var A = window.REBELL_TODOKE; if (!im && A) { im = { e: new Image(), ko: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y) { var q = im.k[i]; F.drawImage(im.ko, q[0], 0, q[1], q[2], Math.round(x) - q[3], Math.round(y) - q[4], q[1], q[2]); }      // i = 0〜3 駆けるひなた、4〜7 花びら
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  R.Todoke = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'todoke'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null; R.Todoke.face(); art();      // 絵を先に読んでおく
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
      if (box) { if (t < 4) { F.fillStyle = '#0a1030'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#c890a0'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      for (i = 0; i < 26; i++) {      // 朝の海のきらめき
        x = 322 + star(i * 3 + 7) * 142; y = Math.floor(200 + star(i * 3 + 6) * 52); s = Math.sin(t * (0.02 + 0.03 * star(i + 400)) + i * 2.4);
        if (s > 0.3) { F.globalAlpha = (s - 0.3) * 1.2; F.fillStyle = '#fff6d8'; F.fillRect(Math.round(x), y, 3, 1); }
      }
      F.globalAlpha = 1; hx = (t % 620) * 1.9 - 60;      // ひなた: 手前の道を、左から右へ
      for (i = 0; i < 40; i++) { x = i * 17 + star(i + 30) * 9; if (x > hx - 14) continue; u = (hx - x) / 1.9; if (u > 430) continue; F.globalAlpha = Math.min(1, (430 - u) / 90); y = 352 - 30 * Math.max(0, 1 - u / 34) + star(i + 60) * 5; ko(F, 4 + (u < 34 ? (t >> 3) + i & 3 : i & 3), x - Math.min(u, 34) * 0.3, y); }      // 落とした花びら
      F.globalAlpha = 1; if (hx < 700) { F.globalAlpha = 0.28; F.fillStyle = '#30204a'; F.fillRect(Math.round(hx) - 14, 350, 28, 4); F.globalAlpha = 1; ko(F, Math.floor(t / 5) & 3, hx, 352); }
      for (i = 0; i < 9; i++) { u = (star(i + 90) + t * 0.0011 * (0.7 + 0.6 * star(i + 120))) % 1; F.globalAlpha = 0.9; ko(F, 4 + ((t >> 3) + i & 3), star(i + 150) * 700 - u * 90 + Math.sin(t * 0.03 + i) * 8, u * 380 - 10); }      // 空から
      F.restore(); F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () {      // クリア画面の顔（60_hud.js の picFrame。09_hibi_art.js の絵）
      var P = window.REBELL_HIBI && window.REBELL_HIBI.pics; if (!face && P) { face = new Image(); face.src = P.smile; }
      return face && face.naturalWidth ? face : null;
    },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, san = rec ? rec.san : 0;
      var rows = [['花をとどけた家', NM + ' けん', 3], ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 32, 26, 20)], ['星が そろった夜道', san + ' / ' + NM, up(san, 10, 6, 2)]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 29 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  function seat(id, type, title, sub) { return { id: id, ch: 4, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, 'akari', '寄り道', 'SIDE TRIP'));      // 44 番（島灯りの空）がまだ無い版の、空の席（どこからも入れない）
  R.STAGES.push(seat('todoke', 'todoke', '寄り道　花をとどける夜', 'SIDE TRIP  -  FLOWERS AT EVERY DOOR'));
})();
