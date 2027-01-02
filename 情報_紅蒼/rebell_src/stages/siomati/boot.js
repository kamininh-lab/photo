// Unity が書き出した物（この 1 つの HTML の中に、縮めて入れてある）を取り出して、動かす。外の物は 1 つも読まない
//   SIOMATI.boot(cv, progress(0〜1))、SIOMATI.tell(命令) … 確かめ用の口
(function (G) {
  'use strict';
  var T = G.SIOMATI = G.SIOMATI || {}, D = G.document;
  function wait() { return new Promise(function (r) { setTimeout(r, 4); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  async function bytes(name) { var e = D.getElementById('p-' + name); if (!e) throw new Error('箱が無い ' + name); var s = e.textContent.trim(); e.remove(); await wait(); var u = raw(s); s = null; return new Uint8Array(await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer()); }
  var WEB = [['web.data', 'application/octet-stream'], ['web.framework.js', 'text/javascript'], ['web.wasm', 'application/wasm']];
  T.boot = async function (cv, P) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.WebGL2RenderingContext) throw new Error('old'); var U = [], i; for (i = 0; i < 3; i++) { U.push(URL.createObjectURL(new Blob([await bytes(WEB[i][0])], { type: WEB[i][1] }))); P((i + 1) / 3 * .45); await wait(); }
    var cfg = { dataUrl: U[0], frameworkUrl: U[1], codeUrl: U[2], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'ShiomachiNoIrie', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); },
      // 誤りは、ここで受ける（true = 受けた）。受けないと、Unity の読みこみの台本が英語の窓（alert）を出し、どんなに小さな誤りでも、押すまでページごと止まる
      errorHandler: function (m) { T.ayamari = String(m && m.message || m).slice(0, 400); return true; }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 0, preserveDrawingBuffer: !!T.keep } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(.45 + .45 * q); }); U.forEach(function (x) { URL.revokeObjectURL(x); }); T.unity = u; return u;
  };
  T.tell = function (s) { if (T.unity) T.unity.SendMessage('Web', 'Call', s); };
})(window);
