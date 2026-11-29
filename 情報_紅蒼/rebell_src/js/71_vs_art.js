// 第2章 第4話（指宿）の敵・自機・弾・爆発の絵と動き。R.VSArt（約束は 71_vshooter.js の頭に書いてある）。
//   絵は、始めるときに 1 回だけ作る（build）。小さいものは、文字の行で打ったドット絵。大きいもの（マンタ・中ボス・ボス・爆発）は、形を式で作ってから、ふち・影・光・継ぎ目を足す。
//   光は左上から。物には右下への影。ふちは 1 ドットの濃い紺。帝国の機械の色は、本編（30_enemies.js）と同じ。
//   作るときは「点の表」（幅・高さ・RGBA の配列）の上で作業して、最後にキャンバスにする（作っている途中でキャンバスを読み返さない）。
//   キャンバスには ax・ay（絵の中の基準の点。ふつうは、まん中）を持たせる。細かい層の絵（2 倍の細かさ）は hi = true。
//   粒（爆発・火花・水しぶき・煙・航跡）は、この部品の中で持つ（FXS）。遊びの乱数は使わない（見た目だけなので Math.random）。
(function () {
  'use strict';
  var R = window.REBELL;
  var FW = 224, FH = 270, SP = null, BAD = [];
  var DRK = 0.4;      // 竜のたまりんの縮尺（2 倍の絵 → 戦場のドット）。0.5 = 60x36 ドット。2026-11-29「一回り小さく」で 0.4（48x29 ドット）
  var PI = Math.PI, TAU = Math.PI * 2;
  var OUT = '#160d2a';      // ふちの色（本編の R.OUT と同じ濃い紺）
  function clamp(v, a, b) { return v < a ? a : v > b ? b : v; }
  function lerp(a, b, t) { return a + (b - a) * t; }
  function rnd(a, b) { return a + Math.random() * (b - a); }

  // ---------------------------------------------------------------- 点の表（作るときだけ使う）
  var CC = {};
  function col(c) {      // '#rrggbb' か '#rrggbbaa' → [r, g, b, a]
    var q = CC[c]; if (q) return q;
    var n = parseInt(c.slice(1, 7), 16); q = [(n >> 16) & 255, (n >> 8) & 255, n & 255, c.length > 7 ? parseInt(c.slice(7, 9), 16) : 255];
    CC[c] = q; return q;
  }
  function buf(w, h) { return { w: w, h: h, d: new Uint8ClampedArray(w * h * 4), ax: w / 2, ay: h / 2 }; }
  function put(b, x, y, q) { if (x < 0 || y < 0 || x >= b.w || y >= b.h) return; var k = (y * b.w + x) * 4, d = b.d; d[k] = q[0]; d[k + 1] = q[1]; d[k + 2] = q[2]; d[k + 3] = q[3]; }
  function al(b, x, y) { return x < 0 || y < 0 || x >= b.w || y >= b.h ? 0 : b.d[(y * b.w + x) * 4 + 3]; }
  // 文字の行 → 点の表（pal は 1 文字 → 色。pal に無い文字は透明）
  function px(rows, pal, name) {
    var w = rows[0].length, h = rows.length, b = buf(w, h), y, x;
    for (y = 0; y < h; y++) {
      if (rows[y].length !== w) BAD.push((name || '?') + ': 行 ' + y + ' の長さ ' + rows[y].length + ' / ' + w);
      for (x = 0; x < rows[y].length && x < w; x++) { var c = pal[rows[y].charAt(x)]; if (c) put(b, x, y, col(c)); }
    }
    return b;
  }
  // 左半分の行から、左右対称の行を作る。odd = まん中の 1 列は 1 回だけ。map = 右半分で置きかえる文字（光が左上から来るので、右を 1 段暗くする）
  function mir(rows, map, odd) {
    return rows.map(function (r) {
      var s = '', i; for (i = r.length - (odd ? 2 : 1); i >= 0; i--) { var ch = r.charAt(i); s += (map && map[ch]) || ch; }
      return r + s;
    });
  }
  // 行を横に縮める（列 cx を軸に、左は fl 倍・右は fr 倍）。傾いた機体の絵を、まっすぐの絵から作る。mapL・mapR = その側で置きかえる文字
  function squeeze(rows, cx, fl, fr, mapL, mapR) {
    return rows.map(function (r) {
      var w = r.length, o = '', x;
      for (x = 0; x < w; x++) {
        var d = x - cx, sx = Math.round(cx + d / (d < 0 ? fl : fr)), ch = sx >= 0 && sx < w ? r.charAt(sx) : '.', m = d < 0 ? mapL : mapR;
        o += (m && m[ch]) || ch;
      }
      return o;
    });
  }
  // 式で塗る。f(x, y) は、色の文字列・[r, g, b, a]・null（透明）を返す
  function paint(w, h, f) {
    var b = buf(w, h), x, y;
    for (y = 0; y < h; y++) for (x = 0; x < w; x++) { var c = f(x, y); if (c) put(b, x, y, typeof c === 'string' ? col(c) : c); }
    return b;
  }
  // b を o の (x0, y0) に重ねる（透明でない所だけ。上書き）
  function stamp(o, b, x0, y0) {
    for (var y = 0; y < b.h; y++) for (var x = 0; x < b.w; x++) {
      var k = (y * b.w + x) * 4; if (!b.d[k + 3]) continue;
      var X = x + x0, Y = y + y0; if (X < 0 || Y < 0 || X >= o.w || Y >= o.h) continue;
      var j = (Y * o.w + X) * 4; o.d[j] = b.d[k]; o.d[j + 1] = b.d[k + 1]; o.d[j + 2] = b.d[k + 2]; o.d[j + 3] = b.d[k + 3];
    }
    return o;
  }
  function copy(b) { var o = buf(b.w, b.h); o.d.set(b.d); o.ax = b.ax; o.ay = b.ay; return o; }
  // まわりに余白を足す（基準の点は、絵に対して同じ所のまま）
  function pad(b, l, t, r, bt) { var o = buf(b.w + l + r, b.h + t + bt); stamp(o, b, l, t); o.ax = b.ax + l; o.ay = b.ay + t; return o; }
  // 1 ドットのふち（上下左右。diag = ななめも）。半透明の点（回るプロペラなど）には、ふちを付けない
  function rim(b, c, diag) {
    var o = buf(b.w + 2, b.h + 2), q = col(c || OUT), x, y;
    for (y = 0; y < o.h; y++) for (x = 0; x < o.w; x++) {
      if (al(b, x - 1, y - 1) > 127) continue;
      if (al(b, x - 2, y - 1) > 127 || al(b, x, y - 1) > 127 || al(b, x - 1, y - 2) > 127 || al(b, x - 1, y) > 127) put(o, x, y, q);
      else if (diag && (al(b, x - 2, y - 2) > 127 || al(b, x, y - 2) > 127 || al(b, x - 2, y) > 127 || al(b, x, y) > 127)) put(o, x, y, q);
    }
    stamp(o, b, 1, 1); o.ax = b.ax + 1; o.ay = b.ay + 1; return o;
  }
  // 1 色のシルエット（当たったときの白・地面に落ちる影）
  function sil(b, c) {
    var o = buf(b.w, b.h), q = col(c), i;
    for (i = 0; i < b.w * b.h; i++) if (b.d[i * 4 + 3] > 127) { o.d[i * 4] = q[0]; o.d[i * 4 + 1] = q[1]; o.d[i * 4 + 2] = q[2]; o.d[i * 4 + 3] = q[3]; }
    o.ax = b.ax; o.ay = b.ay; return o;
  }
  // 右下への影を、絵の下に足す（地上のもの用。a = 影の濃さ 0〜255）
  function shade(b, dx, dy, a) {
    var o = buf(b.w + dx, b.h + dy), x, y;
    for (y = 0; y < b.h; y++) for (x = 0; x < b.w; x++) if (al(b, x, y) > 127) put(o, x + dx, y + dy, [10, 8, 32, a]);
    stamp(o, b, 0, 0); o.ax = b.ax; o.ay = b.ay; return o;
  }
  function flipX(b) {
    var o = buf(b.w, b.h), x, y, k, j;
    for (y = 0; y < b.h; y++) for (x = 0; x < b.w; x++) { k = (y * b.w + x) * 4; j = (y * b.w + (b.w - 1 - x)) * 4; o.d[j] = b.d[k]; o.d[j + 1] = b.d[k + 1]; o.d[j + 2] = b.d[k + 2]; o.d[j + 3] = b.d[k + 3]; }
    o.ax = b.w - b.ax; o.ay = b.ay; return o;
  }
  // 絵を 2 倍に大きくする（Scale2x: ただ 2 倍にするのではなく、ななめの段をなめらかにつなぐ）。ふちを付ける前の絵に使う
  function scale2x(b) {
    var o = buf(b.w * 2, b.h * 2), x, y;
    function at(X, Y) { if (X < 0 || Y < 0 || X >= b.w || Y >= b.h) return -1; var k = (Y * b.w + X) * 4; return b.d[k + 3] < 128 ? -1 : (b.d[k] << 16) | (b.d[k + 1] << 8) | b.d[k + 2]; }
    function set(X, Y, c) { if (c >= 0) put(o, X, Y, [(c >> 16) & 255, (c >> 8) & 255, c & 255, 255]); }
    for (y = 0; y < b.h; y++) for (x = 0; x < b.w; x++) {
      var P = at(x, y), A = at(x, y - 1), B = at(x + 1, y), C = at(x - 1, y), D = at(x, y + 1);
      set(x * 2, y * 2, C === A && C !== D && A !== B ? A : P); set(x * 2 + 1, y * 2, A === B && A !== C && B !== D ? B : P);
      set(x * 2, y * 2 + 1, D === C && D !== B && C !== A ? C : P); set(x * 2 + 1, y * 2 + 1, B === D && B !== A && D !== C ? D : P);
    }
    o.ax = b.ax * 2; o.ay = b.ay * 2; return o;
  }
  // 回す（いちばん近い点を拾うだけ。小さい絵用）。ang = 時計まわりのラジアン。基準の点のまわりに回す
  function rot(b, ang) {
    var s = Math.ceil(Math.sqrt(b.w * b.w + b.h * b.h)) + 2, o = buf(s, s), cs = Math.cos(ang), sn = Math.sin(ang), x, y;
    for (y = 0; y < s; y++) for (x = 0; x < s; x++) {
      var dx = x + 0.5 - s / 2, dy = y + 0.5 - s / 2, sx = Math.floor(b.ax + dx * cs + dy * sn), sy = Math.floor(b.ay - dx * sn + dy * cs);
      if (sx < 0 || sy < 0 || sx >= b.w || sy >= b.h) continue;
      var k = (sy * b.w + sx) * 4; if (b.d[k + 3]) put(o, x, y, [b.d[k], b.d[k + 1], b.d[k + 2], b.d[k + 3]]);
    }
    return o;
  }
  // 色を 1 段ずつ暗く・明るくする（ramp = 明るい順の色の並び。並びに無い色は、そのまま）
  function tone(b, ramp, step, test) {
    var o = copy(b), idx = {}, i, x, y;
    for (i = 0; i < ramp.length; i++) { var q = col(ramp[i]); idx[(q[0] << 16) | (q[1] << 8) | q[2]] = i; }
    for (y = 0; y < b.h; y++) for (x = 0; x < b.w; x++) {
      var k = (y * b.w + x) * 4; if (b.d[k + 3] < 128 || (test && !test(x, y))) continue;
      var n = idx[(b.d[k] << 16) | (b.d[k + 1] << 8) | b.d[k + 2]]; if (n === undefined) continue;
      var c = col(ramp[clamp(n + step, 0, ramp.length - 1)]); o.d[k] = c[0]; o.d[k + 1] = c[1]; o.d[k + 2] = c[2];
    }
    return o;
  }
  // 点の表 → キャンバス。wh = 白いシルエットも作る（当たったとき用）、sh = 影のシルエットも作る（空の敵用）
  function cv(b, o) {
    var c = R.mk(b.w, b.h), g = c.getContext('2d'), im = g.createImageData(b.w, b.h);
    im.data.set(b.d); g.putImageData(im, 0, 0); c.ax = b.ax; c.ay = b.ay;
    if (o && o.hi) c.hi = true;
    if (o && o.wh) c.wh = cv(sil(b, '#ffffff'), { hi: o.hi });
    if (o && o.sh) c.sh = cv(sil(b, '#0a0820'), { hi: o.hi });
    return c;
  }
  function cvs(list, o) { return list.map(function (b) { return cv(b, o); }); }

  // ---------------------------------------------------------------- 描く
  function spr(g, s, x, y) { g.drawImage(s, Math.round(x - s.ax), Math.round(y - s.ay)); }
  // 当たった瞬間は、白いシルエットを重ねる。撃ちつづけても絵が白くつぶれないように、2 コマおきに点滅させ、大きい絵（中ボス・ボス）は、うすくする
  function sprF(g, s, x, y, flash) { var X = Math.round(x - s.ax), Y = Math.round(y - s.ay); g.drawImage(s, X, Y); if (flash > 0 && s.wh && (TT & 3) < 2) { g.globalAlpha = s.width > 50 ? 0.3 : 0.5; g.drawImage(s.wh, X, Y); g.globalAlpha = 1; } }
  // 細かい層の絵（2 倍の細かさ）を、0.5 倍で描く。置く所は 0.5 ドットきざみ
  function sprH(F, s, x, y) { F.drawImage(s, Math.round(x * 2 - s.ax) / 2, Math.round(y * 2 - s.ay) / 2, s.width / 2, s.height / 2); }

  // ---------------------------------------------------------------- 帝国の機械の色（本編の機兵・ドローンと同じ表）
  //   A B C D = 装甲（明 → 暗）/ k j = 骨組み / K = ふち / W = 光 / O o Y = 橙 / R P = 赤い目 / r q c = 紅の旗 / G g = 金 / E e T = シアンの目
  //   N M m n = ドローンの体 / H s S = 鉄 / F f L = 噴射の桃色 / u = 回るプロペラ（半透明）
  var MP = {
    K: '#160d2a', k: '#241e50', j: '#3e377c', A: '#ebe6fb', B: '#b2aadc', C: '#7b72b6', D: '#544c8e', W: '#ffffff',
    O: '#f8b430', o: '#c07818', Y: '#ffe9a0', R: '#ff2036', P: '#ff7a86', r: '#a00a1e', q: '#6a0614', c: '#d83a4e',
    G: '#ffd36a', g: '#b8862a', E: '#37e6ff', e: '#e8fdff', T: '#1a8fb0', M: '#9d97c4', N: '#cfc9e4', m: '#6a6498', n: '#2c2752',
    S: '#2e2c44', s: '#4c4a66', H: '#8482a0', F: '#ff4fb0', f: '#ff9ad8', L: '#ffd0ec', u: '#cfc9e470'
  };
  var SH = { W: 'A', A: 'B', B: 'C', C: 'D', N: 'M', M: 'm', G: 'g', Y: 'O', O: 'o', H: 's', s: 'S' };      // 右半分を 1 段暗く
  var SH1 = { W: 'A', A: 'C', C: 'D', G: 'g' };      // 右半分は、ふちと明るい所だけ暗く（平らな甲板・翼）
  var ARM = ['#ffffff', '#ebe6fb', '#b2aadc', '#7b72b6', '#544c8e', '#3e377c', '#241e50'];      // 装甲の明るい順（tone 用）

  // 砲塔（上から。n 方向ぶん）。砲身を線で引き、台（dome の行）を重ねてから、ふちを付ける。
  //   0 番 = 右向き。番号が増えると時計まわり（y は下向きなので、n = 16 なら 4 番 = 下向き）。len = 砲身の長さ（中心から）、gap = 2 連の砲身の間（0 = 1 本）
  function gunSet(n, dome, len, gap, pal) {
    var out = [], S = (Math.ceil(len) + 2) * 2 + 1, c = (S - 1) / 2, i, k, t, D = px(dome, pal || MP, 'dome');
    for (i = 0; i < n; i++) {
      var a = i * TAU / n, cs = Math.cos(a), sn = Math.sin(a), b = buf(S, S), nx = -sn, ny = cs, up = nx + ny < 0 ? 1 : -1;
      var offs = gap ? [-gap / 2, gap / 2] : [0];
      for (k = 0; k < offs.length; k++) for (t = 1; t <= len; t += 0.5) {
        var bx = c + cs * t + nx * offs[k], by = c + sn * t + ny * offs[k], tip = t > len - 1.2;
        put(b, Math.round(bx - nx * 0.5 * up), Math.round(by - ny * 0.5 * up), col(tip ? MP.k : MP.C));      // 右下の側（暗い）
        put(b, Math.round(bx + nx * 0.5 * up), Math.round(by + ny * 0.5 * up), col(tip ? MP.j : MP.A));      // 左上の側（明るい）
      }
      stamp(b, D, Math.round(c - (D.w - 1) / 2), Math.round(c - (D.h - 1) / 2));
      b = rim(b); b.ax = c + 1.5; b.ay = c + 1.5; out.push(b);
    }
    return out;
  }

  // こげ跡を n 個足す（傷ついた船体・こわれた残がい）。rg = 固定の乱数（毎回同じ絵にする）
  function burnt(b, n, rg) {
    var o = copy(b), ramp = [MP.S, MP.s, '#1c1830'], s, x, y;
    for (s = 0; s < n; s++) {
      var bx = 3 + rg() * (b.w - 6), by = 3 + rg() * (b.h - 6), br = 1.6 + rg() * Math.min(3.6, b.w / 9);
      for (y = Math.floor(by - br - 1); y <= by + br + 1; y++) for (x = Math.floor(bx - br - 1); x <= bx + br + 1; x++) {
        var d = Math.hypot(x - bx, y - by) + (rg() - 0.5) * 1.6; if (d > br || al(o, x, y) < 128) continue;
        put(o, x, y, col(d < br * 0.45 ? ramp[2] : d < br * 0.8 ? ramp[0] : ramp[1]));
        if (d < br * 0.3 && rg() < 0.25) put(o, x, y, col(MP.o));
      }
    }
    return o;
  }
  // こわれた残がい（装甲の色を 2 段暗くして、こげ跡を足す）
  function wreckOf(b, seed) { return burnt(tone(b, ARM, 2), Math.max(2, Math.round(b.w * b.h / 70)), R.rng(seed)); }

  function buildFoes() {
    var i, b, rows;
    // ---- drone（13x13 ＋ ふち）: 4 つの回るプロペラ。4 コマ
    var body = px([
      '.............',
      '.............',
      '......F......',
      '.....MMM.....',
      '....NNNMM....',
      '...MNWNMMm...',
      '...MNNMMMm...',
      '...MMnnnmm...',
      '....MnEnm....',
      '.....nnn.....',
      '.............',
      '.............',
      '.............'], MP, 'drone');
    var rotor = [
      ['.mmm.', 'muuum', 'NNHNN', 'muuum', '.mmm.'],
      ['.mmm.', 'mNuum', 'muHum', 'muuNm', '.mmm.'],
      ['.mNm.', 'muNum', 'muHum', 'muNum', '.mNm.'],
      ['.mmm.', 'muuNm', 'muHum', 'mNuum', '.mmm.']];
    SP.drone = [];
    for (i = 0; i < 4; i++) {
      b = buf(13, 13); var rt = px(rotor[i], MP, 'rotor'), rt2 = px(rotor[(4 - i) % 4], MP, 'rotor');
      stamp(b, rt, 0, 0); stamp(b, rt2, 8, 0); stamp(b, rt2, 0, 8); stamp(b, rt, 8, 8); stamp(b, body, 0, 0);
      if (i % 2) put(b, 6, 2, col(MP.L));
      SP.drone.push(cv(rim(b), { wh: 1, sh: 1 }));
    }
    // ---- jet（17x18 ＋ ふち）: デルタ翼。機首は下。まっすぐ・右へ傾く・左へ傾く × 噴射 2 コマ
    rows = mir([
      '......kk.',
      '.....CBBk',
      '.A...CABC',
      '.AC..BABC',
      '.ABCCBAAC',
      'ABBBBBAAC',
      'ArrBBBAAB',
      '.CBBBBAAB',
      '..CCBBAAB',
      '....CBAAB',
      '.....CAAB',
      '.....CAkk',
      '......AkE',
      '......BkE',
      '......CAk',
      '.......AB',
      '.......CB',
      '........C'], SH, true);
    var flame = [px(['.F', 'FF', 'Ff', 'LL'], MP, 'flame'), px(['..', 'F.', 'fF', 'WL'], MP, 'flame')];
    function jet(rr) {
      var o = [];
      for (var f = 0; f < 2; f++) { var q = pad(rim(px(rr, MP, 'jet')), 0, 3, 0, 0); stamp(q, flame[f], 7, 0); stamp(q, flipX(flame[f]), 10, 0); o.push(cv(q, { wh: 1, sh: 1 })); }
      return o;
    }
    SP.jet = { s: jet(rows), r: jet(squeeze(rows, 8, 0.88, 0.6, null, SH)), l: jet(squeeze(rows, 8, 0.6, 0.88, SH, null)) };
    // ---- carrier（38x28 ＋ ふち）: 4 発の大きな輸送機。帝国の紋。プロペラ 2 コマ
    rows = mir([
      '.................CA',
      '.................BA',
      '..........CCCCCCCBA',
      '.........CABBBBBBBA',
      '.........CABrrrBBBA',
      '..........CCCCCCDBA',
      '................CBA',
      '...............CBAA',
      '...............CBAA',
      '......CCCCCCCCCBBAA',
      '..CCCCAAAAAAAAABBAA',
      'CCAAABBBBBBBBBBBAAG',
      'CABBBBBBBBBBBBBBAGr',
      'CABrBBBBBBBBBBBBAGr',
      'CABrBCCCBBBCCCBBAAG',
      'CABBBCABCBBCABCBBAA',
      'DCCCCCABCCCCABCCBAA',
      '.....CABC..CABC.BAA',
      '.....CkkC..CkkC.BAA',
      '......HH....HH..BAA',
      '................BAA',
      '................BAA',
      '................BAk',
      '................BkE',
      '................CkE',
      '.................Bk',
      '.................CB',
      '..................C'], SH1, false);
    var prop = [px(['NNHHNN'], MP, 'prop'), px(['uNHHNu'], MP, 'prop')];
    SP.carrier = [];
    for (i = 0; i < 2; i++) {
      b = rim(px(rows, MP, 'carrier'));
      [5, 11, 23, 29].forEach(function (x, n) { stamp(b, prop[(i + n) % 2], x, 20); });
      SP.carrier.push(cv(b, { wh: 1, sh: 1 }));
    }
    // ---- boat（16x32 ＋ ふち）: 警備艇。へさきは下。砲塔は別（自機を向く）
    rows = mir([
      '..CCCCCC',
      '.CBBBBBB',
      '.CBDDDDD',
      'CABDkkkk',
      'CABDkssk',
      'CABDDDDD',
      'CABAAAAA',
      'CABABBBB',
      'CABABnnn',
      'CABABBBB',
      'CABABBBB',
      'CABABEEn',
      'CABACCCC',
      'CABBBBBB',
      'CABrrrrr',
      'CABqqqqq',
      'CABBBBBB',
      'CABBBDDD',
      'CABBDkkk',
      'CABBDkkk',
      'CABBDkkk',
      '.CABBDDD',
      '.CABBBBB',
      '.CABBBBB',
      '..CABBBB',
      '..CABBBB',
      '...CABBB',
      '...CABBB',
      '....CABB',
      '.....CAB',
      '......CA',
      '.......C'], SH1, false);
    SP.boat = cv(rim(px(rows, MP, 'boat')), { wh: 1, sh: 1 });
    SP.boatWreck = cv(rim(wreckOf(px(rows, MP, 'boat'), 31)));
    var domeS = ['.BBB.', 'BAABC', 'BARCD', 'BBCCD', '.CDD.'];
    SP.boatGun = cvs(gunSet(16, domeS, 6, 0), { wh: 1 });
    // ---- mine（11x11 ＋ ふち）: 機雷。とげ・赤い灯（2 コマで点滅）
    var mine = [
      '.....H.....',
      '..H..s..H..',
      '...sSSSs...',
      '..sSHsSSs..',
      '..SHssSSS..',
      'HsSsSRSSSsH',
      '..SSSSSSk..',
      '..sSSSSks..',
      '...sSkks...',
      '..H..s..H..',
      '.....H.....'];
    b = px(mine, MP, 'mine'); SP.mine = [cv(rim(b), { wh: 1 })];
    b = copy(b); put(b, 5, 5, col('#ffffff')); put(b, 4, 5, col(MP.P)); put(b, 6, 5, col(MP.P)); put(b, 5, 4, col(MP.P)); put(b, 5, 6, col(MP.P));
    SP.mine.push(cv(rim(b), { wh: 1 }));
    // 機雷のまわりのさざ波（3 コマ。広がりながら、まばらになる）
    SP.ripple = [0, 1, 2].map(function (f) {
      return cv(paint(21, 21, function (x, y) {
        var dx = x - 10, dy = (y - 10) * 1.25, d = Math.sqrt(dx * dx + dy * dy), a = Math.atan2(dy, dx), r = 6.4 + f * 1.4;
        if (Math.abs(d - r) > 0.55) return null;
        return Math.sin(a * (5 + f) + f * 2.1) > -0.1 + f * 0.3 ? [216, 240, 255, 200 - f * 50] : null;
      }));
    });
    // ---- turret（14x14 ＋ ふち）: 陸の砲台。八角の台と、回る 2 連の砲塔
    b = px([
      '....CCCCCC....',
      '..CCAAAAABCC..',
      '.CAABBBBBBBDC.',
      '.CABBDDDDBBDC.',
      'CABBDkkkkDBBDC',
      'CABDkjjjjkDBDC',
      'CABDkjjjjkDBDC',
      'CABDkjjjjkDBDC',
      'CABDkjjjjkDBDC',
      'CABBDkkkkDBBDC',
      '.CBBBDDDDBBDC.',
      '.CDBBBBBBBDDC.',
      '..CCDDDDDDCC..',
      '....CCCCCC....'], MP, 'turret');
    [[2, 2], [11, 2], [2, 11], [11, 11]].forEach(function (q) { put(b, q[0], q[1], col(MP.O)); });
    SP.turret = cv(shade(rim(b), 2, 2, 90), { wh: 1 });
    SP.turretWreck = cv(shade(rim(wreckOf(b, 47)), 2, 2, 90));
    var domeM = ['..BBB..', '.BAABC.', 'BAWABCC', 'BAArBCD', 'BBBBCCD', '.CCCDD.', '..DDD..'];
    SP.turretGun = cvs(gunSet(16, domeM, 8, 3), { wh: 1 });
    // ---- tank（14x16 ＋ ふち）: 戦車。キャタピラ 3 コマ、砲塔は別
    var tank = [
      'SsS.CCCCCC.SsS',
      'SsS.CBBBBC.SsS',
      'SsSCBAAAABCSsS',
      'SsSCAkkkkBCSsS',
      'SsSCAkjjkBCSsS',
      'SsSCABBBBBCSsS',
      'SsSCABBBBBDSsS',
      'SsSCABDDBBDSsS',
      'SsSCABDDBBDSsS',
      'SsSCABBBBBDSsS',
      'SsSCABBBBBDSsS',
      'SsSCABrrBBDSsS',
      'SsSCBBBBBDDSsS',
      'SsS.CBBBBD.SsS',
      'SsS.CDDDDD.SsS',
      'SsS........SsS'];
    SP.tank = [0, 1, 2].map(function (f) {
      var t = px(tank, MP, 'tank'), y;
      for (y = 0; y < 16; y++) if ((y + f) % 3 === 0) { put(t, 0, y, col(MP.s)); put(t, 1, y, col(MP.H)); put(t, 2, y, col(MP.s)); put(t, 11, y, col(MP.s)); put(t, 12, y, col(MP.H)); put(t, 13, y, col(MP.S)); }
      return cv(shade(rim(t), 2, 2, 90), { wh: 1 });
    });
    SP.tankGun = cvs(gunSet(16, domeM, 9, 0), { wh: 1 });
    SP.tankWreck = cv(shade(rim(wreckOf(px(tank, MP, 'tank'), 59)), 2, 2, 90));
    // 砲口の火（2 コマ）
    SP.mflash = [cv(px(['..Y..', '.YWY.', 'YWWWY', '.YWY.', '..Y..'], MP, 'mflash')), cv(px(['.....', '..O..', '.OYO.', '..O..', '.....'], MP, 'mflash'))];
  }

  // ---------------------------------------------------------------- 文字のます目（大きい絵を、式と文字の行を混ぜて組む）
  function grid(w, h) { var g = [], y, x; for (y = 0; y < h; y++) { g.push([]); for (x = 0; x < w; x++) g[y].push('.'); } return g; }
  function gset(g, x, y, ch) { if (y >= 0 && y < g.length && x >= 0 && x < g[0].length) g[y][x] = ch; }
  function gget(g, x, y) { return y >= 0 && y < g.length && x >= 0 && x < g[0].length ? g[y][x] : '.'; }
  // 行を重ねる（'.' は透明、'_' は消す）
  function gstamp(g, rows, x0, y0) { rows.forEach(function (r, y) { for (var x = 0; x < r.length; x++) { var ch = r.charAt(x); if (ch !== '.') gset(g, x0 + x, y0 + y, ch === '_' ? '.' : ch); } }); }
  function grows(g) { return g.map(function (r) { return r.join(''); }); }

  // ---------------------------------------------------------------- 中ボス「帝国装甲艇 トリトン」（48x64 ＋ ふち。へさきは下）
  //   三つまた（トリトン）の名前のとおり、3 つの船体を甲板でつないだ形。まん中の船体に艦橋・煙突・旗、へさきと左右の船体に砲塔（合わせて 3 つ）。
  //   絵のまん中 = (24, 32)。砲塔の位置は本体の弾の出どころに合わせる: へさき (0, +20)、左右 (±16, +10)
  var TRI_GUNS = [[0, 20], [-16, 10], [16, 10]];
  function buildTriton() {
    var g = grid(49, 64), x, y, i;
    function hull(cx, y0, yb, y1, hw) {      // 船体 1 つ: とも（上）は角を落とし、へさき（下）はとがらせる
      for (y = y0; y <= y1; y++) {
        var half = y < yb ? hw - Math.max(0, 2 - (y - y0)) * 0.8 : hw * (1 - Math.pow((y - yb) / (y1 - yb + 0.5), 1.7));
        for (x = 0; x < 49; x++) {
          var e = half - Math.abs(x + 0.5 - cx); if (e < 0) continue;
          var left = x + 0.5 < cx, top = y - y0 < 1, ch;
          if (e < 1 || top) ch = left || top ? 'C' : 'D';      // 船べり
          else if (e < 2) ch = left ? 'A' : 'C';               // ふちの光と影
          else ch = (y - y0) % 9 === 8 ? 'C' : 'B';            // 甲板（板の継ぎ目）
          if (e >= 2.4 && e < 3.4 && (y - y0) % 9 === 4) ch = left ? 'A' : 'C';      // びょう
          gset(g, x, y, ch);
        }
      }
    }
    // 3 つの船体をつなぐ甲板（1 段低い。暗い装甲）
    for (y = 13; y <= 36; y++) for (x = 10; x < 39; x++) {
      var cut = (y < 15 ? 15 - y : y > 33 ? y - 33 : 0) * 2;
      if (x < 10 + cut || x >= 39 - cut) continue;
      gset(g, x, y, y === 13 ? 'C' : y >= 35 ? 'j' : y > 31 && (x + y) % 4 < 2 ? 'o' : y > 31 ? 'k' : 'D');
    }
    hull(8.5, 8, 36, 53, 6.5); hull(40.5, 8, 36, 53, 6.5); hull(24.5, 1, 40, 63, 9.5);
    // へさきの甲板: 紅の帯に金の紋
    for (y = 37; y <= 44; y++) for (x = 16; x < 33; x++) { var c0 = gget(g, x, y); if (c0 === 'B' || (c0 === 'C' && x > 17 && x < 31)) gset(g, x, y, y === 37 ? 'c' : y === 44 ? 'q' : 'r'); }
    gstamp(g, ['.GGG.', 'GGrGG', 'GrrrG', 'GGrGG', '.GGG.'], 22, 38);
    // 煙突（まん中の船体のうしろ）
    gstamp(g, ['..CCCCC..', '.CAAABBC.', 'CAkkkkkDC', 'CAkoOOkDC', 'CBkOOokDC', 'CBkkkkkDC', '.CBDDDDC.', '..CCCCC..'], 20, 6);
    // 艦橋（2 段。前の窓はシアン）
    var house = ['.CCCCCC', 'CAAAAAA'], k;
    for (k = 0; k < 14; k++) house.push('CABBBBB');
    house.push('CADDDDD'); house.push('.kkkkkk');
    gstamp(g, mir(house, SH1, true), 18, 16);
    gstamp(g, mir(['.CCCC', 'CAAAA', 'CAWAA', 'CABBB', 'CABjj', 'CABjE', 'CABBB', 'CABBB', 'CnnnE', 'CnEEn', '.kkkk'], SH1, true), 20, 21);
    gstamp(g, ['.H.', 'HWH', '.H.', '.s.'], 23, 17);      // マストとレーダー
    // 左右の船体: 機関のふたと排気口、紅の帯
    [5, 37].forEach(function (x0) {
      gstamp(g, ['CAAAAAC', 'CkkkkkC', 'CkjjjkC', 'CkkkkkC', 'CkjjjkC', 'CkkkkkC', 'CDDDDDC'], x0, 11);
      gstamp(g, ['ccccccc', 'rrrrrrr', 'qqqqqqq'], x0, 21); gstamp(g, ['OkOkOkO'], x0, 27);
    });
    // 砲塔の台（3 つ）
    var ring = ['..CCCCC..', '.CDDDDDC.', 'CDkkkkkDC', 'CDkjjjkDC', 'CDkjjjkDC', 'CDkjjjkDC', 'CDkkkkkDC', '.CDDDDDC.', '..CCCCC..'];
    TRI_GUNS.forEach(function (q) { gstamp(g, ring, 24 + q[0] - 4, 32 + q[1] - 4); });
    var base = px(grows(g), MP, 'triton'), rg = R.rng(4107);
    // こわれていく絵（体力が減ると、こげ跡がふえる）: 0 = 無傷、1 = 半分、2 = あと少し
    var d1 = burnt(base, 5, rg), d2 = burnt(d1, 8, rg);
    SP.triton = [cv(rim(base), { wh: 1, sh: 1 }), cv(rim(d1), { wh: 1 }), cv(rim(d2), { wh: 1 })];
    SP.tritonWreck = cv(rim(tone(burnt(d2, 10, rg), ARM, 2)));
    var domeL = ['..CBBBC..', '.BAAABBC.', 'CAAWABBCD', 'BAAABBCCD', 'BABrRBCCD', 'BBBBBCCDD', 'CBCCCCDDD', '.CCDDDDD.', '..DDDDD..'];
    SP.triGun = cvs(gunSet(16, ['..BBB..', '.BAABC.', 'BAWABCC', 'BAArBCD', 'BBBBCCD', '.CCCDD.', '..DDD..'], 9, 3), { wh: 1 });
    SP.bossGun = cvs(gunSet(16, domeL, 10, 4), { wh: 1 });
    // こわれた砲塔の跡
    SP.gunDead = cv(rim(px(['...kkkkk...', '..kSSsSSk..', '.kSskkksSk.', 'kSskKKKksSk', 'kSkKKoKKkSk', 'ksKKoOKKKsk', 'kSkKKKKKkSk', 'kSskKKKksSk', '.kSskkksSk.', '..kSSSSSk..', '...kkkkk...'], MP, 'gunDead')));
    // 旗（紅に金。2 コマではためく）
    SP.flag = [cv(rim(px(['Hrrrrr.', 'HrGGrrr', 'HrGGrrr', 'Hqqqqq.', 'H......', 'H......'], MP, 'flag'))), cv(rim(px(['Hrrrr..', 'HrGGrrr', 'HrGGrr.', 'H.qqqqq', 'H......', 'H......'], MP, 'flag')))];
  }

  // ---------------------------------------------------------------- ボス「帝国機亀 アスピドケロン」
  //   甲羅 = 104x92 のだ円（六角の装甲板・真鍮のふち・まん中に帝国の紋）。頭は下（自機のほう）。ひれ 4 つ。砲台 4 つ。
  var SHELL = { W: 104, H: 92, a: 51.5, b: 45.5 };
  var JADE = ['#c8f6e0', '#8fdcbc', '#58b094', '#3a8674', '#285e5e', '#1a3e48', '#0e2430'];      // 甲羅の板（明 → 暗）。最後は継ぎ目
  var BRASS = ['#fff2b8', '#f0cc68', '#c49432', '#8a601c', '#523410'];                          // 真鍮（明 → 暗）
  function hexCell(x, y, S) {      // 六角のます目（上と下が平らな向き）。返すのは [q, r, 中心 x, 中心 y, 継ぎ目までの距離]
    var q = (2 / 3 * x) / S, r = (-1 / 3 * x + Math.sqrt(3) / 3 * y) / S, s = -q - r;
    var rq = Math.round(q), rr = Math.round(r), rs = Math.round(s), dq = Math.abs(rq - q), dr = Math.abs(rr - r), ds = Math.abs(rs - s);
    if (dq > dr && dq > ds) rq = -rr - rs; else if (dr > ds) rr = -rq - rs;
    var cx = S * 1.5 * rq, cy = S * Math.sqrt(3) * (rr + rq / 2), dx = x - cx, dy = y - cy;
    return [rq, rr, cx, cy, S * Math.sqrt(3) / 2 - Math.max(Math.abs(dy), Math.abs(0.866 * dx + 0.5 * dy), Math.abs(0.866 * dx - 0.5 * dy))];
  }
  function hash2(a, b) { var n = Math.sin(a * 127.1 + b * 311.7) * 43758.5453; return n - Math.floor(n); }
  function buildBoss() {
    var W = SHELL.W, H = SHELL.H, a = SHELL.a, bb = SHELL.b, cx = W / 2, cy = H / 2, HS = 8.6;
    var crest = px([
      '.....ggggg.....',
      '...ggrrrrrgg...',
      '..grrrrrrrrrg..',
      '.grrrrrGrrrrrg.',
      '.grrrrGGGrrrrg.',
      'grrrrGGGGGrrrrg',
      'grrrGGGrGGGrrrg',
      'grrGGGrrrGGGrrg',
      'grrrGGGrGGGrrrg',
      'grrrrGGGGGrrrrg',
      '.grrrrGGGrrrrg.',
      '.grrrrrGrrrrrg.',
      '..grrrrrrrrrg..',
      '...ggrrrrrgg...',
      '.....ggggg.....'], MP, 'crest');
    function rho(x, y) { var dx = (x + 0.5 - cx) / a, dy = (y + 0.5 - cy) / bb; return Math.pow(Math.pow(Math.abs(dx), 2.25) + Math.pow(Math.abs(dy), 2.25), 1 / 2.25); }
    // broken = こわれた板（中の骨組みが見える）の決め方。phase 0 は無し
    function shell(phase) {
      var b = paint(W, H, function (x, y) {
        var p = rho(x, y); if (p > 1) return null;
        var dx = x + 0.5 - cx, dy = y + 0.5 - cy, lit = dx * 0.9 + dy < 0;
        if (p > 0.875) {      // 真鍮のふち: 区切りと、びょう
          var th = (Math.atan2(dy / bb, dx / a) / TAU + 1) * 30, fr = th - Math.floor(th);
          if (fr < 0.09) return BRASS[4];
          if (p > 0.965) return lit ? BRASS[1] : BRASS[4];
          if (p < 0.9) return lit ? BRASS[4] : BRASS[2];
          if (Math.abs(fr - 0.55) < 0.12 && Math.abs(p - 0.93) < 0.016) return BRASS[0];
          return lit ? BRASS[2] : BRASS[3];
        }
        var cd = Math.hypot(dx, dy);
        if (cd < 11.4) { if (cd > 9.4) return dx + dy < 0 ? BRASS[1] : BRASS[3]; return MP.r; }      // まん中の紋の台
        if (cd < 12.4) return JADE[6];
        var h = hexCell(dx, dy, HS), ex = h[2] / a, ey = h[3] / bb, ez = Math.sqrt(Math.max(0, 1 - ex * ex - ey * ey));
        var lum = ex * -0.5 + ey * -0.62 + ez * 0.62, t = lum > 0.66 ? 1 : lum > 0.42 ? 2 : lum > 0.12 ? 3 : 4, hv = hash2(h[0], h[1]);
        if (hv < 0.22) t++;
        if (phase && hv > (phase > 1 ? 0.72 : 0.9) && Math.hypot(h[2], h[3]) > 16) {      // こわれた板: 暗い穴に、骨組みと赤い火
          if (h[4] < 1.1) return JADE[6];
          var hh = hash2(x * 3.1 + h[0], y * 2.7 + h[1]);
          return hh > 0.86 ? '#ff7a20' : hh > 0.7 ? '#b02414' : (x + y) % 4 === 0 ? '#3a3248' : '#1a1424';
        }
        if (h[4] < 0.9) return JADE[6];
        if (h[4] < 2.3) return JADE[clamp(t + ((x + 0.5 - cx - h[2]) * 0.9 + (y + 0.5 - cy - h[3]) < 0 ? -1 : 1), 0, 5)];
        return JADE[clamp(t, 0, 5)];
      });
      stamp(b, crest, Math.round(cx - 7.5), Math.round(cy - 7.5));
      // 砲台の台（真鍮の輪）
      BOSS_GUNS.forEach(function (q) {
        for (var y = -7; y <= 7; y++) for (var x = -7; x <= 7; x++) { var d = Math.hypot(x, y); if (d > 7.2) continue; put(b, Math.round(cx + q[0] + x - 0.5), Math.round(cy + q[1] + y - 0.5), col(d > 5.8 ? (x + y < 0 ? BRASS[1] : BRASS[3]) : d > 4.8 ? JADE[6] : MP.j)); }
      });
      // ひび（phase 1 から。ふちから中へ、折れ線で）
      if (phase) {
        var rg = R.rng(9017), n = phase > 1 ? 9 : 4, i, s;
        for (i = 0; i < n; i++) {
          var an = rg() * TAU, px0 = cx + Math.cos(an) * a * 0.86, py0 = cy + Math.sin(an) * bb * 0.86, dir = an + PI + (rg() - 0.5), len = 14 + rg() * (phase > 1 ? 26 : 16);
          for (s = 0; s < len; s++) {
            if (s % 4 === 0) dir += (rg() - 0.5) * 1.5;
            px0 += Math.cos(dir); py0 += Math.sin(dir);
            if (rho(Math.round(px0), Math.round(py0)) > 0.86 || Math.hypot(px0 - cx, py0 - cy) < 13) break;
            put(b, Math.round(px0), Math.round(py0), col(phase > 1 && s % 3 === 1 ? '#ff6a20' : '#0a1620'));
            if (rg() < 0.35) put(b, Math.round(px0) + 1, Math.round(py0), col('#0a1620'));
          }
        }
      }
      return b;
    }
    var s0 = shell(0);
    SP.shell = [cv(rim(s0, '#0a1420'), { wh: 1, sh: 1 }), cv(rim(shell(1), '#0a1420'), { wh: 1 }), cv(rim(shell(2), '#0a1420'), { wh: 1 })];
    // 継ぎ目の赤い光（phase 2 で、明滅させて重ねる）
    SP.shellGlow = cv(paint(W, H, function (x, y) {
      var p = rho(x, y); if (p > 0.875 || Math.hypot(x + 0.5 - cx, y + 0.5 - cy) < 12.4) return null;
      var h = hexCell(x + 0.5 - cx, y + 0.5 - cy, HS); return h[4] < 0.9 ? [255, 70, 30, 255] : h[4] < 1.7 ? [255, 40, 40, 90] : null;
    }));
    SP.shell[0].ax = SP.shell[1].ax = SP.shell[2].ax = W / 2 + 1; SP.shellGlow.ax = W / 2; SP.shellGlow.ay = H / 2;
    // 頭（26x26。上の 8 行は首で、甲羅の下にかくれる）。2 コマ: 口を閉じた・開いた
    var headTop = [
      '.......CBBBBB',
      '......CBAAAAA',
      '.....CBAABBBB',
      '....CBAABBBBB',
      '...CBAABBBBBB',
      '..CBAABBBBBBB',
      '.CBAABBBjjBBB',
      '.CAABBBjRRjBB',
      'CBAABBBjRPjBB',
      'CBABBBBBjjBBB',
      'CBABBBBBBBBBB',
      'CBABBBBGGGGGG'];
    var jawShut = [
      'CBABBDkkkkkkk',
      'CBABBDGkGkGkG',
      '.CBBBDkkkkkkk',
      '.CBBBBDDDDDDD',
      '..CBBBBBBBBBB',
      '..CCBBBBBBBBB',
      '...CCBBBBBBBB',
      '....CCDDDDDDD',
      '......CCCCCCC',
      '.............',
      '.............',
      '.............',
      '.............',
      '.............'];
    var jawOpen = [
      'CBABDkkkkkkkk',
      'CBABDGkGkGkGk',
      'CBABDkkqqrrrr',
      '.CBBDkqrrROOO',
      '.CBBDkqrROOYY',
      '.CBBDkqrrROOO',
      '..CBDkkqqrrrr',
      '..CBDGkGkGkGk',
      '..CBBDkkkkkkk',
      '...CBBDDDDDDD',
      '...CCBBBBBBBB',
      '....CCBBBBBBB',
      '.....CCDDDDDD',
      '.......CCCCCC'];
    SP.head = [cv(rim(px(mir(headTop.concat(jawShut), SH, false), MP, 'head')), { wh: 1, sh: 1 }), cv(rim(px(mir(headTop.concat(jawOpen), SH, false), MP, 'head2')), { wh: 1 })];
    // ひれ（式で作る。付け根のまわりに 7 段の角度）。len = 長さ、wid = 幅
    function flipper(len, wid, ang) {
      var S = Math.ceil(len) * 2 + 6, c = S / 2, cs = Math.cos(ang), sn = Math.sin(ang);
      var b = paint(S, S, function (x, y) {
        var dx = x + 0.5 - c, dy = y + 0.5 - c, u = dx * cs + dy * sn, v = -dx * sn + dy * cs; if (u < -1 || u > len) return null;
        var t = clamp(u / len, 0, 1), half = wid * (0.34 + 0.66 * Math.sin(PI * Math.pow(t, 0.62))) * (t > 0.86 ? Math.sqrt(Math.max(0, (1 - t) / 0.14)) : 1), e = half - Math.abs(v);
        if (e < 0) return null;
        var lit = (-sn * (v > 0 ? 1 : -1)) * 0.9 + (cs * (v > 0 ? 1 : -1)) < 0;      // その側のふちが左上を向くか
        if (e < 1.3) return lit ? BRASS[1] : BRASS[3];
        if (u < 2.4) return BRASS[2];
        if (Math.abs((u % 6.5) - 3) < 0.55) return JADE[5];
        return JADE[lit ? (e < 2.6 ? 1 : 2) : (e < 2.6 ? 4 : 3)];
      });
      b = rim(b, '#0a1420'); b.ax = c + 1; b.ay = c + 1; return b;
    }
    // 4 つのひれ: [付け根の x, y（甲羅のまん中から）, 向き（ラジアン）, 長さ, 幅]。前（下）の 2 つが大きい
    SP.flip = FLIPS.map(function (q) { var o = []; for (var i = -3; i <= 3; i++) o.push(cv(flipper(q[3], q[4], q[2] + i * 0.11), { sh: 1 })); return o; });
  }
  var BOSS_GUNS = [[-30, -16], [30, -16], [-26, 20], [26, 20]];
  var FLIPS = [[-40, 26, PI * 0.80, 25, 7.5], [40, 26, PI * 0.20, 25, 7.5], [-42, -22, PI * 1.14, 19, 6], [42, -22, -PI * 0.14, 19, 6]];

  // ---------------------------------------------------------------- 細かい層の絵（2 倍の細かさ）: マンタ・背の 3 人・たまりん
  // マンタの色（明 → 暗）。青い海にも夜明けの海にもとけないよう、海より紫に寄せて、前のふちを明るくする
  var MANTA = ['#dce8ff', '#8ea6f4', '#5670d2', '#3c4eaa', '#2a3478', '#1c2152'];
  // マンタ 1 コマ（96x68）。fl = はばたき 0〜3（0・2 = 中、1 = 上げた、3 = 下げた）、bk = 傾き -2〜2（+ = 右へ動いている = 右の翼が下がる）
  //   基準の点 = 背のまん中（当たる点）。頭は上
  function mantaBuf(fl, bk) {
    var W = 96, H = 68, CX = 48, up = [0, 1, 0, -1][fl], x, y;
    var sc = [1 - 0.11 * Math.abs(up) - (bk < 0 ? -bk * 0.11 : bk * 0.03), 1 - 0.11 * Math.abs(up) - (bk > 0 ? bk * 0.11 : -bk * 0.03)];      // 左・右の翼の、横の縮み
    var b = paint(W, H, function (x, y) {
      var u = x + 0.5 - CX, v = y + 0.5 - 2, side = u < 0 ? 0 : 1, a = Math.abs(u), A = a <= 9 ? a : 9 + (a - 9) / sc[side];
      var wt = A > 9 ? (A - 9) / 37 : 0, V = v + up * 2.4 * wt * wt - (side ? bk : -bk) * 1.3 * wt * wt, hw = -1;
      if (v > 51) {      // 尾（はばたきに合わせて、少しゆれる）
        var tx = u + bk * (v - 51) * 0.22 - [0, 0.5, 0, -0.5][fl] * (v - 51) * 0.12;
        return Math.abs(tx) < (v < 56 ? 1.7 : v < 62 ? 1.1 : 0.6) && v < 65.5 ? MANTA[v < 56 ? 3 : 4] : null;
      }
      if (V >= 5 && V <= 31) hw = 9 + 37 * Math.pow((V - 5) / 26, 0.62);
      else if (V > 31 && V <= 51) hw = 4.5 + 41.5 * Math.pow(1 - (V - 31) / 20, 1.9);
      // 頭の両わきの、前へのびるひれ
      var lobe = v < 9.5 && Math.abs(a - (7.6 + (9 - v) * 0.1)) < 2.7 * Math.sqrt(Math.max(0, 1 - Math.pow((v - 4.8) / 4.8, 2)));
      if (lobe && !(hw > 0 && A < hw && V > 7)) return a - (7.6 + (9 - v) * 0.1) < -0.9 ? MANTA[3] : v < 2 ? MANTA[0] : MANTA[1];
      if (hw < 0 || A >= hw) return null;
      if (V < 6.6 && a < 6) return V < 5.9 ? null : MANTA[4];      // 口（前のふちのくぼみ）
      var e = (hw - A) * (A > 9 ? sc[side] : 1), w = A > 9 ? clamp((A - 9) / Math.max(1, hw - 9), 0, 1) : 0, t = 2;
      if (A > 9) {
        if (wt > 0.62) t = 3;
        if (side) t++;                                   // 右の翼は 1 段暗い（光は左上から）
        if (up > 0 && wt > 0.45) t--; else if (up < 0 && wt > 0.4) t++;      // 上げた翼は明るく、下げた翼は暗く
        if (bk && wt > 0.3) t += (side ? 1 : -1) * (bk > 0 ? 1 : -1) * (Math.abs(bk) > 1 ? 1 : 0);
      } else if (a < 2.2 && V > 9 && V < 47) t = 1;      // 背すじの光
      else if (a > 5.5 && u > 0) t = 3;
      if (V <= 31 && e < 2.6) t = e < 1.2 ? 0 : 1;       // 前のふちの光
      else if (V > 31 && e < 2.4) t = 5;                 // 後ろのふちの影
      else if (V > 31 && e < 4.2 && A > 9) t = Math.max(t, 4);
      t = clamp(t, 0, 5);
      // 肩の白いもよう（左右 2 つずつ）と、翼の点
      var k = side ? 1 : -1, px1 = (A - 16) * 0.9 + (V - 14.5) * 0.44, py1 = -(A - 16) * 0.44 + (V - 14.5) * 0.9;
      if (px1 * px1 / 46 + py1 * py1 / 7.5 < 1) return py1 > 1.2 ? MANTA[1] : MANTA[0];
      var px2 = (A - 31) * 0.86 + (V - 25) * 0.5, py2 = -(A - 31) * 0.5 + (V - 25) * 0.86;
      if (px2 * px2 / 14 + py2 * py2 / 3 < 1) return MANTA[1];
      if (A > 12 && V > 18 && V < 44 && e > 5) { var gx = Math.floor(A / 6), gy = Math.floor(V / 6); if (hash2(gx + k * 7, gy) > 0.62 && Math.abs(A - gx * 6 - 3) < 1 && Math.abs(V - gy * 6 - 3) < 1) return MANTA[Math.max(0, t - 2)]; }
      if (Math.abs(a - 9.6) < 1.1 && Math.abs(V - 9.5) < 1.1) return a > 9.6 ? '#0a0c20' : '#ffffff';      // 目
      return MANTA[t];
    });
    b = rim(b, '#0c0e30'); b.ax = CX + 1; b.ay = 31; return b;
  }

  // 背の 3 人とたまりんの色。背中から見た姿（頭は上 = 進むほう）
  //   紅: H h d = 髪（橙がかった赤）/ P p q = 服（ピンク）　蒼: B b n = 髪（青）/ V v u = 服（紫）/ E = 髪どめ　咲: K k j = 髪（黒）/ N m M = 制服（紺）/ W = えり / r = リボン
  //   S s = 肌 / D = 手ぶくろ・くつ / G g = 金（柄・つば）/ L l w = 大鎌の刃 / C c = 刀の刃
  var RP = {
    H: '#f0683a', h: '#ffa25a', d: '#b83a2a', P: '#e8408c', p: '#ff8ac0', q: '#a82866',
    B: '#2f5cf0', b: '#6a9cff', n: '#10249c', V: '#8a4ac8', v: '#c88aff', u: '#5a2a90', E: '#37e6ff',
    K: '#2a2440', k: '#5a5288', j: '#16122a', N: '#2e3470', m: '#4c54a0', M: '#1c1e48', W: '#f4f4fc', r: '#d8324a',
    S: '#ffd9b8', s: '#e0a888', D: '#2a1438', G: '#f0c050', g: '#9a7028', L: '#ff5ab8', l: '#ffc4e6', w: '#ffffff', C: '#d8f8ff', c: '#58c8f0',
    o: '#160d2a'
  };
  var KURE = [
    '.....h...h.......',
    '....hHh.hHh..h...',
    '..h.hHHhHHHh.hH..',
    '..HhHHHHHHHHHHH..',
    '.hHHHhHHHHHHHHHh.',
    '.HHHhhHHHHHHHdHH.',
    'hHHHhHHHHHHHHddHh',
    '.HHHHHHHHHHHHddH.',
    '.dHHHHHHHHHHddd..',
    '..dHHdHHHdHHddd..',
    '...ddHdHHdHddd...',
    '....ddSSSSSdd....',
    '...pPPPPPPPPPp...',
    '..SpPPPPPPPPPqS..',
    '..SsqPPPPPPPqsS..',
    '...DqPPPPPPPqD...',
    '....qPPPPPPqq....',
    '...PPPPPPPPPPq...',
    '...pPPqPPPqPPq...',
    '....DD.....DD....'];
  var KURE2 = ['......h...h......', '.....hHh.hHh.h...', '...hhHHhHHHh.hH..'];      // 髪のはねが、風でゆれる（上の 3 行だけ替える）
  var AOI = [
    '.................',
    '.....bBBBBBn.....',
    '...bBBBBBBBBBn...',
    '..bBBBbBBBBBBBn..',
    '..BBBbBBEEBBBBn..',
    '.bBBbBBBbBnBBBBn.',
    '.BBBBBBBbBnBBBBn.',
    '.BBBBBBBbBnBBBnn.',
    '.nBBBBBBbBnBBBnn.',
    '..nBBBBBbBnBBnn..',
    '...nnBBBbBnBnn...',
    '....nnSSbBnSn....',
    '...vVVVVbBnVVv...',
    '..SvVVVVbBnVVuS..',
    '..SsuVVVbBnVusS..',
    '...DuVVVbBnVuD...',
    '....uVVVbBnuu....',
    '...VVVVVVbBnVu...',
    '...vVVuVVbBnVu...',
    '....DD...bBnD....',
    '.........bBn.....',
    '..........Bn.....',
    '..........n......'];
  var AOI2 = ['...VVVVVbBnVVu...', '...vVVubBnVVVu...', '....DD.bBn..D....', '......bBn........', '......Bn.........', '......n..........'];      // ポニーテールの先がゆれる（下の 6 行だけ替える）
  var SAKI = [
    '.................',
    '.....jKKKKKj.....',
    '...jKKkkkKKKKj...',
    '..jKKkkKKKKKKKj..',
    '..KKkkKKKKKKKKK..',
    '..KKkKKKKKKKKKK..',
    '..KKKKKKKKKKKKj..',
    '..KKKKKKKKKKKKj..',
    '..jKKKKKKKKKKjj..',
    '..jKKKKKKKKKKjj..',
    '...jjjjjjjjjjj...',
    '...mWrNNNNNrWM...',
    '..SmNNNNNNNNNMS..',
    '..SmNNNNNNNNNMS..',
    '...DmNNNNNNNMD...',
    '....mNNNNNNNM....',
    '...NNNNNNNNNNN...',
    '...mNNMNNMNNMN...',
    '....DD.....DD....'];
  var SAKI2 = ['..jKKKKKKKKKKjj..', '.jjKKKKKKKKKKjj..', '..jjjjjjjjjjjj...'];      // 髪のすそがゆれる（8〜10 行め）
  var SCYTHE = [
    '.gwwww......',
    '.GLlllww....',
    '.G.LLlllw...',
    '.G...LLllw..',
    '.G.....LLlw.',
    '.G......LLw.',
    '.G.......Lw.',
    '.G.......L..',
    '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........', '.G..........',
    '.g..........'];
  var KATANA = ['.......w', '......wC', '......wC', '.....wC.', '.....wC.', '....wC..', '....wC..', '...wC...', '...wC...', '..GGG...', '..g.....', '.g......'];
  var KATANA2 = ['.w.', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'wCc', 'GGG', '.g.', '.g.'];
  // たまりん（玉に乗った子の姿。背中から）: 緑の龍の着ぐるみ・黄色い角・オレンジの玉
  var TP = { G: '#3fb060', g: '#7fe090', D: '#1f7a48', Y: '#ffd23c', y: '#c89010', C: '#fff0c0', O: '#f9a010', L: '#ffd870', o: '#c86408', K: '#102818' };
  var TAMA = [
    '....Y..........Y......',
    '...YY..........YY.....',
    '...Yy..GGGGGG..yY.....',
    '....GGGGGGGGGGGG......',
    '...GGGgGGGGGGGGGG.....',
    '..GGGgGGGCGGGGGGGD....',
    '..GGGGGGGGGGGGGGGD....',
    '..GGGGGGGCGGGGGGDD....',
    '..GGGGGGGGGGGGGGDD....',
    '..DGGGGGGCGGGGGGDD....',
    '...DGGGGGGGGGGGDD.....',
    '....DDGGGCGGGDDD......',
    '...GGGGGGGGGGGGG..GG..',
    '..GGGGGGGCGGGGGGGGGD..',
    '..GgGGGGGGGGGGGGDGD...',
    '..DGGGGGGCGGGGGDD.....',
    '...DGGGGGGGGGGDD......',
    '....OOOOOOOOOOO.......',
    '...OOLLOOOOOOOOo......',
    '...OLLOOOOOOOOOo......',
    '...OOOOOOOOOOOoo......',
    '....OOOOOOOOOoo.......',
    '.....ooooooooo........'];
  // たまりんの竜（頭は下。顔はこちらを向く）: まるい頭・大きな目・額に金の玉・クリーム色の角・小さな翼
  var DP = { G: '#3fbf7f', J: '#8fefb8', D: '#1f8f5f', d: '#14603f', W: '#ffffff', K: '#102818', C: '#ffefc0', c: '#d8b878', O: '#ffd23c', o: '#c89010', R: '#ff9ab8', I: '#b02c14', Y: '#ffb040', m: '#6fdc9c', w: '#c0ffd8', n: '#2f9f6f' };
  var DHEAD = [
    '....C......',
    '...CC......',
    '...Cc..GGGG',
    '..GCcGGJJJJ',
    '.GGGGJJJJJJ',
    '.GJJJJJJJOO',
    'GJJJJJJJJOW',
    'GJJJJJJJJJO',
    'GJJWWWJJJJJ',
    'GJJWKKJJJJJ',
    'GJJWKKJJJJJ',
    'GJJJWWJJJJJ',
    'GJRRJJJJJJK',
    '.GJRJJJJJJJ',
    '.GJJJJJJIII',
    '..GJJJJJIYY',
    '..GGJJJJJII',
    '...GGJJJJJJ',
    '....GGGGGGG',
    '.....DDDDDD'];
  var DBODY = ['.......D', '......DG', '.....DGG', '....DGGG', '...DGGGC', '...GGGGG', '..DGGGGC', '..GGGGGG', '..GGGGGC', '..GGGGGG', '..DGGGGG', '...DGGGG'];
  var DTAIL = ['.CC.....', 'CCGG....', '.GGGd...', '..GGd...', '..GGGd..', '...GGd..', '...GGGd.', '....GGd.'];
  var DWING = [
    '...nnn.............',
    '..nmmmnn...........',
    '.nmwwmmmnn.........',
    'nmwwwwmmmmnnn......',
    'nmwwwwwmmmmmmnnn...',
    '.nmwwwwwmwmmmmmmnnG',
    '.nmmwwwmmwwmmmmmmGG',
    '..nmmwmmnmwwmmmmGGG',
    '..nnmmmn.nmmwmmGGG.',
    '...nnnn...nmmmmGG..',
    '...........nnmmG...',
    '.............nn....'];

  function buildChars() {
    var HI = { hi: 1, wh: 1, sh: 1 }, i, f, g, b;
    // ---- マンタ: 傾き 5 段 × はばたき 4 コマ
    SP.manta = [];
    for (i = -2; i <= 2; i++) { var fr = []; for (f = 0; f < 4; f++) fr.push(cv(mantaBuf(f, i), HI)); SP.manta.push(fr); }
    // ---- 背の 3 人。絵は 33x30、基準の点は体のまん中。武器は別に重ねる
    function person(rows, pal, extra) {      // extra = [[行, x, y], …]（武器。体の左上を (8, 7) として）
      var G2 = grid(38, 34);
      gstamp(G2, rows, 8, 7);
      (extra || []).forEach(function (q) { gstamp(G2, q[0], 8 + q[1], 7 + q[2]); });
      var o = rim(px(grows(G2), pal, 'person')); o.ax = 17.5; o.ay = 18; return o;
    }
    function swapRows(rows, at, rep) { var o = rows.slice(); rep.forEach(function (r, n) { o[at + n] = r; }); return o; }
    var k0 = KURE, k1 = swapRows(KURE, 0, KURE2), a0 = AOI, a1 = swapRows(AOI, 17, AOI2), s0 = SAKI, s1 = swapRows(SAKI, 8, SAKI2);
    // 撃つとき: 紅は大鎌をふり上げ（刃が白く光る）、蒼は刀を前へ突き出す
    var hot = SCYTHE.map(function (r) { return r.split('l').join('w').split('L').join('l'); });
    SP.kurenai = {
      idle: [cv(person(k0, RP, [[SCYTHE, 16, -3]]), HI), cv(person(k1, RP, [[SCYTHE, 16, -3]]), HI)],
      atk: cv(person(k1, RP, [[hot, 16, -7]]), HI), down: null
    };
    SP.aoi = {
      idle: [cv(person(a0, RP, [[KATANA, 13, 3]]), HI), cv(person(a1, RP, [[KATANA, 13, 3]]), HI)],
      atk: cv(person(a0, RP, [[KATANA2, 15, -6]]), HI), down: null
    };
    SP.saki = [cv(person(s0, RP, []), HI), cv(person(s1, RP, []), HI)];
    // 倒れた子: うつぶせ（体を寝かせて、色を落とす）
    function prone(rows, ang) { var o = rot(px(rows, RP, 'prone'), ang), i2; for (i2 = 0; i2 < o.w * o.h; i2++) if (o.d[i2 * 4 + 3]) { o.d[i2 * 4] = o.d[i2 * 4] * 0.72; o.d[i2 * 4 + 1] = o.d[i2 * 4 + 1] * 0.66; o.d[i2 * 4 + 2] = o.d[i2 * 4 + 2] * 0.8; } return rim(o); }
    SP.kurenai.down = cv(prone(KURE, 1.25), HI); SP.aoi.down = cv(prone(AOI, -1.25), HI);
    // ---- たまりん（玉に乗った子の姿）
    b = rim(px(TAMA, TP, 'tama')); SP.tama = cv(b, HI);
    // ---- たまりんの竜: 翼 3 段（広げた → 半分 → たたんだ）× 口を閉じた・開いた。
    //   60x36 で打った絵を 2 倍にして使う（戦場では 60x36 ドット。第3話で二人を乗せた竜なので、マンタより大きい）
    SP.dragon = [];
    [1, 0.72, 0.46].forEach(function (wsc) {
      [0, 1].forEach(function (open) {
        var G2 = grid(60, 36), wing = squeeze(DWING, 18, wsc, 1), wr = wing.map(function (r) { return r.split('').reverse().join(''); });
        gstamp(G2, wing, 4, 5 + Math.round((1 - wsc) * 5)); gstamp(G2, wr, 60 - 4 - 19, 5 + Math.round((1 - wsc) * 5));
        gstamp(G2, DTAIL, 28, 0);
        gstamp(G2, mir(DBODY, { G: 'D', C: 'c' }, false), 22, 6);
        var head = mir(DHEAD, null, false);
        if (!open) head = head.map(function (r, n) { return n >= 14 && n <= 16 ? r.replace('IIIIII', 'JKKKKJ').replace('IYYYYI', 'JJJJJJ').replace('IIII', 'JJJJ') : r; });
        // 頭は体より大きく見えるので、別に作って 0.72 倍に縮めてから重ねる（2026-11-29「飛んでいるときの顔が大きい」の要望）
        var base = scale2x(px(grows(G2), DP, 'dragon')), hg = grid(22, 20);
        gstamp(hg, head, 0, 0);
        var hb = scale2x(px(grows(hg), DP, 'dhead')), HK = 0.72, hw = Math.round(hb.w * HK), hh = Math.round(hb.h * HK), hs = buf(hw, hh), hx, hy;
        for (hy = 0; hy < hh; hy++) for (hx = 0; hx < hw; hx++) {      // いちばん近い点を拾う（2 倍の細かさの絵なので、目や口は残る）
          var sk = (Math.min(hb.h - 1, Math.floor((hy + 0.5) / HK)) * hb.w + Math.min(hb.w - 1, Math.floor((hx + 0.5) / HK))) * 4;
          if (hb.d[sk + 3]) put(hs, hx, hy, [hb.d[sk], hb.d[sk + 1], hb.d[sk + 2], hb.d[sk + 3]]);
        }
        stamp(base, hs, Math.round(60 - hw / 2), 30);      // 首のつけ根（体の下）に合わせて、まん中に
        b = rim(base); b.ax = 61; b.ay = 37; SP.dragon.push(cv(b, HI));
      });
    });
    // ---- 当たる点の印（ゆっくり移動の間）: 赤い点と白い輪。2 コマ
    SP.core = [0, 1].map(function (k) {
      return cv(rim(paint(13, 13, function (x, y) { var d = Math.hypot(x - 6, y - 6); return d < 2.1 ? (d < 1 ? '#ffffff' : '#ff2036') : Math.abs(d - (4.6 + k * 0.9)) < 0.62 ? '#ffffff' : null; }), '#3a0010'), { hi: 1 });
    });
  }

  // ---------------------------------------------------------------- アイテム・自機の弾・敵弾
  function buildShots() {
    var i, b, k;
    // ---- アイテム（11x11 ＋ ふち。4 コマ: 白い光が、ななめに走る）。P = パワー、H = 回復、C = 交錯ゲージ、star = 得点
    function glint(src, at) {      // ななめの光の筋（x + y = at の所を白く。ふちの暗い色は、そのまま）
      var o = copy(src), x, y;
      for (y = 0; y < o.h; y++) for (x = 0; x < o.w; x++) {
        var j = (y * o.w + x) * 4; if (!o.d[j + 3] || Math.abs(x + y - at) > 0.5) continue;
        if (o.d[j] * 0.3 + o.d[j + 1] * 0.6 + o.d[j + 2] * 0.1 > 90) { o.d[j] = 255; o.d[j + 1] = 255; o.d[j + 2] = 255; }
      }
      return o;
    }
    function item(rows, pal, edge) {
      var base = px(rows, pal, 'item');
      return [-9, 5, 10, 15].map(function (at) { return cv(rim(glint(base, at), edge), { sh: 1 }); });
    }
    SP.item = {
      P: item([
        '..PPPPPPP..',
        '.PpppppppP.',
        'PppwwwwppqP',
        'PppwpppwpqP',
        'PppwpppwpqP',
        'PppwwwwppqP',
        'PppwpppppqP',
        'PppwpppppqP',
        'PppwppppqqP',
        '.PqqqqqqqP.',
        '..PPPPPPP..'], { P: '#a00a48', p: '#ff4fa0', q: '#d02878', w: '#ffffff' }, '#3a0420'),
      H: item([
        '..HHHHHHH..',
        '.HhhhhhhhH.',
        'HhhhwwwhhgH',
        'HhhhwwwhhgH',
        'HhwwwwwwwgH',
        'HhwwwwwwwgH',
        'HhwwwwwwwgH',
        'HhhhwwwhhgH',
        'HhhhwwwhggH',
        '.HgggggggH.',
        '..HHHHHHH..'], { H: '#0a5a2a', h: '#3ad070', g: '#1fa050', w: '#ffffff' }, '#04260f'),
      C: item([
        '.....w.....',
        '....pwc....',
        '...ppwcc...',
        '..pppwccc..',
        '.ppPpwcCcc.',
        'pppPpwcCccc',
        '.pPPpwcCCc.',
        '..PPpwcCC..',
        '...PpwcC...',
        '....PwC....',
        '.....w.....'], { p: '#ff6ab8', P: '#c82880', c: '#58d8ff', C: '#1890d8', w: '#ffffff' }, '#1a0a40')
    };
    // 星（得点）: 回って見える 4 コマ（横に縮める）
    var star = [
      '.....Y.....',
      '.....Y.....',
      '....YwY....',
      '....YwY....',
      'YYYYYwYYYYY',
      '.YYwwwwwYY.',
      '..YYwwwYY..',
      '..YwwYwwY..',
      '.YYwY.YwYY.',
      '.YYY...YYY.',
      'YY.......YY'];
    var SPAL = { Y: '#ffb02a', w: '#fff2a0', y: '#c87010' };
    SP.item.star = [1, 0.62, 0.24, 0.62].map(function (s, n) {
      var rr = s === 1 ? star : squeeze(star, 5, s, s, n === 3 ? { Y: 'y' } : null, n === 3 ? { Y: 'y' } : null);
      return cv(rim(px(rr, SPAL, 'star'), '#4a2400'), { sh: 1 });
    });
    // ---- 自機の弾
    // 蒼の針（細く速い水色）
    SP.needle = cv(rim(px(['.w.', 'wWw', 'wWw', 'eWe', 'eEe', 'eEe', 'TET', '.E.', '.T.', '.T.'], { W: '#ffffff', w: '#d8fbff', e: '#8af0ff', E: '#37c8ff', T: '#1a70e0' }, 'needle'), '#0c1c70'));
    // 紅の三日月（桃色のやいば）。飛ぶ向きに合わせて 7 段（まっすぐ上が 3 番。1 段 = 0.15 ラジアン）
    var cres = px([
      '....wwwww....',
      '..wwLLLLLww..',
      '.wLLFFFFFLLw.',
      'wLFF.....FFLw',
      'LF.........FL',
      'F...........F'], { w: '#ffffff', L: '#ffc4e6', F: '#ff4fb0' }, 'crescent');
    SP.crescent = [];
    for (i = -3; i <= 3; i++) { b = i ? rot(cres, i * 0.15) : cres; b = rim(b, '#7a0a4a'); SP.crescent.push(cv(b)); }
    // たまりんの火（下へ落ちる。頭が下で、尾が上へゆれる）。4 コマ。燃えている所の火にも使う
    SP.fire = [0, 1, 2, 3].map(function (f) {
      return cv(rim(paint(9, 13, function (x, y) {
        var hy = 8.5, cxl = 4.5 + (y < hy ? Math.sin((y + f * 1.7) * 1.1) * (hy - y) * 0.16 : 0);
        var half = y >= hy ? Math.sqrt(Math.max(0, 12.2 - (y + 0.5 - hy) * (y + 0.5 - hy))) : 3.5 * Math.pow(Math.max(0, (y + 0.5 - (f % 2)) / hy), 0.75);
        var d = Math.abs(x + 0.5 - cxl) / Math.max(0.01, half); if (d > 1 || half < 0.4) return null;
        var heat = (1 - d) * 0.75 + (y / 13) * 0.55;
        return heat > 0.95 ? '#ffffff' : heat > 0.72 ? '#fff0a0' : heat > 0.5 ? '#ffc02a' : heat > 0.3 ? '#ff7a1a' : '#e03818';
      }), '#6a1008'));
    });
    // ---- 敵弾: 濃いふち ＋ あざやかな色 ＋ 白い芯。2 コマで明滅。どの地の上でも見えるように、色と形を 4 つに分ける
    //   r = 赤い玉 / o = 白い芯に赤むらさきのふちの「ひし形」/ v = 紫のつぶ（飛ぶ向きに長い。16 方向）/ c = 水色の玉（二重の輪）
    //   SP.eb[種類][大きさ 0・1][コマ 0・1]（v だけ、その先に [向き 0〜15]）
    function ball(Rr, metric, cols, core) {      // metric: 0 = まる、1 = ひし形。cols = [ふち, 色, 明るい色], core = 白い芯の半径
      var S = Math.ceil(Rr * 2), c = S / 2;
      return paint(S, S, function (x, y) {
        var dx = Math.abs(x + 0.5 - c), dy = Math.abs(y + 0.5 - c), d = metric === 1 ? dx + dy : Math.sqrt(dx * dx + dy * dy);
        if (d > Rr) return null;
        return d > Rr - 1.05 ? cols[0] : d <= core ? '#ffffff' : d <= core + 1.05 && cols[2] ? cols[2] : cols[1];
      });
    }
    function grain(len, wid, ang, cols, core) {      // 飛ぶ向きに長い「つぶ」
      var S = Math.ceil(len * 2) + 1, c = S / 2, cs = Math.cos(ang), sn = Math.sin(ang);
      return paint(S, S, function (x, y) {
        var dx = x + 0.5 - c, dy = y + 0.5 - c, u = dx * cs + dy * sn, v = -dx * sn + dy * cs;
        var d = Math.sqrt(Math.pow(u / len, 2) + Math.pow(v / wid, 2)); if (d > 1) return null;
        var d2 = Math.sqrt(Math.pow(u / (len - 1.1), 2) + Math.pow(v / (wid - 1.1), 2));      // ふちは 1 ドット
        if (d2 > 1) return cols[0];
        return Math.abs(v) < core && Math.abs(u) < len * 0.45 ? '#ffffff' : Math.abs(v) < core + 0.55 && Math.abs(u) < len * 0.62 ? cols[2] : cols[1];
      });
    }
    SP.eb = {
      r: [[cv(ball(3.5, 0, ['#3a0018', '#ff2848', '#ff9ab0'], 0.9)), cv(ball(3.5, 0, ['#3a0018', '#ff4a68', '#ffc0cc'], 1.2))],
          [cv(ball(4.5, 0, ['#3a0018', '#ff2848', '#ff9ab0'], 1.5)), cv(ball(4.5, 0, ['#3a0018', '#ff4a68', '#ffc0cc'], 1.9))]],
      o: [[cv(ball(4.5, 1, ['#34002a', '#d8147c', null], 2.2)), cv(ball(4.5, 1, ['#34002a', '#ff62ac', null], 2.2))],
          [cv(ball(5.5, 1, ['#34002a', '#d8147c', null], 3.2)), cv(ball(5.5, 1, ['#34002a', '#ff62ac', null], 3.2))]],
      c: [[cv(ball(3.5, 0, ['#04103a', '#18b8ff', '#b0f0ff'], 0.9)), cv(ball(3.5, 0, ['#04103a', '#1a6cf0', '#18b8ff'], 1.5))],
          [cv(ball(4.5, 0, ['#04103a', '#18b8ff', '#b0f0ff'], 1.5)), cv(ball(4.5, 0, ['#04103a', '#1a6cf0', '#18b8ff'], 2.2))]],
      v: [0, 1].map(function (sz) {
        return [0, 1].map(function (fr) {
          var o = [];
          for (var d = 0; d < 16; d++) o.push(cv(grain(sz ? 6 : 5, sz ? 4 : 3.3, d * TAU / 16, ['#22085c', fr ? '#d07aff' : '#a838ff', '#f0d8ff'], fr ? 1.2 : 0.7)));
          return o;
        });
      })
    };
  }

  // ---------------------------------------------------------------- 演出のコマ（爆発・水柱・煙・火花・輪・破片）
  var FIRE = ['#ffffff', '#fff6b0', '#ffd23c', '#ff8a1e', '#e2401a', '#8e1c24'];      // 火（明 → 暗）
  var SMOKE = ['#9a94b0', '#6e6684', '#4a425c', '#2e2640'];                          // 煙（明 → 暗）
  var WATER = ['#ffffff', '#d4f4ff', '#8ed8f4', '#4aa8dc'];                          // 水しぶき（明 → 暗）
  var BAYER = [0, 0.5, 0.75, 0.25];
  // 爆発のコマ: 白い閃光 → 火の玉（いくつかの玉が、ふくらみながら広がる）→ 煙になって、ふちから欠けていく。
  //   S = コマの大きさ、N = コマ数、smoke = 煙だけ（こわれた所から上がる煙）
  function boomFrames(S, N, seed, smoke) {
    var rg = R.rng(seed), c = S / 2, RM = S * 0.45, puffs = [], out = [], i, k, np = S > 44 ? 10 : S > 26 ? 7 : 5;
    for (i = 0; i < np; i++) puffs.push({ a: rg() * TAU, d: i === 0 ? 0 : 0.3 + rg() * 0.6, s: i === 0 ? 0.8 : 0.4 + rg() * 0.3, dl: i === 0 || smoke ? 0 : rg() * 0.16, h: rg() * 0.16 });
    for (k = 0; k < N; k++) (function (u) {
      var live = [];
      puffs.forEach(function (p) {
        var tu = clamp((u - p.dl) / (1 - p.dl), 0, 1); if (tu <= 0 && u > 0) return;
        var grow = 1 - Math.pow(1 - Math.min(1, (tu + 0.06) / 0.4), 2), shr = tu > 0.5 ? 1 - Math.pow((tu - 0.5) / 0.5, 1.5) : 1, rr = p.s * RM * (0.3 + 0.7 * grow) * shr;
        if (rr < 0.7) return;
        live.push([c + Math.cos(p.a) * p.d * RM * (0.2 + 0.72 * grow) - tu * S * 0.03, c + Math.sin(p.a) * p.d * RM * (0.2 + 0.72 * grow) - tu * S * 0.07, rr, tu, p.h]);
      });
      var b = paint(S, S, function (x, y) {
        var best = -1, bt = 0, bh = 0, j;
        for (j = 0; j < live.length; j++) { var q = live[j], v = 1 - Math.hypot(x + 0.5 - q[0], y + 0.5 - q[1]) / q[2]; if (v > best) { best = v; bt = q[3]; bh = q[4]; } }
        if (best <= 0) return null;
        var dz = BAYER[(x & 1) + (y & 1) * 2] - 0.4, vv = best + dz * 0.2;
        if (bt > 0.55 && vv < (bt - 0.55) / 0.45 * 0.7) return null;      // 煙が、ふちから欠ける
        var heat = smoke ? -1 : 1 - bt * 1.25 + bh + (vv - 0.35) * 0.9 * Math.max(0.25, 1 - bt);
        if (heat > 1.02) return FIRE[0];
        if (heat > 0.84) return FIRE[1];
        if (heat > 0.66) return FIRE[2];
        if (heat > 0.47) return FIRE[3];
        if (heat > 0.3) return FIRE[4];
        if (heat > 0.19) return FIRE[5];
        return SMOKE[vv > 0.62 ? 0 : vv > 0.34 ? 1 : vv > 0.12 ? 2 : 3];
      });
      if (u === 0 && !smoke) {      // 最初のコマは、十字の閃光
        b = paint(S, S, function (x, y) {
          var dx = Math.abs(x + 0.5 - c), dy = Math.abs(y + 0.5 - c), d = Math.hypot(dx, dy), ray = Math.min(dx, dy) < 1 + (RM * 0.5 - Math.max(dx, dy)) * 0.16 && Math.max(dx, dy) < RM * 0.74;
          return d < RM * 0.3 ? '#ffffff' : d < RM * 0.42 ? FIRE[1] : ray ? (Math.min(dx, dy) < 0.6 ? '#ffffff' : FIRE[1]) : null;
        });
      }
      if (!smoke) { b = rim(b, u > 0.62 ? '#1c1630' : u === 0 ? '#c86a10' : '#5a0c12'); b.ax = c + 1; b.ay = c + 1; }      // 煙は、ふちどりなし（うすく重ねて描くので、岩のかたまりに見えないように）
      out.push(cv(b));
    })(k / (N - 1));
    return out;
  }
  // 水柱のコマ（水の上の爆発）: 白い柱が立ち上がって、くずれる。足もとに、広がる泡の輪。基準の点 = 足もと
  function splashFrames(S, N, seed, tall) {
    var out = [], c = S / 2, base = S - S * 0.3, k;
    for (k = 0; k < N; k++) (function (u) {
      var hgt = tall * Math.pow(Math.sin(PI * Math.min(1, u * 1.18)), 0.7) * (u < 0.86 ? 1 : 0), rr = S * 0.12 + u * S * 0.33, th = 2.6 * (1 - u * 0.75);
      var b = paint(S, S, function (x, y) {
        var dx = x + 0.5 - c, dy = (y + 0.5 - base) / 0.62, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx), col2 = null;
        var wob = Math.sin(an * 7 + seed) * 0.8 + Math.sin(an * 3 - seed * 2) * 0.6;
        if (Math.abs(d - rr - wob * 0.6) < th / 2 + 0.3 && (u < 0.55 || Math.sin(an * 9 + seed * 3 + u * 4) > (u - 0.55) * 3 - 0.6)) col2 = d > rr ? WATER[1] : WATER[0];
        else if (d < rr - th / 2 && u < 0.8 && hash2(x * 1.7 + seed, y * 2.3 + Math.floor(u * 8)) > 0.86) col2 = WATER[2];      // 輪の中の、あわ立った水
        if (hgt > 1) {      // 柱（左が明るい）
          var up = base - (y + 0.5), tt = up / hgt, hw = S * 0.1 * (1 - u * 0.4) * (tt > 0.72 ? 1 + (1 - tt) * 0.9 : 0.7 + tt * 0.75) + Math.sin(up * 1.3 + seed) * 0.5;
          if (up > -1 && tt <= 1 && Math.abs(dx) < hw * (tt > 0.9 ? Math.sqrt(Math.max(0, (1 - tt) / 0.1)) : 1)) col2 = dx < -hw * 0.25 ? WATER[0] : dx < hw * 0.45 ? WATER[1] : WATER[2];
          if (tt > 0.55 && tt < 1.3 && hash2(x * 3.3 + seed + Math.floor(u * 9), y * 1.9) > 0.9 && Math.abs(dx) < hw + 3) col2 = WATER[0];      // 飛びちるしずく
        }
        return col2;
      });
      b = rim(b, '#2a6ab0'); b.ax = c + 1; b.ay = base + 1; out.push(cv(b));
    })(k / (N - 1));
    return out;
  }
  function buildFx() {
    var i;
    SP.boomS = boomFrames(22, 8, 11);
    SP.boomM = boomFrames(38, 10, 23);
    SP.boomL = boomFrames(62, 12, 37);
    SP.boomL2 = boomFrames(62, 12, 51);
    SP.smoke = boomFrames(16, 7, 5, true);
    SP.splash = splashFrames(34, 9, 3, 19);
    SP.splashS = splashFrames(18, 6, 8, 6);
    SP.splashL = splashFrames(56, 11, 6, 34);
    // 当たった所の火花（3 コマ）。色は 4 つ: c = 蒼の針（水色）、p = 紅の三日月（桃）、f = たまりんの火（橙）、w = かたい所（白）
    var hitRows = [
      ['..c..', '.cwc.', 'cwwwc', '.cwc.', '..c..'],
      ['....c....', '....w....', '...cwc...', '..c.w.c..', 'cwwwwwwwc', '..c.w.c..', '...cwc...', '....w....', '....c....'],
      ['....c....', '.........', '..c...c..', '.........', 'c.......c', '.........', '..c...c..', '.........', '....c....']];
    SP.hit = {};
    [['c', '#58d8ff'], ['p', '#ff6ab8'], ['f', '#ff9a2a'], ['w', '#d8e8ff']].forEach(function (q) { SP.hit[q[0]] = hitRows.map(function (r) { return cv(px(r, { c: q[1], w: '#ffffff' }, 'hit')); }); });
    // 被弾の衝撃（赤と白の、とげとげの光。3 コマで広がって、中がぬける）
    SP.burst = [0, 1, 2].map(function (f) {
      var S = 27, c = S / 2;
      return cv(paint(S, S, function (x, y) {
        var dx = x + 0.5 - c, dy = y + 0.5 - c, d = Math.hypot(dx, dy), an = Math.atan2(dy, dx) / TAU * 8 + 0.5 * f, k = Math.abs(an - Math.floor(an) - 0.5) * 2;
        var ro = (5 + f * 4) * (1 - (1 - k) * 0.6), ri = f * 3.2;
        if (d > ro || d < ri) return null;
        return d > ro - 1.3 ? '#ff2848' : d < ro * 0.5 ? '#ffffff' : '#ffd0d8';
      }));
    });
    // 撃つときの光（マンタの鼻先。2 コマ）
    SP.muzzle = {
      aoi: [cv(px(['..w..', '.wWw.', 'wWWWw', '.cWc.', '..c..'], { W: '#ffffff', w: '#b8f4ff', c: '#37c8ff' }, 'muzzle')), cv(px(['.w.', 'wWw', '.c.'], { W: '#ffffff', w: '#b8f4ff', c: '#37c8ff' }, 'muzzle'))],
      kurenai: [cv(px(['...www...', '.wwWWWww.', 'wWWfffWWw', 'ff.....ff'], { W: '#ffffff', w: '#ffd0ec', f: '#ff4fb0' }, 'muzzle')), cv(px(['..www..', 'wwfffww', 'f.....f'], { W: '#ffffff', w: '#ffd0ec', f: '#ff4fb0' }, 'muzzle'))]
    };
    // 広がる輪（半径ごとに作っておく）。色: w 白 / p 桃 / c 水色 / g 金 / h 緑 / r 赤
    SP.ringR = [3, 5, 7, 9, 12, 15, 18, 22, 26, 31, 36];
    SP.ring = {};
    [['w', '#ffffff'], ['p', '#ff6ab8'], ['c', '#58d8ff'], ['g', '#ffd23c'], ['h', '#6af0a0'], ['r', '#ff4050']].forEach(function (q) {
      SP.ring[q[0]] = SP.ringR.map(function (r) {
        var S = r * 2 + 3, th = r > 16 ? 1.9 : r > 6 ? 1.4 : 1.1;
        return cv(paint(S, S, function (x, y) { var d = Math.hypot(x + 0.5 - S / 2, y + 0.5 - S / 2); return Math.abs(d - r) < th / 2 ? (r > 6 && d < r && q[0] !== 'w' ? '#ffffff' : q[1]) : null; }));
      });
    });
    // 破片（帝国の装甲のかけら。2 コマで回る）
    var deb = [[['AB.', 'BCk', '.kk'], ['.BA', 'kCB', 'kk.']], [['.A.', 'ABC', '.C.'], ['A.B', '.B.', 'C.C']], [['AAB', '.BC'], ['A.', 'AB', '.C']], [['OY', 'oO'], ['Yo', 'Oo']], [['B', 'C'], ['BC']]];
    SP.debris = deb.map(function (fr) { return fr.map(function (r) { return cv(rim(px(r, MP, 'debris'))); }); });
    // きらめき（アイテムを取ったとき・たまりんの通ったあと。3 コマ）
    SP.twinkle = {};
    [['w', '#ffffff', '#fff2a0'], ['p', '#ffffff', '#ff9ad8'], ['c', '#ffffff', '#8af0ff'], ['h', '#ffffff', '#9dffb0']].forEach(function (q) {
      SP.twinkle[q[0]] = [['..b..', '..a..', 'baaab', '..a..', '..b..'], ['.b.', 'bab', '.b.'], ['b']].map(function (r) { return cv(px(r, { a: q[1], b: q[2] }, 'twinkle')); });
    });
    // 水の上の白い泡（航跡。4 コマで消える）
    SP.foam = [cv(px(['.aa.', 'aaaa', '.aa.'], { a: '#ffffffd0' }, 'foam')), cv(px(['.aa.', 'a..a', '.aa.'], { a: '#e4f6ffb0' }, 'foam')), cv(px(['a.a', '...', '.a.'], { a: '#d4f0ff90' }, 'foam')), cv(px(['a.', '.a'], { a: '#c8ecff60' }, 'foam'))];
    // 警備艇の航跡（ともの後ろ = 上。2 コマ）と、へさきの波
    SP.wake = [0, 1].map(function (f) {
      return cv(paint(22, 16, function (x, y) {
        var dx = Math.abs(x + 0.5 - 11), w = 2.5 + (15 - y) * 0.52, e = w - dx;
        if (e < 0 || y > 15) return null;
        var n = hash2(x * 1.3 + f * 7, y * 2.1 + f * 3);
        if (e < 1.4) return n > 0.25 ? [255, 255, 255, 220 - (15 - y) * 9] : null;
        return n > 0.72 - y * 0.02 ? [220, 244, 255, 190 - (15 - y) * 9] : null;
      }));
    });
    SP.wake[0].ay = SP.wake[1].ay = 16;
  }

  // ---------------------------------------------------------------- 粒と、絵のための状態
  //   FXS = 粒（k: 0 = コマ送りの絵、1 = 点、2 = 広がる輪、3 = 破片）。lay: 0 = 水面（地上の敵より下）、1 = いちばん上。scroll = 背景と一緒に流れる
  //   DEC = 地面に残るもの（残がい）。LATER = あとで起こすこと（連鎖する爆発）
  var FXS = [], DEC = [], LATER = [], TT = 0, LV = null, ST = null;
  var SPARK = ['#ffffff', '#fff6b0', '#ffd23c', '#ff8a1e', '#e2401a'], DROP = ['#ffffff', '#d4f4ff', '#8ed8f4'];
  function resetState() {
    FXS = []; DEC = []; LATER = [];
    ST = { atk: 0, flash: 0, red: 0, cross: null, wreck: null, bossUp: false, launch: 0, landT: 0 };
  }
  function later(n, f) { LATER.push({ t: n, f: f }); }
  function fxAnim(frames, x, y, step, o) {
    var p = { k: 0, f: frames, x: x, y: y, vx: 0, vy: 0, t: 0, step: step || 2, life: frames.length * (step || 2), scroll: 1, lay: 1 }, q;
    if (o) for (q in o) p[q] = o[q];
    FXS.push(p); return p;
  }
  function fxPix(x, y, vx, vy, life, cols, o) {
    if (FXS.length > 520) return null;
    var p = { k: 1, x: x, y: y, vx: vx, vy: vy, t: 0, life: life, c: cols, drag: 0.93, s: 1, scroll: 1, lay: 1, g: 0 }, q;
    if (o) for (q in o) p[q] = o[q];
    FXS.push(p); return p;
  }
  function fxRing(x, y, c, r0, r1, life, o) {
    var p = { k: 2, x: x, y: y, vx: 0, vy: 0, t: 0, life: life, c: c, r0: r0, r1: r1, scroll: 1, lay: 1 }, q;
    if (o) for (q in o) p[q] = o[q];
    FXS.push(p); return p;
  }
  function fxDeb(x, y, sp) {      // 破片: 外へ飛んで、落ちる（z = 高さ）
    var a = Math.random() * TAU, v = rnd(0.5, 1) * (sp || 2);
    FXS.push({ k: 3, f: SP.debris[(Math.random() * SP.debris.length) | 0], x: x, y: y, vx: Math.cos(a) * v, vy: Math.sin(a) * v * 0.8, z: 2, vz: rnd(1.4, 2.8), t: 0, life: 60, scroll: 1, lay: 1, ph: (Math.random() * 8) | 0 });
  }
  function sparks(x, y, n, sp, cols, life) {
    for (var i = 0; i < n; i++) { var a = Math.random() * TAU, v = rnd(0.3, 1) * sp; fxPix(x, y, Math.cos(a) * v, Math.sin(a) * v, (life || 14) + (Math.random() * 8 | 0), cols || SPARK, { s: Math.random() < 0.3 ? 2 : 1 }); }
  }
  // 爆発 1 つ。size: 0 = 小、1 = 中、2 = 大
  function explode(x, y, size, water) {
    fxAnim(size === 2 ? (Math.random() < 0.5 ? SP.boomL : SP.boomL2) : size === 1 ? SP.boomM : SP.boomS, x, y, size === 2 ? 3 : 2);
    sparks(x, y, [4, 8, 14][size], [1.8, 2.6, 3.6][size]);
    for (var i = 0; i < [1, 3, 6][size]; i++) fxDeb(x, y, [1.6, 2.2, 3][size]);
    if (size) fxRing(x, y, 'w', 4, size === 2 ? 34 : 20, size === 2 ? 12 : 9);
    if (water && size) fxRing(x, y + 2, 'w', 6, size === 2 ? 36 : 22, 26, { lay: 0, a: 0.6 });
  }
  // 水柱。size: 0 = 小、1 = 中、2 = 大
  function splash(x, y, size) {
    fxAnim(size === 2 ? SP.splashL : size === 1 ? SP.splash : SP.splashS, x, y, 3);
    for (var i = 0; i < [3, 8, 16][size]; i++) { var a = Math.random() * TAU, v = rnd(0.4, 1) * [1.2, 2, 3][size]; fxPix(x, y, Math.cos(a) * v, Math.sin(a) * v * 0.7 - 0.6, 16 + (Math.random() * 10 | 0), DROP, { g: 0.07 }); }
    fxRing(x, y, 'w', 3, [10, 20, 34][size], [14, 22, 30][size], { lay: 0, a: 0.7 });
  }
  function twinkles(x, y, n, c, sp) {
    for (var i = 0; i < n; i++) fxAnim(SP.twinkle[c] || SP.twinkle.w, x + rnd(-6, 6), y + rnd(-6, 6), 4 + (Math.random() * 3 | 0), { vx: rnd(-0.5, 0.5) * (sp || 1), vy: rnd(-1.2, -0.3) * (sp || 1), scroll: 0, t: -(Math.random() * 6 | 0) });
  }
  function wreck(sp, x, y, o) { var d = { s: sp, x: x, y: y, t: 0, life: 1200, smoke: 150, sink: 0 }, q; if (o) for (q in o) d[q] = o[q]; DEC.push(d); if (DEC.length > 24) DEC.shift(); }

  // ---------------------------------------------------------------- 出来事を受けて、粒を出す
  function onEvent(name, o) {
    if (!ST) resetState();
    var Z = LV && LV.Z, x = o.x, y = o.y, i, k;
    switch (name) {
      case 'shot':
        ST.atk = 6;
        if (Z) fxAnim(SP.muzzle[o.who] || SP.muzzle.aoi, Z.x, Z.y - (o.who === 'aoi' ? 16 : 14), 2, { scroll: 0, vy: -0.6 });
        break;
      case 'hit':
        k = o.hard ? 'w' : o.k === 'needle' ? 'c' : o.k === 'fire' ? 'f' : 'p';
        fxAnim(SP.hit[k], x + rnd(-1, 1), y + rnd(-1, 1), 2);
        if (FXS.length < 360) { fxPix(x, y, rnd(-1.4, 1.4), rnd(0.4, 2.2), 8 + (Math.random() * 6 | 0), o.hard ? ['#ffffff', '#d8e8ff', '#8ea6f4'] : k === 'c' ? ['#ffffff', '#8af0ff', '#37c8ff'] : k === 'f' ? SPARK : ['#ffffff', '#ffc4e6', '#ff4fb0']); if (o.hard) fxPix(x, y, rnd(-2, 2), rnd(0.5, 2.6), 10, ['#ffffff', '#fff6b0', '#ffd23c'], { s: 2 }); }
        break;
      case 'kill': onKill(o); break;
      case 'boom':
        explode(x, y, o.big ? 2 : 1, o.water);
        if (o.water && Math.random() < 0.5) later(4, function () { splash(x + rnd(-8, 8), y + rnd(4, 12), 1); });
        break;
      case 'hurt':
        ST.red = 12;
        fxRing(x, y, 'r', 5, 36, 16, { scroll: 0 }); fxRing(x, y, 'w', 3, 20, 9, { scroll: 0 });
        fxAnim(SP.burst, x, y, 2, { scroll: 0 });
        sparks(x, y, 16, 3.2, ['#ffffff', '#ffd0d8', '#ff6a80', '#ff2848', '#a00a1e'], 16);
        break;
      case 'down':
        if (Z) twinkles(Z.x, Z.y + 4, 8, o.who === 'kurenai' ? 'p' : 'c', 1.5);
        break;
      case 'over':
        explode(x, y, 2, Z && LV.water(x, y)); explode(x - 9, y + 4, 1); later(8, function () { explode(x + 8, y - 5, 1); });
        if (LV && LV.water(x, y)) { later(10, function () { splash(x, y + 4, 2); }); later(30, function () { splash(x - 10, y + 2, 1); splash(x + 12, y + 8, 1); }); }
        ST.flash = 5;
        break;
      case 'swap':
        if (Z) { fxRing(Z.x, Z.y, o.who === 'kurenai' ? 'p' : 'c', 5, 26, 14, { scroll: 0 }); twinkles(Z.x, Z.y, 6, o.who === 'kurenai' ? 'p' : 'c'); }
        break;
      case 'cross':
        ST.cross = { x: x, y: y, t: 0 }; ST.flash = 7;
        break;
      case 'pickup':
        k = o.k === 'P' ? 'p' : o.k === 'C' ? 'c' : o.k === 'star' ? 'g' : 'h';
        fxRing(x, y, k, 3, 18, 12, { scroll: 0 }); fxRing(x, y, 'w', 2, 10, 7, { scroll: 0 });
        twinkles(x, y, o.k === 'star' ? 4 : 7, k === 'g' ? 'w' : k);
        break;
      case 'midDie':
        ST.wreck = { x: x, y: y, t: 0 }; ST.flash = 6;
        for (i = 0; i < 12; i++) (function (n) { later(n * 7, function () { var w = ST.wreck || { x: x, y: y }; explode(w.x + rnd(-20, 20), w.y + rnd(-28, 28), n % 3 === 0 ? 2 : 1, true); if (n % 2) splash(w.x + rnd(-24, 24), w.y + rnd(-30, 30), 1); }); })(i);
        later(88, function () { var w = ST.wreck || { x: x, y: y }; ST.flash = 8; explode(w.x, w.y, 2, true); explode(w.x - 12, w.y + 14, 2, true); explode(w.x + 12, w.y - 14, 2, true); splash(w.x - 18, w.y, 2); splash(w.x + 18, w.y + 10, 2); bigRing(w.x, w.y, 'w', 130, 34); for (var j = 0; j < 14; j++) fxDeb(w.x + rnd(-14, 14), w.y + rnd(-20, 20), 3.6); });
        break;
      case 'bossIn': ST.bossUp = false; break;
      case 'bossPhase':
        ST.flash = 6; bigRing(x, y, 'w', 150, 30); bigRing(x, y, o.phase > 1 ? 'r' : 'g', 110, 36);
        for (i = 0; i < 5; i++) (function (n) { later(n * 5, function () { var a = Math.random() * TAU; explode(x + Math.cos(a) * rnd(10, 40), y + Math.sin(a) * rnd(10, 34), n ? 1 : 2); }); })(i);
        for (i = 0; i < 10; i++) fxDeb(x + rnd(-30, 30), y + rnd(-26, 26), 3.4);
        break;
      case 'gunDie':
        explode(x, y, 1); later(5, function () { explode(x + rnd(-3, 3), y + rnd(-3, 3), 0); }); for (i = 0; i < 4; i++) fxDeb(x, y, 2.6);
        break;
      case 'bossDie':
        ST.flash = 8; bigRing(x, y, 'w', 160, 30);
        for (i = 0; i < 14; i++) (function (n) { later(6 + n * 8, function () { var B = LV && LV.Z.boss, bx = B ? B.x : x, by = B ? B.y : y; splash(bx + rnd(-56, 56), by + rnd(-50, 54), n % 3 ? 1 : 2); if (n % 2) explode(bx + rnd(-40, 40), by + rnd(-36, 40), 1); }); })(i);
        later(122, function () { var B = LV && LV.Z.boss, bx = B ? B.x : x, by = B ? B.y : y; ST.flash = 12; explode(bx, by, 2, true); explode(bx - 24, by + 12, 2, true); explode(bx + 24, by - 10, 2, true); explode(bx, by + 34, 2, true); bigRing(bx, by, 'w', 220, 40); bigRing(bx, by, 'g', 170, 46); for (var j = 0; j < 6; j++) splash(bx + Math.cos(j) * 46, by + Math.sin(j) * 40, 2); for (j = 0; j < 20; j++) fxDeb(bx + rnd(-30, 30), by + rnd(-26, 26), 4); });
        break;
      case 'surface':
        splash(x, y, 2); later(4, function () { splash(x - 15, y + 3, 1); splash(x + 15, y + 3, 1); }); bigRing(x, y, 'w', 60, 30, 0);
        break;
      case 'start':
        ST.launch = 26; ST.landT = 14;
        if (Z) { for (i = 0; i < 4; i++) splash(Z.x + rnd(-16, 16), Z.y + rnd(8, 18), i < 2 ? 1 : 0); fxRing(Z.x, Z.y, 'c', 6, 30, 16, { scroll: 0 }); }
        break;
    }
  }
  function bigRing(x, y, c, r1, life, lay) { fxRing(x, y, c, 8, r1, life, { big: 1, lay: lay === 0 ? 0 : 1 }); }
  function onKill(o) {
    var x = o.x, y = o.y, k = o.kind, i;
    if (k === 'carrier') {
      ST.flash = Math.max(ST.flash, 3); explode(x, y, 2, false);
      for (i = 0; i < 6; i++) (function (n) { later(3 + n * 5, function () { explode(x + rnd(-17, 17), y + rnd(-11, 11), n === 5 ? 2 : 1); }); })(i);
      for (i = 0; i < 8; i++) fxDeb(x + rnd(-12, 12), y + rnd(-6, 6), 3.2);
      if (o.water) for (i = 0; i < 3; i++) later(26 + i * 6, function () { splash(x + rnd(-18, 18), y + rnd(8, 22), 1); });
    } else if (k === 'drone' || k === 'jet') {
      explode(x, y, k === 'jet' ? 1 : 0);
      if (o.water) later(16, function () { splash(x + rnd(-5, 5), y + rnd(7, 12), 0); });
    } else if (k === 'boat') {
      explode(x, y - 4, 1, true); later(5, function () { explode(x + rnd(-3, 3), y + 8, 1, true); }); splash(x - 7, y + 2, 1); later(8, function () { splash(x + 7, y - 8, 1); });
      wreck(SP.boatWreck, x, y, { sink: 1, life: 110, smoke: 60 });
    } else if (k === 'mine') {
      explode(x, y, 0); splash(x, y, 1);
    } else {      // 陸の砲台・戦車: こわれた残がいが残り、しばらく煙が上がる
      explode(x, y, 1); later(6, function () { explode(x + rnd(-4, 4), y + rnd(-4, 4), 0); });
      wreck(k === 'tank' ? SP.tankWreck : SP.turretWreck, x, y);
    }
  }

  // ---------------------------------------------------------------- 毎コマ（update = 遊んでいる間、idle = 会話・結果の間）
  function tick(V, playing) {
    if (!ST) resetState();
    LV = V; TT++;
    var Z = V.Z, vs = playing ? (Z.vs || 0) : 0, i, p, e, G = V.G;
    if (ST.atk > 0) ST.atk--; if (ST.flash > 0) ST.flash--; if (ST.red > 0) ST.red--; if (ST.launch > 0) ST.launch--; if (ST.landT > 0) ST.landT--;
    for (i = LATER.length - 1; i >= 0; i--) if (--LATER[i].t <= 0) { var f = LATER[i].f; LATER.splice(i, 1); f(); }
    if (ST.cross) { ST.cross.t++; if (ST.cross.t > 92 || !(Z.crossT > 0)) ST.cross = null; }
    // マンタの航跡（水の上を飛んでいる間、翼の先と尾から白い泡）
    var flying = Z.state === 'play' || (Z.state === 'done' && !Z.lost) || (V.pre && V.pre.rise >= 20);
    if (flying && TT % 2 === 0 && V.water(Z.x, Z.y + 6)) {
      var sd = TT % 4 ? -1 : 1;
      fxAnim(SP.foam, Z.x + sd * (16 + Math.random() * 3), Z.y + 2 + Math.random() * 2, 6, { lay: 0, vy: 0.7 + (playing ? 0 : 0.2), vx: sd * 0.22 });
      if (TT % 4 === 0) fxAnim(SP.foam, Z.x + rnd(-1.5, 1.5), Z.y + 15, 5, { lay: 0, vy: 0.9 });
    }
    if (ST.launch > 0 && V.water(Z.x, Z.y + 10)) for (i = 0; i < 2; i++) fxPix(Z.x + rnd(-14, 14), Z.y + 12, rnd(-0.6, 0.6), rnd(1, 2.6), 14, DROP, { s: 2 });
    // たまりんの竜: 通ったあとに、きらめき
    if (Z.tam && TT % 3 === 0) fxAnim(SP.twinkle[TT % 2 ? 'w' : 'h'], Z.tam.x - Z.tam.dir * 18 + rnd(-7, 7), Z.tam.y + rnd(-8, 5), 4, { scroll: 0, vx: -Z.tam.dir * 0.3, vy: 0.2 });
    // 敵: 傷ついた輸送機の煙、機雷や警備艇のまわりの泡
    for (i = 0; i < Z.foes.length; i++) {
      e = Z.foes[i];
      if (e.kind === 'carrier' && e.hp < e.max * 0.5 && (TT + i) % 5 === 0) fxAnim(SP.smoke, e.x + rnd(-12, 12), e.y + rnd(-6, 2), 3, { vy: -0.9, vx: rnd(-0.2, 0.2), scroll: 0 });
    }
    // 中ボス: 煙突の煙、ともの泡、傷つくと黒い煙
    var M = Z.mid;
    if (M && M.y > -30) {
      var hk = M.hp / M.max;
      if (TT % 7 === 0) fxAnim(SP.smoke, M.x + rnd(-1, 1), M.y - 22, 4, { vy: -0.55, vx: -0.18, scroll: 0 });
      if (TT % 2 === 0) fxAnim(SP.foam, M.x + rnd(-20, 20), M.y - 30 + rnd(-2, 3), 7, { lay: 0, vy: -0.35, vx: rnd(-0.1, 0.1) });
      if (TT % 3 === 0) { var bw = [[0, 31], [-16, 21], [16, 21]][(TT / 3 | 0) % 3]; fxAnim(SP.foam, M.x + bw[0] + rnd(-3, 3), M.y + bw[1], 5, { lay: 0, vx: rnd(-0.5, 0.5), vy: 0.1 }); }
      if (hk < 0.6 && TT % 5 === 0) fxAnim(SP.smoke, M.x - 14 + rnd(-3, 3), M.y + 4, 4, { vy: -0.7, vx: -0.25, scroll: 0 });
      if (hk < 0.3 && TT % 4 === 0) { fxAnim(SP.smoke, M.x + 12 + rnd(-3, 3), M.y - 12, 4, { vy: -0.7, vx: -0.25, scroll: 0 }); if (TT % 8 === 0) sparks(M.x + rnd(-18, 18), M.y + rnd(-24, 24), 3, 1.6); }
    }
    // 中ボスの残がい（倒したあと、燃えながら沈む）
    if (ST.wreck) { var w = ST.wreck; w.t++; w.y += vs; if (w.t % 4 === 0 && w.t < 110) fxAnim(SP.smoke, w.x + rnd(-18, 18), w.y + rnd(-24, 20), 4, { vy: -0.6, vx: -0.2 }); if (w.t % 5 === 0) fxAnim(SP.foam, w.x + rnd(-24, 24), w.y + rnd(-32, 32), 6, { lay: 0 }); if (w.t > 150) ST.wreck = null; }
    // ボス: 登場の前のあわ、浮上のしぶき、傷つくと煙と火花
    var B = Z.boss;
    if (B) {
      if (Z.warnT > 0 && TT % 2 === 0) fxAnim(SP.foam, B.x + rnd(-50, 50), rnd(2, 40) * (1 - Z.warnT / 260), 7, { lay: 0, vy: 0.2 });
      var up = Z.warnT <= 0 && B.y >= 56;
      if (up && !ST.bossUp && !B.dead) {      // 浮上: まわりに水柱
        ST.flash = Math.max(ST.flash, 5); bigRing(B.x, B.y, 'w', 120, 30, 0);
        for (i = 0; i < 10; i++) (function (n) { later(n * 2, function () { var a = n / 10 * TAU + 0.3; splash(B.x + Math.cos(a) * 54, B.y + Math.sin(a) * 48, n % 2 ? 2 : 1); }); })(i);
      }
      ST.bossUp = up;
      if (!up && Z.warnT <= 0 && TT % 2 === 0) { var a2 = Math.random() * TAU; fxAnim(SP.foam, B.x + Math.cos(a2) * 50, B.y + Math.sin(a2) * 44, 6, { lay: 0 }); }
      if (up && !B.dead) {
        if (B.phase >= 1 && TT % 6 === 0) fxAnim(SP.smoke, B.x + (TT % 12 ? -22 : 18) + rnd(-3, 3), B.y + (TT % 12 ? 8 : -20), 4, { vy: -0.7, vx: -0.22, scroll: 0 });
        if (B.phase >= 2 && TT % 5 === 0) { fxAnim(SP.smoke, B.x + rnd(-34, 34), B.y + rnd(-30, 30), 4, { vy: -0.8, vx: -0.25, scroll: 0 }); sparks(B.x + rnd(-40, 40), B.y + rnd(-34, 34), 2, 1.8); }
      }
      if (B.dead && TT % 3 === 0) fxAnim(SP.foam, B.x + rnd(-60, 60), B.y + rnd(-54, 60), 7, { lay: 0 });
    }
    // 残がい: 流れる・煙を出す・（水の上は）沈む
    for (i = DEC.length - 1; i >= 0; i--) {
      p = DEC[i]; p.t++; p.y += vs;
      if (p.t < p.smoke && (p.t + i * 3) % 8 === 0) fxAnim(SP.smoke, p.x + rnd(-3, 3), p.y - 2, 4, { vy: -0.6, vx: -0.2 });
      if (p.sink && p.t % 6 === 0) fxAnim(SP.foam, p.x + rnd(-8, 8), p.y + rnd(-14, 14), 6, { lay: 0 });
      if (p.t > p.life || p.y > FH + 30) DEC.splice(i, 1);
    }
    // 粒を進める
    for (i = FXS.length - 1; i >= 0; i--) {
      p = FXS[i]; p.t++;
      if (p.t <= 0) continue;
      p.x += p.vx; p.y += p.vy + (p.scroll ? vs : 0);
      if (p.k === 1) { p.vx *= p.drag; p.vy = p.vy * p.drag + p.g; }
      else if (p.k === 3) {
        p.z += p.vz; p.vz -= 0.22; p.vx *= 0.97; p.vy *= 0.97;
        if (p.z <= 0) { if (V.water(p.x, p.y)) fxAnim(SP.splashS, p.x, p.y, 2); p.t = p.life; }
      }
      if (p.t >= p.life) FXS.splice(i, 1);
    }
    if (FXS.length > 640) FXS.splice(0, FXS.length - 640);
  }

  // ---------------------------------------------------------------- 描く（粒）
  function drawRingP(g, p) {
    var u = p.t / p.life, r = p.r0 + (p.r1 - p.r0) * (1 - (1 - u) * (1 - u)), a = (p.a || 1) * (u > 0.6 ? (1 - u) / 0.4 : 1), X = Math.round(p.x), Y = Math.round(p.y);
    g.globalAlpha = clamp(a, 0, 1);
    if (!p.big && r <= 37) {
      var R0 = SP.ringR, n = 0; while (n < R0.length - 1 && R0[n] < r) n++;
      var s = SP.ring[p.c][n]; g.drawImage(s, Math.round(p.x - s.width / 2), Math.round(p.y - s.height / 2));
    } else {      // 大きい輪は、その場で点を打つ（画面の中だけ）
      var cols = { w: '#ffffff', p: '#ff6ab8', c: '#58d8ff', g: '#ffd23c', h: '#6af0a0', r: '#ff4050' }, x = Math.round(r), y = 0, d = 1 - x, th = u < 0.5 ? 2 : 1;
      g.fillStyle = cols[p.c] || '#ffffff';
      while (x >= y) {
        ringDot(g, X + x, Y + y, th); ringDot(g, X - x, Y + y, th); ringDot(g, X + x, Y - y, th); ringDot(g, X - x, Y - y, th);
        ringDot(g, X + y, Y + x, th); ringDot(g, X - y, Y + x, th); ringDot(g, X + y, Y - x, th); ringDot(g, X - y, Y - x, th);
        y++; if (d < 0) d += 2 * y + 1; else { x--; d += 2 * (y - x) + 1; }
      }
    }
    g.globalAlpha = 1;
  }
  function ringDot(g, x, y, th) { if (x < -2 || y < -2 || x > FW + 1 || y > FH + 1) return; g.fillRect(x, y, th, th); }
  function drawFx(g, lay) {
    var i, p, n;
    for (i = 0; i < FXS.length; i++) {
      p = FXS[i]; if (p.lay !== lay || p.t < 0) continue;
      if (p.k === 0) {
        n = (p.t / p.step) | 0; if (n >= p.f.length) continue;
        if (p.f === SP.smoke) { g.globalAlpha = 0.6 - 0.3 * p.t / p.life; spr(g, p.f[n], p.x, p.y); g.globalAlpha = 1; }      // 煙は、うすく（上がるほど、もっとうすく）
        else spr(g, p.f[n], p.x, p.y);
      }
      else if (p.k === 1) { g.fillStyle = p.c[Math.min(p.c.length - 1, (p.t / p.life * p.c.length) | 0)]; g.fillRect(Math.round(p.x), Math.round(p.y), p.s, p.s); }
      else if (p.k === 2) drawRingP(g, p);
      else { g.fillStyle = 'rgba(10,8,32,0.3)'; g.fillRect(Math.round(p.x) - 1, Math.round(p.y), 3, 2); spr(g, p.f[((p.t + p.ph) >> 2) & 1], p.x, p.y - p.z); }
    }
  }

  // ---------------------------------------------------------------- 描く（敵）
  function dirIdx(ang, n) { return ((Math.round(ang / TAU * n) % n) + n) % n; }
  function aimAt(Z, x, y) { return Math.atan2(Z.y - y, Z.x - x); }
  // 砲塔つきの敵の、砲口の火（撃った直後の数コマ）。cd0 = 撃った直後の cd、len = 砲身の長さ
  function muzzle(g, e, x, y, ang, cd0, len) {
    var k = cd0 - e.cd; if (k < 0 || k > 5 || e.cd > cd0) return;
    spr(g, SP.mflash[k < 3 ? 0 : 1], x + Math.cos(ang) * (len + 2), y + Math.sin(ang) * (len + 2));
  }
  function drawGroundFoe(g, e, Z, t) {
    var x = Math.round(e.x), y = Math.round(e.y), a, d;
    if (y < -40 || y > FH + 40) return;
    switch (e.kind) {
      case 'boat':
        spr(g, SP.wake[(t >> 3) & 1], x, y - 14);
        g.globalAlpha = 0.28; spr(g, SP.boat.sh, x + 2, y + 3); g.globalAlpha = 1;
        g.fillStyle = '#ffffff'; g.fillRect(x - 3 - ((t >> 3) & 1), y + 16, 2, 1); g.fillRect(x + 2 + ((t >> 3) & 1), y + 16, 2, 1); g.fillRect(x - 6, y + 12 + ((t >> 4) & 1), 1, 2); g.fillRect(x + 5, y + 12 + ((t >> 4) & 1), 1, 2);      // へさきの波
        sprF(g, SP.boat, x, y, e.flash);
        a = aimAt(Z, e.x, e.y + 3); d = dirIdx(a, 16);
        sprF(g, SP.boatGun[d], x, y + 3, e.flash); muzzle(g, e, x, y + 3, d * TAU / 16, 100, 6);
        break;
      case 'mine':
        spr(g, SP.ripple[((t + e.t) >> 3) % 3], x, y + 1);
        sprF(g, SP.mine[((t + (e.t & 15)) >> 3) % 4 === 0 ? 1 : 0], x, y + (((t + e.t) >> 4) & 1), e.flash);
        break;
      case 'turret':
        sprF(g, SP.turret, x, y, e.flash);
        a = aimAt(Z, e.x, e.y); d = dirIdx(a, 16);
        sprF(g, SP.turretGun[d], x, y, e.flash); muzzle(g, e, x, y, d * TAU / 16, 90, 8);
        break;
      case 'tank':
        sprF(g, SP.tank[e.stop ? 0 : (e.t >> 2) % 3], x, y, e.flash);
        a = aimAt(Z, e.x, e.y); d = dirIdx(a, 16);
        sprF(g, SP.tankGun[d], x, y, e.flash); muzzle(g, e, x, y, d * TAU / 16, 80, 9);
        break;
    }
  }
  function drawAirFoe(g, e, t) {
    var s;
    if (e.kind === 'drone') s = SP.drone[(e.t >> 1) & 3];
    else if (e.kind === 'jet') s = (e.t < 47 ? SP.jet.s : e.dir > 0 ? SP.jet.r : SP.jet.l)[(e.t >> 1) & 1];
    else s = SP.carrier[(e.t >> 1) & 1];
    sprF(g, s, e.x, e.y, e.flash);
  }
  function airSprite(e) { return e.kind === 'drone' ? SP.drone[0] : e.kind === 'jet' ? (e.t < 47 ? SP.jet.s : e.dir > 0 ? SP.jet.r : SP.jet.l)[0] : SP.carrier[0]; }
  // 中ボス「トリトン」
  function drawMid(g, V) {
    var Z = V.Z, M = Z.mid, t = V.t, x = Math.round(M.x), y = Math.round(M.y), hk = M.hp / M.max, dm = hk > 0.6 ? 0 : hk > 0.3 ? 1 : 2, i, q, a, d;
    g.globalAlpha = 0.3; spr(g, SP.triton[0].sh, x + 3, y + 4); g.globalAlpha = 1;
    sprF(g, SP.triton[dm], x, y, M.flash);
    spr(g, SP.flag[(t >> 3) & 1], x + 4, y - 27);
    for (i = 0; i < 3; i++) {
      q = TRI_GUNS[i]; a = aimAt(Z, M.x + q[0], M.y + q[1]); if (i) a = clamp(a < -PI / 2 ? a + TAU : a, PI / 2 - 0.95, PI / 2 + 0.95);
      d = dirIdx(a, 16); sprF(g, SP.triGun[d], x + q[0], y + q[1], M.flash);
    }
    if (dm) { spr(g, SP.fire[(t >> 2) & 3], x - 14, y - 2); if (dm > 1) { spr(g, SP.fire[((t >> 2) + 2) & 3], x + 12, y - 18); spr(g, SP.fire[((t >> 2) + 1) & 3], x + 3, y + 30); } }
  }
  // 中ボスの残がい（燃えながら、沈んでいく）
  function drawWreck(g) {
    var w = ST.wreck; if (!w) return;
    var k = clamp((w.t - 70) / 70, 0, 1), x = Math.round(w.x + (w.t < 90 ? Math.sin(w.t * 1.7) * 1.2 : 0)), y = Math.round(w.y + k * 6);
    g.globalAlpha = 0.3 * (1 - k); spr(g, SP.triton[0].sh, x + 3, y + 4);
    g.globalAlpha = 1 - k; spr(g, w.t < 30 ? SP.triton[2] : SP.tritonWreck, x, y); g.globalAlpha = 1;
  }
  // ボス「アスピドケロン」
  function drawBoss(g, V) {
    var Z = V.Z, B = Z.boss, t = V.t, x = Math.round(B.x), y = Math.round(B.y), i, q, s;
    var em = Z.warnT > 0 ? 0 : clamp((B.y - 10) / 46, 0, 1), dead = B.dead ? (B.deadT || 0) : 0, sink = clamp((dead - 60) / 90, 0, 1);
    if (y < -110) return;
    if (dead) { x += Math.round(Math.sin(dead * 1.3) * (dead < 120 ? 1.5 : 0)); y += Math.round(sink * 4); }
    var fl = [], hx = x, hy = y + 50 + Math.round(Math.sin(t / 34) * 1.2), open = false;
    for (i = 0; i < 4; i++) fl.push(SP.flip[i][dead ? 3 : clamp(3 + Math.round(3 * Math.sin(t / 24 + (i > 1 ? 1.6 : 0) + (i % 2) * 0.5)), 0, 6)]);
    if (!B.dead && Z.warnT <= 0 && B.y >= 70) open = B.phase === 0 ? (B.t % 100 >= 34 && B.t % 100 <= 62) : true;
    // 海の中の影（浮かび上がる前。浮上したあとは、水面に落ちる影）
    g.globalAlpha = em < 1 ? 0.3 + 0.25 * em : 0.3 * (1 - sink);
    var ox = em < 1 ? 0 : 4, oy = em < 1 ? 0 : 5;
    for (i = 0; i < 4; i++) spr(g, fl[i].sh, x + FLIPS[i][0] + ox, y + FLIPS[i][1] + oy);
    spr(g, SP.head[0].sh, hx + ox, hy + oy); spr(g, SP.shell[0].sh, x + ox, y + oy);
    g.globalAlpha = 1;
    // まわりの白い波
    if (em > 0.2 && sink < 1) {
      var dense = em < 1 ? 2 : 1;
      for (i = 0; i < 44; i++) {
        if (((i * 7 + (t >> 2)) % (5 - dense)) > 1) continue;
        var th = i / 44 * TAU, rf = 1.05 + 0.035 * Math.sin(t / 9 + i * 2.4), fx = x + Math.cos(th) * 53 * rf, fy = y + Math.sin(th) * 47 * rf, h2 = (i * 13 + (t >> 3)) % 4;
        g.fillStyle = h2 ? '#ffffff' : '#c8ecff'; g.fillRect(Math.round(fx) - 1, Math.round(fy), h2 > 1 ? 3 : 2, h2 === 3 ? 2 : 1);
      }
    }
    var al2 = em >= 1 ? 1 - sink : em < 0.45 ? 0 : (em - 0.45) / 0.55;
    if (al2 <= 0.01) return;
    g.globalAlpha = al2;
    for (i = 0; i < 4; i++) spr(g, fl[i], x + FLIPS[i][0], y + FLIPS[i][1]);
    sprF(g, SP.head[open ? 1 : 0], hx, hy, B.flash);
    if (open && (t >> 1) % 2) { g.fillStyle = B.phase > 1 ? '#ffe9a0' : '#ffb040'; g.fillRect(hx - 3, hy + 3, 6, 3); }      // 口の中の火が明滅
    sprF(g, SP.shell[B.dead ? 2 : B.phase], x, y, B.flash);
    if (B.phase >= 2 || B.dead) { g.globalAlpha = al2 * (0.4 + 0.4 * Math.sin(t / 5)); spr(g, SP.shellGlow, x, y); g.globalAlpha = al2; }
    for (i = 0; i < B.guns.length; i++) {
      q = B.guns[i];
      if (q.hp > 0 && !B.dead) sprF(g, SP.bossGun[dirIdx(aimAt(Z, B.x + q.dx, B.y + q.dy), 16)], x + q.dx, y + q.dy, B.flash);
      else { spr(g, SP.gunDead, x + q.dx, y + q.dy); if (!sink) spr(g, SP.fire[((t >> 2) + i) & 3], x + q.dx, y + q.dy - 5); }
    }
    if (B.phase >= 1 && !sink) { spr(g, SP.fire[(t >> 2) & 3], x - 22, y + 4); if (B.phase >= 2 || B.dead) { spr(g, SP.fire[((t >> 2) + 2) & 3], x + 18, y - 24); spr(g, SP.fire[((t >> 2) + 1) & 3], x + 6, y + 30); spr(g, SP.fire[((t >> 2) + 3) & 3], x - 36, y - 12); } }
    g.globalAlpha = 1;
  }

  // ---------------------------------------------------------------- 描く（自機と仲間。細かい層）
  function rider(F, who, x, y, t, mode) {      // mode: 0 = ふつう、1 = 撃っている、2 = 倒れている
    var S = SP[who];
    if (who === 'saki') { sprH(F, S[(t >> 4) & 1], x, y); return; }
    sprH(F, mode === 2 ? S.down : mode === 1 && (t >> 1) % 2 === 0 ? S.atk : S.idle[(t >> 4) & 1], x, y);
  }
  function drawManta(F, V) {
    var Z = V.Z, G = V.G, t = V.t, P = V.pre, x = Z.x, y = Z.y, a = 1, sc = 1;
    if (P) {      // 出撃の前: 海の中から浮かび上がる
      if (P.rise < 0) return;
      a = clamp(P.rise / 26, 0, 1); y += (1 - a) * 5;
    } else if (Z.state === 'over') { a = clamp(Z.overT / 46, 0, 1); y += (1 - a) * 8; x += Math.sin(Z.overT * 0.9) * 1.5; }
    else if (Z.lost) return;
    var bank = clamp(Math.round((Z.bank || 0) * 2.2), -2, 2), flap = (t >> 3) & 3, m = SP.manta[bank + 2][flap], bob = [0, -0.5, 0, 0.5][flap];
    F.globalAlpha = a; sprH(F, m, x, y);
    if (!P) {      // 背の 3 人: 前から 咲 → 前に出ている子 → もう一人。切りかえの間は、左右に分かれて入れかわる
      var fw = G.pl.who, bw = fw === 'kurenai' ? 'aoi' : 'kurenai', C = G.pl.chars, k = Z.swapT > 0 ? 1 - Z.swapT / 12 : 1, arc = Math.sin(k * PI) * 5;
      var fy = y - 1 + bob + (1 - k) * 7, by2 = y + 6 + bob - (1 - k) * 7, land = ST && ST.landT > 0 ? -Math.sin(ST.landT / 14 * PI) * 3 : 0;
      rider(F, 'saki', x, y - 8 + bob + land, t, 0);
      if (k < 0.5) { rider(F, fw, x + arc, fy + land, t, 0); rider(F, bw, x - arc, by2 + land, t, C[bw].down ? 2 : 0); }
      else { rider(F, bw, x - arc, by2 + land, t, C[bw].down ? 2 : 0); rider(F, fw, x + arc, fy + land, t, C[fw].down ? 2 : ST && ST.atk > 0 ? 1 : 0); }
    }
    // 無敵の間: うすい光のまくが点滅（消えない）
    if (!P && Z.inv > 0 && Z.state === 'play' && (t >> 2) % 2) { F.globalAlpha = Z.inv > 30 ? 0.5 : 0.3; sprH(F, m.wh, x, y); }
    F.globalAlpha = 1;
    if (!P && Z.state === 'play' && R.input && R.input.down && R.input.down.dash) sprH(F, SP.core[(t >> 3) & 1], x, y);      // ゆっくり移動: 当たる点
  }

  // ---------------------------------------------------------------- 紅蒼交錯: 桃色と水色の大きな斬撃が X 字に走る
  var XP = [['#ffffff', '#ffc4e6', '#ff4fb0', '#a01068'], ['#ffffff', '#b8f4ff', '#37c8ff', '#1a4cc8']];
  function slash(g, cx, cy, slope, t, pal, dirSign) {
    if (t < 0 || t > 64) return;
    var grow = Math.min(1, t / 6), W = t < 9 ? 3 + t : 12 * Math.max(0, 1 - (t - 9) / 55), y, y0, y1;
    if (W < 0.6) return;
    // 斬撃は、上から下へ（dirSign = 1）走る。のびきるまでは、先のほうだけ
    y0 = 0; y1 = FH;
    if (grow < 1) { if (dirSign > 0) y1 = Math.round(FH * grow * 1.2); else y0 = Math.round(FH * (1 - grow * 1.2)); }
    for (y = Math.max(0, y0); y < Math.min(FH, y1); y++) {
      var dy = y - cy, k = Math.max(0, 1 - Math.abs(dy) / 240), w = W * (0.12 + 0.88 * Math.pow(k, 1.4)) + ((y * 7 + t * 3) % 5 < 2 ? 0.8 : 0);
      var xc = cx + dy * slope + Math.sin(dy / 70) * 6 * (slope > 0 ? 1 : -1), a, b;
      if (t > 8) {      // 残像（外へずれていく、細い影）
        var off = 4 + (t - 8) * 0.5; g.fillStyle = pal[3];
        if ((y + t) % 3) { g.fillRect(Math.round(xc - w - off), y, Math.max(1, Math.round(w * 0.5)), 1); g.fillRect(Math.round(xc + w * 0.5 + off), y, Math.max(1, Math.round(w * 0.5)), 1); }
      }
      a = Math.round(xc - w); b = Math.round(xc + w); g.fillStyle = pal[2]; g.fillRect(a, y, Math.max(1, b - a), 1);
      if (w > 2) { a = Math.round(xc - w * 0.62); b = Math.round(xc + w * 0.62); g.fillStyle = pal[1]; g.fillRect(a, y, Math.max(1, b - a), 1); }
      if (w > 3.4 || t < 12) { a = Math.round(xc - w * 0.3); b = Math.round(xc + w * 0.3); g.fillStyle = pal[0]; g.fillRect(a, y, Math.max(1, b - a), 1); }
    }
  }
  function drawCross(g, V) {
    var X = ST.cross; if (!X) return;
    var t = X.t, i;
    if (t < 46) { g.fillStyle = 'rgba(12,4,40,' + (0.34 * (t < 6 ? t / 6 : 1 - (t - 6) / 40)).toFixed(3) + ')'; g.fillRect(0, 0, FW, FH); }      // まわりを少し暗く（斬撃を目立たせる）
    slash(g, X.x, X.y, 0.78, t, XP[0], 1); slash(g, X.x, X.y, -0.78, t - 5, XP[1], 1);
    if (t === 3 || t === 9 || t === 16) bigRing(X.x, X.y, t === 3 ? 'p' : t === 9 ? 'c' : 'w', 250, 34);
    if (t > 5 && t < 24) {      // 交わる所の、十字の光
      var L = (t < 12 ? (t - 5) * 5 : 35 - (t - 12) * 3), th = t < 14 ? 3 : 1;
      g.fillStyle = '#ffffff'; g.fillRect(Math.round(X.x - L), Math.round(X.y - th / 2), L * 2, th); g.fillRect(Math.round(X.x - th / 2), Math.round(X.y - L), th, L * 2);
      g.fillStyle = '#fff6b0'; g.fillRect(Math.round(X.x - 4), Math.round(X.y - 4), 8, 8); g.fillStyle = '#ffffff'; g.fillRect(Math.round(X.x - 2), Math.round(X.y - 2), 4, 4);
    }
    if (t > 6 && t < 50 && t % 2 === 0) for (i = 0; i < 3; i++) {      // 斬撃にそって、火花
      var dy = rnd(-FH, FH), sg = Math.random() < 0.5 ? 1 : -1;
      fxPix(X.x + dy * 0.78 * sg + rnd(-6, 6), X.y + dy, rnd(-1, 1), rnd(-1, 1), 12, sg > 0 ? ['#ffffff', '#ffc4e6', '#ff4fb0'] : ['#ffffff', '#b8f4ff', '#37c8ff'], { scroll: 0, s: Math.random() < 0.4 ? 2 : 1 });
    }
  }

  // ---------------------------------------------------------------- 入口
  function build() {
    SP = {}; BAD = [];
    buildFoes(); buildTriton(); buildBoss(); buildChars(); buildShots(); buildFx();
    resetState();
  }

  R.VSArt = {
    build: function (env) { FW = env.FW; FH = env.FH; build(); },
    reset: function () { resetState(); },
    event: function (name, o) { if (SP) onEvent(name, o || {}); },
    update: function (V) { if (SP) tick(V, true); },
    idle: function (V) { if (SP) tick(V, false); },
    // 地形のすぐ上: 水面の泡 → 地上の敵 → 残がい → 中ボス・ボス → 空のものの影
    drawGround: function (g, V) {
      if (!SP) return; if (!ST) resetState();
      LV = V;
      var Z = V.Z, t = V.t, i, e, s;
      drawFx(g, 0);
      for (i = 0; i < Z.foes.length; i++) { e = Z.foes[i]; if (e.w !== undefined) drawGroundFoe(g, e, Z, t); }
      for (i = 0; i < DEC.length; i++) {
        e = DEC[i];
        if (e.sink) { var k = clamp((e.t - 30) / (e.life - 30), 0, 1); g.globalAlpha = 1 - k; spr(g, e.s, e.x, e.y + k * 3); g.globalAlpha = 1; }
        else spr(g, e.s, e.x, e.y);
      }
      drawWreck(g);
      if (Z.mid) drawMid(g, V);
      if (Z.boss) drawBoss(g, V);
      // 影（右下へ）: 空の敵・アイテム・たまりんの竜・マンタ
      g.globalAlpha = 0.26;
      for (i = 0; i < Z.foes.length; i++) { e = Z.foes[i]; if (e.w === undefined) { s = airSprite(e); spr(g, s.sh, e.x + (e.kind === 'carrier' ? 10 : 7), e.y + (e.kind === 'carrier' ? 13 : 9)); } }
      for (i = 0; i < Z.items.length; i++) { e = Z.items[i]; s = SP.item[e.k] ? SP.item[e.k][0] : SP.item.star[0]; spr(g, s.sh, e.x + 4, e.y + 6); }
      if (Z.tam) { s = SP.dragon[[0, 2, 4, 2][(Z.tam.t >> 2) & 3]].sh; g.drawImage(s, Math.round(Z.tam.x + 9 - s.ax * DRK), Math.round(Z.tam.y + 14 - s.ay * DRK), s.width * DRK, s.height * DRK); }
      var P = V.pre, show = P ? P.rise >= 8 : (Z.state === 'play' || (Z.state === 'done' && !Z.lost));
      if (show) { s = SP.manta[2][(t >> 3) & 3].sh; g.globalAlpha = 0.24; g.drawImage(s, Math.round(Z.x + 2.5 - s.ax / 2), Math.round(Z.y + 4 - s.ay / 2), s.width / 2, s.height / 2); }
      g.globalAlpha = 1;
    },
    // 空の敵・アイテム・自機の弾・たまりんの火
    drawAir: function (g, V) {
      if (!SP) return;
      var Z = V.Z, t = V.t, i, e, s;
      for (i = 0; i < Z.foes.length; i++) { e = Z.foes[i]; if (e.w === undefined) drawAirFoe(g, e, t); }
      for (i = 0; i < Z.items.length; i++) {
        e = Z.items[i]; s = SP.item[e.k] || SP.item.star;
        spr(g, e.k === 'star' ? s[(e.t >> 2) & 3] : s[e.t % 36 < 12 ? 1 + ((e.t % 36) >> 2) : 0], e.x, e.y + Math.round(Math.sin(e.t / 9) * 1.2));
      }
      for (i = 0; i < Z.shots.length; i++) {
        e = Z.shots[i];
        if (e.k === 'needle') spr(g, SP.needle, e.x, e.y);
        else if (e.k === 'fire') spr(g, SP.fire[((t >> 1) + i) & 3], e.x, e.y);
        else spr(g, SP.crescent[clamp(Math.round((Math.atan2(e.vy, e.vx) + PI / 2) / 0.15) + 3, 0, 6)], e.x, e.y);
      }
    },
    // 細かい層: マンタと 3 人、たまりんの竜。出撃の前は、桟橋の先に 3 人とたまりんが立つ
    drawChars: function (F, V) {
      if (!SP) return; if (!ST) resetState();
      var Z = V.Z, t = V.t, P = V.pre;
      if (P) {
        var pier = (R.VSBg && R.VSBg.pier) || { x: 150, w: 46 }, py = FH - (pier.w - Z.scroll) - 5;
        rider(F, 'saki', pier.x + 6, py + Math.round(Math.sin(t / 20)) * 0.5, t, 0);
        rider(F, 'aoi', pier.x + 18, py + Math.round(Math.sin(t / 23 + 1)) * 0.5, t, 0);
        rider(F, 'kurenai', pier.x + 30, py + Math.round(Math.sin(t / 17 + 2)) * 0.5, t, 0);
        sprH(F, SP.tama, pier.x + 43, py + 1 + Math.round(Math.sin(t / 9)) * 0.5);
      }
      drawManta(F, V);
      if (Z.tam) { var T = Z.tam, w = [0, 1, 2, 1][(T.t >> 2) & 3], open = T.x > 6 && T.x < FW - 6 && T.t % 5 < 3 ? 1 : 0, ds = SP.dragon[w * 2 + open]; F.drawImage(ds, Math.round((T.x - ds.ax * DRK) * 2) / 2, Math.round((T.y - ds.ay * DRK) * 2) / 2, ds.width * DRK, ds.height * DRK); }
    },
    // いちばん上: 爆発・火花・水しぶき → 交錯の斬撃 → 敵弾（いつも見えるように、最後）→ 画面の光
    drawTop: function (g, V) {
      if (!SP) return; if (!ST) resetState();
      var Z = V.Z, f = (V.t >> 2) & 1, i, b, s;
      drawFx(g, 1);
      drawCross(g, V);
      for (i = 0; i < Z.eb.length; i++) {
        b = Z.eb[i]; s = SP.eb[b.c] || SP.eb.r; s = s[b.r ? 1 : 0][f];
        if (b.c === 'v') s = s[dirIdx(Math.atan2(b.vy, b.vx), 16)];
        g.drawImage(s, Math.round(b.x - s.width / 2), Math.round(b.y - s.height / 2));
      }
      if (ST.red > 0) { g.fillStyle = 'rgba(255,30,60,' + (ST.red / 12 * 0.3).toFixed(3) + ')'; g.fillRect(0, 0, FW, FH); }
      if (ST.flash > 0) { g.fillStyle = 'rgba(255,255,255,' + Math.min(0.85, ST.flash / 8).toFixed(3) + ')'; g.fillRect(0, 0, FW, FH); }
    },
    // 確認用: 作った絵の一覧（名前・キャンバス）、行の長さが合っていない絵、粒の数
    debug: {
      list: function () {
        var out = [];
        (function walk(o, pre) {
          if (!o) return;
          if (o.getContext) { out.push({ n: pre, c: o }); return; }
          if (typeof o !== 'object') return;
          for (var k in o) walk(o[k], pre ? pre + '.' + k : k);
        })(SP, '');
        return out;
      },
      bad: function () { return BAD; },
      count: function () { return FXS.length + DEC.length; }
    }
  };
})();
