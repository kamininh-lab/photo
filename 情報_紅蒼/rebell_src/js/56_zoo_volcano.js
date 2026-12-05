// 第2章 第2話（平川動物公園）だけの仕掛け: 桜島の噴火と、降ってくる隕石（2026-12-05）。
//   要望「さらに、桜島が噴火して隕石が落ちてくるギミックをこのステージのみ追加して」。
//   ユーザーの答え: 噴火は「道中だけ」（ボス戦では噴火しない）。隕石の性質は「落ちた所が燃える」「足場をこわす」
//   （「敵にも当たる」「灰が降る」は選ばれていない）。ステージの前の会話でふれる（65_talk.js の hirakawa）。画面の文字では「隕石」と呼ぶ。
//   噴火の間隔・隕石の数・前ぶれの長さ・ダメージ・絵は、すべて私の解釈。
//
//   S.volcano（40_stage.js の hirakawa）があるステージだけで動く。50_game.js（start・update）、55_render.js と 40_stage.js（描く）から呼ばれる。
//   噴火の流れ: 地鳴り（遠景の桜島の火口が赤く光り、画面が小さくゆれる。約 1.2 秒）→ どかん（噴煙と溶岩のしぶき）→ 隕石が 1 つずつ降ってくる
//   隕石: 落ちる所に、先に赤い印（輪と影と下向きの矢印）。左上から燃えながら斜めに落ちてくる（印が出てから 1 秒）。1 つめは自機をねらう。
//     当たると大きく吹き飛ぶ（自機だけ。敵には当たらない）。ダッシュ中は、空中の隕石を突きぬけられる（ジャスト回避になる）
//     ・地面や石の段に落ちると、その場所が 2 秒ほど燃える（踏むと熱い。跳び越えるか、ダッシュで駆けぬける）
//     ・木のデッキ（plats）や崩れる足場に落ちると、足場がこわれて 5 秒ほど消える（上の宝箱は下へ落ちる。上にいた敵も落ちる）
//     ・お堀に落ちると、水しぶきを上げて沈む。ゴンドラは通りぬける
//     ・隕石は、印の所にだけ落ちる（途中の足場には当たらない）。印の所の足場が先にこわれたら、印は下の地面へ移る
//   お堀に落とされると助からないので、お堀の上（ゴンドラ・崩れる足場・デッキ・跳んでいる途中）にいる間は自機をねらわず、
//     自機の近くのお堀の上にも落とさない。ねらって こわすのは、下に地面のある足場だけ（いばらの上の崩れる足場は、こわれることがある）
//   木のデッキは、こわせるように、地形の絵（40_stage.js の buildZoo）には描かず、ここで毎フレーム描く
//   （drawBack。夕焼けの色をかぶせる前に描くので、見た目は前と同じ）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, clamp = R.clamp, rand = R.rand, PI = Math.PI, GY = R.GY;
  var X = null;                 // 50_game.js が貸してくれる部品（R.GX）
  var WATER = 222;              // お堀の水面（40_stage.js の buildZoo の水面の線）
  var CRATER_X = 300, CRATER_Y = 74;      // 遠景の桜島の火口（buildDayFar の峰は 360, 74。遠景は 60 ドット左へずらして描かれる）
  var RUMBLE = 72;              // 地鳴りの長さ
  var T_FALL = 60;              // 印が出てから落ちるまで
  var VX = 1.4, VY0 = 2.6, GM = 0.06;      // 隕石の速さ（左上から斜めに。少しずつ速くなる）
  var DROP = T_FALL * VY0 + GM * T_FALL * (T_FALL - 1) / 2;      // T_FALL フレームで落ちる高さ（50_game.js の updShots は、動かしてから速さを足す）
  var SPAWN_GAP = 22, FIRE_LIFE = 130, BREAK_T = 300, DMG = 12, FIRE_DMG = 10, FIRE_W = 30, SAFE = 100;
  var BP = null;                // 木のデッキを描く筆（背景のキャンバス用）

  function gx() { if (!X) X = R.GX; return X; }
  // 1 度だけの案内。ほかの案内が出たばかりなら、次の機会に回す（force = すぐ出す）
  function hint(key, str, col, force) {
    var H = G.tHint || (G.tHint = {});
    if (H[key] || (!force && G.toast && G.toast.t < 100)) return;
    H[key] = true; gx().toast(str, col || '#ffe04a');
  }
  function overWater(x) { return !gx().groundAt(x); }      // お堀の上（下に地面がない。石の段は、どれも地面の上）

  // ステージの始め・やり直し（50_game.js の R.startStage から。どのステージでも呼ばれる）
  function start(S, fromCp) {
    (S.platRects || []).forEach(function (q) { q.gone = 0; });      // こわれた木のデッキは、元にもどす（S.platRects は毎回同じものを使う）
    G.volc = S.volcano ? { next: fromCp ? 300 : (S.volcano.first || 360), ph: 'idle', pt: 0, left: 0, sp: 0, aimNext: false, count: 0, fires: [], lava: [], puffs: [], glow: 0 } : null;
  }

  // x の所で、上から落ちてきた物が最初に当たる面（木のデッキ・崩れる足場・石の段・地面。どれもなければ、お堀の水面）。
  //   below = この高さより下の面だけを見る（落ちている途中の物が、頭の上で元にもどった足場へ吸い上げられないように）
  function surfaceAt(x, below) {
    var best = null, L = G.S.platRects || [], C = G.crumbles || [], B = G.S.blockRects || [], i, q, lim = below == null ? -1e9 : below - 0.5;
    function take(y, kind, ref) { if (y >= lim && (!best || y < best.y)) best = { y: y, kind: kind, ref: ref }; }
    for (i = 0; i < L.length; i++) { q = L[i]; if (!(q.gone > 0) && x >= q.x && x <= q.x + q.w) take(q.y, 'deck', q); }
    for (i = 0; i < C.length; i++) { q = C[i]; if (!(q.gone > 0) && x >= q.x && x <= q.x + q.w) take(q.y, 'crumble', q); }
    for (i = 0; i < B.length; i++) { q = B[i]; if (x >= q.x && x <= q.x + q.w) take(q.y, 'block', q); }
    if (gx().groundAt(x)) take(GY, 'ground', null);
    return best || { y: WATER, kind: 'water', ref: null };
  }

  // ---- 隕石（G.shots に入れる。動かすのは 50_game.js の updShots、描くのは 55_render.js の drawShot → meteorDraw） ----
  function spawnMeteor(aimed) {
    var p = G.pl, lo = G.cam.x + 40, hi = G.cam.x + R.W - 26, xs = [], i, k, tx = null, x, cand, q, pw = overWater(p.x);
    if (G.S.boss) hi = Math.min(hi, G.S.boss.arena[0] - 10);      // ボスの広場には落とさない
    if (hi < lo) return;
    for (i = 0; i < G.shots.length; i++) if (G.shots[i].type === 'meteor') xs.push(G.shots[i].tx);
    function ok(x) {
      var k2 = surfaceAt(x).kind;
      for (var j = 0; j < xs.length; j++) if (Math.abs(xs[j] - x) < 44) return false;      // ほかの隕石とは 44 ドットはなす
      if ((k2 === 'deck' || k2 === 'crumble') && overWater(x)) return false;      // お堀の上の足場は、こわさない（渡っている途中で道が消えると助からない）
      return !(Math.abs(x - p.x) < SAFE && (pw || overWater(x)));      // お堀の上の自機の近く・自機の近くのお堀の上には落とさない
    }
    if (aimed && !pw) { x = clamp(p.x + clamp(p.vx, -3, 3) * 16, lo, hi); if (!overWater(x)) tx = x; }      // 1 つめ: 自機の少し先（足もとが地面のときだけ）
    if (tx === null) {      // ほか: 画面のどこか。ときどき、映っている「下に地面のある足場」をねらう
      cand = (G.S.platRects || []).concat(G.crumbles || []).filter(function (c) { var m = c.x + c.w / 2; return !(c.gone > 0) && m > lo && m < hi && !overWater(m); });
      for (k = 0; k < 40 && tx === null; k++) {
        if (cand.length && Math.random() < 0.4) { q = cand[(Math.random() * cand.length) | 0]; x = clamp(q.x + 6 + Math.random() * Math.max(0, q.w - 12), lo, hi); }
        else x = rand(lo, hi);
        if (ok(x)) tx = x;
      }
      if (tx === null) return;      // 落とせる所がない（この 1 つは降らない）
    }
    dropAt(tx); R.snd('whoosh');
  }
  // tx の所へ隕石を 1 つ落とす（印の所の面の高さから逆算して、ちょうど T_FALL フレームで着くように置く）
  function dropAt(tx) {
    var ty = surfaceAt(tx).y;
    return gx().shoot({ type: 'meteor', x: tx - VX * T_FALL, y: ty - DROP, vx: VX, vy: VY0, g: GM, tx: tx, life: T_FALL + 60, dmg: DMG, big: true, upd: meteorUpd, draw: meteorDraw });
  }
  function meteorUpd(s, p, pb) {
    var sf;
    gx();
    if (s.t >= T_FALL) s.vx = 0;      // 印の真上まで来たら、まっすぐ落ちる（印の所の足場がこわれて、下へ抜けるとき）
    if (s.t % 2 === 0 && s.y > -10) X.part(s.x - s.vx * 2 + rand(-1.5, 1.5), s.y - s.vy * 2 + rand(-1.5, 1.5), rand(-0.3, 0.3), rand(-0.6, 0), rand(10, 18), s.t % 4 ? '#ff8a2a' : '#ffd36a', 2, 0, true);      // 火の粉の尾
    if (R.overlap({ x: s.x - 6, y: s.y - 6, w: 12, h: 12 }, pb)) {      // 空中で、自機にぶつかった
      if (p.st === 'dash' || p.st === 'special' || p.st === 'cross') X.hurtPlayer(DMG, 1, true);      // ダッシュ中は突きぬける（hurtPlayer はジャスト回避にするだけで、痛くない）
      else if (!(p.inv > 0)) { blast(s, s.x, s.y, 'air', null, p, pb); return false; }
    }
    sf = surfaceAt(s.tx, s.y - (s.vy - s.g));      // 前のフレームの高さより下の面
    if (s.y >= sf.y) blast(s, s.tx, sf.y, sf.kind, sf.ref, p, pb);
    return false;      // 痛みは blast で与える
  }
  function blast(s, x, y, kind, ref, p, pb) {
    var k;
    s.dead = true;
    if (kind === 'water') {      // お堀: 水しぶきと湯気
      X.burst(x, WATER - 2, 22, ['#a8e8f8', '#ffffff', '#5ab0d8'], 3.4, 26, 0.2); R.snd('land');
      for (k = 0; k < 10; k++) X.part(x + rand(-8, 8), WATER - 2, rand(-0.4, 0.4), rand(-1.4, -0.4), rand(20, 34), '#e0e0e8', 3, -0.01);
      return;
    }
    X.fx({ type: 'boom', x: x, y: y - 8, life: 16, r: 26 }); X.burst(x, y - 4, 16, ['#ff6a2a', '#ffd36a', '#ff3048', '#ffffff'], 3.2, 26, 0.18);
    X.shake(4); R.snd('explosion');
    // 爆風: 地面に落ちたら、落ちた所の上側。空中で自機にぶつかったら、ぶつかった所のまわり
    if (R.overlap(kind === 'air' ? { x: x - 16, y: y - 16, w: 32, h: 32 } : { x: x - 22, y: y - 34, w: 44, h: 36 }, pb)) X.hurtPlayer(DMG, p.x >= x ? 1 : -1, true);
    if (kind === 'deck' || kind === 'crumble') breakPlat(ref, kind);
    else if (kind === 'ground' || kind === 'block') addFire(x, y);
  }
  // 足場がこわれる: 5 秒ほど消える（崩れる足場は 50_game.js の updGimmicks が、木のデッキは update が元にもどす）
  function breakPlat(q, kind) {
    var k, it, cols = kind === 'deck' ? ['#a8703c', '#e0b078', '#6a4420'] : ['#5a3a22', '#c89060', '#8a6040'];
    if (kind === 'crumble') q.t = 0;
    q.gone = BREAK_T; R.snd('hit_heavy');
    for (k = 0; k < 14; k++) X.part(q.x + rand(0, q.w), q.y + rand(0, 6), rand(-1.8, 1.8), rand(-2.8, -0.4), rand(24, 40), cols[k % 3], 2, 0.25);      // 木くず
    for (k = 0; k < G.items.length; k++) {      // 上にあった宝箱は、下へ落ちる（宝箱の y は底。拾う物の「loose」は中心で着地するので使わない）
      it = G.items[k];
      if (it.type === 'chest' && !it.fall && it.x > q.x - 4 && it.x < q.x + q.w + 4 && Math.abs(it.y - q.y) < 3) { it.fall = true; it.fvy = 0; }
    }
    hint('vBreak', '隕石で足場がこわれた！ ― しばらくすると元にもどる');
  }
  function addFire(x, y) {
    var v = G.volc; if (!v) return;
    v.fires.push({ x: x, y: y, w: FIRE_W, t: 0, life: FIRE_LIFE });
    hint('vFire', '隕石の落ちた所が燃えている ― 火が消えるまで踏まないで');
  }

  // ---- 遠景の噴煙と溶岩のしぶき（火口からの位置で持つ。遠景といっしょに、ゆっくり流れる） ----
  function puff(v, r, sp) { v.puffs.push({ dx: rand(-3, 3), dy: rand(-4, 0), vx: rand(0.12, 0.4) * sp + 0.08, vy: -rand(0.35, 0.8) * sp - 0.15, r: r, vr: rand(0.05, 0.12), t: 0, life: Math.round(rand(150, 260)), c: Math.random() < 0.5 ? 0 : 1 }); }
  function lava(v, n, sp) { for (var k = 0; k < n; k++) v.lava.push({ dx: rand(-2, 2), dy: -2, vx: rand(-1.1, 1.1) * sp, vy: -rand(1.4, 3.0) * sp, t: 0, life: Math.round(rand(34, 60)) }); }
  function erupt(v, cfg) {      // どかん: 噴煙が太く上がり、溶岩が飛ぶ。ここから隕石が降りはじめる
    var p = G.pl, k;
    v.ph = 'fall'; v.pt = 0; v.count++; v.glow = 1.6;
    v.left = cfg.n2 && p.x >= (cfg.x2 || 0) ? cfg.n2 : cfg.n || 3; v.sp = 26; v.aimNext = true;
    X.shake(6); G.flash = Math.max(G.flash, 0.22); R.snd('explosion');
    for (k = 0; k < 10; k++) puff(v, 5 + Math.random() * 5, 0.45 + Math.random() * 0.3);
    lava(v, 34, 1);
    hint('vErupt', '桜島が噴火！ ― 隕石が降ってくる。赤い印から離れて！', '#ff9a5a', true);
  }

  // 毎フレーム（50_game.js の R.updatePlay から。S.volcano のステージだけ）
  function update(X0) {
    X = X0 || gx();
    var v = G.volc, S = G.S, cfg = S.volcano, p = G.pl, i, q, f, it, sf;
    if (!v || !cfg) return;
    // こわれた木のデッキが、元にもどる
    (S.platRects || []).forEach(function (d) { if (d.gone > 0 && --d.gone === 0) X.burst(d.x + d.w / 2, d.y, 8, ['#e0b078', '#ffffff'], 1.4, 14); });
    // こわれた足場から落ちる宝箱
    for (i = 0; i < G.items.length; i++) {
      it = G.items[i]; if (!it.fall) continue;
      it.fvy = Math.min(7, it.fvy + 0.25); it.y += it.fvy; sf = surfaceAt(it.x, it.y - it.fvy);
      if (it.y >= sf.y) {
        if (sf.kind === 'water') { it.dead = true; X.burst(it.x, WATER - 2, 12, ['#a8e8f8', '#ffffff'], 2.2, 20, 0.2); }
        else { it.y = sf.y; it.fall = false; X.burst(it.x, it.y - 2, 8, ['#c8a878', '#8a7058'], 1.6, 16, 0.1); }
        R.snd('land');
      }
    }
    // 燃えている所: 踏むと熱い（跳び越えるか、ダッシュで駆けぬける。いばらと同じ決まり）
    for (i = 0; i < v.fires.length; i++) {
      f = v.fires[i]; f.t++;
      if (f.t % 3 === 0) X.part(f.x + rand(-f.w / 2, f.w / 2), f.y - rand(2, 8), rand(-0.2, 0.2), rand(-1.4, -0.6), rand(10, 18), f.t % 2 ? '#ff8a2a' : '#ffd36a', 1, 0, true);
      if (f.t < f.life - 16 && p.ground && Math.abs(p.y - f.y) < 2 && Math.abs(p.x - f.x) < f.w / 2 + 2 && !(p.inv > 0) && p.st !== 'dash' && p.st !== 'special' && p.st !== 'cross') {
        if (X.hurtPlayer(FIRE_DMG, p.x >= f.x ? 1 : -1, false)) p.vy = -4.5;
      }
    }
    v.fires = v.fires.filter(function (o) { return o.t < o.life; });
    // 遠景の噴煙・溶岩・火口の光
    for (i = 0; i < v.lava.length; i++) { q = v.lava[i]; q.t++; q.dx += q.vx; q.dy += q.vy; q.vy += 0.07; }
    v.lava = v.lava.filter(function (o) { return o.t < o.life; });
    for (i = 0; i < v.puffs.length; i++) { q = v.puffs[i]; q.t++; q.dx += q.vx; q.dy += q.vy; q.vy *= 0.995; q.r += q.vr; }
    v.puffs = v.puffs.filter(function (o) { return o.t < o.life; });
    if (v.ph !== 'rumble') v.glow = Math.max(0, v.glow - 0.012);
    // ボスが現れたら、噴火はおしまい（道中だけ）。落ちてくる途中の隕石も消す
    if (G.boss) {
      v.ph = 'idle'; v.left = 0; v.next = 1e9;
      if (G.shots.some(function (s) { return s.type === 'meteor'; })) G.shots = G.shots.filter(function (s) { return s.type !== 'meteor'; });
      return;
    }
    // 噴火の段取り: 待つ → 地鳴り → どかん → 隕石を 1 つずつ
    var on = G.state === 'play' && !G.bossDefeated && !G.cross && p.x < (cfg.until || 1e9);
    if (v.ph === 'idle') {
      if (on && --v.next <= 0) { v.ph = 'rumble'; v.pt = 0; R.snd('fire'); }
    } else if (v.ph === 'rumble') {
      v.pt++; X.shake(1.2); v.glow = Math.min(1, v.glow + 0.03);
      if (v.pt % 6 === 0) puff(v, 3 + Math.random() * 2, 0.25);      // 火口から黒い煙が出はじめる
      if (v.pt % 4 === 0) lava(v, 1, 0.5);
      if (v.pt === 36) R.snd('fire');
      if (v.pt >= RUMBLE) erupt(v, cfg);
    } else if (v.ph === 'fall') {
      v.pt++;
      if (v.left > 0 && --v.sp <= 0) { spawnMeteor(v.aimNext); v.aimNext = false; v.left--; v.sp = SPAWN_GAP; }
      if (v.left <= 0) { v.ph = 'idle'; v.next = Math.round(rand(cfg.gap[0], cfg.gap[1])); }
    }
  }

  // ---- 描く ----
  // 遠景（40_stage.js の R.drawDay から。遠景の桜島のすぐ後、中景より前）。cx = 画面の上の火口の x
  function drawFar(g, cx, t) {
    var v = G.volc, i, q, a, cy = CRATER_Y, gl, gr;
    if (!v) return;
    for (i = 0; i < v.puffs.length; i++) {      // 噴煙（黒っぽい灰色。風で右へ流れる）
      q = v.puffs[i]; a = Math.min(1, q.t / 12) * (1 - q.t / q.life);
      g.globalAlpha = 0.85 * a; g.fillStyle = q.c ? '#6a5a66' : '#4a3e4c';
      g.beginPath(); g.ellipse(Math.round(cx + q.dx), Math.round(cy + q.dy), q.r, q.r * 0.8, 0, 0, PI * 2); g.fill();
    }
    g.globalAlpha = 1;
    gl = Math.min(1.6, v.glow + (v.ph === 'rumble' ? 0.15 * Math.sin(t * 0.5) : 0));
    if (gl > 0.02) {      // 火口の赤い光
      gr = g.createRadialGradient(cx, cy + 2, 0, cx, cy + 2, 8 + 14 * gl);
      gr.addColorStop(0, 'rgba(255,230,140,' + Math.min(1, 0.95 * gl) + ')'); gr.addColorStop(0.4, 'rgba(255,110,50,' + Math.min(1, 0.7 * gl) + ')'); gr.addColorStop(1, 'rgba(255,60,40,0)');
      g.fillStyle = gr; g.fillRect(cx - 40, cy - 38, 80, 76);
    }
    for (i = 0; i < v.lava.length; i++) { q = v.lava[i]; g.fillStyle = (q.t >> 2) % 2 ? '#fff0a0' : '#ff8a3a'; g.fillRect(Math.round(cx + q.dx), Math.round(cy + q.dy), 2, 2); }
  }
  // 背景（55_render.js の renderBack から。地形の絵のすぐ後、夕焼けの色をかぶせる前）: 木のデッキ
  function drawBack(bg, cam, oy) {
    var L = G.S.platRects || [], i, q, k;
    if (!BP || BP.ctx !== bg) BP = R.painter(bg);
    BP.ox = -cam; BP.oy = oy;
    for (i = 0; i < L.length; i++) {
      q = L[i]; if (q.x + q.w < cam - 24 || q.x > cam + R.W + 24) continue;
      if (q.gone > 0) {      // こわれている: 折れた支柱と、点線の跡（もどってくる所。崩れる足場と同じ見せ方）。もどる直前は、うすく点滅して知らせる
        BP.rect(q.x + 4, q.y + 9, 3, 7, '#5a3a20'); BP.rect(q.x + q.w - 7, q.y + 9, 3, 7, '#5a3a20');
        if (q.gone < 60) { if ((G.t >> 2) % 2) { bg.globalAlpha = 0.45; R.zooDeck(BP, q.x, q.y, q.w); bg.globalAlpha = 1; } }
        else if ((G.t >> 3) % 2) for (k = 0; k < q.w; k += 6) BP.rect(q.x + k, q.y, 3, 1, 'rgba(255,200,120,.45)');
        continue;
      }
      R.zooDeck(BP, q.x, q.y, q.w);
    }
  }
  // 背景（夕焼けの色をかぶせた後）: 噴火のときの火口の光を、空に うすく広げる（夕焼けの色で沈まないように）
  function drawGlow(bg, cam, oy) {
    var v = G.volc, cx, cy = CRATER_Y, gl, rr, gr;
    if (!v || v.glow <= 0.02) return;
    cx = -Math.round(cam * 0.04) % 960 + CRATER_X; gl = Math.min(1.6, v.glow); rr = 24 + 30 * gl;
    bg.save(); bg.globalCompositeOperation = 'lighter';
    gr = bg.createRadialGradient(cx, cy, 0, cx, cy, rr);
    gr.addColorStop(0, 'rgba(255,140,60,' + Math.min(0.4, 0.28 * gl) + ')'); gr.addColorStop(1, 'rgba(255,60,30,0)');
    bg.fillStyle = gr; bg.fillRect(cx - rr, cy - rr, rr * 2, rr * 2);
    bg.restore();
  }
  // 主人公の後ろ（55_render.js の renderMid から）: 隕石の落ちる所の赤い印と、燃えている所
  function drawMid(g, cam) {
    var v = G.volc, i, s, f, x, y, u, on, k, h, fade;
    if (!v) return;
    for (i = 0; i < G.shots.length; i++) {
      s = G.shots[i]; if (s.type !== 'meteor') continue;
      u = clamp(s.t / T_FALL, 0, 1); x = Math.round(s.tx - cam); y = Math.round(surfaceAt(s.tx, s.y).y);
      on = (G.t >> (u > 0.7 ? 1 : 2)) % 2;
      g.save();
      g.globalAlpha = 0.3 + 0.45 * u; g.fillStyle = '#2a0a10'; g.beginPath(); g.ellipse(x, y - 1, 4 + 12 * u, 1.5 + 2.5 * u, 0, 0, PI * 2); g.fill();      // 近づくほど濃く大きくなる影
      g.globalAlpha = 0.8 + 0.2 * on; g.strokeStyle = on ? '#ff3048' : '#ffffff'; g.lineWidth = 2; g.beginPath(); g.ellipse(x, y - 1, 22 - 8 * u, 5 - u, 0, 0, PI * 2); g.stroke();      // 赤い輪（落ちる直前は速く点滅。下向きの矢印は meteorDraw が手前に描く）
      g.restore();
    }
    if (!v.fires.length) return;
    g.save();
    for (i = 0; i < v.fires.length; i++) {      // 焦げあと
      f = v.fires[i]; fade = f.t > f.life - 30 ? (f.life - f.t) / 30 : 1;
      g.globalAlpha = 0.5 * fade; g.fillStyle = '#1a0c0c'; g.beginPath(); g.ellipse(Math.round(f.x - cam), f.y, f.w / 2 + 2, 2.5, 0, 0, PI * 2); g.fill();
    }
    g.globalCompositeOperation = 'lighter';
    for (i = 0; i < v.fires.length; i++) {      // ゆらめく炎
      f = v.fires[i]; x = Math.round(f.x - cam); y = Math.round(f.y);
      fade = f.t < 10 ? f.t / 10 : f.t > f.life - 30 ? (f.life - f.t) / 30 : 1;
      for (k = -f.w / 2; k < f.w / 2; k += 3) {
        h = Math.max(1, Math.round((7 + 8 * Math.abs(Math.sin(G.t * 0.35 + k * 0.9 + f.x))) * fade * (1 - Math.abs(k) / (f.w * 0.8))));
        g.globalAlpha = 0.8 * fade; g.fillStyle = '#ff3a1a'; g.fillRect(x + k, y - h, 3, h);
        g.fillStyle = '#ff9a2a'; g.fillRect(x + k, y - Math.round(h * 0.65), 3, Math.round(h * 0.65));
        g.fillStyle = '#ffe04a'; g.fillRect(x + k + 1, y - Math.max(1, Math.round(h * 0.3)), 1, Math.max(1, Math.round(h * 0.3)));
      }
    }
    g.restore();
  }
  // 隕石（主人公の手前。55_render.js の drawShot から）。明るい夕焼けの空でも見えるよう、黒い煙の尾と、黄色く燃えるふちを付ける
  function meteorDraw(g, s, cam) {
    var x = Math.round(s.x - cam), y = Math.round(s.y), k, r, u, d, sp, ux, uy, L, ax, ay, on;
    // 落ちる所の下向きの矢印（主人公の体に隠れないよう手前に、頭より上に描く。輪と影は drawMid）
    u = clamp(s.t / T_FALL, 0, 1); on = (G.t >> (u > 0.7 ? 1 : 2)) % 2;
    ax = Math.round(s.tx - cam); ay = Math.round(surfaceAt(s.tx, s.y).y) - 48 - (on ? 2 : 0);
    g.fillStyle = '#2a0a10'; for (k = 0; k < 5; k++) g.fillRect(ax - 5 + k, ay + k + 1, 11 - 2 * k, 1); g.fillRect(ax - 2, ay - 6, 5, 7);      // 影のふち
    g.fillStyle = on ? '#ff3048' : '#ffffff'; for (k = 0; k < 5; k++) g.fillRect(ax - 4 + k, ay + k, 9 - 2 * k, 1); g.fillRect(ax - 1, ay - 6, 3, 6);
    if (y < -30) return;
    sp = Math.sqrt(s.vx * s.vx + s.vy * s.vy) || 1; ux = s.vx / sp; uy = s.vy / sp; L = Math.min(1.6, 0.6 + sp * 0.16);
    for (k = 7; k >= 1; k--) {      // 黒い煙の尾（速くなるほど長い）
      d = k * 6 * L; r = Math.round(2 + k * 0.8);
      g.globalAlpha = 0.5 * (1 - k / 8); g.fillStyle = k % 2 ? '#3a2a2e' : '#54424a';
      g.fillRect(Math.round(x - ux * d) - r, Math.round(y - uy * d) - r, r * 2, r * 2);
    }
    for (k = 5; k >= 1; k--) {      // 炎の尾
      d = k * 3.2 * L; r = Math.max(1, 6 - k);
      g.globalAlpha = 0.95 - k * 0.12; g.fillStyle = k < 2 ? '#fff0a0' : k < 4 ? '#ffb040' : '#ff5a2a';
      g.fillRect(Math.round(x - ux * d) - r, Math.round(y - uy * d) - r, r * 2, r * 2);
    }
    g.globalAlpha = 1;
    g.save(); g.globalCompositeOperation = 'lighter'; g.globalAlpha = 0.35; g.fillStyle = '#ff6a2a'; g.fillRect(x - 11, y - 9, 22, 18); g.fillRect(x - 9, y - 11, 18, 22); g.restore();      // 熱の光
    g.fillStyle = '#ff5a2a'; g.fillRect(x - 7, y - 5, 14, 10); g.fillRect(x - 5, y - 7, 10, 14);      // 燃えるふち
    g.fillStyle = '#ffd36a'; g.fillRect(x - 6, y - 4, 12, 8); g.fillRect(x - 4, y - 6, 8, 12);
    g.fillStyle = '#2a1410'; g.fillRect(x - 4, y - 4, 8, 8); g.fillRect(x - 5, y - 3, 10, 6); g.fillRect(x - 3, y - 5, 6, 10);      // 岩
    g.fillStyle = (s.t >> 2) % 2 ? '#ffb040' : '#ff5a2a'; g.fillRect(x - 3, y - 1, 3, 1); g.fillRect(x, y, 1, 3); g.fillRect(x + 1, y - 3, 2, 1);      // 赤く光るひび
    g.fillStyle = '#fff0a0'; g.fillRect(x + 3, y + 3, 2, 2);      // 落ちていく側の、白く焼けたふち
  }

  // 確かめる用: いますぐ地鳴りから始める（dropAt は、ねらいの決まりを通さずに 1 つ落とす）
  function now() { var v = G.volc; if (v && v.ph === 'idle') v.next = 1; }

  R.Sakurajima = { start: start, update: update, drawFar: drawFar, drawBack: drawBack, drawGlow: drawGlow, drawMid: drawMid, surfaceAt: surfaceAt, now: now, dropAt: dropAt, T_FALL: T_FALL, RUMBLE: RUMBLE };
})();
