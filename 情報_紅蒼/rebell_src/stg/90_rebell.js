// REBELL へのつなぎ（新規。元の作品には無い）: RB.Shooter = 90_main.js・50_game.js から呼ばれる口。
//   元の殻（タイトル・自前のループ・キーとタッチのリスナー・最高点の保存・結果の画面）の代わりを、ここに置く。
//   G.state: 'shoot' = 遊んでいる間（update）。'talk' / 'clear' / 'gameover' の間は idle（背景・粒・花火だけ進める）。描くのはどの間も draw
//   流れ（設計書 C.5・C.6）: start →（地上の会話 kiire = 本編の絵。rbActive は false のまま）→ rebellFly（空の会話 kiire_fly = 止まった戦場の上）→ rebellBegin（出撃）
//     → 中ボスがいなくなる（checkpointSet = 再開の地点）→ ボスが定位置に着く（rebellBossMeet = 会話 kiire_boss）→ 暴走を倒す（rebellEnd → 90f → 会話 kiire_end → rebellClear）
//   会話のキー（kiire / kiire_fly / kiire_boss / kiire_end）は名前だけ使う。RB.TALKS に無ければ、会話なしで先へ進む
/* ---------------- REBELL へのつなぎ ---------------- */
let rbActive = false;          // start から stop まで true（RB.Shooter.on()）
let rbHits = 0;                // 被弾の数（クリアの評価）
let rbBgm = null;              // いま鳴らしている曲の名前（city / midboss / boss）
let rbDrawRng = Math.random;   // 描くときだけ使う乱数（画面ゆれ・口上の文字のふるえ）。ゲームの乱数 rng() の順番を、描いた回数で変えないため
let rbSeed = null;             // 確認用の乱数の種（RB.Shooter.seed）。null = ふだんの Math.random
let rbMid = null, rbMidCtx = null;   // SCALE が 3・5 のときの中間キャンバス（320x180 を整数倍に広げたもの）
// 担当の間の約束の入れ物（設計書 0.5）。入れるのは、この断片（と 65_boss.js から呼ぶ checkpointSet）だけ
let rbFlashT = 0, rbResumeT = 0, rbCkpt = 0;   // 白い幕の残りコマ（F が絵の中に描く）/「つづきから」の残りコマ（F）/ 再開の地点（0 = 最初から、1 = 中ボスの後）
let rbTalked = {};             // 見おわった会話（{ boss: true } など。A がひとことを出すかどうかにも使う）。start(false) でだけ消す
let rbSnap = null;             // 再開の地点で覚えた成績 { score, killCount, maxChain, extendIdx, hits, got }
let rbEndT = 0;                // 暴走を倒してから、クリアの前の会話までの残りコマ（90 → 0）
// ---- 切りかえられる決まり（ここの定数を直すだけ）----
// 始めの HP の決まり。true = ステージの頭で二人とも全回復（倒れていた子も起きる）/ false = 前のステージの HP を持ち越す（倒れている子は倒れたまま）。
//   A の partyStart(false) が何をしても、ここの決まりが勝つ（true なら先に全回復しておき、false なら partyStart のあとで元の値に戻す）。
//   ゲームオーバーからの「つづける」は、どちらでも全回復（本編の R.continueGame がやる）
const RB_START_FULL = true;
// 再開の地点から始めるときのパワー（中ボスが P を落とすぶん）
const RB_CKPT_POWER = 3;

// 乱数の元を決める。種があれば、その種の列の頭から（start のたびに呼ぶので、やり直しても同じ出かたになる）
function rebellSeed() {
  if (rbSeed === null) { rngSrc = Math.random; rbDrawRng = Math.random; return; }
  rngSrc = RB.rng(rbSeed); rbDrawRng = RB.rng((rbSeed ^ 0x5bd1e995) >>> 0);
}

