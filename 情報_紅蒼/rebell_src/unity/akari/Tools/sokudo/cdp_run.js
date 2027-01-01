// ヘッドレス Edge を DevTools でつないで、ページを実寸で撮る（確認用。作業フォルダーの外に置く）。
//   node cdp_run.js <scenario.js> <outDir> [port]
//   scenario.js は module.exports = async function (api) { ... }。
//   api: nav(url, { manual }) / ev(expr) / shot(name) / size(w, h, { touch, mobile }) / sleep(ms) / key(k) / click(x, y) / touch(x, y) / log(...) / send(命令, 値)
//   dev/zentai_cdp/cdp_run.js の写しに、send を足した物（2026-12-31）。koukai_tsuru.js の c・d・e が使う
//   CDP_ALLOW = つないでよい所（, で区切る）。公開の index.html は fonts.googleapis.com と fonts.gstatic.com も要る
//   manual: true のとき、ページの requestAnimationFrame を止める（__vtick(ms) で 1 コマずつ進める。__hana.run(秒) でも進む）。
//   CDP_EDGE = 動かすブラウザー（無ければ Edge）。つなぎが切れた時・60 秒 返事が無い時は、待ちつづけずに、わけを書いて終わる（CDP_MACHI で秒を変える）
//   外のネットワークは切る（127.0.0.1 だけ）。音は出さない。プロフィールは作業用フォルダーの中（ユーザーのブラウザーとは別）。
'use strict';
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');

const EDGE = process.env.CDP_EDGE || 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe';
const scenarioPath = path.resolve(process.argv[2]);
const outDir = path.resolve(process.argv[3]);
const port = +(process.argv[4] || 9741);
const profile = path.join(path.dirname(outDir), 'edge_profile_' + port);
fs.mkdirSync(outDir, { recursive: true }); try { fs.rmSync(profile, { recursive: true, force: true }); } catch (e) { }      // いつも、まっさらな記録から始める（前の検査の続きが残らないように）

