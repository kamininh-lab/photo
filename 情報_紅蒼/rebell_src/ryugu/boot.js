// Unity が書き出した物（この 1 つの HTML の中に、縮めて入れてある）を取り出して、動かす
//   RYUGU.boot(cv, progress(0〜1)) → Unity の入れもの（SendMessage で話しかける）
//   ファイルをじかに開いても動くように、外の物は 1 つも読まない（ぜんぶ blob: にして渡す）
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, D = G.document;
  function wait() { return new Promise(function (r) { setTimeout(r, 8); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  // id の箱から取り出す。箱は、すぐに捨てる（文字のままだと、メモリーを食う）
  async function open(id, type) {
    var e = D.getElementById(id); if (!e) throw new Error('no ' + id); var s = e.textContent.trim(); e.remove(); await wait(); var u = raw(s); s = null; await wait();
    var b = await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).blob(); u = null; return new Blob([b], { type: type });
  }
  R.open = open;
  R.boot = async function (cv, progress) {
    if (!G.DecompressionStream || !G.WebAssembly) throw new Error('old'); var P = progress || function () { }, U = {}, T = [['data', 'application/octet-stream', 0.16], ['wasm', 'application/wasm', 0.24], ['fw', 'text/javascript', 0.26]];
    for (var i = 0; i < T.length; i++) { U[T[i][0]] = URL.createObjectURL(await open('u-' + T[i][0], T[i][1])); P(T[i][2]); await wait(); }
    var cfg = { dataUrl: U.data, frameworkUrl: U.fw, codeUrl: U.wasm, streamingAssetsUrl: '', companyName: 'REBELL', productName: 'Ryugu', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, k) { if (k === 'error') G.console.error(m); else G.console.warn(m); }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!R.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (k) { P(0.26 + 0.70 * k); }); for (var k in U) URL.revokeObjectURL(U[k]); R.unity = u; return u;
  };
  // ページ → Unity
  R.tell = function (o) { if (R.unity) R.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };
})(window);
