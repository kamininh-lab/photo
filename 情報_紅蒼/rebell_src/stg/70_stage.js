// 台本と遅延実行（元の 3990〜4085 行。持ち主: B）: MID_AT・BOSS_AT、stageEvents = buildStage()（at(秒, 出来事)）、delayed / setTimeoutFrames / updateDelayed
//   buildStage は読みこみ時に 1 回だけ動く。その場で setTimeoutFrames や sayAs を呼ぶ行を足すと、delayed の初期化より前なのでエラーになる（出来事の関数の中なら大丈夫）
//   [喜入] 約 3 分に合わせて、元の 35 件・232 体（132 秒）を 22 件・95 体（80 秒）に組みなおした（設計書 0.4）。それぞれの出来事の中身（高さ・数・間隔）は元の行のまま。
//   中ボスがいる間、台本の時計は止まる（75_update.js）。なので実時間では、44 秒より後ろは中ボスの長さぶん遅れる
/* ---------------- ステージ進行 ---------------- */
const BOSS_AT = 80; // ボス登場の秒数 (夕焼け→夜の進み具合もこれに合わせる。20_background.js の dayProgress)
const MID_AT = 44;  // 中ボス登場の秒数（C の再開・D の景色が読む）
const stageEvents = buildStage();
function buildStage() {
  const ev = [];
  const at = (sec, fn) => ev.push({ t: Math.round(sec * 60), fn });

  const gruntRow = (y, n, dy) => {
    for (let i = 0; i < n; i++) {
      const yy = y + (dy || 0) * i;
      setTimeoutFrames(i * 16, () => spawnEnemy("grunt", W + 10, yy));
    }
  };

  // 滑空爆雷機の編隊 (U字に滑空 / dip が負なら上へふくらむ)
  const tsuruFlock = (n, y, dip) => {
    for (let i = 0; i < n; i++) {
      setTimeoutFrames(1 + i * 26, () => spawnEnemy("tsuru", W + 12, y + (i % 2) * 14, { dip }));
    }
  };
  // 追尾機の編隊 (時間差で出撃)
  const spawnJets = (n, y) => {
    for (let i = 0; i < n; i++) {
      setTimeoutFrames(i * 18, () => spawnEnemy("jet", W + 10, clamp(y + (i % 2 ? 26 : -26) + rand(-8, 8), 16, H - 16)));
    }
  };

  // ―― 前半（2〜37.5 秒・11 件・54 体）: 帝国の機械が 1 種類ずつ顔を出す ――
  at(2,    () => { enHintReset(); gruntRow(40, 5, 0); });                 // ★哨戒ドローン（はじめから遊ぶたびに、ヒントのひとことを戻す）
  at(5,    () => gruntRow(140, 5, 0));
  at(8.5,  () => { for (let i = 0; i < 4; i++) setTimeoutFrames(i * 22, () => spawnEnemy("wavy", W + 10, 53 + i * 23)); }); // ★旋回ドローン
  at(12,   () => { spawnEnemy("lantern", W + 10, 50); spawnEnemy("lantern", W + 10, 130); gruntRow(90, 3, 0); });           // ★浮遊機雷
  at(15.5, () => kibiSchool(196, 6));                                   // ★水中ドローンの群れ
  at(18.5, () => {                                                      // ★突撃ミサイル
    for (let i = 0; i < 6; i++) setTimeoutFrames(i * 12, () => spawnEnemy("charger", W + 10, player.y + rand(-20, 20)));
    if (!enHintK) enHint("K");
  });
  at(22,   () => tsuruFlock(3, 40, 44));                                // ★滑空爆雷機
  at(25,   () => { spawnEnemy("heavy", W + 13, 90, { drop: "P" }); gruntRow(33, 3, 0); gruntRow(147, 3, 0); });             // ★帝国の飛行船（P）
  at(30.5, () => { spawnEnemy("buta", W + 12, 70); setTimeoutFrames(55, () => spawnEnemy("buta", W + 12, 50)); });          // ★ドラム缶機雷
  at(33.5, () => { for (let i = 0; i < 6; i++) setTimeoutFrames(i * 18, () => spawnEnemy("wavy", W + 10, 33 + (i % 3) * 53)); });
  at(37.5, () => { rocketAt(170, 44); setTimeoutFrames(50, () => rocketAt(240, 66)); gruntRow(60, 3, 0); });                // ★対空ミサイル

  // ―― 中ボス（いる間、台本は止まる。いなくなった所が再開の地点）――
  at(MID_AT, () => spawnBoss(true));

  // ―― 後半（47〜72.5 秒・8 件・41 体）――
  at(47,   () => { dropItem(W + 7, 67, "P"); gruntRow(100, 5, 0); spawnJets(2, 45); });                                    // ★追尾機
  at(49,   () => spawnEnemy("daikon", W + 14, 90, { drop: "H" }));                                                        // ★輸送コンテナ機（H。再開のすぐ後に回復が来る）
  at(51,   () => { eruptWave(5); setTimeoutFrames(150, () => kasaDrop(2)); });                                            // ★桜島噴火 → 噴石と落下傘機兵
  at(56.5, () => {
    for (let i = 0; i < 8; i++) setTimeoutFrames(i * 10, () => spawnEnemy("charger", W + 10, rand(20, H - 20)));
    if (!enHintK) enHint("K");
  });
  at(60,   () => { spawnEnemy("kiriko", W + 12, 62); kibiSchool(214, 5); });                                              // ★砲台ビット (紅)
  at(64.5, () => spawnEnemy("heavy", W + 13, 90, { drop: "B" }));                                                         // 飛行船（B）
  at(68,   () => { gruntRow(27, 4, 10); gruntRow(153, 4, -10); });
  at(72.5, () => spawnJets(3, 90));

  // ―― ボス ――
  at(BOSS_AT - 4, () => bossWarn()); // 居すわる敵を逃がす → WARNING（中身は C の 65_boss.js）
  at(BOSS_AT, () => spawnBoss(false));

  ev.sort((a, b) => a.t - b.t);
  return ev;
}
// フレーム遅延実行 (ポーズ中は進まない)
let delayed = [];
function setTimeoutFrames(frames, fn) { delayed.push({ left: frames, fn }); }
function updateDelayed() {
  for (let i = delayed.length - 1; i >= 0; i--) {
    delayed[i].left--;
    if (delayed[i].left <= 0) {
      const fn = delayed[i].fn;
      delayed.splice(i, 1);
      fn();
    }
  }
}
