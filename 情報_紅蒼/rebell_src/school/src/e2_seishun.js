'use strict';
// ============================================================
//  e2_seishun.js : 学校らしい小物と「青春のひとコマ」
//  ・どの部屋も同じに見えないよう、黒板の書きこみ・掲示物・机の上の物・時計などを部屋ごとに変える
//  ・青春漫画やドラマでおなじみの場面を、校内のあちこちに小物で置く（下駄箱の手紙、黒板の相合傘、九回裏のスコアボード…）
//    近づくと「青春のひとコマ」として見つかり、漫画のコマのような札が出る（f_game.js の checkKoma / showKoma）
//  絵（黒板・掲示物・横断幕・描き文字）は、ここで Canvas に描いてアトラスに並べる。既存の作品の絵柄・人物・せりふは使わない。
//  場面は、どの学校にもありそうな情景だけにする（特定の作品の筋書きや、体罰・危険な行為を思わせるものは置かない）。
//  声のセリフ（h_words.js）に出てくる物は、なるべくその部屋に置いてある（2-3 の落書き、2-2 の波うつノート、調理室の焦げた卵焼き…）
//  木の葉の材質（leaf）は風でゆれるので、室内の小物には使わない
// ============================================================

// ---------- 絵を描く道具 ----------
const F_CH = '"UD デジタル 教科書体 NK-R","UD Digi Kyokasho NK-R","Yu Gothic","Meiryo",sans-serif';   // チョーク・手書きふう
const F_BR = '"HG行書体","HGP行書体","HGS行書体","Yu Mincho","YuMincho","MS PMincho",serif';             // 筆文字ふう
const F_MI = '"Yu Mincho","YuMincho","Hiragino Mincho ProN","MS PMincho",serif';
const F_GO = '"Yu Gothic","Meiryo","Hiragino Sans",sans-serif';
const F_MO = '"Consolas","Courier New",monospace';
function tx(g, s, x, y, px, c, font, al, wt) { g.font = (wt || 'bold') + ' ' + px + 'px ' + (font || F_GO); g.fillStyle = c; g.textAlign = al || 'left'; g.textBaseline = 'middle'; g.fillText(s, x, y); }
function ck(g, s, x, y, px, c, al) { g.globalAlpha = 0.3; tx(g, s, x + 1.5, y + 1, px, c || '#fff', F_CH, al); g.globalAlpha = 0.95; tx(g, s, x, y, px, c || '#fff', F_CH, al); g.globalAlpha = 1; }   // チョークの字（少しかすれさせる）
function vt(g, s, x, y, px, c, font) { let i = 0; for (const ch of s) { const k = ch === '、' || ch === '。'; tx(g, ch, x + (k ? px * 0.62 : 0), y + i++ * px * 1.1 - (k ? px * 0.55 : 0), px, c, font, 'center'); } }   // 縦書き（句読点は、ますの右上に寄せる）
function petals(g, R, n, x0, y0, x1, y1) {
  for (let i = 0; i < n; i++) { g.fillStyle = 'rgba(255,' + (190 + R() * 40).toFixed(0) + ',' + (210 + R() * 30).toFixed(0) + ',.9)'; g.beginPath(); g.ellipse(x0 + R() * (x1 - x0), y0 + R() * (y1 - y0), 4.5, 2.6, R() * 3, 0, 7); g.fill(); }
}
function scribble(g, R, x, y, len, amp) { g.beginPath(); g.moveTo(x, y); for (let i = 1; i <= len / 5; i++) g.lineTo(x + i * 5, y + (R() - 0.5) * amp); g.stroke(); }   // 読めない走り書き
// 黒板の地（消しあとのむら）と、右はしの「日付・日直」らん。名前は読めない走り書きにする
function bbBase(g, w, h, seed, date) {
  g.fillStyle = '#2f5e4a'; g.fillRect(0, 0, w, h);
  const R = mkRnd(seed); g.lineCap = 'round';
  g.strokeStyle = 'rgba(255,255,255,.045)'; g.lineWidth = 16;
  for (let i = 0; i < 10; i++) { g.beginPath(); g.moveTo(R() * w, R() * h); g.lineTo(R() * w, R() * h); g.stroke(); }
  g.strokeStyle = 'rgba(255,255,255,.55)'; g.lineWidth = 2; g.beginPath(); g.moveTo(w - 78, 8); g.lineTo(w - 78, h - 8); g.stroke();
  ck(g, date || '4月12日', w - 40, 24, 17, '#fff', 'center'); ck(g, '日直', w - 40, 62, 22, '#ffe9a8', 'center');
  g.strokeStyle = 'rgba(255,255,255,.8)'; g.lineWidth = 2.2;
  for (let k = 0; k < 2; k++) scribble(g, R, w - 62, 92 + k * 44, 44, 16);
  return R;
}
function paper(g, w, h, bg) { g.fillStyle = bg; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.28)'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); }
function star(g, x, y, r, c) { g.fillStyle = c; g.beginPath(); for (let i = 0; i < 10; i++) { const a = i * 0.6283 - 1.5708, q = i % 2 ? r * 0.45 : r; g.lineTo(x + Math.cos(a) * q, y + Math.sin(a) * q); } g.fill(); }
function heart(g, x, y, s, c) { g.fillStyle = c; g.beginPath(); g.moveTo(x, y + s * 0.9); g.bezierCurveTo(x - s * 1.5, y - s * 0.2, x - s * 0.6, y - s * 1.1, x, y - s * 0.3); g.bezierCurveTo(x + s * 0.6, y - s * 1.1, x + s * 1.5, y - s * 0.2, x, y + s * 0.9); g.fill(); }
// 額に入った人物の絵（顔は描きこまない。kind 0 = 背広の人、1 = 昔の作曲家ふうの白い巻き髪）。だれか特定の人ではない
function portrait(g, w, h, kind, k) {
  g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, h); g.fillStyle = kind ? '#9a8468' : '#b9b3a6'; g.fillRect(5, 5, w - 10, h - 10);
  g.fillStyle = kind ? ['#3b2f2a', '#2a3440', '#40302a'][k % 3] : ['#22262e', '#2f2f36', '#1f2a3a'][k % 3];
  g.beginPath(); g.moveTo(8, h - 5); g.quadraticCurveTo(w / 2, h * 0.52, w - 8, h - 5); g.fill();                           // 肩
  g.fillStyle = '#e9c9a8'; g.beginPath(); g.ellipse(w / 2, h * 0.43, w * 0.17, h * 0.17, 0, 0, 7); g.fill();               // 顔
  if (kind) { g.fillStyle = '#f1efe8'; for (let i = 0; i < 7; i++) { const a = 3.4 + i * 0.44; g.beginPath(); g.arc(w / 2 + Math.cos(a) * w * 0.2, h * 0.40 + Math.sin(a) * h * 0.17 + (i === 0 || i === 6 ? 10 : 0), w * 0.085, 0, 7); g.fill(); } }
  else { g.fillStyle = ['#2b2b2b', '#6b6b6b', '#3a2f28'][k % 3]; g.beginPath(); g.ellipse(w / 2, h * 0.33, w * 0.18, h * 0.085, 0, 3.14, 6.29); g.fill(); g.fillStyle = '#f4f4f0'; g.beginPath(); g.moveTo(w / 2 - 7, h * 0.60); g.lineTo(w / 2, h * 0.72); g.lineTo(w / 2 + 7, h * 0.60); g.fill(); }
}

