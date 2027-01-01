using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>空の丸天井・近くの木・雲</summary>
    public sealed class ShizenView
    {
        readonly Material mTen, mKi, mKo, mYa, mKumo; readonly MeshRenderer rKi, rKo, rYa; readonly Mesh kumo; readonly Kata k = new Kata(); public float kiOn = 1;
        // 雲のかたまり：まん中、大きさ、種
        struct Katamari { public Vector3 p; public float r; public int tane, n; public float koi; } readonly List<Katamari> kk = new List<Katamari>(); readonly float[] tk; readonly int[] jun; struct Ita { public Vector3 p; public float r, a; public int e; public bool ura; public float d; } readonly List<Ita> ita = new List<Ita>();

        static float R(int i, int j) { return Shiryo.R(i, j); }
        public ShizenView(System.Func<string, Shader> sh, System.Func<string, bool, Texture2D> pic, int ki)
        {
            Material M(string n) { return new Material(sh(n)) { hideFlags = HideFlags.HideAndDontSave, name = n }; } mTen = M("Akari/Ten"); mKi = M("Akari/Ki"); mYa = M("Akari/Ki"); mKo = M("Akari/Ki"); mKumo = M("Akari/Kumo"); mKumo.renderQueue = 3000; mTen.renderQueue = 2450;
            // 丸天井
            k.Clear(); const int U = 24, V = 12; for (int y = 0; y <= V; y++) for (int x = 0; x <= U; x++) { float a = x * 6.28318f / U, b = -0.35f + (1.5708f + 0.35f) * y / V; k.Add(new Vector3(Mathf.Sin(a) * Mathf.Cos(b), Mathf.Sin(b), Mathf.Cos(a) * Mathf.Cos(b)), default, default); if (x < U && y < V) { int q = y * (U + 1) + x; k.Quad(q, q + 1, q + U + 2, q + U + 1); } } Kata.Oku("空", k.Make("sora", Kata.ZENBU), mTen);
            // 森の木：三つのこぶ
            rKi = Kata.Oku("近くの木", Ki(ki), mKi); mKi.SetVector("_Koushi", new Vector4(ki, 11.5f, ki * 11.5f * 0.5f, 1.05f)); rKo = Kata.Oku("遠くの木", rKi.GetComponent<MeshFilter>().sharedMesh, mKo); mKo.SetVector("_Koushi", new Vector4(ki, 27, ki * 13.5f, 2.3f)); mKo.SetFloat("_Uchi", ki * 11.5f * 0.5f * 0.84f); mKo.renderQueue = 2002; int ya = ki * 3 / 4; rYa = Kata.Oku("浜の木", Ya(ya), mYa); mYa.SetFloat("_Shu", 1); mYa.SetVector("_Koushi", new Vector4(ya, 15, ya * 7.5f, 1.15f)); mYa.renderQueue = 2003; mKi.renderQueue = 2002;
            ShimaView.G("_KumoA", pic("kumo_a.jpg", false)); ShimaView.G("_KumoB", pic("kumo_b.jpg", false)); ShimaView.G("_KumoC", pic("kumo_c.jpg", false)); kumo = new Mesh { name = "kumo", hideFlags = HideFlags.HideAndDontSave }; kumo.MarkDynamic(); Kata.Oku("雲", kumo, mKumo); Kubaru(); tk = new float[kk.Count]; jun = new int[kk.Count];
        }
        static readonly Vector3[] MARU; static readonly int[] MI = { 0, 11, 5, 0, 5, 1, 0, 1, 7, 0, 7, 10, 0, 10, 11, 1, 5, 9, 5, 11, 4, 11, 10, 2, 10, 7, 6, 7, 1, 8, 3, 9, 4, 3, 4, 2, 3, 2, 6, 3, 6, 8, 3, 8, 9, 4, 9, 5, 2, 4, 11, 6, 2, 10, 8, 6, 7, 9, 8, 1 };
        static ShizenView() { float t = 1.618f; MARU = new[] { new Vector3(-1, t, 0), new Vector3(1, t, 0), new Vector3(-1, -t, 0), new Vector3(1, -t, 0), new Vector3(0, -1, t), new Vector3(0, 1, t), new Vector3(0, -1, -t), new Vector3(0, 1, -t), new Vector3(t, 0, -1), new Vector3(t, 0, 1), new Vector3(-t, 0, -1), new Vector3(-t, 0, 1) }; for (int i = 0; i < 12; i++) MARU[i] = MARU[i].normalized; }
        Mesh Ki(int n)
        {
            k.Clear(); for (int z = 0; z < n; z++) for (int x = 0; x < n; x++) { int s = z * n + x; for (int b = 0; b < 3; b++) { float a = b * 2.1f + R(s, b + 20) * 1.5f, e = b == 0 ? 0 : 2.4f + R(s, b + 30) * 1.5f, r = b == 0 ? 4.3f : 2.7f + R(s, b + 40); var c = new Vector3(Mathf.Cos(a) * e, b == 0 ? 4.6f + R(s, 50) * 1.6f : 3.2f + R(s, b + 60) * 2.2f, Mathf.Sin(a) * e); int o = k.nv; for (int i = 0; i < 12; i++) { var d = MARU[i]; float j = 0.82f + 0.36f * R(s * 12 + i, b + 70); var p = c + new Vector3(d.x * r, d.y * r * 0.74f, d.z * r) * j; var nn = (d + Vector3.up * 0.35f).normalized; k.Add(p, Kata.N(nn), Kata.C(1, Mathf.Clamp01(0.30f + 0.095f * p.y), 1), x, z); } for (int i = 0; i < 60; i += 3) k.Tri(o + MI[i], o + MI[i + 1], o + MI[i + 2]); } }
            return k.Make("ki", Kata.ZENBU);
        }
        Mesh Ya(int n)
        {
            k.Clear(); var miki = Kata.C(0.44f, 0.38f, 0.32f); for (int z = 0; z < n; z++) for (int x = 0; x < n; x++)
            {
                int s = z * n + x; float H = 5.5f + 3.5f * R(s, 1), ma = 0.8f + 1.4f * R(s, 2); Vector3 Mi(float t) { return new Vector3(ma * t * t, H * t, 0); } int o = k.nv; for (int i = 0; i < 4; i++) { float t = i / 3f, r = Mathf.Lerp(0.20f, 0.12f, t); for (int j = 0; j < 3; j++) { float a = j * 2.094f; var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); k.Add(Mi(t) - Vector3.up * (i == 0 ? 0.6f : 0) + d * r, Kata.N(d), miki, x, z); } if (i > 0) for (int j = 0; j < 3; j++) { int a = o + (i - 1) * 3, b = a + 3, c = (j + 1) % 3; k.Quad(a + j, b + j, b + c, a + c); } }
                var top = Mi(1); for (int f = 0; f < 9; f++) { float a = f * 0.698f + R(s, 3) * 6, up = 0.5f + 0.35f * R(s * 9 + f, 4), len = 2.9f + 0.9f * R(s * 9 + f, 5); var d = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-d.z, 0, d.x); int q = k.nv; for (int i = 0; i < 4; i++) { float t = i / 3f; var p = top + d * (len * t) + Vector3.up * (up * t * 2.2f - 2.9f * t * t); float h = i == 0 ? 0.10f : i == 3 ? 0.03f : 0.46f; var nn = Kata.N((Vector3.up + d * (t * 1.2f)).normalized); var col = Kata.C(0.34f + 0.16f * t, 0.50f + 0.10f * t, 0.20f); k.Add(p + w * h - Vector3.up * h * 0.5f, nn, col, x, z); k.Add(p, nn, col, x, z); k.Add(p - w * h - Vector3.up * h * 0.5f, nn, col, x, z); if (i > 0) { int b = q + (i - 1) * 3; k.Quad(b, b + 3, b + 4, b + 1); k.Quad(b + 1, b + 4, b + 5, b + 2); } } }
            }
            return k.Make("yashi", Kata.ZENBU);
        }
        // 雲の置き場。島の上の わた雲（1,300〜1,900 m）、降り始めの所の雲の海のきれはし（2,500〜3,100 m）、水平線の入道雲
        void Kubaru()
        {
            void Oku(float x, float y, float z, float r, int t, int n, float koi) { kk.Add(new Katamari { p = new Vector3(x, y, z), r = r, tane = t, n = n, koi = koi }); }
            int c = 0; for (int j = -2; j < 11; j++) for (int i = -2; i < 11; i++) { c++; float u = R(c, 100), x = (i + 0.15f + 0.7f * R(c, 101)) * 7200, z = (j + 0.15f + 0.7f * R(c, 102)) * 7200; if (u < 0.66f) continue; float r = 480 + 760 * R(c, 103) * R(c, 104); Oku(x, 1350 + 450 * R(c, 105), z, r, c * 31, 7 + (int)(r / 130), 1); if (u > 0.86f) Oku(x + r * 1.5f, 1300 + 300 * R(c, 106), z + r * (R(c, 107) - 0.5f) * 2, r * 0.6f, c * 31 + 7, 6, 0.95f); }
            for (int i = 0; i < 15; i++) { float a = i * 2.4f, d = 1500 + 6200 * Mathf.Sqrt(R(i, 120)); Oku(21800 + Mathf.Cos(a) * d, 2450 + 420 * R(i, 121), 21500 + Mathf.Sin(a) * d, 420 + 380 * R(i, 122), 9000 + i * 17, 8, 0.95f); }
            for (int i = 0; i < 30; i++) { float a = i * 0.20944f + 0.12f * R(i, 130), d = 82000 + 26000 * R(i, 131), g = 1.0f + 1.3f * R(i, 132); if (Mathf.Abs(Mathf.DeltaAngle(a * Mathf.Rad2Deg, 162)) < 11) g *= 0.45f; for (int l = 0; l < 3; l++) Oku(33000 + Mathf.Cos(a) * d + (R(i * 3 + l, 133) - 0.5f) * 11000, 1500 + l * 2300 * g, 33000 + Mathf.Sin(a) * d + (R(i * 3 + l, 134) - 0.5f) * 11000, (3900 - l * 650) * g, 20000 + i * 53 + l * 11, 8, 1); }
        }
        /// <summary>毎コマ。見る人の場所（世界）と、カメラ</summary>
        public void Tick(Vector3 cam, Camera c)
        {
            rKi.enabled = kiOn > 0.5f && cam.y < 1000; rKo.enabled = kiOn > 0.5f && cam.y < 1400; rYa.enabled = kiOn > 0.5f && cam.y < 560; int n = 0; var f = c.transform.forward; float ty = Mathf.Tan(c.fieldOfView * 0.5f * Mathf.Deg2Rad), th = Mathf.Sqrt(1 + ty * ty * (1 + c.aspect * c.aspect)) * 1.05f; float nx = Tenki.t * 5, nz = Tenki.t * 2;
            for (int i = 0; i < kk.Count; i++) { var p = kk[i].p + new Vector3(nx, 0, nz) - cam; float d = p.magnitude; if (Vector3.Dot(p, f) * th < d - kk[i].r * 2.4f * th && d > kk[i].r * 2.6f) continue; tk[n] = -d; jun[n++] = i; }
            System.Array.Sort(tk, jun, 0, n); k.Clear(); var org = Tenki.org;
            for (int j = 0; j < n; j++)
            {
                var q = kk[jun[j]]; var o = q.p + new Vector3(nx, 0, nz); ita.Clear(); for (int b = 0; b < q.n; b++) { int s = q.tane + b; float a = R(s, 200) * 6.283f, e = b == 0 ? 0 : Mathf.Sqrt(R(s, 201)) * 1.25f, up = b == 0 ? 0.25f : R(s, 202) * (1.15f - e * 0.75f) * 0.85f; var p = o + new Vector3(Mathf.Cos(a) * e * q.r, up * q.r, Mathf.Sin(a) * e * q.r * 0.85f); float r = q.r * (b == 0 ? 0.95f : (0.42f + 0.38f * R(s, 203)) * (1.15f - 0.3f * e)); float d = (p - cam).magnitude; ita.Add(new Ita { p = p, r = r, a = q.koi * Mathf.SmoothStep(0, 1, (d - r * 0.55f) / (r * 0.9f)), e = (int)(R(s, 204) * 16), ura = R(s, 205) > 0.5f, d = d }); }
                ita.Sort((a, b) => b.d.CompareTo(a.d)); foreach (var t in ita)
                {
                    if (t.a < 0.01f) continue; var F = (t.p - cam) / Mathf.Max(t.d, 1); var X = Vector3.Cross(Vector3.up, F); if (X.sqrMagnitude < 0.02f) X = c.transform.right; X = (X.normalized + c.transform.right * (Mathf.Abs(F.y) > 0.8f ? 1 : 0)).normalized; var Y = Vector3.Cross(F, X); float u = t.e % 4 * 0.25f, v = t.e / 4 * 0.25f, h = 0.002f, m = 0.248f; var w = t.p - org; var nn = Kata.N(X); var col = Kata.C(1, 1, 1, t.a); float fl = t.ura ? -1 : 1, u0 = t.ura ? u + m : u + h, u1 = t.ura ? u + h : u + m;
                    X *= t.r; Y *= t.r * 0.92f; int g = k.Add(w - X - Y, nn, col, u0, v + h, fl); k.Add(w - X + Y, nn, col, u0, v + m, fl); k.Add(w + X + Y, nn, col, u1, v + m, fl); k.Add(w + X - Y, nn, col, u1, v + h, fl); k.Quad(g, g + 1, g + 2, g + 3);
                }
            }
            k.Make("kumo", Kata.ZENBU, kumo);
        }
        /// <summary>雲の中にいる濃さ（0〜1）。白くかすませるのに使う</summary>
        public float Naka(Vector3 p) { float m = 0; var g = new Vector3(Tenki.t * 5, 0, Tenki.t * 2); foreach (var q in kk) { var d = p - q.p - g - Vector3.up * q.r * 0.3f; d.y *= 1.7f; if (d.sqrMagnitude < q.r * q.r * 1.4f) m = Mathf.Max(m, 1 - d.magnitude / (q.r * 1.18f)); } return m; }
        /// <summary>まわりの わた雲で、いちばん近い下側（上昇気流がある所）</summary>
        public float Agaru(Vector3 p) { float m = 0; var g = new Vector3(Tenki.t * 5, 0, Tenki.t * 2); foreach (var q in kk) { if (q.r > 1500 || q.p.y > 2300) continue; float dx = p.x - q.p.x - g.x, dz = p.z - q.p.z - g.z, d = (dx * dx + dz * dz) / (q.r * q.r * 0.8f); if (d < 1 && p.y < q.p.y) m = Mathf.Max(m, 1 - d); } return m; }
    }

    /// <summary>島の灯りの地図（256 × 256、1 ます 256 m）。低く飛んだ所へ、筆のように灯りをひろげる</summary>
    public sealed class Tomoshibi
    {
        public const int N = 256; public const float MASU = 256; public readonly Texture2D t; readonly byte[] b = new byte[N * N]; readonly float[] v = new float[N * N]; bool kawari = true; /// <summary>灯りのふえた、ます（番号, 前, 後）</summary>
        public System.Action<int, float, float> fueta;
        public Tomoshibi() { t = new Texture2D(N, N, TextureFormat.R8, false, true) { wrapMode = TextureWrapMode.Clamp, filterMode = FilterMode.Bilinear, hideFlags = HideFlags.HideAndDontSave, name = "akari" }; Okuru(); ShimaView.G("_Akari", t); }
        public void Zenbu(float a) { for (int i = 0; i < v.Length; i++) { v[i] = a; b[i] = (byte)(a * 255); } kawari = true; }
        public float Aru(float x, float z) { int i = (int)(x / MASU), j = (int)(z / MASU); return i < 0 || j < 0 || i >= N || j >= N ? 0 : v[j * N + i]; }
        /// <summary>まん中ほど強く、灯りを足す。ふえた分の合計を返す</summary>
        public float Fude(float x, float z, float r, float add) { int a = Mathf.Max(0, (int)((x - r) / MASU)), c = Mathf.Min(N - 1, (int)((x + r) / MASU) + 1), d = Mathf.Max(0, (int)((z - r) / MASU)), e = Mathf.Min(N - 1, (int)((z + r) / MASU) + 1); float s = 0; for (int j = d; j <= e; j++) for (int i = a; i <= c; i++) { float dx = (i + 0.5f) * MASU - x, dz = (j + 0.5f) * MASU - z, q = 1 - (dx * dx + dz * dz) / (r * r); if (q <= 0) continue; int k = j * N + i; float n = Mathf.Min(1, v[k] + add * Mathf.Min(1, q * 1.8f)); if (n > v[k]) { s += n - v[k]; if (fueta != null) fueta(k, v[k], n); v[k] = n; b[k] = (byte)(n * 255); kawari = true; } } return s; }
        public void Okuru() { if (!kawari) return; kawari = false; t.SetPixelData(b, 0); t.Apply(false, false); }
    }
}
