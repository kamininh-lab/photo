// ===== esc_hime_face.js =====

// ============================================================
//  esc_hime_face.js : 主人公の顔の絵を、数値から描く（2026-12-31）
//  ・もとは、姫の 3D モデルを見て回せるページの顔（3D モデルの 作成用/台本 の view/face.js と view/face_hime.js）。その 2 つを、そのままつないだもの
//    顔を直すときは、もとの 2 つを直してから、同じようにつなぎ直す（ここだけ直すと、見て回せるページの顔とずれる）
//  ・FACE.draw（顔）と FACE.drawOver（前髪に透ける まゆと まつげ）を、esc_hime.js が、表情が変わるときと まばたきのときだけ呼ぶ
// ============================================================
// 紅と蒼の顔の絵を描く（canvas 2D）。単位は mm。x = 顔のまん中から本人の左へ、y = あごの先から上へ。目と目の間 = 100。
// モデルに焼きこむ表情も、表示ページのまばたき・表情の切りかえも、この 1 つのファイルで描く。  FACE.use('kurenai' | 'aoi') で人を選ぶ
(function (root) {
  'use strict';
  var F = {}; root.FACE = F;
  F.W = 210; F.Y0 = -5;                                            // 絵の範囲：横 210mm、下端 = あごの先の 5mm 下
  // ---- 二人の形と色。目の点は [外（目じり）へ +, 上へ +]、目がしら → 目じりの順 ----
  F.WHO = {
    kurenai: { whr: 1, top: 60,
      SKIN: '#fdcdbd', E: 112, x: 50, lineC: '#5a2430',
      U: [[-22.8, 6.2], [-16.6, 13.0], [-8.0, 17.8], [2.0, 19.5], [12.0, 17.8], [20.6, 11.8], [26.8, 0.8]],       // 上まぶた（目の開いている所の上のふち）
      L: [[-22.8, 6.2], [-20.8, -6.4], [-13.4, -15.2], [-1.0, -18.4], [12.4, -17.6], [22.4, -10.8], [26.8, 0.8]],  // 下まぶた（線は引かない）
      C: [[-23.0, -4.6], [-15.0, -10.4], [-6, -13.6], [4, -14.6], [14.0, -13.4], [23.2, -9.0], [31.0, -2.4]],   // 閉じた線
      H: [[-23.0, -9.4], [-15.4, -1.8], [-6, 3.2], [4, 4.7], [14.0, 2.6], [23.2, -3.2], [31.0, -10.4]],             // にっこり閉じた線
      rx: 17.0, ry: 20.8, iy: 0.8, ix: -2.4,
      lash: [[0, 0.7, 0.2], [0.10, 1.9, 0.3], [0.28, 4.0, 0.3], [0.50, 4.7, 0.3], [0.70, 4.8, 0.4], [0.86, 4.9, 0.5], [1, 4.4, 0.9]], wj: 0.90, tail: [-26.8, 1.0],
      wing: [[34.4, -1.2], [29.6, -5.0], [20.8, -12.6], [25.4, -6.4]], lashC: ['#4a1c1e', '#1c0c14', '#160910', '#2c1016'],
      spike: [[0.79, 5.4, 1.6, 1.0]],
      low: [[0.68, 1.0, -1.5], [0.74, 1.7, -1.4]], lowC: '#8a4440', lid: 8.0, fold: [[-24.0, 21.6], [-17.0, 27.0], [-7.0, 30.0], [5.0, 29.4], [17.0, 25.4]], foldW: 0.95, foldC: '126,54,48',
      white: ['#f7eef1', '#b9a9bb'], shy: 5.2,
      iris: { rim: '#2a0e46', top: '#2c1560', a: '#5a2f9e', b: '#8f50c6', c: '#e08fdc', d: '#f6b4e6', pu: '#35105a', ring: 'rgba(58,18,100,0.0)', ray: '214,160,246', hot: 'rgba(255,196,240,0.95)', cell: 0 },
      brow: { p: [[-24.2, 54.4], [-14, 59.0], [-3, 60.2], [9.8, 55.6], [23.0, 44.2]], w: [0.6, 2.8, 3.2, 2.4, 0.6], c: '#7c3324' },
      my: 49.5, ny: 26, mouthC: '#6e2a2c', lip: 0, blush: '244,104,98', nose: 1.25
    },
    aoi: { whr: 0.42, top: 82,
      SKIN: '#fbd3ce', E: 110, x: 50, lineC: '#4a2440',
      U: [[-24.4, 3.2], [-17.4, 7.6], [-9.2, 10.2], [0.2, 11.0], [9.0, 10.0], [15.6, 7.0], [19.4, 3.4]],
      L: [[-24.4, 3.2], [-24.2, -8.0], [-16.8, -15.6], [-3.0, -17.8], [7.2, -16.8], [14.6, -9.6], [19.4, 3.4]],
      C: [[-24.0, -5.0], [-15.6, -9.4], [-6.6, -11.8], [2.4, -12.4], [11.8, -11.0], [20.2, -7.4], [27.4, -2.0]],
      H: [[-24.0, -7.2], [-16, -1.2], [-7, 3.0], [2.4, 4.2], [11.8, 2.2], [20.2, -2.4], [27.4, -8.4]],
      rx: 14.2, ry: 15.6, iy: -3.0, ix: -2.2,
      lash: [[0, 0.8, 0.3], [0.10, 2.6, 0.4], [0.26, 5.2, 0.4], [0.50, 6.6, 0.4], [0.74, 7.0, 0.5], [0.90, 7.0, 0.8], [1, 5.6, 1.0]], wj: 0.86, tail: [-30.4, -2.0],
      wing: [[31.4, 9.4], [25.4, 5.2], [12.8, -10.4], [17.4, -2.6]], lashC: ['#2a1220', '#120b16', '#1a0d14', '#6a2a24'],
      spike: [[0.03, -5.0, -3.0, 0.7], [0.08, -5.4, -0.4, 0.7], [0.15, -4.4, 1.6, 0.8], [0.62, 4.6, 3.8, 0.9], [0.84, 6.0, 3.6, 1.0]],
      low: [[0.33, -0.6, -1.9], [0.58, 0.8, -2.3], [0.68, 2.0, -1.8], [0.77, 2.4, -1.6], [0.86, 2.0, -1.4]], lowC: '#1c1018', lid: 7.6, fold: [[-28.0, 16.2], [-19, 19.6], [-8, 20.8], [3, 20.4], [13, 19.0]], foldW: 0.62, foldC: '66,34,48', crease: [[-30.8, 9.4], [-26.0, 13.4], [-20.4, 18.4]],
      white: ['#eaf0fa', '#9ba6c2'], shy: 4.6,
      iris: { rim: '#0d1444', top: '#1d2f8c', a: '#2f5fd0', b: '#5a9cf0', c: '#9fd2ff', d: '#e2f3ff', pu: '#0b1444', ring: 'rgba(14,30,104,0.75)', ray: '206,236,255', hot: 'rgba(232,247,255,0.97)', cell: 1 },
      brow: { p: [[-34.5, 30.2], [-23, 35.2], [-7, 37.2], [11, 36.4], [33.0, 31.4]], w: [0.4, 3.1, 3.3, 2.1, 0.4], c: '#2f3c92', o: '#10163f' },
      my: 43, ny: 27, mouthC: '#4a1c2c', lip: 1, blush: '232,96,116', nose: 1.1
    }
  };
  // ---- 表情。open 目の開き / low 下まぶたの上がり / tilt 上まぶたの傾き(+ = きりっと) / arc 閉じた目の弧(1 = にっこり) / gx, gy 目線(mm、+x = 本人の左)
  //      is ひとみの大きさ / by まゆの高さ / ba まゆの角度(+ = 内がわが下がる) / bb まゆの丸み / mw 口の幅 / mc 口角(+ = 上がる) / mo 口の開き / ma 左右の差 / bl ほお / tear なみだ / kira 目の光
  //      目 … flat 上まぶたを平らに（じと目） / tight ＞＜ / wh 白目 / guru うず / hl 目の光(0 で消える) / glw 目が光る / hrt ハート / hosi 星 / uru うるうる / uw うるうる・うずの動き（位相）
  //      まゆ … bR, bRa 右のまゆだけの高さと角度の差 / knit みけんに寄せる
  //      口 … mx 左右のずれ / rnd 丸い口 / sq 横に引いた四角い口（いたみ・泣き声） / tk 歯を食いしばる・歯を見せて笑う / cat ω / tg 舌, tgx 舌の場所 / wav 波うつ / dro よだれ / puf ほおをふくらませる
  //      顔 … run ほおを流れるなみだ(0〜1 = 長さ), runR 右だけ / swt 汗 / bls ほおの斜線 / shd 青ざめる / lin ほおに走る光の線
  F.DEF = { open: 0.96, openR: null, low: 0, tilt: 0, arc: 0, gx: 0, gy: 0, is: 1, by: 0, ba: 0, bb: 1, mw: 40, mc: 0.7, mo: 0, ma: 0, my: 0, bl: 0.6, tear: 0, kira: 0, mt: 1,
    flat: 0, tight: 0, wh: 0, guru: 0, hl: 1, glw: 0, hrt: 0, hosi: 0, uru: 0, uw: 0, bR: 0, bRa: 0, knit: 0, mx: 0, rnd: 0, sq: 0, tk: 0, cat: 0, tg: 0, tgx: 0, wav: 0, dro: 0, puf: 0, run: 0, runR: null, swt: 0, bls: 0, shd: 0, lin: 0, drk: 0 };
  F.SETS = {
    kurenai: {
      normal: { label: 'いつもの笑顔', mw: 45, mc: 0.86 },
      smile: { label: 'にこっ', open: 0.90, low: 0.30, by: 2, ba: -3, mw: 46, mc: 1.0, bl: 0.85 },
      laugh: { label: 'わあい！', open: 0.98, low: 0.12, by: 4, ba: -4, mw: 50, mc: 0.9, mo: 0.95, bl: 0.95, kira: 1 },
      happy: { label: 'にっこり（目をつむる）', open: 0, arc: 1, by: 2.5, ba: -4, mw: 48, mc: 0.9, mo: 0.80, bl: 1 },
      wink: { label: 'ウインク', open: 0.96, openR: 0, arc: 1, by: 2.5, ba: -3, mw: 44, mc: 1.0, mo: 0.42, ma: 0.25, bl: 0.9 },
      joy: { label: 'やったあ！', open: 0, arc: 1, by: 7, ba: -7, mw: 50, mc: 0.9, mo: 1.12, bl: 1.25, bls: 0.6 },
      gentle: { label: 'ふわっと', open: 0.60, low: 0.36, tilt: -0.10, by: 3, ba: -7, mw: 34, mc: 0.85, ma: 0.15, bl: 1.0 },
      proud: { label: 'へへんっ', open: 0.78, tilt: 0.55, low: 0.28, by: -14, ba: 17, bR: -7, bRa: 10, tk: 1, mo: 0.42, mw: 48, mc: 1.0, ma: 0.25, bl: 0.8, swt: 0.55, bb: 0.4, knit: 0.3 },
      smirk: { label: 'にやり', open: 0.66, tilt: 0.45, low: 0.32, by: -9, ba: 14, bR: 11, bRa: -14, mw: 40, mc: 0.85, ma: 0.95, bl: 0.6, bb: 0.5 },
      melt: { label: 'えへへぇ', open: 0, arc: 1, by: 6, ba: -13, mw: 42, mc: 0.9, mo: 0.72, bl: 1.5, bls: 1, swt: 0.4 },
      sparkle: { label: 'きらきら', open: 1.14, hosi: 1, uru: 0.5, by: 10, ba: -6, mw: 36, mc: 0.95, mo: 0.62, bl: 1.2 },
      love: { label: 'だいすき！', open: 1.06, hrt: 1, by: 8, ba: -7, mw: 38, mc: 0.95, mo: 0.66, bl: 1.5, bls: 0.6 },
      serious: { label: 'まけないよ！', open: 0.90, tilt: 0.62, by: -13, ba: 21, bb: 0.35, mw: 34, mc: 0.20, bl: 0.5, knit: 0.3 },
      shout: { label: 'いっけえー！', open: 0.98, tilt: 0.65, by: -12, ba: 23, bb: 0.3, mw: 46, mc: 0.35, mo: 1.0, bl: 0.6, knit: 0.4 },
      angry: { label: 'おこったぞ！', open: 0.84, tilt: 1.55, low: 0.25, is: 0.94, by: -27, ba: 33, bb: 0.12, knit: 1, tk: 1, sq: 0.35, mo: 0.36, mw: 34, mc: -0.10, ma: 0.5, mx: 1.5, bl: 0.5 },
      focus: { label: '集中……', open: 0.62, tilt: 1.2, low: 0.15, by: -27, ba: 27, bb: 0.15, knit: 0.8, mw: 23, mc: -0.32, bl: 0.35, swt: 0.6 },
      resolve: { label: 'きめた', open: 0.86, tilt: 0.42, gx: 2.5, gy: 4, by: -15, ba: 17, bb: 0.4, uru: 0.9, mw: 20, mc: -0.05, bl: 0.45, knit: 0.3 },
      roar: { label: 'うおおおおっ！！', open: 0.94, tilt: 1.4, is: 0.80, by: -27, ba: 34, bb: 0.12, knit: 1, sq: 0.45, mo: 1.22, mw: 50, mc: 0.10, bl: 0.7 },
      awaken: { label: '覚醒', open: 0.92, tilt: 1.0, glw: 1, by: -22, ba: 26, bb: 0.2, knit: 0.5, mw: 24, mc: 0.0, mo: 0.24, bl: 0.35 },
      surprise: { label: 'ええっ！？', open: 1.16, is: 0.80, by: 11, ba: -5, bb: 1.4, mw: 22, mc: -0.1, mo: 0.75, bl: 0.6 },
      startle: { label: 'うええええっ！！', open: 1.24, is: 0.56, by: 17, ba: -7, bb: 1.5, rnd: 0.55, mo: 1.12, mw: 27, mc: -0.1, bl: 0.5, swt: 1 },
      dots: { label: '点になる目', open: 1.22, is: 0.30, by: 14, ba: -8, bb: 1.3, rnd: 0.9, mo: 0.44, mw: 15, mt: 0, bl: 0.35, swt: 0.7 },
      hatena: { label: 'ん？', open: 1.08, gx: -5, gy: 6, is: 0.88, by: 9, ba: -4, bR: 4, bRa: -7, rnd: 1, mo: 0.24, mw: 9, mt: 0, bl: 0.55 },
      trouble: { label: 'えーっと……', open: 0.94, gx: -6, gy: 4.5, by: 5, ba: -17, rnd: 0.4, mo: 0.24, mw: 17, mc: -0.3, mt: 0, bl: 0.5, swt: 1 },
      awkward: { label: 'あはは……', open: 0.50, low: 0.28, tilt: -0.45, gx: 4.5, gy: -2, by: 2, ba: -18, tk: 1, mo: 0.30, mw: 36, mc: 0.75, bl: 0.9, swt: 1 },
      relief: { label: 'ほっ', open: 0, arc: 0.25, by: 4, ba: -12, mo: 0.24, mw: 24, mc: 0.65, mt: 0, bl: 0.95 },
      shy: { label: 'てれてれ', open: 0.72, low: 0.18, tilt: -0.30, gx: 4.5, gy: -4, by: 1, ba: -11, mw: 26, mc: 0.45, bl: 1.6, bls: 0.6 },
      bashful: { label: 'もじもじ', open: 0.58, low: 0.30, tilt: -0.40, gx: 6.5, gy: -1.5, uru: 0.6, by: 2, ba: -18, wav: 0.35, mo: 0.3, mw: 30, mc: 0.55, bl: 1.6, bls: 1.3, swt: 0.8 },
      pout: { label: 'ぷんぷん', open: 0.76, tilt: 0.55, gx: -5.5, by: -19, ba: 23, bb: 0.35, puf: 1, mw: 12, mc: -0.75, bl: 1.5, bls: 0.5, knit: 0.4 },
      sad: { label: 'しょんぼり', open: 0.68, tilt: -0.65, gx: 1, gy: -4, by: 2, ba: -19, bb: 0.7, uru: 0.4, mw: 26, mc: -0.75, bl: 0.45 },
      cry: { label: 'ぐすん（なみだ）', open: 0, arc: -0.25, by: 0.5, ba: -19, bb: 0.6, knit: 0.4, mw: 28, mc: -0.75, wav: 0.6, bl: 1.0, tear: 1, run: 0.55 },
      weep: { label: 'ぽろぽろ', open: 0.60, tilt: -0.60, low: 0.22, gx: 3, gy: -3, by: 2, ba: -21, bb: 0.6, knit: 0.6, uru: 1, tear: 1, run: 1, mw: 25, mc: -0.80, wav: 0.7, bl: 1.0 },
      wail: { label: 'うわーん！', open: 0, arc: -0.7, by: -4, ba: -20, bb: 0.5, knit: 0.8, sq: 0.8, mo: 1.05, mw: 42, mc: -0.5, tear: 1, run: 1, bl: 1.2, bls: 0.5 },
      kuyashi: { label: 'くやしい……！', open: 0.62, openR: 0, arc: -0.8, tilt: 0.05, low: 0.30, gy: 2, by: -14, ba: -6, bRa: 30, bb: 0.5, knit: 1, uru: 1, tear: 1, run: 1, runR: 0.25, tk: 1, sq: 1, mo: 0.42, mw: 38, mc: -0.5, bl: 0.9, bR: -10 },
      pain: { label: 'いたっ！', open: 0.0, arc: -0.8, by: -29, ba: 25, bb: 0.2, knit: 1, sq: 0.9, mo: 0.62, mw: 38, mc: -0.5, bl: 0.7, swt: 1 },
      tight: { label: '＞＜', tight: 1, by: 3, ba: -5, wav: 1, mw: 30, mc: -0.1, bl: 1.2, bls: 0.6, swt: 0.8 },
      despair: { label: 'がーん', open: 1.12, is: 0.50, hl: 0, by: 7, ba: -17, shd: 1, sq: 0.6, mo: 0.66, mw: 30, mc: -0.4, mt: 0, bl: 0, swt: 1 },
      blank: { label: 'ほけー', wh: 1, open: 1, by: 12, ba: -4, bb: 1.3, rnd: 1, mo: 0.26, mw: 9, mt: 0, bl: 0.35 },
      goofy: { label: 'べろべろばー', wh: 1, open: 1, low: 1, by: 12, ba: -6, bR: -5, cat: 1, tg: 1.35, mw: 44, bl: 1.1 },
      hungry: { label: 'おなかすいたぁ', open: 1.02, gx: 3, gy: 7, is: 0.92, uru: 0.5, by: 9, ba: -7, rnd: 0.85, mo: 0.80, mw: 22, mt: 0, dro: 1, bl: 0.8 },
      jito: { label: 'じとー', open: 0.52, flat: 1, gx: -4.5, by: -4, ba: 1, bb: 0.4, mw: 21, mc: -0.35, bl: 0.3 },
      sleepy: { label: 'ねむねむ', open: 0.32, openR: 0.18, tilt: -0.30, by: 7, ba: -8, hl: 0.4, rnd: 0.6, mo: 0.22, mw: 14, mt: 0, dro: 0.6, bl: 0.9 },
      yawn: { label: 'ふわぁ……', open: 0, arc: -0.30, by: 9, ba: -13, rnd: 0.80, mo: 1.02, mw: 29, mt: 0, tear: 1, bl: 0.8, my: 2 },
      dizzy: { label: 'ぐるぐる', open: 1.04, guru: 1, by: 8, ba: -14, wav: 1.3, mo: 0, mw: 30, mc: -0.15, mt: 0, bl: 0.6, swt: 1 },
      calm: { label: 'しずかに目を閉じる', open: 0, by: -1.5, ba: 3, bb: 0.8, mw: 28, mc: 0.02, bl: 0.45 },
      puff: { label: 'いき、とめてる', open: 1.0, by: 4, ba: -3, puf: 1, mw: 11, mc: -0.2, bl: 1.2 },
      chew: { label: 'もぐもぐ', open: 0.70, low: 0.50, by: 5, ba: -5, puf: 1, wav: 0.35, mw: 15, mc: 0.7, bl: 1.25 },
      closed: { label: '目を閉じる', open: 0, mc: 0.6 }
    },
    aoi: {
      normal: { label: 'おだやか', open: 0.86, mw: 34, mc: 0.30 },
      smile: { label: 'ふふっ', open: 0.74, low: 0.32, by: 1.5, ba: -4, mw: 40, mc: 0.95, bl: 0.85 },
      laugh: { label: 'うれしい！', open: 0.92, low: 0.16, by: 3, ba: -5, mw: 38, mc: 0.9, mo: 0.62, bl: 0.95, kira: 1 },
      happy: { label: 'にこにこ（目をつむる）', open: 0, arc: 1, by: 2, ba: -5, mw: 38, mc: 0.95, bl: 1 },
      wink: { label: 'ウインク', open: 0.92, openR: 0, arc: 1, by: 2, ba: -3, mw: 36, mc: 0.95, ma: 0.25, bl: 0.9 },
      joy: { label: 'あははっ', open: 0, arc: 1, by: 4, ba: -7, mw: 40, mc: 0.92, mo: 0.92, bl: 1.2, bls: 0.5 },
      gentle: { label: 'やさしいまなざし', open: 0.56, low: 0.34, gx: 1.5, by: 2, ba: -6, mw: 34, mc: 0.85, bl: 0.9 },
      proud: { label: 'まかせて', open: 0.64, tilt: 0.35, low: 0.25, by: -1, ba: 5, bR: 3, bRa: -5, mw: 36, mc: 0.80, ma: 0.5, bl: 0.7 },
      smirk: { label: 'ひみつ、だよ', open: 0.58, low: 0.30, gx: -4, by: 1, ba: -2, bR: 4, bRa: -6, mw: 26, mc: 0.9, ma: 0.6, bl: 0.9 },
      melt: { label: 'しあわせ……', open: 0, arc: 0.8, by: 3, ba: -13, mw: 34, mc: 0.9, bl: 1.5, bls: 1 },
      sparkle: { label: 'きらきら', open: 1.16, hosi: 1, uru: 0.5, by: 7, ba: -6, mw: 24, mc: 0.7, mo: 0.42, bl: 1.2 },
      love: { label: 'だいすき', open: 1.04, hrt: 1, by: 5, ba: -8, mw: 28, mc: 0.9, mo: 0.36, bl: 1.6, bls: 0.8 },
      serious: { label: '集中', open: 0.82, tilt: 0.55, by: -6, ba: 11, bb: 0.6, mw: 28, mc: 0.0, bl: 0.45 },
      shout: { label: 'はああっ！', open: 0.94, tilt: 0.60, by: -5, ba: 14, bb: 0.5, mw: 34, mc: 0.15, mo: 0.80, bl: 0.5 },
      angry: { label: 'ゆるさない', open: 0.80, tilt: 1.2, low: 0.18, is: 0.94, by: -9, ba: 17, bb: 0.5, knit: 0.9, sq: 0.30, mo: 0.42, mw: 25, mc: -0.15, ma: 0.4, bl: 0.45 },
      focus: { label: '見きわめる', open: 0.56, tilt: 0.75, low: 0.12, by: -8, ba: 10, bb: 0.5, knit: 0.5, mw: 22, mc: -0.12, bl: 0.35 },
      resolve: { label: '決意', open: 0.84, tilt: 0.35, gx: -2.5, gy: 3.5, by: -4, ba: 8, bb: 0.7, uru: 0.9, mw: 20, mc: 0.0, bl: 0.4 },
      roar: { label: 'はああああっ！！', open: 0.96, tilt: 0.90, is: 0.82, by: -9, ba: 18, bb: 0.4, knit: 1, sq: 0.35, mo: 1.12, mw: 40, mc: 0.05, bl: 0.6 },
      awaken: { label: '覚醒（闘志）', open: 0.90, tilt: 0.80, glw: 1, lin: 1, by: -8, ba: 15, bb: 0.5, knit: 0.6, mw: 22, mc: -0.05, mo: 0.26, bl: 0.3 },
      surprise: { label: 'えっ……？', open: 1.20, is: 0.82, by: 8, ba: -6, bb: 1.3, mw: 18, mc: -0.05, mo: 0.55, bl: 0.6 },
      startle: { label: 'ええっ！！', open: 1.26, is: 0.58, by: 11, ba: -9, bb: 1.4, rnd: 0.6, mo: 0.90, mw: 21, mc: -0.1, bl: 0.5, swt: 1 },
      dots: { label: '点になる目', open: 1.26, is: 0.32, by: 10, ba: -8, bb: 1.3, rnd: 0.9, mo: 0.52, mw: 14, mt: 0, bl: 0.35, swt: 0.5 },
      hatena: { label: 'なんだろう？', open: 1.02, gx: 4.5, gy: 5, is: 0.92, by: 6, ba: -5, bR: 3, bRa: -5, rnd: 1, mo: 0.26, mw: 8, mt: 0, bl: 0.7 },
      trouble: { label: 'どうしよう……', open: 0.92, gx: 5, gy: 4, by: 4, ba: -18, rnd: 0.4, mo: 0.28, mw: 15, mc: -0.25, mt: 0, bl: 0.5, swt: 1 },
      awkward: { label: 'えっと、うん……', open: 0.48, low: 0.26, tilt: -0.35, gx: -4.5, gy: -2, by: 2, ba: -17, mw: 28, mc: 0.55, wav: 0.4, bl: 0.9, swt: 1 },
      relief: { label: 'よかった……', open: 0, arc: 0.25, by: 3, ba: -11, mo: 0.26, mw: 25, mc: 0.7, mt: 0, bl: 0.9 },
      shy: { label: 'はずかしい……', open: 0.62, low: 0.20, tilt: -0.30, gx: -4.5, gy: -4.5, by: 0.5, ba: -13, mw: 22, mc: 0.40, bl: 1.6, bls: 0.7 },
      bashful: { label: '目を合わせられない', open: 0.46, low: 0.28, tilt: -0.35, gx: -6, gy: -3.5, uru: 0.6, by: 1, ba: -18, wav: 0.6, mw: 24, mc: 0.45, bl: 1.6, bls: 1.3, swt: 0.5 },
      pout: { label: 'むう……', open: 0.68, tilt: 0.30, gx: 5.5, gy: -1, by: -4, ba: 8, bb: 0.7, puf: 0.8, mw: 11, mc: -0.6, bl: 1.4, bls: 0.5 },
      sad: { label: 'かなしい', open: 0.60, tilt: -0.60, gx: -1, gy: -4, by: 0.5, ba: -18, bb: 0.7, uru: 0.6, mw: 23, mc: -0.60, bl: 0.4, tear: 1 },
      cry: { label: 'なみだ……', open: 0, by: 0, ba: -18, bb: 0.7, knit: 0.4, mw: 22, mc: -0.62, wav: 0.4, bl: 0.8, tear: 1, run: 0.55 },
      weep: { label: '止まらないなみだ', open: 0.48, tilt: -0.50, low: 0.20, gy: -4, by: 0, ba: -20, bb: 0.6, knit: 0.6, uru: 1, tear: 1, run: 1, mw: 21, mc: -0.70, wav: 0.6, bl: 1.0 },
      wail: { label: '声をあげて泣く', open: 0, arc: -0.55, by: 1, ba: -21, bb: 0.5, knit: 0.8, sq: 0.7, mo: 0.80, mw: 30, mc: -0.45, tear: 1, run: 1, bl: 1.1, bls: 0.4 },
      kuyashi: { label: 'くやしい……', open: 0.52, openR: 0.40, tilt: -0.10, low: 0.30, gy: -3, by: -4, ba: -6, bb: 0.5, knit: 1, uru: 1, tear: 1, run: 0.8, runR: 0.4, tk: 1, sq: 0.9, mo: 0.36, mw: 27, mc: -0.5, bl: 0.8 },
      pain: { label: 'くっ……', open: 0.0, arc: -0.65, by: -5, ba: 14, bb: 0.4, knit: 1, sq: 0.8, mo: 0.46, mw: 30, mc: -0.45, bl: 0.7, swt: 1 },
      tight: { label: '＞＜', tight: 1, by: 2, ba: -7, wav: 0.9, mw: 24, mc: -0.1, bl: 1.2, bls: 0.6, swt: 0.8 },
      despair: { label: 'そんな……', open: 1.14, is: 0.52, hl: 0, by: 5, ba: -17, shd: 1, sq: 0.4, mo: 0.50, mw: 20, mc: -0.3, mt: 0, bl: 0, swt: 1 },
      blank: { label: 'ぽけー', wh: 1, open: 1.10, gx: 2, gy: 3, by: 9, ba: -5, bb: 1.3, rnd: 1, mo: 0.26, mw: 7, mt: 0, bl: 0.4 },
      goofy: { label: 'べ、べー……？', open: 0.88, gx: -5, gy: -1, by: 5, ba: -15, cat: 1, tg: 0.85, mw: 30, bl: 1.6, bls: 1, swt: 1 },
      hungry: { label: 'プリン……', open: 0.6, low: 0.15, tilt: -0.10, gy: 1, uru: 0, by: 6, ba: -10, mo: 0.70, mw: 28, mc: 0.75, dro: 1, bl: 1.2, bls: 0.6 },
      jito: { label: 'じーっ', open: 0.46, flat: 1, gx: 4, by: -2, ba: 3, bb: 0.5, mw: 19, mc: -0.25, bl: 0.3 },
      sleepy: { label: 'うとうと', open: 0.26, openR: 0.20, tilt: -0.30, by: 5, ba: -8, hl: 0.4, rnd: 0.6, mo: 0.18, mw: 11, mt: 0, bl: 0.8 },
      yawn: { label: 'ふぁ……', open: 0, arc: -0.20, by: 6, ba: -12, rnd: 0.80, mo: 0.86, mw: 21, mt: 0, tear: 1, bl: 0.8 },
      dizzy: { label: 'ぐるぐる', open: 1.06, guru: 1, by: 6, ba: -14, wav: 1.2, mo: 0, mw: 24, mc: -0.15, mt: 0, bl: 0.6, swt: 1 },
      calm: { label: 'しずかに目を閉じる', open: 0, by: -1.5, ba: 2, bb: 0.8, mw: 24, mc: 0.02, bl: 0.4 },
      puff: { label: 'むぐっ', open: 0.86, by: 2, ba: -4, puf: 0.8, mw: 10, mc: -0.2, bl: 1.1 },
      chew: { label: 'もぐもぐ', open: 0, arc: 1, by: 3, ba: -7, puf: 0.65, wav: 0.3, mw: 13, mc: 0.7, bl: 1.2 },
      closed: { label: '目を閉じる', open: 0, mw: 36, mc: 0.5 }
    }
  };
  // 一覧の組。closed（まばたき用）は出さない
  F.GROUPS = [
    ['ふだん', ['normal', 'smile', 'gentle', 'calm', 'jito', 'sleepy', 'yawn', 'blank']],
    ['うれしい', ['laugh', 'happy', 'joy', 'wink', 'proud', 'smirk', 'sparkle', 'melt', 'love']],
    ['照れる・こまる', ['shy', 'bashful', 'awkward', 'trouble', 'hatena', 'relief', 'pout', 'tight']],
    ['かなしい・いたい', ['sad', 'cry', 'weep', 'wail', 'kuyashi', 'pain', 'despair', 'dizzy']],
    ['たたかう', ['serious', 'focus', 'resolve', 'angry', 'shout', 'roar', 'awaken']],
    ['おどろく・おとぼけ', ['surprise', 'startle', 'dots', 'goofy', 'hungry', 'chew', 'puff']]
  ];
  F.ORDER = F.GROUPS.reduce(function (a, q) { return a.concat(q[1]); }, []);
  F.use = function (w) { F.who = w; F.SET = F.SETS[w]; F.SKIN = F.WHO[w].SKIN; return F; };
  F.get = function (n, w) { var o = {}, k, S = F.SETS[w || F.who]; for (k in F.DEF) o[k] = F.DEF[k]; for (k in S.normal) if (k !== 'label') o[k] = S.normal[k]; var s = typeof n === 'string' ? S[n] || {} : n; for (k in s) if (k !== 'label') o[k] = s[k]; return o; };
  // 2 つの表情の間。右目だけの値（openR・runR）は、決めていなければ左と同じ
  var ONE = { openR: 'open', runR: 'run' };
  F.mix = function (a, b, t) { var o = {}; for (var k in a) { var x = a[k], y = b[k], q = ONE[k]; if (q && (x === null || y === null)) { if (x === null && y === null) { o[k] = null; continue; } x = x === null ? a[q] : x; y = y === null ? b[q] : y; } o[k] = typeof x === 'number' && typeof y === 'number' ? x + (y - x) * t : (t < 0.5 ? x : y); } return o; };
  // しゃべる口。いまの表情 e の目とまゆはそのままで、口だけを「あいうえお・ん」の形へ k（0〜1）だけ寄せる
  F.VOW = { a: { mo: 0.80, w: 0.92, rnd: 0.20 }, i: { mo: 0.22, w: 1.06, rnd: 0 }, u: { mo: 0.26, w: 0.40, rnd: 0.95 }, e: { mo: 0.46, w: 0.94, rnd: 0.10 }, o: { mo: 0.58, w: 0.52, rnd: 0.95 }, n: { mo: 0, w: 0.90, rnd: 0 } };
  F.say = function (e, v, k, who) { var q = F.VOW[v], n = F.SETS[who || F.who].normal, o = {}, i; if (!q) return e; for (i in e) o[i] = e[i]; var mw = Math.min(e.mw, n.mw) * 0.35 + n.mw * 0.65, z = who === 'aoi' || (!who && F.who === 'aoi') ? 0.80 : 1; o.mo = L(e.mo, q.mo * z, k); o.mw = L(e.mw, mw * q.w * 0.86, k); o.rnd = L(e.rnd, q.rnd, k); ['tk', 'cat', 'tg', 'sq', 'wav', 'dro', 'puf'].forEach(function (p) { o[p] = L(e[p], 0, k); }); o.mc = L(e.mc, cl(e.mc, -0.45, 0.7), k); o.mt = 1; return o; };
  F.use('kurenai');
  function L(a, b, t) { return a + (b - a) * t; }
  function cl(x, a, b) { return x < a ? a : x > b ? b : x; }
  function ss(a, b, x) { var t = cl((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  // 点の列を通る なめらかな線（n 等分）
  function spl(P, n) { var o = [], m = P.length - 1; for (var i = 0; i <= n; i++) { var x = i / n * m, j = Math.min(m - 1, Math.floor(x)), t = x - j, a = P[Math.max(0, j - 1)], b = P[j], c = P[j + 1], d = P[Math.min(m, j + 2)]; o.push([0, 1].map(function (k) { return 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t * t * t); })); } return o; }
  function tab(T, t, k) { for (var i = 0; i < T.length - 1; i++) if (t <= T[i + 1][0]) { var q = (t - T[i][0]) / (T[i + 1][0] - T[i][0]); return L(T[i][k], T[i + 1][k], q * q * (3 - 2 * q)); } return T[T.length - 1][k]; }
  function pth(g, P, st) { P.forEach(function (p, i) { i || !st ? g.lineTo(p[0], p[1]) : g.moveTo(p[0], p[1]); }); }
  function glow(g, x, y, r, c, sy) { g.save(); g.translate(x, y); g.scale(1, sy); var q = g.createRadialGradient(0, 0, 0, 0, 0, r); q.addColorStop(0, c); q.addColorStop(0.5, c.replace(/([\d.]+)\)$/, function (_, a) { return a * 0.42 + ')'; })); q.addColorStop(1, c.replace(/[\d.]+\)$/, '0)')); g.fillStyle = q; g.fillRect(-r, -r, r * 2, r * 2); g.restore(); }

  var TT = { L: L, cl: cl, ss: ss, glow: glow, sup: function (g, x, y, a, b) { sup(g, x, y, a, b); }, pth: pth, spl: spl, star: function (g, x, y, r) { star(g, x, y, r); } };
  // 3 次の曲線を n 等分して、点の列 o に足す
  function bz(a, b, c, d, n, o) { for (var i = o.length ? 1 : 0; i <= n; i++) { var t = i / n, m = 1 - t, p = m * m * m, q = 3 * m * m * t, r = 3 * m * t * t, u = t * t * t; o.push([p * a[0] + q * b[0] + r * c[0] + u * d[0], p * a[1] + q * b[1] + r * c[1] + u * d[1]]); } return o; }
  // しずく（なみだ・汗・よだれ）。(x, y) = とがった先、r = 丸い所の半径、a = 濃さ
  function drop(g, x, y, r, a) {
    if (!(a > 0.02)) return; var h = r * 2.25; g.save(); g.globalAlpha *= Math.min(1, a); g.beginPath(); g.moveTo(x, y); g.bezierCurveTo(x + r * 0.32, y - r * 0.95, x + r, y - r * 1.35, x + r, y - h); g.arc(x, y - h, r, 0, -Math.PI, true); g.bezierCurveTo(x - r, y - r * 1.35, x - r * 0.32, y - r * 0.95, x, y); g.closePath();
    g.fillStyle = 'rgba(206,234,255,0.95)'; g.fill(); g.strokeStyle = 'rgba(72,122,204,0.88)'; g.lineWidth = Math.max(0.7, r * 0.22); g.stroke(); g.fillStyle = 'rgba(255,255,255,0.98)'; g.beginPath(); g.ellipse(x - r * 0.32, y - h + r * 0.10, r * 0.28, r * 0.48, 0.3, 0, 7); g.fill(); g.restore();
  }

  F.draw = function (g, S, e, who) {
    var w = F.WHO[who || F.who], k = S / F.W; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; g.fillStyle = w.SKIN; g.fillRect(0, 0, S, S);
    g.setTransform(k, 0, 0, -k, S / 2, S + F.Y0 * k); g.lineCap = 'round'; g.lineJoin = 'round'; var gr, i;
    [-1, 1].forEach(function (s) {
      // ほおの赤みと、ななめの細い線 3 本
      glow(g, s * 54, w.E - 28, 27, 'rgba(' + w.blush + ',' + 0.52 * Math.min(1.5, e.bl) + ')', 0.58);
      if (e.bl > 0.3) { g.strokeStyle = 'rgba(' + w.blush + ',' + Math.min(0.80, 0.50 * e.bl) * (1 - Math.min(1, e.bls)) + ')'; g.lineWidth = 0.7; for (var i = 0; i < 3; i++) { var x = s * 53 + (i - 1) * 5.0, y = w.E - 28 + (i - 1) * 0.8; g.beginPath(); g.moveTo(x - 1.4, y - 2.4); g.lineTo(x + 1.4, y + 2.4); g.stroke(); } }
      // 照れたときの、長い斜線
      if (e.bls > 0.02) { g.strokeStyle = 'rgba(' + (w.lip ? '214,58,92' : '226,62,58') + ',' + Math.min(0.86, 0.72 * e.bls) + ')'; g.lineWidth = 0.95; for (i = 0; i < 7; i++) { var bx = s * 53 + (i - 3) * 4.7, by = w.E - 28.5 + (i % 2 ? 0.7 : -0.7), bh = 5.6 - 0.42 * Math.abs(i - 3) * 1.5; g.beginPath(); g.moveTo(bx - bh * 0.42, by - bh); g.lineTo(bx + bh * 0.42, by + bh); g.stroke(); } }
    });
    if (e.bls > 0.9) { var ba = Math.min(1, (e.bls - 0.9) * 2.5); glow(g, 0, w.E - 25, 20, 'rgba(' + w.blush + ',' + 0.40 * ba + ')', 0.42); }
    [-1, 1].forEach(function (s) { var z = w.SKIN, c0 = 'rgba(' + [1, 3, 5].map(function (i) { return parseInt(z.substr(i, 2), 16); }).join(',') + ','; gr = g.createLinearGradient(s * 80, 0, s * 92, 0); gr.addColorStop(0, c0 + '0)'); gr.addColorStop(1, c0 + '1)'); g.fillStyle = gr; g.fillRect(s > 0 ? 80 : -106, -10, 26, 230); });
    // 青ざめる：顔の上半分の影と、たての線
    if (e.shd > 0.02) { var sT = w.E + w.top, sg = function (c, a, b) { var q = g.createLinearGradient(0, sT, 0, w.E - 42); q.addColorStop(0, 'rgba(' + c + ',0)'); q.addColorStop(0.10, 'rgba(' + c + ',' + a * e.shd + ')'); q.addColorStop(0.55, 'rgba(' + c + ',' + b * e.shd + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); return q; }; g.fillStyle = sg('78,82,156', 0.66, 0.48); g.fillRect(-106, w.E - 42, 212, w.top + 42); g.strokeStyle = sg('50,48,116', 0.72, 0.66); g.lineWidth = 0.8; for (i = 0; i < 21; i++) { var vx = (i - 10) * 7.1 + (i % 3) * 0.9, vb = w.E - 16 - [0, 9, 4, 13, 6][i % 5] + (Math.abs(vx) < 22 ? 12 : 0); g.beginPath(); g.moveTo(vx, sT); g.lineTo(vx, vb); g.stroke(); } }
    // 鼻：木の葉の形の小さな光と、影の点（紅）・ななめの短い線（蒼）
    var ny = w.E - w.ny; if (e.drk > 0.02 && w.drkFn) w.drkFn(g, e.drk, w, TT);
    if (w.noseFn) w.noseFn(g, ny, TT); else if (w.lip) { // 蒼
      g.fillStyle = 'rgba(255,247,243,0.95)'; g.beginPath(); g.moveTo(-6.0, ny - 2.6); g.quadraticCurveTo(-4.8, ny + 2.0, 3.4, ny + 6.2); g.quadraticCurveTo(4.2, ny + 1.0, 0.6, ny - 2.4); g.quadraticCurveTo(-3.2, ny - 5.0, -6.0, ny - 2.6); g.fill();
      g.strokeStyle = 'rgba(92,40,56,0.70)'; g.lineWidth = 0.6; g.beginPath(); g.moveTo(3.5, ny + 5.8); g.quadraticCurveTo(4.0, ny + 1.0, 0.6, ny - 2.6); g.stroke();
      g.fillStyle = 'rgba(84,34,46,0.92)'; g.beginPath(); g.moveTo(-0.6, ny - 6.6); g.quadraticCurveTo(2.6, ny - 9.4, 4.6, ny - 13.2); g.quadraticCurveTo(1.8, ny - 10.8, -1.1, ny - 7.3); g.closePath(); g.fill();
    } else {     // 紅
      g.save(); g.shadowColor = 'rgba(255,232,216,0.9)'; g.shadowBlur = 1.2 * k; g.fillStyle = 'rgba(255,240,229,0.96)'; g.beginPath(); g.moveTo(5.2, ny + 5.4); g.quadraticCurveTo(-3.4, ny + 5.6, -6.6, ny + 1.4); g.quadraticCurveTo(-6.4, ny - 2.0, -2.6, ny - 3.0); g.quadraticCurveTo(2.2, ny - 1.6, 5.2, ny + 5.4); g.fill(); g.restore();
      g.fillStyle = 'rgba(112,54,54,0.90)'; g.beginPath(); g.moveTo(-0.6, ny - 2.0); g.quadraticCurveTo(2.0, ny - 1.6, 3.4, ny - 3.8); g.quadraticCurveTo(2.6, ny - 5.8, 1.0, ny - 5.2); g.quadraticCurveTo(-0.2, ny - 4.0, -0.6, ny - 2.0); g.fill();
    }
    if (e.glw > 0.02) [-1, 1].forEach(function (s) { glow(g, s * (w.x + 1), w.E - 1, 38, 'rgba(' + w.iris.ray + ',' + 0.62 * e.glw + ')', 0.80); });
    if (e.lin > 0.02) line(g, w, e.lin);
    [-1, 1].forEach(function (s) { eye(g, s, e, w); });
    mouth(g, e, w);
    [-1, 1].forEach(function (s) { stream(g, s, e, w); });
    if (e.swt > 0.02) { var sw = w.lip ? -1 : 1, sa = Math.min(1, e.swt); drop(g, sw * 65, w.E - 24 - 8 * sa, 3.4 + 0.8 * sa, sa * 1.4); }
    g.restore();
  };
  // 髪ごしに見せる線（まゆと上まつげ）だけの絵。背景はすきとおる
  F.drawOver = function (g, S, e, who) {
    var w = F.WHO[who || F.who], k = S / F.W; g.save(); g.setTransform(1, 0, 0, 1, 0, 0); g.clearRect(0, 0, S, S); g.setTransform(k, 0, 0, -k, S / 2, S + F.Y0 * k); g.lineCap = 'round'; g.lineJoin = 'round';
    [-1, 1].forEach(function (s) { eye(g, s, e, w, 1); }); g.restore();
  };
  // 覚醒：ほおに走る、回路のような光の線（原画の「覚醒（闘志）」。本人の右のほお）
  function line(g, w, a) {
    var x = -w.x - 14, y = w.E - 20, P = [[[0, 4], [0, -7], [7, -13], [7, -27], [13, -33]], [[5, 1], [5, -5], [12, -11], [12, -20]], [[-6, 0], [-6, -13], [1, -19], [1, -31]], [[7, -20], [15, -20], [19, -24]]], D = [[13, -33], [12, -20], [1, -31], [19, -24]];
    g.save(); g.translate(x, y); g.lineJoin = 'miter'; [[4.6, 0.26], [2.4, 0.55], [1.05, 1]].forEach(function (q, n) { g.strokeStyle = 'rgba(' + (n === 2 ? '236,255,255' : '64,214,255') + ',' + q[1] * a + ')'; g.lineWidth = q[0]; P.forEach(function (L) { g.beginPath(); pth(g, L, 1); g.stroke(); }); }); D.forEach(function (d) { g.fillStyle = 'rgba(236,255,255,' + a + ')'; g.fillRect(d[0] - 1.5, d[1] - 1.5, 3, 3); }); g.restore();
  }
  // ほおを流れるなみだ：目の下からあごへ。長さ = run
  function stream(g, s, e, w) {
    var r = s < 0 && e.runR !== null && e.runR !== undefined ? e.runR : e.run; if (!(r > 0.03)) return; r = Math.min(1, r);
    g.save(); g.translate(s * w.x, w.E); g.scale(s, 1); var y0 = w.L[3][1] + 0.6, n = 18, i;
    function one(x0, len, h0, end, a) {
      var A = [], B = [], x = 0, y = 0; for (i = 0; i <= n; i++) { var t = i / n, h = h0 * (1 - 0.42 * Math.sin(Math.PI * Math.min(1, t * 1.1))); y = y0 - len * t; x = x0 + 1.8 * Math.sin(t * 3.0) - 6.0 * t * t; A.push([x - h, y]); B.push([x + h, y]); }
      g.globalAlpha = a; g.beginPath(); pth(g, A, 1); g.arc(x, y - end * 0.5, end, Math.PI * 0.86, Math.PI * 2.14, false); pth(g, B.reverse()); g.closePath(); g.fillStyle = 'rgba(206,234,255,0.90)'; g.fill(); g.strokeStyle = 'rgba(72,122,204,0.80)'; g.lineWidth = 0.75; g.stroke();
      g.strokeStyle = 'rgba(255,255,255,0.98)'; g.lineWidth = h0 * 0.62; g.beginPath(); for (i = 1; i < n * 0.86; i++) { var q = A[i]; i === 1 ? g.moveTo(q[0] + h0 * 0.62, q[1]) : g.lineTo(q[0] + h0 * 0.62, q[1]); } g.stroke(); g.fillStyle = '#fff'; g.beginPath(); g.ellipse(x - end * 0.30, y - end * 0.35, end * 0.28, end * 0.46, 0.2, 0, 7); g.fill(); g.globalAlpha = 1;
    }
    one(9.0, 60 * r * (w.lip ? 0.92 : 1), 2.1, 2.9, 1); if (r > 0.62) { var z = Math.min(1, 0.35 + (r - 0.62) / 0.58); one(-7.5, 26 * z, 1.4, 2.1, Math.min(1, z * 2)); drop(g, 19.5, y0 - 10 - 9 * z, 2.3, z); }
    g.restore();
  }

  // 目 1 つ。s = +1 本人の左 / -1 右。中は「目がしら → 目じり」の向きで描く
  function eye(g, s, e, w, over) {
    var op = s < 0 && e.openR !== null && e.openR !== undefined ? e.openR : e.open, i, t, N = 40, c = w.iris, tz = e.tight || 0, wr = cl((e.wh || 0) * w.whr, 0, 1); if (tz > 0) op *= Math.max(0, 1 - tz * 2);
    g.save(); g.translate(s * w.x, w.E); g.scale(s, 1);
    var o1 = Math.min(1, op), ex = Math.max(0, op - 1), hap = cl(e.arc, 0, 1), cr = cl(-e.arc, 0, 1);
    var base = w.C.map(function (p, j) { var h = w.H[j]; var y = L(p[1], h[1], hap); return [L(p[0], h[0], hap), L(y, -8.5 + (y + 8.5) * 0.30, cr) + cr * 12 * (j / 6 - 0.46)]; });
    var up = w.U.map(function (p, j) { var t = j / 6, m = Math.sin(Math.PI * t), y = p[1] * (1 + ex * 0.9 * m) - e.tilt * 7.5 * (0.75 - t) * (0.35 + 0.65 * m); return [L(base[j][0], p[0], o1), L(base[j][1], y, o1)]; });
    var lo = w.L.map(function (p, j) { var t = j / 6, m = Math.sin(Math.PI * t), y = p[1] * (1 + ex * 0.25 * m) + e.low * 9 * m, q = ss(0, 0.55, op); return [L(base[j][0], p[0], q), L(base[j][1] - 0.4, y, q)]; });
    if (e.flat > 0) { var fy = L(w.L[3][1] + 1.5, w.U[3][1], o1), fk = e.flat * Math.min(1, o1 * 3); up = up.map(function (p, j) { return [p[0], L(p[1], fy - e.tilt * 7.5 * (0.5 - j / 6), fk)]; }); }      // じと目：上まぶたが、まっすぐ
    if (wr > 0) { up = up.map(function (p, j) { var a = Math.PI * j / 6; return [L(p[0], 2 - 23.5 * Math.cos(a), wr), L(p[1], -1 + 14.5 * Math.sin(a) * o1, wr)]; }); lo = lo.map(function (p, j) { var a = Math.PI * j / 6; return [L(p[0], 2 - 23.5 * Math.cos(a), wr), L(p[1], -1 - 13.5 * Math.sin(a) * (1 - 0.78 * cl(e.low, 0, 1)) * o1, wr)]; }); }      // 白目：まるい形へ
    var U = spl(up, N), D = spl(lo, N), O = U[N];
    if (!over) {
      if (op > 0.06) {
        g.save(); g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1]); g.closePath(); g.clip();
        // 白目：地の色と、上まぶたの下の、くっきりした影
        g.fillStyle = w.white[0]; g.fillRect(-45, -45, 95, 95); if (e.wh > 0) { g.globalAlpha = Math.min(1, e.wh); g.fillStyle = '#fffdfd'; g.fillRect(-45, -45, 95, 95); g.globalAlpha = 1; }
        g.globalAlpha = 1 - Math.min(1, e.wh); g.fillStyle = w.white[1]; g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(U[i][0], U[i][1] - w.shy * (0.55 + 0.75 * Math.pow(Math.abs(i / N * 2 - 1), 1.5)) * Math.min(1, 0.4 + 0.6 * o1)); g.closePath(); g.fill(); g.globalAlpha = 1;
        // ひとみ：濃いふち → 上は暗い色、下へ向かって明るい → 下に三日月の明るい所
        var cx = (w.ix || 0) + e.gx * s, cy = w.iy + e.gy, rx = w.rx * e.is, ry = w.ry * e.is, a, vis = 1 - cl(Math.max(e.wh, e.guru, e.hrt), 0, 1);
        if (vis > 0.01) {
          g.globalAlpha = vis; g.fillStyle = c.rim; sup(g, cx, cy, rx, ry); g.fill();
          g.save(); sup(g, cx, cy, rx - 1.7, ry - 1.5); g.clip(); if (c.fn) c.fn(g, cx, cy, rx, ry, s, e, TT); else {
          var q = g.createLinearGradient(0, cy + ry, 0, cy - ry); q.addColorStop(0, c.top); q.addColorStop(0.26, c.top); q.addColorStop(0.40, c.a); q.addColorStop(0.55, c.a); q.addColorStop(0.68, c.b); q.addColorStop(0.86, c.c); q.addColorStop(1, c.c); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
          // 上のうつりこみ（やや明るい、ななめの窓）
          g.fillStyle = 'rgba(' + c.ray + ',0.20)'; g.beginPath(); g.moveTo(cx - rx * 0.62 * s, cy + ry * 0.30); g.lineTo(cx - rx * 0.10 * s, cy + ry * 0.78); g.lineTo(cx + rx * 0.30 * s, cy + ry * 0.62); g.lineTo(cx - rx * 0.20 * s, cy + ry * 0.16); g.closePath(); g.fill();
          // 光彩：放射の明るい筋と、ひとみのまわりの輪
          if (c.cell) { for (i = 0; i < 9; i++) { a = Math.PI * (1.10 + 0.80 * i / 8); g.strokeStyle = 'rgba(' + c.ray + ',' + (0.20 + 0.22 * Math.sin(Math.PI * i / 8)) + ')'; g.lineWidth = i % 2 ? 1.0 : 1.9; g.beginPath(); g.moveTo(cx + Math.cos(a) * rx * 0.60, cy + Math.sin(a) * ry * 0.60); g.lineTo(cx + Math.cos(a) * rx * 0.88, cy + Math.sin(a) * ry * 0.88); g.stroke(); }
            g.strokeStyle = c.ring; g.lineWidth = 0.95; g.beginPath(); g.ellipse(cx, cy - ry * 0.02, rx * 0.54, ry * 0.60, 0, Math.PI * 1.02, Math.PI * 1.98); g.stroke(); }
          else { glow(g, cx + rx * 0.50 * s, cy - ry * 0.34, rx * 0.42, 'rgba(' + c.ray + ',0.62)', 1.1); glow(g, cx - rx * 0.46 * s, cy - ry * 0.36, rx * 0.34, 'rgba(' + c.ray + ',0.40)', 1.2); }
          // 下の三日月
          g.fillStyle = c.d; g.beginPath(); g.moveTo(cx - rx * 0.62, cy - ry * 0.74); g.quadraticCurveTo(cx - rx * 0.44, cy - ry * 0.50, cx, cy - ry * 0.49); g.quadraticCurveTo(cx + rx * 0.44, cy - ry * 0.50, cx + rx * 0.62, cy - ry * 0.74); g.quadraticCurveTo(cx, cy - ry * 1.16, cx - rx * 0.62, cy - ry * 0.74); g.closePath(); g.fill();
          // 目が光る：内がわから明るく
          if (e.glw > 0.02) { g.globalAlpha = vis * Math.min(1, e.glw); q = g.createRadialGradient(cx, cy - ry * 0.10, 0, cx, cy - ry * 0.10, ry * 1.05); q.addColorStop(0, 'rgba(255,255,255,0.98)'); q.addColorStop(0.26, 'rgba(' + c.ray + ',0.96)'); q.addColorStop(0.70, 'rgba(' + c.ray + ',0.62)'); q.addColorStop(1, 'rgba(' + c.ray + ',0.10)'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.globalAlpha = vis; }
          // 瞳孔（中がわずかに明るい）
          g.fillStyle = c.pu; g.beginPath(); g.ellipse(cx, cy - ry * 0.10, rx * (c.cell ? 0.26 : 0.23), ry * (c.cell ? 0.34 : 0.30), 0, 0, 7); g.fill(); g.fillStyle = c.cell ? 'rgba(66,104,214,0.75)' : 'rgba(96,44,150,0.60)'; g.beginPath(); g.ellipse(cx, cy - ry * 0.12, rx * 0.11, ry * 0.17, 0, 0, 7); g.fill();
          } g.restore(); g.globalAlpha = 1;
        }
        if (e.wh > 0 && w.whr < 1) { g.globalAlpha = Math.min(1, e.wh); g.fillStyle = '#ffffff'; sup(g, cx, cy, rx * 0.94, ry * 0.90); g.fill(); g.strokeStyle = w.lashC[1]; g.lineWidth = 1.7; g.stroke(); g.globalAlpha = 1; }      // 蒼の白目：ひとみの輪だけが残る
        if (e.guru > 0) { g.globalAlpha = Math.min(1, e.guru); g.strokeStyle = c.rim; g.lineWidth = 2.1; g.beginPath(); for (i = 0; i <= 90; i++) { t = i / 90; a = -s * t * Math.PI * 5.2 + e.uw * s; var gr = 1.0 + 16.5 * t; if (i) g.lineTo(cx + Math.cos(a) * gr, cy + Math.sin(a) * gr * 1.06); else g.moveTo(cx + Math.cos(a) * gr, cy + Math.sin(a) * gr * 1.06); } g.stroke(); g.globalAlpha = 1; }
        if (e.hrt > 0) { var hr = rx * 1.02 * (1 + 0.05 * Math.sin(e.uw * 1.6)); g.globalAlpha = Math.min(1, e.hrt); heart(g, cx, cy + 0.6, hr); g.fillStyle = '#d3265c'; g.fill(); heart(g, cx, cy + 0.8, hr * 0.84); q = g.createLinearGradient(0, cy + hr * 0.7, 0, cy - hr); q.addColorStop(0, '#ff5f92'); q.addColorStop(1, '#ffa9c6'); g.fillStyle = q; g.fill(); g.globalAlpha = 1; }
        // 上まぶたの落ち影（ひとみの上のほう）
        g.fillStyle = 'rgba(20,6,40,' + 0.42 * (1 - Math.min(1, e.wh)) + ')'; g.beginPath(); pth(g, U, 1); for (i = N; i >= 0; i--) g.lineTo(U[i][0], U[i][1] - 3.6 * Math.min(1, o1)); g.closePath(); g.fill();
        // 光（左右で同じ向き。見る人の左に大きいだ円、右上に小さい点、右下に短いななめ）
        var ha = (1 - cl(Math.max(e.wh, e.guru), 0, 1)) * cl(e.hl, 0, 1), ur = cl(e.uru, 0, 1), ux = ur * 0.75 * Math.sin(e.uw), uy = ur * 0.55 * Math.sin(e.uw * 1.7 + 1);
        if (ha > 0.01 && c.hl) c.hl(g, cx, cy, rx, ry, s, ha, ur, ux, uy, U, TT); else if (ha > 0.01) {
          var hy0 = Math.min(cy + ry * 0.26, U[Math.round(N * (s > 0 ? 0.34 : 0.62))][1] - 5.6); g.globalAlpha = ha; g.fillStyle = '#ffffff'; g.beginPath(); g.ellipse(cx - rx * 0.62 * s + ux, hy0 + uy, rx * 0.250 * (1 + 0.24 * ur), ry * 0.185 * (1 + 0.24 * ur), 0.26 * s, 0, 7); g.fill();
          g.globalAlpha = ha * (c.cell ? 1 : 0.55); g.beginPath(); g.ellipse(cx + rx * 0.52 * s, cy + ry * 0.38, rx * 0.085, ry * 0.080, 0, 0, 7); g.fill(); g.globalAlpha = ha * (c.cell ? 0.92 : 0.75); g.beginPath(); g.ellipse(cx + rx * 0.60 * s, cy - ry * 0.40, rx * 0.065, ry * 0.125, -0.5 * s, 0, 7); g.fill();
          if (ur > 0.02) { g.globalAlpha = ha * ur * 0.92; g.beginPath(); g.ellipse(cx + rx * 0.22 * s - ux, cy - ry * 0.52 + uy, rx * 0.40, ry * 0.17, 0, 0, 7); g.fill(); g.globalAlpha = ha * ur * 0.80; g.beginPath(); g.ellipse(cx - rx * 0.46 * s + uy, cy - ry * 0.34 - ux, rx * 0.12, ry * 0.10, 0, 0, 7); g.fill(); }
          g.globalAlpha = 1;
        }
        if (e.kira > 0) { g.globalAlpha = Math.min(1, e.kira); star(g, cx + rx * 0.30 * s, cy + ry * 0.24, 3.6); g.globalAlpha = 1; }
        if (e.hosi > 0.02) { g.globalAlpha = Math.min(1, e.hosi); var hz = 1 + 0.10 * Math.sin(e.uw * 1.3); star(g, cx + rx * 0.10 * s, cy + ry * 0.10, rx * 0.86 * hz); star(g, cx - rx * 0.44 * s, cy - ry * 0.52, rx * 0.36 / hz); star(g, cx + rx * 0.58 * s, cy + ry * 0.62, rx * 0.26 * hz); g.globalAlpha = 1; }
        // なみだ：下にたまる光
        var tp0 = Math.max(e.tear, ur * 0.75); if (tp0 > 0) { g.globalAlpha = Math.min(1, tp0); var tg = g.createLinearGradient(0, w.L[3][1] + 7, 0, w.L[3][1]); tg.addColorStop(0, 'rgba(210,238,255,0)'); tg.addColorStop(1, 'rgba(226,246,255,0.95)'); g.fillStyle = tg; g.beginPath(); pth(g, D, 1); for (i = N; i >= 0; i--) g.lineTo(D[i][0], D[i][1] + 6 * Math.sin(Math.PI * i / N)); g.closePath(); g.fill(); g.globalAlpha = 1; }
        g.restore();
        // 下まぶた：線はひとみの下だけ。目じりに、短いまつげ
        g.strokeStyle = w.lowC; g.lineCap = 'round'; if (op > 0.30 && wr < 0.5) { var i0 = Math.round(N * (c.cell ? 0.36 : 0.40)), i1 = Math.round(N * (c.cell ? 0.70 : 0.62)); g.fillStyle = c.cell ? w.lowC : c.rim; g.beginPath(); for (i = i0; i <= i1; i++) i === i0 ? g.moveTo(D[i][0], D[i][1] + 0.5) : g.lineTo(D[i][0], D[i][1] + 0.5); for (i = i1; i >= i0; i--) g.lineTo(D[i][0], D[i][1] - 0.7 * Math.sin(Math.PI * (i - i0) / (i1 - i0))); g.closePath(); g.fill(); }
        if (op > 0.45 && wr < 0.5) w.low.forEach(function (z) { var p = D[Math.round(z[0] * N)]; g.lineWidth = c.cell ? 0.8 : 0.6; g.beginPath(); g.moveTo(p[0], p[1] + 0.2); g.quadraticCurveTo(p[0] + z[1] * 0.25, p[1] + z[2] * 0.55, p[0] + z[1], p[1] + z[2]); g.stroke(); });
        // 目を見開いたとき・白目・うず目：下のふちにも線を引く
        var rim = Math.max(wr, e.wh * 0.9, e.guru * 0.9, cl((0.70 - e.is) * 4, 0, 1) * 0.8); if (rim > 0.02) { g.strokeStyle = w.lashC[1]; g.globalAlpha = Math.min(1, rim * 1.4); g.lineWidth = L(1.0, 2.0, wr); g.beginPath(); pth(g, D, 1); g.stroke(); g.globalAlpha = 1; }
      }
      // ふたえ
      if (op > 0.25) { var fa = 0.78 * Math.min(1, (op - 0.25) * 3) * (1 - 0.6 * wr), FL = spl(w.fold.map(function (p, j) { return [p[0], p[1] - (1 - o1) * (j === 0 ? 5 : 9) * 1.0 + ex * 8]; }), 30), F1 = [], F2 = []; FL.forEach(function (p, i) { var h = w.foldW * Math.pow(Math.sin(Math.PI * Math.min(1, 0.06 + 0.90 * i / 30)), 0.8); F1.push([p[0], p[1] + h]); F2.push([p[0], p[1] - h]); }); g.fillStyle = 'rgba(' + w.foldC + ',' + fa + ')'; g.beginPath(); pth(g, F1, 1); pth(g, F2.reverse()); g.closePath(); g.fill(); if (w.crease && o1 > 0.5) { g.strokeStyle = 'rgba(' + w.foldC + ',0.72)'; g.lineWidth = 0.75; g.beginPath(); g.moveTo(w.crease[0][0], w.crease[0][1]); g.quadraticCurveTo(w.crease[1][0], w.crease[1][1], w.crease[2][0], w.crease[2][1]); g.stroke(); } }
    }
    // 上まつげ：太い線。目じりへ行くほど太く、くさびになる
    var lg = g.createLinearGradient(-24, 0, 34, 0); lg.addColorStop(0, w.lashC[0]); lg.addColorStop(0.28, w.lashC[1]); lg.addColorStop(0.70, w.lashC[2]); lg.addColorStop(0.92, w.lashC[3]); lg.addColorStop(1, w.lashC[3]);
    if (tz >= 0.5) {      // ＞＜：ぎゅっとつむった目
      var zz = (0.80 + 0.20 * cl(tz * 2 - 1, 0, 1)) * (w.lip ? 0.92 : 1), yo = w.lip ? -3.4 : -2.4; g.strokeStyle = lg; g.lineWidth = 4.3 * zz; g.beginPath(); g.moveTo(25 * zz, yo + 10.5 * zz); g.quadraticCurveTo(2, yo + 4.6 * zz, -18.5 * zz, yo - 1.4); g.stroke(); g.lineWidth = 3.4 * zz; g.beginPath(); g.moveTo(-18.5 * zz, yo - 1.4); g.quadraticCurveTo(2, yo - 5.4 * zz, 22 * zz, yo - 13.5 * zz); g.stroke();
    } else {
      var th = (op < 0.12 ? 0.80 : 1) * L(1, 0.40, wr), A = [], B = []; for (i = 0; i <= N; i++) { t = i / N; var p0 = U[Math.max(0, i - 1)], p1 = U[Math.min(N, i + 1)], dx = p1[0] - p0[0], dy = p1[1] - p0[1], l = Math.hypot(dx, dy) || 1, nx = -dy / l, nyy = dx / l; A.push([U[i][0] + nx * tab(w.lash, t, 1) * th, U[i][1] + nyy * tab(w.lash, t, 1) * th]); B.push([U[i][0] - nx * tab(w.lash, t, 2) * th, U[i][1] - nyy * tab(w.lash, t, 2) * th]); }
      g.fillStyle = lg;
      var W4 = w.wing, wo = w.U[6], cls = ss(0.1, 0.5, op), wz = 1 - 0.90 * wr, wy = function (p, z) { return [O[0] + (p[0] - wo[0]) * L(0.72, 1, cls) * wz, O[1] + ((p[1] - wo[1]) * L(z, 1, cls) - (1 - cls) * (hap > 0.5 ? 2.0 : 0.5)) * wz]; };
      var w0 = wy(W4[0], 0.35), w1 = wy(W4[1], 0.30), w2 = wy(W4[2], 0.16), w3 = wy(W4[3], 0.1), tk = cls * (1 - wr);
      var je = Math.round(N * L(1, w.wj, cls)), ae = A[je], ad = [ae[0] - A[je - 2][0], ae[1] - A[je - 2][1]], al = Math.hypot(w0[0] - ae[0], w0[1] - ae[1]) * 0.42 / (Math.hypot(ad[0], ad[1]) || 1);
      g.beginPath(); g.moveTo(L(U[0][0] - 1.6 * (1 - wr), w.tail[0], tk), L(U[0][1] - 1.4 * (1 - wr), w.tail[1], tk)); g.quadraticCurveTo(L(U[0][0], w.tail[0], 0.5 * (1 - wr)), L(U[0][1], w.tail[1], 0.36 * (1 - wr)), A[1][0], A[1][1]); pth(g, A.slice(1, je + 1)); g.quadraticCurveTo(ae[0] + ad[0] * al, ae[1] + ad[1] * al, w0[0], w0[1]); g.quadraticCurveTo(L(w0[0], w1[0], 0.6), L(w0[1], w1[1], 0.6) + 0.6 * wz, w1[0], w1[1]); g.quadraticCurveTo(L(w1[0], w2[0], 0.5) - 0.5 * wz, L(w1[1], w2[1], 0.5), w2[0], w2[1]); g.quadraticCurveTo(w3[0], w3[1], B[N][0], B[N][1]); for (i = N; i >= 0; i--) g.lineTo(B[i][0], B[i][1]); g.closePath(); g.fill();
      var shut = op < 0.12; if (wr < 0.5) w.spike.forEach(function (z) { if (shut && z[0] < 0.6) return; var j = Math.round(z[0] * N), p = shut ? B[j] : A[j], q0 = U[Math.max(0, j - 1)], q1 = U[Math.min(N, j + 1)], l = Math.hypot(q1[0] - q0[0], q1[1] - q0[1]) || 1, ux = (q1[0] - q0[0]) / l * z[3], uy = (q1[1] - q0[1]) / l * z[3], fy = shut ? (hap > 0.5 ? 0.10 : -0.62) : z[2] < 0 ? 1 : L(0.3, 1, cls), up1 = shut ? 0.7 : -0.7, bx = p[0], by = p[1] + up1, tx = p[0] + z[1] * (shut ? 0.8 : 1), ty = p[1] + z[2] * fy - (shut && hap > 0.5 ? 3.0 : 0), mx = L(bx, tx, 0.55) - 0.25 * z[1], my = L(by, ty, 0.55) + 0.12 * z[2]; g.beginPath(); g.moveTo(bx - ux, by - uy); g.quadraticCurveTo(mx, my, tx, ty); g.quadraticCurveTo(mx + ux * 0.9, my + uy * 0.9, bx + ux, by + uy); g.closePath(); g.fill(); });
      if (w.lashFn && wr < 0.5) w.lashFn(g, wy, cls, U, A, TT);
      // 強くつむった目：目がしらと目じりに、寄ったしわ
      if (shut && cr > 0.42 && !over) { g.strokeStyle = 'rgba(' + w.foldC + ',' + Math.min(0.9, (cr - 0.42) * 6) + ')'; g.lineWidth = 0.95; [[-27, 1.5, -32.5, 4.6], [-27.5, -5.0, -33.5, -5.6], [33.5, 4.8, 38.5, 8.2], [34.5, -0.6, 40.0, 0.4]].forEach(function (z) { g.beginPath(); g.moveTo(z[0], z[1] - 5); g.lineTo(z[2], z[3] - 5); g.stroke(); }); }
      // 閉じた目のなみだ：まつげの下に 1 つぶ
      if (e.tear > 0 && shut && !over) drop(g, U[31][0], U[31][1] - 2.2, 3.7, e.tear);
    }
    // まゆ
    var b = w.brow, one = s < 0 ? 1 : 0, an = (e.ba + one * e.bRa) * Math.PI / 180, kx = -5.0 * e.knit, P = b.p.map(function (p, n) { var x = p[0] - 2, y = (p[1] - b.p[2][1]) * e.bb; return [2 + kx + x * Math.cos(an) - y * Math.sin(an), b.p[2][1] + e.by + one * e.bR + x * Math.sin(an) + y * Math.cos(an)]; }), M = spl(P, 24), BA = [], BB = [];
    M.forEach(function (p, n) { t = n / 24; var x = t * 4, j = Math.min(3, Math.floor(x)), wd = L(b.w[j], b.w[j + 1], x - j) / 2 * (1 + (w.lip ? 0.22 : 0.70) * e.knit); BA.push([p[0], p[1] + wd]); BB.push([p[0], p[1] - wd]); });
    g.fillStyle = b.c; g.beginPath(); pth(g, BA, 1); pth(g, BB.reverse()); g.closePath(); g.fill(); if (b.o) { g.strokeStyle = b.o; g.lineWidth = 0.7; g.stroke(); }
    if (e.knit > 0.05) { var bi = P[0]; g.strokeStyle = 'rgba(' + w.foldC + ',' + 0.80 * e.knit + ')'; g.lineWidth = 1.0; g.beginPath(); g.moveTo(bi[0] - 4.0, bi[1] + 2.4); g.quadraticCurveTo(bi[0] - 5.2, bi[1] - 2.6, bi[0] - 3.4, bi[1] - 7.4); g.stroke(); }
    g.restore();
  }
  function sup(g, x, y, a, b) { g.beginPath(); for (var i = 0; i <= 64; i++) { var t = i / 64 * Math.PI * 2, c = Math.cos(t), s = Math.sin(t), px = x + a * (c < 0 ? -1 : 1) * Math.pow(Math.abs(c), 0.86), py = y + b * (s < 0 ? -1 : 1) * Math.pow(Math.abs(s), 0.86); i ? g.lineTo(px, py) : g.moveTo(px, py); } g.closePath(); }
  function star(g, x, y, r) { g.fillStyle = '#fff'; g.beginPath(); for (var i = 0; i < 8; i++) { var a = i / 8 * Math.PI * 2, k = i % 2 ? r * 0.28 : r; i ? g.lineTo(x + Math.cos(a) * k, y + Math.sin(a) * k) : g.moveTo(x + Math.cos(a) * k, y + Math.sin(a) * k); } g.closePath(); g.fill(); }
  function heart(g, x, y, r) { g.beginPath(); g.moveTo(x, y - r * 0.92); g.bezierCurveTo(x - r * 0.62, y - r * 0.40, x - r * 1.08, y + r * 0.02, x - r * 1.00, y + r * 0.44); g.bezierCurveTo(x - r * 0.92, y + r * 0.98, x - r * 0.22, y + r * 1.02, x, y + r * 0.46); g.bezierCurveTo(x + r * 0.22, y + r * 1.02, x + r * 0.92, y + r * 0.98, x + r * 1.00, y + r * 0.44); g.bezierCurveTo(x + r * 1.08, y + r * 0.02, x + r * 0.62, y - r * 0.40, x, y - r * 0.92); g.closePath(); }
  function mouth(g, e, w) {
    var y = w.my + e.my, h = e.mw / 2, c = e.mc * 5.2, A = [-h, y + c * (1 - e.ma)], B = [h, y + c * (1 + e.ma)], mid = y - e.mc * 3.4, i, t, bot, NN = 28;
    g.save(); g.translate(e.mx, 0);
    // ほおをふくらませる：口の両わきの、丸い線
    if (e.puf > 0.02) { g.strokeStyle = 'rgba(' + (w.lip ? '150,60,84' : '158,70,62') + ',' + 0.72 * e.puf + ')'; g.lineWidth = 1.0; [-1, 1].forEach(function (s) { g.beginPath(); g.arc(s * 17, y - 1, 9.0, s > 0 ? -0.95 : Math.PI - 0.95, s > 0 ? 0.95 : Math.PI + 0.95); g.stroke(); }); glow(g, 30, y + 5, 15, 'rgba(' + w.blush + ',' + 0.34 * e.puf + ')', 0.9); glow(g, -30, y + 5, 15, 'rgba(' + w.blush + ',' + 0.34 * e.puf + ')', 0.9); }
    if (e.mo > 0.03) {
      var up = ss(0.2, 0.3, e.mc), H = e.mo * (w.lip ? 26 : 32), tY = mid + 2.6 + 1.6 * up - e.mo * 0.6, bY = tY - H, r = L(0.80, 0.62, up), odd = Math.max(e.rnd, e.sq);
      var T = bz(A, [A[0] * 0.55, tY], [B[0] * 0.55, tY], B, NN, []), Q = bz([0, bY], [B[0] * r, bY], [B[0] * 0.96, L(B[1], bY, 0.62)], B, NN / 2, bz(A, [A[0] * 0.96, L(A[1], bY, 0.62)], [A[0] * r, bY], [0, bY], NN / 2, []));
      // 丸い口・横に引いた口・波うつ口へ、点ごとに寄せる
      if (odd > 0 || e.wav > 0) for (i = 0; i <= NN; i++) {
        var th = Math.PI * (1 - i / NN), C = Math.cos(th), S = Math.sin(th), y0 = (tY + bY) / 2, hb = H / 2, T1 = T[i], Q1 = Q[i], a, b;
        if (e.sq > 0) { a = (C < 0 ? -1 : 1) * Math.pow(Math.abs(C), 0.52) * h; b = Math.pow(S, 0.52) * hb; var pl = 0.20 * H + 1.2 - e.mc * 1.2, sl = e.ma * 3.0 * C; T1 = [L(T1[0], a * 0.92, e.sq), L(T1[1], y0 + b - pl * C * C + sl, e.sq)]; Q1 = [L(Q1[0], a, e.sq), L(Q1[1], y0 - b - pl * 0.55 * C * C + pl * 0.35 + sl, e.sq)]; }
        if (e.rnd > 0) { a = h * 0.94 * C; T1 = [L(T1[0], a, e.rnd), L(T1[1], y0 + hb * 1.04 * S, e.rnd)]; Q1 = [L(Q1[0], a, e.rnd), L(Q1[1], y0 - hb * 1.04 * S, e.rnd)]; }
        if (e.wav > 0) { a = e.wav * 1.25 * Math.sin(i / NN * Math.PI * 6) * Math.sqrt(S); T1 = [T1[0], T1[1] + a]; Q1 = [Q1[0], Q1[1] + a]; } T[i] = T1; Q[i] = Q1;
      }
      bot = bY; var shape = function () { g.beginPath(); pth(g, T, 1); for (var i = NN; i >= 0; i--) g.lineTo(Q[i][0], Q[i][1]); g.closePath(); };
      g.save(); shape(); var q = g.createLinearGradient(0, tY, 0, bY); q.addColorStop(0, '#8e2030'); q.addColorStop(1, '#b8323e'); g.fillStyle = q; g.fill(); g.clip();
      g.fillStyle = '#f58a8a'; g.beginPath(); g.ellipse(0, bY + H * 0.12, h * 0.74, H * 0.42, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(255,190,186,0.75)'; g.beginPath(); g.ellipse(-h * 0.14, bY + H * 0.34, h * 0.26, H * 0.07, 0.1, 0, 7); g.fill();
      if (e.mt && e.mo > 0.25 && e.tk < 0.98) { g.globalAlpha = cl(e.mt, 0, 1); g.fillStyle = '#fffaf8'; g.beginPath(); if (odd < 0.05) { g.moveTo(A[0], A[1] + 2); g.lineTo(B[0], B[1] + 2); g.lineTo(B[0], B[1] - 1); g.bezierCurveTo(B[0] * 0.6, tY - H * 0.20 - 1.4, A[0] * 0.6, tY - H * 0.20 - 1.4, A[0], A[1] - 1); } else { var tv = Math.min(4.4, H * 0.13 + 1.0); g.moveTo(T[0][0], T[0][1] + 3); g.lineTo(T[NN][0], T[NN][1] + 3); for (i = NN; i >= 0; i--) g.lineTo(T[i][0], T[i][1] + 1.0 - (tv + 1.0) * Math.pow(Math.sin(Math.PI * i / NN), 0.45)); } g.closePath(); g.fill(); g.globalAlpha = 1; }
      // 歯を合わせた口：白くぬって、かみ合わせの線と、歯のさかい目
      if (e.tk > 0.02) {
        g.globalAlpha = Math.min(1, e.tk); g.fillStyle = '#fffaf8'; g.fillRect(-h - 5, bY - 8, h * 2 + 10, H + 20); g.fillStyle = 'rgba(150,110,150,0.30)'; g.beginPath(); pth(g, T, 1); for (i = NN; i >= 0; i--) g.lineTo(T[i][0], T[i][1] - 1.7); g.closePath(); g.fill();
        var MM = T.map(function (p, n) { return [(p[0] + Q[n][0]) / 2, (p[1] * 0.46 + Q[n][1] * 0.54)]; }); g.strokeStyle = '#8c5668'; g.lineWidth = 0.85; g.beginPath(); pth(g, MM, 1); g.stroke(); g.strokeStyle = 'rgba(140,86,104,0.62)'; g.lineWidth = 0.55; for (i = 2; i < NN - 1; i += 2) { var u = Math.abs(i / NN * 2 - 1), z = MM[i]; if (u < 0.20 && i % 4) continue; var hu = T[i][1] - z[1], hd = z[1] - Q[i][1], kk = L(0.42, 0.95, u); g.beginPath(); g.moveTo(z[0], z[1] + hu * kk); g.lineTo(z[0], z[1] - hd * kk); g.stroke(); } g.globalAlpha = 1;
      }
      g.restore(); g.strokeStyle = w.mouthC; g.lineWidth = 1.35; shape(); g.stroke(); g.lineWidth = L(1.9, 1.5, e.rnd); g.beginPath(); pth(g, T, 1); g.stroke();
      g.strokeStyle = 'rgba(214,110,104,0.55)'; g.lineWidth = 1.0; g.beginPath(); g.moveTo(-h * 0.26, bY - 3.4); g.quadraticCurveTo(0, bY - 4.4, h * 0.26, bY - 3.4); g.stroke();
      if (w.lip && odd < 0.5) { g.strokeStyle = 'rgba(240,120,136,0.55)'; g.lineWidth = 2.0; g.beginPath(); g.moveTo(-h * 0.55, bY + H * 0.08); g.quadraticCurveTo(0, bY - 2.4, h * 0.55, bY + H * 0.08); g.stroke(); }
      if (e.tg > 0.02) tongue(g, e.tgx * h * 0.6, bY + H * 0.30, Math.min(h * 0.46, 8.6), 12 * e.tg + H * 0.30, w);
    } else {
      // 口の線：ふつうの弧 → ω（cat） → 波（wav）
      var ML = [], MA = [], MB = [], cyy = mid - c * 0.10, dy = function (x) { var u = cl(Math.abs(x) / h, 0, 1); return mid - 3.6 * Math.sin(Math.PI * u) + 4.2 * u * u * u + 1.8 * (1 - u); }; bot = mid;
      if (w.lip) { // 蒼：うすい桃色のつやのあるくちびる
        g.save(); g.globalAlpha = 1 - 0.75 * Math.min(1, Math.max(e.cat, e.wav * 0.4));
        var lx = h * 0.70, l1 = g.createLinearGradient(0, mid + 1, 0, mid - 7.8), yy = function (x) { var t = Math.abs(x) / h; return mid + c * 0.95 * Math.pow(t, 1.9); }; l1.addColorStop(0, 'rgba(238,116,132,0.74)'); l1.addColorStop(0.55, 'rgba(246,138,148,0.56)'); l1.addColorStop(1, 'rgba(250,150,156,0.10)');
        g.fillStyle = l1; g.beginPath(); g.moveTo(-lx, yy(lx)); g.quadraticCurveTo(-lx * 0.5, mid - 0.4, 0, mid - 0.4); g.quadraticCurveTo(lx * 0.5, mid - 0.4, lx, yy(lx)); g.bezierCurveTo(lx * 0.78, mid - 5.2, lx * 0.42, mid - 7.6, 0, mid - 7.4); g.bezierCurveTo(-lx * 0.42, mid - 7.6, -lx * 0.78, mid - 5.2, -lx, yy(lx)); g.fill();
        g.fillStyle = 'rgba(240,132,146,0.40)'; g.beginPath(); g.moveTo(-lx * 0.92, yy(lx * 0.92)); g.quadraticCurveTo(-lx * 0.34, mid + 3.0, 0, mid + 1.9); g.quadraticCurveTo(lx * 0.34, mid + 3.0, lx * 0.92, yy(lx * 0.92)); g.quadraticCurveTo(lx * 0.4, mid - 0.4, 0, mid - 0.4); g.quadraticCurveTo(-lx * 0.4, mid - 0.4, -lx * 0.92, yy(lx * 0.92)); g.fill();
        g.fillStyle = 'rgba(255,255,255,0.92)'; g.beginPath(); g.ellipse(2.8, mid - 3.6, 2.1, 0.85, 0.05, 0, 7); g.fill(); g.beginPath(); g.ellipse(-2.8, mid - 3.7, 1.0, 0.6, 0, 0, 7); g.fill(); g.restore();
      }
      if (e.tg > 0.02) tongue(g, e.tgx * h * 0.6, L(mid, dy(e.tgx * h * 0.6), e.cat) + 0.3, Math.min(h * 0.44, 9.6), 13.5 * e.tg, w);
      for (i = 0; i <= 24; i++) { t = i / 24; var m1 = 1 - t, px = m1 * m1 * m1 * A[0] + 3 * m1 * m1 * t * A[0] * 0.52 + 3 * m1 * t * t * B[0] * 0.52 + t * t * t * B[0], py = m1 * m1 * m1 * A[1] + 3 * m1 * m1 * t * cyy + 3 * m1 * t * t * cyy + t * t * t * B[1]; if (e.cat > 0) py = L(py, dy(px), e.cat); if (e.wav > 0) py += e.wav * 1.35 * Math.sin(t * Math.PI * 6) * Math.sqrt(Math.sin(Math.PI * t)); ML.push([px, py]); }
      ML.forEach(function (p, n) { var u = Math.abs(n / 12 - 1), h2 = (0.36 + 0.42 * Math.pow(u, 1.6)) * (1 + 0.55 * Math.max(e.cat, e.wav * 0.8, e.puf)); MA.push([p[0], p[1] + h2]); MB.push([p[0], p[1] - h2]); }); g.fillStyle = w.mouthC; g.beginPath(); pth(g, MA, 1); pth(g, MB.reverse()); g.closePath(); g.fill(); g.strokeStyle = w.mouthC;
      if (Math.abs(e.mc) > 0.2 && e.cat < 0.5 && e.wav < 0.75) { g.lineWidth = 1.55 * (w.tick || 1); [[A, -1], [B, 1]].forEach(function (z) { var p = z[0], d = z[1]; g.beginPath(); g.moveTo(p[0] - d * 1.8, p[1] - 0.7 * Math.sign(e.mc)); g.lineTo(p[0] + d * 0.5, p[1] + 0.9 * Math.sign(e.mc)); g.stroke(); }); }
      if (w.lipFn) w.lipFn(g, h, mid, c, e, ML, TT);
      if (w.lip) { g.fillStyle = 'rgba(150,96,112,0.55)'; g.beginPath(); g.ellipse(0, mid - 11.6, 2.6, 0.55, 0, 0, 7); g.fill(); }
    }
    // よだれ：口のはしから、つうっと落ちる
    if (e.dro > 0.02) { var dx = h * 0.42, d0 = bot + (e.mo > 0.03 ? 2.0 : -0.5), dl = 3 + 7 * e.dro; g.strokeStyle = 'rgba(72,122,204,0.80)'; g.lineWidth = 2.9; g.beginPath(); g.moveTo(dx, d0); g.lineTo(dx, d0 - dl); g.stroke(); g.strokeStyle = 'rgba(214,238,255,0.98)'; g.lineWidth = 1.6; g.beginPath(); g.moveTo(dx, d0 + 0.6); g.lineTo(dx, d0 - dl); g.stroke(); drop(g, dx, d0 - dl + 2.6, 2.5, Math.min(1, e.dro * 1.6)); }
    g.restore();
  }
  // 出した舌。(x, y) = つけ根のまん中、w0 = 半分の幅、n = 長さ
  function tongue(g, x, y, w0, n, w) { g.beginPath(); g.moveTo(x - w0, y); g.bezierCurveTo(x - w0 * 1.04, y - n * 0.72, x - w0 * 0.74, y - n, x, y - n); g.bezierCurveTo(x + w0 * 0.74, y - n, x + w0 * 1.04, y - n * 0.72, x + w0, y); g.closePath(); g.fillStyle = '#f2808a'; g.fill(); g.strokeStyle = w.mouthC; g.lineWidth = 1.25; g.stroke(); g.strokeStyle = 'rgba(186,62,80,0.75)'; g.lineWidth = 0.95; g.beginPath(); g.moveTo(x, y - n * 0.10); g.lineTo(x, y - n * 0.60); g.stroke(); g.fillStyle = 'rgba(255,206,204,0.85)'; g.beginPath(); g.ellipse(x - w0 * 0.42, y - n * 0.66, w0 * 0.16, n * 0.13, 0.2, 0, 7); g.fill(); }
})(typeof window !== 'undefined' ? window : globalThis);

