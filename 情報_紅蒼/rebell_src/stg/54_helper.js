// お助け: 咲とマンタとイルカ（元の桜島フェリー。元の 2944〜3013 行。持ち主: D）: updateFerry / drawFerry / helperAnchor
//   変数 ferry・ferryTimer と関数の名前は元のまま（ほかの断片が使う）。nearestEnemyTo は 56_items.js にある
//   来る時機・動き・援護の弾（45 コマごと・速さ 2.6・威力 2）・アイテムの割合は元のまま。
//   変えた所: 絵（マンタに座った咲 ＋ イルカ 2 頭）、アイテムはイルカが打ち上げる、名札と声援は消してひとこと（sayAs）に、音
//   当たり判定は無い
// 来たときの合図: 汽笛 → イルカの声（高い音 2 つ）
sfx.ferryHorn = function () { tone(1500, 0.1, "sine", 0.06, 900); tone(2100, 0.16, "sine", 0.045, -500); };
function updateFerry() {
  if (!ferry) {
    ferryTimer--;
    if (ferryTimer <= 0) {
      // hopT = イルカがはねている残りコマ、waveT = 咲が手をふっている残りコマ、said = この回の「イルカさん、今です！」を言ったか
      ferry = { x: W + 24, y: 150, t: 0, fireT: 0, itemT: 120, hopT: 0, waveT: 0, said: false };
      sfx.ferryHorn();
    }
    return;
  }
  const f = ferry;
  f.t++;
  f.x -= 0.35;
  f.y = 150 + Math.sin(f.t * 0.04) * 1.2;
  if (f.hopT > 0) f.hopT--;
  if (f.waveT > 0) f.waveT--;
  if (f.x < -30) {
    ferry = null;
    ferryTimer = 1500 + Math.floor(rand(0, 900)); // 次に来るのは 25〜40 秒後
    return;
  }
  // ひとこと（設計書 A.8）: 来たコマに たまりん、画面に入ったころ（x = 305）に咲
  if (f.t === 1) sayAs("tamarin", "さきだ！", 60, true);
  if (f.t === 110) sayAs("saki", "まかせてください！", 110, true);
  // 援護: マンタの水鉄砲。最も近い敵 (またはボス) を狙う
  f.fireT++;
  if (f.fireT >= 45 && f.x > 10 && f.x < W - 5) {
    const tgt = nearestEnemyTo(f.x, f.y - 8);
    if (tgt) {
      f.fireT = 0;
      const a = Math.atan2(tgt.y - (f.y - 8), tgt.x - f.x);
      pBullets.push({
        x: f.x, y: f.y - 8, vx: Math.cos(a) * 2.6, vy: Math.sin(a) * 2.6,
        r: 1.8, dmg: 2, pierce: 0, hitSet: null, opt: false, ferry: true,
      });
      spark(f.x, f.y - 9, "#9fe8ff", 3, 0.8);
      sfx.splash();
    }
  }
  // アイテム: 前を泳ぐイルカが、鼻先で打ち上げる (放物線は元のまま)
  f.itemT--;
  if (f.itemT <= 0 && f.x > 20 && f.x < W - 10) {
    f.itemT = 240;
    const r2 = rng(); // [REBELL] Math.random() → rng()
    let type;
    const hChance = partyHurt() ? 0.25 : 0.08; // 回復はまれ (二人が弱っていると少し出やすい)
    if (r2 < hChance) type = "H";
    else {
      const r3 = (r2 - hChance) / (1 - hChance);
      type = r3 < 0.55 ? "G" : r3 < 0.9 ? "P" : "B";
    }
    items.push({ x: f.x - 16, y: f.y + 2, type, t: 0, vx: 0.3, vy: -1.9, thrown: true, kind: type === "G" ? pickMeibutsu() : 0 });
    spark(f.x - 16, f.y + 1, "#7cffb0", 4, 0.7);
    spark(f.x - 16, f.y + 3, "#cfe0f8", 3, 0.7);
    sfx.item();
    f.hopT = 20; f.waveT = 30;
    // [直し] 出せたときだけ said を立てる。1 個めは「まかせてください！」（force・そのあと 170f は force なしのひとことが出ない）の間に投げるので、
    //   出せなければ、次のアイテム（240f あと）で言う（60_enemies.js の enHint と同じやり方）
    if (!f.said) { const before = speech; sayAs("saki", "イルカさん、今です！", 90); if (speech !== before) f.said = true; }
  }
}
function drawFerry() {
  if (!ferry) return;
  const f = ferry;
  const fr = Math.floor(frameCount / 8) % 2;
  // イルカ 2 頭（前と後ろ。8 コマごとに 0/1 を入れかえ、後ろは逆の位相）。前のイルカは、アイテムを打ち上げるとき 20 コマはねる
  const hop = f.hopT > 0 ? Math.sin((20 - f.hopT) / 20 * Math.PI) * 7 : 0;
  blit(f.hopT > 0 ? (f.hopT > 10 ? SPR.dolphin0 : SPR.dolphin1) : (fr ? SPR.dolphin1 : SPR.dolphin0), f.x - 16, f.y + 2 - hop - (fr ? 0 : 1));
  blit(fr ? SPR.dolphin0 : SPR.dolphin1, f.x + 15, f.y + 3 - (fr ? 1 : 0));
  // マンタ（12 コマごとに、ひれの先が上下）と、その背の咲
  blit(Math.floor(frameCount / 12) % 2 ? SPR.manta1 : SPR.manta0, f.x, f.y);
  const wave = (f.t >= 110 && f.t < 220) || f.waveT > 0;
  blit(wave && Math.floor(frameCount / 8) % 2 ? SPR.sakiR1 : SPR.sakiR0, f.x - 1, f.y - 8);
  // 波しぶき
  ctx.fillStyle = "#8a9ac8";
  if (Math.floor(frameCount / 6) % 2 === 0) ctx.fillRect(rnd(f.x) - 18, rnd(f.y) + 5, 2, 1);
  else ctx.fillRect(rnd(f.x) + 16, rnd(f.y) + 5, 2, 1);
}

// お助けの頭の上の点（担当の間の約束。A の speechAnchor と F が使う）。いないとき・画面の外（来たコマは x 344）のとき null
function helperAnchor() { return ferry && ferry.x <= 312 ? { x: ferry.x - 1, y: ferry.y - 14 } : null; }
// 確認用: お助けの中身を数で読む口（RB.Shooter.debug.helper()。読むだけ）
DEBUG.helper = function () { return { timer: ferryTimer, anchor: helperAnchor(), ferry: ferry ? { x: ferry.x, y: ferry.y, t: ferry.t, itemT: ferry.itemT, hopT: ferry.hopT, waveT: ferry.waveT, said: ferry.said } : null }; };
