// ステージの地形データと、地形・遠景のドット絵
(function () {
  'use strict';
  var R = window.REBELL, GY = R.GY;
  var ST = ['#24213f', '#2f2b55', '#3d3868', '#4f4984', '#655e9e', '#8078b8', '#a39bd0'];

  R.STAGES = [
    {
      id: 'city', title: '第1話　ネオン廃都の水道橋', sub: 'STAGE 1  -  NEON RUINS AQUEDUCT', bgm: 'stage1', len: 3840, talk: 'stage1',
      // 高低差のある地形（配置は Codex の設計。上の道と下の道の 2 層で、上の道は穴の手前で下に合流する）
      //   blocks = 石の段 [x, 幅, 高さ]（地面から積み上がった、乗れる壁。側面は壁キックで蹴れる）/ spikes = トゲ [x, 幅]
      //   springs = バネ [x, …]（踏むと約 134 ドット跳ね上がる）/ movers = 動く足場 [x, y, 幅, dx, dy, 周期フレーム]（2 点の間を往復）
      //   plats = 下からすり抜けられる足場 [x, y, 幅]
      // 下の道は、紅のふつうのジャンプ（高さ 60・段差 48 まで）だけで通れる。落ちると即ゲームオーバーなので、穴の手前には 60 ドットの平地を残す
      ground: [[0, 880], [990, 1480], [1600, 2290], [2390, 3840]],
      blocks: [[300, 54, 32], [354, 62, 68], [1008, 52, 36], [1060, 60, 76], [1172, 64, 130], [1830, 58, 32], [2050, 58, 40], [2620, 56, 32]],
      spikes: [[626, 36], [1318, 36], [1920, 36], [2140, 30], [2716, 36]],
      springs: [478, 1730, 2460],
      movers: [[596, 96, 64, 56, -16, 120], [1900, 100, 68, 68, -24, 144]],
      plats: [[444, 112, 64], [534, 88, 58], [724, 104, 64], [908, 168, 54],
      [1120, 150, 30], [1142, 108, 30], [1256, 80, 76], [1350, 116, 52], [1510, 168, 58],
      [1786, 88, 84], [2048, 88, 72], [2144, 120, 60], [2316, 168, 52],
      [2516, 88, 80], [2620, 76, 82], [2730, 100, 62], [2810, 136, 54], [3180, 138, 64], [3560, 138, 64]],
      enemies: [['robot', 260], ['robot', 386], ['robot', 562], ['robot', 692], ['drone', 704, 60], ['robot', 794],
      ['robot', 1032], ['drone', 1262, 104], ['robot', 1280], ['robot', 1380], ['drone', 1394, 86],
      ['robot', 1802], ['robot', 1858], ['drone', 1890, 128], ['robot', 1992], ['drone', 2050, 56], ['robot', 2080],
      ['robot', 2190], ['robot', 2530], ['drone', 2560, 124], ['robot', 2648], ['robot', 2790], ['drone', 2804, 82], ['robot', 2836]],
      items: [['crystal', 328, 140], ['crystal', 391, 102], ['crystal', 494, 103], ['crystal', 522, 52], ['crystal', 566, 68], ['crystal', 750, 82], ['crystal', 934, 148],
      ['crystal', 1132, 130], ['crystal', 1160, 88], ['crystal', 1202, 44], ['chest', 1294, 80], ['crystal', 1538, 148],
      ['crystal', 1746, 103], ['crystal', 1774, 52], ['crystal', 1820, 68], ['crystal', 2076, 66], ['crystal', 2342, 148],
      ['crystal', 2476, 103], ['crystal', 2504, 52], ['crystal', 2550, 68], ['chest', 2660, 76], ['crystal', 2762, 80], ['potion', 2980, 176]],
      checkpoints: [150, 1650, 2920],
      ruins: [[24, 3], [1610, 2], [2880, 2], [3700, 1]],
      boss: { type: 'guard', x: 3560, arena: [3040, 3800], trigger: 3130, name: '重機兵ガーディアン', sub: 'HEAVY GUARDIAN' }
    },
    {
      // 縦に登るステージ: 画面 1 枚ぶんの幅（カメラは横に動かない）の鉄塔を、技を使い分けて上へ登る。
      //   配置は Codex と相談して決めた（区間ごとに技を 1 つ教え、終盤で組み合わせる）:
      //     A ふもと（ジャンプ・二段ジャンプ）→ B 壁キックの縦穴 → C 動く足場と崩れる足場・バネ → D 上昇気流 →
      //     E 分かれ道（紅は鎖の楔をたぐって縦に、蒼は空中ダッシュと空中射撃の浮きで横に大きく渡る）→ F レーザー柵 →
      //     G 最後の縦穴（壁キック → ダッシュ → 楔、の連携）→ H てっぺん
      //   plats は下からすり抜けられる。カメラは登った高さに合わせて上がるだけで、下には戻らない。画面の下へ消えたら、その場でゲームオーバー（つづきは最後の端末から）。
      //   y は上ほど小さい（地面 = 192、てっぺん = -2100）。checkpoints / springs / rings は [x, y]、walls / fans = [x, y, 幅, 高さ]、
      //   crumbles = 崩れる足場 [x, y, 幅]、lasers = レーザー柵 [x, y, 幅, 周期, ずれ]、goal = てっぺんの足場（立つとステージクリア。ボスはいない）
      id: 'tower', title: '第2話　天を衝く鉄塔', sub: 'STAGE 2  -  SKYWARD TOWER', bgm: 'city', len: 480, vertical: true, talk: 'tower',
      top: -2310, startX: 100, pxPerM: 14,
      ground: [[0, 480]],
      walls: [[176, -414, 24, 250], [272, -414, 24, 250], [176, -2040, 24, 186], [276, -2040, 24, 186]],
      springs: [[124, -696]],
      movers: [[150, -462, 64, 136, -50, 156]],      // [x, y, 幅, dx, dy, 周期]
      crumbles: [[320, -556, 70], [245, -602, 60]],
      fans: [[144, -928, 64, 132], [283, -1105, 66, 141]],
      rings: [[117, -1276], [86, -1398], [258, -1510], [268, -2130]],
      lasers: [[293, -1542, 87, 180, 0], [180, -1732, 68, 160, 40], [252, -1954, 24, 144, 0]],
      plats: [
        // A ふもと
        [72, 145, 103], [134, 98, 110], [207, 51, 90], [160, 4, 100], [147, -78, 90], [168, -120, 135],
        // B 壁キックの縦穴（中の小さな出っ張りは、二段ジャンプでも登れる救済）
        [200, -190, 28], [244, -263, 28], [200, -336, 28], [152, -420, 180],
        // C 動く足場・崩れる足場・バネ（-537 は崩れる足場から落ちたときの受け床、-610 は機兵の寄り道）
        [230, -537, 174], [162, -648, 95], [84, -696, 90], [355, -610, 103], [104, -802, 116],
        // D 上昇気流
        [187, -920, 110], [238, -970, 105], [238, -1097, 64], [166, -1150, 120],
        // E 紅の道（楔の下の棚）と、蒼の道（右 → 左 → 右）・合流の床
        [78, -1288, 80], [61, -1407, 72],
        [344, -1228, 92], [64, -1324, 86], [259, -1410, 104], [190, -1204, 120], [176, -1500, 148],
        // F レーザー柵
        [324, -1476, 125], [296, -1550, 90], [292, -1628, 100], [208, -1676, 114], [114, -1656, 200], [145, -1758, 110], [168, -1810, 136],
        // G 最後の縦穴 と H てっぺん
        [200, -1902, 76], [152, -2040, 192], [40, -2100, 400]],
      goal: [40, -2100, 400],      // てっぺんの足場（ボス戦の場。幅を広げてある）
      // ボス「井立 快晴」: てっぺんに着くと、空から降ってくる（53_idachi.js）。倒すとクリア
      boss: { type: 'idachi', x: 360, name: '井立 快晴', sub: 'GUARDIAN OF THE DRAGON  -  IDACHI KAISEI' },
      enemies: [['drone', 390, 10], ['robot', 414, -610], ['drone', 401, -1040]],
      items: [['crystal', 124, 129], ['crystal', 189, 82], ['crystal', 252, 35], ['crystal', 192, -94],
      ['crystal', 236, -220], ['crystal', 236, -290], ['crystal', 236, -360], ['crystal', 214, -206],
      ['crystal', 300, -575], ['crystal', 275, -620], ['chest', 440, -610], ['crystal', 124, -760], ['potion', 150, -818],
      ['crystal', 176, -880], ['crystal', 176, -840], ['crystal', 316, -1060], ['crystal', 316, -1020],
      ['crystal', 117, -1240], ['crystal', 86, -1362], ['crystal', 258, -1474], ['crystal', 390, -1244], ['crystal', 107, -1340], ['crystal', 311, -1426],
      ['potion', 200, -1516], ['crystal', 336, -1566], ['crystal', 262, -1692], ['crystal', 200, -1774],
      ['crystal', 238, -1918], ['crystal', 238, -1990], ['crystal', 268, -2094]],
      checkpoints: [[219, -120], [205, -420], [121, -802], [230, -1150], [305, -1500], [219, -1810]]
    },
    {
      // 空中のステージ（強制スクロール）: 鉄塔のてっぺんから、結界の上の空を、飛空艇・エアカー・浮き足場を乗り継いで学園へ渡る。
      //   画面は path に沿って、右上へゆっくり進み続ける（止まらない）。画面の左端に押し出され、画面の下へ落ちたらゲームオーバー（つづきは最後の端末から）。
      //   path = カメラの道のり [カメラの左端の x, カメラの上向きの量 cam.y]（間は直線でつなぐ。cam.y が増えるほど、上の景色が映る）。speed = 1 フレームに進む量
      //   plats = 浮き足場 [x, y, 幅]（下からすり抜けられる）。y は世界の y（上ほど小さい）
      //   movers = 乗り物 [x, y, 幅, dx, dy, 周期, 種類]（2 点の間を往復）。種類: 'ship' = 飛空艇（広い甲板）、'car' = エアカー（屋根に乗る）、省略 = 浮きリフト
      //   goal = 学園の手前に浮かぶ、大きな飛空艇の着艦デッキ（乗るとステージクリア）
      id: 'sky', title: '第3話　紅月の空中回廊', sub: 'STAGE 3  -  SKY CORRIDOR', bgm: 'city', len: 3780, sky: true, talk: 'sky',
      speed: 0.5, startX: 80, startY: 176, pxPerM: 14, goalMsg: '着艦！ ― 結界の上を越えた', endTalk: 'sky_end',
      path: [[0, 0], [360, 0], [1000, 240], [1260, 240], [1900, 500], [2160, 500], [2800, 720], [3300, 720]],
      ground: [],
      plats: [[0, 176, 170], [210, 160, 60], [520, 150, 60], [600, 140, 50], [820, 84, 56], [1150, -30, 60], [1240, -64, 70],
      [1560, -96, 60], [1770, -176, 54], [1910, -250, 60], [2110, -320, 90], [2470, -352, 56], [2676, -426, 64], [3040, -544, 60], [3110, -548, 360]],
      movers: [[300, 170, 150, 60, -6, 320, 'ship'], [680, 110, 44, 72, 0, 200, 'car'], [900, 60, 40, 0, -50, 180], [960, 10, 170, 50, -10, 360, 'ship'],
      [1330, -60, 200, 70, -6, 400, 'ship'], [1640, -130, 44, 84, -24, 200, 'car'], [1850, -196, 40, 0, -46, 170], [1990, -276, 44, 80, -30, 210, 'car'],
      [2220, -318, 180, 80, -8, 380, 'ship'], [2550, -384, 44, 92, -30, 200, 'car'], [2770, -456, 40, 0, -44, 170], [2830, -506, 160, 60, -10, 360, 'ship']],
      enemies: [['drone', 450, 110], ['drone', 760, 50], ['drone', 1100, -80], ['robot', 1290, -64], ['drone', 1480, -130], ['drone', 1720, -210],
      ['drone', 1990, -340], ['drone', 2420, -390], ['drone', 2640, -470], ['drone', 2950, -580]],
      items: [['crystal', 250, 140], ['crystal', 380, 150], ['crystal', 545, 130], ['crystal', 700, 90], ['crystal', 848, 64], ['crystal', 1050, -15], ['crystal', 1180, -50],
      ['potion', 1300, -80], ['crystal', 1420, -80], ['crystal', 1590, -116], ['crystal', 1700, -150], ['crystal', 1797, -196], ['crystal', 1940, -270], ['crystal', 2050, -300],
      ['chest', 2185, -320], ['crystal', 2300, -340], ['crystal', 2498, -372], ['crystal', 2610, -410], ['crystal', 2708, -446], ['crystal', 2900, -530], ['crystal', 3070, -564]],
      checkpoints: [[1262, -64], [2135, -320]],
      goal: [3110, -548, 360]
    },
    {
      id: 'school', title: '第4話　玉龍学園　紅い月の下で', sub: 'STAGE 4  -  GYOKURYU ACADEMY', bgm: 'school', len: 3360, talk: 'school',
      // 足場だけの過酷なステージ: 地面があるのは、出発点（〜400）・小さな島 2 つ・中ボスの区間・龍の岸だけ。
      // あとは底なしの穴の上を、小さな足場・動く足場・石の柱（blocks。穴の底から立つ）で渡る。落ちると即ゲームオーバー。
      // 足場の間は 16〜50 ドット、上がり幅は 40 ドットまで（紅のふつうのジャンプで届く）。動く足場は、近づくのを待って乗る。
      // 龍との戦い（2764〜3046）も穴の上: 固定の足場 4 つと動く足場 2 つ。龍は空を飛び回り、ときどき右の岸（3046〜）に降りて羽を休める
      ground: [[0, 400], [990, 1090], [1560, 1640], [2090, 2764], [3046, 3360]],
      blocks: [[760, 48, 70], [1320, 44, 110], [1408, 44, 130]],
      spikes: [[1052, 24]],
      springs: [1082],
      movers: [[570, 120, 40, 50, 0, 140], [1180, 150, 44, 0, -60, 150], [1730, 140, 44, 60, -40, 160], [2838, 166, 40, 70, -34, 124], [2884, 100, 40, 64, 0, 136]],
      plats: [[430, 170, 44], [505, 140, 40], [690, 110, 40], [842, 150, 40], [900, 128, 40],
      [1120, 160, 40], [1250, 96, 40], [1490, 100, 40],
      [1672, 160, 40], [1850, 96, 40], [1920, 130, 40], [1992, 160, 50],
      [2784, 158, 36], [2870, 120, 32], [2946, 86, 32], [3004, 152, 32]],
      enemies: [['robot', 300], ['drone', 520, 96], ['drone', 700, 66], ['drone', 880, 88], ['robot', 1040], ['drone', 1150, 110],
      ['drone', 1290, 50], ['robot', 1342], ['drone', 1470, 56], ['robot', 1600], ['drone', 1700, 110], ['drone', 1880, 56], ['drone', 2000, 110]],
      items: [['crystal', 452, 150], ['crystal', 525, 120], ['crystal', 710, 90], ['crystal', 862, 130], ['crystal', 920, 108],
      ['chest', 1016, 192], ['crystal', 1100, 112], ['crystal', 1114, 72], ['crystal', 1140, 140], ['crystal', 1270, 76], ['crystal', 1430, 42], ['crystal', 1510, 80], ['potion', 1620, 176],
      ['crystal', 1692, 140], ['crystal', 1870, 76], ['crystal', 2012, 140], ['crystal', 2806, 138], ['crystal', 2964, 66]],
      checkpoints: [340, 2150, 2704],
      sakura: [96, 2170, 2600],
      gate: 196,
      // 中ボス: 桜の下で立ちはだかる空手使い（一騎打ち。画面 1 枚ぶんの広さで、カメラは動かない）。
      // ここにいた機兵 2 体とドローン 1 体・薬は外し、薬は中ボスが置いていく。3 つ目の端末は、中ボスの先（龍の手前）へ移した
      mid: { type: 'karate', x: 2545, arena: [2190, 2670], trigger: 2300, name: '黒瀬 龍士', sub: 'MID BOSS  -  KUROSE RYUJI', bgm: 'midboss' },
      boss: { type: 'dragon', x: 3160, arena: [2740, 3250], trigger: 2752, name: '玉　龍', sub: 'GYOKURYU  -  THE JADE DRAGON' }
    },
    {
      // 第2章 第1話（2026-11-28 の要望「夜でなく、明るい街にして少し長めのマップを進むステージ」）: 谷山の臨海通りを、昼間に南へ走り抜ける。
      //   ch = 章（なければ第1章。第3章 第1話の名瀬は ch: 3）。day = 昼のステージ（空・遠景・地形を昼の絵に。月・ネオンの霧・雨・光のにじみは出さない）
      //   第1章の第1話（3840）より長い 5400。穴は浅めで、海ぞいの運河（落ちるとゲームオーバー）。石の段の代わりに、コンテナを積む
      //   運河の手前と向こう岸のすぐ近くには、地上の機兵を置かない（跳ぶところでぶつかって、押し戻されないように）。
      //   ボスはいない: 通りの終わりの道路標識の下（goal）まで行くとクリア。posters = 帝国の手配書の立て看板の x
      id: 'taniyama', ch: 2, day: true, title: '第1話　谷山　白昼の臨海通り', sub: 'STAGE 1  -  TANIYAMA BAYSIDE', bgm: 'city', len: 5400,
      talk: 'taniyama', endTalk: 'taniyama_end', withMako: true,      // withMako = ステージの前の会話に大森がいる（会話の途中で別行動へ。50_game.js）
      goalMsg: '臨海通りを抜けた！ ― 南へ',
      // アクションを足した版（2026-11-28 の要望「もっとアクション性があるステージに」。ユーザーが選んだ 3 つ: 乗り物と仕掛け・敵の待ち伏せ・追われる区間）
      //   乗り物: movers の 7 番目が 'truck' = 走るトラック（荷台に乗って、スパイク帯を越える）、'crane' = クレーンのつり荷（運河の上を行き来する）
      //   仕掛け: crumbles = 崩れる足場（2 つ目の運河）、lasers = レーザー柵（ひざの高さ。跳び越えるか、消えるのを待つ）
      //   ambushes = 待ち伏せ: trigger を越えると arena に閉じこめられ、waves を全部倒すまで進めない（50_game.js の updStageEvents）
      //   chase = 追われる区間: trigger を越えると、帝国の重装ローラー車が後ろから迫る。to まで走り抜けると、標識の柱にぶつかって止まる
      //   運河は 116〜130 ドット（二段ジャンプなら届く。つり荷・崩れる足場に乗れば楽）
      ground: [[0, 1320], [1436, 2570], [2700, 3920], [4036, 5400]],
      blocks: [[420, 64, 30], [484, 64, 58], [900, 70, 32], [1180, 56, 40], [1560, 64, 32], [1624, 64, 64], [1688, 64, 96],
      [2780, 64, 30], [2844, 64, 62], [4130, 64, 34], [4194, 64, 68], [4600, 60, 40], [4860, 64, 34]],
      spikes: [[700, 180], [1500, 30], [2960, 200], [4420, 30], [4740, 30]],
      springs: [1000, 3740],
      movers: [[690, 146, 56, 132, 0, 210, 'truck'], [1318, 150, 50, 80, 0, 170, 'crane'], [2950, 146, 56, 76, 0, 180, 'truck'], [3076, 146, 56, 76, 0, 180, 'truck'],
      [3918, 150, 50, 80, -12, 170, 'crane']],
      crumbles: [[2578, 176, 36], [2624, 164, 36], [2668, 178, 30]],
      lasers: [[1880, 181, 40, 150, 0], [3800, 181, 40, 150, 60]],
      plats: [[560, 120, 70], [960, 130, 70], [1100, 104, 60], [1760, 100, 80], [1950, 128, 60], [2150, 120, 70], [2260, 92, 60],
      [2420, 124, 64], [2930, 96, 60], [3180, 100, 70], [3420, 126, 64], [3520, 96, 60],
      [4270, 100, 70], [4380, 124, 60], [4700, 116, 70], [4960, 128, 64]],
      enemies: [['robot', 620], ['drone', 780, 60], ['robot', 1060], ['drone', 1130, 80], ['robot', 1240],
      ['drone', 1700, 50], ['robot', 1820], ['robot', 1990], ['drone', 2760, 70], ['robot', 2900], ['drone', 3060, 50],
      ['robot', 3240], ['drone', 3850, 70]],
      ambushes: [
        { trigger: 2200, arena: [2040, 2560], waves: [[['robot', 2090], ['robot', 2510], ['drone', 2300, 132]], [['robot', 2080], ['robot', 2520], ['drone', 2180, 132], ['drone', 2420, 132]]] },
        { trigger: 3380, arena: [3190, 3710], waves: [[['robot', 3240], ['robot', 3660], ['drone', 3330, 132], ['drone', 3560, 132]], [['robot', 3230], ['robot', 3450], ['robot', 3670], ['drone', 3300, 132], ['drone', 3600, 132]]] }
      ],
      chase: { trigger: 4110, to: 5110, speed: 1.45 },
      items: [['crystal', 450, 140], ['crystal', 516, 112], ['crystal', 595, 100], ['crystal', 740, 120], ['crystal', 800, 120], ['crystal', 860, 120], ['crystal', 995, 110], ['crystal', 1130, 84],
      ['chest', 1212, 152], ['crystal', 1360, 126], ['crystal', 1400, 126], ['crystal', 1590, 140], ['crystal', 1656, 108], ['crystal', 1720, 76], ['potion', 1800, 80],
      ['crystal', 1980, 108], ['crystal', 2185, 100], ['crystal', 2290, 72], ['crystal', 2452, 104], ['crystal', 2596, 156], ['crystal', 2642, 144], ['crystal', 2812, 140], ['crystal', 2876, 110],
      ['crystal', 2990, 122], ['crystal', 3060, 122], ['crystal', 3130, 122], ['chest', 3215, 80], ['crystal', 3452, 106], ['crystal', 3550, 76], ['potion', 3760, 176],
      ['crystal', 3960, 118], ['crystal', 4010, 112], ['crystal', 4162, 140], ['crystal', 4226, 106], ['crystal', 4305, 80], ['crystal', 4410, 104], ['crystal', 4735, 96],
      ['crystal', 4992, 108]],
      checkpoints: [150, 1470, 2740, 4072],
      posters: [300, 1150, 2000, 2440, 3500, 4500],
      goal: [5200, GY, 200]
    },
    {
      // 第2章 第2話（2026-11-28 の要望。ユーザーが選んだ形: 夕方の動物園・ボスあり・大倉 咲は会話で登場）: 平川動物公園。
      //   day + dusk = 昼の絵の作りを使い、夕焼けの色をかぶせる（55_render.js の renderBack）。中景は動物園の丘（buildZooMid）、地形は buildZoo。
      //   帝国に乗っ取られた園内を、右へ進む。岩（blocks）を登り、お堀（穴）をゴンドラ（movers の 'gondola'）や足場で渡る。
      //   signs = 案内板 [x, 文字]（文字は 90_main.js の dayDecals）。cages = 檻 [x, 中の動物]（絵だけ）
      //   ボスは、帝国の機獣（重機兵ガーディアンの動きを使い、ツノ・キバ・尾を描き足したもの。skin: 'beast'）。倒すと、大倉 咲が現れる（会話 beast_end）
      // 2026-12-05 に難しくした（要望「動物園のステージが簡単なので、もっとステージのアクション要素を難しくして」）。
      //   ユーザーの答え: 動物型の新しい敵・足場と罠を難しく・ボスに新しい技。難しさは「かなり」（何度かやりなおす前提）。
      //   機獣ザル（monkey）・機獣フラミンゴ（bird）・機獣サイ（rhino）とボスの新しい技は 56_zoo_beasts.js。ボスの体力 760 → 1150。
      //   お堀を広げ（ゴンドラの乗り継ぎ・崩れる足場・フラミンゴに狙われるデッキ）、いばらの上を崩れる足場で渡り、レーザーを交互に点く並びにした。
      //   待ち伏せは「檻が開いた」機獣の 3 波。cages の 'open' = 扉の開いた空の檻。並べ方・数字は、すべて私の解釈
      id: 'hirakawa', ch: 2, day: true, dusk: true, title: '第2話　夕暮れの動物公園', sub: 'STAGE 2  -  HIRAKAWA ZOO', bgm: 'school', len: 5400,
      talk: 'hirakawa',
      ground: [[0, 1000], [1210, 2300], [2640, 3540], [3840, 5400]],
      blocks: [[360, 60, 34], [420, 60, 62], [760, 56, 40], [1420, 60, 34], [1480, 60, 66], [2166, 46, 30], [2212, 46, 58]],
      spikes: [[580, 60], [1900, 190], [4380, 64]],
      springs: [4060],
      // お堀 1: ゴンドラ 1 台（フラミンゴが上から）。お堀 2: ゴンドラ 2 台の乗り継ぎ（間に小さな崩れる足場）。お堀 3: 崩れる足場 2 つ → デッキ（フラミンゴが狙う）→ 崩れる足場
      //   movers の順番で動きのずれ（ph = 番号 × 37）が決まる。奥のゴンドラ（2600 から左へ）を先に書くと、手前のゴンドラが右の端に着くころ、奥のゴンドラが近づいてくる
      movers: [[990, 150, 52, 166, 0, 190, 'gondola'], [2600, 128, 48, -126, 20, 200, 'gondola'], [2290, 150, 48, 120, 0, 200, 'gondola']],
      crumbles: [[1972, 140, 34], [2044, 150, 34], [2448, 176, 26], [3560, 168, 34], [3634, 150, 34], [3786, 150, 34]],
      lasers: [[2800, 181, 34, 110, 0], [2858, 150, 34, 110, 55], [2916, 181, 34, 110, 55], [4470, 181, 40, 100, 30]],
      plats: [[500, 120, 70], [640, 96, 60], [840, 128, 60], [1890, 150, 44], [3160, 130, 120], [3706, 132, 40], [4090, 104, 60], [4190, 80, 56]],
      enemies: [['robot', 300], ['monkey', 670, 96], ['bird', 820, 74], ['monkey', 930], ['bird', 1110, 72],
      ['drone', 1460, 60], ['robot', 1700], ['rhino', 1830], ['monkey', 1912, 150], ['bird', 2000, 74], ['monkey', 2189], ['monkey', 2235],
      ['drone', 2760, 70], ['bird', 3490, 74], ['bird', 3760, 74], ['drone', 4150, 70], ['monkey', 4218, 80], ['rhino', 4330], ['bird', 4420, 74]],
      ambushes: [{ trigger: 3110, arena: [3000, 3440], msg: '檻が開いた！ ― 機獣たちを倒しきるまで、先へ進めない', waves: [
        [['monkey', 3040], ['monkey', 3400], ['bird', 3220, 80]],
        [['rhino', 3060], ['robot', 3380], ['bird', 3140, 80], ['bird', 3320, 80]],
        [['monkey', 3030], ['monkey', 3410], ['robot', 3060], ['drone', 3120, 120], ['drone', 3320, 120]]] }],
      items: [['crystal', 390, 136], ['crystal', 450, 108], ['crystal', 535, 100], ['crystal', 670, 76], ['crystal', 788, 130], ['crystal', 870, 108],
      ['crystal', 1060, 126], ['crystal', 1130, 126], ['crystal', 1450, 136], ['chest', 1510, 126], ['crystal', 1640, 168], ['crystal', 1780, 168],
      ['crystal', 1912, 128], ['crystal', 1989, 118], ['crystal', 2061, 128], ['potion', 2108, 176], ['crystal', 2189, 140], ['crystal', 2235, 112],
      ['crystal', 2400, 126], ['crystal', 2540, 108], ['crystal', 2832, 140], ['crystal', 2950, 140], ['chest', 3220, 130], ['crystal', 3490, 150],
      ['crystal', 3577, 146], ['crystal', 3651, 128], ['crystal', 3801, 128], ['crystal', 3960, 170], ['crystal', 4110, 82], ['crystal', 4140, 82],
      ['chest', 4230, 80], ['potion', 4524, 176]],
      checkpoints: [150, 1254, 2690, 3880, 4560],
      posters: [240, 3470],
      signs: [[60, '平川動物公園', 'HIRAKAWA ZOO'], [1234, 'ゾウ', 'ELEPHANT'], [2096, 'サル山', 'MONKEY HILL'], [2664, 'フラミンゴ', 'FLAMINGO'], [3930, 'コアラ館', 'KOALA HOUSE']],
      cages: [[520, 'giraffe'], [1284, 'elephant'], [1740, 'open'], [2716, 'flamingo'], [3200, 'open'], [4010, 'koala'], [4250, 'open']],
      // 桜島の噴火（56_zoo_volcano.js。2026-12-05 の要望「桜島が噴火して隕石が落ちてくるギミックをこのステージのみ追加して」）。
      //   ユーザーの答え: 道中だけ（ボス戦では噴火しない）・隕石の落ちた所が燃える・足場をこわす。数字は私の解釈:
      //   first = 最初の噴火までのフレーム、gap = 次の噴火までの幅、n = 1 回に降る隕石の数（x2 より先では n2）、until = この x より先では新しく噴火しない（最後の端末）
      volcano: { first: 360, gap: [1080, 1380], n: 3, n2: 4, x2: 2600, until: 4560 },
      boss: { type: 'guard', skin: 'beast', hp: 1150, x: 5140, arena: [4620, 5380], trigger: 4710, name: '帝国機獣 ベヒモス', sub: 'IMPERIAL MECHA BEAST  -  BEHEMOTH', talk: 'beast', endTalk: 'beast_end' }
    },
    {
      // 第2章 第3話（喜入）: シューティング。shooter = 世界の更新と描画を R.Shooter（70_shooter.js。rebell_src/stg の断片から make_shooter.py が作る）に任せる。
      //   R.startStage の最後で R.Shooter.start へ渡り、G.state は 'shoot' になる（90_main.js）。地形の絵は作らない（buildStages）。
      //   ground・plats・enemies・items・checkpoints・goal は、R.buildStages と R.startStage が必ず読むので、空でも書いておく（goal は届かない所）
      //   ステージの前の会話（talk: 'kiire'）だけは、世界の絵で出す: 喜入の岸壁・夕方（day + dusk。中景は buildKiireMid、地形は buildKiire）。
      //   紅 150・蒼 200・咲 254（withSaki = 咲が最初から立っている。37_saki.js）・たまりん 110（38_tamarin.js）。カメラは動かない（len = 画面の幅）
      id: 'kiire', ch: 2, day: true, dusk: true, shooter: true, title: '第3話　喜入　竜、夕空を翔ける', sub: 'STAGE 3  -  KIIRE OIL TERMINAL', bgm: 'city', len: 480,
      talk: 'kiire', startX: 150, withSaki: true,
      ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第2章 第4話（指宿）: 縦スクロールのシューティング。shooter: 'v' = R.VShooter（71_vshooter.js）が受けもつ。自機は大倉 咲のマンタ（紅と蒼が背に乗る）。
      //   ステージの前の会話（talk: 'ibusuki'）は、戦場の絵（夜明けの海とマンタ）の上に出す。地形の絵は作らない（buildStages）。空の配列は R.startStage が読むので書いておく
      id: 'ibusuki', ch: 2, day: true, shooter: 'v', title: '第4話　指宿　朝の海をマンタで', sub: 'STAGE 4  -  IBUSUKI MORNING SEA', bgm: 'city', len: 480,
      talk: 'ibusuki', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第2章 第5話（開聞岳）: 三ノ宮先生の登山用バイクで山を登るレース。shooter: 'race' = R.Race（72_race.js）が受けもつ（2026-12-01 の要望）。
      //   紅が運転、蒼がうしろで刀。山頂で帝国騎士が初めて姿を見せる（会話 kaimon_end）。地形の絵は作らない（buildStages）
      id: 'kaimon', ch: 2, day: true, shooter: 'race', title: '第5話　開聞岳　薩摩富士を駆けのぼれ', sub: 'STAGE 5  -  MT. KAIMON HILL CLIMB', bgm: 'city', len: 480,
      talk: 'kaimon', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第2章 第6話（池田湖へ）: 開聞岳を下って、帝国のバイク部隊から逃げる横スクロールのバイクレース。shooter: 'chase' = R.Chase（73_chase.js）が受けもつ（2026-12-02 の要望）。
      //   夕方の山頂から、夜の池田湖まで。最後はバイク部隊の部隊長（帝王の直接の命令で動く部隊。騎士ではない）。池田湖で三ノ宮先生たちと合流する（会話 ikeda_end）
      id: 'ikeda', ch: 2, day: true, shooter: 'chase', title: '第6話　池田湖へ　追っ手を振り切れ', sub: 'STAGE 6  -  DOWNHILL CHASE TO LAKE IKEDA', bgm: 'school', len: 480,
      talk: 'ikeda', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第3章 第1話（名瀬）: 上から見た港町を歩く、見下ろしの潜入ステージ。shooter: 'top' = R.TopDown（74_topdown.js・町の形は 74_top_map.js）が受けもつ。
      //   2026-12-03 の要望「第3章の名瀬ステージのステルスステージを…２Dマップのような見下ろしステージにしてください」。紅と蒼の絵は今の横向きのコマを使う（ユーザーの答え）。
      //   それまでは横スクロールの潜入ステージ（2026-12-02。stealth: true、57_stealth.js・buildPort）だった。その部品はファイルに残してあるが、いまは使っていない。
      //   名瀬港 → 魚市場（市場の鍵）→ シャッター → 商店街 → 船だまり（桟橋のレバー）→ 石垣の門 → 石垣の道 → 大浜海岸への標識。ボスはいない。
      //   会話は naze（スタートの前。ほのかが岸壁に立っていて、終わると近道へ歩いていく）と naze_end（ゴールのあと）。どちらも R.TopDown が出す。中身は私の解釈
      id: 'naze', ch: 3, day: true, shooter: 'top', title: '第1話　名瀬　港町に潜入せよ', sub: 'STAGE 1  -  NAZE PORT INFILTRATION', bgm: 'city', len: 480,
      talk: 'naze', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 外伝「黒き騎士の離反」（2026-12-02 の要望「第二章と第三章の間に、外伝を入れたい。謎の騎士（黒瀬）が帝国から脱出するストーリー。
      //   ドット絵は帝国騎士のものを使用。追っ手から横スクロールアクションで逃げるステージ」）。ユーザーの答え: 昔の話（騎士をやめた日）/
      //   開聞岳の騎士は追っ手の隊長として戦う / 池田湖のあとに自動で始まる（62_map.js の R.gaidenStart。クリアすると第3章のプロローグへ）。
      //   solo = 黒瀬ひとり（動きは紅のしくみのまま、絵は騎士。20_chars.js の R.setSkin・50_game.js の soloSetup）。gaiden = 外伝の印（2026-12-07 から、第2章のマップの最後に外伝のマスがあり、そこからも遊べる）
      //   夜の帝国の城の城壁を右へ逃げる。待ち伏せ（包囲）1 回、追われる区間（重装車）1 回、城門の前で追っ手の隊長（54_kcaptain.js）。
      //   城の場所・中身の並び・ボスの技は私の解釈。moonK = 紅い月の大きさ（0〜1。15_moon.js）
      //   2026-12-03 の作りこみ（要望「外伝ステージである帝国騎士のパートをより、ストーリー、ゲーム性を作りこんでください」）。ユーザーの答え:
      //     決め手 =「管理」の計画と機兵 / 足す遊び = 城内の潜入パート＋追っ手の騎士 / 隊長とは同期の相棒 / 1 つのステージのまま長く。
      //     前半（x 0〜3000）= 城の中の潜入（stealth・stealthTo。57_stealth.js）: 回廊 → 機兵の工房 → 作戦室（inner = それぞれの終わりの x）。
      //       enemies の 4・5 番目 = 巡回の区間、cams = 監視の目 [x, y, 向き]、hides = 物陰 [x0, x1]。作戦室で計画書を撮ると（会話 gaiden_plan）、城じゅうに知られて後半へ。
      //     後半（x 3000〜）= もとの城壁の逃走（座標を 3000 送った）。機兵のうち 3 体と、包囲の群れの一部を、追っ手の騎士（ksol。54_kcaptain.js）に替えた。
      //     story = 途中の会話（50_game.js の updStageEvents）。部屋の並び・見張りの置き方・会話は私の解釈
      id: 'escape', ch: 2, gaiden: true, solo: 'kknight', moonK: 0.97, oldFilm: true, title: '外伝　黒き騎士の離反', sub: 'SIDE STORY  -  THE BLACK KNIGHT DEFECTS', bgm: 'stage1', len: 8300,
      talk: 'gaiden',
      stealth: true, stealthTo: 3000, stealthBgm: 'title', stealthMsg: '潜入 ― 見張りに見つからずに、城の奥の作戦室へ', inner: [900, 2000, 3000],
      story: [{ x: 1104, key: 'gaiden_forge' }, { x: 2850, key: 'gaiden_plan', force: true, end: 'escape', msg: '城じゅうに知られた！ ― 城壁を抜けて、城門へ走れ！', col: '#ff8a96' }, { x: 4420, key: 'gaiden_wall' }],
      ground: [[0, 4240], [4340, 5500], [5600, 6400], [6500, 8300]],
      blocks: [[400, 56, 30], [456, 56, 58], [1340, 60, 32], [1400, 60, 62], [2460, 56, 34], [3420, 56, 30], [3476, 56, 58], [3900, 60, 34],
      [4500, 60, 32], [4560, 60, 62], [6700, 60, 30], [7000, 56, 34], [7300, 60, 30]],
      spikes: [[3700, 120], [5440, 40], [6200, 40]],
      springs: [4100],
      movers: [[4236, 150, 50, 56, 0, 170], [6400, 150, 50, 52, 0, 170]],
      lasers: [[1990, 181, 40, 150, 0], [5380, 181, 40, 150, 0]],
      plats: [[560, 120, 70], [680, 126, 64], [1220, 112, 70], [1500, 104, 64], [1640, 122, 70], [1780, 100, 60], [2180, 118, 64], [2320, 100, 64],
      [2620, 116, 70], [3560, 120, 70], [4000, 110, 60], [4180, 92, 60], [4700, 118, 70], [5000, 100, 64], [5300, 118, 60], [5560, 108, 60],
      [5900, 96, 70], [6100, 120, 60], [6340, 100, 64]],
      enemies: [['robot', 300, null, 262, 372], ['drone', 600, 70, 520, 700], ['robot', 800, null, 760, 880], ['robot', 1180, null, 1120, 1290], ['drone', 1480, 60, 1420, 1600], ['robot', 1680, null, 1610, 1790],
      ['robot', 1900, null, 1870, 1950], ['robot', 2250, null, 2180, 2400], ['drone', 2560, 56, 2480, 2650], ['robot', 2700, null, 2670, 2790], ['robot', 3620], ['drone', 3800, 60],
      ['ksol', 4050], ['drone', 4300, 70], ['robot', 4650], ['drone', 5420, 60], ['drone', 6300, 60]],
      cams: [[944, 128, 1], [1790, 48, -1], [2060, 128, 1]],
      hides: [[196, 256], [690, 750], [1040, 1100], [1510, 1570], [1810, 1866], [2110, 2170], [2580, 2636]],
      ambushes: [
        { trigger: 4920, arena: [4760, 5280], waves: [[['ksol', 4800], ['robot', 5240], ['drone', 5000, 132]], [['ksol', 4790], ['robot', 5020], ['ksol', 5250], ['drone', 5020, 132]]],
          msg: '包囲された！ ― 倒しきるまで、先へ進めない' }
      ],
      chase: { trigger: 6580, to: 7520, speed: 1.5, msg: '追っ手の重装車だ！ ― 追いつかれる前に、城門へ走れ！', done: '振り切った！ ― 城門は、もうすぐだ' },
      // 2026-12-05 の要望「新しい帝国キャラを追加したので、外伝マップである帝国騎士に二人のキャラを追加してほしい」。ユーザーの答え: 二人とも会話に出る /
      //   野間舌卿（のまぜつきょう。白衣の研究員の姿のまま）と城壁で戦う / 角崎卿（かどさききょう）は戦わない。
      //   mid = 城壁の後半（もと機兵と追っ手の騎士がいた所。石の段と敵をのけた）で戦う中ボス（54_noma.js）。工房の立ち聞き（gaiden_forge）にも二人が出る。
      //   戦う場所・技・会話の中身は私の解釈
      mid: { type: 'noma', x: 6150, arena: [5600, 6180], trigger: 5700, name: '野間舌卿', sub: 'MID BOSS  -  NOMAZETSU-KYO', bgm: 'midboss', banner: 'MID BOSS　―　白衣の騎士' },      // 外伝は帝国の成立より前なので「帝国」と書かない
      boss: { type: 'kcap', x: 8060, arena: [7640, 8200], trigger: 7720, name: '追っ手の隊長', sub: 'PURSUIT CAPTAIN  -  KNIGHT', banner: '追っ手を退けろ！' },
      gateX: 8210,
      items: [['crystal', 428, 150], ['crystal', 484, 122], ['crystal', 595, 100], ['crystal', 712, 106], ['potion', 906, 176], ['crystal', 1255, 92], ['crystal', 1370, 148],
      ['crystal', 1430, 118], ['crystal', 1532, 84], ['crystal', 1675, 102], ['chest', 1830, 172], ['crystal', 2212, 98], ['crystal', 2352, 80], ['crystal', 2488, 146],
      ['crystal', 2655, 96], ['potion', 2950, 176], ['crystal', 3450, 140], ['crystal', 3506, 112], ['crystal', 3595, 100], ['crystal', 3930, 140], ['crystal', 4030, 90],
      ['crystal', 4210, 72], ['chest', 4440, 152], ['crystal', 4530, 140], ['crystal', 4590, 108], ['potion', 4730, 96], ['crystal', 5030, 80], ['crystal', 5330, 96],
      ['crystal', 5590, 88], ['crystal', 5930, 76], ['chest', 6130, 98], ['crystal', 6370, 80], ['potion', 6540, 176],
      ['crystal', 6730, 140], ['crystal', 7030, 136], ['crystal', 7330, 140], ['potion', 7600, 176]],
      checkpoints: [150, 916, 2046, 3150, 4380, 5640, 6540, 7580]
    },
    {
      // 第3章 第2話（大浜海岸）: 月の満ち欠けで潮を動かして進む、パズルアクション。shooter: 'tide' = R.Tide（75_tide.js）が受けもつ。
      //   2026-12-04 の要望「第3章ステージ２は初めてルイが出てくるステージにしてください。ルイはまだ名前を明かさずに、青い月に関する人物であるようにふるまいます。
      //   ゲーム内容としてはルイの設定にふさわしい斬新なゲームジャンルとして、一任するので」。ジャンル・地形・決まり・会話は、すべて私の解釈。
      //   ↑ = 月を満たす（潮が満ちる）、↓ = 月を欠けさせる（潮が引く）。新月・半月・満月の 3 段。水の中は泳ぐ・いかだは潮で上下する・機兵は水につかると止まる・月の門は月の形で開く。
      //   会話は ohama（スタートの前。夕方の浜 → ほのかが眠る → 夜、青い月が昇って、名前を明かさない少女（月詠 ルイ。話し手 rui、札は「？？？」）が水の上に現れる）と
      //   ohama_end（岬の祭壇。追ってきた機兵を、少女が満ち潮でのみこんで、花びらになって消える）。どちらも R.Tide が出す
      //   2026-12-04 の作りこみ: 沖の遺跡のあとに、軽石の入り江・月影の洞（鏡と月の光）・星の海・月の譜の祭壇と、古い碑文を足した（中身は私の解釈。75_tide.js の頭に説明）
      id: 'ohama', ch: 3, shooter: 'tide', title: '第2話　大浜海岸　青い月の汀', sub: 'STAGE 2  -  OHAMA BEACH : TIDE OF THE BLUE MOON', bgm: 'moon', len: 480,
      talk: 'ohama', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第3章 第3話（金作原）: 照準で撃つガンシューティング。shooter: 'gun' = R.Gun（76_gun.js）が受けもつ。
      //   2026-12-05 の要望「第３章第3話を作成してください。ジャンルは遠距離攻撃をメインで使用するステージにして作りこんでほしい」。
      //   ユーザーが選んだこと: 照準で撃つガンシューティング / 武器が青い月の力で弓の形に変わる / 帝国の狙撃部隊が森を占拠（ほのかが案内、最後は大きな狙撃型の機兵、ルイは出ない）。
      //   道すじ・敵・数字・会話（kinsaku・kinsaku_boss・kinsaku_end）・武器の名前は、私の解釈（76_gun.js の頭に説明）
      id: 'kinsaku', ch: 3, shooter: 'gun', title: '第3話　金作原　霧の森の狙撃手', sub: 'STAGE 3  -  KINSAKUBARU : SNIPERS IN THE MIST', bgm: 'city', len: 480,
      talk: 'kinsaku', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第3章 第4話（住用のマングローブ）: 見下ろしのアクション・ローグライト。shooter: 'rogue' = R.Rogue（77_roguelite.js、迷路と部屋は 77_rogue_map.js）が受けもつ。
      //   2026-12-05 の要望「さらにステージ４を作成してほしいが、ステーションは見下ろし方アクション・ローグライトゲームにして、かなり作りこんでください。」
      //   ユーザーが選んだこと: 月の光が集まる水路の迷路（帝国が光を吸う装置を沈め、入るたびに形が変わる。ほのかが案内、ルイは出ない）/
      //   部屋をつなぐ迷路＋月の加護を 3 つから 1 つ選ぶ（3 つの区画のあとにボス）/ 倒れたら加護は消え、「月のしずく」でほのかの所で少し強くなる（ほかのステージには持ちこさない）。
      //   部屋の種類・敵・加護の中身・ボス「月喰い」・数字・会話（mangrove・mangrove_boss・mangrove_end）は、私の解釈（77_roguelite.js の頭に説明）
      id: 'mangrove', ch: 3, shooter: 'rogue', title: '第4話　住用のマングローブ　月だまりの迷路', sub: 'STAGE 4  -  SUMIYO MANGROVE : MAZE OF MOON POOLS', bgm: 'mangrove', len: 480,
      talk: 'mangrove', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第3章 第5話（古仁屋）: 押し寄せる影をひたすら倒す、見下ろしのサバイバル。shooter: 'surv' = R.Surv（78_survivor.js、町と絵は 78_surv_art.js）が受けもつ。
      //   2026-12-05 の要望「ステージ5はヴァンパイアサバイバーのような、押し寄せる敵たちをひたすら倒していくローグライクサバイバルアクションゲームにして欲しい。」
      //   ユーザーが選んだこと: 青い月にひかれた影の群れ（帝国の兵もまざる）/ ボスは帝国の大型艦。倒すと青い月の下にルイが現れ、はじめて「月詠 ルイ」と名乗る（第4章への引き）/
      //   二人いっしょに戦う（動かすのは片方、もう片方はついて来る。紅は大鎌・蒼は遠くを射る。体力は共通、攻撃は自動）/ 10 分生きのびるとボス。
      //   武器と強化・敵の種類・中ボス・船の攻撃・数字・会話（koniya・koniya_boss・koniya_end）は、私の解釈（78_survivor.js の頭に説明）
      id: 'koniya', ch: 3, shooter: 'surv', title: '第5話　古仁屋　青い月と影の港', sub: 'STAGE 5  -  KONIYA : TIDE OF SHADOWS', bgm: 'koniya', len: 480,
      talk: 'koniya', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 外伝「このみ姫の脱出」（第3章と第4章のあいだ）: 3D 一人称のステルスゲーム。shooter: 'hime' = R.HimeEsc（79_hime_escape.js）が、となりの hime_escape.html を開く。
      //   2026-12-06 の要望。古仁屋のあと、第4章へ移るときに自動で始まる（gaiden2。62_map.js の R.gaiden2Start）。2026-12-07 から、第3章のマップの最後の外伝のマスからも遊べる
      id: 'himeEscape', ch: 3, gaiden2: true, shooter: 'hime', title: '外伝　？？？の脱出', sub: 'SIDE STORY  -  THE ESCAPE', bgm: 'moon', len: 480,
      ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    },
    {
      // 第4章 第1話（与論港）: カモメに乗って、夜明けの嵐の海を越える横スクロール。shooter: 'gull' = R.Gull（80_gull.js）が受けもつ。
      //   2026-12-07 の要望「ステージ1はバルーンファイトのようなカモメにふわふわ乗って、障害物をよけていく横スクロールアクションにしたい。」（似せるのは、羽ばたいて浮く動きだけ）
      //   ユーザーが選んだこと: 咲がマンタで並んで飛ぶ（カモメを呼ぶ・道案内と回復）/ 与論へのフェリーが帝国の封鎖で止まる → 与論港でゴール / 障害物は 嵐・帝国の空の部隊・岩と船・海の生き物 /
      //   攻撃なし / 終わりに帝国の大きな飛空艇を雷雲の下へ誘いこむ / 一羽ずつ乗る（紅は力強く、蒼は軽い）/ 夜明けの嵐 → 朝の与論 / 2P は嵐で来られない。
      //   数字・区間・飛空艦の名前・会話（yoron・yoron_boss・yoron_end）は、私の解釈（80_gull.js の頭に説明）。
      //   曲は嵐の gull_storm（2026-12-07 のつづきの要望「嵐の騒然としたステージにして」）。ジズを落として朝になると、80_gull.js が gull へ切りかえる
      id: 'yoron', ch: 4, shooter: 'gull', title: '第1話　与論港　嵐の海をカモメで', sub: 'STAGE 1  -  STORM CROSSING TO YORON PORT', bgm: 'gull_storm', len: 480,
      talk: 'yoron', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, GY, 10]
    }
  ];

  // 石積みの壁
  function bricks(P, r, x, y, w, h, bright) {
    var c = P.ctx; c.save(); c.beginPath(); c.rect(x, y, w, h); c.clip();
    var o = bright ? 1 : 0;
    P.rect(x, y, w, h, ST[1 + o]);
    for (var by = y, row = 0; by < y + h; by += 8, row++) {
      for (var bx = x - (row % 2) * 8 - (x % 16); bx < x + w; bx += 16) {
        var k = r();
        P.rect(bx, by, 15, 7, ST[(k < 0.25 ? 1 : k < 0.75 ? 2 : 3) + o]);
        P.rect(bx, by, 15, 1, ST[(k < 0.5 ? 3 : 4) + o]);
        if (k > 0.9) P.rect(bx + 3, by + 3, 4, 2, ST[1 + o]);
        if (k < 0.08) P.rect(bx + 6, by + 2, 5, 3, ST[4 + o]);
      }
    }
    c.restore();
  }
  function moss(P, r, x0, x1, y) {
    for (var x = x0; x < x1; x += 3) {
      if (r() < 0.16) {
        var n = 2 + (r() * 5 | 0);
        for (var i = 0; i < n; i++) P.rect(x + (r() * 5 | 0), y + i, 1 + (r() * 2 | 0), 1, r() < 0.5 ? '#5d6a3a' : '#3f4a2c');
      }
    }
  }
  function platform(P, x, y, w, school) {
    P.rect(x, y, w, 8, ST[3]); P.rect(x, y, w, 1, school ? '#ffe0f6' : '#f6d2ff'); P.rect(x, y + 1, w, 1, ST[5]);
    P.rect(x, y + 6, w, 2, ST[1]);
    for (var i = x + 6; i < x + w - 4; i += 12) P.rect(i, y + 3, 1, 3, ST[1]);
    P.rect(x + 2, y + 8, w - 4, 1, '#37e6ff'); P.rect(x + 6, y + 9, w - 12, 1, '#1aa6c8');
    P.rect(x + 3, y + 10, 3, 3, '#7af3ff'); P.rect(x + w - 6, y + 10, 3, 3, '#7af3ff');
    P.px(x + 4, y + 13, '#37e6ff'); P.px(x + w - 5, y + 13, '#37e6ff');
  }
  // 石の段（地面から積み上がった、乗れる壁）
  function block(P, r, x, h, w, S) {
    var y = GY - h, deep = !S.ground.some(function (g) { return x + w / 2 >= g[0] && x + w / 2 <= g[1]; });      // 穴の中の柱は、底まで続く
    bricks(P, r, x, y, w, deep ? R.H - y : h, true);
    P.rect(x, y, 2, deep ? R.H - y : h, ST[5]); P.rect(x + w - 2, y, 2, deep ? R.H - y : h, ST[1]);
    P.rect(x, y, w, 1, '#ffe2ff'); P.rect(x, y + 1, w, 1, '#c79ae8'); P.rect(x, y + 2, w, 1, ST[4]);
    moss(P, r, x, x + w, y + 3);
  }
  // トゲ（桃色に光る結晶の牙）
  function spikes(P, x, w) {
    for (var i = 0; i + 6 <= w; i += 6) {
      P.poly([[x + i, GY], [x + i + 3, GY - 9], [x + i + 6, GY]], '#ff2e88');
      P.poly([[x + i + 2, GY], [x + i + 3, GY - 7], [x + i + 4, GY]], '#ffb0e0');
      P.px(x + i + 3, GY - 9, '#ffffff');
    }
  }
  // 穴: 奥の景色が床に見えないよう、底なしの暗がりにする（下ほど濃く、底に赤い光）
  function pits(P, S) {
    var c = P.ctx, i, x0, x1, y, gr;
    for (i = 0; i + 1 < S.ground.length; i++) {
      x0 = S.ground[i][1]; x1 = S.ground[i + 1][0]; y = GY - 28;
      gr = c.createLinearGradient(0, y, 0, R.H);
      gr.addColorStop(0, 'rgba(8,4,26,0)'); gr.addColorStop(0.2, 'rgba(8,4,26,.84)'); gr.addColorStop(0.8, 'rgba(8,4,26,.97)'); gr.addColorStop(1, 'rgba(120,10,50,.95)');
      c.fillStyle = gr; c.fillRect(x0, y, x1 - x0, R.H - y);
    }
  }
  function terrain(P, r, S) {
    pits(P, S);
    (S.blocks || []).forEach(function (b) { block(P, r, b[0], b[2], b[1], S); });
    (S.spikes || []).forEach(function (k) { spikes(P, k[0], k[1]); });
  }
  // 崩れた石のアーチ（ステージ1 冒頭の遺跡）
  function ruin(P, r, x, n, banner) {
    var span = 78, pw = 20, top = 46, w = n * span + pw, c = P.ctx, i, k;
    bricks(P, r, x, top, w, GY - top, true);
    c.globalCompositeOperation = 'destination-out';
    for (i = 0; i < n; i++) {
      var ax = x + pw + i * span, aw = span - pw;
      P.rect(ax, 108, aw, GY - 108, '#000'); P.ell(ax + aw / 2 - 0.5, 108, aw / 2, 30, '#000');
    }
    for (k = x; k < x + w; k += 6) { if (r() < 0.55) P.rect(k, top, 6, 2 + (r() * 9 | 0), '#000'); }     // 崩れた上端
    P.rect(x + w - 10, top, 10, 20 + (r() * 20 | 0), '#000');
    c.globalCompositeOperation = 'source-over';
    for (i = 0; i <= n; i++) {       // 柱の陰影
      var px = x + i * span;
      P.rect(px, 110, 2, GY - 110, ST[5]); P.rect(px + pw - 3, 110, 3, GY - 110, ST[1]);
      P.rect(px - 2, 104, pw + 4, 5, ST[4]); P.rect(px - 2, 104, pw + 4, 1, ST[6]); P.rect(px - 2, GY - 6, pw + 4, 6, ST[3]); P.rect(px - 2, GY - 6, pw + 4, 1, ST[5]);
    }
    moss(P, r, x, x + w, top + 10);
    for (i = 0; i < n * 3; i++) {      // つた
      var vx = x + (r() * w | 0), vl = 10 + (r() * 34 | 0);
      for (k = 0; k < vl; k += 2) P.rect(vx + Math.round(Math.sin(k * 0.4 + i) * 1.5), top + 12 + k, 2, 2, k % 4 ? '#4a5a34' : '#6a7a40');
    }
    if (banner) for (i = 0; i < n; i += 2) c.drawImage(banner, x + pw + i * span + 20, 86);
  }

  function buildCity(S, BG) {
    var cv = R.mk(S.len, R.H), P = R.painter(cv.getContext('2d')), r = R.rng(7741), i, x;
    S.ruins.forEach(function (q) { ruin(P, r, q[0], q[1], BG.banner); });
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      // 欄干
      for (x = x0 + 10; x < x1 - 6; x += 40) { P.rect(x, 175, 5, 17, ST[2]); P.rect(x, 175, 1, 17, ST[4]); P.rect(x - 1, 173, 7, 2, ST[3]); P.rect(x - 1, 173, 7, 1, ST[5]); }
      P.rect(x0 + 6, 179, w - 12, 2, ST[2]); P.rect(x0 + 6, 179, w - 12, 1, ST[4]); P.rect(x0 + 6, 186, w - 12, 1, ST[1]);
      // 橋の下のトラス
      for (x = x0; x < x1; x += 32) {
        P.rect(x, GY + 20, 3, 58, '#17143a'); P.line(x + 1, GY + 22, x + 32, GY + 52, 2, '#17143a'); P.line(x + 32, GY + 22, x + 1, GY + 52, 2, '#17143a');
        P.rect(x, GY + 20, 1, 58, '#2a2660');
      }
      P.rect(x0, GY + 52, w, 4, '#17143a'); P.rect(x0, GY + 52, w, 1, '#2f2b66');
      for (x = x0 + 48; x < x1 - 20; x += 96) {      // ピンクの灯り
        P.rect(x, GY + 26, 3, 3, '#ff7ad1'); P.rect(x + 4, GY + 26, 3, 3, '#ff7ad1'); P.rect(x, GY + 28, 7, 3, '#ff4fb0'); P.rect(x + 1, GY + 31, 5, 2, '#d9368f'); P.rect(x + 2, GY + 33, 3, 1, '#d9368f');
      }
      // 橋げたと橋脚
      bricks(P, r, x0, GY, w, 17, true);
      P.rect(x0, GY + 17, w, 5, ST[1]); P.rect(x0, GY + 17, w, 1, ST[4]);
      bricks(P, r, x0, GY + 17, 16, 62, false); bricks(P, r, x1 - 16, GY + 17, 16, 62, false);
      for (x = x0 + 208; x < x1 - 120; x += 208) bricks(P, r, x, GY + 17, 18, 62, false);
      P.rect(x0, GY, w, 1, '#ffe2ff'); P.rect(x0, GY + 1, w, 1, '#c79ae8'); P.rect(x0, GY + 2, w, 1, ST[4]);
      for (x = x0; x < x1; x += 5) if (r() < 0.3) P.rect(x, GY, 2 + (r() * 4 | 0), 1, '#ff9ad8');
      moss(P, r, x0, x1, GY + 3); moss(P, r, x0, x1, GY + 18);
    });
    terrain(P, r, S);
    S.plats.forEach(function (p) { platform(P, p[0], p[1], p[2], false); });
    return cv;
  }

  function buildSchool(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9931), x, i;
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      // 奥の柵
      for (x = x0 + 6; x < x1 - 6; x += 30) { P.rect(x, 168, 6, 24, ST[1]); P.rect(x, 168, 1, 24, ST[3]); P.rect(x - 1, 166, 8, 2, ST[2]); }
      P.rect(x0 + 4, 173, w - 8, 3, ST[1]); P.rect(x0 + 4, 173, w - 8, 1, ST[3]); P.rect(x0 + 4, 182, w - 8, 3, ST[1]); P.rect(x0 + 4, 182, w - 8, 1, ST[3]);
    });
    S.sakura.forEach(function (sx) { c.drawImage(BG.sakura, sx - BG.sakuraBase.x, GY - BG.sakuraBase.y); });
    c.drawImage(BG.gate, S.gate, GY - 60);
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      bricks(P, r, x0, GY + 8, w, 70, false);
      for (x = x0 + 60; x < x1 - 40; x += 104) {      // 石橋のアーチ
        P.ell(x, R.H + 4, 30, 44, ST[4]); P.ell(x, R.H + 4, 27, 41, '#100e2a');
        P.ell(x, R.H + 10, 20, 30, '#1b1740');
      }
      // ぬれた路面にネオンが映る
      P.rect(x0, GY, w, 8, '#4a3f8c');
      for (x = x0; x < x1; x += 2) {
        var k = r();
        if (k < 0.5) P.rect(x, GY + 1 + (r() * 7 | 0), 2 + (r() * 7 | 0), 1, k < 0.2 ? '#ff7ad1' : k < 0.3 ? '#37e6ff' : k < 0.4 ? '#8a6ad0' : '#6a55b4');
      }
      P.rect(x0, GY, w, 1, '#ffe6f8'); P.rect(x0, GY + 1, w, 1, '#d8a6ee');
      for (x = x0; x < x1; x += 4) if (r() < 0.35) P.rect(x, GY, 2 + (r() * 5 | 0), 1, '#ff9ad8');
      P.rect(x0, GY + 8, w, 2, ST[4]); P.rect(x0, GY + 10, w, 1, ST[0]);
      bricks(P, r, x0, GY + 8, 14, 70, true); bricks(P, r, x1 - 14, GY + 8, 14, 70, true);
    });
    terrain(P, r, S);
    S.plats.forEach(function (p) { platform(P, p[0], p[1], p[2], true); });
    return cv;
  }

  // 縦のステージ（鉄塔）の地形。絵の y = 世界の y - S.top（上ほど小さい世界の y を、絵の中では 0 から数える）
  function buildTower(S) {
    var oy = -S.top, LH = 300 + oy, cv = R.mk(S.len, LH), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(5517), x, y, i;
    // 塔の骨組み（左右の柱と、ななめの筋かい。乗れない飾り）
    for (y = S.goal[1] - 60 + oy; y < LH; y += 96) {
      P.line(12, y, 468, y + 96, 2, '#1c1846'); P.line(468, y, 12, y + 96, 2, '#1c1846');
      P.rect(0, y, S.len, 3, '#221d52'); P.rect(0, y, S.len, 1, '#3a3380');
    }
    [[0, 14], [466, 14]].forEach(function (q) {
      P.rect(q[0], 0, q[1], LH, '#241f56'); P.rect(q[0] + (q[0] ? 0 : q[1] - 2), 0, 2, LH, '#4a4396');
      for (y = (S.goal[1] - 60 + oy) % 24; y < LH; y += 24) { P.rect(q[0] + 3, y, q[1] - 6, 2, '#17143a'); if (r() < 0.18) P.rect(q[0] + 5, y + 8, 3, 3, r() < 0.5 ? '#ff4fb0' : '#37e6ff'); }
    });
    // 地面（塔のふもとの鉄の床）
    bricks(P, r, 0, GY + oy, S.len, LH - GY - oy, true);
    P.rect(0, GY + oy, S.len, 1, '#ffe2ff'); P.rect(0, GY + oy + 1, S.len, 1, '#c79ae8'); P.rect(0, GY + oy + 2, S.len, 1, ST[4]);
    moss(P, r, 0, S.len, GY + oy + 3);
    // 縦穴の壁（石積み。側面は壁キックで蹴れる）
    (S.walls || []).forEach(function (w) {
      bricks(P, r, w[0], w[1] + oy, w[2], w[3], true);
      P.rect(w[0], w[1] + oy, 2, w[3], ST[5]); P.rect(w[0] + w[2] - 2, w[1] + oy, 2, w[3], ST[1]);
      P.rect(w[0], w[1] + oy, w[2], 1, '#ffe2ff'); P.rect(w[0], w[1] + oy + w[3] - 2, w[2], 2, ST[0]);
    });
    // てっぺん: 電波塔のアンテナと、赤い航空灯
    var gx = S.goal[0] + S.goal[2] / 2, gy = S.goal[1] + oy;
    P.rect(gx - 2, gy - 150, 4, 150, '#3d3684'); P.rect(gx - 2, gy - 150, 1, 150, '#7a70d0');
    for (i = 0; i < 6; i++) { P.line(gx - 18 + i * 3, gy, gx - 1, gy - 150 + i * 12, 1, '#2a2462'); P.line(gx + 18 - i * 3, gy, gx + 1, gy - 150 + i * 12, 1, '#2a2462'); }
    P.rect(gx - 5, gy - 156, 10, 6, '#ff2e48'); P.rect(gx - 3, gy - 155, 6, 3, '#ffb0c0');
    P.rect(gx - 30, gy - 70, 60, 3, '#3d3684'); P.rect(gx - 32, gy - 74, 4, 6, '#ff2e48'); P.rect(gx + 28, gy - 74, 4, 6, '#ff2e48');
    S.plats.forEach(function (p) { platform(P, p[0], p[1] + oy, p[2], false); });
    return cv;
  }
  // 鉄塔の奥に見える、別の塔の骨組み（縦にくり返す 480x384）
  function buildLattice() {
    var cv = R.mk(480, 384), P = R.painter(cv.getContext('2d')), r = R.rng(3131), y, i, x;
    [[70, 46], [330, 60]].forEach(function (q) {
      var x0 = q[0], w = q[1];
      P.rect(x0, 0, 4, 384, '#1a1644'); P.rect(x0 + w, 0, 4, 384, '#1a1644');
      for (y = 0; y < 384; y += 48) { P.rect(x0, y, w + 4, 3, '#1a1644'); P.line(x0 + 2, y, x0 + w + 2, y + 48, 1, '#171340'); P.line(x0 + w + 2, y, x0 + 2, y + 48, 1, '#171340'); }
      for (i = 0; i < 5; i++) { y = r() * 384 | 0; P.rect(x0 + (r() < 0.5 ? 0 : w), y, 4, 3, r() < 0.5 ? '#ff4fb0' : '#37e6ff'); }
    });
    for (i = 0; i < 40; i++) { x = r() * 480 | 0; y = r() * 384 | 0; P.px(x, y, r() < 0.5 ? '#3a3380' : '#5a50a8'); }
    return cv;
  }

  // ステージ1 の中景: 二段アーチの水道橋（左右がつながる 960px）。石積みの目地・アーチのふち・灯りまで描き込む
  function buildViaduct() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(4242), x, y, i;
    function tier(y0, pierW, span, deck, pal, bottom, lights) {
      var top = y0 + deck, aw = span - pierW, ar = aw / 2, ay = top + ar + 5;
      // 壁（石積み）
      P.rect(0, top, 960, bottom - top, pal[1]);
      for (y = top; y < bottom; y += 6) {
        for (x = -((y / 6 | 0) % 2) * 6; x < 960; x += 12) {
          var k = r();
          P.rect(x, y, 11, 5, k < 0.3 ? pal[0] : k < 0.8 ? pal[1] : pal[2]);
          if (k > 0.86) P.rect(x + 2, y + 1, 5, 1, pal[3]);
        }
      }
      // アーチのふち（明るい石）を描いてから、開口部を抜く
      for (x = 0; x < 960; x += span) {
        P.ell(x + pierW + ar - 0.5, ay, ar + 2, ar + 2, pal[3]); P.rect(x + pierW - 2, ay, aw + 4, bottom - ay, pal[3]);
      }
      c.globalCompositeOperation = 'destination-out';
      for (x = 0; x < 960; x += span) { P.rect(x + pierW, ay, aw, 300, '#000'); P.ell(x + pierW + ar - 0.5, ay, ar, ar, '#000'); }
      c.globalCompositeOperation = 'source-over';
      // 橋げた
      P.rect(0, y0, 960, deck, pal[2]); P.rect(0, y0, 960, 1, pal[4]); P.rect(0, y0 + 1, 960, 1, pal[3]); P.rect(0, top - 2, 960, 2, pal[0]);
      for (x = 0; x < 960; x += 8) P.rect(x, y0 + 3, 1, deck - 5, pal[1]);
      // 橋脚の陰影と灯り
      for (x = 0; x < 960; x += span) {
        P.rect(x, top, 2, bottom - top, pal[3]); P.rect(x + pierW - 2, top, 2, bottom - top, pal[0]);
        P.rect(x - 2, ay - 1, pierW + 4, 3, pal[3]); P.rect(x - 2, ay - 1, pierW + 4, 1, pal[4]);
        if (lights && r() < 0.75) {
          var lc = r() < 0.5 ? ['#ff4fb0', '#ffb0e0'] : ['#37e6ff', '#c0f8ff'], ly = top + 10 + (r() * 14 | 0);
          P.rect(x + (pierW >> 1) - 1, ly, 3, 4, lc[0]); P.rect(x + (pierW >> 1), ly + 1, 1, 2, lc[1]);
        }
      }
      // 欄干と、ところどころ崩れた縁
      P.rect(0, y0 - 6, 960, 1, pal[2]); P.rect(0, y0 - 6, 960, 1, pal[3]);
      for (x = 4; x < 960; x += 16) { P.rect(x, y0 - 6, 2, 6, pal[2]); P.px(x, y0 - 6, pal[4]); }
      c.globalCompositeOperation = 'destination-out';
      for (x = 0; x < 960; x += 3) if (r() < 0.12) P.rect(x, y0 - 6, 3 + (r() * 14 | 0), 6 + (r() < 0.3 ? 2 : 0), '#000');
      c.globalCompositeOperation = 'source-over';
      // つた
      for (i = 0; i < 26; i++) {
        var vx = r() * 960 | 0, vl = 4 + (r() * 14 | 0);
        for (y = 0; y < vl; y += 2) P.rect(vx + Math.round(Math.sin(y * 0.5 + i) * 1.2), top + y, 2, 2, y % 4 ? '#3c4a3a' : '#55663e');
      }
    }
    tier(82, 10, 44, 8, ['#1e1a4c', '#262158', '#2e2866', '#3d3684', '#5a50a8'], 200, false);
    tier(116, 16, 80, 12, ['#2a2462', '#352e78', '#40388c', '#5a50b0', '#9a8ae0'], 200, true);
    return cv;
  }
  // 空のステージの雲の帯（左右がつながる 960x110）。col = [影, 本体, 月に照らされた上のふち]、sc = 雲の大きさ
  function buildClouds(seed, col, sc) {
    var cv = R.mk(960, 150), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(seed), L = [], i, k, q;
    for (i = 0; i < 34; i++) L.push([r() * 960, 50 + r() * 34, (16 + r() * 34) * sc, (7 + r() * 10) * sc]);
    [[0, 4, 1, 1], [1, 0, 1, 1], [2, -3, 0.7, 0.5]].forEach(function (s) {      // 影 → 本体 → 上のふち
      for (i = 0; i < L.length; i++) for (k = -1; k <= 1; k++) { q = L[i]; P.ell(Math.round(q[0] + k * 960), Math.round(q[1] + s[1]), Math.round(q[2] * s[2]), Math.round(q[3] * s[3]), col[s[0]]); }
    });
    // 雲の底は平らにつなげて、下へ行くほど薄くする（下の雲海。帯の下の端で、景色がまっすぐ切れないように）
    var n = parseInt(col[0].slice(1), 16), rgb = (n >> 16) + ',' + ((n >> 8) & 255) + ',' + (n & 255), gr = c.createLinearGradient(0, 84, 0, 150);
    gr.addColorStop(0, 'rgba(' + rgb + ',1)'); gr.addColorStop(0.35, 'rgba(' + rgb + ',.75)'); gr.addColorStop(1, 'rgba(' + rgb + ',0)');
    c.fillStyle = gr; c.fillRect(0, 84, 960, 66);
    return cv;
  }
  // ---- 昼の谷山（第2章 第1話）----
  var DAY = { sky0: '#3e9cf2', sky1: '#9fd8ff', sky2: '#fff0d6', walk: ['#d8cbb4', '#c4b59c', '#ece2cc', '#a8987e'], road: ['#4a4f60', '#5a6072', '#3a3e4c'] };
  // 空（480x270）: 青空、太陽、白い雲
  function buildDaySky() {
    var cv = R.mk(R.W, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8101), gr = c.createLinearGradient(0, 0, 0, R.H), i;
    gr.addColorStop(0, DAY.sky0); gr.addColorStop(0.55, DAY.sky1); gr.addColorStop(1, DAY.sky2); c.fillStyle = gr; c.fillRect(0, 0, R.W, R.H);
    var sg = c.createRadialGradient(392, 44, 6, 392, 44, 90); sg.addColorStop(0, 'rgba(255,255,235,.95)'); sg.addColorStop(0.25, 'rgba(255,246,200,.45)'); sg.addColorStop(1, 'rgba(255,246,200,0)');
    c.fillStyle = sg; c.fillRect(0, 0, R.W, R.H);
    P.disc(392, 44, 15, '#fffbe8'); P.disc(392, 44, 12, '#ffffff');
    for (i = 0; i < 90; i++) P.px(r() * R.W, 4 + r() * 100, 'rgba(255,255,255,.35)');      // 高い空のちり
    return cv;
  }
  // 流れる雲（左右がつながる 960x110）
  function buildDayClouds() {
    var cv = R.mk(960, 110), P = R.painter(cv.getContext('2d')), r = R.rng(8202), L = [], i, k, q;
    for (i = 0; i < 9; i++) { var cx = r() * 960, cy = 24 + r() * 60, n = 4 + (r() * 4 | 0); for (k = 0; k < n; k++) L.push([cx + (k - n / 2) * 13 + r() * 6, cy - r() * 8, 10 + r() * 12, 6 + r() * 5]); }
    [['#b9d8f2', 0, 3], ['#ffffff', 0, 0], ['#ffffff', -2, -2]].forEach(function (s, j) {
      for (i = 0; i < L.length; i++) for (k = -1; k <= 1; k++) { q = L[i]; P.ell(Math.round(q[0] + k * 960 + s[1]), Math.round(q[1] + s[2]), Math.round(q[2] * (j === 2 ? 0.6 : 1)), Math.round(q[3] * (j === 2 ? 0.5 : 1)), s[0]); }
    });
    return cv;
  }
  // 遠景（960x270。ほとんど動かない）: 錦江湾ごしの桜島と、大隅の山なみ、きらめく海
  function buildDayFar() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8303), x, y, i;
    for (x = 0; x < 960; x++) { var h = 22 + 10 * Math.sin(x * 0.011) + 6 * Math.sin(x * 0.037 + 1) + 3 * Math.sin(x * 0.09); P.rect(x, 150 - h, 1, h, '#9fc6de'); P.rect(x, 150 - h, 1, 1, '#c6e2f2'); }      // 大隅の山なみ
    // 桜島（二つの峰と、たなびく噴煙）
    for (x = -150; x <= 150; x++) {
      var u = Math.abs(x) / 150, hh = 78 * Math.pow(1 - u, 1.15) + (Math.abs(x + 24) < 26 ? 7 * (1 - Math.abs(x + 24) / 26) : 0);
      P.rect(360 + x, 152 - hh, 1, hh, '#7fa8c8'); P.rect(360 + x, 152 - hh, 1, 2, '#a8c8de');
      if (x < 0 && r() < 0.5) P.rect(360 + x, 152 - hh + 4 + (r() * hh * 0.6 | 0), 1, 3, '#6f98b8');
    }
    for (i = 0; i < 26; i++) { var t = i / 25; P.ell(356 + t * 120 + r() * 8, 66 - t * 38 + r() * 6, 8 + t * 18, 5 + t * 8, 'rgba(236,240,246,' + (0.8 - t * 0.6) + ')'); }
    // 海
    var gr = c.createLinearGradient(0, 150, 0, R.H); gr.addColorStop(0, '#5fb0e0'); gr.addColorStop(1, '#2f7ec0'); c.fillStyle = gr; c.fillRect(0, 150, 960, R.H - 150);
    for (i = 0; i < 260; i++) { x = r() * 960 | 0; y = 152 + (r() * 110 | 0); P.rect(x, y, 2 + (r() * 6 | 0), 1, r() < 0.5 ? '#bfe8ff' : '#ffffff'); }
    for (i = 0; i < 3; i++) { x = 120 + i * 300 + (r() * 80 | 0); P.rect(x, 158 + i * 3, 14, 3, '#f4f8ff'); P.rect(x + 3, 155 + i * 3, 6, 3, '#d8e4f4'); P.px(x + 8, 154 + i * 3, '#ff4060'); }      // 船
    return cv;
  }
  // 中景（左右がつながる 960x270）: 港のクレーン・倉庫・七ツ島のメガソーラー・ヤシの木・明るいビル
  function buildDayMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8404), x, y, i, k;
    var B = ['#f2e6d8', '#e8d8f0', '#d8ecf4', '#f6dcd8', '#e0f0e0'];
    // 岸壁
    P.rect(0, 172, 960, R.H - 172, '#b8c4cc'); P.rect(0, 172, 960, 2, '#e8f0f4');
    // メガソーラー（青いパネルが斜めに並ぶ）
    for (k = 0; k < 2; k++) {
      var sx0 = 40 + k * 500;
      for (y = 0; y < 4; y++) for (x = 0; x < 9; x++) {
        var px0 = sx0 + x * 22 + y * 6, py0 = 150 + y * 6;
        P.poly([[px0, py0 + 5], [px0 + 18, py0 + 5], [px0 + 22, py0], [px0 + 4, py0]], '#2a5ab8'); P.rect(px0 + 5, py0 + 1, 16, 1, '#7ab0ff'); P.rect(px0 + 2, py0 + 3, 16, 1, '#3e70d0');
      }
    }
    // 倉庫とビル
    for (x = 0; x < 960;) {
      var w = 40 + (r() * 50 | 0), h = 24 + (r() * 60 | 0), col = B[(r() * B.length) | 0];
      if (!((x > 30 && x < 270) || (x > 530 && x < 770)) || h < 40) {
        P.rect(x, 172 - h, w, h, col); P.rect(x, 172 - h, w, 2, '#ffffff'); P.rect(x + w - 3, 172 - h, 3, h, 'rgba(0,0,0,.08)');
        for (y = 172 - h + 6; y < 166; y += 7) for (i = x + 4; i < x + w - 6; i += 7) P.rect(i, y, 4, 3, r() < 0.15 ? '#ffd36a' : '#8fc4e8');
        if (r() < 0.35) { P.rect(x + 4, 172 - h - 6, 14, 5, r() < 0.5 ? '#ff4fb0' : '#37b8e6'); P.rect(x + 5, 172 - h - 5, 12, 1, '#ffffff'); }      // 屋上の看板
      }
      x += w + 2 + (r() * 10 | 0);
    }
    // 港のガントリークレーン（赤と白）
    [150, 420, 700].forEach(function (cx, n) {
      var top = 60 + n * 8;
      P.rect(cx, top, 4, 172 - top, '#e04848'); P.rect(cx + 30, top, 4, 172 - top, '#e04848');
      for (y = top; y < 172; y += 12) { P.line(cx + 2, y, cx + 32, y + 12, 1, '#c03838'); P.rect(cx, y, 34, 1, y % 24 ? '#ffffff' : '#e04848'); }
      P.rect(cx - 30, top - 6, 96, 6, '#f4f4f4'); P.rect(cx - 30, top - 6, 96, 1, '#ffffff'); P.rect(cx - 30, top - 1, 96, 1, '#c8c8d0');
      P.rect(cx - 10 + n * 6, top, 10, 6, '#3a3e4c'); P.rect(cx - 6 + n * 6, top + 6, 1, 22, '#3a3e4c'); P.rect(cx - 10 + n * 6, top + 28, 10, 6, ['#ff9a3a', '#3ab0a0', '#4a7ae0'][n]);
      P.px(cx + 2, top - 8, '#ff3048'); P.px(cx + 32, top - 8, '#ff3048');
    });
    // 積まれたコンテナ
    for (i = 0; i < 14; i++) { x = r() * 940 | 0; var ch2 = ['#ff9a3a', '#3ab0a0', '#4a7ae0', '#e05050', '#f0c040'][i % 5]; P.rect(x, 162, 22, 10, ch2); P.rect(x, 162, 22, 1, '#ffffff'); for (k = x + 3; k < x + 22; k += 3) P.rect(k, 164, 1, 7, 'rgba(0,0,0,.18)'); }
    // ヤシの木（フェニックス）
    for (i = 0; i < 8; i++) {
      x = 60 + i * 120 + (r() * 30 | 0); var th = 38 + (r() * 16 | 0);
      for (y = 0; y < th; y++) P.rect(x + Math.round(Math.sin(y * 0.05) * 2), 172 - y, 3, 1, y % 3 ? '#8a6a48' : '#a8845c');
      var tx = x + 1 + Math.round(Math.sin(th * 0.05) * 2), ty = 172 - th;
      for (k = 0; k < 7; k++) { var an = -Math.PI / 2 + (k - 3) * 0.55; for (y = 0; y < 16; y++) P.rect(tx + Math.cos(an) * y, ty + Math.sin(an) * y * 0.6 + y * y * 0.035, 2, 2, y % 4 ? '#3aa050' : '#58c068'); }
    }
    return cv;
  }
  function dayPlat(P, x, y, w) {      // 足場（鉄の足場板。黄色いふち）
    P.rect(x, y, w, 6, '#9aa4b4'); P.rect(x, y, w, 1, '#ffffff'); P.rect(x, y + 1, w, 1, '#f0c040'); P.rect(x, y + 5, w, 1, '#5a6272');
    for (var i = x + 4; i < x + w - 2; i += 8) P.rect(i, y + 2, 2, 2, '#6a7484');
    P.line(x + 4, y + 6, x + 12, y + 14, 1, '#6a7484'); P.line(x + w - 4, y + 6, x + w - 12, y + 14, 1, '#6a7484');
  }
  function container(P, r, x, h, w, S) {      // コンテナ（石の段の代わり）。穴の中なら、底まで積み上げる
    var y = GY - h, deep = !S.ground.some(function (g) { return x + w / 2 >= g[0] && x + w / 2 <= g[1]; }), hh = deep ? R.H - y : h;
    var cols = [['#ff9a3a', '#ffc27a', '#c86a20'], ['#3ab0a0', '#7ae0d0', '#24806e'], ['#4a7ae0', '#8ab0ff', '#2c50a8'], ['#e05050', '#ff9090', '#a83030']], col = cols[(x / 7 | 0) % 4], k;
    P.rect(x, y, w, hh, col[0]); P.rect(x, y, w, 2, col[1]); P.rect(x, y, 2, hh, col[1]); P.rect(x + w - 2, y, 2, hh, col[2]);
    for (k = x + 5; k < x + w - 3; k += 4) P.rect(k, y + 4, 1, hh - 6, col[2]);
    for (k = y + 30; k < y + hh; k += 30) P.rect(x, k, w, 2, col[2]);      // 積み重ねの継ぎ目
    P.rect(x + w / 2 - 6, y + 8, 12, 6, '#ffffff'); P.rect(x + w / 2 - 5, y + 9, 10, 1, col[2]); P.rect(x + w / 2 - 5, y + 11, 6, 1, col[2]);      // ロゴの札
  }
  function daySpikes(P, x, w) {      // 道路のスパイク（黄色と黒の台に、銀のとげ）
    P.rect(x, GY - 3, w, 3, '#f0c040'); for (var i = x; i < x + w; i += 6) P.rect(i, GY - 3, 3, 3, '#2a2a30');
    for (i = 0; i + 6 <= w; i += 6) { P.poly([[x + i, GY - 3], [x + i + 3, GY - 11], [x + i + 6, GY - 3]], '#c8d0dc'); P.poly([[x + i + 2, GY - 3], [x + i + 3, GY - 9], [x + i + 3, GY - 3]], '#ffffff'); }
  }
  function buildTown(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8505), x, i, k;
    // 穴: 海ぞいの運河（深い青の水面がのぞく）
    for (i = 0; i + 1 < S.ground.length; i++) {
      var x0 = S.ground[i][1], x1 = S.ground[i + 1][0], gr = c.createLinearGradient(0, GY, 0, R.H);
      gr.addColorStop(0, 'rgba(20,50,90,.2)'); gr.addColorStop(0.35, '#1a4a78'); gr.addColorStop(1, '#0a2448'); c.fillStyle = gr; c.fillRect(x0, GY - 10, x1 - x0, R.H - GY + 10);
      for (k = 0; k < 18; k++) P.rect(x0 + (r() * (x1 - x0 - 8) | 0), 232 + (r() * 34 | 0), 3 + (r() * 6 | 0), 1, '#6ab8f0');
      P.rect(x0, 228, x1 - x0, 1, '#8ad0ff');
    }
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      // ガードレールの奥: ヤシの並木と街灯
      for (x = x0 + 40; x < x1 - 20; x += 150) {
        var th = 70 + (r() * 20 | 0), y;
        for (y = 0; y < th; y++) P.rect(x + Math.round(Math.sin(y * 0.04) * 2), GY - y, 4, 1, y % 4 ? '#8a6a48' : '#a8845c');
        var tx = x + 2 + Math.round(Math.sin(th * 0.04) * 2), ty = GY - th;
        for (k = 0; k < 9; k++) { var an = -Math.PI / 2 + (k - 4) * 0.42; for (y = 0; y < 22; y++) P.rect(tx + Math.cos(an) * y, ty + Math.sin(an) * y * 0.6 + y * y * 0.03, 3, 2, y % 5 ? '#2e9a48' : '#5ac46a'); }
      }
      for (x = x0 + 115; x < x1 - 20; x += 150) {      // 街灯（ネオンの輪）
        P.rect(x, GY - 76, 2, 76, '#6a7484'); P.rect(x, GY - 76, 12, 2, '#6a7484'); P.rect(x + 9, GY - 74, 6, 3, '#e8f4ff'); P.rect(x + 8, GY - 71, 8, 1, '#37b8e6');
      }
      // ガードレール
      for (x = x0 + 6; x < x1 - 6; x += 24) { P.rect(x, 176, 3, 16, '#b8c0cc'); P.rect(x, 176, 1, 16, '#ffffff'); }
      P.rect(x0 + 4, 178, w - 8, 4, '#e8eef4'); P.rect(x0 + 4, 178, w - 8, 1, '#ffffff'); P.rect(x0 + 4, 181, w - 8, 1, '#9aa4b0');
      // 歩道（タイル）と、縁石・車道・岸壁
      P.rect(x0, GY, w, 10, DAY.walk[0]);
      for (x = x0; x < x1; x += 10) { P.rect(x, GY, 1, 10, DAY.walk[1]); if (r() < 0.3) P.rect(x + 2, GY + 2 + (r() * 6 | 0), 5, 1, DAY.walk[2]); }
      P.rect(x0, GY + 4, w, 1, DAY.walk[1]); P.rect(x0, GY, w, 1, '#ffffff'); P.rect(x0, GY + 1, w, 1, DAY.walk[2]);
      P.rect(x0, GY + 10, w, 3, '#e8e8ec'); P.rect(x0, GY + 13, w, 1, '#9a9aa4');
      P.rect(x0, GY + 14, w, 34, DAY.road[0]);
      for (x = x0; x < x1; x += 4) if (r() < 0.35) P.rect(x, GY + 15 + (r() * 32 | 0), 2, 1, DAY.road[1]);
      for (x = x0 + 10; x < x1 - 20; x += 40) P.rect(x, GY + 30, 20, 2, '#ffffff');      // 白い破線
      P.rect(x0, GY + 48, w, R.H - GY - 48, '#c8ccd4'); P.rect(x0, GY + 48, w, 2, '#e8ecf0');
      for (x = x0; x < x1; x += 24) P.rect(x, GY + 50, 1, R.H - GY - 50, '#a8acb8');
      for (x = x0 + 30; x < x1 - 30; x += 120) { P.rect(x, GY + 58, 10, 6, '#3a3e4c'); P.rect(x + 2, GY + 60, 6, 2, '#ff9a3a'); }      // 岸壁の排水口
      P.rect(x0, GY, 2, R.H - GY, '#9aa4b0'); P.rect(x1 - 2, GY, 2, R.H - GY, '#7a8494');
    });
    // 帝国の手配書の立て看板（文字は 90_main.js の decals で描く）
    (S.posters || []).forEach(function (px) {
      P.rect(px + 4, GY - 40, 2, 40, '#6a7484'); P.rect(px + 30, GY - 40, 2, 40, '#6a7484');
      P.rect(px, GY - 66, 36, 30, '#a00a1e'); P.rect(px + 2, GY - 64, 32, 26, '#fff4e0');
      P.ell(px + 11, GY - 50, 5, 6, '#ff8a3a'); P.ell(px + 11, GY - 49, 3, 4, '#f0c8a8');      // 紅（橙の髪）
      P.ell(px + 25, GY - 50, 5, 6, '#3a48d8'); P.ell(px + 25, GY - 49, 3, 4, '#f0c8a8');      // 蒼（青い髪）
      P.rect(px + 2, GY - 42, 32, 4, '#a00a1e');
    });
    // ゴール: 道路の案内標識（緑の板。文字は decals）と、市の境の線
    var gl = S.goal, gx = gl[0] + 30;
    P.rect(gx, GY - 110, 4, 110, '#8a94a4'); P.rect(gx + 136, GY - 110, 4, 110, '#8a94a4'); P.rect(gx, GY - 110, 140, 4, '#8a94a4');
    P.rect(gx + 8, GY - 104, 124, 40, '#1e8a4e'); P.rect(gx + 9, GY - 103, 122, 38, '#ffffff'); P.rect(gx + 10, GY - 102, 120, 36, '#1e8a4e');
    for (x = gl[0]; x < gl[0] + gl[2]; x += 8) { P.rect(x, GY + 2, 4, 3, '#ffffff'); P.rect(x + 4, GY + 5, 4, 3, '#ffffff'); }
    S.blocks.forEach(function (b) { container(P, r, b[0], b[2], b[1], S); });
    S.spikes.forEach(function (k2) { daySpikes(P, k2[0], k2[1]); });
    S.plats.forEach(function (p) { dayPlat(P, p[0], p[1], p[2]); });
    return cv;
  }
  // ---- 夕方の平川動物公園（第2章 第2話）----
  // 夕焼けの空（480x270）: 上は紫、地平線は橙。低い大きな夕日
  function buildDuskSky() {
    var cv = R.mk(R.W, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8606), gr = c.createLinearGradient(0, 0, 0, R.H), i;
    gr.addColorStop(0, '#3a2a78'); gr.addColorStop(0.35, '#b0508c'); gr.addColorStop(0.62, '#ff9a5a'); gr.addColorStop(0.8, '#ffd68a'); gr.addColorStop(1, '#ffe8b0'); c.fillStyle = gr; c.fillRect(0, 0, R.W, R.H);
    var sg = c.createRadialGradient(330, 142, 8, 330, 142, 130); sg.addColorStop(0, 'rgba(255,250,210,.95)'); sg.addColorStop(0.3, 'rgba(255,190,110,.5)'); sg.addColorStop(1, 'rgba(255,150,90,0)');
    c.fillStyle = sg; c.fillRect(0, 0, R.W, R.H);
    P.disc(330, 142, 22, '#fff0c0'); P.disc(330, 142, 18, '#fffbe0');
    for (i = 0; i < 40; i++) P.px(r() * R.W, r() * 60, 'rgba(255,255,255,' + (0.3 + r() * 0.5) + ')');      // 一番星
    for (i = 0; i < 7; i++) { var bx = 60 + r() * 360, by = 40 + r() * 70; P.rect(bx, by, 3, 1, '#2a1a40'); P.px(bx - 1, by - 1, '#2a1a40'); P.px(bx + 3, by - 1, '#2a1a40'); }      // ねぐらへ帰る鳥
    return cv;
  }
  // 動物園の中景（左右がつながる 960x270）: 丘と森、観覧車、ロケットの模型、大きな鳥かご、キリンとゾウの影
  function buildZooMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8707), x, y, i, k;
    for (x = 0; x < 960; x++) { var h = 34 + 16 * Math.sin(x * 0.0131) + 9 * Math.sin(x * 0.0327 + 1.3); P.rect(x, 176 - h, 1, h + 100, '#3f8a58'); P.rect(x, 176 - h, 1, 2, '#6ab878'); }      // 奥の丘
    for (i = 0; i < 70; i++) { x = r() * 960; y = 150 + r() * 22; var tr = 7 + r() * 9; P.ell(x, y - tr, tr, tr * 1.1, r() < 0.5 ? '#2e7a48' : '#3a9058'); P.ell(x - 2, y - tr - 2, tr * 0.6, tr * 0.6, '#58b070'); P.rect(x - 1, y, 2, 6, '#6a4a30'); }      // 森
    // 観覧車
    var wx = 210, wy = 96, wr = 44;
    P.line(wx, wy, wx - 22, 176, 2, '#c8ccd8'); P.line(wx, wy, wx + 22, 176, 2, '#c8ccd8');
    for (k = 0; k < 12; k++) { var an = k * Math.PI / 6; P.line(wx, wy, wx + Math.cos(an) * wr, wy + Math.sin(an) * wr, 1, '#e8ecf4'); P.rect(wx + Math.cos(an) * wr - 3, wy + Math.sin(an) * wr - 2, 7, 6, ['#ff6a8a', '#ffd36a', '#6ac8ff', '#8ae08a'][k % 4]); }
    for (k = 0; k < 48; k++) { var a2 = k * Math.PI / 24; P.px(wx + Math.cos(a2) * wr, wy + Math.sin(a2) * wr, '#ffffff'); }
    P.disc(wx, wy, 4, '#ff6a8a');
    // ロケットの模型（となりの錦江湾公園）
    var rx = 640; P.rect(rx - 3, 70, 7, 104, '#f4f4f8'); P.rect(rx - 3, 70, 2, 104, '#ffffff'); P.rect(rx + 2, 70, 2, 104, '#c8ccd8'); P.poly([[rx - 3, 70], [rx + 0.5, 54], [rx + 4, 70]], '#e04848');
    P.rect(rx - 7, 150, 4, 24, '#e8e8f0'); P.rect(rx + 4, 150, 4, 24, '#e8e8f0'); P.rect(rx - 3, 110, 7, 3, '#e04848'); P.rect(rx - 3, 140, 7, 2, '#3a3e4c');
    // 大きな鳥かご（丸い屋根）
    var cx2 = 820; P.ell(cx2, 150, 40, 36, 'rgba(232,236,244,.35)');
    for (k = -5; k <= 5; k++) P.line(cx2 + k * 7, 176, cx2 + k * 4, 116, 1, '#dfe4ee');
    for (k = 0; k < 4; k++) P.rect(cx2 - 38 + k * 2, 132 + k * 12, 76 - k * 4, 1, '#dfe4ee');
    // キリンとゾウの影（丘の上）
    function giraffe(gx, gy) { P.rect(gx, gy - 18, 16, 9, '#c88a3a'); P.rect(gx + 1, gy - 9, 2, 9, '#c88a3a'); P.rect(gx + 12, gy - 9, 2, 9, '#c88a3a'); P.line(gx + 14, gy - 16, gx + 22, gy - 40, 3, '#c88a3a'); P.rect(gx + 20, gy - 44, 8, 4, '#c88a3a'); P.px(gx + 22, gy - 46, '#6a4a20'); for (var q = 0; q < 6; q++) P.px(gx + 2 + q * 2, gy - 15 + (q % 2) * 3, '#8a5a20'); }
    function elephant(ex, ey) { P.ell(ex, ey - 12, 14, 10, '#9aa0b4'); P.rect(ex - 10, ey - 6, 4, 6, '#8a90a4'); P.rect(ex + 5, ey - 6, 4, 6, '#8a90a4'); P.ell(ex + 14, ey - 16, 7, 7, '#9aa0b4'); P.line(ex + 19, ey - 14, ex + 22, ey - 2, 2, '#8a90a4'); P.ell(ex + 10, ey - 17, 4, 6, '#7a8094'); }
    giraffe(90, 150); giraffe(470, 146); elephant(360, 158); elephant(720, 160);
    // 手前の芝と生け垣
    P.rect(0, 172, 960, R.H - 172, '#4a9a5c'); P.rect(0, 172, 960, 2, '#7ac888');
    for (x = 0; x < 960; x += 12) P.ell(x + 6, 172, 8, 5, r() < 0.5 ? '#2e7a48' : '#3a9058');
    return cv;
  }
  function rock(P, r, x, h, w, S) {      // 岩（石の段の代わり）。お堀の中なら、底まで続く
    var y = GY - h, deep = !S.ground.some(function (g) { return x + w / 2 >= g[0] && x + w / 2 <= g[1]; }), hh = deep ? R.H - y : h, k, i;
    P.rect(x, y, w, hh, '#8a7a6a'); P.rect(x, y, w, 2, '#c8b8a0'); P.rect(x, y, 2, hh, '#a89884'); P.rect(x + w - 2, y, 2, hh, '#5a4e42');
    for (k = y + 4; k < y + hh - 2; k += 9) for (i = x + ((k / 9 | 0) % 2) * 7; i < x + w; i += 14) { P.rect(i, k, 13, 8, r() < 0.5 ? '#7a6c5e' : '#948472'); P.rect(i, k, 13, 1, '#a89884'); }
    for (i = x; i < x + w; i += 3) if (r() < 0.5) P.rect(i, y, 2, 2 + (r() * 4 | 0), r() < 0.5 ? '#4a9a5c' : '#6ab878');      // こけ
  }
  function deck(P, x, y, w) {      // 木のデッキ（足場）
    P.rect(x, y, w, 6, '#a8703c'); P.rect(x, y, w, 1, '#e0b078'); P.rect(x, y + 5, w, 1, '#6a4420');
    for (var i = x + 8; i < x + w; i += 10) P.rect(i, y + 1, 1, 4, '#7a5028');
    P.rect(x + 4, y + 6, 3, 10, '#7a5028'); P.rect(x + w - 7, y + 6, 3, 10, '#7a5028'); P.line(x + 6, y + 14, x + 16, y + 6, 1, '#7a5028'); P.line(x + w - 6, y + 14, x + w - 16, y + 6, 1, '#7a5028');
  }
  R.zooDeck = deck;      // 隕石でこわれる木のデッキを、毎フレーム描くため（56_zoo_volcano.js）
  function zooThorns(P, x, w) {      // いばらの柵（帝国が張った。触れると痛い）。名前は zoo〜（外伝の城の絵で同じ名前の thorns / cage を足したとき（788f603）から、動物園の檻といばらが描かれなくなっていた。2026-12-05 に直した）
    P.rect(x, GY - 3, w, 3, '#3a2a30');
    for (var i = 0; i + 6 <= w; i += 6) { P.poly([[x + i, GY - 3], [x + i + 3, GY - 12], [x + i + 6, GY - 3]], '#8a1024'); P.poly([[x + i + 2, GY - 3], [x + i + 3, GY - 10], [x + i + 3, GY - 3]], '#ff4a5e'); }
  }
  function zooCage(P, r, x, kind) {      // 檻（帝国の旗つき）。中に、動物の影。kind 'open' = 機獣が出ていったあとの、扉の開いた空の檻（2026-12-05。絵は私の解釈）
    var w = 76, h = 62, y = GY - h, k, open = kind === 'open', d0 = x + 26, d1 = x + 50;
    P.rect(x, y, w, h, 'rgba(30,24,44,.55)');
    var ax = x + w / 2, ay = GY - 2, col = '#1c1630';
    if (open) {
      P.rect(x + 6, ay - 1, 14, 1, '#5a5068'); P.line(x + 20, ay - 1, x + 25, ay - 5, 1, '#5a5068'); P.disc(x + 26, ay - 6, 1.5, '#8a80a0');      // ちぎれた鎖
      P.rect(x + 58, ay - 3, 6, 3, '#4a4458'); P.rect(x + 59, ay - 3, 2, 1, '#8a80a0'); P.px(x + 66, ay - 1, '#ffd36a');      // 機械の部品
      for (k = 0; k < 3; k++) P.line(x + 8 + k * 4, y + 20 + k, x + 14 + k * 4, y + 34 + k, 1, '#8a80a0');      // 内側のひっかき傷
      for (k = x; k <= x + w; k += 6) { if (k > d0 && k < d1) continue; P.rect(k, y, 2, h, '#5a5068'); P.rect(k, y, 1, h, '#8a80a0'); }
      P.line(d0, y + 2, d0 - 3, y + 30, 2, '#5a5068'); P.line(d0 - 3, y + 30, d0, GY - 4, 2, '#5a5068');      // 押し広げられた、ふちの格子
      P.rect(x - 2, y - 4, w + 5, 5, '#3a3048'); P.rect(x - 2, y - 4, w + 5, 1, '#8a80a0'); P.rect(x - 2, GY - 4, w + 5, 4, '#3a3048');
      // 開いた扉（手前へ斜めに開いて、細く見える）
      P.rect(d1, y + 2, 2, h - 6, '#3a3048');
      for (k = 0; k < 5; k++) { P.rect(d1 + 3 + k * 3, y + 4 + k * 2, 1, h - 10 - k * 3, '#8a80a0'); }
      P.line(d1 + 1, y + 3, d1 + 16, y + 12, 2, '#3a3048'); P.line(d1 + 1, GY - 5, d1 + 16, GY - 8, 2, '#3a3048');
      P.rect(d0 + 4, GY - 4, 8, 4, '#7a1020'); P.rect(d0 + 5, GY - 3, 3, 1, '#ff3048'); P.px(d0 + 10, GY - 5, '#5a5068');      // 壊れて落ちた錠
      P.rect(x + w - 10, y - 26, 2, 24, '#5a5068'); P.rect(x + w - 8, y - 26, 12, 9, '#a00a1e'); P.rect(x + w - 4, y - 23, 3, 3, '#ffd36a');      // 帝国の旗
      return;
    }
    if (kind === 'giraffe') { P.rect(ax - 12, ay - 22, 20, 10, col); P.rect(ax - 11, ay - 12, 3, 12, col); P.rect(ax + 4, ay - 12, 3, 12, col); P.line(ax + 6, ay - 20, ax + 14, ay - 50, 4, col); P.rect(ax + 12, ay - 54, 10, 5, col); }
    else if (kind === 'elephant') { P.ell(ax - 4, ay - 20, 20, 15, col); P.rect(ax - 18, ay - 10, 6, 10, col); P.rect(ax + 4, ay - 10, 6, 10, col); P.ell(ax + 16, ay - 26, 10, 10, col); P.line(ax + 24, ay - 22, ax + 27, ay - 4, 3, col); }
    else if (kind === 'zebra') { P.rect(ax - 14, ay - 24, 26, 11, col); P.rect(ax - 13, ay - 13, 3, 13, col); P.rect(ax + 7, ay - 13, 3, 13, col); P.line(ax + 10, ay - 22, ax + 17, ay - 34, 5, col); P.rect(ax + 14, ay - 38, 10, 6, col); }
    else if (kind === 'flamingo') { for (k = -1; k <= 1; k++) { P.ell(ax + k * 18, ay - 24, 6, 4, col); P.rect(ax + k * 18, ay - 20, 1, 20, col); P.line(ax + k * 18 + 4, ay - 26, ax + k * 18 + 7, ay - 38, 1, col); P.rect(ax + k * 18 + 6, ay - 40, 4, 2, col); } }
    else { P.rect(ax - 2, ay - 56, 4, 56, '#3a2a20'); P.rect(ax - 20, ay - 40, 40, 3, '#3a2a20'); P.ell(ax + 8, ay - 46, 7, 7, col); P.ell(ax + 3, ay - 51, 3, 3, col); P.ell(ax + 13, ay - 51, 3, 3, col); }      // コアラ（木の上）
    for (k = x; k <= x + w; k += 6) { P.rect(k, y, 2, h, '#5a5068'); P.rect(k, y, 1, h, '#8a80a0'); }
    P.rect(x - 2, y - 4, w + 5, 5, '#3a3048'); P.rect(x - 2, y - 4, w + 5, 1, '#8a80a0'); P.rect(x - 2, GY - 4, w + 5, 4, '#3a3048');
    P.rect(x + w - 10, y - 26, 2, 24, '#5a5068'); P.rect(x + w - 8, y - 26, 12, 9, '#a00a1e'); P.rect(x + w - 4, y - 23, 3, 3, '#ffd36a');      // 帝国の旗
    P.rect(x + 4, y + 6, 8, 6, '#ff3048'); P.rect(x + 6, y + 8, 4, 2, '#ffd0d6');      // 錠
  }
  function buildZoo(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8808), x, i, k;
    // 穴: お堀（水面に夕日がきらめく）
    for (i = 0; i + 1 < S.ground.length; i++) {
      var x0 = S.ground[i][1], x1 = S.ground[i + 1][0], gr = c.createLinearGradient(0, GY, 0, R.H);
      gr.addColorStop(0, 'rgba(20,60,80,.2)'); gr.addColorStop(0.3, '#1e6a88'); gr.addColorStop(1, '#0e3a58'); c.fillStyle = gr; c.fillRect(x0, GY - 8, x1 - x0, R.H - GY + 8);
      for (k = 0; k < 20; k++) P.rect(x0 + (r() * (x1 - x0 - 8) | 0), 226 + (r() * 40 | 0), 3 + (r() * 6 | 0), 1, r() < 0.4 ? '#ffd68a' : '#7ad0e8');
      P.rect(x0, 222, x1 - x0, 1, '#a8e8f8');
    }
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      for (x = x0 + 70; x < x1 - 30; x += 190) {      // 木
        var th = 50 + (r() * 20 | 0); P.rect(x, GY - th, 5, th, '#6a4a30'); P.rect(x, GY - th, 2, th, '#8a6a48');
        P.ell(x + 2, GY - th - 8, 24, 20, '#2e7a48'); P.ell(x - 8, GY - th - 2, 14, 12, '#3a9058'); P.ell(x + 12, GY - th - 12, 14, 12, '#58b070');
      }
      for (x = x0 + 150; x < x1 - 20; x += 190) {      // 園の街灯（まるい灯り）
        P.rect(x, GY - 60, 2, 60, '#4a4458'); P.disc(x + 1, GY - 64, 5, '#fff0b0'); P.disc(x + 1, GY - 64, 3, '#ffffff');
      }
      // 木の柵
      for (x = x0 + 6; x < x1 - 6; x += 16) { P.rect(x, 174, 4, 18, '#a8703c'); P.rect(x, 174, 1, 18, '#e0b078'); P.poly([[x, 174], [x + 2, 170], [x + 4, 174]], '#a8703c'); }
      P.rect(x0 + 4, 179, w - 8, 3, '#8a5a30'); P.rect(x0 + 4, 179, w - 8, 1, '#e0b078'); P.rect(x0 + 4, 186, w - 8, 2, '#8a5a30');
      // 園路（れんが）と、その下の土・石垣
      P.rect(x0, GY, w, 12, '#c88a6a');
      for (k = 0; k < 2; k++) for (x = x0 - (k * 8); x < x1; x += 16) { P.rect(x, GY + k * 6, 15, 5, r() < 0.5 ? '#d89a78' : '#b87a5a'); }
      P.rect(x0, GY, w, 1, '#ffe0c0'); P.rect(x0, GY + 12, w, 2, '#7a5a48');
      P.rect(x0, GY + 14, w, 22, '#4a9a5c'); for (x = x0; x < x1; x += 5) if (r() < 0.5) P.rect(x, GY + 14 + (r() * 20 | 0), 2, 2, r() < 0.5 ? '#6ab878' : '#3a8048');
      for (x = x0 + 20; x < x1 - 10; x += 60) { var fc = ['#ff7a9a', '#ffd36a', '#ffffff', '#c89aff'][(x / 60 | 0) % 4]; for (k = 0; k < 5; k++) P.px(x + (r() * 16 | 0), GY + 17 + (r() * 14 | 0), fc); }      // 花
      P.rect(x0, GY + 36, w, R.H - GY - 36, '#8a7a6a');
      for (k = GY + 38; k < R.H; k += 10) for (x = x0 - ((k / 10 | 0) % 2) * 9; x < x1; x += 18) { P.rect(x, k, 17, 9, r() < 0.5 ? '#7a6c5e' : '#948472'); P.rect(x, k, 17, 1, '#a89884'); }
      P.rect(x0, GY, 2, R.H - GY, '#a89884'); P.rect(x1 - 2, GY, 2, R.H - GY, '#5a4e42');
    });
    (S.cages || []).forEach(function (q) { zooCage(P, r, q[0], q[1]); });
    // 案内板（文字は 90_main.js の dayDecals）と、帝国の手配書
    (S.signs || []).forEach(function (q) { P.rect(q[0] + 4, GY - 44, 3, 44, '#6a4a30'); P.rect(q[0] + 55, GY - 44, 3, 44, '#6a4a30'); P.rect(q[0], GY - 72, 62, 30, '#3a2a20'); P.rect(q[0] + 2, GY - 70, 58, 26, '#f4e8c8'); P.rect(q[0] + 2, GY - 70, 58, 2, '#4a9a5c'); });
    (S.posters || []).forEach(function (px) {
      P.rect(px + 4, GY - 40, 2, 40, '#6a7484'); P.rect(px + 30, GY - 40, 2, 40, '#6a7484');
      P.rect(px, GY - 66, 36, 30, '#a00a1e'); P.rect(px + 2, GY - 64, 32, 26, '#fff4e0');
      P.ell(px + 11, GY - 50, 5, 6, '#ff8a3a'); P.ell(px + 11, GY - 49, 3, 4, '#f0c8a8'); P.ell(px + 25, GY - 50, 5, 6, '#3a48d8'); P.ell(px + 25, GY - 49, 3, 4, '#f0c8a8');
      P.rect(px + 2, GY - 42, 32, 4, '#a00a1e');
    });
    // ボスの広場: コアラ館の建物（奥）
    var bx = S.boss.arena[0] + 250;
    P.rect(bx, GY - 96, 220, 96, '#e8dcc8'); P.rect(bx, GY - 96, 220, 3, '#ffffff'); P.poly([[bx - 14, GY - 96], [bx + 110, GY - 132], [bx + 234, GY - 96]], '#7a9a5a'); P.poly([[bx - 14, GY - 96], [bx + 110, GY - 132], [bx + 110, GY - 128], [bx - 2, GY - 96]], '#9aba72');
    for (k = 0; k < 4; k++) { P.rect(bx + 20 + k * 50, GY - 70, 30, 36, '#3a4a68'); P.rect(bx + 20 + k * 50, GY - 70, 30, 2, '#8aa8d8'); }
    P.rect(bx + 92, GY - 44, 36, 44, '#4a3a2a'); P.rect(bx + 94, GY - 42, 32, 42, '#1c1630');
    P.rect(bx + 60, GY - 122, 3, 30, '#5a5068'); P.rect(bx + 63, GY - 122, 22, 14, '#a00a1e'); P.rect(bx + 71, GY - 118, 5, 5, '#ffd36a');
    S.blocks.forEach(function (b) { rock(P, r, b[0], b[2], b[1], S); });
    S.spikes.forEach(function (k2) { zooThorns(P, k2[0], k2[1]); });
    if (!S.volcano) S.plats.forEach(function (p) { deck(P, p[0], p[1], p[2]); });      // 桜島の噴火があるときは、隕石でこわれるので毎フレーム描く（56_zoo_volcano.js の drawBack）
    return cv;
  }
  // ---- 夕方の喜入の岸壁（第2章 第3話の、ステージの前の会話だけ。遊ぶのはシューティング）----
  //   全体マップの下絵（make_world_map2.py）と同じ 3 つをそろえる: 石油タンクの列・炎の塔（フレアスタック）・沖の桟橋とタンカー。
  //   色は明るめに塗る（55_render.js が夕焼けの色を乗算でかぶせる）
  function oilTank(P, x, w, h, base, lit) {      // 円筒の石油タンク。x = 左はし、base = 足もとの y。上は平たい だ円の屋根
    var top = base - h, cx = x + w / 2, k, y;
    P.rect(x, top, w, h, '#d8dce4'); P.rect(x, top, Math.round(w * 0.2), h, '#f2f4f8'); P.rect(x + w - Math.round(w * 0.26), top, Math.round(w * 0.26), h, '#a8aebc'); P.rect(x + w - 3, top, 3, h, '#8a90a0');
    P.ell(cx, top, w / 2, Math.max(2, w * 0.09), '#eef0f4'); P.ell(cx, top - 1, w / 2 - 3, Math.max(1, w * 0.06), '#ffffff');
    for (y = top + 9; y < base - 3; y += 10) P.rect(x, y, w, 1, '#b8bcc8');      // 鋼板の継ぎ目
    for (k = 0; k < h - 4; k += 2) P.px(x + 6 + Math.round(k * (w - 14) / h), base - 2 - k, '#7a8090');      // らせん階段
    P.rect(x, base - 3, w, 3, '#9aa0ae');
    if (lit) { P.rect(cx - 5, top + 5, 11, 7, '#a00a1e'); P.rect(cx - 2, top + 7, 4, 3, '#ffd36a'); }      // 帝国の印
  }
  function gasBall(P, cx, r, base) {      // まんまるのガスタンク（脚つき）
    var cy = base - r - 5, k;
    for (k = -1; k <= 1; k++) P.line(cx + k * (r - 2), cy + 2, cx + k * (r - 1), base, 1, '#7a8090');
    P.disc(cx, cy, r, '#dfe3ea'); P.disc(cx - r * 0.25, cy - r * 0.25, r * 0.62, '#f4f6fa'); P.disc(cx - r * 0.4, cy - r * 0.4, r * 0.22, '#ffffff');
    for (k = -r + 2; k <= r - 2; k++) if (Math.abs(k) > r * 0.5) P.px(cx + k, cy + Math.round(Math.sqrt(Math.max(0, r * r - k * k)) * 0.86), '#a8aebc');
    P.rect(cx - r, cy, 2 * r + 1, 1, '#b8bcc8');
  }
  // 中景（960x270。左右がつながるよう、480 ごとに同じ並び）: 左にタンクの列と炎の塔、まん中は海（遠景の桜島と夕日が見える）と沖の桟橋・タンカー、右にタンク
  function buildKiireMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9101), k, x, i, y;
    for (k = 0; k < 2; k++) {
      P.ox = k * 480;
      // 沖の桟橋: 岸（左）から沖のつみ出し台（右）へのびる、配管をのせた細い橋。画面の上では、二人の頭より少し上の高さ
      for (x = 150; x < 372; x += 22) { P.rect(x, 163, 2, 12, '#6a7080'); P.rect(x - 1, 172, 4, 3, '#8a90a0'); }
      P.rect(146, 160, 232, 3, '#c8ccd6'); P.rect(146, 160, 232, 1, '#ffffff'); P.rect(146, 158, 232, 1, '#e8b040'); P.rect(146, 156, 232, 1, '#9aa0ae');
      for (x = 150; x < 376; x += 11) P.rect(x, 156, 1, 4, '#9aa0ae');
      // タンカー（つみ出し台の向こうに横づけ。夕日の前を横切る長い船体）
      P.poly([[268, 150], [432, 150], [424, 164], [276, 164]], '#3a3448'); P.rect(270, 150, 160, 2, '#c84a4a'); P.rect(276, 162, 148, 2, '#7a2a30');
      P.rect(392, 134, 26, 16, '#e8e4dc'); P.rect(392, 134, 26, 2, '#ffffff'); P.rect(396, 139, 18, 2, '#3a4a68'); P.rect(396, 144, 18, 2, '#3a4a68');      // 船橋
      P.rect(402, 124, 7, 10, '#c84a4a'); P.rect(402, 124, 7, 2, '#3a3448');      // 煙突
      for (x = 286; x < 384; x += 16) { P.rect(x, 146, 9, 4, '#8a8698'); P.rect(x + 3, 142, 2, 4, '#8a8698'); }      // 甲板の配管とバルブ
      P.rect(300, 132, 2, 18, '#6a6678'); P.line(301, 132, 322, 142, 1, '#6a6678');      // デリック
      // 桟橋の先のつみ出し台（赤いローディングアームが、船へのびる）
      P.rect(350, 153, 30, 3, '#9aa0ae'); P.rect(350, 153, 30, 1, '#e4e8ee');
      for (i = 0; i < 3; i++) { P.rect(356 + i * 8, 141, 2, 12, '#e04848'); P.line(357 + i * 8, 141, 363 + i * 8, 135, 1, '#e04848'); P.px(364 + i * 8, 134, '#ffd36a'); }
      P.px(378, 152, '#ff3048');
      // 左の岸: タンクの列（奥に小さいもの、手前に大きいもの）と、まんまるのガスタンク
      P.rect(-4, 166, 152, R.H - 166, '#b0b4be'); P.rect(-4, 166, 152, 2, '#e4e8ee');
      oilTank(P, 96, 30, 26, 166, false); oilTank(P, 64, 34, 32, 167, true);
      gasBall(P, 138, 9, 168);
      oilTank(P, 4, 56, 56, 172, true); oilTank(P, 62, 46, 40, 172, false);
      gasBall(P, 122, 12, 172);
      // 炎の塔（フレアスタック）: 細い鉄骨の塔のてっぺんで、余ったガスを燃やす
      var fx = 42, ft = 58;
      P.rect(fx, ft, 3, 172 - ft, '#8a8698'); P.rect(fx, ft, 1, 172 - ft, '#c8c4d0');
      for (y = ft + 8; y < 168; y += 12) { P.line(fx - 5, y + 12, fx + 1, y, 1, '#8a8698'); P.line(fx + 7, y + 12, fx + 1, y, 1, '#8a8698'); P.rect(fx - 5, y + 12, 13, 1, '#8a8698'); }
      P.ell(fx + 1, ft - 6, 4, 7, '#ff9a3a'); P.ell(fx + 1, ft - 4, 3, 5, '#ffd36a'); P.ell(fx + 1, ft - 2, 1, 3, '#fffbe0'); P.px(fx + 3, ft - 13, '#ff9a3a'); P.px(fx - 1, ft - 15, '#ffd36a');
      for (i = 0; i < 9; i++) P.ell(fx + 6 + i * 5 + r() * 3, ft - 16 - i * 4 - r() * 3, 4 + i * 0.9, 3 + i * 0.5, 'rgba(90,70,110,' + (0.34 - i * 0.03) + ')');      // たなびく煙
      // 右の岸: タンクがもう少し（手前の大きな壁は、地形の絵 buildKiire が描く）
      P.rect(404, 168, 80, R.H - 168, '#b0b4be'); P.rect(404, 168, 80, 2, '#e4e8ee');
      oilTank(P, 410, 40, 34, 170, true);
      // 帝国の旗（タンクの屋根に並ぶ）
      [[30, 116], [84, 132], [80, 135], [428, 136]].forEach(function (q) { P.rect(q[0], q[1] - 12, 1, 12, '#5a5068'); P.rect(q[0] + 1, q[1] - 12, 9, 6, '#a00a1e'); P.rect(q[0] + 4, q[1] - 10, 3, 2, '#ffd36a'); });
      // 見回りのドローン（空の小さな影）
      [[214, 96], [246, 84], [330, 104], [176, 118]].forEach(function (q) { P.rect(q[0] - 3, q[1], 7, 2, '#3a3448'); P.rect(q[0] - 5, q[1] - 1, 3, 1, '#3a3448'); P.rect(q[0] + 3, q[1] - 1, 3, 1, '#3a3448'); P.px(q[0], q[1] + 2, '#ff3048'); });
    }
    P.ox = 0;
    return cv;
  }
  // 地形（480x270）: コンクリートの岸壁（上端 = GY）。奥に手すりと配管、右はしに近くのタンクの壁と帝国の旗、岸壁のふちに係船柱、下は海
  function buildKiire(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9202), x, y, i, k;
    // 右はし: 近くのタンクの壁（画面の外へはみ出す大きな円筒）と、はしご
    var tx = 424, tt = 70;
    P.rect(tx, tt, S.len - tx, GY - tt, '#d4d8e0'); P.rect(tx, tt, 8, GY - tt, '#f2f4f8'); P.rect(tx + 8, tt, 6, GY - tt, '#e4e8ee'); P.rect(tx + 40, tt, S.len - tx - 40, GY - tt, '#b4bac6');
    P.rect(tx - 2, tt - 3, S.len - tx + 2, 4, '#eef0f4'); P.rect(tx - 2, tt + 1, S.len - tx + 2, 1, '#9aa0ae');
    for (y = tt + 14; y < GY - 4; y += 14) P.rect(tx, y, S.len - tx, 1, '#aab0bc');
    for (y = tt + 4; y < GY; y += 5) P.rect(tx + 18, y, 7, 1, '#7a8090'); P.rect(tx + 18, tt - 8, 1, GY - tt + 8, '#7a8090'); P.rect(tx + 24, tt - 8, 1, GY - tt + 8, '#7a8090');      // はしご
    P.rect(tx + 34, tt + 22, 20, 22, '#a00a1e'); P.rect(tx + 36, tt + 24, 16, 18, '#c21a30'); P.rect(tx + 41, tt + 29, 6, 8, '#ffd36a'); P.rect(tx + 43, tt + 31, 2, 4, '#a00a1e');      // 帝国の印（壁の大きな札）
    P.rect(tx, GY - 6, S.len - tx, 6, '#8a90a0'); P.rect(tx, GY - 6, S.len - tx, 1, '#c8ccd6');
    // 旗ざお（タンクの手前）: 帝国の旗
    P.rect(402, GY - 86, 2, 86, '#5a5068'); P.rect(404, GY - 86, 22, 14, '#a00a1e'); P.rect(404, GY - 86, 22, 1, '#d83a4e'); P.rect(412, GY - 82, 6, 6, '#ffd36a'); P.rect(414, GY - 80, 2, 2, '#a00a1e'); P.rect(400, GY - 3, 6, 3, '#3a3448');
    // 奥の配管（岸壁の上を横に走る 2 本）と、支えの台・バルブ
    for (x = 6; x < 398; x += 44) { P.rect(x, GY - 14, 3, 14, '#6a7080'); P.rect(x - 1, GY - 15, 5, 2, '#8a90a0'); }
    P.rect(0, GY - 21, 400, 4, '#c8ccd6'); P.rect(0, GY - 21, 400, 1, '#ffffff'); P.rect(0, GY - 18, 400, 1, '#8a90a0');
    P.rect(0, GY - 14, 400, 3, '#d8b070'); P.rect(0, GY - 14, 400, 1, '#f4d8a0'); P.rect(0, GY - 12, 400, 1, '#9a7a48');
    for (x = 28; x < 398; x += 88) { P.rect(x, GY - 22, 2, 6, '#7a8090'); P.rect(x - 1, GY - 15, 4, 5, '#9a7a48'); }
    [70, 302].forEach(function (vx) { P.rect(vx, GY - 26, 5, 6, '#e04848'); P.rect(vx - 2, GY - 28, 9, 2, '#e04848'); P.rect(vx + 2, GY - 30, 1, 2, '#3a3448'); });      // 赤いバルブ
    // 手すり（海がわ = 奥。細い柱と 2 本の横棒）
    for (x = 4; x < 400; x += 18) { P.rect(x, GY - 13, 1, 13, '#e8ecf2'); }
    P.rect(0, GY - 13, 400, 1, '#f4f6fa'); P.rect(0, GY - 7, 400, 1, '#c8ccd6');
    // 岸壁の上の面（コンクリート）
    P.rect(0, GY, S.len, 14, '#c8ccd2');
    for (x = 0; x < S.len; x += 32) P.rect(x, GY, 1, 14, '#aab0b8');
    for (i = 0; i < 70; i++) P.rect(r() * S.len | 0, GY + 2 + (r() * 11 | 0), 2 + (r() * 4 | 0), 1, r() < 0.5 ? '#dde0e6' : '#b4b8c0');
    P.rect(0, GY, S.len, 1, '#ffffff'); P.rect(0, GY + 1, S.len, 1, '#e4e8ee');
    for (x = 0; x < S.len; x += 12) { P.rect(x, GY + 14, 6, 4, '#f0c040'); P.rect(x + 6, GY + 14, 6, 4, '#2a2a30'); }      // ふちの黄色と黒のしま
    // 岸壁の横の面と、古タイヤの防舷材、さびの筋
    P.rect(0, GY + 18, S.len, 38, '#a4a8b2'); P.rect(0, GY + 18, S.len, 2, '#8a8e9a');
    for (x = 0; x < S.len; x += 48) P.rect(x, GY + 20, 1, 36, '#8a8e9a');
    for (i = 0; i < 26; i++) { x = r() * S.len | 0; P.rect(x, GY + 20, 1, 6 + (r() * 20 | 0), '#b08a6a'); }
    for (x = 40; x < S.len; x += 96) { P.disc(x, GY + 34, 7, '#2a2a34'); P.disc(x, GY + 34, 3, '#a4a8b2'); P.rect(x, GY + 18, 1, 10, '#5a5a68'); }
    // 海（岸壁の下。夕日の色のさざ波）
    var gr = c.createLinearGradient(0, GY + 56, 0, R.H); gr.addColorStop(0, '#3a86b8'); gr.addColorStop(1, '#1e5a90'); c.fillStyle = gr; c.fillRect(0, GY + 56, S.len, R.H - GY - 56);
    P.rect(0, GY + 56, S.len, 1, '#bfe8ff');
    for (i = 0; i < 60; i++) P.rect(r() * S.len | 0, GY + 59 + (r() * 18 | 0), 3 + (r() * 7 | 0), 1, r() < 0.4 ? '#ffe0a0' : '#8ad0f0');
    // 係船柱（ボラード。岸壁のふち）と、巻いたロープ
    [58, 226, 372].forEach(function (bx) {
      P.rect(bx - 5, GY - 2, 11, 2, '#3a3448'); P.rect(bx - 3, GY - 9, 7, 7, '#4a4658'); P.rect(bx - 3, GY - 9, 2, 7, '#6a6678'); P.rect(bx - 5, GY - 11, 11, 3, '#5a5668'); P.rect(bx - 5, GY - 11, 11, 1, '#8a8698');
    });
    P.ell(296, GY - 2, 8, 2, '#c8a878'); P.ell(296, GY - 3, 6, 2, '#a88858'); P.ell(296, GY - 4, 4, 1, '#c8a878');
    // ドラム缶（左はし。帝国の赤）
    [[14, '#a00a1e', '#d83a4e'], [25, '#4a7ae0', '#8ab0ff']].forEach(function (q) { P.rect(q[0], GY - 14, 9, 14, q[1]); P.rect(q[0], GY - 14, 2, 14, q[2]); P.rect(q[0], GY - 10, 9, 1, '#2a2a34'); P.rect(q[0], GY - 5, 9, 1, '#2a2a34'); P.rect(q[0], GY - 15, 9, 1, q[2]); });
    return cv;
  }
  // ---- 第3章 第1話 名瀬の港町（昼）----
  //   区間（地形の絵の飾り）: 0 フェリーの岸壁 / 1 魚市場 / 2 商店街のアーケード / 3 ガジュマルの並木とサンゴの石垣
  var NWY = GY + 16;      // 港の水面の高さ（穴と、岸壁の下）。漁船（55_render.js）の喫水も、この高さにそろえる
  function nazeZone(x) { return x < 1230 ? 0 : x < 2440 ? 1 : x < 3700 ? 2 : 3; }
  // 遠景（960x270。左右がつながるよう、山なみの波は 960 で一周する）: 奄美の深い緑の山なみ、山にかかる白い雲、エメラルドの名瀬の湾
  function buildNazeFar() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9303), T = Math.PI * 2 / 960, x, y, i, k;
    function h2(x) { return 46 + 14 * Math.sin(x * T * 3 + 2.4) + 8 * Math.sin(x * T * 7 + 0.3) + 3 * Math.sin(x * T * 19 + 1); }
    for (x = 0; x < 960; x++) { var h1 = 72 + 18 * Math.sin(x * T * 2 + 0.6) + 10 * Math.sin(x * T * 5 + 1.9) + 4 * Math.sin(x * T * 13); P.rect(x, 168 - h1, 1, h1, '#86bcae'); P.rect(x, 168 - h1, 1, 1, '#b0dccc'); }      // 奥の山（かすんだ緑）
    for (x = 0; x < 960; x++) { var hh = h2(x); P.rect(x, 172 - hh, 1, hh, '#4f9a78'); P.rect(x, 172 - hh, 1, 2, '#70bc92'); }      // 手前の山（深い緑）
    for (i = 0; i < 300; i++) { x = r() * 960 | 0; var top = 172 - h2(x); y = top + 4 + (r() * Math.max(1, 172 - top - 8) | 0); P.rect(x, y, 2 + (r() * 3 | 0), 2, r() < 0.5 ? '#5eac86' : '#3e8a68'); }      // 森のもこもこ
    for (i = 0; i < 6; i++) { var cx = 90 + i * 150 + (r() * 30 | 0), cy = 92 + (r() * 22 | 0); for (k = 0; k < 5; k++) P.ell(cx + k * 9 - 18, cy - (k % 2) * 3, 11, 4, 'rgba(255,255,255,.78)'); }      // 山にかかる雲
    var gr = c.createLinearGradient(0, 168, 0, R.H); gr.addColorStop(0, '#62dcd2'); gr.addColorStop(1, '#1a8ab8'); c.fillStyle = gr; c.fillRect(0, 168, 960, R.H - 168);      // 名瀬の湾
    for (i = 0; i < 200; i++) { x = r() * 960 | 0; y = 170 + (r() * 92 | 0); P.rect(x, y, 2 + (r() * 5 | 0), 1, r() < 0.5 ? '#c4f6f0' : '#ffffff'); }
    return cv;
  }
  function palm(P, r, x, base, th) {      // ヤシ（ソテツに近い、低めの葉）
    var y, k;
    for (y = 0; y < th; y++) P.rect(x + Math.round(Math.sin(y * 0.05) * 2), base - y, 3, 1, y % 3 ? '#8a6a48' : '#a8845c');
    var tx = x + 1 + Math.round(Math.sin(th * 0.05) * 2), ty = base - th;
    for (k = 0; k < 7; k++) { var an = -Math.PI / 2 + (k - 3) * 0.55; for (y = 0; y < 15; y++) P.rect(tx + Math.cos(an) * y, ty + Math.sin(an) * y * 0.6 + y * y * 0.035, 2, 2, y % 4 ? '#2e9a50' : '#58c068'); }
  }
  // 中景（960x270。左右がつながる）: 山すその白い町並み（屋上に水のタンク・赤がわら）、高倉、ヤシ、港に横づけの大型フェリー（マストに帝国の旗）、漁船、防波堤の赤い灯台
  function buildNazeMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9404), x, y, i, k;
    var B = ['#f6f2e8', '#e8f0f6', '#f6e2d4', '#e2eedc', '#fff4d8', '#f0e4f0'];
    for (x = 4; x < 950;) {      // 町並み
      var w = 26 + (r() * 40 | 0), h = 22 + (r() * 52 | 0), col = B[(r() * B.length) | 0], top = 172 - h;
      if (x + w > 952) break;
      if (!(x + w > 268 && x < 352)) {      // 高倉のところは、あけておく
        P.rect(x, top, w, h, col); P.rect(x, top, w, 1, '#ffffff'); P.rect(x + w - 2, top, 2, h, 'rgba(0,0,0,.10)');
        for (y = top + 5; y < 167; y += 7) for (i = x + 3; i < x + w - 5; i += 6) P.rect(i, y, 3, 3, r() < 0.12 ? '#ffd36a' : '#7ab8d8');
        var rf = r();
        if (rf < 0.3) { P.poly([[x - 2, top], [x + w / 2, top - 9], [x + w + 2, top]], '#c8603e'); P.rect(x - 2, top - 1, w + 4, 1, '#a84a30'); }      // 赤がわらの屋根
        else if (rf < 0.65) { P.rect(x + 4, top - 6, 8, 5, '#c8ccd6'); P.rect(x + 4, top - 6, 8, 1, '#ffffff'); P.rect(x + 5, top - 1, 1, 1, '#8a90a0'); P.rect(x + 10, top - 1, 1, 1, '#8a90a0'); }      // 屋上の水のタンク
      }
      x += w + 1 + (r() * 6 | 0);
    }
    // 高倉（茅ぶきの高床の倉）
    var tx = 296;
    for (k = 0; k < 4; k++) P.rect(tx + k * 9, 150, 2, 22, '#5a3a24');
    P.rect(tx - 4, 142, 36, 9, '#7a5a3a'); P.rect(tx - 4, 142, 36, 1, '#a07a50');
    P.poly([[tx - 13, 145], [tx + 14, 106], [tx + 41, 145]], '#c8a060'); for (k = 0; k < 7; k++) P.line(tx + 14, 108, tx - 10 + k * 8, 145, 1, '#a88040');
    P.rect(tx - 13, 144, 54, 1, '#8a6a30');
    [40, 196, 384, 470, 806, 930].forEach(function (px, n) { palm(P, r, px, 172, 30 + (n % 3) * 8); });
    // 港の水（町の手前）と、岸壁の線
    P.rect(0, 168, 960, 4, '#c8ccd2'); P.rect(0, 168, 960, 1, '#ffffff');
    var gr = c.createLinearGradient(0, 172, 0, R.H); gr.addColorStop(0, '#6ae0d8'); gr.addColorStop(1, '#1a8ab8'); c.fillStyle = gr; c.fillRect(0, 172, 960, R.H - 172);
    for (i = 0; i < 160; i++) { x = r() * 960 | 0; y = 176 + (r() * 90 | 0); P.rect(x, y, 2 + (r() * 6 | 0), 1, r() < 0.5 ? '#c4f6f0' : '#ffffff'); }
    // 大型フェリー（岸壁に横づけ）。マストに、帝国の旗
    var fx = 520, fw = 250;
    P.poly([[fx, 138], [fx + fw, 138], [fx + fw - 16, 180], [fx + 14, 180]], '#f4f6fa');
    P.rect(fx + 4, 138, fw - 8, 2, '#ffffff'); P.rect(fx + 6, 150, fw - 16, 4, '#2a6ad8'); P.rect(fx + 10, 156, fw - 26, 2, '#37b8e6'); P.rect(fx + 12, 172, fw - 30, 3, '#c84a4a');
    for (i = fx + 20; i < fx + fw - 24; i += 9) P.rect(i, 143, 5, 3, '#3a4a68');
    P.rect(fx + 30, 118, fw - 74, 20, '#ffffff'); P.rect(fx + 30, 136, fw - 74, 2, '#d8dce4'); for (i = fx + 34; i < fx + fw - 48; i += 8) P.rect(i, 123, 5, 4, '#3a5a88');
    P.rect(fx + 56, 102, fw - 130, 16, '#f4f6fa'); P.rect(fx + 60, 106, fw - 138, 4, '#2a3a58'); P.rect(fx + 56, 102, fw - 130, 1, '#ffffff');
    P.rect(fx + fw - 92, 84, 20, 18, '#f4f6fa'); P.rect(fx + fw - 92, 89, 20, 4, '#2a6ad8'); P.rect(fx + fw - 92, 84, 20, 2, '#3a3e4c');
    P.rect(fx + 80, 86, 1, 16, '#5a5e6a'); P.rect(fx + 81, 86, 9, 6, '#a00a1e'); P.rect(fx + 84, 88, 3, 2, '#ffd36a');
    P.rect(fx - 34, 152, 36, 3, '#8a90a0'); P.line(fx - 34, 152, fx + 2, 140, 1, '#8a90a0');      // 乗り降りのタラップ
    P.rect(fx + 14, 176, fw - 30, 4, 'rgba(70,200,210,.65)');      // 水ぎわ
    // 漁船（小さな船が 2 そう）
    [[140, '#e04848'], [880, '#2a6ad8']].forEach(function (q) {
      var bx = q[0];
      P.poly([[bx - 2, 172], [bx + 30, 172], [bx + 26, 180], [bx + 2, 180]], '#f4f6fa'); P.rect(bx, 175, 28, 2, q[1]);
      P.rect(bx + 18, 164, 8, 8, '#e8ecf2'); P.rect(bx + 19, 166, 6, 2, '#3a4a68'); P.rect(bx + 6, 158, 1, 14, '#5a5e6a'); P.rect(bx + 7, 158, 4, 3, '#ffd36a');
    });
    // 防波堤と、赤い灯台
    P.rect(388, 166, 120, 6, '#c8ccd2'); P.rect(388, 166, 120, 1, '#ffffff');
    P.rect(436, 122, 8, 44, '#e04848'); for (y = 128; y < 166; y += 12) P.rect(436, y, 8, 4, '#ffffff');
    P.rect(434, 116, 12, 6, '#3a3e4c'); P.rect(437, 117, 6, 3, '#ffe8a0'); P.rect(435, 112, 10, 4, '#e04848');
    return cv;
  }
  function portCrate(P, r, x, h, w, S) {      // 積んだ木箱と、青い魚箱（石の段の代わり）。穴の中なら、底まで積み上げる
    var y = GY - h, deep = !S.ground.some(function (g) { return x + w / 2 >= g[0] && x + w / 2 <= g[1]; }), hh = deep ? R.H - y : h, fish = (x / 10 | 0) % 3 === 1, k;
    var col = fish ? ['#3a8ad8', '#8ac8ff', '#2a5aa8'] : ['#b07a48', '#e0b078', '#7a5030'];
    P.rect(x, y, w, hh, col[0]); P.rect(x, y, w, 2, col[1]); P.rect(x, y, 2, hh, col[1]); P.rect(x + w - 2, y, 2, hh, col[2]);
    for (k = y + 14; k < y + hh; k += 14) P.rect(x, k, w, 2, col[2]);      // 箱の継ぎ目
    if (fish) { for (k = x + 6; k < x + w - 4; k += 8) P.rect(k, y + 4, 4, 6, col[2]); P.rect(x + w / 2 - 7, y + 6, 14, 4, '#ffffff'); }      // 魚箱の取っ手の穴と、白い札
    else { P.line(x + 3, y + 3, x + w - 3, Math.min(y + hh - 3, y + 26), 1, col[2]); P.line(x + w - 3, y + 3, x + 3, Math.min(y + hh - 3, y + 26), 1, col[2]); P.rect(x + w / 2 - 6, y + 10, 12, 5, '#f4e8c8'); }      // 木箱のすじかい
  }
  function portPlat(P, x, y, w) {      // 足場: 魚市場と商店街は、しまの日よけ。ほかは、木の足場
    var z = nazeZone(x), i;
    if (z === 1 || z === 2) {
      var cA = z === 1 ? '#e04848' : '#2a8ad8';
      for (i = 0; i < w; i += 8) P.rect(x + i, y, Math.min(8, w - i), 6, (i >> 3) % 2 ? '#ffffff' : cA);
      P.rect(x, y, w, 1, '#ffffff'); P.rect(x, y + 6, w, 1, 'rgba(0,0,0,.25)');
      for (i = 0; i < w; i += 8) P.rect(x + i + 2, y + 7, 4, 2, (i >> 3) % 2 ? '#e8e8ec' : cA);      // 日よけのすそ
      P.rect(x + 2, y + 9, 1, 8, '#6a7484'); P.rect(x + w - 3, y + 9, 1, 8, '#6a7484');
      return;
    }
    P.rect(x, y, w, 5, '#b07a48'); P.rect(x, y, w, 1, '#e0b078'); P.rect(x, y + 4, w, 1, '#7a5030');
    for (i = x + 10; i < x + w - 2; i += 12) P.rect(i, y + 1, 1, 3, '#8a5a30');
    P.rect(x + 4, y + 5, 2, 9, '#7a5030'); P.rect(x + w - 6, y + 5, 2, 9, '#7a5030'); P.line(x + 5, y + 13, x + w / 2, y + 6, 1, '#8a5a30'); P.line(x + w - 5, y + 13, x + w / 2, y + 6, 1, '#8a5a30');
  }
  function buildPort(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(9505), x, y, i, k;
    // 港の水（地面の下の全体と、穴）
    var gr = c.createLinearGradient(0, NWY, 0, R.H); gr.addColorStop(0, '#46c8d0'); gr.addColorStop(0.45, '#1a8ab8'); gr.addColorStop(1, '#0e4a7a'); c.fillStyle = gr; c.fillRect(0, NWY, S.len, R.H - NWY);
    // 岸壁（上の面は、区間ごとにコンクリート・魚市場の床・商店街のタイル）
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0, z;
      for (x = x0; x < x1; x += 8) { z = nazeZone(x); P.rect(x, GY, Math.min(8, x1 - x), 8, z === 2 ? (((x >> 3) & 1) ? '#ecdcc4' : '#d8c4a8') : z === 1 ? '#c4cad2' : '#d4d8de'); }
      P.rect(x0, GY, w, 1, '#ffffff'); P.rect(x0, GY + 1, w, 1, '#eef2f6');
      for (x = x0; x < x1; x += 32) P.rect(x, GY + 2, 1, 6, '#aab0b8');
      for (x = x0; x < x1; x += 12) { P.rect(x, GY + 8, 6, 2, '#f0c040'); P.rect(x + 6, GY + 8, 6, 2, '#2a2a30'); }      // ふちの黄色と黒のしま
      P.rect(x0, GY + 10, w, R.H - GY - 10, '#a8b0ba'); P.rect(x0, GY + 10, w, 1, '#8a929e');
      for (x = x0 + 24; x < x1 - 10; x += 48) P.rect(x, GY + 11, 1, R.H - GY - 11, '#949ca8');
      for (i = 0; i < w / 30; i++) { x = x0 + (r() * w | 0); P.rect(x, GY + 11, 1, 3 + (r() * 6 | 0), '#b08a6a'); }      // さびの筋
      for (x = x0 + 40; x < x1 - 20; x += 96) { P.disc(x, GY + 13, 4, '#2a2a34'); P.disc(x, GY + 13, 1, '#a8b0ba'); }      // 古タイヤの防舷材
      P.rect(x0, GY, 2, R.H - GY, '#c8ccd4'); P.rect(x1 - 2, GY, 2, R.H - GY, '#7a8290');
    });
    // 水の中に沈んだところ（岸壁の下のほう）に水の色をかぶせ、水面にきらめき
    c.fillStyle = 'rgba(26,130,170,.55)'; c.fillRect(0, NWY, S.len, R.H - NWY);
    P.rect(0, NWY, S.len, 1, '#c8fff8');
    for (i = 0; i < S.len / 5; i++) P.rect(r() * S.len | 0, NWY + 3 + (r() * 56 | 0), 2 + (r() * 6 | 0), 1, r() < 0.5 ? '#bff4f0' : '#7ae0e8');
    function onGround(x) { return S.ground.some(function (g) { return x >= g[0] + 4 && x <= g[1] - 4; }); }
    // 0 フェリーの岸壁: 係船柱とロープ・港の街灯・網をかける台・魚箱の山
    for (x = 70; x < 1230; x += 150) {
      if (!onGround(x) || !onGround(x + 30)) continue;
      P.rect(x - 5, GY - 2, 11, 2, '#3a3448'); P.rect(x - 3, GY - 9, 7, 7, '#4a4658'); P.rect(x - 3, GY - 9, 2, 7, '#6a6678'); P.rect(x - 5, GY - 11, 11, 3, '#5a5668'); P.rect(x - 5, GY - 11, 11, 1, '#8a8698');
      P.ell(x + 22, GY - 2, 7, 2, '#c8a878'); P.ell(x + 22, GY - 3, 5, 2, '#a88858');
    }
    for (x = 140; x < 1100; x += 300) { P.rect(x, GY - 80, 2, 80, '#6a7484'); P.rect(x - 8, GY - 80, 18, 2, '#6a7484'); P.rect(x - 9, GY - 78, 6, 3, '#e8f4ff'); P.rect(x + 5, GY - 78, 6, 3, '#e8f4ff'); }
    [200, 700].forEach(function (nx) {      // 網をかける台（緑の網）
      P.rect(nx, GY - 40, 2, 40, '#7a5030'); P.rect(nx + 50, GY - 40, 2, 40, '#7a5030'); P.rect(nx, GY - 40, 52, 2, '#7a5030');
      for (y = GY - 38; y < GY - 8; y += 3) for (x = nx + 2; x < nx + 50; x += 3) if (((x + y) >> 1) % 2 === 0 && y < GY - 8 - Math.abs(x - nx - 26) * 0.4) P.px(x, y, '#3a9a6a');
    });
    [[300, 3], [560, 2], [1000, 2]].forEach(function (q) { for (k = 0; k < q[1]; k++) { var bx = q[0] + k * 13, col = k % 2 ? '#ff9a3a' : '#3a8ad8'; P.rect(bx, GY - 8, 12, 8, col); P.rect(bx, GY - 8, 12, 1, '#ffffff'); P.rect(bx + 3, GY - 6, 6, 2, 'rgba(0,0,0,.2)'); } });
    // 1 魚市場: しまの日よけの屋根（柱つき）と、魚の台・氷の箱
    var m0 = 1250, m1 = 2370;
    for (x = m0; x < m1; x += 8) P.rect(x, GY - 70, Math.min(8, m1 - x), 8, (x >> 3) % 2 ? '#ffffff' : '#e04848');
    P.rect(m0, GY - 70, m1 - m0, 1, '#ffffff'); P.rect(m0, GY - 62, m1 - m0, 1, 'rgba(0,0,0,.25)');
    for (x = m0; x < m1; x += 8) P.rect(x + 2, GY - 62, 4, 3, (x >> 3) % 2 ? '#e8e8ec' : '#e04848');
    for (x = m0 + 4; x < m1; x += 110) { P.rect(x, GY - 62, 2, 62, '#8a94a4'); P.rect(x, GY - 62, 1, 62, '#c8d0dc'); }
    for (x = m0 + 30; x < m1 - 60; x += 110) {
      if ((x > 1380 && x < 1540) || (x > 1930 && x < 2030)) continue;      // 木箱の前は、あけておく
      P.rect(x, GY - 16, 60, 3, '#c8ccd6'); P.rect(x, GY - 16, 60, 1, '#ffffff'); P.rect(x + 3, GY - 13, 2, 13, '#8a94a4'); P.rect(x + 55, GY - 13, 2, 13, '#8a94a4');
      for (k = 0; k < 3; k++) { var tx = x + 4 + k * 19; P.rect(tx, GY - 22, 16, 6, '#3a8ad8'); P.rect(tx, GY - 22, 16, 1, '#8ac8ff'); P.ell(tx + 8, GY - 22, 5, 1, k === 1 ? '#ff8a6a' : '#d8e4f0'); }      // 青いたるに魚
      P.rect(x + 18, GY - 32, 24, 10, '#f4f0e0'); P.rect(x + 18, GY - 32, 24, 1, '#a00a1e');      // 値札の板（文字なし）
    }
    for (x = m0 + 80; x < m1; x += 220) { P.rect(x, GY - 60, 1, 6, '#3a3e4c'); P.ell(x, GY - 52, 4, 3, '#ffd36a'); P.ell(x, GY - 52, 2, 2, '#fff4c0'); }      // つり下げの灯り
    // 2 商店街のアーケード: 屋根（すけた板とあばら）と柱、シャッターの店、帝国の垂れ幕
    var a0 = 2516, a1 = 3624;
    P.rect(a0, 26, a1 - a0, 5, '#d8dce4'); P.rect(a0, 26, a1 - a0, 1, '#ffffff'); P.rect(a0, 31, a1 - a0, 12, 'rgba(210,236,255,.45)'); P.rect(a0, 43, a1 - a0, 2, '#b8c0cc');
    for (x = a0; x < a1; x += 40) P.rect(x, 31, 1, 12, '#c8d0dc');
    var SH = ['#f2d8c8', '#d8e8f0', '#f0e8c8', '#e0d8f0', '#d8f0e0'];
    for (x = a0 + 4, k = 0; x < a1 - 100; x += 120, k++) {
      P.rect(x, 45, 2, GY - 45, '#9aa4b4'); P.rect(x, 45, 1, GY - 45, '#d8dce4');      // 柱
      var sx = x + 8, sc = SH[k % SH.length];
      P.rect(sx, GY - 64, 104, 64, sc); P.rect(sx, GY - 64, 104, 1, '#ffffff');
      P.rect(sx + 6, GY - 74, 92, 10, ['#e04848', '#2a8ad8', '#3aa860', '#f0a030', '#9a5ad8'][k % 5]); P.rect(sx + 8, GY - 72, 88, 6, 'rgba(255,255,255,.25)');      // 店の看板（文字なし）
      if (k % 3 === 1) { P.rect(sx + 10, GY - 52, 84, 52, '#8a92a0'); for (y = GY - 50; y < GY; y += 4) P.rect(sx + 10, y, 84, 1, '#6a7280'); }      // シャッター
      else { P.rect(sx + 10, GY - 50, 84, 34, '#3a4a68'); P.rect(sx + 10, GY - 50, 84, 2, '#8ab0d8'); for (i = 0; i < 6; i++) P.rect(sx + 14 + i * 13, GY - 30, 9, 8, ['#ff8a9a', '#ffd36a', '#8ae08a', '#8ac8ff'][(i + k) % 4]); P.rect(sx + 10, GY - 16, 84, 16, '#c8ccd6'); }      // 品物の棚
    }
    for (x = a0 + 180; x < a1 - 40; x += 360) { P.rect(x, 45, 18, 30, '#a00a1e'); P.rect(x + 2, 47, 14, 26, '#c21a30'); P.rect(x + 6, 54, 6, 8, '#ffd36a'); P.rect(x + 8, 56, 2, 4, '#a00a1e'); P.rect(x + 2, 75, 14, 2, '#7a0814'); }      // 帝国の垂れ幕
    for (x = a0 + 60; x < a1; x += 120) { P.rect(x, 45, 1, 8, '#3a3e4c'); P.rect(x - 3, 53, 7, 3, '#fff4c0'); }      // 屋根からの灯り
    // 3 ガジュマルの並木とサンゴの石垣・ハイビスカス
    for (x = 3790; x < 5196; x += 10) {      // サンゴの石垣（低い、白っぽい石積み）
      if (!onGround(x)) continue;
      for (y = GY - 22; y < GY; y += 6) P.rect(x + ((y >> 1) % 2) * 3, y, 9, 5, r() < 0.5 ? '#ded8c8' : '#c8c2b0');
    }
    P.rect(3790, GY - 23, 1406, 1, '#f0ece0');
    [3930, 4300, 4700, 5120].forEach(function (gx) {      // ガジュマル（太い幹、垂れる気根、広い葉）
      var tt = GY - 64;
      P.rect(gx - 7, tt, 14, 64 - 20, '#6a5040'); P.rect(gx - 7, tt, 4, 44, '#8a6a50');
      for (k = -3; k <= 3; k++) P.rect(gx + k * 9, tt - 2, 1, 28 + Math.abs(k) * 4, '#7a6050');      // 気根
      for (k = 0; k < 14; k++) { var lx = gx - 46 + (r() * 92 | 0), ly = tt - 26 + (r() * 22 | 0); P.ell(lx, ly, 14 + (r() * 8 | 0), 9, r() < 0.5 ? '#2e7a48' : '#3a9058'); }
      for (k = 0; k < 8; k++) P.ell(gx - 36 + (r() * 72 | 0), tt - 30 + (r() * 10 | 0), 8, 5, '#58b070');
    });
    for (x = 3840; x < 5180; x += 170) {      // ハイビスカス（石垣の上の赤い花）
      if (!onGround(x)) continue;
      P.ell(x, GY - 27, 10, 6, '#3a8a48'); P.ell(x - 3, GY - 29, 5, 3, '#58b070');
      for (k = 0; k < 4; k++) { var fx2 = x - 7 + k * 5, fy = GY - 30 + (k % 2) * 3; P.rect(fx2, fy, 3, 3, '#ff3a5a'); P.px(fx2 + 1, fy + 1, '#ffd36a'); }
    }
    // 案内板（文字は 90_main.js の dayDecals）と、帝国の手配書
    (S.signs || []).forEach(function (q) { P.rect(q[0] + 4, GY - 44, 3, 44, '#6a7484'); P.rect(q[0] + 55, GY - 44, 3, 44, '#6a7484'); P.rect(q[0], GY - 72, 62, 30, '#1e4a5a'); P.rect(q[0] + 2, GY - 70, 58, 26, '#f4f0e0'); P.rect(q[0] + 2, GY - 70, 58, 2, '#3ac8c8'); });
    (S.posters || []).forEach(function (px) {
      P.rect(px + 4, GY - 40, 2, 40, '#6a7484'); P.rect(px + 30, GY - 40, 2, 40, '#6a7484');
      P.rect(px, GY - 66, 36, 30, '#a00a1e'); P.rect(px + 2, GY - 64, 32, 26, '#fff4e0');
      P.ell(px + 11, GY - 50, 5, 6, '#ff8a3a'); P.ell(px + 11, GY - 49, 3, 4, '#f0c8a8'); P.ell(px + 25, GY - 50, 5, 6, '#3a48d8'); P.ell(px + 25, GY - 49, 3, 4, '#f0c8a8');
      P.rect(px + 2, GY - 42, 32, 4, '#a00a1e');
    });
    // ゴール: 道路の案内標識（緑の板。文字は decals）と、町の境の線
    var gl = S.goal, gx = gl[0] + 30;
    P.rect(gx, GY - 110, 4, 110, '#8a94a4'); P.rect(gx + 136, GY - 110, 4, 110, '#8a94a4'); P.rect(gx, GY - 110, 140, 4, '#8a94a4');
    P.rect(gx + 8, GY - 104, 124, 40, '#1e8a4e'); P.rect(gx + 9, GY - 103, 122, 38, '#ffffff'); P.rect(gx + 10, GY - 102, 120, 36, '#1e8a4e');
    for (x = gl[0]; x < gl[0] + gl[2]; x += 8) { P.rect(x, GY + 2, 4, 3, '#ffffff'); P.rect(x + 4, GY + 5, 4, 3, '#ffffff'); }
    S.blocks.forEach(function (b) { portCrate(P, r, b[0], b[2], b[1], S); });
    S.spikes.forEach(function (k2) { daySpikes(P, k2[0], k2[1]); });
    S.plats.forEach(function (q) { portPlat(P, q[0], q[1], q[2]); });
    return cv;
  }
  // ---- 外伝（夜の帝国の城）の遠景・中景・地形。城の形・色は私の解釈 ----
  function spire(P, cx, yb, hw, hh, col) { for (var k = 0; k < hh; k++) { var w = Math.max(1, Math.round(hw * 2 * (1 - k / hh))); P.rect(Math.round(cx - w / 2), yb - k, w, 1, col); } }
  function flag(P, x, y, w, h) {      // 帝国の旗（紅い布に金の紋）
    P.rect(x, y, w, h, '#8a0a1e'); P.rect(x, y, w, 2, '#c8102e'); P.rect(x + 1, y + 2, 1, h - 4, '#b00c26');
    for (var k = 0; k < w; k += 2) P.rect(x + k, y + h, 1, 2 + (k % 4 ? 0 : 2), '#8a0a1e');      // 裾のぎざぎざ
    var cx = x + (w >> 1), cy = y + Math.round(h * 0.42);
    P.rect(cx - 1, cy - 4, 3, 9, '#ffd36a'); P.rect(cx - 3, cy - 1, 7, 3, '#ffd36a'); P.rect(cx, cy - 6, 1, 2, '#fff3b0');
  }
  // 2026-12-03 の要望「外伝ステージはもっとまがまがしく」→ 針のような塔・対になった紅い窓（目）・塔のあいだの鎖・つり下げた鉄のかご・とげを足した（中身は私の解釈）
  function cage(P, x, y, col) {      // 鎖でつった鉄のかご
    for (var k = 0; k < 10; k += 2) P.px(x, y + k, col);
    P.rect(x - 3, y + 10, 7, 1, col); P.rect(x - 3, y + 19, 7, 1, col); P.rect(x - 3, y + 10, 1, 10, col); P.rect(x + 3, y + 10, 1, 10, col); P.rect(x - 1, y + 10, 1, 10, col); P.rect(x + 1, y + 10, 1, 10, col);
    P.px(x, y + 9, col); P.px(x, y + 20, col);
  }
  function thorns(P, r, x0, x1, y, col) { for (var x = x0; x < x1; x += 3 + (r() * 4 | 0)) { var h = 2 + (r() * 5 | 0); P.rect(x, y - h, 1, h, col); if (r() < 0.5) P.px(x + (r() < 0.5 ? -1 : 1), y - h + 1, col); } }
  function buildCastleFar() {
    var cv = R.mk(960, R.H), P = R.painter(cv.getContext('2d')), r = R.rng(4412), x = -10, i, w, h, y0, C = '#120a22', tops = [];
    while (x < 970) {
      w = 22 + (r() * 40 | 0); h = 70 + (r() * 110 | 0); y0 = 206 - h;
      P.rect(x, y0, w, R.H - y0, C);
      for (i = 0; i < w; i += 8) P.rect(x + i, y0 - 5, 4, 5, C);
      if (r() < 0.7) { var sh = 30 + (r() * 46 | 0); spire(P, x + w / 2, y0 - 1, w * 0.3, sh, C); P.rect(Math.round(x + w / 2), y0 - sh - 8, 1, 8, C); P.rect(Math.round(x + w / 2) - 2, y0 - sh - 4, 5, 1, C); }      // 針のような屋根と、てっぺんの十字のとげ
      else thorns(P, r, x, x + w, y0 - 4, C);
      // 対になった紅い窓（こちらを見ている目のよう）
      for (i = 0; i < 3; i++) if (r() < 0.6) { var ex = x + 4 + (r() * Math.max(1, w - 14) | 0), ey = y0 + 12 + (r() * (h - 40) | 0); P.rect(ex, ey, 2, 2, '#d8203a'); P.rect(ex + 5, ey, 2, 2, '#d8203a'); P.px(ex, ey, '#ff6a7a'); P.px(ex + 5, ey, '#ff6a7a'); }
      tops.push([x + w / 2, y0 + 8]);
      x += w + (r() * 30 | 0);
    }
    // 塔と塔のあいだに垂れる鎖と、つり下げたかご
    for (i = 0; i + 1 < tops.length; i += 2) {
      var A = tops[i], B = tops[i + 1], n = Math.max(6, Math.round((B[0] - A[0]) / 3)), k;
      for (k = 0; k <= n; k++) { var u = k / n, cx = A[0] + (B[0] - A[0]) * u, cy = A[1] + (B[1] - A[1]) * u + Math.sin(u * Math.PI) * 16; if (k % 2 === 0) P.px(Math.round(cx), Math.round(cy), '#2a1a3a'); }
      if (r() < 0.7) cage(P, Math.round((A[0] + B[0]) / 2), Math.round((A[1] + B[1]) / 2 + 16), '#0c0616');
    }
    P.rect(0, 200, 960, R.H - 200, '#0e0820');
    return cv;
  }
  function gargoyle(P, x, y, f, col) {      // 塔の上にうずくまる石像（翼・角）。f = 向き
    P.rect(x - 3, y - 6, 6, 6, col); P.rect(x + f * 2, y - 9, 3, 4, col); P.px(x + f * 4, y - 10, col); P.px(x + f * 2, y - 10, col);
    P.rect(x - f * 6, y - 11, 3, 8, col); P.rect(x - f * 8, y - 13, 2, 6, col); P.px(x - f * 9, y - 14, col);
    P.px(x + f * 4, y - 8, '#ff3048');
  }
  function buildCastleMid() {
    var cv = R.mk(960, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(5521), x, i, k, d;
    var WC = '#1c1438', WL = '#2e2456', WD = '#120c26', BK = '#0a0616';
    // 本丸（まん中の高い天守と、とがった屋根）
    P.rect(380, 70, 200, 200, WC); P.rect(380, 70, 2, 200, WL);
    for (i = 0; i < 200; i += 12) P.rect(380 + i, 62, 7, 8, WC);
    spire(P, 410, 62, 16, 64, WD); spire(P, 550, 62, 16, 64, WD); spire(P, 480, 62, 28, 110, WD);
    P.rect(480, -58, 1, 12, BK); P.rect(476, -52, 9, 1, BK);
    thorns(P, r, 380, 580, 62, WD);
    for (i = 0; i < 4; i++) for (k = 1; k < 3; k++) { P.rect(400 + i * 46, 96 + k * 40, 8, 14, BK); if (r() < 0.7) { P.rect(402 + i * 46, 100 + k * 40, 4, 8, '#c8203a'); var dn = 6 + (r() * 10 | 0); for (d = 0; d < dn; d++) P.px(403 + i * 46, 110 + k * 40 + d, '#5a0a1a'); } }      // 紅い窓と、そこから垂れる紅い筋
    // 天守の「目」: 円い大窓（光は drawBackdrop が脈打たせる）
    P.ell(480, 96, 17, 13, BK); P.ell(480, 96, 14, 10, '#3a0612'); P.ell(480, 96, 4, 9, '#12020a');
    for (i = 0; i < 12; i++) { var an = i * Math.PI / 6; P.px(Math.round(480 + Math.cos(an) * 19), Math.round(96 + Math.sin(an) * 15), WL); }
    flag(P, 456, 122, 48, 70);
    for (i = 0; i < 48; i += 3) P.rect(456 + i, 192, 2, 3 + ((i * 7) % 9), '#5a0612');      // ちぎれた裾
    // 城壁と、ところどころの塔
    P.rect(0, 160, 960, 110, WC); P.rect(0, 160, 960, 1, WL);
    for (x = 0; x < 960; x += 14) P.rect(x, 152, 8, 8, WC);
    [60, 260, 700, 900].forEach(function (tx, n) {
      P.rect(tx - 22, 96, 44, 174, WD); for (i = 0; i < 44; i += 9) P.rect(tx - 22 + i, 88, 5, 8, WD);
      spire(P, tx, 88, 24, 52, BK); P.rect(tx, 28, 1, 9, BK);
      P.rect(tx - 7, 118, 4, 5, BK); P.rect(tx + 3, 118, 4, 5, BK); P.rect(tx - 6, 119, 2, 3, '#ff3048'); P.rect(tx + 4, 119, 2, 3, '#ff3048');      // 塔の「両目」
      gargoyle(P, tx + (n % 2 ? -18 : 18), 88, n % 2 ? -1 : 1, BK);
      cage(P, tx + (n % 2 ? 26 : -26), 100, BK); P.rect(tx + (n % 2 ? 20 : -27), 99, 8, 1, BK);
    });
    // 城壁の上の槍と、ちぎれた旗
    for (x = 20; x < 960; x += 46) { if (Math.abs(x - 480) < 110) continue; var ph = 14 + (r() * 12 | 0); P.rect(x, 152 - ph, 1, ph, BK); P.px(x, 151 - ph, '#8a8498'); if (r() < 0.55) { var fw = 6 + (r() * 5 | 0); for (i = 0; i < fw; i++) P.rect(x + 1 + i, 154 - ph, 1, 3 + ((i * 5 + x) % 5), i % 3 ? '#6a0a1a' : '#8a1024'); } }
    [140, 330, 620, 810].forEach(function (fx) { flag(P, fx, 166, 22, 40); for (i = 0; i < 22; i += 2) P.rect(fx + i, 206, 1, 2 + ((i * 3 + fx) % 7), '#5a0612'); });
    // 壁を這ういばら
    for (x = 0; x < 960; x += 70 + (r() * 60 | 0)) { var yv = 268, xv = x, top = 170 + (r() * 40 | 0); while (yv > top) { P.px(xv, yv, BK); if (r() < 0.3) P.px(xv + (r() < 0.5 ? -1 : 1), yv, BK); if (r() < 0.25) xv += r() < 0.5 ? -1 : 1; yv--; } }
    for (x = 24; x < 960; x += 96) { var pu = (x / 96 | 0) % 2; P.rect(x, 186, 2, 6, '#3a2a30'); P.rect(x - 1, 182, 4, 4, pu ? '#b04aff' : '#ff7a3a'); P.rect(x, 180, 2, 2, pu ? '#e8c0ff' : '#ffe08a'); }      // 遠くの松明（1 つおきに紫の火）
    return cv;
  }
  // 空を流れる黒い雲（月の前を横切る）
  function buildCastleCloud() {
    var cv = R.mk(960, 150), c = cv.getContext('2d'), r = R.rng(7731), i;
    for (i = 0; i < 46; i++) {
      var x = r() * 960, y = 8 + r() * 120, w = 60 + r() * 150, h = 5 + r() * 12;
      c.fillStyle = 'rgba(8,2,12,' + (0.25 + r() * 0.3) + ')';
      c.fillRect(Math.round(x), Math.round(y), Math.round(w), Math.round(h)); c.fillRect(Math.round(x - 960), Math.round(y), Math.round(w), Math.round(h));
      c.fillRect(Math.round(x + w * 0.15), Math.round(y - 3), Math.round(w * 0.6), 3); c.fillRect(Math.round(x + w * 0.15 - 960), Math.round(y - 3), Math.round(w * 0.6), 3);
    }
    return cv;
  }
  // 外伝の前半（2026-12-03 の作りこみ「城内の潜入パート」）: 城の中。回廊 → 機兵の工房 → 作戦室。S.inner = それぞれの終わりの x。中身は私の解釈
  //   奥の壁で空をかくし、回廊にはアーチの窓（空と月が見える）。工房には、棚にならんで眠る機兵（「管理」の計画のための量産）。
  //   作戦室には、鹿児島全土の地図（紅い印と線）と、計画書の机。物陰（S.hides）には、垂れ幕・布をかぶせた資材・カーテンを描く
  function dimSprite(src, col) {
    var cv = R.mk(src.width, src.height), q = cv.getContext('2d');
    q.drawImage(src, 0, 0); q.globalCompositeOperation = 'source-atop'; q.fillStyle = col; q.fillRect(0, 0, cv.width, cv.height);
    return cv;
  }
  function sconce(P, c, x, y) {      // 壁の松明
    P.rect(x - 2, y, 6, 2, '#7a6440'); P.rect(x, y + 2, 2, 8, '#5a4a30');
    var gr = c.createRadialGradient(x + 1, y - 4, 1, x + 1, y - 4, 28); gr.addColorStop(0, 'rgba(255,150,60,.40)'); gr.addColorStop(1, 'rgba(255,90,40,0)');
    c.fillStyle = gr; c.fillRect(x - 28, y - 32, 58, 58);
    P.rect(x - 1, y - 6, 4, 6, '#ff7a2a'); P.rect(x, y - 9, 2, 4, '#ffd36a'); P.px(x, y - 10, '#fff3b0');
  }
  function doorway(P, r, x) {      // 部屋の境い目: 天井から下がる石の壁と、上げた落とし格子の歯
    bricks(P, r, x - 13, 0, 26, GY - 96, true); P.rect(x - 13, GY - 96, 26, 2, ST[5]);
    for (var k = -10; k <= 8; k += 6) { P.rect(x + k, GY - 94, 2, 9, '#4a4458'); P.px(x + k, GY - 85, '#8a8498'); P.px(x + k + 1, GY - 85, '#8a8498'); }
    P.rect(x - 15, 0, 2, GY, ST[2]); P.rect(x + 13, 0, 2, GY, ST[2]);
  }
  function wallMap(P, c, mx, my) {      // 鹿児島全土の地図（羊皮紙）。紅い印 = 機兵を置く町。線は、海の向こうの島まで
    var w = 124, h = 92, k;
    P.rect(mx - 3, my - 3, w + 6, h + 6, '#2a1c10'); P.rect(mx, my, w, h, '#b8a67c'); P.rect(mx, my, w, 1, '#d8c89c'); P.rect(mx, my + h - 1, w, 1, '#8a7850');
    c.fillStyle = '#6e6240';
    c.beginPath(); c.moveTo(mx + 14, my + 6); c.lineTo(mx + 108, my + 6); c.lineTo(mx + 106, my + 22); c.lineTo(mx + 96, my + 30); c.lineTo(mx + 100, my + 46); c.lineTo(mx + 92, my + 60);
    c.lineTo(mx + 82, my + 62); c.lineTo(mx + 78, my + 44); c.lineTo(mx + 72, my + 30); c.lineTo(mx + 60, my + 22); c.lineTo(mx + 50, my + 26); c.lineTo(mx + 48, my + 40);
    c.lineTo(mx + 44, my + 56); c.lineTo(mx + 34, my + 60); c.lineTo(mx + 24, my + 48); c.lineTo(mx + 18, my + 30); c.closePath(); c.fill();
    P.disc(mx + 62, my + 33, 3, '#6e6240');      // 桜島
    P.rect(mx + 100, my + 64, 3, 10, '#6e6240'); P.disc(mx + 88, my + 72, 3, '#6e6240');      // 南の島々
    P.ell(mx + 46, my + 82, 9, 3, '#6e6240'); P.rect(mx + 60, my + 78, 4, 2, '#6e6240'); P.rect(mx + 70, my + 76, 3, 2, '#6e6240');
    var M = [[54, 25], [40, 53], [30, 44], [88, 50], [80, 20], [30, 18], [46, 82]];      // 紅い印（町）
    c.strokeStyle = '#a01020'; c.lineWidth = 1;
    for (k = 1; k < M.length; k++) { c.beginPath(); c.moveTo(mx + M[0][0] + 0.5, my + M[0][1] + 0.5); c.lineTo(mx + M[k][0] + 0.5, my + M[k][1] + 0.5); c.stroke(); }
    for (k = 0; k < M.length; k++) { P.rect(mx + M[k][0] - 1, my + M[k][1] - 1, 3, 3, k ? '#c8102e' : '#ff3048'); P.px(mx + M[k][0], my + M[k][1], '#ffd0d6'); }
    P.rect(mx + 6, my + 78, 22, 1, '#5a4a30'); P.rect(mx + 6, my + 82, 16, 1, '#5a4a30'); P.rect(mx + 6, my + 86, 20, 1, '#5a4a30');      // 書きこみ
  }
  function castleInside(P, c, r, S) {
    var I = S.inner, x1 = I[2], a, b, x, i, k;
    // 奥の壁（空をかくす）・天井の梁
    bricks(P, r, 0, 0, x1, GY, false);
    c.fillStyle = 'rgba(8,5,20,.46)'; c.fillRect(0, 0, x1, GY);
    P.rect(0, 0, x1, 9, '#0c0818'); P.rect(0, 9, x1, 1, ST[2]);
    for (x = 0; x < x1; x += 48) P.rect(x, 0, 6, 14, '#0c0818');
    // ---- 回廊: アーチの窓・柱・旗・松明 ----
    c.globalCompositeOperation = 'destination-out';
    for (x = 120; x < I[0] - 60; x += 240) { P.rect(x, 66, 30, 60, '#000'); P.ell(x + 14.5, 66, 15, 17, '#000'); }
    c.globalCompositeOperation = 'source-over';
    for (x = 120; x < I[0] - 60; x += 240) {
      P.rect(x - 2, 62, 2, 66, ST[3]); P.rect(x + 30, 62, 2, 66, ST[3]); P.rect(x - 4, 126, 38, 3, ST[4]); P.rect(x - 4, 129, 38, 1, ST[1]);
      P.rect(x + 14, 50, 2, 76, '#120c26'); P.rect(x, 96, 30, 1, '#120c26');
      flag(P, x + 112, 44, 16, 30);
    }
    for (x = 0; x < I[0] - 30; x += 240) { bricks(P, r, x, 9, 16, GY - 9, true); P.rect(x - 2, 9, 20, 4, ST[4]); P.rect(x - 2, GY - 5, 20, 5, ST[4]); }
    for (x = 70; x < I[0] - 30; x += 240) sconce(P, c, x, GY - 64);
    // ---- 機兵の工房: 鉄板の壁・配管・棚にならぶ機兵・炉 ----
    a = I[0]; b = I[1];
    P.rect(a, 10, b - a, GY - 10, '#120e1c');
    for (x = a; x < b; x += 40) { P.rect(x, 10, 1, GY - 10, '#1e1830'); for (k = 22; k < GY; k += 34) { P.px(x + 3, k, '#3a3450'); P.px(x + 37, k, '#3a3450'); } }
    P.rect(a, 24, b - a, 4, '#2a2438'); P.rect(a, 24, b - a, 1, '#4a4460'); P.rect(a, 36, b - a, 2, '#1e1a2c');
    for (x = a + 26; x < b; x += 96) { var cl = 12 + (r() * 26 | 0); P.rect(x, 28, 1, cl, '#0a0812'); P.rect(x - 1, 28 + cl, 3, 3, '#3a3450'); }
    var rb = R.SPR && R.SPR.robot && R.SPR.robot.walk && R.SPR.robot.walk.frames[0], dim = rb ? dimSprite(rb, 'rgba(8,5,18,.78)') : null;
    var fx0 = a + 500;      // 炉のある所は、棚を空ける
    for (x = a + 70; x < b - 50; x += 46) {
      if (x > fx0 - 50 && x < fx0 + 96) continue;
      P.rect(x - 23, GY - 86, 2, 86, '#221c30'); P.rect(x - 23, GY - 86, 46, 3, '#2a2438'); P.rect(x - 23, GY - 83, 46, 1, '#0a0812');
      if (dim) { if (r() < 0.92) c.drawImage(dim, x - 44, GY - 86 - 76); if (r() < 0.88) c.drawImage(dim, x - 44, GY - 3 - 76); }
      P.px(x - 21, GY - 92, r() < 0.5 ? '#3ae070' : '#e0a030'); P.px(x - 21, GY - 10, '#3ae070');
    }
    P.rect(fx0 - 26, GY - 96, 100, 96, '#0c0a14'); P.rect(fx0 - 26, GY - 96, 100, 2, '#3a3450'); P.rect(fx0 + 30, 28, 12, GY - 124, '#0c0a14');      // 炉と煙突
    var fg2 = c.createRadialGradient(fx0 + 24, GY - 34, 2, fx0 + 24, GY - 34, 70); fg2.addColorStop(0, 'rgba(255,120,40,.55)'); fg2.addColorStop(1, 'rgba(255,60,20,0)');
    c.fillStyle = fg2; c.fillRect(fx0 - 50, GY - 104, 150, 104);
    P.rect(fx0 + 2, GY - 52, 44, 34, '#3a0c06'); P.rect(fx0 + 6, GY - 48, 36, 26, '#c8401a'); P.rect(fx0 + 12, GY - 42, 24, 16, '#ff9a3a'); P.rect(fx0 + 18, GY - 38, 12, 8, '#ffe08a');
    for (k = 0; k < 4; k++) P.rect(fx0 + 4 + k * 11, GY - 52, 2, 34, '#1a0a08');
    for (x = a + 110; x < b - 30; x += 300) sconce(P, c, x, GY - 108);
    // ---- 作戦室: 板張りの壁・本棚・地図・机・旗 ----
    a = I[1]; b = I[2];
    P.rect(a, 10, b - a, GY - 10, '#181222'); P.rect(a, GY - 44, b - a, 44, '#1e141c'); P.rect(a, GY - 45, b - a, 1, '#4a3828');
    for (x = a; x < b; x += 22) P.rect(x, GY - 44, 1, 44, '#120c14');
    for (x = a + 60; x < b - 360; x += 150) {      // 本棚
      P.rect(x, GY - 112, 58, 112, '#22160e'); P.rect(x + 2, GY - 110, 54, 108, '#0e0a08');
      for (k = 0; k < 4; k++) { P.rect(x + 2, GY - 86 + k * 26, 54, 2, '#3a2818'); for (i = 0; i < 12; i++) if (r() < 0.82) P.rect(x + 4 + i * 4.3, GY - 104 + k * 26 + (r() * 3 | 0), 3, 18 - (r() * 3 | 0), ['#5a1a22', '#2a3a5a', '#4a4020', '#3a2a4a', '#6a5a3a'][r() * 5 | 0]); }
    }
    var mx = b - 324; wallMap(P, c, mx, 50);
    flag(P, mx - 34, 50, 18, 44); flag(P, mx + 140, 50, 18, 44);
    var dx = b - 190;      // 計画書の机（会話 gaiden_plan のあたり）
    P.rect(dx, GY - 26, 78, 4, '#4a3020'); P.rect(dx, GY - 22, 78, 1, '#2a1a10'); P.rect(dx + 4, GY - 22, 4, 22, '#2a1a10'); P.rect(dx + 70, GY - 22, 4, 22, '#2a1a10');
    P.rect(dx + 10, GY - 29, 22, 3, '#d8c89c'); P.rect(dx + 14, GY - 30, 22, 2, '#e8dcb4'); P.rect(dx + 42, GY - 28, 16, 2, '#c8b88c'); P.rect(dx + 44, GY - 28, 3, 1, '#c8102e');
    P.rect(dx + 64, GY - 36, 2, 10, '#c8b060'); P.rect(dx + 63, GY - 39, 4, 3, '#ffd36a'); P.px(dx + 64, GY - 41, '#fff3b0');      // ろうそく
    var dg = c.createRadialGradient(dx + 65, GY - 38, 1, dx + 65, GY - 38, 34); dg.addColorStop(0, 'rgba(255,210,120,.34)'); dg.addColorStop(1, 'rgba(255,160,60,0)');
    c.fillStyle = dg; c.fillRect(dx + 30, GY - 74, 70, 70);
    c.globalCompositeOperation = 'destination-out'; P.disc(b - 70, 62, 20, '#000'); c.globalCompositeOperation = 'source-over';      // 丸い窓（月あかり）
    for (k = 0; k < 4; k++) { c.fillStyle = ST[3]; c.fillRect(b - 71, 42, 2, 41); c.fillRect(b - 90, 61, 41, 2); }
    for (x = a + 30; x < b - 20; x += 260) sconce(P, c, x, GY - 122);
    // ---- 部屋の境い目と、城壁への出口 ----
    doorway(P, r, I[0]); doorway(P, r, I[1]);
    bricks(P, r, x1 - 12, 0, 12, GY - 100, true); P.rect(x1 - 12, GY - 100, 12, 2, ST[5]); P.rect(x1 - 1, 0, 1, GY - 100, ST[5]);
    // ---- 物陰（しゃがむと姿が消える所）----
    (S.hides || []).forEach(function (h) {
      var hx = h[0], hw = h[1] - h[0];
      if (hx < I[0]) {      // 回廊: 壁の垂れ幕
        P.rect(hx - 2, GY - 78, hw + 4, 3, '#5a4a30'); P.rect(hx, GY - 75, hw, 73, '#3a0a14');
        for (k = 4; k < hw; k += 9) P.rect(hx + k, GY - 75, 2, 73, '#2a060e');
        for (k = 0; k < hw; k += 4) P.rect(hx + k, GY - 2, 2, 2, '#c8a040'); P.rect(hx, GY - 75, hw, 2, '#c8a040');
      } else if (hx < I[1]) {      // 工房: 布をかぶせた資材
        P.rect(hx, GY - 26, hw, 26, '#2a2a22'); P.ell(hx + hw / 2, GY - 26, hw / 2, 7, '#34342a'); P.rect(hx, GY - 26, hw, 1, '#4a4a3a');
        for (k = 6; k < hw; k += 11) P.rect(hx + k, GY - 22, 1, 20, '#1e1e18');
      } else {      // 作戦室: 厚いカーテン
        P.rect(hx - 2, GY - 96, hw + 4, 3, '#c8a040'); P.rect(hx, GY - 93, hw, 93, '#2a1440');
        for (k = 3; k < hw; k += 8) P.rect(hx + k, GY - 93, 3, 93, '#1c0c2e');
      }
    });
  }
  function buildCastle(S, BG) {
    var cv = R.mk(S.len, R.H), c = cv.getContext('2d'), P = R.painter(c), r = R.rng(8817), x, i;
    S.ground.forEach(function (g) {
      var x0 = g[0], x1 = g[1], w = x1 - x0;
      // 後ろの胸壁（凹凸のある石の壁）
      bricks(P, r, x0, GY - 30, w, 30, false);
      for (x = x0; x < x1 - 8; x += 20) { bricks(P, r, x, GY - 40, 12, 10, false); P.rect(x, GY - 40, 12, 1, ST[4]); }
      P.rect(x0, GY - 30, w, 1, ST[3]);
      // 旗と松明
      for (x = x0 + 90; x < x1 - 40; x += 360) flag(P, x, GY - 38, 16, 28);
      for (x = x0 + 40; x < x1 - 20; x += 180) {
        P.rect(x, GY - 22, 2, 10, '#5a4a30'); P.rect(x - 2, GY - 24, 6, 2, '#7a6440');
        var gr = c.createRadialGradient(x + 1, GY - 28, 1, x + 1, GY - 28, 26); gr.addColorStop(0, 'rgba(255,150,60,.42)'); gr.addColorStop(1, 'rgba(255,90,40,0)');
        c.fillStyle = gr; c.fillRect(x - 26, GY - 54, 54, 54);
        P.rect(x - 1, GY - 30, 4, 6, '#ff7a2a'); P.rect(x, GY - 33, 2, 4, '#ffd36a'); P.px(x, GY - 34, '#fff3b0');
      }
      // 城壁の通路（足場）と、その下の壁
      bricks(P, r, x0, GY, w, R.H - GY, true);
      P.rect(x0, GY, w, 1, '#e8d8ff'); P.rect(x0, GY + 1, w, 1, '#a88ad8'); P.rect(x0, GY + 2, w, 1, ST[4]);
      for (x = x0; x < x1; x += 5) if (r() < 0.25) P.rect(x, GY, 2 + (r() * 4 | 0), 1, '#c8a8ff');
      for (x = x0 + 30; x < x1 - 20; x += 120) { P.rect(x, GY + 20, 8, 12, '#120c26'); P.rect(x + 2, GY + 22, 4, 8, '#3a0a1a'); var dn = 5 + (r() * 14 | 0); for (i = 0; i < dn; i++) P.px(x + 3 + (i % 2), GY + 32 + i, '#5a0a1a'); }      // 矢狭間と、そこから垂れる紅い筋
      // 2026-12-03「もっとまがまがしく」: 紫の呪いの火・胸壁から垂れる鎖・石像・鉄のかご・ひびからもれる紅い光（中身は私の解釈）
      for (x = x0 + 130; x < x1 - 30; x += 360) {
        P.rect(x - 3, GY - 12, 8, 3, '#2a2030'); P.rect(x - 1, GY - 9, 4, 9, '#1a1420');
        var pg = c.createRadialGradient(x + 1, GY - 20, 1, x + 1, GY - 20, 30); pg.addColorStop(0, 'rgba(190,80,255,.4)'); pg.addColorStop(1, 'rgba(120,20,200,0)');
        c.fillStyle = pg; c.fillRect(x - 30, GY - 50, 62, 60);
        P.rect(x - 2, GY - 19, 6, 7, '#8a2ae8'); P.rect(x - 1, GY - 23, 4, 5, '#c070ff'); P.rect(x, GY - 26, 2, 4, '#f0d0ff');
      }
      for (x = x0 + 70; x < x1 - 20; x += 150 + (r() * 80 | 0)) { var ch = 10 + (r() * 16 | 0); for (i = 0; i < ch; i += 2) P.px(x, GY - 30 + i, '#6a6478'); P.rect(x - 1, GY - 30 + ch, 3, 2, '#4a4458'); }
      for (x = x0 + 250; x < x1 - 60; x += 620) gargoyle(P, x, GY - 40, (x / 620 | 0) % 2 ? 1 : -1, '#0e0a1a');
      for (x = x0 + 470; x < x1 - 60; x += 760) { P.rect(x - 8, GY - 62, 1, 22, '#1a1420'); P.rect(x - 8, GY - 62, 9, 1, '#1a1420'); cage(P, x, GY - 61, '#0e0a1a'); }
      for (x = x0 + 20; x < x1 - 20; x += 60 + (r() * 90 | 0)) { var cy2 = GY + 8 + (r() * 30 | 0), cx2 = x, cn = 9 + (r() * 9 | 0); for (i = 0; i < cn; i++) { P.px(cx2, cy2 + i, i % 3 ? '#8a0a1e' : '#ff3048'); if (r() < 0.4) cx2 += r() < 0.5 ? -1 : 1; } }
      moss(P, r, x0, x1, GY + 3);
    });
    if (S.inner) castleInside(P, c, r, S);      // 前半: 城の中（回廊・機兵の工房・作戦室）
    terrain(P, r, S);
    S.plats.forEach(function (q) { platform(P, q[0], q[1], q[2], false); });
    // 城門（ボスの先）: 大きなアーチと、上げかけの落とし格子
    if (S.gateX) {
      var gx = S.gateX;
      bricks(P, r, gx - 40, 18, 130, GY - 18, false);
      P.rect(gx - 40, 18, 130, 1, ST[4]);
      for (i = 0; i < 130; i += 14) bricks(P, r, gx - 40 + i, 8, 9, 10, false);
      P.rect(gx - 8, 70, 66, GY - 70, '#0a0618'); P.ell(gx + 25, 70, 33, 22, '#0a0618');
      for (i = 0; i < 6; i++) P.rect(gx - 4 + i * 11, 52, 3, 64, '#4a4458');
      for (i = 0; i < 4; i++) P.rect(gx - 8, 62 + i * 16, 66, 2, '#4a4458');
      for (i = 0; i < 6; i++) P.rect(gx - 4 + i * 11, 114, 3, 4, '#8a8498');
      flag(P, gx - 34, 30, 20, 40); flag(P, gx + 64, 30, 20, 40);
    }
    return cv;
  }
  R.drawDay = function (g, S, camX, t) {      // 昼の遠景（drawBackdrop から）
    var BG = R.BG, x;
    var mid = S.id === 'kiire' ? BG.kiireMid : S.id === 'hirakawa' ? BG.zooMid : S.id === 'naze' ? BG.nazeMid : BG.dayMid, far = S.id === 'naze' ? BG.nazeFar : BG.dayFar;      // 名瀬は、桜島の代わりに奄美の山なみ
    g.drawImage(S.dusk ? BG.duskSky : BG.daySky, 0, 0);
    x = -Math.round(camX * 0.02 + t * 0.05) % 960; g.drawImage(BG.dayCloud, x, 0); g.drawImage(BG.dayCloud, x + 960, 0);
    x = -Math.round(camX * 0.04) % 960; g.drawImage(far, x - 60, 0); g.drawImage(far, x + 900, 0);
    if (S.volcano && R.Sakurajima) R.Sakurajima.drawFar(g, x + 300, t);      // 桜島の噴火（噴煙・火口の光・溶岩。56_zoo_volcano.js）。火口は遠景の絵の 360, 74
    x = -Math.round(camX * 0.25) % 960; g.drawImage(mid, x, 0); g.drawImage(mid, x + 960, 0);
  };

  R.buildStages = function () {
    var BG = R.BG = window.REBELL_BG_SCHOOL.build();
    BG.viaduct = buildViaduct(); BG.lattice = buildLattice();
    BG.daySky = buildDaySky(); BG.dayCloud = buildDayClouds(); BG.dayFar = buildDayFar(); BG.dayMid = buildDayMid();
    BG.duskSky = buildDuskSky(); BG.zooMid = buildZooMid(); BG.kiireMid = buildKiireMid(); BG.nazeFar = buildNazeFar(); BG.nazeMid = buildNazeMid();
    BG.castleFar = buildCastleFar(); BG.castleMid = buildCastleMid(); BG.castleCloud = buildCastleCloud();      // 外伝の夜の城
    BG.cloudFar = buildClouds(6101, ['#231d55', '#3a2f7a', '#6a4a9a'], 0.8); BG.cloudNear = buildClouds(6202, ['#2a2062', '#4a3a8c', '#c86aa8'], 1.25);
    R.STAGES.forEach(function (S) {
      S.layer = S.id === 'escape' ? buildCastle(S, BG) : S.id === 'kiire' ? buildKiire(S, BG) : S.shooter ? R.mk(4, 4) : S.id === 'city' ? buildCity(S, BG) : S.id === 'hirakawa' ? buildZoo(S, BG) : S.id === 'naze' ? buildPort(S, BG) : S.day ? buildTown(S, BG) : S.vertical ? buildTower(S) : S.sky ? R.mk(4, 4) : buildSchool(S, BG);      // 空のステージの足場と乗り物は、55_render.js が毎フレーム描く。シューティングのステージ（shooter）は、地形の絵を作らない
      S.solids = S.ground.map(function (g) { return { x: g[0], y: GY, w: g[1] - g[0], h: 120 }; });
      S.blockRects = (S.blocks || []).map(function (b) { return { x: b[0], y: GY - b[2], w: b[1], h: b[2] + 60 }; });      // 石の段も、ぶつかる地形に入れる
      S.solids = S.solids.concat(S.blockRects);
      S.solids = S.solids.concat((S.walls || []).map(function (w) { return { x: w[0], y: w[1], w: w[2], h: w[3] }; }));      // 宙に浮いた壁（下から頭をぶつける）
      S.platRects = S.plats.map(function (p) { return { x: p[0], y: p[1], w: p[2] }; });
    });
  };

  // 学園ステージの校舎の位置（カメラ位置から決まる）
  R.schoolX = function (camX) { return Math.round(150 - camX * 0.22); };

  // ---- 外伝の空（2026-12-03「もっとまがまがしく」。t とカメラだけで決まる。中身は私の解釈） ----
  function h1(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function castleSky(g, camX, t) {
    var BG = R.BG, x, i, k;
    // 月の前を流れる黒い雲（2 層）
    x = -Math.round(camX * 0.03 + t * 0.12) % 960; g.drawImage(BG.castleCloud, x, 0); g.drawImage(BG.castleCloud, x + 960, 0);
    x = -Math.round(camX * 0.05 + t * 0.22 + 400) % 960; g.globalAlpha = 0.7; g.drawImage(BG.castleCloud, x, 34); g.drawImage(BG.castleCloud, x + 960, 34); g.globalAlpha = 1;
    // 稲妻: 8〜12 秒に 1 回。2 度またたく
    var per = 560, n = Math.floor(t / per), u = t - n * per - Math.floor(h1(n * 3 + 1) * 300);
    if (u >= 0 && u < 26) {
      var a = u < 4 ? 0.5 : u < 8 ? 0.08 : u < 12 ? 0.36 : Math.max(0, 0.2 - (u - 12) * 0.015);
      g.fillStyle = 'rgba(210,170,255,' + a + ')'; g.fillRect(0, 0, R.W, R.H);
      if (u < 12 && (u < 4 || u >= 8)) {
        var bx = 60 + h1(n * 7 + 2) * 360, by = 0;
        g.strokeStyle = '#f4e8ff'; g.lineWidth = 1; g.beginPath(); g.moveTo(Math.round(bx), 0);
        for (i = 1; i <= 9; i++) { bx += (h1(n * 13 + i) - 0.5) * 26; by += 10 + h1(n * 17 + i) * 8; g.lineTo(Math.round(bx), Math.round(by)); if (i === 5) { g.moveTo(Math.round(bx), Math.round(by)); k = bx; } }
        g.stroke();
        g.strokeStyle = 'rgba(200,150,255,.7)'; g.beginPath(); g.moveTo(Math.round(k), 56); g.lineTo(Math.round(k - 14), 74); g.lineTo(Math.round(k - 10), 92); g.stroke();
      }
    }
    // カラスの群れ（ときどき、空を左へ横切る）
    var cper = 900, cn = Math.floor(t / cper), cu = (t - cn * cper) / 520;
    if (cu < 1) {
      g.fillStyle = '#06020a';
      for (i = 0; i < 7; i++) {
        var cx = R.W + 30 - cu * (R.W + 160) + h1(cn * 5 + i) * 90, cy = 30 + h1(cn * 11 + i * 3) * 70 + Math.sin(t * 0.05 + i) * 4, fl = ((t + i * 5) >> 3) % 2;
        cx = Math.round(cx); cy = Math.round(cy);
        g.fillRect(cx, cy, 3, 1); g.fillRect(cx - 3, cy + (fl ? -1 : 1), 3, 1); g.fillRect(cx + 3, cy + (fl ? -1 : 1), 3, 1); if (fl) { g.fillRect(cx - 4, cy - 2, 1, 1); g.fillRect(cx + 6, cy - 2, 1, 1); }
      }
    }
  }
  function castleEye(g, x, t) {
    var ph = (t % 110) / 110, beat = Math.exp(-Math.pow((ph - 0.08) / 0.05, 2)) + 0.7 * Math.exp(-Math.pow((ph - 0.27) / 0.05, 2)), cx = x + 480, cy = 96;
    if (cx < -40 || cx > R.W + 40) return;
    g.save(); g.globalCompositeOperation = 'lighter';
    var gr = g.createRadialGradient(cx, cy, 2, cx, cy, 30 + beat * 8); gr.addColorStop(0, 'rgba(255,40,60,' + (0.4 + 0.3 * beat) + ')'); gr.addColorStop(1, 'rgba(255,0,40,0)');
    g.fillStyle = gr; g.fillRect(cx - 40, cy - 40, 80, 80);
    g.restore();
    g.fillStyle = beat > 0.4 ? '#ff8a9a' : '#e02040'; g.fillRect(cx - 1, cy - 7, 2, 14);      // 縦に細い瞳
  }
  // 遠景を描く
  R.drawBackdrop = function (g, S, camX, t, rage, oy) {
    var BG = R.BG, x, y, CY = R.Cyber;
    if (S.day) { R.drawDay(g, S, camX, t); return; }      // 昼のステージ（月・サーチライト・エアカーは出さない）
    g.drawImage(BG.sky, 0, 0);
    if (R.Moon) R.Moon.draw(g, S, camX, t, oy || 0);      // 紅い月: 最終ステージへ向かうほど大きく、不気味に（15_moon.js）
    if (S.id === 'escape') {      // 外伝: 夜の帝国の城（遠くの塔 → 本丸と城壁）。ネオンの街の飛行船は出さない
      castleSky(g, camX, t);      // 黒い雲・稲妻・カラス
      x = -Math.round(camX * 0.06) % 960; g.drawImage(BG.castleFar, x, 0); g.drawImage(BG.castleFar, x + 960, 0);
      x = -Math.round(camX * 0.26) % 960; g.drawImage(BG.castleMid, x, 0); g.drawImage(BG.castleMid, x + 960, 0);
      castleEye(g, x, t); castleEye(g, x + 960, t);      // 天守の「目」が、月の鼓動に合わせて光る
      var fgr = g.createLinearGradient(0, 150, 0, R.H); fgr.addColorStop(0, 'rgba(60,0,24,0)'); fgr.addColorStop(1, 'rgba(90,0,30,.34)'); g.fillStyle = fgr; g.fillRect(0, 150, R.W, R.H - 150);      // 城の足もとにたまる、紅い霧
      if (rage) { g.fillStyle = 'rgba(255,30,70,.1)'; g.fillRect(0, 0, R.W, R.H); }
      return;
    }
    if (CY) CY.sky(g, S, camX, t, oy || 0);      // サーチライト・広告飛行船（14_cyber.js）
    if (S.vertical) {      // 鉄塔: 登るほど、街の灯りが下へ沈んでいく。奥の塔の骨組みは、ゆっくり流れる
      oy = oy || 0;
      g.drawImage(BG.far, -240, Math.round(Math.min(150, oy * 0.1)));
      if (CY) CY.mid(g, S, camX, t, oy);      // 空を走るエアカー
      y = Math.round(oy * 0.4) % 384;
      g.globalAlpha = 0.9; g.drawImage(BG.lattice, 0, y - 384); g.drawImage(BG.lattice, 0, y); g.globalAlpha = 1;
      if (rage) { g.fillStyle = 'rgba(255,30,70,.1)'; g.fillRect(0, 0, R.W, R.H); }
      return;
    }
    if (S.sky) {      // 空のステージ: 上へ進むほど、下の街の灯りと雲海が沈んでいく。雲は 2 層で、手前ほど速く流れる
      oy = oy || 0;
      x = -Math.round(camX * 0.05) % 960; y = 40 + Math.round(oy * 0.22);
      g.drawImage(BG.far, x, y); g.drawImage(BG.far, x + 960, y);
      if (CY) CY.mid(g, S, camX, t, oy);      // 空を走るエアカー
      [[BG.cloudFar, 0.12, 0.3, 120, 0.06], [BG.cloudNear, 0.3, 0.55, 190, 0.18]].forEach(function (L) {
        var cx = -Math.round(camX * L[1] + t * L[4]) % 960, cy = L[3] + Math.round(oy * L[2]);
        for (var k = 0; k < 3; k++) {      // 同じ帯を、上に 330 ずつずらして重ねる（上へ進むと、次の雲の層をくぐる）
          var yy = cy - k * 330; if (yy > R.H || yy < -150) continue;
          g.drawImage(L[0], cx, yy); g.drawImage(L[0], cx + 960, yy);
        }
      });
      // 風の筋（右から左へ、速く流れる）
      g.fillStyle = 'rgba(220,210,255,.22)';
      for (var i = 0; i < 9; i++) { var wx = ((i * 173 - t * (3 + i % 3)) % 560 + 560) % 560 - 40, wy = (i * 61 + 23) % 250 + 8; g.fillRect(wx, wy, 14 + (i % 4) * 8, 1); }
      if (rage) { g.fillStyle = 'rgba(255,30,70,.1)'; g.fillRect(0, 0, R.W, R.H); }
      return;
    }
    if (S.id === 'school') g.drawImage(BG.volcano, Math.round(250 - camX * 0.03), 28);
    x = -Math.round(camX * 0.1) % 960; g.drawImage(BG.far, x, 0); g.drawImage(BG.far, x + 960, 0);
    if (S.id === 'city') {
      x = -Math.round(camX * 0.32) % 960; g.drawImage(BG.viaduct, x, 0); g.drawImage(BG.viaduct, x + 960, 0);
    } else {
      g.drawImage(BG.school, R.schoolX(camX), 19);      // 校舎は少し沈めて、屋根の上に巨大な紅い月をのぞかせる（15_moon.js）
    }
    if (CY) CY.mid(g, S, camX, t, oy || 0);      // 空を走るエアカー（水道橋・校舎の手前を横切る）
    if (rage) { g.fillStyle = 'rgba(255,30,70,' + (0.10 + 0.05 * Math.sin(t * 0.08)) + ')'; g.fillRect(0, 0, R.W, R.H); }
  };
})();
