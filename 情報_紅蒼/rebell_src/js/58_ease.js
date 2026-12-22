// 負けると少しやさしく（2026-12-22）。ユーザーの答え: むずかしさは「いまの固定のまま、同じ所で何度も負けた人だけ、受ける傷が減るなどの手助けが入る」。難易度を選ぶ画面は足さない。
//   同じ再開の地点で負けた回数を数える。1 回目は何も変わらない。2 回目で手助け 1、3 回目で 2、4 回目からは 3（いちばん上）。
//   先の地点へ進む・クリアする・ステージを最初から始めると、元に戻る。セーブには残さない。評価（S〜D）の「やり直した回数」の決まりは、これまでどおり。
//   手助けの中身: 受ける傷が 0.8・0.65・0.5 倍。ステージによって、もう 1 つ（下の MORE）。
//   入っているときは、ゲームオーバーの画面と、やり直しの始めに、字で知らせる（かくさない）。
//   マングローブ（77_roguelite.js）だけは数えない（倒れるたびに しずくで強くなる決まりが、もとからあるため）。
//   面の中でやり直すステージ（83 与論城跡・84 赤崎・85 百合ヶ浜）は、面をしくじったときに自分で lost() を呼ぶ。
//   再開の地点: 自分で画面を描くステージは spot()（中の ckpt）、ふつうのステージは G.respawn。
//   回数・割合・言い方は私の解釈。数字を変えるときは、ここだけを直す。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game;
  var DMG = [1, 0.8, 0.65, 0.5], CHASE = [1, 0.9, 0.8, 0.7], SAY = ['', '20% 減', '35% 減', '半分'], MAX = 3, NOTE = 270;
  var E = { stage: -1, spot: null, n: 0, lv: 0, res: 0, prev: '', note: 0, T: NOTE, head: '', body: '' };

  // ---- ステージごとの、もう 1 つの手助け（n = 手助けの数）。only = 傷のことは言わない（傷を受けないステージ）
  function fall(n) { return '落ちても ' + n + ' 回は助かる'; }
  function boss() { return 'ボスの体力も減る'; }
  function foe() { return '相手の体力も減る'; }
  var MORE = {
    city: fall, tower: fall, school: fall, taniyama: fall, hirakawa: fall,      // 落ちても、相棒が引き上げる（50_game.js の easeRescue）
    escape: function () { return '見張りに気づかれにくい'; },      // 57_stealth.js
    naze: function (n) { return '見張りに気づかれるまでの時間が ' + ['', '1.3', '1.5', '2'][n] + ' 倍'; },      // 74_topdown.js
    kiire: boss, ibusuki: boss, koniya: boss, uchinoura: foe, kanoya: foe,      // もとからある決まり（stg/65_boss.js・71・78・90）
    ikeda: function () { return '追っ手の群れも 少しおそい'; }, ogawa: function () { return '荷に引きはなされにくい'; }, tarumi: function () { return 'うしろの本隊も 少しおそい'; },
    yoronjo: function (n) { return 'レオナの結界 ＋' + n + ' 枚'; }, akasaki: function (n) { return 'はじめのしずく ＋' + drops(n); }, yurigahama: function () { return '拍が少しずれても 当たる'; }
  }, ONLY = { naze: 1 };
  // 知らせの高さ（1920 x 1080。やり直しの始めの 4 秒に、どのステージでも字の出ない所を測って決めた）
  var NY = { naze: 852, escape: 690, akasaki: 732, sata: 752, ogawa: 752, tarumi: 692, uchinoura: 892, kaimon: 752, yoronjo: 900 };

  function drops(n) { return n * 30; }      // 赤崎: はじめのしずくに足す数（道具 1 つが 30〜45）
  function shooter() { var s = R.shooterOf ? R.shooterOf() : null; return s && s.on && s.on() ? s : null; }
  function spot() { var s = shooter(), q = G.respawn; if (s) return s.spot ? s.spot() : 0; return q ? Math.round(q.x) + ',' + Math.round(q.y === undefined ? 0 : q.y) : '0'; }
  function words(n) { var f = G.S && MORE[G.S.id], m = f ? f(n) : ''; return ONLY[G.S && G.S.id] ? m : '受ける傷 ' + SAY[n] + (m ? '・' + m : ''); }
  function tell(head, body, T) { E.head = head; E.body = body; E.note = E.T = T; }

  function reset() { E.stage = -1; E.spot = null; E.n = 0; E.lv = 0; E.res = 0; E.note = 0; }
  // 負けた（ゲームオーバーの 1 コマ目と、面の中のやり直し）
  function lost() {
    if (!G.S || G.S.shooter === 'rogue') { reset(); return; }
    var s = spot(); if (E.stage === G.stageIdx && E.spot === s) E.n++; else { E.stage = G.stageIdx; E.spot = s; E.n = 1; }
    E.lv = Math.min(MAX, E.n - 1); E.res = E.lv; E.note = 0;
    if (E.lv) tell('手助け ' + E.lv, words(E.lv), NOTE);
  }
  // 毎コマ（90_main.js の update の初め）: 負けた・クリアした・先の地点へ進んだ、を見はる
  function frame() {
    var st = G.state;
    if (st === 'gameover') { if (E.prev !== 'gameover') lost(); }
    else if (st === 'clear') { if (E.n) reset(); }
    else if ((st === 'play' || st === 'shoot') && !paused()) {
      if (E.note > 0) E.note--;
      if (E.lv && E.stage === G.stageIdx && E.spot !== spot()) { reset(); tell('難所をこえた！', '手助けは、ここまで', 170); }
    }
    E.prev = st;
  }
  function paused() { var s = shooter(); return !!(s && s.paused && s.paused()); }

  // ---- 字の札（ゲームオーバーの画面と、やり直しの始め）。幅に入らなければ 2 段に
  function pill(g, head, body, y, a, x0, x1, px) {
    var U = R.UI, room = x1 - x0 - 48, sep = 26, w1 = U.tw(g, head, px), w2 = U.tw(g, body, px), two = w1 + sep + w2 > room, q = two ? U.fit(g, body, room, px, 20) : px, w, h, x, cx = (x0 + x1) / 2;
    if (two) w2 = U.tw(g, body, q);
    w = (two ? Math.max(w1, w2) : w1 + sep + w2) + 48; h = two ? px + q + 44 : px + 28; x = cx - w / 2;
    g.save(); g.globalAlpha = a; g.fillStyle = 'rgba(8,26,30,0.9)'; g.fillRect(x, y, w, h); g.strokeStyle = '#9dffb0'; g.lineWidth = 3; g.strokeRect(x, y, w, h);
    if (two) { U.T(g, head, cx, y + px + 10, px, '#9dffb0', 'center', U.font, '#04140c', 5); U.T(g, body, cx, y + px + q + 24, q, '#ffffff', 'center', U.font, '#04140c', 5); }
    else { U.T(g, head, x + 24, y + px + 9, px, '#9dffb0', 'left', U.font, '#04140c', 5); U.T(g, body, x + 24 + w1 + sep, y + px + 9, px, '#ffffff', 'left', U.font, '#04140c', 5); }
    g.restore();
  }
  // やり直しの始め・難所をこえたとき。指で遊ぶときは、左右のボタンの間に収める
  function draw(g) {
    if (!(E.note > 0) || paused() || !G.S) return;
    var U = R.UI, y = NY[G.S.id] || 812, t = R.input.touchOn && U.gap ? U.gap() : [360, 1560], a = Math.max(0, Math.min(1, E.note / 20, (E.T - E.note + 1) / 12));
    pill(g, E.head, E.body, y - 28, a, t[0], t[1], 28);
  }
  function drawOver(g, a) { if (E.lv) pill(g, '手助け ' + E.lv, '次は、' + words(E.lv), 646, a, 200, 1720, 30); }      // 60_hud.js の R.drawGameOver から

  R.Ease = {
    level: function () { return E.lv; }, k: function () { return DMG[E.lv]; }, chase: function () { return CHASE[E.lv]; },      // chase = 追っ手が詰めてくる速さ・離される速さ
    dmg: function (d) { return E.lv ? Math.max(1, Math.round(d * DMG[E.lv])) : d; },      // 手助けがないときは、数をまったく変えない
    drops: function () { return drops(E.lv); },
    rescues: function () { return E.res; }, useRescue: function () { return E.res > 0 ? E.res-- : 0; },      // 落ちても助かる、のこりの回数（やり直すたびに戻る）
    lost: lost, reset: reset, frame: frame, draw: draw, drawOver: drawOver, shown: function () { return E.note > 0; }, st: function () { return E; }
  };
})();
