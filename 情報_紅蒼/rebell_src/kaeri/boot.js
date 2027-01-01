// Unity が書き出した物と、形・絵の箱（どれも、この 1 つの HTML の中に縮めて入れてある）を取り出して、動かす。外の物は 1 つも読まない
//   KAERI.boot(cv, progress(0〜1))、KAERI.pack(名前) … Unity が箱を取りにくる口。まだなら null
(function (G) {
  'use strict';
  var T = G.KAERI = G.KAERI || {}, D = G.document, have = {};
  function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  async function bytes(name) { var e = D.getElementById('p-' + name); if (!e) throw new Error('箱が無い ' + name); var s = e.textContent.trim(), gz = e.getAttribute('data-z') !== '0'; e.remove(); await wait(); var u = raw(s); s = null; return gz ? new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()) : u; }
  T.pack = function (n) { return have[n] || null; }; T.taken = function (n) { delete have[n]; }; T.E = {};
  var WEB = [['web.data', 'application/octet-stream'], ['web.framework.js', 'text/javascript'], ['web.wasm', 'application/wasm']];
  T.boot = async function (cv, P) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.createImageBitmap) throw new Error('old'); var U = [], i, k = 0, L = [].map.call(D.querySelectorAll('script[id^="p-"]'), function (e) { return e.id.slice(2); }).filter(function (x) { return x.indexOf('web.') !== 0; }), n = L.length + 3;
    for (i = 0; i < L.length; i++) { var b = await bytes(L[i]); if (/^e\d\./.test(L[i])) T.E[L[i].slice(0, 2)] = URL.createObjectURL(new Blob([b], { type: 'image/jpeg' })); else have[L[i]] = b; P(++k / n * .35); await wait(); } for (i = 0; i < 3; i++) { U.push(URL.createObjectURL(new Blob([await bytes(WEB[i][0])], { type: WEB[i][1] }))); P(++k / n * .35); await wait(); }
    var cfg = { dataUrl: U[0], frameworkUrl: U[1], codeUrl: U[2], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'FutatsuNoKuseki', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); },
      // 誤りは、ここで受ける（true = 受けた）。受けないと、Unity の読みこみの台本が英語の窓を出し、押すまでページごと止まる
      errorHandler: function (m) { T.ayamari = String(m && m.message || m).slice(0, 400); return true; }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!T.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(.35 + .65 * q); }); U.forEach(function (x) { URL.revokeObjectURL(x); }); T.unity = u; return u;
  };
  T.tell = function (o) { if (T.unity) T.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };
})(window);