// ---------- 絵の一覧（名前 → 大きさと描き方）。fx = すきとおる描き文字 ----------
const ART = {};
const art = (key, w, h, d, fx) => { ART[key] = { w, h, d, fx }; };
const BBW = 600, BBH = 200;      // 黒板の絵（3.6m × 1.2m）
art('bbEnter', BBW, BBH, (g, w, h) => { const R = bbBase(g, w, h, 11, '4月8日'); ck(g, '入学おめでとう', 258, 72, 60, '#ffd9e6', 'center'); ck(g, 'ようこそ！ きょうから よろしくね', 258, 144, 24, '#fff', 'center'); petals(g, R, 30, 8, 8, w - 90, h - 8); });
art('bbFes', BBW, BBH, (g, w, h) => { bbBase(g, w, h, 12, '10月29日'); ck(g, '文化祭まで', 232, 46, 40, '#fff', 'center'); ck(g, 'あと', 96, 128, 40, '#fff'); tx(g, '3', 246, 124, 118, '#ffe36a', F_CH, 'center'); ck(g, '日！！', 306, 130, 46, '#fff'); star(g, 44, 46, 16, '#ffe36a'); star(g, 470, 150, 13, '#ffd9e6'); star(g, 440, 44, 10, '#cfe8ff'); ck(g, '買い出し班 → 16時 正門', 20, 184, 15, '#cfe8ff'); });
art('bbAi', BBW, BBH, (g, w, h) => {      // ほとんど消してある黒板のすみに、相合傘。名前のところは指でこすってある
  bbBase(g, w, h, 13, '5月20日'); ck(g, 'あしたの持ちもの：体そう服', 18, 26, 18, 'rgba(255,255,255,.55)');
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(452, 104); g.lineTo(416, 142); g.lineTo(488, 142); g.closePath(); g.stroke(); g.beginPath(); g.moveTo(452, 104); g.lineTo(452, 186); g.stroke();
  heart(g, 452, 92, 9, '#ffb3c8');
  g.fillStyle = 'rgba(255,255,255,.20)'; for (const [x, y] of [[434, 164], [470, 164]]) for (let i = 0; i < 4; i++) { g.beginPath(); g.ellipse(x + (i - 1.5) * 2, y, 13, 19, 0.2 * i, 0, 7); g.fill(); }
});
art('bbGrad', BBW, BBH, (g, w, h) => { const R = bbBase(g, w, h, 14, '2月17日'); ck(g, '卒業まで', 232, 44, 40, '#fff', 'center'); ck(g, 'あと', 84, 124, 40, '#fff'); tx(g, '12', 244, 118, 118, '#ffe36a', F_CH, 'center'); ck(g, '日', 332, 128, 50, '#fff'); ck(g, 'みんなで 笑って 卒業しよう', 250, 184, 18, '#ffd9e6', 'center'); petals(g, R, 22, 8, 8, w - 90, 80); });
art('bbThanks', BBW, BBH, (g, w, h) => {
  const R = bbBase(g, w, h, 15, '3月1日'); ck(g, '3年間 ありがとう', 258, 54, 50, '#ffe9a8', 'center');
  const W = ['ありがとう', 'またね', '最高のクラス', '忘れない', 'だいすき', '元気でね', '同窓会しよう'], C = ['#ffd9e6', '#cfe8ff', '#fff', '#d9ffd9', '#ffe9a8'];
  for (let i = 0; i < 9; i++) { g.save(); g.translate(40 + (i % 5) * 96 + R() * 20, 112 + Math.floor(i / 5) * 46 + R() * 14); g.rotate((R() - 0.5) * 0.35); ck(g, W[i % W.length], 0, 0, 15 + R() * 5, C[i % C.length]); g.restore(); }
  for (let i = 0; i < 6; i++) { if (i % 2) heart(g, 30 + R() * 470, 96 + R() * 96, 5, '#ffb3c8'); else star(g, 30 + R() * 470, 96 + R() * 96, 7, '#ffe36a'); }
});
art('bbMath', BBW, BBH, (g, w, h) => {
  bbBase(g, w, h, 16); ck(g, 'y = ax² + bx + c', 22, 36, 32, '#fff'); ck(g, '(a ≠ 0)', 292, 42, 14, '#cfe8ff'); ck(g, 'x = (−b ± √(b²−4ac)) / 2a', 22, 170, 24, '#ffe9a8');
  ck(g, '解の公式（ax² + bx + c = 0 の解）', 22, 146, 13, '#cfe8ff'); ck(g, 'a < 0 → 上に凸', 392, 188, 13, '#ffe36a');
  g.strokeStyle = '#fff'; g.lineWidth = 2; g.beginPath(); g.moveTo(330, 150); g.lineTo(500, 150); g.moveTo(415, 20); g.lineTo(415, 170); g.stroke();
  g.strokeStyle = '#ffe36a'; g.lineWidth = 3; g.beginPath(); for (let i = -30; i <= 30; i++) { const x = 425 + i * 2.2, y = 30 + i * i * 0.11; if (i === -30) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke();
  ck(g, '頂点', 436, 20, 16, '#ffd9e6'); ck(g, '例題 3', 22, 84, 20, '#cfe8ff'); ck(g, '(1) x² − 5x + 6 = 0', 22, 118, 22, '#fff');
});
art('bbEng', BBW, BBH, (g, w, h) => { bbBase(g, w, h, 17); ck(g, "Today's Goal", 22, 32, 26, '#ffe9a8'); ck(g, 'Where there is a will,', 22, 84, 34, '#fff'); ck(g, 'there is a way.', 58, 128, 34, '#fff'); ck(g, '意志あるところに 道は開ける', 22, 176, 18, '#ffd9e6'); });
art('bbJpn', BBW, BBH, (g, w, h) => {
  bbBase(g, w, h, 18); const L = ['春はあけぼの。', 'やうやう白く', 'なりゆく山ぎは、', '少しあかりて、', '紫だちたる雲の', '細くたなびきたる。'];
  L.forEach((s, i) => vt(g, s, 470 - i * 62, 22, 21, '#fff', F_CH)); vt(g, '枕草子', 26, 30, 26, '#ffe9a8', F_CH);
  g.strokeStyle = '#ff9aa8'; g.lineWidth = 2; g.beginPath(); g.moveTo(486, 12); g.lineTo(486, 150); g.moveTo(362, 12); g.lineTo(362, 120); g.stroke();
});
art('bbExam', BBW, BBH, (g, w, h) => { bbBase(g, w, h, 19, '2月3日'); ck(g, 'テストまで あと 5 日', 258, 56, 44, '#fff', 'center'); ck(g, '自 習', 258, 136, 70, '#ffe9a8', 'center'); });
art('bbClean', BBW, BBH, (g, w, h) => { bbBase(g, w, h, 20); ck(g, '今週の目標', 22, 34, 26, '#ffe9a8'); ck(g, 'あいさつは 自分から', 22, 88, 40, '#fff'); ck(g, 'そうじ当番：3班 → 階段', 22, 148, 24, '#cfe8ff'); ck(g, '※ 提出物は 金曜まで', 22, 184, 17, '#ffd9e6'); });
art('bbChorus', BBW, BBH, (g, w, h) => { bbBase(g, w, h, 21, '11月5日'); ck(g, '合唱コンクール パート練習', 258, 32, 28, '#ffe9a8', 'center'); ck(g, 'ソプラノ → 音楽室', 60, 82, 26, '#fff'); ck(g, 'アルト → 3年A組', 60, 120, 26, '#fff'); ck(g, '男声 → 中庭', 60, 158, 26, '#fff'); ck(g, '♪', 24, 82, 34, '#ffd9e6'); ck(g, '♪', 470, 150, 40, '#cfe8ff'); });
art('bbSci', BBW, BBH, (g, w, h) => {
  bbBase(g, w, h, 22); ck(g, '実験：炎色反応', 22, 34, 28, '#ffe9a8'); ck(g, 'Na → 黄　　Cu → 青緑', 22, 88, 28, '#fff'); ck(g, 'K → 赤紫　　Li → 赤', 22, 128, 28, '#fff'); ck(g, '※ 保護めがねを かけること', 22, 176, 18, '#ffd9e6');
  g.strokeStyle = '#fff'; g.lineWidth = 2.5; g.beginPath(); g.moveTo(440, 60); g.lineTo(440, 100); g.lineTo(408, 160); g.lineTo(500, 160); g.lineTo(468, 100); g.lineTo(468, 60); g.stroke();
});
art('bbBio', BBW, BBH, (g, w, h) => {
  bbBase(g, w, h, 23); ck(g, '細胞のつくり', 22, 32, 28, '#ffe9a8');
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.ellipse(390, 108, 110, 72, 0, 0, 7); g.stroke();
  g.strokeStyle = '#ffd9e6'; g.beginPath(); g.arc(372, 104, 26, 0, 7); g.stroke(); g.fillStyle = '#ffd9e6'; g.beginPath(); g.arc(378, 100, 7, 0, 7); g.fill();
  g.strokeStyle = '#d9ffd9'; g.lineWidth = 2; for (const [x, y, a] of [[450, 80, 0.5], [440, 140, -0.4], [318, 136, 0.8]]) { g.beginPath(); g.ellipse(x, y, 15, 7, a, 0, 7); g.stroke(); }
  ck(g, '核', 150, 84, 22, '#ffd9e6'); ck(g, '細胞膜', 150, 122, 22, '#fff'); ck(g, 'ミトコンドリア', 96, 160, 20, '#d9ffd9');
  g.strokeStyle = 'rgba(255,255,255,.7)'; g.lineWidth = 1.5; g.beginPath(); g.moveTo(180, 84); g.lineTo(346, 100); g.moveTo(222, 122); g.lineTo(282, 114); g.moveTo(246, 160); g.lineTo(306, 140); g.stroke();
});
art('bbHist', BBW, BBH, (g, w, h) => {
  bbBase(g, w, h, 24); ck(g, '歴史は「なぜ？」から始まる', 22, 34, 28, '#ffe9a8');
  g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 110); g.lineTo(500, 110); g.stroke();
  ['古代', '中世', '近世', '近代', '現代'].forEach((s, i) => { const x = 60 + i * 100; g.beginPath(); g.moveTo(x, 98); g.lineTo(x, 122); g.stroke(); ck(g, s, x, 146, 22, i === 4 ? '#ffd9e6' : '#fff', 'center'); });
  ck(g, '※ 年号より、流れをつかもう', 22, 184, 17, '#cfe8ff');
});
art('pOtsukare', 500, 200, (g, w, h) => {  // 生徒会室のホワイトボード（すみに「おつかれ！」）
  g.fillStyle = '#fbfbf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8bcc0'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
  tx(g, '文化祭 実行委員会', 24, 34, 24, '#1d3557', F_CH);
  ['・ステージの順番 → 決定！', '・ごみの分別ポスター', '・あいさつ運動 来週から'].forEach((s, i) => tx(g, s, 30, 78 + i * 30, 19, '#222', F_CH, 'left', 'normal'));
  g.save(); g.translate(396, 162); g.rotate(-0.1); tx(g, 'おつかれ！', 0, 0, 24, '#d8342c', F_CH, 'center'); g.restore();
  g.strokeStyle = '#d8342c'; g.lineWidth = 2; g.beginPath(); g.arc(468, 150, 12, 0, 7); g.moveTo(462, 152); g.quadraticCurveTo(468, 160, 474, 152); g.stroke();
});
// 掲示物（縦 0.6m くらいの紙）
const PW = 120, PH2 = 170;
art('pRun', PW, PH2, (g, w, h) => { paper(g, w, h, '#fffdf2'); g.strokeStyle = '#d8342c'; g.lineWidth = 9; g.beginPath(); g.arc(60, 58, 34, 0, 7); g.moveTo(36, 82); g.lineTo(84, 34); g.stroke(); tx(g, '廊下は', 60, 116, 22, '#d8342c', F_GO, 'center'); tx(g, '走らない', 60, 144, 22, '#d8342c', F_GO, 'center'); });
art('pFes', PW, PH2, (g, w, h) => { const gr = g.createLinearGradient(0, 0, w, h); gr.addColorStop(0, '#ff8a5c'); gr.addColorStop(0.5, '#ffd24a'); gr.addColorStop(1, '#5cc8ff'); g.fillStyle = gr; g.fillRect(0, 0, w, h); const R = mkRnd(31); for (let i = 0; i < 26; i++) star(g, R() * w, R() * h, 3 + R() * 4, 'rgba(255,255,255,.8)'); g.strokeStyle = '#3a2440'; g.lineWidth = 6; g.lineJoin = 'round'; g.font = 'bold 36px ' + F_GO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('文化祭', 60, 70); tx(g, '文化祭', 60, 70, 36, '#fff', F_GO, 'center'); tx(g, '— 準備中 —', 60, 118, 15, '#3a2440', F_GO, 'center'); tx(g, 'みんなでつくる二日間', 60, 146, 10.5, '#3a2440', F_GO, 'center'); });
const club = (key, bg, fg, name, line, icon) => art(key, PW, PH2, (g, w, h) => { paper(g, w, h, bg); tx(g, '部員募集', 60, 26, 17, fg, F_GO, 'center'); tx(g, name, 60, 66, name.length > 3 ? 25 : 32, fg, F_GO, 'center'); icon(g); tx(g, line, 60, 150, 11.5, fg, F_GO, 'center'); });
club('pBrass', '#fff6d8', '#8a4b12', '吹奏楽部', 'いっしょに 吹こう', g => { tx(g, '♪', 44, 110, 40, '#c8862a', F_GO, 'center'); tx(g, '♫', 80, 112, 34, '#8a4b12', F_GO, 'center'); });
club('pBase', '#eaf4ff', '#1d3557', '野球部', 'マネージャーも 募集中', g => { g.fillStyle = '#fff'; g.beginPath(); g.arc(60, 108, 20, 0, 7); g.fill(); g.strokeStyle = '#d8342c'; g.lineWidth = 2; g.beginPath(); g.arc(44, 108, 16, -0.9, 0.9); g.stroke(); g.beginPath(); g.arc(76, 108, 16, 2.24, 4.04); g.stroke(); });
club('pBand', '#1b1b24', '#ffe36a', '軽音部', 'Dr. と Ba. 求む', g => { g.strokeStyle = '#ff5c8a'; g.lineWidth = 3; g.beginPath(); g.moveTo(30, 122); g.lineTo(48, 96); g.lineTo(60, 118); g.lineTo(74, 92); g.lineTo(90, 122); g.stroke(); });
club('pArt', '#fdf1f6', '#7a2e5c', '美術部', '見学 いつでも どうぞ', g => { for (const [x, y, c] of [[42, 104, '#ff8a5c'], [62, 96, '#5cc8ff'], [80, 108, '#9adf6a'], [58, 118, '#ffd24a']]) { g.fillStyle = c; g.beginPath(); g.arc(x, y, 10, 0, 7); g.fill(); } });
club('pKyudo', '#f3f6ee', '#28402a', '弓道部', '初心者 歓迎', g => { for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? '#fff' : '#111'; g.beginPath(); g.arc(60, 108, 22 - i * 5.5, 0, 7); g.fill(); } });
club('pLit', '#f6f1e6', '#3b3024', '文芸部', '部誌 できました', g => { g.fillStyle = '#b79462'; g.fillRect(40, 92, 40, 32); g.fillStyle = '#fff'; g.fillRect(44, 96, 32, 24); g.strokeStyle = '#3b3024'; g.lineWidth = 1; for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(48, 101 + i * 5); g.lineTo(72, 101 + i * 5); g.stroke(); } });
art('pTime', PW, PH2, (g, w, h) => { paper(g, w, h, '#ffffff'); tx(g, '時 間 割', 60, 18, 14, '#1d3557', F_GO, 'center'); const S = '国数英理社体音美家技総道'; g.strokeStyle = '#8894a8'; g.lineWidth = 1; for (let i = 0; i <= 6; i++) { g.beginPath(); g.moveTo(10, 34 + i * 21); g.lineTo(110, 34 + i * 21); g.stroke(); } for (let j = 0; j <= 5; j++) { g.beginPath(); g.moveTo(10 + j * 20, 34); g.lineTo(10 + j * 20, 160); g.stroke(); } const R = mkRnd(41); for (let i = 0; i < 6; i++) for (let j = 0; j < 5; j++) tx(g, S[Math.floor(R() * S.length)], 20 + j * 20, 45 + i * 21, 12, '#333', F_GO, 'center', 'normal'); });
art('pNews', PW, PH2, (g, w, h) => { paper(g, w, h, '#fbfaf2'); tx(g, '学級通信', 60, 20, 18, '#2a5d3a', F_GO, 'center'); g.fillStyle = '#cfe6cf'; g.fillRect(10, 34, 100, 34); heart(g, 28, 52, 7, '#ff8aa0'); g.strokeStyle = '#8a8a80'; g.lineWidth = 1.2; for (let i = 0; i < 11; i++) { g.beginPath(); g.moveTo(12, 80 + i * 8); g.lineTo(i % 4 === 3 ? 70 : 108, 80 + i * 8); g.stroke(); } });
const goal = (key, s) => art(key, PW, PH2, (g, w, h) => { paper(g, w, h, '#fffef6'); tx(g, '学級目標', 60, 16, 11, '#555', F_GO, 'center'); vt(g, s.slice(0, 2), 80, 46, 40, '#111', F_BR); vt(g, s.slice(2), 38, 46, 40, '#111', F_BR); g.fillStyle = '#c8302a'; g.fillRect(14, 142, 14, 14); });
goal('pGoal1', '一致団結'); goal('pGoal2', '全力投球'); goal('pGoal3', '日々前進');
art('pTest', PW, PH2, (g, w, h) => { paper(g, w, h, '#fff'); g.fillStyle = '#1d3557'; g.fillRect(0, 0, w, 30); tx(g, '定期テスト', 60, 15, 15, '#fff', F_GO, 'center'); const D2 = ['1日目 国語・数学', '2日目 英語・理科', '3日目 社会・保体', '4日目 音美技家']; D2.forEach((s, i) => tx(g, s, 10, 52 + i * 24, 11, '#222', F_GO, 'left', 'normal')); tx(g, 'あきらめない！', 60, 152, 13, '#d8342c', F_GO, 'center'); });
art('pHealth', PW, PH2, (g, w, h) => { paper(g, w, h, '#f1fbff'); tx(g, 'ほけんだより', 60, 20, 16, '#1f7fa8', F_GO, 'center'); heart(g, 60, 62, 16, '#ff8aa0'); g.strokeStyle = '#7fa8b8'; g.lineWidth = 1.2; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(12, 96 + i * 8); g.lineTo(108, 96 + i * 8); g.stroke(); } });
art('pLost', PW, PH2, (g, w, h) => { paper(g, w, h, '#fff8e0'); tx(g, '落とし物', 60, 24, 22, '#8a4b12', F_GO, 'center'); tx(g, 'さがしています', 60, 52, 12, '#8a4b12', F_GO, 'center'); g.fillStyle = '#2b4c7e'; g.fillRect(34, 76, 52, 34); g.fillStyle = '#fff'; g.fillRect(40, 82, 40, 5); tx(g, '体育館シューズ', 60, 130, 11, '#333', F_GO, 'center'); tx(g, '職員室まで', 60, 150, 11, '#333', F_GO, 'center'); });
art('pMap', 220, 130, (g, w, h) => { g.fillStyle = '#bfe0ee'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8cf9a'; for (const [x, y, rx, ry] of [[48, 44, 30, 24], [56, 90, 14, 26], [118, 40, 24, 18], [124, 82, 18, 26], [170, 46, 34, 26], [190, 100, 14, 10]]) { g.beginPath(); g.ellipse(x, y, rx, ry, 0.3, 0, 7); g.fill(); } g.strokeStyle = '#3a2a1c'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5); g.strokeStyle = 'rgba(60,90,110,.4)'; g.lineWidth = 1; for (let i = 1; i < 6; i++) { g.beginPath(); g.moveTo(i * w / 6, 0); g.lineTo(i * w / 6, h); g.stroke(); } });
art('pElem', 220, 130, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); tx(g, '元素の周期表', 110, 12, 12, '#222', F_GO, 'center'); const C = ['#ffb3a8', '#ffd9a8', '#fff0a8', '#c8eeb0', '#a8dcf0', '#c8b8f0']; for (let r = 0; r < 7; r++) for (let c = 0; c < 18; c++) { if ((r === 0 && c > 0 && c < 17) || (r < 3 && c > 1 && c < 12)) continue; g.fillStyle = C[(c + r) % 6]; g.fillRect(6 + c * 11.6, 24 + r * 14.5, 10.4, 13); } g.strokeStyle = '#555'; g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
art('pEye', 110, 170, (g, w, h) => { g.fillStyle = '#fff'; g.fillRect(0, 0, w, h); g.strokeStyle = '#111'; const R = mkRnd(51); for (let r = 0; r < 6; r++) { const s = 15 - r * 2.1, n = 2 + r; for (let i = 0; i < n; i++) { const x = 30 + (i + 0.5) * 72 / n, y = 18 + r * 26, a = Math.floor(R() * 4) * 1.5708; g.lineWidth = s * 0.34; g.beginPath(); g.arc(x, y, s * 0.6, a + 0.5, a + 5.78); g.stroke(); } tx(g, ['0.1', '0.3', '0.5', '0.8', '1.0', '1.5'][r], 6, 18 + r * 26, 9, '#333', F_GO, 'left', 'normal'); } g.lineWidth = 2; g.strokeRect(1, 1, w - 2, h - 2); });
art('pZenkoku', 240, 150, (g, w, h) => { paper(g, w, h, '#fffef4'); g.save(); g.translate(120, 76); g.rotate(-0.04); tx(g, 'めざせ全国', 0, 0, 44, '#111', F_BR, 'center'); g.restore(); for (const [x, y] of [[10, 10], [w - 10, 10], [10, h - 10], [w - 10, h - 10]]) { g.fillStyle = '#d8342c'; g.beginPath(); g.arc(x, y, 5, 0, 7); g.fill(); } tx(g, '——ぜったい——', 120, 128, 13, '#555', F_GO, 'center'); });
art('pOnAir', 130, 46, (g, w, h) => { g.fillStyle = '#d8342c'; g.fillRect(0, 0, w, h); tx(g, 'ON AIR', w / 2, h / 2 + 1, 28, '#fff', F_GO, 'center'); });
art('pRequest', 150, 70, (g, w, h) => { paper(g, w, h, '#fff7d6'); tx(g, 'お昼の放送', w / 2, 22, 14, '#8a4b12', F_GO, 'center'); tx(g, 'リクエスト箱', w / 2, 48, 21, '#8a4b12', F_GO, 'center'); });
art('pBosshu', 110, 64, (g, w, h) => { g.fillStyle = '#c9a56c'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c8302a'; g.lineWidth = 4; g.strokeRect(8, 8, w - 16, h - 16); tx(g, '没 収', w / 2, h / 2 + 1, 30, '#c8302a', F_GO, 'center'); });
art('pMenu', 300, 190, (g, w, h) => { g.fillStyle = '#2b3a2e'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b79462'; g.lineWidth = 8; g.strokeRect(4, 4, w - 8, h - 8); ck(g, '本日のおすすめ', w / 2, 34, 26, '#ffe9a8', 'center'); ['日替わり定食', 'カレーライス', 'かけうどん', 'からあげ丼'].forEach((s, i) => ck(g, '・' + s, 34, 76 + i * 27, 21, '#fff')); ck(g, 'ごはん大盛り できます', 190, 168, 14, '#ffd9e6', 'center'); });
art('pVend', 130, 240, (g, w, h) => {      // 自販機の正面（どこの会社の物でもない、色だけの缶）
  g.fillStyle = '#f4f6f8'; g.fillRect(0, 0, w, h); g.fillStyle = '#d8ecf6'; g.fillRect(8, 8, w - 16, 132);
  const C = ['#e0453c', '#2f6fd0', '#f2a23a', '#2fa36b', '#7a4ea8', '#f2f2f2', '#3a2a1c', '#ffd24a'], R = mkRnd(61);
  for (let r = 0; r < 3; r++) for (let c = 0; c < 6; c++) { g.fillStyle = C[Math.floor(R() * C.length)]; g.fillRect(14 + c * 17.5, 14 + r * 42, 13, 28); g.fillStyle = '#44b0e8'; g.fillRect(14 + c * 17.5, 45 + r * 42, 13, 5); }
  g.fillStyle = '#2a2f36'; g.fillRect(8, 150, w - 16, 14); g.fillStyle = '#1b1f24'; g.fillRect(20, 190, w - 40, 30); g.fillStyle = '#ffd24a'; g.fillRect(w - 34, 152, 22, 10);
});
art('pScore', 340, 170, (g, w, h) => {     // 体育館の得点板：一点差で、時計は 0
  g.fillStyle = '#14161a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#8a8f92'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5);
  tx(g, 'HOME', 86, 26, 18, '#f4f4f4', F_GO, 'center'); tx(g, 'GUEST', 254, 26, 18, '#f4f4f4', F_GO, 'center'); tx(g, '4Q', 170, 26, 16, '#ffd24a', F_GO, 'center');
  tx(g, '78', 86, 92, 84, '#ff4d3c', F_MO, 'center'); tx(g, '79', 254, 92, 84, '#ff4d3c', F_MO, 'center');
  tx(g, '0:00', 170, 146, 30, '#ffd24a', F_MO, 'center'); tx(g, '−', 170, 90, 40, '#f4f4f4', F_GO, 'center');
});
art('pScoreB', 560, 170, (g, w, h) => {    // 野球のスコアボード：九回裏、ツーアウト、一点差
  g.fillStyle = '#1e3a2a'; g.fillRect(0, 0, w, h); g.strokeStyle = '#d9d9d2'; g.lineWidth = 4; g.strokeRect(2, 2, w - 4, h - 4);
  for (let i = 0; i < 9; i++) tx(g, String(i + 1), 112 + i * 40, 26, 22, '#fff', F_MO, 'center');
  tx(g, '計', 500, 26, 22, '#fff', F_GO, 'center');
  tx(g, '先攻', 44, 72, 22, '#fff', F_GO, 'center'); tx(g, '後攻', 44, 118, 22, '#fff', F_GO, 'center');
  [0, 1, 0, 0, 0, 2, 0, 0, 0].forEach((v, i) => tx(g, String(v), 112 + i * 40, 72, 30, '#ffe36a', F_MO, 'center')); tx(g, '3', 500, 72, 32, '#ffe36a', F_MO, 'center');
  [0, 0, 1, 0, 0, 0, 1, 0].forEach((v, i) => tx(g, String(v), 112 + i * 40, 118, 30, '#ffe36a', F_MO, 'center')); tx(g, '2', 500, 118, 32, '#ffe36a', F_MO, 'center');
  g.strokeStyle = '#ffe36a'; g.lineWidth = 2; g.strokeRect(416, 100, 32, 36);                                             // いまの回
  tx(g, 'B', 96, 152, 16, '#fff', F_MO, 'center'); tx(g, 'S', 216, 152, 16, '#fff', F_MO, 'center'); tx(g, 'O', 336, 152, 16, '#fff', F_MO, 'center');
  const lamp2 = (x, n, on, c) => { for (let i = 0; i < n; i++) { g.fillStyle = i < on ? c : '#3a4a40'; g.beginPath(); g.arc(x + i * 20, 152, 7, 0, 7); g.fill(); } };
  lamp2(116, 3, 3, '#5ce08a'); lamp2(236, 2, 2, '#ffe36a'); lamp2(356, 2, 2, '#ff4d3c');
});
art('pResult', 420, 260, (g, w, h) => {    // 合格発表の掲示板（番号は架空）
  g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d3557'; g.fillRect(0, 0, w, 40); tx(g, '合格者 受験番号', w / 2, 21, 22, '#fff', F_GO, 'center');
  const R = mkRnd(71); let n = 1003;
  for (let c = 0; c < 7; c++) for (let r = 0; r < 12; r++) { n += 1 + Math.floor(R() * 4); tx(g, String(n), 34 + c * 58, 56 + r * 16.5, 13, '#111', F_MO, 'center', 'normal'); }
  g.strokeStyle = '#3a2a1c'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6);
});
art('pClock', 96, 96, (g, w, h) => { g.fillStyle = '#2a2f36'; g.fillRect(0, 0, w, h); g.fillStyle = '#fdfdf8'; g.beginPath(); g.arc(48, 48, 41, 0, 7); g.fill(); g.strokeStyle = '#111'; for (let i = 0; i < 12; i++) { const a = i * 0.5236; g.lineWidth = i % 3 ? 1.5 : 3.5; g.beginPath(); g.moveTo(48 + Math.cos(a) * 33, 48 + Math.sin(a) * 33); g.lineTo(48 + Math.cos(a) * 38, 48 + Math.sin(a) * 38); g.stroke(); } g.lineWidth = 4.5; g.lineCap = 'round'; g.beginPath(); g.moveTo(48, 48); g.lineTo(48 + 15, 48 + 16); g.stroke(); g.lineWidth = 3; g.beginPath(); g.moveTo(48, 48); g.lineTo(48 - 6, 48 - 30); g.stroke(); g.fillStyle = '#c8302a'; g.beginPath(); g.arc(48, 48, 3.5, 0, 7); g.fill(); });
const calli = (key, s) => art(key, 90, 230, (g, w, h) => { g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(0,0,0,.2)'; g.lineWidth = 1.5; g.strokeRect(1, 1, w - 2, h - 2); vt(g, s, 50, 62, 70, '#0e0e0e', F_BR); const R = mkRnd(s.charCodeAt(0)); g.strokeStyle = '#222'; g.lineWidth = 1.4; scribble(g, R, 6, 214, 26, 8); });
calli('cSeishun', '青春'); calli('cYujo', '友情'); calli('cDoryoku', '努力'); calli('cKibo', '希望'); calli('cChosen', '挑戦'); calli('cKansha', '感謝');
art('pKake', 96, 260, (g, w, h) => { g.fillStyle = '#6b5a3c'; g.fillRect(0, 0, w, h); g.fillStyle = '#f1e8d0'; g.fillRect(12, 20, w - 24, h - 44); vt(g, '一期一会', 48, 52, 42, '#111', F_BR); g.fillStyle = '#c8302a'; g.fillRect(18, 208, 12, 12); });
art('pKokun', 320, 100, (g, w, h) => { g.fillStyle = '#3a2a1c'; g.fillRect(0, 0, w, h); g.fillStyle = '#fbfaf3'; g.fillRect(8, 8, w - 16, h - 16); tx(g, '潑溂  躍進  玲瓏', w / 2, h / 2 + 2, 38, '#111', F_MI, 'center'); });
for (let i = 0; i < 5; i++) art('pPrin' + i, 80, 100, (g, w, h) => portrait(g, w, h, 0, i));
for (let i = 0; i < 6; i++) art('pComp' + i, 80, 100, (g, w, h) => portrait(g, w, h, 1, i));
art('pLetter', 80, 54, (g, w, h) => { g.fillStyle = '#fffdf8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#c9c0b0'; g.lineWidth = 1.5; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(1, 1); g.lineTo(w / 2, h * 0.62); g.lineTo(w - 1, 1); g.stroke(); heart(g, w / 2, h * 0.58, 8, '#ff6f8f'); });
art('pGanbare', 130, 84, (g, w, h) => { g.save(); g.translate(64, 40); g.rotate(-0.12); tx(g, 'がんばれ', 0, 0, 26, 'rgba(45,35,25,.9)', F_CH, 'center'); g.restore(); g.strokeStyle = 'rgba(45,35,25,.85)'; g.lineWidth = 1.6; g.beginPath(); g.arc(104, 62, 9, 0, 7); g.moveTo(100, 64); g.quadraticCurveTo(104, 69, 108, 64); g.stroke(); g.fillStyle = 'rgba(45,35,25,.85)'; g.fillRect(100, 58, 2, 2); g.fillRect(106, 58, 2, 2); }, 1);   // 机に直接書いた落書き（地はすきとおる）
art('pShikishi', 140, 140, (g, w, h) => {  // 寄せ書き：まんなかだけ、まだ白い
  g.fillStyle = '#d9b86a'; g.fillRect(0, 0, w, h); g.fillStyle = '#fffef8'; g.fillRect(6, 6, w - 12, h - 12);
  const R = mkRnd(81), C = ['#d8342c', '#2f6fd0', '#2fa36b', '#7a4ea8', '#e08a1c', '#333'];
  for (let i = 0; i < 16; i++) { const a = i / 16 * 6.283, x = 70 + Math.cos(a) * 48, y = 70 + Math.sin(a) * 48; g.save(); g.translate(x, y); g.rotate((R() - 0.5) * 0.9); g.strokeStyle = C[i % C.length]; g.lineWidth = 1.5; for (let k = 0; k < 3; k++) scribble(g, R, -12, -6 + k * 6, 24, 4); g.restore(); }
});
art('pHeight', 70, 250, (g, w, h) => {     // 教室のすみの背くらべ
  g.fillStyle = '#f1eee3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#555'; g.lineWidth = 1.6;
  [['いま', 26], ['1月', 54], ['9月', 98], ['4月', 150]].forEach(([s, y], i) => { g.beginPath(); g.moveTo(6, y); g.lineTo(40 + (i % 2) * 6, y); g.stroke(); tx(g, s, 46, y - 7, 11, i ? '#555' : '#d8342c', F_CH, 'left', 'normal'); });
  tx(g, '↑', 20, 14, 14, '#d8342c', F_GO, 'center');
});
art('pWavy', 110, 76, (g, w, h) => {       // だんだん波になっていくノートの字
  g.fillStyle = '#fffef8'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8d0e8'; g.lineWidth = 1; for (let i = 1; i < 8; i++) { g.beginPath(); g.moveTo(4, i * 9.2); g.lineTo(w - 4, i * 9.2); g.stroke(); }
  g.strokeStyle = '#333'; g.lineWidth = 1.4;
  for (let r = 0; r < 6; r++) { g.beginPath(); for (let x = 6; x < w - 8; x += 3) { const amp = r < 2 ? 1.2 : (r - 1) * 2.2, y = 7 + r * 9.2 + Math.sin(x * (r < 2 ? 1.9 : 0.25)) * amp + (r > 2 ? (x - 6) * 0.05 * (r - 2) : 0); if (x === 6) g.moveTo(x, y); else g.lineTo(x, y); } g.stroke(); }
});
art('pPara', 140, 90, (g, w, h) => {       // ひらいた教科書。すみに、パラパラ漫画の棒人間
  g.fillStyle = '#fbfaf2'; g.fillRect(0, 0, w, h); g.strokeStyle = '#b8b2a0'; g.lineWidth = 1.5; g.strokeRect(1, 1, w - 2, h - 2); g.beginPath(); g.moveTo(70, 2); g.lineTo(70, h - 2); g.stroke();
  g.strokeStyle = '#8a8a80'; g.lineWidth = 1; for (let i = 0; i < 8; i++) { g.beginPath(); g.moveTo(8, 12 + i * 8); g.lineTo(62, 12 + i * 8); g.moveTo(78, 12 + i * 8); g.lineTo(i > 5 ? 104 : 132, 12 + i * 8); g.stroke(); }
  g.strokeStyle = '#222'; g.lineWidth = 1.6; g.beginPath(); g.arc(122, 66, 4, 0, 7); g.moveTo(122, 70); g.lineTo(122, 79); g.moveTo(122, 73); g.lineTo(116, 69); g.moveTo(122, 73); g.lineTo(128, 76); g.moveTo(122, 79); g.lineTo(117, 86); g.moveTo(122, 79); g.lineTo(127, 85); g.stroke();
});
art('pSticky', 64, 60, (g, w, h) => { g.fillStyle = '#ffe36a'; g.fillRect(0, 0, w, h); tx(g, '早く', 32, 19, 17, '#333', F_CH, 'center'); tx(g, 'よくなれ', 32, 42, 14, '#333', F_CH, 'center'); });
art('pSunset', 170, 128, (g, w, h) => { const gr = g.createLinearGradient(0, 0, 0, h); gr.addColorStop(0, '#5a4a9a'); gr.addColorStop(0.5, '#f08a5c'); gr.addColorStop(0.8, '#ffd27a'); g.fillStyle = gr; g.fillRect(0, 0, w, h); g.fillStyle = '#fff3c4'; g.beginPath(); g.arc(112, 84, 15, 0, 7); g.fill(); g.fillStyle = '#3a2f4a'; g.fillRect(0, 96, w, 32); g.fillRect(20, 78, 86, 20); g.fillRect(124, 86, 40, 12); });
art('pSketch', 130, 164, (g, w, h) => {    // 描きかけの横顔（だれとは分からない線だけ）
  g.fillStyle = '#f7f3e8'; g.fillRect(0, 0, w, h); g.strokeStyle = 'rgba(60,60,60,.85)'; g.lineWidth = 2; g.lineCap = 'round';
  g.beginPath(); g.moveTo(74, 30); g.bezierCurveTo(40, 30, 34, 60, 42, 76); g.lineTo(34, 92); g.lineTo(44, 96); g.lineTo(42, 108); g.bezierCurveTo(44, 122, 60, 124, 70, 120); g.lineTo(74, 146); g.stroke();
  g.beginPath(); g.moveTo(74, 30); g.bezierCurveTo(108, 28, 112, 70, 100, 96); g.stroke();
  g.strokeStyle = 'rgba(60,60,60,.35)'; g.lineWidth = 1.2; for (let i = 0; i < 14; i++) { g.beginPath(); g.moveTo(80 + i * 2.2, 34 + i * 3); g.lineTo(100 + i * 0.6, 44 + i * 4); g.stroke(); }
});
art('pCount', 260, 120, (g, w, h) => { g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); tx(g, '入試まで', 20, 34, 26, '#1d3557', F_GO); tx(g, 'あと', 20, 84, 26, '#1d3557', F_GO); tx(g, '30', 132, 78, 70, '#d8342c', F_GO, 'center'); tx(g, '日', 190, 84, 30, '#1d3557', F_GO); });
const banner = (key, s, c) => art(key, 640, 104, (g, w, h) => { g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, w, h); g.strokeStyle = c; g.lineWidth = 6; g.strokeRect(5, 5, w - 10, h - 10); tx(g, s, w / 2, h / 2 + 3, 70, c, F_BR, 'center'); });
banner('bnKokoro', '心ひとつに', '#1d3557'); banner('bnZenryoku', '全 力 疾 走', '#a8201f');
art('pFesSign', 320, 200, (g, w, h) => {   // 文化祭の作りかけの看板（半分だけ色がぬってある）
  g.fillStyle = '#b98f5a'; g.fillRect(0, 0, w, h); g.fillStyle = '#2a1f3a'; g.fillRect(10, 10, 170, h - 20);
  tx(g, 'おばけ', 96, 74, 50, '#b8f06a', F_GO, 'center'); g.strokeStyle = 'rgba(255,255,255,.6)'; g.lineWidth = 2.5; g.setLineDash([7, 5]); g.font = 'bold 50px ' + F_GO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.strokeText('やしき', 96, 136); g.setLineDash([]);
  g.fillStyle = '#fff'; g.beginPath(); g.moveTo(216, 150); g.bezierCurveTo(206, 60, 286, 60, 282, 150); g.lineTo(268, 136); g.lineTo(250, 152); g.lineTo(234, 136); g.closePath(); g.fill(); g.fillStyle = '#222'; g.beginPath(); g.arc(236, 100, 5, 0, 7); g.arc(260, 100, 5, 0, 7); g.fill();
  tx(g, '2年4組', 250, 180, 18, '#2a1f3a', F_GO, 'center');
});
art('pDaruma', 64, 64, (g, w, h) => { g.fillStyle = '#c8302a'; g.fillRect(0, 0, w, h); g.fillStyle = '#f6e7c8'; g.beginPath(); g.ellipse(32, 26, 20, 16, 0, 0, 7); g.fill(); g.strokeStyle = '#111'; g.lineWidth = 2.5; g.beginPath(); g.arc(23, 25, 6, 0, 7); g.stroke(); g.beginPath(); g.arc(41, 25, 6, 0, 7); g.stroke(); g.fillStyle = '#111'; g.beginPath(); g.arc(23, 25, 3.5, 0, 7); g.fill(); tx(g, '合格', 32, 50, 13, '#ffd24a', F_GO, 'center'); });   // 片目だけ入っている
art('pNyugaku', 110, 330, (g, w, h) => {   // 正門の「入学式」の立て看板（紅白の花かざりつき）
  g.fillStyle = '#fbfaf3'; g.fillRect(0, 0, w, h); g.strokeStyle = '#3a2a1c'; g.lineWidth = 6; g.strokeRect(3, 3, w - 6, h - 6); vt(g, '入学式', 55, 96, 76, '#111', F_BR);
  g.fillStyle = '#d8342c'; for (let i = 0; i < 6; i++) { const a = i * 1.047; g.beginPath(); g.ellipse(55 + Math.cos(a) * 11, 32 + Math.sin(a) * 11, 9, 6, a, 0, 7); g.fill(); }
  g.fillStyle = '#fff'; g.beginPath(); g.arc(55, 32, 7, 0, 7); g.fill();
});
art('pClass', 330, 220, (g, w, h) => {     // 昇降口のクラス発表（名前は読めない走り書き）
  g.fillStyle = '#fbfbf6'; g.fillRect(0, 0, w, h); g.fillStyle = '#1d3557'; g.fillRect(0, 0, w, 36); tx(g, 'クラス発表', w / 2, 19, 20, '#fff', F_GO, 'center');
  const R = mkRnd(73); g.strokeStyle = '#333'; g.lineWidth = 1.3; g.lineCap = 'round';
  for (let c = 0; c < 6; c++) { tx(g, (c + 1) + '組', 30 + c * 54, 53, 14, '#d8342c', F_GO, 'center'); for (let r = 0; r < 12; r++) scribble(g, R, 11 + c * 54, 72 + r * 12, 36, 5); }
  g.strokeStyle = '#3a2a1c'; g.lineWidth = 5; g.strokeRect(2.5, 2.5, w - 5, h - 5);
});
// 空中に浮かぶ描き文字（白い字に黒いふち）
const fxw = (key, s, c) => art(key, 250, 120, (g, w, h) => { g.font = 'italic 900 64px ' + F_GO; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineJoin = 'round'; g.strokeStyle = '#111'; g.lineWidth = 12; g.strokeText(s, w / 2, h / 2); g.fillStyle = c || '#fff'; g.fillText(s, w / 2, h / 2); }, 1);
fxw('fxZzz', 'Zzz…', '#fff'); fxw('fxNya', 'にゃー', '#ffe9a8'); fxw('fxZaza', 'ズザーッ', '#e8f2ff'); fxw('fxOnpu', '♪ ♫ ♪', '#ffd9e6');

// 絵をアトラスに描いて、その場所（UV）を返す。同じ名前は 1 回だけ描く
function artUV(key) {
  const def = ART[key];
  if (!def) throw new Error('絵がありません: ' + key);
  const m = def.at || (def.fx ? 'fx' : def.bb ? 'bb' : 'art'), S = MAT[m];          // fx = すきとおる描き文字、bb = 黒板の板書、art = そのほかの絵（at = アトラスを名指しする。e4_photo.js の絵は ph）
  if (S.map.has(key)) return S.map.get(key);
  const w = def.w, h = def.h, W = S.cv.width, H = S.cv.height, g = S.g;
  if (S.x + w + 4 > W) { S.x = 4; S.y += S.rowH + 6; S.rowH = 0; }
  if (S.y + h + 4 > H) throw new Error('絵のアトラスが足りません: ' + key);
  const x = S.x, y = S.y;
  g.save(); g.translate(x, y); g.beginPath(); g.rect(0, 0, w, h); g.clip(); def.d(g, w, h); g.restore();
  const uv = { u0: x / W, v0: y / H, u1: (x + w) / W, v1: (y + h) / H, asp: w / h, m };
  S.x += w + 6; S.rowH = Math.max(S.rowH, h); S.map.set(key, uv);
  return uv;
}
// 壁に貼る絵。(x, y, z) は中心、dir は絵の向き（'x+' なら東を向く）、H は高さ[m]。both = うらからも読める
function pic(key, x, y, z, dir, H, both) {
  const uv = artUV(key), w = H * uv.asp, f = dir[1] === '+' ? 1 : -1;
  for (const face of both ? [f, -f] : [f]) {
    if (dir[0] === 'x') vquad(uv.m, 'x', x, z - w / 2, z + w / 2, y - H / 2, y + H / 2, face, uv); else vquad(uv.m, 'z', z, x - w / 2, x + w / 2, y - H / 2, y + H / 2, face, uv);
  }
  return w;
}
// 机や床に置く絵（水平）。(cx, cz) が中心、up は絵の上辺が向く方角、H は上下の長さ[m]
function hpic(key, cx, cz, y, up, H) {
  const uv = artUV(key), W = H * uv.asp, ux = up === 'x+' ? 1 : up === 'x-' ? -1 : 0, uz = up === 'z+' ? 1 : up === 'z-' ? -1 : 0, rx = -uz, rz = ux;
  const B = MAT[uv.m].batch, e = EXP[0];
  const V = (su, sr, tu, tv) => { let x = cx + ux * H / 2 * su + rx * W / 2 * sr, z = cz + uz * H / 2 * su + rz * W / 2 * sr; if (XF) { const p = xfP(x, z); x = p[0]; z = p[1]; } return B.vert(x, y + (XF ? XF.oy : 0), z, 0, 1, 0, tu, tv, WHITE, e); };
  B.tri4(V(1, -1, uv.u0, uv.v0), V(-1, -1, uv.u0, uv.v1), V(-1, 1, uv.u1, uv.v1), V(1, 1, uv.u1, uv.v0));
}
// 小物を置くための局所座標。(x, y, z) を原点に、rot×90 度だけ回して箱を置く関数を返す（rot=0 で局所の +x が東。1 で南、2 で西、3 で北）
// 返した関数 b には、b.pic（正面向きの絵。k で向きを 90 度ずつ変える）、b.solid（当たり判定だけ）がつく。箱はふつう当たり判定なし（o.ns = 0 で付ける）
function P3(x, y, z, rot) {
  rot = rot || 0;
  const p = (lx, lz) => rot === 1 ? [x - lz, z + lx] : rot === 2 ? [x - lx, z - lz] : rot === 3 ? [x + lz, z - lx] : [x + lx, z + lz];
  const rect = (x0, z0, x1, z1) => { const a = p(x0, z0), c = p(x1, z1); return [Math.min(a[0], c[0]), Math.min(a[1], c[1]), Math.max(a[0], c[0]), Math.max(a[1], c[1])]; };
  const b = (mat, x0, y0, z0, x1, y1, z1, o) => { const r = rect(x0, z0, x1, z1); box(mat, r[0], y + y0, r[1], r[2], y + y1, r[3], Object.assign({ ns: 1 }, o)); };
  b.p = p; b.y = y; b.dir = k => ['x+', 'z+', 'x-', 'z-'][(rot + (k || 0)) & 3];
  b.pic = (key, lx, ly, lz, H, k, both) => { const q = p(lx, lz); return pic(key, q[0], y + ly, q[1], b.dir(k), H, both); };
  b.solid = (x0, y0, z0, x1, y1, z1) => { const r = rect(x0, z0, x1, z1); solid(r[0], y + y0, r[1], r[2], y + y1, r[3]); };
  return b;
}
// 小物を置くための局所座標（好きな角度に回せる版）。(x, y, z) を原点に、ang ラジアンだけ水平に回した箱を置く関数を返す（当たり判定なし）。
// 少し乱れた教室で、机の上の物を机といっしょに回すのに使う
function R3(x, y, z, ang) {
  const ca = Math.cos(ang), sa = Math.sin(ang);
  return (mat, x0, y0, z0, x1, y1, z1, o) => { const lx = (x0 + x1) / 2, lz = (z0 + z1) / 2; rbox(mat, x + lx * ca - lz * sa, z + lx * sa + lz * ca, Math.abs(x1 - x0) / 2, Math.abs(z1 - z0) / 2, y + y0, y + y1, ang, o); };
}

// ---------- 青春のひとコマ（見つける場面）の登録 ----------
const SCENES = [];
// 見つけた順ではなく、校内をひとめぐりする順に番号をふる（地図のアルバムにもこの順で並ぶ）
const KOMA_ORDER = ['toast', 'result', 'letter', 'bikes', 'zokin', 'aiai', 'fes', 'nap', 'height', 'count', 'yose', 'shodo', 'lunch', 'radio', 'box', 'bed', 'clover', 'model',
  'band', 'sketch', 'vend', 'cat', 'buzzer', 'vault', 'club', 'pool', 'stand', 'ninth', 'pillow', 'daruma'];
// (x, y, z) は場面の中心（y は床 + 1m）、r は見つかる半径。o.in = この範囲（部屋）の中にいるときだけ見つかる、o.hint = まだ見つけていないときに地図に出す手がかり、o.dy = 高さの許容
function koma(id, title, fx, text, x, y, z, r, o) {
  const p = xfP(x, z);
  SCENES.push(Object.assign({ id, no: 0, title, fx, text, x: p[0], y: y + (XF ? XF.oy : 0), z: p[1], r: r || 1.8, dy: 1.6, hint: '校内のどこか' }, o || {}));
}

// ---------- 小物（どれも箱の組み合わせ。b は P3 で作った置き方） ----------
const C_NAVY = '#27324a', C_WOOD = '#b08a58', C_CARD = '#b98f5a';
const skey = r => r.bld + '|' + r.fl + '|' + r.name;
function bike(x, y, z, c, pair) {         // 自転車（前が北）。pair = すぐ東どなりに、もう 1 台（青春のひとコマ「隣どうしの自転車」）
  const one = (bx, col) => {
    const b = P3(bx, y, z, 0);
    for (const zc of [-0.56, 0.52]) {                                                                                                 // 車輪（箱を 3 つ重ねて、丸に近い形にする）
      b('plain', -0.02, 0.19, zc - 0.3, 0.02, 0.43, zc + 0.3, { c: '#222' }); b('plain', -0.02, 0.01, zc - 0.12, 0.02, 0.61, zc + 0.12, { c: '#222' }); b('plain', -0.021, 0.085, zc - 0.225, 0.021, 0.535, zc + 0.225, { c: '#222' });
      b('plain', -0.03, 0.27, zc - 0.04, 0.03, 0.35, zc + 0.04, { c: '#9aa0a6' });
    }
    b('plain', -0.025, 0.52, -0.52, 0.025, 0.58, 0.36, { c: col }); b('plain', -0.025, 0.3, 0.08, 0.025, 0.78, 0.13, { c: col });      // フレーム
    b('plain', -0.025, 0.5, -0.56, 0.025, 0.96, -0.51, { c: col }); b('plain', -0.24, 0.93, -0.57, 0.24, 0.97, -0.52, { c: '#333' });  // ハンドル
    b('plain', -0.08, 0.78, 0.0, 0.08, 0.84, 0.26, { c: '#1c1c1c' }); b('metal', -0.17, 0.62, -0.86, 0.17, 0.86, -0.58, { c: '#c9ced3' });   // サドル・かご
    b('metal', -0.09, 0.62, 0.3, 0.09, 0.65, 0.78, { c: '#9aa0a6' });                                                                // 荷台
    b.solid(-0.24, 0, -0.86, 0.24, 0.95, 0.82);
  };
  one(x, c); if (pair) one(x + 0.6, '#e8c84a');
}
function plant(b, lx, ly, lz, s) {                          // 鉢植え：素焼き（ときどき白）の鉢と、葉のしげみ。3 とおりの葉
  s = s || 1; const p = b.p(lx, lz), q = xfP(p[0], p[1]), X = q[0], Z = q[1], y = b.y + ly + (XF ? XF.oy : 0), R = mkRnd(Math.abs(Math.round(X * 97 + Z * 131 + y * 17)) + 3), k = Math.floor(R() * 3);
  lathe('plain', X, Z, y, [[0, 0.088 * s], [0.014 * s, 0.092 * s], [0.014 * s, 0.062 * s], [0.115 * s, 0.086 * s], [0.117 * s, 0.099 * s], [0.150 * s, 0.101 * s], [0.150 * s, 0.088 * s], [0.138 * s, 0.086 * s]], 12, { c: k === 2 ? '#e9e4d6' : '#b9704a', cc: '#4a3626' });
  const C = [X, y + (k === 1 ? 0.36 : 0.33) * s, Z], T = { c: C, r: 0.24 * s }, G = k === 1 ? [[116, 178, 96], [142, 200, 112], [98, 160, 84]] : [[104, 172, 82], [128, 190, 92], [84, 150, 74]];
  for (let i = 0; i < 4; i++) { const a = R() * 6.28, r = (0.05 + R() * 0.09) * s; tube('bark', [[X, y + 0.12 * s, Z], [X + Math.cos(a) * r, y + (0.24 + R() * 0.12) * s, Z + Math.sin(a) * r]], [0.006 * s, 0.004 * s], 4, { c: '#7a8a4e', e: 0 }); }
  leafBall('leafc', C, 0.10 * s, 5, 0.22 * s, [LC.broad], G, T, R, { k: 0.66, w: 0 });
  leafBall('leafc', C, 0.17 * s, 14, 0.17 * s, k === 1 ? [LC.frond, LC.broad2] : [LC.broad, LC.broad2], G, T, R, { k: 1.08, w: 0, sy: k === 1 ? 1.05 : 0.86 });
  if (k === 2) leafBall('leafc', [X, C[1] + 0.05 * s, Z], 0.19 * s, 6, 0.10 * s, [LC.flower], [[255, 190, 200], [255, 226, 150]], T, R, { k: 1.1, w: 0 });
}
// 薬品びん（口の細い茶色のびん。白いふたと、手書きのラベル）と、標本びん（ふた・中身つき）
function drugJar(b, lx, ly, lz, s, c) { const p = b.p(lx, lz), q = xfP(p[0], p[1]), y = b.y + ly + (XF ? XF.oy : 0), r = 0.044 * s, L = '#f6f1e2'; lathe('plain', q[0], q[1], y, [[0, r * 0.94], [0.006, r], [0.036 * s, r], [0.0365 * s, r * 1.025, L], [0.088 * s, r * 1.025, L], [0.0885 * s, r], [0.104 * s, r * 0.96], [0.126 * s, r * 0.42], [0.138 * s, r * 0.42], [0.1385 * s, r * 0.58, L], [0.162 * s, r * 0.56, L]], 12, { c: c || '#7a4a22', cc: L }); }
function specJar(b, lx, ly, lz, s, c) { const p = b.p(lx, lz), q = xfP(p[0], p[1]), y = b.y + ly + (XF ? XF.oy : 0), r = 0.060 * s, R = mkRnd(Math.abs(Math.round(q[0] * 211 + q[1] * 83)) + 9); for (let i = 0; i < 3; i++) orbS('plain', q[0] + (R() - 0.5) * r * 0.6, y + (0.035 + i * 0.042) * s, q[1] + (R() - 0.5) * r * 0.6, r * (0.52 - i * 0.08), c, 5); lathe('glass', q[0], q[1], y, [[0, r * 0.98], [0.006, r], [0.176 * s, r]], 12, { c: '#e6f4f8', cap: 0, e: 255 }); lathe('plain', q[0], q[1], y + 0.176 * s, [[0, r * 1.05], [0.022 * s, r * 1.05], [0.030 * s, r * 0.5]], 12, { c: '#5a6670', cc: '#6a7680' }); lathe('plain', q[0], q[1], y + 0.05 * s, [[0, r * 1.01], [0.045 * s, r * 1.01]], 12, { c: '#f4efe0', cap: 0 }); }
function books(b, lx, ly, lz, R, n, red) { const C = red ? ['#b8322c', '#c8483a', '#a82a2a'] : ['#2f6fd0', '#2fa36b', '#e08a1c', '#7a4ea8', '#d8d2c0', '#c8483a']; for (let i = 0; i < n; i++) b('plain', lx - 0.1, ly + i * 0.035, lz - 0.14, lx + 0.1, ly + i * 0.035 + 0.032, lz + 0.14, { c: C[Math.floor(R() * C.length)] }); }
function bento(b, lx, ly, lz) { b('plain', lx - 0.1, ly, lz - 0.07, lx + 0.1, ly + 0.05, lz + 0.07, { c: '#2a2a30' }); b('plain', lx - 0.09, ly + 0.05, lz - 0.06, lx + 0.0, ly + 0.058, lz + 0.06, { c: '#fbfbf4' }); b('plain', lx + 0.01, ly + 0.05, lz - 0.06, lx + 0.09, ly + 0.062, lz - 0.0, { c: '#f2c84a' }); b('plain', lx + 0.01, ly + 0.05, lz + 0.01, lx + 0.09, ly + 0.062, lz + 0.06, { c: '#7a4a2a' }); }
function guitar(b, c) { b('plain', -0.18, 0.08, -0.05, 0.18, 0.5, 0.05, { c }); b('plain', -0.09, 0.2, -0.055, 0.09, 0.38, 0.055, { c: '#f4f1e6' }); b('wood', -0.035, 0.5, -0.03, 0.035, 1.1, 0.03, { c: '#3a2a1c' }); b('plain', -0.06, 1.1, -0.03, 0.06, 1.24, 0.03, { c: '#1c1c1c' }); b('metal', -0.2, 0, -0.14, 0.2, 0.08, 0.14, { c: '#333' }); }   // スタンドに立てたギター（幅が局所の x）
function ball(b, lx, ly, lz, s, c) { b('plain', lx - s, ly, lz - s, lx + s, ly + 2 * s, lz + s, { c }); }
const VENDS = [];                         // 自販機の前に立つ所 [x, z, 床の高さ, 自販機の x, z]（k_obj.js が使う）
function vend(b) {                        // 自販機（正面が局所の +x）
  VENDS.push([...b.p(0.95, 0), b.y, ...b.p(0.36, 0)]);
  b('plain', -0.36, 0, -0.5, 0.36, 1.83, 0.5, { c: '#e9edf0', ns: 0 }); b.pic('pVend', 0.365, 0.94, 0, 1.74);
  b('lamp', -0.3, 1.83, -0.46, 0.34, 1.9, 0.46, { c: '#ffffff' });
}
function cat(b) {                         // ベンチで丸くなるねこ（顔が局所の +x）
  b('plain', -0.2, 0, -0.12, 0.16, 0.16, 0.12, { c: '#d9a86a' }); b('plain', 0.1, 0.06, -0.09, 0.28, 0.24, 0.09, { c: '#d9a86a' });
  b('plain', 0.14, 0.24, -0.09, 0.19, 0.3, -0.04, { c: '#b8864a' }); b('plain', 0.14, 0.24, 0.04, 0.19, 0.3, 0.09, { c: '#b8864a' });
  b('plain', -0.3, 0, 0.06, -0.18, 0.06, 0.12, { c: '#b8864a' }); b('plain', -0.12, 0.16, -0.08, 0.06, 0.18, 0.08, { c: '#f4e9d4' });
  b('plain', 0.28, 0.15, -0.065, 0.285, 0.165, -0.025, { c: '#222' }); b('plain', 0.28, 0.15, 0.025, 0.285, 0.165, 0.065, { c: '#222' }); b('plain', 0.28, 0.1, -0.012, 0.288, 0.125, 0.012, { c: '#e88a8a' });   // とじた目と、鼻
}
function drums(b) {                       // ドラムセット（たたく人が局所の −x 側に座り、+x を向く）
  b('plain', -0.05, 0, -0.3, 0.4, 0.56, 0.3, { c: '#f4f1e6' }); b('plain', 0.4, 0.04, -0.26, 0.42, 0.52, 0.26, { c: '#b8322c' });
  b('plain', -0.5, 0.42, -0.5, -0.14, 0.6, -0.14, { c: '#f4f1e6' }); b('metal', -0.34, 0, -0.34, -0.3, 0.42, -0.3, {});
  b('plain', -0.08, 0.62, -0.42, 0.24, 0.8, -0.1, { c: '#b8322c' }); b('plain', -0.08, 0.62, 0.1, 0.24, 0.8, 0.42, { c: '#b8322c' });
  b('plain', -0.6, 0.3, 0.2, -0.2, 0.56, 0.6, { c: '#b8322c' });
  for (const [x, z, h] of [[0.3, -0.62, 1.2], [0.3, 0.62, 1.25], [-0.62, -0.62, 0.95]]) { b('metal', x - 0.015, 0, z - 0.015, x + 0.015, h, z + 0.015, {}); b('plain', x - 0.22, h, z - 0.22, x + 0.22, h + 0.02, z + 0.22, { c: '#e2c14a' }); }
  b('plain', -0.86, 0, -0.16, -0.56, 0.46, 0.16, { c: '#222' });                                                                    // いす
  b.solid(-0.6, 0, -0.62, 0.42, 0.8, 0.62);
}
function amp(b) { b('plain', -0.2, 0, -0.3, 0.2, 0.6, 0.3, { c: '#1c1c1c', ns: 0 }); b('plain', 0.2, 0.06, -0.26, 0.215, 0.46, 0.26, { c: '#8a8f92' }); b('metal', -0.18, 0.6, -0.2, 0.18, 0.63, 0.2, { c: '#c9a23a' }); }   // アンプ（正面が局所の +x）
function easel(b, key, H) {               // イーゼルと絵（絵が局所の +x を向く）
  b('wood', -0.1, 0, -0.34, -0.06, 1.7, -0.3, { c: '#a8875a' }); b('wood', -0.1, 0, 0.3, -0.06, 1.7, 0.34, { c: '#a8875a' }); b('wood', -0.5, 0, -0.02, -0.46, 1.5, 0.02, { c: '#a8875a' });
  b('wood', -0.08, 0.72, -0.4, 0.02, 0.76, 0.4, { c: '#a8875a' }); b('plain', -0.06, 0.76, -0.38, -0.03, 0.76 + H, 0.38, { c: '#f7f3e8' }); b.pic(key, -0.025, 0.76 + H / 2, 0, H);
}
function bust(b) {                        // 石膏像
  b('plain', -0.2, 0, -0.2, 0.2, 0.9, 0.2, { c: '#6e4a2a', ns: 0 }); b('plain', -0.22, 0.9, -0.26, 0.22, 1.1, 0.26, { c: '#f1f0ea' }); b('plain', -0.09, 1.1, -0.09, 0.09, 1.2, 0.09, { c: '#f1f0ea' });
  b('plain', -0.14, 1.2, -0.13, 0.14, 1.5, 0.13, { c: '#f7f6f0' }); b('plain', -0.15, 1.44, -0.14, 0.12, 1.54, 0.14, { c: '#e9e8e0' });
}
function anatomy(b) {                     // 人体模型（正面が局所の +x）。半分は、中が見える
  b('plain', -0.2, 0, -0.2, 0.2, 0.08, 0.2, { c: '#3a3a3a' }); b('metal', -0.02, 0.08, -0.02, 0.02, 0.9, 0.02, {});
  b('plain', -0.1, 0.9, -0.2, 0.1, 1.42, 0.0, { c: '#e9c2a0' }); b('plain', -0.1, 0.9, 0.0, 0.1, 1.42, 0.2, { c: '#c8483a' });
  b('plain', 0.1, 1.2, 0.03, 0.12, 1.38, 0.17, { c: '#f2a0a0' }); b('plain', 0.1, 1.0, 0.03, 0.12, 1.18, 0.17, { c: '#7a4a8a' }); b('plain', 0.1, 0.92, 0.04, 0.12, 0.99, 0.16, { c: '#e8c86a' });
  b('plain', -0.04, 1.42, -0.04, 0.04, 1.5, 0.04, { c: '#e9c2a0' }); b('plain', -0.1, 1.5, -0.1, 0.1, 1.74, 0.1, { c: '#e9c2a0' });
  b('plain', 0.1, 1.62, -0.07, 0.11, 1.66, -0.03, { c: '#222' }); b('plain', 0.1, 1.62, 0.03, 0.11, 1.66, 0.07, { c: '#222' });
  b('plain', -0.06, 0.92, -0.28, 0.06, 1.38, -0.21, { c: '#e9c2a0' }); b('plain', -0.06, 0.92, 0.21, 0.06, 1.38, 0.28, { c: '#c8483a' });
}
function skeleton(b) {                    // 骨格標本（正面が局所の +x）
  b('plain', -0.2, 0, -0.2, 0.2, 0.06, 0.2, { c: '#3a3a3a' }); b('metal', -0.1, 0.06, -0.01, -0.08, 1.8, 0.01, {});
  const W = { c: '#f1eedf' };
  b('plain', -0.08, 1.5, -0.08, 0.08, 1.7, 0.08, W); b('plain', -0.02, 0.86, -0.02, 0.02, 1.5, 0.02, W);
  for (let i = 0; i < 4; i++) b('plain', -0.03, 1.16 + i * 0.08, -0.15, 0.06, 1.19 + i * 0.08, 0.15, W);
  b('plain', -0.04, 0.78, -0.13, 0.04, 0.88, 0.13, W);
  for (const s of [-1, 1]) { b('plain', -0.02, 0.9, s * 0.17 - 0.02, 0.02, 1.44, s * 0.17 + 0.02, W); b('plain', -0.02, 0.1, s * 0.08 - 0.025, 0.02, 0.78, s * 0.08 + 0.025, W); }
}
function flasks(b, lx, ly, lz, R, n) { const C = ['#5cc8ff', '#ff8aa0', '#9adf6a', '#ffd24a', '#c8a0f0']; for (let i = 0; i < n; i++) { const p = b.p(lx + (R() - 0.5) * 0.9, lz + (R() - 0.5) * 0.5), q = xfP(p[0], p[1]), y = b.y + ly + (XF ? XF.oy : 0), s = R(), h = R(), c = C[Math.floor(R() * C.length)]; if (h > 0.42) erlen(q[0], y, q[1], 0.95 + s * 0.55, c); else beaker(q[0], y, q[1], 0.030 + s * 0.014, 0.075 + s * 0.035, c); } }
function pingpong(b) {                    // 卓球台（長手が局所の z）
  b('plain', -0.76, 0.72, -1.37, 0.76, 0.76, 1.37, { c: '#1f6b58' }); b('plain', -0.76, 0.762, -0.012, 0.76, 0.768, 0.012, { c: '#f4f4f4' });
  b('plain', -0.84, 0.76, -0.01, 0.84, 0.91, 0.01, { c: '#f4f4f4' });
  for (const [x, z] of [[-0.6, -1.1], [0.6, -1.1], [-0.6, 1.1], [0.6, 1.1]]) b('metal', x - 0.03, 0, z - 0.03, x + 0.03, 0.72, z + 0.03, {});
  b.solid(-0.76, 0, -1.37, 0.76, 0.76, 1.37);
}
function cardbox(b, lx, lz, s, h) { b('plain', lx - s, 0, lz - s * 0.8, lx + s, h, lz + s * 0.8, { c: C_CARD }); b('plain', lx - s, h, lz - 0.02, lx + s, h + 0.005, lz + 0.02, { c: '#8a6a3a' }); }

// ---------- ふつうの教室：黒板・時計・掲示物・机の上の物を、部屋ごとに変える ----------
const BB_ROOM = {};      // 教室ごとの板書（「建物|階|部屋名」→ 絵の名前）。中身は e3_boards.js が入れる
const POSTERS = ['pFes', 'pBrass', 'pBase', 'pBand', 'pArt', 'pKyudo', 'pLit', 'pNews', 'pTest', 'pHealth', 'pLost', 'pRun'];
// 部屋ごとの指定。clearT = 教卓の上を空けておく、keep = 何も置かない机（[前から何列目, 廊下側から何番目]）
const CLS_OPT = { '1号館|3|3-4': { clearT: 1 }, '1号館|2|2-3': { keep: [[2, 2]] }, '1号館|2|2-2': { keep: [[3, 4]] }, '2号館|2|2-B': { keep: [[1, 3]] } };
function decoClass(r, n) {
  const { x0, z0, x1, z1, y } = r, zc = (z0 + z1) / 2, w = x1 - x0, key = skey(r), R = mkRnd(r.id * 977 + 13), b = P3(0, y, 0, 0);
  const o = CLS_OPT[key] || {}, opt = { lunch: key === '1号館|4|1-2', fes: key === '1号館|2|2-4' };
  // 黒板の書きこみと、その上の時計
  pic(BB_ROOM[key] || 'bbClean', x0 + 0.165, y + 1.45, zc, 'x+', 1.2);
  pic('pClock', x0 + 0.115, y + 2.5, zc, 'x+', 0.36);
  // うしろの掲示板（ロッカーの上）
  b('wood', x1 - 0.135, 1.2, zc - 1.75, x1 - 0.1, 2.25, zc + 1.75, { c: '#b9925f' });
  ['pTime', 'pGoal' + (1 + n % 3), POSTERS[Math.floor(R() * POSTERS.length)], POSTERS[Math.floor(R() * POSTERS.length)]].forEach((k, i) => pic(k, x1 - 0.14, y + 1.72, zc - 1.2 + i * 0.8, 'x-', 0.62));
  // 掃除用具入れ・ほうき・ちりとり・ごみ箱・鉢植え・教卓の上
  b('metal', x1 - 0.52, 0, z0 + 0.14, x1 - 0.12, 1.75, z0 + 0.6, { c: '#b8c0c4', ns: 0 }); b('wood', x1 - 0.62, 0, z0 + 0.2, x1 - 0.585, 1.25, z0 + 0.235, { c: '#c9a46c' }); b('plain', x1 - 0.68, 0, z0 + 0.16, x1 - 0.55, 0.16, z0 + 0.28, { c: '#d9b86a' });
  b('plain', x0 + 0.18, 0, z0 + 0.2, x0 + 0.46, 0.4, z0 + 0.48, { c: '#6f8fa8' });
  plant(b, x1 - 0.32, 0.95, zc - 1.6 + R() * 0.4); if (R() < 0.6) plant(b, x1 - 0.32, 0.95, zc + 1.3 + R() * 0.5, 0.8);
  if (!o.clearT) { b('plain', x0 + 1.18, 0.95, zc - 0.3, x0 + 1.4, 0.975, zc - 0.02, { c: '#2a5d3a' }); b('plain', x0 + 1.2, 0.95, zc + 0.18, x0 + 1.32, 0.99, zc + 0.34, { c: '#f4f4f0' }); }
  // てるてる坊主（4 部屋に 1 つくらい。南の窓に下げる）
  if (n % 4 === 1) { const xw = x0 + w * 0.25; b('plain', xw - 0.05, 2.06, z1 - 0.26, xw + 0.05, 2.16, z1 - 0.16, { c: '#fbfbf6' }); b('plain', xw - 0.07, 1.92, z1 - 0.28, xw + 0.07, 2.06, z1 - 0.14, { c: '#fbfbf6' }); b('plain', xw - 0.005, 2.16, z1 - 0.215, xw + 0.005, 2.3, z1 - 0.205, { c: '#888' }); }
  // 机の上の物と、机の横にかけたかばん
  const rows = Math.min(6, Math.floor((w - 3.2) / 0.95)), red = key === '1号館|3|3-5';
  for (let i = 0; i < rows; i++) for (let j = 0; j < 5; j++) {
    const t = R(), t2 = R(), t3 = R(), t4 = R();
    if (classSkip(opt, i, j) || (o.keep || []).some(q => q[0] === i && q[1] === j)) continue;
    // 机のまんなかを原点にした置き方（少し乱れた教室では、机と同じだけずらして回す）
    const [dx, dz] = deskPos(r, i, j), jt = deskJit(r.messy, i, j), d = R3(dx + 0.225 + (jt ? jt.dx : 0), y, dz + 0.32 + (jt ? jt.dz : 0), jt ? jt.a : 0);
    if (t < 0.2 || (red && t < 0.55)) books(d, -0.025, 0.7, -0.02, R, 1 + Math.floor(t2 * 3), red);
    else if (t < 0.36) { d('plain', -0.125, 0.7, -0.16, 0.135, 0.708, 0.18, { c: '#fbfbf4' }); d('plain', -0.165, 0.7, 0.2, -0.15, 0.712, 0.28, { c: '#e0453c' }); }
    else if (t < 0.44) d('plain', -0.105, 0.7, -0.24, -0.025, 0.74, -0.02, { c: ['#ff8aa0', '#5cc8ff', '#2a2a30'][Math.floor(t2 * 3)] });
    if (t3 < 0.3) d('plain', -0.145, 0.26, 0.33, 0.155, 0.56, 0.44, { c: [C_NAVY, '#1c1c1c', '#5a3d2b', '#2a5d3a'][Math.floor(t4 * 4)] });
  }
  // 少し乱れた教室：床に落ちた紙くずや消しゴム、置きっぱなしのかばん
  if (r.messy) {
    for (let i = 0; i < 7; i++) {
      const px = x0 + 2.2 + R() * (w - 3.4), pz = z0 + 0.5 + R() * (z1 - z0 - 1.0), k = R(), d = R3(px, y, pz, R() * 3.1);
      if (k < 0.5) d('plain', -0.035, 0, -0.03, 0.035, 0.06, 0.03, { c: '#f4f1e6' });                 // 丸めた紙
      else if (k < 0.75) d('plain', -0.03, 0, -0.012, 0.03, 0.02, 0.012, { c: '#f7f7f2' });           // 消しゴム
      else d('plain', -0.2, 0, -0.12, 0.2, 0.22, 0.12, { c: [C_NAVY, '#5a3d2b', '#2a5d3a'][Math.floor(R() * 3)] });   // かばん
    }
  }
  return { r, zc };
}
// 廊下の掲示板（教室と教室のあいだの壁。廊下の南の壁に、北を向けて付ける）
function corridorBoard(x, y, zWall, n) {
  const b = P3(0, y, 0, 0);
  b('wood', x - 0.5, 1.12, zWall - 0.03, x + 0.5, 1.98, zWall, { c: '#b9925f' });
  pic(POSTERS[n % POSTERS.length], x - 0.23, y + 1.55, zWall - 0.035, 'z-', 0.62); pic(POSTERS[(n * 5 + 3) % POSTERS.length], x + 0.23, y + 1.55, zWall - 0.035, 'z-', 0.62);
}

// ============================================================
//  ここから配置。buildSite のあと・buildFantasy の前に呼ぶ（座標は世界座標。回して置いた建物だけ place() で包む）
// ============================================================
function buildSeishun() {
  const RM = (bld, fl, name, pass) => { const r = ROOMS.find(q => q.bld === bld && q.fl === fl && q.name === name && (pass || !q.pass)); if (!r) throw new Error('部屋が見つかりません: ' + bld + ' ' + fl + ' ' + name); return r; };
  const IN = r => ({ in: [r.x0, r.z0, r.x1, r.z1], hint: r.bld + ' ' + r.fl + '階' });
  const R0 = mkRnd(4649);
  Object.keys(ART).sort((a, b) => ART[b].h - ART[a].h || ART[b].w - ART[a].w).forEach(artUV);      // 絵は背の高い順に並べる（アトラスのすきまが少なくてすむ）
  setExp(0);

  // ---------- 1号館・2号館のふつうの教室 ----------
  let n = 0; const CL = {};
  for (const r of ROOMS) if ((r.bld === '1号館' || r.bld === '2号館') && /^\d-[\dA-D]$/.test(r.name)) CL[skey(r)] = decoClass(r, n++);
  // 特別教室や講義室の板書と、その上の時計（割りあては e3_boards.js の BB_SPECIAL。黒板の長さに合わせて絵の高さを決める）
  for (const [bld, fl, name, key, len] of BB_SPECIAL) {
    const r = RM(bld, fl, name), zc = (r.z0 + r.z1) / 2; pic(key, r.x0 + 0.165, r.y + 1.45, zc, 'x+', len / 3); pic('pClock', r.x0 + 0.115, r.y + 2.5, zc, 'x+', 0.36);
  }
  // 廊下：掲示板・消火器
  for (let f = 1; f <= 4; f++) {
    const y = FY(f), b = P3(32.5, y, 0.32, 0);
    for (const x of [40, 48, 56, 64, 72]) corridorBoard(x, y, 2.9, f * 7 + x);
    b('plain', -0.09, 0, -0.09, 0.09, 0.5, 0.09, { c: '#d8342c' }); b('plain', -0.03, 0.5, -0.03, 0.03, 0.58, 0.03, { c: '#222' });
  }
  for (const f of [2, 3]) for (const nm of [f + '-B', f + '-A']) { const x = RM('2号館', f, nm).x0; corridorBoard(x, FY(f), -21.1, f * 3 + Math.round(x)); }   // 教室と教室の境
  {
    const y = FY(2), b = P3(66.4, y, 1.5, 0), cor = RM('1号館', 2, '廊下', 1);                                              // 2-2 の前の廊下：雑巾がけレース
    b('plain', -0.2, 0, 0.95, 0.08, 0.3, 1.23, { c: '#8fb0c8' }); b('plain', -0.17, 0.26, 0.98, 0.05, 0.265, 1.2, { c: '#bfe0ee' });        // バケツ（壁ぎわ）
    for (const z of [-0.45, 0.3]) { b('plain', 0, 0, z, 0.34, 0.035, z + 0.22, { c: '#e9e6dc' }); b('plain', 0.02, 0.035, z + 0.02, 0.32, 0.04, z + 0.2, { c: '#cfd6dc' }); }   // 雑巾が 2 枚
    b('plain', -0.07, 0, -0.75, -0.03, 0.004, 0.8, { c: '#f4f4f0' });                                                                  // スタートの線（テープ）
    pic('fxZaza', 67.9, y + 0.7, 1.45, 'x-', 0.3, 1);                                                                                   // 廊下を歩いてくる人に向けて（東西どちらからも読める）
    koma('zokin', '雑巾がけレース', 'ズザーッ', '廊下のまんなかに、雑巾が二枚。掃除の時間の雑巾がけレースは、今日も引き分けだったらしい。', 66.5, y + 1, 1.5, 1.6, IN(cor));
  }
  // 2-5：黒板のすみの相合傘
  { const c = CL['1号館|2|2-5'], r = c.r; koma('aiai', '黒板の相合傘', 'きゅん', '黒板のすみに、消し忘れた相合傘。名前のところだけ、指でこすってある。', r.x0 + 1.6, r.y + 1, c.zc - 0.9, 1.6, IN(r)); }
  // 3-6：卒業までのカウントダウン
  { const c = CL['1号館|3|3-6'], r = c.r; koma('count', '卒業まで、あと', 'カッ カッ', '「卒業まであと 12 日」。数字は毎朝、日直の手でひとつずつ小さくなる。', r.x0 + 1.9, r.y + 1, c.zc, 2.0, IN(r)); }
  // 3-4：教卓の上の寄せ書き
  { const c = CL['1号館|3|3-4'], r = c.r; hpic('pShikishi', r.x0 + 1.35, c.zc, r.y + 0.956, 'x-', 0.3); koma('yose', 'まんなかの白い寄せ書き', 'サラサラ', 'まんなかだけ白い色紙。最後のひとりが書くのを、みんなが待っている。', r.x0 + 2.0, r.y + 1, c.zc, 1.5, IN(r)); }
  // 2-3：机の落書き ／ 中2の 2-B：教科書のすみのパラパラ漫画
  { const c = CL['1号館|2|2-3'], [dx, dz] = deskPos(c.r, 2, 2); hpic('pGanbare', dx + 0.225, dz + 0.32, c.r.y + 0.705, 'x-', 0.26); }
  { const c = CL['2号館|2|2-B'], [dx, dz] = deskPos(c.r, 1, 3); hpic('pPara', dx + 0.22, dz + 0.32, c.r.y + 0.705, 'x-', 0.2); }
  // 2-2：居眠りの席（うしろから二番目の窓ぎわ）
  {
    const c = CL['1号館|2|2-2'], r = c.r, [dx, dz] = deskPos(r, 3, 4), y = r.y, b = P3(dx, y, dz, 0);
    hpic('pWavy', dx + 0.2, dz + 0.3, y + 0.706, 'x-', 0.24);
    b('plain', 0.3, 0.7, 0.5, 0.4, 0.735, 0.6, { c: '#5cc8ff' });                                                                // 筆箱
    b('plain', 0.84, 0.44, 0.1, 0.9, 0.86, 0.54, { c: C_NAVY });                                                                 // いすにかけた上着
    pic('fxZzz', dx + 0.45, y + 1.4, dz + 0.32, 'z-', 0.32, 1);
    koma('nap', '居眠りの席', 'Zzz…', 'うしろから二番目の、窓ぎわの席。日当たりがよすぎるのが、いけない。', dx + 0.3, y + 1, dz - 0.2, 1.4, IN(r));
  }
  // 高1の 1-2：机をくっつけて、お弁当
  {
    const c = CL['1号館|4|1-2'], r = c.r, y = r.y, pz = (r.z1 - r.z0 - 1.2) / 5, cx = r.x0 + 2.6 + 1.5 * 0.95 + 0.225, cz = r.z0 + 0.6 + pz * 2, b = P3(cx, y, cz, 0);
    for (const [sx, sz] of [[-1, -1], [0, -1], [-1, 0], [0, 0]]) {
      const x = sx * 0.45, z = sz * 0.64;
      b('wood', x, 0.66, z, x + 0.45, 0.70, z + 0.64, {}); b('metal', x + 0.02, 0, z + 0.3, x + 0.43, 0.66, z + 0.34, {});
      bento(b, x + 0.22, 0.7, z + 0.32); b('plain', x + (sx ? 0.05 : 0.34), 0.7, z + 0.08, x + (sx ? 0.11 : 0.4), 0.82, z + 0.14, { c: sz ? '#f4f4f0' : '#2fa36b' });
      seat(cx + (sx ? -0.7 : 0.7), cz + z + 0.32, y, sx ? 'x+' : 'x-');
    }
    b.solid(-0.45, 0, -0.64, 0.45, 0.7, 0.64);
    b('wood', -0.13, 0.752, 0.275, 0.27, 0.757, 0.285, { c: '#c9a46c' }); b('wood', -0.13, 0.752, 0.3, 0.27, 0.757, 0.31, { c: '#c9a46c' });   // となりの卵焼きへ伸びる箸
    koma('lunch', 'くっつけた机のお弁当', 'いただきます', 'くっつけた机の上に、お弁当が四つ。卵焼きには、だれかの箸がもう伸びている。', cx, y + 1, cz, 1.6, IN(r));
  }
  // 高1の 1-1：掃除の時間。窓ぎわに、ほうきとバケツ
  { const c = CL['1号館|4|1-1'], r = c.r, b = P3(r.x0 + 1.2, r.y, r.z1 - 0.5, 0); b('wood', -0.02, 0, -0.02, 0.02, 1.3, 0.02, { c: '#c9a46c' }); b('plain', -0.12, 0, -0.05, 0.12, 0.2, 0.05, { c: '#d9b86a' }); b('plain', 0.3, 0, -0.14, 0.58, 0.3, 0.14, { c: '#8fb0c8' }); b('plain', -0.5, 0, -0.1, -0.24, 0.03, 0.12, { c: '#e9e6dc' }); }
  // 2-4：文化祭の準備（うしろの机を片づけて、看板づくり）
  {
    const c = CL['1号館|2|2-4'], r = c.r, y = r.y, b = P3(r.x1 - 2.45, y, c.zc, 0), C = ['#e0453c', '#2f6fd0', '#ffd24a', '#2fa36b', '#7a4ea8'];
    b('plain', 0, 0, -1.3, 0.06, 1.62, 1.3, { c: C_CARD, ns: 0 }); b('wood', -0.06, 0, -1.2, 0, 1.5, -1.14, { c: '#a8875a' }); b('wood', -0.06, 0, 1.14, 0, 1.5, 1.2, { c: '#a8875a' });
    b.pic('pFesSign', 0.065, 0.82, 0, 1.6);                                                                                    // 看板は教室のうしろ（東）を向く
    b('plain', 0.3, 0, -0.9, 1.3, 0.012, 0.5, { c: '#d9d6cc' });                                                               // しいた新聞紙
    C.forEach((cc, i) => { b('plain', 0.4 + i * 0.17, 0.012, -0.7, 0.52 + i * 0.17, 0.14, -0.58, { c: cc }); });               // 絵の具の缶
    b('wood', 0.5, 0.012, 0.1, 0.9, 0.03, 0.13, { c: '#c9a46c' }); b('plain', 0.9, 0.012, 0.09, 0.98, 0.035, 0.14, { c: '#2f6fd0' });   // はけ
    cardbox(b, 0.9, 1.7, 0.3, 0.42); cardbox(b, 1.4, 2.5, 0.26, 0.34); cardbox(b, 0.75, 2.6, 0.22, 0.26);
    for (const xx of [r.x0 + 2.4, r.x0 + 4.2]) for (let i = 0; i < 26; i++) {                                                  // 天井の輪かざり
      const z = r.z0 + 0.5 + i * 0.27, s = (i - 12.5) / 12.5; box('plain', xx - 0.04, y + 2.86 + s * s * 0.28, z, xx + 0.04, y + 2.94 + s * s * 0.28, z + 0.2, { ns: 1, c: C[i % 5] });
    }
    koma('fes', '文化祭の前の日', 'トンテンカン', '作りかけの看板と、絵の具の匂い。本番より、この時間のほうが楽しいのかもしれない。', r.x1 - 1.6, y + 1, c.zc, 1.9, IN(r));
  }
  // 中2の 2-C：教室のすみの背くらべ
  { const c = CL['2号館|2|2-C'], r = c.r; pic('pHeight', r.x0 + 0.112, r.y + 1.3, r.z1 - 0.95, 'x+', 1.5); koma('height', '背くらべ', 'ぐーん', '教室のすみに貼られた、背くらべの紙。いちばん上の線は、つい最近のものだ。', r.x0 + 1.0, r.y + 1, r.z1 - 1.0, 1.5, IN(r)); }

  // ---------- 1号館のそのほかの部屋 ----------
  {
    const r = RM('1号館', 1, '昇降口'), y = r.y, b = P3(0, y, 0, 0);                                                           // 下駄箱の手紙、かさ立て、ぬいだ上ばき
    b('plain', 81.85, 1.0, 15.1, 81.875, 1.14, 15.32, { c: '#fffdf8' }); pic('pLetter', 81.877, y + 1.07, 15.21, 'x+', 0.14);
    b('metal', 86.55, 0, 17.85, 87.75, 0.5, 18.3, { c: '#8a8f92' });
    ['#2f6fd0', '#e0453c', '#222', '#f2f2f2', '#2fa36b'].forEach((cc, i) => b('plain', 86.68 + i * 0.22, 0.08, 17.98 + (i % 2) * 0.16, 86.72 + i * 0.22, 0.98, 18.02 + (i % 2) * 0.16, { c: cc }));
    b('plain', 82.6, 0, 16.2, 82.7, 0.07, 16.44, { c: '#fbfbf6' }); b('plain', 82.76, 0, 16.26, 82.86, 0.07, 16.5, { c: '#fbfbf6' });
    koma('letter', '下駄箱の手紙', 'ドキッ', '下駄箱に、白い封筒が一通。差出人の名前は、どこにも書いていない。', 82.6, y + 1, 15.2, 1.5, IN(r));
  }
  {
    const r = RM('1号館', 3, '書道室'), y = r.y;                                                                               // 書道室：壁いっぱいの字と、机の上の半紙
    ['cSeishun', 'cYujo', 'cDoryoku'].forEach((k, i) => pic(k, 17.6 + i * 1.15, y + 1.72, -0.115, 'z-', 1.1)); ['cKibo', 'cSeishun', 'cChosen', 'cKansha'].forEach((k, i) => pic(k, 23.6 + i * 1.1, y + 1.72, -0.115, 'z-', 1.1));
    for (let i = 0; i < 2; i++) for (let j = 0; j < 2; j++) {
      const b = P3(r.x0 + 2.6 + i * 3.0 + 0.9, y, r.z0 + 8 * (j + 0.5) / 2, 0);
      for (const s of [-0.5, 0.35]) { b('plain', s - 0.12, 0.8, -0.3, s + 0.12, 0.803, 0.04, { c: '#fbfaf3' }); b('plain', s + 0.16, 0.8, -0.26, s + 0.3, 0.83, -0.08, { c: '#1c1c1c' }); b('wood', s + 0.17, 0.83, -0.05, s + 0.19, 0.84, 0.2, { c: '#5a3d2b' }); }
    }
    koma('shodo', '壁いっぱいの「青春」', 'すーっ', '壁に並んだ「青春」の字。うまい字より、はみ出した字のほうが、なぜか目に残る。', 20.5, y + 1, -1.6, 2.4, IN(r));
  }
  { const r = RM('1号館', 1, '礼法室'), zz = (r.z0 + r.z1) / 2 + 2.2, b = P3(r.x0 + 0.5, r.y, zz, 0); pic('pKake', r.x0 + 0.112, r.y + 1.55, zz, 'x+', 1.5); b('plain', -0.12, 0, -0.12, 0.12, 0.2, 0.12, { c: '#3a3a3a' }); b('plain', -0.06, 0.2, -0.06, 0.06, 0.55, 0.06, { c: '#c85a7a' }); }   // 掛け軸と、花
  { const r = RM('1号館', 1, '調理室'), b = P3(r.x0 + 3.3, r.y, r.z0 + 2.75, 0); b('plain', -0.12, 0.8, -0.12, 0.12, 0.812, 0.12, { c: '#f4f4f0' }); b('plain', -0.07, 0.812, -0.04, 0.07, 0.85, 0.04, { c: '#8a6a1c' }); }   // 焦げた卵焼き
  {
    const r = RM('1号館', 1, '被服室'), y = r.y, d = P3(r.x1 - 0.75, y, r.z1 - 1.0, 0);                                        // ミシンと、作りかけの服
    for (let j = 0; j < 2; j++) {
      const b = P3(r.x0 + 2.6 + 0.9, y, r.z0 + 8 * (j + 0.5) / 2, 0);
      for (const s of [-0.5, 0.45]) { b('plain', s - 0.2, 0.8, -0.09, s + 0.2, 0.86, 0.09, { c: '#f1efe8' }); b('plain', s + 0.1, 0.86, -0.07, s + 0.2, 1.08, 0.07, { c: '#f1efe8' }); b('plain', s - 0.2, 1.02, -0.06, s + 0.2, 1.1, 0.06, { c: '#f1efe8' }); b('plain', s - 0.19, 0.92, -0.02, s - 0.15, 1.02, 0.02, { c: '#9aa0a6' }); }
      b('plain', -0.1, 0.8, 0.2, 0.25, 0.815, 0.45, { c: j ? '#5cc8ff' : '#ff8aa0' });
    }
    d('metal', -0.02, 0, -0.02, 0.02, 0.95, 0.02, {}); d('metal', -0.18, 0, -0.18, 0.18, 0.03, 0.18, {}); d('plain', -0.17, 0.95, -0.11, 0.17, 1.45, 0.11, { c: '#e9dcc8' }); d('plain', -0.06, 1.45, -0.06, 0.06, 1.52, 0.06, { c: '#e9dcc8' });
  }
  {
    const r = RM('1号館', 2, '生徒会室'), b = P3(0, r.y, 0, 0), zc = (r.z0 + r.z1) / 2;                                        // ホワイトボード（すみに「おつかれ！」）と、意見箱
    b('plain', r.x0 + 0.11, 0.9, zc - 1.5, r.x0 + 0.14, 2.1, zc + 1.5, { c: '#f7f7f2' }); pic('pOtsukare', r.x0 + 0.145, r.y + 1.5, zc, 'x+', 1.2);
    b('wood', r.x1 - 0.5, 0, r.z0 + 0.3, r.x1 - 0.15, 0.9, r.z0 + 0.65, { c: C_WOOD }); b('plain', r.x1 - 0.47, 0.9, r.z0 + 0.33, r.x1 - 0.18, 1.1, r.z0 + 0.62, { c: '#fff7d6' });
  }
  {
    const r = RM('1号館', 2, '技術室'), b = P3(r.x0 + 3.5, r.y, r.z0 + 2, 0);                                                  // 切った板（長さがそろっていない）と、のこぎり
    b('wood', -0.7, 0.8, -0.2, 0.2, 0.83, -0.02, { c: '#d9b98a' }); b('wood', -0.7, 0.8, 0.05, -0.05, 0.83, 0.23, { c: '#d9b98a' }); b('wood', 0.02, 0.8, 0.07, 0.3, 0.83, 0.2, { c: '#c9a46c' });
    b('metal', 0.4, 0.8, -0.3, 0.75, 0.81, -0.22, {}); b('wood', 0.75, 0.8, -0.31, 0.88, 0.83, -0.21, { c: '#8a5a2a' });
  }
  { const r = RM('1号館', 2, '外国語教室'); pic('pMap', r.x1 - 0.112, r.y + 1.7, r.z0 + 6.5, 'x-', 1.0); }

  // ---------- 本館 ----------
  {
    const r = RM('本館', 1, '玄関'), y = r.y, b = P3(r.x1 - 102, y, r.z0 - 8, 0), W = { c: '#6e4a2a' };                         // トロフィーの棚と、来客用のスリッパ（下の数値は、もとの位置（部屋 x 96..102、z 8..16）のまま。P3 で、いまの部屋の東の壁と北の端に合わせる）
    b('wood', 101.78, 0, 10.2, 101.88, 1.9, 13.0, W); b('wood', 101.34, 0, 10.2, 101.78, 0.46, 13.0, W);
    for (const yy of [0.96, 1.46, 1.86]) b('wood', 101.34, yy, 10.2, 101.78, yy + 0.04, 13.0, W);
    for (const z of [10.2, 12.96]) b('wood', 101.34, 0.46, z, 101.78, 1.86, z + 0.04, W);
    b.solid(101.34, 0, 10.2, 101.88, 1.9, 13.0);
    for (let k = 0; k < 3; k++) for (let i = 0; i < 4; i++) {
      const z = 10.5 + i * 0.62 + (k % 2) * 0.2, y0 = [0.46, 1.0, 1.5][k], hh = 0.1 + R0() * 0.14;
      b('plain', 101.44, y0, z - 0.03, 101.64, y0 + 0.04, z + 0.17, { c: '#2a2a2a' }); b('plain', 101.5, y0 + 0.04, z + 0.03, 101.58, y0 + 0.04 + hh, z + 0.11, { c: '#e2c14a' }); b('plain', 101.47, y0 + 0.04 + hh, z, 101.61, y0 + 0.1 + hh, z + 0.14, { c: '#e2c14a' });
    }
    const w = P3(r.x0 - 96, y, r.z0 - 8, 0);                                                                                 // 西の壁ぎわ
    w('wood', 96.12, 0, 13.8, 96.45, 0.7, 15.4, { c: C_WOOD });
    for (let i = 0; i < 6; i++) w('plain', 96.16, 0.7, 13.9 + i * 0.24, 96.42, 0.76, 14.06 + i * 0.24, { c: i % 2 ? '#2fa36b' : '#3a6fb0' });
  }
  {
    const r = RM('本館', 1, '校長室'), y = r.y, b = P3((r.x0 + r.x1) / 2 + 0.6, y, r.z1 - 1.6, 0);                             // 歴代の写真・校訓の額・机の上の盆栽
    for (let i = 0; i < 5; i++) pic('pPrin' + i, r.x0 + 0.112, y + 2.3, r.z0 + 1.6 + i * 0.75, 'x+', 0.52);
    pic('pKokun', r.x0 + 0.112, y + 1.55, r.z0 + 3.1, 'x+', 0.5);
    b('plain', -0.12, 0.76, -0.1, 0.12, 0.84, 0.1, { c: '#3b5a6a' }); b('wood', -0.02, 0.84, -0.02, 0.02, 0.98, 0.02, { c: '#5a3d2b' }); b('plain', -0.16, 0.96, -0.12, 0.1, 1.08, 0.12, { c: '#4f8a4a' }); b('plain', -0.02, 1.06, -0.08, 0.14, 1.14, 0.06, { c: '#5f9a55' });
  }
  { const r = RM('本館', 1, '応接室'); pic('pSunset', r.x0 + 0.112, r.y + 1.7, r.z0 + 3.2, 'x+', 0.7); }
  {
    const r = RM('本館', 2, '放送室'), y = r.y, b = P3(0, y, 0, 0), xc = (r.x0 + r.x1) / 2;                                    // ミキサー・マイク・ON AIR・リクエスト箱
    b('plain', xc - 0.6, 0.72, r.z0 + 1.66, xc + 0.6, 0.84, r.z0 + 2.2, { c: '#2a2f36' });
    for (let i = 0; i < 8; i++) b('plain', xc - 0.5 + i * 0.14, 0.84, r.z0 + 1.8 + (i % 3) * 0.1, xc - 0.46 + i * 0.14, 0.87, r.z0 + 1.84 + (i % 3) * 0.1, { c: ['#e0453c', '#ffd24a', '#5cc8ff'][i % 3] });
    b('metal', xc + 0.4, 0.84, r.z0 + 1.7, xc + 0.42, 1.14, r.z0 + 1.72, {}); b('plain', xc + 0.37, 1.12, r.z0 + 1.67, xc + 0.45, 1.2, r.z0 + 1.75, { c: '#3a3a3a' });
    b('lamp', r.x0 + 1.0, 2.3, r.z0 - 0.16, r.x0 + 1.7, 2.56, r.z0 - 0.1, { c: '#ff5a4a' }); pic('pOnAir', r.x0 + 1.35, y + 2.43, r.z0 - 0.165, 'z-', 0.24);   // 廊下がわ、扉の上
    b('wood', r.x1 - 0.75, 0, r.z0 + 0.3, r.x1 - 0.3, 0.85, r.z0 + 0.75, { c: C_WOOD, ns: 0 }); b('plain', r.x1 - 0.72, 0.85, r.z0 + 0.33, r.x1 - 0.33, 1.1, r.z0 + 0.72, { c: '#c8483a' }); b('plain', r.x1 - 0.62, 1.1, r.z0 + 0.5, r.x1 - 0.43, 1.105, r.z0 + 0.54, { c: '#1c1c1c' });
    pic('pRequest', r.x1 - 0.525, y + 0.97, r.z0 + 0.725, 'z+', 0.18);
    koma('radio', 'お昼の放送のリクエスト', 'ピンポンパンポーン', 'リクエスト箱の中には、同じ字で、同じ曲名が、三枚入っている。', r.x1 - 0.9, y + 1, r.z0 + 1.5, 1.6, IN(r));
  }
  {
    const r = RM('本館', 2, '職員室'), y = r.y, b = P3(r.x1 - 0.55, y, r.z0 + 2.2, 0);                                         // プリントの山と、没収箱
    cardbox(b, 0, 0, 0.3, 0.36); b.pic('pBosshu', 0, 0.2, -0.245, 0.2, 3);
    b('plain', -0.2, 0.36, -0.12, -0.02, 0.46, 0.14, { c: '#e0453c' }); b('plain', 0.0, 0.36, -0.14, 0.16, 0.44, 0.08, { c: '#2f6fd0' }); b('plain', 0.1, 0.36, 0.1, 0.18, 0.44, 0.18, { c: '#ffd24a' });
    for (let i = 0; i < 8; i++) { const x = r.x0 + 1.4 + (i % 2) * 3.2 + (R0() < 0.5 ? 0.08 : 1.1), zz = r.z0 + 1.2 + Math.floor(i / 2) * 1.3 + 0.1 + R0() * 0.6, hh = 0.03 + R0() * 0.1; box('plain', x, y + 0.72, zz, x + 0.22, y + 0.72 + hh, zz + 0.3, { ns: 1, c: '#fbfbf4' }); }
    koma('box', '職員室の没収箱', 'ごそごそ', '没収箱の中身は、漫画と、ヨーヨーと、紙ひこうき。——放課後には、ちゃんと返してもらえる。', r.x1 - 1.1, y + 1, r.z0 + 1.6, 1.6, IN(r));
  }
  { const r = RM('本館', 2, '印刷室'), b = P3(r.x1 - 0.55, r.y, r.z0 + 2.6, 0); b('plain', -0.4, 0, -0.35, 0.4, 1.0, 0.35, { c: '#d9dcd6', ns: 0 }); b('plain', -0.3, 1.0, -0.25, 0.3, 1.06, 0.25, { c: '#fbfbf4' }); for (let i = 0; i < 3; i++) b('plain', -0.3, 0, 0.5 + i * 0.42, 0.3, 0.14 + i * 0.1, 0.86 + i * 0.42, { c: '#fbfbf4' }); }   // 印刷機と、紙の束
  {
    const r = RM('本館', 2, '保健室'), y = r.y, b = P3(0, y, 0, 0);                                                           // まくら・ふとん・差し入れの飲みもの・視力検査表・体重計
    [r.x1 - 1.3, r.x1 - 2.9].forEach((bx, i) => { b('plain', bx + 0.1, 0.5, r.z1 - 0.9, bx + 0.85, 0.6, r.z1 - 0.5, { c: '#fbfbf6' }); b('plain', bx + 0.02, 0.5, r.z1 - 2.35, bx + 0.93, 0.56, r.z1 - 1.0, { c: i ? '#cfe3ea' : '#f2d9d9' }); });
    b('wood', r.x1 - 1.1, 0, r.z1 - 2.9, r.x1 - 0.7, 0.5, r.z1 - 2.5, { c: '#d6d6d0' }); b('plain', r.x1 - 0.95, 0.5, r.z1 - 2.75, r.x1 - 0.87, 0.7, r.z1 - 2.67, { c: '#5cc8ff' }); b('plain', r.x1 - 0.93, 0.7, r.z1 - 2.73, r.x1 - 0.89, 0.73, r.z1 - 2.69, { c: '#f4f4f0' });
    pic('pSticky', r.x1 - 0.91, y + 0.6, r.z1 - 2.755, 'z-', 0.09);
    pic('pEye', r.x0 + 0.112, y + 1.5, r.z0 + 3.4, 'x+', 0.95);
    b('plain', r.x0 + 2.4, 0, r.z1 - 1.2, r.x0 + 2.8, 0.06, r.z1 - 0.8, { c: '#e8e8e2' }); b('metal', r.x0 + 2.58, 0.06, r.z1 - 0.84, r.x0 + 2.62, 1.1, r.z1 - 0.8, {});
    koma('bed', '保健室の差し入れ', 'そっ…', 'ベッドのわきに、だれかが置いていったスポーツドリンク。「早くよくなれ」の付箋つき。', r.x1 - 1.1, y + 1, r.z1 - 3.4, 1.5, IN(r));
  }
  { const r = RM('本館', 3, '地歴・公民科講義室'), b = P3(r.x0 + 2.9, r.y, r.z0 + 1.4, 0); pic('pMap', r.x1 - 0.112, r.y + 1.7, (r.z0 + r.z1) / 2, 'x-', 1.1); b('metal', -0.02, 0.72, -0.02, 0.02, 0.82, 0.02, {}); b('plain', -0.1, 0.82, -0.1, 0.1, 1.02, 0.1, { c: '#3f8fc8' }); b('plain', -0.04, 0.9, -0.105, 0.08, 0.98, 0.105, { c: '#8ac06a' }); }   // 壁の地図と、地球儀
  {
    const r = RM('本館', 4, '図書室'), y = r.y, zc = (r.z0 + r.z1) / 2, b = P3(r.x0 + 6.0, y, zc + 1.45, 0), g2 = P3(r.x1 - 1.9, y, r.z0 + 1.35, 0), l = P3(r.x0 + 3.6, y, r.z0 + 3.2, 0);   // 開いたままの本（四つ葉のクローバー。西から 2 つめの閲覧机）、地球儀（貸出カウンター）、はしご（2 つめの本棚）
    b('plain', -0.2, 0.72, -0.14, 0.0, 0.74, 0.14, { c: '#fbfbf4' }); b('plain', 0.0, 0.72, -0.14, 0.2, 0.745, 0.14, { c: '#fbfbf4' }); b('plain', -0.21, 0.715, -0.15, 0.21, 0.72, 0.15, { c: '#7a4a2a' });
    for (const [x, z] of [[0.08, -0.02], [0.12, -0.02], [0.08, 0.02], [0.12, 0.02]]) b('plain', x - 0.018, 0.745, z - 0.018, x + 0.018, 0.75, z + 0.018, { c: '#3f9e3a' });
    g2('metal', -0.02, 1.0, -0.02, 0.02, 1.1, 0.02, {}); g2('plain', -0.11, 1.1, -0.11, 0.11, 1.32, 0.11, { c: '#3f8fc8' }); g2('plain', -0.05, 1.18, -0.115, 0.09, 1.27, 0.115, { c: '#8ac06a' });
    l('wood', -0.03, 0, -0.25, 0.0, 1.9, -0.21, { c: '#c9a46c' }); l('wood', -0.03, 0, 0.21, 0.0, 1.9, 0.25, { c: '#c9a46c' }); for (let i = 0; i < 6; i++) l('wood', -0.03, 0.25 + i * 0.3, -0.21, 0.0, 0.29 + i * 0.3, 0.21, { c: '#c9a46c' });
    koma('clover', 'しおりのクローバー', 'ぱらり', '開いたままの本に、四つ葉のクローバーがはさんである。次に借りる人への、おすそわけらしい。', r.x0 + 6.0, y + 1, zc + 0.5, 1.4, IN(r));
  }

  // ---------- 2号館（理科棟） ----------
  {
    const r = RM('2号館', 3, '理科準備室'), y = r.y;                                                                           // 人体模型（扉のほう＝廊下を向いている）と骨格標本
    anatomy(P3(r.x0 + 1.3, y, r.z0 + 4.6, 3)); skeleton(P3(r.x1 - 0.5, y, r.z0 + 5.2, 2));
    koma('model', '人体模型と目が合う', 'じーっ', '人体模型と目が合った。——気のせいか、さっきより少し、こっちを向いている。', r.x0 + 1.3, y + 1, r.z0 + 2.6, 1.7, IN(r));
  }
  { const r = RM('2号館', 2, '生物準備室'), b = P3((r.x0 + r.x1) / 2, r.y, r.z0 + 1.95, 0); for (let i = 0; i < 5; i++) specJar(b, -0.53 + i * 0.27, 0.72, (i % 2) * 0.05 - 0.02, 1 + (i % 3) * 0.12, ['#c8a86a', '#8ac06a', '#c88a8a', '#a8a0c8', '#e8d8a0'][i]); }   // 標本びん
  { const r = RM('2号館', 1, '化学準備室'), b = P3((r.x0 + r.x1) / 2, r.y, r.z0 + 1.95, 0); for (let i = 0; i < 9; i++) drugJar(b, -0.58 + i * 0.145, 0.72, (i % 3) * 0.05 - 0.05, 1 + (i % 4) * 0.13, ['#7a4a22', '#6e4220', '#8a5a2c', '#4e6a58'][i % 4]); }   // 茶色い薬品びん（手書きのラベル）
  { const r = RM('2号館', 4, '物理・地学準備室'), b = P3((r.x0 + r.x1) / 2, r.y, r.z0 + 1.95, 0); for (let i = 0; i < 6; i++) b('plain', -0.6 + i * 0.22, 0.72, -0.08, -0.46 + i * 0.22, 0.8 + (i % 3) * 0.03, 0.06, { c: ['#8a8f92', '#b8a07a', '#5a5a66', '#c9b8a0', '#7a6a5a', '#a0a8b0'][i] }); }   // 岩石の標本
  for (const [bld, fl, name, kind] of [['2号館', 1, '化学実験室', 'flask'], ['2号館', 2, '生物実験室', 'scope'], ['2号館', 3, '中学理科室', 'lamp'], ['2号館', 4, '物理地学実験室', 'pend'], ['3号館', 2, '理科室', 'flask']]) {
    const r = RM(bld, fl, name), d = r.z1 - r.z0, nx = Math.max(1, Math.floor((r.x1 - r.x0 - 3.2) / 3.0)), nz = d > 6 ? 2 : 1, R = mkRnd(r.id * 31 + 5);
    pic('pElem', r.x1 - 0.112, r.y + 1.9, r.z1 - 2.0, 'x-', 0.8);
    for (let i = 0; i < nx; i++) for (let j = 0; j < nz; j++) {
      const b = P3(r.x0 + 2.6 + i * 3.0 + 0.9, r.y, r.z0 + d * (j + 0.5) / nz, 0);                                             // 実験台のまんなか
      if (kind === 'flask') flasks(b, 0, 0.8, 0, R, 4);
      else if (kind === 'scope') { b('plain', -0.3, 0.8, -0.08, -0.14, 0.83, 0.08, { c: '#2a2a30' }); b('plain', -0.26, 0.83, -0.03, -0.2, 1.08, 0.03, { c: '#d9dcd6' }); b('plain', -0.3, 1.04, -0.03, -0.12, 1.1, 0.03, { c: '#2a2a30' }); }
      else if (kind === 'lamp') { b('plain', -0.07, 0.8, -0.07, 0.07, 0.88, 0.07, { c: '#bfe0ee' }); b('plain', -0.02, 0.88, -0.02, 0.02, 0.92, 0.02, { c: '#888' }); b('lamp', -0.022, 0.92, -0.022, 0.022, 0.99, 0.022, { c: '#7ab8ff' }); }
      else if (i === 0) { b('metal', -0.02, 0.8, -0.3, 0.02, 1.5, -0.26, {}); b('metal', -0.02, 1.46, -0.3, 0.02, 1.5, 0.12, {}); b('plain', -0.004, 1.02, 0.07, 0.004, 1.46, 0.078, { c: '#888' }); b('plain', -0.045, 0.93, 0.03, 0.045, 1.02, 0.12, { c: '#c9a23a' }); }
    }
  }
  {
    const r = RM('2号館', 4, '視聴覚室'), b = P3(0, r.y, 0, 0), zc = (r.z0 + r.z1) / 2, tx0 = r.x0 + 2.6 + 3 * 1.5;              // スクリーンと、うしろの机の映写機
    b('plain', r.x0 + 0.2, 0.9, zc - 1.7, r.x0 + 0.22, 2.7, zc + 1.7, { c: '#fbfbf6' }); b('plain', r.x0 + 0.16, 2.7, zc - 1.8, r.x0 + 0.26, 2.78, zc + 1.8, { c: '#3a3a3a' });
    b('plain', tx0 + 0.08, 0.72, zc - 0.95, tx0 + 0.52, 0.86, zc - 0.55, { c: '#e9edf0' }); b('lamp', tx0 + 0.06, 0.76, zc - 0.82, tx0 + 0.08, 0.83, zc - 0.68, { c: '#dff2ff' });
  }

  // ---------- 3号館 ----------
  {
    const r = RM('3号館', 3, '音楽室'), y = r.y, m = P3(r.x1 - 2.8, y, r.z1 - 3.3, 0);                                          // 作曲家ふうの肖像と、放課後のバンド
    for (let i = 0; i < 6; i++) pic('pComp' + i, r.x0 + 4.6 + i * 1.0, y + 2.75, r.z0 + 0.115, 'z+', 0.5);
    drums(P3(r.x1 - 2.0, y, r.z1 - 1.6, 3)); amp(P3(r.x1 - 0.45, y, r.z1 - 3.6, 2)); amp(P3(r.x1 - 3.7, y, r.z1 - 0.45, 3));
    guitar(P3(r.x1 - 3.7, y, r.z1 - 0.95, 0), '#d8453a'); guitar(P3(r.x1 - 0.42, y, r.z1 - 2.7, 1), '#3a78c8');
    m('metal', -0.015, 0, -0.015, 0.015, 1.45, 0.015, {}); m('plain', -0.03, 1.45, -0.09, 0.03, 1.55, 0.03, { c: '#222' }); m('metal', -0.16, 0, -0.16, 0.16, 0.03, 0.16, {});   // マイクスタンド
    pic('fxOnpu', r.x1 - 2.0, y + 2.0, r.z1 - 2.5, 'z-', 0.34, 1);
    koma('band', '放課後のバンド', 'ジャーン', 'アンプのつまみは、先生に怒られるぎりぎりの位置。まだ三曲しか弾けないけれど。', r.x1 - 2.2, y + 1, r.z1 - 3.6, 2.0, IN(r));
  }
  {
    const r = RM('3号館', 3, '美術室'), y = r.y, s = P3(r.x0 + 1.3, y, r.z1 - 2.0, 0), f = P3(r.x0 + 2.6 + 3.0 + 0.9, y, r.z0 + 9 * 0.75, 0);   // 描きかけの横顔・石膏像・机の上のくだもの
    easel(P3(r.x0 + 1.3, y, r.z1 - 1.1, 3), 'pSketch', 0.84); bust(P3(r.x0 + 0.45, y, r.z0 + 1.7, 0));
    s('wood', -0.17, 0, -0.17, 0.17, 0.46, 0.17, { c: '#a8875a' }); s('plain', 0.25, 0, -0.1, 0.5, 0.02, 0.12, { c: '#e9dcc8' });
    f('plain', -0.3, 0.8, -0.25, 0.3, 0.806, 0.25, { c: '#f1e8d8' }); for (const [x, z, c] of [[-0.1, 0.0, '#e0453c'], [0.08, -0.08, '#ffd24a'], [0.05, 0.12, '#8ac06a']]) ball(f, x, 0.806, z, 0.06, c);
    koma('sketch', '描きかけの横顔', 'シャッ シャッ', '描きかけの横顔。モデルがだれなのかは、描いた本人しか知らない。', r.x0 + 1.4, y + 1, r.z1 - 2.4, 1.7, IN(r));
  }
  { const r = RM('3号館', 2, '家庭科室'), b = P3(0, r.y, 0, 0); for (let i = 0; i < 4; i++) b('plain', r.x1 - 0.2, 1.3, r.z0 + 3.4 + i * 0.5, r.x1 - 0.14, 1.9, r.z0 + 3.8 + i * 0.5, { c: ['#ff8aa0', '#5cc8ff', '#ffd24a', '#9adf6a'][i] }); }   // 壁にかけたエプロン
  {
    setExp(60);
    const r = RM('3号館', 1, 'ピロティ'), y = r.y;                                                                             // ピロティ：自販機とベンチ（西の階段室の東の壁ぎわ）
    place(S3.dx, S3.dz + 1.5, 0, () => {                                                                                    // 下の数値は、建物を動かす前の位置のまま。建物と同じだけ動かして置く
      const b = P3(98.6, y, 23.15, 0);
      vend(P3(96.47, y, 22.6, 0)); vend(P3(96.47, y, 23.7, 0));
      b('wood', -0.22, 0.38, -0.9, 0.22, 0.44, 0.9, { c: '#3d6f9c', ns: 0 }); b('metal', -0.2, 0, -0.8, 0.2, 0.38, -0.72, {}); b('metal', -0.2, 0, 0.72, 0.2, 0.38, 0.8, {});
      b('plain', -0.04, 0.44, 0.3, 0.04, 0.56, 0.38, { c: '#e0453c' });
      koma('vend', '自販機とベンチ', 'ガコン', '自販機の前のベンチ。当たりつきのルーレットは、今日も一つ手前で止まる。', 97.7, y + 1, 23.15, 1.6, IN(r));
    });
    setExp(0);
  }

  // ---------- 第1体育館・部室 ----------
  {
    const r = RM('第1体育館', 2, 'アリーナ'), y = r.y, b = P3(0, y, 0, 0), X0 = GYM.x0, ZC = (GYM.z0 + GYM.za) / 2, hx = GYM_COURTS[0], hz = ZC - 12.8, c = P3(GYM.x1 - 8.5, y, GYM.z0 + 3.6, 0);   // 得点板・ゴール下のボール・横断幕・ボールかご。(hx, hz) = 西のコートの、北のゴール
    b('plain', X0 + 0.11, 2.5, ZC - 1.8, X0 + 0.17, 4.3, ZC + 1.8, { c: '#3a3a3a' }); pic('pScore', X0 + 0.18, y + 3.4, ZC, 'x+', 1.7);
    ball(b, hx + 0.5, 0, hz + 0.7, 0.12, '#e8672a');
    pic('bnKokoro', X0 + 14, y + 5.6, GYM.za - 0.11, 'z-', 1.0); pic('bnZenryoku', X0 + 32, y + 5.6, GYM.za - 0.11, 'z-', 1.0);
    c('metal', -0.5, 0.1, -0.35, 0.5, 0.14, 0.35, {}); for (const [x, z] of [[-0.5, -0.35], [0.47, -0.35], [-0.5, 0.32], [0.47, 0.32]]) c('metal', x, 0, z, x + 0.03, 0.8, z + 0.03, {});
    for (let i = 0; i < 6; i++) ball(c, -0.32 + (i % 3) * 0.32, 0.14 + Math.floor(i / 3) * 0.26, -0.12 + (i % 2) * 0.22, 0.12, i % 2 ? '#e8672a' : '#f4f1e6');
    koma('buzzer', '残り 0 秒のゴール下', 'ビーッ！', '得点板は 78 対 79。ゴールの下に、ボールがひとつ転がっている。', hx + 0.3, y + 1, hz + 1.6, 2.2, IN(r));
  }
  {
    const r = RM('第1体育館', 2, '器具庫', 1), y = r.y, b = P3(r.x0 - 110, y, r.z0 - 62, 0);                                    // 器具庫：跳び箱・マット・ボールかご・ライン引き（下の数値は、部屋が x 110..121、z 62..78 だったときのまま。P3 で、いまの部屋の北西の角に合わせる）
    for (let i = 0; i < 4; i++) b('wood', 111.0 + i * 0.05, i * 0.22, 66.0 + i * 0.05, 112.2 - i * 0.05, (i + 1) * 0.22, 67.6 - i * 0.05, { c: i % 2 ? '#c9a46c' : '#d9b86a' });
    b('plain', 111.2, 0.88, 66.2, 112.0, 0.98, 67.4, { c: '#f4f1e6' }); b.solid(111.0, 0, 66.0, 112.2, 0.98, 67.6);
    for (let i = 0; i < 4; i++) b('plain', 110.6, i * 0.12, 69.5, 112.5, (i + 1) * 0.12 - 0.01, 71.3, { c: i % 2 ? '#2f6fd0' : '#3d7fd8' });
    b.solid(110.6, 0, 69.5, 112.5, 0.47, 71.3);
    b('metal', 118.6, 0, 65.6, 119.8, 0.9, 66.6, { c: '#9aa0a6', ns: 0 }); for (let i = 0; i < 8; i++) ball(b, 118.8 + (i % 4) * 0.27, 0.9 + Math.floor(i / 4) * 0.2, 65.9 + (i % 2) * 0.3, 0.11, ['#e8672a', '#f4f1e6', '#ffd24a'][i % 3]);
    b('plain', 119.6, 0, 70.0, 120.1, 0.5, 70.8, { c: '#e9edf0' }); b('metal', 119.82, 0.5, 70.8, 119.88, 1.0, 71.2, {});
    koma('vault', '器具庫の跳び箱', 'ガチャン', '跳び箱とマットの匂い。ここに閉じこめられる話は、漫画のなかだけにしてほしい。', r.x0 + 4.5, y + 1, r.z0 + 5.5, 2.4, IN(r));
  }
  {
    const y = RM('第1体育館', 1, '多目的ホール').y, b = P3(0, y, GYM.z0 - 34, 0), k = RM('第1体育館', 1, '剣道場'), kx = (k.x0 + k.x1) / 2, t = P3(kx - 3.2, y, k.z1 - 1.1, 0);   // 多目的ホール：竹刀と防具（北の壁ぎわ。階段と階段の間）／ 剣道場：卓球台
    b('wood', 115.6, 0, 34.2, 117.7, 1.0, 34.3, { c: C_WOOD }); for (let i = 0; i < 7; i++) b('wood', 115.75 + i * 0.3, 0.05, 34.3, 115.79 + i * 0.3, 1.25, 34.34, { c: '#d9c08a' });
    b('wood', 117.9, 0, 34.2, 120.5, 0.5, 34.8, { c: C_WOOD, ns: 0 }); for (let i = 0; i < 4; i++) { b('plain', 118.05 + i * 0.62, 0.5, 34.3, 118.45 + i * 0.62, 0.86, 34.7, { c: '#1f2a3a' }); b('metal', 118.09 + i * 0.62, 0.58, 34.7, 118.41 + i * 0.62, 0.8, 34.715, { c: '#9aa0a6' }); }
    for (let i = 0; i < 2; i++) pingpong(P3(kx - 2.2 + i * 4.4, y, k.z0 + 12.8, 0));      // 前の半分は、竹刀のために空けておく（e7_dress.js）
    t('plain', -0.3, 0, -0.3, 0.3, 0.5, 0.3, { c: '#3d6f9c' }); for (let i = 0; i < 9; i++) ball(t, -0.2 + (i % 3) * 0.2, 0.5, -0.2 + Math.floor(i / 3) * 0.2, 0.03, '#ff9a3a');
  }
  {
    const r = RM('部室棟', 1, '部室'), y = r.y, z2 = r.z0 + (r.z1 - r.z0) / 4, b = P3(0, y, z2 - 47, 0);                         // 部室（北から 2 つ目の部屋）。下の数値は、その部屋が z 47 から始まっていたときのまま
    pic('pZenkoku', 92.6, y + 1.75, z2 + 0.115, 'z+', 0.75);
    for (let i = 0; i < 4; i++) b('wood', 90.5 + i * 0.12, 0, 51.82, 90.56 + i * 0.12, 0.95, 51.88, { c: '#c9a46c' });
    ball(b, 91.2, 0, 48.0, 0.11, '#f4f1e6'); ball(b, 91.6, 0, 47.6, 0.11, '#f4f1e6'); b('plain', 92.4, 0, 51.2, 93.0, 0.5, 51.8, { c: '#d9d6cc' }); b('plain', 92.44, 0.5, 51.24, 92.96, 0.6, 51.76, { c: '#f2f2f2' });
    b('plain', 93.6, 1.2, 47.11, 94.3, 1.24, 47.13, { c: '#888' }); b('plain', 93.7, 0.75, 47.12, 94.1, 1.22, 47.15, { c: '#8fc8e8' });   // ほしてあるタオル
    koma('club', '部室の貼り紙', 'ドン！', '壁の貼り紙「めざせ全国」。字は曲がっているが、画びょうは四すみにしっかり刺さっている。', 92.6, y + 1, z2 + 1.6, 1.5, { in: [r.x0, z2, r.x1, z2 + (r.z1 - r.z0) / 4], hint: '部室棟 1階' });
  }

  // ---------- 芸術棟・弓道場・交龍館・吹奏楽部の部室 ----------
  { const r = RM('芸術棟', 1, '美術室'), b = P3(r.x0 + 2.9, r.y, r.z1 - 1.3, 0); easel(P3(r.x0 + 2.0, r.y, r.z1 - 1.3, 3), 'pSunset', 0.56); bust(P3(r.x1 - 0.7, r.y, r.z1 - 0.9, 2)); b('plain', -0.14, 0, -0.14, 0.14, 0.26, 0.14, { c: '#c9ced3' }); b('plain', -0.12, 0.22, -0.12, 0.12, 0.23, 0.12, { c: '#f08a5c' }); }   // 夕焼けの絵と、同じ色になった筆洗いの水
  { const r = RM('芸術棟', 2, '音楽室'); for (let i = 0; i < 4; i++) pic('pComp' + (5 - i), r.x1 - 0.112, r.y + 2.6, r.z0 + 3.0 + i * 1.1, 'x-', 0.5); }
  place(KY.dx, KY.dz, 0, () => { const y = FY(1) + LOW, b = P3(0, y, 0, 0); b.solid(139.2, 0, 63.0, 139.9, 1.5, 63.6); const q = xfP(139.55, 63.3), Y = y + (XF ? XF.oy : 0), mk = (z0, z1, r, c) => tube('plain', [[q[0], Y + 1.24, q[1] + z0], [q[0], Y + 1.24, q[1] + z0 + 0.004], [q[0], Y + 1.24, q[1] + z1 - 0.004], [q[0], Y + 1.24, q[1] + z1]], [0.002, r, r, 0.002], 16, { c });
    for (const sx of [-0.24, 0.24]) for (const sz of [-0.2, 0.2]) b('wood', 139.55 + sx - 0.025, 0, 63.3 + sz - 0.025, 139.55 + sx + 0.025, 1.12, 63.3 + sz + 0.025, { c: '#8a5c34' }); b('wood', 139.27, 0.98, 63.06, 139.83, 1.03, 63.54, { c: '#a87444' }); for (const sz of [-0.2, 0.2]) b('wood', 139.3, 0.28, 63.3 + sz - 0.018, 139.8, 0.32, 63.3 + sz + 0.018, { c: '#8a5c34' });
    mk(-0.36, 0.36, 0.205, '#d9c284'); for (const z of [-0.26, -0.09, 0.09, 0.26]) mk(z - 0.014, z + 0.014, 0.213, '#9a7a42'); });   // 弓道場：巻藁と、その台（数値は、建物の中の座標。弓立ては e7_dress.js）
  {
    const r = RM('交龍館', 2, '学習室A'), y = r.y, xc = r.x0 + 2.5, zc = r.z0 + 1.1, b = P3(xc, y, zc, 0), R = mkRnd(77);   // 片目のだるまと参考書
    b('plain', -0.1, 0.72, -0.1, 0.1, 0.94, 0.1, { c: '#c8302a' }); b.pic('pDaruma', 0.0, 0.83, 0.102, 0.2, 1);
    for (let i = 0; i < 5; i++) books(b, -1.3 + i * 0.65, 0.72, (i % 2 ? 0.12 : -0.12), R, 2 + (i % 3), i % 2 === 0);
    koma('daruma', '片目のだるま', 'カリカリ', '片目だけ入っただるま。もう片方の目を入れる日を、机の上でじっと待っている。', xc, y + 1, zc + 0.9, 1.5, IN(r));
  }
  { const r = RM('交龍館', 3, '学習ホール'); pic('pCount', r.x0 + 0.19, r.y + 1.6, r.z0 + 5.0, 'x+', 0.9); }
  { const r = RM('部室', 1, '吹奏楽部 部室'), b = P3(0, r.y, 0, 0); pic('pBrass', r.x1 - 0.112, r.y + 1.6, r.z0 + 12, 'x-', 0.62); for (let i = 0; i < 4; i++) b('plain', 4.5 + i * 0.8, 0, r.z1 - 0.75, 5.1 + i * 0.8, 0.35 - (i % 2) * 0.1, r.z1 - 0.2, { c: '#1c1c1c' }); }   // 楽器のケース

  // ---------- 第2体育館（回して置いてある建物。建物の中の座標で書く） ----------
  place(...PLACE.gym2, () => {
    const yd = B0 + 1.2, y2 = yd + FH, b = P3(0, yd, 0, 0), a = P3(0, y2, 0, 0), C = ['#ffd24a', '#5cc8ff', '#ff8aa0', '#9adf6a', '#ffd24a', '#5cc8ff'];
    C.forEach((c, i) => b('plain', 159.0, i * 0.045, 59.8, 159.5, i * 0.045 + 0.04, 60.5, { c }));                             // ビート板の山と、いちばん上のゴーグル
    b('plain', 159.12, 0.27, 60.02, 159.38, 0.3, 60.1, { c: '#1f2a3a' }); b('plain', 159.15, 0.3, 60.03, 159.22, 0.33, 60.09, { c: '#5cc8ff' }); b('plain', 159.28, 0.3, 60.03, 159.35, 0.33, 60.09, { c: '#5cc8ff' });
    b('wood', 158.5, 0.4, 63.0, 158.95, 0.45, 66.0, { c: '#d8dde0' }); for (const z of [63.2, 65.7]) b('metal', 158.55, 0, z, 158.9, 0.4, z + 0.08, {});
    b('plain', 158.55, 0.45, 64.0, 158.9, 0.5, 64.5, { c: '#ff8aa0' });                                                        // ベンチとタオル
    pic('pClock', 158.115, yd + 2.95, 61, 'x+', 0.5);
    koma('pool', 'プールサイドの忘れもの', 'バシャーン', '積まれたビート板のいちばん上に、ゴーグルがひとつ。泳ぎ終えた人の、忘れもの。', 159.9, yd + 1, 60.2, 1.6, IN(RM('第2体育館', 1, '屋内プール')));
    for (const x of [164.25, 173.75]) a('metal', x - 0.05, 0, 59.95, x + 0.05, 2.55, 60.05, { ns: 0 });                        // 2階アリーナ：バレーボールのネット
    for (const f of [1, -1]) vquad('net', 'z', 60, 164.25, 173.75, y2 + 1.45, y2 + 2.43, f, { u0: 0, u1: 9.5, v0: 0, v1: 1 }, { e: 0 });
    a('plain', 164.25, 2.4, 59.98, 173.75, 2.45, 60.02, { c: '#f4f4f4' }); ball(a, 166, 0, 64, 0.11, '#f4f1e6'); ball(a, 171.5, 0, 52.5, 0.11, '#ffd24a');
  }, LOW);

  // ---------- 育龍館（回して置いてある建物） ----------
  place(...PLACE.iku, () => {
    const y1 = FY(1), y2 = FY(2), b = P3(0, y1, 0, 0), t = P3(0, y2, 0, 0), R = mkRnd(99);
    pic('pMenu', 153.7, y1 + 1.62, -46.885, 'z+', 0.62);                                                                     // 食堂：献立の黒板と、おぼんの山（配膳カウンターの手前の壁ぎわ。写真のおぼんは、うすい緑）
    b('metal', 154.3, 0, -46.85, 155.1, 0.9, -45.75, { c: '#c2c7cb', ns: 0 }); for (let i = 0; i < 6; i++) b('plain', 154.4, 0.9 + i * 0.02, -46.75, 155.0, 0.915 + i * 0.02, -45.85, { c: '#a9dcc0' });
    for (let i = 0; i < 4; i++) for (let k = 0; k < 2; k++) { const x = 144.3 + k * 0.45, z = -39.85 + i * 0.26; b('plain', x, 0, z, x + 0.26, 0.07, z + 0.09, { c: k ? '#fbfbf6' : '#1c1c1c' }); b('plain', x, 0, z + 0.12, x + 0.26, 0.07, z + 0.21, { c: k ? '#fbfbf6' : '#1c1c1c' }); }   // 玄関：同じ向きに並んだ靴
    for (let i = 0; i < 9; i++) { const x = 167.2 + R() * 6.4, z = -51 + R() * 12, on = x > 169.2 && x < 171.8 && z > -45.9 && z < -44.1 ? 0.35 : 0.01; t('plain', x - 0.22, on, z - 0.15, x + 0.22, on + 0.12, z + 0.15, { c: '#fbfbf6' }); }   // 大広間：枕投げのあと
    for (let i = 0; i < 5; i++) t('plain', 173.4, i * 0.14, -51.6, 174.7, i * 0.14 + 0.13, -49.6, { c: i % 2 ? '#e8eef6' : '#cfdcec' });
    t.solid(173.4, 0, -51.6, 174.7, 0.69, -49.6);
    koma('pillow', '消灯のあと', 'ぼふっ', '散らばった枕。最初に投げたのがだれなのかは、だれも白状しない。', 168.6, y2 + 1, -45, 2.2, IN(RM('育龍館', 2, '和室（大広間）')));
  });

  // ---------- 屋外 ----------
  setExp(255);
  {
    const b = P3(60.5, 0, 12.6, 0);                                                                                        // 合格発表の掲示板（1号館の前）
    b('wood', -2.05, 0.6, -0.04, 2.05, 3.2, 0.0, { c: '#3a2a1c' }); for (const x of [-1.9, 1.82]) b('wood', x, 0, -0.06, x + 0.08, 0.6, 0.04, { c: '#3a2a1c' });
    pic('pResult', 60.5, 1.9, 12.61, 'z+', 2.5); b.solid(-2.05, 0, -0.1, 2.05, 3.2, 0.06);
    koma('result', '合格発表の掲示板', 'あった！', '番号が並ぶ掲示板。自分の番号を見つけた日のことは、何年たっても忘れない。', 60.5, 1, 14.4, 2.2, { hint: '1号館の前' });
  }
  {
    const b = P3(SPAWN.x - 2.3, LOW, SPAWN.z - 3.4, 1);                                                                              // 正門を入ってすぐ：「入学式」の立て看板（門のほうを向く）
    b('wood', -0.03, 0.2, -0.3, 0.0, 1.95, 0.3, { c: '#fbfaf3' }); for (const z of [-0.27, 0.21]) b('wood', -0.07, 0, z, -0.03, 2.0, z + 0.06, { c: '#6e4a2a' });
    b.pic('pNyugaku', 0.005, 1.08, 0, 1.74); b.solid(-0.08, 0, -0.32, 0.02, 2.0, 0.32);
    pic('pClass', 87.15, FY(1) + LOW + 1.45, 18.615, 'z+', 0.95);                                                          // 昇降口の外の壁（東の戸の右）：クラス発表の掲示
  }
  {
    const b = P3(SPAWN.x + 0.9, LOW, SPAWN.z - 7, 0);                                                                                // 正門を入ったところ：かじりかけの食パン
    b('plain', -0.07, 0.0, -0.07, 0.07, 0.022, 0.07, { c: '#e8c98a' }); b('plain', -0.08, 0.0, -0.08, 0.08, 0.018, -0.06, { c: '#b8864a' }); b('plain', -0.08, 0, 0.06, 0.08, 0.018, 0.08, { c: '#b8864a' }); b('plain', -0.08, 0, -0.08, -0.06, 0.018, 0.08, { c: '#b8864a' });
    koma('toast', '門の前の食パン', 'ダダダッ', '門のそばに、かじりかけの食パン。……今朝も、だれかが全力で走ったらしい。', SPAWN.x + 0.9, LOW + 1, SPAWN.z - 7, 1.6, { hint: '正門のあたり' });
  }
  {
    const y = FIELD.y, SZ = FIELD.z0 + 8.1, b = P3(44, y, SZ, 0), l = P3(38, y, SZ + 0.3, 0), k = P3(72.5, y, 40, 0);         // グラウンド：朝礼台（のぼれる）・ライン引き・ベンチのやかん。スタンド（z0 から 6.75m）の手前に置く
    b('metal', -0.9, 0.82, -0.6, 0.9, 0.9, 0.6, { c: '#3d6f9c', ns: 0 }); for (const [x, z] of [[-0.86, -0.56], [0.8, -0.56], [-0.86, 0.5], [0.8, 0.5]]) b('metal', x, 0, z, x + 0.06, 0.82, z + 0.06, {});
    for (let i = 0; i < 3; i++) b('metal', 0.9 + i * 0.28, 0, -0.35, 1.18 + i * 0.28, 0.62 - i * 0.28, 0.35, { c: '#5a86ae', ns: 0 });
    l('plain', -0.2, 0.08, -0.3, 0.2, 0.42, 0.3, { c: '#f2f2f2' }); l('metal', -0.02, 0.42, 0.28, 0.02, 0.9, 0.34, {}); l('plain', -0.18, 0, -0.34, -0.14, 0.16, -0.18, { c: '#222' }); l('plain', 0.14, 0, -0.34, 0.18, 0.16, -0.18, { c: '#222' });
    ball(P3(52, y, 60, 0), 0, 0, 0, 0.11, '#f4f1e6');
    k('wood', -0.2, 0.38, -0.9, 0.2, 0.44, 0.9, { c: '#3d6f9c', ns: 0 }); for (const z of [-0.8, 0.72]) k('metal', -0.18, 0, z, 0.18, 0.38, z + 0.08, {});
    k('plain', -0.1, 0.44, -0.5, 0.1, 0.62, -0.3, { c: '#d9b23a' }); k('plain', -0.03, 0.62, -0.42, 0.03, 0.66, -0.38, { c: '#222' }); k('plain', -0.06, 0.44, 0.2, 0.06, 0.56, 0.5, { c: '#e0453c' });
    koma('stand', '朝礼台の上から', 'えー、であるからして', '朝礼台の上は、思ったより高い。ここに立つと、つい話が長くなるのも、わかる気がする。', 44, y + 1.9, SZ, 0.85, { dy: 0.45, hint: 'グラウンド' });
  }
  {
    const bx = COURT_BENCH[0], c = P3(COURT_BENCH[1] + 1, 0, -11.3, 0);                                                    // 中庭：ベンチのねこ、もうひとつのベンチのお弁当（ベンチは e4_photo.js の buildCourt が置く）
    cat(P3(bx + 0.75, 0.45, -11.32, 1)); pic('fxNya', bx + 0.8, 1.15, -11.3, 'z+', 0.3, 1);                                // 顔は南（近づいてくる人のほう）を向く
    bento(c, -0.3, 0.45, 0); c('plain', 0.1, 0.45, -0.04, 0.17, 0.6, 0.04, { c: '#ffd24a' });
    koma('cat', '中庭のねこ', 'にゃー', 'ベンチで丸くなる、学校のねこ。学年ごとに、呼び名がちがうらしい。', bx + 0.9, 1, -10.4, 1.6, { hint: '中庭' });
  }
  koma('bikes', '隣どうしの自転車', 'カラカラ', 'いつも隣どうしに停めてある、二台の自転車。帰り道は、乗らずに押して歩くらしい。', 13.8, 1, -4.4, 1.7, { hint: '自転車置場' });
  // ---------- 第2グラウンド（野球場） ----------
  place(-16, -72, 0, () => {
    const TY = 9, b = P3(0, TY, 0, 0);
    b('metal', 27.7, 0, -62.2, 27.8, 2.9, -62.1, { ns: 0 }); b('metal', 27.7, 0, -56.9, 27.8, 2.9, -56.8, { ns: 0 }); b('plain', 27.72, 1.25, -62.2, 27.78, 2.9, -56.8, { c: '#1e3a2a' });
    pic('pScoreB', 27.715, TY + 2.07, -59.5, 'x-', 1.62);
    for (let i = 0; i < 5; i++) b('plain', 25.72, 0.45, -70 + i * 0.5, 25.98, 0.62, -69.74 + i * 0.5, { c: i % 2 ? '#1d3557' : '#27324a' });   // ベンチのヘルメット
    for (let i = 0; i < 4; i++) b('wood', 26.32, 0.0, -75 + i * 0.16, 26.36, 0.95, -74.96 + i * 0.16, { c: '#c9a46c' });                       // 立てかけたバット
    b('plain', 25.75, 0.45, -66.4, 25.95, 0.63, -66.2, { c: '#d9b23a' }); b('plain', 25.82, 0.63, -66.33, 25.88, 0.67, -66.27, { c: '#222' });   // やかん
    koma('ninth', '九回裏、ツーアウト', 'カキーン', 'スコアボードは九回裏、ツーアウト。一点差。——そこから先は、だれかの夏の話。', 25.6, TY + 1, -59.5, 2.4, { hint: '第2グラウンド' });
  });

  // 番号をふる（校内をひとめぐりする順）
  for (const s of SCENES) if (KOMA_ORDER.indexOf(s.id) < 0) throw new Error('青春のひとコマの順番に入っていません: ' + s.id);
  SCENES.sort((a, b) => KOMA_ORDER.indexOf(a.id) - KOMA_ORDER.indexOf(b.id)); SCENES.forEach((s, i) => { s.no = i + 1; });
  if (SCENES.length !== KOMA_ORDER.length) throw new Error('青春のひとコマの数が合いません: ' + SCENES.length);
}
