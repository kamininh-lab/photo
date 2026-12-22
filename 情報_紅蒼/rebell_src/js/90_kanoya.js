// 第5章 第4話（鹿屋）: 紅・蒼・ひなた・咲の 4 人で戦う、RPG ふうのコマンドバトル。R.Kanoya（入口の形は 89_tarumi.js の R.Tarumi と同じ。50_game.js の R.shooterOf が S.shooter === 'kanoya' で選ぶ）。
//   2026-12-18 の依頼（親セッション経由）:「第5章 第4話（鹿屋）を作って」。ユーザーの答え（同日、AskUserQuestion）:
//     遊び方 = 4 人のコマンドバトル（RPG ふうに順番に技を選ぶ。ひなたの星砂で弱点、咲のマンタで援護。道中を何戦かして、最後に隊長）
//     芯の行方 = 内之浦へ飛び立つ（帝国の飛行場で隊長に勝つが、芯を積んだ飛空艇は内之浦へ。飛行場は作り話で、実在の基地の歴史にはふれない）
//     計画 = 負けた隊長が語る（「内之浦から、光を紅い月へ打ち上げる」。角崎卿の歌の「君」はまだ残す）
//     名所 = かのやばら園・吾平山上陵・荒平天神・輝北の星空（4 つとも。出典で確かめて、中身を変えずに。注記は 65_talk.js の kanoya の上）
//   ここから下の しくみ・数・技の名前・敵・会話の中身は、私の解釈（ユーザーは見ていない）。
//   ・戦いは 4 つ（BT）: 荒平天神の浜（夕方）→ 輝北の丘（夜）→ かのやばら園（朝）→ 帝国の飛行場（夕方、運び手の隊長）。あいだに会話。負けたら、その戦いのはじめから。
//     やり直すと、体力は 6 割まで戻し、回復薬もその戦いのはじめの数に。同じ戦いで負けるたびに、敵の力と体力を少し下げる。戦いの合間は半分回復（隊長の前は全快）。
//     ボット（dev/kanoya_bot.js）で: 技と JUST を使うと S、JUST なしで A、技を使わず回復薬・防御・交錯だけでも数回のやり直しでクリア（2026-12-18）。
//   ・行動の順番は速さで決まる（画面の上に、これから動く順番の列）。自分の番に「たたかう / 技 / 防御 / 回復薬 /（紅蒼交錯）」を選ぶ。
//   ・星砂（ほしずな。0〜10、4 人で共有）: ふつうの攻撃・防御・JUST・ブレイクでたまり、技で使う。戦いのはじめは 3。
//   ・弱点: 紅（重い斬撃）/ 蒼（速い斬撃）/ 星（星砂）/ 空（マンタ）。弱点を突くと 1.5 倍で、盾のしるしが減る。0 でブレイク（次の番が休み・受けるダメージ 1.6 倍）。
//     はじめは「？」。ひなたの「星砂の目」で、弱点と次の動きが見える（弱点を突いても分かる）。
//   ・JUST: 攻撃が当たる瞬間に、もう一度「決定」= 1.25 倍。敵の攻撃が当たる瞬間に「決定」= 受けるダメージが半分（JUST ガード）。
//   ・隊長: 構えで弱点が入れかわる（2 回動くごと）・体力が半分を切ると「灯の陣」（3 つの灯のうち 1 つが本物。本物をくだくと陣がくずれてブレイク、にせ物は はじけて痛い）・
//     35% を切ると「力をためる」→ 次の番に「運び手の一閃」（全体の大技。防御・ヴェール・JUST ガードで受ける）。
//   ・操作: ↑ ↓（← →）で選ぶ、決定 = J / Z / Space / Enter（パッド A・X）、もどる = K / X / Shift（パッド B・Y）。マウスと指は、項目や敵を直接さわる。
//     アニメーションの間は、もどるのボタンを押しているあいだ早送り。Esc / P でポーズ。
//   会話のキー: kanoya（はじめ）/ kanoya_mid1（輝北の丘の前）/ kanoya_mid2（ばら園の前）/ kanoya_boss（飛行場の前）/ kanoya_end（勝ったあと）。戦いの中のひとことは SAY。
//   絵と HUD は 90_kanoya_draw.js（R.KanoyaDraw）。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var Z = null, rng = Math.random, seedN = null, ckpt = 0, snap = null, uid = 0;
  var JW = 7;      // JUST の受付（当たるコマの 7 コマ前から、当たるコマまで）

  // ================================================================ 仲間
  var PT = ['kurenai', 'aoi', 'hinata', 'saki'];
  var PB = {
    kurenai: { n: '紅', hp: 260, atk: 34, def: 12, spd: 9, col: '#ff4fb0', sh: '紅', hx: 334, hy: 170 },
    aoi: { n: '蒼', hp: 205, atk: 26, def: 9, spd: 14, col: '#37e6ff', sh: '蒼', hx: 366, hy: 192 },
    hinata: { n: 'ひなた', hp: 180, atk: 20, def: 8, spd: 12, col: '#ffd84a', sh: 'ひ', hx: 394, hy: 152 },
    saki: { n: '咲', hp: 190, atk: 23, def: 10, spd: 10, col: '#7ad8ff', sh: '咲', hx: 428, hy: 178 }
  };
  var EL = { kure: { n: '紅', c: '#ff4fb0' }, ao: { n: '蒼', c: '#37e6ff' }, hoshi: { n: '星', c: '#ffe46a' }, sora: { n: '空', c: '#7ad8ff' }, both: { n: '紅蒼', c: '#ffffff' } };
  // 技。tg: foe 敵ひとり / foes 敵ぜんぶ / self 自分 / pals 仲間ぜんぶ / pal 仲間ひとり / down 倒れた仲間。pow = 攻撃力にかける数、hits = 当たる回数、gain = 星砂がたまる、w = 次の番までの長さ（1 がふつう）
  var SK = {
    k_atk: { n: '大鎌', cost: 0, tg: 'foe', el: 'kure', pow: 1.0, hits: 1, gain: 1, anim: 'atk', d: '大鎌で斬る（紅）。星砂が 1 たまる' },
    k_sweep: { n: '大振り', cost: 2, tg: 'foes', el: 'kure', pow: 0.72, hits: 1, anim: 'spin', w: 1.15, d: '敵ぜんぶを、大鎌でなぎはらう（紅）' },
    k_charge: { n: 'ため', cost: 0, tg: 'self', anim: 'gem', w: 0.7, d: '力をためる。次の攻撃が 2 倍になる' },
    k_taunt: { n: '引きつけ', cost: 1, tg: 'self', anim: 'stance', d: 'しばらく、敵の攻撃を紅に集める（紅の受けるダメージは少し減る）' },
    a_atk: { n: '二連斬り', cost: 0, tg: 'foe', el: 'ao', pow: 0.56, hits: 2, gain: 1, anim: 'combo', d: '刀で 2 回斬る（蒼）。星砂が 1 たまる' },
    a_thrust: { n: '三段突き', cost: 2, tg: 'foe', el: 'ao', pow: 0.6, hits: 3, anim: 'thrust', d: 'すばやく 3 回突く（蒼）。ブレイクしやすい' },
    a_mikiri: { n: '見切り', cost: 1, tg: 'self', anim: 'stance', w: 0.8, d: '次に受ける攻撃をかわして、斬り返す' },
    h_atk: { n: 'けり', cost: 0, tg: 'foe', el: 'hoshi', pow: 0.9, hits: 1, gain: 1, anim: 'kick', d: '星砂をまとって、ける（星）。星砂が 1 たまる' },
    h_eye: { n: '星砂の目', cost: 1, tg: 'foes', anim: 'eye', w: 0.8, d: '敵の弱点と、次の動きを見る。敵の守りも下がる' },
    h_heal: { n: '星のいやし', cost: 3, tg: 'pals', anim: 'heal', d: '仲間みんなの体力を回復する' },
    h_dance: { n: '星くずの舞', cost: 3, tg: 'foes', el: 'hoshi', pow: 0.78, hits: 1, anim: 'dance', w: 1.1, d: '星砂の舞で、敵ぜんぶを打つ（星）' },
    s_atk: { n: '体当たり', cost: 0, tg: 'foe', el: 'sora', pow: 0.95, hits: 1, gain: 1, anim: 'manta', d: 'マンタで体当たり（空）。星砂が 1 たまる' },
    s_veil: { n: '水のヴェール', cost: 2, tg: 'pals', anim: 'veil', d: 'しばらく、仲間みんなの受けるダメージが半分' },
    s_dive: { n: '急降下', cost: 2, tg: 'foe', el: 'sora', pow: 1.65, hits: 1, anim: 'dive', w: 1.1, d: '空から、強い一撃（空）' },
    s_lift: { n: 'すくい上げ', cost: 3, tg: 'down', anim: 'lift', d: '倒れた仲間を、マンタで起こす' },
    guard: { n: '防御', cost: 0, tg: 'self', anim: 'guard', w: 0.8, d: '次の番まで、受けるダメージが半分。星砂が 1 たまる' },
    potion: { n: '回復薬', cost: 0, tg: 'pal', anim: 'potion', d: '仲間ひとりの体力を回復（倒れていても起きる）' },
    cross: { n: '紅蒼交錯', cost: 0, tg: 'foes', el: 'both', pow: 1.1, hits: 2, anim: 'cross', w: 1.2, d: '紅と蒼の合わせ技。敵ぜんぶに大きな一撃（紅と蒼、どちらの弱点も突く）' }
  };
  var ATK = { kurenai: 'k_atk', aoi: 'a_atk', hinata: 'h_atk', saki: 's_atk' };
  var MOVES = { kurenai: ['k_sweep', 'k_charge', 'k_taunt'], aoi: ['a_thrust', 'a_mikiri'], hinata: ['h_eye', 'h_heal', 'h_dance'], saki: ['s_veil', 's_dive', 's_lift'] };

  // ================================================================ 敵
  // look = 絵（90_kanoya_draw.js）、col = 兵の色（騎士の絵の色を替える）、ai = [動き, 重み]
  var ET = {
    yari: { n: '帝国兵', sh: '兵', hp: 210, atk: 44, def: 6, spd: 8, weak: 'ao', shield: 2, look: 'soldier', col: '#3a6ab0', ai: [['thrust', 3], ['guard', 1]] },
    tate: { n: '盾兵', sh: '盾', hp: 260, atk: 36, def: 14, spd: 7, weak: 'kure', shield: 3, look: 'shield', col: '#6a7890', ai: [['bash', 3], ['cover', 2]] },
    yumi: { n: '弩兵', sh: '弩', hp: 170, atk: 40, def: 5, spd: 9, weak: 'sora', shield: 2, look: 'bow', col: '#3a8a6a', ai: [['shot', 3], ['aim', 2]] },
    inu: { n: '機兵の猟犬', sh: '犬', hp: 150, atk: 30, def: 5, spd: 17, weak: 'ao', shield: 1, look: 'dog', ai: [['bite', 1]] },
    tomo: { n: '灯の術兵', sh: '術', hp: 190, atk: 36, def: 6, spd: 10, weak: 'hoshi', shield: 2, look: 'mage', col: '#8a4ab8', ai: [['flame', 3], ['mend', 2]] },
    kari: { n: '刈り取りの機兵', sh: '機', hp: 950, atk: 52, def: 11, spd: 9, weak: 'hoshi', shield: 4, look: 'mower', big: true, ai: [['spin', 2], ['crush', 3], ['rev', 2]] },
    hakobi: { n: '運び手の隊長', sh: '隊長', hp: 2000, atk: 50, def: 10, spd: 16, weak: 'ao', shield: 4, look: 'captain', big: true, boss: true, ai: [['h_sweep', 3], ['h_thrust', 3], ['h_bolt', 2]] },
    akari: { n: '灯', sh: '灯', hp: 1, atk: 0, def: 0, spd: 1, weak: null, shield: 0, look: 'lantern', deco: true, ai: [] }
  };
  // 敵の動き。tg: one 仲間ひとり / all 仲間ぜんぶ / self / allies 味方の敵ぜんぶ / ally 味方の敵ひとり。next = 次の番に必ずする動き（予告。いつも見える）
  var EA = {
    thrust: { n: '突き', tg: 'one', pow: 1.0, hits: 1, anim: 'melee' },
    guard: { n: 'かまえる', tg: 'self', anim: 'guard' },
    bash: { n: '盾打ち', tg: 'one', pow: 0.95, hits: 1, anim: 'melee' },
    cover: { n: '守りの陣', tg: 'allies', anim: 'guard' },
    shot: { n: '矢', tg: 'one', pow: 1.0, hits: 1, anim: 'shot' },
    aim: { n: 'ねらいをつける', tg: 'self', next: 'snipe', warn: 'aim', anim: 'aim' },
    snipe: { n: '狙い撃ち', tg: 'one', pow: 1.8, hits: 1, anim: 'shot' },
    bite: { n: 'かみつき', tg: 'one', pow: 0.72, hits: 2, anim: 'melee' },
    flame: { n: '灯の弾', tg: 'all', pow: 0.42, hits: 1, anim: 'cast' },
    mend: { n: '灯のいやし', tg: 'ally', anim: 'mend' },
    spin: { n: '回転刃', tg: 'all', pow: 0.62, hits: 2, anim: 'rush' },
    crush: { n: 'ふみつぶし', tg: 'one', pow: 1.35, hits: 1, anim: 'melee' },
    rev: { n: '刃をうならせる', tg: 'self', next: 'spin2', warn: 'rev', anim: 'aim' },
    spin2: { n: '大回転刃', tg: 'all', pow: 0.95, hits: 2, anim: 'rush' },
    h_sweep: { n: '薙ぎ払い', tg: 'all', pow: 0.78, hits: 1, anim: 'rush' },
    h_thrust: { n: '突き通し', tg: 'one', pow: 1.3, hits: 1, anim: 'melee' },
    h_bolt: { n: '灯の弾', tg: 'one', pow: 0.62, hits: 2, anim: 'cast' },
    h_decoy: { n: '灯の陣', tg: 'self', anim: 'decoy' },
    h_charge: { n: '力をためる', tg: 'self', next: 'h_issen', warn: 'charge', anim: 'aim' },
    h_issen: { n: '運び手の一閃', tg: 'all', pow: 1.55, hits: 1, anim: 'rush' }
  };
  // 敵の立つ所（480x270 の絵の座標。足もと）。大きい敵は BIG
  var SLOT = [[150, 172], [108, 194], [104, 150], [62, 176]], BIG = [118, 184];
  var SLOTB = [[204, 194], [40, 158]];      // 大きい敵がいる戦いの、ほかの敵の立つ所（大きい体に重ならないように）
  function slotOf(keys, n) {
    var E = ET[keys[n]], si = 0, i, hasBig = false;
    for (i = 0; i < keys.length; i++) { if (ET[keys[i]].big) hasBig = true; else if (i < n) si++; }
    return E.big ? BIG : hasBig ? SLOTB[si % SLOTB.length] : SLOT[n % SLOT.length];
  }
  var AKARI = [[182, 140], [196, 196], [58, 142]];

  // ================================================================ 戦い（順番）
  var BT = [
    { key: 'arahira', name: '荒平天神の浜', sub: 'ARAHIRA TENJIN', bg: 'arahira', foes: ['yari', 'inu', 'yari'], after: 'kanoya_mid1' },
    { key: 'kihoku', name: '輝北の丘', sub: 'KIHOKU  -  STARRY HILL', bg: 'kihoku', foes: ['tate', 'yumi', 'tomo', 'yumi'], after: 'kanoya_mid2' },
    { key: 'bara', name: 'かのやばら園', sub: 'KANOYA ROSE GARDEN', bg: 'bara', foes: ['yari', 'kari', 'yari'], after: 'kanoya_boss' },
    { key: 'field', name: '帝国の飛行場', sub: 'IMPERIAL AIRFIELD', bg: 'field', foes: ['hakobi'], after: null, boss: true }
  ];

  // ================================================================ 戦いの中のひとこと
  var SAY = {
    tut1: ['saki', '上の列が、動く順番です。左のはしから！'],
    tut2: ['hinata', '「星砂の目」で、弱いところが見えるよ！'],
    tut3: ['aoi', '当たる瞬間に、もう一度決定。……JUST だよ。'],
    weak: ['hinata', '弱点、命中！　盾のしるしが、へった！'],
    brk: ['kurenai', 'ブレイク！　いまのうちに、たたみかけるよ！'],
    just: ['aoi', 'ふふっ、いいタイミング。'],
    jguard: ['saki', 'うまく、受け流しました！'],
    aim: ['saki', '弩兵が、ねらっています！　守って！'],
    rev: ['hinata', 'あの刃、うなってる……！　みんな、守って！'],
    charge: ['aoi', '隊長が、力をためてる。……みんな、守って。'],
    decoy: ['hinata', '灯が三つ……本物は、一つだけだよ！'],
    ward: ['kurenai', 'うそ、刃が とどかない！　灯のせい？'],
    akariReal: ['kurenai', '本物、くだいた！　陣がくずれたよ！'],
    akariFake: ['hinata', 'はずれ！　……星砂の目で、見て！'],
    stance: ['aoi', '構えが変わった。弱点も、入れかわったみたい。'],
    low: ['saki', '体力が、へっています！　回復を！'],
    down: ['hinata', 'しっかりして！　咲、すくい上げて！'],
    cross: ['kurenai', '交錯、いけるよ！　蒼、合わせて！'],
    noDrop: ['hinata', '星砂が たりないよ！　ふつうの攻撃で、ためて！'],
    eye: ['hinata', 'へへーん、ぜんぶ見えた！'],
    mikiri: ['aoi', '……見えてた。'],
    cover: ['saki', '盾兵が、まわりを守っています！'],
    mend: ['hinata', 'あの灯、仲間を回復してる！　先にたおそう！'],
    win: ['kurenai', 'やったー！　四人の勝ち！'],
    again: ['aoi', 'さっきの動き、もう覚えた。……今度は、いける。']
  };

  // ================================================================ 状態
  function newZ() {
    return {
      t: 0, idleT: 0, st: 'ready', stT: 0, paused: false, bi: 0, bg: 'arahira', scene: '', sceneT: 0, sev: {},
      party: [], foes: [], cur: null, now: 0, anim: null, menu: null, order: [],
      drops: 3, cross: 0, veil: 0, turns: 0, breaks: 0, justN: 0, jgN: 0, kos: 0, kills: 0, hurts: 0,
      msg: null, speech: null, speechCd: 0, said: {}, pops: [], fx: [], banner: null, flash: 0, shake: 0,
      clicks: [], hover: null, hit: [], tapNoOk: false, lastSk: {}, akariSeen: false, winSaid: false
    };
  }
  function lvMul() { var lv = (G.pl && G.pl.lv) || 1; return 1 + Math.min(29, Math.max(0, lv - 1)) * 0.012; }      // 本編の Lv で、少しだけ強くなる（Lv 30 で 1.35 倍）
  function makeParty() {
    var m = lvMul();
    Z.party = PT.map(function (k) {
      var B = PB[k];
      return { id: ++uid, side: 'p', key: k, n: B.n, sh: B.sh, col: B.col, max: Math.round(B.hp * m), hp: Math.round(B.hp * m), atk: B.atk * m, def: B.def, spd: B.spd, t: 0,
        hx: B.hx, hy: B.hy, x: B.hx, y: B.hy, guard: false, taunt: 0, charged: false, mikiri: false, down: false, downT: 0, hurtT: 0, flash: 0, pose: null, poseT: 0 };
    });
  }
  function mkFoe(k, n, b) {
    var E = ET[k], p = b ? slotOf(b.foes, n) : E.big ? BIG : SLOT[n % SLOT.length];
    return { id: ++uid, side: 'e', key: k, n: E.n, sh: E.sh, max: E.hp, hp: E.hp, atk: E.atk, def: E.def, spd: E.spd, weak: E.weak, shield: E.shield, shMax: E.shield, t: 0,
      hx: p[0], hy: p[1], x: p[0] - 120, y: p[1], big: !!E.big, boss: !!E.boss, deco: !!E.deco, look: E.look, col: E.col, slot: n,
      broken: 0, known: false, seen: false, intent: null, itg: null, guard: false, cover: 0, exposed: 0, dead: false, dieT: 0, hurtT: 0, flash: 0, pose: null, poseT: 0,
      actN: 0, ward: false, real: false, decoyDone: false, chargeCd: 0 };
  }
  function alivePals() { return Z.party.filter(function (p) { return !p.down; }); }
  function aliveFoes(withDeco) { return Z.foes.filter(function (e) { return !e.dead && (withDeco || !e.deco); }); }
  function pal(k) { for (var i = 0; i < Z.party.length; i++) if (Z.party[i].key === k) return Z.party[i]; return null; }
  function hasTalk(k) { var L = R.TALKS && R.TALKS[k]; return !!(L && L.length && R.beginTalk); }
  function say(key, force, dur) { var L = SAY[key]; if (!L) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.speech = { who: L[0], text: L[1], t: dur || 130 }; Z.speechCd = (dur || 130) + 40; }
  function once(key, force) { if (Z.said[key]) return; if (!force && (Z.speechCd > 0 || Z.speech)) return; Z.said[key] = 1; say(key, true); }
  function pop(s, x, y, c, big) { Z.pops.push({ s: String(s), x: x, y: y, c: c || '#ffffff', t: 50, T: 50, big: !!big }); }
  function banner(s, sub, c, t) { Z.banner = { s: s, sub: sub || '', c: c || '#ffe04a', t: t || 110, T: t || 110 }; }
  function msg(s, c) { Z.msg = { s: s, c: c || '#ffffff', t: 80 }; }
  function fx(k, x, y, o) { var e = { k: k, x: x, y: y, t: 0, T: 24 }; for (var q in (o || {})) e[q] = o[q]; Z.fx.push(e); return e; }
  function sparks(x, y, c, n) { for (var i = 0; i < n; i++) { var a = rng() * Math.PI * 2, s = 0.8 + rng() * 2.2; fx('spark', x, y, { vx: Math.cos(a) * s, vy: Math.sin(a) * s - 1, c: c, T: 14 + (rng() * 12 | 0) }); } }
  function addDrops(n) { Z.drops = clamp(Z.drops + n, 0, 10); }
  function addCross(n) { var o = Z.cross; Z.cross = clamp(Z.cross + n, 0, 100); if (o < 100 && Z.cross >= 100) { R.snd('crystal'); if (pal('kurenai') && !pal('kurenai').down && pal('aoi') && !pal('aoi').down) once('cross'); } }

  // ================================================================ 順番
  function units() { return Z.party.filter(function (p) { return !p.down; }).concat(Z.foes.filter(function (e) { return !e.dead && !e.deco; })); }
  function order(n) {
    var L = units().map(function (u) { return { u: u, t: u.t }; }), out = [], k, i, b;
    if (!L.length) return out;
    for (k = 0; k < n; k++) {
      b = 0; for (i = 1; i < L.length; i++) { var q = L[i], c = L[b]; if (q.t < c.t - 1e-6 || (Math.abs(q.t - c.t) < 1e-6 && q.u.side === 'p' && c.u.side === 'e')) b = i; }
      out.push(L[b].u); L[b].t += 100 / L[b].u.spd;
    }
    return out;
  }
  function refreshOrder() { Z.order = order(9); }

  // ================================================================ 戦いのはじめと終わり
  function beginBattle(i) {
    var b = BT[i];
    G.state = 'shoot'; G.stateT = 0;
    Z.bi = i; ckpt = i; Z.bg = b.bg; Z.scene = ''; Z.sev = {};
    Z.party.forEach(function (p) { p.guard = false; p.taunt = 0; p.charged = false; p.mikiri = false; p.x = p.hx; p.y = p.hy; p.pose = null; p.hurtT = 0; p.flash = 0; });
    snap = { hp: Z.party.map(function (p) { return { hp: p.hp, down: p.down }; }), cross: Z.cross, pots: G.pl ? G.pl.potions : 0 };
    Z.foes = b.foes.map(function (k, n) { return mkFoe(k, n, b); });
    // 同じ戦いで負けるたびに、敵の力と体力を少しずつ下げる（攻撃は 1 回 8%・最大 32%、体力は 1 回 5%・最大 20%）。何度も負けて先へ進めなくならないように（私の判断）
    var lost = Z.lossBi === i ? Z.loss || 0 : 0;
    if (lost) Z.foes.forEach(function (e) { if (e.deco) return; e.max = e.hp = Math.round(e.hp * Math.max(0.8, 1 - 0.05 * lost)); });
    Z.veil = 0; Z.drops = 3; Z.anim = null; Z.menu = null; Z.cur = null; Z.msg = null; Z.fx = []; Z.pops = [];
    Z.party.forEach(function (p) { p.t = 100 / p.spd * (0.35 + rng() * 0.3); });
    Z.foes.forEach(function (e) { e.t = 100 / e.spd * (0.6 + rng() * 0.4); e.intent = pickIntent(e); e.itg = previewTarget(e); });
    Z.st = 'intro'; Z.stT = 0;
    if (lost) say('again', true, 150);
    banner(b.name, b.sub, b.boss ? '#ff9ab0' : '#bff6ff', 100);
    R.bgm(b.boss ? 'boss' : 'kanoya'); R.snd('checkpoint');
    refreshOrder();
  }
  // 戦いの合間: 倒れた子は半分で起きる・ほかは半分回復。隊長の前（会話で一息つく）は全快（私の判断）
  function healBetween(full) {
    Z.party.forEach(function (p) { if (full) { p.down = false; p.hp = p.max; } else if (p.down) { p.down = false; p.hp = Math.round(p.max * 0.5); } else p.hp = Math.min(p.max, p.hp + Math.round(p.max * 0.5)); });
  }
  function clear() { R.bgm('clear'); G.state = 'clear'; G.stateT = 0; }
  function afterWin() {
    var b = BT[Z.bi];
    Z.party.forEach(function (p) { p.pose = null; p.poseT = 0; p.guard = false; p.taunt = 0; p.mikiri = false; p.charged = false; });      // 会話の間は、勝利のポーズや技の名残をやめる
    Z.veil = 0; Z.fx = []; Z.pops = []; Z.speech = null;
    if (Z.bi + 1 < BT.length) {
      healBetween(!!BT[Z.bi + 1].boss);
      var nb = BT[Z.bi + 1], go = function () { beginBattle(Z.bi + 1); };
      Z.bg = nb.bg; Z.foes = []; Z.st = 'talk'; Z.scene = b.after || ''; Z.sceneT = 0; Z.sev = {};
      if (b.after && hasTalk(b.after)) { R.bgm('kanoya_f'); R.beginTalk(b.after, { mid: true, onEnd: go }); } else go();
    } else {
      Z.st = 'done'; Z.scene = 'kanoya_end'; Z.sceneT = 0; Z.sev = {};
      if (hasTalk('kanoya_end')) { R.bgm('kanoya_f'); R.beginTalk('kanoya_end', { mid: true, onEnd: clear }); } else clear();
    }
  }
  function checkEnd() {
    if (!aliveFoes().length) {
      Z.st = 'win'; Z.stT = 0; Z.anim = null; Z.menu = null; Z.cur = null;
      banner(BT[Z.bi].boss ? '隊長に勝った！' : '勝利！', 'VICTORY', '#ffe04a', 110); R.snd('finish'); Z.flash = 0.5;
      Z.party.forEach(function (p) { if (!p.down) { p.pose = 'win'; p.poseT = 0; } });
      if (!BT[Z.bi].boss) say('win', true, 100);
      return true;
    }
    if (!alivePals().length) { Z.st = 'over'; Z.stT = 0; Z.anim = null; Z.menu = null; R.snd('deny'); return true; }
    return false;
  }

  // ================================================================ 敵の考え
  function pickIntent(e) {
    if (e.deco) return null;
    if (e.key === 'hakobi') {
      if (!e.decoyDone && e.hp < e.max * 0.5) return 'h_decoy';
      if (e.hp < e.max * 0.35 && e.chargeCd <= 0) return 'h_charge';
    }
    if (e.key === 'tomo') { var hurt = aliveFoes().filter(function (f) { return f !== e && f.hp < f.max * 0.6; }); if (!hurt.length) return 'flame'; }
    if (e.key === 'tate' && aliveFoes().length <= 1) return 'bash';
    var A = ET[e.key].ai, sum = 0, i, r; for (i = 0; i < A.length; i++) sum += A[i][1];
    r = rng() * sum; for (i = 0; i < A.length; i++) { r -= A[i][1]; if (r < 0) return A[i][0]; }
    return A[0][0];
  }
  function previewTarget(e) {
    var a = e.intent && EA[e.intent]; if (!a || a.tg !== 'one') return null;
    var L = alivePals(); if (!L.length) return null;
    var kt = pal('kurenai'); if (kt && !kt.down && kt.taunt > 0) return kt;
    var w = L.map(function (p) { return 1 + (1 - p.hp / p.max) * 0.8; }), s = 0, i; w.forEach(function (v) { s += v; });
    var r = rng() * s; for (i = 0; i < L.length; i++) { r -= w[i]; if (r < 0) return L[i]; }
    return L[0];
  }

  // ================================================================ 番の始まり
  function nextTurn() {
    if (checkEnd()) return;
    var u = order(1)[0]; if (!u) return;
    Z.cur = u; Z.now = u.t;
    if (u.side === 'p') {
      u.guard = false; if (u.taunt > 0) u.taunt--; if (u.key === 'saki' && Z.veil > 0) Z.veil--;
      Z.st = 'menu'; Z.stT = 0;
      Z.menu = { lv: 'top', sel: 0, items: topItems(u), tl: [], tsel: 0, sk: null };
      if (Z.lastSk[u.key] !== undefined) Z.menu.sel = Math.min(Z.lastSk[u.key], Z.menu.items.length - 1);
      if (Z.bi === 0) { if (!Z.said.tut1) once('tut1', true); else if (u.key === 'hinata') once('tut2'); else if (Z.turns >= 2) once('tut3'); }
      if (u.hp < u.max * 0.3 && !u.down) once('low');
      refreshOrder();
      return;
    }
    u.guard = false; if (u.cover > 0) u.cover--; if (u.exposed > 0) u.exposed--; if (u.chargeCd > 0) u.chargeCd--;
    if (u.broken) {      // ブレイク中: この番は休み。盾のしるしが元にもどる
      u.broken = 0; u.shield = u.shMax; msg(u.n + 'は、うごけない！', '#ffe98a'); u.t += 100 / u.spd;
      Z.st = 'act'; Z.stT = 0; Z.anim = { kind: 'skip', u: u, t: 0, T: 34 };
      refreshOrder();
      return;
    }
    startEnemyAct(u);
  }
  function topItems(u) {
    var L = [{ k: 'atk', n: 'たたかう', sk: ATK[u.key], d: SK[ATK[u.key]].d }, { k: 'skill', n: '技', d: '星砂を使う技' }, { k: 'guard', n: '防御', sk: 'guard', d: SK.guard.d },
      { k: 'item', n: '回復薬 ×' + ((G.pl && G.pl.potions) || 0), sk: 'potion', d: SK.potion.d, dis: !(G.pl && G.pl.potions > 0) }];
    if (crossReady(u)) L.push({ k: 'cross', n: '紅蒼交錯', sk: 'cross', d: SK.cross.d, hot: true });
    return L;
  }
  function crossReady(u) { var k = pal('kurenai'), a = pal('aoi'); return Z.cross >= 100 && (u.key === 'kurenai' || u.key === 'aoi') && k && a && !k.down && !a.down; }
  function skillItems(u) {
    return MOVES[u.key].map(function (k) { var S = SK[k]; return { k: k, n: S.n, sk: k, cost: S.cost, d: S.d, dis: Z.drops < S.cost || (S.tg === 'down' && !Z.party.some(function (p) { return p.down; })) }; });
  }

  // ================================================================ メニュー
  function okHit() { return I.hit.attack || I.hit.jump || (I.hit.ok && !Z.tapNoOk); }
  function backHit() { return I.hit.special || I.hit.dash || I.hit.shot; }
  function hitTest(p) { for (var i = Z.hit.length - 1; i >= 0; i--) { var h = Z.hit[i]; if (p.x >= h.x && p.x <= h.x + h.w && p.y >= h.y && p.y <= h.y + h.h) return h; } return null; }
  // パッドの十字の上下は、ふだん回復薬・クリスタル（00_core.js の readPad）。この戦いではメニューの上下にも使う
  function upHit() { return I.hit.up || (I.usePad && I.hit.potion); }
  function downHit() { return I.hit.down || (I.usePad && I.hit.crystal); }
  function menuStep() {
    var M = Z.menu, u = Z.cur, c = Z.clicks.shift(), h; Z.clicks.length = 0;
    if (c) { h = hitTest(c); if (h) { if (h.kind === 'item' && M.lv !== 'target') { M.sel = h.i; choose(); return; } if (h.kind === 'tgt' && M.lv === 'target') { M.tsel = h.i; chooseTarget(); return; } if (h.kind === 'back') { back(); return; } } }
    if (Z.hover && Z.hover.moved) { Z.hover.moved = false; h = hitTest(Z.hover); if (h && h.kind === 'item' && M.lv !== 'target' && M.sel !== h.i) M.sel = h.i; if (h && h.kind === 'tgt' && M.lv === 'target' && M.tsel !== h.i) M.tsel = h.i; }
    if (M.lv === 'target') {
      var n = M.tl.length;
      if (upHit() || I.hit.left) { M.tsel = (M.tsel + n - 1) % n; R.snd('select'); }
      else if (downHit() || I.hit.right) { M.tsel = (M.tsel + 1) % n; R.snd('select'); }
      if (okHit()) chooseTarget(); else if (backHit()) back();
      return;
    }
    var L = M.items.length;
    if (upHit()) { M.sel = (M.sel + L - 1) % L; R.snd('select'); }
    else if (downHit()) { M.sel = (M.sel + 1) % L; R.snd('select'); }
    if (okHit()) choose(); else if (backHit() && M.lv === 'skill') back();
  }
  function choose() {
    var M = Z.menu, u = Z.cur, it = M.items[M.sel];
    if (!it) return;
    if (it.dis) { R.snd('deny'); if (it.cost && Z.drops < it.cost) say('noDrop', true, 90); return; }
    R.snd('select');
    if (M.lv === 'top') Z.lastSk[u.key] = M.sel;
    if (it.k === 'skill') { M.lv = 'skill'; M.items = skillItems(u); M.sel = Math.max(0, M.items.findIndex(function (q) { return !q.dis; })); return; }
    beginTarget(it.sk);
  }
  function beginTarget(sk) {
    var M = Z.menu, S = SK[sk], u = Z.cur, L = null;
    if (S.tg === 'foe') L = aliveFoes(true).sort(function (a, b) { return (a.deco ? 1 : 0) - (b.deco ? 1 : 0) || a.slot - b.slot; });
    else if (S.tg === 'pal') L = Z.party.slice();
    else if (S.tg === 'down') L = Z.party.filter(function (p) { return p.down; });
    if (!L) { startPartyAct(u, sk, targetsFor(S.tg, u)); return; }
    if (!L.length) { R.snd('deny'); return; }
    M.prevLv = M.lv; M.lv = 'target'; M.sk = sk; M.tl = L; M.tsel = 0;
    if (S.tg === 'foe') { var last = Z.lastTg && L.indexOf(Z.lastTg); if (last >= 0) M.tsel = last; }
    if (S.tg === 'pal') { var b = 0; L.forEach(function (p, i) { var r = p.down ? -1 : p.hp / p.max, rb = L[b].down ? -1 : L[b].hp / L[b].max; if (r < rb) b = i; }); M.tsel = b; }
  }
  function chooseTarget() {
    var M = Z.menu, t = M.tl[M.tsel]; if (!t) return;
    if (M.sk === 'potion' && !t.down && t.hp >= t.max) { R.snd('deny'); return; }
    R.snd('select'); if (t.side === 'e') Z.lastTg = t;
    startPartyAct(Z.cur, M.sk, [t]);
  }
  function back() { var M = Z.menu; R.snd('select'); if (M.lv === 'target') { M.lv = M.prevLv || 'top'; return; } if (M.lv === 'skill') { M.lv = 'top'; M.items = topItems(Z.cur); M.sel = 1; } }
  function targetsFor(tg, u) { return tg === 'foes' ? aliveFoes(true) : tg === 'pals' ? alivePals() : tg === 'self' ? [u] : []; }

  // ================================================================ 仲間の動き
  function startPartyAct(u, sk, tg) {
    var S = SK[sk], A = { kind: 'p', u: u, sk: sk, S: S, tg: tg, t: 0, hits: [], hi: 0, just: null };
    if (S.cost) Z.drops -= S.cost;
    if (sk === 'potion') G.pl.potions--;
    if (sk === 'cross') Z.cross = 0;
    var dmg = !!S.pow, all = S.tg === 'foes', n = S.hits || 1, h0;
    if (sk === 'cross') { A.hits = [30, 44]; A.T = 72; }
    else if (S.anim === 'dive') { A.hits = [30]; A.T = 54; }
    else if (dmg) { h0 = all ? 22 : 20; for (var i = 0; i < n; i++) A.hits.push(h0 + i * (S.hits > 2 ? 7 : 9)); A.T = A.hits[A.hits.length - 1] + 24; }
    else { A.hits = [18]; A.T = 36; }
    if (dmg) A.just = { at: A.hits[0], done: false, ok: false };
    u.pose = S.anim; u.poseT = 0;
    msg(u.n + 'の ' + S.n + '！', u.col);
    if (sk === 'cross') { var k = pal('kurenai'), a = pal('aoi'); k.pose = 'cross'; k.poseT = 0; a.pose = 'cross'; a.poseT = 0; R.snd('cross'); Z.flash = 0.3; }
    Z.anim = A; Z.st = 'act'; Z.stT = 0; Z.menu = null;
  }
  function dmgCalc(a, d, pow, el, mult) {
    var v = a.atk * pow * (0.92 + rng() * 0.16) - d.def * 0.5, weak = !!(el && d.weak && (el === d.weak || (el === 'both' && (d.weak === 'kure' || d.weak === 'ao'))));
    if (weak) v *= 1.5;
    if (d.broken) v *= 1.6;
    if (d.exposed > 0) v *= 1.2;
    if (d.guard) v *= 0.5;
    if (d.cover > 0) v *= 0.7;
    if (d.side === 'p') { if (Z.veil > 0) v *= 0.5; if (d.key === 'kurenai' && d.taunt > 0) v *= 0.8; }
    v *= mult || 1;
    return { v: Math.max(1, Math.round(v)), weak: weak };
  }
  function shieldDown(d, n, u) {
    if (d.broken || d.shMax <= 0) return;
    d.shield = Math.max(0, d.shield - n);
    if (d.shield <= 0) {
      d.broken = 1; Z.breaks++; addCross(8); addDrops(1); d.flash = 10; Z.shake = 6;
      pop('BREAK!', d.x, d.y - (d.big ? 64 : 44), '#ffe04a', true); R.snd('hit_heavy'); sparks(d.x, d.y - 24, '#ffe04a', 16); once('brk');
    }
  }
  function killFoe(d) { R.Feel.hit(d.big ? 7 : 4); d.dead = true; d.dieT = 0; d.hp = 0; Z.kills++; R.snd(d.big ? 'boss_die' : 'enemy_die'); sparks(d.x, d.y - 20, '#ffffff', 14); }
  function akariBreak(u, d, viaAll) {
    var cap = Z.foes.filter(function (e) { return e.key === 'hakobi' && !e.dead; })[0];
    if (d.real) {
      Z.foes.forEach(function (e) { if (e.deco && !e.dead) { e.dead = true; e.dieT = 0; sparks(e.x, e.y - 14, '#ffe8a0', 10); } });
      if (cap) { cap.ward = false; cap.broken = 1; cap.shield = 0; Z.breaks++; addCross(10); addDrops(1); pop('BREAK!', cap.x, cap.y - 70, '#ffe04a', true); }
      pop('本物！', d.x, d.y - 30, '#ffe04a', true); R.snd('explosion'); Z.shake = 8; Z.flash = 0.4; say('akariReal', true);
    } else {
      d.dead = true; d.dieT = 0; sparks(d.x, d.y - 14, '#ff8a6a', 12); R.snd('explosion');
      pop('はずれ！', d.x, d.y - 30, '#ff9ab0', true);
      if (u && !u.down) hurtPal(u, 40, null);
      if (!viaAll) once('akariFake', true);
    }
  }
  function hitFoe(u, d, pow, el, mult) {
    if (d.dead) return;
    if (d.deco) { akariBreak(u, d, false); return; }
    if (d.ward) { pop('とどかない', d.x, d.y - 60, '#c8c8d8'); sparks(d.x + 10, d.y - 30, '#ffe8a0', 6); R.snd('guard'); once('ward'); return; }
    var r = dmgCalc(u, d, pow, el, mult);
    d.hp -= r.v; d.hurtT = 12; d.flash = 6; Z.shake = Math.max(Z.shake, r.weak ? 4 : 2);
    pop(r.v, d.x + (rng() - 0.5) * 16, d.y - (d.big ? 56 : 40), r.weak ? '#ffe04a' : '#ffffff', r.weak);
    addCross(2);
    if (r.weak) { if (!d.known) { d.known = true; } pop('WEAK', d.x, d.y - (d.big ? 76 : 58), EL[el === 'both' ? d.weak : el].c); shieldDown(d, el === 'both' ? 2 : 1, u); once('weak'); }
    else if (el === 'both') shieldDown(d, 1, u);
    if (d.hp <= 0) killFoe(d);
  }
  function hurtPal(d, v, src) {
    if (R.Kanoya.debug.god) v = 0; else v = R.Ease.dmg(v);
    R.Feel.hit(3); d.hp -= v; d.hurtT = 14; d.flash = 6; Z.hurts++; Z.shake = Math.max(Z.shake, 3);
    pop(v, d.x + (rng() - 0.5) * 12, d.y - 46, '#ff9ab0'); addCross(3);
    if (G.stg) G.stg.hurts = (G.stg.hurts || 0) + 1;
    if (d.hp <= 0) { d.hp = 0; d.down = true; d.downT = 0; d.guard = false; d.taunt = 0; d.charged = false; d.mikiri = false; Z.kos++; R.snd('hurt'); once('down', true); }
    else if (d.hp < d.max * 0.3) once('low');
  }
  function partyFrame(A) {
    var u = A.u, S = A.S, i;
    if (A.hi < A.hits.length && A.t >= A.hits[A.hi]) {
      var hi = A.hi++, mult = (A.just && A.just.ok ? 1.25 : 1) * (u.charged ? 2 : 1);
      if (S.pow) {
        if (A.sk === 'cross') { var k = pal('kurenai'), a = pal('aoi'); u = { atk: (k.atk + a.atk) * 0.9 }; }
        R.snd(A.sk === 'cross' ? 'special_red' : u.key === 'kurenai' ? ['slash_red1', 'slash_red2', 'slash_red3'][hi % 3] : u.key === 'aoi' ? ['slash_blue1', 'slash_blue2', 'slash_blue3'][hi % 3] : u.key === 'hinata' ? 'hoshi_rin' + (1 + hi % 3) : 'whoosh');
        var tg = S.tg === 'foes' ? aliveFoes(true) : A.tg;
        tg.forEach(function (d) { fx(A.sk === 'cross' ? 'cross' : 'slash', d.x, d.y - (d.big ? 34 : 22), { el: S.el, who: A.u.key, T: 16, big: d.big }); hitFoe(A.sk === 'cross' ? u : A.u, d, S.pow, S.el, mult); });
        if (A.sk === 'cross') { Z.flash = 0.6; Z.shake = 10; }
        return;
      }
      effect(A);
    }
  }
  function effect(A) {
    var u = A.u, sk = A.sk, t = A.tg[0];
    if (sk === 'k_charge') { u.charged = true; pop('ため', u.x, u.y - 50, '#ff9ae0'); R.snd('crystal'); sparks(u.x, u.y - 24, '#ff4fb0', 12); }
    else if (sk === 'k_taunt') { u.taunt = 3; pop('引きつけ', u.x, u.y - 50, '#ff9ae0'); R.snd('roar'); Z.foes.forEach(function (e) { if (EA[e.intent] && EA[e.intent].tg === 'one') e.itg = u; }); }
    else if (sk === 'a_mikiri') { u.mikiri = true; pop('見切り', u.x, u.y - 50, '#bff6ff'); R.snd('lock'); }
    else if (sk === 'h_eye') {
      Z.akariSeen = true; Z.foes.forEach(function (e) { if (!e.dead) { e.known = true; e.seen = true; if (!e.deco) e.exposed = 3; } });
      R.snd('hoshi_kazasu'); fx('eye', 394, 132, { T: 44 }); once('eye');
    }
    else if (sk === 'h_heal') { alivePals().forEach(function (p) { var v = Math.round(p.max * 0.3); p.hp = Math.min(p.max, p.hp + v); pop('+' + v, p.x, p.y - 46, '#9dffb0'); sparks(p.x, p.y - 24, '#ffe46a', 8); }); R.snd('potion'); }
    else if (sk === 's_veil') { Z.veil = 3; alivePals().forEach(function (p) { fx('veil', p.x, p.y - 22, { T: 30 }); }); pop('ヴェール', 380, 120, '#bff6ff'); R.snd('splash'); }
    else if (sk === 's_lift' || sk === 'potion') {
      if (!t) return;
      if (t.down) { t.down = false; t.hp = Math.round(t.max * (sk === 's_lift' ? 0.4 : 0.35)); t.t = Z.now + 50 / t.spd; pop('起きた！', t.x, t.y - 50, '#9dffb0'); }
      else { var v = Math.round(t.max * 0.5); t.hp = Math.min(t.max, t.hp + v); pop('+' + v, t.x, t.y - 46, '#9dffb0'); }
      sparks(t.x, t.y - 24, '#9dffb0', 10); R.snd('potion');
    }
    else if (sk === 'guard') { u.guard = true; addDrops(1); pop('防御', u.x, u.y - 50, '#bff6ff'); R.snd('guard'); }
  }

  // ================================================================ 敵の動き
  function startEnemyAct(u) {
    var key = u.intent || pickIntent(u), a = EA[key], tg;
    u.intent = null;
    if (a.tg === 'one') { tg = u.itg && !u.itg.down ? u.itg : null; var kt = pal('kurenai'); if (kt && !kt.down && kt.taunt > 0) tg = kt; if (!tg) { u.intent = key; tg = previewTarget(u); u.intent = null; } tg = tg ? [tg] : []; }
    else if (a.tg === 'all') tg = alivePals();
    else if (a.tg === 'allies') tg = aliveFoes();
    else if (a.tg === 'ally') { tg = aliveFoes().filter(function (f) { return f !== u; }).sort(function (p, q) { return p.hp / p.max - q.hp / q.max; }).slice(0, 1); if (!tg.length) tg = [u]; }
    else tg = [u];
    var A = { kind: 'e', u: u, key: key, a: a, tg: tg, t: 0, hits: [], hi: 0, just: null };
    if (a.pow) { var h0 = a.anim === 'rush' ? 26 : a.anim === 'shot' || a.anim === 'cast' ? 28 : 22; for (var i = 0; i < (a.hits || 1); i++) A.hits.push(h0 + i * 10); A.T = A.hits[A.hits.length - 1] + 22; A.just = { at: A.hits[0], done: false, ok: false }; }
    else { A.hits = [20]; A.T = 40; }
    if (key === 'h_issen') { A.hits = [44]; A.T = 70; A.just.at = 44; Z.flash = 0.2; R.snd('roar'); }
    u.pose = a.anim; u.poseT = 0;
    msg(u.n + 'の ' + a.n + '！', '#ff9ab0');
    if (a.warn) { once(a.warn, true); R.snd('lock'); }
    if (key === 'mend') once('mend');
    if (key === 'cover') once('cover');
    Z.anim = A; Z.st = 'act'; Z.stT = 0; Z.cur = u;
  }
  function enemyFrame(A) {
    var u = A.u, a = A.a;
    if (A.hi < A.hits.length && A.t >= A.hits[A.hi]) {
      A.hi++;
      if (a.pow) {
        var mult = A.just && A.just.ok ? 0.5 : 1;
        R.snd(a.anim === 'shot' ? 'arrow_hit' : a.anim === 'cast' ? 'fire' : 'hit_heavy');
        A.tg.forEach(function (d) {
          if (d.down) return;
          if (d.key === 'aoi' && d.mikiri) {
            d.mikiri = false; pop('見切り！', d.x, d.y - 54, '#bff6ff', true); R.snd('just'); once('mikiri', true);
            if (!u.dead && !u.deco) { fx('slash', u.x, u.y - (u.big ? 34 : 22), { el: 'ao', who: 'aoi', T: 16, big: u.big }); hitFoe(d, u, 0.8, 'ao', 1); }
            return;
          }
          var r = dmgCalc(u, d, a.pow, null, mult);
          fx(a.anim === 'cast' ? 'burn' : 'hit', d.x, d.y - 24, { T: 14 });
          hurtPal(d, r.v, u);
        });
        return;
      }
      eEffect(A);
    }
  }
  function eEffect(A) {
    var u = A.u, key = A.key;
    if (key === 'guard') { u.guard = true; pop('かまえ', u.x, u.y - 50, '#c8c8d8'); R.snd('guard'); }
    else if (key === 'cover') { aliveFoes().forEach(function (f) { f.cover = 2; fx('cover', f.x, f.y - 22, { T: 30 }); }); R.snd('guard'); }
    else if (key === 'mend') { var t = A.tg[0], v = Math.round(t.max * 0.25); t.hp = Math.min(t.max, t.hp + v); pop('+' + v, t.x, t.y - 46, '#9dffb0'); sparks(t.x, t.y - 24, '#ffe8a0', 8); R.snd('potion'); }
    else if (key === 'aim' || key === 'rev' || key === 'h_charge') { pop(key === 'aim' ? 'ねらい' : key === 'rev' ? 'うなる' : 'ため', u.x, u.y - (u.big ? 70 : 50), '#ff9ab0'); fx('aura', u.x, u.y - 24, { T: 30, big: u.big }); if (key === 'h_charge') u.chargeCd = 5; }
    else if (key === 'h_decoy') {
      u.decoyDone = true; u.ward = true; var real = (rng() * 3) | 0;
      AKARI.forEach(function (p, n) { var e = mkFoe('akari', 4 + n); e.hx = p[0]; e.hy = p[1]; e.x = u.x; e.y = u.y - 30; e.real = n === real; Z.foes.push(e); });
      R.snd('whoosh'); once('decoy', true);
    }
  }

  // ================================================================ 1 つの動きの進み
  function justHit() { return I.hit.attack || I.hit.jump || I.hit.ok; }
  function actStep() {
    var A = Z.anim; if (!A) { Z.st = 'next'; Z.stT = 0; return; }
    A.t++;
    if (A.just && !A.just.done) {
      var d = A.t - A.just.at;
      if (justHit()) {
        A.just.done = true;
        if (d >= -JW && d <= 0) {
          A.just.ok = true;
          if (A.kind === 'p') { Z.justN++; addCross(3); pop('JUST!', A.tg[0] ? A.tg[0].x : 120, (A.tg[0] ? A.tg[0].y : 200) - 70, '#ffe04a', true); R.snd('just'); once('just'); }
          else { Z.jgN++; pop('JUST GUARD', 380, 118, '#bff6ff', true); R.snd('guard'); once('jguard'); }
        }
      }
      if (d > 0) A.just.done = true;
    }
    if (A.kind === 'p') partyFrame(A); else if (A.kind === 'e') enemyFrame(A);
    if (A.t >= A.T) endAct();
  }
  function endAct() {
    var A = Z.anim, u = A.u;
    if (A.kind === 'p') {
      if (A.S.pow && A.sk !== 'cross') u.charged = false;
      if (A.S.gain) addDrops(A.S.gain);
      u.t += 100 / u.spd * (A.S.w || 1); Z.turns++;
      if (A.sk === 'cross') { var k = pal('kurenai'), a = pal('aoi'); if (k) k.pose = null; if (a) a.pose = null; }
    } else if (A.kind === 'e') {
      if (!u.dead) {
        u.t += 100 / u.spd;
        u.actN++;
        if (A.a.next) u.intent = A.a.next; else u.intent = pickIntent(u);
        u.itg = previewTarget(u);
        if (u.key === 'hakobi' && !A.a.next && A.key !== 'h_decoy' && u.actN % 2 === 0) {      // 構えが入れかわる
          u.weak = u.weak === 'ao' ? 'kure' : 'ao'; if (!u.seen) u.known = false; msg('隊長の構えが変わった！', '#ffe98a'); once('stance', true); fx('aura', u.x, u.y - 30, { T: 24, big: true });
        }
      }
    }
    if (u) { u.pose = null; }
    Z.anim = null;
    if (!checkEnd()) { Z.st = 'next'; Z.stT = 0; refreshOrder(); }
  }

  // ================================================================ 1 コマ
  function step() {
    Z.t++; Z.stT++;
    if (Z.speech && --Z.speech.t <= 0) Z.speech = null;
    if (Z.speechCd > 0) Z.speechCd--;
    if (Z.msg && --Z.msg.t <= 0) Z.msg = null;
    if (Z.banner && --Z.banner.t <= 0) Z.banner = null;
    if (Z.flash > 0) Z.flash = Math.max(0, Z.flash - 0.03);
    if (Z.shake > 0) Z.shake *= 0.85;
    updFx(); moveUnits();
    switch (Z.st) {
      case 'intro': if (Z.stT > 60) { Z.st = 'next'; Z.stT = 0; } break;
      case 'next': if (Z.stT > 6) nextTurn(); break;
      case 'menu': menuStep(); break;
      case 'act': actStep(); break;
      case 'win': if (Z.stT > 110) afterWin(); break;
      case 'over': if (Z.stT > 100) { Z.st = 'lost'; G.state = 'gameover'; G.stateT = 0; R.bgm('gameover'); } break;
    }
  }
  function updFx() {
    Z.fx.forEach(function (p) { p.t++; if (p.vx !== undefined) { p.x += p.vx; p.y += p.vy; p.vy += 0.12; } });
    Z.fx = Z.fx.filter(function (p) { return p.t < p.T; });
    Z.pops.forEach(function (p) { p.t--; }); Z.pops = Z.pops.filter(function (p) { return p.t > 0; });
    Z.party.concat(Z.foes).forEach(function (u) { if (u.hurtT > 0) u.hurtT--; if (u.flash > 0) u.flash--; u.poseT++; if (u.dead) u.dieT++; if (u.down) u.downT++; });
    Z.foes = Z.foes.filter(function (e) { return !e.dead || e.dieT < 40; });
  }
  // 立ち位置: ふだんは定位置。動いている者は、相手の前へ出て、もどる
  function moveUnits() {
    var A = Z.anim;
    Z.party.concat(Z.foes).forEach(function (u) { var tx = u.hx, ty = u.hy; if (u.side === 'e' && Z.st === 'intro') { u.x += (tx - u.x) * 0.12; u.y = ty; return; } u.tx = tx; u.ty = ty; });
    if (A && (A.kind === 'p' || A.kind === 'e')) {
      var u = A.u, melee = A.kind === 'p' ? !!A.S.pow : (A.a.anim === 'melee' || A.a.anim === 'rush'), go = Math.min(1, A.t / 12), back = A.t > A.T - 14 ? Math.min(1, (A.t - (A.T - 14)) / 12) : 0, k = melee ? go * (1 - back) : 0, p;
      if (melee) {
        if (A.kind === 'p') {
          if (A.S.tg === 'foes') p = [Z.foes.length ? avg(aliveFoes(true), 'hx') + 50 : 160, 176];
          else { var d = A.tg[0]; p = [d.hx + (d.big ? 46 : 28), d.hy + 2]; }
          if (A.sk === 'cross') { var kk = pal('kurenai'), aa = pal('aoi'); kk.tx = lerp(kk.hx, 196, k); kk.ty = lerp(kk.hy, 160, k); aa.tx = lerp(aa.hx, 200, k); aa.ty = lerp(aa.hy, 192, k); }
          else { u.tx = lerp(u.hx, p[0], k); u.ty = lerp(u.hy, p[1], k); }
        } else {
          if (A.a.tg === 'all') p = [300, 178]; else { var t2 = A.tg[0]; p = t2 ? [t2.hx - (u.big ? 50 : 30), t2.hy + 1] : [u.hx, u.hy]; }
          u.tx = lerp(u.hx, p[0], k); u.ty = lerp(u.hy, p[1], k);
        }
      }
    }
    Z.party.concat(Z.foes).forEach(function (u) { if (u.side === 'e' && Z.st === 'intro') return; if (u.tx === undefined) return; u.x += (u.tx - u.x) * 0.45; u.y += (u.ty - u.y) * 0.45; });
  }
  function avg(L, k) { var s = 0; L.forEach(function (q) { s += q[k]; }); return L.length ? s / L.length : 0; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function talkScene() {
    var tk = G.talk, key = tk && tk.key; Z.sceneT++;
    if (!tk || !tk.lines) return;
    for (var i = 0; i <= tk.i && i < tk.lines.length; i++) { var ev = tk.lines[i].ev; if (ev && !Z.sev[ev]) { Z.sev[ev] = Z.sceneT; evSound(ev); } }
    if (key) Z.scene = key;
  }
  function evSound(ev) {
    var S = { patrol: 'siren', bottle: 'hoshi_get', stars: 'hoshi_rin2', scope: 'hoshi_kazasu', mech: 'rumble', kneel: 'land', launch: 'rumble', aira: 'hoshi_rin1', ship: 'whoosh', airship: 'whoosh', scouts: 'lock', bow: 'hoshi_rin3' }[ev];
    if (S) R.snd(S);
  }

  // ================================================================ 指とマウス（項目・敵を直接さわる）
  function live() { return !!Z && G.state === 'shoot' && !!G.S && G.S.shooter === 'kanoya'; }
  function ptrXY(e, scr) { var r = scr.getBoundingClientRect(); return { x: (e.clientX - r.left) / (r.width || 1) * 1920, y: (e.clientY - r.top) / (r.height || 1) * 1080 }; }
  function hookPointer() {
    var scr = document.getElementById('screen'); if (!scr || scr._kanoyaHook) return; scr._kanoyaHook = 1;
    scr.addEventListener('pointerdown', function (e) {
      if (!live() || Z.paused) return;
      var q = ptrXY(e, scr);
      if (Z.st === 'menu') { Z.clicks.push(q); Z.tapNoOk = true; }      // メニューの間は、画面のタップを「決定」にしない（さわった項目で決める）
    });
    scr.addEventListener('pointermove', function (e) { if (!live() || e.pointerType !== 'mouse') return; var q = ptrXY(e, scr); Z.hover = { x: q.x, y: q.y, moved: true }; });
  }
  if (document.readyState === 'loading') window.addEventListener('DOMContentLoaded', hookPointer); else hookPointer();

  // ================================================================ 入口
  function battling() { return Z && (Z.st === 'intro' || Z.st === 'next' || Z.st === 'menu' || Z.st === 'act' || Z.st === 'win'); }
  R.Kanoya = {
    pad: 'kanoya',      // タッチ: 十字で選ぶ・「攻撃」= 決定・「特技」= もどる（template.html の #touch.kanoya。90_main.js の tkd 16）
    ckText: 'ENTER で、この戦いのはじめから',
    spot: function () { return ckpt; },      // いまの再開の地点（58_ease.js）
    on: function () { return !!Z && !!G.S && G.S.shooter === 'kanoya'; },
    paused: function () { return !!(Z && Z.paused); },
    start: function (fromCheckpoint, talkKey) {
      rng = seedN === null ? Math.random : R.rng(seedN);
      var fromCk = !!fromCheckpoint;
      G.card = null; G.toast = null; G.flash = 0; if (G.cam) G.cam.shake = 0;
      if (!fromCk) { ckpt = 0; snap = null; }
      var keep = Z && fromCk ? { cross: Z.cross, turns: Z.turns, breaks: Z.breaks, justN: Z.justN, jgN: Z.jgN, kos: Z.kos, kills: Z.kills, hurts: Z.hurts, said: Z.said, lossBi: ckpt, loss: (Z.lossBi === ckpt ? Z.loss || 0 : 0) + 1 } : null;      // やり直しても、評価の数（動いた回数・ブレイク・倒れた回数など）は続きから
      Z = newZ(); makeParty();
      // やり直し（負けた戦いのはじめから）: 体力は、その戦いのはじめのまま。ただし 6 割より少なければ 6 割まで（倒れていた子も起こす）。何度も負けて先へ進めなくならないように（私の判断）
      if (fromCk && snap) { snap.hp.forEach(function (s, i) { var p = Z.party[i]; p.hp = Math.max(Math.min(p.max, s.down ? 0 : s.hp), Math.round(p.max * 0.6)); p.down = false; }); Z.cross = snap.cross || 0; if (G.pl) G.pl.potions = Math.max(G.pl.potions, snap.pots || 0); }      // 回復薬も、その戦いのはじめの数にもどす
      if (keep) { for (var q in keep) if (q !== 'cross') Z[q] = keep[q]; if (!snap) Z.cross = keep.cross; }
      Z.bi = fromCk ? ckpt : 0; Z.bg = BT[Z.bi].bg;
      G.state = 'shoot'; G.stateT = 0;
      if (R.KanoyaDraw && R.KanoyaDraw.setup) R.KanoyaDraw.setup();
      if (!fromCk && talkKey && hasTalk(talkKey)) { Z.st = 'talk'; Z.scene = talkKey; R.bgm('kanoya_f'); R.beginTalk(talkKey, { mid: true, onEnd: function () { beginBattle(0); } }); }
      else beginBattle(Z.bi);
    },
    stop: function () { Z = null; },
    update: function () {
      if (G.fadeDir) { G.fade = clamp(G.fade + G.fadeDir * 0.04, 0, 1); if (G.fade === 0 || G.fade === 1) G.fadeDir = 0; }
      G.t++;
      if (!Z) return;
      if (I.hit.pause && battling()) { Z.paused = !Z.paused; R.snd('select'); } else if (Z.paused && I.hit.ok && !Z.tapNoOk) { Z.paused = false; R.snd('select'); Z.clicks.length = 0; Z.tapNoOk = false; return; }      // 「つづける」の決定は、メニューへ通さない
      if (Z.paused) { Z.tapNoOk = false; Z.clicks.length = 0; return; }
      var n = Z.st === 'act' && (I.down.dash || I.down.special) ? 2 : 1;      // 動きの間は、もどるのボタン（K・Shift / パッド B・Y / タッチの「もどる」）を押しているあいだ早送り
      for (var i = 0; i < n && Z && G.state === 'shoot'; i++) { step(); if (i === 0) { I.hit.attack = I.hit.jump = I.hit.ok = false; } }
      if (Z && battling()) { G.time++; if (G.stg) G.stg.time++; }
      if (Z) Z.tapNoOk = false;
    },
    idle: function () { if (!Z) return; Z.idleT++; talkScene(); updFx(); },
    draw: function (F, SCALE) { if (Z && R.KanoyaDraw) R.KanoyaDraw.draw(F, SCALE); },
    drawHud: function (g2) { if (Z && R.KanoyaDraw) R.KanoyaDraw.hud(g2); },
    grade: function () {
      var s = G.stg || {}, sec = (s.time || 0) / 60, retry = s.retry || 0, tn = Z ? Z.turns : 999, b = Z ? Z.breaks + Z.justN * 0.25 : 0, ko = Z ? Z.kos : 9;      // 時間は戦っている間だけ（会話は入れない）。人が選ぶ時間も入るので、ゆるめ
      var tp = sec <= 480 ? 3 : sec <= 720 ? 2 : sec <= 960 ? 1 : 0, np = tn <= 115 ? 3 : tn <= 140 ? 2 : tn <= 170 ? 1 : 0, bp = b >= 28 ? 3 : b >= 18 ? 2 : b >= 10 ? 1 : 0, kp = Math.max(0, (ko === 0 ? 3 : ko <= 2 ? 2 : ko <= 4 ? 1 : 0) - retry);
      var total = tp + np + bp + kp, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60);
      return { rows: [['TIME', mm + ':' + ('0' + ss).slice(-2), tp], ['動いた回数', tn + ' 回', np], ['ブレイク・JUST', (Z ? Z.breaks : 0) + ' ・ ' + (Z ? Z.justN : 0), bp], ['倒れた仲間', ko + ' 回' + (retry ? '（やり直し ' + retry + '）' : ''), kp]], total: total, rank: total >= 11 ? 'S' : total >= 8 ? 'A' : total >= 5 ? 'B' : total >= 3 ? 'C' : 'D' };
    },
    // 確認用
    state: function () {
      if (!Z) return null;
      return { t: Z.t, st: Z.st, bi: Z.bi, ckpt: ckpt, scene: Z.scene, cur: Z.cur ? Z.cur.key : null, menu: Z.menu ? { lv: Z.menu.lv, sel: Z.menu.sel, tsel: Z.menu.tsel, items: Z.menu.items.map(function (q) { return q.k; }) } : null,
        party: Z.party.map(function (p) { return p.key + ':' + p.hp + '/' + p.max + (p.down ? '×' : ''); }), foes: Z.foes.filter(function (e) { return !e.dead; }).map(function (e) { return e.key + ':' + e.hp + (e.broken ? 'B' : '') + (e.ward ? 'W' : ''); }),
        drops: Z.drops, cross: Z.cross, veil: Z.veil, turns: Z.turns, breaks: Z.breaks, justN: Z.justN, jgN: Z.jgN, kos: Z.kos, speech: Z.speech ? Z.speech.who + ':' + Z.speech.text : '', paused: Z.paused };
    },
    seed: function (n) { seedN = (n === undefined || n === null) ? null : n; },
    debug: { god: false, hurt: function (n) { if (!Z || !alivePals().length) return; alivePals().forEach(function (d) { hurtPal(d, n); }); checkEnd(); }, win: function () { if (!Z) return; Z.foes.forEach(function (e) { if (!e.dead) killFoe(e); }); Z.anim = null; checkEnd(); }, battle: function (i) { if (!Z) return; ckpt = i; beginBattle(i); } },
    core: { z: function () { return Z; }, SK: SK, ET: ET, EA: EA, BT: BT, PB: PB, EL: EL, SAY: SAY, ATK: ATK, slotOf: slotOf, MOVES: MOVES, JW: JW, order: order, aliveFoes: aliveFoes, alivePals: alivePals, crossReady: crossReady }
  };

  // ステージの登録（STAGES[26]）。第5章のマップの 4 つめのマス（62_map.js の CH[4].stages[3]）
  R.STAGES.push({
    id: 'kanoya', ch: 5, shooter: 'kanoya', title: '第4話　鹿屋　四人の陣', sub: 'STAGE 4  -  KANOYA : FOUR AGAINST THE EMPIRE', bgm: 'kanoya', len: 480,
    talk: 'kanoya', ground: [[0, 480]], plats: [], enemies: [], items: [], checkpoints: [], goal: [9000, R.GY, 10]
  });
})();
