// 第5章の外伝「月の裏側」: 画面の合成。
//   世界は 960 x 540 ドットの 1 枚（W）に描き、画面（1920 x 1080。重いときは小さく）へ、そのまま拡大する。1 px（遊びの計算の単位）= 2.5 ドット。
//   並び: 遠くの絵 → 中ほどの絵 → 地形 → 置き物 → 明かり（かけ算）→ 光（足し算）→ 仕掛け・拾う物・敵・斬撃 → 主人公 → 弾・火花 → 手前の影 → 計器
(function () {
  'use strict';
  var R = window.REBELL, G = R.game, MB = window.MB, T = MB.T, D = MB.D, clamp = R.clamp, GW = 960, GH = 540;
  var W = MB.world = R.mk(GW, GH), g = MB.g = W.getContext('2d', { alpha: false }), V = MB.view = { cam: 0, oy: 0, t: 0 }, SIZE = [[1920, 1080], [1440, 810], [1200, 675], [960, 540]], wasQ = -1, TB = null;
  function px() { g.setTransform(D, 0, 0, D, 0, 0); }      // px の単位で描く
  function dot() { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.globalCompositeOperation = 'source-over'; }

  function look() {      // カメラ。1 ドットの単位に合わせる
    var r = MB.room, sh = MB.mode === 'pause' ? 0 : G.cam.shake, x = G.cam.x, y = G.cam.y; if (sh > 0.4) { x += MB.vr(-1, 1) * sh; y += MB.vr(-1, 1) * sh * 0.5; }
    V.cam = R.dot(clamp(x, 0, r.W - R.W)); V.oy = R.dot(y);
  }
  R.mbCam = function () { return [V.cam, V.oy]; };

  // 奥の絵: テーマ → 奥から順に [名前, 横に動く割合]。名前の先が 'c_' のものは、起動のときに重ねて 1 枚にしたもの
  var BACK = { moon: [['sky_moon', 0.03], ['far_moon', 0.14], ['mid_moon', 0.42]], lock: [['c_lock', 0.2]], cave: [['far_cave', 0.2], ['mid_cave', 0.5]], bamboo: [['far_bamboo', 0.2], ['mid_bamboo', 0.5]], forge: [['far_forge', 0.2], ['mid_forge', 0.5]],
    library: [['far_library', 0.2], ['mid_library', 0.5]], ice: [['far_ice', 0.2], ['mid_ice', 0.5]], tower: [['far_tower', 0.2], ['mid_tower', 0.5]], hall: [['c_hall', 0.2], ['mid_hall', 0.5]], hall2: [['c_hall2', 0.2], ['mid_hall', 0.5]] };
  function merge(name, list) {      // よこに くり返しながら重ねて、960 x 540 の 1 枚に
    var c = R.mk(GW, GH), k = c.getContext('2d'); list.forEach(function (n) { var im = MB.IM[n], x; if (im) for (x = 0; x < GW; x += im.width) k.drawImage(im, x, GH - im.height); }); MB.IM[name] = c;
  }
  MB.prep = (MB.prep || []).concat([function () { merge('c_lock', ['sky_moon', 'far_lock']); }, function () { merge('c_hall', ['sky_hall', 'back_hall']); merge('c_hall2', ['sky_moon', 'back_hall']); }]);
  function back(th) {
    var L = BACK[th], i, im; if (th === 'hall' && MB.skyOff) L = BACK.hall2;
    for (i = 0; i < L.length; i++) { im = MB.IM[L[i][0]]; if (im) tile(im, L[i][1]); else if (!i) { g.fillStyle = MB.FLAT[th][2]; g.fillRect(0, 0, GW, GH); } }
  }
  function tile(im, kx) {      // 横にくり返す奥の絵。たてに長い部屋では、絵のたての余りの分だけ動く
    var w = im.width, h = im.height, x = -Math.round((V.cam * D * kx) % w), r = TB || MB.room, span = Math.max(1, (r.H + r.sky - R.H) * D), u = r.H + r.sky - R.H <= 0 ? 1 : clamp((-V.oy + r.sky) * D / span, 0, 1), y = Math.round((GH - h) * u);
    if (h <= GH) y = GH - h; for (; x < GW; x += w) g.drawImage(im, x, y);
  }

  MB.every = function (n, t) { return V.tick && (t == null ? G.t : t) % n === 0; };      // 絵のほうで足す粒の間かく。時が止まっている間（ポーズ）は、足さない
  MB.draw = function (F) {
    var c = F.canvas, S = SIZE[MB.quality], m = MB.mode; if (wasQ !== MB.quality) { c.width = S[0]; c.height = S[1]; wasQ = MB.quality; }
    R.Feel.snap(c); V.t++; V.tick = G.t !== V.lastT; V.lastT = G.t;
    if ((m === 'scene' || MB.stage) && MB.sceneDraw) MB.sceneDraw(F, MB.sc);
    else if (m === 'title' || m === 'rank' || m === 'end') MB.drawTitle(F, m !== 'title');
    else if (MB.room) { world(); flush(F); }
    else wipe(F);
    F.setTransform(c.width / 1920, 0, 0, c.width / 1920, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = true;
    if (MB.drawOver) MB.drawOver(F);
    R.Feel.wipe(F); F.setTransform(1, 0, 0, 1, 0, 0);
  };
  function wipe(F) { F.setTransform(1, 0, 0, 1, 0, 0); F.fillStyle = '#04040a'; F.fillRect(0, 0, F.canvas.width, F.canvas.height); }
  function flush(F) { F.setTransform(1, 0, 0, 1, 0, 0); F.globalAlpha = 1; F.globalCompositeOperation = 'source-over'; F.imageSmoothingEnabled = MB.quality > 0 && MB.quality < 3; var k = F.canvas.width / 1920; if (V.lift > 0) { F.fillStyle = '#05030f'; F.fillRect(0, F.canvas.height - V.lift * k - 1, F.canvas.width, V.lift * k + 1); } F.drawImage(W, 0, -Math.round((V.lift || 0) * k), F.canvas.width, F.canvas.height); }
  MB.flush = flush;

  // 題と結果のうしろ: 月のふち。bare = 二人は いない（結果のとき。二人は過去にいる）
  MB.titleBack = function (t, bare) {
    var L = MB.land('a1'), cam = 176, S, b; TB = { H: R.H, sky: 0 }; V.cam = R.dot(cam); V.oy = 0; dot(); g.imageSmoothingEnabled = false; back('moon'); TB = null;
    g.drawImage(L.c, Math.round(V.cam * D), L.oy, GW, GH, 0, 0, GW, GH); px(); MB.airDraw(g, false);
    if (!bare) [['kurenai', 86, 1], ['aoi', 56, 1]].forEach(function (q) { S = R.STAND[q[0]].idle; b = R.breath(S, t + (q[0] === 'aoi' ? 50 : 0)); R.charDraw(g, R.frame(q[0], 'idle', S.i), q[1], 180, q[2], 0, 1, 1, null, { knee: S.knee, neck: S.neck, d: b[0], e: b[1] }); });
    MB.airDraw(g, true); dot(); if (MB.quality < 2) MB.bloom(g, W, 1); MB.vignette(g);
  };

  // 1 コマごと: 粒を流す・となりの部屋の地形を少しずつ用意する
  var lastC = null;
  MB.viewStep = function () {
    var still = MB.mode === 'talk' || MB.mode === 'read' || MB.mode === 'over';      // 会話のあいだも、灯や水は動く。遊びにもどるときは、遊びの側の数えかた（G.t を 2〜10 で割った余り）が変わらない所へ合わせる
    if (still) { if (V.t0 == null) V.t0 = G.t; G.t++; if (MB.mode !== 'over') { G.flash *= 0.9; G.cam.shake *= 0.9; } } else if (V.t0 != null) { G.t = V.t0 + Math.round((G.t - V.t0) / 120) * 120; V.t0 = null; }
    if (MB.liftStep) MB.liftStep();
    if (/title|rank|end/.test(MB.mode)) { MB.airStep('moon', 0.2, 0); return; }
    if (!MB.room || MB.mode === 'pause') return; var x = G.cam.x, y = -G.cam.y, k = lastC && lastC.r === MB.room ? lastC : null;
    MB.airStep(MB.room.d.theme, k ? clamp(x - k.x, -12, 12) : 0, k ? clamp(y - k.y, -12, 12) : 0); lastC = { r: MB.room, x: x, y: y };
  };
  // 奥行きの違う尖頭窓、回転する天文時計、手前の鎖
  function sanctuary(r) {
    var tower=r.d.theme==='tower',warm=r.id==='n4'||r.id==='n5',t=G.t,i,j,k,x,y,a;
    function disk(x,y,r,c){g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,6.284);g.fill();}
    function pane(w,h,c){
      g.fillStyle=c;g.beginPath();g.moveTo(-w,h);g.lineTo(-w,42);
      g.quadraticCurveTo(-w,16,0,0);g.quadraticCurveTo(w,16,w,42);g.lineTo(w,h);g.fill();
    }
    g.save();g.fillStyle='rgba(11,7,32,.38)';g.fillRect(0,0,384,216);
    for(i=-1;i<7;i++){
      x=Math.round(60+122*i-V.cam*.7);if(x< -72||x>456)continue;
      for(j=0;j<r.d.map[3];j++){
        y=Math.round(10+V.oy*.88+j*193);if(y>216||y< -190)continue;
        g.save();g.translate(x,y);g.globalAlpha=.82;
        pane(40,182,'#191532');g.translate(0,5);pane(37,175,'#806581');
        g.translate(0,2);pane(36,175,'#100e25');g.translate(0,6);
        var l=g.createLinearGradient(0,0,0,148);
        l.addColorStop(0,warm?'#e45659':'#7459dc');l.addColorStop(.4,warm?'#ffa763':'#63bbf2');l.addColorStop(1,'#261139');
        pane(31,155,l);g.save();g.clip();
        g.strokeStyle='#302752';g.lineWidth=1;g.beginPath();
        for(k=-8;k<9;k++){g.moveTo(-32,k*27);g.lineTo(32,k*27+82);g.moveTo(32,k*27);g.lineTo(-32,k*27+82);}g.stroke();g.restore();
        g.fillStyle='#171531';for(k=-1;k<2;k++)g.fillRect(k*16-2,36,4,120);
        g.fillRect(-32,80,64,4);g.fillRect(-32,116,64,3);
        disk(0,43,28,'#171328');disk(0,43,26,'#b28961');disk(0,43,25,'#322251');
        g.save();g.translate(0,43);
        if(tower)g.rotate(t*(r.id==='n8'?-.004:.004));
        for(k=0;k<12;k++){g.rotate(Math.PI/6);g.fillStyle=k%3?'#ffcb91':'#fff4c2';g.fillRect(-1,19,2,k%3?3:6);}
        if(tower){g.rotate(t*.017);g.fillRect(-1,-19,2,23);g.rotate(2);g.fillRect(-1,-13,2,17);disk(0,0,3,'#ffe8b2');}
        else{disk(0,0,14,'#fff1b7');disk(5,-4,13,'#322251');}
        g.restore();
        g.fillStyle='#151229';g.fillRect(50,-24,22,196);
        for(k=0;k<11;k++){g.fillStyle='#393154';g.fillRect(52,k*18-21,4,17);g.fillStyle='#615474';g.fillRect(57,k*18-21,1,17);}
        g.fillStyle='#896447';g.fillRect(48,26,26,2);g.fillRect(48,31,26,1);
        g.restore();
      }
    }
    for(i=0;i<6;i++){
      x=Math.round(20+i*153-V.cam*.93);y=Math.round(76+V.oy+i%3*18);
      if(x<0||x>384||y<0)continue;
      g.fillStyle='#151129';g.fillRect(x-1,0,2,y);
      for(k=0;k<y;k+=6)g.fillRect(x-2,k,4,3);
      disk(x,y,6,'#251733');disk(x,y,3,'#ffce72');MB.lamp(x,y,36,'#ff8837',.55+.1*Math.sin(t*.12+i));
    }
    g.restore();
  }
  function world(bare) {      // bare = 人も敵もいない部屋（結末の、だれもいない広間）
    var r = MB.room, th = r.d.theme, L = MB.land(r.id), cx, cy, dk, i;
    look(); dot(); g.imageSmoothingEnabled = false; MB.lightClear();
    back(th);
    if(r.d.annex){px();sanctuary(r);dot();}
    cx = Math.round(V.cam * D); cy = Math.round(-V.oy * D) + L.oy;
    g.drawImage(L.c, cx, cy, GW, GH, 0, 0, GW, GH); MB.drawPatch(g, L, cx, cy);
    px(); MB.drawProps(g, V.cam, V.oy); dot(); MB.lightDraw(g, th === 'bamboo' && !MB.day() ? 'bamboo2' : th); px(); MB.airDraw(g, false);
    if (G.slow > 0) { g.fillStyle = 'rgba(40,70,220,' + 0.24 * Math.min(1, G.slow / 12) + ')'; g.fillRect(0, 0, R.W, R.H); }      // ジャスト回避のスロー中は青く沈む
    if (MB.backFx) MB.backFx(V.cam, V.oy); dot(); if (bare) return; crossDim();
    R.renderBack(); px(); R.renderMid(g); dot(); if (MB.mode === 'talk' && MB.cast) MB.drawCast(g, V.cam, V.oy); else R.renderChars(g, D); dot(); for (i = 0; i < MB.pools.length; i++) MB.pool(g, W, MB.pools[i], V.cam, V.oy); px(); R.renderFront(g); px(); MB.airDraw(g, true);
    if (MB.drawFront) MB.drawFront(g, V.cam, V.oy);
    dot(); if (MB.quality < 2) MB.bloom(g, W, 1); MB.vignette(g); if (MB.t % 2 === 0 && MB.mode === 'play' && !MB.trans) MB.landAhead(); dk = MB.dark(); if (dk > 0) { g.fillStyle = 'rgba(4,3,12,' + dk + ')'; g.fillRect(0, 0, GW, GH); }
  }
  MB.drawRoom = world;
  function crossDim() {      // 紅蒼交錯のあいだ、うしろを暗くして、魔法陣を出す（55_render.js の renderBack と同じ）
    var X = G.cross, a; if (!X) return; a = Math.min(1, X.t / 20) * (X.t > 100 ? (118 - X.t) / 18 : 1); g.fillStyle = 'rgba(8,2,30,' + 0.68 * a + ')'; g.fillRect(0, 0, R.W, R.H);
    g.save(); g.translate(0, V.oy); R.drawMagicCircle(g, X.x - V.cam, X.y - 30, 78 * R.ease(Math.min(1, X.t / 26)) * (X.t > 96 ? 1 + (X.t - 96) * 0.06 : 1), X.t * 0.04, a); R.drawMagicCircle(g, X.x - V.cam, X.y - 30, 40 * R.ease(Math.min(1, X.t / 30)), -X.t * 0.07, a * 0.8); g.restore();
  }
})();
