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
  var HERO_SIGN = { 8: 'cut_kurenai', 28: 'cut_aoi' };
  function signature(e) {
    if (e.placed || !speed) return 0;
    if (e.p === 0) {
      var hero = HERO_SIGN[e.taken.find(function(id){return HERO_SIGN[id];})];
      if (!hero) return 0;
      S.cut = { key:hero, t:-0.7 };
      later(0.7, function(){A.cut(hero === 'cut_aoi' ? 'tide' : 'petals',quick);});
      return 1.15;
    }
    for (var i = 0; i < e.taken.length; i++) if (SIGN[e.taken[i]]) { var q = SIGN[e.taken[i]]; S.cut = { key: 'cut_' + q[0], t: -0.7 }; later(0.7, function () { say(q[0]); mot(q[1]); A.cut(q[0],quick); }); return 1.5; }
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
    if(speed && startRole(e))return;
    var d = 0.2, i, from, deck = [L.deck[0], L.deck[1], L.CS], rev = [L.reveal[0], L.reveal[1], L.CS], y;
    switch (e.type) {
      case 'deal':
        roleShown=[{},{}];roleClip=null;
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
        D.koi[e.p]++;
        if (e.p) {
          d=1.3; banner('こいこい！',foeName(),d); A.sfx('koikoi');
          say('koikoiHers'); mot(9); S.fx = { kind: 1, t: 0 };
        } else {
          say('koikoiMine'); d=showPair('こいこい！','紅　蒼　交　錯');
        }
        break;
      case 'askKoi':
        S.mode = 'decide'; S.ask = e; S.sel = 0; say(e.yaku.points >= 7 ? 'bigMine' : 'yakuMine'); mot(20); A.sfx('yaku'); d = 0.35; break;
      case 'roundEnd':
        D.pts = e.pts.slice(); S.mode = 'roundEnd'; S.rend = e; S.ask = null; S.sel = 0;
        d=0.6;
        if (e.result.winner === 0) {
          say('agariMine');
          d=showPair('上がり！',e.result.yaku.map(function(q){return q.name;}).join('・')+'　＋'+e.result.points[0]+' 文',true);
        } else if (e.result.winner === 1) { say('agariHers'); mot(8); A.sfx('lose'); } else say('flow');
        break;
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
    roleClip=null; evq = []; wait = 0; fly = []; timers = []; D = null; m = null; S.sum = null; S.say = null; S.banner = null; S.cut = null; S.fx = null; S.cap = null; S.menu = null;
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
  var MENU = [['つづける', function () { closeMenu(); }], ['役の一覧・花札絵巻', function () { S.menu = 'yaku'; S.sel = 0; }], ['遊び方', function () { S.menu = 'howto'; S.page = 0; S.sel = 1; }],
    ['札の印：', function () { S.aid = !S.aid; }], ['マップへ戻る', function () { leave('quit'); }], ['タイトルに戻る', function () { leave('title'); }]];
  MENU.splice(4,0,['演出速度　',function(){
    quick=!quick;
    try { localStorage.setItem('rebell_hana_quick',quick?'1':'0'); } catch(ignore){}
  }]);
  MENU.splice(5,0,['カットイン鑑賞',function(){replay(0);}]);
  MENU.splice(6,0,['音量設定',function(){S.menu='mix';S.sel=0;A.sfx('ok');}]);
  function openMenu() { if (S.menu || S.scene === 'load' || S.scene === 'cards') return; S.selKeep = S.sel; S.menu = 'menu'; S.sel = 0; A.sfx('ok'); }
  function closeMenu() { if(S.menu==='sample'||S.menu==='replay') A.stopCue(); S.menu = null; S.sel = S.selKeep; A.sfx('back'); }
  function back() {
    if(S.menu==='mix'){S.menu='menu';S.sel=6;A.sfx('back');return;}
    if(S.menu==='sample'||S.menu==='replay')A.stopCue();
    if(S.menu==='sample'||S.menu==='album'){
      S.sel=S.menu==='sample'?sampleClip.index:12;S.menu='yaku';A.sfx('back');return;
    }
    if (S.menu === 'replay') { S.menu='menu'; S.sel=5; A.sfx('back'); return; }
    if (S.menu === 'compare') { closeMenu(); return; }
    if (S.menu === 'menu') closeMenu(); else if (S.menu) { S.menu = 'menu'; S.sel = 0; A.sfx('back'); }
    else if (S.scene === 'play' && S.mode === 'pickField') { S.mode = 'pick'; S.sel = Math.max(0, D.hand.indexOf(S.pendPlay)); A.sfx('back'); }
  }

  // ---------------------------------------------------------------- 毎コマ
  function update(dt) {
    var i, f, tk;
    A.scene(S.scene==='play' && D ? (D.koi[0] || D.koi[1] || D.deck<=14 ? 3 : 1+D.round) : 0);
    if (quick && S.scene === 'play' && !S.menu) dt *= 1.75;
    S.t += dt;
    if (S.menu) {
      if(S.menu==='sample') sampleClip.t=Math.min(sampleClip.dur*.88,sampleClip.t+dt);
      if(S.menu==='replay'){
        if(reel[replayIndex][1]==='pair' && replayTime<HIT_TIME && replayTime+dt>=HIT_TIME) A.sfx('clash');
        replayTime+=dt;
      }
      return;
    }
    for (i = fly.length - 1; i >= 0; i--) { f = fly[i]; f.t += dt; if (f.t >= f.k[f.k.length - 1][0]) fly.splice(i, 1); }
    for (i = timers.length - 1; i >= 0; i--) { timers[i].t -= dt; if (timers[i].t <= 0) { f = timers[i].fn; timers.splice(i, 1); f(); } }
    S.motT += dt; if (S.mot !== 0 && !S.motHold && S.motT > 1.25) S.mot = 0;
    if (S.say && (S.say.t += dt) > 2.4) S.say = null;
    if (S.banner && (S.banner.t += dt) > S.banner.dur) S.banner = null;
    if(roleClip && (roleClip.t+=dt)>=roleClip.dur) roleClip=null;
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
    if(k==='ok' && roleClip && !S.menu){skipRole();return;}
    if (k === 'compare') { if(S.menu==='compare') closeMenu(); else compare(); }
    else if (k === 'menu') { if (S.menu) closeMenu(); else openMenu(); }
    else if (S.menu==='mix' && S.sel<2 && (k==='left'||k==='right')) changeLevel(S.sel,k==='left'?-10:10);
    else if (S.menu==='yaku' && (k==='up'||k==='down')){
      S.sel=(S.sel+(k==='up'?12:2))%14;A.sfx('cursor');
    }
    else if (k === 'left' || k === 'up') { if (nav.length) { S.sel = (Math.min(S.sel, nav.length - 1) + nav.length - 1) % nav.length; A.sfx('cursor'); } }
    else if (k === 'right' || k === 'down') { if (nav.length) { S.sel = (Math.min(S.sel, nav.length - 1) + 1) % nav.length; A.sfx('cursor'); } }
    else if (k === 'ok') { if (nav.length) { hits = []; nav[Math.min(S.sel, nav.length - 1)].fn(); } else if (S.scene === 'talk') talkOK(); }
    else if (k === 'back') back();
  }
  function first() { A.unlock(); if (!bgmOn && S.scene !== 'load') { bgmOn = true; A.bgm(true); } }
  function pt(e) { var r = cv.getBoundingClientRect(); return [(e.clientX - r.left) * W / r.width, (e.clientY - r.top) * H / r.height]; }
  cv.addEventListener('pointerdown', function (e) { e.preventDefault(); first(); var p = pt(e); tap(p[0], p[1], e.pointerType === 'touch' || e.pointerType === 'pen'); try { window.focus(); } catch (x) { } });
  // 指では、ブラウザーが音を許すのは、さわった瞬間ではなく、離したとき。離すたびに、もう一度 音を起こす（無いと、2 回めにさわるまで曲が始まらない）
  ['pointerup', 'touchend', 'click'].forEach(function (k) { window.addEventListener(k, first); });
  cv.addEventListener('pointermove', function (e) { if (e.pointerType === 'mouse') { var p = pt(e); hover(p[0], p[1]); } });
  cv.addEventListener('contextmenu', function (e) { e.preventDefault(); });
  var KEYS = { ArrowLeft: 'left', ArrowRight: 'right', ArrowUp: 'up', ArrowDown: 'down', z: 'ok', Z: 'ok', Enter: 'ok', ' ': 'ok', x: 'back', X: 'back', Backspace: 'back', Escape: 'menu', m: 'mute', M: 'mute' };
  KEYS.h = KEYS.H = 'compare';
  window.addEventListener('keydown', function (e) {
    if (e.repeat && KEYS[e.key] === 'compare') return;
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
  // 桜と金箔の飾り。大きな見出しだけ明朝体にする。
  function inscription(s,x,y,size,col,max){
    g.save();g.textAlign='center';g.textBaseline='middle';
    g.font='bold '+size+'px "Yu Mincho","Hiragino Mincho ProN","MS Mincho",serif';
    g.fillStyle=col||'#ffebbb';g.fillText(s,x,y,max||W);g.restore();
  }
  function crest(c,x,y,r,color){
    c.save();c.translate(x,y);c.scale(r,r);c.fillStyle=color;
    for(var i=0;i<5;i++){
      c.rotate(Math.PI*.4);c.beginPath();c.moveTo(0,-.21);
      c.bezierCurveTo(-.23,-.26,-.62,-.81,-.14,-1);
      c.lineTo(0,-.84);c.lineTo(.14,-1);
      c.bezierCurveTo(.62,-.81,.23,-.26,0,-.21);c.fill();
    }
    c.beginPath();c.arc(0,0,.12,0,Math.PI*2);c.fill();c.restore();
  }
  function hairline(x,y,w,col){
    var ink=g.createLinearGradient(x,0,x+w,0);
    ink.addColorStop(0,'rgba(208,163,95,0)');ink.addColorStop(.5,col||'#c69c61');ink.addColorStop(1,'rgba(208,163,95,0)');
    g.fillStyle=ink;g.fillRect(x,y,w,2);
  }
  function fallingPetals(){
    if(reduced) return;
    g.save();
    for(var i=0;i<27;i++){
      var t=S.t*(i%5+5), x=(i*251+t*8+28*Math.sin(i+t*.17))%2070-75;
      var y=(i*73+t*6)%1010-90;
      g.save();g.translate(x,y);g.rotate(i+t*.12);g.scale(1,.28+.72*Math.abs(Math.cos(i+t*.14)));
      g.fillStyle=i%3?'rgba(255,181,194,.75)':'rgba(255,226,194,.85)';
      g.beginPath();g.moveTo(-10,0);g.quadraticCurveTo(1,-9,11,-3);g.lineTo(7,0);g.lineTo(11,3);g.quadraticCurveTo(1,9,-10,0);g.fill();g.restore();
    }
    g.restore();
  }
  function capRows(p) {
    var y=p?12:729, ink=p?'#ffb9b4':'#a2dfff', band=g.createLinearGradient(1500,0,1908,0);
    band.addColorStop(0,p?'#713046':'#193d61');band.addColorStop(1,p?'#31192b':'#141c38');
    V.panel(g,1500,y,408,326,{fill:'rgba(15,14,31,.95)',inner:false,line:p?'#bf7375':'#709ac1'});
    g.fillStyle=band;V.rr(g,1504,y+4,400,44,10);g.fill();
    crest(g,1534,y+26,15,ink);
    text(g,(p?foeName(true):'紅と蒼')+'の取り札',1561,y+26,26,ink);
    text(g,D.cap[p].length+' 枚',1882,y+26,25,'#fff1db','right');
    V.TYPES.forEach(function (t, row) {
      var list=capList(p,t),q=L.cap(p,row,0,1), tone=['#ffdb83','#9fd6ab','#ffa99c','#cfbfca'][row];
      var end=1900;
      if(q[1]+68>H-L.corner[1]) end=Math.min(end,W-L.corner[0]-4);
      g.fillStyle=row%2?'rgba(108,112,155,.08)':'rgba(215,179,141,.045)';
      g.fillRect(1506,q[1],end-1506,66);
      text(g,V.TLABEL[t],1537,q[1]+19,23,tone,'center');
      text(g,''+list.length,1537,q[1]+48,24,list.length?'#fff':'#a598a1','center');
      if(!list.length) {
        hairline(1588,q[1]+32,end-1625,'#504356');
        crest(g,(1588+end-37)/2,q[1]+33,12,'#61505a');
      }
      list.forEach(function (c,i){if(!flying(c)){var z=L.cap(p,row,i,list.length); V.card(g,c,z[0],z[1],L.MS,{shadow:false});}});
    });
  }
  function yakuBox(p,x,y,name){
    var progress=['tane','tan','kasu'].map(function(t){return capList(p,t).length;});
    if(D.cap[p].indexOf(32)>=0) progress[2]++; // 菊に盃はカスにも数える
    V.yakuBox(g,x,y,{name:name,color:p?'#ffb0a8':'#a8d8ff',koi:D.koi[p],yaku:R.yaku(D.cap[p]),reach:liveReach(D.cap[p],D.cap[1-p]),progress:progress,w:372});
  }
  function roundPlaque(){
    V.panel(g,20,730,312,326);
    inscription('第 '+(D.round+1)+' 局',176,777,42);
    for(var j=0;j<3;j++)crest(g,142+j*34,820,12,j<=D.round?'#ffcb86':'#574353');
    hairline(36,841,280);
    [0,1].forEach(function(p){
      var y=879+p*60;
      text(g,p?foeName(true):'紅と蒼',45,y,29,p?'#ffacaa':'#9edfff');
      if(D.dealer===p){
        g.fillStyle='#a3393c';V.rr(g,146,y-18,37,36,5);g.fill();
        text(g,'親',164,y+1,23,'#ffeccc','center');
      }
      text(g,D.pts[p]+' 文',303,y,34,'#fff4d8','right',null,111);
    });
    hairline(36,973,280);
    text(g,'ベスト　'+save.best,176,1011,26,'#e3c998','center');
  }
  function tableTop(){
    V.bg(g,.27);
    var fade=g.createLinearGradient(0,0,0,H);
    fade.addColorStop(0,'rgba(7,5,19,.49)');fade.addColorStop(.36,'rgba(15,8,23,.01)');fade.addColorStop(1,'rgba(10,7,21,.59)');
    g.fillStyle=fade;g.fillRect(0,0,W,H);
    var side=g.createLinearGradient(0,0,370,0);
    side.addColorStop(0,'rgba(15,10,23,.78)');side.addColorStop(.87,'rgba(21,11,28,.48)');side.addColorStop(1,'rgba(15,12,23,0)');
    g.fillStyle=side;g.fillRect(0,0,370,H);
    g.save();g.shadowColor='#190b19';g.shadowBlur=10;
    inscription('桜島桟橋',495,73,44,'#fff2cf');
    g.restore();
    hairline(368,107,254);
    text(g,'花札　・　こいこい',495,134,23,'#ffe3ab','center','#181022');
    g.fillStyle='rgba(12,10,28,.46)';V.rr(g,349,827,1144,239,16);g.fill();
    tableCloth();
  }
  // 錦江湾の波。卓の模様は初回だけ描画する。
  var felt;
  function tableCloth() {
    if (!felt) {
      felt = document.createElement('canvas'); felt.width = 1100; felt.height = 396;
      var c = felt.getContext('2d'), wash = c.createRadialGradient(550,160,30,550,180,610);
      wash.addColorStop(0,'#196360'); wash.addColorStop(1,'#082b35');
      V.rr(c,1,1,1098,394,20); c.clip(); c.fillStyle=wash; c.fillRect(0,0,1100,396);
      c.lineWidth=1.5; c.strokeStyle='rgba(160,220,201,.085)';
      for(var j=0;j<13;j++) for(var x=(j%2)*48;x<=1152;x+=96) {
        for(var r=12;r<=48;r+=12) {
          c.beginPath(); c.arc(x,j*36,r,Math.PI,2*Math.PI); c.stroke();
        }
      }
      // 月と薄の蒔絵。札の下に隠れても判別しやすいよう、彩度を抑える。
      c.save();
      c.fillStyle='rgba(245,207,129,.13)';c.beginPath();c.arc(166,141,87,0,Math.PI*2);c.fill();
      c.strokeStyle='rgba(236,203,133,.36)';c.lineWidth=2;
      for(var k=0;k<13;k++){
        var u=32+15*k, tip=u-68+(k%4)*30, ty=95+(k*53)%180;
        c.beginPath();c.moveTo(u,396);c.quadraticCurveTo(u+33,ty+63,tip,ty);c.stroke();
        for(var a=0;a<9;a++){
          c.beginPath();c.moveTo(tip+a*4,ty+a*4);c.quadraticCurveTo(tip-11+a*4,ty-8+a*5,tip-15+a*4,ty-3+a*5);c.stroke();
        }
      }
      c.strokeStyle='rgba(210,168,126,.35)';c.lineWidth=7;c.beginPath();c.moveTo(1107,26);c.quadraticCurveTo(1013,110,875,97);c.stroke();
      c.lineWidth=3;c.beginPath();c.moveTo(1023,77);c.quadraticCurveTo(1010,165,931,213);c.stroke();
      [[1050,52,34],[1025,92,22],[990,72,35],[961,107,19],[906,87,25],[868,100,13],[990,155,20],[955,191,28],[936,217,12],[1080,129,15],[898,252,10]].forEach(function(q){
        crest(c,q[0],q[1],q[2],'rgba(239,190,155,.38)');
      });
      c.restore();
      c.strokeStyle='#e0bd80'; c.lineWidth=4; V.rr(c,2,2,1096,392,20); c.stroke();
      c.strokeStyle='#ab9767'; c.lineWidth=1; V.rr(c,10,10,1080,376,12); c.stroke();
    }
    g.drawImage(felt,380,312);
  }

  // 手札と場札から確定する部分だけを試算。次の山札・相手の手札は参照しない。
  function liveReach(cap, other) {
    return R.reach(cap).filter(function(y){
      if(y.need.length) return y.need.some(function(k){return other.indexOf(k)<0;});
      return R.CARDS.some(function(c){
        return (c.t===y.key || (y.key==='kasu' && c.tag==='cup')) &&
          cap.indexOf(c.id)<0 && other.indexOf(c.id)<0;
      });
    });
  }
  function compare() {
    if(!canInput() || ['pick','pickField','drawPick'].indexOf(S.mode)<0) return;
    S.selKeep=S.sel; S.menu='compare'; hits=[]; A.sfx('ok');
  }
  function drawCompare() {
    var picking=S.mode!=='pick', field=fieldIds(), base=R.yaku(D.cap[0]).points;
    var rows=picking?field.filter(function(k){return S.opts.indexOf(k)>=0;}):D.hand;
    var source=S.mode==='drawPick'?D.pend:S.pendPlay;
    V.panel(g,172,44,1576,992);
    text(g,'一手比較',248,116,52,'#ffe2a1');
    text(g,'山札をめくる前の見込みです。行を選ぶと、その札にカーソルを戻します。',514,118,28,'#d9cbd2');
    V.btn(g,1480,80,210,66,'閉じる',false,30);hit(1480,80,210,66,closeMenu,{direct:true});
    text(g,picking?'選べる場札':'手札',258,207,28,'#e6ba7c');
    text(g,picking?'合わせる札':'取れる場札',612,207,28,'#e6ba7c');
    text(g,'増える役点',1000,207,28,'#e6ba7c');
    text(g,'あと１枚の役',1248,207,28,'#e6ba7c');
    rows.forEach(function(id,k){
      var y=240+k*94, card=R.CARDS[id], mt=picking?[source]:R.matches(field,id);
      var nav=hit(220,y,1480,90,function(){S.selKeep=k;closeMenu();},{nav:true,direct:true});
      V.panel(g,220,y,1480,90,{inner:false,r:8,line:nav===S.sel?'#fdd38a':'#483849',fill:nav===S.sel?'#563048':'#17182b'});
      V.card(g,id,242,y+5,.24);
      text(g,card.m+'月　'+card.name,318,y+46,28,'#fff','left',null,269);
      if(!mt.length){text(g,'場に残ります',612,y+46,27,'#a49cae');return;}
      (mt.length===2?[[mt[0]],[mt[1]]]:[mt]).forEach(function(t,j){
        var line=y+(mt.length===2?24+42*j:46),cap=D.cap[0].concat(id,t);
        var gain=R.yaku(cap).points-base,near=liveReach(cap,D.cap[1]);
        text(g,t.length===3?'４枚取り':R.CARDS[t[0]].name,612,line,28,'#fff');
        text(g,gain?'＋'+gain+' 文':'―',1000,line,28,gain?'#ffe08b':'#958ca0');
        text(g,near.map(function(v){return v.name;}).join('・')||'―',1248,line,27,'#a2e3db','left',null,423);
      });
    });
  }
  function outlook(id, matches, picking) {
    if (id === null || !S.aid) return;
    var cd=R.CARDS[id], title=cd.m+'月　'+cd.name, detail, taken=matches;
    if (picking) {
      // 操作番号は場の表示順。候補配列の順と違うことがある。
      var options=fieldIds().filter(function(k){return S.opts.indexOf(k)>=0;});
      taken=[options[Math.min(S.sel,options.length-1)]];
    }
    if (!taken.length) detail='場に残る札　／　'+V.TLABEL[cd.t];
    else if (taken.length===2) detail='選択候補　'+taken.map(function(k){return R.CARDS[k].name;}).join(' ・ ');
    else {
      var cap=D.cap[0].concat([id],taken), after=R.yaku(cap), gain=after.points-R.yaku(D.cap[0]).points;
      var near=liveReach(cap,D.cap[1]);
      var names=after.list.map(function(y){return y.name;});
      detail=(taken.length===3?'４枚取り':R.CARDS[taken[0]].name)+'　／　';
      if(gain>0) detail+=names.join('・')+'　計 '+after.points+' 文';
      else if(near.length) detail+='あと１枚　'+near.slice(0,3).map(function(y){return y.name;}).join('・');
      else detail+=[id].concat(taken).map(function(k){return V.TLABEL[R.CARDS[k].t];}).join(' ＋ ');
    }
    V.panel(g,382,182,1096,96,{inner:false,fill:'rgba(16,12,26,.94)',line:'#c39d68'});
    g.fillStyle='rgba(148,53,66,.38)';V.rr(g,390,190,365,80,10);g.fill();
    text(g,title,420,230,35,'#ffe4aa','left',null,322);
    g.fillStyle='#9d794e'; g.fillRect(757,203,2,54);
    text(g,detail,785,230,31,'#f1f6f3','left',null,655);
  }

  var reduced=!!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
  var quick=false;
  try { quick=localStorage.getItem('rebell_hana_quick')==='1'; } catch(ignore){}
  function cinematic(cut) {
    var t=cut.t/1.5, a=Math.max(0,Math.min(1,t*7,(1-t)*7)), im=V.img[cut.key];
    var info={cut_kurenai:['桜に幕','#ffad90',8,'紅'],cut_aoi:['芒に月','#8decff',28,'蒼'],cut_crane:['松に鶴','#ffc877',0],cut_moon:['芒に月','#d9d5ff',28],cut_curtain:['桜に幕','#ff9bad',8]}[cut.key];
    if(!info || !V.ok(im)) return;
    var col=info[1], slide=reduced?0:Math.pow(1-a,3), h=W*im.naturalHeight/im.naturalWidth;
    g.save(); g.globalAlpha=a; g.fillStyle='rgba(6,4,17,.78)';g.fillRect(0,0,W,H);
    g.save();
    g.beginPath(); g.moveTo(0,280); g.lineTo(W,198); g.lineTo(W,800); g.lineTo(0,882); g.closePath(); g.clip();
    var zoom=reduced?1.09:1.09+t*.055;
    g.imageSmoothingEnabled=true;
    g.drawImage(im,(1-zoom)*960+slide*275,540-h*zoom/2,W*zoom,h*zoom);
    var right=info[3] ? info[2]===8 : info[2]===28;
    var shade=g.createLinearGradient(right?W:0,0,right?W-760:760,0);
    shade.addColorStop(0,'rgba(10,6,21,.95)');shade.addColorStop(1,'rgba(10,6,21,0)');
    g.fillStyle=shade;g.fillRect(0,0,W,H);
    if(!reduced) for(var j=0;j<42;j++){
      var px=(j*313+t*(220+j*9))%2040-60, py=220+(j*137)%630+65*Math.sin(j+5*t);
      g.fillStyle=col;g.globalAlpha=a*(.25+j%4*.12);g.beginPath();
      g.ellipse(px,py,4+j%11,2+j%4,j+t*5,0,Math.PI*2);g.fill();
    }
    g.restore();g.lineWidth=5;g.strokeStyle=col;g.beginPath();g.moveTo(0,280);g.lineTo(W,198);g.moveTo(0,882);g.lineTo(W,800);g.stroke();
    var cx=right?1600:320;
    g.translate(cx+(right?1:-1)*slide*320,0);
    V.card(g,info[2],-82,305,.71,{rot:right ? .14 : -.14});
    text(g,(info[3]||'光  札')+'　◆　'+R.CARDS[info[2]].m+' 月',0,607,32,col,'center','#160d1a');
    g.font='bold 116px "Yu Mincho",serif';g.textAlign='center';g.textBaseline='middle';
    g.shadowColor='#10051a';g.shadowBlur=18;g.fillStyle='#fff2da';g.fillText(info[0],0,710);
    g.restore();
  }
  function clamp(v){ return Math.max(0,Math.min(1,v)); }
  var PAIR_TIME=1.85, HIT_TIME=.32;
  function showPair(title,subtitle,win){
    if(!speed) return 0;
    banner(title,subtitle,PAIR_TIME);
    S.banner.pair=true;
    A.cut(win?'agari':'koikoi',quick);
    later(HIT_TIME,sfx('clash'));
    return PAIR_TIME;
  }

  // 左右から切り込む二人を別々の帯で描く。手札と目線の位置を基準に切り出す。
  function heroStrip(blue,t,alpha){
    var im=V.img[blue?'cut_aoi':'cut_kurenai'];
    if(!V.ok(im)) return;
    var dir=blue?1:-1, phase=clamp((t-(blue ? .11 : 0))/.22);
    var shift=reduced?0:dir*(Math.pow(1-phase,3)*1150-32*t);
    var y=blue?755:325, zoom=reduced?1.04:1.04+.033*t;
    var h=W*im.naturalHeight/im.naturalWidth*zoom;
    g.save();
    g.globalAlpha=alpha*(reduced?1:clamp(phase*3));
    g.translate(960,y);g.rotate(-.049);
    g.beginPath();g.rect(-1040,-205,2080,410);g.clip();
    g.imageSmoothingEnabled=true;
    g.drawImage(im,-W*zoom/2+shift,-h/2+12,W*zoom,h);
    var ink=g.createLinearGradient(dir*140,0,-dir*960,0);
    ink.addColorStop(0,'rgba(8,5,15,0)');ink.addColorStop(.45,blue?'rgba(4,13,47,.55)':'rgba(54,4,13,.05)');
    ink.addColorStop(1,blue?'rgba(6,9,24,.93)':'rgba(48,8,17,.45)');
    g.fillStyle=ink;g.fillRect(-1020,-208,2040,416);
    // 画面両端の金箔。目元と絵札の上には太い光を置かない。
    if(!reduced){
      for(var j=0;j<32;j++){
        var x=((j*311+t*(350+j*18))%2110-1055)*(-dir);
        var v=(j%2?-1:1)*(115+j*23%94);
        g.fillStyle=j%3?'#fff1b8':(blue?'#a5f8ff':'#ffb295');
        g.beginPath();g.moveTo(x,v); g.lineTo(x+dir*(12+j%6*12),v+2);g.lineTo(x,v+3);g.fill();
      }
    }
    g.restore();
  }

  function pairBanner(b,alpha){
    var t=b.t, impact=reduced?0:Math.max(0,1-Math.abs(t-HIT_TIME)*5);
    g.save();g.globalAlpha=alpha;g.fillStyle='#070617';g.fillRect(0,0,W,H);
    heroStrip(false,t,alpha);heroStrip(true,t,alpha);
    g.save();g.translate(960,540);g.rotate(-.049);
    var gold=g.createLinearGradient(-960,0,960,0);
    gold.addColorStop(0,'#c87c3a');gold.addColorStop(.43,'#fff3ac');gold.addColorStop(.72,'#fffdf4');gold.addColorStop(1,'#bc843c');
    g.fillStyle=gold;
    [-425,-414,-7,4,411,422].forEach(function(y){g.fillRect(-1000,y,2000,Math.abs(y)>420?2:4);});
    if(!reduced){
      var spark=g.createRadialGradient(0,0,0,0,0,660);
      spark.addColorStop(0,'#fffde0');spark.addColorStop(.08,'#ffc358');spark.addColorStop(1,'rgba(255,154,50,0)');
      g.save();g.translate(-1070+2140*clamp((t-.16)/.42),0);g.scale(1,.13);
      g.globalAlpha=alpha*impact;g.fillStyle=spark;g.fillRect(-660,-660,1320,1320);g.restore();
      if(t>=HIT_TIME) for(var j=0;j<58;j++){
        var f=(t-HIT_TIME), k=1-clamp(f*.88);
        var dx=(j%2?-1:1)*((j*83)%670+130)*f, dy=Math.sin(j*14.3)*(92+j%7*52)*f+90*f*f;
        g.globalAlpha=alpha*k;g.fillStyle=j%3?'#ffdf88':'white';
        g.save();g.translate(dx,dy);g.rotate(j+f*7);g.fillRect(-5,-2,4+j%11,4);g.restore();
      }
    }
    g.restore();
    var appear=reduced?1:clamp((t-HIT_TIME+.07)*9);
    g.globalAlpha=alpha*appear;
    g.translate(420,778);g.rotate(-.065);
    g.scale(1+.26*(1-appear),1+.26*(1-appear));
    g.shadowColor='#040719';g.shadowBlur=12;g.lineWidth=12;g.lineJoin='round';
    g.textAlign='center';g.textBaseline='middle';g.font='900 136px "Yu Mincho","MS Mincho",serif';
    var foil=g.createLinearGradient(0,-96,0,37);foil.addColorStop(0,'#fff5c0');foil.addColorStop(.52,'#fffef6');foil.addColorStop(1,'#ffc764');
    g.strokeStyle='#1b0c18';g.strokeText(b.a,0,-24,760);g.fillStyle=foil;g.fillText(b.a,0,-24,760);
    g.fillStyle='#efc079';g.fillRect(-320,54,640,2);
    text(g,b.b,0,97,37,'#ffedc3','center','#0b0a24',744);
    g.restore();
  }

  // メニューで再生しても本番の演出、選択中の札、待ち時間は進めない。
  var reel=[['こいこい','pair','koikoi'],['上がり','pair','agari'],['紅','cut_kurenai','petals'],['蒼','cut_aoi','tide'],
    ['松に鶴','cut_crane','crane'],['芒に月','cut_moon','moon'],['桜に幕','cut_curtain','curtain']];
  var replayTime=0,replayIndex=0;
  function replay(i){
    S.menu='replay';S.sel=replayIndex=i; replayTime=0; A.cut(reel[i][2],false);
  }
  function drawReplay(){
    var key=reel[replayIndex][1];
    g.fillStyle='#080816';g.fillRect(0,0,W,H);
    if(key==='pair') pairBanner({a:replayIndex?'上がり！':'こいこい！',b:replayIndex?'花見で一杯　＋5 文':'紅　蒼　交　錯',t:Math.min(replayTime,1.4)},1);
    else cinematic({key:key,t:Math.min(replayTime,1.16)});
    g.fillStyle='#0e0e20';g.fillRect(0,0,W,80);g.fillRect(0,980,W,100);
    text(g,'カットイン鑑賞',60,40,35,'#ffedc6');
    text(g,'同じ項目を選ぶと再生し直します',1840,40,27,'#d5c2ae','right');
    buttons(reel.map(function(r,i){return [r[0],function(){replay(i);}];}).concat([['もどる',back]]),992,170,74);
  }

  function announcement(b){
    var alpha=clamp(Math.min(b.t,b.dur-b.t)*6);
    if(b.pair){pairBanner(b,alpha);return;}
    g.save();
    g.globalAlpha=alpha;
    if(!reduced) g.translate(0,26*(1-alpha));
    var silk=g.createLinearGradient(0,0,W,0);
    silk.addColorStop(0,'rgba(33,13,38,.2)');silk.addColorStop(.32,'#31172c');
    silk.addColorStop(.68,'#16152d');silk.addColorStop(1,'rgba(20,14,35,.2)');
    g.fillStyle=silk;g.fillRect(0,412,W,214);
    [411,419,617,625].forEach(function(y){hairline(60,y,1800,'#fce0a4');});
    crest(g,650,485,23,'#d69388');crest(g,1270,485,23,'#a3c9d9');
    inscription(b.a,960,487,72,'#fff0c1',534);
    text(g,b.b,960,569,35,'#fff','center',null,1420);g.restore();
  }
  // 卓の「≡ メニュー」。live = 当たりの四角も置く（1 コマに 1 回、drawTable から）。
  //   「役ができた！」の枠では、左の絵（紅）がこの所に重なるので、絵の上に もう一度描く（drawDecide から、絵だけ）
  function menuButton(live) {
    V.btn(g, 40, 640, 291, 66, '≡ メニュー', false, 30);
    if (live) hit(40, 640, 291, 66, openMenu, { direct: true });
  }
  function drawTable() {
    var i, q, id, selId = null, mt, glow, sel, prompt = '', z;
    tableTop();
    V.sprite(g, S.mot, frameOf(), 190, 318, 3.75);
    if (S.fx && V.ok(V.img.fx)) { i = Math.min(3, Math.floor(S.fx.t * 6)); g.globalAlpha = Math.min(1, (0.9 - S.fx.t) * 4); g.imageSmoothingEnabled = false; g.drawImage(V.img.fx, i * 362, S.fx.kind ? 343 : 0, 362, S.fx.kind ? 315 : 310, 20, 30, 340, 290); g.globalAlpha = 1; }
    V.panel(g, 64, 326, 252, 50, { r: 8, inner: false }); text(g, foeName(), 190, 352, 28, '#ffe9b0', 'center');
    for (i = 0; i < D.foe; i++) { q = L.foeHand(i, D.foe); V.card(g, 'back', q[0], q[1], L.FS); }
    capRows(1); capRows(0);
    V.panel(g, 1500, 344, 408, 378, { fill: 'rgba(14,16,34,.95)' }); yakuBox(1, 1518, 352, foeName()); g.fillStyle = 'rgba(200,154,60,.5)'; g.fillRect(1518, 530, 372, 2); yakuBox(0, 1518, 540, '紅と蒼');
    V.panel(g,33,388,314,232,{inner:false,fill:'rgba(15,11,28,.77)',line:'#96734e'});
    for (i = Math.min(3, D.deck) - 1; i >= 0; i--) V.card(g, 'back', L.deck[0] - i * 4, L.deck[1] - i * 4, L.CS, { shadow: i === Math.min(3, D.deck) - 1 });
    if(D.pend===null){
      inscription('山 札',264,455,29);
      hairline(202,485,124);
      inscription(String(D.deck),262,532,52,'#fff9e6');
    }else text(g,'山札 '+D.deck+' 枚',121,601,26,'#f8dfb5','center','#140920');
    if (D.pend !== null && !flying(D.pend)) V.card(g, D.pend, L.reveal[0], L.reveal[1], L.CS, { glow: 2, aid: S.aid });
    menuButton(true);
    roundPlaque();
    // 場
    var can = canInput();
    if (can && S.mode === 'pick' && D.hand.length) selId = D.hand[Math.min(S.sel, D.hand.length - 1)];
    if (S.mode === 'pickField') selId = S.pendPlay;
    mt = selId !== null ? R.matches(fieldIds(), selId) : [];
    var picking = can && (S.mode === 'pickField' || S.mode === 'drawPick');
    if(can && (S.mode==='pick'||picking)){
      V.btn(g,1220,52,244,76,finger?'一手比較':'一手比較  H',false,31);
      hit(1220,52,244,76,compare,{direct:true});
    }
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
    if (can && (S.mode === 'pick' || picking) && S.aid) outlook(S.mode === 'drawPick' ? D.pend : selId, mt, picking);
    else if (S.say) { i = S.say.text.length * 34 + 56; g.globalAlpha = Math.min(1, (2.4 - S.say.t) * 3); V.panel(g, 352, 196, i, 70, { fill: 'rgba(252,244,228,.96)', line: '#14100d', inner: false, r: 16 }); text(g, S.say.text, 352 + i / 2, 232, 34, '#2a1418', 'center'); g.globalAlpha = 1; }
    if (can && S.mode === 'pick') prompt = 'あなたの番　｜　' + (mt.length===3 ? '同じ月の４枚をまとめて取れます' : mt.length ? '金枠の場札と合わせます' : '合う札がないため、場に残ります') + (finger ? '　・　選択中の札をタップ' : '　・　クリック / 決定');
    else if (can && S.mode === 'pickField') prompt = '合う札が 2 枚。取るほうを えらんでください' + (finger ? '' : '（X でもどる）');
    else if (can && S.mode === 'drawPick') prompt = 'めくった札に合う札が 2 枚。取るほうを えらんでください';
    else if (S.mode === 'foe' || (S.mode === 'anim' && m && m.st && m.st.turn === 1 && !m.roundOver)) prompt = foeName() + 'の番';
    if (prompt) {
      V.panel(g,382,725,1096,74,{inner:false,fill:'rgba(12,15,32,.92)',line:'#927458'});
      text(g,prompt,930,762,30,'#fff5de','center',null,1056);
    }
    if(can && S.mode === 'pickField'){
      V.btn(g,40,640,291,66,'手札に戻る',true,28);
      hit(40,640,291,66,back,{direct:true});
    }
    if (S.cut && S.cut.t >= 0) cinematic(S.cut);
    if (S.banner) announcement(S.banner);
    if (can && S.mode === 'decide') drawDecide();
    if (can && S.mode === 'roundEnd') drawRoundEnd();
  }
  function buttons(list, y, w, h) {      // 横ならびのボタン。list = [[字, 関数], …]
    var total = list.length * w + (list.length - 1) * 40, x = (W - total) / 2;
    list.forEach(function (b, i) { var n = hit(x + i * (w + 40), y, w, h, b[1], { nav: true, direct: true }); V.btn(g, x + i * (w + 40), y, w, h, b[0], n === S.sel); });
  }
  // 成立した役の実札を並べる。菊に盃はタネとカスのどちらにも含む。
  function madeCards(role,p) {
    if(/ko$/.test(role.key)) return capList(p,'hikari');
    if(V.TYPES.indexOf(role.key)>=0){
      var ids=capList(p,role.key);
      if(role.key==='kasu' && D.cap[p].indexOf(32)>=0) ids.push(32);
      return ids;
    }
    var row=YAKU.find(function(q){return q[0]===role.name;});
    return row ? row[2] : [];
  }
  function yakuLines(list,x,y,w,p){
    var n=list.length, step=Math.min(123,250/n), height=step*.87;
    list.forEach(function(q,i){
      var cy=y+102+(i-(n-1)/2)*step, cards=madeCards(q,p);
      var dx=Math.min(height*.75,345/Math.max(1,cards.length-1));
      var start=x+w*.55-(cards.length-1)*dx/2-height*.35;
      if(i) hairline(x,cy-step*.5,w,'#745538');
      text(g,q.name,x,cy,Math.min(step*.72,38),'#fff','left',null,209);
      cards.forEach(function(id,k){ V.card(g,id,start+dx*k,cy-height*.5,height/332,{shadow:false}); });
      text(g,q.pts+' 文',x+w,cy,Math.min(step*.72,38),'#ffe9b0','right');
    });
  }
  function decisionWings(){
    ['cut_kurenai','cut_aoi'].forEach(function(key,j){
      var im=V.img[key]; if(!V.ok(im))return;
      g.save(); g.translate(j?1416:30,318);
      g.beginPath();g.moveTo(j?0:64,0);g.lineTo(j?400:474,0);
      g.lineTo(474,437);g.lineTo(0,437);g.closePath();g.clip();
      g.imageSmoothingEnabled=true;
      g.drawImage(im,j?-568:-207,0,1332,437);
      g.lineWidth=8;g.strokeStyle='#f3d198';g.stroke();g.restore();
    });
  }
  function drawDecide() {
    var e = S.ask, n = e.yaku.points, notes = [];
    g.fillStyle = 'rgba(8,2,8,.5)'; g.fillRect(0, 0, W, H);
    decisionWings();
    menuButton(false);
    V.panel(g, 500, 180, 920, 680);
    hairline(524,283,872);
    text(g, '役ができた！', W / 2, 240, 56, '#ffe9b0', 'center');
    yakuLines(e.yaku.list, 562, 320, 796, 0);
    g.fillStyle = '#c89a3c'; g.fillRect(600, 560, 720, 3);
    if (n >= 7) notes.push('7 文以上 ×2'); if (D.koi[1] > 0) notes.push('こいこい返し ×2');
    text(g, 'いま上がると ' + n * (n >= 7 ? 2 : 1) * (D.koi[1] > 0 ? 2 : 1) + ' 文' + (notes.length ? '（' + notes.join('・') + '）' : ''), W / 2, 600, 36, '#fff', 'center');
    var threats=liveReach(D.cap[1],D.cap[0]);
    text(g, threats.length ? foeName() + 'は「' + threats.slice(0, 2).map(function (q) { return q.name; }).join('・') + '」まで あと 1 枚' : foeName() + 'に、あと 1 枚の役は ありません', W / 2, 652, 28, threats.length ? '#ff9a8a' : '#b8d8b0', 'center');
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
      hairline(496,283,928);
      yakuLines(r.yaku, 536, 320, 848, r.winner);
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
    V.bg(g, 0.09); fallingPetals();
    if (S.art === 'meet') V.picture(g, V.img.meet, 210, 130, 1500);
    else if (!S.hide) V.sprite(g, S.mot, frameOf(), S.art === 'stand' ? 1420 : 1180, 858, 5);
    if (S.art === 'stand' && V.ok(im)) { h = 700; a = h * im.naturalWidth / im.naturalHeight; V.picture(g, im, 250, 70, a); V.panel(g, 250 + a / 2 - 210, 70 + h - 34, 420, 70, { r: 8 }); text(g, '花小路 千鶴', 250 + a / 2, 70 + h + 2, 44, '#ffe9b0', 'center'); }
    if (S.torn) drawTorn(760, 300);
    if (S.cap && S.cap.t<4.5 && !S.art) {
      g.save();g.globalAlpha=clamp(Math.min(S.cap.t*3,(4.5-S.cap.t)*2));
      g.shadowColor='#110a28';g.shadowBlur=14;
      inscription('花 札　こ い こ い',960,124,70,'#fff2ce');
      hairline(542,182,836);crest(g,960,182,16,'#ffcc9e');
      text(g,S.cap.text,960,230,33,'#fff2dd','center','#171126');
      g.restore();
    }
    hit(0, 0, W, H, talkOK, { direct: true });
    V.panel(g,30,846,1860,220);
    g.fillStyle=l.who==='kurenai'?'#ef6971':l.who==='aoi'?'#5ab9e4':'#eac37b';
    g.fillRect(259,873,3,164);
    crest(g,1788,959,63,'rgba(219,165,126,.08)');
    V.face(g, l.who, l.face, 52, 858, 196);
    V.panel(g,30,780,340,62,{r:8,inner:false,fill:l.who==='kurenai'?'#841f39':l.who==='aoi'?'#183b68':'#49253d'}); text(g, l.who === 'kurenai' ? '紅' : l.who === 'aoi' ? '蒼' : foeName(), 200, 813, 36, l.who === 'kurenai' ? '#ff9a9a' : l.who === 'aoi' ? '#9ac8ff' : '#ffe9b0', 'center');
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
  // 役成立。役の種類と増えた文数を記録し、上がりの通知では二重に見せない。
  var roleStyles={
    goko:['#783214','#ffe390',2.35,[0,2,3,4,5,7,10]],
    shiko:['#422067','#ffccfa',2,[5,3,5,7,8,10]],
    ameshiko:['#193667','#88e9ff',2,[0,1,4,3,7]],
    sanko:['#76263e','#ffb080',1.85,[0,3,5,8]],
    inoshikacho:['#663422','#ffad56',2,[0,0,3,3,5,7]],
    akatan:['#85122b','#ff9180',1.75,[0,2,3,7]],
    aotan:['#153f90','#82eaff',1.75,[7,5,3,5]],
    hanami:['#83294b','#ffb3d0',1.95,[5,7,5,3,4,5]],
    tsukimi:['#133461','#e6dcaf',1.95,[8,5,3,0,5]],
    tane:['#13564b','#92edbb',1.55,[3,2,0,3]],
    tan:['#643258','#ffc4a0',1.55,[0,1,3,4,5]],
    kasu:['#23505a','#b5efe7',1.55,[0,2,0,5]]
  };
  var roleShown, roleClip=null, sampleClip=null, month=0;
  function makeClip(q,cards,who,combo){
    return {key:q.key,name:q.name,pts:q.pts,cards:cards,who:who,combo:combo,t:0,dur:roleStyles[q.key][2]*(combo ? .82 : 1)};
  }
  function startRole(e){
    var p=e.type==='yaku'?1:0,list=[];
    if(e.type==='askKoi'||e.type==='yaku') list=e.yaku.list;
    else if(e.type==='roundEnd' && e.result.winner>=0){p=e.result.winner;list=e.result.yaku;}
    else return false;
    var added=list.filter(function(q){return q.pts>(roleShown[p][q.key]||0);});
    if(!added.length)return false;
    var q=added[0];roleShown[p][q.key]=q.pts;
    evq.unshift(e);
    roleClip=makeClip(q,madeCards(q,p),p?foeName(true):'紅と蒼',added.length>1);
    A.role(q.key,roleStyles[q.key][3],roleClip.dur/(quick?1.75:1));
    wait=roleClip.dur; S.mode='anim';
    return true;
  }
  function skipRole(){
    if(roleClip && roleClip.t>.25){A.stopCue();roleClip=null;wait=0;hits=[];}
  }

  // 役ごとの舞台。星、円光、雨、枝、短冊を札の後ろに重ねる。
  function roleBackdrop(key,t,accent) {
    var pi=Math.PI,i,j,x,y,r,k,h;
    function line(points,color,width){
      g.strokeStyle=color;g.lineWidth=width;g.beginPath();g.moveTo(points[0],points[1]);
      for(var z=2;z<points.length;z+=2)g.lineTo(points[z],points[z+1]);g.stroke();
    }
    function circle(x,y,r,col,w){
      g.beginPath();g.arc(x,y,r,0,pi*2);
      if(w){g.lineWidth=w;g.strokeStyle=col;g.stroke();}else{g.fillStyle=col;g.fill();}
    }
    function rays(n,bloom){
      g.save();g.translate(960,458);g.rotate(t*.36);g.fillStyle=bloom;
      for(var a=0;a<n;a++){
        g.rotate(2*pi/n);g.beginPath();g.moveTo(0,0);g.lineTo(-10,1240);g.lineTo(15+(a%4)*12,1240);g.fill();
      }g.restore();
    }
    function stars(n){
      for(var a=0;a<n;a++){
        var x=(79*a+31*a*a)%1920,y=(a*183+110-t*200%1080+1080)%1080;
        var s=1+Math.pow(.5+.5*Math.sin(29*a+6*t),6)*8;
        g.fillStyle=accent;g.fillRect(x-s,y-1,2*s,2);g.fillRect(x-1,y-s,2,2*s);
      }
    }
    function flurry(n,leaf){
      for(var a=0;a<n;a++){
        var x=(a*217+t*(470-a*4))%2090-70,y=(a*137+550*t+60*Math.sin(a+t*7))%1150-40;
        g.save();g.translate(x,y);g.rotate(a+t*4);
        g.scale(.4+(a%7)/6,.4+.9*Math.abs(Math.sin(a+7*t)));
        if(leaf){
          g.fillStyle=['#f7c55a','#ce3d17','#ff781c'][a%3];
          g.beginPath();
          for(var z=0;z<14;z++){
            var rad=z%2?6:15,angle=z*pi/7;g.lineTo(rad*Math.cos(angle),rad*Math.sin(angle));
          }g.fill();line([0,0,-16,8],'#e49e4a',1.8);
        }else{
          g.fillStyle=a%3?'#ffb3cc':'#fff2da';g.beginPath();g.moveTo(-15,0);
          g.quadraticCurveTo(0,-14,15,-4);g.lineTo(9,0);g.lineTo(15,4);g.quadraticCurveTo(0,14,-15,0);g.fill();
        }g.restore();
      }
    }
    function silk(j,col,side){
      g.save();g.translate(960,460);g.rotate(side*(.34+j*.12));
      var amp=56+j*22,dy=70*j+35*Math.sin(t*8+j);
      g.beginPath();
      g.moveTo(-1340,dy); g.bezierCurveTo(-290,dy-5*amp,130,dy+amp*4,1340,dy-amp);
      g.lineTo(1340,dy-amp+72);g.bezierCurveTo(130,dy+amp*4+72,-290,dy-5*amp+72,-1340,dy+72);
      g.closePath();g.fillStyle=col;g.fill();g.strokeStyle='#f5cf8cb0';g.lineWidth=3;g.stroke();g.restore();
    }
    g.save();
    if(key==='goko'){
      rays(75,'#ffcb593d');
      for(i=0;i<5;i++){
        var angle=i*2*pi/5+t*.36;
        circle(960+242*Math.cos(angle),458+242*Math.sin(angle),302,'#ffdc7890',5);
      }
      for(i=0;i<4;i++)circle(960,458,530+12*i,'#ffde8b9c',i===2?5:2);
      stars(150);
    }else if(key==='shiko'){
      for(i=0;i<8;i++){
        r=330+76*i+60*t;
        line([960,460-r,960+r*1.43,460,960,460+r,960-r*1.43,460,960,460-r],'#ffc6ef77',i%2?2:7);
      }
      for(i=0;i<4;i++){
        x=492+312*i;g.fillStyle='#ffc6ff21';g.fillRect(x-42,0,84,H);line([x,0,x,H],'#fff4dc8c',4);
      }stars(91);
    }else if(key==='ameshiko'){
      for(i=0;i<170;i++){
        x=(i*193+2230-500*t)%2140;y=(i*83+2250*t)%1240-90;
        line([x,y,x-17,y+68],'#9ad7ff75',1+i%3);
      }
      for(i=0;i<2;i++){
        g.save();if(i){g.translate(W,H);g.rotate(pi);}
        g.shadowColor='#58b7ff';g.shadowBlur=24;
        var bolt=[690,0,337,232,428,233,120,542,264,504,53,911,349,428,225,460,528,187,447,195];
        g.fillStyle='#d1f6ff';g.beginPath();
        for(j=0;j<bolt.length;j+=2)g.lineTo(bolt[j]+27*Math.sin(t*4+j),bolt[j+1]);g.fill();g.restore();
      }
    }else if(key==='sanko'){
      rays(29,'#ffaf7024');
      for(i=0;i<3;i++){
        x=960+(i-1)*(405+t*46);
        circle(x,448,273,'#ff774823');circle(x,448,273,'#ffd2a9',6);circle(x,448,286,'#fb8c6999',3);
      }stars(66);
    }else if(key==='tsukimi'){
      stars(78);
      g.save();g.shadowBlur=85;g.shadowColor='#ffdd81';circle(1410,407-100*t,215,'#fbe3a3');g.restore();
      circle(1370,353-100*t,58,'#ffeec0');circle(1500,425-100*t,34,'#e7c787');
      for(i=0;i<155;i++){
        x=(i*179)%W;y=599+i%47*11;
        g.fillStyle=Math.abs(x-1410)<205?'#e9cb838a':'#79c4ff45';g.fillRect(x+30*Math.sin(i+t*11),y,33+i%111,3);
      }
      for(i=0;i<16;i++){
        x=30+22*i; y=345+(i*153)%350;
        g.strokeStyle='#ecd9a2';g.lineWidth=3;g.beginPath();g.moveTo(x+44,975);g.quadraticCurveTo(x+37,y+50,x-47,y);g.stroke();
        for(j=0;j<11;j++)line([x-47+j*5,y+j*4,x-73+j*5,y+5+j*4],'#ffda85',4);
      }
    }else if(key==='hanami'){
      for(k=0;k<2;k++){
        g.save();if(k){g.translate(W,0);g.scale(-1,1);}
        line([0,523,76,314,258,222,357,76,594,0],'#200d26',32);
        line([36,349,233,128,521,91,772,-26],'#341332',16);
        for(i=0;i<62;i++){
          x=i*73%722; y=385*Math.exp(-x/304)+Math.sin(i*9)*100-63;
          crest(g,x,y,(14+i%33)*Math.min(1,.44+2*t),['#ffadb7','#ed7997','#ffdcd5'][i%3]);
        }g.restore();
      }flurry(85,false);
    }else if(key==='inoshikacho'){
      flurry(57,true);
      for(i=0;i<12;i++){
        x=960+(i%2?1:-1)*(617+237*Math.sin(i+3*t));y=367+257*Math.cos(17*i+t*5);
        g.save();g.translate(x,y);g.rotate(.5*Math.sin(i+t*6));g.scale(.26+Math.abs(Math.cos(i+t*19)),1);
        for(j=-1;j<=1;j+=2){
          g.fillStyle=i%2?'#ffd569':'#ffeccc';g.strokeStyle='#311222';g.lineWidth=4;
          g.beginPath();g.ellipse(19*j,-11,26,15,-.84*j,0,2*pi);g.fill();g.stroke();circle(11*j,14,11,'#f59b33');
        }g.restore();
      }
    }else if(key==='akatan'){
      for(i=-2;i<=2;i++)silk(i,i%2?'#b40d28':'#ed3041',-1);flurry(38,false);
    }else if(key==='aotan'){
      for(i=0;i<16;i++)circle(i*142,833+42*Math.sin(i+t*9),310,'#8feaff42',6);
      for(i=-2;i<=2;i++)silk(i,i%2?'#193caa':'#228acf',1);stars(85);
    }else if(key==='tane'){
      for(i=0;i<25;i++){
        x=(i*527+780*t)%2140-110;y=195+(i*147)%720+64*Math.sin(t*5+i);
        h=53*Math.sin(i+t*14);g.save();g.translate(x,y);g.scale(.46+i%5*.19,.46+i%5*.19);
        g.beginPath();g.moveTo(-90,h);g.quadraticCurveTo(-20,h-22,0,0);g.quadraticCurveTo(37,h-23,90,h);
        g.quadraticCurveTo(40,h-2,0,22);g.fillStyle='#daf8dca0';g.fill();g.restore();
      }stars(48);
    }else if(key==='tan'){
      for(i=0;i<19;i++){
        g.save();g.translate(i*115,0);g.rotate(.07+.105*Math.sin(i+t*6));
        h=300+i*187%632;g.fillStyle=['#da254e','#2948ac','#bd4851'][i%3];
        g.fillRect(-29,-30,58,h);g.strokeStyle='#ffe29d';g.lineWidth=2;g.strokeRect(-26,-30,52,h-4);g.restore();
      }stars(65);
    }else{
      for(i=0;i<7;i++)for(j=0;j<10;j++)for(k=0;k<4;k++){
        g.strokeStyle='#91e5db51';g.lineWidth=3;g.beginPath();
        g.arc(j*230+(i%2)*115,365+i*122+60*Math.sin(t*5+i),114-k*14,pi,2*pi);g.stroke();
      }
      for(i=0;i<119;i++){
        g.save();g.translate((i*299+440*t)%W,(i*177+790*t)%H);g.rotate(i+t*6);
        g.fillStyle=['#e97e60','#efd598','#a2e0dc'][i%3];g.fillRect(-8,-13,16,26);g.restore();
      }
    }
    g.restore();
  }
  function drawRole(c,preview){
    var key=c.key,style=roleStyles[key],n=c.cards.length,progress=clamp(c.t/c.dur);
    var t=reduced ? .63 : progress,alpha=preview?1:clamp(Math.min(progress*10,(1-progress)*8));
    var scale=Math.min(1.31,6.3/n+.32), spacing=Math.min(273,1360/Math.max(1,n-1));
    var entry=clamp(t*4.4), burst=Math.pow(1-entry,3);
    g.save();g.globalAlpha=alpha;
    var bg=g.createRadialGradient(960,455,69,960,455,1110);
    bg.addColorStop(0,style[1]);bg.addColorStop(.42,style[0]);bg.addColorStop(1,'#070819');
    g.fillStyle=bg;g.fillRect(0,0,W,H);
    roleBackdrop(key,t,style[1]);
    // 題字にかかる範囲だけ墨色で落とす
    var ink=g.createLinearGradient(0,0,0,H);
    ink.addColorStop(0,'#0c0717ed');ink.addColorStop(.23,'#0c071700');
    ink.addColorStop(.52,'#09041600');ink.addColorStop(.8,'#090416ec');ink.addColorStop(1,'#060613');
    g.fillStyle=ink;g.fillRect(0,0,W,H);
    g.fillStyle=style[1];[36,43,1036,1043].forEach(function(y){g.fillRect(0,y,W,2);});
    hairline(426,163,1068,style[1]);
    text(g,c.who+'　　◆　　'+(preview?'役の鑑賞':'役成立'),960,112,42,'#fff4db','center','#170e24');
    for(var i=0;i<n;i++){
      var j=i-(n-1)/2, f=2*j/Math.max(1,n-1), lag=i/Math.max(n,1);
      var v=Math.pow(1-clamp((t-lag*.115)*4.2),3);
      var x=960+j*spacing,y=415+34*f*f,rot=f*.16,sz=scale;
      switch(key){
        case 'goko': x+=Math.sin(i*1.257)*v*810;y-=Math.cos(i*1.257)*v*760;rot+=v*2;break;
        case 'shiko': x+=f*v*1000;y+=(i%2?-1:1)*v*640;break;
        case 'ameshiko': x+=230*v;y-=870*v;rot-=v*.44;break;
        case 'sanko': sz*=1+v*1.2;x+=j*580*v;break;
        case 'inoshikacho': x+=v*[-1290,1290,0][i];y-=(i===2?840:195)*v;rot+=v*(j||1);break;
        case 'akatan': x-=v*1440;y+=v*400;rot-=.65*v;break;
        case 'aotan': x+=v*1440;y+=v*400;rot+=.65*v;break;
        case 'hanami': y-=v*730;x+=Math.sin(i+7*t)*320*v;rot+=v*2;break;
        case 'tsukimi': y+=v*830; x+=j*370*v; break;
        case 'tane': x-=v*1200;y-=v*470;rot+=v*.74;break;
        case 'tan': y+=v*(i%2?820:-820);rot*=.15;break;
        case 'kasu': x-=j*v*spacing; y+=v*580;rot+=v*f;break;
      }
      g.save(); g.translate(x,y);g.rotate(rot);g.globalAlpha=alpha*(1-v);
      g.shadowColor='#070311';g.shadowOffsetY=14;g.shadowBlur=28;
      V.card(g,c.cards[i],-116*sz,-166*sz,sz,{shadow:false});g.restore();
    }
    g.save();g.translate(960,779+burst*100);g.globalAlpha=alpha*clamp((t-.085)*8);
    g.scale(1+burst,1+burst);g.shadowColor='#120516';g.shadowBlur=20;
    var foil=g.createLinearGradient(0,-75,0,66);foil.addColorStop(0,'#fff1b8');foil.addColorStop(.39,'#fffdf4');foil.addColorStop(1,style[1]);
    g.font='900 152px "Yu Mincho","Hiragino Mincho ProN",serif';g.textAlign='center';g.textBaseline='middle';
    g.lineWidth=13;g.lineJoin='round';g.strokeStyle='#170d19';g.strokeText(c.name,0,0);
    g.fillStyle=foil;g.fillText(c.name,0,0);g.restore();
    hairline(462,870,996,style[1]);crest(g,960,870,16,style[1]);
    inscription(c.pts+' 文',960,932,67,'#fff0bc');
    if(!preview)text(g,'決定・タップで次へ',1610,941,25,'#e5dcca','right');
    g.restore();
  }
  var samples=[
    ['goko',[0,8,28,40,44]],['shiko',[0,8,28,44]],['ameshiko',[0,8,28,40]],['sanko',[0,8,28]],
    ['inoshikacho',[24,36,20]],['akatan',[1,5,9]],['aotan',[21,33,37]],['hanami',[8,32]],['tsukimi',[28,32]],
    ['tane',[4,12,16,20,29]],['tan',[1,13,17,25,37]],['kasu',[2,6,10,14,18,22,26,30,34,38]]
  ];
  function playSample(i){
    var sample=samples[i], q=R.yaku(sample[1]).list.find(function(item){return item.key===sample[0];});
    sampleClip=makeClip(q,sample[1],'見本',false);sampleClip.index=i;
    S.menu='sample';S.sel=1;A.role(q.key,roleStyles[q.key][3],sampleClip.dur);
  }
  function drawSample(){
    drawRole(sampleClip,true);
    buttons([['前の役',function(){playSample((sampleClip.index+11)%12);}],['もう一度',function(){playSample(sampleClip.index);}],['次の役',function(){playSample((sampleClip.index+1)%12);}],['一覧に戻る',back]],984,258,72);
  }
  function drawAlbum(){
    g.fillStyle='#0b0e1c';g.fillRect(0,0,W,H);
    inscription('花札絵巻',960,111,68);
    hairline(252,169,1416);crest(g,960,169,20,'#ffb790');
    text(g,(month+1)+' 月　　'+R.MONTH[month],960,230,42,'#ffdc93','center');
    for(var i=0;i<4;i++){
      var id=month*4+i,card=R.CARDS[id],x=336+416*i;
      V.card(g,id,x-171,309,1.475);
      text(g,card.name,x,851,36,'#fff4db','center');
      text(g,card.tag==='aka'?'赤短':card.tag==='ao'?'青短':V.TLABEL[card.t],x,901,29,'#d3ae81','center');
    }
    buttons([['前の月',function(){month=(month+11)%12;A.sfx('flip');}],['次の月',function(){month=(month+1)%12;A.sfx('flip');}],['一覧に戻る',back]],955,305,72);
  }

  function drawYaku() {
    V.panel(g, 60, 40, 1800, 1000);
    inscription('役の一覧',960,94,48);text(g,'役を選ぶと演出を再生',1790,96,29,'#efd699','right');
    YAKU.forEach(function (q, i) {
      var x = 110 + (i % 2) * 880, y = 150 + Math.floor(i / 2) * 124;
      var nav=hit(x-14,y-6,854,116,function(){playSample(i);},{nav:true,direct:true});
      V.panel(g,x-14,y-6,854,116,{r:9,inner:false,fill:nav===S.sel?'#552339':'#161528',line:nav===S.sel?'#ffc686':'#403044'});
      text(g, q[0], x, y + 34, 38, '#fff'); text(g, q[1], x, y + 82, 30, '#ffd24a');
      q[2].forEach(function (c, k) { V.card(g, c, x + 250 + k * 78, y, 0.31, { shadow: false, aid: true }); });
      if (q[3]) text(g, q[3], x + 250 + q[2].length * 78 + 14, y + 52, 23, '#d8c4a0','left',null,558-q[2].length*78);
    });
    text(g, '7 文以上で上がると 2 倍。相手がこいこいをしたあとに上がっても 2 倍。菊に盃は、カスにも数えます', W / 2, 912, 26, '#d8c4a0', 'center');
    buttons([['花札絵巻　48枚',function(){S.menu='album';S.sel=1;A.sfx('ok');}],['とじる',function(){S.menu='menu'; S.sel=1; A.sfx('back');}]],944,356,70);
  }
  function changeLevel(i,delta){
    A.volume(i,(A.volume(i)+delta)/100);S.sel=i;
    if(i===1)A.sfx('card');
  }
  function drawMix(){
    V.panel(g,415,208,1090,664);
    inscription('音量設定',960,288,52);hairline(545,344,830);
    ['音楽','効果音'].forEach(function(label,i){
      var y=420+i*124, level=A.volume(i);
      var n=hit(480,y-45,960,90,function(){changeLevel(i,0);},{nav:true,direct:true});
      text(g,label,495,y,38,S.sel===n?'#ffe0a5':'#cfc5ca');
      text(g,level+'%',1408,y,36,'#fff0cc','right');
      g.fillStyle='#4a384b';V.rr(g,750,y-10,428,20,8);g.fill();
      if(level){g.fillStyle=i?'#ffa189':'#7dd4ed';V.rr(g,750,y-10,4.28*level,20,8);g.fill();}
      crest(g,750+4.28*level,y,21,'#ffebac');
      [650,1204].forEach(function(x,j){
        V.btn(g,x,y-36,72,72,j?'＋':'－',S.sel===n,44);
        hit(x-4,y-43,80,86,function(){changeLevel(i,j?10:-10);},{direct:true});
      });
      for(var k=0;k<=10;k++)(function(v){
        hit(729+42.8*v,y-42,42.8,84,function(){changeLevel(i,v*10-A.volume(i));},{direct:true});
      })(k);
    });
    text(g,'左右キーまたは目盛りで調整　・　この端末に保存',960,643,28,'#e3cdaf','center');
    buttons([[muteOn?'消音を解除':'すべて消音',function(){setMute(!muteOn,true);A.sfx('ok');}],['もどる',back]],718,348,80);
  }
  function drawMenu() {
    if(S.menu==='mix'){g.fillStyle='rgba(6,4,14,.75)';g.fillRect(0,0,W,H);drawMix();return;}
    if(S.menu==='sample'){drawSample();return;}
    if(S.menu==='album'){drawAlbum();return;}
    if(S.menu==='replay'){drawReplay();return;}
    if(S.menu==='compare'){g.fillStyle='rgba(5,4,16,.76)';g.fillRect(0,0,W,H);drawCompare();return;}
    g.fillStyle = 'rgba(8,2,8,.62)'; g.fillRect(0, 0, W, H);
    if (S.menu === 'yaku') { drawYaku(); return; }
    if (S.menu === 'howto') { drawHowto(true); return; }
    V.panel(g, 660, 54, 600, 970);
    inscription('メニュー',960,126,48);
    crest(g,793,125,17,'#d78081'); crest(g,1127,125,17,'#8ec9dd');
    MENU.forEach(function(it,i){
      var y=180+i*92, n=hit(720,y,480,76,it[1],{nav:true,direct:true});
      var label=i===4?it[0]+(quick?'速い':'標準'):i===3?it[0]+(S.aid?'あり':'なし'):it[0];
      V.btn(g,720,y,480,76,i===5?'':label,n===S.sel,34);
      if(i===5){
        g.save();V.rr(g,724,y+4,472,68,7);g.clip();
        ['cut_kurenai','cut_aoi'].forEach(function(k,j){
          var im=V.img[k]; if(!V.ok(im))return;
          g.drawImage(im,j?740:260,138,480,195,724+236*j,y+4,236,94);
        });
        var veil=g.createLinearGradient(724,0,1196,0);
        veil.addColorStop(0,'rgba(69,13,32,.12)');veil.addColorStop(.32,'#371223');
        veil.addColorStop(.68,'#14122c');veil.addColorStop(1,'rgba(11,22,58,.12)');
        g.fillStyle=veil;g.fillRect(724,y+4,472,68);
        text(g,label,960,y+39,31,'#fff0d2','center','#140d25');g.restore();
      }
    });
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
    g.save();g.translate(1320,646);g.rotate(-.1);
    g.strokeStyle=RCOL[s.rank]||'#fff';g.lineWidth=4;
    [71,78].forEach(function(r){g.beginPath();g.arc(0,0,r,0,Math.PI*2);g.stroke();});
    inscription(s.rank,0,5,116,RCOL[s.rank]);g.restore();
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
    if(roleClip && S.scene==='play'){
      hits=[];navN=0;drawRole(roleClip,false);
      hit(0,0,W,H,skipRole,{direct:true});
    }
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
  
  try { cv.focus(); } catch (e) { }
  requestAnimationFrame(loop);
  V.load(function () { if (Q.cards === '1') { S.scene = 'cards'; S.aid = false; return; } try { begin(); } catch (e) { fail('begin', e); } });
})();
