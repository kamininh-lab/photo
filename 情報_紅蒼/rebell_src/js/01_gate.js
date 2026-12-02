// 起動したときのパスワード画面（2026-12-02 の要望「起動した段階で、パスワード入力の画面も追加してほしい。パスワードは PHOTO、大文字のみ対応」）。
//   正しいパスワード（大文字の PHOTO。小文字の photo は通さない）を入れるまで、ゲームは始まらない（90_main.js の frame が R.locked を見る）。
//   パスワードそのものはソースに書かず、ハッシュで比べる。ただし、ゲームはブラウザの中だけで動くので、本当の鍵ではない（目かくし程度）。
//   確認用の場面（R.step で動かすもの）は、この画面に関係なく動く。
(function () {
  'use strict';
  var R = window.REBELL;
  var HASH = 413296067;      // fnv('PHOTO')
  function fnv(s) { var h = 2166136261; for (var i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) >>> 0; } return h; }
  R.locked = true;
  function build() {
    var box = document.createElement('div'); box.id = 'gate';
    box.setAttribute('style', 'position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;' +
      'background:radial-gradient(ellipse at 50% 40%, #241050 0%, #0b0620 55%, #05040f 100%);font-family:"DotGothic16","Yu Gothic UI","Meiryo",sans-serif;color:#fff;');
    var card = document.createElement('form'); card.autocomplete = 'off';
    card.setAttribute('style', 'width:min(86vw,520px);padding:28px 28px 22px;box-sizing:border-box;text-align:center;background:rgba(14,8,40,.88);' +
      'border:3px solid #c9b8ff;border-radius:14px;box-shadow:0 0 24px rgba(255,79,176,.45), inset 0 0 18px rgba(55,230,255,.18);');
    card.innerHTML =
      '<div style="font-size:clamp(26px,6vw,40px);letter-spacing:.08em;color:#ff4fb0;text-shadow:0 0 12px rgba(255,79,176,.8)">REBELL</div>' +
      '<div style="font-size:clamp(14px,3.4vw,18px);color:#ffb8e6;margin:4px 0 20px">― 紅蒼交錯 ―</div>' +
      '<label for="gatePw" style="display:block;font-size:clamp(14px,3.6vw,18px);margin-bottom:10px;color:#d8d0ff">パスワードを入力してください</label>' +
      '<input id="gatePw" type="password" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="32" ' +
      'style="width:100%;box-sizing:border-box;font:20px monospace;letter-spacing:.2em;text-align:center;padding:10px;color:#fff;background:#120a30;border:2px solid #37e6ff;border-radius:8px;outline:none">' +
      '<div id="gateMsg" style="min-height:1.6em;margin:10px 0 6px;font-size:clamp(13px,3.2vw,16px);color:#ff9db8"></div>' +
      '<button type="submit" style="font:inherit;font-size:clamp(15px,3.8vw,19px);padding:8px 34px;color:#fff;cursor:pointer;background:rgba(255,79,176,.35);border:2px solid #fff;border-radius:8px">決定</button>' +
      '<div style="margin-top:14px;font-size:12px;color:#8a82b0">大文字・小文字を区別します</div>';
    box.appendChild(card); document.body.appendChild(box);
    var inp = document.getElementById('gatePw'), msg = document.getElementById('gateMsg');
    card.addEventListener('submit', function (e) {
      e.preventDefault();
      if (fnv(inp.value) === HASH) {
        R.locked = false; box.parentNode.removeChild(box);
        var cv = document.getElementById('screen'); if (cv) cv.focus();
        if (R.onGesture) R.onGesture();
      } else {
        msg.textContent = 'パスワードがちがいます'; inp.value = ''; inp.focus();
        card.animate && card.animate([{ transform: 'translateX(-8px)' }, { transform: 'translateX(8px)' }, { transform: 'translateX(0)' }], { duration: 200 });
      }
    });
    setTimeout(function () { inp.focus(); }, 50);
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', build); else build();
})();
