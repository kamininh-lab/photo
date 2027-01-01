using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>空の丸天井・近くの木・雲</summary>
    public sealed class ShizenView
    {
        readonly Material mTen, mKi, mKumo, mKu; readonly MeshRenderer rKi, rKo, rKh, rNa, rKu, rKt; readonly float hirosa; readonly Vector4[] kusaK, kiK, kiT = new Vector4[4]; readonly Mesh kumo; readonly Kata k = new Kata(); /* 木を立てるか。1 = 全部、0.8 = はるかな森を休む、0 = なし */ public float kiOn = 1;
        // 雲のかたまり：まん中、大きさ、種
        struct Katamari { public Vector3 p; public float r; public int tane, n; public float koi; } readonly List<Katamari> kk = new List<Katamari>(); readonly float[] tk; readonly int[] jun;

        static float R(int i, int j) { return Shiryo.R(i, j); }
        public ShizenView(System.Func<string, Shader> sh, System.Func<string, bool, Texture> pic, bool karui, List<Shiryo.Nami> namiki)
        {
            Material M(string n) { return new Material(sh(n)) { hideFlags = HideFlags.HideAndDontSave, name = n }; } mTen = M("Akari/Ten"); mKi = M("Akari/Ki"); mKumo = M("Akari/Kumo"); mKumo.renderQueue = 3000; mTen.renderQueue = 2450;
            // 丸天井
            k.Clear(); const int U = 24, V = 12; for (int y = 0; y <= V; y++) for (int x = 0; x <= U; x++) { float a = x % U * 6.28318f / U, b = -0.35f + (1.5708f + 0.35f) * y / V; k.Add(new Vector3(Mathf.Sin(a) * Mathf.Cos(b), Mathf.Sin(b), Mathf.Cos(a) * Mathf.Cos(b)), default, default); if (x < U && y < V) { int q = y * (U + 1) + x; k.Quad(q, q + 1, q + U + 2, q + U + 1); } } Kata.Oku("空", k.Make("sora", Kata.ZENBU), mTen);
            // 近くの木：Blender で葉から組んだ木の絵。内の輪（すきまなく）と、外の輪（大きめの木を、あらく）
            ShimaView.G("_KiI", pic("ki_i.avif", false)); ShimaView.G("_KiR", pic("ki_r.avif", false)); ShimaView.G("_KiF", pic("ki_f.avif", false)); int k1 = karui ? 92 : 168, k2 = karui ? 120 : 252; const float A = 9.2f, B = 14; rKi = Kata.Oku("近くの木", Ita4(k1, 0, true), mKi); rKo = Kata.Oku("遠くの木", Ita4(k2, 1, true), mKi); mKi.renderQueue = 2002; hirosa = k2 * B * 0.5f; const int k3 = 176; const float C = 44; if (!karui) { var mTo = M("Akari/KiTo"); mTo.renderQueue = 2002; rKh = Kata.Oku("はるかな森", Ita4(k3, 3), mTo); }
            k.Clear(); foreach (var q in namiki) { var p = new Vector3(q.x, q.t, q.z); int o = k.Add(p, default, default, -1, -1, q.s, 2); k.Add(p, default, default, -1, 1, q.s, 2); k.Add(p, default, default, 1, 1, q.s, 2); k.Add(p, default, default, 1, -1, q.s, 2); k.Quad(o, o + 1, o + 2, o + 3); } rNa = Kata.Oku("並木", k.Make("namiki", Kata.ZENBU), mKi);
            // 輪ごとの数字は、材ではなく、みんなで使う表に置く（Ki.hlsl の注を見る）
            kiK = new[] { new Vector4(k1, A, k1 * A * 0.5f, 1.28f), new Vector4(k2, B, hirosa, 1.66f), new Vector4(1, 1, 2600, 1), new Vector4(k3, C, k3 * C * 0.5f, 1.25f) };
            // 足もとの草
            ShimaView.G("_KusaE", pic("kusa.avif", false)); mKu = M("Akari/Kusa"); mKu.renderQueue = 2004; int ku = karui ? 84 : 168, kt = karui ? 72 : 150; float kn = karui ? 0.36f : 0.25f, ktn = karui ? 1.1f : 0.95f; rKu = Kata.Oku("草", Ita4(ku, 0), mKu); rKt = Kata.Oku("遠い草", Ita4(kt, 1), mKu); kusaK = new[] { new Vector4(ku, kn, ku * kn * 0.5f - 0.3f, 1), new Vector4(kt, ktn, kt * ktn * 0.5f - 1, 1) }; rKu.enabled = rKt.enabled = false;
            ShimaView.G("_Usu", pic("usugumo.avif", true)); ShimaView.G("_KumoA", pic("kumo_a.avif", false)); ShimaView.G("_KumoB", pic("kumo_b.avif", false)); ShimaView.G("_KumoC", pic("kumo_c.avif", false)); ShimaView.G("_KumoD", pic("kumo_d.avif", true)); kumo = new Mesh { name = "kumo", hideFlags = HideFlags.HideAndDontSave }; kumo.MarkDynamic(); Kata.Oku("雲", kumo, mKumo); Kubaru(); tk = new float[kk.Count]; jun = new int[kk.Count];
        }
        /// <summary>n × n の板。uv.xy = 格子の番地、uv.w = どの輪か。yama：まん中にも点を置く（山なりにふくらませて、となりの木と組み合わせるため）</summary>
        Mesh Ita4(int n, int wa, bool yama = false) { k.Clear(); for (int z = 0; z < n; z++) for (int x = 0; x < n; x++) { int o = k.Add(new Vector3(-1, -1, 0), default, default, x, z, 0, wa); k.Add(new Vector3(-1, 1, 0), default, default, x, z, 0, wa); k.Add(new Vector3(1, 1, 0), default, default, x, z, 0, wa); k.Add(new Vector3(1, -1, 0), default, default, x, z, 0, wa); if (!yama) { k.Quad(o, o + 1, o + 2, o + 3); continue; } int m = k.Add(default, default, default, x, z, 0, wa); k.Tri(o, o + 1, m); k.Tri(o + 1, o + 2, m); k.Tri(o + 2, o + 3, m); k.Tri(o + 3, o, m); } return k.Make("ki", Kata.ZENBU); }
        // 雲の置き場。島の上の わた雲（底 1,000〜1,500 m）、まわりの海の上の雲の列、降り始めの所の うすい雲（2,500〜3,100 m）、水平線の入道雲。形 0〜3 わた雲、4〜5 背の高い雲、6〜7 ほつれた雲
        void Kubaru()
        {
            void Oku(float x, float y, float z, float r, int t, int kata, float koi) { kk.Add(new Katamari { p = new Vector3(x, y, z), r = r, tane = t, n = kata, koi = koi }); }
            int c = 0; for (int j = -2; j < 11; j++) for (int i = -2; i < 11; i++) { c++; float u = R(c, 100), x = (i + 0.15f + 0.7f * R(c, 101)) * 7200, z = (j + 0.15f + 0.7f * R(c, 102)) * 7200; if (u < 0.62f) continue; float r = 520 + 900 * R(c, 103) * R(c, 104), y = 1250 + 380 * R(c, 105); Oku(x, y + r * 0.35f, z, r, c * 31, r > 900 ? 4 + c % 2 : c % 4, 1); if (u > 0.80f) Oku(x + r * (1.3f + R(c, 108)), y + r * 0.2f, z + r * (R(c, 107) - 0.5f) * 2, r * (0.45f + 0.25f * R(c, 109)), c * 31 + 7, (c + 1) % 4, 0.97f); if (u > 0.90f) Oku(x - r * 1.6f, y + r * 0.2f, z + r * (R(c, 110) - 0.5f) * 2, r * 0.55f, c * 31 + 11, 6 + c % 2, 0.85f); }
            for (int i = 0; i < 150; i++) { float a = i * 2.39996f, d = 47000 + 48000 * Mathf.Sqrt(R(i, 140)); float r = 620 + 1100 * R(i, 141) * R(i, 142); Oku(33000 + Mathf.Cos(a) * d, 1150 + 300 * R(i, 143) + r * 0.35f, 33000 + Mathf.Sin(a) * d, r, 30000 + i * 7, r > 1150 ? 4 + i % 2 : i % 4, 1); }
            for (int i = 0; i < 15; i++) { float a = i * 2.4f, d = 1500 + 6200 * Mathf.Sqrt(R(i, 120)); Oku(21800 + Mathf.Cos(a) * d, 2450 + 420 * R(i, 121), 21500 + Mathf.Sin(a) * d, 620 + 420 * R(i, 122), 9000 + i * 17, i % 4 == 3 ? i % 3 : 6 + i % 2, 0.9f); }
            for (int i = 0; i < 46; i++) { float a = i * 0.13659f + 0.10f * R(i, 130), d = 88000 + 38000 * R(i, 131), g = 0.55f + 1.25f * R(i, 132) * R(i, 133); if (Mathf.Abs(Mathf.DeltaAngle(a * Mathf.Rad2Deg, 162)) < 11) g *= 0.5f; Oku(33000 + Mathf.Cos(a) * d, 1100 + 4300 * 0.35f * g, 33000 + Mathf.Sin(a) * d, 4300 * g, 20000 + i * 53, g > 0.8f ? 4 + i % 2 : i % 4, 1); }
        }
        /// <summary>毎コマ。見る人の場所（世界）と、カメラ</summary>
        public void Tick(Vector3 cam, Camera c, float agl)
        {
            kusaK[0].w = Mathf.Clamp01((17 - agl) / 6); kusaK[1].w = Mathf.Clamp01((30 - agl) / 14); rKu.enabled = kusaK[0].w > 0; rKt.enabled = kusaK[1].w > 0; Shader.SetGlobalVectorArray("_KusaK", kusaK);
            int n = 0; var f = c.transform.forward; float ty = Mathf.Tan(c.fieldOfView * 0.5f * Mathf.Deg2Rad), th = Mathf.Sqrt(1 + ty * ty * (1 + c.aspect * c.aspect)) * 1.05f;
            // 木：見えない向きの木は、点の計算の初めで外す。高く飛ぶほど、木の輪は内へちぢんで、地面の写真へとける（内の輪がちぢむ分は、外の輪がうめる）
            float s0 = Mathf.Clamp01((1350 - cam.y) / 300), s1 = Mathf.Clamp01((2100 - cam.y) / 450), s3 = Mathf.Clamp01((2000 - cam.y) / 400); for (int i = 0; i < 4; i++) kiT[i] = kiK[i]; kiT[0].z *= s0; kiT[1].z *= s1; kiT[3].z *= s3; Shader.SetGlobalVectorArray("_KiK", kiT); rKi.enabled = kiOn > 0.5f && s0 > 0.02f; rKo.enabled = kiOn > 0.5f && s1 > 0.02f; var mae = new Vector2(f.x, f.z); float ml = mae.magnitude; var mv = ml < 0.55f ? new Vector4(0, 0, -2, 0) : new Vector4(f.x / ml, f.z / ml, Mathf.Max(-1, 1 / th - 0.06f - 0.8f * Mathf.Max(0, 1 - ml)), 0); Shader.SetGlobalVector("_KiMae", mv); Shader.SetGlobalVector("_KiYoko", c.transform.right); Shader.SetGlobalVector("_KiOku", f); if (rKh != null) rKh.enabled = kiOn > 0.9f && s3 > 0.02f; Shader.SetGlobalVector("_KiHiro", new Vector4(rKo.enabled ? kiT[1].z : 1, rKh != null && rKh.enabled ? kiT[3].z : 0, 0, 0)); float nx = Tenki.t * 5, nz = Tenki.t * 2;
            for (int i = 0; i < kk.Count; i++) { var p = kk[i].p + new Vector3(nx, 0, nz) - cam; float d = p.magnitude; if (Vector3.Dot(p, f) * th < d - kk[i].r * 2.4f * th && d > kk[i].r * 2.6f) continue; tk[n] = -d; jun[n++] = i; }
            System.Array.Sort(tk, jun, 0, n); k.Clear(); var org = Tenki.org;
            for (int j = 0; j < n; j++)
            {
                // 1 つの雲に、見る人へ向けた板を 1 枚。見おろす角で、3 つの絵をつなぐ。近づくと、ほどけて消える（中では Naka の白さが受けもつ）
                var q = kk[jun[j]]; var o = q.p + new Vector3(nx, 0, nz); float d = -tk[j], a = q.koi * Mathf.SmoothStep(0, 1, (d - q.r * 0.75f) / (q.r * 1.1f)); if (a < 0.01f) continue; var F = (o - cam) / Mathf.Max(d, 1); var X = Vector3.Cross(Vector3.up, F); if (X.sqrMagnitude < 0.02f) X = c.transform.right; X = (X.normalized + c.transform.right * (Mathf.Abs(F.y) > 0.8f ? 1 : 0)).normalized; var Y = Vector3.Cross(F, X); var w = o - org; var nn = Kata.N(X); float e = 1 + Mathf.Clamp(-Mathf.Asin(F.y) * Mathf.Rad2Deg / 34, -1, 1), sh = q.n + (R(q.tane, 205) > 0.5f ? 8 : 0), h = q.r * 1.4f; var col = Kata.C(Mathf.Clamp01(h / 4000), 1, 1, a);
                X *= sh >= 8 ? -h : h; Y *= h * 0.5577f; int g = k.Add(w - X - Y, nn, col, 0, 0, sh, e); k.Add(w - X + Y, nn, col, 0, 1, sh, e); k.Add(w + X + Y, nn, col, 1, 1, sh, e); k.Add(w + X - Y, nn, col, 1, 0, sh, e); k.Quad(g, g + 1, g + 2, g + 3);
            }
            k.Make("kumo", Kata.ZENBU, kumo);
        }
        /// <summary>日の側から見た影の絵へ、近くの木を描く</summary>
        public void Kage(UnityEngine.Rendering.CommandBuffer cb) { if (rKi.enabled) cb.DrawMesh(rKi.GetComponent<MeshFilter>().sharedMesh, Matrix4x4.identity, mKi, 0, mKi.FindPass("Kage")); cb.DrawMesh(rNa.GetComponent<MeshFilter>().sharedMesh, Matrix4x4.identity, mKi, 0, mKi.FindPass("Kage")); }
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
