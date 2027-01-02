// Unity が書き出した物と、島・人・絵の箱（どれも、この 1 つの HTML の中に縮めて入れてある）を取り出して、動かす。外の物は 1 つも読まない
//   AKARI.boot(cv, progress(0〜1))、AKARI.pack(名前) … Unity が箱を取りにくる口。まだなら null。AKARI.tell(物) … Unity へ頼む
(function (G) {
  'use strict';
  var T = G.AKARI = G.AKARI || {}, D = G.document, have = {};
  function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  async function bytes(name) { var e = D.getElementById('p-' + name); if (!e) throw new Error('箱が無い ' + name); var s = e.textContent.trim(); e.remove(); await wait(); var u = raw(s); s = null; return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  // 軽くする機械か：電話、タブレット（iPad は、自分を Mac と名のる）、メモリーが 4 GB までの機械（学校の端末など）。Unity は、箱 karui があるかで見分ける。#karui で、どの機械でも試せる
  var NV = G.navigator || {}; T.karui = /karui/.test(G.location && G.location.hash || '') || /Mobile|Android|iP(ad|hone|od)/.test(NV.userAgent || '') || /Mac/.test(NV.platform || '') && NV.maxTouchPoints > 1 || NV.deviceMemory > 0 && NV.deviceMemory <= 4;
  T.pack = function (n) { return have[n] || null; }; T.taken = function (n) { delete have[n]; if (E[n]) { if (E[n].close) E[n].close(); delete E[n]; } };
  // ---- 絵（AVIF。上下を返して入れてある）は、ブラウザーが別の手でほどき、Unity の絵へじかに写す（akari.jslib）
  var E = {}, FU = {};
  function hoso(m, px) { var c = D.createElement('canvas'), x; c.width = px; c.height = Math.round(m.height * px / m.width); x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(m, 0, 0, c.width, c.height); if (m.close) m.close(); return c; }
  function hodoku(u) { var b = new Blob([u], { type: 'image/avif' }); return G.createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }).catch(function () { return new Promise(function (ok, ng) { var i = new Image(); i.onload = function () { ok(i); }; i.onerror = ng; i.src = URL.createObjectURL(b); }); }); }
  T.e = function (n, max) { var c = E[n]; if (c && max && c.width > max) c = E[n] = hoso(c, max); return c || null; };
  // 地面の写真の札：箱 h の k 番。-1 無い、0 まだ、それ以外は、ほどけた絵
  T.fuda = function (h, k, px) {
    var f = FU[h], i, n, d, q, b, u; if (!f) { u = have[h + '.bin']; if (!u) return -1; f = FU[h] = { u: u, at: {}, ok: {} }; d = new DataView(u.buffer, u.byteOffset, u.byteLength); n = d.getUint32(0, true); for (i = 0; i < n; i++) f.at[d.getUint32(4 + i * 12, true)] = [d.getUint32(8 + i * 12, true), d.getUint32(12 + i * 12, true)]; }
    q = f.at[k]; if (!q) return -1; b = f.ok[k]; if (b === undefined) { f.ok[k] = 0; hodoku(f.u.subarray(q[0], q[0] + q[1])).then(function (c) { f.ok[k] = c.width > px ? hoso(c, px) : c; }, function () { f.ok[k] = -1; }); return 0; } if (b !== 0) delete f.ok[k]; return b;
  };
  T.toki = []; T.ku = function (n) { T.toki.push([n, Math.round(performance.now())]); };      // 読みこみの、どこに何ミリ秒かかったか（測る時に見る）
  var WEB = [['web.data', 'application/octet-stream'], ['web.framework.js', 'text/javascript'], ['web.wasm', 'application/wasm']];
  T.boot = async function (cv, P) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.createImageBitmap) throw new Error('old'); var F = [].slice.call(D.querySelectorAll('script[id^="p-"]')).map(function (e) { return e.id.slice(2); }).filter(function (n) { return !/^web\./.test(n); }), U = [], i, k = 0, n = F.length + 3; T.ku('はじめ'); if (T.karui) have.karui = new Uint8Array(1); var kao = T.kaoGeiko().catch(function (e) { T.kaoNg = String(e); });
    for (i = 0; i < F.length; i++) { have[F[i]] = await bytes(F[i]); if (/\.avif$/.test(F[i])) { E[F[i]] = await hodoku(have[F[i]]); delete have[F[i]]; if (T.karui) T.e(F[i], 2048); } P(++k / n * .4); await wait(); } T.ku('箱'); for (i = 0; i < 3; i++) { U.push(URL.createObjectURL(new Blob([await bytes(WEB[i][0])], { type: WEB[i][1] }))); P(++k / n * .4); await wait(); }
    T.ku('部品'); var cfg = { dataUrl: U[0], frameworkUrl: U[1], codeUrl: U[2], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'ShimaAkari', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); },
      // 誤りは、ここで受ける（true = 受けた）。受けないと、Unity の読みこみの台本が英語の窓（alert）を出し、押すまでページごと止まる
      errorHandler: function (m) { T.ayamari = String(m && m.message || m).slice(0, 400); return true; }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!T.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(.4 + .6 * q); }); U.forEach(function (x) { URL.revokeObjectURL(x); }); T.unity = u; T.ku('起動'); await kao; return u;
  };
  T.tell = function (o) { if (T.unity) T.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };

  // ---- 顔の絵。描く道具（face.js）も、まばたき・表情の切りかえ・しゃべる口の決まりも、ほかの 3D ステージ（ryugu/link.js）と同じ
  var IDS = ['kurenai', 'aoi'], SZ = 512, faces = [null, null]; T.feel = ['', '']; T.lip = null;      // feel = 話のあいだの表情（無ければ、動きに付いた表情のまま）、lip = { w 人, s 口の形の列, t 秒 }
  function ease(k) { return k * k * (3 - 2 * k); }
  function newFace(id) {
    var F = G.FACE, c = D.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', view, ph = 0, due = 0, ma = 0; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false });      // GPU に描かせる。CPU に描かせる（willReadFrequently）と、翼がひらく時に 0.07 秒止まる（2027-01-02 に測った）。初めての表情で止まるのは、下の kaoGeiko が防ぐ
    function get(n) { var q = n.split(':'), e = F.get(q[0], id); return q[1] ? F.say(e, q[1], 1, id) : e; } cur = get('normal');
    return function (w, dt) {
      var lip = w.indexOf(':') > 0 || to.indexOf(':') > 0; if (w !== to) { from = cur; to = w; k = 0; }
      if (k < 1) { k = Math.min(1, k + dt / (lip ? 0.10 : to === 'closed' || to === 'calm' ? 0.12 : 0.15)); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      var b = 0; if (cur.open > 0.3 && cur.wh < 0.3 && cur.guru < 0.3 && cur.tight < 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      ph += dt; if (view.uru > 0.05 || view.guru > 0.05 || view.hrt > 0.05 || view.hosi > 0.05) { due += dt; if (view === cur) view = Object.assign({}, cur); view.uw = ph * 5.5; if (k >= 1 && !b && due < 0.066) return null; due = 0; }
      ma += dt; if (sig && ma < 0.028) return null;      // 描きかえて送るのは、1 秒に 35 回まで（速い画面で、こまごとに送ると、送りこみがたまって、絵が止まる）
      var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s === sig) return null; sig = s; ma = 0; F.draw(ctx, SZ, view, id); return c;
    };
  }
  // 顔の下稽古：この話で使う表情を、読みこみの間に全部、使い捨ての紙へ 1 度ずつ描いて、GPU へ送っておく。Windows の Edge・Chrome は、初めての塗り（きらきら・涙・照れの色のうつりなど）のたびに、その塗りを組むので、
  //   しておかないと、話の始まりや飛んでいる間に、0.1 秒ずつ絵が止まる（2027-01-01 に、ブラウザーの記録で確かめた）。動きに付いた表情は UGOKI、話の表情は hanashi.js から拾う
  var UGOKI = 'normal closed calm smile gentle happy laugh joy proud relief resolve serious focus tight trouble hatena surprise startle shout wink';
  T.kaoGeiko = async function () {
    var F = G.FACE; if (!F || !/Chrome\//.test(NV.userAgent || '')) return 0; var c = D.createElement('canvas'), m = D.createElement('canvas'), x, g, n = 0, L = [], S = [{}, {}], i, t;
    c.width = c.height = SZ; x = c.getContext('2d', { alpha: false }); m.width = m.height = 1; g = m.getContext('webgl2'); if (!x || !g) return 0;
    for (i = 0; i < 2; i++) UGOKI.split(' ').forEach(function (e) { S[i][e] = 0; }); (T.MAE || []).concat(T.TSUITA || []).forEach(function (q) { var w = T.WHO[q[1]], o = q[4] || {}; if (w && w[2] < 2) { S[w[2]][q[2] || 'normal'] = 1; S[1 - w[2]][o.o || 'normal'] |= 0; } else { S[0][o.k || 'normal'] |= 0; S[1][o.o || 'normal'] |= 0; } });
    S.forEach(function (s, k) { var id = IDS[k], N = F.get('normal', id); Object.keys(s).forEach(function (e) { var v = F.get(e, id), h = Object.assign({}, v); h.open = v.open * .5; if (typeof v.openR === 'number') h.openR = v.openR * .5; L.push([v, id], [F.mix(N, v, .5), id], [h, id]); if (s[e]) L.push([F.say(v, 'a', 1, id), id], [F.say(v, 'o', 1, id), id]); }); 'iue'.split('').forEach(function (v) { L.push([F.say(N, v, 1, id), id]); }); });
    g.bindTexture(g.TEXTURE_2D, g.createTexture()); g.texStorage2D(g.TEXTURE_2D, 1, g.RGBA8, SZ, SZ); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); t = performance.now();
    for (i = 0; i < L.length; i++) { var q = Object.assign({}, L[i][0]); q.uw = i * .7; F.draw(x, SZ, q, L[i][1]); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); g.flush(); n++; if (performance.now() - t > 6) { await wait(); t = performance.now(); } }
    g.finish(); x = g.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); c.width = c.height = 1; T.ku('顔 ' + n); return n;
  };
  T.face = function (who, name, dt) { if (!G.FACE || who > 1) return null; var v = T.lip && T.lip.w === who ? T.lip.s.charAt(Math.floor(T.lip.t / .095)) : ''; if (v === '.' || v === ' ') v = ''; name = T.feel[who] || name; return (faces[who] = faces[who] || newFace(IDS[who]))(v ? name.split(':')[0] + ':' + v : name, dt); };
  // ことば → 口の形（a i u e o、とじるは .）。かなは母音、漢字は字ごとに決まった二音
  var KA = 'あかさたなはまやらわがざだばぱゃぁアカサタナハマヤラワガザダバパャァ', KI = 'いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ', KU = 'うくすつぬふむゆるぐずづぶぷゅぅっウクスツヌフムユルグズヅブプュゥッ', KE = 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ', KO = 'おこそとのほもよろをごぞどぼぽょぉオコソトノホモヨロヲゴゾドボポョォ';
  T.kuchi = function (s) { var o = '', i, c, v, m = 'a'; for (i = 0; i < s.length; i++) { c = s[i]; v = KA.indexOf(c) >= 0 ? 'a' : KI.indexOf(c) >= 0 ? 'i' : KU.indexOf(c) >= 0 ? 'u' : KE.indexOf(c) >= 0 ? 'e' : KO.indexOf(c) >= 0 ? 'o' : ''; if (v) m = v; else if (c === 'ー' || c === '～') v = m; else if (/[\u4e00-\u9fff]/.test(c)) v = 'aioue'[c.charCodeAt(0) % 5] + 'aiueo'[c.charCodeAt(0) >> 3 & 3]; else v = /[、。…！？\n]/.test(c) ? '..' : '.'; o += v; } return o; };
})(window);
