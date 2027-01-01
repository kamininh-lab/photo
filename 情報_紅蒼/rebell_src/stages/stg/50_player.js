// 自機（元の 2461〜2928 行）: updatePlayer（移動・ショット・表情）、firePlayerShot、updatePBullets、killPlayer、tryBomb / updateBomb、
//   drawDragon（自機とボスで共用）、drawFace、playerFace、drawEmote、drawPlayer、drawPBullets、drawBombFx（75_update_hud.js から移した）
// [喜入] 作り替え（設計書の章 A）: 体力 = 竜の背の紅と蒼の HP（51_party.js）、前の席の子でショットが変わる（蒼 = まっすぐ速い連射 / 紅 = 広がる重い弾）、
//   ボム = 紅蒼交錯（ゲージ制）、背に二人を描く。幼竜の動き・表情・子龍・当たり判定（頭の中心・半径 1.3）は元のまま
/* ---------------- 自機 ---------------- */
function updatePlayer() {
  partyTick(); // [喜入] 切りかえの時計・薬の案内（51_party.js）
  if (!player.alive) {
    player.respawnT--;
    if (player.respawnT <= 0) {
      // [喜入] 残機は無い（二人とも倒れたら終わり）
      state = "gameover"; stateT = 0;
      rebellGameOver(); // [REBELL] REBELL のゲームオーバーの画面へ（90_rebell.js）
    }
    return;
  }
  if (player.inv > 0) player.inv--;
  if (player.muzzleT > 0) player.muzzleT--;
  // 表情・仕草のタイマー
  if (player.happyT > 0 && player.happyT < 9000) player.happyT--;
  if (player.hurtT > 0) player.hurtT--;
  if (player.surpriseT > 0) player.surpriseT--;
  if (player.angryT > 0) player.angryT--;
  if (player.sparkleT > 0) player.sparkleT--;
  if (player.dizzyT > 0) player.dizzyT--;
  if (player.munchT > 0) { player.munchT--; if (player.munchT % 10 === 9) sfx.munch(); }
  if (player.reliefT > 0) player.reliefT--;
  if (player.startleT > 0) player.startleT--;
  if (player.startleCd > 0) player.startleCd--;
  if (player.emote && --player.emote.t <= 0) player.emote = null;
  if (player.blinking > 0) {
    player.blinking--;
  } else if (--player.blinkT <= 0) {
    player.blinking = 6;
    player.blinkT = 120 + Math.floor(rand(0, 240));
  }
  // 視線: 近くのアイテム > いちばん近い敵やボス を目で追う
  if (frameCount % 6 === 0) {
    let tx = null, ty = 0, best = 60 * 60;
    for (const it of items) {
      const d = dist2(it.x, it.y, player.x, player.y);
      if (d < best) { best = d; tx = it.x; ty = it.y; }
    }
    if (tx === null) {
      const tg = nearestEnemyTo(player.x, player.y);
      if (tg) { tx = tg.x; ty = tg.y; }
    }
    if (tx === null) { player.lookX = 1; player.lookY = 0; }
    else {
      player.lookX = tx < player.x - 8 ? -1 : 1;
      player.lookY = ty < player.y - 12 ? -1 : ty > player.y + 12 ? 1 : 0;
    }
  }
  const px0 = player.x, py0 = player.y;

  const slow = keys.ShiftLeft || keys.ShiftRight;
  const spd = slow ? 0.8 : 1.8;
  let dx = 0, dy = 0;
  if (keys.ArrowLeft || keys.KeyA) dx -= 1;
  if (keys.ArrowRight || keys.KeyD) dx += 1;
  if (keys.ArrowUp || keys.KeyW) dy -= 1;
  if (keys.ArrowDown || keys.KeyS) dy += 1;
  if (dx && dy) { dx *= 0.7071; dy *= 0.7071; }
  player.x = clamp(player.x + dx * spd, 7, W - 7);
  player.y = clamp(player.y + dy * spd, 8, H - 7);

  // タッチのドラッグ移動 (相対)
  let touched = false;
  if (touchDX !== 0 || touchDY !== 0) {
    player.x = clamp(player.x + touchDX, 7, W - 7);
    player.y = clamp(player.y + touchDY, 8, H - 7);
    touchDX = 0; touchDY = 0;
    touched = true;
  }
  // 何もしていないとゆったり浮遊 (描画のみ・当たり判定は不変)
  if (dx === 0 && dy === 0 && !touched) player.idleT++;
  else player.idleT = 0;
  player.mdx = player.x - px0;
  player.mdy = player.y - py0;
  // ずっと何もしないと、うとうと居眠り (動くか撃つと「はっ!」と起きる)
  const wantFire = keys.KeyZ || keys.Space || touchActive || kbAutoFire;
  if (player.idleT > 0 && !wantFire) {
    if (++player.restT === 420) {
      player.sleepy = true;
      say(SATSUMA.tired, 70);
    }
  } else {
    if (player.sleepy) { player.surpriseT = 22; emote("excl", 30); }
    player.sleepy = false;
    player.restT = 0;
  }
  if (player.sleepy && frameCount % 50 === 0) emote("zzz", 48);

  trailPush(player.trail, player.x, player.y, 80);

  // 子龍オプション位置
  player.optPos = [];
  const optN = power >= 4 ? 2 : power >= 3 ? 1 : 0;
  for (let k = 0; k < optN; k++) {
    const idx = Math.min((k + 1) * 12, player.trail.length - 1);
    const p = player.trail.length ? player.trail[Math.max(0, idx)] : { x: player.x - 8, y: player.y };
    player.optPos.push({ x: p.x, y: p.y + (k === 0 ? -8 : 8) });
  }

  // ショット [喜入] 前の席の子で間隔が変わる（蒼 3f・紅 8f。元は 4f）。子龍は主弾と分けて、いつも 4f に 1 回（元の威力のまま）
  if (player.shotCd > 0) player.shotCd--;
  if (player.orbCd > 0) player.orbCd--;
  if (keys.KeyZ || keys.Space || touchActive || kbAutoFire) {
    if (player.shotCd <= 0) {
      player.shotCd = partyShotCd();
      firePlayerShot();
      player.muzzleT = player.shotCd + 2; // 連射中は口を開けっぱなしにする
      sfx.shot();
    }
    if (player.orbCd <= 0) { player.orbCd = 4; partyFireOrbs(); }
  }
}
// [喜入] 主弾の間隔: 蒼 = 3f（1 秒 20 回）、紅 = 8f（1 秒 7.5 回）
function partyShotCd() { return G.pl && G.pl.who === 'aoi' ? 3 : 8; }
// [喜入] 主弾。位置は (player.x + 6, player.y) からのずれ。kind: 'a' = 蒼（青い炎）/ 'k' = 紅（大きい炎）
//   蒼 = 一点に速く（速さ 6.0・r 1.6・貫通なし）。1 回の威力 P1 1.5 / P2 3 / P3 4 / P4 6
//   紅 = 広く重く（速さ 3.6・r 2.6・貫通 1 / 1 / 2 / 3）。P1 から 3 方向。1 回の威力 P1 6 / P2 9 / P3 16 / P4 20
function firePlayerShot() {
  const x = player.x + 6, y = player.y;
  if (G.pl && G.pl.who === 'aoi') {
    const mk = (ox, oy, dmg) => pBullets.push({
      x: x + ox, y: y + oy, vx: 6.0, vy: 0, r: 1.6, dmg, pierce: 0, hitSet: null, opt: false, kind: 'a',
    });
    if (power === 1) { mk(0, 0, 1.5); }
    else if (power === 2) { mk(0, -2, 1.5); mk(0, 2, 1.5); }
    else if (power === 3) { mk(0, -2.5, 1.5); mk(0, 2.5, 1.5); mk(1, 0, 1.0); }
    else { mk(1, -1.5, 1.5); mk(1, 1.5, 1.5); mk(0, -4.5, 1.5); mk(0, 4.5, 1.5); }
    return;
  }
  const pierce = power >= 4 ? 3 : power >= 3 ? 2 : 1;
  const mk = (ox, oy, ang, dmg) => pBullets.push({
    x: x + ox, y: y + oy, vx: Math.cos(ang) * 3.6, vy: Math.sin(ang) * 3.6, r: 2.6, dmg,
    pierce, hitSet: null, opt: false, kind: 'k',
  });
  if (power === 1) { mk(0, 0, 0, 4); mk(-1.5, 0, -0.16, 1); mk(-1.5, 0, 0.16, 1); }
  else if (power === 2) { mk(0, 0, 0, 5); mk(-1.5, 0, -0.16, 2); mk(-1.5, 0, 0.16, 2); }
  else if (power === 3) { mk(0, 0, 0, 6); mk(-1.5, 0, -0.14, 3); mk(-1.5, 0, 0.14, 3); mk(-1.5, 0, -0.28, 2); mk(-1.5, 0, 0.28, 2); }
  else { mk(0, -3, 0, 5); mk(0, 3, 0, 5); mk(-1.5, 0, -0.14, 3); mk(-1.5, 0, 0.14, 3); mk(-1.5, 0, -0.28, 2); mk(-1.5, 0, 0.28, 2); }
}
// 子龍も一緒に撃つ（元のまま: r 1.4・威力 1・速さ 4.5・まっすぐ）
function partyFireOrbs() {
  for (const o of player.optPos) {
    pBullets.push({ x: o.x + 3, y: o.y, vx: 4.5, vy: 0, r: 1.4, dmg: 1, pierce: 0, hitSet: null, opt: true });
  }
}
function updatePBullets() {
  for (let i = pBullets.length - 1; i >= 0; i--) {
    const b = pBullets[i];
    // [喜入] 蒼の弾（速さ 6）は、1 コマを 2 回に分けて当たりを見る（速い敵をすり抜けないように）。1 回目で当たれば 2 回目はしない
    const steps = b.kind === 'a' ? 2 : 1;
    let gone = false;
    for (let st = 0; st < steps && !gone; st++) {
      b.x += b.vx / steps; b.y += b.vy / steps;
      if (b.x > W + 10 || b.x < -12 || b.y < -8 || b.y > H + 8) gone = true;
      else gone = partyBulletHit(b);
    }
    if (gone) { pBullets.splice(i, 1); continue; }
    // 炎の残り火
    if (!b.opt && !b.ferry && particles.length < 350 && rng() < 0.07) { // [REBELL] Math.random() → rng()
      particles.push({ type: "spark", x: b.x - 3, y: b.y + rand(-1, 1), vx: -0.4, vy: rand(-0.2, 0.2), life: rand(6, 14), max: 14, c: b.kind === 'a' ? "#37a8ff" : "#ff7a20" });
    }
  }
}
// 自機弾 1 発の当たり（元の updatePBullets の中身）。弾が消えるなら true
function partyBulletHit(b) {
  let consumed = false;
  // 敵ヒット
  for (let j = enemies.length - 1; j >= 0; j--) {
    const e = enemies[j];
    if (b.hitSet && b.hitSet.has(e)) continue;
    if (hit(b.x, b.y, b.r, e.x, e.y, e.r)) {
      e.hp -= b.dmg;
      e.hitT = 2; // 被弾フラッシュ
      spark(b.x + 2, b.y, "#ffe8a0", 2, 0.8);
      if (e.hp <= 0) killEnemy(e, j);
      if (b.pierce > 0) {
        b.pierce--;
        (b.hitSet || (b.hitSet = new Set())).add(e);
      } else {
        consumed = true;
      }
      break;
    }
  }
  if (!consumed && boss && !boss.dying && !boss.entering && !boss.leaving) {
    if (hit(b.x, b.y, b.r, boss.x, boss.y, boss.r)) {
      if (boss.invul <= 0) {
        boss.hp -= b.dmg;
        boss.hitT = 2;
        sfx.hitBoss();
      }
      spark(b.x + 2, b.y, "#e0c0ff", 2, 0.8);
      consumed = true;
    } else {
      // 長い体にも当たる [喜入] 紅の弾は体でもそのまま、ほかは半分（元は「威力 − 1、最低 1」）。紅 = 体をけずる、蒼 = 頭をねらう
      for (const bp of bossBodyPoints(boss)) {
        if (hit(b.x, b.y, b.r, bp.x, bp.y, bp.r)) {
          if (boss.invul <= 0) { boss.hp -= b.kind === 'k' ? b.dmg : b.dmg * 0.5; boss.hitT = 2; }
          spark(b.x + 2, b.y, "#e0c0ff", 2, 0.8);
          consumed = true;
          break;
        }
      }
    }
  }
  return consumed;
}
// [喜入] 被弾。kind = 'bullet'（敵弾。省くとこれ）/ 'body'（雑魚の体）/ 'boss'（ボスの頭と体節）。
//   前の席の子の HP を「最大 HP の割合」で引く（敵弾・体当たり 25% = 4 発目で倒れる / ボス 34% = 3 回目で倒れる）。
//   前の子が倒れたら相棒に交代、二人とも倒れたら終わり（60f 後に REBELL のゲームオーバーへ）
function killPlayer(kind) {
  if (!player.alive || player.inv > 0) return;
  if (DEBUG.god) return; // [REBELL] 確認用の無敵（RB.Shooter.debug.god）
  const p = G.pl, c = p.chars[p.who], ow = partyOther(p.who), o = p.chars[ow];
  const dmg = RB.Ease.dmg(Math.ceil(c.max * (kind === 'boss' ? 0.34 : 0.25))); // [REBELL] 負けると少しやさしく（58_ease.js）
  rebellHit(); // [REBELL] 被弾をかぞえる（クリアの評価。90_rebell.js）
  chain = 0; chainT = 0;
  clearEBullets(false);
  if (G.stg) G.stg.dmg = (G.stg.dmg || 0) + dmg;
  c.hp = Math.max(0, Math.round(c.hp - dmg));
  player.happyT = 0; player.munchT = 0; player.sleepy = false; player.restT = 0;
  popup(player.x, player.y - 10, "-" + dmg, "#ff5868");
  if (c.hp > 0) {
    // 被弾 (まだ耐える)
    if (power > 2) power--; // [喜入] 被弾ではパワーは 2 までしか下がらない（1 まで落ちるのは、前の子が倒れて交代したときだけ）
    player.inv = 110;
    player.hurtT = 45; // 痛がり顔
    player.dizzyT = 110; // そのあと目を回す
    sayAs('tamarin', SATSUMA.ouch, 56, true);
    explosion(player.x, player.y, 1.2);
    spark(player.x, player.y, "#80ffd0", 10, 1.4);
    shake = 4;
    freezeT = Math.max(freezeT, 3);
    sfx.playerHit();
    return;
  }
  c.hp = 0; c.down = true;
  if (!o.down) {
    // 前の子が倒れた → 相棒が前へ
    p.who = ow;
    power = Math.max(1, power - 1);
    player.inv = 150;
    player.hurtT = 45; player.dizzyT = 110;
    riderSwapT = 12; riderCd = 0;
    RB.snd('switch');
    ringFx(player.x, player.y, 12, RIDER_COL[ow]);
    explosion(player.x, player.y, 1.2);
    spark(player.x, player.y, "#80ffd0", 10, 1.4);
    shake = 5;
    freezeT = Math.max(freezeT, 4);
    sfx.playerHit();
    sayAs('tamarin', 'おきて…！', 50, true);
    setTimeoutFrames(50, function () {
      if (state === "play" && player.alive && G.pl.who === ow) sayAs(ow, ow === 'aoi' ? '紅……！' : '蒼っ！', 60, true);
    });
    return;
  }
  // 二人とも倒れた
  player.alive = false;
  player.respawnT = 60;
  player.optPos = [];
  explosion(player.x, player.y, 2.2);
  spark(player.x, player.y, "#80ffd0", 16, 1.8);
  shake = 5;
  freezeT = Math.max(freezeT, 4);
  sfx.playerDie();
}
// [喜入] ボム = 紅蒼交錯。ゲージ 100 で 1 回・二人そろっているときだけ（CROSS_SOLO が true なら一人でも。威力は半分）。
//   効果は元のボムの数字のまま: 90f の間 敵弾を消す・無敵 150f 以上・敵ぜんぶ −40・ボス −60、12f ごと（8 回）に敵 −4・ボス −6。
//   交錯で倒した敵のぶんは、ゲージをためない（crossMute）。連鎖と得点は元のまま入る
function tryBomb() {
  if (!player.alive || bombT > 0) return;
  const p = G.pl, both = partyBoth();
  if (crossGauge < 100) { RB.snd('deny'); sayAs(p.who, 'まだ、たまってないよ', 50); return; }
  if (!both && !CROSS_SOLO) { RB.snd('deny'); sayAs('tamarin', 'ふたりで やるの！', 60); return; }
  crossGauge -= 100;
  crossHalf = !both;
  crossX = player.x; crossY = player.y;
  bombT = 90;
  player.inv = Math.max(player.inv, 150);
  player.dizzyT = 0; player.sleepy = false; player.restT = 0;
  if (both) {
    sayAs('kurenai', '紅蒼――', 40, true);
    setTimeoutFrames(20, function () { if (state === "play" && player.alive) sayAs('aoi', '――交錯！', 50, true); });
  } else sayAs(p.who, '交錯！', 50, true);
  crossMute = true;
  for (const e of enemies) e.hp -= crossHalf ? 20 : 40;
  for (let j = enemies.length - 1; j >= 0; j--) {
    if (enemies[j].hp <= 0) killEnemy(enemies[j], j);
  }
  crossMute = false;
  if (boss && !boss.dying && !boss.entering && !boss.leaving && boss.invul <= 0) boss.hp -= crossHalf ? 30 : 60;
  shake = 6;
  sfx.bomb();
  RB.snd('cross');
}
function updateBomb() {
  if (bombT <= 0) return;
  bombT--;
  clearEBullets(true);
  if (bombT % 12 === 0) {
    crossMute = true;
    for (const e of enemies) e.hp -= crossHalf ? 2 : 4;
    for (let j = enemies.length - 1; j >= 0; j--) {
      if (enemies[j].hp <= 0) killEnemy(enemies[j], j);
    }
    crossMute = false;
    if (boss && !boss.dying && !boss.entering && !boss.leaving && boss.invul <= 0) boss.hp -= crossHalf ? 3 : 6;
  }
}

