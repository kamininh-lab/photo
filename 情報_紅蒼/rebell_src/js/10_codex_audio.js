// Codex 担当: BGM と効果音（window.REBELL_AUDIO）
(function () {
  'use strict';

  // 通常160ms先読み。裏タブでは延長し、長い中断は演奏位置を飛ばす。
  const LOOKAHEAD = 0.16, HIDDEN_AHEAD = 1.25, INTERVAL = 25;
  const SILENT = 0.0001;
  let ctx = null, master = null, fx = null, music = null, noiseBuffer = null, tapDest = null;
  let compressor = null, current = null, wanted = null, timer = null;
  let muted = false, volume = 0.72;
  const voices = new Set(), graph = [], lastSfx = new Map();
  const hz = n => 440 * Math.pow(2, (n - 69) / 12);
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const safe = fn => function (...args) {
    try { return fn(...args); } catch (_) { return undefined; }
  };
  const dB = v => Math.pow(10, (v || 0) / 20);      // dB → 掛ける数（なければ 1）
  const BGM_LEVEL = 0.36, SFX_LEVEL = 0.72;      // 曲と効果音の、ふだんの大きさ
  let mix = null;      // いまのステージのつりあい（setMix）
  const recent = new Map();      // 効果音の名前（'' = 全部）→ 近ごろ鳴った数（tally）
  const disconnect = node => { try { node.disconnect(); } catch (_) {} };
  const running = () => ctx && ctx.state === 'running';
  const rows = text => text.split('|').map(row =>
    row.trim().split(/\s+/).map(n => n === '-' ? null : Number(n)));
  const chords = text => text.split('|').map(row => row.split(',').map(Number));

  // 各行1小節、各音は8分音符。前半A、後半Bの全16小節。
  const scores = {
    title: {
      bpm: 96, loop: true,
      harmony: chords('45,48,52|41,45,48|48,52,55|43,47,50|' +
        '45,48,52|41,45,48|38,41,45|40,44,47|' +
        '41,45,48|43,47,50|45,48,52|48,52,55|' +
        '38,41,45|41,45,48|40,44,47|40,44,47'),
      melody: rows('76 - - - 72 - - -|69 - - - 72 - - -|' +
        '79 - - 76 - - 72 -|71 - - - 74 - - -|' +
        '76 - 79 - 81 - 76 -|77 - - - 76 - 72 -|' +
        '74 - - - 69 - 72 -|71 - - 68 - - - -|' +
        '77 - 81 - 84 - 81 -|79 - 83 - 86 - 83 -|' +
        '81 - 84 - 88 - 84 -|79 - 76 - 84 - 79 -|' +
        '81 - - 77 - 74 - -|77 - 76 - 72 - 69 -|' +
        '71 - 76 - 80 - 83 -|80 - 76 - 71 - - -')
    },
    // 静かな月の場面の曲「月の汀」（第3章 第2話 大浜海岸のために作った。2026-12-23 から、大浜海岸は録音の曲「海」= 09_bgm_umi.js）。ニ短調のゆっくりした曲で、タイトルと同じ静かな鳴らし方（arrange の title の枝）
    moon: {
      bpm: 76, loop: true,
      harmony: chords('50,53,57|46,50,53|48,53,57|48,52,55|' +
        '50,53,57|46,50,53|43,46,50|45,49,52|' +
        '46,50,53|48,52,55|50,53,57|53,57,60|' +
        '43,46,50|46,50,53|45,49,52|45,49,52'),
      melody: rows('81 - - - 77 - 74 -|77 - - - 74 - - -|' +
        '72 - 77 - 81 - - -|79 - - 76 - - 72 -|' +
        '81 - - - 77 - 74 -|82 - - - 77 - 74 -|' +
        '79 - - 74 - 70 - -|76 - - - 73 - - -|' +
        '74 - 77 - 82 - 77 -|76 - 79 - 84 - 79 -|' +
        '77 - 81 - 86 - 81 -|84 - 81 - 77 - 72 -|' +
        '79 - - 82 - 79 - -|77 - 74 - 70 - 74 -|' +
        '76 - - - 73 - 76 -|81 - - - - - - -')
    },
    city: {
      bpm: 140, loop: true,
      harmony: chords('45,48,52|45,48,52|41,45,48|43,47,50|' +
        '45,48,52|48,52,55|38,41,45|40,44,47|' +
        '41,45,48|43,47,50|45,48,52|48,52,55|' +
        '38,41,45|41,45,48|40,44,47|40,44,47'),
      melody: rows('76 - 76 79 81 - 79 76|72 76 - 79 76 72 71 -|' +
        '69 - 72 76 77 76 72 -|71 74 79 - 78 74 71 -|' +
        '76 79 81 - 84 81 79 76|79 - 76 72 76 - 79 84|' +
        '81 77 74 - 77 76 74 72|71 - 68 71 76 - 80 -|' +
        '81 84 89 - 88 84 81 77|83 86 91 - 86 83 79 -|' +
        '88 - 84 81 84 88 91 88|84 79 76 - 79 84 88 -|' +
        '86 - 81 77 81 86 89 86|84 81 77 76 77 81 84 -|' +
        '83 80 76 - 80 83 88 83|80 76 71 68 71 - 76 -')
    },
    school: {
      bpm: 126, loop: true,
      harmony: chords('45,48,52|41,45,48|38,41,45|45,48,52|' +
        '41,45,48|38,41,45|40,44,47|45,48,52|' +
        '41,45,48|45,48,52|38,41,45|41,45,48|' +
        '45,48,52|38,41,45|40,44,47|45,48,52'),
      // 主旋律はヨナ抜き短音階 A B C E F。
      melody: rows('69 - 71 72 76 - 72 -|77 76 72 - 71 69 - -|' +
        '71 - 72 76 77 - 76 72|71 69 - 72 71 - 69 -|' +
        '72 - 76 77 81 - 77 76|77 76 72 - 71 72 76 -|' +
        '71 - 76 77 76 72 71 -|69 - 72 76 72 - 69 -|' +
        '81 - 83 84 88 - 84 83|81 76 81 - 84 83 81 -|' +
        '83 84 88 - 89 88 84 83|81 - 77 76 77 81 84 -|' +
        '88 - 84 83 81 76 72 -|77 76 72 71 72 - 76 -|' +
        '83 - 77 76 72 71 76 71|69 - 72 71 69 - - -')
    },
    boss: {
      bpm: 162, loop: true,
      harmony: chords('40,43,47|40,43,47|41,45,48|40,43,47|' +
        '36,40,43|38,42,45|40,43,47|35,39,42|' +
        '36,40,43|38,42,45|40,43,47|41,45,48|' +
        '45,48,52|41,45,48|35,39,42|35,39,42'),
      melody: rows('76 76 - 79 78 76 75 -|76 83 82 79 78 - 76 -|' +
        '77 81 84 - 83 81 77 76|79 78 76 - 75 76 78 -|' +
        '79 - 76 72 76 79 83 84|81 78 74 - 78 81 86 -|' +
        '83 79 78 76 79 78 76 75|75 - 78 81 83 81 78 75|' +
        '84 88 91 - 90 88 84 83|86 90 93 - 90 86 81 -|' +
        '88 83 88 91 95 - 91 88|89 88 84 81 84 89 93 89|' +
        '93 91 88 - 84 88 93 96|89 84 81 77 81 84 89 -|' +
        '87 83 81 78 75 78 83 87|95 90 87 83 81 78 75 -')
    },
    // 中ボス戦（黒瀬 龍士）。神妙な曲: 遅く、音数を絞った、和の音階（都節 D E♭ G A B♭）。
    // 和音の欄は、低い持続音と笙ふうの響きに使う。旋律は尺八ふう（「-」のあいだは前の音を伸ばす）。編曲は solemn()
    midboss: {
      bpm: 88, loop: true,
      harmony: chords('38,45,50|38,45,51|38,43,50|38,46,50|38,45,50|39,46,51|38,43,50|38,45,51|' +
        '38,45,50|43,46,50|39,46,51|38,45,50|45,50,51|43,46,50|39,46,51|38,45,50'),
      melody: rows('62 - - - 63 - 62 -|57 - - - - - 58 -|62 - - 67 - - 69 -|70 - 69 - 67 - - -|' +
        '69 - - - 70 - 69 67|63 - - - 62 - - -|67 - 69 - 70 - 74 -|75 - 74 - 69 - - -|' +
        '74 - 75 74 70 - 69 -|67 - 69 70 74 - - -|75 - 79 - 81 - 79 75|74 - - 70 69 - 67 -|' +
        '81 - 82 81 79 - 75 -|74 75 74 70 69 - 67 -|63 - 62 - 58 - 57 -|62 - - - - - - -')
    },
    // 住用のマングローブ（第3章 第4話、77_roguelite.js）。水の上をゆっくり進む、明るすぎない E マイナー。
    // 三角波の分散和音と、水音のような軽い打ち物。編曲は arrange() の 'mangrove' の枝
    mangrove: {
      bpm: 112, loop: true,
      harmony: chords('40,43,47|36,40,43|38,42,45|40,43,47|45,48,52|43,47,50|41,45,48|35,39,42|' +
        '40,43,47|36,40,43|38,42,45|43,47,50|45,48,52|41,45,48|35,39,42|35,39,42'),
      melody: rows('76 - 79 - 81 - 79 76|72 - - - 76 - - -|74 - 78 - 81 - 78 74|76 - - - - - 71 -|' +
        '72 - 76 - 79 - 76 -|74 - 71 - 67 - 71 -|72 - - 69 - 72 - 76|75 - - - 71 - - -|' +
        '83 - 81 79 - 76 - 79|84 - 83 - 79 - 76 -|81 - 78 - 74 - 78 81|79 - - - 83 - - -|' +
        '81 - 84 - 88 - 84 81|77 - 76 - 72 - 69 -|71 - 75 - 78 - 83 -|81 - 78 - 75 - - -')
    },
    // 古仁屋（第3章 第5話、78_survivor.js）。押し寄せる影の中を走りつづける、速めの D マイナー（私の解釈）。
    // 16 分の分散和音・8 分で刻むベース・4 つ打ちのキック。後半（9 小節目から）は旋律が高くなる。編曲は arrange() の 'koniya' の枝
    koniya: {
      bpm: 150, loop: true,
      harmony: chords('38,41,45|34,38,41|36,40,43|33,37,40|38,41,45|34,38,41|31,34,38|33,37,40|' +
        '41,45,48|36,40,43|38,41,45|34,38,41|43,46,50|36,40,43|33,37,40|45,49,52'),
      melody: rows('74 - 77 - 81 - 77 74|82 - 81 - 77 - 74 -|76 - 79 - 84 - 79 76|73 - 76 - 81 - - -|' +
        '74 - 77 - 81 - 86 -|84 - 82 - 81 - 77 -|79 - 82 - 79 77 74 -|73 - 76 - 79 - 81 -|' +
        '81 - - 84 81 - 77 -|79 - - 76 79 - 84 -|86 - 84 - 81 - 77 -|82 - 81 - 77 - 74 -|' +
        '79 - 82 - 86 - 82 -|84 - 79 - 76 - 72 -|73 - 76 - 81 - 85 -|88 - 85 - 81 - 76 -')
    },
    // 古仁屋の月食（78_survivor.js、2026-12-05 の作りこみ。私の解釈）。月が欠けて赤くなる 1 分間: 遅く暗い D マイナー。
    // 低い持続音・心臓の音のようなキック（どくん、どくん）・まばらな三角波の旋律・ときどき鐘。編曲は arrange() の 'eclipse' の枝
    eclipse: {
      bpm: 96, loop: true,
      harmony: chords('38,41,45|38,41,45|34,38,41|33,37,40|31,34,38|34,38,41|39,43,46|33,37,40|' +
        '38,41,45|34,38,41|31,34,38|38,41,45|39,43,46|38,41,45|31,34,38|33,37,40'),
      melody: rows('74 - - - - - 72 -|69 - - - 70 - - -|74 - - - 77 - 74 -|73 - - - - - - -|' +
        '70 - - - 69 - 67 -|65 - - - 67 - 69 -|70 - - - 67 - 63 -|61 - - - - - - -|' +
        '74 - - 77 - - 81 -|82 - - - 81 - 77 -|79 - - - 77 - 74 -|77 - - - 74 - - -|' +
        '75 - - - 79 - 82 -|81 - - - 77 - 74 -|74 - 70 - 67 - 70 -|73 - - - - - - -')
    },
    // 与論港（第4章 第1話、80_gull.js）。カモメに乗って嵐の海を越える、軽くて前へ進む B マイナー → D メジャー（私の解釈）。
    // 浮かぶような三角波の分散和音・はねるベース・風の音。後半（9 小節目から）は明るく高くなる。編曲は arrange() の 'gull' の枝
    gull: {
      bpm: 132, loop: true,
      harmony: chords('35,38,42|43,47,50|38,42,45|45,49,52|35,38,42|43,47,50|40,43,47|42,46,49|' +
        '38,42,45|45,49,52|35,38,42|43,47,50|38,42,45|45,49,52|43,47,50|45,49,52'),
      melody: rows('78 - 76 74 - 71 74 -|79 - 78 76 - 74 71 -|74 - 76 78 - 81 78 -|76 - - - 73 - 76 -|' +
        '78 - 76 74 - 71 74 -|79 - 81 83 - 79 76 -|76 - 74 71 - 67 71 -|73 - - 70 - 73 78 -|' +
        '81 - 78 - 81 - 86 -|85 - 81 - 76 - 81 -|83 - 81 78 - 74 78 -|79 - - - 83 - 86 -|' +
        '86 - 85 83 - 81 78 -|81 - 83 85 - 88 85 -|86 - 83 79 - 83 86 -|85 - - - 81 - 76 -')
    },
    clear: { bpm: 120, loop: false, seconds: 4.35 },
    gameover: { bpm: 120, loop: false, seconds: 4.4 }
  };
  // 与論港の嵐（第4章 第1話の始まりから、ジズを落とすまで。80_gull.js。朝になると gull へもどる）。
  //   2026-12-07 の要望「嵐の騒然としたステージにして」。gull と同じ和音と旋律を、速く・低く・荒く（私の解釈）。編曲は arrange() の 'gull_storm' の枝
  scores.gull_storm = { bpm: 144, loop: true, harmony: scores.gull.harmony, melody: scores.gull.melody };
  // 録音から作った曲（09_bgm_*.js。file = { src: mp3 の data URL, loopStart, loopEnd }）。
  // 音はその録音を流す。harmony / melody は、スタイルランクが高いときに重なる音（overdrive）だけに使う
  // 百合ヶ浜（第4章 第5話、85_uta.js。角崎卿との歌合 = リズムアクション。2026-12-13、私の解釈）。E の都節（E F A B C）の、拍のはっきりした戦いの曲。
  //   太鼓（表の拍）・拍子木（裏の 8 分）・三味線ふうの低音・尺八ふうの旋律。編曲は utaArr()。uta_kyu は「急」の幕: 同じ和音と旋律を、速く・太鼓を細かく
  scores.uta = {
    bpm: 112, loop: true,
    harmony: chords('40,47,52|45,48,52|41,45,48|40,47,52|40,47,52|45,48,52|41,45,48|40,47,52|' +
      '45,48,52|41,45,48|45,48,52|40,47,52|41,45,48|45,48,52|41,45,48|40,47,52'),
    melody: rows('76 - 77 76 72 - 71 -|69 - 71 72 76 - - -|77 - 76 72 71 - 69 -|71 - 72 71 69 65 64 -|' +
      '76 - 77 76 72 - 71 -|69 - 72 76 81 - 77 -|76 77 76 72 71 - 72 -|76 - - - 71 - 76 -|' +
      '81 - 83 81 77 - 76 -|72 - 76 77 81 - - -|84 - 83 81 77 - 76 -|77 - 76 72 71 - 69 -|' +
      '81 - 81 83 84 - 88 -|89 - 88 84 83 - 81 -|77 76 72 71 72 76 77 81|76 - - - 76 - - -')
  };
  scores.uta_kyu = { bpm: 132, loop: true, harmony: scores.uta.harmony, melody: scores.uta.melody };
  // 百合ヶ浜の「序の幕」（2026-12-16 の「角崎戦を、もっと古文や和風っぽい雰囲気に」。私の解釈）。歌合は平安の宮中の催しなので、序だけ雅楽ふうに。
  //   E の律（平調ふう: E F# A B C#）。速さは uta と同じ 112（音符の時計は、曲の拍で数えるため）。序 = 雅楽ふう → 破 = 都節（uta）→ 急 = 都節を速く（uta_kyu）。編曲は gakuArr()
  scores.uta_jo = {
    bpm: 112, loop: true,
    harmony: chords('40,45,47|40,45,47|45,47,52|42,45,47|40,45,47|45,49,52|47,49,52|40,45,47|' +
      '45,47,52|47,52,57|45,49,52|40,45,47|45,47,52|42,45,47|47,49,52|40,45,47'),
    melody: rows('71 - - - 69 - 66 -|64 - - - - - 66 69|71 - - 73 71 - 69 -|66 - - - 64 - - -|' +
      '76 - - - 73 - 71 -|69 - - 71 73 - - -|71 - 69 - 66 - 69 -|71 - - - - - - -|' +
      '76 - - 78 76 - 73 -|71 - - - 73 - 76 -|78 - - - 76 - 73 -|71 - 69 - 71 - - -|' +
      '73 - - - 71 - 69 -|66 - - 69 71 - - -|69 - 66 - 64 - 66 -|64 - - - - - - -')
  };
  // 第4章の外伝「月が分かたれた夜」（86_twin.js。二柱の月の神の、神話の夜。2026-12-13、私の解釈）。
  //   kamiyo「神代（かみよ）」= D の琉球音階（D F# G A C#）。笙ふうの高い和音・竜笛ふうの旋律・三線ふうのつまびき・鈴。編曲は kamiArr()。
  //   kamiyo_ikusa = 同じ曲を速く、太鼓と三線の低音を足す（影を祓う段）。wakare「別れ」= 同じ旋律を遅く・低く、つまびきだけで（仲違いから終わりまで）。
  //   shoku「蝕」= D の都節（D E♭ G A B♭）。月を喰う「夜喰み」との戦い。編曲は utaArr()（太鼓・拍子木・三味線ふうの低音）
  scores.kamiyo = {
    bpm: 66, loop: true,
    harmony: chords('38,45,50|38,45,54|43,50,54|38,45,50|42,45,49|43,50,54|45,49,57|38,45,50|' +
      '43,50,54|45,49,57|42,45,49|43,50,54|38,45,54|43,50,54|45,49,57|38,45,50'),
    melody: rows('74 - - - 78 - 79 -|81 - - - - - 79 -|78 - 79 - 81 - 85 -|86 - - - - - - -|' +
      '85 - - - 81 - 79 -|78 - - 79 - - 81 -|79 - 78 - 74 - 73 -|74 - - - - - - -|' +
      '86 - - 85 - - 81 -|85 - - - 86 - 90 -|91 - 90 - 86 - 85 -|81 - - - - - 79 -|' +
      '78 - 81 - 86 - 85 -|81 - 79 - 78 - 74 -|73 - 74 - 78 - 73 -|74 - - - - - - -')
  };
  scores.kamiyo_ikusa = { bpm: 92, loop: true, harmony: scores.kamiyo.harmony, melody: scores.kamiyo.melody };
  scores.wakare = { bpm: 56, loop: true, harmony: scores.kamiyo.harmony, melody: scores.kamiyo.melody };
  scores.shoku = {
    bpm: 104, loop: true,
    harmony: chords('38,45,50|38,45,51|39,46,51|38,45,50|43,46,50|39,46,51|38,43,50|38,45,51|' +
      '38,45,50|43,46,50|39,46,51|45,50,51|38,45,50|39,46,51|43,46,50|38,45,50'),
    melody: rows('74 - 75 74 70 - 69 -|67 - 69 70 74 - - -|75 - 74 70 69 - 67 -|69 - 70 69 67 63 62 -|' +
      '74 - 75 74 79 - 75 -|74 75 74 70 69 - 70 -|74 - - 75 - - 79 -|81 - 79 - 75 - 74 -|' +
      '86 - 87 86 82 - 81 -|79 - 81 82 86 - - -|87 - 86 82 81 - 79 -|81 - 82 81 79 75 74 -|' +
      '86 - 86 87 91 - 87 -|86 87 86 82 81 - 79 -|75 74 70 69 70 74 75 79|74 - - - 74 - - -')
  };
  // 第5章 第1話（佐多岬。87_sata.js。2026-12-16、私の解釈）: 祭りの朝の岬。D の律（D E G A B）。編曲は misakiArr()（篠笛ふうの旋律・太鼓・鉦・低い持続音）。
  //   御崎祭りの行列は「笛や太鼓」で浦をめぐる（広報誌）ので、遠くから聞こえる祭りの音のような編曲にした（曲そのものは、祭りの曲ではなく、この物語のための作曲）
  scores.misaki = {
    bpm: 92, loop: true,
    harmony: chords('38,45,50|43,50,55|43,50,55|45,52,57|38,45,50|40,47,52|45,52,57|38,45,50|' +
      '43,50,55|43,50,55|45,52,57|38,45,50|43,50,55|38,45,50|45,52,57|38,45,50'),
    melody: rows('74 - 76 - 79 - 81 -|83 - 81 79 76 - - -|79 - 81 - 83 86 83 -|81 - - - 79 - 76 -|' +
      '74 - 76 79 81 - 79 -|76 - 74 - 71 - 74 -|76 - 79 - 81 - 79 76|74 - - - - - - -|' +
      '86 - 83 - 86 - 88 -|86 - 83 81 79 - - -|81 - 83 - 86 - 83 81|79 - 76 - 79 - 81 -|' +
      '83 - 81 79 81 - 83 -|86 - - 83 81 - 79 -|76 - 79 - 81 - 76 -|74 - - - - - - -')
  };
  // 第5章 第3話（垂水。89_tarumi.js。2026-12-17、私の解釈）: 夕方の海岸を駆けぬける、速くて明るい曲。E のドリア（E F# G A B C# D）。編曲は nagisaArr()（のこぎり波の旋律・16 分の分散和音・走る低音・4 つ打ち）。この物語のための作曲
  scores.nagisa = {
    bpm: 164, loop: true,
    harmony: chords('40,47,52|40,47,52|45,52,57|45,52,57|43,50,55|38,45,50|40,47,52|47,54,59|' +
      '40,47,52|43,50,55|45,52,57|47,54,59|36,43,48|38,45,50|40,47,52|40,47,52'),
    melody: rows('76 - 79 81 83 - 81 79|76 - - 74 76 - - -|81 - 85 88 86 - 85 81|79 - - 81 76 - - -|' +
      '83 - 86 83 81 - 79 -|78 - 81 78 74 - 76 -|79 - 81 - 83 - 86 -|83 - - - 78 - 83 -|' +
      '88 - 86 83 88 - 86 83|86 - 83 79 86 - 83 79|85 - 81 85 88 - 85 81|83 - 90 - 87 - 83 -|' +
      '84 - 79 84 88 - 84 -|86 - 81 86 90 - 86 -|88 - - 86 83 - 79 -|76 - - - - - 71 -')
  };
  // 第5章 第4話（鹿屋。90_kanoya.js。2026-12-18、私の解釈）: 4 人で戦うコマンドバトルの曲。A のマイナー（終わりの和音で G# を使う）。編曲は kanoyaArr()（金管ふうの旋律・8 分の低音・裏の和音・スネア）。
  //   kanoya_f = 同じ旋律を、会話のあいだに ゆっくり、やわらかく（つまびきと持続音。打楽器なし）。この物語のための作曲
  scores.kanoya = {
    bpm: 150, loop: true,
    harmony: chords('45,52,57|41,48,53|43,50,55|40,47,52|45,52,57|41,48,53|38,45,50|40,47,52|' +
      '41,48,53|43,50,55|40,47,52|45,52,57|41,48,53|43,50,55|40,47,52|40,47,52'),
    melody: rows('76 - 81 - 83 84 83 81|77 - 76 - 74 - 72 -|74 - 79 - 81 83 81 79|80 - - 76 - - - -|' +
      '76 - 81 - 83 84 86 84|84 - 83 - 81 - 77 -|78 - 81 - 86 - 84 83|83 - - - 80 - 83 -|' +
      '84 - 81 77 84 - 86 -|86 - 83 79 86 - 88 -|88 - 86 83 79 - 83 -|84 - 81 - 76 - - -|' +
      '81 - 84 - 89 - 88 86|86 - 83 - 91 - 88 86|88 - - 86 83 - 80 -|83 - - - 80 - 76 -')
  };
  scores.kanoya_f = { bpm: 76, loop: true, harmony: scores.kanoya.harmony, melody: scores.kanoya.melody };
  // 第5章 第5話（内之浦。90_launch.js。2026-12-20、私の解釈）: 1 対 1 の対決の曲。B のマイナー（F# の和音で A# を使う）。編曲は uchiArr()（4 つ打ち・8 分の低音・16 分の分散和音・のこぎり波の旋律）。
  //   uchinoura_f = 同じ旋律を、会話のあいだに ゆっくり（持続音・つまびき・星のような鈴。打楽器なし）。uchinoura_last = 最後の勝負（打ち上げのカウントダウン）。速く、時計の音を足す。この物語のための作曲
  scores.uchinoura = {
    bpm: 158, loop: true,
    harmony: chords('47,54,59|43,50,55|38,45,50|45,52,57|47,54,59|43,50,55|40,47,52|42,49,54|' +
      '43,50,55|45,52,57|47,54,59|47,54,59|43,50,55|45,52,57|42,49,54|42,49,54'),
    melody: rows('71 - 74 78 83 - 81 78|79 - 78 - 74 - 71 -|74 - 78 81 86 - 85 83|81 - - 76 73 - - -|' +
      '71 - 74 78 83 - 85 86|86 - 83 - 79 - 78 79|76 - 79 83 88 - 86 83|82 - - - 78 - 82 -|' +
      '83 - 86 83 79 - 83 -|85 - 88 85 81 - 85 -|86 - 83 78 86 - 90 -|88 - 86 - 83 - - -|' +
      '91 - 90 88 86 - 83 -|88 - 86 85 81 - 85 -|82 - 85 - 90 - 85 82|78 - - - 82 - 78 -')
  };
  scores.uchinoura_f = { bpm: 78, loop: true, harmony: scores.uchinoura.harmony, melody: scores.uchinoura.melody };
  scores.uchinoura_last = { bpm: 172, loop: true, harmony: scores.uchinoura.harmony, melody: scores.uchinoura.melody };
  // 第5章 第2話（雄川の滝。88_ogawa.js。2026-12-17、私の解釈）: 急流をくだる、速い曲。D の律（D E G A B）。編曲は seiryuArr()（笛ふうの旋律・こまかい水の音・走る低音・太鼓）。この物語のための作曲
  scores.seiryu = {
    bpm: 138, loop: true,
    harmony: chords('38,45,50|38,45,50|43,50,55|45,52,57|38,45,50|40,47,52|43,50,55|45,52,57|' +
      '47,50,54|43,50,55|38,45,50|45,52,57|43,50,55|40,47,52|45,52,57|38,45,50'),
    melody: rows('74 76 79 - 81 - 79 76|74 - 71 74 76 - - -|79 81 83 - 86 - 83 81|79 - 76 79 81 - - -|' +
      '86 - 83 81 79 81 83 -|88 - 86 83 81 - 79 -|83 81 79 76 79 - 81 -|81 - - - 76 - 81 -|' +
      '90 - 86 - 90 91 90 86|83 - 86 - 83 81 79 -|86 - 81 - 86 88 86 81|79 - 81 - 76 - - -|' +
      '79 81 83 86 83 - 81 79|76 79 81 83 81 - 79 76|81 - 83 - 86 - 88 -|86 - - - - - 74 -')
  };
  // 第6章（KAGOSHIMA CITY の過去編）のマップとプロローグの曲「昼の町」（2026-12-25、私の解釈）: ヘ長調の、のんびりした曲。編曲は hiruArr()（つまびき・笛ふうの旋律・かるい打ち物・小鳥）。
  //   終わりの 2 小節は、学校のチャイム（キンコンカンコン。昔からある鐘の節）を、鐘の音で鳴らす。ほかはこの物語のための作曲
  scores.hiru = {
    bpm: 102, loop: true,
    harmony: chords('41,45,48|40,43,48|38,41,45|46,50,53|41,45,48|43,46,50|48,52,55|48,52,55|' +
      '46,50,53|48,52,55|45,48,52|38,41,45|43,46,50|48,52,55|41,45,48|41,45,48'),
    melody: rows('69 - 72 - 77 - 76 72|74 - 72 - 67 - - -|65 - 69 - 74 - 72 69|70 - - 69 67 - - -|' +
      '69 - 72 - 77 - 79 81|79 - 77 - 74 - 70 -|72 - - - 76 - 79 -|77 - - 76 72 - - -|' +
      '82 - 81 - 77 - 74 -|79 - - 77 76 - 72 -|81 - 79 - 76 - 72 -|77 - - 76 74 - 69 -|' +
      '70 - 74 - 79 - 77 74|76 - 74 - 72 - - -|69 - 65 - 67 - 60 -|60 - 67 - 69 - 65 -')
  };
  Object.assign(scores, window.REBELL_SCORES_EXTRA || {});

  // 録音の曲を、音の部品ができたときに一度だけデコードしておく。
  // file.lazy の長い曲（「海」は 2 分半で、開くと 50MB ほど）は、鳴らすとき（か prepBgm()）に初めて開き、ほかの曲に替わって 1 分たったら手放す
  function loadFiles(ac) {
    Object.keys(scores).forEach(name => { if (scores[name].file && !scores[name].file.lazy) loadFile(ac, name); });
  }
  function loadFile(ac, name) {
    const f = scores[name].file;
    if (!f || !f.src || f.ctx === ac) return;
    f.ctx = ac; f.buf = null;
    try {
      const bin = atob(f.src.slice(f.src.indexOf(',') + 1)), bytes = new Uint8Array(bin.length);
      for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
      const done = safe(buf => {
        if (ctx !== ac || f.ctx !== ac) return;
        f.buf = buf;
        if (current && current.name === name && !current.src && !current.retiring) startFile(current);
      });
      const p = ac.decodeAudioData(bytes.buffer, done, () => {});
      if (p && p.catch) p.catch(() => {});
    } catch (_) {}
  }
  function dropLater(name, ms) {
    const f = scores[name] && scores[name].file;
    if (!f || !f.lazy) return;
    clearTimeout(f.drop);
    f.drop = setTimeout(() => { if (wanted !== name && !(current && current.name === name)) { f.ctx = null; f.buf = null; } }, ms);
  }
  // もうすぐ鳴らす曲を、先に開いておく（会話の途中で替わる曲が、間をおかずに鳴るように）
  function prepBgm(name) {
    if (!ctx || !Object.prototype.hasOwnProperty.call(scores, name) || !scores[name].file) return;
    loadFile(ctx, name); dropLater(name, 300000);      // 会話をゆっくり読んでも残っているように、5 分
  }

  // 録音の曲を鳴らす。頭から流し、そのあとは loopStart〜loopEnd をくり返す。止めるのは retire()（ほかの音と同じ）
  function startFile(g) {
    const f = g.score.file;
    if (!f.buf || f.ctx !== ctx || g.src || g.retiring) return;
    let source = null, record = null, cleaned = false;
    const clean = () => {
      if (cleaned) return;
      cleaned = true;
      if (source) source.onended = null;
      disconnect(source);
      if (record) { voices.delete(record); g.voices.delete(record); }
      if (g.retiring && !g.voices.size) disconnect(g.bus);
    };
    try {
      source = ctx.createBufferSource();
      source.buffer = f.buf;
      source.loop = true; source.loopStart = f.loopStart; source.loopEnd = f.loopEnd;
      source.connect(g.bus);
      record = { source, end: Infinity, clean };
      voices.add(record); g.voices.add(record); g.src = record;
      source.onended = clean;
      const now = ctx.currentTime;
      if (f.lazy && now > g.start) g.start = now;         // 長い曲は、開くのを待ってから、頭から鳴らす（重ね音が無いので、拍を合わせる相手がいない）
      const e = now - g.start;                            // デコードが遅れたときは、拍がずれないよう途中から
      if (e <= 0) source.start(g.start);
      else source.start(now, e < f.loopEnd ? e : f.loopStart + (e - f.loopStart) % (f.loopEnd - f.loopStart));
    } catch (_) { clean(); }
  }

  function ramp(param, value, seconds) {
    const now = ctx.currentTime;
    param.cancelAndHoldAtTime(now);
    param.linearRampToValueAtTime(value, now + Math.max(0.005, seconds));
  }

  function stopClock() {
    if (timer !== null) clearInterval(timer);
    timer = null;
  }

  function retire(group, seconds) {
    if (!group || group.retiring) return;
    group.retiring = true;
    dropLater(group.name, 60000);
    ramp(group.bus.gain, 0, seconds);
    const end = ctx.currentTime + Math.max(0.005, seconds) + 0.015;
    for (const v of group.voices) {
      v.end = Math.min(v.end, end);
      try { v.source.stop(v.end); } catch (_) { v.clean(); }
    }
    if (!group.voices.size) disconnect(group.bus);
  }

  function dispose() {
    stopClock();
    for (const v of Array.from(voices)) {
      try { v.source.stop(); } catch (_) {}
      v.clean();
    }
    if (current) disconnect(current.bus);
    for (const node of graph) disconnect(node);
    graph.length = 0;
    if (ctx) ctx.onstatechange = null;
    ctx = master = compressor = music = fx = noiseBuffer = current = tapDest = null;
    lastSfx.clear(); recent.clear();
  }

  // つりあい: ステージによって、曲を大きく・効果音を小さくする（どのステージで何 dB かは 12_mix.js。曲を鳴らすたびに、R.bgm が渡す。2026-12-24）
  //   value = { bgm: 曲に足す dB, sfx: 効果音ぜんぶに足す dB, each: { 効果音の名前: さらに足す dB }, crowd: true = 混んだときに、くり返しの音を小さく }。null で、ふだんの大きさ
  function setMix(value) {
    mix = value && typeof value === 'object' ? value : null;
    recent.clear();
    if (!ctx || !music || !fx) return;      // まだ音が始まっていない: init が、この mix で始める
    music.gain.setTargetAtTime(BGM_LEVEL * dB(mix && mix.bgm), ctx.currentTime, 0.05);
    fx.bus.gain.setTargetAtTime(SFX_LEVEL * dB(mix && mix.sfx), ctx.currentTime, 0.05);
  }
  // 近ごろ鳴った数（0.5 秒で 1/e にしぼむ）に 1 つ足して、足す前の数を返す
  function tally(key, t) {
    const q = recent.get(key), n = q ? q.n * Math.exp(Math.min(0, q.t - t) / 0.5) : 0;
    recent.set(key, { n: n + 1, t }); return n;
  }
  // この効果音に、さらに足す dB。混んでいるとき（1 秒に 4 つより多いくらいから）は、くり返し鳴っている音だけを、合わせた大きさがあまり増えないように下げる（たまにしか鳴らない知らせの音は、そのまま）
  function trim(name, t) {
    if (!mix) return 0;
    let v = (mix.each && mix.each[name]) || 0;
    if (mix.crowd) { const all = tally('', t), own = tally(name, t); if (own > 0.3) v -= 10 * Math.log10(Math.max(1, (all + 1) / 2)); }
    return v;
  }

  function init() {
    if (ctx && ctx.state === 'closed') dispose();
    if (!ctx) {
      const Audio = window.AudioContext || window.webkitAudioContext;
      if (!Audio) return;
      let ac = null;
      const made = [];
      try {
        ac = new Audio();
        const out = ac.createGain(); made.push(out);
        const comp = ac.createDynamicsCompressor(); made.push(comp);
        const bg = ac.createGain(); made.push(bg);
        const effects = ac.createGain(); made.push(effects);
        out.gain.value = muted ? 0 : volume;
        bg.gain.value = BGM_LEVEL * dB(mix && mix.bgm);
        effects.gain.value = SFX_LEVEL * dB(mix && mix.sfx);
        comp.threshold.value = -18;
        comp.knee.value = 14;
        comp.ratio.value = 8;
        comp.attack.value = 0.003;
        comp.release.value = 0.16;
        bg.connect(comp); effects.connect(comp);
        comp.connect(out); out.connect(ac.destination);
        const buffer = ac.createBuffer(1, ac.sampleRate * 2, ac.sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < data.length; i++) data[i] = Math.random() * 2 - 1;
        ctx = ac; master = out; compressor = comp; music = bg;
        noiseBuffer = buffer;
        fx = { bus: effects, voices: new Set(), retiring: false, endAt: Infinity };
        graph.push(...made);
        loadFiles(ac);
        ac.onstatechange = safe(() => {
          if (ctx !== ac) return;
          if (ac.state === 'closed') dispose();
          else if (ac.state === 'running') wake();
          else stopClock();
        });
      } catch (_) {
        made.forEach(disconnect);
        if (ac) { try { Promise.resolve(ac.close()).catch(() => {}); } catch (_) {} }
        if (ctx === ac) dispose();
        return;
      }
    }
    const ac = ctx;
    if (ac.state === 'running') wake();
    else {
      try {
        Promise.resolve(ac.resume()).then(safe(() => {
          if (ctx === ac && running()) wake();
        })).catch(() => {});
      } catch (_) {}
    }
  }

  // ソースごとに終了を予約し、途中の生成失敗も含めて全ノードを回収する。
  function voice(group, when, length, options) {
    if (!running() || group.retiring || voices.size >= 256) return;
    if (group.voices.size >= (group === fx ? 80 : 128)) return;
    const t = Math.max(ctx.currentTime, when);
    const d = Math.min(length, group.endAt - t - 0.016);
    if (!(d > 0.018)) return;
    const o = options, nodes = [];
    let source = null, record = null, cleaned = false;
    const clean = () => {
      if (cleaned) return;
      cleaned = true;
      if (source) source.onended = null;
      nodes.forEach(disconnect);
      if (record) { voices.delete(record); group.voices.delete(record); }
      if (group.retiring && !group.voices.size) disconnect(group.bus);
    };
    try {
      source = o.noise ? ctx.createBufferSource() : ctx.createOscillator();
      nodes.push(source);
      if (o.noise) {
        source.buffer = noiseBuffer;
        source.loop = true;
      } else {
        source.type = o.wave || 'square';
        source.frequency.setValueAtTime(o.freq, t);
        source.frequency.exponentialRampToValueAtTime(
          Math.max(20, o.to || o.freq), t + d * 0.72);
        source.detune.value = o.detune || 0;
      }
      const filter = ctx.createBiquadFilter();
      nodes.push(filter);
      filter.type = o.filter || 'lowpass';
      filter.Q.value = o.q || 0.7;
      const limit = ctx.sampleRate * 0.45;
      filter.frequency.setValueAtTime(clamp(o.cut || 9000, 30, limit), t);
      if (o.cutTo) filter.frequency.exponentialRampToValueAtTime(
        clamp(o.cutTo, 30, limit), t + d);
      const env = ctx.createGain();
      nodes.push(env);
      const attack = Math.min(o.attack || 0.003, d * 0.3);
      const peak = o.vol || 0.1;
      env.gain.setValueAtTime(0, t);
      env.gain.linearRampToValueAtTime(peak, t + attack);
      env.gain.linearRampToValueAtTime(peak * 0.72,
        t + Math.max(attack, d * (o.hold || 0.14)));
      env.gain.exponentialRampToValueAtTime(SILENT, t + d - 0.006);
      env.gain.linearRampToValueAtTime(0, t + d);
      source.connect(filter); filter.connect(env); env.connect(group.bus);
      record = { source, end: t + d + 0.01, clean };
      voices.add(record); group.voices.add(record);
      source.onended = clean;
      if (o.noise) source.start(t, Math.random() * noiseBuffer.duration);
      else source.start(t);
      source.stop(record.end);
    } catch (_) {
      if (source) { try { source.stop(); } catch (_) {} }
      clean();
    }
  }

  function tone(g, t, d, f, v, wave = 'square', to = f, cut = 9000, attack = 0.003) {
    voice(g, t, d, { freq: f, to, vol: v, wave, cut, attack });
  }

  function hiss(g, t, d, v, cut = 4500, filter = 'highpass', cutTo = cut) {
    voice(g, t, d, { noise: true, vol: v, cut, filter, cutTo });
  }

  function note(g, t, n, d, v, wave = 'square', cut = 6500) {
    if (n !== null) tone(g, t, d, hz(n), v, wave, hz(n), cut);
  }

  function pad(g, t, chord, d, bright) {
    chord.forEach((n, i) => voice(g, t, d, {
      freq: hz(n + 12), wave: 'sawtooth', vol: 0.055,
      attack: 0.16, hold: 0.62, cut: bright ? 2400 : 1250,
      cutTo: 650, detune: (i - 1) * 7
    }));
  }

  function drum(g, t, kind, v = 1) {
    if (kind === 'kick') {
      tone(g, t, 0.22, 150, 0.39 * v, 'triangle', 42, 1400);
      hiss(g, t, 0.025, 0.07 * v, 1500);
    } else if (kind === 'snare') {
      hiss(g, t, 0.15, 0.2 * v, 1400, 'highpass', 4500);
      tone(g, t, 0.09, 190, 0.09 * v, 'triangle', 115, 1800);
    } else {
      hiss(g, t, kind === 'open' ? 0.17 : 0.045,
        (kind === 'open' ? 0.075 : 0.055) * v, 6800);
    }
  }

  function jingle(g, step, t) {
    if (g.name === 'clear') {
      const fanfare = { 0: 72, 2: 76, 4: 79, 6: 84, 10: 83, 12: 86, 16: 88 };
      if (Object.prototype.hasOwnProperty.call(fanfare, step)) {
        const n = fanfare[step], d = step === 16 ? 2.1 : 0.3;
        note(g, t, n, d, 0.16);
        note(g, t, n - 12, d, 0.11, 'triangle');
      }
      if ([0, 8, 16].includes(step)) {
        const chord = step === 8 ? [43, 47, 50] : [48, 52, 55];
        pad(g, t, chord, step === 16 ? 2.3 : 1.1, true);
        drum(g, t, 'kick', 0.7);
        hiss(g, t, 0.55, 0.1, 4800);
      }
    } else {
      const fall = { 0: 76, 4: 74, 8: 72, 12: 71, 16: 68, 20: 57 };
      if (Object.prototype.hasOwnProperty.call(fall, step)) {
        note(g, t, fall[step], step === 20 ? 1.8 : 0.48, 0.17, 'triangle');
        note(g, t, fall[step] - 12, 0.8, 0.08, 'sawtooth', 1200);
      }
      if (step === 0) pad(g, t, [45, 48, 52], 2.2, false);
      if (step === 16) pad(g, t, [40, 44, 47], 2.3, false);
    }
  }

  // 中ボス戦「神妙」の編曲。前半（A）は音を絞って静かに、後半（B）は太鼓と箏が細かくなって張りつめる。
  //   低い持続音 / 笙ふうの薄い和音 / 尺八ふうの旋律（やわらかい立ち上がり・半音下からのしゃくり・息の音）/ 箏のつまびき / 太鼓 / 鈴 / 拍子木
  function solemn(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2;
    if (beat === 0) {
      voice(g, t, barTime * 1.02, { freq: hz(chord[0]), wave: 'triangle', vol: 0.085, attack: 0.25, hold: 0.8, cut: 420 });
      voice(g, t, barTime * 1.02, { freq: hz(chord[1]), wave: 'sine', vol: 0.035, attack: 0.4, hold: 0.8, cut: 600 });
      chord.forEach((n, i) => voice(g, t, barTime * 0.98, {
        freq: hz(n + 24), wave: 'sawtooth', vol: b ? 0.026 : 0.018,
        attack: 0.5, hold: 0.7, cut: b ? 1500 : 1000, cutTo: 700, detune: (i - 1) * 6
      }));
    }
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.96;
      voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.105, attack: 0.06, hold: 0.75, cut: 2600, cutTo: 1500, detune: -4 });
      voice(g, t, d, { freq: f, wave: 'sine', vol: 0.042, attack: 0.09, hold: 0.75, cut: 3000, detune: 5 });
      voice(g, t, Math.min(0.11, d), { freq: f * 0.944, to: f, wave: 'triangle', vol: 0.036, attack: 0.01, cut: 2000 });
      voice(g, t, Math.min(0.16, d), { noise: true, filter: 'bandpass', cut: Math.min(6000, f * 3), q: 2.2, vol: 0.026, attack: 0.02 });
      if (b) voice(g, t, d, { freq: f / 2, wave: 'triangle', vol: 0.034, attack: 0.08, hold: 0.7, cut: 1200 });
    }
    const pluck = (n, v, len) => {
      voice(g, t, len, { freq: hz(n), wave: 'triangle', vol: v, attack: 0.002, hold: 0.05, cut: 5200, cutTo: 900 });
      voice(g, t, len * 0.6, { freq: hz(n + 12), wave: 'square', vol: v * 0.22, attack: 0.002, hold: 0.04, cut: 6000, cutTo: 1500 });
    };
    const don = v => {
      tone(g, t, 0.42, 92, 0.3 * v, 'triangle', 40, 700);
      hiss(g, t, 0.09, 0.12 * v, 420, 'lowpass', 120);
      tone(g, t, 0.05, 180, 0.12 * v, 'sine', 90, 900);
    };
    const ten = v => {
      tone(g, t, 0.09, 300, 0.11 * v, 'triangle', 230, 1800);
      hiss(g, t, 0.05, 0.07 * v, 1800, 'bandpass', 900);
    };
    const ka = v => {
      tone(g, t, 0.035, 1250, 0.07 * v, 'square', 1100, 3200);
      hiss(g, t, 0.02, 0.05 * v, 3500);
    };
    const rin = () => [1, 2.76, 5.4].forEach((m, i) => voice(g, t, 2.6 - i * 0.6, {
      freq: hz(74) * m, wave: 'sine', vol: [0.06, 0.028, 0.012][i], attack: 0.002, hold: 0.03, cut: 9000
    }));
    if (!b) {
      if (beat % 2 === 0) pluck(chord[[0, 1, 2, 1, 2, 1, 0, 1][k]] + (k === 4 ? 24 : 12), k % 4 === 0 ? 0.085 : 0.06, eighth * 2.6);
      if (beat === 0) don(1);
      if (bar % 2 === 1 && (beat === 10 || beat === 12)) don(beat === 10 ? 0.5 : 0.7);
      if (bar % 2 === 0 && beat === 8) ten(0.8);
      if (bar === 7 && (beat === 8 || beat === 12 || beat === 14)) ka(1);
    } else {
      pluck(chord[[0, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 1, 2, 1][beat]] + (beat % 4 === 2 ? 24 : 12), beat % 4 === 0 ? 0.075 : 0.05, eighth * 1.8);
      if (beat === 0 || beat === 6 || beat === 8) don(beat === 6 ? 0.55 : 1);
      if (bar % 2 === 1 && beat === 14) don(0.7);
      if (beat === 4 || beat === 12) ten(1); else if (beat === 2 || beat === 10) ten(0.45);
      if (bar === 15 && [0, 4, 8, 10, 12, 13, 14, 15].includes(beat)) ka(0.7 + beat * 0.03);
    }
    if (bar % 4 === 0 && beat === 0) rin();
  }

  // 百合ヶ浜の歌合（85_uta.js）の編曲。拍が聞き取りやすいことを、いちばんに（音符は 8 分で流れてくる）。
  //   太鼓「ドン」= 1 拍め・3 拍め（後半は 2 拍めの裏・4 拍めの裏にも）／締太鼓「テン」= 2 拍め・4 拍め ／ 拍子木「カッ」= 裏の 8 分 ／
  //   三味線ふうの低音 = 8 分 ／ 尺八ふうの旋律 ／ 4 小節ごとに鈴。kyu（急の幕）= 16 分の刻みと、1 オクターブ上の重ね
  function utaArr(g, bar, beat, b, chord, melody, eighth, barTime, t, kyu) {
    const k = beat / 2, root = chord[0];
    const don = v => { tone(g, t, 0.36, 96, 0.3 * v, 'triangle', 42, 700); hiss(g, t, 0.07, 0.11 * v, 420, 'lowpass', 120); tone(g, t, 0.05, 180, 0.11 * v, 'sine', 90, 900); };
    const ten = v => { tone(g, t, 0.09, 310, 0.11 * v, 'triangle', 235, 1800); hiss(g, t, 0.05, 0.07 * v, 1800, 'bandpass', 900); };
    const ka = v => { tone(g, t, 0.035, 1250, 0.06 * v, 'square', 1100, 3200); hiss(g, t, 0.02, 0.04 * v, 3500); };
    if (beat === 0) {
      voice(g, t, barTime * 1.02, { freq: hz(root), wave: 'triangle', vol: 0.08, attack: 0.12, hold: 0.8, cut: 460 });
      chord.forEach((n, i) => voice(g, t, barTime * 0.98, { freq: hz(n + 24), wave: 'sawtooth', vol: b ? 0.022 : 0.016, attack: 0.3, hold: 0.7, cut: b ? 1500 : 1100, cutTo: 700, detune: (i - 1) * 6 }));
    }
    if (beat % 2 === 0) {
      const bn = root + [0, 0, 12, 0, 7, 0, 12, 7][k] - (root >= 45 ? 12 : 0);      // 三味線ふうの低音
      voice(g, t, eighth * 0.9, { freq: hz(bn), wave: 'sawtooth', vol: 0.15, attack: 0.002, hold: 0.06, cut: 1700, cutTo: 420 });
      voice(g, t, 0.03, { noise: true, filter: 'bandpass', cut: 2400, q: 1.5, vol: 0.035, attack: 0.001 });
      if (melody[k] !== null) {
        let len = 1;
        while (k + len < 8 && melody[k + len] === null) len++;
        const f = hz(melody[k]), d = eighth * Math.min(len, 3) * 0.94;
        voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.1, attack: 0.03, hold: 0.7, cut: 2800, cutTo: 1600, detune: -4 });
        voice(g, t, d, { freq: f, wave: 'square', vol: 0.03, attack: 0.02, hold: 0.5, cut: 2200, detune: 5 });
        voice(g, t, Math.min(0.08, d), { freq: f * 0.944, to: f, wave: 'triangle', vol: 0.03, attack: 0.008, cut: 2000 });
        if (kyu || b) voice(g, t, d, { freq: f * (kyu ? 2 : 0.5), wave: 'triangle', vol: 0.028, attack: 0.03, hold: 0.6, cut: 3600 });
      }
      voice(g, t, eighth * 1.5, { freq: hz(chord[[0, 1, 2, 1, 2, 1, 0, 2][k]] + 12), wave: 'triangle', vol: 0.045, attack: 0.002, hold: 0.05, cut: 5000, cutTo: 900 });      // 箏
    }
    if (beat === 0 || beat === 8) don(1);
    if (beat === 4 || beat === 12) ten(1);
    if ((b || kyu) && (beat === 6 || beat === 14)) don(0.55);
    if (beat % 4 === 2) ka(0.9);
    if (kyu && beat % 2 === 1) hiss(g, t, 0.03, 0.035, 7000);
    if (bar % 4 === 3 && beat >= 12) ten(0.4 + (beat - 12) * 0.15);
    if (bar % 4 === 0 && beat === 0) [1, 2.76, 5.4].forEach((m, i) => voice(g, t, 2.2 - i * 0.5, { freq: hz(76) * m, wave: 'sine', vol: [0.05, 0.024, 0.01][i], attack: 0.002, hold: 0.03, cut: 9000 }));
  }

  // 百合ヶ浜の「序の幕」（uta_jo。2026-12-16、私の解釈）の編曲: 雅楽ふう。拍が聞き取りやすいことは、utaArr と同じく いちばんに。
  //   低い持続音 ／ 笙ふうの合竹（律の音のかたまりが、ゆっくりふくらむ）／ 篳篥ふうの旋律（鼻にかかった太い音・下からすくい上げる「塩梅」）／
  //   楽太鼓「ドン」= 1 拍め・3 拍め ／ 鉦鼓「チン」= 2 拍め・4 拍め ／ 拍子木「カッ」= 裏の 8 分 ／ 箏 = 4 分 ／
  //   鞨鼓ふうの「来（らい）」= 2 小節ごとに、だんだん速く打ちこむ（16 分の目にそろえる）／ 4 小節ごとに鈴
  function gakuArr(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2, root = chord[0], s16 = eighth / 2;
    const don = v => { tone(g, t, 0.5, 88, 0.3 * v, 'triangle', 38, 640); hiss(g, t, 0.09, 0.1 * v, 400, 'lowpass', 110); tone(g, t, 0.05, 170, 0.1 * v, 'sine', 85, 900); };
    const shoko = v => { [1, 2.4, 3.9].forEach((m, i) => voice(g, t, 0.36 - i * 0.08, { freq: 1180 * m, wave: 'sine', vol: [0.05, 0.022, 0.01][i] * v, attack: 0.001, hold: 0.02, cut: 9000 })); hiss(g, t, 0.03, 0.03 * v, 6000); };      // 鉦鼓（金属の小さな「チン」）
    const kakko = (dl, v) => { tone(g, t + dl, 0.05, 430, 0.07 * v, 'triangle', 300, 2400); hiss(g, t + dl, 0.03, 0.04 * v, 2600, 'bandpass', 1800); };      // 鞨鼓（細いばちの「タン」）
    const ka = v => { tone(g, t, 0.035, 1250, 0.05 * v, 'square', 1100, 3200); hiss(g, t, 0.02, 0.035 * v, 3500); };
    if (beat === 0) {
      const up = { 4: 2, 9: 2, 11: 2, 6: 3 }[root % 12] || 2;      // 根音の一つ上の律の音（F# の上は A）
      voice(g, t, barTime * 1.03, { freq: hz(root), wave: 'triangle', vol: 0.075, attack: 0.3, hold: 0.85, cut: 420 });
      [chord[1] + 24, chord[2] + 24, root + 36, chord[1] + 36, root + 36 + up].forEach((n, i) => voice(g, t, barTime * 1.02, {
        freq: hz(n), wave: i % 2 ? 'sawtooth' : 'triangle', vol: 0.016 * (b ? 1.15 : 1), attack: 0.8, hold: 0.85, cut: 2600, cutTo: 1700, detune: (i - 2) * 4
      }));
    }
    if (beat % 2 === 0 && melody[k] !== null) {      // 篳篥
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.97;
      voice(g, t, d, { freq: f, wave: 'sawtooth', vol: 0.06, attack: 0.05, hold: 0.8, cut: 1900, cutTo: 1300, detune: -3 });
      voice(g, t, d, { freq: f, wave: 'square', vol: 0.03, attack: 0.06, hold: 0.8, cut: 1500, detune: 4 });
      voice(g, t, Math.min(0.16, d), { freq: f * 0.92, to: f, wave: 'sawtooth', vol: 0.04, attack: 0.01, cut: 1800 });      // 塩梅
      voice(g, t, Math.min(0.12, d), { noise: true, filter: 'bandpass', cut: Math.min(5000, f * 2.5), q: 2.6, vol: 0.018, attack: 0.02 });
    }
    if (beat % 4 === 0) voice(g, t, eighth * 2.4, { freq: hz(chord[[0, 1, 2, 1][beat / 4]] + 12), wave: 'triangle', vol: 0.05, attack: 0.002, hold: 0.05, cut: 5000, cutTo: 900 });      // 箏
    if (beat === 0 || beat === 8) don(beat === 0 ? 1 : 0.75);
    if (beat === 4 || beat === 12) shoko(1);
    if (beat % 4 === 2) ka(0.8);
    if (bar % 2 === 1 && beat === 12) [0, 1, 1.5, 2, 2.5, 2.75, 3, 3.25, 3.5].forEach((x, i) => kakko(x * s16, 0.55 + i * 0.06));
    if (bar % 4 === 0 && beat === 0) [1, 2.76, 5.4].forEach((m, i) => voice(g, t, 2.4 - i * 0.5, { freq: hz(76) * m, wave: 'sine', vol: [0.05, 0.024, 0.01][i], attack: 0.002, hold: 0.03, cut: 9000 }));
  }

  // 外伝「月が分かたれた夜」（86_twin.js）の編曲。mode 0 = kamiyo（静かな神話の夜）/ 1 = kamiyo_ikusa（影を祓う）/ 2 = wakare（別れ）。
  //   低い持続音 ／ 笙ふうの合竹（高い音のかたまりが、ゆっくりふくらむ）／ 竜笛ふうの旋律（下からのしゃくり・息の音）／ 三線・箏ふうのつまびき ／ 鈴・神楽鈴 ／ 太鼓（mode 1 だけ）
  function kamiArr(g, bar, beat, b, chord, melody, eighth, barTime, t, mode) {
    const k = beat / 2, root = chord[0];
    const pluck = (n, v, len) => {
      voice(g, t, len, { freq: hz(n), wave: 'triangle', vol: v, attack: 0.002, hold: 0.05, cut: 5200, cutTo: 900 });
      voice(g, t, len * 0.6, { freq: hz(n + 12), wave: 'square', vol: v * 0.2, attack: 0.002, hold: 0.04, cut: 6000, cutTo: 1500 });
    };
    const don = v => { tone(g, t, 0.4, 94, 0.28 * v, 'triangle', 40, 700); hiss(g, t, 0.08, 0.1 * v, 420, 'lowpass', 120); tone(g, t, 0.05, 180, 0.1 * v, 'sine', 90, 900); };
    const ten = v => { tone(g, t, 0.09, 305, 0.1 * v, 'triangle', 232, 1800); hiss(g, t, 0.05, 0.06 * v, 1800, 'bandpass', 900); };
    const suzu = v => [0, 0.045, 0.09].forEach((dl, i) => hiss(g, t + dl, 0.07, 0.03 * v * (1 - i * 0.2), 7600));      // 神楽鈴（しゃらん）
    const rin = n => [1, 2.76, 5.4].forEach((m, i) => voice(g, t, 2.8 - i * 0.6, { freq: hz(n) * m, wave: 'sine', vol: [0.055, 0.026, 0.011][i], attack: 0.002, hold: 0.03, cut: 9000 }));
    if (beat === 0) {
      voice(g, t, barTime * 1.03, { freq: hz(root), wave: 'triangle', vol: mode === 2 ? 0.06 : 0.082, attack: 0.3, hold: 0.85, cut: 420 });
      voice(g, t, barTime * 1.03, { freq: hz(root + 7), wave: 'sine', vol: 0.03, attack: 0.5, hold: 0.85, cut: 600 });
      [chord[1] + 24, chord[2] + 24, root + 38, chord[1] + 36].forEach((n, i) => voice(g, t, barTime * 1.01, {
        freq: hz(n), wave: i % 2 ? 'sawtooth' : 'triangle', vol: (mode === 1 ? 0.013 : 0.017) * (b ? 1.2 : 1),
        attack: 0.9, hold: 0.8, cut: 2400, cutTo: 1500, detune: (i - 1.5) * 5
      }));
    }
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k] - (mode === 2 ? 12 : 0)), d = eighth * len * 0.97;
      voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.1, attack: 0.07, hold: 0.8, cut: 3000, cutTo: 1700, detune: -3 });
      voice(g, t, d, { freq: f, wave: 'sine', vol: 0.045, attack: 0.1, hold: 0.8, cut: 3400, detune: 6 });
      voice(g, t, Math.min(0.12, d), { freq: f * 0.944, to: f, wave: 'triangle', vol: 0.034, attack: 0.012, cut: 2200 });
      voice(g, t, Math.min(0.18, d), { noise: true, filter: 'bandpass', cut: Math.min(6500, f * 3), q: 2.4, vol: 0.02, attack: 0.03 });
      if (b && mode !== 2) voice(g, t, d, { freq: f / 2, wave: 'triangle', vol: 0.03, attack: 0.09, hold: 0.7, cut: 1300 });
    }
    if (mode === 2) {      // 別れ: つまびきが、ぽつり、ぽつりと
      if (beat % 4 === 0) pluck(chord[[0, 2, 1, 2][beat / 4]] + (beat === 8 ? 24 : 12), 0.06, eighth * 3.4);
      if (bar % 4 === 0 && beat === 0) rin(74);
      return;
    }
    if (mode === 0) {
      if (beat === 0 || beat === 6 || beat === 8 || beat === 12) pluck(chord[[0, 0, 0, 2, 1, 0, 2][beat / 2]] + (beat === 8 ? 24 : 12), beat === 0 ? 0.075 : 0.055, eighth * 3);
      if (bar % 2 === 0 && beat === 0) don(0.6);
      if (bar % 4 === 0 && beat === 0) rin(74);
      if (bar % 8 === 7 && beat === 12) suzu(1);
      return;
    }
    if (beat % 2 === 0) {      // 影を祓う: 三線ふうの低音と、こまかいつまびき
      const bn = root + [0, 0, 12, 0, 7, 0, 12, 7][k] - (root >= 45 ? 12 : 0);
      voice(g, t, eighth * 0.9, { freq: hz(bn), wave: 'sawtooth', vol: 0.13, attack: 0.002, hold: 0.06, cut: 1600, cutTo: 420 });
      pluck(chord[[0, 1, 2, 1, 2, 1, 0, 2][k]] + 12, k % 4 === 0 ? 0.06 : 0.045, eighth * 1.6);
    }
    if (beat === 0 || beat === 8) don(1);
    if (b && (beat === 6 || beat === 14)) don(0.5);
    if (beat === 4 || beat === 12) ten(0.9);
    if (beat % 4 === 2) suzu(0.8);
    if (bar % 4 === 3 && beat >= 12) ten(0.35 + (beat - 12) * 0.14);
    if (bar % 4 === 0 && beat === 0) rin(74);
  }

  // 垂水の曲（scores.nagisa）の編曲: のこぎり波の旋律・16 分の分散和音・走る低音（8 分）・4 つ打ちと裏のハイハット
  function nagisaArr(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2, root = chord[0], sx = eighth / 2;
    if (beat % 2 === 0) voice(g, t, eighth * 0.85, { freq: hz(root - (k % 2 ? 0 : 12) + 12), wave: 'sawtooth', vol: 0.06, attack: 0.004, hold: 0.3, cut: 700, cutTo: 240 });
    voice(g, t, sx * 0.9, { freq: hz(chord[[0, 1, 2, 1][beat % 4]] + 24), wave: 'square', vol: 0.014, attack: 0.003, hold: 0.1, cut: 2600 });
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.9;
      voice(g, t, d, { freq: f, wave: 'sawtooth', vol: 0.05, attack: 0.008, hold: 0.7, cut: 3800, cutTo: 1800, detune: 6 });
      voice(g, t, d, { freq: f, wave: 'square', vol: 0.02, attack: 0.008, hold: 0.7, cut: 3000, detune: -6 });
    }
    if (beat % 4 === 0) { tone(g, t, 0.16, 130, 0.26, 'triangle', 44, 900); hiss(g, t, 0.03, 0.05, 400, 'lowpass', 120); }
    if (beat % 8 === 4) { tone(g, t, 0.08, 280, 0.07, 'triangle', 200, 2200); hiss(g, t, 0.1, 0.1, 2600, 'bandpass', 1500); }
    if (beat % 4 === 2) hiss(g, t, 0.04, 0.035, 8000, 'highpass', 6000);
    if (b && beat % 2 === 1) hiss(g, t, 0.02, 0.015, 9000, 'highpass', 7000);
    if (bar % 8 === 7 && beat >= 8 && beat % 2 === 0) { tone(g, t, 0.07, 240 + (beat - 8) * 20, 0.08, 'triangle', 180, 1800); hiss(g, t, 0.05, 0.06, 2200, 'bandpass', 1300); }
  }

  // 雄川の滝の曲（scores.seiryu）の編曲: 笛ふうの旋律・走る低音（8 分）・16 分の水の音・太鼓
  function seiryuArr(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2, root = chord[0];
    if (beat % 2 === 0) voice(g, t, eighth * 0.9, { freq: hz(root + ((k % 4 === 2) ? 7 : (k % 4 === 3) ? 12 : 0)), wave: 'triangle', vol: 0.09, attack: 0.004, hold: 0.3, cut: 900, cutTo: 300 });
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.92;
      voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.08, attack: 0.02, hold: 0.8, cut: 4600, cutTo: 2600, detune: 3 });
      voice(g, t, d, { freq: f * 2, wave: 'sine', vol: 0.016, attack: 0.04, hold: 0.8, cut: 6000 });
      voice(g, t, Math.min(0.12, d), { noise: true, filter: 'bandpass', cut: Math.min(8000, f * 2.5), q: 3, vol: 0.02, attack: 0.01 });
    }
    if (beat % 4 === 2) [0, 1, 2].forEach(i => voice(g, t, eighth * 0.8, { freq: hz(chord[i] + 12), wave: 'sine', vol: 0.022, attack: 0.004, hold: 0.1, cut: 3000 }));
    hiss(g, t, 0.03, (beat % 4 === 0 ? 0.035 : 0.02) * (b ? 1.2 : 1), 7000, 'highpass', 5000);
    if (beat === 0 || beat === 6 || beat === 8) { tone(g, t, 0.28, 110, 0.24, 'triangle', 46, 800); hiss(g, t, 0.05, 0.07, 400, 'lowpass', 120); }
    if (beat === 4 || beat === 12) { tone(g, t, 0.08, 300, 0.08, 'triangle', 220, 2200); hiss(g, t, 0.09, 0.09, 2400, 'bandpass', 1400); }
    if (b && beat === 14) { tone(g, t, 0.07, 330, 0.07, 'triangle', 250, 2000); hiss(g, t, 0.05, 0.06, 2000, 'bandpass', 1200); }
    if (bar % 4 === 3 && beat >= 12) tone(g, t, 0.1, 160 + (beat - 12) * 30, 0.1, 'triangle', 120, 1400);
  }

  // 鹿屋の曲（scores.kanoya / kanoya_f）の編曲。calm = 会話のあいだ（つまびき・持続音・やわらかい旋律。打楽器なし）
  function kanoyaArr(g, bar, beat, b, chord, melody, eighth, barTime, t, calm) {
    const k = beat / 2, root = chord[0];
    if (calm) {
      if (beat === 0) {
        voice(g, t, barTime * 1.02, { freq: hz(root - 12), wave: 'triangle', vol: 0.06, attack: 0.3, hold: 0.85, cut: 500 });
        [chord[1] + 12, chord[2] + 12].forEach((n, i) => voice(g, t, barTime * 1.01, { freq: hz(n), wave: 'sine', vol: 0.02, attack: 0.6, hold: 0.8, cut: 2000, detune: (i - 0.5) * 6 }));
      }
      if (beat % 4 === 0) voice(g, t, eighth * 3, { freq: hz(chord[[0, 1, 2, 1][beat / 4]] + 12), wave: 'triangle', vol: 0.045, attack: 0.003, hold: 0.06, cut: 3000, cutTo: 900 });
      if (beat % 2 === 0 && melody[k] !== null) {
        let len = 1;
        while (k + len < 8 && melody[k + len] === null) len++;
        const f = hz(melody[k] - 12), d = eighth * len * 0.95;
        voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.06, attack: 0.06, hold: 0.8, cut: 2600, cutTo: 1600 });
        voice(g, t, d, { freq: f * 2, wave: 'sine', vol: 0.012, attack: 0.08, hold: 0.8, cut: 5000 });
      }
      if (bar % 4 === 0 && beat === 0) [1, 2.76].forEach((m, i) => voice(g, t, 2 - i * 0.6, { freq: hz(81) * m, wave: 'sine', vol: [0.03, 0.012][i], attack: 0.002, hold: 0.03, cut: 9000 }));
      return;
    }
    if (beat % 2 === 0) voice(g, t, eighth * 0.85, { freq: hz(root - 12 + (k % 2 ? 12 : 0)), wave: 'sawtooth', vol: 0.07, attack: 0.004, hold: 0.3, cut: 800, cutTo: 260 });
    if (beat % 4 === 2) [1, 2].forEach(i => voice(g, t, eighth * 0.6, { freq: hz(chord[i] + 12), wave: 'square', vol: 0.016, attack: 0.003, hold: 0.1, cut: 2400 }));
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.9;
      voice(g, t, d, { freq: f, wave: 'sawtooth', vol: 0.045, attack: 0.012, hold: 0.75, cut: 3200, cutTo: 1700, detune: 5 });
      voice(g, t, d, { freq: f, wave: 'square', vol: 0.022, attack: 0.012, hold: 0.75, cut: 2600, detune: -5 });
      if (b) voice(g, t, d, { freq: f / 2, wave: 'triangle', vol: 0.03, attack: 0.02, hold: 0.7, cut: 1400 });
    }
    if (beat % 4 === 0) { tone(g, t, 0.16, 120, 0.25, 'triangle', 44, 900); hiss(g, t, 0.03, 0.05, 400, 'lowpass', 120); }
    if (beat === 4 || beat === 12) { tone(g, t, 0.09, 260, 0.08, 'triangle', 190, 2200); hiss(g, t, 0.12, 0.11, 2600, 'bandpass', 1500); }
    if (beat % 2 === 1) hiss(g, t, 0.02, b ? 0.02 : 0.014, 9000, 'highpass', 7000);
    if (bar % 4 === 3 && beat >= 12 && beat % 2 === 0) { tone(g, t, 0.07, 220 + (beat - 12) * 30, 0.08, 'triangle', 170, 1800); hiss(g, t, 0.05, 0.06, 2200, 'bandpass', 1300); }
  }

  // 内之浦の曲（scores.uchinoura / uchinoura_f / uchinoura_last）の編曲。mode 0 = 戦い、1 = 会話のあいだ（打楽器なし）、2 = 最後の勝負（時計の音・高い分散和音・強いキック）
  function uchiArr(g, bar, beat, b, chord, melody, eighth, barTime, t, mode) {
    const k = beat / 2, root = chord[0];
    if (mode === 1) {
      if (beat === 0) {
        voice(g, t, barTime * 1.02, { freq: hz(root - 12), wave: 'triangle', vol: 0.06, attack: 0.3, hold: 0.85, cut: 500 });
        [chord[1] + 12, chord[2] + 12].forEach((n, i) => voice(g, t, barTime * 1.01, { freq: hz(n), wave: 'sine', vol: 0.02, attack: 0.6, hold: 0.8, cut: 2000, detune: (i - 0.5) * 7 }));
      }
      if (beat % 4 === 0) voice(g, t, eighth * 3, { freq: hz(chord[[0, 1, 2, 1][beat / 4]] + 12), wave: 'triangle', vol: 0.042, attack: 0.003, hold: 0.06, cut: 3000, cutTo: 900 });
      if (beat % 2 === 0 && melody[k] !== null) {
        let len = 1;
        while (k + len < 8 && melody[k + len] === null) len++;
        const f = hz(melody[k] - 12), d = eighth * len * 0.95;
        voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.058, attack: 0.06, hold: 0.8, cut: 2600, cutTo: 1600 });
        voice(g, t, d, { freq: f * 2, wave: 'sine', vol: 0.012, attack: 0.08, hold: 0.8, cut: 5000 });
      }
      if (beat === 6 || (b && beat === 14)) [1, 2.76, 5.4].forEach((m, i) => voice(g, t, 1.6 - i * 0.4, { freq: hz(chord[2] + 24) * m, wave: 'sine', vol: [0.022, 0.009, 0.004][i], attack: 0.002, hold: 0.03, cut: 9000 }));
      return;
    }
    const last = mode === 2;
    if (beat % 2 === 0) voice(g, t, eighth * 0.8, { freq: hz(root - 12 + (k % 2 ? 12 : 0)), wave: 'sawtooth', vol: 0.07, attack: 0.004, hold: 0.3, cut: 900, cutTo: 260 });
    const up = [0, 1, 2, 1][beat % 4] , oct = (beat % 8 >= 4 ? 24 : 12) + (last ? 12 : 0);
    voice(g, t, eighth * 0.45, { freq: hz(chord[up] + oct), wave: 'triangle', vol: last ? 0.03 : 0.024, attack: 0.002, hold: 0.06, cut: 6000, cutTo: 2000 });
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.9;
      voice(g, t, d, { freq: f, wave: 'sawtooth', vol: 0.042, attack: 0.01, hold: 0.75, cut: 3400, cutTo: 1800, detune: 6 });
      voice(g, t, d, { freq: f, wave: 'square', vol: 0.02, attack: 0.01, hold: 0.75, cut: 2600, detune: -6 });
      if (b || last) voice(g, t, d, { freq: f / 2, wave: 'triangle', vol: 0.03, attack: 0.02, hold: 0.7, cut: 1400 });
    }
    if (beat % 4 === 0 || (last && beat === 14)) { tone(g, t, 0.16, 120, 0.26, 'triangle', 44, 900); hiss(g, t, 0.03, 0.05, 400, 'lowpass', 120); }
    if (beat === 4 || beat === 12) { tone(g, t, 0.09, 260, 0.08, 'triangle', 190, 2200); hiss(g, t, 0.12, 0.11, 2600, 'bandpass', 1500); }
    if (beat % 2 === 1) hiss(g, t, 0.02, b ? 0.022 : 0.015, 9000, 'highpass', 7000);
    if (last && beat % 4 === 0) voice(g, t, 0.05, { freq: beat === 0 ? 1760 : 1320, wave: 'sine', vol: 0.03, attack: 0.001, hold: 0.02, cut: 9000 });      // 時計の音（カウントダウン）
    if (bar % 4 === 3 && beat >= 12 && beat % 2 === 0) { tone(g, t, 0.07, 220 + (beat - 12) * 30, 0.08, 'triangle', 170, 1800); hiss(g, t, 0.05, 0.06, 2200, 'bandpass', 1300); }
  }

  // 鐘の音（学校のチャイム）。n = 音の高さ、d = 長さ
  function bellAt(g, t, n, d, v) { [[1, 1], [2, 0.42], [2.76, 0.20], [5.4, 0.08]].forEach((q, i) => voice(g, t, d / (1 + i * 0.7), { freq: hz(n) * q[0], wave: 'sine', vol: v * q[1], attack: 0.003, hold: 0.05, cut: 9000 })); }
  // 昼の町の曲（scores.hiru）の編曲
  function hiruArr(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2, root = chord[0], bell = bar >= 14;
    if (beat === 0) chord.forEach((n, i) => voice(g, t, barTime * 1.02, { freq: hz(n + 12), wave: 'triangle', vol: 0.026, attack: 0.22, hold: 0.8, cut: b ? 1800 : 1200, detune: (i - 1) * 5 }));
    if (beat % 2 === 0) voice(g, t, eighth * 1.7, { freq: hz(chord[[0, 1, 2, 1, 0, 2, 1, 2][k]] + (b && k > 3 ? 36 : 24)), wave: 'triangle', vol: bell ? 0.03 : 0.045, attack: 0.003, hold: 0.06, cut: 3600, cutTo: 900 });
    if (beat === 0 || beat === 8 || (b && beat === 14)) voice(g, t, eighth * (beat === 14 ? 0.9 : 2.8), { freq: hz(root + (beat === 14 ? 7 : 0)), wave: 'triangle', vol: 0.15, attack: 0.006, hold: 0.2, cut: 900, cutTo: 300 });
    if (beat % 2 === 0 && melody[k] !== null) {
      if (bell) bellAt(g, t, melody[k] + 12, 2.4, 0.075);
      else {
        let len = 1; while (k + len < 8 && melody[k + len] === null) len++;
        const f = hz(melody[k]), d = eighth * len * 0.96;
        voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.078, attack: 0.03, hold: 0.85, cut: 4200, cutTo: 2600, detune: 3 });
        voice(g, t, d, { freq: f * 2, wave: 'sine', vol: 0.016, attack: 0.05, hold: 0.8, cut: 6000 });
        voice(g, t, Math.min(0.12, d), { noise: true, filter: 'bandpass', cut: Math.min(8000, f * 2.5), q: 3, vol: 0.012, attack: 0.02 });
        if (b) voice(g, t, d, { freq: hz(melody[k] - 12), wave: 'triangle', vol: 0.026, attack: 0.02, hold: 0.7, cut: 1800 });
      }
    }
    if (bell) return;
    if (beat % 4 === 2) hiss(g, t, 0.05, 0.020, 6500, 'highpass', 8000);      // かるく振る音
    if (b && beat % 2 === 1) hiss(g, t, 0.025, 0.008, 8000);
    if (beat === 0 || beat === 8) tone(g, t, 0.14, 118, 0.13, 'triangle', 52, 700);
    if (beat === 4 || beat === 12) { tone(g, t, 0.05, 620, 0.035, 'triangle', 520, 2600); hiss(g, t, 0.04, 0.030, 2600, 'bandpass', 1800); }
    if (bar % 4 === 3 && (beat === 9 || beat === 10 || beat === 12)) tone(g, t, 0.07, 3100 + (beat % 3) * 260, 0.012, 'sine', 3900, 9000);      // 小鳥
  }

  // 佐多岬の曲（scores.misaki）の編曲: 篠笛ふうの旋律（しゃくりと息の音）・つまびき・太鼓（ドン・ツ）・鉦（チャンチキ）・低い持続音
  function misakiArr(g, bar, beat, b, chord, melody, eighth, barTime, t) {
    const k = beat / 2, root = chord[0];
    if (beat === 0) {
      voice(g, t, barTime * 1.02, { freq: hz(root), wave: 'triangle', vol: 0.07, attack: 0.25, hold: 0.85, cut: 500 });
      voice(g, t, barTime * 1.02, { freq: hz(root + 7), wave: 'sine', vol: 0.03, attack: 0.4, hold: 0.85, cut: 700 });
    }
    if (beat % 2 === 0 && melody[k] !== null) {
      let len = 1;
      while (k + len < 8 && melody[k + len] === null) len++;
      const f = hz(melody[k]), d = eighth * len * 0.95;
      voice(g, t, d, { freq: f, wave: 'triangle', vol: 0.085, attack: 0.03, hold: 0.85, cut: 4200, cutTo: 2600, detune: 3 });
      voice(g, t, d, { freq: f * 2, wave: 'sine', vol: 0.018, attack: 0.05, hold: 0.8, cut: 6000 });
      voice(g, t, Math.min(0.09, d), { freq: f * 0.94, to: f, wave: 'triangle', vol: 0.03, attack: 0.01, cut: 3000 });
      voice(g, t, Math.min(0.2, d), { noise: true, filter: 'bandpass', cut: Math.min(8000, f * 2.5), q: 3, vol: 0.022, attack: 0.02 });
    }
    if (beat % 4 === 2) voice(g, t, eighth * 1.8, { freq: hz(chord[(beat / 4 | 0) % 3] + 12), wave: 'triangle', vol: 0.04, attack: 0.003, hold: 0.06, cut: 3000, cutTo: 800 });
    const don = v => { tone(g, t, 0.36, 96, 0.26 * v, 'triangle', 44, 800); hiss(g, t, 0.06, 0.08 * v, 380, 'lowpass', 120); };
    const tsu = v => { tone(g, t, 0.07, 320, 0.07 * v, 'triangle', 250, 2000); hiss(g, t, 0.04, 0.05 * v, 2000, 'bandpass', 1200); };
    const kane = v => { [1, 2.7, 4.1].forEach((m, i) => voice(g, t, 0.18 - i * 0.04, { freq: 1180 * m, wave: 'square', vol: [0.016, 0.009, 0.005][i] * v, attack: 0.001, hold: 0.02, cut: 9000 })); hiss(g, t, 0.05, 0.03 * v, 6000); };
    if (beat === 0 || beat === 8) don(1);
    if (b && beat === 12) don(0.6);
    if (beat === 6 || beat === 14) tsu(0.8);
    if (b && (beat === 4 || beat === 10)) tsu(0.5);
    if (beat % 4 === 2) kane(b ? 1 : 0.6);
    if (bar % 4 === 3 && beat === 12) kane(1.2);
  }

  // スタイルランクが高い間だけ、曲に重なる音（heat = 1: ランク S / 2: 紅蒼。ゲーム側から setHeat で切り替える）。
  //   1: 和音を 16 分音符で駆け上がる高い分散和音と、裏拍の細かいハイハット
  //   2: さらに、旋律を 1 オクターブ上で重ね、2 拍・4 拍に手拍子ふうの音、小節の頭にきらめき
  // 曲そのものは変えず、同じ拍に音を足すだけなので、切り替わっても曲は途切れない
  let heat = 0;
  function overdrive(g, bar, beat, chord, melody, eighth, t) {
    if (!heat || g.name === 'title' || g.name === 'moon' || g.name === 'eclipse' || g.name === 'gameover' || g.name === 'uta' || g.name === 'uta_kyu' || g.name === 'uta_jo' || g.name === 'kamiyo' || g.name === 'kamiyo_ikusa' || g.name === 'wakare' || g.name === 'shoku' || g.name === 'hiru' || g.name === 'misaki' || g.name === 'seiryu' || g.name === 'nagisa' || g.name === 'kanoya' || g.name === 'kanoya_f' || g.name === 'uchinoura' || g.name === 'uchinoura_f' || g.name === 'uchinoura_last') return;
    const up = [0, 1, 2, 1, 2, 1, 0, 2, 1, 2, 0, 1, 2, 1, 2, 0][beat], oct = beat % 8 >= 4 ? 36 : 24;
    voice(g, t, eighth * 0.55, { freq: hz(chord[up] + oct), wave: 'triangle', vol: heat > 1 ? 0.06 : 0.048, attack: 0.002, hold: 0.08, cut: 7000, cutTo: 2400 });
    if (beat % 2 === 1) hiss(g, t, 0.03, 0.04, 8000);
    if (heat < 2) return;
    if (beat % 2 === 0 && melody && melody[beat / 2] != null) {
      voice(g, t, eighth * 0.9, { freq: hz(melody[beat / 2] + 12), wave: 'sawtooth', vol: 0.04, attack: 0.004, hold: 0.3, cut: 5200, cutTo: 2600, detune: 6 });
    }
    if (beat === 4 || beat === 12) { hiss(g, t, 0.07, 0.11, 1900, 'bandpass', 2600); hiss(g, t + 0.012, 0.05, 0.07, 2300, 'bandpass', 3000); }
    if (beat === 0) [0, 1, 2].forEach(i => voice(g, t + i * 0.03, 0.5, { freq: hz(chord[i] + 48), wave: 'sine', vol: 0.03, attack: 0.002, hold: 0.05, cut: 9000 }));
  }
  function setHeat(v) { heat = v >= 2 ? 2 : v >= 1 ? 1 : 0; }

  function arrange(g, index, t) {
    if (!g.score.loop) { jingle(g, index, t); return; }
    if (g.score.file && !g.score.harmony) return;     // 譜の無い録音の曲（「海」）: 重ね音もしない
    const s = index % 256, bar = Math.floor(s / 16), beat = s % 16;
    const b = bar >= 8, chord = g.score.harmony[bar], root = chord[0];
    const eighth = 60 / g.score.bpm / 2, barTime = eighth * 8;
    const name = g.name, melody = g.score.melody[bar];
    overdrive(g, bar, beat, chord, melody, eighth, t);
    if (g.score.file) return;     // 録音の曲: 音は startFile() が流す（ここでは重ね音だけ）
    if (name === 'hiru') { hiruArr(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }      // 第6章のマップ
    if (name === 'misaki') { misakiArr(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }      // 第5章 第1話 佐多岬
    if (name === 'nagisa') { nagisaArr(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }      // 第5章 第3話 垂水
    if (name === 'seiryu') { seiryuArr(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }      // 第5章 第2話 雄川の滝
    if (name === 'kanoya' || name === 'kanoya_f') { kanoyaArr(g, bar, beat, b, chord, melody, eighth, barTime, t, name === 'kanoya_f'); return; }      // 第5章 第4話 鹿屋
    if (name === 'uchinoura' || name === 'uchinoura_f' || name === 'uchinoura_last') { uchiArr(g, bar, beat, b, chord, melody, eighth, barTime, t, name === 'uchinoura_f' ? 1 : name === 'uchinoura_last' ? 2 : 0); return; }      // 第5章 第5話 内之浦
    if (name === 'midboss') { solemn(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }
    if (name === 'uta' || name === 'uta_kyu') { utaArr(g, bar, beat, b, chord, melody, eighth, barTime, t, name === 'uta_kyu'); return; }
    if (name === 'uta_jo') { gakuArr(g, bar, beat, b, chord, melody, eighth, barTime, t); return; }      // 百合ヶ浜の序の幕（雅楽ふう）
    if (name === 'kamiyo' || name === 'kamiyo_ikusa' || name === 'wakare') { kamiArr(g, bar, beat, b, chord, melody, eighth, barTime, t, name === 'wakare' ? 2 : name === 'kamiyo_ikusa' ? 1 : 0); return; }
    if (name === 'shoku') { utaArr(g, bar, beat, b, chord, melody, eighth, barTime, t, b); if (beat === 0) tone(g, t, barTime * 0.9, hz(root - 12), 0.09, 'sawtooth', hz(root - 12), 300); return; }      // 蝕: 後半は「急」の刻み。低いうなりを足す
    if (beat === 0) pad(g, t, chord, barTime * 0.94, b);
    if (name === 'mangrove') {
      if (beat % 2 === 0) {
        const k = beat / 2;
        note(g, t, chord[[0, 2, 1, 2, 0, 2, 1, 2][k]] + 24, eighth * 0.7, 0.06, 'triangle');
        note(g, t, melody[k], eighth * 1.6, 0.075, 'triangle');
      }
      if ([0, 6, 10].includes(beat)) note(g, t, root - 12, eighth * 1.4, 0.2, 'triangle', 1600);
      if (beat === 0 || beat === 10) drum(g, t, 'kick', 0.7);
      if (beat === 4 || beat === 12) drum(g, t, 'snare', 0.4);
      if (beat % 2 === 1) drum(g, t, 'hat', 0.4);
      if (b && beat === 14) hiss(g, t, 0.1, 0.02, 5000);
      return;
    }
    if (name === 'koniya') {
      const bass = root >= 36 ? root - 12 : root;
      note(g, t, chord[[0, 1, 2, 1][beat % 4]] + 24, eighth * 0.42, 0.05, 'triangle', 5000);
      if (beat % 2 === 0) {
        const k = beat / 2;
        note(g, t, melody[k], eighth * 0.85, 0.1, 'square', b ? 6000 : 4200);
        if (b) note(g, t, melody[k] === null ? null : melody[k] - 12, eighth * 0.85, 0.04, 'sawtooth', 3000);
        note(g, t, bass + [0, 0, 12, 0, 0, 0, 12, 7][k], eighth * 0.6, 0.2, 'sawtooth', 900);
      }
      if (beat % 4 === 0) drum(g, t, 'kick', 0.9);
      if (beat === 4 || beat === 12) drum(g, t, 'snare', 0.7);
      if (beat % 2 === 1) drum(g, t, 'hat', 0.5);
      if (bar % 4 === 3 && beat >= 12) drum(g, t, 'snare', 0.3 + (beat - 12) * 0.12);
      if (b && beat === 0 && bar % 2 === 0) hiss(g, t, 0.14, 0.03, 6000);
      return;
    }
    if (name === 'gull') {      // 与論港（80_gull.js）: 浮かぶ分散和音・はねるベース・軽い打ち物と、ときどき風
      const bass = root >= 40 ? root - 12 : root;
      if (beat % 2 === 0) {
        const k = beat / 2;
        note(g, t, chord[[0, 1, 2, 1, 2, 1, 0, 2][k]] + (b ? 36 : 24), eighth * 0.6, b ? 0.05 : 0.055, 'triangle', 6000);
        note(g, t, melody[k], eighth * 0.92, 0.1, 'square', b ? 5600 : 4200);
        if (b) note(g, t, melody[k] === null ? null : melody[k] + 12, eighth * 0.8, 0.03, 'triangle', 8000);
      }
      if ([0, 3, 6, 8, 11, 14].includes(beat)) note(g, t, bass + (beat === 11 ? 7 : beat === 14 ? 12 : 0), eighth * 0.55, 0.2, 'sawtooth', 1000);
      if (beat === 0 || beat === 6 || beat === 8) drum(g, t, 'kick', beat === 6 ? 0.6 : 0.85);
      if (beat === 4 || beat === 12) drum(g, t, 'snare', 0.6);
      if (beat % 2 === 1) drum(g, t, 'hat', 0.35);
      if (b && beat === 14) drum(g, t, 'open', 0.5);
      if (bar % 4 === 3 && beat >= 12) drum(g, t, 'snare', 0.25 + (beat - 12) * 0.1);
      if (bar % 2 === 0 && beat === 2) hiss(g, t, 1.3, 0.018, 700, 'bandpass', 2600);      // 風
      return;
    }
    if (name === 'gull_storm') {      // 与論港の嵐（80_gull.js）: 旋律は前半を 1 オクターブ低く。8 分で刻む低音・強い打ち物・休まない雨・うなる風・遠い雷鳴
      const bass = root >= 40 ? root - 24 : root - 12;
      if (beat % 2 === 0) {
        const k = beat / 2, m = melody[k];
        note(g, t, m === null ? null : m - (b ? 0 : 12), eighth * 0.9, 0.09, 'square', b ? 4800 : 3200);
        if (b) note(g, t, m === null ? null : m - 12, eighth * 0.9, 0.04, 'sawtooth', 2600);
        note(g, t, chord[[0, 2, 1, 2, 0, 2, 1, 2][k]] + 12, eighth * 0.5, 0.04, 'triangle', 3000);
        note(g, t, bass + (beat % 8 === 6 ? 12 : 0), eighth * 0.8, 0.18, 'sawtooth', 800);
      }
      if (beat % 4 === 0) drum(g, t, 'kick', 0.95);
      if (beat === 14) drum(g, t, 'kick', 0.55);
      if (beat === 4 || beat === 12) drum(g, t, 'snare', 0.75);
      if (beat % 2 === 1) drum(g, t, 'hat', 0.4); else if (b) drum(g, t, 'hat', 0.2);
      if (beat === 0 && bar % 2 === 0) drum(g, t, 'open', 0.6);
      if (bar % 4 === 3 && beat >= 8) drum(g, t, 'snare', 0.2 + (beat - 8) * 0.07);
      if (beat === 0) hiss(g, t, barTime, 0.016, 2600, 'bandpass', 3400);      // 休まない雨
      if (bar % 2 === 1 && beat === 4) hiss(g, t, 1.6, 0.03, 380, 'bandpass', 1500);      // うなる風
      if (bar % 4 === 2 && beat === 8) { hiss(g, t, 1.8, 0.07, 320, 'lowpass', 70); tone(g, t, 1.4, 64, 0.1, 'triangle', 30, 500); }      // 遠い雷鳴
      return;
    }
    if (name === 'eclipse') {
      if (beat === 0) note(g, t, root - 12, barTime * 0.98, 0.16, 'triangle', 900);      // 低い持続音
      if (beat % 2 === 0) note(g, t, melody[beat / 2], eighth * 2.2, 0.08, 'triangle', 3200);
      if (beat === 0 || (b && beat === 8)) drum(g, t, 'kick', 0.8);      // どくん
      if (beat === 3 || (b && beat === 11)) drum(g, t, 'kick', 0.45);
      if (b && beat % 4 === 2) drum(g, t, 'hat', 0.22);
      if (bar % 2 === 0 && beat === 0) voice(g, t, 2.4, { freq: hz(chord[2] + 36), wave: 'sine', vol: 0.03, attack: 0.002, hold: 0.04, cut: 9000 });      // 鐘
      if (bar % 4 === 1 && beat === 4) hiss(g, t, 0.9, 0.022, 2600, 'bandpass', 700);      // 風
      return;
    }
    if (name === 'title' || name === 'moon') {
      if (beat % 2 === 0) {
        const k = beat / 2, arp = [0, 1, 2, 1, 0, 2, 1, 2][k];
        note(g, t, chord[arp] + (b && k > 3 ? 36 : 24),
          eighth * 0.8, 0.07, 'triangle');
        note(g, t, melody[k], eighth * 2.4, 0.065, 'triangle');
      }
      if (beat === 0 || beat === 8) note(g, t, root - 12, eighth * 3, 0.15, 'triangle');
      if (b && beat === 12) hiss(g, t, 0.12, 0.025, 6500);
      return;
    }
    if (beat % 2 === 0) {
      const k = beat / 2;
      const duration = eighth * (name === 'school' ? 0.9 : 0.72);
      note(g, t, melody[k], duration, name === 'boss' ? 0.135 : 0.12,
        name === 'school' ? 'triangle' : 'square', b ? 8000 : 5200);
      if (b && k % 2 === 0) note(g, t, melody[k] === null ? null : melody[k] - 12,
        duration, 0.045, 'sawtooth', 3000);
    }
    if (name === 'boss') {
      const ost = [0, 0, 12, 0, 7, 0, 12, 1, 0, 0, 12, 0, 7, 12, 3, 1];
      note(g, t, root - 12 + ost[beat], eighth * 0.35, 0.22, 'sawtooth', 1250);
    } else if (beat % 2 === 0 || (b && beat === 15)) {
      const p = [0, 0, 12, 0, 7, 0, 12, 7][Math.floor(beat / 2)];
      note(g, t, root - 12 + p, eighth * 0.76, 0.23, 'triangle', 2200);
    }
    if (name === 'school' && [3, 7, 11, 15].includes(beat)) {
      note(g, t, chord[Math.floor(beat / 4) % 3] + 24,
        eighth * 0.45, 0.055, 'square', 3500);
    }
    const kicks = name === 'boss' ? [0, 3, 8, 10] : (b ? [0, 6, 8, 14] : [0, 8]);
    if (kicks.includes(beat)) drum(g, t, 'kick', name === 'school' ? 0.8 : 1);
    if (beat === 4 || beat === 12) drum(g, t, 'snare', name === 'school' ? 0.65 : 1);
    if (beat % (name === 'boss' && b ? 1 : 2) === 0) {
      drum(g, t, beat === 14 ? 'open' : 'hat', beat % 4 === 0 ? 1 : 0.7);
    }
    if (bar % 4 === 3 && beat >= 13) drum(g, t, 'snare', 0.35 + (beat - 13) * 0.12);
  }

  function begin(name, at) {      // at = 曲の、この秒の位置から鳴らす（85_uta.js のポーズ明け。ふつうは 0）
    const bus = ctx.createGain();
    try {
      bus.gain.value = 0;
      bus.connect(music);
      const score = scores[name], t0 = ctx.currentTime + 0.035, start = t0 - (score.loop && !score.file && at > 0 ? at : 0);
      const next = {
        name, score, bus, voices: new Set(), retiring: false,
        start, next: 0, step: 60 / score.bpm / 4,
        endAt: score.loop ? Infinity : start + score.seconds
      };
      bus.gain.setValueAtTime(0, ctx.currentTime);
      bus.gain.linearRampToValueAtTime(1, t0 + 0.14);
      if (!score.loop) {
        bus.gain.setValueAtTime(1, next.endAt - 0.09);
        bus.gain.linearRampToValueAtTime(0, next.endAt);
      }
      if (current) retire(current, 0.22);
      current = next;
      if (score.file) { loadFile(ctx, name); startFile(next); }
    } catch (error) {
      disconnect(bus);
      throw error;
    }
  }

  function tick() {
    if (!running() || !current) { if (!current) stopClock(); return; }
    const g = current, now = ctx.currentTime;
    for (const v of Array.from(voices)) if (v.end < now - 0.05) v.clean();
    if (now >= g.endAt) {
      current = null;
      if (wanted === g.name) wanted = null;
      retire(g, 0.005);
      stopClock();
      return;
    }
    const nextTime = g.start + g.next * g.step;
    if (nextTime < now - 0.025) {
      g.next = Math.max(g.next, Math.ceil((now + 0.008 - g.start) / g.step));
    }
    const ahead = document.hidden ? HIDDEN_AHEAD : LOOKAHEAD;
    const end = Math.min(now + ahead, g.endAt);
    let budget = 96;
    while (budget-- > 0 && (g.score.loop || g.next < 32)) {
      const t = g.start + g.next * g.step;
      if (t >= end) break;
      const i = g.next++;
      arrange(g, i, Math.max(now, t));
    }
  }

  function wake() {
    if (!running()) return;
    if (wanted && (!current || current.name !== wanted)) begin(wanted);
    if (current && timer === null) timer = setInterval(safe(tick), INTERVAL);
    tick();
  }

  // at（秒）を付けると、同じ曲が鳴っていても、その位置から鳴らし直す（85_uta.js のポーズ明け）
  function playBgm(name, at) {
    if (typeof name !== 'string' || !Object.prototype.hasOwnProperty.call(scores, name)) return;
    const seek = Number.isFinite(at) && at >= 0;
    if (!seek && current && current.name === name && ctx.currentTime < current.endAt) {
      wanted = name;
      return;
    }
    wanted = name;
    if (running()) {
      begin(name, seek ? at : 0);
      if (timer === null) timer = setInterval(safe(tick), INTERVAL);
      tick();
    }
  }

  function stopBgm(fadeSec = 0.4) {
    wanted = null;
    if (current) {
      const seconds = Number.isFinite(fadeSec) ? clamp(fadeSec, 0, 10) : 0.4;
      retire(current, seconds);
      current = null;
    }
    stopClock();
  }

  // バイクのエンジンと風（開聞岳のレースなど。R.engine から毎フレーム呼ばれる）。on = 0〜1（0 で消して、しばらくしたら片づける）
  //   エンジン = のこぎり波・半分の高さの矩形波・倍の三角波を、速さで上がる低域フィルターに通し、小さくゆらす。風 = ノイズを速さで上がる帯域に通す
  let eng = null;
  function engineOff(e) {
    if (!e || e.dead) return;
    e.dead = true; clearTimeout(e.kill);
    e.srcs.forEach(s => { try { s.stop(); } catch (_) {} });
    e.nodes.forEach(disconnect);
    if (eng === e) eng = null;
  }
  function makeEngine() {
    const nodes = [], srcs = [];
    const mk = n => { nodes.push(n); return n; };
    const out = mk(ctx.createGain()); out.gain.value = 0; out.connect(fx.bus);
    const trem = mk(ctx.createGain()); trem.gain.value = 1; trem.connect(out);
    const lp = mk(ctx.createBiquadFilter()); lp.type = 'lowpass'; lp.frequency.value = 400; lp.Q.value = 2.4; lp.connect(trem);
    const o1 = mk(ctx.createOscillator()); o1.type = 'sawtooth'; o1.frequency.value = 40; o1.connect(lp);
    const o2 = mk(ctx.createOscillator()); o2.type = 'square'; o2.frequency.value = 20;
    const g2 = mk(ctx.createGain()); g2.gain.value = 0.45; o2.connect(g2); g2.connect(lp);
    const o3 = mk(ctx.createOscillator()); o3.type = 'triangle'; o3.frequency.value = 80; o3.detune.value = 9;
    const g3 = mk(ctx.createGain()); g3.gain.value = 0.3; o3.connect(g3); g3.connect(lp);
    const lfo = mk(ctx.createOscillator()); lfo.frequency.value = 17;
    const lg = mk(ctx.createGain()); lg.gain.value = 0.22; lfo.connect(lg); lg.connect(trem.gain);
    const wn = mk(ctx.createBufferSource()); wn.buffer = noiseBuffer; wn.loop = true;
    const bp = mk(ctx.createBiquadFilter()); bp.type = 'bandpass'; bp.frequency.value = 1200; bp.Q.value = 0.55;
    const wg = mk(ctx.createGain()); wg.gain.value = 0; wn.connect(bp); bp.connect(wg); wg.connect(fx.bus);
    [o1, o2, o3, lfo, wn].forEach(s => { s.start(); srcs.push(s); });
    return { ctx, out, lp, o1, o2, o3, lfo, wind: wg, bp, nodes, srcs, dead: false, kill: null, on: 0 };
  }
  function setEngine(on, spd = 0, boost = 0) {
    if (!running() || !fx || fx.retiring) return;
    const t = ctx.currentTime, v = clamp(Number(spd) || 0, 0, 260), k = v / 200, b = boost ? 1 : 0;
    if (!(on > 0)) {
      if (eng && !eng.dead && eng.on > 0) {
        eng.on = 0; eng.out.gain.setTargetAtTime(0, t, 0.05); eng.wind.gain.setTargetAtTime(0, t, 0.08);
        const e = eng; e.kill = setTimeout(safe(() => { if (e.on === 0) engineOff(e); }), 1200);
      }
      return;
    }
    if (eng && (eng.dead || eng.ctx !== ctx)) eng = null;
    if (!eng) eng = makeEngine();
    clearTimeout(eng.kill); eng.on = on;
    const f = 34 + v * 0.6 + b * 14;
    eng.o1.frequency.setTargetAtTime(f, t, 0.05); eng.o2.frequency.setTargetAtTime(f * 0.5, t, 0.05); eng.o3.frequency.setTargetAtTime(f * 2, t, 0.05);
    eng.lfo.frequency.setTargetAtTime(12 + v * 0.12, t, 0.1);
    eng.lp.frequency.setTargetAtTime(240 + v * 7 + b * 700, t, 0.06);
    eng.out.gain.setTargetAtTime(on * (0.034 + 0.026 * Math.min(1, k) + b * 0.016), t, 0.07);      // 曲を消さない大きさ
    eng.wind.gain.setTargetAtTime(on * (0.11 * Math.min(1.3, k) * Math.min(1.3, k) + b * 0.04), t, 0.12);
    eng.bp.frequency.setTargetAtTime(600 + v * 15, t, 0.12);
  }

  // 効果音はBGMと独立。同名30ms間引きに加え、同時ソース数も制限する。
  function effect(name, t) {
    const p = (f, to, d, v = 0.2, wave = 'square', delay = 0, cut = 9000) =>
      tone(fx, t + delay, d, f, v, wave, to, cut);
    const n = (d, v = 0.2, cut = 3500, delay = 0, type = 'highpass', to = cut) =>
      hiss(fx, t + delay, d, v, cut, type, to);
    const run = (notes, spacing, d = 0.14, wave = 'square', v = 0.17) =>
      notes.forEach((m, i) => p(hz(m), hz(m), d, v, wave, i * spacing));
    switch (name) {
      case 'chime':      // お昼のチャイム（第6章のプロローグ。2026-12-25）
        [69, 65, 67, 60, null, 60, 67, 69, 65].forEach((m, i) => { if (m !== null) bellAt(fx, t + i * 0.56, m + 12, 2.6, 0.13); }); break;
      case 'tick':      // 時計の針（第6章の、時の巻きもどし）
        p(2300, 1500, 0.035, 0.07, 'square'); n(0.02, 0.05, 5200); break;
      case 'select':
        run([76, 83], 0.055, 0.1); break;
      case 'start':
        run([57, 64, 69, 76, 81], 0.065, 0.22);
        n(0.18, 0.12, 5000, 0.22); break;
      case 'jump':
        p(240, 680, 0.18, 0.18, 'triangle');
        p(120, 260, 0.1, 0.07); break;
      case 'djump':
        p(450, 1350, 0.2, 0.16, 'triangle');
        run([81, 88, 93], 0.035, 0.1, 'square', 0.1); break;
      case 'land':
        p(105, 38, 0.12, 0.24, 'triangle'); n(0.09, 0.14, 900, 0, 'lowpass'); break;
      case 'dash':
        n(0.2, 0.18, 1200, 0, 'bandpass', 8000);
        p(220, 75, 0.15, 0.09, 'sawtooth'); break;
      case 'slash_red1': case 'slash_red2': case 'slash_red3': {
        const k = Number(name.slice(-1));
        p(170 + k * 30, 30, 0.2 + k * 0.045, 0.24, 'sawtooth', 0, 1700);
        n(0.16 + k * 0.045, 0.19 + k * 0.025, 700, 0, 'bandpass', 220);
        p(68, 28, 0.18, 0.22, 'triangle', 0.04);
        if (k === 3) { n(0.3, 0.26, 1800, 0.07); p(45, 25, 0.36, 0.26, 'triangle', 0.07); }
        break;
      }
      case 'slash_blue1': case 'slash_blue2': case 'slash_blue3': {
        const k = Number(name.slice(-1));
        n(0.07 + k * 0.015, 0.2, 5800 + k * 500);
        p(1700 + k * 350, 420, 0.085, 0.1, 'triangle');
        p(2700, 950, 0.065, 0.07, 'square', 0.012);
        if (k === 3) { n(0.13, 0.19, 7200, 0.06); p(3400, 1100, 0.13, 0.08, 'triangle', 0.06); }
        break;
      }
      case 'hit':
        p(940, 390, 0.075, 0.13); p(1439, 650, 0.065, 0.09);
        n(0.055, 0.18, 3000); break;
      case 'hit_heavy':
        p(112, 32, 0.26, 0.32, 'triangle');
        p(733, 170, 0.14, 0.14, 'square'); n(0.2, 0.27, 2000); break;
      case 'special_red':
        p(135, 26, 0.75, 0.38, 'sawtooth', 0, 1100);
        p(60, 25, 0.85, 0.3, 'triangle');
        n(0.8, 0.38, 2300, 0, 'lowpass', 150);
        n(0.18, 0.2, 4000, 0.035); break;
      case 'special_blue':
        for (let i = 0; i < 6; i++) {
          n(0.1, 0.19, 6200, i * 0.065);
          p(2200 + i * 240, 650, 0.1, 0.1, 'triangle', i * 0.065);
        }
        run([88, 93, 100], 0.05, 0.18, 'square', 0.09); break;
      case 'switch':
        run([69, 76, 81, 88], 0.035, 0.16, 'triangle');
        n(0.12, 0.07, 7000); break;
      case 'cross':
        p(110, 27, 0.95, 0.3, 'sawtooth', 0, 1500);
        n(0.88, 0.3, 3500, 0, 'lowpass', 250);
        run([69, 76, 81, 88, 93, 100], 0.065, 0.24, 'square', 0.12);
        [0, 0.16, 0.32, 0.5].forEach(d => n(0.16, 0.16, 6500, d));
        p(880, 1760, 0.42, 0.13, 'triangle', 0.55); break;
      case 'hurt':
        p(240, 65, 0.23, 0.22, 'sawtooth', 0, 2300);
        p(253, 70, 0.2, 0.1); n(0.12, 0.15, 2200); break;
      case 'enemy_shot':
        p(1100, 190, 0.14, 0.14, 'square'); break;
      case 'enemy_die':
        n(0.34, 0.24, 3600, 0, 'lowpass', 220);
        p(620, 45, 0.32, 0.16, 'sawtooth'); break;
      case 'explosion':
        n(0.65, 0.34, 5000, 0, 'lowpass', 120);
        p(85, 25, 0.58, 0.33, 'triangle'); break;
      case 'pickup':
        run([88, 95], 0.045, 0.16, 'triangle', 0.21); break;
      case 'potion':
        run([72, 76, 79, 84, 88], 0.075, 0.25, 'triangle');
        n(0.45, 0.045, 6000); break;
      case 'levelup':
        run([72, 76, 79, 84, 88, 91, 96], 0.07, 0.28);
        [72, 76, 79].forEach(m => p(hz(m), hz(m), 0.5, 0.09, 'triangle', 0.42)); break;
      case 'checkpoint':
        run([69, 76, 81, 85, 88], 0.09, 0.3, 'triangle');
        p(220, 440, 0.5, 0.07, 'sawtooth', 0, 1800); break;
      case 'roar':
        [0, 0.09, 0.2, 0.34].forEach((d, i) => {
          p(75 + i * 11, 29 + i * 3, 1.55 - d, 0.12, 'sawtooth', d, 850);
        });
        n(1.65, 0.28, 550, 0, 'bandpass', 180); break;
      case 'fire':
        n(1.1, 0.31, 3200, 0, 'lowpass', 700);
        n(0.85, 0.14, 650, 0.12, 'bandpass', 1800);
        p(58, 34, 0.95, 0.17, 'sawtooth', 0, 900); break;
      case 'boss_die':
        for (let i = 0; i < 5; i++) {
          const d = i * 0.18;
          n(0.8, 0.25 - i * 0.025, 2600, d, 'lowpass', 100);
          p(110 - i * 13, 24, 0.75, 0.2, 'sawtooth', d, 900);
        }
        p(48, 22, 1.8, 0.26, 'triangle');
        run([76, 71, 68, 64, 57, 52], 0.15, 0.22, 'square', 0.08); break;
      // ---- スタイルランク・コンボ・とどめ ----
      case 'rankup':       // ランクが上がった: 短く駆け上がる 3 音
        run([81, 88, 93], 0.045, 0.17, 'triangle'); break;
      case 'combo10':      // 10 コンボごと: きらっと光る 4 音
        run([88, 91, 95, 100], 0.035, 0.13, 'triangle');
        n(0.12, 0.05, 7000); break;
      case 'finish':       // ボスへのとどめ: 低い一撃と、高く伸びる光
        n(0.5, 0.3, 4200, 0, 'lowpass', 160);
        p(140, 32, 0.6, 0.3, 'triangle');
        p(660, 1980, 0.5, 0.1, 'triangle', 0.05);
        run([76, 83, 88, 95], 0.06, 0.16, 'triangle'); break;
      case 'deny':
        p(110, 100, 0.11, 0.16, 'square', 0, 1000);
        p(110, 90, 0.13, 0.16, 'square', 0.14, 1000); break;
      // ---- 中ボス（黒瀬 龍士）----
      case 'shutter':      // カメラのシャッター: カシャッ（幕が開いて閉じる 2 つの音）と、フラッシュの高い光
        n(0.014, 0.3, 3000); p(2400, 1700, 0.022, 0.1, 'square');
        p(160, 70, 0.08, 0.2, 'triangle');
        n(0.022, 0.26, 2200, 0.065); p(1900, 1300, 0.02, 0.08, 'square', 0.065);
        p(3200, 5200, 0.14, 0.06, 'triangle', 0.02); break;
      case 'guard':        // ガード: 鈍い受け止めと、短い金属音
        p(210, 120, 0.09, 0.26, 'triangle');
        n(0.05, 0.16, 1500, 0, 'bandpass', 900);
        p(1900, 1500, 0.11, 0.07, 'triangle', 0.01); break;
      case 'wave':         // 衝撃掌打: 空気を押し出す低い音と、うなり
        n(0.5, 0.26, 600, 0, 'bandpass', 2400);
        p(90, 300, 0.35, 0.2, 'sawtooth', 0, 1200);
        p(520, 180, 0.4, 0.1, 'triangle', 0.03); break;
      // ---- レース ----
      case 'whoosh':       // すれすれの追い抜き: 風を切る音
        n(0.34, 0.2, 700, 0, 'bandpass', 4800); n(0.18, 0.08, 6500, 0.06); break;
      case 'gust':         // 一陣の風（山頂で騎士が消える）
        n(1.5, 0.22, 420, 0, 'bandpass', 2400); n(1.2, 0.09, 4800, 0.25, 'highpass', 9000);
        p(1320, 1980, 1.0, 0.035, 'triangle', 0.3); p(990, 1480, 0.9, 0.03, 'triangle', 0.45); break;
      // 第3章 第2話（大浜海岸）の月の譜: 月がとどまったときの鐘の音（新月 = レ、半月 = ラ、満月 = 高いレ）
      case 'moon_new': case 'moon_half': case 'moon_full': {
        const m = name === 'moon_new' ? 74 : name === 'moon_half' ? 81 : 86;
        p(hz(m), hz(m), 1.4, 0.13, 'triangle'); p(hz(m + 12), hz(m + 12), 0.9, 0.035, 'sine', 0.01); p(hz(m + 19), hz(m + 19), 0.6, 0.02, 'sine', 0.02);
        n(0.5, 0.025, 7000, 0); break;
      }
      case 'mirror':       // 鏡が回る: 石のこすれる音と、きらり
        n(0.16, 0.12, 700, 0, 'lowpass'); p(hz(93), hz(98), 0.3, 0.06, 'triangle', 0.06); break;
      case 'crystal':      // 水晶が光る: きらめく 5 音
        run([86, 90, 93, 98, 102], 0.07, 0.7, 'triangle', 0.11); n(0.9, 0.03, 7000, 0.1); break;
      case 'seal':         // 封印がとける: 低く響く和音と、のぼっていく鐘
        [62, 69, 74].forEach(m => p(hz(m), hz(m), 2.4, 0.06, 'sawtooth', 0, 1400));
        run([74, 81, 86, 89, 93, 98], 0.12, 1.2, 'triangle', 0.11); n(1.6, 0.04, 6000, 0.2); break;
      // 第3章 第3話（金作原）の弓と狙撃
      case 'bow_red':      // 紅の大弓: 太い弦がはじける音と、重い風切り
        p(150, 70, 0.16, 0.24, 'triangle'); p(420, 210, 0.12, 0.08, 'sawtooth', 0, 1600);
        n(0.2, 0.16, 900, 0.02, 'bandpass', 3800); break;
      case 'bow_blue':     // 蒼の連弓: 細い弦の、軽くて高い音
        p(980, 520, 0.06, 0.1, 'triangle'); n(0.08, 0.09, 4800, 0.01, 'bandpass', 7000); break;
      case 'bow_full':     // ためきった: 月の光がたまる、きらり
        run([88, 95], 0.04, 0.22, 'triangle', 0.1); n(0.2, 0.03, 7000, 0.02); break;
      case 'arrow_hit':    // 矢が木や盾に刺さる: 短い「とすっ」
        p(260, 90, 0.07, 0.2, 'triangle'); n(0.05, 0.12, 1200, 0, 'lowpass'); break;
      case 'reload':       // 矢を込め直す: 矢筒からぬく音
        n(0.07, 0.08, 3000, 0, 'bandpass', 6000); p(700, 900, 0.04, 0.05, 'triangle', 0.03); break;
      case 'lock':         // 狙撃の照準が合いそう: 高い警告音
        p(1760, 1760, 0.06, 0.08, 'square', 0, 4000); p(1760, 1760, 0.06, 0.08, 'square', 0.09, 4000); break;
      case 'snipe':        // 狙撃の銃声: 乾いた破裂音と、遠くへ抜けるこだま
        n(0.05, 0.32, 2500); p(1200, 120, 0.12, 0.18, 'sawtooth', 0, 3000);
        n(0.6, 0.08, 1200, 0.06, 'lowpass', 300); break;
      case 'rail':         // 大型機兵の砲のため: のぼっていく、うなり
        p(80, 900, 1.2, 0.12, 'sawtooth', 0, 1800); p(160, 1800, 1.2, 0.05, 'triangle'); break;
      // 金作原の強化（2026-12-07）: 急所・キルカメラ・スコープ・ジャスト・貫通
      case 'headshot':     // 急所に当たった: 高く澄んだ「キン」と、短い手ごたえ
        p(2400, 2400, 0.06, 0.1, 'square', 0, 6000); p(1800, 900, 0.12, 0.12, 'triangle'); n(0.05, 0.14, 6000); break;
      case 'killcam':      // キルカメラ: 時間がのびる、低いうなりと風
        n(0.5, 0.12, 400, 0, 'bandpass', 1800); p(300, 80, 0.6, 0.1, 'sine'); break;
      case 'scope_in':     // スコープをのぞく: 小さな「カチ」
        n(0.03, 0.1, 4000); p(600, 900, 0.08, 0.05, 'triangle'); break;
      case 'scope_out':
        p(900, 600, 0.06, 0.04, 'triangle'); break;
      case 'just':         // ジャスト: きらりと上がる 3 音
        run([93, 100, 105], 0.03, 0.18, 'triangle', 0.12); n(0.15, 0.05, 8000); break;
      case 'pierce':       // 1 本でまとめて倒した: 風を切る音と、上がる 3 音
        n(0.25, 0.15, 1200, 0, 'bandpass', 6000); run([84, 91, 96], 0.04, 0.2, 'triangle', 0.1); break;
      // 第3章 第5話（古仁屋）の町の仕掛けと、船との決戦（2026-12-05 の強化）
      case 'taiko':        // やぐらの大太鼓: 腹にひびく「ドン」と、ばちの当たる音
        p(96, 44, 0.42, 0.42, 'sine'); p(150, 60, 0.16, 0.2, 'triangle');
        n(0.05, 0.2, 1400, 0, 'lowpass'); n(0.3, 0.05, 300, 0.02, 'lowpass'); break;
      // 第4章 第5話（百合ヶ浜の歌合。85_uta.js）: 音符を斬ったときの音は、押した瞬間に鳴らす
      case 'uta_don':      // 紅の一太刀: 低い「ドン」
        p(120, 52, 0.2, 0.3, 'triangle'); n(0.03, 0.12, 900, 0, 'lowpass'); break;
      case 'uta_ka':       // 蒼の一太刀: ふちを打つ「カッ」
        p(1180, 980, 0.04, 0.11, 'square', 0, 3600); p(620, 560, 0.05, 0.08, 'triangle'); n(0.02, 0.07, 3200); break;
      case 'uta_clap':     // 拍子木（数え始め）
        p(1500, 1350, 0.05, 0.12, 'square', 0, 4200); n(0.02, 0.06, 4000); break;
      case 'uta_curse':    // 呪いが決まる: にごった下がる音
        p(330, 82, 0.5, 0.14, 'sawtooth', 0, 1200); p(349, 87, 0.5, 0.1, 'sawtooth', 0.02, 1000); n(0.4, 0.07, 500, 0, 'lowpass', 120); break;
      case 'uta_bind':     // 結びを返す: 箏の駆け上がりと鈴
        run([64, 69, 71, 76, 81, 83, 88], 0.035, 0.3, 'triangle', 0.11); p(hz(100), hz(100), 0.9, 0.05, 'sine', 0.26); n(0.2, 0.04, 7000, 0.24); break;
      // 2026-12-16（百合ヶ浜を、もっと古文・和風に。私の解釈）
      case 'uta_hyoshi':   // 幕開きの拍子木: カン、カン（柝の二つ打ち）
        p(1500, 1350, 0.05, 0.16, 'square', 0, 4200); p(700, 640, 0.14, 0.05, 'triangle'); n(0.03, 0.08, 4000);
        p(1500, 1350, 0.05, 0.16, 'square', 0.24, 4200); p(700, 640, 0.14, 0.05, 'triangle', 0.24); n(0.03, 0.08, 4000, 0.24); break;
      case 'uta_yoin':     // 決着の余韻: 箏の流し爪（平調子を上から下へ）・笙の合竹がふくらんで消える・鈴
        run([89, 88, 84, 83, 81, 77, 76, 72, 71, 69, 64], 0.055, 1.4, 'triangle', 0.06);
        [69, 71, 76, 81, 78].forEach((m, i) => voice(fx, t + 0.5, 3.4, { freq: hz(m), wave: i % 2 ? 'sawtooth' : 'triangle', vol: 0.014, attack: 1.1, hold: 0.6, cut: 2400, cutTo: 1400, detune: (i - 2) * 4 }));
        [1, 2.76, 5.4].forEach((m, i) => voice(fx, t + 0.75, 3 - i * 0.7, { freq: hz(88) * m, wave: 'sine', vol: [0.045, 0.02, 0.009][i], attack: 0.002, hold: 0.03, cut: 9000 })); break;
      case 'uta_han':      // 判の印を押す: ぽん、と紙に押す音と、小さな鈴
        p(200, 110, 0.12, 0.22, 'triangle'); n(0.06, 0.12, 900, 0, 'lowpass', 300); p(hz(81), hz(81), 1.2, 0.035, 'sine', 0.06); break;
      // 2026-12-16（角崎卿の一句。私の解釈）
      case 'uta_ku':       // 花びらが寄って色紙になる: 箏をふたつ爪弾き、笙の合竹が静かにふくらむ。終わりに鈴
        p(hz(64), hz(64) * 0.996, 1.3, 0.075, 'triangle', 0, 2600); p(hz(71), hz(71) * 0.996, 1.5, 0.06, 'triangle', 0.22, 2600);
        [69, 71, 76, 78, 83].forEach((m, i) => voice(fx, t + 0.35, 4.4, { freq: hz(m), wave: i % 2 ? 'sawtooth' : 'triangle', vol: 0.011, attack: 1.5, hold: 0.7, cut: 2000, cutTo: 1100, detune: (i - 2) * 5 }));
        p(hz(88), hz(88), 1.6, 0.03, 'sine', 1.1); break;
      case 'uta_fude':     // 筆が紙をはしる: 筆をおろす小さな手ごたえと、さっ、という音
        p(170, 110, 0.05, 0.05, 'triangle'); n(0.34, 0.07, 1900, 0.02, 'bandpass', 650); n(0.14, 0.03, 5200, 0.03, 'highpass', 3200); break;
      case 'uta_chiru':    // 句が花びらになって、月へ: 風と、上から下りてくる鈴
        n(1.3, 0.05, 500, 0, 'bandpass', 2600); [93, 90, 88, 85, 81].forEach((m, i) => p(hz(m), hz(m), 0.8, 0.028, 'sine', 0.12 + i * 0.13)); break;
      // 2026-12-16 第5章 第1話（佐多岬。87_sata.js）: 星砂の小びん・さがす・見張りの呼子・籠・囮の灯
      case 'hoshi_rin1': case 'hoshi_rin2': case 'hoshi_rin3': {      // 小びんの鈴（かけらに近いほど高く、速く鳴る）
        const m = name === 'hoshi_rin1' ? 93 : name === 'hoshi_rin2' ? 98 : 102;
        p(hz(m), hz(m), 0.45, 0.045, 'sine'); p(hz(m + 12), hz(m + 12), 0.25, 0.015, 'sine', 0.005); break;
      }
      case 'hoshi_get':    // かけらを見つけた: 星がのぼるきらめきと、やわらかな和音
        run([86, 90, 93, 98, 102, 105], 0.045, 0.6, 'triangle', 0.09); [74, 81, 86].forEach(m => p(hz(m), hz(m), 1.1, 0.04, 'sine', 0.05)); n(0.6, 0.03, 7000, 0.05); break;
      case 'hoshi_kazasu': // 小びんをかざす: 星砂が流れる、さらさら
        n(0.7, 0.06, 5200, 0, 'bandpass', 2600); run([93, 98, 102], 0.09, 0.4, 'sine', 0.04); break;
      case 'suna':         // 砂をすくう
        n(0.16, 0.12, 1800, 0, 'bandpass', 900); n(0.1, 0.05, 4200, 0.08, 'highpass'); break;
      case 'fue':          // 見張りの呼子（ピーッ、ピーッ）
        p(2300, 2500, 0.18, 0.06, 'square', 0, 5200); p(2300, 2600, 0.32, 0.06, 'square', 0.22, 5200); break;
      case 'kago':         // 運び手の籠がこわれる
        p(320, 140, 0.14, 0.18, 'triangle'); n(0.12, 0.14, 1500, 0, 'bandpass', 600); run([86, 93], 0.05, 0.3, 'sine', 0.05); break;
      case 'otori':        // 囮の灯がはじける
        n(0.3, 0.16, 2400, 0, 'highpass', 9000); p(1800, 600, 0.25, 0.08, 'sawtooth', 0, 4000); break;
      case 'drum_kick':    // ドラム缶をける: からっぽの缶の「ゴン」
        p(210, 120, 0.14, 0.22, 'triangle'); p(520, 380, 0.09, 0.08, 'square', 0, 1800);
        n(0.06, 0.14, 2200, 0, 'bandpass'); break;
      case 'firework_up':  // 花火が上がる: 細くのぼっていく笛の音
        p(520, 1500, 0.5, 0.07, 'sine'); n(0.5, 0.03, 5000, 0, 'bandpass', 8000); break;
      case 'firework':     // 花火がひらく: 胸にくる破裂と、ぱらぱらと散る音
        n(0.08, 0.3, 1800, 0, 'lowpass'); p(120, 40, 0.3, 0.26, 'triangle');
        n(0.9, 0.09, 6500, 0.08, 'highpass', 2500); n(0.5, 0.05, 9000, 0.3); break;
      case 'drain':        // 吸光艦が光を吸う: 下がっていく、うなり
        p(900, 70, 1.1, 0.1, 'sawtooth', 0, 1600); p(450, 35, 1.1, 0.08, 'triangle');
        n(1.0, 0.06, 4000, 0, 'bandpass', 300); break;
      // 第4章 第1話（与論港。80_gull.js）: カモメと嵐の海
      case 'flap':         // カモメの羽ばたき: やわらかく空気を打つ音
        n(0.11, 0.09, 700, 0, 'bandpass', 2200); p(260, 150, 0.06, 0.04, 'triangle'); break;
      case 'splash':       // 海にさわる・大波が立つ: 水がはじける音
        n(0.42, 0.22, 2600, 0, 'lowpass', 450); n(0.22, 0.1, 6000, 0.03); p(190, 60, 0.2, 0.12, 'triangle'); break;
      case 'thunder':      // 雷: 裂ける音と、長い地鳴り
        n(0.07, 0.34, 6000); n(1.6, 0.3, 1300, 0.04, 'lowpass', 90); p(72, 28, 1.2, 0.24, 'triangle', 0.05); break;
      case 'spout':        // クジラの潮ふき: 下からふき上がる、しゅうっという音
        n(0.6, 0.18, 600, 0, 'bandpass', 3800); p(160, 420, 0.35, 0.05, 'sine'); break;
      case 'graze':        // かすり: 小さく、きらっ
        p(2600, 3400, 0.05, 0.06, 'triangle'); n(0.04, 0.05, 8000); break;
      case 'zap':          // 網・雷雲のしびれ: ビリッ
        p(880, 440, 0.18, 0.09, 'sawtooth', 0, 4000); p(1320, 660, 0.15, 0.05, 'square', 0.02, 5000); n(0.12, 0.1, 5000); break;
      // 嵐の作りこみ（2026-12-07）: 探照灯の警報・漂流物や岩がくだける・遠い雷鳴・海の竜巻
      case 'siren':        // 帝国の警報: 上がって下がる 2 つの音を、くり返す
        p(620, 940, 0.32, 0.08, 'square', 0, 2600); p(940, 620, 0.32, 0.08, 'square', 0.34, 2600); p(620, 940, 0.32, 0.06, 'square', 0.68, 2600); break;
      case 'crash':        // 木切れ・岩がくだける: にぶい破裂と、ばらばらの音
        n(0.25, 0.26, 1800, 0, 'lowpass', 400); p(180, 60, 0.18, 0.2, 'triangle'); n(0.08, 0.14, 3000, 0.02, 'bandpass', 1200); break;
      case 'rumble':       // 遠い雷鳴: 低く、長く、ごろごろ
        n(2.0, 0.2, 500, 0, 'lowpass', 60); p(55, 30, 1.6, 0.14, 'triangle', 0.05); break;
      // 外伝「月が分かたれた夜」（86_twin.js。2026-12-13）
      case 'inori':        // 女神の祈り: 送りの輪がひらく（鈴の和音が、ふわりと上がる）
        run([74, 78, 81, 86], 0.07, 0.6, 'sine', 0.06); p(hz(50), hz(50), 0.9, 0.03, 'sine'); n(0.25, 0.025, 7200, 0.05); break;
      case 'ishi':         // 神の祈り: 囲い石を打つ（低い「どん」と、拍子木と、鈴ひとつ）
        p(110, 46, 0.32, 0.26, 'triangle'); n(0.07, 0.12, 900, 0, 'lowpass', 200); p(1500, 1300, 0.05, 0.06, 'square', 0.03); p(hz(86), hz(86), 0.8, 0.045, 'sine', 0.06); break;
      case 'kaeru':        // 留めた影が、光になって海へ帰る（高い鈴がふたつ）
        p(hz(93), hz(93), 0.5, 0.045, 'sine'); p(hz(98), hz(98), 0.7, 0.03, 'sine', 0.07); break;
      case 'koku':         // 刻がうつる（鐘）
        p(hz(62), hz(62), 1.8, 0.085, 'sine'); p(hz(62) * 2.76, hz(62) * 2.76, 1.3, 0.03, 'sine'); p(hz(74), hz(74), 1.1, 0.045, 'sine', 0.28); break;
      case 'shoku':        // 月が喰われる（低いうなりが沈む）
        p(72, 36, 1.5, 0.28, 'sawtooth', 0, 600); n(1.3, 0.11, 300, 0, 'lowpass', 90); p(hz(51), hz(50), 1.7, 0.09, 'triangle', 0.1); break;
      case 'musubi':       // 月の緒を結ぶ・月がかえる（鈴の駆け上がり）
        run([74, 78, 81, 85, 86, 90], 0.06, 0.7, 'sine', 0.075); n(0.5, 0.04, 6400, 0.1); break;
      // 起動のロゴ（鳴らす時刻は 60_hud.js の R.splashSound。2026-12-27）。すぐあとに続く題の曲（イ短調）へつながるように、音の高さはイ短調・ハ長調でそろえる
      case 'logo_ryu':      // 玉の輪が描かれ、龍が浮かぶ: 低い持続音と、遠い鐘ふたつ。翼が空気をはらんで、ゆっくり持ち上がる
        [33, 40, 45].forEach((m, i) => voice(fx, t, 2.7, { freq: hz(m), wave: i ? 'triangle' : 'sawtooth', vol: [0.055, 0.06, 0.04][i], attack: 0.6, hold: 0.6, cut: 380, cutTo: 900, detune: (i - 1) * 4 }));
        bellAt(fx, t + 0.05, 69, 2.4, 0.05); bellAt(fx, t + 0.62, 76, 2.2, 0.036);
        voice(fx, t + 0.2, 0.8, { noise: true, filter: 'bandpass', cut: 170, cutTo: 900, q: 0.9, vol: 0.1, attack: 0.24, hold: 0.86 }); break;
      case 'logo_sui':      // 口に熱が集まる: 吸いこむ息と、のぼるうなり
        voice(fx, t, 0.37, { noise: true, filter: 'bandpass', cut: 500, cutTo: 4600, q: 1.1, vol: 0.09, attack: 0.11, hold: 0.94 });
        voice(fx, t, 0.37, { freq: 82, to: 330, wave: 'sawtooth', vol: 0.07, attack: 0.11, hold: 0.94, cut: 500, cutTo: 1900 }); break;
      case 'logo_honoo':      // 翼を打ち下ろして、炎を吐く: 腹にひびく一撃と、ごうごうと続く炎（約 0.9 秒）
        p(88, 30, 0.6, 0.23, 'triangle'); n(0.32, 0.12, 1100, 0, 'bandpass', 190);
        voice(fx, t, 1.25, { noise: true, filter: 'lowpass', cut: 3200, cutTo: 420, vol: 0.13, attack: 0.03, hold: 0.62 });
        p(58, 40, 1.05, 0.075, 'sawtooth', 0, 700);
        for (let i = 0; i < 9; i++) n(0.13, 0.035 + 0.03 * Math.random(), 700 + 900 * Math.random(), 0.06 + i * 0.1, 'bandpass', 500); break;
      case 'logo_koge':      // 字が焦げる: ぱちぱちと、はぜる火の粉
        for (let i = 0; i < 16; i++) n(0.02 + 0.02 * Math.random(), (0.1 - i * 0.004) * (0.4 + 0.6 * Math.random()), 1800 + 4200 * Math.random(), (i + Math.random()) * 0.085, 'bandpass'); break;
      case 'logo_habataki':      // 大きく、ゆったりした羽ばたき
        voice(fx, t, 0.46, { noise: true, filter: 'bandpass', cut: 520, cutTo: 150, q: 0.8, vol: 0.15, attack: 0.12, hold: 0.4 }); p(74, 44, 0.32, 0.1, 'triangle', 0.08); break;
      case 'logo_pinto':      // ピントを合わせる: レンズの小さなモーターが行って戻り、合うと「ピピッ」
        voice(fx, t, 0.36, { freq: 640, to: 900, wave: 'sawtooth', vol: 0.014, attack: 0.04, hold: 0.85, cut: 2800 }); voice(fx, t + 0.38, 0.17, { freq: 860, to: 720, wave: 'sawtooth', vol: 0.012, attack: 0.03, hold: 0.8, cut: 2600 });
        voice(fx, t, 0.55, { noise: true, filter: 'bandpass', cut: 3600, q: 2, vol: 0.016, attack: 0.05, hold: 0.9 });
        [0.57, 0.655].forEach(d => p(1760, 1760, 0.05, 0.075, 'sine', d)); break;
      case 'logo_shutter':      // シャッター: 幕が走る「カシャッ」と、光が満ちる鐘
        n(0.016, 0.24, 2600); p(2300, 1600, 0.022, 0.07, 'square'); p(170, 72, 0.09, 0.2, 'triangle');
        n(0.026, 0.2, 2000, 0.07); p(1800, 1200, 0.02, 0.055, 'square', 0.07); p(120, 62, 0.07, 0.1, 'triangle', 0.07);
        bellAt(fx, t + 0.06, 81, 1.9, 0.042); bellAt(fx, t + 0.1, 88, 1.7, 0.03); n(0.5, 0.02, 7000, 0.05); break;
      case 'logo_ashi': case 'logo_ashi2':      // 走ってくる足音（紅・蒼）: 軽い「とてて」
        p(name === 'logo_ashi' ? 430 : 520, 250, 0.045, 0.045, 'triangle'); n(0.018, 0.026, 2600); break;
      case 'logo_pop1': case 'logo_pop2': case 'logo_pop3': case 'logo_pop4': case 'logo_pop5': case 'logo_pop6': {      // KONOMI の 1 字がぽんっと生える: 出た順に、ド・レ・ミ・ソ・ラ・ド
        const f = hz([72, 74, 76, 79, 81, 84][Number(name.slice(-1)) - 1]);
        p(f * 0.55, f, 0.06, 0.05, 'triangle'); voice(fx, t + 0.012, 0.42, { freq: f, wave: 'sine', vol: 0.085, attack: 0.003, hold: 0.08 }); voice(fx, t + 0.012, 0.2, { freq: f * 4, wave: 'sine', vol: 0.016, attack: 0.002, hold: 0.05 }); break;
      }
      case 'logo_kirari':      // 二人がすれ違う: はじける光
        run([84, 88, 91, 96, 100], 0.032, 0.4, 'triangle', 0.034); n(0.4, 0.02, 7000, 0.02); break;
      case 'logo_pyon': case 'logo_pyon2':      // ぴょん（紅・蒼）
        p(name === 'logo_pyon' ? 330 : 392, name === 'logo_pyon' ? 760 : 900, 0.17, 0.05, 'triangle'); break;
      case 'logo_ton': case 'logo_ton2':      // 着地して、決めポーズ: 小さな「とん」と、明るい和音（紅がドミソ、蒼がミソドをかさねる）
        p(170, 80, 0.09, 0.1, 'triangle'); (name === 'logo_ton' ? [72, 76, 79] : [76, 79, 84, 88]).forEach((m, i) => bellAt(fx, t + 0.01 + i * 0.028, m, 1.6, 0.021)); break;
      case 'logo_ton3':      // 2 回目の、小さな着地
        p(190, 95, 0.07, 0.09, 'triangle'); bellAt(fx, t + 0.01, 91, 0.9, 0.022); break;
      case 'logo_tsugi':      // 題へ: 逆まわしのシンバルのように、だんだん満ちて、題の曲の頭で消える
        [[0, 0.02], [0.3, 0.035], [0.55, 0.06], [0.72, 0.085]].forEach(q => voice(fx, t + q[0], 0.86 - q[0], { noise: true, filter: 'highpass', cut: 4200, cutTo: 1500, vol: q[1], attack: 0.2, hold: 0.97 }));
        voice(fx, t, 0.86, { freq: hz(45), to: hz(57), wave: 'sawtooth', vol: 0.05, attack: 0.25, hold: 0.95, cut: 260, cutTo: 1800 }); break;
      case 'twister':      // 海の竜巻: うなる風と、巻き上がる水の音
        n(1.4, 0.16, 300, 0, 'bandpass', 1400); n(1.2, 0.08, 2400, 0.2, 'bandpass', 800); p(110, 140, 1.2, 0.05, 'sawtooth', 0, 600); break;
    }
  }

  const effects = new Set([
    'shutter', 'guard', 'wave', 'rankup', 'combo10', 'finish',
    'select', 'start', 'jump', 'djump', 'land', 'dash', 'chime', 'tick',
    'slash_red1', 'slash_red2', 'slash_red3', 'slash_blue1', 'slash_blue2', 'slash_blue3',
    'hit', 'hit_heavy', 'special_red', 'special_blue', 'switch', 'cross',
    'hurt', 'enemy_shot', 'enemy_die', 'explosion', 'pickup', 'potion',
    'levelup', 'checkpoint', 'roar', 'fire', 'boss_die', 'deny', 'whoosh', 'gust',
    'moon_new', 'moon_half', 'moon_full', 'mirror', 'crystal', 'seal',
    'bow_red', 'bow_blue', 'bow_full', 'arrow_hit', 'reload', 'lock', 'snipe', 'rail',
    'headshot', 'killcam', 'scope_in', 'scope_out', 'just', 'pierce',
    'taiko', 'drum_kick', 'firework_up', 'firework', 'drain',
    'flap', 'splash', 'thunder', 'spout', 'graze', 'zap', 'siren', 'crash', 'rumble', 'twister',
    'uta_don', 'uta_ka', 'uta_clap', 'uta_curse', 'uta_bind', 'uta_hyoshi', 'uta_yoin', 'uta_han', 'uta_ku', 'uta_fude', 'uta_chiru',
    'inori', 'ishi', 'kaeru', 'koku', 'shoku', 'musubi',
    'logo_ryu', 'logo_sui', 'logo_honoo', 'logo_koge', 'logo_habataki', 'logo_pinto', 'logo_shutter', 'logo_ashi', 'logo_ashi2', 'logo_pop1', 'logo_pop2', 'logo_pop3', 'logo_pop4', 'logo_pop5', 'logo_pop6',
    'logo_kirari', 'logo_pyon', 'logo_pyon2', 'logo_ton', 'logo_ton2', 'logo_ton3', 'logo_tsugi',
    'hoshi_rin1', 'hoshi_rin2', 'hoshi_rin3', 'hoshi_get', 'hoshi_kazasu', 'suna', 'fue', 'kago', 'otori'
  ]);

  // 斬撃とヒットの音は別モジュール（window.REBELL_SLASH）が担当する。無いときは近い音で代用する。
  const slashFallback = {
    slash_blue4: 'slash_blue3', slam_red: 'land', hit_red: 'hit_heavy', hit_red_heavy: 'hit_heavy',
    hit_blue: 'hit', hit_blue_heavy: 'hit_heavy'
  };
  function sfx(name, opt) {
    if (!running() || muted || volume === 0) return;
    const S = window.REBELL_SLASH;
    const viaSlash = !!(S && S.names && S.names.indexOf(name) >= 0 && fx && !fx.retiring);
    if (!viaSlash) name = slashFallback[name] || name;
    if (!viaSlash && !effects.has(name)) return;
    const t = ctx.currentTime;
    if (lastSfx.has(name) && t - lastSfx.get(name) < 0.03) return;
    lastSfx.set(name, t);
    const more = trim(name, t), bus = fx.bus;      // この音だけ、さらに小さくするとき: あいだに音量をひとつはさむ
    if (Math.abs(more) > 0.1) { fx.bus = ctx.createGain(); fx.bus.gain.value = dB(more); fx.bus.connect(bus); }
    try {
      if (viaSlash) S.play(ctx, fx.bus, name, t + 0.003, opt);
      else effect(name, t + 0.003);
    } finally { fx.bus = bus; }
  }

  function setMuted(value) {
    muted = !!value;
    if (ctx && master) ramp(master.gain, muted ? 0 : volume, 0.015);
    if (!muted) wake();
  }

  function setVolume(value) {
    if (!Number.isFinite(value)) return;
    volume = clamp(value, 0, 1);
    if (ctx && master) ramp(master.gain, muted ? 0 : volume, 0.015);
  }

  document.addEventListener('visibilitychange', safe(wake));
  window.addEventListener('pageshow', safe(wake));
  window.REBELL_AUDIO = Object.freeze({
    init: safe(init),
    playBgm: safe(playBgm),
    prepBgm: safe(prepBgm),
    stopBgm: safe(stopBgm),
    sfx: safe(sfx),
    setMix: safe(setMix),
    setHeat: safe(setHeat),
    // いま鳴っている曲の位置（85_uta.js のリズムアクションが、音符の時計に使う）。t = 曲の頭からの秒（耳に届くまでの遅れを引いてある）。
    //   鳴っていないとき（音が止まっている・録音の曲・ジングル）は null → ゲーム側は、コマの数で数える
    bgmClock: () => {
      try {
        if (!running() || !current || current.retiring || !current.score.loop || current.score.file) return null;
        return { name: current.name, bpm: current.score.bpm, t: ctx.currentTime - current.start - (ctx.outputLatency || ctx.baseLatency || 0) };
      } catch (_) { return null; }
    },
    setEngine: safe(setEngine),
    getHeat: () => heat,
    debug: () => ({ heat, voices: voices.size, state: ctx ? ctx.state : 'none', bgm: current ? current.name : null, next: current ? current.next : -1, level: ctx && music && fx ? [music.gain.value, fx.bus.gain.value] : null }),      // 確認用
    setMuted: safe(setMuted),
    isMuted: () => muted,
    setVolume: safe(setVolume),
    // LAN の協力プレイ用: 鳴っている音を MediaStream として取り出す（59_net.js が子のパソコンへ送る）
    tap: safe(() => {
      init(); if (!ctx || !master || !ctx.createMediaStreamDestination) return null;
      if (!tapDest) { tapDest = ctx.createMediaStreamDestination(); master.connect(tapDest); }
      return tapDest.stream;
    })
  });
})();
