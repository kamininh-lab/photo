// Unity とページのつなぎ目（島灯りの空）。中身は、ページの window.AKARI が持つ
mergeInto(LibraryManager.library, {
  AkariAsk: function (name) { var T = window.AKARI, u = T && T.pack ? T.pack(UTF8ToString(name)) : null; return u ? u.length : -1; },
  AkariTake: function (name, p) { var T = window.AKARI, u = T.pack(UTF8ToString(name)); HEAPU8.set(u, p); if (T.taken) T.taken(UTF8ToString(name)); },
  AkariPoll: function (p, n, dt) { var T = window.AKARI; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); },
  AkariHud: function (p, n) { var T = window.AKARI; if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  AkariOn: function (s) { var T = window.AKARI; if (T && T.on) T.on(UTF8ToString(s)); },
  // 絵（ページがほどいた物）の大きさ（幅 | 高さ << 16）。無ければ -1
  AkariE: function (name, max) { var T = window.AKARI, c = T && T.e ? T.e(UTF8ToString(name), max) : null; return c ? c.width | c.height << 16 : -1; },
  // その絵を、Unity の絵へじかに写して、細かさちがいの絵（mip）も作る
  AkariEToru: function (name, tex) {
    var T = window.AKARI, n = UTF8ToString(name), c = T.e(n, 0), g = GLctx, t = GL.textures[tex]; if (!c || !t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.bindTexture(g.TEXTURE_2D, was); T.taken(n); return 1;
  },
  // 地面の写真の札 1 枚を、大きな絵の (x, y) へ、じかに写す。-1 その札は無い、0 まだほどいている、1 写した
  AkariFuda: function (hako, key, tex, x, y, px) {
    var T = window.AKARI, c = T && T.fuda ? T.fuda(UTF8ToString(hako), key, px) : -1; if (typeof c === 'number') return c; var g = GLctx, t = GL.textures[tex]; if (!t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, x, y, g.RGBA, g.UNSIGNED_BYTE, c); g.bindTexture(g.TEXTURE_2D, was); if (c.close) c.close(); return 1;
  },
  // 顔の絵（1024×1024 の canvas。who 0 = 顔、1 = 髪ごしに見える、まゆと目）を、Unity の絵へじかに写す。前と同じなら何もしない
  AkariFace: function (who, name, tex, dt) {
    var T = window.AKARI, c = T && T.face ? T.face(who, UTF8ToString(name), dt) : null; if (!c) return 0; var g = GLctx, t = GL.textures[tex]; if (!t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.bindTexture(g.TEXTURE_2D, was); return 1;
  }
});
