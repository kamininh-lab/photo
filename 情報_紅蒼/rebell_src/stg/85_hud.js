// HUD の層（新規。持ち主: F）: 1920x1080 の仮想座標（ゲームの 1 ドット = 6）に、RB.UI.T で描く。クリアの評価もここ。
//   口は 4 つ（90_rebell.js が呼ぶ）: hudDraw(g)・hudOver(g)・hudGrade()・hudReset(fromCkpt)。
//   上の帯は y 0〜60（= 絵の中の黒い帯 10 ドット）。字は 24px 以上（HUD の層は SCALE / 4 倍で映るので、SCALE 2 では半分の大きさになる）。
//   帯の外（y 60 より下）に出すのは、ボスの名前と、出ている間だけの知らせ（題のカード・WARNING・噴火の速報・吹き出し・名物の名前・口上・交錯の題字・LEVEL UP）だけ。
//   HUD の層は絵のぜんぶより上に重なるので、字を描いた四角を hudRects に入れておき、最後に、その上の敵弾だけを 6 倍で描きなおす（元の作品は、字を敵弾より下に描いていた）。
//   ほかの担当の関数（partyPinch・crossBars・crossReady・speechAnchor ほか）は、「からの関数」のままでも落ちない形で読む
/* ---------------- HUD の層 ---------------- */
let hudRects = [];             // このコマに字を描いた四角 [x, y, w, h]（px）。hudDraw のたびに作りなおす
let hudLv = 0;                 // 覚えているレベル（G.pl.lv が増えたコマに「LEVEL UP!」を出す）
let hudLvAt = -9999;           // 「LEVEL UP!」を出しはじめた frameCount
let hudHpSeen = { kurenai: -1, aoi: -1 };          // 前に見た HP（減ったコマから 55f、顔を「ダメージ」にする）
let hudHurtAt = { kurenai: -9999, aoi: -9999 };
const HUD_CHAIN_COLS = ["#ffffff", "#ffe23c", "#ffb02a", "#ff7a2a", "#ff5a3c", "#ff3c5a", "#ff2a7a", "#ff28a0"];      // 連鎖の倍率ごとの色（元の HUD のまま）
// 吹き出しのふちの色と名前（咲の名前は、会話の帯の名札「大倉」にそろえる。たまりんは名前を出さない）
const HUD_WHO = {
  tamarin: { col: "#48b762", name: "" },
  kurenai: { col: "#ff4fb0", name: "紅" },
  aoi: { col: "#37e6ff", name: "蒼" },
  saki: { col: "#7ad8ff", name: "大倉" }
};
// ポーズの画面の操作の表（キーは js\00_core.js の KEYMAP）
const HUD_KEYS = [
  ["←→↑↓ / W A S D", "移動"],
  ["J / Z / Space（押したまま）", "ショット"],
  ["Q / E", "前に出る子を切りかえ（紅: 広がる重い弾　蒼: まっすぐ速い連射）"],
  ["F / V（K / X でも）", "紅蒼交錯（ゲージが 1 本たまっていて、二人そろっているとき。敵の弾を消す）"],
  ["Shift / L / C", "ゆっくり動く（当たる所が見える）"],
  ["1 / R", "回復薬（倒れた相棒も起きる）"],
  ["2 / T", "結晶（交錯ゲージ +12）"],
  ["Esc / P", "ポーズ"]
];

