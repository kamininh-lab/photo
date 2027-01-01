// ===== hana_rules.js =====
// 寄り道「桜島桟橋」（花札・こいこい）の決まり。画面に依らない（Node でも動く。テストは rebell_src/dev/hana_test.js）。
//   2026-12-22 の要望:「垂水のレースのステージが終わると…分岐で、おまけコースを追加…花札で遊べるステージ…主にスコアを目指すステージ」
//   ユーザーの答え: こいこいで千鶴と 3 局・合計の文がスコア。
//   決まりの細部（配り直し・親・倍づけ・役の文・スコアの式・評価のしきい値）は私の解釈。広く遊ばれている形にそろえた。
//   札の番号 id = (月 - 1) * 4 + k。t = 種類（hikari 光 / tane タネ / tan タン / kasu カス）。tag = 役に使う印。
var HanaRules = (function () {
  'use strict';
  var MONTH = ['松', '梅', '桜', '藤', '菖蒲', '牡丹', '萩', '芒', '菊', '紅葉', '柳', '桐'];
  // 名前のある札（ここに無い札はカス）
  var SPECIAL = {
    0: ['hikari', 'crane', '松に鶴'], 1: ['tan', 'aka', '松に赤短'],
    4: ['tane', '', '梅に鶯'], 5: ['tan', 'aka', '梅に赤短'],
    8: ['hikari', 'curtain', '桜に幕'], 9: ['tan', 'aka', '桜に赤短'],
    12: ['tane', '', '藤に不如帰'], 13: ['tan', 'plain', '藤に短冊'],
    16: ['tane', '', '菖蒲に八橋'], 17: ['tan', 'plain', '菖蒲に短冊'],
    20: ['tane', 'butterfly', '牡丹に蝶'], 21: ['tan', 'ao', '牡丹に青短'],
    24: ['tane', 'boar', '萩に猪'], 25: ['tan', 'plain', '萩に短冊'],
    28: ['hikari', 'moon', '芒に月'], 29: ['tane', '', '芒に雁'],
    32: ['tane', 'cup', '菊に盃'], 33: ['tan', 'ao', '菊に青短'],
    36: ['tane', 'deer', '紅葉に鹿'], 37: ['tan', 'ao', '紅葉に青短'],
    40: ['hikari', 'rain', '柳に小野道風'], 41: ['tane', '', '柳に燕'], 42: ['tan', 'plain', '柳に短冊'],
    44: ['hikari', 'phoenix', '桐に鳳凰']
  };
  var CARDS = [];
  for (var i = 0; i < 48; i++) {
    var sp = SPECIAL[i], m = Math.floor(i / 4) + 1;
    CARDS.push(sp ? { id: i, m: m, t: sp[0], tag: sp[1], name: sp[2] } : { id: i, m: m, t: 'kasu', tag: '', name: MONTH[m - 1] + 'のカス' });
  }
  var CUP = 32, RAIN = 40;
  var LIGHTS = [0, 8, 28, 44, 40];      // 柳（40）は最後

  // ---------------------------------------------------------------- 乱数と配り
  function rng(seed) {      // mulberry32
    var a = (seed >>> 0) || 1;
    return function () { a = (a + 0x6D2B79F5) >>> 0; var t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
  }
  function months(ids) { var n = {}; ids.forEach(function (c) { var q = CARDS[c].m; n[q] = (n[q] || 0) + 1; }); return n; }
  function badHand(h) {      // 手四（同じ月 4 枚）・くっつき（同じ月 2 枚が 4 組）
    var n = months(h), ks = Object.keys(n), four = false, pairs = 0;
    ks.forEach(function (k) { if (n[k] === 4) four = true; if (n[k] === 2) pairs++; });
    return four || (ks.length === 4 && pairs === 4);
  }
  function badField(f) { var n = months(f); return Object.keys(n).some(function (k) { return n[k] === 4; }); }
  function byId(a, b) { return a - b; }
  // 配る: 手札 8 枚ずつ・場 8 枚・山 24 枚。場に同じ月 4 枚・手四・くっつきは配り直す（特別な上がりにはしない）
  function deal(rand) {
    var redeals = 0, d, k, j, x;
    for (;;) {
      d = []; for (k = 0; k < 48; k++) d.push(k);
      for (k = 47; k > 0; k--) { j = Math.floor(rand() * (k + 1)); x = d[k]; d[k] = d[j]; d[j] = x; }
      var h0 = d.slice(0, 8).sort(byId), h1 = d.slice(8, 16).sort(byId), f = d.slice(16, 24), deck = d.slice(24);
      if (!badField(f) && !badHand(h0) && !badHand(h1)) return { hands: [h0, h1], field: f, deck: deck, redeals: redeals };
      redeals++;
    }
  }
  // 1 局の始まり。dealer = 親（先手）。山は、うしろからめくる
  function newRound(dealt, dealer) {
    return { hands: [dealt.hands[0].slice(), dealt.hands[1].slice()], field: dealt.field.slice(), deck: dealt.deck.slice(), cap: [[], []],
      turn: dealer ? 1 : 0, dealer: dealer ? 1 : 0, koi: [0, 0], last: [0, 0], phase: 'play', pend: null, result: null };
  }

  // ---------------------------------------------------------------- 取る
  function matches(field, id) { var q = CARDS[id].m; return field.filter(function (c) { return CARDS[c].m === q; }); }
  function remove(arr, id) { var k = arr.indexOf(id); if (k < 0) throw new Error('札がありません: ' + id); arr.splice(k, 1); }
  // 札 id を場に出したときの取り方（手札からも、山からも同じ）。mt = 合う場札。2 枚のときは pick が要る
  function capture(st, id, mt, pick) {
    var p = st.turn, taken = [];
    if (mt.length === 0) { st.field.push(id); return { taken: taken, placed: true }; }
    if (mt.length === 2) { if (mt.indexOf(pick) < 0) throw new Error('合う札が 2 枚あります。どちらを取るか選んでください'); mt = [pick]; }
    mt.forEach(function (c) { remove(st.field, c); taken.push(c); });
    taken.unshift(id);
    taken.forEach(function (c) { st.cap[p].push(c); });
    return { taken: taken, placed: false };
  }
  // 手札から 1 枚出す
  function play(st, id, pick) {
    if (st.phase !== 'play') throw new Error('いまは札を出せません（' + st.phase + '）');
    var h = st.hands[st.turn]; if (h.indexOf(id) < 0) throw new Error('手札にありません: ' + id);
    var mt = matches(st.field, id);
    if (mt.length === 2 && mt.indexOf(pick) < 0) throw new Error('合う札が 2 枚あります。どちらを取るか選んでください');
    remove(h, id);
    var r = capture(st, id, mt, pick);
    st.phase = 'draw';
    return r;
  }
  // 山から 1 枚めくる。合う札が 2 枚なら、選ぶまで待つ（drawPick）
  function draw(st) {
    if (st.phase !== 'draw') throw new Error('いまは めくれません（' + st.phase + '）');
    var card = st.deck.pop(), mt = matches(st.field, card);
    if (mt.length === 2) { st.pend = { card: card, matches: mt }; st.phase = 'drawPick'; return { card: card, matches: mt, taken: [], placed: false }; }
    var r = capture(st, card, mt);
    settle(st);
    return { card: card, matches: mt, taken: r.taken, placed: r.placed };
  }
  function drawPick(st, pick) {
    if (st.phase !== 'drawPick') throw new Error('いまは選べません（' + st.phase + '）');
    var q = st.pend; if (q.matches.indexOf(pick) < 0) throw new Error('その札は取れません: ' + pick);
    var r = capture(st, q.card, q.matches, pick);
    st.pend = null;
    settle(st);
    return { taken: r.taken };
  }
  // 手番の終わり: 役がふえていたら、上がりか こいこいかを聞く。自分の手札がもう無ければ、聞かずに上がり（こいこいをしても、もう札を出せない）
  function settle(st) {
    var p = st.turn, y = yaku(st.cap[p]);
    if (y.points > st.last[p]) {
      if (st.hands[p].length === 0) { finish(st, p); return; }
      st.pend = { yaku: y }; st.phase = 'decide'; return;
    }
    next(st);
  }
  function next(st) {
    st.pend = null; st.turn = 1 - st.turn;
    if (st.hands[st.turn].length === 0) { st.result = { winner: -1, base: 0, mult: 1, points: [0, 0], yaku: [], koi: false }; st.phase = 'over'; }      // 流れ
    else st.phase = 'play';
  }
  function finish(st, p) {
    var y = yaku(st.cap[p]), mult = (y.points >= 7 ? 2 : 1) * (st.koi[1 - p] > 0 ? 2 : 1), pt = [0, 0];
    pt[p] = y.points * mult;
    st.pend = null; st.result = { winner: p, base: y.points, mult: mult, points: pt, yaku: y.list, koi: st.koi[p] > 0 }; st.phase = 'over';
  }
  function decide(st, what) {
    if (st.phase !== 'decide') throw new Error('いまは決められません（' + st.phase + '）');
    var p = st.turn;
    if (what === 'agari') { finish(st, p); return; }
    if (what !== 'koikoi') throw new Error('agari か koikoi です');
    st.koi[p]++; st.last[p] = yaku(st.cap[p]).points;
    next(st);
  }

  // ---------------------------------------------------------------- 役
  function has(cap, ids) { return ids.every(function (c) { return cap.indexOf(c) >= 0; }); }
  function countType(cap, t) { var n = 0; cap.forEach(function (c) { if (CARDS[c].t === t) n++; }); return n; }
  var FIXED = [      // そろえる札が決まっている役
    ['inoshikacho', '猪鹿蝶', [24, 36, 20], 5], ['akatan', '赤短', [1, 5, 9], 5], ['aotan', '青短', [21, 33, 37], 5],
    ['hanami', '花見で一杯', [8, CUP], 5], ['tsukimi', '月見で一杯', [28, CUP], 5]
  ];
  function yaku(cap) {
    var list = [], pts = 0, k;
    function add(key, name, p) { list.push({ key: key, name: name, pts: p }); pts += p; }
    var nl = countType(cap, 'hikari'), rain = cap.indexOf(RAIN) >= 0;
    if (nl === 5) add('goko', '五光', 10);
    else if (nl === 4 && !rain) add('shiko', '四光', 8);
    else if (nl === 4) add('ameshiko', '雨四光', 7);
    else if (nl === 3 && !rain) add('sanko', '三光', 5);
    for (k = 0; k < FIXED.length; k++) if (has(cap, FIXED[k][2])) add(FIXED[k][0], FIXED[k][1], FIXED[k][3]);
    var nt = countType(cap, 'tane'), nn = countType(cap, 'tan'), nk = countType(cap, 'kasu') + (cap.indexOf(CUP) >= 0 ? 1 : 0);      // 菊に盃は、カスにも数える
    if (nt >= 5) add('tane', 'タネ', nt - 4);
    if (nn >= 5) add('tan', 'タン', nn - 4);
    if (nk >= 10) add('kasu', 'カス', nk - 9);
    return { list: list, points: pts };
  }
  // あと 1 枚でできる役（役のすすみ）。need = その 1 枚の候補（枚数の役は空）
  function reach(cap) {
    var out = [], k, miss;
    var nl = countType(cap, 'hikari'), rain = cap.indexOf(RAIN) >= 0, dry = nl - (rain ? 1 : 0);
    var left = LIGHTS.filter(function (c) { return cap.indexOf(c) < 0; }), leftDry = left.filter(function (c) { return c !== RAIN; });
    if (nl === 4) out.push({ key: 'goko', name: '五光', need: left });
    else if (dry === 3 && !rain) out.push({ key: 'shiko', name: '四光', need: leftDry });
    else if (dry === 2 && rain) out.push({ key: 'ameshiko', name: '雨四光', need: leftDry });      // 柳の光があると、光をもう 1 枚で雨四光（三光には ならない）
    else if (dry === 2) out.push({ key: 'sanko', name: '三光', need: leftDry });
    for (k = 0; k < FIXED.length; k++) {
      miss = FIXED[k][2].filter(function (c) { return cap.indexOf(c) < 0; });
      if (miss.length === 1) out.push({ key: FIXED[k][0], name: FIXED[k][1], need: miss });
    }
    if (countType(cap, 'tane') === 4) out.push({ key: 'tane', name: 'タネ', need: [] });
    if (countType(cap, 'tan') === 4) out.push({ key: 'tan', name: 'タン', need: [] });
    if (countType(cap, 'kasu') + (cap.indexOf(CUP) >= 0 ? 1 : 0) === 9) out.push({ key: 'kasu', name: 'カス', need: [] });
    return out;
  }

  // ---------------------------------------------------------------- 3 局・スコア・評価
  function nextDealer(prev, result) { return result && result.winner >= 0 ? result.winner : prev; }      // 上がった人が次の親。流れなら そのまま
  function score(o) { return (o.mine || 0) * 100 + (o.koiWins || 0) * 300 + (o.win ? 1000 : 0); }
  // 評価のしきい値。C = 負け・引き分けで C になる文、A・S = 勝ったときのスコア。ボット（rebell_src/dev/hana_bot.js）の結果で決める
  //   2026-12-22 のボット（3000 回）: 堅実に打つ人は、勝った回の 11％ が S・33％ が A。勝ち以外の回の 49％ が C
  var RANK = { C: 3, A: 2600, S: 4200 };
  // 「B 以上 ＝ 一度は勝った ＝ 名乗った」と読めるように、勝っていなければ C どまり
  function rank(o) {
    if (!(o.mine > o.hers)) return o.mine >= RANK.C ? 'C' : 'D';
    return o.score >= RANK.S ? 'S' : o.score >= RANK.A ? 'A' : 'B';
  }

  return { CARDS: CARDS, MONTH: MONTH, LIGHTS: LIGHTS, rng: rng, deal: deal, newRound: newRound, matches: matches, play: play, draw: draw, drawPick: drawPick,
    decide: decide, yaku: yaku, reach: reach, nextDealer: nextDealer, score: score, rank: rank, RANK: RANK };
})();
if (typeof module !== 'undefined') module.exports = HanaRules;