const BODY_LINK = 4.6; // 幼竜の体節どうしの間隔 (px)
/* 龍の描画 (自機・ボス共用, スプライト) */
function drawDragon(trail, headX, headY, segs, headSpr, gap, finColor, yOff, wag, link) {
  yOff = yOff || 0;
  // link 指定時 (幼竜): 軌跡に沿って一定間隔 (px) で体節を並べる → 速く動いても体がちぎれない
  // [喜入] 道のりをたどる所は trailAt（51_party.js）に出した。軌跡が足りないときは、いちばん古い点から まっすぐ左へのばす（元は、最後の点に重ねていた）
  let pts = null;
  if (link) {
    pts = [];
    for (let i = 0; i < segs.length; i++) pts.push(trailAt(trail, link * (i + 1)));
  }
  for (let i = segs.length - 1; i >= 0; i--) {
    const idx = Math.min((i + 1) * gap, trail.length - 1);
    const p = pts ? pts[i] : trail.length ? trail[Math.max(0, idx)] : { x: headX, y: headY };
    // うれしいときは、しっぽの先ほど大きくふりふり (描画のみ)
    const wy = wag && i >= 2 ? Math.round(Math.sin(animT * 0.45 + i * 0.9) * wag * (i - 1) / 4) : 0;
    blit(segs[i], p.x, p.y + yOff + wy);
    // 後方へ流れる背びれ
    if (i % 2 === 0 && i < segs.length - 2) {
      const top = rnd(p.y + yOff + wy) - Math.floor(segs[i].height / 2);
      ctx.fillStyle = finColor || "#8fefb8";
      ctx.fillRect(rnd(p.x), top - 1, 1, 1);
      ctx.fillRect(rnd(p.x) - 1, top - 2, 1, 1);
    }
  }
  blit(headSpr, headX, headY + yOff);
}
/* 幼竜の表情づくり
   kind: look(ふだん・視線が動く) / blink / happy(^) / hurt(><) / wide(びっくり) / sparkle(キラキラ)
         uru(うるうる) / angry(きりっ) / dizzy(ぐるぐる) / sleepy(とろん) / cry(しくしく)
   ex, ey は瞳 (2x2) の左上。頭スプライトの上に数ドットだけ描き足す */
