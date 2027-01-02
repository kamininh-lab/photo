using System.Collections.Generic;
using UnityEngine;

namespace Akari
{
    /// <summary>家・道・街灯・目じるし。2 km ごとの区画に分け、近い区画だけ形を作る（離れたら捨てる）。灯りの点は、島じゅうを持っておく</summary>
    public sealed class MachiView
    {
const float K = 1024; const int N = 64; readonly Shiryo s; readonly Chiri ch; readonly Material mIe, mMichi, mOku, mTomo; readonly Transform moto; readonly Kata k = new Kata(), kr = new Kata();
        readonly int[] ieAt = new int[N * N + 1]; readonly int[] ieNo; readonly List<int>[] michi = new List<int>[N * N], hasira = new List<int>[N * N], kuruma = new List<int>[N * N], hei = new List<int>[N * N]; readonly GameObject[] go = new GameObject[N * N]; readonly Mesh[] me = new Mesh[N * N], mm = new Mesh[N * N]; readonly byte[] aru = new byte[N * N]; /// <summary>形を作る遠さと、くわしく作る遠さ</summary>
        public float tooi = 5200, kuwa = 1500; /// <summary>区画を作る・捨てるたびに 1 つふえる（影の絵を描き直す合図）</summary>
        public int ver; readonly List<MeshRenderer> okuR = new List<MeshRenderer>(); public readonly Dictionary<string, Transform> mono = new Dictionary<string, Transform>(); readonly List<MeshRenderer> tr = new List<MeshRenderer>(); int jq = -1, jl, ji, jm;
        static readonly Color[] KABE = { new Color(0.80f, 0.77f, 0.70f), new Color(0.74f, 0.70f, 0.62f), new Color(0.84f, 0.83f, 0.79f), new Color(0.66f, 0.61f, 0.53f), new Color(0.76f, 0.77f, 0.75f), new Color(0.82f, 0.79f, 0.74f), new Color(0.58f, 0.52f, 0.45f), new Color(0.70f, 0.73f, 0.74f) };

