// Unity とページのつなぎ目（泡ほどきの夜）。中身は、ページの window.AWA が持つ
mergeInto(LibraryManager.library, {
  AwaPoll: function (p, n) { var T = window.AWA; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  AwaOto: function (na, p, v, w, at) { var T = window.AWA; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  AwaKyoku: function (na, dan) { var T = window.AWA; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  AwaYomu: function (k) { var T = window.AWA, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  AwaKaku: function (k, v) { var T = window.AWA; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  AwaYobu: function (s) { var T = window.AWA; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
