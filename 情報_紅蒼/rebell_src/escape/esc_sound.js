// ---------- 音のオン・オフ（2026-12-22）----------
// 外伝の音が鳴るのは、次の 2 つが そろうときだけ:
//   (1) このページの設定がオン（ESC_SND.own）。N キーと、一時停止の「操作と設定」の「音」で切りかえて、端末に覚える（もとのゲームのまま。SAVE の snd）
//   (2) REBELL 本体が消音でない（ESC_SND.ext が偽）。本体の M キーの消音。REBELL の中で開いたときだけ、本体の入口（rebell_src/js/79_hime_escape.js）から届く:
//       開くときは合図 #mute（指のときは #touch-mute）、開いているあいだは mute の知らせ（{ type: 'rebell-escape', event: 'mute', muted }）
//       このページが知らせを聞けるようになったら、ready を送る（{ type: 'rebell-escape', event: 'ready' }）。本体は、いまの消音を mute の知らせで答える
//       （合図は開いたときのものなので、「はじめからやり直す」でページを読みこみ直すと古い。答えで合う）
// AU.on は、その結果（いま鳴らすか）。もとのコード（auStart・auSet・auLive・設定のボタンの表示）は、これまでどおり AU.on だけを見る。
// このページでオンにしたとき、本体が消音なら、本体の消音も解く（そうしないと、オンにしても鳴らない）。オフにしたときは、本体へ知らせない（このページだけが静かになる。前と同じ）。
// 本体の消音は、端末には覚えない（覚えるのは own だけ）: 消音のまま開いても、次に消音でなく開けば鳴る。
// つなぎ目（tools/make_escape.py が、もとのゲームの 4 か所を置きかえる）: loadSave → escSndLoad / save → ESC_SND.own / N キー・設定のボタン → escSndSet。ESC.init → escSndInit。
// テストは rebell_src/dev/esc_sound_test.js（この断片だけを、にせものの AU・親の窓の上で動かす）
const ESC_SND = { own: true, ext: false };
function escSndApply() { AU.on = ESC_SND.own && !ESC_SND.ext; }
function escSndLoad(v) { ESC_SND.own = !!v; escSndApply(); }      // 端末に覚えていた設定（loadSave から）
function escSndTell(msg) { try { window.parent.postMessage(msg, '*'); } catch (e) { /* 親がいない */ } }      // 本体（親の窓）へ知らせる
function escSndSet(on) {                                           // このページで切りかえた（N キー・設定のボタン）。呼んだ側が、このあと auStart と applyEnv（表示・音量・保存）をする
  ESC_SND.own = !!on;
  if (on && ESC_SND.ext) { ESC_SND.ext = false; escSndTell({ type: 'rebell-escape', event: 'mute', muted: false }); }      // オンにしたとき 本体が消音なら、本体の消音も解く
  escSndApply();
}
function escSndShow() {                                            // 設定の「音」のボタンの表示と音量を、いまの AU.on に合わせる（applyEnv の、音のところだけ。保存はしない）
  for (const b of document.querySelectorAll('[data-snd]')) b.classList.toggle('sel', (b.dataset.snd === '1') === AU.on);
  auSet();
}
function escSndInit() {                                            // ESC.init から（ESC.embedded が決まったあと。loadSave は、その前に済んでいる）
  if (!ESC.embedded) return;                                       // 単独で開いたとき: 本体はいない
  if (/(^|[#&-])mute\b/.test(location.hash)) { ESC_SND.ext = true; escSndApply(); }      // 開いたときの本体の消音。ページを読みこみ直すと（「はじめからやり直す」）古くなるので、下で たずね直す
  addEventListener('message', e => {
    const d = e.data;
    if (e.source !== window.parent || !d || d.type !== 'rebell-escape' || d.event !== 'mute') return;      // 本体（親の窓）からの知らせだけ
    ESC_SND.ext = !!d.muted; escSndApply();
    if (AU.on && ST.started) auStart();                            // 解けた: 鳴らしはじめる（操作の外なので、ブラウザーが止めていたら、次の操作で鳴る: ESC.key）
    escSndShow();
  });
  escSndTell({ type: 'rebell-escape', event: 'ready' });          // 聞けるようになった: 本体が、いまの消音を答える（上の聞き手が受ける）
}
