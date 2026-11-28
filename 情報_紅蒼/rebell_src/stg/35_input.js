// 入力（元の 1983〜2126 行は、ほぼ全部が差しかえ。持ち主: F）。元は window のキーと canvas のタッチのリスナーで keys[e.code] を書いていた。
//   REBELL では、keys を毎フレーム RB.input から作り直す（pollKeys。90_rebell.js の update が呼ぶ）。自機のコード（50_player.js）は元のまま keys.◯◯ を読む
/* ---------------- 入力 ---------------- */
const keys = {}; // [REBELL] リスナーが書く表 → 毎フレーム作り直す小さな入れ物
// [REBELL] 移動 = left / right / up / down、ショット = attack・jump・shot、低速 = dash。
//   切りかえ・薬・結晶・交錯（押した瞬間）は 51_party.js の partyInput、ポーズ（pause）は 90_rebell.js の update が RB.input.hit から読む
//   タッチ: REBELL 側（js\00_core.js）が RB.input.drag = { on, dx, dy } を用意していれば、指のドラッグの量（320x180 のドット）を受けとる。
//     元の作品と同じ「ドラッグで動く・さわっている間は自動で連射」が、元のコード（50_player.js の touchDX / touchDY / touchActive）のまま働く。
//     drag が無いとき（キーボードだけ・REBELL 側がまだ足していないとき）は、何もしない
function pollKeys() {
  const d = RB.input.down;
  keys.ArrowLeft = !!d.left; keys.ArrowRight = !!d.right; keys.ArrowUp = !!d.up; keys.ArrowDown = !!d.down;
  keys.KeyZ = !!(d.attack || d.jump || d.shot);
  keys.ShiftLeft = !!d.dash;
  const dg = RB.input.drag;
  if (dg) {
    touchDX = +dg.dx || 0; touchDY = +dg.dy || 0;      // このコマまでにたまった分を、ぜんぶ受けとる（50_player.js が使って 0 に戻す）
    dg.dx = 0; dg.dy = 0;
    touchActive = !!dg.on;
  }
}
// [REBELL] 元は blur のとき。始まり・stop・会話の終わりに呼ぶ。たまったドラッグの量も捨てる（再開のコマに自機が飛ばないように）
function clearKeys() {
  for (const k in keys) keys[k] = false;
  touchActive = false; touchDX = 0; touchDY = 0;
  const dg = RB.input.drag;
  if (dg) { dg.dx = 0; dg.dy = 0; }
}
// [REBELL] 外したもの: キー・タッチ・マウス・blur のリスナー、onKeyEdge（M ミュート・V 走査線・F オート連射・開始・リスタート・タイトルへ）、
//   全画面と横向き固定、タイトルの隠し操作 titleSecretTap。ミュートとポーズは REBELL のキーで動く

// オート連射。元は F キーで切りかえた。REBELL では F は「交錯」なので、ポーズの画面で切りかえる（J / Z。切りかえの行は 90_rebell.js の update）。
//   連射の条件（50_player.js）は元のまま kbAutoFire を読む。やり直しても消えない（resetGame では戻さない）
let kbAutoFire = false;

/* ---------------- タッチ操作 (スマホ対応) ---------------- */
// [REBELL] 指の動きは REBELL 側が RB.input.drag に入れる（リスナーは断片に書けない決まり）。ここは、元のコードが読む変数だけ
let touchActive = false;      // さわっている間 true（自動で連射）
let touchDX = 0, touchDY = 0; // このコマに動かす量（ドット）
// [REBELL] 元のボムのボタン（BOMB_BTN・bombBtnDisc）は外した（描く所が無くなった）