        public MachiView(Shiryo s, Chiri ch, System.Func<string, Shader> sh)
        {
            this.s = s; this.ch = ch; moto = new GameObject("町").transform; mIe = new Material(sh("Akari/Ie")) { hideFlags = HideFlags.HideAndDontSave, name = "家" }; mMichi = new Material(sh("Akari/Mono")) { hideFlags = HideFlags.HideAndDontSave, name = "道" }; mMichi.SetFloat("_Michi", 1); mMichi.SetFloat("_Bias", -2); mMichi.SetFloat("_Cull", 0); mMichi.renderQueue = 2002; mOku = new Material(sh("Akari/Mono")) { hideFlags = HideFlags.HideAndDontSave, name = "目じるし" }; mOku.SetFloat("_Cull", 0); mTomo = new Material(sh("Akari/Tomo")) { hideFlags = HideFlags.HideAndDontSave, name = "灯り", renderQueue = 2990 };
            int Ku(float x, float z) { return Mathf.Clamp((int)(z / K), 0, N - 1) * N + Mathf.Clamp((int)(x / K), 0, N - 1); }
            int Kb(int i) { i = s.Omo(i); return Ku(s.X(i), s.Z(i)); }      // 一つの家の箱は、同じ区画へ
            var c = new int[N * N]; for (int i = 0; i < s.ieN; i++) c[Kb(i)]++; for (int i = 0; i < N * N; i++) ieAt[i + 1] = ieAt[i] + c[i]; ieNo = new int[s.ieN]; var p = (int[])ieAt.Clone(); for (int i = 0; i < s.ieN; i++) ieNo[p[Kb(i)]++] = i;
            for (int i = 0; i < s.michiN.Length; i++) { int a = s.michiAt[i] * 2, m = s.michiN[i], q0 = -1; for (int j = 0; j < m - 1; j++) { var o = new Vector2(s.michiXY[a + j * 2], s.michiXY[a + j * 2 + 1]); var e = new Vector2(s.michiXY[a + j * 2 + 2], s.michiXY[a + j * 2 + 3]); int n = Mathf.Max(1, Mathf.CeilToInt((e - o).magnitude / 200)); for (int t = 0; t <= n; t++) { var z = Vector2.Lerp(o, e, t / (float)n); int q = Ku(z.x, z.y); if (q == q0) continue; q0 = q; if (michi[q] == null) michi[q] = new List<int>(); if (!michi[q].Contains(i)) michi[q].Add(i); } } }
            for (int i = 0; i < s.tomoN; i++) { int q = Ku(s.tomo[i], s.tomo[i + s.tomoN]); if (hasira[q] == null) hasira[q] = new List<int>(); hasira[q].Add(i); }
            for (int i = 0; i < s.kuruN; i++) { var z = s.KuP(i); int q = Ku(z.x, z.y); if (kuruma[q] == null) kuruma[q] = new List<int>(); kuruma[q].Add(i); }
            for (int i = 0; i < s.heiN; i++) { var z = s.HeP(i); int q = Ku(z.x, z.y); if (hei[q] == null) hei[q] = new List<int>(); hei[q].Add(i); }
            int kz = 0; foreach (var o in s.oku) { if (!s.kata.TryGetValue(o.na, out var me)) continue; var r = Kata.Oku(o.na, me, mOku, moto); r.transform.localPosition = o.p; r.transform.localRotation = Quaternion.Euler(0, o.muki, 0); r.transform.localScale = Vector3.one * o.s; okuR.Add(r); mono[mono.ContainsKey(o.na) ? o.na + ++kz : o.na] = r.transform; }
            Tomosu();
        }
        /// <summary>形を一つ、場面に足す</summary>
        public Transform Tasu(string na) { return Kata.Oku(na, s.kata[na], mOku, moto).transform; }
        public Transform Oite(string na, Mesh m, Vector3 p) { var t = Kata.Oku(na, m, mOku, moto).transform; t.localPosition = p; return t; }
        static readonly Color32 YUKA = new Color32(0, 255, 0, 255), GAI = new Color32(255, 255, 0, 255);      // 地面の光だまり：窓から、街灯から
        // 灯りの点：家の窓と、街灯。それぞれ、光の点と、地面に落ちる光だまり。16 km ごとに 1 つの形
        void Tomosu()
        {
            const int G = 4, M = 512; const float W = 16384; var su = new int[M * M]; int Ma(float v) { return Mathf.Clamp((int)(v / 128), 1, M - 2); }      // su = 128 m 四方ごとの、灯りの数
            for (int i = 0; i < s.ieN; i++) if (s.Tomoru(i)) su[Ma(s.Z(i)) * M + Ma(s.X(i))]++; for (int i = 0; i < s.tomoN; i++) su[Ma(s.tomo[i + s.tomoN]) * M + Ma(s.tomo[i])]++;
            byte Mitsu(float x, float z) { int n = 0, o = Ma(z) * M + Ma(x); for (int v = -1; v <= 1; v++) for (int u = -1; u <= 1; u++) n += su[o + v * M + u]; return (byte)Mathf.Min(255, n * 0.2713f); }      // まわり 384 m 四方の、1 ha あたりの灯りの数 × 4（遠い町の灯りが、重なって白くつぶれないように）
            var ks = new Kata[G * G]; for (int i = 0; i < ks.Length; i++) ks[i] = new Kata(); void Ten(float x, float y, float z, Color32 c, float shiki, float o, Color32 n) { int q = Mathf.Clamp((int)(z / W), 0, G - 1) * G + Mathf.Clamp((int)(x / W), 0, G - 1); var t = ks[q]; var p = new Vector3(x - (q % G + 0.5f) * W, y, z - (q / G + 0.5f) * W); int a = t.Add(p, n, c, -1, -1, shiki, o); t.Add(p, n, c, -1, 1, shiki, o); t.Add(p, n, c, 1, 1, shiki, o); t.Add(p, n, c, 1, -1, shiki, o); t.Quad(a, a + 1, a + 2, a + 3); }
            for (int i = 0; i < s.ieN; i++) { if (!s.Tomoru(i)) continue; float r = Shiryo.R(i, 3), h = s.Take(i), x = s.X(i), z = s.Z(i); Color c = Color.Lerp(new Color(1, 0.70f, 0.36f), new Color(1, 0.88f, 0.66f), r); if (Shiryo.R(i, 5) > 0.93f) c = new Color(0.86f, 0.94f, 1); Ten(x, ch.Takasa(x, z) + h * 0.55f, z, c, Shiki(i), (s.Shu(i) == 1 ? 1.5f : 0.95f) * (0.7f + 0.6f * r), new Color32(0, 0, Mitsu(x, z), 255)); Ten(x, ch.Takasa(x, z) + 0.3f, z, c, Shiki(i), 0.5f * Mathf.Max(s.Nagasa(i), s.Haba(i)) + (s.Shu(i) == 1 ? 7.5f : 5.0f), YUKA); }
            for (int i = 0; i < s.tomoN; i++) { float x = s.tomo[i], z = s.tomo[i + s.tomoN]; Ten(x, ch.Takasa(x, z) + 5.5f, z, Shiryo.R(i, 9) < 0.72f ? new Color(1, 0.80f, 0.50f) : new Color(0.84f, 0.93f, 1), Shiryo.R(i, 8), 0.75f, new Color32(255, 0, Mitsu(x, z), 255)); Ten(x, ch.Takasa(x, z) + 0.3f, z, Shiryo.R(i, 9) < 0.72f ? new Color(1, 0.80f, 0.50f) : new Color(0.84f, 0.93f, 1), Shiryo.R(i, 8), 13, GAI); }
            for (int i = 0; i < ks.Length; i++) if (ks[i].ni > 0) { var r = Kata.Oku("灯りの点", ks[i].Make("tomo", new Bounds(new Vector3(0, 300, 0), new Vector3(W + 400, 1600, W + 400))), mTomo, moto); r.transform.localPosition = new Vector3((i % G + 0.5f) * W, 0, (i / G + 0.5f) * W); tr.Add(r); }
        }
        /// <summary>家ごとの、灯りがつくしきい（窓の塗りと同じ式）</summary>
        public static float Shiki(int i) { float u = Shiryo.R(i, 1), f = u * 7.31f + 0.13f; return f - Mathf.Floor(f); }

