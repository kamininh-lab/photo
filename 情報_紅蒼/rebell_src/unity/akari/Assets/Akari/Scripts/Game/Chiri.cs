using System.IO;
using System.IO.Compression;
using UnityEngine;

namespace Akari
{
    /// <summary>
    /// 奄美大島の地理。Blender が組んだ面の高さ（16 m ごと）と、海岸線からの遠さを、計算と絵の両方に使う。
    /// 場所の数は、島の南西の角を 0 とする m（x = 東、z = 北、1 倍の大きさ。65,536 m 四方）
    /// </summary>
    public sealed class Chiri
    {
        public const int N = 4096; public const float KEN = 65536;
        public readonly ushort[] taka; public readonly byte[] kishi; public readonly Texture2D tTaka, tNor; static float[] half;

        static void Yomu(Stream z, byte[] b, int o) { for (int n = 0; n < N;) { int r = z.Read(b, o + n, N - n); if (r <= 0) throw new System.Exception("地形の箱が短い"); n += r; } }
        static Stream Hodoki(byte[] b) { return new DeflateStream(new MemoryStream(b), CompressionMode.Decompress); }

        /// <summary>
        /// bt 高さ、bk 海岸線からの遠さ（ちぢめたまま）。ほどいた物の写しを持たず、1 行ずつ、もとの数へもどす。絵も、絵の置き場へじかに書く。
        /// ブラウザーでは、1 こまの中で使った置き場は、そのこまが終わるまで空かず、ふえた分は返らない。写しを持つと、ここだけで 500 MB をこえていた
        /// </summary>
        public Chiri(byte[] bt, byte[] bk, int min)
        {
            // 前の点との差から、もとの高さ（0.5 m ごと）へもどす。箱は、下の桁の板、上の桁の板の順
            taka = new ushort[N * N]; var g = new byte[N]; using (var z = Hodoki(bt))
            {
                for (int k = 0; k < N * N; k += N) { Yomu(z, g, 0); for (int x = 0; x < N; x++) taka[k + x] = g[x]; }
                for (int y = 0, k = 0; y < N; y++) { Yomu(z, g, 0); for (int x = 0; x < N; x++, k++) { int q = taka[k] | g[x] << 8, e = (q >> 1) ^ -(q & 1), p = x > 0 && y > 0 ? taka[k - N] + taka[k - 1] - taka[k - N - 1] : x > 0 ? taka[k - 1] : y > 0 ? taka[k - N] : 0; taka[k] = (ushort)(p + e); } }
            }
            kishi = new byte[N * N]; using (var z = Hodoki(bk))
                for (int y = 0, k = 0; y < N; y++) { Yomu(z, kishi, k); for (int x = 0; x < N; x++, k++) { int q = kishi[k], e = (q >> 1) ^ -(q & 1), p = x > 0 && y > 0 ? kishi[k - N] + kishi[k - 1] - kishi[k - N - 1] : x > 0 ? kishi[k - 1] : y > 0 ? kishi[k - N] : 0; kishi[k] = (byte)(p + e); } }
            // 高さの絵は、平方根にして半分の精度で持つ（低い所ほど細かく）。min = 2 なら、絵を半分の細かさに
            var root = new ushort[2048]; for (int i = 0; i < 2048; i++) root[i] = Mathf.FloatToHalf(Mathf.Sqrt(i * 0.5f)); int M = N / min; const float s = 0.5f / 32;
            tTaka = new Texture2D(M, M, TextureFormat.RHalf, true, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, hideFlags = HideFlags.HideAndDontSave, name = "takasa" };
            { var h = tTaka.GetPixelData<ushort>(0); for (int y = 0, k = 0; y < M; y++) for (int x = 0, a = y * min * N; x < M; x++, k++, a += min) h[k] = root[taka[a]]; } tTaka.Apply(true, true);
            tNor = new Texture2D(M, M, TextureFormat.RGBA32, true, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave, name = "katamuki" }; var n = tNor.GetPixelData<Color32>(0);
            for (int y = 0, k = 0; y < M; y++) for (int x = 0; x < M; x++, k++)
            {
                int a = y * min * N + x * min, xp = x * min < N - 1 ? 1 : 0, yp = y * min < N - 1 ? N : 0; float h0 = taka[a], h1 = taka[a + xp], h2 = taka[a + yp], h3 = taka[a + xp + yp]; if (h0 + h1 + h2 + h3 == 0) { n[k] = new Color32(128, 128, kishi[a], 255); continue; }
                float gx = (h1 + h3 - h0 - h2) * s, gz = (h2 + h3 - h0 - h1) * s, l = 1 / Mathf.Sqrt(gx * gx + gz * gz + 1); n[k] = new Color32((byte)(127.5f - gx * l * 127), (byte)(127.5f - gz * l * 127), kishi[a], 255);
            }
            tNor.Apply(true, true);
        }
        float At(int x, int z) { x = Mathf.Clamp(x, 0, N - 1); z = Mathf.Clamp(z, 0, N - 1); return taka[z * N + x]; }
        /// <summary>地面（海なら水面）の高さ。絵と同じに、平方根のまま間をとる（なぎさで、物が浮かないように）</summary>
        public float Takasa(float x, float z) { if (x < 0 || z < 0 || x > KEN || z > KEN) return 0; x /= 16; z /= 16; int i = (int)x, j = (int)z; float a = x - i, b = z - j; float h0 = At(i, j), h1 = At(i + 1, j), h2 = At(i, j + 1), h3 = At(i + 1, j + 1); if (h0 + h1 + h2 + h3 == 0) return 0; float h = Mathf.Lerp(Mathf.Lerp(Mathf.Sqrt(h0), Mathf.Sqrt(h1), a), Mathf.Lerp(Mathf.Sqrt(h2), Mathf.Sqrt(h3), a), b); return h * h * 0.5f; }
        /// <summary>海岸線からの遠さ（m。陸が正、海が負。±500 で止まる）</summary>
        public float Kishi(float x, float z) { int i = (int)(x / 16), j = (int)(z / 16); return i < 0 || j < 0 || i >= N || j >= N ? -508 : (kishi[j * N + i] - 128) * 4; }
        public Vector2 Katamuki(float x, float z, float e = 40) { return new Vector2(Takasa(x + e, z) - Takasa(x - e, z), Takasa(x, z + e) - Takasa(x, z - e)) / (2 * e); }
    }
}
