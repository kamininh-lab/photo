// 絵の箱を開く：花札・原画の表情・大きな札・動く顔・渡し守の顔。手もとの台では T.dev.art のフォルダーから、出来あがりでは <script id="i-名前"> の中の字から
(function (G) {
  'use strict';
  var T = G.TSURU = G.TSURU || {}, D = G.document, L = { fuda: 'fuda.webp', kaoe: 'kaoe.webp', moon: 'b_moon.webp', matsu: 'b_matsu.webp', wata: 'wata.webp', wata2: 'wata2.webp', kao: 'kao.webp', normal: 'w_normal.webp', smile: 'w_smile.webp', say: 'w_say.webp' }, CSS = { fuda: '--fuda', kaoe: '--kao', moon: '--moon', matsu: '--matsu', wata: '--wata', wata2: '--wata2' };
  async function blob(n) { if (T.dev) { var r = await fetch(T.dev.art + L[n], { cache: 'no-store' }); return r.ok ? r.blob() : null; } var e = D.getElementById('i-' + n); if (!e) return null; var b = atob(e.textContent.trim()), u = new Uint8Array(b.length), i; for (i = 0; i < b.length; i++) u[i] = b.charCodeAt(i); e.remove(); return new Blob([u], { type: 'image/webp' }); }
  T.art = async function () {
    T.pic = {}; for (var n in L) { var b = await blob(n); if (!b) { G.console.warn('no picture ' + n); continue; } var u = URL.createObjectURL(b); if (CSS[n]) D.documentElement.style.setProperty(CSS[n], 'url(' + u + ')'); if (!CSS[n] || n === 'fuda') { var im = new Image(); im.src = u; await im.decode().catch(function () { }); T.pic[n] = im; } }
    if (T.dev) T.kaoJ = await (await fetch(T.dev.art + 'kao.json', { cache: 'no-store' })).json();
  };
})(window);
