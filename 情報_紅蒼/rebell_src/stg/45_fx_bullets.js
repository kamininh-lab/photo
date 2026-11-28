// 粒・爆発・ポップアップ・敵弾（元の 2267〜2459 行）: spark / ringFx / explosion / popup、eBullet / nWay / ring / clearEBullets、updateEBullets（被弾とかすり）
/* ---------------- パーティクル / 爆発 / ポップアップ ---------------- */
const SPARK_COLS = ["#fff8e0", "#ffd23c", "#ff8a2a", "#c03020"];
function spark(x, y, c, n, spd) {
  for (let i = 0; i < n; i++) {
    const a = rand(0, TAU), s = rand(spd * 0.3, spd);
    particles.push({ type: "spark", x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(14, 30), max: 30, c });
  }
}
function ringFx(x, y, r0, c) {
  particles.push({ type: "ring", x, y, r0, life: 14, max: 14, c });
}
function absorbFx(x, y) {
  if (particles.length > 400) return;
  particles.push({ type: "absorb", x, y, life: 45, max: 45 });
}
function explosion(x, y, size) {
  const scale = size >= 3 ? 3 : size >= 1.6 ? 2 : 1;
  exps.push({ x, y, t: 0, scale });
  spark(x, y, null, 5 + scale * 3, 1.2 * scale);
}
function popup(x, y, str, color) {
  if (popups.length > 30) popups.shift();
  popups.push({ x, y, str, color: color || "#ffffff", t: 42 });
}
// かな・漢字のポップアップ (名物の名前など)。[喜入] 字は HUD の層に F が描く（320x180 の絵の中に日本語を描かない）。
//   ここは場所と時計だけ持つ: popups の中の { x, y, text, color, t: 70 → 0, vy, label: true }。x・y は 320x180 のドット（名札の上のまん中）
function popupLabel(x, y, text, color) {
  if (popups.length > 30) popups.shift();
  // 同時に出た名札は重ならないよう下へ積む。数字のポップと違い、ゆっくり下へ流れる
  let n = 0;
  for (const p of popups) if (p.label && p.t > 36) n++;
  // [まとめ] 少し前に出た名札（t が 36 以下で、上の数に入らないもの）が同じ所に残っていたら、その下へずらす（HUD の層の字は高さ 4.3 ドット）
  let yy = y + n * 12;
  for (let k = 0; k < 8 && popups.some(p => p.label && Math.abs(p.x - x) < 64 && Math.abs(p.y - yy) < 6); k++) yy += 7;
  popups.push({ x, y: yy, text, color, t: 70, vy: -0.08, label: true });
}
function updateParticles() {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    if (p.type === "absorb") {
      if (player.alive) {
        const a = Math.atan2(player.y - p.y, player.x - p.x);
        p.x += Math.cos(a) * 3.4;
        p.y += Math.sin(a) * 3.4;
        if (dist2(p.x, p.y, player.x, player.y) < 25) p.life = 0;
      } else {
        p.y -= 0.5;
      }
    } else if (p.type === "spark") {
      p.x += p.vx; p.y += p.vy;
      p.vx *= 0.94; p.vy *= 0.94;
    }
    p.life--;
    if (p.life <= 0) particles.splice(i, 1);
  }
  for (let i = exps.length - 1; i >= 0; i--) {
    exps[i].t++;
    if (exps[i].t >= 15) exps.splice(i, 1);
  }
  for (let i = popups.length - 1; i >= 0; i--) {
    popups[i].t--;
    popups[i].y -= popups[i].vy === undefined ? 0.25 : popups[i].vy;
    if (popups[i].t <= 0) popups.splice(i, 1);
  }
}
function drawParticles() {
  for (const p of particles) {
    const fr = p.life / p.max;
    if (p.type === "spark") {
      ctx.fillStyle = p.c || SPARK_COLS[Math.min(3, Math.floor((1 - fr) * 4))];
      const s = fr > 0.5 ? 2 : 1;
      ctx.fillRect(rnd(p.x), rnd(p.y), s, s);
    } else if (p.type === "ring") {
      const rr = p.r0 * (1.2 - fr);
      ctx.fillStyle = p.c;
      for (let k = 0; k < 20; k++) {
        const a = k / 20 * TAU;
        ctx.fillRect(rnd(p.x + Math.cos(a) * rr), rnd(p.y + Math.sin(a) * rr), 1, 1);
      }
    } else { // absorb
      ctx.fillStyle = "#58d8ff";
      ctx.fillRect(rnd(p.x) - 1, rnd(p.y) - 1, 2, 2);
      if (p.life % 4 < 2) { ctx.fillStyle = "#ffffff"; ctx.fillRect(rnd(p.x), rnd(p.y), 1, 1); }
    }
  }
}
function drawExps() {
  for (const e of exps) {
    const f = Math.min(4, Math.floor(e.t / 3));
    blitScaled(EXP_FRAMES[f], e.x, e.y, e.scale);
  }
}
function drawPopups() {
  for (const p of popups) {
    if (p.label) continue; // 名札の字は HUD の層（F）
    if (p.t < 8 && p.t % 2 === 0) continue;
    const scl = p.t > 36 ? 2 : 1; // 出た瞬間は大きくポップ
    const px = p.x - textW(p.str, scl) / 2;
    drawText(p.str, px + 1, p.y + 1, "#100c1c", scl); // 影で視認性アップ
    drawText(p.str, px, p.y, p.color, scl);
  }
}

