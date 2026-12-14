// 外伝「黒き騎士の離反」のボス: 追っ手の隊長（帝国騎士）。開聞岳の山頂で紅と蒼を見逃した騎士の、昔の姿（2026-12-02 の答え「追っ手の隊長として戦う」）。
// 絵は帝国騎士のスプライトシートのコマ（09_kknight_art.js。R.SPR.kcap = シートの色のまま。20_chars.js が読み込む）。
//   2026-12-14: ユーザーが描き直した 96 コマ（make_kknight.py の CELLS）に。組の名前と番号は前のまま。盾打ち（MV.bash）は、シートの「盾打ち」のコマに替えた。
//   コマはシートの 1 ドットを 2 倍にして並べてあるので、0.5 倍で描く（シートの 1 ドット = ゲームの 1 ドット）。
//
// 戦い方（どれも、前ぶれの「！」を見てから対処できる。技の名前と中身は私の解釈）:
//   ・ひるまない … 軽い攻撃では体勢を崩さない。殴られた数を数えていて、たまると盾の構え（ガード）に入る
//   ・ガード … 正面からの攻撃はほとんど通らない → 重い一撃・鎖鎌で割る（GUARD BREAK）か、背後へ回る（背中は 1.5 倍）
//   ・技 … 三連斬り / 振り下ろし（地面に衝撃）/ 突進突き（跳べばかわせる）/ 闇の斬撃波（地をはう三日月）/ 回転斬り（足もと。跳べばかわせる）
//          本気（体力が半分以下）: 闇をまとう。斬撃波が 2 連発になり、跳びかかり（着地で両側へ衝撃波）が加わる
//   ・とどめを刺されると、ひざをつき、会話（65_talk.js の gaiden_end）のあと、風のように消える
//
// 追っ手の騎士（type 'ksol'。2026-12-03 の作りこみ「追っ手の騎士」= ユーザーの答え）: 騎士団の兵。隊長と同じ絵を、青みがかった鋼の色にして使う。
//   隊長の動きを軽くしたもの（e.sol）: 体力は少なく、技は 三連斬り・振り下ろし・突進突き だけ。本気にはならない。近づくまでは立って見張っている。
//   盾の構え（ガード）は隊長と同じ → 重い一撃で割るか、背後へ回る。倒すと、ひざをついて気を失う（黒瀬は、仲間だった騎士の命までは取らない。私の解釈）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand, sign = R.sign, PI = Math.PI;
  var X = null;          // 50_game.js が貸してくれる部品（R.GX）
  var HP = 1400, STAGGER = 66, K = 0.5;
  var PUR = ['#7a2be0', '#c98bff', '#ffffff'];
  function SP() { return R.SPR.kcap; }
  function F(g, i) { var a = SP()[g]; return a[i < a.length ? i : a.length - 1]; }
  function seqF(seq, t) { var s = seq[0]; for (var i = 1; i < seq.length && t >= seq[i][0]; i++) s = seq[i]; return F(s[1], s[2]); }
  function rage(e) { return e.phase >= 2; }
  function go(e, st) { e.st = st; e.stT = 0; e.mv = null; e.mvName = ''; e.q = {}; }
  function faceTo(e, p) { e.face = p.x >= e.x ? 1 : -1; }
  function hbox(e, b) { var k = (e.K || K) / K; return { x: e.face > 0 ? e.x + b[0] * k : e.x - (b[0] + b[2]) * k, y: e.y + b[1] * k, w: b[2] * k, h: b[3] * k }; }      // 重装の騎士（e.K）は、大きいぶん当たりも広い
  function strike(e, b, dmg, big) { return R.overlap(hbox(e, b), X.box(G.pl)) && X.hurtPlayer(e.sol ? Math.max(4, Math.round(dmg * (e.dmgMul || 0.6))) : dmg, e.face, !!big); }
  function ghost(e, life) { if (e.fr) e.trail.push({ f: e.fr, x: e.x, y: e.y, face: e.face, t: 0, life: life || 12 }); }
  function aura(e, n) { for (var i = 0; i < n; i++) X.part(e.x + rand(-10, 10), e.y - rand(0, 40), rand(-0.3, 0.3), rand(-1.6, -0.5), rand(12, 22), i % 2 ? PUR[1] : PUR[0], 2, 0, true); }
  function arena(e) { return G.arena || [e.x - 220, e.x + 220]; }
  function hint(key, str) { var H = G.kcapHint || (G.kcapHint = {}); if (H[key]) return; H[key] = 1; X.toast(str, '#e6ccff'); }

  // ---- 飛び道具: 地をはう闇の三日月（52_karate.js の衝撃波と同じ形）----
  function waveUpd(s, p, pb) {
    var A = G.arena;
    if (!(X.edgeOK ? X.edgeOK(s.x, s.y) : X.groundAt(s.x)) || (A && (s.x < A[0] + 2 || s.x > A[1] - 2))) { s.dead = true; X.burst(s.x, s.y - 14, 8, PUR, 3, 14); return false; }
    if (s.t % 2 === 0) X.part(s.x - s.vx * 2 + rand(-3, 3), s.y - rand(2, s.h), -s.vx * 0.15, rand(-0.6, 0.2), 12, s.t % 4 ? PUR[1] : PUR[2], 2, 0, true);
    return R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
  }
  function waveDraw(g, s, cam) {
    var x = Math.round(s.x - cam), d = s.vx > 0 ? 1 : -1, k, yy, v, w, bx, grow = Math.min(1, s.t / 5);
    g.save(); g.globalCompositeOperation = 'lighter';
    for (k = 0; k < 3; k++) {
      g.fillStyle = PUR[k]; g.globalAlpha = [0.6, 0.85, 1][k];
      for (yy = 0; yy < s.h * grow; yy += 2) {
        v = Math.sin(PI * (yy + 1) / (s.h * grow));
        bx = x + d * (v * 12 - 5); w = Math.max(1, Math.round(v * [12, 8, 4][k]));
        g.fillRect(d > 0 ? Math.round(bx - w) : Math.round(bx), Math.round(s.y - yy - 2), w, 2);
      }
    }
    g.globalAlpha = 0.6; g.fillStyle = PUR[1];
    for (k = 0; k < 4; k++) g.fillRect(Math.round(x - d * (12 + k * 6 + (s.t * 3 + k * 5) % 9)) - (d > 0 ? 8 : 0), Math.round(s.y - 6 - k * 7), 8, 1);
    g.restore();
  }
  function fireWave(e, v, dir) {
    var d = dir || e.face;
    X.shoot({ type: 'kcwave', x: e.x + d * 24, y: e.y, vx: d * v, vy: 0, life: 140, dmg: 12, w: 12, h: 30, big: true, upd: waveUpd, draw: waveDraw });
    R.snd('wave'); X.shake(2.5);
    X.fx({ type: 'ring', x: e.x + d * 24, y: e.y - 18, life: 12, r: 24, col: PUR[1] });
  }
  function quake(e, n) {      // 振り下ろし・跳びかかりの着地: 地面が割れて、紫の光が噴く
    X.shake(n); R.snd('hit_heavy');
    X.fx({ type: 'ring', x: e.x + e.face * 18, y: e.y - 2, life: 16, r: 34, col: PUR[1], flat: true });
    X.burst(e.x + e.face * 18, e.y - 4, 14, PUR.concat(['#ffd0ff']), 3.6, 22, 0.12); X.dust(e.x + e.face * 18, e.y, 8);
  }

  // ---- 技の表（52_karate.js と同じ書き方）----
  //   seq = コマの並び [[始まるフレーム, 組, 番号], …] / warn = この時刻まで「！」 / hits = [[始まり, 終わり, [x, y, w, h], ダメージ, 吹き飛ばすか], …]
  //   lunge = 踏み込み [[時刻, 速さ], …] / snd = 音 / rec = ここから先は殴るとひるむ / dur = 長さ / cd = 次に動くまでの間 [ふだん, 本気]
  var MV = {
    slash3: {      // 三連斬り
      seq: [[0, 'stance', 0], [12, 'atk', 0], [17, 'atk', 1], [21, 'atk', 2], [30, 'combo', 0], [36, 'combo', 1], [44, 'combo', 2], [50, 'combo', 3], [62, 'stance', 0]],
      warn: 12, hits: [[17, 22, [2, -34, 40, 26], 10, 0], [36, 41, [2, -36, 44, 28], 10, 0], [44, 50, [0, -44, 52, 42], 13, 1]],
      lunge: [[16, 2.4], [35, 2.6], [43, 3.2]], snd: [[15, 'slash_red1'], [34, 'slash_red1'], [42, 'slash_red2']], rec: 54, dur: 72, cd: [38, 22]
    },
    heavy: {      // 振り下ろし: 大きく振りかぶって、地面ごと叩き割る
      seq: [[0, 'moon', 0], [24, 'moon', 1], [30, 'moon', 2], [48, 'stance', 0]], warn: 24, hits: [[24, 30, [-4, -54, 60, 54], 16, 1]],
      lunge: [[23, 3.4]], snd: [[22, 'slash_red2']], rec: 36, dur: 58, cd: [44, 26],
      upd: function (e, p, t) { if (t === 27) { quake(e, 6); if (rage(e)) { fireWave(e, 3.6, 1); fireWave(e, 3.6, -1); } } }
    },
    thrust: {      // 突進突き: 低く構えてから、一直線に突っ込む（跳べばかわせる）
      seq: [[0, 'thrust', 0], [26, 'thrust', 1], [46, 'stance', 0]], warn: 26, hits: [[26, 42, [4, -30, 46, 22], 14, 1]], snd: [[24, 'dash']], rec: 44, dur: 58, cd: [40, 24],
      upd: function (e, p, t) {
        if (t < 26) { e.vx = -e.face * 0.4; if (t % 3 === 0) X.part(e.x - e.face * 6, e.y - rand(4, 20), -e.face * 0.6, -0.3, 12, PUR[1], 2, 0, true); }
        else if (t <= 40) { e.vx = e.face * (e.sol ? 5.2 : rage(e) ? 8 : 7); if (t % 2 === 0) ghost(e, 10); }
      }
    },
    wave: {      // 闇の斬撃波: 剣をふるって、地をはう三日月を飛ばす（本気のときは 2 発）
      seq: [[0, 'wave', 0], [18, 'wave', 1], [24, 'wave', 2], [34, 'wave', 1], [40, 'wave', 2], [52, 'stance', 0]], warn: 18, dur: 60, cd: [44, 26], rec: 46,
      upd: function (e, p, t) { if (t === 20) fireWave(e, 4.2); if (t === 36 && rage(e)) fireWave(e, 5.2); if (t === 1) hint('wave', '闇の斬撃波だ！　跳び越えるか、ダッシュですり抜けろ'); }
    },
    sweep: {      // 回転斬り: 足もとを薙ぎ払いながら進む（跳べばかわせる）
      seq: [[0, 'senpu', 0], [16, 'senpu', 1], [20, 'senpu', 2], [24, 'senpu', 3], [28, 'senpu', 1], [32, 'senpu', 2], [36, 'senpu', 3], [44, 'stance', 0]],
      warn: 16, hits: [[16, 38, [-28, -16, 58, 16], 11, 0]], snd: [[15, 'slash_red1'], [27, 'slash_red1']], rec: 40, dur: 56, cd: [38, 22],
      upd: function (e, p, t) { if (t >= 16 && t <= 38) { e.vx = e.face * 1.8; if (t % 4 === 0) X.dust(e.x, e.y, 2); } }
    },
    leap: {      // 跳びかかり（本気のときだけ）: 高く跳んで、相手の上から叩きつける。着地で両側へ衝撃波
      seq: [[0, 'leap', 0]], warn: 14, dur: 120, cd: [40, 28], fric: 1,
      upd: function (e, p, t, A) {
        var q = e.q;
        if (t < 14) { e.vx = 0; e.fr = F('leap', 0); return; }
        if (t === 14) { e.vy = -8.2; e.vx = clamp((p.x - e.x) / 34, -4.2, 4.2); R.snd('jump'); q.air = true; }
        if (q.air) {
          e.fr = F('leap', e.vy < 0 ? 1 : 2);
          if (t > 18 && e.ground) {
            q.air = false; q.landT = t; e.vx = 0; e.fr = F('leap', 3); quake(e, 8);
            fireWave(e, 4, 1); fireWave(e, 4, -1);
            if (R.overlap({ x: e.x - 30, y: e.y - 24, w: 60, h: 24 }, X.box(p))) X.hurtPlayer(16, sign(p.x - e.x) || 1, true);
          }
          return;
        }
        e.fr = F('leap', 3);
        if (t - q.landT > 26) finish(e);
      }
    }
  };

  function start(e, name) {
    go(e, 'move'); e.mv = MV[name]; e.mvName = name;
    faceTo(e, G.pl);
    if (name === 'thrust') hint('thrust', '突進突きだ！　構えたら、跳んでかわせ');
  }
  function finish(e) { var m = e.mv; e.last = e.mvName; go(e, 'idle'); e.cd = Math.round(m.cd[rage(e) ? 1 : 0] * rand(0.8, 1.25) * (e.sol ? 1.7 : 1)); }

  // ---- ガード ----
  function startGuard(e, dur) {
    go(e, 'guard'); faceTo(e, G.pl);
    if (e.kind === 'shield') hint('shield', '盾の騎士だ！　正面は通らない ― 重い一撃・鎖・フラッシュで崩すか、背後へ回れ');
    else hint('guard', '盾の構えだ！　正面は弾かれる ― 重い一撃で割るか、背後へ回れ');
    e.gDur = dur || (rage(e) ? 80 : 70); e.gp = e.kind === 'shield' ? 56 : e.sol ? 34 : rage(e) ? 90 : 70; e.gHits = 0; e.gIdle = 0; e.gTxt = 0; e.backN = 0; e.vx *= 0.3;
  }
  function stGuard(e, p, dx, ad, t) {
    if (e.kind === 'shield') { shieldGuard(e, p, dx, ad, t); return; }
    e.vx *= 0.7; e.fr = F('guard', 0); e.gIdle++; if (e.gTxt > 0) e.gTxt--;
    if (t % 18 === 0) faceTo(e, p);      // 向き直るのは遅い
    if (e.backN >= 3) { faceTo(e, p); start(e, 'sweep'); return; }      // 背中を斬られ続けたら、回転斬りで払う
    if (t >= e.gDur || (e.gIdle > 34 && t > 20)) { faceTo(e, p); if (ad < 60) start(e, 'slash3'); else if (ad < 150) start(e, 'thrust'); else start(e, 'wave'); }
  }
  function breakGuard(e) {
    go(e, 'stagger'); e.vx = -e.face * 2.4; e.gHits = 0;
    X.text(e.x, e.y - 56, 'GUARD BREAK!', '#ffe04a', true); X.shake(6); G.hitstop = Math.max(G.hitstop, 7);
    X.burst(e.x + e.face * 10, e.y - 24, 16, ['#aebcff', '#ffffff', '#ffe04a'], 4.5, 26, 0.1);
    R.snd('hit_heavy');
  }
  function onHit(e, dmg, dir, kb, opt) {
    var p = G.pl;
    if (e.st === 'intro' || e.st === 'die' || e.st === 'roar') return false;
    if (e.st === 'stagger') return { mul: 1.2 };
    if (e.st !== 'guard') return null;
    if (opt.chain) { breakGuard(e); return { mul: 1 }; }
    if ((p.x - e.x) * e.face < 0) { if (!(e.backN > 0)) X.text(e.x, e.y - 54, 'BACK!', '#ffe04a', true); e.backN = (e.backN || 0) + 1; return { mul: 1.5 }; }
    e.gp -= dmg * (opt.heavy ? 1.6 : 1); e.gIdle = 0;
    if (e.gp <= 0) { breakGuard(e); return { mul: 1 }; }
    if (!(e.gTxt > 0)) { X.text(e.x, e.y - 52, 'GUARD', '#aebcff'); e.gTxt = 26; }
    return { mul: 0.1, guard: true };
  }
  function afterHit(e, d, dir, kb, opt) {
    e.gHits += opt.heavy ? 2 : 1; e.gT = 90;
    if (e.hp <= 0) return;
    if (e.kind === 'heavy') {      // 重装の騎士: ひるまない。重い一撃を重ねると、体勢が崩れる
      e.post = (e.post || 0) + (opt.heavy ? 2 : 1);
      if (e.post >= 12 && e.st !== 'stagger') { e.post = 0; breakGuard(e); }
      return;
    }
    if (!e.sol && e.phase === 1 && e.hp <= e.max * 0.5) e.pending = true;
    if (e.st === 'stagger') { e.vx = dir * Math.min(1.6, kb * 0.3); return; }
    var soft = e.st === 'idle' || e.st === 'hurt' || (e.st === 'move' && e.mv.rec && e.stT >= e.mv.rec);
    if (!soft || !opt.heavy) return;      // 技の最中と、軽い攻撃では、ひるまない
    go(e, 'hurt'); e.vx = dir * Math.min(2.4, kb * 0.45);
  }
  function stHurt(e, p, dx, ad, t) {
    e.vx *= 0.82; e.fr = F('hurt', t < 6 ? 0 : 1);
    if (!e.noGuard && e.gHits >= (rage(e) ? 3 : 4) && t >= 4 && !e.pending) { startGuard(e); return; }
    if (t >= 14) { go(e, 'idle'); e.cd = Math.min(e.cd, 16); }
  }
  function stStagger(e, p, dx, ad, t) {
    e.vx *= 0.86; e.fr = F('kneel', t < STAGGER - 16 ? 0 : 1);
    if (t >= STAGGER) { e.gHits = 0; go(e, 'idle'); e.cd = 8; }
  }

  // ---- 登場・本気・退場 ----
  // 戦いの始まり（50_game.js の updBossTrigger から）: 城門の前を歩いてきて、向かい合ったら会話（はじめてのときだけ）
  function enter(e, b) {
    X = R.GX; e.bdef = b;
    G.bossIntro = 0; R.bgm(null); e.st = 'intro'; e.stT = 0; e.invul = 9999; e.face = -1;
  }
  function stIntro(e, p, dx, ad, t) {
    e.invul = 2; faceTo(e, p);
    var A = arena(e), tx = Math.max(p.x + 90, Math.min(A[1] - 70, G.cam.x + R.W - 80));      // 画面の中で立ち止まる
    if (!e.q.met) {
      if (e.x > tx + 2 && t < 240) { e.vx = -0.9; e.fr = F('walk', (e.animT >> 3) % 4); return; }
      e.vx = 0; e.fr = F('idle', 0); e.q.met = true;
      if (!G.kcapMet && R.TALKS && R.TALKS.gaiden_boss) { G.kcapMet = true; R.beginTalk('gaiden_boss', { vs: e }); return; }
    }
    e.vx = 0;
    if (!e.q.go) { e.q.go = t; G.bossIntro = 110; R.bgm('boss'); R.snd('explosion'); X.shake(6); }
    e.fr = F('taunt', ((t - e.q.go) >> 4) % 2);
    if (t - e.q.go >= 70) { go(e, 'idle'); e.cd = 30; e.invul = 0; }
  }
  function stRoar(e, p, dx, ad, t) {      // 本気: 闇をまとう
    e.vx = 0; e.invul = 2; e.fr = F('awaken', t < 20 ? 0 : t < 40 ? 1 : 2 + ((t >> 3) % 2));
    if (t === 1) { e.phase = 2; R.snd('roar'); G.flash = Math.max(G.flash, 0.4); X.toast('隊長の剣に、闇が宿った……！', '#d9a0ff'); }
    if (t % 4 === 0) { X.shake(3); aura(e, 3); }
    if (t === 30) { X.fx({ type: 'ring', x: e.x, y: e.y - 22, life: 20, r: 90, col: PUR[1] }); if (ad < 80) { p.vx = sign(p.x - e.x) * 5; p.vy = Math.min(p.vy, -2.4); } }
    if (t >= 70) { go(e, 'idle'); e.cd = 16; }
  }
  function onKill(e, dir) {
    e.dead = false; e.dying = true; e.hp = 0; G.kills++;
    go(e, 'die'); e.vx = (dir || -e.face) * 2.6; e.vy = -2.4; e.invul = 0; e.trail = [];
    G.shots = []; R.bgm(null); R.snd('hit_heavy'); X.gainExp(e.exp);
    G.hitstop = Math.max(G.hitstop, 14); G.flash = Math.max(G.flash, 0.6); X.shake(10);
  }
  // 退場: ひざをつく → 会話（gaiden_end）→ 立ち上がって、黒い風になって消える → ステージクリア
  function stDie(e, p, dx, ad, t) {
    e.vx *= 0.9;
    if (!e.q.talked) {
      e.fr = t < 20 ? F('hurtbig', 1) : F('kneel', 0);
      if (t === 60) { e.x = Math.max(G.cam.x + 60, Math.min(G.cam.x + R.W - 50, e.x)); if (Math.abs(e.x - p.x) < 60) e.x = p.x + (e.x - p.x < 0 && p.x - 60 > G.cam.x + 40 ? -60 : 60); faceTo(e, p); G.shots = []; if (R.TALKS && R.TALKS.gaiden_end) { e.q.talked = true; R.beginTalk('gaiden_end', { vs: e, onEnd: function () { e.q.leaveT = 0; } }); } else e.q.talked = true; }
      if (t > 60 && !(R.TALKS && R.TALKS.gaiden_end)) e.q.leaveT = 0;
      return;
    }
    if (e.q.leaveT == null) { e.fr = F('kneel', 0); return; }
    var u = ++e.q.leaveT;
    e.fr = u < 30 ? F('kneel', 1) : F('event', 0);
    if (u === 30) R.snd('select');
    if (u > 50) { e.fade = Math.min(1, (u - 50) / 40); if (u % 2 === 0) for (var i = 0; i < 3; i++) X.part(e.x + rand(-10, 10), e.y - rand(0, 40), rand(0.6, 2.2), rand(-1.2, -0.2), rand(16, 26), i % 2 ? '#3a2a5a' : PUR[0], 2, 0, true); }
    if (u === 50) { R.snd('dash'); X.toast('隊長の姿は、夜風に消えた。', '#d9b8ff'); }
    if (u >= 92) {
      e.dead = true; e.gone = true; e.dying = false; if (G.boss === e) G.boss = null;
      for (var k = 0; k < 4; k++) X.dropItem('crystal', p.x + rand(10, 60), p.y - 30);
      G.bossDefeated = true; G.stateT = 0;      // 50_game.js の updBossTrigger が、少し間をおいてクリアにする
    }
  }
  // 待ち: 剣を構えて、間合いを詰める
  function stIdle(e, p, dx, ad, t) {
    if (e.sol && !e.wake) {      // 兵: 気づくまでは、その場で見張っている
      if ((ad < 200 && Math.abs(p.y - e.y) < 100) || e.hp < e.max || e.amb) { e.wake = true; e.cd = 24; solSay(e, SOL_SEE); }
      else { e.vx = 0; e.fr = F('idle', 0); return; }
    }
    if (e.kind === 'shield' && Math.abs(p.y - e.y) < 70) { startGuard(e, 99999); return; }      // 盾の騎士: 気づいたら、盾を構えたまま詰めてくる
    if (e.kind === 'bow') { bowIdle(e, p, dx, ad); return; }      // 弩の騎士: 間合いを取って、狙って撃つ
    faceTo(e, p);
    var sp = e.sol ? (e.kind === 'heavy' ? 0.5 : 0.75) : rage(e) ? 1.3 : 1;
    if (ad > 120) { e.vx = e.face * 1.2 * sp; e.fr = F('walk', (e.animT >> 3) % 4); }
    else if (ad < 34) { e.vx = -e.face * 1.1 * sp; e.fr = F('walk', 3 - ((e.animT >> 3) % 4)); }
    else { e.vx *= 0.7; e.fr = F('stance', 1); }
    if (!e.noGuard && e.gHits >= (rage(e) ? 3 : 4)) { startGuard(e); return; }
    for (var i = 0; !e.noGuard && i < G.pshots.length; i++) {      // 飛んでくる刃は、盾で受ける
      var s = G.pshots[i];
      if (!s.dead && (e.x - s.x) * s.vx > 0 && Math.abs(s.x - e.x) < 60 && Math.abs(s.y - (e.y - 20)) < 32) { startGuard(e, 34); return; }
    }
    if (e.sol && e.vx && !X.edgeOK(e.x + sign(e.vx) * 14, e.y)) e.vx = 0;
    if (e.cd > 0) { e.cd--; return; }
    choose(e, p, ad);
  }
  function choose(e, p, ad) {
    var r = rage(e), air = !p.ground && p.y < GY - 26, w = [], tot = 0, k, i;
    function add(name, wt) { if (wt > 0) { if (name === e.last) wt *= 0.3; w.push([name, wt]); tot += wt; } }
    if (e.kind === 'heavy') {      // 重装: 近ければ叩き割る・斬る。少し離れていれば突進
      if (Math.abs(p.y - e.y) > 70) { e.cd = 20; return; }
      if (ad < 70) { add('slam', 2.4); add('slash3', 1.4); } else if (ad < 170) { add('thrust', 1.4); add('slam', 0.6); } else { e.cd = 14; return; }
    } else
    if (e.sol) {      // 兵: 近ければ斬る、少し離れていれば突く。遠ければ、歩いて詰める
      if (Math.abs(p.y - e.y) > 70) { e.cd = 20; return; }
      if (ad < 58) { add('slash3', 3); add('heavy', 1.5); } else if (ad < 140) add('thrust', 2); else { e.cd = 14; return; }
    } else
    if (air && ad < 80) { add('heavy', 4); add('slash3', 2); }
    else if (ad < 60) { add('slash3', 4); add('sweep', 2.5); add('heavy', 2.5); add('leap', r ? 1 : 0); }
    else if (ad < 150) { add('thrust', 3.5); add('wave', 2.5); add('sweep', 1.5); add('heavy', 1); add('leap', r ? 3 : 0); }
    else { add('wave', 4); add('thrust', 3); add('leap', r ? 3 : 0); }
    k = Math.random() * tot;
    for (i = 0; i < w.length; i++) { k -= w[i][1]; if (k <= 0) break; }
    start(e, w[Math.min(i, w.length - 1)][0]);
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
  var ST = { intro: stIntro, idle: stIdle, move: stMove, guard: stGuard, hurt: stHurt, stagger: stStagger, roar: stRoar, die: stDie };

  function update(e) {
    if (!X) X = R.GX;
    var p = G.pl, A = e.sol && !(e.amb && G.arena) ? [e.x - 9999, e.x + 9999] : arena(e), i;
    e.stT++; e.animT++;
    if (e.invul > 0) e.invul--;
    if (e.gT > 0 && --e.gT === 0) e.gHits = 0;
    e.warn = false;
    for (i = 0; i < e.trail.length; i++) e.trail[i].t++;
    if (e.trail.length) e.trail = e.trail.filter(function (q) { return q.t < q.life; });
    if (rage(e) && e.st !== 'die' && e.animT % 5 === 0) aura(e, 1);
    if (e.pending && (e.st === 'idle' || e.st === 'hurt' || e.st === 'guard')) { e.pending = false; go(e, 'roar'); }
    if (G.state === 'talk') { e.vx = 0; if (e.st === 'intro') e.fr = F('idle', 0); }
    else if (e.sol && e.st === 'die') stSolDie(e, p, p.x - e.x, Math.abs(p.x - e.x), e.stT);
    else ST[e.st](e, p, p.x - e.x, Math.abs(p.x - e.x), e.stT, A);
    if (e.sol && e.ground && e.vx && !X.edgeOK(e.x + sign(e.vx) * 12, e.y)) e.vx = 0;      // 兵: 足場の端で止まる
    e.vy = Math.min(9, e.vy + 0.45); X.moveBody(e);
    e.x = clamp(e.x, A[0] + 12, A[1] - 12);
    if (e.sol && e.y > X.deathY(e.x)) { e.dead = true; e.gone = true; e.dying = false; if (G.S.dun && R.Dungeon) R.Dungeon.onKill(e); }      // 兵が穴へ落ちた（城の中の牢番なら、鍵は落ちた所の手前に残る）
    else if (e.y > X.deathY(e.x)) { e.y = GY; e.vy = 0; }
  }
  function init(e) {
    e.w = 18; e.h = 36; e.hp = e.max = HP;      // 2026-12-14: 帝国騎士の絵を 96 コマに替え、背丈が約 40 → 36 ドットになったので、高さも合わせた
    e.exp = 240; e.armor = true;
    e.phase = 1; e.st = 'intro'; e.stT = 0; e.cd = 60; e.q = {}; e.mv = null; e.mvName = ''; e.last = '';
    e.gHits = 0; e.gT = 0; e.gp = 0; e.trail = []; e.fr = null; e.warn = false; e.pending = false; e.animT = 0; e.fade = 0;
    e.onHit = onHit; e.afterHit = afterHit; e.onKill = onKill; e.upd = update; e.draw = draw;
    e.talkWho = 'kcap';
    return true;
  }

  // ---- 追っ手の騎士（兵）----
  var SOL_SEE = ['いたぞ！　黒の騎士だ！', '止まれ！　紋章はどうした！', '黒の騎士……！　なぜだ！', '城門へは、行かせん！'];
  var SOL_DOWN = ['……ぐっ', 'つ、強い……', 'なぜ、あなたが……', '……追え……'];
  function solSay(e, list) { if (G.state === 'play') X.text(e.x, e.y - e.h - 18, list[(e.voice + (list === SOL_DOWN ? 1 : 0)) % list.length], '#cfd8ff'); }
  function solKill(e, dir) {
    e.dead = false; e.dying = true; e.hp = 0; G.kills++;
    go(e, 'die'); e.vx = (dir || -e.face) * 2; e.vy = -1.8; e.invul = 0; e.trail = []; e.warn = false;
    X.gainExp(e.exp); G.hitstop = Math.max(G.hitstop, 5); X.shake(4);
  }
  function stSolDie(e, p, dx, ad, t) {      // ひざをついて、気を失う（命は取らない）
    e.vx *= 0.86; e.fr = t < 14 ? F('hurtbig', 1) : F('kneel', t < 44 ? 0 : 1);
    if (t === 16) { solSay(e, SOL_DOWN); hint('spare', '？？？「……すまん。少し、眠っていてくれ。」'); }
    if (t > 46) e.fade = Math.min(1, (t - 46) / 34);
    if (t >= 80) { e.dead = true; e.gone = true; e.dying = false; X.dropItem('crystal', e.x, e.y - 24); if (Math.random() < 0.3) X.dropItem('crystal', e.x + 10, e.y - 30); }
  }
  function initSoldier(e) {
    init(e);
    e.sol = true; e.hp = e.max = 150; e.exp = 34; e.st = 'idle'; e.cd = 30; e.invul = 0; e.wake = false; e.talkWho = null;
    e.voice = Math.round(e.x / 37) % 4; e.onKill = solKill;
    return true;
  }
  var SOLM = {};      // 色ごとの、コマの色がえの置き場
  function solFrame(f, col) {      // 兵の色: 隊長の絵の明るさはそのままに、色あいだけを青い鋼に替える（コマごとに 1 回だけ作る）。col = 城の中の騎士の色（盾・弩・重装）
    col = col || '#2f6fe8';
    var SOLC = SOLM[col] || (SOLM[col] = typeof WeakMap === 'function' ? new WeakMap() : null);
    if (!SOLC) return f.c;
    var c = SOLC.get(f); if (c) return c;
    c = document.createElement('canvas'); c.width = f.c.width; c.height = f.c.height;
    var q = c.getContext('2d'); q.drawImage(f.c, 0, 0);
    q.globalCompositeOperation = 'color'; q.fillStyle = col; q.fillRect(0, 0, c.width, c.height);      // 色あいと鮮やかさだけ替える
    q.globalCompositeOperation = 'destination-in'; q.drawImage(f.c, 0, 0);      // 形は、もとの絵のまま
    q.globalCompositeOperation = 'source-atop'; q.fillStyle = col === '#2f6fe8' ? 'rgba(120,170,255,0.16)' : col === '#5c6270' ? 'rgba(10,8,20,0.34)' : 'rgba(255,220,180,0.10)'; q.fillRect(0, 0, c.width, c.height);      // 少しだけ明るく（重装は暗く）
    q.globalCompositeOperation = 'source-over';
    SOLC.set(f, c); return c;
  }

  // ---- 城の中の騎士（2026-12-09 の要望「第2章の外伝ステージが単調なので、もっとアクション要素と…」。ユーザーの答え「新しい敵」）----
  //   どれも追っ手の騎士（e.sol）の仲間。色と動きだけ替える。数字と動きは私の解釈。
  //   盾の騎士（kshield）: 盾を構えたまま、じりじり詰めてくる。正面は通らない → 重い一撃・鎖・フラッシュで崩すか、背後へ回る。近づくと盾で殴る
  //   弩の騎士（kbow）: 間合いを取り、赤い線で狙ってから太矢を撃つ。騎士の構え（受け流し）で、撃ち返せる
  //   重装の騎士（kheavy）: 大きく、ひるまない。叩き割り（両側へ衝撃波）。重い一撃を重ねると体勢が崩れる。フラッシュも効く
  MV.bash = {      // 盾で殴る（吹き飛ばす）
    seq: [[0, 'bash', 0], [8, 'bash', 1], [14, 'bash', 2], [20, 'bash', 3], [26, 'stance', 0]], warn: 14, hits: [[14, 20, [0, -36, 34, 34], 10, 1]],
    lunge: [[14, 4.2]], snd: [[13, 'guard']], rec: 22, dur: 34, cd: [40, 30]
  };
  MV.aim = {      // 弩で狙って撃つ: 赤い線で狙う → 線が止まる → 撃つ
    seq: [[0, 'thrust', 0], [44, 'thrust', 1], [54, 'stance', 0]], warn: 40, dur: 60, cd: [56, 56], rec: 46,
    upd: function (e, p, t) {
      var hx = e.x + e.face * 12, hy = e.y - 22;
      if (t === 1) { hint('bow', '弩の騎士だ！　赤い線の先に撃ってくる ― 線から外れるか、構え（受け流し）で撃ち返せ'); R.snd('select'); }
      if (t <= 34) e.q.ang = Math.atan2((p.y - 18) - hy, p.x - hx);
      if (e.q.ang != null) { var c = Math.cos(e.q.ang); if (c * e.face < 0.2) e.q.ang = Math.atan2(Math.sin(e.q.ang), 0.2 * e.face); }      // 後ろへは撃たない
      e.vx = 0;
      if (t === 44) {
        var v = 6.4;
        X.shoot({ type: 'kbolt', x: hx, y: hy, vx: Math.cos(e.q.ang) * v, vy: Math.sin(e.q.ang) * v, life: 110, dmg: 12, upd: boltUpd, draw: boltDraw, src: e });
        R.snd('whoosh'); X.fx({ type: 'spark', x: hx, y: hy, life: 8, size: 10, col: 'gold' });
      }
    }
  };
  MV.slam = {      // 重装の叩き割り: 長くためて、床ごと割る。両側へ衝撃波
    seq: [[0, 'moon', 0], [34, 'moon', 1], [40, 'moon', 2], [70, 'stance', 0]], warn: 34, hits: [[34, 40, [-4, -54, 64, 54], 18, 1]],
    lunge: [[33, 2.2]], snd: [[32, 'slash_red2']], rec: 62, dur: 84, cd: [60, 60],
    upd: function (e, p, t) { if (t === 1) hint('heavy', '重装の騎士だ！　ひるまない ― 叩き割りの衝撃波は跳んでかわせ。重い一撃を重ねると崩れる'); if (t === 37) { quake(e, 7); fireWave(e, 3.4, 1); fireWave(e, 3.4, -1); } }
  };
  function shieldGuard(e, p, dx, ad, t) {      // 盾の騎士の構え: 盾を前に、じりじり歩く
    e.fr = F('guard', 0); if (e.gTxt > 0) e.gTxt--; if (e.cd > 0) e.cd--;
    if (t % 26 === 0) faceTo(e, p);      // 向き直るのは遅い（背後へ回るすき）
    if (e.backN >= 3) { faceTo(e, p); start(e, 'sweep'); return; }
    if (Math.abs(p.y - e.y) > 80) { go(e, 'idle'); e.cd = 20; return; }
    e.vx = ad > 50 && (p.x - e.x) * e.face > 0 && X.edgeOK(e.x + e.face * 14, e.y) ? e.face * 0.5 : 0;
    if (ad <= 58 && e.cd <= 0 && (p.x - e.x) * e.face > 0) start(e, e.last === 'bash' ? 'slash3' : 'bash');
  }
  function bowIdle(e, p, dx, ad) {      // 弩の騎士: 近すぎれば下がり、遠ければ寄り、ちょうどよければ狙う
    faceTo(e, p);
    var dy = Math.abs(p.y - e.y), back = -e.face;
    if (ad < 46 && e.cd <= 0 && dy < 50) { start(e, 'slash3'); return; }
    if (ad < 100 && X.edgeOK(e.x + back * 14, e.y)) { e.vx = back * 1.0; e.fr = F('walk', 3 - ((e.animT >> 3) % 4)); }
    else if (ad > 230 && X.edgeOK(e.x + e.face * 14, e.y)) { e.vx = e.face * 0.7; e.fr = F('walk', (e.animT >> 3) % 4); }
    else { e.vx *= 0.7; e.fr = F('stance', 1); }
    if (e.cd > 0) { e.cd--; return; }
    if (dy < 110 && ad < 300) start(e, 'aim');
  }
  // 弩の太矢: 地形に当たると消える。受け流されると向きが返り、騎士にも当たる
  function boltUpd(s, p, pb) {
    var i, e2;
    if (s.t % 2 === 0) X.part(s.x - s.vx * 0.6, s.y - s.vy * 0.6, 0, 0, 8, s.refl ? '#ffe04a' : '#ff6a6a', 1, 0, true);
    if (X.inSolid(s.x, s.y)) { s.dead = true; X.burst(s.x, s.y, 5, ['#c8ccd6', '#ffffff'], 1.6, 10); return false; }
    if (s.refl) {
      for (i = 0; i < G.enemies.length; i++) {
        e2 = G.enemies[i]; if (e2.dead || e2.dying || e2.gone) continue;
        var b = X.box(e2);
        if (R.overlap({ x: s.x - 4, y: s.y - 4, w: 8, h: 8 }, b)) {
          s.dead = true; X.damageEnemy(e2, 40, sign(s.vx) || 1, 0, { heavy: true, snd: 'hit_heavy', stop: 5 });
          X.text(e2.x, e2.y - e2.h - 8, 'REFLECT!', '#ffe04a', true); X.styleAdd(40, 'REFLECT'); return false;
        }
      }
      return false;
    }
    var hit = R.overlap({ x: s.x - 4, y: s.y - 3, w: 8, h: 6 }, pb);
    if (hit && R.Dungeon && R.Dungeon.parrying()) {      // 受け流した: 撃ち返す
      s.refl = true; s.vx = -s.vx * 1.35; s.vy = -s.vy; s.t = 0; s.life = 90;
      R.Dungeon.parryOK(s.x, s.y, true); return false;
    }
    if (hit) s.dead = true;
    return hit;
  }
  function boltDraw(g, s, cam) {
    var x = s.x - cam, y = s.y, a = Math.atan2(s.vy, s.vx);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.rotate(a);
    g.fillStyle = s.refl ? '#ffe04a' : '#e8e0d0'; g.fillRect(-9, -1, 14, 2);
    g.fillStyle = s.refl ? '#ffffff' : '#9aa4b8'; g.fillRect(5, -2, 4, 4);
    g.fillStyle = s.refl ? '#ffb040' : '#c8283c'; g.fillRect(-11, -2, 3, 1); g.fillRect(-11, 1, 3, 1);
    g.restore();
  }
  function aimLine(g, e, cam) {      // 狙いの赤い線（止まると太く、点滅が速くなる）
    var t = e.stT, a = e.q.ang; if (a == null) return;
    var hx = e.x + e.face * 12 - cam, hy = e.y - 22, lock = t > 34;
    if (!lock && (G.t >> 1) % 3 === 0) return;
    if (lock && (G.t >> 1) % 2) return;
    g.save(); g.globalAlpha = lock ? 0.9 : 0.5; g.strokeStyle = lock ? '#ff2e48' : '#ff7a8a'; g.lineWidth = lock ? 2 : 1;
    g.beginPath(); g.moveTo(Math.round(hx) + 0.5, Math.round(hy) + 0.5); g.lineTo(Math.round(hx + Math.cos(a) * 280) + 0.5, Math.round(hy + Math.sin(a) * 280) + 0.5); g.stroke();
    g.restore();
  }
  function shieldDraw(g, e, x, y) {      // 盾の騎士の、前に構えた大盾（構えのときは前、ほかは背中）
    var front = e.st === 'guard' || (e.st === 'move' && e.mvName === 'bash'), sx = x + e.face * (front ? 11 : -8), sy = y - 34;
    if (e.st === 'stagger') { sx = x - e.face * 14; sy = y - 12; }
    g.fillStyle = '#3a2a14'; g.fillRect(sx - 4, sy, 8, 24);
    g.fillStyle = '#c8902a'; g.fillRect(sx - 3, sy + 1, 6, 22);
    g.fillStyle = '#ffd36a'; g.fillRect(sx - 3, sy + 1, 6, 1); g.fillRect(sx - 1, sy + 4, 2, 16);
    g.fillStyle = '#8a1024'; g.fillRect(sx - 2, sy + 9, 4, 4);
  }
  function initKnight(e, type) {
    initSoldier(e);
    if (type === 'kshield') { e.kind = 'shield'; e.hp = e.max = 230; e.exp = 46; e.tint = '#c8902a'; e.voice = (e.voice + 1) % 4; }
    else if (type === 'kbow') { e.kind = 'bow'; e.hp = e.max = 120; e.exp = 40; e.tint = '#c8283c'; e.noGuard = true; }
    else { e.kind = 'heavy'; e.hp = e.max = 460; e.exp = 90; e.tint = '#5c6270'; e.noGuard = true; e.K = 0.64; e.w = 24; e.h = 46; e.dmgMul = 0.9; e.post = 0; }
    return true;
  }
  // 黒瀬のフラッシュ（57_dungeon.js）: 兵は目がくらんでひざをつく。隊長は盾の構えが崩れるだけ
  function dazzle(e, label) {
    if (!X) X = R.GX;
    if (e.dying || e.st === 'die' || e.st === 'intro' || e.st === 'roar') return false;
    if (!e.sol) { if (e.st === 'guard') { breakGuard(e); return true; } return false; }
    go(e, 'stagger'); e.vx = 0; e.stT = -28; e.gHits = 0; e.post = 0;
    X.text(e.x, e.y - e.h - 10, label || 'FLASH!', '#ffffff', true);
    return true;
  }

  // ---- 絵（0.5 倍で描く）----
  function put(g, c, x, y, face, f, k) {
    k = k || K;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale((face < 0 ? -1 : 1) * k, k);
    g.drawImage(c, -f.ox, -f.oy); g.restore();
  }
  function draw(g, e, cam) {
    if (!SP()) return;
    var f = e.fr || F('idle', 0), x = Math.round(e.x - cam), y = Math.round(e.y), i, tr;
    for (i = 0; i < e.trail.length; i++) { tr = e.trail[i]; g.globalAlpha = 0.42 * (1 - tr.t / tr.life); put(g, R.tinted(tr.f, '#a050ff'), tr.x - cam, tr.y, tr.face, tr.f, e.K); }
    g.globalAlpha = 1 - (e.fade || 0);
    if (G.state === 'gameover' && e.st !== 'die') f = F('taunt', 0);
    put(g, e.flash > 0 && (e.flash >> 1) % 2 === 0 ? R.tinted(f, '#ffffff') : e.sol ? solFrame(f, e.tint) : f.c, x, y, e.face, f, e.K);
    if (e.kind === 'bow' && e.st === 'move' && e.mvName === 'aim' && e.stT < 44) aimLine(g, e, cam);      // 弩の狙いの赤い線
    if (e.kind === 'shield' && e.st !== 'die') shieldDraw(g, e, x, y);      // 盾
    if (rage(e) && e.st !== 'die') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.18 + 0.08 * Math.sin(G.t * 0.2); put(g, R.tinted(f, '#9a4aff'), x, y, e.face, f); g.restore(); }
    g.globalAlpha = 1;
    if (e.st === 'guard') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.55 + 0.25 * Math.sin(G.t * 0.5);
      for (i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#aebcff' : '#ffffff'; g.fillRect(Math.round(x + e.face * (16 - Math.abs(i))) - 1, Math.round(y - 22 + i * 4.4), 2, 4); }
      g.restore();
    }
    if (e.warn && (G.t >> 2) % 2) {
      var hy = Math.round(e.y - e.h - 16);
      g.fillStyle = '#ff3048'; g.fillRect(x - 1, hy, 3, 7); g.fillRect(x - 1, hy + 9, 3, 3); g.fillStyle = '#ffd0d6'; g.fillRect(x, hy + 1, 1, 5);
    }
  }

  R.KCap = { init: init, initSoldier: initSoldier, initKnight: initKnight, dazzle: dazzle, enter: enter, MV: MV, start: start, ok: function () { return !!R.SPR.kcap; } };
})();
