// 竜の背の二人（新規。持ち主: A）: 紅と蒼の HP・切りかえ・薬・結晶・交錯ゲージ・ひとことの根もと・席の位置。
//   体力は REBELL の G.pl.chars.kurenai / aoi（{ hp, max, sp, maxsp, down }）をそのまま使う。前の席 = G.pl.who。
//   交錯ゲージ crossGauge は、シューティングの中だけの値（0〜200 = 2 回ぶん）。本編の G.pl.cross は読まないし書かない。
//   ほかの担当が呼ぶ名前（設計書 0.5）: B = partyHeal・partyExp・crossAdd・crossFull / C = partyStart・partyInput・crossBars /
//     D = partyHurt / F = partyPinch・crossReady・crossBars・speechAnchor・riderPos
/* ---------------- 竜の背の二人 ---------------- */
const CROSS_SOLO = false;      // true にすると、相棒が倒れていても一人で交錯を撃てる（威力は半分）。既定は本編と同じ「二人そろって」
const RIDER_COL = { kurenai: "#ff4fb0", aoi: "#37e6ff" };
let crossGauge = 0;            // 交錯ゲージ 0〜200。100 で 1 回
let crossMute = false;         // 交錯で倒している最中（その撃破ではゲージをためない）
let crossHalf = false;         // いまの交錯が一人ぶん（CROSS_SOLO のとき。威力は半分・斬撃は 1 本）
let crossX = 0, crossY = 0;    // 交錯を撃った場所（斬撃の絵のまん中）
let riderCd = 0;               // 切りかえの待ち（30 → 0）
let riderSwapT = 0;            // 席を入れかわる動き（12 → 0）
let partyPleaOn = false;       // 「くすり、つかって！」の条件に入っているか（入ったコマに 1 回だけ言う）
let partyPleaWait = false;     //   言うのを待っている（ほかのひとことの後で）

