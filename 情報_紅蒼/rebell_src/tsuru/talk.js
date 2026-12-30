// 物語の窓：せりふ（1 字ずつ）・名を聞かれる場面・大きな札・まんなかの字・題字・手を取って渡す・とばす・結びの絵
//   var K = TSURU.newTalk({ snd(名), next(), answer(i), hold(v), skip(), kind(), names, calm() 動きを減らすか })
//   K.say(だれ, 顔, 字) K.hush() K.ask(名, 字) K.ev(名, 字) K.holdOn() K.holdOff() K.tick(dt, 手 { next, hold, skip, pick }) K.clear()
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document; function $(i) { return D.getElementById(i); }
  T.newTalk = function (o) {
    var K = { on: false, asking: '', holding: false, feel: ['', ''], lip: null }, B = D.body, talk = $('talk'), name = $('name'), line = $('line'), ask = $('ask'), ring = $('ring'), cap = $('cap'), oki = $('oki'), hold = $('hold'), skip = $('skip'), logo = $('logo'), toge = $('toge'), owari = $('owari'), us = [], n = 0, t = 0, full = false, who = '', askT = 0, askMax = 0, sel = 0, guard = 0, hv = 0, sv = 0, sHold = false, hHold = false, linger = 0, lg = null, ow = null, auto = 0;
    var CPS = 30;
    function cls(el, c, b) { el.classList.toggle(c, !!b); }

    // ---- せりふ ----
    K.say = function (w, f, s) {
      who = w; K.on = true; t = 0; n = 0; auto = 0; full = false; line.textContent = ''; us = []; name.textContent = o.names[w] || ''; name.className = 'tate ' + (w === 'wata' || w === 'hito' ? 'ai' : w === 'chi' ? '' : 'sumi'); talk.className = 'on ' + (w === 'chi' || w === 'wata' ? '' : w); if (!o.names[w]) name.style.display = 'none'; else name.style.display = '';
      s.split('\n').forEach(function (l, i) { if (i) line.appendChild(D.createTextNode('\n')); l.split('').forEach(function (c) { var u = D.createElement('u'); u.textContent = c; line.appendChild(u); us.push(u); }); }); var i = w === 'chi' ? 0 : w === 'wata' ? 1 : -1; if (i >= 0) { K.feel[i] = f && f !== '-' ? f : i ? 'normal' : ''; linger = 0; K.lip = { who: i, s: T.speech(s), t: 0 }; } else K.lip = null;
    };
    function fill() { for (; n < us.length; n++) us[n].className = 'on'; full = true; talk.classList.add('full'); }
    /** 押した：まだ出ていなければ全部出す。出ていれば、つぎへ */
    K.push = function () { if (K.asking) { if (guard <= 0) pick(sel); return; } if (!K.on) return; if (!full) { if (t > 0.10) fill(); return; } K.on = false; o.snd('next'); o.next(); };
    K.hush = function () { talk.classList.remove('on', 'full'); K.on = false; K.lip = null; linger = 2.4; };

    // ---- 名を聞かれる。輪がとじるまで、だまっていることもできる ----
    K.ask = function (id, s) {
      var a = s.split('|'); K.asking = id; ring.querySelector('span').textContent = a[0]; var b = ask.querySelectorAll('button'); b[0].firstChild.textContent = a[2]; b[1].firstChild.textContent = a[1]; ring.querySelector('span').innerHTML = a[0].replace('、', '、<br>'); askMax = askT = id === 'na3' ? 14 : 8; guard = 0.55; sel = 0; mark(); cls(ask, 'hiku', id === 'na3'); cls(ask, 'yoke', id !== 'na3'); ask.classList.add('on'); o.snd('ask');
    };
    function mark() { ask.querySelectorAll('button').forEach(function (b) { cls(b, 'psel', +b.getAttribute('data-n') === sel); }); }
    function pick(i) { if (!K.asking) return; K.asking = ''; ask.classList.remove('on'); o.snd(i ? 'nanoru' : 'damaru'); o.answer(i); }
    ask.querySelectorAll('button').forEach(function (b) { var i = +b.getAttribute('data-n'); b.addEventListener('pointerenter', function () { sel = i; mark(); }); b.addEventListener('click', function (e) { e.stopPropagation(); if (guard <= 0) pick(i); }); });
    K.move = function (d) { if (!K.asking) return false; var v = d === 'left' ? 1 : d === 'right' ? 0 : sel; if (v !== sel) { sel = v; mark(); o.snd('ui'); } return true; };

    // ---- 大きな札・まんなかの字 ----
    function card(html, c) { oki.innerHTML = html; oki.className = c || ''; void oki.offsetWidth; oki.classList.add('on'); }
    var EV = {
      cap: function (s) { if (!s) { cap.classList.remove('on'); return; } cls(cap, 'sita', ow && ow.mai === 2); cap.innerHTML = ''; s.split(/[|\n]/).forEach(function (l, i) { if (i) cap.appendChild(D.createElement('br')); cap.appendChild(D.createTextNode(l)); }); cap.classList.add('on'); },
      card: function (s) {
        if (s === 'fit') { var f = oki.querySelector('.f'); if (f) f.classList.add('fit'); } else if (s === 'moon') card('<div class="f moon"><i class="x"></i><i class="y"></i><u></u></div>'); else if (s === 'oru') card('<div class="f oru"><i class="x"></i><i class="y"></i></div>'); else if (s === 'shiro') card('<div class="f shiro"><i class="x"></i><i class="y"></i></div>'); else oki.classList.remove('on');
      },
      nao: function () { card('<div class="f shiro nao"><i class="x"></i><i class="y"></i><u></u></div>'); o.snd('nao'); setTimeout(function () { if (oki.querySelector('.nao')) oki.classList.remove('on'); }, 3300); },
      fuda: function (s) { if (s === 'matsu') { card('<div class="f matsu"><i></i></div>', 'matsu'); o.snd('matsu'); } else oki.classList.remove('on'); },
      logo: function (s) { if (s === 'off') { logo.classList.remove('on'); setTimeout(function () { lg = null; }, 1000); return; } logo.classList.add('on'); lg = { t: 0 }; o.snd('fude'); },
      whisper: function (s) { s.split('').forEach(function (c, i) { var e = D.createElement('span'); e.textContent = c; e.style.setProperty('--x', (i - (s.length - 1) / 2) * 5 + (i % 2 ? 2 : -2) + 'rem'); e.style.animationDelay = i * 0.16 + 's'; e.style.marginLeft = (i - (s.length - 1) / 2) * 3.4 + 'rem'; toge.appendChild(e); setTimeout(function () { e.remove(); }, 2600 + i * 160); }); },
      name: function (s) { var p = s.indexOf(' '), w = s.slice(0, p), m = s.slice(p + 1), was = o.names[w]; o.names[w] = m; if (w === 'chi' && was !== m && m.indexOf('千鶴') >= 0) K.moto = 1; },
      owari: function (s) { if (s === '0') { if (o.hide) o.hide(false); owari.classList.remove('on'); o.snd('hush'); setTimeout(function () { ow = null; }, 1700); return; } if (!ow) ow = T.newOwari(owari.querySelector('canvas')); ow.go(+s); owari.classList.add('on'); setTimeout(function () { if (ow && owari.classList.contains('on') && o.hide) o.hide(true); }, 1900); }
    };
    K.ev = function (id, s) { if (EV[id]) EV[id](s || ''); }; K.EV = EV;
    var say0 = K.say; K.say = function (w, f, s) { say0(w, f, s); if (w === 'chi' && K.moto) { K.moto = 0; name.classList.add('moto'); } };

    // ---- 手を取って、渡す（押しつづける） ----
    K.holdOn = function () { K.holding = true; hv = 0; hold.querySelector('span').innerHTML = o.kind() === 'touch' ? '押しつづけて<br>渡す' : '<span style="position:static;display:inline">' + (o.kind() === 'pad' ? '<kbd>X</kbd>' : '<kbd>J</kbd>') + '<br>押しつづけて<br>渡す</span>'; hold.style.setProperty('--v', 0); hold.classList.add('on'); };
    K.holdOff = function () { K.holding = false; hold.classList.remove('on'); hHold = false; };
    hold.addEventListener('pointerdown', function (e) { e.preventDefault(); hHold = true; }); ['pointerup', 'pointercancel', 'blur'].forEach(function (k) { addEventListener(k, function () { hHold = false; sHold = false; }); });

    // ---- とばす（長おし） ----
    skip.addEventListener('pointerdown', function (e) { e.preventDefault(); e.stopPropagation(); sHold = true; });
    K.skipText = function () { skip.querySelector('span').innerHTML = (o.kind() === 'touch' ? '' : o.kind() === 'pad' ? '<kbd>Back</kbd>' : '<kbd>X</kbd>') + 'とばす（長おし）'; }; K.skipText();

    talk.addEventListener('click', function () { K.push(); });
    /** 題字を、筆で書いていく。k = 0〜1 */
    // 題字：筆が動いているあいだだけ描く。画面ぜんぶではなく字のまわりだけ、影は 1 こまに 1 回だけぼかす（内蔵の GPU では、大きなぼかしがいちばん重い）
    var ink = null;
    K.logo = function (c, k, s, x, y) {
      var d = Math.min(2, G.devicePixelRatio || 1), V = innerHeight, S = s * V, l = Math.round(x * innerWidth - S * 1.62), w = Math.round(S * 2.75), id = [l, w, V, d].join(), end = k > 1.2; if (c.__id === id && c.__end && end) return;
      if (c.__id !== id) { c.style.left = l + 'px'; c.style.width = w + 'px'; c.width = Math.round(w * d); c.height = Math.round(V * d); c.__id = id; } c.__end = end; if (!ink) ink = D.createElement('canvas'); if (ink.width !== c.width || ink.height !== c.height) { ink.width = c.width; ink.height = c.height; }
      var q = ink.getContext('2d'), g = c.getContext('2d'), X = (x * innerWidth - l) * d, Y = y * V * d, Z = S * d; q.clearRect(0, 0, ink.width, ink.height); T.moji.draw(q, X, Y, Z, Math.min(1, k), '#fdf6e6'); if (k > 1.02) { q.save(); q.globalAlpha = Math.min(1, (k - 1.02) * 7); var z = 1 + Math.max(0, 1 - (k - 1.02) * 7) * 0.5; T.moji.seal(q, X - Z * 0.92, Y + Z * 4.20, Z * 0.46 * z); q.restore(); }
      g.clearRect(0, 0, c.width, c.height); g.save(); g.shadowColor = 'rgba(5,4,14,.9)'; g.shadowBlur = Z * 0.16; g.drawImage(ink, 0, 0); g.restore();
    };

    /** 毎コマ。in = { hold 押しつづけ, skip とばすキー, can とばせる所か } */
    K.tick = function (dt, q) {
      if (K.on && !full) { t += dt; var m = Math.min(us.length, Math.floor(t * CPS * (o.calm() ? 2 : 1))); for (; n < m; n++) { us[n].className = 'on'; if (n % 2 === 0) o.snd('ji', who); } if (n >= us.length) { full = true; talk.classList.add('full'); } } if (K.on && full && o.auto && (auto += dt) > o.auto + us.length * 0.03) K.push();
      if (K.lip) K.lip.t += dt; if (linger > 0 && (linger -= dt) <= 0) K.feel = ['', ''];
      if (K.asking) { guard -= dt; askT -= dt; ring.style.setProperty('--v', Math.max(0, askT / askMax).toFixed(3)); if (askT <= 0) pick(0); else if (o.auto && askT < askMax - 2.5) pick(o.pick ? o.pick(K.asking) : 0); }
      if (K.holding) { var h = hHold || q.hold || !!o.auto; hv = Math.max(0, Math.min(1, hv + (h ? dt / 3.6 : -dt / 2.4))); hold.style.setProperty('--v', hv.toFixed(3)); o.hold(hv); if (h) o.snd('hikari', hv); if (hv >= 1) K.holdOff(); }
      var s = (sHold || q.skip) && q.can; sv = s ? sv + dt / 0.7 : 0; if (skip.__v !== sv) { skip.__v = sv; skip.style.setProperty('--v', Math.min(1, sv).toFixed(2)); } if (sv >= 1) { sv = -9; sHold = false; o.skip(); if (K.on) { K.on = false; } } if (!s && sv < 0) sv = 0;
      if (lg) { lg.t += dt; var W = innerWidth, V = innerHeight, S = V > W ? Math.min(0.24 * W, 0.12 * V) : 0; K.logo(logo.firstChild, lg.t / 3.9, S ? S / V : 0.155, S ? 1 - 0.86 * S / W : 0.27, 0.13); } if (ow) ow.tick(dt);
    };
    K.mouth = function (w) { return K.lip && K.lip.who === w ? K.lip.s.at(K.lip.t) : ''; };
    K.clear = function () { if (ow && o.hide) o.hide(false); K.hush(); linger = 0; K.feel = ['', '']; K.asking = ''; ask.classList.remove('on'); K.holdOff(); cap.classList.remove('on'); oki.classList.remove('on'); logo.classList.remove('on'); lg = null; toge.textContent = ''; owari.classList.remove('on'); ow = null; $('ttl').classList.remove('on'); };
    return K;
  };

  // ---- 結びの絵：夜の水に、舟の灯が一つ。2 枚めは、六月灯の灯籠の列の中に、名を書いた白い灯籠 ----
  T.newOwari = function (cv) {
    var A = {}, t = 0, m = 1, k2 = 0, g, w, h, bg = null, na = null, ST = []; for (var i = 0; i < 70; i++) ST.push([Math.random(), Math.random() * 0.42, 0.4 + Math.random() * 1.1, Math.random() * 6]);
    function glow(x, y, r, c, a) { var q = g.createRadialGradient(x, y, 0, x, y, r); q.addColorStop(0, 'rgba(' + c + ',' + a + ')'); q.addColorStop(0.35, 'rgba(' + c + ',' + a * 0.36 + ')'); q.addColorStop(1, 'rgba(' + c + ',0)'); g.fillStyle = q; g.fillRect(x - r, y - r, r * 2, r * 2); }
    // 灯籠の光。灯籠より先に、ぜんぶ描いておく（1 つずつ描くと、となりの光が灯籠にかぶって、白けて見える）
    function hi(x, y, s, a, col, k) { g.save(); g.globalAlpha = a; glow(x, y + s * 0.5, s * 2.5, col === 'w' ? '236,240,255' : '255,186,96', k); g.restore(); }
    // 灯籠 1 つ。s = 高さ、l = つり糸の長さ（糸の上のはしを中心に、ゆれる）。白い灯籠には、名を書いた字のあとだけが、うらから透ける（読めない）。ぼかしは影で作る（iPhone の Safari では、canvas の filter が効かない）
    function tou(x, y, s, a, col, mark, sw, l) {
      g.save(); g.translate(x, y - l); g.rotate(sw); g.translate(0, l); g.globalAlpha = a; g.strokeStyle = 'rgba(230,220,200,.5)'; g.lineWidth = Math.max(1, s * 0.012); g.beginPath(); g.moveTo(0, -l); g.lineTo(0, 0); g.stroke();
      var q = g.createLinearGradient(0, 0, 0, s); if (col === 'w') { q.addColorStop(0, '#eef1ff'); q.addColorStop(0.55, '#ffffff'); q.addColorStop(1, '#d8dcf4'); } else { q.addColorStop(0, '#f2a850'); q.addColorStop(0.55, '#ffe9b4'); q.addColorStop(1, '#e8893c'); } g.fillStyle = q; g.fillRect(-s * 0.30, s * 0.06, s * 0.60, s * 0.88); g.fillStyle = '#1d1420'; g.fillRect(-s * 0.34, 0, s * 0.68, s * 0.07); g.fillRect(-s * 0.34, s * 0.93, s * 0.68, s * 0.07); g.fillRect(-s * 0.31, 0, s * 0.03, s); g.fillRect(s * 0.28, 0, s * 0.03, s);
      if (mark === 'crane' && T.crane) { g.globalAlpha = a * 0.85; T.tiny(g, 0, s * 0.52, s * 0.20, -9, 1); } if (mark === 'na') { if (!na || na.__s !== s) { na = D.createElement('canvas'); na.width = Math.ceil(s * 0.4); na.height = Math.ceil(s); na.__s = s; var c = na.getContext('2d'), off = na.width * 4; c.shadowColor = '#2a2238'; c.shadowBlur = s * 0.044; c.shadowOffsetX = off; c.translate(-off, 0); c.fillStyle = '#000'; c.beginPath(); for (var i = 0; i < 4; i++) { var yy = s * (0.20 + i * 0.17), X = na.width / 2; c.rect(X - s * 0.075, yy, s * 0.15, s * 0.026); c.rect(X - s * 0.012, yy - s * 0.03, s * 0.026, s * 0.12); c.rect(X - s * 0.06, yy + s * 0.075, s * 0.12, s * 0.022); } c.fill(); } g.globalAlpha = a * k2 * 0.30; g.drawImage(na, -na.width / 2, 0); } g.restore();
    }
    function mizu(y0, L) { // 水：灯の下に、ゆれる帯
      var q = g.createLinearGradient(0, y0, 0, h); q.addColorStop(0, '#0f1636'); q.addColorStop(1, '#05060f'); g.fillStyle = q; g.fillRect(0, y0, w, h - y0); L.forEach(function (l) { for (var i = 0; i < 34; i++) { var u = i / 34, y = y0 + (h - y0) * (0.02 + u * u * 0.94), a = l.a * (1 - u) * 0.62, ww = l.s * (0.30 + u * 0.9) * (0.75 + 0.25 * Math.sin(t * 1.9 + i * 1.7 + l.x)); g.fillStyle = 'rgba(' + l.c + ',' + a.toFixed(3) + ')'; g.beginPath(); g.ellipse(l.x + Math.sin(t * 1.3 + i * 0.9) * l.s * 0.10 * (1 + u * 2), y, ww, Math.max(1, (h - y0) * 0.006 * (1 + u)), 0, 0, 6.3); g.fill(); } }); }
    /** 動かない所（空と山）は、一度だけ描いておく */
    function sora() { bg = D.createElement('canvas'); bg.width = w; bg.height = h; g = bg.getContext('2d'); var y0 = h * 0.62, q = g.createLinearGradient(0, 0, 0, y0); q.addColorStop(0, '#060814'); q.addColorStop(1, '#141c44'); g.fillStyle = q; g.fillRect(0, 0, w, h);
      g.fillStyle = '#0a0d22'; g.beginPath(); g.moveTo(0, y0); g.lineTo(0, h * 0.55); g.quadraticCurveTo(w * 0.12, h * 0.50, w * 0.24, h * 0.565); g.quadraticCurveTo(w * 0.36, h * 0.60, w * 0.47, h * 0.545); g.quadraticCurveTo(w * 0.60, h * 0.47, w * 0.70, h * 0.555); g.quadraticCurveTo(w * 0.84, h * 0.61, w, h * 0.54); g.lineTo(w, y0); g.fill(); }
    A.go = function (n) { A.mai = m = n; if (n === 2) k2 = 0; };
    A.tick = function (dt) {
      t += dt; var d = Math.min(1.5, G.devicePixelRatio || 1), W = Math.round(innerWidth * d), H = Math.round(innerHeight * d); if (cv.width !== W || cv.height !== H) { cv.width = W; cv.height = H; } w = W; h = H; if (!bg || bg.width !== W || bg.height !== H) sora(); g = cv.getContext('2d'); g.drawImage(bg, 0, 0); ST.forEach(function (s) { g.fillStyle = 'rgba(230,234,255,' + (0.35 + 0.25 * Math.sin(t * 1.2 + s[3])).toFixed(2) + ')'; g.beginPath(); g.arc(s[0] * w, s[1] * h, s[2] * h / 700, 0, 6.3); g.fill(); }); var y0 = h * 0.62;
      if (m === 1) { var x = w * 0.27, s = Math.min(h * 0.17, w * 0.235), b = Math.sin(t * 0.9) * h * 0.004, sw = Math.sin(t * 1.1) * 0.035; mizu(y0, [{ x: x, s: s * 0.42, a: 0.9, c: '255,190,104' }]); fune(x, y0 + b, s); hi(x, y0 - s * 1.62 + b, s, 1, 'o', 0.46); tou(x, y0 - s * 1.62 + b, s, 1, 'o', 'crane', sw, s * 0.9); }
      else { // 横の画面は 7 つ、縦の画面は 5 つ（7 つだと、かさなる）。灯籠は、綱（tuna）からつるす
        k2 = Math.min(1, k2 + dt / 3.2); var yoko = w >= h, xs = yoko ? [0.10, 0.225, 0.35, 0.5, 0.65, 0.775, 0.90] : [0.02, 0.24, 0.5, 0.76, 0.98], L = xs.map(function (u, i) { var big = i === xs.length >> 1, S = big ? Math.min(h * 0.225, w * 0.43) : Math.min(h * 0.145, w * 0.25), y = h * (0.30 + 0.018 * Math.sin(i * 2)), tuna = h * (0.20 + 0.09 * u * (1 - u)); return { x: u * w, y: y, l: y - tuna, S: S, s: S * 0.34, w: big, k: big ? k2 : 0.94, a: big ? k2 * 0.9 : 0.55, c: big ? '232,238,255' : '255,180,96', sw: Math.sin(t * 0.9 + i * 1.3) * 0.03 }; });
        mizu(y0, L); L.forEach(function (q) { hi(q.x, q.y, q.S, q.k, q.w ? 'w' : 'o', yoko ? 0.46 : 0.32); }); g.strokeStyle = 'rgba(20,14,24,.95)'; g.lineWidth = h * 0.006; g.beginPath(); g.moveTo(0, h * 0.20); g.quadraticCurveTo(w * 0.5, h * 0.245, w, h * 0.20); g.stroke(); L.forEach(function (q) { tou(q.x, q.y, q.S, q.k, q.w ? 'w' : 'o', q.w ? 'na' : '', q.sw, q.l); });
      }
    };
    function fune(x, y, s) { g.fillStyle = '#0a0812'; g.beginPath(); g.moveTo(x - s * 1.0, y - s * 0.56); g.quadraticCurveTo(x - s * 0.55, y - s * 0.02, x + s * 0.8, y + s * 0.02); g.lineTo(x + s * 3.4, y + s * 0.02); g.quadraticCurveTo(x + s * 4.1, y - s * 0.02, x + s * 4.5, y - s * 0.44); g.quadraticCurveTo(x + s * 3.4, y - s * 0.24, x + s * 1.6, y - s * 0.24); g.quadraticCurveTo(x - s * 0.1, y - s * 0.26, x - s * 1.0, y - s * 0.56); g.fill(); g.strokeStyle = '#0a0812'; g.lineWidth = s * 0.055; g.beginPath(); g.moveTo(x - s * 0.02, y - s * 0.1); g.lineTo(x - s * 0.02, y - s * 2.62); g.stroke(); g.strokeStyle = 'rgba(255,196,110,.55)'; g.lineWidth = s * 0.02; g.beginPath(); g.moveTo(x - s * 0.98, y - s * 0.55); g.quadraticCurveTo(x - s * 0.1, y - s * 0.27, x + s * 1.6, y - s * 0.25); g.stroke(); }
    return A;
  };
})(window);
