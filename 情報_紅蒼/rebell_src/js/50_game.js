// ゲーム本体: プレイヤー操作・戦闘・敵 AI・ボス・アイテム・進行
(function () {
  'use strict';
  var R = window.REBELL, GY = R.GY, clamp = R.clamp, lerp = R.lerp, rand = R.rand, PI = Math.PI;
  var G = R.game = {
    state: 'title', t: 0, stageIdx: 0, S: null, cam: { x: 0, shake: 0 }, pl: null,
    enemies: [], shots: [], pshots: [], items: [], fx: [], parts: [], texts: [], ghosts: [], terminals: [],
    hitstop: 0, combo: 0, comboT: 0, comboPop: 0, maxCombo: 0, boss: null, arena: null, cross: null, cutin: null,
    helpT: 0, card: null, toast: null, flash: 0, slow: 0, fade: 0, fadeDir: 0, time: 0, kills: 0, respawn: null, stateT: 0, rage: false
  };

  // ---- 攻撃の定義 ----
  // 紅 = 大鎌。遅く、広く、重い（振っている間は攻撃を受けてもひるまない）
  // 蒼 = 刀。速く、手数が多い。一発は軽い
  // seq = 表示するコマの並び [[始まるフレーム, スプライトの組, 番号, (空中にいる間だけ使うコマ)], …]
  // box は「向いている側」を正にした相対矩形 [x, y, w, h]（y は足元が 0）。dur・h0・h1・cancel はフレーム数。
  // rise=自分も跳び上がる / slide=滑り込む速さ / air=空中用 / dive=急降下 / walk=移動で打ち切れる時間
  // rehit=この時刻にもう一度当たる（二段） / fin=とどめ級の重い音 / wd=斬撃の太さ / sndAt=風切り音を鳴らす時刻
  //
  // 遠距離攻撃（s = 地上で続けて出せる並び、as = 空中、asd = 空中で↓を押しながら、airShots = 一度の滞空で撃てる回数）
  //   紅 = 鎖鎌（kusari）。鎌を鎖で投げ、当てた敵を手元へ引きずり寄せる。空中では斜め下へ打ち込み、鎖をたぐって自分ごと叩きつける
  //     kusari = { ang: 投げる向き（0 = 水平、正 = 下向き）, len: 届く長さ, out・hold・back: 伸びる・止まる・戻るフレーム数, hy: 手の高さ, pull: 自分を引き寄せる速さ }
  //   蒼 = 飛ぶ斬撃（shot）。軽いが速く、離れたまま 3 発まで続けて撃てる。空中では同じ高さへ、↓を押しながらだと斜め下へ
  //     shot = { at: 撃つフレーム, vx・vy: 飛ぶ速さ, dmg, r: 大きさ, life: 飛ぶフレーム数, pierce: 貫く数, dx・y: 出る位置, big: 大きい刃 }
  //     back = 撃った反動で下がる速さ / hover = 撃つたびに浮く速さ
  var ATK = {
    kurenai: {
      g: [
        { seq: [[0, 'atk', 0], [4, 'atk', 1], [9, 'moon', 0], [11, 'moon', 1], [15, 'moon', 2], [21, 'atk', 3]], dur: 30, h0: 10, h1: 17, dmg: 22, box: [-14, -50, 78, 58], kb: 3.4, lunge: 2.6, fx: [-2.9, 1.3, 48], wd: 1.15, snd: 'slash_red1', cancel: 20, stop: 5, heavy: true },
        { seq: [[0, 'combo', 0], [5, 'combo', 1], [9, 'combo', 2], [17, 'atk', 2], [24, 'atk', 0]], dur: 30, h0: 9, h1: 16, dmg: 24, box: [-10, -60, 74, 64], kb: 3, lunge: 2.4, lift: -4, fx: [1.7, -2.6, 48], wd: 1.15, snd: 'slash_red2', cancel: 20, stop: 5, heavy: true, scrape: true },
        // 3 段目「旋鎌」: 大鎌を振り回して 2 回まわる（前後とも当たる）。ここから叩きつけの締めへつながる
        { seq: [[0, 'senpu', 0], [4, 'senpu', 1], [8, 'senpu', 2], [12, 'senpu', 3], [16, 'senpu', 0], [20, 'atk', 0]], dur: 26, h0: 4, h1: 18, rehits: [11], dmg: 13, box: [-34, -54, 100, 58], kb: 2, lunge: 1.6, fxs: [[4, -2.9, 1.3, 52], [11, 1.7, -2.6, 52]], wd: 1.15, snd: 'slash_red2', cancel: 19, stop: 4, heavy: true },
        { seq: [[0, 'atk', 3], [4, 'leap', 1], [8, 'leap', 2], [18, 'leap', 3, ['airatk', 0]], [32, 'land', 1], [39, 'land', 2]], dur: 46, h0: 21, h1: 28, dmg: 44, box: [-16, -58, 88, 62], kb: 6, lunge: 2.2, hopAt: 8, hop: -4.4, slamAt: 18, fx: [-2.6, 1.2, 58], wd: 1.25, snd: 'slash_red3', sndAt: 14, cancel: 38, stop: 9, heavy: true, fin: true, shock: true, quake: 3 }      // 着地の後、1 段目へ戻って続けられる
      ],
      a: [
        { seq: [[0, 'airatk', 0], [9, 'airatk', 1], [18, 'jump', 3]], air: true, dur: 28, h0: 10, h1: 17, dmg: 20, box: [-14, -52, 78, 62], kb: 2.4, lift: -2.8, fx: [-2.9, 1.3, 48], wd: 1.15, snd: 'slash_red1', cancel: 19, stop: 5, heavy: true },
        { seq: [[0, 'airatk', 1], [8, 'airatk', 2], [19, 'jump', 4]], air: true, dur: 30, h0: 9, h1: 16, dmg: 26, box: [-10, -60, 74, 68], kb: 3.6, lift: -4, fx: [1.7, -2.6, 50], wd: 1.15, snd: 'slash_red2', cancel: 99, stop: 6, heavy: true, fin: true }
      ],
      up: { seq: [[0, 'atk', 1], [6, 'atk', 2], [9, 'combo', 2], [16, 'leap', 2]], dur: 30, h0: 9, h1: 16, dmg: 20, box: [-10, -64, 74, 70], kb: 0.6, lunge: 1.8, lift: -7.4, rise: -6.8, fx: [1.7, -2.7, 50], wd: 1.15, snd: 'slash_red2', cancel: 13, stop: 5, heavy: true, scrape: true },
      dive: { dive: true, dur: 90, h0: 7, h1: 90, dmg: 16, land: 30, rad: 60, box: [-16, -32, 34, 40], kb: 1, snd: 'slash_red1', sndAt: 0, cancel: 99, stop: 2, heavy: true, fin: true },
      dash: { seq: [[0, 'step', 0], [4, 'step', 1], [14, 'atk', 3], [21, 'atk', 0]], dur: 26, h0: 4, h1: 12, dmg: 26, box: [-26, -50, 92, 56], kb: 4.5, slide: 4.8, fx: [-3.1, 1.5, 52], wd: 1.15, snd: 'slash_red1', sndAt: 0, cancel: 17, stop: 6, heavy: true, fin: true },
      swin: { seq: [[0, 'airatk', 2], [4, 'leap', 3, ['airatk', 2]], [16, 'land', 1], [23, 'land', 2]], dur: 29, h0: 4, h1: 11, dmg: 32, box: [-18, -58, 90, 62], kb: 5, lunge: 2.4, drop: true, fx: [-2.6, 1.2, 56], wd: 1.25, snd: 'slash_red1', sndAt: 0, cancel: 17, walk: 19, stop: 7, heavy: true, fin: true, shock: true, quake: 2 },
      // 遠距離「紅鎖」: 大きく振りかぶって鎖鎌を投げる（投げている間はひるまない）。戻るとき、当てた敵を引きずり寄せる
      s: [{ seq: [[0, 'combo', 0], [9, 'atk', 4], [15, 'atk', 3], [36, 'atk', 2], [42, 'atk', 0]], kusari: { ang: 0, len: 122, out: 10, hold: 5, back: 12, hy: -20 }, dur: 47, h0: 9, h1: 36, dmg: 10, kb: 0.6, snd: 'slash_red3', sndAt: 5, cancel: 38, stop: 2, heavy: true }],
      // 空中「流星鎖」: 斜め下へ打ち込み、鎖をたぐって落ちる。着地でまわりを吹き飛ばす
      as: { seq: [[0, 'leap', 2], [7, 'airatk', 1]], kusari: { ang: 0.86, len: 150, out: 8, back: 8, hy: -16, pull: 11.5 }, dur: 110, h0: 7, h1: 110, dmg: 10, land: 34, rad: 64, box: [-16, -34, 36, 42], kb: 1, snd: 'slash_red2', sndAt: 3, cancel: 999, stop: 2, heavy: true, fin: true },
      airShots: 1
    },
    aoi: {
      g: [
        { seq: [[0, 'atk', 1], [2, 'atk', 4], [8, 'atk', 3]], dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -40, 44, 44], kb: 0.9, lunge: 2.6, fx: [-2.2, 0.9, 29], wd: 0.62, snd: 'slash_blue1', cancel: 6, stop: 1 },
        { seq: [[0, 'combo', 0], [2, 'combo', 1], [8, 'combo', 0]], dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -48, 44, 50], kb: 0.9, lunge: 2.6, fx: [1.3, -1.9, 29], wd: 0.62, snd: 'slash_blue2', cancel: 6, stop: 1 },
        { seq: [[0, 'atk', 3], [2, 'combo', 2], [8, 'atk', 3]], dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -42, 48, 46], kb: 0.9, lunge: 3, fx: [-2.4, 1.1, 32], wd: 0.62, snd: 'slash_blue1', cancel: 6, stop: 1 },
        { seq: [[0, 'thrust', 1], [2, 'thrust', 0], [5, 'thrust', 2], [9, 'thrust', 1]], dur: 13, h0: 2, h1: 8, dmg: 6, box: [2, -28, 58, 18], kb: 1.4, lunge: 4.8, thrust: 60, snd: 'slash_blue3', cancel: 8, stop: 1 },
        // 5 段目「連刃」: 刀を目にも止まらぬ速さで 4 回振るう
        { seq: [[0, 'renjin', 0], [3, 'renjin', 1], [6, 'renjin', 2], [9, 'renjin', 3], [12, 'renjin', 2], [15, 'atk', 3]], dur: 18, h0: 1, h1: 14, rehits: [5, 9, 13], dmg: 4, box: [0, -44, 52, 46], kb: 0.6, lunge: 1.2, fxs: [[1, -2.2, 0.9, 29], [5, 1.3, -1.9, 29], [9, -2.4, 1.1, 32], [13, 1.3, -1.9, 30]], wd: 0.62, snd: 'slash_blue1', cancel: 12, stop: 1 },
        { seq: [[0, 'flash', 1], [4, 'combo', 3], [10, 'flash', 1], [12, 'flash', 2], [19, 'atk', 0]], dur: 24, h0: 5, h1: 16, rehit: 12, dmg: 6, box: [-22, -50, 72, 54], kb: 3.6, lunge: 2.6, fxs: [[4, 1.5, -2.4, 31], [11, -2.8, 1.3, 37]], wd: 0.7, snd: 'slash_blue4', cancel: 19, stop: 2, heavyLast: true }      // 締めの後、1 段目へ戻って続けられる
      ],
      a: [
        { seq: [[0, 'airatk', 0], [7, 'jump', 3]], air: true, dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -42, 44, 48], kb: 0.8, lift: -2.2, fx: [-2.2, 1.0, 29], wd: 0.62, snd: 'slash_blue1', cancel: 6, stop: 1 },
        { seq: [[0, 'airatk', 1], [7, 'jump', 3]], air: true, dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -48, 44, 52], kb: 0.8, lift: -2.2, fx: [1.3, -1.9, 29], wd: 0.62, snd: 'slash_blue2', cancel: 6, stop: 1 },
        { seq: [[0, 'airatk', 0], [7, 'jump', 3]], air: true, dur: 12, h0: 2, h1: 6, dmg: 5, box: [-4, -42, 48, 48], kb: 0.8, lift: -2.2, fx: [-2.4, 1.1, 32], wd: 0.62, snd: 'slash_blue1', cancel: 6, stop: 1 },
        { seq: [[0, 'airatk', 1], [5, 'airatk', 2], [11, 'airatk', 1], [12, 'airatk', 2], [18, 'jump', 4]], air: true, dur: 24, h0: 5, h1: 16, rehit: 12, dmg: 6, box: [-22, -50, 72, 58], kb: 3.2, lift: -1, fxs: [[4, 1.5, -2.4, 31], [11, -2.8, 1.3, 37]], wd: 0.7, snd: 'slash_blue4', cancel: 99, stop: 2, heavyLast: true }
      ],
      up: { seq: [[0, 'atk', 1], [2, 'combo', 2], [9, 'jump', 1]], dur: 18, h0: 2, h1: 7, dmg: 5, box: [-4, -54, 44, 58], kb: 0.5, lunge: 1.8, lift: -7, rise: -7, fx: [1.4, -2.3, 32], wd: 0.62, snd: 'slash_blue2', cancel: 6, stop: 1 },
      dive: { dive: true, dur: 90, h0: 4, h1: 90, dmg: 6, land: 8, rad: 38, box: [-12, -28, 26, 34], kb: 1, snd: 'slash_blue3', cancel: 99, stop: 1 },
      dash: { seq: [[0, 'iai', 0], [3, 'iai', 1], [10, 'atk', 3]], dur: 15, h0: 1, h1: 9, dmg: 8, box: [0, -30, 80, 22], kb: 1.6, slide: 8.2, thrust: 96, snd: 'slash_blue3', cancel: 9, stop: 1 },
      swin: { seq: [[0, 'thrust', 0], [4, 'thrust', 2], [11, 'thrust', 1]], dur: 17, h0: 1, h1: 10, dmg: 9, box: [-10, -36, 94, 32], kb: 2.2, slide: 8.6, thrust: 116, snd: 'slash_blue3', cancel: 9, walk: 11, stop: 2 },
      // 遠距離「蒼燕」: 刀を振って、三日月の刃を飛ばす。3 発目は居合いの大きな刃で、敵を貫く
      s: [
        { seq: [[0, 'flash', 0], [3, 'combo', 1], [9, 'atk', 3]], shot: { at: 3, vx: 6.6, vy: 0, dmg: 4, r: 11, life: 28, pierce: 1, dx: 16, y: -21 }, dur: 15, h0: 3, h1: 3, kb: 0.5, snd: 'slash_blue1', sndAt: 0, cancel: 8, back: 0.7 },
        { seq: [[0, 'flash', 1], [3, 'combo', 2], [9, 'atk', 3]], shot: { at: 3, vx: 6.6, vy: 0, dmg: 4, r: 11, life: 28, pierce: 1, dx: 16, y: -25 }, dur: 15, h0: 3, h1: 3, kb: 0.5, snd: 'slash_blue2', sndAt: 0, cancel: 8, back: 0.7 },
        { seq: [[0, 'iai', 0], [5, 'iai', 1], [13, 'atk', 3]], shot: { at: 6, vx: 7.6, vy: 0, dmg: 8, r: 17, life: 30, pierce: 4, dx: 40, y: -20, big: true }, dur: 27, h0: 6, h1: 6, kb: 1.6, snd: 'slash_blue4', sndAt: 2, cancel: 21, back: 1.8 }
      ],
      // 空中: 同じ高さへまっすぐ / ↓を押しながらだと斜め下へ。撃つたびに少し浮いて、後ろへ下がる
      as: { seq: [[0, 'airatk', 1], [8, 'jump', 3]], shot: { at: 3, vx: 6.6, vy: 0, dmg: 4, r: 11, life: 28, pierce: 1, dx: 14, y: -20 }, dur: 14, h0: 3, h1: 3, kb: 0.5, snd: 'slash_blue1', sndAt: 0, cancel: 8, hover: -1.9, back: 0.9 },
      asd: { seq: [[0, 'airatk', 0], [8, 'jump', 3]], shot: { at: 3, vx: 5.4, vy: 3.9, dmg: 4, r: 11, life: 32, pierce: 1, dx: 12, y: -14 }, dur: 14, h0: 3, h1: 3, kb: 0.5, snd: 'slash_blue2', sndAt: 0, cancel: 8, hover: -2.4, back: 1.2 },
      airShots: 3
    }
  };
  R.ATK = ATK;      // タイトル画面の二人の動き（60_hud.js）でも、技のコマの並びを使う
  ['kurenai', 'aoi'].forEach(function (k) {      // コンボのつながり
    var T = ATK[k], i;
    for (i = 0; i < T.g.length; i++) T.g[i].nextA = T.g[i + 1] || T.g[0];      // 締めのあとは 1 段目へ戻る（リズムよく押せば、どこまでも続く）
    for (i = 0; i < T.a.length; i++) T.a[i].nextA = T.a[i + 1] || null;
    T.swin.nextA = T.g[1]; T.dash.nextA = T.g[1]; T.up.nextA = null; T.dive.nextA = null;
    // 遠距離: 続けて撃てる並び（nextS）。撃ったあとは、ふつうの攻撃へつなげられる
    for (i = 0; i < T.s.length; i++) { T.s[i].nextS = T.s[i + 1] || null; T.s[i].nextA = T.g[0]; }
    if (!T.asd) T.asd = T.as;
    T.as.nextS = null; T.asd.nextS = null; T.as.nextA = T.g[0]; T.asd.nextA = T.g[0];
  });
  // ---- チャージ攻撃（攻撃ボタンを押しっぱなしにして、離すと出る）----
  // 押した瞬間は、いつもどおりの攻撃が出る。そのまま押し続けると力がたまり（CH1 で 1 段目、CH2 で最大）、離した瞬間に大技を放つ。
  //   紅「紅月旋」= 大鎌を振り回しながら踏み込む回転斬り（5 回当たる）。最後に地面を叩き割る。振っている間はひるまない
  //   蒼「蒼月一閃」= 居合いで敵の中を斬り抜け（その間は無敵）、三日月の大きな刃を飛ばす
  //   rehits = この時刻ごとに、もう一度当たる / shockAt = 地面を叩き割る時刻
  var CH1 = 30, CH2 = 72;
  var CHG = {
    kurenai: {
      name: '紅月旋', seq: [[0, 'awaken', 2], [5, 'atk', 3], [8, 'senpu', 0], [11, 'senpu', 1], [14, 'senpu', 2], [17, 'senpu', 3], [20, 'senpu', 0], [23, 'senpu', 1], [26, 'senpu', 2], [29, 'moon', 1], [35, 'moon', 2], [44, 'atk', 0]],
      dur: 52, h0: 8, h1: 34, rehits: [14, 20, 26, 32], dmg: 14, box: [-42, -60, 110, 66], kb: 1.4, slide: 3.4,
      fxs: [[8, -2.9, 1.3, 52], [14, 1.7, -2.6, 52], [20, -2.9, 1.3, 54], [26, 1.7, -2.6, 54], [32, -2.6, 1.2, 62]], wd: 1.3,
      snd: 'slash_red3', sndAt: 6, cancel: 99, stop: 4, heavy: true, fin: true, shock: true, shockAt: 33, quake: 4
    },
    aoi: {
      name: '蒼月一閃', seq: [[0, 'iai', 0], [8, 'iai', 1], [16, 'flash', 2], [24, 'moon', 2], [30, 'atk', 3]],
      dur: 38, h0: 8, h1: 18, rehits: [13], dmg: 16, box: [-30, -46, 112, 50], kb: 3, slide: 10.5, thrust: 160,
      shot: { at: 18, vx: 8.2, vy: 0, dmg: 12, r: 22, life: 34, pierce: 8, dx: 30, y: -22, big: true },
      snd: 'slash_blue4', sndAt: 6, cancel: 99, stop: 3, heavyLast: true
    }
  };
  var chgCache = {};
  // lv = 1（1 段目）/ 2（最大。威力 1.6 倍、刃も大きい）
  function chgAtk(who, lv) {
    var key = who + lv, a = chgCache[key], k;
    if (a) return a;
    a = {}; for (k in CHG[who]) a[k] = CHG[who][k];
    a.charge = lv;
    if (lv === 2) {
      a.dmg = Math.round(a.dmg * 1.6); a.kb = a.kb * 1.4; if (a.quake) a.quake = 5;
      if (a.shot) { a.shot = Object.assign({}, a.shot, { dmg: Math.round(a.shot.dmg * 1.6), r: 30, life: 40 }); }
    }
    return (chgCache[key] = a);
  }
  var AOI_FIN = { dmg: 14, box: [-24, -50, 80, 56], kb: 4, heavy: true, stop: 4 };      // 蒼刃閃の締めの一太刀
  // 紅は重く、蒼は速い（走る速さ・ダッシュの速さと間隔・空中ダッシュの回数）
  var BASE = {
    kurenai: { hp: 120, sp: 100, speed: 2.05, dash: 5.2, dashCd: 30, airDash: 1 },
    aoi: { hp: 92, sp: 100, speed: 3.0, dash: 7.6, dashCd: 18, airDash: 2 }
  };
  // 走りのコマ送り。run のコマは「着地 → 足をそろえる → 蹴り出し → 宙に浮く」の順に並んでいる。
  //   rate = 速さ 1 あたりの進み（足の運びが地面の流れとだいたい合う値）
  //   w = コマごとの長さの比（着地は短く、宙に浮く間は長く）、start = 走り出しのコマ（蹴り出し）
  var RUN = {
    kurenai: { rate: 0.116, w: [0.75, 1.1, 1.0, 1.15], start: 2 },
    aoi: { rate: 0.098, w: [0.7, 1.0, 1.1, 1.2], start: 2 }
  };
  R.NAMES = { kurenai: '紅', aoi: '蒼' };
  var MID = 17, FLIP = 22;      // 体の中心の高さ（エフェクトの位置） / 宙返りにかけるフレーム数

  // ---- 小物 ----
  function fx(o) { o.t = 0; G.fx.push(o); return o; }
  function part(x, y, vx, vy, life, col, size, grav, glow) { G.parts.push({ x: x, y: y, vx: vx, vy: vy, life: life, t: 0, col: col, size: size || 1, grav: grav || 0, glow: !!glow }); }
  function burst(x, y, n, cols, sp, life, grav) {
    for (var i = 0; i < n; i++) { var a = rand(0, PI * 2), v = rand(sp * 0.3, sp); part(x, y, Math.cos(a) * v, Math.sin(a) * v, rand(life * 0.5, life), cols[i % cols.length], Math.random() < 0.3 ? 2 : 1, grav || 0, true); }
  }
  function text(x, y, str, col, big) { G.texts.push({ x: x + rand(-4, 4), y: y, vy: -1.1, str: String(str), col: col, t: 0, life: 44, big: !!big }); }
  function toast(str, col) { G.toast = { str: str, col: col || '#ffffff', t: 0 }; }
  function shake(n) { G.cam.shake = Math.max(G.cam.shake, n); }
  function box(b) { return { x: b.x - b.w / 2, y: b.y - b.h, w: b.w, h: b.h }; }
  // 画面に入っているか（y を渡すと、縦のステージでは高さも見る）
  function onScreen(x, m, y) {
    m = m || 40;
    if (y !== undefined && G.S && (G.S.vertical || G.S.sky || G.S.dun || G.S.deep) && (y + G.cam.y < -m || y + G.cam.y > R.H + m)) return false;      // dun = 外伝の城の中（上下の階がある。57_dungeon.js）
    return x > G.cam.x - m && x < G.cam.x + R.W + m;
  }
  // その場所に、立てる床があるか（足場・動く足場・地形の上面。縦のステージの機兵が、足場から落ちないように）
  function standAt(x, y) {
    var P = G.plats || G.S.platRects, S = G.S.solids, i;
    for (i = 0; i < P.length; i++) if (!P[i].gone && x > P[i].x && x < P[i].x + P[i].w && Math.abs(P[i].y - y) < 3) return true;
    for (i = 0; i < S.length; i++) if (x > S[i].x && x < S[i].x + S[i].w && Math.abs(S[i].y - y) < 3) return true;
    return false;
  }
  function groundAt(x) { var g = G.S.ground; for (var i = 0; i < g.length; i++) if (x >= g[i][0] && x <= g[i][1]) return true; return false; }
  function inBlock(x, y) { var B = G.S.blockRects || [], i; for (i = 0; i < B.length; i++) if (x >= B[i].x && x <= B[i].x + B[i].w && y >= B[i].y) return true; return false; }
  // その x で立てる高さ（地面か、石の段のいちばん上）。穴の上なら null
  //   y を渡すと（外伝の城の中 S.dun だけ）: その高さより下で、いちばん近い床の上面（地形・足場）。上下に階が重なっているため
  function floorAt(x, y0) {
    if (y0 != null && (G.S.dun || G.S.deep)) {      // deep = 地下のあるステージ（茶花の洞くつ。82_chabana_maze.js）も
      var Sd = G.S.solids, Pd = G.plats || G.S.platRects, best = null, j;
      for (j = 0; j < Sd.length; j++) if (x >= Sd[j].x && x <= Sd[j].x + Sd[j].w && Sd[j].y >= y0 - 6 && (best === null || Sd[j].y < best)) best = Sd[j].y;
      for (j = 0; j < Pd.length; j++) if (!Pd[j].gone && x >= Pd[j].x && x <= Pd[j].x + Pd[j].w && Pd[j].y >= y0 - 6 && (best === null || Pd[j].y < best)) best = Pd[j].y;
      return best;
    }
    var y = groundAt(x) ? GY : null, B = G.S.blockRects || [], i;
    for (i = 0; i < B.length; i++) if (x >= B[i].x && x <= B[i].x + B[i].w && (y === null || B[i].y < y)) y = B[i].y;
    return y;
  }
  // 外伝の城の中（S.dun。57_dungeon.js）のための部品: 点が地形の中か / 足もとの先に立てるか / 落ちたら終わりになる高さ
  function inSolid(x, y) { var S = G.S.solids, i; for (i = 0; i < S.length; i++) if (x >= S[i].x && x <= S[i].x + S[i].w && y >= S[i].y && y <= S[i].y + S[i].h) return true; return false; }
  function edgeOK(x, y) { return G.S.dun || G.S.deep ? standAt(x, y) : groundAt(x); }
  function deathY(x) { return G.S.dun && R.Dungeon ? R.Dungeon.deathY(x) : G.S.deep ? G.S.deep : R.H + 60; }
  function flipRot(p) { return p.flipT > 0 ? p.face * (1 - p.flipT / FLIP) * PI * 2 : 0; }
  R.flipRot = flipRot;
  // 残像を 1 枚置く
  function ghost(p, life, extra) {
    var f = curFrame(p); if (f.w > 104) f = FR(p.who, 'dash', 1);      // 大きな斬撃つきのコマは残像にしない（走る姿にする）
    var g = { who: p.who, f: f, x: p.x, y: p.y, face: p.face, rot: flipRot(p), t: 0, life: life || 12 };
    if (extra) for (var k in extra) g[k] = extra[k];
    G.ghosts.push(g); return g;
  }

  function moveBody(b) {
    var S = G.S.solids, i, s, bb;
    b.x += b.vx; b.hitWall = false;
    bb = box(b);
    for (i = 0; i < S.length; i++) {
      s = S[i];
      if (R.overlap(bb, s) && b.y > s.y + 2) {
        if (b.vx > 0) b.x = s.x - b.w / 2; else if (b.vx < 0) b.x = s.x + s.w + b.w / 2;
        if (b.vx) b.wallSide = b.vx > 0 ? 1 : -1;      // どちら側の壁に当たったか（壁キック用）
        b.vx = 0; b.hitWall = true; bb = box(b);
      }
    }
    var py = b.y; b.y += b.vy; b.ground = false; bb = box(b);
    for (i = 0; i < S.length; i++) {
      s = S[i];
      if (R.overlap(bb, s)) {
        if (b.vy >= 0 && py <= s.y + 6) { b.y = s.y; b.vy = 0; b.ground = true; }
        else if (b.vy < 0 && py - b.h >= s.y + s.h - 8) { b.y = s.y + s.h + b.h; b.vy = 0; }      // 宙に浮いた壁の下面に、頭をぶつける
        bb = box(b);
      }
    }
    if (b.vy >= 0 && !(b.drop > 0)) {
      var P = G.plats || G.S.platRects;      // 動く足場も含む
      for (i = 0; i < P.length; i++) {
        s = P[i]; if (s.gone) continue;      // 崩れて消えている足場
        if (b.x + b.w / 2 > s.x && b.x - b.w / 2 < s.x + s.w && py <= (s.py === undefined ? s.y : Math.max(s.py, s.y)) + 0.01 && b.y >= s.y) { b.y = s.y; b.vy = 0; b.ground = true; }      // py = 動く足場の、前のフレームの上面
      }
    }
  }

  // ---- プレイヤー ----
  function newPlayer() {
    return {
      x: 80, y: GY, vx: 0, vy: 0, w: 11, h: 32, face: 1, ground: true, jumps: 0, coyote: 0, drop: 0,
      who: 'kurenai', st: 'free', stT: 0, atk: null, buf: false, hitSet: [], inv: 0, dashCd: 0, switchCd: 0, animT: 0,
      flipT: 0, landT: 0, skidT: 0, stretchT: 0, dashWin: 0, justCd: 0, runPh: 0, running: false, stopT: 0, airAtk: 0, airDashed: 0, rose: false,
      airShot: 0, kusari: null,      // 空中で遠距離攻撃を出した回数 / 紅の鎖鎌のようす
      chT: 0, chLv: 0, chQ: 0, chQT: 0,      // チャージ: 押している時間 / たまった段 / 放つのを待っている段と、待つ残り時間
      battleT: 0, angerT: 0, hurtFaceT: 0, joyT: 0, joyAll: false, hurtBig: false, landAnim: null,      // 構えを続ける時間 / 顔グラフィックの表情
      rhythm: 0, rhythmT: 0, bufJust: false, atkJust: false,      // 連続攻撃のリズム（BEAT の段数 / 途切れるまで / 押した時がちょうどよかったか / いまの技がリズムよく出たか）
      mood: null, idleT: 0,      // 気持ちの表情 { expr: sad / shy / silly, who: 'kurenai' / 'aoi' / 'both', t: 残り } / 何も操作していない時間（60_hud.js の exprOf）
      chars: { kurenai: { hp: BASE.kurenai.hp, max: BASE.kurenai.hp, sp: 60, maxsp: 100, down: false }, aoi: { hp: BASE.aoi.hp, max: BASE.aoi.hp, sp: 60, maxsp: 100, down: false } },
      lv: 1, exp: 0, potions: 3, crystals: 0, cross: 0, safeX: 80, hurtFlash: 0, spHits: {}
    };
  }
  // 顔グラフィックに、しばらく気持ちの表情を出す（悲しみ・照れ・おとぼけ）
  function mood(expr, who, t) { G.pl.mood = { expr: expr, who: who, t: t }; }
  R.mood = mood;
  // ---- 連続攻撃のリズム（BEAT）----
  // 連続攻撃の途中で、次の攻撃ボタンを「技がつながる瞬間」に合わせて押すと BEAT になる（早押し・連打だと外れる。1 つの技で最初に押した時だけを見る）。
  //   ちょうどよい時刻 = その技を打ち切れる時刻（cancel）の少し前から、技が終わるまで。紅は大振りなので幅が広い（BEAT_EARLY）。
  //   BEAT が続くほど段が上がり（最大 BEAT_MAX）、当てたときの SP と交錯ゲージのたまり方が 1 段ごとに BEAT_GAIN ずつ増える。
  //   外す・やられる・攻撃をやめてしばらくたつと、段は 0 に戻る。技を当てていない空振りは BEAT にならない
  var BEAT_EARLY = { kurenai: 7, aoi: 1 }, BEAT_MAX = 6, BEAT_GAIN = 0.25, BEAT_KEEP = 50;
  function beatOk(p, a) {
    if (a.dive || a.kusari || a.charge || a.shot) return false;
    return p.hitSet.length > 0 && p.stT >= a.cancel - BEAT_EARLY[p.who];
  }
  function beatStep(p, ok) {
    var K = p.who === 'kurenai', col = K ? '#ff9ad8' : '#7af3ff';
    if (ok) {
      p.rhythm = Math.min(BEAT_MAX, p.rhythm + 1); p.rhythmT = BEAT_KEEP; p.atkJust = true;
      text(p.x, p.y - 50, p.rhythm >= 2 ? 'BEAT ×' + p.rhythm : 'BEAT!', p.rhythm >= BEAT_MAX ? '#ffe04a' : col, p.rhythm >= 3);
      fx({ type: 'ring', x: p.x, y: p.y - MID, life: 12, r: 18 + p.rhythm * 4, col: p.rhythm >= BEAT_MAX ? '#ffe04a' : col });
      R.snd('select'); styleAdd(5 + p.rhythm * 2, p.rhythm >= BEAT_MAX ? 'BEAT MAX' : null);
    } else if (p.rhythm > 0) { p.rhythm = 0; p.rhythmT = 0; text(p.x, p.y - 50, 'MISS', '#8a80b0'); }
  }
  R.beatGain = function () { return 1 + BEAT_GAIN * G.pl.rhythm; };
  function needExp(lv) { return 24 + lv * 20; }
  function atkMul() { return 1 + (G.pl.lv - 1) * 0.1; }
  function gainExp(n) {
    var p = G.pl; p.exp += n;
    while (p.exp >= needExp(p.lv) && p.lv < 30) {
      p.exp -= needExp(p.lv); p.lv++;
      ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k], add = k === 'kurenai' ? 10 : 8; c.max += add; if (!c.down) c.hp = Math.min(c.max, c.hp + add + c.max * 0.25); });
      toast('LEVEL UP!  Lv.' + p.lv, '#ffe04a'); R.snd('levelup'); p.joyT = 90; p.joyAll = true;
      fx({ type: 'ring', x: p.x, y: p.y - MID, life: 26, r: 46, col: '#ffe04a' });
    }
  }
  // ---- スタイルランク（D → C → B → A → S → 紅蒼）----
  // 攻撃を当てるほど点（pts）がたまり、ランクが上がる。同じ技ばかりだと伸びにくく（直前の 5 つの技と比べる）、
  // ジャスト回避・反撃・交代のチェイン・BEAT・空中の追撃・巻き込み・とどめで大きく伸びる。時間がたつと減り、やられると大きく下がる。
  //   ランクが高いほど、SP と交錯ゲージがたまりやすい（1 段ごとに 5%）。S 以上では斬撃に残像がつき、画面の端が光る（60_hud.js）
  var STYLE_AT = [0, 30, 90, 170, 270, 390, 540], STYLE_MAX = 640;
  R.STYLE_AT = STYLE_AT; R.STYLE_NAMES = ['', 'D', 'C', 'B', 'A', 'S', '紅蒼'];
  function newStyle() { return { pts: 0, rank: 0, pop: 0, recent: [], word: null }; }
  function styleRank(pts) { for (var i = STYLE_AT.length - 1; i > 0; i--) if (pts >= STYLE_AT[i]) return i; return 0; }
  function styleAdd(n, word) {
    var s = G.style || (G.style = newStyle()), r0 = s.rank;
    s.pts = clamp(s.pts + n, 0, STYLE_MAX); s.rank = styleRank(s.pts);
    if (word) s.word = { str: word, t: 0 };
    if (s.rank > r0) {
      s.pop = 22; R.snd('rankup', { step: s.rank });
      if (G.stg) G.stg.best = Math.max(G.stg.best, s.rank);
      if (s.rank >= 5) { G.flash = Math.max(G.flash, 0.12); fx({ type: 'ring', x: G.pl.x, y: G.pl.y - MID, life: 22, r: 56, col: s.rank >= 6 ? '#ffffff' : '#ffe04a' }); }
    }
  }
  function styleMul() { return 1 + (G.style ? G.style.rank : 0) * 0.05; }
  // いまの技が、直前の技とどれだけかぶっているか → 点の倍率（はじめての技は 1.3 倍、くり返すほど下がる）
  function styleVariety(p) {
    if (p.st !== 'attack' || !p.atk) return 1.15;      // 特技・合体技・飛び道具が後から当たったとき
    var L = G.style ? G.style.recent : [], n = 0, i;
    for (i = 0; i < L.length - 1; i++) if (L[i] === p.atk) n++;      // 最後の 1 つは、いまの技そのもの
    return [1.3, 0.8, 0.45, 0.25, 0.2][Math.min(4, n)];
  }
  function updStyle() {
    var s = G.style; if (!s) return;
    if (s.pop > 0) s.pop--;
    if (s.word && ++s.word.t > 50) s.word = null;
    if (s.pts > 0) { s.pts = Math.max(0, s.pts - (G.comboT > 0 ? 0.1 : 0.55) - s.rank * 0.03); s.rank = styleRank(s.pts); }
    R.heat(s.rank >= 6 ? 2 : s.rank >= 5 ? 1 : 0);
  }
  // ランク S 以上の間、曲に音が重なる（10_codex_audio.js の overdrive）。遊んでいる間だけ。会話・ポーズ・クリアでは 90_main.js が 0 に戻す
  R.heat = function (h) {
    if (G.heat === h) return;
    G.heat = h;
    try { if (window.REBELL_AUDIO && window.REBELL_AUDIO.setHeat) window.REBELL_AUDIO.setHeat(h); } catch (e) { }
  };
  // とどめの演出: 倒した一撃だけ長く止め、画面の色を一瞬だけ反転させる。ボスは、もっと長く・強く
  function finishFx(e, boss) {
    if (boss) {
      G.hitstop = Math.max(G.hitstop, 22); G.invert = 10; G.invertCd = 60; G.flash = Math.max(G.flash, 0.5); shake(12); G.slow = Math.max(G.slow, 80);
      text(e.x, e.y - e.h - 6, 'FINISH!!', '#ffe04a', true); R.snd('finish'); styleAdd(120, 'FINISH!!');
      fx({ type: 'ring', x: e.x, y: e.y - e.h / 2, life: 30, r: 90, col: '#ffffff' });
    } else {
      G.hitstop = Math.max(G.hitstop, 7);
      if (!(G.invertCd > 0)) { G.invert = 3; G.invertCd = 45; }
      styleAdd(15);
    }
  }

  function startAttack(a) {
    var p = G.pl;
    if (G.style) { G.style.recent.push(a); if (G.style.recent.length > 5) G.style.recent.shift(); }
    p.st = 'attack'; p.stT = 0; p.atk = a; p.buf = false; p.bufJust = false; p.atkJust = false; p.hitSet = []; p.fxDone = false; p.sndDone = false; p.flipT = 0; p.skidT = 0; p.landT = 0; p.landAnim = null;
    p.battleT = 150; p.angerT = 50; p.kusari = null;
    if (a.air) { p.airAtk++; if (p.airAtk <= ATK[p.who].a.length) p.vy = Math.min(p.vy, -1.4); }      // 空中で振るたびに少し浮く
    else if (a.dive) { p.vy = -2.2; p.vx *= 0.4; }
    else if (a.hover) { p.airShot++; p.vy = Math.min(p.vy, a.hover); }                                  // 蒼は、空中で撃つたびに少し浮く
    else if (a.kusari && a.kusari.pull) { p.airShot++; p.vy = Math.min(p.vy, -1.6); p.vx *= 0.5; }      // 紅は、空中で一瞬ためてから鎌を打ち込む
    else if (a.lunge) p.vx = p.face * a.lunge;
    if (p.who === 'aoi' || (G.style && G.style.rank >= 4)) ghost(p, 8);      // 蒼は一振りごとに残像を引く（ランク A 以上なら、紅も）
  }
  // f = [始まりの角度, 終わりの角度, 半径]
  function slashFx(p, a, big, f) {
    var col = p.who === 'kurenai' ? 'red' : 'blue';
    if (a.thrust) fx({ type: 'thrust', x: p.x, y: p.y - MID - 2, face: p.face, life: 9, col: col, len: a.thrust });
    else if (f) fx({ type: 'slash', x: p.x + p.face * 2, y: p.y - MID - 4, face: p.face, a0: f[0], a1: f[1], r: f[2] * (big ? 1.15 : 1), wd: a.wd || 1, life: a.heavy ? 18 : 11, col: col, follow: p });
  }
  function atkBox(p, b) { return { x: p.face > 0 ? p.x + b[0] : p.x - b[0] - b[2], y: p.y + b[1], w: b[2], h: b[3] }; }

  // 敵へのダメージ。戻り値は当たったかどうか
  function damageEnemy(e, dmg, dir, kb, opt) {
    opt = opt || {};
    if (e.dead || e.dying || e.invul > 0) return false;
    // 中ボス（52_karate.js）は、受け方を自分で決める: false = 見切って当たらない / { mul, guard } = ダメージの倍率と、ガードしたか
    var gd = e.onHit ? e.onHit(e, dmg, dir, kb, opt) : null;
    if (gd === false) return false;
    if (G.S.stealth && R.Stealth && R.Stealth.onHit(e, opt)) { dmg = e.hp * 4 + 99; opt.heavy = true; }      // 潜入のステージ: 気づかれる前の一撃で倒す（SILENT TAKEDOWN）
    var p = G.pl, counter = p.counterT > 0 && !opt.env && !(gd && gd.guard);      // ジャスト回避のあとの最初の一撃は「反撃」: 1.5 倍
    var d = Math.round(dmg * atkMul() * rand(0.92, 1.08) * (opt.weak ? 1.6 : 1) * (gd ? gd.mul : 1) * (counter ? 1.5 : 1));
    var cx = opt.cx != null ? opt.cx : e.x, cy = opt.cy != null ? opt.cy : e.y - e.h * 0.55;
    var airborne = e.type === 'robot' && !e.ground;      // 浮いている敵への追撃（空中コンボ）
    if (gd && gd.guard) {      // ガードされた: 少しだけ削れる（これで倒れることはない）。コンボも SP も伸びない
      d = Math.max(1, d); e.hp = Math.max(1, e.hp - d); e.flash = 3;
      fx({ type: 'spark', x: cx + rand(-3, 3), y: cy + rand(-4, 4), life: 8, size: 11, col: 'blue' });
      text(cx, cy - 8, d, '#aebcff');
      G.hitstop = Math.max(G.hitstop, 2); shake(1.5); R.snd('guard');
      return true;
    }
    e.hp -= d; e.flash = 7;
    fx({ type: 'spark', x: cx + rand(-5, 5), y: cy + rand(-6, 6), life: opt.heavy ? 13 : 9, size: opt.heavy ? 24 : 13, col: opt.col || 'gold' });
    burst(cx, cy, opt.heavy ? 10 : 4, opt.col === 'blue' ? ['#7af3ff', '#ffffff', '#37e6ff'] : ['#ffd36a', '#ffffff', '#ff7ad1'], opt.heavy ? 4 : 2.6, 18, 0.12);
    text(cx, cy - 8, d, opt.weak ? '#ffe04a' : '#ffffff', opt.weak || opt.heavy);
    if (opt.weak) text(cx, cy - 22, 'WEAK!', '#ff7ad1');
    if (!e.armor) {
      e.vx = dir * kb; e.st = 'hurt'; e.stT = 0; e.wrecked = false;
      if (opt.lift && e.type !== 'drone') e.vy = opt.lift;
      else if (airborne) { e.juggle = (e.juggle || 0) + 1; e.vy = Math.min(e.vy, Math.min(-0.6, -3 + e.juggle * 0.3)); }      // 浮いている間に当てると、また少し跳ね上がる（だんだん弱まる）
    }
    else if (e.type === 'drone') { e.vx = dir * kb; }
    G.combo++; G.comboT = 130; G.comboPop = 8; G.maxCombo = Math.max(G.maxCombo, G.combo);
    if (G.stg) G.stg.combo = Math.max(G.stg.combo, G.combo);
    if (G.combo % 10 === 0) {      // 10 コンボごとの決めの音と光
      R.snd('combo10', { step: Math.min(8, G.combo / 10) }); text(p.x, p.y - 62, G.combo + ' HITS!', '#ffe04a', true);
      fx({ type: 'ring', x: p.x, y: p.y - MID, life: 16, r: 34, col: '#ffe04a' }); styleAdd(12);
    }
    if (counter) {
      if (G.stg) G.stg.counters = (G.stg.counters || 0) + 1;      // 会話の need: 'counter' が見る（65_talk.js）
      p.counterT = 0; G.hitstop = Math.max(G.hitstop, (opt.stop || 0) + 4); G.flash = Math.max(G.flash, 0.14);
      text(cx, cy - 24, 'COUNTER!', '#ffe04a', true); fx({ type: 'ring', x: cx, y: cy, life: 14, r: 30, col: '#ffe04a' }); styleAdd(35, 'COUNTER');
    }
    if (!opt.env) styleAdd((opt.heavy ? 7 : 4) * styleVariety(p) * (airborne ? 1.4 : 1) * (opt.weak ? 1.3 : 1), airborne && e.juggle === 2 ? 'AIR COMBO' : null);
    if (!opt.noGain) {
      var c = p.chars[p.who], gm = (opt.gain == null ? 1 : opt.gain) * R.beatGain() * styleMul();      // gain = SP とゲージのたまり方（離れて当てる攻撃は少なめ）。リズムよく続けるほど増える。スタイルランクでも増える
      c.sp = Math.min(c.maxsp, c.sp + (opt.heavy ? 5 : 3) * gm);
      p.cross = Math.min(100, p.cross + (2.2 + Math.min(3, G.combo * 0.08)) * gm);
    }
    G.hitstop = Math.max(G.hitstop, opt.stop || 0);
    if (p.atkJust && !opt.noGain) {      // リズムよく出した技の最初の一撃: 少し長く止め、光らせる（爽快感）
      p.atkJust = false; G.hitstop = Math.max(G.hitstop, (opt.stop || 0) + 2);
      fx({ type: 'ring', x: cx, y: cy, life: 10, r: 14 + p.rhythm * 3, col: p.rhythm >= BEAT_MAX ? '#ffe04a' : '#ffffff' });
      if (p.rhythm >= BEAT_MAX) G.flash = Math.max(G.flash, 0.1);
    }
    shake(opt.heavy ? 4 : 1.5);
    R.snd(opt.snd || (opt.heavy ? 'hit_heavy' : 'hit'), { step: Math.min(12, G.combo) });      // コンボが続くほど音が上がっていく
    if (e.afterHit) e.afterHit(e, d, dir, kb, opt);      // 中ボス: ひるみ・ガードへの切り替え
    if (e.hp <= 0) killEnemy(e, dir);
    return true;
  }
  function killEnemy(e, dir) {
    if (e.dead) return;
    e.dead = true; e.hp = 0;
    if (G.S.dun && R.Dungeon) R.Dungeon.onKill(e);      // 城の中: 倒した敵を覚える（端末からやり直しても出ない）・牢番は鍵を落とす
    if (e.type !== 'photo') finishFx(e, e === G.boss);      // とどめの演出（中ボスの写し身には付けない）
    if (e.onKill) { e.onKill(e, dir); return; }      // 中ボスと、その写し身は、倒れ方を自分で決める
    G.kills++;
    if (e.type === 'dragon') { e.st = 'die'; e.stT = 0; e.dead = false; e.dying = true; G.shots = []; R.snd('boss_die'); R.bgm(null); return; }
    R.snd(e.type === 'guard' ? 'explosion' : 'enemy_die');
    fx({ type: 'boom', x: e.x, y: e.y - e.h / 2, life: 18, r: e.type === 'guard' ? 44 : 22 });
    burst(e.x, e.y - e.h / 2, e.type === 'guard' ? 40 : 16, ['#cfc9e4', '#f2a431', '#ff3048', '#ffffff'], 4.5, 34, 0.18);
    shake(e.type === 'guard' ? 9 : 3);
    gainExp(e.exp || 10);
    var k = Math.random();
    if (e.type === 'guard') { for (var i = 0; i < 5; i++) dropItem('crystal', e.x + rand(-30, 30), e.y - 30); dropItem('potion', e.x, e.y - 40); }
    else if (k < 0.34) dropItem('crystal', e.x, e.y - e.h / 2);
    else if (k < 0.42) dropItem('potion', e.x, e.y - e.h / 2);
    if (G.boss === e) { G.bossDefeated = true; G.stateT = 0; R.bgm(null); }
  }
  function dropItem(type, x, y) { G.items.push({ type: type, x: x, y: y, vy: -3, vx: rand(-1, 1), loose: true, t: 0 }); }

  function hitEnemies(p, a, mult) {
    var hb = atkBox(p, a.box), any = false, i, e, blue = p.who === 'aoi';
    var second = !!a.rehit && p.stT >= a.rehit, heavy = !!(a.heavy || (a.heavyLast && second));
    var kb = a.rehit && !second ? 0.4 : (a.kb || 2);      // 二段の一段目は相手を飛ばさない
    var snd = blue ? (heavy ? 'hit_blue_heavy' : 'hit_blue') : (a.fin ? 'hit_red_heavy' : 'hit_red');
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i];
      if (e.dead || p.hitSet.indexOf(e) >= 0) continue;
      var parts = hurtboxes(e), j;
      for (j = 0; j < parts.length; j++) {
        if (R.overlap(hb, parts[j])) {
          p.hitSet.push(e);
          var hx = clamp(p.x + p.face * 24, parts[j].x, parts[j].x + parts[j].w), hy = clamp(p.y - MID - 4, parts[j].y, parts[j].y + parts[j].h);
          damageEnemy(e, a.dmg * (mult || 1), p.face, kb, { heavy: heavy, weak: parts[j].weak, lift: a.lift, stop: blue && heavy ? 4 : a.stop, cx: hx, cy: hy, col: blue ? 'blue' : 'gold', snd: snd });
          any = true; break;
        }
      }
    }
    openChests(hb);
    return any;
  }
  // 宝箱も叩ける（斬撃でも、飛び道具でも、鎖鎌でも）
  function openChests(hb) {
    var p = G.pl, i, it;
    if (G.S.id === 'chabana' && R.ChabTrick) R.ChabTrick.hit(hb);      // 茶花: 太鼓・鐘のスイッチと、びっくり箱も叩ける（82_chabana_trick.js）
    for (i = 0; i < G.items.length; i++) {
      it = G.items[i];
      if (it.type === 'chest' && !it.open && R.overlap(hb, { x: it.x - 12, y: it.y - 20, w: 24, h: 20 })) {
        it.open = true; p.joyT = 60; p.joyAll = false; R.snd('pickup'); fx({ type: 'spark', x: it.x, y: it.y - 10, life: 10, size: 14, col: 'gold' });
        if (it.relic && R.Dungeon) R.Dungeon.relic(it);      // 城の中の宝（57_dungeon.js）
        dropItem('potion', it.x, it.y - 16); dropItem('crystal', it.x - 8, it.y - 16); dropItem('crystal', it.x + 8, it.y - 16); dropItem('crystal', it.x, it.y - 22);
      }
    }
  }
  function hurtboxes(e) {
    if (e.boxes) return e.boxes(e);      // 龍: 頭（弱点）と胴。向きと傾きで変わる（35_dragon.js）
    if (e.type === 'drone') return [{ x: e.x - 10, y: e.y - 10, w: 20, h: 20 }];
    return [box(e)];
  }

  // ぎりぎりでダッシュ回避したごほうび: しばらく敵の動きが遅くなる
  function justDodge(p) {
    if (p.justCd > 0) return;
    var c = p.chars[p.who];
    p.justCd = 120; G.slow = 60;
    c.sp = Math.min(c.maxsp, c.sp + 12); p.cross = Math.min(100, p.cross + 8);
    p.counterT = 100; p.dashCd = 0; p.inv = Math.max(p.inv, 26);      // 見切ったあとしばらくは「反撃」の構え（次の一撃が 1.5 倍）。ダッシュもすぐ出せる
    for (var gi = 1; gi <= 3; gi++) ghost(p, 14 + gi * 4, { x: p.x - p.face * gi * 14 });      // よけた跡に、残像が並ぶ
    styleAdd(60, 'JUST DODGE');
    text(p.x, p.y - 40, 'JUST!', '#ffe04a', true); R.snd('checkpoint');
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 20, r: 44, col: '#ffe04a' });
    G.flash = Math.max(G.flash, 0.16);
  }
  function hurtPlayer(dmg, dir, big) {
    var p = G.pl, c = p.chars[p.who];
    if (G.state !== 'play' || G.cross || G.bossDefeated) return false;
    if (G.S.solo && R.Dungeon && R.Dungeon.parryHit(dmg, dir, big)) return false;      // 外伝: 黒瀬の「騎士の構え」で受け流した（57_dungeon.js）
    if (p.st === 'dash' && !p.justDone) { p.justDone = true; justDodge(p); }
    if (p.inv > 0 || p.st === 'dash' || p.st === 'special' || p.st === 'cross') return false;
    if (R.Drone && R.Drone.block(R.GX)) return false;      // 2P のドローンのシールドが、1 回だけ防ぐ
    if (R.Mako && R.Mako.block(R.GX)) return false;        // 助っ人の大森のプロテクション（光の膜）も、1 回だけ防ぐ
    // 紅は大鎌を振っている間、攻撃を受けてもひるまない（ダメージは 7 割）
    var armor = p.who === 'kurenai' && p.st === 'attack' && !p.atk.dive && p.stT <= p.atk.h1 + 2;
    if (armor) dmg *= 0.7;
    dmg = R.Ease.dmg(dmg);      // 手助け（58_ease.js）
    c.hp -= dmg; p.hurtFlash = 8; p.hurtFaceT = 55; p.battleT = 150; p.rhythm = 0; p.rhythmT = 0;      // やられると、リズムは途切れる
    p.counterT = 0; styleAdd(armor ? -50 : -130); if (G.stg) { G.stg.dmg += dmg; G.stg.hurts++; }      // スタイルランクも大きく下がる
    text(p.x, p.y - 36, '-' + Math.round(dmg), '#ff5a6a');
    burst(p.x, p.y - MID, armor ? 4 : 8, ['#ff5a6a', '#ffffff'], 3, 20, 0.1);
    R.snd('hurt');
    if (armor && c.hp > 0) { p.inv = 28; shake(2.5); return true; }
    p.st = 'hurt'; p.stT = 0; p.ukemi = 0; p.hurtAt = G.t; p.hurtBig = !!big; p.flipT = 0; p.entry = false; p.vx = dir * (big ? 4.5 : 3); p.vy = big ? -4.5 : -3; p.inv = 75;
    if (G.S.sky) p.vx *= 0.35;      // 空のステージ: 足場が細く、下は空なので、のけぞりで足場から弾き出されないように弱める
    shake(big ? 6 : 3.5); G.flash = Math.max(G.flash, 0.25);
    G.combo = 0;
    if (c.hp <= 0) {
      c.hp = 0; c.down = true;
      var o = p.who === 'kurenai' ? 'aoi' : 'kurenai';
      if (!p.chars[o].down) { mood('sad', o, 150); p.who = o; p.inv = 110; p.switchCd = 30; G.cutin = { who: o, t: 0 }; toast(R.NAMES[o] + ' に交代！', o === 'aoi' ? '#7af3ff' : '#ff7ad1'); R.snd('switch'); fx({ type: 'ring', x: p.x, y: p.y - MID, life: 20, r: 40, col: o === 'aoi' ? '#37e6ff' : '#ff4fb0' }); }
      else { G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
    }
    return true;
  }

  // キャラチェンジ: いまのキャラは残像を残して跳び去り、相棒が斬り込みながら現れる
  //（紅は上から降ってきて叩きつけ、蒼は一直線に突き抜ける）。
  // 攻撃を当てた直後に替わると「チェイン」になり、登場攻撃が強くなる。
  function doSwitch() {
    var p = G.pl, o = p.who === 'kurenai' ? 'aoi' : 'kurenai', blue = o === 'aoi', T = ATK[o];
    if (G.S.solo) { if (R.Dungeon) R.Dungeon.flash(); return; }      // 外伝（黒瀬ひとり）: 交代する相手はいない → 代わりに、カメラのフラッシュ（57_dungeon.js）
    if (p.switchCd > 0) return;
    if (p.chars[o].down) { R.snd('deny'); toast(R.NAMES[o] + ' は戦闘不能（端末か薬で復帰）', '#ff9db8'); p.switchCd = 20; mood('sad', p.who, 60); return; }
    var chain = p.st === 'attack' && p.hitSet.length > 0, col = blue ? '#37e6ff' : '#ff4fb0';
    ghost(p, 26, { leave: true, vx: -p.face * 2.4, vy: -3.6, f: R.frame(p.who, 'djump', 1) });
    p.chT = 0; p.chLv = 0; p.chQ = 0;      // ためた力は、交代で消える
    p.who = o; p.switchCd = 28; p.inv = Math.max(p.inv, 24); p.flipT = 0;
    R.snd('switch'); G.cutin = { who: o, t: 0 };
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 18, r: 40, col: col });
    fx({ type: 'circle', x: p.x, y: p.y - MID, life: 22, r: 30 });
    fx({ type: 'xflash', x: p.x, y: p.y - MID, life: 12, col: blue ? 'blue' : 'red' });
    burst(p.x, p.y - MID, 16, blue ? ['#37e6ff', '#ffffff'] : ['#ff4fb0', '#ffffff'], 3.6, 22);
    var a = !p.ground && !blue ? T.a[0] : T.swin;
    startAttack(a);
    if (a.drop && p.ground) { p.y -= 14; p.vy = 3; }
    p.entry = true; p.chain = chain;
    if (chain) {
      p.cross = Math.min(100, p.cross + 7); text(p.x, p.y - 42, 'CHAIN!', blue ? '#7af3ff' : '#ff9ad8', true); G.hitstop = Math.max(G.hitstop, 3); styleAdd(40, 'CHAIN');
      // 交代攻撃: いちばん近い敵のほうを向いて飛び込む（背中を向けたまま空振りしない）
      var near = null, nd = 150;
      G.enemies.forEach(function (e) { var dd = Math.abs(e.x - p.x); if (!e.dead && !e.dying && dd < nd && Math.abs(e.y - p.y) < 90) { nd = dd; near = e; } });
      if (near && near.x !== p.x) { p.face = near.x > p.x ? 1 : -1; if (a.lunge) p.vx = p.face * a.lunge; }
      G.comboT = Math.max(G.comboT, 130);
    }
  }
  // ---- 特技（K / X）。方向キーといっしょに押すと、別の技になる ----
  //   n = K だけ / f = ←→ + K / u = ↑ + K / d = ↓ + K。cost = 使う SP
  //   紅: 紅蓮砕（跳んで叩き割る）・紅蓮旋舞（回りながら突き進む）・昇月鎌（斬り上げて昇る）・血華葬（地面から紅の牙を次々に突き上げる）
  //   蒼: 蒼刃閃（駆け抜ける）・瞬影斬（姿を消して近くの敵を次々に斬り、元の場所で納刀）・天翔刃（回転しながら昇り、斜め下へ刃）・蒼雨（刃を空へ放ち、雨のように降らせる）
  var SPX = {
    kurenai: { n: { name: '紅蓮砕', cost: 30 }, f: { name: '紅蓮旋舞', cost: 30 }, u: { name: '昇月鎌', cost: 25 }, d: { name: '血華葬', cost: 40 } },
    kknight: { n: { name: '黒牙砕', cost: 30 }, f: { name: '黒風旋舞', cost: 30 }, u: { name: '昇月斬', cost: 25 }, d: { name: '闇華葬', cost: 40 } },      // 外伝の黒瀬（動きは紅のまま、名前だけ替える）
    aoi: { n: { name: '蒼刃閃', cost: 30 }, f: { name: '瞬影斬', cost: 35 }, u: { name: '天翔刃', cost: 25 }, d: { name: '蒼雨', cost: 35 } }
  };
  R.SPX = SPX;
  function startSpecial() {
    var p = G.pl, c = p.chars[p.who], I = R.input, K = p.who === 'kurenai';
    var move = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0);
    var kind = I.down.up ? 'u' : I.down.down ? 'd' : move ? 'f' : 'n', S = (G.S.solo && K ? SPX.kknight : SPX[p.who])[kind];
    if (c.sp < S.cost) { R.snd('deny'); toast('SP が足りない（' + S.name + ' は SP ' + S.cost + '）', '#9adfff'); mood('silly', p.who, 70); return; }
    if (move) p.face = move;
    c.sp -= S.cost; p.st = 'special'; p.spKind = kind; p.stT = 0; p.slammed = false; p.slamT = 0; p.entry = false; p.flipT = 0; p.hitSet = []; p.spHits = {}; p.spList = []; p.spLand = -1; p.inv = Math.max(p.inv, 50);
    p.battleT = 150; p.angerT = 90; p.chT = 0; p.chLv = 0; p.chQ = 0;
    var col = G.S.solo ? '#ffd36a' : K ? '#ff7ad1' : '#7af3ff';
    toast(S.name + '！', col);
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 14, r: 36, col: col });
    if (kind === 'n') R.snd(K ? 'slash_red2' : 'special_blue');
    else {
      R.snd(K ? 'special_red' : 'special_blue'); fx({ type: 'xflash', x: p.x, y: p.y - MID, life: 12, col: K ? 'red' : 'blue' });
      G.hitstop = Math.max(G.hitstop, 3); G.flash = Math.max(G.flash, 0.12);
    }
    if (kind === 'f' && !K) {      // 瞬影斬: 前にいる近くの敵を、近い順に 5 体まで選ぶ
      p.spTg = G.enemies.filter(function (e) { return !e.dead && !e.dying && onScreen(e.x, 0, e.y) && Math.abs(e.x - p.x) < 220 && (e.x - p.x) * p.face > -24; })
        .sort(function (a, b) { return Math.abs(a.x - p.x) - Math.abs(b.x - p.x); }).slice(0, 5);
      p.spOX = p.x; p.spEnd = 8 + Math.max(1, p.spTg.length) * 6;
    }
  }
  // 特技の当たり判定（世界の座標の矩形）。every = 同じ敵にもう一度当たるまでのフレーム数
  function spHit(p, hb, dmg, every, opt) {
    var any = false;
    G.enemies.forEach(function (e) {
      if (e.dead) return;
      var m = null, i, j, hbs;
      for (i = 0; i < p.spList.length; i++) if (p.spList[i].e === e) m = p.spList[i];
      if (m && p.stT - m.t < every) return;
      hbs = hurtboxes(e);
      for (j = 0; j < hbs.length; j++) if (R.overlap(hb, hbs[j])) {
        if (m) m.t = p.stT; else p.spList.push({ e: e, t: p.stT });
        var o = { gain: 0.4 }, k; for (k in opt) o[k] = opt[k];      // 何度も当たる技なので、SP とゲージのたまり方は少なめ（特技で SP が戻りきらないように）
        o.weak = hbs[j].weak; o.cx = clamp(p.x + p.face * 16, hbs[j].x, hbs[j].x + hbs[j].w); o.cy = clamp(p.y - MID - 2, hbs[j].y, hbs[j].y + hbs[j].h);
        damageEnemy(e, dmg, opt.dir || (e.x >= p.x ? 1 : -1), opt.kb == null ? 1 : opt.kb, o); any = true; break;
      }
    });
    openChests(hb);
    return any;
  }
  // 紅の特技（K 以外）。戻り値 = このフレームの重力
  function updSpecialRed(p, grav, wasGround) {
    var t = p.stT, k, n, sx;
    if (p.spKind === 'f') {      // 紅蓮旋舞: 大鎌を振り回しながら突き進む。巻き込んだ敵を連れていき、最後に大きく斬り払う
      if (t < 6) { p.vx *= 0.5; if (!wasGround) { p.vy = 0; grav = 0; } }
      else if (t < 46) {
        p.vx = p.face * 2.8; if (!wasGround) { p.vy = Math.min(p.vy, 0.6); grav = 0.1; }
        if (t % 3 === 0) ghost(p, 10);
        if (t % 6 === 0) { fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: (t / 6) % 2 ? -p.face : p.face, a0: -2.9, a1: 1.3, r: 50, wd: 1.15, life: 10, col: 'red', follow: p }); R.snd(t % 12 ? 'slash_red1' : 'slash_red2'); }
        spHit(p, { x: p.x - 46, y: p.y - 62, w: 92, h: 66 }, 8, 6, { dir: p.face, kb: 3.2, lift: -1.2, stop: 2, col: 'gold', snd: 'hit_red' });
        if (p.hitWall) p.stT = t = 45;
      } else {
        p.vx *= 0.75;
        if (t === 46) {
          p.spList = []; shake(8); G.hitstop = Math.max(G.hitstop, 4); R.snd('slash_red3');
          fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: -2.9, a1: 1.3, r: 66, wd: 1.4, life: 16, col: 'red', follow: p });
          if (p.ground) fx({ type: 'quake', x: p.x + p.face * 20, y: p.y, life: 24, face: p.face, n: 3 });
        }
        if (t >= 46 && t <= 50) spHit(p, { x: p.x - 30 + p.face * 22, y: p.y - 64, w: 104, h: 68 }, 30, 99, { dir: p.face, kb: 5.5, lift: -4, heavy: true, stop: 6, snd: 'hit_red_heavy' });
        if (t >= 64) p.st = 'free';
      }
    } else if (p.spKind === 'u') {      // 昇月鎌: 斬り上げながら高く昇り、てっぺんで三日月を描いて斬る
      if (t < 5) { p.vx *= 0.5; if (!wasGround) { p.vy = 0; grav = 0; } }
      else if (t === 5) { p.vy = -8.6; p.vx = p.face * 0.8; p.jumps = Math.max(p.jumps, 1); dust(p.x, p.y, 6); R.snd('slash_red2'); }
      if (t >= 5 && t < 22) {
        grav = 0.32;
        if (t % 2 === 0) ghost(p, 9);
        if (t % 6 === 5) fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: 1.7, a1: -2.7, r: 50, wd: 1.15, life: 10, col: 'red', follow: p });
        spHit(p, { x: p.x - 30, y: p.y - 76, w: 60 + 22, h: 82 }, 7, 5, { dir: p.face, kb: 0.3, lift: -7.6, stop: 2, col: 'gold', snd: 'hit_red' });
      } else if (t >= 22) {
        p.vy = Math.min(p.vy, 0.5); grav = 0.1; p.vx *= 0.8;
        if (t === 22) {
          p.spList = []; R.snd('slash_red3'); shake(6); G.flash = Math.max(G.flash, 0.15);
          fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: -2.9, a1: 1.3, r: 66, wd: 1.4, life: 16, col: 'red', follow: p });
          fx({ type: 'ring', x: p.x, y: p.y - MID, life: 16, r: 50, col: '#ff7ad1' });
        }
        if (t >= 22 && t <= 26) spHit(p, { x: p.x - 40, y: p.y - 70, w: 120, h: 80 }, 26, 99, { dir: p.face, kb: 4.2, lift: -3, heavy: true, stop: 6, snd: 'hit_red_heavy' });
        if (t >= 36) p.st = 'free';
      }
    } else {      // 血華葬: 大鎌を地面に突き立て、紅の牙を左右へ次々に突き上げる（空中なら、まず真下へ落ちる）
      if (p.spLand < 0) {
        if (p.ground && t > 0) { p.spLand = t; shake(5); R.snd('slam_red'); dust(p.x, p.y, 10); fx({ type: 'crack', x: p.x, y: p.y, life: 22 }); fx({ type: 'ring', x: p.x, y: p.y - 2, life: 16, r: 40, col: '#ff7ad1', flat: true }); }
        else if (!wasGround || t > 0) {
          if (t < 6) { p.vy = 0; grav = 0; p.vx *= 0.5; } else { p.vy = 9; grav = 0; p.vx = 0; if (t % 2 === 0) ghost(p, 9); }
          if (t >= 70) p.st = 'free';
        }
        return grav;
      }
      n = t - p.spLand; p.vx = 0;
      if (n < 14 && n % 2 === 0) part(p.x + rand(-12, 12), p.y - rand(0, 6), 0, rand(-2.2, -0.8), 18, n % 4 ? '#ff2e88' : '#ffd0ec', 2, 0, true);
      for (k = 1; k <= 6; k++) if (n === 12 + k * 3) {
        [-1, 1].forEach(function (s) {
          sx = p.x + s * k * 28;
          fx({ type: 'spike', x: sx, y: p.y, life: 22, h: 62 - k * 3, face: s });
          dust(sx, p.y, 3);
          spHit(p, { x: sx - 13, y: p.y - 60, w: 26, h: 62 }, 20, 3, { dir: s, kb: 1, lift: -6, heavy: true, stop: 3, snd: 'hit_red_heavy' });
        });
        shake(3); if (k % 2) R.snd('slam_red');
      }
      if (n >= 44) p.st = 'free';
    }
    return grav;
  }
  // 蒼の特技（K 以外）
  function updSpecialBlue(p, grav, wasGround) {
    var t = p.stT, i, e, hb, x, y, a;
    if (p.spKind === 'f') {      // 瞬影斬: 姿を消して、選んだ敵を次々に斬る。最後に元の場所へ戻って納刀すると、斬った敵がまとめて弾ける
      p.vx = 0; if (!wasGround) { p.vy = 0; grav = 0; }
      if (t === 4) { p.vanish = true; R.snd('dash'); ghost(p, 14); fx({ type: 'thrust', x: p.x, y: p.y - MID, face: p.face, life: 10, col: 'blue', len: 60 }); }
      var T = p.spTg, px = p.spPX == null ? p.x : p.spPX;
      if (!T.length && t === 8) {      // 近くに敵がいなければ、前へ斬り抜ける
        hb = { x: p.face > 0 ? p.x : p.x - 140, y: p.y - 44, w: 140, h: 46 };
        fx({ type: 'thrust', x: p.x, y: p.y - MID, face: p.face, life: 12, col: 'blue', len: 140 });
        spHit(p, hb, 12, 99, { dir: p.face, kb: 0.4, stop: 2, col: 'blue', snd: 'hit_blue' }); R.snd('slash_blue3');
      }
      for (i = 0; i < T.length; i++) if (t === 8 + i * 6) {
        e = T[i]; if (e.dead) continue;
        hb = hurtboxes(e)[0]; x = e.x - p.face * 12; y = hb.y + hb.h;
        ghost(p, 16, { x: x, f: FR('aoi', i % 2 ? 'flash' : 'iai', i % 2 ? 2 : 1), y: Math.min(y, GY + 40) });
        fx({ type: 'thrust', x: px, y: (p.spPY == null ? p.y : p.spPY) - MID, face: x >= px ? 1 : -1, life: 10, col: 'blue', len: Math.abs(x - px) + 10 });
        fx({ type: 'slash', x: e.x, y: hb.y + hb.h * 0.5, face: p.face, a0: i % 2 ? 1.3 : -2.4, a1: i % 2 ? -1.9 : 1.1, r: 32, wd: 0.7, life: 10, col: 'blue' });
        damageEnemy(e, 11, p.face, 0.3, { gain: 0.4, stop: 2, col: 'blue', snd: 'hit_blue', cx: e.x, cy: hb.y + hb.h * 0.5 });
        p.spList.push({ e: e, t: t }); p.spPX = x; p.spPY = y;
        R.snd(i % 2 ? 'slash_blue2' : 'slash_blue1');
      }
      if (t === p.spEnd) { p.vanish = false; p.spPX = p.spPY = null; R.snd('slash_blue4'); fx({ type: 'ring', x: p.x, y: p.y - MID, life: 12, r: 26, col: '#7af3ff' }); }      // 元の場所に戻る
      if (t === p.spEnd + 8) {      // 納刀: 斬った敵がまとめて弾ける
        G.hitstop = Math.max(G.hitstop, 5); G.flash = Math.max(G.flash, 0.15); shake(5); R.snd('special_blue');
        p.spList.forEach(function (m) {
          var q = m.e; if (q.dead) return;
          var h = hurtboxes(q)[0];
          fx({ type: 'xflash', x: q.x, y: h.y + h.h * 0.5, life: 12, col: 'blue' });
          damageEnemy(q, 20, q.x >= p.x ? 1 : -1, 3.5, { gain: 0.4, heavy: true, lift: -3, stop: 4, col: 'blue', snd: 'hit_blue_heavy', cx: q.x, cy: h.y + h.h * 0.5 });
        });
      }
      if (t >= p.spEnd + 22) { p.st = 'free'; p.vanish = false; }
    } else if (p.spKind === 'u') {      // 天翔刃: 刀を回しながら昇り、巻き込んだ敵を連れていく。てっぺんで斜め下へ 3 枚の刃
      if (t < 3) { p.vx *= 0.5; if (!wasGround) { p.vy = 0; grav = 0; } }
      else if (t === 3) { p.vy = -9.2; p.vx = p.face * 0.6; p.jumps = Math.max(p.jumps, 1); dust(p.x, p.y, 5); R.snd('slash_blue2'); }
      if (t >= 3 && t < 24) {
        grav = 0.3;
        if (t % 2 === 0) ghost(p, 8);
        if (t % 4 === 3) fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: (t >> 2) % 2 ? -p.face : p.face, a0: 1.3, a1: -1.9, r: 30, wd: 0.62, life: 8, col: 'blue', follow: p });
        spHit(p, { x: p.x - 28, y: p.y - 68, w: 56, h: 72 }, 4, 3, { dir: p.face, kb: 0.2, lift: -7.2, stop: 1, col: 'blue', snd: 'hit_blue' });
      } else if (t >= 24) {
        p.vy = Math.min(p.vy, 0.4); grav = 0.1;
        if (t === 24) {
          R.snd('slash_blue4'); shake(3);
          [[5.8, 1.6], [5, 3.6], [3.6, 5.2]].forEach(function (v) {
            G.pshots.push({ x: p.x + p.face * 10, y: p.y - 20, vx: p.face * v[0], vy: v[1], t: 0, life: 36, dmg: 7, kb: 1.2, r: 14, pierce: 2, big: false, hit: [] });
          });
          fx({ type: 'ring', x: p.x, y: p.y - MID, life: 12, r: 34, col: '#7af3ff' });
        }
        if (t >= 34) p.st = 'free';
      }
    } else {      // 蒼雨: 刃を空へ放ち、前の広い範囲へ雨のように降らせる
      if (t < 10) { p.vx *= 0.5; if (!wasGround) { p.vy = 0; grav = 0; } if (t % 2 === 0) { a = rand(0, PI * 2); part(p.x + Math.cos(a) * 20, p.y - MID + Math.sin(a) * 20, -Math.cos(a) * 1.8, -Math.sin(a) * 1.8, 11, '#7af3ff', 2, 0, true); } }
      else if (t < 26) { p.vx *= 0.7; if (!wasGround) { p.vy = Math.min(p.vy, 0.4); grav = 0.1; } }
      if (t === 10 || t === 17) {      // 2 回に分けて放つ（2 回目は少しずらして、すき間を埋める）
        R.snd(t === 10 ? 'slash_blue2' : 'slash_blue1'); fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: t === 10 ? 1.3 : -2.3, a1: t === 10 ? -2.3 : 1.3, r: 36, wd: 0.7, life: 12, col: 'blue', follow: p });
        for (i = 0; i < 9; i++) G.pshots.push({ x: p.x + p.face * 6, y: p.y - 30, vx: p.face * (0.6 + i * 0.46 + (t === 17 ? 0.23 : 0)), vy: -(6.8 - (i % 3) * 0.7), g: 0.3, rain: true, t: 0, life: 80, dmg: 8, kb: 0.6, r: 11, pierce: 2, big: false, hit: [] });
      }
      if (t >= 30) p.st = 'free';
    }
    return grav;
  }
  function startCross() {
    var p = G.pl;
    if (G.S.solo && !G.bossDefeated && R.Dungeon) { R.Dungeon.parry(); return; }      // 外伝（ひとり）: 交錯の代わりに、騎士の構え（受け流し。57_dungeon.js）
    if (G.bossDefeated || G.S.solo) return;      // ボスを倒した後・ゴールの後は出さない（クリアの画面に幕が残る）。外伝（ひとり）にも無い
    if (p.cross < 100) { R.snd('deny'); toast('交錯ゲージが足りない', '#ffb8e6'); mood('silly', p.who, 70); return; }
    if (p.chars.kurenai.down || p.chars.aoi.down) { R.snd('deny'); toast('二人そろっていないと使えない', '#ffb8e6'); return; }
    p.cross = 0; p.st = 'cross'; p.stT = 0; p.vx = 0; p.inv = 200; p.entry = false; p.flipT = 0; p.battleT = 150; p.angerT = 130;
    G.cross = { t: 0, x: p.x, y: p.y, face: p.face }; R.snd('cross');
  }
  function useItems() {
    var p = G.pl, I = R.input, c = p.chars[p.who], o = p.chars[p.who === 'kurenai' ? 'aoi' : 'kurenai'];
    if (I.hit.potion) {
      if (p.potions <= 0 || (c.hp >= c.max && (!o.down || G.S.solo))) { R.snd('deny'); }
      else {
        p.potions--; R.snd('potion');
        if (o.down && !G.S.solo) { o.down = false; o.hp = Math.round(o.max * 0.5); mood('shy', p.who === 'kurenai' ? 'aoi' : 'kurenai', 150); toast((p.who === 'kurenai' ? '蒼' : '紅') + ' が復帰した！', '#9dffb0'); }
        c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6));
        p.joyT = 50; p.joyAll = false;
        text(p.x, p.y - 40, '+HP', '#9dffb0', true); burst(p.x, p.y - MID, 16, ['#9dffb0', '#ffffff'], 2.4, 30, -0.05);
      }
    }
    if (I.hit.crystal) {
      if (p.crystals <= 0 || c.sp >= c.maxsp) R.snd('deny');
      else { p.crystals--; c.sp = Math.min(c.maxsp, c.sp + 50); p.cross = Math.min(100, p.cross + 12); R.snd('pickup'); text(p.x, p.y - 40, '+SP', '#7af3ff', true); burst(p.x, p.y - MID, 16, ['#37e6ff', '#ffffff'], 2.4, 30, -0.05); }
    }
  }
  // ---- いま表示するコマ（用意されたスプライトのどれを使うか）----
  var FR = R.frame;
  function seqFrame(who, seq, t, ground) {
    var e = seq[0];
    for (var i = 1; i < seq.length && t >= seq[i][0]; i++) e = seq[i];
    return (e[3] && !ground) ? FR(who, e[3][0], e[3][1]) : FR(who, e[1], e[2]);
  }
  // 合体技のあいだのコマ（t = 技が始まってからのフレーム数）。紅は覚醒 → 連続回転斬り、蒼は構え → 連続斬撃
  function crossFrame(who, t) {
    if (who === 'kurenai') {
      if (t < 30) return FR(who, 'awaken', Math.min(3, t >> 3));
      if (t < 90) return FR(who, 'senpu', (t >> 2) % 4);
      if (t < 106) return FR(who, 'moon', t < 98 ? 1 : 2);
      return FR(who, 'stance', 0);
    }
    if (t < 30) return FR(who, 'ougi', (t >> 3) % 2);
    if (t < 90) return FR(who, 'renjin', 1 + ((t >> 1) % 3));
    if (t < 106) return FR(who, 'flash', 2);
    return FR(who, 'stance', 0);
  }
  R.crossFrame = crossFrame;
  // 方向つきの特技のコマ
  function spFrame(p, who, K, t) {
    var k = p.spKind, n;
    if (K) {
      if (k === 'f') return t < 6 ? FR(who, 'awaken', 2) : t < 46 ? FR(who, 'senpu', (t >> 2) % 4) : t < 52 ? FR(who, 'moon', 1) : t < 58 ? FR(who, 'moon', 2) : FR(who, 'atk', 0);
      if (k === 'u') return t < 5 ? FR(who, 'atk', 1) : t < 12 ? FR(who, 'combo', 2) : t < 22 ? FR(who, 'leap', 2) : t < 28 ? FR(who, 'moon', 1) : FR(who, 'moon', 2);
      if (p.spLand < 0) return t < 6 ? FR(who, 'leap', 2) : FR(who, 'airatk', 0);
      n = t - p.spLand;
      return n < 12 ? FR(who, 'awaken', Math.min(3, n >> 2)) : n < 36 ? FR(who, 'leap', 3) : FR(who, 'land', 2);
    }
    if (k === 'f') return t < 4 ? FR(who, 'iai', 0) : t < p.spEnd + 8 ? FR(who, 'iai', 1) : t < p.spEnd + 14 ? FR(who, 'flash', 2) : FR(who, 'moon', 2);
    if (k === 'u') return t < 3 ? FR(who, 'atk', 1) : t < 24 ? FR(who, 'renjin', 1 + ((t >> 1) % 3)) : t < 28 ? FR(who, 'flash', 2) : FR(who, 'jump', 3);
    return t < 10 ? FR(who, 'ougi', (t >> 2) % 2) : t < 18 ? FR(who, 'ougi', 2) : t < 26 ? FR(who, 'ougi', 3) : FR(who, 'atk', 3);
  }
  function curFrame(p) {
    var who = p.who, K = who === 'kurenai', t = p.stT, n, S = R.STAND[who];
    R.curStand = null;      // 立ちポーズのときだけ、呼吸の指定が入る（描くときに使う）
    if (G.state === 'gameover') return FR(who, 'down', 2);      // 倒れきった形（2026-12-14 の新しいシートで、down は倒れていく順に並べた）
    if (G.state === 'clear' && p.ground) return FR(who, 'event', (G.stateT >> 4) % 4 === 3 ? 0 : 1);      // 勝利のポーズ
    if (p.st === 'attack') {
      if (p.atk.dive || (p.kusari && p.kusari.st === 'reel')) return FR(who, 'airatk', 0);      // 急降下 / 鎖をたぐって落ちる
      return seqFrame(who, p.atk.seq, t, p.ground);
    }
    if (p.st === 'special' && p.spKind && p.spKind !== 'n') return spFrame(p, who, K, t);
    if (p.st === 'special') {
      if (K) {
        if (p.slammed) { n = t - p.slamT; return n < 8 ? FR(who, 'leap', 3) : FR(who, 'spin', n < 13 ? 0 : n < 18 ? 1 : 2); }
        if (t < 8) return FR(who, 'awaken', t >> 1);
        return t < 26 ? FR(who, 'leap', 2) : FR(who, 'airatk', 0);
      }
      if (t < 24) return FR(who, 'renjin', 1 + ((t >> 1) % 3));
      return t < 26 ? FR(who, 'flash', 1) : FR(who, 'moon', t < 35 ? 2 : 1);
    }
    if (p.st === 'cross') return crossFrame(who, G.cross ? G.cross.t : 200);
    if (p.st === 'dash') return (t < 3 && p.ground) ? FR(who, 'dash', 0) : FR(who, 'dodge', t < 7 ? 0 : 1);
    if (p.st === 'hurt') return FR(who, p.hurtBig ? 'hurtbig' : 'hurt', t < 9 ? 0 : 1);
    if (p.flipT > 0) return FR(who, 'djump', 0);
    if (!p.ground) return FR(who, 'jump', p.stretchT > 3 ? 0 : p.vy < -3 ? 1 : p.vy < -0.8 ? 2 : p.vy < 2.2 ? 3 : 4);
    if (p.landT > 0) return (p.landAnim && p.landT > 4) ? FR(who, p.landAnim[0], p.landAnim[1]) : FR(who, 'land', p.landT > 4 ? 0 : p.landT > 2 ? 1 : 2);
    if (p.skidT > 0) return FR(who, 'slide', 1);
    if (Math.abs(p.vx) > 0.3) return p.dashWin > 0 ? FR(who, 'dash', 2) : FR(who, 'run', Math.floor(p.runPh) % R.SPR[who].run.length);
    if (p.stopT > 0) return FR(who, 'stop', 0);                                  // 止まるときの 1 歩
    R.curStand = p.battleT > 0 ? S.stance : S.idle;                              // 戦いのあいだは構えたまま
    return FR(who, p.battleT > 0 ? 'stance' : 'idle', R.curStand.i);
  }
  R.curFrame = curFrame;

  function doJump(p) {
    var K = p.who === 'kurenai';
    if (p.ground || p.coyote > 0) { p.vy = -7.6; p.jumps = 1; p.coyote = 0; p.stretchT = 6; p.landT = 0; p.landAnim = null; R.snd('jump'); dust(p.x, p.y, 4); }
    else if (p.jumps < 2) {      // 二段ジャンプは宙返り
      p.vy = Math.min(p.vy, -7.0); p.jumps = 2; p.flipT = FLIP; R.snd('djump');      // バネで跳ね上がった直後に押しても、勢いは落とさない
      fx({ type: 'ring', x: p.x, y: p.y, life: 12, r: 16, col: K ? '#ff7ad1' : '#7af3ff', flat: true });
      burst(p.x, p.y - 4, 6, K ? ['#ff7ad1', '#ffffff'] : ['#7af3ff', '#ffffff'], 1.8, 14);
    }
  }
  // 壁キック: 壁を蹴って、反対側へ跳ぶ（何度でも。向かい合う壁を交互に蹴れば登れる）
  function wallKick(p) {
    var d = p.wallDir, K = p.who === 'kurenai';
    p.vy = -7.0; p.vx = -d * 3.4; p.face = -d; p.wallT = 0; p.kickT = 14; p.hitWall = false; p.flipT = FLIP; p.rose = false; p.stretchT = 0;
    R.snd('djump');
    fx({ type: 'ring', x: p.x + d * 5, y: p.y - 12, life: 10, r: 14, col: K ? '#ff7ad1' : '#7af3ff' });
    burst(p.x + d * 5, p.y - 10, 6, K ? ['#ff7ad1', '#ffffff'] : ['#7af3ff', '#ffffff'], 2, 12);
  }
  function canDash(p) { return p.dashCd <= 0 && (p.ground || p.airDashed < BASE[p.who].airDash); }
  function startDash(move) {
    var p = G.pl; if (move) p.face = move;
    p.st = 'dash'; p.stT = 0; p.dashCd = BASE[p.who].dashCd; p.inv = Math.max(p.inv, 12); p.justDone = false; p.entry = false; p.flipT = 0;
    if (!p.ground) p.airDashed++; else dust(p.x, p.y, 6);
    R.snd('dash');
    fx({ type: 'thrust', x: p.x + p.face * 4, y: p.y - MID + 2, face: -p.face, life: 10, col: p.who === 'kurenai' ? 'red' : 'blue', len: 40 });
  }
  // チャージ: 攻撃ボタンを押している間、力をためる。光が体に集まり、段が上がるたびに音と光の輪
  function chargeUp(p, K) {
    p.chT++;
    var col = K ? '#ff7ad1' : '#7af3ff', lv = p.chT >= CH2 ? 2 : p.chT >= CH1 ? 1 : 0, an, r;
    if (p.chT > 10 && p.chT % (lv ? 2 : 4) === 0) {
      an = rand(0, PI * 2); r = lv === 2 ? 28 : 22;
      part(p.x + Math.cos(an) * r, p.y - MID + Math.sin(an) * r, -Math.cos(an) * r / 11, -Math.sin(an) * r / 11, 11, lv === 2 && p.chT % 4 ? '#ffffff' : col, lv ? 2 : 1, 0, true);
    }
    if (lv > p.chLv) {
      p.chLv = lv; R.snd(lv === 2 ? 'checkpoint' : 'select');
      fx({ type: 'ring', x: p.x, y: p.y - MID, life: 14, r: lv === 2 ? 34 : 24, col: lv === 2 ? '#ffffff' : col });
      if (lv === 2) burst(p.x, p.y - MID, 10, [col, '#ffffff'], 2.2, 16);
    }
    if (lv === 2 && p.chT % 16 === 0) fx({ type: 'ring', x: p.x, y: p.y - 1, life: 12, r: 18, col: col, flat: true });
  }
  // ためた力を放てるか（ふつうの攻撃の途中なら、打ち切れる時刻を過ぎていること）
  function canCharge(p) {
    if (p.st === 'free' || p.st === 'dash') return true;
    var a = p.atk;
    return p.st === 'attack' && !a.dive && !a.kusari && !a.charge && p.stT >= Math.min(a.cancel, a.h1 + 2);
  }
  function startCharge(p, lv) {
    var K = p.who === 'kurenai', col = K ? '#ff7ad1' : '#7af3ff', a = chgAtk(p.who, lv);
    var move = (R.input.down.right ? 1 : 0) - (R.input.down.left ? 1 : 0);
    if (move) p.face = move;
    startAttack(a); p.entry = false;
    if (!K) p.inv = Math.max(p.inv, 20);      // 蒼は、斬り抜ける間は無敵
    fx({ type: 'xflash', x: p.x, y: p.y - MID, life: 12, col: K ? 'red' : 'blue' });
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 16, r: lv === 2 ? 44 : 30, col: col });
    if (lv === 2) { R.snd(K ? 'special_red' : 'special_blue'); text(p.x, p.y - 48, (G.S.solo && K ? '黒月旋' : a.name) + '！', K ? '#ff9ad8' : '#7af3ff', true); G.hitstop = Math.max(G.hitstop, 3); G.flash = Math.max(G.flash, 0.18); }
  }
  // いま出せる遠距離攻撃（地上 / 空中 / 空中で↓）。空中では、一度の滞空で撃てる回数に限りがある
  function shotOf(p, down) {
    var T = ATK[p.who];
    if (p.ground) return T.s[0];
    if (p.airShot >= T.airShots) return null;
    return down ? T.asd : T.as;
  }
  // 次につなぐ攻撃を決める（buf: 'atk' / 'down' / 'shot'）
  function nextAttack(p, a, buf) {
    var T = ATK[p.who];
    if (buf === 'shot') return (p.ground && a.nextS !== undefined) ? a.nextS : shotOf(p, R.input.down.down);      // 蒼は 3 発まで続けて撃てる
    if (buf === 'down') return p.ground ? (a === T.up ? null : T.up) : T.dive;
    if (!p.ground) return a.air ? a.nextA : (p.airAtk < T.a.length ? T.a[0] : null);
    if (a.air) return T.g[0];
    return a.nextA;
  }
  // 急降下の着地: まわりに衝撃波
  function diveLand(p, a, mult) {
    var red = p.who === 'kurenai', rad = a.rad, area = { x: p.x - rad, y: p.y - 40, w: rad * 2, h: 46 };
    shake(red ? 9 : 4); G.hitstop = Math.max(G.hitstop, red ? 6 : 2); R.snd(red ? 'special_red' : 'land');
    dust(p.x, p.y, red ? 14 : 8); fx({ type: 'crack', x: p.x + p.face * 6, y: p.y, life: 20 });
    fx({ type: 'ring', x: p.x, y: p.y - 2, life: 16, r: rad, col: red ? '#ff7ad1' : '#7af3ff', flat: true });
    if (red) fx({ type: 'quake', x: p.x, y: p.y, life: 24, face: p.face, n: 3 });
    G.enemies.forEach(function (e) {
      if (e.dead) return;
      var hbs = hurtboxes(e);
      for (var j = 0; j < hbs.length; j++) if (R.overlap(area, hbs[j])) {
        damageEnemy(e, a.land * mult, e.x >= p.x ? 1 : -1, 3, { heavy: red, lift: red ? -5 : -3.4, weak: hbs[j].weak, stop: 2, cx: clamp(p.x, hbs[j].x, hbs[j].x + hbs[j].w), cy: hbs[j].y + hbs[j].h * 0.7, col: red ? 'gold' : 'blue', snd: red ? 'hit_red_heavy' : 'hit_blue' });
        break;
      }
    });
    p.st = 'free'; p.landT = red ? 12 : 6; p.landAnim = red ? ['leap', 3] : null; p.entry = false; p.vx = 0;      // 紅は着地で光の柱が立つ
  }

  // ---- 遠距離攻撃 ----
  // 蒼: 三日月の刃を 1 枚飛ばす
  function fireShot(p, a) {
    var s = a.shot, x = p.x + p.face * s.dx, y = p.y + s.y;
    G.pshots.push({ x: x, y: y, vx: p.face * s.vx, vy: s.vy, t: 0, life: s.life, dmg: s.dmg, kb: a.kb || 0.5, r: s.r, pierce: s.pierce, big: !!s.big, hit: [] });
    if (a.back) p.vx = -p.face * a.back;      // 撃った反動で、少し下がる（間合いを保つ）
    fx({ type: 'ring', x: x, y: y, life: 8, r: s.r + 5, col: '#7af3ff' });
    if (s.big) { fx({ type: 'thrust', x: p.x, y: y, face: p.face, life: 9, col: 'blue', len: 70 }); shake(2); }
  }
  function updPShots() {
    var i, j, k, s, e, hb, parts;
    for (i = 0; i < G.pshots.length; i++) {
      s = G.pshots[i]; s.t++; if (s.g) s.vy = Math.min(7, s.vy + s.g); s.x += s.vx; s.y += s.vy;      // g = 落ちてくる刃（蒼雨）
      hb = { x: s.x - s.r * 0.8, y: s.y - s.r * 0.75, w: s.r * 1.6, h: s.r * 1.5 };
      for (j = 0; j < G.enemies.length && !s.dead && !(s.rain && s.vy < 0); j++) {      // 蒼雨の刃は、昇っている間は当たらない（落ちてきて当たる）
        e = G.enemies[j];
        if (e.dead || s.hit.indexOf(e) >= 0) continue;
        parts = hurtboxes(e);
        for (k = 0; k < parts.length; k++) {
          if (!R.overlap(hb, parts[k])) continue;
          s.hit.push(e);
          damageEnemy(e, s.dmg, R.sign(s.vx) || 1, s.kb, { heavy: s.big, weak: parts[k].weak, stop: s.big ? 3 : 1, gain: 0.5, col: 'blue', snd: s.big ? 'hit_blue_heavy' : 'hit_blue',
            cx: clamp(s.x, parts[k].x, parts[k].x + parts[k].w), cy: clamp(s.y, parts[k].y, parts[k].y + parts[k].h) });
          if (--s.pierce <= 0) s.dead = true;
          break;
        }
      }
      openChests(hb);
      // 地面・壁に当たるか、飛びきったら消える
      var wall = false, S = G.S.solids;
      for (j = 0; j < S.length; j++) if (R.overlap({ x: s.x - 2, y: s.y - 2, w: 4, h: 4 }, S[j])) wall = true;
      if (wall || (G.S.deep ? inSolid(s.x, s.y) : s.y >= GY - 1 && groundAt(s.x))) { s.dead = true; burst(s.x, Math.min(s.y, GY - 2), 5, ['#7af3ff', '#ffffff'], 2, 12, 0.05); }
      if (s.t >= s.life || s.x < G.cam.x - 60 || s.x > G.cam.x + R.W + 60) s.dead = true;
      if (!s.dead && s.t % 2 === 0) part(s.x - s.vx * 1.5 + rand(-2, 2), s.y + rand(-s.r * 0.6, s.r * 0.6), -s.vx * 0.08, rand(-0.2, 0.2), 9, s.t % 4 ? '#6ae8ff' : '#ffffff', 1, 0, true);
    }
    G.pshots = G.pshots.filter(function (q) { return !q.dead; });
  }
  // 紅: 鎖鎌。伸びる → 止まる → 戻る。戻るとき、当てた敵を手元へ引きずり寄せる。
  // 空中（pull）では、地面か敵に打ち込んだら、鎖をたぐってそこへ落ちる（着地は急降下と同じ衝撃波）。
  // p.kusari = { st: 'out' / 'hold' / 'back' / 'reel' / 'done', t, len: いまの長さ, hits: 当てた敵, spin: 鎌の回転, ax・ay: 打ち込んだ所 }
  // 戻り値 = このフレームの重力
  // ---- 縦のステージの仕掛け ----
  // 鎖の楔: 紅の鎖鎌を引っかけて、たぐり寄せる輪。RANGE = 届く距離、HANG = 着いたときの足と楔の高さの差、POP = 着いて跳ね上がる速さ
  var RING_RANGE = 170, RING_HANG = 22, RING_POP = -6.8, RING_PULL = 9;
  function ringFor(p) {
    var L = G.rings || [], best = null, bd = RING_RANGE, i, r, dx, dy, d;
    if (p.who !== 'kurenai') return null;
    for (i = 0; i < L.length; i++) {
      r = L[i]; dx = r.x - p.x; dy = r.y - (p.y - 20); d = Math.sqrt(dx * dx + dy * dy);
      if (r.y < p.y - 24 && dx * p.face >= -24 && d < bd) { bd = d; best = r; }
    }
    return best;
  }
  R.ringFor = function () { return G.pl ? ringFor(G.pl) : null; };      // 描画用: いま投げたら引っかかる楔（光らせる）
  // 上昇気流・崩れる足場・レーザー柵（毎フレーム）
  function updGimmicks() {
    var p = G.pl, i, f, c, L, on, ph, pb = box(p);
    // 初めて画面に入った仕掛けは、1 度だけ使い方を出す
    if (!G.tHint) G.tHint = {};
    [['wall', G.S.walls && G.S.walls.map(function (w) { return { x: w[0], y: w[1] + w[3] - 20 }; }), '縦穴 ― 壁に寄って、ジャンプで壁キック！'],
      ['crumble', G.crumbles, '崩れる足場 ― 乗ったら、すぐ次へ！'], ['fan', G.fans, '上昇気流 ― 入ると体が浮く。出口へ寄せて降りよう'],
      ['ring', G.rings, G.S.solo ? '鎖の楔 ― 遠距離の鎖で引っかけて、たぐり寄せる' : '鎖の楔 ― 紅の鎖鎌（遠距離）で引っかけて、たぐり寄せる'], ['laser', G.lasers, 'レーザー柵 ― 点滅したら、まもなく点く']].forEach(function (h) {
      if (G.tHint[h[0]] || !h[1]) return;
      if (h[1].some(function (o) { return onScreen(o.x, -20, o.y) && o.y + G.cam.y > 20; })) { G.tHint[h[0]] = true; toast(h[2], '#ffe04a'); }
    });
    for (i = 0; i < (G.fans || []).length; i++) {
      f = G.fans[i];
      if (p.x > f.x && p.x < f.x + f.w && p.y > f.y && p.y - 8 < f.y + f.h && p.st !== 'dash') {
        p.vy = Math.max(FAN_MAX, p.vy - FAN_ACC); p.rose = true; if (p.ground && p.vy < 0) { p.ground = false; p.coyote = 0; }
        if (G.t % 3 === 0) part(p.x + rand(-6, 6), p.y + 2, rand(-0.3, 0.3), rand(-2.4, -1.2), 10, '#c0f8ff', 1, 0, true);
      }
    }
    for (i = 0; i < (G.crumbles || []).length; i++) {
      c = G.crumbles[i];
      if (c.gone > 0) { if (--c.gone === 0) { c.t = 0; c.y = c.y0; burst(c.x + c.w / 2, c.y, 6, ['#ffd36a', '#ffffff'], 1.4, 12); } continue; }
      if (c.t > 0) { if (++c.t > CRUMBLE_T) { c.gone = CRUMBLE_BACK; R.snd('hit_heavy'); for (var k = 0; k < 8; k++) part(c.x + rand(0, c.w), c.y + rand(0, 6), rand(-0.6, 0.6), rand(0.5, 2), 30, k % 2 ? '#8a6040' : '#c89060', 2, 0.25); } }
      else if (p.ground && Math.abs(p.y - c.y) < 1.5 && p.x + p.w / 2 > c.x && p.x - p.w / 2 < c.x + c.w) { c.t = 1; R.snd('land'); }
    }
    for (i = 0; i < (G.lasers || []).length; i++) {
      L = G.lasers[i]; ph = (G.time + L.off) % L.per; on = ph >= L.per * 0.5;
      L.warn = !on && ph >= L.per * 0.5 - 20; L.on = on;
      if (on && p.inv <= 0 && R.overlap(pb, { x: L.x, y: L.y - 2, w: L.w, h: 4 })) { hurtPlayer(10, p.x < L.x + L.w / 2 ? -1 : 1, false); if (G.S.stealth && R.Stealth) R.Stealth.alarm('センサーに触れた！'); }      // 潜入のステージでは、警報も鳴る
    }
  }
  var FAN_ACC = 0.85, FAN_MAX = -4.6, CRUMBLE_T = 36, CRUMBLE_BACK = 150;
  function kusariHead(p, a) {
    var k = a.kusari, q = p.kusari;
    if (q.ring) return [q.ring.x, q.ring.y];
    if (q.st === 'reel') return [q.ax, q.ay - 4];
    return [p.x + q.face * (9 + Math.cos(k.ang) * q.len), p.y + k.hy + Math.sin(k.ang) * q.len];
  }
  function kusari(p, a, mult, grav) {
    var k = a.kusari, q = p.kusari, air = !!k.pull, i, e, r, h, hb, parts, j;
    if (p.ground) p.vx *= 0.8;
    if (p.stT < a.h0) {      // 振りかぶり（空中では、一瞬止まる）
      if (air) { p.vx *= 0.85; p.vy = Math.min(p.vy, 0.4); return 0.1; }
      return grav;
    }
    if (!q) {
      q = p.kusari = { st: 'out', t: 0, age: 0, len: 0, face: p.face, hits: [], spin: 0, ax: 0, ay: 0 };
      // 鎖の楔（縦のステージ）: 前方〜真上の近くに楔があれば、鎌を引っかけて、楔までたぐり寄せる
      var rg = ringFor(p);
      if (rg) {
        q.st = 'reel'; q.t = 0; q.ring = rg; q.ax = rg.x; q.ay = rg.y + RING_HANG; rg.t = 0;
        R.snd('hit_red'); shake(2); fx({ type: 'spark', x: rg.x, y: rg.y, life: 10, size: 16, col: 'gold' });
        return 0;
      }
    }
    q.t++; q.age++;
    if (q.st === 'reel') {      // 鎖をたぐって、打ち込んだ所へ落ちる
      var dx = q.ax - p.x, dy = q.ay - p.y, d = Math.sqrt(dx * dx + dy * dy);
      if (q.ring && (d < 14 || q.t > 50)) {      // 楔に着いた: 跳ね上がる（二段ジャンプと空中ダッシュが戻る）
        p.kusari = null; p.st = 'free'; p.entry = false; p.buf = false; p.vy = RING_POP; p.vx = q.face * 1.2; p.jumps = 1; p.airDashed = 0; p.airShot = 0; p.airAtk = 0; p.rose = true; p.flipT = FLIP;
        R.snd('djump'); burst(q.ring.x, q.ring.y, 10, ['#ffd36a', '#ffffff', '#ff7ad1'], 2.4, 16);
        fx({ type: 'ring', x: q.ring.x, y: q.ring.y, life: 14, r: 22, col: '#ffd36a' });
        return 0.45;
      }
      if (d < 14 || q.t > 44) { p.vx *= 0.3; p.vy = 9; q.st = 'done'; return 0; }      // 着いた（空中の敵なら、そこから真下へ）
      var sp = q.ring ? RING_PULL : k.pull;
      p.vx = dx / d * sp; p.vy = dy / d * sp; q.len = d;
      if (p.stT % 2 === 0) ghost(p, 9);
      if (a.box) hitEnemies(p, a, mult);      // 地上の鎖鎌（楔へたぐるとき）は、体に当たりがない
      return 0;
    }
    if (q.st === 'done') return air ? 0.45 : grav;
    q.spin += 0.66;
    if (q.st === 'out') {
      q.len = k.len * (1 - Math.pow(1 - Math.min(1, q.t / k.out), 2));
      if (q.t >= k.out) { q.st = air ? 'back' : 'hold'; q.t = 0; q.len0 = q.len; }
    } else if (q.st === 'hold') {
      if (q.t >= k.hold) {      // 引き戻す: 当てた敵を、目の前まで引きずる
        q.st = 'back'; q.t = 0; q.len0 = q.len; R.snd('dash');
        q.hits.forEach(function (rec) {
          var en = rec.e, D = p.x + q.face * 32 - en.x;
          if (en.dead || en.armor || Math.abs(D) < 10 || Math.abs(D) > 180) return;
          en.vx = clamp(D * 0.14, -16, 16); en.st = 'hurt'; en.stT = 0;
          burst(en.x, en.y - en.h * 0.5, 5, ['#ff8ad0', '#ffffff'], 2, 12, 0.05);
        });
      }
    } else if (q.st === 'back') {
      q.len = q.len0 * (1 - R.ease(Math.min(1, q.t / k.back)));
      if (q.t >= k.back) { q.st = 'done'; q.len = 0; q.missed = true; if (!air) dust(p.x + q.face * 8, p.y, 3); }      // missed = 何にも刺さらずに戻った
    }
    if (q.st === 'done') return air ? 0.45 : grav;
    // 鎌の頭の当たり（同じ敵には、少し間をあけて 3 回まで）
    h = kusariHead(p, a); hb = { x: h[0] - 14, y: h[1] - 14, w: 28, h: 28 };
    var struck = false;
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i]; if (e.dead) continue;
      parts = hurtboxes(e);
      for (j = 0; j < parts.length; j++) {
        if (!R.overlap(hb, parts[j])) continue;
        r = null; q.hits.forEach(function (rec) { if (rec.e === e) r = rec; });
        if (!r) { r = { e: e, n: 0, t: -99 }; q.hits.push(r); }
        if (r.n < 3 && q.age - r.t >= 8) {
          var keep = e.vx;
          r.n++; r.t = q.age;
          damageEnemy(e, a.dmg * mult, q.face, a.kb, { weak: parts[j].weak, stop: a.stop, gain: 0.6, chain: true, col: 'gold', snd: 'hit_red', cx: clamp(h[0], parts[j].x, parts[j].x + parts[j].w), cy: clamp(h[1], parts[j].y, parts[j].y + parts[j].h) });
          if (q.st === 'back' && !e.armor && !e.dead) e.vx = keep;      // 引きずっている最中は、当たっても押し戻さない
        }
        struck = true; break;
      }
    }
    openChests(hb);
    if (air) {
      // 地面か敵に刺さったら、たぐり寄せに移る
      var top = floorAt(h[0], G.S.dun || G.S.deep ? h[1] - 10 : undefined), onGround = top !== null && h[1] >= top - 3;
      if (q.st === 'out' && (struck || onGround)) {
        q.st = 'reel'; q.t = 0; q.ax = h[0]; q.ay = Math.min(h[1] + 4, top === null ? GY : top);
        R.snd('hit_red'); shake(3); fx({ type: 'spark', x: q.ax, y: q.ay - 4, life: 10, size: 16, col: 'gold' });
        if (onGround) dust(q.ax, top, 6);
        return 0;
      }
      p.vx *= 0.85; p.vy = Math.min(p.vy, 0.5);
      return 0.1;      // 投げている間は、空中に止まる
    }
    return grav;
  }
  // 描画用: 鎖の両端と鎌の回転（鎖鎌を出していなければ null）
  R.kusariView = function () {
    var p = G.pl, a = p.atk, q = p.kusari, h;
    if (p.st !== 'attack' || !a || !a.kusari || !q || q.st === 'done' || q.len < 3) return null;
    h = kusariHead(p, a);
    return { x0: p.x + q.face * 9, y0: p.y + a.kusari.hy, x1: h[0], y1: h[1], spin: q.st === 'reel' ? 0.6 * q.face : q.spin * q.face, stuck: q.st === 'reel' };
  };

  function updPlayer() {
    var p = G.pl, I = R.input, K = p.who === 'kurenai', T = ATK[p.who], B = BASE[p.who], a, nx;
    var move = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), speed = B.speed;
    var jumpHit = I.hit.jump || I.hit.up, jumpHeld = I.down.jump || I.down.up, wasGround = p.ground, grav = 0.45;
    if (G.S.stealth && R.Stealth) speed *= R.Stealth.sneak(p, I);      // 潜入のステージ: ↓ を押したまま = しゃがんで、そっと歩く
    p.animT++;
    ['inv', 'dashCd', 'switchCd', 'drop', 'hurtFlash', 'flipT', 'landT', 'stretchT', 'dashWin', 'justCd', 'battleT', 'angerT', 'hurtFaceT', 'joyT', 'stopT', 'wallT', 'kickT', 'counterT'].forEach(function (k) { if (p[k] > 0) p[k]--; });
    if (p.counterT > 0 && G.t % 3 === 0) part(p.x + rand(-9, 9), p.y - rand(2, 34), rand(-0.3, 0.3), rand(-1.4, -0.5), 14, G.t % 2 ? '#ffe04a' : '#ffffff', 2, 0, true);      // 反撃の構えの間は、体から金色の光が立つ
    if (p.mood && --p.mood.t <= 0) p.mood = null;
    if (p.st !== 'special') p.vanish = false;      // 瞬影斬で消えた姿は、技が終われば必ず戻す
    if (p.rhythm > 0 && p.st !== 'attack' && --p.rhythmT <= 0) p.rhythm = 0;      // 攻撃をやめてしばらくたつと、リズムは途切れる
    var anyKey = false, ik; for (ik in I.down) if (I.down[ik]) { anyKey = true; break; }
    p.idleT = anyKey || p.st !== 'free' ? 0 : p.idleT + 1;      // 何も押さずに立っている時間（顔がぼんやりしてくる）
    if (p.st !== 'free') p.running = false;
    // 待機中の回復
    ['kurenai', 'aoi'].forEach(function (k) { var q = p.chars[k]; if (q.down) return; q.sp = Math.min(q.maxsp, q.sp + (k === p.who ? 0.03 : 0.07)); if (k !== p.who) q.hp = Math.min(q.max, q.hp + 0.025); });
    // チャージ: ふつうに動いている間・攻撃の途中・ダッシュ中に、攻撃ボタンを押し続けるとたまる。
    //   離したら放つ（すぐ出せないときは、少しの間だけ待って出す）。やられ・技・交代などで押したままのときは、消える
    if (I.down.attack && (p.st === 'free' || p.st === 'dash' || (p.st === 'attack' && !p.atk.charge))) chargeUp(p, K);
    else if (p.chT > 0) { if (p.chLv > 0 && !I.down.attack) { p.chQ = p.chLv; p.chQT = 24; } p.chT = 0; p.chLv = 0; }
    if (p.chQ > 0) { if (canCharge(p)) { startCharge(p, p.chQ); p.chQ = 0; } else if (--p.chQT <= 0) p.chQ = 0; }

    if (p.st === 'free') {
      var acc = p.ground ? (K ? 0.5 : 0.8) : 0.36;
      if (p.ground && move && Math.abs(p.vx) > 1.5 && move !== R.sign(p.vx)) { if (p.skidT <= 0) dust(p.x, p.y, 4); p.skidT = 7; acc = 0.8; }      // 切り返し
      else if (p.skidT > 0) p.skidT--;
      // 壁ずり: 空中で壁に体を預けている間は、落ちるのがゆっくりになる。そこでジャンプを押すと壁キック
      if (!p.ground && p.hitWall && p.wallSide) {
        p.wallT = 8; p.wallDir = p.wallSide;
        if (p.vy > 1.3) { p.vy = 1.3; if (G.t % 5 === 0) part(p.x + p.wallDir * 5, p.y - 8, -p.wallDir * rand(0.2, 0.8), rand(-0.6, 0.1), 12, '#a39bd0', 2, 0.02); }
      }
      var mv = p.kickT > 0 && move === p.wallDir ? 0 : move;      // 蹴った直後は、同じ壁へは戻れない
      if (!(p.kickT > 0 && !p.ground)) p.vx += clamp(mv * speed - p.vx, -acc, acc);      // 蹴り出した勢いは、しばらく保つ（反対の壁まで届くように）
      if (mv) p.face = mv;
      if (p.ground && Math.abs(p.vx) > 0.3) {
        var RN = RUN[p.who], ph0 = Math.floor(p.runPh);
        if (!p.running) { p.running = true; p.stopT = 0; p.runPh = ph0 = RN.start; }      // 走り出しは、地面を蹴る姿勢から
        p.runPh = (p.runPh + Math.abs(p.vx) * RN.rate / RN.w[ph0]) % RN.w.length;
        if (Math.floor(p.runPh) === 0 && ph0 !== 0 && Math.abs(p.vx) > 1.2) {             // 足が着くたびに、小さな土ぼこり
          part(p.x + p.face * 3, p.y - 1, -p.face * rand(0.3, 0.9), rand(-0.7, -0.2), rand(9, 14), '#8078b8', 2, 0.02);
          part(p.x + p.face * 1, p.y - 1, -p.face * rand(0.1, 0.5), rand(-0.5, -0.1), rand(8, 12), '#655e9e', 1, 0.02);
        }
        if (!K && Math.abs(p.vx) > 2.6 && G.t % 5 === 0) ghost(p, 7, { faint: true });      // 蒼は走るだけで残像が出る
      } else {
        if (p.running && p.ground && !move && p.skidT <= 0) p.stopT = 7;                  // 止まるときは、足をそろえる 1 歩をはさむ
        p.running = false;
      }
      if (jumpHit) { if (I.down.down && p.ground && onPlat(p) && !(G.S.goal && G.arena)) { p.drop = 10; p.y += 2; } else if (!p.ground && p.coyote <= 0 && p.wallT > 0) wallKick(p); else doJump(p); }      // てっぺんのボス戦では、足場をすり抜けて下りられない（落ちてしまうので）
      if (!jumpHeld && p.vy < -3 && !p.rose) p.vy = -3;
      if (I.hit.attack) {
        if (I.down.down) startAttack(p.ground ? T.up : T.dive);              // ↓+攻撃: 斬り上げ / 急降下
        else if (p.dashWin > 0) startAttack(T.dash);                         // ダッシュ直後: ダッシュ斬り
        else startAttack(p.ground ? T.g[0] : T.a[0]);
      }
      else if (I.hit.shot) { if ((a = shotOf(p, I.down.down))) startAttack(a); }      // 遠距離: 紅は鎖鎌、蒼は飛ぶ斬撃
      else if (I.hit.special) startSpecial();
      else if (I.hit.dash && canDash(p)) startDash(move);
      if (I.hit.switch) doSwitch();
      if (I.hit.cross) startCross();
      useItems();
    } else if (p.st === 'attack') {
      a = p.atk; p.stT++;
      var mult = p.entry ? (p.chain ? 1.5 : 1.2) : 1, open = p.stT >= a.h0;
      if (!p.sndDone && p.stT > (a.sndAt != null ? a.sndAt : a.h0 - 5)) { p.sndDone = true; R.snd(a.snd); }      // 風切り音は振り抜く直前に
      if (a.dive) {
        if (p.stT < a.h0) { p.vx *= 0.8; p.vy = Math.min(p.vy, 0.4); grav = 0.1; }      // 一瞬ためてから落ちる
        else {
          p.vy = 9.6; p.vx = p.face * 1.4; grav = 0;
          if (p.stT % 2 === 0) ghost(p, 9);
          hitEnemies(p, a, mult);
        }
      } else if (a.kusari) {
        grav = kusari(p, a, mult, grav);      // 紅の鎖鎌
      } else {
        if (a.slide && p.stT <= a.h1 + 2) {                                  // 滑り込みながら斬る
          p.vx = p.face * a.slide * Math.max(0.25, 1 - p.stT / (a.h1 + 4));
          if (!p.ground) { p.vy = 0; grav = 0; }
          if (p.stT % 2 === 0) ghost(p, 10);
        } else if (p.ground) p.vx *= 0.84;
        else p.vx += clamp(move * speed * 0.8 - p.vx, -0.25, 0.25);
        if (a.air && p.airAtk <= T.a.length && p.stT < a.h1 + 3) grav = 0.16;          // 空中コンボの間はふわりと浮く
        if (a.hover && p.stT < 9) grav = 0.14;                                         // 空中で撃つ間も、ふわりと浮く
        if (a.shot && p.stT === a.shot.at) fireShot(p, a);                             // 蒼の飛ぶ斬撃
        if (a.hopAt && p.stT === a.hopAt && p.ground) { p.vy = a.hop; dust(p.x, p.y, 6); }      // 大鎌落とし: 跳び上がって
        if (a.slamAt && p.stT === a.slamAt && !p.ground) p.vy = 6.5;                             //               一気に落ちる
        if (a.scrape && p.stT === a.h0 - 2 && p.ground) { dust(p.x + p.face * 8, p.y, 4); burst(p.x + p.face * 12, p.y - 2, 6, ['#ffd36a', '#ffffff', '#ff7ad1'], 2.4, 12, 0.1); }      // 刃が地面を擦る
        if (p.stT >= a.h0 - 2 && !p.fxDone) { p.fxDone = true; if (!a.fxs) slashFx(p, a, p.entry, a.fx); if (a.heavy) ghost(p, 10); }
        if (a.fxs) for (var fi = 0; fi < a.fxs.length; fi++) if (p.stT === a.fxs[fi][0]) slashFx(p, a, p.entry, a.fxs[fi].slice(1));
        if (a.rise && p.stT === a.h0) { p.vy = a.rise; p.jumps = Math.max(p.jumps, 1); p.rose = true; dust(p.x, p.y, 5); }
        if (a.rehit && p.stT === a.rehit) p.hitSet = [];
        if (a.rehits && a.rehits.indexOf(p.stT) >= 0) p.hitSet = [];      // チャージ攻撃: 何度も当たる
        if (a.box && open && p.stT <= a.h1) hitEnemies(p, a, mult);
        if (G.style && G.style.rank >= 5 && open && p.stT <= a.h1 + 2 && p.stT % 3 === 0) ghost(p, 8, { faint: true });      // ランク S 以上: 振っている間、残像を引く
        if (a.shock && p.stT === (a.shockAt || a.h0 + 1) && p.ground) {
          shake(a.fin ? 8 : 5); dust(p.x + p.face * 30, p.y, 12); R.snd('slam_red'); fx({ type: 'crack', x: p.x + p.face * 32, y: p.y, life: 22 });
          if (a.quake) fx({ type: 'quake', x: p.x + p.face * 30, y: p.y, life: 24, face: p.face, n: a.quake });
        }
      }
      if (I.hit.attack && p.stT > 2) { if (!p.buf) p.bufJust = beatOk(p, a); p.buf = I.down.down ? 'down' : 'atk'; }      // リズムは、最初に押した時だけで判定
      if (I.hit.shot && p.stT > 2) p.buf = 'shot';
      var locked = !!a.kusari && p.stT < a.cancel;      // 鎖鎌は、投げたら戻るまで動けない（大振りの代わりに、ひるまない）
      if (a.dive || (a.kusari && a.kusari.pull)) {
        if (p.ground && p.stT >= a.h0) diveLand(p, a, mult);
        else if (p.stT >= a.dur || (a.kusari && p.kusari && p.kusari.missed)) { p.st = 'free'; p.entry = false; }      // 空中の鎖鎌が外れて戻ったら、すぐ動ける（穴の上で落ちるだけにならない）
      }
      else if (I.hit.switch && open) doSwitch();
      else if (!locked && I.hit.dash && open && canDash(p)) startDash(move);
      else if (!locked && I.hit.special && open) startSpecial();
      else if (I.hit.cross) startCross();
      else if (!locked && jumpHit && open && (p.hitSet.length > 0 || p.stT >= a.cancel) && (p.ground || p.jumps < 2)) { p.st = 'free'; p.entry = false; doJump(p); }      // ジャンプで打ち切る
      else if (p.buf && p.stT >= (p.buf === 'down' ? Math.min(a.cancel, a.h1) : a.cancel) && (nx = nextAttack(p, a, p.buf))) {      // ↓+攻撃（斬り上げ・急降下）は早めに出せる
        var beat = p.buf === 'atk' && !nx.shot && !nx.dive ? (p.bufJust ? 1 : -1) : 0;
        p.entry = false; if (move) p.face = move; startAttack(nx);
        if (beat) beatStep(p, beat > 0);
      }
      else if (a.walk && p.stT >= a.walk && move) { p.st = 'free'; p.entry = false; }
      else if (p.stT >= a.dur) { p.st = 'free'; p.entry = false; }
      else if (a.air && p.ground && p.stT > a.h1) { p.st = 'free'; p.entry = false; p.landT = 4; }
    } else if (p.st === 'dash') {
      p.stT++; p.vx = p.face * B.dash * (p.stT < 9 ? 1 : 0.72); p.vy = wasGround ? 0.01 : 0; grav = 0;      // 地上では、わずかに押しつけて接地を保つ
      if (p.stT % 2 === 0) ghost(p, 12);
      if (I.hit.attack) startAttack(I.down.down && !p.ground ? T.dive : T.dash);
      else if (I.hit.shot && (a = shotOf(p, I.down.down))) startAttack(a);      // ダッシュから、そのまま遠距離攻撃
      else if (I.hit.switch) doSwitch();
      else if (jumpHit && (p.ground || p.jumps < 2)) { p.st = 'free'; doJump(p); }      // ダッシュジャンプ: 勢いを残して跳ぶ
      else if (p.stT >= 11) { p.st = 'free'; p.dashWin = 6; p.vx = p.face * speed * 1.25; }
    } else if (p.st === 'hurt') {
      p.stT++; if (p.ground) p.vx *= 0.85;
      // 受け身: 空中でやられても、ジャンプで立て直せる（二段ジャンプが残っているとき）。少し早く押したぶんも覚えておく
      if (jumpHit) p.ukemi = 9; else if (p.ukemi > 0) p.ukemi--;
      if (p.ukemi > 0 && !p.ground && p.jumps < 2 && p.stT >= (p.hurtBig ? 14 : 10)) { p.st = 'free'; p.ukemi = 0; p.vx *= 0.4; doJump(p); p.rose = true; G.ukemiKnow = true; text(p.x, p.y - 38, '受け身', '#7af3ff'); }      // rose = 早くボタンをはなしても、低くならない
      else if (p.stT >= 20) { p.st = 'free'; if (p.ukemi > 0) doJump(p); p.ukemi = 0; }
    } else if (p.st === 'special') {
      p.stT++;
      if (p.spKind && p.spKind !== 'n') grav = K ? updSpecialRed(p, grav, wasGround) : updSpecialBlue(p, grav, wasGround);
      else if (K) {      // 紅蓮砕: 力をためて（覚醒）、跳び上がり、地面を叩き割る
        if (p.stT < 8) {
          p.vx *= 0.6; if (!wasGround) { p.vy = 0; grav = 0; }
          part(p.x + rand(-10, 10), p.y - rand(0, 30), 0, rand(-1.8, -0.6), 16, p.stT % 2 ? '#ff7ad1' : '#ffffff', 2, 0, true);
        }
        else if (p.stT === 8) { p.vy = -5.6; p.vx = p.face * 1.3; R.snd('slash_red3'); dust(p.x, p.y, 6); }
        else if (p.stT < 26) p.vx = p.face * 1.2; else p.vx *= 0.7;
        if (p.stT === 26) p.vy = 9;
        if (p.stT > 26 && p.ground && !p.slammed) {
          p.slammed = true; p.slamT = p.stT; shake(12); G.hitstop = 7; R.snd('special_red'); G.flash = 0.35;
          fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: -2.6, a1: 1.2, r: 62, wd: 1.3, life: 16, col: 'red', follow: p });
          fx({ type: 'quake', x: p.x, y: p.y, life: 34, face: p.face });
          for (var i = 0; i < G.enemies.length; i++) {
            var e = G.enemies[i]; if (e.dead) continue;
            var hbs = hurtboxes(e), hitIt = false;
            for (var j = 0; j < hbs.length; j++) if (R.overlap({ x: p.x - 108, y: p.y - 74, w: 216, h: 84 }, hbs[j])) hitIt = hbs[j];
            if (hitIt) damageEnemy(e, 60, e.x >= p.x ? 1 : -1, 4, { heavy: true, lift: -5.5, weak: hitIt.weak, cx: clamp(p.x, hitIt.x, hitIt.x + hitIt.w), cy: hitIt.y + hitIt.h * 0.6, snd: 'hit_red_heavy' });
          }
        }
        if (p.stT >= 62 || (p.slammed && p.stT >= p.slamT + 24)) { p.st = 'free'; p.slammed = false; }
      } else {      // 蒼刃閃: 一直線に駆け抜けて切り刻む（一発は軽いが、何度も当たる）
        if (p.stT < 24) {
          p.vx = p.face * 9; p.vy = wasGround ? 0.01 : 0; grav = 0;
          if (p.stT % 2 === 0) ghost(p, 14);
          if (p.stT % 3 === 0) fx({ type: 'thrust', x: p.x - p.face * 20, y: p.y - MID + rand(-7, 7), face: p.face, life: 10, col: 'blue', len: 80 });
          var hb = { x: p.x - 32, y: p.y - 42, w: 64, h: 46 };
          G.enemies.forEach(function (e) {
            if (e.dead) return;
            var id = G.enemies.indexOf(e), last = p.spHits[id] || -99, hbs = hurtboxes(e);
            if (p.stT - last < 4) return;
            for (var j = 0; j < hbs.length; j++) if (R.overlap(hb, hbs[j])) { p.spHits[id] = p.stT; damageEnemy(e, 5, p.face, 0.5, { col: 'blue', weak: hbs[j].weak, stop: 1, cx: clamp(p.x, hbs[j].x, hbs[j].x + hbs[j].w), cy: clamp(p.y - MID - 2, hbs[j].y, hbs[j].y + hbs[j].h), snd: 'hit_blue' }); break; }
          });
          if (p.hitWall) p.stT = 23;
        } else {
          p.vx *= 0.7;
          if (p.stT === 24) { p.hitSet = []; fx({ type: 'slash', x: p.x, y: p.y - MID - 4, face: p.face, a0: -2.9, a1: 1.3, r: 44, wd: 0.7, life: 12, col: 'blue', follow: p }); R.snd('slash_blue4'); }
          if (p.stT >= 26 && p.stT <= 32) hitEnemies(p, AOI_FIN, 1);
          if (p.stT >= 40) p.st = 'free';
        }
      }
    } else if (p.st === 'cross') {
      p.stT++; p.vx = 0; if (!p.ground) p.vy = Math.min(p.vy, 1);
      if (!G.cross) p.st = 'free';
    }
    if (grav) p.vy = Math.min(9.6, p.vy + grav);
    var vy0 = p.vy;
    if (p.st === 'attack') holdEdge(p);
    moveBody(p);
    // ステージ端・ボス部屋
    var lo = 8, hi = G.S.len - 8;
    if (G.arena) { lo = G.arena[0] + 8; hi = G.arena[1] - 8; }
    if (G.S.sky) { lo = Math.max(lo, G.cam.x + 8); hi = Math.min(hi, G.cam.x + R.W - 8); }      // 空のステージ: 画面の外へは出られない（左端に押し出される）
    if ((p.x <= lo && p.vx < 0) || (p.x >= hi && p.vx > 0)) p.vx = 0;      // 端で止められたら、その場で足踏みしない
    p.x = clamp(p.x, lo, hi);
    if (p.ground) {
      if (!wasGround) {
        if (p.st !== 'special' && !(p.st === 'attack' && p.atk.dive)) { R.snd('land'); dust(p.x, p.y, vy0 > 6 ? 6 : 3); if (p.st === 'free') { p.landT = vy0 > 6 ? 7 : 4; p.landAnim = null; } }
        p.flipT = 0;
      }
      p.jumps = 0; p.coyote = 6; p.airAtk = 0; p.airDashed = 0; p.airShot = 0; p.rose = false;
      if (groundAt(p.x - 10) && groundAt(p.x + 10) && p.y < GY + 2) p.safeX = p.x;
      if (R.Ease.level() && steadyAt(p)) p.steady = { x: p.x, y: p.y };
      if ((G.S.dun || G.S.deep) && !G.arena && standAt(p.x - 10, p.y) && standAt(p.x + 10, p.y)) { p.dsafeX = p.x; p.dsafeY = p.y; }      // 城の中: 罠に落ちたとき戻る所
    }
    else if (p.coyote > 0) p.coyote--;
    if (p.flipT > 0 && p.flipT % 4 === 0) ghost(p, 9);
    // ステージから落ちたら、その場でゲームオーバー（つづきは、最後に記録した端末から）。縦のステージでは、画面の下へ消えたら
    if ((G.S.vertical || G.S.sky ? p.y - p.h + G.cam.y > R.H + 6 : p.y > deathY(p.x)) && G.state === 'play' && !G.bossDefeated && !(G.S.sky ? skyRescue(p) : easeRescue(p))) {      // ボスを倒した後・ゴールの後は、落ちてもやり直しにしない
      p.vx = 0; p.vy = 0; p.st = 'free'; p.flipT = 0; G.combo = 0; G.cross = null;
      G.ukemiTip = p.hurtAt > 0 && G.t - p.hurtAt < 100;      // やられて、そのまま落ちた（やり直しの始めに、受け身を知らせる）
      toast('落下…', '#ff9db8'); R.snd('hurt');
      G.state = 'gameover'; G.stateT = 0; R.bgm('gameover');
    }
  }
  // 攻撃の踏みこみ・飛び道具の反動では、足場のふちから落ちない（2026-12-22。小さな足場の上で攻撃すると、1 回の連続攻撃で押し出されて落ちていた）。
  //   歩き・ジャンプ・ダッシュと、滑りこむ技（slide）・急降下は、これまでどおり出られる。跳び上がる技は、矢印を押していなければ、跳んだ足場へ戻る
  var EDGE = 4;      // ふちに残す、体の幅
  function foothold(x, y) {      // その高さの面に、体の幅のうちどれだけ乗っているか
    var L = [G.plats || G.S.platRects, G.S.solids], m = 0, i, j, s;
    for (j = 0; j < 2; j++) for (i = 0; i < L[j].length; i++) { s = L[j][i]; if (!s.gone && Math.abs(s.y - y) < 3) m = Math.max(m, Math.min(x + 5.5, s.x + s.w) - Math.max(x - 5.5, s.x)); }
    return m;
  }
  function holdEdge(p) {
    var a = p.atk, I = R.input.down, now, next;
    if (p.ground) p.footY = p.y;
    if (!p.vx || a.slide || a.dive || (a.kusari && a.kusari.pull) || (!p.ground && (!(a.rise || a.hopAt) || I.left || I.right))) return;
    now = foothold(p.x, p.footY); next = foothold(p.x + p.vx, p.footY);
    if (next < EDGE && next < now) p.vx = 0;
  }
  // 空のステージで落ちたとき: 四角のドローンが拾い上げて、画面に映っている足場へ戻す（HP を 20 使う）。
  //   画面は止まらずに進むので、撃ち落とされるたびにゲームオーバーでは厳しすぎるため。HP が足りないとき・戻せる足場がないときは false（ふつうに落下）
  var RESCUE_DMG = 20;
  function skyRescue(p) {
    var c = p.chars[p.who], P = G.plats || [], best = null, bs = 1e9, i, s, sx, sy, sc, dmg = R.Ease.dmg(RESCUE_DMG);
    if (c.hp <= dmg || G.bossDefeated) return false;
    for (i = 0; i < P.length; i++) {
      s = P[i]; if (s.gone || s.w < 30 || (s.x === G.S.goal[0] && s.y === G.S.goal[1])) continue;      // ゴールのデッキへは運ばない
      sx = s.x + Math.min(s.w / 2, 24); sy = s.y + G.cam.y;
      if (sx < G.cam.x + 30 || sx > G.cam.x + R.W - 40 || sy < 70 || sy > R.H - 40) continue;      // 画面の中ほどに見えている足場だけ
      sc = Math.abs(sx - G.cam.x - 170) + Math.abs(sy - 170) * 0.5;
      if (sc < bs) { bs = sc; best = s; }
    }
    if (!best) return false;
    c.hp -= dmg; p.hurtFlash = 8; p.hurtFaceT = 55;
    p.x = best.x + Math.min(best.w / 2, 24); p.y = best.y; p.vx = 0; p.vy = 0; if (!G.cross) p.st = 'free'; p.ground = true; p.inv = 100; p.flipT = 0; p.jumps = 0; p.airDashed = 0; p.kusari = null;
    text(p.x, p.y - 40, '-' + dmg, '#ff5a6a');
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 24, r: 46, col: '#ffd36a' }); burst(p.x, p.y - MID, 14, ['#ffd36a', '#7af3ff', '#ffffff'], 2.6, 26);
    toast('四角のドローンが拾い上げた！', '#ffd36a'); R.snd('switch'); shake(3);
    return true;
  }
  // 負けると少しやさしく（58_ease.js）: 同じ所で何度も負けているときだけ、落ちても、相棒が手前の足場へ引き上げる（回数は手助けの数まで。体力を 20 まで使う）
  //   手前 = 最後に立っていた、動かない・くずれない足場（p.steady）。縦のステージで、もう画面の下なら、落ちた所に近い、見えている足場
  function steadyAt(p) {
    function on(L) { for (var i = 0; i < (L || []).length; i++) if (!(L[i].gone > 0) && Math.abs(L[i].y - p.y) < 2 && p.x > L[i].x + 8 && p.x < L[i].x + L[i].w - 8) return true; return false; }
    return (!G.S.dun && !G.S.deep && Math.abs(p.y - GY) < 2 && groundAt(p.x - 12) && groundAt(p.x + 12)) || on(G.S.platRects) || on(G.S.solids) || on(G.S.blockRects);
  }
  function easeRescue(p) {
    var c = p.chars[p.who], o = p.who === 'kurenai' ? 'aoi' : 'kurenai', dmg = R.Ease.dmg(RESCUE_DMG), q = p.steady, n, bs = 1e9, i, s, sx, sy, sc, L;
    if (!R.Ease.rescues() || c.hp <= dmg || G.bossDefeated || !q) return false;
    if (G.S.vertical && !(q.y + G.cam.y > 50 && q.y + G.cam.y < R.H - 24)) {
      for (q = null, L = G.S.platRects || [], i = 0; i < L.length; i++) {
        s = L[i]; sy = s.y + G.cam.y; if (s.gone > 0 || s.w < 24 || sy < 70 || sy > R.H - 30) continue;
        sx = clamp(p.x, s.x + 12, s.x + s.w - 12); sc = Math.abs(sx - p.x) + Math.abs(sy - 200) * 0.6; if (sc < bs) { bs = sc; q = { x: sx, y: s.y }; }
      }
      if (!q) return false;
    }
    R.Ease.useRescue(); n = R.Ease.rescues();
    c.hp -= dmg; p.hurtFlash = 8; p.hurtFaceT = 55; if (G.stg) { G.stg.dmg += dmg; G.stg.hurts++; } G.combo = 0;
    p.x = q.x; p.y = q.y; p.vx = 0; p.vy = 0; if (!G.cross) p.st = 'free'; p.atk = null; p.ground = true; p.inv = 110; p.flipT = 0; p.jumps = 0; p.airDashed = 0; p.kusari = null; p.entry = false;
    text(p.x, p.y - 40, '-' + dmg, '#ff5a6a'); fx({ type: 'ring', x: p.x, y: p.y - MID, life: 24, r: 46, col: '#9dffb0' }); burst(p.x, p.y - MID, 14, ['#9dffb0', '#7af3ff', '#ffffff'], 2.6, 26);
    toast((G.S.solo || p.chars[o].down ? 'ぎりぎりで、ふちに手がとどいた！' : R.NAMES[o] + 'が、引き上げてくれた！') + (n ? '（あと ' + n + ' 回）' : '（次は、落ちたら終わり）'), '#9dffb0'); R.snd('switch'); shake(3);
    return true;
  }
  function onPlat(p) { var P = G.plats || G.S.platRects; for (var i = 0; i < P.length; i++) if (!P[i].gone && Math.abs(p.y - P[i].y) < 1 && p.x > P[i].x - 6 && p.x < P[i].x + P[i].w + 6) return true; return false; }
  function dust(x, y, n) { for (var i = 0; i < n; i++) part(x + rand(-6, 6), y - 1, rand(-1.2, 1.2), rand(-1.2, -0.2), rand(12, 22), i % 2 ? '#a39bd0' : '#655e9e', 2, 0.02); }

  // ---- 敵 ----
  function spawn(type, x, y) {
    var e = { type: type, x: x, y: y == null ? (floorAt(x) || GY) : y, vx: 0, vy: 0, face: -1, st: 'idle', stT: 0, flash: 0, cd: rand(30, 90), animT: rand(0, 60), dead: false, ground: true, invul: 0 };
    if (type === 'robot') { e.w = 24; e.h = 46; e.hp = e.max = 58; e.exp = 12; }
    else if (type === 'drone') { e.w = 18; e.h = 18; e.hp = e.max = 30; e.exp = 9; e.armor = true; e.baseY = e.y; e.homeX = x; }
    else if (type === 'guard') { e.w = 36; e.h = 66; e.hp = e.max = 620; e.exp = 160; e.armor = true; }
    else if (type === 'dragon') R.Dragon.init(e);      // ボス「玉龍」。空を飛び回る。中身は 35_dragon.js
    else if (type === 'idachi') { if (R.Idachi) R.Idachi.init(e); }      // ステージ 2 のボス「井立 快晴」。中身は 53_idachi.js
    else if (type === 'kcap') { if (R.KCap) R.KCap.init(e); }      // 外伝のボス「追っ手の隊長」（帝国騎士）。中身は 54_kcaptain.js
    else if (type === 'ksol') { if (R.KCap) R.KCap.initSoldier(e); }      // 外伝の「追っ手の騎士」（騎士団の兵。隊長の動きを軽くしたもの。54_kcaptain.js）
    else if (type === 'kshield' || type === 'kbow' || type === 'kheavy') { if (R.KCap) R.KCap.initKnight(e, type); }      // 外伝の城の中の騎士: 盾・弩・重装（2026-12-09。54_kcaptain.js）
    else if (type === 'monkey' || type === 'bird' || type === 'rhino') { if (R.ZooBeast) R.ZooBeast.init(e); }      // 第2章 第2話の機獣（ザル・フラミンゴ・サイ）。中身は 56_zoo_beasts.js
    else if (type === 'hibi') { if (R.Hibi) R.Hibi.init(e); }      // 第4章 第2話（茶花）のボス: 与論島の子との手合わせ。中身は 82_chabana_boss.js
    else if (type === 'noma') { if (R.Noma) R.Noma.init(e); }      // 外伝の中ボス「野間舌卿」（帝国騎士・白衣の研究員）。中身は 54_noma.js
    else if (R.Karate) R.Karate.init(e);      // 中ボス「黒瀬 龍士」（karate）と、その写し身（photo）。中身は 52_karate.js
    return e;
  }
  function shoot(o) { o.t = 0; G.shots.push(o); return o; }

  function sameGround(a, b) {      // 2 つの x が、ひとつづきの地面の上にあるか
    for (var g = G.S.ground, i = 0; i < g.length; i++) if (a >= g[i][0] && a <= g[i][1]) return b >= g[i][0] && b <= g[i][1];
    return false;
  }
  function updRobot(e) {
    var p = G.pl, dx = p.x - e.x, ad = Math.abs(dx);
    e.animT++; e.stT++;
    if (e.cd > 0) e.cd--;
    if (e.st === 'hurt') {
      if (e.ground) { e.vx *= 0.86; e.juggle = 0; }
      if (e.stT > 16 && e.ground) e.st = 'idle';
      wreck(e);
    }
    else if (e.st === 'attack') {
      e.vx *= 0.8;
      if (e.stT === 24) { e.vx = e.face * 2.6; R.snd('slash_red1'); }
      if (e.stT >= 24 && e.stT <= 32 && R.overlap({ x: e.face > 0 ? e.x : e.x - 40, y: e.y - 40, w: 40, h: 36 }, box(p))) hurtPlayer(10, e.face, false);
      if (e.stT > 52) { e.st = 'idle'; e.cd = rand(40, 80); }
    } else if (!(G.S.stealth && R.Stealth && R.Stealth.robot(e))) {      // 潜入のステージ（名瀬）: 警報の前は、57_stealth.js が巡回・見回りを決める
      if (ad < 230 && Math.abs(p.y - e.y) < 90 && onScreen(e.x, 60, e.y)) {
        e.face = R.sign(dx);
        if (ad < 42 && e.cd <= 0) { e.st = 'attack'; e.stT = 0; }
        else if (ad > 34) {
          var ahead = e.x + e.face * 14;
          if (G.S.vertical || G.S.sky || G.S.dun || G.S.deep) e.vx = e.ground && standAt(ahead, e.y) ? e.face * 0.75 : 0;
          else if (sameGround(e.x, p.x)) e.vx = groundAt(ahead) ? e.face * 0.75 : 0;
          // 穴の向こうにいる相手は、ふちで待ちぶせしない（跳び移る先を空けておく。ふちに居たら、少し下がる）
          else e.vx = groundAt(e.x + e.face * 48) ? e.face * 0.75 : !groundAt(e.x + e.face * 44) && groundAt(e.x - e.face * 24) ? -e.face * 0.5 : 0;
          e.st = e.vx ? 'walk' : 'idle';
        } else { e.vx *= 0.8; e.st = 'idle'; }
      } else { e.vx *= 0.8; e.st = 'idle'; }
    }
    var pvx = e.vx;
    e.vy = Math.min(9, e.vy + (e.st === 'hurt' && !e.ground ? 0.36 : 0.45)); moveBody(e);      // 打ち上げられている間は、少しゆっくり落ちる（空中で追撃しやすい）
    if (e.st === 'hurt' && e.hitWall && Math.abs(pvx) > 2.6 && !e.walled && !e.dead) {      // 吹き飛んで壁に叩きつけられた
      e.walled = true; e.vx = -pvx * 0.35; e.vy = Math.min(e.vy, -2.4);
      damageEnemy(e, 8, -R.sign(pvx), 0, { env: true, heavy: true, noGain: true, snd: 'hit_heavy', stop: 3 });
      text(e.x, e.y - e.h - 4, 'WALL!', '#ffd36a'); dust(e.x + R.sign(pvx) * 10, e.y - 20, 6); styleAdd(18, 'WALL HIT');
      if (!e.dead) { e.vx = -pvx * 0.35; e.vy = -2.4; }
    }
    if (e.st !== 'hurt') e.walled = false;
    if (e.y > deathY(e.x) + 20) { e.dead = true; }
  }
  // 吹き飛んでいる敵が、ほかの敵にぶつかる（巻き込み）: 両方にダメージ。ぶつけられた方も軽く浮く
  function wreck(e) {
    if (e.wrecked || Math.abs(e.vx) < 2.4) return;
    var b = box(e), i, o, hbs, j;
    for (i = 0; i < G.enemies.length; i++) {
      o = G.enemies[i];
      if (o === e || o.dead || o.dying || o.gone || o.invul > 0 || o.type === 'photo' || o.noWreck) continue;      // noWreck = 突進中の機獣サイ（はね飛ばした相手が、サイ自身にぶつからないように。56_zoo_beasts.js）
      hbs = hurtboxes(o);
      for (j = 0; j < hbs.length; j++) if (R.overlap(b, hbs[j])) {
        var dir = R.sign(e.vx), sp = Math.abs(e.vx);
        e.wrecked = true;
        damageEnemy(o, 10 + sp * 2, dir, Math.min(4, sp * 0.7), { env: true, heavy: true, noGain: true, lift: -3.2, snd: 'hit_heavy', stop: 4, weak: hbs[j].weak });
        damageEnemy(e, 8, -dir, 0, { env: true, noGain: true, snd: 'hit' });
        if (!e.dead) { e.vx = -dir * sp * 0.3; e.vy = Math.min(e.vy, -2.6); e.wrecked = true; }
        text((e.x + o.x) / 2, Math.min(e.y, o.y) - 50, 'CRASH!', '#ffd36a', true); styleAdd(28, 'CRASH');
        return;
      }
    }
  }
  function updDrone(e) {
    if (G.S.stealth && R.Stealth && R.Stealth.drone(e)) return;      // 潜入のステージ: 警報の前は、サーチライトを振って見回る（57_stealth.js）
    var p = G.pl, dx = p.x - e.x;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--;
    if (Math.abs(dx) < 260 && onScreen(e.x, 30, e.y)) {
      e.face = R.sign(dx);
      var want = p.x - e.face * 110;
      if (e.amb && G.arena) want = clamp(want, G.arena[0] + 40, G.arena[1] - 40);      // 待ち伏せのドローン: 自機が壁ぎわにいても、囲いの外で止まらない
      e.vx += clamp((want - e.x) * 0.002, -0.05, 0.05);
      if (e.cd <= 0) { e.cd = rand(140, 200); e.aim = 26; }
    }
    if (e.aim > 0) {
      e.aim--; e.vx *= 0.9;
      if (e.aim === 0) {
        var a = Math.atan2((p.y - 22) - e.y, p.x - e.x);
        shoot({ type: 'bullet', x: e.x, y: e.y + 2, vx: Math.cos(a) * 2.1, vy: Math.sin(a) * 2.1, life: 200, dmg: 8, r: 4 });
        R.snd('enemy_shot');
      }
    }
    e.vx = clamp(e.vx * 0.97, -1.4, 1.4); e.x += e.vx;
    // 待ち伏せのドローンは、囲いの中に留める（吹き飛ばされて外へ出ると、近づけないまま「倒しきるまで進めない」が終わらなかった）
    if (e.amb && G.arena && (e.x < G.arena[0] + 14 || e.x > G.arena[1] - 14)) { e.x = clamp(e.x, G.arena[0] + 14, G.arena[1] - 14); e.vx = 0; }
    e.y = e.baseY + Math.sin(e.animT * 0.05) * 8;
  }
  function updGuard(e) {
    if (e.skin === 'beast' && R.ZooBeast) { R.ZooBeast.behemoth(e); return; }      // 第2章 第2話の機獣ベヒモス: 跳びかかり・岩落とし・咆哮・手下を呼ぶ（56_zoo_beasts.js）。第1章の重機兵は、このまま
    var p = G.pl, dx = p.x - e.x, ad = Math.abs(dx), i;
    e.animT++; e.stT++; if (e.cd > 0) e.cd--;
    var rage = e.hp < e.max * 0.5;
    if (e.st === 'idle' || e.st === 'walk' || e.st === 'hurt') {
      e.face = R.sign(dx);
      e.vx = ad > 44 ? e.face * (rage ? 0.75 : 0.55) : 0; e.st = e.vx ? 'walk' : 'idle';
      if (e.cd <= 0) {
        var k = Math.random();
        if (ad < 62) { e.st = k < 0.6 ? 'punch' : 'slam'; }
        else if (ad > 150) { e.st = k < 0.65 ? 'charge' : 'slam'; }
        else { e.st = k < 0.55 ? 'slam' : 'charge'; }
        e.stT = 0; e.vx = 0;
      }
    } else if (e.st === 'punch') {
      e.vx *= 0.8;
      if (e.stT === 26) { e.vx = e.face * 3.4; R.snd('slash_red2'); }
      if (e.stT >= 26 && e.stT <= 36 && R.overlap({ x: e.face > 0 ? e.x : e.x - 62, y: e.y - 60, w: 62, h: 52 }, box(p))) hurtPlayer(16, e.face, true);
      if (e.stT > 58) { e.st = 'idle'; e.cd = rage ? 30 : 60; }
    } else if (e.st === 'slam') {
      e.vx = 0;
      if (e.stT === 36) {
        shake(8); R.snd('special_red'); dust(e.x + e.face * 28, e.y, 14);
        shoot({ type: 'shock', x: e.x + e.face * 30, y: e.y, vx: e.face * 3.2, vy: 0, life: 90, dmg: 14, w: 16, h: 22 });
        shoot({ type: 'shock', x: e.x - e.face * 10, y: e.y, vx: -e.face * 3.2, vy: 0, life: 90, dmg: 14, w: 16, h: 22 });
        if (R.overlap({ x: e.x - 50, y: e.y - 30, w: 100, h: 30 }, box(p)) && p.ground) hurtPlayer(16, R.sign(p.x - e.x), true);
      }
      if (e.stT > 70) { e.st = 'idle'; e.cd = rage ? 36 : 70; }
    } else if (e.st === 'charge') {
      if (e.stT < 34) { e.vx = -e.face * 0.3; }
      else if (e.stT < 34 + 46) {
        if (e.stT === 34) R.snd('dash');
        e.vx = e.face * (rage ? 5.2 : 4.4);
        if (e.stT % 3 === 0) dust(e.x - e.face * 14, e.y, 2);
        if (R.overlap({ x: e.x - 20, y: e.y - 62, w: 40, h: 62 }, box(p))) hurtPlayer(15, e.face, true);
        if (e.hitWall || e.x < G.arena[0] + 30 || e.x > G.arena[1] - 30) { e.stT = 34 + 46; shake(6); R.snd('hit_heavy'); }
      } else { e.vx *= 0.8; if (e.stT > 34 + 46 + 40) { e.st = 'idle'; e.cd = rage ? 30 : 60; } }
    }
    e.vy = Math.min(9, e.vy + 0.45); moveBody(e);
    if (G.arena) e.x = clamp(e.x, G.arena[0] + 22, G.arena[1] - 22);
  }
  function updEnemies() {
    for (var i = 0; i < G.enemies.length; i++) {
      var e = G.enemies[i];
      if (e.dead) continue;
      if (e.flash > 0) e.flash--;
      if (e.stun > 0 && !e.dying) {      // 外伝: 黒瀬のフラッシュで目がくらんでいる（57_dungeon.js）。その場で動けない
        e.stun--; e.vx *= 0.8;
        if (e.type !== 'drone') { e.vy = Math.min(9, e.vy + 0.45); moveBody(e); if (e.y > deathY(e.x) + 20) e.dead = true; }
        continue;
      }
      if (e.type === 'robot') updRobot(e); else if (e.type === 'drone') updDrone(e); else if (e.type === 'guard') updGuard(e);
      else if (e.upd) e.upd(e);      // 龍（35_dragon.js）、中ボスと写し身（52_karate.js）
    }
    G.enemies = G.enemies.filter(function (e) { return !e.dead || e === G.boss; });
  }
  // 敵の体に触れると、のけぞってダメージを受ける。
  //   こちらが攻撃している間・ダッシュや技の最中・無敵の間は受けない。斬られてひるんでいる敵（白く光っている間）にも当たらない
  var TOUCH = { robot: 6, drone: 5, guard: 10, dragon: 10, karate: 8, idachi: 8, monkey: 6, bird: 6, rhino: 10 };
  function updTouch() {
    var p = G.pl, pb, i, j, e, parts, b;
    if (p.inv > 0 || p.st === 'attack' || p.st === 'dash' || p.st === 'special' || p.st === 'cross' || p.st === 'hurt') return;
    pb = box(p);
    for (i = 0; i < G.enemies.length; i++) {
      e = G.enemies[i];
      if (e.dead || e.dying || e.gone || !TOUCH[e.type] || e.flash > 0 || e.stun > 0 || e.st === 'hurt' || e.st === 'stagger' || e.st === 'intro' || e.st === 'dizzy' || e.noTouch || e.invul > 0 || e.hide || (G.S.stealth && R.Stealth && R.Stealth.calm(e))) continue;
      parts = hurtboxes(e);
      for (j = 0; j < parts.length; j++) {
        b = parts[j];
        if (R.overlap(pb, { x: b.x + 3, y: b.y + 3, w: b.w - 6, h: b.h - 4 })) { hurtPlayer(TOUCH[e.type], p.x >= e.x ? 1 : -1, false); return; }
      }
    }
  }
  function updShots() {
    var p = G.pl, pb = box(p), i, s;
    for (i = 0; i < G.shots.length; i++) {
      s = G.shots[i]; s.t++; s.x += s.vx; s.y += s.vy; if (s.g) s.vy += s.g;
      var hit = false;
      if (s.type === 'bullet' || s.type === 'fireball' || s.type === 'flame') {
        if (s.type === 'flame') { s.vx *= 0.985; s.r = 5 + s.t * 0.16; if (s.y > GY - 4) { s.y = GY - 4; s.vy = -Math.abs(s.vy) * 0.2; } }
        hit = R.overlap({ x: s.x - s.r * 0.7, y: s.y - s.r * 0.7, w: s.r * 1.4, h: s.r * 1.4 }, pb);
        var fty = s.ty === undefined ? GY : s.ty;      // 火球がはじける高さ（ねらった足場の高さ）
        if (s.type === 'fireball' && s.vy > 0 && s.y >= fty - 4) {
          s.dead = true; fx({ type: 'boom', x: s.x, y: fty - 8, life: 16, r: 24 }); R.snd('explosion'); shake(3);
          if (R.overlap({ x: s.x - 24, y: fty - 36, w: 48, h: 40 }, pb)) hurtPlayer(s.dmg, R.sign(p.x - s.x), false);
        }
        if (s.type === 'fireball' && s.t % 2 === 0) part(s.x, s.y, rand(-0.4, 0.4), rand(-0.4, 0.4), 14, s.t % 4 ? '#ff8a3a' : '#ffd36a', 2, 0, true);
        if (s.type === 'bullet' && ((!G.S.deep && s.y > GY && groundAt(s.x)) || inBlock(s.x, s.y) || ((G.S.dun || G.S.deep) && inSolid(s.x, s.y)))) { s.dead = true; hit = false; }      // 地面と石の段で消える（城の中では、床と壁でも）
      } else if (s.type === 'shock') {
        hit = R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
        if (!edgeOK(s.x, s.y)) s.dead = true;
        if (s.t % 2 === 0) part(s.x + rand(-6, 6), s.y - rand(0, s.h), -s.vx * 0.2, rand(-1.5, -0.4), 14, s.t % 4 ? '#ff7ad1' : '#ffffff', 2, 0, true);
      } else if (s.type === 'pillar') {
        if (s.t === s.warn) { R.snd('fire'); shake(4); }
        hit = s.t > s.warn && s.t < s.life - 12 && R.overlap({ x: s.x - s.w / 2, y: s.y - s.h, w: s.w, h: s.h }, pb);
      } else if (s.upd) hit = s.upd(s, p, pb);      // 中ボスの技（衝撃波・地裂）は、動きを自分で決める
      if (hit) { if (hurtPlayer(s.dmg, R.sign(s.vx || (p.x - s.x)), s.type === 'shock' || !!s.big)) { if (s.type === 'bullet') s.dead = true; } }
      if (s.t > s.life || s.x < G.cam.x - 80 || s.x > G.cam.x + R.W + 80 || ((G.S.vertical || G.S.sky || G.S.dun || G.S.deep) && !onScreen(s.x, 80, s.y))) s.dead = true;
    }
    G.shots = G.shots.filter(function (s) { return !s.dead; });
  }
  function updItems() {
    var p = G.pl, pb = box(p), i, it;
    for (i = 0; i < G.items.length; i++) {
      it = G.items[i]; it.t++;
      if (it.loose) {
        it.vy += 0.25; it.x += it.vx; it.y += it.vy;
        var fy = floorAt(it.x, G.S.dun || G.S.deep ? it.y - it.vy + 12 : undefined), PL = G.plats || G.S.platRects, pi, on = null;      // 石の段の上にも、足場の上にも、動く足場（乗り物）の上にも乗る
        for (pi = 0; pi < PL.length; pi++) if (!PL[pi].gone && it.vy >= 0 && it.x > PL[pi].x && it.x < PL[pi].x + PL[pi].w && it.y - it.vy + 12 <= PL[pi].y + 0.01 && it.y + 12 >= PL[pi].y && (fy === null || PL[pi].y < fy)) { fy = PL[pi].y; on = PL[pi]; }
        if (fy !== null && it.vy >= 0 && it.y >= fy - 12) { it.y = fy - 12; it.vy = 0; it.vx = 0; it.loose = false; it.on = on && on.per ? on : null; }
        if (G.S.dun || G.S.deep ? it.y > deathY(it.x) : it.y > R.H + 30 - (G.cam.y || 0)) it.dead = true;      // 画面の下へ落ちたら消える（縦・空のステージは、カメラの高さに合わせる）
      } else if (it.on) { it.x += it.on.dxl || 0; it.y = it.on.y - 12; }      // 乗り物の上の落とし物は、一緒に運ばれる
      if (it.type === 'chest') continue;
      if (it.t > 12 && R.overlap({ x: it.x - 9, y: it.y - 12, w: 18, h: 24 }, pb)) {
        it.dead = true; R.snd('pickup'); p.joyT = 45; p.joyAll = false;
        if (it.type !== 'crystal' && it.type !== 'potion') { if (R.Dungeon) R.Dungeon.pickup(it); }      // 城の中の鍵（57_dungeon.js）
        else if (it.type === 'crystal') { p.crystals = Math.min(99, p.crystals + 1); ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; c.sp = Math.min(c.maxsp, c.sp + 8); }); burst(it.x, it.y, 10, ['#37e6ff', '#ffffff', '#7af3ff'], 2.6, 22); text(it.x, it.y - 12, '+1', '#7af3ff'); }
        else { p.potions = Math.min(9, p.potions + 1); burst(it.x, it.y, 10, ['#ff5a7a', '#ffffff'], 2.6, 22); text(it.x, it.y - 12, 'POTION', '#ff9db8'); }
      }
    }
    G.items = G.items.filter(function (q) { return !q.dead; });
    // 端末（チェックポイント）
    for (i = 0; i < G.terminals.length; i++) {
      var tm = G.terminals[i];
      if (!tm.on && Math.abs(p.x - tm.x) < 22 && p.ground && Math.abs(p.y - tm.y) < 4) {
        tm.on = true; G.respawn = { x: tm.x, y: tm.y, stage: G.stageIdx }; R.snd('checkpoint'); p.joyT = 70; p.joyAll = true; toast('CHECKPOINT ― 記録した', '#7af3ff');
        fx({ type: 'ring', x: tm.x, y: tm.y - 30, life: 26, r: 50, col: '#37e6ff' });
        ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; if (G.S.solo && k === 'aoi') return; if (c.down) { c.down = false; c.hp = Math.round(c.max * 0.5); mood('shy', k, 130); } else c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.35)); });
      }
    }
  }
  function updFx() {
    var i, o;
    for (i = 0; i < G.fx.length; i++) { o = G.fx[i]; o.t++; if (o.follow && o.type === 'slash') { o.x = o.follow.x + o.face * 2; o.y = o.follow.y - 21; } }
    G.fx = G.fx.filter(function (q) { return q.t < q.life; });
    for (i = 0; i < G.parts.length; i++) { o = G.parts[i]; o.t++; o.x += o.vx; o.y += o.vy; o.vy += o.grav; if (o.petal) o.x += Math.sin((o.t + o.sway * 20) * 0.05) * 0.3; else o.vx *= 0.97; }
    G.parts = G.parts.filter(function (q) { return q.t < q.life; });
    for (i = 0; i < G.texts.length; i++) { o = G.texts[i]; o.t++; o.y += o.vy; o.vy *= 0.94; }
    G.texts = G.texts.filter(function (q) { return q.t < q.life; });
    for (i = 0; i < G.ghosts.length; i++) { o = G.ghosts[i]; o.t++; if (o.leave) { o.x += o.vx; o.y += o.vy; o.vy += 0.14; } }
    G.ghosts = G.ghosts.filter(function (q) { return q.t < q.life; });
    // 舞う桜・光の粒
    if (G.S && G.parts.length < 160 && G.t % 5 === 0) {
      if (G.S.id === 'school') G.parts.push({ x: G.cam.x + rand(0, R.W + 80), y: -6, vx: rand(-0.9, -0.3), vy: rand(0.35, 0.8), life: 420, t: 0, col: null, petal: true, size: 1, grav: 0, sway: rand(0, 6) });
      else if (G.t % 15 === 0) part(G.cam.x + rand(0, R.W), rand(20, 190) - (G.cam.y || 0), rand(-0.2, 0.2), rand(-0.3, -0.1), 120, Math.random() < 0.5 ? '#ff7ad1' : '#37e6ff', 1, 0, true);
    }
    updSakura();
  }
  // 龍との戦いで舞い散る桜吹雪（画面の座標で動かす。描くのは 55_render.js の sakuraDraw）
  //   z = 奥行き（0.5 奥 〜 1.6 手前）。手前ほど大きく速い。カメラが動くと、奥行きに応じてずれる
  //   右から吹く風はゆっくり強弱し、約 8 秒ごとに突風。龍が怒ってからは風が強まり、紅い花びらが混じる
  var SAKURA_COL = ['#ffe6f1', '#ffcce0', '#ffaed0', '#ff8fbf'];
  function updSakura() {
    var on = !!(G.S && G.S.id === 'school' && G.sakuraOn && G.state === 'play');
    if (!G.sakura) G.sakura = [];
    if (G.state !== 'play' && G.state !== 'clear') return;      // 会話・ポーズの間は止める
    G.sakuraK = (G.sakuraK || 0) + ((on ? 1 : 0) - (G.sakuraK || 0)) * 0.015;
    var K = G.sakuraK, L = G.sakura, rage = !!G.dragonRageMet, t = G.t, i, q;
    var dcam = G.sakuraCam === undefined ? 0 : G.cam.x - G.sakuraCam; G.sakuraCam = G.cam.x;
    var gu = (t % 480) / 100, gust = gu < 1 ? 1.6 * Math.sin(Math.PI * gu) : 0;
    var wind = -(0.45 + 0.3 * Math.sin(t * 0.013) + gust) * (rage ? 1.4 : 1);
    var want = Math.round((rage ? 190 : 150) * K);
    for (i = 0; i < 5 && L.length < want; i++) {      // 足りない分を、上の端か右の端から入れる
      var top = Math.random() < 0.65, z = 0.5 + Math.random() * 1.1;
      L.push({ x: top ? rand(-20, R.W + 60) : R.W + rand(4, 30), y: top ? rand(-24, -4) : rand(-10, R.H * 0.7), z: z, ph: rand(0, 6.3), spin: rand(0, 6.3), sp: rand(0.06, 0.16),
        col: rage && Math.random() < 0.25 ? '#ff5a7a' : SAKURA_COL[Math.floor(Math.random() * 4)] });
    }
    for (i = 0; i < L.length; i++) {
      q = L[i];
      q.x += wind * q.z + Math.sin(t * 0.05 + q.ph) * 0.35 - dcam * q.z * 0.8;
      q.y += 0.28 + 0.25 * q.z + Math.cos(t * 0.04 + q.ph) * 0.15 + gust * 0.12;
      q.spin += q.sp * (1 + gust * 0.6);
    }
    G.sakura = L.filter(function (q) { return q.x > -14 && q.x < R.W + 40 && q.y < R.H + 12 && !(L.length > want + 20 && q.y > R.H * 0.5 && Math.random() < 0.02); });
  }
  // 合体技「紅蒼交錯」
  function updCross() {
    var X = G.cross, p = G.pl; X.t++;
    var hits = [46, 52, 58, 64, 70, 76];
    if (X.t === 34) { R.snd('slash_red3'); R.snd('slash_blue3'); }
    if (hits.indexOf(X.t) >= 0) {
      var odd = hits.indexOf(X.t) % 2;
      fx({ type: 'slash', x: X.x, y: X.y - 30, face: odd ? -1 : 1, a0: odd ? 1.4 : -2.6, a1: odd ? -2.2 : 1.1, r: 96 + hits.indexOf(X.t) * 6, life: 14, col: odd ? 'blue' : 'red' });
      fx({ type: 'thrust', x: X.x + (odd ? 190 : -190), y: X.y - 30 + rand(-36, 36), face: odd ? -1 : 1, life: 12, col: odd ? 'blue' : 'red', len: 380 });
    }
    if (X.t === 92) { fx({ type: 'ring', x: X.x, y: X.y - 30, life: 24, r: 220, col: '#ffffff' }); fx({ type: 'boom', x: X.x, y: X.y - 30, life: 22, r: 120 }); }
    if (hits.indexOf(X.t) >= 0 || X.t === 92) {
      var fin = X.t === 92;
      G.enemies.forEach(function (e) {
        if (e.dead || !onScreen(e.x, 10, e.y)) return;
        var hbs = hurtboxes(e), h = hbs[0];
        if (fin) fx({ type: 'sprfx', who: 'aoi', group: 'pillar', i0: 0, i1: 1, x: e.x, y: e.type === 'drone' ? (G.S.vertical || G.S.sky ? e.y + 20 : GY) : e.y, life: 30 });
        damageEnemy(e, fin ? 80 : 20, R.sign(e.x - p.x) || 1, fin ? 5 : 0.4, { heavy: fin, noGain: true, cross: true, col: X.t % 4 ? 'blue' : 'gold', weak: !!h.weak, lift: fin ? -5 : 0, cx: h.x + h.w / 2 + rand(-10, 10), cy: h.y + h.h / 2 + rand(-10, 10), stop: fin ? 8 : 2 });
      });
      shake(fin ? 12 : 4); if (fin) { G.flash = 0.9; R.snd('explosion'); }
    }
    if (X.t >= 118) { G.cross = null; p.st = 'free'; p.inv = Math.max(p.inv, 40); p.angerT = 0; mood('shy', 'both', 110); }      // 力を重ねたあと、二人とも少し照れる
  }

  // ---- 進行 ----
  // 外伝（S.solo）: 騎士の黒瀬ひとりで進む。動きは紅のしくみのまま（絵は 20_chars.js の R.setSkin が替える）。蒼は「いない」ので、戦闘不能の扱いにしておく。
  //   紅と蒼の HP・SP は外伝の前のものを覚えておき、外伝でないステージを始めるときに戻す（外伝の黒瀬は、いつも満タンから）
  function soloSetup(p, S) {
    var k = p.chars.kurenai, a = p.chars.aoi;
    if (S.solo) {
      if (!p.soloKeep) { p.soloKeep = { k: { hp: k.hp, sp: k.sp, down: k.down }, a: { hp: a.hp, sp: a.sp, down: a.down } }; k.hp = k.max; k.sp = Math.max(k.sp, 50); }
      p.who = 'kurenai'; a.down = true; a.hp = 0;
      if (k.down || k.hp <= 0) { k.down = false; k.hp = k.max; }
      p.cross = 0; p.switchCd = 0;
    } else if (p.soloKeep) {
      var K = p.soloKeep; p.soloKeep = null;
      k.hp = Math.min(k.max, K.k.hp); k.sp = K.k.sp; k.down = K.k.down; a.hp = Math.min(a.max, K.a.hp); a.sp = K.a.sp; a.down = K.a.down;
      if (k.down && a.down) { k.down = false; k.hp = k.max; }
      p.who = k.down ? 'aoi' : 'kurenai';
    }
  }
  R.soloSetup = function () { if (G.pl && G.S) soloSetup(G.pl, G.S); };
  R.soloRestore = function () { if (G.pl) soloSetup(G.pl, {}); };      // 外伝のクリア後: 紅と蒼の体力を外伝の前に戻す
  // talk = ステージの前にはさむ会話の名前（65_talk.js の R.TALKS）。会話があるときは、章の題と曲を会話のあとに回す
  R.startStage = function (idx, fromCheckpoint, talk) {
    var S = R.STAGES[idx], p = G.pl; void S.layer;      // 地形の絵は、ここで（はじめて入ったときに 1 回だけ）描く
    G.stageIdx = idx; G.S = S; G.enemies = []; G.shots = []; G.pshots = []; G.items = []; G.fx = []; G.parts = []; G.texts = []; G.ghosts = [];
    G.sakuraOn = false; G.sakuraK = 0; G.sakura = []; G.sakuraCam = undefined;
    G.boss = null; G.arena = null; G.arenaY = null; G.cross = null; G.bossCut = null; G.bossDefeated = false; G.rage = false; G.combo = 0; G.hitstop = 0; G.slow = 0;
    G.dazzle = 0; G.bossIntro = 0; G.invert = 0; G.invertCd = 0;
    G.style = newStyle(); if (p) p.counterT = 0;
    if (p) soloSetup(p, S);
    if (!fromCheckpoint || !G.stg || G.stg.stage !== idx) G.stg = { stage: idx, time: 0, combo: 0, dmg: 0, hurts: 0, best: 0, retry: 0 };      // このステージだけの成績（クリアの評価に使う）
    else G.stg.retry++;
    if (!fromCheckpoint && R.Ease) R.Ease.reset();
    if (!fromCheckpoint) { G.midDone = false; G.midMet = false; G.midHint = null; G.tHint = {}; G.idaMet = false; G.idaHint = null; G.dragonMet = false; G.dragonRageMet = false; }
    if (!fromCheckpoint) { G.guardMet = false; G.makoMet = false; G.kcapMet = false; G.kcapHint = null; G.nomaMet = false; G.nomaHint = null; }
    G.mako = null;      // 助っ人の大森（36_mako.js）は、龍が真の力を解き放つたびに駆けつける
    G.guardWait = null; G.guardEnd = false; G.endTalked = false;
    if (!fromCheckpoint || !G.ambDone) G.ambDone = {};      // 待ち伏せ・追われる区間（updStageEvents）。倒しきった待ち伏せは、やり直しても覚えておく
    if (!fromCheckpoint || !G.storyDone) G.storyDone = {};      // 途中の会話（S.story）。見たものは、やり直しても覚えておく
    G.amb = null; G.chase = null; G.chaseDone = false;
    G.dragonEnd = false;      // 中ボスを倒したか・もう会ったか（やり直しても覚えておく。ステージを最初から始めるときだけ戻す）
    S.enemies.forEach(function (q, n) { var e = spawn(q[0], q[1], q[2]); if (q[3] != null) e.pat = [q[3], q[4]]; if (q[5]) for (var k in q[5]) e[k] = q[5][k]; e.qi = n; G.enemies.push(e); });      // q[3], q[4] = 潜入のステージの巡回の区間。q[5] = そのほかの印（城の中の牢番の鍵など）
    S.items.forEach(function (q) { G.items.push({ type: q[0], x: q[1], y: q[2], t: 0, open: false, relic: q[3] || null }); });      // q[3] = 城の中の宝の番号
    // 端末・バネは、x だけ（地面の上）か、[x, y]（縦のステージの足場の上）
    G.terminals = S.checkpoints.map(function (q) { return typeof q === 'number' ? { x: q, y: GY, on: false } : { x: q[0], y: q[1], on: false }; });
    G.movers = (S.movers || []).map(function (q, n) { return { x0: q[0], y0: q[1], x: q[0], y: q[1], w: q[2], dx: q[3], dy: q[4], per: q[5], ph: n * 37, kind: q[6] || null }; });      // kind = 空のステージの乗り物の見た目（ship / car）
    G.crumbles = (S.crumbles || []).map(function (q) { return { x: q[0], y: q[1], y0: q[1], w: q[2], t: 0, gone: 0, crumble: true }; });
    G.rings = (S.rings || []).map(function (q) { return { x: q[0], y: q[1], t: 99 }; });
    G.fans = (S.fans || []).map(function (q) { return { x: q[0], y: q[1], w: q[2], h: q[3] }; });
    G.lasers = (S.lasers || []).map(function (q) { return { x: q[0], y: q[1], w: q[2], per: q[3], off: q[4] || 0, on: false, warn: false }; });
    G.plats = S.platRects.concat(G.movers, G.crumbles);
    if (R.Sakurajima) R.Sakurajima.start(S, fromCheckpoint);      // 桜島の噴火（動物園だけ）: こわれた木のデッキを元にもどし、噴火の段取りを始めから（56_zoo_volcano.js）
    G.springs = (S.springs || []).map(function (q) { if (typeof q !== 'number') return { x: q[0], y: q[1], t: 0 }; var y = floorAt(q); return { x: q, y: y === null ? GY : y, t: 0 }; });
    var sx = S.startX || 70, sy = S.startY === undefined ? GY : S.startY;
    if (fromCheckpoint && G.respawn && G.respawn.stage === idx) {
      sx = G.respawn.x; sy = G.respawn.y === undefined ? GY : G.respawn.y;
      if (S.vertical) {      // 縦のステージ: 記録した高さより下の端末は済み。上にいる敵だけ残す
        G.terminals.forEach(function (tm) { if (tm.y >= sy) tm.on = true; });
        G.enemies = G.enemies.filter(function (e) { return e.y < sy - 110; });
      } else {
        G.terminals.forEach(function (tm) { if (tm.x <= sx) tm.on = true; });
        G.enemies = G.enemies.filter(function (e) { return e.x > sx + 200; });
      }
    } else { G.respawn = { x: sx, y: sy, stage: idx }; }
    p.x = sx; p.y = sy; p.vx = 0; p.vy = 0; p.st = 'free'; p.inv = 60; p.face = 1; p.safeX = sx; p.steady = { x: sx, y: sy }; p.ground = true; p.slammed = false; p.entry = false; p.flipT = 0; p.landT = 0; p.skidT = 0; p.airAtk = 0; p.airDashed = 0; p.landAnim = null; p.battleT = 0; p.angerT = 0; p.hurtFaceT = 0; p.joyT = 0; p.mood = null; p.idleT = 0; p.rhythm = 0; p.rhythmT = 0; p.running = false; p.stopT = 0;
    G.cam.x = clamp(sx - 180, 0, S.len - R.W); G.cam.y = S.vertical ? towerCam(sy) : 0;
    if (S.sky) { G.cam.x = clamp(sx - 110, 0, S.path[S.path.length - 1][0]); G.cam.y = skyY(G.cam.x); G.skyWait = 100; }      // 空のステージ: 始めてしばらくは、画面を止めておく
    G.goalT = 0;
    if (S.dun && R.Dungeon) R.Dungeon.start(fromCheckpoint, sx, sy);      // 外伝の城の中: 扉・鍵・宝・倒した敵を、やり直しても覚えておく（57_dungeon.js）
    if (S.id === 'chabana' && R.Chabana) R.Chabana.start(fromCheckpoint);      // 第4章 第2話 茶花（82_chabana.js）
    if (S.stealth && R.Stealth) R.Stealth.start(S); else G.sth = null;      // 潜入のステージ（57_stealth.js）
    G.card = null; G.talk = null;
    G.state = 'play'; G.stateT = 0; G.fade = 1; G.fadeDir = -1;
    var SHs = R.shooterOf(S); if (SHs) { SHs.start(fromCheckpoint, talk); return; }      // シューティングのステージ（第2章 第3話。70_shooter.js）: ここから先は R.Shooter が受けもつ（G.state は 'shoot'）
    if (talk && S.withMako && R.Mako && R.Mako.ensure) {      // 大森も一緒にいる会話（第2章 第1話の前）: 会話のあいだだけ立たせて、終わったら外す（別行動に移る）
      R.Mako.ensure(); G.mako.x = p.x + 104; G.mako.face = -1;      // 二人の右に立って、向かい合う
      R.beginTalk(talk, { onEnd: function () { if (G.mako) G.mako.on = false; } });
    } else if (talk && R.TALKS && R.TALKS[talk]) R.beginTalk(talk); else R.openStage();
  };
  // シューティングのステージを受けもつもの（S.shooter: true = 横の R.Shooter（70_shooter.js。第3話 喜入）、'v' = 縦の R.VShooter（71_vshooter.js。第4話 指宿））。読めていなければ null
  R.shooterOf = function (S) { S = S || G.S; return !S || !S.shooter ? null : (S.shooter === 'v' ? R.VShooter : S.shooter === 'race' ? R.Race : S.shooter === 'chase' ? R.Chase : S.shooter === 'top' ? R.TopDown : S.shooter === 'tide' ? R.Tide : S.shooter === 'gun' ? R.Gun : S.shooter === 'rogue' ? R.Rogue : S.shooter === 'surv' ? R.Surv : S.shooter === 'hime' ? R.HimeEsc : S.shooter === 'gull' ? R.Gull : S.shooter === 'seal' ? R.Seal : S.shooter === 'tdef' ? R.TDef : S.shooter === 'uta' ? R.Uta : S.shooter === 'twin' ? R.Twin : S.shooter === 'sata' ? R.Sata : S.shooter === 'ogawa' ? R.Ogawa : S.shooter === 'tarumi' ? R.Tarumi : S.shooter === 'kanoya' ? R.Kanoya : S.shooter === 'uchinoura' ? R.Uchinoura : S.shooter === 'hana' ? R.Hana : S.shooter === 'shibushi' ? R.Shibushi : S.shooter === 'tsukiura' ? R.Tsukiura : S.shooter === 'ue' ? R.Ue : S.shooter === 'hiroba' ? R.Hiroba : S.shooter === 'school' ? R.School : S.shooter === 'sora' ? R.Sora : S.shooter === 'shiro' ? R.Shiro : S.shooter === 'ryugu' ? R.Ryugu : S.shooter === 'tsuru' ? R.Tsuru : S.shooter === 'awa' ? R.Awa : S.shooter === 'shio' ? R.Shio : S.shooter === 'saiten' ? R.Saiten : S.shooter === 'hyakki' ? R.Hyakki : S.shooter === 'kaeri' ? R.Kaeri : S.shooter === 'nagisa' ? R.Nagisa : S.shooter === 'kawa' ? R.Kawa : S.shooter === 'akari' ? R.Akari : S.shooter === 'todoke' ? R.Todoke : S.shooter === 'tsuki' ? R.Tsuki : S.shooter === 'kodama' ? R.Kodama : S.shooter === 'kura' ? R.Kura : S.shooter === 'efuda' ? R.Efuda : S.shooter === 'haizen' ? R.Haizen : S.shooter === 'waka' ? R.Waka : S.shooter === 'siomati' ? R.Siomati : S.shooter === 'raji' ? R.Raji : S.shooter === 'hama' ? R.Hama : R.Shooter) || null; };      // 'hama' = 第7章 第1話「消えない灯」（吹上浜。紅と蒼、途中から咲とひなたの、2DHD の RPG。別のページ lamp_shore.html。90_m_zr_z_hama.js。2027-01-02）      // 'raji' = 第2章の寄り道「十二台のおつかい」（指宿の枝道。たまりんが、三ノ宮先生のラジコン十二台に役を渡して、バイクの部品をとどける 2D のパズル。別のページ twelve_errands.html。90_m_zs_raji.js。2027-01-02）      // 'siomati' = 第3章の寄り道「潮待ちの入り江」（加計呂麻島。咲が、白いサンゴを光で手当てする 2D の落ちものパズル。別のページ tide_cove.html。90_m_zr_siomati.js。2027-01-02）      // 'akari' = 第3章の寄り道「島灯りの空」（古仁屋の枝道。紅と蒼が気球から飛びおり、奄美大島の上を滑空して、笠利の空港へ降りる 3D。別のページ island_lights.html。90_m_zi_akari.js。2027-01-02）      // 'waka' = 第5章の寄り道「月待ちの歌」（志布志の枝道。紅と蒼が月で戦う夜、角崎卿が、浜で影の群れを和歌でしのぐ 2D のサバイバー。別のページ moon_vigil.html。90_m_zq_waka.js。2027-01-01）      // 'haizen' = 第4章の寄り道「いただきますの朝」（与論港の枝道。百合ヶ浜の夜が明けた朝、紅と蒼が、町の食堂で料理を運ぶ 2D の配膳ゲーム。別のページ morning_table.html。90_m_zp_haizen.js。2027-01-01）      // 'tsuki' = 第6章 第5話 桜島「あしたの月」（紅は月の夜、蒼は青い昼。かさなった二つの時を かわりながら駆けのぼる 3D。別のページ tomorrow_moon.html。90_m_zk_tsuki.js。2027-01-01）      // 'kura' = 第3章の寄り道「おかえりの倉庫」（名瀬の枝道。紅が押し、蒼が引く 2D の倉庫番。別のページ cargo_home.html。90_m_zl_kura.js。2027-01-01） ／      // 'todoke' = 第4章の寄り道「花をとどける夜」（茶花の枝道。与論 ひなたが、同じ道を二度通らずに、家々の戸口へ花を置く 2D の一筆パズル。別のページ flower_night.html。90_m_zj_todoke.js。2027-01-01）      // 'kawa' = 第6章 第4話 甲突川「むこう岸」（日の沈んだばかりの川で、紅と蒼が 水切りの石を つないで、むこう岸へ届かせる 3D。別のページ far_shore.html。90_m_zh_kawa.js。2027-01-01）      // 'kaeri' = 第5章の寄り道「ふたつの空席」（外伝のマスの枝道。咲とひなたが、星砂号で地球へ帰る 3D。別のページ homeward.html。90_m_zf_kaeri.js。2027-01-01）      // 'saiten' = 第4章の寄り道「真夜中の採点」（茶花の枝道。名を名乗らない男が、巨大な帝国の騎兵を登りながら採点する 3D。Unity で作り、別のページ midnight_exam.html に組んである。90_m_ze_saiten.js。2027-01-01）      // 'shio' = 第3章の寄り道「引き潮の宮」（古仁屋の枝道。月詠ルイが、形の変わる月の刃で、潮の引いた海に立つ宮を登る 3D。Unity で作った。別のページ ebb_shrine.html。90_m_zc_shio.js。2026-12-31）      // 'tsuru' = 第6章の寄り道「名を呼ぶ城」（空の枝道。花小路 千鶴が、花札で千の霊を渡しながら、夜の鶴丸城を駆けぬける 3D。Unity で作った。別のページ crane_castle.html。90_m_zb_tsuru.js。2026-12-30）      // 'ryugu' = 第2章の寄り道「竜宮の海へ」（指宿の枝道。紅と蒼が 息を分けあって、朝の海の深い所までもぐる 3D。Unity で作った。別のページ ryugu_sea.html。90_m_z_ryugu.js。2026-12-30）      // 'shiro' = 第6章 第3話 城山「沈まない夕日」（日の止まった夕方の坂を、紅と蒼が 2 台のバイクで下って、帝国の伝令を追う 3D レース。別のページ sunset_ride.html。90_m_y_shiro.js。2026-12-29）      // 'sora' = 第6章 第2話 空「つながれた風」（昼の鹿児島市の空を、紅と蒼が 風だけで飛ぶ 3D。別のページ sky_wind.html。90_m_x_sora.js。2026-12-27）      // 'school' = 第6章 第1話 玉龍学園「奪われた光」（まだ紅い月がのぼるまえの学園を、紅と蒼が二人で攻略する 3D アクション。別のページ school_light.html。90_m_w_school.js。2026-12-25）      // 'hiroba' = 第2章の寄り道「ふたつの月の広場」（喜入の枝道。別のページ hiroba.html。90_m_v_hiroba.js）、'ue' = 第2章の寄り道「谷山の空」（谷山の枝道。別のページ sky_climb.html。90_m_ue.js）。2026-12-24      // 'tsukiura' = 第5章の外伝「月の裏側」（帝国の月面基地の横スクロールアクション。別のページ moon_base.html。90_m_tsukiura.js。2026-12-24）      // 'shibushi' = 第5章 第6話 志布志（宇宙船の 3D シューティング。別のページ moon_flight.html。90_m_shibushi.js。2026-12-23）      // 'hana' = 第5章の寄り道「桜島桟橋」（花札。90_m_hana.js。2026-12-22）      // 'uchinoura' = 第5章 第5話 内之浦（1 対 1 の対決。90_launch.js。2026-12-20）      // 'kanoya' = 第5章 第4話 鹿屋（4 人のコマンドバトル。90_kanoya.js。2026-12-18）      // 'sata' = 第5章 第1話 佐多岬（星砂の小びんでさがす探索。87_sata.js。2026-12-16）      // 'twin' = 第4章の外伝「月が分かたれた夜」（二人同時操作のアクション。86_twin.js）      // 'uta' = 第4章 第5話 百合ヶ浜の、角崎卿との歌合（リズムアクション。85_uta.js）      // 'tdef' = 第4章 第4話 赤崎鍾乳洞の、島の水を守るタワーディフェンス（84_tdef.js）      // 'seal' = 第4章 第3話 与論城跡の、魔物の源泉を封じるマインスイーパー型のパズル（83_seal.js）      // 'gull' = 第4章 第1話 与論港の、カモメに乗って嵐の海を越える横スクロール（80_gull.js）      // 'surv' = 第3章 第5話 古仁屋の見下ろしサバイバル（78_survivor.js）、'rogue' = 第3章 第4話 住用のマングローブの見下ろしローグライト（77_roguelite.js）、'race' = 第5話 開聞岳のバイクレース（72_race.js）、'chase' = 第6話 池田湖への逃走（73_chase.js）、'top' = 第3章 第1話 名瀬の見下ろしステージ（74_topdown.js）、'tide' = 第3章 第2話 大浜海岸（75_tide.js）、'gun' = 第3章 第3話 金作原の照準で撃つステージ（76_gun.js）
  // 章の題を出して、ステージの曲を始める
  R.openStage = function () { var S = G.S; G.card = { t: 0, title: S.title, sub: S.sub }; R.bgm(S.stealthBgm && R.Stealth && R.Stealth.active() ? S.stealthBgm : S.bgm); };
  // ステージクリアの評価（S 〜 D）: タイム・最大コンボ・受けたダメージ・スタイルランクを、それぞれ 0 〜 3 点で数える（合計 12 点）
  //   PAR = ステージごとの目安の秒数。縦と空のステージは敵が少ないので、コンボの目安を低くしてある。やり直した回数だけ、ダメージの点が下がる
  var PAR = { city: 180, tower: 200, sky: 120, school: 360, taniyama: 240, hirakawa: 330, naze: 330, escape: 780, chabana: 600 };      // escape（外伝）: 2026-12-03 に前半の潜入を足して長くなったぶん、300 → 540。hirakawa: 2026-12-05 に難しくした（機獣・ゴンドラ・待ち伏せ）ぶん、260 → 330
  R.stageGrade = function () {
    var s = G.stg, S = G.S; if (!s || !S) return null;
    var SHg = R.shooterOf(S); if (SHg && SHg.grade) return SHg.grade();      // シューティングのステージは、自分の評価（TIME / SCORE / MAX CHAIN / 被弾）を返す
    var sec = s.time / 60, par = PAR[S.id] || 240, ct = S.sky || S.vertical ? [20, 10, 4] : [50, 30, 12];
    var tp = sec <= par ? 3 : sec <= par * 1.35 ? 2 : sec <= par * 1.8 ? 1 : 0;
    var cp = s.combo >= ct[0] ? 3 : s.combo >= ct[1] ? 2 : s.combo >= ct[2] ? 1 : 0, nf = s.found || 0;
    if (S.stealth) cp = nf === 0 ? 3 : nf === 1 ? 2 : nf <= 3 ? 1 : 0;      // 潜入のステージ: 見つかった回数（0 回で 3 点）
    var dp = Math.max(0, (s.dmg <= 20 ? 3 : s.dmg <= 70 ? 2 : s.dmg <= 150 ? 1 : 0) - s.retry);
    var sp = s.best >= 5 ? 3 : s.best >= 4 ? 2 : s.best >= 2 ? 1 : 0;
    var total = tp + cp + dp + sp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
    return {
      rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], S.stealth ? ['ALERT', nf + ' 回', cp] : ['MAX COMBO', s.combo + ' HIT', cp], ['DAMAGE', Math.round(s.dmg) + (s.retry ? '（やり直し ' + s.retry + '）' : ''), dp], ['STYLE', R.STYLE_NAMES[s.best] || '-', sp]],
      total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D'
    };
  };
  R.newGame = function () {
    G.pl = newPlayer(); G.time = 0; G.kills = 0; G.maxCombo = 0; G.helpT = 60 * 14; G.respawn = null;
    G.unlocked = 0; G.ranks = {}; G.S = R.STAGES[0];
    G.gaiFrom = null; G.ch2Open = false; G.pro3Seen = false; G.pro5Seen = false; G.pro6Seen = false; G.pro7Seen = false; G.rew6 = false; G.honokaMet = false; G.mapSeen = null;      // つづきコードを読んだあとに「はじめから」を選んでも、前の進み具合が残らないように（64_save.js の apply は、このあとで上書きする）
    if (R.openMap) R.openMap(-1, false);      // 全体マップへ（62_map.js）。第1話のマスで決定を押すと、紅と蒼の会話からステージが始まる
    else R.startStage(0, false, 'stage1');
  };
  R.continueGame = function () {
    var p = G.pl;
    ['kurenai', 'aoi'].forEach(function (k) { var c = p.chars[k]; c.down = false; c.hp = c.max; c.sp = Math.max(c.sp, 50); });
    p.who = 'kurenai'; p.potions = Math.max(p.potions, 2);
    R.startStage(G.stageIdx, true);      // 外伝なら、startStage の soloSetup が蒼をまた「いない」にする
    // 受け身の知らせ: 2 回まで。もう受け身をとったことがある人には出さない
    if (G.ukemiTip && !G.ukemiKnow && (G.ukemiTold || 0) < 2) { G.ukemiTold = (G.ukemiTold || 0) + 1; toast('はじき飛ばされたら、空中でジャンプ！ ― 受け身で立て直せる', '#7af3ff'); }
    G.ukemiTip = false; p.hurtAt = 0;
  };
  // 縦のステージのカメラ: 足もとが画面の下から 105 ドット（y = 165）に来る高さ。下の地面より下は映さず、てっぺんより上へも行かない
  function towerCam(y) { return clamp(165 - y, 0, 165 - G.S.goal[1] + 20); }
  // 空のステージのカメラ: カメラの左端の x から、上向きの量（cam.y）を、道のり S.path の折れ線で決める
  function skyY(cx) {
    var P = G.S.path, i, a, b;
    if (cx <= P[0][0]) return P[0][1];
    for (i = 1; i < P.length; i++) { a = P[i - 1]; b = P[i]; if (cx <= b[0]) return a[1] + (b[1] - a[1]) * (cx - a[0]) / (b[0] - a[0]); }
    return P[P.length - 1][1];
  }
  R.skyY = skyY;
  // 空のステージの強制スクロール: 道のりに沿って、斜めでも同じ速さで進む。ゴールに着いたら止まる
  function skyScroll() {
    var S = G.S, end = S.path[S.path.length - 1][0], sl;
    if (G.skyWait > 0) G.skyWait--;
    else if (!G.bossDefeated && G.cam.x < end) { sl = skyY(G.cam.x + 1) - skyY(G.cam.x); G.cam.x = Math.min(end, G.cam.x + S.speed / Math.sqrt(1 + sl * sl)); }
    G.cam.y = skyY(G.cam.x);
  }
  // 縦のステージ: てっぺんの足場に立ったら、登りきってステージクリア。
  //   ボス（S.boss）がいれば、てっぺんに着いたところでボス戦になり（足場の上だけで戦う）、倒すとクリア
  function summit(p) {
    var q = G.S.goal;
    toast(G.S.goalMsg || '登頂！ ― 鉄塔のてっぺんに着いた', '#ffe04a'); R.snd('levelup'); p.joyT = 120; p.joyAll = true;
    fx({ type: 'ring', x: p.x, y: p.y - MID, life: 30, r: 70, col: '#ffe04a' });
  }
  function updGoal() {
    var S = G.S, q = S.goal, p = G.pl, b = S.boss;
    if (!G.bossDefeated && !G.boss && p.ground && Math.abs(p.y - q[1]) < 2 && p.x > q[0] && p.x < q[0] + q[2]) {
      G.shots = [];
      G.enemies.forEach(function (e) { if (!e.dead) { e.dead = true; burst(e.x, e.y - 10, 12, ['#ffe04a', '#ffffff'], 2.4, 22); } });
      if (b && R.Idachi && R.Idachi.ok()) {      // ボス戦: 足場の両端までを戦いの場にする（落ちないように）
        G.arena = [q[0] + 4, q[0] + q[2] - 4];
        G.boss = spawn(b.type, b.x, q[1]); G.boss.name = b.name; G.boss.sub = b.sub;
        G.enemies = [G.boss];
        R.Idachi.enter(G.boss, b);
      } else { G.bossDefeated = true; G.stateT = 0; summit(p); }
    }
    if (G.bossIntro > 0) G.bossIntro--;
    if (G.bossDefeated) {
      G.stateT++;
      if (G.stateT === 50 && S.endTalk && !G.endTalked && R.TALKS && R.TALKS[S.endTalk]) { G.endTalked = true; G.shots = []; R.beginTalk(S.endTalk, { mid: true }); return; }      // ゴールのあとの会話（ステージ 3）。終わると、少し間をおいてクリア
      if (G.stateT === 90) { G.arena = null; R.bgm('clear'); G.state = 'clear'; G.stateT = 0; } }
  }
  // ステージ 2 のボス（井立）が、会話を終えて去ったあと（53_idachi.js から）: 登頂して、ステージクリアへ
  R.idachiDone = function (e) {
    if (G.boss === e) G.boss = null;
    G.bossDefeated = true; G.stateT = 0; G.shots = [];
    summit(G.pl);
  };
  function updBossTrigger() {
    var S = G.S, b = S.boss, m = S.mid, p = G.pl;
    if (S.goal) { updGoal(); return; }
    // 中ボス: ステージの途中で立ちはだかる。退けると先へ進める（ステージクリアにはならない）。一騎打ちなので、ほかの敵は入れない
    var MB = m && (m.type === 'noma' ? R.Noma : R.Karate);      // 中ボスの中身（外伝の野間舌卿は 54_noma.js、ほかは黒瀬の 52_karate.js）
    if (m && MB && MB.ok() && !G.midDone && !G.boss && !G.cross && p.x > m.trigger && p.x < m.arena[1]) {
      G.arena = m.arena.slice();
      G.boss = spawn(m.type, m.x, GY); G.boss.name = m.name; G.boss.sub = m.sub; G.boss.mid = m; G.enemies.push(G.boss);
      G.enemies = G.enemies.filter(function (e) { return e === G.boss || e.x < m.arena[0] - 60 || e.x > m.arena[1] + 60; });
      G.shots = []; G.bossIntro = 150;
      MB.enter(G.boss, m);
    }
    if (!G.boss && !G.bossDefeated && p.x > b.trigger) {
      G.arena = b.arena.slice();
      G.boss = spawn(b.type, b.x, GY); G.boss.name = b.name; G.boss.sub = b.sub; G.enemies.push(G.boss);
      if (b.skin) G.boss.skin = b.skin; if (b.hp) G.boss.hp = G.boss.max = b.hp;      // 見た目と体力を変えたボス（第2章 第2話の機獣）
      if (b.type === 'dragon') G.sakuraOn = true;      // 龍との戦いが始まると、桜吹雪
      G.bossIntro = 110; R.bgm('boss'); R.snd(b.type === 'dragon' ? 'roar' : 'explosion'); shake(8);
      if (b.type === 'kcap' && R.KCap) R.KCap.enter(G.boss, b);
      if (b.type === 'hibi' && R.Hibi) R.Hibi.enter(G.boss, b);      // 茶花の子: 岬の先から走ってきて、会話のあとに帯と曲（82_chabana_boss.js）      // 外伝の隊長: 歩いてきて、会話のあとに WARNING の帯と曲（54_kcaptain.js）
      G.enemies = G.enemies.filter(function (e) { return e === G.boss || (e.x > b.arena[0] - 40 && e.x < b.arena[1]); });
      // 重機兵: 画面に入ってくるまでは攻撃せずに歩いてくる。入ってきたら紅・蒼・四角の会話。WARNING の帯は、会話のあとに出す
      if (b.type === 'guard' && !G.guardMet && R.TALKS && R.TALKS[b.talk || 'guard']) { G.guardWait = 0; G.boss.cd = 9999; G.bossIntro = 0; }      // b.talk / b.endTalk = このボスの前後の会話（なければ、第1章の重機兵のもの）
    }
    if (G.guardWait !== undefined && G.guardWait !== null && G.boss && G.boss.type === 'guard') {
      var gb = G.boss;
      if (G.guardWait === 'banner') { G.guardWait = null; G.bossIntro = 110; gb.cd = 50; }      // 会話が終わって戻ってきた
      else if (gb.x < G.cam.x + R.W - 34 || ++G.guardWait > 300) {      // 画面に入った（来なければ 5 秒で）
        G.guardMet = true; G.guardWait = 'banner'; G.shots = [];
        R.beginTalk(b.talk || 'guard', { vs: gb }); return;
      }
    }
    if (G.bossIntro > 0) G.bossIntro--;
    if (G.bossDefeated) {
      G.stateT++;
      // 龍を倒したあと: 紅・蒼・四角の会話をはさんでから、ステージクリアへ（会話が終わると stateT は 0 から数え直す）
      if (G.stateT === 40 && b.type === 'dragon' && !G.dragonEnd && R.TALKS && R.TALKS.dragon_end) { G.dragonEnd = true; G.shots = []; if (R.Mako && R.Mako.ensure) R.Mako.ensure(); R.beginTalk('dragon_end', { vs: G.boss || { x: p.x + 60 } }); ['kurenai', 'aoi'].forEach(function (k) { var q = p.chars[k]; if (q.down) { q.down = false; q.hp = Math.max(1, Math.round(q.max * 0.3)); } }); /* 2026-12-13: 倒れていた子は、大森が手当てする（会話の頭の一言。台詞を選んだあとに立たせる） */ return; }
      // 重機兵を倒したあとも同じように、会話をはさんでからステージクリアへ
      if (G.stateT === 40 && b.type === 'guard' && !G.guardEnd && R.TALKS && R.TALKS[b.endTalk || 'guard_end']) { G.guardEnd = true; G.shots = []; R.beginTalk(b.endTalk || 'guard_end', { vs: { x: G.boss ? G.boss.x : p.x + 60 } }); return; }
      if (G.stateT === 70) { G.arena = null; R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
    }
  }

  // 動く足場: 2 点の間を、ゆっくり往復する。乗っていれば一緒に運ばれる
  function updMovers() {
    var M = G.movers || [], p = G.pl, i, m, ox, oy, u;
    if (p.ground) p.mover = null;
    for (i = 0; i < M.length; i++) {
      m = M[i]; ox = m.x; oy = m.y; m.py = oy;
      u = 0.5 - 0.5 * Math.cos((G.time + m.ph) / m.per * PI * 2);
      m.x = m.x0 + m.dx * u; m.y = m.y0 + m.dy * u; m.dxl = m.x - ox;      // dxl = このフレームに動いた横の量（落とし物を運ぶ）
      if (p.ground && !(p.drop > 0) && Math.abs(p.y - oy) < 1.6 && p.x + p.w / 2 > ox && p.x - p.w / 2 < ox + m.w) { p.x += m.x - ox; p.y = m.y; p.mover = m; }
      else if (p.mover === m && p.st === 'attack' && p.atk.hopAt) p.x += m.x - ox;      // 足場の上で跳ぶ技を出している間も、一緒に運ばれる（足場だけが先へ動いて、落ちないように）
    }
  }
  // バネ: 踏むと高く跳ね上がる（二段ジャンプと空中ダッシュも戻る）
  function updSprings() {
    var K = G.springs || [], p = G.pl, i, s;
    for (i = 0; i < K.length; i++) {
      s = K[i]; if (s.t > 0) s.t--;
      if (p.ground && Math.abs(p.x - s.x) < 11 && Math.abs(p.y - s.y) < 3 && (p.st === 'free' || p.st === 'dash' || (p.st === 'attack' && !p.atk.dive && !(p.atk.kusari && p.atk.kusari.pull)))) {
        p.st = 'free'; p.entry = false; p.vy = -11; p.ground = false; p.coyote = 0; p.jumps = 1; p.airDashed = 0; p.airAtk = 0; p.airShot = 0; p.rose = true; p.landT = 0; p.stretchT = 6;
        s.t = 12; R.snd('djump'); dust(s.x, s.y, 5);
        fx({ type: 'ring', x: s.x, y: s.y - 4, life: 12, r: 20, col: '#ffe04a', flat: true });
      }
    }
  }
  // トゲ: 地面に立っていると刺さる（跳び越えるか、ダッシュで駆け抜ける）
  function updSpikes() {
    var p = G.pl, K = G.S.spikes || [], i;
    if (!p.ground || p.y < GY - 1 || p.y > GY + 2 || p.inv > 0 || p.st === 'dash' || p.st === 'special' || p.st === 'cross') return;
    for (i = 0; i < K.length; i++) if (p.x > K[i][0] + 1 && p.x < K[i][0] + K[i][1] - 1) { if (hurtPlayer(12, -p.face, false)) { p.vy = -5; } return; }
  }
  R.updatePlay = function () {
    G.t++;
    if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
    if (G.flash > 0) G.flash = Math.max(0, G.flash - 0.05);
    if (G.dazzle > 0) G.dazzle--;      // 中ボスのフラッシュで目がくらんでいる時間
    if (G.cam.shake > 0) G.cam.shake *= 0.86;
    if (G.card) { G.card.t++; if (G.card.t > 190) G.card = null; }
    if (G.toast) { G.toast.t++; if (G.toast.t > 130) G.toast = null; }
    if (G.cutin) { G.cutin.t++; if (G.cutin.t > 52) G.cutin = null; }
    if (G.helpT > 0) G.helpT--;
    if (G.comboPop > 0) G.comboPop--;
    if (G.invert > 0) G.invert--;      // とどめの一瞬の色の反転
    if (G.invertCd > 0) G.invertCd--;
    if (G.hitstop > 0) {      // ヒットストップ中の入力は次のコマへ持ち越す
      G.hitstop--; updFx();
      for (var k in R.input.hit) if (R.input.hit[k]) R.input.tap(k);
      return;
    }
    G.time++;
    if (G.comboT > 0) { G.comboT--; if (G.comboT === 0) G.combo = 0; }
    updStyle();
    if (G.stg && !G.bossDefeated) G.stg.time++;
    updMovers(); updPlayer(); updSprings(); updGimmicks(); updPShots();
    if (R.Drone) R.Drone.update(R.GX);      // 2P: 四角のドローン（テンキー。58_drone.js）
    if (R.Mako) R.Mako.update(R.GX);        // 助っ人: 大森 茉子（36_mako.js）
    if (G.slow > 0) G.slow--;
    if (G.cross) updCross(); else if (!(G.slow > 0) || G.t % 3 === 0) { updEnemies(); updShots(); }
    if (!G.cross) updTouch();
    updItems(); updFx(); updBossTrigger(); updStageEvents(); updSpikes();
    if (G.S.dun && R.Dungeon) R.Dungeon.update();      // 外伝の城の中: レバー・扉・罠・鍵（57_dungeon.js）
    if (G.S.id === 'chabana' && R.Chabana) R.Chabana.update(R.GX);      // 茶花: 入り江に落ちたら岸へ戻す・先に立っているあの子（82_chabana.js）
    if (G.S.volcano && R.Sakurajima) R.Sakurajima.update(R.GX);      // 桜島の噴火と隕石（動物園の道中だけ。56_zoo_volcano.js）
    if (G.S.stealth && R.Stealth) R.Stealth.update(R.GX);      // 潜入: 監視カメラ・警報の残り時間・増援
    // カメラ
    if (G.S.sky) { skyScroll(); return; }      // 空のステージ: 主人公には合わせず、決まった道のりを進む
    var p = G.pl, tx = p.x - R.W * 0.42 + p.face * 26, lo = 0, hi = G.S.len - R.W;
    if (G.arena && G.arena[1] - G.arena[0] >= R.W) { lo = G.arena[0]; hi = G.arena[1] - R.W; }      // 画面より狭い戦いの場（鉄塔のてっぺん）では、カメラは動かさない
    G.cam.x += (clamp(tx, lo, hi) - G.cam.x) * 0.1;
    if (G.cam.x < lo) G.cam.x += Math.min(4, lo - G.cam.x); if (G.cam.x > hi) G.cam.x -= Math.min(4, G.cam.x - hi);
    if (G.S.vertical) {
      // 縦のステージ: 高い足場に乗るとカメラが上がる。下へは戻らない（落ちたら画面の外 = ゲームオーバー）。
      //   跳んで画面の上端に近づいたときも、少し先に上げる
      var cy = Math.max(p.ground ? towerCam(p.y) : 0, towerCam(p.y + 95));      // 足もとが画面の上から 70 ドットより上に来たら
      if (cy > G.cam.y) G.cam.y = Math.min(cy, G.cam.y + Math.min(6, (cy - G.cam.y) * 0.08 + 0.3));
    } else if (G.S.dun && R.Dungeon && R.Dungeon.cam(p)) {      // 外伝の城の中: 上下の階に合わせて、カメラが上下に動く（57_dungeon.js）
    } else
    // 高い所に上がると、カメラが少し上を向く（塔の上から跳んでも、自分が画面の外へ消えない）
    G.cam.y =(G.cam.y || 0) + ((G.S.id === 'chabana' && R.ChabMaze ? R.ChabMaze.camT(p) : clamp(104 - p.y, 0, 84)) - (G.cam.y || 0)) * (G.S.id === 'chabana' ? 0.14 : 0.1);      // 茶花は、大ガジュマルのてっぺん（世界の y = -300 あたり）まで、カメラが上がる
  };
  // ステージごとの出来事（第2章 第1話 谷山）: 敵の待ち伏せ（S.ambushes）と、追われる区間（S.chase）
  //   待ち伏せ: trigger を越えると、arena の中に閉じこめられる（カメラも止まる）。waves の敵を順に全部倒すと、先へ進める
  //   追われる区間: trigger を越えると、帝国の重装ローラー車（G.chase）が後ろから迫る。追いつかれると大きなダメージで前へはね飛ばされる。
  //     車は画面の左の外には置いていかれない（いつも画面の左端のすぐ外から来る）。to まで走り抜けると、ぶつかって止まる
  function updStageEvents() {
    var S = G.S, p = G.pl, A = S.ambushes, C = S.chase, i, a, m, c;
    if (G.state !== 'play') return;
    // 途中の会話（S.story = [{ x, key, end, msg, force }]。2026-12-03 の外伝の作りこみ）: その x を越えて、地面に立っているときに始まる。
    //   潜入の警報のあいだは始めない（force は別）。そのまま 260 ドットより先へ行ったら、その会話は飛ばす。
    //   end: 'escape' = 会話のあと、潜入の区間を終えて（57_stealth.js の finish）、ステージの曲に替える。msg = そのときの知らせ
    if (S.story && !G.arena && !G.amb && !G.bossDefeated) {
      for (i = 0; i < S.story.length; i++) {
        a = S.story[i];
        if (G.storyDone[i] || p.x <= a.x) continue;
        if (a.y != null && Math.abs(p.y - a.y) > 6) continue;      // y つき（城の中）: その階に立ったときだけ
        if (!(R.TALKS && R.TALKS[a.key])) { G.storyDone[i] = true; continue; }
        var hot = !!(G.sth && !G.sth.done && G.sth.alert === 2);
        if (!a.force && (hot || (a.y == null && p.x > a.x + 260))) { if (a.y == null && p.x > a.x + 260) G.storyDone[i] = true; continue; }
        if (!p.ground || p.st !== 'free') continue;
        G.storyDone[i] = true; G.shots = []; p.vx = 0;
        R.beginTalk(a.key, { mid: true, onEnd: (function (q) { return function () {
          if (q.end === 'escape') {
            if (R.Stealth) R.Stealth.finish();
            G.enemies.forEach(function (o) { if (!o.dead && o.reinf) { o.dead = true; burst(o.x, o.y - 20, 8, ['#c8ccd6', '#ffffff'], 1.6, 18); } });
            R.bgm(G.S.bgm); R.snd('deny'); shake(7); G.flash = Math.max(G.flash || 0, 0.35);
          }
          if (q.msg) toast(q.msg, q.col || '#ff4a5e');
        }; })(a) });
        return;
      }
    }
    if (A) {
      m = G.amb;
      if (!m) {
        for (i = 0; i < A.length; i++) {
          a = A[i];
          if (!G.ambDone[i] && !G.arena && p.x > a.trigger && p.x < (a.zoneTo || a.arena[1] - 40) && (!G.S.deep || p.y < GY + 4) && (a.y == null || (p.ground && Math.abs(p.y - a.y) < 4))) {      // y つき（城の中）: その階の床に立ったとき
            G.amb = m = { i: i, wave: -1, list: [], wait: 40, t: 0 }; G.arena = a.arena.slice(); G.arenaY = a.y == null ? null : a.y;
            if (a.seal && R.Dungeon) R.Dungeon.seal(a.seal, true);      // 上の階への穴をふさぐ
            toast(a.msg || '待ち伏せだ！ ― 倒しきるまで、先へ進めない', '#ff4a5e'); R.snd('deny'); shake(6); G.flash = 0.3;
            break;
          }
        }
      }
      if (m) {
        a = A[m.i]; m.t++;
        if (m.list.every(function (e) { return e.dead || e.gone; })) {
          if (m.wait > 0) m.wait--;
          else if (m.wave + 1 < a.waves.length) {      // 次の群れ: 紅い光とともに現れる
            m.wave++; m.list = [];
            a.waves[m.wave].forEach(function (q) {
              var e = spawn(q[0], q[1], q[2]); e.amb = true; G.enemies.push(e); m.list.push(e);
              fx({ type: 'ring', x: e.x, y: e.y - 16, life: 22, r: 34, col: '#ff4a5e' }); burst(e.x, e.y - 16, 10, ['#ff4a5e', '#ffffff'], 2, 18);
            });
            R.snd('switch'); m.wait = 50;
            if (m.wave > 0) toast('まだ来る！ ― 第 ' + (m.wave + 1) + ' 波', '#ff4a5e');
          } else {      // 倒しきった
            G.ambDone[m.i] = true; G.amb = null; G.arena = null; G.arenaY = null;
            if (a.seal && R.Dungeon) R.Dungeon.seal(a.seal, false);
            toast(a.done || '突破！ ― 道が開いた', '#ffe04a'); R.snd('levelup'); p.joyT = 70; p.joyAll = true;
            G.items.push({ type: 'potion', x: clamp(p.x + 40, a.arena[0] + 30, a.arena[1] - 30), y: (a.y == null ? GY : a.y) - 16, t: 0, open: false });
          }
        }
      }
    }
    if (C && !G.chaseDone) {
      c = G.chase;
      if (!c && p.x > C.trigger && !G.arena) {
        c = G.chase = { x: G.cam.x - 90, t: 0, dead: false };
        toast(C.msg || '帝国の重装車だ！ ― 追いつかれる前に、走り抜けろ！', '#ff4a5e'); R.snd('explosion'); shake(9); R.bgm('boss');
      }
      if (c && !c.dead) {
        c.t++;
        if (c.x < G.cam.x - 90) c.x = G.cam.x - 90;
        c.x += C.speed + (c.t > 500 ? 0.15 : 0);
        if (c.t % 4 === 0) part(c.x - rand(0, 50), GY - rand(0, 6), rand(-1.2, -0.3), rand(-1, -0.2), 26, c.t % 8 ? '#c8ccd4' : '#8a8f9c', 2, 0.02);
        if (c.t % 26 === 0) { shake(2.5); R.snd('land'); }
        G.enemies.forEach(function (e) { if (!e.dead && e.x < c.x + 4 && e.y > GY - 70) { e.dead = true; burst(e.x, e.y - 14, 12, ['#ff9a3a', '#ffffff'], 2.6, 22); R.snd('hit_heavy'); } });      // 通り道の機兵は、ひきつぶされる
        if (p.x - p.w / 2 < c.x && p.y > GY - 74) {
          if (p.inv <= 0) { hurtPlayer(16, 1, true); shake(8); }
          p.x = Math.max(p.x, c.x + 6); p.vx = 4.6; if (p.ground || p.vy > -2) { p.vy = -4.2; p.ground = false; }      // 前へ、はね飛ばされる
        }
        if (c.x >= C.to) {      // 標識の柱にぶつかって、止まる
          c.dead = true; c.x = C.to; G.chaseDone = true;
          for (i = 0; i < 4; i++) burst(c.x - rand(0, 50), GY - rand(10, 60), 16, ['#ff9a3a', '#ffe04a', '#ffffff'], 3.2, 30);
          shake(12); G.flash = 0.6; R.snd('explosion'); toast(C.done || '振り切った！', '#ffe04a'); R.bgm(S.bgm); p.joyT = 70; p.joyAll = true;
        }
      }
    }
  }
  // 中ボスを退けたあと: 道が開き、ステージの曲に戻る（52_karate.js から呼ばれる）
  R.midBossDone = function (e) {
    e.dead = true; e.gone = true;
    if (G.boss === e) G.boss = null;
    G.arena = null; G.midDone = true; G.shots = [];
    R.bgm(G.S.bgm);
  };
  // 別ファイルの敵（52_karate.js）が使う部品
  R.GX = {
    fx: fx, part: part, burst: burst, text: text, toast: toast, shake: shake, dust: dust, box: box, onScreen: onScreen, groundAt: groundAt,
    moveBody: moveBody, hurtPlayer: hurtPlayer, shoot: shoot, dropItem: dropItem, gainExp: gainExp, spawn: spawn, MID: MID,
    damageEnemy: damageEnemy, hurtboxes: hurtboxes, openChests: openChests, styleAdd: styleAdd, floorAt: floorAt,      // 四角のドローン（58_drone.js）の弾
    standAt: standAt, edgeOK: edgeOK, deathY: deathY, inSolid: inSolid, startAttack: startAttack, ghost: ghost, killEnemy: killEnemy      // 外伝の城の中（57_dungeon.js）と、城の騎士（54_kcaptain.js）
  };
  R.G = G;
})();
