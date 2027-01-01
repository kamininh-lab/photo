// Unity が書き出した物と、城・人・絵の箱（どれも、この 1 つの HTML の中に縮めて入れてある）を取り出して、動かす
//   TSURU.boot(cv, progress(0〜1)) → 動きだしたら終わる約束。外の物は 1 つも読まない（ぜんぶ blob: と、手わたし）
//   TSURU.pack(名前) は、Unity が箱を取りにくる口（Assets/Plugins/WebGL/tsuru.jslib）。まだ用意ができていなければ null
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document, have = {}, src = {}, busy = {};
  function wait() { return new Promise(function (r) { setTimeout(r, 6); }); }
  function raw(s) { if (Uint8Array.fromBase64) return Uint8Array.fromBase64(s); var b = atob(s), n = b.length, u = new Uint8Array(n); for (var i = 0; i < n; i++) u[i] = b.charCodeAt(i); return u; }
  // 箱の中身（文字）は、取り出したらすぐに捨てる（文字のままだと、メモリーを食う）
  function text(id) { var e = D.getElementById(id); if (!e) return null; var s = e.textContent.trim(); e.remove(); return s; }
  async function inflate(u) { return new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); }
  // name の中身を、バイトの並びで。手もとの台では、フォルダーからじかに読む（T.dev = { web:, packs: }）
  async function bytes(name) {
    if (T.dev) { var r = await fetch((/^web\./.test(name) ? T.dev.web : T.dev.packs) + name, { cache: 'no-store' }); if (!r.ok) return null; return new Uint8Array(await r.arrayBuffer()); }
    if (!src[name]) { var s = text('p-' + name); if (s === null) return null; src[name] = raw(s); } await wait(); var a = new Uint8Array(await inflate(src[name])); if (!/^area_/.test(name)) delete src[name]; return a;
  }
  // 絵：WebP や PNG を、下の行からならぶ RGBA に直す（頭の 8 バイトは、幅と高さ）。透けた所の色もそのまま残すため、2D の canvas は通さない
  var gl = null, tex = null;
  async function picture(name) {
    var b; if (T.dev) { var p = await fetch(T.dev.packs + name + '.png', { cache: 'no-store' }); if (!p.ok) return null; b = await p.blob(); } else { var s = text('p-' + name + '.rgba'); if (s === null) return null; b = new Blob([raw(s)], { type: 'image/webp' }); }
    var im = await createImageBitmap(b, { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), w = im.width, h = im.height, o = new Uint8Array(8 + w * h * 4); new DataView(o.buffer).setInt32(0, w, true); new DataView(o.buffer).setInt32(4, h, true);
    if (!gl) { var c = D.createElement('canvas'); c.width = c.height = 4; gl = c.getContext('webgl2', { alpha: true, antialias: false, depth: false }); if (!gl) throw new Error('gl'); tex = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, tex); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST); gl.bindFramebuffer(gl.FRAMEBUFFER, gl.createFramebuffer()); }
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE, im); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0); gl.pixelStorei(gl.PACK_ALIGNMENT, 1);
    // readPixels の 1 行めは、送った絵の 1 行め（＝上）。Unity は下の行からなので、行をひっくり返す
    var line = w * 4, all = new Uint8Array(w * h * 4); gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, all); for (var y = 0; y < h; y++) o.set(all.subarray((h - 1 - y) * line, (h - y) * line), 8 + y * line); if (im.close) im.close(); return o;
  }
  T.pack = function (n) { if (have[n]) return have[n]; if (/^area_/.test(n) && !busy[n]) { busy[n] = 1; bytes(n).then(function (u) { have[n] = u; delete busy[n]; }); } return null; };
  var twice = 0; T.taken = function (n) { if (/^chizuru\./.test(n) && !T.second && twice++ < 2) return; delete have[n]; };      // 名なしの渡し守の形がまだ無いときは、千鶴の箱を 2 回わたす
  T.need = function (n) { T.pack(n); };      // 次の場所を、先に用意しておく
  T.words = function () { return T.story; };
  var FIRST = ['rig.tpk', 'clips.tpk', 'crowd.tpk', 'fx.tpk', 'chizuru.bytes', 'chizuru.lift', 'watashi.bytes', 'watashi.lift', 'story.txt'], PICS = ['castle', 'crowd', 'fx', 'paper'];
  T.boot = async function (cv, progress) {
    if (!G.DecompressionStream || !G.WebAssembly || !G.createImageBitmap || !G.Response) throw new Error('old'); var P = progress || function () { }, U = {}, i, n, a, k = 0, all = FIRST.length + PICS.length + 3;
    for (i = 0; i < PICS.length; i++) { a = await picture(PICS[i]); if (a) have[PICS[i] + '.rgba'] = a; P(++k / all * 0.4); await wait(); } if (gl) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); gl = null; }
    for (i = 0; i < FIRST.length; i++) { a = await bytes(FIRST[i]); if (a) have[FIRST[i]] = a; if (FIRST[i] === 'watashi.bytes') T.second = !!a; if (FIRST[i] === 'story.txt' && a) T.story = new TextDecoder().decode(a); P(++k / all * 0.4); await wait(); }
    var W = [['web.data', 'application/octet-stream'], ['web.wasm', 'application/wasm'], ['web.framework.js', 'text/javascript']]; for (i = 0; i < 3; i++) { a = await bytes(W[i][0]); U[i] = URL.createObjectURL(new Blob([a], { type: W[i][1] })); a = null; P(++k / all * 0.4); await wait(); }
    var cfg = { dataUrl: U[0], frameworkUrl: U[2], codeUrl: U[1], streamingAssetsUrl: '', companyName: 'REBELL', productName: 'Tsurumaru', productVersion: '1', matchWebGLToCanvasSize: false, showBanner: function (m, q) { if (q === 'error') G.console.error(m); else G.console.warn(m); }, webglContextAttributes: { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: 2, preserveDrawingBuffer: !!T.keepPicture } };
    var u = await G.createUnityInstance(cv, cfg, function (q) { P(0.4 + 0.55 * q); }); for (n in U) URL.revokeObjectURL(U[n]); T.unity = u; return u;
  };
  // ページ → Unity
  T.tell = function (o) { if (T.unity) T.unity.SendMessage('Web', 'Call', JSON.stringify(o)); };
})(window);
