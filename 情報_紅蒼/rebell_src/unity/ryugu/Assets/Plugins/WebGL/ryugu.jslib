// Unity とページのあいだの橋。ページの側は window.RYUGU（rebell_src/stages/ryugu/link.js）
mergeInto(LibraryManager.library, {
  // できごとを知らせる（字は JSON）
  RyuguSend: function (p) { var R = window.RYUGU; if (R && R.on) R.on(UTF8ToString(p)); },
  // 操作を受けとる：buf に n 個の数を書いてもらう
  RyuguPoll: function (buf, n, dt) { var R = window.RYUGU; if (R && R.poll) R.poll(HEAPF32.subarray(buf >> 2, (buf >> 2) + n), dt); },
  // 画面のすみの表示に使う数を、毎コマ渡す
  RyuguHud: function (buf, n) { var R = window.RYUGU; if (R && R.hud) R.hud(HEAPF32.subarray(buf >> 2, (buf >> 2) + n)); },
  // 顔の絵：ページが描いた 1 枚を、Unity の絵 tex に写す。描き直しが無ければ 0
  RyuguFace: function (tex, who, name, dt) {
    var R = window.RYUGU, c = R && R.face ? R.face(who, UTF8ToString(name), dt) : null; if (!c) return 0;
    var gl = GLctx, was = gl.getParameter(gl.TEXTURE_BINDING_2D); gl.bindTexture(gl.TEXTURE_2D, GL.textures[tex]); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false); gl.texSubImage2D(gl.TEXTURE_2D, 0, 0, 0, gl.RGBA, gl.UNSIGNED_BYTE, c); gl.generateMipmap(gl.TEXTURE_2D); gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false); gl.bindTexture(gl.TEXTURE_2D, was); return 1;
  }
});