// このみ姫の顔。目・まゆ・口の形と色は、立ち絵と、設定シートの「表情バリエーション」から読み取ったもの
(function (F) {
  'use strict';
  F.WHO.hime = { whr: 1, top: 60,
    SKIN: '#fcd7cc', E: 97, x: 47.5, lineC: '#4a2438',
    U: [[-23.4, 4.0], [-17.8, 11.0], [-9.4, 15.9], [0.8, 17.6], [10.6, 15.6], [19.0, 9.0], [25.0, -2.6]],
    L: [[-23.4, 4.0], [-21.8, -6.6], [-14.2, -14.8], [-2.0, -18.0], [10.8, -17.2], [20.0, -11.6], [25.0, -2.6]],
    C: [[-23.4, -5.0], [-15.4, -10.2], [-6.2, -13.2], [3.4, -14.2], [13.2, -13.0], [22.0, -9.0], [29.4, -3.0]],
    H: [[-23.4, -9.0], [-15.6, -1.6], [-6.4, 3.0], [3.4, 4.3], [13.2, 2.0], [22.2, -3.8], [30.0, -11.2]],
    rx: 15.8, ry: 18.0, iy: 0.9, ix: -1.4,
    lash: [[0, 0.8, 0.2], [0.10, 2.4, 0.3], [0.26, 4.6, 0.3], [0.48, 5.6, 0.3], [0.68, 6.0, 0.4], [0.86, 6.4, 0.6], [1, 5.6, 1.2]], wj: 0.90, tail: [-29.2, 1.0],
    wing: [[34.6, -5.4], [30.0, -7.6], [20.6, -13.8], [24.6, -8.2]], lashC: ['#4a2430', '#221628', '#1a1226', '#241c38'],
    spike: [[0.05, -5.8, -2.6, 0.7], [0.12, -5.0, -0.2, 0.6], [0.72, 4.6, 3.4, 0.6], [0.83, 7.4, 3.8, 0.8]],
    low: [[0.60, 0.5, -1.7], [0.69, 1.1, -1.9], [0.78, 1.8, -1.6], [0.87, 1.9, -1.1]], lowC: '#54263a', lid: 7.8, fold: [[-21.0, 21.4], [-13.0, 25.6], [-2.0, 26.8], [10.0, 25.0], [22.4, 18.6]], foldW: 0.62, foldC: '170,84,84', crease: null,
    white: ['#f3ebf2', '#c2b6cc'], shy: 6.0,
    iris: { rim: '#2a0f2a', top: '#43143c', a: '#823058', b: '#c04a60', c: '#ea6673', d: '#f69a94', pu: '#2a1230', ring: 'rgba(90,16,40,0.5)', ray: '255,140,150', hot: 'rgba(255,220,216,0.95)', cell: 0,
      fn: function (g, cx, cy, rx, ry, s, e, T) {
        var X = function (x) { return cx + x * rx * s; }, Y = function (y) { return cy + y * ry; }, q = g.createLinearGradient(0, Y(1), 0, Y(-1));
        // 上：暗い赤紫。見る人の左がわは、少し紫に寄る
        q.addColorStop(0, '#3c1838'); q.addColorStop(0.16, '#5c2446'); q.addColorStop(0.40, '#8a3059'); q.addColorStop(0.72, '#8e3259'); q.addColorStop(1, '#7a2a4c'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2);
        T.glow(g, X(-0.62), Y(-0.02), rx * 0.62, 'rgba(144,66,132,0.66)', 1.4);
        // 下の扇：明るい朱。右は水平のすこし下、左はななめ下で切れる
        q = g.createLinearGradient(0, Y(0.05), 0, Y(-1)); q.addColorStop(0, '#d8505f'); q.addColorStop(0.36, '#ea6673'); q.addColorStop(1, '#f68e8c'); g.fillStyle = q; g.beginPath(); g.moveTo(X(0.10), Y(0.10)); g.quadraticCurveTo(X(0.66), Y(0.06), X(1.04), Y(-0.24)); g.lineTo(X(1.1), Y(-1.1)); g.lineTo(X(-0.72), Y(-1.1)); g.lineTo(X(-0.74), Y(-0.62)); g.quadraticCurveTo(X(-0.40), Y(-0.36), X(-0.20), Y(0.0)); g.closePath(); g.fill();
        T.glow(g, X(0.20), Y(-0.78), rx * 0.80, 'rgba(255,178,166,0.55)', 0.62);
        // 放射の、クリーム色の筋
        [[-0.13, -0.42, -0.24, -0.76, 1.0], [0.10, -0.48, 0.12, -0.82, 1.15], [0.32, -0.42, 0.44, -0.74, 1.15], [0.52, -0.30, 0.72, -0.54, 0.95]].forEach(function (r) { var x0 = X(r[0]), y0 = Y(r[1]), x1 = X(r[2]), y1 = Y(r[3]), dx = x1 - x0, dy = y1 - y0, l = Math.hypot(dx, dy), nx = -dy / l * r[4], ny = dx / l * r[4]; g.fillStyle = 'rgba(255,222,212,0.90)'; g.beginPath(); g.moveTo(x0, y0); g.quadraticCurveTo(x0 + dx * 0.62 + nx * 1.5, y0 + dy * 0.62 + ny * 1.5, x1, y1); g.quadraticCurveTo(x0 + dx * 0.62 - nx * 1.5, y0 + dy * 0.62 - ny * 1.5, x0, y0); g.fill(); });
        // 上のまん中：青灰の、さかさの三角（空のうつりこみ）
        q = g.createLinearGradient(0, Y(0.95), 0, Y(0.32)); q.addColorStop(0, '#3a467e'); q.addColorStop(0.5, '#4a5ca2'); q.addColorStop(1, '#5a6eb6'); g.fillStyle = q; g.beginPath(); g.moveTo(X(-0.42), Y(0.80)); g.quadraticCurveTo(X(-0.14), Y(1.06), X(0.14), Y(0.90)); g.quadraticCurveTo(X(0.12), Y(0.56), X(-0.02), Y(0.40)); g.quadraticCurveTo(X(-0.08), Y(0.34), X(-0.16), Y(0.42)); g.quadraticCurveTo(X(-0.32), Y(0.58), X(-0.42), Y(0.80)); g.closePath(); g.fill();
        // 瞳孔
        g.fillStyle = '#28102e'; g.beginPath(); g.ellipse(cx, Y(0.0), rx * 0.265, ry * 0.285, 0, 0, 7); g.fill(); g.fillStyle = 'rgba(86,40,78,0.55)'; g.beginPath(); g.ellipse(X(0.02), Y(-0.03), rx * 0.13, ry * 0.15, 0, 0, 7); g.fill();
        if (e.glw > 0.02) { g.globalAlpha = Math.min(1, e.glw); q = g.createRadialGradient(cx, Y(-0.1), 0, cx, Y(-0.1), ry * 1.05); q.addColorStop(0, 'rgba(255,236,236,0.95)'); q.addColorStop(0.26, 'rgba(255,120,140,0.92)'); q.addColorStop(0.7, 'rgba(240,40,90,0.60)'); q.addColorStop(1, 'rgba(240,40,90,0.10)'); g.fillStyle = q; g.fillRect(cx - rx, cy - ry, rx * 2, ry * 2); g.globalAlpha = 1; }
      },
      // 光：見る人の左にやわらかい丸、右上に小さい白、左下のふちに短い白
      hl: function (g, cx, cy, rx, ry, s, ha, ur, ux, uy, U, T) {
        var x = cx - rx * 0.62 * s + ux, y = Math.min(cy + ry * 0.27, U[Math.round(40 * (s > 0 ? 0.30 : 0.64))][1] - 5.4) + uy, r = rx * 0.29 * (1 + 0.2 * ur), q; g.globalAlpha = ha;
        q = g.createRadialGradient(x - r * 0.1, y + r * 0.2, 0, x, y, r); q.addColorStop(0, '#ffffff'); q.addColorStop(0.58, '#f4f8ff'); q.addColorStop(0.82, 'rgba(206,214,250,0.92)'); q.addColorStop(1, 'rgba(170,150,226,0)'); g.fillStyle = q; g.beginPath(); g.ellipse(x, y, r, r * 1.06, 0, 0, 7); g.fill();
        g.fillStyle = '#ffffff'; var y2 = Math.min(cy + ry * 0.55, U[Math.round(40 * (s > 0 ? 0.72 : 0.22))][1] - 4.0); g.beginPath(); g.ellipse(cx + rx * 0.52 * s + ux, y2 + uy, rx * 0.125 * (1 + 0.3 * ur), ry * 0.115 * (1 + 0.3 * ur), 0, 0, 7); g.fill();
        g.beginPath(); g.ellipse(cx - rx * 0.76 * s, cy - ry * 0.40, rx * 0.15, ry * 0.062, 0.45 * s, 0, 7); g.fill();
        if (ur > 0.02) { g.globalAlpha = ha * ur * 0.9; g.beginPath(); g.ellipse(cx + rx * 0.20 * s - ux, cy - ry * 0.60 + uy, rx * 0.40, ry * 0.15, 0, 0, 7); g.fill(); g.globalAlpha = ha * ur * 0.75; g.beginPath(); g.ellipse(cx + rx * 0.60 * s + uy, cy - ry * 0.14 - ux, rx * 0.11, ry * 0.09, 0, 0, 7); g.fill(); } g.globalAlpha = 1;
      } },
    // 目じりの、青いくさび
    lashFn: function (g, wy, cls, U, A, T) { if (cls < 0.05) return; var a = wy([36.6, -7.2], 0.3), b = wy([28.4, -2.6], 0.3), c = wy([25.4, -11.0], 0.2); g.globalAlpha = cls; g.fillStyle = '#34427e'; g.beginPath(); g.moveTo(b[0], b[1]); g.quadraticCurveTo(L(a[0], b[0], 0.5), L(a[1], b[1], 0.5) - 0.8, a[0], a[1]); g.quadraticCurveTo(L(a[0], c[0], 0.5), L(a[1], c[1], 0.5) + 1.2, c[0], c[1]); g.quadraticCurveTo(L(b[0], c[0], 0.4), L(b[1], c[1], 0.4), b[0], b[1]); g.closePath(); g.fill(); g.globalAlpha = 1; },
    brow: { p: [[-27.0, 38.6], [-15, 43.8], [-1, 45.8], [13.0, 43.6], [29.0, 35.4]], w: [0.4, 1.5, 1.9, 1.5, 0.4], c: '#3a2740' },
    my: 36, ny: 30.5, tick: 0.62, mouthC: '#5a2636', lip: 0, blush: '244,112,116', nose: 1,
    // 鼻：小さな木の葉の光と、その下の点
    noseFn: function (g, ny, T) { g.fillStyle = 'rgba(255,248,242,0.96)'; g.beginPath(); g.moveTo(-0.9, ny + 7.6); g.quadraticCurveTo(1.8, ny + 5.4, 2.8, ny + 1.7); g.quadraticCurveTo(1.4, ny + 0.6, 0.0, ny + 1.1); g.quadraticCurveTo(-1.3, ny + 3.8, -0.9, ny + 7.6); g.fill(); g.fillStyle = 'rgba(92,40,58,0.92)'; g.beginPath(); g.moveTo(-1.1, ny - 1.6); g.quadraticCurveTo(0.6, ny - 0.4, 1.3, ny - 2.2); g.quadraticCurveTo(0.9, ny - 3.8, -0.1, ny - 3.6); g.quadraticCurveTo(-0.9, ny - 2.8, -1.1, ny - 1.6); g.fill(); },
    // 口の線のまん中は、桃色。下に、うすいくちびるの影
    lipFn: function (g, h, mid, c, e, ML, T) { if (e.cat > 0.5 || e.wav > 0.7) return; g.strokeStyle = '#dc8488'; g.lineWidth = 1.15; g.lineCap = 'round'; g.beginPath(); for (var i = 9; i <= 15; i++) i === 9 ? g.moveTo(ML[i][0], ML[i][1]) : g.lineTo(ML[i][0], ML[i][1]); g.stroke(); g.strokeStyle = 'rgba(232,130,132,0.55)'; g.lineWidth = 1.3; g.beginPath(); g.moveTo(-h * 0.22, mid - 3.5); g.quadraticCurveTo(0, mid - 4.7, h * 0.22, mid - 3.5); g.stroke(); },
    // 顔の上半分にかかる、紫のかげ（闇の微笑）
    drkFn: function (g, a, w, T) { var q = g.createLinearGradient(0, 178, 0, 40); q.addColorStop(0, 'rgba(38,22,72,0)'); q.addColorStop(0.06, 'rgba(38,22,72,' + 0.80 * a + ')'); q.addColorStop(0.44, 'rgba(48,26,80,' + 0.66 * a + ')'); q.addColorStop(0.72, 'rgba(70,40,100,' + 0.30 * a + ')'); q.addColorStop(1, 'rgba(90,56,120,' + 0.10 * a + ')'); g.fillStyle = q; g.fillRect(-106, 0, 212, 178); }
  };
  function L(a, b, t) { return a + (b - a) * t; }
  F.SETS.hime = {
    // ── 設定シートにある表情 ──
    normal: { label: '通常（穏やか）', open: 0.92, mw: 32, mc: 0.60, bl: 0.6 },
    smile: { label: 'やさしい笑顔（安心させる）', open: 0, arc: 1, by: 1.5, ba: -4, mw: 37, mc: 1.0, bl: 1.05 },
    gentle: { label: 'ほほえみ', open: 0.70, low: 0.22, by: 1.5, ba: -5, mw: 35, mc: 0.92, bl: 0.85 },
    worry: { label: '心配（気がかり・不安）', open: 0.96, by: 2, ba: -13, mo: 0.16, mw: 18, mc: -0.12, mt: 0, bl: 0.5 },
    surprise: { label: '驚き（はっとする）', open: 1.10, is: 0.92, by: 6, ba: -7, bb: 1.2, rnd: 0.85, mo: 0.68, mw: 17, mc: 0, mt: 0, bl: 0.6 },
    sad: { label: '悲しみ（切なさ・涙をこらえる）', open: 0.43, tilt: -0.16, gy: -2.5, by: -1.5, ba: -13, bb: 0.7, uru: 0.7, mw: 24, mc: 0.02, bl: 0.4, tear: 0.6 },
    lonely: { label: '孤独（ひとりで抱える寂しさ）', open: 0.36, tilt: -0.06, gx: -2.5, gy: -4.0, by: -2.5, ba: -9, bb: 0.6, mw: 21, mc: 0.02, bl: 0.35 },
    resolve: { label: '決意（守りたい・強い意志）', open: 0.80, tilt: 0.42, by: -5, ba: 11, bb: 0.35, mw: 25, mc: 0.06, bl: 0.45 },
    dark: { label: '闇の微笑（なにかを知るような）', open: 0.52, tilt: 0.25, low: 0.16, by: -5, ba: 5, bb: 0.5, mw: 36, mc: 0.82, ma: 0.35, bl: 0, drk: 1, glw: 0.18 },
    puzzled: { label: '戸惑い（迷い）', open: 0, arc: 0.72, by: 0.5, ba: -13, mw: 26, mc: 0.50, bl: 1.45 },
    thanks: { label: '感謝', open: 0, arc: 0.85, by: 2, ba: -6, mw: 33, mc: 0.92, bl: 1.0 },
    melan: { label: '憂い', open: 0.37, tilt: 0.10, gx: 3.5, gy: -3.5, by: -3, ba: -4, bb: 0.6, mw: 24, mc: 0.25, bl: 0.4 },
    waver: { label: '惑い（揺れる）', open: 0.58, gx: -3.5, gy: -1.0, by: 1, ba: -15, bb: 0.8, uru: 0.6, mw: 14, mc: -0.30, bl: 0.4 },
    relief: { label: '安堵（ほっとする）', open: 0, arc: 0.9, by: 3, ba: -9, mo: 0.11, mw: 31, mc: 0.80, mt: 0, bl: 1.05 },
    pray: { label: '祈り（願いを込めて）', open: 0, by: -1, ba: -7, bb: 0.8, mw: 17, mc: 0.10, bl: 0.5 },
    // ── 動きと、ほかの場面のための表情（設定シートに無いもの） ──
    laugh: { label: 'うれしい！', open: 0.94, low: 0.14, by: 3, ba: -5, mw: 37, mc: 0.9, mo: 0.58, bl: 0.95, kira: 1 },
    shy: { label: '照れる', open: 0.62, low: 0.18, gx: -4, gy: -4, by: 0.5, ba: -12, mw: 22, mc: 0.45, bl: 1.6, bls: 0.6 },
    down: { label: '目を伏せる', open: 0.52, tilt: -0.55, gy: -9, by: 0, ba: -18, bb: 0.75, uru: 0.6, mw: 19, mc: -0.15, bl: 0.45 },
    call: { label: '呼びかける', open: 1.0, by: 4, ba: -10, mw: 28, mc: 0.25, mo: 0.60, bl: 0.6 },
    cry: { label: 'なみだ', open: 0.50, tilt: -0.35, low: 0.18, gy: -3, by: 0, ba: -17, bb: 0.6, knit: 0.4, uru: 1, tear: 1, run: 0.9, mw: 21, mc: 0.20, wav: 0.4, bl: 0.9 },
    closed: { label: '目を閉じる', open: 0, mc: 0.6 }
  };
  F.HIME_GROUPS = [['設定シートの表情', ['normal', 'smile', 'worry', 'surprise', 'sad', 'lonely', 'resolve', 'dark', 'puzzled', 'thanks', 'melan', 'waver', 'relief', 'pray']], ['場面のための表情', ['gentle', 'laugh', 'shy', 'call', 'down', 'cry']]];
  // しゃべる口は、ひかえめに（あごを大きく開けない）
  var say0 = F.say; F.say = function (e, v, k, who) { var o = say0(e, v, k, who), q = F.VOW[v], n = F.SETS.hime.normal; if ((who || F.who) !== 'hime' || !q) return o; o.mo = L(e.mo || 0, q.mo * 0.60, k); o.mw = L(e.mw, (Math.min(e.mw, n.mw) * 0.35 + n.mw * 0.65) * q.w * 0.78, k); return o; };
})(typeof window !== 'undefined' ? window.FACE : globalThis.FACE);