/* ---------------- 弾 ---------------- */
// [直し] 橙の敵弾（哨戒ドローンの輪・砲台の 5 way・機竜の輪）の芯の色。元は白っぽい "#fff0d0" で、紅の炎の弾（橙 → 黄 → 白）が画面を埋めると、敵弾の列がまぎれて見えた。
//   ふちの橙は残して、芯だけ黄緑にする（形・大きさ・当たりは同じ）
const EB_ORANGE_CORE = "#b8ff6a";
function eBullet(x, y, ang, spd, opt) {
  opt = opt || {};
  eBullets.push({
    x, y, ang, spd,
    vx: Math.cos(ang) * spd, vy: Math.sin(ang) * spd,
    r: opt.r || 2, c: opt.c || "#f04858", core: opt.core || "#ffe0e6",
    spin: opt.spin || 0, accel: opt.accel || 0, grazed: false,
  });
}
function aimAng(x, y) { return Math.atan2(player.y - y, player.x - x); }
function nWay(x, y, n, spread, spd, opt, baseAng) {
  const base = (baseAng === undefined) ? aimAng(x, y) : baseAng;
  for (let i = 0; i < n; i++) {
    const a = n === 1 ? base : base - spread / 2 + spread * i / (n - 1);
    eBullet(x, y, a, spd, opt);
  }
}
function ring(x, y, n, spd, opt, baseAng) {
  const base = baseAng || 0;
  for (let i = 0; i < n; i++) eBullet(x, y, base + TAU * i / n, spd, opt);
}
function clearEBullets(reward) {
  for (let i = 0; i < eBullets.length; i++) {
    if (reward) addScore(10);
    if (i < 150) absorbFx(eBullets[i].x, eBullets[i].y);
  }
  eBullets = [];
}
// 撃破時の弾消し (爽快ポイント)
function cancelBulletsAround(x, y, rad, mult) {
  let n = 0;
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    if (dist2(b.x, b.y, x, y) < rad * rad) {
      addScore(10 * mult);
      absorbFx(b.x, b.y);
      eBullets.splice(i, 1);
      n++;
    }
  }
  if (n > 0) sfx.cancel();
  return n;
}

function updateEBullets() {
  for (let i = eBullets.length - 1; i >= 0; i--) {
    const b = eBullets[i];
    if (b.spin) {
      b.ang += b.spin;
      b.vx = Math.cos(b.ang) * b.spd;
      b.vy = Math.sin(b.ang) * b.spd;
    }
    if (b.accel) {
      b.spd += b.accel;
      b.vx = Math.cos(b.ang) * b.spd;
      b.vy = Math.sin(b.ang) * b.spd;
    }
    b.x += b.vx; b.y += b.vy;
    if (b.x < -14 || b.x > W + 14 || b.y < -14 || b.y > H + 14) { eBullets.splice(i, 1); continue; }

    if (player.alive && player.inv <= 0) {
      const d2 = dist2(b.x, b.y, player.x, player.y);
      const hitR = b.r + player.r;
      if (d2 < hitR * hitR) {
        killPlayer('bullet');
        if (!DEBUG.god) return; // [REBELL] 元は return; だけ。確認用の無敵のときは敵弾を消さないので、残りの弾も進める
      }
      const gr = b.r + player.r + 5;
      if (!b.grazed && d2 < gr * gr) {
        b.grazed = true;
        addScore(300);
        crossAdd(0.5); // [喜入] かすりで交錯ゲージ（1 発 1 回）
        spark(player.x, player.y, "#ffffff", 2, 0.8);
        sfx.graze();
        // びくっ! かすめた弾に幼竜もびっくりして、あわてて羽ばたく
        if (player.startleCd <= 0) {
          player.startleT = 14;
          player.startleCd = 90;
          emote("sweat", 26);
        }
      }
    }
  }
}
function drawEBullets() {
  for (const b of eBullets) {
    blit(bulletSprite(b.c, b.core, b.r + 1), b.x, b.y);
  }
}