// 字の幅（px）
function hudTextW(g, s, size, font) { g.font = size + "px " + (font || RB.UI.font); return g.measureText(s).width; }
// 字を描いて、その四角を hudRects に入れる（中央寄せ。y はベースライン）
function hudTextRect(g, s, x, y, size, col, font, stroke, sw) {
  const w = hudTextW(g, s, size, font);
  RB.UI.T(g, s, x, y, size, col, "center", font, stroke, sw);
  hudRects.push([x - w / 2, y - size, w, size * 1.25]);
}
// 細い棒（白いふち 2px）。v = 0〜1。c1 → c2 → c1 の縦のグラデーション。横のグラデーション（交錯）のときは horiz = [色, 色, 色]
function hudBar(g, x, y, w, h, v, c1, c2, horiz) {
  g.fillStyle = "#ffffff"; g.fillRect(x, y, w, h);
  g.fillStyle = "#15122e"; g.fillRect(x + 2, y + 2, w - 4, h - 4);
  const iw = Math.round((w - 6) * clamp(v, 0, 1));
  if (iw <= 0) return;
  let gr;
  if (horiz) { gr = g.createLinearGradient(x + 3, 0, x + w - 3, 0); gr.addColorStop(0, horiz[0]); gr.addColorStop(0.5, horiz[1]); gr.addColorStop(1, horiz[2]); }
  else { gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c1); }
  g.fillStyle = gr; g.fillRect(x + 3, y + 3, iw, h - 6);
}

