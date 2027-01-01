// アイテム（元の 2932〜2943・3015〜3119 行。55_ferry_items.js から。持ち主: B）: nearestEnemyTo、dropItem、updateItems（P・B・H・名物 G）、drawItems
function nearestEnemyTo(x, y) {
  let best = null, bd = Infinity;
  for (const e of enemies) {
    const d = dist2(e.x, e.y, x, y);
    if (d < bd) { bd = d; best = e; }
  }
  if (boss && !boss.dying && !boss.entering && !boss.leaving) {
    const d = dist2(boss.x, boss.y, x, y);
    if (d < bd) { bd = d; best = boss; }
  }
  return best;
}
/* ---------------- アイテム ---------------- */
function dropItem(x, y, type) {
  // 得点アイテム (G) は鹿児島名物のどれかになる
  items.push({ x, y, type, t: rand(0, 60), vx: -0.37, kind: type === "G" ? pickMeibutsu() : 0 });
}
function updateItems() {
  for (let i = items.length - 1; i >= 0; i--) {
    const it = items[i];
    it.t++;
    if (player.alive && dist2(it.x, it.y, player.x, player.y) < 36 * 36) {
      const a = Math.atan2(player.y - it.y, player.x - it.x);
      it.x += Math.cos(a) * 2.0;
      it.y += Math.sin(a) * 2.0;
      player.sparkleT = 8; // アイテムが近づくと目がキラキラ
    } else if (it.thrown) {
      // フェリーからの投擲: 放物線で上がり、頂点を過ぎたら漂いに移行
      it.vy += 0.04;
      it.x += it.vx;
      it.y += it.vy;
      if (it.vy >= 0.2) { it.thrown = false; it.vx = -0.37; }
    } else {
      it.x += it.vx;
      it.y += Math.sin(it.t * 0.06) * 0.17;
    }
    if (it.x < -10) { items.splice(i, 1); continue; }
    if (player.alive && hit(it.x, it.y, 5, player.x, player.y, 3)) {
      if (it.type === "P") {
        if (power < 4) {
          power++;
          // [直し] 「PMAX!」は 2 倍の字で幅 40 ドットあり、自機の真上に出すと竜と二人が隠れた。自機の下（画面の下のはしに近いときは上）へ出して、自機から離れるほうへ流す
          if (power >= 4) { const up = player.y > 150; popups.push({ x: player.x, y: player.y + (up ? -30 : 9), str: "PMAX!", color: "#ff9ab8", t: 42, vy: up ? 0.25 : -0.25 }); }
          else popup(player.x, player.y - 8, "P+", "#ff9ab8");
          if (power >= 4) { say(SATSUMA.good, 70, true); emote("star", 56); } // 「よかど!」
          else emote("note", 44);
        } else { addScore(1000); popup(player.x, player.y - 8, "+1000", "#ff9ab8"); }
      } else if (it.type === "B") {
        // [喜入] ボムの数 → 交錯ゲージ +50（2 本とも満タンなら、元どおり +2000 点）
        if (crossFull()) { addScore(2000); popup(player.x, player.y - 8, "+2000", "#7ce88f"); }
        else { crossAdd(50); popup(player.x, player.y - 8, "B+", "#7ce88f"); }
        emote("star", 44);
      } else if (it.type === "H") {
        // [喜入] ハート 1 つ → 前の子（満タンなら後ろの子）の HP を 35% 戻す。二人とも満タンなら、元どおり +2000 点
        if (partyHeal(0.35)) {
          popup(player.x, player.y - 8, "HP+", "#ff8aa0");
          ringFx(player.x, player.y, 10, "#ff8aa0");
          player.reliefT = 26; // うるうる → にぱっ
          player.dizzyT = 0;
        } else {
          addScore(2000);
          popup(player.x, player.y - 8, "+2000", "#ff8aa0");
        }
        emote("heart", 56);
      } else {
        // 鹿児島名物をぱくっ (もぐもぐ)
        const k = it.kind || 0, m = MEIBUTSU[k];
        addScore(m.pts);
        player.munchT = 32;
        if (meibutsuGot[k]++ === 0) {
          // はじめて食べた名物は名前が出る
          popupLabel(player.x, player.y + 9, m.name, "#ffe8a0");
          if (meibutsuGot.every(n => n > 0)) {
            // 全6種類を食べたら名物コンプリート!
            addScore(10000);
            popupLabel(player.x, player.y + 9, "名物コンプリート! +10000", "#7cffb0");
            ringFx(player.x, player.y, 16, "#ffe23c");
            sfx.extend();
            say(SATSUMA.yum, 84, true);
            emote("star", 60);
          } else if (k >= 4) {
            say(SATSUMA.yum, 64); // 黒豚としろくまは格別「うんまか!」
          }
        }
      }
      spark(it.x, it.y, "#ffe080", 5, 1);
      player.happyT = 40; // アイテムでにっこり
      sfx.item();
      items.splice(i, 1);
    }
  }
}
function drawItems() {
  for (const it of items) {
    // 画面外に消えそうなアイテムは点滅で警告
    if (it.x < 26 && Math.floor(it.t / 4) % 2 === 0) continue;
    const bob = rnd(Math.sin(it.t * 0.1) * 1.5);
    if (it.type === "P") blit(SPR.itemP, it.x, it.y + bob);
    else if (it.type === "B") blit(SPR.itemB, it.x, it.y + bob);
    else if (it.type === "H") {
      // 赤いハート (定期的にきらめいて目立つ)
      blit(SPR.itemH, it.x, it.y + bob);
      if (it.t % 30 < 6) {
        ctx.globalCompositeOperation = "lighter";
        blit(SPR.itemH, it.x, it.y + bob);
        ctx.globalCompositeOperation = "source-over";
      }
    }
    else {
      // 鹿児島名物 (しろくまはきらっと光って珍しさを主張)
      const m = MEIBUTSU[it.kind || 0];
      blit(m.spr, it.x, it.y + bob);
      if (it.kind === 5 && it.t % 24 < 5) {
        ctx.fillStyle = "#ffffff";
        ctx.fillRect(rnd(it.x) + 3, rnd(it.y) + bob - 5, 1, 3);
        ctx.fillRect(rnd(it.x) + 2, rnd(it.y) + bob - 4, 3, 1);
      }
    }
  }
}
