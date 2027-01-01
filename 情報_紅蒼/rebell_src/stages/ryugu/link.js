// Unity とページのあいだ（ページの側）。操作を渡し、画面のすみの数・できごと・顔の絵を受けとる
//   RYUGU.link({ input: N（input.js）, heard(o) できごと, state(h) 毎コマの数, feel(who) 会話のあいだの表情（無ければ ''。動きに付いている表情のまま）, mouth(who) しゃべっている口（'a' など。無ければ ''） })
//   Unity の側は Assets/Ryugu/Scripts/Web/Web.cs、つなぎ目は Assets/Plugins/WebGL/ryugu.jslib
(function (G) {
  'use strict';
  var R = G.RYUGU = G.RYUGU || {}, IDS = ['kurenai', 'aoi'], SZ = 512;
  // Unity が毎コマ渡す数の並び（Game.cs の Hud と同じ）
  var AT = ['bk', 'ba', 'lead', 'ring', 'now', 'flow', 'match', 'deep', 'px', 'py', 'pz', 'tx', 'ty', 'tz', 'scene', 'at', 'near', 'part', 'speed', 'gx', 'gy', 'gz', 'gd', 'flags'];
  function ease(k) { return k * k * (3 - 2 * k); }

  // 顔 1 人ぶん。描く道具（face.js）も、まばたき・表情の切りかえ・しゃべる口の決まりも、いまの 3D ステージ（stages/hiroba/chara.js の g.look）と同じ
  function newFace(id) {
    var F = G.FACE, c = G.document.createElement('canvas'), ctx, cur, from = null, to = 'normal', k = 1, blink = 0, wait = 1.6 + Math.random() * 2.4, sig = '', view, ph = 0, due = 0; c.width = c.height = SZ; ctx = c.getContext('2d', { alpha: false });
    function get(n) { var q = n.split(':'), e = F.get(q[0], id); return q[1] ? F.say(e, q[1], 1, id) : e; } cur = get('normal');
    return function (w, dt) {
      var lip = w.indexOf(':') > 0 || to.indexOf(':') > 0; if (w !== to) { from = cur; to = w; k = 0; }
      if (k < 1) { k = Math.min(1, k + dt / (lip ? 0.10 : to === 'closed' || to === 'calm' ? 0.12 : 0.15)); cur = k >= 1 ? get(to) : F.mix(from || cur, get(to), ease(k)); }
      var b = 0; if (cur.open > 0.3 && cur.wh < 0.3 && cur.guru < 0.3 && cur.tight < 0.3) { wait -= dt; if (wait <= 0) { blink += dt; b = blink < 0.07 ? blink / 0.07 : blink < 0.11 ? 1 : Math.max(0, 1 - (blink - 0.11) / 0.13); if (blink > 0.24) { blink = 0; b = 0; wait = Math.random() < 0.16 ? 0.12 : 2.2 + Math.random() * 3.6; } } } else { blink = 0; if (wait < 0.6) wait = 0.6; }
      view = cur; if (b > 0) { view = Object.assign({}, cur); view.open = cur.open * (1 - b); if (typeof cur.openR === 'number') view.openR = cur.openR * (1 - b); view.by = cur.by - 1.2 * b; }
      ph += dt; if (view.uru > 0.05 || view.guru > 0.05 || view.hrt > 0.05 || view.hosi > 0.05) { due += dt; if (view === cur) view = Object.assign({}, cur); view.uw = ph * 5.5; if (k >= 1 && !b && due < 0.066) return null; due = 0; }
      var s = ''; for (var n in view) s += typeof view[n] === 'number' ? view[n].toFixed(2) + ',' : ''; if (s === sig) return null; sig = s; F.draw(ctx, SZ, view, id); return c;
    };
  }

  R.link = function (hook) {
    var h = {}, faces = [null, null];
    R.poll = function (buf, dt) { hook.input.fill(buf, dt); };
    R.hud = function (a) { for (var i = 0; i < AT.length; i++) h[AT[i]] = a[i]; hook.state(h); };
    R.on = function (s) { var o; try { o = JSON.parse(s); } catch (e) { G.console.error('bad message from Unity', s); return; } hook.heard(o); };
    // 描きなおした 1 枚（512×512）を返す。前と同じ顔なら null
    R.face = function (who, name, dt) { if (!G.FACE) return null; var v = hook.mouth ? hook.mouth(who) : ''; name = (hook.feel && hook.feel(who)) || name; return (faces[who] = faces[who] || newFace(IDS[who]))(v ? name.split(':')[0] + ':' + v : name, dt); };
  };
})(window);