// 結果の画面にするコマに、ひとこと（speech）と名物の名前のポップ（label）を消す。中の時計が止まるので、消さないと結果の画面の下にずっと残る
function rebellHush() { speech = null; popups = popups.filter(p => !p.label); }
// やられた（updatePlayer から。50_player.js）: REBELL のゲームオーバーの画面へ。決定 → R.continueGame → R.startStage(番号, true) → RB.Shooter.start(true)（中ボスを越えていれば、その後から）
function rebellGameOver() { rebellHush(); G.state = 'gameover'; G.stateT = 0; RB.bgm('gameover'); rbBgm = null; }
// クリア（クリアの前の会話のあと。会話が無ければ rebellEndTalk からすぐ）: REBELL の評価の画面へ。決定 → R.stageGrade（= RB.Shooter.grade）→ 第2章のマップ
function rebellClear() { RB.bgm('clear'); G.state = 'clear'; G.stateT = 0; rbBgm = null; }
// 暴走（または時間切れのボス）の爆発が終わったコマ（updateBoss から。65_boss.js。中の旗 state は、呼ぶ側が "clear" にしてある）:
//   曲を道中の曲へ戻し（ボスの曲のまま会話にしない）、90f 待つ。待つのは RB.Shooter.update の「中が play でない」枝（G.state は 'shoot' のまま）
//   [まとめ] 飛んでいる途中の弾は消す（止まった戦場に、弾の列が残ったまま会話とクリアの画面になるので）
function rebellEnd() { rebellHush(); pBullets = []; eBullets = []; rbEndT = 90; rbBgm = null; RB.bgm((G.S && G.S.bgm) || 'city'); }
// 90f たったコマ: 倒れている子を HP 1 で起こして（会話は、倒れている子の台詞を抜いてしまうので。クリアボーナスの計算は済んでいる）、会話 kiire_end → rebellClear
function rebellEndTalk() {
  const C = G.pl && G.pl.chars;
  if (C) for (const k of ['kurenai', 'aoi']) { const c = C[k]; if (c && c.down) { c.down = false; c.hp = Math.max(1, c.hp || 0); } }
  if (rebellHasTalk('kiire_end')) RB.beginTalk('kiire_end', { mid: true, onEnd: rebellClear });      // 会話の終わり（finish）は G.state を 'play' にしてから onEnd を呼ぶ。rebellClear が 'clear' にする
  else rebellClear();
}
// その会話が RB.TALKS にあって、いま出せる台詞が 1 つ以上あるか（倒れている子の台詞は R.beginTalk が抜く。全部抜けると会話が落ちるので、先に確かめる）
function rebellHasTalk(key) {
  const L = RB.TALKS && RB.TALKS[key], C = (G.pl && G.pl.chars) || {};
  if (!L || !L.length || !RB.beginTalk) return false;
  return L.some(ln => !(C[ln.who] && C[ln.who].down) && ln.who !== 'mako');
}
// 遊んでいる途中の会話（ボスの前）。無ければ、すぐ fn。ある間は G.state が 'talk' で、RB.Shooter.idle が「中が play なら何もしない」ので、弾も敵も止まる。
//   絵はシューティングの画面のまま、上に会話の帯が出る。終わったら 'shoot' に戻して fn
function rebellTalk(key, fn) {
  if (!rebellHasTalk(key)) { if (fn) fn(); return false; }
  RB.beginTalk(key, { mid: true, onEnd: function () { G.state = 'shoot'; G.stateT = 0; clearKeys(); if (fn) fn(); } });
  return true;
}
// ボスが定位置に着いたコマ（updateBoss から。65_boss.js）: 初回だけ会話 kiire_boss（機竜と背の機兵が画面にいる所で話す）。
//   もう見ている（やり直し）か、会話が無いときは、紅のひとことだけ
function rebellBossMeet() {
  let talked = false;
  if (!rbTalked.boss) {
    rbTalked.boss = true; clearEBullets(false);
    // 会話の間は中の時計が止まる。登場直後の無敵（30f の点滅）のままだと、点滅の「消えているコマ」で止まって機竜が見えなくなるので、
    //   無敵は会話のあとに付けなおす（会話が無いときは、すぐ付けなおすので元と同じ）
    const b = boss; if (b) b.invul = 0;
    // [直し] 会話に入るコマに、止まったまま残って見えるものを片づける: 飛んでいる途中の自機弾の列、被弾の画面ゆれ（shake は updateGame でしか減らない）、ヒットストップ、
    //   交錯の光（bombT）、席を入れかわる途中の二人。粒・爆発・数字のポップは、会話の間も idle が進める（下の RB.Shooter.idle）
    if (rebellHasTalk('kiire_boss')) { pBullets = []; shake = 0; freezeT = 0; bombT = 0; riderSwapT = 0; player.muzzleT = 0; }
    talked = rebellTalk('kiire_boss', function () { player.inv = Math.max(player.inv, 60); if (b && boss === b) b.invul = 30; });
  }
  if (!talked) sayAs('kurenai', 'また あの機械兵！', 70, true);
}
// 再開の地点（updateBoss から。中ボスを倒したコマ・中ボスが画面の外へ逃げたコマ）: ここまでの成績を覚える
function checkpointSet() {
  rbCkpt = 1;
  rbSnap = { score: score, killCount: killCount, maxChain: maxChain, extendIdx: extendIdx, hits: rbHits, got: meibutsuGot.slice() };
}
// 被弾（killPlayer から。50_player.js）
function rebellHit() { rbHits++; if (G.stg) G.stg.hurts++; }
// 曲: 道中 = city（ステージのデータの bgm。40_stage.js）、中ボス = midboss、ボスと裏ボス（口上の間も）= boss。
//   REBELL が知っている名前だけを使う（知らない名前は無視されて、前の曲が鳴りつづける）
function rebellBgm() {
  if (state !== "play") return;
  const want = boss ? (boss.isMid ? 'midboss' : 'boss') : omenT > 0 ? 'boss' : ((G.S && G.S.bgm) || 'city');
  if (want !== rbBgm) { rbBgm = want; RB.bgm(want); }
}
// 空の場面（地上の会話 kiire の終わりから）: ここからシューティングの絵（止まった戦場 = 夕焼けの空と幼竜）。白い幕が 40f で引き、その上で会話 kiire_fly → 出撃
function rebellFly() {
  rbActive = true; rbFlashT = 40;
  if (rebellHasTalk('kiire_fly')) RB.beginTalk('kiire_fly', { mid: true, onEnd: function () { rebellBegin(false); } });
  else rebellBegin(false);
}
// 出撃（G.state を 'shoot' にするのは、いつもここ）。fromCkpt = 再開の地点（中ボスの後）から。
//   はじめから: 元の startGame（全部を初期値へ → play → 地名のテロップ → 出撃のひとこと）。
//   再開: 全部を初期値にしてから、台本・パワー・成績だけを再開の地点の値にする。題のカード・白い幕・出撃のひとことは出さない（F が「つづきから」を出す）
function rebellBegin(fromCkpt) {
  const tr = state === "ready" ? player.trail : null;      // 始まる前の会話の間にたなびかせた体（idle）を、そのまま引きつぐ（絵だけ。出撃の瞬間に体が消えないように）
  // 会話の間の idle は、背景を進め、ゲームと同じ乱数も使う。種を決めてある（確認の）ときは、ここで頭出しと背景をやり直して、
  //   会話を何コマ見たかで先の出かたが変わらないようにする（会話なしの始まり方と同じ中身になる）。ふだん（種なし）は何も変えない（背景は会話の間の続きのまま）
  if (tr && rbSeed !== null) { rebellSeed(); resetBg(false); }
  if (fromCkpt && rbCkpt && rbSnap) {
    resetGame(); state = "play";      // 敵・敵弾・自機弾・アイテム・粒・予約・印・ボス・お助け・口上・嵐を空に。自機は (40, 90)・無敵 120f
    stageFrame = MID_AT * 60 + 1;      // 中ボスの出来事（MID_AT 秒）の次のコマ
    evIdx = 0; while (evIdx < stageEvents.length && stageEvents[evIdx].t <= MID_AT * 60) evIdx++;
    power = RB_CKPT_POWER;
    score = rbSnap.score; displayScore = score; killCount = rbSnap.killCount; maxChain = rbSnap.maxChain; extendIdx = rbSnap.extendIdx; chain = 0; chainT = 0;
    meibutsuGot = rbSnap.got.slice();
    rbHits = rbSnap.hits;      // 被弾の数は、再開の地点の値へ戻す（評価を下げるのは、やり直しの回数 G.stg.retry だけ）
    ferryTimer = 120;          // 2 秒で咲が来る
    introT = 0; speech = null; speechCd = 0; rbFlashT = 0;
    rbResumeT = 90;
  } else {
    startGame();
    rbFlashT = Math.max(rbFlashT, 16);      // 出撃の短い白い幕（空の会話のあとなら、40f の幕の残りのまま）
  }
  if (tr) player.trail = tr;
  G.state = 'shoot'; G.stateT = 0;
  rebellBgm();
}

