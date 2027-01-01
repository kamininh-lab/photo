// 寄り道「いただきますの朝」（第4章 与論港の枝道。遊べるのは、百合ヶ浜をクリアしたあと）: 百合ヶ浜の夜が明けた朝、紅と蒼が、町の食堂で、台所から出てくる料理を、正しいお客さんへ運ぶ、2D の配膳ゲーム。STAGES[50]。
//   R.Haizen（50_game.js の R.shooterOf が S.shooter === 'haizen' で選ぶ）。
//   2027-01-01 の要望:「第４章の寄り道ステージで、２dドット絵ベースでunityで料理配膳ゲームを作成してほしい。これはキッチンから出てきた料理を正しいお客さんに渡すゲームである。時間内に正しく配膳することを競うゲームである。」
//     ユーザーが決めたこと（カード）: 「紅と蒼、夜明けの朝ごはん」。時は百合ヶ浜の直後。紅は一度に多く運び、蒼は注文を覚える。最後に、配った二人へ、皆が一皿を運ぶ。
//     ほか（題・面の仕掛け・料理・町の人・台詞・地図の場所の名）は、作り手の案。
//   絵と遊びは Unity（2D）で作ってある。それを Web へ書き出し、音と曲といっしょに、1 つの HTML（morning_table.html）に組んである。
//   ここは入口だけ（90_m_zj_todoke.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップの枝道のマスへ。
//   どこまで進んだか・星・大いそがしの最高点は、morning_table.html がこの端末に覚える（localStorage の rebell_haizen_1_asa。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r50）に入る。
//   番号の決まり: STAGES[50] で固定（62_map.js の CH[3].SIDES・セーブの r50）。44 と 49 がまだ無い版では、下で空の席を置いて、番号をそろえる。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-haizen', PAGE = 'morning_table.html', KEY = 'rebell_haizen_1_asa', NH = 18, NM = 6;      // NH = 星、NM = 面の数
  var IDX = 50;      // このステージの番号
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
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
  function quit() {      // 途中でやめる・「マップへ もどる」: 与論港からの枝道のマスへ（開けなければタイトルへ）。続きの場所は、ページが覚えている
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

  // ---- どこまで進んだか・集めた星を、マップの説明に出す。ページの覚え書き: "1|すんだ面|音|結びを見た|大いそがしの最高点|星の数|…（6 面ぶん）" ----
  function look() {
    var a = null, n = 0, m = 0, i, v; try { a = (window.localStorage.getItem(KEY) || '').split('|'); } catch (e) { }
    if (!a || a[0] !== '1' || a.length < 5 + NM) return;
    for (i = 0; i < NM; i++) { v = num(a[5 + i], 3); if (v === 3) m++; n += v; }
    rec = { men: num(a[1], NM), hosi: n, mita: num(a[3], 1), san: m, best: num(a[4], 999999) };
  }
  function words(base) {
    if (!rec || !rec.men) return base;
    return !rec.mita ? ['百合ヶ浜の夜が明けた、その朝のこと。', 'ふたりは、' + rec.men + ' 回ぶんの 朝ごはんを 運んだ。'] : ['町じゅうの「いただきます」が、聞こえた。', rec.hosi >= NH ? '星を、18 ぜんぶ 集めた。' : '集めた星は、18 のうち ' + rec.hosi + '。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[3].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 町じゅうが食べている、朝の食堂（09_haizen_art.js。640 × 360 のドット絵）。両手に皿の紅と、蒼が、席のあいだを行き来する ----
  function art() { var A = window.REBELL_HAIZEN; if (!im && A) { im = { e: new Image(), ko: new Image(), k: A.k }; im.e.src = A.e; im.ko.src = A.ko; } return im && im.e.naturalWidth && im.ko.naturalWidth ? im : null; }
  function ko(F, i, x, y, flip) { var q = im.k[i]; F.save(); F.translate(Math.round(x), Math.round(y)); if (flip) F.scale(-1, 1); F.drawImage(im.ko, q[0], 0, q[1], q[2], -q[3], -q[4], q[1], q[2]); F.restore(); }      // i = 0〜3 紅、4〜7 蒼、8〜12 湯気、13〜15 花びら
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  R.Haizen = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'haizen'; },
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
      if (box) { if (t < 4) { F.fillStyle = '#0a0e2a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!art()) { F.fillStyle = '#c890a0'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.save(); F.scale(0.75, 0.75); F.imageSmoothingEnabled = false; F.drawImage(im.e, 0, 0);
      for (i = 0; i < 24; i++) {      // 窓のむこうの、朝の海のきらめき
        x = (i & 1 ? 518 : 6) + star(i * 3 + 7) * 108; y = Math.floor(52 + star(i * 3 + 6) * 24); s = Math.sin(t * (0.02 + 0.03 * star(i + 400)) + i * 2.4);
        if (s > 0.3) { F.globalAlpha = (s - 0.3) * 1.2; F.fillStyle = '#fff6d8'; F.fillRect(Math.round(x), y, 3, 1); }
      }
      for (i = 0; i < 14; i++) { u = (t * 0.008 + star(i + 20)) % 1; x = i < 2 ? 224 + i * 162 : [95, 157, 289, 351, 482, 544][(i - 2) % 6]; y = i < 2 ? 70 : i < 8 ? 206 : 311; F.globalAlpha = 0.5 * (1 - u); ko(F, 8 + Math.min(4, Math.floor(u * 5)), x + Math.sin(t * 0.03 + i) * 3, y - u * 20); }      // 湯気
      F.globalAlpha = 1; hx = (t * 1.5) % 1500; x = hx < 750 ? hx - 50 : 1450 - hx;      // 紅: 台所の前を、行ったり来たり
      ko(F, Math.floor(t / 6) & 3, x, 158, hx >= 750); hx = (t * 0.9 + 900) % 1500; x = hx < 750 ? hx - 50 : 1450 - hx; ko(F, 4 + (Math.floor(t / 8) & 3), x, 262, hx >= 750);      // 蒼: 席のあいだを、ゆっくり
      for (i = 0; i < 8; i++) { u = (star(i + 90) + t * 0.0011 * (0.7 + 0.6 * star(i + 120))) % 1; F.globalAlpha = 0.9; ko(F, 13 + ((t >> 3) + i) % 3, star(i + 150) * 700 - u * 90 + Math.sin(t * 0.03 + i) * 8, u * 380 - 10); }
      F.restore(); F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。評価（D〜S）は、ページ（App.cs の Hyouka）が星の数から出したもの
    grade: function () {
      var r = res || { rank: 'D', hosi: 0 }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; }, san = rec ? rec.san : 0;
      var rows = [['運んだ 朝ごはん', NM + ' 回', 3], ['集めた星', r.hosi + ' / ' + NH, up(r.hosi, 16, 13, 10)], ['星が そろった回', san + ' / ' + NM, up(san, 5, 3, 1)]];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, hosi }）
    debugClear: function (o) { var d = { rank: 'A', hosi: 14, best: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  function seat(id, type, title, sub) { return { id: id, ch: 4, side: true, shooter: type, title: title, sub: sub, bgm: 'moon', len: 480, ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10] }; }
  while (R.STAGES.length < IDX) R.STAGES.push(seat('seat' + R.STAGES.length, R.STAGES.length === 44 ? 'akari' : 'efuda', '寄り道', 'SIDE TRIP'));      // 44 番（島灯りの空）と 49 番（神経衰弱）がまだ無い版の、空の席（どこからも入れない）
  R.STAGES.push(seat('haizen', 'haizen', '寄り道　いただきますの朝', 'SIDE TRIP  -  MORNING TABLE'));
})();
