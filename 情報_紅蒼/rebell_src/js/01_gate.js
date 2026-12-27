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
  // 見た目（2026-12-27、題を作りなおしたとき）: 読みこみ中の画面（template.html の #boot）と同じ場所に題字を置き、のびきった線が、そのまま下りて入力の線になる。
  //   うしろに、紅い月と蒼い月のふちの光。正しく入ると、二つの月が重なって（交錯）、暗くなって起動のロゴへ続く。
  var CSS = '.gate{position:fixed;inset:0;z-index:50;display:flex;align-items:center;justify-content:center;overflow:hidden;color:#fff;background:radial-gradient(ellipse at 50% 42%,#1c0f3a 0%,#0b0620 55%,#05040f 100%);font-family:"DotGothic16","Yu Gothic UI","Meiryo",sans-serif}' +
    '.gate i{position:absolute;left:50%;top:44%;width:86vmin;height:86vmin;margin:-43vmin;border-radius:50%;opacity:0;animation:gtMoon 1.6s .1s ease-out forwards}' +
    '.gate i+i{--c:42,190,255;--d:30vmin;--a:255deg}.gate i:first-child{--c:255,40,76;--d:-30vmin;--a:105deg}' +
    '.gate i::before{content:"";position:absolute;inset:-12%;background:radial-gradient(circle closest-side,rgba(var(--c),.02) 0,rgba(var(--c),.06) 56%,rgba(var(--c),.34) 78.6%,rgba(var(--c),.95) 80.3%,rgba(var(--c),.26) 80.9%,rgba(var(--c),.07) 88%,rgba(var(--c),0) 100%);-webkit-mask-image:linear-gradient(var(--a),#000 14%,rgba(0,0,0,.1) 66%);mask-image:linear-gradient(var(--a),#000 14%,rgba(0,0,0,.1) 66%);animation:gtDrift 11s ease-in-out infinite alternate}' +
    '.gate i+i::before{animation-direction:alternate-reverse}' +
    '.gate form{position:relative;display:flex;flex-direction:column;align-items:center;margin:0;text-align:center}' +
    '.gate b{font:600 min(13vw,84px)/1.5 "REBELL Mincho","Yu Mincho",serif;letter-spacing:.06em}' +
    '.gate label{display:block;height:26px;margin-top:22px;font:600 18px/26px "REBELL Mincho","Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.1em;white-space:nowrap;color:#f3ecff}' +
    '.gate p{position:relative;width:min(60vw,420px);height:48px;margin:0}' +
    '.gate p::before,.gate p::after{content:"";position:absolute;left:0;right:0;bottom:0;height:2px;background:linear-gradient(90deg,#ff2448,#ff7ad1 50%,#2ad4ff)}' +
    '.gate p::after{height:10px;bottom:-4px;filter:blur(6px);opacity:0;transition:opacity .25s}.gate p:focus-within::after{opacity:.9}' +
    '.gate input{width:100%;height:46px;box-sizing:border-box;margin:0;padding:0 0 0 .4em;border:0;border-radius:0;background:none;color:#fff;caret-color:#ff7ad1;font:26px/46px monospace;letter-spacing:.4em;text-align:center;outline:none;-webkit-appearance:none;appearance:none}' +
    '.gate div,.gate small{height:26px;font-size:14px;line-height:28px;white-space:nowrap;color:#b9aede}.gate div{font-size:16px;color:#ff8fae}.gate div:empty,.gate div:not(:empty)+small{display:none}' +
    '.gate button{position:relative;width:200px;height:46px;margin:14px 0 4px;border:0;color:#fff;cursor:pointer;background:linear-gradient(90deg,#ff2448,#d3269a 40%,#5654ff 78%,#2abeff);clip-path:polygon(8% 0,100% 0,92% 100%,0 100%);font:600 21px/46px "REBELL Mincho","Yu Mincho","Hiragino Mincho ProN",serif;letter-spacing:.5em;text-indent:.5em;text-shadow:0 1px 4px rgba(10,4,32,.8);outline:none;-webkit-tap-highlight-color:transparent;transition:filter .15s}' +
    '.gate button:hover,.gate button:focus-visible{filter:brightness(1.3) saturate(1.1)}' +
    '.gate p,.gate label,.gate small,.gate button{animation:gtIn .5s .25s ease-out both}.gate p{animation:gtLine .55s cubic-bezier(.2,.8,.2,1) both}.gate input{animation:gtIn .5s .3s both}' +
    '.gate.ok{pointer-events:none;opacity:0;transition:opacity .5s .28s}.gate.ok form{opacity:0;transform:scale(1.03);transition:opacity .26s,transform .4s}.gate.ok i{transform:none!important;opacity:1;animation:none;transition:transform .5s cubic-bezier(.5,0,.2,1)}' +
    '@keyframes gtMoon{from{opacity:0;transform:translateX(calc(var(--d)*1.35))}to{opacity:1;transform:translateX(var(--d))}}@keyframes gtDrift{from{transform:translate(-.8vmin,-.6vmin)}to{transform:translate(.8vmin,.6vmin)}}' +
    '@keyframes gtIn{from{opacity:0}to{opacity:1}}@keyframes gtLine{from{transform:translateY(-60px)}to{transform:none}}' +
    '@media (prefers-reduced-motion:reduce){.gate i::before{animation:none}@keyframes gtMoon{from{opacity:0;transform:translateX(var(--d))}to{opacity:1;transform:translateX(var(--d))}}}';
  function build() {
    var st = document.createElement('style'), box = document.createElement('div'); st.textContent = CSS; document.head.appendChild(st);
    box.id = 'gate'; box.className = 'gate';
    box.innerHTML = '<i></i><i></i><form autocomplete="off"><b>' + (window.REBELL_LOGO ? '' : 'REBELL') + '</b><label for="gatePw">パスワードを入力してください</label>' +
      '<p><input id="gatePw" type="password" autocapitalize="characters" autocorrect="off" spellcheck="false" maxlength="32"></p>' +
      '<div id="gateMsg" role="alert"></div><small>大文字・小文字を区別します</small><button type="submit">決定</button></form>';
    document.body.appendChild(box);
    var card = box.querySelector('form'), inp = document.getElementById('gatePw'), msg = document.getElementById('gateMsg'), lg = box.querySelector('b');
    if (R.Logo) { R.Logo.put(lg, lg.clientWidth || 640); R.bootDone(); }      // 読みこみ中の画面と、入れかわる
    inp.addEventListener('input', function () { if (inp.value) msg.textContent = ''; });
    card.addEventListener('submit', function (e) {
      e.preventDefault();
      if (fnv(inp.value) === HASH) {
        R.locked = false; box.removeAttribute('id'); inp.blur(); inp.disabled = true; box.className = 'gate ok'; setTimeout(function () { if (box.parentNode) box.parentNode.removeChild(box); }, 820);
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
