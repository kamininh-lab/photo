// 確認用: 第4章 第3話「与論城跡」（83_seal.js）を、本物の入力（I.sim / I.tap）で遊ぶボット。2026-12-12
//   使い方（ブラウザーのコンソールや確認用のタブで）:
//     var s = document.createElement('script'); s.src = 'rebell_src/dev/seal_bot.js'; document.head.appendChild(s);
//     REBELL.newGame(); REBELL.startStage(19, false, 'yoronjo'); __sealBot(60000);      // クリアまで（返り値に数えたもの、__sealBotLog に記録）
//   ボットは「見えている数字」だけで考える（手筋 ①②③ は 83_seal.js の solveLeft と同じ考え方を、別に書いたもの）。
//   手筋で安全と出たマスが、本当は源泉だったら 'UNSOUND'、手筋で進めなくなったら撮影か 'GUESS' を記録する（どちらも 0 が正しい）。
window.__sealBotLog = [];
window.__sealBot = function (maxFrames, stopLv) {
  var R = window.REBELL, S = R.Seal, I = R.input, G = R.game, used = 0, log = window.__sealBotLog, stat = { opens: 0, guesses: 0, photos: 0, unsound: 0, kills: 0, dodges: 0, stuck: 0, potions: 0, over: 0 }, mem = { lv: -1, seed: -1, mines: {} };
  var KEYS = ['left', 'right', 'up', 'down'];
  var think = window.__sealThink || 0;      // 1 手ごとに考えるコマ数（0 = 最速）
  function Z() { return S.debug.z(); }
  function rel() { KEYS.forEach(function (k) { I.sim(k, false); }); }
  function step(n) { for (var i = 0; i < n; i++) { R.step(1, true); used++; } }
  function hold(ix, iy) { I.sim('left', ix < 0); I.sim('right', ix > 0); I.sim('up', iy < 0); I.sim('down', iy > 0); }
  function deduce(z) {
    var b = z.b, n = b.n, kn = new Int8Array(n), i, k, prog = true, cons, a, c, A, B, u, d, e, unk, Rm, known, safe = [];
    for (i = 0; i < n; i++) { if (b.st[i] === 3 || mem.mines[i]) kn[i] = 2; else if (b.st[i] === 4) kn[i] = 1; }      // 2 = 源泉、1 = 安全と分かった（まだ閉じている）
    while (prog) {
      prog = false; cons = [];
      for (i = 0; i < n; i++) { if (b.st[i] !== 1 || !b.num[i]) continue; u = []; k = b.num[i]; b.nb[i].forEach(function (c2) { if (b.st[c2] === 1) return; if (kn[c2] === 2) k--; else if (kn[c2] !== 1) u.push(c2); }); if (u.length) cons.push({ u: u, k: k }); }
      cons.forEach(function (A2) { if (A2.k === 0) A2.u.forEach(function (c2) { if (!kn[c2]) { kn[c2] = 1; prog = true; } }); else if (A2.k === A2.u.length) A2.u.forEach(function (c2) { if (!kn[c2]) { kn[c2] = 2; prog = true; } }); });
      if (prog) continue;
      for (a = 0; a < cons.length && !prog; a++) for (c = 0; c < cons.length && !prog; c++) { if (a === c) continue; A = cons[a]; B = cons[c]; d = B.u.filter(function (q) { return A.u.indexOf(q) < 0; }); if (d.length === B.u.length || B.k - A.k !== d.length) continue; e = A.u.filter(function (q) { return B.u.indexOf(q) < 0; }); d.forEach(function (q) { if (!kn[q]) { kn[q] = 2; prog = true; } }); e.forEach(function (q) { if (!kn[q]) { kn[q] = 1; prog = true; } }); }
      if (prog) continue;
      unk = []; known = 0; for (i = 0; i < n; i++) { if (b.hole[i] || b.rock[i] || b.st[i] === 1) continue; if (kn[i] === 2) known++; else if (!kn[i]) unk.push(i); }
      Rm = b.total - known; if (!unk.length) break;
      if (Rm === 0) { unk.forEach(function (q) { kn[q] = 1; }); prog = true; continue; }
      if (Rm === unk.length) { unk.forEach(function (q) { kn[q] = 2; }); prog = true; continue; }
      cons.forEach(function (A2) { if (prog) return; if (Rm - A2.k === unk.length - A2.u.length) { unk.forEach(function (q) { if (A2.u.indexOf(q) < 0) { kn[q] = 2; prog = true; } }); } else if (A2.k === Rm) { unk.forEach(function (q) { if (A2.u.indexOf(q) < 0) { kn[q] = 1; prog = true; } }); } });
    }
    for (i = 0; i < n; i++) { if (kn[i] === 2) mem.mines[i] = 1; if (kn[i] === 1 && b.st[i] !== 1) safe.push(i); }
    return safe;
  }
  function bfs(z, goalFn, avoid) {      // 開いたマスを通る道（主人公のマスから。通るマスの並びを返す）
    var b = z.b, s = z.cy * b.w + z.cx, prev = new Int16Array(b.n).fill(-2), q = [s], h = 0, c, k, j, p;
    prev[s] = -1;
    while (h < q.length) { c = q[h++]; if (goalFn(c)) { p = []; while (c !== s) { p.unshift(c); c = prev[c]; } return p; } for (k = 0; k < b.nb[c].length; k++) { j = b.nb[c][k]; if (prev[j] !== -2 || b.st[j] !== 1 || (avoid && avoid(j))) continue; prev[j] = c; q.push(j); } }
    return null;
  }
  function monAtCell(z, c) { return z.mons.some(function (m) { return !m.dead && m.y * z.b.w + m.x === c; }); }
  function walkTo(z, c) {      // となりのマス c へ 1 歩（キーは、歩きだしたら離す = ちょん押し）
    var b = z.b, tx = c % b.w, ty = c / b.w | 0, t = 0;
    hold(tx - z.cx, ty - z.cy);
    while ((z.cx !== tx || z.cy !== ty) && t < 30 && z.state === 'play') { step(1); t++; }
    rel(); t = 0; while (z.mv && t < 30) { step(1); t++; } step(1);
    return z.cx === tx && z.cy === ty;
  }
  function faceTo(z, c) { var b = z.b, ix = c % b.w - z.cx, iy = (c / b.w | 0) - z.cy, t = 0; hold(ix, iy); while ((z.dx !== ix || z.dy !== iy) && t < 12) { step(1); t++; } rel(); step(1); return z.dx === ix && z.dy === iy && !z.mv && z.cx + ix === c % b.w && z.cy + iy === (c / b.w | 0); }
  function adj(b, a, c) { return Math.max(Math.abs(a % b.w - c % b.w), Math.abs((a / b.w | 0) - (c / b.w | 0))) <= 1; }
  function danger(z) { return z.mons.some(function (m) { return !m.dead && m.st !== 'spawn' && Math.max(Math.abs(m.x - z.cx), Math.abs(m.y - z.cy)) <= 1; }); }
  rel();
  while (used < maxFrames) {
    var z = Z(); if (!z) { log.push('noZ'); break; }
    if (G.state === 'clear') { log.push('CLEAR t=' + z.t); break; }
    if (G.state === 'gameover') { stat.over++; log.push('GAMEOVER lv' + z.lv); break; }
    if (G.state === 'talk') { I.tap('ok'); step(12); continue; }
    if (z.state !== 'play') { step(1); continue; }
    if (stopLv !== undefined && z.lv >= stopLv) { log.push('reached lv ' + z.lv); break; }
    var b = z.b, me = z.cy * b.w + z.cx, p = G.pl, ch = p.chars[p.who];
    if (mem.lv !== z.lv || mem.seed !== b.seed) { mem = { lv: z.lv, seed: b.seed, mines: {} }; log.push('lv' + z.lv + ' ' + b.w + 'x' + b.h + ' mines ' + b.total + ' safe ' + b.safe + ' open0 ' + (b.safe - z.safeLeft) + ' solvable=' + (b.left === 0) + ' tries=' + b.tries + ' t=' + z.t); }
    if (ch.hp < ch.max * 0.4 && p.potions > 0) { I.tap('potion'); step(2); stat.potions++; }
    if (z.boss && z.boss.act === 'claw' && z.boss.cells.indexOf(me) >= 0) {      // 主の爪の予告: 列から出る
      var pth = bfs(z, function (c) { return z.boss.cells.indexOf(c) < 0; }, function (c) { return monAtCell(z, c); });
      if (pth && pth.length) { walkTo(z, pth[0]); stat.dodges++; continue; }
    }
    var near = z.mons.filter(function (m) { return !m.dead && m.st !== 'spawn' && Math.max(Math.abs(m.x - z.cx), Math.abs(m.y - z.cy)) <= 1 && !(m.x === z.cx && m.y === z.cy); })[0];
    if (near && !z.mv) { if (faceTo(z, near.y * b.w + near.x)) { var k0 = z.kills; I.tap('attack'); step(8); if (z.kills > k0) stat.kills++; } continue; }      // となりの魔物を斬る
    if (z.boss && z.boss.act === 'claw') { step(2); continue; }      // 爪が終わるまで、列の外で待つ
    if (think) { var w0; for (w0 = 0; w0 < think && z.state === 'play' && !danger(z) && !(z.boss && z.boss.act === 'claw' && z.boss.cells.indexOf(z.cy * b.w + z.cx) >= 0); w0++) step(1); if (w0 < think) continue; }      // 人の速さに近づける（考える時間）
    var safe = deduce(z), tg = -1, path = null, best = 1e9;
    safe.forEach(function (c) { var pp = bfs(z, function (q) { return adj(b, q, c); }, function (q) { return monAtCell(z, q); }); if (pp && pp.length < best) { best = pp.length; tg = c; path = pp; } });
    if (tg < 0) {      // 手筋で分かるマスがない → 撮影か、当てずっぽう（記録する）
      var fr = [], i, pp2;
      for (i = 0; i < b.n; i++) { if (b.hole[i] || b.rock[i] || (b.st[i] !== 0 && b.st[i] !== 2) || mem.mines[i]) continue; pp2 = bfs(z, (function (ii) { return function (q) { return adj(b, q, ii); }; })(i)); if (pp2) fr.push([i, pp2]); }
      if (!fr.length) { stat.stuck++; log.push('STUCK no frontier safeLeft=' + z.safeLeft); step(30); if (stat.stuck > 20) break; continue; }
      fr.sort(function (x, y) { return x[1].length - y[1].length; }); tg = fr[0][0]; path = fr[0][1];
      var ok = true, s2; for (s2 = 0; s2 < path.length && ok; s2++) ok = walkTo(z, path[s2]) && !danger(z);
      if (!ok || z.state !== 'play') continue;
      if (!faceTo(z, tg)) continue;
      if (z.photo > 0) { I.tap('shot'); step(20); stat.photos++; log.push('photo lv' + z.lv + ' at ' + tg + ' mine=' + b.mine[tg]); if (b.st[tg] === 3) mem.mines[tg] = 1; }
      else { stat.guesses++; log.push('GUESS lv' + z.lv + ' at ' + tg + ' mine=' + b.mine[tg]); I.tap('attack'); step(8); }
      continue;
    }
    if (b.mine[tg]) { stat.unsound++; log.push('UNSOUND lv' + z.lv + ' at ' + tg); mem.mines[tg] = 1; continue; }
    var ok2 = true, s3; for (s3 = 0; s3 < path.length && ok2; s3++) { if (z.boss && z.boss.act === 'claw') { ok2 = false; break; } ok2 = walkTo(z, path[s3]) && !danger(z); }
    if (!ok2 || z.state !== 'play') continue;
    if (!faceTo(z, tg)) continue;
    var sl = z.safeLeft; I.tap('attack'); step(8); if (z.safeLeft < sl || z.state !== 'play') stat.opens++;
  }
  rel();
  return { used: used, stat: stat, G: G.state, st: Z() && S.state() };
};
