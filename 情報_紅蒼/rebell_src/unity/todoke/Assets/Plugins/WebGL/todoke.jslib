// Unity とページのつなぎ目（花をとどける夜）。中身は、ページの window.TODOKE が持つ
mergeInto(LibraryManager.library, {
  TodokePoll: function (p, n) { var T = window.TODOKE; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  TodokeOto: function (na, p, v, w, at) { var T = window.TODOKE; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  TodokeKyoku: function (na, dan) { var T = window.TODOKE; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  TodokeYomu: function (k) { var T = window.TODOKE, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  TodokeKaku: function (k, v) { var T = window.TODOKE; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  TodokeYobu: function (s) { var T = window.TODOKE; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
