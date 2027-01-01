using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>家・道・街灯・目じるし。2 km ごとの区画に分け、近い区画だけ形を作る（離れたら捨てる）。灯りの点は、島じゅうを持っておく</summary>
    public sealed class MachiView
    {
        const float K = 2048; const int N = 32; readonly Shiryo s; readonly Chiri ch; readonly Material mIe, mMichi, mOku, mTomo; readonly Transform moto; readonly Kata k = new Kata();
        readonly int[] ieAt = new int[N * N + 1]; readonly int[] ieNo; readonly List<int>[] michi = new List<int>[N * N]; readonly GameObject[] go = new GameObject[N * N]; readonly Mesh[] me = new Mesh[N * N], mm = new Mesh[N * N]; readonly bool[] aru = new bool[N * N]; public float tooi = 9000; public readonly Dictionary<string, Transform> mono = new Dictionary<string, Transform>(); readonly List<MeshRenderer> tr = new List<MeshRenderer>();
        static readonly Color[] YANE = { new Color(0.42f, 0.25f, 0.21f), new Color(0.47f, 0.31f, 0.25f), new Color(0.27f, 0.35f, 0.45f), new Color(0.33f, 0.36f, 0.38f), new Color(0.30f, 0.41f, 0.36f), new Color(0.52f, 0.53f, 0.52f), new Color(0.36f, 0.29f, 0.27f), new Color(0.24f, 0.28f, 0.34f) };
        static readonly Color[] KABE = { new Color(0.78f, 0.75f, 0.69f), new Color(0.72f, 0.68f, 0.60f), new Color(0.82f, 0.81f, 0.78f), new Color(0.62f, 0.56f, 0.48f), new Color(0.74f, 0.77f, 0.77f) };

        public MachiView(Shiryo s, Chiri ch, System.Func<string, Shader> sh)
        {
            this.s = s; this.ch = ch; moto = new GameObject("町").transform; mIe = new Material(sh("Akari/Mono")) { hideFlags = HideFlags.HideAndDontSave, name = "家" }; mMichi = new Material(mIe) { hideFlags = HideFlags.HideAndDontSave, name = "道" }; mMichi.SetFloat("_Michi", 1); mMichi.SetFloat("_Bias", -2); mMichi.SetFloat("_Cull", 0); mMichi.renderQueue = 2002; mOku = new Material(mIe) { hideFlags = HideFlags.HideAndDontSave, name = "目じるし" }; mOku.SetFloat("_Cull", 0); mTomo = new Material(sh("Akari/Tomo")) { hideFlags = HideFlags.HideAndDontSave, name = "灯り", renderQueue = 3020 };
            int Ku(float x, float z) { return Mathf.Clamp((int)(z / K), 0, N - 1) * N + Mathf.Clamp((int)(x / K), 0, N - 1); }
            var c = new int[N * N]; for (int i = 0; i < s.ieN; i++) c[Ku(s.X(i), s.Z(i))]++; for (int i = 0; i < N * N; i++) ieAt[i + 1] = ieAt[i] + c[i]; ieNo = new int[s.ieN]; var p = (int[])ieAt.Clone(); for (int i = 0; i < s.ieN; i++) ieNo[p[Ku(s.X(i), s.Z(i))]++] = i;
            for (int i = 0; i < s.michiN.Length; i++) { int a = s.michiAt[i] * 2, m = s.michiN[i], q0 = -1; for (int j = 0; j < m; j += 1) { int q = Ku(s.michiXY[a + j * 2] * MS, s.michiXY[a + j * 2 + 1] * MS); if (q == q0) continue; q0 = q; if (michi[q] == null) michi[q] = new List<int>(); michi[q].Add(i); } }
            int kz = 0; foreach (var o in s.oku) { if (!s.kata.TryGetValue(o.na, out var me)) continue; var r = Kata.Oku(o.na, me, mOku, moto); r.transform.localPosition = o.p; r.transform.localRotation = Quaternion.Euler(0, o.muki, 0); r.transform.localScale = Vector3.one * o.s; mono[mono.ContainsKey(o.na) ? o.na + ++kz : o.na] = r.transform; }
            Tomosu();
        }
        /// <summary>形を一つ、場面に足す</summary>
        public Transform Tasu(string na) { return Kata.Oku(na, s.kata[na], mOku, moto).transform; }
        public Transform Oite(string na, Mesh m, Vector3 p) { var t = Kata.Oku(na, m, mOku, moto).transform; t.localPosition = p; return t; }
        /// <summary>道の点の細かさ（m）</summary>
        public const float MS = 1f;

        // 灯りの点：家の窓と、街灯。16 km ごとに 1 つの形
        void Tomosu()
        {
            const int G = 4; const float W = 16384; var ks = new Kata[G * G]; for (int i = 0; i < ks.Length; i++) ks[i] = new Kata(); void Ten(float x, float y, float z, Color32 c, float shiki, float o) { int q = Mathf.Clamp((int)(z / W), 0, G - 1) * G + Mathf.Clamp((int)(x / W), 0, G - 1); var t = ks[q]; var p = new Vector3(x - (q % G + 0.5f) * W, y, z - (q / G + 0.5f) * W); int a = t.Add(p, default, c, -1, -1, shiki, o); t.Add(p, default, c, -1, 1, shiki, o); t.Add(p, default, c, 1, 1, shiki, o); t.Add(p, default, c, 1, -1, shiki, o); t.Quad(a, a + 1, a + 2, a + 3); }
            for (int i = 0; i < s.ieN; i++) { if (s.Shu(i) == 2) continue; float r = Shiryo.R(i, 3), h = s.Take(i), x = s.X(i), z = s.Z(i); Color c = Color.Lerp(new Color(1, 0.70f, 0.36f), new Color(1, 0.88f, 0.66f), r); if (Shiryo.R(i, 5) > 0.93f) c = new Color(0.86f, 0.94f, 1); Ten(x, ch.Takasa(x, z) + h * 0.55f, z, c, Shiki(i), (s.Shu(i) == 1 ? 1.5f : 0.95f) * (0.7f + 0.6f * r)); }
            for (int i = 0; i < s.tomoN; i++) { float x = s.tomo[i], z = s.tomo[i + s.tomoN]; Ten(x, ch.Takasa(x, z) + 5.5f, z, Shiryo.R(i, 9) < 0.72f ? new Color(1, 0.80f, 0.50f) : new Color(0.84f, 0.93f, 1), Shiryo.R(i, 8), 0.75f); }
            for (int i = 0; i < ks.Length; i++) if (ks[i].ni > 0) { var r = Kata.Oku("灯りの点", ks[i].Make("tomo", new Bounds(new Vector3(0, 300, 0), new Vector3(W + 400, 1600, W + 400))), mTomo, moto); r.transform.localPosition = new Vector3((i % G + 0.5f) * W, 0, (i / G + 0.5f) * W); tr.Add(r); }
        }
        /// <summary>家ごとの、灯りがつくしきい（窓の塗りと同じ式）</summary>
        public static float Shiki(int i) { float u = Shiryo.R(i, 1), f = u * 7.31f + 0.13f; return f - Mathf.Floor(f); }

        void Tsukuru(int q)
        {
            aru[q] = true; float cx = (q % N + 0.5f) * K, cz = (q / N + 0.5f) * K; var b = new Bounds(new Vector3(0, 350, 0), new Vector3(K + 300, 900, K + 300)); go[q] = new GameObject("区画"); go[q].transform.SetParent(moto, false); go[q].transform.localPosition = new Vector3(cx, 0, cz);
            k.Clear(); for (int j = ieAt[q]; j < ieAt[q + 1]; j++) Ie(ieNo[j], cx, cz); if (k.ni > 0) { me[q] = k.Make("ie", b); Kata.Oku("家", me[q], mIe, go[q].transform); }
            k.Clear(); if (michi[q] != null) foreach (var i in michi[q]) Michi(i, q, cx, cz); if (k.ni > 0) { mm[q] = k.Make("michi", b); Kata.Oku("道", mm[q], mMichi, go[q].transform); }
        }
        void Ie(int i, float cx, float cz)
        {
            float x = s.X(i), z = s.Z(i), a = s.Kaku(i), L = s.Nagasa(i) * 0.5f, W = s.Haba(i) * 0.5f, H = s.Take(i), r = Shiryo.R(i, 1); int shu = s.Shu(i); var u = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-u.z, 0, u.x); var c = new Vector3(x - cx, 0, z - cz); float y0 = 9999, y1 = -9999; for (int j = 0; j < 4; j++) { float h = ch.Takasa(x + u.x * L * (j < 2 ? 1 : -1) + w.x * W * (j % 2 * 2 - 1), z + u.z * L * (j < 2 ? 1 : -1) + w.z * W * (j % 2 * 2 - 1)); y0 = Mathf.Min(y0, h); y1 = Mathf.Max(y1, h); } float g = Mathf.Lerp(y0, y1, 0.6f); c.y = g;
            Color kb = KABE[(int)(Shiryo.R(i, 2) * KABE.Length)] * (0.82f + 0.25f * Shiryo.R(i, 6)), yn = YANE[(int)(Shiryo.R(i, 4) * YANE.Length)] * (0.85f + 0.3f * Shiryo.R(i, 7)); float d = y0 - g - 0.6f; kb.a = 0.75f; yn.a = 0; if (shu == 2) { kb = new Color(0.72f, 0.77f, 0.76f, 0); yn = new Color(0.80f, 0.84f, 0.83f, 0); H = Mathf.Min(H, 3); } Color32 KC = kb, YC = yn;
            Vector3 P(float l, float ww, float yy) { return c + u * l + w * ww + Vector3.up * yy; } void Kabe(Vector3 p, Vector3 q, float len) { k.Men(p + Vector3.up * d, p + Vector3.up * H, q + Vector3.up * H, q + Vector3.up * d, KC, new Vector4(0.1f, d, r, 0), new Vector4(0.1f, H, r, 0), new Vector4(len + 0.1f, H, r, 0), new Vector4(len + 0.1f, d, r, 0)); }
            Vector3 A = P(-L, -W, 0), B = P(L, -W, 0), C = P(L, W, 0), D = P(-L, W, 0); Kabe(A, B, L * 2); Kabe(B, C, W * 2); Kabe(C, D, L * 2); Kabe(D, A, W * 2);
            if (shu == 1 || H > 9 || W > 9) { Vector3 t = Vector3.up * 0.7f; var hc = (Color32)new Color(kb.r * 0.78f, kb.g * 0.78f, kb.b * 0.78f, 0); Vector3 U(float l, float ww) { return P(l, ww, H); } void Heri(Vector3 p, Vector3 q) { k.Men(p, p + t, q + t, q, hc); } Heri(U(-L, -W), U(L, -W)); Heri(U(L, -W), U(L, W)); Heri(U(L, W), U(-L, W)); Heri(U(-L, W), U(-L, -W)); k.Men(U(-L, -W) + t, U(-L, W) + t, U(L, W) + t, U(L, -W) + t, (Color32)new Color(0.50f, 0.50f, 0.49f, 0)); if (L > 7) { float e = L * (0.3f - 0.6f * r); Vector3 V(float l, float ww, float yy) { return P(e + l, ww, H + yy); } Hako(V(-2, -1.6f, 0), u * 4, w * 3.2f, 2.9f, hc); } return; }
            float T = W * (shu == 2 ? 0.5f : 0.44f), n = shu == 2 ? 0 : 0.65f, N1 = H - n * 0.40f; Vector3 R0 = P(-L - n, 0, H + T), R1 = P(L + n, 0, H + T); k.Men(P(-L - n, -W - n, N1), R0, R1, P(L + n, -W - n, N1), YC); k.Men(P(L + n, W + n, N1), R1, R0, P(-L - n, W + n, N1), YC); var K2 = new Color32(KC.r, KC.g, KC.b, 0); void San(Vector3 p, Vector3 q, Vector3 t) { var nn = Kata.N(Vector3.Cross(q - p, t - p).normalized); int e = k.Add(p, nn, K2); k.Add(q, nn, K2); k.Add(t, nn, K2); k.Tri(e, e + 1, e + 2); } San(P(L, -W, H), P(L, 0, H + T), P(L, W, H)); San(P(-L, W, H), P(-L, 0, H + T), P(-L, -W, H));
        }
        void Hako(Vector3 o, Vector3 a, Vector3 b, float h, Color32 c) { var t = Vector3.up * h; k.Men(o, o + t, o + a + t, o + a, c); k.Men(o + a, o + a + t, o + a + b + t, o + a + b, c); k.Men(o + a + b, o + a + b + t, o + b + t, o + b, c); k.Men(o + b, o + b + t, o + t, o, c); k.Men(o + t, o + b + t, o + a + b + t, o + a + t, c); }
        void Michi(int i, int q, float cx, float cz)
        {
            int a = s.michiAt[i] * 2, m = s.michiN[i]; float w = Mathf.Max(s.michiW[i], 2.6f) * 0.5f, nagasa = 0; Color32 c = w > 2.4f ? new Color(0.345f, 0.345f, 0.355f, 0) : new Color(0.44f, 0.42f, 0.395f, 0); float sen = w > 2.6f ? 1 : 0; int L = -1, R = -1; Vector2 P(int j) { return new Vector2(s.michiXY[a + j * 2] * MS, s.michiXY[a + j * 2 + 1] * MS); } var up = new Color32(128, 255, 128, 255); var mukiM = Vector2.zero;
            for (int j = 0; j < m - 1; j++)
            {
                Vector2 p = P(j), e = P(j + 1); float len = (e - p).magnitude; if (len < 0.5f) continue; var f = (e - p) / len; int n = Mathf.Max(1, Mathf.CeilToInt(len / 15)); for (int t = 0; t < n; t++)
                {
                    var o = p + (e - p) * (t / (float)n); var z = p + (e - p) * ((t + 1f) / n); var mid = (o + z) / 2; bool naka = Mathf.Clamp((int)(mid.y / K), 0, N - 1) * N + Mathf.Clamp((int)(mid.x / K), 0, N - 1) == q; if (!naka) { L = -1; nagasa += len / n; continue; }
                    void Fuchi(Vector2 v, Vector2 g, float at) { var h = new Vector2(-g.y, g.x) * w; float yl = ch.Takasa(v.x + h.x, v.y + h.y), yr = ch.Takasa(v.x - h.x, v.y - h.y), ym = ch.Takasa(v.x, v.y); float y = Mathf.Max(ym, (yl + yr) / 2) + 0.35f; yl = Mathf.Lerp(yl, y, 0.7f); yr = Mathf.Lerp(yr, y, 0.7f); L = k.Add(new Vector3(v.x + h.x - cx, Mathf.Max(yl + 0.2f, 1.2f), v.y + h.y - cz), up, c, -1, at, sen); R = k.Add(new Vector3(v.x - h.x - cx, Mathf.Max(yr + 0.2f, 1.2f), v.y - h.y - cz), up, c, 1, at, sen); }
                    if (L < 0) Fuchi(o, f, nagasa); int l0 = L, r0 = R; nagasa += len / n; var g2 = f; if (t == n - 1 && j + 2 < m) { var nx = P(j + 2) - e; if (nx.magnitude > 0.5f) { g2 = (f + nx.normalized).normalized; if (g2.sqrMagnitude < 0.5f) g2 = f; } } Fuchi(z, g2, nagasa); k.Quad(l0, L, R, r0);
                }
            }
        }

        /// <summary>毎コマ。作るのは 1 コマに budget 区画まで。mado = 1 画素の角度</summary>
        public void Tick(Vector3 cam, int budget, float mado, float yoru, float yami, Vector4[] nami)
        {
            moto.localPosition = -Tenki.org; int bi = -1; float bd = 1e9f; for (int q = 0; q < N * N; q++) { if (ieAt[q] == ieAt[q + 1] && michi[q] == null) continue; float cx = (q % N + 0.5f) * K, cz = (q / N + 0.5f) * K, d = Mathf.Sqrt((cx - cam.x) * (cx - cam.x) + (cz - cam.z) * (cz - cam.z)) + cam.y * 1.2f; if (aru[q]) { if (d > tooi + 2500) Suteru(q); } else if (d < tooi && d < bd) { bd = d; bi = q; } }
            if (bi >= 0 && budget > 0) { Tsukuru(bi); if (budget > 1) Tick(cam, budget - 1, mado, yoru, yami, nami); } mTomo.SetVector("_TomoK", new Vector4(yami * 1.35f, 3.1f, mado, 0)); Shader.SetGlobalVectorArray("_TomoN", nami); foreach (var r in tr) r.enabled = yami > 0.01f;
        }
        void Suteru(int q) { aru[q] = false; if (me[q] != null) Object.Destroy(me[q]); if (mm[q] != null) Object.Destroy(mm[q]); me[q] = mm[q] = null; Object.Destroy(go[q]); go[q] = null; }
    }
}
