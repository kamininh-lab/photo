// 第5章の外伝「月の裏側」: 進行。画面が無くても動く（検査は Node で行う）。
//   MB.mode: boot 読みこみ／title つづきから・はじめから／play 遊ぶ／talk 会話／read 記録を読む／scene 場面（mb_scene.js）／pause／over 二人とも倒れた／rank 結果／end おわり
//   MB.step() = 1/60 秒ぶん進める。R.input は、呼ぶ側（mb_main.js か検査）が先に読んでおく。
//   画面・音・物語の場面は、下の口に差しこむ: MB.playSong(名) 曲、MB.sfx(名) 音、MB.sceneStart(名, 終わったら) 場面、MB.tell(知らせ) 本体へ
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, MB = window.MB, clamp = R.clamp;
  MB.song = null; MB.says = []; MB.fight = null;
  function GX() { return R.GX; }

  MB.music = function (n) { if (MB.song === n) return; MB.song = n; if (MB.playSong) MB.playSong(n); };
  R.bgm = function (n) { if (n === 'gameover') MB.music('over'); };      // 本編のプログラムが鳴らす曲のうち、この面で使うのは「倒れた」だけ

  // ---- はじめ・つづき ----
  MB.begin = function (P) {
    var p, n, c; MB.P = P || MB.fresh(); P = MB.P;
    R.newGame(); p = G.pl; c = p.chars; n = P.lv - 1; G.helpT = 0; G.style = null; R.Ease.reset();
    p.lv = P.lv; p.exp = P.exp; p.potions = P.potions; p.crystals = P.crystals; c.kurenai.max += 10 * n; c.aoi.max += 8 * n; MB.stoneUp(MB.stones()); MB.sealBoost(MB.sealCount());
    ['kurenai', 'aoi'].forEach(function (k) { c[k].hp = c[k].max; });
    G.stg = { stage: 0, time: 0, combo: 0, dmg: P.dmg, hurts: 0, best: 0, retry: P.retry };
    G.respawn = { x: Math.max(0, MB.LAMPS.indexOf(P.at)) * 1000, y: 0, stage: 0 };
    MB.trans = null; MB.fight = null; MB.says = []; MB.sayNow = null; MB.fallT = 0; MB.mode = 'play';
  };
  MB.newGame = function () { MB.wipe(); MB.begin(null); MB.scene('open', function () { MB.enter('a1', 'lamp'); var p = G.pl; p.x = 11 * MB.T; MB.camSnap(); MB.lampsOff(); MB.once('land', function () { MB.talk('land'); }); }); };
  function ending() { if (MB.playSong) MB.playSong(null); MB.enter('e4', 'L'); MB.ending(); }      // 結末の途中で閉じたか、とどめのすぐあとに「やり直す」を選んだら、結末から
  MB.goOn = function (P) { MB.begin(P); if (MB.P.boss && !MB.P.done) ending(); else MB.enter(MB.P.at, 'lamp'); };
  MB.lampsOff = function () { MB.things.forEach(function (o) { if (o.lamp) o.lit = false; }); };
  MB.once = function (k, f) { if (!MB.P.told[k]) { MB.P.told[k] = 1; f(); } };
  MB.scene = function (name, done) { MB.mode = 'scene'; MB.sc = { name: name, t: 0, done: done }; if (MB.sceneStart) MB.sceneStart(name, MB.sc); else MB.sceneEnd(); };      // 画面が無いときは、すぐ終わる
  MB.sceneEnd = function () { var s = MB.sc; MB.sc = null; MB.mode = 'play'; if (s && s.done) s.done(); };

  MB.onEnter = function (id, at) {
    var d = MB.room.d, p = G.pl;
    if (d.bgm && !MB.fight) MB.music(d.bgm);
    var first = !MB.P.told['v_' + id]; MB.P.told['v_' + id] = 1;
    if (at !== 'lamp' || first) G.card = { t: 0, big: first, title: d.name, sub: d.annex?'旧聖堂区　／　'+MB.annexCount()+' 室発見':MB.LAYERS[d.layer].name + '　' + MB.LAYERS[d.layer].sub.split('　')[1] };
    if (id === 'b2' && MB.has('k')) MB.once('b2k', function () { MB.say('b2k'); });
    if (id === 'd2') MB.once('d2', function () { MB.say('d2'); });
    if (at === 'lamp') MB.things.forEach(function (o) { if (o.lamp) o.lit = true; });
    if (MB.roomEvent) MB.roomEvent(id, p);
  };

  // ---- 力・強敵 ----
  MB.gain = function (k, o) {
    var p = G.pl; G.flash = 0.6; MB.snd('power'); R.snd('levelup'); GX().fx({ type: 'ring', x: o.x, y: o.y - 30, life: 34, r: 90, col: '#7fd0ff' }); GX().burst(o.x, o.y - 30, 40, ['#7fd0ff', '#ffffff', '#c8b8ff'], 4, 50, -0.02);
    p.vx = 0; ['kurenai', 'aoi'].forEach(function (w) { var c = p.chars[w]; if (c.down) { c.down = false; c.hp = Math.round(c.max * 0.4); } });
    MB.powerCard = { k: k, t: 0 }; MB.save(); MB.talk('gain_' + k);
  };
  MB.eliteStart = function (type, x, y) {
    var e = MB.foe(type, x, y); e.elite = type; G.boss = e; G.shots = []; MB.save();
    var key = type === 'mochi' ? 'mochi' : 'zero'; MB.music('elite');
    if (MB.P.told[key]) { G.bossIntro = 70; return; } MB.P.told[key] = 1; MB.talk(key, function () { G.bossIntro = 90; });
  };
  MB.eliteEnd = function (e) {
    var type = e.elite, key = type === 'mochi' ? 'mochi_end' : 'zero_end';
    MB.P.elite[type] = 1; MB.fight = null; G.arena = null; G.shots = []; e.gone = true; if (G.boss === e) G.boss = null;
    GX().gainExp(140); for (var i = 0; i < 4; i++) GX().dropItem('crystal', e.x + R.rand(-26, 26), e.y - 30); GX().dropItem('potion', e.x, e.y - 40);
    MB.music(MB.room.d.bgm); MB.save(); MB.endTalk = { t: 60, key: key };
  };
  MB.onKill = function () { };

  // ---- 会話・無線・記録 ----
  MB.talk = function (key, done) { var L = MB.TALK[key]; MB.tk = { key: key, L: L, i: 0, t: 0, n: 0, done: done }; MB.mode = 'talk'; G.pl.vx = 0; G.pl.st = 'free'; if (MB.talkOpen) MB.talkOpen(MB.tk); line(); };
  function line() { var q = MB.tk, l = q.L[q.i]; q.t = 0; q.n = 0; if (l[3] && l[3].ev && MB.talkEv) MB.talkEv(l[3].ev, q); if (MB.talkLine) MB.talkLine(l, q); }
  MB.talkNext = function () { var q = MB.tk; if (++q.i >= q.L.length) return MB.talkOff(); line(); };
  MB.talkOff = function () { var q = MB.tk; MB.tk = null; MB.mode = 'play'; if (MB.talkClose) MB.talkClose(q); if (q.done) q.done(); };
  function talkStep() {
    var q = MB.tk, l = q.L[q.i], len = l[2].length;
    q.t++; q.n = Math.min(len, q.n + 0.7); if (MB.talkTick) MB.talkTick(q, l);
    if (I.hit.pause) { for (; q.i < q.L.length - 1;) { q.i++; var e = q.L[q.i][3]; if (e && e.ev && MB.talkEv) MB.talkEv(e.ev, q, true); } MB.talkOff(); return; }      // Esc = この会話を飛ばす（合図は、全部送っておく）
    if (I.hit.ok || I.hit.attack || I.hit.jump || (I.usePad && I.hit.jump)) { if (q.n < len) q.n = len; else if (q.t > 8) MB.talkNext(); }
    else if (!len && q.t > 70) MB.talkNext();
  }
  MB.say = function (key) { (MB.SAY[key] || []).forEach(function (l) { MB.says.push({ who: l[0], face: l[1], text: l[2], t: 0, T: 110 + l[2].length * 5 }); }); };
  function carded() { var c = G.card; return !!(c && c.big && c.t < 170); }      // 部屋の名前が出ているあいだ。指の画面の無線（上に出る）と、手に入れた力の札は、消えるのを待つ
  function sayStep() {
    if (!MB.sayNow && MB.says.length && !(I.touchOn && carded())) { MB.sayNow = MB.says.shift(); MB.snd(MB.sayNow.who === 'Y' ? 'talk' : 'radio'); }
    var q = MB.sayNow; if (q && ++q.t > q.T) MB.sayNow = null;
  }
  MB.read = function (id) { MB.mode = 'read'; MB.rd = { id: id, t: 0, first: !MB.P.got[id] }; MB.P.got[id] = 1; R.snd('select'); MB.save(); };
  function readStep() {
    var q = MB.rd; q.t++;
    if (q.t > 14 && (I.hit.ok || I.hit.attack || I.hit.jump || I.hit.up || I.hit.pause)) { MB.rd = null; MB.mode = 'play'; R.snd('select'); if (q.id === 'r7' && q.first) MB.talk('desk'); else if (q.first) GX().toast('帝国の記録　' + MB.recs() + '／8', '#ffe9a8'); }
  }

  // ---- 倒れた・やり直し ----
  MB.retry = function () {
    var p = G.pl, c = p.chars; if (!MB.apart()) MB.P.retry++; G.stg.retry = MB.P.retry; MB.fight = null; MB.trans = null; MB.mode = 'play'; G.state = 'play'; MB.endTalk = null;
    ['kurenai', 'aoi'].forEach(function (k) { c[k].down = false; c[k].downT = 0; c[k].hp = c[k].max; c[k].sp = Math.max(c[k].sp, 60); }); p.potions = Math.max(p.potions, 3); p.who = 'kurenai'; p.cross = Math.max(p.cross, 30);
    G.cutin = null; MB.song = null; if (MB.P.boss && !MB.P.done) ending(); else MB.enter(MB.P.at, 'lamp', { inv: 60 });
  };
  function overStep() { G.stateT++; if (G.stateT > 50 && (I.hit.ok || I.hit.attack || I.hit.jump)) { R.snd('start'); MB.retry(); } else if (G.stateT > 50 && I.hit.pause && MB.askTitle) MB.askTitle(); }

  // ---- 遊ぶ ----
  function playStep() {
    var p = G.pl, n;
    if (I.hit.pause && MB.pause) { MB.pause(); return; }
    if (MB.stepTrans()) return;
    if (MB.cut) { MB.cut(p); }      // 遊びの画面のままの、短い場面（操作は入れない）
    n = MB.near = MB.cut ? null : MB.findNear(p);
    if (n && !I.hit.special) { if (MB.upPad && MB.upPad()) { I.hit.up = true; I.hit.potion = false; } if (I.hit.up) { n.use(); I.hit.up = false; } I.down.up = false; }
    if (MB.mode !== 'play') return;
    if (MB.bossPre) MB.bossPre();
    R.updatePlay();
    if (MB.endTalk && --MB.endTalk.t <= 0 && !MB.trans && p.ground && p.st === 'free' && MB.mode === 'play') { n = MB.endTalk; MB.endTalk = null; MB.talk(n.key); }
    MB.bossStep(); if (G.bossCut && !G.cross && ++G.bossCut.t > 84) G.bossCut = null;      // 二人の技の字と絵が出ているあいだは、四角のカットイン・無線・力の札は待つ（mb_hud.js でも描かない）
    if (MB.endWait > 0 && --MB.endWait === 0) { MB.ending(); return; }
    if (!G.cross) { sayStep(); if (MB.powerCard && !carded() && ++MB.powerCard.t > 300) MB.powerCard = null; }
    if (G.state === 'gameover' && MB.mode === 'play') { MB.mode = 'over'; G.stateT = 0; MB.save(); }
  }
  MB.step = function () {
    var m = MB.mode; MB.t++;
    if (m === 'play') playStep();
    else if (m === 'talk') talkStep();
    else if (m === 'read') readStep();
    else if (m === 'over') overStep();
    else if (m === 'scene') { MB.sc.t++; if (MB.sceneStep) MB.sceneStep(MB.sc); }
    else if (MB.menuStep) MB.menuStep(m);
    R.Ease.frame();
  };
  // おわり: 評価を出して、本体へ知らせる
  MB.finish = function () { MB.P.done = 1; MB.P.boss = 1; MB.res = MB.grade(); MB.save(); MB.mode = 'rank'; MB.rankT = 0; MB.music('rank'); if (MB.tell) MB.tell('result', MB.res); };
})();