// 遊んでいないコマ（会話・ポーズ・結果の前の間）は、タッチのなぞり（RB.input.drag。G が 00_core.js に足す）のたまった動きを捨てる。無ければ何もしない
function rebellDragDrop() { const d = RB.input && RB.input.drag; if (d) { d.dx = 0; d.dy = 0; } }
// [まとめ] 会話の間、幼竜を「会話の帯にかくれない所」へ、すべるように動かす（止まった戦場の上の会話で、顔のカットイン（上）や台詞の枠（下）の後ろに自機が入ってしまうので）。
//   カットインの下のはしは 73 ドット、台詞の枠の上のはしは 133 ドットあたり（SCALE によらない）。体の軌跡と子龍も一緒に動かす。ゲームの乱数は使わない
function rebellGlide(tx, ty) {
  if (!player.alive) return;
  const dx = (tx - player.x) * 0.08, dy = (ty - player.y) * 0.08;
  player.x += dx; player.y += dy;
  for (const o of player.optPos) { o.x += dx; o.y += dy; }
  trailPush(player.trail, player.x, player.y, 80);
}
// 確認用: [紅の hp, 蒼の hp]
function rebellHpPair() { const C = G.pl && G.pl.chars; return C ? [C.kurenai.hp, C.aoi.hp] : null; }

