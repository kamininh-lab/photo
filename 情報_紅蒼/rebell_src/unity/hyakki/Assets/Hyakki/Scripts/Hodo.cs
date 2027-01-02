using System;

namespace Hyakki
{
    /// <summary>
    /// 絵の細かさ（画面の何割で描くか）を、速さを見ながら自分で決める。
    /// 下げても速くならない時は、機械ではなく、画面の書きかえの上限（リモート接続、電池を長持ちさせる設定、30 Hz の画面）か、絵とは別の重さが元なので、
    /// 元の細かさへ戻して、その速さを「この画面のいちばん」とおぼえる。Unity の物は使わない（クラウドで、いろいろな機械のまねをして試せる）
    /// </summary>
    public sealed class Hodo
    {
        public const float SITA = 0.55f; const float MADO = 0.7f;
        /// <summary>いまの細かさ。この画面で出せる、いちばんの速さ（こま/秒）。ならした速さ</summary>
        public float s = 1, saikou = 60, fps = 60;
        float t, slowT, ue = 1, ueT, mae, maeV, temae, sum; int n, osoi, haya, miru, mado;

        float hajime = 60;
        /// <summary>この画面の書きかえが、1 秒に何回か（ページが、読みこみの間に数える）。60 より遅い画面なら、それを「いちばん」として始める。粗くしてみる試しが要らない</summary>
        public void Jougen(float hz) { if (hz < 20 || hz > 56) return; hajime = saikou = hz; }
        /// <summary>はじめから見なおす（細かさの設定を替えた時）</summary>
        public void Reset() { s = 1; saikou = hajime; ue = 1; ueT = 0; t = slowT = sum = 0; n = osoi = haya = miru = mado = 0; }

        /// <summary>一こま進める。細かさが変わったら true。miruka = いまは見て決める時か（題の画面と休みの間は、速さをならすだけ）</summary>
        public bool Tick(float dt, bool miruka)
        {
            fps += (1 / Math.Max(dt, 1e-3f) - fps) * 0.05f; if (!miruka) { t = 0; n = 0; return false; } ueT -= dt; if (ueT <= 0) ue = 1; t += dt; n++; if (t < MADO) return false;
            float v = n / t, w = t; t = 0; n = 0; if (v > saikou) saikou = Math.Min(60, v);
            // 替えた後の様子見。替えた直後の一つは、描く場所の作り直しが混じるので見ない
            if (miru > 0)
            {
                if (mado++ == 0) { sum = 0; return false; }
                sum += v; if (mado < 4) return false; v = sum / 3;
                if (miru == 1) { if (v > maeV * 1.10f || v > 56) { miru = 0; ue = Math.Max(SITA, mae - 0.05f); ueT = 90; return false; } if (s > SITA + 0.01f) { temae = v; return Kaeru(SITA, 1); } temae = v; return Kaeru(mae, 2); }
                miru = 0; if (v < temae * 0.90f) { ue = Math.Max(SITA, mae - 0.05f); ueT = 90; return Kaeru(SITA, 0); }
                saikou = Math.Max(12, Math.Max(v, temae)); osoi = haya = 0; slowT = 0; return false;
            }
            if (v < saikou * 0.60f) { if (++osoi >= 2) { osoi = 0; return Sageru(Mathc(s * Math.Min(0.92f, Math.Max(0.66f, (float)Math.Sqrt(v / (saikou * 0.93f))))), v); } } else osoi = 0;
            slowT += w; if (slowT < 2.5f) return false; slowT = 0;
            if (fps < saikou * 0.77f) { haya = 0; return Sageru(Mathc(s - 0.1f), v); }
            if (fps > saikou * 0.975f && s < ue - 0.01f) { if (++haya >= 5) { haya = 0; s = Math.Min(ue, s + 0.08f); slowT = -MADO; return true; } } else haya = 0;
            return false;
        }
        static float Mathc(float x) { return Math.Max(SITA, Math.Min(1, x)); }
        bool Sageru(float to, float v) { if (s <= SITA + 0.01f) return false; mae = s; maeV = v; return Kaeru(to, 1); }
        bool Kaeru(float to, int m) { miru = m; mado = 0; sum = 0; osoi = haya = 0; slowT = 0; fps = Math.Min(60, Math.Max(fps, saikou * 0.87f)); if (Math.Abs(s - to) < 0.004f) return false; s = to; return true; }
    }
}
