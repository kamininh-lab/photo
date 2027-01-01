// Unity が書き出した物と、人・機兵・動き・絵の箱（どれも、この 1 つの HTML の中に縮めて入れてある）を取り出して、動かす。外の物は 1 つも読まない
//   SAITEN.boot(cv, progress(0〜1))、SAITEN.pack(名前) … Unity が箱を取りにくる口。まだなら null
(function (G) {
  'use strict';
  var T = G.SAITEN = G.SAITEN || {}, D = G.document, have = {};
  function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  async function bytes(name) { var e = D.getElementById('p-' + name); if (!e) throw new Error('箱が無い ' + name); var s = e.textContent.trim(); e.remove(); await wait(); var u = raw(s); s = null; return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  T.pack = function (n) { return have[n] || null; }; T.taken = function (n) { delete have[n]; };
  var FIRST = ['tate.bytes', 'tate_rig.tpk', 'tate_clips.tpk', 'kao_egao.jpg', 'kao_itami.jpg', 'kao_kangaeru.jpg', 'kao_me.jpg', 'kao_surudoi.jpg', 'kao_warai.jpg', 'mon.png', 'kihei.tpk', 'fx.png', 'fx.tpk'], WEB = [['web.data', 'application/octet-stream'], ['web.framework.js', 'text/javascript'], ['web.wasm', 'application/wasm']];
  T.boot = async function (cv, P) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.createImageBitmap) throw new Error('old'); var U = [], i, k = 0, n = FIRST.length + 3; for (i = 0; i < FIRST.length; i++) { have[FIRST[i]] = await bytes(FIRST[i]); P(++k / n * .3); await wait(); } for (i = 0; i < 3; i++) { U.push(URL.createObjectURL(new Blob([await bytes(WEB[i][0])], { type: WEB[i][1] }))); P(++k / n * .3); await wait(); }
    var cfg = { dataUrl: U[0], frameworkUrl: U[1], codeUrl: U[2], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'MayonakaNoSaiten', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); },
      // 誤りは、ここで受ける（true = 受けた）。受けないと、Unity の読みこみの台本が英語の窓（alert）を出し、どんなに小さな誤りでも、押すまでページごと止まる
      errorHandler: function (m) { T.ayamari = String(m && m.message || m).slice(0, 400); return true; }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!T.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(.3 + .7 * q); }); U.forEach(function (x) { URL.revokeObjectURL(x); }); T.unity = u; return u;
  };
  T.tell = function (o) { if (T.unity) T.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };
})(window);
