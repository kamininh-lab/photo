// Unity とページのつなぎ目（いただきますの朝）。中身は、ページの window.SIOMATI が持つ
mergeInto(LibraryManager.library, {
  SiomatiPoll: function (p, n) { var T = window.SIOMATI; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  SiomatiOto: function (na, p, v, w, at) { var T = window.SIOMATI; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  SiomatiKyoku: function (na, dan) { var T = window.SIOMATI; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  SiomatiYomu: function (k) { var T = window.SIOMATI, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  SiomatiKaku: function (k, v) { var T = window.SIOMATI; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  SiomatiYobu: function (s) { var T = window.SIOMATI; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
