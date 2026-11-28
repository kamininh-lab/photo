// 画面の合成と 1 コマの進め方（元の 4516〜4526・4658〜4754 行。持ち主: F）: drawMiniDragon、drawFrozenGame（止まった戦場）、drawGame、tick、draw
//   外したもの: タイトル（元の 4301〜4514 行）、ゲームオーバーとクリアの画面（4528〜4657。REBELL の画面を使う）、自前のループ（4756〜4768）
//   drawMiniDragon は、外した結果の画面だけが使っていた（いまは呼ぶ所が無い。泣く・喜ぶ小さな幼竜。あとの演出用に残した）
// 画面演出用のミニ幼竜 (クリア・ゲームオーバー画面で感情たっぷりに動く)
function drawMiniDragon(x, y, face, opt) {
  opt = opt || {};
  const tr = [];
  for (let k = 0; k < 30; k++) {
    tr.push({ x: x - k * 1.2, y: y + Math.sin(k * 0.22 - animT * 0.12) * (opt.wave || 1.2) * Math.min(1, k / 8) });
  }
  drawDragon(tr, x, y, SPR.pSeg, opt.open ? SPR.playerHeadOpen : SPR.playerHead, 4, "#b8ffd0", 0, opt.wag || 0, BODY_LINK);
  blit(Math.floor(animT / (opt.flap || 6)) % 2 ? SPR.wing1 : SPR.wing0, x - 8, y - 3);
  drawFace(rnd(x) - 3, rnd(y) - 2, face, 1, 0, !!opt.open, false);
}

function drawFrozenGame() {
  drawBg();
  drawFerry();
  drawItems();
  drawEnemies();
  drawBoss();
  drawPlayer();
  drawPBullets();
  drawExps();
  drawParticles();
  drawPopups();
  drawEBullets(); // 敵弾は常に最前面 (視認性最優先)
}

function drawGame() {
  ctx.fillStyle = "#000";
  ctx.fillRect(0, 0, W, H); // シェイク時の画面端の残像を防ぐ
  ctx.save();
  if (shake > 0.3 && !paused && G.state !== 'talk') ctx.translate(rnd(rand(-shake, shake)), rnd(rand(-shake, shake)));
  drawBg();
  drawFerry();
  drawMarks();
  drawItems();
  drawEnemies();
  drawBoss();
  drawPlayer();
  drawPlayerTalk();      // 感情アイコン（吹き出しは HUD の層。85_hud.js）
  drawPBullets();
  drawExps();
  drawParticles();
  drawPopups();
  // [REBELL] ここにあった drawCaptions()（地名・噴火の速報）は外した。字は HUD の層
  drawWarning();         // WARNING の帯だけ（字は HUD の層）
  drawBombFx();
  drawEBullets(); // 敵弾は常に最前面 (視認性最優先)
  ctx.restore();
  // ボスが倒れたあとの口上（「操縦信号 途絶」→「機竜、暴走」）: 暗幕だけ、絵の中に描く。字は HUD の層（85_hud.js の hudOmen）
  //   [REBELL] 元は omenT 220 → 0 で「これで終わると思うな。。。」。いまは 150 → 0（入れるのは 65_boss.js）。150 より大きい値が入っていても、暗幕は 0 から始まる
  if (omenT > 0) {
    const oa = 0.55 * clamp((1 - omenT / 150) * 3, 0, 1);
    if (oa > 0) {
      ctx.fillStyle = "rgba(6,0,10," + oa.toFixed(3) + ")";
      ctx.fillRect(0, 0, W, H);
    }
  }
  drawHUD();
  // [REBELL] ここにあった一時停止の暗幕と文字は外した。ポーズの表示は hudDraw（85_hud.js）が、REBELL の細かい層に描く
}

/* ---------------- メインループ ---------------- */
function tick() {
  stateT++;
  if (!(state === "play" && paused)) animT++;
  if (state === "play") {
    if (!paused) {
      if (freezeT > 0) freezeT--; // ヒットストップ
      else updateGame();
    }
  } else {
    updateBg();
    updateParticles();
    if (G.state === 'clear') updateFireworks();      // [REBELL] 花火は、REBELL のクリアの画面の間だけ上げる（クリアの後の会話の間は上げない）
    // [REBELL] ここにあった「タイトルなら updateTitle()」は外した
  }
}
function draw() {
  // [REBELL] 元は title / play / gameover / clear で 4 つの画面を振り分けていた。タイトルは無い。
  //   play 以外（始まる前の会話・ゲームオーバー・クリア）は、止まった戦場（クリアの画面なら花火も）だけを描く。その上に REBELL の画面が重なる
  if (state === "play") drawGame();
  else {
    drawFrozenGame();
    if (G.state === 'clear') drawFireworks();
  }
  // 白い幕（rbFlashT。入れるのと減らすのは 90_rebell.js）。絵の中に描くのは、空の会話の間（hudDraw が呼ばれない）にも、白が引くところを見せるため
  if (rbFlashT > 0) {
    ctx.fillStyle = "rgba(255,255,255," + clamp(rbFlashT / 40, 0, 1).toFixed(3) + ")";
    ctx.fillRect(0, 0, W, H);
  }
}
// [REBELL] ここにあった自前のメインループ（loop）は外した。RB.Shooter.update / idle / draw を、REBELL のループ（90_main.js）が呼ぶ
