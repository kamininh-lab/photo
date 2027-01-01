// ===== hana_ai.js =====
// 寄り道「桜島桟橋」の打ち方。千鶴（chizuru）と、確認用の 2 人（follower = 光る札に従うだけの人、steady = 堅実な人）。
//   配りと山は細工しない。手ごたえは、千鶴の打ち方（TUNE）だけで合わせる。
//   千鶴は、自分の手札・場・たがいの取り札・それまでの文の合計（st.match）しか見ない（相手の手札と山の並びは見ない）。
//   打ち方の中身は私の解釈。数は rebell_src/dev/hana_bot.js の結果で決めた。
var HanaAI = (function (R) {
  'use strict';
  var C = R.CARDS;
  // bold = 強気の度合い（こいこいをしやすい）/ block = 相手の役を止める重み
  // slip = 2 番めの手を出す割合（文の合計が並んでいるとき）/ ahead = 先を行っているとき（余裕を見せて手をゆるめる）/ behind = 追っているとき（本気）
  var TUNE = { bold: 1, block: 0.2, slip: 0.3, ahead: 0.9, behind: 0.15 };

  function base(c) {      // 札そのものの値打ち
    var k = C[c];
    if (k.t === 'hikari') return c === 40 ? 4 : 6;
    if (k.t === 'tane') return c === 32 ? 5 : (k.tag ? 3 : 2);
    if (k.t === 'tan') return k.tag === 'plain' ? 2 : 3;
    return 1;
  }
  // その人にとっての値打ち: 取ると文がふえる・あと 1 枚の役がふえるほど高い
  function worth(cap, cards) {
    var before = R.yaku(cap), after = R.yaku(cap.concat(cards)), v = 0;
    cards.forEach(function (c) { v += base(c); });
    v += (after.points - before.points) * 12;
    v += Math.max(0, R.reach(cap.concat(cards)).length - R.reach(cap).length) * 3;
    return v;
  }
  // 出せる手を全部ならべる
  function moves(st, p) {
    var out = [];
    st.hands[p].forEach(function (c) {
      var mt = R.matches(st.field, c);
      if (mt.length === 2) mt.forEach(function (f) { out.push({ card: c, pick: f, take: [c, f] }); });
      else if (mt.length) out.push({ card: c, pick: undefined, take: [c].concat(mt) });
      else out.push({ card: c, pick: undefined, take: [] });
    });
    return out;
  }
  function seen(st, p) {      // p から見えている札
    var s = {}; [st.hands[p], st.field, st.cap[0], st.cap[1]].forEach(function (a) { a.forEach(function (c) { s[c] = 1; }); }); return s;
  }
  // 捨てる（場に置く）札の損: 相手に取られやすく、取られて痛い札ほど大きい
  function discardCost(st, p, c) {
    var m = C[c].m, s = seen(st, p), unseen = 0, mine = 0, k;
    for (k = (m - 1) * 4; k < m * 4; k++) { if (!s[k]) unseen++; if (k !== c && st.hands[p].indexOf(k) >= 0) mine++; }
    var risk = unseen ? 0.35 + 0.15 * unseen : 0.05;      // 同じ月が、相手の手か山に残っている
    if (mine) risk *= 0.5;                                  // 自分がもう 1 枚持っていれば、あとで自分で取れる
    return risk * (worth(st.cap[1 - p], [c]) * TUNE.block + base(c) * 0.6);
  }
  function rate(st, p, mv) {
    if (mv.take.length) return worth(st.cap[p], mv.take) + TUNE.block * worth(st.cap[1 - p], mv.take) * 0.6;
    return -discardCost(st, p, mv.card);
  }
  function pickBest(list, score, rand, slip) {
    var a = list.map(function (x, i) { return { x: x, v: score(x), i: i }; });
    a.sort(function (q, w) { return w.v - q.v || q.i - w.i; });
    if (a.length > 1 && rand() < slip) return a[1].x;
    return a[0].x;
  }

  // ---------------------------------------------------------------- 千鶴
  var chizuru = {
    choose: function (st, p, rand) {
      var lead = st.match ? st.match.pts[p] - st.match.pts[1 - p] : 0;      // それまでの局の文の差（見えている数）
      var mv = pickBest(moves(st, p), function (m) { return rate(st, p, m); }, rand, lead > 0 ? TUNE.ahead : lead < 0 ? TUNE.behind : TUNE.slip);
      return { card: mv.card, pick: mv.pick };
    },
    pickDraw: function (st, p, card, mt, rand) {
      return pickBest(mt, function (f) { return worth(st.cap[p], [card, f]) + TUNE.block * worth(st.cap[1 - p], [f]) * 0.6; }, rand, 0);
    },
    // 上がりか こいこいか。手札が多く、相手に あと 1 枚の役が無く、文がまだ小さいほど こいこい
    decide: function (st, p, y, rand) {
      var left = st.hands[p].length;
      if (left <= 1 || y.points >= 7) return 'agari';
      var danger = R.reach(st.cap[1 - p]).length + (st.koi[1 - p] > 0 ? 1 : 0);
      var chance = TUNE.bold * (0.35 + 0.65 * Math.min(1, (left - 1) / 4)) * (danger ? 0.7 : 1) * (y.points >= 5 ? 0.9 : 1);
      return rand() < chance ? 'koikoi' : 'agari';
    }
  };

  // ---------------------------------------------------------------- 確認用の打ち手
  // 光る札に従うだけの人: 取れる札があれば、その中から でたらめに 1 枚。無ければ でたらめに捨てる。役ができたら必ず上がり
  var follower = {
    choose: function (st, p, rand) {
      var h = st.hands[p], can = h.filter(function (c) { return R.matches(st.field, c).length > 0; });
      var pool = can.length ? can : h, c = pool[Math.floor(rand() * pool.length)], mt = R.matches(st.field, c);
      return { card: c, pick: mt.length === 2 ? mt[Math.floor(rand() * 2)] : undefined };
    },
    pickDraw: function (st, p, card, mt, rand) { return mt[Math.floor(rand() * mt.length)]; },
    decide: function () { return 'agari'; }
  };
  // 堅実な人: いちばん値打ちのある手を選び、手札が 4 枚以上あって相手に あと 1 枚の役が無ければ こいこい
  var steady = {
    choose: function (st, p, rand) {
      var mv = pickBest(moves(st, p), function (m) { return m.take.length ? worth(st.cap[p], m.take) + 0.5 * worth(st.cap[1 - p], m.take) * 0.6 : -discardCost(st, p, m.card); }, rand, 0);
      return { card: mv.card, pick: mv.pick };
    },
    pickDraw: function (st, p, card, mt, rand) { return pickBest(mt, function (f) { return worth(st.cap[p], [card, f]); }, rand, 0); },
    decide: function (st, p, y) { return st.hands[p].length >= 4 && y.points < 7 && R.reach(st.cap[1 - p]).length === 0 ? 'koikoi' : 'agari'; }
  };

  // ---------------------------------------------------------------- 回す
  function runRound(st, agents, rand) {
    var guard = 0, turns = 0, p, mv;
    while (st.phase !== 'over') {
      if (++guard > 400) throw new Error('局が終わりません');
      p = st.turn;
      if (st.phase === 'play') { mv = agents[p].choose(st, p, rand); R.play(st, mv.card, mv.pick); turns++; }
      else if (st.phase === 'draw') R.draw(st);
      else if (st.phase === 'drawPick') R.drawPick(st, agents[p].pickDraw(st, p, st.pend.card, st.pend.matches, rand));
      else if (st.phase === 'decide') R.decide(st, agents[p].decide(st, p, st.pend.yaku, rand));
    }
    st.result.turns = turns;
    return st.result;
  }
  // 3 局。0 番 = プレイヤー側（最初の親）
  function runMatch(seed, agents) {
    var rand = R.rng(seed), dealer = 0, out = { pts: [0, 0], koiWins: [0, 0], yaku: [0, 0], turns: 0, rounds: [] }, k, st, r;
    for (k = 0; k < 3; k++) {
      st = R.newRound(R.deal(rand), dealer); st.match = { pts: out.pts.slice(), round: k };
      r = runRound(st, agents, rand);
      out.pts[0] += r.points[0]; out.pts[1] += r.points[1]; out.turns += r.turns;
      if (r.winner >= 0) { out.yaku[r.winner] += r.yaku.length; if (r.koi) out.koiWins[r.winner]++; }
      out.rounds.push(r);
      dealer = R.nextDealer(dealer, r);
    }
    return out;
  }

  return { TUNE: TUNE, chizuru: chizuru, follower: follower, steady: steady, moves: moves, runRound: runRound, runMatch: runMatch };
})(typeof HanaRules !== 'undefined' ? HanaRules : require('./hana_rules.js'));
if (typeof module !== 'undefined') module.exports = HanaAI;
