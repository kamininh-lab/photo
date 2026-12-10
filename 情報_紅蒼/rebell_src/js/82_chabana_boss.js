// 第4章 第2話「茶花」のボス: 与論島の新キャラの子（金髪・ハイビスカスの髪飾り。名前はまだ決まっていないので、ゲームの中では「？？？」）。type 'hibi'。
//   2026-12-09 のユーザーの答え「新キャラの子と手合わせ（二人をよそ者とまちがえて挑んでくる。戦ったあと誤解がとける）」「出す（名前は「？？？」）」。
//   絵は 09_hibi_art.js（tools/make_hibi.py が、設定シートのドット絵と表情シートの顔から切り出す。切り出した絵の公開は、同じ日にユーザーが了承）。
//   主人公と同じ細かい層に、0.7 倍で描く（drawHi。背丈 約 32 ドット。紅・蒼と同じくらい）。道中で先に立っている姿（82_chabana.js の npc）も、ここで描く。
//
// 戦い方（素手の格闘術。技の名前「回転蹴り」「南の守り手・与論の風」「海風の旋舞」は設定シートから。動きと数字は私の解釈。どれも前ぶれの「！」を見てから対処できる）:
//   ・連打（パンチ 2 発 → 蹴り）/ とび蹴り（走りこんで蹴る。跳べばかわせる）/ 連撃（風の弧をまとった 3 連）
//   ・回転蹴り … まわりを両側ともなぎ払う。離れるか、跳んでかわす
//   ・与論の風 … 風の守りをまとう。正面も背中も、ほとんど通らない → 重い一撃・鎖で破る（GUARD BREAK）か、終わりぎわに左右へ走る突風を跳んでかわす
//   ・見切り … 殴られつづけると、転がって背後へ回り、蹴りで返す
//   ・本気（体力が半分以下）: 海風の旋舞 … 回りながら突っこんで、壁ではね返る。跳び越えてかわす。回り終わりに目を回す（大きなすき）
//   ・手合わせなので、とどめは刺さない: ひざをついて、会話（65_talk.js の chabana_end）で誤解がとける → そのまま浜に立っている
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand, sign = R.sign, PI = Math.PI;
  var D = window.REBELL_HIBI, SP = null, X = null, icons = null;
  var HP = 1000, STAGGER = 60, K = 0.58, RS = K / 0.7;      // K = 絵の倍率（2026-12-10「一回り小さく」で 0.7 → 0.58）。RS = 技の当たりの箱も、同じ割合で縮める
  var WIND = ['#37c8e6', '#a8f4ff', '#ffffff'];
  if (D) {
    var im0 = new Image();
    im0.onload = function () {
      var out = {}, k;
      for (k in D.frames) out[k] = D.frames[k].map(function (f) { var c = R.mk(f[2], f[3]); c.getContext('2d').drawImage(im0, f[0], f[1], f[2], f[3], 0, 0, f[2], f[3]); return { c: c, w: f[2], h: f[3], ox: f[4], oy: f[5], tint: {} }; });
      SP = out; if (R.SPR) R.SPR.hibi = out;
    };
    im0.src = D.img;
    icons = new Image(); icons.src = D.icons;
  }
  function F(g, i) { var a = SP[g]; return a[i < a.length ? i : a.length - 1]; }
  function seqF(seq, t) { var s = seq[0]; for (var i = 1; i < seq.length && t >= seq[i][0]; i++) s = seq[i]; return F(s[1], s[2]); }
  function rage(e) { return e.phase >= 2; }
  function go(e, st) { e.st = st; e.stT = 0; e.mv = null; e.mvName = ''; e.q = {}; }
  function faceTo(e, p) { e.face = p.x >= e.x ? 1 : -1; }
  function hbox(e, b) { var x0 = b[0] * RS, w = b[2] * RS; return { x: e.face > 0 ? e.x + x0 : e.x - x0 - w, y: e.y + b[1] * RS, w: w, h: b[3] * RS }; }
  function strike(e, b, dmg, big) { return R.overlap(hbox(e, b), X.box(G.pl)) && X.hurtPlayer(dmg, e.face, !!big); }
  function ghost(e, life) { if (e.fr) e.trail.push({ f: e.fr, x: e.x, y: e.y, face: e.face, t: 0, life: life || 12 }); }
  function breeze(e, n) { for (var i = 0; i < n; i++) X.part(e.x + rand(-12, 12), e.y - rand(0, 34), rand(-1.4, 1.4), rand(-1.2, -0.2), rand(12, 22), i % 2 ? WIND[1] : WIND[0], 2, 0, true); }
  function arena(e) { return G.arena || [e.x - 220, e.x + 220]; }
  function hint(key, str) { var H = G.hibiHint || (G.hibiHint = {}); if (H[key]) return; H[key] = 1; X.toast(str, '#c8f4ff'); }

  // ---- 飛び道具: 地をはう突風（跳び越える）----
  function gustUpd(s, p, pb) {
    var A = G.arena;
    if (A && (s.x < A[0] + 2 || s.x > A[1] - 2)) { s.dead = true; X.burst(s.x, s.y - 10, 8, WIND, 3, 14); return false; }
    if (s.t % 2 === 0) X.part(s.x - s.vx * 2 + rand(-3, 3), s.y - rand(2, s.h), -s.vx * 0.15, rand(-0.8, 0.2), 12, s.t % 4 ? WIND[1] : WIND[2], 2, 0, true);
    return R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
  }
  function gustDraw(g, s, cam) {
    var x = Math.round(s.x - cam), d = s.vx > 0 ? 1 : -1, k, a;
    g.save(); g.globalCompositeOperation = 'lighter';
    for (k = 0; k < 3; k++) {      // 渦（3 重の弧が回る）
      g.strokeStyle = WIND[k]; g.globalAlpha = [0.55, 0.8, 1][k]; g.lineWidth = 2 - k * 0.5;
      a = s.t * 0.5 * d + k * 2.1;
      g.beginPath(); g.arc(x, s.y - s.h / 2, s.h / 2 - k * 3, a, a + PI * 1.2); g.stroke();
    }
    g.globalAlpha = 0.6; g.fillStyle = WIND[1];
    for (k = 0; k < 4; k++) g.fillRect(Math.round(x - d * (10 + k * 6 + (s.t * 3 + k * 5) % 9)) - (d > 0 ? 8 : 0), Math.round(s.y - 4 - k * 5), 8, 1);
    g.restore();
  }
  function fireGust(e, v, dir) {
    var d = dir || e.face;
    X.shoot({ type: 'hbgust', x: e.x + d * 20, y: e.y, vx: d * v, vy: 0, life: 150, dmg: 10, w: 14, h: 22, big: true, upd: gustUpd, draw: gustDraw });
    R.snd('wave'); X.fx({ type: 'ring', x: e.x + d * 20, y: e.y - 14, life: 12, r: 22, col: WIND[1] });
  }

  // ---- 技の表（54_kcaptain.js と同じ書き方）----
  //   seq = コマの並び [[始まるフレーム, 組, 番号], …] / warn = この時刻まで「！」 / hits = [[始まり, 終わり, [x, y, w, h], ダメージ, 吹き飛ばすか], …]
  //   lunge = 踏み込み [[時刻, 速さ], …] / snd = 音 / rec = ここから先は殴るとひるむ / dur = 長さ / cd = 次に動くまでの間 [ふだん, 本気]
  var MV = {
    jab: {      // 連打: パンチ 2 発 → 蹴り
      seq: [[0, 'stance', 0], [10, 'punch', 0], [13, 'punch', 2], [19, 'punch', 1], [23, 'punch', 2], [30, 'kick', 0], [34, 'kick', 1], [44, 'kick', 2], [50, 'stance', 1]],
      warn: 12, hits: [[13, 17, [2, -30, 26, 18], 8, 0], [23, 27, [2, -30, 26, 18], 8, 0], [34, 40, [2, -30, 34, 24], 11, 1]],
      lunge: [[12, 2.2], [22, 2.2], [33, 3]], snd: [[12, 'whoosh'], [22, 'whoosh'], [33, 'slash_red1']], rec: 44, dur: 58, cd: [40, 24]
    },
    tobi: {      // とび蹴り: 低く構えてから、一直線に走りこんで蹴る（跳べばかわせる）
      seq: [[0, 'stance', 1], [20, 'dash', 0], [24, 'dash', 2], [30, 'kick', 0], [34, 'kick', 1], [46, 'land', 0], [54, 'stance', 0]],
      warn: 20, hits: [[26, 40, [2, -28, 34, 22], 13, 1]], snd: [[19, 'dash']], rec: 44, dur: 60, cd: [42, 26],
      upd: function (e, p, t) {
        if (t === 1) hint('tobi', 'とび蹴りだ！　構えたら、跳んでかわせ');
        if (t < 20) e.vx = -e.face * 0.4;
        else if (t <= 38) { e.vx = e.face * (rage(e) ? 7 : 6); if (t % 2 === 0) ghost(e, 9); }
      }
    },
    combo: {      // 連撃: 風の弧をまとった 3 連
      seq: [[0, 'combo', 0], [14, 'combo', 1], [22, 'combo', 2], [30, 'combo', 3], [42, 'stance', 0]],
      warn: 14, hits: [[14, 19, [0, -38, 40, 36], 9, 0], [22, 27, [0, -40, 46, 38], 9, 0], [30, 36, [0, -36, 44, 32], 12, 1]],
      lunge: [[13, 2.6], [21, 2.6], [29, 3.2]], snd: [[13, 'slash_red1'], [21, 'slash_red1'], [29, 'slash_red2']], rec: 46, dur: 60, cd: [40, 24]
    },
    spin: {      // 回転蹴り: まわりを両側ともなぎ払う
      seq: [[0, 'spin', 0], [24, 'spin', 1], [30, 'spin', 2], [40, 'spin', 3], [50, 'stance', 0]],
      warn: 24, hits: [[30, 39, [-42, -46, 84, 46], 14, 1]], snd: [[28, 'wave']], rec: 48, dur: 64, cd: [44, 26],
      upd: function (e, p, t) {
        if (t === 1) hint('spin', '回転蹴りだ！　まわりを全部なぎ払う ― 離れるか、高く跳べ');
        if (t === 30) { X.shake(4); X.fx({ type: 'ring', x: e.x, y: e.y - 16, life: 14, r: 46, col: WIND[1], flat: true }); breeze(e, 10); }
      }
    },
    senbu: {      // 海風の旋舞（本気のときだけ）: 回りながら突っこみ、壁ではね返る。回り終わりに目を回す
      seq: [[0, 'senbu', 0]], warn: 26, dur: 150, cd: [30, 30], fric: 1,
      upd: function (e, p, t, A) {
        var q = e.q;
        if (t === 1) hint('senbu', '海風の旋舞だ！　跳び越えてかわせ ― 回り終わりが、すきだ');
        if (t < 26) { e.vx = 0; e.fr = F('senbu', (t >> 3) % 3); if (t % 3 === 0) breeze(e, 2); return; }
        if (t === 26) { q.dir = e.face; R.snd('wave'); }
        if (t < 104) {
          e.vx = q.dir * 3.9; e.face = q.dir;
          e.fr = (t >> 2) % 2 ? F('senbu', 3 + ((t >> 3) % 3)) : F('senbu2', (t >> 3) % 4);
          if (e.x <= A[0] + 16 && q.dir < 0) { q.dir = 1; X.shake(3); R.snd('land'); }
          else if (e.x >= A[1] - 16 && q.dir > 0) { q.dir = -1; X.shake(3); R.snd('land'); }
          if (t % 3 === 0) breeze(e, 2); if (t % 14 === 0) R.snd('whoosh');
          if (R.overlap({ x: e.x - 26 * RS, y: e.y - 40 * RS, w: 52 * RS, h: 40 * RS }, X.box(p))) X.hurtPlayer(12, q.dir, true);
          return;
        }
        e.vx *= 0.8; e.fr = F('hurt', 2); q.dizzy = true;      // 目を回す
        if (t === 104) { X.text(e.x, e.y - 48, 'め、目が……', '#ffe9a8'); R.snd('land'); }
        if (t >= 150) finish(e);
      }
    }
  };
  function start(e, name) { go(e, 'move'); e.mv = MV[name]; e.mvName = name; faceTo(e, G.pl); }
  function finish(e) { var m = e.mv; e.last = e.mvName; go(e, 'idle'); e.cd = Math.round(m.cd[rage(e) ? 1 : 0] * rand(0.8, 1.25)); }

  // ---- 与論の風（風の守り）----
  function startGuard(e) {
    go(e, 'guard'); faceTo(e, G.pl); e.vx *= 0.3;
    hint('guard', '「与論の風」だ！　風の守りは、ほとんど通らない ― 重い一撃で破るか、終わりぎわの突風を跳んでかわせ');
    e.gDur = rage(e) ? 84 : 96; e.gp = rage(e) ? 80 : 64; e.gTxt = 0; e.gCd = 420; R.snd('guard');
  }
  function stGuard(e, p, dx, ad, t) {
    e.vx *= 0.7; e.fr = t < 8 ? F('guard', 0) : t < 14 ? F('guard', 1) : t < 20 ? F('guard', 2) : F('guard', 3 + ((t >> 3) % 2));
    if (e.gTxt > 0) e.gTxt--;
    if (t % 4 === 0) breeze(e, 1);
    e.warn = t >= e.gDur - 22;      // 終わりぎわ: 突風の前ぶれ
    if (t >= e.gDur) { fireGust(e, 3.8, 1); fireGust(e, 3.8, -1); X.shake(3); go(e, 'idle'); e.cd = 26; }
  }
  function breakGuard(e) {
    go(e, 'stagger'); e.vx = -e.face * 2.2; e.gHits = 0;
    X.text(e.x, e.y - 52, 'GUARD BREAK!', '#ffe04a', true); X.shake(6); G.hitstop = Math.max(G.hitstop, 7);
    X.burst(e.x, e.y - 20, 16, WIND.concat(['#ffe04a']), 4.5, 26, 0.1); R.snd('hit_heavy');
  }
  function onHit(e, dmg, dir, kb, opt) {
    if (e.st === 'intro' || e.st === 'die' || e.st === 'roar' || e.st === 'dodge') return false;
    if (e.st === 'stagger') return { mul: 1.2 };
    if (e.st === 'move' && e.q && e.q.dizzy) return { mul: 1.3 };
    if (e.st !== 'guard' || e.stT < 14) return null;
    if (opt.chain) { breakGuard(e); return { mul: 1 }; }
    e.gp -= dmg * (opt.heavy ? 1.7 : 1);
    if (e.gp <= 0) { breakGuard(e); return { mul: 1 }; }
    if (!(e.gTxt > 0)) { X.text(e.x, e.y - 50, 'GUARD', '#a8f4ff'); e.gTxt = 26; }
    return { mul: 0.1, guard: true };
  }
  function afterHit(e, d, dir, kb, opt) {
    e.gHits += opt.heavy ? 2 : 1; e.gT = 100;
    if (e.hp <= 0) return;
    if (e.phase === 1 && e.hp <= e.max * 0.5) e.pending = true;
    if (e.st === 'stagger') { e.vx = dir * Math.min(1.6, kb * 0.3); return; }
    var soft = e.st === 'idle' || e.st === 'hurt' || (e.st === 'move' && ((e.mv.rec && e.stT >= e.mv.rec) || e.q.dizzy));
    if (!soft || !opt.heavy || (e.q && e.q.dizzy)) return;      // 技の最中と、軽い攻撃では、ひるまない
    go(e, 'hurt'); e.vx = dir * Math.min(2.4, kb * 0.45);
  }
  function stHurt(e, p, dx, ad, t) {
    e.vx *= 0.82; e.fr = F('hurt', t < 6 ? 0 : 1);
    if (t >= 4 && e.gHits >= (rage(e) ? 3 : 4) && !e.pending) { startDodge(e, p); return; }
    if (t >= 14) { go(e, 'idle'); e.cd = Math.min(e.cd, 16); }
  }
  function stStagger(e, p, dx, ad, t) {
    e.vx *= 0.86; e.fr = F('hurt', t < STAGGER - 14 ? 2 : 1);
    if (t >= STAGGER) { e.gHits = 0; go(e, 'idle'); e.cd = 8; }
  }
  // 見切り: 転がって、相手の背後へ回る → 蹴りで返す
  function startDodge(e, p) {
    var A = arena(e), d = p.x >= e.x ? 1 : -1;
    if ((d > 0 && p.x + 50 > A[1] - 14) || (d < 0 && p.x - 50 < A[0] + 14)) d = -d;      // 壁ぎわなら、反対へ
    go(e, 'dodge'); e.q.dir = d; e.gHits = 0; e.gT = 0; e.invul = 22; R.snd('dash');
    hint('dodge', '見切られた！　背後へ回りこんでくる');
  }
  function stDodge(e, p, dx, ad, t) {
    e.fr = F('dodge', t < 6 ? 0 : t < 16 ? 1 : 2); e.face = e.q.dir;
    if (t < 18) { e.vx = e.q.dir * 5.2; if (t % 2 === 0) ghost(e, 8); } else e.vx *= 0.6;
    if (t >= 24) { faceTo(e, p); start(e, Math.abs(p.x - e.x) < 46 ? 'jab' : 'tobi'); }
  }

  // ---- 登場・本気・退場 ----
  function enter(e, b) {
    X = R.GX; e.bdef = b;
    G.bossIntro = 0; R.bgm(null); e.st = 'intro'; e.stT = 0; e.invul = 9999; e.face = -1;
  }
  function stIntro(e, p, dx, ad, t) {
    e.invul = 2; faceTo(e, p);
    var A = arena(e), tx = Math.max(p.x + 86, Math.min(A[1] - 60, G.cam.x + R.W - 90));
    if (!e.q.met) {
      if (e.x > tx + 3 && t < 200) { e.vx = -2.6; e.fr = F('run', (e.animT >> 2) % 4); return; }      // 岬の先から、走ってくる
      e.vx = 0; e.fr = F('stance', 0); e.q.met = true; X.dust(e.x, e.y, 5);
      if (!G.hibiMet && R.TALKS && R.TALKS.chabana_boss) { G.hibiMet = true; R.beginTalk('chabana_boss', { vs: e }); return; }
    }
    e.vx = 0;
    if (!e.q.go) { e.q.go = t; G.bossIntro = 110; R.bgm('boss'); R.snd('explosion'); X.shake(5); breeze(e, 14); }
    e.fr = F('taunt', ((t - e.q.go) >> 4) % 2);
    if (t - e.q.go >= 70) { go(e, 'idle'); e.cd = 30; e.invul = 0; }
  }
  function stRoar(e, p, dx, ad, t) {      // 本気: 海風をまとう
    e.vx = 0; e.invul = 2; e.fr = t < 40 ? F('senbu', (t >> 3) % 3) : F('taunt', (t >> 3) % 2);
    if (t === 1) { e.phase = 2; R.snd('roar'); G.flash = Math.max(G.flash, 0.35); X.toast('島の風が、あの子に集まっていく……！', '#a8f4ff'); }
    if (t % 4 === 0) { X.shake(2); breeze(e, 3); }
    if (t === 30) { X.fx({ type: 'ring', x: e.x, y: e.y - 18, life: 20, r: 90, col: WIND[1] }); if (ad < 80) { p.vx = sign(p.x - e.x) * 5; p.vy = Math.min(p.vy, -2.4); } }
    if (t >= 66) { go(e, 'idle'); e.cd = 14; start(e, 'senbu'); }
  }
  function onKill(e, dir) {
    e.dead = false; e.dying = true; e.hp = 0; G.kills++;
    go(e, 'die'); e.vx = (dir || -e.face) * 2.4; e.vy = -2.2; e.invul = 0; e.trail = []; e.warn = false;
    G.shots = []; R.bgm(null); R.snd('hit_heavy'); X.gainExp(e.exp);
    G.hitstop = Math.max(G.hitstop, 14); G.flash = Math.max(G.flash, 0.5); X.shake(8);
  }
  // 退場はしない: ひざをつく → 会話（chabana_end）→ 立ち上がって、そのまま浜にいる → ステージクリア
  function stDie(e, p, dx, ad, t) {
    e.vx *= 0.9;
    if (!e.q.talked) {
      e.fr = t < 20 ? F('hurt', 1) : F('hurt', 2);
      if (t === 60) {
        e.x = clamp(e.x, G.cam.x + 60, G.cam.x + R.W - 50); if (Math.abs(e.x - p.x) < 56) e.x = p.x + (e.x - p.x < 0 && p.x - 56 > G.cam.x + 40 ? -56 : 56); faceTo(e, p); G.shots = [];
        e.q.talked = true;
        if (R.TALKS && R.TALKS.chabana_end) R.beginTalk('chabana_end', { vs: e, onEnd: function () { e.q.leaveT = 0; } }); else e.q.leaveT = 0;
      }
      return;
    }
    if (e.q.leaveT == null) { e.fr = F('hurt', 2); return; }
    var u = ++e.q.leaveT;
    faceTo(e, p); e.fr = F('victory', u < 24 ? 0 : 1);
    if (u === 1) R.snd('levelup');
    if (u >= 40) {
      if (R.Chabana) R.Chabana.st().friend = { x: e.x, y: e.y, face: e.face };      // このあとは、浜に立っている姿（82_chabana.js の npc）
      e.dead = true; e.gone = true; e.dying = false; if (G.boss === e) G.boss = null;
      for (var k = 0; k < 4; k++) X.dropItem('crystal', p.x + rand(10, 60), p.y - 30);
      G.bossDefeated = true; G.stateT = 0;      // 50_game.js の updBossTrigger が、少し間をおいてクリアにする
    }
  }
  function stIdle(e, p, dx, ad, t) {
    faceTo(e, p);
    var sp = rage(e) ? 1.3 : 1;
    if (ad > 110) { e.vx = e.face * 1.7 * sp; e.fr = F('run', (e.animT >> 2) % 4); }
    else if (ad < 30) { e.vx = -e.face * 1.0 * sp; e.fr = F('walk', 3 - ((e.animT >> 3) % 4)); }
    else { e.vx *= 0.7; e.fr = F('stance', (e.animT >> 4) % 2); }
    if (e.gHits >= (rage(e) ? 3 : 4)) { startDodge(e, p); return; }
    if (e.cd > 0) { e.cd--; return; }
    choose(e, p, ad);
  }
  function choose(e, p, ad) {
    var r = rage(e), w = [], tot = 0, k, i, gd = e.gCd > 0 ? 0 : 1;
    function add(name, wt) { if (wt > 0) { if (name === e.last) wt *= 0.3; w.push([name, wt]); tot += wt; } }
    if (ad < 52) { add('jab', 4); add('combo', 3); add('spin', 2.5); add('guard', gd * 1.2); }
    else if (ad < 140) { add('tobi', 3.5); add('combo', 1.5); add('spin', 1.2); add('guard', gd * 1.4); add('senbu', r ? 2.6 : 0); }
    else { add('tobi', 3.5); add('guard', gd * 1.6); add('senbu', r ? 3 : 0); }
    k = Math.random() * tot;
    for (i = 0; i < w.length; i++) { k -= w[i][1]; if (k <= 0) break; }
    k = w[Math.min(i, w.length - 1)][0];
    if (k === 'guard') { e.last = 'guard'; startGuard(e); } else start(e, k);
  }
  function stMove(e, p, dx, ad, t, A) {
    var m = e.mv, i, h;
    if (m.seq) e.fr = seqF(m.seq, t);
    e.warn = t <= m.warn;
    e.vx *= (m.fric != null ? m.fric : 0.8);
    if (m.lunge) for (i = 0; i < m.lunge.length; i++) if (t === m.lunge[i][0]) e.vx = e.face * m.lunge[i][1];
    if (m.snd) for (i = 0; i < m.snd.length; i++) if (t === m.snd[i][0]) R.snd(m.snd[i][1]);
    if (m.upd && m.upd(e, p, t, A, dx, ad) === true) return;
    if (e.mv !== m) return;
    if (m.hits) for (i = 0; i < m.hits.length; i++) { h = m.hits[i]; if (t >= h[0] && t <= h[1]) strike(e, h[2], h[3], h[4]); }
    if (m.dur && t >= m.dur) finish(e);
  }
  var ST = { intro: stIntro, idle: stIdle, move: stMove, guard: stGuard, hurt: stHurt, stagger: stStagger, roar: stRoar, dodge: stDodge, die: stDie };

  function update(e) {
    if (!X) X = R.GX;
    var p = G.pl, A = arena(e), i;
    e.stT++; e.animT++;
    if (e.invul > 0) e.invul--;
    if (e.gCd > 0) e.gCd--;
    if (e.gT > 0 && --e.gT === 0) e.gHits = 0;
    e.warn = false;
    for (i = 0; i < e.trail.length; i++) e.trail[i].t++;
    if (e.trail.length) e.trail = e.trail.filter(function (q) { return q.t < q.life; });
    if (rage(e) && e.st !== 'die' && e.animT % 6 === 0) breeze(e, 1);
    if (e.pending && (e.st === 'idle' || e.st === 'hurt')) { e.pending = false; go(e, 'roar'); }
    if (G.state === 'talk') { e.vx = 0; if (e.st === 'intro') e.fr = F('stance', 0); }
    else ST[e.st](e, p, p.x - e.x, Math.abs(p.x - e.x), e.stT, A);
    if (e.gone) return;
    e.vy = Math.min(9, e.vy + 0.45); X.moveBody(e);
    e.x = clamp(e.x, A[0] + 12, A[1] - 12);
    if (e.y > GY + 40) { e.y = GY; e.vy = 0; }
  }
  function icon(e) { return e.st === 'die' ? 3 : e.st === 'stagger' || e.st === 'hurt' || (e.q && e.q.dizzy) ? 4 : e.st === 'guard' ? 2 : rage(e) ? 1 : 0; }
  // 会話のあいだの立ち姿（65_talk.js から）
  function talkPose(e, speaking, T) {
    var tk = G.talk;
    if (e.st === 'die') { e.fr = tk && tk.i < 3 ? F('hurt', 2) : speaking ? F('taunt', (T >> 4) % 2) : F('idle', (T >> 4) % 3); return; }
    e.fr = speaking ? F('taunt', (T >> 4) % 2) : F('stance', (T >> 4) % 2);
  }
  function init(e) {
    if (!SP) return false;
    e.w = 12; e.h = 25; e.hp = e.max = HP; e.exp = 220; e.armor = true;
    e.phase = 1; e.st = 'intro'; e.stT = 0; e.cd = 60; e.q = {}; e.mv = null; e.mvName = ''; e.last = '';
    e.gHits = 0; e.gT = 0; e.gp = 0; e.gCd = 200; e.trail = []; e.fr = null; e.warn = false; e.pending = false; e.animT = 0;
    e.onHit = onHit; e.afterHit = afterHit; e.onKill = onKill; e.upd = update;
    e.draw = function () { };      // 敵の層には描かない（主人公と同じ細かい層に、drawHi で描く）
    e.talkWho = 'hibi'; e.talkPose = talkPose; e.iconOf = icon; e.iconImg = 'hibiIcons'; e.iconData = D;
    if (R.IMG && icons) R.IMG.hibiIcons = icons;
    return true;
  }

  // ---- 絵（細かい層。g は 1 ドット = S ピクセルに変換済み）----
  function put(g, c, x, y, face, f) { g.save(); g.translate(Math.round(x * 4) / 4, Math.round(y)); g.scale(face * K, K); g.drawImage(c, -f.ox, -f.oy); g.restore(); }
  function shadow(g, x, y) { g.save(); g.globalAlpha = 0.22; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(x, y, 9, 1.8, 0, 0, PI * 2); g.fill(); g.restore(); }
  function drawNpc(g, cam) {      // 道中で先に立っている姿・戦いのあと浜に立っている姿
    var n = R.Chabana && G.S && G.S.id === 'chabana' ? R.Chabana.npc() : null, f;
    if (!n || !SP) return;
    if (n.st === 'run') f = n.t < 8 ? F('jump', 0) : F('run', (n.t >> 2) % 4);
    else if (n.st === 'speak') f = F('taunt', (n.t >> 4) % 2);
    else if (n.st === 'friend') f = G.state === 'clear' ? F('victory', (n.t >> 4) % 2) : F('idle', (n.t >> 4) % 3);
    else f = F('idle', (n.t >> 4) % 3);
    if (n.st !== 'run') shadow(g, n.x - cam, n.y);
    put(g, f.c, n.x - cam, n.y, n.face, f);
    if (n.st === 'wait' && G.state === 'play' && (G.t >> 4) % 2) { g.fillStyle = '#ffffff'; g.fillRect(n.x - cam - 0.5, n.y - 41, 1.5, 4); g.fillRect(n.x - cam - 0.5, n.y - 35.5, 1.5, 1.5); }      // 「！」
  }
  function drawHi(g, cam) {
    drawNpc(g, cam);
    var e = G.boss;
    if (!SP || !e || e.type !== 'hibi' || e.gone) return;
    var f = e.fr || F('stance', 0), x = e.x - cam, y = e.y, i, tr;
    for (i = 0; i < e.trail.length; i++) { tr = e.trail[i]; g.globalAlpha = 0.4 * (1 - tr.t / tr.life); put(g, R.tinted(tr.f, '#5fd8ff'), tr.x - cam, tr.y, tr.face, tr.f); }
    g.globalAlpha = 1;
    if (e.ground) shadow(g, x, y);
    if (G.state === 'gameover' && e.st !== 'die') f = F('victory', (G.t >> 4) % 2);
    put(g, e.flash > 0 && (e.flash >> 1) % 2 === 0 ? R.tinted(f, '#ffffff') : f.c, x, y, e.face, f);
    if (rage(e) && e.st !== 'die') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.14 + 0.06 * Math.sin(G.t * 0.22); put(g, R.tinted(f, '#5fd8ff'), x, y, e.face, f); g.restore(); }
    if (e.st === 'stagger' || (e.st === 'move' && e.q && e.q.dizzy)) {
      for (i = 0; i < 3; i++) { var a = G.t * 0.16 + i * 2.09; g.fillStyle = i % 2 ? '#ffe04a' : '#ffffff'; g.fillRect(Math.round(x + Math.cos(a) * 8), Math.round(y - 28 + Math.sin(a) * 2), 1.5, 1.5); }
    }
    if (e.warn && (G.t >> 2) % 2) {
      var hy = Math.round(y - e.h - 14);
      g.fillStyle = '#ff3048'; g.fillRect(x - 1, hy, 2.5, 6); g.fillRect(x - 1, hy + 7.5, 2.5, 2.5); g.fillStyle = '#ffd0d6'; g.fillRect(x - 0.3, hy + 1, 1, 4);
    }
  }

  R.Hibi = { init: init, enter: enter, drawHi: drawHi, MV: MV, ok: function () { return !!SP; } };
})();