function partyOther(who) { return who === 'kurenai' ? 'aoi' : 'kurenai'; }
function partyFront() { return G.pl.chars[G.pl.who]; }
function partyBack() { return G.pl.chars[partyOther(G.pl.who)]; }
// resetGame（40_state.js）から: 時計だけ戻す。二人の HP・薬・交錯ゲージは変えない
function partyReset() {
  crossMute = false; crossHalf = false; crossX = 0; crossY = 0;
  riderCd = 0; riderSwapT = 0; partyPleaOn = false; partyPleaWait = false;
}
// 始まり・再開のとき（RB.Shooter.start の頭から）。fromCkpt = ゲームオーバーからの「つづける」（R.continueGame が二人を全回復・薬を 2 個以上にしている）
function partyStart(fromCkpt) {
  const p = G.pl;
  if (!p || !p.chars) return;
  const k = p.chars.kurenai, a = p.chars.aoi;
  if (!fromCkpt) {
    // 最初から: 二人とも全回復（ものさしがちがう本編の残り HP を持ちこまない）。薬が無ければ 1 個
    k.down = false; k.hp = k.max; a.down = false; a.hp = a.max;
    if (!(p.potions > 0)) p.potions = 1;
    crossGauge = 100;
  } else {
    if (k.down && a.down) { k.down = false; k.hp = k.max; a.down = false; a.hp = a.max; }      // 念のため（二人とも倒れたままでは始めない）
    crossGauge = Math.max(crossGauge, 100);
  }
  if (p.chars[p.who].down) p.who = partyOther(p.who);
  partyReset();
}
// 毎コマ 1 回（RB.Shooter.update。tick の前。ヒットストップ中も）。inp = RB.input。切りかえ・薬・結晶・交錯の「押した瞬間」を読む
function partyInput(inp) {
  if (state !== "play" || !player.alive) return;
  const h = inp.hit;
  if (h.switch) partySwitch();
  if (h.potion) partyPotion();
  if (h.crystal) partyCrystal();
  if (h.cross || h.special) tryBomb();
}
// 毎コマ 1 回（updatePlayer の頭から。ヒットストップ・ポーズの間は進まない）: 時計と、薬の案内のひとこと
function partyTick() {
  if (riderCd > 0) riderCd--;
  if (riderSwapT > 0) riderSwapT--;
  const want = player.alive && partyPinch() && G.pl.potions > 0;
  if (want && !partyPleaOn) partyPleaWait = true;
  if (!want) partyPleaWait = false;
  partyPleaOn = want;
  if (partyPleaWait && speechCd <= 0 && !speech) { partyPleaWait = false; sayAs('tamarin', 'くすり、つかって！', 70); }
}
// 切りかえ（Q・E）。無敵は付けない
function partySwitch() {
  const p = G.pl, to = partyOther(p.who);
  if (p.chars[to].down) { RB.snd('deny'); return; }
  if (riderCd > 0) return;
  p.who = to; riderCd = 30; riderSwapT = 12;
  RB.snd('switch');
  ringFx(player.x, player.y, 10, RIDER_COL[to]);
  if (to === 'kurenai') sayAs('kurenai', 'あたしの番！', 50); else sayAs('aoi', '私が撃つね', 50);
}
// 回復薬（1・R）。中身は本編の useItems と同じ: 前の子 +60%、相棒が倒れていれば 50% で起きる
function partyPotion() {
  const p = G.pl, c = partyFront(), ow = partyOther(p.who), o = p.chars[ow];
  if (p.potions <= 0 || (c.hp >= c.max && !o.down)) { RB.snd('deny'); return; }
  p.potions--; RB.snd('potion');
  const woke = o.down;
  if (woke) { o.down = false; o.hp = Math.round(o.max * 0.5); }
  c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6));
  ringFx(player.x, player.y, 10, "#9dffb0");
  spark(player.x - 8, player.y - 6, "#9dffb0", 8, 1.1);
  popup(player.x, player.y - 10, "HP+", "#9dffb0");
  player.reliefT = 26; player.dizzyT = 0;
  if (woke) sayAs('tamarin', ow === 'kurenai' ? 'くれない！' : 'あおい！', 60, true);
  else if (p.who === 'kurenai') sayAs('kurenai', 'へへっ、復活！', 60);
  else sayAs('aoi', 'ありがとう。', 60);
}
// 結晶（2・T）: 数は本編と合わせる（SP +50）。ここでは交錯ゲージ +12
function partyCrystal() {
  const p = G.pl, c = partyFront();
  if (!(p.crystals > 0) || crossFull()) { RB.snd('deny'); return; }
  p.crystals--; c.sp = Math.min(c.maxsp, c.sp + 50);
  crossAdd(12);
  RB.snd('pickup');
  ringFx(player.x, player.y, 10, "#7af3ff");
  popup(player.x, player.y - 10, "+", "#7af3ff");
}
// 経験値（B の killEnemy・C のボス撃破から）。レベルが上がると、本編の決まりで HP が少し戻る
function partyExp(n) {
  const p = G.pl;
  if (!p || !RB.GX || !RB.GX.gainExp) return;
  const lv0 = p.lv;
  RB.GX.gainExp(n);
  G.toast = null;      // 本編の「LEVEL UP!」の知らせは、ここでは時計が進まず次のステージに残るので消す（F が HUD の層に出す）
  p.joyT = 0; p.joyAll = false;
  p.chars.kurenai.hp = Math.round(p.chars.kurenai.hp); p.chars.aoi.hp = Math.round(p.chars.aoi.hp);
  if (p.lv > lv0 && player.alive) { ringFx(player.x, player.y, 14, "#ffe04a"); player.happyT = Math.max(player.happyT, 50); emote("star", 56); }
}
// 回復（B の H アイテムから。ratio = 0.35）。前の子（満タンなら、立っている後ろの子）を max * ratio 戻す。戻せたら true。倒れた子は起きない
function partyHeal(ratio) {
  if (!G.pl) return false;
  const c = partyFront(), o = partyBack();
  const t = c.hp < c.max ? c : (!o.down && o.hp < o.max) ? o : null;
  if (!t) return false;
  t.hp = Math.min(t.max, Math.round(t.hp + Math.ceil(t.max * ratio)));
  return true;
}
// 交錯ゲージ（0〜200）に足す（B: 撃破・かすり・B アイテム・連鎖 / C: 得点の節目）。交錯で倒している最中は足さない
function crossAdd(n) { if (!crossMute) crossGauge = Math.min(200, crossGauge + n); }
// ゲージが 200（2 本とも満タン）か
function crossFull() { return crossGauge >= 200; }
// 交錯を撃てるか（ゲージ 100 以上、かつ二人とも立っている）。F が「[F] 紅蒼交錯！」の点滅に使う
function crossReady() { return crossGauge >= 100 && (CROSS_SOLO || partyBoth()); }
// ゲージの値 0〜200（F: ゲージの絵 / C: クリアボーナス）
function crossBars() { return crossGauge; }
function partyBoth() { return !!G.pl && !G.pl.chars.kurenai.down && !G.pl.chars.aoi.down; }
// 弱っているか（D: H の出やすさ）: 前の子の HP が 60% 未満か、相棒が倒れている
function partyHurt() { if (!G.pl) return false; const c = partyFront(); return c.hp < c.max * 0.6 || partyBack().down; }
// ピンチか（F: 画面のふちの赤い脈・薬の案内 / A: 竜の赤い点滅と冷や汗）: 前の子が 25% 以下か、相棒が倒れている
function partyPinch() { if (!G.pl) return false; const c = partyFront(); return c.hp <= c.max * 0.25 || partyBack().down; }
// 軌跡 trail（[0] が頭）を dist ドットたどった点。軌跡が足りないときは、いちばん古い点から、まっすぐ左へ足りない分。空なら自機の頭から左
function trailAt(trail, dist) {
  if (!trail.length) return { x: player.x - dist, y: player.y };
  let cx = trail[0].x, cy = trail[0].y, left = dist;
  for (let k = 1; k < trail.length; k++) {
    const q = trail[k], d = Math.hypot(q.x - cx, q.y - cy);
    if (d >= left) { const t = d > 0 ? left / d : 0; return { x: cx + (q.x - cx) * t, y: cy + (q.y - cy) * t }; }
    left -= d; cx = q.x; cy = q.y;
  }
  return { x: cx - left, y: cy };
}
// 席の位置（絵の下のまん中）。k = 0 前・1 後ろ。浮き沈み（drawPlayer の yOff）は入っていない
function riderPos(k) {
  const q = trailAt(player.trail, k ? 15 : 8);
  return { x: q.x, y: q.y - (k ? 2 : 3) };
}
// 吹き出しの根もと（ドット）。出せないとき null。たまりん = 頭の上、紅・蒼 = その子の席の上、咲 = D の helperAnchor()
function speechAnchor(who) {
  if (who === 'saki') return helperAnchor();
  if (!player.alive) return null;
  if (who === 'kurenai' || who === 'aoi') {
    if (!G.pl) return null;
    const q = riderPos(G.pl.who === who ? 0 : 1);
    return { x: q.x, y: q.y - 12 };
  }
  return { x: player.x + 2, y: player.y - 8 };
}