DEBUG.hurt = function () { if (state === "play") { player.inv = 0; killPlayer('bullet'); } };      // 確認用: 1 発ぶんの傷を受ける
RB.Shooter = {
  hudOnResult: true,      // 結果の画面でも呼ぶ（暗転 G.fade だけを描く。遊んでいる間の表示は、hudDraw が外す）
  debug: DEBUG,      // 確認用。debug.god = true なら被弾しない
  // シューティングの画面を出している間 true（compose と update が見る）。マップなどへ出ると、90_main.js が stop() を呼んで false になる
  spot: function () { return rbCkpt; },      // いまの再開の地点（58_ease.js）
  on: function () { return rbActive && !!G.S && !!G.S.shooter; },
  paused: function () { return rbActive && paused && state === "play"; },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
  // R.startStage の最後から。
  //   start(false, talk) = マップから。はじめから。talk = ステージの前の会話の名前（RB.TALKS にあるときだけ。地上の場面 → 空の場面 → 出撃）
  //   start(true) = ゲームオーバーからの「つづける」（R.continueGame。会話なし。二人は全回復ずみ）。中ボスを越えていれば（rbCkpt が 1）、その後から。まだなら最初から
  start: function (fromCheckpoint, talk) {
    const fromCk = !!fromCheckpoint;
    rbBgm = null; rbFlashT = 0; rbResumeT = 0; rbEndT = 0;
    frameCount = 0; animT = 0; shotSfxT = -4;      // resetGame が戻さない時計（元の作品は、やり直しても進んだまま）
    // ゲームオーバーから「つづける」で最初からやり直すときは、クリアの評価の TIME（G.stg.time）も 0 から。
    //   R.startStage は、つづけるとき G.stg を残す（やり直しの回数 retry を数えるため）ので、前の回の時間が足されたままになる。
    //   再開の地点（rbCkpt が 1）からのときは、引きつぐ
    if (fromCk && !rbCkpt && G.stg) G.stg.time = 0;
    clearKeys();
    rebellSeed();   // 種を決めてあれば、その列の頭から（ふだんは何も変わらない）
    G.card = null; G.toast = null; G.flash = 0; G.cam.shake = 0;      // 前のステージの知らせ・白い幕・画面ゆれを持ちこまない
    // 始めの HP の決まり（RB_START_FULL。この断片の頭）
    const C = G.pl && G.pl.chars, pair = C ? [C.kurenai, C.aoi] : [];
    let keep = null;
    if (!fromCk && RB_START_FULL) pair.forEach(function (c) { if (c) { c.down = false; c.hp = c.max; } });
    else if (!fromCk) keep = { who: G.pl.who, v: pair.map(function (c) { return c ? [c.hp, c.down] : null; }) };
    partyStart(fromCk); hudReset(fromCk);      // 二人の HP・薬・交錯ゲージ（51_party.js）と、HUD の時計（85_hud.js）を始めの値へ
    if (keep) { pair.forEach(function (c, i) { if (c && keep.v[i]) { c.hp = keep.v[i][0]; c.down = keep.v[i][1]; } }); G.pl.who = keep.who; }
    if (!fromCk) {
      rbCkpt = 0; rbSnap = null; rbTalked = {}; rbHits = 0;
      resetBg(false);      // 背景の動くもの（20_background.js）
      if (talk && rebellHasTalk(talk)) {
        // 地上の場面: rbActive を false のままにする → on() が false → 90_main.js は本編の絵（喜入の岸壁と立ち姿）を描く。
        //   mid = 章の題と曲（R.openStage）を出さない。終わったら rebellFly（空の場面）
        rbActive = false;
        resetGame(); state = "ready";      // 敵・敵弾・遅延実行の予約・印・ボス・台本の位置などを空に（40_state.js）
        RB.beginTalk(talk, { mid: true, onEnd: rebellFly });
      } else { rbActive = true; rbFlashT = 40; rebellBegin(false); }
    } else {
      rbActive = true;
      if (rbCkpt && rbSnap) { resetBg(true); rebellBegin(true); }      // 中ボスの後から
      else { rbCkpt = 0; rbSnap = null; rbHits = 0; resetBg(false); rebellBegin(false); }      // 最初から（題のカードも出る）
    }
  },
  // シューティングを止めて、中身を捨てる。次の start まで on() は false。再開の地点（rbCkpt・rbSnap）と見おわった会話（rbTalked）は残す（次の start(false) が消す）
  stop: function () {
    rbActive = false; state = "idle"; paused = false; rbBgm = null; rbFlashT = 0; rbResumeT = 0; rbEndT = 0;
    G.toast = null;      // 経験値で出た本編の「LEVEL UP!」の知らせを、次のステージへ持ちこまない
    delayed = []; marks = []; enemies = []; eBullets = []; pBullets = []; items = []; particles = []; exps = []; popups = []; fireworks = [];
    boss = null; ferry = null; speech = null;
    clearKeys();
  },
  // G.state === 'shoot' の間、毎フレーム 1 回（90_main.js の update。I.poll() のあと）。ポーズも、ここで扱う
  update: function () {
    const inp = RB.input;
    if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }      // R.startStage が暗幕を 1 にしている。自分で明ける
    G.t++;
    syncMuted();
    if (rbFlashT > 0) rbFlashT--;      // 白い幕（F が絵の中に描く）
    if (rbResumeT > 0) rbResumeT--;    // 「つづきから」（F が HUD の層に描く）
    if (state !== "play") {      // 中がもう終わっている（暴走を倒したあとの 90f）・まだ始まっていない: 背景・粒・花火だけ進む
      rebellDragDrop();
      if (state === "clear" && rbEndT > 0) rebellGlide(56, 100);      // クリアの前の会話にそなえて、左のまん中へ
      tick();
      if (state === "clear" && rbEndT > 0 && --rbEndT === 0) rebellEndTalk();      // クリアの前の会話 → REBELL のクリアの画面
      return;
    }
    if (inp.hit.pause) { paused = !paused; RB.snd('select'); }
    else if (paused && inp.hit.ok) { paused = false; RB.snd('select'); }
    else if (paused && inp.hit.attack) { kbAutoFire = !kbAutoFire; RB.snd('select'); }      // ポーズ中のショットのキー: オート連射の切りかえ（表示は F）
    if (paused) { rebellDragDrop(); tick(); return; }      // ポーズ中: 元の tick は stateT だけを進める（中の時間・G.time は止まる）
    pollKeys();
    const k0 = killCount;      // ボムを押した瞬間の一撃（tryBomb の中の killEnemy）で倒した敵も G.kills に入るよう、partyInput より前で覚える
    partyInput(inp);      // 「押した瞬間」の操作（51_party.js。いまは元のボムだけ）。ヒットストップ（freezeT）で更新を飛ばすコマでも取りこぼさないよう、tick より先に読む
    tick();      // 元の 1 コマ: ヒットストップ（freezeT）か updateGame
    G.time++; if (G.stg) G.stg.time++;
    if (killCount > k0) G.kills = (G.kills || 0) + (killCount - k0);
    rebellBgm();
  },
  // 会話・クリア・ゲームオーバーの間、毎フレーム 1 回（90_main.js の update）: 背景と粒と花火だけ進める（元の tick の、play でない枝）
  idle: function () {
    syncMuted();
    if (rbFlashT > 0) rbFlashT--;      // 白い幕は、会話の間も引いていく（空の場面 kiire_fly の頭）
    rebellDragDrop();
    if (state === "play") { if (G.state === 'talk') { rebellGlide(player.x, clamp(player.y, 88, 120)); updateParticles(); } return; }      // 遊んでいる途中の会話（ボスの前 kiire_boss）: 弾も敵も止めたまま（自機だけ、帯にかくれない高さへ）
    if (state === "clear" && G.state === 'talk') rebellGlide(56, 100);
    tick();
    if (state === "ready") trailPush(player.trail, player.x, player.y, 80);      // 始まる前の会話の間も、幼竜の体としっぽを後ろへたなびかせる（絵だけ。出撃のとき resetGame が作り直す）
  },
  // 表示用のキャンバス F（480 * SCALE x 270 * SCALE）の全面に描く。320x180 の裏キャンバスを 1.5 * SCALE 倍で映す。
  //   SCALE 2・4 = 3 倍・6 倍: 最近傍のまま（ドットがそろう）。
  //   SCALE 3・5 = 4.5 倍・7.5 倍: 先に 4 倍・7 倍へ最近傍で広げた中間キャンバスを作り、そこから なめらかに伸ばす（ドットの太さをふぞろいにしない）。
  //   SCALE は遊んでいる途中で変わりうる（窓の大きさ）ので、毎回見る。終わりに F の変換・不透明度・合成・補間を戻す（このあと HUD や会話が描かれる）
  draw: function (F, SCALE) {
    const keep = rngSrc; rngSrc = rbDrawRng;
    try { draw(); } finally { rngSrc = keep; }
    const k = 1.5 * SCALE, ki = Math.floor(k), dw = RB.W * SCALE, dh = RB.H * SCALE;
    F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over';
    if (k === ki) { F.imageSmoothingEnabled = false; F.drawImage(canvas, 0, 0, dw, dh); }
    else {
      if (!rbMid || rbMid.width !== W * ki) { rbMid = document.createElement('canvas'); rbMid.width = W * ki; rbMid.height = H * ki; rbMidCtx = rbMid.getContext('2d'); }
      rbMidCtx.imageSmoothingEnabled = false; rbMidCtx.drawImage(canvas, 0, 0, W * ki, H * ki);
      const q = F.imageSmoothingQuality;      // 'low' = となりどうしをまぜるだけの補間。'high' にすると、明るいドットのふちに暗いにじみが出た（確認ずみ）
      F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'low'; F.drawImage(rbMid, 0, 0, dw, dh);
      F.imageSmoothingQuality = q;
    }
    F.imageSmoothingEnabled = false;
  },
  // HUD の層（1920x1080 の仮想座標）。中身は 85_hud.js の hudDraw
  drawHud: function (g) { hudDraw(g); },
  // ゲームオーバーとクリアの画面（REBELL のもの）の「上」に描く口。90_main.js が、その 2 つを描いたあとで呼ぶ。中身は 85_hud.js の hudOver
  drawOver: function (g) { hudOver(g); },
  // クリアの評価（R.stageGrade から。クリアの画面の間、毎フレーム呼ばれる。何度呼んでも同じ値）。中身は 85_hud.js の hudGrade
  grade: function () { return hudGrade(); },
  // 確認用: いまの中身（配列やオブジェクトは、生の参照。呼ぶたびに取りなおすこと。敵弾などの配列は入れかわる）
  state: function () {
    return {
      on: rbActive, state: state, paused: paused, stateT: stateT, frameCount: frameCount, animT: animT, stageFrame: stageFrame, evIdx: evIdx,
      score: score, hiScore: hiScore, displayScore: displayScore, power: power,
      hp: rebellHpPair(), who: G.pl ? G.pl.who : null, cross: crossBars(),      // 体力 = [紅の hp, 蒼の hp]、前の子、交錯ゲージ 0〜200
      ckpt: rbCkpt, snap: rbSnap, talked: rbTalked, flashT: rbFlashT, resumeT: rbResumeT, endT: rbEndT, ease: bossEase(), autoFire: kbAutoFire,
      chain: chain, chainT: chainT, maxChain: maxChain, killCount: killCount, hits: rbHits, clearBonus: clearBonus,
      freezeT: freezeT, bombT: bombT, omenT: omenT, warnT: warnT, introT: introT, shake: shake, storm: storm, bgT: bgT, bgm: rbBgm, muted: muted,
      audio: actx ? actx.state : audioFailed ? 'failed' : 'none', seed: rbSeed,      // audio = 合成音の AudioContext のようす（none = まだ作っていない）
      player: player, enemies: enemies, eBullets: eBullets, pBullets: pBullets, items: items, particles: particles, exps: exps, popups: popups,
      boss: boss, ferry: ferry, speech: speech, delayed: delayed, marks: marks, fireworks: fireworks, meibutsuGot: meibutsuGot, keys: keys, canvas: canvas
    };
  },
  // 確認用: 乱数を固定の種に替える（同じ操作なら、同じ結果になる）。引数なしで、ふだんの Math.random に戻す。
  //   種は覚えておき、start のたびにその列の頭から始めなおす（やり直しても同じ出かた）。別の出かたにしたいときは、別の種で呼びなおす
  seed: function (n) { rbSeed = (n === undefined || n === null) ? null : n; rebellSeed(); }
};
