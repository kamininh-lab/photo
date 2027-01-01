// 1 コマぶんの更新の順番（元の 4087〜4148 行。75_update_hud.js から。持ち主: C）: updateGame。順番（お助け → 自機 → ボム → 自機弾 → 敵 → ボス → 敵弾 → アイテム → 粒）は元のまま
/* ---------------- 更新 ---------------- */
function updateGame() {
  frameCount++;
  updateBg();
  if (warnT > 0) warnT--;
  // 暴走（第二形態）の前の口上 150f（「操縦信号 途絶」→「機竜、暴走」。字は F が HUD の層に描く）。その間に、空が暗くなる（storm 0 → 1。雨は降らせない。20_background.js）
  if (omenT > 0) {
    omenT--;
    storm = Math.min(1, storm + 1 / 150);
    if (omenT === 50) sfx.thunder();
    if (omenT <= 0) spawnTrueBoss();
  }

  // チェイン維持タイマー
  if (chainT > 0) {
    chainT--;
    if (chainT === 0) chain = 0;
  }

  // タイムライン (ボス戦中は停止)
  if (!boss) {
    stageFrame++;
    while (evIdx < stageEvents.length && stageEvents[evIdx].t <= stageFrame) {
      stageEvents[evIdx].fn();
      evIdx++;
    }
  }
  updateDelayed();
  updateMarks();
  // セリフ・テロップのタイマー
  if (speech && --speech.t <= 0) speech = null;
  if (speechCd > 0) speechCd--;
  if (introT > 0) introT--;
  if (eruptMsgT > 0) eruptMsgT--;
  updateFerry();
  updatePlayer();
  updateBomb();
  updatePBullets();
  updateEnemies();
  updateBoss();
  updateEBullets();
  updateItems();
  updateParticles();
  if (shake > 0.3) shake *= 0.88; else shake = 0;

  // スコア報酬: 得点の節目（EXTENDS。40_state.js）ごとに、交錯ゲージを半分（50）足す。満タンなら +2000 点
  while (state === "play" && extendIdx < EXTENDS.length && score >= EXTENDS[extendIdx]) {
    extendIdx++;
    if (crossFull()) addScore(2000);
    else crossAdd(50);
    sfx.extend();
    ringFx(player.x, player.y, 14, "#7cffb0");
    popup(player.x, player.y - 10, "B+", "#7cffb0");
  }

  displayScore += Math.ceil((score - displayScore) * 0.2);
  if (displayScore > score) displayScore = score;
  if (state !== "play") { // [REBELL] ここにあった saveHi();（最高点の保存）は外した
    fwTimer = 24; // クリア画面の花火はひと呼吸おいてから
  }
}

