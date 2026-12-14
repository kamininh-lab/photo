// 外伝「黒き騎士の離反」の中ボス: 野間舌卿（のまぜつきょう。帝国騎士で、帝国中枢実験局の研究員を兼ねる。白衣の姿）。
//   2026-12-05 の要望「新しい帝国キャラを追加したので、外伝マップである帝国騎士に二人のキャラを追加してほしい」。
//   ユーザーの答え: 二人とも会話に出て、野間舌卿とは戦う（城壁の中ボス）／角崎卿は戦わない／野間舌卿はずっと白衣。
//   絵は 09_imperial2_art.js（make_imperial2.py。R.SPR.noma・R.SPR.kado は 20_chars.js が読み込む）。
//   2026-12-14: 野間舌卿のドット絵を、ユーザーが描き直した 96 コマ（24 の動き）に。シートの 1 ドット = ゲームの 0.6 ドットで描く（コマの k。角崎卿は 1 倍）。
//     試験管投げは「試料観察」のフラスコ（vial）、高笑いは「高笑い」（laugh）、出力最大は「威圧」（roar）のコマに替えた
//
// 戦い方（技の名前と中身は私の解釈。シートの「攻撃コンボ」「重撃（チャージ打撃）」「ショルダーチャージ」「挑発」と、研究員の設定から）:
//   ・籠手の三連打 … 近いとき。3 発目は吹き飛ばす
//   ・チャージ打撃 … 籠手に桃色の光をためてから、地面ごと殴る（ためている間に、離れるか背後へ）。本気のときは、両側へ衝撃波
//   ・ショルダーチャージ … 低く構えてから、戦いの場の端まで突っ込む（跳べばかわせる）。壁にぶつかると、少しよろける（反撃の好機）
//   ・試験管投げ … 実験の薬を放り投げる。落ちた所に、桃色の毒の霧がしばらく残る（本気のときは 3 本）
//   ・跳びかかり（本気のときだけ）… 跳んで叩きつけ、着地で両側へ衝撃波
//   ・高笑い … 技を当てると、ときどき笑って隙を見せる
//   ・殴られ続けると籠手で受ける（ガード）→ 重い一撃で崩すか、背後へ（追っ手の隊長と同じ決まり）
//   ・体力が半分を切ると「出力最大」（本気）。倒すと、ひざをついて会話（gaiden_noma_end）。角崎卿が現れ、野間舌卿を下がらせる
// 角崎卿は戦わない。会話の場面（機兵の工房の立ち聞き gaiden_forge と、戦いのあと）に立つだけ（drawProps）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, GY = R.GY, clamp = R.clamp, rand = R.rand, sign = R.sign, PI = Math.PI;
  var X = null;
  var HP = 900, PINK = ['#ff3aa8', '#ff8ad0', '#ffffff'];
  function SP() { return R.SPR.noma; }
  function F(g, i) { var a = SP()[g]; return a[Math.max(0, Math.min(i, a.length - 1))]; }
  function seqF(seq, t) { var s = seq[0]; for (var i = 1; i < seq.length && t >= seq[i][0]; i++) s = seq[i]; return F(s[1], s[2]); }
  function rage(e) { return e.phase >= 2; }
  function go(e, st) { e.st = st; e.stT = 0; e.mv = null; e.mvName = ''; e.q = e.q && st === 'die' ? e.q : {}; }
  function faceTo(e, p) { e.face = p.x >= e.x ? 1 : -1; }
  function hbox(e, b) { return { x: e.face > 0 ? e.x + b[0] : e.x - b[0] - b[2], y: e.y + b[1], w: b[2], h: b[3] }; }
  function strike(e, b, dmg, big) { if (R.overlap(hbox(e, b), X.box(G.pl)) && X.hurtPlayer(dmg, e.face, !!big)) { e.landed = (e.landed || 0) + 1; return true; } return false; }
  function ghost(e, life) { if (e.fr) e.trail.push({ f: e.fr, x: e.x, y: e.y, face: e.face, t: 0, life: life || 12 }); }
  function aura(e, n) { for (var i = 0; i < n; i++) X.part(e.x + rand(-10, 10), e.y - rand(0, 44), rand(-0.3, 0.3), rand(-1.6, -0.5), rand(12, 22), i % 2 ? PINK[1] : PINK[0], 2, 0, true); }
  function arena(e) { return G.arena || [e.x - 240, e.x + 240]; }
  function hint(key, str) { var H = G.nomaHint || (G.nomaHint = {}); if (H[key]) return; H[key] = 1; X.toast(str, '#ffc0e4'); }
  function say(e, str) { if (G.state === 'play') X.text(e.x, e.y - 60, str, '#ffd0ec'); }

  // ---- 衝撃波（地面をはう。50_game.js の 'shock' をそのまま使う）----
  function shock(e, dir, v) { X.shoot({ type: 'shock', x: e.x + dir * 20, y: GY, vx: dir * (v || 3.6), vy: 0, life: 120, dmg: 11, w: 12, h: 22 }); }
  function quake(e, n, dx) {
    var x = e.x + e.face * (dx == null ? 20 : dx);
    X.shake(n); R.snd('hit_heavy');
    X.fx({ type: 'ring', x: x, y: e.y - 2, life: 16, r: 38, col: PINK[1], flat: true });
    X.burst(x, e.y - 6, 16, PINK.concat(['#ffd0ff']), 3.8, 22, 0.12); X.dust(x, e.y, 8);
  }

  // ---- 試験管と、毒の霧 ----
  function gasUpd(s, p, pb) {
    s.vx = 0; s.vy = 0;
    if (s.t % 3 === 0) X.part(s.x + rand(-s.w / 2, s.w / 2), s.y - rand(0, 6), rand(-0.2, 0.2), rand(-0.9, -0.3), rand(14, 24), s.t % 6 ? PINK[1] : '#c86aff', 2, 0, true);
    return s.t > 8 && s.t < s.life - 10 && R.overlap({ x: s.x - s.w / 2, y: s.y - 14, w: s.w, h: 14 }, pb);
  }
  function gasDraw(g, s, cam) {      // 毒の霧: 地面にたまる桃色のもや（ふくらんだり、しぼんだり）
    var x = Math.round(s.x - cam), y = Math.round(s.y), a = Math.min(1, s.t / 8) * Math.min(1, (s.life - s.t) / 20), k;
    g.save();
    for (k = 0; k < 7; k++) {
      var ox = Math.round(((k - 3) / 3) * (s.w / 2 - 6) + Math.sin(s.t * 0.08 + k * 1.7) * 3), r = 7 + Math.round(2 * Math.sin(s.t * 0.12 + k * 2.1)) + (k % 3 === 1 ? 3 : 0);
      g.globalAlpha = 0.55 * a; g.fillStyle = k % 2 ? '#d0409a' : '#a03ab8';
      g.beginPath(); g.ellipse(x + ox, y - r * 0.55, r, r * 0.7, 0, 0, PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'lighter';
    for (k = 0; k < 4; k++) { g.globalAlpha = 0.3 * a; g.fillStyle = PINK[1]; g.beginPath(); g.ellipse(x + ((k - 1.5) / 1.5) * (s.w / 2 - 8), y - 6 - (k % 2) * 3, 5, 3, 0, 0, PI * 2); g.fill(); }
    g.globalAlpha = 0.7 * a; g.fillStyle = PINK[1]; g.fillRect(x - s.w / 2, y - 2, s.w, 2);
    g.restore();
  }
  function vialUpd(s, p, pb) {
    s.rot = (s.rot || 0) + 0.3;
    if (s.y >= (X.floorAt ? (X.floorAt(s.x) || GY) : GY) - 2 && s.vy > 0) {
      s.dead = true; R.snd('wave'); X.burst(s.x, s.y - 4, 10, ['#ffffff', PINK[1], '#c86aff'], 2.4, 16);
      X.shoot({ type: 'nomagas', x: s.x, y: s.y, vx: 0, vy: 0, life: rage(s.own) ? 150 : 120, dmg: 6, w: 40, h: 14, upd: gasUpd, draw: gasDraw });
      return false;
    }
    return R.overlap({ x: s.x - 4, y: s.y - 4, w: 8, h: 8 }, pb);
  }
  function vialDraw(g, s, cam) {      // 試験管: ガラスの筒に桃色の薬（回りながら飛ぶ）
    var x = Math.round(s.x - cam), y = Math.round(s.y);
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.fillStyle = PINK[0];
    g.beginPath(); g.arc(x, y, 7, 0, PI * 2); g.fill(); g.restore();
    g.save(); g.translate(x, y); g.rotate(s.rot || 0);
    g.fillStyle = '#2a1030'; g.fillRect(-3, -7, 6, 14);      // ふち
    g.fillStyle = '#e8f4ff'; g.fillRect(-2, -6, 4, 4);       // ガラス（上の空いた所）
    g.fillStyle = PINK[0]; g.fillRect(-2, -2, 4, 7);         // 薬
    g.fillStyle = PINK[2]; g.fillRect(-1, -1, 1, 4);         // 光
    g.fillStyle = '#c8a070'; g.fillRect(-3, -8, 6, 2);       // 栓
    g.restore();
  }
  function throwVials(e, p) {
    var n = rage(e) ? 3 : 2, i;
    for (i = 0; i < n; i++) {
      var tx = p.x + (i - (n - 1) / 2) * 46 + rand(-8, 8), T = 32 + i * 5, vx = clamp((tx - e.x) / T, -5, 5), vy = -0.28 * T / 2 - 1.2;
      X.shoot({ type: 'nomavial', own: e, x: e.x + e.face * 8, y: e.y - 44, vx: vx, vy: vy, g: 0.28, life: 200, dmg: 8, upd: vialUpd, draw: vialDraw });
    }
    R.snd('select');
  }

  // ---- 技の表（54_kcaptain.js と同じ書き方）----
  var MV = {
    combo: {      // 籠手の三連打
      seq: [[0, 'stance', 1], [14, 'combo', 1], [20, 'combo', 2], [28, 'combo', 3], [38, 'combo', 4], [52, 'stance', 2]], warn: 14,
      hits: [[20, 24, [2, -36, 34, 22], 9, 0], [28, 33, [0, -42, 46, 30], 10, 0], [38, 44, [0, -38, 58, 26], 13, 1]],
      lunge: [[19, 2.2], [27, 2.4], [37, 3.2]], snd: [[19, 'slash_red1'], [27, 'slash_red1'], [37, 'slash_red2']], rec: 46, dur: 62, cd: [40, 24]
    },
    heavy: {      // チャージ打撃: 桃色の光をためて、地面ごと殴る
      seq: [[0, 'heavy', 0], [30, 'heavy', 1], [38, 'heavy', 2], [56, 'heavy', 3]], warn: 34, hits: [[38, 46, [-12, -52, 78, 54], 18, 1]],
      lunge: [[37, 2.6]], rec: 58, dur: 72, cd: [46, 28],
      upd: function (e, p, t) {
        if (t === 1) hint('heavy', '籠手に力をためている！　離れるか、背後へ回れ');
        if (t < 36 && t % 2 === 0) { var a = rand(0, PI * 2), r = rand(16, 30); X.part(e.x + e.face * 14 + Math.cos(a) * r, e.y - 26 + Math.sin(a) * r, -Math.cos(a) * 1.4, -Math.sin(a) * 1.4, 12, t % 4 ? PINK[1] : PINK[2], 2, 0, true); }
        if (t === 39) { quake(e, 7, 26); if (rage(e)) { shock(e, 1, 3.8); shock(e, -1, 3.8); } }
      }
    },
    charge: {      // ショルダーチャージ: 低く構えて、戦いの場の端まで突っ込む
      seq: [[0, 'stance', 4]], warn: 24, fric: 1, rec: 999,
      upd: function (e, p, t, A) {
        var q = e.q;
        if (t === 1) { hint('charge', 'ショルダーチャージだ！　構えたら、跳んでかわせ'); R.snd('roar'); }
        if (t < 24) { e.vx = -e.face * 0.3; e.fr = F('stance', 4); if (t % 3 === 0) X.part(e.x - e.face * 8, e.y - rand(2, 16), -e.face * 0.8, -0.3, 12, PINK[1], 2, 0, true); return; }
        if (!q.stop) {
          if (t === 24) R.snd('dash');
          e.vx = e.face * (rage(e) ? 7 : 6); e.fr = F('charge', (t >> 2) % 4); if (t % 2 === 0) ghost(e, 10);
          if (t % 4 === 0) X.dust(e.x - e.face * 10, e.y, 2);
          strike(e, [4, -36, 30, 32], 14, true);
          if ((e.face > 0 && e.x >= A[1] - 24) || (e.face < 0 && e.x <= A[0] + 24) || t > 24 + 70) { q.stop = t; e.vx = 0; X.shake(5); R.snd('hit_heavy'); X.burst(e.x + e.face * 12, e.y - 24, 10, ['#ffffff', '#c8ccd6'], 3, 16); }
          return;
        }
        e.vx *= 0.7; e.fr = F('hurt', t - q.stop < 10 ? 0 : 1);      // 壁にぶつかって、よろける（反撃の好機）
        if (t - q.stop === 4) say(e, 'いてて……！');
        if (t - q.stop >= (rage(e) ? 30 : 44)) finish(e);
      }
    },
    flask: {      // 試験管投げ
      seq: [[0, 'vial', 0], [8, 'vial', 1], [15, 'vial', 2], [32, 'stance', 0]], warn: 14, dur: 44, cd: [44, 26], rec: 30,
      upd: function (e, p, t) { if (t === 1) hint('flask', '実験の薬だ！　落ちた所の桃色の霧に、入るな'); if (t === 16) throwVials(e, p); }
    },
    leap: {      // 跳びかかり（本気のときだけ）
      seq: [[0, 'jump', 0]], warn: 14, dur: 140, cd: [40, 28], fric: 1, rec: 999,
      upd: function (e, p, t) {
        var q = e.q;
        if (t < 14) { e.vx = 0; e.fr = F('jump', 0); return; }
        if (t === 14) { e.vy = -8.4; e.vx = clamp((p.x - e.x) / 34, -4.4, 4.4); R.snd('jump'); q.air = true; }
        if (q.air) {
          e.fr = F('jump', e.vy < -2 ? 1 : e.vy < 2 ? 2 : 3);
          if (t > 18 && e.ground) {
            q.air = false; q.landT = t; e.vx = 0; e.fr = F('land', 0); quake(e, 8, 0); shock(e, 1, 4); shock(e, -1, 4);
            if (R.overlap({ x: e.x - 30, y: e.y - 24, w: 60, h: 24 }, X.box(p))) X.hurtPlayer(16, sign(p.x - e.x) || 1, true);
          }
          return;
        }
        e.fr = F('land', Math.min(3, (t - q.landT) >> 3));
        if (t - q.landT > 28) finish(e);
      }
    },
    laugh: {      // 高笑い（隙）
      seq: [[0, 'laugh', 0], [8, 'laugh', 1], [16, 'laugh', 2], [26, 'laugh', 3], [36, 'laugh', 2], [46, 'laugh', 3]], warn: 0, dur: 54, cd: [16, 10], rec: 0,
      upd: function (e, p, t) { if (t === 2) { say(e, rage(e) ? 'ハッハッハ！　いいデータだ！' : 'ハッハッハ！　効いたかね！'); R.snd('select'); } }
    }
  };

  function start(e, name) { go(e, 'move'); e.mv = MV[name]; e.mvName = name; faceTo(e, G.pl); }
  function finish(e) {
    var m = e.mv; e.last = e.mvName; go(e, 'idle'); e.cd = Math.round(m.cd ? m.cd[rage(e) ? 1 : 0] * rand(0.8, 1.25) : 24);
    if (e.landed && e.last !== 'laugh' && Math.random() < 0.55) { e.landed = 0; start(e, 'laugh'); return; }
    e.landed = 0;
  }

  // ---- ガード（籠手で受ける）----
  function startGuard(e, dur) {
    go(e, 'guard'); faceTo(e, G.pl);
    hint('guard', '籠手で受けている！　重い一撃で崩すか、背後へ回れ');
    e.gDur = dur || (rage(e) ? 74 : 64); e.gp = rage(e) ? 80 : 62; e.gHits = 0; e.gIdle = 0; e.gTxt = 0; e.backN = 0; e.vx *= 0.3;
  }
  function stGuard(e, p, dx, ad, t) {
    e.vx *= 0.7; e.fr = F('guard', (t >> 4) % 2); e.gIdle++; if (e.gTxt > 0) e.gTxt--;
    if (t % 16 === 0) faceTo(e, p);
    if (e.backN >= 3) { faceTo(e, p); start(e, 'heavy'); return; }
    if (t >= e.gDur || (e.gIdle > 34 && t > 20)) { faceTo(e, p); if (ad < 60) start(e, 'combo'); else if (ad < 160) start(e, 'charge'); else start(e, 'flask'); }
  }
  function breakGuard(e) {
    go(e, 'stagger'); e.vx = -e.face * 2.4; e.gHits = 0;
    X.text(e.x, e.y - 58, 'GUARD BREAK!', '#ffe04a', true); X.shake(6); G.hitstop = Math.max(G.hitstop, 7);
    X.burst(e.x + e.face * 10, e.y - 24, 16, ['#ffc0e4', '#ffffff', '#ffe04a'], 4.5, 26, 0.1); R.snd('hit_heavy');
  }
  function onHit(e, dmg, dir, kb, opt) {
    var p = G.pl;
    if (e.st === 'intro' || e.st === 'die' || e.st === 'roar') return false;
    if (e.st === 'stagger') return { mul: 1.2 };
    if (e.mvName === 'charge' && e.q.stop) return { mul: 1.3 };      // 壁にぶつかってよろけている間は、よく効く
    if (e.st !== 'guard') return null;
    if (opt.chain) { breakGuard(e); return { mul: 1 }; }
    if ((p.x - e.x) * e.face < 0) { if (!(e.backN > 0)) X.text(e.x, e.y - 56, 'BACK!', '#ffe04a', true); e.backN = (e.backN || 0) + 1; return { mul: 1.5 }; }
    e.gp -= dmg * (opt.heavy ? 1.6 : 1); e.gIdle = 0;
    if (e.gp <= 0) { breakGuard(e); return { mul: 1 }; }
    if (!(e.gTxt > 0)) { X.text(e.x, e.y - 54, 'GUARD', '#ffc0e4'); e.gTxt = 26; }
    return { mul: 0.1, guard: true };
  }
  function afterHit(e, d, dir, kb, opt) {
    e.gHits += opt.heavy ? 2 : 1; e.gT = 90;
    if (e.hp <= 0) return;
    if (e.phase === 1 && e.hp <= e.max * 0.5) e.pending = true;
    if (e.st === 'stagger') { e.vx = dir * Math.min(1.6, kb * 0.3); return; }
    var soft = e.st === 'idle' || e.st === 'hurt' || (e.st === 'move' && e.mv.rec && e.stT >= e.mv.rec);
    if (!soft || !opt.heavy) return;
    go(e, 'hurt'); e.vx = dir * Math.min(2.4, kb * 0.45);
  }
  function stHurt(e, p, dx, ad, t) {
    e.vx *= 0.82; e.fr = F('hurt', t < 6 ? 0 : 1);
    if (e.gHits >= (rage(e) ? 3 : 4) && t >= 4 && !e.pending) { startGuard(e); return; }
    if (t >= 14) { go(e, 'idle'); e.cd = Math.min(e.cd, 16); }
  }
  function stStagger(e, p, dx, ad, t) {
    e.vx *= 0.86; e.fr = F('knock', t < 40 ? 0 : 2);
    if (t >= 60) { e.gHits = 0; go(e, 'idle'); e.cd = 8; }
  }

  // ---- 登場・本気・退場 ----
  function enter(e, m) {
    X = R.GX; e.mid = m;
    G.bossIntro = 0; R.bgm(null); e.st = 'intro'; e.stT = 0; e.invul = 9999; e.face = -1;
  }
  function stIntro(e, p, dx, ad, t) {
    e.invul = 2; faceTo(e, p);
    var A = arena(e), tx = Math.max(p.x + 96, Math.min(A[1] - 70, G.cam.x + R.W - 80));
    if (!e.q.met) {
      if (e.x > tx + 2 && t < 260) { e.vx = -0.9; e.fr = F('walk', (e.animT >> 3) % 4); return; }
      e.vx = 0; e.fr = F('idle', 0); e.q.met = true;
      if (!G.nomaMet && R.TALKS && R.TALKS.gaiden_noma) { G.nomaMet = true; R.beginTalk('gaiden_noma', { vs: e }); return; }
    }
    e.vx = 0;
    if (!e.q.go) { e.q.go = t; G.bossIntro = 110; R.bgm((e.mid && e.mid.bgm) || 'midboss'); R.snd('explosion'); X.shake(5); }
    e.fr = F('taunt', ((t - e.q.go) >> 4) % 2 ? 1 : 0);
    if (t - e.q.go >= 70) { go(e, 'idle'); e.cd = 28; e.invul = 0; }
  }
  function stRoar(e, p, dx, ad, t) {      // 本気: 出力最大
    e.vx = 0; e.invul = 2; e.fr = F('roar', t < 30 ? Math.min(2, t / 10 | 0) : 2 + ((t >> 3) % 2));
    if (t === 1) { e.phase = 2; R.snd('roar'); G.flash = Math.max(G.flash, 0.4); X.toast('野間舌卿「籠手の出力、最大だ！　ここからが本番だぞ！」', '#ffc0e4'); }
    if (t % 4 === 0) { X.shake(3); aura(e, 3); }
    if (t === 30) { X.fx({ type: 'ring', x: e.x, y: e.y - 22, life: 20, r: 90, col: PINK[1] }); if (ad < 80) { p.vx = sign(p.x - e.x) * 5; p.vy = Math.min(p.vy, -2.4); } }
    if (t >= 70) { go(e, 'idle'); e.cd = 16; }
  }
  function onKill(e, dir) {
    e.dead = false; e.dying = true; e.hp = 0; G.kills++;
    go(e, 'die'); e.vx = (dir || -e.face) * 2.6; e.vy = -2.4; e.invul = 0; e.trail = [];
    G.shots = []; R.bgm(null); R.snd('hit_heavy'); X.gainExp(e.exp);
    G.hitstop = Math.max(G.hitstop, 14); G.flash = Math.max(G.flash, 0.6); X.shake(10);
  }
  // 退場: ひざをつく → 会話（gaiden_noma_end。角崎卿が現れる）→ 野間舌卿は工房へ走り去り、角崎卿は花びらになって消える → 道が開く
  function stDie(e, p, dx, ad, t) {
    var q = e.q;
    e.vx *= 0.9;
    if (!q.talked) {
      e.fr = t < 24 ? F('knock', t < 10 ? 0 : 1) : F('getup', 0);
      if (t === 60) {
        e.x = Math.max(G.cam.x + 70, Math.min(G.cam.x + R.W - 110, e.x)); if (Math.abs(e.x - p.x) < 60) e.x = p.x + 60; faceTo(e, p); G.shots = [];
        q.kx = Math.min(e.x + 64, G.cam.x + R.W - 30); q.kT = 0;      // 角崎卿の立つ所（野間舌卿のうしろ）
        if (R.TALKS && R.TALKS.gaiden_noma_end) { q.talked = true; R.beginTalk('gaiden_noma_end', { vs: e, onEnd: function () { q.leaveT = 0; } }); } else { q.talked = true; q.leaveT = 0; }
      }
      return;
    }
    if (q.leaveT == null) { e.fr = F('getup', 0); return; }
    var u = ++q.leaveT;
    e.face = 1;
    if (u < 24) e.fr = F('getup', u < 12 ? 1 : 2);
    else { e.fr = F('run', (u >> 2) % 4); e.vx = 3.4; if (u % 6 === 0) X.dust(e.x - 8, e.y, 2); }
    if (u === 24) R.snd('dash');
    if (u > 40) e.fade = Math.min(1, (u - 40) / 30);
    if (u >= 72) {
      e.dead = true; e.gone = true; e.dying = false;
      for (var k = 0; k < 4; k++) X.dropItem('crystal', p.x + rand(20, 70), p.y - 30);
      X.dropItem('potion', p.x + 46, p.y - 40);
      X.toast('城壁の先へ、道が開いた ― 城門へ急げ！', '#ffe04a');
      R.midBossDone(e);
    }
  }
  function stIdle(e, p, dx, ad, t) {
    faceTo(e, p);
    var sp = rage(e) ? 1.3 : 1;
    if (ad > 120) { e.vx = e.face * 1.2 * sp; e.fr = F('walk', (e.animT >> 3) % 4); }
    else if (ad < 34) { e.vx = -e.face * 1.1 * sp; e.fr = F('walk', 3 - ((e.animT >> 3) % 4)); }
    else { e.vx *= 0.7; e.fr = F('stance', (e.animT >> 4) % 2); }
    if (e.gHits >= (rage(e) ? 3 : 4)) { startGuard(e); return; }
    if (e.cd > 0) { e.cd--; return; }
    choose(e, p, ad);
  }
  function choose(e, p, ad) {
    var r = rage(e), air = !p.ground && p.y < GY - 26, w = [], tot = 0, k, i;
    function add(name, wt) { if (wt > 0) { if (name === e.last) wt *= 0.3; w.push([name, wt]); tot += wt; } }
    if (air && ad < 80) { add('combo', 3); add('heavy', 2); }
    else if (ad < 60) { add('combo', 4); add('heavy', 2.5); add('leap', r ? 1 : 0); }
    else if (ad < 160) { add('charge', 3); add('flask', 2.5); add('heavy', 1); add('leap', r ? 2.5 : 0); }
    else { add('flask', 3.5); add('charge', 3); add('leap', r ? 2.5 : 0); }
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
    var p = G.pl, A = arena(e), i;
    e.stT++; e.animT++;
    if (e.invul > 0) e.invul--;
    if (e.gT > 0 && --e.gT === 0) e.gHits = 0;
    e.warn = false;
    for (i = 0; i < e.trail.length; i++) e.trail[i].t++;
    if (e.trail.length) e.trail = e.trail.filter(function (q) { return q.t < q.life; });
    if (rage(e) && e.st !== 'die' && e.animT % 5 === 0) aura(e, 1);
    if (e.pending && (e.st === 'idle' || e.st === 'hurt' || e.st === 'guard')) { e.pending = false; go(e, 'roar'); }
    if (G.state === 'talk') { e.vx = 0; if (e.st === 'intro') e.fr = F('idle', (G.t >> 4) % 4); }
    else ST[e.st](e, p, p.x - e.x, Math.abs(p.x - e.x), e.stT, A);
    e.vy = Math.min(9, e.vy + 0.45); X.moveBody(e);
    if (!(e.st === 'die' && e.q.leaveT != null)) e.x = clamp(e.x, A[0] + 12, A[1] - 12);
    if (e.y > R.H + 60) { e.y = GY; e.vy = 0; }
  }
  function icon(e) { return e.st === 'die' ? 2 : e.st === 'hurt' || e.st === 'stagger' ? 2 : e.mvName === 'laugh' ? 3 : rage(e) || e.st === 'roar' ? 1 : 0; }
  function init(e) {
    e.w = 20; e.h = 42; e.hp = e.max = HP; e.exp = 200; e.armor = true;
    e.phase = 1; e.st = 'intro'; e.stT = 0; e.cd = 60; e.q = {}; e.mv = null; e.mvName = ''; e.last = '';
    e.gHits = 0; e.gT = 0; e.gp = 0; e.trail = []; e.fr = null; e.warn = false; e.pending = false; e.animT = 0; e.fade = 0; e.landed = 0;
    e.onHit = onHit; e.afterHit = afterHit; e.onKill = onKill; e.upd = update; e.draw = draw;
    e.talkWho = 'noma'; e.iconOf = icon; e.iconImg = 'nomaIcons'; e.iconData = window.REBELL_NOMA;
    return true;
  }

  // ---- 絵（1 倍で描く）----
  function put(g, c, x, y, face, f) {
    var k = f.k || 1;
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale((face < 0 ? -1 : 1) * k, k);
    g.drawImage(c, -f.ox, -f.oy); g.restore();
  }
  function draw(g, e, cam) {
    if (!SP()) return;
    var f = e.fr || F('idle', 0), x = Math.round(e.x - cam), y = Math.round(e.y), i, tr;
    for (i = 0; i < e.trail.length; i++) { tr = e.trail[i]; g.globalAlpha = 0.42 * (1 - tr.t / tr.life); put(g, R.tinted(tr.f, '#ff5ab8'), tr.x - cam, tr.y, tr.face, tr.f); }
    g.globalAlpha = 1 - (e.fade || 0);
    if (G.state === 'gameover' && e.st !== 'die') f = F('win', 1 + ((G.t >> 4) % 2));
    put(g, e.flash > 0 && (e.flash >> 1) % 2 === 0 ? R.tinted(f, '#ffffff') : f.c, x, y, e.face, f);
    if (rage(e) && e.st !== 'die') { g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.16 + 0.08 * Math.sin(G.t * 0.2); put(g, R.tinted(f, '#ff4ab0'), x, y, e.face, f); g.restore(); }
    g.globalAlpha = 1;
    if (e.st === 'guard') {
      g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.5 + 0.25 * Math.sin(G.t * 0.5);
      for (i = -4; i <= 4; i++) { g.fillStyle = i % 2 ? '#ffc0e4' : '#ffffff'; g.fillRect(Math.round(x + e.face * (15 - Math.abs(i))) - 1, Math.round(y - 24 + i * 4.4), 2, 4); }
      g.restore();
    }
    if (e.warn && (G.t >> 2) % 2) {
      var hy = Math.round(e.y - e.h - 18);
      g.fillStyle = '#ff3048'; g.fillRect(x - 1, hy, 3, 7); g.fillRect(x - 1, hy + 9, 3, 3); g.fillStyle = '#ffd0d6'; g.fillRect(x, hy + 1, 1, 5);
    }
  }

  // ---- 会話の場面に立つ二人（55_render.js が、敵のあとに呼ぶ）----
  //   機兵の工房の立ち聞き（gaiden_forge の imp: 'in' の台詞から imp: 'out' の台詞まで）: 奥で角崎卿と野間舌卿が向かい合って話す。黒瀬は物陰から聞く
  //   中ボスのあと（gaiden_noma_end の kado: 'in' の台詞から）: 角崎卿が野間舌卿のうしろに現れる。会話が終わると、紫の花びらになって消える
  function stand(g, who, x, cam, face, a, t, walk, fr) {      // fr = 決まったコマを描くとき（角崎卿の所作・花びら）
    var S = R.SPR[who]; if (!S || a <= 0) return;
    var f = fr || (walk ? S.walk[(t >> 3) % S.walk.length] : (S.idle[(t >> 4) % S.idle.length])), y = X ? (X.floorAt(x) || GY) : GY;
    g.globalAlpha = a; put(g, f.c, x - cam, y, face, f); g.globalAlpha = 1;
  }
  // 角崎卿の所作（2026-12-13 の夕方: ユーザーが作り直した 80 コマ。R.SPR.kado は「動きの名前 → 4 コマ」）
  //   自分の台詞のあいだ、表情に合った所作を はじめから順に見せて、最後のコマで止まる。花びらの中から現れて、花びらになって去る（exit の 4 コマ）
  var KGEST = { elegant: ['declare', [0, 1, 2]], pleased: ['laugh', [0, 1, 2]], scheme: ['laugh', [0, 1]], think: ['laugh', [0, 1]], dark: ['turn', [0, 1]] };
  function kadoPose(tk) {
    var S = R.SPR.kado, ln = tk && tk.lines ? tk.lines[tk.i] : null, q;
    if (!S || !S.exit || !ln || ln.who !== 'kado') return null;
    if (ln.kado === 'in') return tk.t < 20 ? S.exit[3 - Math.min(3, (tk.t / 5) | 0)] : S.declare[tk.t < 28 ? 1 : 2];      // 花びらの中から現れて、手のひらを差し出す（「そこまでです」）
    q = KGEST[ln.face]; if (!q || !S[q[0]]) return null;
    return S[q[0]][q[1][Math.min(q[1].length - 1, (tk.t / 10) | 0)]];
  }
  function lineIdx(tk, key, val) { for (var i = 0; i < tk.lines.length; i++) if (tk.lines[i][key] === val) return i; return -1; }
  var forge = null, kadoOut = null;
  function drawProps(g, cam) {
    if (!X) X = R.GX;
    var tk = G.talk, p = G.pl, i0, i1, a, u;
    // 工房の立ち聞き
    if (tk && tk.key === 'gaiden_forge') {
      i0 = lineIdx(tk, 'imp', 'in'); i1 = lineIdx(tk, 'imp', 'out');
      if (!forge || forge.tk !== tk) forge = { tk: tk, x: p.x + 150 };
      // 出る・去るの具合は、会話の進み（何行目か・その行の経過 tk.t）で決める（描いた回数には頼らない）
      if (i0 >= 0 && tk.i >= i0 && !(i1 >= 0 && tk.i > i1)) {
        var wk = i1 >= 0 && tk.i === i1, off = wk ? tk.t * 0.8 : 0;
        a = (tk.i > i0 ? 1 : Math.min(1, tk.t / 24)) * (wk ? Math.max(0, 1 - Math.max(0, tk.t - 24) / 50) : 1);      // 去るときは、少し歩いてから薄れる
        stand(g, 'kado', forge.x + off, cam, 1, a, tk.T, wk, wk ? null : kadoPose(tk));
        stand(g, 'noma', forge.x + 44 + off, cam, wk ? 1 : -1, a, tk.T + 20, wk);
      }
      return;
    }
    forge = null;
    // 中ボスのあと
    var e = G.boss && G.boss.type === 'noma' ? G.boss : null;
    if (e && e.st === 'die' && e.q.kx != null) {
      if (tk && tk.key === 'gaiden_noma_end') {
        i0 = lineIdx(tk, 'kado', 'in');
        if (i0 >= 0 && tk.i >= i0) {
          if (e.q.kT === 0) { e.q.kT = 1; R.snd('switch'); X.burst(e.q.kx, GY - 24, 14, ['#c98bff', '#ffd0ff', '#ffffff'], 2.4, 24); }      // 現れた印（1 回だけ）
          stand(g, 'kado', e.q.kx, cam, -1, tk.i > i0 ? 1 : Math.min(1, tk.t / 8), tk.T, false, kadoPose(tk));
        }
      } else if (e.q.leaveT != null && e.q.kT > 0) {
        u = e.q.leaveT; a = Math.max(0, 1 - u / 36);
        if (u % 2 === 0 && a > 0) X.part(e.q.kx + rand(-10, 10), GY - rand(4, 44), rand(0.4, 1.6), rand(-1, -0.2), rand(18, 30), u % 4 ? '#c98bff' : '#ffd0ff', 2, 0, true);
        stand(g, 'kado', e.q.kx, cam, -1, Math.min(1, a * 2.2), G.t, false, R.SPR.kado && R.SPR.kado.exit ? R.SPR.kado.exit[Math.min(3, (u / 9) | 0)] : null);
      }
    }
  }

  R.Noma = { init: init, enter: enter, MV: MV, start: start, drawProps: drawProps, ok: function () { return !!R.SPR.noma; } };
})();
