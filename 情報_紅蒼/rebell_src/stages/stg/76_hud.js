// 絵の中の HUD と演出（元の 4149〜4267 行。75_update_hud.js から。持ち主: F）: drawHUD（320x180 の絵の中に残すもの）、drawWarning（WARNING の帯）
//   字（得点・連鎖・パワー・ボスの名前・字幕・WARNING・口上・吹き出し）は、ぜんぶ HUD の層（85_hud.js の hudDraw。1920x1080）へ移した。
//   320x180 の絵の中には日本語を描かない（元は MS Gothic 頼みで、広げるとにじむ）。ここに残すのは、帯と線と脈だけ
//   drawBombFx は 50_player.js、tintCanvas は 05_tools.js へ移した
/* ---------------- HUD / 画面 ---------------- */
function drawHUD() {
  // 上の黒い帯（y 0〜9。HUD の層の y 0〜60 と同じ所。中身は hudDraw が描く）
  ctx.fillStyle = "rgba(0,0,0,0.55)";
  ctx.fillRect(0, 0, W, 10);
  // ピンチのときは画面の縁が赤く脈動する（元は「ハート残り 1」。いまは 51_party.js の partyPinch: 前の子が 25% 以下か、相棒が倒れている）
  if (partyPinch() && player.alive) {
    const a = 0.15 + 0.13 * Math.sin(frameCount * 0.18);
    ctx.fillStyle = "rgba(255,24,40," + a.toFixed(3) + ")";
    ctx.fillRect(0, 0, W, 3);
    ctx.fillRect(0, H - 3, W, 3);
    ctx.fillRect(0, 3, 3, H - 6);
    ctx.fillRect(W - 3, 3, 3, H - 6);
  }
  // ボスの体力の線（65_boss.js。名前の字は HUD の層）
  drawBossBar();
  // [REBELL] 外したもの: SC・HI の数字、ハート、HARD、ボムの玉、P の棒、連鎖「xN」と残りの棒、MUTE / AUTO、スマホ用のボムのボタン
  //   （連鎖・得点・パワー・AUTO は HUD の層へ。HI は保存しないので出さない）
}
// [REBELL] ここにあった drawCaptions（開幕の地名・桜島の噴火速報）は外した。地名は題のカードに入り、噴火の速報は HUD の層に出る（85_hud.js）
// WARNING の帯（敵弾より下のレイヤー）。字（W A R N I N G とボスの名前）は HUD の層
function drawWarning() {
  if (warnT <= 0) return;
  // シネマ風の帯
  ctx.fillStyle = "rgba(10,4,18,0.72)";
  ctx.fillRect(0, H / 2 - 26, W, 46);
  const hot = Math.floor(warnT / 15) % 2 === 0;
  ctx.fillStyle = hot ? "#ff2432" : "#701018";
  ctx.fillRect(0, H / 2 - 26, W, 1);
  ctx.fillRect(0, H / 2 + 19, W, 1);
}