        // 家 1 つの箱。kuwashii：近く（屋根のふち、屋上のふち、タンク）。点の色の a：0.75 壁、0.92 屋根、0 ただの色。uv：m の数、家ごとのばらつき、壁の高さ・種 / 屋根の材
        void Ie(int i, float cx, float cz, bool ku)
        {
            int om = s.Omo(i), shu = s.Shu(i), ya = s.Yane(i), za = s.Zai(i); float x = s.X(i), z = s.Z(i), a = s.Kaku(i), L = s.Nagasa(i) * 0.5f, W = s.Haba(i) * 0.5f, H = s.Take(i), r = Shiryo.R(om, 1); var u = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-u.z, 0, u.x); var c = new Vector3(x - cx, 0, z - cz); float y0 = 9999, y1 = -9999;
            for (int j = 0; j < 4; j++) { float h = ch.Takasa(x + u.x * L * (j < 2 ? 1 : -1) + w.x * W * (j % 2 * 2 - 1), z + u.z * L * (j < 2 ? 1 : -1) + w.z * W * (j % 2 * 2 - 1)); y0 = Mathf.Min(y0, h); y1 = Mathf.Max(y1, h); } float g = Mathf.Lerp(y0, y1, 0.6f), d = y0 - g - 0.6f; c.y = g;
            Color kb = KABE[(int)(Shiryo.R(om, 2) * KABE.Length)] * (0.84f + 0.22f * Shiryo.R(om, 6)), yn = s.Iro(i); kb.a = 0.75f; yn.a = 0.92f; if (shu == 2) { kb = yn * 0.9f; kb.a = 0; } Color32 KC = kb, YC = yn, FC = new Color(yn.r * 0.62f + 0.10f, yn.g * 0.62f + 0.10f, yn.b * 0.62f + 0.10f, 0);
            Vector3 P(float l, float ww, float yy) { return new Vector3(c.x + u.x * l + w.x * ww, c.y + yy, c.z + u.z * l + w.z * ww); }
            float pa = ya == 0 ? (shu == 1 ? 0.75f : 0.35f) : 0, top = H + pa; float Kd(int men, float len) { int v = len < 3.2f ? 3 : shu != 1 ? 0 : H > 8.5f && men == (r < 0.5f ? 0 : 2) && len > 9 ? 2 : 1; return v + H / 64; }
            void Kabe(Vector3 p, Vector3 q, float len, int men) { float k0 = Kd(men, len); var U = Vector3.up; k.Men(p + U * d, p + U * top, q + U * top, q + U * d, KC, new Vector4(0, d, r, k0), new Vector4(0, top, r, k0), new Vector4(len, top, r, k0), new Vector4(len, d, r, k0)); byte nn = (byte)Mathf.Clamp(Mathf.RoundToInt(len * 4), 1, 255); for (int j = 1; j <= 4; j++) k.v[k.nv - j].n.a = nn; }
            Vector3 A = P(-L, -W, 0), B = P(L, -W, 0), C = P(L, W, 0), D = P(-L, W, 0); if (shu == 2 && L * W > 9) { if (ku) for (int j = 0; j < 4; j++) { float l = (L - 0.2f) * (j < 2 ? 1 : -1), ww = (W - 0.2f) * (j % 2 * 2 - 1); Hako(P(l - 0.08f, ww - 0.08f, d), u * 0.16f, w * 0.16f, H - d, KC); } } else { Kabe(A, B, L * 2, 0); Kabe(B, C, W * 2, 1); Kabe(C, D, L * 2, 2); Kabe(D, A, W * 2, 3); }
            Vector4 Y(float l, float ww) { return new Vector4(l, ww, r, za); } var T = Vector3.up;
            if (ya == 0)
            {
                if (!ku) { k.Men(P(-L, -W, top - 0.1f), P(-L, W, top - 0.1f), P(L, W, top - 0.1f), P(L, -W, top - 0.1f), YC, Y(0, 0), Y(0, W * 2), Y(L * 2, W * 2), Y(L * 2, 0)); return; }
                float e = 0.17f, l1 = L - e, w1 = W - e, by = shu == 1 ? 0 : 0.10f; Color32 RC = new Color(Mathf.Min(1, yn.r * 0.35f + kb.r * 0.72f), Mathf.Min(1, yn.g * 0.35f + kb.g * 0.72f), Mathf.Min(1, yn.b * 0.35f + kb.b * 0.72f), 0), NC = new Color(kb.r * 0.80f, kb.g * 0.80f, kb.b * 0.80f, 0);
                k.Men(P(-L, -W, top), P(-l1, -w1, top), P(l1, -w1, top), P(L, -W, top), RC); k.Men(P(L, -W, top), P(l1, -w1, top), P(l1, w1, top), P(L, W, top), RC); k.Men(P(L, W, top), P(l1, w1, top), P(-l1, w1, top), P(-L, W, top), RC); k.Men(P(-L, W, top), P(-l1, w1, top), P(-l1, -w1, top), P(-L, -W, top), RC);
                k.Men(P(-l1, -w1, H), P(l1, -w1, H), P(l1, -w1, top), P(-l1, -w1, top), NC); k.Men(P(l1, -w1, H), P(l1, w1, H), P(l1, w1, top), P(l1, -w1, top), NC); k.Men(P(l1, w1, H), P(-l1, w1, H), P(-l1, w1, top), P(l1, w1, top), NC); k.Men(P(-l1, w1, H), P(-l1, -w1, H), P(-l1, -w1, top), P(-l1, w1, top), NC);
                k.Men(P(-l1, -w1, H + by), P(-l1, w1, H + by), P(l1, w1, H + by), P(l1, -w1, H + by), YC, Y(0, 0), Y(0, W * 2), Y(L * 2, W * 2), Y(L * 2, 0));
                // 屋上：階段の小屋、水のタンク、室外機
                if (shu == 1 && L * W > 30) { float l = L * (0.45f - 0.9f * r) - 1.9f; var q = P(l, -Mathf.Min(1.5f, W * 0.4f), H); Hako(q, u * 3.8f, w * Mathf.Min(3, W * 0.8f), 2.7f, NC); } float r2 = Shiryo.R(i, 11); if (L > 2.5f && W > 2) { if (r2 < 0.45f) { float l = (L - 1.6f) * (r2 < 0.22f ? 1 : -1), ww = (W - 1.5f) * (r2 * 8 % 2 - 1) * 0.9f; var tc = (Color32)(r2 < 0.16f ? new Color(0.72f, 0.74f, 0.75f, 0) : r2 < 0.3f ? new Color(0.80f, 0.77f, 0.66f, 0) : new Color(0.50f, 0.60f, 0.66f, 0)); Hako(P(l - 0.7f, ww - 0.6f, H + 0.5f), u * 1.4f, w * 1.2f, 1.25f, tc); Hako(P(l - 0.5f, ww - 0.4f, H), u * 1.0f, w * 0.8f, 0.5f, NC); } if (shu == 1) for (int j = 0; j < 3; j++) { float l = (L - 1.2f) * (Shiryo.R(i, 12 + j) * 2 - 1); Hako(P(l, W - 1.5f, H), u * 0.85f, w * 0.4f, 0.8f, new Color32(190, 190, 184, 0)); } }
                return;
            }
            float n = shu == 2 ? 0.15f : ku ? 0.55f : 0.45f, yk = ya == 3 ? 0.16f : za == 1 ? 0.46f : 0.38f, t = ku ? 0.17f : 0; if (shu == 2) yk = 0.30f; float Le = L + n, We = W + n, N1 = H - n * yk;
            if (ya == 3) { float hi = H + 2 * W * yk, N2 = hi + n * yk; var Q0 = P(-Le, -We, N1); var Q1 = P(-Le, We, N2); var Q2 = P(Le, We, N2); var Q3 = P(Le, -We, N1); float sl = 2 * We * 1.02f; k.Men(Q0, Q1, Q2, Q3, YC, Y(0, 0), Y(0, sl), Y(Le * 2, sl), Y(Le * 2, 0)); if (shu != 2) { San(B, C, H, hi); San(C, D, hi, hi); San(D, A, hi, H); void San(Vector3 p, Vector3 q, float h0, float h1) { k.Men(p + T * H, p + T * (h0 + 0.01f), q + T * (h1 + 0.01f), q + T * H, FC); } } if (t > 0) { Obi(Q3, Q0); Obi(Q0, Q1); Obi(Q1, Q2); Obi(Q2, Q3); } return; }
            float ta = W * yk, mu = ya == 2 ? Mathf.Max(0, L - W) : Le, tt = ta + n * yk * 0; Vector3 R0 = P(-mu, 0, H + ta), R1 = P(mu, 0, H + ta), E0 = P(-Le, -We, N1), E1 = P(Le, -We, N1), E2 = P(Le, We, N1), E3 = P(-Le, We, N1); float su = Mathf.Sqrt(We * We + (ta + n * yk) * (ta + n * yk)); void Obi(Vector3 p, Vector3 q) { k.Men(q, p, p - T * t, q - T * t, FC); }
            k.Men(E0, R0, R1, E1, YC, Y(0, 0), Y(Le - mu, su), Y(Le + mu, su), Y(Le * 2, 0)); k.Men(E2, R1, R0, E3, YC, Y(0, 0), Y(Le - mu, su), Y(Le + mu, su), Y(Le * 2, 0));
            if (ya == 2) { void Hira(Vector3 p, Vector3 q, Vector3 m) { var nn = Kata.N(Vector3.Cross(m - p, q - p).normalized); int e = k.Add(p, nn, YC, 0, 0, r, za); k.Add(m, nn, YC, We, su, r, za); k.Add(q, nn, YC, We * 2, 0, r, za); k.Tri(e, e + 1, e + 2); } Hira(E1, E2, R1); Hira(E3, E0, R0); if (t > 0) { Obi(E1, E2); Obi(E3, E0); } }
            else if (shu != 2) { var K2 = new Color32(KC.r, KC.g, KC.b, 0); void San(Vector3 p, Vector3 q, Vector3 m) { var nn = Kata.N(Vector3.Cross(q - p, m - p).normalized); int e = k.Add(p, nn, K2); k.Add(q, nn, K2); k.Add(m, nn, K2); k.Tri(e, e + 1, e + 2); } San(P(L, -W, H), P(L, 0, H + ta), P(L, W, H)); San(P(-L, W, H), P(-L, 0, H + ta), P(-L, -W, H)); if (t > 0) { Obi(E1, R1); Obi(R1, E2); Obi(E3, R0); Obi(R0, E0); } }
            if (t > 0) { Obi(E0, E1); Obi(E2, E3); if (za == 0 && Shiryo.R(om, 14) < 0.20f && L > 3 && W > 2.6f) { float l = L * (Shiryo.R(om, 15) - 0.5f), ny = 1 / Mathf.Sqrt(1 + yk * yk); Vector3 S(float a1, float b1) { float ww = -W * 0.72f + b1; return P(l + a1, ww, H + (W + ww) * yk + 0.14f); } k.Men(S(-1.5f, 0), S(-1.5f, 1.9f), S(1.5f, 1.9f), S(1.5f, 0), new Color32(38, 46, 66, 0)); } }
        }
        void Hako(Vector3 o, Vector3 a, Vector3 b, float h, Color32 c) { var t = Vector3.up * h; k.Men(o, o + t, o + a + t, o + a, c); k.Men(o + a, o + a + t, o + a + b + t, o + a + b, c); k.Men(o + a + b, o + a + b + t, o + b + t, o + b, c); k.Men(o + b, o + b + t, o + t, o, c); k.Men(o + t, o + b + t, o + a + b + t, o + a + t, c); }
        // 車：軽トラック、軽の箱、ワゴン、ふつうの車。下のかげ、塗りの胴（a 0.25）、ガラスの部屋（a 0.5）
        static readonly float[][] KATA = { new[] { 3.4f, 1.48f, 1.00f, 1.78f, 1.62f, 0.42f, 1.28f, 0.50f }, new[] { 3.4f, 1.48f, 0.96f, 1.68f, 1.02f, -1.66f, 0.42f, -1.52f }, new[] { 4.6f, 1.70f, 1.02f, 1.84f, 1.42f, -2.24f, 0.55f, -2.05f }, new[] { 4.3f, 1.70f, 0.88f, 1.46f, 0.98f, -1.85f, 0.22f, -1.10f } };
        void Kuruma(int i, float cx, float cz)
        {
            var p = s.KuP(i); float a = s.KuA(i) + (Shiryo.R(i, 31) < 0.5f ? Mathf.PI : 0), q = Shiryo.R(i, 30), r = Shiryo.R(i, 32), cs = Mathf.Cos(a), sn = Mathf.Sin(a), hf = ch.Takasa(p.x + cs * 1.6f, p.y + sn * 1.6f), hb = ch.Takasa(p.x - cs * 1.6f, p.y - sn * 1.6f); var u = new Vector3(cs, Mathf.Clamp((hf - hb) / 3.2f, -0.3f, 0.3f), sn); var w = new Vector3(-sn, 0, cs); var o = new Vector3(p.x - cx, (hf + hb) / 2 + 0.16f, p.y - cz);
            var t = KATA[q < 0.16f ? 0 : q < 0.50f ? 1 : q < 0.70f ? 2 : 3]; float L = t[0] * 0.5f, W = t[1] * 0.5f, Y = t[2], T = t[3], f0 = t[4], b0 = t[5], f1 = t[6], b1 = t[7]; Color kc = s.KuC(i); if (Mathf.Min(kc.r, Mathf.Min(kc.g, kc.b)) > 0.66f) { float e = Shiryo.R(i, 33); kc = e < 0.44f ? kc * 0.90f : e < 0.68f ? new Color(0.60f, 0.61f, 0.62f) : e < 0.80f ? new Color(0.30f, 0.31f, 0.33f) : e < 0.92f ? new Color(0.10f, 0.10f, 0.11f) : e < 0.96f ? new Color(0.12f, 0.17f, 0.34f) : new Color(0.36f, 0.08f, 0.08f); kc.a = 0.25f; } /* 写真には、明るい車ほど写りやすい。白ばかりにならないように、色をちらす */ if (q < 0.16f) kc = new Color(0.84f, 0.85f, 0.84f, 0.25f); Color32 c = kc, d = new Color32(16, 16, 17, 0), g = new Color32(20, 22, 24, 128);
            Vector3 P(float l, float ww, float y) { return new Vector3(o.x + u.x * l + w.x * ww, o.y + u.y * l + y, o.z + u.z * l + w.z * ww); } void Gawa(float l0, float l1, float y0, float y1, float m0, float m1, float w0, float w1, Color32 k0) { k.Men(P(l0, -w0, y0), P(m0, -w1, y1), P(m1, -w1, y1), P(l1, -w0, y0), k0, V(l0, y0), V(m0, y1), V(m1, y1), V(l1, y0)); k.Men(P(l1, w0, y0), P(m1, w1, y1), P(m0, w1, y1), P(l0, w0, y0), k0, V(l1, y0), V(m1, y1), V(m0, y1), V(l0, y0)); k.Men(P(l1, -w0, y0), P(m1, -w1, y1), P(m1, w1, y1), P(l1, w0, y0), k0, V(0, y0), V(0, y1), V(1, y1), V(1, y0)); k.Men(P(l0, w0, y0), P(m0, w1, y1), P(m0, -w1, y1), P(l0, -w0, y0), k0, V(0, y0), V(0, y1), V(1, y1), V(1, y0)); } Vector4 V(float x, float y) { return new Vector4(x, y, r, 0); } void Ue(float l0, float l1, float ww, float y, Color32 k0) { k.Men(P(l0, -ww, y), P(l0, ww, y), P(l1, ww, y), P(l1, -ww, y), k0, V(l0, 0), V(l0, 1), V(l1, 1), V(l1, 0)); }
            Gawa(-L + 0.25f, L - 0.25f, -0.15f, 0.34f, -L + 0.25f, L - 0.25f, W - 0.06f, W - 0.06f, d);
            if (q < 0.16f) { Gawa(-L, L, 0.30f, 0.66f, -L, L, W, W, c); Ue(-L, L, W, 0.66f, c); Gawa(-L, b0 - 0.06f, 0.66f, 0.95f, -L, b0 - 0.06f, W, W, c); Ue(-L + 0.06f, b0 - 0.1f, W - 0.06f, r < 0.5f ? 0.72f : 0.97f, r < 0.5f ? new Color32(120, 122, 122, 0) : r < 0.75f ? new Color32(58, 84, 116, 0) : new Color32(104, 88, 62, 0)); Gawa(b0, L, 0.66f, Y, b0, f0 + 0.02f, W, W, c); }
            else { Gawa(-L, L, 0.30f, Y, -L + 0.06f, L - 0.14f, W, W - 0.03f, c); Ue(-L + 0.06f, L - 0.14f, W - 0.03f, Y, c); }
            Gawa(b0, f0, Y, T - 0.05f, b1, f1, W - 0.05f, W - 0.20f, g); Gawa(b1, f1, T - 0.05f, T, b1 + 0.05f, f1 - 0.05f, W - 0.20f, W - 0.25f, c); Ue(b1 + 0.05f, f1 - 0.05f, W - 0.25f, T, c);
        }
        // 港の舟：白い胴、色の帯、操舵室
        void Funa(int i, float cx, float cz)
        {
            var p = s.KuP(i); float a = s.KuA(i) + (Shiryo.R(i, 31) < 0.5f ? Mathf.PI : 0), r = Shiryo.R(i, 32), L = s.KuL(i), H = L * 0.5f, W = Mathf.Clamp(L * 0.145f, 0.7f, 2.2f), F = 0.38f + 0.05f * L; var u = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-u.z, 0, u.x); var o = new Vector3(p.x - cx, 0, p.y - cz); Vector3 P(float l, float ww, float y) { return o + u * l + w * ww + Vector3.up * y; } Color32 c = s.KuC(i), b = r < 0.35f ? new Color32(40, 84, 132, 64) : r < 0.55f ? new Color32(44, 118, 112, 64) : r < 0.68f ? new Color32(150, 46, 40, 64) : new Color32(206, 208, 206, 64), de = r < 0.5f ? new Color32(120, 150, 146, 0) : new Color32(168, 164, 150, 0), g = new Color32(20, 22, 24, 128);
            float[] l6 = { -H, -H * 0.2f, H * 0.62f, H }, w6 = { W * 0.84f, W, W * 0.66f, 0.03f }, y6 = { F, F * 0.94f, F * 1.25f, F * 1.62f };
            for (int j = 0; j < 3; j++) for (int q = -1; q <= 1; q += 2) { Vector3 A(int n, float y, float s0) { return P(l6[n] * (y < 0 ? 0.93f : 1), w6[n] * s0 * q, y); } Vector3 a0 = A(j, -0.3f, 0.72f), a1 = A(j + 1, -0.3f, 0.72f), m0 = A(j, y6[j] * 0.55f, 0.95f), m1 = A(j + 1, y6[j + 1] * 0.55f, 0.95f), t0 = A(j, y6[j], 1), t1 = A(j + 1, y6[j + 1], 1); if (q < 0) { k.Men(a0, m0, m1, a1, b); k.Men(m0, t0, t1, m1, c); } else { k.Men(a1, m1, m0, a0, b); k.Men(m1, t1, t0, m0, c); } }
            k.Men(P(-H, W * 0.84f, -0.3f), P(-H, W * 0.84f, F), P(-H, -W * 0.84f, F), P(-H, -W * 0.84f, -0.3f), c); for (int j = 0; j < 3; j++) k.Men(P(l6[j], -w6[j] * 0.94f, y6[j] - 0.20f), P(l6[j], w6[j] * 0.94f, y6[j] - 0.20f), P(l6[j + 1], w6[j + 1] * 0.94f, y6[j + 1] - 0.20f), P(l6[j + 1], -w6[j + 1] * 0.94f, y6[j + 1] - 0.20f), de);
            void Ya(float l0, float l1, float ww, float y0, float y1, Color32 k0) { var e = P(l0, -ww, y0); Hako(e, u * (l1 - l0), w * ww * 2, y1 - y0, k0); } if (L > 6.5f) { float s0 = -H * (0.35f + 0.3f * r), s1 = s0 + L * 0.27f, hh = Mathf.Min(2.3f, 1.1f + L * 0.09f); Ya(s0, s1, W * 0.62f, F - 0.2f, F + hh * 0.55f, c); Ya(s0 + 0.12f, s1 - 0.05f, W * 0.58f, F + hh * 0.55f, F + hh * 0.88f, g); Ya(s0 - 0.15f, s1 + 0.15f, W * 0.68f, F + hh * 0.88f, F + hh, c); if (L > 9) Ya(s0 + 0.5f, s0 + 0.6f, 0.05f, F + hh, F + hh + 1.9f, new Color32(190, 190, 186, 0)); } else Ya(-H - 0.25f, -H + 0.12f, 0.20f, F - 0.35f, F + 0.38f, new Color32(26, 27, 30, 64));
        }
        // 家のまわりの、ブロック塀（点の色の a：0.10）と、生け垣（0.04）。坂では、段に分ける。uv：横の m、地面からの高さ、ばらつき、塀の高さ
        void Hei(int i, float cx, float cz)
        {
            var p = s.HeP(i); float a = s.HeA(i), L = s.HeL(i), h = s.HeH(i), r = Shiryo.R(i, 41), r2 = Shiryo.R(i, 42), g = 0.82f + 0.3f * Shiryo.R(i, 43); bool ike = s.Ike(i); var u = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-u.z, 0, u.x); float Y(float l) { return ch.Takasa(p.x + u.x * l, p.y + u.z * l); } float y0 = Y(-L / 2), y1 = Y(L / 2); int n = L > 5 && Mathf.Abs(Y(0) - (y0 + y1) / 2) > 0.25f ? Mathf.CeilToInt(L / 4) : 1;
            Color kc = ike ? Color.Lerp(new Color(0.25f, 0.34f, 0.15f), new Color(0.35f, 0.41f, 0.19f), r) * g : (r < 0.55f ? new Color(0.60f, 0.59f, 0.55f) : r < 0.80f ? new Color(0.74f, 0.71f, 0.64f) : new Color(0.46f, 0.45f, 0.41f)) * g; kc.a = ike ? 0.04f : 0.10f; Color32 c = kc; float t = ike ? 0.34f + 0.22f * r2 : 0.07f, t1 = ike ? t * 0.74f : t;
            Vector3 P(float l, float ww, float y) { return new Vector3(p.x - cx + u.x * l + w.x * ww, y, p.y - cz + u.z * l + w.z * ww); } Vector4 V(float x, float y) { return new Vector4(x, y, r2, h); }
            for (int j = 0; j < n; j++)
            {
                float l0 = L * (j / (float)n - 0.5f), l1 = L * ((j + 1f) / n - 0.5f), ya = n == 1 ? y0 : Y(l0), yb = n == 1 ? y1 : Y(l1), x0 = l0 + L / 2, x1 = l1 + L / 2; const float S = 0.35f;
                k.Men(P(l0, -t, ya - S), P(l0, -t1, ya + h), P(l1, -t1, yb + h), P(l1, -t, yb - S), c, V(x0, -S), V(x0, h), V(x1, h), V(x1, -S)); k.Men(P(l1, t, yb - S), P(l1, t1, yb + h), P(l0, t1, ya + h), P(l0, t, ya - S), c, V(x1, -S), V(x1, h), V(x0, h), V(x0, -S)); k.Men(P(l0, -t1, ya + h), P(l0, t1, ya + h), P(l1, t1, yb + h), P(l1, -t1, yb + h), c, V(x0, h), V(x0, h + t1 * 2), V(x1, h + t1 * 2), V(x1, h));
                if (j == 0) k.Men(P(l0, t, ya - S), P(l0, t1, ya + h), P(l0, -t1, ya + h), P(l0, -t, ya - S), c, V(0, -S), V(0, h), V(t * 2, h), V(t * 2, -S)); if (j == n - 1) k.Men(P(l1, -t, yb - S), P(l1, -t1, yb + h), P(l1, t1, yb + h), P(l1, t, yb - S), c, V(0, -S), V(0, h), V(t * 2, h), V(t * 2, -S));
            }
        }
        // 電柱と、街灯のうで
        void Hasira(int i, float cx, float cz)
        {
            float x = s.tomo[i], z = s.tomo[i + s.tomoN], y = ch.Takasa(x, z), h = 7.6f + 2 * Shiryo.R(i, 21), a = Shiryo.R(i, 22) * 6.28f; var u = new Vector3(Mathf.Cos(a), 0, Mathf.Sin(a)); var w = new Vector3(-u.z, 0, u.x); var o = new Vector3(x - cx, y - 0.5f, z - cz); var c = new Color32(150, 147, 140, 0); Hako(o - (u + w) * 0.15f, u * 0.3f, w * 0.3f, h + 0.5f, c); Hako(o + Vector3.up * (h - 0.9f) - u * 0.9f - w * 0.05f, u * 1.8f, w * 0.1f, 0.12f, c); if (Shiryo.R(i, 23) < 0.35f) Hako(o + Vector3.up * (h - 2.6f) + u * 0.15f - w * 0.3f, u * 0.6f, w * 0.6f, 1.0f, new Color32(128, 130, 128, 0));
        }
        void Michi(int i, int q, float cx, float cz)
        {
            int a = s.michiAt[i] * 2, m = s.michiN[i], ka = s.michiK[i] & 3; bool hasi = (s.michiK[i] & 4) != 0; float w = Mathf.Max(s.michiW[i], 2.4f) * 0.5f, nagasa = 0, zen = 0, yA = 0, yB = 0; Color32 c = w > 2.2f ? new Color(0.345f, 0.348f, 0.355f, 0) : new Color(0.45f, 0.435f, 0.41f, 0); float sen = (w > 2.6f ? 1 : 0) + (ka > 0 || w > 4 ? 2 : 0); int L = -1, R = -1; var K = kr; Vector2 P(int j) { return new Vector2(s.michiXY[a + j * 2], s.michiXY[a + j * 2 + 1]); } var up = new Color32(128, 255, 128, 255); Vector3 vl = default, vr = default;
            if (hasi) { var p = P(0); var e = P(m - 1); yA = ch.Takasa(p.x, p.y) + 0.5f; yB = ch.Takasa(e.x, e.y) + 0.5f; for (int j = 0; j < m - 1; j++) zen += (P(j + 1) - P(j)).magnitude; }
            for (int j = 0; j < m - 1; j++)
            {
                Vector2 p = P(j), e = P(j + 1); float len = (e - p).magnitude; if (len < 0.2f) continue; var f = (e - p) / len; int n = Mathf.Max(1, Mathf.CeilToInt(len / 14)); for (int t = 0; t < n; t++)
                {
                    var o = p + (e - p) * (t / (float)n); var z = p + (e - p) * ((t + 1f) / n); var mid = (o + z) / 2; if (Mathf.Clamp((int)(mid.y / K0), 0, N - 1) * N + Mathf.Clamp((int)(mid.x / K0), 0, N - 1) != q) { L = -1; nagasa += len / n; continue; }
                    void Fuchi(Vector2 v, Vector2 g, float at) { var h = new Vector2(-g.y, g.x) * w; float yl, yr; if (hasi) yl = yr = Mathf.Max(Mathf.Lerp(yA, yB, nagasa / Mathf.Max(zen, 1)), 3.2f); else { yl = ch.Takasa(v.x + h.x, v.y + h.y); yr = ch.Takasa(v.x - h.x, v.y - h.y); float y = Mathf.Max(ch.Takasa(v.x, v.y), (yl + yr) / 2) + 0.18f; yl = Mathf.Max(Mathf.Lerp(yl, y, 0.75f) + 0.12f, 1.2f); yr = Mathf.Max(Mathf.Lerp(yr, y, 0.75f) + 0.12f, 1.2f); } vl = new Vector3(v.x + h.x - cx, yl, v.y + h.y - cz); vr = new Vector3(v.x - h.x - cx, yr, v.y - h.y - cz); L = K.Add(vl, up, c, -1, at, sen, w); R = K.Add(vr, up, c, 1, at, sen, w); }
                    if (L < 0) Fuchi(o, f, nagasa % 12); int l0 = L, r0 = R; var l1 = vl; var r1 = vr; float at0 = nagasa; nagasa += len / n; var g2 = f; if (t == n - 1 && j + 2 < m) { var nx = P(j + 2) - e; if (nx.magnitude > 0.2f) { g2 = (f + nx.normalized).normalized; if (g2.sqrMagnitude < 0.5f) g2 = f; else g2 *= 1; } } Fuchi(z, g2, at0 % 12 + len / n); K.Quad(l0, L, R, r0);
                    if (hasi) { var U = Vector3.up; var rc = new Color32(186, 184, 176, 0); K.Men(l1 - U * 1.1f, l1 + U * 0.9f, vl + U * 0.9f, vl - U * 1.1f, rc); K.Men(vr - U * 1.1f, vr + U * 0.9f, r1 + U * 0.9f, r1 - U * 1.1f, rc); }
                    if (nagasa % 12 + 14 > 12) { int o1 = L, o2 = R; var g3 = g2; Fuchi(z, g3, nagasa % 12); }      // 白線の数は、12 m ごとに戻す（大きな数は、点の中で粗くなる）
                }
            }
        }
        const float K0 = K;

        /// <summary>毎コマ。作るのは 1 コマに budget × 200 の箱まで。mado = 1 画素の角度</summary>
        public void Tick(Vector3 cam, int budget, float mado, float yoru, float yami, Vector4[] nami)
        {
            moto.localPosition = -Tenki.org; int nokori = budget * 200; for (int loop = 0; loop < 400 && nokori > 0; loop++)
            {
                if (jq < 0)
                {
                    float bd = 1e9f; for (int q = 0; q < N * N; q++) { if (ieAt[q] == ieAt[q + 1] && michi[q] == null && kuruma[q] == null) continue; float dx = Mathf.Max(0, Mathf.Abs((q % N + 0.5f) * K - cam.x) - K / 2), dz = Mathf.Max(0, Mathf.Abs((q / N + 0.5f) * K - cam.z) - K / 2), d = Mathf.Sqrt(dx * dx + dz * dz) + cam.y * 0.9f; int l = aru[q]; if (l > 0 && d > tooi + 900) { Suteru(q); continue; } int ho = d < kuwa ? 2 : d < tooi ? 1 : 0; if (ho == 0 || l >= ho || (l == 2 && d < kuwa + 500)) { if (l == 2 && d > kuwa + 700 && ho == 1 && d + 4000 < bd) { bd = d + 4000; jq = q; jl = 1; } continue; } if (d < bd) { bd = d; jq = q; jl = ho; } }
                    if (jq < 0) break; ji = ieAt[jq]; jm = 0; k.Clear(); kr.Clear();
                }
                { int q = jq; float cx = (q % N + 0.5f) * K, cz = (q / N + 0.5f) * K; bool ku = jl == 2; while (ji < ieAt[q + 1] && nokori > 0) { Ie(ieNo[ji++], cx, cz, ku); nokori -= ku ? 2 : 1; } if (ji < ieAt[q + 1]) break; if (michi[q] != null) while (jm < michi[q].Count && nokori > 0) { int i = michi[q][jm++]; Michi(i, q, cx, cz); nokori -= 2 + s.michiN[i] / 8; } if (michi[q] != null && jm < michi[q].Count) break;
                    if (ku && hei[q] != null) { foreach (var i in hei[q]) Hei(i, cx, cz); nokori -= hei[q].Count / 2; } if (ku && hasira[q] != null) foreach (var i in hasira[q]) Hasira(i, cx, cz); if (ku && kuruma[q] != null) foreach (var i in kuruma[q]) { if (s.Fune(i)) Funa(i, cx, cz); else Kuruma(i, cx, cz); } int l = jl; jq = -1; if (aru[q] != 0) Suteru(q); aru[q] = (byte)l; ver++; var b = new Bounds(new Vector3(0, 350, 0), new Vector3(K + 300, 900, K + 300)); go[q] = new GameObject("区画"); go[q].transform.SetParent(moto, false); go[q].transform.localPosition = new Vector3(cx, 0, cz); if (k.ni > 0) { me[q] = k.Make("ie", b); Kata.Oku("家", me[q], mIe, go[q].transform); } if (kr.ni > 0) { mm[q] = kr.Make("michi", b); Kata.Oku("道", mm[q], mMichi, go[q].transform); } nokori -= 60; }
            }
            mTomo.SetVector("_TomoK", new Vector4(yami * 1.35f, 3.1f, mado, 0)); Shader.SetGlobalVectorArray("_TomoN", nami); foreach (var r in tr) r.enabled = yami > 0.01f;
        }
        /// <summary>まわりの形を、まだ作っているか</summary>
        public bool Isogashii { get { return jq >= 0; } }
        /// <summary>日の側から見た影の絵へ、近い区画の家と、目じるしを描く</summary>
        public void Kage(UnityEngine.Rendering.CommandBuffer cb, Vector3 c, float r)
        {
            int ps = mIe.FindPass("Kage"); for (int q = 0; q < N * N; q++) { if (aru[q] == 0 || me[q] == null) continue; float dx = Mathf.Abs((q % N + 0.5f) * K - c.x), dz = Mathf.Abs((q / N + 0.5f) * K - c.z); if (dx < K / 2 + r && dz < K / 2 + r) cb.DrawMesh(me[q], go[q].transform.localToWorldMatrix, mIe, 0, ps); }
            foreach (var o in okuR) { var p = o.transform.localPosition; if (Mathf.Abs(p.x - c.x) < r && Mathf.Abs(p.z - c.z) < r) cb.DrawMesh(o.GetComponent<MeshFilter>().sharedMesh, o.transform.localToWorldMatrix, mOku, 0, ps); }
        }
        void Suteru(int q) { aru[q] = 0; ver++; if (me[q] != null) Object.Destroy(me[q]); if (mm[q] != null) Object.Destroy(mm[q]); me[q] = mm[q] = null; Object.Destroy(go[q]); go[q] = null; }
    }
}
