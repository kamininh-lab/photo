// 寄り道「真夜中の採点」（第4章 第2話 茶花の枝道。百合ヶ浜のあと）: 帝国が「防波堤」と書いた目録をつけて、夜の西の浜へ、こっそり運びこんだ、島より背の高い巨大騎兵。荷の正体を先に知って、ひとりで待っていた、名を名乗らない男が、足もとから兜の上まで登りながら、答案のように採点して、町を守る 3D のアクション。STAGES[40]。
//   R.Saiten（50_game.js の R.shooterOf が S.shooter === 'saiten' で選ぶ）。
//   2026-12-31 の要望:「与論ステージの寄り道ステージを作成してほしい。内容は、（主役の名）の外伝であるが、この段階ではまだ正体はわからない。めちゃくちゃ巨大な帝国の騎兵が出てくるが、その騎兵をダンジョンのように戦う、ワンダと巨像のような戦闘」
//     「数学の教員でもあり、コンパス、定規以外にもチョークを遠隔攻撃として戦う」「Unityで別ファイルとしてHTMLファイルで」
//   2027-01-01 の要望（筋の変更）:「シナリオを変更して欲しい。帝国が秘密裏に輸送していた兵器を、（主役の名）が察知し、与論を守るため影で暗躍しているストーリーにして」（それまでの「新型を採点する試験官」は、取りやめ。素性にかかわる指定は、ここには書かない。README にある）
//     ユーザーが決めたこと: 上のとおりの筋と、兵器と男のあいだの昔のつながり（カード）。時は、百合ヶ浜と同じ夜（紅と蒼は、最後まで知らない。入口は百合ヶ浜の後）。正体は、最後に紋だけ光らせる（名は「？？？」）。
//     ほか（題・五つの問・登る道・目録の「防波堤」・かくれた荷の粗・曲・成績のつけ方・襟の「宿直」の札）は、作り手の案。企画書は「真夜中の採点」（2027-01-01）。
//     だから、ここ（マップの説明・クリア画面）でも、男の名と、襟の紋のことは言わない。この断片は index.html に入って、だれでも読めるので、ここにも名を書かない（README と台本の道具にある）。
//   3D は Unity で作ってある。それを Web へ書き出し、画面の字・操作・曲といっしょに、1 つの HTML（midnight_exam.html）に組んである（rebell_src/stages/saiten・unity/saiten・tools/make_saiten.py）。
//   ここは入口だけ（90_m_zc_shio.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第4章のマップの枝道のマスへ。
//   続きの問・見つけた粗・好みは、midnight_exam.html がこの端末に覚える（localStorage の rebell_saiten1・saiten_tsuzuki・saiten_konomi。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r40）に入る。
//   番号の決まり: STAGES[40] で固定（62_map.js の CH[3].SIDES・セーブの r40）。セーブの表（64_save.js の NST）に入るのは 41 まで。ファイルの名前は 90_m_zd_awa.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var SEI = ['可', '良', '優', '秀'], RANKS = ['C', 'B', 'A', 'S'], NAN = ['やさしい', 'ふつう', 'むずかしい'];      // 宿直の仕事ぶり → 本体の評価
  var TYPE = 'rebell-saiten', PAGE = 'midnight_exam.html', KEY = 'rebell_saiten1', NA = 7;      // NA = かくれた荷の粗の数
  var TOI = ['', '問一', '問一', '問二', '問三', '問四', '最終問題', '夜明け'];      // ページの段（1〜7）→ 言葉
  var IDX = R.STAGES.length;      // このステージの番号（40）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン（×）: 読みこみの間と、表示が止まった時だけ、右下に出す。始められるようになったら消す（ページの題・ひと休み・負けた時の画面・宿直日誌に「地図へもどる」がある）。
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0c1a33;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0c1a33;';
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
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、fall = 海へ落ちた数、ret = 直角に返した球、hurt = 打たれた数、ara = 荷の粗、lv = 難しさ、half = 途中の問から始めた
  //   sei = 宿直の仕事ぶり（0 可 〜 3 秀）。ページの宿直日誌（stages/saiten/main.js の seiseki）と同じ決まり。途中の問からは「優」まで
  function tidy(d) {
    d = d || {}; var f = num(d.fall, 999), u = num(d.hurt, 999), h = !!d.half, m = f + u, s = m === 0 && !h ? 3 : m <= 3 ? 2 : m <= 9 ? 1 : 0;
    return { sei: s, rank: RANKS[s], miss: m, time: num(d.time, 59999), fall: f, ret: num(d.ret, 999), hurt: u, ara: num(d.ara, NA), lv: num(d.lv, 2), half: h };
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

  // ---- 見つけた粗の数と、続きの問を、マップの説明に出す ----
  function note(q) { if (!q || typeof q !== 'object') return; var w = num(q.ara, NA); rec = { ara: rec ? Math.max(rec.ara, w) : w, clear: !!q.clear || !!(rec && rec.clear), run: num(q.run, 7) }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null, q = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); q = JSON.parse(window.localStorage.getItem('saiten_tsuzuki') || 'null'); } catch (e) { }
    if (d && typeof d === 'object' || q && typeof q === 'object') note({ ara: d && Array.isArray(d.ara) ? d.ara.length : 0, clear: d && d.clear, run: q && typeof q === 'object' ? q.d : 0 });
  }
  function words(base) {
    if (!rec || !(rec.ara || rec.clear || rec.run)) return base;
    return [rec.run >= 7 ? '荷は、もう見おわった。夜明けの浜から、つづけられる。' : rec.run ? '荷は、' + TOI[rec.run] + 'まで見た。つづきから登れる。' : rec.clear ? (rec.ara < NA ? '西の浜に、目録どおりの『防波堤』が、ひとつ。' : '目録どおりの『防波堤』。帝国は、何も言ってこない。') : base[0],
      !rec.ara ? '荷の粗が、七つ残っている。' : rec.ara < NA ? '荷の粗は、七つのうち ' + rec.ara + ' つ見つけた。' : '荷の粗は、七つとも控えた。'];      // 二行めは、「出発」の札にかからない長さ（17 字まで）
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[3].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 夜明けの西の浜。眠った巨大騎兵と、小さく立つひとり（09_saiten_art.js）。動くのは、水のきらめき・紅い月の息・朝の風・風に飛んでいく「宿直」の札 ----
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function glow(F, x, y, r, c, a) { var g = F.createRadialGradient(x, y, 0, x, y, r); g.addColorStop(0, 'rgba(' + c + ',' + a.toFixed(3) + ')'); g.addColorStop(0.35, 'rgba(' + c + ',' + (a * 0.4).toFixed(3) + ')'); g.addColorStop(1, 'rgba(' + c + ',0)'); F.fillStyle = g; F.fillRect(x - r, y - r, r * 2, r * 2); }
  function art() { var A = window.REBELL_SAITEN; if (!im && A) { im = { hai: new Image(), kao: new Image() }; im.hai.src = A.hai; im.kao.src = A.kao; } return im; }
  function ok(q) { return !!(q && q.complete && q.naturalWidth); }
  function fuda(F, x, y, r, a, u) {      // 札: 白い丸に、紅いふちと「宿直」（ゲームの中の札と同じ形）。u = うらおもて（-1〜1）
    F.save(); F.translate(x, y); F.rotate(a); F.scale(Math.max(0.12, Math.abs(u)), 1); F.beginPath(); F.arc(0, 0, r, 0, 7); F.fillStyle = '#b3202c'; F.fill(); F.beginPath(); F.arc(0, 0, r * 0.84, 0, 7); F.fillStyle = u > 0 ? '#f6efdc' : '#8f1a26'; F.fill();
    if (u > 0) { F.fillStyle = '#2a2230'; F.textAlign = 'center'; F.textBaseline = 'middle'; F.font = '700 ' + (r * 0.69).toFixed(2) + 'px ' + FONT; F.fillText('宿直', 0, -r * 0.06); F.fillStyle = '#b3202c'; F.fillRect(-r * 0.44, r * 0.47, r * 0.88, r * 0.08); }
    F.restore();
  }

  R.Saiten = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'saiten'; },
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
      if (box) { if (t < 4) { F.fillStyle = '#0c1a33'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!A || !ok(A.hai)) { F.fillStyle = '#5a4f8e'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.imageSmoothingEnabled = true; F.drawImage(A.hai, 0, 0, W, H);
      for (i = 0; i < 96; i++) {      // 水のきらめき（沖の線 y 208.6 から、波打ちぎわの線まで）
        u = Math.pow(star(i + 400), 1.6); x = 246 + star(i + 430) * 234; v = 217 + (x - 246) * 0.092; y = 209 + u * (v - 211); s = (1.6 + u * 9) * (0.6 + star(i + 450)); a = 0.62 * Math.pow(Math.max(0, Math.sin(t * (0.02 + 0.016 * star(i + 470)) + i * 1.9)), 3); if (a < 0.02) continue;
        F.globalAlpha = a; F.fillStyle = i % 4 ? '#ffd9d2' : '#cfe0ff'; F.fillRect(x - s / 2, y, s, u > 0.5 ? 0.8 : 0.5);
      }
      F.globalAlpha = 1; F.globalCompositeOperation = 'lighter';
      glow(F, 337.3, 111.8, 26 + Math.sin(t * 0.012) * 2, '255,70,110', 0.2 + 0.05 * Math.sin(t * 0.017));      // 紅い月
      k = 0.10 + 0.03 * Math.sin(t * 0.009); a = F.createLinearGradient(0, 40, 250, 210); a.addColorStop(0, 'rgba(255,206,150,' + k.toFixed(3) + ')'); a.addColorStop(1, 'rgba(255,190,140,0)'); F.fillStyle = a; F.fillRect(0, 0, W, H);      // 町の側から差してくる朝の光
      for (i = 0; i < 22; i++) { u = (star(i + 600) + t * (0.0005 + 0.0006 * star(i + 620))) % 1; x = u * (W + 40) - 20; y = 120 + star(i + 640) * 130 + Math.sin(u * 11 + i * 2.1) * 6 - u * 16; F.globalAlpha = Math.min(1, u * 6, (1 - u) * 6) * (0.25 + 0.25 * Math.sin(t * 0.05 + i)); F.fillStyle = '#ffe9cf'; F.fillRect(x, y, 0.9, 0.9); }      // 朝の風にのる、チョークの粉
      F.globalCompositeOperation = 'source-over'; F.globalAlpha = 1;
      u = ((t + 40) % 1500) / 760; if (u < 1) { x = 172 + u * 330; y = 204 - u * 150 - Math.sin(u * 6.6) * 17; F.globalAlpha = Math.min(1, u * 9); fuda(F, x, y, 5.4 + u * 1.6, Math.sin(t * 0.03) * 0.5, Math.cos(t * 0.052)); }      // 札。ひとりの襟から、朝の風が、沖へ持っていく
      F.globalAlpha = 1; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    face: function () { var A = art(); return A && ok(A.kao) ? A.kao : null; },      // クリア画面の顔（60_hud.js の picFrame）。名は出さない
    // クリア画面の評価。行の名前は、ページの宿直日誌と同じ
    grade: function () {
      var r = res || { sei: 0, rank: 'C', miss: 0, time: 0, fall: 0, ret: 0, hurt: 0, ara: 0, lv: 1, half: false }, down = function (v, a, b, c) { return v <= a ? 3 : v <= b ? 2 : v <= c ? 1 : 0; }, up = function (v, a, b, c) { return v >= a ? 3 : v >= b ? 2 : v >= c ? 1 : 0; };
      var rows = [
        ['宿直の仕事ぶり', SEI[r.sei] + '（' + NAN[r.lv] + '）', r.sei],
        ['海へ落ちた', r.fall + ' 回', down(r.fall, 0, 2, 5)],
        ['打たれた', r.hurt + ' 回', down(r.hurt, 0, 2, 5)],
        ['荷の粗', r.ara + ' / ' + NA, up(r.ara, 7, 4, 1)],
        ['かかった時間', r.half ? '途中の問から' : clock(r.time), r.half || !r.time ? 0 : down(r.time, 900, 1500, 2100)]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { time, fall, ret, hurt, ara, lv, half }）
    debugClear: function (o) { var d = { time: 1312, fall: 1, ret: 9, hurt: 2, ara: 4, lv: 1, half: 0 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'saiten', ch: 4, side: true, shooter: 'saiten', title: '寄り道　真夜中の採点', sub: 'SIDE TRIP  -  THE MIDNIGHT EXAM', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
