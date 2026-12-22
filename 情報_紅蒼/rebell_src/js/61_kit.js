// 画面の共通部品（2026-12-22 の全体の修正）: 題の帯・ひとこと・操作の板・ポーズ・浮く字。R.UI（60_hud.js）に足す。
//   自分で画面を描くステージ（72〜90）は、前はこれを 1 つずつ別々に書いていて、字のはみ出しや重なりの直し方も ばらばらだった。
//   見た目を変えるときは、ここだけを直す。座標は 1920x1080。
//   R.UI.dev 遊び方に合わせた言い方 ／ tw 幅を測る ／ fit 収まる大きさ ／ wrap 2 行に分ける ／ say ひとことの枠 ／ ribbon 題の帯 ／ keys 操作の板 ／ pause ポーズ ／ pop・popAdd 浮く字
(function () {
  'use strict';
  var R = window.REBELL, I = R.input, U = R.UI, clamp = R.clamp, OL = '#120a30';

  // ---------------------------------------------------------------- 遊び方に合わせた言い方
  //   画面の字には、キーボードのキーの名前（J・Space・Enter・[F] など）を書いておけばよい。指で遊んでいるあいだは そのステージのボタンの名前（「斬る」など）に、
  //   パッドなら パッドのボタンに、ここで言いかえる。60_hud.js の T が、字を描くときに必ず通す（幅を測る tw も同じ）。
  //   TOUCH は、template.html の #touch.◯◯ のボタンの字と同じにすること（ボタンの字を変えたら、ここも直す）
  var BASE = { attack: '攻撃', jump: '跳ぶ', special: '特技', dash: 'ダッシュ', shot: '遠距離', switch: '交代', cross: '交錯', potion: '薬', crystal: '晶' },
    TOUCH = {
      std: {}, stg: { dash: 'ゆっくり' }, top: { jump: '忍び足', shot: '小石', potion: '煙', crystal: '缶' }, moon: {}, gun: { jump: '隠れる', special: '矢雨', dash: 'スコープ' }, rogue: {}, surv: { special: '交錯', attack: '決定' },
      race: { attack: '斬る', dash: 'ターボ', special: '交錯' }, chase: { attack: '斬る', dash: 'ターボ', special: '交錯' }, gull: { jump: '羽ばたく', special: '交錯' },
      seal: { attack: '開ける', special: '札', jump: 'まとめ', shot: '撮影' }, tdef: { attack: '斬る', special: '道具', jump: '波を呼ぶ', shot: 'フラッシュ' }, uta: { attack: '紅', special: '蒼', jump: '願い' }, twin: {},
      sata: { attack: '斬る', special: 'さがす', shot: 'かざす' }, ogawa: { attack: '斬る', special: 'かざす', dash: 'こぐ' }, kanoya: { attack: '決定', special: 'もどる' }, fight: { attack: '弱', special: '強', dash: 'ステップ', shot: '援護' }
    },
    PAD = { attack: 'X', jump: 'A', special: 'Y', dash: 'B', shot: 'LT', switch: 'LB', cross: 'LB＋RB', potion: '十字 ↑', crystal: '十字 ↓' }, CROSSY = { stg: 1, race: 1, chase: 1, gull: 1, surv: 1 },      // CROSSY = 交錯が Y でも出るステージ
    KEYA = { J: 'attack', K: 'special', U: 'shot', L: 'dash', Shift: 'dash', Q: 'switch', E: 'switch', F: 'cross', Space: 'jump' },
    WHOLE = { 'PRESS  ENTER  /  SPACE': ['TOUCH  TO  START', 'PRESS  A'] },
    JPN = /[ぁ-んァ-ヶ一-龠]/, ARROW = /[←→↑↓][ 　]*(?:[でをかと：・／\/＋+←→↑↓」）]|えらぶ|やめる|キー)/, ARW = { '←': '◀', '→': '▶', '↑': '▲', '↓': '▼' }, devC = {}, devK = '', devN = 0;
  function conv(s, kind, touch) {
    function lab(k) { var a = KEYA[k]; return touch ? (TOUCH[kind] || {})[a] || BASE[a] : k === 'E' ? 'RB' : a === 'cross' && CROSSY[kind] ? 'Y' : PAD[a]; }
    function q(k) { return touch ? '「' + lab(k) + '」' : lab(k); }
    s = s.replace(/J・Enter/g, 'J').replace(/（Space ?\/ ?右クリック）/g, '（Space）').replace(/Shift か L を押しているあいだ（ホイールでも）/, 'L を押しているあいだ');
    if (touch) {
      s = s.replace(/Esc ?\/ ?(?:P|Enter) で再開/, '「Ⅱ」か、画面をさわると再開').replace(/Enter ?\/ ?Space ?： ?出発/, '画面をさわって 出発').replace(/Enter ?\/ ?(?:Space|J ?\/ ?K) ?：/, '画面をさわる：')
        .replace(/ENTER ?(?:で、?|[:：]) ?/, '画面をさわると、').replace(/Enter ?で決定（クリックでも）/, '画面をさわって決定').replace(/Enter ?で決定/, '画面をさわって決定').replace(/（クリック ?\/ ?J）/, '（画面をさわる）').replace(/\[(?:[A-Z]|1|2)\] ?/g, '').replace(/Esc(?![a-z])/g, 'Ⅱ');
      if (ARROW.test(s)) s = s.replace(/[←→↑↓]/g, function (a) { return ARW[a]; });
    } else {
      s = s.replace(/Esc ?\/ ?(?:P|Enter) で再開/, 'START で再開').replace(/Enter ?\/ ?(?:Space|J ?\/ ?K)/, 'A').replace(/ENTER|Enter/g, 'A').replace(/（クリック ?\/ ?J）/, '（X）').replace(/\[1\]/g, '[十字↑]').replace(/\[2\]/g, '[十字↓]').replace(/Esc(?![a-z])/g, 'START');
    }
    // 「交代して（Q）」→「交代して」、「矢雨（K）で」→「「矢雨」で」、「撃って（J）」→「撃って（「攻撃」）」
    if (touch) s = s.replace(/(.{0,8}?)（([JKLQEUF]|Space|Shift)）/g, function (m, b, k) { var l = lab(k); return b.slice(-l.length) === l ? b.slice(0, -l.length) + '「' + l + '」' : b.indexOf(l) >= 0 ? b : b + '（「' + l + '」）'; });
    s = s.replace(/(^|[^A-Za-z0-9])(Space|Shift|[JKLQEUF])(?![A-Za-z0-9.])/g, function (m, b, k) { return b + q(k); });
    s = s.replace(/(「[^」]+」|LB＋RB|[A-Z]{1,2}) \/ \1(?![A-Za-z])/g, '$1');      // 同じボタンが 2 つ並んだら 1 つに
    return touch ? s.replace(/「([^」]+)」 \1/g, '「$1」').replace(/」 (?=[でをはがとかのにな：（])/g, '」').replace(/([ぁ-んァ-ヶ一-龠、。！？]) (?=「)/g, '$1') : s;
  }
  function dev(s) {
    var tc = I.touchOn; if (!(tc || I.usePad) || typeof s !== 'string') return s;
    if (WHOLE[s]) return WHOLE[s][tc ? 0 : 1];
    var k = (tc ? 't' : 'p') + kindOf(), v;
    if (devK !== k || devN > 900) { devK = k; devC = {}; devN = 0; }      // 遊び方かステージの種類が変わったら、覚えを捨てる
    v = devC[s]; if (v !== undefined) return v;
    v = JPN.test(s) ? conv(s, k.slice(1), tc) : s; devC[s] = v; devC[v] = v; devN += 2;      // 言いかえたあとの字は、もう一度通しても変わらない
    return v;
  }

  // ---------------------------------------------------------------- 字の幅
  function tw(g, s, px, font) { g.font = px + 'px ' + (font || U.font); return g.measureText(dev(s)).width; }
  // 幅 w に収まる字の大きさ。min より小さくはしない
  function fit(g, s, w, px, min, font) { var v = tw(g, s, px, font); return v <= w ? px : Math.max(min || 20, Math.floor(px * w / v)); }
  // 長い文を 2 行に分ける。文の切れ目（句点・読点・空き・「……」・かぎの後ろ）で、2 行の長さがなるべくそろう所を選ぶ。行の頭に、句読点や小さい字を置かない
  var STRONG = '。！？!?　', WEAK = '、…―」）』', HEAD = '。、！？!?…―ー）」』ぁぃぅぇぉっゃゅょァィゥェォッャュョ々　';
  function wrap(g, s, w, px, font) {
    if (tw(g, s, px, font) <= w) return [s];
    var best = null, i, a, b, wa, wb, q, c;
    for (i = 2; i < s.length - 1; i++) {
      if (HEAD.indexOf(s.charAt(i)) >= 0) continue;
      c = s.charAt(i - 1); a = s.slice(0, i).replace(/　+$/, ''); b = s.slice(i);
      wa = tw(g, a, px, font); wb = tw(g, b, px, font);
      q = Math.abs(wa - wb) + (STRONG.indexOf(c) >= 0 ? 0 : WEAK.indexOf(c) >= 0 ? px * 3 : px * 40) + (Math.max(wa, wb) > w ? 1e5 : 0);
      if (!best || q < best[0]) best = [q, a, b];
    }
    return best ? [best[1], best[2]] : [s];
  }

  // ---------------------------------------------------------------- ひとことの枠（遊んでいるあいだの、短い台詞）
  //   o = { x, y, w, h（1 行のときの枠）, nm 名前, c 色, text（文字列か、行の配列）, px 字, npx 名前の字, min（1 行のまま小さくしてよい下限。初めは 28）,
  //         face: function (g, x, y, w, h) 顔, fw, fh 顔の大きさ, tx 字の左のあき, a 濃さ, down（2 行のとき下へのばす。初めは上へ）, right（右寄せ。顔も右）, fill, lw }
  //   長い文は、少し小さくして 1 行に。それでも入らなければ 2 行に分けて、枠をのばす
  //   指で遊ぶとき、下の方の枠は、左下の十字と右下のボタンの間に収める（BARE = 十字を出さないステージ）。gap = その左右のはし（ボタンは画面の短い辺の 11%。template.html の #touch）
  var BARE = { gun: 1, stg: 1, uta: 1, twin: 1, kanoya: 1 };
  function kindOf() { var sh = R.shooterOf && R.shooterOf(); return sh && sh.on && sh.on() ? (sh.pad === true ? 'top' : sh.pad || 'stg') : 'std'; }
  function gap() { var wr = document.getElementById('wrap'), b = 0.11 * Math.min(window.innerWidth, window.innerHeight) * 1920 / (wr && wr.clientWidth || 960); return [Math.ceil(336 + b), Math.floor(1392 - b)]; }
  function say(g, o) {
    if (I.touchOn && o.y + (o.h || 110) > 800 && !BARE[kindOf()]) { var o2 = {}, k2; for (k2 in o) o2[k2] = o[k2]; var gp = gap(); o2.w = Math.min(o.w, gp[1] - gp[0]); o2.x = clamp(o.x, gp[0], gp[1] - o2.w); o = o2; }
    var px = o.px || 32, rows = (typeof o.text === 'string' ? [o.text] : o.text).map(dev), h = o.h || 110, fw = o.face ? (o.fw || 120) : 0, fh = o.fh || 86, c = o.c || '#ffffff',
      off = o.tx || (fw ? fw + 40 : 28), room = o.w - off - 24, tx = o.right ? o.x + o.w - off : o.x + off, al = o.right ? 'right' : 'left', k, lh, y;
    if (rows.length === 1) {
      k = fit(g, rows[0], room, px, o.min || 28);
      if (tw(g, rows[0], k) <= room) px = k; else rows = wrap(g, rows[0], room, px);
    }
    rows.forEach(function (s) { px = Math.min(px, fit(g, s, room, px, 24)); });
    lh = px + 12; y = o.down ? o.y : o.y - (rows.length - 1) * lh;
    g.save(); g.globalAlpha = o.a === undefined ? 1 : o.a;
    g.fillStyle = o.fill || 'rgba(18,10,48,0.86)'; g.fillRect(o.x, y, o.w, h + (rows.length - 1) * lh);
    g.strokeStyle = c; g.lineWidth = o.lw || 4; g.strokeRect(o.x, y, o.w, h + (rows.length - 1) * lh);
    if (fw) o.face(g, o.right ? o.x + o.w - 16 - fw : o.x + 16, y + Math.round((h - fh) / 2), fw, fh);
    U.T(g, o.nm || '', tx, y + Math.round(h * 0.38), o.npx || 30, c, al, U.MIN || U.font, OL, 5);
    rows.forEach(function (s, n) { U.T(g, s, tx, y + h - 20 + n * lh, px, '#ffffff', al, U.font, OL, 5); });
    g.restore();
  }

  // ---------------------------------------------------------------- 題の帯（面の名前・できごと）。B = { s 題, sub 小さい字, c 色, t のこり, T はじめの長さ }
  function ribbon(g, B, o) {
    o = o || {};
    var y = o.y === undefined ? 330 : o.y, h = o.h || 130, px = o.px || 72, u = 1 - B.t / B.T, a = clamp(Math.min(B.t / 20, u * 8), 0, 1), sl = (1 - Math.min(1, u * 6)) * 300;
    g.save(); g.globalAlpha = a; g.fillStyle = o.fill || 'rgba(10,4,24,0.62)'; g.fillRect(0, y, 1920, h); g.fillStyle = B.c; g.fillRect(0, y, 1920, 4); g.fillRect(0, y + h - 4, 1920, 4);
    px = fit(g, B.s, 1800, px, 36, U.MIN);
    U.T(g, B.s, 960 + sl, B.sub ? y + h - 44 : y + Math.round(h / 2 + px * 0.35), px, B.c, 'center', U.MIN || U.font, OL, 10);
    if (B.sub) U.T(g, B.sub, 960 - sl, y + h - 12, 24, '#ffffff', 'center', U.SERIF || U.font, OL, 4);
    g.restore();
  }

  // ---------------------------------------------------------------- 操作の板。rows = [[すること, キーボード, タッチ, パッド], …]。タッチ・パッドを書かなければ、キーボードと同じ字。null なら、その行を出さない。['-'] は区切りの線
  function keyRows(L) {
    var m = I.touchOn ? 2 : I.usePad ? 3 : 1, out = [];
    L.forEach(function (r) {
      if (r[0] === '-') { if (out.length && out[out.length - 1][0] !== '-') out.push(r); return; }      // 初めと続きの区切り線は出さない
      if (r[m] !== null) out.push([r[0], r[m] === undefined ? r[1] : r[m]]);
    });
    if (out.length && out[out.length - 1][0] === '-') out.pop();
    return out;
  }
  //   o = { x, y, w, rows, title 見出し, note 注意書き（赤）, c ふちの色, px, lh, a 濃さ, up（y を下のはしにする）, t: 指で遊ぶときだけ上書きする値（右下と左下のボタンを よける）。t: 0 なら、指のときは板を出さず、chip だけ}。1 行ずつ、板の幅に収まる大きさにする
  function keys(g, o) {
    if (o.t === 0 && I.touchOn) { chip(g, o.a); return 0; }
    if (o.t && I.touchOn) { var o2 = {}, k2; for (k2 in o) o2[k2] = o[k2]; for (k2 in o.t) o2[k2] = o.t[k2]; o = o2; }
    var px = o.px || 24, lh = o.lh || px + 16, L = keyRows(o.rows), head = o.note || o.title, top = head ? px + 34 : 16, h = top + 16, in0 = 22, y, yy;
    L.forEach(function (r) { h += r[0] === '-' ? 14 : lh; }); y = o.up ? o.y - h : o.y; yy = y + top;
    g.save(); g.globalAlpha = o.a === undefined ? 1 : o.a;
    g.fillStyle = o.fill || 'rgba(18,10,48,0.8)'; g.fillRect(o.x, y, o.w, h); g.strokeStyle = o.c || '#7af3ff'; g.lineWidth = 3; g.strokeRect(o.x, y, o.w, h);
    if (o.note) U.T(g, o.note, o.x + o.w / 2, y + px + 18, fit(g, o.note, o.w - 2 * in0, px + 6, 20), '#ff8a9a', 'center', U.font, OL, 5);
    else if (o.title) U.T(g, o.title, o.x + in0, y + px + 16, px + 2, o.c || '#7af3ff', 'left', U.font, OL, 5);
    L.forEach(function (r) {
      if (r[0] === '-') { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(o.x + in0 - 4, yy + 6, o.w - 2 * in0 + 8, 2); yy += 14; return; }
      var w = tw(g, r[0], px) + tw(g, r[1], px) + 24, q = w > o.w - 2 * in0 ? Math.max(18, Math.floor(px * (o.w - 2 * in0) / w)) : px, by = yy + Math.round(lh / 2 + px * 0.36);
      U.T(g, r[0], o.x + in0, by, q, '#d8d0f8', 'left', U.font, OL, 4); U.T(g, r[1], o.x + o.w - in0, by, q, o.kc || '#7af3ff', 'right', U.font, OL, 4);
      yy += lh;
    });
    g.restore(); return h;
  }

  // 指のとき、始まりの説明のかわりに出す一言（ボタンには名前が書いてあるので、くわしい表はポーズで見せる）
  function chip(g, a) {
    var s = '操作の一覧は「Ⅱ」で見られます', w = tw(g, s, 30) + 56;
    g.save(); g.globalAlpha = a === undefined ? 1 : a; g.fillStyle = 'rgba(18,10,48,0.78)'; g.fillRect(960 - w / 2, 1014, w, 54); g.strokeStyle = '#7af3ff'; g.lineWidth = 3; g.strokeRect(960 - w / 2, 1014, w, 54);
    U.T(g, s, 960, 1052, 30, '#e8e0ff', 'center', U.font, OL, 4); g.restore();
  }

  // ---------------------------------------------------------------- ポーズ: 暗幕・PAUSE・再開のしかた・操作の表（下の「つづける」「タイトルに戻る」は 60_hud.js の R.drawPauseMenu）
  //   o = { rows 操作の表, note 注意書き, sub 再開のしかたに続ける一言, y 題の高さ, x, w, px, lh }。返り値 = 表の下のはしの y
  function pause(g, o) {
    o = o || {}; var y = o.y || 210, h = 0;
    g.save(); g.globalAlpha = 1; g.fillStyle = 'rgba(6,3,22,0.7)'; g.fillRect(0, 0, 1920, 1080);
    U.T(g, 'PAUSE', 960, y, 96, '#ffffff', 'center', U.SERIF, '#ff4fb0', 10);
    U.T(g, 'Esc / P で再開' + (o.sub || ''), 960, y + 56, 28, '#c8c0f0', 'center', U.font, OL, 5);
    if (o.rows) h = keys(g, { x: o.x || 500, y: y + 92, w: o.w || 920, px: o.px || 28, lh: o.lh || 46, rows: o.rows, note: o.note });
    g.restore(); return y + 92 + h;
  }

  // ---------------------------------------------------------------- 浮く字（ダメージ・「NICE!」・その場の案内）
  // 描く: 起点が画面の中にあるなら、字が画面の外へ出ないように寄せる
  function pop(g, s, x, y, px, c, a, sw) {
    var h = tw(g, s, px) / 2 + 12;
    if (x > -40 && x < 1960) x = h * 2 >= 1920 ? 960 : clamp(x, h, 1920 - h);
    if (y > -40 && y < 1120) y = clamp(y, px + 8, 1068);
    g.globalAlpha = a; U.T(g, s, x, y, px, c, 'center', U.font, OL, sw || 6); g.globalAlpha = 1;
  }
  // まとめて描く（2026-12-22）: いちばん新しい字を元の場所に置き、古い字は、重ならない所まで上へよける（画面の上に当たるなら下へ）。
  //   f(q) = [x, y, 大きさ, 色, 濃さ, ふち, 左はし, 右はし]（1920 x 1080 の座標。はしは省くと画面の幅）。key = 字の入っている名前（省くと s）
  //   たくさん出ているとき（12 より多い）は、数字どうしは よけない（群れの相手に、数字の柱が立たないように）
  function pops(g, L, f, key) {
    var D = [], i, k, q, s, a, px, hw, x, y, d, lo, hi, num, many = L.length > 12;
    function hit(yy) { for (var j = 0, o; j < D.length; j++) { o = D[j]; if (!(many && num && o[4]) && x - hw < o[2] - 10 && x + hw > o[0] + 10 && yy - px * 0.92 < o[3] && yy + px * 0.2 > o[1]) return o; } return null; }
    function away(up) { for (var n = 0, yy = y, o; n < 12 && (o = hit(yy)); n++) yy = up ? o[1] - px * 0.2 - 2 : o[3] + px * 0.92 + 2; return yy; }
    for (i = L.length - 1; i >= 0; i--) {
      q = L[i]; s = String(q[key || 's']); a = f(q); px = a[2]; hw = tw(g, s, px) / 2 + 12; x = a[0]; y = a[1]; lo = a[6] || 0; hi = a[7] || 1920; num = /^[-+×]?\d+!?$/.test(s);
      if (x > lo - 40 && x < hi + 40) x = hw * 2 >= hi - lo ? (lo + hi) / 2 : clamp(x, lo + hw, hi - hw);
      if (y > -40 && y < 1120) y = clamp(y, px + 8, 1068);
      k = away(true); if (k < px + 8) k = away(false);
      d = k - y; q.dy = q.dy === undefined ? d : q.dy + (d - q.dy) * 0.5; if (Math.abs(q.dy - d) < 1) q.dy = d;
      D.push([x - hw, k - px * 0.92, x + hw, k + px * 0.2, num]);
      g.globalAlpha = Math.max(0, Math.min(1, a[4])); U.T(g, s, x, y + q.dy, px, a[3], 'center', U.font, OL, a[5] || 6);
    }
    g.globalAlpha = 1;
  }
  // 足す: 数字でない同じ字が、まだ近くに出ていれば、重ねずに出し直す（同じ操作を続けたとき、字が積み重ならないように）
  function popAdd(L, q) {
    var i, p, k;
    if (!/^[-+×]?\d/.test(q.s)) for (i = 0; i < L.length; i++) { p = L[i]; if (p.s === q.s && Math.abs(p.x - q.x) < 80 && Math.abs(p.y - q.y) < 60) { for (k in q) p[k] = q[k]; return p; } }
    L.push(q); return q;
  }

  dev.as = conv; dev.TOUCH = TOUCH; dev.BASE = BASE;      // 確認用
  U.dev = dev; U.tw = tw; U.fit = fit; U.wrap = wrap; U.say = say; U.ribbon = ribbon; U.keyRows = keyRows; U.keys = keys; U.chip = chip; U.pause = pause; U.pop = pop; U.pops = pops; U.popAdd = popAdd; U.gap = gap;
})();
