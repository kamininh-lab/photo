// 第5章 第3話（垂水）: 帝国の浮き艇で、垂水の海岸を駆けぬけて逃げ切るレース。R.Tarumi（入口の形は 72_race.js の R.Race と同じ。50_game.js の R.shooterOf が S.shooter === 'tarumi' で選ぶ）。
//   2026-12-17 の要望（原文。2 通に分かれて届いた）:「第5章の第3ステージ（垂水）も作成してください。なお、このステージは垂水の海岸をF-zeroみたいにかけていくステージにしてください。
//     その際に、与論のハイビスカスの髪飾りの女の子を出してください。その女の子が」「帝国の乗り物を乗って、帝国から逃げ切るステージにします。」
//   ユーザーの答え（同日）: ひなたが運転し、紅と蒼も同じ乗り物に乗る ／ ひなたは帝国に連れ去られて、垂水で逃げ出す ／ うしろから見る 3D ふう ／ ひなたが行き先（鹿屋）を伝えて同行。
//   「F-ZERO みたいに」は、未来的な高速レースという種類のこと、と受け取った。コース・機体・名前・絵・曲・画面の見た目は、どれもこの物語のために新しく作った（まねていない）。
//   ・うしろから見て、奥へ走る（道の描き方は、区間ごとに奥へ投影する、よくある疑似 3D のやり方。72_race.js と同じ考え方で、中身はこのファイルで新しく書いた）。
//   ・道（速い）／ 左の路肩（おそい）と山側の壁 ／ 右の砂浜（少しおそい）／ その先の浅い海（浮き艇なので走れる。おそい・しぶき）／ 沖は深くて入れない。
//   ・← → かじ ／ ↑ 加速（タッチでは、いつも加速）／ ↓ 減速 ／ Space ホップ（低い柵・機雷をこえる）／ Shift か L ブースト（電池）／ J 斬る（紅が左、蒼が右を、いっしょに払う）／ F 紅蒼交錯 ／ 1 回復薬（修理）。
//   ・追っ手との距離（m）: 速く走ると開き、ぶつかったりおそく走ったりすると詰まる。0 になると、つかまる（やり直し）。
//   ・追っ手の浮きバイクは、うしろから来て横に並び、体当たりしてくる（赤く光ったら来る）。並んだ所を斬る。盾つきは 2 回。射手は、うしろから灯の弾（画面の下に知らせ）。
//   ・道の上の紅い帯は加速板（踏むと、しばらく一気に速くなる）。2026-12-17 の要望「もっと疾走感ある」で、速さ・低いカメラ・広がる視界・ヤシ・検問の門・加速板・速さの線を足した。
//   ・レース（2026-12-17 の要望「レースゲームにしてください」）: 前を、帝国の「先まわりの隊」の浮きバイク 7 台が走っている。8 位から始まり、抜いて順位を上げる。うしろについて風よけ、並んで斬ると はじける。
//     ゴールの線（まさかり海岸の入口。スロープの少し手前）を越えたときの順位が、評価に入る。何位でも、河口を跳べば逃げ切り（クリア）。
//   ・帝国の輸送車のすぐうしろを走ると、風よけ（スリップストリーム）で電池がたまり、速くなる。
//   ・道がふさがれた所は、砂浜や海へ出てよける。海の上は、養殖のいけす・小舟をよける。最後は、こわれた橋の手前のスロープで、川の河口を大きく跳びこえて逃げ切る。
//   ・2026-12-22 の要望（原文）「垂水ステージのレースゲームの、追手が早すぎるため、こちらのブースト持続を上げつつ、追手から逃げやすく調整してください。」
//     加速板の効き目 64 → 120 コマ、風よけ 30 → 50 コマ（加速板の効き目を切らない）、Shift のブーストは電池の減り 0.3 → 0.2・たまり 0.025 → 0.05。
//     追っ手のバイクは CHASE_V（192）より速く走れない（前は、こちらがどれだけ速くても、かならず追いついた）。ブーストすれば引きはなせて、
//     うしろへ遠くはなれると「ふりきった」に数える。並ぶ時間を少し長く・体当たりは 2 回まで。距離のメーターは、並ばれたときの減りを半分に、速く走ったときの開きを大きく、
//     ぶつかったときの減り 26 → 18、区間のつづきから始めたときの距離 320 → 400。
//     数字の決め方は私の解釈（ボット dev/tarumi_bot.js で、斬らない・ブーストしない遊び方でも抜けられるかを見て決めた）。
//   ・同じ日の 2 回めの要望（原文）「いけすの海でも逃げやすくして」: いけすの海だけ、海の上の速さ 138 → 150（VSEA_PEN）、距離のメーターの基準 146 → 128（LEAD_REF_PEN。
//     うしろの本隊も、いけすと小舟をよけて遠回りする、という見立て）、ふさがれた道のわきの物を 3 つに 1 つほど減らした、追っ手を 5 台 → 3 台。中身は私の解釈。
//   ・区間（南へくだる）: SECS のとおり。区間ごとに、つづきから。
//   会話のキー: tarumi（スタートの前）/ tarumi_end（逃げ切ったあと）。途中のひとことは SAY。
//   実在のこと・私の解釈の区別は、65_talk.js の tarumi の上の注記に書いた。絵は、すべてこのファイルの中でコードで描く（新しい画像は使わない。ひなたの顔は 09_hibi_art.js）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var PI = Math.PI, W = 480, H = 270;
  var SEGL = 200, ROADW = 1700, CAMH = 600, CAMD = 1 / Math.tan(50 * PI / 180), DRAWD = 150, RUMBLE = 3;
  var PZ = CAMH * CAMD, CD = CAMD;
  var GRAV = 2.0, VMAX = 178, VTURBO = 232, VSLIP = 208, VCRUISE = 124, VSLOW = 60, VSHOULDER = 100, VSAND = 152, VSEA = 138;      // 2026-12-17: 疾走感を上げた（前は 150 / 192 / 172）。カメラも低く（CAMH 760 → 600）
  var CHASE_V = 192, PAD_T = 120, SLIP_T = 50;      // 2026-12-22: 追っ手のバイクのいちばんの速さ ／ 加速板の効き目（コマ）／ 風よけの効き目（コマ）
  var VSEA_PEN = 150, LEAD_REF = 146, LEAD_REF_PEN = 128;      // 2026-12-22（2 回め）: いけすの海の海の上の速さ ／ 距離のメーターが開きも詰まりもしない速さ（ふつう ／ いけすの海）
  var WALL = -1.5, SAND = 1.95, DEEP = 3.3;      // 山側の壁 ／ 砂浜と海のさかい ／ 沖（これより右へは行けない）
  var LANE = [-0.64, 0, 0.64, 1.45, 2.5];        // 道の 3 本・砂浜・海
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', hinata: '#ffd84a', oite: '#ff7a8e' }, NM = { kurenai: '紅', aoi: '蒼', saki: '大倉', hinata: 'ひなた', oite: '追っ手' };
  // 操作の表（すること・キーボード・タッチのボタン・パッド。61_kit.js の U.keys）
  var KEYS = [['加速／減速', '↑ ／ ↓', '自動 ／ 減速', 'スティック ↑ ／ ↓'], ['かじ', '← →', '◀ ▶', 'スティック ← →'], ['ホップ（低い柵・機雷）', 'Space', '跳ぶ', 'A'], ['斬る（紅が左・蒼が右）', 'J', '斬る', 'X'], ['ブースト（電池）', 'Shift / L', 'ターボ', 'B / RT'], ['紅蒼交錯', 'F', '交錯', 'Y'], ['修理', '1', '薬', '十字 ↑'], ['紅い帯', '加速板']];
  var Z = null, built = false, rng = Math.random, seedN = null, ckpt = 0, ckR = null, FIN_I = 0;
  var RIV_V = [150, 153, 156, 158, 160, 162, 164], RIV_T = [600, 1400, 2300, 3200, 4100, 5000, 5900], RIV_N = 7;      // 先まわりの隊: 速さと、平均 176 で走ったときに追いつくコマ数
  var cv = null, gx = null, SPR = {}, CRAFT = null, FAR = null, BG = null, FACE = {};

  function can(w, h) { var c = R.mk ? R.mk(w, h) : document.createElement('canvas'); c.width = w; c.height = h; var g = c.getContext('2d'); g.imageSmoothingEnabled = false; return [c, g]; }
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function ease(a, b, t) { return a + (b - a) * ((-Math.cos(t * PI) / 2) + 0.5); }
  function evDone(tk, name) { if (!tk || !tk.lines) return false; for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }

  // ================================================================ 道（区間の列）
  // 区間: name = 画面に出す名前、zone = 見た目（0 港 / 1 海ぞいの道 / 2 砂浜 / 3 いけすの海 / 4 河口）
  var SECS = [
    { key: 'port', name: '海潟の港', sub: 'KAIGATA', zone: 0 },
    { key: 'coast', name: '垂水の海ぞい', sub: 'TARUMIZU COAST', zone: 1 },
    { key: 'beach', name: '浜平の浜', sub: 'HAMABIRA', zone: 2 },
    { key: 'pens', name: 'いけすの海', sub: 'FISH PENS', zone: 3 },
    { key: 'mouth', name: 'まさかり海岸へ', sub: 'TO MASAKARI BEACH', zone: 4 }
  ];
  var SEG = [], LEN = 0, GOAL = 0, M = {}, OBS0 = [], EVT = [], RAMP_I = 0;
  function lastC() { return SEG.length ? SEG[SEG.length - 1].curve : 0; }
  function addSeg(curve, y, zone) {
    var n = SEG.length, y0 = n ? SEG[n - 1].p2.w.y : 0;
    SEG.push({ i: n, curve: curve, zone: zone, spr: [], p1: { w: { y: y0, z: n * SEGL }, c: {}, s: {} }, p2: { w: { y: y, z: (n + 1) * SEGL }, c: {}, s: {} }, clip: H, closed: false, ramp: false, gap: false, boost: null });
  }
  function road(n, curve, zone) {
    n = Math.round(n * 1.2);      // 速くしたぶん、道をのばす
    var e = Math.min(30, Math.floor(n / 4)), i;
    for (i = 0; i < n; i++) {
      var c = i < e ? ease(0, curve, i / e) : i >= n - e ? ease(curve, 0, (i - (n - e)) / e) : curve;
      addSeg(c, Math.sin(SEG.length / 31) * 60 * Math.min(1, i / 20, (n - 1 - i) / 20), zone);
    }
  }
  function ob(kind, seg, x, o) { var e = { kind: kind, z: seg * SEGL + 100, x: x }; for (var k in (o || {})) e[k] = o[k]; OBS0.push(e); return e; }
  function ev(kind, seg, o) { var e = { kind: kind, s: seg }; for (var k in (o || {})) e[k] = o[k]; EVT.push(e); }
  function closeRoad(a, b) { for (var i = a; i < b; i++) if (SEG[i]) SEG[i].closed = true; ob('wall', a, -0.25, { w: 1.3, hgt: 9999 }); }
  // 物の形: w = 横の半分の幅（道の半分 = 1）、hgt = これより高く浮いていれば当たらない、hp = 斬ってこわせる回数（0 = こわせない）
  var KIND = {
    truck: { w: 0.3, hgt: 420, hp: 0, dmg: 16 }, barr: { w: 0.34, hgt: 96, hp: 1, dmg: 10 }, mine: { w: 0.2, hgt: 80, hp: 1, dmg: 14 }, cont: { w: 0.36, hgt: 600, hp: 0, dmg: 16 },
    pen: { w: 0.36, hgt: 60, hp: 0, dmg: 12 }, boat: { w: 0.3, hgt: 260, hp: 0, dmg: 14 }, tetra: { w: 0.3, hgt: 260, hp: 0, dmg: 12 }, drum: { w: 0.2, hgt: 110, hp: 1, dmg: 8 }, wall: { w: 1.3, hgt: 9999, hp: 0, dmg: 18 }
  };
  function course() {
    var r = R.rng ? R.rng(5303) : Math.random, i, s, k;
    SEG = []; OBS0 = []; EVT = []; M = {};
    // --- 0 港: まっすぐ出て、ゆるい左右
    M.port = 0; road(120, 0, 0); road(180, 1.6, 0); road(160, -1.4, 0); road(140, 0.8, 0);
    // --- 1 海ぞいの道
    M.coast = SEG.length; road(160, 0, 1); road(260, -2.2, 1); road(200, 2.6, 1); road(240, -1.2, 1); road(220, 2.0, 1); road(180, -2.6, 1);
    // --- 2 砂浜（道がふさがれて、浜へ出る）
    M.beach = SEG.length; road(200, 0.6, 2); road(260, -1.8, 2); road(240, 2.4, 2); road(220, -0.8, 2); road(200, 1.4, 2);
    // --- 3 いけすの海
    M.pens = SEG.length; road(220, -1.0, 3); road(280, 1.8, 3); road(260, -2.4, 3); road(240, 1.2, 3); road(220, -0.6, 3);
    // --- 4 河口: 追いこみ → スロープ → 河口を跳びこえる
    M.mouth = SEG.length; road(240, 1.6, 4); road(220, -2.0, 4); road(200, 0.6, 4); road(120, 0, 4);
    RAMP_I = SEG.length; var c0 = lastC();
    for (i = 0; i < 6; i++) { addSeg(c0, 70 * (i + 1), 4); SEG[SEG.length - 1].ramp = true; }
    for (i = 0; i < 26; i++) { addSeg(0, -30, 4); SEG[SEG.length - 1].gap = true; }
    M.land = SEG.length; for (i = 0; i < 6; i++) addSeg(0, 0, 4);
    road(260, 0.5, 4);
    LEN = SEG.length * SEGL; GOAL = (M.land + 40) * SEGL; FIN_I = RAMP_I - 70;
    SECS[0].a = M.port; SECS[1].a = M.coast; SECS[2].a = M.beach; SECS[3].a = M.pens; SECS[4].a = M.mouth;

    // --- 置くもの。列（row）ごとに、5 本の筋（LANE）のうち、どこをふさぐか。道の 3 本を全部ふさぐ列は作らない（ふさがれた道の区間は別）
    function rowAt(sg, zone) {
      var u = r(), l1 = (r() * 3) | 0, l2 = (l1 + 1 + ((r() * 2) | 0)) % 3;
      if (SEG[sg].closed) {      // 道がふさがれている: 砂浜（1.5）と海（2.25・2.95）の 3 本の筋のうち、1 本か 2 本をふさぐ（かならず 1 本はあく）
        var CL = [1.5, 2.25, 2.95], c1 = (r() * 3) | 0, c2 = (c1 + 1 + ((r() * 2) | 0)) % 3, two = u < 0.55;
        [c1, two ? c2 : -1].forEach(function (c, n) {
          if (c < 0) return;
          if (c === 0) ob(r() < 0.5 ? 'tetra' : 'drum', sg + n * 3, CL[0] + (r() - 0.5) * 0.2, {});
          else ob(zone === 3 && r() < 0.7 ? 'pen' : 'boat', sg + n * 3, CL[c] + (r() - 0.5) * 0.1, {});
        });
        return;
      }
      if (zone === 0) { if (u < 0.5) ob('cont', sg, LANE[l1], {}); else if (u < 0.8) { ob('drum', sg, LANE[l1], {}); ob('drum', sg, LANE[l2], {}); } else ob('barr', sg, LANE[l1], {}); return; }
      if (u < 0.34) ob('truck', sg, LANE[l1], { v: 114 + r() * 14 });
      else if (u < 0.56) { ob('barr', sg, LANE[l1], {}); if (r() < 0.6) ob('barr', sg, LANE[l2], {}); }
      else if (u < 0.74) { ob('mine', sg, LANE[l1], {}); ob('mine', sg + 5, LANE[l2], {}); }
      else if (u < 0.88) { ob('truck', sg, LANE[l1], { v: 110 + r() * 12 }); ob('drum', sg + 4, LANE[l2], {}); }
      else ob('drum', sg, LANE[l1], {});
    }
    // ふさがれた道（さきに決める）
    closeRoad(M.beach + 150, M.beach + 420); closeRoad(M.beach + 640, M.beach + 900);
    closeRoad(M.pens + 120, M.pens + 520); closeRoad(M.pens + 700, M.pens + 1060);
    closeRoad(M.mouth + 150, M.mouth + 330);
    var gapN = [46, 40, 36, 34, 34];
    for (k = 0; k < 5; k++) { var a = SECS[k].a + (k === 0 ? 90 : 40), b = (k < 4 ? SECS[k + 1].a : RAMP_I - 110) - 30; for (s = a; s < b; s += gapN[k] + ((r() * 12) | 0)) rowAt(s, SECS[k].zone); }
    // ふさがれた道の手前 100 区間は、道の上をあける（浜へ出る間）
    OBS0 = OBS0.filter(function (o) { if (o.kind === 'wall' || o.x > 1.1) return true; var sg = Math.floor(o.z / SEGL); for (var q = 1; q <= 100; q++) if (SEG[sg + q] && SEG[sg + q].closed && !SEG[sg].closed) return false; return true; });
    // 2026-12-22（2 回め）: いけすの海の、ふさがれた道のわき（砂浜・海）の物を、3 つに 1 つほど減らす（乱数の並びは変えないので、ほかの区間の置き方と加速板の場所はそのまま）
    OBS0 = OBS0.filter(function (o) { var sg = Math.floor(o.z / SEGL), q = SEG[sg]; return !(q && q.zone === 3 && q.closed && o.x > 1.1 && hash(sg * 7 + 3) < 0.34); });
    OBS0.forEach(function (o) { var K = KIND[o.kind]; o.w = o.w || K.w; o.hgt = o.hgt || K.hgt; o.hp = K.hp; o.dmg = K.dmg; });
    OBS0.sort(function (p, q) { return p.z - q.z; });
    // --- 追っ手（うしろから来る）
    function pack(sg, list) { list.forEach(function (kd, n) { ev(kd, sg + n * 26, {}); }); }
    pack(M.port + 300, ['chaser']); pack(M.port + 520, ['chaser', 'chaser']);
    pack(M.coast + 120, ['chaser', 'gunner']); pack(M.coast + 480, ['shield', 'chaser']); pack(M.coast + 860, ['gunner', 'chaser', 'chaser']);
    pack(M.beach + 60, ['chaser']); pack(M.beach + 460, ['shield', 'gunner']); pack(M.beach + 940, ['chaser', 'chaser', 'gunner']);
    pack(M.pens + 60, ['gunner']); pack(M.pens + 560, ['chaser']); pack(M.pens + 1090, ['chaser', 'gunner']);      // 2026-12-22（2 回め）: いけすの海の追っ手を 2 台へらした（前は 560 に盾つき＋ふつう、1090 にふつう・射手・盾つき）
    pack(M.mouth + 30, ['chaser', 'shield']); pack(M.mouth + 360, ['gunner', 'chaser', 'shield', 'chaser']);
    EVT.sort(function (p, q) { return p.s - q.s; });
    // --- 加速板（道の上の、紅く光る帯。踏むと、しばらく一気に速くなる）
    for (s = 150; s < RAMP_I - 150; s += 64 + ((r() * 46) | 0)) { if (SEG[s].closed || SEG[s + 8].closed) continue; var bx = LANE[(r() * 3) | 0]; for (i = 0; i < 8; i++) SEG[s + i].boost = bx; }
    for (i = 0; i < 10; i++) SEG[RAMP_I - 40 + i].boost = 0;      // スロープの手前に、かならず 1 枚
  }

  // ================================================================ 状態
  var SAY = {
    go: ['hinata', 'しっかり つかまってて！　とばすよ！'],
    steer: ['hinata', '← → でかじ、Space で、ぴょんと跳ぶよ！'],
    chaser: ['saki', 'うしろから、追っ手です！　横に並びます！'],
    ram: ['aoi', '赤く光ったら、ぶつけてくる。……今だよ、斬って！'],
    kill: ['kurenai', 'よーし、一台、ふりきった！'],
    shield: ['aoi', '盾つき。……二回、斬るよ。'],
    gunner: ['saki', 'うしろの射手が、ねらっています！　よけて！'],
    truck: ['hinata', '輸送車のうしろは、風がないの。ついて行くよ！'],
    slip: ['kurenai', 'わっ、ぐんぐん速くなる！'],
    rival: ['saki', '先まわりの隊が、前にいます！　抜いてください！'],
    pass: ['hinata', 'おっさきー！'],
    passed: ['kurenai', 'あっ、抜きかえされた！'],
    top: ['hinata', 'いちばん前！　もう、だれにも前は走らせないよ！'],
    fin: ['saki', 'まさかり海岸です！　そのまま、橋へ！'],
    pad: ['hinata', '加速板！　踏んでくよ、舌かまないでね！'],
    closed: ['saki', 'この先、道がふさがれています！　浜へ！'],
    sand: ['hinata', '浜なら、あたしの庭みたいなもんだよ！'],
    sea: ['hinata', 'この艇、海の上も走れるんだから！'],
    pens: ['saki', '養殖のいけすです！　ぶつからないで！'],
    far: ['saki', '追っ手が、近いです！　もっと速く！'],
    hurt: ['aoi', '艇が、きしんでる。……気をつけて、ひなた。'],
    wall: ['kurenai', 'いたたっ、こすってる、こすってる！'],
    low: ['hinata', 'まだまだ！　この島育ちを、なめないでよね！'],
    cross: ['aoi', '紅蒼交錯――！'],
    last: ['hinata', '橋が落ちてる。……スロープで、跳ぶよ！'],
    jump: ['kurenai', 'と、とんでるーっ！'],
    goal: ['hinata', 'へへーん、逃げ切り！'],
    caught: ['hinata', 'うそ、追いつかれた……！']
  };
  function newZ() {
    return {
      t: 0, idleT: 0, state: 'ready', paused: false, ev: 0, ob: 0, endT: 0, overT: 0, cdT: 0, slashT: 0, slashCd: 0, sec: 0,
      pos: 0, x: 0, spd: 0, alt: 0, vy: 0, air: false, airT: 0, lean: 0, crashT: 0, inv: 0, boostT: 0, turbo: false, slip: 0, slipN: 0, padN: 0, surf: 0, rivals: [], rank: RIV_N + 1, finRank: 0, passN: 0,
      hp: 100, bat: 50, cross: 0, crossT: 0, kills: 0, hits: 0, score: 0, lead: 400, caught: false, bgX: 0, windT: 0,
      foes: [], obs: [], shots: [], fx: [], pops: [], speech: null, speechCd: 0, said: {}, flash: 0, shake: 0, banner: null, slowT: 0, scene: '', sceneT: 0, sev: {}, landed: false, why: {}, warnT: 0, padT: 0, passT: 0, slipping: false
    };
  }
  function pz() { return Z.pos + PZ; }
  function segAt(z) { return SEG[clamp(Math.floor(z / SEGL), 0, SEG.length - 1)]; }
  function roadY(z) { var s = segAt(z), t = clamp((z % SEGL) / SEGL, 0, 1); return lerp(s.p1.w.y, s.p2.w.y, t); }
  function say(key, force, dur) { var L = SAY[key]; if (!L) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: L[0], text: L[1], t: dur || 110 }; Z.speechCd = (dur || 110) + 60; }
  function once(key, force) { if (Z.said[key]) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.said[key] = 1; say(key, true); }
  function pop(s, c, big) { Z.pops.push({ s: s, c: c || '#ffffff', t: 46, x: 960 + (rng() - 0.5) * 160, y: 640, big: !!big }); }
  function banner(s, sub, c, t) { Z.banner = { s: s, sub: sub || '', c: c || '#ffe04a', t: t || 120, T: t || 120 }; }
  function fxSpark(x, alt, c, n, z) { for (var i = 0; i < n; i++) { var a = rng() * PI * 2, s = 0.004 + rng() * 0.012; Z.fx.push({ k: 'spark', z: z || pz(), x: x, alt: alt, vx: Math.cos(a) * s, va: Math.sin(a) * 18 + 10, t: 0, T: 16 + (rng() * 12 | 0), c: c }); } }
  function fxBoom(z, x, alt, big) { Z.fx.push({ k: 'boom', z: z, x: x, alt: alt, t: 0, T: big ? 30 : 22, big: big }); }
  function hurt(dmg, why) {
    if (Z.inv > 0 || Z.state !== 'play' || R.Tarumi.debug.god) return false;
    dmg = R.Ease.dmg(dmg); Z.hp = Math.max(0, Z.hp - dmg); Z.hits++; Z.why[why || 'x'] = (Z.why[why || 'x'] || 0) + 1; Z.inv = 66; Z.shake = 7; Z.flash = 0.35; Z.boostT = 0; Z.slip = 0; R.snd('hurt');
    if (G.stg) G.stg.hurts = (G.stg.hurts || 0) + 1;
    if (Z.hp <= 0) { Z.state = 'over'; Z.overT = 110; Z.crashT = 999; R.snd('explosion'); fxBoom(pz(), Z.x, 0, true); }
    else if (Z.hp < 35) once('low', true); else if (why === 'wall') once('wall'); else once('hurt');
    return true;
  }
  function crash(dmg, why) { if (Z.crashT > 0) return false; if (hurt(dmg || 14, why || 'crash')) { Z.crashT = 34; Z.spd = Math.min(Z.spd, 46); Z.lead = Math.max(0, Z.lead - 18); return true; } return false; }      // 2026-12-22: 距離の減り 26 → 18

  // ================================================================ 追っ手
  function spawn(e) {
    var side = rng() < 0.5 ? -1 : 1;
    if (e.kind === 'gunner') Z.foes.push({ kind: 'gunner', z: pz() - 2600, x: clamp(Z.x + side * 0.5, -0.8, 2.6), st: 'come', t: 0, n: 0, hp: 1 });
    else Z.foes.push({ kind: 'chaser', shield: e.kind === 'shield', hp: e.kind === 'shield' ? 2 : 1, z: pz() - 2400 - rng() * 500, x: clamp(Z.x + side * 0.9, -1.2, 2.8), side: side, st: 'come', t: 0, rams: 0, spd: 0, flash: 0 });
    if (e.kind === 'gunner') once('gunner', true); else once('chaser', true);
    R.snd('whoosh');
  }
  function killFoe(e) {
    e.dead = true; Z.kills++; Z.score += e.shield ? 600 : 400; Z.bat = Math.min(100, Z.bat + 12); Z.cross = Math.min(100, Z.cross + 10); Z.lead = Math.min(600, Z.lead + 30);
    fxBoom(e.z, e.x, 60, false); fxSpark(e.x, 70, '#ff7a8e', 14, e.z); R.snd('explosion'); pop('ふりきった！', '#ffe98a', true); once('kill');
  }
  function updFoes() {
    var P = pz(), play = Z.state === 'play';
    Z.foes.forEach(function (e) {
      var dz = e.z - P; e.t++; if (e.flash > 0) e.flash--;
      if (e.kind === 'gunner') {
        var want = -1500;
        e.z += Z.spd + clamp((want - dz) * 0.05, -30, 40);
        e.x += clamp((clamp(Z.x, -0.8, 2.6) - e.x) * 0.02, -0.01, 0.01);
        if (play && dz > -1700 && e.t > 50 && e.t % 84 === 0 && e.n < 3) { e.n++; Z.shots.push({ z: e.z + 200, x: e.x, v: 44, t: 0 }); R.snd('enemy_shot'); }
        if (e.n >= 3 && e.t % 84 === 60) e.leave = true;
        if (e.leave) { e.z -= 60; if (dz < -3600) e.dead = true; }
        return;
      }
      var tx = Z.x + e.side * 0.62;
      // 2026-12-22: 追っ手は CHASE_V より速く走れない。こちらがブーストすると引きはなせる（並んでいても、うしろへ落ちたら、また追いかけ直し）
      if (e.st === 'come') { e.z += Math.min(Z.spd + clamp((-40 - dz) * 0.04, 4, 24), CHASE_V); e.x += clamp((tx - e.x) * 0.05, -0.02, 0.02); if (dz > -160) { e.st = 'side'; e.t = 0; if (e.shield) once('shield'); } }
      else if (e.st === 'side') { e.z += Math.min(Z.spd + clamp((-20 - dz) * 0.08, -30, 30), CHASE_V); e.x += clamp((tx - e.x) * 0.08, -0.03, 0.03); if (dz < -700) { e.st = 'come'; e.t = 0; } else if (e.t > (e.rams ? 64 : 96)) { e.st = 'warn'; e.t = 0; R.snd('lock'); once('ram'); } }
      else if (e.st === 'warn') { e.z += Math.min(Z.spd + clamp((-20 - dz) * 0.08, -30, 30), CHASE_V); e.x += clamp((tx - e.x) * 0.08, -0.03, 0.03); e.flash = 4; if (dz < -700) { e.st = 'come'; e.t = 0; } else if (e.t > 30) { e.st = 'ram'; e.t = 0; e.vx = -e.side * 0.06; } }
      else if (e.st === 'ram') {
        e.z += Z.spd; e.x += e.vx;
        if (play && Math.abs(e.x - Z.x) < 0.3 && Math.abs(dz) < 420 && Z.alt < 120) { if (hurt(10, 'ram')) { Z.x = clamp(Z.x - e.side * 0.35, WALL + 0.1, DEEP - 0.1); Z.spd *= 0.86; fxSpark(Z.x, 60, '#ffffff', 10); R.snd('hit_heavy'); } e.st = 'back'; e.t = 0; e.rams++; }
        else if (e.t > 22) { e.st = 'back'; e.t = 0; e.rams++; }
      }
      else if (e.st === 'back') { e.z += Math.min(Z.spd, CHASE_V) - 8; e.x += clamp((tx + e.side * 0.3 - e.x) * 0.06, -0.03, 0.03); if (e.t > 40) { if (e.rams >= 2) e.leave = true; else { e.st = 'come'; e.t = 0; } } }      // 体当たりは 2 回まで（前は 3 回）
      if (e.leave) { e.z -= 50; if (dz < -3400) e.dead = true; }
      else if (play && dz < -3600) { e.dead = true; Z.kills++; Z.score += 300; Z.lead = Math.min(600, Z.lead + 20); pop('ふりきった！', '#bff6ff', true); R.snd('dash'); }      // 速さで、うしろへ置き去りにした
      e.x = clamp(e.x, WALL + 0.2, DEEP);
      if (Z.spd < 60 && e.st !== 'ram' && dz > 600) e.z = P + 600;      // こちらが止まりかけても、前へ飛んで行かない
    });
    Z.foes = Z.foes.filter(function (e) { return !e.dead; });
  }
  function initRivals(fromCk) {
    var P = pz();
    Z.rivals = [];
    for (var i = 0; i < RIV_N; i++) {
      var c = fromCk && ckR ? ckR[i] : null;
      Z.rivals.push({ id: i, v: RIV_V[i], z: P + (c ? c.dz : (176 - RIV_V[i]) * RIV_T[i]), x: c ? c.x : LANE[i % 3], tx: LANE[i % 3], t: i * 37, stun: 0, ahead: true, out: !!(c && c.out) });
    }
    Z.rivals.forEach(function (r) { r.ahead = r.z > P; });
    Z.rank = 1 + Z.rivals.filter(function (r) { return r.ahead; }).length;
  }
  function updRivals() {
    var P = pz(), play = Z.state === 'play', n = 0;
    Z.rivals.forEach(function (r) {
      if (r.out) { if (r.ahead) n++; return; }
      var sg = segAt(r.z), dz = r.z - P, v = r.v;
      r.t++;
      if (r.stun > 0) { r.stun--; v *= 0.7; }
      if (dz < -2200) v += 18; else if (dz > 40000) v -= 6;      // 抜かれても、くらいついて来る ／ 先頭は、はなれすぎない
      if (Z.state !== 'play') v = Z.state === 'count' || Z.state === 'ready' ? 0 : v * 0.6;
      if (sg.closed || segAt(r.z + 20 * SEGL).closed) r.tx = 1.5 + (r.id % 2) * 0.75;
      else if (r.t % 150 === 0 || r.tx > 1.1) r.tx = LANE[(r.id + ((r.t / 150) | 0)) % 3];
      if (!sg.closed && dz > 300 && dz < 2400 && Math.abs(Z.x) < 1 && r.stun <= 0) r.tx = clamp(Z.x, -0.64, 0.64);      // うしろに付かれたら、前をふさぎに来る（ゆっくり。切り返せば抜ける）
      r.x += clamp((r.tx - r.x) * 0.06, -0.012, 0.012);
      r.z += v;
      if (play && dz > 260 && dz < 2400 && Math.abs(r.x - Z.x) < 0.3 && !Z.air) Z.slipping = true;
      if (play && Math.abs(dz) < 260 && Math.abs(r.x - Z.x) < 0.34 && Z.alt < 140 && Z.spd > v && Z.crashT <= 0) {
        if (hurt(6, 'rival')) { fxSpark(Z.x, 60, '#ffffff', 8); R.snd('hit_heavy'); }
        Z.spd *= 0.84; Z.x = clamp(Z.x + (Z.x >= r.x ? 1 : -1) * 0.3, WALL + 0.1, DEEP - 0.1); r.stun = Math.max(r.stun, 20);
      }
      var ah = r.z > P;
      if (play && ah !== r.ahead && !Z.finRank) {
        if (!ah) { Z.passN++; Z.bat = Math.min(100, Z.bat + 8); Z.cross = Math.min(100, Z.cross + 5); Z.score += 500; R.snd('rankup'); Z.passT = 50; Z.windT = 14; if (Z.passN === 1) say('pass', true, 70); }
        else { R.snd('deny'); pop('抜かれた！', '#ff9ab0', true); once('passed'); }
      }
      r.ahead = ah;
      if (r.ahead) n++;
      if (r.z > FIN_I * SEGL) r.out = true;      // ゴールの線を越えたら、わきへそれて止まる（橋が落ちているので、その先へは行かない）
    });
    if (!Z.finRank) { var old = Z.rank; Z.rank = n + 1; if (play && Z.rank === 1 && old > 1) once('top', true); }
  }
  function updShots() {
    var P = pz();
    Z.shots.forEach(function (s) {
      var z0 = s.z; s.t++; s.z += Z.spd + s.v;
      if (Z.state === 'play' && z0 <= P && s.z > P && Math.abs(s.x - Z.x) < 0.27 && Z.alt < 90) { s.dead = true; if (hurt(9, 'shot')) fxSpark(Z.x, 60, '#fff4c0', 10); }
      if (s.z > P + 9000 || s.t > 400) s.dead = true;
    });
    Z.shots = Z.shots.filter(function (s) { return !s.dead; });
  }
  // ================================================================ 置いてある物
  function updObs() {
    var P = pz(), lim = P + DRAWD * SEGL * 0.8, play = Z.state === 'play';
    while (Z.ob < OBS0.length && OBS0[Z.ob].z < lim) { var o0 = OBS0[Z.ob++], o = {}; for (var k in o0) o[k] = o0[k]; if (o.z > P + 1500) Z.obs.push(o); }
    Z.slipping = false;
    Z.obs.forEach(function (o) {
      var z0 = o.z; if (o.v) { o.z += o.v; if (o.z > (RAMP_I - 50) * SEGL) { o.dead = true; return; } }      // 輸送車は、落ちた橋の手前で止まる（スロープの前はあける）
      var dz = o.z - P;
      if (o.kind === 'truck' && play && !Z.air && dz > 260 && dz < 2400 && Math.abs(o.x - Z.x) < 0.3) Z.slipping = true;
      if (!o.near && play && dz < 0 && dz > -300 && Math.abs(o.x - Z.x) < o.w + 0.5 && Math.abs(o.x - Z.x) >= o.w + 0.24 && Z.spd > 120 && o.kind !== 'wall') { o.near = true; Z.bat = Math.min(100, Z.bat + 5); Z.score += 100; Z.windT = 12; pop('NEAR MISS', '#bff6ff'); }
      if (play && !o.hit && z0 - (P - Z.spd) > 0 && dz <= 60 && dz > -260) {
        var hw = o.w + 0.2;
        if (Math.abs(o.x - Z.x) < hw && Z.alt < o.hgt) {
          o.hit = true;
          if (crash(o.dmg, o.kind)) { fxSpark(Z.x, 60, '#ffffff', 12); R.snd('hit_heavy'); if (o.kind === 'mine') { fxBoom(o.z, o.x, 30, true); o.dead = true; R.snd('explosion'); } if (o.kind === 'barr' || o.kind === 'drum') o.dead = true; }
          if (o.kind === 'wall') { Z.x = 1.25; }      // ふさがれた道の壁: 浜の方へ押し出す
          else if (o.kind === 'truck' || o.kind === 'cont' || o.kind === 'boat' || o.kind === 'pen' || o.kind === 'tetra') Z.x += (Z.x >= o.x ? 1 : -1) * (hw - Math.abs(o.x - Z.x) + 0.05);
        }
      }
      if (dz < -PZ - 400) o.dead = true;
    });
    Z.obs = Z.obs.filter(function (o) { return !o.dead; });
  }
  function slash() {
    var P = pz(), hit = false;
    Z.slashT = 12; Z.slashCd = 18; R.snd(['slash_red1', 'slash_blue1', 'slash_red2', 'slash_blue2'][Z.t % 4]);
    Z.foes.forEach(function (e) {
      var dz = e.z - P; if (e.kind !== 'chaser' || e.dead) return;
      if (dz > -700 && dz < 700 && Math.abs(e.x - Z.x) < 0.95) {
        hit = true;
        if (e.hp > 1) { e.hp--; e.shield = false; e.st = 'back'; e.t = 0; e.x += e.side * 0.25; fxSpark(e.x, 90, '#ffd0d8', 10, e.z); R.snd('guard'); pop('盾をくだいた！', '#ffd0d8'); }
        else killFoe(e);
      }
    });
    Z.rivals.forEach(function (r) { var dz = r.z - P; if (r.out || r.stun > 0) return; if (dz > -700 && dz < 800 && Math.abs(r.x - Z.x) < 0.95) { hit = true; r.stun = 100; r.x = clamp(r.x + (r.x >= Z.x ? 0.35 : -0.35), -1.3, 2.9); fxSpark(r.x, 80, '#ffe98a', 10, r.z); R.snd('guard'); pop('はじいた！', '#ffe98a'); } });
    Z.obs.forEach(function (o) {
      var d = o.z - P; if (!o.hp || o.dead) return;
      if (d > 0 && d < 1100 && Math.abs(o.x - Z.x) < 0.62) { o.dead = true; hit = true; Z.score += 150; pop('150', '#ffe98a'); if (o.kind === 'mine') { fxBoom(o.z, o.x, 30, false); R.snd('explosion'); } else { fxSpark(o.x, 70, '#ffb070', 12, o.z); R.snd('hit_heavy'); } }
    });
    Z.shots.forEach(function (s) { var d = s.z - P; if (d > -500 && d < 300 && Math.abs(s.x - Z.x) < 0.5) { s.dead = true; hit = true; fxSpark(s.x, 60, '#fff4c0', 8, s.z); } });
    if (hit) Z.cross = Math.min(100, Z.cross + 3);
  }
  function useCross() {
    if (Z.cross < 100) { R.snd('deny'); return; }
    var P = pz(); Z.cross = 0; Z.crossT = 50; Z.flash = 0.7; Z.shake = 8; R.snd('cross');
    Z.foes.forEach(function (e) { if (e.kind === 'chaser') killFoe(e); else e.dead = true; });
    Z.shots.forEach(function (s) { s.dead = true; });
    Z.rivals.forEach(function (r) { if (!r.out && r.z > P - 1500 && r.z < P + 9000) { r.stun = 160; fxSpark(r.x, 80, '#ffb8e6', 10, r.z); } });
    Z.obs.forEach(function (o) { if (o.hp && o.z > P && o.z < P + 9000) { o.dead = true; fxSpark(o.x, 60, '#ffb8e6', 8, o.z); } });
    say('cross', true, 60);
  }
  function usePotion() {
    var p = G.pl; if (!(p.potions > 0) || Z.hp >= 100) { R.snd('deny'); return; }
    p.potions--; Z.hp = Math.min(100, Z.hp + 50); R.snd('potion'); pop('修理 +50', '#9dffb0');
  }

  // ================================================================ 浮き艇
  function surfOf(x, s) { return x < -1.02 ? 1 : x <= 1.02 ? (s.closed ? 5 : 0) : (s.zone === 0 ? 2 : x < SAND ? 2 : 3); }      // 0 道 / 1 路肩 / 2 砂浜（港では岸壁）/ 3 海 / 5 ふさがれた道
  function updCraft() {
    var play = Z.state === 'play', target = VCRUISE, steer = 0, seg0 = segAt(pz()), P;
    if (Z.inv > 0) Z.inv--;
    if (play && Z.crashT <= 0) {
      if (I.down.up || (I.touchOn && !I.down.down)) target = VMAX; else if (I.down.down) target = VSLOW;      // タッチでは、いつも加速（▼ で減速。2026-12-07 の決まり）
      if (I.down.left) steer = -1; else if (I.down.right) steer = 1;
      if (I.down.dash && Z.bat > 0) { target = VTURBO; Z.bat = Math.max(0, Z.bat - 0.2); Z.turbo = true; }      // 2026-12-22: 電池の減り 0.3 → 0.2、たまり 0.025 → 0.05
      else { Z.turbo = false; if (Z.spd > VMAX * 0.85 && Z.bat < 100) Z.bat = Math.min(100, Z.bat + 0.05); }
      if (I.hit.jump && !Z.air) { Z.vy = 27; Z.air = true; Z.airT = 0; R.snd('jump'); }
      if (I.hit.attack && Z.slashCd <= 0) slash();
      if (I.hit.cross || I.hit.special) useCross();
      if (I.hit.potion) usePotion();
    } else if (!play) { target = Z.state === 'count' ? 0 : 0; Z.turbo = false; }
    // 風よけ（輸送車のうしろ）
    if (play && Z.slipping) { Z.slip++; if (Z.slip === 14) { Z.slipN++; pop('SLIPSTREAM', '#bff6ff', true); R.snd('dash'); once('slip'); } if (Z.slip >= 14) { target = Math.max(target, VSLIP); Z.bat = Math.min(100, Z.bat + 0.5); Z.boostT = Math.max(Z.boostT, SLIP_T); } else once('truck'); }
    else Z.slip = Math.max(0, Z.slip - 2);
    if (play && !Z.air && seg0.boost !== null && !seg0.closed && Math.abs(Z.x - seg0.boost) < 0.3) { if (Z.padT < PAD_T - 20) { R.snd('dash'); pop('BOOST!', '#ff9ab0', true); Z.padN++; Z.flash = Math.max(Z.flash, 0.22); Z.shake = Math.max(Z.shake, 4); once('pad'); } Z.boostT = PAD_T; Z.padT = PAD_T; }      // 2026-12-22: 効き目 64 → 120 コマ
    if (Z.padT > 0) Z.padT--;
    if (Z.boostT > 0) { Z.boostT--; target = Math.max(target, Z.padT > 0 ? VTURBO : VSLIP); }
    Z.surf = surfOf(Z.x, seg0);
    if (!Z.air) {
      var cap = Z.surf === 1 ? VSHOULDER : Z.surf === 2 ? VSAND : Z.surf === 3 ? (seg0.zone === 3 ? VSEA_PEN : VSEA) : Z.surf === 5 ? 84 : 999;      // いけすの海では、海の上も少し速い
      if (Z.turbo || Z.boostT > 0) cap += 34;
      target = Math.min(target, cap);
      if (Z.surf === 5 && Z.spd > 94) Z.shake = Math.max(Z.shake, 2.5);
    }
    if (Z.crashT > 0) { Z.crashT--; target = 40; if (Z.crashT === 0) Z.inv = 50; }
    if (Z.state === 'goal' || Z.state === 'done') target = 0;
    if (!Z.air) Z.spd += (target - Z.spd) * (target > Z.spd ? (Z.padT > 0 ? 0.14 : Z.boostT > 0 || Z.turbo ? 0.08 : 0.036) : 0.05);
    if (Z.state === 'goal' || Z.state === 'done') Z.spd *= 0.95;
    var k = Z.spd / VMAX, seg = segAt(pz());
    Z.x += steer * (0.024 + 0.022 * Math.min(1, k)) * (Z.air ? 0.7 : 1);
    Z.x -= seg.curve * 0.0016 * k * k * 1.5;
    if (Z.x < WALL) { Z.x = WALL; Z.spd *= 0.97; Z.shake = Math.max(Z.shake, 3); if (play && Z.t % 30 === 0) { hurt(3, 'wall'); fxSpark(Z.x, 40, '#ffd890', 6); } }
    if (Z.x > DEEP) { Z.x = DEEP; }
    Z.lean += ((steer * 0.16) + seg.curve * -0.018 * k - Z.lean) * 0.2;
    Z.bgX -= seg.curve * k * 0.55;
    var g0 = roadY(pz()); Z.pos += Z.spd; P = pz(); var g1 = roadY(P), sP = segAt(P);
    var by = g0 + Z.alt + Z.vy; Z.vy -= GRAV;
    if (by <= g1) {
      if (Z.air && Z.airT > 40 && !Z.landed && sP.i >= M.land) { Z.landed = true; Z.shake = 8; R.snd('land'); pop('BIG AIR!', '#ff9ae0', true); }
      else if (Z.air && Z.airT > 10) R.snd('land');
      Z.alt = 0; Z.air = false; Z.airT = 0; Z.vy = 0;
      if (sP.ramp && Math.abs(Z.x) < 1.05) { Z.spd = Math.max(Z.spd, 150); Z.vy = 30 + Z.spd * 0.15; Z.air = true; Z.airT = 0; if (!Z.said.jump) { Z.said.jump = 1; say('jump', true); R.snd('rankup'); Z.slowT = 30; } }
    } else { Z.alt = by - g1; if (Z.alt > 6 && !Z.air) { Z.air = true; Z.airT = 0; } if (Z.air) Z.airT++; }
    if (Z.air && Z.vy < -60) Z.vy = -60;
    // 河口: 地面にいると落ちる（スロープの手前へもどる）
    if (play && !Z.air && sP.gap) { if (crash(15, 'fall')) { Z.flash = 0.6; Z.shake = 10; R.snd('splash'); } Z.pos = (RAMP_I - 60) * SEGL - PZ; Z.x = 0; Z.spd = 110; }
    if (play && !Z.air && sP.ramp && Math.abs(Z.x) >= 1.05 && sP.i > RAMP_I + 3) { Z.pos = (RAMP_I - 60) * SEGL - PZ; Z.x = 0; Z.spd = 110; crash(10, 'fall'); }
  }
  function updFx() {
    Z.fx.forEach(function (p) { p.t++; p.x += p.vx || 0; p.alt += p.va || 0; if (p.k === 'spark') p.va -= 2.5; });
    var P = Z.pos; Z.fx = Z.fx.filter(function (p) { return p.t < p.T && p.z > P; });
    Z.pops.forEach(function (p) { p.t--; p.y -= 1.6; }); Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
  }

  // ================================================================ 1 コマ
  function hasTalk(k) { var L2 = R.TALKS && R.TALKS[k]; return !!(L2 && L2.length && R.beginTalk); }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function step() {
    var P, si, k;
    Z.t++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.passT > 0) Z.passT--;
    if (Z.slashT > 0) Z.slashT--; if (Z.slashCd > 0) Z.slashCd--; if (Z.crossT > 0) Z.crossT--; if (Z.windT > 0) Z.windT--;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.85;
    if (Z.state === 'count') { Z.cdT++; if (Z.cdT % 50 === 1 && Z.cdT < 150) R.snd('select'); if (Z.cdT === 150) { Z.state = 'play'; R.snd('start'); say('go', true, 90); } }
    if (Z.state === 'play' || Z.state === 'goal' || Z.state === 'over' || Z.state === 'count') {
      P = pz();
      while (Z.ev < EVT.length && EVT[Z.ev].s * SEGL < P) { var e = EVT[Z.ev++]; if (Z.state === 'play') spawn(e); }
      updCraft(); updFoes(); updShots(); updObs(); updRivals();
    }
    updFx();
    P = pz(); si = P / SEGL;
    if (Z.state === 'play') {
      // 追っ手との距離
      var beside = 0; Z.foes.forEach(function (e2) { if (e2.kind === 'chaser' && e2.st !== 'come' && !e2.leave) beside++; });
      var dl = (Z.spd - (segAt(P).zone === 3 ? LEAD_REF_PEN : LEAD_REF)) * 0.007 - beside * 0.06; Z.lead = clamp(Z.lead + (dl < 0 ? dl * R.Ease.chase() : dl), 0, 600);      // 並ばれているあいだは、うしろの本隊も詰めてくる（2026-12-22: 前は (Z.spd - 164) * 0.006 - beside * 0.12。いまは砂浜でも少し開き、海の上でもあまり詰まらない。いけすの海では、うしろの本隊も、いけすと小舟をよけて遠回りする）
      if (Z.lead < 130) { if (Z.t % 200 === 1) say('far', true, 80); }
      if (Z.lead <= 0 && !R.Tarumi.debug.god) { Z.caught = true; Z.state = 'over'; Z.overT = 120; Z.crashT = 999; R.snd('deny'); say('caught', true, 110); }
      for (k = SECS.length - 1; k > Z.sec; k--) if (si >= SECS[k].a) { Z.sec = k; ckpt = k; ckR = Z.rivals.map(function (r) { return { dz: r.z - P, x: r.x, out: r.out }; }); banner(SECS[k].name, SECS[k].sub, '#bff6ff'); R.snd('checkpoint'); if (k === 4) { R.bgm('boss'); } break; }
      if (Z.t === 200) once('steer', true);
      if (Z.t === 420) once('rival', true);
      if (!Z.finRank && si >= FIN_I) { Z.finRank = Z.rank; banner('FINISH　' + Z.rank + ' 位', 'MASAKARI BEACH', Z.rank === 1 ? '#ffe04a' : '#bff6ff', 130); R.snd('finish'); Z.flash = 0.5; say('fin', true, 100); }
      var ahead = segAt(P + 100 * SEGL);
      if (ahead.closed && !segAt(P).closed) { if (!Z.warnT) { Z.warnT = 150; R.snd('siren'); say(ahead.zone === 3 ? 'pens' : 'closed', true, 100); } }
      if (Z.warnT > 0) Z.warnT--;
      if (Z.surf === 2 && segAt(P).zone === 2) once('sand'); if (Z.surf === 3) once('sea');
      if (si > RAMP_I - 150) once('last', true);
      if (si >= M.land + 6 && !Z.air) { Z.state = 'goal'; Z.endT = 80; Z.shots = []; Z.foes = []; Z.flash = 0.8; R.snd('finish'); banner('逃げ切った！', 'ESCAPED', '#ffe04a', 200); say('goal', true, 140); }
    }
    if (Z.state === 'goal' && Z.spd < 1.5 && --Z.endT <= 0) {
      Z.state = 'done'; Z.scene = 'end';
      if (hasTalk('tarumi_end')) R.beginTalk('tarumi_end', { mid: true, onEnd: clear }); else clear();
    }
    if (Z.state === 'over' && --Z.overT <= 0) { Z.state = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); }
  }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key; Z.sceneT++;
    if (key === 'tarumi') { Z.scene = 'start'; if (evDone(tk, 'alarm') && !Z.sev.alarm) { Z.sev.alarm = Z.sceneT; R.snd('siren'); } if (evDone(tk, 'craft') && !Z.sev.craft) { Z.sev.craft = Z.sceneT; R.snd('whoosh'); } if (evDone(tk, 'ride') && !Z.sev.ride) { Z.sev.ride = Z.sceneT; R.snd('jump'); } }
    else if (key === 'tarumi_end') { Z.scene = 'end'; if (evDone(tk, 'bottle') && !Z.sev.bottle) { Z.sev.bottle = Z.sceneT; R.snd('hoshi_get'); } }
  }

  // ================================================================ 絵（小さな物。1 回だけ作る）
  function paintC(Wd, Hd, f) { var a = can(Wd, Hd); f(a[1]); return a[0]; }
  function outline(c) {
    var g2 = c.getContext('2d'), w = c.width, h = c.height, im = g2.getImageData(0, 0, w, h), d = im.data, o = new Uint8ClampedArray(d);
    for (var y = 0; y < h; y++) for (var x = 0; x < w; x++) { var q = (y * w + x) * 4; if (d[q + 3]) continue; if ((x > 0 && d[q - 1]) || (x < w - 1 && d[q + 7]) || (y > 0 && d[q - w * 4 + 3]) || (y < h - 1 && d[q + w * 4 + 3])) { o[q] = 18; o[q + 1] = 10; o[q + 2] = 28; o[q + 3] = 255; } }
    im.data.set(o); g2.putImageData(im, 0, 0); return c;
  }
  function buildSmall() {
    function R4(g2, c, x, y, w, h) { g2.fillStyle = c; g2.fillRect(x, y, w, h); }
    SPR.truck = outline(paintC(40, 40, function (g2) {      // 帝国の輸送車（うしろ姿）
      R4(g2, '#2a2430', 4, 4, 32, 28); R4(g2, '#3a3444', 6, 6, 28, 12); R4(g2, '#4a4458', 6, 6, 28, 2); R4(g2, '#1a1620', 6, 20, 28, 10); R4(g2, '#8a1c30', 8, 22, 24, 2);
      R4(g2, '#ff3a4a', 6, 27, 5, 3); R4(g2, '#ff3a4a', 29, 27, 5, 3); R4(g2, '#ffd890', 17, 10, 6, 5); R4(g2, '#16141e', 6, 32, 8, 6); R4(g2, '#16141e', 26, 32, 8, 6); R4(g2, '#7af3ff', 12, 33, 16, 2);
    }));
    SPR.chaser = outline(paintC(34, 36, function (g2) {      // 追っ手の浮きバイク（うしろ姿）
      R4(g2, '#3a3444', 13, 2, 8, 8); R4(g2, '#8a8e9a', 14, 3, 6, 3); R4(g2, '#ff3a4a', 15, 6, 4, 1); R4(g2, '#2a2430', 10, 10, 14, 12); R4(g2, '#5a2030', 11, 12, 12, 4);
      R4(g2, '#4a4458', 3, 20, 28, 8); R4(g2, '#2a2430', 5, 22, 24, 6); R4(g2, '#ff3a4a', 6, 24, 6, 2); R4(g2, '#ff3a4a', 22, 24, 6, 2); R4(g2, '#ff9ab0', 8, 29, 4, 4); R4(g2, '#ff9ab0', 22, 29, 4, 4);
    }));
    SPR.shield = outline(paintC(34, 36, function (g2) { g2.drawImage(SPR.chaser, 0, 0); R4(g2, '#c8ccd8', 1, 8, 7, 16); R4(g2, '#e8ecf4', 2, 9, 2, 14); R4(g2, '#8a1c30', 3, 14, 4, 4); R4(g2, '#c8ccd8', 26, 8, 7, 16); R4(g2, '#e8ecf4', 27, 9, 2, 14); R4(g2, '#8a1c30', 27, 14, 4, 4); }));
    SPR.gunner = outline(paintC(34, 36, function (g2) { g2.drawImage(SPR.chaser, 0, 0); R4(g2, '#16141e', 15, 0, 4, 8); R4(g2, '#fff4c0', 15, 0, 4, 2); }));
    SPR.rival = ['#ffd040', '#7af3ff', '#9dffb0', '#ff9ae0'].map(function (c) { return outline(paintC(34, 40, function (g2) { g2.drawImage(SPR.chaser, 0, 4); R4(g2, '#6a6a74', 24, 0, 1, 14); R4(g2, c, 25, 0, 8, 6); R4(g2, c, 11, 16, 12, 3); R4(g2, c, 6, 28, 6, 2); R4(g2, c, 22, 28, 6, 2); })); });      // 先まわりの隊（旗つき）
    SPR.barr = outline(paintC(40, 16, function (g2) { for (var i = 0; i < 5; i++) { R4(g2, i % 2 ? '#ffd040' : '#2a2430', 2 + i * 7, 3, 7, 7); } R4(g2, '#4a4458', 4, 10, 3, 5); R4(g2, '#4a4458', 33, 10, 3, 5); R4(g2, '#ff3a4a', 18, 0, 4, 3); }));
    SPR.mine = outline(paintC(16, 14, function (g2) { R4(g2, '#3a3444', 3, 5, 10, 7); R4(g2, '#5a5468', 4, 4, 8, 2); R4(g2, '#ff3a4a', 6, 1, 4, 3); R4(g2, '#16141e', 1, 8, 2, 2); R4(g2, '#16141e', 13, 8, 2, 2); }));
    SPR.mine2 = outline(paintC(16, 14, function (g2) { R4(g2, '#3a3444', 3, 5, 10, 7); R4(g2, '#5a5468', 4, 4, 8, 2); R4(g2, '#ffe0e0', 6, 1, 4, 3); R4(g2, '#16141e', 1, 8, 2, 2); R4(g2, '#16141e', 13, 8, 2, 2); }));
    SPR.cont = outline(paintC(40, 40, function (g2) { R4(g2, '#7a2030', 2, 2, 36, 36); for (var i = 0; i < 6; i++) R4(g2, '#5a1422', 5 + i * 6, 4, 2, 32); R4(g2, '#9a3040', 2, 2, 36, 3); R4(g2, '#e8d8c0', 14, 16, 12, 8); }));
    SPR.drum = outline(paintC(14, 18, function (g2) { R4(g2, '#3a5a8a', 2, 2, 10, 14); R4(g2, '#5a7aaa', 2, 2, 10, 2); R4(g2, '#2a3a5a', 2, 8, 10, 1); R4(g2, '#ffd040', 4, 10, 6, 3); }));
    SPR.boat = outline(paintC(44, 24, function (g2) { R4(g2, '#e8ecf4', 4, 12, 36, 7); R4(g2, '#2a6a9a', 4, 17, 36, 3); R4(g2, '#c8ccd8', 14, 4, 14, 8); R4(g2, '#3a5a7a', 16, 6, 10, 3); R4(g2, '#8a6a4a', 30, 1, 1, 11); R4(g2, '#ff7a3a', 6, 9, 5, 3); }));
    SPR.tetra = outline(paintC(26, 22, function (g2) { g2.fillStyle = '#a8a8b0'; g2.beginPath(); g2.moveTo(13, 1); g2.lineTo(18, 10); g2.lineTo(25, 20); g2.lineTo(17, 20); g2.lineTo(13, 14); g2.lineTo(9, 20); g2.lineTo(1, 20); g2.lineTo(8, 10); g2.closePath(); g2.fill(); R4(g2, '#c8c8d0', 11, 3, 3, 8); R4(g2, '#88888e', 14, 12, 3, 6); }));
    SPR.wall = outline(paintC(96, 26, function (g2) { R4(g2, '#4a4458', 0, 2, 96, 22); for (var i = 0; i < 8; i++) R4(g2, i % 2 ? '#ffd040' : '#2a2430', i * 12, 6, 12, 8); R4(g2, '#8a1c30', 0, 16, 96, 3); for (i = 0; i < 4; i++) R4(g2, (i % 2) ? '#ff3a4a' : '#ffe0e0', 8 + i * 26, 0, 4, 3); }));
    SPR.arrow = outline(paintC(22, 22, function (g2) { R4(g2, '#ffd040', 1, 1, 20, 14); g2.fillStyle = '#16141e'; g2.beginPath(); g2.moveTo(5, 8); g2.lineTo(13, 8); g2.lineTo(13, 4); g2.lineTo(19, 8.5); g2.lineTo(13, 13); g2.lineTo(13, 9.5); g2.lineTo(5, 9.5); g2.closePath(); g2.fill(); R4(g2, '#6a6a74', 10, 15, 2, 7); }));
    buildSide(R4);
  }
  // ---- 道ばたの木・家・港の物（2026-12-22 に、質感をつけて描き直した。部品は 61_paint.js の R.Paint。物の大きさは、前と同じ）
  function buildSide(R4) {
    var q = R.Paint, hh = q.hash, LF = ['#14301f', '#1d4228', '#2a5832', '#3e723a', '#628c44', '#a6aa5c'], LD = ['#122a22', '#1a3a2a', '#265034', '#38683c', '#547e44', '#8c9a56'], PLM = ['#16381f', '#22542c', '#357238', '#5a9244', '#a8b45c'], ROOF = ['#34343f', '#454552', '#585866', '#6c6c7a', '#8a8794'], ROOF2 = ['#5c2f28', '#753f32', '#8c503e', '#a4644c', '#c08464'];
    function wall(g2, x, y, w, h, pal, sd) { q.inShape(g2, q.tex('flat', pal, { seed: sd, a: 0.5, b: 0.3 }), g2.canvas.width, g2.canvas.height, function (z) { z.fillRect(x, y, w, h); }, 0); }
    function lit(g2, x, y, w, h) { R4(g2, '#5a4638', x - 1, y - 1, w + 2, h + 2); R4(g2, '#ffdf9a', x, y, w, h); R4(g2, '#fff3cc', x, y, w >> 1, h >> 1); R4(g2, '#c89058', x + (w >> 1), y, 1, h); }      // 灯のついた窓
    SPR.lamp = outline(paintC(20, 80, function (g2) { R4(g2, '#5a5a66', 13, 8, 3, 72); R4(g2, '#8a8a96', 13, 8, 1, 72); R4(g2, '#5a5a66', 3, 6, 13, 3); R4(g2, '#4a4a56', 11, 70, 7, 10); R4(g2, '#ffe9a8', 1, 9, 8, 4); R4(g2, '#fffbe4', 2, 9, 5, 2); }));
    SPR.post = paintC(8, 16, function (g2) { R4(g2, '#dfe4ee', 0, 0, 8, 16); R4(g2, '#ffffff', 0, 0, 2, 16); R4(g2, '#b4bccc', 6, 0, 2, 16); R4(g2, '#ff7a3a', 0, 2, 8, 4); R4(g2, '#ffb070', 0, 2, 3, 2); });
    SPR.house = outline(paintC(88, 60, function (g2) {      // 瓦屋根の家（夕方で、窓に灯）
      wall(g2, 8, 24, 72, 34, ['#b8a68c', '#ccbba0', '#dccdb2', '#eadfc8'], 23); R4(g2, 'rgba(40,24,44,0.3)', 8, 24, 72, 4); R4(g2, 'rgba(40,24,44,0.2)', 8, 24, 14, 34); R4(g2, '#7a5c48', 8, 46, 72, 12); for (var x = 12; x < 80; x += 6) R4(g2, '#5e4436', x, 46, 1, 12);
      R4(g2, '#4a342a', 20, 36, 13, 22); R4(g2, '#6a4c3c', 21, 37, 5, 20); lit(g2, 48, 32, 18, 11); lit(g2, 38, 34, 5, 7);
      q.inShape(g2, q.tex('brick', ROOF, { bw: 8, bh: 4, seed: 8 }), 88, 60, function (z) { z.beginPath(); z.moveTo(0, 26); z.lineTo(36, 4); z.lineTo(54, 4); z.lineTo(88, 26); z.closePath(); z.fill(); }, 0); R4(g2, '#a4a0ac', 35, 3, 20, 2); R4(g2, 'rgba(255,170,110,0.35)', 54, 5, 8, 2); R4(g2, '#2c2a36', 0, 25, 88, 2);
    }));
    SPR.house2 = outline(paintC(100, 52, function (g2) {      // 平屋の倉庫
      wall(g2, 4, 18, 92, 32, ['#a89c8c', '#bcb09e', '#cec2ae', '#ded4c2'], 27); R4(g2, 'rgba(40,24,44,0.28)', 4, 18, 92, 4); for (var x = 10; x < 96; x += 8) R4(g2, 'rgba(70,56,56,0.24)', x, 18, 1, 32);
      q.inShape(g2, q.tex('brick', ROOF2, { bw: 4, bh: 32, seed: 9 }), 100, 52, function (z) { z.beginPath(); z.moveTo(0, 20); z.lineTo(8, 9); z.lineTo(92, 9); z.lineTo(100, 20); z.closePath(); z.fill(); }, 0); R4(g2, '#d09a78', 8, 8, 84, 1); R4(g2, '#4a241e', 0, 19, 100, 1);
      lit(g2, 14, 27, 13, 9); lit(g2, 42, 27, 13, 9); R4(g2, '#4a3c34', 70, 26, 18, 24); R4(g2, '#6a584a', 71, 27, 7, 22); R4(g2, '#6a584a', 80, 27, 7, 22);
    }));
    SPR.tree = outline(paintC(64, 84, function (g2) { q.tree(g2, 32, 84, 60, 54, 30, LF, 2); }));
    SPR.tree2 = outline(paintC(72, 74, function (g2) { q.tree(g2, 36, 74, 68, 46, 28, LD, 4); }));
    SPR.tree3 = outline(paintC(52, 92, function (g2) { q.tree(g2, 26, 92, 48, 62, 28, LF, 5); }));
    SPR.bush = outline(paintC(66, 30, function (g2) { g2.drawImage(q.bush(62, 27, LF, 3), 2, 2); }));
    SPR.bush2 = outline(paintC(58, 26, function (g2) { g2.drawImage(q.bush(54, 23, LD, 5), 2, 2); R4(g2, '#e85a7a', 16, 9, 3, 3); R4(g2, '#e85a7a', 35, 6, 3, 3); R4(g2, '#ff9ab0', 16, 9, 1, 1); R4(g2, '#e85a7a', 42, 14, 3, 3); R4(g2, '#ff9ab0', 42, 14, 1, 1); }));
    SPR.palm = outline(paintC(76, 128, function (g2) { q.palm(g2, 38, 128, 88, 32, PLM, 2); }));
    SPR.palm2 = outline(paintC(76, 116, function (g2) { q.palm(g2, 38, 116, 78, 32, PLM, 4); }));
    SPR.pole = outline(paintC(28, 132, function (g2) { R4(g2, '#7a7482', 12, 4, 5, 128); R4(g2, '#9c96a4', 12, 4, 2, 128); R4(g2, '#585260', 2, 12, 25, 3); R4(g2, '#585260', 5, 24, 19, 2); [3, 9, 19, 25].forEach(function (x) { R4(g2, '#d8dce8', x, 9, 2, 3); }); R4(g2, '#6a6a78', 17, 32, 8, 14); R4(g2, '#8c8c9c', 17, 32, 3, 14); }));
    // 小さな物: 草・花・浜の草・貝・岸壁の柱
    function tuft(w, h, n, cols, tip) { return paintC(w, h, function (g2) { for (var i = 0; i < n; i++) { var x = 2 + Math.floor((w - 4) * (i + 0.5) / n), b = Math.floor(h * (0.5 + hh(i, 1, w) * 0.5)), dx = (hh(i, 2, w) - 0.5) * 6; for (var y = 0; y < b; y++) R4(g2, cols[y > b * 0.66 ? 2 : y > b * 0.3 ? 1 : 0], Math.round(x + dx * (y / h) * (y / h)), h - 1 - y, 1, 1); if (tip && i % 3 === 1) R4(g2, tip, Math.round(x + dx * (b / h) * (b / h)) - 1, h - b - 1, 2, 2); } }); }
    SPR.tuft = tuft(24, 12, 11, ['#24482a', '#3c6c34', '#78964a']); SPR.flower = tuft(24, 14, 11, ['#24482a', '#3c6c34', '#78964a'], '#ffb8d0'); SPR.agr = tuft(34, 18, 13, ['#5a6a3c', '#849250', '#c8c47c']);
    SPR.shell = paintC(10, 5, function (g2) { R4(g2, 'rgba(120,90,80,0.4)', 1, 4, 8, 1); R4(g2, '#f6e4d4', 2, 1, 4, 3); R4(g2, '#e0a898', 4, 2, 2, 2); R4(g2, '#fff4ea', 7, 3, 2, 1); });
    SPR.boll = outline(paintC(20, 22, function (g2) { R4(g2, '#2a2832', 5, 8, 10, 13); R4(g2, '#484452', 5, 8, 3, 13); R4(g2, '#2a2832', 2, 3, 16, 6); R4(g2, '#5a5666', 2, 3, 16, 2); }));
    SPR.crane = outline(paintC(100, 160, function (g2) {      // 港のクレーン
      var y, x; for (y = 20; y < 160; y += 10) { g2.strokeStyle = '#6a1826'; g2.lineWidth = 1.5; g2.beginPath(); g2.moveTo(41, y); g2.lineTo(49, y + 10); g2.moveTo(49, y); g2.lineTo(41, y + 10); g2.stroke(); R4(g2, '#7a1c2c', 40, y, 10, 1); } R4(g2, '#a02c3e', 39, 18, 3, 142); R4(g2, '#7a1c2c', 48, 18, 3, 142); R4(g2, '#c84c5a', 39, 18, 1, 142);
      R4(g2, '#a02c3e', 4, 16, 92, 2); R4(g2, '#7a1c2c', 4, 23, 92, 2); for (x = 6; x < 94; x += 8) { g2.strokeStyle = '#6a1826'; g2.beginPath(); g2.moveTo(x, 24); g2.lineTo(x + 4, 17); g2.lineTo(x + 8, 24); g2.stroke(); } R4(g2, '#c84c5a', 4, 16, 92, 1);
      R4(g2, '#7a1c2c', 43, 0, 4, 18); g2.strokeStyle = '#5a5264'; g2.lineWidth = 1; g2.beginPath(); g2.moveTo(45, 1); g2.lineTo(92, 17); g2.moveTo(45, 1); g2.lineTo(8, 17); g2.stroke(); R4(g2, '#565066', 6, 25, 14, 10); R4(g2, '#756e86', 6, 25, 14, 2);
      R4(g2, '#2a2430', 77, 25, 1, 40); R4(g2, '#2a2430', 81, 25, 1, 40); R4(g2, '#ffb040', 73, 64, 13, 9); R4(g2, '#2a2430', 73, 67, 13, 2); R4(g2, '#3a4a5c', 50, 28, 12, 13); R4(g2, '#ffdf9a', 52, 30, 8, 5); R4(g2, '#4a4458', 34, 150, 22, 10);
    }));
    SPR.stack = outline(paintC(120, 88, function (g2) {      // 積んだコンテナ
      [[['#5e1a26', '#7c2634', '#983846', '#b85460'], 0, 44], [['#1e3a50', '#2a5068', '#396682', '#5584a0'], 40, 44], [['#3a3448', '#4c465c', '#605a70', '#7c758c'], 80, 44], [['#1e3a50', '#2a5068', '#396682', '#5584a0'], 20, 0], [['#5e1a26', '#7c2634', '#983846', '#b85460'], 60, 0]].forEach(function (c, n) {
        var X = c[1], Y = c[2], p = c[0], i; R4(g2, p[1], X, Y, 40, 44); for (i = 3; i < 37; i += 4) { R4(g2, p[0], X + i, Y + 5, 1, 34); R4(g2, p[2], X + i + 1, Y + 5, 2, 34); } R4(g2, p[3], X, Y, 40, 2); R4(g2, p[2], X, Y + 2, 40, 2); R4(g2, p[0], X, Y + 40, 40, 4); R4(g2, p[2], X, Y, 2, 44); R4(g2, p[0], X + 38, Y, 2, 44);
        for (i = 0; i < 7; i++) R4(g2, 'rgba(150,90,60,0.4)', X + 2 + Math.floor(hh(i, n, 3) * 35), Y + 6 + Math.floor(hh(i, n, 4) * 10), 1, 4 + Math.floor(hh(i, n, 5) * 14)); if (n % 2) { R4(g2, '#e4d6c0', X + 13, Y + 14, 14, 9); R4(g2, '#a02c3e', X + 17, Y + 16, 6, 5); }
      });
    }));
    SPR.hill = paintC(320, 120, function (g2) {      // 山側の丘（木におおわれている）
      function sh(z, k) { z.beginPath(); if (k) { z.moveTo(40, 120); z.quadraticCurveTo(100, 48, 160, 56); z.quadraticCurveTo(220, 40, 280, 120); } else { z.moveTo(0, 120); z.quadraticCurveTo(60, 16, 140, 28); z.quadraticCurveTo(220, 0, 320, 120); } z.closePath(); z.fill(); }
      q.inShape(g2, q.tex('leaf', ['#16302a', '#1f4030', '#2a5238', '#3a6640', '#547c48', '#8a9258'], { seed: 2, r: 8, n: 760 }), 320, 120, function (z) { sh(z, 0); }, 3); q.inShape(g2, q.tex('leaf', LF, { seed: 1, r: 9, n: 700 }), 320, 120, function (z) { sh(z, 1); }, 3);
      g2.globalCompositeOperation = 'source-atop'; for (var y = 60; y < 120; y += 4) R4(g2, 'rgba(10,20,30,' + ((y - 60) / 60 * 0.4).toFixed(2) + ')', 0, y, 320, 4); for (y = 0; y < 90; y += 6) R4(g2, 'rgba(10,20,40,' + (0.26 * (1 - y / 90)).toFixed(2) + ')', y, 0, 6, 120); for (y = 200; y < 300; y += 5) R4(g2, 'rgba(255,170,90,' + ((y - 200) / 100 * 0.2).toFixed(2) + ')', y, 0, 5, 120); g2.globalCompositeOperation = 'source-over';
    });
    SPR.gate = outline(paintC(240, 100, function (g2) {      // 帝国の検問の門
      [4, 220].forEach(function (x, n) {
        R4(g2, '#4a4458', x, 0, 16, 100); R4(g2, '#6a6478', x, 0, 3, 100); R4(g2, '#2e2a3a', x + 12, 0, 4, 100); for (var y = 22; y < 84; y += 14) { R4(g2, '#2e2a3a', x, y, 16, 1); R4(g2, '#7c768a', x, y + 1, 16, 1); R4(g2, '#ffd0a0', x + 6, y + 6, 4, 3); }
        for (y = 84; y < 100; y += 4) for (var k = 0; k < 4; k++) R4(g2, (k + y / 4) % 2 ? '#ffd040' : '#2a2430', x + k * 4, y, 4, 4);
      });
      R4(g2, '#8a1c30', 4, 4, 232, 21); R4(g2, '#b83a4c', 4, 4, 232, 3); R4(g2, '#5a1020', 4, 21, 232, 4); for (var i = 0; i < 12; i++) R4(g2, '#5a1020', 12 + i * 19, 6, 1, 16); R4(g2, '#ff5a6a', 4, 25, 232, 1);
      R4(g2, '#3a1420', 58, 7, 124, 14); R4(g2, '#ffd9d9', 60, 8, 120, 12); R4(g2, '#fff2f0', 60, 8, 120, 4);      // 札: 紋と、しま
      [[70, 0], [164, 1]].forEach(function (c) { for (var n = 0; n < 4; n++) R4(g2, '#a02438', c[0] + (c[1] ? -n * 5 : n * 5), 10, 3, 8); }); g2.fillStyle = '#a02438'; g2.beginPath(); g2.moveTo(120, 8); g2.lineTo(127, 14); g2.lineTo(120, 20); g2.lineTo(113, 14); g2.closePath(); g2.fill(); R4(g2, '#ffd36a', 118, 12, 4, 4); R4(g2, '#a02438', 100, 13, 10, 2); R4(g2, '#a02438', 130, 13, 10, 2);
      [30, 206].forEach(function (x) { R4(g2, '#fff4c8', x, 26, 8, 3); R4(g2, 'rgba(255,240,180,0.35)', x - 2, 29, 12, 4); });
    }));
  }
  function decorate() {
    SEG.forEach(function (s) {
      var i = s.i, z = s.zone;
      if (s.gap) return;
      if (i % 6 === 0) s.spr.push({ img: 'lamp', x: -1.16, w: 130 });
      if (z !== 0 && z !== 3 && i % 8 === 4 && !s.ramp) s.spr.push({ img: hash(i * 5) < 0.55 ? 'palm' : 'palm2', x: 1.16, w: 470 });      // 海ぞいのヤシ（すぐ横を、びゅんびゅん過ぎる）
      if ((z === 0 && i % 70 === 35) || (z === 1 && i % 130 === 60) || (z === 4 && i % 110 === 50 && i < RAMP_I - 60)) s.spr.push({ img: 'gate', x: 0, w: ROADW * 2.7 });      // 帝国の検問の門（くぐり抜ける）
      if (i % 4 === 0 && z !== 0) s.spr.push({ img: 'post', x: 1.06, w: 44 });
      if (z === 0 && i % 9 === 4) s.spr.push({ img: 'boll', x: SAND - 0.14, w: 120, far: 80 });
      if (z === 0) { if (i % 26 === 4) s.spr.push({ img: 'stack', x: -2.3 - hash(i) * 0.8, w: 1000 }); if (i % 60 === 30) s.spr.push({ img: 'crane', x: 2.3, w: 900 }); if (i % 34 === 12) s.spr.push({ img: 'stack', x: 1.9, w: 700 }); }
      else {
        if (i % 14 === 3) s.spr.push({ img: hash(i * 3) < 0.5 ? 'house' : 'house2', x: -2.0 - hash(i) * 1.2, w: 760 });
        if (i % 24 === 9) s.spr.push({ img: 'pole', x: -1.66, w: 200 });
        if (i % 9 === 5) s.spr.push({ img: ['tree', 'tree2', 'tree3'][Math.floor(hash(i * 41) * 3)], x: -1.75 - hash(i * 7) * 2.2, w: 560 });
        // 道のわきの草・しげみ・浜の草・貝（far = これより遠い区間では描かない）。砂の上には、よける物と見まちがえる大きな物を置かない
        if (i % 4 === 2) s.spr.push({ img: hash(i * 17) < 0.6 ? 'bush' : 'bush2', x: -1.78 - hash(i * 19) * 0.7, w: 470, far: 80 });
        if (i % 2 === 1) s.spr.push({ img: hash(i * 11) < 0.7 ? 'tuft' : 'flower', x: -1.1 - hash(i * 13) * 0.34, w: 120, far: 44 });
        if (i % 3 === 0 && !s.ramp) s.spr.push({ img: 'agr', x: 1.09 + hash(i * 23) * 0.12, w: 170, far: 44 });
        if (i % 5 === 2 && !s.ramp) s.spr.push({ img: 'shell', x: 1.26 + hash(i * 31) * 0.5, w: 60, far: 24 });
        if (i % 40 === 0) s.spr.push({ img: 'hill', x: -6.5, w: 5200 });
      }
      if (s.closed && i % 20 === 0) s.spr.push({ img: 'arrow', x: 1.02, w: 300 });
    });
    for (var q = 1; q <= 100; q += 14) { for (var k2 = 0; k2 < SEG.length; k2++) if (SEG[k2].closed && !SEG[k2 - 1].closed && SEG[k2 - q]) SEG[k2 - q].spr.push({ img: 'arrow', x: -1.1, w: 320 }); }
    if (SEG[RAMP_I - 2]) SEG[RAMP_I - 2].spr.push({ img: 'arrow', x: -1.1, w: 320 });
  }
  // 遠くの景色（横に長い帯。カーブで横へ流れる）: 夕方の湾・対岸の山なみ・桜島（右の奥。煙がたなびく）
  function buildFar() {
    var q = R.Paint, vn = q.vn, hh = q.hash, a = can(960, 80), g2 = a[1], x, i, k, y;
    BG = { cl: [], strip: [], path: [] };
    // 対岸の山なみ（960 でくり返す）と、ふもとの町の灯
    g2.drawImage(q.peak(960, 80, ['#43365f', '#52426e', '#63507c', '#765d88', '#927096'], function (x) { return 61 - Math.sin(x / 960 * PI * 4) * 5 - Math.sin(x / 960 * PI * 12 + 1) * 3 - (vn(x, 4, 16, 16, 71) - 0.5) * 4; }, 72, 960), 0, 0);
    for (i = 0; i < 46; i++) { x = Math.round(hh(i, 1, 6) * 958); g2.fillStyle = i % 3 ? 'rgba(255,214,150,0.75)' : 'rgba(255,240,210,0.9)'; g2.fillRect(x, 74 + Math.round(hh(i, 2, 6) * 2), 1, 1); }
    // 桜島（北岳と南岳の、二つの肩を持つ大きな山。形は、写しではない）と、たなびく煙
    var cx = 620, S0 = can(330, 60), T = [[-150, 60], [-118, 52], [-90, 43], [-64, 24], [-44, 6], [-34, 3], [-26, 1], [-14, 6], [0, 9], [14, 7], [24, 8], [34, 11], [58, 26], [90, 42], [120, 52], [160, 60]];
    var top = function (x) { var p = x - 160, j = 1; while (j < T.length - 1 && p > T[j][0]) j++; return lerp(T[j - 1][1], T[j][1], clamp((p - T[j - 1][0]) / (T[j][0] - T[j - 1][0]), 0, 1)) + (vn(x, 7, 8, 8, 73) - 0.5) * 2; };
    S0[1].drawImage(q.peak(330, 60, ['#2a2244', '#362c54', '#453866', '#584874', '#7a5f88', '#b07c8c'], top, 74, 128), 0, 0);
    S0[1].globalCompositeOperation = 'source-atop'; for (y = 34; y < 60; y += 3) { S0[1].fillStyle = 'rgba(120,88,130,' + ((y - 34) / 26 * 0.4).toFixed(2) + ')'; S0[1].fillRect(0, y, 330, 3); }      // ふもとは、かすむ
    g2.drawImage(q.bake(230, 38, ['#94708f', '#b2869a', '#d0a2a4', '#e8c0b4', '#f7dac8'], function (x, y) {      // 火口から、風下へたなびく煙
      var m = 33 - 16 * (1 - Math.exp(-x / 40)) + (vn(x, 3, 32, 32, 77) - 0.5) * 5, th = 2.5 + 8 * (1 - Math.exp(-x / 60)), d = (y - m) / th, k = vn(x, y, 16, 8, 78) * 0.6 + vn(x, y, 8, 4, 79) * 0.4;
      return Math.abs(d) > 0.62 + k * 0.7 - x / 230 * 0.75 ? null : 0.6 - d * 0.36 + (k - 0.5) * 0.7;
    }, 0.9), cx + 2, -5);
    g2.drawImage(S0[0], cx - 160, 20);
    for (i = 0; i < 14; i++) { g2.fillStyle = 'rgba(255,214,150,0.8)'; g2.fillRect(Math.round(cx - 130 + hh(i, 3, 6) * 260), 76 + Math.round(hh(i, 4, 6) * 2), 1, 1); }
    FAR = a[0];
    // 空・夕日のまわりの光・雲（下から照らされた、だいだい色のふち）
    BG.sky = paintC(W + 8, 150, function (g) { q.sky(g, W + 8, 150, q.ramp('#34346e', '#8a4e86', 4).concat(q.ramp('#a85a88', '#f08a62', 4), q.ramp('#ff9e5e', '#ffdc98', 4)), 7); });
    BG.glow = paintC(180, 180, function (g) { g.fillStyle = 'rgba(255,226,160,0.05)'; for (var n = 0; n < 16; n++) q.disc(g, 90, 90, 88 * Math.pow((16 - n) / 16, 1.3)); });
    for (i = 0; i < 5; i++) BG.cl.push(paintC(150 + i * 20, 20, function (g) { var w = 150 + i * 20; g.drawImage(q.bake(w, 20, ['#6e4a84', '#94568a', '#c86e84', '#f2986e', '#ffca8c'], function (x, y) { var u = x / w * 2 - 1, m = 9 + (vn(x + i * 40, 3, 32, 32, 80) - 0.5) * 7, th = (1 - u * u) * (3.5 + vn(x + i * 60, 5, 16, 16, 81) * 5); return Math.abs(y - m) > th || (y > m + 1 && vn(x + i * 90, y, 16, 2, 82) < 0.36) ? null : 0.36 + (y - m) / 9 + (vn(x, y, 16, 4, 83) - 0.5) * 0.3; }, 0.9), 0, 0); }));
    // 海（奥ほど細かい波。横に 256 でくり返す）と、夕日の光の道
    var t = q.bake(256, 134, ['#2a3e70', '#324f80', '#3b6090', '#48739e', '#6e88b0', '#d6a6a0'], function (x, y) {
      var f = y / 134, A = vn(x, y, 16, 2, 91), C = vn(x, y, 32, 4, 92), D = vn(x, y, 64, 8, 93), m = lerp(lerp(A, C, clamp(f * 2.6, 0, 1)), D, clamp(f * 2 - 0.8, 0, 1)) * 0.62 + lerp(A, C, clamp(f * 2 - 0.8, 0, 1)) * 0.38;
      return 0.56 - f * 0.26 + (m - 0.5) * 0.56 + (m > 0.72 ? 0.16 : 0) + (y < 2 ? 0.2 : 0);
    }, 0.9);
    BG.sea = paintC(768, 134, function (g) { g.drawImage(t, 0, 0); g.drawImage(t, 256, 0); g.drawImage(t, 512, 0); });
    for (y = 0, i = 0; y < 134; i++) { k = Math.min(134 - y, 3 + Math.floor(i * 0.8)); BG.strip.push([y, k]); y += k; }
    BG.path = [0, 1].map(function (n) { return paintC(160, 120, function (g) { for (var y = 0; y < 120; y++) for (var i = 0; i < 4; i++) { var ww = 9 + y * 0.5, x0 = 80 + (hh(y, i, 5 + n) - 0.5) * ww * 1.7; g.globalAlpha = 0.75 * (1 - y / 130) * (1 - Math.abs(x0 - 80) / (ww * 1.1)); g.fillStyle = y % 3 ? '#ffb884' : '#ffe6b8'; g.fillRect(Math.floor(x0), y, 2 + Math.floor(hh(y, i, 9 + n) * 6), 1); } }); });
  }
  // 浮き艇と三人（うしろから。2 倍の細かさ、112x112。下のまん中 (56, 108) = 艇の下の光が道に着く所）
  var RP = { H: '#f0683a', h: '#ffa25a', d: '#b83a2a', P: '#e8408c', p: '#ff8ac0', q: '#a82866', B: '#2f5cf0', b: '#6a9cff', n: '#10249c', V: '#8a4ac8', v: '#c88aff', u: '#5a2a90', E: '#37e6ff',
    S: '#ffd9b8', s: '#e0a888', D: '#2a1438', G: '#f0c050', g: '#9a7028', L: '#ff5ab8', l: '#ffc4e6', w: '#ffffff', C: '#d8f8ff', Y: '#ffd84a', y: '#fff0a0', o: '#c89a20', R: '#ff3a4a', r: '#ffb0b8', W: '#ffffff', x: '#d8e0f0', A: '#e83a3a', e: '#3a8a4a' };
  var KURE = ['.....h...h.......', '....hHh.hHh..h...', '..h.hHHhHHHh.hH..', '..HhHHHHHHHHHHH..', '.hHHHhHHHHHHHHHh.', '.HHHhhHHHHHHHdHH.', 'hHHHhHHHHHHHHddHh', '.HHHHHHHHHHHHddH.', '.dHHHHHHHHHHddd..',
    '..dHHdHHHdHHddd..', '...ddHdHHdHddd...', '....ddSSSSSdd....', '...pPPPPPPPPPp...', '..SpPPPPPPPPPqS..', '..SsqPPPPPPPqsS..', '...DqPPPPPPPqD...', '....qPPPPPPqq....'];
  var AOI = ['.................', '.....bBBBBBn.....', '...bBBBBBBBBBn...', '..bBBBbBBBBBBBn..', '..BBBbBBEEBBBBn..', '.bBBbBBBbBnBBBBn.', '.BBBBBBBbBnBBBBn.', '.BBBBBBBbBnBBBnn.', '.nBBBBBBbBnBBBnn.', '..nBBBBBbBnBBnn..', '...nnBBBbBnBnn...',
    '....nnSSbBnSn....', '...vVVVVbBnVVv...', '..SvVVVVbBnVVuS..', '..SsuVVVbBnVusS..', '...DuVVVbBnVuD...', '....uVVVbBnuu....'];
  // ひなた（金色の長い髪・右にハイビスカスの髪飾り・白いフリルの服・赤い腰布）
  var HINA = ['.......yy........', '....yYYYYYy.R.R..', '...yYYYYYYYYRrR..', '..yYYYyYYYYYeRRo.', '..YYYyYYYYYYYYYo.', '.yYYYYYYYYYYYYYo.', '.YYYYYYYYYYYYYYo.', '.YYYYyYYYYYYoYYo.', '.oYYYYYYYYYYoYYo.', '.oYYYYYYYYYYoYo..', '..oYYYoYYYoYYYo..',
    '..oYYYSSSSSYYo...', '..oYxWWWWWWxYo...', '..SxWWWWWWWWxS...', '..SsWWWWWWWWsS...', '...DAAAAAAAAD....', '....AAAAAAAA.....', '...WWWWWWWWWW....', '...xWWxWWWxWx....'];
  var SCYTHE = ['.gwwww......', '.GLlllww....', '.G.LLlllw...', '.G...LLllw..', '.G.....LLlw.', '.G......LLw.', '.G.......Lw.', '.G.......L..', '.G..........', '.G..........', '.G..........', '.G..........'];
  var KATANA = ['.......w', '......wC', '......wC', '.....wC.', '.....wC.', '....wC..', '....wC..', '...wC...', '...wC...', '..GGG...', '..g.....', '.g......'];
  function buildCraft() {
    var out = {};
    ['run', 'slash', 'hurt', 'solo'].forEach(function (st) {
      out[st] = [0, 1].map(function (fr) {
        var a = can(112, 112), g2 = a[1];
        function rows(R2, x0, y0, s, flip) { for (var y = 0; y < R2.length; y++) for (var x = 0; x < R2[y].length; x++) { var ch = R2[y].charAt(flip ? R2[y].length - 1 - x : x), c = RP[ch]; if (c) { g2.fillStyle = c; g2.fillRect(x0 + x * s, y0 + y * s, s, s); } } }
        function R4(c, x, y, w, h) { g2.fillStyle = c; g2.fillRect(x, y, w, h); }
        // 艇のうしろ（黒い船体・紅い光の線・左右の噴射口・下の浮く光）
        R4('#2a2430', 6, 64, 100, 26); R4('#3a3444', 10, 60, 92, 8); R4('#4a4458', 14, 58, 84, 3);
        R4('#16141e', 10, 74, 92, 12); R4('#8a1c30', 12, 70, 88, 3); R4('#ff3a4a', 12, 71, 88, 1);
        R4('#4a4458', 2, 70, 12, 16); R4('#4a4458', 98, 70, 12, 16); R4('#16141e', 4, 78, 8, 8); R4('#16141e', 100, 78, 8, 8);
        R4('#e8d8c0', 46, 76, 20, 7); R4('#8a1c30', 50, 78, 12, 3);      // 帝国の札
        R4(fr ? '#ff9ab0' : '#ffd0d8', 18, 92, 76, 3); R4('rgba(255,90,120,0.5)', 24, 95, 64, 3 + fr);
        if (st !== 'solo') {
          // 紅（左うしろ。大鎌）と 蒼（右うしろ。刀）
          if (st === 'slash') { rows(SCYTHE, 0, 6, 3, true); rows(KATANA, 86, 6, 3, false); } else { rows(SCYTHE, 2, 26 + fr, 2, true); rows(KATANA, 92, 34, 2, false); }
          rows(KURE, 6, 30 + (st === 'hurt' ? 4 : 0), 2); rows(AOI, 72, 30 + (st === 'hurt' ? 4 : 0), 2);
        }
        // ひなた（まん中。かじを持って立つ）
        R4('#4a4458', 40, 50, 32, 4); R4('#c8ccd8', 38, 48, 4, 6); R4('#c8ccd8', 70, 48, 4, 6);
        rows(HINA, 39, 14 + (st === 'hurt' ? 3 : 0) + (fr && st !== 'hurt' ? 0 : 0), 2);
        outline(a[0]);
        return a[0];
      });
    });
    return out;
  }
  function build() {
    course(); decorate(); buildSmall(); buildFar();
    var a = can(W, H); cv = a[0]; gx = a[1];
    var HB = window.REBELL_HIBI, SK = window.REBELL_SAKI;
    function ld(src) { if (!src) return null; var im = new Image(); im.src = src; return im; }
    FACE.hinata = ld(HB && HB.pics && (HB.pics.grin || HB.pics.smile)); FACE.saki = ld(SK && SK.pics && SK.pics.normal);
    built = true;
  }

  // ================================================================ 描く
  function project(p, camX, camY, camZ) {
    p.c.x = -camX; p.c.y = p.w.y - camY; p.c.z = p.w.z - camZ;
    p.s.scale = CD / p.c.z; p.s.x = Math.round(W / 2 + p.s.scale * p.c.x * W / 2); p.s.y = Math.round(H / 2 - p.s.scale * p.c.y * H / 2); p.s.w = p.s.scale * ROADW * W / 2;
  }
  function quad(g2, x1, y1, w1, x2, y2, w2, c) { g2.fillStyle = c; g2.beginPath(); g2.moveTo(x1 - w1, y1); g2.lineTo(x2 - w2, y2); g2.lineTo(x2 + w2, y2); g2.lineTo(x1 + w1, y1); g2.closePath(); g2.fill(); }
  function quadAt(g2, x1, y1, a1, b1, x2, y2, a2, b2, c) { g2.fillStyle = c; g2.beginPath(); g2.moveTo(x1 + a1, y1); g2.lineTo(x2 + a2, y2); g2.lineTo(x2 + b2, y2); g2.lineTo(x1 + b1, y1); g2.closePath(); g2.fill(); }
  // 区間の色: 海・山側・路肩・砂浜（港では岸壁）・道（明・暗）
  var ZC = [
    { sea: ['#3a5a8a', '#345280'], land: ['#4a4a58', '#44444f'], sh: ['#6a6a78', '#62626e'], sand: ['#8a8a96', '#80808c'], rd: ['#5a5a68', '#52525e'] },
    { sea: ['#3e6a9a', '#386290'], land: ['#3a6a44', '#34603e'], sh: ['#7a8a5a', '#708052'], sand: ['#e8d8a8', '#dccb9a'], rd: ['#5e5e6c', '#565662'] },
    { sea: ['#4278a6', '#3c709c'], land: ['#3a6a44', '#34603e'], sh: ['#7a8a5a', '#708052'], sand: ['#f0e0b0', '#e4d4a2'], rd: ['#5e5e6c', '#565662'] },
    { sea: ['#3a70a0', '#346896'], land: ['#35603e', '#2f5638'], sh: ['#7a8a5a', '#708052'], sand: ['#e8d8a8', '#dccb9a'], rd: ['#5e5e6c', '#565662'] },
    { sea: ['#4a6a9a', '#446290'], land: ['#3a6a44', '#34603e'], sh: ['#7a8a5a', '#708052'], sand: ['#e0d0a0', '#d4c492'], rd: ['#62626e', '#5a5a66'] }
  ];
  function shore(i) { return SAND + 0.05 * Math.sin(i * 0.31 + Z.t * 0.05) + 0.03 * Math.sin(i * 0.83 - Z.t * 0.03); }      // 波打ちぎわ（寄せては返す。乗り物の決まりの SAND は動かない）
  function sunX() { return Math.round(330 + clamp(Z.bgX * 0.12, -120, 120)); }
  function sea(g2) {      // 海（手前の段ほど、かじで大きく横へ動く）・夕日の光の道
    BG.strip.forEach(function (s) { var o = Math.round(Z.bgX * 0.6 + Z.x * (s[0] + s[1] / 2) * 5); g2.drawImage(BG.sea, ((o % 256) + 256) % 256, s[0], W + 8, s[1], -4, 136 + s[0], W + 8, s[1]); });
    g2.drawImage(BG.path[(Z.t >> 3) & 1], sunX() - 80, 137);
  }
  function waves(g2, s, p1, p2, hh, x0, sp) {      // 近づいてくる波の筋（区間に 2 本。夕日の下では、だいだい色）
    if (p1.w < 12) return;
    for (var n = 0; n < 2; n++) { var X = p1.x + p1.w * (x0 + hash(s.i * 3 + n * 71) * sp); if (X > W || X < -60) continue; g2.fillStyle = Math.abs(X - sunX()) < 70 ? 'rgba(255,216,164,0.5)' : n ? 'rgba(180,206,240,0.3)' : 'rgba(24,38,84,0.3)'; g2.fillRect(Math.round(X), p2.y, Math.round(p1.w * (0.12 + hash(s.i * 5 + n) * 0.34)), Math.max(1, hh >> 1)); }
  }
  function drawSeg(g2, s, light) {
    var p1 = s.p1.s, p2 = s.p2.s, zc = ZC[s.zone], k = light ? 0 : 1, hh = p1.y - p2.y + 1;
    if (s.gap) {      // 河口: 川の水。左に、落ちた橋のけた
      waves(g2, s, p1, p2, hh, -3, 6);
      quadAt(g2, p1.x, p1.y + 1, -p1.w * 1.5, -p1.w * 1.25, p2.x, p2.y, -p2.w * 1.5, -p2.w * 1.25, '#6a6a78'); quadAt(g2, p1.x, p1.y + 1, -p1.w * 1.3, -p1.w * 1.25, p2.x, p2.y, -p2.w * 1.3, -p2.w * 1.25, '#4a4a58');
      return;
    }
    waves(g2, s, p1, p2, hh, SAND + 0.3, 7);
    var i = s.i, a1 = s.zone === 0 ? SAND : shore(i), a2 = s.zone === 0 ? SAND : shore(i + 1), u;
    g2.fillStyle = zc.land[k]; g2.fillRect(0, p2.y, Math.max(0, Math.max(p1.x - p1.w * 1.5, p2.x - p2.w * 1.5)), hh);
    quadAt(g2, p1.x, p1.y + 1, -p1.w * 1.56, -p1.w * 1.5, p2.x, p2.y, -p2.w * 1.56, -p2.w * 1.5, i % 8 < 1 ? '#8a8a98' : '#c8c8d0'); quadAt(g2, p1.x, p1.y + 1, -p1.w * 1.51, -p1.w * 1.49, p2.x, p2.y, -p2.w * 1.51, -p2.w * 1.49, '#75758a');      // 山側のへい（下にかげ）
    quadAt(g2, p1.x, p1.y + 1, -p1.w * 1.49, -p1.w, p2.x, p2.y, -p2.w * 1.49, -p2.w, zc.sh[k]);
    quadAt(g2, p1.x, p1.y + 1, p1.w, p1.w * a1, p2.x, p2.y, p2.w, p2.w * a2, zc.sand[k]);
    if (s.zone !== 0) {
      quadAt(g2, p1.x, p1.y + 1, p1.w * (a1 - 0.26), p1.w * a1, p2.x, p2.y, p2.w * (a2 - 0.26), p2.w * a2, 'rgba(120,92,96,0.34)');      // ぬれた砂
      quadAt(g2, p1.x, p1.y + 1, p1.w * (a1 - 0.04), p1.w * (a1 + 0.09 + hash(i) * 0.05), p2.x, p2.y, p2.w * (a2 - 0.04), p2.w * (a2 + 0.09 + hash(i + 1) * 0.05), 'rgba(255,248,240,0.82)');      // 波打ちぎわ
      if (hash(i >> 2) > 0.3) quadAt(g2, p1.x, p1.y + 1, p1.w * (a1 + 0.26), p1.w * (a1 + 0.31), p2.x, p2.y, p2.w * (a2 + 0.26), p2.w * (a2 + 0.31), 'rgba(255,248,240,0.4)');
    } else { quadAt(g2, p1.x, p1.y + 1, p1.w * (SAND - 0.06), p1.w * SAND, p2.x, p2.y, p2.w * (SAND - 0.06), p2.w * SAND, '#ffd040'); quadAt(g2, p1.x, p1.y + 1, p1.w * SAND, p1.w * (SAND + 0.05), p2.x, p2.y, p2.w * SAND, p2.w * (SAND + 0.05), '#4a4a5a'); }
    quad(g2, p1.x, p1.y + 1, p1.w * 1.04, p2.x, p2.y, p2.w * 1.04, light ? '#f4f4f8' : '#c8c8d0');
    quad(g2, p1.x, p1.y + 1, p1.w, p2.x, p2.y, p2.w, s.ramp ? (light ? '#b0a890' : '#a49c84') : s.closed ? (light ? '#4a4450' : '#423c48') : zc.rd[k]);
    if (s.closed) { if (light) { quadAt(g2, p1.x, p1.y + 1, -p1.w * 0.7, -p1.w * 0.2, p2.x, p2.y, -p2.w * 0.6, -p2.w * 0.3, '#2a2430'); quadAt(g2, p1.x, p1.y + 1, p1.w * 0.1, p1.w * 0.6, p2.x, p2.y, p2.w * 0.2, p2.w * 0.5, '#6a6470'); } }
    else if (s.ramp) { quad(g2, p1.x, p1.y + 1, p1.w * 0.5, p2.x, p2.y, p2.w * 0.5, (s.i + (Z.t >> 2)) % 2 ? '#ffd040' : '#ffe98a'); }
    else if (s.boost !== null) { var bx1 = p1.x + p1.w * s.boost, bx2 = p2.x + p2.w * s.boost; quad(g2, bx1, p1.y + 1, p1.w * 0.24, bx2, p2.y, p2.w * 0.24, (s.i + (Z.t >> 1)) % 2 ? '#ff4f7a' : '#ffd0dc'); quad(g2, bx1, p1.y + 1, p1.w * 0.07, bx2, p2.y, p2.w * 0.03, '#ffffff'); }
    else {
      if (hash(i >> 2) > 0.8 && p1.w > 16) { u = -0.92 + Math.floor(hash((i >> 2) + 9) * 3) * 0.66; quadAt(g2, p1.x, p1.y + 1, p1.w * u, p1.w * (u + 0.3 + hash((i >> 2) + 4) * 0.2), p2.x, p2.y, p2.w * u, p2.w * (u + 0.3 + hash((i >> 2) + 4) * 0.2), 'rgba(22,16,34,0.16)'); }      // 舗装をなおした跡
      if (s.zone !== 0 && p1.w > 10) { u = 0.9 + 0.05 * Math.sin(i * 0.4) + 0.03 * Math.sin(i * 1.1); quadAt(g2, p1.x, p1.y + 1, p1.w * u, p1.w, p2.x, p2.y, p2.w * (0.9 + 0.05 * Math.sin((i + 1) * 0.4) + 0.03 * Math.sin((i + 1) * 1.1)), p2.w, 'rgba(232,216,170,0.36)'); }      // 風で寄せられた砂
    }
    if (light && !s.closed && !s.ramp && s.boost === null) { var lw1 = Math.max(1, p1.w / 50), lw2 = Math.max(1, p2.w / 50); [-1 / 3, 1 / 3].forEach(function (f) { quad(g2, p1.x + p1.w * f, p1.y, lw1, p2.x + p2.w * f, p2.y, lw2, 'rgba(244,244,248,0.8)'); }); }
  }
  function fillBelow(g2, s) {
    var p1 = s.p1.s, p2 = s.p2.s, k = (H + 2 - p1.y) / Math.max(1, p1.y - p2.y), x0 = p1.x + (p1.x - p2.x) * k, w0 = p1.w + (p1.w - p2.w) * k, zc = ZC[s.zone];
    g2.fillStyle = zc.land[1]; g2.fillRect(0, p1.y, Math.max(0, Math.max(x0 - w0 * 1.5, p1.x - p1.w * 1.5)), H - p1.y + 2);
    quadAt(g2, x0, H + 2, -w0 * 1.5, -w0, p1.x, p1.y, -p1.w * 1.5, -p1.w, zc.sh[1]);
    var a0 = s.zone === 0 ? SAND : shore(s.i); quadAt(g2, x0, H + 2, w0, w0 * a0, p1.x, p1.y, p1.w, p1.w * a0, zc.sand[1]);
    if (s.zone !== 0) { quadAt(g2, x0, H + 2, w0 * (a0 - 0.26), w0 * a0, p1.x, p1.y, p1.w * (a0 - 0.26), p1.w * a0, 'rgba(120,92,96,0.34)'); quadAt(g2, x0, H + 2, w0 * (a0 - 0.04), w0 * (a0 + 0.1), p1.x, p1.y, p1.w * (a0 - 0.04), p1.w * (a0 + 0.1), 'rgba(255,248,240,0.82)'); }
    quad(g2, x0, H + 2, w0, p1.x, p1.y, p1.w, s.closed ? '#423c48' : zc.rd[1]);
  }
  function at(s, f, x, alt) {
    var p1 = s.p1.s, p2 = s.p2.s, sc = lerp(p1.scale, p2.scale, f);
    return { x: lerp(p1.x, p2.x, f) + sc * x * ROADW * W / 2, y: lerp(p1.y, p2.y, f) - sc * (alt || 0) * H / 2, sc: sc };
  }
  function spr(g2, img, wWorld, sx, sy, sc, clip, anchorY) {
    if (!img || !img.width) return;
    var dw = wWorld * sc * W / 2, dh = dw * img.height / img.width, dx = sx - dw / 2, dy = sy - dh * (anchorY === undefined ? 1 : anchorY);
    if (dw < 0.6 || dw > (wWorld > 2000 ? 1400 : wWorld < 150 ? 40 : 460)) return;
    var cut = Math.max(0, dy + dh - clip); if (cut >= dh) return;
    var sh = img.height * (1 - cut / dh);
    g2.drawImage(img, 0, 0, img.width, sh, Math.round(dx), Math.round(dy), Math.round(dw), Math.round(dh - cut));
  }
  function prog() { return clamp(pz() / GOAL, 0, 1); }
  function sky(g2) {
    var u = prog(), sx = sunX(), sy = Math.round(96 + u * 22);
    g2.drawImage(BG.sky, -4, -4); g2.drawImage(BG.glow, sx - 90, sy - 90); R.Paint.sun(g2, sx, sy, 11, '#fff4d0', '#ffd890', 0.8);
    for (var i = 0; i < 7; i++) { var c = BG.cl[i % 5], cx = Math.round(((i * 173 + Z.bgX * 0.3 + Z.t * 0.03) % 1200 + 1200) % 1200 - 210), cy = 10 + (i * 29) % 62; g2.drawImage(c, cx, cy); }
    if (FAR) { var ox = ((Z.bgX * 0.6) % 960 + 960) % 960; g2.drawImage(FAR, -ox, 60); g2.drawImage(FAR, 960 - ox, 60); }
  }
  var BK = {};
  function bucket(list, f) { var b0 = Math.floor(Z.pos / SEGL); list.forEach(function (o) { var i = Math.floor(o.z / SEGL); if (i < b0 || i >= b0 + DRAWD) return; (BK[i] || (BK[i] = [])).push(f(o)); }); }
  function drawThing(g2, s, q, clip) {
    var o = q.o, f = clamp((o.z - s.i * SEGL) / SEGL, 0, 1), p, t = Z.t;
    if (q.t === 'obs') {
      p = at(s, f, o.x, 0);
      if (o.kind === 'pen') {      // 養殖のいけす（水の上の、浮きで囲んだ輪）
        var rw = 0.36 * p.sc * ROADW * W / 2, rh = Math.max(1.5, rw * 0.22); if (rw < 1 || p.y > clip) return;
        g2.strokeStyle = '#2a2a34'; g2.lineWidth = Math.max(1, rw * 0.08); g2.beginPath(); g2.ellipse(p.x, p.y, rw, rh, 0, 0, PI * 2); g2.stroke();
        g2.fillStyle = 'rgba(20,50,80,0.45)'; g2.beginPath(); g2.ellipse(p.x, p.y, rw * 0.9, rh * 0.85, 0, 0, PI * 2); g2.fill();
        for (var i = 0; i < 10; i++) { var a = i / 10 * PI * 2; g2.fillStyle = i % 2 ? '#ff7a3a' : '#ffd040'; g2.fillRect(p.x + Math.cos(a) * rw - rw * 0.05, p.y + Math.sin(a) * rh - rw * 0.09, Math.max(1, rw * 0.1), Math.max(1, rw * 0.1)); }
        return;
      }
      if (o.kind === 'wall') { spr(g2, SPR.wall, ROADW * 2.6, p.x, p.y, p.sc, clip); return; }
      var img = o.kind === 'mine' ? ((t >> 3) % 2 ? SPR.mine : SPR.mine2) : SPR[o.kind], ww = { truck: 560, barr: 620, mine: 260, cont: 640, drum: 240, boat: 640, tetra: 520 }[o.kind] || 400;
      if (o.kind === 'truck' && Z.slip > 0 && Math.abs(o.x - Z.x) < 0.3) { g2.globalAlpha = 0.5; g2.fillStyle = '#bff6ff'; var pw = 280 * p.sc * W / 2; g2.fillRect(p.x - pw, p.y - 2, pw * 2, 2); g2.globalAlpha = 1; }
      spr(g2, img, ww, p.x, p.y, p.sc, clip);
    } else if (q.t === 'foe') {
      p = at(s, f, o.x, 20);
      if (o.flash > 0 && (t >> 1) % 2) { g2.globalAlpha = 0.6; g2.fillStyle = '#ff3a4a'; var fw = 300 * p.sc * W / 2; g2.fillRect(p.x - fw, p.y - fw * 1.8, fw * 2, fw * 1.9); g2.globalAlpha = 1; }
      spr(g2, o.kind === 'gunner' ? SPR.gunner : o.shield ? SPR.shield : SPR.chaser, 480, p.x, p.y, p.sc, 9999);
    } else if (q.t === 'rival') {
      p = at(s, f, o.x, 20);
      if (o.stun > 0 && (t >> 1) % 2) g2.globalAlpha = 0.55;
      spr(g2, SPR.rival[o.id % 4], 480, p.x + (o.stun > 0 ? Math.sin(t) * 2 : 0), p.y, p.sc, 9999); g2.globalAlpha = 1;
    } else if (q.t === 'shot') {
      p = at(s, f, o.x, 50); var r0 = Math.max(1.5, 60 * p.sc * W / 2);
      g2.fillStyle = 'rgba(255,240,170,0.5)'; g2.beginPath(); g2.arc(p.x, p.y, r0 * 1.8, 0, PI * 2); g2.fill(); g2.fillStyle = '#ffffff'; g2.beginPath(); g2.arc(p.x, p.y, r0, 0, PI * 2); g2.fill();
    } else if (q.t === 'fx') {
      p = at(s, f, o.x, o.alt);
      if (o.k === 'spark') { g2.fillStyle = o.c; var z2 = Math.max(1, 30 * p.sc * W / 2); g2.fillRect(p.x, p.y, z2, z2); }
      else if (o.k === 'boom') { var u = o.t / o.T, rr = (o.big ? 520 : 320) * p.sc * W / 2 * (0.3 + u); g2.globalAlpha = 1 - u; g2.fillStyle = u < 0.3 ? '#ffffff' : u < 0.6 ? '#ffd040' : '#ff7a3a'; g2.beginPath(); g2.arc(p.x, p.y - rr * 0.4, rr, 0, PI * 2); g2.fill(); g2.globalAlpha = 1; }
    }
  }
  function tracks(g2, vis) {
    if (vis.length < 2) return; g2.fillStyle = 'rgba(24,18,36,0.13)';
    [-0.8, -0.5, -0.15, 0.15, 0.5, 0.8].forEach(function (f) {
      g2.beginPath(); var i = 0, j, k; while (i < vis.length) {
        for (j = i; j + 1 < vis.length && vis[j + 1].i - vis[j].i < 4; j++);      // とぎれた所（河口・ふさがれた道）で切る
        g2.moveTo(vis[i].p1.s.x + vis[i].p1.s.w * (f - 0.045), i ? vis[i].p1.s.y : H + 2); for (k = i; k <= j; k++) g2.lineTo(vis[k].p2.s.x + vis[k].p2.s.w * (f - 0.045), vis[k].p2.s.y);
        for (k = j; k >= i; k--) g2.lineTo(vis[k].p2.s.x + vis[k].p2.s.w * (f + 0.045), vis[k].p2.s.y); g2.lineTo(vis[i].p1.s.x + vis[i].p1.s.w * (f + 0.045), i ? vis[i].p1.s.y : H + 2); g2.closePath(); i = j + 1;
      }
      g2.fill();
    });
  }
  var ZB = null;
  function draw() {
    var g2 = gx, P = Z.pos, base = segAt(P), bp = (P % SEGL) / SEGL, ply = roadY(pz()), camY = ply + CAMH + Z.alt * 0.5, x = 0, dx = -(base.curve * bp), maxy = H, n, s;
    CD = CAMD * (1 - 0.36 * clamp((Z.spd - 90) / (VTURBO - 90), 0, 1));      // 速いほど視界が広がって、景色が流れる
    var shx = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0, shy = Z.shake > 0.5 ? (Math.random() - 0.5) * Z.shake : 0;
    if ((Z.boostT > 0 || Z.turbo) && Z.state === 'play') { shx += (Math.random() - 0.5) * 2; shy += (Math.random() - 0.5) * 2; }
    else if (Z.spd > VMAX * 0.92 && Z.state === 'play') { shx += (Math.random() - 0.5) * 0.9; shy += (Math.random() - 0.5) * 0.9; }
    g2.setTransform(1, 0, 0, 1, Math.round(shx), Math.round(shy)); g2.imageSmoothingEnabled = false; g2.globalAlpha = 1;
    sky(g2);
    sea(g2);
    var camX = Z.x * ROADW, list = [], vis = [];
    for (n = 0; n < DRAWD; n++) {
      s = SEG[base.i + n]; if (!s) break;
      project(s.p1, camX - x, camY, P); project(s.p2, camX - x - dx, camY, P);
      x += dx; dx += s.curve;
      s.clip = maxy; list.push(s);
      if (s.p1.c.z <= CD || s.p2.s.y >= s.p1.s.y || s.p2.s.y >= maxy) continue;
      if (maxy === H && s.p1.s.y < H) fillBelow(g2, s);
      drawSeg(g2, s, Math.floor(s.i / RUMBLE) % 2 === 0);
      maxy = s.p2.s.y; if (!s.gap && !s.ramp && !s.closed) vis.push(s);
    }
    tracks(g2, vis);
    BK = {};
    bucket(Z.obs, function (o) { return { t: 'obs', o: o }; }); bucket(Z.foes, function (o) { return { t: 'foe', o: o }; });
    bucket(Z.rivals.filter(function (r) { return !r.out; }), function (o) { return { t: 'rival', o: o }; });
    bucket(Z.shots, function (o) { return { t: 'shot', o: o }; }); bucket(Z.fx, function (o) { return { t: 'fx', o: o }; });
    for (n = list.length - 1; n >= 0; n--) {
      s = list[n]; if (s.p1.c.z <= CD) continue;
      var clip = s.clip;
      s.spr.forEach(function (d) { if (d.far && n > d.far) return; var q = at(s, 0, d.x, 0); spr(g2, SPR[d.img], d.w, q.x, q.y, q.sc, d.img === 'hill' ? 9999 : clip); });
      (BK[s.i] || []).forEach(function (q) { drawThing(g2, s, q, clip); });
    }
    g2.fillStyle = 'rgba(255,120,70,0.10)'; g2.fillRect(-4, -4, W + 8, H + 8);      // 夕方の光
    g2.setTransform(1, 0, 0, 1, 0, 0);
    var zb = clamp((Z.spd - VMAX * 0.9) / (VTURBO - VMAX * 0.9), 0, 1);
    if (zb > 0.04 && (Z.state === 'play' || Z.state === 'goal')) {
      if (!ZB) ZB = can(W, H);
      ZB[1].clearRect(0, 0, W, H); ZB[1].drawImage(cv, 0, 0);
      var zx = W / 2, zy = H * 0.44;
      for (var q = 1; q <= 3; q++) { var zm = 1 + zb * 0.04 * q; g2.globalAlpha = 0.26 * zb; g2.drawImage(ZB[0], zx - zx * zm, zy - zy * zm, W * zm, H * zm); }
      g2.globalAlpha = 1;
    }
  }
  function drawCraft(F, SCALE) {
    if (!CRAFT) CRAFT = buildCraft();
    var fast = Z.spd > VMAX * 0.5 && (Z.state === 'play' || Z.state === 'goal'), i, t = Z.t + Z.idleT;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (fast) {
      var u0 = clamp((Z.spd - VMAX * 0.5) / (VTURBO - VMAX * 0.5), 0, 1), hot = Z.boostT > 0 || Z.turbo, n = Math.round(8 + u0 * 52 + (Z.windT > 0 ? 10 : 0)), L = 16 + u0 * 96;
      for (i = 0; i < n; i++) {
        var a = hash(i * 7 + (t >> 1) * 13) * PI * 2, r1 = 70 + hash(i * 3 + t) * 150;
        if (Z.windT > 0 && i >= n - 10) a = (i % 2 ? 0 : PI) + (hash(i + t) - 0.5) * 0.5;
        F.strokeStyle = hot ? 'rgba(255,170,190,' + (0.35 + u0 * 0.45) + ')' : 'rgba(255,255,255,' + (0.18 + u0 * 0.4) + ')'; F.lineWidth = hash(i * 11 + t) < 0.25 ? 2 : 1;
        F.beginPath(); F.moveTo(240 + Math.cos(a) * r1, 118 + Math.sin(a) * r1 * 0.62); F.lineTo(240 + Math.cos(a) * (r1 + L), 118 + Math.sin(a) * (r1 + L) * 0.62); F.stroke();
      }
    }
    F.restore();
    var start = Z.scene === 'start' && Z.state === 'ready', riders = !start || !!Z.sev.ride;
    var UP = G.state === 'talk' ? 56 : 0;      // 会話のあいだは、下が会話の枠でかくれるので、上へずらす
    if (start && !Z.sev.craft) { drawStand(F, SCALE, 200, 196); return; }
    if (Z.inv > 0 && (Z.inv >> 2) % 2 && Z.crashT <= 0 && Z.state === 'play') return;
    var st = !riders ? 'solo' : Z.crashT > 0 || Z.state === 'over' || Z.state === 'lost' ? 'hurt' : Z.slashT > 0 ? 'slash' : 'run';
    var fr = CRAFT[st][(t >> 2) % 2], bob = Math.sin(t * 0.2) * 1.2;
    var gy = H / 2 + (CD / PZ) * (CAMH - Z.alt * 0.5) * H / 2;
    var X = 240, Y = Math.min(266, gy - 8) + bob - UP, slide = start ? clamp(1 - (Z.sceneT - Z.sev.craft) / 40, 0, 1) : 0;
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    F.fillStyle = 'rgba(0,0,0,0.3)'; F.beginPath(); F.ellipse(X - slide * 300, Math.min(268, H / 2 + (CD / PZ) * CAMH * H / 2 - 2) - UP, Math.max(8, 30 - Z.alt * 0.03), 4, 0, 0, PI * 2); F.fill();
    if (Z.surf === 3 && !Z.air && Z.spd > 30) { F.fillStyle = 'rgba(255,255,255,0.8)'; for (i = 0; i < 8; i++) F.fillRect(X - 44 + hash(i + t) * 88, Y - 6 - hash(i * 3 + t) * 14, 2, 2); F.fillStyle = 'rgba(255,255,255,0.5)'; F.fillRect(X - 46, Y - 3, 16, 2); F.fillRect(X + 30, Y - 3, 16, 2); }
    if (Z.surf === 2 && !Z.air && Z.spd > 30 && segAt(pz()).zone !== 0) { F.fillStyle = 'rgba(240,224,176,0.8)'; for (i = 0; i < 6; i++) F.fillRect(X - 40 + hash(i + t) * 80, Y - 4 - hash(i * 5 + t) * 8, 2, 2); }
    F.translate(X - slide * 300, Y); F.rotate(Z.lean + (Z.crashT > 0 && Z.crashT < 900 ? Math.sin(Z.crashT / 3) * 0.25 : 0));
    var jet = (Z.turbo && Z.state === 'play') || Z.boostT > 0;
    if (jet && Z.crashT <= 0) { F.globalAlpha = 0.22; F.drawImage(fr, -38, -72, 76, 76); F.globalAlpha = 0.1; F.drawImage(fr, -42, -68, 84, 84); F.globalAlpha = 1; }
    F.drawImage(fr, -35, -68, 70, 70);
    if (jet) { var jl = 8 + (t % 3) * 2 + (Z.boostT > 0 ? 6 : 0); F.fillStyle = (t >> 1) % 2 ? '#ff9ab0' : '#ffffff'; F.fillRect(-33, -18, 5, jl); F.fillRect(28, -18, 5, jl); }
    F.restore();
    if (start && Z.sev.craft && !Z.sev.ride) drawStand(F, SCALE, 330, 198);
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0);
    if (Z.slashT > 0) {
      var k = 1 - Z.slashT / 12;
      F.strokeStyle = 'rgba(255,79,176,' + (1 - k * 0.6) + ')'; F.lineWidth = 3; F.beginPath(); F.ellipse(240 - 38, Y - 40, 40 + k * 30, 22 + k * 8, 0, PI * 0.6, PI * 1.5); F.stroke();
      F.strokeStyle = 'rgba(55,230,255,' + (1 - k * 0.6) + ')'; F.beginPath(); F.ellipse(240 + 38, Y - 40, 40 + k * 30, 22 + k * 8, 0, PI * 1.5, PI * 2.4); F.stroke();
    }
    if (Z.crossT > 0) {
      var q = 1 - Z.crossT / 50;
      F.lineWidth = 8 * (1 - q) + 1; F.strokeStyle = 'rgba(255,79,176,' + (1 - q) + ')'; F.beginPath(); F.moveTo(60 - q * 40, 30); F.lineTo(420 + q * 40, 230); F.stroke();
      F.strokeStyle = 'rgba(55,230,255,' + (1 - q) + ')'; F.beginPath(); F.moveTo(420 + q * 40, 30); F.lineTo(60 - q * 40, 230); F.stroke();
    }
    if (Z.flash > 0) { F.fillStyle = 'rgba(255,255,255,' + Z.flash + ')'; F.fillRect(0, 0, W, H); }
    if (Z.lead < 130 && Z.state === 'play') { var va = (1 - Z.lead / 130) * (0.25 + 0.1 * Math.sin(t * 0.3)); var vg = F.createRadialGradient(240, 135, 120, 240, 135, 290); vg.addColorStop(0, 'rgba(255,40,70,0)'); vg.addColorStop(1, 'rgba(255,40,70,' + va + ')'); F.fillStyle = vg; F.fillRect(0, 0, W, H); }
    F.restore();
  }
  // はじめの会話: 艇に乗る前の 紅・蒼（と咲）が、道ばたに立つ
  function drawStand(F, SCALE, x, y) {
    var t = Z.sceneT; F.save(); F.setTransform(SCALE, 0, 0, SCALE, 0, 0); F.imageSmoothingEnabled = false;
    if (R.frame && R.drawFrame) { R.drawFrame(F, R.frame('kurenai', 'idle', (t >> 4) % 4), x, y, 0.5, -1); R.drawFrame(F, R.frame('aoi', 'idle', ((t >> 4) + 2) % 4), x + 22, y + 2, 0.5, -1); }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function faceBox(g2, who, x, y, w, h) {
    var U = R.UI, im = FACE[who];
    if (im && im.complete && im.naturalWidth) { g2.fillStyle = '#1a1030'; g2.fillRect(x, y, w, h); var sw = im.naturalWidth * 0.8, sh = sw * h / w; g2.drawImage(im, (im.naturalWidth - sw) / 2, Math.max(0, (im.naturalHeight - sh) * 0.3), sw, Math.min(sh, im.naturalHeight), x, y, w, h); }
    else if (U.drawFace && (who === 'kurenai' || who === 'aoi')) U.drawFace(g2, who, 'normal', 'hud', x, y, w, h);
    else { g2.fillStyle = '#3a2030'; g2.fillRect(x, y, w, h); }
  }
  function drawHud(g2) {
    var U = R.UI, t = Z.t + Z.idleT, i;
    if (G.state === 'talk') return;
    // 左上: 艇の傷み・電池・紅蒼交錯
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 10, 520, 150); g2.strokeStyle = '#ffd84a'; g2.lineWidth = 3; g2.strokeRect(16, 10, 520, 150);
    U.T(g2, '浮き艇', 34, 52, 26, '#ffffff', 'left', U.font, '#120a30', 4); bar(g2, 150, 32, 300, 20, Z.hp / 100, Z.hp < 35 ? '#ff4a5e' : '#5aff8a', Z.hp < 35 ? '#ff9a6a' : '#b8ffd0'); U.T(g2, '' + Math.ceil(Z.hp), 466, 52, 24, '#ffffff', 'left', U.font, '#120a30', 4);
    U.T(g2, '電池', 34, 96, 26, '#ffffff', 'left', U.font, '#120a30', 4); bar(g2, 150, 76, 300, 20, Z.bat / 100, '#ff9ab0', '#ffe0e8');
    U.T(g2, '交錯', 34, 140, 26, Z.cross >= 100 ? ((t >> 3) % 2 ? '#ffffff' : '#ff4fb0') : '#ffffff', 'left', U.font, '#120a30', 4); bar(g2, 150, 120, 300, 20, Z.cross / 100, '#ff4fb0', '#37e6ff');
    U.T(g2, '薬 ' + ((G.pl && G.pl.potions) || 0), 466, 140, 22, '#9dffb0', 'left', U.font, '#120a30', 4);
    // 右上: 区間・道のり・追っ手との距離
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1260, 10, 646, 150); g2.strokeStyle = '#bff6ff'; g2.lineWidth = 2; g2.strokeRect(1260, 10, 646, 150);
    U.T(g2, SECS[Z.sec].name, 1280, 52, 32, '#bff6ff', 'left', U.MIN || U.font, '#120a30', 5);
    g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(1280, 72, 606, 8); g2.fillStyle = '#ffd84a'; g2.fillRect(1280, 72, 606 * prog(), 8);
    for (i = 1; i < SECS.length; i++) { g2.fillStyle = '#ffffff'; g2.fillRect(1280 + 606 * (SECS[i].a * SEGL / GOAL) - 1, 66, 3, 20); }
    g2.fillStyle = '#ffffff'; g2.beginPath(); g2.arc(1280 + 606 * prog(), 76, 9, 0, PI * 2); g2.fill(); g2.fillStyle = '#ff3a4a'; g2.beginPath(); g2.arc(1280 + 606 * prog(), 73, 4, 0, PI * 2); g2.fill();
    var low = Z.lead < 130;
    U.T(g2, '追っ手との距離', 1280, 138, 24, low ? ((t >> 3) % 2 ? '#ff5a6a' : '#ffffff') : '#ffffff', 'left', U.font, '#120a30', 4);
    bar(g2, 1500, 118, 280, 20, Z.lead / 600, low ? '#ff4a5e' : '#7af3ff', low ? '#ff9a6a' : '#e0fbff'); U.T(g2, Math.round(Z.lead) + ' m', 1886, 138, 24, '#ffffff', 'right', U.font, '#120a30', 4);
    // 左: 順位
    var rk = Z.finRank || Z.rank, rc = rk === 1 ? '#ffe04a' : rk <= 3 ? '#bff6ff' : '#ffffff', big = Z.passT > 0 ? 1 + Z.passT / 100 : 1;
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(16, 176, 250, 120); g2.strokeStyle = rc; g2.lineWidth = 3; g2.strokeRect(16, 176, 250, 120);
    U.T(g2, '' + rk, 110, 276, 96 * big, rc, 'right', U.MIN || U.font, '#120a30', 9); U.T(g2, '位', 118, 270, 40, rc, 'left', U.font, '#120a30', 5); U.T(g2, '/ ' + (RIV_N + 1), 250, 272, 30, '#ffffff', 'right', U.font, '#120a30', 4);
    U.T(g2, Z.finRank ? 'FINISH' : 'POSITION', 30, 204, 20, '#ffffff', 'left', U.font, '#120a30', 3);
    if (Z.passT > 0) { g2.globalAlpha = Math.min(1, Z.passT / 14); U.T(g2, 'OVERTAKE!', 960, 600, 70, '#ffe04a', 'center', U.MIN || U.font, '#120a30', 9); g2.globalAlpha = 1; }
    // 右下: 速さ
    var kmh = Math.round(Z.spd * 3.1);
    g2.fillStyle = 'rgba(18,10,48,0.7)'; g2.fillRect(1640, 930, 266, 130); g2.strokeStyle = '#ffd84a'; g2.lineWidth = 2; g2.strokeRect(1640, 930, 266, 130);
    U.T(g2, '' + kmh, 1820, 1016, 76, Z.turbo || Z.boostT > 0 ? '#ff9ab0' : '#ffffff', 'right', U.MIN || U.font, '#120a30', 8); U.T(g2, 'km/h', 1894, 1016, 22, '#ffd84a', 'right', U.font, '#120a30', 4);
    U.T(g2, ['道', '路肩', segAt(pz()).zone === 0 ? '岸壁' : '砂浜', '海の上', '', 'ふさがれた道'][Z.surf] || '', 1894, 1048, 22, '#bff6ff', 'right', U.font, '#120a30', 4);
    // うしろの知らせ（追っ手・灯の弾が、うしろのどこにいるか）
    var P = pz();
    Z.foes.forEach(function (e) { var dz = e.z - P; if (dz > -400) return; var X = clamp(960 + (e.x - Z.x) * 560, 120, 1800), a2 = clamp(1 + dz / 3000, 0.25, 1); g2.globalAlpha = a2; g2.fillStyle = e.kind === 'gunner' ? '#ffe98a' : '#ff5a6a'; g2.beginPath(); g2.moveTo(X, 1040); g2.lineTo(X - 26, 1074); g2.lineTo(X + 26, 1074); g2.closePath(); g2.fill(); g2.globalAlpha = 1; });
    Z.shots.forEach(function (s) { var dz = s.z - P; if (dz > 0) return; var X = clamp(960 + (s.x - Z.x) * 560, 120, 1800); g2.fillStyle = (t >> 2) % 2 ? '#ffffff' : '#ffe98a'; g2.fillRect(X - 5, 980, 10, 90); U.T(g2, '！', X, 972, 40, '#ffe98a', 'center', U.font, '#120a30', 6); });
    if (Z.warnT > 0 && (t >> 3) % 2) { U.T(g2, '▶▶　浜へ　▶▶', 960, 560, 60, '#ffd040', 'center', U.MIN || U.font, '#120a30', 8); }
    if (Z.state === 'count') { var c = 3 - Math.floor(Z.cdT / 50); U.T(g2, c > 0 ? '' + c : 'GO!', 960, 470, 160, '#ffe04a', 'center', U.MIN || U.font, '#120a30', 14); }
    U.pops(g2, Z.pops, function (q) { return [q.x, q.y, q.big ? 52 : 36, q.c, q.t / 12, 7]; });
    // 左下: 操作（はじめだけ）
    if ((Z.state === 'count' || (Z.state === 'play' && Z.t < 800)) && !Z.paused) U.keys(g2, { x: 16, y: 1066, up: true, w: 560, rows: KEYS, lh: 38, c: '#bff6ff', kc: '#bff6ff', t: { y: 310, up: false, w: 520, px: 22, lh: 34 } });
    if (Z.banner) U.ribbon(g2, Z.banner, { y: 350 });
    if (Z.speech && !Z.paused) { var Sp = Z.speech; U.say(g2, { x: 460, y: 178, w: 1000, nm: NM[Sp.who], c: COL[Sp.who], text: Sp.text, a: Math.min(1, Sp.t / 12), down: true, face: function (g3, x, y, w, h) { faceBox(g3, Sp.who, x, y, w, h); } }); }
    if (Z.state === 'over' || Z.state === 'lost') U.T(g2, Z.caught ? 'つかまった……' : '艇が、こわれた……', 960, 540, 64, '#ff9ab0', 'center', U.MIN || U.font, '#120a30', 9);
    if (Z.paused) U.pause(g2, { rows: KEYS });
  }

  // ================================================================ 入口
  R.Tarumi = {
    pad: 'race',      // タッチの並びは、開聞岳と同じ（◀▶ かじ・▼ 減速・斬る・跳ぶ・ターボ・交錯・薬。加速はいつも）
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'tarumi'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      if (!built) build();
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) ckpt = 0;
      if (fromCk && !ckpt && G.stg) G.stg.time = 0;
      Z = newZ();
      if (fromCk && ckpt) { Z.sec = ckpt; Z.pos = SECS[ckpt].a * SEGL - PZ; while (Z.ev < EVT.length && EVT[Z.ev].s < SECS[ckpt].a) Z.ev++; while (Z.ob < OBS0.length && OBS0[Z.ob].z < SECS[ckpt].a * SEGL + 3000) Z.ob++; Z.lead = 400; Z.said ={ steer: 1, chaser: 1, ram: 1, truck: 1, gunner: 1 }; }
      if (!(fromCk && ckpt)) ckR = null;
      initRivals(fromCk && ckpt);
      G.state = 'shoot'; G.stateT = 0;
      var go = function () { G.state = 'shoot'; Z.state = 'count'; Z.cdT = 0; Z.scene = ''; R.bgm(ckpt >= 4 ? 'boss' : ((G.S && G.S.bgm) || 'nagisa')); };
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.state = 'ready'; Z.scene = 'start'; R.bgm('misaki'); R.beginTalk(talkKey, { mid: true, onEnd: go }); } else go();
    },
    stop: function () { Z = null; if (R.engine) R.engine(0); },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && (Z.state === 'play' || Z.state === 'count' || Z.paused)) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok) { Z.paused = false; R.snd('select'); }
      if (Z.paused) { if (R.engine) R.engine(0); return; }
      if (Z.slowT > 0) { Z.slowT--; if (Z.slowT % 2) return; }
      step();
      if (G.state === 'shoot' && Z.state === 'play') { G.time++; if (G.stg) G.stg.time++; }
      if (R.engine) R.engine(Z.state === 'play' ? 1 : Z.state === 'count' ? 0.55 : Z.state === 'goal' && Z.spd > 3 ? 0.8 : 0, Z.spd, Z.boostT > 0 || Z.turbo ? 1 : 0);
    },
    idle: function () { if (!Z) return; Z.idleT++; talkScene(); updFx(); if (R.engine) R.engine(0); },
    draw: function (F, SCALE) {
      if (!Z) return;
      draw();
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      F.drawImage(cv, 0, 0, W * SCALE, H * SCALE);
      drawCraft(F, SCALE);
    },
    drawHud: function (g2) { if (Z) drawHud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, k = Z ? Z.kills : 0, n = Z ? Z.slipN : 0, h = Z ? Z.hits : 0;
      var tp = sec <= 118 ? 3 : sec <= 135 ? 2 : sec <= 160 ? 1 : 0, kp = k >= 16 ? 3 : k >= 11 ? 2 : k >= 6 ? 1 : 0, rk = Z ? (Z.finRank || Z.rank) : RIV_N + 1, np = rk === 1 ? 3 : rk <= 3 ? 2 : rk <= 5 ? 1 : 0;
      var hp = Math.max(0, (h <= 6 ? 3 : h <= 12 ? 2 : h <= 18 ? 1 : 0) - retry), total = tp + kp + np + hp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['ふりきった追っ手', k + ' 台', kp], ['順位', rk + ' 位', np], ['被弾', h + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), hp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () { return Z ? { t: Z.t, state: Z.state, sec: Z.sec, ckpt: ckpt, seg: Math.floor(pz() / SEGL), x: +Z.x.toFixed(2), alt: Math.round(Z.alt), air: Z.air, spd: Math.round(Z.spd), hp: Z.hp, bat: Math.round(Z.bat), cross: Z.cross, lead: Math.round(Z.lead), kills: Z.kills, hits: Z.hits, rank: Z.rank, finRank: Z.finRank, passN: Z.passN, padN: Z.padN, slipN: Z.slipN, surf: Z.surf, foes: Z.foes.length, obs: Z.obs.length, shots: Z.shots.length, caught: Z.caught, why: Z.why, scene: Z.scene, speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', paused: Z.paused } : null; },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, hurt: function (n) { if (Z) { Z.inv = 0; hurt(n, 'check'); } }, sec: function (i) { if (!Z) return; ckpt = i; Z.sec = i; Z.pos = SECS[i].a * SEGL - PZ; Z.obs = []; Z.foes = []; Z.shots = []; Z.ob = 0; while (Z.ob < OBS0.length && OBS0[Z.ob].z < Z.pos + PZ + 2000) Z.ob++; Z.ev = 0; while (Z.ev < EVT.length && EVT[Z.ev].s < SECS[i].a) Z.ev++; }, warp: function (seg) { if (!Z) return; Z.pos = seg * SEGL - PZ; Z.obs = []; Z.ob = 0; while (Z.ob < OBS0.length && OBS0[Z.ob].z < Z.pos + PZ + 2000) Z.ob++; } },
    core: { z: function () { return Z; }, pz: function () { return pz(); }, seg: function (z) { return segAt(z); }, SECS: SECS, SAY: SAY, M: M, consts: function () { return { SEGL: SEGL, LANE: LANE, WALL: WALL, SAND: SAND, DEEP: DEEP, RAMP_I: RAMP_I, GOAL: GOAL, LEN: LEN, VMAX: VMAX }; }, obs0: function () { return OBS0; } }
  };

  // ステージの登録（STAGES[25]）。第5章のマップの 3 つめのマス（62_map.js の CH[4].stages[2]）
  R.STAGES.push({
    id: 'tarumi', ch: 5, shooter: 'tarumi', title: '第3話　垂水　なぎさの逃走', sub: 'STAGE 3  -  TARUMIZU : DASH ALONG THE SHORE', bgm: 'nagisa', len: 480,
    talk: 'tarumi', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
