// 画面の共通部品（2026-12-22 の全体の修正）: 題の帯・ひとこと・操作の板・ポーズ・浮く字。R.UI（60_hud.js）に足す。
//   自分で画面を描くステージ（72〜90）は、前はこれを 1 つずつ別々に書いていて、字のはみ出しや重なりの直し方も ばらばらだった。
//   見た目を変えるときは、ここだけを直す。座標は 1920x1080。
//   R.UI.box 枠 ／ bar・hp 帯 ／ tile 顔の枠 ／ party 二人の体力 ／ itemBox 薬などの枠 ／ gauges ゲージの並び ／ stats 数字の並び ／ goal 目的の一行 ／ route 道のり ／ boss ボスの体力 ／ pips 印の並び ／ card 選ぶ札 ／ lines・para 何行もの説明文 ／ capRow キーの札 ／ dev 遊び方に合わせた言い方 ／ tw 幅を測る ／ fit 収まる大きさ ／ wrap 2 行に分ける ／ say ひとことの枠 ／ ribbon 題の帯 ／ keys 操作の板 ／ pause ポーズ ／ pop・popAdd 浮く字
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

  // ---------------------------------------------------------------- 枠・帯・顔・キーの札（2026-12-22 の午後。どのステージも、いつもの横スクロールの画面〔60_hud.js〕と同じ見た目に）
  //   前は、ステージごとに細い四角と緑の帯を描いていて、いつもの画面（角を落とした白いふち・赤い体力・水色の SP）と、べつのゲームのように見えていた
  var FILL = 'rgba(18,12,52,0.84)', HPC = ['#ff7a86', '#d82c46'], SPC = ['#7af3ff', '#16b6e6'],
    WHO = { kurenai: '#ff4fb0', aoi: '#37e6ff', hinata: '#ffd84a', hibi: '#ffd84a', saki: '#c9a0ff', tamarin: '#9dff9d', himari: '#ffb0d8', leona: '#b0c8ff', honoka: '#ffc0dc', rui: '#8fd0ff' };
  // 枠。c = ふちの色。o = { fill 地, lw ふちの太さ, r 角の大きさ, in: false で内側の細い線なし }
  function box(g, x, y, w, h, c, o) {
    o = o || {}; var m = Math.min(w, h), r = o.r === undefined ? clamp(Math.round(m * 0.16), 6, 16) : o.r;
    U.panel(g, x, y, w, h, r, o.fill || FILL, c || '#ffffff', o.lw || (m < 70 ? 3 : 4));
    if (o.in !== false && m >= 84) U.panel(g, x + 8, y + 8, w - 16, h - 16, Math.max(4, r - 4), null, 'rgba(160,200,255,0.26)', 2);
  }
  // 帯。x・y・w・h = 中身の大きさ（白いふちは、その外がわに付く）。c1 明るい色・c2 濃い色。o = { side: true 左右に色が変わる, line ふちの色, rtl: true 右から, lost 減ったばかりの量 }
  function bar(g, x, y, w, h, v, c1, c2, o) {
    o = o || {}; var q = h >= 18 ? 4 : 3, iw = Math.round(w * clamp(v, 0, 1)), lo = Math.round(w * clamp(o.lost || 0, 0, 1)), ix = o.rtl ? x + w - iw : x, gr;
    U.panel(g, x - q, y - q, w + q * 2, h + q * 2, clamp(Math.round(h * 0.3), 3, 7), '#15122e', o.line || '#ffffff', q);
    if (lo > 0) { g.fillStyle = 'rgba(255,220,120,0.75)'; g.fillRect(o.rtl ? ix - lo : ix + iw, y, lo, h); }
    if (iw <= 0) return;
    if (o.side) { gr = g.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(0.5, '#ffffff'); gr.addColorStop(1, c2); }
    else { gr = g.createLinearGradient(0, y, 0, y + h); gr.addColorStop(0, c1); gr.addColorStop(0.55, c2); gr.addColorStop(1, c1); }
    g.fillStyle = gr; g.fillRect(ix, y, iw, h); g.fillStyle = 'rgba(255,255,255,0.5)'; g.fillRect(ix, y + 1, iw, Math.max(2, Math.round(h * 0.14)));
  }
  // 減ったぶんを、少しのあいだ黄色く残す。key ごとに覚える（別のステージ・別の場面になったら忘れる）。返り値 = [黄色い所の長さ（割合）, 減ってからのコマ数]
  var trailM = {};
  function trail(key, k) {
    var t = R.game.t, id = R.game.stageIdx + '/' + key, q = trailM[id];
    if (!q || t < q.t || t - q.t > 30) { trailM[id] = { k: k, s: k, t: t, d: t - 999 }; return [0, 999]; }
    if (k < q.k - 0.0005) q.d = t;
    q.k = k; if (q.s < k) q.s = k; else if (t - q.d > 18) q.s = Math.max(k, q.s - 0.012 * (t - q.t));
    q.t = t; return [q.s - k, t - q.d];
  }
  // 体力・SP の帯。残りが 3 割を切ると、ふちが光って知らせる。o.num = true で、右はしに数字。o.key = 覚えの名前（書くと、減ったぶんが黄色く残る）
  function hp(g, x, y, w, h, v, mx, o) {
    o = o || {}; var k = mx > 0 ? clamp(v / mx, 0, 1) : 0, low = k > 0 && k < 0.3 && (R.game.t >> 3) % 2;
    bar(g, x, y, w, h, k, (o.sp ? SPC : HPC)[0], (o.sp ? SPC : HPC)[1], { line: low && !o.sp ? '#ffe04a' : '#ffffff', rtl: o.rtl, lost: o.key ? trail(o.key, k)[0] : 0 });
    if (o.me !== undefined) R.Feel.hp(o.key, k, o.me);      // 減ると、画面のふちが赤く光る（57_feel.js）。me = いま動かしている子
    if (o.num) U.T(g, Math.ceil(v) + (o.num === 1 ? '' : '/' + mx), o.rtl ? x + 6 : x + w - 4, y + h - Math.round((h - 20) / 2) - 3, 20, '#ffffff', o.rtl ? 'left' : 'right', U.font, OL, 5);
  }
  // 顔の枠。who の色が内側に入る。o = { on: false で暗く, down 戦闘不能, expr 表情, draw: 自分で描く関数(g, x, y, w, h), c 色, glow: false で光らせない }
  function tile(g, who, x, y, w, h, o) {
    o = o || {}; var r = clamp(Math.round(h * 0.15), 5, 16), on = o.on !== false, c = o.c || WHO[who] || '#ffffff', lw = h >= 90 ? 6 : 4;
    g.save();
    if (on && o.glow !== false) { g.shadowColor = c; g.shadowBlur = 18; U.panel(g, x + 2, y + 2, w - 4, h - 4, r, c); g.shadowBlur = 0; }
    U.panel(g, x, y, w, h, r, '#2e2170');
    g.save(); U.cham(g, x, y, w, h, r); g.clip();
    if (o.draw) o.draw(g, x, y, w, h); else if (who === 'kurenai' || who === 'aoi') U.drawFace(g, who, o.expr || (o.down ? 'damage' : 'normal'), 'hud', x, y, w, h);
    if (o.down || !on) { g.fillStyle = o.down ? 'rgba(40,0,10,0.62)' : 'rgba(10,8,40,0.45)'; g.fillRect(x, y, w, h); }
    g.restore();
    U.panel(g, x, y, w, h, r, null, '#ffffff', lw); U.panel(g, x + lw - 1, y + lw - 1, w - lw * 2 + 2, h - lw * 2 + 2, Math.max(3, r - 3), null, on ? c : 'rgba(255,255,255,0.4)', 2);
    if (o.down) U.T(g, 'DOWN', x + w / 2, y + h / 2 + 9, Math.min(30, Math.round(w * 0.25)), '#ff5a6a', 'center', U.font, '#1a0a20', 5);
    g.restore();
  }
  // 薬などの枠（104 x 54）。q = [絵（R.SPR.items の名前か、画像）, 数, キー（書くと、右に小さい札）, 光らせる]
  function itemBox(g, x, y, q) {
    var it = R.SPR && R.SPR.items, im = typeof q[0] === 'string' ? it && it[q[0]] : q[0], none = !q[1], lit = q[3] && (R.game.t >> 3) % 2; if (im && im.length) im = im[(R.game.t >> 4) % im.length];
    box(g, x, y, 104, 54, lit ? '#ffe04a' : '#ffffff', { in: false, fill: 'rgba(22,16,60,0.86)', r: 9 });
    if (im && im.width) { g.save(); if (none) g.globalAlpha *= 0.45; g.imageSmoothingEnabled = false; var ih = Math.min(42, Math.round(44 * im.height / im.width)), iw = Math.round(ih * im.width / im.height); g.drawImage(im, x + 28 - iw / 2, y + 27 - ih / 2, iw, ih); g.restore(); }
    U.T(g, '×' + q[1], x + 94, y + 39, 28, none ? '#9a90c0' : '#ffffff', 'right', U.font, OL, 5);
    if (q[2] && !I.touchOn && !I.usePad) { U.panel(g, x + 110, y + 12, 28, 30, 6, 'rgba(34,24,84,0.95)', '#ffffff', 3); U.T(g, String(q[2]), x + 124, y + 35, 22, '#ffffff', 'center', U.font); }
  }
  // 二人の体力（左上）。前にいる方を明るく、もう一人を少し暗く。o = { x, y, w 帯の長さ, h 顔の高さ, hp: false で体力なし（SP だけ）, sp: false で SP なし, items: [[絵, 数, キー], …], sub: { kurenai: 小さい字, aoi: … }, lv: false で出さない, chars: 体力の入れもの（書かなければ G.pl.chars） }。返り値 = 下のはしの y
  function party(g, o) {
    o = o || {}; var p = R.game.pl, x = o.x || 24, y0 = o.y || 18, h = o.h || 86, w = o.w || 270, fw = Math.round(h * 1.46), bx = x + fw + 74, k = h / 86;
    if (o.back) U.panel(g, x - 8, y0 - 8, fw + 74 + w + 20 + (o.back === true ? 0 : o.back), 2 * h + 22, 12, 'rgba(14,8,40,0.55)', null);      // 明るい地面の上では、うすい地を敷く（字が読めるように）
    ['kurenai', 'aoi'].forEach(function (who, n) {
      var c = o.chars ? o.chars[who] : p.chars[who], y = y0 + n * (h + 6), on = p.who === who, low = o.hp !== false && c.hp <= c.max * 0.25, q = o.hp === false ? [0, 999] : trail('f' + who, c.max > 0 ? c.hp / c.max : 0), sub = o.sub && o.sub[who], hh = Math.round((sub ? 20 : 26) * k), y1 = y + Math.round((o.sp === false ? (sub ? 14 : 30) : 12) * k);
      tile(g, who, x, y, fw, h, { on: on, down: c.down, expr: c.down || low || q[1] < 36 ? 'damage' : 'normal' });
      g.save(); g.globalAlpha *= on ? 1 : 0.8;
      U.T(g, who === 'kurenai' ? '紅' : '蒼', x + fw + 36, y + Math.round((sub ? 46 : 60) * k), Math.round(50 * k), WHO2[who], 'center', U.MIN || U.font, OL, 7);
      if (o.hp !== false) hp(g, bx, y1, w, hh, c.hp, c.max, { key: who, num: true, me: on });
      if (o.hp === false) { hp(g, bx, y1 + 4, w, 20, c.sp, c.maxsp, { sp: true }); if (o.spk && on && c.sp >= o.spk) U.T(g, '特技 [K]', bx + w - 8, y1 + 22, 20, '#ffffff', 'right', U.font, OL, 5); }      // 体力のない遊び（名瀬の潜入）は、SP だけ。o.spk = 特技に使う SP（足りていると、印が出る）
      else if (o.sp !== false) hp(g, bx, y1 + hh + (sub ? 10 : 14), w - 40, Math.round((sub ? 8 : 12) * k), c.sp, c.maxsp, { sp: true });
      if (sub) U.T(g, sub, bx - 2, y + h - 4, fit(g, sub, w + 60, 22, 20), '#ffffff', 'left', U.font, OL, 5);
      g.restore();
    });
    (o.items || []).forEach(function (q, n) { itemBox(g, bx + w + 22, y0 + n * 62, q); });
    if (o.lv !== false && p.lv) U.T(g, 'Lv.' + p.lv, bx + w + 22 + 52, y0 + (o.items || []).length * 62 + 30, 28, '#ffffff', 'center', U.SERIF || U.font, OL, 6);
    return y0 + 2 * h + 6;
  }
  var WHO2 = { kurenai: '#ff4a5e', aoi: '#37e6ff' };
  // ゲージの並び（乗り物の傷み・電池・交錯など）。o = { x, y, w, c ふちの色, head: 上の一行（字か [字, 色]）, rows: [[名前, 割合, 種類（'hp'・'sp'・'cross'・[色 1, 色 2]）, 右の字, 光らせる], …], foot: 下の一行（字か [字, 色]）, who: 前にいる方（書くと、左に二人の顔。体力が二人で一つの遊び） }。返り値 = 下のはしの y
  function gauges(g, o) {
    var L = o.rows, lh = 46, hd = o.head ? 40 : 0, h = hd + L.length * lh + 26 + (o.foot ? 34 : 0), lw = 0, rw = 0, on = (R.game.t >> 3) % 2, he = [].concat(o.head || []), fo = [].concat(o.foot || []), sx = o.who ? 196 : 0, ty, tr;
    L.forEach(function (r) { lw = Math.max(lw, tw(g, r[0], 28)); if (r[3] !== undefined && r[3] !== null) rw = Math.max(rw, tw(g, String(r[3]), 28) + 14); });
    box(g, o.x, o.y, o.w, h, o.c || '#ffffff');
    if (L[0][2] === 'hp') R.Feel.hp(L[0][0], clamp(L[0][1], 0, 1), true);
    if (sx) { ty = o.y + Math.round((h - 72) / 2); tr = L[0][2] === 'hp' ? trail(L[0][0], clamp(L[0][1], 0, 1)) : [0, 999]; tile(g, o.who, o.x + 18, ty, 104, 72, { expr: L[0][1] < 0.3 || tr[1] < 36 ? 'damage' : 'normal' }); tile(g, o.who === 'kurenai' ? 'aoi' : 'kurenai', o.x + 132, ty + 12, 72, 50, { on: false }); }
    if (he.length) U.T(g, he[0], o.x + 24 + sx, o.y + 43, fit(g, he[0], o.w - 48 - sx, 28, 20), he[1] || '#ffffff', 'left', U.font, OL, 5);
    L.forEach(function (r, i) {
      var y = o.y + 13 + hd + i * lh, bx = o.x + 24 + sx + lw + 20, w = o.w - (bx - o.x) - 26 - rw, d = r[2] || 'sp', col = d === 'hp' ? HPC : d === 'sp' ? SPC : d === 'cross' ? ['#ff4fb0', '#37e6ff'] : d;
      U.T(g, r[0], o.x + 24 + sx, y + 34, 28, r[4] && on ? '#ffe04a' : '#ffffff', 'left', U.font, OL, 5);
      bar(g, bx, y + 11, w, 24, r[1], col[0], col[1], { side: d === 'cross', line: (r[4] || (d === 'hp' && r[1] < 0.3)) && on ? '#ffe04a' : '#ffffff', lost: d === 'hp' ? trail(r[0], clamp(r[1], 0, 1))[0] : 0 });
      if (r[3] !== undefined && r[3] !== null) U.T(g, String(r[3]), o.x + o.w - 22, y + 34, 28, '#ffffff', 'right', U.font, OL, 5);
    });
    if (fo.length) U.T(g, fo[0], o.x + o.w - 22, o.y + h - 17, fit(g, fo[0], o.w - 44, 26, 20), fo[1] || '#ffffff', 'right', U.font, OL, 5);
    return o.y + h;
  }
  // 名前と数字の並び（右上の時間・点数など）。rows = [[名前, 値, 値の色, 値の大きさ, 名前の色], …]。o = { x, y, w, c, title 見出し, foot 下の字 }。返り値 = 下のはしの y
  function stats(g, o) {
    var lh = 44, top = o.title ? 54 : 14, h = top + o.rows.length * lh + 14 + (o.foot ? 34 : 0), yy = o.y + top;
    box(g, o.x, o.y, o.w, h, o.c || '#7af3ff');
    if (o.title) U.T(g, o.title, o.x + 24, o.y + 46, fit(g, o.title, o.w - 48, 34, 24, U.MIN), o.c || '#7af3ff', 'left', U.MIN || U.font, OL, 6);
    o.rows.forEach(function (r) { U.T(g, r[0], o.x + 24, yy + 33, fit(g, dev(r[0]), o.w - 62 - tw(g, String(r[1]), r[3] || 32), 28, 20), r[4] || '#e8e0ff', 'left', U.font, OL, 5); U.T(g, String(r[1]), o.x + o.w - 24, yy + 34, r[3] || 32, r[2] || '#ffffff', 'right', U.font, OL, 6); yy += lh; });
    if (o.foot) U.T(g, o.foot, o.x + o.w - 24, o.y + h - 16, 24, '#ffe8a0', 'right', U.MIN || U.font, OL, 5);
    return o.y + h;
  }
  // 目的などの一行（まん中）。長さに合わせて幅が決まる
  function goal(g, s, y, o) {
    o = o || {}; var px = fit(g, s, 1100, o.px || 30, 24), w = tw(g, s, px) + 64;
    g.save(); g.globalAlpha *= o.a === undefined ? 1 : o.a; box(g, 960 - w / 2, y, w, 52, o.c || '#ffffff', { in: false, r: 10, fill: o.fill }); U.T(g, s, 960, y + 37, px, o.tc || '#ffffff', 'center', U.font, OL, 5); g.restore();
  }
  // 選ぶ札（加護・強化・道具など）。on = いま選んでいる札
  function card(g, x, y, w, h, c, on) { box(g, x, y, w, h, on ? c || '#ffffff' : 'rgba(210,200,255,0.42)', { fill: on ? 'rgba(48,32,110,0.97)' : 'rgba(20,13,52,0.94)', lw: on ? 6 : 3, in: on }); }
  // 長い説明文を、幅 w に収まる行に分ける（何行でも）。言葉のとちゅうでは、なるべく切らない（句読点のあと ＞ 助詞のあと ＞ 字の種類が変わる所）。行の長さも そろえる
  var LINEC = {};
  function lines(g, s, w, px, font) {
    s = dev(String(s)); var key = px + '|' + Math.round(w) + '|' + (font || '') + '|' + s, n = s.length, W = [0], i, j, best = [0], from = [0], c, k, out = [];
    if (LINEC[key]) return LINEC[key];
    g.font = px + 'px ' + (font || U.font); for (i = 0; i < n; i++) W.push(W[i] + g.measureText(s.charAt(i)).width);
    function kind(ch) { return /[ぁ-ん]/.test(ch) ? 1 : /[ァ-ヶー]/.test(ch) ? 2 : /[一-龠々]/.test(ch) ? 3 : /[0-9A-Za-z.%+×-]/.test(ch) ? 4 : 5; }
    function cost(q) {      // 字 q の前で切るときの、まずさ
      var a = s.charAt(q - 1), b = s.charAt(q), x = kind(a), y = kind(b);
      if (HEAD.indexOf(b) >= 0 || b === ' ' || /[（「『]/.test(a)) return 1e5;
      if (STRONG.indexOf(a) >= 0 || WEAK.indexOf(a) >= 0 || a === '・') return 0;
      if (/[（「『]/.test(b)) return 0.1;
      if (a === ' ') return y === 4 || s.charAt(q - 2) === '' ? 0.6 : kind(s.charAt(q - 2)) === 4 ? 6 : 0.6;
      if (x === 4 || (x === 2 && y === 2)) return 8; if (x === 1 && y !== 1) return /[をにはがでともへのや]/.test(a) ? 0.3 : 1; if (x === 3 && y === 3) return 4; if (x === 1) return 3; return x === y ? 3 : 5;
    }
    for (j = 1; j <= n; j++) {
      best[j] = 1e9;
      for (i = j - 1; i >= 0; i--) { c = W[j] - W[i]; if (c > w && j - i > 1) break; k = j === n ? (c < w * 0.25 && i > 0 ? 1.2 : 0) : Math.pow(1 - c / w, 2) * 3; c = best[i] + 0.7 + k + (j < n ? cost(j) : 0); if (c < best[j]) { best[j] = c; from[j] = i; } }
    }
    for (j = n; j > 0; j = from[j]) out.unshift(s.slice(from[j], j).replace(/^[ 　]+|[ 　]+$/g, ''));
    return (LINEC[key] = out);
  }
  // 説明文を何行かで描く。x・y = 1 行めの基準。o = { al そろえ, lh 行の高さ, sw ふち, font }。返り値 = 行の数
  function para(g, s, x, y, w, px, c, o) {
    o = o || {}; var L = lines(g, s, w, px, o.font), lh = o.lh || px + 12;
    L.forEach(function (t, i) { U.T(g, t, x, y + i * lh, px, c || '#ffffff', o.al || 'left', o.font || U.font, OL, o.sw || 5); }); return L.length;
  }
  // 道のり（下のはし）。o = { x0, x1 線の左右, y 線の高さ, v 進み 0〜1, c 進んだ色, marks: [[割合, 名前（なくてよい）, 通ったか], …], from 始めの名前, to 着く所の名前, foe 追っ手の割合, slim: true で細い帯（名前は線の右だけ） }
  function route(g, o) {
    var x0 = o.x0 || 380, x1 = o.x1 || 1380, y = o.y || 1040, L = x1 - x0, v = clamp(o.v, 0, 1), top = o.slim ? 22 : 44, tl = o.slim && o.to ? tw(g, o.to, 24) + 20 : 0;
    box(g, x0 - 34, y - top, L + 68 + tl, top + 24, '#ffffff', { in: false, r: 10, lw: 3 });
    if (o.from && !o.slim) U.T(g, o.from, x0 - 22, y - 16, 22, '#ffffff', 'left', U.font, OL, 4);
    if (o.to) U.T(g, o.to, x1 + 22, o.slim ? y + 9 : y - 16, o.slim ? 24 : 22, '#9fe9ff', o.slim ? 'left' : 'right', U.font, OL, 4);
    track(g, { x0: x0, x1: x1, y: y, v: v, c: o.c, marks: o.marks, foe: o.foe });
  }
  // 道のりの線と印だけ（ほかの板の中に置くとき）。foe・fc = 追っ手や荷の割合と、その印の色
  function track(g, o) {
    var x0 = o.x0, y = o.y, L = o.x1 - x0, v = clamp(o.v, 0, 1), X;
    g.fillStyle = '#3a3264'; g.fillRect(x0, y - 4, L, 8); g.fillStyle = o.c || '#ffd84a'; g.fillRect(x0, y - 4, Math.round(L * v), 8);
    (o.marks || []).forEach(function (m) { X = Math.round(x0 + L * m[0]); g.fillStyle = m[2] ? '#ffe04a' : '#9a90d0'; g.fillRect(X - 2, y - 11, 4, 22); if (m[1]) U.T(g, m[1], X, y - 16, 22, m[2] ? '#ffffff' : '#b0a8e0', 'center', U.font, OL, 4); });
    if (o.foe !== undefined) { X = Math.round(x0 + L * clamp(o.foe, 0, 1)); g.fillStyle = '#ffffff'; g.fillRect(X - 8, y - 8, 16, 16); g.fillStyle = o.fc || '#ff2e48'; g.fillRect(X - 5, y - 5, 10, 10); }
    X = x0 + L * v; g.fillStyle = '#ffffff'; g.beginPath(); g.arc(X, y, 13, 0, Math.PI * 2); g.fill(); g.fillStyle = '#ff4fb0'; g.beginPath(); g.arc(X, y, 10, 0, Math.PI * 2); g.fill(); g.fillStyle = '#37e6ff'; g.beginPath(); g.arc(X, y, 5, 0, Math.PI * 2); g.fill();
  }
  // 絵を、枠いっぱいに（はみ出す所は切る。ay = 上下のどこを見せるか 0〜1）
  function cover(g, im, x, y, w, h, ay) {
    if (!im || !im.complete || !im.naturalWidth) return false;
    var k = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / k, sh = h / k;
    g.imageSmoothingEnabled = true; g.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) * (ay === undefined ? 0.3 : ay), sw, sh, x, y, w, h); return true;
  }
  // ボスの体力（下のまん中。いつもの横スクロールの画面と同じ形）。o = { nm 名前, sub 右の字, v 割合, x, y 帯の上のはし, w, h, c1, c2 色, cuts: [区切りの割合, …], a 濃さ, line ふち }
  function boss(g, o) {
    var x = o.x === undefined ? 510 : o.x, y = o.y || 978, w = o.w || 900, h = o.h || 30, v = clamp(o.v, 0, 1);
    g.save(); g.globalAlpha *= o.a === undefined ? 1 : o.a;
    U.T(g, o.nm, x + 10, y - 12, o.px || 38, '#ffffff', 'left', U.MIN || U.font, '#2a0818', 8);
    if (o.sub) U.T(g, o.sub, x + w - 6, y - 12, 24, '#ffb0c0', 'right', U.font, '#2a0818', 5);
    bar(g, x, y, w, h, v, o.c1 || '#ff9a6a', o.c2 || '#e02a5a', { line: o.line, lost: trail('b' + o.nm, v)[0] });
    (o.cuts || []).forEach(function (q) { g.fillStyle = 'rgba(255,255,255,0.9)'; g.fillRect(Math.round(x + w * q) - 2, y - 3, 4, h + 6); });
    g.restore();
  }
  // 印の並び（のこりの段・当てた回数など）。n = 光っている数。o.cur・o.cc = いまの所と、その色
  function pips(g, x, y, n, mx, o) {
    o = o || {}; var w = o.w || 32, h = o.h || 24, i;
    for (i = 0; i < mx; i++) U.panel(g, x + i * (w + 10), y, w, h, Math.min(6, h * 0.3), i === o.cur ? o.cc || '#ff8ad0' : i < n ? o.c || '#ff5a6a' : 'rgba(60,50,100,0.9)', '#ffffff', 3);
  }

  // キーの札。「L / Shift」「← →」のような字を、キーは札に、ほかの字はそのまま並べる。xr = 右はし。draw = false なら幅だけ返す
  var CAPS = /^(?:[←→↑↓◀▶▲▼]|[A-Z0-9]|WASD|Space|Shift|Enter|Esc|START|Ⅱ|LB|RB|LT|RT|クリック|右クリック|ホイール|マウス|矢印|スティック|十字)$/;
  function capParts(s) {
    var tc = I.touchOn, kd = TOUCH[kindOf()] || {}, nm = {}, k; if (tc) { for (k in BASE) nm[BASE[k]] = 1; for (k in kd) nm[kd[k]] = 1; }
    var out = [];
    String(s).split(/(（[^）]*）)/).forEach(function (q) {      // （）の中は説明の字。「ゲージ 1 本」の 1 を、キーの札にしない
      if (/^（/.test(q)) { out.push([q, false, false]); return; }
      q.split(/( ?[\/／＋+・] ?|\s+)/).forEach(function (t) { if (!t || !(t = t.trim())) return; out.push([t, CAPS.test(t) || !!nm[t], /^[\/／＋+・]$/.test(t)]); });
    });
    return out;
  }
  function capRow(g, s, xr, by, px, c, draw) {
    var P = capParts(dev(s)), w = 0, h = px + 10, x;
    P.forEach(function (p, i) { p[3] = tw(g, p[0], p[2] ? px - 2 : px); if (p[1]) p[3] = Math.max(h, p[3] + 18); w += p[3] + (i ? 6 : 0); });
    if (draw === false) return w;
    x = xr - w;
    P.forEach(function (p) {
      if (p[1]) { U.panel(g, x, by - px - 2, p[3], h, 7, 'rgba(34,24,84,0.95)', '#ffffff', 3); U.T(g, p[0], x + p[3] / 2, by, px, '#ffffff', 'center', U.font); }
      else U.T(g, p[0], x, by, p[2] ? px - 2 : px, p[2] ? '#9a90d0' : c, 'left', U.font, OL, 4);
      x += p[3] + 6;
    });
    return w;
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
    box(g, o.x, y, o.w, h + (rows.length - 1) * lh, c, { fill: o.fill || 'rgba(18,12,52,0.88)', lw: o.lw, in: false });
    if (fw) tile(g, null, o.right ? o.x + o.w - 16 - fw : o.x + 16, y + Math.round((h - fh) / 2), fw, fh, { draw: o.face, c: c, glow: false });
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
    box(g, o.x, y, o.w, h, o.c || '#7af3ff', { fill: o.fill });
    if (o.note) U.T(g, o.note, o.x + o.w / 2, y + px + 18, fit(g, o.note, o.w - 2 * in0, px + 6, 20), '#ff8a9a', 'center', U.font, OL, 5);
    else if (o.title) U.T(g, o.title, o.x + in0, y + px + 16, px + 2, o.c || '#7af3ff', 'left', U.font, OL, 5);
    L.forEach(function (r) {
      if (r[0] === '-') { g.fillStyle = 'rgba(255,255,255,0.25)'; g.fillRect(o.x + in0 - 4, yy + 6, o.w - 2 * in0 + 8, 2); yy += 14; return; }
      var room = o.w - 2 * in0, w = tw(g, r[0], px) + capRow(g, r[1], 0, 0, px, '', false) + 20, q = w > room ? Math.max(20, Math.floor(px * room / w)) : px, by = yy + Math.round(lh / 2 + px * 0.36);
      U.T(g, r[0], o.x + in0, by, q, '#ffffff', 'left', U.font, OL, 4); capRow(g, r[1], o.x + o.w - in0, by, Math.min(q, lh - 14), o.kc || '#7af3ff');
      yy += lh;
    });
    g.restore(); return h;
  }

  // こつの板: rows = [[いつ・何を（水色）, どうなる（白）], …]。o = { x, y, w, lw 左の列の幅, title, c, px, lh }。返り値 = 下のはしの y
  function tips(g, o) {
    var px = o.px || 26, lh = o.lh || px + 14, top = o.title ? px + 38 : 16, h = top + o.rows.length * lh + 14, yy = o.y + top;
    box(g, o.x, o.y, o.w, h, o.c || '#7af3ff', { fill: o.fill });
    if (o.title) U.T(g, o.title, o.x + 24, o.y + px + 18, px + 4, o.c || '#7af3ff', 'left', U.font, OL, 5);
    o.rows.forEach(function (r) {
      var by = yy + Math.round(lh / 2 + px * 0.36), room = o.w - o.lw - 48;
      U.T(g, r[0], o.x + 24, by, fit(g, r[0], o.lw - 14, px, 20), r[2] || '#7af3ff', 'left', U.font, OL, 5); U.T(g, r[1], o.x + 24 + o.lw, by, fit(g, r[1], room, px, 20), '#ffffff', 'left', U.font, OL, 5); yy += lh;
    });
    return o.y + h;
  }

  // 指のとき、始まりの説明のかわりに出す一言（ボタンには名前が書いてあるので、くわしい表はポーズで見せる）
  function chip(g, a) {
    var s = '操作の一覧は「Ⅱ」で見られます', w = tw(g, s, 30) + 56;
    g.save(); g.globalAlpha = a === undefined ? 1 : a; box(g, 960 - w / 2, 1014, w, 54, '#7af3ff');
    U.T(g, s, 960, 1052, 30, '#e8e0ff', 'center', U.font, OL, 4); g.restore();
  }

  // ---------------------------------------------------------------- ポーズ: 暗幕・PAUSE・再開のしかた・操作の表（下の「つづける」「タイトルに戻る」は 60_hud.js の R.drawPauseMenu）
  //   o = { rows 操作の表, note 注意書き, sub 再開のしかたに続ける一言, y 題の高さ, x, w, px, lh }。返り値 = 表の下のはしの y
  function pause(g, o) {
    o = o || {}; var y = o.y || 210, h = 0;
    g.save(); g.globalAlpha = 1; g.fillStyle = 'rgba(6,3,22,0.78)'; g.fillRect(0, 0, 1920, 1080);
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
  U.box = box; U.bar = bar; U.hp = hp; U.tile = tile; U.trail = trail; U.party = party; U.itemBox = itemBox; U.gauges = gauges; U.stats = stats; U.goal = goal; U.route = route; U.track = track; U.cover = cover; U.boss = boss; U.pips = pips; U.card = card; U.lines = lines; U.para = para; U.tips = tips; U.capRow = capRow; U.WHO = WHO; U.dev = dev; U.tw = tw; U.fit = fit; U.wrap = wrap; U.say = say; U.ribbon = ribbon; U.keyRows = keyRows; U.keys = keys; U.chip = chip; U.pause = pause; U.pop = pop; U.pops = pops; U.popAdd = popAdd; U.gap = gap;
})();
