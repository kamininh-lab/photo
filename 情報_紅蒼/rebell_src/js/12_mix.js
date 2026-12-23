// ステージごとの、曲（BGM）と効果音のつりあい
//   2026-12-24 のユーザーの要望「月詠ルイの出てくるステージの BGM が小さく、効果音が大きいので、バランスを調整してほしい」。数（dB）は私の解釈
//   表にあるステージのあいだだけ効く。題・クリア・ゲームオーバーの曲が鳴ると、ふだんの大きさにもどる。大きさの確かめは dev/zentai_cdp/t_mix.js（T40）
(function () {
  'use strict';
  var R = window.REBELL; if (!R) return;
  // sfx = 効果音に足す dB（小さくするので負）。each = その音だけ、さらに足す dB。crowd = 混んだときに、くり返しの音をさらに小さく（10_codex_audio.js の trim）
  var STAGE = {
    ohama: { sfx: -5 },      // 第3章 第2話 大浜海岸
    koniya: { sfx: -6, each: { crystal: -6 }, crowd: true },      // 第3章 第5話 古仁屋（影の群れで、1 秒に 17 回も鳴ることがある。crystal = ひっきりなしに撃つ武器の音）
    yurigahama: { sfx: -3, each: { uta_don: 4, uta_ka: 6, uta_clap: 5, uta_hyoshi: 3 } },      // 第4章 第5話 百合ヶ浜（歌合の太鼓・手拍子・拍子木は、手ごたえに要るので下げない。大きくした曲に埋もれないように）
    twinMoon: { sfx: -5 }      // 第4章 外伝 月が分かたれた夜
  };
  // 曲に足す dB。もとの小さい曲ほど大きく上げて、どの曲も同じくらい（-23 LUFS あたり）に聞こえるように
  var TUNE = { umi: 4.8, koniya: 4.2, eclipse: 8, boss: 2.6, moon: 6.8, uta_jo: 5, uta: 3.5, uta_kyu: 3, kamiyo: 3.4, kamiyo_ikusa: 2.8, shoku: 3.4, wakare: 4.6 };
  var PLAIN = { title: 1, clear: 1, gameover: 1 };

  // これから鳴らす曲 name のつりあい（00_core.js の R.bgm が、鳴らす前に音のモジュールへ渡す）。null = ふだんの大きさ。id は、ほかのステージの分を調べるとき
  R.mixOf = function (name, id) {
    var S = R.game && R.game.S, M = STAGE[id || (S && S.id)];
    return !M || PLAIN[name] ? null : { bgm: TUNE[name] || 0, sfx: M.sfx, each: M.each || null, crowd: !!M.crowd };
  };
})();
