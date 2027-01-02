// Unity とページのつなぎ目（吹上浜）。中身は、ページの window.HAMA が持つ
mergeInto(LibraryManager.library, {
  HamaPoll: function (p, n) { var T = window.HAMA; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  HamaOto: function (na, p, v, w, at) { var T = window.HAMA; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  HamaKyoku: function (na, dan) { var T = window.HAMA; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  HamaYomu: function (k) { var T = window.HAMA, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  HamaKaku: function (k, v) { var T = window.HAMA; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  HamaYobu: function (s) { var T = window.HAMA; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
