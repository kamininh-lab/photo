// Unity とページのつなぎ目（鶴丸城）。中身は、ページの window.TSURU が持つ
mergeInto(LibraryManager.library, {
  TsuruAsk: function (name) { var T = window.TSURU, u = T && T.pack ? T.pack(UTF8ToString(name)) : null; return u ? u.length : -1; },
  TsuruTake: function (name, p) { var T = window.TSURU, u = T.pack(UTF8ToString(name)); HEAPU8.set(u, p); if (T.taken) T.taken(UTF8ToString(name)); },
  TsuruPoll: function (p, n, dt) { var T = window.TSURU; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); },
  TsuruHud: function (p, n) { var T = window.TSURU; if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  TsuruOn: function (s) { var T = window.TSURU; if (T && T.on) T.on(UTF8ToString(s)); },
  // 顔の絵（512×512 の canvas）を、Unity の絵へじかに写す。前と同じなら何もしない
  TsuruFace: function (who, name, tex, dt) {
    var T = window.TSURU, c = T && T.face ? T.face(who, UTF8ToString(name), dt) : null; if (!c) return 0; var g = GLctx, t = GL.textures[tex]; if (!t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.bindTexture(g.TEXTURE_2D, was); return 1;
  }
});
