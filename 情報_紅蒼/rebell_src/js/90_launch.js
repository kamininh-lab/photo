// 第5章 第5話（内之浦）: 1 対 1 の対決（格闘）。R.Uchinoura（入口の形は 90_kanoya.js の R.Kanoya と同じ。50_game.js の R.shooterOf が S.shooter === 'uchinoura' で選ぶ）。
//   ファイルの名前は、名前順で 90_kanoya_draw.js と 90_main.js の間に入れて STAGES[27] にするため（「打ち上げ」の launch）。
//   2026-12-20 の依頼（中継のセッション経由）:「第5章の第5ステージ（内之浦）も作成してください。」ユーザーの答え（同日、AskUserQuestion）:
//     遊び方 = 1 対 1 の対決（格闘）。発射台の上でボスと 1 対 1。紅と蒼を入れかえながら戦う（ガード・投げ・必殺技）。打ち上げまでの残り時間も画面に出す
//     打ち上げの結末 = 止めきれず、紅い月へ届く（ボスには勝つが、光は打ち上がり、月のふちが青く光る = PV の予告と同じ絵）。取り返すのは志布志へ
//     ボス = 野間舌卿（白衣の騎士。打ち上げの装置を作った研究者として待ち受ける）。角崎卿は会話だけ
//     角崎卿の歌の「君」 = まだ明かさない
//   ここから下の しくみ・数・技・敵・会話の中身は、私の解釈（ユーザーは見ていない）。
//   ・勝負は 4 つ（BT）: 港の見張り（帝国兵・朝）→ 坂の上の兵長（昼）→ 野間舌卿 1 本め（夕方）→ 野間舌卿 2 本め「出力最大」（夜。残り時間 = 打ち上げのカウントダウン）。
//     あいだに会話。どの勝負も、二人とも体力満タンではじまる。負けたら、その勝負のはじめから（負けるたびに、相手の力と体力を少し下げる）。
//     のこり時間が 0 になったら: はじめの 3 つは体力の割合で判定、最後は「打ち上げを許した」で負け。
//   ・紅（大鎌・重い）と蒼（霊刀・速い）。Q で交代（入ってくる方が斬りこむ。休んでいる方は、赤い所まで少しずつ戻る）。片方が倒れたら、もう片方が出る。二人とも倒れたら負け。
//   ・ひなた・咲は援護（U）: 咲 = マンタで体当たり（相手を浮かせる）、ひなた = 星砂の目（少し回復・相手の次の技が見える・JUST ガードの受付がのびる）。かわりばんこ、待ち時間あり。
//   ・ゲージ（3 本）: 当てる・受ける・JUST ガードでたまる。↓+強 = 必殺技（1 本）、F = 紅蒼交錯（3 本。二人で斬りこむ大技）。
//   ・操作: ← → 歩く（相手と逆へ押すとガード。当たる直前に押しはじめると JUST ガード）／ 跳ぶ Space ／ 弱 J（3 段）／ 強 K（→+強 = 近くで投げ、↑+強 = 対空、↓+強 = 必殺技）／
//     ステップ L・Shift（← と同時でうしろへ）／ 交代 Q ／ 紅蒼交錯 F ／ 援護 U ／ Esc・P でポーズ。パッドは十字の上下も ↑ ↓ に読む。タッチは #touch.fight（template.html）。
//   ・野間舌卿の技は外伝（54_noma.js）と同じ形: 三連打・チャージ打撃（ガードできない。2 本めは衝撃波）・肩突進（跳べる。壁にぶつかるとよろける）・試験管（毒の霧）・
//     跳びかかり（2 本めだけ）・高笑い（すき）・ガード（殴られ続けると。投げで崩す）。
//   会話のキー: uchinoura（はじめ）/ uchinoura_mid1（坂の前）/ uchinoura_boss（野間舌卿の前）/ uchinoura_rage（2 本めの前）/ uchinoura_end（勝ったあと）。戦いの中のひとことは SAY。
//   絵と HUD は 90_launch_draw.js（R.UchinouraDraw）。
//   2026-12-20 の手直し（依頼「ステージ５のクオリティを上げてください。」。ユーザーが選んだのは 見せ方と演出・打撃の手ごたえ・敵の見た目と技・舞台と場面 の 4 つと、
//     難しさ「少し手ごわく」= 敵の読みと反撃を強めて、野間舌卿の勝負で 1〜2 回負けるくらい）。ここから下の形と数は私の解釈:
//   ・カメラ（view・camStep）: 二人の間合いで寄る（1〜1.55 倍。高く跳んだら引く）。必殺技・交錯・出力解放・K.O. では、その人へ寄る。Z.cam.punch = 当たりの瞬間の小さな寄り。
//   ・勝負の前に「VS」の画面（Z.st 'vs'。やり直しは短く、ENTER・弱で飛ばせる）→ 勝負の名前 → 「勝負！」。
//   ・カットイン（Z.cut）: 必殺技（'sp'）・紅蒼交錯（'cross'）・野間舌卿の出力解放（'noma'）。カットインの間は止まる（stepCut）。
//   ・当たり: 光（burst・slash・ring）・ガードの六角・JUST の白い光と「キン」・COUNTER・FIRST ATTACK・GUARD BREAK・WALL CRASH・土ぼこり（dust）・重い当たりは太鼓の音を重ねる。
//   ・新しい技: 兵と野間舌卿の「つかみ技」（grab。ガードでは防げない。二人が守りがちだと多く出す）・兵長の「地走り」（wave。地面をはう斬撃）・
//     野間舌卿の「出力解放・三連突進」（final。体力 3 分の 1〈2 本めは 4 割〉で 1 回。ガードされると はね返って もう一度、JUST ガードで止まる）・
//     2 本めの「点火試験」（ignite。床の 6 つの区画の半分が光り、炎の柱が立つ。Z.fire、fireZoneAt）。
//   ・援護と交代: 休んでいる子・ひなた・マンタは、戦いの場のはしに立たせず、画面の外から入ってくる。
//   難しさ（2026-12-20、dev/uchi_bot.js で測った。人が遊んでの手ごたえは未確認）:
//     手直しの前は、ガードしないボットも負けなしだった。手直しで、野間舌卿の読み（ガードの割合・出だしへの反応）・反撃の間（技と技の間を短く）・力（1.35→1.95、2 本め 1.45→2.1）・
//     体力（1 本め 1000→1100）を上げた。ボットの結果（4 つの勝負を通して）: ガード・JUST・反撃を使うボットは 0〜1 回負け（A〜B）、
//     反応をおそくして見落としとガードのしそこないを入れたボット（slow 12〜14・miss 0.35〜0.4・guardP 0.5〜0.6・mash）は 0〜1 回負け（野間舌卿の勝負で）、
//     ガードしないボットは 0〜1 回、前へ出て弱を連打するだけのボットは 9〜11 回負ける（負けるたびに相手が弱くなって、クリアはできる。弱め方は最大で力 40%・体力 25%）。
//     相手は、二人の技の出だしを確率で読んでガードし（連打ほど読まれる）、ガードのあとは速い技で反撃する。野間舌卿のチャージ打撃は、殴られても止まらない。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var Z = null, rng = Math.random, seedN = null, ckpt = 0, snapMeter = 100;
  var GY = 238, AX0 = 22, AX1 = 458, GRAV = 0.34;
  var JW = 8, JW_EYE = 14;      // JUST ガードの受付（相手の攻撃が当たる何コマ前までに、ガードを押しはじめればよいか）

  // ================================================================ 二人
  var HB = {
    kurenai: { n: '紅', hp: 520, walk: 1.35, jump: -6.5, jx: 2.0, col: '#ff4fb0', w: 24, h: 66 },
    aoi: { n: '蒼', hp: 440, walk: 1.85, jump: -6.9, jx: 2.5, col: '#37e6ff', w: 22, h: 66 }
  };
  // 動きの絵: s = 出だし、a = 当たっている間（回して使う）、r = 戻り。[組の名前, コマ]
  function A(g, s, a, r) { return { s: s.map(function (i) { return [g, i]; }), a: a.map(function (i) { return [g, i]; }), r: r.map(function (i) { return [g, i]; }) }; }
  // 技: st 出だし・act 当たっている間・rec 戻り（コマ）、dmg、hs のけぞり、bs ガードの硬直、kb 押し返し、lift 浮かせる（上向きの速さ）、kd 着地で倒れる、
  //   box [前へ, 足もとからの上, 幅, 高さ]、mvx 前へ進む速さ（出だし〜当たっている間）、hits と every = 多段、chain = 弱をつなぐ先、cost = ゲージ、gain = 当てたときのゲージ、
  //   inv [から, まで] = 無敵のコマ、unb = ガードできない、throw = 投げ、air = 空中技、big = 重い（画面がゆれる）
  var MV = {
    kurenai: {
      L1: { a: A('atk', [0], [2], [3]), st: 6, act: 3, rec: 9, dmg: 22, hs: 15, bs: 9, kb: 1.0, box: [4, -58, 42, 32], gain: 8, chain: 'L2', snd: 'slash_red1' },
      L2: { a: A('atk', [1], [4], [3]), st: 6, act: 3, rec: 11, dmg: 26, hs: 16, bs: 10, kb: 1.2, box: [4, -52, 46, 32], gain: 8, chain: 'L3', snd: 'slash_red2' },
      L3: { a: A('combo', [0], [2], [3]), st: 9, act: 4, rec: 17, dmg: 40, hs: 22, bs: 12, kb: 3.0, lift: -3.8, kd: true, box: [2, -82, 46, 66], gain: 12, snd: 'slash_red3', big: true },
      H: { a: A('moon', [0], [1], [2]), st: 13, act: 5, rec: 20, dmg: 62, hs: 24, bs: 14, kb: 4.2, box: [2, -66, 64, 46], gain: 14, snd: 'slam_red', big: true, stop: 8 },
      UP: { a: A('combo', [0, 1], [2], [3]), st: 6, act: 6, rec: 22, dmg: 46, hs: 20, bs: 12, kb: 1.4, lift: -6.2, kd: true, box: [0, -108, 42, 74], gain: 12, snd: 'slash_red3' },
      SP: { a: A('senpu', [0], [0, 1, 2, 3], [3]), st: 8, act: 40, rec: 16, hits: 4, every: 10, dmg: 24, hs: 18, bs: 10, kb: 1.4, mvx: 2.3, box: [-22, -66, 64, 58], cost: 100, gain: 0, kdLast: true, snd: 'slash_red3', name: '旋鎌' },
      TH: { a: A('leap', [0], [1, 2], [3]), st: 4, act: 3, rec: 24, throw: true, range: 42, dmg: 72, snd: 'land', name: '投げ' },
      AL: { a: A('airatk', [0], [0], [0]), st: 4, act: 8, rec: 4, dmg: 26, hs: 16, bs: 9, kb: 1.0, box: [0, -44, 40, 44], air: true, gain: 8, snd: 'slash_red1' },
      AH: { a: A('airatk', [1], [2], [2]), st: 7, act: 6, rec: 6, dmg: 40, hs: 20, bs: 12, kb: 2.6, box: [0, -62, 50, 56], air: true, gain: 12, snd: 'slam_red' },
      SW: { a: A('step', [0], [1], [1]), st: 6, act: 8, rec: 12, dmg: 34, hs: 20, bs: 10, kb: 2.4, mvx: 4.6, box: [0, -60, 46, 50], gain: 8, snd: 'slash_red2' }
    },
    aoi: {
      L1: { a: A('atk', [0], [1], [3]), st: 4, act: 2, rec: 7, dmg: 16, hs: 14, bs: 8, kb: 0.8, box: [4, -58, 40, 30], gain: 7, chain: 'L2', snd: 'slash_blue1' },
      L2: { a: A('atk', [0], [2], [3]), st: 5, act: 2, rec: 8, dmg: 18, hs: 15, bs: 8, kb: 0.9, box: [4, -54, 44, 30], gain: 7, chain: 'L3', snd: 'slash_blue2' },
      L3: { a: A('combo', [0], [2], [3]), st: 6, act: 3, rec: 14, dmg: 28, hs: 20, bs: 11, kb: 3.0, lift: -3.6, kd: true, box: [2, -80, 44, 62], gain: 10, snd: 'slash_blue4' },
      H: { a: A('thrust', [0], [2], [1]), st: 9, act: 4, rec: 16, dmg: 46, hs: 22, bs: 12, kb: 3.6, mvx: 3.4, box: [6, -58, 58, 28], gain: 12, snd: 'slash_blue4', big: true },
      UP: { a: A('flash', [0], [2], [1]), st: 5, act: 5, rec: 18, dmg: 38, hs: 18, bs: 10, kb: 1.2, lift: -6.4, kd: true, box: [0, -104, 40, 70], gain: 10, snd: 'slash_blue3' },
      SP: { a: A('iai', [0], [1], [1]), st: 6, act: 12, rec: 18, dmg: 92, hs: 30, bs: 14, kb: 2.0, kd: true, mvx: 7.0, inv: [0, 18], pass: true, box: [-12, -62, 48, 54], cost: 100, gain: 0, snd: 'slash_blue4', name: '居合い' },
      TH: { a: A('renjin', [0], [1, 2], [3]), st: 4, act: 3, rec: 22, throw: true, range: 40, dmg: 62, snd: 'slash_blue3', name: '投げ' },
      AL: { a: A('airatk', [0], [0], [0]), st: 3, act: 8, rec: 4, dmg: 20, hs: 15, bs: 8, kb: 0.9, box: [0, -44, 38, 44], air: true, gain: 7, snd: 'slash_blue3' },
      AH: { a: A('airatk', [1], [2], [2]), st: 6, act: 6, rec: 6, dmg: 32, hs: 18, bs: 11, kb: 2.4, box: [0, -60, 48, 54], air: true, gain: 10, snd: 'slash_blue4' },
      SW: { a: A('dash', [0], [2], [2]), st: 5, act: 8, rec: 10, dmg: 28, hs: 18, bs: 10, kb: 2.2, mvx: 5.2, box: [0, -60, 44, 48], gain: 8, snd: 'slash_blue3' }
    }
  };
  var CROSS_DMG = 210;      // 紅蒼交錯（8 回に分けて当たる）

  // ================================================================ 相手
  // look: 絵（kcap = 帝国騎士のシートの色を変えた兵、noma = 野間舌卿）。col = 兵の色。k = 絵の大きさ
  var ET = {
    heisi: { n: '帝国兵', look: 'kcap', col: '#3a6ad8', k: 1.0, hp: 460, walk: 1.15, w: 24, h: 66, guard: 0.3, aggro: 0.45, react: 16, dmg: 1.2,
      moves: {
        jab: { a: A('atk', [0], [1], [2]), st: 5, act: 2, rec: 13, dmg: 14, hs: 12, bs: 8, kb: 1.4, box: [4, -60, 38, 28], d: [0, 42], w: 3, snd: 'whoosh' },
        thrust: { a: A('thrust', [0], [1], [1]), st: 15, act: 4, rec: 22, dmg: 30, hs: 18, bs: 12, kb: 2.4, box: [6, -56, 66, 22], d: [30, 86], w: 3, snd: 'whoosh' },
        bash: { a: A('bash', [0, 1], [2], [3]), st: 11, act: 3, rec: 18, dmg: 24, hs: 16, bs: 12, kb: 2.8, box: [4, -64, 42, 42], d: [0, 46], w: 2, snd: 'hit_heavy' },
        combo: { a: A('combo', [0], [1, 2], [3]), st: 9, act: 18, rec: 18, hits: 2, every: 10, dmg: 18, hs: 16, bs: 10, kb: 1.4, box: [4, -62, 46, 42], d: [0, 52], w: 2, snd: 'whoosh' },
        rush: { a: A('pursue', [0], [1, 2], [3]), st: 13, act: 12, rec: 20, dmg: 26, hs: 18, bs: 12, kb: 2.6, mvx: 4.2, box: [6, -60, 40, 36], d: [60, 140], w: 2, snd: 'dash', name: '踏みこみ突き' },
        grab: { a: { s: [['chase', 1]], a: [['step', 1]], r: [['bash', 3]] }, st: 13, act: 4, rec: 26, grab: true, range: 38, dmg: 40, d: [0, 36], w: 1, snd: 'whoosh', name: 'つかみ投げ' }
      } },
    heichou: { n: '帝国の兵長', look: 'kcap', col: '#c88a2a', k: 1.04, hp: 660, walk: 1.4, w: 24, h: 68, guard: 0.45, aggro: 0.58, react: 13, dmg: 1.3,
      moves: {
        jab: { a: A('atk', [0], [1], [2]), st: 5, act: 2, rec: 12, dmg: 16, hs: 12, bs: 8, kb: 1.4, box: [4, -62, 40, 28], d: [0, 44], w: 3, snd: 'whoosh' },
        combo: { a: A('combo', [0], [1, 2, 3], [3]), st: 9, act: 27, rec: 18, hits: 3, every: 9, dmg: 18, hs: 16, bs: 10, kb: 1.2, kbLast: 3.4, box: [4, -64, 48, 44], d: [0, 54], w: 3, snd: 'whoosh' },
        moon: { a: A('moon', [0], [1], [2]), st: 16, act: 5, rec: 22, dmg: 50, hs: 22, bs: 14, kb: 4.0, box: [2, -70, 64, 50], d: [20, 70], w: 2, snd: 'hit_heavy', big: true },
        senpu: { a: A('senpu', [0], [0, 1, 2, 3], [3]), st: 14, act: 30, rec: 20, hits: 3, every: 10, dmg: 20, hs: 16, bs: 10, kb: 1.4, mvx: 1.9, box: [-20, -66, 62, 58], d: [40, 120], w: 2, snd: 'gust' },
        leap: { a: { s: [['leap', 0]], a: [['leap', 1], ['leap', 2]], r: [['leap', 3]] }, st: 12, act: 999, rec: 18, dmg: 44, hs: 20, bs: 14, kb: 2.6, box: [0, -50, 46, 50], d: [80, 200], w: 2, leap: true, snd: 'land' },
        wave: { a: A('wave', [0, 1], [2], [2]), st: 18, act: 4, rec: 26, wave: true, dmg: 26, d: [90, 400], w: 2, snd: 'gust', name: '地走り' },
        grab: { a: { s: [['chase', 1]], a: [['step', 1]], r: [['bash', 3]] }, st: 12, act: 4, rec: 26, grab: true, range: 38, dmg: 46, d: [0, 36], w: 1, snd: 'whoosh', name: 'つかみ投げ' }
      } },
    noma: { n: '野間舌卿', look: 'noma', k: 1.12, hp: 1100, walk: 1.25, w: 28, h: 74, guard: 0.52, aggro: 0.62, react: 11, boss: true, dmg: 1.95,
      moves: {
        jab: { a: { s: [['combo', 0]], a: [['combo', 1]], r: [['combo', 1]] }, st: 6, act: 2, rec: 13, dmg: 18, hs: 13, bs: 9, kb: 1.6, box: [4, -66, 42, 40], d: [0, 46], w: 3, snd: 'hit' },
        combo3: { a: { s: [['combo', 0], ['combo', 1]], a: [['combo', 2], ['combo', 3], ['combo', 4]], r: [['combo', 4]] }, st: 12, act: 27, rec: 20, hits: 3, every: 9, dmg: 24, hs: 16, bs: 10, kb: 1.4, kbLast: 3.6, liftLast: -3.0, box: [4, -66, 50, 50], d: [0, 56], w: 3, snd: 'hit_heavy' },
        smash: { a: { s: [['heavy', 0], ['heavy', 1]], a: [['heavy', 2]], r: [['heavy', 3]] }, st: 38, act: 5, rec: 30, dmg: 70, hs: 26, bs: 16, kb: 4.0, unb: true, warn: true, armor: true, box: [4, -72, 58, 74], d: [0, 70], w: 2, snd: 'slam_red', big: true, name: 'チャージ打撃' },
        charge: { a: { s: [['stance', 4]], a: [['charge', 0], ['charge', 1], ['charge', 2], ['charge', 3]], r: [['stance', 2]] }, st: 22, act: 70, rec: 24, dmg: 42, hs: 22, bs: 16, kb: 4.4, kd: true, rush: 5.2, warn: true, box: [6, -64, 34, 58], d: [90, 400], w: 2, snd: 'dash', name: '肩突進' },
        vial: { a: A('vial', [0, 1], [2], [2]), st: 16, act: 2, rec: 24, vial: 1, d: [70, 400], w: 2, snd: 'whoosh', name: '試験管' },
        grab: { a: { s: [['heavy', 0]], a: [['taunt', 2]], r: [['stance', 2]] }, st: 12, act: 4, rec: 28, grab: true, range: 40, dmg: 50, d: [0, 38], w: 1, snd: 'whoosh', name: '籠手づかみ' },
        // 出力解放（体力が 3 分の 1 を切ったら 1 回だけ。カットインのあと、3 回つづけて突進。壁ではね返る。3 回めだけ壁でよろける。ガードではね返し、JUST ガードで止まる）
        final: { a: { s: [['heavy', 1]], a: [['charge', 0], ['charge', 1], ['charge', 2], ['charge', 3]], r: [['stance', 2]] }, st: 12, act: 90, rec: 30, dmg: 34, hs: 22, bs: 16, kb: 4.0, kd: true, rush: 7.0, warn: true, only: true, final: true, box: [6, -64, 36, 58], d: [0, 999], w: 0, snd: 'dash', name: '出力解放・三連突進' }
      } }
  };
  // 2 本めの野間舌卿（出力最大）: 速く、チャージ打撃に衝撃波、試験管を 3 本、跳びかかり（私の解釈）
  ET.noma2 = { n: '野間舌卿', look: 'noma', k: 1.12, hp: 1100, walk: 1.45, w: 28, h: 74, guard: 0.6, aggro: 0.72, react: 9, boss: true, rage: true, dmg: 2.1, moves: {} };
  (function () {
    var m = ET.noma.moves, q = ET.noma2.moves, k;
    for (k in m) { q[k] = {}; for (var p in m[k]) q[k][p] = m[k][p]; }
    q.combo3.st = 10; q.smash.st = 32; q.smash.shock = true; q.charge.st = 18; q.charge.rush = 6.0; q.vial.vial = 3;
    q.jump = { a: { s: [['jump', 0]], a: [['jump', 1], ['jump', 2], ['jump', 3]], r: [['land', 0], ['land', 1]] }, st: 14, act: 999, rec: 22, dmg: 40, hs: 20, bs: 14, kb: 3.0, box: [0, -50, 52, 50], d: [60, 260], w: 2, leap: true, shock: true, snd: 'land', name: '跳びかかり' };
    // 発射台ならではの技「点火試験」: 床の格子が光って（予告）、光った区画から炎の柱が立つ。光っていない区画へ逃げる（ガードはできない）
    q.ignite = { a: { s: [['vial', 0], ['taunt', 1]], a: [['taunt', 1]], r: [['stance', 0]] }, st: 20, act: 6, rec: 34, ignite: true, d: [40, 400], w: 2, snd: 'lock', name: '点火試験' };
    q.final.rush = 7.6; q.grab.st = 11;
  })();

  // ================================================================ 勝負の並び
  // time = のこり時間（秒）。count = のこり時間が打ち上げのカウントダウン（0 で負け）
  var BT = [
    { key: 'heisi', bg: 'minato', name: '港の見張り', sub: 'BOUT 1  -  内之浦の港', time: 99, after: 'uchinoura_mid1' },
    { key: 'heichou', bg: 'saka', name: '坂の上の兵長', sub: 'BOUT 2  -  丘への坂道', time: 99, after: 'uchinoura_boss' },
    { key: 'noma', bg: 'dai', name: '白衣の騎士', sub: 'BOUT 3  -  発射場の台地', time: 99, after: 'uchinoura_rage', boss: true },
    { key: 'noma2', bg: 'pad', name: '出力最大', sub: 'FINAL  -  打ち上げまでに', time: 120, count: true, boss: true }
  ];

  // ================================================================ 戦いの中のひとこと（[話し手, 文]。1 行 29 字まで）
  var SAY = {
    tut1: ['saki', '相手から遠ざかる向きに押すと、ガードです！'],
    tut2: ['aoi', '当たる直前に守れば、JUST ガード。……すきができるよ。'],
    tut3: ['kurenai', '近くで「→」と強で、投げ！　ガードも崩せるよ！'],
    just: ['aoi', 'ふふっ、見えてた。'],
    combo: ['kurenai', 'へへっ、つながった！　このまま押しきるよ！'],
    sp: ['hinata', 'ゲージ 1 本で、↓ と強！　必殺技だよ！'],
    crossOk: ['kurenai', 'ゲージ満タン！　蒼、合わせて！'],
    cross: ['aoi', 'うん。……行くよ、紅！'],
    swap: ['aoi', '交代だね。……あとは、まかせて。'],
    swapK: ['kurenai', 'よーし、交代！　あたしの番だよ！'],
    down: ['saki', 'たおれた人は、休ませて！　交代です！'],
    manta: ['saki', 'マンタさん、お願い！　横から押しこみます！'],
    eye: ['hinata', 'へへーん、星砂の目！　次の技、ぜんぶ見えるよ！'],
    asNo: ['hinata', 'まだ星砂が、もどってないよ！　もうちょっと！'],
    guardE: ['saki', '相手が、かためています！　投げで崩して！'],
    warn: ['hinata', 'あの構え、ガードできないやつ！　跳んで！'],
    charge: ['saki', '突っこんできます！　跳んで、かわして！'],
    vial: ['aoi', '試験管……霧の上には、立たないで。'],
    laugh: ['kurenai', '笑ってる、今だよ！　たたみかけよう！'],
    wall: ['hinata', '壁にぶつかった！　すきだらけだよ！'],
    shock: ['saki', '地面を走る波です！　跳んでかわして！'],
    low: ['saki', '体力が、へっています！　交代も考えて！'],
    count: ['hinata', 'カウントダウン、進んでる……！　急いで！'],
    count30: ['kurenai', 'あと 30 秒！？　ぜったい、まにあわせる！'],
    again: ['aoi', 'さっきの動き、もう覚えた。……今度は、いける。'],
    win: ['kurenai', 'やったー！　あたしたちの勝ち！'],
    grab: ['saki', 'つかみ技です！　ガードでは防げません、跳んで！'],
    waveE: ['aoi', '地面を走る斬撃だね。ガードか、跳んでかわして。'],
    fire: ['hinata', '床が光ってる！　光ってない所へ逃げて！'],
    rush: ['saki', '三度、突っこんできます！　跳ぶか、ガードを！'],
    nomaFinal: ['noma', 'ハッハッハ！　籠手の出力、全開だ！']      // 野間舌卿の出力解放のカットインの文（ふき出しではなく、カットインの帯に出す）
  };

  // ================================================================ 状態
  function newZ() {
    return {
      t: 0, idleT: 0, st: 'ready', stT: 0, paused: false, bi: 0, bg: 'minato', scene: '', sceneT: 0, sev: {},
      heroes: {}, act: 'kurenai', e: null, proj: [], mists: [], fx: [], pops: [], meter: 100, time: 0, stop: 0, slow: 0, shake: 0, flash: 0,
      swCd: 0, asCd: { saki: 0, hinata: 0 }, asNext: 'saki', eye: 0, sup: null, combo: 0, comboT: 0, maxCombo: 0, hits: 0,
      justN: 0, throws: 0, sps: 0, crosses: 0, hurt: 0, kos: 0, said: {}, speech: null, speechCd: 0, banner: null, msg: null,
      backT: 0, buf: null, judge: null, cleared: [],
      cam: { x: 240, z: 1, punch: 0 }, focus: null, cut: null, fire: null, fireN: 0, firstHit: false, pGuardT: -99, vsT: 0, lastRes: ''
    };
  }
  function lvMul() { var lv = (G.pl && G.pl.lv) || 1; return 1 + Math.min(29, Math.max(0, lv - 1)) * 0.008; }      // 本編の Lv で、少しだけ強くなる（Lv 30 で 1.23 倍）
  function mkHero(k) {
    var b = HB[k];
    return { side: 'p', key: k, n: b.n, x: 140, y: GY, vx: 0, vy: 0, face: 1, hp: b.hp, max: b.hp, rec: 0, w: b.w, h: b.h, st: 'idle', stT: 0, mv: null, mk: '', mvT: 0, hitN: 0, hitDone: {},
      stun: 0, inv: 0, air: false, jug: 0, out: false, ko: false, flash: 0, guardT: 0, chainOk: false, lastHitT: -99 };
  }
  function mkFoe(k) {
    var T = ET[k];
    return { side: 'e', key: k, T: T, n: T.n, x: 340, y: GY, vx: 0, vy: 0, face: -1, hp: T.hp, max: T.hp, w: T.w, h: T.h, st: 'idle', stT: 0, mv: null, mk: '', mvT: 0, hitN: 0, hitDone: {},
      stun: 0, inv: 0, air: false, jug: 0, ko: false, flash: 0, cd: 50, think: 0, gT: 0, gHits: [], landed: 0, next: null, warn: false, atkMul: 1, stag: 0, laughed: 0 };
  }
  function hero() { return Z.heroes[Z.act]; }
  function partner() { return Z.heroes[Z.act === 'kurenai' ? 'aoi' : 'kurenai']; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function say(key, force, dur) { var L = SAY[key]; if (!L) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: L[0], text: L[1], t: dur || 130 }; Z.speechCd = (dur || 130) + 140; }
  function once(key, force) { if (Z.said[key]) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.said[key] = 1; say(key, true); }
  function pop(s, x, y, c, big) { Z.pops.push({ s: String(s), x: x, y: y, c: c || '#ffffff', t: 46, T: 46, big: !!big }); }
  function banner(s, sub, c, t) { Z.banner = { s: s, sub: sub || '', c: c || '#ffe04a', t: t || 110, T: t || 110 }; }
  function fx(k, x, y, o) { var e = { k: k, x: x, y: y, t: 0, T: 22 }; for (var q in (o || {})) e[q] = o[q]; Z.fx.push(e); return e; }
  function sparks(x, y, c, n, sp) { for (var i = 0; i < n; i++) { var a = rng() * Math.PI * 2, s = (sp || 1) * (0.8 + rng() * 2.4); fx('spark', x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, c: c, T: 12 + (rng() * 10 | 0) }); } }
  function addMeter(n) { var o = Z.meter; Z.meter = clamp(Z.meter + n, 0, 300); if (o < 300 && Z.meter >= 300 && !partner().ko) { R.snd('crystal'); once('crossOk'); } }
  function sgn(v) { return v < 0 ? -1 : 1; }
  // 当たりの光（burst = 白い芯と放射のすじ、slash = 斬ったすじ、ring = 衝撃の輪）。大きさは、ダメージで変える
  function hitFx(x, y, col, dmg, dir, big) {
    var s = clamp(dmg / 45, 0.55, 2.2);
    fx('burst', x, y, { T: big ? 16 : 12, c: col, s: s, dir: dir });
    fx('slash', x, y, { T: 9, c: col, s: s, a: (rng() - 0.5) * 1.0 + (dir > 0 ? -0.6 : 0.6) });
    if (big) fx('ring', x, y, { T: 18, c: col, r: 16 + s * 10 });
  }
  // 土ぼこり（着地・ダウン・壁・ステップ）
  function dust(x, n, dir, big) { for (var i = 0; i < n; i++) fx('dust', x + (rng() - 0.5) * 12, GY - 2 - rng() * 4, { vx: (dir || (rng() < 0.5 ? -1 : 1)) * (0.4 + rng() * 1.6), vy: -0.2 - rng() * 0.6, T: 22 + (rng() * 14 | 0), s: (big ? 5 : 3) + rng() * 3 }); }

  // ================================================================ カメラ（二人の間合いで寄る・大きな当たりで少し寄る・K.O. で倒れた方へ。私の解釈）
  // 見える範囲は 幅 480/z。下のはしは 270 - (z-1)*18（足もとを画面の下の近くにとどめる）。絵（90_launch_draw.js）と HUD は view() で写す
  function view() {
    var c = Z.cam, z = Math.max(1, Math.min(1.8, c.z + c.punch)), hw = 240 / z, cx = clamp(c.x, hw, 480 - hw), bottom = 270 - (z - 1) * 18;
    return { z: z, cx: cx, left: cx - hw, top: bottom - 270 / z, bottom: bottom };
  }
  function camStep() {
    var c = Z.cam; c.punch *= 0.86; if (c.punch < 0.003) c.punch = 0;
    var p = Z.heroes[Z.act], e = Z.e;
    if (Z.st === 'talk' || Z.st === 'done' || Z.st === 'vs' || Z.st === 'ready' || !p || !e) { c.x = 240; c.z = 1; c.punch = 0; return; }
    var tx, tz, sp = 0.07;
    if (Z.focus && Z.focus.t > 0) { Z.focus.t--; tx = Z.focus.x; tz = Z.focus.z; sp = 0.1; }
    else if (Z.sup || (Z.cut && Z.cut.k === 'cross')) { tx = e.x; tz = 1.45; sp = 0.1; }
    else if (Z.cut && Z.cut.k === 'sp') { tx = p.x; tz = 1.55; sp = 0.14; }
    else if (Z.cut && Z.cut.k === 'noma') { tx = e.x; tz = 1.6; sp = 0.14; }
    else { var px = p.out ? e.x : p.x; tx = (px + e.x) / 2; tz = clamp(480 / (Math.abs(e.x - px) + 170), 1, 1.55); }
    var hi = Math.min(p.out ? GY : p.y - p.h, e.y - e.h * (e.T.k || 1)) - 18;      // 高く跳んだ子が、画面の上からはみ出さないように
    tz = Math.min(tz, Math.max(1, 270 / Math.max(1, 264 - hi)));
    c.z += (tz - c.z) * sp; c.x += (tx - c.x) * Math.min(1, sp * 1.6);
  }
  function punch(v) { Z.cam.punch = Math.max(Z.cam.punch, v); }

  // ================================================================ 勝負のはじめ
  function beginBout(i) {
    var b = BT[i];
    G.state = 'shoot'; G.stateT = 0;
    Z.bi = i; ckpt = i; Z.bg = b.bg; Z.scene = ''; Z.sev = {};
    snapMeter = Z.meter;
    ['kurenai', 'aoi'].forEach(function (k) { var h = mkHero(k); Z.heroes[k] = h; });
    if (!Z.heroes[Z.act] || Z.heroes[Z.act].ko) Z.act = 'kurenai';
    var p = hero(); p.x = 130; p.face = 1; partner().out = true;
    Z.e = mkFoe(b.key); Z.e.x = 350; Z.e.face = -1;
    // 同じ勝負で負けるたびに、相手の力と体力を少しずつ下げる（攻撃は 1 回 8%・最大 40%、体力は 1 回 5%・最大 25%）。何度も負けて先へ進めなくならないように（私の判断）
    var lost = Z.lossBi === i ? Z.loss || 0 : 0;
    if (lost) { Z.e.max = Z.e.hp = Math.round(Z.e.hp * Math.max(0.75, 1 - 0.05 * lost)); }
    Z.retryEase = lost ? Math.max(0.6, 1 - 0.1 * lost) : 1;      // 負けるたびに、相手のガードも少しあまく
    Z.proj = []; Z.mists = []; Z.fx = []; Z.pops = []; Z.sup = null; Z.cut = null; Z.fire = null; Z.focus = null; Z.stop = 0; Z.slow = 0; Z.combo = 0; Z.comboT = 0; Z.eye = 0; Z.swCd = 0; Z.asCd = { saki: 240, hinata: 240 }; Z.judge = null;
    Z.firstHit = false; Z.pGuardT = -99; Z.cam = { x: 240, z: 1, punch: 0 };
    // はじめに「VS」の画面（やり直しのときは短く。ENTER・弱で飛ばせる）。そのあと勝負の名前と「勝負！」
    Z.time = b.time * 60; Z.st = 'vs'; Z.stT = 0; Z.vsT = lost ? 56 : 130; Z.lostNow = lost; Z.buf = null;
    if (Z.e.T.rage) { Z.e.st = 'roar'; Z.e.stT = 0; }
    R.bgm(b.boss ? (b.count ? 'uchinoura_last' : 'boss') : 'uchinoura'); R.snd('whoosh');
  }
  function startIntro() {
    var b = BT[Z.bi];
    Z.st = 'intro'; Z.stT = 0;
    banner(b.name, b.sub, b.boss ? '#ff9ad0' : '#bff6ff', 90); R.snd('checkpoint');
    if (Z.lostNow) say('again', true, 150);
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function afterWin() {
    var b = BT[Z.bi];
    Z.fx = []; Z.pops = []; Z.speech = null; Z.proj = []; Z.mists = []; Z.sup = null; Z.cut = null; Z.fire = null; Z.focus = null;
    if (Z.bi + 1 < BT.length) {
      var go = function () { beginBout(Z.bi + 1); };
      Z.bg = BT[Z.bi + 1].bg; Z.st = 'talk'; Z.scene = b.after || ''; Z.sceneT = 0; Z.sev = {};
      if (b.after && hasTalk(b.after)) { R.bgm('uchinoura_f'); R.beginTalk(b.after, { mid: true, onEnd: go }); } else go();
    } else {
      Z.st = 'done'; Z.scene = 'uchinoura_end'; Z.sceneT = 0; Z.sev = {};
      if (hasTalk('uchinoura_end')) { R.bgm('uchinoura_f'); R.beginTalk('uchinoura_end', { mid: true, onEnd: clear }); } else clear();
    }
  }

  // ================================================================ 動きの共通
  function free(f) { return !f.ko && !f.mv && (f.st === 'idle' || f.st === 'walk' || f.st === 'guard' || f.st === 'jump' || f.st === 'back' || f.st === 'fwd'); }
  function grounded(f) { return !f.air && f.y >= GY - 0.01; }
  function hurtBox(f) { return { x: f.x - f.w / 2, y: f.y - f.h, w: f.w, h: f.h }; }
  function atkBox(f, b) { var x = f.face > 0 ? f.x + b[0] : f.x - b[0] - b[2]; return { x: x, y: f.y + b[1], w: b[2], h: b[3] }; }
  function ovl(a, b) { return a.x < b.x + b.w && a.x + a.w > b.x && a.y < b.y + b.h && a.y + a.h > b.y; }
  function startMove(f, k, mv) {
    f.mv = mv; f.mk = k; f.mvT = 0; f.mvStart = Z.t; f.hitN = 0; f.hitDone = {}; f.st = 'move'; f.stT = 0; f.chainOk = false; f.vx = 0;
    if (mv.snd) R.snd(mv.snd);
    if (mv.warn) { f.warn = true; }
  }
  function endMove(f) { f.mv = null; f.mk = ''; f.warn = false; f.st = f.air ? 'jump' : 'idle'; f.stT = 0; f.vx = f.air ? f.vx : 0; }
  function phase(f) { var m = f.mv; if (!m) return ''; var t = f.mvT; return t < m.st ? 's' : t < m.st + m.act ? 'a' : 'r'; }
  function knock(f, vx, vy, kd) { f.air = true; f.vy = vy; f.vx = vx; f.st = 'air'; f.stT = 0; f.kd = kd !== false; f.mv = null; f.mk = ''; f.warn = false; }

  // 当たり（攻め手 a が、守り手 d に、技 m で）
  function tryHit(a, d, m, last) {
    if (d.ko || d.inv > 0 || d.out) return false;
    if (m.throw) return false;
    if (d.st === 'down' || d.st === 'getup') return false;
    if (d.air && d.jug >= 4) return false;
    var mine = a.side === 'p', blockable = !m.unb, guarding = blockable && isGuarding(d, a);
    var dmg = m.dmg * (mine ? lvMul() : a.atkMul * R.Ease.k() * ((a.T && a.T.dmg) || 1)), kb = (last && m.kbLast) || m.kb || 1, lift = (last && m.liftLast) || m.lift || 0;
    var gx = d.x + (a.x > d.x ? 12 : -12), gy = d.y - 40;
    if (guarding) {
      var just = d.side === 'p' && Z.t - Z.backT <= (Z.eye > 0 ? JW_EYE : JW);
      d.st = 'block'; d.stT = 0; d.stun = just ? 3 : (m.bs || 10);
      d.vx = (d.x < a.x ? -1 : 1) * (just ? 0.6 : Math.min(3, kb * 0.8));
      if (d.side === 'p') Z.pGuardT = Z.t;
      if (just) {
        Z.justN++; addMeter(30); R.snd('just'); R.snd('headshot'); sparks(gx, gy, '#ffffff', 14, 1.5); fx('just', d.x, d.y - 50, { T: 30 }); fx('hex', gx, gy, { T: 20, c: '#ffffff', just: true }); fx('ring', gx, gy, { T: 20, c: '#bff6ff', r: 34 });
        pop('JUST', d.x, d.y - 78, '#bff6ff', true); a.stag = Math.max(a.stag || 0, m.big ? 26 : 18); once('just'); punch(0.06);
      } else {
        if (d.side === 'p') addMeter(4);
        var chip = !mine && (m.big || a.T && a.T.boss) ? Math.round(dmg * 0.08) : 0;
        if (chip) { d.hp = Math.max(1, d.hp - chip); }
        R.snd('guard'); sparks(gx, gy, '#bff6ff', 5); fx('hex', gx, gy, { T: 12, c: d.side === 'p' ? '#9adfff' : '#ffd0f0' });
        if (d.side === 'e') { d.gT = Math.max(d.gT, 12); if (mine) addMeter(3); }
      }
      Z.lastRes = just ? 'just' : 'block';
      Z.stop = Math.max(Z.stop, just ? 8 : 3);
      return true;
    }
    // 当たった
    var counter = d.mv && phase(d) === 's';
    if (mine) {
      var sc = Math.max(0.45, 1 - 0.09 * Z.combo);
      if (counter) { dmg *= 1.25; pop('COUNTER', d.x, d.y - 84, '#ffd84a', true); punch(0.08); }
      if (!Z.firstHit) { Z.firstHit = true; pop('FIRST ATTACK', d.x, d.y - 104, '#ff9ad0'); addMeter(10); }      // その勝負ではじめて当てた
      dmg *= sc; Z.combo++; Z.comboT = 0; Z.maxCombo = Math.max(Z.maxCombo, Z.combo); Z.hits++; addMeter(m.gain || 6);
      if (Z.combo === 4) once('combo');
    } else {
      Z.hurt += dmg; addMeter(6);
    }
    dmg = Math.max(1, Math.round(dmg));
    d.hp = Math.max(0, d.hp - dmg); d.flash = 8; d.lastHitT = Z.t;
    if (d.side === 'p') d.rec = Math.min(d.max - d.hp, d.rec + dmg * 0.5);
    if (d.side === 'e') { d.gHits.push(Z.t); if (d.mv && !d.mv.armor) { d.mv = null; d.mk = ''; d.warn = false; } }
    else if (d.mv) { d.mv = null; d.mk = ''; }
    Z.lastRes = 'hit';
    var hv = m.big || dmg >= 50, hcol = mine ? (HB[a.key] ? HB[a.key].col : '#7ad8ff') : '#ff8ac8';
    pop(dmg, d.x, d.y - d.h - 6, mine ? '#ffffff' : '#ff9ab0', dmg >= 50);
    hitFx(gx, gy - 4, hcol, dmg, d.x < a.x ? -1 : 1, hv || counter);
    sparks(gx, gy, hcol, m.big ? 12 : 7, m.big ? 1.4 : 1);
    R.snd(mine && a.key === 'kurenai' ? (hv ? 'hit_red_heavy' : 'hit_red') : mine && a.key === 'aoi' ? (hv ? 'hit_blue_heavy' : 'hit_blue') : hv ? 'hit_heavy' : 'hit');
    if (hv || counter) R.snd('taiko');      // 重い当たり・カウンターは、低い太鼓の音を重ねる
    d.laughT = 0; if (!mine && a.T && a.T.look === 'noma' && ++a.landed >= 2 && rng() < 0.45) { a.landed = 0; a.laughNext = true; }      // 野間舌卿は、2 回当てると ときどき高笑い（すき）
    Z.stop = Math.max(Z.stop, m.stop || (m.big ? 8 : counter ? 7 : 4)); if (m.big) Z.shake = Math.max(Z.shake, 5);
    punch(hv ? 0.07 : 0.025);
    var dir = d.x < a.x ? -1 : 1;
    if (d.hp <= 0) { koFighter(d, a, dir); return true; }
    if (lift || d.air || (last && m.kdLast) || (m.kd && (!m.hits || last))) {
      if (d.air) d.jug++;
      knock(d, dir * Math.max(1.2, kb * 0.7), lift || (d.air ? -2.6 : -3.2), !!(m.kd || m.kdLast || d.air || lift));
    } else {
      d.st = 'hit'; d.stT = 0; d.stun = m.hs || 14; d.vx = dir * kb;
    }
    return true;
  }
  function isGuarding(d, a) {
    if (d.air || d.ko) return false;
    if (d.st === 'block') return true;
    if (d.side === 'p') return d.st === 'guard';
    return d.st === 'guard' || (d.gT > 0 && free(d));
  }
  function koFighter(d, a, dir) {
    d.ko = true; d.mv = null; d.mk = ''; d.warn = false; knock(d, dir * 2.4, -4.2, true); d.st = 'kofly';
    Z.stop = 10; Z.shake = 8; R.snd(d.side === 'e' ? 'boss_die' : 'deny');
    fx('ring', d.x, d.y - 40, { T: 28, c: '#ffffff', r: 46 }); fx('burst', d.x, d.y - 44, { T: 20, c: '#ffffff', s: 2.4, dir: dir });
    // 相手を倒した: 長めに止めて、倒れた方へ寄り、ゆっくり（スローモーション）
    if (d.side === 'e') { Z.st = 'ko'; Z.stT = 0; Z.stop = 24; Z.slow = 70; Z.focus = { x: d.x + dir * 30, z: 1.7, t: 130 }; banner('K.O.', BT[Z.bi].boss ? '野間舌卿をたおした！' : '勝負あり！', '#ffe04a', 120); R.snd('finish'); R.snd('killcam'); Z.flash = 0.5; }
    else { Z.kos++; Z.focus = { x: d.x, z: 1.45, t: 60 }; if (partner().ko) { Z.st = 'over'; Z.stT = 0; Z.slow = 50; banner('K.O.', '二人とも、たおれてしまった……', '#ff9ab0', 120); if (!Z.e.ko) { Z.e.mv = null; Z.e.mk = ''; Z.e.warn = false; Z.e.st = 'win'; Z.e.stT = 0; Z.e.vx = 0; } } else { Z.autoSw = 60; once('down', true); } }
  }
  function throwHit(a, d, m) {
    if (d.ko || d.inv > 0 || d.air || d.st === 'down' || d.st === 'getup' || d.st === 'hit' || d.st === 'block' || d.st === 'air') return false;
    if (Math.abs(d.x - a.x) > m.range) return false;
    var dmg = Math.round(m.dmg * lvMul() * (Z.combo ? 0.7 : 1)), broke = d.st === 'guard' || d.gT > 0;
    d.hp = Math.max(0, d.hp - dmg); d.flash = 10; d.mv = null; d.mk = ''; d.warn = false; d.gT = 0; d.lastHitT = Z.t;
    Z.throws++; Z.hits++; Z.combo++; Z.maxCombo = Math.max(Z.maxCombo, Z.combo); addMeter(16); Z.firstHit = true;
    pop(dmg, d.x, d.y - d.h - 6, '#ffffff', true); pop(broke ? 'GUARD BREAK' : '投げ', d.x, d.y - d.h - 30, '#ffd84a', broke); sparks(d.x, d.y - 36, '#ffffff', 12, 1.3);
    hitFx(d.x, d.y - 40, HB[a.key].col, dmg, a.face, true);
    R.snd('hit_heavy'); R.snd('taiko'); Z.stop = 9; Z.shake = 6; punch(0.08);
    var dir = a.face;
    // 投げたあと、相手は向こう側へ倒れる（端なら入れかわる）
    if (d.hp <= 0) { koFighter(d, a, dir); return true; }
    knock(d, dir * 2.8, -4.6, true);
    return true;
  }
  // 相手のつかみ投げ（ガードしている子をつかむ。跳ぶ・うしろへステップ・先に当てると、つかまれない）
  function grabHit(a, d, m) {
    if (d.ko || d.out || d.inv > 0 || d.air || d.mv) return false;
    if (!(d.st === 'idle' || d.st === 'walk' || d.st === 'guard' || d.st === 'land')) return false;
    if (Math.abs(d.x - a.x) > m.range) return false;
    var dmg = Math.round(m.dmg * a.atkMul * R.Ease.k() * (a.T.dmg || 1));
    d.hp = Math.max(0, d.hp - dmg); Z.hurt += dmg; d.flash = 10; d.lastHitT = Z.t; d.rec = Math.min(d.max - d.hp, d.rec + dmg * 0.5); addMeter(8);
    pop(dmg, d.x, d.y - d.h - 6, '#ff9ab0', true); pop('つかまれた！', d.x, d.y - d.h - 30, '#ffb0c8');
    hitFx(d.x, d.y - 40, '#ff8ac8', dmg, a.face, true); sparks(d.x, d.y - 36, '#ffd0e8', 10, 1.2);
    R.snd('hit_heavy'); R.snd('taiko'); Z.stop = 10; Z.shake = 6; punch(0.07); Z.lastRes = 'hit';
    var dir = a.face;
    if (d.hp <= 0) { koFighter(d, a, dir); return true; }
    knock(d, dir * 2.6, -4.4, true);
    return true;
  }

  // ================================================================ 動き（毎コマ）
  function physics(f) {
    if (f.out) return;
    if (f.air) {
      f.vy += GRAV * (f.st === 'air' || f.st === 'kofly' ? 0.9 : 1); f.y += f.vy; f.x += f.vx;
      if (f.y >= GY) { f.y = GY; f.air = false; f.vy = 0; land(f); }
    } else {
      f.x += f.vx;
      if (f.st === 'hit' || f.st === 'block' || f.st === 'down' || f.st === 'land') f.vx *= 0.82;
    }
    if (f.x < AX0) { f.x = AX0; hitWall(f); if (f.vx < 0) f.vx = 0; }
    if (f.x > AX1) { f.x = AX1; hitWall(f); if (f.vx > 0) f.vx = 0; }
  }
  // 突進が壁にぶつかった: ふつうはよろける。出力解放の突進は、のこりがあるうちは壁ではね返って、もう一度
  function hitWall(f) {
    if (!f.mv || !f.mv.rush || phase(f) !== 'a') return;
    if (f.mv.final && f.rushLeft > 0) {
      f.rushLeft--; f.face = -f.face; f.mvT = f.mv.st - 8; f.hitDone = {}; f.vx = 0;
      Z.shake = Math.max(Z.shake, 6); R.snd('crash'); dust(f.x, 7, f.face, true); fx('ring', f.x - f.face * 12, f.y - 40, { T: 18, c: '#ffc0e0', r: 26 });
      return;
    }
    wallStag(f);
  }
  function land(f) {
    if (f.st === 'kofly') { f.st = 'kodown'; f.stT = 0; f.vx *= 0.4; R.snd('land'); Z.shake = Math.max(Z.shake, 4); dust(f.x, 10, sgn(f.vx), true); punch(0.05); return; }
    if (f.st === 'air') { f.jug = 0; if (f.kd) { f.st = 'down'; f.stT = 0; f.vx *= 0.3; R.snd('land'); dust(f.x, 6, sgn(f.vx), true); } else { f.st = 'idle'; f.stT = 0; f.vx = 0; } return; }
    if (f.mv && f.mv.leap) { f.mvT = f.mv.st + f.mv.act; f.vx = 0; landLeap(f); return; }
    if (f.mv && f.mv.air) { endMove(f); f.st = 'land'; f.stT = 0; dust(f.x, 2); return; }
    if (f.st === 'jump') { f.st = 'land'; f.stT = 0; f.vx = 0; dust(f.x, 3); return; }
  }
  function landLeap(f) {
    var o = f.side === 'p' ? Z.e : hero();
    R.snd('land'); Z.shake = Math.max(Z.shake, 5); sparks(f.x, GY - 2, '#e0d0ff', 8); dust(f.x, 8, 0, true);
    if (!f.hitDone.land && ovl(atkBox(f, f.mv.box), hurtBox(o))) { f.hitDone.land = 1; tryHit(f, o, f.mv, true); }
    if (f.mv.shock) { shock(f, -1); shock(f, 1); }
  }
  function wallStag(f) {
    var fin = f.mv && f.mv.final;
    f.mv = null; f.mk = ''; f.warn = false; f.st = 'stag'; f.stT = 0; f.stun = fin ? 80 : 50; f.vx = -f.face * 1.4; f.rushLeft = 0;
    Z.shake = fin ? 9 : 6; R.snd('crash'); R.snd('taiko'); sparks(f.x + f.face * 14, f.y - 40, '#ffffff', 10); punch(0.08);
    fx('ring', f.x + f.face * 14, f.y - 40, { T: 22, c: '#ffffff', r: 32 }); dust(f.x + f.face * 10, 8, -f.face, true); pop('WALL CRASH', f.x, f.y - f.h - 20, '#ffffff', fin);
    if (Z.bi >= 2) once('wall');
  }
  function shock(f, dir) { Z.proj.push({ k: 'shock', x: f.x + dir * 20, y: GY, vx: dir * 3.4, vy: 0, w: 14, h: 20, dmg: 28, life: 150, side: f.side, unb: true }); }
  function spawnVial(f, n) {
    var o = hero();
    for (var i = 0; i < n; i++) {
      var tx = clamp(o.x + (i - (n - 1) / 2) * 56, AX0 + 10, AX1 - 10), T = 42 + i * 4, vx = (tx - f.x) / T, vy = -0.5 * GRAV * T;
      Z.proj.push({ k: 'vial', x: f.x + f.face * 14, y: f.y - 56, vx: vx, vy: vy, w: 8, h: 8, dmg: 14, life: 200, side: 'e', unb: true, spin: rng() * 6 });
    }
  }
  // 兵長の「地走り」: 地面を走る斬撃（ガードできる・跳んでもかわせる）
  function spawnWave(f) { Z.proj.push({ k: 'wave', x: f.x + f.face * 24, y: GY, vx: f.face * 3.6, vy: 0, w: 16, h: 22, dmg: f.mv.dmg, life: 160, side: f.side, col: f.T.col }); R.snd('hit_heavy'); dust(f.x + f.face * 20, 4, f.face); }
  // 野間舌卿の「点火試験」: 床を 6 つに分けて、その半分（一つおき。いまいる区画は必ず入る）を光らせ、少しして炎の柱
  function startFire(f) {
    var p = hero(), n = 6, zw = (AX1 - AX0) / n, pz = clamp(Math.floor((p.x - AX0) / zw), 0, n - 1), par = pz % 2, zones = [];
    for (var i = 0; i < n; i++) if (i % 2 === par) zones.push(i);
    Z.fire = { t: 0, warn: 56, burn: 44, zones: zones, zw: zw, hit: false }; Z.fireN++;
    R.snd('siren'); once('fire', true);
  }
  function fireZoneAt(x) { var F = Z.fire; return F ? F.zones.indexOf(clamp(Math.floor((x - AX0) / F.zw), 0, 5)) >= 0 : false; }
  function updFire() {
    var F = Z.fire; if (!F) return; F.t++;
    if (F.t === F.warn) { R.snd('fire'); R.snd('explosion'); Z.shake = Math.max(Z.shake, 7); punch(0.04); }
    if (F.t >= F.warn && F.t < F.warn + F.burn) {
      var p = hero(), e = Z.e;
      if (!F.hit && !p.ko && !p.out && p.inv <= 0 && fireZoneAt(p.x)) {
        F.hit = true; tryHit({ side: 'e', x: p.x - p.face * 4, face: p.face, atkMul: e.atkMul, T: e.T }, p, { dmg: 44, hs: 20, bs: 12, kb: 1.2, unb: true, lift: -5.2, kd: true });
      }
    }
    if (F.t >= F.warn + F.burn) Z.fire = null;
  }
  function updProj() {
    var p = hero(), e = Z.e;
    Z.proj.forEach(function (q) {
      q.life--;
      if (q.k === 'vial') { q.vy += GRAV; q.x += q.vx; q.y += q.vy; q.spin += 0.3; if (q.y >= GY - 4) { q.life = 0; Z.mists.push({ x: q.x, w: 50, t: 0, T: 160, tick: 0 }); R.snd('splash'); sparks(q.x, GY - 6, '#ff8ac8', 6); return; } }
      else { q.x += q.vx; q.y += q.vy; }
      if (q.x < AX0 - 30 || q.x > AX1 + 30) { q.life = 0; return; }
      var box = { x: q.x - q.w / 2, y: q.y - q.h, w: q.w, h: q.h };
      if (q.side === 'e' && !p.ko && !p.out && p.inv <= 0 && ovl(box, hurtBox(p))) {
        q.life = 0; tryHit({ side: 'e', x: q.x, face: sgn(q.vx), atkMul: e.atkMul, T: e.T }, p, { dmg: q.dmg, hs: 18, bs: 10, kb: 2.2, unb: q.unb, lift: q.k === 'shock' ? -3.4 : 0, kd: q.k === 'shock' });
      }
      if (q.side === 'p' && q.k === 'manta' && !q.hit && !e.ko && ovl(box, hurtBox(e))) {
        q.hit = true; tryHit({ side: 'p', key: 'saki', x: q.x - q.vx * 4, face: sgn(q.vx) }, e, { dmg: 36, hs: 20, bs: 12, kb: 1.6, lift: -5.4, kd: true, gain: 8 }, true);
      }
    });
    Z.proj = Z.proj.filter(function (q) { return q.life > 0; });
    Z.mists.forEach(function (m) {
      m.t++;
      if (!p.ko && !p.out && !p.air && p.inv <= 0 && Math.abs(p.x - m.x) < m.w / 2 + 6 && m.t % 24 === 12) {
        var d = Math.round(7 * e.atkMul * R.Ease.k()); p.hp = Math.max(1, p.hp - d); Z.hurt += d; p.flash = 6; pop(d, p.x, p.y - p.h - 4, '#ff9ad0'); R.snd('drain');      // 霧だけでは倒れない（体力 1 まで）
      }
    });
    Z.mists = Z.mists.filter(function (m) { return m.t < m.T; });
  }

  // 技の進み（攻め手 f、相手 o）
  function stepMove(f, o) {
    var m = f.mv; if (!m) return;
    f.mvT++;
    var t = f.mvT, ph = phase(f);
    if (m.inv && t >= m.inv[0] && t <= m.inv[1]) f.inv = Math.max(f.inv, 1);
    if (m.mvx && (ph === 's' || ph === 'a')) { f.vx = f.face * m.mvx * (ph === 's' ? 0.5 : 1); }
    else if (!f.air && !m.rush) f.vx *= 0.7;
    if (m.rush) {      // 肩突進: 当たっている間、まっすぐ走る（相手を通りすぎたら止まる）
      if (ph === 'a') { f.vx = f.face * m.rush; if (t > m.st + m.act - 2) { f.mvT = m.st + m.act; f.vx = 0; } }
      else if (f.bounce > 0) { f.bounce--; f.vx = -f.face * 2.4; }      // 出力解放: ガードされて、はね返る
      else f.vx = 0;
    }
    if (m.leap && t === m.st) {      // 跳びかかり: 相手の位置へ
      var dx = clamp(o.x - f.x, -220, 220); f.air = true; f.vy = -6.8; f.vx = dx / 40; f.face = sgn(dx);
    }
    if (m.vial && t === m.st) spawnVial(f, m.vial);
    if (m.wave && t === m.st) spawnWave(f);
    if (m.ignite && t === m.st) startFire(f);
    if (m.throw && ph === 'a' && !f.hitDone.th) { f.hitDone.th = 1; if (throwHit(f, o, m)) f.thrown = true; }
    if (m.grab && ph === 'a' && !f.hitDone.th) { f.hitDone.th = 1; grabHit(f, o, m); }
    if (ph === 'a' && m.box && !m.throw && !m.leap) {
      var n = m.hits ? Math.min(m.hits - 1, Math.floor((t - m.st) / (m.every || 8))) : 0;
      if (!f.hitDone[n] && ovl(atkBox(f, m.box), hurtBox(o))) {
        f.hitDone[n] = 1; var got = tryHit(f, o, m, !m.hits || n === m.hits - 1);
        if (m.rush) {
          if (m.final && got && Z.lastRes === 'just') { endMove(f); f.st = 'stag'; f.stT = 0; f.stun = 64; f.rushLeft = 0; f.vx = -f.face * 1.6; pop('BREAK!', f.x, f.y - f.h - 24, '#bff6ff', true); }      // JUST ガードで止まる
          else if (m.final && got && Z.lastRes === 'block' && f.rushLeft > 0) { f.rushLeft--; f.mvT = m.st - 12; f.hitDone = {}; f.bounce = 10; }      // ガードされたら、はね返って、もう一度
          else { f.mvT = m.st + m.act; f.vx = 0; }
        }
      }
    }
    if (m.chain && ph !== 's' && t >= m.st + 1) f.chainOk = true;
    if (t >= m.st + m.act + m.rec || (m.leap && !f.air && t >= m.st + 2 && ph === 'r' && t >= m.st + m.act + m.rec)) endMove(f);
    if (m.leap && f.air === false && ph === 'a' && t > m.st + 2) { f.mvT = m.st + m.act; }
  }

  // ================================================================ 二人の操作
  function okHit() { return I.hit.attack || I.hit.jump || (I.hit.ok && !Z.tapNoOk); }
  function upHeld() { return I.down.up || (I.usePad && I.down.potion); }
  function downHeld() { return I.down.down || (I.usePad && I.down.crystal); }
  function playerStep() {
    var p = hero(), e = Z.e, toward = sgn(e.x - p.x);
    var fwd = (I.down.right && toward > 0) || (I.down.left && toward < 0), back = (I.down.left && toward > 0) || (I.down.right && toward < 0);
    if (back && !Z.backHeld) Z.backT = Z.t;
    Z.backHeld = back;
    // 先行入力（8 コマ）
    if (I.hit.attack) Z.buf = { k: 'L', t: Z.t };
    if (I.hit.special) Z.buf = { k: downHeld() ? 'SP' : upHeld() ? 'UP' : fwd && Math.abs(e.x - p.x) <= MV[p.key].TH.range + 4 && grounded(e) ? 'TH' : 'H', t: Z.t };
    if (Z.buf && Z.t - Z.buf.t > 8) Z.buf = null;
    if (p.ko || p.out) return;
    // 交代・援護・交錯（動ける間）
    if (I.hit.cross) tryCross();
    if (I.hit.switch) trySwitch(false);
    if (I.hit.shot) tryAssist();
    if (!p) return;
    // つなぎ（弱 → 弱 → 弱、弱・強のあとに必殺技）
    if (p.mv && p.chainOk && Z.buf && phase(p) !== 's') {
      var nk = Z.buf.k === 'L' ? p.mv.chain : (Z.buf.k === 'SP' && Z.meter >= 100) ? 'SP' : null;
      if (nk && hitLanded(p)) { Z.buf = null; doMove(p, nk); return; }
    }
    if (!free(p) && !(p.st === 'land' && p.stT > 3)) return;
    if (p.st === 'land') { p.st = 'idle'; }
    if (p.air) {
      if (Z.buf && (Z.buf.k === 'L' || Z.buf.k === 'H') && !p.airUsed) { p.airUsed = true; var ak = Z.buf.k === 'L' ? 'AL' : 'AH'; Z.buf = null; doMove(p, ak); }
      return;
    }
    p.airUsed = false;
    p.face = toward;
    if (Z.buf) {
      var k = Z.buf.k; Z.buf = null;
      if (k === 'SP' && Z.meter < 100) k = 'H';
      if (k === 'L') k = 'L1';
      doMove(p, k); return;
    }
    if (I.hit.jump) { p.air = true; p.vy = HB[p.key].jump; p.vx = fwd ? HB[p.key].jx * toward : back ? -HB[p.key].jx * toward : 0; p.st = 'jump'; p.stT = 0; R.snd('jump'); return; }
    if (I.hit.dash) {
      if (back) { p.st = 'back'; p.stT = 0; p.vx = -toward * 4.2; p.inv = 10; R.snd('dash'); }
      else { p.st = 'fwd'; p.stT = 0; p.vx = toward * 4.6; R.snd('dash'); }
      return;
    }
    if (p.st === 'back' || p.st === 'fwd') return;
    if (back) { if (p.st !== 'guard') { p.st = 'guard'; p.stT = 0; } p.vx = 0; return; }
    if (fwd) { p.st = 'walk'; p.vx = toward * HB[p.key].walk; p.walkDir = 1; }
    else if (I.down.left || I.down.right) { p.st = 'walk'; p.vx = (I.down.left ? -1 : 1) * HB[p.key].walk * 0.8; p.walkDir = -1; }
    else { if (p.st !== 'idle') { p.st = 'idle'; p.stT = 0; } p.vx = 0; }
  }
  function hitLanded(p) { for (var k in p.hitDone) if (k !== 'th') return true; return false; }
  function doMove(p, k) {
    var m = MV[p.key][k]; if (!m) return;
    if (m.cost) {      // 必殺技: 画面を暗くして、顔の帯のカットイン（そのあいだ止まる）
      if (Z.meter < m.cost) return; Z.meter -= m.cost; Z.sps++; fx('flashSp', p.x, p.y - 40, { T: 26, c: HB[p.key].col });
      Z.cut = { k: 'sp', who: p.key, name: m.name, t: 0, T: 34 }; R.snd(p.key === 'kurenai' ? 'special_red' : 'special_blue');
    }
    startMove(p, k, m);
  }
  function trySwitch(auto) {
    var p = hero(), q = partner();
    if (q.ko) { if (!auto) R.snd('deny'); return; }
    if (!auto && (Z.swCd > 0 || !free(p) || p.air)) { if (!auto && Z.swCd > 0) R.snd('deny'); return; }
    // いまの子はうしろへ跳んで下がる。入ってくる子は、うしろから斬りこむ
    var toward = sgn(Z.e.x - p.x);
    p.out = true; p.mv = null; p.mk = ''; p.st = 'idle'; p.air = false; p.y = GY; p.vx = 0;
    if (!p.ko) fx('leave', p.x, p.y, { T: 30, who: p.key, face: p.face });      // うしろへ跳んで、画面の外へ
    Z.act = q.key; q.out = false; q.ko = false; q.st = 'idle'; q.air = false; q.y = GY; q.vy = 0; q.stun = 0;
    q.x = clamp(p.x - toward * 30, AX0 + 4, AX1 - 4); q.face = toward; q.inv = auto ? 60 : 16;
    Z.swCd = 300; R.snd('switch');
    var V = view(), edge = toward > 0 ? V.left - 20 : V.left + 480 / V.z + 20;      // 入ってくる子は、画面のはしから光のすじで飛びこむ
    fx('enter', q.x, q.y, { T: 20, c: HB[q.key].col, from: edge, who: q.key, face: toward });
    if (auto) { q.st = 'idle'; }
    else { startMove(q, 'SW', MV[q.key].SW); say(q.key === 'aoi' ? 'swap' : 'swapK', false, 90); }
  }
  function tryAssist() {
    var p = hero(), who = null;
    var rs = Z.asCd.saki <= 0, rh = Z.asCd.hinata <= 0;
    if (rs && rh) who = Z.asNext; else if (rs) who = 'saki'; else if (rh) who = 'hinata';
    if (!who || Z.e.ko) { R.snd('deny'); once('asNo'); return; }
    Z.asNext = who === 'saki' ? 'hinata' : 'saki';
    if (who === 'saki') {
      Z.asCd.saki = 900; var dir = sgn(Z.e.x - p.x), V = view(), sx = dir > 0 ? Math.min(p.x - 90, V.left - 50) : Math.max(p.x + 90, V.left + 480 / V.z + 50);      // マンタは画面の外から
      Z.proj.push({ k: 'manta', x: sx, y: GY - 18, vx: dir * 6.6, vy: 0, w: 46, h: 30, life: 150, side: 'p' });
      R.snd('whoosh'); say('manta', false, 90);
    } else {
      Z.asCd.hinata = 1200; Z.eye = 480;
      var heal = Math.round(p.max * 0.12); p.hp = Math.min(p.max, p.hp + heal); p.rec = Math.max(0, p.rec - heal); pop('+' + heal, p.x, p.y - p.h - 8, '#9affc8', true);
      addMeter(40); R.snd('hoshi_kazasu'); fx('eye', p.x, p.y - 40, { T: 40 }); say('eye', false, 100);
      var V2 = view(), hd = sgn(Z.e.x - p.x); fx('hina', p.x - hd * 34, GY, { T: 70, face: hd, from: hd > 0 ? V2.left - 24 : V2.left + 480 / V2.z + 24 });      // ひなたが画面のはしから跳んできて、星砂をかざして、もどる
    }
  }
  function tryCross() {
    var p = hero(), q = partner(), e = Z.e;
    if (Z.meter < 300 || q.ko || !free(p) || p.air || e.ko) { if (Z.meter < 300) R.snd('deny'); return; }
    if (Math.abs(e.x - p.x) > 230 || e.inv > 0 || e.st === 'down' || e.st === 'getup') { R.snd('deny'); return; }
    Z.meter = 0; Z.crosses++;
    Z.cut = { k: 'cross', t: 0, T: 66, sup: { t: 0, T: 120, n: 0, x0: p.x, face: sgn(e.x - p.x) } };      // 二人の顔の帯のカットイン →「紅蒼交錯」
    e.mv = null; e.mk = ''; e.warn = false; e.st = 'hit'; e.stun = 999; e.vx = 0; e.air = false; e.y = GY;
    Z.flash = 0.6; R.snd('crystal'); say('cross', true, 110);
  }
  function stepSuper() {
    var S = Z.sup, e = Z.e, p = hero(), q = partner();
    S.t++;
    if (S.t === 20 || (S.t > 20 && S.t < 100 && (S.t - 20) % 10 === 0)) {
      S.n++; var dmg = Math.round(CROSS_DMG / 8 * lvMul());
      e.hp = Math.max(e.ko ? 0 : 1, e.hp - dmg); e.flash = 6; Z.hits++; Z.combo++; Z.maxCombo = Math.max(Z.maxCombo, Z.combo);
      pop(dmg, e.x + (rng() - 0.5) * 20, e.y - e.h - 6, S.n % 2 ? '#ff4fb0' : '#37e6ff');
      sparks(e.x, e.y - 40, S.n % 2 ? '#ff4fb0' : '#37e6ff', 10, 1.4); hitFx(e.x + (rng() - 0.5) * 16, e.y - 44 + (rng() - 0.5) * 20, S.n % 2 ? '#ff4fb0' : '#37e6ff', 40, S.n % 2 ? 1 : -1, false);
      R.snd(S.n % 2 ? 'slash_red3' : 'slash_blue4'); Z.shake = 4; e.lastHitT = Z.t;
    }
    if (S.t >= S.T) {      // しめ: 大きな輪と光、長めのゆれ
      Z.sup = null; Z.flash = 0.75; R.snd('finish'); R.snd('explosion'); Z.shake = 10; punch(0.12);
      fx('ring', e.x, e.y - 44, { T: 30, c: '#ffffff', r: 60 }); fx('burst', e.x, e.y - 44, { T: 22, c: '#ffffff', s: 2.6, dir: S.face }); pop('紅蒼交錯', e.x, e.y - e.h - 40, '#ffe46a', true);
      p.x = S.x0; p.st = 'idle'; p.mv = null;
      e.stun = 0;
      if (e.hp <= 1) { e.hp = 0; koFighter(e, p, S.face); } else knock(e, S.face * 3.2, -5.2, true);
    }
  }

  // ================================================================ 相手の考え（私の解釈）
  function enemyStep() {
    var e = Z.e, p = hero(); if (e.ko) return;
    if (e.gT > 0) e.gT--;
    if (e.stag > 0) { e.stag--; if (free(e)) { e.st = 'stag'; e.stun = Math.max(e.stun || 0, e.stag); } }
    // 殴られ続けたら、かためる（野間舌卿と兵。投げで崩す）
    e.gHits = e.gHits.filter(function (t) { return Z.t - t < 120; });
    if (!free(e)) return;
    var dx = p.x - e.x, ad = Math.abs(dx), T = e.T;
    e.face = p.out || p.ko ? e.face : sgn(dx);
    if (e.laughNext) { e.laughNext = false; e.st = 'laugh'; e.stT = 0; e.laughT = 64; e.vx = 0; R.snd('roar'); return; }
    // 出力解放（体力が 3 分の 1〈2 本めは 4 割〉を切ったら、1 回だけ）: カットインのあと 3 連続の突進
    if (T.moves.final && !e.finalUsed && e.hp < e.max * (T.rage ? 0.4 : 0.33) && !p.ko && !p.out && grounded(e)) {
      e.finalUsed = true; e.vx = 0; e.st = 'idle'; e.face = sgn(dx); Z.cut = { k: 'noma', t: 0, T: 64 }; R.snd('roar'); Z.flash = 0.35; return;
    }
    if (e.gHits.length >= 4 && rng() < 0.6) { e.gHits = []; e.st = 'guard'; e.stT = 0; e.gT = 80; e.guardLong = true; if (Z.bi >= 1) once('guardE'); return; }
    if (e.st === 'guard' && e.gT > 0) { e.vx = 0; return; }
    if (e.st === 'guard') { e.st = 'idle'; e.guardLong = false; }
    // 守る: 二人の技が見えたら（出だしのうちに）
    var pm = p.mv, threat = pm && !p.out && phase(p) !== 'r' && ad < 120 + (pm.mvx ? 60 : 0);
    var manta = Z.proj.some(function (q) { return q.k === 'manta' && Math.abs(q.x - e.x) < 120 && sgn(q.vx) === sgn(e.x - q.x); });
    var rk = threat ? 'p' + p.mvStart : 'm';
    if ((threat || manta) && e.reacted !== rk) {      // 二人の技 1 つごとに、1 回だけ読む
      e.seenAtk = (e.seenAtk || []).filter(function (t0) { return Z.t - t0 < 120; }); e.seenAtk.push(Z.t);      // 2 秒のうちに何回 手を出されたか（連打ほど読まれる）
      e.reacted = rk; e.reactAt = Z.t + (manta || (pm && (pm.mvx || pm.air)) ? T.react : 1);
      e.willGuard = rng() < Math.min(0.85, T.guard + 0.1 * (e.seenAtk.length - 1)) * (pm && pm.throw ? 0 : 1) * (Z.retryEase || 1);
    }
    if (!threat && !manta) e.reacted = false;
    if (e.willGuard && Z.t >= e.reactAt && (threat || manta)) { e.st = 'guard'; e.stT = 0; e.gT = 22; e.willGuard = false; e.vx = 0; e.punish = true; return; }
    if (e.punish && p.mv && phase(p) === 'r' && ad < 60) e.cd = 0;      // ガードしたあと、二人の戻りに反撃
    if (e.cd > 0) {
      e.cd--;
      // 間合いをとる
      var want = T.boss ? 70 : 60;
      if (ad > want + 30) { e.st = 'walk'; e.vx = sgn(dx) * T.walk; }
      else if (ad < 34 && rng() < 0.04) { e.st = 'walk'; e.vx = -sgn(dx) * T.walk * 0.8; }
      else if (e.st === 'walk' && rng() < 0.05) { e.st = 'idle'; e.vx = 0; }
      return;
    }
    // 技を選ぶ
    var list = [], tot = 0, k, m;
    var pGuard = p.st === 'guard' || p.st === 'block' || Z.t - Z.pGuardT < 45;      // 二人が守りがちなら、つかみを多めに
    for (k in T.moves) {
      m = T.moves[k]; if (m.only) continue;
      if (ad >= m.d[0] && ad <= m.d[1]) {
        if (k === 'smash' && e.last === 'smash') continue;
        if (k === 'ignite' && (Z.fire || e.last === 'ignite')) continue;
        var w = m.grab && pGuard ? m.w * 4 : m.w; list.push([k, w]); tot += w;
      }
    }
    if (Z.eye > 0 && e.next && T.moves[e.next] && !(e.next === 'ignite' && Z.fire) && ad >= T.moves[e.next].d[0] && ad <= T.moves[e.next].d[1]) list = [[e.next, 1]], tot = 1;
    else if (p.mv && T.moves.jab && ad <= T.moves.jab.d[1] && rng() < 0.55) { list = [['jab', 1]]; tot = 1; }
    else if (e.punish && p.mv && phase(p) === 'r') { var fast = list.filter(function (x) { return x[0] === 'jab' || x[0] === 'combo' || x[0] === 'combo3' || x[0] === 'bash'; }); if (fast.length) { list = fast; tot = 0; fast.forEach(function (x) { tot += x[1]; }); } }
    e.punish = false;
    if (!list.length || rng() > T.aggro + 0.35) {
      e.st = 'walk'; e.vx = sgn(dx) * T.walk; e.cd = 8 + (rng() * 14 | 0); return;
    }
    var r = rng() * tot, pick = list[0][0];
    for (var i = 0; i < list.length; i++) { r -= list[i][1]; if (r <= 0) { pick = list[i][0]; break; } }
    m = T.moves[pick]; e.last = pick;
    startMove(e, pick, m);
    if (m.warn) { if (pick === 'smash') once(T.rage ? 'shock' : 'warn'); else if (pick === 'charge') once('charge'); }
    if (pick === 'vial') once('vial');
    if (m.grab) once('grab');
    if (pick === 'wave') once('waveE');
    e.cd = Math.round((T.boss ? 22 : 34) * (T.rage ? 0.75 : 1) + rng() * (T.boss ? 24 : 30));
    e.next = pickNext(e);
  }
  function pickNext(e) { var ks = Object.keys(e.T.moves).filter(function (k) { return !e.T.moves[k].only; }); return ks[(rng() * ks.length) | 0]; }
  // カットイン（必殺技・紅蒼交錯・野間舌卿の出力解放）のあいだは、止まる
  function stepCut() {
    var c = Z.cut; c.t++;
    if (c.k === 'cross' && c.t === 18) { R.snd('cross'); Z.shake = 5; }
    if (c.k === 'noma' && c.t === 14) { R.snd('taiko'); Z.shake = 6; }
    if (c.t < c.T) return;
    Z.cut = null;
    if (c.k === 'cross') Z.sup = c.sup;
    else if (c.k === 'noma') {
      var e = Z.e; if (e.ko) return;
      e.rushLeft = 2; e.bounce = 0; e.face = sgn(hero().x - e.x); startMove(e, 'final', e.T.moves.final); once('rush', true);
    }
  }

  // ================================================================ 1 コマ
  function stateStep(f, o) {
    f.stT++;
    if (f.inv > 0) f.inv--;
    if (f.flash > 0) f.flash--;
    switch (f.st) {
      case 'hit': case 'block': case 'stag':
        if (--f.stun <= 0) { f.st = 'idle'; f.stT = 0; if (f.side === 'e') { f.stag = 0; } }
        break;
      case 'down': if (f.stT > (f.side === 'e' ? 34 : 40)) { f.st = 'getup'; f.stT = 0; f.inv = 22; } break;
      case 'getup': if (f.stT > 20) { f.st = 'idle'; f.stT = 0; } break;
      case 'land': if (f.stT > 6) { f.st = 'idle'; f.stT = 0; } break;
      case 'back': if (f.stT > 14) { f.st = 'idle'; f.vx = 0; } else f.vx *= 0.88; break;
      case 'fwd': if (f.stT > 12) { f.st = 'idle'; f.vx = 0; } else f.vx *= 0.9; break;
      case 'guard': if (f.side === 'e' && f.gT <= 0 && !f.guardLong) { f.st = 'idle'; } break;
    }
    if (f.mv) stepMove(f, o);
    // 高笑い（技を 2 回当てたあと、ときどき笑ってすきを見せる）
    if (f.side === 'e' && f.st === 'laugh') { if (--f.laughT <= 0) { f.st = 'idle'; f.stT = 0; } }
  }
  function pushApart(a, b) {
    if (a.out || b.out || a.ko || b.ko) return;
    if (a.air || b.air) return;
    if (a.mv && a.mv.pass && phase(a) === 'a') return;
    var dx = b.x - a.x, min = (a.w + b.w) / 2 - 2;
    if (Math.abs(dx) < min) { var push = (min - Math.abs(dx)) / 2, s = dx >= 0 ? 1 : -1; a.x -= push * s; b.x += push * s; }
  }
  function step() {
    Z.t++; Z.stT++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.msg && --Z.msg.t <= 0) Z.msg = null;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.85;
    updFx();
    switch (Z.st) {
      case 'vs':      // 「VS」の画面（ENTER・弱で飛ばせる）
        if (Z.stT === 14) { R.snd('taiko'); Z.shake = 6; }
        if (Z.stT >= Z.vsT || (Z.stT > 20 && (I.hit.ok || I.hit.attack))) startIntro();
        break;
      case 'intro':
        if (Z.stT === 56) { banner('勝負！', 'FIGHT', '#ffe04a', 60); R.snd('select'); R.snd('taiko'); }
        if (Z.stT > 74) { Z.st = 'fight'; Z.stT = 0; if (Z.e.st === 'roar') Z.e.st = 'idle'; if (Z.bi === 0) say('tut1', true, 200); }
        idleFighters(); break;
      case 'fight': fightStep(); break;
      case 'ko':
        if (Z.stop > 0) { Z.stop--; Z.stT--; break; }      // とどめの一撃: いったん止まる
        if (Z.slow > 0) Z.slow--; if (Z.t % (Z.slow > 0 ? 3 : 1) === 0) slowStep();
        if (Z.stT > 150) { Z.st = 'win'; Z.stT = 0; hero().st = 'win'; hero().stT = 0; Z.focus = { x: hero().x, z: 1.5, t: 120 }; if (!BT[Z.bi].boss) say('win', true, 100); }
        break;
      case 'win': slowStep(); if (Z.stT > 110) afterWin(); break;
      case 'over': if (Z.slow > 0) Z.slow--; if (Z.t % (Z.slow > 0 ? 3 : 1) === 0) slowStep(); if (Z.stT > 140) { Z.st = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } break;
      case 'late': slowStep(); if (Z.stT > 170) { Z.st = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } break;
      case 'judge': slowStep(); if (Z.stT > 120) { if (Z.judge === 'p') { Z.st = 'win'; Z.stT = 0; hero().st = 'win'; } else { Z.st = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } } break;
    }
    if (Z) camStep();
  }
  function idleFighters() { var p = hero(), e = Z.e; [p, e].forEach(function (f) { f.stT++; physics(f); }); p.face = sgn(e.x - p.x); e.face = -p.face; }
  function slowStep() { var p = hero(), e = Z.e; [p, e].forEach(function (f) { stateStep(f, f === p ? e : p); physics(f); }); }
  function fightStep() {
    var p = hero(), e = Z.e;
    if (Z.cut) { stepCut(); return; }
    if (Z.sup) { stepSuper(); return; }
    if (Z.stop > 0) { Z.stop--; return; }
    if (Z.swCd > 0) Z.swCd--;
    if (Z.asCd.saki > 0) Z.asCd.saki--; if (Z.asCd.hinata > 0) Z.asCd.hinata--;
    if (Z.eye > 0) Z.eye--;
    if (Z.comboT++ > 0 && !(e.st === 'hit' || e.st === 'air' || e.st === 'kofly' || e.st === 'stag')) Z.combo = 0;
    // 休んでいる方は、赤い所まで少しずつ戻る
    var q = partner(); if (!q.ko && q.out && q.rec > 0) { var hh = Math.min(q.rec, 0.22); q.hp = Math.min(q.max, q.hp + hh); q.rec -= hh; }
    if (Z.autoSw > 0 && --Z.autoSw === 0) trySwitch(true);
    playerStep();
    p = hero();
    enemyStep();
    stateStep(p, e); stateStep(e, p);
    physics(p); physics(e);
    pushApart(p, e);
    updProj(); updFire();
    if (p.st === 'idle' || p.st === 'walk' || p.st === 'guard') p.face = sgn(e.x - p.x);
    // のこり時間
    if (Z.st === 'fight') {
      Z.time--;
      var b = BT[Z.bi];
      if (b.count) { if (Z.time === 60 * 60) once('count', true); if (Z.time === 30 * 60) { say('count30', true, 120); R.snd('siren'); } }
      if (Z.time <= 0) {
        Z.time = 0;
        if (b.count) { Z.st = 'late'; Z.stT = 0; banner('打ち上げを、許してしまった……', 'TIME UP', '#ff9ab0', 160); R.snd('rumble'); Z.shake = 8; }
        else { var pr = (hero().hp + (partner().ko ? 0 : partner().hp)) / (hero().max + partner().max), er = Z.e.hp / Z.e.max; Z.judge = pr >= er ? 'p' : 'e'; Z.st = 'judge'; Z.stT = 0; banner('時間切れ', Z.judge === 'p' ? '判定で、勝ち！' : '判定で、負け……', Z.judge === 'p' ? '#ffe04a' : '#ff9ab0', 120); }
      }
      if (p.hp < p.max * 0.3 && !partner().ko) once('low');
    }
    if (Z.bi === 0 && Z.st === 'fight' && Z.stT === 420) say('tut2', true, 180);
    if (Z.bi === 0 && Z.st === 'fight' && Z.stT === 900) say('tut3', true, 180);
    if (Z.bi === 1 && Z.st === 'fight' && Z.stT === 300 && Z.meter >= 100) say('sp', true, 160);
    if (Z.e.st === 'laugh' && Z.bi >= 2) once('laugh');
  }
  function updFx() {
    Z.fx.forEach(function (q) { q.t++; if (q.vx !== undefined) { q.x += q.vx; q.y += q.vy; if (q.k === 'dust') { q.vx *= 0.92; q.vy *= 0.92; } else q.vy += 0.12; } });
    Z.fx = Z.fx.filter(function (q) { return q.t < q.T; });
    Z.pops.forEach(function (q) { q.t--; }); Z.pops = Z.pops.filter(function (q) { return q.t > 0; });
  }

  // ================================================================ 会話の場面
  function talkScene() {
    var tk = G.talk, key = tk && tk.key; Z.sceneT++;
    if (!tk || !tk.lines) return;
    for (var i = 0; i <= tk.i && i < tk.lines.length; i++) { var ev = tk.lines[i].ev; if (ev && !Z.sev[ev]) { Z.sev[ev] = Z.sceneT; evSound(ev); } }
    if (Z.sev.launch) { var L = Z.sceneT - Z.sev.launch; if (L >= 0 && L < 110) Z.shake = Math.max(Z.shake, 1 + 4 * (1 - L / 110)); if (L === 1) R.snd('explosion'); }      // 打ち上げ: 地面がゆれる
    if (key) Z.scene = key;
  }
  function evSound(ev) {
    var S = { patrol: 'siren', noma: 'gust', roar: 'roar', count: 'lock', launch: 'rumble', chase: 'whoosh', moon: 'hoshi_rin3', petals: 'hoshi_rin2', kpoem: 'hoshi_rin1', exit: 'gust', kneel: 'land' }[ev];
    if (S) R.snd(S);
  }

  // ================================================================ 入口
  function live() { return !!Z && G.state === 'shoot' && !!G.S && G.S.shooter === 'uchinoura'; }
  function fighting() { return Z && (Z.st === 'vs' || Z.st === 'intro' || Z.st === 'fight' || Z.st === 'ko' || Z.st === 'win' || Z.st === 'judge'); }
  R.Uchinoura = {
    pad: 'fight',      // タッチ: 十字（▲ つき）・弱・強・跳ぶ・ステップ・援護・交代・交錯（template.html の #touch.fight。90_main.js の tkd 17）
    ckText: 'ENTER で、この勝負のはじめから',
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'uchinoura'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; snapMeter = 100; }
      var keep = Z && fromCk ? { maxCombo: Z.maxCombo, hits: Z.hits, justN: Z.justN, throws: Z.throws, sps: Z.sps, crosses: Z.crosses, hurt: Z.hurt, kos: Z.kos, said: Z.said, act: Z.act, lossBi: ckpt, loss: (Z.lossBi === ckpt ? Z.loss || 0 : 0) + 1 } : null;      // やり直しても、評価の数は残す
      Z = newZ();
      if (keep) for (var q in keep) Z[q] = keep[q];
      Z.meter = fromCk ? Math.max(100, snapMeter) : 100;
      Z.bi = fromCk ? ckpt : 0; Z.bg = BT[Z.bi].bg;
      G.state = 'shoot'; G.stateT = 0;
      if (R.UchinouraDraw && R.UchinouraDraw.setup) R.UchinouraDraw.setup();
      ['kurenai', 'aoi'].forEach(function (k) { Z.heroes[k] = mkHero(k); });
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.st = 'talk'; Z.scene = talkKey; R.bgm('uchinoura_f'); R.beginTalk(talkKey, { mid: true, onEnd: function () { beginBout(0); } }); }
      else beginBout(Z.bi);
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && fighting()) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok && !Z.tapNoOk) { Z.paused = false; R.snd('select'); return; }
      if (Z.paused) { Z.tapNoOk = false; return; }
      step();
      if (Z && (Z.st === 'fight' || Z.st === 'intro')) { G.time++; if (G.stg) G.stg.time++; }
      if (Z) Z.tapNoOk = false;
    },
    idle: function () { if (!Z) return; Z.idleT++; talkScene(); updFx(); if (Z.shake > 0) Z.shake *= 0.88; camStep(); },
    draw: function (F, SCALE) { if (Z && R.UchinouraDraw) R.UchinouraDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.UchinouraDraw) R.UchinouraDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, mc = Z ? Z.maxCombo : 0, jn = Z ? Z.justN + Z.throws : 0, hurt = Z ? Math.round(Z.hurt) : 9999;
      var tp = sec <= 200 ? 3 : sec <= 260 ? 2 : sec <= 360 ? 1 : 0, cp = mc >= 9 ? 3 : mc >= 6 ? 2 : mc >= 4 ? 1 : 0, jp = jn >= 14 ? 3 : jn >= 8 ? 2 : jn >= 4 ? 1 : 0;
      var hp = Math.max(0, (hurt <= 800 ? 3 : hurt <= 1300 ? 2 : hurt <= 2000 ? 1 : 0) - retry);
      var total = tp + cp + jp + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['最大コンボ', mc + ' HIT', cp], ['JUST ガード・投げ', (Z ? Z.justN : 0) + ' ・ ' + (Z ? Z.throws : 0), jp], ['受けたダメージ', hurt + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () {
      if (!Z) return null;
      var p = hero(), e = Z.e;
      return { t: Z.t, st: Z.st, bi: Z.bi, ckpt: ckpt, scene: Z.scene, act: Z.act, time: Math.ceil(Z.time / 60), meter: Z.meter, combo: Z.combo, maxCombo: Z.maxCombo, justN: Z.justN, throws: Z.throws, hurt: Math.round(Z.hurt), kos: Z.kos,
        heroes: ['kurenai', 'aoi'].map(function (k) { var h = Z.heroes[k]; return h ? k + ':' + Math.round(h.hp) + '/' + h.max + (h.ko ? '×' : '') + (h.out ? '(休)' : '') : k; }),
        p: p ? { x: Math.round(p.x), st: p.st, mk: p.mk } : null, e: e ? { key: e.key, x: Math.round(e.x), hp: e.hp, max: e.max, st: e.st, mk: e.mk, ph: phase(e) } : null, speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', paused: Z.paused };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, hurt: function (n) { var d = Z && hero(); if (!d || !Z.e || d.ko) return; d.inv = 0; d.st = 'idle'; d.air = false; d.jug = 0; d.mv = null; tryHit(Z.e, d, { dmg: n, kb: 1 }, true); }, win: function () { if (!Z || !Z.e) return; Z.e.hp = 1; koFighter(Z.e, hero(), 1); }, bout: function (i) { if (!Z) return; ckpt = i; beginBout(i); } },
    core: { z: function () { return Z; }, MV: MV, ET: ET, BT: BT, HB: HB, SAY: SAY, GY: GY, AX0: AX0, AX1: AX1, JW: JW, phase: phase, free: free, hero: hero, partner: partner, atkBox: atkBox, hurtBox: hurtBox, grounded: grounded, view: view, fireZoneAt: fireZoneAt }
  };

  // ステージの登録（STAGES[27]）。第5章のマップの 5 つめのマス（62_map.js の CH[4].stages[4]）
  R.STAGES.push({
    id: 'uchinoura', ch: 5, shooter: 'uchinoura', title: '第5話　内之浦　打ち上げの丘', sub: 'STAGE 5  -  UCHINOURA : DUEL BEFORE THE LAUNCH', bgm: 'uchinoura', len: 480,
    talk: 'uchinoura', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
