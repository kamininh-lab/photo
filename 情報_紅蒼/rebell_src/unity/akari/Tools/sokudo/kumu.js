// 送った 2 つの束（kara_1.part, kara_2.part）をつなぎ、いま書き出した Unity の 4 つをはめて、page.html を作る
//   node kumu.js 書き出しの Build フォルダー 束のフォルダー 出す所
'use strict';
const fs = require('fs'), path = require('path'), z = require('zlib'), [, , D, B, OUT] = process.argv;
let t = z.gunzipSync(Buffer.concat(['kara_1.part', 'kara_2.part'].map(n => fs.readFileSync(path.join(B, n))))).toString('utf8');
for (const n of ['web.data', 'web.wasm', 'web.framework.js']) { const a = '@@' + n + '@@'; if (t.split(a).length !== 2) throw new Error('目印が無い ' + n); t = t.split(a).join(z.gzipSync(fs.readFileSync(path.join(D, n)), { level: 6 }).toString('base64')); }
// 束より新しい boot.js（rebell_src/stages/akari の物）が、束のフォルダーに置いてあれば、それにさしかえる
const J = path.join(B, 'boot.js'); if (fs.existsSync(J)) { const k = t.indexOf('D = G.document, have = {}'), i = t.lastIndexOf('<script>', k), e = t.indexOf('</script>', k); if (k < 0 || i < 0 || e < 0) throw new Error('boot.js の場所が無い'); t = t.slice(0, i) + '<script>\n' + fs.readFileSync(J, 'utf8').replace(/<\/(script)/gi, '<\\/$1') + '\n' + t.slice(e); console.log('boot.js をさしかえた'); }
t = t.split('@@loader@@').join(fs.readFileSync(path.join(D, 'web.loader.js'), 'utf8').replace(/\r\n/g, '\n').replace(/<\/(script)/gi, '<\\/$1').trim()); fs.writeFileSync(OUT, t); console.log('組んだ', (fs.statSync(OUT).size / 1e6).toFixed(2), 'MB');
