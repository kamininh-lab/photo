using UnityEngine;

namespace Saiten
{
    /// <summary>乱れの模様と、なめらかなつなぎの式。どの端末でも同じ答えになる（世界の形は、毎回ここから作るため）</summary>
    public static class Mathx
    {
        public static float Hash(int x, int y, int z) { unchecked { uint h = (uint)x * 374761393u + (uint)y * 668265263u + (uint)z * 2246822519u; h = (h ^ (h >> 13)) * 1274126177u; h ^= h >> 16; return (h & 0xffffff) / 16777216f; } }
        public static float Hash(int i) { return Hash(i, i * 7 + 3, 11); }
        /// <summary>なめらかな乱れ（−1〜1）</summary>
        public static float Noise(float x, float y, float z)
        {
            int i = Floor(x), j = Floor(y), k = Floor(z); float u = x - i, v = y - j, w = z - k; u = u * u * (3 - 2 * u); v = v * v * (3 - 2 * v); w = w * w * (3 - 2 * w);
            float a = L(L(Hash(i, j, k), Hash(i + 1, j, k), u), L(Hash(i, j + 1, k), Hash(i + 1, j + 1, k), u), v), b = L(L(Hash(i, j, k + 1), Hash(i + 1, j, k + 1), u), L(Hash(i, j + 1, k + 1), Hash(i + 1, j + 1, k + 1), u), v); return L(a, b, w) * 2 - 1;
        }
        public static float Fbm(Vector3 p, float f, int oct) { float s = 0, a = 1, n = 0; for (int i = 0; i < oct; i++) { s += a * Noise(p.x * f + i * 17.3f, p.y * f + i * 5.1f, p.z * f - i * 9.7f); n += a; a *= 0.5f; f *= 2.03f; } return s / n; }
        public static int Floor(float x) { int i = (int)x; return x < i ? i - 1 : i; }
        static float L(float a, float b, float t) { return a + (b - a) * t; }
        /// <summary>かどを丸くつなぐ「小さい方」「大きい方」（k = 丸みの広さ）</summary>
        public static float Smin(float a, float b, float k) { float h = Mathf.Max(k - Mathf.Abs(a - b), 0) / k; return Mathf.Min(a, b) - h * h * k * 0.25f; }
        public static float Smax(float a, float b, float k) { return -Smin(-a, -b, k); }
        public static float Step(float a, float b, float x) { float t = Mathf.Clamp01((x - a) / (b - a)); return t * t * (3 - 2 * t); }
        public static Vector3 Spline(Vector3 a, Vector3 b, Vector3 c, Vector3 d, float t) { float t2 = t * t, t3 = t2 * t; return 0.5f * ((2 * b) + (c - a) * t + (2 * a - 5 * b + 4 * c - d) * t2 + (3 * b - a - 3 * c + d) * t3); }
        /// <summary>目標へ、なめらかに近づく（half = 半分まで近づく秒）</summary>
        public static float Damp(float a, float b, float half, float dt) { return b + (a - b) * Mathf.Pow(0.5f, dt / Mathf.Max(half, 1e-4f)); }
        public static Vector2 Damp(Vector2 a, Vector2 b, float half, float dt) { return b + (a - b) * Mathf.Pow(0.5f, dt / Mathf.Max(half, 1e-4f)); }
        public static Vector3 Damp(Vector3 a, Vector3 b, float half, float dt) { return b + (a - b) * Mathf.Pow(0.5f, dt / Mathf.Max(half, 1e-4f)); }
        public static Quaternion Damp(Quaternion a, Quaternion b, float half, float dt) { return Quaternion.Slerp(b, a, Mathf.Pow(0.5f, dt / Mathf.Max(half, 1e-4f))); }
    }
}
