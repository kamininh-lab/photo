// Unity とページのつなぎ目（渚の殻あわせ）。中身は、ページの window.NAGISA が持つ
mergeInto(LibraryManager.library, {
  NagisaPoll: function (p, n) { var T = window.NAGISA; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  NagisaOto: function (na, p, v, w, at) { var T = window.NAGISA; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  NagisaKyoku: function (na, dan) { var T = window.NAGISA; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  NagisaYomu: function (k) { var T = window.NAGISA, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  NagisaKaku: function (k, v) { var T = window.NAGISA; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  NagisaYobu: function (s) { var T = window.NAGISA; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
