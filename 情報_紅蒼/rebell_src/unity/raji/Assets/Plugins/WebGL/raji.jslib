// Unity とページのつなぎ目（いただきますの朝）。中身は、ページの window.RAJI が持つ
mergeInto(LibraryManager.library, {
  RajiPoll: function (p, n) { var T = window.RAJI; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  RajiOto: function (na, p, v, w, at) { var T = window.RAJI; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  RajiKyoku: function (na, dan) { var T = window.RAJI; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  RajiYomu: function (k) { var T = window.RAJI, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  RajiKaku: function (k, v) { var T = window.RAJI; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  RajiYobu: function (s) { var T = window.RAJI; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