function drawFace(ex, ey, kind, lx, ly, open, blush) {
  const J = "#8fefb8", K = "#102818", WH = "#ffffff", LID = "#1f8f5f", BROW = "#0c5a3a", TEAR = "#8ad8ff";
  const px = (x, y, c) => { ctx.fillStyle = c; ctx.fillRect(ex + x, ey + y, 1, 1); };
  if (kind === "look") {
    // 黒目が気になる方 (敵・アイテム) を向く
    ctx.fillStyle = WH;
    ctx.fillRect(ex, ey, 2, 2);
    px(lx < 0 ? 0 : 1, ly < 0 ? 0 : 1, K);
  } else {
    ctx.fillStyle = J;
    ctx.fillRect(ex - 1, ey - 1, 4, 4); // 目のまわりを肌色でならしてから描く
    switch (kind) {
      case "hurt":    // ><
        px(-1, -1, K); px(2, -1, K); px(0, 0, K); px(1, 0, K); px(-1, 1, K); px(2, 1, K); break;
      case "happy":   // ^ にっこり
        px(0, 0, K); px(1, 0, K); px(-1, 1, K); px(2, 1, K); break;
      case "blink":   // 閉じたまぶた
        px(0, 1, LID); px(1, 1, LID); break;
      case "sleepy":  // とろんとした半目
        px(0, 0, LID); px(1, 0, LID); px(0, 1, WH); px(1, 1, K); break;
      case "wide":    // まんまるの目
        ctx.fillStyle = WH; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        px(0, 0, K); break;
      case "sparkle": // キラキラおめめ
        ctx.fillStyle = K; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        px(-1, -1, WH); px(1, 1, animT % 14 < 7 ? "#9ad8ff" : WH); break;
      case "uru":     // うるうる (大きな黒目に涙)
        ctx.fillStyle = WH; ctx.fillRect(ex - 1, ey - 1, 3, 3);
        ctx.fillStyle = K; ctx.fillRect(ex, ey, 2, 2);
        px(0, 0, animT % 10 < 5 ? WH : "#9ad8ff"); px(-1, 2, TEAR); break;
      case "angry":   // きりっ (つり眉)
        ctx.fillStyle = WH; ctx.fillRect(ex, ey, 2, 2);
        px(1, 1, K); px(-1, -1, BROW); px(0, -1, BROW); px(1, 0, BROW); break;
      case "dizzy": { // 目がぐるぐる
        ctx.fillStyle = WH; ctx.fillRect(ex, ey, 2, 2);
        const q = Math.floor(animT / 3) % 4;
        px(q === 1 || q === 2 ? 1 : 0, q >= 2 ? 1 : 0, K);
        // 頭の上を星がくるくる
        const a = animT * 0.25;
        px(2 + rnd(Math.cos(a) * 5), -5 + rnd(Math.sin(a) * 1.5), "#ffe23c");
        px(2 - rnd(Math.cos(a) * 5), -5 - rnd(Math.sin(a) * 1.5), "#fff8c0");
        break;
      }
      case "cry":     // しくしく (涙がぽろぽろ)
        px(0, 1, LID); px(1, 1, LID);
        px(0, 2 + Math.floor(animT / 6) % 3, TEAR); break;
    }
  }
  // ほっぺがぽっと染まる
  if (blush || kind === "happy" || kind === "sparkle" || kind === "uru") {
    ctx.fillStyle = "#ff9ab8";
    ctx.fillRect(ex + 4, ey + 2, 2, 1);
  }
  // 口 (開いた頭スプライトのときは描かない)
  if (!open) {
    if (kind === "happy") { ctx.fillStyle = "#b02c14"; ctx.fillRect(ex + 6, ey + 4, 2, 1); }       // にぱっ
    else if (kind === "wide") { ctx.fillStyle = "#b02c14"; ctx.fillRect(ex + 7, ey + 4, 1, 1); }  // ぽかん
  }
}
// いまの気持ち → 顔 (優先度順)
function playerFace() {
  if (state === "clear") return "happy"; // 討伐完了はいつでも笑顔
  if (player.hurtT > 0) return "hurt";
  if (player.startleT > 0 || player.surpriseT > 0) return "wide";
  if (player.dizzyT > 0) return "dizzy";
  if (player.reliefT > 0) return "uru";
  if (state === "clear" || player.happyT > 0) return "happy";
  if (player.sleepy) return animT % 130 < 104 ? "blink" : "sleepy";
  if (boss && boss.dying) return "sparkle";
  if (bombT > 0 || player.angryT > 0) return "angry";
  if (player.sparkleT > 0) return "sparkle";
  if (player.blinking > 0) return "blink";
  if (boss && !boss.entering && !boss.leaving) return "angry"; // ボス戦は真剣な顔
  return "look";
}
// 感情アイコン (x, y = アイコンの左下)
function drawEmo(kind, x, y) {
  const s = EMO[kind];
  ctx.drawImage(EMO_SHADOW[kind], x + 1, y - s.height + 1);
  ctx.drawImage(s, x, y - s.height);
}
function drawEmote(em, hx, hy) {
  const age = em.max - em.t;
  const ix = rnd(hx) + 3, iy = rnd(hy) - 8 - Math.min(3, age >> 1);
  if (em.t < 6 && em.t % 2 === 0) return;
  if (em.kind === "zzz") {
    drawEmo("zs", ix, iy + 1);
    if (age > 16) drawEmo("zb", ix + 5, iy - 3);
  } else {
    drawEmo(em.kind, ix, iy);
  }
}
// 幼竜の感情アイコン (敵弾より下・自機より上のレイヤー) [喜入] セリフの吹き出しは描かない（F が HUD の層に、speech と speechAnchor で描く）
function drawPlayerTalk() {
  if (!player.alive) return;
  if (player.emote) drawEmote(player.emote, player.x, player.y);
}
// [喜入] 竜の背の二人。席は riderPos（前 = 体を 8 ドットたどった所、後ろ = 15 ドット）。絵の下のまん中を席に合わせる。
//   切りかえの 12f は、席を入れかわる（前へ出る子は高さ 6 の弧、下がる子は高さ 3 の弧）。倒れた子は、うつぶせで後ろの席
function riderBlit(spr, x, y) {
  ctx.drawImage(spr, rnd(x) - Math.floor(spr.width / 2), rnd(y) - spr.height + 1);
}
function riderDraw(yOff) {
  const p = G.pl;
  if (!p || !p.chars) return;
  const fw = p.who, bw = partyOther(fw), s0 = riderPos(0), s1 = riderPos(1), u = riderSwapT / 12;
  let fx = s0.x, fy = s0.y, bx = s1.x, by = s1.y;
  if (u > 0) {
    const arc = Math.sin(Math.PI * u);
    fx = s0.x + (s1.x - s0.x) * u; fy = s0.y + (s1.y - s0.y) * u - arc * 6;
    bx = s1.x + (s0.x - s1.x) * u; by = s1.y + (s0.y - s1.y) * u - arc * 3;
  }
  const kb = bw === 'kurenai' ? 'riderK' : 'riderA', kf = fw === 'kurenai' ? 'riderK' : 'riderA';
  riderBlit(SPR[kb + (p.chars[bw].down ? 'd' : 'b')], bx, by + yOff);
  riderBlit(SPR[kf + (Math.floor(animT / 8) % 2)], fx - (player.hurtT > 0 ? 1 : 0), fy + yOff); // 被弾のコマは 1 ドット後ろへ
}
function drawPlayer() {
  if (!player.alive) return;
  // 子龍オプション
  for (const o of player.optPos) {
    if (frameCount % 6 < 5 || G.state === 'talk') blit(SPR.option, o.x, o.y); // [直し] 会話の間は中の時計が止まるので、消えているコマで止まらないよう、いつも描く
  }
  // 無敵中の点滅 (クリア画面では止まった瞬間に消えっぱなしにならないよう常に描く)
  // [直し] 遊んでいる途中の会話（ボスの前 kiire_boss）の間も、いつも描く。frameCount が止まるので、消えているコマで会話に入ると、竜と二人が会話の間ずっと見えなかった
  if (state === "play" && G.state !== 'talk' && player.inv > 0 && Math.floor(frameCount / 3) % 2 === 0) return;
  const joyful = player.happyT > 0 || state === "clear";
  // アイドル浮遊 (描画のみ・±1px) / うれしいと小さくぴょんぴょん
  let yOff = player.idleT > 45 ? Math.round(Math.sin((player.idleT - 45) * 0.07)) : 0;
  if (joyful && Math.floor(animT / 5) % 2 === 0) yOff -= 1;
  const firing = player.muzzleT > 0 || bombT > 70; // ボムの咆哮でも口を開ける
  const munching = player.munchT > 0 && Math.floor(player.munchT / 5) % 2 === 0; // 名物をもぐもぐ
  const open = firing || munching;
  const wag = joyful ? 2 : 0; // うれしいとしっぽをふりふり
  drawDragon(player.trail, player.x, player.y, SPR.pSeg,
    open ? SPR.playerHeadOpen : SPR.playerHead, 4, "#b8ffd0", yOff, wag, BODY_LINK);
  if (state !== "ready") riderDraw(yOff); // [喜入] 背の二人（後ろ → 前）。始まる前の空の会話の間は、まだ乗せない
  // ぱたぱた羽ばたく翼 (付け根が背中 x-6, y-2 に付く)
  // 上昇中・びっくり・うれしい時は速く、下降中はゆったり、居眠り中はのんびり
  const wingP = (player.startleT > 0 || joyful || player.mdy < -0.1) ? 3
    : player.sleepy ? 12 : player.mdy > 0.1 ? 9 : 6;
  const wingF = Math.floor(animT / wingP) % 2;
  blit(wingF ? SPR.wing1 : SPR.wing0, player.x - 8, player.y - 3 + yOff);
  // ピンチ! 赤く点滅 [喜入] 前の子の HP が 25% 以下か、相棒が倒れているとき（元は HP 残り 1）
  const pinch = state === "play" && partyPinch();
  // 口元の炎バースト (吐く瞬間) [喜入] 撃ってから 3 コマ（元は muzzleT > 3。主弾の間隔が子で変わるので、間隔から数える）
  if (player.muzzleT > partyShotCd() - 1 || bombT > 70) {
    blit(frameCount % 4 < 2 ? SPR.burst0 : SPR.burst1, player.x + 10, player.y + yOff);
  }
  // 表情 (大きな瞳・ほっぺ・口のオーバーレイ)
  const ex = rnd(player.x) - 3, ey = rnd(player.y) - 2 + yOff; // 瞳の左上
  drawFace(ex, ey, playerFace(), player.lookX, player.lookY, open, player.munchT > 0);
  // [喜入] 赤い点滅は、顔を描いたあとに重ねる（元は顔の前。目のまわりの緑の四角が、赤い頭の上に残って見えた。ピンチの間が長くなったので直した）
  if (pinch && frameCount % 36 < 10) {
    ctx.globalAlpha = 0.5;
    drawDragon(player.trail, player.x, player.y, SPR.pSegRed,
      open ? SPR.playerHeadOpenRed : SPR.playerHeadRed, 4, "#ff4050", yOff, wag, BODY_LINK);
    blit(wingF ? SPR.wingRed1 : SPR.wingRed0, player.x - 8, player.y - 3 + yOff);
    ctx.globalAlpha = 1;
  }
  // ピンチのときは冷や汗
  if (pinch && frameCount % 50 < 30) {
    ctx.fillStyle = "#8ad8ff";
    ctx.fillRect(rnd(player.x) + 4, rnd(player.y) - 7 + yOff, 1, 2);
    ctx.fillStyle = "#d8f4ff";
    ctx.fillRect(rnd(player.x) + 4, rnd(player.y) - 6 + yOff, 1, 1);
  }
  // 低速時・タッチ操作中: 当たり判定表示
  if (keys.ShiftLeft || keys.ShiftRight || touchActive) {
    ctx.fillStyle = "#ff4060";
    ctx.fillRect(rnd(player.x) - 2, rnd(player.y), 1, 1);
    ctx.fillRect(rnd(player.x) + 2, rnd(player.y), 1, 1);
    ctx.fillRect(rnd(player.x), rnd(player.y) - 2, 1, 1);
    ctx.fillRect(rnd(player.x), rnd(player.y) + 2, 1, 1);
    ctx.fillStyle = "#ffffff";
    ctx.fillRect(rnd(player.x), rnd(player.y), 1, 1);
  }
}
function drawPBullets() {
  for (let i = 0; i < pBullets.length; i++) {
    const b = pBullets[i];
    // [喜入] 咲の水鉄砲の弾は D の絵（SPR.helperShot）。まだ無い間（null）は元の絵
    if (b.ferry) { blit(SPR.helperShot || bulletSprite("#ffb03c", "#fff8e0", 1), b.x, b.y); continue; }
    const f = Math.floor((frameCount + i * 3) / 4) % 2; // 弾ごとにゆらめく
    if (b.opt) blit(f ? SPR.optFlame1 : SPR.optFlame0, b.x, b.y);
    else if (b.kind === 'a') blit(f ? SPR.flameA1 : SPR.flameA0, b.x, b.y);   // 蒼: 青い炎
    else blit(f ? SPR.flameK1 : SPR.flameK0, b.x, b.y);                        // 紅: 大きい炎
  }
}
// [喜入] 紅蒼交錯の絵（元は緑の輪）: (i) 撃った場所を通る 2 本の斬撃（紅 = 左上 → 右下、蒼 = 左下 → 右上。12f で画面のはしまで伸びる X 字）
//   (ii) 元と同じ広がる点の輪を、紅と蒼の色を 1 つおきに (iii) 撃った瞬間の白い閃光（元のまま）。題字は F が HUD の層に描く
function drawBombFx() {
  if (bombT <= 0) return;
  const t = 90 - bombT, prog = 1 - bombT / 90;
  if (t < 22 && !(t >= 12 && t % 2 === 1)) {      // 伸びきったあと 10f、点滅しながら消える
    const n = 190, kEnd = -n + Math.ceil(2 * n * Math.min(1, (t + 1) / 12));      // 画面の外のはしから、自機を通って、向こうのはしへ
    const slash = (sx, sy, col) => {
      for (let k = -n; k <= kEnd; k++) {
        const x = rnd(crossX + sx * k * 2), y = rnd(crossY + sy * k * 2);
        if (x < -3 || x > W + 3 || y < -3 || y > H + 3) continue;
        ctx.fillStyle = col; ctx.fillRect(x - 1, y - 1, 3, 3);
      }
      ctx.fillStyle = "#ffffff";
      for (let k = -n; k <= kEnd; k++) ctx.fillRect(rnd(crossX + sx * k * 2), rnd(crossY + sy * k * 2), 2, 1);
    };
    slash(0.82, 0.57, RIDER_COL.kurenai);
    if (!crossHalf) slash(0.82, -0.57, RIDER_COL.aoi);
  }
  const rr = 20 + prog * 300;
  for (let k = 0; k < 48; k++) {
    const a = k / 48 * TAU;
    ctx.fillStyle = k % 2 ? RIDER_COL.aoi : RIDER_COL.kurenai;
    ctx.fillRect(rnd(player.x + Math.cos(a) * rr), rnd(player.y + Math.sin(a) * rr), 2, 2);
  }
  ctx.fillStyle = "#ffffff";
  for (let k = 0; k < 32; k++) {
    const a = k / 32 * TAU + 0.05;
    ctx.fillRect(rnd(player.x + Math.cos(a) * rr * 0.82), rnd(player.y + Math.sin(a) * rr * 0.82), 1, 1);
  }
  if (bombT > 87) {
    ctx.fillStyle = "#fff0fa";
    ctx.fillRect(0, 0, W, H);
  }
}
