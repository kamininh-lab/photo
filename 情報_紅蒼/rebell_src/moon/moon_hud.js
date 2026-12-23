// 志布志「紅い月へ」: 画面の表示。計器・無線・区間の名前・カットイン・指のボタン・会話・メニュー・分かれ道・結果
//   var H = M.newHud(#ui, { input, sfx })。大きさは H.size()、毎コマ H.play(S, dt)、起きたことは H.event(e, S)、無線は H.say(id)
//   会話: H.story(pages, { ev, end }) → H.storyStep(dt)。板: H.menu({...}) → H.panelStep(dt)。右下のすみは、本体の「×」のために空けておく
(function (root) {
  'use strict';
  var M = root.MOON, doc = root.document, clamp = M.clamp, lerp = M.lerp;
  var CHN = { k: { who: 'kurenai', n: '紅', w: '紅の砲　かたい敵に強い' }, a: { who: 'aoi', n: '蒼', w: '蒼の光弾　速い敵に強い' } };
  // 顔や絵は、はじめに 1 回だけ Blob に直して使う
  var urls = {}; function url(d) { if (!d) return ''; if (urls[d.length + d.slice(-24)]) return urls[d.length + d.slice(-24)]; var i = d.indexOf(','), b, a, n, u = d; try { b = root.atob(d.slice(i + 1)); a = new Uint8Array(b.length); for (n = 0; n < b.length; n++) a[n] = b.charCodeAt(n); u = root.URL.createObjectURL(new root.Blob([a], { type: d.slice(5, d.indexOf(';')) })); } catch (e) { } urls[d.length + d.slice(-24)] = u; return u; }
  function img(d) { return 'url("' + url(d) + '")'; }
  function h(tag, cls, par, txt) { var e = doc.createElement(tag); if (cls) e.className = cls; if (txt !== undefined) e.textContent = txt; if (par) par.appendChild(e); return e; }
  function put(e, s) { if (e._t !== s) { e._t = s; e.textContent = s; } }
  function cls(e, c, on) { var k = '_c' + c; on = !!on; if (e[k] !== on) { e[k] = on; e.classList.toggle(c, on); } }
  function sx(e, v) { v = Math.round(clamp(v, 0, 1) * 1000) / 1000; if (e._x !== v) { e._x = v; e.style.transform = 'scaleX(' + v + ')'; } }
  function op(e, v) { v = Math.round(v * 100) / 100; if (e._o !== v) { e._o = v; e.style.opacity = v; } }
  function comma(n) { return String(Math.round(n)).replace(/\B(?=(\d{3})+$)/g, ','); }
  function again(e) { e.style.animation = 'none'; void e.offsetWidth; e.style.animation = ''; }
  M.clock = function (s) { s = Math.round(s); return Math.floor(s / 60) + ' 分 ' + ('0' + s % 60).slice(-2) + ' 秒'; };

  // 右下の線に出す「いまの所」。p = 地球 0 〜 月 1
  M.where = function (S) {
    var a = S.adv, u; if (S.id === 'bay') { if (a < 2760) return { t: '高度', v: String(Math.max(1, Math.round(S.alt))), u: 'm', p: 0 }; if (a < 5430) { u = Math.pow(200, (a - 2760) / 2670) * 60; return u < 1000 ? { t: '高度', v: comma(Math.round(u / 10) * 10), u: 'm', p: 0.01 } : { t: '高度', v: (u / 1000).toFixed(1), u: 'km', p: 0.02 }; } u = a < 5960 ? 12 * Math.pow(8.33, (a - 5430) / 530) : lerp(100, 400, clamp((a - 5960) / 460, 0, 1)); return { t: '高度', v: String(Math.round(u)), u: 'km', p: 0.03 + 0.05 * clamp((a - 5430) / 990, 0, 1) }; }
    if (S.id === 'run') { u = clamp(a / 13400, 0, 1); return { t: '月まで', v: lerp(38, 31.2, u).toFixed(1), u: '万 km', p: lerp(0.08, 0.19, u) }; } if (S.id === 'fleet') return { t: '月まで', v: '31.2', u: '万 km', p: 0.19 }; if (S.id === 'belt' || S.id === 'light') { u = clamp(a / (S.id === 'belt' ? 5080 : 7300), 0, 1); return { t: '月まで', v: (lerp(31.2, 0.9, u)).toFixed(1), u: '万 km', p: lerp(0.19, 0.9, u) }; }
    if (S.id === 'valley') return { t: '要塞の奥まで', v: (Math.max(0, 7400 - a) / 100).toFixed(1), u: 'km', p: 0.97 }; if (S.id === 'core') return { t: '月面要塞　炉の間', v: '', u: '', p: 1 }; if (S.id === 'escape') return a < 3560 ? { t: '出口まで', v: comma(Math.max(0, 3560 - a) * 2), u: 'm', p: 1 } : { t: '脱出', v: '', u: '', p: 0.98 }; return { t: '', v: '', u: '', p: 0 };
  };

  M.newHud = function (el, o) {
    o = o || {}; var I = o.input, H = { el: el, talking: false, panel: null }, sfx = o.sfx || function () { };
    el.innerHTML = '';
    var vig = h('div', 'vig', el), hud = h('div', 'hud off', el);
    // ---- 左上: バリア・加速・交錯・修理
    var st = h('div', 'st', hud), fc = h('div', 'fc', st); h('b', '', fc); var fk = h('i', '', fc), fa = h('i', 'bk', fc), nm = h('div', 'nm', st), nmB = h('b', '', nm), nmS = h('span', '', nm);
    var hpb = h('div', 'bar hpb', st), hpU = h('u', '', hpb), hpI = h('i', '', hpb), hn = h('div', 'hn n', st), hnV = h('span', '', hn, '100'); h('small', '', hn, 'バリア');
    var bsb = h('div', 'bar bsb', st), bsI = h('i', '', bsb), b1 = h('div', 'lb b1', st), cxb = h('div', 'bar cxb', st), cxI = h('i', '', cxb), b2 = h('div', 'lb b2', st), kt = h('div', 'kt', st), kS = h('small', '', kt, '修理'), kI = [h('i', '', kt), h('i', '', kt), h('i', '', kt)], kK = h('kbd', '', kt); b1.style.top = '5.3em'; b2.style.top = '7.35em'; b1.style.left = '21.6em'; b2.style.left = '21.2em';
    var flb = h('div', 'bar flb', st), flI = h('i', '', flb), b3 = h('div', 'lb b3', st), gz = null;      // いきおい（すれすれで たまる。たまるほど速い）
    // ---- 右上: 得点・かけら
    var sc = h('div', 'sc', hud), sp = h('div', '', sc); h('small', '', sp, '得点'); var pt = h('span', 'pt n', sp, '0'), fr = h('div', 'fr', sc); h('small', '', fr, '光のかけら'); var fI = [], i; for (i = 0; i < 12; i++) fI.push(h('i', i === 7 ? 'm8' : '', fr)); var fr2 = h('div', 'fr2', sc), pp = h('div', 'pp', hud), ch = h('div', 'ch off', hud), chB = h('b', 'n', ch); h('span', '', ch, '連続');
    // ---- ボス・距離・操作の手引き
    var bs = h('div', 'bs off', hud), bn = h('div', 'nm', bs), bnS = h('small', '', bn), bnN = h('span', '', bn), bnE = h('em', 'no', bn, '装甲がゆるんでいる'), sg = h('div', 'sg', bs), segs = [], bossO = null;
    var ds = h('div', 'ds', hud), dt = h('div', 't', ds), dT = h('span', '', dt), dV = h('b', 'n', dt), dU = h('span', '', dt), dl = h('div', 'l', ds); h('i', 'e', dl); h('i', 'm', dl); var dS = h('i', 's', dl), kh = h('div', 'kh off', hud), khS = [];
    // ---- 無線
    var rd = h('div', 'rd off', el), rF = h('div', 'fp', rd), rT = h('div', 'tb', rd), rN = h('div', 'nm', rT), rNn = h('span', '', rN), wv = h('div', 'wv', rN), rX = h('div', 'tx', rT); for (i = 0; i < 9; i++) h('i', '', wv).style.animationDelay = -(i * 0.137 % 0.42) + 's';
    var tt = h('div', 'tt no', el), ttN = h('div', 'no', tt); ttN.classList.remove('no'); ttN.className = 'no2 no_'; ttN.className = 'num'; var ttM = h('div', 'nm', tt); h('div', 'ln', tt); var ttS = h('div', 'sb', tt), wn = h('div', 'wn no', el), wnB = h('b', '', wn, '警告'), wnS = h('span', '', wn), ci = h('div', 'ci no', el), tc = h('div', 'tc no', el), sy = h('div', 'sy no', el), pn = null, ld = h('div', 'ld no', el), ms = h('div', 'ms off', el);
    void wnB;

    // ---------------------------------------------------------------- 大きさ
    H.size = function () { var w = root.innerWidth, k = root.innerHeight, p = w / k < 1, t = I && I.mode === 'touch', u = p ? w / 760 : Math.min(w / 1280, k / 720); u = clamp(u, t || w < 900 ? 0.72 : 0.66, 2.4); el.style.fontSize = (16 * u).toFixed(2) + 'px'; H.u = u; var nar = p && w / (16 * u) < 42; el.classList.toggle('nar', nar); el.classList.toggle('slim', !p && !!t && w / (16 * u) < 66); if (M.scene) { M.scene.u = u * Math.min(root.devicePixelRatio || 1, 2); M.scene.radY = p ? 342 : 100; } fitPn(); };
    // ---------------------------------------------------------------- キーの名前（鍵盤・パッド・指で変わる）
    H.mode = function () {
      var m = I.mode, t = m === 'touch'; cls(el, 'touch', t); tc.classList.toggle('no', !t || !H.on); kK.textContent = I.cap('kit'); kK.classList.toggle('no', t); b1.innerHTML = ''; b1.textContent = '加速'; b2._k = null; if (M.scene) M.scene.touch = t; hints(); H.size(); if (H.panel && H.panel.relabel) H.panel.relabel(); if (nxB) nxB.textContent = I.cap('ok');
    };
    function hints() { var w = kh._v; kh.innerHTML = ''; khS = []; if (I.mode === 'touch') return; [['move', '動く'], ['fire', '撃つ'], ['chg', 'ためる'], ['roll', '回転（弾をはじく）'], ['boost', '加速'], ['brake', '減速'], ['swap', '紅と蒼の交代'], ['cross', '紅蒼交錯'], ['kit', '修理']].forEach(function (q) { var s = h('span', '', kh); h('kbd', '', s, I.cap(q[0])); s.appendChild(doc.createTextNode(q[1])); s._a = q[0]; if (w && w[q[0]]) s.className = 'on'; khS.push(s); }); }

    // ---------------------------------------------------------------- 区間のはじめ
    var T = { ghost: 100, pts: 0, face: null, fT: 0, hintT: 0, seen: {} }, RD = M.newRadio(), rc = null;
    H.begin = function (S, sec) {
      H.on = true; tt.classList.remove('off'); wn.classList.remove('off'); hud.classList.remove('off'); pp.innerHTML = ''; bossO = null; bs.classList.add('off'); T.ghost = S.P.hp; T.pts = S.run.score; T.fT = 0; RD.clear(); rc = null; rd.classList.add('off'); T.jo = 0; cls(st, 'jolt', false); near(null); T.hintT = S.id === 'bay' ? 34 : S.id === 'fleet' ? 12 : 0; if (S.id === 'bay') kh._v = {}; H.mode(); if (sec) H.title(sec);
    };
    H.title = function (q) { ttN.className = 'num'; put(ttN, q.act || (q.no ? '区間 ' + q.no : '最後のひと飛び')); put(ttM, q.name); put(ttS, q.sub); tt.classList.add('no'); void tt.offsetWidth; tt.classList.remove('no'); root.clearTimeout(tt._h); tt._h = root.setTimeout(function () { tt.classList.add('no'); }, 3900); };
    H.end = function () { H.on = false; hud.classList.add('off'); tc.classList.add('no'); op(vig, 0); wn.classList.add('no'); tt.classList.add('no'); RD.clear(); rc = null; rd.classList.add('off'); };
    H.show = function (v) { H.on = v; tt.classList.toggle('off', !v); wn.classList.toggle('off', !v); hud.classList.toggle('off', !v); tc.classList.toggle('no', !v || I.mode !== 'touch'); if (!v) rd.classList.add('off'); else if (rc) rd.classList.remove('off'); };

    // ---------------------------------------------------------------- 毎コマ
    H.play = function (S, dt) {
      var P = S.P, q = CHN[P.ch], lo = P.hp < 30 && !S.over, r = S.run, v, i;
      if (T.ch !== P.ch) { T.ch = P.ch; el.classList.toggle('a', P.ch === 'a'); fk.className = P.ch === 'k' ? '' : 'bk'; fa.className = P.ch === 'a' ? '' : 'bk'; put(nmB, q.n); put(nmS, q.w); }
      if (T.jo > 0) { T.jo -= dt; if (T.jo <= 0) cls(st, 'jolt', false); } v = S.mode === 'rail' && S.base > 0; cls(flb, 'off', !v); cls(b3, 'off', !v); if (v) { sx(flI, S.flow || 0); cls(flb, 'max', S.flow > 0.97); put(b3, 'いきおい　×' + (S.v / S.base).toFixed(2)); cls(b3, 'ng', S.v < S.base * 0.85); }
      T.fT -= dt; if (P.flash > 0.6 && T.fT < 0.7) T.fT = 0.7; var m = T.fT > 0 ? 'surprise' : lo ? 'bad' : P.crossT > 0 ? 'joy' : ''; if (T.face !== m) { T.face = m; fk.style.backgroundImage = img(M.FACE['kurenai_' + (m === 'bad' ? 'regret' : m === 'joy' ? 'cheer' : m || 'resolve')]); fa.style.backgroundImage = img(M.FACE['aoi_' + (m === 'bad' ? 'sad' : m === 'joy' ? 'smile' : m || 'cool')]); }
      if (P.hp > T.ghost) T.ghost = P.hp; else if (P.flash < 0.35) T.ghost = Math.max(P.hp, T.ghost - 60 * dt); sx(hpI, P.hp / 100); sx(hpU, T.ghost / 100); put(hnV, String(Math.ceil(P.hp))); cls(hpb, 'lo', lo); sx(bsI, P.bst / 100); cls(bsb, 'hot', P.hot); put(b1, P.hot ? '冷ましている' : '加速'); sx(cxI, P.cross / 100);
      v = P.cross >= 100; cls(cxb, 'ok', v); cls(b2, 'ok', v); if (b2._k !== v) { b2._k = v; b2.innerHTML = ''; b2.appendChild(doc.createTextNode(v ? '紅蒼交錯 できる' : '紅蒼交錯')); if (v && I.mode !== 'touch') h('kbd', '', b2, I.cap('cross')); if (tcB.cross) tcB.cross.classList.toggle('rdy', v); } for (i = 0; i < 3; i++) cls(kI[i], 'on', i < P.kits);
      v = r.score + S.score; T.pts = v - T.pts < 2 ? v : T.pts + (v - T.pts) * Math.min(1, dt * 9); put(pt, comma(T.pts)); v = S.frags(); for (i = 0; i < 12; i++) cls(fI[i], 'on', i < v); put(fr2, S.id === 'bay' || S.id === 'run' || S.id === 'fleet' ? (v >= 8 ? '青い道が ひらいた' : 'あと ' + (8 - v) + ' こで 青い道がひらく') : ''); v = S.chain >= 5 && !S.over; cls(ch, 'off', !v); if (v) put(chB, String(S.chain));
      op(vig, S.over ? 0 : Math.max(P.flash * 0.85, lo ? 0.34 + 0.2 * Math.sin(S.t * 6) : 0)); var big = S.act === 2 && S.hl && S.hl[0]; boss(big || S.boss || S.foe, dt); tactical(S); cls(hud, 'cine', S.shot3);
      var w = M.where(S); put(dT, w.t); put(dV, w.v); put(dU, w.u); v = Math.round((0.6 + w.p * 15.7) * 100) / 100; if (I.mode === 'touch') v *= 0.82; if (dS._l !== v) { dS._l = v; dS.style.left = v + 'em'; } if (T.hintT > 0) { T.hintT -= dt; if (S.boss || S.over) T.hintT = 0; } cls(kh, 'off', T.hintT <= 0); radio(dt);
    };
    H.used = function (i) { if (T.hintT <= 0) return; var v = kh._v = kh._v || {}, n = 0; khS.forEach(function (s) { var a = s._a, on = a === 'move' ? i.x || i.y : a === 'cross' || a === 'kit' ? 0 : i[a]; if (on && !v[a]) { v[a] = 1; s.className = 'on'; } if (v[a]) n++; }); if (n >= 7 && T.hintT > 5) T.hintT = 5; };
    var order=h('div','combatOrder no',bs), objective=h('b','',order), escort=h('span','',order);
    var scope=h('div','farScope no',hud);
    // 戦況の帯（青 = 味方、赤 = 帝国）と、ねらわれている味方の船（② の三つの幕）
    var war = h('div', 'war no', bs); h('small', '', war, '戦況'); var warB = h('div', 'wb', war), warI = h('i', '', warB), warN = h('span', '', war), gl = h('div', 'guardLine no', bs), glB = h('b', '', gl), glH = h('div', 'gb', gl), glI = h('i', '', glH), glN = h('span', '', gl), warV = 0;
    function acts(S, compact) {      // いまの幕の目標
      var H2 = S.hl && S.hl[0], n; if (S.act === 1) { n = S.relLeft(); return S.actT < 9 ? '敵の艦隊へ 接近中' : (compact ? '光を送る艦 ×' : '盾に光を送る巡洋艦　残り ') + n; } if (!H2) return ''; n = H2.left(); return H2.dead ? '撃沈' : H2.stage === 0 ? (compact ? '砲 ×' : '砲　残り ') + n : H2.stage === 1 ? (compact ? 'エンジン ×' : 'うしろのエンジン　残り ') + n : '艦橋を ねらえ';
    }
    function battle(S, live) {
      var on = live && S.act, g = on && S.guard; cls(bs, 'tl', !tt.classList.contains('no')); cls(hud, 'mid', !tt.classList.contains('no') || !wn.classList.contains('no')); cls(hud, 'wz', on); cls(war, 'no', !on); cls(gl, 'no', !g); cls(bs, 'gd', !!g); if (!on) return; warV += (S.war - warV) * 0.12; sx(warI, warV); put(warN, '味方 ' + S.alive() + ' 隻'); if (g) { put(glB, g.w.name + 'が、あぶない！'); put(glN, 'ねらう敵 ' + g.n); sx(glI, g.w.hp); }
    }
    function tactical(S){
      var target=S.aim;
      var locked=target&&target.far&&!target.dead&&!S.over;
      cls(scope,'no',!locked);
      cls(wn,'brief',S.id==='fleet'&&(locked||S.t-S.lastSunk<2.4));
      if(locked)put(scope,'対艦  ◆  '+target.name+'  '+Math.ceil(target.hp/target.mhp*100)+'%');
      var b=S.boss,live=S.id==='fleet'&&b&&b.id==='cetus'&&!b.dead&&!S.over;
      cls(order,'no',!live); cls(bs,'flagship',!!live); battle(S, live);
      if(!live)return;
      var guards=0, threat=0;
      for(var j=0;j<S.en.length;j++){
        var e=S.en[j];
        if(e.dead||e.gone)continue;
        if(e.k==='escort')guards++;
        if(e.k==='missile'&&Math.hypot(e.x-S.P.x,e.y-S.P.y,e.z-S.P.z)<125)threat++;
      }
      var n=b.gens.filter(function(g){return !g.dead;}).length;
      var compact=root.innerWidth/(16*H.u)<73;
      put(objective,S.act&&S.act<3?acts(S,compact):n?(compact?'盾発生機 ×':'甲板の盾発生機　残り ')+n:(compact?'炉 ':'艦底の炉　')+(b.core.on?'攻撃可能':'開放中'));
      put(escort,threat?(compact?'▲ 接近 ×':'▲ ミサイル接近 ×')+threat:(compact?'護衛 ×'+guards:'護衛艦　'+guards+' 隻'));
      cls(order,'exposed',!n); cls(escort,'incoming',!!threat);
    }
    function boss(B, dt) {
      if (B !== bossO) { bossO = B; bs.classList.toggle('off', !B); if (B) { sg.innerHTML = ''; segs = []; put(bnS, B.sub); put(bnN, B.name); } } if (!B) return; if (segs.length !== B.need.length) { sg.innerHTML = ''; segs = B.need.map(function (e) { var s = h('s', '', sg); s.style.flex = '' + Math.max(0.35, Math.sqrt(e.mhp / 200)); return { e: e, s: s, u: h('u', '', s), i: h('i', '', s), g: 1 }; }); }
      segs.forEach(function (q) { var r = q.e.dead || q.e.gone ? 0 : q.e.hp / q.e.mhp; q.g = Math.max(r, q.g - dt * 0.5); sx(q.i, r); sx(q.u, q.g); cls(q.s, 'sh', r > 0 && !q.e.on); }); var wk = B.wk > 1.04 && !B.dead; cls(bnE, 'no', !wk); cls(bs, 'wk', wk);
    }

    // ---------------------------------------------------------------- 知らせ
    H.pop = function (t, p, c) { var e = h('p', c || '', pp, t); if (p) h('b', 'n', e, '+' + comma(p)); while (pp.children.length > 5) pp.removeChild(pp.firstChild); root.setTimeout(function () { if (e.parentNode) e.parentNode.removeChild(e); }, 1900); return e; };
    // すれすれの知らせ: ぬけた側に、続けた数と点
    function near(e) { if (gz && gz.parentNode) gz.parentNode.removeChild(gz); gz = null; if (!e) return; var g = gz = h('div', 'gz' + (e.side < 0 ? ' l' : '') + (e.roll ? ' rl' : ''), hud); g.style.fontSize = (1.08 + 0.05 * Math.min(10, e.n)).toFixed(2) + 'em'; h('span', '', g, e.roll ? '回転で すれすれ' : 'すれすれ'); if (e.n > 1) h('b', 'n', g, '×' + e.n); h('em', 'n', g, '+' + comma(e.pts)); root.setTimeout(function () { if (gz === g) near(null); }, 1000); }
    H.toast = function (t, s) { put(ms, t); ms.classList.remove('off'); root.clearTimeout(ms._h); ms._h = root.setTimeout(function () { ms.classList.add('off'); }, (s || 1.6) * 1000); };
    H.warn = function (a, b) { put(wnS, b ? a + '　' + b : a); wn.classList.add('no'); void wn.offsetWidth; wn.classList.remove('no'); root.clearTimeout(wn._h); wn._h = root.setTimeout(function () { wn.classList.add('no'); }, 3000); };
    var WHO = { saki: '咲', hina: 'ひなた' }, ACT = { 1: '盾に光を送る巡洋艦を、しずめよう', 2: 'ゲリュオンの砲を、近くから撃とう', 3: '旗艦ケートスの盾を消して、炉を撃て' };
    H.event = function (e, S) {
      var k = e.k; if (k === 'say' && e.id === 'slowtip') { T.hintT = 10; kh._v = {}; } if (k === 'graze') near(e); else if (k === 'reel') { if (e.s > 0.7) { T.fT = 0.95; T.jo = 0.5; cls(st, 'jolt', false); void st.offsetWidth; cls(st, 'jolt', true); } } else if (k === 'sunk' && e.by === 'al') H.pop('味方が ' + e.name + 'を撃沈', 0, 'h'); else if (k === 'snap') H.pop('味方が 巡洋艦を撃沈', 0, 'h'); else if(k==='sunk'){
        var log=T.siege;
        if(log&&log.sim===S&&S.t-log.at<.38&&log.row.parentNode){
          log.pts+=e.pts;
          log.row.firstChild.nodeValue='艦隊同時撃沈　'+(++log.count)+' 隻';
          log.row.lastChild.textContent='+'+comma(log.pts);
        }else T.siege={sim:S,at:S.t,count:1,pts:e.pts,row:H.pop(e.name+' 撃沈　'+e.n+' 隻目',e.pts,'f')};
      } else if (k === 'say') H.say(e.id); else if (k === 'boss' || k === 'foe') H.warn(e.sub, e.name); else if (k === 'multi') { var u = T.mu; if (u && S.t - u.t < 0.6 && e.n === u.n + 1 && u.e.parentNode) { u.n = e.n; u.t = S.t; u.s += e.n * 100; u.e.firstChild.nodeValue = 'まとめて ' + e.n + ' 体'; u.e.lastChild.textContent = '+' + comma(u.s); } else T.mu = { n: e.n, t: S.t, s: e.n * 100, e: H.pop('まとめて ' + e.n + ' 体', e.n * 100) }; } else if (k === 'wipe') { if (e.n > 2) H.pop('編隊を ぜんぶ撃破', e.n * 100); } else if (k === 'refl') { if (S.t - (T.rf || -9) > 0.5) { T.rf = S.t; H.pop('はじき返し'); } }
      else if (k === 'frag') H.pop('光のかけら ' + e.n + ' / 12', 500, 'f'); else if (k === 'fragback') H.pop('かけらを取り返した', 0, 'f'); else if (k === 'stolen') H.pop('かけらを取られた！'); else if (k === 'getkit') H.pop('修理キット', 0, 'h'); else if (k === 'heal') H.pop('バリア回復', 0, 'h'); else if (k === 'getcross') H.pop('紅蒼交錯の光'); else if (k === 'saved') H.pop(WHO[e.who] + 'を助けた', 1500, 'h');
      else if (k === 'ring') H.pop(e.n + ' こめの輪', Math.min(10, e.n) * 60); else if (k === 'acro') H.pop(e.w === 'loop' ? '宙返り' : 'Uターン'); else if (k === 'gen') H.pop(e.n ? '発生機　あと ' + e.n + ' つ' : '発生機　ぜんぶ停止'); else if (k === 'cross') H.cut('cross'); else if (k === 'shielddown') H.warn('敵の盾が消えた', '船の下の炉をねらえ');
      else if (k === 'act') H.title({ act: M.ACTN(e.n), name: e.name, sub: ACT[e.n] }); else if (k === 'relay') H.pop(e.n ? '盾への光　あと ' + e.n + ' 本' : '盾への光は、もう無い', 0, 'f'); else if (k === 'guarded') H.pop(e.name + 'を守った', 1000, 'h'); else if (k === 'allydown') H.pop(e.name + 'が しずんだ'); else if (k === 'fill') H.pop('敵の増援　' + e.n + ' 隻'); else if (k === 'allyhurt') H.pop(e.name + 'が 傷ついた'); else if (k === 'fishsaved') H.pop('トビウオを助けた', 300, 'h'); else if (k === 'stage') H.pop(e.n === 1 ? '砲を ぜんぶ止めた' : 'エンジンを 止めた', 0, 'f'); else if (k === 'hullbreak') { if (e.by === 'al') H.pop('みんなで ' + e.name + 'を止めた', 0, 'h'); else H.pop((e.id === 'geryon' ? e.sub + ' ' : '') + e.name + ' 撃沈', e.pts, 'f'); }
    };
    // ---- 無線: 順番と長さは moon_talk.js の M.newRadio（急ぎの一声は前へ割りこむ）。ここは出すだけ
    H.say = function (id) { RD.push(id); };
    H.radioBusy = function () { return RD.busy(); };
    function radio(dt) {
      var q = RD.step(dt), l, w; if (q) { l = q.l; w = M.WHO[l[0]]; rc = { s: l[2] + (l[3] ? '\n' + l[3] : ''), n: 0 }; rd.style.setProperty('--rc', w.c); rF.style.backgroundImage = img(M.FACE[l[0] + '_' + l[1]]); put(rNn, w.name); put(rX, ''); op(wv, 1); rd.classList.remove('off'); sfx('radio'); return; }
      if (!rc) return; if (!RD.cur) { rc = null; if (!RD.q.length) rd.classList.add('off'); return; } if (rc.n < rc.s.length) { rc.n = Math.min(rc.s.length, Math.floor(RD.cur.t * 46)); put(rX, rc.s.slice(0, rc.n)); if (rc.n >= rc.s.length) op(wv, 0.25); }
    }
    // ---- カットイン
    H.cut = function (n) { ci.innerHTML = ''; if (n === 'cross') { h('div', 'h k', ci).style.backgroundImage = img(M.CUT.kurenai); h('div', 'h a', ci).style.backgroundImage = img(M.CUT.aoi); h('div', 'w', ci, '紅蒼交錯'); } else h('div', 'm', ci).style.backgroundImage = img(M.CUT[n]); ci.classList.remove('no'); root.clearTimeout(ci._h); ci._h = root.setTimeout(function () { ci.classList.add('no'); ci.innerHTML = ''; }, n === 'cross' ? 950 : 1900); };

    // ---------------------------------------------------------------- 指のボタン
    var tcB = {}, pad = h('div', 'pad', tc), k1 = h('div', 'sk1 no', tc), k2 = h('div', 'sk2 no', tc), pid = null, px = 0, py = 0;
    [['chg', 'ため'], ['roll', '回転'], ['boost', '加速'], ['brake', '減速'], ['swap', '交代'], ['cross', '交錯'], ['kit', '修理'], ['pz', 'Ⅱ']].forEach(function (q) {
      var b = tcB[q[0]] = h('button', q[0], tc, q[1]); b.type = 'button'; function up(e) { if (e) e.preventDefault(); b.classList.remove('on'); if (q[0] !== 'pz') I.touchBtn(q[0], false); } b.addEventListener('pointerdown', function (e) { e.preventDefault(); try { b.setPointerCapture(e.pointerId); } catch (x) { } b.classList.add('on'); if (q[0] === 'pz') { if (H.onPause) H.onPause(); } else I.touchBtn(q[0], true); }); b.addEventListener('pointerup', up); b.addEventListener('pointercancel', up); b.addEventListener('lostpointercapture', up);
    });
    function stick(e) { var r = 4.5 * 16 * H.u, dx = e.clientX - px, dy = e.clientY - py, l = Math.hypot(dx, dy); if (l > r) { px += dx * (1 - r / l); py += dy * (1 - r / l); dx *= r / l; dy *= r / l; } k1.style.left = px + 'px'; k1.style.top = py + 'px'; k2.style.left = px + dx + 'px'; k2.style.top = py + dy + 'px'; I.stick(dx / r * 1.25, -dy / r * 1.25); }
    pad.addEventListener('pointerdown', function (e) { if (pid !== null) return; e.preventDefault(); pid = e.pointerId; try { pad.setPointerCapture(pid); } catch (x) { } px = e.clientX; py = e.clientY; k1.classList.remove('no'); k2.classList.remove('no'); stick(e); }); pad.addEventListener('pointermove', function (e) { if (e.pointerId === pid) stick(e); });
    function padUp(e) { if (e.pointerId !== pid) return; pid = null; k1.classList.add('no'); k2.classList.add('no'); I.stick(0, 0); } pad.addEventListener('pointerup', padUp); pad.addEventListener('pointercancel', padUp); pad.addEventListener('lostpointercapture', padUp);

    // ---------------------------------------------------------------- 会話
    h('div', 'lx t', sy); h('div', 'lx b', sy); var cp = h('div', 'cp', sy), bx = h('div', 'bx', sy), wp = h('div', 'wp', sy), sF = h('div', 'fp', wp), sL = h('div', 'fr1', wp), inn = h('div', 'in', bx), sN = h('div', 'nm', inn), sNn = h('span', '', sN), sNk = h('small', '', sN), sX = h('div', 'tx', inn), nx = h('div', 'nx', bx), nxB = h('b', '', nx), sk = h('button', 'sk', sy, 'スキップ ≫'), Y = null, tap = false; nx.appendChild(doc.createTextNode('つぎへ')); void sL;
    sk.type = 'button'; sk.addEventListener('click', function (e) { e.stopPropagation(); if (Y) Y.skip = true; }); sy.style.pointerEvents = 'auto'; sy.addEventListener('click', function () { tap = true; });
    H.story = function (pages, q) { Y = { p: pages, i: -1, q: q || {}, t: 0, n: 0, skip: false }; H.talking = true; sy.classList.remove('no'); tap = false; I.clear(); nxB.textContent = I.cap('ok'); page(); };
    function page() {
      Y.i++; if (Y.i >= Y.p.length) { close(false); return; } var p = Y.p[Y.i], w = M.WHO[p.who], v = !p.face; Y.t = 0; Y.n = 0; Y.s = p.text.join('\n'); Y.w = p.ev === 'boat' && !Y.q.noCut ? 1.75 : 0; sy.style.setProperty('--rc', w.c); sy.classList.toggle('r', w.side === 1); sy.classList.toggle('v', v); if (!v && Y.f !== p.who + p.face) { sF.style.backgroundImage = img(M.FACE[p.who + '_' + p.face]); again(sF); } Y.f = p.who + p.face; put(sNn, p.name || w.name); put(sNk, p.name ? '' : w.kana || ''); put(sX, ''); nx.classList.add('no'); if (p.cap) { put(cp, p.cap); again(cp); } else if (Y.i === 0) put(cp, '');
      if (p.ev && Y.q.ev) Y.q.ev(p.ev, p); bx.classList.toggle('off', Y.w > 0); wp.classList.toggle('off', Y.w > 0); if (p.ev === 'boat' && Y.w > 0) H.cut('moon');
    }
    function close(skipped) { var q = Y.q; Y = null; H.talking = false; sy.classList.add('no'); I.clear(); if (q.end) q.end(skipped); }
    H.storyStep = function (dt) {
      if (!Y) return; var ok = I.hit('ok') || tap; tap = false; if (Y.skip || I.hit('pause')) { close(true); return; } if (Y.w > 0) { Y.w -= dt; if (Y.w > 0) return; bx.classList.remove('off'); wp.classList.remove('off'); again(sF); ok = false; }
      Y.t += dt; var L = Y.s.length, a = Math.min(L, Math.floor(Y.t * (I.fast() ? 160 : 34))); if (a > Y.n) { if (Math.floor(a / 3) !== Math.floor(Y.n / 3)) sfx('talk'); Y.n = a; put(sX, Y.s.slice(0, a)); } if (Y.n < L) { if (ok && Y.t > 0.12) { Y.n = L; Y.t = 9; put(sX, Y.s); } } else if (ok || (I.fast() && Y.t > L / 160 + 0.12)) { sfx('page'); page(); return; } if (Y.n >= L) nx.classList.remove('no');
    };
    H.hush = function () { Y = null; H.talking = false; sy.classList.add('no'); };
    H.storyAt = function () { return Y ? Y.i : -1; };

    // ---------------------------------------------------------------- 板（メニュー・負けたとき・結果）
    // q = { cls, h2, h1, body: fn(板), items: [{ t, s, fn, off, lr }], back: fn, sel, wait }
    H.menu = function (q) {
      H.close(); var p = pn = h('div', 'pn ' + (q.cls || ''), el), L = [], K = { q: q, t: 0, sel: q.sel || 0 }; if (q.h2) h('h2', '', p, q.h2); if (q.h1) h('h1', '', p, q.h1); if (q.h1) h('div', 'hr', p); if (q.body) q.body(p); (q.items || []).forEach(function (it, n) {
        var b = it.el ? it.el(p) : h('button', 'bt', p), s; b.type = 'button'; if (!it.el) { s = h('span', '', b, it.t); if (it.s) h('small', '', s, it.s); } it.b = b; it.lab = s; b.addEventListener('pointerenter', function (e) { if (e.pointerType !== 'touch') pick(n); }); b.addEventListener('click', function (e) { e.stopPropagation(); if (K.t < (q.wait || 0.15)) return; pick(n); act(it, 1); }); L.push(it);
      });
      function pick(n) { if (K.sel !== n) sfx('move'); K.sel = n; L.forEach(function (it, m) { it.b.classList.toggle('on', m === n); }); }
      function act(it, d) { if (it.off) { sfx('deny'); return; } if (it.lr) { it.lab.textContent = it.lr(d); sfx('move'); return; } sfx('ok'); it.fn(); }
      K.step = function (dt) {
        K.t += dt; if (K.t < (q.wait || 0.15)) { I.hit('ok'); I.hit('pause'); return; } var n = L.length, d = 0; if (I.hit(q.row ? 'left' : 'up')) d = -1; if (I.hit(q.row ? 'right' : 'down')) d = 1; if (d && n) pick((K.sel + d + n) % n); var it = L[K.sel]; if (it && it.lr && !q.row) { if (I.hit('left')) act(it, -1); else if (I.hit('right')) act(it, 1); } if (I.hit('ok') && it) { act(it, 1); return; } if (I.hit('pause') && q.back) { sfx('ok'); q.back(); return; } if (q.auto && K.t > q.auto) { q.auto = 0; if (it) it.fn(); }
      };
      K.relabel = q.relabel; H.panel = K; I.clear(); if (L.length) { L.forEach(function (it, m) { it.b.classList.toggle('on', m === K.sel); }); } fitPn(); return K;
    };
    // 板の中身が、画面の高さに入りきらないとき（横にしたスマホなど）は、入る大きさまで縮める
    function fitPn() {
      if (!pn) return; pn.style.fontSize = ''; var c = pn.children, a = 1e9, b = -1e9, i, r, k = root.innerHeight * 0.95; for (i = 0; i < c.length; i++) { r = c[i].getBoundingClientRect(); if (r.height) { a = Math.min(a, r.top); b = Math.max(b, r.bottom); } }
      if (b - a > k) pn.style.fontSize = Math.max(0.6, k / (b - a)).toFixed(3) + 'em';
    }
    H.close = function () { if (pn && pn.parentNode) pn.parentNode.removeChild(pn); pn = null; H.panel = null; };
    H.panelStep = function (dt) { if (H.panel) H.panel.step(dt); };
    H.keys = function (p) { var g = h('div', 'hp2', p); [['move', '動く'], ['fire', '連射。遠方の艦に金色の照準で長距離射撃'], ['chg', 'ためて放つ。紅は対艦砲、蒼は最大6体を追尾'], ['roll', '回転。敵の弾をはじき返す'], ['boost', '加速（自由に飛ぶ所では、下といっしょで宙返り）'], ['brake', '減速（下といっしょで Uターン）'], ['swap', '紅と蒼の交代'], ['cross', '紅蒼交錯（ゲージがいっぱいのとき）'], ['kit', '修理（3 こまで持てる）'], ['pause', '一時停止']].forEach(function (q) { var a = h('div', '', g); h('kbd', '', a, I.cap(q[0])); h('div', '', g, q[1]); }); h('p', 'nt', p, '障害物に ぶつかると、のけぞって おそくなる。すれすれで よけるほど「いきおい」がたまり、船が速くなる'); };

    // ---- 分かれ道
    H.route = function (F, cb) {
      var n = F.run.frag.reduce(function (a, b) { return a + (b ? 1 : 0); }, 0), ok = F.open();
      function card(id, c, q, lock) { return function (p) { var w = p._w || (p._w = h('div', 'cds', p)), b = h('button', 'cd' + (lock ? ' ng' : ''), w), s; b.style.setProperty('--cc', c); if (M.CARD && M.CARD[id]) b.style.backgroundImage = img(M.CARD[id]); s = h('div', 'q', b); h('b', '', s, q[0]); h('p', '', s, q[1]); var t = h('p', '', s); h('em', '', t, q[2]); if (lock) h('div', 'lk', b, lock); return b; }; }
      return H.menu({ cls: 'lt', h2: '月への道', h1: 'どちらを行く？', row: 1, wait: 0.35, sel: ok ? 1 : 0, items: [{ el: card('belt', '#ff6a7c', ['紅い石の帯', '石のかたまりをぬけ、採掘の機械と戦う道。', '石が多い・撃って割って進む']), fn: function () { cb('belt'); } }, { el: card('light', '#5ab8ff', ['青い光の道', '小びんの砂がさす、光の流れにのる道。', '速い・輪をくぐって加速'], ok ? '' : '光のかけら 8 こで通れる（いま ' + n + ' こ）'), off: !ok, fn: function () { cb('light'); } }] });
    };
    // ---- 負けたとき
    H.lost = function (F, cb) { var l = M.LOST[(F.run.retry - 1) % M.LOST.length], w = M.WHO[l[0]], cp = F.node.id === 'fleet' ? F.run.cp : null; return H.menu({ h2: '区間 ' + (M.SECN[F.node.id].no || '脱出') + '　' + M.SECN[F.node.id].name, h1: '撃墜', wait: 0.7, body: function (p) { var d = h('div', 'lf', p), f = h('i', '', d); f.style.backgroundImage = img(M.FACE[l[0] + '_' + l[1]]); d.style.setProperty('--rc', w.c); h('p', '', d, l[2] + '\n' + l[3]); h('p', 'nt e', p, F.easeText()); }, items: (cp ? [{ t: 'この幕のはじめから', s: M.ACTN(cp.act) + '　' + M.ACTS[cp.act], fn: function () { cb('retry'); } }] : []).concat([{ t: 'この区間のはじめから', fn: function () { cb(cp ? 'first' : 'retry'); } }, { t: 'やめて REBELL へもどる', s: 'この区間は覚えておきます', fn: function () { cb('quit'); } }]) }); };
    // ---- 区間を抜けたとき
    H.cleared = function (S, sec, cb) { var hr = S.shots ? Math.round(S.hits / S.shots * 100) : 0; return H.menu({ cls: 'lt', h2: sec.no ? '区間 ' + sec.no : '', h1: sec.name + '　突破', wait: 0.5, auto: 4.2, body: function (p) { h('p', 'nt', p, '得点 +' + comma(S.score) + '　　倒した数 ' + S.kills + '　　当たった割合 ' + Math.min(100, hr) + '%　　時間 ' + M.clock(S.t + (S.t0 || 0))); if (S.mode === 'rail' && S.base > 0) h('p', 'nt', p, 'すれすれ ' + S.graze + ' 回　　ぶつかった ' + S.bump + ' 回'); if (S.al) h('p', 'nt', p, 'しずめた艦 ' + S.sunk + '　　守った船 ' + S.alive() + ' / 6'); }, items: [{ t: '先へ', fn: cb }] }); };
    // ---- 結果
    H.result = function (r, cb, emb) {
      var rows = [['得点', comma(r.score)], ['光のかけら', r.frag + ' / 12'], ['助けた仲間', r.saved + ' / 4'], ['しずめた艦', r.sunk + ' 隻'], ['守った船', r.ally === null || r.ally === undefined ? '－' : r.ally + ' / 6'], ['すれすれ', (r.graze || 0) + ' 回'], ['ぶつかった', (r.bump || 0) + ' 回'], ['受けた傷', String(r.dmg)], ['やり直し', r.retry + ' 回'], ['時間', M.clock(r.time)], ['通った道', r.route === 'light' ? '青い光の道' : '紅い石の帯']];
      return H.menu({ h2: '第5章　第6話　志布志', h1: '紅い月へ', wait: 1.2, body: function (p) { var d = h('div', 'rs', p), t = h('table', '', d), b = h('tbody', '', t); rows.forEach(function (q, i) { var tr = h('tr', '', b), a = h('td', '', tr, q[0]), c = h('td', 'n', tr, q[1]); a.style.animationDelay = c.style.animationDelay = 0.1 + i * 0.09 + 's'; }); var w = h('div', 'rw', d); h('div', 'rk n ' + r.rank, w, r.rank); h('p', 'nt', w, '評価 ' + r.point + ' 点'); }, items: [{ t: emb ? 'つぎへ' : 'もう一度 飛ぶ', fn: function () { cb('ok'); } }].concat(emb ? [] : [{ t: 'REBELL へ', fn: function () { cb('home'); } }]) });
    };

    // ---------------------------------------------------------------- 用意しているとき
    ld.innerHTML = '<svg viewBox="0 0 190 130"><defs><radialGradient id="lm" cx="38%" cy="34%"><stop offset="0" stop-color="#ff9a86"/><stop offset=".6" stop-color="#d02440"/><stop offset="1" stop-color="#5e0a1c"/></radialGradient></defs><circle cx="112" cy="54" r="44" fill="url(#lm)"/><circle cx="112" cy="54" r="46.5" fill="none" stroke="#5ab8ff" stroke-width="1.4" opacity=".9"/><g fill="#f4f8ff"><path d="M20 118 L64 84 L70 88 Z" opacity=".5"/><path d="M58 92 L92 62 L84 74 L112 76 L84 80 L76 98 L74 84 Z"/></g><path d="M10 124 Q42 104 60 90" stroke="#ff5470" stroke-width="1.6" fill="none"/><path d="M16 128 Q48 108 66 94" stroke="#5ab8ff" stroke-width="1.6" fill="none"/></svg>';
    var ldA = h('div', 'a', ld, '星砂号'), ldB = h('div', 'b', ld), ldC = h('div', 'c', ld), ldI = h('i', '', ldC); void ldA;
    H.load = function (p, t) { if (p === null) { ld.classList.add('off'); root.setTimeout(function () { if (ld.classList.contains('off')) ld.classList.add('no'); }, 450); return; } ld.classList.remove('off'); ld.classList.remove('no'); sx(ldI, p); if (t !== undefined) put(ldB, t); };
    H.preload = function () { var a = []; Object.keys(M.CUT).forEach(function (k) { a.push(M.CUT[k]); }); Object.keys(M.FACE).forEach(function (k) { a.push(M.FACE[k]); }); return a.map(function (d) { return function () { var m = new root.Image(); m.src = url(d); if (m.decode) m.decode().catch(function () { }); }; }); };
    H.mode(); return H;
  };
})(typeof window !== 'undefined' ? window : globalThis);
