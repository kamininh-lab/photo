// 第6章 第1話（玉龍学園）「奪われた光」: まだ紅い月が のぼるまえの、昼休みの玉龍学園を、紅と蒼が二人で攻略する 3D アクション。STAGES[33]。
//   R.School（50_game.js の R.shooterOf が S.shooter === 'school' で選ぶ）。
//   2026-12-25 の要望:「第6章のマップを作りこみ、第6章は第1章マップ KAGOSHIMA CITY の過去編ということで作成してください。なお、この玉龍探索のステージを第6章第1ステージにしてほしいですが、
//   主人公二人が探索し、この校内探索を攻略するステージにしてほしい。なお、このステージは index と同じフォルダに、別ファイルとして作り、そして作りこんでほしい。」
//   ユーザーが選んだこと: 二人とも画面に出す（うしろから追うカメラ・いつでも入れかわる・紅と蒼の 3D モデル）／ マップは第1章の道を逆に 4 つ ／
//     眼鏡の少年は、帝国の騎士になる前の四角（名前も出す。騎士になったわけは、このステージでは言わない）／ 敵は、装置「時環炉」の誤作動でこぼれてきた、帝国の兵と機兵。
//     仕掛け・台詞・わすれ物・四つのかけらは、私の解釈。
//   2026-12-26 の要望:「この校内探索に、遠距離攻撃を追加し、スナイパーのような楽しさも入れてほしい。また、（中略）ステルスアクション要素をふんだんに取り入れ、かつ（中略）学園要素をふんだんに盛り込みたいので、いけるところまで徹底して、」
//     ユーザーが選んだこと: 本編を作りかえ、クリアのあとに任務も足す ／ 光の弓に、写真部の望遠レンズ（銃は出さない）／ 学園らしさは、公式に確かめた事を使う。中身は stages/school/src/（k_lens・k_body・k_alert・k_snipe・k_yane・k_mission ほか）。
//   ゲームの中身は school_light.html（index.html のとなり。rebell_src/stages/school/ の断片を、tools/make_school.py が 1 つに組む）。会話・絵・曲も、ぜんぶ そちらに入っている。
//   もとは、別の作品「校内探索 ― 奪われた光 ―」（art/参照ゲーム/校内探索_奪われた光/。ひとり用・一人称）。そちらは、そのまま残してある。
//   ここは入口だけ（90_m_shibushi.js・90_m_ue.js と同じ形）: 画面いっぱいの iframe で開き、終わりの知らせ（postMessage）を受けて、いつものクリア画面 → 第6章のマップへ。
//   途中の区切り・ひとコマ・わすれ物は、school_light.html がこの端末に覚える（localStorage の rebell_school_v1。つづきコードには入らない）。評価（D〜S）は本体のセーブ（r33）に入る。
//   番号の決まり: STAGES[33] で固定（62_map.js の CH[5].stages・セーブの r33）。ファイルの名前は 90_m_v_hiroba.js と 90_main.js のあいだ。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input;
  var W = 480, H = 270, PI2 = Math.PI * 2, FONT = '"Yu Gothic","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var RANKS = ['D', 'C', 'B', 'A', 'S'], TYPE = 'rebell-school', PAGE = 'school_light.html', KEY = 'rebell_school_v1', NO = 10;      // NO = みんなの わすれ物の数
  var IDX = R.STAGES.length;      // このステージの番号（33）
  var Z = null, box = null, fr = null, btn = null, res = null, pic = null;
  // 「もどる」のボタン: ふだんは「×」だけ。1 回目で字が変わり、4 秒（240 コマ）のうちに もう一度おすと戻る。ページは、右下のすみ（28 × 26 px、指のときは 44 × 36 px）に何も置かない（stages/school/src/page.html の .emb）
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
    box.style.cssText = 'position:fixed;inset:0;z-index:9000;background:#0e1a3a;';
    var f = fr = document.createElement('iframe'), tag = [];
    if (I.touchOn) tag.push('touch');      // 指で遊んでいたら、はじめから指の操作で
    if (muted()) tag.push('mute');
    f.src = PAGE + (tag.length ? '#' + tag.join('-') : ''); f.allow = 'fullscreen *; gamepad *; autoplay *'; f.setAttribute('allowfullscreen', '');      // * が要る: 本体のファイルをじかに開くと（file://）、となりのページも「別の所」とみなされ、* が無いと、パッドを調べる命令が断られる
    f.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;border:0;background:#0e1a3a;';
    box.appendChild(f);
    var b = btn = document.createElement('button');      // ページが読めなかったときにも、もどれるように
    var big = !!I.touchOn, bh = big ? 32 : 22;
    bw = big ? 40 : 24;
    b.type = 'button'; b.textContent = BTN; b.title = BTN_TITLE; b.setAttribute('aria-label', BTN_TITLE);
    b.style.cssText = 'position:absolute;right:4px;bottom:4px;z-index:2;box-sizing:border-box;width:' + bw + 'px;height:' + bh + 'px;padding:0;font:' + (big ? 16 : 12) + 'px/' + (bh - 2) + 'px ' + FONT + ';text-align:center;white-space:nowrap;color:#eaf4ff;background:rgba(14,26,58,.8);border:1px solid #7d95c8;border-radius:4px;cursor:pointer;opacity:.7;';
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
  function quit() {      // 途中でやめる: 第6章のマップの、玉龍学園のマスへ（開けなければタイトルへ）。区切りは、ページが覚えている
    if (!Z) return;
    close(); Z = null; look();
    var ch = R.STAGES[IDX].ch - 1;
    if (!(R.openMapCh && R.openMapCh(ch, R.mapNode ? R.mapNode(ch, IDX) : 0, false))) { G.state = 'title'; G.stateT = 0; }
  }
  function num(v, max) { v = Math.floor(Number(v)); return v >= 0 ? Math.min(max, v) : 0; }      // 数でないもの・負の数は 0
  // 知らせの中身を整える（別のファイルなので、届いた値をそのまま信じない）。time = 秒、down = 二人とも倒れた回数
  function tidy(d) { d = d || {}; return { rank: RANKS.indexOf(d.rank) >= 0 ? d.rank : 'D', time: num(d.time, 359999), down: num(d.down, 999), hit: num(num(d.parry, 9999) + num(d.dodge, 9999), 9999), omoi: num(d.omoi, NO), found: num(d.found, 999), snipe: num(d.snipe, 999) }; }
  function handle(d) {
    if (!d || d.type !== TYPE || !Z || Z.done) return;
    if (d.event === 'result') { if (R.mapRecord) R.mapRecord(IDX, tidy(d.data).rank); if (R.Save && R.Save.now) R.Save.now(); }      // 大機兵に勝った: 評価を すぐ覚える（このあと 結末のとちゅうで どの出方をしても残る）
    else if (d.event === 'clear') { res = tidy(d.data); close(); Z.done = true; look(); G.state = 'clear'; G.stateT = 0; R.bgm('clear'); }
    else if (d.event === 'quit') quit();
    else if (d.event === 'title') { if (R.toTitle) R.toTitle(); else quit(); }      // 「REBELL のタイトルへ」（90_main.js の toTitle が、ここを閉じてタイトルへ）
    else if (d.event === 'mute') { setMuted(!!d.muted); Z.mute = muted(); }      // ページで N をおした: 本体の音も合わせる（送り返さない）
  }
  window.addEventListener('message', function (e) { if (!e || !fr || e.source !== fr.contentWindow) return; handle(e.data); });      // 自分で開いたページからの知らせだけ

  // ---- 途中の区切りを、マップの説明に出す ----
  // 区切り（stages/school/src/k_steps.js の STEPS の id）→ 章の名前
  var CHAP = { gate: 0, gym: 0, sneak: 0, drill: 0, hall: 0, arena: 1, bow: 1, mato: 1, tera: 1, toschool: 2, cor1: 2, lamp2: 2, chase: 2, chime: 3, lib: 3, shiori: 3, yane: 4, ikki: 4, yard: 4, chem: 4, phys: 4, piloti: 5, oto: 5, nest: 6, field: 6, boss: 6 };
  var NAME = ['序「あの日の、昼休み」', '一の灯「朝の体育館」', '二の灯「まなびの廊下」', '三の灯「放送室の声」', '四の灯「三つの炎」', '五の灯「夕やけのピアノ」', '終「とどく手」'], at = -1;
  function look() {      // ページがこの端末に残した記録を読む（読めない端末では、いつもの説明のまま）
    var d = null, c; at = -1; try { d = JSON.parse(window.localStorage.getItem(KEY) || 'null'); } catch (e) { }
    c = d && typeof d === 'object' && d.s && typeof d.s === 'object' ? d.s.cp : null;
    if (typeof c === 'string' && c !== 'gate' && Object.prototype.hasOwnProperty.call(CHAP, c)) at = CHAP[c];
  }
  try {      // 62_map.js の説明の札（玉龍学園のマスの desc）を、記録に合わせて書きかえる
    var C6 = R.MAP_DEBUG.CH[5], INF = C6.INFO.filter(function (q) { return q && q.name === '玉龍学園'; })[0], base = INF && INF.desc;
    if (base) Object.defineProperty(INF, 'desc', { configurable: true, enumerable: true, get: function () { return at < 0 ? base : ['区切りまで、進んでいる。', 'つづきは、' + NAME[at] + 'から。']; } });
  } catch (e) { }
  look();

  function star(n) { var x = Math.sin(n * 127.1 + 11.7) * 43758.5453; return x - Math.floor(x); }
  function two(v) { return ('0' + v).slice(-2); }
  function clock(s) { var h = Math.floor(s / 3600); return (h ? h + ':' + two(Math.floor(s / 60) % 60) : Math.floor(s / 60)) + ':' + two(s % 60); }

  R.School = {
    on: function () { return !!Z && !!G.S && G.S.shooter === 'school'; },
    start: function () {
      Z = { t: 0, done: false, arm: 0, mute: muted() }; res = null;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      G.state = 'shoot'; G.stateT = 0; R.bgm(null);      // 曲は、ページが鳴らす
      open();
    },
    stop: function () { close(); Z = null; look(); },
    update: function () { G.t++; tick(); },
    idle: function () { tick(); },
    // クリア画面のうしろの絵: 光のもどった、昼休みの玉龍学園（09_school_art.js。ステージの中を写した絵）。ページが開いているあいだは見えないので、描かない（3D のじゃまをしない）
    draw: function (F, SCALE) {
      var t = Z ? Z.t : 0, i, x, y, a, gr, s;
      F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
      if (box) { if (t < 4) { F.fillStyle = '#0e1a3a'; F.fillRect(0, 0, W, H); } F.setTransform(1, 0, 0, 1, 0, 0); return; }
      gr = F.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#3b77c4'); gr.addColorStop(0.55, '#a9d2f2'); gr.addColorStop(0.56, '#d9cfb8'); gr.addColorStop(1, '#b9ab8e'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      if (!pic && window.REBELL_SCHOOL_ART) { pic = new Image(); pic.src = window.REBELL_SCHOOL_ART.clear; }
      if (pic && pic.complete && pic.naturalWidth) { F.save(); F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high'; s = 1.035 + 0.02 * Math.sin(t * 0.004); F.drawImage(pic, W / 2 - W * s / 2 + Math.sin(t * 0.0031) * 4, H / 2 - H * s / 2, W * s, H * s); F.restore(); }
      F.save(); F.globalCompositeOperation = 'lighter';      // 学園へ帰っていく、光のつぶ
      for (i = 0; i < 46; i++) { a = (star(i + 90) + t * (0.0009 + star(i + 30) * 0.0012)) % 1; x = star(i) * W + Math.sin(t * 0.011 + i) * 9; y = H * (1.04 - a * 0.9); s = 1.2 + star(i + 60) * 2.6; F.globalAlpha = Math.sin(a * Math.PI) * 0.75; gr = F.createRadialGradient(x, y, 0, x, y, s * 2.4); gr.addColorStop(0, 'rgba(255,248,214,.95)'); gr.addColorStop(0.35, 'rgba(255,216,120,.5)'); gr.addColorStop(1, 'rgba(255,190,80,0)'); F.fillStyle = gr; F.beginPath(); F.arc(x, y, s * 2.4, 0, PI2); F.fill(); }
      F.restore();
      gr = F.createRadialGradient(W / 2, H * 0.46, 90, W / 2, H * 0.5, 300); gr.addColorStop(0, 'rgba(10,18,44,.10)'); gr.addColorStop(1, 'rgba(10,18,44,.62)'); F.fillStyle = gr; F.fillRect(0, 0, W, H);
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    drawHud: function () { },
    // クリア画面の評価。行は 時間・二人とも倒れた回数・見つかった回数・望遠の一射・はじき返しと見切り・みんなの わすれ物（◆ は目安。stages/school/src/k_story.js の endStory と同じ線）。評価（D〜S）は、ページが出したもの
    grade: function () {
      var r = res || { rank: 'D', time: 0, down: 0, hit: 0, omoi: 0, found: 0, snipe: 0 };
      var rows = [
        ['かかった時間', clock(r.time), !res ? 0 : r.time < 2100 ? 3 : r.time < 2880 ? 2 : r.time < 4200 ? 1 : 0],
        ['二人とも倒れた回数', r.down + ' 回', !res ? 0 : r.down === 0 ? 3 : r.down < 2 ? 2 : r.down < 4 ? 1 : 0],
        ['見つかった回数', r.found + ' 回', !res ? 0 : r.found < 3 ? 3 : r.found < 6 ? 2 : r.found < 11 ? 1 : 0],
        ['望遠の一射', r.snipe + ' 回', r.snipe >= 12 ? 3 : r.snipe >= 6 ? 2 : r.snipe >= 2 ? 1 : 0],
        ['はじき返し・見切り', r.hit + ' 回', r.hit >= 30 ? 3 : r.hit >= 15 ? 2 : r.hit >= 5 ? 1 : 0],
        ['みんなの わすれ物', r.omoi + ' / ' + NO, r.omoi >= 10 ? 3 : r.omoi >= 6 ? 2 : r.omoi >= 2 ? 1 : 0]
      ];
      return { rows: rows, total: rows.reduce(function (a, q) { return a + q[2]; }, 0), rank: r.rank };
    },
    state: function () { return Z ? { t: Z.t, open: !!box, done: Z.done, res: res, src: fr ? fr.src : null, at: at } : null; },
    // 確認用: 終わりの知らせが来たことにする（o = { rank, time, down, parry, dodge, omoi, found, snipe }）
    debugClear: function (o) { var d = { rank: 'A', time: 2585, down: 1, parry: 14, dodge: 9, omoi: 6, found: 4, snipe: 9 }, k; for (k in (o || {})) d[k] = o[k]; handle({ type: TYPE, event: 'clear', data: d }); }
  };

  R.STAGES.push({
    id: 'gakuen', ch: 6, shooter: 'school', title: '第1話　玉龍学園　奪われた光', sub: 'STAGE 1  -  GYOKURYU ACADEMY : THE STOLEN LIGHTS', bgm: 'hiru', len: 480,
    ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
