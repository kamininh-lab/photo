// Unity が書き出した物と、島・人・絵の箱（どれも、この 1 つの HTML の中に縮めて入れてある）を取り出して、動かす。外の物は 1 つも読まない
//   AKARI.boot(cv, progress(0〜1))、AKARI.pack(名前) … Unity が箱を取りにくる口。まだなら null。AKARI.tell(物) … Unity へ頼む
(function (G) {
  'use strict';
  var T = G.AKARI = G.AKARI || {}, D = G.document, have = {};
  function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  async function bytes(name) { var e = D.getElementById('p-' + name); if (!e) throw new Error('箱が無い ' + name); var s = e.textContent.trim(); e.remove(); await wait(); var u = raw(s); s = null; return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  T.pack = function (n) { return have[n] || null; }; T.taken = function (n) { delete have[n]; };
  var WEB = [['web.data', 'application/octet-stream'], ['web.framework.js', 'text/javascript'], ['web.wasm', 'application/wasm']];
  T.boot = async function (cv, P) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.createImageBitmap) throw new Error('old'); var F = [].slice.call(D.querySelectorAll('script[id^="p-"]')).map(function (e) { return e.id.slice(2); }).filter(function (n) { return !/^web\./.test(n); }), U = [], i, k = 0, n = F.length + 3;
    for (i = 0; i < F.length; i++) { have[F[i]] = await bytes(F[i]); P(++k / n * .4); await wait(); } for (i = 0; i < 3; i++) { U.push(URL.createObjectURL(new Blob([await bytes(WEB[i][0])], { type: WEB[i][1] }))); P(++k / n * .4); await wait(); }
    var cfg = { dataUrl: U[0], frameworkUrl: U[1], codeUrl: U[2], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'ShimaAkari', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); },
      // 誤りは、ここで受ける（true = 受けた）。受けないと、Unity の読みこみの台本が英語の窓（alert）を出し、押すまでページごと止まる
      errorHandler: function (m) { T.ayamari = String(m && m.message || m).slice(0, 400); return true; }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!T.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(.4 + .6 * q); }); U.forEach(function (x) { URL.revokeObjectURL(x); }); T.unity = u; return u;
  };
  T.tell = function (o) { if (T.unity) T.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };

  // ---- 顔の絵。描く道具（face.js）も、まばたき・表情の切りかえ・しゃべる口の決まりも、ほかの 3D ステージ（ryugu/link.js）と同じ
  var IDS = ['kurenai', 'aoi'], SZ = 512, faces = [null, null]; T.feel = ['', '']; T.lip = null;      // feel = 話のあいだの表情（無ければ、動きに付いた表情のまま）、lip = { w 人, s 口の形の列, t 秒 }
  function ease(k) { return k * k * (3 - 2 * k); }
  function newFace(id) {
    var F = G.FACE, c = D.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', view, ph = 0, due = 0; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false });
    function get(n) { var q = n.split(':'), e = F.get(q[0], id); return q[1] ? F.say(e, q[1], 1, id) : e; } cur = get('normal');
    return function (w, dt) {
      var lip = w.indexOf(':') > 0 || to.indexOf(':') > 0; if (w !== to) { from = cur; to = w; k = 0; }
      if (k < 1) { k = Math.min(1, k + dt / (lip ? 0.10 : to === 'closed' || to === 'calm' ? 0.12 : 0.15)); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      var b = 0; if (cur.open > 0.3 && cur.wh < 0.3 && cur.guru < 0.3 && cur.tight < 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      ph += dt; if (view.uru > 0.05 || view.guru > 0.05 || view.hrt > 0.05 || view.hosi > 0.05) { due += dt; if (view === cur) view = Object.assign({}, cur); view.uw = ph * 5.5; if (k >= 1 && !b && due < 0.066) return null; due = 0; }
      var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s === sig) return null; sig = s; F.draw(ctx, SZ, view, id); return c;
    };
  }
  T.face = function (who, name, dt) { if (!G.FACE || who > 1) return null; var v = T.lip && T.lip.w === who ? T.lip.s.charAt(Math.floor(T.lip.t / .095)) : ''; if (v === '.' || v === ' ') v = ''; name = T.feel[who] || name; return (faces[who] = faces[who] || newFace(IDS[who]))(v ? name.split(':')[0] + ':' + v : name, dt); };
  // ことば → 口の形（a i u e o、とじるは .）。かなは母音、漢字は字ごとに決まった二音
  var KA = 'あかさたなはまやらわがざだばぱゃぁアカサタナハマヤラワガザダバパャァ', KI = 'いきしちにひみりぎじぢびぴぃイキシチニヒミリギジヂビピィ', KU = 'うくすつぬふむゆるぐずづぶぷゅぅっウクスツヌフムユルグズヅブプュゥッ', KE = 'えけせてねへめれげぜでべぺぇエケセテネヘメレゲゼデベペェ', KO = 'おこそとのほもよろをごぞどぼぽょぉオコソトノホモヨロヲゴゾドボポョォ';
  T.kuchi = function (s) { var o = '', i, c, v, m = 'a'; for (i = 0; i < s.length; i++) { c = s[i]; v = KA.indexOf(c) >= 0 ? 'a' : KI.indexOf(c) >= 0 ? 'i' : KU.indexOf(c) >= 0 ? 'u' : KE.indexOf(c) >= 0 ? 'e' : KO.indexOf(c) >= 0 ? 'o' : ''; if (v) m = v; else if (c === 'ー' || c === '～') v = m; else if (/[\u4e00-\u9fff]/.test(c)) v = 'aioue'[c.charCodeAt(0) % 5] + 'aiueo'[c.charCodeAt(0) >> 3 & 3]; else v = /[、。…！？\n]/.test(c) ? '..' : '.'; o += v; } return o; };
})(window);
