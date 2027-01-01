// 第5章の外伝「月の裏側」: 本編のファイルを読む前の用意。
//   本編の 40_stage.js（ステージの一覧と背景）は取りこまないので、その名前だけを先に置いておく。
(function () {
  'use strict';
  var R = window.REBELL;
  R.IMG = {}; R.BG = {}; R.VK = 5;      // VK = 1 px が、計器の座標（1920 x 1080）でいくつか
  R.STAGES = [{ id: 'moonbase', len: 384, ground: [], solids: [], platRects: [], enemies: [], items: [], checkpoints: [], boss: { trigger: 1e9 } }];
  R.openMap = function () { };
  R.dot = function (v) { return Math.round(v * 2.5) / 2.5; };      // 絵の 1 ドット（0.4 px）に合わせる。本編の描く役（55_render.js）の位置合わせは、組み立てのときに これへ替わる
})();
