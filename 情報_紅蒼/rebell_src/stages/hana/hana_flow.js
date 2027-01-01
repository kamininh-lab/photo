// ===== hana_flow.js =====
// 寄り道「桜島桟橋」（花札・こいこい）の勝負の流れ: 3 局・親・合計・まとめ。画面に依らない（Node でも動く。テストは rebell_src/dev/hana_test.js）。
//   決まり（hana_rules.js）と千鶴の打ち方（hana_ai.js）をつないで、起きたことを「できごと」の並びで返す。画面（hana_game.js）は、それを順に見せるだけ。
//   紅と蒼 = 0、千鶴 = 1。入力が今は受けられないとき（手番でない・二度押し）は、何も変えずに null を返す。
//   できごと:
//     deal { round, dealer, hand, field, deck, foeHand }　配った（千鶴の手札は枚数だけ）
//     turn { p }　手番が来た
//     play { p, card, taken, placed }　手札から出した（taken = 取った札。出した札が先頭。placed = 場に残った）
//     draw { p, card, taken, placed, choice }　山からめくった（choice = 合う札が 2 枚あったときの、その 2 枚）
//     needPick { card, matches }　めくった札に合う札が 2 枚。紅と蒼が選ぶまで待つ（playerPick）
//     yaku { p: 1, yaku }　千鶴に役ができた / koikoi { p }　こいこい
//     askKoi { yaku, foeReach }　紅と蒼に役ができた。上がりか こいこいかを待つ（playerDecide）
//     roundEnd { round, result, pts, last }　局が終わった（result は決まりの st.result。pts = ここまでの合計）
var HanaFlow = (function (R, AI) {
  'use strict';
  function Match(o) {
    o = o || {};
    this.seed = o.seed >>> 0 || 1; this.rand = R.rng(this.seed); this.nRounds = o.rounds || 3; this.foe = o.foe || AI.chizuru;
    this.round = -1; this.dealer = 0; this.pts = [0, 0]; this.results = []; this.yaku = []; this.st = null; this.roundOver = true; this.over = false;
  }
  var M = Match.prototype;
  M.startRound = function () {
    if (!this.roundOver || this.over) return null;
    this.round++; this.roundOver = false;
    var st = this.st = R.newRound(R.deal(this.rand), this.dealer);
    st.match = { pts: this.pts.slice(), round: this.round };      // 千鶴は、合計の差を見て打ち方を変える
    return [{ type: 'deal', round: this.round, dealer: this.dealer, hand: st.hands[0].slice(), field: st.field.slice(), deck: st.deck.length, foeHand: st.hands[1].length },
      { type: 'turn', p: st.turn }];
  };
  // 手番の終わり（役・局の終わり・次の手番）
  M._settle = function (ev, p) {
    var st = this.st, y, what, r;
    if (st.phase === 'decide') {
      y = st.pend.yaku;
      if (p === 0) { ev.push({ type: 'askKoi', yaku: y, foeReach: R.reach(st.cap[1]) }); return ev; }
      what = this.foe.decide(st, 1, y, this.rand);
      ev.push({ type: 'yaku', p: 1, yaku: y });
      R.decide(st, what);
      if (what === 'koikoi') ev.push({ type: 'koikoi', p: 1 });
    }
    if (st.phase === 'over') {
      r = st.result; this.results.push(r); this.pts[0] += r.points[0]; this.pts[1] += r.points[1];
      if (r.winner === 0) r.yaku.forEach(function (q) { this.yaku.push(q.name); }, this);
      this.dealer = R.nextDealer(this.dealer, r); this.roundOver = true; this.over = this.round >= this.nRounds - 1;
      ev.push({ type: 'roundEnd', round: this.round, result: r, pts: this.pts.slice(), last: this.over });
    } else ev.push({ type: 'turn', p: st.turn });
    return ev;
  };
  // 山からめくる
  M._draw = function (ev, p) {
    var st = this.st, r = R.draw(st), pick, r2;
    if (st.phase === 'drawPick') {
      if (p === 0) { ev.push({ type: 'needPick', card: r.card, matches: r.matches.slice() }); return ev; }
      pick = this.foe.pickDraw(st, 1, r.card, r.matches, this.rand); r2 = R.drawPick(st, pick);
      ev.push({ type: 'draw', p: 1, card: r.card, taken: r2.taken, placed: false, choice: r.matches.slice() });
    } else ev.push({ type: 'draw', p: p, card: r.card, taken: r.taken, placed: r.placed, choice: null });
    return this._settle(ev, p);
  };
  M._ready = function (p, phase) { var st = this.st; return !!st && !this.roundOver && st.turn === p && st.phase === phase; };
  // 紅と蒼: 手札から出す（合う場札が 2 枚なら pick が要る）
  M.playerPlay = function (id, pick) {
    if (!this._ready(0, 'play')) return null;
    var st = this.st; if (st.hands[0].indexOf(id) < 0) return null;
    var mt = R.matches(st.field, id); if (mt.length === 2 && mt.indexOf(pick) < 0) return null;
    var r = R.play(st, id, pick);
    return this._draw([{ type: 'play', p: 0, card: id, taken: r.taken, placed: r.placed }], 0);
  };
  // 紅と蒼: めくった札で、どちらを取るか
  M.playerPick = function (pick) {
    if (!this._ready(0, 'drawPick') || this.st.pend.matches.indexOf(pick) < 0) return null;
    var card = this.st.pend.card, choice = this.st.pend.matches.slice(), r = R.drawPick(this.st, pick);
    return this._settle([{ type: 'draw', p: 0, card: card, taken: r.taken, placed: false, choice: choice }], 0);
  };
  // 紅と蒼: 上がり（agari）か こいこい（koikoi）
  M.playerDecide = function (what) {
    if (!this._ready(0, 'decide') || (what !== 'agari' && what !== 'koikoi')) return null;
    R.decide(this.st, what);
    return this._settle(what === 'koikoi' ? [{ type: 'koikoi', p: 0 }] : [], 0);
  };
  // 千鶴の手番（出す → めくる → 役なら決める、までを一度に）
  M.foeTurn = function () {
    if (!this._ready(1, 'play')) return null;
    var st = this.st, mv = this.foe.choose(st, 1, this.rand), r = R.play(st, mv.card, mv.pick);
    return this._draw([{ type: 'play', p: 1, card: mv.card, taken: r.taken, placed: r.placed }], 1);
  };
  // 紅と蒼の側を agent に打たせる（1 手ぶん。確認用の ?auto=1 とテスト）
  M.auto = function (agent) {
    var st = this.st; if (!st || this.roundOver || st.turn !== 0) return null;
    if (st.phase === 'play') { var mv = agent.choose(st, 0, this.rand); return this.playerPlay(mv.card, mv.pick); }
    if (st.phase === 'drawPick') return this.playerPick(agent.pickDraw(st, 0, st.pend.card, st.pend.matches, this.rand));
    if (st.phase === 'decide') return this.playerDecide(agent.decide(st, 0, st.pend.yaku, this.rand));
    return null;
  };
  // 勝負のまとめ（REBELL へ知らせる中身）
  M.summary = function () {
    var mine = this.pts[0], hers = this.pts[1], win = mine > hers;
    var koi = this.results.filter(function (r) { return r.winner === 0 && r.koi; }).length, score = R.score({ mine: mine, koiWins: koi, win: win });
    return { mine: mine, hers: hers, win: win, draw: mine === hers, score: score, yaku: this.yaku.slice(), koikoi: koi, rank: R.rank({ mine: mine, hers: hers, score: score }) };
  };
  return { Match: Match };
})(typeof HanaRules !== 'undefined' ? HanaRules : require('./hana_rules.js'), typeof HanaAI !== 'undefined' ? HanaAI : require('./hana_ai.js'));
if (typeof module !== 'undefined') module.exports = HanaFlow;