// 上の帯: 一人ぶん（顔 64x44 ＋ 名前 ＋ HP の棒 176x18）。x = 顔の左はし
function hudChar(g, who, x) {
  const U = RB.UI, p = G.pl, c = p.chars[who], K = who === "kurenai", front = p.who === who;
  if (hudHpSeen[who] >= 0 && c.hp < hudHpSeen[who] - 0.01) hudHurtAt[who] = frameCount;
  hudHpSeen[who] = c.hp;
  const expr = c.down ? "sad" : (frameCount - hudHurtAt[who] < 55 && frameCount >= hudHurtAt[who]) ? "damage" : "normal";
  g.fillStyle = "#2e2170"; g.fillRect(x, 8, 64, 44);
  if (U.drawFace) U.drawFace(g, who, expr, "hud", x, 8, 64, 44);
  g.imageSmoothingEnabled = false;
  if (c.down) { g.fillStyle = "rgba(40,0,10,0.55)"; g.fillRect(x, 8, 64, 44); }
  else if (!front) { g.fillStyle = "rgba(8,6,30,0.3)"; g.fillRect(x, 8, 64, 44); }      // 後ろの子は 70% の明るさ
  if (front && !c.down) { g.lineWidth = 3; g.strokeStyle = "#ffffff"; g.strokeRect(x + 1.5, 9.5, 61, 41); }      // 前にいる子は白い枠
  U.T(g, K ? "紅" : "蒼", x + 72, 43, 26, K ? "#ff4a5e" : "#37e6ff", "left", U.MIN, "#120a30", 5);
  if (c.down) U.T(g, "DOWN", x + 108, 41, 24, "#ff5a6a", "left", U.font, "#120a30", 5);
  else hudBar(g, x + 108, 22, 176, 18, c.max > 0 ? c.hp / c.max : 0, "#ff7a86", "#d82c46");
}
// 上の帯（y 0〜60）。fin = クリアの前の 90f（得点は score そのもの。displayScore は止まっている）
function hudBand(g, fin) {
  const U = RB.UI, p = G.pl, blink = Math.floor(G.t / 24) % 2 === 1, ok = !!(p && p.chars && p.chars.kurenai && p.chars.aoi);
  g.save();
  if (fin) { g.fillStyle = "rgba(0,0,0,0.55)"; g.fillRect(0, 0, 1920, 60); }      // 止まった戦場（drawFrozenGame）は絵の中の黒い帯を描かないので、ここで敷く
  if (!fin && player.alive && player.y < 22) g.globalAlpha = 0.45;      // 自機が帯の近くにいるときは、中身をうすくする
  if (ok) {
    hudChar(g, "kurenai", 12);
    hudChar(g, "aoi", 316);
    // 交錯ゲージ（0〜200 = 2 本）
    const cb = clamp(+crossBars() || 0, 0, 200), down = p.chars.kurenai.down || p.chars.aoi.down;
    if (cb >= 100 && down) U.T(g, "相棒が倒れている", 730, 41, 24, "#ffb8e6", "center", U.font, "#120a30", 5);
    else if (crossReady() && blink) U.T(g, "[F] 紅蒼交錯！", 730, 41, 24, "#ffe04a", "center", U.font, "#120a30", 5);
    else {
      U.T(g, "交錯", 624, 41, 24, "#ffb8e6", "left", U.font, "#120a30", 5);
      hudBar(g, 690, 22, 70, 18, Math.min(100, cb) / 100, null, null, ["#ff4fb0", "#ffffff", "#37e6ff"]);
      hudBar(g, 766, 22, 70, 18, (cb - 100) / 100, null, null, ["#ff4fb0", "#ffffff", "#37e6ff"]);
    }
    // 薬（ピンチで薬があるときは、案内「[1] 薬」と入れかえる）と結晶
    const spr = RB.SPR && RB.SPR.items;
    if (partyPinch() && p.potions >= 1 && blink) U.T(g, "[1] 薬", 1084, 41, 24, "#9dffb0", "left", U.font, "#120a30", 5);
    else {
      if (spr && spr.potion) g.drawImage(spr.potion, 1084, 14, 26, 32);
      U.T(g, "×" + (p.potions || 0), 1116, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    }
    if (p.crystals > 0) {
      if (spr && spr.crystal && spr.crystal[0]) g.drawImage(spr.crystal[0], 1186, 15, 24, 30);
      U.T(g, "×" + p.crystals, 1216, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    }
    U.T(g, "Lv." + (p.lv || 1), 1720, 41, 24, "#ffffff", "left", U.font, "#120a30", 5);
    // レベルが上がったコマ（hudReset のあと、最初に見た値からは出さない）
    if (hudLv > 0 && p.lv > hudLv) hudLvAt = frameCount;
    hudLv = p.lv || 1;
  }
  // 連鎖（2 から）
  if (chain >= 2) {
    const c = chainT > CHAIN_WINDOW - 6 ? "#ffffff" : HUD_CHAIN_COLS[Math.min(7, chainMult() - 1)];
    U.T(g, "x" + chain, 960, 44, 44, c, "center", U.font, "#120a30", 7);
    g.fillStyle = "#241a34"; g.fillRect(882, 52, 156, 4);
    g.fillStyle = c; g.fillRect(882, 52, Math.round(156 * clamp(chainT / CHAIN_WINDOW, 0, 1)), 4);
  }
  // パワー
  U.T(g, "P", 1280, 43, 26, "#ff9ab8", "left", U.font, "#120a30", 5);
  for (let i = 0; i < 4; i++) { g.fillStyle = i < power ? "#ff9ab8" : "#4a3050"; g.fillRect(1304 + i * 22, 21, 18, 18); }
  if (kbAutoFire) U.T(g, "AUTO", 1396, 41, 24, "#7cd8a8", "left", U.font, "#120a30", 5);
  // 得点（「SCORE」の字は出さない）
  U.T(g, String(fin ? score : displayScore), 1700, 44, 30, "#f0f0ff", "right", U.font, "#120a30", 6);
  g.restore();
}

// 題のカード（introT 170 → 0）: 本編の題の出し方を、上のほう（y 150〜330）に
function hudIntro(g) {
  if (introT <= 0 || (introT < 24 && introT % 4 < 2)) return;
  const U = RB.UI, e = Math.max(0, 170 - introT), S = G.S || {};
  g.save();
  g.globalAlpha = Math.min(1, e / 24);
  g.fillStyle = "rgba(8,4,30,0.75)"; g.fillRect(0, 150, 1920, 180);
  g.fillStyle = "#ff4fb0"; g.fillRect(0, 150, 1920 * Math.min(1, e / 30), 4);
  g.fillStyle = "#37e6ff"; g.fillRect(1920 - 1920 * Math.min(1, e / 30), 326, 1920, 4);
  if (S.title) U.T(g, S.title, 960, 215, 60, "#ffffff", "center", U.MIN, "#3a1470", 9);
  if (S.sub) U.T(g, S.sub, 960, 262, 26, "#c8b8ff", "center", U.SERIF, "#120a30", 5);
  U.T(g, INTRO_CAPTION, 960, 304, 26, "#ffe8a0", "center", U.font, "#100c1c", 5);
  g.restore();
  hudRects.push([0, 150, 1920, 180]);
}
// WARNING の字（帯は絵の中。76_hud.js の drawWarning）。15f ごとの明滅は元のまま
function hudWarning(g) {
  if (warnT <= 0 || Math.floor(warnT / 15) % 2 !== 0) return;
  const U = RB.UI;
  hudTextRect(g, "W A R N I N G", 960, 500, 90, "#ff2432", U.SERIF, "#2a0408", 10);
  if (BOSS_NAMES && BOSS_NAMES.warn) hudTextRect(g, BOSS_NAMES.warn, 960, 590, 32, "#ffb8c0", U.font, "#2a0408", 6);
}
// 桜島の噴火の速報
function hudErupt(g) {
  if (!(eruptMsgT > 0 && eruptMsgT % 16 < 11)) return;
  hudTextRect(g, eruptRocks ? "桜島 噴火！　噴石に注意" : "桜島 噴火！", 960, 184, 30, "#ffb060", RB.UI.font, "#100c1c", 6);
}
// 名物の名前など（popups の label: true。45_fx_bullets.js の popupLabel が入れる。入れていない間は、何も描かない）
function hudLabels(g) {
  for (const p of popups) {
    if (!p.label || !p.text) continue;
    if (p.t < 8 && p.t % 2 === 0) continue;
    const w = hudTextW(g, p.text, 26), x = clamp(p.x * 6, 12 + w / 2, 1908 - w / 2);
    hudTextRect(g, p.text, x, Math.round(p.y * 6) + 26, 26, p.color || "#ffffff", RB.UI.font, "#100c1c", 6);
  }
}
// 吹き出し（speech = { who, text, t, dur }。40_state.js の sayAs が入れる）。1 個だけ
function hudSpeech(g) {
  const sp = speech;
  if (!sp || !sp.text) return;
  if (sp.t < 8 && sp.t % 2 === 0) return;      // 消えぎわは点滅
  const who = HUD_WHO[sp.who] ? sp.who : "tamarin", inf = HUD_WHO[who];
  if (who !== "saki" && !player.alive) return;
  const an = speechAnchor(who);
  if (!an) return;
  const U = RB.UI, ax = an.x * 6, ay = an.y * 6, h = 50, w = Math.ceil(hudTextW(g, sp.text, 30)) + 32;
  const bx = clamp(Math.round(ax - w / 2 + 36), 12, 1920 - 12 - w);
  const above = ay - 78 >= 66;      // 上の帯にかかるときは、下に出す
  const by = Math.round(above ? ay - 78 : ay + 114);
  const nw = inf.name ? Math.ceil(hudTextW(g, inf.name, 20)) + 14 : 0;      // 名札（板の左上のふちに乗せる小さな札）の幅
  const txMin = !above && nw && w >= nw + 70 ? bx + nw + 36 : bx + 22;      // 下に出たときは、しっぽ（上向き）が名札に重ならないように
  const tx = clamp(Math.round(ax + 18), txMin, bx + w - 22);
  const fill = "rgba(255,250,240,0.85)";
  U.panel(g, bx, by, w, h, 10, fill, inf.col, 4);
  // しっぽ（上に出たときは下向き、下に出たときは上向き）
  const ty = above ? by + h : by, dir = above ? 1 : -1;
  g.fillStyle = "#fffaf0"; g.beginPath(); g.moveTo(tx - 11, ty - dir * 2); g.lineTo(tx + 11, ty - dir * 2); g.lineTo(tx, ty + dir * 18); g.closePath(); g.fill();
  g.strokeStyle = inf.col; g.lineWidth = 4; g.lineJoin = "round"; g.beginPath(); g.moveTo(tx - 11, ty + dir * 2); g.lineTo(tx, ty + dir * 18); g.lineTo(tx + 11, ty + dir * 2); g.stroke();
  U.T(g, sp.text, bx + w / 2, by + 36, 30, "#2a1a34", "center", U.font);
  if (nw) {
    g.fillStyle = "#120a30"; g.fillRect(bx + 12, by - 16, nw, 26);
    g.fillStyle = inf.col; g.fillRect(bx + 12, by + 8, nw, 2);
    U.T(g, inf.name, bx + 19, by + 4, 20, inf.col, "left", U.font);
  }
  hudRects.push(nw ? [bx, by - 16, w, h + 16] : [bx, by, w, h]);
}
// 交錯の題字（bombT 90 → 0。本編の合体技の題字と同じ見た目。顔の帯は出さない）
function hudCross(g) {
  if (bombT <= 0) return;
  const U = RB.UI, t = 90 - bombT, sp = 150 + Math.max(0, 26 - t) * 24;
  const ch = ["紅", "蒼", "交", "錯"], cc = ["#ff4a5e", "#37e6ff", "#ffffff", "#ffffff"], st = ["#ffffff", "#ffffff", "#ff4a5e", "#37e6ff"];
  g.save();
  g.globalAlpha = clamp(t / 10, 0, 1) * (t > 68 ? clamp((90 - t) / 22, 0, 1) : 1);
  // [まとめ] 画面の上半分で撃ったとき（crossY。51_party.js）は、題字を下へ出す。二人の「紅蒼――」「――交錯！」の吹き出し（自機の上）と重ならないように
  const by = crossY < 90 ? 800 : 330;
  for (let i = 0; i < 4; i++) U.T(g, ch[i], 960 + (i - 1.5) * sp, by, 150, cc[i], "center", U.MIN, st[i], 10);
  U.T(g, "C R O S S   R E B E L L I O N", 960, by + 62, 30, "#ffffff", "center", U.SERIF, "#120a30", 6);
  g.restore();
}
// 口上の字（omenT 130 → 0。暗幕は絵の中。80_screen.js）。ふるえの乱数は、描くとき用の rbDrawRng（ゲームの乱数の順番を変えない）
function hudOmen(g) {
  if (!(omenT > 0 && omenT < 130)) return;
  const msg = omenT >= 70 ? "―― 操縦信号 途絶 ――" : "機竜、暴走";
  const jit = function (n) { return Math.round((rbDrawRng() * 2 - 1) * n) * 6; };
  const jx = jit(1), jy = jit(1);
  g.font = "bold 64px " + RB.UI.MIN; g.textAlign = "center"; g.textBaseline = "alphabetic";
  g.fillStyle = "rgba(200,20,30,0.35)";      // 赤い残像
  g.fillText(msg, 960 + jx + jit(2), 552 + jy + jit(2));
  g.fillStyle = "#000000";
  g.fillText(msg, 960 + jx + 6, 552 + jy + 6);
  g.fillText(msg, 960 + jx - 6, 552 + jy - 6);
  g.fillStyle = Math.floor(frameCount / 3) % 5 === 0 ? "#ff4838" : "#c01828";
  g.fillText(msg, 960 + jx, 552 + jy);
}
// 「つづきから」（rbResumeT）と「LEVEL UP!　HP かいふく」（90f）。題のカードや噴火の速報が出ている間は、その下へずらす
function hudNotice(g) {
  const U = RB.UI;
  let y = introT > 0 ? 384 : eruptMsgT > 0 ? 246 : 200;
  if (rbResumeT > 0 && !(rbResumeT < 16 && rbResumeT % 4 < 2)) { hudTextRect(g, "つづきから", 960, y, 40, "#ffffff", U.font, "#3a1470", 8); y += 52; }
  const lt = frameCount - hudLvAt;
  if (lt >= 0 && lt < 90 && !(lt > 74 && lt % 4 < 2)) hudTextRect(g, "LEVEL UP!　HP かいふく", 960, y, 40, lt % 8 < 4 ? "#ffe04a" : "#ffffff", U.font, "#120a30", 8);
}
// 字の四角（まわり 18px を足す）の上にいる敵弾を、6 倍で描きなおす（位置決めは 05_tools.js の blit と同じ丸め）。帯（y 0〜60）は対象にしない
function hudBullets(g) {
  if (!hudRects.length || !eBullets.length) return;
  g.imageSmoothingEnabled = false;
  for (const b of eBullets) {
    const cx = b.x * 6, cy = b.y * 6;
    let on = false;
    for (const r of hudRects) {
      if (cx >= r[0] - 18 && cx <= r[0] + r[2] + 18 && cy >= r[1] - 18 && cy <= r[1] + r[3] + 18) { on = true; break; }
    }
    if (!on) continue;
    const s = bulletSprite(b.c, b.core, b.r + 1);
    g.drawImage(s, rnd(b.x - s.width / 2) * 6, rnd(b.y - s.height / 2) * 6, s.width * 6, s.height * 6);
  }
}
// ポーズの画面
function hudPause(g) {
  const U = RB.UI;
  g.fillStyle = "rgba(6,3,22,0.62)"; g.fillRect(0, 0, 1920, 1080);
  U.T(g, "PAUSE", 960, 250, 96, "#ffffff", "center", U.SERIF, "#ff4fb0", 10);
  for (let i = 0; i < HUD_KEYS.length; i++) {
    const y = 340 + i * 40, w = hudTextW(g, HUD_KEYS[i][1], 27), size = w > 968 ? Math.max(24, Math.floor(27 * 968 / w)) : 27;      // 右の列が画面からはみ出す行は、字を小さくする
    U.T(g, HUD_KEYS[i][0], 900, y, 27, "#7af3ff", "right", U.font, "#120a30", 6);
    U.T(g, HUD_KEYS[i][1], 928, y, size, "#ffffff", "left", U.font, "#120a30", 6);
  }
  U.T(g, "オート連射: " + (kbAutoFire ? "ON" : "OFF") + "　（J / Z で切りかえ）", 960, 700, 30, kbAutoFire ? "#7cd8a8" : "#ffffff", "center", U.font, "#120a30", 6);
  U.T(g, "当たるのは竜の頭の小さな点だけ", 960, 1010, 24, "#c8c0f0", "center", U.font, "#120a30", 5);
  if ((G.t >> 5) % 2 === 0) U.T(g, "Esc / P で再開", 1560, 1010, 32, "#ffffff", "center", U.font, "#3a1470", 8);
}

// RB.Shooter.drawHud から。G.state が 'shoot'・'clear'・'gameover' の間、毎コマ（会話の間は呼ばれない）
function hudDraw(g) {
  hudRects = [];
  if (G.state === 'shoot' && state === "play") {
    hudBand(g, false);
    if (boss && !boss.entering && boss.name) RB.UI.T(g, boss.name, 162, 132, 24, "#e8d8f8", "left", RB.UI.font, "#120a30", 5);      // ボスの名前（体力の線の下）
    hudLabels(g);
    hudErupt(g);
    hudWarning(g);
    hudIntro(g);
    hudSpeech(g);
    hudCross(g);
    hudOmen(g);
    hudNotice(g);
    hudBullets(g);
  } else if (G.state === 'shoot' && state === "clear") hudBand(g, true);      // クリアの前の 90f: 上の帯だけ
  g.globalAlpha = 1;
  if (G.fade > 0) { g.fillStyle = 'rgba(5,4,15,' + G.fade + ')'; g.fillRect(0, 0, 1920, 1080); }
  if (paused && state === "play" && G.state === 'shoot') hudPause(g);
}
// RB.Shooter.drawOver から（90_main.js が、ゲームオーバーとクリアの画面の「上」に描くために呼ぶ）。クリアの画面にだけ、名物図鑑と謝辞を足す
function hudOver(g) {
  if (G.state !== 'clear') return;
  const U = RB.UI, t = G.stateT;
  g.save();
  if (t > 110) {      // 名物図鑑（今回食べた種類。まだの物は影絵）
    let n = 0;
    for (const v of meibutsuGot) if (v > 0) n++;
    g.globalAlpha = Math.min(1, (t - 110) / 12);
    U.T(g, "鹿児島名物 " + n + "/" + MEIBUTSU.length, 960, 880, 26, "#ffe8a0", "center", U.font, "#120a30", 5);
    g.imageSmoothingEnabled = false;
    const x0 = 960 - (MEIBUTSU.length * 64 - 16) / 2;
    for (let k = 0; k < MEIBUTSU.length; k++) {
      const m = MEIBUTSU[k], s = meibutsuGot[k] > 0 ? m.spr : m.dark, sc = Math.max(1, Math.floor(48 / Math.max(s.width, s.height)));
      g.drawImage(s, Math.round(x0 + k * 64 + (48 - s.width * sc) / 2), Math.round(900 + (48 - s.height * sc) / 2), s.width * sc, s.height * sc);
    }
  }
  if (t > 30) {      // 元の作品の作者への謝辞（消えずに出しておく）
    g.globalAlpha = 0.8;
    U.T(g, "SpecialThanks Green4", 1896, 1062, 24, "#c8c0f0", "right", U.font, "#120a30", 4);
  }
  g.restore();
}
// クリアの評価（RB.Shooter.grade から。クリアの画面の間、毎フレーム呼ばれる。何度呼んでも同じ値）。4 つの項目を 0〜3 点で数える（合計 12 点）
//   TIME（G.stg.time。会話とポーズの間は進まない）: 160 秒まで 3 点、190 秒まで 2 点、225 秒まで 1 点
//   SCORE: 30 万点から 3 点、20 万点から 2 点、10 万点から 1 点　　MAX CHAIN: 30 から 3 点、15 から 2 点、8 から 1 点
//   被弾: 2 回まで 3 点、5 回まで 2 点、9 回まで 1 点。そこから、やり直した回数（G.stg.retry）を引く
//   ランク: 合計 11 以上 S・8 以上 A・5 以上 B・3 以上 C・ほか D（本編と同じ）
function hudGrade() {
  const s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0;
  const tp = sec <= 160 ? 3 : sec <= 190 ? 2 : sec <= 225 ? 1 : 0;
  const sp = score >= 300000 ? 3 : score >= 200000 ? 2 : score >= 100000 ? 1 : 0;
  const cp = maxChain >= 30 ? 3 : maxChain >= 15 ? 2 : maxChain >= 8 ? 1 : 0;
  const hp = Math.max(0, (rbHits <= 2 ? 3 : rbHits <= 5 ? 2 : rbHits <= 9 ? 1 : 0) - retry);
  const total = tp + sp + cp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
  return {
    rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['SCORE', String(score), sp], ['MAX CHAIN', 'x' + maxChain, cp], ['被弾', rbHits + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]],
    total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D'
  };
}
// 始まり・再開のとき（RB.Shooter.start の頭から）: F が持つ時計（LEVEL UP! の表示・覚えているレベル・顔の「ダメージ」）を始めに戻す
function hudReset(fromCkpt) {
  hudRects = [];
  hudLv = (G.pl && G.pl.lv) || 0; hudLvAt = -9999;
  hudHpSeen.kurenai = -1; hudHpSeen.aoi = -1;
  hudHurtAt.kurenai = -9999; hudHurtAt.aoi = -9999;
}
