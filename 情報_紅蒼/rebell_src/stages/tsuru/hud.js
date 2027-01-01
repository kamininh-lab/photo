// 計器：命の灯・花札 3 枚・渡した数と千羽鶴・連・強敵・行き先のしるし・大きな声・遊びながらの声
//   var H = TSURU.newHud({ kind() いまの道具 }) ／ H.state(h) 毎コマの数（Boot.cs の Hud と同じ並び）／ H.tick(dt)
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document, KAN = '零一二三四五六七八九', KAO = { normal: [0, 0], smile: [1, 0], provoke: [2, 0], surprise: [3, 0], sad: [4, 0], angry: [0, 1], think: [1, 1], alert: [2, 1], shout: [3, 1], hurt: [4, 1], trouble: [0, 2], resolve: [1, 2], pray: [2, 2], relief: [3, 2], laugh: [4, 2], cry: [4, 0], blink: [2, 2] };
  function $(i) { return D.getElementById(i); }
  T.kan = function (n) { n = Math.round(n); if (!n) return KAN[0]; var s = '', a = [[1000, '千'], [100, '百'], [10, '十']], i, q; for (i = 0; i < 3; i++) { q = Math.floor(n / a[i][0]); if (q) s += (q > 1 ? KAN[q] : '') + a[i][1]; n %= a[i][0]; } return s + (n ? KAN[n] : ''); };
  T.setKao = function (el, n) { var p = KAO[n] || KAO.normal; if (el.__f === n) return; el.__f = n; el.style.backgroundPosition = p[0] * 25 + '% ' + p[1] * 50 + '%'; };
  /** 十二か月の札（1〜12）の、絵の場所 */
  T.setFuda = function (el, m) { el.style.backgroundPosition = (m - 1) % 6 * 20 + '% ' + Math.floor((m - 1) / 6) * 100 + '%'; };

  T.newHud = function (hook) {
    var remV = 0, remW = ''; function rem() { var k = innerWidth + 'x' + innerHeight; if (remW !== k) { remW = k; remV = parseFloat(getComputedStyle(D.documentElement).fontSize) || 16; } return remV; }
    var B = D.body, H = { count: 0 }, me = $('me'), hp = $('hp'), hpb = hp.querySelector('.b'), hpc = hp.querySelector('.c'), hi = $('hi'), fre = $('fre').firstChild, fu = [].slice.call(D.querySelectorAll('#te .fu')), koi = $('koi').querySelector('b'), num = $('cnt').querySelector('s'), hik = $('cnt').querySelector('u'), chain = $('chain'), cb = chain.querySelector('b'), boss = $('boss'), way = $('way'), wayb = way.querySelector('b'), ways = way.querySelector('svg'), deep = $('deep'), say = $('say'), sayi = say.firstChild, sayp = say.querySelector('p'), koe = $('koe'), toru = $('toru'), goal = $('goal'), tip = $('tip'), ato = $('ato');
    var lag = 1, blag = 1, face = { n: 'normal', t: 0 }, voice = null, combo = 0, big = 0, cardN = 0, tipOn = '', beat = 0, best = 0; H.names = { chi: '見習いの渡し守', wata: '名なしの渡し守', rusui: '留守居', mane: '先代の声', hito: '舟を待つ人', koe: '', ji: '' };
    function V(el, k, v) { var c = el.__v || (el.__v = {}); if (c[k] === v) return; c[k] = v; el.style.setProperty(k, v); }
    function C(el, k, on) { on = !!on; var c = el.__c || (el.__c = {}); if (c[k] === on) return; c[k] = on; el.classList.toggle(k, on); } H.cls = C;
    function X(el, s) { if (el.__t === s) return; el.__t = s; el.textContent = s; }
    function go(el, k, ms) { if (el.animate) el.animate(k, { duration: ms, easing: 'cubic-bezier(.2,.8,.3,1)' }); }
    [1, 8, 3].forEach(function (m, i) { T.setFuda(fu[i].children[0], m); T.setFuda(fu[i].children[1], m); });      // 松・月・桜
    // 千羽鶴。十人で、一羽。千で、ぜんぶうまる
    var gar = T.garland($('tsuru'), { cols: 8, rows: 13, top: 2, seed: 5, big: 1 }), garN = -1; function tsuru(n) { n = n >= 1000 ? 104 : Math.floor(n / 10); if (n !== garN || gar.want !== undefined) { garN = n; gar.want = undefined; gar.set(n); } } H.fit = function () { gar.fit(); };

    H.face = function (n, sec) { face.n = n; face.t = sec; };
    /** いま見せる数。h は Boot.Hud の 32 個 */
    H.state = function (h, dt) {
      var k = h[1] > 0 ? Math.max(0, Math.min(1, h[0] / h[1])) : 1, f = h[13], i, on; if (k > lag) lag = k; else lag += Math.max(-dt * 0.55, Math.min(0, k - lag)) * (lag - k > 0.02 ? 1 : 0.5); V(hpc, '--v', k.toFixed(3)); V(hpb, '--v', lag.toFixed(3)); V(hi, 'left', (k * 95 + 1.5).toFixed(1) + '%'); C(me, 'low', k < 0.30 && k > 0); C(me, 'sanko', h[4] >= 3);
      for (i = 0; i < 3; i++) { on = i < h[4]; C(fu[i], 'on', on); V(fu[i].children[1], '--v', on ? '1' : i === h[4] && h[3] > 0 ? Math.min(1, h[2] / h[3]).toFixed(2) : '0'); } X(koi, h[5] > 0 ? T.kan(h[5]) : ''); C(B, 'yakuok', h[4] > 0); if (h[4] !== cardN) { cardN = h[4]; if (tipOn === 'sanko') H.kind(); }
      var n = h[8]; if (n !== H.count) { var up = n - H.count; H.count = n; X(num, T.kan(n)); if (up > 0 && up < 200) go(hik, [{ opacity: Math.min(1, 0.5 + up * 0.06) }, { opacity: 0 }], 340); }
      tsuru(n);
      var c = h[6]; C(chain, 'on', c >= 5); if (c !== combo) { if (c >= 5) { X(cb, String(c)); C(chain, 'hi', c >= 40); C(chain, 'top', c >= 100); if (c > combo) go(cb, [{ transform: 'scale(1.20)' }, { transform: 'none' }], 130); } combo = c; if (c > best) best = c; } V(chain.lastChild, '--v', Math.max(0, Math.min(1, h[7] / 3.2)).toFixed(2));
      on = h[9] >= 0 && h[10] > 0; C(boss, 'on', on); if (on) { var b = Math.max(0, h[9]); if (b > blag) blag = b; else blag = Math.max(b, blag - dt * 0.30); X(boss.firstChild, h[10] === 2 ? H.names.rusui : H.names.wata); V(boss.querySelector('.c'), '--v', b.toFixed(3)); V(boss.querySelector('.b'), '--v', blag.toFixed(3)); V(boss.querySelector('.d'), '--p', Math.max(0, Math.min(1, h[23])).toFixed(2)); } else blag = 1;
      // 行き先。画面の外なら、ふちで向きをさす
      var d = h[18], foe = d >= 1000; if (foe) d -= 1000; on = d >= 0 && (foe ? d > 5 : d > 3.2); C(way, 'gone', !on); if (on) {
        var x = h[30], y = 1 - h[31], out = x < 0.06 || x > 0.94 || y < 0.12 || y > 0.86 || innerWidth > innerHeight && (1 - x) * innerWidth < 13 * rem() && y * innerHeight < 23 * rem(), a = 0; if (out) { var dx = x - 0.5, dy = y - 0.5, m = Math.max(Math.abs(dx) / 0.43, dy < 0 ? -dy / 0.34 : dy / 0.35, 1e-3); x = 0.5 + dx / m; y = 0.5 + dy / m; a = Math.atan2(dy * innerHeight, dx * innerWidth) * 57.3 + 90;
          // 右上の数、左上の顔と札、右下のボタンには、重ねない
          var W = innerWidth, V0 = innerHeight, R = rem(), px = x * W, py = y * V0, rr = W > V0 && (py < 23 * R || B.classList.contains('touch') && py > V0 - 18 * R) ? 19 * R : 4 * R; if (px > W - rr) px = W - rr; if (px < 25 * R && py < 18 * R) py = 18 * R; x = px / W; y = py / V0; }
        way.style.transform = 'translate(' + (x * innerWidth).toFixed(1) + 'px,' + (y * innerHeight).toFixed(1) + 'px)'; C(way, 'foe', foe); if (way.__o !== out) { way.__o = out; C(way, 'out', out); $('wayp').setAttribute('d', out ? 'M11 1 20 18 11 14 2 18Z' : 'M11 1 19 11 11 21 3 11Z'); } 
        // 向きは矢じりだけに付ける（外の枠に付けると、脈の動き @keyframes way が向きを打ち消し、字も横だおしになる）。歩数の字は、矢じりの内がわに、まっすぐ立てる
        a = Math.round(a); V(ways, 'transform', out ? 'rotate(' + a + 'deg)' : 'none'); V(wayb, '--x', out ? (-Math.sin(a / 57.3) * 2.5).toFixed(2) + 'rem' : '0rem'); V(wayb, '--y', out ? (Math.cos(a / 57.3) * 1.73).toFixed(2) + 'rem' : '1.73rem'); X(wayb, d > 5 ? Math.round(d / 0.8) + ' 歩' : '');
      }
      C(ato, 'l', h[28] < 0); C(ato, 'r', h[28] > 0); C(ato, 'b', h[29] > 0);
      // 暗さ：命が少ないとき、闇が近いとき、もの忘れの紙にさわったとき
      var q = Math.max(k < 0.34 ? (0.34 - k) * 2.2 : 0, h[25] < 14 ? (14 - h[25]) / 14 * 0.95 : 0, h[24] > 0 ? 0.55 : 0); if (q > 0.05 && k < 0.34) { beat += dt * 7.4; q *= 0.86 + 0.14 * Math.sin(beat); } V(deep, 'opacity', q.toFixed(2));
      // 左上の顔（原画の表情）
      if (face.t > 0) face.t -= dt; var e = face.t > 0 ? face.n : f & 4 ? 'hurt' : h[26] >= 0 ? 'shout' : k < 0.30 ? 'trouble' : h[4] >= 3 ? 'resolve' : c >= 60 ? 'laugh' : c >= 20 ? 'provoke' : h[21] > 0 ? 'alert' : 'normal'; T.setKao(fre, e);
    };
    H.hurt = function () { H.face('hurt', 0.8); go(me, [{ transform: 'translateX(-.5rem)' }, { transform: 'translateX(.4rem)' }, { transform: 'none' }], 300); };
    /** 札を 1 枚得た：絵が大きく出て、手もとへ飛ぶ */
    H.card = function (i) { var e = D.createElement('i'), m = [1, 8, 3][i]; T.setFuda(e, m); e.style.setProperty('--x', i * 3.92 + 'rem'); toru.appendChild(e); setTimeout(function () { e.remove(); go(fu[i], [{ transform: 'scale(1.7) rotate(-9deg)', filter: 'brightness(2.4)' }, { transform: 'translateY(-.24rem)', filter: 'none' }], 420); }, 700); };
    /** 大きな声（役の名など）。k = '' 朱、'kin' 金、'sm' 小さく左に */
    H.call = function (s, k) { var e = D.createElement('div'); e.className = 'tate ' + (k || '') + (s.length > 4 ? ' na' : ''); e.textContent = s; if (!/sm/.test(k || '')) [].slice.call(koe.children).forEach(function (o) { if (!/sm/.test(o.className)) o.remove(); }); else { var i, n = 0, u = [].map.call(koe.children, function (o) { return o.__i; }); while (u.indexOf(n) >= 0) n++; if (n > 2) { koe.firstChild.remove(); n = 0; } e.__i = n; e.style.left = 'calc(12% + ' + n * 4.7 + 'rem)'; } koe.appendChild(e); setTimeout(function () { e.remove(); }, 1300); };

    // ---- 目あて・手ほどき ----
    H.goal = function (s) { if (s) X(goal, s); var was = goal.__on; goal.__on = !!s; C(goal, 'on', !!s); if (s && goal.__s !== s) { goal.classList.remove('new'); void goal.offsetWidth; goal.classList.add('new'); } goal.__s = s; return was; };
    function key(a) { var q = { light: ['J', 'X', '札'], heavy: ['K', 'Y', '大札'], dodge: ['L', 'A', '身かわし'], yaku: ['I', 'B', '役'], lock: ['U', 'RB', ''] }[a], k = hook.kind(); return '<kbd>' + q[k === 'pad' ? 1 : k === 'touch' ? 2 : 0] + '</kbd>'; } H.key = key;
    var TIPS = { light: function () { return key('light') + '札で打つ。つづけて押すと、つながる'; }, heavy: function () { return key('heavy') + '大札。' + key('light') + 'のあとに押すと、技がかわる'; }, dodge: function () { return key('dodge') + '身かわし。光ったしゅんかんなら、時がゆっくりになる'; }, yaku: function () { return '札がそろった。' + key('yaku') + 'で、役を打つ'; }, sanko: function () { return cardN >= 3 ? '札が三枚。' + key('yaku') + 'で、三光' : '霊を打って、札をためる。三枚そろえば、三光'; }, dash: function () { return '走りながら' + key('dodge') + 'で、しばらく速く走れる'; }, nocard: function () { return '札が、まだない。霊を打って、札をためる'; }, kuzusu: function () { return '軽い札は、受けられる。' + key('heavy') + 'の大札で、守りをくずす'; }, kaesu: function () { return '鶴が来る。' + key('yaku') + 'で、役を打って返す'; } };
    var tipN = 0; H.tip = function (id, s) { if (id === 'off' || id === '' || id === 'hold') { C(tip, 'on', false); tipOn = ''; return; } tipOn = id; tip.innerHTML = s ? s.replace(/[&<>]/g, '') : TIPS[id] ? TIPS[id]() : ''; tip.__s = s; C(tip, 'on', !!tip.innerHTML); var me = tipN = (tipN || 0) + 1; if (/^(nocard|dash|kuzusu|kaesu)$/.test(id) || s) setTimeout(function () { if (tipN === me) H.tip(''); }, id === 'nocard' ? 2200 : id === 'kaesu' ? 4200 : id === 'kuzusu' ? 6000 : 9000); };
    H.kind = function () { if (tipOn && !tip.__s && TIPS[tipOn]) tip.innerHTML = TIPS[tipOn](); };

    // ---- 遊びながらの声（遊びは止めない） ----
    H.voice = function (who, f, s) { voice = { t: 1.5 + s.length * 0.105 }; say.className = 'hud on' + (/^(koe|rusui|mane)$/.test(who) ? ' koe ' + who : ''); say.__c = null; sayi.className = who === 'wata' ? 'wata' + (H.torn ? ' torn' : '') : ''; if (who === 'chi') { sayi.__f = null; T.setKao(sayi, f); H.face(f || 'normal', voice.t); } X(sayp, ''); sayp.innerHTML = ''; s.split('\n').forEach(function (l, i) { if (i) sayp.appendChild(D.createElement('br')); sayp.appendChild(D.createTextNode(l)); }); sayp.__t = null; return voice.t; };
    H.hush = function () { voice = null; say.classList.remove('on'); };
    H.tick = function (dt) { if (voice && (voice.t -= dt) <= 0) H.hush(); };
    H.clear = function () { H.hush(); H.goal(''); H.tip(''); koe.textContent = ''; toru.textContent = ''; combo = 0; best = 0; lag = blag = 1; };
    var ttlAt = -1e9; H.titled = function () { return performance.now() - ttlAt < 4600; };
    H.title = function (s) { ttlAt = performance.now(); var e = $('ttl'); e.classList.remove('on'); void e.offsetWidth; e.innerHTML = ''; var p = D.createElement('span'); p.textContent = s; e.appendChild(p); e.classList.add('on'); };
    return H;
  };
})(window);