const INJECT = `(function () {
  var q = [], vt = 0;
  window.requestAnimationFrame = function (cb) { q.push(cb); return q.length; };
  window.cancelAnimationFrame = function () {};
  window.__vtick = function (ms) { vt += ms; var a = q; q = []; a.forEach(function (cb) { cb(vt); }); return a.length; };
})();`;

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const args = ['--headless=new', '--no-first-run', '--hide-scrollbars', '--disable-background-networking', '--disable-component-update', '--disable-sync',
    '--disable-default-apps', '--no-default-browser-check', '--disable-background-timer-throttling', '--disable-renderer-backgrounding', '--mute-audio',
    '--host-resolver-rules=MAP * ~NOTFOUND , EXCLUDE 127.0.0.1' + (process.env.CDP_ALLOW || '').split(',').filter(Boolean).map(h => ' , EXCLUDE ' + h).join(''), '--remote-debugging-port=' + port, '--remote-allow-origins=*',
    '--user-data-dir=' + profile, '--window-size=1280,720'].concat((process.env.CDP_ARGS || '').split(' ').filter(Boolean), ['about:blank']);      // CDP_ARGS = 追加の起動の指定（例 --disable-gpu）
  const proc = spawn(EDGE, args, { stdio: 'ignore' });
  let exited = false; proc.on('exit', () => { exited = true; });
  const logLines = [];
  const log = (...a) => { const s = a.map(x => typeof x === 'string' ? x : JSON.stringify(x)).join(' '); logLines.push(s); console.log(s); };
  let wsUrl = null;
  for (let i = 0; i < 80 && !wsUrl; i++) {      // 起動した msedge.exe は、別のプロセスに引きついで すぐ終わることがある（2026-12-22）。口が開くかだけを見る
    await sleep(250);
    try { const list = await (await fetch('http://127.0.0.1:' + port + '/json')).json(); const pg = list.find(t => t.type === 'page'); if (pg) wsUrl = pg.webSocketDebuggerUrl; } catch (e) { }
  }
  if (!wsUrl) { console.log('no devtools target (exited=' + exited + ')'); try { proc.kill(); } catch (e) { } process.exit(1); }
  const ws = new WebSocket(wsUrl);
  await new Promise((res, rej) => { ws.onopen = res; ws.onerror = rej; });
  let id = 0; const pending = new Map(); const pageEvents = [];
  ws.onmessage = ev => {
    const m = JSON.parse(ev.data);
    if (m.id && pending.has(m.id)) { const p = pending.get(m.id); pending.delete(m.id); if (m.error) p.rej(new Error(m.error.message)); else p.res(m.result); return; }
    if (m.method === 'Runtime.exceptionThrown') { const d = m.params.exceptionDetails; pageEvents.push('EXCEPTION: ' + (d.exception && d.exception.description ? d.exception.description : d.text)); }
    else if (m.method === 'Runtime.consoleAPICalled' && (m.params.type === 'error' || m.params.type === 'warning')) pageEvents.push('console.' + m.params.type + ': ' + m.params.args.map(a => a.value !== undefined ? a.value : a.description).join(' '));
    else if (m.method === 'Log.entryAdded' && (m.params.entry.level === 'error' || m.params.entry.level === 'warning')) pageEvents.push('log.' + m.params.entry.level + ': ' + m.params.entry.text + (m.params.entry.url ? ' <' + m.params.entry.url + '>' : ''));
  };
  // つなぎが切れると、返事はもう来ない。待っている物をぜんぶ「失敗」にして、台本を終わらせる（2026-12-31。PC の網がとぎれた時、ずっと待ちつづけた）
  let kireta = '';
  const kiru = why => { if (kireta) return; kireta = why; pending.forEach(p => p.rej(new Error(why))); pending.clear(); };
  ws.onclose = () => kiru('ブラウザーとのつなぎが切れた');
  const send = (method, params) => new Promise((res, rej) => { if (kireta) { rej(new Error(kireta)); return; } const i = ++id; pending.set(i, { res, rej }); ws.send(JSON.stringify({ id: i, method, params: params || {} })); });
  const MACHI = +(process.env.CDP_MACHI || 60);      // 生きているかを、ときどき聞く。ページが重いだけなら、ブラウザーの側はすぐに答える
  const kiku = setInterval(() => { let kita = false; send('Browser.getVersion').then(() => { kita = true; }, () => { kita = true; }); setTimeout(() => { if (!kita) kiru('ブラウザーから ' + MACHI + ' 秒 返事が無い'); }, MACHI * 1000).unref(); }, Math.min(20, MACHI) * 1000); kiku.unref();
  await send('Page.enable'); await send('Runtime.enable'); await send('Log.enable');
  let injectId = null;
  // 読みこむ先の差しかえ（map: [[元の URL に含まれる字, 置きかえる字], …]）。ページから見える URL は元のまま。
  let maps = [];
  const onPaused = m => {
    let url = m.params.request.url, to = url;
    maps.forEach(p => { if (to.indexOf(p[0]) >= 0) to = to.replace(p[0], p[1]); });
    send('Fetch.continueRequest', to === url ? { requestId: m.params.requestId } : { requestId: m.params.requestId, url: to }).catch(() => { });
  };
  const prevOnMessage = ws.onmessage;
  const ukeru = {};      // 台本が自分で受けたい知らせ（api.on。kiroku が使う）
  ws.onmessage = ev => { const m = JSON.parse(ev.data); if (m.method === 'Fetch.requestPaused') { onPaused(m); return; } if (m.method && ukeru[m.method]) { ukeru[m.method](m.params); return; } prevOnMessage(ev); };
  const api = {
    log, sleep, outDir, send,
    on: (n, f) => { ukeru[n] = f; },
    events: () => pageEvents.splice(0),
    async map(list) { maps = list || []; if (maps.length) await send('Fetch.enable', { patterns: [{ urlPattern: '*' }] }); else await send('Fetch.disable'); },
    async size(w, h, o) {
      o = o || {};
      await send('Emulation.setDeviceMetricsOverride', { width: w, height: h, deviceScaleFactor: o.dpr || 1, mobile: !!o.mobile });
      await send('Emulation.setTouchEmulationEnabled', { enabled: !!o.touch, maxTouchPoints: o.touch ? 5 : 1 });
    },
    async media(features) { await send('Emulation.setEmulatedMedia', { features: features || [] }); },      // 例 [{ name: 'prefers-reduced-motion', value: 'reduce' }]
    async nav(url, o) {
      o = o || {};
      if (injectId) { await send('Page.removeScriptToEvaluateOnNewDocument', { identifier: injectId }); injectId = null; }
      if (o.manual) injectId = (await send('Page.addScriptToEvaluateOnNewDocument', { source: INJECT + (o.pre ? '\n' + o.pre : '') })).identifier;      // o.pre = ページのスクリプトより前に動かす追加の JS
      await send('Page.navigate', { url });
      for (let i = 0; i < 200; i++) { await sleep(100); try { if ((await api.ev('document.readyState')) === 'complete') break; } catch (e) { } }
    },
    async ev(expr) {
      const r = await send('Runtime.evaluate', { expression: expr, returnByValue: true, awaitPromise: true });
      if (r.exceptionDetails) throw new Error('page exception: ' + (r.exceptionDetails.exception && r.exceptionDetails.exception.description ? r.exceptionDetails.exception.description : r.exceptionDetails.text));
      return r.result.value;
    },
    async shot(name, o) {
      o = o || {};
      const r = await send('Page.captureScreenshot', { format: 'jpeg', quality: o.q || 88 });
      const f = path.join(outDir, name + '.jpg'); fs.writeFileSync(f, Buffer.from(r.data, 'base64')); return f;
    },
    async key(k, code) {
      const p = { key: k, code: code || '', windowsVirtualKeyCode: k.length === 1 ? k.toUpperCase().charCodeAt(0) : ({ Escape: 27, Enter: 13, ArrowLeft: 37, ArrowUp: 38, ArrowRight: 39, ArrowDown: 40, Backspace: 8 })[k] || 0 };
      await send('Input.dispatchKeyEvent', Object.assign({ type: 'keyDown' }, p)); await send('Input.dispatchKeyEvent', Object.assign({ type: 'keyUp' }, p));
    },
    async click(x, y) {
      await send('Input.dispatchMouseEvent', { type: 'mouseMoved', x, y });
      await send('Input.dispatchMouseEvent', { type: 'mousePressed', x, y, button: 'left', clickCount: 1 });
      await send('Input.dispatchMouseEvent', { type: 'mouseReleased', x, y, button: 'left', clickCount: 1 });
    },
    async touch(x, y) {
      await send('Input.dispatchTouchEvent', { type: 'touchStart', touchPoints: [{ x, y }] });
      await send('Input.dispatchTouchEvent', { type: 'touchEnd', touchPoints: [] });
    }
  };
  let code = 0;
  // 台本が catch で失敗をのみこんで回りつづけても、つなぎが切れて 10 秒たったら終わる
  const mihari = new Promise((_, rej) => { const t = setInterval(() => { if (kireta) { clearInterval(t); setTimeout(() => rej(new Error(kireta)), 10000); } }, 1000); t.unref(); }); mihari.catch(() => { });
  try { await Promise.race([require(scenarioPath)(api), mihari]); } catch (e) { code = 2; log('SCENARIO FAILED: ' + (e && e.stack ? e.stack : e)); }
  if (kireta) { code = 2; log('× つなぎ: ' + kireta + '（ページのせいとはかぎらない。もう一度 動かす）'); }
  const rest = pageEvents.splice(0); if (rest.length) { const c = {}; rest.forEach(q => { const k = String(q).replace(/<http[^>]*>/g, '').slice(0, 150); c[k] = (c[k] || 0) + 1; }); log('page events:', Object.keys(c).map(k => c[k] + 'x ' + k)); }
  fs.writeFileSync(path.join(outDir, 'log.txt'), logLines.join('\n') + '\n');
  if (!kireta) try { await Promise.race([send('Browser.close'), sleep(3000)]); } catch (e) { }
  await sleep(600);
  try { if (!exited) proc.kill(); } catch (e) { }
  process.exit(code);
})();
