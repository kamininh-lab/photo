// 敵（元の 3121〜3595 行。持ち主: B）: 動き・弾・当たり・得点は元のまま。名前と絵だけ帝国の機械に（type の名前は元のまま。対応は下の表）
//   grunt 哨戒ドローン / wavy 旋回ドローン / lantern 浮遊機雷 / charger 突撃ミサイル / heavy 帝国の飛行船 / jet 追尾機 / kclone 僚機ドローン / kibi 水中ドローン
//   buta ドラム缶機雷 / rocket 対空ミサイル / funseki 桜島の噴石（元のまま）/ kasa 落下傘機兵 / tsuru 滑空爆雷機 / kiriko 砲台ビット / daikon 輸送コンテナ機 / komikan 自爆子機
// spawnEnemy（16 種）、出かたの演出（kibiSchool / rocketAt / eruptWave / kasaDrop）、出現予告 marks、
//   killEnemy、updateEnemies、drawEnemySpr / drawEnemies。敵の種類を足すときは spawnEnemy・updateEnemies・drawEnemySpr の 3 か所
/* ---------------- 敵 ---------------- */
function spawnEnemy(type, x, y, opt) {
  opt = opt || {};
  const e = {
    type, x, y, t: 0, fireT: 0, hitT: 0,
    baseY: y, phase: rand(0, TAU),
    drop: opt.drop || null,
  };
  switch (type) {
    case "grunt":   e.hp = 6;  e.r = 4; e.score = 200; e.vx = -0.87; e.vy = 0; break;
    case "wavy":    e.hp = 12; e.r = 4; e.score = 300; e.vx = -0.73; e.vy = 0; break;
    case "lantern": e.hp = 30; e.r = 5; e.score = 600; e.vx = -0.33; e.vy = 0; break;
    case "charger": e.hp = 5;  e.r = 3.5; e.score = 150; e.vx = -2.5; e.vy = 0; break;
    case "heavy":   e.hp = 220; e.r = 8; e.score = 2000; e.vx = -0.6; e.vy = 0; e.stopX = opt.stopX || 240; break;
    case "jet":     e.hp = 8;  e.r = 4; e.score = 400; e.vx = -1.6; e.vy = 0; e.spd = 1.6; e.ang = Math.PI; break;
    case "kclone":  e.hp = opt.hp || 60; e.r = 6; e.score = 800; e.vx = 0; e.vy = 0; e.homeX = 238; break;
    // --- 鹿児島ゆかりの敵 ---
    case "kibi":    e.hp = 2;  e.r = 3; e.score = 120; e.vx = opt.vx || -0.9; e.vy = opt.vy || -2.8; break;
    case "buta":    e.hp = 20; e.r = 5; e.score = 500; e.vx = -0.62; e.vy = 0; e.floorY = 147; break;
    case "rocket":  e.hp = 16; e.r = 4; e.score = 600; e.vx = 0; e.vy = -0.35; e.apex = opt.apex || 40; break;
    case "funseki": e.hp = 6;  e.r = 4; e.score = 250; e.vx = rand(-0.55, 0.1); e.vy = 0.45; e.seaY = 152 + rand(0, 16); break;
    case "kasa":    e.hp = 24; e.r = 5; e.score = 600; e.vx = -0.3; e.vy = 0; e.restY = opt.restY || 70; e.landT = 0; break;
    case "tsuru":   e.hp = 10; e.r = 4; e.score = 450; e.vx = -1.0; e.vy = 0; e.dip = opt.dip || 42; break;
    case "kiriko":  e.hp = 44; e.r = 6; e.score = 900; e.vx = -0.5; e.vy = 0; e.blue = !!opt.blue; e.stopX = opt.stopX || 248; e.rot = rand(0, TAU); e.burst = 0; e.holdT = 0; break;
    case "daikon":  e.hp = 70; e.r = 7; e.score = 1200; e.vx = -0.36; e.vy = 0; break;
    case "komikan": e.hp = 4;  e.r = 3; e.score = 150; e.vx = opt.vx || 0; e.vy = opt.vy || 0; e.ang = Math.PI; e.spd = 0; break;
  }
  enemies.push(e);
  return e;
}
// 水しぶき (きびなご・黒豚・噴石の着水)
function splashFx(x, y, n) {
  if (particles.length > 380) return;
  for (let k = 0; k < n; k++) {
    particles.push({ type: "spark", x: x + rand(-2, 2), y, vx: rand(-0.7, 0.7), vy: -rand(0.4, 1.3), life: rand(8, 16), max: 16, c: "#cfe0f8" });
  }
}
/* --- 鹿児島の敵の出現演出 --- */
// きびなごの群れ: 水面がざわついたあと、次々に海から跳ねる
function kibiSchool(x0, n) {
  for (let i = 0; i < n; i++) {
    const x = x0 + i * 13 + rand(-4, 4);
    setTimeoutFrames(1 + i * 9, () => marks.push({ kind: "ripple", x, y: 158, t: 42, max: 42 }));
    setTimeoutFrames(43 + i * 9, () => {
      spawnEnemy("kibi", x, 158, { vx: -rand(0.7, 1.1), vy: -rand(2.5, 3.1) });
      splashFx(x, 158, 4);
      if (i % 3 === 0) sfx.splash();
    });
  }
}
// 種子島ロケット: 約1秒の発射警告のあと、海岸から真上へ打ち上がる
function rocketAt(x, apex) {
  x = clamp(rnd(x), 30, W - 20);
  marks.push({ kind: "launch", x, t: 62, max: 62 });
  sfx.alarm();
  setTimeoutFrames(62, () => { spawnEnemy("rocket", x, H + 8, { apex }); sfx.rocket(); });
}
// 桜島が噴火して、噴石が降ってくる
function eruptWave(n) {
  startEruption(true);
  for (let i = 0; i < n; i++) {
    setTimeoutFrames(80 + i * 24, () => spawnEnemy("funseki", rand(60, 305), -8));
  }
}
// 降る灰のなかを、灰よけ傘がふわふわ降りてくる
function kasaDrop(n) {
  for (let i = 0; i < n; i++) {
    setTimeoutFrames(1 + i * 40, () => spawnEnemy("kasa", 215 + rand(0, 85), -10, { restY: 38 + (i % 3) * 44 + rand(-6, 6) }));
  }
}
function updateMarks() {
  for (let i = marks.length - 1; i >= 0; i--) {
    if (--marks[i].t <= 0) marks.splice(i, 1);
  }
}
function drawMarks() {
  for (const m of marks) {
    const x = rnd(m.x);
    if (m.kind === "ripple") {
      // きびなごが跳ねる直前の、水面のざわめき
      const k = (m.max - m.t) >> 3;
      ctx.fillStyle = m.t % 6 < 3 ? "#ffffff" : "#9ac0e8";
      ctx.fillRect(x - 3 - k, m.y, 2, 1);
      ctx.fillRect(x + 2 + k, m.y, 2, 1);
      ctx.fillRect(x - 1, m.y - 1 - (k & 1), 2, 1);
    } else if (m.t % 10 < 6) {
      // ロケット発射警告: 画面下の▲と、打ち上げコースの点線
      ctx.fillStyle = "#ff5a3c";
      ctx.fillRect(x, H - 12, 1, 1);
      ctx.fillRect(x - 1, H - 11, 3, 1);
      ctx.fillRect(x - 2, H - 10, 5, 1);
      ctx.fillRect(x - 3, H - 9, 7, 1);
      ctx.fillStyle = "rgba(255,110,70,0.55)";
      for (let y = 16; y < H - 16; y += 6) ctx.fillRect(x, y, 1, 2);
    }
  }
  // 上昇中のロケット: これから通るコースと、弾ける位置の目印
  for (const e of enemies) {
    if (e.type !== "rocket") continue;
    const x = rnd(e.x);
    ctx.fillStyle = "rgba(255,110,70,0.4)";
    for (let y = e.apex + 4; y < e.y - 10; y += 6) ctx.fillRect(x, y, 1, 2);
    if (frameCount % 8 < 5) {
      ctx.fillStyle = "#ffd23c";
      ctx.fillRect(x - 2, e.apex, 5, 1);
      ctx.fillRect(x, e.apex - 2, 1, 5);
    }
  }
}
// [喜入] 切りかえのヒントのひとこと（1 回ずつ。force なしなので、ほかのひとことの直後は出ない → 出るまで次の機会を待つ）
//   A: かたい敵（飛行船・浮遊機雷）が画面に入ったとき、紅が前なら、蒼「かたいのは、私が。」
//   K: 突撃ミサイルの群れ（18.5 秒の回）のとき、蒼が前なら、紅「まとめて、あたしが！」
//   はじめから遊ぶたびに戻す（台本の最初の出来事 enHintReset）。中ボスの後からの再開では戻さない（もう聞いたひとことをくり返さない）
let enHintA = false, enHintK = false;
function enHintReset() { enHintA = false; enHintK = false; }
function enHint(k) {
  const who = G.pl ? G.pl.who : "kurenai", before = speech;
  if (k === "A" && who === "kurenai") { sayAs("aoi", "かたいのは、私が。", 70); if (speech !== before) enHintA = true; }
  if (k === "K" && who === "aoi") { sayAs("kurenai", "まとめて、あたしが！", 70); if (speech !== before) enHintK = true; }
}
function killEnemy(e, idx) {
  chain++;
  chainT = CHAIN_WINDOW;
  if (chain > maxChain) maxChain = chain;
  // チェイン10刻みのお祝い
  if (chain % 10 === 0) {
    popup(e.x, e.y - 10, "x" + chain + "!", "#ffe23c");
    ringFx(e.x, e.y, 18, "#ffe23c");
    freezeT = Math.max(freezeT, 2);
    player.happyT = 50; // チェイン節目でにっこり
    say(SATSUMA.wow, 60); // 「わっぜ!」(すごい!)
    sfx.extend();
    crossAdd(3); // [喜入] 連鎖の節目で交錯ゲージ
  }
  // [喜入] 交錯ゲージ（かたい敵は多め）と経験値。交錯で倒している間は、A の crossAdd が足さない
  crossAdd(e.score >= 900 ? 3 : 0.8);
  partyExp(e.score <= 250 ? 1 : e.score <= 600 ? 2 : e.score <= 1200 ? 4 : 8);
  const mult = chainMult();
  const pts = e.score * mult;
  addScore(pts);
  killCount++;
  popup(e.x, e.y - 4, "+" + pts, mult >= 4 ? "#ffd23c" : "#ffffff");
  // チェインが乗るほど爆発が派手になる
  explosion(e.x, e.y, e.r / 4.7 + (mult >= 4 ? 0.9 : 0));
  ringFx(e.x, e.y, 7 + mult * 2, mult >= 4 ? "#ffd23c" : "#ffffff");
  if (mult >= 6) shake = Math.max(shake, 1.5); // 高チェインは画面が唸る
  const big = e.type === "daikon" || e.type === "kiriko";
  const canceled = cancelBulletsAround(e.x, e.y, e.type === "heavy" ? 40 : big ? 30 : 22, mult);
  if (canceled >= 6) popup(e.x, e.y + 7, "+" + canceled * 10 * mult, "#58d8ff"); // 大量弾消しの報酬表示
  if (e.type === "heavy") freezeT = Math.max(freezeT, 2);
  sfx[e.r >= 8 ? "bigDie" : "enemyDie"]();
  sfx.chain(chain);
  const small = e.type === "kibi" || e.type === "komikan" || e.type === "funseki"; // 群れる小物は落とし物控えめ
  if (e.drop) {
    dropItem(e.x, e.y, e.drop);
  } else if (killCount % 9 === 0) {
    dropItem(e.x, e.y, "P");
  } else if (rng() < (small ? 0.25 : 0.55)) { // [REBELL] Math.random() → rng()
    dropItem(e.x, e.y, "G");
  }
  if (e.type === "kiriko") {
    // 切子が砕けて、名物がざくざくこぼれる
    for (let k = 0; k < 3; k++) dropItem(e.x + rand(-9, 9), e.y + rand(-9, 9), "G");
    spark(e.x, e.y, e.blue ? "#9ac0ff" : "#ff9ab0", 14, 1.8);
    sfx.glass();
  } else if (e.type === "daikon") {
    // 大根が割れて、桜島小みかんが3つ ぽぽぽんっ と飛び出す
    for (const k of [-1, 0, 1]) {
      spawnEnemy("komikan", e.x - 2, e.y + k * 5, { vx: -0.9 + Math.abs(k) * 0.5, vy: k * 1.5 });
    }
    sfx.pop();
  }
  enemies.splice(idx, 1);
}
function updateEnemies() {
  for (let i = enemies.length - 1; i >= 0; i--) {
    const e = enemies[i];
    e.t++;
    if (e.hitT > 0) e.hitT--;
    if (!enHintA && (e.type === "heavy" || e.type === "lantern") && e.x < W - 8) enHint("A");
    // 新しい敵の射撃条件: 画面に入ってから撃つ / 自機のすぐそばでは不意打ちしない
    const canFire = player.alive && e.x < W - 8 && e.x > player.x + 32;
    if (e.fled) {
      // ボスの登場で退散中: 撃たずに画面外へ逃げていく
      if (e.type === "kasa") e.y -= 1.5;
      else { e.x += 1.7; e.y += Math.sin(e.t * 0.3) * 0.6; }
      if (e.x > W + 30 || e.y < -20) { enemies.splice(i, 1); continue; }
      if (player.alive && player.inv <= 0 && hit(e.x, e.y, e.r * 0.8, player.x, player.y, player.r)) killPlayer('body');
      continue;
    }
    switch (e.type) {
      case "kibi":
        // きびなご: 海面から弧を描いて跳ね、また海へ帰る (弾は撃たない)
        e.x += e.vx; e.y += e.vy; e.vy += 0.045;
        if (e.vy > 0 && e.y > 158) {
          splashFx(e.x, 158, 3);
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "buta":
        // 黒豚だるま: 海面を水切りのようにぽよんぽよん跳ね、着水のたびに3方向弾
        e.x += e.vx; e.vy += 0.062; e.y += e.vy;
        if (e.y >= e.floorY && e.vy > 0) {
          e.y = e.floorY;
          e.vy = -(3.0 + rand(0, 0.5));
          splashFx(e.x, e.floorY + 5, 4);
          if (canFire && e.t > 20) {
            nWay(e.x - 5, e.y - 2, 3, 0.5, 1.15, { c: "#ff7aa8", core: "#ffe4f0" });
            sfx.oink();
          }
        }
        break;
      case "rocket":
        // 種子島ロケット: ゆっくり離昇して加速。頂点で花火のように弾ける (撃ち落とせば不発)
        e.vy = Math.max(-1.5, e.vy - 0.012);
        e.y += e.vy;
        if (e.t % 2 === 0 && particles.length < 380) {
          particles.push({
            type: "spark", x: e.x + rand(-1, 1), y: e.y + 9, vx: rand(-0.2, 0.2), vy: rand(0.6, 1.2),
            life: rand(8, 16), max: 16, c: rng() < 0.5 ? "#ffd23c" : "#ff7a20", // [REBELL] Math.random() → rng()
          });
        }
        if (e.y <= e.apex) {
          ring(e.x, e.y, 12, 1.05, { c: "#ff9a2a", core: EB_ORANGE_CORE }, rand(0, TAU));
          explosion(e.x, e.y, 1.6);
          ringFx(e.x, e.y, 12, "#ffd23c");
          sfx.enemyDie();
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "funseki":
        // 噴石: 重力で加速しながら降ってくる。海に落ちると じゅっ と消える
        e.vy = Math.min(1.7, e.vy + 0.018);
        e.x += e.vx; e.y += e.vy;
        if (e.t % 4 === 0 && particles.length < 380) {
          particles.push({
            type: "spark", x: e.x, y: e.y - 4, vx: rand(-0.1, 0.1), vy: -0.2,
            life: rand(8, 16), max: 16, c: rng() < 0.4 ? "#ff7a20" : "#6a5a62", // [REBELL] Math.random() → rng()
          });
        }
        if (e.y > e.seaY) {
          splashFx(e.x, e.seaY, 5);
          sfx.splash();
          enemies.splice(i, 1);
          continue;
        }
        break;
      case "kasa":
        // 灰よけ傘: ふわふわ降りてきて、左向きの扇弾をぱらりと撃ち、やがて空へ帰る
        if (!e.landT) {
          e.y += 0.55;
          e.x += Math.sin(e.t * 0.06) * 0.35 - 0.12;
          if (e.y >= e.restY) e.landT = e.t;
        } else if (e.t - e.landT < 430) {
          const lt = e.t - e.landT;
          e.x += e.vx;
          e.y = e.restY + Math.sin(lt * 0.03) * 6;
          if (canFire && lt % 110 === 40) {
            nWay(e.x - 5, e.y + 1, 5, 0.9, 0.95, { c: "#f05890", core: "#ffe4f0" }, Math.PI);
          }
        } else {
          e.y -= 1.1;
        }
        break;
      case "tsuru":
        // 出水のツル: 浅いU字で滑空し、ゆっくり加速する置き弾を3つ残していく
        e.x += e.vx;
        e.y = e.baseY + Math.sin(Math.min(e.t, 150) / 150 * Math.PI) * e.dip;
        if (canFire && e.t >= 60 && e.t <= 100 && e.t % 20 === 0) {
          eBullet(e.x - 6, e.y, Math.PI, 0.35, { c: "#7ac8ff", core: "#ffffff", accel: 0.007 });
        }
        break;
      case "kiriko":
        // 薩摩切子: 定位置でゆらめき、カット模様のような幾何学弾を撃つ
        if (e.x > e.stopX && e.t < 620) {
          e.x += e.vx;
        } else if (e.t < 620) {
          e.holdT++;
          e.y = e.baseY + Math.sin(e.holdT * 0.025) * 15;
          e.fireT++;
          if (e.blue) {
            // 藍: 速さの違う8方向リングを重ねた格子模様
            if (canFire && e.fireT >= 100) {
              e.fireT = 0;
              e.rot += 0.2;
              ring(e.x, e.y, 8, 0.95, { c: "#4a8aff", core: "#e0ecff" }, e.rot);
              ring(e.x, e.y, 8, 0.62, { c: "#7ab8ff", core: "#ffffff" }, e.rot + TAU / 16);
              sfx.hitBoss();
            }
          } else {
            // 紅: 少しずつ回る十字を3連射する風車模様
            if (canFire && e.fireT >= 84) { e.fireT = 0; e.burst = 3; }
            if (e.burst > 0 && e.fireT % 9 === 0) {
              e.burst--;
              e.rot += 0.26;
              ring(e.x, e.y, 4, 1.1, { c: "#ff4868", core: "#ffe0e8" }, e.rot);
            }
          }
        } else {
          e.x -= 0.6; // 撃ち尽くしたら去っていく
        }
        break;
      case "daikon":
        // 桜島大根: どっしり進み、葉っぱのように弧を描いて曲がる弾を左右に撃つ
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.02 + e.phase) * 8;
        e.fireT++;
        if (canFire && e.t > 50 && e.fireT >= 100) {
          e.fireT = 0;
          for (const side of [-1, 1]) {
            for (let k = 0; k < 3; k++) {
              eBullet(e.x - 6, e.y, Math.PI + side * (0.25 + k * 0.3), 0.95,
                { c: "#6ad84a", core: "#f0ffe0", spin: -side * 0.0035 });
            }
          }
        }
        break;
      case "komikan":
        // 桜島小みかん: ぽんっ と飛び出し、ひと呼吸おいて自機めがけて突進
        if (e.t < 28) {
          e.x += e.vx; e.y += e.vy;
          e.vx *= 0.93; e.vy *= 0.93;
          if (e.t === 27) e.ang = player.alive ? aimAng(e.x, e.y) : Math.PI;
        } else {
          e.spd = Math.min(2.3, e.spd + 0.09);
          e.x += Math.cos(e.ang) * e.spd;
          e.y += Math.sin(e.ang) * e.spd;
        }
        break;
      case "grunt":
        e.x += e.vx;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 60 && e.x > 20) {
          e.fireT = rand(-20, 0);
          nWay(e.x, e.y, 3, 0.35, 1.2, { c: "#f05868" });
        }
        break;
      case "wavy":
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.05 + e.phase) * 23;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 82 && e.x > 20) {
          e.fireT = rand(-20, 0);
          nWay(e.x, e.y, 5, 0.9, 1.08, { c: "#ff9a2a", core: EB_ORANGE_CORE });
        }
        break;
      case "lantern":
        e.x += e.vx;
        e.y = e.baseY + Math.sin(e.t * 0.02 + e.phase) * 10;
        e.fireT++;
        if (e.t > 40 && e.fireT >= 100 && e.x > 13) {
          e.fireT = 0;
          ring(e.x, e.y, 22, 0.8, { c: "#ffd23c", core: "#fffbe0" }, e.phase + e.t * 0.01);
          sfx.hitBoss();
        }
        break;
      case "charger":
        e.x += e.vx;
        e.y += e.vy;
        break;
      case "jet":
        // 約3.3秒間は自機をホーミング追跡、その後は直進して離脱
        if (e.t < 200 && player.alive) {
          const ta = Math.atan2(player.y - e.y, player.x - e.x);
          let da = ta - e.ang;
          while (da > Math.PI) da -= TAU;
          while (da < -Math.PI) da += TAU;
          e.ang += clamp(da, -0.035, 0.035);
          e.spd = Math.min(2.0, e.spd + 0.008);
        }
        e.vx = Math.cos(e.ang) * e.spd;
        e.vy = Math.sin(e.ang) * e.spd;
        e.x += e.vx;
        e.y += e.vy;
        // アフターバーナー
        if (e.t % 3 === 0 && particles.length < 380) {
          particles.push({
            type: "spark",
            x: e.x - Math.cos(e.ang) * 6, y: e.y - Math.sin(e.ang) * 6,
            vx: -Math.cos(e.ang) * 0.5, vy: -Math.sin(e.ang) * 0.5,
            life: rand(5, 10), max: 10, c: rng() < 0.5 ? "#ff9a3a" : "#38e0e8", // [REBELL] Math.random() → rng()
          });
        }
        // 追跡中は進行方向へ機銃を撃つ
        e.fireT++;
        if (e.t > 30 && e.t < 180 && e.fireT >= 90) {
          e.fireT = 0;
          eBullet(e.x, e.y, e.ang, 1.9, { c: "#38e0e8", core: "#e0ffff" });
        }
        break;
      case "kclone":
        // 騎士の影分身: 定位置でゆらめきながら狙い撃つ
        e.x += (e.homeX - e.x) * 0.04;
        e.y = e.baseY + Math.sin(e.t * 0.045 + e.phase) * 26;
        e.fireT++;
        if (e.t > 30 && e.fireT >= 80) {
          e.fireT = rand(-15, 0);
          eBullet(e.x - 6, e.y, aimAng(e.x, e.y), 1.25, { c: "#b8a8e8", core: "#f0eaff" });
        }
        break;
      case "heavy":
        // 飛空艇: 後部プロペラの排気煙
        if (e.t % 6 === 0 && particles.length < 380) {
          particles.push({ type: "spark", x: e.x + 10, y: e.y + 2 + rand(-2, 2), vx: 0.5, vy: rand(-0.1, 0.1), life: rand(8, 14), max: 14, c: "#8a92a2" });
        }
        if (e.x > e.stopX) e.x += e.vx;
        else {
          e.y = e.baseY + Math.sin(e.t * 0.03 + e.phase) * 13;
          e.fireT++;
          if (e.fireT >= 55) {
            e.fireT = 0;
            nWay(e.x - 7, e.y, 7, 0.95, 1.1, { c: "#ff5090", core: "#ffe0f0" });
          }
          if (e.t > 480) { e.vx = 0.85; e.x += e.vx; e.stopX = -999; }
        }
        break;
    }
    if (e.x < -27 || e.x > W + 53 || e.y < -33 || e.y > H + 33) {
      enemies.splice(i, 1);
      continue;
    }
    if (player.alive && player.inv <= 0 && hit(e.x, e.y, e.r * 0.8, player.x, player.y, player.r)) {
      killPlayer('body');
    }
  }
}
const drawEnemySpr = {
  grunt: (e, f) => blit(f ? SPR.grunt1 : SPR.grunt0, e.x, e.y),
  wavy: (e, f) => blit(f ? SPR.tengu1 : SPR.tengu0, e.x, e.y),
  lantern: (e, f) => blit(f ? SPR.lantern1 : SPR.lantern0, e.x, e.y),
  charger: (e) => blit(SPR.charger, e.x, e.y),
  heavy: (e) => blit(Math.floor(frameCount / 4) % 2 ? SPR.airship1 : SPR.airship0, e.x, e.y), // プロペラ回転
  jet: (e) => {
    ctx.save();
    ctx.translate(rnd(e.x), rnd(e.y));
    ctx.rotate(e.ang - Math.PI); // スプライトは左向き基準
    ctx.drawImage(SPR.jet, -6, -3);
    ctx.restore();
  },
  // 僚機ドローン（絵は C の SPR.knightClone0/1）。[喜入] 影分身の半透明はやめた（実体のある機械なので）
  kclone: (e) => blit(Math.floor(frameCount / 8) % 2 ? SPR.knightClone1 : SPR.knightClone0, e.x, e.y),
  // --- 鹿児島ゆかりの敵 ---
  kibi: (e) => {
    ctx.save();
    ctx.translate(rnd(e.x), rnd(e.y));
    ctx.rotate(Math.atan2(e.vy, e.vx) - Math.PI); // スプライトは左向き基準
    ctx.drawImage(SPR.kibi, -4, -1);
    ctx.restore();
  },
  buta: (e) => blit(SPR.buta, e.x, e.y + (e.vy > 2.3 ? 1 : 0)),
  rocket: (e) => {
    blit(SPR.rocket, e.x, e.y);
    ctx.fillStyle = frameCount % 4 < 2 ? "#ffd23c" : "#ff7a20"; // 噴射炎
    ctx.fillRect(rnd(e.x) - 1, rnd(e.y) + 7, 3, 2 + frameCount % 3);
  },
  funseki: (e, f) => blit(f ? SPR.funseki1 : SPR.funseki0, e.x, e.y),
  kasa: (e) => blit(SPR.kasa, e.x, e.y),
  tsuru: (e) => blit(Math.floor((frameCount + e.phase * 9) / 7) % 2 ? SPR.tsuru1 : SPR.tsuru0, e.x, e.y),
  kiriko: (e) => {
    blit(e.blue ? SPR.kirikoB : SPR.kirikoR, e.x, e.y);
    // カット面を走るきらめき
    const tw = (frameCount + (e.blue ? 20 : 0)) % 44;
    if (tw < 8) {
      const sx = rnd(e.x) - 3 + (tw >> 1) * 2, sy = rnd(e.y) - 3 + (tw >> 1) * 2;
      ctx.fillStyle = "#ffffff";
      ctx.fillRect(sx - 1, sy, 3, 1);
      ctx.fillRect(sx, sy - 1, 1, 3);
    }
  },
  daikon: (e) => blit(SPR.daikon, e.x, e.y),
  komikan: (e) => blit(SPR.komikan, e.x, e.y),
};
function drawEnemies() {
  const f = Math.floor(frameCount / 8) % 2;
  for (const e of enemies) {
    drawEnemySpr[e.type](e, f);
    // 被弾フラッシュ (加算合成で白く光らせる)
    if (e.hitT > 0) {
      ctx.globalCompositeOperation = "lighter";
      drawEnemySpr[e.type](e, f);
      drawEnemySpr[e.type](e, f);
      ctx.globalCompositeOperation = "source-over";
    }
  }
}
