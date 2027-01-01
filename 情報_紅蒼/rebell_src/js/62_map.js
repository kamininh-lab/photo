// 全体マップ（ステージを選ぶ画面）。章ごとに 1 枚。下絵の上に、地名・道のりのマス・ステージのマス・紅と蒼を描く。
//   第1章 KAGOSHIMA CITY     … サイバーパンクの鹿児島市（下絵は 09_map_art.js。make_world_map.py が描く）。ステージは第1話〜第4話
//   第3章 AMAMI OSHIMA       … 奄美大島（下絵は 09_map3_art.js。make_world_map3.py が描く）。全 5 話（第1話 名瀬・第2話 大浜海岸・第3話 金作原・第4話 住用のマングローブ・第5話 古仁屋）で、ぜんぶ遊べる。古仁屋のあとに「第3章 完」の画面（2026-12-05）
//   第2章 IBUSUKI・TANIYAMA  … 指宿・谷山方面（下絵は 09_map2_art.js。make_world_map2.py が描く）。全 6 話（第1話 谷山・第2話 平川動物公園・第3話 喜入・第4話 指宿・第5話 開聞岳・第6話 池田湖）で、ぜんぶ遊べる。第6話のあとに外伝「黒き騎士の離反」が自動で始まり、そのあと第3章へ（2026-12-03）
//   第4章 YORON ISLAND      … 与論島（下絵は 09_map4_art.js。make_world_map4.py が描く）。マスは 5 つ（与論港・茶花・与論城跡・赤崎鍾乳洞・百合ヶ浜）。ステージはまだ無く、どのマスも「準備中」の下見（2026-12-05）。「第3章 完」のあと、ここへ進む
//   第5章 OSUMI PENINSULA   … 大隅半島（下絵は 09_map5_art.js。make_world_map5.py が描く）。マスは 6 つ（佐多岬・雄川の滝・垂水・鹿屋・内之浦・志布志）。2026-12-13 は、どのマスも「準備中」の下見。2026-12-16 に第1話（佐多岬、87_sata.js）ができ、順番に開く方式に。第4章の外伝のマスの先から、ここへ進む
//   第6章 KAGOSHIMA CITY     … 第1章の地図の、過去編（下絵は 09_map6_art.js。make_world_map6.py が描く。動く物と時の巻きもどしは 62_map6.js）。マスは 4 つ（玉龍学園・空・城山・甲突川 = 第1章の道を逆に）。
//                              第1話（玉龍学園）から順番に開く。第5章の外伝「月の裏側」をクリアすると、第5章の外伝のマスの先から、ここへ来る（2026-12-25）
// 画面は 1920x1080 の仮想座標（HUD と同じ。下絵の 1 ドット = 2）。
//   ← → （↑ ↓ でも）… となりのステージのマスへ、道のりに沿って走る（行けるのは、クリアしたステージと、その次まで）
//   決定            … いまいるマスのステージを始める（ステージの前の会話から）
// 流れ: はじめから → 第1章のマップ（道の入口から第1話のマスへ走ってくる）→ 決定でステージ → クリア → マップ（次のマスへの道が開き、自動で走っていく）
//       最後のステージをクリアしたときだけ、マップをはさまずエンディングへ（90_main.js）。クリアしたステージは、選び直して何度でも遊べる
//       エンディングで決定 → 第2章のプロローグ → 第2章のマップ（第1章と同じく、クリアした次のマスまで開く。2026-12-02 から。Esc でタイトルへ）
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, U = R.UI, T = U.T, panel = U.panel, PI = Math.PI, clamp = R.clamp;
  var PINK = '#ff4fb0', CYAN = '#37e6ff', GOLD = '#ffd36a';
  var RANKS = 'DCBAS', SPEED = 4.6, STEP = 21, SIDEC = '#ff9a4a';      // SIDEC = 枝道（寄り道）のマスと道の色（朱）

  // ---- 章ごとの中身 ----
  //   PATH  = 道のり（下絵の座標）、NODE = ステージのマス（PATH の何番目か）
  //   INFO  = マスの横に出す短い名前（dx, dy = マスからのずれ）と、下の説明（下見の章は title / sub も。desc は 1 行ずつ）
  //   PLACES = 地名（仮想座標。下絵には文字を描かず、ここで重ねる）: [文字, x, y, 大きさ, 色, ローマ字]
  //   box = 題の枠 [x, y, 幅]、hint = 操作の案内 [x, y, そろえ]、info = 下の説明の枠 [x, y, 幅, 高さ]、grad = 道のりの色の向き、newAt = 「新しい道が開いた！」の位置
  var CH = [
    {
      no: '第1章', name: 'KAGOSHIMA CITY', art: 'REBELL_MAP',
      // 水道橋の上（左下の台地 → 甲突川を越えて城山のふもと）→ 城山の鉄塔の足もと → てっぺん → 航路 → 学園の真上の飛空艇 → 学園。
      //   make_world_map.py の絵（AQ・TX/TY/TT・ROUTE・DOME）と合わせてある
      PATH: [[6, 532], [64, 478], [122, 424], [210, 343], [297, 262], [297, 100], [340, 70], [395, 48], [446, 38], [480, 46], [480, 126]],
      NODE: [2, 4, 5, 10], stages: [0, 1, 2, 3],      // stages = マスごとの R.STAGES の番号
      INFO: [
        { name: '水道橋', dx: 0, dy: 74, desc: '雨の降るネオンの廃都。機械兵のうろつく水道橋を渡り、門番を倒せ。' },
        { name: '鉄塔', dx: 0, dy: 76, desc: '学園への橋は、結界の中。雲の上まで続く鉄塔を、てっぺんまで登れ。' },
        { name: '空中回廊', dx: 150, dy: 16, desc: '止まらない飛空艇の航路。乗り継いで、結界の上を越えろ。' },
        { name: '玉龍学園', dx: 0, dy: 80, desc: '紅い月の下、桜の並木の奥で《龍》が待つ。姫を取り戻せ。' }
      ],
      PLACES: [
        ['桜島', 1650, 690, 40, '#ffc2d0', 'SAKURAJIMA'],
        ['錦江湾', 1380, 640, 32, '#9fe9ff', 'KINKO BAY'],
        ['城山', 716, 436, 24, '#b6f5d8'],
        ['天文館', 822, 716, 24, '#ffd0ee'],
        ['甲突川', 344, 300, 22, '#9fe9ff'],
        ['鹿児島中央駅', 470, 920, 22, '#d8d0ff'],
        ['鹿児島駅', 1000, 420, 22, '#d8d0ff']
      ],
      // 外伝のマスは置かない（2026-12-07「第1章は外伝がないので、マスは削除してかまわない」）。
      //   第2章から第1章へは行き来できない（同日「帝国から追われているため」。updateMap の ← は第3章から先だけ）
      box: [36, 30, 560], hint: [64, 190, 'left'], info: [620, 884, 1260, 172], grad: [20, 1060, 960, 100], newAt: [960, 580]
    },
    {
      // 第2章（2026-11-28 の要望）: 指宿・谷山方面。マスは 谷山 → 平川動物公園 → 喜入 → 指宿 → 開聞岳（ユーザーが選んだ 5 つ）。
//   free = どのマスへも行ける（クリアの順番を問わない。いまは第3章の下見だけ）。stages = マスごとの R.STAGES の番号（null = 準備中）
      //   道のりは、鹿児島市街（上の端）から海ぞいに南へ。make_world_map2.py の絵（ZOO・BASE・KATOP など）と合わせてある
      no: '第2章', name: 'IBUSUKI・TANIYAMA', art: 'REBELL_MAP2', free: false,      // 2026-12-02「第2章は、順番にステージが解放されるような方式に」→ クリアした次のマスまで開く（unl）
      PATH: [[262, -8], [258, 40], [236, 100], [196, 122], [168, 146], [140, 166], [166, 186], [192, 210], [216, 234], [232, 256], [252, 284], [284, 322], [322, 358],
        [362, 384], [388, 404], [409, 424], [398, 452], [360, 472], [300, 480], [252, 484], [205, 456], [222, 436], [240, 426], [256, 420]],
      GAI: { path: [[214, 410], [172, 400]], stage: 11, info: { name: '外伝', dx: -96, dy: 14, title: '外伝', sub: 'SIDE STORY', desc: ['ある夜、帝国の城で起きた、もうひとつの物語。', 'クリアした外伝は、ここから何度でも遊べる。'] } },      // 池田湖の先の外伝のマス（STAGES[11] 黒き騎士の離反）
      EXIT: [[150, 440], [132, 500], [122, 560]],      // 外伝のマスから先、画面の下の外へ（第3章から戻ってくるとき、ここを歩いて外伝のマスに着く）
      // 枝道（寄り道）2 本（2026-12-24。形の決まりは、第5章の SIDE の所）。どちらも、もとのマスをクリアすると開く。ページ（R.Ue・R.Hiroba）が読めていなければ、出ない
      //   谷山 →「谷山の空」（STAGES[31]、90_m_ue.js。「第2章のステージ1の寄り道で、オンリーアップのような３Dマップでとことん上に上るゲームを」）
      //   喜入 →「ふたつの月の広場」（STAGES[32]、90_m_v_hiroba.js。「そのマップを第2章のステージ3の寄り道にして」）。マスは、錦江湾の名前とイルカの絵をよけた、喜入の沖。
      //     青い月が昇るのは第3章の大浜海岸なので、ここでは「その夜に見た夢」にしてある（夢にしたのは私の解釈）
      SIDES: [
        { from: 0, path: [[236, 100], [246, 86], [270, 78], [304, 82], [340, 95]], stage: 31, info: { name: '谷山の空', dx: 0, dy: 74, desc: ['谷山の港に、木箱もクレーンも浮いている。', '空のむこうまで、のぼっていけそうだ。'] } },
        { from: 2, path: [[232, 256], [236, 238], [250, 221], [272, 210], [312, 200]], stage: 32, info: { name: '月の広場', dx: 0, dy: 74, desc: ['喜入の夜、ふたりが見た夢。朝には、もう覚えていない。', '月がふたつある広場を、好きなだけ駆けまわれる。'] } },
        { from: 3, down: true, path: [[409, 424], [424, 444], [428, 470], [414, 494], [392, 508]], stage: 36, info: { name: '竜宮の海', dx: 104, dy: 14, desc: ['岬の沖で、網にからまったウミガメに会う。', '朝の海の、ずっと深い所まで。'] } },
        // 枝道「先生の作業場」（2027-01-01 の要望「第2章の寄り道ステージで、神経衰弱のステージを作成してください。タマリンと対決する日常パートです」）: 指宿のマスから上へ。時は、指宿の戦いのあと、その日の夜（ユーザーが選んだ）。STAGES[49]（90_m_zn_efuda.js。別のページ pillow_cards.html）
        { from: 3, path: [[409, 424], [420, 404], [429, 383], [436, 361], [440, 338]], stage: 49, info: { name: '先生の作業場', dx: 128, dy: 4, desc: ['指宿の夜。たまりんが、まだ寝たくないと言う。', '旅の絵札で、眠る前のひと勝負。'] } }
      ],
      NODE: [2, 5, 9, 15, 20, 23], stages: [4, 5, 6, 7, 8, 9],      // 第1話 = 谷山（40_stage.js の taniyama）、第2話 = 平川動物公園（hirakawa）、第3話 = 喜入（kiire。シューティング）、第6話 = 池田湖（2026-12-02 に足した。開聞岳から北東へ下る）
      INFO: [
        { name: '谷山', dx: 104, dy: 14, title: '谷山', sub: 'TANIYAMA  -  BAYSIDE INDUSTRIAL ZONE', desc: ['鹿児島市の南、海ぞいの工業地帯。', '七ツ島には、メガソーラーが広がる。'] },
        { name: '平川動物公園', dx: -44, dy: 82, title: '平川動物公園', sub: 'HIRAKAWA ZOO', desc: ['海を見下ろす、丘の上の動物園。', 'となりの公園に、ロケットの模型が立つ。'] },
        { name: '喜入', dx: -104, dy: 14, title: '喜入', sub: 'KIIRE  -  OIL TERMINAL', desc: ['湾に突き出た、石油の基地。', '巨大なタンクがならび、沖にタンカーが着く。'] },
        { name: '指宿', dx: -104, dy: 14, title: '指宿', sub: 'IBUSUKI  -  HOT SPRING TOWN', desc: ['砂むし温泉の町。潮が引くと、', '知林ヶ島へ砂の道がつながる。'] },
        { name: '開聞岳', dx: -116, dy: 14, title: '開聞岳', sub: 'MT. KAIMON  -  SATSUMA FUJI', desc: ['薩摩富士とよばれる、円すいの山。', 'ふもとには、池田湖が広がる。'] },
        { name: '池田湖', dx: 100, dy: 12, title: '池田湖', sub: 'LAKE IKEDA', desc: ['九州でいちばん大きな湖。', 'ほとりには、菜の花畑が広がる。'] }
      ],
      PLACES: [
        ['桜島', 880, 84, 30, '#ffc2d0'],
        ['錦江湾', 860, 404, 34, '#9fe9ff', 'KINKO BAY'],
        ['薩摩半島', 196, 668, 28, '#b6f5d8', 'SATSUMA'],
        ['大隅半島', 1620, 620, 28, '#a8cfe0', 'OSUMI'],
        ['鹿児島市街', 176, 56, 22, '#ffd0ee'],
        ['垂水', 1112, 244, 20, '#a8cfe0'],
        ['鹿屋', 1580, 462, 20, '#a8cfe0'],
        ['知覧', 104, 470, 20, '#b6f5d8'],
        ['知林ヶ島', 1036, 746, 20, '#fff0c8'],      // 池田湖は、第6話のマス（2026-12-02）の名前で出す
        ['山川', 868, 962, 20, '#d8d0ff'],
        ['長崎鼻', 704, 1052, 20, '#fff0c8']
      ],
      box: [1324, 30, 560], hint: [1856, 190, 'right'], info: [960, 838, 920, 218], grad: [500, 0, 420, 1000], newAt: [960, 580]
    },
    {
      // 第3章（2026-12-02 の要望）: 奄美大島。マスは 名瀬（フェリーで上陸）→ 大浜海岸 → 金作原 → 住用のマングローブ → 古仁屋（ユーザーが選んだ 5 つ）。
      //   はじめは名瀬だけ遊べた。2026-12-05 の古仁屋で、5 つとも遊べる。第2章の最後のマス（池田湖）をクリアすると、ここへ進む。名瀬に着くと、案内役の梨之迫 ほのかと出会う（39_honoka.js）
      //   道のりは、北の海（鹿児島からのフェリー）から名瀬港へ。make_world_map3.py の絵（NAZE・OHAMA・KINSAKU・MANGRO・KONIYA）と合わせてある
      no: '第3章', name: 'AMAMI OSHIMA', art: 'REBELL_MAP3', free: false,      // 2026-12-02「第3章も順番に開く方式にして」→ 第2章と同じ（unl）。名瀬をクリアすると、大浜海岸まで開く
      PATH: [[606, -8], [596, 60], [580, 118], [573, 150], [570, 177], [546, 170], [518, 153], [504, 180], [506, 214], [492, 246], [472, 270], [463, 293],
        [440, 318], [410, 344], [376, 370], [350, 386], [333, 395]],
      GAI: { path: [[366, 414], [414, 438]], stage: 16, info: { name: '外伝', dx: 0, dy: 74, title: '外伝', sub: 'SIDE STORY', desc: ['帝国の城の奥で、だれかが逃げ道をさがしている。', 'クリアした外伝は、ここから何度でも遊べる。'] } },      // 古仁屋の先の外伝のマス（STAGES[16] このみ姫の脱出）
      // 枝道（2026-12-31 の要望「第3章の奄美に寄り道ステージを」。入口を古仁屋に付けて公開することは、ユーザーが了承）: 古仁屋（STAGES[15]）をクリアすると、↓ で大島海峡の外の海へ。STAGES[38]（90_m_zc_shio.js）
      SIDES: [
        { from: 4, down: true, path: [[333, 395], [337, 411], [350, 423], [364, 434], [368, 451], [361, 470], [344, 486], [318, 498]], stage: 38, info: { name: '引き潮の宮', dx: 112, dy: 12, desc: ['古仁屋の、すぐ後の夜。海峡の潮が引いて、古い宮が立つ。', 'ルイがひとり、残した光を海へ帰しに来る。'] } },
        // 枝道「糸車の庭」（2026-12-31 の要望「第3章の奄美のステージに寄り道ステージを」）: 住用のマスから下へ、古仁屋へ向かう道のわきの庭まで。古仁屋でお守りをもらったあと（need）に開く。90_m_zd_awa.js（別のページ bubble_night.html）
        { from: 3, down: true, need: 15, path: [[463, 293], [474, 310], [475, 330], [466, 348], [452, 364]], stage: 39, info: { name: '糸車の庭', dx: 104, dy: 14, desc: ['ふたりが眠った、住用からの帰りの夜。', '川のほうから、光る泡が流れてくる。'] } },
        // 枝道「名瀬の倉庫」（2027-01-01 の要望「奄美コースの寄り道で、パズルゲームの倉庫番みたいなゲームを2dドット絵ベースで」）: 名瀬のマスから下へ。時は、古仁屋のあと、島を出る前の夜（作り手の案）。古仁屋（STAGES[15]）をクリアすると開く。STAGES[47]（90_m_zl_kura.js。別のページ cargo_home.html）
        { from: 0, down: true, need: 15, path: [[570, 177], [573, 196], [574, 214], [573, 232], [571, 250]], stage: 47, info: { name: '名瀬の倉庫', dx: 104, dy: 8, desc: ['番号の札だけになった、みんなの物。', '夜明けまでに、持ち主へ返したい。'] } }
      ],
      EXIT: [[400, 480], [384, 520], [376, 560]],      // 外伝のマスから先、画面の下の外へ（第4章から戻ってくるとき、ここを歩いて外伝のマスに着く。マスの点は打たない）
      NODE: [4, 6, 8, 11, 16], stages: [10, 12, 13, 14, 15],      // 第1話 = 名瀬（40_stage.js の naze。2026-12-02）、第2話 = 大浜海岸（ohama。2026-12-04）、第3話 = 金作原（kinsaku。2026-12-05）、第4話 = 住用のマングローブ（mangrove。2026-12-05）、第5話 = 古仁屋（koniya。2026-12-05、見下ろしのサバイバル）
      INFO: [
        { name: '名瀬', dx: 100, dy: 14, title: '名瀬', sub: 'NAZE  -  PORT TOWN', desc: ['奄美大島でいちばん大きな町。', '本土からの船が、夜の海を渡って朝に着く。'] },
        { name: '大浜海岸', dx: -124, dy: 8, title: '大浜海岸', sub: 'OHAMA BEACH', desc: ['白い砂浜と、サンゴの海。', '東シナ海に沈む夕日で知られる。'] },
        { name: '金作原', dx: -118, dy: 22, title: '金作原', sub: 'KINSAKUBARU  -  PRIMEVAL FOREST', desc: ['日本一大きなシダ、ヒカゲヘゴが茂る原生林。', 'めずらしい生きものが、ひっそりと暮らす。'] },
        { name: 'マングローブ', dx: 146, dy: 30, title: '住用のマングローブ', sub: 'SUMIYO  -  MANGROVE FOREST', desc: ['二つの川が出会う河口に広がる、', '日本で二番めに大きいマングローブの森。'] },
        { name: '古仁屋', dx: -108, dy: -16, title: '古仁屋', sub: 'KONIYA  -  OSHIMA STRAIT', desc: ['島の南の港町。大島海峡をはさんで、', '加計呂麻島と向かい合う。真珠とマグロの海。'] }
      ],
      PLACES: [
        ['東シナ海', 250, 400, 30, '#9fe9ff', 'EAST CHINA SEA'],
        ['太平洋', 1560, 760, 30, '#9fe9ff', 'PACIFIC OCEAN'],
        ['笠利', 1660, 150, 22, '#b6f5d8'],
        ['奄美空港', 1790, 250, 20, '#d8d0ff'],
        ['龍郷', 1290, 300, 22, '#b6f5d8'],
        ['湯湾岳', 700, 524, 22, '#b6f5d8'],
        ['焼内湾', 400, 560, 20, '#9fe9ff'],
        ['大島海峡', 500, 836, 20, '#9fe9ff'],
        ['加計呂麻島', 470, 920, 24, '#b6f5d8', 'KAKEROMA'],
        ['住用湾', 1160, 668, 20, '#9fe9ff']
      ],
      box: [36, 30, 560], hint: [64, 190, 'left'], info: [960, 838, 920, 218], grad: [1200, 0, 600, 900], newAt: [960, 580]
    },
    {
      // 第4章（2026-12-05 の要望「第4章は与論島が舞台となるので、マップを作りこんでほしい」）: 与論島。島が小さいので、下絵はこれまでの章よりずっと大きく写る（1km = 85 ドット）。
      //   マスは 与論港（供利。フェリーで上陸）→ 茶花 → 与論城跡 → 赤崎鍾乳洞 → 百合ヶ浜。この 5 つと順番は私の案で、ユーザーが了承（2026-12-05「このままでよい」）。物語は未定。
      //   はじめはステージが無く、stages はぜんぶ null（準備中）、free = どのマスへも行って場所の説明を読める下見の形だった。
      //   2026-12-07 に第1話（与論港。カモメで嵐の海を越える。STAGES[17]、80_gull.js）ができたので、free をやめて、順番に開く方式へ（第2章・第3章と同じ。ユーザーの決まり）。
      //   道のりは、北の海（奄美からのフェリー）から島の西を回って供利の港へ → 県道で茶花 → 崖を登って城跡 → 麦屋 → 大金久海岸 → 沖の百合ヶ浜。
      //   make_world_map4.py の絵と合わせてある（高い所は絵を上へずらして描くので、その「ずらしたあと」の座標。スクリプトが nodes として印字する）。
      //   マスは、目印の絵（石垣・洞窟の口・砂の洲）を隠さないよう、少し手前に置く。説明は、場所の紹介だけ（物語は書かない）
      no: '第4章', name: 'YORON ISLAND', art: 'REBELL_MAP4', free: false,
      PATH: [[330, -8], [320, 50], [304, 110], [280, 170], [258, 230], [254, 290], [270, 340], [300, 368], [333, 372], [360, 350], [378, 318],
        [398, 312], [406, 300], [397, 286], [397, 262], [398, 246], [406, 239], [427, 239], [451, 236], [475, 224], [494, 228],
        [506, 234], [514, 249], [523, 268], [532, 284], [540, 298], [564, 322], [577, 339], [583, 353], [588, 366], [605, 366], [630, 368],
        [653, 369], [690, 367], [717, 361], [735, 368], [756, 380],
        [772, 366], [788, 348], [793, 326], [794, 305], [822, 304], [860, 314]],
      NODE: [10, 20, 31, 36, 42], stages: [17, 18, 19, 20, 21],      // 2026-12-13: 第5話 百合ヶ浜（STAGES[21]。85_uta.js。角崎卿との歌合 = リズムアクション）で、5 マスとも遊べる。      // 2026-12-09: 第2話 茶花（STAGES[18]。82_chabana.js）。2026-12-12: 第3話 与論城跡（STAGES[19]。83_seal.js。マインスイーパー型のパズル）。2026-12-13: 第4話 赤崎鍾乳洞（STAGES[20]。84_tdef.js。タワーディフェンス）
      INFO: [
        { name: '与論港', dx: -96, dy: 56, title: '与論港', sub: 'YORON PORT  -  FERRY PIER', desc: ['島の西にある、フェリーの港。', '鹿児島・奄美と、沖縄を結ぶ船が着く。'] },
        { name: '茶花', dx: 104, dy: 14, title: '茶花', sub: 'CHABANA  -  MAIN TOWN', desc: ['島でいちばん大きな集落。', '役場や店があつまる、島の中心。'] },
        { name: '与論城跡', dx: -56, dy: 78, title: '与論城跡', sub: 'YORON CASTLE RUINS', desc: ['琉球の北山王の三男が築いたと伝わる、未完成の城。', '伏せた龍の形と言われる石垣と、二つの神社が残る。'] },
        { name: '赤崎鍾乳洞', dx: 56, dy: 80, title: '赤崎鍾乳洞', sub: 'AKASAKI LIMESTONE CAVE', desc: ['島の南東、台地の下にのびる鍾乳洞。', 'サンゴの石灰岩が、長い時間をかけて作った。'] },
        { name: '百合ヶ浜', dx: 0, dy: 74, title: '百合ヶ浜', sub: 'YURIGAHAMA  -  PHANTOM BEACH', desc: ['大金久海岸の沖に、春から夏の', '大潮の干潮のときだけ現れる、白い砂浜。'] }
      ],
      PLACES: [
        ['東シナ海', 250, 730, 30, '#9fe9ff', 'EAST CHINA SEA'],
        ['太平洋', 1800, 210, 28, '#9fe9ff', 'PACIFIC OCEAN'],
        ['沖永良部島へ', 790, 44, 20, '#a8cfe0'],
        ['沖縄本島へ', 1040, 1054, 20, '#a8cfe0'],
        ['与論空港', 676, 566, 20, '#d8d0ff'],
        ['茶花港', 850, 418, 20, '#9fe9ff'],
        ['那間', 1290, 300, 22, '#b6f5d8'],
        ['古里', 1500, 440, 22, '#b6f5d8'],
        ['立長', 956, 690, 20, '#b6f5d8'],
        ['寺崎', 1420, 176, 20, '#fff0c8'],
        ['ミナタ離', 1650, 322, 20, '#fff0c8'],
        ['大金久海岸', 1676, 500, 20, '#fff0c8'],
        ['赤崎', 1736, 892, 20, '#fff0c8'],
        ['チヂ崎', 1500, 1010, 20, '#fff0c8']
      ],
      // 枝道（2026-12-31 の要望「与論ステージの寄り道ステージを」。時は、百合ヶ浜と同じ夜、入口は百合ヶ浜の後、とユーザーが決めた）: 茶花のマスから上へ、町の西の浜まで。百合ヶ浜（STAGES[21]）をクリアしたあと（need）に開く。STAGES[40]（90_m_ze_saiten.js。別のページ midnight_exam.html）
      //   「西の浜」は、このゲームでの呼び名（茶花の、西の海に向いた浜）。説明の文は私が書いた（2027-01-01 に、帝国がこっそり運んできた兵器を、だれかが待ちうける筋へ変えたので、二行目を書きなおした）
      SIDES: [{ from: 1, need: 21, path: [[494, 228], [491, 214], [486, 201], [480, 187], [476, 170]], stage: 40, info: { name: '西の浜', dx: -92, dy: 10, desc: ['百合ヶ浜が歌っていた、その同じ夜。', '灯を消した船が、荷を曳いてくる。'] } },
        // 枝道「月待ちの浜」（2027-01-01 の要望「与論ステージの寄り道を作成して欲しい。中橋姉妹が主役であるパズルゲーム」）: 与論城跡のマスから下へ、南の浜まで。時は、紅と蒼が城跡に来る前の夜（ユーザーが決めた）。姉妹と会う城跡（STAGES[19]）をクリアすると開く。STAGES[42]（90_m_zg_nagisa.js。別のページ turtle_shore.html）
        //   「月待ちの浜」は、このゲームでの呼び名。説明の文は私が書いた
        { from: 2, down: true, path: [[630, 368], [643, 384], [652, 400], [657, 416], [660, 432], [662, 448]], stage: 42, info: { name: '月待ちの浜', dx: 108, dy: 14, desc: ['ふたりが城跡に来る、前の夜のこと。', '灯りのほうへ、子ガメが歩いている。'] } },
        // 枝道「茶花の路地」（2027-01-01 の要望「同じように与論ステージに、寄り道で、2dドット絵ベースでパズルゲーム」）: 茶花のマスから下へ。時は、茶花の店が閉まる前の夜 = 紅と蒼が茶花に来る前（第2話で、咲が「お店が、みんな閉まっています」と言う、そのわけになる）。入口は百合ヶ浜の後（どちらもユーザーが決めた）。百合ヶ浜（STAGES[21]）をクリアすると開く。STAGES[45]（90_m_zj_todoke.js。別のページ flower_night.html）。茶花からは、↑ の西の浜と 2 本になる
        { from: 1, down: true, need: 21, path: [[494, 228], [492, 242], [489, 254], [487, 266], [485, 281]], stage: 45, info: { name: '茶花の路地', dx: -104, dy: 2, desc: ['茶花の戸が、みんな閉まる前の夜のこと。', 'ひなたが、花をかかえて駆けていく。'] } },
        // 枝道「朝の食堂」（2027-01-01 の要望「第４章の寄り道ステージで、２dドット絵ベースでunityで料理配膳ゲームを」）: 与論港のマスから下へ、海ぞいの道を町のほうへ。時は、百合ヶ浜の夜が明けた朝（ユーザーが決めた）。百合ヶ浜（STAGES[21]）をクリアすると開く。STAGES[50]（90_m_zp_haizen.js。別のページ morning_table.html）。場所の呼び名と説明の文は私が書いた
        { from: 0, down: true, need: 21, path: [[378, 318], [398, 313], [412, 325], [428, 338], [446, 343]], stage: 50, info: { name: '朝の食堂', dx: 92, dy: 14, desc: ['百合ヶ浜の夜が明けた、その朝のこと。', '戸の開いた町が、おなかをすかせている。'] } }],
      EXIT: [[926, 384], [946, 352], [970, 318]],      // 外伝のマスから先、画面の右の外へ（第5章から戻ってくるとき、ここを歩いて外伝のマスに着く。マスの点は打たない。2026-12-13）
      GAI: { path: [[876, 350], [900, 400]], stage: 22, info: { name: '外伝', dx: -96, dy: 14, title: '外伝', sub: 'SIDE STORY', desc: ['大昔の与論島。二つの月が、まだ寄りそっていた夜のこと。', '二人を同時に動かす（W A S D と 矢印キー）。何度でも遊べる。'] } },      // 百合ヶ浜の先の外伝のマス（STAGES[22] 月が分かたれた夜。86_twin.js。2026-12-13。百合ヶ浜をクリアすると開く）
      box: [36, 30, 560], hint: [64, 190, 'left'], info: [40, 838, 820, 218], grad: [600, 100, 1800, 700], newAt: [960, 580]
    },
    {
      // 第5章（2026-12-13 の要望「第5章のマップを作成してください。5は南大隅から垂水、鹿屋、志布志までの6ステージです」）: 大隅半島。
      //   マスは 佐多岬（与論島から船で北上して上陸）→ 雄川の滝 → 垂水 → 鹿屋 → 内之浦 → 志布志。この 6 つと順番・題（OSUMI PENINSULA）は、ユーザーが選んだ（同日）。
      //   はじめはステージが無く、stages はぜんぶ null（準備中）、free = どのマスへも行って場所の説明を読める下見の形だった。
      //   2026-12-16 に第1話（佐多岬。星砂の小びんでさがす探索。STAGES[23]、87_sata.js）ができたので、free をやめて、順番に開く方式へ（第2章からの決まり）。
      //   道のりは、南の海（与論・奄美からの船）から佐多岬へ → 半島の西の岸を北へ → 根占から雄川をさかのぼって滝 → 錦江湾ぞいに垂水 → 高隈山の南のすそを越えて鹿屋
      //     → 吾平・高山をへて内之浦 → 船で志布志湾を渡って志布志。道すじは私が決めた。make_world_map5.py の絵と合わせてある（スクリプトが PATH として印字する）。
      //   マスは、目印の絵（灯台・滝・滑走路・ロケット・港のクレーン）を隠さないよう、少しずらして置く。説明は、場所の紹介だけ（物語は書かない）。
      //   外伝のマス（志布志湾の沖）は、2026-12-24 から「月の裏側」（STAGES[30]。帝国の月面基地の横スクロールアクション。別のページ moon_base.html）。志布志をクリアすると開く。自動では始まらない。
      //   「第4章 完」のあとは第4章のマップへ戻り（ユーザーの答え）、第4章の外伝のマスで → を押すと、プロローグ（60_hud.js の PRO5）をはさんで、ここへ来る
      no: '第5章', name: 'OSUMI PENINSULA', art: 'REBELL_MAP5', free: false,
      PATH: [[172, 548], [182, 513], [191, 477], [201, 448], [215, 420], [247, 391], [267, 370], [278, 348], [289, 325], [310, 322], [331, 322], [317, 309], [312, 294],
        [323, 264], [323, 240], [315, 217], [305, 199], [292, 188], [271, 175], [250, 160], [232, 146], [224, 130], [226, 118], [252, 128], [280, 144], [311, 160],
        [344, 175], [372, 189], [396, 213], [418, 234], [456, 232], [494, 246], [528, 260], [555, 271], [577, 277], [605, 269], [630, 258], [639, 229], [635, 191],
        [624, 157], [612, 136], [595, 121]],
      NODE: [2, 10, 22, 27, 34, 41], stages: [23, 24, 25, 26, 27, 29],      // 2026-12-23: 第6話 志布志（STAGES[29]。90_m_shibushi.js。紅い月へ行く 3D シューティング）で、6 マスとも遊べる（28 は寄り道の花札）。クリアすると「第5章 完」→ ここへ戻り、外伝のマス（GAI）への道が開く。      // 2026-12-20: 第5話 内之浦（STAGES[27]。90_launch.js。1 対 1 の対決）。クリアすると、志布志への道が開く（志布志は準備中）。その前: 2026-12-18: 第4話 鹿屋（STAGES[26]。90_kanoya.js。4 人のコマンドバトル）。クリアすると、内之浦への道が開く（内之浦から先は準備中）。その前: 2026-12-17: 第3話 垂水（STAGES[25]。89_tarumi.js。海岸の高速レース）。クリアすると、鹿屋への道が開く（鹿屋から先は準備中）。その前: 2026-12-17: 第2話 雄川の滝（STAGES[24]。88_ogawa.js。急流くだり）。クリアすると、垂水への道が開く（垂水から先は準備中）
      INFO: [
        { name: '佐多岬', dx: -112, dy: 14, title: '佐多岬', sub: 'CAPE SATA  -  SOUTHERN TIP OF KYUSHU', desc: ['九州本土の、いちばん南の岬。', '沖の小島に、白い灯台が立つ。'] },
        { name: '雄川の滝', dx: 0, dy: 76, title: '雄川の滝', sub: 'OGAWA FALLS', desc: ['深い谷の奥に落ちる滝。', '滝つぼは、エメラルド色にかがやく。'] },
        { name: '垂水', dx: -88, dy: 50, title: '垂水', sub: 'TARUMIZU  -  FACING SAKURAJIMA', desc: ['桜島のすぐ東、錦江湾に面した町。', '対岸の鹿児島市と、フェリーで結ばれる。'] },
        { name: '鹿屋', dx: 100, dy: 14, title: '鹿屋', sub: 'KANOYA  -  CENTER OF OSUMI', desc: ['大隅半島で、いちばん大きな町。', '航空基地と、広いばら園で知られる。'] },
        { name: '内之浦', dx: -112, dy: 14, title: '内之浦', sub: 'UCHINOURA  -  SPACE CENTER', desc: ['太平洋に面した、山あいの港町。', '丘の上に、ロケットの発射場がある。'] },
        { name: '志布志', dx: -92, dy: 52, title: '志布志', sub: 'SHIBUSHI  -  BAY PORT', desc: ['志布志湾に面した、大隅の東の港町。', '大阪へ向かう、大きなフェリーが出る。'] }
      ],
      PLACES: [
        ['錦江湾', 400, 384, 30, '#9fe9ff', 'KINKO BAY'],
        ['志布志湾', 1440, 500, 26, '#9fe9ff', 'SHIBUSHI BAY'],
        ['太平洋', 1300, 772, 30, '#9fe9ff', 'PACIFIC OCEAN'],
        ['大隅海峡', 800, 992, 22, '#9fe9ff'],
        ['桜島', 360, 132, 26, '#ffc2d0'],
        ['大隅半島', 650, 800, 30, '#b6f5d8', 'OSUMI'],
        ['高隈山', 676, 178, 22, '#b6f5d8'],
        ['笠野原', 880, 316, 20, '#b6f5d8'],
        ['肝属山地', 944, 692, 22, '#b6f5d8'],
        ['大崎', 1006, 376, 20, '#b6f5d8'],
        ['根占', 506, 632, 20, '#b6f5d8'],
        ['吾平山上陵', 838, 568, 20, '#fff0c8'],
        ['鹿児島市街', 150, 100, 20, '#a8cfe0'],
        ['薩摩半島', 112, 500, 24, '#a8cfe0', 'SATSUMA'],
        ['指宿', 326, 652, 20, '#a8cfe0'],
        ['開聞岳', 112, 748, 20, '#a8cfe0'],
        ['串間', 1456, 252, 20, '#a8cfe0'],
        ['都井岬', 1700, 472, 20, '#a8cfe0'],
        ['種子島・屋久島へ', 600, 1058, 20, '#a8cfe0']
      ],
      GAI: { path: [[632, 138], [672, 156], [715, 174]], stage: 30, info: { name: '外伝', dx: 0, dy: 74, title: '外伝', sub: 'SIDE STORY', desc: ['紅い月の、いつも地球に背を向けている側。', '帝国の月面基地へ、二人だけで。何度でも遊べる。'] } },      // 志布志の先、湾の沖の外伝のマス（STAGES[30] 月の裏側。90_m_tsukiura.js。2026-12-24）
      // 2026-12-22「垂水のレースのステージが終わると、次のステージにつながるのと同時に、分岐で、おまけコースを追加してください」:
      //   垂水（3 つめのマス）から、桜島の南の海へ出る枝道（SIDE）。マスは 1 つ（寄り道「桜島桟橋」。花札のこいこい。STAGES[28]、90_m_hana.js）。
      //   垂水をクリアすると開く。物語の道すじの外なので、クリアしても次のマスは開かず、鹿屋へは垂水から今までどおり進める。
      //   from = もとのマス、path = 枝道の道のり（PATH と同じ座標）、info = マスの名前と説明（場所の紹介だけ。文は私が書いた。badge = 評価の丸を出す側）、forkAt = 分かれ道の案内の位置。
      //   マスの場所: ↑ で入るので、垂水から上（北西）へ。垂水に立つ二人の絵に隠れず、二人が立っても頭と矢印が画面に収まる高さ（y が 185 より下）にする
      //   垂水の名前（INFO[2]）は、このマスの真下に来て紛らわしかったので、少し下へずらした（dx -96, dy 14 → dx -88, dy 50）
      SIDES: [
        { from: 2, path: [[226, 118], [221, 104], [208, 95], [190, 92], [170, 94]], stage: 28, forkAt: [960, 110], info: { name: '桜島桟橋', dx: -106, dy: 14, badge: -1, desc: ['桜島をのぞむ、海の上の木の桟橋。', '夜になると、灯ろうに火がともる。'] } },
        // 2027-01-01「第5章の最後のステージに寄り道ステージを」「残ったメンバーで地球に帰還する」: 外伝のマス（月の裏側。STAGES[30]）をクリアすると、↓ で沖の紅い月のほうへ。STAGES[41]（90_m_zf_kaeri.js。別のページ homeward.html）。道は、外伝の名前をよけて右へ回す
        { from: 6, down: true, path: [[715, 174], [734, 182], [751, 194], [764, 212], [772, 234], [775, 258]], stage: 41, info: { name: '帰り道', dx: 104, dy: 14, desc: ['紅い月から、地球へ。星砂号で帰る。', 'うしろの席が、ふたつ空いている。'] } },
        // 枝道「月待ちの浜」（2027-01-01 の要望「第５章の寄り道ステージに、…主人公は角崎卿であり、武器はいろいろな和歌を強化して戦うゲーム」）: 志布志のマスから上へ、海ぞいの道を西の浜まで。時は、星砂号が月へ発った夜（ユーザーが決めた）。志布志（STAGES[29]）をクリアすると開く。STAGES[51]（90_m_zq_waka.js。別のページ moon_vigil.html）。志布志の名前（INFO[5]）は、この道と重なるので、下へずらした（dx -104, dy 14 → dx -92, dy 52）
        { from: 5, path: [[595, 121], [580, 112], [560, 108], [538, 110], [516, 114]], stage: 51, info: { name: '月待ちの浜', dx: -116, dy: 14, desc: ['舟が月へ発った、その夜のこと。', '浜にひとり、月を見上げて動かぬ人。'] } }
      ],
      EXIT: [[770, 168], [840, 150], [980, 128]],      // 外伝のマスから先、画面の右の外へ（第6章から戻ってくるとき、ここを歩いて外伝のマスに着く。2026-12-25）
      box: [1324, 30, 560], hint: [1856, 190, 'right'], info: [1060, 838, 820, 218], grad: [300, 1000, 1300, 200], newAt: [960, 580]
    },
    {
      // 第6章（2026-12-25 の要望「第6章のマップを作りこみ、第6章は第1章マップKAGOSHIMACITYの過去編ということで作成してください」）: 紅い月がのぼるまえの、鹿児島市。
      //   マスは、第1章の道を逆にたどる 4 つ = 玉龍学園 → 空 → 城山 → 甲突川（ユーザーの答え、同日）。飛空艇も鉄塔も水道橋も、まだ無いころ。名前と説明の文は、私が書いた。
      //   第1話 = 玉龍学園（STAGES[33]。90_m_w_school.js。別のページ school_light.html）、第2話 = 空（STAGES[34]。90_m_x_sora.js。別のページ sky_wind.html。2026-12-27）、第3話 = 城山（STAGES[35]。90_m_y_shiro.js。別のページ sunset_ride.html。2026-12-29）、第4話 = 甲突川（STAGES[43]。90_m_zh_kawa.js。別のページ far_shore.html。2027-01-01）、
      //   第5話 = 桜島（STAGES[46]。90_m_zk_tsuki.js。別のページ tomorrow_moon.html。2027-01-01）。道は、甲突川から石橋の東のたもとへ渡り、天文館の大通り → 港 → 海をこえて、桜島の浜へ。
      //   下絵は、第1章と同じ地形（make_world_map6.py）。day = 昼の地図（明るい絵の上でも読めるように、線と字の色を変える）、live = 動く物を描く係（62_map6.js の R.Map6）、
      //   fall = 道の入口から最初のマスまでは、歩かずに空から落ちてくる、need = 前の章の、物語の最後のマスのほかに、クリアしていないと来られないステージ（月の裏側。二人は、そこで過去へ飛ばされるので）
      //   マスは、目印の絵（校舎・展望所・石の橋）を隠さないよう、少しずらして置く
      no: '第6章', name: 'KAGOSHIMA CITY', art: 'REBELL_MAP6', free: false, day: true, live: 'Map6', fall: true, need: 30, bgm: 'hiru', tag: '―― 紅い月が のぼるまえ ――',
      PATH: [[566, -10], [560, 40], [548, 90], [530, 132], [508, 160], [484, 178], [450, 177], [418, 168], [390, 152], [366, 134], [342, 120], [352, 146], [355, 178], [352, 212], [344, 244], [332, 270], [316, 288],
        [294, 301], [264, 314], [236, 332], [214, 352],
        [226, 368], [243, 384], [266, 389], [294, 380], [322, 370], [354, 361], [382, 350], [410, 341], [442, 337], [476, 334], [510, 328], [542, 318], [572, 308], [604, 303], [640, 306], [672, 304], [704, 297], [736, 288], [762, 281], [784, 276]],
      // 枝道（2026-12-30 の要望「ステージ２のサイドストーリーで、鶴丸城を駆け巡る、千鶴の過去を掘り下げる内容にして」）: 空のマスから下へ、城山のふもとの鶴丸城まで。90_m_zb_tsuru.js（別のページ crane_castle.html）
      SIDES: [{ from: 1, down: true, path: [[342, 120], [358, 142], [370, 166], [380, 194], [392, 222], [408, 252], [424, 283]], stage: 37, forkAt: [960, 708], info: { name: '鶴丸城', dx: 100, dy: 18, desc: ['風の糸が切れた、その夜。渡し守が、小舟で城へ向かう。', '焼けたはずの城に、今夜だけ、灯がともる。'] } }],
      NODE: [5, 10, 16, 20, 40], stages: [33, 34, 35, 43, 46],
      INFO: [
        { name: '玉龍学園', dx: -118, dy: 16, title: '玉龍学園', sub: 'GYOKURYU ACADEMY  -  BEFORE THE RED MOON', desc: ['結界も、紅い月も、まだない。', 'お昼のチャイムが鳴る、あの日の学園。'] },
        { name: '空', dx: -62, dy: 18, title: '空', sub: 'THE SKY  -  NO AIRSHIPS YET', desc: ['飛空艇の航路も、まだない空。', '白い雲と、トンビだけが通っていく。'] },
        { name: '城山', dx: 88, dy: 16, title: '城山', sub: 'SHIROYAMA  -  OBSERVATORY', desc: ['鉄塔が建つまえの、緑の丘。', '展望所から、桜島と町が見わたせる。'] },
        { name: '甲突川', dx: -104, dy: 16, title: '甲突川', sub: 'KOTSUKI RIVER', desc: ['日の沈んだばかりの、静かな川。', '橋を渡っても、もとの岸へ もどされる。'] },
        { name: '桜島', dx: 82, dy: 16, title: '桜島', sub: 'SAKURAJIMA  -  TWO SKIES', desc: ['紅には、月の夜。蒼には、青い昼。', '同じ道に、ふたつの時が かさなっている。'] }
      ],
      // 外伝のマス（2027-01-01 の要望「第6章完の前に、外伝を入れて欲しい」）: 物語の最後のマスの先の、時の道。STAGES[48]（90_m_zm_kodama.js。別のページ white_page.html）。「第6章 完」は、この外伝のあとに出す（66_chapter_end.js の R.END6）
      GAI: { path: [[774, 262], [758, 244], [738, 226], [718, 208], [704, 192]], stage: 48, info: { name: '時の道', dx: 0, dy: 74, title: '外伝', sub: 'SIDE STORY  -  THE BLANK PAGE', desc: ['どこの時でもない、白い頁のつづく道。', '灯のむこうで、だれかが本を開いている。'] } },
      PLACES: [
        ['桜島', 1722, 726, 40, '#ffffff', 'SAKURAJIMA'],      // 第5話のマスの名前とならばないように、島の右下へ（前は 1650, 690）
        ['錦江湾', 1390, 700, 32, '#e4fbff', 'KINKO BAY'],      // 桜島への道をよけて、下へ（前は 1380, 640）
        ['天文館', 822, 744, 24, '#ffffff'],      // 同じく（前は 822, 716）
        ['鹿児島中央駅', 470, 920, 22, '#ffffff'],
        ['鹿児島駅', 1060, 424, 22, '#ffffff'],
        ['稲荷川', 1160, 366, 20, '#e4fbff']
      ],
      box: [36, 30, 560], hint: [64, 190, 'left'], info: [1060, 838, 820, 218], grad: [960, 340, 420, 700], newAt: [700, 850]      // 「新しい道が開いた！」。桜島への道と、そこを走る二人に かさならない所（前は 960, 640）
    }
  ];
  CH.forEach(function (C) {
    var i, a = 0, k, j, n, P = C.PATH;
    // 2026-12-07「外伝マップができるように各章のステージの最後に、外伝を追加して」: 最後のマスの先に、外伝のマス（GAI）を 1 つつなぐ。
    //   LAST = 物語の最後のマス（次の章へ進めるかは、ここのクリアで決まる）、GI = 外伝のマス（いちばん最後）
    C.LAST = C.NODE.length - 1;
    if (C.GAI) { C.GAI.path.forEach(function (q) { P.push(q); }); C.NODE.push(P.length - 1); C.stages.push(C.GAI.stage); C.INFO.push(C.GAI.info); C.GI = C.NODE.length - 1; }
    C.img = null; if (window[C.art]) { C.img = new Image(); C.img.src = window[C.art]; }
    C.LEN = [0];
    for (i = 1; i < P.length; i++) C.LEN.push(C.LEN[i - 1] + Math.sqrt(Math.pow(P[i][0] - P[i - 1][0], 2) + Math.pow(P[i][1] - P[i - 1][1], 2)));
    C.ND = C.NODE.map(function (q) { return C.LEN[q]; });
    C.DOTS = [];      // 小さなマス（ステージのマスの間を、同じ間隔で刻む）
    for (k = 0; k < C.ND.length; k++) { n = Math.max(1, Math.round((C.ND[k] - a) / STEP)); for (j = (k ? 1 : 0); j < n; j++) C.DOTS.push(a + (C.ND[k] - a) * j / n); a = C.ND[k]; }
    // 枝道（2026-12-22。2026-12-24 から、1 つの章に何本でも）: C.SIDES = 枝道の並び（1 本だけの章は SIDE と書いてもよい）。道のりの長さと、小さなマス
    C.SIDES = C.SIDES || (C.SIDE ? [C.SIDE] : []);
    C.SIDES.forEach(function (Q) {
      var SP = Q.path, SL = Q.LEN = [0], a, b;
      for (a = 1; a < SP.length; a++) SL.push(SL[a - 1] + Math.sqrt(Math.pow(SP[a][0] - SP[a - 1][0], 2) + Math.pow(SP[a][1] - SP[a - 1][1], 2)));
      Q.total = SL[SL.length - 1]; Q.DOTS = [];
      b = Math.max(1, Math.round(Q.total / STEP)); for (a = 1; a < b; a++) Q.DOTS.push(Q.total * a / b);
    });
    // 2026-12-07「与論ステージから、奄美ステージに戻るときにも歩いて戻る演出」: 最後のマスの先へ、画面の外までの道（EXIT）をつなぐ。
    //   マス・小さなマスは上で数え終わっているので、ここで足した道には点が出ない（歩くときだけ使う）
    if (C.EXIT) C.EXIT.forEach(function (q) { var e = P[P.length - 1]; P.push(q); C.LEN.push(C.LEN[C.LEN.length - 1] + Math.sqrt(Math.pow(q[0] - e[0], 2) + Math.pow(q[1] - e[1], 2))); });
  });
  // 走っていく先（道のりの上の距離）。m.to = -1 は、前の章へ戻るために、最初のマスから道の入口（画面の外）へ歩いていくとき
  function goalD(C, m) { return m.to < 0 ? 0 : C.ND[m.to]; }
  // 道のりの上の、入口から d だけ進んだ点（仮想座標）
  function at(C, d) { return along(C.PATH, C.LEN, d); }
  function atSide(Q, d) { return along(Q.path, Q.LEN, d); }      // 枝道 Q の上の、もとのマスから d だけ進んだ点
  function along(P, L, d) {
    d = clamp(d, 0, L[L.length - 1]);
    for (var k = 1; k < P.length; k++) if (d <= L[k]) { var u = (d - L[k - 1]) / (L[k] - L[k - 1] || 1); return [(P[k - 1][0] + (P[k][0] - P[k - 1][0]) * u) * 2, (P[k - 1][1] + (P[k][1] - P[k - 1][1]) * u) * 2]; }
    return [P[P.length - 1][0] * 2, P[P.length - 1][1] * 2];
  }
  // その章で、どのマスまで開いているか。第1章は G.unlocked、第2章からはクリアの記録（G.ranks。セーブに残る）から数える: 最初のマスから、クリアずみが続く次のマスまで
  function unl(C, ci) {
    if (C.free) return C.NODE.length - 1;
    if (!ci) return G.unlocked || 0;      // 第1章（外伝のマスは無い）
    var k = 0; while (k < C.NODE.length - 1 && G.ranks && G.ranks[C.stages[k]]) k++;
    return k;
  }
  function better(a, b) { return !b || RANKS.indexOf(a) > RANKS.indexOf(b); }
  // そのマスのステージの番号（ステージが無い「準備中」のマスは null）。
  //   シューティングのステージ（shooter）は、70_shooter.js が読めていない（R.Shooter が無い）ときも、準備中の扱いにする（空のステージに入ってしまわないように）
  function stageAt(C, n) { var v = C.stages[n], S = (v === null || v === undefined) ? null : R.STAGES[v]; return S && (!S.shooter || (R.shooterOf && R.shooterOf(S))) ? v : null; }
  // 枝道 Q が開いているか: もとのマスのステージをクリアしていて、枝道のステージが読めていること
  function sideHas(Q) { var S = R.STAGES[Q.stage]; return !!(S && S.side && (!S.shooter || (R.shooterOf && R.shooterOf(S)))); }      // 枝道 Q の先のステージが、もうある（ページの入口も読めている）か
  function sideOpen(C, Q) { return sideHas(Q) && !!(G.ranks && G.ranks[C.stages[Q.from]] && (!Q.need || G.ranks[Q.need])); }      // Q.need = もとのマスのほかに、このステージもクリアしていること（奄美の「糸車の庭」は、古仁屋のあと。2026-12-31）
  function sidesOf(C) { return C.SIDES.filter(function (Q) { return sideOpen(C, Q); }); }      // その章の、開いている枝道
  function sidesFrom(C, n) { return sidesOf(C).filter(function (Q) { return Q.from === n; }); }      // n 番目のマスから出る、開いている枝道の並び（奄美の古仁屋は、↓ と ↑ の 2 本。2027-01-01）
  function sideFrom(C, n) { return sidesFrom(C, n)[0] || null; }      // n 番目のマスから出る、開いている枝道（無ければ null）
  function sideNow(C, m) { return m.side || m.sideMove ? C.SIDES[m.sk || 0] || null : null; }      // 二人がいま乗っている枝道（m.sk = C.SIDES の何番目か）
  function sideGo(C, m, Q) { m.sk = C.SIDES.indexOf(Q); m.sideMove = 1; m.sd = 0; m.moveT = 0; m.fork = false; }      // もとのマスから、枝道 Q へ歩きだす

  // 第1章のマップを開く。k = いるマス（-1 = はじめから: 道の入口から走ってくる）、cleared = そのステージをクリアして戻ってきた
  R.openMap = function (k, cleared) {
    var C = CH[0];
    if (G.unlocked == null) G.unlocked = 0;
    if (!G.ranks) G.ranks = {};
    var m = G.map = { ch: 0, at: Math.max(0, k), d: k < 0 ? 0 : C.ND[k], to: null, t: 0, wait: 0, newT: 0, face: 1, moveT: 0 };
    if (k < 0) m.to = 0;
    if (cleared && k + 1 <= C.LAST && G.unlocked < k + 1) { G.unlocked = k + 1; m.to = k + 1; m.wait = 70; m.newT = 200; }      // 次のマスへの道が開く
    G.state = 'map'; G.stateT = 0; R.bgm('title');
  };
  // 第2章からのマップを開く。k = いるマス（-1 = 道の入口から、最初のマスへ走ってくる。プロローグのあと）
  R.openMapCh = function (ch, k, cleared, back) {      // cleared = そのマスのステージをクリアして戻ってきた（次のマスが新しく開いたら、そこへ走る）。back = 次の章から歩いて戻ってきた（EXIT の画面の外から、最後のマスへ歩く）
    var C = CH[ch]; if (!C) return false;
    if (!G.ranks) G.ranks = {};
    if (ch === 2 && k < 0 && R.gaidenStart && R.gaidenStart()) return true;
    if (ch === 3 && k < 0 && R.gaiden2Start && R.gaiden2Start()) return true;      // 第3章から第4章へ移るとき: まだ遊んでいなければ、先に外伝「このみ姫の脱出」（79_hime_escape.js。クリアすると 90_main.js がここへ戻す）      // 第2章から第3章へ移るとき: まだ遊んでいなければ、先に外伝（黒瀬の昔の話。クリアすると 90_main.js がここへ戻す）
    if (ch === 4 && k < 0 && !G.pro5Seen && R.drawPrologue5) { G.pro5Seen = true; G.state = 'prologue5'; G.stateT = 0; R.bgm('title'); return true; }      // 第5章のマップへ初めて入るとき: 先にプロローグ（60_hud.js の PRO5。終わると 90_main.js がここへ戻す。2026-12-13）
    if (ch === 5 && k < 0 && !G.pro6Seen && R.drawPrologue6) { G.pro6Seen = true; G.rew6 = true; G.state = 'prologue6'; G.stateT = 0; R.bgm(null); return true; }      // 第6章のマップへ初めて入るとき（60_hud.js の PRO6。2026-12-25）
    if (ch === 2 && k < 0 && !G.pro3Seen && R.drawPrologue3) { G.pro3Seen = true; G.state = 'prologue3'; G.stateT = 0; R.bgm('title'); return true; }      // 第3章のマップへ初めて入るとき: 先にプロローグ（60_hud.js。終わると 90_main.js がここへ戻す）
    var u = unl(C, ch); if (!G.mapSeen) G.mapSeen = {};
    if (k > u) k = u;      // まだ開いていないマスにはいない（前の、どこでも行けた版のセーブから来たとき）
    var m = G.map = { ch: ch, at: Math.max(0, k), d: k < 0 ? 0 : C.ND[k], to: k < 0 ? 0 : null, t: 0, wait: 0, newT: 0, face: 1, moveT: 0 };
    if (cleared && k >= 0 && G.mapSeen[ch] != null && u > G.mapSeen[ch] && u === k + 1) {      // 次のマスへの道が開く
      if (sideFrom(C, k)) { m.fork = true; m.wait = 70; m.newT = 200; }      // 分かれ道（次のマスと枝道が同時に開く。2026-12-22）: 自動では走らず、どちらへ行くかを選ばせる
      else { m.to = k + 1; m.wait = 70; m.newT = 200; }
    }
    if (cleared && k === 0 && C.live && m.wait > 0) { m.colorNew = m.wait = 210; m.newT = 340; }      // 第6章: 学園をはじめてクリアして帰ってきた。学園の色がもどるのを見てから、次のマスへ（62_map6.js の colorK）
    if (cleared && k === 1 && C.live && m.wait > 0) { m.windNew = m.wait = 190; m.newT = 320; }      // 空をはじめてクリアして帰ってきた。糸が切れて、風がもどるのを見てから、次のマスへ（62_map6.js の windK）
    if (cleared && k === 2 && C.live && m.wait > 0) { m.duskNew = m.wait = 240; m.newT = 370; }      // 城山をはじめてクリアして帰ってきた。止まっていた夕日が沈むのを見てから、次のマスへ（62_map6.js の duskK）
    if (cleared && k === 3 && C.live && !G.riv6) { G.riv6 = true; m.rivNew = m.wait = 230; m.newT = m.to == null ? 0 : 360; }      // 甲突川をクリアして帰ってきた。川の両岸に灯がともり、石の光が むこうから返ってくるのを見せる（62_map6.js の rivK）
    if (C.live && k < 0) { m.rewT = m.rew = G.rew6 ? 340 : 90; G.rew6 = false; }      // 第6章へ入るとき: 第1章の夜の地図が、時計の針といっしょに巻きもどる（はじめては長く、2 回めからは短く）
    if (back && C.EXIT && k === C.NODE.length - 1) { m.d = C.LEN[C.LEN.length - 1]; m.to = k; m.face = -1; }
    G.mapSeen[ch] = u;
    G.state = 'map'; G.stateT = 0; R.bgm(m.rew > 0 ? null : C.bgm || 'title');
    return true;
  };
  R.openMapPreview = function (ch) { return R.openMapCh(ch, -1); };
  // その章のマップを開いて、枝道のマス（寄り道）に立たせる。寄り道を終えた・やめたとき（90_main.js・90_m_hana.js・90_m_v_hiroba.js）。枝道が無ければ false
  //   idx = そのステージの番号（枝道が何本もある章では、これで選ぶ。言わなければ 1 本め）
  R.openMapSide = function (ch, idx) {
    var C = CH[ch], Q = C ? C.SIDES.filter(function (q) { return idx === undefined || q.stage === idx; })[0] : null; if (!Q) return false;
    if (!R.openMapCh(ch, Q.from)) return false;
    var m = G.map; if (m && G.state === 'map' && (m.ch || 0) === ch && m.at === Q.from && sideOpen(C, Q)) { m.side = true; m.sk = C.SIDES.indexOf(Q); m.sd = Q.total; }
    return true;
  };
  // マップで、いま ↑ を押すと枝道へ入れるか（指の ▲ のボタンを出すかどうか。90_main.js）
  function sideHere() { var m = G.map; return !m || m.to !== null || m.sideMove || m.side || m.wait > 0 ? [] : sidesFrom(CH[m.ch || 0], m.at); }
  R.mapSideUp = function () { return sideHere().some(function (Q) { return !Q.down; }); };
  R.mapSideDown = function () { return sideHere().some(function (Q) { return !!Q.down; }); };      // 下へのびる枝道（指宿 → 竜宮の海。2026-12-30）は ↓ で入る
  // 外伝（S.gaiden）を始める。もうクリアしていれば false（そのまま第3章へ）
  R.gaidenIdx = function () { return R.STAGES.findIndex(function (S) { return !!S.gaiden; }); };
  R.gaidenStart = function () {
    var i = R.gaidenIdx(); if (i < 0 || (G.ranks && G.ranks[i]) || !G.pl) return false;
    G.gaiFrom = null; R.snd('start'); R.startStage(i, false, R.STAGES[i].talk); return true;      // G.map は第2章の池田湖のまま（外伝の途中でセーブしても、池田湖から続く）
  };
  // 二つめの外伝（S.gaiden2。このみ姫の脱出）を始める。もうクリアしていれば false（そのまま第4章へ）
  R.gaiden2Start = function () {
    var i = R.STAGES.findIndex(function (S) { return !!S.gaiden2; }); if (i < 0 || (G.ranks && G.ranks[i]) || !G.pl || !R.HimeEsc) return false;
    G.gaiFrom = null; R.snd('start'); R.startStage(i, false); return true;      // G.map は第3章の古仁屋のまま（途中でやめても、古仁屋から続く）
  };
  // 次の章のマップへ進めるか（第2章からあと。いまの章の最後のマスのステージをクリアしていること）
  function nextOpen(ch) { var C = CH[ch], D = CH[ch + 1], v = C && C.stages[C.LAST]; /* 物語の最後のマス（外伝のマスではない） */ return !!(ch >= 1 && D && v !== null && v !== undefined && G.ranks && G.ranks[v] && (!D.need || G.ranks[D.need])); }      // D.need = 第6章: 外伝「月の裏側」も（2026-12-25）
  R.mapNextOpen = nextOpen;
  R.mapIsLast = function (ch, n) { return !!(CH[ch] && CH[ch + 1] && n === CH[ch].LAST); };      // 物語の最後のマスか（外伝のマスの手前）
  R.mapGai = function (ch) { return CH[ch] ? CH[ch].GI : null; };      // 外伝のマスの番号
  R.mapNode = function (ch, idx) { var C = CH[ch]; return C ? Math.max(0, C.stages.indexOf(idx)) : 0; };      // そのステージは、章のマップの何番目のマスか
  // クリアの評価を覚える（よいほうを残す）
  R.mapRecord = function (idx, rank) { if (!G.ranks) G.ranks = {}; if (rank && better(rank, G.ranks[idx])) G.ranks[idx] = rank; };

  // マップをさわる・クリックする（2026-12-22。90_main.js が 1920x1080 の座標で知らせる）: ほかのマスなら そこまで歩く、いまいるマスか説明の枠なら出発、何もない所では何もしない。
  //   前は、画面のどこをさわっても出発していた（マスを選ぶつもりで、ステージが始まってしまった）
  R.mapTap = function (x, y) { if (G.map) G.map.tap = [x, y]; };
  R.mapPts = function (ch) { var C = CH[ch], L = C.SIDES.map(function (Q) { return sideHas(Q) ? atSide(Q, Q.total) : null; }); return { nodes: C.ND.map(function (d) { return at(C, d); }), info: C.info, side: L.filter(Boolean)[0] || null, sides: L }; };      // 確認用（sides = 枝道のマスの並び。先のステージがまだ無い枝道は null、side = 行ける枝道の 1 本め）
  function tapAt(m, C, p) {      // 返り値: 'go' 出発 ／ マスの番号（枝道のマスは、マスの数 + C.SIDES の何番目か）／ -1 何もない所
    var b = C.info, best = 92, r = -1, k, q, nn = C.ND.length, here = m.side ? nn + (m.sk || 0) : m.at;
    if (p[0] >= b[0] && p[0] <= b[0] + b[2] && p[1] >= b[1] && p[1] <= b[1] + b[3]) return 'go';
    for (k = 0; k < nn + C.SIDES.length; k++) {
      if (k >= nn) { if (!sideOpen(C, C.SIDES[k - nn])) continue; q = atSide(C.SIDES[k - nn], C.SIDES[k - nn].total); } else q = at(C, C.ND[k]);
      var d = Math.hypot(p[0] - q[0], p[1] - (q[1] - 24)); if (d < best) { best = d; r = k; }      // 二人はマスの少し上に立つので、上へ 24 ずらして測る
    }
    return r === here ? 'go' : r;
  }

  R.updateMap = function (ok) {
    var m = G.map, I = R.input; if (!m) { R.openMap(0, false); return; }
    var C = CH[m.ch || 0], free = !!C.free, max = unl(C, m.ch || 0);
    if ((m.ch || 0) >= 1 && I.hit.pause && m.to === null && !m.sideMove) { R.snd('select'); G.map = null; G.state = 'title'; G.stateT = 0; G.titleFade = 24; return; }      // Esc でタイトルへ
    m.t++; if (m.rew > 0) { m.tap = null; m.rew--; if (R.Map6) R.Map6.rewTick(m, C); if (ok && m.t > 24 && m.rew > 24) { m.rewT = 90; m.rew = 24; } return; }      // 第6章: 時の巻きもどし（決定で、終わりへ）
    if (m.newT > 0) m.newT--; if (m.noBackT > 0) m.noBackT--;
    var tap = m.tap, tp = null; m.tap = null; if (tap) ok = false;      // さわった所で決める（下）
    if (m.wait > 0) { if (--m.wait === 0) R.snd('levelup'); return; }
    var Sn = sideNow(C, m), Sf = sideFrom(C, m.at);      // いま乗っている枝道・いまのマスから出る枝道（どちらも、無ければ null）
    if (m.sideMove && Sn) {      // 枝道を歩く（+1 = 寄り道のマスへ、-1 = もとのマスへ）
      var sg = m.sideMove > 0 ? Sn.total : 0, s0 = atSide(Sn, m.sd);
      m.sd += clamp(sg - m.sd, -SPEED, SPEED); m.moveT++;
      var s1 = atSide(Sn, m.sd); if (Math.abs(s1[0] - s0[0]) > 0.5) m.face = s1[0] > s0[0] ? 1 : -1;
      if (m.moveT % 14 === 0) R.snd('select');
      if (Math.abs(sg - m.sd) < 0.01) { m.side = m.sideMove > 0; m.sideMove = 0; m.moveT = 0; m.face = 1; R.snd('checkpoint'); }
      return;
    }
    if (m.to !== null) {      // 道のりに沿って走る
      var goal = goalD(C, m), p0 = at(C, m.d);
      m.d += clamp(goal - m.d, -SPEED, SPEED); m.moveT++;
      var p1 = at(C, m.d); if (Math.abs(p1[0] - p0[0]) > 0.5) m.face = p1[0] > p0[0] ? 1 : -1;
      if (m.moveT % 14 === 0) R.snd('select');
      if (Math.abs(goal - m.d) < 0.01) {
        if (m.to < 0) { var pc = (m.ch || 0) - 1; R.openMapCh(pc, CH[pc].NODE.length - 1, false, true); return; }      // 道の入口（画面の外）に着いた: 前の章のマップへ。そこでは画面の外から最後のマスへ歩いてくる
        m.at = m.to; m.to = null; m.moveT = 0; m.face = 1; R.snd('checkpoint');
        if ((m.ch || 0) === 2 && m.at === 0 && !G.honokaMet && R.Honoka && R.TALKS && R.TALKS.honoka_meet) {      // 第3章: 名瀬に初めて着いたら、梨之迫 ほのかと出会う（会話は 65_talk.js。地図の上で話す）
          G.honokaMet = true;
          R.beginTalk('honoka_meet', { mid: true, onEnd: function () { G.state = 'map'; G.stateT = 0; } });
          G.state = 'maptalk'; G.stateT = 0;
        }
      }
      return;
    }
    if (tap) {
      tp = tapAt(m, C, tap);
      if (tp === 'go') ok = true;
      else if (tp !== -1) { if (tp < C.ND.length && tp > max) R.snd('deny'); else m.go = tp; }
    }
    if (I.hit.left || I.hit.right || I.hit.up || I.hit.down) m.go = null;      // キーやボタンで動かしたら、さわった行き先は忘れる
    if (m.go !== undefined && m.go !== null) {      // さわったマスまで、1 マスずつ歩く
      var gs = m.go >= C.ND.length ? C.SIDES[m.go - C.ND.length] : null;      // 行き先が枝道のマスなら、その枝道
      if (m.side) { if (gs && gs === Sn) m.go = null; else { m.sideMove = -1; m.moveT = 0; return; } }
      else if (gs) { if (!sideOpen(C, gs)) m.go = null; else if (m.at === gs.from) { m.go = null; sideGo(C, m, gs); return; } else { m.fork = false; m.to = m.at + (m.at < gs.from ? 1 : -1); return; } }
      else if (m.go === m.at) m.go = null;
      else { m.fork = false; m.to = m.at + (m.go > m.at ? 1 : -1); return; }
    }
    if (m.side && Sn) {      // 枝道のマスにいる: ← → ↓ で、もとのマスへ戻る。決定で、寄り道のステージを始める
      if (I.hit.left || I.hit.right || (Sn.down ? I.hit.up : I.hit.down)) { m.sideMove = -1; m.moveT = 0; }      // 下へのびる枝道では、もどるのは ↑
      else if (Sn.down ? I.hit.down : I.hit.up) R.snd('deny');
      else if (ok && m.t > 24) {
        if (!sideOpen(C, Sn)) R.snd('deny');
        else { R.snd('start'); G.gaiFrom = null; R.startStage(Sn.stage, false, R.STAGES[Sn.stage].talk); }
      }
      return;
    }
    var Su = sidesFrom(C, m.at).filter(function (Q) { return Q.down ? I.hit.down : I.hit.up; })[0]; if (Su) { sideGo(C, m, Su); return; }      // もとのマスで ↑: 枝道へ（→ は、今までどおり次のマスへ）
    var dir = (I.hit.right || I.hit.up) ? 1 : (I.hit.left || I.hit.down) ? -1 : 0;
    if (dir) {
      m.fork = false;
      var k = m.at + dir, ci = m.ch || 0;
      if (k >= 0 && k <= max && k < C.NODE.length) m.to = k;
      else if (k >= C.NODE.length && nextOpen(ci)) { R.snd('select'); R.openMapCh(ci + 1, -1); }      // 章の最後のマスから先へ: 次の章のマップ
      else if (k < 0 && ci >= 2) { R.snd('select'); m.to = -1; }      // 第2章から第1章へは戻れない（帝国から追われているため。ユーザーの設定）      // 第3章・第4章の最初のマスから前へ: 道の入口（画面の外）まで歩いて、前の章のマップへ（着いたら上の m.to < 0。2026-12-07 までは、すぐに切りかえていた）
      else if (k < 0 && ci === 1) { R.snd('deny'); m.noBackT = 150; }      // 2026-12-07「第2から第1章に戻ろうとすると、メッセージ付きで戻れなくして」（帝国から追われているため）
      else R.snd('deny');
    }
    else if (ok && m.t > 24) {
      var st = stageAt(C, m.at);
      if (st === null) R.snd('deny');      // 準備中のマス
      else if (st === 0 && !G.introSeen && R.drawIntro) { R.snd('start'); G.introAfter = 0; G.state = 'intro'; G.stateT = 0; }      // つづきから来て、まだ序章を見ていないとき: ステージ1の前に序章（2026-12-02「プロローグがでない」）
      else { R.snd('start'); G.gaiFrom = m.at === C.GI ? (m.ch || 0) : null; R.startStage(st, false, R.STAGES[st].talk); }      // gaiFrom = 外伝のマスから始めた（終わったら、そのマスへ戻る。90_main.js・79_hime_escape.js）
    }
  };

  function diamond(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r); g.lineTo(x + r, y); g.lineTo(x, y + r); g.lineTo(x - r, y); g.closePath(); }
  function hero(g, who, x, y, face, run, ph, t, air) {
    if (!R.SPR || !R.SPR[who]) return;
    var f = air && R.SPR[who].jump ? R.frame(who, 'jump', 3) : run ? R.frame(who, 'run', Math.floor(ph / 4) % R.SPR[who].run.length) : R.frame(who, 'idle', 0);
    if (!f || !f.c) return;
    if (!run) y += Math.round(Math.sin(t * 0.08 + (who === 'aoi' ? 1.6 : 0)) * 1.5);
    g.save(); g.translate(Math.round(x), Math.round(y)); g.scale(face * 1.5, 1.5); g.imageSmoothingEnabled = true; g.imageSmoothingQuality = 'high';
    g.drawImage(f.c, -f.ox, -f.oy); g.restore();
  }

  R.drawMap = function (g) {
    var m = G.map; if (!m) return;
    var C = CH[m.ch || 0], day = !!C.day, LV = C.live ? R[C.live] : null, ink = day ? '#12304e' : '#0a0624', free = !!C.free, ND = C.ND, INFO = C.INFO, img = C.img;
    var uk = unl(C, m.ch || 0), t = m.t, k, p, lit = ND[Math.min(uk, ND.length - 1)], q, moving = m.to !== null || !!m.sideMove;
    var SO = sidesOf(C), Sn = sideNow(C, m), Sf = sideFrom(C, m.at);      // 開いている枝道（寄り道）の並び・二人が乗っている枝道・いまのマスから出る枝道
    function ring(pt, col, u) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = Math.max(0, 1 - u * 1.6); g.lineWidth = 6; g.strokeStyle = col; diamond(g, pt[0], pt[1], 40 + u * 240); g.stroke(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
    function ready(n) { return stageAt(C, n) !== null; }      // ステージのあるマスか（ないマスは「準備中」で水色）
    g.save();
    g.imageSmoothingEnabled = false;
    var tk0 = G.state === 'maptalk' && G.talk;      // 地図の上の会話: 名瀬（いまいるマス）へ寄せる。上の顔の帯と下の台詞の枠の間に、三人が見えるように
    if (tk0) {
      var zu = R.ease(Math.min(1, tk0.inT / 30)) * (tk0.outT >= 0 ? 1 - R.ease(Math.min(1, tk0.outT / 30)) : 1), zc = at(C, m.d), zz = 1 + 0.45 * zu;
      g.fillStyle = '#06142c'; g.fillRect(0, 0, 1920, 1080);
      g.translate(960 + (zc[0] - 960) * (1 - zu), 640 + (zc[1] - 640) * (1 - zu)); g.scale(zz, zz); g.translate(-zc[0], -zc[1]);
    }
    if (img && img.complete && img.naturalWidth) g.drawImage(img, 0, 0, 1920, 1080); else { g.fillStyle = day ? '#3f8fb4' : '#140a30'; g.fillRect(0, 0, 1920, 1080); }
    if (LV) LV.under(g, m, C);      // 動く物（第6章。62_map6.js）
    for (k = 0; k < C.PLACES.length; k++) {      // 地名（道のりやマスの下になるよう、先に描く）
      p = C.PLACES[k]; g.globalAlpha = 0.92;
      T(g, p[0], p[1], p[2], p[3], p[4], 'center', U.font, ink, 6);
      if (p[5]) T(g, p[5], p[1], p[2] + 25, 20, p[4], 'center', U.font, ink, 4);      // 英字の名前も、20 より小さくしない（2026-12-22）
      g.globalAlpha = 1;
    }
    // 道のり: 開いているところまでは光る線、その先は暗い点線
    g.lineCap = 'round'; g.lineJoin = 'round';
    function trace(d0, d1) { g.beginPath(); for (var d = d0; d <= d1 + 0.01; d += 6) { q = at(C, Math.min(d, d1)); if (d === d0) g.moveTo(q[0], q[1]); else g.lineTo(q[0], q[1]); } q = at(C, d1); g.lineTo(q[0], q[1]); }
    g.setLineDash([10, 16]); g.lineWidth = 5; g.strokeStyle = day ? 'rgba(28,24,72,.62)' : 'rgba(190,180,230,.35)'; trace(lit, ND[ND.length - 1]); g.stroke(); g.setLineDash([]);
    g.globalCompositeOperation = 'lighter';
    g.lineWidth = 22; g.strokeStyle = 'rgba(255,79,176,.16)'; trace(0, lit); g.stroke();
    g.globalCompositeOperation = 'source-over';
    g.lineWidth = 8; g.strokeStyle = '#1a0f3a'; trace(0, lit); g.stroke();
    var lg = g.createLinearGradient(C.grad[0], C.grad[1], C.grad[2], C.grad[3]); lg.addColorStop(0, PINK); lg.addColorStop(0.55, GOLD); lg.addColorStop(1, CYAN);
    g.lineWidth = 4; g.strokeStyle = lg; trace(0, lit); g.stroke();
    // 小さなマス
    for (k = 0; k < C.DOTS.length; k++) {
      p = at(C, C.DOTS[k]); var on = C.DOTS[k] <= lit + 0.01, pass = C.DOTS[k] <= m.d + 0.01;
      diamond(g, p[0], p[1], on ? 9 : 7); g.fillStyle = on ? (pass ? '#ffffff' : '#2a1a58') : '#1a1236'; g.fill();
      g.lineWidth = 3; g.strokeStyle = on ? (pass ? PINK : '#c9b8ff') : '#4a4270'; g.stroke();
    }
    SO.forEach(function (Sd) {      // 枝道の線と小さなマス（開いているときだけ見える）
      g.beginPath(); for (k = 0; k <= 24; k++) { q = atSide(Sd, Sd.total * k / 24); if (k) g.lineTo(q[0], q[1]); else g.moveTo(q[0], q[1]); }
      g.globalCompositeOperation = 'lighter'; g.lineWidth = 22; g.strokeStyle = 'rgba(255,154,74,.16)'; g.stroke(); g.globalCompositeOperation = 'source-over';
      g.lineWidth = 8; g.strokeStyle = '#1a0f3a'; g.stroke(); g.lineWidth = 4; g.strokeStyle = SIDEC; g.stroke();
      for (k = 0; k < Sd.DOTS.length; k++) {
        p = atSide(Sd, Sd.DOTS[k]); var spass = Sn === Sd && Sd.DOTS[k] <= m.sd + 0.01;
        diamond(g, p[0], p[1], 9); g.fillStyle = spass ? '#ffffff' : '#2a1a58'; g.fill(); g.lineWidth = 3; g.strokeStyle = spass ? SIDEC : '#ffd0a8'; g.stroke();
      }
    });
    // ステージのマス
    for (k = 0; k < C.NODE.length; k++) {
      p = at(C, ND[k]); var open = k <= uk, rank = ready(k) && G.ranks && G.ranks[C.stages[k]], here = !moving && !m.side && m.at === k, I2 = INFO[k];
      var col = !open ? '#5a5280' : rank ? GOLD : ready(k) ? PINK : '#7af3ff', r = 34 + (here ? 3 * Math.sin(t * 0.14) : 0);
      if (open) { g.globalCompositeOperation = 'lighter'; g.globalAlpha = here ? 0.5 + 0.2 * Math.sin(t * 0.14) : 0.25; diamond(g, p[0], p[1], r + 18); g.fillStyle = col; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }
      diamond(g, p[0], p[1], r); g.fillStyle = open ? '#1c0f44' : '#141030'; g.fill(); g.lineWidth = 6; g.strokeStyle = col; g.stroke();
      diamond(g, p[0], p[1], r - 9); g.lineWidth = 2; g.strokeStyle = open ? '#ffffff' : '#3a3460'; g.stroke();
      T(g, k === C.GI ? '外' : String(k + 1), p[0], p[1] + 14, 40, open ? '#ffffff' : '#6a6290', 'center', U.font, '#120a30', 6);
      if (rank) { g.fillStyle = '#120a30'; g.beginPath(); g.arc(p[0] + 34, p[1] - 32, 20, 0, PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke(); T(g, rank, p[0] + 34, p[1] - 21, 28, GOLD, 'center', U.font); }
      T(g, open ? I2.name : '？？？', p[0] + I2.dx, p[1] + I2.dy, 30, open ? '#ffffff' : '#8a82b0', 'center', U.font, '#120a30', 7);
    }
    SO.forEach(function (Sd) {      // 枝道のマス（寄り道）: 字は「寄」、色は朱（ほかのマス・外伝のマスと別）
      p = atSide(Sd, Sd.total); var srk = G.ranks && G.ranks[Sd.stage], shere = !moving && !!m.side && Sn === Sd, sr = 34 + (shere ? 3 * Math.sin(t * 0.14) : 0);
      g.globalCompositeOperation = 'lighter'; g.globalAlpha = shere ? 0.5 + 0.2 * Math.sin(t * 0.14) : 0.25; diamond(g, p[0], p[1], sr + 18); g.fillStyle = SIDEC; g.fill(); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
      diamond(g, p[0], p[1], sr); g.fillStyle = '#2a1020'; g.fill(); g.lineWidth = 6; g.strokeStyle = SIDEC; g.stroke();
      diamond(g, p[0], p[1], sr - 9); g.lineWidth = 2; g.strokeStyle = '#ffffff'; g.stroke();
      T(g, '寄', p[0], p[1] + 14, 40, '#ffffff', 'center', U.font, '#120a30', 6);
      var sbx = p[0] + 34 * (Sd.info.badge || 1);      // 評価の丸（と NEW の字）を出す側
      if (srk) { g.fillStyle = '#120a30'; g.beginPath(); g.arc(sbx, p[1] - 32, 20, 0, PI * 2); g.fill(); g.lineWidth = 3; g.strokeStyle = GOLD; g.stroke(); T(g, R.STAGES[Sd.stage].noRank ? '★' : srk, sbx, p[1] - 21, 28, GOLD, 'center', U.font); }      // noRank = 評価の無い寄り道（のぞいたら星の印）
      else T(g, 'NEW', sbx + 8 * (Sd.info.badge || 1), p[1] - 26 + Math.sin(t * 0.16) * 3, 22, SIDEC, 'center', U.font, '#120a30', 5);      // まだ遊んでいない寄り道
      T(g, Sd.info.name, p[0] + Sd.info.dx, p[1] + Sd.info.dy, 30, '#ffffff', 'center', U.font, '#120a30', 7);
    });
    // 新しい道が開いたときの光（開いたマスから輪が広がる）
    if (m.newT > 0 && m.wait <= 0) {
      var u = 1 - m.newT / 200; ring(at(C, ND[uk]), GOLD, u);
      if (m.fork && Sf) ring(atSide(Sf, Sf.total), SIDEC, u);      // 分かれ道: 枝道のマスにも輪
    }
    // 紅と蒼（蒼が少し後ろをついていく）
    var pk = Sn ? atSide(Sn, m.sd) : at(C, m.d), pa = Sn ? atSide(Sn, m.sd - 26 * (m.sideMove || 0)) : at(C, m.d - (moving ? 26 : 0));
    if (!moving) pa = [pk[0] - 46, pk[1] + 6];
    var falling = !!C.fall && m.to !== null && !m.sideMove && m.d < ND[0] - 0.5;      // 第6章: 空から落ちてくる（前の章へもどるときは、空へのぼっていく）
    if (falling) {
      pa = at(C, m.d - 40 * (m.to < 0 ? -1 : 1)); g.globalCompositeOperation = 'lighter';
      for (k = 0; k < 16; k++) { var fq = at(C, m.d - (8 + k * 9) * (m.to < 0 ? -1 : 1)); g.globalAlpha = 0.34 * (1 - k / 16); g.fillStyle = k % 2 ? '#ff9ab8' : '#a8dcff'; g.beginPath(); g.arc(fq[0] + Math.sin(k * 2.4 + t * 0.3) * 9, fq[1] - 60, 15 - k * 0.7, 0, PI * 2); g.fill(); }
      g.globalAlpha = 1; g.globalCompositeOperation = 'source-over';
    }
    if (!falling) { g.globalAlpha = 0.35; g.fillStyle = '#000000'; g.beginPath(); g.ellipse(pk[0], pk[1] - 30, 26, 6, 0, 0, PI * 2); g.fill(); g.globalAlpha = 1; }
    hero(g, 'aoi', pa[0], pa[1] - 30, moving ? m.face : 1, moving, m.moveT + 6, t, falling);
    hero(g, 'kurenai', pk[0], pk[1] - 30, moving ? m.face : 1, moving, m.moveT, t, falling);
    if (R.Honoka) R.Honoka.drawMap(g, m.ch || 0, pk, at(C, m.d + 34 * (m.to !== null && goalD(C, m) < m.d ? -1 : 1)), moving, moving ? m.face : 1, t);      // 第3章の案内役（39_honoka.js）。歩くときは二人の少し前
    if (G.state === 'maptalk') { g.restore(); return; }      // 地図の上の会話（ほのかとの出会い）: 題や説明の枠は出さない
    if (!moving && m.wait <= 0) {      // いまいるマスの上で、はずむ矢印
      var ay = pk[1] - 150 + Math.sin(t * 0.16) * 8;
      g.fillStyle = '#ffffff'; g.beginPath(); g.moveTo(pk[0] - 16, ay - 20); g.lineTo(pk[0] + 16, ay - 20); g.lineTo(pk[0], ay); g.closePath(); g.fill();
      g.lineWidth = 4; g.strokeStyle = m.side ? SIDEC : ready(m.at) ? PINK : '#7af3ff'; g.stroke();
    }
    if (LV && m.rew > 0) { LV.over(g, m); if (t < 24) { g.fillStyle = 'rgba(0,0,0,' + (1 - t / 24) + ')'; g.fillRect(0, 0, 1920, 1080); } g.restore(); return; }      // 第6章: 時の巻きもどし（題や説明の枠は、まだ出さない）
    if (LV) LV.ring(g, m, C);      // 第6章: 時の輪（四つのかけら）
    // 題（第1章は左上、第2章は右上。道とマスにかからない場所と幅）
    var bx = C.box[0], by = C.box[1];
    panel(g, bx, by, C.box[2], 118, 16, 'rgba(14,8,40,.82)', '#c9b8ff', 4);
    T(g, C.no, bx + 28, by + 54, 40, GOLD, 'left', U.font, '#120a30', 6);
    T(g, C.name, bx + 164, by + 54, 40, '#ffffff', 'left', U.font, '#120a30', 6);
    T(g, C.tag || 'REBELL ― 紅蒼交錯', bx + 30, by + 96, 26, C.tag ? '#ffe9b0' : '#ffb8e6', 'left', U.font, '#120a30', 5);
    // 操作の案内（題の枠の下。キー・指・パッドの、いま使っているほうの名前で出る。61_kit.js の U.keys と同じ見た目）
    var ci = m.ch || 0, KR = [['マスを移動', '← →', 'マスをさわる', '← →', '#e8e0ff']];
    if (ci >= 1) KR.push(['タイトルへ', 'Esc', 'Ⅱ', 'START', '#e8e0ff']);
    // 章をまたぐ案内（最後のマスから → で次の章、第3章の最初のマスから ← で前の章）
    if (!moving && m.side && Sn) KR.push([INFO[Sn.from].name + 'へもどる', '← →', '◀ ▶', '← →', SIDEC]);      // 枝道のマス
    else if (!moving && m.at === C.NODE.length - 1 && nextOpen(ci)) KR.push([CH[ci + 1].no + 'のマップへ', '→', '▶', '→', GOLD]);
    else if (!moving && m.at === 0 && ci >= 2) KR.push([CH[ci - 1].no + 'のマップへ', '←', '◀', '←', GOLD]);
    else if (!moving && Sf) sidesFrom(C, m.at).forEach(function (Q, i, L) { var na = L.length > 1 ? Q.info.name + 'へ' : '寄り道へ'; KR.push(Q.down ? [na, '↓', '▼', '↓', SIDEC] : [na, '↑', '▲', '↑', SIDEC]); });      // 2 本ある時は、名前で言う      // 枝道のもとのマス
    var kw = 400, kl = R.input.touchOn ? 46 : 40, kp = R.input.touchOn ? 28 : 24, kx = C.hint[2] === 'right' ? bx + C.box[2] - kw : bx, ky = by + 130, kh = KR.length * kl + 20;
    panel(g, kx, ky, kw, kh, 14, 'rgba(14,8,40,.74)', 'rgba(201,184,255,.7)', 3);
    for (k = 0; k < KR.length; k++) { var kb = ky + 10 + kl * k + kl / 2 + kp * 0.36; T(g, KR[k][0], kx + 22, kb, kp, KR[k][4], 'left', U.font, '#120a30', 5); U.capRow(g, KR[k][R.input.touchOn ? 2 : R.input.usePad ? 3 : 1], kx + kw - 20, kb, kp - 2, '#7af3ff'); }
    m.codeAt = [C.hint[2] === 'right' ? bx + C.box[2] : bx, ky + kh + 14, C.hint[2]];      // 「つづきコード」のボタン（64_save.js）は、この下
    // 下: いまいる（向かっている）ステージ
    var s = m.to !== null && m.to >= 0 ? m.to : m.at, rd = ready(s), S = rd ? R.STAGES[C.stages[s]] : INFO[s], rk = rd && G.ranks && G.ranks[C.stages[s]], inf = INFO[s];
    var sInfo = !!Sn && (!!m.side || m.sideMove > 0);      // 枝道のマスにいる・向かっている: 寄り道の説明を出す
    if (sInfo) { inf = Sn.info; rd = true; S = R.STAGES[Sn.stage]; rk = G.ranks && G.ranks[Sn.stage]; }
    var ix = C.info[0], iy = C.info[1], iw = C.info[2], ih = C.info[3], rx = ix + iw - 42, lines = [].concat(inf.desc);
    panel(g, ix, iy, iw, ih, 18, 'rgba(14,8,40,.88)', sInfo ? SIDEC : rk ? GOLD : rd ? PINK : '#7af3ff', 5);
    // 題: 右はしの NEW ! / CLEAR・RANK / 準備中 にかからない幅に収める（長い題は字を小さく。第5話「開聞岳　薩摩富士を駆けのぼれ」が NEW ! と重なっていた）
    var tsz = 46, tmax = rx - 200 - (ix + 40); g.font = tsz + 'px ' + U.font; var tw = g.measureText(S.title).width;
    if (tw > tmax) tsz = Math.max(30, Math.floor(tsz * tmax / tw));
    T(g, S.title, ix + 40, iy + 58, tsz, '#ffffff', 'left', U.font, '#120a30', 6);
    T(g, S.sub, ix + 42, iy + 92, 22, '#b8b0e0', 'left', U.font);
    for (k = 0; k < lines.length; k++) T(g, lines[k], ix + 42, iy + 134 + k * 36, 27, '#ffe8f6', 'left', U.font, '#120a30', 4);
    if (!rd) T(g, '準備中', rx, iy + 62, 34, '#7af3ff', 'right', U.font, '#120a30', 6);
    else if (rk && S.noRank) T(g, '何度でも', rx, iy + 62, 38, GOLD, 'right', U.font, '#120a30', 6);      // 評価の無い寄り道（ふたつの月の広場）
    else if (rk) { T(g, 'CLEAR', rx, iy + 42, 26, GOLD, 'right', U.font, '#120a30', 5); T(g, 'RANK ' + rk, rx, iy + 86, 44, GOLD, 'right', U.font, '#120a30', 6); }
    else if ((t >> 4) % 2) T(g, 'NEW !', rx, iy + 66, 40, PINK, 'right', U.font, '#120a30', 6);
    if (!moving && m.wait <= 0 && rd && (t >> 5) % 2 === 0) { if (R.input.touchOn) T(g, 'ここをさわって 出発', rx, iy + ih - 16, 28, '#ffffff', 'right', U.font, '#120a30', 5); else { var gk = R.input.usePad ? 'A' : 'Enter / Space', gw = U.capRow(g, gk, rx, iy + ih - 20, 24, '#7af3ff'); T(g, '出発', rx - gw - 14, iy + ih - 19, 28, '#ffffff', 'right', U.font, '#120a30', 5); } }
    if (m.noBackT > 0) {      // 第2章の最初のマスで ←: 第1章へは戻れない（帝国から追われている）
      var na = Math.min(1, m.noBackT / 20, (150 - m.noBackT) / 8);
      g.globalAlpha = na; panel(g, 460, 430, 1000, 170, 18, 'rgba(14,8,40,.92)', '#ff6a8a', 5);
      T(g, '帝国の追っ手が、鹿児島市を見張っている。', 960, 500, 40, '#ffffff', 'center', U.font, '#120a30', 6);
      T(g, 'いまは、第1章へは戻れない。', 960, 562, 36, '#ff9ab8', 'center', U.font, '#120a30', 6);
      g.globalAlpha = 1;
    }
    if (m.fork && Sf && !moving && m.wait <= 0) {      // 分かれ道の案内（どちらかへ動くまで出しておく）
      var fk = Sf.forkAt || [C.newAt[0], C.newAt[1] + 68];      // ほかのマスを隠さない場所（章ごとに決める）
      panel(g, fk[0] - 350, fk[1] - 38, 700, 76, 16, 'rgba(14,8,40,.88)', SIDEC, 4);
      T(g, '→ ： ' + INFO[Sf.from + 1].name + 'へ', fk[0] - 170, fk[1] + 14, 38, '#ffffff', 'center', U.font, '#120a30', 6);
      T(g, (Sf.down ? '↓' : '↑') + ' ： 寄り道へ', fk[0] + 170, fk[1] + 14, 38, SIDEC, 'center', U.font, '#120a30', 6);
    }
    if (m.newT > 0 && m.wait <= 0 && m.newT > 60) T(g, '新しい道が開いた！', C.newAt[0], C.newAt[1], 54, (t >> 3) % 2 ? '#ffffff' : GOLD, 'center', U.font, '#120a30', 9);
    if (t < 24) { g.fillStyle = 'rgba(0,0,0,' + (1 - t / 24) + ')'; g.fillRect(0, 0, 1920, 1080); }      // 暗い画面から現れる
    g.restore();
  };
  R.MAP_DEBUG = { CH: CH, ND: CH[0].ND, at: function (d) { return at(CH[0], d); } };
})();
