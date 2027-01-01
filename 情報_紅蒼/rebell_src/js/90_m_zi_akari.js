// 寄り道「島灯りの空」（第3章 奄美）: 古仁屋の次の日の夕方。紅と蒼が、灯りの消えた奄美大島の上を、気球から布のつばさで飛び、島に灯りを返しながら、笠利の空港へ降りる 3D の滑空。STAGES[44]。
//   R.Akari（50_game.js の R.shooterOf が S.shooter === 'akari' で選ぶ）。
//   2027-01-01 の要望:「第三章の奄美ステージの寄り道として、笠利空港にパラシュートやグライダーで奄美大島を一望できるステージを用意して欲しい。地形はblenderで作成して、ゲームはUnityで作成せよ。景観を重視したい」
//     ユーザーが決めたこと: 「島に灯りを返す夕空（紅と蒼）」。題・仕掛け・台詞は作り手の案。
//   地形は本物の標高・航空写真・建物・道の資料を Blender で組んだ物（出どころはページの題の画面に書いてある）。Unity で作り、画面の字・操作・曲といっしょに、1 つの HTML（island_lights.html）に組んである（rebell_src/stages/akari・unity/akari・tools/make_akari.py）。
//   ここは入口だけ（90_m_zf_kaeri.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第3章のマップの枝道のマスへ。
//   いちばん明るかった夜・見おろした景色・好みは、ページがこの端末に覚える（localStorage の rebell_akari1・akari_konomi。つづきコードには入らない）。評価は本体のセーブ（r44。枠は 64_save.js に用意ずみ）に入る。
//   番号の決まり: STAGES[44] で固定（62_map.js の CH[2].SIDES・セーブの r44）。ファイルの名前は 90_m_zh_kawa.js（43）と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var NA = { C: '宵の明星', B: '流れ星', A: '天の川', S: '満天' }, RANKS = ['C', 'B', 'A', 'S'];      // ページの成績の名前
  var TYPE = 'rebell-akari', PAGE = 'island_lights.html', KEY = 'rebell_akari1', NI = 22808, NM = 125, NK = 12, NS = 18;      // 家・集落・景色・月のしずくの、ぜんぶの数（akari/main.js と同じ）
  var IDX = R.STAGES.length;      // このステージの番号（44）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null, im = null;
  // 「もどる」のボタン（×）: 読みこみの間と、表示が止まった時だけ、右下に出す。始められるようになったら消す（ページの題・ひと休み・成績に「地図へもどる」がある）。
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
  function quit() {      // 途中でやめる: 枝道のマスへ（開けなければタイトルへ）
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。ie = 灯りの返った家、mura = 集落、kei = 見おろした景色、shizu = 月のしずく、chaku = 灯りの輪までの m、time = 秒
  //   評価の決まりは、ページの成績（akari/main.js の seisekiTukuru）と同じ
  function dan(v, q, low) { for (var i = 0; i < 3; i++) if (low ? v <= q[i] : v >= q[i]) return 3 - i; return 0; }
  function tidy(d) {
    d = d || {}; var r = { ie: num(d.ie, NI), mura: num(d.mura, NM), kei: num(d.kei, NK), shizu: num(d.shizu, NS), chaku: d.chaku >= 0 ? num(d.chaku, 9999) : 9999, time: num(d.time, 59999) }, p;
    r.dan = [dan(r.ie, [7500, 4000, 1500]), dan(r.kei, [12, 7, 3]), dan(r.shizu, [18, 14, 8]), dan(r.chaku, [12, 40, 120], true)];
    p = r.dan[0] * 2 + r.dan[1] + r.dan[2] * 0.5 + r.dan[3] * 0.5; r.rank = RANKS[r.dan[0] === 3 && p >= 9.5 ? 3 : p >= 6.5 ? 2 : p >= 3.5 ? 1 : 0]; return r;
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

  // ---- いちばん明るかった夜の数を、マップの説明に出す ----
  function ten(n) { return String(n).replace(/\B(?=(\d{3})+$)/g, ','); }
  function note(q) { if (!q || typeof q !== 'object') return; var o = rec || { clear: false, best: 0, kei: 0 }; rec = { clear: o.clear || !!q.clear, best: Math.max(o.best, num(q.best, NI)), kei: Math.max(o.kei, num(q.kei, NK)) }; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null, n = 0, v; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (d && typeof d === 'object') { for (v = num(d.kei, 4095); v; v >>= 1) n += v & 1; note({ clear: d.clear, best: d.best, kei: n }); }
  }
  function words(base) { return rec && rec.clear ? ['島じゅうの灯りが、今夜もともっている。', rec.kei >= NK ? '十二の景色を、ぜんぶ見た。' : '返した灯り、' + ten(rec.best) + ' 軒。'] : base; }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[2].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  // ---- クリア画面のうしろの絵: 灯りの返った島（09_akari_art.js）。動くのは、星・村の灯りのまたたき・沖へ帰る風 ----
  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function art() { var A = window.REBELL_AKARI; if (!im && A) { im = new Image(); im.src = A.shima; } return im; }
  // 絵の中の、村の灯りの場所（480×270 の座標）
  var AKARI = [[197, 196], [204, 189], [212, 193], [199, 207], [208, 203], [222, 187], [290, 197], [295, 203], [265, 222], [191, 224], [230, 236], [285, 140], [300, 148], [330, 125], [318, 124], [345, 127], [262, 160], [395, 149], [420, 178], [440, 181]];
  R.Akari = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'akari'; },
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
      var t = Z ? Z.t : 0, A = art(), i, a, r, g;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#05060d'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }      // ページが開いているあいだは見えない
      if (!A || !A.complete || !A.naturalWidth) { F.fillStyle = '#2a2550'; F.fillRect(0, 0, W, H); F.setTransform(1, 0, 0, 1, 0, 0); return; }
      F.imageSmoothingEnabled = true; F.drawImage(A, 0, 0, W, H); F.globalCompositeOperation = 'lighter';
      for (i = 0; i < 60; i++) {      // 星
        a = (0.35 + 0.3 * Math.sin(t * (0.02 + star(i) * 0.04) + i * 2.1)) * (1 - star(i + 90) * 0.8); if (a <= 0.02) continue;
        F.globalAlpha = a; F.fillStyle = i % 5 ? '#dfe6ff' : '#ffe0c0'; r = star(i + 30) > 0.85 ? 1 : 0.55; F.fillRect(star(i + 60) * W, Math.pow(star(i + 90), 1.3) * 96, r, r);
      }
      for (i = 0; i < AKARI.length; i++) {      // 村の灯り
        a = 0.20 + 0.12 * Math.sin(t * (0.025 + star(i + 200) * 0.03) + i * 1.7); r = 5 + star(i + 230) * 5;
        g = F.createRadialGradient(AKARI[i][0], AKARI[i][1], 0, AKARI[i][0], AKARI[i][1], r); g.addColorStop(0, 'rgba(255,206,128,' + a.toFixed(3) + ')'); g.addColorStop(1, 'rgba(255,170,90,0)'); F.globalAlpha = 1; F.fillStyle = g; F.fillRect(AKARI[i][0] - r, AKARI[i][1] - r, r * 2, r * 2);
      }
      F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行の名前は、ページの成績と同じ
    grade: function () {
      var r = res || tidy({});
      var rows = [
        ['返した灯り', ten(r.ie) + ' 軒', r.dan[0]],
        ['見おろした景色', r.kei + ' / ' + NK, r.dan[1]],
        ['月のしずく', r.shizu + ' / ' + NS, r.dan[2]],
        ['灯りの輪まで', r.chaku > 2000 ? '遠く' : r.chaku + ' m', r.dan[3]],
        ['空にいた時間', clock(r.time), r.time >= 600 ? 3 : r.time >= 420 ? 2 : r.time >= 240 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    name: function () { return NA[(res || tidy({})).rank]; },      // 確認用
    record: function () { return rec; },      // 確認用
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする
    debugClear: function (o) { var d = { ie: 6840, mura: 88, kei: 8, shizu: 15, chaku: 9, time: 742 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'akari', ch: 3, side: true, shooter: 'akari', title: '寄り道　島灯りの空', sub: 'SIDE TRIP  -  THE ISLAND LIGHTS UP', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
