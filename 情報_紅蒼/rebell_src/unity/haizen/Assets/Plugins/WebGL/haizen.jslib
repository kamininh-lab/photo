// Unity とページのつなぎ目（いただきますの朝）。中身は、ページの window.HAIZEN が持つ
mergeInto(LibraryManager.library, {
  HaizenPoll: function (p, n) { var T = window.HAIZEN; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  HaizenOto: function (na, p, v, w, at) { var T = window.HAIZEN; if (T && T.oto) T.oto(UTF8ToString(na), p, v, w, at); },
  HaizenKyoku: function (na, dan) { var T = window.HAIZEN; if (T && T.kyoku) T.kyoku(UTF8ToString(na), dan); },
  HaizenYomu: function (k) { var T = window.HAIZEN, s = T && T.yomu ? String(T.yomu(UTF8ToString(k)) || '') : '', n = lengthBytesUTF8(s) + 1, p = _malloc(n); stringToUTF8(s, p, n); return p; },
  HaizenKaku: function (k, v) { var T = window.HAIZEN; if (T && T.kaku) T.kaku(UTF8ToString(k), UTF8ToString(v)); },
  HaizenYobu: function (s) { var T = window.HAIZEN; if (T && T.yobu) T.yobu(UTF8ToString(s)); }
});
