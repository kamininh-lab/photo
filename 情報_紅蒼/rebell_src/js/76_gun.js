// 第3章 第3話（金作原）: 照準で撃つガンシューティング。R.Gun（入口の形は 75_tide.js の R.Tide と同じ。50_game.js の R.shooterOf が S.shooter === 'gun' で選ぶ）。
//   2026-12-05 の要望:「第３章第3話を作成してください。ジャンルは遠距離攻撃をメインで使用するステージにして作りこんでほしい」
//   ユーザーが選んだこと（AskUserQuestion の答え）:
//     ・遊び方 = 照準で撃つガンシューティング（奥行きのある原生林を進み、照準で木の陰から出る敵を撃つ。物陰に隠れて矢を込め直す）
//     ・武器 = 青い月の力で新しい形に（森の古い木がためた月の光で、紅の大鎌と蒼の刀が弓の形に変わる）
//     ・物語 = 帝国の狙撃部隊が森を占拠（「月を覚えている古い木」を探している。ほのかが案内する。最後に大きな狙撃型の機兵と戦う。ルイは出ない）
//   ここから下の細部（決まり・数字・敵・地形・台詞）は、すべて私の解釈。
//   ・夜明け前の金作原の林道を、カメラが自動で進む（止まった所で戦う）。照準 = マウス / 指 / 十字キー（L で細かく）。撃つ = クリック / J / U。
//   ・紅の大弓: 矢は 5 本。押しているあいだ ためて、はなすと撃つ。ためきると「貫く矢」（盾を割り、ならんだ敵をまとめて射抜く。木と岩は抜けない）。
//     蒼の連弓: 矢は 14 本。押しているあいだ、続けて撃つ。どちらも頭（上の 3 割）に当てると「急所」で 2 倍。
//   ・隠れる = Space / 右クリック / 「隠れる」ボタン（押しているあいだ）。隠れていると弾・狙撃・爆発を受けず、矢を込め直す。隠れているあいだは撃てない。
//   ・Q = 交代（矢の数はそれぞれ）。K = 「青月の矢雨」（SP 60。見えている敵すべてに矢が降る。弾を消し、霧の迷彩をはがす）。1 = 回復薬。
//   ・敵: 機兵（木の陰から出て撃つ）/ 狙撃兵（遠くの木の上。赤い光で狙いを定め、定まると撃つ）/ 盾兵（盾は貫く矢でしか割れない）/ 偵察ドローン /
//     擲弾兵（放物線で弾を投げる。撃ち落とせる）/ 迷彩兵（霧の中で見えにくい）/ 狙撃部隊長（3 つの見張り台を移る。おとりも出す）/ 大型狙撃機兵（ボス）。
//   ・飛んでくる弾は撃ち落とせる。燃料缶を撃つと爆発する。丸太を吊ったロープを撃つと、下の敵に落ちる。
//   ・森の生きもの（アマミノクロウサギ・ルリカケス）は撃ってはいけない（月の光の矢なので傷はつかないが、評価が下がる）。
//   ・月の種（青く光る木の実）8 つ = 集めもの。撃つと手に入る（評価に入る）。森の祠 4 つ = チェックポイント。
//   ・会話のキー: kinsaku（スタートの前。林道の入口で狙撃され、武器が弓に変わる）/ kinsaku_boss（ボスの前）/ kinsaku_end（森の主の前）。台詞の ev で場面を動かす（idle）。
//   画面: 480x270 の裏キャンバス 2 枚（下の層 = 空・地面・木・敵 / 上の層 = 光・弾・粒）。その上に、細かい解像度で弓・紅・蒼・ほのかを描く。照準と文字は HUD（1920x1080）。
//   2026-12-07 の要望:「ガンシューティングの操作性と、視野性、そして爽快感と狙撃した時の快感をより強化してほしい」。足したもの（細部はすべて私の解釈）:
//   ・操作: 照準の吸いつき（はずれても、すぐ近くの敵へ矢が向かう。キー・スティックの照準は敵の上で遅くなる）/ ゲームパッドのスティックで なめらかに照準 /
//     マウスの矢印を隠す / スコープ（Shift・L・C を押しているあいだ。ホイールの上で入る・下で戻る。タッチは「スコープ」ボタン）= 照準のまわりを 2.4 倍にする。
//     スコープの中で照準を画面のふちへ寄せると、見る向きがそちらへ動く
//   ・見やすさ: 構えた敵に「狙いの輪」（縮みきると撃ってくる）/ 画面の外で構えた敵は、ふちの矢印 / 遠くで顔を出した敵に小さな印 / 機兵の赤い目は霧と夜でも光る /
//     敵と大型機兵は霧で薄くならない（地面のもやは遠くの景色だけ）/ 照準の下の枠は薄くなる / ひとことの枠は左下に小さく、題は下のほうに細く / 照準が弓に近いと弓が薄くなる
//   ・爽快感: 当たった印（急所 = 金・倒した = 赤）/ 倒すと一瞬止まり、装甲が飛び散って倒れる / 急所で倒すと頭が飛ぶ / 連続撃破 / 貫く矢でまとめて倒すと「貫通」/
//     戦いの最後の 1 体（制圧）・狙撃手・遠くの急所・見切り（撃つ寸前の狙撃手を射る）で、スローになって寄る（キルカメラ）/ 大型狙撃機兵のとどめも / 矢雨は光の柱
//   ・狙撃の快感: 紅のためきった音の直後（0.2 秒）にはなすと「ジャスト」（8）/ スコープでは照準の先の距離が出る / 40 m より遠くで倒すと「遠射 NN m」/
//     クリアの評価に「急所」（敵に当てた矢のうち急所の割合。いちばん遠い狙撃も出す）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270, FOC = 320, EYE = 1.6, NEAR = 0.7, FAR = 175, HOR0 = 112;
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', honoka: '#e6a8ff', moon: '#8fd0ff' }, NM = { kurenai: '紅', aoi: '蒼', honoka: 'ほのか' };
  var WEP = {
    kurenai: { name: '紅の大弓', en: 'CRIMSON GREATBOW', ammo: 5, dmg: 2, full: 6, just: 8, chargeT: 34, justW: 12, cd: 16, reload: 13 },
    aoi: { name: '蒼の連弓', en: 'AZURE SWIFTBOW', ammo: 14, dmg: 1, cd: 7, reload: 5 }
  };
  var SP_COST = 60, NSEED = 8, LOCK_FIRE = 1;
  var ZOOM_SCOPE = 2.4, ZOOM_CAM = 1.6, MAG_R = 5, LONG_SHOT = 40;      // スコープの倍率・キルカメラの寄り・照準が吸いつく距離（480x270 のドット）・遠射の距離（m）
  var M = null, Z = null, ckpt = 0, keep = null, seedN = null, rng = Math.random;
  var cvLo = null, gLo = null, cvHi = null, gHi = null, ART = null, honImg = null;
  var ptr = { x: W / 2, y: H * 0.45, down: false, rdown: false, press: false, release: false, moved: false, touch: false, wheel: 0 };

  function other(w) { return w === 'kurenai' ? 'aoi' : 'kurenai'; }
  function lerp(a, b, u) { return a + (b - a) * u; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function mk(w, h) { var c = R.mk(w, h), g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function rgb(c) { return 'rgb(' + Math.round(c[0]) + ',' + Math.round(c[1]) + ',' + Math.round(c[2]) + ')'; }
  function mixc(a, b, u) { return [lerp(a[0], b[0], u), lerp(a[1], b[1], u), lerp(a[2], b[2], u)]; }

  // ================================================================ マウスと指（照準）
  //   #screen の上の位置を、480x270 の絵のドットに直して持つ。このステージで遊んでいるあいだだけ使う（ほかの画面では何もしない）
  function live() { return !!Z && G.state === 'shoot' && !!G.S && G.S.shooter === 'gun'; }
  function ptrPos(e, scr) { var r = scr.getBoundingClientRect(); ptr.x = clamp((e.clientX - r.left) / (r.width || 1) * W, 0, W - 1); ptr.y = clamp((e.clientY - r.top) / (r.height || 1) * H, 0, H - 1); }
  function hookPointer() {
    var scr = document.getElementById('screen'); if (!scr || scr._gunHook) return; scr._gunHook = 1;
    scr.addEventListener('pointermove', function (e) { if (!live()) return; if (e.pointerType === 'touch' && !ptr.down) return; ptrPos(e, scr); ptr.moved = true; ptr.touch = e.pointerType === 'touch'; });
    scr.addEventListener('pointerdown', function (e) {
      if (!live()) return; ptrPos(e, scr); ptr.moved = true; ptr.touch = e.pointerType === 'touch';
      if (e.button === 2) { ptr.rdown = true; e.preventDefault(); return; }
      ptr.down = true; ptr.press = true;
    });
    var up = function (e) { if (e.button === 2) { ptr.rdown = false; return; } if (ptr.down) { ptr.down = false; ptr.release = true; } };
    scr.addEventListener('pointerup', up); scr.addEventListener('pointercancel', function () { ptr.down = false; ptr.rdown = false; ptr.release = true; });
    scr.addEventListener('contextmenu', function (e) { if (live() || (Z && G.S && G.S.shooter === 'gun')) e.preventDefault(); });
    scr.addEventListener('wheel', function (e) { if (!live()) return; e.preventDefault(); ptr.wheel = e.deltaY < 0 ? 1 : e.deltaY > 0 ? -1 : 0; }, { passive: false });      // ホイール: 上 = スコープをのぞく / 下 = やめる
    window.addEventListener('blur', function () { ptr.down = false; ptr.rdown = false; });
  }
  // マウスの矢印は、このステージで遊んでいるあいだだけ隠す（照準と重ならないように）。会話・ポーズ・ほかの画面では元に戻す
  var curHid = false;
  function hideCursor(on) { if (on === curHid) return; curHid = on; var scr = document.getElementById('screen'); if (scr) scr.style.cursor = on ? 'none' : ''; }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', hookPointer); else hookPointer();

  // ================================================================ 道すじ（林道）と、場面の台本
  //   世界の座標: x = 横（右が +）、y = 高さ（上が +）、z = 奥（前へ進むと +）。単位はおよそ 1 m。カメラは道の上を進む
  var PATH = [[-60, 0], [0, 0], [40, 0.6], [90, -1.6], [140, 1.2], [190, 3.6], [240, 5.2], [290, 3.0], [340, -0.8], [390, -3.6], [440, -4.6], [490, -2.0], [540, 1.4], [590, 3.0], [640, 2.2], [700, 0.8], [760, 0], [900, 0]];
  function pathX(z) {
    var i, a, b, u;
    if (z <= PATH[0][0]) return PATH[0][1];
    for (i = 0; i < PATH.length - 1; i++) { a = PATH[i]; b = PATH[i + 1]; if (z <= b[0]) { u = (z - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * (1 - Math.cos(u * PI)) / 2; } }
    return PATH[PATH.length - 1][1];
  }
  function slope(z) { return (pathX(z + 3) - pathX(z - 3)) / 6; }
  // 区間（HUD の地名・霧の濃さ・空の明るさ）
  var ZONES = [[0, '金作原の入口'], [112, 'ヒカゲヘゴの谷'], [292, '帝国の前線基地'], [452, '霧の沢'], [618, '森の主の広場']];
  function zoneAt(z) { var n = ZONES[0][1], i; for (i = 0; i < ZONES.length; i++) if (z >= ZONES[i][0]) n = ZONES[i][1]; return n; }
  // 台本。go = その z まで進む（amb = 通りがかりの待ち伏せ。z は絶対）/ fight = 止まって戦う（dz・dx は止まった所からの奥・横）/ ck = 森の祠 / talk / boss / end
  //   sp の型: soldier（cov = 隠れる物、side = 顔を出す向き、rise = 物の上へ立ち上がる）/ sniper（y = 見張り台の高さ）/ shield / drone / mortar / cloak / captain / rabbit / bird
  var STEPS = [
    { go: 14, spd: 0.05 },
    { fight: 1, look: 0.05, sp: [
      { ty: 'soldier', dx: -4.4, dz: 21, cov: 'hego', side: 1, t: 30 },
      { ty: 'soldier', dx: 3.8, dz: 25, cov: 'hego', side: -1, t: 150 },
      { ty: 'soldier', dx: 7.6, dz: 31, cov: 'rock', rise: 1, t: 260 },
      { ty: 'sniper', dx: 10, dz: 64, y: 7.5, t: 430, lockT: 170, first: 1 }] },
    { go: 58, spd: 0.12, amb: [{ ty: 'soldier', dx: -5.2, z: 74, cov: 'fern', rise: 1 }, { ty: 'soldier', dx: 5.6, z: 80, cov: 'hego', side: -1 }] },
    { fight: 2, look: -0.04, sp: [
      { ty: 'soldier', dx: -6, dz: 24, cov: 'tree', side: 1, t: 10 },
      { ty: 'soldier', dx: 2.6, dz: 28, cov: 'rock', rise: 1, t: 70 },
      { ty: 'soldier', dx: 6.8, dz: 22, cov: 'hego', side: -1, t: 150 },
      { ty: 'rabbit', dx: -5, dz: 11, dir: 1, t: 230 },
      { ty: 'drone', dx: 9, dz: 20, y: 3.2, t: 320 },
      { ty: 'drone', dx: -9, dz: 24, y: 4.0, t: 380 },
      { ty: 'soldier', dx: -3.4, dz: 34, cov: 'log', rise: 1, t: 430 }] },
    { ck: 1 },
    { go: 150, spd: 0.12, amb: [{ ty: 'drone', dx: 8, z: 136, y: 3.4 }, { ty: 'drone', dx: -8, z: 142, y: 2.8 }] },
    { fight: 3, look: 0.02, sp: [
      { ty: 'shield', dx: -1.6, dz: 30, t: 10 },
      { ty: 'shield', dx: 2.4, dz: 34, t: 90 },
      { ty: 'soldier', dx: -5.2, dz: 40, cov: 'rock', rise: 1, t: 200 },
      { ty: 'soldier', dx: 5.4, dz: 42, cov: 'hego', side: -1, t: 260 }] },
    { go: 196, spd: 0.11 },
    { fight: 4, look: 0.1, rope: { dx: 6.4, dz: 23, y: 5.4 }, sp: [
      { ty: 'soldier', dx: 5.0, dz: 23, rise: 1, cov: 'fern', t: 20 },
      { ty: 'soldier', dx: 6.4, dz: 23.6, rise: 1, cov: 'fern', t: 34 },
      { ty: 'soldier', dx: 7.8, dz: 23, rise: 1, cov: 'fern', t: 48 },
      { ty: 'soldier', dx: -5.6, dz: 28, cov: 'hego', side: 1, t: 200 },
      { ty: 'mortar', dx: -2.6, dz: 50, cov: 'crate', t: 260 },
      { ty: 'soldier', dx: 8.5, dz: 34, cov: 'tree', side: -1, t: 380 }] },
    { go: 250, spd: 0.12, amb: [{ ty: 'bird', dx: -9, z: 262, y: 5, dir: 1 }] },
    { fight: 5, look: -0.06, sp: [
      { ty: 'soldier', dx: -4, dz: 26, cov: 'hego', side: 1, t: 10 },
      { ty: 'sniper', dx: -13, dz: 70, y: 8.5, t: 120, lockT: 120 },      // dx -11 だと、手前の兵士のヘゴの幹で、ちょうど隠れていた（2026-12-07）
      { ty: 'soldier', dx: 4.4, dz: 30, cov: 'rock', rise: 1, t: 180 },
      { ty: 'sniper', dx: 11, dz: 76, y: 9.5, t: 300, lockT: 120 },
      { ty: 'soldier', dx: -2.9, dz: 38, cov: 'log', rise: 1, t: 420 }] },
    { ck: 2 },
    { go: 322, spd: 0.12, banner: '帝国の前線基地', amb: [{ ty: 'soldier', dx: -6, z: 318, cov: 'stump', rise: 1 }, { ty: 'soldier', dx: 6.4, z: 324, cov: 'crate', rise: 1 }] },
    { fight: 6, look: 0.0, bar: [[-3.4, 26], [3.2, 30.5], [6.4, 27]], sp: [
      { ty: 'soldier', dx: -2.6, dz: 26, cov: 'crate', rise: 1, t: 10 },
      { ty: 'soldier', dx: 2.4, dz: 30, cov: 'crate', rise: 1, t: 60 },
      { ty: 'soldier', dx: 7.4, dz: 27, cov: 'crate', rise: 1, t: 120 },
      { ty: 'mortar', dx: -4, dz: 52, cov: 'crate', t: 180 },
      { ty: 'mortar', dx: 5, dz: 56, cov: 'crate', t: 300 },
      { ty: 'soldier', dx: -7.6, dz: 34, cov: 'tent', side: 1, t: 240 },
      { ty: 'drone', dx: 10, dz: 26, y: 3.5, t: 420 },
      { ty: 'drone', dx: -10, dz: 30, y: 4.2, t: 470 }] },
    { go: 358, spd: 0.1 },
    { fight: 7, look: -0.22, bar: [[-8.5, 30]], sp: [
      { ty: 'shield', dx: -6, dz: 30, t: 10 },
      { ty: 'shield', dx: -10, dz: 34, t: 80 },
      { ty: 'soldier', dx: -13, dz: 38, cov: 'tent', side: 1, t: 150 },
      { ty: 'soldier', dx: -3.6, dz: 40, cov: 'crate', rise: 1, t: 220 },
      { ty: 'sniper', dx: -16, dz: 72, y: 9, t: 330, lockT: 110 }] },
    { go: 412, spd: 0.12 },
    { fight: 8, look: 0.04, bar: [[-2.3, 30], [4.8, 33]], sp: [
      { ty: 'soldier', dx: -5.6, dz: 26, cov: 'crate', rise: 1, t: 10 },
      { ty: 'soldier', dx: -2.9, dz: 31, cov: 'crate', rise: 1, t: 50 },
      { ty: 'soldier', dx: 3.6, dz: 34, cov: 'crate', rise: 1, t: 90 },
      { ty: 'soldier', dx: 8, dz: 28, cov: 'tent', side: -1, t: 150 },
      { ty: 'rabbit', dx: 6, dz: 12, dir: -1, t: 260 },
      { ty: 'drone', dx: -10, dz: 22, y: 3, t: 300 },
      { ty: 'drone', dx: 10, dz: 24, y: 4, t: 340 },
      { ty: 'drone', dx: 0, dz: 40, y: 6, t: 400 },
      { ty: 'mortar', dx: 2.8, dz: 54, cov: 'crate', t: 460 },
      { ty: 'soldier', dx: -8, dz: 38, cov: 'tent', side: 1, t: 520 }] },
    { ck: 3 },
    { go: 500, spd: 0.11, banner: '霧の沢', amb: [{ ty: 'cloak', dx: -5, z: 520 }, { ty: 'cloak', dx: 5.5, z: 524 }] },
    { fight: 9, look: 0.03, sp: [
      { ty: 'cloak', dx: -6, dz: 26, t: 10 },
      { ty: 'cloak', dx: 3, dz: 30, t: 90 },
      { ty: 'cloak', dx: 7.5, dz: 24, t: 200 },
      { ty: 'drone', dx: -9, dz: 22, y: 3.4, t: 280 },
      { ty: 'drone', dx: 9, dz: 26, y: 2.8, t: 330 },
      { ty: 'sniper', dx: 12, dz: 66, y: 9, t: 420, lockT: 110 }] },
    { go: 548, spd: 0.1 },
    { fight: 10, look: 0.0, captain: { dz: 62, nests: [[-10, 9], [0.5, 11], [11, 8.5]] }, sp: [] },
    { go: 614, spd: 0.1 },
    { ck: 4 },
    { go: 648, spd: 0.07, banner: '森の主の広場' },
    { talk: 'kinsaku_boss' },
    { boss: 1, dz: 40 },
    { end: 1 }
  ];
  // 月の種（集めもの）: [横（道から）, 奥（絶対の z）, 高さ]
  var SEEDS = [[-5.6, 84, 3.2], [6.2, 228, 5.6], [-3.6, 263, 0.7], [4.6, 404, 1.0], [-7.2, 516, 6.2], [5.2, 561, 4.2], [-2.6, 600, 0.5], [7.2, 637, 7.0]];
  // 森の祠（チェックポイント）の z（ck の番号の順）
  var CK_Z = [0, 58, 250, 412, 614];

  // ================================================================ 景色と台本を組み立てる
  function build() {
    var r = R.rng(9137), z = 0, i, s, o, x;
    M = { scen: [], steps: [], seeds: [], total: 0, solid: [], ropes: [] };
    function sc(k, x, z, s, ex) { var o = { k: k, x: x, z: z, s: s || 1, v: (r() * 4) | 0, fix: false }, q; if (ex) for (q in ex) o[q] = ex[q]; M.scen.push(o); return o; }
    function fixAt(k, x, z, s, ex) { var o = sc(k, x, z, s, ex); o.fix = true; return o; }
    // 台本をたどって、隠れる物・見張り台・燃料缶・ロープを置く
    STEPS.forEach(function (st, n) {
      var S = {}, q; for (q in st) S[q] = st[q];
      if (st.go !== undefined) { S.from = z; z = st.go; if (st.amb) S.amb = st.amb.map(function (a) { var b = mkSpawn(a, a.z); b.at = a.z - (a.ty === 'drone' || a.ty === 'bird' ? 30 : 24); return b; }); }
      if (st.fight) {
        S.z = z;
        S.sp = st.sp.map(function (a) { return mkSpawn(a, z + a.dz); });
        if (st.bar) S.bars = st.bar.map(function (b) { var bz = z + b[1]; return fixAt('barrel', pathX(bz) + b[0], bz, 1, { hp: 1, boom: 0 }); });
        if (st.rope) { var rz = z + st.rope.dz, rx = pathX(rz) + st.rope.dx; fixAt('tree', rx - 3.4, rz + 0.8, 1.05); fixAt('tree', rx + 3.4, rz + 1.2, 1.0); S.ropeO = { x: rx, z: rz, y: st.rope.y, cut: false, fall: 0, vy: 0, ly: st.rope.y - 1.2 }; M.ropes.push(S.ropeO); }
        if (st.captain) { S.cap = { z: z + st.captain.dz, nests: st.captain.nests.map(function (q) { var nz = z + st.captain.dz + (q[0] * 0.3), nx = pathX(nz) + q[0]; fixAt('tree', nx, nz + 1.6, 1.25, { nest: q[1] }); return { x: nx, z: nz, y: q[1] }; }) }; M.total++; }
      }
      if (st.boss) { S.z = z; S.bz = z + st.dz; M.total++; }
      if (st.ck) { S.z = z; fixAt('shrine', pathX(z + 7) - 3.1, z + 7, 1); }
      M.steps.push(S);
    });
    function mkSpawn(a, az) {
      var b = {}, q; for (q in a) b[q] = a[q];
      b.z = az; b.x = pathX(az) + a.dx;
      if (a.ty !== 'rabbit' && a.ty !== 'bird') M.total++;
      if (a.cov) {      // 隠れる物を置く（敵はその少し奥）
        var cz = az - 0.5, cx = b.x;
        if (a.side) cx = b.x;      // 横から顔を出す: 物と同じ x にいて、顔を出すと横へずれる
        b.covO = fixAt(a.cov, cx, cz, a.cov === 'tree' ? 0.9 : 1, {});
      }
      if (a.ty === 'sniper') { b.covO = fixAt('tree', b.x, az + 1.5, 1.2, { nest: a.y }); }
      if (a.ty === 'mortar' && !a.cov) b.covO = fixAt('crate', b.x, az - 0.5, 1);
      return b;
    }
    // 月の種
    SEEDS.forEach(function (q, n) { var sx = pathX(q[1]) + q[0]; M.seeds.push({ x: sx, z: q[1], y: q[2], n: n }); if (q[2] > 2.5) fixAt(q[2] > 5 ? 'hego' : 'tree', sx + (q[0] < 0 ? -0.6 : 0.6), q[1] + 0.8, q[2] > 5 ? 1.1 : 0.9); });
    // 森の主（いちばん奥の大きな木）と、帝国の基地の物
    M.giant = { x: pathX(772) + 5, z: 772 };
    for (z = 296; z < 450; z += 9 + r() * 6) {      // 伐採地: 切り株・テント・照明
      x = pathX(z); s = r() < 0.5 ? -1 : 1;
      sc(r() < 0.55 ? 'stump' : 'crate', x + s * (5 + r() * 9), z, 0.9 + r() * 0.3);
      if (r() < 0.35) sc('tent', x - s * (9 + r() * 8), z + 3, 1);
      if (r() < 0.3) sc('lamp', x + s * (4 + r() * 3), z + 1, 1);
    }
    // 夜明け前の林道の入口の、木の看板と、会話の場面の木（月の光をためた古い木・狙撃で撃たれるヘゴ）
    fixAt('sign', pathX(9) - 3.4, 9, 1);
    M.oldTree = fixAt('tree', pathX(7.5) + 4.6, 7.5, 1.35, { old: true });
    M.shotHego = fixAt('hego', pathX(4.4) - 3.2, 4.4, 1.05, {});
    // 敵を見る線（止まって戦う場所・待ち伏せが出る場所から、敵まで）。景色の木は、この線の上には置かない（見えない敵・矢の届かない敵を作らない）
    var SIGHT = [], CLR = { hego: 0.9, tree: 1.6, fern: 1.2, rock: 1.4, log: 2.2 };
    M.steps.forEach(function (S) {
      if (S.sp) S.sp.forEach(function (b) { SIGHT.push([pathX(S.z), S.z, b.x, b.z - 0.7]); });
      if (S.amb) S.amb.forEach(function (b) { [b.at, (b.at + b.z) / 2].forEach(function (cz) { SIGHT.push([pathX(cz), cz, b.x, b.z - 0.7]); }); });
      if (S.cap) S.cap.nests.forEach(function (q) { SIGHT.push([pathX(S.z), S.z, q.x, q.z - 0.5]); });
    });
    M.seeds.forEach(function (q) { SIGHT.push([pathX(q.z - 22), q.z - 22, q.x, q.z - 0.3]); });
    function blocks(x, z, c) {
      for (var j = 0; j < SIGHT.length; j++) {
        var L = SIGHT[j]; if (z <= L[1] + 0.5 || z >= L[3]) continue;
        var u = (z - L[1]) / (L[3] - L[1]), lx = L[0] + (L[2] - L[0]) * u; if (Math.abs(x - lx) < c) return true;
      }
      return false;
    }
    // 景色の木（道を空けて、両側に）
    for (z = -30; z < 820; z += 1.6 + r() * 1.8) {
      var base = pathX(z), dense = z > 452 && z < 618 ? 1.25 : z > 292 && z < 452 ? 0.45 : 1;
      for (s = -1; s <= 1; s += 2) {
        if (r() > 0.78 * dense) continue;
        var off = 3.6 + Math.pow(r(), 1.4) * 34, k = r(), kind;
        if (z > 292 && z < 452 && off < 14) continue;      // 伐採地は開けている
        if (z > 636 && z < 716 && off < 15) continue;      // 森の主の広場（ボスと戦う所）も開けている
        kind = k < 0.42 ? 'hego' : k < 0.62 ? 'tree' : k < 0.86 ? 'fern' : k < 0.95 ? 'rock' : 'log';
        if (z > 452 && z < 618 && k > 0.5 && k < 0.62) kind = 'tree';
        if (kind === 'fern' && off > 16) kind = 'hego';
        x = base + s * off;
        if (blocks(x, z, CLR[kind] || 1)) continue;
        var near = false;
        for (i = M.scen.length - 1; i >= 0 && i > M.scen.length - 400; i--) { o = M.scen[i]; if (o.fix && Math.abs(o.z - z) < 4 && Math.abs(o.x - x) < 3.2) { near = true; break; } }
        if (near) continue;
        sc(kind, x, z, kind === 'hego' ? 0.8 + r() * 0.5 : kind === 'tree' ? 0.85 + r() * 0.4 : 0.8 + r() * 0.5);
      }
      if (r() < 0.25) sc('fern', base + (r() < 0.5 ? -1 : 1) * (3.1 + r() * 1.5), z, 0.6 + r() * 0.3);      // 道ばたの小さなシダ
    }
    // 沢（霧の沢の、道を横切る小川）と、飛び石
    M.stream = [590, 604];
    for (i = 0; i < 5; i++) sc('stone', pathX(592 + i * 2.6) + (i % 2 ? 0.7 : -0.6), 592 + i * 2.6, 0.9);
    // 当たりのある物（矢が刺さって止まる）
    M.scen.forEach(function (q) { var b = SOLID[q.k]; if (b) q.sol = [b[0] * q.s, b[1] * q.s, (b[2] || 0) * q.s]; });
  }
  // 当たり（幅, 高さ, 下の高さ）。m 単位で、根もとのまん中から
  var SOLID = { hego: [0.42, 7.2], tree: [1.4, 6.5], rock: [1.7, 1.25], crate: [1.6, 1.0], tent: [4.2, 2.4], log: [3.4, 0.62], stump: [1.0, 0.75], shrine: [0.9, 1.3], sign: [1.0, 1.6] };

  // ================================================================ 絵（すべてコードで描く。ppm = 1 m あたりのドット数。根もと = 下のまん中）
  function px(g, x, y, c) { g.fillStyle = c; g.fillRect(Math.round(x), Math.round(y), 1, 1); }
  function line(g, x0, y0, x1, y1, c, w) { var n = Math.max(1, Math.ceil(Math.max(Math.abs(x1 - x0), Math.abs(y1 - y0)))), i, k = w || 1; g.fillStyle = c; for (i = 0; i <= n; i++) g.fillRect(Math.round(x0 + (x1 - x0) * i / n - (k - 1) / 2), Math.round(y0 + (y1 - y0) * i / n - (k - 1) / 2), k, k); }
  function ell(g, cx, cy, rx, ry, c) { g.fillStyle = c; for (var y = -ry; y <= ry; y++) { var hw = Math.round(rx * Math.sqrt(Math.max(0, 1 - (y * y) / (ry * ry)))); g.fillRect(Math.round(cx - hw), Math.round(cy + y), hw * 2 + 1, 1); } }
  function spr(c, ppm, ex) { var o = { c: c, ppm: ppm }, q; if (ex) for (q in ex) o[q] = ex[q]; return o; }
  // ヒカゲヘゴ（大きなシダの木）: 細い幹に、葉の落ちたあとの模様。てっぺんから長い葉が弧をえがいて垂れる
  function artHego(v) {
    var w = 136, h = 160, q = mk(w, h), g = q[1], cx = 68, top = 46 + v * 5, bend = (v % 2 ? 1 : -1) * (2 + v * 1.5), y, u, x, i, j;
    for (y = h - 1; y > top; y--) {
      u = (h - y) / (h - top); x = cx + bend * u * u; var tw = 2.6 - u * 0.8;
      g.fillStyle = '#2a1e1c'; g.fillRect(Math.round(x - tw - 1), y, Math.round(tw * 2 + 2), 1);
      g.fillStyle = '#4a362e'; g.fillRect(Math.round(x - tw), y, Math.round(tw * 2), 1);
      if ((y + v * 3) % 7 < 2) { px(g, x - 1, y, '#6e5448'); px(g, x + 1, y, '#7a6050'); }
      if ((y + v) % 11 === 0) px(g, x + tw - 1, y, '#5f8fb0');      // 月の光の照り返し
    }
    var tx = cx + bend, n = 11;
    for (i = 0; i < 5; i++) { var a0 = PI * (0.62 + i * 0.07) * (i % 2 ? 1 : -1) + PI / 2; line(g, tx, top + 4, tx + Math.cos(a0) * 10, top + 18 + i * 3, '#5a4030'); }      // 枯れて垂れた古い葉
    for (i = 0; i < n; i++) {
      var a = -PI + (i + 0.5) / n * PI + (hash(i * 13 + v) - 0.5) * 0.25, L = 46 + hash(i * 7 + v * 3) * 20, droop = 0.55 + hash(i + v * 5) * 0.4, lastX = tx, lastY = top;
      for (j = 1; j <= 24; j++) {
        var t = j / 24, fx = tx + Math.cos(a) * L * t, fy = top + Math.sin(a) * L * t * 0.62 + droop * L * t * t * 0.9;
        line(g, lastX, lastY, fx, fy, '#1c4234');
        var pl = (1 - t) * 8 + 1.5, nx = -Math.sin(a), ny = Math.cos(a) * 0.62;
        if (j % 2 === 0) { line(g, fx, fy, fx + nx * pl, fy + Math.abs(ny) * pl + 2, '#2f6e4e'); line(g, fx, fy, fx - nx * pl, fy + Math.abs(ny) * pl + 2, '#2a6046'); px(g, fx + nx * pl * 0.5, fy - 1, '#58a070'); }
        if (j % 6 === 3) px(g, fx, fy - 1, '#8fd0b0');
        lastX = fx; lastY = fy;
      }
    }
    for (i = 0; i < 3; i++) { ell(g, tx - 3 + i * 3, top - 2 - (i % 2) * 2, 1.5, 1.5, '#7ab87a'); px(g, tx - 3 + i * 3, top - 3 - (i % 2) * 2, '#b8e8a8'); }      // 若い葉の渦巻き
    return spr(q[0], 16);
  }
  // 大きな広葉樹（スダジイ）: 板のような根・太い幹・こんもりした葉。苔とつる
  function artTree(v) {
    var w = 150, h = 176, q = mk(w, h), g = q[1], cx = 75, i, y, u;
    for (y = h - 1; y > 60; y--) {
      u = (h - y) / (h - 60); var tw = 9 - u * 3 + (y > h - 22 ? (y - (h - 22)) * 0.9 : 0);
      g.fillStyle = '#2a2220'; g.fillRect(Math.round(cx - tw - 1), y, Math.round(tw * 2 + 2), 1);
      g.fillStyle = '#4a3c36'; g.fillRect(Math.round(cx - tw), y, Math.round(tw * 2), 1);
      g.fillStyle = '#5e4e46'; g.fillRect(Math.round(cx - tw + 2), y, 3, 1);
      if ((y * 7 + v) % 13 < 3) { g.fillStyle = '#3a5a3a'; g.fillRect(Math.round(cx - tw), y, Math.round(tw * 0.8), 1); }      // 苔
    }
    for (i = 0; i < 3; i++) line(g, cx + (i - 1) * 4, 92, cx + (i - 1) * 30, 58 + i * 4, '#3a2e2a', 3);      // 枝
    var cl = [[0, 40, 44, 30], [-34, 56, 30, 22], [34, 54, 32, 22], [-18, 28, 26, 20], [20, 26, 28, 20], [0, 64, 30, 16]];
    cl.forEach(function (c, k) { ell(g, cx + c[0], c[1], c[2], c[3], '#163428'); });
    cl.forEach(function (c, k) { ell(g, cx + c[0] - 2, c[1] - 3, c[2] - 5, c[3] - 5, '#1f4632'); });
    cl.forEach(function (c, k) { for (i = 0; i < 26; i++) { var a = hash(k * 31 + i + v * 7) * PI * 2, rr = hash(k * 17 + i * 3 + v) * 0.8; px(g, cx + c[0] + Math.cos(a) * c[2] * rr, c[1] + Math.sin(a) * c[3] * rr - 2, i % 3 ? '#2e6040' : '#4a8a5a'); } });
    for (i = 0; i < 4; i++) { var vx = cx - 40 + i * 26 + v * 3; line(g, vx, 40 + i * 6, vx + 2, 96 + i * 5, '#2a4a30'); }      // 垂れたつる
    return spr(q[0], 14);
  }
  function artFern(v) {
    var w = 56, h = 28, q = mk(w, h), g = q[1], cx = 28, i, j;
    for (i = 0; i < 9; i++) {
      var a = -PI + (i + 0.5) / 9 * PI, L = 18 + hash(i + v * 9) * 9, lx = cx, ly = h - 1;
      for (j = 1; j <= 10; j++) { var t = j / 10, fx = cx + Math.cos(a) * L * t, fy = h - 1 + Math.sin(a) * L * t * 0.9 + t * t * 10; line(g, lx, ly, fx, fy, '#1e4a36'); if (j % 2) { px(g, fx, fy - 1, '#3a7a52'); px(g, fx + 1, fy, '#2c6044'); } lx = fx; ly = fy; }
    }
    return spr(q[0], 16);
  }
  function artRock(v) {
    var w = 46, h = 32, q = mk(w, h), g = q[1];
    ell(g, 23, 19, 21, 12, '#2a2e3a'); ell(g, 22, 17, 19, 11, '#4a5060'); ell(g, 19, 14, 13, 7, '#5e6676'); ell(g, 22, 10, 15, 5, '#2e5a3a'); ell(g, 20, 9, 10, 3, '#4a8a52');
    g.fillStyle = '#2a2e3a'; g.fillRect(2, 30, 42, 2);
    return spr(q[0], 18);
  }
  function artLog() {
    var q = mk(76, 18), g = q[1];
    g.fillStyle = '#2a1e18'; g.fillRect(2, 3, 72, 14); g.fillStyle = '#4a3428'; g.fillRect(3, 4, 70, 11); g.fillStyle = '#5e4434'; g.fillRect(3, 4, 70, 3);
    g.fillStyle = '#3a6a3a'; g.fillRect(10, 3, 20, 2); g.fillRect(44, 3, 14, 2);
    ell(g, 70, 10, 5, 7, '#6e5440'); ell(g, 70, 10, 3, 5, '#8a6e52'); px(g, 70, 10, '#5a4030');
    return spr(q[0], 20);
  }
  function artStump() {
    var q = mk(30, 20), g = q[1];
    g.fillStyle = '#3a2a22'; g.fillRect(4, 6, 22, 14); g.fillStyle = '#5a4234'; g.fillRect(5, 7, 20, 12);
    ell(g, 15, 6, 11, 3, '#c8a878'); ell(g, 15, 6, 7, 2, '#a88a60'); ell(g, 15, 6, 3, 1, '#c8a878');
    g.fillStyle = '#2a1e18'; g.fillRect(1, 18, 28, 2);
    return spr(q[0], 20);
  }
  function artCrate() {
    var q = mk(36, 24), g = q[1];
    g.fillStyle = '#1a1e2a'; g.fillRect(0, 2, 36, 22); g.fillStyle = '#4a5268'; g.fillRect(1, 3, 34, 20); g.fillStyle = '#5e6880'; g.fillRect(1, 3, 34, 4);
    g.fillStyle = '#8a1e2e'; g.fillRect(1, 12, 34, 3); g.fillStyle = '#2a3040'; g.fillRect(17, 3, 2, 20);
    ell(g, 9, 17, 3, 3, '#c83a4a'); px(g, 9, 17, '#ffd0d0');
    return spr(q[0], 22);
  }
  function artTent() {
    var q = mk(84, 46), g = q[1], y;
    for (y = 0; y < 44; y++) { var hw = 4 + y * 0.9; g.fillStyle = y < 3 ? '#6a7466' : '#4e5a4c'; g.fillRect(Math.round(42 - hw), y + 2, Math.round(hw * 2), 1); g.fillStyle = '#3a4438'; g.fillRect(Math.round(42 - hw), y + 2, 3, 1); }
    g.fillStyle = '#1a1e18'; g.fillRect(34, 22, 16, 24); ell(g, 42, 12, 5, 5, '#8a1e2e'); ell(g, 42, 12, 3, 3, '#c83a4a');
    return spr(q[0], 18);
  }
  function artLamp() {
    var q = mk(14, 58), g = q[1];
    g.fillStyle = '#2a2e3a'; g.fillRect(6, 8, 2, 50); g.fillRect(2, 54, 10, 4); g.fillStyle = '#4a5060'; g.fillRect(1, 2, 12, 7); g.fillStyle = '#fff0c0'; g.fillRect(2, 6, 10, 2);
    return spr(q[0], 20);
  }
  function artBarrel() {
    var q = mk(13, 19), g = q[1], y;
    g.fillStyle = '#2a2010'; g.fillRect(0, 1, 13, 18); g.fillStyle = '#e0b020'; g.fillRect(1, 2, 11, 16);
    for (y = 4; y < 16; y += 4) { g.fillStyle = '#1a1a1a'; g.fillRect(1, y, 11, 2); }
    g.fillStyle = '#f8d860'; g.fillRect(2, 2, 2, 16); g.fillStyle = '#c83a2a'; g.fillRect(4, 0, 5, 2);
    return spr(q[0], 18);
  }
  function artShrine() {
    var q = mk(20, 26), g = q[1];
    g.fillStyle = '#3a4048'; g.fillRect(3, 12, 14, 12); g.fillRect(1, 22, 18, 4); g.fillStyle = '#5a626e'; g.fillRect(0, 7, 20, 5); g.fillRect(3, 4, 14, 3); g.fillStyle = '#2a6a3a'; g.fillRect(0, 7, 20, 2);
    g.fillStyle = '#14181e'; g.fillRect(7, 14, 6, 8); g.fillStyle = '#e8e0c0'; g.fillRect(8, 18, 4, 1);
    return spr(q[0], 18);
  }
  function artSign() {
    var q = mk(24, 32), g = q[1];
    g.fillStyle = '#3a2a1c'; g.fillRect(10, 12, 4, 20); g.fillStyle = '#6a5038'; g.fillRect(1, 2, 22, 12); g.fillStyle = '#8a6c4c'; g.fillRect(2, 3, 20, 2);
    g.fillStyle = '#2a1e14'; g.fillRect(5, 7, 3, 1); g.fillRect(10, 7, 4, 1); g.fillRect(16, 7, 3, 1); g.fillRect(6, 10, 12, 1);
    return spr(q[0], 18);
  }
  function artStone() { var q = mk(26, 10), g = q[1]; ell(g, 13, 6, 12, 4, '#3a4250'); ell(g, 12, 5, 10, 3, '#5a6474'); ell(g, 10, 4, 5, 1, '#7a8494'); return spr(q[0], 18); }
  // 森の主（いちばん古い木）: 太い幹・広がる板根・大きな葉。月の光をためた青い筋（glow は別の絵にして、明るさを変えられるように）
  function artGiant() {
    var w = 300, h = 330, q = mk(w, h), g = q[1], gq = mk(w, h), gg = gq[1], cx = 150, y, u, i;
    for (y = h - 1; y > 120; y--) {
      u = (h - y) / (h - 120); var tw = 30 - u * 10 + (y > h - 50 ? Math.pow((y - (h - 50)) / 50, 2) * 70 : 0);
      g.fillStyle = '#221c1c'; g.fillRect(Math.round(cx - tw - 2), y, Math.round(tw * 2 + 4), 1);
      g.fillStyle = '#3e3432'; g.fillRect(Math.round(cx - tw), y, Math.round(tw * 2), 1);
      g.fillStyle = '#524440'; g.fillRect(Math.round(cx - tw * 0.6), y, Math.round(tw * 0.5), 1);
      if ((y * 5) % 17 < 4) { g.fillStyle = '#2e5a3a'; g.fillRect(Math.round(cx + tw * 0.2), y, Math.round(tw * 0.5), 1); }
    }
    for (i = 0; i < 6; i++) { var bx = cx + (i - 2.5) * 34; line(g, cx + (i - 2.5) * 8, 150, bx, 92 - (i % 2) * 14, '#2e2624', 7); line(g, cx + (i - 2.5) * 8, 150, bx, 92 - (i % 2) * 14, '#443836', 4); }
    var cl = [[0, 70, 110, 56], [-90, 98, 60, 40], [90, 96, 62, 40], [-50, 46, 60, 36], [54, 44, 62, 36], [0, 26, 60, 26]];
    cl.forEach(function (c) { ell(g, cx + c[0], c[1], c[2], c[3], '#12281e'); });
    cl.forEach(function (c) { ell(g, cx + c[0] - 3, c[1] - 4, c[2] - 8, c[3] - 8, '#183a28'); });
    cl.forEach(function (c, k) { for (i = 0; i < 90; i++) { var a = hash(k * 91 + i) * PI * 2, rr = hash(k * 13 + i * 7) * 0.85; px(g, cx + c[0] + Math.cos(a) * c[2] * rr, c[1] + Math.sin(a) * c[3] * rr - 3, i % 4 ? '#24503a' : '#3e7a52'); } });
    // 青い筋（幹をのぼる光の模様）
    for (i = 0; i < 9; i++) { var sx = cx - 26 + i * 6.5, sy = h - 8, k2; for (k2 = 0; k2 < 60; k2++) { var ny = sy - k2 * 3.2, nx = sx + Math.sin(k2 * 0.35 + i) * 4; px(gg, nx, ny, '#8fd0ff'); if (k2 % 5 === 0) px(gg, nx + 1, ny, '#dff2ff'); } }
    for (i = 0; i < 40; i++) px(gg, cx + (hash(i * 3) - 0.5) * 200, 30 + hash(i * 5) * 110, '#bfe4ff');
    return spr(q[0], 12, { glow: gq[0] });
  }
  // 手前の物陰（隠れたとき、画面の下からせり上がる）: シダの茂み / 帝国の木箱
  function artCoverFern() {
    var q = mk(W, 170), g = q[1], i, j;
    for (i = 0; i < 26; i++) {
      var bx = (i + 0.5) / 26 * W + (hash(i) - 0.5) * 20, a = -PI / 2 + (hash(i * 3) - 0.5) * 1.6, L = 70 + hash(i * 7) * 70, lx = bx, ly = 170;
      for (j = 1; j <= 22; j++) { var t = j / 22, fx = bx + Math.cos(a) * L * t + (a > -PI / 2 ? 1 : -1) * t * t * 30, fy = 170 + Math.sin(a) * L * t + t * t * 40; line(g, lx, ly, fx, fy, '#08140e', 2); var pl = (1 - t) * 14 + 3; line(g, fx, fy, fx - pl, fy + pl * 0.5, '#0c1c14', 2); line(g, fx, fy, fx + pl, fy + pl * 0.5, '#0c1c14', 2); px(g, fx - pl * 0.5, fy, '#1e4a36'); lx = fx; ly = fy; }
    }
    g.fillStyle = '#08140e'; g.fillRect(0, 120, W, 50);
    return q[0];
  }
  function artCoverCrate() {
    var q = mk(W, 170), g = q[1];
    g.fillStyle = '#0c1018'; g.fillRect(0, 40, W, 130); g.fillStyle = '#1a2030'; g.fillRect(0, 44, W, 30);
    for (var x = 0; x < W; x += 60) { g.fillStyle = '#0a0e16'; g.fillRect(x, 44, 3, 126); }
    g.fillStyle = '#3a0e18'; g.fillRect(0, 84, W, 8); g.fillStyle = '#26303e'; g.fillRect(0, 40, W, 4);
    return q[0];
  }
  // 画面の上のふち（垂れた葉の影）
  function artCanopy() {
    var q = mk(W + 120, 96), g = q[1], i, j;
    for (i = 0; i < 30; i++) {
      var bx = hash(i * 11) * (W + 120), L = 30 + hash(i * 5) * 60, a = PI / 2 + (hash(i * 7) - 0.5) * 1.6, lx = bx, ly = 0;
      for (j = 1; j <= 14; j++) { var t = j / 14, fx = bx + Math.cos(a) * L * t, fy = Math.sin(a) * L * t * (0.4 + (bx % 3) * 0.1) + t * t * 14; line(g, lx, ly, fx, fy, '#040a08', 2); var pl = (1 - t) * 9 + 2; line(g, fx, fy, fx - pl, fy + pl * 0.6, '#06100c'); line(g, fx, fy, fx + pl, fy + pl * 0.6, '#06100c'); lx = fx; ly = fy; }
    }
    g.fillStyle = '#040a08'; g.fillRect(0, 0, W + 120, 6);
    return q[0];
  }
  // ---- 帝国の機兵（正面から見た絵。銀の装甲・赤い目）。コマ: 0 = 構えていない / 1 = こちらへ構える / 2 = 撃つ
  function robotBase(g, cx, top, dark, gold) {
    var A = dark ? ['#4a4e68', '#363a52', '#22263a'] : ['#c8d0e0', '#8a94b0', '#5a6480'];
    g.fillStyle = '#1a1e2c'; g.fillRect(cx - 6, top + 25, 5, 14); g.fillRect(cx + 1, top + 25, 5, 14);      // 脚
    g.fillStyle = A[1]; g.fillRect(cx - 6, top + 28, 4, 8); g.fillRect(cx + 2, top + 28, 4, 8); g.fillStyle = A[0]; g.fillRect(cx - 6, top + 28, 4, 2); g.fillRect(cx + 2, top + 28, 4, 2);
    g.fillStyle = '#1a1e2c'; g.fillRect(cx - 7, top + 37, 6, 3); g.fillRect(cx + 1, top + 37, 6, 3);
    g.fillStyle = A[2]; g.fillRect(cx - 8, top + 10, 16, 16); g.fillStyle = A[1]; g.fillRect(cx - 7, top + 11, 14, 14); g.fillStyle = A[0]; g.fillRect(cx - 7, top + 11, 14, 4); g.fillRect(cx - 5, top + 15, 4, 6);      // 胴
    g.fillStyle = gold ? '#e0b040' : '#c8283a'; g.fillRect(cx - 1, top + 16, 3, 3); px(g, cx, top + 15, gold ? '#fff0a0' : '#ff8a96');      // 胸の紋
    g.fillStyle = '#1a1e2c'; g.fillRect(cx - 3, top + 8, 6, 3);      // 首
    g.fillStyle = A[2]; g.fillRect(cx - 5, top, 10, 9); g.fillStyle = A[1]; g.fillRect(cx - 4, top + 1, 8, 7); g.fillStyle = A[0]; g.fillRect(cx - 4, top + 1, 8, 2);      // 頭
    g.fillStyle = '#120a14'; g.fillRect(cx - 4, top + 4, 8, 2); g.fillStyle = '#ff3a4a'; g.fillRect(cx - 3, top + 4, 6, 1); px(g, cx + 1, top + 4, '#ffd0d0');      // 目
    g.fillStyle = A[1]; g.fillRect(cx + 3, top - 3, 1, 3);      // アンテナ
  }
  function artSoldier(dark, gold) {
    var fr = [], k;
    for (k = 0; k < 3; k++) {
      var q = mk(28, 42), g = q[1], cx = 14, top = 2;
      robotBase(g, cx, top, dark, gold);
      var A = dark ? ['#4a4e68', '#363a52'] : ['#c8d0e0', '#8a94b0'];
      if (gold) { g.fillStyle = '#5a1420'; g.fillRect(cx - 10, top + 10, 3, 22); g.fillRect(cx + 7, top + 10, 3, 22); g.fillStyle = '#e0b040'; g.fillRect(cx - 5, top - 1, 10, 1); g.fillRect(cx - 1, top - 4, 2, 4); }      // 隊長: 外套と、兜の金の飾り
      if (k === 0) { line(g, cx - 9, top + 22, cx + 9, top + 12, '#2a2e3a', 2); g.fillStyle = A[1]; g.fillRect(cx - 10, top + 12, 3, 9); g.fillRect(cx + 7, top + 12, 3, 9); }      // 銃をななめに持つ
      else {
        g.fillStyle = A[1]; g.fillRect(cx - 9, top + 12, 4, 6); g.fillRect(cx + 5, top + 12, 4, 6); g.fillStyle = A[0]; g.fillRect(cx - 6, top + 16, 12, 3);      // 腕を前へ
        ell(g, cx, top + 16, 3, 3, '#2a2e3a'); ell(g, cx, top + 16, 2, 2, '#0a0c12'); px(g, cx, top + 16, k === 2 ? '#fff0a0' : '#ff3a4a');      // こちらを向いた銃口
        if (k === 2) { ell(g, cx, top + 16, 5, 5, 'rgba(255,220,120,0.9)'); ell(g, cx, top + 16, 3, 3, '#ffffff'); }
      }
      fr.push(q[0]);
    }
    return { f: fr, ppm: 20 };
  }
  function artSniper() {      // 見張り台に伏せた狙撃兵（頭と、こちらへ向いた長い銃とスコープ）
    var q = mk(34, 16), g = q[1], cx = 17;
    g.fillStyle = '#5a6480'; g.fillRect(cx - 14, 9, 8, 5); g.fillRect(cx + 6, 9, 8, 5); g.fillStyle = '#8a94b0'; g.fillRect(cx - 13, 9, 6, 2); g.fillRect(cx + 7, 9, 6, 2);      // ひじ
    g.fillStyle = '#5a6480'; g.fillRect(cx - 6, 3, 12, 10); g.fillStyle = '#8a94b0'; g.fillRect(cx - 5, 4, 10, 8); g.fillStyle = '#c8d0e0'; g.fillRect(cx - 5, 4, 10, 2);      // 頭
    g.fillStyle = '#120a14'; g.fillRect(cx - 5, 7, 10, 2); g.fillStyle = '#ff3a4a'; g.fillRect(cx - 4, 7, 3, 1);
    g.fillStyle = '#2a2e3a'; g.fillRect(cx + 1, 6, 5, 4); ell(g, cx + 3, 7, 2, 2, '#14181e'); px(g, cx + 3, 7, '#ff6a7a');      // スコープ
    ell(g, cx, 12, 2, 2, '#1a1e2a'); px(g, cx, 12, '#000000');      // 銃口
    return spr(q[0], 20);
  }
  function artShield() {
    var fr = [], k;
    for (k = 0; k < 2; k++) {
      var q = mk(32, 46), g = q[1], cx = 16, top = k ? 2 : 7;
      robotBase(g, cx, top, false, false);
      var sy = 12, y;
      g.fillStyle = '#14181e'; g.fillRect(cx - 12, sy, 24, 32); g.fillStyle = '#3a4258'; g.fillRect(cx - 11, sy + 1, 22, 30); g.fillStyle = '#4e5872'; g.fillRect(cx - 11, sy + 1, 22, 3);
      for (y = 0; y < 22; y += 4) { g.fillStyle = '#e0b020'; g.fillRect(cx - 11 + y, sy + 27, 2, 3); g.fillStyle = '#1a1a1a'; g.fillRect(cx - 9 + y, sy + 27, 2, 3); }
      g.fillStyle = '#0a0c12'; g.fillRect(cx - 5, sy + 6, 10, 2); g.fillStyle = '#ff3a4a'; g.fillRect(cx - 3, sy + 6, 2, 1);      // のぞき窓
      if (k) { ell(g, cx + 6, 9, 2, 2, '#2a2e3a'); px(g, cx + 6, 9, '#ff3a4a'); }      // 盾の上から銃
      fr.push(q[0]);
    }
    return { f: fr, ppm: 20 };
  }
  function artDrone() {
    var fr = [], k;
    for (k = 0; k < 2; k++) {
      var q = mk(26, 13), g = q[1], cx = 13;
      g.fillStyle = 'rgba(200,210,230,0.55)'; if (k) { g.fillRect(0, 2, 9, 1); g.fillRect(17, 2, 9, 1); } else { g.fillRect(2, 1, 6, 1); g.fillRect(18, 3, 6, 1); g.fillRect(2, 3, 5, 1); g.fillRect(19, 1, 5, 1); }
      g.fillStyle = '#2a2e3a'; g.fillRect(4, 3, 2, 3); g.fillRect(20, 3, 2, 3);
      ell(g, cx, 7, 6, 4, '#5a6480'); ell(g, cx, 6, 5, 3, '#8a94b0'); g.fillStyle = '#c8d0e0'; g.fillRect(cx - 4, 4, 8, 1);
      ell(g, cx, 8, 2, 2, '#120a14'); px(g, cx, 8, '#ff3a4a');
      fr.push(q[0]);
    }
    return { f: fr, ppm: 22 };
  }
  function artMortar() {
    var fr = [], k;
    for (k = 0; k < 2; k++) {
      var q = mk(28, 34), g = q[1], cx = 14;
      g.fillStyle = '#1a1e2c'; g.fillRect(cx - 9, 26, 7, 6); g.fillRect(cx + 2, 28, 8, 4);      // ひざをついた脚
      g.fillStyle = '#5a6480'; g.fillRect(cx - 7, 13, 14, 14); g.fillStyle = '#8a94b0'; g.fillRect(cx - 6, 14, 12, 12); g.fillStyle = '#c8d0e0'; g.fillRect(cx - 6, 14, 12, 3);
      g.fillStyle = '#5a6480'; g.fillRect(cx - 4, 5, 8, 8); g.fillStyle = '#8a94b0'; g.fillRect(cx - 3, 6, 6, 6); g.fillStyle = '#ff3a4a'; g.fillRect(cx - 2, 8, 4, 1);
      line(g, cx + 5, 20, cx + 11, 2, '#2a2e3a', 4); ell(g, cx + 11, 2, 2, 2, '#14181e');      // 肩の筒
      if (k) { ell(g, cx + 11, 2, 3, 2, '#fff0a0'); }
      fr.push(q[0]);
    }
    return { f: fr, ppm: 20 };
  }
  function artDecoy() { var q = mk(12, 22), g = q[1]; g.fillStyle = '#3a2a1c'; g.fillRect(5, 8, 2, 14); g.fillStyle = '#4a4e68'; g.fillRect(1, 0, 10, 9); g.fillStyle = '#363a52'; g.fillRect(2, 1, 8, 7); g.fillStyle = '#e0b040'; g.fillRect(2, 0, 8, 1); g.fillStyle = '#5a2a2a'; g.fillRect(2, 4, 8, 2); return spr(q[0], 20); }
  // 森の生きもの（横から）。アマミノクロウサギ（黒っぽい茶色・短い耳）/ ルリカケス（るり色の頭と翼・赤茶の背）
  function artRabbit() {
    var fr = [], k;
    for (k = 0; k < 2; k++) {
      var q = mk(20, 14), g = q[1], y0 = k ? 1 : 3;
      ell(g, 9, y0 + 6, 7, 4 + (k ? 0 : 1), '#2a1e1a'); ell(g, 9, y0 + 5, 6, 3, '#3e2c24'); ell(g, 15, y0 + 4, 3, 3, '#3e2c24');
      g.fillStyle = '#2a1e1a'; g.fillRect(14, y0, 2, 3); g.fillRect(16, y0 + 1, 1, 2); px(g, 16, y0 + 4, '#e8e0d0'); px(g, 17, y0 + 4, '#000000');
      g.fillStyle = '#2a1e1a'; if (k) { g.fillRect(3, y0 + 9, 4, 2); g.fillRect(12, y0 + 9, 3, 3); } else { g.fillRect(5, y0 + 9, 4, 2); g.fillRect(11, y0 + 9, 3, 2); }
      fr.push(q[0]);
    }
    return { f: fr, ppm: 32 };
  }
  function artBird() {
    var fr = [], k;
    for (k = 0; k < 2; k++) {
      var q = mk(22, 14), g = q[1];
      g.fillStyle = '#8a3a20'; g.fillRect(6, 6, 8, 4); g.fillStyle = '#2a5ad8'; g.fillRect(13, 4, 5, 5); g.fillStyle = '#4a80f0'; g.fillRect(14, 4, 3, 2); px(g, 16, 6, '#000000');
      g.fillStyle = '#e8e0c0'; g.fillRect(18, 6, 2, 1);
      g.fillStyle = '#2a5ad8'; g.fillRect(0, 7, 7, 2); px(g, 0, 7, '#ffffff');
      if (k) { g.fillStyle = '#2a5ad8'; g.fillRect(7, 0, 5, 6); g.fillStyle = '#4a80f0'; g.fillRect(8, 0, 3, 3); }
      else { g.fillStyle = '#2a5ad8'; g.fillRect(7, 9, 5, 5); g.fillStyle = '#4a80f0'; g.fillRect(8, 11, 3, 3); }
      fr.push(q[0]);
    }
    return { f: fr, ppm: 30 };
  }
  function art() {
    ART = { hego: [0, 1, 2].map(artHego), tree: [0, 1].map(artTree), fern: [0, 1, 2].map(artFern), rock: [artRock(0)], log: [artLog()], stump: [artStump()], crate: [artCrate()], tent: [artTent()], lamp: [artLamp()],
      barrel: [artBarrel()], shrine: [artShrine()], sign: [artSign()], stone: [artStone()], giant: artGiant(),
      soldier: artSoldier(false, false), captain: artSoldier(true, true), sniper: artSniper(), shield: artShield(), drone: artDrone(), mortar: artMortar(), decoy: artDecoy(), rabbit: artRabbit(), bird: artBird(),
      covFern: artCoverFern(), covCrate: artCoverCrate(), canopy: artCanopy(), fog: {} };
  }
  function fogOf(c) { return c._fog || (c._fog = R.tint(c, '#7e93b4')); }
  function whiteOf(c) { return c._w || (c._w = R.tint(c, '#ffffff')); }
  function sceneArt(o) { var L = ART[o.k]; return L ? (L.length ? L[o.v % L.length] : L) : null; }

  // ================================================================ 敵の決まり
  //   w・h = 当たりの幅と高さ（m）。hp = 体力（矢 1 本 = 紅 2 / ためきった紅 6 / 蒼 1。頭（上の 3 割弱）は急所で 2 倍）
  var EN = { soldier: { hp: 2, w: 0.95, h: 2.0 }, cloak: { hp: 2, w: 0.95, h: 2.0 }, captain: { hp: 12, w: 0.95, h: 2.0 }, sniper: { hp: 2, w: 1.3, h: 0.7 },
    shield: { hp: 3, w: 0.95, h: 2.0 }, drone: { hp: 1, w: 1.15, h: 0.62 }, mortar: { hp: 2, w: 1.0, h: 1.6 }, decoy: { hp: 1, w: 0.6, h: 1.1 },
    rabbit: { hp: 1, w: 0.62, h: 0.45 }, bird: { hp: 1, w: 0.72, h: 0.46 } };
  var EYE_H = { soldier: 1.8, cloak: 1.8, captain: 1.8, mortar: 1.3, sniper: 0.45, drone: 0.23 };      // 赤い目の高さ（m。根もとから。盾兵は描くところで決める）
  var DMG = { bul: 12, pel: 8, gren: 18, snipe: 24, rail: 32, mis: 12, sweep: 16, bash: 16 };
  var WALK = 1.3, BOSS_HP = [60, 40, 40], EID = 0, bossTalkSeen = false;
  function ease(u) { return u * u * (3 - 2 * u); }

  // ================================================================ 状態
  function ckStepIndex(k) { for (var i = 0; i < M.steps.length; i++) if (M.steps[i].ck === k) return i; return 0; }
  function newZ() {
    var K = (ckpt && keep) || null, si = ckpt ? ckStepIndex(ckpt) + 1 : 0, cz = ckpt ? M.steps[si - 1].z : 0;
    var z = {
      t: 0, idleT: 0, state: 'ready', si: si, sT: 0, cz: cz, camX: pathX(cz), yaw: Math.atan(slope(cz + 6)), lookTo: 0, lookUp: 0, cs: 1, sn: 0, eye: EYE, hor: HOR0, shx: 0, walkA: 0, moving: false, intro: 0, trioA: 0,
      aimX: W / 2, aimY: H * 0.44, aimV: 0, cover: false, coverK: 0, ammo: { kurenai: WEP.kurenai.ammo, aoi: WEP.aoi.ammo }, relT: { kurenai: 0, aoi: 0 }, cd: 0, chg: -1, fireHeld: false,
      swT: 0, inv: 0, hurtT: 0, recoil: 0, noAmmoT: 0, kills: K ? K.kills : 0, shots: K ? K.shots : 0, hits: K ? K.hits : 0, taken: K ? K.taken : 0, creat: K ? K.creat : 0, crits: K ? K.crits : 0, best: K ? K.best : 0,
      chain: 0, chainT: 0, seedGot: M.seeds.map(function (q, i) { return !!(K && K.seeds[i]); }), seeds: 0,
      en: [], prj: [], arw: [], fi: null, amb: [], boss: null, rain: null, reveal: 0, lockMax: 0, lockBeep: 0, laserHit: 0,
      fx: [], pops: [], booms: [], stuck: [], drops: [], shake: 0, flash: 0, flashB: 0, banner: null, speech: null, speechCd: 0, paused: false, tut: {}, goalT: 0, overT: 0, bot: { fire: false, cover: false },
      // 2026-12-07: 見る倍率（zf。zc = 寄せる中心 = 倍率をかける前の画面の点）・スコープ・一瞬止める・スロー・キルカメラ・当たった印・破片・連続撃破・急所の数
      zf: 1, zcx: W / 2, zcy: H / 2, scope: false, scopeTog: false, sk: 0, zax: W / 2, zay: H / 2, hitStop: 0, slow: null, slowAcc: 0, cam: null, camCd: 0,
      hm: [], deb: [], rings: [], pillars: [], mk: { n: 0, t: 0 }, kArrow: 0, hb: {}, ua: {}, ehits: (K && K.ehits) || 0, longest: (K && K.longest) || 0
    };
    z.seeds = z.seedGot.filter(Boolean).length;
    return z;
  }
  function save(k) { ckpt = k; keep = { kills: Z.kills, shots: Z.shots, hits: Z.hits, taken: Z.taken, creat: Z.creat, crits: Z.crits, best: Z.best, seeds: Z.seedGot.slice(), ehits: Z.ehits, longest: Z.longest }; }
  function resetWorld() {      // 燃料缶とロープを元に戻す（チェックポイントからのやり直しでも）
    M.scen.forEach(function (q) { if (q.k === 'barrel') { q.hp = 1; q.boom = 0; q.gone = false; } });
    M.ropes.forEach(function (r) { r.cut = false; r.fall = 0; r.vy = 0; r.ly = r.y - 1.2; r.done = false; });
  }

  // ================================================================ 文字・音・効果（pop と spark は画面の座標）
  function say(who, text, dur, force) { if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: who, text: typeof text === 'string' ? [text] : text, t: dur || 150 }; Z.speechCd = (dur || 150) + 40; }
  function once(key, who, text, dur, soft) { if (Z.tut[key] || (soft && Z.speech)) return false; Z.tut[key] = 1; say(who, text, dur, true); return true; }
  function pop(x, y, s, c, big, key) {      // key: 同じ key の文字は、新しいもので置きかえる（連続撃破など）
    if (key) Z.pops = Z.pops.filter(function (q) { return q.key !== key; });
    x = clamp(x, 30, W - 30);
    var bossOn = (Z.boss && Z.boss.on && !Z.boss.dead) || Z.en.some(function (e) { return e.ty === 'captain' && !e.dead; });
    var top = x < 185 ? 66 : x > 345 ? 64 : bossOn ? 58 : 42, y0 = clamp(y, top, H - 40), yy = y0, n, q0;      // 上の三つの枠（左・まん中・右。まん中はボスの体力が出ると長い）に隠れないよう、その下に出す
    for (n = 0; n < 5; n++) {      // 出たばかりの文字と重なるなら、離れる向きへずらす（上へ行けなければ下へ）
      q0 = null; Z.pops.forEach(function (q) { if (q.t > 24 && Math.abs(q.x - x) < 46 && Math.abs(q.y - yy) < 12) q0 = q; });
      if (!q0) break;
      yy = yy <= q0.y && q0.y - 13 >= top ? q0.y - 13 : q0.y + 13; yy = clamp(yy, top, H - 40);
    }
    Z.pops.push({ x: x, y: yy, fl: top + Math.max(0, yy - y0), s: s, c: c || '#ffffff', t: 56, big: !!big, key: key || null });      // fl: 浮き上がるのは ここまで（枠に入らない）
  }
  function banner(s, c, t) { Z.banner = { s: s, c: c || '#bfe4ff', t: t || 130, T: t || 130 }; }
  function spark(x, y, n, cols, sp, grav) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, v = (0.4 + rng()) * (sp || 1.6); Z.fx.push({ x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, g: grav || 0, t: 16 + (rng() * 14 | 0), c: cols[i % cols.length] }); } }
  function boom(x, y, r) { Z.booms.push({ x: x, y: y, r: r, t: 0 }); spark(x, y, 14, ['#fff0a0', '#ff9a3a', '#ff4a2a', '#ffffff'], 2.4, 0.05); }
  function stageBgm() { R.bgm((G.S && G.S.bgm) || 'city'); }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return i < tk.i || tk.inT >= 30; return false; }
  function updFx() {
    Z.fx = Z.fx.filter(function (f) { f.x += f.vx; f.y += f.vy; f.vy += f.g; f.vx *= 0.94; return --f.t > 0; });
    Z.pops = Z.pops.filter(function (q) { q.y = Math.max(q.fl || 0, q.y - 0.3); return --q.t > 0; });
    Z.booms = Z.booms.filter(function (q) { return ++q.t < 26; });
    Z.stuck = Z.stuck.filter(function (q) { return --q.t > 0; });
    Z.rings = Z.rings.filter(function (q) { return ++q.t < q.T; });
    Z.pillars = Z.pillars.filter(function (q) { return ++q.t < q.T; });
    updDebris();
  }

  // ================================================================ カメラ（道の上の目）と、世界 → 画面
  function camUpd(snap) {
    var yT = Math.atan(slope(Z.cz + 6)) + (Z.lookTo || 0);
    Z.yaw += (yT - Z.yaw) * (snap ? 1 : 0.05);
    Z.camX = pathX(Z.cz);
    Z.cs = Math.cos(Z.yaw); Z.sn = Math.sin(Z.yaw);
    Z.eye = EYE - 0.8 * ease(Z.coverK) + (Z.moving ? Math.abs(Math.sin(Z.walkA)) * 0.07 : 0);
    var sh = Z.shake > 0.5 ? Z.shake : 0;
    Z.shx = sh ? (Math.random() - 0.5) * sh : 0;      // 揺れは見た目だけ（遊びの乱数を使わない）
    Z.hor = HOR0 + (sh ? (Math.random() - 0.5) * sh : 0) + Z.lookUp * 70;
  }
  //   見る倍率 zf（スコープ・キルカメラ）: 倍率をかける前の画面の点 u を、zc を中心に zf 倍した所へ描く（s = zc + (u - zc) × zf）。
  //   当たりの判定（pick）も描くのも、この proj を通るので、照準（画面の点）と矢の当たる所は、倍率が変わっても合ったまま
  function proj(x, y, z) {
    var dx = x - Z.camX, dz = z - Z.cz, rz = dx * Z.sn + dz * Z.cs;
    if (rz < NEAR) return null;
    var rx = dx * Z.cs - dz * Z.sn, k = FOC / rz, sx = W / 2 + rx * k + Z.shx, sy = Z.hor - (y - Z.eye) * k, f = Z.zf;
    if (f !== 1) { sx = Z.zcx + (sx - Z.zcx) * f; sy = Z.zcy + (sy - Z.zcy) * f; k *= f; }
    return { x: sx, y: sy, k: k, rz: rz };
  }
  function zx(x) { return Z.zcx + (x - Z.zcx) * Z.zf; }      // 倍率をかける前の画面の点 → 見えている画面の点（空・遠くの森など、proj を通らない絵に使う）
  function zy(y) { return Z.zcy + (y - Z.zcy) * Z.zf; }
  function unzoom(x, y) { return [Z.zcx + (x - Z.zcx) / Z.zf, Z.zcy + (y - Z.zcy) / Z.zf]; }
  function unproj(sx, sy, rz) {      // 画面の点と、その奥行き → 世界の座標（刺さった矢を、木に付けたままにする）
    var u = unzoom(sx, sy), k = FOC / rz, rx = (u[0] - W / 2 - Z.shx) / k, y = Z.eye - (u[1] - Z.hor) / k;
    return [Z.camX + rx * Z.cs + rz * Z.sn, y, Z.cz - rx * Z.sn + rz * Z.cs];
  }

  // ================================================================ 台本を進める
  function curStep() { return M.steps[Z.si]; }
  function nextStep() { Z.si++; Z.sT = 0; enterStep(); }
  function enterStep() {
    var S = curStep(); if (!S) return;
    if (S.go !== undefined) {
      Z.lookTo = 0; if (S.banner) banner(S.banner, '#bfe4ff', 130);
      if (S.amb) S.amb.forEach(function (a) { Z.amb.push({ a: a, done: false }); });
    } else if (S.fight) {
      Z.lookTo = S.look || 0;
      Z.fi = { S: S, t: 0, q: S.sp.slice().sort(function (a, b) { return a.t - b.t; }), end: 0 };
      if (S.cap) startCap(S);
      if (S.ropeO) once('rope', 'aoi', ['あの丸太、ロープで吊ってある……', 'ロープを射れば、下の機兵に落ちるね。'], 200);
      if (S.bars) once('bar', 'kurenai', ['あの黄色い缶、燃料って書いてある！', '撃ったら、どかーんだね！'], 180);
    } else if (S.ck) {
      save(S.ck); R.snd('checkpoint'); banner('森の祠', '#bfe4ff', 100); pop(W / 2, H * 0.36, '森の祠（チェックポイント）', '#bfe4ff');
      ['kurenai', 'aoi'].forEach(function (k) { var c = G.pl.chars[k]; if (!c.down) c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.3)); });
      if (S.ck === 1) once('ck1', 'honoka', ['森の祠です。', 'ここで、少し息をととのえましょう。'], 160);
      nextStep();
    } else if (S.talk) {
      makeBoss(curStepBoss());
      if (bossTalkSeen || !hasTalk(S.talk)) { nextStep(); return; }
      bossTalkSeen = true; Z.state = 'talk'; Z.speech = null; Z.prj = []; Z.moving = false;
      R.beginTalk(S.talk, { mid: true, onEnd: function () { G.state = 'shoot'; Z.state = 'play'; nextStep(); } });
    } else if (S.boss) {
      if (!Z.boss) makeBoss(S); Z.boss.on = true; Z.lookTo = 0; R.bgm('boss'); banner('大型狙撃機兵', '#ff8a96', 140);
      once('boss1', 'aoi', ['赤い光が集まったら、あの砲が撃ってくる。', '光っている目を射れば、止められるかも。'], 220);
    }
  }
  function curStepBoss() { for (var i = Z.si; i < M.steps.length; i++) if (M.steps[i].boss) return M.steps[i]; return null; }
  function updDirector() {
    var S = curStep(); if (!S) return;
    Z.sT++;
    if (S.go !== undefined) {
      var d = S.go - Z.cz, sp = (S.spd || 0.1) * WALK * Math.min(1, Z.sT / 40) * Math.min(1, 0.3 + d / 5) * (Z.coverK > 0.5 ? 0.5 : 1);
      Z.moving = true; Z.walkA += sp * 2.4; Z.cz = Math.min(S.go, Z.cz + sp);
      Z.amb.forEach(function (q) { if (!q.done && Z.cz >= q.a.at) { q.done = true; spawn(q.a, true); } });
      if (Z.cz >= S.go - 0.0001) { Z.moving = false; Z.amb = Z.amb.filter(function (q) { return !q.done; }); nextStep(); }
    } else if (S.fight) {
      var fi = Z.fi; if (!fi) return; fi.t++;
      while (fi.q.length && fi.q[0].t <= fi.t) spawn(fi.q.shift(), false);
      var alive = Z.en.filter(function (e) { return !e.dead && !e.gone && !e.amb && !e.critter && e.ty !== 'decoy'; }).length;
      if (!alive && fi.q.length && fi.q[0].t - fi.t > 40) fi.t = fi.q[0].t - 40;      // 敵がいないときは、次を早めに出す
      if (!alive && !fi.q.length) { if (++fi.end > 50) { Z.fi = null; Z.en = Z.en.filter(function (e) { return e.critter && !e.gone; }); clearDecoys(); nextStep(); } } else fi.end = 0;
    }
  }

  // ================================================================ 敵
  function spawn(a, amb) {
    var d = EN[a.ty] || EN.soldier, e = { id: ++EID, ty: a.ty, x: a.x, z: a.z, y0: a.y || 0, bob: 0, hp: d.hp, max: d.hp, st: 'out', t: 0, peek: 0, side: a.side || 0, rise: a.rise || 0,
      covO: a.covO || null, bonus: !!a.bonus, flash: 0, mf: 0, dead: false, deadT: 0, gone: false, amb: !!amb, lock: 0, ph: rng() * 6, vis: 1, critter: a.ty === 'rabbit' || a.ty === 'bird', aimMul: amb ? 1.25 : 1 };
    if (e.ty === 'soldier' || e.ty === 'mortar') { e.y0 = 0; if (!e.side && !e.rise) e.rise = 1; }
    if (e.side && e.covO && SOLID[e.covO.k]) e.pk = Math.max(1.15, SOLID[e.covO.k][0] * e.covO.s / 2 + 0.6);      // 横へ出る幅は、隠れている物の幅しだい（テントは大きく出る）
    if (e.ty === 'cloak') { e.st = 'hide'; e.t = 30 + rng() * 40; e.peek = 1; e.vis = 0.1; e.x0 = e.x; e.vx = (rng() < 0.5 ? -1 : 1) * 0.022; }
    if (e.ty === 'sniper') { e.st = 'hide'; e.t = 16; e.lockT = a.lockT || 140; e.sw = rng() * 6; once('snp', 'aoi', ['……赤い光！　遠くの木の上に、狙撃手がいる。', '光がまん中に集まる前に、射るか隠れるかしてね。'], 230); }
    if (e.ty === 'drone') { e.x0 = e.x; e.st = 'fly'; e.t = 70 + rng() * 60; e.peek = 1; e.y0 = a.y || 3; once('drn', 'kurenai', ['ドローンだ！　ふらふら飛んでる……', 'よく見て、ねらって！'], 160, true); }
    if (e.ty === 'shield') { e.sh = true; e.st = 'walk'; e.t = 90 + rng() * 40; e.peek = 1; e.peek2 = 0; once('shd', G.pl.who === 'kurenai' ? 'kurenai' : 'aoi', G.pl.who === 'kurenai' ? ['大きな盾……！', 'あたしの矢をためれば、割れるかも！'] : ['盾は、私の矢だと通らない……', '紅のためた矢なら割れるはず。交代して（Q）。'], 200); }
    if (e.ty === 'mortar') once('mor', 'aoi', ['山なりに、弾を投げてくる……', '飛んでくる弾は、撃ち落とせるよ。'], 180, true);
    if (e.ty === 'cloak') once('clk', 'honoka', ['霧の中で、なにかゆらゆらしてます……', '……たぶん、だれかいます。'], 180);
    if (e.ty === 'rabbit') { e.dir = a.dir || 1; e.peek = 1; once('rab', 'honoka', ['あっ、アマミノクロウサギさんです！', '撃っちゃだめですよ……！'], 170, false); }
    if (e.ty === 'bird') { e.dir = a.dir || 1; e.peek = 1; e.y0 = a.y || 5; once('bird', 'honoka', ['ルリカケスです……！', 'きれいな青い鳥さん。撃たないでくださいね。'], 170); }
    Z.en.push(e);
    return e;
  }
  function epos(e) {      // 体の根もと（世界の座標）。横から顔を出す敵は、出たぶんだけずれる
    var x = e.x;
    if (e.side) x += e.side * (e.peek * (e.pk || 1.15) - 0.15);
    return [x, e.y0 + (e.bob || 0), e.z];
  }
  function sinkOf(e) { return e.rise ? (1 - e.peek) * 1.5 : e.ty === 'sniper' || e.ty === 'captain' ? (1 - e.peek) * (e.ty === 'sniper' ? 0.8 : 2.0) : 0; }
  function exposed(e) {
    if (e.dead || e.gone) return false;
    if (e.ty === 'drone' || e.ty === 'shield' || e.ty === 'decoy' || e.critter) return true;
    if (e.ty === 'cloak') return e.vis > 0.5;
    return e.peek > 0.35;
  }
  function aimTime(e) { var b = (e.ty === 'mortar' ? 34 : 42) - Math.min(8, Z.si * 0.35); return Math.round(b * e.aimMul); }
  function muzzle(e) { var p = epos(e), h = e.ty === 'drone' ? 0.2 : e.ty === 'mortar' ? 1.6 : e.ty === 'shield' ? 2.0 : e.ty === 'sniper' ? 0.4 : 1.25; return [p[0] + (e.ty === 'mortar' ? 0.5 : 0), p[1] + h - sinkOf(e), p[2] - 0.2]; }
  function fireAt(e, kind) {
    kind = kind || (e.ty === 'mortar' ? 'gren' : e.ty === 'drone' ? 'pel' : 'bul');
    var m = muzzle(e);
    Z.prj.push({ kind: kind, x0: m[0], y0: m[1], z0: m[2], t: 0, T: kind === 'gren' ? 82 : kind === 'pel' ? 40 : 46, ox: (rng() - 0.5) * 0.5, oy: (rng() - 0.5) * 0.3, sw: 0, dead: false });
    R.snd('enemy_shot'); e.mf = 7;
  }
  function updEnemy(e) {
    if (e.flash > 0) e.flash--; if (e.mf > 0) e.mf--; if (e.kick > 0) e.kick--;
    if (e.dead) {
      e.deadT++;
      if (e.ty === 'sniper' || e.ty === 'captain' || e.ty === 'drone') { e.fallV = (e.fallV || 0) + 0.018; e.y0 = Math.max(0, e.y0 - e.fallV); }
      if (e.deadT > 60) e.gone = true;
      return;
    }
    var ps = epos(e), p = proj(ps[0], ps[1], ps[2]);
    if (!p || p.rz < (e.critter ? 1.2 : 2.6)) { if (e.amb || e.critter) { e.gone = true; return; } }      // 通りすぎた
    e.t--;
    switch (e.ty) {
      case 'soldier': case 'mortar':
        if (e.st === 'hide') { e.peek = Math.max(0, e.peek - 0.1); if (e.t <= 0) e.st = 'out'; }
        else if (e.st === 'out') { e.peek = Math.min(1, e.peek + 1 / 14); if (e.peek >= 1) { e.st = 'aim'; e.t = e.aT = aimTime(e); } }
        else if (e.st === 'aim') { if (e.t <= 0) { fireAt(e); e.st = 'fire'; e.t = 10; } }
        else if (e.st === 'fire') { if (e.t <= 0) e.st = 'back'; }
        else if (e.st === 'back') { e.peek = Math.max(0, e.peek - 1 / 12); if (e.peek <= 0) { e.st = 'hide'; e.t = (e.ty === 'mortar' ? 130 : 60) + rng() * 70 + (e.amb ? 200 : 0); } }
        break;
      case 'cloak':
        var tv = (e.st === 'aim' || e.st === 'fire' || Z.reveal > 0 || e.flash > 0) ? 1 : 0.1; e.vis += (tv - e.vis) * 0.15;
        if (e.st === 'hide') { e.x += e.vx; if (Math.abs(e.x - e.x0) > 2.2) e.vx = -e.vx; if (e.t <= 0) { e.st = 'aim'; e.t = e.aT = aimTime(e) + 8; } }
        else if (e.st === 'aim') { if (e.t <= 0) { fireAt(e); e.st = 'fire'; e.t = 12; } }
        else if (e.st === 'fire') { if (e.t <= 0) { e.st = 'hide'; e.t = 90 + rng() * 60; } }
        break;
      case 'drone':
        e.ph += 0.028; e.x = e.x0 + Math.sin(e.ph) * 3.2; e.bob = Math.sin(e.ph * 1.7) * 0.5; e.z = Math.max(Z.cz + 11, e.z - 0.018);
        if (e.st === 'fly' && e.t <= 0) { e.st = 'aim'; e.t = e.aT = 28; }
        else if (e.st === 'aim' && e.t <= 0) { fireAt(e, 'pel'); e.st = 'fly'; e.t = 100 + rng() * 60; }
        break;
      case 'shield':
        if (e.sh) {
          if (e.st === 'walk') { e.wk = (e.wk || 0) + 1; if (p && p.rz > 4.2) e.z -= 0.026; if (p && p.rz <= 4.2) { e.st = 'bashW'; e.t = 34; } else if (e.t <= 0) { e.st = 'peek'; e.t = 44; } }
          else if (e.st === 'peek') { if (e.t === 12) fireAt(e); if (e.t <= 0) { e.st = 'walk'; e.t = 110 + rng() * 50; } }
          else if (e.st === 'bashW') { if (e.t <= 0) { e.st = 'bash'; e.t = 14; if (hurt(DMG.bash, 'bash')) once('bash', 'aoi', ['近づかれると、盾でなぐってくる……', '近づく前に、盾を割ろう。'], 170); Z.shake = 10; } }
          else if (e.st === 'bash') { if (e.t <= 0) { e.st = 'walk'; e.z += 3.2; e.t = 80; } }
          e.peek2 = clamp((e.peek2 || 0) + (e.st === 'peek' ? 0.12 : -0.12), 0, 1);
        } else {      // 盾を割られた: その場で撃ってくる
          if (e.st !== 'aim' && e.st !== 'fire' && e.st !== 'rest') { e.st = 'rest'; e.t = 30; }
          if (e.st === 'rest' && e.t <= 0) { e.st = 'aim'; e.t = e.aT = aimTime(e); }
          else if (e.st === 'aim' && e.t <= 0) { fireAt(e); e.st = 'fire'; e.t = 10; }
          else if (e.st === 'fire' && e.t <= 0) { e.st = 'rest'; e.t = 50 + rng() * 40; }
        }
        break;
      case 'sniper':
        if (e.st === 'hide') { e.peek = Math.max(0, e.peek - 0.06); e.lock = 0; if (e.t <= 0) e.st = 'up'; }
        else if (e.st === 'up') { e.peek = Math.min(1, e.peek + 0.05); if (e.peek >= 1) { e.st = 'scan'; e.t = 60; } }
        else if (e.st === 'scan') { e.lock = Math.min(0.5, e.lock + 0.5 / 60); if (e.t <= 0) e.st = 'lock'; }
        else if (e.st === 'lock') { e.lock = Math.min(1, e.lock + 0.5 / e.lockT); if (e.lock >= 1) { snipe(e, DMG.snipe); e.st = 'back'; e.t = 24; } }
        else if (e.st === 'back') { e.lock = 0; if (e.t <= 0) { e.st = 'hide'; e.t = 110 + rng() * 60; } }
        break;
      case 'captain': updCap(e); break;
      case 'rabbit':
        e.x += e.dir * 0.045; e.bob = Math.abs(Math.sin(e.ph + Z.t * 0.16)) * 0.22; if (-e.t > 260) e.gone = true; break;
      case 'bird':
        e.x += e.dir * 0.13; e.bob = Math.sin(Z.t * 0.12 + e.ph) * 0.3; if (-e.t > 240) e.gone = true; break;
    }
  }
  function laserEnd(e) {      // 狙撃の赤い光の先（画面の座標）。ねらいが定まるほど、まん中（自分）へ集まる
    var spread = Math.pow(1 - e.lock, 1.3), up = Z.coverK * 60;
    return [W / 2 + Math.sin(e.sw + Z.t * 0.05) * 170 * spread, H * 0.52 - up + Math.cos(e.sw * 1.3 + Z.t * 0.037) * 70 * spread];
  }
  function snipe(e, dmg) {
    R.snd('snipe'); Z.laserHit = 8; Z.snipeFrom = e.id;
    var m = muzzle(e), p = proj(m[0], m[1], m[2]); if (p) Z.tracer = { x: p.x, y: p.y, t: 8 };
    if (Z.coverK >= 0.75) { spark(W / 2 + (rng() - 0.5) * 80, H - 70, 12, ['#ffffff', '#ffd0a0'], 2.2); R.snd('guard'); Z.shake = 5; once('cov1', 'kurenai', ['あぶなっ……！', '隠れてたら、狙撃も届かないね。'], 150, true); return false; }
    return hurt(dmg, 'snipe');
  }
  // ---- 狙撃部隊長（3 つの見張り台を移る。ほかの台には、おとりの兜）
  function startCap(S) {
    var a = { ty: 'captain', x: S.cap.nests[0].x, z: S.cap.nests[0].z, y: S.cap.nests[0].y };
    var e = spawn(a, false); e.st = 'move'; e.t = 40; e.peek = 0; e.nests = S.cap.nests; e.ni = -1; e.lockT = 80; e.sw = 0; e.drn = 0;
    banner('狙撃部隊長', '#ffb0b8', 120);
    once('cap', 'honoka', ['見張り台が、3 つあります……！', 'どれかに、隊長さんがいるはずです。……たぶん。'], 210);
  }
  function clearDecoys() { Z.en.forEach(function (q) { if (q.ty === 'decoy') q.gone = true; }); }
  function updCap(e) {
    var N = e.nests;
    if (e.st === 'move') {
      e.peek = Math.max(0, e.peek - 0.08); e.lock = 0;
      if (e.t <= 0) {
        var ni; do { ni = (rng() * N.length) | 0; } while (ni === e.ni && N.length > 1);
        e.ni = ni; e.x = N[ni].x; e.z = N[ni].z; e.y0 = N[ni].y; e.st = 'up'; e.sw = rng() * 6;
        clearDecoys();
        N.forEach(function (q, i) { if (i === ni) return; var d = spawn({ ty: 'decoy', x: q.x + (rng() - 0.5) * 0.4, z: q.z, y: q.y }, false); d.peek = 1; });
      }
    } else if (e.st === 'up') { e.peek = Math.min(1, e.peek + 0.07); if (e.peek >= 1) { e.st = 'lock'; e.lock = 0.3; } }
    else if (e.st === 'lock') { e.lock = Math.min(1, e.lock + 0.7 / e.lockT); if (e.lock >= 1) { snipe(e, DMG.snipe); e.st = 'move'; e.t = 30; } }
    if (e.hp <= 8 && e.drn === 0) { e.drn = 1; spawn({ ty: 'drone', x: pathX(Z.cz + 24) - 8, z: Z.cz + 24, y: 3.2, bonus: 1 }, false); spawn({ ty: 'drone', x: pathX(Z.cz + 26) + 8, z: Z.cz + 26, y: 4, bonus: 1 }, false); }
    if (e.hp <= 4 && e.drn === 1) { e.drn = 2; spawn({ ty: 'drone', x: pathX(Z.cz + 22), z: Z.cz + 22, y: 5, bonus: 1 }, false); }
  }

  // ================================================================ 飛んでくる弾（撃ち落とせる）
  function prjPos(q) {
    var u = q.t / q.T, tx = Z.camX + q.ox, ty = Z.eye - 0.3 + q.oy, tz = Z.cz + 0.6;
    var x = lerp(q.x0, tx, u), y = lerp(q.y0, ty, u), z = lerp(q.z0, tz, u);
    if (q.kind === 'gren') y += 7 * 4 * u * (1 - u);
    if (q.kind === 'mis') { x += Math.sin(u * PI) * q.sw; y += Math.sin(u * PI) * 3; }
    return [x, y, z];
  }
  function updPrj() {
    Z.prj = Z.prj.filter(function (q) { if (q.dead) return false; q.t++; if (q.t >= q.T) { arrive(q); return false; } return true; });
  }
  function arrive(q) {
    var big = q.kind === 'gren' || q.kind === 'mis';
    if (Z.coverK >= 0.75) {
      spark(W / 2 + (rng() - 0.5) * 120, H - 60, 8, ['#ffffff', '#ffd0a0', '#ff9a6a'], 1.8); R.snd(big ? 'explosion' : 'guard'); if (big) { boom(W / 2 + (rng() - 0.5) * 100, H - 50, 26); Z.shake = 6; }
      return;
    }
    if (hurt(DMG[q.kind] || 10, q.kind) && big) boom(W / 2 + (rng() - 0.5) * 60, H * 0.62, 40);
  }

  // ================================================================ 主人公（ダメージ・交代）
  function hurt(dmg, kind) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Gun.debug.god) return false;
    var p = G.pl, c = p.chars[p.who], o = p.chars[other(p.who)];
    c.hp = Math.max(0, c.hp - dmg); Z.taken++; Z.inv = 50; Z.hurtT = 16; Z.shake = 8; Z.flash = 0.32; Z.chg = -1; Z.chain = 0; R.snd('hurt');
    pop(W / 2, H * 0.62, '-' + dmg, '#ff6a7a', true);
    if (Z.taken === 1) once('hurt1', other(p.who), ['だいじょうぶ！？', 'あぶないときは、隠れて（Space / 右クリック）！'], 170, true);
    if (c.hp <= 0) {
      c.down = true;
      if (!o.down && o.hp > 0) { var was = p.who; p.who = other(p.who); Z.inv = 110; Z.swT = 20; R.snd('switch'); say(p.who, was === 'kurenai' ? '紅……！　あとは、まかせてね。' : '蒼っ！？　ここからは、まかせて！', 110, true); }
      else { Z.state = 'over'; Z.overT = 80; }
    }
    return true;
  }

  // ================================================================ 照準で選ぶ（いちばん手前から順に）
  function inBox(px, py, p, w, h0, h1, m) {      // 当たれば、上からの割合（0 = いちばん上）を返す
    var hw = w * p.k / 2 + m, top = p.y - h1 * p.k - m, bot = p.y - h0 * p.k + m;
    return px >= p.x - hw && px <= p.x + hw && py >= top && py <= bot ? (py - top) / Math.max(1, bot - top) : -1;
  }
  function segDist(px, py, a, b) { var dx = b.x - a.x, dy = b.y - a.y, L = dx * dx + dy * dy || 1, u = clamp(((px - a.x) * dx + (py - a.y) * dy) / L, 0, 1); return Math.hypot(px - (a.x + dx * u), py - (a.y + dy * u)); }
  function pick(px, py, full) {
    var L = [];
    Z.en.forEach(function (e) {
      if (e.dead || e.gone) return;
      var ps = epos(e), p = proj(ps[0], ps[1], ps[2]), d = EN[e.ty] || EN.soldier, u, m; if (!p) return;
      m = 1.2 + (p.rz > 40 ? 1 : 0);
      if (e.ty === 'shield' && e.sh) {
        var top2 = e.peek2 > 0.5 ? 2.2 : 1.95;
        if (inBox(px, py, p, 0.55, 1.7, top2, m) >= 0) L.push({ k: 'en', e: e, rz: p.rz - 0.05, crit: true, x: px, y: py });
        else if (inBox(px, py, p, 1.25, 0.05, 1.7, m) >= 0) L.push({ k: 'shield', e: e, rz: p.rz - 0.3, stop: !full, x: px, y: py });
        return;
      }
      if (!exposed(e)) return;
      var sink = sinkOf(e);
      if ((u = inBox(px, py, p, d.w, 0, d.h - sink, m)) >= 0) {
        var cr = !e.critter && e.ty !== 'drone' && e.ty !== 'decoy' && u < 0.28;
        if (e.ty === 'sniper') cr = Math.abs(px - p.x) <= 0.32 * p.k + 1.2 && py >= p.y - (0.74 - sink) * p.k - 1.4 && py <= p.y - (0.26 - sink) * p.k + 0.6;      // 伏せた狙撃手の頭は、絵のまん中（赤く光る目のところ。2026-12-07）
        L.push({ k: 'en', e: e, rz: p.rz, crit: cr, x: px, y: py });
      }
    });
    Z.prj.forEach(function (q) { var a = prjPos(q), p = proj(a[0], a[1], a[2]); if (!p) return; if (Math.hypot(px - p.x, py - p.y) <= Math.max(3.5, 0.2 * p.k) + 3) L.push({ k: 'prj', q: q, rz: p.rz, x: p.x, y: p.y }); });
    M.scen.forEach(function (q) {
      var dz = q.z - Z.cz; if (dz < 0.4 || dz > 95 || q.gone) return;
      var p;
      if (q.k === 'barrel') { p = proj(q.x, 0, q.z); if (p && inBox(px, py, p, 0.75, 0, 1.05, 1) >= 0) L.push({ k: 'bar', o: q, rz: p.rz, stop: true, x: px, y: py }); return; }
      if (q.nest) { p = proj(q.x, q.nest, q.z - 1.9); if (p && inBox(px, py, p, 2.6, -0.45, 0, 0.5) >= 0) L.push({ k: 'solid', o: q, rz: p.rz, stop: true, x: px, y: py }); }
      if (!q.sol || dz > 70) return;
      p = proj(q.x, q.sol[2], q.z); if (p && inBox(px, py, p, q.sol[0], 0, q.sol[1], 0) >= 0) L.push({ k: 'solid', o: q, rz: p.rz, stop: true, x: px, y: py });
    });
    M.ropes.forEach(function (r) {
      var dz = r.z - Z.cz; if (dz < 1 || dz > 80) return;
      if (!r.cut) { var a = proj(r.x - 3.2, r.y, r.z), b = proj(r.x + 3.2, r.y, r.z); if (a && b && segDist(px, py, a, b) <= 2.6) L.push({ k: 'rope', r: r, rz: a.rz, x: px, y: py }); }
      var lp = proj(r.x, r.ly - 0.3, r.z); if (lp && inBox(px, py, lp, 3.0, 0, 0.6, 0) >= 0) L.push({ k: 'solid', rz: lp.rz + 0.05, stop: true, x: px, y: py });
    });
    M.seeds.forEach(function (s, i) { if (Z.seedGot[i]) return; var p = proj(s.x, s.y, s.z); if (!p || p.rz > 80) return; if (Math.hypot(px - p.x, py - p.y) <= Math.max(3, 0.3 * p.k) + 2) L.push({ k: 'seed', i: i, rz: p.rz - 0.1, x: p.x, y: p.y }); });
    if (Z.boss && Z.boss.on) bossPick(px, py, L);
    L.sort(function (a, b) { return a.rz - b.rz; });
    return L;
  }
  // ---- 照準の吸いつき（2026-12-07）: 照準のまん中が木・岩・ボスの装甲・何もない所でも、MAG_R ドットほどの近くに
  //   ねらえる物（敵・飛んでくる弾・ボスの弱い所。ためきった紅なら盾も）があれば、そちらへ矢を向ける。生きものとおとりには吸いつかない
  function hot(c, full) { return !!c && ((c.k === 'en' && !c.e.critter && c.e.ty !== 'decoy') || c.k === 'prj' || (c.k === 'boss' && c.part !== 'hull') || (c.k === 'shield' && full)); }
  function nearHot(px, py, r) {      // 重い pick の前の、軽い下しらべ（まわりに敵・弾・ボスがいるか）
    var hit = false;
    Z.en.forEach(function (e) {
      if (hit || e.dead || e.gone || e.critter || e.ty === 'decoy') return;
      var ps = epos(e), p = proj(ps[0], ps[1], ps[2]), d = EN[e.ty] || EN.soldier; if (!p) return;
      var hw = Math.max(d.w, e.ty === 'shield' ? 1.25 : 0) * p.k / 2 + r + 3, top = p.y - (e.ty === 'shield' ? 2.3 : d.h) * p.k - r - 3;
      if (px >= p.x - hw && px <= p.x + hw && py >= top && py <= p.y + r + 3) hit = true;
    });
    if (!hit) Z.prj.forEach(function (q) { var a = prjPos(q), p = proj(a[0], a[1], a[2]); if (p && Math.hypot(px - p.x, py - p.y) <= r + 8) hit = true; });
    var b = Z.boss;
    if (!hit && b && b.on && !b.dead && b.rise >= 1) { var g = bossGeo(b); [g.eye, g.core].concat(g.legs.map(function (l) { return l.knee; })).forEach(function (q) { var p = proj(q[0], q[1], q[2]); if (p && Math.hypot(px - p.x, py - p.y) <= r + 1.2 * p.k + 3) hit = true; }); }
    return hit;
  }
  function assistPick(px, py, full) {
    var L = pick(px, py, full), c0 = L[0], RR = [1.5, 3, 4.5, MAG_R + 1], i, j;
    if ((c0 && c0.k !== 'solid' && !(c0.k === 'boss' && c0.part === 'hull')) || !nearHot(px, py, MAG_R + 1)) return { L: L, x: px, y: py, mag: 0 };
    for (i = 0; i < RR.length; i++) {
      var best = null, bx = px, by = py;
      for (j = 0; j < 8; j++) {
        var a = j / 8 * PI * 2 + (i % 2) * PI / 8, qx = px + Math.cos(a) * RR[i], qy = py + Math.sin(a) * RR[i], L2 = pick(qx, qy, full);
        if (hot(L2[0], full) && (!best || L2[0].rz < best[0].rz)) { best = L2; bx = qx; by = qy; }
      }
      if (best) { if (RR[i] > 2) best.forEach(function (c) { c.crit = false; }); return { L: best, x: bx, y: by, mag: RR[i] }; }      // 吸いついた矢は急所にしない（急所は、ぴたりと合わせたごほうび）
    }
    return { L: L, x: px, y: py, mag: 0 };
  }

  // ================================================================ 弓（撃つ・当たる）
  function bowNock() { return [W * 0.6 + (Z.aimX - W / 2) * 0.16, H + 4 + ease(Z.coverK) * 60]; }
  function fire(full, just) {      // just = 紅の「ジャスト」（ためきった音の直後に はなした）
    var who = G.pl.who, Wp = WEP[who], A = assistPick(Z.aimX, Z.aimY, full), L = A.L, tgt = [], i, n = bowNock();
    Z.ammo[who]--; Z.shots++; Z.cd = Wp.cd; Z.recoil = who === 'kurenai' ? (full ? 14 : 10) : 5;
    R.snd(who === 'kurenai' ? 'bow_red' : 'bow_blue');
    for (i = 0; i < L.length; i++) { tgt.push(L[i]); if (!full || L[i].stop) break; }
    var far = tgt.length ? tgt[tgt.length - 1].rz : 60;
    Z.arw.push({ x0: n[0], y0: n[1], x: A.x, y: A.y, t: 0, T: Math.round(3 + Math.min(8, far * 0.12)), who: who, full: full, just: !!just, dmg: just ? Wp.just : full ? Wp.full : Wp.dmg, tgt: tgt });
    if (full) Z.shake = Math.max(Z.shake, just ? 4 : 2.5);
    if (just) { R.snd('just'); Z.justT = 14; pop(Z.aimX, Z.aimY + 22, 'ジャスト！', '#ffe08a', true); once('just1', 'kurenai', ['へへっ、ぴったり！', 'これが「ジャスト」……いちばん強い矢だよ！'], 170, true); }
    if (Z.ammo[who] === 0) once('empty', other(who), ['矢がなくなったよ！', '隠れて（Space / 右クリック）、込め直して！'], 170, true);
  }
  function updArrows() {
    Z.arw = Z.arw.filter(function (a) {
      if (++a.t < a.T) return true;
      var good = false, bad = false;
      Z.kArrow = 0; a.crit = false; a.kill = false; a.blk = false; a.last = null;
      a.tgt.forEach(function (c) { var r = applyHit(c, a); if (r === 1) good = true; else if (r === -1) bad = true; });
      if (good) {
        Z.hits++; Z.chain++; Z.chainT = 150; if (Z.chain > Z.best) Z.best = Z.chain; if (Z.chain > 0 && Z.chain % 10 === 0) { R.snd('combo10'); pop(W / 2, H * 0.3, Z.chain + ' CHAIN', '#bfe4ff', true); }
        Z.hm.push({ x: a.x, y: a.y, t: 20, T: 20, k: a.kill ? (a.crit ? 'ck' : 'k') : a.crit ? 'c' : 'h' });      // 当たった印（HUD で照準のまわりに出す）
        Z.rings.push({ x: a.x, y: a.y, t: 0, T: a.kill ? 16 : 10, c: a.crit ? '#ffe08a' : a.who === 'kurenai' ? '#ff9ad0' : '#7af3ff', r: a.kill ? 18 : 10 });
      } else { Z.chain = 0; if (!a.tgt.length) spark(a.x, a.y, 4, ['#bfe4ff', '#ffffff'], 0.8); if (a.blk) Z.hm.push({ x: a.x, y: a.y, t: 14, T: 14, k: 'b' }); }
      if (Z.kArrow >= 2) {      // 1 本でまとめて倒した
        var kn = Z.kArrow; R.snd('pierce'); gainSp(4 * kn); Z.shake = Math.max(Z.shake, 6);
        pop(a.x, a.y - 30, a.full ? '貫通 ×' + kn : 'まとめて ' + kn + ' 体！', '#ffe08a', true);
        if (a.last) killCam(a.last, 'pierce');
      }
      return false;
    });
  }
  function gainSp(n) { var c = G.pl.chars[G.pl.who]; if (c && !c.down) c.sp = Math.min(c.maxsp, c.sp + n); }
  function applyHit(c, a) {      // 1 = 当たった / 0 = 当たらなかった / -1 = 撃ってはいけない物
    var col = a.who === 'kurenai' ? ['#ff9ad0', '#ffffff', '#8fd0ff'] : ['#7af3ff', '#ffffff', '#bfe4ff'];
    if (c.k === 'en') {
      var e = c.e; if (e.dead || e.gone) return 0;
      if (e.critter) { Z.creat++; spark(c.x, c.y, 10, ['#bfe4ff', '#ffffff'], 1.2); say('honoka', ['だめですっ……！', '（月の光の矢は、光になってすり抜けた）'], 150, true); return -1; }
      if (e.ty === 'decoy') { e.dead = true; e.gone = true; R.snd('arrow_hit'); spark(c.x, c.y, 8, ['#e0b040', '#ffffff'], 1.6); pop(c.x, c.y - 10, 'おとり！', '#ffd36a'); once('decoy', 'kurenai', ['かぶとだけ！？　おとりだ……！', '赤い光を出しているのが、本物だよ！'], 170, true); return 0; }
      var d = a.dmg * (c.crit ? 2 : 1), lock0 = e.lock || 0;
      e.hp -= d; e.flash = 8; e.kick = 6; e.kdir = Math.random() < 0.5 ? -1 : 1; Z.ehits++;
      spark(c.x, c.y, c.crit ? 14 : 7, c.crit ? ['#ffe08a', '#ffffff', '#ffb040'] : col, c.crit ? 2.2 : 1.4);
      if (c.crit) { Z.crits++; a.crit = true; pop(c.x, c.y - 12, '急所！', '#ffe08a'); gainSp(2); R.snd('headshot'); }
      gainSp(3);
      if (e.hp <= 0) { a.kill = true; Z.kArrow++; a.last = e; kill(e, c, a, lock0); }
      else { R.snd('hit'); if (e.ty === 'sniper') { e.lock = 0; e.st = 'back'; e.t = 28; } else if (e.ty === 'captain') { e.st = 'move'; e.t = 50; e.lock = 0; pop(c.x, c.y - 22, '移った！', '#ffb0b8'); } else if (e.st === 'aim') e.t += 18; }
      return 1;
    }
    if (c.k === 'shield') {
      var s = c.e; if (s.dead) return 0;
      if (a.full) { s.sh = false; s.st = 'rest'; s.t = 40; s.flash = 10; s.kick = 8; s.kdir = Math.random() < 0.5 ? -1 : 1; R.snd('hit_heavy'); spark(c.x, c.y, 18, ['#e0b020', '#ffffff', '#5a6480'], 2.6, 0.08); pop(c.x, c.y - 14, '盾を割った！', '#ffe08a', true); gainSp(6); Z.shake = 4; Z.hitStop = Math.max(Z.hitStop, 3); shieldBits(s); return 1; }
      R.snd('guard'); spark(c.x, c.y, 6, ['#ffffff', '#c8d0e0'], 1.6); pop(c.x, c.y - 8, 'はじかれた', '#c8d0e0'); a.blk = true;
      return 0;
    }
    if (c.k === 'prj') { if (c.q.dead) return 0; c.q.dead = true; R.snd('hit'); spark(c.x, c.y, 10, ['#ffd0a0', '#ffffff', '#ff6a4a'], 1.8); pop(c.x, c.y - 8, '撃ち落とした', '#ffd0a0'); gainSp(4); if (c.q.kind === 'gren' || c.q.kind === 'mis') boom(c.x, c.y, 16); return 1; }
    if (c.k === 'bar') { if (c.o.gone) return 0; explode(c.o); return 1; }
    if (c.k === 'rope') { if (c.r.cut) return 0; c.r.cut = true; R.snd('arrow_hit'); spark(c.x, c.y, 10, ['#e8d0a0', '#ffffff'], 1.4); pop(c.x, c.y - 10, 'ロープを切った！', '#ffe08a'); return 1; }
    if (c.k === 'seed') {
      if (Z.seedGot[c.i]) return 0; Z.seedGot[c.i] = true; Z.seeds++; R.snd('pickup'); gainSp(12);
      spark(c.x, c.y, 16, ['#dff2ff', '#8fd0ff', '#ffffff'], 1.8); pop(c.x, c.y - 12, '月の種 ' + Z.seeds + ' / ' + NSEED, '#dff2ff', true);
      if (Z.seeds === 1) once('seed1', 'honoka', ['月の種です……！', '森の木が、月の光をつめて落とす実なんです。'], 190, true);
      return 1;
    }
    if (c.k === 'boss') { var ok = bossHit(c, a); if (ok && c.part !== 'hull') a.crit = true; if (!ok) a.blk = true; return ok ? 1 : 0; }
    if (c.k === 'solid') {      // 木・岩・箱に刺さる。刺さった矢は世界の座標で持つ（スコープで寄っても、歩いても、木に付いたまま）
      R.snd('arrow_hit'); spark(c.x, c.y, 4, ['#c8a878', '#ffffff'], 0.9);
      var w = unproj(c.x, c.y, Math.max(NEAR + 0.1, c.rz - 0.3)); Z.stuck.push({ x: w[0], y: w[1], z: w[2], t: 240, who: a.who }); if (Z.stuck.length > 40) Z.stuck.shift();
      return 0;
    }
    return 0;
  }
  // ---- 倒したとき（2026-12-07）: 一瞬止まる・揺れる・装甲が飛び散る・急所なら頭が飛ぶ・連続撃破・遠射・キルカメラ
  //   c = 当たり（矢で倒したときだけ。爆発・丸太・矢雨では null）/ a = 矢 / lock0 = 当たる前の狙撃の定まり具合（見切り）
  function kill(e, c, a, lock0) {
    e.dead = true; e.deadT = 0; if (!e.bonus) Z.kills++; gainSp(8);
    R.snd('enemy_die');
    var ps = epos(e), p = proj(ps[0], ps[1] + 1, ps[2]), crit = !!(c && c.crit), dist = Math.round(Math.hypot(ps[0] - Z.camX, ps[2] - Z.cz));
    e.kdir = e.kdir || (Math.random() < 0.5 ? -1 : 1); e.crit = crit; e.dsink = sinkOf(e);
    if (p) spark(p.x, p.y, crit ? 22 : 16, crit ? ['#ffe08a', '#ff4a5e', '#ffffff', '#8fd0ff'] : ['#c8d0e0', '#ff4a5e', '#ffffff', '#8fd0ff'], crit ? 2.8 : 2.2, 0.06);
    debris(e, crit);
    Z.mk.n = Z.mk.t > 0 ? Z.mk.n + 1 : 1; Z.mk.t = 90;      // 連続撃破（1.5 秒のうちに続けて倒す）
    if (Z.mk.n >= 3) { pop(W / 2, H * 0.24, '連続撃破 ×' + Z.mk.n, '#ffb0d8', true, 'mk'); R.snd('combo10'); gainSp(4); }
    if (c) {
      Z.hitStop = Math.max(Z.hitStop, crit ? 5 : 3); Z.shake = Math.max(Z.shake, crit ? 5 : 3);
      if (dist > Z.longest) Z.longest = dist;
      if (dist >= LONG_SHOT && p) pop(p.x, p.y - 26, '遠射 ' + dist + ' m', '#bfe4ff', true);
    }
    if (e.ty === 'captain') { clearDecoys(); banner('狙撃部隊長を倒した', '#ffe08a', 120); R.snd('finish'); say('kurenai', ['へへっ、射ぬいた！', '見張り台、ぜんぶ空っぽだね。'], 170, true); }
    if (!c) return;
    // キルカメラ: 狙撃手・部隊長 / 撃つ寸前の狙撃手（見切り）/ 遠くの急所 / 戦いの最後の 1 体（制圧）
    var mk2 = (e.ty === 'sniper' || e.ty === 'captain') && lock0 >= 0.6 ? 'mikiri' : e.ty === 'sniper' || e.ty === 'captain' ? 'snipe' : crit && dist >= LONG_SHOT ? 'far' : lastOne() ? 'last' : '';
    if (mk2 === 'mikiri' && p) { pop(p.x, p.y - 40, '見切り！', '#ff9ab0', true); gainSp(6); }
    if (mk2 === 'last' && p) pop(p.x, p.y - 40, '制圧', '#dff2ff', true);
    if (mk2) killCam(e, mk2);
  }
  function lastOne() {      // 戦いの最後の 1 体を倒したところか（つぎに出てくる敵も、生きている敵もいない）
    var fi = Z.fi; if (!fi || fi.q.some(function (q) { return q.ty !== 'rabbit' && q.ty !== 'bird'; })) return false;
    return !Z.en.some(function (e) { return !e.dead && !e.gone && !e.critter && e.ty !== 'decoy'; });
  }
  // キルカメラ: 倒した敵へ少し寄って、ゆっくりにする（スコープをのぞいているときは、ゆっくりだけ）。ボスのとどめは長め
  function killCam(e, kind) {
    if (Z.camCd > 0 && kind !== 'boss') return;
    if (Z.boss && Z.boss.on && !Z.boss.dead && kind !== 'boss') return;      // ボス戦のあいだは、とどめのときだけ
    var pt;
    if (kind === 'boss') { var g = bossGeo(Z.boss); pt = proj(g.core[0], g.core[1], g.core[2]); }
    else { var ps = epos(e); pt = proj(ps[0], ps[1] + 1, ps[2]); }
    Z.slow = { k: kind === 'boss' ? 0.25 : 0.3, t: kind === 'boss' ? 80 : 44 }; Z.slowAcc = 0; Z.camCd = 150; Z.inv = Math.max(Z.inv, 24);
    if (pt && !Z.scope && Z.zf < 1.05) { var u = unzoom(pt.x, pt.y); Z.cam = { x: clamp(u[0], 60, W - 60), y: clamp(u[1], 40, H - 40), t: 0, T: Z.slow.t, f: kind === 'boss' ? 1.8 : ZOOM_CAM }; }
    R.snd('killcam');
  }
  // 倒した敵の装甲のかけら（世界の座標。重さで落ちて、地面ではねる）。急所で倒すと、頭が飛ぶ
  function debris(e, crit) {
    if (e.critter || e.ty === 'decoy') return;
    var ps = epos(e), d = EN[e.ty] || EN.soldier, top = Math.max(0.3, d.h - (e.dsink || 0)), n = e.ty === 'drone' ? 5 : e.ty === 'sniper' ? 4 : 7, i, dir = e.kdir || 1;
    var cols = e.ty === 'captain' ? ['#4a4e68', '#363a52', '#e0b040'] : ['#c8d0e0', '#8a94b0', '#5a6480'];
    for (i = 0; i < n; i++) Z.deb.push({ x: ps[0] + (Math.random() - 0.5) * d.w, y: ps[1] + top * (0.3 + Math.random() * 0.6), z: ps[2] - 0.2, vx: (Math.random() - 0.5) * 0.09 + dir * 0.03, vy: 0.05 + Math.random() * 0.08, vz: -(0.01 + Math.random() * 0.05), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, s: 0.1 + Math.random() * 0.14, c: cols[i % cols.length], t: 70 + (Math.random() * 30 | 0) });
    for (i = 0; i < 3; i++) Z.deb.push({ x: ps[0], y: ps[1] + top * 0.6, z: ps[2] - 0.3, vx: (Math.random() - 0.5) * 0.06, vy: 0.04 + Math.random() * 0.05, vz: -0.02, r: 0, vr: 0, s: 0.07, c: '#ff4a5e', glow: 1, t: 40 });      // 赤い火花（機兵の中の光）
    if (crit && (e.ty === 'soldier' || e.ty === 'cloak' || e.ty === 'captain' || e.ty === 'shield' || e.ty === 'mortar' || e.ty === 'sniper')) {
      Z.deb.push({ x: ps[0], y: ps[1] + top - 0.2, z: ps[2] - 0.2, vx: dir * 0.05 + (Math.random() - 0.5) * 0.03, vy: 0.13, vz: 0.02, r: 0, vr: dir * 0.35, s: 0.42, c: e.ty === 'captain' ? '#4a4e68' : '#c8d0e0', head: 1, t: 110 });
      e.noHead = true;
    }
    if (Z.deb.length > 160) Z.deb.splice(0, Z.deb.length - 160);
  }
  function shieldBits(s) {      // 割れた盾のかけら
    var ps = epos(s);
    for (var i = 0; i < 8; i++) Z.deb.push({ x: ps[0] + (Math.random() - 0.5) * 1.2, y: ps[1] + 0.4 + Math.random() * 1.3, z: ps[2] - 0.4, vx: (Math.random() - 0.5) * 0.12, vy: 0.04 + Math.random() * 0.07, vz: -(0.02 + Math.random() * 0.04), r: Math.random() * 6, vr: (Math.random() - 0.5) * 0.5, s: 0.16 + Math.random() * 0.16, c: i % 3 ? '#3a4258' : '#e0b020', t: 80 });
  }
  function updDebris() {
    Z.deb = Z.deb.filter(function (q) {
      q.x += q.vx; q.y += q.vy; q.z += q.vz; q.vy -= 0.0065; q.r += q.vr;
      if (q.y < 0.05) { q.y = 0.05; q.vy = Math.abs(q.vy) * 0.35; q.vx *= 0.6; q.vz *= 0.6; q.vr *= 0.5; if (q.vy < 0.012) q.vy = 0; }
      return --q.t > 0;
    });
  }
  function explode(o) {
    if (o.gone) return; o.gone = true; o.boom = 1;
    var p = proj(o.x, 0.6, o.z); if (p) boom(p.x, p.y, Math.max(18, 2.6 * p.k)); R.snd('explosion'); Z.shake = 9;
    var n = 0;
    Z.en.forEach(function (e) { if (e.dead || e.gone || e.critter || e.ty === 'decoy') return; var ps = epos(e); if (Math.hypot(ps[0] - o.x, ps[2] - o.z) < 3.3 && ps[1] < 3) { e.hp -= 6; e.flash = 8; if (e.hp <= 0) { kill(e); n++; } } });
    if (n >= 2) { pop(W / 2, H * 0.34, 'まとめて ' + n + ' 体！', '#ffe08a', true); gainSp(10); }
    M.scen.forEach(function (q) { if (q.k === 'barrel' && !q.gone && Math.hypot(q.x - o.x, q.z - o.z) < 3.4) q.boom = 8; });      // となりの缶にも、少しおくれて火がつく
  }
  function updWorld() {
    M.scen.forEach(function (q) { if (q.k === 'barrel' && !q.gone && q.boom > 0 && --q.boom <= 0) explode(q); });
    M.ropes.forEach(function (r) {
      if (!r.cut || r.done) return;
      r.vy += 0.02; r.ly -= r.vy;
      if (r.ly <= 0.35) {
        r.ly = 0.35; r.done = true; R.snd('hit_heavy'); Z.shake = 10;
        var p = proj(r.x, 0.4, r.z), n = 0; if (p) spark(p.x, p.y, 24, ['#c8a878', '#5a4030', '#ffffff'], 2.4, 0.1);
        Z.en.forEach(function (e) { if (e.dead || e.gone || e.critter) return; var ps = epos(e); if (Math.abs(ps[0] - r.x) < 3.2 && Math.abs(ps[2] - r.z) < 2.2 && ps[1] < 2) { kill(e); n++; } });
        if (n) { pop(W / 2, H * 0.34, n >= 2 ? '丸太で ' + n + ' 体！' : '丸太が直撃！', '#ffe08a', true); gainSp(6 * n); }
      }
    });
  }

  // ================================================================ 青月の矢雨（K）
  function special() {
    var c = G.pl.chars[G.pl.who];
    if (c.sp < SP_COST || Z.rain || Z.coverK > 0.3 || Z.state !== 'play') { R.snd('deny'); return; }
    c.sp -= SP_COST; R.snd('special_blue'); Z.flashB = 1; banner('青月の矢雨', '#8fd0ff', 90);
    var hits = [];
    Z.en.forEach(function (e) { if (e.dead || e.gone || e.critter || e.ty === 'decoy') return; var ps = epos(e), p = proj(ps[0], ps[1], ps[2]); if (!p || p.rz > 95 || p.x < -20 || p.x > W + 20) return; hits.push({ e: e, t: 16 + (rng() * 36 | 0) }); if (e.lock) e.lock = 0; });
    Z.prj.forEach(function (q) { var a = prjPos(q), p = proj(a[0], a[1], a[2]); if (p) spark(p.x, p.y, 6, ['#8fd0ff', '#ffffff'], 1.4); q.dead = true; });
    Z.reveal = 420; Z.rain = { t: 0, T: 80, hits: hits, boss: !!(Z.boss && Z.boss.on && !Z.boss.dead) };
    if (Z.boss) { Z.boss.lock = 0; if (Z.boss.st === 'rail' || Z.boss.st === 'sweep') { Z.boss.st = 'idle'; Z.boss.stT = 90; Z.boss.sw = null; } }
  }
  function updRain() {
    var r = Z.rain; if (!r) return; r.t++;
    if (r.t < 60) for (var i = 0; i < 4; i++) Z.drops.push({ x: rng() * W, y: -10 - rng() * 40, vy: 9 + rng() * 5, t: 30 });
    r.hits.forEach(function (h) {
      if (h.t !== r.t || h.e.dead || h.e.gone) return;
      var e = h.e, ps = epos(e), p = proj(ps[0], ps[1] + 1, ps[2]);
      e.hp -= 4; e.flash = 8; e.kick = 6; if (p) { spark(p.x, p.y, 10, ['#8fd0ff', '#ffffff', '#dff2ff'], 1.8); Z.pillars.push({ x: p.x, y: p.y, t: 0, T: 20 }); }      // 光の柱が落ちる
      if (e.ty === 'shield') e.sh = false;
      if (e.hp <= 0) { kill(e); r.kn = (r.kn || 0) + 1; } else if (e.ty === 'sniper' || e.ty === 'captain') { e.st = e.ty === 'captain' ? 'move' : 'back'; e.t = 40; e.lock = 0; }
    });
    if (r.boss && r.t === 50 && Z.boss && !Z.boss.dead) { bossRain(); var bg = bossGeo(Z.boss), bp2 = proj(Z.boss.x, bg.hy, Z.boss.z - 1.3); if (bp2) Z.pillars.push({ x: bp2.x, y: bp2.y, t: 0, T: 30 }); }
    if (r.t >= r.T) { if ((r.kn || 0) >= 2) { pop(W / 2, H * 0.3, '矢雨で ' + r.kn + ' 体！', '#bfe4ff', true); R.snd('combo10'); } Z.rain = null; }
  }
  function updDrops() { Z.drops = Z.drops.filter(function (d) { d.y += d.vy; return --d.t > 0 && d.y < H + 20; }); }

  // ================================================================ ボス: 大型狙撃機兵（4 本脚・長い砲・赤い目）
  //   1 段目 = 装甲（体は 0.35 倍しか効かない）。砲が光をためているあいだ、目に当てると 3 倍で、たまると砲が止まる。
  //   2 段目 = 装甲がはがれて、前へ出てくる。脚の関節 4 つ（各 10）をこわす。ミサイル（撃ち落とせる）。
  //   3 段目 = ひざをつく。胸の芯（40）をねらう。横なぎの光（隠れてよける）
  function makeBoss(S) {
    if (Z.boss || !S) return;
    Z.boss = { on: false, x: pathX(S.bz), z: S.bz, ph: 1, hp: BOSS_HP.slice(), t: 0, st: 'idle', stT: 150, rise: 0, eyeDmg: 0, lock: 0, stun: 0, joints: [10, 10, 10, 10], flash: 0, kneel: 0, armor: 1,
      dead: false, deadT: 0, sw: null, drT: 560, misN: 0, misT: 0, rail: 0, seed: rng() * 6, plates: [] };
  }
  function bossGeo(b) {
    var kn = ease(b.kneel), up = 1 - ease(b.rise), hy = lerp(5.0, 2.3, kn) - up * 8 + Math.sin(b.t * 0.03) * 0.12 * (1 - kn), fy = -up * 8, x = b.x, z = b.z;
    var legs = [[-1, 1], [1, 1], [-1, -1], [1, -1]].map(function (s) {      // 奥の 2 本 → 手前の 2 本の順（描く順）
      return { s: s, hip: [x + s[0] * 2.7, hy - 0.5, z + s[1] * 1.2], knee: [x + s[0] * lerp(4.7, 5.4, kn), hy + lerp(1.4, 0.6, kn), z + s[1] * 2.0], foot: [x + s[0] * lerp(5.9, 6.6, kn), fy, z + s[1] * 2.9] };
    });
    return { hy: hy, legs: legs, eye: [x - 1.8, hy + 0.85, z - 1.65], core: [x + 0.15, hy - 0.15, z - 1.55], muz: [x + 1.35, hy + 0.3, z - 8.5], gunB: [x + 1.35, hy + 0.55, z - 0.4] };
  }
  function bossPick(px, py, L) {
    var b = Z.boss; if (b.dead || b.rise < 1) return;
    var g = bossGeo(b), p;
    p = proj(g.eye[0], g.eye[1], g.eye[2]); if (p && Math.hypot(px - p.x, py - p.y) <= 0.62 * p.k + 1.5) L.push({ k: 'boss', part: 'eye', rz: p.rz, x: p.x, y: p.y });
    if (b.ph === 3) { p = proj(g.core[0], g.core[1], g.core[2]); if (p && Math.hypot(px - p.x, py - p.y) <= 0.95 * p.k + 1.5) L.push({ k: 'boss', part: 'core', rz: p.rz, x: p.x, y: p.y }); }
    if (b.ph === 2) g.legs.forEach(function (lg, j) { if (b.joints[j] <= 0) return; p = proj(lg.knee[0], lg.knee[1], lg.knee[2]); if (p && Math.hypot(px - p.x, py - p.y) <= 0.62 * p.k + 1.5) L.push({ k: 'boss', part: 'joint', j: j, rz: p.rz - 0.2, x: p.x, y: p.y }); });
    p = proj(b.x, g.hy - 1.15, b.z - 1.3); if (p && inBox(px, py, p, 6.4, 0, 2.5, 0) >= 0) L.push({ k: 'boss', part: 'hull', rz: p.rz, stop: true, x: px, y: py });
    var m = proj(g.muz[0], g.muz[1], g.muz[2]), gb = proj(g.gunB[0], g.gunB[1], g.gunB[2]); if (m && gb && segDist(px, py, m, gb) <= 0.45 * m.k + 1) L.push({ k: 'boss', part: 'hull', rz: m.rz + 2, stop: true, x: px, y: py });
  }
  function bossHit(c, a) {
    var b = Z.boss; if (!b || b.dead || !b.on || b.rise < 1) return false;
    var dmg = a.dmg * (c.crit ? 2 : 1), part = c.part, col = ['#ffd0a0', '#ffffff', '#ff6a4a'];
    b.flash = 6;
    if (part === 'eye' && b.st === 'rail') {
      b.eyeDmg += dmg * 3; R.snd('hit_heavy'); spark(c.x, c.y, 14, ['#ff4a5e', '#ffffff', '#ffd0a0'], 2.2);
      if (b.ph === 1) b.hp[0] -= dmg * 3;
      if (b.eyeDmg >= 6) { b.st = 'idle'; b.stT = 130; b.stun = 100; b.lock = 0; pop(c.x, c.y - 16, '砲を止めた！', '#ffe08a', true); R.snd('finish'); Z.shake = 6; gainSp(10); once('eye1', 'kurenai', ['止まった！　目が弱いんだ！'], 150, true); }
    } else if (b.ph === 1) {
      b.hp[0] -= dmg * (part === 'eye' ? 1.2 : 0.35); R.snd(part === 'eye' ? 'hit' : 'arrow_hit'); spark(c.x, c.y, part === 'eye' ? 10 : 5, part === 'eye' ? col : ['#c8d0e0', '#ffffff'], 1.4);
      if (part !== 'eye') once('armor', 'aoi', ['装甲がかたい……', '赤い光をためているあいだの目を、ねらおう。'], 190, true);
    } else if (b.ph === 2) {
      if (part === 'joint') {
        b.joints[c.j] = Math.max(0, b.joints[c.j] - dmg); R.snd('hit'); spark(c.x, c.y, 10, ['#ffb040', '#ffffff', '#ff6a4a'], 1.8);
        if (b.joints[c.j] <= 0) { boom(c.x, c.y, 26); R.snd('explosion'); Z.shake = 8; pop(c.x, c.y - 18, '関節をこわした！', '#ffe08a', true); gainSp(8); }
      } else if (part === 'eye' && b.st !== 'rail') { R.snd('arrow_hit'); spark(c.x, c.y, 5, ['#c8d0e0'], 1.2); }
      else { R.snd('guard'); spark(c.x, c.y, 5, ['#c8d0e0', '#ffffff'], 1.2); once('jnt', 'aoi', ['脚の関節が、だいだい色に光ってる……', 'あそこをねらって！'], 170, true); return false; }
      b.hp[1] = b.joints.reduce(function (s, v) { return s + v; }, 0);
    } else if (b.ph === 3) {
      if (part === 'core') { b.hp[2] -= dmg; R.snd('hit_heavy'); spark(c.x, c.y, 12, ['#ff4a5e', '#8fd0ff', '#ffffff'], 2); }
      else { R.snd('guard'); spark(c.x, c.y, 5, ['#c8d0e0', '#ffffff'], 1.2); return false; }
    }
    checkPhase();
    return true;
  }
  function bossRain() {
    var b = Z.boss; b.flash = 10;
    if (b.ph === 1) b.hp[0] -= 10; else if (b.ph === 2) { b.joints = b.joints.map(function (v) { return Math.max(0, v - 3); }); b.hp[1] = b.joints.reduce(function (s, v) { return s + v; }, 0); } else b.hp[2] -= 8;
    var g = bossGeo(b), p = proj(b.x, g.hy, b.z - 1.3); if (p) spark(p.x, p.y, 20, ['#8fd0ff', '#ffffff', '#dff2ff'], 2.4);
    checkPhase();
  }
  function checkPhase() {
    var b = Z.boss, g = bossGeo(b), p = proj(b.x, g.hy, b.z - 1.3);
    if (b.ph === 1 && b.hp[0] <= 0) {
      b.hp[0] = 0; b.ph = 2; b.armor = 0; b.st = 'idle'; b.stT = 120; b.lock = 0; R.snd('explosion'); Z.shake = 12; if (p) boom(p.x, p.y, 50);
      for (var i = 0; i < 6; i++) b.plates.push({ x: b.x + (i - 2.5) * 1.1, y: g.hy + 0.6 + (i % 2) * 0.6, z: b.z - 1.4, vx: (i - 2.5) * 0.03, vy: 0.08 + rng() * 0.05, r: 0, vr: (rng() - 0.5) * 0.3 });
      banner('装甲がはがれた', '#ffe08a', 120); say('aoi', ['装甲がはがれた……！', '次は、脚の関節。だいだい色に光っているところ！'], 210, true);
    }
    if (b.ph === 2 && b.hp[1] <= 0) { b.ph = 3; b.st = 'idle'; b.stT = 140; b.lock = 0; R.snd('explosion'); Z.shake = 12; banner('ひざをついた', '#ffe08a', 110); say('kurenai', ['ひざをついた！　胸の赤く光ってるところ！', '蒼、いっきにいくよ！'], 210, true); }
    if (b.ph === 3 && b.hp[2] <= 0) bossDown();
  }
  function startRail(b) { b.st = 'rail'; b.lock = 0; b.eyeDmg = 0; b.rail++; b.seed = rng() * 6; R.snd('rail'); once('rail', 'aoi', ['砲が光をためてる……！', '目を射るか、隠れて！'], 170, true); }
  function railFire(b) {
    var g = bossGeo(b), m = proj(g.muz[0], g.muz[1], g.muz[2]);
    R.snd('snipe'); R.snd('explosion'); Z.shake = 14; Z.laserHit = 12; if (m) Z.tracer = { x: m.x, y: m.y, t: 12, big: true };
    if (Z.coverK >= 0.75) { spark(W / 2 + (rng() - 0.5) * 100, H - 70, 20, ['#ffffff', '#ffd0a0', '#ff6a4a'], 2.8); R.snd('guard'); }
    else hurt(DMG.rail, 'rail');
    b.st = 'idle'; b.stT = b.ph === 1 ? 200 : 230; b.lock = 0;
  }
  function startMis(b) { b.st = 'mis'; b.misN = 0; b.misT = 0; b.rail++; once('mis', 'kurenai', ['ミサイル！？　撃ち落とそう！'], 140, true); }
  function startSweep(b) { b.st = 'sweep'; b.sw = { t: 0, y: H * (0.42 + rng() * 0.16), dir: rng() < 0.5 ? 1 : -1 }; R.snd('rail'); once('swp', 'aoi', ['横なぎの光……！', '光が通る前に、隠れて。'], 160, true); }
  function bossDown() {
    var b = Z.boss; b.dead = true; b.deadT = 0; b.st = 'dead'; b.lock = 0; b.sw = null; Z.kills++; R.snd('boss_die'); R.snd('finish'); Z.shake = 16;
    Z.prj = []; Z.en.forEach(function (e) { if (!e.critter && !e.dead) { e.dead = true; e.deadT = 0; } });
    killCam(null, 'boss'); Z.hitStop = 8;      // とどめ: 一瞬止まって、胸の芯へ寄って、ゆっくり（2026-12-07）
    Z.state = 'goal'; Z.goalT = 0; Z.speech = null; Z.chg = -1; Z.cover = false;
    banner('大型狙撃機兵を倒した', '#ffe08a', 160);
  }
  function updBoss() {
    var b = Z.boss; if (!b || !b.on) return;
    b.t++; if (b.flash > 0) b.flash--;
    b.plates = b.plates.filter(function (q) { q.x += q.vx; q.y += q.vy; q.vy -= 0.012; q.r += q.vr; return q.y > -1; });
    if (b.dead) return;
    if (b.rise < 1) { b.rise = Math.min(1, b.rise + 1 / 90); if (b.rise >= 1) R.snd('roar'); return; }
    if (b.ph === 2) b.z = Math.max(Z.cz + 28, b.z - 0.022);
    if (b.ph === 3) b.kneel = Math.min(1, b.kneel + 0.015);
    if (b.stun > 0) { b.stun--; return; }
    if (b.ph < 3 && --b.drT <= 0) { b.drT = 640; spawn({ ty: 'drone', x: b.x - 7, z: b.z - 12, y: 3.4, bonus: 1 }, false); spawn({ ty: 'drone', x: b.x + 7, z: b.z - 14, y: 4.2, bonus: 1 }, false); }
    if (b.st === 'idle') { if (--b.stT <= 0) { if (b.ph === 3) startSweep(b); else if (b.ph === 2 && b.rail % 2 === 1) startMis(b); else startRail(b); } }
    else if (b.st === 'rail') { b.lock = Math.min(1, b.lock + 1 / 140); if (b.lock >= 1) railFire(b); }
    else if (b.st === 'mis') {
      b.misT++;
      if (b.misT % 9 === 1 && b.misN < 6) { var g = bossGeo(b), s = b.misN % 2 ? 1 : -1; Z.prj.push({ kind: 'mis', x0: b.x + s * 2.2, y0: g.hy + 1.4, z0: b.z - 0.6, t: 0, T: 78, ox: (rng() - 0.5) * 0.6, oy: (rng() - 0.5) * 0.3, sw: s * (3 + rng() * 4), dead: false }); b.misN++; R.snd('enemy_shot'); }
      if (b.misN >= 6 && b.misT > 70) { b.st = 'idle'; b.stT = 170; }
    } else if (b.st === 'sweep') {
      var w = b.sw; w.t++;
      if (w.t === 70) { if (Z.coverK >= 0.6) { spark(W / 2, H - 60, 14, ['#ff6a7a', '#ffffff'], 2.2); R.snd('guard'); } else hurt(DMG.sweep, 'sweep'); }
      if (w.t >= 100) { b.st = 'idle'; b.stT = 160; b.sw = null; }
    }
  }
  function sweepX(w) { var u = clamp((w.t - 50) / 40, 0, 1); return w.dir > 0 ? lerp(-60, W + 60, u) : lerp(W + 60, -60, u); }
  function goalStep() {
    var b = Z.boss; Z.goalT++; Z.coverK = Math.max(0, Z.coverK - 0.1);
    if (b) { b.deadT++; b.plates = b.plates.filter(function (q) { q.x += q.vx; q.y += q.vy; q.vy -= 0.012; return q.y > -1; });
      if (b.deadT < 110 && b.deadT % 9 === 0) { var g = bossGeo(b), p = proj(b.x + (rng() - 0.5) * 7, g.hy + (rng() - 0.5) * 3, b.z - 1.3); if (p) boom(p.x, p.y, 18 + rng() * 24); R.snd('explosion'); Z.shake = 8; }
      if (b.deadT > 100) b.kneel = Math.min(1, b.kneel + 0.02); if (b.deadT > 130) b.rise = Math.max(0, b.rise - 0.008); }
    if (Z.goalT > 130) { Z.cz = Math.min(724, Z.cz + Math.max(0.06, (724 - Z.cz) * 0.028)); Z.lookUp = Math.min(0.5, Z.lookUp + 0.005); var gz = M.giant; Z.lookTo = Math.atan((gz.x - Z.camX) / Math.max(5, gz.z - Z.cz)) - Math.atan(slope(Z.cz + 6)); }      // 森の主の前まで歩く（会話の前に着く）
    if (Z.goalT === 330) { if (hasTalk('kinsaku_end')) R.beginTalk('kinsaku_end', { mid: true, onEnd: clear }); else clear(); }
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }

  // ================================================================ 操作
  function noAmmo() { R.snd('deny'); Z.noAmmoT = 70; }
  function updPlayer() {
    var p = G.pl, who = p.who, c = p.chars[who], o = p.chars[other(who)], Wp = WEP[who], bot = R.Gun.debug.auto, B = Z.bot;
    if (Z.inv > 0) Z.inv--; if (Z.hurtT > 0) Z.hurtT--; if (Z.swT > 0) Z.swT--; if (Z.cd > 0) Z.cd--; if (Z.recoil > 0) Z.recoil--;
    // 照準: 人が動かす分は、毎コマ（スローや一瞬止まったときも）aimInput で動かす。ここでは確認用の自動操作だけ
    if (bot) botThink();
    Z.aimX = clamp(Z.aimX, 4, W - 4); Z.aimY = clamp(Z.aimY, 6, H - 6);
    var HIT = function (k) { return I.hit[k] || Z.hb[k]; };      // 止まっているあいだに押したボタンも、取りこぼさない
    // 隠れる（押しているあいだ）。隠れていると、矢を込め直す（交代した相手の弓も）
    Z.cover = bot ? !!B.cover : (I.down.jump || ptr.rdown);
    Z.coverK = clamp(Z.coverK + (Z.cover ? 0.14 : -0.16), 0, 1);
    if (Z.coverK >= 0.75) ['kurenai', 'aoi'].forEach(function (k) { if (Z.ammo[k] >= WEP[k].ammo) { Z.relT[k] = 0; return; } if (++Z.relT[k] >= WEP[k].reload * (k === who ? 1 : 1.5)) { Z.relT[k] = 0; Z.ammo[k]++; if (k === who) R.snd('reload'); } });
    else { Z.relT.kurenai = 0; Z.relT.aoi = 0; }
    // 交代・薬・矢雨
    if ((bot ? B.sw : HIT('switch')) && Z.swT <= 0) { if (o.down || o.hp <= 0) R.snd('deny'); else { p.who = other(who); Z.swT = 20; Z.chg = -1; Z.cd = 8; R.snd('switch'); return; } }
    if (bot ? B.potion : HIT('potion')) {
      if (p.potions <= 0 || (c.hp >= c.max && !o.down)) R.snd('deny');
      else { p.potions--; R.snd('potion'); if (o.down) { o.down = false; o.hp = Math.round(o.max * 0.5); pop(W / 2, H * 0.4, NM[other(who)] + ' が復帰！', '#9dffb0'); } c.hp = Math.min(c.max, c.hp + Math.round(c.max * 0.6)); pop(W / 2, H * 0.48, '+HP', '#9dffb0'); }
    }
    if (bot ? B.special : HIT('special')) special();
    // 撃つ（紅 = ためて、はなして撃つ / 蒼 = 押しているあいだ続けて）
    var down = bot ? !!B.fire : (I.down.attack || I.down.shot || ptr.down), press = bot ? (!!B.fire && !Z.fireHeld) : (HIT('attack') || HIT('shot') || ptr.press), rel = Z.fireHeld && !down;
    ptr.press = false; ptr.release = false;
    var can = Z.coverK < 0.3 && Z.swT <= 6;
    if (who === 'kurenai') {
      if (press && can && Z.ammo[who] <= 0) noAmmo();
      if (press) Z.chgQ = true; if (!down) Z.chgQ = false;      // 撃った直後の待ち時間に押しても、押したままなら、待ち時間が明けたところからためはじめる
      if (Z.chgQ && down && can && Z.chg < 0 && Z.cd <= 0 && Z.ammo[who] > 0) Z.chg = 0;
      if (Z.chg >= 0) {
        if (!can) Z.chg = -1;
        else if (down) { Z.chg++; if (Z.chg === Wp.chargeT) { R.snd('bow_full'); once('full', 'kurenai', ['ためきった！　鳴ったらすぐ はなすと「ジャスト」！', 'この矢なら、盾ごと、まとめて貫けるよ！'], 190, true); } }
        else if (rel) { fire(Z.chg >= Wp.chargeT, Z.chg >= Wp.chargeT && Z.chg < Wp.chargeT + Wp.justW); Z.chg = -1; }
      }
    } else if (down && can && Z.cd <= 0) { if (Z.ammo[who] > 0) fire(false); else if (press) noAmmo(); }
    Z.fireHeld = down;
  }
  // ---- 確認用の自動操作（R.Gun.debug.auto）: 危ないときは隠れる・矢がなければ込め直す・弾を撃ち落とす・敵をねらう
  function scr(x, y, z) { var p = proj(x, y, z); return p && p.x > 2 && p.x < W - 2 && p.y > 4 && p.y < H - 4 ? p : null; }
  function botTarget(inc) {
    var b = Z.boss, best = null, who = G.pl.who, i;
    function cand(p, pri, ex) { if (!p) return; var s = pri * 1000 - p.rz; if (!best || s > best.s) { best = { x: p.x, y: p.y, s: s }; if (ex) for (var q in ex) best[q] = ex[q]; } }
    if (inc && inc.u > 0.25 && inc.u <= 0.8) { var a = prjPos(inc.q); cand(scr(a[0], a[1], a[2]), 9); }
    Z.en.forEach(function (e) {
      if (e.dead || e.gone || e.critter || e.ty === 'decoy') return;
      var ps = epos(e), d = EN[e.ty] || EN.soldier, sink = sinkOf(e);
      if (e.ty === 'shield' && e.sh) {
        if (who === 'kurenai') cand(scr(ps[0], ps[1] + 1.0, ps[2]), 6, { full: true });
        else if (e.peek2 > 0.6) cand(scr(ps[0], ps[1] + 1.82, ps[2]), 6);
        else if (!G.pl.chars.kurenai.down) cand(scr(ps[0], ps[1] + 1.0, ps[2]), 5, { sw: true });
        return;
      }
      if (!exposed(e)) return;
      var pri = e.ty === 'sniper' || e.ty === 'captain' ? 8 + e.lock : e.st === 'aim' ? 5 : 4;
      var top = d.h - sink; cand(scr(ps[0], ps[1] + Math.max(0.2, top - Math.min(0.5, top * 0.3)), ps[2]), pri);      // 上半身（物の上に出ている所）をねらう
    });
    M.ropes.forEach(function (r) { if (r.cut || r.z - Z.cz > 60 || r.z < Z.cz) return; var n = Z.en.filter(function (e) { var ps = epos(e); return !e.dead && !e.gone && Math.abs(ps[0] - r.x) < 3 && Math.abs(ps[2] - r.z) < 2; }).length; if (n >= 2) cand(scr(r.x, r.y, r.z), 7); });
    M.scen.forEach(function (q) { if (q.k !== 'barrel' || q.gone || q.z - Z.cz > 60 || q.z < Z.cz + 2) return; var n = Z.en.filter(function (e) { var ps = epos(e); return !e.dead && !e.gone && !e.critter && Math.hypot(ps[0] - q.x, ps[2] - q.z) < 3.2; }).length; if (n >= 1) cand(scr(q.x, 0.5, q.z), 6.5); });
    for (i = 0; i < M.seeds.length; i++) { var s = M.seeds[i]; if (!Z.seedGot[i] && s.z > Z.cz + 3 && s.z - Z.cz < 60) cand(scr(s.x, s.y, s.z), 3); }
    if (b && b.on && !b.dead && b.rise >= 1) {
      var g = bossGeo(b);
      if (b.st === 'rail' || b.ph === 1) cand(scr(g.eye[0], g.eye[1], g.eye[2]), b.st === 'rail' ? 8.5 : 3.5);
      if (b.ph === 2) g.legs.forEach(function (lg, j) { if (b.joints[j] > 0) cand(scr(lg.knee[0], lg.knee[1], lg.knee[2]), 4); });
      if (b.ph === 3) cand(scr(g.core[0], g.core[1], g.core[2]), 4);
    }
    return best;
  }
  function botThink() {
    var B = Z.bot, who = G.pl.who, c = G.pl.chars[who], Wp = WEP[who], b = Z.boss, inc = null;
    B.sw = false; B.special = false; B.potion = false; if (B.potCd > 0) B.potCd--;
    if (Z.ammo[who] <= 0) B.rel = true; if (B.rel && Z.ammo[who] >= Wp.ammo) B.rel = false;
    Z.prj.forEach(function (q) { var u = q.t / q.T; if (!inc || u > inc.u) inc = { q: q, u: u }; });
    var danger = Z.lockMax > 0.74 || (inc && inc.u > 0.8);
    if (b && b.on && !b.dead && ((b.st === 'rail' && b.lock > 0.8) || (b.st === 'sweep' && b.sw && b.sw.t > 36 && b.sw.t < 82))) danger = true;
    if (c.hp < c.max * 0.3 && G.pl.potions > 0 && !B.potCd) { B.potion = true; B.potCd = 200; }
    var nEx = Z.en.filter(function (e) { return exposed(e) && !e.critter && e.ty !== 'decoy'; }).length;
    if (c.sp >= SP_COST && !Z.rain && !danger && (nEx >= 3 || (b && b.on && !b.dead && b.ph >= 2) || Z.lockMax > 0.6)) B.special = true;
    var tg = danger || B.rel ? null : botTarget(inc);
    B.cover = danger || B.rel;
    if (tg && tg.sw && who === 'aoi') { B.sw = true; B.fire = false; return; }
    if (!tg) { B.fire = false; return; }
    var dx = tg.x - Z.aimX, dy = tg.y - Z.aimY, dist = Math.hypot(dx, dy), stp = Math.min(1, 13 / Math.max(1, dist));
    Z.aimX += dx * stp; Z.aimY += dy * stp;
    var top = pick(Z.aimX, Z.aimY, false)[0], safe = !(top && top.k === 'en' && (top.e.critter || top.e.ty === 'decoy'));
    if (who === 'aoi') { B.fire = dist < 2 && safe; return; }
    if (tg.full) { if (Z.chg < 0) B.fire = dist < 6 && safe && Z.cd <= 0; else B.fire = !(Z.chg >= Wp.chargeT && dist < 1.5); return; }
    if (B.fire) B.fire = false; else B.fire = dist < 1.5 && safe && Z.cd <= 0;
  }

  // ================================================================ その場のひとこと
  function tips() {
    if (Z.si <= 1 && Z.t > 20) once('t0', 'aoi', ['照準を合わせて、撃って（クリック / J）。', '矢がなくなったら、隠れて（Space / 右クリック）込め直そうね。'], 240, true);
    if (Z.cz > 300) once('base', 'kurenai', ['テントに、木箱……帝国の基地だ！', '森の中に、こんなものまで。'], 170, true);
    if (Z.cz > 470) once('mist', 'aoi', ['霧が濃くなってきた……', '見えにくい敵は、矢雨（K）で霧ごとはらえるよ。'], 210, true);
    if (!Z.tut.seed0) for (var i = 0; i < M.seeds.length; i++) { var s = M.seeds[i]; if (Z.seedGot[i]) continue; var p = proj(s.x, s.y, s.z); if (p && p.rz < 40 && p.x > 30 && p.x < W - 30) { once('seed0', 'honoka', ['あっ、木の上に青い実が……！', '月の種です。射ると落ちてきますよ。'], 210, true); break; } }
    if (Z.cz > 640 && !Z.tut.giant) once('giant', 'honoka', ['この先が、森でいちばん古い木です。'], 140, true);
    // 2026-12-07: スコープと、狙いの輪
    if (!Z.tut.scope0 && Z.en.some(function (e) { return !e.dead && (e.ty === 'sniper' || e.ty === 'captain') && e.peek > 0.5; }))
      once('scope0', 'aoi', ptr.touch ? ['遠くの狙撃手は、「スコープ」ボタンで大きく見られるよ。', '押したまま、ねらってね。'] : ['遠くの狙撃手は、スコープでのぞこう。', 'Shift か L を押しているあいだ（ホイールでも）、大きく見えるよ。'], 240, true);
    if (!Z.tut.ring0 && Z.t > 300 && Z.en.some(function (e) { return !e.dead && e.st === 'aim' && e.ty !== 'sniper' && e.ty !== 'captain'; }))
      once('ring0', 'aoi', ['光の輪が小さくなったら、撃ってくる合図だよ。', '先に射るか、隠れてね。'], 200, true);
  }

  // ================================================================ 1 コマ
  function step() {
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null; if (Z.speechCd > 0) Z.speechCd--;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.shake > 0) Z.shake *= 0.86; if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03); if (Z.flashB > 0) Z.flashB = Math.max(0, Z.flashB - 0.04);
    if (Z.chainT > 0) Z.chainT--; if (Z.reveal > 0) Z.reveal--; if (Z.laserHit > 0) Z.laserHit--; if (Z.tracer && --Z.tracer.t <= 0) Z.tracer = null; if (Z.noAmmoT > 0) Z.noAmmoT--;
    updFx(); updDrops();
    if (Z.state === 'play') {
      if (Z.intro > 0) { Z.intro--; Z.cz = lerp(0, -5, ease(Z.intro / 60)); Z.trioA = Z.intro / 60; }
      else { updPlayer(); updDirector(); }
      Z.en.forEach(updEnemy); Z.en = Z.en.filter(function (e) { return !e.gone; });
      if (Z.state === 'play' || Z.state === 'talk') { updPrj(); updArrows(); updWorld(); updRain(); }
      var lm = 0; Z.en.forEach(function (e) { if (!e.dead && e.lock > lm) lm = e.lock; }); if (Z.boss && Z.boss.st === 'rail') lm = Math.max(lm, Z.boss.lock);
      Z.lockMax = lm;
      if (lm > 0.5 && Z.state === 'play') { if (--Z.lockBeep <= 0) { R.snd('lock'); Z.lockBeep = Math.round(lerp(34, 7, (lm - 0.5) / 0.5)); } } else Z.lockBeep = 0;
      if (Z.state === 'play' && Z.intro <= 0) tips();
    } else if (Z.state === 'goal') { goalStep(); updArrows(); Z.en.forEach(updEnemy); }
    else if (Z.state === 'over') { Z.coverK = Math.max(0, Z.coverK - 0.1); if (--Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } }
    if (Z.boss && Z.state !== 'goal') updBoss();
    camUpd(false);
  }
  // ---- 実際の 1 コマ（2026-12-07）: 照準・スコープ・当たった印は毎コマ動かす。遊びの時間（step）は、一瞬止める（hitStop）ときは進めず、スロー（slow）のときは間引く
  var HB = ['switch', 'potion', 'special', 'attack', 'shot'];
  function frame() {
    HB.forEach(function (k) { if (I.hit[k]) Z.hb[k] = true; });
    var live2 = Z.state === 'play' && Z.intro <= 0;
    var A = live2 ? assistPick(Z.aimX, Z.aimY, false) : null; Z.aimTop = A ? A.L[0] || null : null; Z.aimMag = A && A.mag ? [A.x, A.y] : null;
    if (live2) aimInput();
    scopeUpd();
    Z.hm = Z.hm.filter(function (q) { return --q.t > 0; });
    if (Z.justT > 0) Z.justT--; if (Z.camCd > 0) Z.camCd--; if (Z.mk.t > 0 && --Z.mk.t <= 0) Z.mk.n = 0;
    var n = 1;
    if (Z.hitStop > 0) { Z.hitStop--; n = 0; }
    else if (Z.slow) { Z.slowAcc += Z.slow.k; n = Math.floor(Z.slowAcc); Z.slowAcc -= n; if (--Z.slow.t <= 0) { Z.slow = null; Z.slowAcc = 0; } }
    for (var i = 0; i < n; i++) { step(); HB.forEach(function (k) { Z.hb[k] = false; }); }
    if (!n) camUpd(false);      // 止まっているあいだも、揺れは見せる
    hideCursor(live2 && !ptr.touch);
  }
  function padStick() {      // ゲームパッドのスティック（左右のうち、大きく倒しているほう）。倒していなければ null
    var pads = navigator.getGamepads ? navigator.getGamepads() : [], best = null, i, j;
    for (i = 0; i < pads.length; i++) {
      var p = pads[i]; if (!p || !p.axes) continue;
      for (j = 0; j + 1 < Math.min(4, p.axes.length); j += 2) { var x = p.axes[j] || 0, y = p.axes[j + 1] || 0, m = Math.hypot(x, y); if (m > 0.2 && (!best || m > best.m)) best = { x: x, y: y, m: m }; }
    }
    return best;
  }
  function aimInput() {      // マウス・指はそのまま。スティックは倒した分だけ なめらかに。十字キーは押しているほど速く。スコープの中と、敵の上では ゆっくり
    if (R.Gun.debug.auto) return;
    if (ptr.moved) { Z.aimX = ptr.x; Z.aimY = ptr.y; ptr.moved = false; }
    var fine = Z.scope ? 0.42 : 1, sticky = hot(Z.aimTop, false) ? 0.55 : 1, st = padStick();
    if (st) { var k = Math.pow(Math.min(1, (st.m - 0.2) / 0.75), 1.6) * 6.2 * fine * sticky; Z.aimX += st.x / st.m * k; Z.aimY += st.y / st.m * k; Z.aimV = 0; }
    else {
      var mx = (I.down.right ? 1 : 0) - (I.down.left ? 1 : 0), my = (I.down.down ? 1 : 0) - (I.down.up ? 1 : 0), sp = 4.4 * fine * sticky;
      if (mx || my) { Z.aimV = Math.min(1, Z.aimV + 0.1); Z.aimX += mx * sp * (0.35 + 0.65 * Z.aimV); Z.aimY += my * sp * (0.35 + 0.65 * Z.aimV); } else Z.aimV = 0;
    }
    Z.aimX = clamp(Z.aimX, 4, W - 4); Z.aimY = clamp(Z.aimY, 6, H - 6);
  }
  // スコープ: 押しているあいだ（Shift・L・C・パッドの RT / B・「スコープ」ボタン）、またはホイールの上で入って下で戻る。のぞき始めた照準の所を中心に ZOOM_SCOPE 倍。
  //   スコープの中で照準を画面のふちへ寄せると、見る所がそちらへ動く。キルカメラ（Z.cam）も同じ倍率のしくみで寄る
  function scopeUpd() {
    var play = Z.state === 'play' && Z.intro <= 0, dbg = R.Gun.debug;
    if (ptr.wheel) { if (play) Z.scopeTog = ptr.wheel > 0; ptr.wheel = 0; }
    var want = play && !Z.cam && Z.coverK < 0.3 && Z.swT <= 6 && ((!dbg.auto && (I.down.dash || Z.scopeTog)) || !!dbg.scope);
    if (want && !Z.scope) { Z.scope = true; if (Z.zf < 1.02) { Z.zcx = Z.aimX; Z.zcy = Z.aimY; } R.snd('scope_in'); }
    else if (!want && Z.scope) { Z.scope = false; R.snd('scope_out'); }
    var tf = 1, c = Z.cam;
    if (c) { c.t++; tf = c.t < c.T - 14 ? c.f : 1; Z.zcx = c.x; Z.zcy = c.y; if (c.t >= c.T) Z.cam = null; }
    else if (Z.scope) {
      tf = ZOOM_SCOPE;
      var ex = Z.aimX < W * 0.08 ? -1 : Z.aimX > W * 0.92 ? 1 : 0, ey = Z.aimY < H * 0.1 ? -1 : Z.aimY > H * 0.9 ? 1 : 0;      // ふちへ寄せると、見る所が動く
      if (ex) Z.zcx = clamp(Z.zcx + ex * 2.6, -W * 0.25, W * 1.25);
      if (ey) Z.zcy = clamp(Z.zcy + ey * 1.8, -H * 0.3, H * 1.3);
    }
    Z.zf += (tf - Z.zf) * (c ? 0.2 : 0.28); if (Math.abs(tf - Z.zf) < 0.004) Z.zf = tf;
    Z.sk += ((Z.scope ? 1 : 0) - Z.sk) * 0.3; if (Z.sk < 0.01) Z.sk = 0;
  }

  // ================================================================ 絵を描く
  //   下の層（gLo）= 空・遠くの森・地面・木と敵（遠い順）・手前の葉 / 上の層（gHi）= 赤い光・弾・矢・火花・粒・夜明けの色
  var SKY0 = { top: [8, 12, 34], mid: [20, 28, 66], hz: [46, 56, 104] }, SKY1 = { top: [34, 52, 112], mid: [104, 108, 160], hz: [232, 168, 150] };
  var FOGC = [104, 120, 152];
  function dawn() { return clamp((Z.cz - 40) / 680, 0, 1); }
  function zoneK(z, a, b) { return clamp((z - a) / 30, 0, 1) * clamp((b - z) / 30, 0, 1); }
  function fogDist() { var z = Z.cz + 20; return 60 - 30 * zoneK(z, 440, 630) + 38 * zoneK(z, 290, 450); }
  function fogK(rz) { var zk = 1 + (Z.zf - 1) * 0.6; return clamp((rz / zk - 6) / fogDist(), 0, 0.9); }      // スコープ（とキルカメラ）で大きく見ているときは、霧の向こうが はっきり見える
  function artWall() {
    var w = W * 2, h = 96, q = mk(w, h), g = q[1], i, j, o;
    function at(x, f) { for (o = -1; o <= 1; o++) f(x + o * w); }
    g.fillStyle = '#0f1c28'; g.fillRect(0, h - 26, w, 26);
    for (i = 0; i < 80; i++) { var x0 = hash(i * 7 + 3) * w, hh = 26 + hash(i * 11) * 44, cw = 10 + hash(i * 5) * 22; at(x0, function (x) { ell(g, x, h - hh, cw, cw * 0.55, '#0f1c28'); g.fillStyle = '#0f1c28'; g.fillRect(Math.round(x) - 1, Math.round(h - hh), 3, Math.round(hh)); }); }
    for (i = 0; i < 46; i++) {
      var x1 = hash(i * 13 + 1) * w, y1 = h - 46 - hash(i * 3) * 40;
      at(x1, function (x) { g.fillStyle = '#122030'; g.fillRect(Math.round(x), Math.round(y1), 1, Math.round(h - y1)); for (j = 0; j < 7; j++) { var a = -PI + (j + 0.5) / 7 * PI; line(g, x, y1, x + Math.cos(a) * 15, y1 + Math.sin(a) * 5 + 7, '#122030', 2); } });
    }
    return q[0];
  }
  function quad(g, a, b, c, d, col) { if (!a || !b || !c || !d) return; g.fillStyle = col; g.beginPath(); g.moveTo(a.x, a.y); g.lineTo(b.x, b.y); g.lineTo(c.x, c.y); g.lineTo(d.x, d.y); g.closePath(); g.fill(); }
  function drawSpr(g, c, ppm, x, y, z, s, o) {      // 根もと（下のまん中）を (x, y, z) に置く。o.sink = 根もとより下に沈めた分（m。地面より下は描かない）
    var p = proj(x, y, z); if (!p || p.rz > FAR) return null;
    o = o || {}; s = s || 1;
    var sc = p.k / ppm * s, w = c.width * sc, h = c.height * sc, sink = o.sink || 0, vis = h - sink * p.k;
    if (vis <= 0.5) return p;
    var dx = o.dx || 0, X = p.x - w / 2 + dx, Y = p.y + sink * p.k - h; if (X + w < -1 || X > W + 1 || Y > H) return p;
    var srcH = Math.max(1, vis / sc), fk = o.nofog ? 0 : fogK(p.rz) * (o.fogMul === undefined ? 1 : o.fogMul), a = o.alpha === undefined ? 1 : o.alpha;
    var ct = o.top ? Math.min(srcH - 1, o.top * ppm / s) : 0, rot = o.rot || 0;      // o.top = 上を切る（m。頭が飛んだ敵）/ o.rot = 根もとを中心に回す（倒れる）/ o.dx = 横へずらす（ひるむ）
    function put(img) {
      if (o.flip || rot) { g.save(); g.translate(p.x + dx, p.y); if (rot) g.rotate(rot); if (o.flip) g.scale(-1, 1); g.drawImage(img, 0, ct, c.width, srcH - ct, -w / 2, Y - p.y + ct * sc, w, vis - ct * sc); g.restore(); }
      else g.drawImage(img, 0, ct, c.width, srcH - ct, X, Y + ct * sc, w, vis - ct * sc);
    }
    g.globalAlpha = a; put(o.white ? whiteOf(c) : c);
    if (fk > 0.02 && !o.white) { g.globalAlpha = a * fk; put(fogOf(c)); }
    g.globalAlpha = 1;
    return p;
  }
  function shadow(g, x, z, r) { var p = proj(x, 0, z); if (!p || p.rz > 60) return; g.fillStyle = 'rgba(0,0,0,0.28)'; g.beginPath(); g.ellipse(p.x, p.y, Math.max(1, r * p.k), Math.max(0.5, r * p.k * 0.25), 0, 0, PI * 2); g.fill(); }
  function limb(g, a, b, r, col, edge) {      // 太さのある棒（ボスの脚と砲）
    var p = proj(a[0], a[1], a[2]), q = proj(b[0], b[1], b[2]); if (!p || !q) return;
    var dx = q.x - p.x, dy = q.y - p.y, L = Math.hypot(dx, dy) || 1, nx = -dy / L, ny = dx / L, w1 = r * p.k, w2 = r * q.k;
    g.fillStyle = edge; g.beginPath(); g.moveTo(p.x + nx * (w1 + 1), p.y + ny * (w1 + 1)); g.lineTo(q.x + nx * (w2 + 1), q.y + ny * (w2 + 1)); g.lineTo(q.x - nx * (w2 + 1), q.y - ny * (w2 + 1)); g.lineTo(p.x - nx * (w1 + 1), p.y - ny * (w1 + 1)); g.fill();
    g.fillStyle = col; g.beginPath(); g.moveTo(p.x + nx * w1, p.y + ny * w1); g.lineTo(q.x + nx * w2, q.y + ny * w2); g.lineTo(q.x - nx * w2, q.y - ny * w2); g.lineTo(p.x - nx * w1, p.y - ny * w1); g.fill();
  }
  function disc(g, pt, r, col) { var p = proj(pt[0], pt[1], pt[2]); if (!p) return null; g.fillStyle = col; g.beginPath(); g.arc(p.x, p.y, Math.max(0.8, r * p.k), 0, PI * 2); g.fill(); return p; }
  function drawWorld() {
    var g = gLo, h = gHi, t = Z.t + Z.idleT, d = dawn(), hor = Z.hor, i;
    if (!ART.wall) ART.wall = artWall();
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.imageSmoothingEnabled = false;
    h.setTransform(1, 0, 0, 1, 0, 0); h.clearRect(0, 0, W, H); h.globalAlpha = 1;
    // 空と、紅い月（小さく、左の低いところ。大浜海岸と同じ）と、青い月（夜明けに向かって沈んでいく）
    var top = mixc(SKY0.top, SKY1.top, d), mid = mixc(SKY0.mid, SKY1.mid, d), hz = mixc(SKY0.hz, SKY1.hz, d), zf = Z.zf, hz2 = zy(hor);      // zf・zy: スコープで寄っているとき（hz2 = 見えている地平線）
    var gr = g.createLinearGradient(0, Math.min(0, zy(hor - 160)), 0, zy(hor + 8)); gr.addColorStop(0, rgb(top)); gr.addColorStop(0.62, rgb(mid)); gr.addColorStop(1, rgb(hz)); g.fillStyle = gr; g.fillRect(0, 0, W, Math.max(0, zy(hor + 8)));
    var rx = zx(W / 2 + Math.tan(-0.46 - Z.yaw) * FOC), ry = zy(hor - Math.tan(lerp(0.2, 0.05, d)) * FOC);
    if (rx > -20 * zf && rx < W + 20 * zf) { g.globalAlpha = 0.85 - 0.5 * d; g.fillStyle = 'rgba(255,90,120,0.18)'; g.beginPath(); g.arc(rx, ry, 9 * zf, 0, PI * 2); g.fill(); ell(g, rx, ry, Math.round(5 * zf), Math.round(5 * zf), '#ff5a7a'); g.fillStyle = '#ff9ab0'; g.fillRect(Math.round(rx - 3 * zf), Math.round(ry - 2 * zf), Math.round(2 * zf), Math.round(zf)); g.globalAlpha = 1; }
    var mAz = 0.16, mEl = lerp(0.34, 0.1, d), mx = zx(W / 2 + Math.tan(mAz - Z.yaw) * FOC), my = zy(hor - Math.tan(mEl) * FOC), mr = 34 * zf;
    if (mx > -40 * zf && mx < W + 40 * zf) {
      var mg = g.createRadialGradient(mx, my, 2, mx, my, mr); mg.addColorStop(0, 'rgba(160,214,255,0.55)'); mg.addColorStop(1, 'rgba(160,214,255,0)'); g.fillStyle = mg; g.fillRect(mx - mr - 2, my - mr - 2, mr * 2 + 4, mr * 2 + 4);
      ell(g, mx, my, Math.round(9 * zf), Math.round(9 * zf), '#bfe4ff'); ell(g, mx - zf, my - zf, Math.round(7 * zf), Math.round(7 * zf), '#dff2ff'); g.fillStyle = '#9ccaf0'; g.fillRect(Math.round(mx + zf), Math.round(my - 3 * zf), Math.round(3 * zf), Math.round(2 * zf)); g.fillRect(Math.round(mx - 4 * zf), Math.round(my + 2 * zf), Math.round(2 * zf), Math.round(2 * zf));
    }
    // 遠くの森（向きでずれる）と、もや
    var ww = ART.wall.width, off = ((-Z.yaw * FOC * 0.9) % ww + ww) % ww;
    g.globalAlpha = 1;
    if (zf === 1) for (i = -1; i <= 1; i++) g.drawImage(ART.wall, Math.round(off + i * ww - ww / 2), Math.round(hor - 86));
    else for (i = -1; i <= 1; i++) { var wx0 = zx(off + i * ww - ww / 2); if (wx0 > W || wx0 + ww * zf < 0) continue; g.drawImage(ART.wall, Math.round(wx0), Math.round(zy(hor - 86)), Math.round(ww * zf), Math.round(ART.wall.height * zf)); }
    var fc = mixc(FOGC, [196, 186, 200], d);
    // 地面
    var gg = g.createLinearGradient(0, hz2, 0, Math.max(H, zy(H))); gg.addColorStop(0, rgb(mixc(mixc([16, 24, 26], fc, 0.6), [70, 76, 90], d * 0.5))); gg.addColorStop(0.2, rgb(mixc([14, 24, 20], [36, 50, 40], d))); gg.addColorStop(1, rgb(mixc([8, 16, 12], [22, 36, 26], d)));
    if (hz2 < H) { g.fillStyle = gg; g.fillRect(0, Math.max(0, hz2), W, H - Math.max(0, hz2) + 1); }
    // 林道（近くから遠くへ、短い帯を重ねる）と、霧の沢
    var prev = null, road = mixc([66, 54, 44], [116, 98, 78], d), road2 = mixc([56, 46, 38], [100, 84, 66], d), moss = mixc([26, 44, 32], [48, 74, 50], d);
    var bands = [];
    for (i = 0; i < 80; i++) {
      var zz = Z.cz + 0.8 * Math.pow(1.08, i); if (zz - Z.cz > 170) break;
      var cx = pathX(zz), cur = { L: proj(cx - 1.6, 0, zz), R: proj(cx + 1.6, 0, zz), LE: proj(cx - 2.5, 0, zz), RE: proj(cx + 2.5, 0, zz), z: zz };
      if (prev && cur.L && cur.R && prev.L && prev.R) bands.push([prev, cur]);
      prev = cur;
    }
    for (i = bands.length - 1; i >= 0; i--) {
      var A0 = bands[i][0], B0 = bands[i][1], fk = fogK(B0.L.rz), st = Math.floor(B0.z / 1.7) % 2;
      quad(g, A0.LE, A0.L, B0.L, B0.LE, rgb(mixc(moss, fc, fk))); quad(g, A0.R, A0.RE, B0.RE, B0.R, rgb(mixc(moss, fc, fk)));
      quad(g, A0.L, A0.R, B0.R, B0.L, rgb(mixc(st ? road : road2, fc, fk)));
    }
    if (Z.cz > 520 && Z.cz < 610) {      // 沢: 道を横切る小川
      var s0 = Math.max(M.stream[0], Z.cz + 1), s1 = M.stream[1];
      if (s1 > s0) { var a1 = proj(pathX(s0) - 30, 0, s0), b1 = proj(pathX(s0) + 30, 0, s0), c1 = proj(pathX(s1) + 30, 0, s1), d1 = proj(pathX(s1) - 30, 0, s1); quad(g, a1, b1, c1, d1, rgb(mixc([30, 60, 96], fc, fogK(c1 ? c1.rz : 50) * 0.7))); if (a1 && d1) { h.globalAlpha = 0.35 + 0.15 * Math.sin(t * 0.1); h.fillStyle = '#bfe4ff'; for (i = 0; i < 6; i++) { var yy = lerp(d1.y, a1.y, (i + 0.5) / 6); h.fillRect(0, Math.round(yy), W, 1); } h.globalAlpha = 1; } }
    }
    // 木・敵・物（遠い順）
    var L = [];
    M.scen.forEach(function (q) {
      var dz = q.z - Z.cz; if (dz < -4 || dz > FAR + 30) return;
      var rz = (q.x - Z.camX) * Z.sn + dz * Z.cs; if (rz < NEAR || rz > FAR + 20) return;
      L.push({ rz: rz, f: 0, o: q });
      if (q.nest) L.push({ rz: rz - 1.9 * Z.cs, f: 1, o: q });
    });
    Z.en.forEach(function (e) { var ps = epos(e), p = proj(ps[0], ps[1], ps[2]); if (p) L.push({ rz: p.rz, f: 2, o: e }); });
    M.seeds.forEach(function (s, n) { if (Z.seedGot[n]) return; var p = proj(s.x, s.y, s.z); if (p && p.rz < 90) L.push({ rz: p.rz - 0.05, f: 3, o: s }); });
    M.ropes.forEach(function (r) { var p = proj(r.x, r.y, r.z); if (p && p.rz < 120) L.push({ rz: p.rz - 0.1, f: 4, o: r }); });
    if (Z.boss && (Z.boss.rise > 0 || Z.boss.on)) { var bp = proj(Z.boss.x, 0, Z.boss.z); if (bp) L.push({ rz: bp.rz, f: 5, o: Z.boss }); }
    var gp = proj(M.giant.x, 0, M.giant.z); if (gp && gp.rz < 300) L.push({ rz: gp.rz, f: 6, o: M.giant });
    Z.deb.forEach(function (q) { if (q.glow) return; var p = proj(q.x, q.y, q.z); if (p) L.push({ rz: p.rz - 0.02, f: 7, o: q, p: p }); });
    L.sort(function (a, b) { return b.rz - a.rz; });
    // 地面のもや（霧の沢で濃い）。遠くの景色（45 m より奥）にだけかける。手前の敵・木は、もやで白くならない（2026-12-07）
    var mk2 = 0.22 + 0.4 * zoneK(Z.cz + 20, 440, 630) + 0.12 * (1 - d), mistOn = false;
    function mist() {
      mistOn = true; var y0 = zy(hor - 40), y1 = zy(hor + 70); if (y1 < 0 || y0 > H) return;
      var mgr = g.createLinearGradient(0, y0, 0, y1), fcs = fc.map(Math.round).join(',');
      mgr.addColorStop(0, 'rgba(' + fcs + ',0)'); mgr.addColorStop(0.45, 'rgba(' + fcs + ',' + mk2 + ')'); mgr.addColorStop(1, 'rgba(' + fcs + ',0)');
      g.fillStyle = mgr; g.fillRect(0, y0, W, y1 - y0);
    }
    L.forEach(function (it) {
      if (!mistOn && it.rz < 45) mist();
      if (it.f === 0) drawScen(g, it.o); else if (it.f === 1) drawNest(g, it.o); else if (it.f === 2) drawEnemy(g, it.o); else if (it.f === 3) drawSeed(g, it.o); else if (it.f === 4) drawRope(g, it.o); else if (it.f === 5) drawBoss(g, it.o); else if (it.f === 6) drawGiant(g, it.o); else drawDeb(g, it.o, it.p);
    });
    if (!mistOn) mist();
    // 上のふちの葉（向きでずれる。スコープで寄ると、外へ出ていく）
    var cw = ART.canopy.width, co = ((-Z.yaw * FOC * 1.6) % cw + cw) % cw, cy = -4 - Z.lookUp * 60 - Z.coverK * 10;
    if (zf === 1) { g.drawImage(ART.canopy, Math.round(co - cw), Math.round(cy)); g.drawImage(ART.canopy, Math.round(co), Math.round(cy)); }
    else { var ch = ART.canopy.height, cy2 = zy(cy); if (cy2 + ch * zf > 0) [co - cw, co].forEach(function (x0) { var x2 = zx(x0); if (x2 < W && x2 + cw * zf > 0) g.drawImage(ART.canopy, Math.round(x2), Math.round(cy2), Math.round(cw * zf), Math.round(ch * zf)); }); }
    // ---- 上の層
    drawHi(h, t, d, fc);
  }
  function drawScen(g, q) {
    if (q.k === 'barrel' && q.gone) { var bp = proj(q.x, 0, q.z); if (bp) { g.fillStyle = '#1a1410'; g.beginPath(); g.ellipse(bp.x, bp.y, Math.max(1, 0.9 * bp.k), Math.max(0.5, 0.2 * bp.k), 0, 0, PI * 2); g.fill(); } return; }
    var A = sceneArt(q); if (!A) return;
    var flip = q.v % 2 === 1 && q.k !== 'sign' && q.k !== 'shrine' && q.k !== 'crate' && q.k !== 'tent';
    drawSpr(g, A.c, A.ppm, q.x, 0, q.z, q.s, { flip: flip });
  }
  function drawNest(g, q) {      // 狙撃の見張り台（木に組んだ板と、柱）
    var y = q.nest, z = q.z - 1.9, x = q.x, a = proj(x - 1.3, y, z), b = proj(x + 1.3, y, z), c = proj(x + 1.3, y - 0.35, z), dd = proj(x - 1.3, y - 0.35, z), e = proj(x + 1.1, y, z + 1.4), f = proj(x - 1.1, y, z + 1.4);
    if (!a || !b) return;
    var fk = fogK(a.rz), col = function (c0) { return rgb(mixc(c0, FOGC, fk)); };
    [[-1.1, 0], [1.1, 0]].forEach(function (s) { var p0 = proj(x + s[0], 0, z + 0.1), p1 = proj(x + s[0], y, z + 0.1); if (p0 && p1) { g.fillStyle = col([40, 30, 24]); g.fillRect(Math.round(p1.x - Math.max(0.5, 0.08 * p1.k)), Math.round(p1.y), Math.max(1, Math.round(0.16 * p1.k)), Math.round(p0.y - p1.y)); } });
    quad(g, f, e, b, a, col([92, 72, 52])); quad(g, a, b, c, dd, col([60, 44, 32]));
    var p2 = proj(x, y + 0.9, z + 0.1); if (p2 && a) { g.fillStyle = col([30, 34, 44]); for (var i = 0; i < 2; i++) { var pp = proj(x + (i ? 1.2 : -1.2), y, z + 0.05), pq = proj(x + (i ? 1.2 : -1.2), y + 0.9, z + 0.05); if (pp && pq) g.fillRect(Math.round(pp.x), Math.round(pq.y), 1, Math.round(pp.y - pq.y)); } }
  }
  function enemyFrame(e) {
    var A = ART[e.ty === 'cloak' ? 'soldier' : e.ty === 'shield' && !e.sh ? 'soldier' : e.ty];
    if (!A) return null;
    if (A.c) return { c: A.c, ppm: A.ppm };
    var n = 0;
    if (e.ty === 'soldier' || e.ty === 'cloak' || e.ty === 'captain' || (e.ty === 'shield' && !e.sh)) n = e.mf > 0 ? 2 : (e.st === 'aim' || e.st === 'lock' || e.st === 'fire' || e.st === 'up') ? 1 : 0;
    else if (e.ty === 'shield') n = e.peek2 > 0.5 ? 1 : 0;
    else if (e.ty === 'mortar') n = e.mf > 0 ? 1 : 0;
    else if (e.ty === 'drone') n = (Z.t >> 1) % 2;
    else if (e.ty === 'rabbit') n = e.bob > 0.1 ? 1 : 0;
    else if (e.ty === 'bird') n = ((Z.t + e.id * 3) >> 3) % 2;
    return { c: A.f[n % A.f.length], ppm: A.ppm };
  }
  function drawEnemy(g, e) {
    var f = enemyFrame(e); if (!f) return;
    var ps = epos(e), sink = sinkOf(e), o = { sink: sink, flip: (e.critter && e.dir < 0), fogMul: e.ty === 'cloak' ? 1 : 0.35 };      // 敵は霧で薄くしすぎない（2026-12-07）
    if (!e.dead && !e.critter && e.ty !== 'drone' && e.ty !== 'shield' && e.ty !== 'decoy' && e.ty !== 'cloak' && e.peek <= 0.02) return;
    if (e.dead) {      // 倒れる: 白く光って、矢の来た向きと逆へ倒れ、消える。急所なら頭がない
      if (e.deadT > 52) return;
      var u = Math.min(1, e.deadT / 18);
      o.alpha = e.deadT < 30 ? 1 : 1 - (e.deadT - 30) / 22; o.white = e.deadT < 4;
      o.sink = e.dsink === undefined ? sink : e.dsink;
      if (e.ty === 'drone') o.rot = (e.kdir || 1) * e.deadT * 0.25;
      else if (!e.critter) o.rot = (e.kdir || 1) * ease(u) * (e.ty === 'sniper' ? 0.6 : 1.35);
      if (e.noHead) { var dH = EN[e.ty] || EN.soldier; o.top = e.ty === 'sniper' ? 0.3 : Math.min(0.55, dH.h * 0.27); }
    }
    else {
      if (e.flash > 0 && (e.flash >> 1) % 2 === 0) o.white = true;
      if (e.kick > 0) { var pk = proj(ps[0], ps[1], ps[2]); if (pk) o.dx = (e.kdir || 1) * e.kick / 6 * Math.max(1, 0.12 * pk.k); }      // 当たってひるむ
    }
    if (e.ty === 'cloak' && !e.dead) { o.alpha = e.vis < 0.5 ? 0.1 + 0.08 * Math.sin((Z.t + e.id * 9) * 0.3) : e.vis; }
    if (ps[1] < 0.05 && !e.dead && e.ty !== 'cloak') shadow(g, ps[0], ps[2], 0.55);
    if (e.ty === 'drone' || e.ty === 'bird') { var p0 = proj(ps[0], 0, ps[2]); if (p0 && p0.rz < 40) { g.fillStyle = 'rgba(0,0,0,0.2)'; g.beginPath(); g.ellipse(p0.x, p0.y, Math.max(1, 0.4 * p0.k), Math.max(0.5, 0.1 * p0.k), 0, 0, PI * 2); g.fill(); } }
    if (e.ty === 'cloak' && e.vis < 0.5 && !e.dead) {      // 霧の迷彩: ゆらぎだけ見える
      var pp = proj(ps[0], ps[1] + 1, ps[2]); if (pp) { g.globalAlpha = 0.25; g.fillStyle = '#c8d8f0'; for (var i = 0; i < 4; i++) g.fillRect(Math.round(pp.x - 0.4 * pp.k + Math.sin(Z.t * 0.2 + i * 2) * 0.3 * pp.k), Math.round(pp.y - (0.8 - i * 0.4) * pp.k), Math.max(1, Math.round(0.8 * pp.k)), 1); g.globalAlpha = 1; }
    }
    drawSpr(g, f.c, f.ppm, ps[0], ps[1], ps[2], 1, o);
  }
  function drawDeb(g, q, p) {      // 装甲のかけら・飛んだ頭（倒したとき）
    var sz = Math.max(1, q.s * p.k), a = Math.min(1, q.t / 20);
    g.save(); g.globalAlpha = a; g.translate(p.x, p.y); g.rotate(q.r);
    if (q.head) {      // 機兵の頭（兜と赤い目）
      g.fillStyle = '#22263a'; g.fillRect(-sz / 2 - 0.5, -sz * 0.45 - 0.5, sz + 1, sz * 0.9 + 1);
      g.fillStyle = q.c; g.fillRect(-sz / 2, -sz * 0.45, sz, sz * 0.9);
      g.fillStyle = '#120a14'; g.fillRect(-sz / 2, -sz * 0.05, sz, Math.max(1, sz * 0.2));
      g.fillStyle = '#ff3a4a'; g.fillRect(-sz * 0.35, -sz * 0.02, sz * 0.7, Math.max(1, sz * 0.1));
    } else { g.fillStyle = q.c; g.fillRect(-sz / 2, -sz * 0.3, sz, Math.max(1, sz * 0.6)); }
    g.restore(); g.globalAlpha = 1;
  }
  function drawSeed(g, s) { var p = proj(s.x, s.y, s.z); if (!p) return; var r = Math.max(1, 0.16 * p.k); g.fillStyle = '#2a5a8a'; g.beginPath(); g.arc(p.x, p.y, r + 0.8, 0, PI * 2); g.fill(); g.fillStyle = '#bfe4ff'; g.beginPath(); g.arc(p.x, p.y, r, 0, PI * 2); g.fill(); g.fillStyle = '#ffffff'; g.fillRect(Math.round(p.x - r * 0.4), Math.round(p.y - r * 0.5), 1, 1); }
  function drawRope(g, r) {
    var a = proj(r.x - 3.4, r.y + 0.3, r.z + 0.8), b = proj(r.x + 3.4, r.y + 0.3, r.z + 1.2), m = proj(r.x, r.y, r.z), fk = a ? fogK(a.rz) : 0;
    if (a && b && m && !r.cut) { g.strokeStyle = rgb(mixc([150, 124, 90], FOGC, fk)); g.lineWidth = Math.max(1, 0.06 * m.k); g.beginPath(); g.moveTo(a.x, a.y); g.quadraticCurveTo(m.x, m.y + 0.3 * m.k, b.x, b.y); g.stroke();
      [-1.2, 1.2].forEach(function (s) { var p0 = proj(r.x + s, r.y - 0.05, r.z), p1 = proj(r.x + s, r.ly + 0.2, r.z); if (p0 && p1) { g.beginPath(); g.moveTo(p0.x, p0.y); g.lineTo(p1.x, p1.y); g.stroke(); } }); }
    drawSpr(g, ART.log[0].c, ART.log[0].ppm, r.x, r.ly - 0.3, r.z, 1, {});
  }
  function drawGiant(g, q) {
    var A = ART.giant, glowA = 0.5 + 0.3 * Math.sin((Z.t + Z.idleT) * 0.03), calm = Z.ev.tree || 0;
    var p = drawSpr(g, A.c, A.ppm, q.x, 0, q.z, 1.6, { fogMul: 0.45 });
    if (!p) return;
    Z.giantP = p;
    gHi.globalAlpha = 1; drawSpr(gHi, A.glow, A.ppm, q.x, 0, q.z, 1.6, { nofog: true, alpha: lerp(glowA, 0.85, calm) * (1 - fogK(p.rz) * 0.4) });
    // 帝国の探知機（木の幹に打ちつけた箱と、赤い光）。会話の ev: 'tree' で落ちる
    for (var i = 0; i < 5; i++) {
      var sx = q.x + (i - 2) * 2.6, sy = 4 + (i % 3) * 3.2 - calm * calm * 40 * (0.6 + i * 0.1), s2 = proj(sx, Math.max(0.2, sy), q.z - 3.5);
      if (!s2 || sy < -0.5) continue;
      g.fillStyle = '#2a2e3a'; g.fillRect(Math.round(s2.x - 0.5 * s2.k), Math.round(s2.y - 0.5 * s2.k), Math.max(2, Math.round(1.0 * s2.k)), Math.max(2, Math.round(0.8 * s2.k)));
      if (calm < 0.3) { gHi.fillStyle = (Z.t >> 4) % 2 ? '#ff3a4a' : '#ff9aa6'; gHi.fillRect(Math.round(s2.x), Math.round(s2.y - 0.3 * s2.k), 2, 2); }
    }
  }
  function drawBoss(g, b) {
    var G2 = bossGeo(b), fl = b.flash > 0 && (b.flash >> 1) % 2 === 0, dead = b.dead && b.deadT > 60;
    var metal = fl ? '#ffffff' : dead ? '#2a2c36' : '#5a6078', dark = '#1a1c28', lite = fl ? '#ffffff' : '#9aa4c0';
    var gpt = proj(b.x, 0, b.z - 4); g.save(); if (gpt) { g.beginPath(); g.rect(0, 0, W, gpt.y + 2); g.clip(); }
    G2.legs.forEach(function (lg, j) { if (j < 2) { limb(g, lg.hip, lg.knee, 0.5, metal, dark); limb(g, lg.knee, lg.foot, 0.38, metal, dark); } });
    // 胴（前の面と上の面）
    var x = b.x, z = b.z, hy = G2.hy, f0 = proj(x - 3.2, hy - 1.15, z - 1.3), f1 = proj(x + 3.2, hy - 1.15, z - 1.3), f2 = proj(x + 3.0, hy + 1.35, z - 1.3), f3 = proj(x - 3.0, hy + 1.35, z - 1.3), t2 = proj(x + 2.6, hy + 1.35, z + 1.4), t3 = proj(x - 2.6, hy + 1.35, z + 1.4);
    quad(g, f3, f2, t2, t3, lite); quad(g, f0, f1, f2, f3, metal);
    if (f0 && f2) {
      var cx = (f0.x + f1.x) / 2, k = f0.k;
      if (b.armor) { g.fillStyle = fl ? '#ffffff' : '#8a1e2e'; g.fillRect(Math.round(f0.x + 2), Math.round(f0.y - 1.4 * k), Math.round(f1.x - f0.x - 4), Math.max(1, Math.round(0.22 * k))); g.fillStyle = fl ? '#ffffff' : '#c8283a'; g.beginPath(); g.moveTo(cx, f0.y - 2.1 * k); g.lineTo(cx + 0.35 * k, f0.y - 1.7 * k); g.lineTo(cx, f0.y - 1.3 * k); g.lineTo(cx - 0.35 * k, f0.y - 1.7 * k); g.fill();
        g.fillStyle = dark; for (var v = 0; v < 4; v++) g.fillRect(Math.round(f0.x + (1.0 + v * 0.35) * k), Math.round(f0.y - 0.7 * k), Math.max(1, Math.round(0.12 * k)), Math.max(1, Math.round(0.4 * k))); }
      else { g.fillStyle = '#2a2030'; g.fillRect(Math.round(f0.x + 0.4 * k), Math.round(f2.y + 0.3 * k), Math.round(f1.x - f0.x - 0.8 * k), Math.round(f0.y - f2.y - 0.6 * k)); g.strokeStyle = '#6a4a3a'; g.lineWidth = 1; for (var w2 = 0; w2 < 5; w2++) { g.beginPath(); g.moveTo(f0.x + (0.6 + w2 * 1.2) * k, f2.y + 0.4 * k); g.lineTo(f0.x + (1.0 + w2 * 1.2) * k, f0.y - 0.4 * k); g.stroke(); } }
    }
    // 砲（こちらへのびる長い筒）
    limb(g, G2.gunB, G2.muz, 0.36, fl ? '#ffffff' : '#3a3e52', dark);
    var mz = disc(g, G2.muz, 0.48, '#14161e'); if (mz) disc(g, G2.muz, 0.3, b.st === 'rail' ? '#ff6a7a' : '#2a0a10');
    // 目
    var eo = b.st === 'rail' || b.ph > 1 || b.dead === false && b.stun <= 0 && b.ph === 1 && b.st !== 'idle';
    var ep = disc(g, G2.eye, 0.62, dark); if (ep) { disc(g, G2.eye, 0.48, b.dead ? '#3a1a20' : b.st === 'rail' ? '#ff3a4a' : b.stun > 0 ? '#6a2a3a' : '#a8202e'); if (!b.dead && b.st !== 'rail') { g.fillStyle = '#3a3e52'; g.fillRect(Math.round(ep.x - 0.5 * ep.k), Math.round(ep.y - 0.5 * ep.k), Math.round(ep.k), Math.max(1, Math.round(0.32 * ep.k))); } }
    // 胸の芯（3 段目）
    if (b.ph === 3 && !dead) { disc(g, G2.core, 0.9, '#2a0a10'); disc(g, G2.core, 0.7 + 0.08 * Math.sin(b.t * 0.2), fl ? '#ffffff' : '#ff3a4a'); disc(g, G2.core, 0.35, '#8fd0ff'); }
    // 手前の脚と、関節
    G2.legs.forEach(function (lg, j) { if (j >= 2) { limb(g, lg.hip, lg.knee, 0.5, metal, dark); limb(g, lg.knee, lg.foot, 0.38, metal, dark); } });
    G2.legs.forEach(function (lg, j) { var on = b.ph === 2 && b.joints[j] > 0; disc(g, lg.knee, 0.55, dark); disc(g, lg.knee, 0.4, on ? ((b.t >> 3) % 2 ? '#ffb040' : '#ff8a20') : b.joints[j] <= 0 ? '#2a1a14' : '#3a3e52'); });
    // はがれた装甲
    b.plates.forEach(function (q) { var p = proj(q.x, q.y, q.z); if (p) { g.fillStyle = '#7a84a0'; g.fillRect(Math.round(p.x - 0.5 * p.k), Math.round(p.y - 0.3 * p.k), Math.max(1, Math.round(1.0 * p.k * Math.abs(Math.cos(q.r)))), Math.max(1, Math.round(0.6 * p.k))); } });
    g.restore();
    if (b.rise < 1 && gpt) { var mg = g.createLinearGradient(0, gpt.y - 50, 0, gpt.y + 10); mg.addColorStop(0, 'rgba(140,150,190,0)'); mg.addColorStop(1, 'rgba(140,150,190,0.85)'); g.fillStyle = mg; g.fillRect(0, gpt.y - 50, W, 60); }
  }
  function drawHi(h, t, d, fc) {
    var i;
    // 夜の暗さ・夜明けの色（先に塗る。このあとに描く光・弾・矢・火花・機兵の目は、暗くしない。2026-12-07）
    h.fillStyle = 'rgba(4,8,32,' + (0.3 * (1 - d)) + ')'; h.fillRect(0, 0, W, H);
    if (d > 0.3) { h.fillStyle = 'rgba(255,170,130,' + (0.08 * (d - 0.3)) + ')'; h.fillRect(0, 0, W, H); }
    // 光の筋（夜明け）
    if (d > 0.15) { h.globalAlpha = 0.05 + 0.08 * d; h.fillStyle = '#fff0d8'; for (i = 0; i < 3; i++) { var bx = ((i * 170 + 60 - Z.yaw * FOC * 0.7) % (W + 200) + W + 200) % (W + 200) - 100; h.beginPath(); h.moveTo(bx, -10); h.lineTo(bx + 30, -10); h.lineTo(bx + 120, H); h.lineTo(bx + 60, H); h.fill(); } h.globalAlpha = 1; }
    // 月の光の粒（ほたるのように）
    for (i = 0; i < 34; i++) {
      var mx = ((hash(i * 17) * W * 1.6 - Z.yaw * FOC * 0.5 + Math.sin(t * 0.008 + i) * 20) % (W * 1.6) + W * 1.6) % (W * 1.6) - W * 0.3, my = H * 0.15 + hash(i * 31 + 5) * H * 0.75 + Math.sin(t * 0.013 + i * 2) * 10;
      h.globalAlpha = 0.25 + 0.35 * Math.max(0, Math.sin(t * 0.04 + i * 1.7)); h.fillStyle = i % 3 ? '#8fd0ff' : '#dff2ff'; h.fillRect(Math.round(mx), Math.round(my), 1, 1);
    }
    h.globalAlpha = 1;
    // 古い木の青い筋（会話のはじめ）
    if (Z.ev.glowtree && M.oldTree) { var ot = M.oldTree, a = 0.5 + 0.3 * Math.sin(t * 0.06); for (i = 0; i < 6; i++) { var p0 = proj(ot.x - 0.5 + i * 0.2, 0.2, ot.z - 0.6), p1 = proj(ot.x - 0.5 + i * 0.2 + Math.sin(i) * 0.2, 6, ot.z - 0.6); if (p0 && p1) { h.globalAlpha = a; h.strokeStyle = '#8fd0ff'; h.lineWidth = 1; h.beginPath(); h.moveTo(p0.x, p0.y); h.quadraticCurveTo(p0.x + Math.sin(t * 0.02 + i) * 4, (p0.y + p1.y) / 2, p1.x, p1.y); h.stroke(); } } h.globalAlpha = 1; }
    // 種の光・照明の光
    M.seeds.forEach(function (s, n) { if (Z.seedGot[n]) return; var p = proj(s.x, s.y, s.z); if (!p || p.rz > 90) return; var r = Math.max(4, 0.7 * p.k) * (1 + 0.15 * Math.sin(t * 0.1 + n)); var gl = h.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gl.addColorStop(0, 'rgba(190,228,255,0.7)'); gl.addColorStop(1, 'rgba(143,208,255,0)'); h.fillStyle = gl; h.fillRect(p.x - r, p.y - r, r * 2, r * 2); });
    M.scen.forEach(function (q) { if (q.k !== 'lamp') return; var p = proj(q.x, 2.8, q.z); if (!p || p.rz > 80) return; var r = Math.max(4, 1.6 * p.k); var gl = h.createRadialGradient(p.x, p.y, 0, p.x, p.y, r); gl.addColorStop(0, 'rgba(255,236,180,0.5)'); gl.addColorStop(1, 'rgba(255,236,180,0)'); h.fillStyle = gl; h.fillRect(p.x - r, p.y - r, r * 2, r * 2); });
    // 敵の銃口の光・構えの合図
    Z.en.forEach(function (e) {
      if (e.dead || e.gone || e.critter) return;
      // 機兵の赤い目（霧と夜でも見える。構えているあいだは強く光る。2026-12-07）
      var eh = EYE_H[e.ty]; if (e.ty === 'shield') eh = e.peek2 > 0.5 ? 2.0 : 1.75;
      if (eh && (e.ty === 'drone' || e.ty === 'shield' || (e.ty === 'cloak' ? e.vis > 0.6 : e.peek >= 0.9))) {
        var ps0 = epos(e), ep0 = proj(ps0[0], ps0[1] + eh - sinkOf(e), ps0[2]);
        if (ep0) { var aimG = e.st === 'aim' || e.st === 'lock' || e.st === 'peek', er = Math.max(2.2, (aimG ? 0.42 : 0.28) * ep0.k) * (aimG ? 1 + 0.25 * Math.sin(Z.t * 0.5) : 1);
          var eg = h.createRadialGradient(ep0.x, ep0.y, 0, ep0.x, ep0.y, er); eg.addColorStop(0, aimG ? 'rgba(255,90,100,0.95)' : 'rgba(255,60,80,0.7)'); eg.addColorStop(1, 'rgba(255,40,60,0)'); h.fillStyle = eg; h.fillRect(ep0.x - er, ep0.y - er, er * 2, er * 2);
          h.fillStyle = '#ffd0d4'; h.fillRect(Math.round(ep0.x), Math.round(ep0.y), 1, 1); }
      }
      var m = muzzle(e), p = proj(m[0], m[1], m[2]); if (!p) return;
      if (e.mf > 0) { var r = Math.max(3, 0.5 * p.k); h.fillStyle = 'rgba(255,230,150,0.9)'; h.beginPath(); h.arc(p.x, p.y, r, 0, PI * 2); h.fill(); }
      if ((e.st === 'aim' || (e.ty === 'shield' && e.st === 'peek')) && (Z.t >> 2) % 2 && (e.ty !== 'cloak' || e.vis > 0.4)) { h.fillStyle = '#ff3a4a'; h.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 3, 3); }
      if (e.ty === 'shield' && e.st === 'bashW') { var ps = epos(e), pq = proj(ps[0], 2.6, ps[2]); if (pq && (Z.t >> 2) % 2) { h.fillStyle = '#ffe04a'; h.fillRect(Math.round(pq.x) - 1, Math.round(pq.y) - 6, 3, 6); h.fillRect(Math.round(pq.x) - 1, Math.round(pq.y) + 2, 3, 2); } }
      // 狙撃の赤い光
      if ((e.ty === 'sniper' || e.ty === 'captain') && e.lock > 0) {
        var le = laserEnd(e);
        h.globalAlpha = 0.25 + 0.55 * e.lock; h.strokeStyle = '#ff2a3a'; h.lineWidth = 1; h.beginPath(); h.moveTo(p.x, p.y); h.lineTo(le[0], le[1]); h.stroke();
        h.globalAlpha = 1; h.fillStyle = '#ff6a7a'; h.beginPath(); h.arc(le[0], le[1], 1.5 + e.lock * 1.5, 0, PI * 2); h.fill();
        h.fillStyle = '#ffffff'; h.fillRect(Math.round(p.x) - 2, Math.round(p.y), 5, 1); h.fillRect(Math.round(p.x), Math.round(p.y) - 2, 1, 5);
      }
      if (e.ty === 'decoy' && (Z.t >> 3) % 3 === 0) { var dq = proj(e.x, e.y0 + 0.9, e.z); if (dq) { h.fillStyle = '#ffffff'; h.fillRect(Math.round(dq.x) - 1, Math.round(dq.y), 3, 1); } }
    });
    // ボスの砲のため・横なぎの光
    var b = Z.boss;
    if (b && b.on && !b.dead) {
      var G2 = bossGeo(b), mp = proj(G2.muz[0], G2.muz[1], G2.muz[2]), ep = proj(G2.eye[0], G2.eye[1], G2.eye[2]);
      if (b.st === 'rail' && mp) {
        var r2 = Math.max(4, (0.6 + b.lock * 1.4) * mp.k), gl2 = h.createRadialGradient(mp.x, mp.y, 0, mp.x, mp.y, r2); gl2.addColorStop(0, 'rgba(255,200,210,0.9)'); gl2.addColorStop(1, 'rgba(255,40,60,0)'); h.fillStyle = gl2; h.fillRect(mp.x - r2, mp.y - r2, r2 * 2, r2 * 2);
        var le2 = laserEnd({ lock: b.lock, sw: b.seed }); h.globalAlpha = 0.3 + 0.6 * b.lock; h.strokeStyle = '#ff2a3a'; h.lineWidth = 1 + b.lock * 2; h.beginPath(); h.moveTo(mp.x, mp.y); h.lineTo(le2[0], le2[1]); h.stroke(); h.globalAlpha = 1;
        if (ep) { var r3 = Math.max(3, 1.2 * ep.k); var gl3 = h.createRadialGradient(ep.x, ep.y, 0, ep.x, ep.y, r3); gl3.addColorStop(0, 'rgba(255,120,130,0.9)'); gl3.addColorStop(1, 'rgba(255,40,60,0)'); h.fillStyle = gl3; h.fillRect(ep.x - r3, ep.y - r3, r3 * 2, r3 * 2); }
      }
      if (b.ph === 3) { var cp = proj(G2.core[0], G2.core[1], G2.core[2]); if (cp) { var r4 = Math.max(4, 1.6 * cp.k); var gl4 = h.createRadialGradient(cp.x, cp.y, 0, cp.x, cp.y, r4); gl4.addColorStop(0, 'rgba(255,90,110,0.6)'); gl4.addColorStop(1, 'rgba(255,40,60,0)'); h.fillStyle = gl4; h.fillRect(cp.x - r4, cp.y - r4, r4 * 2, r4 * 2); } }
      if (b.ph === 2) G2.legs.forEach(function (lg, j) { if (b.joints[j] <= 0) return; var kp = proj(lg.knee[0], lg.knee[1], lg.knee[2]); if (!kp) return; var r5 = Math.max(3, 0.9 * kp.k); var gl5 = h.createRadialGradient(kp.x, kp.y, 0, kp.x, kp.y, r5); gl5.addColorStop(0, 'rgba(255,190,90,0.6)'); gl5.addColorStop(1, 'rgba(255,160,40,0)'); h.fillStyle = gl5; h.fillRect(kp.x - r5, kp.y - r5, r5 * 2, r5 * 2); });
      if (b.st === 'sweep' && b.sw && ep) {
        var w = b.sw;
        if (w.t < 50) { if ((w.t >> 2) % 2) { h.globalAlpha = 0.6; h.fillStyle = '#ff3a4a'; for (i = 0; i < W; i += 10) h.fillRect(i, Math.round(w.y), 6, 1); h.globalAlpha = 1; } }
        else if (w.t < 92) { var sx = sweepX(w); h.globalAlpha = 0.85; h.strokeStyle = '#ff6a7a'; h.lineWidth = 5; h.beginPath(); h.moveTo(ep.x, ep.y); h.lineTo(sx, w.y); h.lineTo(sx + (sx - ep.x) * 2, w.y + (w.y - ep.y) * 2); h.stroke(); h.strokeStyle = '#ffffff'; h.lineWidth = 2; h.stroke(); h.globalAlpha = 1; }
      }
    }
    // 撃たれた（狙撃・砲）の光の筋
    if (Z.tracer) { h.globalAlpha = Z.tracer.t / (Z.tracer.big ? 12 : 8); h.strokeStyle = '#fff0f0'; h.lineWidth = Z.tracer.big ? 6 : 2; h.beginPath(); h.moveTo(Z.tracer.x, Z.tracer.y); h.lineTo(W / 2 + 20, H + 20); h.stroke(); h.strokeStyle = '#ff4a5e'; h.lineWidth = Z.tracer.big ? 3 : 1; h.stroke(); h.globalAlpha = 1; }
    // 飛んでくる弾
    Z.prj.forEach(function (q) {
      var a = prjPos(q), p = proj(a[0], a[1], a[2]); if (!p) return;
      var r = Math.max(1.4, (q.kind === 'gren' ? 0.22 : q.kind === 'mis' ? 0.2 : 0.13) * p.k);
      if (q.kind === 'mis') { var q2 = { kind: 'mis', x0: q.x0, y0: q.y0, z0: q.z0, t: Math.max(0, q.t - 4), T: q.T, ox: q.ox, oy: q.oy, sw: q.sw }, a2 = prjPos(q2), p2 = proj(a2[0], a2[1], a2[2]); if (p2) { h.strokeStyle = 'rgba(255,200,140,0.7)'; h.lineWidth = Math.max(1, r * 0.8); h.beginPath(); h.moveTo(p2.x, p2.y); h.lineTo(p.x, p.y); h.stroke(); } }
      var gl = h.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 3); gl.addColorStop(0, q.kind === 'gren' ? 'rgba(255,200,120,0.6)' : 'rgba(255,90,90,0.7)'); gl.addColorStop(1, 'rgba(255,60,60,0)'); h.fillStyle = gl; h.fillRect(p.x - r * 3, p.y - r * 3, r * 6, r * 6);
      h.fillStyle = q.kind === 'gren' ? '#3a3020' : q.kind === 'mis' ? '#c8d0e0' : '#ffe0e0'; h.beginPath(); h.arc(p.x, p.y, r, 0, PI * 2); h.fill();
      if (q.kind === 'gren' && (Z.t >> 1) % 2) { h.fillStyle = '#ffe04a'; h.fillRect(Math.round(p.x), Math.round(p.y - r - 1), 1, 1); }
    });
    // 矢（光の矢）
    Z.arw.forEach(function (a) {
      var u = a.t / a.T, u0 = Math.max(0, u - 0.35), x1 = lerp(a.x0, a.x, u), y1 = lerp(a.y0, a.y, u) - Math.sin(u * PI) * 6, x0 = lerp(a.x0, a.x, u0), y0 = lerp(a.y0, a.y, u0) - Math.sin(u0 * PI) * 6;
      var c = a.who === 'kurenai' ? '#ff6ac0' : '#37e6ff';
      h.strokeStyle = c; h.lineWidth = a.full ? 4 : a.who === 'kurenai' ? 2.5 : 1.6; h.globalAlpha = 0.85; h.beginPath(); h.moveTo(x0, y0); h.lineTo(x1, y1); h.stroke();
      h.strokeStyle = '#ffffff'; h.lineWidth = a.full ? 1.6 : 0.8; h.stroke(); h.globalAlpha = 1;
      if (a.full) { h.fillStyle = '#dff2ff'; h.fillRect(Math.round(x0 + (x1 - x0) * Math.random()), Math.round(y0 + (y1 - y0) * Math.random()), 1, 1); }
    });
    // 刺さった矢（世界の座標。手前へ少し出た光の軸）
    Z.stuck.forEach(function (q) { var p = proj(q.x, q.y, q.z); if (!p) return; var ln = Math.max(2.5, 0.32 * p.k); h.globalAlpha = Math.min(1, q.t / 30); h.strokeStyle = q.who === 'kurenai' ? '#ff9ad0' : '#7af3ff'; h.lineWidth = Math.max(1, 0.03 * p.k); h.beginPath(); h.moveTo(p.x, p.y); h.lineTo(p.x + ln * 0.7, p.y + ln * 0.7); h.stroke(); h.fillStyle = '#ffffff'; h.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); h.globalAlpha = 1; });
    // 当たった所の光の輪・矢雨の光の柱・倒したときの赤い火花（2026-12-07）
    Z.rings.forEach(function (q) { var u = q.t / q.T; h.globalAlpha = 1 - u; h.strokeStyle = q.c; h.lineWidth = Math.max(1, 2.5 * (1 - u)); h.beginPath(); h.arc(q.x, q.y, 2 + q.r * ease(u), 0, PI * 2); h.stroke(); }); h.globalAlpha = 1;
    Z.pillars.forEach(function (q) { var u = q.t / q.T, w2 = 7 * (1 - u) + 1; h.globalAlpha = 0.9 * (1 - u); var pg = h.createLinearGradient(0, 0, 0, q.y); pg.addColorStop(0, 'rgba(191,228,255,0)'); pg.addColorStop(1, 'rgba(223,242,255,0.95)'); h.fillStyle = pg; h.fillRect(q.x - w2 / 2, 0, w2, q.y); h.fillStyle = '#ffffff'; h.fillRect(q.x - 0.5, 0, 1, q.y); h.globalAlpha = 1; });
    Z.deb.forEach(function (q) { if (!q.glow) return; var p = proj(q.x, q.y, q.z); if (!p) return; h.globalAlpha = Math.min(1, q.t / 15); h.fillStyle = (q.t >> 1) % 2 ? '#ff4a5e' : '#ffd0a0'; h.fillRect(Math.round(p.x), Math.round(p.y), 1, 1); }); h.globalAlpha = 1;
    // 爆発・火花・矢雨
    Z.booms.forEach(function (q) { var u = q.t / 26, r = q.r * (0.4 + u * 0.8); h.globalAlpha = 1 - u; var gl = h.createRadialGradient(q.x, q.y, 0, q.x, q.y, r); gl.addColorStop(0, '#ffffff'); gl.addColorStop(0.35, '#ffd060'); gl.addColorStop(0.7, 'rgba(255,90,40,0.8)'); gl.addColorStop(1, 'rgba(80,30,30,0)'); h.fillStyle = gl; h.fillRect(q.x - r, q.y - r, r * 2, r * 2); h.globalAlpha = 1; });
    Z.fx.forEach(function (f) { h.globalAlpha = Math.min(1, f.t / 10); h.fillStyle = f.c; h.fillRect(Math.round(f.x), Math.round(f.y), 1, 1); }); h.globalAlpha = 1;
    Z.drops.forEach(function (q) { h.strokeStyle = 'rgba(191,228,255,0.9)'; h.lineWidth = 1; h.beginPath(); h.moveTo(q.x, q.y - 12); h.lineTo(q.x, q.y); h.stroke(); h.fillStyle = '#ffffff'; h.fillRect(Math.round(q.x), Math.round(q.y), 1, 2); });
    (Z.motes || []).forEach(function (m) { var u = ease(clamp(m.t / m.T, 0, 1)); h.globalAlpha = Math.sin(u * PI) * 0.9; h.fillStyle = m.c; h.fillRect(Math.round(lerp(m.x, m.tx, u) + Math.sin(m.t * 0.2 + m.s) * 3), Math.round(lerp(m.y, m.ty, u) + Math.cos(m.t * 0.17 + m.s) * 3), 1, 1); }); h.globalAlpha = 1;
    // 矢雨の青・撃たれた白
    if (Z.flashB > 0) { h.fillStyle = 'rgba(160,214,255,' + (0.35 * Z.flashB) + ')'; h.fillRect(0, 0, W, H); }
    if (Z.laserHit > 0) { h.fillStyle = 'rgba(255,255,255,' + (Z.laserHit / 24) + ')'; h.fillRect(0, 0, W, H); }
  }
  // ---- 細かい層: 弓（一人称）・隠れたときの手前の物・会話の場面の 3 人
  function drawBow(F) {
    var who = G.pl.who, cv = ease(Z.coverK), sw = Z.swT > 0 ? Math.sin(Z.swT / 20 * PI) : 0, un = Z.ev.unbow || 0;
    if (Z.state === 'ready' || Z.trioA > 0.5 || un >= 1) return;
    var drop = cv * 130 + sw * 110 + (Z.state === 'over' || Z.state === 'lost' ? 160 : 0) + (Z.hurtT > 0 ? Z.hurtT * 0.8 : 0) + Z.trioA * 200 + Z.sk * 150;      // スコープをのぞくと、弓は下へ
    var gx = W * 0.66 + (Z.aimX - W / 2) * 0.2, gy = H + 30 + drop + (Z.aimY - H / 2) * 0.1 + Z.recoil * 1.2;
    var tilt = Math.atan2(Z.aimX - gx, gy - Z.aimY) * 0.35;
    var pull = who === 'kurenai' ? (Z.chg >= 0 ? Math.min(1, Z.chg / WEP.kurenai.chargeT) : 0) : (Z.cd > 3 ? 0.1 : 0.45), full = who === 'kurenai' && Z.chg >= WEP.kurenai.chargeT;
    var bd = segDist(Z.aimX, Z.aimY, { x: gx, y: gy }, { x: gx + Math.sin(tilt) * 126, y: gy - Math.cos(tilt) * 126 }), fa = bd < 46 ? lerp(0.38, 1, bd / 46) : 1;      // 照準が弓に近いと、弓を薄く
    F.save(); F.globalAlpha = (1 - un) * fa; F.translate(gx, gy); F.rotate(tilt);
    var red = who === 'kurenai', top = [-8, -126], bot = [-8, 126], mid = [red ? 16 : 11, 0];
    // 弦（月の光）
    var nk = [-14 - pull * 18, 8 + pull * 10];
    F.strokeStyle = 'rgba(160,214,255,0.9)'; F.lineWidth = full ? 2 : 1.2; F.beginPath(); F.moveTo(top[0], top[1]); F.lineTo(nk[0], nk[1]); F.lineTo(bot[0], bot[1]); F.stroke();
    F.strokeStyle = 'rgba(255,255,255,0.7)'; F.lineWidth = 0.5; F.stroke();
    // 弓の腕（紅 = 大鎌の刃の形 / 蒼 = 刀のように細くまっすぐ）
    function arm(s) {
      var tx = top[0], ty = top[1] * s, cx = mid[0] + 18, cy = ty * 0.5;
      if (red) {
        F.fillStyle = '#3a0c24'; F.beginPath(); F.moveTo(-3, 0); F.quadraticCurveTo(cx + 6, cy, tx - 2, ty); F.quadraticCurveTo(cx - 8, cy, -10, 0); F.fill();
        F.fillStyle = '#8a1a4a'; F.beginPath(); F.moveTo(-2, 0); F.quadraticCurveTo(cx + 3, cy, tx - 1, ty); F.quadraticCurveTo(cx - 4, cy, -7, 0); F.fill();
        F.strokeStyle = '#ff9ad0'; F.lineWidth = 1.2; F.beginPath(); F.moveTo(-1, 0); F.quadraticCurveTo(cx + 5, cy, tx, ty); F.stroke();
        F.fillStyle = '#ff4fb0'; F.beginPath(); F.moveTo(tx, ty); F.quadraticCurveTo(tx - 14, ty - 6 * s, tx - 22, ty + 6 * s); F.quadraticCurveTo(tx - 10, ty + 2 * s, tx, ty + 10 * s); F.fill();      // 先の鉤（大鎌の刃先）
        F.strokeStyle = '#8fd0ff'; F.lineWidth = 0.8; F.beginPath(); F.moveTo(2, 0); F.quadraticCurveTo(cx - 2, cy, tx - 2, ty + 4 * s); F.stroke();      // 月の光の筋
      } else {
        F.fillStyle = '#0c1450'; F.beginPath(); F.moveTo(-1, 0); F.quadraticCurveTo(cx, cy, tx, ty); F.quadraticCurveTo(cx - 5, cy, -5, 0); F.fill();
        F.strokeStyle = '#37e6ff'; F.lineWidth = 1.4; F.beginPath(); F.moveTo(0, 0); F.quadraticCurveTo(cx, cy, tx, ty); F.stroke();
        F.strokeStyle = '#dff2ff'; F.lineWidth = 0.6; F.beginPath(); F.moveTo(1, -2 * s); F.quadraticCurveTo(cx + 1, cy, tx + 1, ty); F.stroke();
        F.fillStyle = '#dff2ff'; F.beginPath(); F.arc(tx, ty, 2, 0, PI * 2); F.fill();
      }
    }
    arm(1); arm(-1);
    // にぎり（蒼は刀のつば）と、手
    if (!red) { F.fillStyle = '#c8b060'; F.beginPath(); F.ellipse(-2, -16, 9, 3, 0, 0, PI * 2); F.fill(); F.fillStyle = '#1a1e3a'; F.fillRect(-6, -16, 8, 30); }
    else { F.fillStyle = '#2a0a1a'; F.fillRect(-8, -14, 11, 30); F.fillStyle = '#ff4fb0'; F.fillRect(-8, -14, 11, 3); }
    F.fillStyle = '#2a2236'; F.beginPath(); F.ellipse(-3, 4, 9, 13, 0.2, 0, PI * 2); F.fill(); F.fillStyle = '#4a3a56'; for (var i = 0; i < 4; i++) F.fillRect(-11, -6 + i * 5, 10, 3);
    // 矢（ためるほど明るく）
    if (Z.ammo[who] > 0 && Z.cd < (red ? 10 : 4) && Z.coverK < 0.5) {
      var ax = Z.aimX - gx, ay = Z.aimY - gy, ca = Math.cos(-tilt), sa = Math.sin(-tilt), lx = ax * ca - ay * sa, ly = ax * sa + ay * ca, L = Math.hypot(lx - nk[0], ly - nk[1]) || 1, ux = (lx - nk[0]) / L, uy = (ly - nk[1]) / L, len = 76 + pull * 6;
      var c = red ? '#ff6ac0' : '#37e6ff';
      if (full) { var gl = F.createRadialGradient(nk[0] + ux * len, nk[1] + uy * len, 0, nk[0] + ux * len, nk[1] + uy * len, 14); gl.addColorStop(0, 'rgba(223,242,255,0.9)'); gl.addColorStop(1, 'rgba(143,208,255,0)'); F.fillStyle = gl; F.fillRect(nk[0] + ux * len - 14, nk[1] + uy * len - 14, 28, 28); }
      F.strokeStyle = c; F.lineWidth = red ? 2.4 : 1.6; F.beginPath(); F.moveTo(nk[0], nk[1]); F.lineTo(nk[0] + ux * len, nk[1] + uy * len); F.stroke();
      F.strokeStyle = '#ffffff'; F.lineWidth = 0.7; F.stroke();
      F.fillStyle = '#dff2ff'; F.beginPath(); F.moveTo(nk[0] + ux * (len + 7), nk[1] + uy * (len + 7)); F.lineTo(nk[0] + ux * len - uy * 3, nk[1] + uy * len + ux * 3); F.lineTo(nk[0] + ux * len + uy * 3, nk[1] + uy * len - ux * 3); F.fill();
      F.fillStyle = 'rgba(160,214,255,0.8)'; F.fillRect(nk[0] - 2, nk[1] - 2, 4, 4);
    }
    F.restore();
    if (un > 0 && un < 1) for (var j = 0; j < 6; j++) { F.fillStyle = 'rgba(191,228,255,' + (1 - un) + ')'; F.fillRect(gx - 30 + hash(j * 7 + (Z.idleT >> 2)) * 60, gy - 120 * hash(j * 3 + 1) - un * 40, 1.5, 1.5); }
  }
  function drawCover(F) {
    if (Z.coverK <= 0.01) return;
    var cv = ease(Z.coverK), base = Z.cz > 292 && Z.cz < 452, c = base ? ART.covCrate : ART.covFern, y = H - cv * 128;
    F.imageSmoothingEnabled = false; F.drawImage(c, 0, Math.round(y));
  }
  function trioPos() { var x0 = pathX(2.8); return { kurenai: [x0 - 1.3, 2.6], aoi: [x0 - 0.45, 2.95], honoka: [x0 + 1.25, 2.75] }; }
  function drawTrio(F) {
    if (Z.trioA <= 0.01) return;
    var P = trioPos(), t = Z.t + Z.idleT, tk = G.talk, ln = tk && tk.lines && tk.lines[tk.i], flinch = (Z.ev.flinch || 0) > 0;
    F.save(); F.globalAlpha = Z.trioA; F.imageSmoothingEnabled = false;
    ['kurenai', 'aoi'].forEach(function (k, n) {
      if (G.pl.chars[k].down) return;
      var q = P[k], p = proj(q[0], 0, q[1]); if (!p) return;
      var sc = p.k / 36, fr = flinch ? R.frame(k, 'hurt', 0) : R.frame(k, 'idle', ((t >> 4) + n * 2) % 4);
      F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(p.x, p.y, 16 * sc, 4 * sc, 0, 0, PI * 2); F.fill();
      R.drawFrame(F, fr, p.x, p.y, sc, 1, Z.ev.bowT > 0 ? '#ffffff' : null);
      if (Z.ev.bow) {      // 弓の形に変わった武器（光の弧）
        var hx = p.x + 9 * sc, hy = p.y - 30 * sc, r = (k === 'kurenai' ? 18 : 15) * sc;
        F.strokeStyle = k === 'kurenai' ? '#ff6ac0' : '#37e6ff'; F.lineWidth = (k === 'kurenai' ? 2.4 : 1.6) * sc * 0.8; F.beginPath(); F.arc(hx - r * 0.6, hy, r, -0.95, 0.95); F.stroke();
        F.strokeStyle = 'rgba(191,228,255,0.9)'; F.lineWidth = 0.6 * sc; F.beginPath(); F.moveTo(hx - r * 0.6 + Math.cos(-0.95) * r, hy + Math.sin(-0.95) * r); F.lineTo(hx - r * 0.6 + Math.cos(0.95) * r, hy + Math.sin(0.95) * r); F.stroke();
      }
    });
    var D = window.REBELL_HONOKA, hq = P.honoka, hp = proj(hq[0], 0, hq[1]);
    if (D && D.frames && honImg && honImg.complete && hp) {
      var Fr = D.frames, f = (ln && ln.who === 'honoka' && (ln.face === 'guide' || ln.face === 'lead') && Fr.point) ? Fr.point[0] : flinch && Fr.wave ? Fr.wave[0] : Fr.idle[(t >> 5) % Fr.idle.length], s2 = hp.k / 36;
      F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(hp.x, hp.y, 14 * s2, 4 * s2, 0, 0, PI * 2); F.fill();
      F.save(); F.translate(hp.x, hp.y); F.scale(-s2, s2); F.drawImage(honImg, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore();
    }
    // 紅の胸の赤い点（狙われている）
    if (Z.ev.laser) { var kp = proj(P.kurenai[0], 1.1, P.kurenai[1]), sp = proj(pathX(70) + 14, 9, 70); if (kp && sp) { F.strokeStyle = 'rgba(255,40,60,0.6)'; F.lineWidth = 0.6; F.beginPath(); F.moveTo(sp.x, sp.y); F.lineTo(kp.x, kp.y); F.stroke(); F.fillStyle = (t >> 2) % 2 ? '#ff3a4a' : '#ff9aa6'; F.beginPath(); F.arc(kp.x, kp.y, 1.6, 0, PI * 2); F.fill(); } }
    F.restore();
  }
  function drawTexts(F, SCALE) {
    var U = R.UI, k = SCALE / 4;
    F.save(); F.setTransform(k, 0, 0, k, 0, 0);
    Z.pops.forEach(function (q) { F.globalAlpha = Math.min(1, q.t / 12); U.T(F, q.s, q.x * 4, q.y * 4, q.big ? 44 : 28, q.c, 'center', U.font, '#120a30', 6); F.globalAlpha = 1; });
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function aliveCount() { return Z.en.filter(function (e) { return !e.dead && !e.gone && !e.critter && e.ty !== 'decoy'; }).length + (Z.fi ? Z.fi.q.filter(function (a) { return a.ty !== 'rabbit' && a.ty !== 'bird'; }).length : 0); }
  function objective() {
    var S = curStep() || {}, b = Z.boss;
    if (b && b.on && !b.dead) return b.ph === 1 ? (b.st === 'rail' ? '光っている目を射る！（または隠れる）' : '砲が光をためたら、目をねらう') : b.ph === 2 ? '脚の関節（だいだい色）をこわす' : '胸の赤い芯をねらう';
    if (S.fight) return S.cap ? '赤い光を出している、本物の部隊長を射ぬく' : '待ちぶせの部隊をたおす（のこり ' + aliveCount() + '）';
    if (S.go !== undefined) return Z.en.some(function (e) { return e.amb && !e.dead; }) ? '通りすがりの敵に気をつけて、林道を進む' : '林道を進む';
    return '森の奥へ';
  }
  var KEYS = [['照準', 'マウス / 指 / ← → ↑ ↓'], ['スコープ（大きく見る）', 'Shift / L / ホイール'], ['撃つ（紅は長押しでためる）', 'クリック / J / U'], ['隠れる・矢を込める', 'Space / 右クリック'], ['交代', 'Q'], ['青月の矢雨（SP 60）', 'K'], ['回復薬', '1']];
  var HMC = { h: '#ffffff', c: '#ffe08a', k: '#ff4a5e', ck: '#ffd040', b: '#8a94a8' };      // 当たった印の色（当たった・急所・倒した・急所で倒した・はじかれた）
  function fitT(g2, s, x, y, size, col, maxW, font) { var U = R.UI, f = font || U.font; g2.font = size + 'px ' + f; var w = g2.measureText(s).width; U.T(g2, s, x, y, w > maxW ? Math.max(16, Math.floor(size * maxW / w)) : size, col, 'left', f, '#120a30', 5); }
  function chevron(g2, x, y, s, col) { g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.beginPath(); g2.moveTo(x - s - 3, y - s - 3); g2.lineTo(x + s + 3, y - s - 3); g2.lineTo(x, y + 4); g2.fill(); g2.fillStyle = col; g2.beginPath(); g2.moveTo(x - s, y - s); g2.lineTo(x + s, y - s); g2.lineTo(x, y); g2.fill(); }
  function edgeArrow(g2, x, y, col) {      // 画面の外の敵へ向けた、ふちの矢印（x, y は 1920x1080 の外の点）
    var ex = clamp(x, 60, 1860), ey = clamp(y, 250, 1020), a = Math.atan2(y - ey, x - ex);
    g2.save(); g2.translate(ex, ey); g2.rotate(a); g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.beginPath(); g2.moveTo(30, 0); g2.lineTo(-14, -22); g2.lineTo(-14, 22); g2.fill();
    g2.fillStyle = col; g2.beginPath(); g2.moveTo(24, 0); g2.lineTo(-10, -16); g2.lineTo(-10, 16); g2.fill(); g2.restore();
  }
  function drawThreats(g2) {      // 構えた敵の「狙いの輪」（縮みきると撃ってくる）・画面の外の敵の矢印・遠くで顔を出した敵の印（2026-12-07）
    var U = R.UI;
    Z.en.forEach(function (e) {
      if (e.dead || e.gone || e.critter || e.ty === 'decoy') return;
      var ps = epos(e), d = EN[e.ty] || EN.soldier, base = proj(ps[0], ps[1], ps[2]); if (!base) return;
      var u = -1;
      if (e.ty === 'shield' && e.sh) { if (e.st === 'peek') u = clamp(1 - (e.t - 12) / 32, 0, 1); }
      else if (e.st === 'aim' && e.aT && e.ty !== 'sniper' && e.ty !== 'captain' && (e.ty !== 'cloak' || e.vis > 0.4)) u = clamp(1 - e.t / e.aT, 0, 1);
      var m = muzzle(e), mp = proj(m[0], m[1], m[2]); if (!mp) return;
      var mx = mp.x * 4, my = mp.y * 4, off = mx < 0 || mx > 1920 || my < 0 || my > 1080;
      if (u >= 0) {
        if (off) edgeArrow(g2, mx, my, (Z.t >> 2) % 2 ? '#ff4a5e' : '#ffb0b8');
        else {
          var rr = lerp(118, 30, u);
          g2.globalAlpha = 0.35 + 0.6 * u; g2.strokeStyle = 'rgba(10,6,30,0.7)'; g2.lineWidth = 8; g2.beginPath(); g2.arc(mx, my, rr, 0, PI * 2); g2.stroke();
          g2.strokeStyle = u > 0.75 && (Z.t >> 1) % 2 ? '#ffffff' : '#ff4a5e'; g2.lineWidth = 4; g2.stroke();
          for (var k = 0; k < 4; k++) { var a = k * PI / 2 + PI / 4 + u * 1.2; g2.fillStyle = '#ff4a5e'; g2.fillRect(mx + Math.cos(a) * rr - 4, my + Math.sin(a) * rr - 4, 8, 8); }
          g2.globalAlpha = 1;
        }
      } else if ((e.ty === 'sniper' || e.ty === 'captain') && e.lock > 0.25 && off) edgeArrow(g2, mx, my, '#ff4a5e');
      // 遠くで顔を出した敵の印（照準が合っている敵には出さない）
      if (!off && exposed(e) && base.rz > (e.ty === 'drone' ? 14 : 26) && !(Z.aimTop && Z.aimTop.e === e)) {
        var tp = proj(ps[0], ps[1] + d.h - sinkOf(e) + 0.25, ps[2]); if (tp) { g2.globalAlpha = 0.8; chevron(g2, tp.x * 4, tp.y * 4 - 10, 9, e.st === 'aim' || e.lock > 0 ? '#ff4a5e' : '#ffb0b8'); g2.globalAlpha = 1; }
      }
    });
  }
  function drawHud(g2) {
    var U = R.UI, p = G.pl, who = p.who, i;
    if (G.state === 'talk' || Z.state === 'ready') return;
    var aimOn = Z.state === 'play' && Z.intro <= 0, cx0 = Z.aimX * 4, cy0 = Z.aimY * 4;
    function ua(key, x, y, w, h) {      // 照準が枠の上に来たら、枠を薄くする（2026-12-07）
      var inn = aimOn && cx0 > x - 50 && cx0 < x + w + 50 && cy0 > y - 50 && cy0 < y + h + 50, v = Z.ua[key] === undefined ? 1 : Z.ua[key];
      v += ((inn ? 0.22 : 1) - v) * 0.2; Z.ua[key] = v; return v;
    }
    // キルカメラの黒い帯
    if (Z.cam) { var ck = clamp(Math.min(Z.cam.t / 8, (Z.cam.T - Z.cam.t) / 10), 0, 1), bh = Math.round(84 * ease(ck)); g2.fillStyle = '#000000'; g2.fillRect(0, 0, 1920, bh); g2.fillRect(0, 1080 - bh, 1920, bh); }
    // スコープ: まわりを暗く、照準の十字を長く、照準の先までの距離
    if (Z.sk > 0.02 && aimOn) {
      var sk = Z.sk, vg = g2.createRadialGradient(960, 540, 320, 960, 540, 1120);
      vg.addColorStop(0, 'rgba(2,6,20,0)'); vg.addColorStop(1, 'rgba(2,6,20,' + (0.78 * sk) + ')'); g2.fillStyle = vg; g2.fillRect(0, 0, 1920, 1080);
      g2.globalAlpha = 0.5 * sk; g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 2;
      g2.beginPath(); g2.moveTo(0, cy0); g2.lineTo(cx0 - 64, cy0); g2.moveTo(cx0 + 64, cy0); g2.lineTo(1920, cy0); g2.moveTo(cx0, 0); g2.lineTo(cx0, cy0 - 64); g2.moveTo(cx0, cy0 + 64); g2.lineTo(cx0, 1080); g2.stroke();
      g2.fillStyle = '#8fd0ff'; for (i = 1; i <= 4; i++) g2.fillRect(cx0 - 12 + i * 2, cy0 + 64 + i * 34, 24 - i * 4, 2);
      g2.globalAlpha = sk;
      var tg = Z.aimTop, hotT = hot(tg, false);
      U.T(g2, tg ? Math.round(tg.rz) + ' m' : '－ m', cx0 + 56, cy0 - 48, 30, hotT ? '#ffb0b8' : '#bfe4ff', 'left', U.font, '#120a30', 5);
      U.T(g2, 'SCOPE ×' + ZOOM_SCOPE, 960, 1050, 22, '#8fd0ff', 'center', U.font, '#120a30', 4);
      g2.globalAlpha = 1;
    }
    // 左上: 二人の体力
    var A1 = ua('lt', 20, 20, 600, 200);
    g2.globalAlpha = A1; g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(20, 20, 600, 200); g2.strokeStyle = COL[who]; g2.lineWidth = 3; g2.strokeRect(20, 20, 600, 200);
    ['kurenai', 'aoi'].forEach(function (k, n) {
      var c = p.chars[k], y = 34 + n * 76, on = who === k;
      g2.globalAlpha = A1 * (on ? 1 : 0.6);
      if (U.drawFace) U.drawFace(g2, k, 'normal', 'hud', 32, y, 96, 64);
      U.T(g2, NM[k], 144, y + 30, 30, COL[k], 'left', U.MIN || U.font, '#120a30', 5); if (c.down) U.T(g2, 'DOWN', 144, y + 60, 22, '#ff6a7a', 'left', U.font, '#120a30', 4);
      bar(g2, 200, y + 8, 390, 20, c.hp / c.max, c.hp / c.max < 0.3 ? '#ff4a5e' : '#5aff8a', c.hp / c.max < 0.3 ? '#ff9a6a' : '#b8ffd0'); bar(g2, 200, y + 40, 300, 12, c.sp / c.maxsp, '#37a6ff', '#7af3ff');
      if (c.sp >= SP_COST && on) U.T(g2, 'K 矢雨', 590, y + 54, 20, (Z.t >> 4) % 2 ? '#bfe4ff' : '#ffffff', 'right', U.font, '#120a30', 4);
    });
    g2.globalAlpha = A1;
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 36, 184, 22, 28); U.T(g2, '×' + (p.potions || 0), 66, 210, 26, '#ffffff', 'left', U.font, '#120a30', 5);
    U.T(g2, 'Lv.' + (p.lv || 1), 600, 210, 24, '#ffffff', 'right', U.font, '#120a30', 5);
    g2.globalAlpha = 1;
    // 上のまん中: 地名と目的。その下に、ボス・部隊長の体力（左上の枠と重ならない幅）
    var b = Z.boss, cap = null; Z.en.forEach(function (e) { if (e.ty === 'captain' && !e.dead) cap = e; });
    var bossOn = (b && b.on && !b.dead) || cap, A2 = ua('tc', 660, 20, 600, bossOn ? 168 : 100);
    g2.globalAlpha = A2; g2.fillStyle = 'rgba(12,16,60,0.72)'; g2.fillRect(660, 20, 600, 100); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(660, 20, 600, 100);
    U.T(g2, zoneAt(Z.cz), 960, 62, 34, '#ffe8a0', 'center', U.MIN || U.font, '#120a30', 6);
    U.T(g2, '目的: ' + objective(), 960, 104, 24, '#ffffff', 'center', U.font, '#120a30', 5);
    if (bossOn) {
      var nm = cap ? '狙撃部隊長' : '大型狙撃機兵', v = cap ? cap.hp / cap.max : (b.hp[0] + b.hp[1] + b.hp[2]) / (BOSS_HP[0] + BOSS_HP[1] + BOSS_HP[2]);
      g2.fillStyle = 'rgba(18,10,48,0.78)'; g2.fillRect(660, 126, 600, 62); U.T(g2, nm, 680, 168, 26, '#ffb0b8', 'left', U.MIN || U.font, '#120a30', 5);
      bar(g2, 864, 146, 376, 22, v, '#ff4a5e', '#ffb070');
      if (!cap) { for (i = 1; i < 3; i++) { var sx = 864 + 376 * (1 - (BOSS_HP.slice(i).reduce(function (s, q) { return s + q; }, 0)) / (BOSS_HP[0] + BOSS_HP[1] + BOSS_HP[2])); g2.fillStyle = '#ffffff'; g2.fillRect(Math.round(sx), 144, 3, 26); } }
    }
    g2.globalAlpha = 1;
    // 右上: 撃破・命中率・月の種・CHAIN
    var A3 = ua('rt', 1500, 20, 400, 190);
    g2.globalAlpha = A3; g2.fillStyle = 'rgba(18,10,48,0.66)'; g2.fillRect(1500, 20, 400, 190); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(1500, 20, 400, 190);
    U.T(g2, '撃破', 1520, 62, 26, '#dff2ff', 'left', U.font, '#120a30', 5); U.T(g2, Z.kills + ' / ' + M.total, 1880, 62, 30, '#ffffff', 'right', U.font, '#120a30', 5);
    U.T(g2, '命中率', 1520, 104, 26, '#dff2ff', 'left', U.font, '#120a30', 5); U.T(g2, (Z.shots ? Math.round(Z.hits / Z.shots * 100) : 0) + ' %', 1880, 104, 30, '#ffffff', 'right', U.font, '#120a30', 5);
    U.T(g2, '月の種', 1520, 146, 26, '#dff2ff', 'left', U.font, '#120a30', 5); U.T(g2, Z.seeds + ' / ' + NSEED, 1880, 146, 30, '#ffffff', 'right', U.font, '#120a30', 5);
    if (Z.chain >= 2) U.T(g2, Z.chain + ' CHAIN', 1880, 192, 28, Z.chain >= 10 ? '#ffe08a' : '#bfe4ff', 'right', U.font, '#120a30', 5); else U.T(g2, 'BEST ' + Z.best + '　急所 ' + Z.crits, 1880, 192, 22, '#8a94c8', 'right', U.font, '#120a30', 4);
    g2.globalAlpha = 1;
    // 右下: 弓と矢の数
    var Wp = WEP[who], ow = other(who), x0 = 1580, y0 = 846, A4 = ua('wp', x0, y0, 320, 214);
    g2.globalAlpha = A4; g2.fillStyle = 'rgba(18,10,48,0.72)'; g2.fillRect(x0, y0, 320, 214); g2.strokeStyle = COL[who]; g2.lineWidth = 3; g2.strokeRect(x0, y0, 320, 214);
    U.T(g2, Wp.name, x0 + 20, y0 + 40, 30, COL[who], 'left', U.MIN || U.font, '#120a30', 5); U.T(g2, Wp.en, x0 + 20, y0 + 66, 16, '#bfe4ff', 'left', U.font, '#120a30', 3);
    var n = Wp.ammo, per = who === 'kurenai' ? 5 : 7, pw = who === 'kurenai' ? 46 : 32;
    for (i = 0; i < n; i++) { var ax = x0 + 24 + (i % per) * (pw + 6), ay = y0 + 84 + Math.floor(i / per) * 30, on2 = i < Z.ammo[who]; g2.fillStyle = on2 ? COL[who] : 'rgba(255,255,255,0.15)'; g2.fillRect(ax, ay + 10, pw - 8, 4); g2.beginPath(); g2.moveTo(ax + pw - 8, ay + 4); g2.lineTo(ax + pw, ay + 12); g2.lineTo(ax + pw - 8, ay + 20); g2.fill(); if (on2) { g2.fillStyle = '#ffffff'; g2.fillRect(ax, ay + 11, pw - 10, 1); } }
    if (who === 'kurenai') bar(g2, x0 + 24, y0 + 128, 270, 12, Z.chg >= 0 ? Z.chg / Wp.chargeT : 0, '#ff6ac0', Z.chg >= Wp.chargeT ? '#ffffff' : '#ffb0e0');
    if (Z.coverK >= 0.75 && (Z.ammo[who] < Wp.ammo)) U.T(g2, '込め直し中…', x0 + 300, y0 + 168, 24, '#bfe4ff', 'right', U.font, '#120a30', 4);
    U.T(g2, 'Q ' + NM[ow] + '  ' + Z.ammo[ow] + ' / ' + WEP[ow].ammo, x0 + 20, y0 + 198, 22, p.chars[ow].down ? '#ff6a7a' : COL[ow], 'left', U.font, '#120a30', 4);
    g2.globalAlpha = 1;
    // 狙いの輪・ふちの矢印・遠くの敵の印
    if (aimOn) drawThreats(g2);
    // 当たった印（急所 = 金・倒した = 赤・はじかれた = 灰）
    Z.hm.forEach(function (q) {
      var u = 1 - q.t / q.T, big = q.k === 'k' || q.k === 'ck', r0 = (big ? 20 : 14) + 10 * (1 - ease(Math.min(1, u * 3))), r1 = r0 + (big ? 22 : 14), x = q.x * 4, y = q.y * 4;
      g2.globalAlpha = Math.min(1, q.t / 8); g2.lineCap = 'round';
      [[1, 1], [1, -1], [-1, 1], [-1, -1]].forEach(function (s) {
        g2.strokeStyle = 'rgba(10,6,30,0.85)'; g2.lineWidth = big ? 9 : 7; g2.beginPath(); g2.moveTo(x + s[0] * r0 * 0.7, y + s[1] * r0 * 0.7); g2.lineTo(x + s[0] * r1 * 0.7, y + s[1] * r1 * 0.7); g2.stroke();
        g2.strokeStyle = HMC[q.k] || '#ffffff'; g2.lineWidth = big ? 5 : 3; g2.stroke();
      });
      g2.lineCap = 'butt'; g2.globalAlpha = 1;
    });
    // 照準（敵の上 = 赤・頭の上 = 金。吸いつく先には小さなかっこ）
    if (aimOn) {
      var cx = cx0, cy = cy0, top = Z.aimTop, col = '#ffffff';
      if (top) col = top.k === 'en' ? (top.e.critter ? '#9dffb0' : top.e.ty === 'decoy' ? '#ffe08a' : top.crit ? '#ffe08a' : '#ff4a5e') : top.k === 'prj' || top.k === 'bar' || top.k === 'rope' ? '#ffb040' : top.k === 'seed' ? '#bfe4ff' : top.k === 'boss' ? (top.part === 'hull' ? '#c8d0e0' : '#ffe08a') : top.k === 'shield' ? '#c8d0e0' : '#8a94a8';
      if (Z.aimMag && col === '#8a94a8') col = '#ff8a96';      // まん中は外れているが、すぐ近くの敵へ吸いつく
      if (Z.justT > 0) col = (Z.justT >> 1) % 2 ? '#ffffff' : '#ffe08a';
      var dim = Z.coverK > 0.3 || Z.swT > 6;
      g2.globalAlpha = dim ? 0.35 : 1;
      if (Z.sk > 0.5) {      // スコープの中: 細い輪と、まん中の小さな点だけ（遠くの的を隠さない。十字はスコープの長い線）
        g2.strokeStyle = 'rgba(10,6,30,0.55)'; g2.lineWidth = 5; g2.beginPath(); g2.arc(cx, cy, 34, 0, PI * 2); g2.stroke(); g2.strokeStyle = col; g2.lineWidth = 2; g2.stroke();
        g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(cx - 3, cy - 3, 6, 6); g2.fillStyle = col; g2.fillRect(cx - 1, cy - 1, 3, 3);
      } else {
        g2.strokeStyle = 'rgba(10,6,30,0.8)'; g2.lineWidth = 7;
        g2.beginPath(); g2.arc(cx, cy, 28, 0, PI * 2); g2.stroke(); g2.strokeStyle = col; g2.lineWidth = 3; g2.stroke();
        [[0, -1], [0, 1], [-1, 0], [1, 0]].forEach(function (q) { g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(cx + q[0] * 36 - (q[0] ? 8 : 3), cy + q[1] * 36 - (q[1] ? 8 : 3), q[0] ? 16 : 6, q[1] ? 16 : 6); g2.fillStyle = col; g2.fillRect(cx + q[0] * 36 - (q[0] ? 7 : 2), cy + q[1] * 36 - (q[1] ? 7 : 2), q[0] ? 14 : 4, q[1] ? 14 : 4); });
        g2.fillStyle = col; g2.fillRect(cx - 2, cy - 2, 4, 4);
      }
      if (Z.aimMag && !dim) { var mxp = Z.aimMag[0] * 4, myp = Z.aimMag[1] * 4; g2.strokeStyle = '#ff8a96'; g2.lineWidth = 3; [[-1, -1], [1, -1], [-1, 1], [1, 1]].forEach(function (s) { g2.beginPath(); g2.moveTo(mxp + s[0] * 14, myp + s[1] * 6); g2.lineTo(mxp + s[0] * 14, myp + s[1] * 14); g2.lineTo(mxp + s[0] * 6, myp + s[1] * 14); g2.stroke(); }); }
      if (who === 'kurenai' && Z.chg >= 0) {
        var u = Math.min(1, Z.chg / Wp.chargeT), jw = Z.chg >= Wp.chargeT && Z.chg < Wp.chargeT + Wp.justW;
        g2.strokeStyle = u >= 1 ? ((Z.t >> 2) % 2 ? '#ffffff' : '#ff6ac0') : '#ff6ac0'; g2.lineWidth = 6; g2.beginPath(); g2.arc(cx, cy, 44, -PI / 2, -PI / 2 + PI * 2 * u); g2.stroke();
        if (jw) { var ju = (Z.chg - Wp.chargeT) / Wp.justW; g2.strokeStyle = '#ffe08a'; g2.lineWidth = 4; g2.beginPath(); g2.arc(cx, cy, lerp(78, 50, ju), 0, PI * 2); g2.stroke(); }      // ジャストの合図（この輪が縮むあいだに はなす）
      }
      if (Z.coverK >= 0.75 && Z.ammo[who] < Wp.ammo) { var ru = clamp(Z.relT[who] / Wp.reload, 0, 1); g2.globalAlpha = 0.9; g2.strokeStyle = '#7af3ff'; g2.lineWidth = 5; g2.beginPath(); g2.arc(cx, cy, 54, -PI / 2, -PI / 2 + PI * 2 * ru); g2.stroke(); U.T(g2, Z.ammo[who] + ' / ' + Wp.ammo, cx, cy + 96, 26, '#bfe4ff', 'center', U.font, '#120a30', 5); }      // 込め直し
      g2.globalAlpha = 1;
      if (Z.ammo[who] <= 0 && Z.coverK < 0.75) U.T(g2, (Z.t >> 4) % 2 ? '矢がない！ 隠れて込め直す' : 'Space / 右クリック', cx, cy + 86, 26, '#ffb040', 'center', U.font, '#120a30', 5);
    }
    // 狙われている（LOCK ON）・横なぎ（下のほうに出す。上は狙撃手の見張り台があるので）
    if (Z.lockMax > 0.5 && Z.state === 'play') {
      var a = (Z.lockMax - 0.5) * 2;
      g2.strokeStyle = 'rgba(255,40,60,' + (0.2 + 0.5 * a) + ')'; g2.lineWidth = 16 + 24 * a; g2.strokeRect(0, 0, 1920, 1080);
      if ((Z.t >> 2) % 2 || a > 0.8) U.T(g2, 'LOCK ON', 960, 780, 52, '#ff4a5e', 'center', U.font, '#120a30', 8);
      if (Z.coverK < 0.75) U.T(g2, '隠れて！（Space / 右クリック）', 960, 824, 28, '#ffffff', 'center', U.font, '#120a30', 6);
    }
    if (b && b.st === 'sweep' && b.sw && b.sw.t < 90 && Z.state === 'play') { U.T(g2, '横なぎの光！', 960, 780, 48, '#ff6a7a', 'center', U.font, '#120a30', 8); if (Z.coverK < 0.6) U.T(g2, '隠れて！', 960, 824, 28, '#ffffff', 'center', U.font, '#120a30', 6); }
    // 題（敵の頭にかからないよう、下のほうに細く）
    if (Z.banner) {
      var B2 = Z.banner, u2 = 1 - B2.t / B2.T, a2 = Math.min(1, B2.t / 20, u2 * 8), sl = (1 - Math.min(1, u2 * 6)) * 300;
      g2.globalAlpha = a2; g2.fillStyle = 'rgba(6,10,40,0.55)'; g2.fillRect(0, 612, 1920, 80); g2.fillStyle = B2.c; g2.fillRect(0, 612, 1920, 3); g2.fillRect(0, 689, 1920, 3);
      U.T(g2, B2.s, 960 + sl, 670, 50, B2.c, 'center', U.MIN || U.font, '#120a30', 8); g2.globalAlpha = 1;
    }
    // ひとこと（左下に小さく）
    if (Z.speech) {
      var S = Z.speech, two = S.text.length > 1, sy = two ? 900 : 948, sh = two ? 156 : 108, A5 = ua('sp', 24, sy, 1180, sh);
      g2.globalAlpha = A5; g2.fillStyle = 'rgba(18,10,48,0.84)'; g2.fillRect(24, sy, 1180, sh); g2.strokeStyle = COL[S.who] || '#ffffff'; g2.lineWidth = 4; g2.strokeRect(24, sy, 1180, sh);
      U.T(g2, NM[S.who] || '', 48, sy + 36, 28, COL[S.who] || '#ffffff', 'left', U.MIN || U.font, '#120a30', 5);
      S.text.forEach(function (ln, n2) { fitT(g2, ln, 48, sy + 80 + n2 * 44, 32, '#ffffff', 1130); });
      g2.globalAlpha = 1;
    }
    // 操作の説明（はじめのうちと、ポーズのあいだ）
    if (Z.paused) { g2.fillStyle = 'rgba(6,2,20,0.5)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 640, 500, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, 'Esc / Enter で再開', 640, 580, 32, '#c8c0f0', 'center', U.font, '#120a30', 5); }
    if ((Z.state === 'play' && !ckpt && Z.si <= 1 && Z.shots < 3) || Z.paused) {
      var A6 = Z.paused ? 1 : ua('keys', 1240, 260, 660, 340);
      g2.globalAlpha = A6; g2.fillStyle = 'rgba(18,10,48,0.78)'; g2.fillRect(1240, 260, 660, 340); g2.strokeStyle = '#8fd0ff'; g2.lineWidth = 3; g2.strokeRect(1240, 260, 660, 340);
      KEYS.forEach(function (k2, n2) { U.T(g2, k2[0], 1260, 306 + n2 * 42, 24, '#c8c0f0', 'left', U.font, '#120a30', 4); U.T(g2, k2[1], 1880, 306 + n2 * 42, 24, '#bfe4ff', 'right', U.font, '#120a30', 4); });
      g2.globalAlpha = 1;
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  // ================================================================ 会話のあいだの場面（idle）
  function moteTo(x, y, tx, ty, T, c) { (Z.motes || (Z.motes = [])).push({ x: x, y: y, tx: tx, ty: ty, t: 0, T: T, c: c, s: rng() * 6 }); }
  function updMotes() { if (Z.motes) Z.motes = Z.motes.filter(function (m) { return ++m.t < m.T; }); }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key, ev = Z.ev;
    updMotes();
    if (ev.flinch > 0) ev.flinch--; if (ev.bowT > 0) ev.bowT--;
    if (key === 'kinsaku') {
      ev.glowtree = evDone(tk, 'glowtree');
      ev.laser = evDone(tk, 'laser') && !evDone(tk, 'shot');
      if (evDone(tk, 'shot') && !ev.shot) { ev.shot = 1; ev.flinch = 26; R.snd('snipe'); Z.shake = 10; var hp = proj(M.shotHego.x + 0.2, 1.5, M.shotHego.z); if (hp) spark(hp.x, hp.y, 24, ['#c8a878', '#ffffff', '#ffd0a0'], 2.6, 0.08); }
      if (evDone(tk, 'glow')) { if (!ev.glow) { ev.glow = 1; R.snd('crystal'); } var ot = proj(M.oldTree.x - 0.4, 3, M.oldTree.z), P = trioPos(); if (ot && (Z.idleT % 3) === 0 && !ev.bow) ['kurenai', 'aoi'].forEach(function (k) { var q = proj(P[k][0] + 0.25, 0.9, P[k][1]); if (q) moteTo(ot.x + (rng() - 0.5) * 10, ot.y + (rng() - 0.5) * 30, q.x, q.y, 50 + rng() * 20, rng() < 0.5 ? '#8fd0ff' : '#dff2ff'); }); }
      if (evDone(tk, 'bow') && !ev.bow) { ev.bow = 1; ev.bowT = 14; R.snd('special_blue'); Z.flashB = 1; }
    } else if (key === 'kinsaku_boss') {
      if (evDone(tk, 'boss') && Z.boss) { if (!ev.bossUp) { ev.bossUp = 1; R.snd('roar'); Z.shake = 8; } Z.boss.rise = Math.min(1, Z.boss.rise + 1 / 100); Z.boss.t++; }
    } else if (key === 'kinsaku_end') {
      if (evDone(tk, 'tree')) { if (!ev.treeS) { ev.treeS = 1; R.snd('crystal'); } ev.tree = Math.min(1, (ev.tree || 0) + 0.01); }
      if (evDone(tk, 'unbow')) { if (!ev.unbowS) { ev.unbowS = 1; R.snd('switch'); } ev.unbow = Math.min(1, (ev.unbow || 0) + 0.02); }
      if (evDone(tk, 'flow') && Z.giantP && (Z.idleT % 2) === 0) { var gp = Z.giantP; moteTo(gp.x + (rng() - 0.5) * 60, gp.y - rng() * 120, W + 30, H * (0.7 + rng() * 0.3), 90 + rng() * 40, rng() < 0.5 ? '#8fd0ff' : '#dff2ff'); }
    }
  }

  // ================================================================ 入口
  R.Gun = {
    ckText: 'ENTER で森の祠から再開',      // ゲームオーバーの画面の案内（60_hud.js）
    pad: 'gun',      // タッチでは、画面を指でさわって照準・撃つ。ボタンは 隠れる・矢雨・交代・薬・ポーズ（90_main.js・template.html の #touch.gun）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'gun'; },
    paused: function () { return !!(Z && Z.paused); },      // ポーズのメニュー（90_main.js）が読む。2026-12-12
    start: function (fromCheckpoint, talkKey) {
      if (!M) build();
      if (!ART) { art(); var a = mk(W, H), b = mk(W, H); cvLo = a[0]; gLo = a[1]; cvHi = b[0]; gHi = b[1]; }
      if (!honImg && window.REBELL_HONOKA) { honImg = new Image(); honImg.src = window.REBELL_HONOKA.img; }
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint, talk = !fromCk && !!talkKey && hasTalk(talkKey);
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; keep = null; bossTalkSeen = false; }
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      resetWorld(); EID = 0; Z = newZ(); Z.ev = {}; camUpd(true);
      ptr.down = ptr.rdown = ptr.press = ptr.release = false;
      G.state = 'shoot'; G.stateT = 0;
      var go = function () {
        G.state = 'shoot'; Z.state = 'play'; ptr.press = false; stageBgm();
        if (talk) { Z.intro = 60; Z.trioA = 1; } else Z.trioA = 0;
        enterStep();
        banner(fromCk && ckpt ? '森の祠から' : '照準で、霧の向こうを射ぬけ', '#bfe4ff', 140);
      };
      if (talk) { Z.state = 'ready'; Z.cz = -5; Z.trioA = 1; camUpd(true); R.bgm('moon'); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; hideCursor(false); },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) { ptr.press = false; ptr.wheel = 0; hideCursor(false); return; }
      frame();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
    },
    idle: function () {      // 会話・クリア・ゲームオーバーのあいだ（スコープとキルカメラは戻す。マウスの矢印も出す）
      if (!Z) return; Z.idleT++; updFx(); updDrops();
      if (Z.shake > 0) Z.shake *= 0.86; if (Z.flashB > 0) Z.flashB = Math.max(0, Z.flashB - 0.03);
      Z.scope = false; Z.scopeTog = false; Z.cam = null; Z.slow = null; Z.hitStop = 0; Z.sk = 0; Z.hm = [];
      if (Z.zf !== 1) { Z.zf += (1 - Z.zf) * 0.3; if (Math.abs(Z.zf - 1) < 0.004) Z.zf = 1; }
      hideCursor(false); ptr.wheel = 0;
      talkScene();
      camUpd(false);
    },
    draw: function (F, SCALE) {
      if (!Z) return;
      drawWorld();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cvLo, 0, 0, W * SCALE, H * SCALE);
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); drawTrio(F); F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0); F.imageSmoothingEnabled = false; F.drawImage(cvHi, 0, 0, W * SCALE, H * SCALE);
      F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); drawBow(F); drawCover(F); F.restore();
      F.setTransform(1, 0, 0, 1, 0, 0);
      drawTexts(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, retry = s.retry || 0, k = Z ? Z.kills : 0, all = M ? M.total : 1, sh = Z ? Z.shots : 0, ht = Z ? Z.hits : 0, sd = Z ? Z.seeds : 0, tk = Z ? Z.taken : 0, cr = Z ? Z.creat : 0;
      var kr = all ? k / all : 0, acc = sh ? ht / sh : 0;
      var kp = kr >= 0.95 ? 3 : kr >= 0.8 ? 2 : kr >= 0.6 ? 1 : 0, ap = acc >= 0.75 ? 3 : acc >= 0.6 ? 2 : acc >= 0.45 ? 1 : 0, spn = sd >= NSEED ? 3 : sd >= 5 ? 2 : sd >= 2 ? 1 : 0;
      var hp = Math.max(0, (tk <= 2 ? 3 : tk <= 6 ? 2 : tk <= 12 ? 1 : 0) - retry - (cr ? 1 : 0));
      var crs = Z ? Z.crits : 0, cra = Z && Z.ehits ? crs / Z.ehits : 0, cp = cra >= 0.45 ? 3 : cra >= 0.3 ? 2 : cra >= 0.15 ? 1 : 0, lg = Z ? Z.longest : 0, total = kp + ap + spn + hp + cp;      // 急所（2026-12-07）: 敵に当てた矢のうち、急所の割合
      return { rows: [['撃破', k + ' / ' + all, kp], ['命中率', Math.round(acc * 100) + ' %', ap], ['急所', crs + ' 回・最長 ' + lg + ' m', cp], ['月の種', sd + ' / ' + NSEED, spn], ['被弾', tk + ' 回' + (retry ? '（やり直し ' + retry + '）' : '') + (cr ? '・生きもの ' + cr + ' 回' : ''), hp]], total: total, rank: total >= 13 ? 'S' : total >= 10 ? 'A' : total >= 6 ? 'B' : total >= 4 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, si: Z.si, step: (function () { var S = curStep() || {}; return S.go !== undefined ? 'go' + S.go : S.fight ? 'fight' + S.fight : S.ck ? 'ck' + S.ck : S.talk ? 'talk' : S.boss ? 'boss' : S.end ? 'end' : '?'; })(), cz: Math.round(Z.cz * 10) / 10, who: G.pl.who,
      ammo: Z.ammo.kurenai + '/' + Z.ammo.aoi, cover: Math.round(Z.coverK * 10) / 10, kills: Z.kills, total: M.total, shots: Z.shots, hits: Z.hits, seeds: Z.seeds, taken: Z.taken, creat: Z.creat, best: Z.best, ckpt: ckpt,
      zf: Math.round(Z.zf * 100) / 100, sk: Math.round(Z.sk * 100) / 100, crits: Z.crits, ehits: Z.ehits, longest: Z.longest, cam: Z.cam ? 1 : 0, slow: Z.slow ? 1 : 0, en: Z.en.filter(function (e) { return !e.dead; }).map(function (e) { return e.ty[0] + ':' + e.st; }).join(','),
      prj: Z.prj.length, lock: Math.round(Z.lockMax * 100) / 100, boss: Z.boss ? (Z.boss.on ? 'p' + Z.boss.ph + ':' + Z.boss.hp.map(Math.round).join('/') + ':' + Z.boss.st : 'off') + (Z.boss.dead ? '!' : '') : '', hp: G.pl.chars.kurenai.hp + '/' + G.pl.chars.aoi.hp } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, auto: false, scope: false, z: function () { return Z; }, map: function () { if (!M) build(); return M; },
      jump: function (si) { if (!Z) return; Z.en = []; Z.prj = []; Z.amb = []; Z.fi = null; Z.si = si; var S = M.steps[si], z0 = 0, i; for (i = 0; i < si; i++) { var q = M.steps[i]; if (q.go !== undefined) z0 = q.go; } Z.cz = z0; Z.intro = 0; Z.trioA = 0; Z.state = 'play'; G.state = 'shoot'; camUpd(true); enterStep(); },
      aim: function (x, y) { if (Z) { Z.aimX = x; Z.aimY = y; } }, proj: function (x, y, z) { return Z ? proj(x, y, z) : null; }, epos: function (e) { return epos(e); }, pick: function (x, y) { return Z ? pick(x, y, false).map(function (c) { return c.k + (c.e ? ':' + c.e.ty : '') + (c.part ? ':' + c.part : '') + (c.o ? ':' + c.o.k + '@' + Math.round(c.o.x * 10) / 10 + ',' + Math.round(c.o.z * 10) / 10 + (c.o.nest ? ':nest' + c.o.nest : '') : '') + ':rz' + Math.round(c.rz * 10) / 10; }) : []; } }
  };
})();
