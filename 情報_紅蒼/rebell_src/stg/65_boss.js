// ボス 3 体（元の 3597〜3988 行を作りかえた。持ち主: C）: spawnBoss（中ボス = 帝国の機兵長・ボス = 帝国の機械竜と背の機兵）、spawnTrueBoss（暴走 = 第二形態）、
//   bossBodyPoints、bossPhase、updateBoss（撃破 → 次へ / クリア）、drawBoss、drawBossBar、bossWarn（WARNING の前ぶれ）
//   動きの式と攻撃の表は、元の作品のまま（色だけ変えた）。変えたのは、体力・時間切れ・落とす物・名前・絵・暴走の作り（大きくしない・形態は 1 つ）
//   曲の切りかえ（city / midboss / boss）は、ここではなく 90_rebell.js の rebellBgm が boss と omenT を見て行う
/* ---------------- ボス / 中ボス ---------------- */
// 体力と、時間切れまでのコマ数（中ボスは逃げる・ボスと暴走は自滅）。元は 650 / 2800 / 3600 と 1560 / 7200 / 7200
const BOSS_HP = { mid: 420, boss: 2000, rage: 1200 };
const BOSS_TIME = { mid: 1500, boss: 5400, rage: 1500 };
const BOSS_CLONE_HP = 40;      // 僚機ドローン 1 機の体力（元の影分身は 60）
// やり直しの手かげん: ゲームオーバーからつづけるたびに、ボスと暴走の体力を 15% ずつ下げる（下は 60% まで）。中ボスと、弾の出かたは変えない
function bossEase() { return Math.max(0.6, 1 - 0.15 * ((G.stg && G.stg.retry) || 0)); }
// クリアボーナス: 5 万 + 二人の残り HP の割合（平均）× 16000 + 交錯ゲージ 1 本につき 5000
function bossClearBonus() {
  const C = G.pl && G.pl.chars, k = C && C.kurenai, a = C && C.aoi;
  const hpK = k && k.max > 0 && !k.down ? clamp(k.hp / k.max, 0, 1) : 0, hpA = a && a.max > 0 && !a.down ? clamp(a.hp / a.max, 0, 1) : 0;
  return 50000 + Math.round(16000 * (hpK + hpA) / 2) + Math.floor(crossBars() / 100) * 5000;
}
function spawnBoss(isMid) {
  const hp0 = isMid ? BOSS_HP.mid : Math.round(BOSS_HP.boss * bossEase());
  boss = {
    isMid,
    x: W + 34, y: H / 2,
    targetX: isMid ? 253 : 247,
    hp: hp0,
    maxHp: hp0,
    r: isMid ? 9 : 10,
    t: 0, entering: true, invul: 0,
    dying: false, deathT: 0,
    spiralAng: 0, phase: 0, hitT: 0, cloned: false,
    trail: [], timeout: isMid ? BOSS_TIME.mid : BOSS_TIME.boss,
    leaving: false, timedOut: false,
    name: isMid ? BOSS_NAMES.mid : BOSS_NAMES.boss,      // 名前は 13_spr_boss.js の BOSS_NAMES（F が HUD の層に描く）
  };
  if (!isMid) sfx.warn();
  // 強敵の登場に幼竜もびっくり
  player.surpriseT = 46;
  emote("excl", 50);
  // 居座るタイプの敵 (輸送コンテナ機・砲台ビット・落下傘機兵) は退散する (ボス弾幕との重なり防止。ボスの前は、bossWarn が 4 秒早く逃がしている)
  for (const e of enemies) {
    if (e.type === "daikon" || e.type === "kiriko" || e.type === "kasa") e.fled = true;
  }
}
// 第二形態（暴走）: 背の機兵を失い、操縦信号が切れた機竜が暴れだす。元の裏ボスの作りを使うが、大きくはしない（big: false）。
//   形態は 1 つだけ = 元の裏ボスの形態 2（phase: 2 で作る。0 で作ると、登場の直後に「形態の切りかえ」の無敵と弾消しが 1 回走ってしまう）
function spawnTrueBoss() {
  const hp0 = Math.round(BOSS_HP.rage * bossEase());
  boss = {
    isMid: false, isTrue: true, big: false,
    x: W + 34, y: H / 2,
    targetX: 247,
    hp: hp0, maxHp: hp0,
    r: 10,
    t: 0, entering: true, invul: 0, hitT: 0,
    dying: false, deathT: 0,
    spiralAng: 0, phase: 2,
    trail: [], timeout: BOSS_TIME.rage,
    leaving: false, timedOut: false,
    name: BOSS_NAMES.rage,
  };
  sfx.warn();
  // それでも幼竜はひるまない「まけないもん！」（SATSUMA.never。文は 40_state.js）
  say(SATSUMA.never, 84, true);
  emote("anger", 64);
  player.angryT = 140;
}
// 中ボスの僚機ドローンを消す (撃破・離脱時)
function clearClones(poof) {
  for (let i = enemies.length - 1; i >= 0; i--) {
    if (enemies[i].type === "kclone") {
      if (poof) spark(enemies[i].x, enemies[i].y, "#cfc9e4", 8, 1.2);
      enemies.splice(i, 1);
    }
  }
}
// 背の機兵の位置 (頭のすぐ後ろの背中の上)
function knightPos(b) {
  const p = b.trail.length ? b.trail[Math.min(4, b.trail.length - 1)] : { x: b.x, y: b.y };
  return { x: p.x + 2, y: p.y - 10 };
}
// 機竜の体節の当たり判定点 (描画と同じサンプリング / 巨大化時は大きく。いまの暴走は big: false なので、ボスと同じ)
function bossBodyPoints(b) {
  if (b.isMid || !b.trail.length) return [];
  const gap = b.big ? 14 : 6;
  const br = b.big ? 10 : 5;
  const pts = [];
  for (const k of [2, 5, 8]) {
    const idx = Math.min((k + 1) * gap, b.trail.length - 1);
    const p = b.trail[Math.max(0, idx)];
    pts.push({ x: p.x, y: p.y, r: br });
  }
  return pts;
}
function bossPhase() {
  if (boss.isTrue) return 2;      // 暴走は形態 1 つ（元の裏ボスの形態 2）
  if (boss.isMid) return 0;
  const r2 = boss.hp / boss.maxHp;
  if (r2 > 0.66) return 0;
  if (r2 > 0.33) return 1;
  return 2;
}
function updateBoss() {
  if (!boss) return;
  const b = boss;
  b.t++;
  if (b.invul > 0) b.invul--;
  if (b.hitT > 0) b.hitT--;

  if (b.dying) {
    b.deathT++;
    if (b.deathT % 8 === 0) {
      explosion(b.x + rand(-13, 13), b.y + rand(-13, 13), 1.7);
      shake = Math.max(shake, 2);
    }
    b.x += 0.1; b.y += Math.sin(b.deathT * 0.2) * 0.5;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.deathT >= 130) {
      explosion(b.x, b.y, 4);
      spark(b.x, b.y, "#c0a0ff", 30, 2.4);
      ringFx(b.x, b.y, 40, "#e8d8ff");
      shake = 7;
      freezeT = Math.max(freezeT, 8);
      sfx.bigDie();
      if (b.isMid) {
        dropItem(b.x, b.y, "B");
        dropItem(b.x - 10, b.y - 7, "P");
        dropItem(b.x - 10, b.y + 7, "P");
        dropItem(b.x - 18, b.y, "H");
        addScore(8000);
        popup(b.x, b.y, "+8000", "#ffd23c");
        clearClones(true); // 本体が堕ちれば僚機も消える
        partyExp(30);
        boss = null;
        checkpointSet();      // 中ボスがいなくなった = 再開の地点（90_rebell.js）
      } else if (!b.isTrue && !b.timedOut) {
        // ボス撃破 → 背の機兵は落ちたが… 操縦信号の切れた機竜が暴走する（口上 150f → spawnTrueBoss。75_update.js）
        addScore(30000);
        partyExp(60);
        dropItem(b.x - 10, b.y - 6, "P");      // 口上の間に取れる（パワーと体力の立て直し）
        dropItem(b.x - 10, b.y + 6, "H");
        boss = null;
        omenT = 150;
        shake = 6;
        sfx.omen();
        player.surpriseT = 70; // 不穏な気配にびくっ
        emote("sweat", 70);
        sayAs('kurenai', 'まだ動くの！？', 70, true);
      } else {
        if (b.isTrue && !b.timedOut) { addScore(50000); partyExp(30); } // 暴走の撃破ボーナス（時間切れの自滅では無し）
        clearBonus = bossClearBonus();
        addScore(clearBonus);
        boss = null;
        player.happyT = 9999; // 勝利の笑顔
        state = "clear"; stateT = 0;
        rebellEnd(); // 90f の間をおいて、クリアの前の会話（kiire_end）→ REBELL のクリアの評価の画面へ（90_rebell.js）
      }
      return;
    }
    return;
  }

  if (b.entering) {
    b.x -= 1;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.x <= b.targetX) {
      b.entering = false; b.invul = 30;
      if (!b.isMid && !b.isTrue) rebellBossMeet();      // ボスが定位置に着いたコマ: 会話 kiire_boss（初回だけ。90_rebell.js）
    }
    return;
  }

  // 時間切れ: 中ボスは離脱、機竜は力尽きる (撃破ボーナスなし)
  if (b.t > b.timeout) {
    if (b.isMid) {
      if (!b.leaving) {
        b.leaving = true;
        // 逃げられても、立て直しの P と H は置いていく（B と +8000 は、撃破のごほうびのまま）
        dropItem(b.x - 10, b.y - 6, "P");
        dropItem(b.x - 16, b.y + 6, "H");
      }
    } else if (!b.dying) {
      b.timedOut = true;
      b.dying = true;
      b.deathT = 0;
      clearEBullets(true);
    }
  }
  if (b.leaving) {
    b.x += 1.4; b.y -= 0.5;
    b.trail.unshift({ x: b.x, y: b.y });
    const tcap = b.big ? 220 : 90;
    if (b.trail.length > tcap) b.trail.length = tcap;
    if (b.x > W + 40) {
      clearClones(true); // 離脱時は僚機も引き上げる
      boss = null;
      checkpointSet();      // 逃げられても、中ボスの後 = 再開の地点（90_rebell.js）
    }
    return;
  }

  // 撃破チェック (フェーズ遷移より先に判定し、HPが尽きたまま居座るのを防ぐ)
  if (b.hp <= 0 && !b.dying) {
    b.hp = 0;
    b.dying = true;
    b.deathT = 0;
    clearEBullets(true);
    player.happyT = Math.max(player.happyT, 60); // やった!
    return;
  }

  // フェーズ遷移
  const ph = bossPhase();
  if (ph !== b.phase) {
    b.phase = ph;
    b.invul = 50;
    clearEBullets(true);
    ringFx(b.x, b.y, 30, "#e0c8ff");
    freezeT = Math.max(freezeT, 3);
    sfx.warn();
    if (!b.isMid && !b.isTrue) dropItem(b.x - 12, b.y, "P");      // 形態が変わるたびに P を 1 個（ボス戦の間にパワーを戻す入り口）
  }

  // 中ボスの機兵長: ブースト移動 (元のワープ。橙の噴射)
  if (b.isMid && b.t > 90 && b.t % 150 === 0) {
    spark(b.x, b.y, "#f8b430", 10, 1.5);
    ringFx(b.x, b.y, 12, "#f8b430");
    b.x = b.targetX + rand(-34, 18);
    b.y = rand(28, H - 28);
    b.invul = Math.max(b.invul, 20);
    spark(b.x, b.y, "#ffd36a", 10, 1.5);
    ringFx(b.x, b.y, 12, "#ffd36a");
    sfx.warp();
    // 移動の直後の不意打ち 3 連
    nWay(b.x - 9, b.y, 3, 0.4, 1.35, { c: "#c86fff", core: "#f0e0ff" });
  }
  // HP半分で僚機ドローンを 2 機呼ぶ (挟み撃ち。敵の種類の名前は元の kclone のまま)
  if (b.isMid && !b.cloned && b.hp <= b.maxHp / 2) {
    b.cloned = true;
    spawnEnemy("kclone", W + 20, clamp(b.y - 45, 25, H - 25), { hp: BOSS_CLONE_HP });
    spawnEnemy("kclone", W + 20, clamp(b.y + 45, 25, H - 25), { hp: BOSS_CLONE_HP });
    ringFx(b.x, b.y, 16, "#b08fe8");
    popup(b.x, b.y - 14, "!!", "#b8a8e8");
    freezeT = Math.max(freezeT, 3);
    sfx.warn();
  }

  // 移動 (目標点を追従してテレポートを防ぐ)
  let tx = b.targetX, ty;
  if (b.isMid) {
    // 縦横に揺れるウィービング
    ty = H / 2 + Math.sin(b.t * 0.021) * 52;
    tx = b.targetX + Math.sin(b.t * 0.013) * 30;
  } else if (b.isTrue) {
    if (b.phase === 0) {
      ty = H / 2 + Math.sin(b.t * 0.011) * 52;
    } else if (b.phase === 1) {
      ty = H / 2 + Math.sin(b.t * 0.009) * 40;
      tx = b.targetX + Math.sin(b.t * 0.016) * 26;
    } else {
      ty = H / 2 + Math.sin(b.t * 0.022) * 58;
      tx = b.targetX + Math.sin(b.t * 0.012) * 36;
    }
  } else if (b.phase === 0) {
    ty = H / 2 + Math.sin(b.t * 0.012) * 43;
  } else if (b.phase === 1) {
    ty = H / 2 + Math.sin(b.t * 0.008) * 30;
    tx = b.targetX + Math.sin(b.t * 0.017) * 17;
  } else {
    ty = H / 2 + Math.sin(b.t * 0.024) * 53;
    tx = b.targetX + Math.sin(b.t * 0.011) * 27;
  }
  b.x += (tx - b.x) * 0.045;
  b.y += (ty - b.y) * 0.045;
  b.trail.unshift({ x: b.x, y: b.y });
  const tcap2 = b.big ? 220 : 90;
  if (b.trail.length > tcap2) b.trail.length = tcap2;

  // 攻撃 (無敵中は撃たない)
  if (b.invul > 0) return;
  const mx = b.x - (b.big ? 16 : 8), my = b.y;
  if (b.isMid) {
    // 機兵長の射撃 (弾の色は元のまま: 紫と緋)
    if (b.t % 5 === 0 && particles.length < 380) {
      // 立ちのぼる噴射の余熱
      particles.push({ type: "spark", x: b.x + rand(-9, 9), y: b.y + rand(-6, 10), vx: rand(-0.15, 0.15), vy: -0.45, life: rand(10, 22), max: 22, c: rng() < 0.5 ? "#b2aadc" : "#ff4fb0" }); // [REBELL] Math.random() → rng()
    }
    if (b.t % 36 === 0) nWay(mx, my, 5, 0.7, 1.15, { c: "#c86fff", core: "#f0e0ff" });
    if (b.t % 80 === 40) ring(mx, my, 22, 0.85, { c: "#e85868", core: "#ffd8dc" }, b.t * 0.02);
  } else if (b.isTrue) {
    // 暴走した機竜 (体から煙と火花。弾は元の裏ボスの形態 2)
    if (b.t % 4 === 0 && particles.length < 380) {
      const ap = b.trail[Math.floor(rand(0, Math.min(54, b.trail.length)))] || b;
      particles.push({ type: "spark", x: ap.x + rand(-9, 9), y: ap.y + rand(-9, 9), vx: rand(-0.2, 0.2), vy: -0.5, life: rand(12, 26), max: 26, c: rng() < 0.5 ? "#3a3048" : "#f8b430" }); // [REBELL] Math.random() → rng()
    }
    if (b.phase === 0) {
      if (b.t % 28 === 0) nWay(mx, my, 9, 1.0, 1.35, { c: "#a02cf0", core: "#ecd8ff" });
      if (b.t % 76 === 38) ring(mx, my, 36, 0.85, { c: "#ff3838", core: "#ffd0d0" }, b.t * 0.011);
    } else if (b.phase === 1) {
      if (b.t % 3 === 0) {
        b.spiralAng += 0.26;
        for (let k = 0; k < 4; k++) {
          eBullet(mx, my, b.spiralAng + k * TAU / 4, 1.05, { c: k % 2 ? "#c060ff" : "#ff4858", core: "#ffe4ec" });
        }
      }
      if (b.t % 60 === 30) nWay(mx, my, 5, 0.5, 1.6, { c: "#ffffff", core: "#ffc8c8", r: 3 });
    } else {
      if (b.t % 2 === 0) eBullet(mx + rand(-10, 10), my + rand(-10, 10), rand(0, TAU), rand(0.6, 1.5), { c: "#ff5040", core: "#ffe0d8" });
      if (b.t % 26 === 0) nWay(mx, my, 11, 1.2, 1.4, { c: "#a02cf0", core: "#ecd8ff" });
      if (b.t % 110 === 55) ring(mx, my, 40, 0.95, { c: "#ffd23c", core: "#fffbe0" }, b.t * 0.009);
    }
  } else if (b.phase === 0) {
    if (b.t % 32 === 0) nWay(mx, my, 7, 0.8, 1.25, { c: "#f04858", core: "#ffe0e0" });
    if (b.t % 88 === 44) ring(mx, my, 32, 0.8, { c: "#ff9a2a", core: EB_ORANGE_CORE }, b.t * 0.013);
  } else if (b.phase === 1) {
    if (b.t % 3 === 0) {
      b.spiralAng += 0.24;
      const armC = [["#c060ff", "#f0e0ff"], ["#6080ff", "#e0e8ff"], ["#e858c8", "#ffe0f4"]];
      for (let k = 0; k < 3; k++) {
        eBullet(mx, my, b.spiralAng + k * TAU / 3, 1.0, { c: armC[k][0], core: armC[k][1] });
      }
    }
    if (b.t % 68 === 34) nWay(mx, my, 5, 0.5, 1.55, { c: "#ffffff", core: "#c0f0ff", r: 3 });
  } else {
    if (b.t % 3 === 0) eBullet(mx + rand(-7, 7), my + rand(-7, 7), rand(0, TAU), rand(0.55, 1.4), { c: "#40d8e8", core: "#e0ffff" });
    if (b.t % 30 === 0) nWay(mx, my, 9, 1.0, 1.35, { c: "#f03050", core: "#ffd0d0" });
    if (b.t % 130 === 65) ring(mx, my, 36, 0.9, { c: "#ffd23c", core: "#fffbe0" }, b.t * 0.01);
  }
  // 背の機兵のライフル (元の騎士の槍。乗っている間だけ・高速の狙い撃ち)
  if (!b.isMid && !b.isTrue && b.t % 60 === 30) {
    const kp = knightPos(b);
    nWay(kp.x - 6, kp.y, 2, 0.12, 1.9, { c: "#d8e4f4", core: "#ffffff" });
  }

  // 自機との接触 (頭と体節)
  if (player.alive && player.inv <= 0) {
    if (hit(b.x, b.y, b.r * 0.85, player.x, player.y, player.r)) {
      killPlayer('boss');
    } else {
      for (const bp of bossBodyPoints(b)) {
        if (hit(bp.x, bp.y, bp.r * 0.8, player.x, player.y, player.r)) {
          killPlayer('boss');
          break;
        }
      }
    }
  }
}
function drawBoss() {
  if (!boss) return;
  const b = boss;
  if (b.invul > 0 && !b.entering && Math.floor(frameCount / 2) % 2 === 0) return;
  if (b.dying && Math.floor(b.deathT / 3) % 2 === 1) return;
  if (b.isMid) {
    // 中ボス: 帝国の機兵長 (噴射で浮いている)
    const kSpr = Math.floor(frameCount / 8) % 2 ? SPR.dknight1 : SPR.dknight0;
    // 足もとの噴射のしぶき
    ctx.fillStyle = Math.floor(frameCount / 6) % 2 ? "#ff4fb0" : "#a02a70";
    for (let k = -7; k <= 7; k += 2) {
      ctx.fillRect(rnd(b.x) + k + ((frameCount >> 3) % 2), rnd(b.y) + 10, 1, 1);
    }
    blit(kSpr, b.x, b.y);
    // 赤眼の明滅と眼光
    if (Math.floor(frameCount / 5) % 3 !== 0) {
      ctx.fillStyle = "#ff2036";
      ctx.fillRect(rnd(b.x) - 7, rnd(b.y) - 4, 2, 1);
      if (Math.floor(frameCount / 10) % 2 === 0) {
        ctx.fillStyle = "rgba(255,32,32,0.45)";
        ctx.fillRect(rnd(b.x) - 8, rnd(b.y) - 5, 4, 3);
      }
    }
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(kSpr, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
  } else if (b.isTrue) {
    // 暴走した機竜: 背の機兵はいない。頭はひびの入った絵。体節は 3 つおきに赤く焼け、その赤が 6f ごとに 1 つずつ後ろへ流れる
    //   （big = 元の裏ボスの 2 倍の大きさ。いまは使わない）
    const head = b.big ? SPR.bossHeadBig : SPR.bossHeadRun, hotAt = Math.floor(frameCount / 6);
    const segs = b.big ? SPR.bSegBig : SPR.bSeg.map((s, i) => (i - hotAt) % 3 === 0 ? SPR.bSegHot[i] : s);
    drawDragon(b.trail, b.x, b.y, segs, head, b.big ? 14 : 6, "#f8b430");
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(head, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
    // 開ききった目の明滅（頭の絵の目の位置: 左上から (7, 4) に 3x2）
    if (Math.floor(frameCount / 4) % 2 === 0) {
      ctx.fillStyle = "#ffd0d0";
      if (b.big) ctx.fillRect(rnd(b.x - 16) + 14, rnd(b.y - 11) + 8, 6, 4);
      else ctx.fillRect(rnd(b.x - 8) + 7, rnd(b.y - 5.5) + 4, 3, 2);
    }
  } else {
    drawDragon(b.trail, b.x, b.y, SPR.bSeg, SPR.bossHead, 6, "#f8b430");
    if (b.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      blit(SPR.bossHead, b.x, b.y);
      ctx.globalCompositeOperation = "source-over";
    }
    // 背に乗って機竜を操る機兵（中ボスと同じ機兵に見える絵）
    const kp = knightPos(b);
    blit(Math.floor(frameCount / 8) % 2 ? SPR.knight1 : SPR.knight0, kp.x, kp.y);
    // ライフルの予告: 発射の直前に銃口が光る
    const cyc = b.t % 60;
    if (!b.entering && !b.dying && !b.leaving && cyc >= 20 && cyc < 30 && frameCount % 4 < 2) {
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(rnd(kp.x) - 9, rnd(kp.y) - 2, 2, 2);
      ctx.fillStyle = "#40e0ff";
      ctx.fillRect(rnd(kp.x) - 10, rnd(kp.y) - 1, 1, 1);
      ctx.fillRect(rnd(kp.x) - 7, rnd(kp.y) - 3, 1, 1);
    }
  }
}
function drawBossBar() {
  if (!boss || boss.entering) return;
  const ratio = clamp(boss.hp / boss.maxHp, 0, 1);
  ctx.fillStyle = "#000000";
  ctx.fillRect(26, 12, 268, 4);
  ctx.fillStyle = boss.isMid ? "#5a6478" : boss.isTrue ? "#7a1420" : "#5f2a8f";
  ctx.fillRect(27, 13, 266, 2);
  ctx.fillStyle = boss.isMid ? "#d8e4f4" : boss.isTrue ? "#ff3838" : "#e858c8";
  ctx.fillRect(27, 13, Math.round(266 * ratio), 1);
  ctx.fillStyle = boss.isMid ? "#ffffff" : boss.isTrue ? "#ffc0b0" : "#ffc8f0";
  ctx.fillRect(27, 14, Math.round(266 * ratio), 1);
  // 名前（boss.name）は、ここでは描かない。F が HUD の層に描く（320x180 の絵の中に日本語を描かない決まり）
}
// ボスの前ぶれ（担当の間の約束。B が台本の 76.0 秒 = ボスの 4 秒前に呼ぶ）: 居すわる敵を逃がして、WARNING。会話はここでは出さない（ボスが定位置に着いてから）
function bossWarn() {
  for (const e of enemies) {
    if (e.type === "daikon" || e.type === "kiriko" || e.type === "kasa") e.fled = true;      // WARNING の大きな字の間に撃たれないよう、ボスの登場より 4 秒早く
  }
  warnT = 200; sfx.warn();
  say(SATSUMA.omg, 90, true);
  player.surpriseT = 60;
  emote("excl", 60);
}
