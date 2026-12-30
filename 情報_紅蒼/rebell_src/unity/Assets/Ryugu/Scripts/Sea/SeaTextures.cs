using UnityEngine;

namespace Ryugu
{
    /// <summary>光のあみ目と、筆あとの模様。絵のファイルは持たず、はじめに計算して作る（くり返しのつぎ目は出ない）</summary>
    public static class SeaTextures
    {
        static Texture2D cau, brush;
        public static Texture2D Caustics { get { if (cau == null) cau = MakeCaustics(256); return cau; } }
        public static Texture2D Brush { get { if (brush == null) brush = MakeBrush(256); return brush; } }

        static float H(int x, int y, int p, int seed) { x = ((x % p) + p) % p; y = ((y % p) + p) % p; return Mathx.Hash(x, y, seed); }
        /// <summary>p ますで元にもどる、なめらかな乱れ（0〜1）</summary>
        static float N(float x, float y, int p, int seed) { int i = Mathx.Floor(x), j = Mathx.Floor(y); float u = x - i, v = y - j; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); return Mathf.Lerp(Mathf.Lerp(H(i, j, p, seed), H(i + 1, j, p, seed), u), Mathf.Lerp(H(i, j + 1, p, seed), H(i + 1, j + 1, p, seed), u), v); }
        static float F(float u, float v, int p, int oct, int seed) { float s = 0, a = 1, n = 0; for (int i = 0; i < oct; i++) { s += a * N(u * p, v * p, p, seed + i); n += a; a *= 0.5f; p *= 2; } return s / n; }
        /// <summary>細胞の模様。返すのは「いちばん近い点と、二番目に近い点との差」（0 = さかい目）</summary>
        static float Cell(float x, float y, int p, int seed) { int i = Mathx.Floor(x), j = Mathx.Floor(y); float a = 9, b = 9; for (int dy = -1; dy <= 1; dy++) for (int dx = -1; dx <= 1; dx++) { float px = i + dx + 0.12f + 0.76f * H(i + dx, j + dy, p, seed), py = j + dy + 0.12f + 0.76f * H(i + dx, j + dy, p, seed + 7), d = Mathf.Sqrt((px - x) * (px - x) + (py - y) * (py - y)); if (d < a) { b = a; a = d; } else if (d < b) b = d; } return b - a; }

        static Texture2D MakeCaustics(int n)
        {
            var c = new Color32[n * n]; for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
            {
                float u = (float)x / n, v = (float)y / n, wx = (F(u, v, 4, 2, 31) - 0.5f) * 1.5f, wy = (F(u, v, 4, 2, 47) - 0.5f) * 1.5f, e = Cell(u * 7 + wx, v * 7 + wy, 7, 3), t = 1 - Mathf.Clamp01(e / 0.52f), k = t * t * (0.62f + 0.38f * t); byte b = (byte)(255 * Mathf.Clamp01(k)); c[y * n + x] = new Color32(b, b, b, 255);
            }
            return Done(c, n, "Caustics");
        }
        static Texture2D MakeBrush(int n)
        {
            // r = 横に長い筆あと, g = 岩の割れ目（線が暗い）, b = 雲のようなむら
            var c = new Color32[n * n]; for (int y = 0; y < n; y++) for (int x = 0; x < n; x++)
            {
                float u = (float)x / n, v = (float)y / n, w = F(u, v, 4, 2, 5) - 0.5f, a = 0, q = 1, m = 0; for (int i = 0; i < 3; i++) { int px = 3 << i, py = 9 << i; float X = u * px + w * 1.8f, Y = v * py + w * 2.6f; int ix = Mathx.Floor(X), iy = Mathx.Floor(Y); float fx = X - ix, fy = Y - iy; fx = fx * fx * (3 - 2 * fx); fy = fy * fy * (3 - 2 * fy); float g(int gx, int gy) { return Mathx.Hash(((gx % px) + px) % px, ((gy % py) + py) % py, 60 + i); } a += q * Mathf.Lerp(Mathf.Lerp(g(ix, iy), g(ix + 1, iy), fx), Mathf.Lerp(g(ix, iy + 1), g(ix + 1, iy + 1), fx), fy); m += q; q *= 0.55f; } a /= m;
                float cr = Mathf.Min(Cell(u * 5 + w * 1.4f, v * 5 - w * 1.4f, 5, 90), Cell(u * 11 - w * 1.2f, v * 11 + w * 1.2f, 11, 120) * 1.7f + 0.10f * F(u, v, 8, 1, 9)); float fb = F(u, v, 5, 4, 200);
                c[y * n + x] = new Color32((byte)(255 * Mathf.Clamp01((a - 0.5f) * 1.5f + 0.5f)), (byte)(255 * Mathf.Clamp01(cr * 1.5f)), (byte)(255 * Mathf.Clamp01((fb - 0.5f) * 1.8f + 0.5f)), 255);
            }
            return Done(c, n, "Brush");
        }
        static Texture2D Done(Color32[] c, int n, string name) { var t = new Texture2D(n, n, TextureFormat.RGBA32, true, true) { name = name, wrapMode = TextureWrapMode.Repeat, filterMode = FilterMode.Trilinear, anisoLevel = 4, hideFlags = HideFlags.HideAndDontSave }; t.SetPixels32(c); t.Apply(true, true); return t; }
    }
}
