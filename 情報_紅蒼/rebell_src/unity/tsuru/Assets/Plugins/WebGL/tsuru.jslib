// Unity とページのつなぎ目（鶴丸城）。中身は、ページの window.TSURU が持つ
mergeInto(LibraryManager.library, {
  TsuruAsk: function (name) { var T = window.TSURU, u = T && T.pack ? T.pack(UTF8ToString(name)) : null; return u ? u.length : -1; },
  TsuruTake: function (name, p) { var T = window.TSURU, u = T.pack(UTF8ToString(name)); HEAPU8.set(u, p); if (T.taken) T.taken(UTF8ToString(name)); },
  TsuruPoll: function (p, n, dt) { var T = window.TSURU; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); },
  TsuruHud: function (p, n) { var T = window.TSURU; if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  TsuruOn: function (s) { var T = window.TSURU; if (T && T.on) T.on(UTF8ToString(s)); },
  // 顔の絵（canvas）を、Unity の絵へじかに写す。前と同じなら何もしない。Unity の絵（512×512）と大きさのちがう canvas（千鶴）は、その大きさの絵を作って、入れ物ごと差しかえる
  //   ここと _FaceW（HeroCore.hlsl）は、書き出しなおさなくても効くように、tools/make_tsuru.py が、書き出しずみの web.framework.js にも同じ物を入れる
  TsuruFace: function (who, name, tex, dt) {
    var T = window.TSURU, c = T && T.face ? T.face(who, UTF8ToString(name), dt) : null; if (!c) return 0; var g = GLctx, t = GL.textures[tex]; if (!t) return 0; var was = g.getParameter(g.TEXTURE_BINDING_2D), big = c.width !== 512;
    if (big && t.tsuruW !== c.width) { var n = g.createTexture(), x = g.getExtension('EXT_texture_filter_anisotropic'); n.name = t.name; n.tsuruW = c.width; g.bindTexture(g.TEXTURE_2D, n); g.texStorage2D(g.TEXTURE_2D, 4, g.RGBA8, c.width, c.height); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MAG_FILTER, g.LINEAR); g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR); if (x) g.texParameterf(g.TEXTURE_2D, x.TEXTURE_MAX_ANISOTROPY_EXT, 4); if (was === t) was = n; g.deleteTexture(t); GL.textures[tex] = t = n; }
    g.bindTexture(g.TEXTURE_2D, t); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, true); g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); g.texSubImage2D(g.TEXTURE_2D, 0, 0, 0, g.RGBA, g.UNSIGNED_BYTE, c); if (big) g.generateMipmap(g.TEXTURE_2D); g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false); g.bindTexture(g.TEXTURE_2D, was); return 1;
  }
});
