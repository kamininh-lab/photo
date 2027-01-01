// ===== esc_kinji_off.js =====

// ============================================================
//  esc_kinji_off.js : 扉の鍵を開けた「誰か」は、まだ姿を見せない
//  ・2026-12-23 ユーザー「このキャラクターは脱出ゲームにまだ出さないように」。それまでは、城の中で 3 回、3D の姿で出ていた（2026-12-22〜23）
//  ・姿を見せる作り（esc_kinji.js と、モデルの esc_kinji_data.js）は、そのまま残してある。出すか出さないかは、tools/make_escape.py の KINJI で決める
//  ・ここは、出さないあいだ、その 2 つの代わりに差しこむ「何もしない」版。ゲーム本体（esc_game.js・esc_dread.js・esc_heishi.js）と make_escape.py が呼ぶ名前だけを置く
//    名前がそろっているかと、下の escInflate が esc_kinji.js と同じかは、dev/esc_kinji_off_test.js が確かめる
//  ・出る版（検査用。公開しない）は rebell_src/dev/hime_escape_kinji.html
// ============================================================
const ESC_KJ = { sc: 0, ph: 0, hush: 0 };      // sc = いまの場面（いつも 0 = なし）　ph = 場面の中の段　hush = 門の声を待たせる秒数

// ---------- 兵士のモデル（esc_heishi.js）も使う ----------
// 圧縮をほどく（deflate）。ブラウザーの DecompressionStream は iOS 15 にないので、自前で
function escInflate(s, size) {
  const out = new Uint8Array(size), LB = [3, 4, 5, 6, 7, 8, 9, 10, 11, 13, 15, 17, 19, 23, 27, 31, 35, 43, 51, 59, 67, 83, 99, 115, 131, 163, 195, 227, 258], LX = [0, 0, 0, 0, 0, 0, 0, 0, 1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 3, 4, 4, 4, 4, 5, 5, 5, 5, 0],
    DB = [1, 2, 3, 4, 5, 7, 9, 13, 17, 25, 33, 49, 65, 97, 129, 193, 257, 385, 513, 769, 1025, 1537, 2049, 3073, 4097, 6145, 8193, 12289, 16385, 24577], DX = [0, 0, 0, 0, 1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6, 7, 7, 8, 8, 9, 9, 10, 10, 11, 11, 12, 12, 13, 13], OR = [16, 17, 18, 0, 8, 7, 9, 6, 10, 5, 11, 4, 12, 3, 13, 2, 14, 1, 15];
  let p = 0, b = 0, n = 0, o = 0, last = 0;
  const bits = k => { while (n < k) { b |= s[p++] << n; n += 8; } const v = b & ((1 << k) - 1); b >>>= k; n -= k; return v; };
  const table = L => {                                                   // 符号の長さ → 早見表（逆さの符号で引く。下 4 ビットが長さ）
    let m = 1; for (const l of L) if (l > m) m = l;
    const c = new Uint16Array(17), nx = new Uint16Array(17), t = new Uint16Array(1 << m);
    for (const l of L) c[l]++; c[0] = 0;
    for (let i = 1, k = 0; i <= m; i++) { k = (k + c[i - 1]) << 1; nx[i] = k; }
    for (let v = 0; v < L.length; v++) { const l = L[v]; if (!l) continue; const k = nx[l]++; let r = 0; for (let i = 0; i < l; i++) r = r << 1 | (k >> i & 1); for (let i = r; i < t.length; i += 1 << l) t[i] = v << 4 | l; }
    return { t, k: (1 << m) - 1 };
  };
  const sym = T => { while (n < 15) { b |= s[p++] << n; n += 8; } const v = T.t[b & T.k], l = v & 15; if (!l || p > s.length + 4) throw new Error('モデルのデータがこわれている'); b >>>= l; n -= l; return v >> 4; };
  while (!last) {
    last = bits(1); const ty = bits(2); let A, D;
    if (ty === 0) { b = 0; p -= n >> 3; n = 0; let l = s[p] | s[p + 1] << 8; p += 4; while (l--) out[o++] = s[p++]; continue; }
    if (ty === 1) { const l = new Uint8Array(288); l.fill(8, 0, 144); l.fill(9, 144, 256); l.fill(7, 256, 280); l.fill(8, 280); A = table(l); D = table(new Uint8Array(30).fill(5)); }
    else {
      const hl = bits(5) + 257, hd = bits(5) + 1, hc = bits(4) + 4, cl = new Uint8Array(19), L = new Uint8Array(hl + hd); for (let i = 0; i < hc; i++) cl[OR[i]] = bits(3);
      const C = table(cl); for (let i = 0; i < hl + hd;) { const v = sym(C); if (v < 16) L[i++] = v; else { const w = v === 16 ? L[i - 1] : 0; let r = v === 16 ? 3 + bits(2) : v === 17 ? 3 + bits(3) : 11 + bits(7); while (r--) L[i++] = w; } }
      A = table(L.subarray(0, hl)); D = table(L.subarray(hl));
    }
    for (;;) {
      const v = sym(A); if (v < 256) { out[o++] = v; continue; } if (v === 256) break;
      let l = LB[v - 257] + bits(LX[v - 257]); const d = sym(D), f = DB[d] + bits(DX[d]); while (l--) { out[o] = out[o - f]; o++; }
    }
  }
  if (o !== size) throw new Error('モデルのデータが足りない'); return out;
}

const escKjStage = () => false;                // 場面の最中か（ひとりごと・城の物音を待たせるか）
function escKjInit() { }                       // モデルを読みはじめる
function escKjReset() { }                      // はじめから／つかまってやり直し
function escKjTick() { }                       // 毎コマ
function escKjHold() { return false; }         // 正門で、機兵を止めているか
function escKjGlow() { }                       // 火花と刃の光
function escKjPre() { }                        // 城を描く前（姿勢と影）
function escKjDraw() { }                       // 城の人や機兵のあと（姿）
