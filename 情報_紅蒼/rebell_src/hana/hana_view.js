// ===== hana_view.js =====
// 寄り道「桜島桟橋」（花札）の絵の部品: 画像の読みこみ・置き場所・札・枠・ボタン・千鶴のドット絵・顔。状態は持たない（状態は hana_game.js）。
//   画面は 1920x1080 の canvas（CSS で画面に合わせて縮む）。置き場所の数字は、この大きさでのもの。
var Hana = (function () {
  'use strict';
  var W = 1920, H = 1080, FONT = '"Yu Gothic UI","Meiryo","Hiragino Kaku Gothic ProN",sans-serif';
  var img = {}, TYPES = ['hikari', 'tane', 'tan', 'kasu'], TLABEL = { hikari: '光', tane: 'タネ', tan: 'タン', kasu: 'カス' };

  // ---------------------------------------------------------------- 画像
  function load(done) {
    var keys = Object.keys(HANA_ART).filter(function (k) { return k !== 'meta'; }), left = keys.length;
    function one() { if (--left === 0) { HanaCards.init(ok(img.cards)?img.cards:null,ok(img.deck)?img.deck:null); done(); } }
    keys.forEach(function (k) { var im = new Image(); im.onload = one; im.onerror = one; im.src = HANA_ART[k]; img[k] = im; });
  }
  function ok(im) { return im && im.naturalWidth > 0; }

  // ---------------------------------------------------------------- 置き場所（左上の x, y）
  var L = {
    CS: 0.5, HS: 0.6, MS: 0.2, FS: 0.36,      // 場・手札・取り札・千鶴の手札の大きさ（232x332 に対する倍率）
    deck: [60, 410], reveal: [210, 410],
    slot: function (i, n) { var cols = Math.max(8, Math.ceil(n / 2)), pitch = Math.min(134, 944 / (cols - 1)); return [400 + Math.floor(i / 2) * pitch, i % 2 ? 520 : 330]; },
    hand: function (i, n, up) { return [920 - ((n - 1) * 144 + 139) / 2 + i * 144, up ? 816 : 850]; },
    foeHand: function (i, n) { return [920 - ((n - 1) * 56 + 84) / 2 + i * 56, 24]; },
    // 取り札: 種類ごとの列（札が多いと、つめて重ねる）。右下のすみ（L.corner）に かかる列は、そこを空けて短くする（ふつうは、紅と蒼のカスの列）
    //   L.corner = REBELL の「×」ボタン（90_m_hana.js。窓の右下のすみ 28 × 26 px、指のときは 44 × 36 px）が、卓に重なる [幅, 高さ]（この画面の px）。
    //   hana_game.js が、窓と卓の大きさから毎コマ入れる。重ならなければ [0, 0]（窓が 16:9 より横長・縦長で、ボタンが黒い帯の上のとき・単独で開いたとき）
    corner: [0, 0],
    cap: function (p, row, i, n) {
      var y = (p ? 65 : 782) + row * 69, span = 280;
      if (L.corner[0] > 0 && y + 332 * L.MS > H - L.corner[1]) span = Math.max(60, Math.min(280, W - L.corner[0] - 232 * L.MS - 1574 - 2));
      return [1574 + i * (n > 1 ? Math.min(40, span / (n - 1)) : 0), y];
    }
  };

  // ---------------------------------------------------------------- 字・枠・ボタン
  // maxW = この幅より広くは描かない（はみ出すときだけ、ブラウザーが字を横につめる）
  function text(g, s, x, y, size, color, align, stroke, maxW) {
    g.font = size + 'px ' + FONT; g.textAlign = align || 'left'; g.textBaseline = 'middle';
    if (stroke) { g.lineWidth = Math.max(4, size / 6); g.strokeStyle = stroke; g.lineJoin = 'round'; if (maxW) g.strokeText(s, x, y, maxW); else g.strokeText(s, x, y); }
    g.fillStyle = color || '#fff'; if (maxW) g.fillText(s, x, y, maxW); else g.fillText(s, x, y);
  }
  // 幅 maxW に収まる字の大きさ（size から 1 ずつ小さく。min より小さくは しない）
  function fitSize(g, s, size, maxW, min) { for (; size > min; size--) { g.font = size + 'px ' + FONT; if (g.measureText(s).width <= maxW) break; } return size; }
  function rr(g, x, y, w, h, r) { g.beginPath(); g.moveTo(x + r, y); g.lineTo(x + w - r, y); g.quadraticCurveTo(x + w, y, x + w, y + r); g.lineTo(x + w, y + h - r); g.quadraticCurveTo(x + w, y + h, x + w - r, y + h); g.lineTo(x + r, y + h); g.quadraticCurveTo(x, y + h, x, y + h - r); g.lineTo(x, y + r); g.quadraticCurveTo(x, y, x + r, y); g.closePath(); }
  function panel(g, x, y, w, h, o) {
    o = o || {};
    var ink = g.createLinearGradient(x, y, x+w*.3, y+h);
    ink.addColorStop(0,'rgba(41,27,48,.985)'); ink.addColorStop(.46,'rgba(23,20,39,.98)'); ink.addColorStop(1,'rgba(11,15,32,.97)');
    rr(g, x, y, w, h, o.r || 14); g.fillStyle = o.fill || ink; g.fill();
    g.lineWidth = o.lw || 2; g.strokeStyle = o.line || '#dbb374'; g.stroke();
    if (o.inner !== false) {
      rr(g, x + 7, y + 7, w - 14, h - 14, Math.max(2, (o.r || 14) - 5)); g.lineWidth = 1; g.strokeStyle = 'rgba(235,193,119,.42)'; g.stroke();
      g.save(); g.fillStyle='#e4bf83';
      for(var j=0;j<4;j++){
        g.save();g.translate(x+(j&1?w-10:10),y+(j&2?h-10:10));g.rotate(Math.PI/4);g.fillRect(-4,-4,8,8);g.restore();
      }
      g.restore();
    }
  }
  function btn(g, x, y, w, h, label, on, size) {
    var wash = g.createLinearGradient(x,y,x,y+h);
    wash.addColorStop(0,on?'#ca3f4a':'#39283f'); wash.addColorStop(1,on?'#771530':'#171223');
    rr(g, x, y, w, h, 10); g.fillStyle = wash; g.fill();
    g.lineWidth = on ? 4 : 2; g.strokeStyle = on ? '#ffe9a9' : '#bf9967'; g.stroke();
    if(on && w>=120){      // 小さい四角のボタン（音量の －・＋）では、飾りが記号にくっつく
      g.fillStyle='#ffdf9c';
      for(var i=0;i<2;i++){g.save();g.translate(x+(i?w-20:20),y+h/2);g.rotate(Math.PI/4);g.fillRect(-5,-5,10,10);g.restore();}
    }
    text(g, label, x + w / 2, y + h / 2 + 2, size || 36, on ? '#fff' : '#f4dcae', 'center');
  }

  // 役の箱（卓の右。幅 o.w）: 名前・こいこいの回数と文・できた役（3 つまで）・あと 1 枚の役（3 つまで）
  //   o = { name, color, koi（こいこいの回数）, yaku: { list, points }, reach: [{ name }], w }
  //   字が箱に収まらないときだけ、小さくする: 名前が長い（花小路 千鶴）＋ こいこい ＋ 2 けたの文 → 文の字を小さく / 「あと1枚」に長い役が 3 つ → その行を小さく
  function yakuBox(g, x, y, o) {
    var w = o.w || 372, line = y + 78, yk = o.yaku, rc = o.reach || [], s, room;
    text(g, o.name, x, y + 22, 28, o.color);
    room = w - g.measureText(o.name).width - 12;      // 名前の右に残る幅（text が、字の大きさを 28 にしたまま）
    s = (o.koi ? 'こいこい×' + o.koi + '　' : '') + yk.points + ' 文';
    text(g, s, x + w, y + 22, fitSize(g, s, 26, room, 20), '#ffe9b0', 'right', null, room);
    if (!yk.list.length) {
      text(g, '役なし', x, line - 10, 24, '#c9bdc3');
      if(o.progress){
        o.progress.forEach(function(v,i){
          var bx=x+i*127, need=i===2?10:5;
          text(g,['タネ','タン','カス'][i]+' '+v+'/'+need,bx,y+106,22,'#e5d9c7');
          g.fillStyle='#473745'; g.fillRect(bx,y+123,108,4);
          g.fillStyle=o.color;g.fillRect(bx,y+123,Math.min(1,v/need)*108,4);
        });
      }
    }
    yk.list.slice(0, 3).forEach(function (q, i) { text(g, q.name, x, line - 22 + i * 30, 24, '#fff'); text(g, q.pts + '文', x + w, line - 22 + i * 30, 24, '#fff', 'right'); });
    if (rc.length) { s = 'あと1枚：' + rc.slice(0, 3).map(function (q) { return q.name; }).join('・'); text(g, s, x, y + 150, fitSize(g, s, 22, w, 18), '#ffd24a', 'left', null, w); }
  }

  // ---------------------------------------------------------------- 札
  // o: glow（金のふち）/ dim（暗く）/ aid（月の数字と種類の印）/ rot（かたむき）
  function card(g, id, x, y, s, o) {
    o = o || {};
    var w = 232 * s, h = 332 * s, c = HanaCards.get(id);
    g.save();
    if (o.rot) { g.translate(x + w / 2, y + h / 2); g.rotate(o.rot); g.translate(-(x + w / 2), -(y + h / 2)); }
    g.imageSmoothingEnabled = true;
    if (o.shadow !== false) { g.fillStyle = 'rgba(0,0,0,.35)'; rr(g, x + 4 * s * 2, y + 6 * s * 2, w, h, 10 * s); g.fill(); }
    g.drawImage(c, x, y, w, h);
    if (o.dim) { g.fillStyle = 'rgba(8,4,10,.5)'; rr(g, x, y, w, h, 12 * s); g.fill(); }
    if (o.aid && id !== 'back') {
      var cd = HanaRules.CARDS[id], cs = Math.round(44 * s * 1.6);
      g.fillStyle = 'rgba(20,10,14,.86)'; rr(g, x + 5 * s, y + 5 * s, cs * (cd.m >= 10 ? 1.25 : 0.95), cs, 6); g.fill();
      text(g, '' + cd.m, x + 5 * s + cs * (cd.m >= 10 ? 0.62 : 0.48), y + 5 * s + cs / 2 + 1, cs * 0.82, '#ffe9b0', 'center');
      if (cd.t !== 'kasu') {
        var lab = cd.tag==='aka'?'赤短':cd.tag==='ao'?'青短':TLABEL[cd.t], col = cd.t === 'hikari' ? '#92600a' : cd.t === 'tane' ? '#23553c' : cd.tag === 'ao' ? '#223f91' : '#991e27', lw = cs * (lab.length > 1 ? 1.75 : 1.0);
        g.fillStyle = col; rr(g, x + w - lw - 5 * s, y + h - cs - 5 * s, lw, cs, 6); g.fill();
        text(g, lab, x + w - lw / 2 - 5 * s, y + h - cs / 2 - 5 * s + 1, cs * 0.72, '#fff', 'center');
      }
    }
    if (o.glow) {
      g.lineWidth = o.glow === 2 ? 7 : 4; g.strokeStyle = o.glow === 2 ? '#fff8bd' : '#ffcf60';
      g.shadowColor = '#ffac26'; g.shadowBlur = o.glow === 2 ? 22 : 9;
      rr(g, x - 1, y - 1, w + 2, h + 2, 12 * s + 2); g.stroke();
      if(o.glow===2 && s===L.HS){
        g.fillStyle='#fff4b1';g.beginPath();g.moveTo(x+w/2-15,y-17);g.lineTo(x+w/2+15,y-17);g.lineTo(x+w/2,y-4);g.fill();
      }
    }
    g.restore();
  }

  // ---------------------------------------------------------------- 背景・千鶴・顔
  function bg(g, dark) {
    if (ok(img.bg)) { var s = Math.max(W / img.bg.naturalWidth, H / img.bg.naturalHeight), w = img.bg.naturalWidth * s, h = img.bg.naturalHeight * s; g.imageSmoothingEnabled = true; g.drawImage(img.bg, (W - w) / 2, (H - h) / 2, w, h); }
    else { var gr = g.createLinearGradient(0, 0, 0, H); gr.addColorStop(0, '#2a1840'); gr.addColorStop(1, '#5a2848'); g.fillStyle = gr; g.fillRect(0, 0, W, H); }
    if (dark) { g.fillStyle = 'rgba(10,4,14,' + dark + ')'; g.fillRect(0, 0, W, H); }
  }
  // 動き m（0〜23。ユーザーのシートの並び）の f コマ目を、足もと (x, y) に
  function sprite(g, m, f, x, y, sc) {
    if (!ok(img.sprite)) return;
    var k = m * 4 + (f & 3), cell = 96;
    g.imageSmoothingEnabled = false;
    g.drawImage(img.sprite, (k % 8) * cell, Math.floor(k / 8) * cell, cell, cell, Math.round(x - 48 * sc), Math.round(y - 87 * sc), cell * sc, cell * sc);
  }
  function faceKey(who, f) { return 'face_' + (who === 'chizuru' ? 'c' : who === 'kurenai' ? 'k' : 'a') + '_' + f; }
  function face(g, who, f, x, y, size) {
    var im = img[faceKey(who, f)] || img[faceKey(who, 'normal')];
    if (!ok(im)) return;
    var s = Math.min(size / im.naturalWidth, size / im.naturalHeight), w = im.naturalWidth * s, h = im.naturalHeight * s;
    g.imageSmoothingEnabled = true; g.drawImage(im, x + (size - w) / 2, y + size - h, w, h);
  }
  // 絵を、わくつきで（w に合わせて、高さは絵の形で決まる）。返り値 = 高さ
  function picture(g, im, x, y, w) {
    if (!ok(im)) return 0;
    var h = w * im.naturalHeight / im.naturalWidth;
    g.fillStyle = 'rgba(0,0,0,.5)'; g.fillRect(x + 10, y + 12, w, h);
    g.imageSmoothingEnabled = true; g.drawImage(im, x, y, w, h);
    g.lineWidth = 6; g.strokeStyle = '#14100d'; g.strokeRect(x - 3, y - 3, w + 6, h + 6); g.lineWidth = 3; g.strokeStyle = '#e0a83c'; g.strokeRect(x - 8, y - 8, w + 16, h + 16);
    return h;
  }

  return { W: W, H: H, FONT: FONT, img: img, ok: ok, TYPES: TYPES, TLABEL: TLABEL, load: load, L: L, text: text, rr: rr, panel: panel, btn: btn, yakuBox: yakuBox, card: card, bg: bg, sprite: sprite, face: face, picture: picture };
})();
