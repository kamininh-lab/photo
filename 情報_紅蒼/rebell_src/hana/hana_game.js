// ===== hana_game.js =====
// 寄り道「桜島桟橋」（花札・こいこい）の画面と進行。
//   流れ: 出会いの会話 → 遊び方（はじめての回）→ こいこい 3 局 → 結果 → 終わりの会話 → REBELL へ知らせる（postMessage）。
//   勝負の中身は hana_flow.js が返す「できごと」を、順に動きにして見せるだけ（画面の札 D は、できごとで書きかえる。決まりの中身は直接さわらない）。
//   操作: クリック・タップ / ← → でえらぶ・Z（Enter・Space）で決める・X でもどる・Esc でメニュー・M で音のオン・オフ / ゲームパッド。動きの途中の入力は受けない。
//   初心者むけの助け（私の解釈）: 合う札が光る・札の左上に月の数字・右下に種類・「あと 1 枚」の役・こいこいの前に相手のすすみ具合。
//   知らせ: { type: 'rebell-hana', event: 'clear', mine, hers, win, score, yaku, koikoi, rank } / event: 'result'（結果が決まったとき。中身は clear と同じ）/ 'quit'（マップへ）/ 'title'（タイトルへ）
//           / 'mute'（M キーで音を切りかえた。muted = 消したか）。REBELL からも、同じ形の 'mute' が届く（本体で M をおしたとき）
//   確認用: ?seed=N（配りを固定）?auto=1（紅と蒼も自動）?fast=1（動きと間を無くす）?cards=1（札の一覧）?mute=1
//   REBELL からの合図（- でつなぐ）: #touch（指）/ #named（名前を聞いたあと）/ #met（前に遊んだ）/ #mute（音を消している）
//     window.__hana = { state(), st(), skipTo(名前, 中身), soak(n), hits(), tap(x, y), press(名前), run(秒) }
(function () {
  'use strict';
  var V = Hana, R = HanaRules, AI = HanaAI, T = HANA_TALK, A = HanaAudio, L = V.L, W = V.W, H = V.H, text = V.text;
  var cv = document.getElementById('cv'), g = cv.getContext('2d'), errBox = document.getElementById('err');
  var Q = {}; location.search.replace(/[?&]([^=&]+)=?([^&]*)/g, function (_, k, v) { Q[k] = v || '1'; });
  var TAGS = (location.hash || '').replace(/^#/, '').split('-');      // REBELL（90_m_hana.js）が付ける合図。- でつなぐ: touch / named / met / mute
  function tag(k) { return TAGS.indexOf(k) >= 0; }
  var TOUCH = tag('touch'), AUTO = Q.auto === '1', EMBED = window.parent !== window, MUTE = Q.mute === '1' || tag('mute');
  var speed = Q.fast === '1' ? 0 : 1, SEED = Q.seed ? +Q.seed : ((Date.now() ^ (Math.random() * 1e9)) >>> 0), quiet = false;
  var KEY = 'rebell_hana_v1';
  function loadSave() { try { var o = JSON.parse(localStorage.getItem(KEY) || '{}') || {}; return { best: +o.best || 0, howto: !!o.howto, won: !!o.won }; } catch (e) { return { best: 0, howto: false, won: false }; } }
  function writeSave() { if (quiet) return; try { localStorage.setItem(KEY, JSON.stringify(save)); } catch (e) { } }
  var save = loadSave();
  // 名乗ったか・前に会ったか。REBELL の中（EMBED）では、REBELL のセーブから来た合図だけで決める:
  //   named = 寄り道の評価が B 以上（勝ったことがある）/ met = 評価がある（最後まで遊んだことがある）。つづきコードで別の端末へ移っても、新しく始めても、合う。
  //   この端末の覚え（won・howto）で決めるのは、単独で開いたときだけ。合図を、端末の覚えに書きこまない。
  function knowsName() { return tag('named') || (!EMBED && save.won); }
  function hasMet() { return knowsName() || tag('met') || (!EMBED && save.howto); }
  if (MUTE) A.mute(true);      // REBELL で音を消していたら（M キー）、ここでも鳴らさない
  var muteOn = MUTE;      // いま音を消しているか。M キーで切りかえる（REBELL と同じキー）

  var S = { scene: 'load', t: 0, named: knowsName(), mode: 'anim', sel: 0, menu: null, selKeep: 0, page: 0, howThen: null, talk: null, art: null, torn: false, cap: null,
    banner: null, say: null, cut: null, fx: null, mot: 0, motT: 0, motHold: false, ask: null, rend: null, pendPlay: null, opts: [], sum: null, newBest: false, sent: null, aid: true };
  var m = null, D = null, evq = [], wait = 0, fly = [], timers = [], hits = [], navN = 0, bgmOn = false;
  function foeName(short) { return S.named ? (short ? '千鶴' : '花小路 千鶴') : '？？？'; }

  // ---------------------------------------------------------------- 画面の札（D）と置き場所
  function fieldIds() { return D.slots.filter(function (c) { return c !== null; }); }
  function addSlot(id) {
    var cols = D.slots.length / 2, order = [], c, r, mid = (cols - 1) / 2;
    for (c = 0; c < cols; c++) order.push(c);
    order.sort(function (a, b) { return Math.abs(a - mid) - Math.abs(b - mid) || a - b; });      // まん中に近い列から
    for (c = 0; c < cols; c++) for (r = 0; r < 2; r++) if (D.slots[order[c] * 2 + r] === null) { D.slots[order[c] * 2 + r] = id; return; }
    D.slots.push(id, null);
  }
  function trimSlots() { while (D.slots.length > 16 && D.slots[D.slots.length - 1] === null && D.slots[D.slots.length - 2] === null) D.slots.length -= 2; }
  function posSlot(id) { var p = L.slot(D.slots.indexOf(id), D.slots.length); return [p[0], p[1], L.CS]; }
  function capList(p, t) { return D.cap[p].filter(function (c) { return R.CARDS[c].t === t; }); }
  function posCap(p, id) { var t = R.CARDS[id].t, list = capList(p, t), q = L.cap(p, V.TYPES.indexOf(t), list.indexOf(id), list.length); return [q[0], q[1], L.MS]; }
  function posHand(id) { var q = L.hand(D.hand.indexOf(id), D.hand.length, false); return [q[0], q[1], L.HS]; }
  function tween(id, keys, backUntil) { if (speed) fly.push({ id: id, k: keys, t: 0, back: backUntil || 0 }); }
  function flying(id) { for (var i = 0; i < fly.length; i++) if (fly[i].id === id) return true; return false; }
  function later(t, fn) { if (!speed) fn(); else timers.push({ t: t, fn: fn }); }
  function sfx(n) { return function () { A.sfx(n); }; }

  // ---------------------------------------------------------------- 千鶴の動き・ひとこと・かざり
  function mot(k, hold) { S.mot = k; S.motT = 0; S.motHold = !!hold; }
  function say(k) { if (T.say[k]) S.say = { text: T.say[k], t: 0 }; }
  function banner(a, b, dur) { S.banner = { a: a, b: b || '', t: 0, dur: dur || 1.4 }; }
  var SIGN = { 0: ['crane', 15], 28: ['moon', 16], 8: ['curtain', 17] };
  function signature(e) {      // 千鶴が 松に鶴・芒に月・桜に幕 を取ったら、カットイン
    if (e.p !== 1 || e.placed || !speed) return 0;
    for (var i = 0; i < e.taken.length; i++) if (SIGN[e.taken[i]]) { var q = SIGN[e.taken[i]]; S.cut = { key: 'cut_' + q[0], t: -0.7 }; later(0.7, function () { say(q[0]); mot(q[1]); A.sfx('yaku'); }); return 1.5; }
    return 0;
  }

  // ---------------------------------------------------------------- できごと → 画面
  function land(e, from, backUntil) {      // 札 e.card が from から来る。場に残るか、合う札といっしょに取り札へ
    var t1 = 0.28, hold = 0.36, t2 = 0.3, others, op, mid;
    if (e.placed) { addSlot(e.card); tween(e.card, [[0].concat(from), [t1].concat(posSlot(e.card))], backUntil); later(t1, sfx('card')); return t1 + 0.16; }
    others = e.taken.slice(1); op = others.map(posSlot); mid = [op[0][0] + 22, op[0][1] + 26, L.CS];
    others.forEach(function (c) { D.slots[D.slots.indexOf(c)] = null; });
    e.taken.forEach(function (c) { D.cap[e.p].push(c); });
    trimSlots();
    tween(e.card, [[0].concat(from), [t1].concat(mid), [t1 + hold].concat(mid), [t1 + hold + t2].concat(posCap(e.p, e.card))], backUntil);
    others.forEach(function (c, i) { tween(c, [[0].concat(op[i]), [t1 + hold].concat(op[i]), [t1 + hold + t2].concat(posCap(e.p, c))]); });
    later(t1, sfx('card')); later(t1 + hold, sfx('take'));
    return t1 + hold + t2 + 0.14;
  }
  function apply(e) {
    var d = 0.2, i, from, deck = [L.deck[0], L.deck[1], L.CS], rev = [L.reveal[0], L.reveal[1], L.CS], y;
    switch (e.type) {
      case 'deal':
        D = { hand: e.hand.slice(), foe: e.foeHand, slots: [], cap: [[], []], deck: e.deck, pend: null, round: e.round, dealer: e.dealer, koi: [0, 0], pts: m.pts.slice() };
        for (i = 0; i < 16; i++) D.slots.push(null);
        e.field.forEach(function (c, k) { D.slots[4 + k] = c; });      // まん中の 4 列に
        e.field.forEach(function (c, k) { tween(c, [[0].concat(deck), [k * 0.05].concat(deck), [k * 0.05 + 0.25].concat(posSlot(c))], k * 0.05 + 0.1); });
        D.hand.forEach(function (c, k) { tween(c, [[0].concat(deck), [0.4 + k * 0.05].concat(deck), [0.65 + k * 0.05].concat(posHand(c))], 0.5 + k * 0.05); });
        banner('第 ' + (e.round + 1) + ' 局', '親：' + (e.dealer ? foeName() : '紅と蒼'), 1.5); A.sfx('deal'); if (e.round === 0) say('start');
        S.mode = 'anim'; S.ask = null; S.rend = null; d = 1.5; break;
      case 'turn':
        if (e.p === 0) { S.mode = 'pick'; S.sel = Math.min(S.sel, Math.max(0, D.hand.length - 1)); d = 0; } else { S.mode = 'foe'; d = 0.75; }
        break;
      case 'play':
        if (e.p === 0) { from = posHand(e.card); D.hand.splice(D.hand.indexOf(e.card), 1); d = land(e, from, 0); }
        else { i = L.foeHand(D.foe - 1, D.foe); D.foe--; mot(13); d = land(e, [i[0], i[1], L.FS], 0.14); }
        d += signature(e); break;
      case 'draw':
        if (D.pend === e.card) { D.pend = null; d = land(e, rev, 0); }
        else { D.deck--; if (e.p === 1) mot(12); A.sfx('flip'); d = land(e, deck, 0.12); }
        d += signature(e); break;
      case 'needPick':
        D.deck--; D.pend = e.card; tween(e.card, [[0].concat(deck), [0.25].concat(rev)], 0.1); A.sfx('flip');
        S.mode = 'drawPick'; S.opts = e.matches.slice(); S.sel = 0; d = 0.3; break;
      case 'yaku':
        y = e.yaku.list.map(function (q) { return q.name + ' ' + q.pts + '文'; }).join('　');
        banner(foeName() + 'の役', y, 1.6); say('yakuHers'); A.sfx('yaku');
        if (e.yaku.list.some(function (q) { return /ko$/.test(q.key); })) { mot(19); S.fx = { kind: 0, t: 0 }; } else mot(8);
        d = 1.6; break;
      case 'koikoi':
        D.koi[e.p]++; banner('こいこい！', e.p ? foeName() : '紅と蒼', 1.3); A.sfx('koikoi');
        if (e.p) { say('koikoiHers'); mot(9); S.fx = { kind: 1, t: 0 }; } else say('koikoiMine');
        d = 1.3; break;
      case 'askKoi':
        S.mode = 'decide'; S.ask = e; S.sel = 0; say(e.yaku.points >= 7 ? 'bigMine' : 'yakuMine'); mot(20); A.sfx('yaku'); d = 0.35; break;
      case 'roundEnd':
        D.pts = e.pts.slice(); S.mode = 'roundEnd'; S.rend = e; S.ask = null; S.sel = 0;
        if (e.result.winner === 0) { say('agariMine'); A.sfx('agari'); } else if (e.result.winner === 1) { say('agariHers'); mot(8); A.sfx('lose'); } else say('flow');
        d = 0.6; break;
    }
    wait = d * speed;
  }
  function push(ev) { if (!ev) return false; S.mode = 'anim'; evq = evq.concat(ev); return true; }
  function canInput() { return S.scene === 'play' && !evq.length && wait <= 0 && !S.menu; }

  // ---------------------------------------------------------------- 紅と蒼の操作
  function choose(id) {      // 手札から出す
    if (!canInput() || S.mode !== 'pick') return;
    var mt = R.matches(fieldIds(), id);
    if (mt.length === 2) { S.mode = 'pickField'; S.pendPlay = id; S.opts = mt; S.sel = 0; A.sfx('ok'); return; }
    push(m.playerPlay(id));
  }
  function pickOpt(id) {      // 合う札が 2 枚のとき、どちらを取るか
    if (!canInput()) return;
    if (S.mode === 'pickField') push(m.playerPlay(S.pendPlay, id)); else if (S.mode === 'drawPick') push(m.playerPick(id));
  }
  function decide(what) { if (canInput() && S.mode === 'decide') push(m.playerDecide(what)); }
  function afterRound() {
    if (!canInput() || S.mode !== 'roundEnd') return;
    var e = S.rend, k; S.rend = null; S.mode = 'anim'; A.sfx('ok');
    if (e.last) { S.sum = m.summary(); S.newBest = S.sum.score > save.best; S.scene = 'result'; S.sel = 0; A.sfx(S.sum.win ? 'agari' : 'lose'); send('result', sumData()); return; }
    k = e.result.winner < 0 ? 'draw' : e.pts[0] > e.pts[1] ? 'lead' : e.pts[0] < e.pts[1] ? 'behind' : 'even';
    talk(T.between[k], function () { S.scene = 'play'; push(m.startRound()); });
  }

  // ---------------------------------------------------------------- 会話
  function talk(lines, then) { S.scene = 'talk'; S.talk = { lines: lines, i: -1, ch: 0, then: then }; S.art = null; S.torn = false; S.hide = lines.some(function (l) { return l.ev === 'meetArt'; }); nextLine(); }
  function lineLen(l) { return l.text.join('').length; }
  function onEv(k) {
    S.torn = k === 'torn';
    if (k === 'meetArt') { S.art = 'meet'; S.hide = false; } else if (k === 'artOff') S.art = null; else if (k === 'torn') mot(10, true);
    else if (k === 'name') { S.named = true; S.art = 'stand'; A.sfx('agari'); } else if (k === 'bow') { S.art = null; mot(7, true); } else if (k === 'leave') mot(23, true);
  }
  function nextLine() {
    var tk = S.talk, l; tk.i++; tk.ch = 0;
    if (tk.i >= tk.lines.length) { S.talk = null; S.art = null; S.torn = false; mot(0); tk.then(); return; }
    l = tk.lines[tk.i]; if (l.cap) S.cap = { text: l.cap, t: 0 };
    if (!l.ev) mot(0);
    onEv(l.ev);
  }
  function talkOK() { var tk = S.talk; if (!tk || S.menu) return; if (tk.ch < lineLen(tk.lines[tk.i])) tk.ch = 999; else { A.sfx('cursor'); nextLine(); } }
  function talkSkip() { var tk = S.talk; if (!tk) return; if (tk.lines.slice(tk.i).some(function (l) { return l.ev === 'name'; })) S.named = true; tk.i = tk.lines.length - 1; A.sfx('back'); nextLine(); }

  // ---------------------------------------------------------------- 進行
  function begin() {
    evq = []; wait = 0; fly = []; timers = []; D = null; m = null; S.sum = null; S.say = null; S.banner = null; S.cut = null; S.fx = null; S.cap = null; S.menu = null;
    S.named = knowsName();
    talk(S.named ? T.meetNamed : hasMet() ? T.meetAgain : T.meet, function () {
      if (save.howto) { startMatch(); return; }
      save.howto = true; writeSave(); S.scene = 'howto'; S.page = 0; S.sel = 1; S.howThen = startMatch;
    });
  }
  function startMatch() { m = new HanaFlow.Match({ seed: SEED++ }); S.scene = 'play'; S.sel = 0; evq = []; wait = 0; push(m.startRound()); }
  function ending() {
    if (S.scene !== 'result') return;
    var s = S.sum, was = S.named; A.sfx('ok');
    if (s.score > save.best) save.best = s.score;
    if (s.win) save.won = true;
    writeSave();
    talk(s.win ? (was ? T.winNamed : T.win) : was ? T.loseNamed : s.draw ? T.tie : T.lose, function () {
      S.scene = 'done'; S.sel = 0; send('clear', sumData());
    });
  }
  // 知らせの中身。結果が決まったら すぐ 'result' で知らせて（REBELL が評価を覚える。このあとメニューや「もどる」ボタンで出ても、結果は消えない）、終わりの会話のあとに同じ中身を 'clear' で
  function sumData() { var s = S.sum; return { mine: s.mine, hers: s.hers, win: s.win, score: s.score, yaku: s.yaku, koikoi: s.koikoi, rank: s.rank }; }
  function post(msg) { if (EMBED && !quiet) { try { window.parent.postMessage(msg, '*'); } catch (e) { } } }
  function send(event, data) {
    var msg = { type: 'rebell-hana', event: event }, k; for (k in data || {}) msg[k] = data[k];
    S.sent = msg;
    post(msg);
    return msg;
  }
  // 音のオン・オフ。tell = REBELL にも知らせる（本体の音も合わせる）。S.sent は書きかえない（終わりの画面の「もどる」は、終わりの知らせを送り直す）
  function setMute(b, tell) { muteOn = !!b; A.mute(muteOn); if (tell) post({ type: 'rebell-hana', event: 'mute', muted: muteOn }); }
  window.addEventListener('message', function (e) {      // REBELL（90_m_hana.js）からの知らせ: 本体のほうで M をおした
    var d = e && e.data;
    if (!EMBED || !e || e.source !== window.parent || !d || d.type !== 'rebell-hana') return;
    if (d.event === 'mute') setMute(!!d.muted, false);
  });
  function leave(event) { send(event); if (!EMBED && !quiet) location.href = 'index.html'; }

  // ---------------------------------------------------------------- メニュー
  var MENU = [['つづける', function () { closeMenu(); }], ['役の一覧', function () { S.menu = 'yaku'; S.sel = 0; }], ['遊び方', function () { S.menu = 'howto'; S.page = 0; S.sel = 1; }],
    ['札の印：', function () { S.aid = !S.aid; }], ['マップへ戻る', function () { leave('quit'); }], ['タイトルに戻る', function () { leave('title'); }]];
  function openMenu() { if (S.menu || S.scene === 'load' || S.scene === 'cards') return; S.selKeep = S.sel; S.menu = 'menu'; S.sel = 0; A.sfx('ok'); }
  function closeMenu() { S.menu = null; S.sel = S.selKeep; A.sfx('back'); }
  function back() {
    if (S.menu === 'menu') closeMenu(); else if (S.menu) { S.menu = 'menu'; S.sel = 0; A.sfx('back'); }
    else if (S.scene === 'play' && S.mode === 'pickField') { S.mode = 'pick'; S.sel = Math.max(0, D.hand.indexOf(S.pendPlay)); A.sfx('back'); }
  }

  // ---------------------------------------------------------------- 毎コマ
  function update(dt) {
    var i, f, tk;
    S.t += dt;
    if (S.menu) return;
    for (i = fly.length - 1; i >= 0; i--) { f = fly[i]; f.t += dt; if (f.t >= f.k[f.k.length - 1][0]) fly.splice(i, 1); }
    for (i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { f = timers[i].fn; timers.splice(i, 1); f(); } }
    S.motT += dt; if (S.mot !== 0 && !S.motHold && S.motT > 1.25) S.mot = 0;
    if (S.say && (S.say.t += dt) > 2.4) S.say = null;
    if (S.banner && (S.banner.t += dt) > S.banner.dur) S.banner = null;
    if (S.cut && (S.cut.t += dt) > 1.5) S.cut = null;
    if (S.fx && (S.fx.t += dt) > 0.9) S.fx = null;
    if (S.cap) S.cap.t += dt;
    if (S.scene === 'talk') {
      tk = S.talk; i = Math.floor(tk.ch); tk.ch += dt * (speed ? 42 : 9999);
      if (speed && Math.floor(tk.ch) > i && i % 3 === 0 && tk.ch < lineLen(tk.lines[tk.i])) A.sfx('talk');
      if (AUTO) nextLine();
      return;
    }
    if (AUTO && S.scene === 'howto') { S.howThen(); return; }
    if (AUTO && S.scene === 'result') { ending(); return; }
    if (S.scene !== 'play') return;
    if (wait > 0) { wait -= dt; return; }
    if (evq.length) { apply(evq.shift()); return; }
    if (S.mode === 'foe') { push(m.foeTurn()); return; }
    if (AUTO) { if (S.mode === 'roundEnd') afterRound(); else if (S.mode === 'pick' || S.mode === 'drawPick' || S.mode === 'decide') push(m.auto(AI.steady)); }
  }

  // ---------------------------------------------------------------- 入力
  // ボタン（hits）は、draw() が毎コマ作り直す。1 つ動かしたら、次に描くまでの残りは捨てる:
  //   同じコマに決定が 2 回届いても（キーの 2 つ押し・速い 2 度押し）、前の画面のボタンを動かさない（2026-12-22 のレビュー）
  function hit(x, y, w, h, fn, o) { o = o || {}; hits.push({ x: x, y: y, w: w, h: h, fn: fn, nav: o.nav ? navN++ : -1, direct: !!o.direct }); return hits[hits.length - 1].nav; }
  var finger = TOUCH;      // さいごの操作が指か（はじめは REBELL の合図 #touch）。うながしの字に使う: 指では「X でもどる」ができない
  function tap(x, y, touch) {
    finger = !!touch;
    for (var i = hits.length - 1; i >= 0; i--) {
      var h = hits[i];
      if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) {
        if (h.nav >= 0 && !h.direct && touch && S.sel !== h.nav) { S.sel = h.nav; A.sfx('cursor'); } else { if (h.nav >= 0) S.sel = h.nav; hits = []; h.fn(); }
        return true;
      }
    }
    return false;
  }
  function hover(x, y) { for (var i = hits.length - 1; i >= 0; i--) { var h = hits[i]; if (x >= h.x && x < h.x + h.w && y >= h.y && y < h.y + h.h) { if (h.nav >= 0 && S.sel !== h.nav) S.sel = h.nav; return; } } }
  function press(k) {
    var nav = hits.filter(function (h) { return h.nav >= 0; });
    finger = false;
    if (k === 'menu') { if (S.menu) closeMenu(); else openMenu(); }
    else if (k === 'left' || k === 'up') { if (nav.length) { S.sel = (Math.min(S.sel, nav.length - 1) + nav.length - 1) % nav.length; A.sfx('cursor'); } }
    else if (k === 'right' || k === 'down') { if (nav.length) { S.sel = (Math.min(S.sel, nav.length - 1) + 1) % nav.length; A.sfx('cursor'); } }
    else if (k === 'ok') { if (nav.length) { hits = []; nav[Math.min(S.sel, nav.length - 1)].fn(); } else if (S.scene === 'talk') talkOK(); }
    else if (k === 'back') back();
  }
  function first() { A.unlock(); if (!bgmOn && S.scene !== 'load') { bgmOn = true; A.bgm(true); } }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); first(); var p = pt(e); tap(p[0], p[1], e.pointerType === 'touch' || e.pointerType === 'pen'); try { window.focus(); } catch (x) { } });
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var p = pt(e); hover(p[0], p[1]); } });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', z: 'ok', Z: 'ok', Enter: 'ok', ' ': 'ok', x: 'back', X: 'back', Backspace: 'back', Escape: 'menu', m: 'mute', M: 'mute' };
  window.addEventListener('keydown', function (e) {
    var k = KEYS[e.key]; if (!k || e.repeat && (k === 'ok' || k === 'mute')) return;
    e.preventDefault(); first();
    if (k === 'mute') { finger = false; setMute(!muteOn, true); } else press(k);
  });
  var padPrev = {};
  function pad() {
    var ps = navigator.getGamepads ? navigator.getGamepads() : [], p = null, i, map = { 14: 'left', 15: 'right', 12: 'up', 13: 'down', 0: 'ok', 1: 'back', 9: 'menu' }, b, on;
    for (i = 0; i < ps.length; i++) if (ps[i] && ps[i].connected) { p = ps[i]; break; }
    if (!p) return;
    for (b in map) { on = !!(p.buttons[b] && p.buttons[b].pressed); if (on && !padPrev[b]) { first(); press(map[b]); } padPrev[b] = on; }
  }

  // ---------------------------------------------------------------- 絵: 卓
  function frameOf() { return S.mot === 0 ? Math.floor(S.t * 4) % 4 : Math.min(3, Math.floor(S.motT * 6)); }
  function flyPos(f) {
    var k = f.k, i, a, b, u;
    for (i = 1; i < k.length; i++) if (f.t <= k[i][0]) break;
    if (i >= k.length) return k[k.length - 1].slice(1);
    a = k[i - 1]; b = k[i]; u = b[0] > a[0] ? (f.t - a[0]) / (b[0] - a[0]) : 1; u = u < 0 ? 0 : u * u * (3 - 2 * u);
    return [a[1] + (b[1] - a[1]) * u, a[2] + (b[2] - a[2]) * u, a[3] + (b[3] - a[3]) * u];
  }
  function capRows(p) {
    V.TYPES.forEach(function (t, row) {
      var list = capList(p, t), q = L.cap(p, row, 0, 1);
      text(g, V.TLABEL[t], 1516, q[1] + 22, 24, t === 'hikari' ? '#ffd24a' : '#e8d2b0'); text(g, '' + list.length, 1516, q[1] + 50, 24, '#fff');
      list.forEach(function (c, i) { if (!flying(c)) { var z = L.cap(p, row, i, list.length); V.card(g, c, z[0], z[1], L.MS, { shadow: false }); } });
    });
  }
  function yakuBox(p, x, y, name) { V.yakuBox(g, x, y, { name: name, color: p ? '#ffb0a8' : '#a8d8ff', koi: D.koi[p], yaku: R.yaku(D.cap[p]), reach: R.reach(D.cap[p]), w: 372 }); }
  function drawTable() {
    var i, q, id, selId = null, mt, glow, sel, prompt = '', z;
    V.bg(g, 0.6);
    V.panel(g, 380, 312, 1100, 396, { fill: 'rgba(78,16,26,.7)', r: 18 });
    V.sprite(g, S.mot, frameOf(), 190, 318, 3);
    if (S.fx && V.ok(V.img.fx)) { i = Math.min(3, Math.floor(S.fx.t * 6)); g.globalAlpha = Math.min(1, (0.9 - S.fx.t) * 4); g.imageSmoothingEnabled = false; g.drawImage(V.img.fx, i * 362, S.fx.kind ? 343 : 0, 362, S.fx.kind ? 315 : 310, 20, 30, 340, 290); g.globalAlpha = 1; }
    V.panel(g, 64, 326, 252, 50, { r: 8, inner: false }); text(g, foeName(), 190, 352, 28, '#ffe9b0', 'center');
    for (i = 0; i < D.foe; i++) { q = L.foeHand(i, D.foe); V.card(g, 'back', q[0], q[1], L.FS); }
    V.panel(g, 1500, 14, 408, 316, { fill: 'rgba(18,8,14,.7)', inner: false, line: '#c8706c' }); capRows(1); text(g, foeName() + 'の取り札', 1894, 36, 20, '#ffb0a8', 'right');
    V.panel(g, 1500, 730, 408, 336, { fill: 'rgba(18,8,14,.7)', inner: false, line: '#6c9cc8' }); capRows(0); text(g, '紅と蒼の取り札', 1894, 752, 20, '#a8d8ff', 'right');
    V.panel(g, 1500, 340, 408, 380, { fill: 'rgba(18,8,14,.8)' }); yakuBox(1, 1518, 352, foeName()); g.fillStyle = 'rgba(200,154,60,.5)'; g.fillRect(1518, 530, 372, 2); yakuBox(0, 1518, 540, '紅と蒼');
    for (i = Math.min(3, D.deck) - 1; i >= 0; i--) V.card(g, 'back', L.deck[0] - i * 4, L.deck[1] - i * 4, L.CS, { shadow: i === Math.min(3, D.deck) - 1 });
    text(g, '山 ' + D.deck, L.deck[0] + 58, 606, 28, '#f4dcae', 'center');
    if (D.pend !== null && !flying(D.pend)) V.card(g, D.pend, L.reveal[0], L.reveal[1], L.CS, { glow: 2, aid: S.aid });
    V.btn(g, 40, 646, 230, 58, '≡ メニュー', false, 30); hit(40, 646, 230, 58, openMenu, { direct: true });
    // 左下: 局と合計
    V.panel(g, 20, 730, 320, 336, { fill: 'rgba(18,8,14,.8)' });
    text(g, '第 ' + (D.round + 1) + ' 局 ／ 3', 180, 772, 34, '#ffe9b0', 'center'); text(g, '親：' + (D.dealer ? foeName() : '紅と蒼'), 180, 816, 24, '#d8c4a0', 'center');
    text(g, '紅と蒼', 44, 880, 30, '#a8d8ff'); text(g, D.pts[0] + ' 文', 316, 880, 36, '#fff', 'right');
    text(g, foeName(), 44, 940, 30, '#ffb0a8'); text(g, D.pts[1] + ' 文', 316, 940, 36, '#fff', 'right');
    text(g, 'ベスト ' + save.best, 180, 1014, 24, '#b8a898', 'center');
    // 場
    var can = canInput();
    if (can && S.mode === 'pick' && D.hand.length) selId = D.hand[Math.min(S.sel, D.hand.length - 1)];
    if (S.mode === 'pickField') selId = S.pendPlay;
    mt = selId !== null ? R.matches(fieldIds(), selId) : [];
    var picking = can && (S.mode === 'pickField' || S.mode === 'drawPick');
    D.slots.forEach(function (c) {
      if (c === null || flying(c)) return;
      z = posSlot(c); var isOpt = picking && S.opts.indexOf(c) >= 0, nav = -1;
      if (isOpt) nav = hit(z[0], z[1], 116, 166, function () { pickOpt(c); }, { nav: true });
      V.card(g, c, z[0], z[1], L.CS, { aid: S.aid, glow: isOpt ? (nav === S.sel ? 2 : 1) : (!picking && mt.indexOf(c) >= 0 ? 1 : 0), dim: picking && !isOpt });
    });
    // 手札
    D.hand.forEach(function (c, k) {
      if (flying(c)) return;
      var has = R.matches(fieldIds(), c).length > 0, on = can && S.mode === 'pick', nav = -1, up;
      up = (on && k === Math.min(S.sel, D.hand.length - 1)) || (S.mode === 'pickField' && c === S.pendPlay);
      z = L.hand(k, D.hand.length, up);
      if (on) nav = hit(z[0], 816, 144, 264, (function (id2) { return function () { choose(id2); }; })(c), { nav: true });
      V.card(g, c, z[0], z[1], L.HS, { aid: S.aid, glow: up ? 2 : (on && has ? 1 : 0), dim: S.mode === 'pickField' && c !== S.pendPlay });
    });
    fly.forEach(function (f) { z = flyPos(f); V.card(g, f.t < f.back ? 'back' : f.id, z[0], z[1], z[2], { aid: S.aid && z[2] >= 0.45 && f.t >= f.back }); });
    // ひとこと・うながし
    if (S.say) { i = S.say.text.length * 34 + 56; g.globalAlpha = Math.min(1, (2.4 - S.say.t) * 3); V.panel(g, 352, 196, i, 70, { fill: 'rgba(252,244,228,.96)', line: '#14100d', inner: false, r: 16 }); text(g, S.say.text, 352 + i / 2, 232, 34, '#2a1418', 'center'); g.globalAlpha = 1; }
    if (can && S.mode === 'pick') prompt = mt.length ? '光っている場札と合います。もう一度えらぶと、出します' : 'この札は合う札がありません（出すと、場に残ります）';
    else if (can && S.mode === 'pickField') prompt = '合う札が 2 枚。取るほうを えらんでください' + (finger ? '' : '（X でもどる）');
    else if (can && S.mode === 'drawPick') prompt = 'めくった札に合う札が 2 枚。取るほうを えらんでください';
    else if (S.mode === 'foe' || (S.mode === 'anim' && m && m.st && m.st.turn === 1 && !m.roundOver)) prompt = foeName() + 'の番';
    if (prompt) text(g, prompt, 930, 762, 30, '#fff', 'center', 'rgba(10,4,10,.85)');
    if (S.cut && S.cut.t >= 0 && V.ok(V.img[S.cut.key])) { q = V.img[S.cut.key]; z = W * q.naturalHeight / q.naturalWidth; i = Math.min(1, S.cut.t * 5, (1.5 - S.cut.t) * 5); g.globalAlpha = Math.max(0, i); g.fillStyle = 'rgba(8,2,8,.6)'; g.fillRect(0, 0, W, H); g.imageSmoothingEnabled = true; g.drawImage(q, (1 - i) * 200, (H - z) / 2, W, z); g.globalAlpha = 1; }
    if (S.banner) { i = Math.min(1, S.banner.t * 6, (S.banner.dur - S.banner.t) * 6); g.globalAlpha = Math.max(0, i); g.fillStyle = 'rgba(12,4,10,.82)'; g.fillRect(0, 440, W, 170); g.fillStyle = '#c89a3c'; g.fillRect(0, 440, W, 4); g.fillRect(0, 606, W, 4); text(g, S.banner.a, W / 2, 500, 72, '#ffe9b0', 'center', '#3a0a10'); text(g, S.banner.b, W / 2, 572, 34, '#fff', 'center'); g.globalAlpha = 1; }
    if (can && S.mode === 'decide') drawDecide();
    if (can && S.mode === 'roundEnd') drawRoundEnd();
  }
  function buttons(list, y, w, h) {      // 横ならびのボタン。list = [[字, 関数], …]
    var total = list.length * w + (list.length - 1) * 40, x = (W - total) / 2;
    list.forEach(function (b, i) { var n = hit(x + i * (w + 40), y, w, h, b[1], { nav: true, direct: true }); V.btn(g, x + i * (w + 40), y, w, h, b[0], n === S.sel); });
  }
  function yakuLines(list, x, y, w, max) { list.slice(0, max).forEach(function (q, i) { text(g, q.name, x, y + i * 50, 38, '#fff'); text(g, q.pts + ' 文', x + w, y + i * 50, 38, '#ffe9b0', 'right'); }); }
  function drawDecide() {
    var e = S.ask, n = e.yaku.points, notes = [];
    g.fillStyle = 'rgba(8,2,8,.5)'; g.fillRect(0, 0, W, H);
    V.panel(g, 500, 180, 920, 680);
    text(g, '役ができた！', W / 2, 240, 56, '#ffe9b0', 'center');
    yakuLines(e.yaku.list, 600, 320, 720, 5);
    g.fillStyle = '#c89a3c'; g.fillRect(600, 560, 720, 3);
    if (n >= 7) notes.push('7 文以上 ×2'); if (D.koi[1] > 0) notes.push('こいこい返し ×2');
    text(g, 'いま上がると ' + n * (n >= 7 ? 2 : 1) * (D.koi[1] > 0 ? 2 : 1) + ' 文' + (notes.length ? '（' + notes.join('・') + '）' : ''), W / 2, 600, 36, '#fff', 'center');
    text(g, e.foeReach.length ? foeName() + 'は「' + e.foeReach.slice(0, 2).map(function (q) { return q.name; }).join('・') + '」まで あと 1 枚' : foeName() + 'に、あと 1 枚の役は ありません', W / 2, 652, 28, e.foeReach.length ? '#ff9a8a' : '#b8d8b0', 'center');
    text(g, '手札は あと ' + D.hand.length + ' 枚。こいこいのあと相手が先に上がると、相手の文が 2 倍', W / 2, 692, 24, '#d8c4a0', 'center');
    text(g, 'こいこいのあと、次の役ができないまま終わると、この局は 0 文', W / 2, 728, 24, '#ffb0a8', 'center');
    buttons([['上がり', function () { decide('agari'); }], ['こいこい', function () { decide('koikoi'); }]], 760, 330, 76);
  }
  function drawRoundEnd() {
    var e = S.rend, r = e.result, who = r.winner === 0 ? '紅と蒼の上がり！' : r.winner === 1 ? foeName() + 'の上がり' : '流れ', line, notes;
    g.fillStyle = 'rgba(8,2,8,.5)'; g.fillRect(0, 0, W, H);
    V.panel(g, 460, 170, 1000, 680);
    text(g, '第 ' + (e.round + 1) + ' 局　' + who, W / 2, 236, 52, r.winner === 0 ? '#ffe9b0' : r.winner === 1 ? '#ffb0a8' : '#d8d8d8', 'center');
    if (r.winner < 0) text(g, 'どちらも上がらず、手札がなくなりました', W / 2, 400, 34, '#fff', 'center');
    else {
      yakuLines(r.yaku, 580, 320, 760, 5);
      notes = []; if (r.base >= 7) notes.push('7 文以上'); if (r.mult === 4 || (r.mult === 2 && r.base < 7)) notes.push('こいこい返し');
      line = r.mult > 1 ? r.base + ' 文 × ' + r.mult + '（' + notes.join('・') + '）＝ ' + r.points[r.winner] + ' 文' : r.points[r.winner] + ' 文';
      g.fillStyle = '#c89a3c'; g.fillRect(580, 570, 760, 3); text(g, line, W / 2, 612, 40, '#fff', 'center');
    }
    text(g, '合計　紅と蒼 ' + e.pts[0] + ' 文　／　' + foeName() + ' ' + e.pts[1] + ' 文', W / 2, 690, 34, '#ffe9b0', 'center');
    buttons([[e.last ? '結果へ' : 'つぎの局へ', afterRound]], 750, 380, 76);
  }

  // ---------------------------------------------------------------- 絵: 会話・遊び方・役の一覧・結果
  function drawTorn(x, y) {      // 帯にのぞく、やぶれた札（芒に月の片割れ）
    var s = 0.85, w = 232 * s, h = 332 * s, i;
    g.save(); g.translate(x + w / 2, y + h / 2); g.rotate(-0.14); g.translate(-w / 2, -h / 2);
    g.fillStyle = 'rgba(255,210,90,.25)'; g.beginPath(); g.arc(w * 0.3, h / 2, 190, 0, Math.PI * 2); g.fill();
    g.beginPath(); g.moveTo(-6, -6);
    for (i = 0; i <= 10; i++) g.lineTo(w * (0.58 + (i % 2 ? 0.07 : -0.05) + 0.02 * Math.sin(i * 2.1)), h * i / 10 + (i === 0 ? -6 : i === 10 ? 6 : 0));
    g.lineTo(-6, h + 6); g.closePath(); g.clip();
    V.card(g, 28, 0, 0, s, { shadow: false }); g.restore();
  }
  function drawTalk() {
    var tk = S.talk, l = tk.lines[tk.i], n = Math.floor(tk.ch), full = n >= lineLen(l), a, b, h, im = V.img.stand;
    V.bg(g, 0.16);
    if (S.art === 'meet') V.picture(g, V.img.meet, 210, 130, 1500);
    else if (!S.hide) V.sprite(g, S.mot, frameOf(), S.art === 'stand' ? 1420 : 1180, 858, 5);
    if (S.art === 'stand' && V.ok(im)) { h = 700; a = h * im.naturalWidth / im.naturalHeight; V.picture(g, im, 250, 70, a); V.panel(g, 250 + a / 2 - 210, 70 + h - 34, 420, 70, { r: 8 }); text(g, '花小路 千鶴', 250 + a / 2, 70 + h + 2, 44, '#ffe9b0', 'center'); }
    if (S.torn) drawTorn(760, 300);
    if (S.cap && S.cap.t < 4.5) { g.globalAlpha = Math.max(0, Math.min(1, S.cap.t * 3, (4.5 - S.cap.t) * 2)); g.fillStyle = 'rgba(10,4,12,.75)'; g.fillRect(0, 36, W, 76); text(g, S.cap.text, W / 2, 76, 40, '#ffe9b0', 'center'); g.globalAlpha = 1; }
    hit(0, 0, W, H, talkOK, { direct: true });
    V.panel(g, 30, 846, 1860, 220);
    V.face(g, l.who, l.face, 52, 858, 196);
    V.panel(g, 30, 780, 340, 62, { r: 8, inner: false }); text(g, l.who === 'kurenai' ? '紅' : l.who === 'aoi' ? '蒼' : foeName(), 200, 813, 36, l.who === 'kurenai' ? '#ff9a9a' : l.who === 'aoi' ? '#9ac8ff' : '#ffe9b0', 'center');
    a = l.text[0].slice(0, n); b = l.text[1] ? l.text[1].slice(0, Math.max(0, n - l.text[0].length)) : '';
    text(g, a, 280, 918, 46, '#fff'); if (b) text(g, b, 280, 992, 46, '#fff');
    if (full && Math.floor(S.t * 2) % 2) text(g, '▼', 1560, 1030, 30, '#ffe9b0', 'center');      // 右下のすみは、REBELL の「もどる」ボタンが重なるので、少し左
    V.btn(g, 1690, 20, 210, 58, 'スキップ ≫', false, 28); hit(1690, 20, 210, 58, talkSkip, { direct: true });
    V.btn(g, 20, 20, 230, 58, '≡ メニュー', false, 30); hit(20, 20, 230, 58, openMenu, { direct: true });
  }
  function drawHowto(inMenu) {
    var pg = T.howto[S.page], last = S.page === T.howto.length - 1, list = [];
    if (!inMenu) V.bg(g, 0.55);
    V.panel(g, 230, 110, 1460, 860);
    text(g, pg.title, W / 2, 190, 52, '#ffe9b0', 'center');
    pg.lines.forEach(function (s, i) { text(g, s, 330, 300 + i * 74, 38, '#fff'); });
    if (S.page === 0) { V.card(g, 4, 1340, 600, 0.45, { aid: true }); V.card(g, 5, 1470, 600, 0.45, { aid: true }); text(g, '同じ「2」＝ 梅の札', 1470, 780, 26, '#ffd24a', 'center'); }
    if (S.page === 2) { V.card(g, 1, 1180, 690, 0.3, { aid: true }); V.card(g, 5, 1270, 690, 0.3, { aid: true }); V.card(g, 9, 1360, 690, 0.3, { aid: true }); text(g, '例：赤短（5 文）', 1305, 820, 26, '#ffd24a', 'center'); }
    if (S.page > 0) list.push(['もどる', function () { S.page--; S.sel = 1; A.sfx('cursor'); }]);
    list.push([last ? (inMenu ? 'とじる' : 'はじめる') : 'つぎへ', function () {
      A.sfx('ok');
      if (!last) { S.page++; S.sel = 1; return; }
      if (inMenu) { S.menu = 'menu'; S.sel = 2; } else { var f = S.howThen; S.howThen = null; f(); }
    }]);
    if (S.sel >= list.length) S.sel = list.length - 1;
    buttons(list, 860, 300, 76);
  }
  var YAKU = [['五光', '10文', [0, 8, 28, 40, 44], ''], ['四光', '8文', [0, 8, 28, 44], '柳をのぞく光 4 枚'], ['雨四光', '7文', [40], '柳をふくむ光 4 枚'], ['三光', '5文', [0, 8, 28], '柳をのぞく光 3 枚'],
    ['猪鹿蝶', '5文', [24, 36, 20], ''], ['赤短', '5文', [1, 5, 9], ''], ['青短', '5文', [21, 33, 37], ''], ['花見で一杯', '5文', [8, 32], ''], ['月見で一杯', '5文', [28, 32], ''],
    ['タネ', '1文〜', [4, 12, 16], '5 枚で 1 文。1 枚ふえるごとに +1'], ['タン', '1文〜', [13, 17, 25], '5 枚で 1 文。1 枚ふえるごとに +1'], ['カス', '1文〜', [2, 6, 10], '10 枚で 1 文。1 枚ふえるごとに +1']];
  function drawYaku() {
    V.panel(g, 60, 40, 1800, 1000);
    text(g, '役の一覧', W / 2, 96, 48, '#ffe9b0', 'center');
    YAKU.forEach(function (q, i) {
      var x = 110 + (i % 2) * 880, y = 150 + Math.floor(i / 2) * 124;
      text(g, q[0], x, y + 34, 38, '#fff'); text(g, q[1], x, y + 82, 30, '#ffd24a');
      q[2].forEach(function (c, k) { V.card(g, c, x + 250 + k * 78, y, 0.31, { shadow: false, aid: true }); });
      if (q[3]) text(g, q[3], x + 250 + q[2].length * 78 + 14, y + 52, 23, '#d8c4a0');
    });
    text(g, '7 文以上で上がると 2 倍。相手がこいこいをしたあとに上がっても 2 倍。菊に盃は、カスにも数えます', W / 2, 912, 26, '#d8c4a0', 'center');
    buttons([['とじる', function () { S.menu = 'menu'; S.sel = 1; A.sfx('back'); }]], 944, 300, 70);
  }
  function drawMenu() {
    g.fillStyle = 'rgba(8,2,8,.62)'; g.fillRect(0, 0, W, H);
    if (S.menu === 'yaku') { drawYaku(); return; }
    if (S.menu === 'howto') { drawHowto(true); return; }
    V.panel(g, 660, 190, 600, 700);
    text(g, 'メニュー', W / 2, 250, 48, '#ffe9b0', 'center');
    MENU.forEach(function (it, i) { var n = hit(720, 300 + i * 92, 480, 76, it[1], { nav: true, direct: true }); V.btn(g, 720, 300 + i * 92, 480, 76, i === 3 ? it[0] + (S.aid ? 'あり' : 'なし') : it[0], n === S.sel, 34); });
  }
  var RCOL = { S: '#ffd24a', A: '#ff8a70', B: '#8ad0ff', C: '#b8e0a0', D: '#c0c0c0' };
  function drawResult() {
    var s = S.sum, rows = [['文', s.mine + ' × 100', s.mine * 100], ['こいこいで上がった回数', s.koikoi + ' × 300', s.koikoi * 300], ['勝ち', s.win ? '＋1000' : '―', s.win ? 1000 : 0]];
    V.bg(g, 0.62);
    V.panel(g, 360, 90, 1200, 900);
    text(g, s.win ? '紅と蒼の勝ち！' : s.draw ? '引き分け' : foeName() + 'の勝ち', W / 2, 170, 64, s.win ? '#ffe9b0' : '#e0d0d0', 'center', '#3a0a10');
    text(g, '紅と蒼　' + s.mine + ' 文　　' + foeName() + '　' + s.hers + ' 文', W / 2, 262, 40, '#fff', 'center');
    g.fillStyle = '#c89a3c'; g.fillRect(480, 310, 960, 3);
    rows.forEach(function (r, i) { text(g, r[0], 500, 372 + i * 64, 34, '#e8d2b0'); text(g, r[1], 1120, 372 + i * 64, 34, '#fff', 'right'); text(g, '' + r[2], 1420, 372 + i * 64, 34, '#fff', 'right'); });
    g.fillStyle = '#c89a3c'; g.fillRect(480, 560, 960, 3);
    text(g, 'スコア', 500, 630, 44, '#ffe9b0'); text(g, '' + s.score, 1120, 630, 64, '#fff', 'right');
    text(g, s.rank, 1320, 640, 150, RCOL[s.rank] || '#fff', 'center', '#200810');
    text(g, S.newBest ? 'ベスト更新！（これまで ' + save.best + '）' : 'ベスト ' + save.best, 500, 716, 28, S.newBest ? '#ffd24a' : '#b8a898');
    text(g, s.yaku.length ? '作った役：' + s.yaku.slice(0, 6).join('・') : '', W / 2, 780, 28, '#d8c4a0', 'center');
    buttons([['つぎへ', ending]], 860, 320, 80);
  }
  function drawDone() {
    V.bg(g, 0.5);
    V.panel(g, 510, 360, 900, 360);
    text(g, EMBED ? 'REBELL に もどります…' : 'おつかれさまでした', W / 2, 450, 48, '#ffe9b0', 'center');
    buttons(EMBED ? [['もどる', function () { if (S.sent) { try { window.parent.postMessage(S.sent, '*'); } catch (e) { } } }]] : [['もう一度 あそぶ', function () { A.sfx('ok'); begin(); }], ['REBELL へ', function () { location.href = 'index.html'; }]], 560, 340, 80);
  }
  function drawCards() {      // ?cards=1: 札の一覧（タップで印の あり・なし）
    g.fillStyle = '#2e4436'; g.fillRect(0, 0, W, H);
    for (var id = 0; id < 48; id++) V.card(g, id, 40 + (id >> 2) * 142, 30 + (id & 3) * 258, 0.5, { aid: S.aid });
    V.card(g, 'back', 1760, 30, 0.5); text(g, 'タップで、札の印の あり・なし', 1830, 1050, 22, '#fff', 'right');
    hit(0, 0, W, H, function () { S.aid = !S.aid; }, { direct: true });
  }
  // REBELL の「×」ボタン（窓の右下のすみ。ふだん 28 × 26 px、指のとき 44 × 36 px: 90_m_hana.js）が、卓（canvas）に重なる [幅, 高さ] を、この画面の px で。
  //   窓が 16:9 より横長・縦長なら、ボタンは卓の外（黒い帯の上）なので [0, 0]。単独で開いたときは、ボタンが無い。取り札の列が、そこを空ける（hana_view.js の L.cap）
  function corner() {
    if (!EMBED) return [0, 0];
    var r = cv.getBoundingClientRect(), s = r.width / W;
    if (!(s > 0)) return [0, 0];
    var bw = (TOUCH ? 44 : 28) - (window.innerWidth - (r.left + r.width)), bh = (TOUCH ? 36 : 26) - (window.innerHeight - (r.top + r.height));
    return bw > 0 && bh > 0 ? [bw / s, bh / s] : [0, 0];
  }
  function draw() {
    L.corner = corner();
    hits = []; navN = 0;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, W, H);
    if (S.scene === 'load') { g.fillStyle = '#140810'; g.fillRect(0, 0, W, H); text(g, 'よみこみ中…', W / 2, H / 2, 44, '#ffe9b0', 'center'); return; }
    if (S.scene === 'cards') { drawCards(); return; }
    if (S.scene === 'talk') drawTalk(); else if (S.scene === 'howto') drawHowto(false); else if (S.scene === 'play' && D) drawTable(); else if (S.scene === 'result') drawResult(); else if (S.scene === 'done') drawDone();
    else { g.fillStyle = '#140810'; g.fillRect(0, 0, W, H); }
    if (S.menu) { hits = []; navN = 0; drawMenu(); }
    if (navN && S.sel >= navN) S.sel = navN - 1;
  }

  // ---------------------------------------------------------------- はじまり
  var shown = '';
  function fail(where, e) { var s = where + ': ' + (e && e.message ? e.message : e); if (s !== shown) { shown = s; if (errBox) errBox.textContent = s; } }
  window.addEventListener('error', function (e) { fail('Uncaught', e.error || e.message); });
  var last = 0;
  function loop(ts) {
    var dt = Math.min(0.05, (ts - last) / 1000 || 0); last = ts;
    try { pad(); update(dt); } catch (e) { fail('update', e); }
    try { draw(); } catch (e2) { fail('draw', e2); }
    requestAnimationFrame(loop);
  }
  window.__hana = {
    state: function () { return { scene: S.scene, mode: S.mode, sel: S.sel, menu: S.menu, named: S.named, page: S.page, round: D ? D.round : -1, pts: D ? D.pts.slice() : null, hand: D ? D.hand.slice() : null, field: D ? fieldIds() : null,
      deck: D ? D.deck : null, foe: D ? D.foe : null, busy: !!(evq.length || wait > 0), talk: S.talk ? { i: S.talk.i, n: S.talk.lines.length, who: S.talk.lines[S.talk.i].who } : null, sum: S.sum, sent: S.sent, save: save, err: shown, art: S.art, bgm: A.playing() }; },
    st: function () { return m ? m.st : null; },
    hits: function () { return hits.map(function (h) { return { x: h.x, y: h.y, w: h.w, h: h.h, nav: h.nav, direct: h.direct }; }); },
    tap: function (x, y, touch) { return tap(x, y, !!touch); }, press: press,
    run: function (sec) { for (var i = 0; i < Math.round(sec / 0.05); i++) update(0.05); draw(); },      // 時間を手で進める（うしろのタブは時間がゆっくり進むので）
    // 場面を飛ばす: 'play' 勝負の始まり / 'howto' 遊び方 / 'result' 結果（o = { mine, hers, koikoi } で中身を決められる）/ 'end' 終わりの会話
    skipTo: function (name, o) {
      var a = AUTO, sp = speed, q = quiet, n = 0, sc;
      if (name === 'howto') { S.talk = null; S.scene = 'howto'; S.page = 0; S.sel = 1; S.howThen = startMatch; return; }
      S.talk = null; S.menu = null; startMatch();
      if (name === 'play') return;
      AUTO = true; speed = 0; quiet = true;
      while (S.scene !== 'result' && ++n < 20000) update(0.05);
      AUTO = a; speed = sp; quiet = q; fly = []; timers = [];
      if (o) { sc = R.score({ mine: o.mine, koiWins: o.koikoi || 0, win: o.mine > o.hers }); S.sum = { mine: o.mine, hers: o.hers, win: o.mine > o.hers, draw: o.mine === o.hers, score: sc, yaku: o.yaku || [], koikoi: o.koikoi || 0, rank: R.rank({ mine: o.mine, hers: o.hers, score: sc }) }; S.newBest = sc > save.best; }
      send('result', sumData());      // 本当の流れと同じく、結果を知らせる（飛ばしているあいだは、知らせを止めてあるので）
      if (name === 'end') ending();
    },
    // n 回の勝負を、動きなしで最後まで回す（止まらないこと・知らせの中身を確かめる）
    soak: function (n) {
      var a = AUTO, sp = speed, q = quiet, keep = { best: save.best, howto: save.howto, won: save.won }, out = { n: 0, win: 0, draw: 0, lose: 0, named: 0, err: '' }, i, k, s;
      AUTO = true; speed = 0; quiet = true; A.mute(true);
      for (i = 0; i < n; i++) {
        SEED = 1000 + i; save.won = i % 2 === 1; save.howto = i % 3 !== 0; begin(); k = 0;
        while (S.scene !== 'done' && ++k < 20000) update(0.05);
        if (S.scene !== 'done') { out.err = 'seed ' + (1000 + i) + ' が終わらない（' + S.scene + ' / ' + S.mode + '）'; break; }
        s = S.sent; if (!s || s.event !== 'clear' || s.mine !== S.sum.mine || s.rank !== S.sum.rank) { out.err = 'seed ' + (1000 + i) + ' の知らせが ちがう'; break; }
        out.n++; if (s.win) out.win++; else if (S.sum.draw) out.draw++; else out.lose++; if (S.named) out.named++;
      }
      save.best = keep.best; save.howto = keep.howto; save.won = keep.won; AUTO = a; speed = sp; quiet = q; A.mute(muteOn); out.shown = shown;
      begin(); return out;
    }
  };
  if (document.fonts && document.fonts.load) { try { document.fonts.load('32px "DotGothic16"'); } catch (e) { } }
  try { cv.focus(); } catch (e) { }
  requestAnimationFrame(loop);
  V.load(function () { if (Q.cards === '1') { S.scene = 'cards'; S.aid = false; return; } try { begin(); } catch (e) { fail('begin', e); } });
})();
