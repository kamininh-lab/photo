// 寄り道「谷山の空」（第2章 第1話 谷山の枝道）: 3D の足場をつたって、谷山の港から星空まで、とことん上へ上るゲーム。STAGES[31]。
//   R.Ue（50_game.js の R.shooterOf が S.shooter === 'ue' で選ぶ）。
//   2026-12-24 の要望:「第2章のステージ1の寄り道で、オンリーアップのような３Dマップでとことん上に上るゲームを作成してください。キャラは主人公の３Dモデルを使い、とことん行けるとこまで上るゲームにします。」
//   ユーザーが選んだこと: てっぺん（360 m）で終わりの会話と評価、その先は、終わりのない「空の果て」で高さの記録 ／ 本当に落ちる＋さわった旗へもどれる ／ 紅と蒼は、いつでも入れかわる ／
//     谷山の町から星空へ ／ 港の物が空に浮いているのは、ほどけた龍の、やさしい風。足場・近道・写真・台詞は、私の解釈。
//   ゲームの中身は sky_climb.html（index.html のとなり。rebell_src/stages/climb/ の断片を、tools/make_climb.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_tsukiura.js・90_m_v_hiroba.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第2章のマップの枝道のマスへ。
//   途中の旗・いちばん高い記録・写真は、sky_climb.html がこの端末に覚える（localStorage の rebell_ue1 など。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r31）に入る。
//   番号の決まり: STAGES[31] で固定（62_map.js の CH[1].SIDES・セーブの r31）。ファイルの名前は 90_m_tsukiura.js と 90_m_v_hiroba.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-ue', PAGE = 'sky_climb.html', KEY = 'rebell_ue1', TOP = 360, NP = 6, NL = 60;
  var IDX = R.STAGES.length;      // このステージの番号（31）
  var Z = null, box = null, fr = null, btn = null, res = null, rec = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない（stages/climb/up_page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0d1f38;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0d1f38;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#eaf4ff;background:rgba(13,31,56,.8);border:1px solid #6f93bd;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる・上りおえたあとの「マップへもどる」: 谷山からの枝道のマスへ（開けなければタイトルへ）。さわった旗は、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    if (!(R.openMapSide && R.openMapSide(R.STAGES[IDX].ch - 1, IDX))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、backs = 旗へもどった回数
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 59999), backs: num(d.backs, 999), photos: num(d.photos, NP), lights: num(d.lights, NL) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.rec) note(d.rec);
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // てっぺんの評価が決まった: すぐ覚える（このあと「空の果て」へ行っても、どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // 「タイトルに戻る」（90_main.js の toTitle が、ここを閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで M をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- いちばん高い記録を、マップの説明に出す ----
  function note(q) { if (!q || typeof q !== 'object') return; var b = num(q.best, 99999), e = num(q.end, 99999), r = { best: b, end: e > TOP ? e : 0, clear: !!q.clear, run: !!q.run }; if (!rec || r.best >= rec.best || r.end >= rec.end) rec = r; }
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、知らせで来た分だけ）
    var d = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    if (d && typeof d === 'object' && d.rec && typeof d.rec === 'object') note({ best: d.rec.best, end: d.rec.end, clear: d.rec.clear, run: !!(d.run && /1/.test(String(d.run.flags) + String(d.run.sm))) });
  }
  function words(base) {
    if (!rec || rec.best < 1) return base;
    return rec.end ? ['いちばん高い記録は、空の果ての ' + rec.end + ' m。', rec.run ? 'さわった旗から、つづきを上れる。' : '空のむこうには、まだ先がある。'] : ['いちばん高い記録は、' + rec.best + ' m。', rec.run ? 'さわった旗から、つづきを上れる。' : rec.clear ? 'てっぺんの先に、「空の果て」が開いている。' : '空のむこうまで、のぼっていけそうだ。'];
  }
  try {      // 62_map.js の説明の札（枝道の info.desc）を、記録に合わせて書きかえる
    var SD = R.MAP_DEBUG.CH[1].SIDES.filter(function (q) { return q.stage === IDX; })[0], base = SD && SD.info.desc;
    if (base) Object.defineProperty(SD.info, 'desc', { configurable: true, enumerable: true, get: function () { return words(base); } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function clock(s) { return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }

  R.Ue = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'ue'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 夕焼けの雲の海から星空へ、足場がらせんに上っていく。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, u, x, y, s, gr, a;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0d1f38'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#0a1230'); gr.addColorStop(0.36, '#2b2c6e'); gr.addColorStop(0.62, '#a4567e'); gr.addColorStop(0.8, '#ffa96a'); gr.addColorStop(1, '#ffe2a4'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.fillStyle = '#ffffff'; for (i = 0; i < 70; i++) { u = star(i + 70); F.globalAlpha = (1 - u) * (0.45 + 0.35 * Math.sin(t * 0.05 + i)); s = 0.5 + star(i + 140) * 0.9; F.fillRect(star(i) * W, u * 118, s, s); } F.globalAlpha = 1;
      F.save(); F.globalCompositeOperation = 'lighter'; F.lineCap = 'round';      // 龍の、やさしい風: 上へ流れる、うすい緑の帯
      for (k = 0; k < 3; k++) { F.strokeStyle = 'rgba(93,255,198,' + (0.10 + k * 0.05) + ')'; F.lineWidth = 9 - k * 3.4; F.beginPath(); for (i = 0; i <= 44; i++) { u = i / 44; x = W / 2 + Math.sin(u * 9.4 + t * 0.012 + k * 0.5) * (150 - u * 92); y = H + 8 - u * (H + 26); if (i) F.lineTo(x, y); else F.moveTo(x, y); } F.stroke(); }
      F.restore();
      for (i = 0; i < 15; i++) {      // 足場（港のコンテナ・木箱・板・星の石）。上ほど小さい
        u = i / 14; a = u * 9.4 + 0.35; s = 1.15 - u * 0.75; x = W / 2 + Math.sin(a) * (168 - u * 96); y = 236 - u * 218 + Math.sin(t * 0.03 + i * 1.7) * 2.2; k = u > 0.78 ? 3 : i % 3;
        F.save(); F.translate(x, y); F.scale(s, s); F.fillStyle = 'rgba(10,14,40,.28)'; F.fillRect(-17, 9, 34, 3);
        if (k === 3) { F.fillStyle = '#fff2b0'; F.beginPath(); for (var n = 0; n < 10; n++) { a = n / 10 * PI2 - Math.PI / 2; F.lineTo(Math.cos(a) * (n % 2 ? 5 : 12), Math.sin(a) * (n % 2 ? 5 : 12) * 0.8); } F.closePath(); F.fill(); }
        else if (k === 0) { F.fillStyle = ['#c4473c', '#2f7fb8', '#3f9a72'][(i / 3 | 0) % 3]; F.fillRect(-19, -6, 38, 15); F.fillStyle = 'rgba(255,255,255,.35)'; F.fillRect(-19, -6, 38, 2.4); F.fillStyle = 'rgba(0,0,0,.18)'; for (n = -16; n < 19; n += 5) F.fillRect(n, -3.6, 1.6, 12.6); }
        else if (k === 1) { F.fillStyle = '#b98249'; F.fillRect(-10, -8, 20, 18); F.fillStyle = '#e2b071'; F.fillRect(-10, -8, 20, 3); F.strokeStyle = '#7c5128'; F.lineWidth = 1.4; F.strokeRect(-9, -7, 18, 16); }
        else { F.fillStyle = '#d9c29a'; F.fillRect(-17, -2, 34, 5); F.fillStyle = '#fff0cf'; F.fillRect(-17, -2, 34, 1.6); }
        F.restore();
      }
      for (k = 0; k < 3; k++) { F.fillStyle = ['rgba(255,214,170,.55)', 'rgba(255,232,208,.72)', 'rgba(255,248,240,.9)'][k]; for (i = 0; i < 9; i++) { x = ((star(i + k * 20 + 300) * 620 + t * (0.05 + k * 0.05)) % 620) - 70; F.beginPath(); F.ellipse(x, 246 + k * 11, 46 + star(i + k * 20 + 340) * 34, 11 + star(i + 380) * 7, 0, 0, PI2); F.fill(); } }      // 雲の海
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行は 時間・旗へもどった回数・写真・龍の光（◆ は目安。stages/climb/up_flow.js の F.result と同じ線）。評価（D〜S）は、ページが出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, backs: 0, photos: 0, lights: 0 };
      var rows = [
        ['かかった時間', clock(r.time), !res ? 0 : r.time <= 720 ? 3 : r.time <= 1200 ? 2 : r.time <= 2100 ? 1 : 0],
        ['旗へもどった回数', r.backs + ' 回', !res ? 0 : r.backs === 0 ? 3 : r.backs <= 4 ? 2 : r.backs <= 12 ? 1 : 0],
        ['記念の写真', r.photos + ' / ' + NP, r.photos >= 6 ? 3 : r.photos >= 4 ? 2 : r.photos >= 2 ? 1 : 0],
        ['龍の光', r.lights + ' / ' + NL, r.lights >= 54 ? 3 : r.lights >= 36 ? 2 : r.lights >= 18 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    record: function () { return rec; },      // 確認用: いちばん高い記録
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, backs, photos, lights }）
    debugClear: function (o) { var d = { rank: 'A', time: 1130, backs: 3, photos: 5, lights: 41 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'ue', ch: 2, side: true, shooter: 'ue', title: '寄り道　とことん、上へ', sub: 'SIDE TRIP  -  HIGHER AND HIGHER', bgm: 'moon', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
