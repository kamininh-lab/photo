// Unity とページのつなぎ目（真夜中の採点）。中身は、ページの window.SAITEN が持つ
mergeInto(LibraryManager.library, {
  SaitenAsk: function (name) { var T = window.SAITEN, u = T && T.pack ? T.pack(UTF8ToString(name)) : null; return u ? u.length : -1; },
  SaitenTake: function (name, p) { var T = window.SAITEN, u = T.pack(UTF8ToString(name)); HEAPU8.set(u, p); if (T.taken) T.taken(UTF8ToString(name)); },
  SaitenPoll: function (p, n, dt) { var T = window.SAITEN; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); },
  SaitenHud: function (p, n) { var T = window.SAITEN; if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  SaitenOn: function (s) { var T = window.SAITEN; if (T && T.on) T.on(UTF8ToString(s)); },
  // 顔の絵（1024×1024 の canvas。who 0 = 顔、1 = 髪ごしに見える、まゆと目）を、Unity の絵へじかに写す。前と同じなら何もしない
  SaitenFace: function (who, name, tex, dt) {
    var T = window.SAITEN, c = T && T.face ? T.face(who, UTF8ToString(name), dt) : null; if (!c) return 0; var g = GLctx, t = GL.textures[tex]; if (!t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D); g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); g.generateMipmap(g.TEXTURE_2D); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.bindTexture(g.TEXTURE_2D, was); return 1;
  }
});
