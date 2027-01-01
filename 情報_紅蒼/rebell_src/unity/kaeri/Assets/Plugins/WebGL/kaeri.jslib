// Unity とページのつなぎ目（ふたつの空席）。中身は、ページの window.KAERI が持つ
mergeInto(LibraryManager.library, {
  KaeriAsk: function (name) { var T = window.KAERI, u = T && T.pack ? T.pack(UTF8ToString(name)) : null; return u ? u.length : -1; },
  KaeriTake: function (name, p) { var T = window.KAERI, s = UTF8ToString(name), u = T.pack(s); HEAPU8.set(u, p); if (T.taken) T.taken(s); },
  KaeriPoll: function (p, n, dt) { var T = window.KAERI; if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); },
  KaeriHud: function (p, n) { var T = window.KAERI; if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); },
  KaeriOn: function (s) { var T = window.KAERI; if (T && T.on) T.on(UTF8ToString(s)); }
});
