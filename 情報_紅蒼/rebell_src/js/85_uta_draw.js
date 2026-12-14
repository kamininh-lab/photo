// 第4章 第5話「百合ヶ浜」の絵（85_uta.js の R.Uta が呼ぶ。2026-12-13。中身は私の解釈）。
//   背景（480x270 の粗い絵）: 夜明け前の海・青い月と紅い月・沖の帝国の船・白い砂の浜・海の上の「月の門」（潮が満ちるほど、輪が閉じて光る）・満ちてくる潮。
//   人物（細かい層）: 左に紅と蒼、右に角崎卿（REBELL_KADO.battle の戦うコマ）、まん中の奥に ひなた・ひまり・レオナ・咲。終わりの会話で、海の上にルイ。
//   HUD（1920x1080）: 二つの段と音符・札・潮と星砂・角崎卿の番の数・ひとこと。
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, I = R.input, PI = Math.PI, W = 480, H = 270, clamp = R.clamp || function (v, a, b) { return v < a ? a : v > b ? b : v; };
  var COL = { kurenai: '#ff4fb0', aoi: '#37e6ff', saki: '#7ad8ff', himari: '#ff9ac8', leona: '#9aa8ff', hinata: '#ffb24a', kado: '#e0b8ff' };
  var NM = { kurenai: '紅', aoi: '蒼', saki: '大倉', himari: 'ひまり', leona: 'レオナ', hinata: 'ひなた', kado: '角崎卿' };
  var JX = 440, LY = [270, 390], PXE = 92, OL = '#120a30';      // 斬る輪の x・段の y・8 分音符 1 つぶんの幅
  var cvBg = null, cvLo = null, gLo = null, IMG = {}, ICON = {}, C = null;
  function hash(n) { n = (n | 0) * 374761393; n = (n ^ (n >>> 13)) * 1274126177; n = n ^ (n >>> 16); return ((n >>> 0) % 10007) / 10007; }
  function load(src) { var im = new Image(); im.src = src; return im; }
  function ready(im) { return im && im.complete && im.naturalWidth; }
  function setup() {
    var D;
    C = R.Uta.core;
    if (!cvLo) { cvLo = R.mk(W, H); gLo = cvLo.getContext('2d'); gLo.imageSmoothingEnabled = false; cvBg = R.mk(W, H); paintBg(cvBg.getContext('2d')); }
    D = window.REBELL_KADO; if (D && !IMG.kado) { if (D.battle) IMG.kado = load(D.battle.img); if (D.pics && D.pics.normal) ICON.kado = load(D.pics.normal); }
    D = window.REBELL_HIMARI; if (D && !IMG.himari) { IMG.himari = load(D.img); if (D.icons) ICON.himari = load(D.icons.normal); }
    D = window.REBELL_LEONA; if (D && !IMG.leona) { IMG.leona = load(D.img); if (D.icons) ICON.leona = load(D.icons.normal); }
    D = window.REBELL_SAKI; if (D && !IMG.saki) { IMG.saki = load(D.img); if (D.pics && D.pics.normal) ICON.saki = load(D.pics.normal); }
    D = window.REBELL_HIBI; if (D && !IMG.hinata) { IMG.hinata = load(D.img); if (D.pics && D.pics.smile) ICON.hinata = load(D.pics.smile); }
    D = window.REBELL_RUI; if (D && !IMG.rui) IMG.rui = load(D.img);
  }

  // ================================================================ 背景
  function paintBg(g) {
    var i, x, y, gr = g.createLinearGradient(0, 0, 0, 150);
    gr.addColorStop(0, '#05061c'); gr.addColorStop(0.55, '#0c1640'); gr.addColorStop(1, '#1c3a6e'); g.fillStyle = gr; g.fillRect(0, 0, W, 150);
    for (i = 0; i < 110; i++) { x = hash(i * 7 + 1) * W; y = hash(i * 13 + 5) * 138; g.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.6 * hash(i * 3)) + ')'; g.fillRect(x | 0, y | 0, 1, 1); }
    // 紅い月（小さく、遠く）
    gr = g.createRadialGradient(92, 38, 1, 92, 38, 26); gr.addColorStop(0, 'rgba(255,90,140,0.4)'); gr.addColorStop(1, 'rgba(255,90,140,0)'); g.fillStyle = gr; g.fillRect(60, 6, 64, 64);
    g.fillStyle = '#ff5a8c'; g.beginPath(); g.arc(92, 38, 7, 0, PI * 2); g.fill(); g.fillStyle = '#ff9ab8'; g.fillRect(89, 34, 3, 2);
    // 青い月（大きく、門の真上）
    gr = g.createRadialGradient(300, 50, 4, 300, 50, 70); gr.addColorStop(0, 'rgba(140,200,255,0.55)'); gr.addColorStop(1, 'rgba(140,200,255,0)'); g.fillStyle = gr; g.fillRect(220, 0, 160, 130);
    g.fillStyle = '#cfe8ff'; g.beginPath(); g.arc(300, 50, 21, 0, PI * 2); g.fill(); g.fillStyle = '#a8cff5'; g.beginPath(); g.arc(306, 45, 5, 0, PI * 2); g.fill(); g.beginPath(); g.arc(292, 57, 3.5, 0, PI * 2); g.fill();
    // 海
    gr = g.createLinearGradient(0, 150, 0, H); gr.addColorStop(0, '#16407a'); gr.addColorStop(0.4, '#0e2c5e'); gr.addColorStop(1, '#0a1c44'); g.fillStyle = gr; g.fillRect(0, 150, W, 120);
    // 与論島の影（左の水平線）と、沖の帝国の船
    g.fillStyle = '#070c24'; g.beginPath(); g.moveTo(0, 150); g.lineTo(0, 141); g.quadraticCurveTo(40, 133, 86, 140); g.quadraticCurveTo(120, 144, 150, 150); g.fill();
    [[412, 1], [440, 1.3], [466, 0.9]].forEach(function (s) { var sx = s[0], k = s[1]; g.fillStyle = '#060818'; g.fillRect(sx - 9 * k, 146, 18 * k, 4); g.fillRect(sx - 4 * k, 142, 8 * k, 4); g.fillRect(sx - 1, 137, 2, 5); g.fillStyle = '#ff4a6a'; g.fillRect(sx, 137, 1, 1); g.fillStyle = '#c070ff'; g.fillRect(sx - 6 * k, 147, 1, 1); g.fillRect(sx + 5 * k, 147, 1, 1); });
    // 月の光の道
    for (i = 0; i < 26; i++) { y = 152 + i * 2.4; g.fillStyle = 'rgba(170,215,255,' + (0.3 - i * 0.008) + ')'; g.fillRect(300 - 6 - i * 1.1 + (hash(i) - 0.5) * 8, y, 12 + i * 2.2, 1); }
  }
  function sand(g, t) {      // 白い砂の浜（左右の端は、海へ落ちていく）
    var gr = g.createLinearGradient(0, 206, 0, H); gr.addColorStop(0, '#f4f1e4'); gr.addColorStop(0.5, '#dcd8cc'); gr.addColorStop(1, '#a8b0c8');
    g.fillStyle = gr; g.beginPath(); g.moveTo(-10, H); g.quadraticCurveTo(20, 214, 110, 209); g.lineTo(380, 209); g.quadraticCurveTo(462, 214, W + 10, H); g.fill();
    g.fillStyle = 'rgba(255,255,255,0.7)'; for (var i = 0; i < 46; i++) { var x = 20 + hash(i * 11) * 440, y = 213 + hash(i * 17) * 50; if ((i + (t >> 4)) % 7 === 0) g.fillRect(x | 0, y | 0, 1, 1); }      // 星砂のきらめき
  }
  function gate(g, t, v, open) {      // 月の門: 水平線の上の光の輪。open（潮）が進むほど、輪が閉じて、中が光る
    if (v <= 0.01) return;
    var cx = 300, cy = 150, r = 44, a = PI * (0.3 + 0.7 * open), i, gr;
    gr = g.createRadialGradient(cx, cy - 8, 2, cx, cy - 8, r + 12); gr.addColorStop(0, 'rgba(150,210,255,' + (0.1 + 0.45 * open) * v + ')'); gr.addColorStop(1, 'rgba(150,210,255,0)');
    g.fillStyle = gr; g.beginPath(); g.arc(cx, cy, r + 12, PI, 0); g.fill();
    g.strokeStyle = 'rgba(224,184,255,' + 0.9 * v + ')'; g.lineWidth = 2; g.beginPath(); g.arc(cx, cy, r, PI * 1.5 - a / 2, PI * 1.5 + a / 2); g.stroke();
    g.strokeStyle = 'rgba(255,255,255,' + 0.8 * v + ')'; g.lineWidth = 0.7; g.beginPath(); g.arc(cx, cy, r - 3, PI * 1.5 - a / 2, PI * 1.5 + a / 2); g.stroke();
    for (i = 0; i < 12; i++) { var an = PI + (i + 0.5) / 12 * PI + Math.sin(t * 0.01) * 0.04, on = Math.abs(an - PI * 1.5) < a / 2; g.fillStyle = on ? 'rgba(255,240,200,' + (0.6 + 0.4 * Math.sin(t * 0.1 + i)) * v + ')' : 'rgba(200,160,255,' + 0.25 * v + ')'; g.fillRect(Math.round(cx + Math.cos(an) * (r + 6)) - 1, Math.round(cy + Math.sin(an) * (r + 6)) - 1, 2, 3); }      // 輪のまわりの、歌の字
    g.fillStyle = 'rgba(190,225,255,' + 0.25 * v * open + ')'; g.fillRect(cx - 5, 71, 10, 79);      // 月から門へ降りる光
    g.strokeStyle = 'rgba(224,184,255,' + 0.3 * v + ')'; g.lineWidth = 1; g.beginPath(); g.ellipse(cx, cy + 4, r, 5, 0, 0, PI * 2); g.stroke();
  }
  function scene() {
    var g = gLo, Z = C.z(), t = Z.t + Z.idleT, i, y, tv = Z.tideV / C.TIDE_MAX, wy;
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(cvBg, 0, 0);
    for (i = 0; i < 16; i++) { y = 156 + i * 3.4; g.fillStyle = 'rgba(160,210,255,' + (0.1 + 0.08 * Math.sin(t * 0.04 + i)) + ')'; g.fillRect(((hash(i * 5) * W + t * (0.1 + i * 0.012)) % (W + 40)) - 40, y, 18 + i * 2, 1); }
    gate(g, t, Z.gate, Z.state === 'flood' ? 1 : Z.gateHold != null ? Z.gateHold : tv);      // gateHold = 決着のあと、半ば開いたままの門（潮の高さから切りはなす）
    if (Z.rui.a > 0.01) { g.fillStyle = 'rgba(190,230,255,' + 0.35 * Z.rui.a + ')'; g.beginPath(); g.ellipse(300, 204, 16, 3, 0, 0, PI * 2); g.fill(); }
    sand(g, t);
    // 満ちてくる潮（手前から、浜をのむ）
    wy = H - 4 - tv * 44 + Math.sin(t * 0.05) * 1.2;
    g.fillStyle = 'rgba(22,70,130,0.6)'; g.fillRect(0, wy, W, H - wy); g.fillStyle = 'rgba(190,230,255,0.75)'; for (i = 0; i < W; i += 6) g.fillRect(i + ((t >> 3) % 6), Math.round(wy + Math.sin(i * 0.2 + t * 0.06) * 1.2), 4, 1);
    Z.fx.forEach(function (f) { g.fillStyle = f.c; g.globalAlpha = Math.min(1, f.t / 10); g.fillRect(Math.round(f.x), Math.round(f.y), 2, 2); }); g.globalAlpha = 1;
    if (Z.dawn > 0.01) { var gr = g.createLinearGradient(0, 60, 0, 160); gr.addColorStop(0, 'rgba(255,170,150,0)'); gr.addColorStop(1, 'rgba(255,190,140,' + 0.55 * Z.dawn + ')'); g.fillStyle = gr; g.fillRect(0, 0, W, 160); g.fillStyle = 'rgba(255,230,200,' + 0.12 * Z.dawn + ')'; g.fillRect(0, 0, W, H); }
    if (Z.state === 'flood') { g.fillStyle = 'rgba(40,90,200,' + Math.min(0.5, Z.seq / 160) + ')'; g.fillRect(0, 0, W, H); }
    if (Z.white > 0) { g.fillStyle = 'rgba(255,255,255,' + Z.white + ')'; g.fillRect(0, 0, W, H); }
  }

  // ================================================================ 人物
  function spr(F, im, f, x, y, face, k, a) { if (!ready(im) || !f) return; F.save(); F.globalAlpha = a === undefined ? 1 : a; F.translate(x, y); F.scale(face * k, k); F.drawImage(im, f[0], f[1], f[2], f[3], -f[4], -f[5], f[2], f[3]); F.restore(); }
  function shadow(F, x, y, w) { F.fillStyle = 'rgba(20,30,70,0.3)'; F.beginPath(); F.ellipse(x, y, w, w * 0.3, 0, 0, PI * 2); F.fill(); }
  function fr(D, g, i) { var a = D && D.frames && D.frames[g]; return a ? a[i % a.length] : null; }
  function heroFrame(who, Z, t) {
    var h = Z.hero[who], S = R.SPR[who], n;
    if (G.pl.chars[who].down || Z.state === 'lost' || (Z.state === 'over' && Z.overA > 10)) return R.frame(who, 'down', 2);
    if (h.hurt > 0) return R.frame(who, 'hurt', 0);
    if (h.atk > 0) { n = S.atk.length; return R.frame(who, 'atk', clamp(((1 - h.atk / 16) * n) | 0, 0, n - 1)); }
    if (S.stance && (Z.state === 'play' || Z.state === 'card')) return R.frame(who, 'stance', S.stance.length > 2 ? 1 + ((t >> 5) & 1) : (t >> 4) % S.stance.length);      // 2026-12-14: 新しいシートの構えは 0 → 2 で構えていく並びなので、構えきった 2 コマだけを回す
    return R.frame(who, 'idle', (t >> 4) % 4);
  }
  // 角崎卿のコマ（2026-12-13 の夕方: ユーザーが作り直した 80 コマ。REBELL_KADO.battle.frames は「動きの名前 → 4 コマ」。make_imperial2.py）
  //   動き: idle 待機 / declare 宣告 / kneel 膝をつく / turn 振り返り / draw 抜刀 / gale 疾風 / rise 斬り上げ / fall 斬り下ろし / bow 一礼 / laugh 高笑い /
  //         chant 詠唱 / moon 月の光 / ward 結界 / sleeve 袖の舞 / dragon 紫龍 / exit 花びらの退場
  //   会話の所作（65_talk.js の台詞の kpose）: [動き, コマの並び, 1 コマの長さ]。台詞のはじめから順に見せて、並びの終わりで止まる。kpose の無い台詞は、表情（face）から選ぶ
  var KSEQ = {
    bow: ['bow', [0, 1, 2, 3, 3, 3, 2, 1, 0], 8], intro: ['declare', [0], 8], point: ['declare', [0, 1, 2], 9], high: ['declare', [1, 2, 3], 10],
    chuckle: ['laugh', [0, 1, 2], 11], muse: ['laugh', [0, 1], 14], card: ['chant', [0, 1], 12], draw: ['draw', [0, 1, 2, 3], 8], sleeve: ['sleeve', [0, 1, 2, 3, 0], 9],
    back: ['turn', [0, 1, 2], 12], glance: ['turn', [2, 3], 16], moon: ['moon', [0, 0, 1, 2, 3], 15], kneel: ['kneel', [3], 8], stagger: ['kneel', [0], 8]
  };
  var KFACE = { elegant: 'point', pleased: 'chuckle', scheme: 'muse', think: 'muse', dark: 'high', attack: 'draw', surprise: 'stagger' };
  function evSeen(tk, name) { for (var i = 0; i <= tk.i && i < tk.lines.length; i++) if (tk.lines[i].ev === name) return true; return false; }
  function kadoFrame(Z, t, tk, ln) {
    var D = window.REBELL_KADO, B = D && D.battle, F = B && B.frames, k = Z.kado, p = k.pose, pt = k.pt, q, n, mine = !!(tk && ln && ln.who === 'kado');
    if (!F || !F.exit) return null;
    function at(g, i) { var a = F[g]; return a[clamp(i | 0, 0, a.length - 1)]; }
    function seq(s, age) { return at(s[0], s[1][clamp((age / s[2]) | 0, 0, s[1].length - 1)]); }
    function idle() { n = t % 117; return at('idle', n < 42 ? 0 : n < 65 ? 1 : n < 71 ? 2 : n < 99 ? 3 : 0); }      // 息づかいと まばたき（動作プレビューと同じ間）
    // 花びらになって去る・花びらの中から現れる（透明度に合わせて、4 コマを送る）
    if (k.leave || (k.show && k.a < 0.995)) return at('exit', (1 - k.a) * 4);
    // 倒れる・起きる・番を落とす（のけぞる → ひざをつく）・番を取る（高笑い）
    if (p === 'down') return at('kneel', pt < 8 ? 0 : pt < 20 ? 1 : 2);
    if (p === 'getup') return at('kneel', pt < 18 ? 2 : 3);
    if (p === 'hitbig') return at('kneel', pt < 14 ? 0 : pt < 30 ? 1 : 2);
    if (p === 'hit' && pt < 44) return at('kneel', pt < 14 ? 0 : pt < 32 ? 1 : 3);
    if (p === 'counter' && pt < 60) return at('laugh', pt < 8 ? 1 : pt < 18 ? 2 : (((pt - 18) / 10) | 0) % 2 ? 2 : 3);
    // 会話
    if (tk) {
      if (tk.key === 'yurigahama_end') {
        if (tk.i < 2 && !(mine && ln.kpose && ln.kpose !== 'kneel')) return at('kneel', 3);      // 倒されたあと: 片ひざのまま、二人を見上げる
        if (evSeen(tk, 'drop') && !(mine && ln.ev === 'drop')) return at('moon', (t >> 5) & 1 ? 2 : 3);      // 手のひらに受けた光を、持ったまま
      }
      if (mine) { q = KSEQ[ln.kpose] || KSEQ[KFACE[ln.face]]; if (q) return seq(q, tk.t - (ln.ev === 'kado' ? 44 : 0)); }
      return idle();
    }
    if (Z.state === 'play') {
      if (Z.rd.def.kind === 'ju') {
        if (Z.ri >= 9) return k.k > 0 ? at('dragon', k.k > 6 ? 2 : 3) : at('dragon', (t >> 4) & 1);      // 奥義: 胸の光から、紫の龍。音符がとどく拍で、龍を放つ
        return k.k > 0 ? at('chant', 3) : at('chant', (t >> 5) & 1 ? 2 : 1);      // 詠唱: 短冊の札をかかげて詠む。音符がとどく拍で、札を放つ
      }
      if (k.k > 0) { n = (12 - k.k) >> 2; return Z.ri >= 6 ? at('gale', 1 + n) : Z.ri >= 3 ? at('fall', n) : at('rise', 1 + n); }      // 太刀: 序 = 斬り上げ・破 = 斬り下ろし・急（玉龍閃）= 疾風
      return at('draw', 3);
    }
    if (Z.state === 'card') return Z.rd.def.kind !== 'ju' ? at('draw', pt >> 3) : Z.ri >= 9 ? at('dragon', pt < 24 ? 0 : 1) : at('chant', pt < 12 ? 0 : (t >> 5) & 1 ? 2 : 1);      // 番の札: 剣の番は抜刀、呪の番は短冊の札を取り出す
    return idle();
  }
  function chars(F, SCALE, ox, oy) {
    var Z = C.z(), t = Z.t + Z.idleT, p = G.pl, f, n, D, tk = G.state === 'talk' ? G.talk : null, ln = tk && tk.lines ? tk.lines[tk.i] : null, sp = ln ? ln.who : (Z.speech ? Z.speech.who : '');
    F.save(); F.setTransform(SCALE, 0, 0, SCALE, ox * SCALE, oy * SCALE); F.imageSmoothingEnabled = false;
    // 奥: 見守る 4 人
    D = window.REBELL_HIBI; n = Z.npc.hinata; shadow(F, 166, 219, 7); spr(F, IMG.hinata, fr(D, n.pose === 'victory' ? 'victory' : (sp === 'hinata' || sp === 'hibi') ? 'taunt' : 'idle', t >> 4), 166, 219, 1, 0.5);
    D = window.REBELL_HIMARI; n = Z.npc.himari; shadow(F, 194, 217, 7); spr(F, IMG.himari, fr(D, n.pose && D && D.frames[n.pose] ? n.pose : sp === 'himari' ? 'talk' : 'idle', t >> 4), 194, 217, 1, 0.46);
    D = window.REBELL_LEONA; n = Z.npc.leona; shadow(F, 216, 218, 7); spr(F, IMG.leona, fr(D, n.pose && D && D.frames[n.pose] ? n.pose : sp === 'leona' ? 'device' : 'idle', t >> 4), 216, 218, 1, 0.5);
    D = window.REBELL_SAKI; shadow(F, 240, 217, 7); spr(F, IMG.saki, fr(D, 'idle', t >> 4), 240, 217, -1, 0.48);
    // ルイ（終わりの会話。門の前の、水の上）
    //   2026-12-13: 作り直したドット絵（1 つの動き = 4 コマ）。所作は、台詞のはじめから順に見せて、最後のコマで止める（D.seq）。去るときは、花びらになって消える
    if (Z.rui.a > 0.01 && (D = window.REBELL_RUI) && D.seq) {
      n = t % 200; f = n < 4 ? D.frames.idle[1] : n < 9 ? D.frames.idle[2] : n < 13 ? D.frames.idle[1] : D.frames.idle[(t >> 6) & 1 ? 3 : 0];
      if (!Z.rui.on) f = D.seq('vanish', (1 - Z.rui.a) * 4, 1);
      else if (tk && (sp === 'ruiN' || sp === 'rui')) f = ln.rpose && D.frames[ln.rpose] ? D.seq(ln.rpose, tk.t, 8) : ln.face === 'think' ? D.seq('think', tk.t, 8) : ln.face === 'gentle' ? D.seq('offer', tk.t, 8) : ln.face === 'sad' ? D.seq('chest', tk.t, 9) : D.frames.wind[[1, 2, 3, 2][(t >> 4) & 3]];
      spr(F, IMG.rui, f, 300, 204 + Math.sin(t * 0.04) * 1.2, -1, 0.56, Z.rui.on ? Z.rui.a : Math.min(1, Z.rui.a * 2.2));
    }
    // 角崎卿
    if (Z.kado.a > 0.01) {
      //   2026-12-13: ユーザーが作り直した大きなドット絵（REBELL_KADO.battle。k = 描くときの倍率）。細かい絵なので、ここだけ なめらかに縮める
      //   同じ日の夕方の 80 コマ: 太刀筋・短冊の札・月の光・紫の龍・花びらは、絵の中に入っている（前は、ここで手で描いていた）
      var KK = (window.REBELL_KADO.battle && window.REBELL_KADO.battle.k) || 0.95;
      var kPetal = Z.kado.leave || (Z.kado.show && Z.kado.a < 0.995), kA = kPetal ? Math.min(1, Z.kado.a * 2.2) : Z.kado.a;      // 花びらのコマは、最後まで見えるように、濃いめに出す
      f = kadoFrame(Z, t, tk, ln); shadow(F, 388, 234, 12 * Z.kado.a);
      F.imageSmoothingEnabled = true; F.imageSmoothingQuality = 'high';
      spr(F, IMG.kado, f, 388, 234, -1, KK, kA);
      if (Z.kado.flash > 0 && (Z.kado.flash >> 1) % 2) { F.globalCompositeOperation = 'lighter'; spr(F, IMG.kado, f, 388, 234, -1, KK, 0.8); F.globalCompositeOperation = 'source-over'; }
      F.imageSmoothingEnabled = false;
    }
    // 蒼と紅
    [['aoi', 78, 236], ['kurenai', 112, 233]].forEach(function (q) {
      var who = q[0], h = Z.hero[who];
      if (!R.SPR[who]) return;
      shadow(F, q[1], q[2], 10);
      if (!(h.hurt > 0 && (h.hurt >> 1) % 2)) R.drawFrame(F, heroFrame(who, Z, t + (who === 'aoi' ? 8 : 0)), q[1] + (h.atk > 8 ? 6 : 0), q[2], 0.8, 1);
      if (h.atk > 6) { F.strokeStyle = COL[who]; F.globalAlpha = (h.atk - 6) / 10; F.lineWidth = 2.5; F.lineCap = 'round'; F.beginPath(); F.arc(q[1] + 18, q[2] - 26, 26, -1.2, 0.9); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 0.8; F.stroke(); F.globalAlpha = 1; }
    });
    // 紅蒼交錯
    if (Z.state === 'finish' && Z.seq >= 20 && Z.seq < 60) {
      var u = (Z.seq - 20) / 40, Ln = 70 * Math.min(1, u * 3); F.lineCap = 'round'; F.globalAlpha = 1 - u * 0.8;
      [[COL.kurenai, -1], [COL.aoi, 1]].forEach(function (c) { F.strokeStyle = c[0]; F.lineWidth = 5; F.beginPath(); F.moveTo(388 - c[1] * Ln, 206 + Ln * 0.6); F.lineTo(388 + c[1] * Ln, 206 - Ln * 0.6); F.stroke(); F.strokeStyle = '#ffffff'; F.lineWidth = 1.5; F.stroke(); });
      F.globalAlpha = 1;
    }
    // 手前の潮（足もとをぬらす）
    var wy = H - 4 - Z.tideV / C.TIDE_MAX * 44; if (wy < 238) { F.fillStyle = 'rgba(22,70,130,0.42)'; F.fillRect(0, wy + 1.5, W, H - wy); }
    if (Z.fade > 0.01) { F.globalAlpha = Z.fade; F.fillStyle = '#06041a'; F.fillRect(-8, -8, W + 16, H + 16); F.globalAlpha = 1; }
    F.restore();
  }

  // ================================================================ HUD（1920x1080）
  function bar(g2, x, y, w, h, v, c1, c2) {
    g2.fillStyle = 'rgba(10,6,30,0.75)'; g2.fillRect(x - 3, y - 3, w + 6, h + 6);
    var gr = g2.createLinearGradient(x, 0, x + w, 0); gr.addColorStop(0, c1); gr.addColorStop(1, c2 || c1); g2.fillStyle = gr; g2.fillRect(x, y, Math.round(w * clamp(v, 0, 1)), h);
    g2.strokeStyle = 'rgba(255,255,255,0.8)'; g2.lineWidth = 2; g2.strokeRect(x - 1, y - 1, w + 2, h + 2);
  }
  function faceIcon(g2, who, x, y) {
    var U = R.UI, im = ICON[who], k, w, h;
    if (who === 'kurenai' || who === 'aoi') { if (U.drawFace) U.drawFace(g2, who, 'normal', 'hud', x, y + 14, 88, 60); return; }
    if (!ready(im)) return;
    k = Math.min(88 / im.naturalWidth, 88 / im.naturalHeight); w = im.naturalWidth * k; h = im.naturalHeight * k; g2.drawImage(im, x + (88 - w) / 2, y + (88 - h) / 2, w, h);
  }
  function box(g2, x, y, w, h, c, a) { g2.fillStyle = 'rgba(18,10,48,' + (a || 0.86) + ')'; g2.fillRect(x, y, w, h); g2.strokeStyle = c; g2.lineWidth = 3; g2.strokeRect(x, y, w, h); }
  function disc(g2, x, y, r, fill, line, lw) { g2.beginPath(); g2.arc(x, y, r, 0, PI * 2); if (fill) { g2.fillStyle = fill; g2.fill(); } if (line) { g2.strokeStyle = line; g2.lineWidth = lw || 4; g2.stroke(); } }
  function label(g2, s, x, y, sz, c) { if (s) R.UI.T(g2, s, x, y + sz * 0.36, s.length >= 3 ? sz * 0.82 : sz, c || '#ffffff', 'center', R.UI.MIN || R.UI.font, OL, 6); }
  function lanes(g2, Z) {
    var U = R.UI, rd = Z.rd, play = Z.state === 'play', t = C.now(), e = C.E(), L, i, n, nt, x, x2, y, a, col, lc = [COL.kurenai, COL.aoi], keys = I.touchOn ? ['紅', '蒼'] : ['J', 'K'], d;
    g2.globalAlpha = play ? 1 : 0.45;
    for (L = 0; L < 2; L++) {
      y = LY[L];
      var gr = g2.createLinearGradient(300, 0, 1920, 0); gr.addColorStop(0, L ? 'rgba(20,60,110,0.78)' : 'rgba(90,20,70,0.78)'); gr.addColorStop(1, 'rgba(10,8,40,0.35)'); g2.fillStyle = gr; g2.fillRect(300, y - 48, 1620, 96);
      g2.fillStyle = lc[L]; g2.fillRect(300, y - 48, 1620, 3); g2.fillRect(300, y + 45, 1620, 3);
      if (U.drawFace) U.drawFace(g2, L ? 'aoi' : 'kurenai', C.alive(L ? 'aoi' : 'kurenai') ? 'normal' : 'blank', 'hud', 304, y - 30, 88, 60);
      disc(g2, JX, y, 40, Z.lanePress[L] > 0 ? (L ? 'rgba(55,230,255,0.5)' : 'rgba(255,79,176,0.5)') : 'rgba(255,255,255,0.08)', '#ffffff', Z.lanePress[L] > 0 ? 7 : 4);
      g2.fillStyle = 'rgba(18,10,48,0.85)'; g2.fillRect(236, y - 30, 56, 60); g2.strokeStyle = lc[L]; g2.lineWidth = 3; g2.strokeRect(236, y - 30, 56, 60); U.T(g2, keys[L], 264, y + 13, 34, '#ffffff', 'center', U.MIN || U.font, OL, 6);
    }
    g2.globalAlpha = 1;
    if (!play || rd.t0 === null) return;
    // 小節の線と、数え始めの拍
    for (i = -1; i <= rd.len / 8 + 1; i++) { x = JX + (rd.t0 + i * 8 * e - t) / e * PXE; if (x > 480 && x < 1920) { g2.fillStyle = 'rgba(255,255,255,0.22)'; g2.fillRect(x - 1, LY[0] - 48, 2, 216); } }
    for (i = 0; i < 4; i++) { x = JX + (rd.cnt0 + i * 2 * e - t) / e * PXE; if (x > JX - 20 && x < 1920) { g2.fillStyle = 'rgba(255,240,160,0.8)'; g2.fillRect(x - 3, 322, 6, 16); } }
    // 結びの二択
    if (rd.q && rd.ans === null) {
      x = JX + (rd.t0 + rd.musB * e - t) / e * PXE;
      if (x < 1960) for (L = 0; L < 2; L++) {
        y = LY[L]; g2.fillStyle = L ? 'rgba(16,70,120,0.95)' : 'rgba(120,24,90,0.95)'; g2.fillRect(x, y - 42, 520, 84); g2.strokeStyle = '#ffd36a'; g2.lineWidth = 4; g2.strokeRect(x, y - 42, 520, 84);
        disc(g2, x, y, 40, '#ffd36a', '#ffffff', 4); label(g2, '結', x, y, 34, '#3a1a00');
        U.T(g2, rd.q.a[L], x + 56, y + 12, rd.q.a[L].length > 13 ? 26 : 32, '#ffffff', 'left', U.MIN || U.font, OL, 6);
      }
    }
    // 音符（遠いものから描く = 近いものが上）
    for (i = rd.notes.length - 1; i >= 0; i--) {
      n = rd.notes[i]; if (n.st === 1 || n.st === 2) continue;
      nt = rd.t0 + n.b * e; d = (nt - t) / e; x = JX + d * PXE; x2 = JX + (d + n.len) * PXE; if (x > 1980 || x2 < 300) continue;
      a = n.type === 'echo' ? clamp((4.6 - d) / 1.4, 0, 1) : 1; if (a <= 0) continue; g2.globalAlpha = a;
      if (n.lane === 2) {
        g2.fillStyle = '#ffd36a'; g2.fillRect(x - 5, LY[0], 10, LY[1] - LY[0]);
        for (L = 0; L < 2; L++) { disc(g2, x, LY[L], 38, n.got[L] !== null ? '#ffffff' : '#ffd36a', '#ffffff', 4); label(g2, n.lab, x, LY[L], 28, '#3a1a00'); }
      } else {
        L = n.lane; y = LY[L]; col = lc[L];
        if (n.type === 'mu' && d > 2.6) { y = (LY[0] + LY[1]) / 2; col = '#8a86b0'; }
        if (n.type === 'hold') { if (n.st === 3) x = JX; g2.fillStyle = L ? 'rgba(55,230,255,0.55)' : 'rgba(255,79,176,0.55)'; g2.fillRect(x, y - 22, Math.max(0, x2 - x), 44); g2.fillStyle = '#ffffff'; g2.fillRect(x, y - 24, Math.max(0, x2 - x), 3); g2.fillRect(x, y + 21, Math.max(0, x2 - x), 3); disc(g2, x2, y, 22, col, '#ffffff', 3); }
        if (n.type === 'no') { disc(g2, x, y, 36, '#1c0c34', '#c070ff', 4); label(g2, n.lab, x, y, 32, '#e0c8ff'); g2.strokeStyle = '#ff4a6a'; g2.lineWidth = 5; g2.beginPath(); g2.moveTo(x - 26, y - 26); g2.lineTo(x + 26, y + 26); g2.stroke(); }
        else if (n.type === 'heavy') { disc(g2, x, y, 44, col, '#ff4a4a', 7); label(g2, n.lab, x, y, 28); }
        else { disc(g2, x, y, 36, col, '#ffffff', 4); label(g2, n.type === 'mu' && d > 2.6 ? '？' : n.lab, x, y, 30); }
      }
      g2.globalAlpha = 1;
    }
    Z.rings.forEach(function (q) { var v = q.t / 16, yy = q.L === 2 ? null : LY[q.L]; g2.globalAlpha = 1 - v; (yy === null ? LY : [yy]).forEach(function (y3) { disc(g2, JX, y3, 40 + v * 46, null, q.c, 6); }); g2.globalAlpha = 1; });
    if (Z.judge) { var J = Z.judge; y = J.L === 2 ? (LY[0] + LY[1]) / 2 : LY[J.L]; g2.globalAlpha = Math.min(1, J.t / 8); U.T(g2, J.s, JX + 70, y - 52 - (26 - J.t) * 1.2, 44, J.c, 'center', U.MIN || U.font, OL, 8); g2.globalAlpha = 1; }
    if (Z.combo >= 5) U.T(g2, Z.combo + ' 連', 360, 342, 30, '#fff0a0', 'center', U.MIN || U.font, OL, 6);
    // 問いの覚え書き
    if (rd.q) { U.T(g2, rd.q.q, 1110, 492, 30, '#fff0a0', 'center', U.MIN || U.font, OL, 6); U.T(g2, '歌の終わりの「結」で、答えの段を斬る', 1110, 530, 22, '#c8c0f0', 'center', U.font, OL, 5); }
    else U.T(g2, '6 割より多く斬れば、太刀を返す', 1110, 492, 26, '#c8c0f0', 'center', U.font, OL, 5);
  }
  function card(g2, Z) {
    var U = R.UI, rd = Z.rd, def = rd.def, q = rd.q, y = 452, t = Z.t, touch = I.touchOn;
    box(g2, 330, 444, 1260, q ? 512 : 330, COL.kado, 0.92);
    U.T(g2, '第 ' + C.NUM[rd.i] + ' 番', 366, y + 44, 40, '#ffffff', 'left', U.MIN || U.font, OL, 7);
    U.T(g2, def.sub + (def.kind === 'ju' ? '' : '　「' + def.name + '」'), 560, y + 44, 34, COL.kado, 'left', U.MIN || U.font, OL, 6);
    U.T(g2, C.ACTN[Z.act] + 'の幕', 1556, y + 42, 26, '#c8c0f0', 'right', U.font, OL, 5);
    if (q) {
      var pm = def.poem.slice(), mk = q.mask;      // mask = 穴うめの問いのとき、歌の中の答えの字を □ にかくす（2026-12-13。前は、答えが同じ札に全文で出ていた）
      if (mk) pm[mk[0]] = pm[mk[0]].slice(0, mk[1]) + '□' + pm[mk[0]].slice(mk[1] + 1);
      U.T(g2, pm[0] + '　' + pm[1] + '　' + pm[2], 960, y + 112, 44, '#ffffff', 'center', U.SERIF || U.font, OL, 7);
      U.T(g2, pm[3] + '　' + pm[4], 960, y + 168, 44, '#ffffff', 'center', U.SERIF || U.font, OL, 7);
      U.T(g2, '―― ' + def.by, 1556, y + 170, 24, '#c8c0f0', 'right', U.SERIF || U.font, OL, 5);
      g2.fillStyle = 'rgba(255,255,255,0.25)'; g2.fillRect(366, y + 192, 1188, 2);
      U.T(g2, '問い　' + q.q, 366, y + 242, 36, '#fff0a0', 'left', U.MIN || U.font, OL, 7);
      U.T(g2, '上の段（' + (touch ? '紅' : 'J') + '）', 366, y + 296, 26, COL.kurenai, 'left', U.font, OL, 5); U.T(g2, q.a[0], 560, y + 298, 34, '#ffffff', 'left', U.MIN || U.font, OL, 6);
      U.T(g2, '下の段（' + (touch ? '蒼' : 'K') + '）', 366, y + 346, 26, COL.aoi, 'left', U.font, OL, 5); U.T(g2, q.a[1], 560, y + 348, 34, '#ffffff', 'left', U.MIN || U.font, OL, 6);
      U.T(g2, '答えは、歌の終わりに流れてくる「結」を、その段のキーで斬る。', 366, y + 392, 22, '#c8c0f0', 'left', U.font, OL, 4);
      if (def.gim) U.T(g2, 'しかけ：' + def.gim, 366, y + 424, 22, '#e0b8ff', 'left', U.font, OL, 4);
      if (Z.why) U.T(g2, 'さっきの答え：' + Z.why[1][0] + Z.why[1][1], 366, y + (def.gim ? 456 : 426), 21, '#9dffb0', 'left', U.font, OL, 4);
    } else {
      U.T(g2, '角崎卿の太刀が、音符になって流れてくる。', 366, y + 112, 30, '#ffffff', 'left', U.font, OL, 5);
      U.T(g2, '左の輪に重なる拍で、上の段は ' + (touch ? '「紅」' : 'J') + '、下の段は ' + (touch ? '「蒼」' : 'K') + ' で斬る。', 366, y + 156, 30, '#ffffff', 'left', U.font, OL, 5);
      U.T(g2, '帯 = 押したまま　／　金の音符 = 二つ同時　／　6 割より多く斬れば、太刀を返す', 366, y + 204, 24, '#e0b8ff', 'left', U.font, OL, 4);
    }
    if ((t >> 4) % 2 || Z.cardT < 24) U.T(g2, touch ? '「紅」か「蒼」で、はじめる' : 'Enter / J / K ：はじめる', 960, y + (q ? 492 : 300), 28, '#ffffff', 'center', U.font, OL, 5);
    U.T(g2, '← →：音のずれ ' + (C.adj() > 0 ? '+' : '') + C.adj() + ' ms', 1556, y + (q ? 492 : 300), 20, '#a8a0c8', 'right', U.font, OL, 4);
  }
  function hud(g2) {
    var U = R.UI, Z = C.z(), p = G.pl, rd = Z.rd, i, x, c, v, pre = Z.state === 'ready' || Z.state === 'between' || Z.state === 'goal';
    if (G.state === 'talk') return;
    // 左上: 二人の体力
    box(g2, 16, 16, 368, 180, COL[p.who], 0.7);
    ['kurenai', 'aoi'].forEach(function (k, m) {
      var ch = p.chars[k], y = 26 + m * 62, r = ch.hp / ch.max;
      if (U.drawFace) U.drawFace(g2, k, ch.down ? 'blank' : 'normal', 'hud', 26, y, 78, 52);
      U.T(g2, NM[k], 116, y + 26, 28, COL[k], 'left', U.MIN || U.font, OL, 5); U.T(g2, ch.down ? 'DOWN' : m ? '下の段' : '上の段', 116, y + 50, 17, ch.down ? '#ff6a7a' : '#c8c0f0', 'left', U.font, OL, 4);
      bar(g2, 196, y + 12, 172, 18, r, r < 0.3 ? '#ff4a5e' : '#5aff8a', r < 0.3 ? '#ff9a6a' : '#b8ffd0');
    });
    var sp = R.SPR && R.SPR.items; g2.imageSmoothingEnabled = false;
    if (sp && sp.potion) g2.drawImage(sp.potion, 30, 156, 22, 28); U.T(g2, '×' + (p.potions || 0) + '　（1）', 60, 182, 24, '#ffffff', 'left', U.font, OL, 5);
    // 上のまん中: 角崎卿と、番の数
    if (!pre) {
      U.T(g2, '角崎卿', 800, 56, 34, COL.kado, 'right', U.MIN || U.font, OL, 7);
      for (i = 0; i < C.KHP; i++) { x = 824 + i * 40 + (i >= 6 ? 24 : i >= 3 ? 12 : 0); g2.fillStyle = 'rgba(10,6,30,0.8)'; g2.fillRect(x - 2, 30, 36, 28); g2.fillStyle = i < C.KHP - Z.kado.hp ? 'rgba(255,255,255,0.18)' : i === Z.ri && Z.state !== 'finish' ? '#fff0a0' : '#c070ff'; g2.fillRect(x, 32, 32, 24); }
      if (rd && Z.state !== 'finish') U.T(g2, '第 ' + C.NUM[rd.i] + ' 番　' + rd.def.sub + '「' + rd.def.name + '」', 960, 104, 28, '#ffffff', 'center', U.MIN || U.font, OL, 6);
    }
    // 右上: 潮・星砂・時間
    var sec = ((G.stg && G.stg.time) || 0) / 60, mm = Math.floor(sec / 60), ss = Math.floor(sec % 60), hot = Z.tide >= C.TIDE_MAX - 4;
    box(g2, 1536, 16, 368, 196, '#7ad8ff', 0.7);
    U.T(g2, '潮', 1556, 58, 30, '#8fd0ff', 'left', U.MIN || U.font, OL, 5); U.T(g2, Z.tide + ' / ' + C.TIDE_MAX, 1884, 58, 28, hot ? ((Z.t >> 3) % 2 ? '#ff6a7a' : '#ffffff') : '#dff2ff', 'right', U.font, OL, 5);
    for (i = 0; i < C.TIDE_MAX; i++) { g2.fillStyle = i < Z.tide ? (hot ? '#ff6a9a' : '#37a6ff') : 'rgba(255,255,255,0.16)'; g2.fillRect(1556 + i * 20.5, 70, 17, 14); }
    v = Z.star >= C.WISH;
    U.T(g2, '星砂', 1556, 126, 26, '#fff0a0', 'left', U.MIN || U.font, OL, 5); x = (Z.star % C.WISH) / C.WISH + (Z.star >= C.WISH * 2 ? 1 : 0); bar(g2, 1640, 108, 244, 16, x, '#ffd36a', '#fff6c0');
    if (rd && rd.star > 0 && x < 1) { g2.fillStyle = 'rgba(255,246,192,0.45)'; g2.fillRect(1640 + Math.round(244 * x), 108, Math.round(244 * Math.min(1 - x, rd.star / C.WISH)), 16); }      // この番で集めているぶん（番を取ると、手に入る）
    U.T(g2, v ? (I.touchOn ? '「願い」：潮を押し戻す' : 'Space：星砂の願い（潮を押し戻す）') : '「良」で集め、番を取ると手に入る', 1884, 156, 19, v ? ((Z.t >> 3) % 2 ? '#fff0a0' : '#ffffff') : '#a8a0c8', 'right', U.font, OL, 4);
    if (v) U.T(g2, '×' + Math.floor(Z.star / C.WISH), 1640, 156, 22, '#fff0a0', 'left', U.font, OL, 4);
    U.T(g2, 'TIME', 1556, 196, 20, '#bfe4ff', 'left', U.SERIF || U.font, OL, 5); U.T(g2, mm + ':' + ('0' + ss).slice(-2), 1700, 198, 26, '#ffffff', 'left', U.font, OL, 5); U.T(g2, '取られた番 ' + (Z.fails + Z.miss * 2), 1884, 196, 18, '#c8c0f0', 'right', U.font, OL, 4);
    // 段と音符
    if (!pre && Z.state !== 'finish' && Z.state !== 'over' && Z.state !== 'lost' && Z.state !== 'flood' && rd) lanes(g2, Z);
    if (Z.state === 'card' && !Z.paused) card(g2, Z);
    if (Z.state === 'result' && Z.res && rd.def.kind === 'ken') U.T(g2, '斬った拍　' + Math.round(Z.res.acc * 100) + ' %', 960, 620, 34, Z.res.win ? '#fff0a0' : '#ff8aa8', 'center', U.MIN || U.font, OL, 6);
    // ひとこと（画面の下の細い帯）
    if (Z.speech && !Z.paused) {
      var S = Z.speech, two = S.text.length > 1; c = COL[S.who] || '#ffffff';
      box(g2, 420, 962, 1080, 104, c, 0.9); faceIcon(g2, S.who, 430, 970);
      if (!two) U.T(g2, NM[S.who] || '', 536, 998, 22, c, 'left', U.MIN || U.font, OL, 5);
      S.text.forEach(function (ln, m) { U.T(g2, ln, 536, (two ? 1006 : 1042) + m * 42, 30, '#ffffff', 'left', U.font, OL, 5); });
      if (two) U.T(g2, NM[S.who] || '', 1484, 992, 20, c, 'right', U.MIN || U.font, OL, 4);
    }
    if (Z.paused) {
      g2.fillStyle = 'rgba(6,2,20,0.55)'; g2.fillRect(0, 0, 1920, 1080); U.T(g2, 'PAUSE', 960, 330, 90, '#ffffff', 'center', U.font, '#3a1470', 10); U.T(g2, I.touchOn ? '「Ⅱ」で再開（1 小節おいて、続きから）' : 'Esc / Enter で再開（1 小節おいて、続きから）', 960, 400, 30, '#c8c0f0', 'center', U.font, OL, 5);
      box(g2, 510, 450, 900, 330, '#8fd0ff', 0.85);
      (I.touchOn ? [['上の段（紅）を斬る', '左下の「紅」'], ['下の段（蒼）を斬る', '右下の「蒼」'], ['帯', '押したまま'], ['金の音符', '「紅」と「蒼」を同時に'], ['黒い「ず」', '斬らない'], ['星砂の願い（潮を押し戻す）', '「願い」'], ['回復薬', '「薬」']] : [['上の段（紅）を斬る', 'J'], ['下の段（蒼）を斬る', 'K'], ['帯', '押したまま'], ['金の音符', 'J と K を同時に'], ['黒い「ず」', '斬らない'], ['星砂の願い（潮を押し戻す）', 'Space'], ['回復薬', '1']]).forEach(function (k, m) { U.T(g2, k[0], 540, 496 + m * 42, 25, '#c8c0f0', 'left', U.font, OL, 4); U.T(g2, k[1], 1380, 496 + m * 42, 25, '#bfe4ff', 'right', U.font, OL, 4); });
    }
    if (Z.banner && !Z.paused) {
      var B = Z.banner, u = 1 - B.t / B.T, a = Math.min(1, B.t / 20, u * 8), sl = (1 - Math.min(1, u * 6)) * 300, by = Z.state === 'card' ? 300 : 540;
      g2.globalAlpha = a; g2.fillStyle = 'rgba(6,10,40,0.7)'; g2.fillRect(0, by - 60, 1920, 110); g2.fillStyle = B.c; g2.fillRect(0, by - 60, 1920, 4); g2.fillRect(0, by + 46, 1920, 4);
      U.T(g2, B.s, 960 + sl, by + 18, 62, B.c, 'center', U.MIN || U.font, OL, 10); g2.globalAlpha = 1;
    }
    if (Z.flash > 0) { g2.fillStyle = 'rgba(255,60,80,' + Z.flash * 0.5 + ')'; g2.fillRect(0, 0, 1920, 1080); }
  }

  var cam = 0;      // 会話のあいだ、画面を少し上へ送る（人物が、会話の窓に隠れないように）
  R.UtaDraw = {
    setup: setup,
    draw: function (F, SCALE) {
      if (!C) setup();
      var Z = C.z(); if (!Z) return;
      scene();
      var ox = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0, oy = Z.shake > 0.5 ? Math.round((Math.random() - 0.5) * Z.shake) : 0;
      F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = false;
      var want = G.state === 'talk' ? 44 : 0; cam += (want - cam) * 0.1; if (Math.abs(want - cam) < 0.6) cam = want;
      var cy = Math.round(cam);
      if (cy > 0) { F.fillStyle = '#4a6a96'; F.fillRect(0, (H - cy - 1) * SCALE, W * SCALE, (cy + 1) * SCALE); }
      F.drawImage(cvLo, ox * SCALE, (oy - cy) * SCALE, W * SCALE, H * SCALE);
      chars(F, SCALE, ox, oy - cy);
      F.setTransform(1, 0, 0, 1, 0, 0);
    },
    hud: function (g2) { if (!C) setup(); if (C.z()) hud(g2); }
  };

  // ================================================================ 第4章の終わり（90_main.js の 'ending4'）
  R.drawEnding4 = function (F) {
    var U = R.UI, t = G.stateT, a = Math.min(1, t / 60), i, x, y, gr = F.createLinearGradient(0, 0, 0, 760);
    gr.addColorStop(0, '#0a1238'); gr.addColorStop(0.7, '#3a4a8a'); gr.addColorStop(1, '#ffb48a'); F.fillStyle = '#04061a'; F.fillRect(0, 0, 1920, 1080); F.globalAlpha = a; F.fillStyle = gr; F.fillRect(0, 0, 1920, 760);
    for (i = 0; i < 50; i++) { x = hash(i * 13) * 1920; y = hash(i * 29) * 420; F.fillStyle = 'rgba(255,255,255,' + (0.25 + 0.4 * hash(i + (t >> 4))) + ')'; F.fillRect(x, y, 3, 3); }
    F.fillStyle = 'rgba(205,232,255,0.9)'; F.beginPath(); F.arc(1400, 260, 96, 0, PI * 2); F.fill(); F.fillStyle = 'rgba(255,100,150,0.75)'; F.beginPath(); F.arc(500, 220, 40, 0, PI * 2); F.fill();
    F.fillStyle = '#1c3c78'; F.fillRect(0, 760, 1920, 320);
    F.fillStyle = '#f2efe2'; F.beginPath(); F.moveTo(300, 1080); F.quadraticCurveTo(700, 800, 960, 800); F.quadraticCurveTo(1220, 800, 1620, 1080); F.fill();      // 百合ヶ浜
    for (i = 0; i < 30; i++) if ((i + (t >> 4)) % 5 === 0) { F.fillStyle = '#fff6c0'; F.fillRect(520 + hash(i * 7) * 880, 850 + hash(i * 11) * 200, 5, 5); }
    F.globalAlpha = Math.min(1, Math.max(0, (t - 30) / 50));
    U.T(F, '第4章　YORON ISLAND', 960, 430, 64, '#bfe4ff', 'center', U.MIN || U.font, OL, 8);
    U.T(F, '完', 960, 560, 120, '#ffffff', 'center', U.MIN || U.font, OL, 10);
    F.globalAlpha = Math.min(1, Math.max(0, (t - 100) / 50));
    U.T(F, '光は、道の島を北へ。　―― 二つの月の物語は、つづく', 960, 660, 34, '#e0e6ff', 'center', U.SERIF || U.font, OL, 5);      // 2026-12-15: 前は「門は、半ば開いた。」。次の章（大隅）へつながる一言に
    if (t > 120 && (t >> 5) % 2) U.T(F, 'ENTER', 960, 1030, 30, '#6a6490', 'center', U.font, OL, 4);
    F.globalAlpha = 1;
  };
})();
