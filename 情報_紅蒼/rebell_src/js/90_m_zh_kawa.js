// 第6章 第4話（甲突川）「むこう岸」: 日の沈んだばかりの川。橋を渡っても、もとの岸へ もどされる。紅と蒼が、水切りの石を つないで、むこう岸の かけらへ届かせる 3D。STAGES[43]。つづきは、第5話「あしたの月」（90_m_zk_tsuki.js）。
//   R.Kawa（50_game.js の R.shooterOf が S.shooter === 'kawa' で選ぶ）。
//   2027-01-01 の要望:「同じく第6章のステージの続きを作成して欲しい。ステージが河なので川にちなんだゲームを考えて提案し、作成をお願いしたい」
//     ユーザーが選んだこと: 遊びは「水切り」。最後に むこう岸に立つのは「顔の見えない人影」。
//     題・せりふ・橋を渡るともどされる筋・灯籠・水門・評価の決まりは、作り手の案。人影がだれかは、最後まで言わない。橋の名前・水害の事も出さない。
//   ゲームの中身は far_shore.html（index.html のとなり。rebell_src/stages/kawa/ の断片と、第2・3話の部品を、tools/make_kawa.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_y_shiro.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第6章のマップへ（川に灯がともり、桜島への道が開く。「第6章 完」は、2027-01-01 に第5話のあとへ移した = 66_chapter_end.js の R.END6）。
//   途中の区切り・遠投の記録・設定は、far_shore.html がこの端末に覚える（localStorage の rebell_kawa_v1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r43）に入る。
//   番号の決まり: STAGES[43] で固定（62_map.js の CH[5].stages・セーブの r43）。ファイルの名前は 90_m_zg_nagisa.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-kawa', PAGE = 'far_shore.html', KEY = 'rebell_kawa_v1';
  var IDX = R.STAGES.length;      // このステージの番号（43）
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに何も置かない（stages/kawa/page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0b1030;';
    var f = fr = document.createElement('iframe'), tag = ['in'];      // in = 本体の中で開いた（ページは、このしるしがあるときだけ、終わりを知らせてくる）
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + '#' + tag.join('-'); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 90_m_w_school.js と同じ
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0b1030;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff3e4;background:rgba(11,16,48,.8);border:1px solid #a58fc0;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 第6章のマップの、甲突川のマスへ（開けなければタイトルへ）。区切りは、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 3, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、stones = 投げた石、hops = 跳ねた数、pita = ぴたり、lamps = ともした灯（40 のうち）、cross = 紅蒼交錯
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), stones: num(d.stones, 9999), hops: num(d.hops, 99999), pita: num(d.pita, 99999), lamps: num(d.lamps, 40), cross: num(d.cross, 999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // かけらが もどった: 評価を すぐ覚える（このあと 結びのとちゅうで どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで音を消した: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 途中の区切りを、マップの説明に出す ----
  // 区切り（stages/kawa/ka_flow.js の ORDER）→ 区間の名前。はじまり（open）のときは、いつもの説明のまま
  var NAME = { p0: '「浅瀬」', p1: '「石の橋」', p2: '「石の橋」', p3: '「さかさまの流れ」', p4: '「さかさまの流れ」', mid: '「むこうからの輪」', p5: '「帝国の水門」', p6: '「帝国の水門」', p7: '「むこう岸」', end: '結び「むこう岸」' }, at = null;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && Object.prototype.hasOwnProperty.call(NAME, c)) at = c;
  }
  try {      // 62_map.js の説明の札（甲突川のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[5].INFO.filter(function (q) { return q.name === '甲突川'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at === null ? base : ['区切りまで、進んでいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }

  R.Kawa = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'kawa'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 灯のともった川と、船着き場の二人（09_kawa_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, k, x, y, a, gr, s, u;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0b1030'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#141a46'); gr.addColorStop(0.44, '#4c3f78'); gr.addColorStop(0.52, '#2a2c5c'); gr.addColorStop(1, '#0c1234'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_KAWA_ART) { pic = new Image(); pic.src = window.REBELL_KAWA_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); x = W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.5; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.restore(); }      // 上に、暗い膜と評価の窓がかさなる（60_hud.js）ので、明るめに描く
      F.save(); F.globalCompositeOperation = 'lighter';      // むこう岸のほうから、輪が ひとつずつ 近づいて、消える。灯の粉が、川の上を ゆっくり のぼる
      for (k = 0; k < 2; k++) for (i = 0; i < 5; i++) { a = (t - i * 26) % 300; if (a < 0 || a > 110) continue; u = a / 110; s = 0.30 + i * 0.17; x = k ? 434 - i * 9 : 40 + i * 8; y = 156 + i * 23; F.globalAlpha = 0.55 * (1 - u); F.strokeStyle = i % 2 ? '#ffb9a0' : '#a8fff0'; F.lineWidth = 1.5 * s + 0.4; F.beginPath(); F.ellipse(x, y, (4 + 30 * u) * s * 1.5, (1.2 + 8 * u) * s * 1.5, 0, 0, PI2); F.stroke(); }
      for (i = 0; i < 26; i++) { u = (star(i + 7) + t * (0.0009 + star(i + 40) * 0.0008)) % 1; x = star(i + 21) * W + Math.sin(u * 8 + i) * 8; y = 238 - u * 130; F.globalAlpha = 0.75 * Math.sin(u * Math.PI) * (0.6 + 0.4 * Math.sin(t * 0.07 + i * 2)); F.fillStyle = i % 4 ? '#ffd88a' : '#9affea'; F.beginPath(); F.arc(x, y, 0.8 + star(i + 60) * 0.9, 0, PI2); F.fill(); }
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行と ◆ の線は、ページの結果の窓（stages/kawa/ka_flow.js の W.grade）と同じ。評価（D〜S）は、ページが出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, stones: 0, hops: 0, pita: 0, lamps: 0, cross: 0 }, a = r.pita / Math.max(1, r.hops);
      var rows = [
        ['投げた石', r.stones + ' こ', !res || !r.stones ? 0 : r.stones <= 6 ? 3 : r.stones <= 10 ? 2 : r.stones <= 18 ? 1 : 0],
        ['ぴたり', r.pita + ' 回（' + Math.round(100 * a) + '%）', a >= 0.6 ? 3 : a >= 0.4 ? 2 : a >= 0.2 ? 1 : 0],
        ['ともした灯', r.lamps + ' / 40', r.lamps >= 32 ? 3 : r.lamps >= 20 ? 2 : r.lamps >= 10 ? 1 : 0],
        ['紅蒼交錯', r.cross + ' 回', r.cross >= 10 ? 3 : r.cross >= 5 ? 2 : r.cross >= 1 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, stones, hops, pita, lamps, cross }）
    debugClear: function (o) { var d = { rank: 'A', time: 420, stones: 8, hops: 92, pita: 58, lamps: 24, cross: 7 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'kawa', ch: 6, shooter: 'kawa', title: '第4話　甲突川　むこう岸', sub: 'STAGE 4  -  KOTSUKI RIVER : THE FAR SHORE', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
