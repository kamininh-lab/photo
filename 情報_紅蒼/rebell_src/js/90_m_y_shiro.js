// 第6章 第3話（城山）「沈まない夕日」: 帝国の伝令が 時のかけらの力で日を止め、同じ坂を走りつづける、終わらない夕方。紅と蒼が 2 台のバイクで、城山の下り坂を追う 3D レース。STAGES[35]。
//   R.Shiro（50_game.js の R.shooterOf が S.shooter === 'shiro' で選ぶ）。
//   2026-12-29 の要望:「ステージ3に、城山からの坂道を下る3dバイクのレースを作成して欲しい。エキサイトバイクのような感じにして欲しい。また、これは別のHTMLファイルで作って欲しい」
//     ユーザーが選んだこと: 物語の筋は「沈まない夕日」（帝国の伝令が、かけらの力で日を止め、同じ坂を走り続ける。追いついた二人は、最後は風よけになって届けさせる）。
//     題・せりふ・前の夕方の影・道の「時のしわ」・切手・赤い丸ポストは、私の解釈。手紙がだれへの物かは、最後まで言わない。橋の名前も出さない。
//   ゲームの中身は sunset_ride.html（index.html のとなり。rebell_src/stages/shiro/ の断片と、第2話の鹿児島の街 rebell_src/stages/sora/ を、tools/make_shiro.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   ここは入口だけ（90_m_x_sora.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第6章のマップへ。
//   途中の区切り・切手・坂くだりの時間・設定は、sunset_ride.html がこの端末に覚える（localStorage の rebell_shiro_v1 と rebell_shiro_ghost。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r35）に入る。
//   番号の決まり: STAGES[35] で固定（62_map.js の CH[5].stages・セーブの r35）。ファイルの名前は 90_m_x_sora.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-shiro', PAGE = 'sunset_ride.html', KEY = 'rebell_shiro_v1';
  var IDX = R.STAGES.length;      // このステージの番号（35）
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみに何も置かない（stages/shiro/page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#1b1436;';
    var f = fr = document.createElement('iframe'), tag = ['in'];      // in = 本体の中で開いた（ページは、このしるしがあるときだけ、終わりを知らせてくる）
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + '#' + tag.join('-'); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 90_m_w_school.js と同じ
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#1b1436;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#fff3e4;background:rgba(27,20,54,.8);border:1px solid #a58fc0;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 第6章のマップの、城山のマスへ（開けなければタイトルへ）。区切りは、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 2, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、fall = ころんだ、miss = やり直し、pita = ぴたり着地、cross = 紅蒼交錯（とんでいる間の入れかわり）、haji = はじいた影
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), fall: num(d.fall, 999), miss: num(d.miss, 999), pita: num(d.pita, 999), cross: num(d.cross, 999), haji: num(d.haji, 999) }; }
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
  // 区切り（stages/shiro/si_flow.js の ORDER）→ 区間の名前（stages/shiro/si_talk.js の UP.NAMES と同じ）。はじまり（open）のときは、いつもの説明のまま
  var NAME = { a0: '一周め「城山」', a1: '一周め「九十九折」', a2: '一周め「谷の道」', a3: '一周め「止まった街」', a4: '一周め「橋まで」', mid: '「届かない」', b0: '二周め「城山」', b1: '二周め「九十九折」', b2: '二周め「谷の道」', b3: '二周め「止まった街」', guard: '「風よけ」', end: '結び「橋の むこう」' }, at = null;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = null; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && Object.prototype.hasOwnProperty.call(NAME, c)) at = c;
  }
  try {      // 62_map.js の説明の札（城山のマスの desc）を、記録に合わせて書きかえる
    var INF = R.MAP_DEBUG.CH[5].INFO.filter(function (q) { return q.name === '城山'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at === null ? base : ['区切りまで、進んでいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function two(v) { return ('0' + v).slice(-2); }
  function clock(s) { var h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60); }

  R.Shiro = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'shiro'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 日が沈んで、灯のともった街と、赤いポスト（09_shiro_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, x, y, a, gr, s, q;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#1b1436'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a2352'); gr.addColorStop(0.34, '#7a4d86'); gr.addColorStop(0.50, '#e88a6a'); gr.addColorStop(0.52, '#3a2c52'); gr.addColorStop(1, '#241c3c'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_SHIRO_ART) { pic = new Image(); pic.src = window.REBELL_SHIRO_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); x = W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.globalCompositeOperation = 'lighter'; F.globalAlpha = 0.62; F.drawImage(pic, x, H / 2 - H * s / 2, W * s, H * s); F.restore(); }      // 上に、暗い膜と評価の窓がかさなる（60_hud.js）ので、明るめに描く
      F.save();      // 動きだした夕方の風に、葉がひらりと落ちていく。空には、いちばん星
      for (i = 0; i < 12; i++) { a = (star(i + 7) + t * (0.0012 + star(i + 40) * 0.0010)) % 1; x = star(i + 21) * W + Math.sin(a * 9 + i) * 22 - a * 60; y = a * (H + 24) - 12; q = a * 14 + i * 2; F.save(); F.translate(x, y); F.rotate(Math.sin(q) * 0.9 + i); F.scale(1, 0.35 + 0.65 * Math.abs(Math.cos(q * 0.7))); F.globalAlpha = 0.85 * Math.sin(a * Math.PI); F.fillStyle = i % 3 ? '#e2983e' : '#c9c25a'; F.beginPath(); F.moveTo(-4.2, 0); F.quadraticCurveTo(0, -3.2, 4.2, 0); F.quadraticCurveTo(0, 3.2, -4.2, 0); F.fill(); F.restore(); }
      F.globalCompositeOperation = 'lighter'; x = W * 0.155; y = H * 0.135; s = 1 + 0.35 * Math.sin(t * 0.06) + 0.15 * Math.sin(t * 0.23);
      gr = F.createRadialGradient(x, y, 0, x, y, 11 * s); gr.addColorStop(0, 'rgba(255,255,248,1)'); gr.addColorStop(0.16, 'rgba(255,244,214,.85)'); gr.addColorStop(0.4, 'rgba(255,224,170,.26)'); gr.addColorStop(1, 'rgba(255,220,170,0)'); F.fillStyle = gr; F.beginPath(); F.arc(x, y, 11 * s, 0, PI2); F.fill();
      F.globalAlpha = 1; F.strokeStyle = '#ffffff'; F.lineWidth = 0.9; F.beginPath(); F.moveTo(x - 7 * s, y); F.lineTo(x + 7 * s, y); F.moveTo(x, y - 7 * s); F.lineTo(x, y + 7 * s); F.stroke();
      F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行と ◆ の線は、ページの結果の窓（stages/shiro/si_flow.js の W.grade）と同じ。評価（D〜S）は、ページが出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, fall: 0, miss: 0, pita: 0, cross: 0, haji: 0 };
      var rows = [
        ['走った時間', clock(r.time), !res ? 0 : r.time < 172 ? 3 : r.time < 190 ? 2 : r.time < 225 ? 1 : 0],
        ['ころんだ回数', r.fall + ' 回', !res ? 0 : r.fall === 0 ? 3 : r.fall < 3 ? 2 : r.fall < 6 ? 1 : 0],
        ['ぴたり着地', r.pita + ' 回', r.pita >= 20 ? 3 : r.pita >= 11 ? 2 : r.pita >= 4 ? 1 : 0],
        ['紅蒼交錯', r.cross + ' 回', r.cross >= 9 ? 3 : r.cross >= 5 ? 2 : r.cross >= 1 ? 1 : 0],
        ['はじいた影', r.haji + ' 台', r.haji >= 9 ? 3 : r.haji >= 5 ? 2 : r.haji >= 1 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, fall, miss, pita, cross, haji }）
    debugClear: function (o) { var d = { rank: 'A', time: 176, fall: 1, miss: 0, pita: 21, cross: 6, haji: 7 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'shiro', ch: 6, shooter: 'shiro', title: '第3話　城山　沈まない夕日', sub: 'STAGE 3  -  SHIROYAMA : THE SUN THAT WILL NOT SET', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
