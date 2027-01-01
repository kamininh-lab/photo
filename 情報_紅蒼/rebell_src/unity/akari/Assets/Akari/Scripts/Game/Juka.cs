using UnityEngine;

namespace Akari
{
    /// <summary>
    /// 樹冠：空から見おろした森の、木の頭のならび。くりかえしの絵 1 枚（512 m 四方）に、面の傾き（rg）と、
    /// 低い日を隣の木がさえぎる角（b。方位 288 度の日だけ。この空の日は、いつもその方にある）と、葉の明るさ（a。高い木ほど明るく、1 本ずつ変える）を焼く。
    /// 木を 1 本ずつ立てるには遠すぎる所（落下の時、高い所、3 km の先）の森を、ひかりとかげで木の形に見せる
    /// </summary>
    public static class Juka
    {
        public const float KEN = 512;
        static float[] h, iro; static int N; static float ppm;      // ppm：1 m の点の数
        static uint s; static float R() { s ^= s << 13; s ^= s >> 17; s ^= s << 5; return (s & 0xffffff) / 16777216f; }
        static void Maru(float x, float y, float r, float top, float f, float c0)      // 丸い頭を 1 つ、高さの絵に置く（m）
        {
            x *= ppm; y *= ppm; float q = r * ppm, i2 = 1 / (q * q); int x0 = Mathf.FloorToInt(x - q), x1 = (int)(x + q) + 1, y0 = Mathf.FloorToInt(y - q), y1 = (int)(y + q) + 1, m = N - 1; f *= r;
            for (int j = y0; j <= y1; j++) { int o = (j & m) * N; float dy = j - y, b = 1 - dy * dy * i2; if (b <= 0) continue; for (int i = x0; i <= x1; i++) { float dx = i - x, c = b - dx * dx * i2; if (c <= 0) continue; float z = top - f * (1 - Mathf.Sqrt(c)); int k = o + (i & m); if (z > h[k]) { h[k] = z; iro[k] = c0; } } }
        }
        public static Texture2D Tsukuru(bool karui)
        {
            N = karui ? 512 : 1024; ppm = N / KEN; h = new float[N * N]; iro = new float[N * N]; for (int i = 0; i < iro.Length; i++) iro[i] = 0.6f; s = 20270101;
            const int C = 78; const float A = KEN / C; var mura = new float[9 * 9]; for (int i = 0; i < 81; i++) mura[i] = R();
            for (int j = 0; j < C; j++) for (int i = 0; i < C; i++)
            {
                float u = R(), r = 3.5f + 3.9f * u * u, x = (i + 0.08f + 0.84f * R()) * A, y = (j + 0.08f + 0.84f * R()) * A, gx = x / KEN * 9, gy = y / KEN * 9; int a = (int)gx % 9, b = (int)gy % 9, a1 = (a + 1) % 9, b1 = (b + 1) % 9; float p = gx - (int)gx, q = gy - (int)gy; p = p * p * (3 - 2 * p); q = q * q * (3 - 2 * q);
                float top = 1.6f + 0.50f * r + 1.9f * R() + 3.2f * Mathf.Lerp(Mathf.Lerp(mura[b * 9 + a], mura[b * 9 + a1], p), Mathf.Lerp(mura[b1 * 9 + a], mura[b1 * 9 + a1], p), q); if (R() > 0.95f) { r *= 1.32f; top += 2.0f; }
                float c1 = 0.72f + 0.34f * R() + 0.22f * R(); if (R() > 0.90f) c1 *= 1.25f; Maru(x, y, r, top, 0.60f, c1); int n = 5 + (int)(r * 0.9f); float t0 = R() * 6.28f;
                for (int k = 0; k < n; k++) { float t = t0 + k * 2.4f, d = r * Mathf.Sqrt((k + 0.5f) / n) * 0.88f, v = R(), c = r * (0.24f + 0.26f * v * v), z = top - 0.60f * r * (1 - Mathf.Sqrt(Mathf.Max(0, 1 - d * d / (r * r)))) + c * (0.08f + 0.36f * R()); t += 0.9f * R(); Maru(x + Mathf.Cos(t) * d, y + Mathf.Sin(t) * d, c, z, 0.75f, c1 * (0.80f + 0.40f * R())); }
            }
            var o = new Color32[N * N]; int m = N - 1; float lx = Mathf.Sin(288 * Mathf.Deg2Rad), lz = Mathf.Cos(288 * Mathf.Deg2Rad); var t1 = new[] { 1f, 2, 3, 4.5f, 6.5f, 9, 12, 16, 21, 27 }; var ox = new int[t1.Length]; var oz = new int[t1.Length]; for (int k = 0; k < t1.Length; k++) { ox[k] = Mathf.RoundToInt(lx * t1[k] * ppm) + N; oz[k] = Mathf.RoundToInt(lz * t1[k] * ppm) + N; }
            for (int j = 0, k = 0; j < N; j++)
            {
                int ja = ((j + N - 1) & m) * N, jb = ((j + 1) & m) * N, jo = j * N;
                for (int i = 0; i < N; i++, k++)
                {
                    int ia = (i + N - 1) & m, ib = (i + 1) & m; float c = h[k], gx = (h[jo + ib] - h[jo + ia]) * 0.5f + (h[ja + ib] - h[ja + ia] + h[jb + ib] - h[jb + ia]) * 0.25f, gz = (h[jb + i] - h[ja + i]) * 0.5f + (h[jb + ia] - h[ja + ia] + h[jb + ib] - h[ja + ib]) * 0.25f; gx *= 0.5f * ppm; gz *= 0.5f * ppm;
                    float l = 1 / Mathf.Sqrt(gx * gx + gz * gz + 1), w = 0; for (int q = 0; q < ox.Length; q++) { float e = (h[((j + oz[q]) & m) * N + ((i + ox[q]) & m)] - c) / t1[q]; if (e > w) w = e; } w = Mathf.Sqrt(w / Mathf.Sqrt(1 + w * w));
                    o[k] = new Color32((byte)(127.5f - gx * l * 127), (byte)(127.5f - gz * l * 127), (byte)(w * 255), (byte)(Mathf.Clamp01((0.177f + 0.0487f * c) * iro[k]) * 255));
                }
            }
            var x2 = new Texture2D(N, N, TextureFormat.RGBA32, true, true) { wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Trilinear, anisoLevel = karui ? 2 : 6, hideFlags = HideFlags.HideAndDontSave, name = "juka" }; x2.SetPixelData(o, 0); x2.Apply(true, true); h = iro = null; return x2;
        }
    }
}
