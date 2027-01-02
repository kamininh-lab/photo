// Unity とページのつなぎ目（百鬼一矢）。中身は、ページの window.HYAKKI が持つ。ページの側で転んでも、Unity は止めない
mergeInto(LibraryManager.library, {
  HyakkiPoll: function (p, n, dt) { var T = window.HYAKKI; try { if (T && T.poll) T.poll(HEAPF32.subarray(p >> 2, (p >> 2) + n), dt); } catch (e) { console.error(e); } },
  HyakkiHud: function (p, n) { var T = window.HYAKKI; try { if (T && T.hud) T.hud(HEAPF32.subarray(p >> 2, (p >> 2) + n)); } catch (e) { console.error(e); } },
  HyakkiOn: function (s) { var T = window.HYAKKI; try { if (T && T.on) T.on(UTF8ToString(s)); } catch (e) { console.error(e); } }
});
